import React, { useState } from 'react';
import { Calendar, Car, MapPin, Search } from 'lucide-react';
import { calculateRentalDays, getTomorrowIso, type VehicleCategory } from '../utils/bookingLogic';

export interface SearchFilterCriteria {
  pickupLocation: string;
  startDate: string;
  endDate: string;
  category: 'ALL' | VehicleCategory;
}

interface TrustAndSearchSectionProps {
  initialFilter: SearchFilterCriteria;
  onApplySearch: (criteria: SearchFilterCriteria) => void;
}

const TRUST_MARKERS = [
  'Toyota Avanza',
  'Toyota Innova Reborn',
  'Toyota Hiace',
  'Isuzu Elf Long',
  'Bandara Abd. Saleh',
  'Stasiun Kota Baru',
];

const PICKUP_PRESETS = [
  'Malang Kota',
  'Stasiun Malang Kota Baru',
  'Bandara Abdulrachman Saleh',
  'Terminal Arjosari',
  'Hotel Area Malang & Batu',
];

export const TrustAndSearchSection: React.FC<TrustAndSearchSectionProps> = ({
  initialFilter,
  onApplySearch,
}) => {
  const [pickupLocation, setPickupLocation] = useState(initialFilter.pickupLocation);
  const [startDate, setStartDate] = useState(initialFilter.startDate);
  const [endDate, setEndDate] = useState(initialFilter.endDate);
  const [category, setCategory] = useState<'ALL' | VehicleCategory>(initialFilter.category);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (startDate && endDate) {
      const check = calculateRentalDays(startDate, endDate);
      if (check.valid === false) {
        setError(check.error);
        return;
      }
    }

    onApplySearch({
      pickupLocation,
      startDate,
      endDate,
      category,
    });
  };

  return (
    <section className="bg-white pt-10 pb-8 border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Brand Trust Strip */}
        <div className="text-center space-y-4">
          <p className="text-sm font-medium text-slate-500">
            Pilihan utama perjalanan keluarga, dinas perusahaan, dan wisata di Malang Raya
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-slate-400">
            {TRUST_MARKERS.map((label) => (
              <span
                key={label}
                className="text-sm sm:text-base font-bold tracking-tight text-slate-500/80"
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Floating Search Bar matching reference */}
        <form
          onSubmit={handleSubmit}
          aria-label="Form pencarian kendaraan"
          className="bg-white border border-slate-200 rounded-2xl shadow-lg shadow-slate-200/50 p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-3">
              <label
                htmlFor="search-pickup"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-[#008B72]" aria-hidden="true" />
                <span>Lokasi Penjemputan</span>
              </label>
              <select
                id="search-pickup"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-[#20252B] focus:outline-none focus:border-[#008B72]"
              >
                {PICKUP_PRESETS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="search-start"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-[#008B72]" aria-hidden="true" />
                <span>Tanggal Mulai</span>
              </label>
              <input
                id="search-start"
                type="date"
                min={getTomorrowIso()}
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setError(null);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-[#20252B] tabular-nums focus:outline-none focus:border-[#008B72]"
              />
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="search-end"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-[#008B72]" aria-hidden="true" />
                <span>Tanggal Selesai</span>
              </label>
              <input
                id="search-end"
                type="date"
                min={startDate || getTomorrowIso()}
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setError(null);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-[#20252B] tabular-nums focus:outline-none focus:border-[#008B72]"
              />
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="search-category"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5"
              >
                <Car className="w-3.5 h-3.5 text-[#008B72]" aria-hidden="true" />
                <span>Kategori</span>
              </label>
              <select
                id="search-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as 'ALL' | VehicleCategory)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-[#20252B] focus:outline-none focus:border-[#008B72]"
              >
                <option value="ALL">Semua Armada</option>
                <option value="Toyota Avanza">Toyota Avanza</option>
                <option value="Toyota Innova Reborn">Toyota Innova Reborn</option>
                <option value="Toyota Hiace">Toyota Hiace</option>
                <option value="Isuzu Elf Long">Isuzu Elf Long</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#FFA500] hover:bg-[#E69500] text-[#20252B] font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Cari Armada</span>
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-3 text-sm font-medium text-red-600">
              {error}
            </p>
          )}
        </form>
      </div>
    </section>
  );
};
