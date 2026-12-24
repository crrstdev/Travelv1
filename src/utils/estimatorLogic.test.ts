import test from 'node:test';
import assert from 'node:assert/strict';
import { FLEET_VEHICLES } from '../data/fleetData';
import {
  DEFAULT_EAST_JAVA_FUEL_PRICES,
  DEFAULT_EAST_JAVA_TOLL_DATASET,
} from '../data/estimatorConfig';
import {
  buildEstimatorWhatsAppMessage,
  buildEstimatorWhatsAppUrl,
  calculateBatuSurchargeForRoute,
  calculateFuelEstimate,
  calculateFullRentalEstimate,
  detectAndCalculateTolls,
  type RouteApiResponse,
} from './estimatorLogic';

const MOCK_MALANG_JUANDA_ROUTE: RouteApiResponse = {
  routeStatus: 'ok',
  provider: 'OSRM (OpenStreetMap Road Network)',
  oneWayDistanceKm: 88.4,
  oneWayDurationMinutes: 98,
  geometry: [
    [-7.9773, 112.6368],
    [-7.85, 112.69],
    [-7.75, 112.71],
    [-7.62, 112.71],
    [-7.48, 112.73],
    [-7.3798, 112.7875],
  ],
  steps: [
    { name: 'Jalan Tol Pandaan - Malang', distanceMeters: 35000, isTollHint: true },
    { name: 'Jalan Tol Gempol - Pandaan', distanceMeters: 13000, isTollHint: true },
    { name: 'Jalan Tol Surabaya - Gempol', distanceMeters: 26000, isTollHint: true },
    { name: 'Jalan Tol Waru - Juanda', distanceMeters: 12000, isTollHint: true },
  ],
  tollRoadNamesDetected: [
    'Jalan Tol Pandaan - Malang',
    'Jalan Tol Gempol - Pandaan',
    'Jalan Tol Surabaya - Gempol',
    'Jalan Tol Waru - Juanda',
  ],
  hasTollKeywords: true,
};

const MOCK_MALANG_BATU_NON_TOLL: RouteApiResponse = {
  routeStatus: 'ok',
  provider: 'OSRM (OpenStreetMap Road Network)',
  oneWayDistanceKm: 19.2,
  oneWayDurationMinutes: 42,
  geometry: [
    [-7.9773, 112.6368],
    [-7.91, 112.58],
    [-7.8712, 112.5269],
  ],
  steps: [
    { name: 'Jalan Raya Tlogomas', distanceMeters: 6000, isTollHint: false },
    { name: 'Jalan Raya Pendem', distanceMeters: 7000, isTollHint: false },
    { name: 'Jalan Ir. Soekarno', distanceMeters: 6200, isTollHint: false },
  ],
  tollRoadNamesDetected: [],
  hasTollKeywords: false,
};

const MOCK_UNKNOWN_TOLL_ROUTE: RouteApiResponse = {
  routeStatus: 'ok',
  provider: 'OSRM (OpenStreetMap Road Network)',
  oneWayDistanceKm: 145.0,
  oneWayDurationMinutes: 165,
  geometry: [
    [-7.5, 111.5],
    [-7.4, 111.0],
  ],
  steps: [{ name: 'Jalan Tol Solo - Ngawi', distanceMeters: 90000, isTollHint: true }],
  tollRoadNamesDetected: ['Jalan Tol Solo - Ngawi'],
  hasTollKeywords: true,
};

test('calculateFuelEstimate computes accurate liters/cost and never fabricates missing data', () => {
  // 120 km / 12 km/L = 10 liters × Rp15.950 (Pertamax Jatim) = Rp159.500
  const res = calculateFuelEstimate({
    fuelProductId: 'pertamax',
    fuelDataset: DEFAULT_EAST_JAVA_FUEL_PRICES,
    estimatedKmPerLiter: 12,
    totalDistanceKm: 120,
    locale: 'id',
  });
  assert.equal(res.status, 'estimated');
  assert.equal(res.estimatedLiters, 10);
  assert.equal(res.estimatedFuelCost, 159500);
  assert.equal(res.province, 'Jawa Timur');

  // Missing distance -> null liters & cost
  const noDist = calculateFuelEstimate({
    fuelProductId: 'pertamax',
    estimatedKmPerLiter: 12,
    totalDistanceKm: null,
    locale: 'id',
  });
  assert.equal(noDist.status, 'awaiting_route');
  assert.equal(noDist.estimatedLiters, null);
  assert.equal(noDist.estimatedFuelCost, null);
  assert.ok(noDist.statusLabel.includes('Menunggu data jarak rute'));

  // Missing consumption (e.g., hiace-premio-luxury) -> null liters & cost
  const noKml = calculateFuelEstimate({
    fuelProductId: 'dexlite',
    estimatedKmPerLiter: null,
    totalDistanceKm: 100,
    locale: 'id',
  });
  assert.equal(noKml.status, 'awaiting_consumption');
  assert.equal(noKml.estimatedLiters, null);
  assert.equal(noKml.estimatedFuelCost, null);
});

test('detectAndCalculateTolls detects 4 East Java corridors, non-toll routes, round-trip doubling, and unavailable corridors', () => {
  // Malang -> Juanda one-way Class I = 38.000 + 14.500 + 19.500 + 9.500 = 81.500
  const juandaOneWay = detectAndCalculateTolls({
    route: MOCK_MALANG_JUANDA_ROUTE,
    vehicleClass: 'I',
    tripDirection: 'one_way',
    tollDataset: DEFAULT_EAST_JAVA_TOLL_DATASET,
    locale: 'id',
  });
  assert.equal(juandaOneWay.status, 'estimated');
  assert.equal(juandaOneWay.segments.length, 4);
  assert.equal(juandaOneWay.oneWayTollTotal, 81500);
  assert.equal(juandaOneWay.totalTollCost, 81500);

  // Round trip doubles to 163.000
  const juandaRoundTrip = detectAndCalculateTolls({
    route: MOCK_MALANG_JUANDA_ROUTE,
    vehicleClass: 'I',
    tripDirection: 'round_trip',
    tollDataset: DEFAULT_EAST_JAVA_TOLL_DATASET,
    locale: 'id',
  });
  assert.equal(juandaRoundTrip.totalTollCost, 163000);

  // Non-toll Malang -> Kota Batu
  const batuNoToll = detectAndCalculateTolls({
    route: MOCK_MALANG_BATU_NON_TOLL,
    vehicleClass: 'I',
    tripDirection: 'one_way',
    locale: 'id',
  });
  assert.equal(batuNoToll.status, 'no_toll');
  assert.equal(batuNoToll.totalTollCost, 0);
  assert.equal(batuNoToll.statusLabel, 'Estimasi tarif tol tidak diperlukan untuk rute ini');

  // Uncovered toll road outside East Java reference dataset -> unavailable (never guessed)
  const unknownToll = detectAndCalculateTolls({
    route: MOCK_UNKNOWN_TOLL_ROUTE,
    vehicleClass: 'I',
    tripDirection: 'one_way',
    locale: 'id',
  });
  assert.equal(unknownToll.status, 'unavailable');
  assert.equal(unknownToll.totalTollCost, null);
  assert.ok(unknownToll.statusLabel.includes('Estimasi tarif tol belum tersedia'));

  // Explicit non-toll mode overrides toll calculation
  const nonTollMode = detectAndCalculateTolls({
    route: MOCK_MALANG_JUANDA_ROUTE,
    vehicleClass: 'I',
    tripDirection: 'one_way',
    preferTollRoad: false,
    locale: 'id',
  });
  assert.equal(nonTollMode.status, 'no_toll');
  assert.equal(nonTollMode.totalTollCost, 0);
});

test('calculateBatuSurchargeForRoute applies Rp250.000 per Kota Batu leg', () => {
  assert.equal(
    calculateBatuSurchargeForRoute({
      pickupRegion: 'malang_kota',
      dropoffRegion: 'airport_sub',
      tripDirection: 'one_way',
    }),
    0,
  );
  assert.equal(
    calculateBatuSurchargeForRoute({
      pickupRegion: 'malang_kota',
      dropoffRegion: 'kota_batu',
      tripDirection: 'one_way',
    }),
    250000,
  );
  assert.equal(
    calculateBatuSurchargeForRoute({
      pickupRegion: 'malang_kota',
      dropoffRegion: 'kota_batu',
      tripDirection: 'round_trip',
    }),
    500000,
  );
  assert.equal(
    calculateBatuSurchargeForRoute({
      pickupRegion: 'kota_batu',
      dropoffRegion: 'kota_batu',
      tripDirection: 'one_way',
    }),
    500000,
  );
});

test('calculateFullRentalEstimate separates sections A, B, C, warns on unknown items, and builds ID/EN WhatsApp payloads', () => {
  const avanza = FLEET_VEHICLES.find((v) => v.slug === 'avanza')!;
  const est = calculateFullRentalEstimate({
    vehicle: avanza,
    rentalDays: 1,
    driverDays: 1,
    tripDirection: 'one_way',
    fuelProductId: 'pertamax',
    extraDistanceKm: 11.6, // 88.4 + 11.6 = 100.0 km exact
    route: MOCK_MALANG_JUANDA_ROUTE,
    pickupRegion: 'malang_kota',
    dropoffRegion: 'airport_sub',
    parkingEstimateInput: null, // unknown parking must NOT be treated as final Rp0
    locale: 'id',
  });

  assert.equal(est.totalDistanceKm, 100);
  assert.equal(est.knownBaseSubtotal, 950000); // 700k + 250k
  assert.equal(est.tolls.totalTollCost, 81500);
  assert.equal(est.hasMissingComponents, true);
  assert.ok(est.missingComponentLabels.includes('Parkir'));
  assert.ok(est.dpNotice.includes('TIDAK dianggap bernilai Rp0'));

  const idMsg = buildEstimatorWhatsAppMessage({
    estimate: est,
    routeLabels: ['Stasiun Malang Kota Baru', 'Bandara Juanda'],
    customerName: 'Budi',
    consentMeta: {
      bookingRefId: 'SH-EST-01',
      termsVersion: 'v2.0',
      mouVersion: 'v2.0',
    },
  });
  assert.ok(idMsg.includes('Toyota Avanza'));
  assert.ok(idMsg.includes('Pertamax'));
  assert.ok(idMsg.includes('Tol Pandaan – Malang'));
  assert.ok(idMsg.includes('PERSETUJUAN PEMESANAN'));
  assert.ok(idMsg.includes('SH-EST-01'));

  const enUrl = buildEstimatorWhatsAppUrl({
    whatsappNumber: '6282343717712',
    estimate: { ...est, locale: 'en' },
    routeLabels: ['Malang Station', 'Juanda Airport'],
  });
  assert.ok(enUrl.startsWith('https://wa.me/6282343717712?text='));
  const enDecoded = decodeURIComponent(enUrl.split('text=')[1]);
  assert.ok(enDecoded.includes('FUEL (BBM) & TOLL ESTIMATES'));
  assert.ok(enDecoded.includes('DATA UPDATE TIMESTAMPS'));

  // Unpriced Hiace Premio Luxury must never fabricate rental subtotal or fuel consumption
  const luxury = FLEET_VEHICLES.find((v) => v.slug === 'hiace-premio-luxury')!;
  const luxEst = calculateFullRentalEstimate({
    vehicle: luxury,
    rentalDays: 2,
    driverDays: 2,
    tripDirection: 'one_way',
    fuelProductId: 'dexlite',
    route: MOCK_MALANG_JUANDA_ROUTE,
    locale: 'id',
  });
  assert.equal(luxEst.isCallMeVehicle, true);
  assert.equal(luxEst.rentalSubtotal, null);
  assert.equal(luxEst.knownBaseSubtotal, null);
  assert.equal(luxEst.estimatedCombinedTotal, null);
  assert.equal(luxEst.fuel.status, 'awaiting_consumption');
  assert.equal(luxEst.fuel.estimatedFuelCost, null);
});
