import React, { useMemo, useState } from 'react';
import {
  CalendarCheck2,
  Car,
  ChevronLeft,
  ChevronRight,
  Eye,
  Fuel,
  Settings2,
  Users,
} from 'lucide-react';
import type { VehicleItem } from '../types/rental';
import {
  doDateRangesOverlap,
  formatRupiah,
  type ServiceType,
  type VehicleCategory,
} from '../utils/bookingLogic';
import type { SearchFilterCriteria } from './TrustAndSearchSection';

interface FleetSectionProps {
  vehicles: VehicleItem[];
  loading: boolean;
  searchFilter: SearchFilterCriteria;
  onSelectCategory: (cat: 'ALL' | VehicleCategory) => void;
  onOpenDetail: (vehicle: VehicleItem) => void;
  onOpenBooking: (vehicle: VehicleItem, serviceType: ServiceType) => void;
}

const CATEGORIES: Array<'ALL' | VehicleCategory> = [
  'ALL',
  'Toyota Avanza',
  'Toyota Innova Reborn',
  'Toyota Hiace',
  'Isuzu Elf Long',
];

function getDisplayRate(vehicle: VehicleItem, serviceType: ServiceType): number | null {
  return serviceType === 'dengan_sopir'
    ? vehicle.pricing.withDriverPrice ?? vehicle.pricing.basePrice
    : vehicle.pricing.selfDrivePrice ?? vehicle.pricing.basePrice;
}

export const FleetSection: React.FC<FleetSectionProps> = ({
  vehicles,
  loading,
  searchFilter,
  onSelectCategory,
  onOpenDetail,
  onOpenBooking,
}) => {
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [serviceType, setServiceType] = useState<ServiceType>('dengan_sopir');

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      if (searchFilter.category !== 'ALL' && v.category !== searchFilter.category) {
        return false;
      }
      return true;
    });
  }, [vehicles, searchFilter.category]);

  const safeSpotlight =
    vehicles.length > 0 ? vehicles[spotlightIndex % vehicles.length] : null;

  const isVehicleAvailableForSearch = (v: VehicleItem): boolean => {
    if (v.availabilityStatus === 'maintenance') return false;
    if (searchFilter.startDate && searchFilter.endDate) {
      return !v.bookedRanges.some((r) =>
        doDateRangesOverlap(
          searchFilter.startDate,
          searchFilter.endDate,
          r.startDate,
          r.endDate,
        ),
      );
    }
    return v.availabilityStatus === 'available';
  };

  return (
    <section id="armada" className="bg-white">
      {/* Spotlight Diagonal Emerald & Orange Showcase matching reference */}
      {safeSpotlight && (
        <div
          className="relative overflow-hidden py-14 sm:py-20"
          style={{
            background: 'linear-gradient(122deg, #008B72 0%, #008B72 52%, #FFA500 52.1%, #FFA500 100%)',
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center text-white space-y-2 mb-8">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Pilih Armada Terbaik Anda
              </h2>
              <p className="text-sm sm:text-base font-medium text-white/90">
                {safeSpotlight.name} · {safeSpotlight.category} ({safeSpotlight.year})
              </p>
            </div>

            <div className="relative max-w-4xl mx-auto flex items-center justify-center gap-3 sm:gap-6">
              <button
                type="button"
                aria-label="Armada sebelumnya"
                onClick={() =>
                  setSpotlightIndex((prev) =>
                    vehicles.length > 0 ? (prev - 1 + vehicles.length) % vehicles.length : 0,
                  )
                }
                className="w-11 h-11 rounded-full bg-white/95 hover:bg-white text-[#20252B] flex items-center justify-center shadow-md shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="w-full max-w-xl bg-white/95 rounded-2xl p-4 sm:p-6 shadow-xl">
                <img
                  src={safeSpotlight.mainImage}
                  alt={safeSpotlight.name}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] max-h-64 object-contain mx-auto rounded-xl"
                />
              </div>

              <button
                type="button"
                aria-label="Armada berikutnya"
                onClick={() =>
                  setSpotlightIndex((prev) =>
                    vehicles.length > 0 ? (prev + 1) % vehicles.length : 0,
                  )
                }
                className="w-11 h-11 rounded-full bg-white/95 hover:bg-white text-[#20252B] flex items-center justify-center shadow-md shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Carousel Dots */}
            <div className="flex items-center justify-center gap-2 mt-6">
              {vehicles.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  aria-label={`Pilih ${v.name}`}
                  onClick={() => setSpotlightIndex(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === spotlightIndex % vehicles.length
                      ? 'w-7 bg-white'
                      : 'w-2.5 bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>

            {/* Key Specs Row */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-8 text-white">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Users className="w-4 h-4" aria-hidden="true" />
                <span className="tabular-nums">{safeSpotlight.passengerCapacity} Penumpang</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Settings2 className="w-4 h-4" aria-hidden="true" />
                <span>{safeSpotlight.transmission}</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Fuel className="w-4 h-4" aria-hidden="true" />
                <span className="tabular-nums">Tahun {safeSpotlight.year}</span>
              </div>
            </div>

            {/* Floating Action Bar matching reference bottom strip */}
            <div className="mt-7 max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-left">
                <p className="text-xs text-slate-500">
                  Tarif {serviceType === 'dengan_sopir' ? 'Dengan Sopir' : 'Lepas Kunci'}
                </p>
                <p className="text-lg sm:text-xl font-extrabold text-[#20252B] font-mono-num">
                  {formatRupiah(getDisplayRate(safeSpotlight, serviceType))}
                  {getDisplayRate(safeSpotlight, serviceType) ? (
                    <span className="text-xs font-normal text-slate-500"> / hari</span>
                  ) : null}
                </p>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-center">
                <button
                  type="button"
                  onClick={() => onOpenDetail(safeSpotlight)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-[#20252B] whitespace-nowrap cursor-pointer"
                >
                  Cek Detail
                </button>
                <button
                  type="button"
                  onClick={() => onOpenBooking(safeSpotlight, serviceType)}
                  className="px-5 py-2.5 rounded-xl bg-[#FFA500] hover:bg-[#E69500] text-sm font-bold text-[#20252B] whitespace-nowrap cursor-pointer"
                >
                  Booking Sekarang
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Fleet Catalog & Filter Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#20252B]">
              Daftar Armada Sahabat Holiday
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Pilih kategori kendaraan sesuai jumlah penumpang dan jenis layanan perjalanan Anda.
            </p>
          </div>

          {/* Service Type Switch */}
          <div
            role="group"
            aria-label="Pilih jenis layanan tarif"
            className="inline-flex items-center p-1 bg-slate-100 rounded-xl self-start"
          >
            <button
              type="button"
              onClick={() => setServiceType('dengan_sopir')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                serviceType === 'dengan_sopir'
                  ? 'bg-white text-[#008B72] shadow-xs'
                  : 'text-slate-600 hover:text-[#20252B]'
              }`}
            >
              Dengan Sopir
            </button>
            <button
              type="button"
              onClick={() => setServiceType('lepas_kunci')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                serviceType === 'lepas_kunci'
                  ? 'bg-white text-[#008B72] shadow-xs'
                  : 'text-slate-600 hover:text-[#20252B]'
              }`}
            >
              Lepas Kunci
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {CATEGORIES.map((cat) => {
            const active = searchFilter.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#008B72] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat === 'ALL' ? 'Semua Kategori' : cat}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="border border-slate-200 rounded-2xl p-4 animate-pulse space-y-4"
              >
                <div className="aspect-[4/3] bg-slate-100 rounded-xl" />
                <div className="h-4 bg-slate-100 rounded w-2/3" />
                <div className="h-4 bg-slate-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredVehicles.length === 0 ? (
          <div className="border border-slate-200 rounded-2xl p-10 text-center space-y-3">
            <Car className="w-10 h-10 text-slate-400 mx-auto" />
            <p className="text-base font-semibold text-[#20252B]">
              Belum ada armada pada kategori yang dipilih.
            </p>
            <button
              type="button"
              onClick={() => onSelectCategory('ALL')}
              className="px-4 py-2 rounded-lg bg-[#008B72] text-white text-sm font-semibold cursor-pointer"
            >
              Tampilkan Semua Armada
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredVehicles.map((vehicle) => {
              const rate = getDisplayRate(vehicle, serviceType);
              const available = isVehicleAvailableForSearch(vehicle);
              return (
                <article
                  key={vehicle.id}
                  data-testid="vehicle-card"
                  className="border border-slate-200 rounded-2xl bg-white overflow-hidden flex flex-col justify-between hover:border-[#008B72]/50 transition-colors"
                >
                  <div>
                    <div className="bg-[#F6F8F9] p-4 flex items-center justify-center">
                      <img
                        src={vehicle.mainImage}
                        alt={`${vehicle.name} Malang`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full aspect-[4/3] object-contain"
                      />
                    </div>

                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span>
                          {vehicle.year} · {vehicle.transmission} · {vehicle.passengerCapacity}{' '}
                          Kursi
                        </span>
                        <span
                          className={`font-semibold ${
                            available ? 'text-[#008B72]' : 'text-amber-700'
                          }`}
                        >
                          {available
                            ? 'Tersedia'
                            : vehicle.availabilityStatus === 'maintenance'
                              ? 'Perawatan'
                              : 'Terjadwal'}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-[#20252B]">{vehicle.name}</h3>

                      <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {vehicle.description}
                      </p>

                      <div className="pt-2 border-t border-slate-100">
                        <p className="text-xs text-slate-500">
                          {serviceType === 'dengan_sopir'
                            ? 'Tarif Dengan Sopir'
                            : 'Tarif Lepas Kunci'}
                        </p>
                        <p className="text-base font-extrabold text-[#20252B] font-mono-num">
                          {formatRupiah(rate)}
                          {rate ? (
                            <span className="text-xs font-normal text-slate-500"> / hari</span>
                          ) : null}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(vehicle)}
                      className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#20252B] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Detail</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenBooking(vehicle, serviceType)}
                      className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-[#FFA500] hover:bg-[#E69500] text-xs font-bold text-[#20252B] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CalendarCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Booking</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
