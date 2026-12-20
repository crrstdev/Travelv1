import test from 'node:test';
import assert from 'node:assert/strict';
import { FLEET_VEHICLES } from '../data/fleetData';
import {
  buildAllInWhatsAppUrl,
  buildAppRoute,
  buildDriverServiceWhatsAppUrl,
  buildWhatsAppDirectBookingMessage,
  buildWhatsAppDirectBookingUrl,
  calculateBookingCostSummary,
  calculateLocationFees,
  formatVehicleRateLabel,
  getBookableVehicles,
  getTomorrowIso,
  isKnownPublicPath,
  isVehicleComingSoon,
  parseAppRoute,
  resolveEffectiveAreas,
} from './bookingLogic';
import { buildVehicleJsonLd } from './seo';

test('parseAppRoute, buildAppRoute, and isKnownPublicPath resolve all 32 ID and EN multi-page SEO URLs accurately', () => {
  assert.deepEqual(parseAppRoute('/id/'), { lang: 'id', view: 'home', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/en/'), { lang: 'en', view: 'home', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/id/armada/'), { lang: 'id', view: 'fleet', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/en/fleet/'), { lang: 'en', view: 'fleet', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/id/pricelist/'), { lang: 'id', view: 'pricelist', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/en/pricelist/'), { lang: 'en', view: 'pricelist', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/id/booking/'), { lang: 'id', view: 'booking', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/en/booking/'), { lang: 'en', view: 'booking', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/id/tentang-kami/'), { lang: 'id', view: 'about', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/en/about-us/'), { lang: 'en', view: 'about', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/id/contact/'), { lang: 'id', view: 'contact', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/en/contact/'), { lang: 'en', view: 'contact', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/id/partners/'), {
    lang: 'id',
    view: 'partners',
    vehicleSlug: null,
    partnerSlug: null,
  });
  assert.deepEqual(parseAppRoute('/en/partners/pickupme-laundry/'), {
    lang: 'en',
    view: 'partner',
    vehicleSlug: null,
    partnerSlug: 'pickupme-laundry',
  });
  assert.deepEqual(parseAppRoute('/id/partners/acaravia/'), {
    lang: 'id',
    view: 'partner',
    vehicleSlug: null,
    partnerSlug: 'acaravia',
  });

  assert.deepEqual(parseAppRoute('/id/armada/alphard/'), {
    lang: 'id',
    view: 'vehicle',
    vehicleSlug: 'alphard',
  });
  assert.deepEqual(parseAppRoute('/en/fleet/fortuner'), {
    lang: 'en',
    view: 'vehicle',
    vehicleSlug: 'fortuner',
  });

  // Legacy bare-path checks
  assert.deepEqual(parseAppRoute('/pricelist'), { lang: 'id', view: 'pricelist', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/booking'), { lang: 'id', view: 'booking', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/tentang-kami/'), { lang: 'id', view: 'about', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/about-us/'), { lang: 'en', view: 'about', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/contact/'), { lang: 'id', view: 'contact', vehicleSlug: null });

  assert.equal(buildAppRoute('id', 'pricelist'), '/id/pricelist/');
  assert.equal(buildAppRoute('en', 'pricelist'), '/en/pricelist/');
  assert.equal(buildAppRoute('id', 'booking'), '/id/booking/');
  assert.equal(buildAppRoute('en', 'booking'), '/en/booking/');
  assert.equal(buildAppRoute('id', 'about'), '/id/tentang-kami/');
  assert.equal(buildAppRoute('en', 'about'), '/en/about-us/');
  assert.equal(buildAppRoute('id', 'contact'), '/id/contact/');
  assert.equal(buildAppRoute('en', 'contact'), '/en/contact/');
  assert.equal(buildAppRoute('id', 'partners'), '/id/partners/');
  assert.equal(buildAppRoute('en', 'partner', null, 'acaravia'), '/en/partners/acaravia/');
  assert.equal(
    buildAppRoute('id', 'partner', null, 'pickupme-laundry'),
    '/id/partners/pickupme-laundry/',
  );
  assert.equal(buildAppRoute('id', 'vehicle', 'hiace-commuter'), '/id/armada/hiace-commuter/');
  assert.equal(buildAppRoute('en', 'vehicle', 'alphard'), '/en/fleet/alphard/');
  assert.equal(buildAppRoute('id', 'vehicle', 'fortuner'), '/id/armada/fortuner/');

  const all32Paths = [
    '/id/',
    '/en/',
    '/id/armada/',
    '/en/fleet/',
    '/id/pricelist/',
    '/en/pricelist/',
    '/id/booking/',
    '/en/booking/',
    '/id/tentang-kami/',
    '/en/about-us/',
    '/id/contact/',
    '/en/contact/',
    '/id/partners/',
    '/en/partners/',
    '/id/partners/pickupme-laundry/',
    '/en/partners/pickupme-laundry/',
    '/id/partners/acaravia/',
    '/en/partners/acaravia/',
    ...FLEET_VEHICLES.flatMap((v) => [
      `/id/armada/${v.slug}/`,
      `/en/fleet/${v.slug}/`,
    ]),
  ];
  assert.equal(all32Paths.length, 32);
  for (const p of all32Paths) {
    assert.equal(isKnownPublicPath(p), true, `Expected known path: ${p}`);
  }

  assert.equal(isKnownPublicPath('/id/armada/nonexistent/'), false);
  assert.equal(isKnownPublicPath('/id/partners/nonexistent/'), false);
  assert.equal(isKnownPublicPath('/id/about-us/'), false);
  assert.equal(isKnownPublicPath('/en/tentang-kami/'), false);
  assert.equal(isKnownPublicPath('/unknown-page/'), false);
});

test('Coming Soon vehicles (Alphard & Fortuner) are excluded from booking and show no prices or InStock schema', () => {
  const alphard = FLEET_VEHICLES.find((v) => v.slug === 'alphard')!;
  const fortuner = FLEET_VEHICLES.find((v) => v.slug === 'fortuner')!;
  const bookable = getBookableVehicles(FLEET_VEHICLES);

  assert.equal(FLEET_VEHICLES.length, 7);
  assert.equal(bookable.length, 5);
  assert.equal(isVehicleComingSoon(alphard), true);
  assert.equal(isVehicleComingSoon(fortuner), true);
  assert.ok(!bookable.some((v) => v.slug === 'alphard'));
  assert.ok(!bookable.some((v) => v.slug === 'fortuner'));

  assert.equal(formatVehicleRateLabel(alphard.pricing, 'id', alphard.status), 'Segera Hadir');
  assert.equal(formatVehicleRateLabel(fortuner.pricing, 'en', fortuner.status), 'Coming Soon');

  const alphardJsonLd = buildVehicleJsonLd(
    alphard,
    'id',
    'https://sahabatholiday.com/id/armada/alphard/',
  );
  assert.equal('offers' in alphardJsonLd, false);
  assert.equal('seatingCapacity' in alphardJsonLd, false);

  const fortunerJsonLd = buildVehicleJsonLd(
    fortuner,
    'en',
    'https://sahabatholiday.com/en/fleet/fortuner/',
  );
  assert.equal('offers' in fortunerJsonLd, false);
  assert.equal('modelDate' in fortunerJsonLd, false);

  const reborn = FLEET_VEHICLES.find((v) => v.slug === 'innova-reborn')!;
  const rebornJsonLd = buildVehicleJsonLd(
    reborn,
    'id',
    'https://sahabatholiday.com/id/armada/innova-reborn/',
  ) as { offers?: { priceSpecification?: { minPrice?: number } } };
  assert.equal(rebornJsonLd.offers?.priceSpecification?.minPrice, 750000);
});

test('calculateLocationFees enforces Malang Kota Rp 0, Batu Rp 250k one-way, Rp 500k round, and confirmation notice for outside/airport', () => {
  const malangOnly = calculateLocationFees('malang_kota', 'malang_kota', 'id');
  assert.equal(malangOnly.totalFee, 0);
  assert.equal(malangOnly.requiresConfirmation, false);

  const batuPickup = calculateLocationFees('kota_batu', 'malang_kota', 'en');
  assert.equal(batuPickup.pickupFee, 250000);
  assert.equal(batuPickup.dropoffFee, 0);
  assert.equal(batuPickup.totalFee, 250000);

  const batuBoth = calculateLocationFees('kota_batu', 'kota_batu', 'en');
  assert.equal(batuBoth.totalFee, 500000);

  const airportMlg = calculateLocationFees('airport_mlg', 'malang_kota', 'id');
  assert.equal(airportMlg.totalFee, 0);
  assert.equal(airportMlg.requiresConfirmation, true);

  const outsideEn = calculateLocationFees('outside', 'malang_kota', 'en');
  assert.equal(outsideEn.requiresConfirmation, true);
  assert.equal(
    outsideEn.confirmationMessage,
    'Additional charges require WhatsApp confirmation.',
  );
});

test('All 6 required booking flows produce honest, concise, structured WhatsApp messages and valid wa.me URLs', () => {
  const tomorrow = getTomorrowIso();

  // 1. Rental harian (Malang Kota)
  const dailyUrl = buildWhatsAppDirectBookingUrl({
    locale: 'id',
    whatsappNumber: '6282343717712',
    serviceType: 'daily_rental',
    customerName: 'Raka Pratama',
    customerPhone: '081234567890',
    vehicleName: 'Toyota Avanza',
    rentalDate: tomorrow,
    pickupTime: '08:00',
    durationDays: 1,
    passengerCount: 4,
    pickupArea: 'malang_kota',
    pickupAddress: 'Stasiun Malang Kota Baru',
    dropoffArea: 'malang_kota',
    priceMode: 'starting_estimate',
    dailyRate: 550000,
  });
  assert.ok(dailyUrl.startsWith('https://wa.me/6282343717712?text='));
  const dailyMsg = decodeURIComponent(dailyUrl.split('text=')[1]);
  assert.ok(dailyMsg.includes('Layanan: Rental Mobil Harian'));
  assert.ok(dailyMsg.includes('Toyota Avanza (dengan sopir)'));
  assert.ok(dailyMsg.includes('Mulai Rp 550.000'));
  assert.ok(dailyMsg.includes('Biaya Wilayah (Malang Kota): Rp 0'));
  assert.ok(dailyMsg.includes('belum terkonfirmasi'));

  // 2. Penjemputan bandara (Juanda -> Malang Kota)
  const pickupAreas = resolveEffectiveAreas({
    serviceType: 'airport_transfer',
    pickupArea: 'malang_kota',
    dropoffArea: 'malang_kota',
    airportId: 'airport_sub',
    airportDirection: 'pickup',
    airportCityArea: 'malang_kota',
  });
  const airportPickupMsg = buildWhatsAppDirectBookingMessage({
    locale: 'id',
    whatsappNumber: '6282343717712',
    serviceType: 'airport_transfer',
    airportDirection: 'pickup',
    airportId: 'airport_sub',
    flightNumber: 'GA 310',
    luggageCount: 3,
    customerName: 'Nadia Kusuma',
    customerPhone: '081355551234',
    vehicleName: 'Toyota Innova Reborn',
    rentalDate: tomorrow,
    pickupTime: '11:30',
    durationDays: 1,
    passengerCount: 4,
    pickupArea: pickupAreas.effectivePickupArea,
    pickupAddress: 'Hotel Tugu Malang',
    dropoffArea: pickupAreas.effectiveDropoffArea,
    priceMode: 'starting_estimate',
    dailyRate: 750000,
  });
  assert.ok(airportPickupMsg.includes('Antar Jemput Bandara — Penjemputan (Sekali Jalan)'));
  assert.ok(airportPickupMsg.includes('Bandara Internasional Juanda Surabaya'));
  assert.ok(airportPickupMsg.includes('No. Penerbangan: GA 310'));
  assert.ok(airportPickupMsg.includes('Koper: 3 buah'));
  assert.ok(airportPickupMsg.includes('Konfirmasi harga melalui WhatsApp'));
  assert.ok(!airportPickupMsg.includes('750.000')); // Must NOT fabricate airport price from daily rate

  // 3. Pengantaran ke bandara (Malang Kota -> Abdul Rachman Saleh)
  const dropoffAreas = resolveEffectiveAreas({
    serviceType: 'airport_transfer',
    pickupArea: 'malang_kota',
    dropoffArea: 'malang_kota',
    airportId: 'airport_mlg',
    airportDirection: 'dropoff',
    airportCityArea: 'malang_kota',
  });
  const airportDropoffMsg = buildWhatsAppDirectBookingMessage({
    locale: 'en',
    whatsappNumber: '6282343717712',
    serviceType: 'airport_transfer',
    airportDirection: 'dropoff',
    airportId: 'airport_mlg',
    luggageCount: 2,
    customerName: 'Daniel Carter',
    customerPhone: '+6281234567890',
    vehicleName: 'Toyota Innova Zenix',
    rentalDate: tomorrow,
    pickupTime: '09:00',
    durationDays: 1,
    passengerCount: 3,
    pickupArea: dropoffAreas.effectivePickupArea,
    pickupAddress: 'Hotel Santika Premiere Malang',
    dropoffArea: dropoffAreas.effectiveDropoffArea,
    priceMode: 'starting_estimate',
    dailyRate: 950000,
  });
  assert.ok(airportDropoffMsg.includes('Airport Transfer — Drop-off (One-Way)'));
  assert.ok(airportDropoffMsg.includes('Abdul Rachman Saleh Airport Malang'));
  assert.ok(airportDropoffMsg.includes('Confirm price via WhatsApp'));
  assert.ok(airportDropoffMsg.includes('not confirmed until your team replies'));

  // 4. Antar jemput bandara PP (Kota Batu -> both legs Batu fee Rp 500k)
  const roundAreas = resolveEffectiveAreas({
    serviceType: 'airport_transfer',
    pickupArea: 'malang_kota',
    dropoffArea: 'malang_kota',
    airportId: 'airport_mlg',
    airportDirection: 'round_trip',
    airportCityArea: 'kota_batu',
  });
  assert.deepEqual(roundAreas, { effectivePickupArea: 'kota_batu', effectiveDropoffArea: 'kota_batu' });
  const roundMsg = buildWhatsAppDirectBookingMessage({
    locale: 'id',
    whatsappNumber: '6282343717712',
    serviceType: 'airport_transfer',
    airportDirection: 'round_trip',
    airportId: 'airport_mlg',
    returnDate: tomorrow,
    returnTime: '17:00',
    luggageCount: 4,
    customerName: 'Hendro Wijaya',
    customerPhone: '081987654321',
    vehicleName: 'Toyota Hiace Premio',
    rentalDate: tomorrow,
    pickupTime: '10:00',
    durationDays: 1,
    passengerCount: 9,
    pickupArea: roundAreas.effectivePickupArea,
    pickupAddress: 'Golden Tulip Holland Resort Batu',
    dropoffArea: roundAreas.effectiveDropoffArea,
    priceMode: 'call_me',
    dailyRate: 0,
  });
  assert.ok(roundMsg.includes('Antar Jemput Bandara — Pulang-Pergi'));
  assert.ok(roundMsg.includes('Jadwal Pulang:'));
  assert.ok(roundMsg.includes('Biaya Wilayah Kota Batu: Rp 500.000'));
  assert.ok(roundMsg.includes('Konfirmasi harga melalui WhatsApp'));

  // 5. Rental wilayah Kota Batu (pickup Batu + dropoff Malang Kota = Rp 250k)
  const batuCost = calculateBookingCostSummary({
    serviceType: 'daily_rental',
    priceMode: 'starting_estimate',
    dailyRate: 950000,
    durationDays: 2,
    pickupArea: 'kota_batu',
    dropoffArea: 'malang_kota',
    locale: 'id',
  });
  assert.equal(batuCost.locationFeeInfo.totalFee, 250000);
  assert.equal(batuCost.grandTotal, 2150000);

  // 6. Rental wilayah Malang Kota (Rp 0)
  const malangCost = calculateBookingCostSummary({
    serviceType: 'tour_trip',
    priceMode: 'starting_estimate',
    dailyRate: 550000,
    durationDays: 1,
    pickupArea: 'malang_kota',
    dropoffArea: 'malang_kota',
    locale: 'id',
  });
  assert.equal(malangCost.locationFeeInfo.totalFee, 0);
  assert.equal(malangCost.grandTotal, 550000);
});

test('Airport transfer never displays daily rental rate as transfer price', () => {
  const airportSummary = calculateBookingCostSummary({
    serviceType: 'airport_transfer',
    priceMode: 'starting_estimate',
    dailyRate: 550000,
    durationDays: 1,
    pickupArea: 'airport_mlg',
    dropoffArea: 'malang_kota',
    locale: 'id',
  });
  assert.equal(airportSummary.isAirportTransfer, true);
  assert.equal(airportSummary.baseTotal, 0);
  assert.equal(airportSummary.baseLabel, 'Konfirmasi harga melalui WhatsApp');
  assert.equal(airportSummary.totalLabel, 'Konfirmasi harga melalui WhatsApp');
});

test('Pricelist Driver Service and All-In WhatsApp links carry exact required inquiry messages', () => {
  const driverIdUrl = buildDriverServiceWhatsAppUrl('6282343717712', 'id');
  assert.ok(driverIdUrl.startsWith('https://wa.me/6282343717712?text='));
  const driverIdMsg = decodeURIComponent(driverIdUrl.split('text=')[1]);
  assert.ok(driverIdMsg.includes('Rp250.000 / hari'));

  const allInIdUrl = buildAllInWhatsAppUrl('6282343717712', 'id');
  assert.ok(allInIdUrl.startsWith('https://wa.me/6282343717712?text='));
  const allInIdMsg = decodeURIComponent(allInIdUrl.split('text=')[1]);
  assert.equal(
    allInIdMsg,
    'Halo Sahabat Holiday, saya ingin meminta penawaran paket All-In. Mohon informasi pilihan paket dan harga terbaru.',
  );

  const allInEnUrl = buildAllInWhatsAppUrl('6282343717712', 'en');
  assert.ok(allInEnUrl.startsWith('https://wa.me/6282343717712?text='));
});
