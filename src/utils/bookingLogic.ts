export type VehicleCategory =
  | 'Toyota Avanza'
  | 'Toyota Innova Reborn'
  | 'Toyota Hiace'
  | 'Isuzu Elf Long';

export type ServiceType = 'dengan_sopir';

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

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayDate = parseIsoDate(todayStr);
  if (todayDate && start.getTime() <= todayDate.getTime()) {
    return {
      valid: false,
      error: 'Pemesanan minimal dimulai untuk hari esok. Tidak dapat memilih hari ini atau tanggal lampau.',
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
  const days = diffDays + 1;
  return { valid: true, days };
}

export interface LocationFeeResult {
  pickupFee: number;
  dropoffFee: number;
  totalFee: number;
  description: string;
}

export function calculateLocationFees(
  pickupRegion: string,
  dropoffRegion: string,
): LocationFeeResult {
  let pickupFee = 0;
  let dropoffFee = 0;

  if (pickupRegion === 'Kota Batu') {
    pickupFee = 250000;
  }
  if (dropoffRegion === 'Kota Batu') {
    dropoffFee = 250000;
  }

  const totalFee = pickupFee + dropoffFee;
  const parts: string[] = [];
  if (pickupFee > 0) parts.push('Penjemputan Kota Batu (+Rp 250.000)');
  if (dropoffFee > 0) parts.push('Pengantaran Kota Batu (+Rp 250.000)');
  if (pickupRegion === 'Malang Kota' && dropoffRegion === 'Malang Kota') {
    parts.push('Wilayah Malang Kota (Rp 0)');
  }

  return {
    pickupFee,
    dropoffFee,
    totalFee,
    description: parts.length > 0 ? parts.join(' | ') : 'Malang Kota (Rp 0)',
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

export interface WhatsAppDirectBookingPayload {
  whatsappNumber: string;
  customerName: string;
  customerPhone: string;
  vehicleName: string;
  startDate: string;
  pickupTime: string;
  durationDays: number;
  passengerCount: number;
  tripDestination: string;
  pickupRegion: string;
  pickupAddress: string;
  pickupLat?: number;
  pickupLng?: number;
  pickupPhotoName?: string;
  dropoffRegion: string;
  dropoffAddress: string;
  dropoffLat?: number;
  dropoffLng?: number;
  dropoffPhotoName?: string;
  priceMode?: 'starting_estimate' | 'call_me';
  dailyRate: number;
  locationFee: number;
  estimatedTotal: number;
  notes?: string;
}

export interface BookingCostSummary {
  isCallMe: boolean;
  baseTotal: number;
  locationFeeInfo: LocationFeeResult;
  grandTotal: number;
  baseLabel: string;
  locationFeeLabel: string;
  totalLabel: string;
}

export function formatFeeRupiah(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'Rp 0';
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function isCallMePricing(pricing: {
  priceMode?: 'starting_estimate' | 'call_me';
  dailyRate: number;
}): boolean {
  return pricing.priceMode === 'call_me' || pricing.dailyRate <= 0;
}

export function formatVehicleRateLabel(pricing: {
  priceMode?: 'starting_estimate' | 'call_me';
  dailyRate: number;
}): string {
  if (isCallMePricing(pricing)) {
    return 'Call Me';
  }
  return `Mulai ${formatRupiah(pricing.dailyRate)} / hari`;
}

export function calculateBookingCostSummary(params: {
  priceMode?: 'starting_estimate' | 'call_me';
  dailyRate: number;
  durationDays: number;
  pickupRegion: string;
  dropoffRegion: string;
}): BookingCostSummary {
  const locationFeeInfo = calculateLocationFees(params.pickupRegion, params.dropoffRegion);
  const callMe = isCallMePricing({ priceMode: params.priceMode, dailyRate: params.dailyRate });
  const locationFeeLabel = formatFeeRupiah(locationFeeInfo.totalFee);

  if (callMe) {
    return {
      isCallMe: true,
      baseTotal: 0,
      locationFeeInfo,
      grandTotal: 0,
      baseLabel: 'Call Me',
      locationFeeLabel,
      totalLabel:
        locationFeeInfo.totalFee > 0
          ? `Call Me (+ Biaya Wilayah ${locationFeeLabel})`
          : 'Call Me',
    };
  }

  const days = Math.max(1, params.durationDays);
  const baseTotal = params.dailyRate * days;
  const grandTotal = baseTotal + locationFeeInfo.totalFee;

  return {
    isCallMe: false,
    baseTotal,
    locationFeeInfo,
    grandTotal,
    baseLabel: `Mulai ${formatRupiah(baseTotal)}`,
    locationFeeLabel,
    totalLabel: `Mulai ${formatRupiah(grandTotal)}`,
  };
}

export function buildWhatsAppDirectBookingMessage(payload: WhatsAppDirectBookingPayload): string {
  const pickupCoord = payload.pickupLat && payload.pickupLng ? ` (${payload.pickupLat.toFixed(5)}, ${payload.pickupLng.toFixed(5)}) - https://maps.google.com/?q=${payload.pickupLat},${payload.pickupLng}` : '';
  const dropoffCoord = payload.dropoffLat && payload.dropoffLng ? ` (${payload.dropoffLat.toFixed(5)}, ${payload.dropoffLng.toFixed(5)}) - https://maps.google.com/?q=${payload.dropoffLat},${payload.dropoffLng}` : '';
  const pickupPhotoText = payload.pickupPhotoName ? ` (Lampiran foto dipilih: ${payload.pickupPhotoName})` : ' (Belum ada lampiran foto, akan dikirim terpisah di chat)';
  const dropoffPhotoText = payload.dropoffPhotoName ? ` (Lampiran foto dipilih: ${payload.dropoffPhotoName})` : ' (Belum ada lampiran foto, akan dikirim terpisah di chat)';

  const callMe = isCallMePricing({
    priceMode: payload.priceMode,
    dailyRate: payload.dailyRate,
  });
  const locationFeeText = formatFeeRupiah(payload.locationFee);
  const rateSummaryLine = callMe
    ? `Tarif Sewa (${payload.durationDays} hari): Call Me (Konfirmasi via WhatsApp)`
    : `Estimasi Tarif Sewa (${payload.durationDays} hari): Mulai ${formatRupiah(payload.dailyRate * payload.durationDays)}`;
  const totalSummaryLine = callMe
    ? `Total Estimasi Biaya: ${
        payload.locationFee > 0 ? `Call Me (+ Biaya Wilayah ${locationFeeText})` : 'Call Me'
      }`
    : `Total Estimasi Biaya: Mulai ${formatRupiah(payload.estimatedTotal)}`;

  return [
    'Halo Sahabat Holiday, saya ingin melakukan pemesanan kendaraan dengan sopir.',
    `Nama: ${payload.customerName}`,
    `No. WhatsApp: ${payload.customerPhone}`,
    `Kendaraan: ${payload.vehicleName}`,
    `Tanggal Jemput: ${payload.startDate}`,
    `Jam Jemput: ${payload.pickupTime}`,
    `Durasi Rental: ${payload.durationDays} Hari`,
    `Jumlah Penumpang: ${payload.passengerCount} Orang`,
    `Tujuan Perjalanan: ${payload.tripDestination}`,
    `Wilayah Penjemputan: ${payload.pickupRegion}`,
    `Alamat Jemput: ${payload.pickupAddress}${pickupCoord}${pickupPhotoText}`,
    `Wilayah Pengantaran: ${payload.dropoffRegion}`,
    `Alamat Drop-off: ${payload.dropoffAddress}${dropoffCoord}${dropoffPhotoText}`,
    rateSummaryLine,
    `Biaya Tambahan Wilayah: ${locationFeeText}`,
    totalSummaryLine,
    `Catatan Tambahan: ${payload.notes && payload.notes.trim() ? payload.notes.trim() : '-'}`,
    '',
    'Catatan: Layanan wajib menggunakan sopir (tidak ada lepas kunci). Foto lokasi penjemputan/pengantaran akan saya lampirkan di chat WhatsApp ini.',
  ].join('\n');
}

export function buildWhatsAppDirectBookingUrl(payload: WhatsAppDirectBookingPayload): string {
  const target = normalizeWhatsAppNumber(payload.whatsappNumber);
  const message = buildWhatsAppDirectBookingMessage(payload);
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}

export function formatRupiah(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number(amount) <= 0) {
    return 'Call Me';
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
