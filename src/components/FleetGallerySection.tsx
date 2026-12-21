import React, { useMemo, useState } from 'react';
import { ArrowRight, Clock, MessageCircle } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { FleetVehicle, Locale, VehicleGroup } from '../types/rental';
import {
  buildAppRoute,
  formatVehicleRateLabel,
  isVehicleComingSoon,
} from '../utils/bookingLogic';
import { VehiclePicture } from './VehiclePicture';

interface FleetGallerySectionProps {
  locale: Locale;
  vehicles: FleetVehicle[];
  showHeader?: boolean;
  onOpenDetail: (vehicle: FleetVehicle) => void;
  onBookVehicle: (vehicle: FleetVehicle) => void;
}

export const FleetGallerySection: React.FC<FleetGallerySectionProps> = ({
  locale,
  vehicles,
  showHeader = true,
  onOpenDetail,
  onBookVehicle,
}) => {
  const dict = TRANSLATIONS[locale].fleet;
  const [filter, setFilter] = useState<'all' | VehicleGroup>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return vehicles;
    return vehicles.filter((v) => v.group === filter);
  }, [vehicles, filter]);

  const tabs = (
    <div
      role="tablist"
      aria-label={dict.kicker}
      className="flex flex-wrap items-center gap-1 bg-[#F1F3F5] p-1 self-start lg:self-end"
    >
      {(
        [
          { key: 'all', label: dict.filterAll },
          { key: 'mpv', label: dict.filterMpv },
          { key: 'van', label: dict.filterVan },
          { key: 'suv', label: dict.filterSuv },
          { key: 'hatchback', label: locale === 'id' ? 'City Car' : 'Hatchback' },
        ] as const
      ).map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={filter === tab.key}
          onClick={() => setFilter(tab.key)}
          className={`px-4 py-2 text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15191D] ${
            filter === tab.key
              ? 'bg-[#15191D] text-white'
              : 'text-[#303840] hover:text-[#15191D]'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );

  return (
    <section
      id="fleet"
      className={`bg-white border-b border-[#C9D0D5]/60 ${
        showHeader ? 'py-20 lg:py-28' : 'py-12 lg:py-16'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
        {showHeader ? (
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#C9D0D5]">
            <div className="max-w-2xl">
              <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#303840] mb-3">
                {dict.kicker}
              </p>
              <h2 className="font-display text-[clamp(1.9rem,3.4vw,3rem)] font-light tracking-[-0.01em] leading-[1.1] text-[#15191D] text-balance">
                {dict.title}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[#303840]/85 max-w-xl">
                {dict.subtitle}
              </p>
            </div>
            {tabs}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#C9D0D5]">
            <p className="text-[12px] font-mono-num tracking-[0.14em] uppercase text-[#303840]">
              {filtered.length} {locale === 'id' ? 'Unit Armada Ditampilkan' : 'Vehicles Shown'}
            </p>
            {tabs}
          </div>
        )}

        {/* Asymmetric Showroom Vehicle Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-12">
          {filtered.map((vehicle) => {
            const isComingSoon = isVehicleComingSoon(vehicle);
            const detailHref = buildAppRoute(locale, 'vehicle', vehicle.slug);
            const rateLabel = formatVehicleRateLabel(
              vehicle.pricing,
              locale,
              vehicle.status,
            );
            return (
              <article
                key={vehicle.slug}
                data-vehicle-slug={vehicle.slug}
                data-vehicle-status={vehicle.status}
                className="group flex flex-col border-b border-[#C9D0D5] pb-7 transition-colors"
              >
                {/* Standardized 16:9 Vehicle Media Stage (crawlable <a> for Google internal links) */}
                <a
                  href={detailHref}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenDetail(vehicle);
                  }}
                  className={`protected-media relative w-full aspect-[16/9] rounded-sm overflow-hidden flex items-center justify-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15191D] ${
                    vehicle.photoStyle === 'editorial'
                      ? 'bg-[#15191D]'
                      : vehicle.photoStyle === 'studio'
                        ? 'bg-[#C1C9CF]'
                        : 'bg-gradient-to-br from-[#DFE4E8] via-[#C9D0D5] to-[#B7C1C8] p-5'
                  }`}
                  aria-label={`${dict.viewDetails} ${vehicle.name}`}
                >
                  {vehicle.photoStyle !== 'editorial' && vehicle.photoStyle !== 'studio' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-0 w-[34%] bg-[#303840]/12"
                      style={{ clipPath: 'polygon(40% 0%, 100% 0%, 100% 100%, 0% 100%)' }}
                    />
                  )}
                  <span
                    className={`absolute top-3.5 left-3.5 z-20 font-mono-num text-[11px] tracking-[0.14em] ${
                      vehicle.photoStyle === 'editorial'
                        ? 'text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]'
                        : 'text-[#303840]/85'
                    }`}
                  >
                    {vehicle.orderNumber}
                  </span>

                  {isComingSoon && (
                    <span
                      className="absolute top-3.5 right-3.5 z-20 inline-flex items-center px-2.5 py-1 bg-[#15191D]/90 backdrop-blur-sm text-white border border-white/25 rounded-[2px] text-[10px] font-semibold tracking-[0.18em] uppercase"
                    >
                      {dict.comingSoonBadge}
                    </span>
                  )}

                  <VehiclePicture
                    src={vehicle.sideImage}
                    alt={vehicle.sideImageAlt[locale]}
                    width={vehicle.sideImageWidth}
                    height={vehicle.sideImageHeight}
                    loading="eager"
                    sizes="(min-width: 1280px) 30vw, (min-width: 768px) 46vw, 94vw"
                    className={
                      vehicle.photoStyle === 'editorial'
                        ? `w-full h-full object-cover ${vehicle.photoObjectPosition || 'object-center'} transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none`
                        : vehicle.photoStyle === 'studio'
                          ? `w-full h-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none ${
                              isComingSoon ? 'opacity-95' : ''
                            }`
                          : `relative z-10 w-full h-full object-contain drop-shadow-[0_14px_20px_rgba(21,25,29,0.28)] transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none ${
                              isComingSoon ? 'opacity-92' : ''
                            }`
                    }
                  />

                  {vehicle.photoStyle === 'editorial' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[#15191D]/35 via-transparent to-[#15191D]/30"
                    />
                  )}
                </a>

                {/* Unboxed Typographic Metadata */}
                <div className="pt-5 flex flex-col flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] tracking-[0.1em] uppercase text-[#303840]/80">
                    <span>{vehicle.categoryLabel[locale]}</span>
                    {!isComingSoon ? (
                      <>
                        {vehicle.specsVerified && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {vehicle.specs.passengers} {dict.passengersUnit}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{dict.driverIncluded}</span>
                      </>
                    ) : (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#15191D] font-semibold">
                          {dict.comingSoonPreparing}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-[24px] font-medium tracking-[-0.01em] text-[#15191D]">
                    <a
                      href={detailHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenDetail(vehicle);
                      }}
                      className="hover:text-[#303840] transition-colors"
                    >
                      {vehicle.name}
                    </a>
                  </h3>

                  <p className="mt-2 text-[14px] leading-relaxed text-[#303840]/85 line-clamp-2">
                    {vehicle.tagline[locale]}
                  </p>

                  {/* Spec Strip (No price shown for Coming Soon models) */}
                  <div className="mt-4 pt-4 border-t border-[#C9D0D5]/60 flex items-center justify-between gap-3 text-[12px] text-[#303840]">
                    <span className="truncate">
                      {isComingSoon
                        ? dict.comingSoonNoPrice
                        : vehicle.specs.transmission[locale]}
                    </span>
                    <span className="font-mono-num font-semibold text-[#15191D] whitespace-nowrap uppercase tracking-[0.04em]">
                      {rateLabel}
                    </span>
                  </div>

                  {/* Actions: Coming Soon booking strictly disabled */}
                  <div className="mt-5 flex items-center gap-3 pt-1 mt-auto">
                    <a
                      href={detailHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenDetail(vehicle);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-[#303840]/35 hover:border-[#15191D] text-[#15191D] text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors whitespace-nowrap"
                    >
                      <span>{dict.viewDetails}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                    {isComingSoon ? (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#E5E9EC] text-[#303840]/70 border border-[#C9D0D5] text-[11px] font-semibold tracking-[0.1em] uppercase cursor-not-allowed whitespace-nowrap"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{dict.comingSoonDisabledCta}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onBookVehicle(vehicle)}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{dict.bookNow}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
