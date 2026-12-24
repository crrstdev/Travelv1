import type { FleetVehicle, Locale, TripDirection, VehicleSlug } from '../types/rental';
import {
  BOOKING_SERVICE_FEE,
  DOWN_PAYMENT_RATE,
  DRIVER_FEE_PER_DAY,
  formatCompactRupiah,
  formatBookingConsentBlock,
  getTripDirectionLabel,
  isCallMePricing,
  normalizeWhatsAppNumber,
  type WhatsAppConsentMeta,
} from './bookingLogic';
import {
  DEFAULT_EAST_JAVA_FUEL_PRICES,
  DEFAULT_EAST_JAVA_TOLL_DATASET,
  VEHICLE_FUEL_CONFIGS,
  type FuelDataset,
  type FuelProductId,
  type TollDataset,
  type TollSegmentDefinition,
  type TollVehicleClass,
} from '../data/estimatorConfig';

export interface RouteWaypoint {
  label: string;
  lat: number;
  lng: number;
  region?: 'malang_kota' | 'kota_batu' | 'airport_mlg' | 'airport_sub' | 'outside';
  province?: string;
}

export interface RouteStepSummary {
  name: string;
  ref?: string;
  distanceMeters: number;
  isTollHint?: boolean;
}

export interface RouteApiResponse {
  routeStatus: 'ok' | 'unavailable';
  provider: string;
  oneWayDistanceKm: number | null;
  oneWayDurationMinutes: number | null;
  geometry: Array<[number, number]>; // [lat, lng] pairs for Leaflet
  steps: RouteStepSummary[];
  tollRoadNamesDetected: string[];
  hasTollKeywords: boolean;
  message?: string;
}

export interface FuelEstimateBreakdown {
  status: 'estimated' | 'awaiting_route' | 'awaiting_consumption';
  fuelProductId: FuelProductId;
  fuelProductName: string;
  province: string;
  pricePerLiter: number;
  effectiveDate: string;
  sourceName: string;
  sourceUrl: string;
  estimatedKmPerLiter: number | null;
  totalDistanceKm: number | null;
  extraDistanceKm: number;
  estimatedLiters: number | null;
  estimatedFuelCost: number | null;
  statusLabel: string;
}

export interface DetectedTollItem {
  id: string;
  name: string;
  operator: string;
  operatorUrl: string;
  entryGate: string;
  exitGate: string;
  vehicleClass: TollVehicleClass;
  oneWayTariff: number;
  tripTariff: number;
  effectiveDate: string;
  referenceUrl: string;
}

export interface TollEstimateBreakdown {
  status: 'estimated' | 'no_toll' | 'awaiting_route' | 'unavailable';
  vehicleClass: TollVehicleClass;
  segments: DetectedTollItem[];
  oneWayTollTotal: number | null;
  totalTollCost: number | null;
  statusLabel: string;
  effectiveDate: string;
}

export interface FullRentalEstimateResult {
  locale: Locale;
  vehicleName: string;
  vehicleSlug: VehicleSlug;
  isCallMeVehicle: boolean;
  tripDirection: TripDirection;
  rentalDays: number;
  driverDays: number;
  oneWayDistanceKm: number | null;
  baseTripDistanceKm: number | null;
  extraDistanceKm: number;
  totalDistanceKm: number | null;
  // Section A: Known base charges
  rentalSubtotal: number | null;
  driverSubtotal: number;
  batuAreaFee: number;
  knownBaseSubtotal: number | null;
  bookingServiceFee: number;
  // Section B: Route travel estimates
  fuel: FuelEstimateBreakdown;
  tolls: TollEstimateBreakdown;
  parkingAmount: number | null;
  parkingStatusLabel: string;
  knownTravelSubtotal: number | null;
  hasAnyTravelEstimate: boolean;
  hasAllTravelEstimatesConfirmed: boolean;
  // Section C: Overall combined estimate ("Perkiraan Total Biaya")
  estimatedCombinedTotal: number | null;
  hasMissingComponents: boolean;
  missingComponentLabels: string[];
  // DP calculation (50% of agreed total, provisional if missing items)
  provisionalDpAmount: number | null;
  provisionalInitialPayment: number | null;
  provisionalRemainingPayment: number | null;
  dpNotice: string;
  // Timestamps
  fuelLastUpdatedIso: string;
  fuelDataStatus: FuelDataset['dataStatus'];
  tollLastUpdatedIso: string;
  tollDataStatus: TollDataset['dataStatus'];
}

export function roundToOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function roundRupiahNearest500(value: number): number {
  return Math.round(value / 500) * 500;
}

export function formatIndonesianDateTime(iso: string, locale: Locale): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(parsed) + ' WIB';
}

export function formatEffectiveDate(dateStr: string, locale: Locale): string {
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

/**
 * Pure fuel consumption formula:
 *   estimatedLiters = totalDistanceKm / estimatedKmPerLiter
 *   estimatedFuelCost = estimatedLiters * pricePerLiter
 * Never fabricates distance or consumption when missing.
 */
export function calculateFuelEstimate(params: {
  fuelProductId: FuelProductId;
  fuelDataset?: FuelDataset;
  estimatedKmPerLiter: number | null;
  totalDistanceKm: number | null;
  extraDistanceKm?: number;
  locale?: Locale;
}): FuelEstimateBreakdown {
  const locale: Locale = params.locale || 'id';
  const dataset = params.fuelDataset || DEFAULT_EAST_JAVA_FUEL_PRICES;
  const priceRecord =
    dataset.prices.find((p) => p.productId === params.fuelProductId) || dataset.prices[0];
  const extraDistanceKm = Math.max(0, Number(params.extraDistanceKm) || 0);

  if (params.totalDistanceKm === null || !Number.isFinite(params.totalDistanceKm) || params.totalDistanceKm <= 0) {
    return {
      status: 'awaiting_route',
      fuelProductId: priceRecord.productId,
      fuelProductName: priceRecord.name,
      province: priceRecord.province,
      pricePerLiter: priceRecord.pricePerLiter,
      effectiveDate: priceRecord.effectiveDate,
      sourceName: priceRecord.sourceName,
      sourceUrl: priceRecord.sourceUrl,
      estimatedKmPerLiter: params.estimatedKmPerLiter,
      totalDistanceKm: null,
      extraDistanceKm,
      estimatedLiters: null,
      estimatedFuelCost: null,
      statusLabel:
        locale === 'en'
          ? 'Awaiting route distance data or manual confirmation'
          : 'Menunggu data jarak rute atau estimasi manual',
    };
  }

  if (
    params.estimatedKmPerLiter === null ||
    !Number.isFinite(params.estimatedKmPerLiter) ||
    params.estimatedKmPerLiter <= 0
  ) {
    return {
      status: 'awaiting_consumption',
      fuelProductId: priceRecord.productId,
      fuelProductName: priceRecord.name,
      province: priceRecord.province,
      pricePerLiter: priceRecord.pricePerLiter,
      effectiveDate: priceRecord.effectiveDate,
      sourceName: priceRecord.sourceName,
      sourceUrl: priceRecord.sourceUrl,
      estimatedKmPerLiter: null,
      totalDistanceKm: roundToOneDecimal(params.totalDistanceKm),
      extraDistanceKm,
      estimatedLiters: null,
      estimatedFuelCost: null,
      statusLabel:
        locale === 'en'
          ? 'Awaiting vehicle fuel consumption estimate or WhatsApp confirmation'
          : 'Menunggu estimasi konsumsi BBM kendaraan atau konfirmasi WhatsApp',
    };
  }

  const litersRaw = params.totalDistanceKm / params.estimatedKmPerLiter;
  const estimatedLiters = Math.round(litersRaw * 100) / 100;
  const estimatedFuelCost = roundRupiahNearest500(litersRaw * priceRecord.pricePerLiter);

  return {
    status: 'estimated',
    fuelProductId: priceRecord.productId,
    fuelProductName: priceRecord.name,
    province: priceRecord.province,
    pricePerLiter: priceRecord.pricePerLiter,
    effectiveDate: priceRecord.effectiveDate,
    sourceName: priceRecord.sourceName,
    sourceUrl: priceRecord.sourceUrl,
    estimatedKmPerLiter: params.estimatedKmPerLiter,
    totalDistanceKm: roundToOneDecimal(params.totalDistanceKm),
    extraDistanceKm,
    estimatedLiters,
    estimatedFuelCost,
    statusLabel:
      locale === 'en'
        ? 'Estimated fuel cost (based on route & reference price)'
        : 'Estimasi biaya BBM (berdasarkan rute & harga referensi)',
  };
}

function isPointInsideBbox(
  lat: number,
  lng: number,
  bbox?: TollSegmentDefinition['bbox'],
): boolean {
  if (!bbox) return false;
  return lat >= bbox.minLat && lat <= bbox.maxLat && lng >= bbox.minLng && lng <= bbox.maxLng;
}

function doesGeometryTraverseCorridor(
  geometry: Array<[number, number]>,
  bbox: NonNullable<TollSegmentDefinition['bbox']>,
  corridorId: string,
): boolean {
  const inside = geometry.filter(([lat, lng]) => isPointInsideBbox(lat, lng, bbox));
  if (inside.length < 3) return false;
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;
  for (const [lat, lng] of inside) {
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
  }
  const latSpan = maxLat - minLat;
  const lngSpan = maxLng - minLng;
  // Require meaningful corridor traversal (prevents short local trips near Malang/Lawang from triggering intercity tolls)
  if (corridorId === 'mapan') return latSpan >= 0.22;
  if (corridorId === 'gempan') return latSpan >= 0.06;
  if (corridorId === 'surgem') return latSpan >= 0.14;
  if (corridorId === 'warujuanda') return lngSpan >= 0.035;
  if (corridorId === 'gempas') return lngSpan >= 0.16;
  if (corridorId === 'paspro') return lngSpan >= 0.14;
  return latSpan >= 0.15 || lngSpan >= 0.15;
}

/**
 * Matches road step names/refs and route geometry traversal against official BPJT / Jasa Marga
 * East Java toll corridor definitions. Never guesses tariffs for uncovered toll roads.
 */
export function detectAndCalculateTolls(params: {
  route: RouteApiResponse | null;
  vehicleClass: TollVehicleClass;
  tripDirection: TripDirection;
  preferTollRoad?: boolean;
  tollDataset?: TollDataset;
  locale?: Locale;
}): TollEstimateBreakdown {
  const locale: Locale = params.locale || 'id';
  const dataset = params.tollDataset || DEFAULT_EAST_JAVA_TOLL_DATASET;
  const preferTollRoad = params.preferTollRoad !== false;

  if (!params.route || params.route.routeStatus !== 'ok' || params.route.oneWayDistanceKm === null) {
    return {
      status: 'awaiting_route',
      vehicleClass: params.vehicleClass,
      segments: [],
      oneWayTollTotal: null,
      totalTollCost: null,
      statusLabel:
        locale === 'en'
          ? 'Awaiting route calculation to detect toll corridors'
          : 'Menunggu perhitungan rute untuk mendeteksi ruas tol',
      effectiveDate: dataset.effectiveDate,
    };
  }

  if (!preferTollRoad) {
    return {
      status: 'no_toll',
      vehicleClass: params.vehicleClass,
      segments: [],
      oneWayTollTotal: 0,
      totalTollCost: 0,
      statusLabel:
        locale === 'en'
          ? 'Non-toll mode selected — no toll tariff required for this route'
          : 'Mode non-tol dipilih — estimasi tarif tol tidak diperlukan untuk rute ini',
      effectiveDate: dataset.effectiveDate,
    };
  }

  const normalizedStepTexts = [
    ...params.route.steps.map((s) => `${s.name} ${s.ref || ''}`.toLowerCase()),
    ...params.route.tollRoadNamesDetected.map((n) => n.toLowerCase()),
  ];

  const multiplier = params.tripDirection === 'round_trip' ? 2 : 1;
  const matchedMap = new Map<string, DetectedTollItem>();

  for (const seg of dataset.segments) {
    const tariff = seg.tariffsByClass[params.vehicleClass];
    if (typeof tariff !== 'number' || tariff <= 0) continue;

    const matchedByText = seg.matchPatterns.some((pattern) => {
      const p = pattern.toLowerCase();
      return normalizedStepTexts.some((txt) => txt.includes(p));
    });

    // Public OSRM demo server often returns parallel non-toll national roads along Trans-Java;
    // when customer chooses "Via Jalan Tol", match verified East Java corridors genuinely traversed by the route.
    let matchedByCorridor = false;
    if (!matchedByText && seg.bbox && params.route.oneWayDistanceKm >= 35) {
      matchedByCorridor = doesGeometryTraverseCorridor(
        params.route.geometry,
        seg.bbox,
        seg.corridorId,
      );
    }

    if (matchedByText || matchedByCorridor) {
      matchedMap.set(seg.id, {
        id: seg.id,
        name: seg.name,
        operator: seg.operator,
        operatorUrl: seg.operatorUrl,
        entryGate: seg.entryGate,
        exitGate: seg.exitGate,
        vehicleClass: params.vehicleClass,
        oneWayTariff: tariff,
        tripTariff: tariff * multiplier,
        effectiveDate: seg.effectiveDate,
        referenceUrl: seg.referenceUrl,
      });
    }
  }

  const matchedSegments = Array.from(matchedMap.values());

  if (matchedSegments.length > 0) {
    const oneWayTollTotal = matchedSegments.reduce((sum, s) => sum + s.oneWayTariff, 0);
    const totalTollCost = oneWayTollTotal * multiplier;
    return {
      status: 'estimated',
      vehicleClass: params.vehicleClass,
      segments: matchedSegments,
      oneWayTollTotal,
      totalTollCost,
      statusLabel:
        locale === 'en'
          ? `Estimated toll tariff (${matchedSegments.length} corridor(s), Class ${params.vehicleClass})`
          : `Estimasi tarif tol (${matchedSegments.length} ruas, Golongan ${params.vehicleClass})`,
      effectiveDate: dataset.effectiveDate,
    };
  }

  // Route explicitly appears to traverse toll roads, but no official tariff segment matches.
  if (params.route.hasTollKeywords) {
    return {
      status: 'unavailable',
      vehicleClass: params.vehicleClass,
      segments: [],
      oneWayTollTotal: null,
      totalTollCost: null,
      statusLabel:
        locale === 'en'
          ? 'Toll tariff estimate not yet available — please confirm via WhatsApp'
          : 'Estimasi tarif tol belum tersedia — silakan konfirmasi melalui WhatsApp',
      effectiveDate: dataset.effectiveDate,
    };
  }

  // Route does not pass through any detected toll road (e.g., Malang Kota <-> Kota Batu).
  return {
    status: 'no_toll',
    vehicleClass: params.vehicleClass,
    segments: [],
    oneWayTollTotal: 0,
    totalTollCost: 0,
    statusLabel:
      locale === 'en'
        ? 'No toll road required for this route'
        : 'Estimasi tarif tol tidak diperlukan untuk rute ini',
    effectiveDate: dataset.effectiveDate,
  };
}

/**
 * Determines Kota Batu surcharge: Rp250.000 per one-way leg involving Kota Batu.
 */
export function calculateBatuSurchargeForRoute(params: {
  pickupRegion?: RouteWaypoint['region'];
  dropoffRegion?: RouteWaypoint['region'];
  tripDirection: TripDirection;
}): number {
  const pickupIsBatu = params.pickupRegion === 'kota_batu';
  const dropoffIsBatu = params.dropoffRegion === 'kota_batu';
  if (!pickupIsBatu && !dropoffIsBatu) return 0;

  if (pickupIsBatu && dropoffIsBatu) {
    return 500000;
  }
  return params.tripDirection === 'round_trip' ? 500000 : 250000;
}

export function calculateFullRentalEstimate(params: {
  vehicle: FleetVehicle;
  rentalDays: number;
  driverDays: number;
  tripDirection: TripDirection;
  preferTollRoad?: boolean;
  fuelProductId: FuelProductId;
  customKmPerLiter?: number | null;
  extraDistanceKm?: number;
  route: RouteApiResponse | null;
  pickupRegion?: RouteWaypoint['region'];
  dropoffRegion?: RouteWaypoint['region'];
  parkingEstimateInput?: number | null;
  fuelDataset?: FuelDataset;
  tollDataset?: TollDataset;
  locale?: Locale;
}): FullRentalEstimateResult {
  const locale: Locale = params.locale || 'id';
  const fuelDataset = params.fuelDataset || DEFAULT_EAST_JAVA_FUEL_PRICES;
  const tollDataset = params.tollDataset || DEFAULT_EAST_JAVA_TOLL_DATASET;
  const vehicleConfig = VEHICLE_FUEL_CONFIGS[params.vehicle.slug];
  const rentalDays = Math.max(1, Math.min(30, Math.floor(params.rentalDays || 1)));
  const driverDays = Math.max(1, Math.min(30, Math.floor(params.driverDays || 1)));
  const isCallMe = isCallMePricing(params.vehicle.pricing);

  const oneWayDistanceKm =
    params.route && params.route.routeStatus === 'ok' && params.route.oneWayDistanceKm !== null
      ? roundToOneDecimal(params.route.oneWayDistanceKm)
      : null;

  const baseTripDistanceKm =
    oneWayDistanceKm !== null
      ? roundToOneDecimal(oneWayDistanceKm * (params.tripDirection === 'round_trip' ? 2 : 1))
      : null;

  const extraDistanceKm = Math.max(0, Math.min(1000, Number(params.extraDistanceKm) || 0));
  const totalDistanceKm =
    baseTripDistanceKm !== null ? roundToOneDecimal(baseTripDistanceKm + extraDistanceKm) : null;

  const effectiveKmPerLiter =
    typeof params.customKmPerLiter === 'number' &&
    Number.isFinite(params.customKmPerLiter) &&
    params.customKmPerLiter > 0
      ? params.customKmPerLiter
      : vehicleConfig.estimatedKmPerLiter;

  const fuel = calculateFuelEstimate({
    fuelProductId: params.fuelProductId,
    fuelDataset,
    estimatedKmPerLiter: effectiveKmPerLiter,
    totalDistanceKm,
    extraDistanceKm,
    locale,
  });

  const tolls = detectAndCalculateTolls({
    route: params.route,
    vehicleClass: vehicleConfig.tollClass,
    tripDirection: params.tripDirection,
    preferTollRoad: params.preferTollRoad,
    tollDataset,
    locale,
  });

  const rentalSubtotal = isCallMe ? null : params.vehicle.pricing.dailyRate * rentalDays;
  const driverSubtotal = DRIVER_FEE_PER_DAY * driverDays;
  const batuAreaFee = calculateBatuSurchargeForRoute({
    pickupRegion: params.pickupRegion,
    dropoffRegion: params.dropoffRegion,
    tripDirection: params.tripDirection,
  });
  const bookingServiceFee = BOOKING_SERVICE_FEE;

  const knownBaseSubtotal =
    rentalSubtotal !== null ? rentalSubtotal + driverSubtotal + batuAreaFee : null;

  const parkingAmount =
    typeof params.parkingEstimateInput === 'number' &&
    Number.isFinite(params.parkingEstimateInput) &&
    params.parkingEstimateInput > 0
      ? Math.round(params.parkingEstimateInput)
      : null;

  const parkingStatusLabel =
    parkingAmount !== null
      ? locale === 'en'
        ? 'Manual parking estimate'
        : 'Estimasi parkir manual'
      : locale === 'en'
        ? 'Awaiting destination location info (actual fee)'
        : 'Menunggu informasi lokasi (tarif aktual)';

  let knownTravelSubtotal = 0;
  let hasAnyTravelEstimate = false;
  if (fuel.estimatedFuelCost !== null) {
    knownTravelSubtotal += fuel.estimatedFuelCost;
    hasAnyTravelEstimate = true;
  }
  if (tolls.status === 'estimated' && tolls.totalTollCost !== null) {
    knownTravelSubtotal += tolls.totalTollCost;
    hasAnyTravelEstimate = true;
  } else if (tolls.status === 'no_toll') {
    hasAnyTravelEstimate = true;
  }
  if (parkingAmount !== null) {
    knownTravelSubtotal += parkingAmount;
    hasAnyTravelEstimate = true;
  }

  const missingComponentLabels: string[] = [];
  if (isCallMe) {
    missingComponentLabels.push(locale === 'en' ? 'Vehicle rental rate' : 'Tarif sewa kendaraan');
  }
  if (fuel.status !== 'estimated') {
    missingComponentLabels.push(locale === 'en' ? 'Fuel (BBM)' : 'BBM');
  }
  if (tolls.status === 'awaiting_route' || tolls.status === 'unavailable') {
    missingComponentLabels.push(locale === 'en' ? 'Toll tariff' : 'Tarif tol');
  }
  if (parkingAmount === null) {
    missingComponentLabels.push(locale === 'en' ? 'Parking' : 'Parkir');
  }

  const hasAllTravelEstimatesConfirmed =
    fuel.status === 'estimated' &&
    (tolls.status === 'estimated' || tolls.status === 'no_toll') &&
    parkingAmount !== null;

  const hasMissingComponents = missingComponentLabels.length > 0;

  // Section C combines all components that have verified/estimated figures (never treats unknown as Rp0 final)
  const estimatedCombinedTotal =
    knownBaseSubtotal !== null ? knownBaseSubtotal + knownTravelSubtotal : null;

  const provisionalDpAmount =
    estimatedCombinedTotal !== null
      ? Math.round(estimatedCombinedTotal * DOWN_PAYMENT_RATE)
      : null;
  const provisionalInitialPayment =
    provisionalDpAmount !== null ? provisionalDpAmount + bookingServiceFee : null;
  const provisionalRemainingPayment =
    estimatedCombinedTotal !== null && provisionalDpAmount !== null
      ? estimatedCombinedTotal - provisionalDpAmount
      : null;

  const dpNotice =
    locale === 'en'
      ? hasMissingComponents
        ? `Final 50% DP awaits confirmation of: ${missingComponentLabels.join(', ')}. Unconfirmed items are NOT treated as Rp0. Booking service fee (from Rp25,000) is added separately to the initial payment.`
        : 'DP is 50% of the agreed total cost. Booking service fee (from Rp25,000) is added separately to the initial payment and is non-refundable.'
      : hasMissingComponents
        ? `Nominal DP final menunggu konfirmasi biaya perjalanan: ${missingComponentLabels.join(', ')}. Komponen yang belum diketahui TIDAK dianggap bernilai Rp0. Jasa booking mulai Rp25.000 ditambahkan terpisah pada pembayaran awal.`
        : 'DP sebesar 50% dihitung berdasarkan total biaya yang disepakati. Biaya layanan booking mulai Rp25.000 ditambahkan secara terpisah pada pembayaran awal dan bersifat non-refundable.';

  return {
    locale,
    vehicleName: params.vehicle.name,
    vehicleSlug: params.vehicle.slug,
    isCallMeVehicle: isCallMe,
    tripDirection: params.tripDirection,
    rentalDays,
    driverDays,
    oneWayDistanceKm,
    baseTripDistanceKm,
    extraDistanceKm,
    totalDistanceKm,
    rentalSubtotal,
    driverSubtotal,
    batuAreaFee,
    knownBaseSubtotal,
    bookingServiceFee,
    fuel,
    tolls,
    parkingAmount,
    parkingStatusLabel,
    knownTravelSubtotal: hasAnyTravelEstimate ? knownTravelSubtotal : null,
    hasAnyTravelEstimate,
    hasAllTravelEstimatesConfirmed,
    estimatedCombinedTotal,
    hasMissingComponents,
    missingComponentLabels,
    provisionalDpAmount,
    provisionalInitialPayment,
    provisionalRemainingPayment,
    dpNotice,
    fuelLastUpdatedIso: fuelDataset.lastUpdatedIso,
    fuelDataStatus: fuelDataset.dataStatus,
    tollLastUpdatedIso: tollDataset.lastUpdatedIso,
    tollDataStatus: tollDataset.dataStatus,
  };
}

export function buildEstimatorWhatsAppMessage(params: {
  estimate: FullRentalEstimateResult;
  routeLabels: string[];
  customerName?: string;
  usageDate?: string;
  consentMeta?: WhatsAppConsentMeta;
}): string {
  const { estimate, routeLabels, consentMeta } = params;
  const { locale } = estimate;
  const isEn = locale === 'en';
  const dirLabel = getTripDirectionLabel(estimate.tripDirection, locale);
  const routeString = routeLabels.filter(Boolean).join(' → ') || (isEn ? 'Not selected yet' : 'Belum dipilih');

  const distanceDisplay =
    estimate.totalDistanceKm !== null
      ? `${estimate.totalDistanceKm.toFixed(1)} km${
          estimate.extraDistanceKm > 0
            ? isEn
              ? ` (incl. ${estimate.extraDistanceKm} km extra)`
              : ` (termasuk ${estimate.extraDistanceKm} km tambahan)`
            : ''
        }`
      : isEn
        ? 'Awaiting route data'
        : 'Menunggu data rute';

  const litersDisplay =
    estimate.fuel.estimatedLiters !== null
      ? `${estimate.fuel.estimatedLiters.toFixed(2)} ${isEn ? 'liters' : 'liter'} (~${estimate.fuel.estimatedKmPerLiter} km/L)`
      : isEn
        ? 'Awaiting calculation'
        : 'Menunggu perhitungan';

  const fuelCostDisplay =
    estimate.fuel.estimatedFuelCost !== null
      ? `${formatCompactRupiah(estimate.fuel.estimatedFuelCost, locale)} (${isEn ? 'estimate' : 'estimasi'})`
      : estimate.fuel.statusLabel;

  const tollList =
    estimate.tolls.segments.length > 0
      ? estimate.tolls.segments
          .map(
            (s) =>
              `  · ${s.name} (${s.entryGate} → ${s.exitGate}): ${formatCompactRupiah(s.tripTariff, locale)}`,
          )
          .join('\n')
      : null;

  const tollCostDisplay =
    estimate.tolls.status === 'estimated' && estimate.tolls.totalTollCost !== null
      ? `${formatCompactRupiah(estimate.tolls.totalTollCost, locale)} (${isEn ? 'estimate' : 'estimasi'}, Gol. ${estimate.tolls.vehicleClass})`
      : estimate.tolls.statusLabel;

  const rentalDisplay =
    estimate.rentalSubtotal !== null
      ? `${formatCompactRupiah(estimate.rentalSubtotal, locale)} (${estimate.rentalDays} ${isEn ? 'day(s)' : 'hari'})`
      : isEn
        ? 'Confirm via WhatsApp'
        : 'Konfirmasi melalui WhatsApp';

  const driverDisplay = `${formatCompactRupiah(estimate.driverSubtotal, locale)} (${estimate.driverDays} ${isEn ? 'day(s)' : 'hari'} × Rp250.000)`;

  const combinedTotalDisplay =
    estimate.estimatedCombinedTotal !== null
      ? `${formatCompactRupiah(estimate.estimatedCombinedTotal, locale)}${
          estimate.hasMissingComponents
            ? isEn
              ? ` (provisional, excludes unconfirmed: ${estimate.missingComponentLabels.join(', ')})`
              : ` (sementara, belum mencakup: ${estimate.missingComponentLabels.join(', ')})`
            : ''
        }`
      : isEn
        ? 'Awaiting admin confirmation'
        : 'Menunggu konfirmasi admin';

  const fuelUpdated = formatIndonesianDateTime(estimate.fuelLastUpdatedIso, locale);
  const tollUpdated = formatIndonesianDateTime(estimate.tollLastUpdatedIso, locale);

  if (isEn) {
    const lines = [
      'Hello Sahabat Holiday, I would like to request confirmation based on this automated route & cost estimate.',
      '',
      'TRIP & VEHICLE DETAILS',
      ...(params.customerName ? [`- Customer Name: ${params.customerName}`] : []),
      `- Vehicle Type: ${estimate.vehicleName} (with driver)`,
      `- Fuel Type: ${estimate.fuel.fuelProductName} (${estimate.fuel.province})`,
      `- Travel Date: ${params.usageDate || 'To be confirmed'}`,
      `- Rental Duration: ${estimate.rentalDays} day(s) | Driver: ${estimate.driverDays} day(s)`,
      `- Trip Direction: ${dirLabel}`,
      `- Travel Route: ${routeString}`,
      `- Total Distance: ${distanceDisplay}`,
      '',
      'FUEL (BBM) & TOLL ESTIMATES',
      `- Estimated Fuel Consumption: ${litersDisplay}`,
      `- Reference Fuel Price: ${formatCompactRupiah(estimate.fuel.pricePerLiter, 'en')} / liter (effective ${estimate.fuel.effectiveDate})`,
      `- Estimated Fuel Cost: ${fuelCostDisplay}`,
      `- Estimated Toll Tariff: ${tollCostDisplay}`,
      ...(tollList ? [tollList] : []),
      `- Parking: ${estimate.parkingAmount !== null ? formatCompactRupiah(estimate.parkingAmount, 'en') : estimate.parkingStatusLabel}`,
      '',
      'RENTAL & TOTAL COST ESTIMATE',
      `- Vehicle Rental: ${rentalDisplay}`,
      `- Driver Fee: ${driverDisplay}`,
      ...(estimate.batuAreaFee > 0
        ? [`- Kota Batu Pickup/Drop-off: ${formatCompactRupiah(estimate.batuAreaFee, 'en')}`]
        : []),
      `- Booking Service Fee: From ${formatCompactRupiah(estimate.bookingServiceFee, 'en')} (separate & non-refundable)`,
      `- Estimated Total Cost: ${combinedTotalDisplay}`,
      '',
      'DATA UPDATE TIMESTAMPS',
      `- Fuel Price Last Updated: ${fuelUpdated} (${estimate.fuel.sourceName})`,
      `- Toll Tariff Last Updated: ${tollUpdated} (BPJT / Jasa Marga)`,
      ...(consentMeta ? ['', ...formatBookingConsentBlock('en', consentMeta)] : []),
      '',
      'Note: All figures above are estimates. Final price, fuel, tolls, parking, and availability will be confirmed by Sahabat Holiday admin before booking approval.',
    ];
    return lines.join('\n');
  }

  const lines = [
    'Halo Sahabat Holiday, saya ingin meminta konfirmasi pemesanan berdasarkan simulasi estimasi otomatis berikut.',
    '',
    'DETAIL PERJALANAN & ARMADA',
    ...(params.customerName ? [`- Nama Pelanggan: ${params.customerName}`] : []),
    `- Jenis Kendaraan: ${estimate.vehicleName} (dengan driver)`,
    `- Jenis BBM: ${estimate.fuel.fuelProductName} (${estimate.fuel.province})`,
    `- Tanggal Perjalanan: ${params.usageDate || 'Menunggu konfirmasi'}`,
    `- Lama Rental: ${estimate.rentalDays} hari | Driver: ${estimate.driverDays} hari`,
    `- Pilihan Perjalanan: ${dirLabel}`,
    `- Rute Perjalanan: ${routeString}`,
    `- Jarak Perjalanan: ${distanceDisplay}`,
    '',
    'ESTIMASI BBM & TARIF TOL',
    `- Estimasi Liter BBM: ${litersDisplay}`,
    `- Harga BBM Referensi: ${formatCompactRupiah(estimate.fuel.pricePerLiter, 'id')} / liter (berlaku ${estimate.fuel.effectiveDate})`,
    `- Estimasi Biaya BBM: ${fuelCostDisplay}`,
    `- Estimasi Tarif Tol: ${tollCostDisplay}`,
    ...(tollList ? ['- Daftar Ruas Tol:', tollList] : []),
    `- Parkir: ${estimate.parkingAmount !== null ? formatCompactRupiah(estimate.parkingAmount, 'id') : estimate.parkingStatusLabel}`,
    '',
    'ESTIMASI BIAYA RENTAL & TOTAL',
    `- Rental Kendaraan: ${rentalDisplay}`,
    `- Biaya Driver: ${driverDisplay}`,
    ...(estimate.batuAreaFee > 0
      ? [`- Pickup/Drop-off Kota Batu: ${formatCompactRupiah(estimate.batuAreaFee, 'id')}`]
      : []),
    `- Biaya Layanan Booking: Mulai ${formatCompactRupiah(estimate.bookingServiceFee, 'id')} (terpisah & non-refundable)`,
    `- Perkiraan Total Biaya: ${combinedTotalDisplay}`,
    '',
    'INFORMASI PEMBARUAN DATA',
    `- Harga BBM Terakhir Diperbarui: ${fuelUpdated} (${estimate.fuel.sourceName})`,
    `- Tarif Tol Terakhir Diperbarui: ${tollUpdated} (BPJT / Jasa Marga)`,
    ...(consentMeta ? ['', ...formatBookingConsentBlock('id', consentMeta)] : []),
    '',
    'Catatan: Seluruh nilai merupakan estimasi. Harga akhir, BBM, tarif tol, parkir, dan ketersediaan armada dikonfirmasi oleh admin Sahabat Holiday sebelum booking disetujui.',
  ];
  return lines.join('\n');
}

export function buildEstimatorWhatsAppUrl(params: {
  whatsappNumber: string;
  estimate: FullRentalEstimateResult;
  routeLabels: string[];
  customerName?: string;
  usageDate?: string;
  consentMeta?: WhatsAppConsentMeta;
}): string {
  const target = normalizeWhatsAppNumber(params.whatsappNumber);
  const msg = buildEstimatorWhatsAppMessage(params);
  return `https://wa.me/${target}?text=${encodeURIComponent(msg)}`;
}
