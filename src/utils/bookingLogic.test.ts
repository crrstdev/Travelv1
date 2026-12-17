import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppBookingMessage,
  buildWhatsAppBookingUrl,
  calculateEstimatedPrice,
  calculateRentalDays,
  doDateRangesOverlap,
  normalizeWhatsAppNumber,
  slugifyVehicle,
} from './bookingLogic';

test('calculateRentalDays rejects endDate before startDate', () => {
  const res = calculateRentalDays('2030-12-25', '2030-12-23');
  assert.equal(res.valid, false);
});

test('calculateRentalDays counts same-day rental as 1 day and multi-day diff accurately', () => {
  const sameDay = calculateRentalDays('2030-12-20', '2030-12-20');
  assert.deepEqual(sameDay, { valid: true, days: 1 });

  const multiDay = calculateRentalDays('2030-12-20', '2030-12-23');
  assert.deepEqual(multiDay, { valid: true, days: 4 });
});

test('doDateRangesOverlap detects overlapping confirmed ranges accurately', () => {
  assert.equal(
    doDateRangesOverlap('2026-12-20', '2026-12-22', '2026-12-21', '2026-12-24'),
    true,
  );
  assert.equal(
    doDateRangesOverlap('2026-12-20', '2026-12-22', '2026-12-22', '2026-12-24'),
    true,
  );
  assert.equal(
    doDateRangesOverlap('2026-12-20', '2026-12-22', '2026-12-23', '2026-12-25'),
    false,
  );
});

test('calculateEstimatedPrice computes totals when admin prices exist and returns unconfigured when null', () => {
  const withDriver = calculateEstimatedPrice({
    days: 3,
    serviceType: 'dengan_sopir',
    basePrice: 400000,
    withDriverPrice: 550000,
    selfDrivePrice: 350000,
  });
  assert.deepEqual(withDriver, {
    unitPrice: 550000,
    totalPrice: 1650000,
    priceConfigured: true,
  });

  const unconfigured = calculateEstimatedPrice({
    days: 2,
    serviceType: 'lepas_kunci',
    basePrice: null,
    withDriverPrice: 550000,
    selfDrivePrice: null,
  });
  assert.deepEqual(unconfigured, {
    unitPrice: null,
    totalPrice: null,
    priceConfigured: false,
  });
});

test('buildWhatsAppBookingUrl encodes exact message template with 6282343717712', () => {
  assert.equal(normalizeWhatsAppNumber('082343717712'), '6282343717712');
  const url = buildWhatsAppBookingUrl({
    whatsappNumber: '082343717712',
    customerName: 'Budi Santoso',
    vehicleName: 'Toyota Innova Reborn',
    startDate: '2026-12-20',
    endDate: '2026-12-22',
    durationDays: 2,
    pickupLocation: 'Stasiun Malang Kota Baru',
    serviceType: 'dengan_sopir',
    notes: 'Jemput pukul 08:00 WIB',
  });
  assert.ok(url.startsWith('https://wa.me/6282343717712?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Halo Sahabat Holiday, saya ingin booking kendaraan.'));
  assert.ok(decoded.includes('Nama: Budi Santoso'));
  assert.ok(decoded.includes('Kendaraan: Toyota Innova Reborn'));
  assert.ok(decoded.includes('Tanggal mulai: 2026-12-20'));
  assert.ok(decoded.includes('Tanggal selesai: 2026-12-22'));
  assert.ok(decoded.includes('Durasi: 2 Hari'));
  assert.ok(decoded.includes('Lokasi penjemputan: Stasiun Malang Kota Baru'));
  assert.ok(decoded.includes('Jenis layanan: Dengan Sopir'));
  assert.ok(decoded.includes('Catatan: Jemput pukul 08:00 WIB'));

  const rawMsg = buildWhatsAppBookingMessage({
    whatsappNumber: '6282343717712',
    customerName: 'Siti',
    vehicleName: 'Toyota Avanza',
    startDate: '2026-12-24',
    endDate: '2026-12-25',
    durationDays: 1,
    pickupLocation: 'Malang Kota',
    serviceType: 'lepas_kunci',
  });
  assert.ok(rawMsg.includes('Jenis layanan: Lepas Kunci'));
});

test('slugifyVehicle creates clean SEO slugs', () => {
  assert.equal(slugifyVehicle('Toyota Innova Reborn 2.4 V', 2), 'toyota-innova-reborn-24-v-2');
});
