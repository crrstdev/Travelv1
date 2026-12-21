import type {
  AirportId,
  AirportTransferDirection,
  AppRoute,
  ArticleSlug,
  FleetVehicle,
  Locale,
  PageView,
  PartnerSlug,
  PickupDropoffArea,
  PriceDisplayMode,
  TripServiceType,
  VehicleSlug,
  VehicleStatus,
} from '../types/rental';

export const VALID_SLUGS: VehicleSlug[] = [
  'hiace-premio',
  'hiace-premio-luxury',
  'avanza',
  'innova-reborn',
  'innova-zenix',
  'hiace-commuter',
  'alphard',
  'fortuner',
  'honda-brio',
];

export const VALID_PARTNER_SLUGS: PartnerSlug[] = ['pickupme-laundry', 'acaravia'];

export const VALID_ARTICLE_SLUGS: ArticleSlug[] = [
  'panduan-rental-mobil-malang',
  'wisata-keluarga-malang',
  'malang-ke-bromo',
  'rental-hiace-rombongan-malang',
  'antar-jemput-bandara-juanda-malang',
  'wisata-malang-dan-batu',
  'perbedaan-avanza-innova-reborn-zenix',
];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidVehicleSlug(slug: string): slug is VehicleSlug {
  return VALID_SLUGS.includes(slug as VehicleSlug);
}

export function isValidPartnerSlug(slug: string): slug is PartnerSlug {
  return VALID_PARTNER_SLUGS.includes(slug as PartnerSlug);
}

export function isValidArticleSlug(slug: string): slug is ArticleSlug {
  return VALID_ARTICLE_SLUGS.includes(slug as ArticleSlug);
}

export function isVehicleComingSoon(
  vehicle: Pick<FleetVehicle, 'status'>,
): boolean {
  return vehicle.status === 'coming_soon';
}

export function getBookableVehicles(vehicles: FleetVehicle[]): FleetVehicle[] {
  return vehicles.filter((v) => v.status === 'available');
}

export function isKnownPublicPath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return true;
  const parts = clean.split('/').filter(Boolean);

  if (parts.length === 1 && (parts[0] === 'id' || parts[0] === 'en')) {
    return true;
  }
  if (parts.length === 2) {
    if (parts[0] === 'id') {
      return (
        parts[1] === 'armada' ||
        parts[1] === 'pricelist' ||
        parts[1] === 'booking' ||
        parts[1] === 'tentang-kami' ||
        parts[1] === 'contact' ||
        parts[1] === 'partners' ||
        parts[1] === 'artikel' ||
        parts[1] === 'syarat-ketentuan' ||
        parts[1] === 'mou-pemesanan'
      );
    }
    if (parts[0] === 'en') {
      return (
        parts[1] === 'fleet' ||
        parts[1] === 'pricelist' ||
        parts[1] === 'booking' ||
        parts[1] === 'about-us' ||
        parts[1] === 'contact' ||
        parts[1] === 'partners' ||
        parts[1] === 'articles' ||
        parts[1] === 'terms-and-conditions' ||
        parts[1] === 'booking-mou'
      );
    }
  }
  if (parts.length === 3) {
    if (parts[0] === 'id' && parts[1] === 'armada' && isValidVehicleSlug(parts[2])) {
      return true;
    }
    if (parts[0] === 'en' && parts[1] === 'fleet' && isValidVehicleSlug(parts[2])) {
      return true;
    }
    if (
      (parts[0] === 'id' || parts[0] === 'en') &&
      parts[1] === 'partners' &&
      isValidPartnerSlug(parts[2])
    ) {
      return true;
    }
    if (parts[0] === 'id' && parts[1] === 'artikel' && isValidArticleSlug(parts[2])) {
      return true;
    }
    if (parts[0] === 'en' && parts[1] === 'articles' && isValidArticleSlug(parts[2])) {
      return true;
    }
  }
  return false;
}

export function parseAppRoute(pathname: string, fallbackLocale: Locale = 'id'): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);

  if (parts.length === 0) {
    return { lang: fallbackLocale, view: 'home', vehicleSlug: null };
  }

  const first = parts[0].toLowerCase();
  const second = (parts[1] || '').toLowerCase();

  if (first === 'id') {
    if (parts.length === 1) return { lang: 'id', view: 'home', vehicleSlug: null };
    if (second === 'armada') {
      if (parts[2] && isValidVehicleSlug(parts[2])) {
        return { lang: 'id', view: 'vehicle', vehicleSlug: parts[2] };
      }
      return { lang: 'id', view: 'fleet', vehicleSlug: null };
    }
    if (second === 'pricelist') return { lang: 'id', view: 'pricelist', vehicleSlug: null };
    if (second === 'booking') return { lang: 'id', view: 'booking', vehicleSlug: null };
    if (second === 'tentang-kami' || second === 'about-us') {
      return { lang: 'id', view: 'about', vehicleSlug: null };
    }
    if (second === 'contact' || second === 'kontak') {
      return { lang: 'id', view: 'contact', vehicleSlug: null };
    }
    if (second === 'partners') {
      if (parts[2] && isValidPartnerSlug(parts[2])) {
        return { lang: 'id', view: 'partner', vehicleSlug: null, partnerSlug: parts[2] };
      }
      return { lang: 'id', view: 'partners', vehicleSlug: null, partnerSlug: null };
    }
    if (second === 'artikel') {
      if (parts[2] && isValidArticleSlug(parts[2])) {
        return { lang: 'id', view: 'article', vehicleSlug: null, articleSlug: parts[2] };
      }
      return { lang: 'id', view: 'articles', vehicleSlug: null, articleSlug: null };
    }
    if (second === 'syarat-ketentuan') {
      return { lang: 'id', view: 'terms', vehicleSlug: null };
    }
    if (second === 'mou-pemesanan') {
      return { lang: 'id', view: 'mou', vehicleSlug: null };
    }
    return { lang: 'id', view: 'home', vehicleSlug: null };
  }

  if (first === 'en') {
    if (parts.length === 1) return { lang: 'en', view: 'home', vehicleSlug: null };
    if (second === 'fleet') {
      if (parts[2] && isValidVehicleSlug(parts[2])) {
        return { lang: 'en', view: 'vehicle', vehicleSlug: parts[2] };
      }
      return { lang: 'en', view: 'fleet', vehicleSlug: null };
    }
    if (second === 'pricelist') return { lang: 'en', view: 'pricelist', vehicleSlug: null };
    if (second === 'booking') return { lang: 'en', view: 'booking', vehicleSlug: null };
    if (second === 'about-us' || second === 'tentang-kami') {
      return { lang: 'en', view: 'about', vehicleSlug: null };
    }
    if (second === 'contact') return { lang: 'en', view: 'contact', vehicleSlug: null };
    if (second === 'partners') {
      if (parts[2] && isValidPartnerSlug(parts[2])) {
        return { lang: 'en', view: 'partner', vehicleSlug: null, partnerSlug: parts[2] };
      }
      return { lang: 'en', view: 'partners', vehicleSlug: null, partnerSlug: null };
    }
    if (second === 'articles') {
      if (parts[2] && isValidArticleSlug(parts[2])) {
        return { lang: 'en', view: 'article', vehicleSlug: null, articleSlug: parts[2] };
      }
      return { lang: 'en', view: 'articles', vehicleSlug: null, articleSlug: null };
    }
    if (second === 'terms-and-conditions') {
      return { lang: 'en', view: 'terms', vehicleSlug: null };
    }
    if (second === 'booking-mou') {
      return { lang: 'en', view: 'mou', vehicleSlug: null };
    }
    return { lang: 'en', view: 'home', vehicleSlug: null };
  }

  // Legacy support for bare paths without locale prefix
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
  if (first === 'partners') {
    if (parts[1] && isValidPartnerSlug(parts[1])) {
      return { lang: fallbackLocale, view: 'partner', vehicleSlug: null, partnerSlug: parts[1] };
    }
    return { lang: fallbackLocale, view: 'partners', vehicleSlug: null, partnerSlug: null };
  }
  if (first === 'artikel') {
    if (parts[1] && isValidArticleSlug(parts[1])) {
      return { lang: 'id', view: 'article', vehicleSlug: null, articleSlug: parts[1] };
    }
    return { lang: 'id', view: 'articles', vehicleSlug: null, articleSlug: null };
  }
  if (first === 'articles') {
    if (parts[1] && isValidArticleSlug(parts[1])) {
      return { lang: 'en', view: 'article', vehicleSlug: null, articleSlug: parts[1] };
    }
    return { lang: 'en', view: 'articles', vehicleSlug: null, articleSlug: null };
  }
  if (first === 'pricelist') {
    return { lang: fallbackLocale, view: 'pricelist', vehicleSlug: null };
  }
  if (first === 'booking') {
    return { lang: fallbackLocale, view: 'booking', vehicleSlug: null };
  }
  if (first === 'tentang-kami') {
    return { lang: 'id', view: 'about', vehicleSlug: null };
  }
  if (first === 'about-us') {
    return { lang: 'en', view: 'about', vehicleSlug: null };
  }
  if (first === 'contact') {
    return { lang: fallbackLocale, view: 'contact', vehicleSlug: null };
  }
  if (first === 'syarat-ketentuan') {
    return { lang: 'id', view: 'terms', vehicleSlug: null };
  }
  if (first === 'terms-and-conditions') {
    return { lang: 'en', view: 'terms', vehicleSlug: null };
  }
  if (first === 'mou-pemesanan') {
    return { lang: 'id', view: 'mou', vehicleSlug: null };
  }
  if (first === 'booking-mou') {
    return { lang: 'en', view: 'mou', vehicleSlug: null };
  }

  return { lang: fallbackLocale, view: 'home', vehicleSlug: null };
}

export function buildAppRoute(
  lang: Locale,
  view: PageView,
  vehicleSlug?: VehicleSlug | null,
  partnerSlug?: PartnerSlug | null,
  articleSlug?: ArticleSlug | null,
): string {
  const fleetSegment = lang === 'id' ? 'armada' : 'fleet';
  const articleSegment = lang === 'id' ? 'artikel' : 'articles';
  if (view === 'vehicle' && vehicleSlug) {
    return `/${lang}/${fleetSegment}/${vehicleSlug}/`;
  }
  if (view === 'fleet') {
    return `/${lang}/${fleetSegment}/`;
  }
  if (view === 'pricelist') {
    return `/${lang}/pricelist/`;
  }
  if (view === 'booking') {
    return `/${lang}/booking/`;
  }
  if (view === 'about') {
    return lang === 'id' ? '/id/tentang-kami/' : '/en/about-us/';
  }
  if (view === 'contact') {
    return `/${lang}/contact/`;
  }
  if (view === 'partner' && partnerSlug) {
    return `/${lang}/partners/${partnerSlug}/`;
  }
  if (view === 'partners') {
    return `/${lang}/partners/`;
  }
  if (view === 'article' && articleSlug) {
    return `/${lang}/${articleSegment}/${articleSlug}/`;
  }
  if (view === 'articles') {
    return `/${lang}/${articleSegment}/`;
  }
  if (view === 'terms') {
    return lang === 'id' ? '/id/syarat-ketentuan/' : '/en/terms-and-conditions/';
  }
  if (view === 'mou') {
    return lang === 'id' ? '/id/mou-pemesanan/' : '/en/booking-mou/';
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
  priceMode?: PriceDisplayMode;
  dailyRate: number;
}): boolean {
  return pricing.priceMode === 'call_me' || (pricing.priceMode !== 'coming_soon' && pricing.dailyRate <= 0);
}

export function formatVehicleRateLabel(
  pricing: { priceMode?: PriceDisplayMode; dailyRate: number },
  locale: Locale = 'id',
  status?: VehicleStatus,
): string {
  if (status === 'coming_soon' || pricing.priceMode === 'coming_soon') {
    return locale === 'id' ? 'Segera Hadir' : 'Coming Soon';
  }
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

export function getAirportLabel(airport: AirportId, locale: Locale): string {
  if (airport === 'airport_mlg') {
    return locale === 'en'
      ? 'Abdul Rachman Saleh Airport Malang'
      : 'Bandara Abdul Rachman Saleh Malang';
  }
  return locale === 'en'
    ? 'Juanda International Airport Surabaya'
    : 'Bandara Internasional Juanda Surabaya';
}

export function getAreaLabel(area: PickupDropoffArea, locale: Locale): string {
  if (area === 'kota_batu') return 'Kota Batu';
  if (area === 'malang_kota') return 'Malang Kota';
  if (area === 'airport_mlg') return getAirportLabel('airport_mlg', locale);
  if (area === 'airport_sub') return getAirportLabel('airport_sub', locale);
  return locale === 'id' ? 'Lokasi Lainnya' : 'Other Location';
}

export function getServiceTypeLabel(serviceType: TripServiceType, locale: Locale): string {
  if (serviceType === 'airport_transfer') {
    return locale === 'en' ? 'Airport Transfer' : 'Antar Jemput Bandara';
  }
  if (serviceType === 'tour_trip') {
    return locale === 'en' ? 'Private Tour' : 'Perjalanan Wisata';
  }
  return locale === 'en' ? 'Daily Car Rental' : 'Rental Mobil Harian';
}

export function getAirportDirectionLabel(
  direction: AirportTransferDirection,
  locale: Locale,
): string {
  if (direction === 'pickup') {
    return locale === 'en' ? 'Pickup (One-Way)' : 'Penjemputan (Sekali Jalan)';
  }
  if (direction === 'dropoff') {
    return locale === 'en' ? 'Drop-off (One-Way)' : 'Pengantaran (Sekali Jalan)';
  }
  return locale === 'en' ? 'Round-Trip' : 'Pulang-Pergi';
}

export function isAreaConfirmationRequired(area: PickupDropoffArea): boolean {
  return area === 'outside' || area === 'airport_mlg' || area === 'airport_sub';
}

export function calculateLocationFees(
  pickupArea: PickupDropoffArea,
  dropoffArea: PickupDropoffArea,
  locale: Locale = 'id',
): LocationFeeResult {
  const pickupFee = pickupArea === 'kota_batu' ? 250000 : 0;
  const dropoffFee = dropoffArea === 'kota_batu' ? 250000 : 0;
  const totalFee = pickupFee + dropoffFee;
  const requiresConfirmation =
    isAreaConfirmationRequired(pickupArea) || isAreaConfirmationRequired(dropoffArea);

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
  isAirportTransfer: boolean;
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
  serviceType?: TripServiceType;
  priceMode?: PriceDisplayMode;
  dailyRate: number;
  durationDays: number;
  pickupArea: PickupDropoffArea;
  dropoffArea: PickupDropoffArea;
  locale?: Locale;
}): BookingCostSummary {
  const locale = params.locale || 'id';
  const serviceType: TripServiceType = params.serviceType || 'daily_rental';
  const isAirportTransfer = serviceType === 'airport_transfer';
  const locationFeeInfo = calculateLocationFees(params.pickupArea, params.dropoffArea, locale);
  const callMe = isCallMePricing({ priceMode: params.priceMode, dailyRate: params.dailyRate });
  const confirmWaText =
    locale === 'en' ? 'Confirm price via WhatsApp' : 'Konfirmasi harga melalui WhatsApp';
  const confirmShort = locale === 'en' ? 'Confirm via WA' : 'Konfirmasi WA';
  const confirmSuffix = locale === 'en' ? ' (Confirm via WhatsApp)' : ' (Konfirmasi WhatsApp)';

  const formatLegFee = (area: PickupDropoffArea, fee: number): string => {
    if (area === 'kota_batu') return formatFeeRupiah(fee, locale);
    if (area === 'malang_kota') return 'Rp 0';
    return confirmShort;
  };

  const pickupFeeLabel = formatLegFee(params.pickupArea, locationFeeInfo.pickupFee);
  const dropoffFeeLabel = formatLegFee(params.dropoffArea, locationFeeInfo.dropoffFee);

  const locationFeeLabel = locationFeeInfo.requiresConfirmation
    ? locationFeeInfo.totalFee > 0
      ? `${formatFeeRupiah(locationFeeInfo.totalFee, locale)}${confirmSuffix}`
      : confirmShort
    : formatFeeRupiah(locationFeeInfo.totalFee, locale);

  if (params.priceMode === 'coming_soon') {
    const comingText = locale === 'en' ? 'Coming Soon' : 'Segera Hadir';
    return {
      isCallMe: true,
      isAirportTransfer,
      baseTotal: 0,
      locationFeeInfo,
      grandTotal: 0,
      baseLabel: comingText,
      pickupFeeLabel,
      dropoffFeeLabel,
      locationFeeLabel,
      totalLabel: comingText,
    };
  }

  // Never fabricate airport transfer pricing; always direct customers to confirm via WhatsApp
  if (isAirportTransfer) {
    return {
      isCallMe: true,
      isAirportTransfer: true,
      baseTotal: 0,
      locationFeeInfo,
      grandTotal: 0,
      baseLabel: confirmWaText,
      pickupFeeLabel,
      dropoffFeeLabel,
      locationFeeLabel,
      totalLabel: confirmWaText,
    };
  }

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
      isAirportTransfer: false,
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
    isAirportTransfer: false,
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
  serviceType?: TripServiceType;
  airportDirection?: AirportTransferDirection;
  airportId?: AirportId;
  flightNumber?: string;
  luggageCount?: number;
  returnDate?: string;
  returnTime?: string;
  customerName: string;
  customerPhone: string;
  vehicleName: string;
  rentalDate: string;
  pickupTime: string;
  durationDays: number;
  passengerCount: number;
  destination?: string;
  pickupArea: PickupDropoffArea;
  pickupAddress: string;
  pickupLat?: number | null;
  pickupLng?: number | null;
  pickupPhotoName?: string;
  dropoffArea: PickupDropoffArea;
  dropoffAddress?: string;
  dropoffLat?: number | null;
  dropoffLng?: number | null;
  dropoffPhotoName?: string;
  priceMode: PriceDisplayMode;
  dailyRate: number;
  notes?: string;
  consentMeta?: WhatsAppConsentMeta;
}

export interface WhatsAppConsentMeta {
  bookingRefId?: string;
  termsVersion?: string;
  mouVersion?: string;
}

export function formatBookingConsentBlock(
  locale: Locale,
  consentMeta?: WhatsAppConsentMeta,
): string[] {
  const refLine = consentMeta?.bookingRefId
    ? locale === 'en'
      ? `- Session Ref. ID: ${consentMeta.bookingRefId}`
      : `- ID Referensi Sesi: ${consentMeta.bookingRefId}`
    : null;
  const versionLine =
    consentMeta?.termsVersion || consentMeta?.mouVersion
      ? locale === 'en'
        ? `- Document Versions: Terms ${consentMeta.termsVersion || '-'} | MOU ${consentMeta.mouVersion || '-'}`
        : `- Versi Dokumen: S&K ${consentMeta.termsVersion || '-'} | MOU ${consentMeta.mouVersion || '-'}`
      : null;

  if (locale === 'en') {
    return [
      'BOOKING CONSENT',
      '- Terms & Conditions: Agreed by customer.',
      '- Booking MOU: Agreed by customer.',
      '- 50% DP terms: Read and understood.',
      '- Cancellation and refund policy: Read and understood.',
      ...(refLine ? [refLine] : []),
      ...(versionLine ? [versionLine] : []),
      '',
      'Note: This consent is a customer declaration submitted via the website and still requires booking confirmation from Sahabat Holiday.',
    ];
  }

  return [
    'PERSETUJUAN PEMESANAN',
    '- Syarat & Ketentuan: Disetujui pelanggan.',
    '- MOU Pemesanan: Disetujui pelanggan.',
    '- Ketentuan DP 50%: Telah dibaca.',
    '- Ketentuan pembatalan dan refund: Telah dibaca.',
    ...(refLine ? [refLine] : []),
    ...(versionLine ? [versionLine] : []),
    '',
    'Catatan: Persetujuan tersebut merupakan pernyataan pelanggan melalui website dan tetap memerlukan konfirmasi pemesanan oleh Sahabat Holiday.',
  ];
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

export function resolveEffectiveAreas(params: {
  serviceType: TripServiceType;
  pickupArea: PickupDropoffArea;
  dropoffArea: PickupDropoffArea;
  airportId?: AirportId;
  airportDirection?: AirportTransferDirection;
  airportCityArea?: PickupDropoffArea;
}): { effectivePickupArea: PickupDropoffArea; effectiveDropoffArea: PickupDropoffArea } {
  if (params.serviceType !== 'airport_transfer') {
    return {
      effectivePickupArea: params.pickupArea,
      effectiveDropoffArea: params.dropoffArea,
    };
  }

  const airport: AirportId = params.airportId || 'airport_mlg';
  const cityArea: PickupDropoffArea = params.airportCityArea || 'malang_kota';
  const direction: AirportTransferDirection = params.airportDirection || 'pickup';

  if (direction === 'pickup') {
    return { effectivePickupArea: airport, effectiveDropoffArea: cityArea };
  }
  if (direction === 'dropoff') {
    return { effectivePickupArea: cityArea, effectiveDropoffArea: airport };
  }
  // Round-trip: if hotel/address side is Kota Batu, both legs incur Rp250.000 (total Rp500.000).
  if (cityArea === 'kota_batu') {
    return { effectivePickupArea: 'kota_batu', effectiveDropoffArea: 'kota_batu' };
  }
  return { effectivePickupArea: airport, effectiveDropoffArea: cityArea };
}

export function buildWhatsAppDirectBookingMessage(payload: WhatsAppBookingPayload): string {
  const { locale } = payload;
  const serviceType: TripServiceType = payload.serviceType || 'daily_rental';
  const isAirport = serviceType === 'airport_transfer';
  const airportDir: AirportTransferDirection = payload.airportDirection || 'pickup';
  const airportId: AirportId = payload.airportId || 'airport_mlg';

  const cost = calculateBookingCostSummary({
    serviceType,
    priceMode: payload.priceMode,
    dailyRate: payload.dailyRate,
    durationDays: payload.durationDays,
    pickupArea: payload.pickupArea,
    dropoffArea: payload.dropoffArea,
    locale,
  });

  const serviceLabel = isAirport
    ? `${getServiceTypeLabel(serviceType, locale)} — ${getAirportDirectionLabel(airportDir, locale)}`
    : getServiceTypeLabel(serviceType, locale);

  const hasPickupPin =
    typeof payload.pickupLat === 'number' && typeof payload.pickupLng === 'number';
  const hasDropoffPin =
    typeof payload.dropoffLat === 'number' && typeof payload.dropoffLng === 'number';

  const cleanAddress = payload.pickupAddress.trim();
  const cleanDropoffAddress = payload.dropoffAddress?.trim() || '';
  const cleanNotes = payload.notes?.trim() || '';
  const cleanFlight = payload.flightNumber?.trim() || '';
  const cleanDest = payload.destination?.trim() || '';

  const airportName = getAirportLabel(airportId, locale);

  if (locale === 'en') {
    const lines = [
      'Hello Sahabat Holiday, I would like to request a booking (with driver).',
      '',
      `Service: ${serviceLabel}`,
      `Vehicle: ${payload.vehicleName} (with driver)`,
    ];

    if (isAirport) {
      const dateLabel = airportDir === 'dropoff' ? 'Pickup Date' : 'Arrival Date';
      const timeLabel = airportDir === 'dropoff' ? 'Pickup Time' : 'Arrival Time';
      lines.push(`Airport: ${airportName}`);
      lines.push(`${dateLabel}: ${payload.rentalDate} · ${timeLabel}: ${payload.pickupTime}`);
      if (airportDir === 'round_trip' && payload.returnDate) {
        lines.push(`Return: ${payload.returnDate} · ${payload.returnTime || '-'}`);
      }
      if (cleanFlight) lines.push(`Flight No.: ${cleanFlight}`);
      lines.push(
        `Passengers: ${payload.passengerCount} · Luggage: ${payload.luggageCount ?? 0} bag(s)`,
      );
      if (airportDir === 'pickup') {
        lines.push(`Pickup: ${airportName}`);
        lines.push(`Drop-off: ${cleanAddress}`);
      } else if (airportDir === 'dropoff') {
        lines.push(`Pickup: ${cleanAddress}`);
        lines.push(`Drop-off: ${airportName}`);
      } else {
        lines.push(`Route: ${airportName} <-> ${cleanAddress}`);
      }
      lines.push(`Rate: ${cost.baseLabel}`);
      if (cost.locationFeeInfo.totalFee > 0) {
        lines.push(`Kota Batu Area Fee: ${formatFeeRupiah(cost.locationFeeInfo.totalFee, 'en')}`);
      }
    } else {
      lines.push(
        `Schedule: ${payload.rentalDate} · ${payload.pickupTime} (${payload.durationDays} day(s))`,
      );
      lines.push(`Passengers: ${payload.passengerCount}`);
      if (cleanDest) lines.push(`Destination: ${cleanDest}`);
      lines.push(
        `Pickup: ${cost.locationFeeInfo.pickupLabel}${cleanAddress ? ` — ${cleanAddress}` : ''}`,
      );
      lines.push(
        `Drop-off: ${cost.locationFeeInfo.dropoffLabel}${cleanDropoffAddress ? ` — ${cleanDropoffAddress}` : ''}`,
      );
      lines.push(`Estimated Rate: ${cost.totalLabel}`);
      if (cost.locationFeeInfo.totalFee > 0) {
        lines.push(
          `Area Fee Breakdown: Pickup ${cost.pickupFeeLabel} / Drop-off ${cost.dropoffFeeLabel}`,
        );
      } else if (
        payload.pickupArea === 'malang_kota' &&
        payload.dropoffArea === 'malang_kota'
      ) {
        lines.push('Area Fee (Malang Kota): Rp 0');
      }
    }

    if (cost.locationFeeInfo.requiresConfirmation && !isAirport) {
      lines.push('Note: Additional charges require WhatsApp confirmation.');
    }
    if (hasPickupPin) {
      lines.push(`Optional Map Pin: ${buildGoogleMapsUrl(payload.pickupLat!, payload.pickupLng!)}`);
    }
    if (hasDropoffPin) {
      lines.push(
        `Optional Drop-off Pin: ${buildGoogleMapsUrl(payload.dropoffLat!, payload.dropoffLng!)}`,
      );
    }
    if (payload.pickupPhotoName) {
      lines.push(`Location Photo (will attach manually): ${payload.pickupPhotoName}`);
    }
    if (cleanNotes) lines.push(`Notes: ${cleanNotes}`);

    lines.push(
      '',
      `Name: ${payload.customerName}`,
      `WhatsApp: ${payload.customerPhone}`,
      ...(payload.consentMeta ? ['', ...formatBookingConsentBlock('en', payload.consentMeta)] : []),
      '',
      'Please confirm availability and final price. (Booking is not confirmed until your team replies.)',
    );
    return lines.join('\n');
  }

  // Indonesian concise structured message
  const lines = [
    'Halo Sahabat Holiday, saya ingin memesan kendaraan dengan sopir.',
    '',
    `Layanan: ${serviceLabel}`,
    `Kendaraan: ${payload.vehicleName} (dengan sopir)`,
  ];

  if (isAirport) {
    const dateLabel = airportDir === 'dropoff' ? 'Tanggal Jemput' : 'Tanggal Kedatangan';
    const timeLabel = airportDir === 'dropoff' ? 'Jam Jemput' : 'Jam Kedatangan';
    lines.push(`Bandara: ${airportName}`);
    lines.push(`${dateLabel}: ${payload.rentalDate} · ${timeLabel}: ${payload.pickupTime}`);
    if (airportDir === 'round_trip' && payload.returnDate) {
      lines.push(`Jadwal Pulang: ${payload.returnDate} · ${payload.returnTime || '-'}`);
    }
    if (cleanFlight) lines.push(`No. Penerbangan: ${cleanFlight}`);
    lines.push(
      `Penumpang: ${payload.passengerCount} orang · Koper: ${payload.luggageCount ?? 0} buah`,
    );
    if (airportDir === 'pickup') {
      lines.push(`Jemput: ${airportName}`);
      lines.push(`Antar: ${cleanAddress}`);
    } else if (airportDir === 'dropoff') {
      lines.push(`Jemput: ${cleanAddress}`);
      lines.push(`Antar: ${airportName}`);
    } else {
      lines.push(`Rute: ${airportName} <-> ${cleanAddress}`);
    }
    lines.push(`Tarif: ${cost.baseLabel}`);
    if (cost.locationFeeInfo.totalFee > 0) {
      lines.push(`Biaya Wilayah Kota Batu: ${formatFeeRupiah(cost.locationFeeInfo.totalFee, 'id')}`);
    }
  } else {
    lines.push(
      `Jadwal: ${payload.rentalDate} · ${payload.pickupTime} (${payload.durationDays} hari)`,
    );
    lines.push(`Penumpang: ${payload.passengerCount} orang`);
    if (cleanDest) lines.push(`Tujuan: ${cleanDest}`);
    lines.push(
      `Jemput: ${cost.locationFeeInfo.pickupLabel}${cleanAddress ? ` — ${cleanAddress}` : ''}`,
    );
    lines.push(
      `Antar: ${cost.locationFeeInfo.dropoffLabel}${cleanDropoffAddress ? ` — ${cleanDropoffAddress}` : ''}`,
    );
    lines.push(`Estimasi Tarif: ${cost.totalLabel}`);
    if (cost.locationFeeInfo.totalFee > 0) {
      lines.push(`Rincian Biaya Wilayah: Jemput ${cost.pickupFeeLabel} / Antar ${cost.dropoffFeeLabel}`);
    } else if (
      payload.pickupArea === 'malang_kota' &&
      payload.dropoffArea === 'malang_kota'
    ) {
      lines.push('Biaya Wilayah (Malang Kota): Rp 0');
    }
  }

  if (cost.locationFeeInfo.requiresConfirmation && !isAirport) {
    lines.push('Catatan Wilayah: Biaya tambahan memerlukan konfirmasi melalui WhatsApp.');
  }
  if (hasPickupPin) {
    lines.push(`Pin Peta (Opsional): ${buildGoogleMapsUrl(payload.pickupLat!, payload.pickupLng!)}`);
  }
  if (hasDropoffPin) {
    lines.push(
      `Pin Antar (Opsional): ${buildGoogleMapsUrl(payload.dropoffLat!, payload.dropoffLng!)}`,
    );
  }
  if (payload.pickupPhotoName) {
    lines.push(`Foto Lokasi (akan dilampirkan manual): ${payload.pickupPhotoName}`);
  }
  if (cleanNotes) lines.push(`Catatan: ${cleanNotes}`);

  lines.push(
    '',
    `Nama: ${payload.customerName}`,
    `No. WhatsApp: ${payload.customerPhone}`,
    ...(payload.consentMeta ? ['', ...formatBookingConsentBlock('id', payload.consentMeta)] : []),
    '',
    'Mohon konfirmasi ketersediaan unit dan total biaya. (Pemesanan belum terkonfirmasi sebelum admin membalas.)',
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

export function buildDriverServiceWhatsAppUrl(
  whatsappNumber: string,
  locale: Locale,
): string {
  const target = normalizeWhatsAppNumber(whatsappNumber);
  const text =
    locale === 'en'
      ? 'Hello Sahabat Holiday, I would like to inquire about the professional driver service (Rp250.000 / day) and confirm whether it is already included in my vehicle package.'
      : 'Halo Sahabat Holiday, saya ingin menanyakan layanan jasa sopir profesional (Rp250.000 / hari) dan memastikan apakah sudah termasuk dalam paket kendaraan.';
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}

export function buildAllInWhatsAppUrl(
  whatsappNumber: string,
  locale: Locale,
): string {
  const target = normalizeWhatsAppNumber(whatsappNumber);
  const text =
    locale === 'en'
      ? 'Hello Sahabat Holiday, I would like to request an All-In travel package quotation. Please share available package options and the latest pricing.'
      : 'Halo Sahabat Holiday, saya ingin meminta penawaran paket All-In. Mohon informasi pilihan paket dan harga terbaru.';
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}

export const DRIVER_FEE_PER_DAY = 250000;
export const BOOKING_SERVICE_FEE = 25000;
export const DOWN_PAYMENT_RATE = 0.5;
export const MAX_REFUND_OF_DP_RATE = 0.25;

export interface PricelistEstimateResult {
  isCallMe: boolean;
  rentalDays: number;
  driverDays: number;
  rentalSubtotal: number;
  driverSubtotal: number;
  bookingFee: number;
  rentalAndDriverTotal: number;
  subtotalBeforeTollParking: number;
  dpAmount: number;
  initialPayment: number;
  remainingPayment: number;
  maxRefundAmount: number;
}

export function calculatePricelistEstimate(params: {
  dailyRate: number;
  priceMode?: PriceDisplayMode;
  rentalDays: number;
  driverDays: number;
}): PricelistEstimateResult {
  const rentalDays = Math.max(1, Math.min(30, Math.floor(params.rentalDays || 1)));
  const driverDays = Math.max(1, Math.min(30, Math.floor(params.driverDays || 1)));
  const callMe = isCallMePricing({
    priceMode: params.priceMode,
    dailyRate: params.dailyRate,
  });

  const driverSubtotal = DRIVER_FEE_PER_DAY * driverDays;
  const bookingFee = BOOKING_SERVICE_FEE;

  if (callMe) {
    return {
      isCallMe: true,
      rentalDays,
      driverDays,
      rentalSubtotal: 0,
      driverSubtotal,
      bookingFee,
      rentalAndDriverTotal: 0,
      subtotalBeforeTollParking: 0,
      dpAmount: 0,
      initialPayment: 0,
      remainingPayment: 0,
      maxRefundAmount: 0,
    };
  }

  const rentalSubtotal = params.dailyRate * rentalDays;
  const rentalAndDriverTotal = rentalSubtotal + driverSubtotal;
  const subtotalBeforeTollParking = rentalAndDriverTotal + bookingFee;
  const dpAmount = Math.round(rentalAndDriverTotal * DOWN_PAYMENT_RATE);
  const initialPayment = dpAmount + bookingFee;
  const remainingPayment = rentalAndDriverTotal - dpAmount;
  const maxRefundAmount = Math.round(dpAmount * MAX_REFUND_OF_DP_RATE);

  return {
    isCallMe: false,
    rentalDays,
    driverDays,
    rentalSubtotal,
    driverSubtotal,
    bookingFee,
    rentalAndDriverTotal,
    subtotalBeforeTollParking,
    dpAmount,
    initialPayment,
    remainingPayment,
    maxRefundAmount,
  };
}

export function formatCompactRupiah(amount: number, locale: Locale = 'id'): string {
  const formatted = new Intl.NumberFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.round(amount)));
  return `Rp${formatted}`;
}

export function buildPricelistInquiryMessage(params: {
  vehicleName: string;
  locale: Locale;
  durationDays?: number;
  consentMeta?: WhatsAppConsentMeta;
}): string {
  const durationLine =
    params.durationDays && params.durationDays > 0
      ? params.locale === 'en'
        ? `${params.durationDays} day(s)`
        : `${params.durationDays} hari`
      : '';

  if (params.locale === 'en') {
    const lines = [
      'Hello Sahabat Holiday, I would like to inquire about booking a vehicle.',
      '',
      `Vehicle name: ${params.vehicleName}`,
      `Rental duration:${durationLine ? ` ${durationLine}` : ''}`,
      'Travel date:',
      'Pickup location:',
      'Destination:',
      '',
      'Please share the latest vehicle rate, driver fee, booking fee, and estimated additional charges.',
    ];
    if (params.consentMeta) {
      lines.push('', ...formatBookingConsentBlock('en', params.consentMeta));
    }
    lines.push('', 'Thank you.');
    return lines.join('\n');
  }

  const lines = [
    'Halo Sahabat Holiday, saya ingin bertanya mengenai pemesanan kendaraan.',
    '',
    `Nama kendaraan: ${params.vehicleName}`,
    `Durasi rental:${durationLine ? ` ${durationLine}` : ''}`,
    'Tanggal penggunaan:',
    'Lokasi penjemputan:',
    'Lokasi tujuan:',
    '',
    'Mohon informasi harga terbaru, biaya driver, biaya booking, serta estimasi biaya tambahan.',
  ];
  if (params.consentMeta) {
    lines.push('', ...formatBookingConsentBlock('id', params.consentMeta));
  }
  lines.push('', 'Terima kasih.');
  return lines.join('\n');
}

export function buildPricelistInquiryWhatsAppUrl(
  whatsappNumber: string,
  vehicleName: string,
  locale: Locale,
  durationDays?: number,
  consentMeta?: WhatsAppConsentMeta,
): string {
  const target = normalizeWhatsAppNumber(whatsappNumber);
  const text = buildPricelistInquiryMessage({
    vehicleName,
    locale,
    durationDays,
    consentMeta,
  });
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}

export function buildVehicleInfoInquiryWhatsAppUrl(
  whatsappNumber: string,
  vehicleName: string,
  locale: Locale,
): string {
  const target = normalizeWhatsAppNumber(whatsappNumber);
  const text =
    locale === 'en'
      ? `Hello Sahabat Holiday, I would like to ask for the latest fleet information regarding ${vehicleName} (Coming Soon). Please note this is an information inquiry, not a booking request.`
      : `Halo Sahabat Holiday, saya ingin menanyakan informasi terbaru mengenai armada ${vehicleName} yang berstatus Coming Soon (pertanyaan informasi, bukan pemesanan).`;
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}


