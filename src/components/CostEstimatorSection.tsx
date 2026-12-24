import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Info, MessageCircle, Minus, Plus, Trash2 } from 'lucide-react';
import { SITE_CONFIG } from '../data/fleetData';
import type { FleetVehicle, Locale, TripDirection, VehicleSlug } from '../types/rental';
import {
  DRIVER_FEE_PER_DAY,
  buildAppRoute,
  buildPricelistInquiryWhatsAppUrl,
  calculatePricelistEstimate,
  formatCompactRupiah,
  getBookableVehicles,
  getTripDirectionLabel,
} from '../utils/bookingLogic';
import {
  hasFullConsent,
  loadSessionConsent,
  saveSessionConsent,
  type BookingConsentState,
} from '../utils/consentStorage';
import { BookingConsentGate } from './BookingConsentGate';
import { LegalDocumentModal, type LegalDocKind } from './LegalDocumentModal';

interface CostEstimatorSectionProps {
  locale: Locale;
  vehicles: FleetVehicle[];
}

const ESTIMATOR_ORDER: VehicleSlug[] = [
  'avanza',
  'innova-reborn',
  'innova-zenix',
  'hiace-commuter',
  'hiace-premio',
  'hiace-premio-luxury',
];

export const CostEstimatorSection: React.FC<CostEstimatorSectionProps> = ({
  locale,
  vehicles,
}) => {
  const isId = locale === 'id';

  const availableVehicles = useMemo(() => {
    const bookable = getBookableVehicles(vehicles);
    const ordered = ESTIMATOR_ORDER.map((slug) =>
      bookable.find((v) => v.slug === slug),
    ).filter((v): v is FleetVehicle => Boolean(v));
    return ordered.length > 0 ? ordered : bookable;
  }, [vehicles]);

  const [selectedSlug, setSelectedSlug] = useState<VehicleSlug>(
    availableVehicles[0]?.slug || 'avanza',
  );
  const [pickupLocation, setPickupLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [additionalStops, setAdditionalStops] = useState<string[]>([]);
  const [newStopInput, setNewStopInput] = useState('');
  const [tripDirection, setTripDirection] = useState<TripDirection>('round_trip');
  const [rentalDays, setRentalDays] = useState(1);
  const [driverDays, setDriverDays] = useState(1);
  const [consent, setConsent] = useState<BookingConsentState>(() => loadSessionConsent());
  const [openLegalDoc, setOpenLegalDoc] = useState<LegalDocKind | null>(null);
  const allConsented = hasFullConsent(consent);

  const handleToggleTerms = (checked: boolean) => {
    setConsent((prev) => {
      const next: BookingConsentState = {
        ...prev,
        termsAccepted: checked,
        termsAcceptedAt: checked ? new Date().toISOString() : null,
      };
      saveSessionConsent(next);
      return next;
    });
  };

  const handleToggleMou = (checked: boolean) => {
    setConsent((prev) => {
      const next: BookingConsentState = {
        ...prev,
        mouAccepted: checked,
        mouAcceptedAt: checked ? new Date().toISOString() : null,
      };
      saveSessionConsent(next);
      return next;
    });
  };

  const handleToggleFuelTerms = (checked: boolean) => {
    setConsent((prev) => {
      const next: BookingConsentState = {
        ...prev,
        fuelTermsAccepted: checked,
        fuelTermsAcceptedAt: checked ? new Date().toISOString() : null,
      };
      saveSessionConsent(next);
      return next;
    });
  };

  const activeVehicle =
    availableVehicles.find((v) => v.slug === selectedSlug) || availableVehicles[0];

  const allStopsForEstimate = useMemo(() => {
    const cleaned = additionalStops.map((s) => s.trim()).filter(Boolean);
    const pendingStop = newStopInput.trim();
    return pendingStop ? [...cleaned, pendingStop] : cleaned;
  }, [additionalStops, newStopInput]);

  const estimate = calculatePricelistEstimate({
    dailyRate: activeVehicle.pricing.dailyRate,
    priceMode: activeVehicle.pricing.priceMode,
    rentalDays,
    driverDays,
    pickupLocation,
    destination,
    additionalStops: allStopsForEstimate,
    tripDirection,
    locale,
  });

  const handleRentalDaysChange = (nextVal: number) => {
    const clamped = Math.max(1, Math.min(30, Math.floor(nextVal || 1)));
    setRentalDays(clamped);
    setDriverDays(clamped);
  };

  const handleDriverDaysChange = (nextVal: number) => {
    const clamped = Math.max(1, Math.min(30, Math.floor(nextVal || 1)));
    setDriverDays(clamped);
  };

  const handleAddStop = () => {
    const trimmed = newStopInput.trim();
    if (!trimmed) return;
    setAdditionalStops((prev) => [...prev, trimmed]);
    setNewStopInput('');
  };

  const handleRemoveStop = (index: number) => {
    setAdditionalStops((prev) => prev.filter((_, idx) => idx !== index));
  };

  const waUrl = allConsented
    ? buildPricelistInquiryWhatsAppUrl(
        SITE_CONFIG.whatsappNumber,
        activeVehicle.name,
        locale,
        estimate.rentalDays,
        {
          bookingRefId: consent.bookingRefId,
          termsVersion: consent.termsVersion,
          mouVersion: consent.mouVersion,
        },
        {
          driverDays: estimate.driverDays,
          dailyRate: activeVehicle.pricing.dailyRate,
          priceMode: activeVehicle.pricing.priceMode,
          pickupLocation,
          destination,
          additionalDestinations: allStopsForEstimate,
          tripDirection,
        },
      )
    : null;

  const routeSummaryText = [
    pickupLocation.trim() || (isId ? 'Titik jemput belum diisi' : 'Pickup not specified'),
    destination.trim() || (isId ? 'Tujuan belum diisi' : 'Destination not specified'),
    ...allStopsForEstimate,
  ].join(' → ');

  return (
    <section
      id="cost-estimator"
      aria-labelledby="estimator-heading"
      className="bg-[#F4F6F7] py-16 lg:py-24 border-b border-[#C9D0D5]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
        <div className="max-w-2xl mb-10">
          <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-2">
            <Calculator className="w-3.5 h-3.5" />
            <span>{isId ? '03 · Simulasi Estimasi Biaya & Rute' : '03 · Route & Cost Estimator'}</span>
          </p>
          <h2
            id="estimator-heading"
            className="font-display text-[clamp(1.75rem,3vw,2.6rem)] font-light text-[#15191D]"
          >
            {isId ? 'Simulasi Pembayaran & Rute Perjalanan' : 'Payment & Route Simulation'}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#303840]/85">
            {isId
              ? 'Masukkan kendaraan, durasi, serta rute perjalanan Anda. Biaya BBM, tol, dan parkir dihitung terpisah berdasarkan rute dan dikonfirmasi langsung via WhatsApp sebelum pembayaran.'
              : 'Select your vehicle, duration, and travel route. Fuel (BBM), tolls, and parking are calculated separately by route and confirmed via WhatsApp before payment.'}
          </p>
          <a
            href={buildAppRoute(locale, 'estimator')}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors"
          >
            <span>
              {isId
                ? 'Buka Kalkulator Otomatis BBM & Tol'
                : 'Open Auto Fuel & Toll Estimator'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Panel */}
          <div className="lg:col-span-5 bg-white border border-[#C9D0D5] p-6 sm:p-8 space-y-5">
            <div>
              <label
                htmlFor="estimator-vehicle"
                className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-2"
              >
                {isId ? 'Jenis Kendaraan' : 'Vehicle Type'}
              </label>
              <select
                id="estimator-vehicle"
                value={activeVehicle.slug}
                onChange={(e) => setSelectedSlug(e.target.value as VehicleSlug)}
                className="w-full h-12 px-4 bg-[#F4F6F7] border border-[#C9D0D5] focus:border-[#15191D] focus:outline-none text-[14px] font-medium text-[#15191D]"
              >
                {availableVehicles.map((v) => {
                  const labelRate =
                    v.pricing.priceMode === 'call_me' || v.pricing.dailyRate <= 0
                      ? isId
                        ? 'Konfirmasi WhatsApp'
                        : 'Confirm via WhatsApp'
                      : `${isId ? 'Mulai dari' : 'From'} ${formatCompactRupiah(v.pricing.dailyRate, locale)}/${isId ? 'hari' : 'day'}`;
                  return (
                    <option key={v.slug} value={v.slug}>
                      {v.name} ({labelRate})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Pickup & Main Destination */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="estimator-pickup"
                  className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5"
                >
                  {isId ? 'Lokasi Penjemputan' : 'Pickup Location'}
                </label>
                <input
                  id="estimator-pickup"
                  type="text"
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  placeholder={isId ? 'Contoh: Stasiun Malang Kota Baru' : 'Example: Malang Station'}
                  className="w-full h-11 px-3.5 bg-[#F4F6F7] border border-[#C9D0D5] focus:border-[#15191D] focus:outline-none text-[13px] text-[#15191D] placeholder:text-[#A5B2BB]"
                />
              </div>
              <div>
                <label
                  htmlFor="estimator-destination"
                  className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5"
                >
                  {isId ? 'Lokasi Tujuan Utama' : 'Main Destination'}
                </label>
                <input
                  id="estimator-destination"
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder={isId ? 'Contoh: Kota Batu / Bromo / Surabaya' : 'Example: Batu / Mount Bromo'}
                  className="w-full h-11 px-3.5 bg-[#F4F6F7] border border-[#C9D0D5] focus:border-[#15191D] focus:outline-none text-[13px] text-[#15191D] placeholder:text-[#A5B2BB]"
                />
              </div>
            </div>

            {/* Additional Stops List */}
            <div>
              <label
                htmlFor="estimator-extra-stop"
                className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5"
              >
                {isId ? 'Daftar Tujuan Tambahan (Opsional)' : 'Additional Stops (Optional)'}
              </label>
              <div className="flex gap-2">
                <input
                  id="estimator-extra-stop"
                  type="text"
                  value={newStopInput}
                  onChange={(e) => setNewStopInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddStop();
                    }
                  }}
                  placeholder={isId ? 'Tambah titik tujuan (mis: Coban Rondo)' : 'Add stop (e.g., Coban Rondo)'}
                  className="flex-1 min-w-0 h-10 px-3.5 bg-[#F4F6F7] border border-[#C9D0D5] focus:border-[#15191D] focus:outline-none text-[13px] text-[#15191D] placeholder:text-[#A5B2BB]"
                />
                <button
                  type="button"
                  onClick={handleAddStop}
                  data-estimator-add-stop="true"
                  className="h-10 px-3.5 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.1em] uppercase cursor-pointer shrink-0 transition-colors"
                >
                  {isId ? '+ Tambah' : '+ Add'}
                </button>
              </div>
              {additionalStops.length > 0 && (
                <ul className="mt-2.5 space-y-1.5">
                  {additionalStops.map((stop, idx) => (
                    <li
                      key={`${stop}-${idx}`}
                      className="flex items-center justify-between gap-2 bg-[#F4F6F7] border border-[#C9D0D5] px-3 py-1.5 text-[12px] text-[#15191D]"
                    >
                      <span className="truncate">
                        {idx + 1}. {stop}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveStop(idx)}
                        aria-label={isId ? 'Hapus tujuan tambahan' : 'Remove stop'}
                        className="text-[#303840] hover:text-[#15191D] cursor-pointer p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* One-Way vs Round-Trip Choice */}
            <div>
              <p className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5">
                {isId ? 'Pilihan Perjalanan' : 'Trip Direction'}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(['one_way', 'round_trip'] as const).map((dir) => {
                  const active = tripDirection === dir;
                  return (
                    <button
                      key={dir}
                      type="button"
                      data-estimator-direction={dir}
                      aria-pressed={active}
                      onClick={() => setTripDirection(dir)}
                      className={`py-2.5 px-3 border text-[12px] font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#15191D] text-white border-[#15191D]'
                          : 'bg-[#F4F6F7] text-[#15191D] border-[#C9D0D5] hover:border-[#15191D]'
                      }`}
                    >
                      {getTripDirectionLabel(dir, locale)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Rental Days Stepper */}
              <div>
                <label
                  htmlFor="estimator-rental-days"
                  className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-2"
                >
                  {isId ? 'Durasi Rental (Hari)' : 'Rental Duration (Days)'}
                </label>
                <div className="flex items-center border border-[#C9D0D5] bg-[#F4F6F7]">
                  <button
                    type="button"
                    onClick={() => handleRentalDaysChange(rentalDays - 1)}
                    aria-label={isId ? 'Kurangi hari rental' : 'Decrease rental days'}
                    className="w-11 h-11 inline-flex items-center justify-center text-[#15191D] hover:bg-[#DFE4E8] transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="estimator-rental-days"
                    type="number"
                    min={1}
                    max={30}
                    value={rentalDays}
                    onChange={(e) => handleRentalDaysChange(Number(e.target.value))}
                    className="flex-1 min-w-0 h-11 bg-transparent text-center font-mono-num text-[15px] font-semibold text-[#15191D] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRentalDaysChange(rentalDays + 1)}
                    aria-label={isId ? 'Tambah hari rental' : 'Increase rental days'}
                    className="w-11 h-11 inline-flex items-center justify-center text-[#15191D] hover:bg-[#DFE4E8] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Driver Days Stepper */}
              <div>
                <label
                  htmlFor="estimator-driver-days"
                  className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-2"
                >
                  {isId ? 'Durasi Driver (Hari)' : 'Driver Duration (Days)'}
                </label>
                <div className="flex items-center border border-[#C9D0D5] bg-[#F4F6F7]">
                  <button
                    type="button"
                    onClick={() => handleDriverDaysChange(driverDays - 1)}
                    aria-label={isId ? 'Kurangi hari driver' : 'Decrease driver days'}
                    className="w-11 h-11 inline-flex items-center justify-center text-[#15191D] hover:bg-[#DFE4E8] transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="estimator-driver-days"
                    type="number"
                    min={1}
                    max={30}
                    value={driverDays}
                    onChange={(e) => handleDriverDaysChange(Number(e.target.value))}
                    className="flex-1 min-w-0 h-11 bg-transparent text-center font-mono-num text-[15px] font-semibold text-[#15191D] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleDriverDaysChange(driverDays + 1)}
                    aria-label={isId ? 'Tambah hari driver' : 'Increase driver days'}
                    className="w-11 h-11 inline-flex items-center justify-center text-[#15191D] hover:bg-[#DFE4E8] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-[#F4F6F7] border border-[#C9D0D5] p-4 flex items-start gap-3 text-[12px] leading-relaxed text-[#303840]">
              <Info className="w-4 h-4 text-[#15191D] shrink-0 mt-0.5" />
              <p>
                {isId
                  ? `Biaya driver (${formatCompactRupiah(DRIVER_FEE_PER_DAY, locale)}/hari), BBM sesuai rute, tol, dan parkir terpisah dari harga sewa kendaraan. Toyota Alphard, Fortuner, dan Honda Brio belum disimulasikan (Coming Soon).`
                  : `Driver fee (${formatCompactRupiah(DRIVER_FEE_PER_DAY, locale)}/day), route-based fuel (BBM), tolls, and parking are separate from base rental. Toyota Alphard, Fortuner, and Honda Brio are excluded while Coming Soon.`}
              </p>
            </div>
          </div>

          {/* Live Estimate Output Table */}
          <div className="lg:col-span-7 bg-[#15191D] text-white p-6 sm:p-8 lg:p-10 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-white/15">
              <div>
                <h3 className="font-display text-[22px] font-light text-white">
                  {isId ? 'Rincian Simulasi Biaya' : 'Estimated Cost Breakdown'}
                </h3>
                <p className="text-[12px] text-[#A5B2BB] mt-0.5">
                  {getTripDirectionLabel(tripDirection, locale)} · {routeSummaryText}
                </p>
              </div>
              <span className="text-[11px] font-mono-num tracking-[0.14em] uppercase text-[#C9D0D5]">
                {activeVehicle.name}
              </span>
            </div>

            <table className="w-full text-left text-[14px]">
              <thead className="sr-only">
                <tr>
                  <th scope="col">{isId ? 'Komponen Biaya' : 'Cost Item'}</th>
                  <th scope="col">{isId ? 'Estimasi' : 'Estimate'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                <tr>
                  <td className="py-3 pr-4 text-[#DFE4E8]">
                    {isId ? 'Rental kendaraan' : 'Vehicle rental'} ({activeVehicle.name})
                    <span className="block text-[11px] text-[#A5B2BB]">
                      {estimate.isCallMe
                        ? isId
                          ? `${estimate.rentalDays} hari · Tarif dikonfirmasi via WhatsApp`
                          : `${estimate.rentalDays} day(s) · Rate confirmed via WhatsApp`
                        : `${estimate.rentalDays} ${isId ? 'hari' : 'day(s)'} × ${formatCompactRupiah(activeVehicle.pricing.dailyRate, locale)}`}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono-num font-semibold text-white whitespace-nowrap">
                    {estimate.isCallMe
                      ? isId
                        ? 'Konfirmasi WA'
                        : 'Confirm via WA'
                      : formatCompactRupiah(estimate.rentalSubtotal, locale)}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-[#DFE4E8]">
                    {isId ? 'Driver' : 'Driver'} ({estimate.driverDays} {isId ? 'hari' : 'day(s)'})
                    <span className="block text-[11px] text-[#A5B2BB]">
                      {`${estimate.driverDays} × ${formatCompactRupiah(DRIVER_FEE_PER_DAY, locale)}`}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono-num font-semibold text-white whitespace-nowrap">
                    {formatCompactRupiah(estimate.driverSubtotal, locale)}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-[#DFE4E8]">
                    {isId ? 'BBM' : 'Fuel (BBM)'}
                    <span className="block text-[11px] text-[#F4D9A0]">
                      {estimate.fuelDetailLabel}
                    </span>
                  </td>
                  <td
                    data-estimator-fuel="true"
                    className="py-3 text-right text-[#F4D9A0] font-semibold text-[12px] whitespace-nowrap"
                  >
                    {estimate.fuelStatusLabel}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-[#DFE4E8]">
                    {isId ? 'Tol' : 'Tolls'}
                    <span className="block text-[11px] text-[#A5B2BB]">
                      {estimate.tollDetailLabel}
                    </span>
                  </td>
                  <td
                    data-estimator-toll="true"
                    className="py-3 text-right text-[#C9D0D5] font-medium text-[12px] whitespace-nowrap"
                  >
                    {estimate.tollStatusLabel}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-[#DFE4E8]">
                    {isId ? 'Parkir' : 'Parking'}
                    <span className="block text-[11px] text-[#A5B2BB]">
                      {estimate.parkingDetailLabel}
                    </span>
                  </td>
                  <td
                    data-estimator-parking="true"
                    className="py-3 text-right text-[#C9D0D5] font-medium text-[12px] whitespace-nowrap"
                  >
                    {estimate.parkingStatusLabel}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-[#DFE4E8]">
                    {isId ? 'Jasa booking' : 'Booking service fee'}
                    <span className="block text-[11px] text-[#A5B2BB]">
                      {isId
                        ? 'Terpisah dari DP 50% · non-refundable'
                        : 'Separate from 50% DP · non-refundable'}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono-num font-semibold text-white whitespace-nowrap">
                    {isId ? 'Mulai ' : 'From '}
                    {formatCompactRupiah(estimate.bookingFee, locale)}
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="border-t border-white/30">
                  <th
                    scope="row"
                    className="pt-5 pr-4 font-medium text-[13px] tracking-[0.06em] uppercase text-[#C9D0D5]"
                  >
                    {isId ? 'Total Biaya' : 'Total Cost'}
                    <span className="block text-[11px] font-normal normal-case tracking-normal text-[#A5B2BB] mt-0.5">
                      {!estimate.isCallMe
                        ? isId
                          ? `Subtotal sementara (sewa + driver + booking): ${formatCompactRupiah(estimate.subtotalBeforeFuelTollParking, locale)}`
                          : `Provisional subtotal (rental + driver + fee): ${formatCompactRupiah(estimate.subtotalBeforeFuelTollParking, locale)}`
                        : isId
                          ? 'Tarif kendaraan, BBM, tol & parkir dikonfirmasi via WhatsApp'
                          : 'Vehicle rate, fuel, tolls & parking confirmed via WhatsApp'}
                    </span>
                  </th>
                  <td
                    data-estimator-subtotal="true"
                    className="pt-5 text-right text-[14px] sm:text-[15px] font-semibold text-[#F4D9A0] align-top"
                  >
                    {estimate.totalStatusLabel}
                  </td>
                </tr>
              </tfoot>
            </table>

            {/* DP Breakdown Preview (Explicitly Provisional) */}
            {!estimate.isCallMe && (
              <div className="bg-[#303840]/65 border border-white/15 p-4 space-y-3 text-[12px]">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <p className="text-[#C9D0D5] uppercase tracking-[0.1em] text-[10px]">
                      {isId ? 'DP 50% (Sementara)' : '50% DP (Provisional)'}
                    </p>
                    <p
                      data-estimator-dp="true"
                      className="font-mono-num text-[15px] font-semibold text-white mt-0.5"
                    >
                      {formatCompactRupiah(estimate.dpAmount, locale)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#C9D0D5] uppercase tracking-[0.1em] text-[10px]">
                      {isId ? 'Pembayaran Awal (DP + Booking)' : 'Initial Payment (DP + Fee)'}
                    </p>
                    <p
                      data-estimator-initial="true"
                      className="font-mono-num text-[15px] font-semibold text-white mt-0.5"
                    >
                      {formatCompactRupiah(estimate.initialPayment, locale)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#C9D0D5] uppercase tracking-[0.1em] text-[10px]">
                      {isId ? 'Sisa Pembayaran' : 'Remaining Balance'}
                    </p>
                    <p
                      data-estimator-remaining="true"
                      className="font-mono-num text-[15px] font-semibold text-white mt-0.5"
                    >
                      {formatCompactRupiah(estimate.remainingPayment, locale)}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-[#DFE4E8] border-t border-white/15 pt-2.5">
                  {estimate.dpNoticeLabel}
                </p>
              </div>
            )}

            <BookingConsentGate
              locale={locale}
              consent={consent}
              idPrefix="estimator"
              onToggleTerms={handleToggleTerms}
              onToggleMou={handleToggleMou}
              onToggleFuelTerms={handleToggleFuelTerms}
              onOpenDoc={setOpenLegalDoc}
            />

            <div className="flex flex-col gap-3 pt-1">
              <p className="text-[12px] leading-relaxed text-[#A5B2BB]">
                {isId
                  ? 'Simulasi ini merupakan estimasi sementara dan bukan tagihan final. Estimasi biaya BBM sesuai rute, tol, parkir, harga akhir, dan ketersediaan kendaraan wajib dikonfirmasi via WhatsApp.'
                  : 'This simulation is a provisional estimate, not a final invoice. Route-based fuel (BBM), tolls, parking, final rates, and availability must be confirmed via WhatsApp.'}
              </p>
              {allConsented && waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-estimator-submit="whatsapp"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-white hover:bg-[#DFE4E8] text-[#15191D] text-[12px] font-bold tracking-[0.1em] uppercase transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {isId
                      ? 'Lanjutkan Booking via WhatsApp'
                      : 'Continue Booking via WhatsApp'}
                  </span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  data-estimator-submit="whatsapp"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#303840] text-[#A5B2BB] border border-white/15 text-[12px] font-bold tracking-[0.1em] uppercase cursor-not-allowed"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {isId
                      ? 'Lanjutkan Booking via WhatsApp'
                      : 'Continue Booking via WhatsApp'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Terms & MOU Reader Modal (Preserves Estimator Simulation State) */}
      <LegalDocumentModal
        docKind={openLegalDoc}
        locale={locale}
        onClose={() => setOpenLegalDoc(null)}
        mouSummary={{
          bookingRefId: consent.bookingRefId,
          vehicleName: `${activeVehicle.name} (${estimate.rentalDays} ${isId ? 'hari' : 'day(s)'})`,
          orderDate: new Date().toISOString().slice(0, 10),
          pickupLocation: pickupLocation.trim() || undefined,
          destination: destination.trim() || undefined,
          travelRoute: `${getTripDirectionLabel(tripDirection, locale)} · ${routeSummaryText}`,
          rentalCostLabel: estimate.isCallMe
            ? isId
              ? 'Konfirmasi via WhatsApp'
              : 'Confirm via WhatsApp'
            : `${formatCompactRupiah(estimate.rentalSubtotal, locale)} (${estimate.rentalDays} ${isId ? 'hari' : 'day(s)'})`,
          driverCostLabel: `${formatCompactRupiah(estimate.driverSubtotal, locale)} (${estimate.driverDays} ${isId ? 'hari' : 'day(s)'})`,
          fuelEstimateLabel: estimate.fuelDetailLabel,
          tollEstimateLabel: estimate.tollDetailLabel,
          parkingEstimateLabel: estimate.parkingDetailLabel,
          bookingFeeLabel: `${isId ? 'Mulai ' : 'From '}${formatCompactRupiah(estimate.bookingFee, locale)}`,
          agreedTotalLabel: estimate.isCallMe
            ? estimate.totalStatusLabel
            : `${formatCompactRupiah(estimate.subtotalBeforeFuelTollParking, locale)} — ${estimate.totalStatusLabel}`,
          dpAmountLabel: estimate.isCallMe
            ? isId
              ? 'Konfirmasi via WhatsApp'
              : 'Confirm via WhatsApp'
            : `${formatCompactRupiah(estimate.dpAmount, locale)} (${isId ? '50% sementara' : '50% provisional'})`,
          remainingPaymentLabel: estimate.isCallMe
            ? isId
              ? 'Konfirmasi via WhatsApp'
              : 'Confirm via WhatsApp'
            : `${formatCompactRupiah(estimate.remainingPayment, locale)} + BBM/tol/parkir`,
          consentStatusLabel: allConsented
            ? isId
              ? `Disetujui 3/3 (${consent.bookingRefId})`
              : `Agreed 3/3 (${consent.bookingRefId})`
            : isId
              ? 'Menunggu persetujuan 3 checkbox'
              : 'Awaiting 3 consent checkboxes',
        }}
      />
    </section>
  );
};
