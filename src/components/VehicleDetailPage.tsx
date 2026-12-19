import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Check,
  ChevronRight,
  MessageCircle,
  ShieldCheck,
  Snowflake,
  Users,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { FleetVehicle, Locale } from '../types/rental';
import { formatVehicleRateLabel } from '../utils/bookingLogic';

interface VehicleDetailPageProps {
  locale: Locale;
  vehicle: FleetVehicle;
  allVehicles: FleetVehicle[];
  onBackToFleet: () => void;
  onSelectVehicle: (vehicle: FleetVehicle) => void;
  onBookVehicle: (vehicle: FleetVehicle) => void;
}

export const VehicleDetailPage: React.FC<VehicleDetailPageProps> = ({
  locale,
  vehicle,
  allVehicles,
  onBackToFleet,
  onSelectVehicle,
  onBookVehicle,
}) => {
  const dict = TRANSLATIONS[locale].fleet;
  const driverStatement = TRANSLATIONS[locale].driverSection.statement;
  const [activeGalleryId, setActiveGalleryId] = useState(vehicle.gallery[0]?.id || '');

  useEffect(() => {
    setActiveGalleryId(vehicle.gallery[0]?.id || '');
  }, [vehicle]);

  const activeMedia =
    vehicle.gallery.find((item) => item.id === activeGalleryId) || vehicle.gallery[0];
  const otherVehicles = allVehicles.filter((v) => v.slug !== vehicle.slug);
  const rateDisplay = formatVehicleRateLabel(vehicle.pricing, locale);

  return (
    <article className="bg-white pt-20 lg:pt-24">
      {/* Breadcrumb Bar */}
      <div className="bg-[#F4F6F7] border-b border-[#C9D0D5]/70">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[12px] text-[#303840]"
          >
            <button
              type="button"
              onClick={onBackToFleet}
              className="hover:text-[#15191D] cursor-pointer"
            >
              {dict.detailBreadcrumbHome}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#A5B2BB]" />
            <button
              type="button"
              onClick={onBackToFleet}
              className="hover:text-[#15191D] cursor-pointer"
            >
              {dict.detailBreadcrumbFleet}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#A5B2BB]" />
            <span className="text-[#15191D] font-medium">{vehicle.name}</span>
          </nav>

          <button
            type="button"
            onClick={onBackToFleet}
            className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#303840] hover:text-[#15191D] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{dict.backToFleet}</span>
          </button>
        </div>
      </div>

      {/* Showroom Stage Header */}
      <section className="relative bg-[#C9D0D5] overflow-hidden">
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-y-0 right-0 w-[36%] bg-[#303840]"
        />

        <div className="relative max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Active Gallery Frame */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="relative aspect-[16/9] bg-gradient-to-br from-[#DCE1E5] via-[#C9D0D5] to-[#B7C1C8] border border-white/40 overflow-hidden flex items-center justify-center p-6 sm:p-10">
              {activeMedia.kind === 'cabin_blueprint' ? (
                <div className="w-full h-full flex flex-col justify-center bg-[#15191D] text-white p-6 sm:p-10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                    <div>
                      <p className="text-[11px] tracking-[0.18em] uppercase text-[#A5B2BB]">
                        {vehicle.name}
                      </p>
                      <h3 className="font-display text-[22px] font-light text-white mt-0.5">
                        {dict.cabinTitle}
                      </h3>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] text-[#C9D0D5]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-[#A5B2BB] inline-block" />
                        {dict.cabinDriverSeat}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-white inline-block" />
                        {dict.cabinPassengerSeat}
                      </span>
                    </div>
                  </div>

                  {/* Seating Floorplan */}
                  <div className="grid grid-cols-2 sm:flex sm:items-center justify-between gap-3 border border-white/15 bg-[#303840]/60 p-4 sm:p-6">
                    {vehicle.cabinLayout.rows.map((row) => (
                      <div
                        key={row.label.en}
                        className="flex flex-col items-center gap-2 min-w-[70px]"
                      >
                        <span className="text-[10px] tracking-[0.1em] uppercase text-[#C9D0D5] whitespace-nowrap">
                          {row.label[locale]}
                        </span>
                        <div className="flex flex-col gap-1.5 items-center">
                          {row.style === 'cockpit' && (
                            <span className="w-8 h-7 border border-[#C9D0D5]/60 flex items-center justify-center text-[9px] text-[#C9D0D5]">
                              +1
                            </span>
                          )}
                          <div className="flex gap-1.5">
                            {Array.from({ length: row.seats }).map((_, sIdx) => (
                              <span
                                key={sIdx}
                                className={`w-7 h-7 ${
                                  row.style === 'cockpit' ? 'bg-[#A5B2BB]' : 'bg-white'
                                } transition-transform`}
                                title={
                                  row.style === 'cockpit'
                                    ? dict.cabinDriverSeat
                                    : dict.cabinPassengerSeat
                                }
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div className="col-span-2 sm:col-span-1 border border-dashed border-[#A5B2BB]/70 px-4 py-5 flex items-center justify-center text-center">
                      <span className="text-[10px] tracking-[0.14em] uppercase text-[#C9D0D5]">
                        {dict.cabinLuggageZone}
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 text-[12px] text-[#C9D0D5]/85">
                    {vehicle.cabinLayout.luggageNote[locale]}
                  </p>
                </div>
              ) : (
                <img
                  src={activeMedia.imageUrl}
                  alt={activeMedia.alt[locale]}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain drop-shadow-[0_22px_28px_rgba(21,25,29,0.3)]"
                />
              )}
            </div>

            {/* Gallery Switcher Controls */}
            <div
              role="tablist"
              aria-label={dict.galleryLabel}
              className="flex flex-wrap gap-2"
            >
              {vehicle.gallery.map((item) => {
                const selected = item.id === activeMedia.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveGalleryId(item.id)}
                    className={`px-4 py-2.5 text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#15191D] text-white'
                        : 'bg-white/85 text-[#303840] hover:bg-white'
                    }`}
                  >
                    {item.caption[locale]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vehicle Hero Info Panel (Guaranteed full contrast on solid #303840) */}
          <div className="lg:col-span-4 bg-[#303840] text-white p-6 sm:p-8 lg:p-8">
            <p className="text-[11px] font-mono-num tracking-[0.18em] uppercase text-[#C9D0D5]">
              {vehicle.orderNumber} · {vehicle.categoryLabel[locale]}
            </p>
            <h1 className="font-display text-[clamp(2rem,3.4vw,3.1rem)] font-light leading-[1.05] tracking-[-0.01em] mt-2 text-white">
              {vehicle.name}
            </h1>
            <p className="mt-4 text-[14px] leading-relaxed text-[#E5EAEE]">
              {vehicle.description[locale]}
            </p>

            {/* Quick Key Specs */}
            <div className="mt-6 grid grid-cols-3 gap-4 border-y border-white/15 py-4">
              <div>
                <Users className="w-4 h-4 text-[#C9D0D5] mb-1" />
                <p className="font-mono-num text-[14px] font-semibold text-white">
                  {vehicle.specs.passengers}
                </p>
                <p className="text-[10px] uppercase tracking-[0.1em] text-[#C9D0D5]/80">
                  {dict.passengersUnit}
                </p>
              </div>
              <div>
                <Briefcase className="w-4 h-4 text-[#C9D0D5] mb-1" />
                <p className="font-mono-num text-[13px] font-semibold text-white">
                  {vehicle.specs.luggage[locale].split(' ')[0]}
                </p>
                <p className="text-[10px] uppercase tracking-[0.1em] text-[#C9D0D5]/80">
                  {dict.specLuggage.split(' ')[0]}
                </p>
              </div>
              <div>
                <Snowflake className="w-4 h-4 text-[#C9D0D5] mb-1" />
                <p className="font-mono-num text-[13px] font-semibold text-white">
                  {vehicle.specs.year}
                </p>
                <p className="text-[10px] uppercase tracking-[0.1em] text-[#C9D0D5]/80">
                  {dict.specYear}
                </p>
              </div>
            </div>

            {/* Pricing + CTA */}
            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#C9D0D5]/80">
                {dict.pricingTitle}
              </p>
              <p className="font-mono-num text-[24px] font-semibold text-white mt-1">
                {rateDisplay}
              </p>
              <p className="text-[12px] text-[#C9D0D5] mt-2 leading-relaxed">
                {vehicle.pricing.note[locale]}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onBookVehicle(vehicle)}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-white hover:bg-[#E7ECEF] text-[#15191D] text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{dict.bookVehicleCta}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Specifications & Facilities Band */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Full Technical Specs */}
          <div className="lg:col-span-7">
            <h2 className="font-display text-[28px] font-light text-[#15191D] pb-4 border-b border-[#15191D]">
              {dict.specificationsTitle}
            </h2>
            <dl className="divide-y divide-[#C9D0D5]">
              {[
                { label: dict.specPassengerCap, value: `${vehicle.specs.passengers} ${dict.passengersUnit}` },
                { label: dict.specTransmission, value: vehicle.specs.transmission[locale] },
                { label: dict.specAirCon, value: vehicle.specs.airConditioning[locale] },
                { label: dict.specLuggage, value: vehicle.specs.luggage[locale] },
                { label: dict.specFuel, value: vehicle.specs.fuelType[locale] },
                { label: dict.specYear, value: vehicle.specs.year },
                { label: dict.specServiceMode, value: dict.specServiceModeValue },
              ].map((row) => (
                <div
                  key={row.label}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                >
                  <dt className="text-[13px] text-[#303840]">{row.label}</dt>
                  <dd className="text-[14px] font-semibold text-[#15191D] sm:text-right tabular-nums">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Facilities & Driver-Only Policy */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <h2 className="font-display text-[28px] font-light text-[#15191D] pb-4 border-b border-[#15191D]">
                {dict.facilitiesTitle}
              </h2>
              <ul className="mt-5 space-y-3">
                {vehicle.facilities[locale].map((facility) => (
                  <li
                    key={facility}
                    className="flex items-start gap-3 text-[14px] text-[#303840]"
                  >
                    <Check className="w-4 h-4 text-[#15191D] shrink-0 mt-0.5" />
                    <span>{facility}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#15191D] text-white p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#C9D0D5] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[13px] font-medium leading-relaxed text-white">
                    {driverStatement}
                  </p>
                  <p className="text-[12px] text-[#A5B2BB] mt-2 leading-relaxed">
                    {dict.pricingDisclaimer}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Other Fleet Models */}
        <div className="mt-20 pt-12 border-t border-[#C9D0D5]">
          <h2 className="font-display text-[24px] font-light text-[#15191D] mb-8">
            {dict.otherFleetTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {otherVehicles.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => onSelectVehicle(item)}
                className="group text-left border-b border-[#C9D0D5] pb-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15191D]"
              >
                <div className="aspect-[16/10] bg-[#DFE4E8] p-3 flex items-center justify-center overflow-hidden">
                  <img
                    src={item.sideImage}
                    alt={item.sideImageAlt[locale]}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="mt-3 text-[11px] uppercase tracking-[0.1em] text-[#303840]/80">
                  {item.categoryLabel[locale]}
                </p>
                <p className="font-display text-[18px] font-medium text-[#15191D] mt-0.5">
                  {item.name}
                </p>
                <p className="font-mono-num text-[12px] text-[#303840] mt-1">
                  {formatVehicleRateLabel(item.pricing, locale)}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
};
