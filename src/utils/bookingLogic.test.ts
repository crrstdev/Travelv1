import test from 'node:test';
import assert from 'node:assert/strict';
import { ARTICLES } from '../data/articlesData';
import { FLEET_VEHICLES } from '../data/fleetData';
import { getMouContent, getTermsContent, MOU_DOC_VERSION, TERMS_DOC_VERSION } from '../data/legalData';
import {
  buildAllInWhatsAppUrl,
  buildAppRoute,
  buildDriverServiceWhatsAppUrl,
  buildPricelistInquiryWhatsAppUrl,
  buildVehicleInfoInquiryWhatsAppUrl,
  buildWhatsAppDirectBookingMessage,
  buildWhatsAppDirectBookingUrl,
  calculateBookingCostSummary,
  calculateLocationFees,
  calculatePricelistEstimate,
  formatBookingConsentBlock,
  formatVehicleRateLabel,
  getBookableVehicles,
  getTomorrowIso,
  isKnownPublicPath,
  isVehicleComingSoon,
  parseAppRoute,
  resolveEffectiveAreas,
} from './bookingLogic';
import { buildRouteSeoData, buildVehicleJsonLd } from './seo';

test('parseAppRoute, buildAppRoute, and isKnownPublicPath resolve all 58 ID and EN multi-page SEO URLs accurately', () => {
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
  assert.deepEqual(parseAppRoute('/id/artikel/'), {
    lang: 'id',
    view: 'articles',
    vehicleSlug: null,
    articleSlug: null,
  });
  assert.deepEqual(parseAppRoute('/en/articles/malang-ke-bromo/'), {
    lang: 'en',
    view: 'article',
    vehicleSlug: null,
    articleSlug: 'malang-ke-bromo',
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
  assert.deepEqual(parseAppRoute('/id/armada/hiace-premio-luxury/'), {
    lang: 'id',
    view: 'vehicle',
    vehicleSlug: 'hiace-premio-luxury',
  });
  assert.deepEqual(parseAppRoute('/en/fleet/honda-brio/'), {
    lang: 'en',
    view: 'vehicle',
    vehicleSlug: 'honda-brio',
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
  assert.equal(buildAppRoute('id', 'articles'), '/id/artikel/');
  assert.equal(buildAppRoute('en', 'articles'), '/en/articles/');
  assert.equal(
    buildAppRoute('id', 'article', null, null, 'panduan-rental-mobil-malang'),
    '/id/artikel/panduan-rental-mobil-malang/',
  );
  assert.equal(
    buildAppRoute('en', 'article', null, null, 'malang-ke-bromo'),
    '/en/articles/malang-ke-bromo/',
  );
  assert.equal(buildAppRoute('id', 'vehicle', 'hiace-commuter'), '/id/armada/hiace-commuter/');
  assert.equal(buildAppRoute('id', 'vehicle', 'hiace-premio-luxury'), '/id/armada/hiace-premio-luxury/');
  assert.equal(buildAppRoute('en', 'vehicle', 'alphard'), '/en/fleet/alphard/');
  assert.equal(buildAppRoute('id', 'vehicle', 'fortuner'), '/id/armada/fortuner/');
  assert.equal(buildAppRoute('id', 'vehicle', 'honda-brio'), '/id/armada/honda-brio/');

  assert.deepEqual(parseAppRoute('/id/estimasi-rental/'), { lang: 'id', view: 'estimator', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/en/rental-estimator/'), { lang: 'en', view: 'estimator', vehicleSlug: null });
  assert.equal(buildAppRoute('id', 'estimator'), '/id/estimasi-rental/');
  assert.equal(buildAppRoute('en', 'estimator'), '/en/rental-estimator/');

  const all58Paths = [
    '/id/',
    '/en/',
    '/id/armada/',
    '/en/fleet/',
    '/id/pricelist/',
    '/en/pricelist/',
    '/id/estimasi-rental/',
    '/en/rental-estimator/',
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
    '/id/syarat-ketentuan/',
    '/en/terms-and-conditions/',
    '/id/mou-pemesanan/',
    '/en/booking-mou/',
    '/id/artikel/',
    '/en/articles/',
    ...ARTICLES.flatMap((a) => [
      `/id/artikel/${a.slug}/`,
      `/en/articles/${a.slug}/`,
    ]),
    ...FLEET_VEHICLES.flatMap((v) => [
      `/id/armada/${v.slug}/`,
      `/en/fleet/${v.slug}/`,
    ]),
  ];
  assert.equal(all58Paths.length, 58);
  assert.equal(ARTICLES.length, 7);
  for (const p of all58Paths) {
    assert.equal(isKnownPublicPath(p), true, `Expected known path: ${p}`);
  }

  assert.equal(isKnownPublicPath('/id/armada/nonexistent/'), false);
  assert.equal(isKnownPublicPath('/id/partners/nonexistent/'), false);
  assert.equal(isKnownPublicPath('/id/artikel/nonexistent/'), false);
  assert.equal(isKnownPublicPath('/id/about-us/'), false);
  assert.equal(isKnownPublicPath('/en/tentang-kami/'), false);
  assert.equal(isKnownPublicPath('/unknown-page/'), false);
});

test('Fleet has 9 vehicles (6 available including Hiace Premio Luxury, 3 Coming Soon including Honda Brio) with truthful schema', () => {
  const alphard = FLEET_VEHICLES.find((v) => v.slug === 'alphard')!;
  const fortuner = FLEET_VEHICLES.find((v) => v.slug === 'fortuner')!;
  const brio = FLEET_VEHICLES.find((v) => v.slug === 'honda-brio')!;
  const premioLuxury = FLEET_VEHICLES.find((v) => v.slug === 'hiace-premio-luxury')!;
  const bookable = getBookableVehicles(FLEET_VEHICLES);

  assert.equal(FLEET_VEHICLES.length, 9);
  assert.equal(bookable.length, 6);
  assert.ok(bookable.some((v) => v.slug === 'hiace-premio-luxury'));
  assert.equal(isVehicleComingSoon(alphard), true);
  assert.equal(isVehicleComingSoon(fortuner), true);
  assert.equal(isVehicleComingSoon(brio), true);
  assert.equal(isVehicleComingSoon(premioLuxury), false);
  assert.ok(!bookable.some((v) => v.slug === 'alphard'));
  assert.ok(!bookable.some((v) => v.slug === 'fortuner'));
  assert.ok(!bookable.some((v) => v.slug === 'honda-brio'));

  assert.equal(formatVehicleRateLabel(alphard.pricing, 'id', alphard.status), 'Segera Hadir');
  assert.equal(formatVehicleRateLabel(fortuner.pricing, 'en', fortuner.status), 'Coming Soon');
  assert.equal(formatVehicleRateLabel(brio.pricing, 'id', brio.status), 'Segera Hadir');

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

  const brioJsonLd = buildVehicleJsonLd(
    brio,
    'id',
    'https://sahabatholiday.com/id/armada/honda-brio/',
  ) as { brand?: { name?: string } };
  assert.equal(brioJsonLd.brand?.name, 'Honda');
  assert.equal('offers' in brioJsonLd, false);
  assert.equal('seatingCapacity' in brioJsonLd, false);

  const premioLuxuryJsonLd = buildVehicleJsonLd(
    premioLuxury,
    'id',
    'https://sahabatholiday.com/id/armada/hiace-premio-luxury/',
  ) as { brand?: { name?: string }; offers?: unknown };
  assert.equal(premioLuxuryJsonLd.brand?.name, 'Toyota');
  assert.equal('seatingCapacity' in premioLuxuryJsonLd, false);
  assert.equal('modelDate' in premioLuxuryJsonLd, false);
  assert.ok(premioLuxuryJsonLd.offers);

  const brioInfoUrl = buildVehicleInfoInquiryWhatsAppUrl('6282343717712', brio.name, 'id');
  assert.ok(brioInfoUrl.startsWith('https://wa.me/6282343717712?text='));
  const brioInfoMsg = decodeURIComponent(brioInfoUrl.split('text=')[1]);
  assert.ok(brioInfoMsg.includes('Honda Brio'));
  assert.ok(brioInfoMsg.includes('bukan pemesanan'));

  const articleSeo = buildRouteSeoData(
    { lang: 'id', view: 'article', vehicleSlug: null, articleSlug: ARTICLES[0].slug },
    null,
    null,
    ARTICLES[0],
  );
  assert.equal(articleSeo.canonicalUrl, 'https://sahabatholiday.com/id/artikel/panduan-rental-mobil-malang/');
  const graph = articleSeo.jsonLd['@graph'] as Array<{ '@type'?: string }>;
  assert.ok(graph.some((node) => node['@type'] === 'BlogPosting'));
  assert.ok(graph.some((node) => node['@type'] === 'WebPage'));

  const reborn = FLEET_VEHICLES.find((v) => v.slug === 'innova-reborn')!;
  const rebornJsonLd = buildVehicleJsonLd(
    reborn,
    'id',
    'https://sahabatholiday.com/id/armada/innova-reborn/',
  ) as { offers?: { priceSpecification?: { minPrice?: number } } };
  assert.equal(rebornJsonLd.offers?.priceSpecification?.minPrice, 1100000);

  // Unpriced Hiace Premio Luxury must not fabricate rental totals in estimator
  const luxuryEstimate = calculatePricelistEstimate({
    dailyRate: premioLuxury.pricing.dailyRate,
    priceMode: premioLuxury.pricing.priceMode,
    rentalDays: 2,
    driverDays: 2,
  });
  assert.equal(luxuryEstimate.isCallMe, true);
  assert.equal(luxuryEstimate.subtotalBeforeTollParking, 0);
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
    tripDirection: 'round_trip',
    customerName: 'Raka Pratama',
    customerPhone: '081234567890',
    vehicleName: 'Toyota Avanza',
    rentalDate: tomorrow,
    pickupTime: '08:00',
    durationDays: 1,
    driverDays: 1,
    passengerCount: 4,
    destination: 'Batu City',
    additionalDestinations: ['Jatim Park 2', 'Museum Angkut'],
    pickupArea: 'malang_kota',
    pickupAddress: 'Stasiun Malang Kota Baru',
    dropoffArea: 'malang_kota',
    priceMode: 'starting_estimate',
    dailyRate: 700000,
  });
  assert.ok(dailyUrl.startsWith('https://wa.me/6282343717712?text='));
  const dailyMsg = decodeURIComponent(dailyUrl.split('text=')[1]);
  assert.ok(dailyMsg.includes('DETAIL PERJALANAN'));
  assert.ok(dailyMsg.includes('RINCIAN BIAYA'));
  assert.ok(dailyMsg.includes('PEMBAYARAN'));
  assert.ok(dailyMsg.includes('Toyota Avanza (dengan driver)'));
  assert.ok(dailyMsg.includes('Tujuan tambahan: Jatim Park 2 -> Museum Angkut'));
  assert.ok(dailyMsg.includes('Perjalanan: Pulang-Pergi'));
  assert.ok(dailyMsg.includes('Estimasi BBM: Menunggu Konfirmasi Rute dan Biaya BBM'));
  assert.ok(dailyMsg.includes('Total Final Menunggu Konfirmasi'));
  assert.ok(dailyMsg.includes('Mohon konfirmasi harga final, estimasi BBM, biaya tol, parkir, dan ketersediaan kendaraan.'));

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
    dailyRate: 1100000,
  });
  assert.ok(airportPickupMsg.includes('Antar Jemput Bandara — Penjemputan (Sekali Jalan)'));
  assert.ok(airportPickupMsg.includes('Bandara Internasional Juanda Surabaya'));
  assert.ok(airportPickupMsg.includes('No. Penerbangan: GA 310'));
  assert.ok(airportPickupMsg.includes('Koper: 3 buah'));
  assert.ok(airportPickupMsg.includes('Konfirmasi harga melalui WhatsApp'));
  assert.ok(!airportPickupMsg.includes('1.100.000')); // Must NOT fabricate airport price from daily rate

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
    dailyRate: 1200000,
  });
  assert.ok(airportDropoffMsg.includes('Airport Transfer — Drop-off (One-Way)'));
  assert.ok(airportDropoffMsg.includes('Abdul Rachman Saleh Airport Malang'));
  assert.ok(airportDropoffMsg.includes('Confirm via WhatsApp'));
  assert.ok(airportDropoffMsg.includes('Please confirm the final price, fuel (BBM) estimate'));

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
  assert.ok(roundMsg.includes('Jadwal pulang:'));
  assert.ok(roundMsg.includes('Biaya wilayah Kota Batu: Rp 500.000'));
  assert.ok(roundMsg.includes('Konfirmasi harga melalui WhatsApp'));

  // 5. Rental wilayah Kota Batu (pickup Batu + dropoff Malang Kota = Rp 250k)
  const batuCost = calculateBookingCostSummary({
    serviceType: 'daily_rental',
    priceMode: 'starting_estimate',
    dailyRate: 1200000,
    durationDays: 2,
    pickupArea: 'kota_batu',
    dropoffArea: 'malang_kota',
    locale: 'id',
  });
  assert.equal(batuCost.locationFeeInfo.totalFee, 250000);
  assert.equal(batuCost.grandTotal, 2650000);

  // 6. Rental wilayah Malang Kota (Rp 0)
  const malangCost = calculateBookingCostSummary({
    serviceType: 'tour_trip',
    priceMode: 'starting_estimate',
    dailyRate: 700000,
    durationDays: 1,
    pickupArea: 'malang_kota',
    dropoffArea: 'malang_kota',
    locale: 'id',
  });
  assert.equal(malangCost.locationFeeInfo.totalFee, 0);
  assert.equal(malangCost.grandTotal, 700000);
});

test('Airport transfer never displays daily rental rate as transfer price', () => {
  const airportSummary = calculateBookingCostSummary({
    serviceType: 'airport_transfer',
    priceMode: 'starting_estimate',
    dailyRate: 700000,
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

test('Pricelist estimator, route BBM/tol/parkir states, no double driver fee, and inquiry URLs match specification', () => {
  // Exact worked example: Toyota Avanza 1 day + driver 1 day + booking fee Rp25.000
  const avanza = calculatePricelistEstimate({
    dailyRate: 700000,
    priceMode: 'starting_estimate',
    rentalDays: 1,
    driverDays: 1,
    locale: 'id',
  });
  assert.equal(avanza.isCallMe, false);
  assert.equal(avanza.rentalSubtotal, 700000);
  assert.equal(avanza.driverSubtotal, 250000);
  assert.equal(avanza.bookingFee, 25000);
  assert.equal(avanza.rentalAndDriverTotal, 950000);
  assert.equal(avanza.subtotalBeforeFuelTollParking, 975000);
  assert.equal(avanza.dpAmount, 475000);
  assert.equal(avanza.initialPayment, 500000);
  assert.equal(avanza.remainingPayment, 475000);
  assert.equal(avanza.maxRefundAmount, 118750);
  // Fuel, tolls, parking must NEVER default to Rp0 or fabricated numbers
  assert.equal(avanza.fuelStatusLabel, 'Belum dikonfirmasi');
  assert.equal(avanza.fuelDetailLabel, 'Menunggu Konfirmasi Rute dan Biaya BBM');
  assert.equal(avanza.totalStatusLabel, 'Total Final Menunggu Konfirmasi');

  // If package expressly includes driver in writing, never double-charge driver fee
  const driverIncludedEst = calculatePricelistEstimate({
    dailyRate: 1100000,
    priceMode: 'starting_estimate',
    rentalDays: 2,
    driverDays: 2,
    driverIncludedInPackage: true,
    locale: 'id',
  });
  assert.equal(driverIncludedEst.driverSubtotal, 0);
  assert.equal(driverIncludedEst.rentalAndDriverTotal, 2200000);

  // Unpriced Hiace must never fabricate rental total
  const hiace = calculatePricelistEstimate({
    dailyRate: 0,
    priceMode: 'call_me',
    rentalDays: 2,
    driverDays: 2,
    locale: 'id',
  });
  assert.equal(hiace.isCallMe, true);
  assert.equal(hiace.driverSubtotal, 500000);
  assert.equal(hiace.bookingFee, 25000);
  assert.equal(hiace.subtotalBeforeFuelTollParking, 0);

  const waUrl = buildPricelistInquiryWhatsAppUrl(
    '6282343717712',
    'Toyota Avanza',
    'id',
    2,
    undefined,
    {
      dailyRate: 700000,
      priceMode: 'starting_estimate',
      driverDays: 2,
      pickupLocation: 'Malang Kota',
      destination: 'Gunung Bromo',
      additionalDestinations: ['Kota Batu'],
      tripDirection: 'round_trip',
    },
  );
  assert.ok(waUrl.startsWith('https://wa.me/6282343717712?text='));
  const msg = decodeURIComponent(waUrl.split('text=')[1]);
  assert.ok(msg.includes('DETAIL PERJALANAN'));
  assert.ok(msg.includes('Kendaraan: Toyota Avanza'));
  assert.ok(msg.includes('Lokasi penjemputan: Malang Kota'));
  assert.ok(msg.includes('Lokasi tujuan: Gunung Bromo'));
  assert.ok(msg.includes('Tujuan tambahan: Kota Batu'));
  assert.ok(msg.includes('Perjalanan: Pulang-Pergi'));
  assert.ok(msg.includes('Mohon konfirmasi harga final, estimasi BBM, biaya tol, parkir, dan ketersediaan kendaraan.'));
});

test('13-Pasal Terms, 18-Field MOU, and 3-item PERSETUJUAN PEMESANAN consent block match specification', () => {
  const idTerms = getTermsContent('id');
  const enTerms = getTermsContent('en');
  assert.equal(idTerms.title, 'SYARAT DAN KETENTUAN LAYANAN SAHABAT HOLIDAY');
  assert.equal(idTerms.sections.length, 13);
  assert.equal(enTerms.sections.length, 13);
  assert.equal(idTerms.sections[2].table?.rows.length, 9);
  assert.ok(
    idTerms.sections[4].highlight?.text.includes(
      'Biaya BBM dihitung berdasarkan rute dan tujuan perjalanan pelanggan.',
    ),
  );
  assert.equal(idTerms.sections[7].formula?.expressions.length, 3);

  const idMou = getMouContent('id');
  const enMou = getMouContent('en');
  assert.equal(idMou.componentTable.length, 10);
  assert.equal(enMou.componentTable.length, 10);
  assert.equal(Object.keys(idMou.fieldLabels).length, 18);
  assert.equal(Object.keys(enMou.fieldLabels).length, 18);
  assert.ok(
    idMou.fuelTollParkingClause.includes(
      'biaya BBM, tol, dan parkir merupakan komponen biaya terpisah',
    ),
  );

  assert.deepEqual(parseAppRoute('/id/syarat-ketentuan/'), {
    lang: 'id',
    view: 'terms',
    vehicleSlug: null,
  });
  assert.deepEqual(parseAppRoute('/en/terms-and-conditions/'), {
    lang: 'en',
    view: 'terms',
    vehicleSlug: null,
  });
  assert.deepEqual(parseAppRoute('/id/mou-pemesanan/'), {
    lang: 'id',
    view: 'mou',
    vehicleSlug: null,
  });
  assert.deepEqual(parseAppRoute('/en/booking-mou/'), {
    lang: 'en',
    view: 'mou',
    vehicleSlug: null,
  });

  const idBlock = formatBookingConsentBlock('id', {
    bookingRefId: 'SH-20261221-TEST',
    termsVersion: TERMS_DOC_VERSION,
    mouVersion: MOU_DOC_VERSION,
  }).join('\n');
  assert.ok(idBlock.includes('PERSETUJUAN PEMESANAN'));
  assert.ok(idBlock.includes('Syarat & Ketentuan Sahabat Holiday: Telah dibaca dan disetujui pelanggan.'));
  assert.ok(idBlock.includes('MOU Pemesanan (ketentuan DP 50% & pembatalan): Telah dibaca dan disetujui pelanggan.'));
  assert.ok(idBlock.includes('Ketentuan biaya BBM, tol, dan parkir terpisah sesuai rute & lokasi: Dipahami dan disetujui.'));
  assert.ok(idBlock.includes('SH-20261221-TEST'));
  assert.ok(idBlock.includes(TERMS_DOC_VERSION));

  const directMsg = buildWhatsAppDirectBookingMessage({
    locale: 'id',
    whatsappNumber: '6282343717712',
    serviceType: 'daily_rental',
    customerName: 'Rina Wijaya',
    customerPhone: '081234567899',
    vehicleName: 'Toyota Avanza',
    rentalDate: getTomorrowIso(),
    pickupTime: '08:00',
    durationDays: 1,
    passengerCount: 4,
    pickupArea: 'malang_kota',
    pickupAddress: 'Hotel Tugu',
    dropoffArea: 'malang_kota',
    priceMode: 'starting_estimate',
    dailyRate: 700000,
    consentMeta: {
      bookingRefId: 'SH-20261221-AB12',
      termsVersion: TERMS_DOC_VERSION,
      mouVersion: MOU_DOC_VERSION,
    },
  });
  assert.ok(directMsg.includes('PERSETUJUAN PEMESANAN'));
  assert.ok(directMsg.includes('SH-20261221-AB12'));

  const estUrl = buildPricelistInquiryWhatsAppUrl(
    '6282343717712',
    'Toyota Avanza',
    'en',
    2,
    {
      bookingRefId: 'SH-20261221-EN99',
      termsVersion: TERMS_DOC_VERSION,
      mouVersion: MOU_DOC_VERSION,
    },
  );
  const estMsg = decodeURIComponent(estUrl.split('text=')[1]);
  assert.ok(estMsg.includes('BOOKING CONSENT'));
  assert.ok(estMsg.includes('Sahabat Holiday Terms & Conditions: Read and agreed by customer.'));
  assert.ok(estMsg.includes('Booking MOU (including 50% DP & cancellation policy): Read and agreed by customer.'));
  assert.ok(estMsg.includes('Separate route-based fuel (BBM), tolls & parking terms: Understood and agreed.'));
});
