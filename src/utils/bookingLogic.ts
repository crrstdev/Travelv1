export type VehicleCategory =
  | 'Toyota Avanza'
  | 'Toyota Innova Reborn'
  | 'Toyota Hiace'
  | 'Isuzu Elf Long';

export type ServiceType = 'dengan_sopir' | 'lepas_kunci';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'completed'
  | 'cancelled';

export interface PriceEstimateInput {
  days: number;
  serviceType: ServiceType;
  basePrice: number | null;
  withDriverPrice: number | null;
  selfDrivePrice: number | null;
}

export interface PriceEstimateResult {
  unitPrice: number | null;
  totalPrice: number | null;
  priceConfigured: boolean;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseIsoDate(dateStr: string): Date | null {
  if (!ISO_DATE_RE.test(dateStr)) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }
  return parsed;
}

export function getTomorrowIso(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().slice(0, 10);
}

export function calculateRentalDays(
  startDate: string,
  endDate: string,
): { valid: true; days: number } | { valid: false; error: string } {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  if (!start || !end) {
    return {
      valid: false,
      error: 'Format tanggal mulai dan tanggal selesai harus valid (YYYY-MM-DD).',
    };
  }

  // Prevent booking on past dates or today (must be starting from tomorrow at earliest)
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayDate = parseIsoDate(todayStr);
  if (todayDate && start.getTime() <= todayDate.getTime()) {
    return {
      valid: false,
      error: 'Pemesanan (booking) minimal dimulai untuk hari esok. Tidak dapat memilih hari ini atau tanggal lampau.',
    };
  }

  if (end.getTime() < start.getTime()) {
    return {
      valid: false,
      error: 'Tanggal selesai tidak boleh sebelum tanggal mulai.',
    };
  }
  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  // Total hari sewa dihitung inklusif (tanggal mulai s.d. tanggal selesai)
  const days = diffDays + 1;
  return { valid: true, days };
}

export function doDateRangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  const s1 = parseIsoDate(aStart);
  const e1 = parseIsoDate(aEnd);
  const s2 = parseIsoDate(bStart);
  const e2 = parseIsoDate(bEnd);
  if (!s1 || !e1 || !s2 || !e2) return false;
  return s1.getTime() <= e2.getTime() && s2.getTime() <= e1.getTime();
}

export function calculateEstimatedPrice(input: PriceEstimateInput): PriceEstimateResult {
  const rawRate =
    input.serviceType === 'dengan_sopir'
      ? input.withDriverPrice ?? input.basePrice
      : input.selfDrivePrice ?? input.basePrice;

  if (rawRate === null || rawRate === undefined || Number(rawRate) <= 0 || input.days <= 0) {
    return {
      unitPrice: null,
      totalPrice: null,
      priceConfigured: false,
    };
  }

  const unitPrice = Math.round(Number(rawRate));
  const totalPrice = unitPrice * input.days;
  return {
    unitPrice,
    totalPrice,
    priceConfigured: true,
  };
}

export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '6282343717712';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  return `62${digits}`;
}

export interface WhatsAppBookingPayload {
  whatsappNumber: string;
  customerName: string;
  vehicleName: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  pickupLocation: string;
  serviceType: ServiceType;
  estimatedTotal?: number | null;
  bookingCode?: string;
  notes?: string;
}

export function buildWhatsAppBookingMessage(payload: WhatsAppBookingPayload): string {
  const serviceLabel =
    payload.serviceType === 'dengan_sopir' ? 'Dengan Sopir' : 'Lepas Kunci';
  const noteParts: string[] = [];
  if (payload.bookingCode) {
    noteParts.push(`Kode Permintaan: ${payload.bookingCode}`);
  }
  if (payload.estimatedTotal && payload.estimatedTotal > 0) {
    noteParts.push(`Estimasi Biaya: ${formatRupiah(payload.estimatedTotal)}`);
  }
  if (payload.notes && payload.notes.trim()) {
    noteParts.push(payload.notes.trim());
  }
  const combinedNotes = noteParts.length > 0 ? noteParts.join(' | ') : '-';

  return [
    'Halo Sahabat Holiday, saya ingin booking kendaraan.',
    `Nama: ${payload.customerName}`,
    `Kendaraan: ${payload.vehicleName}`,
    `Tanggal mulai: ${payload.startDate}`,
    `Tanggal selesai: ${payload.endDate}`,
    `Durasi: ${payload.durationDays} Hari`,
    `Lokasi penjemputan: ${payload.pickupLocation}`,
    `Jenis layanan: ${serviceLabel}`,
    `Catatan: ${combinedNotes}`,
  ].join('\n');
}

export function buildWhatsAppBookingUrl(payload: WhatsAppBookingPayload): string {
  const target = normalizeWhatsAppNumber(payload.whatsappNumber);
  const message = buildWhatsAppBookingMessage(payload);
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}

export function formatRupiah(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number(amount) <= 0) {
    return 'Hubungi WhatsApp';
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function slugifyVehicle(name: string, suffix?: string | number): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return suffix !== undefined ? `${base}-${suffix}` : base;
}
