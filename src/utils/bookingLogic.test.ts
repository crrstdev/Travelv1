import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppDirectBookingMessage,
  calculateBookingCostSummary,
  formatFeeRupiah,
  formatVehicleRateLabel,
} from './bookingLogic';

test('formatVehicleRateLabel returns Call Me for Hiace/Elf and Mulai Rp for Avanza/Innova Reborn', () => {
  assert.equal(
    formatVehicleRateLabel({ priceMode: 'call_me', dailyRate: 0 }),
    'Call Me',
  );
  const avanzaLabel = formatVehicleRateLabel({
    priceMode: 'starting_estimate',
    dailyRate: 550000,
  });
  assert.match(avanzaLabel, /^Mulai Rp\s*550\.000 \/ hari$/);
});

test('calculateBookingCostSummary calculates starting_estimate totals with Batu regional fees', () => {
  const summary = calculateBookingCostSummary({
    priceMode: 'starting_estimate',
    dailyRate: 750000,
    durationDays: 2,
    pickupRegion: 'Kota Batu',
    dropoffRegion: 'Malang Kota',
  });

  assert.equal(summary.isCallMe, false);
  assert.equal(summary.baseTotal, 1500000);
  assert.equal(summary.locationFeeInfo.totalFee, 250000);
  assert.equal(summary.grandTotal, 1750000);
  assert.match(summary.totalLabel, /^Mulai Rp\s*1\.750\.000$/);
});

test('calculateBookingCostSummary preserves Call Me for Hiace/Elf even when Kota Batu fee applies', () => {
  const malangOnly = calculateBookingCostSummary({
    priceMode: 'call_me',
    dailyRate: 0,
    durationDays: 3,
    pickupRegion: 'Malang Kota',
    dropoffRegion: 'Malang Kota',
  });
  assert.equal(malangOnly.isCallMe, true);
  assert.equal(malangOnly.locationFeeLabel, 'Rp 0');
  assert.equal(malangOnly.totalLabel, 'Call Me');

  const batuDropoff = calculateBookingCostSummary({
    priceMode: 'call_me',
    dailyRate: 0,
    durationDays: 3,
    pickupRegion: 'Malang Kota',
    dropoffRegion: 'Kota Batu',
  });
  assert.equal(batuDropoff.isCallMe, true);
  assert.match(batuDropoff.totalLabel, /^Call Me \(\+ Biaya Wilayah Rp\s*250\.000\)$/);
});

test('formatFeeRupiah returns Rp 0 for zero fees', () => {
  assert.equal(formatFeeRupiah(0), 'Rp 0');
  assert.match(formatFeeRupiah(250000), /^Rp\s*250\.000$/);
});

test('buildWhatsAppDirectBookingMessage formats Call Me and starting estimate messages cleanly', () => {
  const hiaceMsg = buildWhatsAppDirectBookingMessage({
    whatsappNumber: '6282343717712',
    customerName: 'Budi',
    customerPhone: '081234567890',
    vehicleName: 'Toyota Hiace',
    startDate: '2026-12-20',
    pickupTime: '08:00',
    durationDays: 2,
    passengerCount: 10,
    tripDestination: 'Bromo',
    pickupRegion: 'Malang Kota',
    pickupAddress: 'Stasiun Kota Baru',
    dropoffRegion: 'Malang Kota',
    dropoffAddress: 'Hotel Tugu',
    priceMode: 'call_me',
    dailyRate: 0,
    locationFee: 0,
    estimatedTotal: 0,
  });

  assert.match(hiaceMsg, /Tarif Sewa \(2 hari\): Call Me/);
  assert.match(hiaceMsg, /Biaya Tambahan Wilayah: Rp 0/);
  assert.match(hiaceMsg, /Total Estimasi Biaya: Call Me/);

  const avanzaMsg = buildWhatsAppDirectBookingMessage({
    whatsappNumber: '6282343717712',
    customerName: 'Sari',
    customerPhone: '081234567891',
    vehicleName: 'Toyota Avanza',
    startDate: '2026-12-20',
    pickupTime: '09:00',
    durationDays: 2,
    passengerCount: 4,
    tripDestination: 'Kota Batu',
    pickupRegion: 'Malang Kota',
    pickupAddress: 'Bandara Abd. Saleh',
    dropoffRegion: 'Kota Batu',
    dropoffAddress: 'Villa Batu',
    priceMode: 'starting_estimate',
    dailyRate: 550000,
    locationFee: 250000,
    estimatedTotal: 1350000,
  });

  assert.match(avanzaMsg, /Estimasi Tarif Sewa \(2 hari\): Mulai Rp\s*1\.100\.000/);
  assert.match(avanzaMsg, /Total Estimasi Biaya: Mulai Rp\s*1\.350\.000/);
});
