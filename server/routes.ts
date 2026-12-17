import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import {
  buildWhatsAppBookingUrl,
  calculateEstimatedPrice,
  calculateRentalDays,
  doDateRangesOverlap,
  slugifyVehicle,
  type BookingStatus,
  type ServiceType,
  type VehicleCategory,
} from '../src/utils/bookingLogic.ts';
import {
  hashPassword,
  logAdminAction,
  requireAdminAuth,
  requireSuperadmin,
  signAdminToken,
  verifyPassword,
  type AdminRole,
  type AuthenticatedRequest,
} from './auth.ts';
import { executeSql, getDbDriver, queryAll, queryOne } from './db.ts';

const VALID_CATEGORIES: VehicleCategory[] = [
  'Toyota Avanza',
  'Toyota Innova Reborn',
  'Toyota Hiace',
  'Isuzu Elf Long',
];

const VALID_TRANSMISSIONS = ['Manual', 'Automatic'] as const;
const VALID_AVAILABILITY = ['available', 'rented', 'maintenance'] as const;
const VALID_BOOKING_STATUSES: BookingStatus[] = [
  'pending',
  'confirmed',
  'rejected',
  'completed',
  'cancelled',
];

const UPLOAD_ROOT = path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads');

function ensureUploadDir(): void {
  if (!fs.existsSync(UPLOAD_ROOT)) {
    fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
  }
}

function detectImageExtension(buffer: Buffer, mimetype: string): string | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff &&
    (mimetype === 'image/jpeg' || mimetype === 'image/jpg')
  ) {
    return '.jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    mimetype === 'image/png'
  ) {
    return '.png';
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP' &&
    mimetype === 'image/webp'
  ) {
    return '.webp';
  }
  return null;
}

function isSafeImagePath(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 6,
  },
});

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_ATTEMPTS = 12;
const authRateStore = new Map<string, RateLimitEntry>();

const authSweepTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of authRateStore.entries()) {
    if (entry.resetAt <= now) {
      authRateStore.delete(key);
    }
  }
}, AUTH_WINDOW_MS);
authSweepTimer.unref();

function authLimiter(req: Request, res: Response, next: NextFunction): void {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  let entry = authRateStore.get(key);

  if (!entry || entry.resetAt <= now) {
    if (authRateStore.size > 10000) {
      authRateStore.clear();
    }
    entry = { count: 0, resetAt: now + AUTH_WINDOW_MS };
    authRateStore.set(key, entry);
  }

  entry.count += 1;
  const remaining = Math.max(0, AUTH_MAX_ATTEMPTS - entry.count);
  const resetSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

  res.setHeader('RateLimit-Limit', String(AUTH_MAX_ATTEMPTS));
  res.setHeader('RateLimit-Remaining', String(remaining));
  res.setHeader('RateLimit-Reset', String(resetSeconds));

  if (entry.count > AUTH_MAX_ATTEMPTS) {
    res.setHeader('Retry-After', String(resetSeconds));
    res.status(429).json({
      error: 'Terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit.',
    });
    return;
  }

  next();
}

async function getSettingsMap(): Promise<Record<string, string>> {
  const rows = await queryAll<{ setting_key: string; setting_value: string }>(
    'SELECT setting_key, setting_value FROM settings',
  );
  const map: Record<string, string> = {};
  for (const row of rows) {
    map[row.setting_key] = row.setting_value;
  }
  return map;
}

async function hydrateVehicles(onlyPublic = false) {
  const vehicles = await queryAll<{
    id: number;
    vehicle_code: string;
    slug: string;
    name: string;
    category: VehicleCategory;
    main_image: string;
    passenger_capacity: number;
    transmission: 'Manual' | 'Automatic';
    year: number;
    description: string;
    facilities: string;
    availability_status: 'available' | 'rented' | 'maintenance';
    is_featured: number;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM vehicles ORDER BY is_featured DESC, id ASC');

  const images = await queryAll<{
    id: number;
    vehicle_id: number;
    image_url: string;
    caption: string | null;
    sort_order: number;
  }>('SELECT id, vehicle_id, image_url, caption, sort_order FROM vehicle_images ORDER BY sort_order ASC, id ASC');

  const prices = await queryAll<{
    vehicle_id: number;
    base_price: number | null;
    with_driver_price: number | null;
    self_drive_price: number | null;
    overtime_per_hour: number | null;
    currency: string;
    price_notes: string | null;
  }>('SELECT * FROM vehicle_prices');

  const confirmedBookings = await queryAll<{
    vehicle_id: number;
    start_date: string;
    end_date: string;
  }>(
    onlyPublic
      ? "SELECT vehicle_id, start_date, end_date FROM bookings WHERE status = 'confirmed' ORDER BY start_date ASC"
      : "SELECT vehicle_id, start_date, end_date FROM bookings WHERE status IN ('confirmed', 'pending') ORDER BY start_date ASC",
  );

  return vehicles.map((v) => {
    let parsedFacilities: string[] = [];
    try {
      const raw = typeof v.facilities === 'string' ? JSON.parse(v.facilities) : v.facilities;
      if (Array.isArray(raw)) {
        parsedFacilities = raw.map(String);
      }
    } catch {
      parsedFacilities = [];
    }

    const priceRow = prices.find((p) => Number(p.vehicle_id) === Number(v.id));
    const vehicleImgs = images.filter((img) => Number(img.vehicle_id) === Number(v.id));
    const bookedRanges = confirmedBookings
      .filter((b) => Number(b.vehicle_id) === Number(v.id))
      .map((b) => ({ startDate: b.start_date, endDate: b.end_date }));

    return {
      id: Number(v.id),
      vehicleCode: v.vehicle_code,
      slug: v.slug,
      name: v.name,
      category: v.category,
      mainImage: v.main_image,
      gallery: vehicleImgs.map((img) => ({
        id: Number(img.id),
        imageUrl: img.image_url,
        caption: img.caption || '',
        sortOrder: Number(img.sort_order),
      })),
      passengerCapacity: Number(v.passenger_capacity),
      transmission: v.transmission,
      year: Number(v.year),
      description: v.description,
      facilities: parsedFacilities,
      availabilityStatus: v.availability_status,
      isFeatured: Boolean(Number(v.is_featured)),
      pricing: {
        basePrice: priceRow?.base_price !== null && priceRow?.base_price !== undefined ? Number(priceRow.base_price) : null,
        withDriverPrice:
          priceRow?.with_driver_price !== null && priceRow?.with_driver_price !== undefined
            ? Number(priceRow.with_driver_price)
            : null,
        selfDrivePrice:
          priceRow?.self_drive_price !== null && priceRow?.self_drive_price !== undefined
            ? Number(priceRow.self_drive_price)
            : null,
        overtimePerHour:
          priceRow?.overtime_per_hour !== null && priceRow?.overtime_per_hour !== undefined
            ? Number(priceRow.overtime_per_hour)
            : null,
        currency: priceRow?.currency || 'IDR',
        priceNotes: priceRow?.price_notes || '',
      },
      bookedRanges,
    };
  });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function registerRoutes(app: express.Application): void {
  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', driver: getDbDriver() });
  });

  // Dynamic XML Sitemap & Robots.txt
  app.get('/sitemap.xml', async (_req: Request, res: Response) => {
    try {
      const settings = await getSettingsMap();
      const baseUrl = (settings.canonical_base || process.env.APP_URL || 'https://sahabatholiday.com').replace(
        /\/+$/,
        '',
      );
      const vehicles = await queryAll<{ slug: string; updated_at: string }>(
        'SELECT slug, updated_at FROM vehicles ORDER BY id ASC',
      );
      const urls = [
        `${baseUrl}/`,
        ...vehicles.map((v) => `${baseUrl}/armada/${v.slug}`),
      ];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (loc, idx) => `  <url>
    <loc>${escapeXml(loc)}</loc>
    <changefreq>${idx === 0 ? 'daily' : 'weekly'}</changefreq>
    <priority>${idx === 0 ? '1.0' : '0.8'}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>`;
      res.type('application/xml').send(xml);
    } catch {
      res.status(500).send('Error generating sitemap');
    }
  });

  app.get('/robots.txt', async (_req: Request, res: Response) => {
    const settings = await getSettingsMap();
    const baseUrl = (settings.canonical_base || process.env.APP_URL || 'https://sahabatholiday.com').replace(
      /\/+$/,
      '',
    );
    res
      .type('text/plain')
      .send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  // Public bootstrap data
  app.get('/api/public/bootstrap', async (_req: Request, res: Response) => {
    try {
      const [vehicles, testimonials, settings] = await Promise.all([
        hydrateVehicles(true),
        queryAll<{
          id: number;
          customer_name: string;
          customer_role: string;
          rating: number;
          quote: string;
          vehicle_used: string | null;
          avatar_initials: string | null;
        }>(
          'SELECT id, customer_name, customer_role, rating, quote, vehicle_used, avatar_initials FROM testimonials WHERE is_published = 1 ORDER BY id DESC',
        ),
        getSettingsMap(),
      ]);

      res.json({
        vehicles,
        testimonials: testimonials.map((t) => ({
          id: Number(t.id),
          customerName: t.customer_name,
          customerRole: t.customer_role,
          rating: Number(t.rating),
          quote: t.quote,
          vehicleUsed: t.vehicle_used || '',
          avatarInitials: t.avatar_initials || t.customer_name.slice(0, 2).toUpperCase(),
        })),
        settings,
      });
    } catch (err) {
      console.error('Public bootstrap failed:', err);
      res.status(500).json({ error: 'Gagal memuat data armada dan pengaturan.' });
    }
  });

  // Public single vehicle by slug or ID
  app.get('/api/public/vehicles/:slugOrId', async (req: Request, res: Response) => {
    try {
      const vehicles = await hydrateVehicles(true);
      const param = String(req.params.slugOrId || '');
      const found = vehicles.find(
        (v) => v.slug === param || String(v.id) === param || v.vehicleCode === param,
      );
      if (!found) {
        res.status(404).json({ error: 'Kendaraan tidak ditemukan.' });
        return;
      }
      res.json({ vehicle: found });
    } catch (err) {
      console.error('Vehicle detail failed:', err);
      res.status(500).json({ error: 'Gagal memuat detail kendaraan.' });
    }
  });

  // Public availability & estimate calculation
  app.post('/api/public/availability-check', async (req: Request, res: Response) => {
    try {
      const vehicleId = Number(req.body?.vehicleId);
      const startDate = String(req.body?.startDate || '').trim();
      const endDate = String(req.body?.endDate || '').trim();
      const serviceType: ServiceType =
        req.body?.serviceType === 'lepas_kunci' ? 'lepas_kunci' : 'dengan_sopir';

      if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
        res.status(400).json({ error: 'Kendaraan tidak valid.' });
        return;
      }

      const dayCalc = calculateRentalDays(startDate, endDate);
      if (dayCalc.valid === false) {
        res.status(400).json({ error: dayCalc.error });
        return;
      }

      const vehicle = await queryOne<{
        id: number;
        name: string;
        availability_status: string;
      }>('SELECT id, name, availability_status FROM vehicles WHERE id = ?', [vehicleId]);
      if (!vehicle) {
        res.status(404).json({ error: 'Kendaraan tidak ditemukan.' });
        return;
      }

      const priceRow = await queryOne<{
        base_price: number | null;
        with_driver_price: number | null;
        self_drive_price: number | null;
      }>(
        'SELECT base_price, with_driver_price, self_drive_price FROM vehicle_prices WHERE vehicle_id = ?',
        [vehicleId],
      );

      const confirmed = await queryAll<{
        id: number;
        start_date: string;
        end_date: string;
      }>(
        "SELECT id, start_date, end_date FROM bookings WHERE vehicle_id = ? AND status = 'confirmed'",
        [vehicleId],
      );

      const hasConflict = confirmed.some((b) =>
        doDateRangesOverlap(startDate, endDate, b.start_date, b.end_date),
      );

      const pricing = calculateEstimatedPrice({
        days: dayCalc.days,
        serviceType,
        basePrice: priceRow?.base_price !== null && priceRow?.base_price !== undefined ? Number(priceRow.base_price) : null,
        withDriverPrice:
          priceRow?.with_driver_price !== null && priceRow?.with_driver_price !== undefined
            ? Number(priceRow.with_driver_price)
            : null,
        selfDrivePrice:
          priceRow?.self_drive_price !== null && priceRow?.self_drive_price !== undefined
            ? Number(priceRow.self_drive_price)
            : null,
      });

      const available = vehicle.availability_status !== 'maintenance' && !hasConflict;
      res.json({
        available,
        days: dayCalc.days,
        unitPrice: pricing.unitPrice,
        estimatedTotal: pricing.totalPrice,
        priceConfigured: pricing.priceConfigured,
        conflictMessage: hasConflict
          ? 'Tanggal yang dipilih bertabrakan dengan jadwal booking terkonfirmasi.'
          : vehicle.availability_status === 'maintenance'
            ? 'Unit sedang dalam perawatan berkala.'
            : null,
      });
    } catch (err) {
      console.error('Availability check error:', err);
      res.status(500).json({ error: 'Gagal memeriksa ketersediaan armada.' });
    }
  });

  // Public booking creation (always pending until admin confirms)
  app.post('/api/bookings', async (req: Request, res: Response) => {
    try {
      const vehicleId = Number(req.body?.vehicleId);
      const customerName = String(req.body?.customerName || '').trim();
      const customerPhone = String(req.body?.customerPhone || '').trim();
      const customerEmail = String(req.body?.customerEmail || '').trim();
      const startDate = String(req.body?.startDate || '').trim();
      const endDate = String(req.body?.endDate || '').trim();
      const pickupLocation = String(req.body?.pickupLocation || '').trim();
      const serviceType: ServiceType =
        req.body?.serviceType === 'lepas_kunci' ? 'lepas_kunci' : 'dengan_sopir';
      const notes = String(req.body?.notes || '').trim().slice(0, 800);

      if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
        res.status(400).json({ error: 'Silakan pilih kendaraan yang valid.' });
        return;
      }
      if (customerName.length < 2 || customerName.length > 150) {
        res.status(400).json({ error: 'Nama pelanggan minimal 2 karakter.' });
        return;
      }
      const phoneDigits = customerPhone.replace(/\D/g, '');
      if (phoneDigits.length < 9 || phoneDigits.length > 16) {
        res.status(400).json({ error: 'Nomor WhatsApp/HP tidak valid.' });
        return;
      }
      if (pickupLocation.length < 3 || pickupLocation.length > 255) {
        res.status(400).json({ error: 'Lokasi penjemputan wajib diisi.' });
        return;
      }

      const dayCalc = calculateRentalDays(startDate, endDate);
      if (dayCalc.valid === false) {
        res.status(400).json({ error: dayCalc.error });
        return;
      }

      const vehicle = await queryOne<{
        id: number;
        name: string;
        availability_status: string;
      }>('SELECT id, name, availability_status FROM vehicles WHERE id = ?', [vehicleId]);
      if (!vehicle) {
        res.status(404).json({ error: 'Kendaraan tidak ditemukan.' });
        return;
      }
      if (vehicle.availability_status === 'maintenance') {
        res.status(409).json({
          error: 'Kendaraan sedang dalam perawatan dan belum dapat dibooking.',
        });
        return;
      }

      const confirmed = await queryAll<{ start_date: string; end_date: string }>(
        "SELECT start_date, end_date FROM bookings WHERE vehicle_id = ? AND status = 'confirmed'",
        [vehicleId],
      );
      if (
        confirmed.some((b) =>
          doDateRangesOverlap(startDate, endDate, b.start_date, b.end_date),
        )
      ) {
        res.status(409).json({
          error:
            'Maaf, unit ini sudah memiliki jadwal terkonfirmasi pada rentang tanggal tersebut. Silakan pilih tanggal lain atau unit lain.',
        });
        return;
      }

      const priceRow = await queryOne<{
        base_price: number | null;
        with_driver_price: number | null;
        self_drive_price: number | null;
      }>(
        'SELECT base_price, with_driver_price, self_drive_price FROM vehicle_prices WHERE vehicle_id = ?',
        [vehicleId],
      );

      const pricing = calculateEstimatedPrice({
        days: dayCalc.days,
        serviceType,
        basePrice: priceRow?.base_price !== null && priceRow?.base_price !== undefined ? Number(priceRow.base_price) : null,
        withDriverPrice:
          priceRow?.with_driver_price !== null && priceRow?.with_driver_price !== undefined
            ? Number(priceRow.with_driver_price)
            : null,
        selfDrivePrice:
          priceRow?.self_drive_price !== null && priceRow?.self_drive_price !== undefined
            ? Number(priceRow.self_drive_price)
            : null,
      });

      // Upsert customer by phone
      let customer = await queryOne<{ id: number }>(
        'SELECT id FROM customers WHERE phone = ?',
        [customerPhone],
      );
      let customerId: number;
      if (customer) {
        customerId = Number(customer.id);
        await executeSql(
          'UPDATE customers SET full_name = ?, email = COALESCE(NULLIF(?, \'\'), email), updated_at = CURRENT_TIMESTAMP WHERE id = ?',
          [customerName, customerEmail, customerId],
        );
      } else {
        const custRes = await executeSql(
          'INSERT INTO customers (full_name, phone, email, city) VALUES (?, ?, ?, ?)',
          [customerName, customerPhone, customerEmail || null, 'Malang Kota'],
        );
        customerId = custRes.insertId;
      }

      const bookingCode = `SH-${Date.now().toString().slice(-6)}-${crypto
        .randomBytes(2)
        .toString('hex')
        .toUpperCase()}`;

      const insertBooking = await executeSql(
        `INSERT INTO bookings (
          booking_code, vehicle_id, customer_id, customer_name, customer_phone,
          start_date, end_date, duration_days, pickup_location, service_type,
          unit_price, estimated_total, notes, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [
          bookingCode,
          vehicleId,
          customerId,
          customerName,
          customerPhone,
          startDate,
          endDate,
          dayCalc.days,
          pickupLocation,
          serviceType,
          pricing.unitPrice,
          pricing.totalPrice,
          notes || null,
        ],
      );

      const settings = await getSettingsMap();
      const whatsappNumber = settings.whatsapp_number || '6282343717712';
      const whatsappUrl = buildWhatsAppBookingUrl({
        whatsappNumber,
        customerName,
        vehicleName: vehicle.name,
        startDate,
        endDate,
        durationDays: dayCalc.days,
        pickupLocation,
        serviceType,
        estimatedTotal: pricing.totalPrice,
        bookingCode,
        notes,
      });

      res.status(201).json({
        booking: {
          id: insertBooking.insertId,
          bookingCode,
          vehicleId,
          vehicleName: vehicle.name,
          customerName,
          customerPhone,
          startDate,
          endDate,
          durationDays: dayCalc.days,
          pickupLocation,
          serviceType,
          unitPrice: pricing.unitPrice,
          estimatedTotal: pricing.totalPrice,
          priceConfigured: pricing.priceConfigured,
          status: 'pending',
        },
        whatsappUrl,
        message:
          'Permintaan booking tercatat dengan status Menunggu Konfirmasi Admin. Silakan lanjutkan pengiriman pesan WhatsApp ke tim kami.',
      });
    } catch (err) {
      console.error('Create booking failed:', err);
      res.status(500).json({ error: 'Gagal menyimpan permintaan booking.' });
    }
  });

  app.post('/api/bookings/:code/whatsapp-opened', async (req: Request, res: Response) => {
    try {
      const code = String(req.params.code || '').trim();
      if (!code) {
        res.status(400).json({ error: 'Kode booking tidak valid.' });
        return;
      }
      await executeSql(
        'UPDATE bookings SET whatsapp_opened_at = CURRENT_TIMESTAMP WHERE booking_code = ?',
        [code],
      );
      res.json({ ok: true, status: 'pending' });
    } catch {
      res.status(500).json({ error: 'Gagal memperbarui status klik WhatsApp.' });
    }
  });

  // =========================================================================
  // AUTH ROUTES
  // =========================================================================
  app.get('/api/auth/bootstrap-status', async (_req: Request, res: Response) => {
    try {
      const superadmin = await queryOne<{ id: number }>(
        "SELECT id FROM users WHERE role = 'superadmin' LIMIT 1",
      );
      res.json({
        needsSetup: !superadmin && !process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim(),
      });
    } catch (err) {
      console.error('Bootstrap status failed:', err);
      res.status(500).json({ error: 'Gagal memeriksa status akun admin.' });
    }
  });

  app.post(
    '/api/auth/claim-superadmin',
    authLimiter,
    async (req: Request, res: Response) => {
      try {
        if (process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim()) {
          res.status(403).json({
            error: 'Setup awal dikunci oleh konfigurasi server.',
          });
          return;
        }
        const existing = await queryOne<{ id: number }>(
          "SELECT id FROM users WHERE role = 'superadmin' LIMIT 1",
        );
        if (existing) {
          res.status(403).json({
            error: 'Superadmin sudah terdaftar. Silakan login menggunakan akun tersebut.',
          });
          return;
        }

        const name = String(req.body?.name || 'Superadmin Sahabat Holiday').trim();
        const email = String(req.body?.email || '').trim().toLowerCase();
        const password = String(req.body?.password || '');

        if (name.length < 2 || !email.includes('@') || password.length < 8) {
          res.status(400).json({
            error: 'Nama, email valid, dan password minimal 8 karakter wajib diisi.',
          });
          return;
        }

        const passwordHash = await hashPassword(password);
        const result = await executeSql(
          `INSERT INTO users (name, email, password_hash, role, is_active)
           VALUES (?, ?, ?, 'superadmin', 1)`,
          [name, email, passwordHash],
        );

        const user = {
          id: result.insertId,
          email,
          name,
          role: 'superadmin' as const,
        };
        const token = signAdminToken(user);
        await logAdminAction({
          userId: user.id,
          userEmail: user.email,
          action: 'CLAIM_SUPERADMIN',
          entityType: 'users',
          entityId: user.id,
          details: 'Aktivasi akun Superadmin pertama',
          ipAddress: req.ip,
        });
        res.status(201).json({ token, user });
      } catch (err) {
        console.error('Claim superadmin failed:', err);
        res.status(500).json({ error: 'Gagal membuat akun Superadmin.' });
      }
    },
  );

  app.post('/api/auth/login', authLimiter, async (req: Request, res: Response) => {
    try {
      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');

      if (!email || !password) {
        res.status(400).json({ error: 'Email dan password wajib diisi.' });
        return;
      }

      const user = await queryOne<{
        id: number;
        name: string;
        email: string;
        password_hash: string;
        role: AdminRole;
        is_active: number;
      }>('SELECT * FROM users WHERE email = ?', [email]);

      if (!user || !(await verifyPassword(password, user.password_hash))) {
        res.status(401).json({ error: 'Email atau password salah.' });
        return;
      }

      if (Number(user.is_active) !== 1) {
        res.status(403).json({ error: 'Akun admin ini dinonaktifkan.' });
        return;
      }

      await executeSql(
        'UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?',
        [user.id],
      );

      const authPayload = {
        id: Number(user.id),
        email: user.email,
        name: user.name,
        role: user.role,
      };
      const token = signAdminToken(authPayload);

      await logAdminAction({
        userId: authPayload.id,
        userEmail: authPayload.email,
        action: 'LOGIN',
        entityType: 'users',
        entityId: authPayload.id,
        details: 'Admin login berhasil',
        ipAddress: req.ip,
      });

      res.json({ token, user: authPayload });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Gagal memproses login.' });
    }
  });

  app.get(
    '/api/auth/me',
    requireAdminAuth,
    (req: AuthenticatedRequest, res: Response) => {
      res.json({ user: req.adminUser });
    },
  );

  // =========================================================================
  // ADMIN PROTECTED ROUTES
  // =========================================================================
  app.get(
    '/api/admin/dashboard',
    requireAdminAuth,
    async (_req: AuthenticatedRequest, res: Response) => {
      try {
        const [
          vehicleStats,
          bookingStats,
          customerCount,
          recentBookings,
          revenueStats,
        ] = await Promise.all([
          queryOne<{ total: number; available: number }>(
            `SELECT COUNT(*) AS total,
                    SUM(CASE WHEN availability_status = 'available' THEN 1 ELSE 0 END) AS available
             FROM vehicles`,
          ),
          queryOne<{
            total: number;
            pending: number;
            confirmed: number;
            completed: number;
          }>(
            `SELECT COUNT(*) AS total,
                    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
                    SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed,
                    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed
             FROM bookings`,
          ),
          queryOne<{ total: number }>('SELECT COUNT(*) AS total FROM customers'),
          queryAll<{
            id: number;
            booking_code: string;
            customer_name: string;
            customer_phone: string;
            start_date: string;
            end_date: string;
            duration_days: number;
            status: BookingStatus;
            estimated_total: number | null;
            vehicle_name: string;
            created_at: string;
          }>(
            `SELECT b.id, b.booking_code, b.customer_name, b.customer_phone,
                    b.start_date, b.end_date, b.duration_days, b.status,
                    b.estimated_total, v.name AS vehicle_name, b.created_at
             FROM bookings b
             JOIN vehicles v ON v.id = b.vehicle_id
             ORDER BY b.id DESC LIMIT 8`,
          ),
          queryOne<{ confirmed_revenue: number | null }>(
            `SELECT SUM(COALESCE(estimated_total, 0)) AS confirmed_revenue
             FROM bookings WHERE status IN ('confirmed', 'completed')`,
          ),
        ]);

        res.json({
          stats: {
            totalVehicles: Number(vehicleStats?.total || 0),
            availableVehicles: Number(vehicleStats?.available || 0),
            totalBookings: Number(bookingStats?.total || 0),
            pendingBookings: Number(bookingStats?.pending || 0),
            confirmedBookings: Number(bookingStats?.confirmed || 0),
            completedBookings: Number(bookingStats?.completed || 0),
            totalCustomers: Number(customerCount?.total || 0),
            confirmedRevenue: Number(revenueStats?.confirmed_revenue || 0),
          },
          recentBookings: recentBookings.map((b) => ({
            id: Number(b.id),
            bookingCode: b.booking_code,
            customerName: b.customer_name,
            customerPhone: b.customer_phone,
            startDate: b.start_date,
            endDate: b.end_date,
            durationDays: Number(b.duration_days),
            status: b.status,
            estimatedTotal:
              b.estimated_total !== null ? Number(b.estimated_total) : null,
            vehicleName: b.vehicle_name,
            createdAt: b.created_at,
          })),
        });
      } catch (err) {
        console.error('Admin dashboard error:', err);
        res.status(500).json({ error: 'Gagal memuat statistik dashboard.' });
      }
    },
  );

  // Admin Vehicles CRUD
  app.get(
    '/api/admin/vehicles',
    requireAdminAuth,
    async (_req: AuthenticatedRequest, res: Response) => {
      try {
        const vehicles = await hydrateVehicles(false);
        res.json({ vehicles });
      } catch (err) {
        console.error('Admin vehicles fetch failed:', err);
        res.status(500).json({ error: 'Gagal memuat data kendaraan.' });
      }
    },
  );

  app.post(
    '/api/admin/vehicles',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const name = String(req.body?.name || '').trim();
        const category = String(req.body?.category || '') as VehicleCategory;
        const transmission = String(req.body?.transmission || 'Manual');
        const passengerCapacity = Number(req.body?.passengerCapacity);
        const year = Number(req.body?.year);
        const description = String(req.body?.description || '').trim();
        const mainImage = String(req.body?.mainImage || '').trim();
        const availabilityStatus = String(req.body?.availabilityStatus || 'available');
        const isFeatured = Boolean(req.body?.isFeatured) ? 1 : 0;
        const facilitiesArr = Array.isArray(req.body?.facilities)
          ? req.body.facilities.map((f: unknown) => String(f).trim()).filter(Boolean)
          : [];

        if (name.length < 2 || !VALID_CATEGORIES.includes(category)) {
          res.status(400).json({ error: 'Nama dan kategori kendaraan wajib valid.' });
          return;
        }
        if (!VALID_TRANSMISSIONS.includes(transmission as 'Manual' | 'Automatic')) {
          res.status(400).json({ error: 'Transmisi tidak valid.' });
          return;
        }
        if (
          !VALID_AVAILABILITY.includes(
            availabilityStatus as 'available' | 'rented' | 'maintenance',
          )
        ) {
          res.status(400).json({ error: 'Status ketersediaan tidak valid.' });
          return;
        }
        if (!Number.isInteger(passengerCapacity) || passengerCapacity < 2 || passengerCapacity > 60) {
          res.status(400).json({ error: 'Kapasitas penumpang harus antara 2 hingga 60.' });
          return;
        }
        if (!Number.isInteger(year) || year < 2005 || year > 2030) {
          res.status(400).json({ error: 'Tahun kendaraan tidak valid.' });
          return;
        }

        const defaultImageByCat: Record<VehicleCategory, string> = {
          'Toyota Avanza': '/src/assets/images/fleet_toyota_avanza_1797512052931.jpg',
          'Toyota Innova Reborn': '/src/assets/images/fleet_innova_reborn_1797512053796.jpg',
          'Toyota Hiace': '/src/assets/images/fleet_toyota_hiace_1797512053643.jpg',
          'Isuzu Elf Long': '/src/assets/images/fleet_isuzu_elf_1797512054050.jpg',
        };
        const resolvedImage =
          mainImage && isSafeImagePath(mainImage)
            ? mainImage
            : defaultImageByCat[category];

        const codeSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();
        const vehicleCode = `SH-${codeSuffix}-${Date.now().toString().slice(-3)}`;
        const slug = slugifyVehicle(name, codeSuffix.toLowerCase());

        const inserted = await executeSql(
          `INSERT INTO vehicles (
            vehicle_code, slug, name, category, main_image,
            passenger_capacity, transmission, year, description,
            facilities, availability_status, is_featured
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            vehicleCode,
            slug,
            name,
            category,
            resolvedImage,
            passengerCapacity,
            transmission,
            year,
            description || `${name} siap melayani perjalanan Anda di Malang Kota.`,
            JSON.stringify(facilitiesArr),
            availabilityStatus,
            isFeatured,
          ],
        );

        await executeSql(
          'INSERT INTO vehicle_images (vehicle_id, image_url, caption, sort_order) VALUES (?, ?, ?, 0)',
          [inserted.insertId, resolvedImage, `${name} - Foto Utama`],
        );

        const toNullableMoney = (val: unknown): number | null => {
          if (val === null || val === undefined || val === '') return null;
          const n = Number(val);
          return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
        };

        await executeSql(
          `INSERT INTO vehicle_prices (
            vehicle_id, base_price, with_driver_price, self_drive_price, overtime_per_hour, price_notes, updated_by
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            inserted.insertId,
            toNullableMoney(req.body?.basePrice),
            toNullableMoney(req.body?.withDriverPrice),
            toNullableMoney(req.body?.selfDrivePrice),
            toNullableMoney(req.body?.overtimePerHour),
            String(req.body?.priceNotes || '').trim() || null,
            req.adminUser!.id,
          ],
        );

        await logAdminAction({
          userId: req.adminUser!.id,
          userEmail: req.adminUser!.email,
          action: 'CREATE_VEHICLE',
          entityType: 'vehicles',
          entityId: inserted.insertId,
          details: `Menambah unit ${name} (${vehicleCode})`,
          ipAddress: req.ip,
        });

        res.status(201).json({ id: inserted.insertId, vehicleCode, slug });
      } catch (err) {
        console.error('Create vehicle failed:', err);
        res.status(500).json({ error: 'Gagal menambahkan kendaraan.' });
      }
    },
  );

  app.put(
    '/api/admin/vehicles/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          res.status(400).json({ error: 'ID kendaraan tidak valid.' });
          return;
        }
        const existing = await queryOne<{ id: number; main_image: string }>(
          'SELECT id, main_image FROM vehicles WHERE id = ?',
          [id],
        );
        if (!existing) {
          res.status(404).json({ error: 'Kendaraan tidak ditemukan.' });
          return;
        }

        const name = String(req.body?.name || '').trim();
        const category = String(req.body?.category || '') as VehicleCategory;
        const transmission = String(req.body?.transmission || 'Manual');
        const passengerCapacity = Number(req.body?.passengerCapacity);
        const year = Number(req.body?.year);
        const description = String(req.body?.description || '').trim();
        const availabilityStatus = String(req.body?.availabilityStatus || 'available');
        const isFeatured = Boolean(req.body?.isFeatured) ? 1 : 0;
        const facilitiesArr = Array.isArray(req.body?.facilities)
          ? req.body.facilities.map((f: unknown) => String(f).trim()).filter(Boolean)
          : [];
        const mainImageRaw = String(req.body?.mainImage || '').trim();
        const mainImage =
          mainImageRaw && isSafeImagePath(mainImageRaw)
            ? mainImageRaw
            : existing.main_image;

        if (name.length < 2 || !VALID_CATEGORIES.includes(category)) {
          res.status(400).json({ error: 'Nama dan kategori wajib valid.' });
          return;
        }

        await executeSql(
          `UPDATE vehicles SET
            name = ?, category = ?, main_image = ?, passenger_capacity = ?,
            transmission = ?, year = ?, description = ?, facilities = ?,
            availability_status = ?, is_featured = ?, updated_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [
            name,
            category,
            mainImage,
            passengerCapacity,
            transmission,
            year,
            description,
            JSON.stringify(facilitiesArr),
            availabilityStatus,
            isFeatured,
            id,
          ],
        );

        await logAdminAction({
          userId: req.adminUser!.id,
          userEmail: req.adminUser!.email,
          action: 'UPDATE_VEHICLE',
          entityType: 'vehicles',
          entityId: id,
          details: `Memperbarui unit ${name}`,
          ipAddress: req.ip,
        });

        res.json({ ok: true });
      } catch (err) {
        console.error('Update vehicle failed:', err);
        res.status(500).json({ error: 'Gagal memperbarui kendaraan.' });
      }
    },
  );

  app.delete(
    '/api/admin/vehicles/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const id = Number(req.params.id);
        const bookingRef = await queryOne<{ total: number }>(
          'SELECT COUNT(*) AS total FROM bookings WHERE vehicle_id = ?',
          [id],
        );
        if (bookingRef && Number(bookingRef.total) > 0) {
          res.status(409).json({
            error:
              'Kendaraan memiliki riwayat booking dan tidak dapat dihapus. Ubah status menjadi Perawatan jika tidak disewakan.',
          });
          return;
        }
        await executeSql('DELETE FROM vehicles WHERE id = ?', [id]);
        await logAdminAction({
          userId: req.adminUser!.id,
          userEmail: req.adminUser!.email,
          action: 'DELETE_VEHICLE',
          entityType: 'vehicles',
          entityId: id,
          details: `Menghapus kendaraan ID ${id}`,
          ipAddress: req.ip,
        });
        res.json({ ok: true });
      } catch (err) {
        console.error('Delete vehicle failed:', err);
        res.status(500).json({ error: 'Gagal menghapus kendaraan.' });
      }
    },
  );

  // Multi-photo upload for vehicle
  app.post(
    '/api/admin/vehicles/:id/images',
    requireAdminAuth,
    uploadMiddleware.array('photos', 6),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const vehicleId = Number(req.params.id);
        const vehicle = await queryOne<{ id: number }>(
          'SELECT id FROM vehicles WHERE id = ?',
          [vehicleId],
        );
        if (!vehicle) {
          res.status(404).json({ error: 'Kendaraan tidak ditemukan.' });
          return;
        }

        const files = (req.files as Express.Multer.File[]) || [];
        if (files.length === 0) {
          res.status(400).json({ error: 'Pilih minimal 1 file foto (JPG, PNG, atau WebP).' });
          return;
        }

        ensureUploadDir();
        const savedImages: Array<{ id: number; imageUrl: string }> = [];

        for (const file of files) {
          const ext = detectImageExtension(file.buffer, file.mimetype);
          if (!ext) {
            res.status(400).json({
              error: `File ${file.originalname} ditolak. Hanya JPG, PNG, dan WebP valid yang diizinkan.`,
            });
            return;
          }
          const filename = `${crypto.randomUUID()}${ext}`;
          const targetPath = path.resolve(UPLOAD_ROOT, filename);
          if (!targetPath.startsWith(UPLOAD_ROOT + path.sep)) {
            res.status(400).json({ error: 'Lokasi file tidak valid.' });
            return;
          }
          fs.writeFileSync(targetPath, file.buffer);
          const publicUrl = `/uploads/${filename}`;

          const ins = await executeSql(
            'INSERT INTO vehicle_images (vehicle_id, image_url, caption, sort_order) VALUES (?, ?, ?, ?)',
            [vehicleId, publicUrl, file.originalname.slice(0, 120), 10],
          );
          savedImages.push({ id: ins.insertId, imageUrl: publicUrl });
        }

        if (req.body?.setAsMain === 'true' && savedImages[0]) {
          await executeSql(
            'UPDATE vehicles SET main_image = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [savedImages[0].imageUrl, vehicleId],
          );
        }

        await logAdminAction({
          userId: req.adminUser!.id,
          userEmail: req.adminUser!.email,
          action: 'UPLOAD_VEHICLE_IMAGES',
          entityType: 'vehicle_images',
          entityId: vehicleId,
          details: `Upload ${savedImages.length} foto kendaraan`,
          ipAddress: req.ip,
        });

        res.status(201).json({ images: savedImages });
      } catch (err) {
        console.error('Upload vehicle images failed:', err);
        res.status(500).json({ error: 'Gagal mengunggah foto kendaraan.' });
      }
    },
  );

  app.delete(
    '/api/admin/vehicle-images/:imageId',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const imageId = Number(req.params.imageId);
        const img = await queryOne<{ id: number; image_url: string }>(
          'SELECT id, image_url FROM vehicle_images WHERE id = ?',
          [imageId],
        );
        if (!img) {
          res.status(404).json({ error: 'Foto tidak ditemukan.' });
          return;
        }
        await executeSql('DELETE FROM vehicle_images WHERE id = ?', [imageId]);
        if (img.image_url.startsWith('/uploads/')) {
          const filename = path.basename(img.image_url);
          const resolved = path.resolve(UPLOAD_ROOT, filename);
          if (resolved.startsWith(UPLOAD_ROOT + path.sep) && fs.existsSync(resolved)) {
            fs.unlinkSync(resolved);
          }
        }
        res.json({ ok: true });
      } catch (err) {
        console.error('Delete image failed:', err);
        res.status(500).json({ error: 'Gagal menghapus foto.' });
      }
    },
  );

  // Admin Price Management
  app.put(
    '/api/admin/vehicles/:id/price',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const vehicleId = Number(req.params.id);
        const vehicle = await queryOne<{ id: number; name: string }>(
          'SELECT id, name FROM vehicles WHERE id = ?',
          [vehicleId],
        );
        if (!vehicle) {
          res.status(404).json({ error: 'Kendaraan tidak ditemukan.' });
          return;
        }

        const parsePrice = (val: unknown): number | null => {
          if (val === null || val === undefined || val === '') return null;
          const n = Number(val);
          if (!Number.isFinite(n) || n < 0) return null;
          return n === 0 ? null : Math.round(n);
        };

        const basePrice = parsePrice(req.body?.basePrice);
        const withDriverPrice = parsePrice(req.body?.withDriverPrice);
        const selfDrivePrice = parsePrice(req.body?.selfDrivePrice);
        const overtimePerHour = parsePrice(req.body?.overtimePerHour);
        const priceNotes = String(req.body?.priceNotes || '').trim().slice(0, 250);

        const existingPrice = await queryOne<{ id: number }>(
          'SELECT id FROM vehicle_prices WHERE vehicle_id = ?',
          [vehicleId],
        );
        if (existingPrice) {
          await executeSql(
            `UPDATE vehicle_prices SET
              base_price = ?, with_driver_price = ?, self_drive_price = ?,
              overtime_per_hour = ?, price_notes = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP
             WHERE vehicle_id = ?`,
            [
              basePrice,
              withDriverPrice,
              selfDrivePrice,
              overtimePerHour,
              priceNotes || null,
              req.adminUser!.id,
              vehicleId,
            ],
          );
        } else {
          await executeSql(
            `INSERT INTO vehicle_prices (
              vehicle_id, base_price, with_driver_price, self_drive_price,
              overtime_per_hour, price_notes, updated_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              vehicleId,
              basePrice,
              withDriverPrice,
              selfDrivePrice,
              overtimePerHour,
              priceNotes || null,
              req.adminUser!.id,
            ],
          );
        }

        await logAdminAction({
          userId: req.adminUser!.id,
          userEmail: req.adminUser!.email,
          action: 'UPDATE_PRICE',
          entityType: 'vehicle_prices',
          entityId: vehicleId,
          details: `Update harga ${vehicle.name}: sopir=${withDriverPrice ?? '-'}, lepas_kunci=${selfDrivePrice ?? '-'}`,
          ipAddress: req.ip,
        });

        res.json({ ok: true });
      } catch (err) {
        console.error('Update price failed:', err);
        res.status(500).json({ error: 'Gagal menyimpan harga kendaraan.' });
      }
    },
  );

  // Admin Bookings & Confirmation
  app.get(
    '/api/admin/bookings',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const statusFilter = String(req.query.status || '').trim();
        const hasStatus = VALID_BOOKING_STATUSES.includes(statusFilter as BookingStatus);
        const rows = await queryAll<{
          id: number;
          booking_code: string;
          vehicle_id: number;
          vehicle_name: string;
          vehicle_category: string;
          customer_id: number;
          customer_name: string;
          customer_phone: string;
          start_date: string;
          end_date: string;
          duration_days: number;
          pickup_location: string;
          service_type: ServiceType;
          unit_price: number | null;
          estimated_total: number | null;
          notes: string | null;
          status: BookingStatus;
          whatsapp_opened_at: string | null;
          confirmed_at: string | null;
          rejection_reason: string | null;
          created_at: string;
        }>(
          hasStatus
            ? `SELECT b.*, v.name AS vehicle_name, v.category AS vehicle_category
               FROM bookings b JOIN vehicles v ON v.id = b.vehicle_id
               WHERE b.status = ? ORDER BY b.id DESC`
            : `SELECT b.*, v.name AS vehicle_name, v.category AS vehicle_category
               FROM bookings b JOIN vehicles v ON v.id = b.vehicle_id
               ORDER BY b.id DESC`,
          hasStatus ? [statusFilter] : [],
        );

        res.json({
          bookings: rows.map((r) => ({
            id: Number(r.id),
            bookingCode: r.booking_code,
            vehicleId: Number(r.vehicle_id),
            vehicleName: r.vehicle_name,
            vehicleCategory: r.vehicle_category,
            customerId: Number(r.customer_id),
            customerName: r.customer_name,
            customerPhone: r.customer_phone,
            startDate: r.start_date,
            endDate: r.end_date,
            durationDays: Number(r.duration_days),
            pickupLocation: r.pickup_location,
            serviceType: r.service_type,
            unitPrice: r.unit_price !== null ? Number(r.unit_price) : null,
            estimatedTotal: r.estimated_total !== null ? Number(r.estimated_total) : null,
            notes: r.notes || '',
            status: r.status,
            whatsappOpenedAt: r.whatsapp_opened_at,
            confirmedAt: r.confirmed_at,
            rejectionReason: r.rejection_reason || '',
            createdAt: r.created_at,
          })),
        });
      } catch (err) {
        console.error('Fetch admin bookings failed:', err);
        res.status(500).json({ error: 'Gagal memuat daftar booking.' });
      }
    },
  );

  app.patch(
    '/api/admin/bookings/:id/status',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const id = Number(req.params.id);
        const nextStatus = String(req.body?.status || '') as BookingStatus;
        const rejectionReason = String(req.body?.rejectionReason || '').trim().slice(0, 250);

        if (!VALID_BOOKING_STATUSES.includes(nextStatus)) {
          res.status(400).json({ error: 'Status booking tidak valid.' });
          return;
        }

        const booking = await queryOne<{
          id: number;
          booking_code: string;
          vehicle_id: number;
          start_date: string;
          end_date: string;
          status: BookingStatus;
        }>('SELECT * FROM bookings WHERE id = ?', [id]);

        if (!booking) {
          res.status(404).json({ error: 'Data booking tidak ditemukan.' });
          return;
        }

        if (nextStatus === 'confirmed') {
          const confirmedOthers = await queryAll<{
            id: number;
            booking_code: string;
            start_date: string;
            end_date: string;
          }>(
            "SELECT id, booking_code, start_date, end_date FROM bookings WHERE vehicle_id = ? AND status = 'confirmed' AND id != ?",
            [booking.vehicle_id, id],
          );

          const conflict = confirmedOthers.find((other) =>
            doDateRangesOverlap(
              booking.start_date,
              booking.end_date,
              other.start_date,
              other.end_date,
            ),
          );
          if (conflict) {
            res.status(409).json({
              error: `Tidak dapat mengonfirmasi: bentrok dengan booking ${conflict.booking_code} (${conflict.start_date} s/d ${conflict.end_date}).`,
            });
            return;
          }

          await executeSql(
            `UPDATE bookings SET
              status = 'confirmed', confirmed_by = ?, confirmed_at = CURRENT_TIMESTAMP,
              rejection_reason = NULL, updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [req.adminUser!.id, id],
          );
        } else {
          await executeSql(
            `UPDATE bookings SET
              status = ?, rejection_reason = ?, updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [
              nextStatus,
              nextStatus === 'rejected' ? rejectionReason || 'Jadwal tidak tersedia' : null,
              id,
            ],
          );
        }

        await logAdminAction({
          userId: req.adminUser!.id,
          userEmail: req.adminUser!.email,
          action: 'UPDATE_BOOKING_STATUS',
          entityType: 'bookings',
          entityId: id,
          details: `Booking ${booking.booking_code} diubah menjadi ${nextStatus}`,
          ipAddress: req.ip,
        });

        res.json({ ok: true, status: nextStatus });
      } catch (err) {
        console.error('Update booking status failed:', err);
        res.status(500).json({ error: 'Gagal mengubah status booking.' });
      }
    },
  );

  // Admin Fleet Calendar
  app.get(
    '/api/admin/calendar',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const month = String(req.query.month || new Date().toISOString().slice(0, 7));
        const vehicles = await queryAll<{
          id: number;
          name: string;
          category: string;
          availability_status: string;
        }>('SELECT id, name, category, availability_status FROM vehicles ORDER BY id ASC');

        const bookings = await queryAll<{
          id: number;
          booking_code: string;
          vehicle_id: number;
          customer_name: string;
          start_date: string;
          end_date: string;
          status: BookingStatus;
        }>(
          "SELECT id, booking_code, vehicle_id, customer_name, start_date, end_date, status FROM bookings WHERE status IN ('confirmed', 'pending') ORDER BY start_date ASC",
        );

        res.json({
          month,
          vehicles,
          bookings: bookings.map((b) => ({
            id: Number(b.id),
            bookingCode: b.booking_code,
            vehicleId: Number(b.vehicle_id),
            customerName: b.customer_name,
            startDate: b.start_date,
            endDate: b.end_date,
            status: b.status,
          })),
        });
      } catch (err) {
        console.error('Calendar error:', err);
        res.status(500).json({ error: 'Gagal memuat kalender armada.' });
      }
    },
  );

  // Admin Customers
  app.get(
    '/api/admin/customers',
    requireAdminAuth,
    async (_req: AuthenticatedRequest, res: Response) => {
      try {
        const rows = await queryAll<{
          id: number;
          full_name: string;
          phone: string;
          email: string | null;
          city: string | null;
          created_at: string;
          total_bookings: number;
          confirmed_bookings: number;
        }>(
          `SELECT c.*,
                  COUNT(b.id) AS total_bookings,
                  SUM(CASE WHEN b.status IN ('confirmed', 'completed') THEN 1 ELSE 0 END) AS confirmed_bookings
           FROM customers c
           LEFT JOIN bookings b ON b.customer_id = c.id
           GROUP BY c.id
           ORDER BY c.id DESC`,
        );
        res.json({
          customers: rows.map((c) => ({
            id: Number(c.id),
            fullName: c.full_name,
            phone: c.phone,
            email: c.email || '',
            city: c.city || 'Malang Kota',
            createdAt: c.created_at,
            totalBookings: Number(c.total_bookings || 0),
            confirmedBookings: Number(c.confirmed_bookings || 0),
          })),
        });
      } catch (err) {
        console.error('Customers error:', err);
        res.status(500).json({ error: 'Gagal memuat data pelanggan.' });
      }
    },
  );

  // Admin Testimonials CRUD
  app.get(
    '/api/admin/testimonials',
    requireAdminAuth,
    async (_req: AuthenticatedRequest, res: Response) => {
      const rows = await queryAll<{
        id: number;
        customer_name: string;
        customer_role: string;
        rating: number;
        quote: string;
        vehicle_used: string | null;
        avatar_initials: string | null;
        is_published: number;
      }>('SELECT * FROM testimonials ORDER BY id DESC');
      res.json({
        testimonials: rows.map((t) => ({
          id: Number(t.id),
          customerName: t.customer_name,
          customerRole: t.customer_role,
          rating: Number(t.rating),
          quote: t.quote,
          vehicleUsed: t.vehicle_used || '',
          avatarInitials: t.avatar_initials || t.customer_name.slice(0, 2).toUpperCase(),
          isPublished: Boolean(Number(t.is_published)),
        })),
      });
    },
  );

  app.post(
    '/api/admin/testimonials',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const customerName = String(req.body?.customerName || '').trim();
      const customerRole = String(req.body?.customerRole || '').trim();
      const quote = String(req.body?.quote || '').trim();
      const vehicleUsed = String(req.body?.vehicleUsed || '').trim();
      const rating = Math.min(5, Math.max(1, Number(req.body?.rating || 5)));
      const isPublished = req.body?.isPublished === false ? 0 : 1;

      if (customerName.length < 2 || quote.length < 5) {
        res.status(400).json({ error: 'Nama pelanggan dan isi testimoni wajib diisi.' });
        return;
      }

      const initials = customerName
        .split(/\s+/)
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

      const inserted = await executeSql(
        `INSERT INTO testimonials (
          customer_name, customer_role, rating, quote, vehicle_used, avatar_initials, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          customerName,
          customerRole || 'Pelanggan Sahabat Holiday',
          rating,
          quote,
          vehicleUsed || null,
          initials,
          isPublished,
        ],
      );
      res.status(201).json({ id: inserted.insertId });
    },
  );

  app.put(
    '/api/admin/testimonials/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const id = Number(req.params.id);
      const customerName = String(req.body?.customerName || '').trim();
      const customerRole = String(req.body?.customerRole || '').trim();
      const quote = String(req.body?.quote || '').trim();
      const vehicleUsed = String(req.body?.vehicleUsed || '').trim();
      const rating = Math.min(5, Math.max(1, Number(req.body?.rating || 5)));
      const isPublished = req.body?.isPublished === false ? 0 : 1;

      await executeSql(
        `UPDATE testimonials SET
          customer_name = ?, customer_role = ?, rating = ?, quote = ?,
          vehicle_used = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [customerName, customerRole, rating, quote, vehicleUsed || null, isPublished, id],
      );
      res.json({ ok: true });
    },
  );

  app.delete(
    '/api/admin/testimonials/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const id = Number(req.params.id);
      await executeSql('DELETE FROM testimonials WHERE id = ?', [id]);
      res.json({ ok: true });
    },
  );

  // Admin Settings (WhatsApp, Address, SEO)
  app.get(
    '/api/admin/settings',
    requireAdminAuth,
    async (_req: AuthenticatedRequest, res: Response) => {
      const settings = await getSettingsMap();
      res.json({ settings });
    },
  );

  app.put(
    '/api/admin/settings',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const updates = req.body?.settings;
        if (!updates || typeof updates !== 'object') {
          res.status(400).json({ error: 'Format pengaturan tidak valid.' });
          return;
        }
        const allowedKeys = new Map<string, string>([
          ['whatsapp_number', 'whatsapp'],
          ['whatsapp_display', 'whatsapp'],
          ['whatsapp_greeting', 'whatsapp'],
          ['office_city', 'location'],
          ['office_address', 'location'],
          ['service_areas', 'location'],
          ['pickup_instructions', 'location'],
          ['map_lat', 'location'],
          ['map_lng', 'location'],
          ['seo_title', 'seo'],
          ['seo_description', 'seo'],
          ['seo_keywords', 'seo'],
          ['canonical_base', 'seo'],
        ]);

        for (const [key, rawVal] of Object.entries(updates)) {
          const group = allowedKeys.get(key);
          if (!group) continue;
          const val = String(rawVal ?? '').trim();
          const existing = await queryOne<{ setting_key: string }>(
            'SELECT setting_key FROM settings WHERE setting_key = ?',
            [key],
          );
          if (existing) {
            await executeSql(
              'UPDATE settings SET setting_value = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE setting_key = ?',
              [val, req.adminUser!.id, key],
            );
          } else {
            await executeSql(
              'INSERT INTO settings (setting_key, setting_value, setting_group, updated_by) VALUES (?, ?, ?, ?)',
              [key, val, group, req.adminUser!.id],
            );
          }
        }

        await logAdminAction({
          userId: req.adminUser!.id,
          userEmail: req.adminUser!.email,
          action: 'UPDATE_SETTINGS',
          entityType: 'settings',
          details: 'Memperbarui pengaturan WhatsApp / Alamat / SEO',
          ipAddress: req.ip,
        });

        res.json({ ok: true, settings: await getSettingsMap() });
      } catch (err) {
        console.error('Update settings failed:', err);
        res.status(500).json({ error: 'Gagal menyimpan pengaturan.' });
      }
    },
  );

  // Admin Reports
  app.get(
    '/api/admin/reports',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const from = String(req.query.from || '').trim();
        const to = String(req.query.to || '').trim();
        const hasRange = /^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to);

        const bookings = await queryAll<{
          booking_code: string;
          vehicle_name: string;
          vehicle_category: string;
          customer_name: string;
          customer_phone: string;
          start_date: string;
          end_date: string;
          duration_days: number;
          service_type: ServiceType;
          estimated_total: number | null;
          status: BookingStatus;
          created_at: string;
        }>(
          hasRange
            ? `SELECT b.booking_code, v.name AS vehicle_name, v.category AS vehicle_category,
                      b.customer_name, b.customer_phone, b.start_date, b.end_date,
                      b.duration_days, b.service_type, b.estimated_total, b.status, b.created_at
               FROM bookings b JOIN vehicles v ON v.id = b.vehicle_id
               WHERE b.start_date >= ? AND b.start_date <= ?
               ORDER BY b.start_date DESC`
            : `SELECT b.booking_code, v.name AS vehicle_name, v.category AS vehicle_category,
                      b.customer_name, b.customer_phone, b.start_date, b.end_date,
                      b.duration_days, b.service_type, b.estimated_total, b.status, b.created_at
               FROM bookings b JOIN vehicles v ON v.id = b.vehicle_id
               ORDER BY b.start_date DESC`,
          hasRange ? [from, to] : [],
        );

        const byCategory: Record<
          string,
          { count: number; confirmedCount: number; estimatedTotal: number }
        > = {};
        for (const b of bookings) {
          if (!byCategory[b.vehicle_category]) {
            byCategory[b.vehicle_category] = {
              count: 0,
              confirmedCount: 0,
              estimatedTotal: 0,
            };
          }
          byCategory[b.vehicle_category].count += 1;
          if (b.status === 'confirmed' || b.status === 'completed') {
            byCategory[b.vehicle_category].confirmedCount += 1;
            byCategory[b.vehicle_category].estimatedTotal += Number(b.estimated_total || 0);
          }
        }

        res.json({
          rows: bookings,
          summaryByCategory: byCategory,
        });
      } catch (err) {
        console.error('Reports error:', err);
        res.status(500).json({ error: 'Gagal memuat laporan pemesanan.' });
      }
    },
  );

  // Admin Users & Audit Logs (Superadmin Only)
  app.get(
    '/api/admin/users',
    requireAdminAuth,
    requireSuperadmin,
    async (_req: AuthenticatedRequest, res: Response) => {
      const users = await queryAll<{
        id: number;
        name: string;
        email: string;
        role: AdminRole;
        is_active: number;
        last_login_at: string | null;
        created_at: string;
      }>(
        'SELECT id, name, email, role, is_active, last_login_at, created_at FROM users ORDER BY id ASC',
      );
      res.json({
        users: users.map((u) => ({
          id: Number(u.id),
          name: u.name,
          email: u.email,
          role: u.role,
          isActive: Boolean(Number(u.is_active)),
          lastLoginAt: u.last_login_at,
          createdAt: u.created_at,
        })),
      });
    },
  );

  app.post(
    '/api/admin/users',
    requireAdminAuth,
    requireSuperadmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const name = String(req.body?.name || '').trim();
      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');
      const role: AdminRole = req.body?.role === 'superadmin' ? 'superadmin' : 'admin';

      if (name.length < 2 || !email.includes('@') || password.length < 8) {
        res.status(400).json({
          error: 'Nama, email valid, dan password minimal 8 karakter wajib diisi.',
        });
        return;
      }

      const existing = await queryOne<{ id: number }>(
        'SELECT id FROM users WHERE email = ?',
        [email],
      );
      if (existing) {
        res.status(409).json({ error: 'Email sudah terdaftar.' });
        return;
      }

      const passwordHash = await hashPassword(password);
      const inserted = await executeSql(
        'INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)',
        [name, email, passwordHash, role],
      );
      await logAdminAction({
        userId: req.adminUser!.id,
        userEmail: req.adminUser!.email,
        action: 'CREATE_ADMIN_USER',
        entityType: 'users',
        entityId: inserted.insertId,
        details: `Membuat akun ${role}: ${email}`,
        ipAddress: req.ip,
      });
      res.status(201).json({ id: inserted.insertId });
    },
  );

  app.patch(
    '/api/admin/users/:id/toggle',
    requireAdminAuth,
    requireSuperadmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const id = Number(req.params.id);
      if (id === req.adminUser!.id) {
        res.status(400).json({ error: 'Tidak dapat menonaktifkan akun sendiri.' });
        return;
      }
      const user = await queryOne<{ is_active: number }>(
        'SELECT is_active FROM users WHERE id = ?',
        [id],
      );
      if (!user) {
        res.status(404).json({ error: 'User tidak ditemukan.' });
        return;
      }
      const next = Number(user.is_active) === 1 ? 0 : 1;
      await executeSql('UPDATE users SET is_active = ? WHERE id = ?', [next, id]);
      res.json({ ok: true, isActive: Boolean(next) });
    },
  );

  app.get(
    '/api/admin/logs',
    requireAdminAuth,
    async (_req: AuthenticatedRequest, res: Response) => {
      const logs = await queryAll<{
        id: number;
        user_email: string | null;
        action: string;
        entity_type: string;
        entity_id: string | null;
        details: string | null;
        created_at: string;
      }>('SELECT * FROM admin_logs ORDER BY id DESC LIMIT 60');
      res.json({ logs });
    },
  );
}
