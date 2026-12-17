import React, { useState } from 'react';
import { Calendar, CheckCircle2, Fuel, Settings2, Users, X } from 'lucide-react';
import type { VehicleItem } from '../types/rental';
import { formatRupiah, type ServiceType } from '../utils/bookingLogic';

interface VehicleDetailModalProps {
  vehicle: VehicleItem | null;
  onClose: () => void;
  onProceedBooking: (vehicle: VehicleItem, serviceType: ServiceType) => void;
}

export const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({
  vehicle,
  onClose,
  onProceedBooking,
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [serviceType, setServiceType] = useState<ServiceType>('dengan_sopir');

  if (!vehicle) return null;

  const galleryImages =
    vehicle.gallery.length > 0
      ? vehicle.gallery.map((g) => g.imageUrl)
      : [vehicle.mainImage];
  const activeImage = galleryImages[selectedImageIndex] || vehicle.mainImage;

  const withDriverRate = vehicle.pricing.withDriverPrice ?? vehicle.pricing.basePrice;
  const selfDriveRate = vehicle.pricing.selfDrivePrice ?? vehicle.pricing.basePrice;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-detail-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between gap-4 z-10">
          <div>
            <p className="text-xs font-semibold text-[#008B72]">{vehicle.category}</p>
            <h2 id="vehicle-detail-title" className="text-xl font-extrabold text-[#20252B]">
              {vehicle.name} ({vehicle.vehicleCode})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail armada"
            className="w-10 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-[#20252B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Gallery Column */}
          <div className="lg:col-span-6 space-y-3">
            <div className="bg-[#F6F8F9] rounded-2xl p-4 flex items-center justify-center">
              <img
                src={activeImage}
                alt={vehicle.name}
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-contain"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`w-20 h-16 rounded-xl border overflow-hidden bg-[#F6F8F9] shrink-0 cursor-pointer ${
                      idx === selectedImageIndex
                        ? 'border-[#008B72] ring-2 ring-[#008B72]/30'
                        : 'border-slate-200'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${vehicle.name} ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Upcoming confirmed schedule notice */}
            {vehicle.bookedRanges.length > 0 && (
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2">
                <p className="text-xs font-bold text-[#20252B] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#FFA500]" />
                  <span>Tanggal Terjadwal (Terkonfirmasi)</span>
                </p>
                <div className="flex flex-wrap gap-2 text-xs font-mono-num text-slate-600">
                  {vehicle.bookedRanges.map((r, i) => (
                    <span key={i} className="bg-white border border-slate-200 px-2.5 py-1 rounded-lg">
                      {r.startDate} s/d {r.endDate}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Info & Specs Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="grid grid-cols-3 gap-3">
              <div className="border border-slate-200 rounded-xl p-3 text-center">
                <Users className="w-4 h-4 text-[#008B72] mx-auto mb-1" />
                <p className="text-xs text-slate-500">Kapasitas</p>
                <p className="text-sm font-bold text-[#20252B] tabular-nums">
                  {vehicle.passengerCapacity} Kursi
                </p>
              </div>
              <div className="border border-slate-200 rounded-xl p-3 text-center">
                <Settings2 className="w-4 h-4 text-[#008B72] mx-auto mb-1" />
                <p className="text-xs text-slate-500">Transmisi</p>
                <p className="text-sm font-bold text-[#20252B]">{vehicle.transmission}</p>
              </div>
              <div className="border border-slate-200 rounded-xl p-3 text-center">
                <Fuel className="w-4 h-4 text-[#008B72] mx-auto mb-1" />
                <p className="text-xs text-slate-500">Tahun</p>
                <p className="text-sm font-bold text-[#20252B] tabular-nums">{vehicle.year}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#20252B]">Deskripsi Kendaraan</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{vehicle.description}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#20252B]">Fasilitas Tersedia</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {vehicle.facilities.map((fac) => (
                  <li key={fac} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#008B72] shrink-0" />
                    <span>{fac}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Admin Managed Pricing Box */}
            <div className="border border-slate-200 rounded-2xl p-4 space-y-3 bg-[#F8FAFB]">
              <p className="text-xs font-bold text-slate-500">Pilihan Tarif Harian Resmi</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setServiceType('dengan_sopir')}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    serviceType === 'dengan_sopir'
                      ? 'border-[#008B72] bg-white shadow-xs'
                      : 'border-slate-200 bg-white/70'
                  }`}
                >
                  <p className="text-xs text-slate-500">Dengan Sopir</p>
                  <p className="text-base font-extrabold text-[#20252B] font-mono-num">
                    {formatRupiah(withDriverRate)}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setServiceType('lepas_kunci')}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    serviceType === 'lepas_kunci'
                      ? 'border-[#008B72] bg-white shadow-xs'
                      : 'border-slate-200 bg-white/70'
                  }`}
                >
                  <p className="text-xs text-slate-500">Lepas Kunci</p>
                  <p className="text-base font-extrabold text-[#20252B] font-mono-num">
                    {formatRupiah(selfDriveRate)}
                  </p>
                </button>
              </div>
              {vehicle.pricing.priceNotes && (
                <p className="text-xs text-slate-500">{vehicle.pricing.priceNotes}</p>
              )}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onProceedBooking(vehicle, serviceType)}
                className="flex-1 min-h-[46px] px-5 py-3 rounded-xl bg-[#FFA500] hover:bg-[#E69500] text-[#20252B] font-bold text-sm transition-colors cursor-pointer"
              >
                Lanjut Booking Sekarang
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
