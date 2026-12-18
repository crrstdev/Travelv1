import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { STATIC_SITE_SETTINGS, STATIC_VEHICLES } from '../src/data/staticRentalData.ts';
import {
  buildWhatsAppDirectBookingUrl,
  calculateBookingCostSummary,
  calculateRentalDays,
  parseIsoDate,
} from '../src/utils/bookingLogic.ts';
import type { AppDatabase } from './db.ts';
import {
  BOOKING_IP_POLICY,
  LOGIN_ACCOUNT_POLICY,
  LOGIN_IP_POLICY,
  REGISTER_IP_POLICY,
  checkRateLimitStatus,
  clearRateLimit,
  hashPassword,
  hashToken,
  isValidEmail,
  isValidPhone,
  isValidTime24h,
  logAuthAttempt,
  normalizeEmail,
  normalizePhoneDigits,
  recordRateLimitHit,
  sanitizeText,
  signSessionToken,
  validatePasswordStrength,
  verifyPassword,
  verifySignedTokenFormat,
} from './security.ts';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  phone: string;
}

const VALID_REGIONS = new Set(['Malang Kota', 'Kota Batu', 'Lainnya']);
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_JSON_BODY_BYTES = 64 * 1024;

class BodyTooLargeError extends Error {}
class InvalidJsonError extends Error {}

export function applySecurityHeaders(res: ServerResponse): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(), microphone=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
}

function sendJson(
  res: ServerResponse,
  statusCode: number,
  payload: unknown,
  extraHeaders?: Record<string, string>,
): void {
  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      res.setHeader(key, value);
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
    totalBytes += buf.length;
    if (totalBytes > MAX_JSON_BODY_BYTES) {
      throw new BodyTooLargeError();
    }
    chunks.push(buf);
  }

  if (chunks.length === 0) {
    return {};
  }

  const rawText = Buffer.concat(chunks).toString('utf8').trim();
  if (!rawText) {
    return {};
  }

  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new InvalidJsonError();
    }
    return parsed as Record<string, unknown>;
  } catch {
    throw new InvalidJsonError();
  }
}

function getClientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  let raw = '';
  if (typeof forwarded === 'string' && forwarded.trim()) {
    raw = forwarded.split(',')[0].trim();
  } else if (Array.isArray(forwarded) && forwarded.length > 0) {
    raw = forwarded[0].split(',')[0].trim();
  } else {
    raw = req.socket?.remoteAddress || 'unknown';
  }
  return raw.replace(/^::ffff:/, '').slice(0, 64);
}

function addDaysIso(startIso: string, durationDays: number): string {
  const base = parseIsoDate(startIso);
  if (!base) return '';
  base.setUTCDate(base.getUTCDate() + (durationDays - 1));
  return base.toISOString().slice(0, 10);
}

function generateBookingCode(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `SH-${datePart}-${randPart}`;
}

function resolveBearerSession(
  req: IncomingMessage,
  db: AppDatabase,
  sessionSecret: string,
): { authUser: AuthUser | null; authTokenHash: string | null } {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { authUser: null, authTokenHash: null };
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifySignedTokenFormat(token, sessionSecret)) {
    return { authUser: null, authTokenHash: null };
  }

  const tokenHash = hashToken(token);
  const now = Date.now();
  const row = db
    .prepare(
      `SELECT u.id, u.full_name, u.email, u.phone, s.expires_at
       FROM sessions s
       INNER JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(tokenHash, now) as
    | {
        id: number;
        full_name: string;
        email: string;
        phone: string;
        expires_at: number;
      }
    | undefined;

  if (!row) {
    return { authUser: null, authTokenHash: null };
  }

  return {
    authUser: {
      id: row.id,
      fullName: row.full_name,
      email: row.email,
      phone: row.phone,
    },
    authTokenHash: tokenHash,
  };
}

export function createApiHandler(options: {
  db: AppDatabase;
  sessionSecret?: string;
}) {
  const { db } = options;
  const sessionSecret =
    options.sessionSecret ||
    (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim()) ||
    crypto.randomBytes(32).toString('hex');

  return async function handleApiRequest(
    req: IncomingMessage,
    res: ServerResponse,
  ): Promise<void> {
    applySecurityHeaders(res);

    const method = (req.method || 'GET').toUpperCase();
    const urlObj = new URL(req.url || '/', 'http://localhost');
    const pathname = urlObj.pathname;

    if (method === 'GET' && pathname === '/api/health') {
      sendJson(res, 200, { ok: true, storage: 'sqlite' });
      return;
    }

    const { authUser, authTokenHash } = resolveBearerSession(req, db, sessionSecret);

    let body: Record<string, unknown> = {};
    if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
      try {
        body = await readJsonBody(req);
      } catch (err) {
        if (err instanceof BodyTooLargeError) {
          sendJson(res, 413, { error: 'Ukuran data melebihi batas yang diizinkan.' });
          return;
        }
        sendJson(res, 400, { error: 'Format data JSON tidak valid.' });
        return;
      }
    }

    // POST /api/auth/register
    if (method === 'POST' && pathname === '/api/auth/register') {
      const ip = getClientIp(req);
      const rateKey = `register:ip:${ip}`;
      const currentLimit = checkRateLimitStatus(db, rateKey, REGISTER_IP_POLICY);
      if (!currentLimit.allowed) {
        logAuthAttempt(db, {
          attemptType: 'register',
          identifier: normalizeEmail(body.email) || 'unknown',
          ipAddress: ip,
          success: false,
          statusReason: 'rate_limited',
        });
        sendJson(
          res,
          429,
          {
            error:
              'Terlalu banyak percobaan registrasi. Silakan tunggu sementara sebelum mencoba lagi.',
            retryAfterSeconds: currentLimit.retryAfterSeconds,
            lockedUntil: currentLimit.lockedUntil,
          },
          { 'Retry-After': String(currentLimit.retryAfterSeconds) },
        );
        return;
      }

      const fullName = sanitizeText(body.fullName, 80);
      const email = normalizeEmail(body.email);
      const phone = normalizePhoneDigits(body.phone);
      const password = body.password;

      if (fullName.length < 2) {
        recordRateLimitHit(db, rateKey, REGISTER_IP_POLICY);
        logAuthAttempt(db, {
          attemptType: 'register',
          identifier: email || phone || 'invalid',
          ipAddress: ip,
          success: false,
          statusReason: 'validation_error',
        });
        sendJson(res, 400, { error: 'Nama lengkap minimal 2 karakter.' });
        return;
      }

      if (!isValidEmail(email)) {
        recordRateLimitHit(db, rateKey, REGISTER_IP_POLICY);
        logAuthAttempt(db, {
          attemptType: 'register',
          identifier: email || 'invalid_email',
          ipAddress: ip,
          success: false,
          statusReason: 'validation_error',
        });
        sendJson(res, 400, { error: 'Format alamat email tidak valid.' });
        return;
      }

      if (!isValidPhone(phone)) {
        recordRateLimitHit(db, rateKey, REGISTER_IP_POLICY);
        logAuthAttempt(db, {
          attemptType: 'register',
          identifier: email,
          ipAddress: ip,
          success: false,
          statusReason: 'validation_error',
        });
        sendJson(res, 400, {
          error: 'Nomor WhatsApp harus valid (contoh: 081234567890 atau 6281234567890).',
        });
        return;
      }

      const pwCheck = validatePasswordStrength(password);
      if (!pwCheck.valid) {
        recordRateLimitHit(db, rateKey, REGISTER_IP_POLICY);
        logAuthAttempt(db, {
          attemptType: 'register',
          identifier: email,
          ipAddress: ip,
          success: false,
          statusReason: 'validation_error',
        });
        sendJson(res, 400, { error: pwCheck.error });
        return;
      }

      const existing = db
        .prepare('SELECT id FROM users WHERE email = ? OR phone = ?')
        .get(email, phone) as { id: number } | undefined;

      if (existing) {
        const hit = recordRateLimitHit(db, rateKey, REGISTER_IP_POLICY);
        logAuthAttempt(db, {
          attemptType: 'register',
          identifier: email,
          ipAddress: ip,
          success: false,
          statusReason: 'duplicate_account',
        });
        if (!hit.allowed) {
          sendJson(
            res,
            429,
            {
              error: 'Terlalu banyak percobaan registrasi. Silakan tunggu sementara.',
              retryAfterSeconds: hit.retryAfterSeconds,
              lockedUntil: hit.lockedUntil,
            },
            { 'Retry-After': String(hit.retryAfterSeconds) },
          );
          return;
        }
        sendJson(res, 409, { error: 'Email atau nomor WhatsApp sudah terdaftar.' });
        return;
      }

      const nowIso = new Date().toISOString();
      const passwordHash = hashPassword(password as string);

      const insertUser = db
        .prepare(
          `INSERT INTO users (full_name, email, phone, password_hash, created_at)
           VALUES (?, ?, ?, ?, ?)`,
        )
        .run(fullName, email, phone, passwordHash, nowIso);

      const userId = Number(insertUser.lastInsertRowid);
      const { token, tokenHash } = signSessionToken(sessionSecret);
      const expiresAt = Date.now() + SESSION_TTL_MS;

      db.prepare(
        `INSERT INTO sessions (user_id, token_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?)`,
      ).run(userId, tokenHash, expiresAt, nowIso);

      recordRateLimitHit(db, rateKey, REGISTER_IP_POLICY);
      logAuthAttempt(db, {
        attemptType: 'register',
        identifier: email,
        ipAddress: ip,
        success: true,
        statusReason: 'ok',
      });

      sendJson(res, 201, {
        token,
        user: {
          id: userId,
          fullName,
          email,
          phone,
        },
      });
      return;
    }

    // POST /api/auth/login
    if (method === 'POST' && pathname === '/api/auth/login') {
      const ip = getClientIp(req);
      const rawIdentifier = sanitizeText(body.identifier, 120);
      const password = typeof body.password === 'string' ? body.password : '';
      const emailCandidate = normalizeEmail(rawIdentifier);
      const phoneCandidate = normalizePhoneDigits(rawIdentifier);
      const normalizedAcctKey = emailCandidate || phoneCandidate || 'empty';

      const ipRateKey = `login:ip:${ip}`;
      const acctRateKey = `login:acct:${ip}:${normalizedAcctKey}`;

      const ipLimit = checkRateLimitStatus(db, ipRateKey, LOGIN_IP_POLICY);
      const acctLimit = checkRateLimitStatus(db, acctRateKey, LOGIN_ACCOUNT_POLICY);

      if (!ipLimit.allowed || !acctLimit.allowed) {
        const retryAfterSeconds = Math.max(
          ipLimit.retryAfterSeconds,
          acctLimit.retryAfterSeconds,
        );
        const lockedUntil = Math.max(ipLimit.lockedUntil, acctLimit.lockedUntil);
        logAuthAttempt(db, {
          attemptType: 'login',
          identifier: normalizedAcctKey,
          ipAddress: ip,
          success: false,
          statusReason: 'rate_limited',
        });
        sendJson(
          res,
          429,
          {
            error:
              'Terlalu banyak percobaan login gagal. Demi keamanan, Anda harus menunggu hingga hitungan mundur selesai.',
            retryAfterSeconds,
            lockedUntil,
            remainingAttempts: 0,
          },
          { 'Retry-After': String(retryAfterSeconds) },
        );
        return;
      }

      if (!rawIdentifier || !password) {
        sendJson(res, 400, {
          error: 'Email / No. WhatsApp dan kata sandi wajib diisi.',
        });
        return;
      }

      const userRow = db
        .prepare(
          `SELECT id, full_name, email, phone, password_hash
           FROM users
           WHERE email = ? OR phone = ?`,
        )
        .get(emailCandidate, phoneCandidate || '__no_phone__') as
        | {
            id: number;
            full_name: string;
            email: string;
            phone: string;
            password_hash: string;
          }
        | undefined;

      const passwordValid = userRow
        ? verifyPassword(password, userRow.password_hash)
        : false;

      if (!userRow || !passwordValid) {
        const acctHit = recordRateLimitHit(db, acctRateKey, LOGIN_ACCOUNT_POLICY);
        const ipHit = recordRateLimitHit(db, ipRateKey, LOGIN_IP_POLICY);
        logAuthAttempt(db, {
          attemptType: 'login',
          identifier: normalizedAcctKey,
          ipAddress: ip,
          success: false,
          statusReason: 'invalid_credentials',
        });

        if (!acctHit.allowed || !ipHit.allowed) {
          const retryAfterSeconds = Math.max(
            acctHit.retryAfterSeconds,
            ipHit.retryAfterSeconds,
          );
          const lockedUntil = Math.max(acctHit.lockedUntil, ipHit.lockedUntil);
          sendJson(
            res,
            429,
            {
              error:
                'Batas percobaan login gagal tercapai. Silakan tunggu hingga waktu jeda selesai sebelum mencoba lagi.',
              retryAfterSeconds,
              lockedUntil,
              remainingAttempts: 0,
            },
            { 'Retry-After': String(retryAfterSeconds) },
          );
          return;
        }

        sendJson(res, 401, {
          error: 'Email / No. WhatsApp atau kata sandi salah.',
          remainingAttempts: acctHit.remainingAttempts,
        });
        return;
      }

      clearRateLimit(db, acctRateKey);

      const { token, tokenHash } = signSessionToken(sessionSecret);
      const nowIso = new Date().toISOString();
      const expiresAt = Date.now() + SESSION_TTL_MS;

      db.prepare(
        `INSERT INTO sessions (user_id, token_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?)`,
      ).run(userRow.id, tokenHash, expiresAt, nowIso);

      logAuthAttempt(db, {
        attemptType: 'login',
        identifier: userRow.email,
        ipAddress: ip,
        success: true,
        statusReason: 'ok',
      });

      sendJson(res, 200, {
        token,
        user: {
          id: userRow.id,
          fullName: userRow.full_name,
          email: userRow.email,
          phone: userRow.phone,
        },
      });
      return;
    }

    // POST /api/auth/logout
    if (method === 'POST' && pathname === '/api/auth/logout') {
      if (!authUser) {
        sendJson(res, 401, {
          error: 'Sesi tidak valid atau sudah berakhir. Silakan masuk kembali.',
        });
        return;
      }
      if (authTokenHash) {
        db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(authTokenHash);
      }
      sendJson(res, 200, { ok: true });
      return;
    }

    // GET /api/auth/me
    if (method === 'GET' && pathname === '/api/auth/me') {
      if (!authUser) {
        sendJson(res, 401, {
          error: 'Sesi tidak valid atau sudah berakhir. Silakan masuk kembali.',
        });
        return;
      }
      sendJson(res, 200, { user: authUser });
      return;
    }

    // GET /api/auth/attempts
    if (method === 'GET' && pathname === '/api/auth/attempts') {
      if (!authUser) {
        sendJson(res, 401, {
          error: 'Sesi tidak valid atau sudah berakhir. Silakan masuk kembali.',
        });
        return;
      }
      const rows = db
        .prepare(
          `SELECT id, attempt_type, success, status_reason, created_at
           FROM auth_attempt_logs
           WHERE identifier = ? OR identifier = ?
           ORDER BY id DESC
           LIMIT 15`,
        )
        .all(authUser.email, authUser.phone) as Array<{
        id: number;
        attempt_type: string;
        success: number;
        status_reason: string;
        created_at: string;
      }>;

      sendJson(res, 200, {
        attempts: rows.map((r) => ({
          id: r.id,
          attemptType: r.attempt_type,
          success: r.success === 1,
          statusReason: r.status_reason,
          createdAt: r.created_at,
        })),
      });
      return;
    }

    // POST /api/bookings
    if (method === 'POST' && pathname === '/api/bookings') {
      const ip = getClientIp(req);
      const rateKey = `booking:ip:${ip}`;
      const bookingLimit = recordRateLimitHit(db, rateKey, BOOKING_IP_POLICY);
      if (!bookingLimit.allowed) {
        sendJson(
          res,
          429,
          {
            error:
              'Terlalu banyak pengiriman booking dalam waktu singkat. Silakan tunggu sebentar.',
            retryAfterSeconds: bookingLimit.retryAfterSeconds,
          },
          { 'Retry-After': String(bookingLimit.retryAfterSeconds) },
        );
        return;
      }

      const customerName = sanitizeText(body.customerName, 80);
      const rawPhone = sanitizeText(body.customerPhone, 30);
      const normalizedPhone = normalizePhoneDigits(rawPhone);
      const vehicleId = Number(body.vehicleId);
      const startDate = sanitizeText(body.startDate, 10);
      const pickupTime = sanitizeText(body.pickupTime, 5);
      const durationDays = Number(body.durationDays);
      const passengerCount = Number(body.passengerCount);
      const tripDestination = sanitizeText(body.tripDestination, 160);
      const pickupRegion = sanitizeText(body.pickupRegion, 40);
      const pickupAddress = sanitizeText(body.pickupAddress, 240);
      const pickupLat = Number(body.pickupLat);
      const pickupLng = Number(body.pickupLng);
      const pickupPhotoName = sanitizeText(body.pickupPhotoName, 120);
      const dropoffRegion = sanitizeText(body.dropoffRegion, 40);
      const dropoffAddress = sanitizeText(body.dropoffAddress, 240);
      const dropoffLat = Number(body.dropoffLat);
      const dropoffLng = Number(body.dropoffLng);
      const dropoffPhotoName = sanitizeText(body.dropoffPhotoName, 120);
      const notes = sanitizeText(body.notes, 500);

      if (customerName.length < 2) {
        sendJson(res, 400, { error: 'Nama lengkap wajib diisi (minimal 2 karakter).' });
        return;
      }
      if (!isValidPhone(normalizedPhone)) {
        sendJson(res, 400, { error: 'Nomor WhatsApp aktif wajib diisi dengan benar.' });
        return;
      }

      const selectedVehicle = STATIC_VEHICLES.find((v) => v.id === vehicleId);
      if (!selectedVehicle) {
        sendJson(res, 400, { error: 'Armada yang dipilih tidak valid.' });
        return;
      }

      if (!Number.isInteger(durationDays) || durationDays < 1 || durationDays > 30) {
        sendJson(res, 400, { error: 'Durasi rental harus antara 1 hingga 30 hari.' });
        return;
      }

      const endDate = addDaysIso(startDate, durationDays);
      const dayCheck = calculateRentalDays(startDate, endDate);
      if (dayCheck.valid === false) {
        sendJson(res, 400, { error: dayCheck.error });
        return;
      }

      if (!isValidTime24h(pickupTime)) {
        sendJson(res, 400, {
          error: 'Jam penjemputan harus menggunakan format HH:MM.',
        });
        return;
      }

      if (
        !Number.isInteger(passengerCount) ||
        passengerCount < 1 ||
        passengerCount > selectedVehicle.passengerCapacity
      ) {
        sendJson(res, 400, {
          error: `Jumlah penumpang untuk ${selectedVehicle.name} maksimal ${selectedVehicle.passengerCapacity} orang.`,
        });
        return;
      }

      if (tripDestination.length < 2) {
        sendJson(res, 400, { error: 'Tujuan perjalanan wajib diisi.' });
        return;
      }

      if (!VALID_REGIONS.has(pickupRegion) || !VALID_REGIONS.has(dropoffRegion)) {
        sendJson(res, 400, {
          error: 'Wilayah penjemputan atau pengantaran tidak valid.',
        });
        return;
      }

      if (pickupAddress.length < 3 || dropoffAddress.length < 3) {
        sendJson(res, 400, {
          error: 'Alamat penjemputan dan pengantaran wajib diisi.',
        });
        return;
      }

      if (
        !Number.isFinite(pickupLat) ||
        pickupLat < -90 ||
        pickupLat > 90 ||
        !Number.isFinite(pickupLng) ||
        pickupLng < -180 ||
        pickupLng > 180 ||
        !Number.isFinite(dropoffLat) ||
        dropoffLat < -90 ||
        dropoffLat > 90 ||
        !Number.isFinite(dropoffLng) ||
        dropoffLng < -180 ||
        dropoffLng > 180
      ) {
        sendJson(res, 400, { error: 'Koordinat lokasi GPS tidak valid.' });
        return;
      }

      const costSummary = calculateBookingCostSummary({
        priceMode: selectedVehicle.pricing.priceMode,
        dailyRate: selectedVehicle.pricing.dailyRate,
        durationDays: dayCheck.days,
        pickupRegion,
        dropoffRegion,
      });

      const bookingCode = generateBookingCode();
      const nowIso = new Date().toISOString();
      const userId = authUser ? authUser.id : null;

      const result = db
        .prepare(
          `INSERT INTO bookings (
            booking_code, user_id, customer_name, customer_phone,
            vehicle_id, vehicle_name, price_mode, daily_rate,
            start_date, pickup_time, duration_days, passenger_count, trip_destination,
            pickup_region, pickup_address, pickup_lat, pickup_lng, pickup_photo_name,
            dropoff_region, dropoff_address, dropoff_lat, dropoff_lng, dropoff_photo_name,
            location_fee, estimated_total, notes, status, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          bookingCode,
          userId,
          customerName,
          rawPhone,
          selectedVehicle.id,
          selectedVehicle.name,
          selectedVehicle.pricing.priceMode,
          selectedVehicle.pricing.dailyRate,
          startDate,
          pickupTime,
          dayCheck.days,
          passengerCount,
          tripDestination,
          pickupRegion,
          pickupAddress,
          pickupLat,
          pickupLng,
          pickupPhotoName,
          dropoffRegion,
          dropoffAddress,
          dropoffLat,
          dropoffLng,
          dropoffPhotoName,
          costSummary.locationFeeInfo.totalFee,
          costSummary.grandTotal,
          notes,
          'pending_whatsapp',
          nowIso,
        );

      const whatsappUrl = buildWhatsAppDirectBookingUrl({
        whatsappNumber: STATIC_SITE_SETTINGS.whatsapp_number || '6282343717712',
        customerName,
        customerPhone: rawPhone,
        vehicleName: selectedVehicle.name,
        startDate,
        pickupTime,
        durationDays: dayCheck.days,
        passengerCount,
        tripDestination,
        pickupRegion,
        pickupAddress,
        pickupLat,
        pickupLng,
        pickupPhotoName,
        dropoffRegion,
        dropoffAddress,
        dropoffLat,
        dropoffLng,
        dropoffPhotoName,
        priceMode: selectedVehicle.pricing.priceMode,
        dailyRate: selectedVehicle.pricing.dailyRate,
        locationFee: costSummary.locationFeeInfo.totalFee,
        estimatedTotal: costSummary.grandTotal,
        notes: notes
          ? `[Kode Booking: ${bookingCode}] ${notes}`
          : `[Kode Booking: ${bookingCode}]`,
      });

      sendJson(res, 201, {
        booking: {
          id: Number(result.lastInsertRowid),
          bookingCode,
          vehicleId: selectedVehicle.id,
          vehicleName: selectedVehicle.name,
          priceMode: selectedVehicle.pricing.priceMode,
          dailyRate: selectedVehicle.pricing.dailyRate,
          startDate,
          pickupTime,
          durationDays: dayCheck.days,
          passengerCount,
          tripDestination,
          pickupRegion,
          pickupAddress,
          dropoffRegion,
          dropoffAddress,
          locationFee: costSummary.locationFeeInfo.totalFee,
          estimatedTotal: costSummary.grandTotal,
          status: 'pending_whatsapp',
          createdAt: nowIso,
        },
        whatsappUrl,
      });
      return;
    }

    // GET /api/bookings/my
    if (method === 'GET' && pathname === '/api/bookings/my') {
      if (!authUser) {
        sendJson(res, 401, {
          error: 'Sesi tidak valid atau sudah berakhir. Silakan masuk kembali.',
        });
        return;
      }

      const rows = db
        .prepare(
          `SELECT
            id, booking_code, customer_name, customer_phone,
            vehicle_id, vehicle_name, price_mode, daily_rate,
            start_date, pickup_time, duration_days, passenger_count, trip_destination,
            pickup_region, pickup_address, pickup_lat, pickup_lng, pickup_photo_name,
            dropoff_region, dropoff_address, dropoff_lat, dropoff_lng, dropoff_photo_name,
            location_fee, estimated_total, notes, status, created_at
           FROM bookings
           WHERE user_id = ?
           ORDER BY id DESC
           LIMIT 50`,
        )
        .all(authUser.id) as Array<{
        id: number;
        booking_code: string;
        customer_name: string;
        customer_phone: string;
        vehicle_id: number;
        vehicle_name: string;
        price_mode: 'starting_estimate' | 'call_me';
        daily_rate: number;
        start_date: string;
        pickup_time: string;
        duration_days: number;
        passenger_count: number;
        trip_destination: string;
        pickup_region: string;
        pickup_address: string;
        pickup_lat: number;
        pickup_lng: number;
        pickup_photo_name: string;
        dropoff_region: string;
        dropoff_address: string;
        dropoff_lat: number;
        dropoff_lng: number;
        dropoff_photo_name: string;
        location_fee: number;
        estimated_total: number;
        notes: string;
        status: string;
        created_at: string;
      }>;

      sendJson(res, 200, {
        bookings: rows.map((row) => ({
          id: row.id,
          bookingCode: row.booking_code,
          customerName: row.customer_name,
          customerPhone: row.customer_phone,
          vehicleId: row.vehicle_id,
          vehicleName: row.vehicle_name,
          priceMode: row.price_mode,
          dailyRate: row.daily_rate,
          startDate: row.start_date,
          pickupTime: row.pickup_time,
          durationDays: row.duration_days,
          passengerCount: row.passenger_count,
          tripDestination: row.trip_destination,
          pickupRegion: row.pickup_region,
          pickupAddress: row.pickup_address,
          dropoffRegion: row.dropoff_region,
          dropoffAddress: row.dropoff_address,
          locationFee: row.location_fee,
          estimatedTotal: row.estimated_total,
          status: row.status,
          createdAt: row.created_at,
          whatsappUrl: buildWhatsAppDirectBookingUrl({
            whatsappNumber: STATIC_SITE_SETTINGS.whatsapp_number || '6282343717712',
            customerName: row.customer_name,
            customerPhone: row.customer_phone,
            vehicleName: row.vehicle_name,
            startDate: row.start_date,
            pickupTime: row.pickup_time,
            durationDays: row.duration_days,
            passengerCount: row.passenger_count,
            tripDestination: row.trip_destination,
            pickupRegion: row.pickup_region,
            pickupAddress: row.pickup_address,
            pickupLat: row.pickup_lat,
            pickupLng: row.pickup_lng,
            pickupPhotoName: row.pickup_photo_name,
            dropoffRegion: row.dropoff_region,
            dropoffAddress: row.dropoff_address,
            dropoffLat: row.dropoff_lat,
            dropoffLng: row.dropoff_lng,
            dropoffPhotoName: row.dropoff_photo_name,
            priceMode: row.price_mode,
            dailyRate: row.daily_rate,
            locationFee: row.location_fee,
            estimatedTotal: row.estimated_total,
            notes: row.notes
              ? `[Kode Booking: ${row.booking_code}] ${row.notes}`
              : `[Kode Booking: ${row.booking_code}]`,
          }),
        })),
      });
      return;
    }

    // PATCH /api/bookings/:id/cancel
    const cancelMatch = /^\/api\/bookings\/(\d+)\/cancel$/.exec(pathname);
    if (method === 'PATCH' && cancelMatch) {
      if (!authUser) {
        sendJson(res, 401, {
          error: 'Sesi tidak valid atau sudah berakhir. Silakan masuk kembali.',
        });
        return;
      }

      const bookingId = Number(cancelMatch[1]);
      if (!Number.isInteger(bookingId) || bookingId <= 0) {
        sendJson(res, 400, { error: 'ID booking tidak valid.' });
        return;
      }

      const existing = db
        .prepare('SELECT id, status FROM bookings WHERE id = ? AND user_id = ?')
        .get(bookingId, authUser.id) as { id: number; status: string } | undefined;

      if (!existing) {
        sendJson(res, 404, { error: 'Booking tidak ditemukan pada akun Anda.' });
        return;
      }

      if (existing.status === 'cancelled') {
        sendJson(res, 400, { error: 'Booking sudah dibatalkan sebelumnya.' });
        return;
      }

      db.prepare('UPDATE bookings SET status = ? WHERE id = ? AND user_id = ?').run(
        'cancelled',
        bookingId,
        authUser.id,
      );

      sendJson(res, 200, { ok: true, id: bookingId, status: 'cancelled' });
      return;
    }

    sendJson(res, 404, { error: 'Endpoint API tidak ditemukan.' });
  };
}
