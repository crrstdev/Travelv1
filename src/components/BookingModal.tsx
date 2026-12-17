import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  MessageCircle,
  X,
} from 'lucide-react';
import {
  buildWhatsAppBookingUrl,
  calculateEstimatedPrice,
  calculateRentalDays,
  doDateRangesOverlap,
  formatRupiah,
  type ServiceType,
} from '../utils/bookingLogic';

import type { SiteSettings, VehicleItem } from '../types/rental';

interface BookingModalProps {
  isOpen: boolean;
  vehicles: VehicleItem[];
  settings: SiteSettings;
  initialVehicle: VehicleItem | null;
  initialServiceType: ServiceType;
  initialStartDate: string;
  initialEndDate: string;
  initialPickupLocation: string;
  onClose: () => void;
}

interface CreatedBookingResponse {
  booking: {
    id: number;
    bookingCode: string;
    vehicleName: string;
    durationDays: number;
    estimatedTotal: number | null;
    status: string;
  };
  whatsappUrl: string;
  message: string;
}

function getTomorrowIso(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().slice(0, 10);
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  vehicles,
  settings,
  initialVehicle,
  initialServiceType,
  initialStartDate,
  initialEndDate,
  initialPickupLocation,
  onClose,
}) => {
  const [vehicleId, setVehicleId] = useState<number>(
    initialVehicle?.id || vehicles[0]?.id || 0,
  );
  const [serviceType, setServiceType] = useState<ServiceType>(initialServiceType);
  const [startDate, setStartDate] = useState(initialStartDate || getTomorrowIso());
  const [endDate, setEndDate] = useState(initialEndDate || getTomorrowIso());
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [pickupLocation, setPickupLocation] = useState(
    initialPickupLocation || 'Malang Kota',
  );
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreatedBookingResponse | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setVehicleId((prev) => initialVehicle?.id || prev || vehicles[0]?.id || 0);
  }, [isOpen, initialVehicle?.id, vehicles]);

  useEffect(() => {
    if (isOpen) {
      setVehicleId(initialVehicle?.id || vehicles[0]?.id || 0);
      setServiceType(initialServiceType);
      setStartDate(initialStartDate || getTomorrowIso());
      setEndDate(initialEndDate || getTomorrowIso());
      setPickupLocation(initialPickupLocation || 'Malang Kota');
      setError(null);
      setResult(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialVehicle?.id, initialServiceType, initialStartDate, initialEndDate, initialPickupLocation]);

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === vehicleId) || null,
    [vehicles, vehicleId],
  );

  const dayValidation = useMemo(
    () => calculateRentalDays(startDate, endDate),
    [startDate, endDate],
  );

  const hasOverlapConflict = useMemo(() => {
    if (!selectedVehicle || !dayValidation.valid) return false;
    return selectedVehicle.bookedRanges.some((r) =>
      doDateRangesOverlap(startDate, endDate, r.startDate, r.endDate),
    );
  }, [selectedVehicle, dayValidation.valid, startDate, endDate]);

  const estimate = useMemo(() => {
    if (!selectedVehicle || !dayValidation.valid) {
      return { unitPrice: null, totalPrice: null, priceConfigured: false };
    }
    return calculateEstimatedPrice({
      days: dayValidation.days,
      serviceType,
      basePrice: selectedVehicle.pricing.basePrice,
      withDriverPrice: selectedVehicle.pricing.withDriverPrice,
      selfDrivePrice: selectedVehicle.pricing.selfDrivePrice,
    });
  }, [selectedVehicle, dayValidation, serviceType]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedVehicle) {
      setError('Silakan pilih unit kendaraan terlebih dahulu.');
      return;
    }
    if (dayValidation.valid === false) {
      setError(dayValidation.error);
      return;
    }
    if (hasOverlapConflict) {
      setError(
        'Tanggal yang dipilih bertabrakan dengan jadwal booking terkonfirmasi pada unit ini.',
      );
      return;
    }
    if (customerName.trim().length < 2) {
      setError('Nama lengkap wajib diisi.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 9) {
      setError('Nomor WhatsApp aktif wajib diisi dengan benar.');
      return;
    }

    setSubmitting(true);
    const compactDate = startDate.replace(/-/g, '').slice(2);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const bookingCode = `SH-${compactDate}-${randomSuffix}`;
    const whatsappUrl = buildWhatsAppBookingUrl({
      whatsappNumber: settings.whatsapp_number || '6282343717712',
      customerName: customerName.trim(),
      vehicleName: selectedVehicle.name,
      startDate,
      endDate,
      durationDays: dayValidation.days,
      pickupLocation: pickupLocation.trim() || 'Malang Kota',
      serviceType,
      estimatedTotal: estimate.totalPrice,
      bookingCode,
      notes: notes.trim(),
    });

    setResult({
      booking: {
        id: Date.now(),
        bookingCode,
        vehicleName: selectedVehicle.name,
        durationDays: dayValidation.days,
        estimatedTotal: estimate.totalPrice,
        status: 'pending',
      },
      whatsappUrl,
      message: 'Permintaan booking siap dikirim ke WhatsApp resmi Sahabat Holiday.',
    });
    setSubmitting(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between gap-4 z-10">
          <div>
            <p className="text-xs font-semibold text-[#008B72]">Formulir Booking Sahabat Holiday</p>
            <h2 id="booking-modal-title" className="text-lg sm:text-xl font-extrabold text-[#20252B]">
              Pemesanan Kendaraan Malang Kota
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form booking"
            className="w-10 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-[#20252B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {result ? (
            <div className="space-y-6">
              <div className="border border-[#008B72]/30 bg-[#008B72]/5 rounded-2xl p-5 space-y-3">
                <div className="flex items-start gap-3">
                  <Clock3 className="w-6 h-6 text-[#008B72] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-base font-extrabold text-[#20252B]">
                      Permintaan Booking Tercatat ({result.booking.bookingCode})
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      Status saat ini: <strong>Menunggu Konfirmasi Admin</strong>. Booking belum
                      dianggap berhasil hanya dari membuka WhatsApp — tim admin kami akan
                      memeriksa jadwal unit dan mengonfirmasi pesanan Anda.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#008B72]/15 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 block">Kendaraan</span>
                    <span className="font-bold text-[#20252B]">{result.booking.vehicleName}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Durasi & Estimasi</span>
                    <span className="font-bold text-[#20252B] font-mono-num">
                      {result.booking.durationDays} Hari ·{' '}
                      {formatRupiah(result.booking.estimatedTotal)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={result.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#008B72] hover:bg-[#00735E] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Kirim Pesan Booking ke WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-[#20252B] cursor-pointer"
                >
                  Selesai
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Vehicle & Service */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-vehicle"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Pilih Kendaraan
                  </label>
                  <select
                    id="booking-vehicle"
                    value={vehicleId}
                    onChange={(e) => setVehicleId(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm text-[#20252B]"
                  >
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.passengerCapacity} Kursi)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="booking-service"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Jenis Layanan
                  </label>
                  <select
                    id="booking-service"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value as ServiceType)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm text-[#20252B]"
                  >
                    <option value="dengan_sopir">Dengan Sopir</option>
                    <option value="lepas_kunci">Lepas Kunci</option>
                  </select>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-start"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Tanggal Mulai
                  </label>
                  <input
                    id="booking-start"
                    type="date"
                    required
                    min={getTomorrowIso()}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="booking-end"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Tanggal Selesai
                  </label>
                  <input
                    id="booking-end"
                    type="date"
                    required
                    min={startDate || getTomorrowIso()}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              {/* Live Price & Availability Box */}
              <div
                className={`rounded-xl border p-4 space-y-1.5 ${
                  dayValidation.valid === false || hasOverlapConflict
                    ? 'border-red-200 bg-red-50'
                    : 'border-slate-200 bg-[#F8FAFB]'
                }`}
              >
                {dayValidation.valid === false ? (
                  <p className="text-xs font-semibold text-red-600 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{dayValidation.error}</span>
                  </p>
                ) : hasOverlapConflict ? (
                  <p className="text-xs font-semibold text-red-600 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>
                      Unit ini sudah memiliki jadwal terkonfirmasi pada rentang tanggal tersebut.
                    </span>
                  </p>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#008B72]" />
                        <span>Jadwal Tersedia · Durasi {dayValidation.days} Hari</span>
                      </p>
                      <p className="text-sm font-bold text-[#20252B] mt-0.5">
                        Estimasi Total Biaya
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-[#008B72] font-mono-num">
                        {estimate.priceConfigured
                          ? formatRupiah(estimate.totalPrice)
                          : 'Konfirmasi via Admin'}
                      </p>
                      {estimate.priceConfigured && (
                        <p className="text-xs text-slate-500 font-mono-num">
                          {formatRupiah(estimate.unitPrice)} × {dayValidation.days} hari
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Customer Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    required
                    placeholder="Contoh: Budi Santoso"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Nomor WhatsApp Aktif
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    required
                    placeholder="Contoh: 081234567890"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-pickup"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Lokasi Penjemputan
                  </label>
                  <input
                    id="booking-pickup"
                    type="text"
                    required
                    placeholder="Stasiun Kota Baru / Hotel / Alamat"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="booking-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Email (Opsional)
                  </label>
                  <input
                    id="booking-email"
                    type="email"
                    placeholder="nama@email.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Catatan Tambahan (Opsional)
                </label>
                <textarea
                  id="booking-notes"
                  rows={2}
                  placeholder="Jam penjemputan, rute wisata Batu/Bromo, atau permintaan khusus..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm font-semibold text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || dayValidation.valid === false || hasOverlapConflict}
                className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#FFA500] hover:bg-[#E69500] disabled:opacity-50 text-[#20252B] font-bold text-sm transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Menyiapkan Pesan Booking...'
                  : 'Buat Format Booking & Lanjut ke WhatsApp'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
