import React, { useMemo, useState } from 'react';
import { Calculator, Info, MessageCircle, Minus, Plus } from 'lucide-react';
import { SITE_CONFIG } from '../data/fleetData';
import type { FleetVehicle, Locale, VehicleSlug } from '../types/rental';
import {
  DRIVER_FEE_PER_DAY,
  buildPricelistInquiryWhatsAppUrl,
  calculatePricelistEstimate,
  formatCompactRupiah,
  getBookableVehicles,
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
  const [rentalDays, setRentalDays] = useState(1);
  const [driverDays, setDriverDays] = useState(1);
  const [consent, setConsent] = useState<BookingConsentState>(() => loadSessionConsent());
  const [openLegalDoc, setOpenLegalDoc] = useState<LegalDocKind | null>(null);
  const bothConsented = hasFullConsent(consent);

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

  const activeVehicle =
    availableVehicles.find((v) => v.slug === selectedSlug) || availableVehicles[0];

  const estimate = calculatePricelistEstimate({
    dailyRate: activeVehicle.pricing.dailyRate,
    priceMode: activeVehicle.pricing.priceMode,
    rentalDays,
    driverDays,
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

  const waUrl = bothConsented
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
      )
    : null;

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
            <span>{isId ? '03 · Simulasi Estimasi Biaya' : '03 · Cost Estimator'}</span>
          </p>
          <h2
            id="estimator-heading"
            className="font-display text-[clamp(1.75rem,3vw,2.6rem)] font-light text-[#15191D]"
          >
            {isId ? 'Kalkulator Estimasi Awal Rental' : 'Initial Rental Cost Simulation'}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#303840]/85">
            {isId
              ? 'Pilih kendaraan, durasi rental, dan jumlah hari jasa driver untuk melihat estimasi awal sebelum biaya tol dan parkir.'
              : 'Select a vehicle, rental duration, and driver days to preview an initial estimate before tolls and parking.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Panel */}
          <div className="lg:col-span-5 bg-white border border-[#C9D0D5] p-6 sm:p-8 space-y-6">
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
                  {isId ? 'Jasa Driver (Hari)' : 'Driver Service (Days)'}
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
                  ? `Biaya jasa driver dihitung terpisah sebesar ${formatCompactRupiah(DRIVER_FEE_PER_DAY, locale)}/hari. Seluruh armada wajib dengan driver (tanpa lepas kunci). Toyota Alphard, Toyota Fortuner, dan Honda Brio belum dapat disimulasikan karena berstatus Coming Soon.`
                  : `Driver service is calculated separately at ${formatCompactRupiah(DRIVER_FEE_PER_DAY, locale)}/day. All vehicles require a driver (no self-drive). Toyota Alphard, Fortuner, and Honda Brio are excluded while Coming Soon.`}
              </p>
            </div>
          </div>

          {/* Live Estimate Output Table */}
          <div className="lg:col-span-7 bg-[#15191D] text-white p-6 sm:p-8 lg:p-10 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-white/15">
              <h3 className="font-display text-[22px] font-light text-white">
                {isId ? 'Rincian Estimasi Biaya' : 'Estimated Cost Breakdown'}
              </h3>
              <span className="text-[11px] font-mono-num tracking-[0.14em] uppercase text-[#C9D0D5]">
                {activeVehicle.name}
              </span>
            </div>

            <table className="w-full text-left text-[14px]">
              <thead className="sr-only">
                <tr>
                  <th scope="col">{isId ? 'Rincian' : 'Item'}</th>
                  <th scope="col">{isId ? 'Biaya' : 'Cost'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                <tr>
                  <td className="py-3 pr-4 text-[#DFE4E8]">
                    Rental {activeVehicle.name}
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
                    {isId ? `Driver ${estimate.driverDays} hari` : `Driver ${estimate.driverDays} day(s)`}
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
                    {isId ? 'Jasa booking' : 'Booking service fee'}
                    <span className="block text-[11px] text-[#A5B2BB]">
                      {isId ? 'Mulai dari Rp25.000 · terpisah dari DP rental' : 'From Rp25,000 · separate from rental DP'}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono-num font-semibold text-white whitespace-nowrap">
                    {formatCompactRupiah(estimate.bookingFee, locale)}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-[#DFE4E8]">
                    {isId ? 'Tol' : 'Tolls'}
                    <span className="block text-[11px] text-[#A5B2BB]">
                      {isId ? 'Belum termasuk estimasi · mengikuti rute' : 'Excluded from estimate · route-dependent'}
                    </span>
                  </td>
                  <td className="py-3 text-right text-[#C9D0D5] whitespace-nowrap">
                    {isId ? 'Menyesuaikan' : 'As applicable'}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-[#DFE4E8]">
                    {isId ? 'Parkir' : 'Parking'}
                    <span className="block text-[11px] text-[#A5B2BB]">
                      {isId ? 'Belum termasuk estimasi · biaya aktual lokasi' : 'Excluded from estimate · actual location fee'}
                    </span>
                  </td>
                  <td className="py-3 text-right text-[#C9D0D5] whitespace-nowrap">
                    {isId ? 'Menyesuaikan' : 'As applicable'}
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="border-t border-white/30">
                  <th
                    scope="row"
                    className="pt-5 pr-4 font-medium text-[13px] tracking-[0.08em] uppercase text-[#C9D0D5]"
                  >
                    {isId
                      ? 'Subtotal sebelum tol dan parkir'
                      : 'Subtotal before tolls and parking'}
                  </th>
                  <td
                    data-estimator-subtotal="true"
                    className="pt-5 text-right font-mono-num text-[22px] sm:text-[26px] font-semibold text-white whitespace-nowrap"
                  >
                    {estimate.isCallMe
                      ? isId
                        ? 'Konfirmasi WA'
                        : 'Confirm via WA'
                      : formatCompactRupiah(estimate.subtotalBeforeTollParking, locale)}
                  </td>
                </tr>
              </tfoot>
            </table>

            {/* DP Breakdown Preview for Priced Vehicles */}
            {!estimate.isCallMe && (
              <div className="bg-[#303840]/65 border border-white/15 p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-[12px]">
                <div>
                  <p className="text-[#C9D0D5] uppercase tracking-[0.1em] text-[10px]">
                    {isId ? 'DP 50% Rental + Driver' : '50% Rental + Driver DP'}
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
                    {isId ? 'Sisa Pembayaran 50%' : 'Remaining 50% Balance'}
                  </p>
                  <p
                    data-estimator-remaining="true"
                    className="font-mono-num text-[15px] font-semibold text-white mt-0.5"
                  >
                    {formatCompactRupiah(estimate.remainingPayment, locale)}
                  </p>
                </div>
              </div>
            )}

            <BookingConsentGate
              locale={locale}
              consent={consent}
              idPrefix="estimator"
              onToggleTerms={handleToggleTerms}
              onToggleMou={handleToggleMou}
              onOpenDoc={setOpenLegalDoc}
            />

            <div className="flex flex-col gap-3 pt-1">
              <p className="text-[12px] leading-relaxed text-[#A5B2BB]">
                {isId
                  ? 'Simulasi ini merupakan estimasi awal dan bukan tagihan final. Harga akhir, tol, parkir, dan ketersediaan unit wajib dikonfirmasi melalui WhatsApp.'
                  : 'This simulation is an initial estimate, not a final invoice. Final rates, tolls, parking, and availability must be confirmed via WhatsApp.'}
              </p>
              {bothConsented && waUrl ? (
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
          agreedTotalLabel: estimate.isCallMe
            ? isId
              ? 'Konfirmasi via WhatsApp'
              : 'Confirm via WhatsApp'
            : `${formatCompactRupiah(estimate.rentalAndDriverTotal, locale)} (${isId ? 'estimasi sebelum tol & parkir' : 'estimate before tolls & parking'})`,
          dpAmountLabel: estimate.isCallMe
            ? isId
              ? 'Konfirmasi via WhatsApp'
              : 'Confirm via WhatsApp'
            : `${formatCompactRupiah(estimate.dpAmount, locale)} (50%)`,
          bookingFeeLabel: formatCompactRupiah(estimate.bookingFee, locale),
          remainingPaymentLabel: estimate.isCallMe
            ? isId
              ? 'Konfirmasi via WhatsApp'
              : 'Confirm via WhatsApp'
            : `${formatCompactRupiah(estimate.remainingPayment, locale)} (50%)`,
        }}
      />
    </section>
  );
};
