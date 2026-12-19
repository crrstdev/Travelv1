import type { AppRoute, Locale, PickupDropoffArea, VehicleSlug } from '../types/rental';

export const VALID_SLUGS: VehicleSlug[] = [
  'hiace-premio',
  'avanza',
  'innova-reborn',
  'innova-zenix',
  'hiace-commuter',
];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidVehicleSlug(slug: string): slug is VehicleSlug {
  return VALID_SLUGS.includes(slug as VehicleSlug);
}

export function parseAppRoute(pathname: string, fallbackLocale: Locale = 'id'): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);

  if (parts.length === 0) {
    return { lang: fallbackLocale, view: 'home', vehicleSlug: null };
  }

  const first = parts[0].toLowerCase();
  if (first === 'id') {
    if (parts.length === 1) return { lang: 'id', view: 'home', vehicleSlug: null };
    if (parts[1] === 'armada') {
      if (parts[2] && isValidVehicleSlug(parts[2])) {
        return { lang: 'id', view: 'vehicle', vehicleSlug: parts[2] };
      }
      return { lang: 'id', view: 'fleet', vehicleSlug: null };
    }
    return { lang: 'id', view: 'home', vehicleSlug: null };
  }

  if (first === 'en') {
    if (parts.length === 1) return { lang: 'en', view: 'home', vehicleSlug: null };
    if (parts[1] === 'fleet') {
      if (parts[2] && isValidVehicleSlug(parts[2])) {
        return { lang: 'en', view: 'vehicle', vehicleSlug: parts[2] };
      }
      return { lang: 'en', view: 'fleet', vehicleSlug: null };
    }
    return { lang: 'en', view: 'home', vehicleSlug: null };
  }

  // Legacy support for bare /armada/:slug or /fleet/:slug
  if (first === 'armada') {
    if (parts[1] && isValidVehicleSlug(parts[1])) {
      return { lang: 'id', view: 'vehicle', vehicleSlug: parts[1] };
    }
    return { lang: 'id', view: 'fleet', vehicleSlug: null };
  }
  if (first === 'fleet') {
    if (parts[1] && isValidVehicleSlug(parts[1])) {
      return { lang: 'en', view: 'vehicle', vehicleSlug: parts[1] };
    }
    return { lang: 'en', view: 'fleet', vehicleSlug: null };
  }

  return { lang: fallbackLocale, view: 'home', vehicleSlug: null };
}

export function buildAppRoute(
  lang: Locale,
  view: 'home' | 'fleet' | 'vehicle',
  vehicleSlug?: VehicleSlug | null,
): string {
  const fleetSegment = lang === 'id' ? 'armada' : 'fleet';
  if (view === 'vehicle' && vehicleSlug) {
    return `/${lang}/${fleetSegment}/${vehicleSlug}`;
  }
  if (view === 'fleet') {
    return `/${lang}/${fleetSegment}/`;
  }
  return `/${lang}/`;
}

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

export function isValidFutureRentalDate(dateStr: string): boolean {
  const parsed = parseIsoDate(dateStr);
  if (!parsed) return false;
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayDate = parseIsoDate(todayStr);
  if (!todayDate) return true;
  return parsed.getTime() > todayDate.getTime();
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

export function formatFeeRupiah(amount: number, locale: Locale = 'id'): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'Rp 0';
  }
  const formatted = new Intl.NumberFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    maximumFractionDigits: 0,
  }).format(amount);
  return `Rp ${formatted}`;
}

export function formatRupiah(
  amount: number | null | undefined,
  locale: Locale = 'id',
): string {
  if (amount === null || amount === undefined || Number(amount) <= 0) {
    return locale === 'id' ? 'Hubungi Kami' : 'Call Me';
  }
  const formatted = new Intl.NumberFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    maximumFractionDigits: 0,
  }).format(amount);
  return `Rp ${formatted}`;
}

export function isCallMePricing(pricing: {
  priceMode?: 'starting_estimate' | 'call_me';
  dailyRate: number;
}): boolean {
  return pricing.priceMode === 'call_me' || pricing.dailyRate <= 0;
}

export function formatVehicleRateLabel(
  pricing: { priceMode?: 'starting_estimate' | 'call_me'; dailyRate: number },
  locale: Locale = 'id',
): string {
  if (isCallMePricing(pricing)) {
    return locale === 'id' ? 'Hubungi Kami' : 'Call Me';
  }
  const prefix = locale === 'id' ? 'Mulai' : 'From';
  const suffix = locale === 'id' ? '/ hari' : '/ day';
  return `${prefix} ${formatRupiah(pricing.dailyRate, locale)} ${suffix}`;
}

export interface LocationFeeResult {
  pickupFee: number;
  dropoffFee: number;
  totalFee: number;
  requiresConfirmation: boolean;
  confirmationMessage: string | null;
  pickupLabel: string;
  dropoffLabel: string;
}

export function getAreaLabel(area: PickupDropoffArea, locale: Locale): string {
  if (area === 'kota_batu') return 'Kota Batu';
  if (area === 'malang_kota') return 'Malang Kota';
  return locale === 'id' ? 'Di Luar Cakupan Malang Kota & Batu' : 'Outside Service Area';
}

export function calculateLocationFees(
  pickupArea: PickupDropoffArea,
  dropoffArea: PickupDropoffArea,
  locale: Locale = 'id',
): LocationFeeResult {
  const pickupFee = pickupArea === 'kota_batu' ? 250000 : 0;
  const dropoffFee = dropoffArea === 'kota_batu' ? 250000 : 0;
  const totalFee = pickupFee + dropoffFee;
  const requiresConfirmation = pickupArea === 'outside' || dropoffArea === 'outside';

  const confirmationMessage = requiresConfirmation
    ? locale === 'en'
      ? 'Additional charges require WhatsApp confirmation.'
      : 'Biaya tambahan memerlukan konfirmasi melalui WhatsApp.'
    : null;

  return {
    pickupFee,
    dropoffFee,
    totalFee,
    requiresConfirmation,
    confirmationMessage,
    pickupLabel: getAreaLabel(pickupArea, locale),
    dropoffLabel: getAreaLabel(dropoffArea, locale),
  };
}

export interface BookingCostSummary {
  isCallMe: boolean;
  baseTotal: number;
  locationFeeInfo: LocationFeeResult;
  grandTotal: number;
  baseLabel: string;
  pickupFeeLabel: string;
  dropoffFeeLabel: string;
  locationFeeLabel: string;
  totalLabel: string;
}

export function calculateBookingCostSummary(params: {
  priceMode?: 'starting_estimate' | 'call_me';
  dailyRate: number;
  durationDays: number;
  pickupArea: PickupDropoffArea;
  dropoffArea: PickupDropoffArea;
  locale?: Locale;
}): BookingCostSummary {
  const locale = params.locale || 'id';
  const locationFeeInfo = calculateLocationFees(params.pickupArea, params.dropoffArea, locale);
  const callMe = isCallMePricing({ priceMode: params.priceMode, dailyRate: params.dailyRate });
  const confirmSuffix = locale === 'en' ? ' (Confirm via WhatsApp)' : ' (Konfirmasi WhatsApp)';

  const pickupFeeLabel =
    params.pickupArea === 'outside'
      ? locale === 'en'
        ? 'Requires confirmation'
        : 'Perlu konfirmasi'
      : formatFeeRupiah(locationFeeInfo.pickupFee, locale);

  const dropoffFeeLabel =
    params.dropoffArea === 'outside'
      ? locale === 'en'
        ? 'Requires confirmation'
        : 'Perlu konfirmasi'
      : formatFeeRupiah(locationFeeInfo.dropoffFee, locale);

  const locationFeeLabel = locationFeeInfo.requiresConfirmation
    ? `${formatFeeRupiah(locationFeeInfo.totalFee, locale)}${confirmSuffix}`
    : formatFeeRupiah(locationFeeInfo.totalFee, locale);

  if (callMe) {
    const callMeText = locale === 'en' ? 'Call Me' : 'Hubungi Kami';
    const totalParts = [callMeText];
    if (locationFeeInfo.totalFee > 0) {
      totalParts.push(`+ ${formatFeeRupiah(locationFeeInfo.totalFee, locale)}`);
    }
    if (locationFeeInfo.requiresConfirmation) {
      totalParts.push(confirmSuffix.trim());
    }
    return {
      isCallMe: true,
      baseTotal: 0,
      locationFeeInfo,
      grandTotal: 0,
      baseLabel: callMeText,
      pickupFeeLabel,
      dropoffFeeLabel,
      locationFeeLabel,
      totalLabel: totalParts.join(' '),
    };
  }

  const days = Math.max(1, Math.floor(params.durationDays || 1));
  const baseTotal = params.dailyRate * days;
  const grandTotal = baseTotal + locationFeeInfo.totalFee;
  const prefix = locale === 'en' ? 'From ' : 'Mulai ';

  return {
    isCallMe: false,
    baseTotal,
    locationFeeInfo,
    grandTotal,
    baseLabel: `${prefix}${formatRupiah(baseTotal, locale)}`,
    pickupFeeLabel,
    dropoffFeeLabel,
    locationFeeLabel,
    totalLabel: locationFeeInfo.requiresConfirmation
      ? `${prefix}${formatRupiah(grandTotal, locale)} +`
      : `${prefix}${formatRupiah(grandTotal, locale)}`,
  };
}

export interface WhatsAppBookingPayload {
  locale: Locale;
  whatsappNumber: string;
  customerName: string;
  customerPhone: string;
  vehicleName: string;
  rentalDate: string;
  pickupTime: string;
  durationDays: number;
  passengerCount: number;
  destination: string;
  pickupArea: PickupDropoffArea;
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  pickupPhotoName?: string;
  dropoffArea: PickupDropoffArea;
  dropoffAddress: string;
  dropoffLat: number;
  dropoffLng: number;
  dropoffPhotoName?: string;
  priceMode: 'starting_estimate' | 'call_me';
  dailyRate: number;
  notes?: string;
}

export function buildGoogleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export function buildGoogleMapsDirectionsUrl(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${fromLat.toFixed(6)},${fromLng.toFixed(6)}&destination=${toLat.toFixed(6)},${toLng.toFixed(6)}`;
}

export function buildWhatsAppDirectBookingMessage(payload: WhatsAppBookingPayload): string {
  const { locale } = payload;
  const cost = calculateBookingCostSummary({
    priceMode: payload.priceMode,
    dailyRate: payload.dailyRate,
    durationDays: payload.durationDays,
    pickupArea: payload.pickupArea,
    dropoffArea: payload.dropoffArea,
    locale,
  });

  const pickupMapLink = buildGoogleMapsUrl(payload.pickupLat, payload.pickupLng);
  const dropoffMapLink = buildGoogleMapsUrl(payload.dropoffLat, payload.dropoffLng);
  const directionsLink = buildGoogleMapsDirectionsUrl(
    payload.pickupLat,
    payload.pickupLng,
    payload.dropoffLat,
    payload.dropoffLng,
  );
  const notesText = payload.notes && payload.notes.trim() ? payload.notes.trim() : '-';

  if (locale === 'en') {
    const pickupPhotoText = payload.pickupPhotoName
      ? `Selected file (will be attached manually in WhatsApp): ${payload.pickupPhotoName}`
      : 'None selected';
    const dropoffPhotoText = payload.dropoffPhotoName
      ? `Selected file (will be attached manually in WhatsApp): ${payload.dropoffPhotoName}`
      : 'None selected';

    const lines = [
      'Hello Sahabat Holiday, I would like to book a chauffeur-driven vehicle.',
      '',
      `Name: ${payload.customerName}`,
      `WhatsApp Number: ${payload.customerPhone}`,
      `Vehicle: ${payload.vehicleName}`,
      `Rental Date: ${payload.rentalDate}`,
      `Pickup Time: ${payload.pickupTime}`,
      `Duration: ${payload.durationDays} Day(s)`,
      `Passengers: ${payload.passengerCount}`,
      `Destination: ${payload.destination}`,
      '',
      `Pickup Area: ${cost.locationFeeInfo.pickupLabel}`,
      `Pickup Address: ${payload.pickupAddress}`,
      `Pickup GPS: ${payload.pickupLat.toFixed(5)}, ${payload.pickupLng.toFixed(5)} (${pickupMapLink})`,
      `Pickup Photo: ${pickupPhotoText}`,
      '',
      `Drop-off Area: ${cost.locationFeeInfo.dropoffLabel}`,
      `Drop-off Address: ${payload.dropoffAddress}`,
      `Drop-off GPS: ${payload.dropoffLat.toFixed(5)}, ${payload.dropoffLng.toFixed(5)} (${dropoffMapLink})`,
      `Drop-off Photo: ${dropoffPhotoText}`,
      `Route Directions: ${directionsLink}`,
      '',
      `Estimated Vehicle Rate (${payload.durationDays} day(s)): ${cost.baseLabel}`,
      `Pickup Area Fee: ${cost.pickupFeeLabel}`,
      `Drop-off Area Fee: ${cost.dropoffFeeLabel}`,
      `Estimated Total: ${cost.totalLabel}`,
    ];

    if (cost.locationFeeInfo.requiresConfirmation) {
      lines.push('Note: Additional charges require WhatsApp confirmation.');
    }

    lines.push(
      `Additional Notes: ${notesText}`,
      '',
      'All Sahabat Holiday vehicles come with professional driver services. Self-drive rentals are not available.',
      'Please note: Selected location photos cannot be sent automatically via link—I will attach them manually in this chat.',
    );

    return lines.join('\n');
  }

  const pickupPhotoText = payload.pickupPhotoName
    ? `File dipilih (akan dilampirkan manual di WhatsApp): ${payload.pickupPhotoName}`
    : 'Belum dipilih';
  const dropoffPhotoText = payload.dropoffPhotoName
    ? `File dipilih (akan dilampirkan manual di WhatsApp): ${payload.dropoffPhotoName}`
    : 'Belum dipilih';

  const lines = [
    'Halo Sahabat Holiday, saya ingin memesan kendaraan dengan sopir profesional.',
    '',
    `Nama: ${payload.customerName}`,
    `Nomor WhatsApp: ${payload.customerPhone}`,
    `Kendaraan: ${payload.vehicleName}`,
    `Tanggal Rental: ${payload.rentalDate}`,
    `Jam Penjemputan: ${payload.pickupTime}`,
    `Durasi Rental: ${payload.durationDays} Hari`,
    `Jumlah Penumpang: ${payload.passengerCount} Orang`,
    `Tujuan Perjalanan: ${payload.destination}`,
    '',
    `Wilayah Penjemputan: ${cost.locationFeeInfo.pickupLabel}`,
    `Alamat Penjemputan: ${payload.pickupAddress}`,
    `Titik GPS Penjemputan: ${payload.pickupLat.toFixed(5)}, ${payload.pickupLng.toFixed(5)} (${pickupMapLink})`,
    `Lampiran Foto Jemput: ${pickupPhotoText}`,
    '',
    `Wilayah Pengantaran: ${cost.locationFeeInfo.dropoffLabel}`,
    `Alamat Pengantaran: ${payload.dropoffAddress}`,
    `Titik GPS Pengantaran: ${payload.dropoffLat.toFixed(5)}, ${payload.dropoffLng.toFixed(5)} (${dropoffMapLink})`,
    `Lampiran Foto Antar: ${dropoffPhotoText}`,
    `Rute Google Maps: ${directionsLink}`,
    '',
    `Estimasi Sewa Kendaraan (${payload.durationDays} hari): ${cost.baseLabel}`,
    `Biaya Jemput Wilayah: ${cost.pickupFeeLabel}`,
    `Biaya Antar Wilayah: ${cost.dropoffFeeLabel}`,
    `Total Estimasi: ${cost.totalLabel}`,
  ];

  if (cost.locationFeeInfo.requiresConfirmation) {
    lines.push('Catatan Wilayah: Biaya tambahan memerlukan konfirmasi melalui WhatsApp.');
  }

  lines.push(
    `Catatan Tambahan: ${notesText}`,
    '',
    'Seluruh armada Sahabat Holiday tersedia dengan layanan sopir profesional. Tidak tersedia layanan lepas kunci.',
    'Catatan Lampiran: Foto lokasi tidak terkirim otomatis melalui tautan—akan saya lampirkan secara manual di ruang chat ini.',
  );

  return lines.join('\n');
}

export function buildWhatsAppDirectBookingUrl(payload: WhatsAppBookingPayload): string {
  const target = normalizeWhatsAppNumber(payload.whatsappNumber);
  const message = buildWhatsAppDirectBookingMessage(payload);
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}

export function buildSimpleWhatsAppUrl(
  whatsappNumber: string,
  locale: Locale,
  vehicleName?: string,
): string {
  const target = normalizeWhatsAppNumber(whatsappNumber);
  const text =
    locale === 'en'
      ? vehicleName
        ? `Hello Sahabat Holiday, I would like to inquire about booking ${vehicleName} with a professional driver.`
        : 'Hello Sahabat Holiday, I would like to inquire about chauffeur-driven car rental in Malang.'
      : vehicleName
        ? `Halo Sahabat Holiday, saya ingin menanyakan ketersediaan dan tarif ${vehicleName} dengan sopir profesional.`
        : 'Halo Sahabat Holiday, saya ingin menanyakan layanan rental mobil dengan sopir profesional di Malang.';
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}
