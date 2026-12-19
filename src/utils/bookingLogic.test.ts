import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAppRoute,
  buildWhatsAppDirectBookingMessage,
  calculateBookingCostSummary,
  calculateLocationFees,
  formatVehicleRateLabel,
  getTomorrowIso,
  parseAppRoute,
} from './bookingLogic';

test('parseAppRoute and buildAppRoute resolve ID and EN SEO URLs accurately', () => {
  assert.deepEqual(parseAppRoute('/id/'), { lang: 'id', view: 'home', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/en/'), { lang: 'en', view: 'home', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/id/armada/'), { lang: 'id', view: 'fleet', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/en/fleet/'), { lang: 'en', view: 'fleet', vehicleSlug: null });
  assert.deepEqual(parseAppRoute('/id/armada/hiace-premio'), {
    lang: 'id',
    view: 'vehicle',
    vehicleSlug: 'hiace-premio',
  });
  assert.deepEqual(parseAppRoute('/en/fleet/innova-zenix'), {
    lang: 'en',
    view: 'vehicle',
    vehicleSlug: 'innova-zenix',
  });
  assert.equal(buildAppRoute('id', 'vehicle', 'hiace-commuter'), '/id/armada/hiace-commuter');
  assert.equal(buildAppRoute('en', 'vehicle', 'hiace-commuter'), '/en/fleet/hiace-commuter');
});

test('calculateLocationFees enforces Malang Kota Rp 0, Batu Rp 250k one-way, Rp 500k round, and outside confirmation notice', () => {
  const malangOnly = calculateLocationFees('malang_kota', 'malang_kota', 'id');
  assert.equal(malangOnly.totalFee, 0);
  assert.equal(malangOnly.requiresConfirmation, false);

  const batuPickup = calculateLocationFees('kota_batu', 'malang_kota', 'en');
  assert.equal(batuPickup.pickupFee, 250000);
  assert.equal(batuPickup.dropoffFee, 0);
  assert.equal(batuPickup.totalFee, 250000);

  const batuBoth = calculateLocationFees('kota_batu', 'kota_batu', 'en');
  assert.equal(batuBoth.totalFee, 500000);

  const outsideEn = calculateLocationFees('outside', 'malang_kota', 'en');
  assert.equal(outsideEn.requiresConfirmation, true);
  assert.equal(
    outsideEn.confirmationMessage,
    'Additional charges require WhatsApp confirmation.',
  );

  const outsideId = calculateLocationFees('malang_kota', 'outside', 'id');
  assert.equal(outsideId.requiresConfirmation, true);
  assert.equal(
    outsideId.confirmationMessage,
    'Biaya tambahan memerlukan konfirmasi melalui WhatsApp.',
  );
});

test('formatVehicleRateLabel localizes Call Me and Starting Estimate properly', () => {
  assert.equal(formatVehicleRateLabel({ priceMode: 'call_me', dailyRate: 0 }, 'id'), 'Hubungi Kami');
  assert.equal(formatVehicleRateLabel({ priceMode: 'call_me', dailyRate: 0 }, 'en'), 'Call Me');
  assert.equal(
    formatVehicleRateLabel({ priceMode: 'starting_estimate', dailyRate: 550000 }, 'id'),
    'Mulai Rp 550.000 / hari',
  );
  assert.equal(
    formatVehicleRateLabel({ priceMode: 'starting_estimate', dailyRate: 950000 }, 'en'),
    'From Rp 950,000 / day',
  );
});

test('calculateBookingCostSummary separates vehicle estimate and regional fees', () => {
  const zenix = calculateBookingCostSummary({
    priceMode: 'starting_estimate',
    dailyRate: 950000,
    durationDays: 2,
    pickupArea: 'kota_batu',
    dropoffArea: 'kota_batu',
    locale: 'en',
  });
  assert.equal(zenix.isCallMe, false);
  assert.equal(zenix.baseTotal, 1900000);
  assert.equal(zenix.locationFeeInfo.totalFee, 500000);
  assert.equal(zenix.grandTotal, 2400000);
  assert.equal(zenix.totalLabel, 'From Rp 2,400,000');

  const hiace = calculateBookingCostSummary({
    priceMode: 'call_me',
    dailyRate: 0,
    durationDays: 2,
    pickupArea: 'kota_batu',
    dropoffArea: 'malang_kota',
    locale: 'en',
  });
  assert.equal(hiace.isCallMe, true);
  assert.equal(hiace.totalLabel, 'Call Me + Rp 250,000');
});

test('buildWhatsAppDirectBookingMessage generates clean localized ID & EN messages without claiming auto-delivery of photos', () => {
  const tomorrow = getTomorrowIso();
  const enMsg = buildWhatsAppDirectBookingMessage({
    locale: 'en',
    whatsappNumber: '6282343717712',
    customerName: 'Daniel Carter',
    customerPhone: '+6281234567890',
    vehicleName: 'Toyota Hiace Premio',
    rentalDate: tomorrow,
    pickupTime: '08:00',
    durationDays: 2,
    passengerCount: 10,
    destination: 'Kota Batu & Mount Bromo',
    pickupArea: 'outside',
    pickupAddress: 'Juanda Airport Terminal 1',
    pickupLat: -7.3798,
    pickupLng: 112.7868,
    pickupPhotoName: 'terminal-gate.jpg',
    dropoffArea: 'kota_batu',
    dropoffAddress: 'Golden Tulip Holland Resort Batu',
    dropoffLat: -7.8825,
    dropoffLng: 112.5269,
    priceMode: 'call_me',
    dailyRate: 0,
    notes: 'Flight arrives 07:30',
  });

  assert.ok(enMsg.includes('Additional charges require WhatsApp confirmation.'));
  assert.ok(enMsg.includes('Self-drive rentals are not available.'));
  assert.ok(enMsg.includes('will be attached manually in WhatsApp'));
  assert.ok(enMsg.includes('terminal-gate.jpg'));

  const idMsg = buildWhatsAppDirectBookingMessage({
    locale: 'id',
    whatsappNumber: '6282343717712',
    customerName: 'Budi Santoso',
    customerPhone: '081234567890',
    vehicleName: 'Toyota Avanza',
    rentalDate: tomorrow,
    pickupTime: '09:00',
    durationDays: 1,
    passengerCount: 4,
    destination: 'Malang Kota',
    pickupArea: 'malang_kota',
    pickupAddress: 'Stasiun Malang Kota Baru',
    pickupLat: -7.9773,
    pickupLng: 112.6368,
    dropoffArea: 'malang_kota',
    dropoffAddress: 'Hotel Tugu Malang',
    dropoffLat: -7.9779,
    dropoffLng: 112.6341,
    priceMode: 'starting_estimate',
    dailyRate: 550000,
    notes: '',
  });

  assert.ok(idMsg.includes('Tidak tersedia layanan lepas kunci.'));
  assert.ok(idMsg.includes('Mulai Rp 550.000'));
  assert.ok(idMsg.includes('tidak terkirim otomatis'));
});
