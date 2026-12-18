import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FileUp,
  MapPin,
  MessageCircle,
  Navigation,
  Users,
  X,
} from 'lucide-react';
import type { SiteSettings, VehicleItem } from '../types/rental';
import {
  ApiRequestError,
  submitBookingToServer,
  type AuthUser,
  type SavedBookingItem,
} from '../services/apiClient';
import {
  calculateBookingCostSummary,
  calculateRentalDays,
  formatRupiah,
  formatVehicleRateLabel,
  getTomorrowIso,
} from '../utils/bookingLogic';

interface BookingModalProps {
  isOpen: boolean;
  vehicles: VehicleItem[];
  settings: SiteSettings;
  authUser: AuthUser | null;
  initialVehicle: VehicleItem | null;
  initialStartDate: string;
  initialEndDate: string;
  onClose: () => void;
  onBookingSaved?: (booking: SavedBookingItem) => void;
  onOpenAuth?: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  vehicles,
  authUser,
  initialVehicle,
  initialStartDate,
  onClose,
  onBookingSaved,
  onOpenAuth,
}) => {
  const [vehicleId, setVehicleId] = useState<number>(
    initialVehicle?.id || vehicles[0]?.id || 1,
  );
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [startDate, setStartDate] = useState(initialStartDate || getTomorrowIso());
  const [endDate, setEndDate] = useState(initialStartDate || getTomorrowIso());
  const [pickupTime, setPickupTime] = useState('08:00');
  const [passengerCount, setPassengerCount] = useState('4');
  const [tripDestination, setTripDestination] = useState('Malang Kota & Batu');
  const [notes, setNotes] = useState('');

  // Pickup location state
  const [pickupRegion, setPickupRegion] = useState<'Malang Kota' | 'Kota Batu' | 'Lainnya'>('Malang Kota');
  const [pickupAddress, setPickupAddress] = useState('Stasiun Malang Kota Baru / Hotel di Malang');
  const [pickupLat, setPickupLat] = useState<number>(-7.9773);
  const [pickupLng, setPickupLng] = useState<number>(112.6368);
  const [pickupPhotoName, setPickupPhotoName] = useState<string>('');

  // Dropoff location state
  const [dropoffRegion, setDropoffRegion] = useState<'Malang Kota' | 'Kota Batu' | 'Lainnya'>('Malang Kota');
  const [dropoffAddress, setDropoffAddress] = useState('Alamat pengantaran akhir / Bandara / Hotel');
  const [dropoffLat, setDropoffLat] = useState<number>(-7.9797);
  const [dropoffLng, setDropoffLng] = useState<number>(112.6304);
  const [dropoffPhotoName, setDropoffPhotoName] = useState<string>('');

  const [activeMapTarget, setActiveMapTarget] = useState<'pickup' | 'dropoff' | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedWaUrl, setGeneratedWaUrl] = useState<string | null>(null);
  const [savedBookingCode, setSavedBookingCode] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setVehicleId(initialVehicle?.id || vehicles[0]?.id || 1);
      setStartDate(initialStartDate || getTomorrowIso());
      setEndDate(initialStartDate || getTomorrowIso());
      if (authUser) {
        setCustomerName((prev) => prev || authUser.fullName);
        setCustomerPhone((prev) => prev || authUser.phone);
      }
      setError(null);
      setGeneratedWaUrl(null);
      setSavedBookingCode(null);
    }
  }, [isOpen, initialVehicle, vehicles, initialStartDate, authUser]);

  const selectedVehicle = vehicles.find((v) => v.id === vehicleId) || vehicles[0];

  const dayValidation = calculateRentalDays(startDate, endDate);
  const rentalDays = dayValidation.valid ? dayValidation.days : 1;

  const costSummary = calculateBookingCostSummary({
    priceMode: selectedVehicle.pricing.priceMode,
    dailyRate: selectedVehicle.pricing.dailyRate,
    durationDays: rentalDays,
    pickupRegion,
    dropoffRegion,
  });
  const { locationFeeInfo } = costSummary;

  // Leaflet map initialization inside modal when map target is active
  useEffect(() => {
    if (!activeMapTarget || !mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const initialLat = activeMapTarget === 'pickup' ? pickupLat : dropoffLat;
    const initialLng = activeMapTarget === 'pickup' ? pickupLng : dropoffLng;

    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 14,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const marker = L.marker([initialLat, initialLng], { draggable: true }).addTo(map);
    markerRef.current = marker;

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      if (activeMapTarget === 'pickup') {
        setPickupLat(pos.lat);
        setPickupLng(pos.lng);
      } else {
        setDropoffLat(pos.lat);
        setDropoffLng(pos.lng);
      }
    });

    map.on('click', (e) => {
      marker.setLatLng(e.latlng);
      if (activeMapTarget === 'pickup') {
        setPickupLat(e.latlng.lat);
        setPickupLng(e.latlng.lng);
      } else {
        setDropoffLat(e.latlng.lat);
        setDropoffLng(e.latlng.lng);
      }
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [activeMapTarget]);

  if (!isOpen) return null;

  const handleOpenMap = (target: 'pickup' | 'dropoff') => {
    setActiveMapTarget(target);
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation tidak didukung oleh browser Anda.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        if (activeMapTarget === 'pickup') {
          setPickupLat(lat);
          setPickupLng(lng);
          if (markerRef.current && mapInstanceRef.current) {
            markerRef.current.setLatLng([lat, lng]);
            mapInstanceRef.current.setView([lat, lng], 15);
          }
        } else if (activeMapTarget === 'dropoff') {
          setDropoffLat(lat);
          setDropoffLng(lng);
          if (markerRef.current && mapInstanceRef.current) {
            markerRef.current.setLatLng([lat, lng]);
            mapInstanceRef.current.setView([lat, lng], 15);
          }
        }
      },
      () => {
        alert('Gagal mendeteksi lokasi GPS Anda. Pastikan izin lokasi aktif.');
      },
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (dayValidation.valid === false) {
      setError(dayValidation.error);
      return;
    }
    if (customerName.trim().length < 2) {
      setError('Nama lengkap wajib diisi dengan benar.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 9) {
      setError('Nomor WhatsApp aktif wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitBookingToServer({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        vehicleId: selectedVehicle.id,
        startDate,
        pickupTime,
        durationDays: rentalDays,
        passengerCount: Number(passengerCount) || 4,
        tripDestination: tripDestination.trim() || 'Malang & Sekitarnya',
        pickupRegion,
        pickupAddress: pickupAddress.trim(),
        pickupLat,
        pickupLng,
        pickupPhotoName,
        dropoffRegion,
        dropoffAddress: dropoffAddress.trim(),
        dropoffLat,
        dropoffLng,
        dropoffPhotoName,
        notes: notes.trim(),
      });

      setSavedBookingCode(res.booking.bookingCode);
      setGeneratedWaUrl(res.whatsappUrl);
      onBookingSaved?.(res.booking);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError('Gagal menyimpan pesanan. Silakan periksa kembali data Anda.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[94vh] overflow-y-auto shadow-2xl border border-slate-200">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between gap-4 z-20">
          <div>
            <p className="text-xs font-bold text-[#008B72]">Formulir Booking Langsung WhatsApp</p>
            <h2 id="booking-modal-title" className="text-lg sm:text-xl font-extrabold text-[#20252B]">
              Sahabat Holiday · Sewa Mobil Dengan Sopir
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
          {generatedWaUrl ? (
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 bg-[#008B72]/10 text-[#008B72] rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                {savedBookingCode && (
                  <p className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold font-mono-num text-[#008B72]">
                    Kode Booking Tersimpan: {savedBookingCode}
                  </p>
                )}
                <h3 className="text-xl font-extrabold text-[#20252B]">
                  Booking Tersimpan & Pesanan WhatsApp Siap Dikirim!
                </h3>
                <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                  Data pemesanan Anda telah tersimpan aman di sistem kami dan format konfirmasi WhatsApp sudah disusun otomatis. Silakan klik tombol di bawah untuk melanjutkan ke WhatsApp resmi Sahabat Holiday.
                </p>
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 text-left">
                  <strong>Catatan Lampiran Foto:</strong> Karena tautan WhatsApp tidak dapat menyertakan file foto secara otomatis, silakan kirimkan foto lokasi jemput/drop-off Anda secara terpisah di dalam chat WhatsApp setelah terbuka.
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <a
                  href={generatedWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[50px] px-6 py-3.5 rounded-xl bg-[#008B72] hover:bg-[#00735E] text-white font-bold text-base inline-flex items-center justify-center gap-2 transition-colors shadow-md"
                >
                  <MessageCircle className="w-6 h-6" />
                  <span>Kirim Pesan ke WhatsApp (0823-4371-7712)</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[50px] px-6 py-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 font-semibold text-sm text-[#20252B]"
                >
                  Selesai
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Account link banner */}
              <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                {authUser ? (
                  <span>
                    Masuk sebagai <strong className="text-[#20252B]">{authUser.fullName}</strong>{' '}
                    — booking ini akan tersimpan ke riwayat akun Anda.
                  </span>
                ) : (
                  <>
                    <span>Masuk atau daftar akun agar riwayat booking tersimpan di profil Anda.</span>
                    {onOpenAuth && (
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="font-bold text-[#008B72] hover:underline cursor-pointer"
                      >
                        Masuk / Daftar
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* 1 & 2. Customer Identity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cust-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    1. Nama Pelanggan <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    required
                    placeholder="Contoh: Budi Santoso"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cust-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    2. Nomor WhatsApp Aktif <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    required
                    placeholder="Contoh: 081234567890"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              {/* 3. Vehicle Selection */}
              <div>
                <label htmlFor="select-vehicle" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  3. Pilihan Kendaraan (Wajib dengan sopir) <span className="text-red-500">*</span>
                </label>
                <select
                  id="select-vehicle"
                  value={vehicleId}
                  onChange={(e) => setVehicleId(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-[#20252B]"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.passengerCapacity} Kursi) — {formatVehicleRateLabel(v.pricing)}
                    </option>
                  ))}
                </select>
              </div>

              {/* 4, 5, 6 & 7. Date, Time, Duration, Passengers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="date-start" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    4. Tanggal Penjemputan <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="date-start"
                    type="date"
                    required
                    min={getTomorrowIso()}
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setEndDate(e.target.value);
                    }}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="time-pickup" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    5. Jam Penjemputan <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="time-pickup"
                    type="time"
                    required
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="duration-days" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    6. Durasi Rental (Hari) <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="duration-days"
                    value={rentalDays}
                    onChange={(e) => {
                      const days = Number(e.target.value);
                      const startObj = new Date(startDate || getTomorrowIso());
                      startObj.setDate(startObj.getDate() + days - 1);
                      setEndDate(startObj.toISOString().slice(0, 10));
                    }}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm tabular-nums"
                  >
                    {[1, 2, 3, 4, 5, 7, 10, 14, 30].map((d) => (
                      <option key={d} value={d}>
                        {d} Hari
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="passenger-count" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    7. Jumlah Penumpang <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="passenger-count"
                    type="number"
                    min="1"
                    max={selectedVehicle.passengerCapacity}
                    required
                    value={passengerCount}
                    onChange={(e) => setPassengerCount(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              {/* 8. Trip Destination */}
              <div>
                <label htmlFor="trip-dest" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  8. Tujuan Perjalanan <span className="text-red-500">*</span>
                </label>
                <input
                  id="trip-dest"
                  type="text"
                  required
                  placeholder="Contoh: Wisata Gunung Bromo / City Tour Batu / Malang Kota"
                  value={tripDestination}
                  onChange={(e) => setTripDestination(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              {/* Pickup & Dropoff Section (9 to 16) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
                {/* Pickup details */}
                <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h4 className="text-sm font-bold text-[#20252B] flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#008B72]" />
                    <span>9, 10, 11 & 12. Penjemputan (Pickup)</span>
                  </h4>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">9. Wilayah Penjemputan</label>
                    <select
                      value={pickupRegion}
                      onChange={(e) => setPickupRegion(e.target.value as any)}
                      className="w-full min-h-[40px] px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                    >
                      <option value="Malang Kota">Malang Kota (Rp 0 / Bebas Biaya)</option>
                      <option value="Kota Batu">Kota Batu (+Rp 250.000)</option>
                      <option value="Lainnya">Lainnya (Konfirmasi via WhatsApp)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">10. Alamat Penjemputan</label>
                    <input
                      type="text"
                      required
                      value={pickupAddress}
                      onChange={(e) => setPickupAddress(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-lg border border-slate-200 text-xs bg-white"
                      placeholder="Nama Hotel / Stasiun / Bandara / Jalan"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500 font-mono-num">
                      11. GPS: {pickupLat.toFixed(4)}, {pickupLng.toFixed(4)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenMap('pickup')}
                      className="px-3 py-1.5 rounded-lg bg-[#008B72] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>Pilih di Peta</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      12. Lampiran Foto Lokasi Jemput (Opsional)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        id="pickup-photo-input"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setPickupPhotoName(e.target.files[0].name);
                          }
                        }}
                      />
                      <label
                        htmlFor="pickup-photo-input"
                        className="flex-1 min-h-[36px] px-3 rounded-lg border border-dashed border-slate-300 hover:bg-white text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FileUp className="w-3.5 h-3.5 text-[#008B72]" />
                        <span>{pickupPhotoName ? `Foto: ${pickupPhotoName}` : 'Upload Foto Lokasi Jemput'}</span>
                      </label>
                      {pickupPhotoName && (
                        <button
                          type="button"
                          onClick={() => setPickupPhotoName('')}
                          className="text-xs text-red-600 font-semibold px-2"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Dropoff details */}
                <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h4 className="text-sm font-bold text-[#20252B] flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#FFA500]" />
                    <span>13, 14, 15 & 16. Pengantaran (Drop-off)</span>
                  </h4>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">13. Wilayah Pengantaran</label>
                    <select
                      value={dropoffRegion}
                      onChange={(e) => setDropoffRegion(e.target.value as any)}
                      className="w-full min-h-[40px] px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                    >
                      <option value="Malang Kota">Malang Kota (Rp 0 / Bebas Biaya)</option>
                      <option value="Kota Batu">Kota Batu (+Rp 250.000)</option>
                      <option value="Lainnya">Lainnya (Konfirmasi via WhatsApp)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">14. Alamat Pengantaran</label>
                    <input
                      type="text"
                      required
                      value={dropoffAddress}
                      onChange={(e) => setDropoffAddress(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-lg border border-slate-200 text-xs bg-white"
                      placeholder="Alamat / Hotel / Bandara tujuan akhir"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500 font-mono-num">
                      15. GPS: {dropoffLat.toFixed(4)}, {dropoffLng.toFixed(4)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenMap('dropoff')}
                      className="px-3 py-1.5 rounded-lg bg-[#FFA500] hover:bg-[#E69500] text-[#20252B] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>Pilih di Peta</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      16. Lampiran Foto Lokasi Drop-off (Opsional)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        id="dropoff-photo-input"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setDropoffPhotoName(e.target.files[0].name);
                          }
                        }}
                      />
                      <label
                        htmlFor="dropoff-photo-input"
                        className="flex-1 min-h-[36px] px-3 rounded-lg border border-dashed border-slate-300 hover:bg-white text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FileUp className="w-3.5 h-3.5 text-[#FFA500]" />
                        <span>{dropoffPhotoName ? `Foto: ${dropoffPhotoName}` : 'Upload Foto Lokasi Drop-off'}</span>
                      </label>
                      {dropoffPhotoName && (
                        <button
                          type="button"
                          onClick={() => setDropoffPhotoName('')}
                          className="text-xs text-red-600 font-semibold px-2"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Leaflet Map Modal / Drawer inside booking */}
              {activeMapTarget && (
                <div className="border border-slate-300 rounded-2xl p-3 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#20252B]">
                      Tentukan Titik GPS {activeMapTarget === 'pickup' ? 'Penjemputan (Pickup)' : 'Pengantaran (Drop-off)'} (Geser marker atau klik peta)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleUseCurrentLocation}
                        className="px-2.5 py-1 rounded bg-slate-200 hover:bg-slate-300 text-[11px] font-semibold text-[#20252B]"
                      >
                        Gunakan GPS Saya
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveMapTarget(null)}
                        className="px-2.5 py-1 rounded bg-[#008B72] text-white text-[11px] font-bold"
                      >
                        Simpan Titik
                      </button>
                    </div>
                  </div>
                  <div ref={mapContainerRef} className="w-full h-64 rounded-xl z-10 border border-slate-300" />
                </div>
              )}

              {/* 17. Additional Notes */}
              <div>
                <label htmlFor="booking-notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  17. Catatan Tambahan (Opsional)
                </label>
                <textarea
                  id="booking-notes"
                  rows={2}
                  placeholder="Permintaan khusus kursi anak, rute singgah kuliner, atau nomor penerbangan..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              {/* Cost Summary Breakdown Box */}
              <div className="rounded-xl border border-emerald-200 bg-[#F6FBF9] p-4 space-y-2">
                <p className="text-xs font-bold text-[#008B72] uppercase tracking-wider">
                  Rincian Estimasi Biaya Rental (Dengan Sopir)
                </p>
                <div className="space-y-1 text-sm text-slate-700">
                  <div className="flex justify-between gap-3">
                    <span>
                      {costSummary.isCallMe
                        ? `Sewa ${selectedVehicle.name} (${rentalDays} Hari)`
                        : `Estimasi Sewa ${selectedVehicle.name} (${rentalDays} Hari × Mulai ${formatRupiah(selectedVehicle.pricing.dailyRate)})`}
                    </span>
                    <span className="font-semibold font-mono-num shrink-0">
                      {costSummary.baseLabel}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span>Biaya Wilayah ({locationFeeInfo.description})</span>
                    <span className="font-semibold font-mono-num shrink-0">
                      {costSummary.locationFeeLabel}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-emerald-200 flex justify-between gap-3 text-base font-extrabold text-[#20252B]">
                    <span>Total Estimasi Biaya</span>
                    <span className="text-[#008B72] font-mono-num text-right">
                      {costSummary.totalLabel}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 italic">
                  {costSummary.isCallMe
                    ? '*Tarif Toyota Hiace & Isuzu Elf Long menyesuaikan rute serta durasi (Call Me). Konfirmasi penawaran akhir melalui WhatsApp.'
                    : '*Estimasi harga mulai belum termasuk BBM, tol, dan parkir. Harga akhir dan ketersediaan dikonfirmasi via WhatsApp.'}
                </p>
              </div>

              {error && (
                <p role="alert" className="text-sm font-semibold text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[50px] px-6 py-3.5 rounded-xl bg-[#FFA500] hover:bg-[#E69500] disabled:bg-slate-300 text-[#20252B] font-extrabold text-base transition-colors shadow-md cursor-pointer disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                <span>
                  {submitting
                    ? 'Menyimpan Booking...'
                    : 'Simpan Booking & Lanjut ke WhatsApp (6282343717712)'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
