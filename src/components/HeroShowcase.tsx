import React, { useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gauge,
  Plus,
  Users,
} from 'lucide-react';
import { HERO_ROAD_IMAGE } from '../data/fleetData';
import { TRANSLATIONS } from '../i18n/translations';
import type { FleetVehicle, Locale, VehicleGroup } from '../types/rental';
import { formatVehicleRateLabel, isVehicleComingSoon } from '../utils/bookingLogic';
import { VehiclePicture } from './VehiclePicture';

interface HeroShowcaseProps {
  locale: Locale;
  vehicles: FleetVehicle[];
  activeSlug: string;
  onChangeActiveSlug: (slug: FleetVehicle['slug']) => void;
  onOpenVehicleDetail: (vehicle: FleetVehicle) => void;
  onExploreFleet: () => void;
  onBookVehicle: (vehicle: FleetVehicle) => void;
}

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  locale,
  vehicles,
  activeSlug,
  onChangeActiveSlug,
  onOpenVehicleDetail,
  onExploreFleet,
  onBookVehicle,
}) => {
  const dict = TRANSLATIONS[locale].hero;
  const [groupFilter, setGroupFilter] = useState<'all' | VehicleGroup>('all');
  const touchStartX = useRef<number | null>(null);

  const visibleVehicles = useMemo(() => {
    if (groupFilter === 'all') return vehicles;
    return vehicles.filter((v) => v.group === groupFilter);
  }, [vehicles, groupFilter]);

  const currentIndex = Math.max(
    0,
    visibleVehicles.findIndex((v) => v.slug === activeSlug),
  );
  const currentVehicle = visibleVehicles[currentIndex] || vehicles[0];
  const isComingSoon = isVehicleComingSoon(currentVehicle);

  const handleFilterChange = (nextGroup: 'all' | VehicleGroup) => {
    setGroupFilter(nextGroup);
    const nextList =
      nextGroup === 'all' ? vehicles : vehicles.filter((v) => v.group === nextGroup);
    if (nextList.length > 0 && !nextList.some((v) => v.slug === activeSlug)) {
      onChangeActiveSlug(nextList[0].slug);
    }
  };

  const handlePrev = () => {
    const nextIdx = (currentIndex - 1 + visibleVehicles.length) % visibleVehicles.length;
    onChangeActiveSlug(visibleVehicles[nextIdx].slug);
  };

  const handleNext = () => {
    const nextIdx = (currentIndex + 1) % visibleVehicles.length;
    onChangeActiveSlug(visibleVehicles[nextIdx].slug);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 48) {
      if (delta < 0) handleNext();
      else handlePrev();
    }
  };

  const slideNum = String(currentIndex + 1).padStart(2, '0');
  const totalNum = String(visibleVehicles.length).padStart(2, '0');
  const rateDisplay = formatVehicleRateLabel(
    currentVehicle.pricing,
    locale,
    currentVehicle.status,
  );

  return (
    <section
      id="home"
      aria-label="Sahabat Holiday Vehicle Showcase"
      className="relative w-full overflow-hidden bg-[#C9D0D5]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Main Full-Screen Showroom Stage */}
      <div className="relative min-h-[100svh] max-w-[1440px] mx-auto flex flex-col justify-between pt-20 lg:pt-24 pb-24 md:pb-10 lg:pb-0">
        {/* Right-Side Diagonal Mountain Road Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 right-0 w-[48%] lg:w-[45%] hidden md:block z-0"
        >
          <div className="relative w-full h-full hero-diagonal-road overflow-hidden bg-[#303840]">
            <VehiclePicture
              src={HERO_ROAD_IMAGE}
              alt=""
              width={896}
              height={1200}
              loading="eager"
              fetchPriority="high"
              className="w-full h-[80%] object-cover object-center scale-105"
            />
            <div className="absolute inset-x-0 top-0 h-[80%] bg-gradient-to-b from-[#15191D]/45 via-[#15191D]/18 to-[#15191D]/60" />
            <div className="absolute inset-x-0 bottom-0 h-[24%] bg-[#303840]" />
          </div>
        </div>

        {/* Subtle silver diagonal wing on right edge for widescreen framing */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute inset-y-0 right-0 w-[10%] bg-[#C9D0D5]/88 z-[1]"
          style={{ clipPath: 'polygon(100% 0%, 100% 100%, 0% 100%, 62% 0%)' }}
        />

        {/* Mobile scenic ridge background behind controls */}
        <div
          aria-hidden="true"
          className="pointer-events-none md:hidden absolute inset-x-0 top-[40%] h-[290px] overflow-hidden z-0"
        >
          <VehiclePicture
            src={HERO_ROAD_IMAGE}
            alt=""
            width={896}
            height={1200}
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#C9D0D5] via-[#15191D]/45 to-[#C9D0D5]" />
        </div>

        {/* Top Inner Row: Category Filter + Clean Unboxed Price/Status Readout */}
        <div className="relative z-20 px-5 sm:px-8 lg:px-14 flex items-center justify-between gap-4 pt-2 lg:pl-[200px] lg:pr-[47%]">
          <div
            role="tablist"
            aria-label={dict.thumbnailLabel}
            className="flex items-center gap-4 sm:gap-6"
          >
            {(
              [
                { key: 'all', label: dict.filterAll },
                { key: 'mpv', label: dict.filterMpv },
                { key: 'van', label: dict.filterVan },
                { key: 'suv', label: dict.filterSuv },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={groupFilter === tab.key}
                onClick={() => handleFilterChange(tab.key)}
                className={`text-[11px] sm:text-[12px] tracking-[0.16em] uppercase pb-1 border-b transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15191D] ${
                  groupFilter === tab.key
                    ? 'text-[#15191D] font-semibold border-[#15191D]'
                    : 'text-[#303840]/75 hover:text-[#15191D] border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="text-right hidden sm:block">
            <p className="font-mono-num text-[12px] sm:text-[13px] font-semibold tracking-[0.06em] uppercase text-[#15191D] whitespace-nowrap">
              {rateDisplay}
            </p>
          </div>
        </div>

        {/* Left Vertical Vehicle Thumbnail Rail (Desktop) */}
        <aside
          aria-label={dict.thumbnailLabel}
          className="hidden lg:flex flex-col gap-2.5 absolute left-10 xl:left-12 top-1/2 -translate-y-1/2 z-20"
        >
          {visibleVehicles.map((vehicle) => {
            const active = vehicle.slug === currentVehicle.slug;
            const soon = isVehicleComingSoon(vehicle);
            return (
              <button
                key={vehicle.slug}
                type="button"
                onClick={() => onChangeActiveSlug(vehicle.slug)}
                aria-label={soon ? `${vehicle.name} (${dict.comingSoonBadge})` : vehicle.name}
                aria-current={active ? 'true' : undefined}
                className="group flex items-center gap-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15191D]"
              >
                <span
                  className={`w-[70px] h-[39px] flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${
                    vehicle.photoStyle === 'editorial'
                      ? 'rounded-[2px] overflow-hidden ring-1 ring-[#15191D]/20 bg-[#15191D]'
                      : ''
                  }`}
                >
                  <VehiclePicture
                    src={vehicle.sideImage}
                    alt={vehicle.name}
                    width={vehicle.sideImageWidth}
                    height={vehicle.sideImageHeight}
                    loading="eager"
                    className={
                      vehicle.photoStyle === 'editorial'
                        ? `w-full h-full object-cover ${vehicle.photoObjectPosition || 'object-center'} transition-opacity duration-200 ${
                            active ? 'opacity-100 ring-1 ring-white/40' : 'opacity-70 group-hover:opacity-100'
                          }`
                        : `w-full h-full object-contain transition-opacity duration-200 ${
                            active
                              ? 'opacity-100 drop-shadow-[0_4px_6px_rgba(21,25,29,0.28)]'
                              : 'opacity-55 group-hover:opacity-90'
                          }`
                    }
                  />
                </span>
                <span
                  className={`transition-all duration-200 flex items-center gap-2 ${
                    active ? 'opacity-100' : 'opacity-0 group-hover:opacity-80'
                  }`}
                >
                  <span className="w-3.5 h-px bg-[#15191D]" />
                  <span className="text-[10px] font-medium tracking-[0.08em] uppercase text-[#15191D] whitespace-nowrap">
                    {vehicle.heroTitleSecondary}
                    {soon ? ' · SOON' : ''}
                  </span>
                </span>
              </button>
            );
          })}
        </aside>

        {/* Center Main Vehicle Stage */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-10 lg:px-24 my-4 lg:my-0">
          {/* Oversized Thin Display Model Typography */}
          <div
            key={`title-${currentVehicle.slug}`}
            className={`animate-title-in w-full text-center pointer-events-none select-none z-0 ${
              currentVehicle.photoStyle === 'editorial'
                ? 'mb-3 sm:mb-4 lg:mb-4'
                : '-mb-5 sm:-mb-10 lg:-mb-14'
            }`}
          >
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 mb-2">
              <p className="text-[10px] sm:text-[11px] font-medium tracking-[0.2em] uppercase text-[#303840]">
                {dict.locationLabel} · {currentVehicle.categoryLabel[locale]}
              </p>
              {isComingSoon && (
                <span className="inline-flex items-center px-2.5 py-0.5 bg-[#15191D] text-white border border-white/25 text-[9px] sm:text-[10px] font-semibold tracking-[0.22em] uppercase">
                  {dict.comingSoonBadge}
                </span>
              )}
            </div>
            <p
              aria-hidden="false"
              className="font-display font-extralight uppercase text-white drop-shadow-[0_2px_18px_rgba(21,25,29,0.32)] tracking-[0.07em] leading-[0.94] text-[clamp(2.15rem,7vw,6.4rem)] whitespace-nowrap"
            >
              {currentVehicle.heroTitlePrimary}{' '}
              <span className="font-light">{currentVehicle.heroTitleSecondary}</span>
            </p>
          </div>

          {/* Active Hero Vehicle Visual: Framed 16:9 editorial photo or floating side cutout */}
          <div
            className={`relative z-10 w-full flex items-center justify-center ${
              currentVehicle.photoStyle === 'editorial' ? 'mt-0' : 'mt-2'
            }`}
          >
            {currentVehicle.photoStyle === 'editorial' ? (
              <div className="protected-media animate-vehicle-in relative w-full max-w-[640px] lg:max-w-[660px] aspect-[16/9] rounded-sm overflow-hidden shadow-[0_28px_60px_rgba(21,25,29,0.42)] ring-1 ring-white/25 bg-[#15191D]">
                <VehiclePicture
                  key={currentVehicle.slug}
                  src={currentVehicle.sideImage}
                  alt={currentVehicle.sideImageAlt[locale]}
                  width={currentVehicle.sideImageWidth}
                  height={currentVehicle.sideImageHeight}
                  loading="eager"
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 660px, 92vw"
                  className={`w-full h-full object-cover ${currentVehicle.photoObjectPosition || 'object-center'}`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#15191D]/30 via-transparent to-[#15191D]/15"
                />
                {isComingSoon && (
                  <span className="absolute top-3.5 right-3.5 z-20 inline-flex items-center px-3 py-1 bg-[#15191D]/90 backdrop-blur-sm text-white border border-white/25 rounded-[2px] text-[10px] font-semibold tracking-[0.2em] uppercase">
                    {dict.comingSoonBadge}
                  </span>
                )}
              </div>
            ) : (
              <div className="w-full max-w-[920px] flex items-center justify-center">
                <VehiclePicture
                  key={currentVehicle.slug}
                  src={currentVehicle.sideImage}
                  alt={currentVehicle.sideImageAlt[locale]}
                  width={currentVehicle.sideImageWidth}
                  height={currentVehicle.sideImageHeight}
                  loading="eager"
                  fetchPriority="high"
                  className="animate-vehicle-in w-full h-auto max-h-[34vh] sm:max-h-[44vh] lg:max-h-[48vh] object-contain drop-shadow-[0_22px_28px_rgba(21,25,29,0.34)]"
                />
              </div>
            )}
          </div>

          {/* Slim Prev / Next Arrows */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label={dict.prevSlide}
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 absolute left-4 lg:left-6 xl:left-[185px] top-1/2 -translate-y-1/2 text-[#15191D]/70 hover:text-[#15191D] bg-white/45 hover:bg-white/85 transition-colors cursor-pointer z-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15191D]"
          >
            <ChevronLeft className="w-6 h-6 stroke-[1.5]" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label={dict.nextSlide}
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 text-white bg-[#15191D]/45 hover:bg-[#15191D]/80 transition-colors cursor-pointer z-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronRight className="w-6 h-6 stroke-[1.5]" />
          </button>

          {/* Mobile Thumbnail & Status Strip */}
          <div className="sm:hidden mt-4 w-full flex flex-col items-center gap-3 z-20">
            <p className="font-mono-num text-[13px] font-semibold text-[#15191D] bg-white/95 px-3.5 py-1 shadow-sm uppercase tracking-[0.08em]">
              {rateDisplay}
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={dict.prevSlide}
                className="w-10 h-10 inline-flex items-center justify-center bg-white/95 text-[#15191D] border border-[#303840]/20 cursor-pointer shadow-sm"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="font-mono-num text-[13px] font-semibold tracking-[0.12em] text-white bg-[#15191D]/90 px-3.5 py-2 min-w-[78px] text-center">
                {slideNum} / {totalNum}
              </span>
              <button
                type="button"
                onClick={handleNext}
                aria-label={dict.nextSlide}
                className="w-10 h-10 inline-flex items-center justify-center bg-white/95 text-[#15191D] border border-[#303840]/20 cursor-pointer shadow-sm"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Primary Action CTAs directly below vehicle showcase */}
          <div className="relative z-20 mt-6 lg:mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onExploreFleet}
              className="px-6 py-3 bg-white hover:bg-[#F3F5F6] text-[#15191D] text-[11px] font-semibold tracking-[0.14em] uppercase border border-[#303840]/25 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15191D]"
            >
              {dict.exploreFleet}
            </button>
            {isComingSoon ? (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="px-6 py-3 bg-[#303840]/85 text-[#C9D0D5] text-[11px] font-semibold tracking-[0.14em] uppercase border border-[#15191D]/30 cursor-not-allowed whitespace-nowrap inline-flex items-center gap-2"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{dict.comingSoonCta}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onBookVehicle(currentVehicle)}
                className="px-6 py-3 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15191D]"
              >
                {dict.bookWhatsapp}
              </button>
            )}
          </div>
        </div>

        {/* Bottom Showroom Bar: Quick Links + Counter + Solid Charcoal Spec Panel */}
        <div className="relative z-20 mt-6 lg:mt-0 px-5 sm:px-8 lg:px-0 flex flex-col lg:flex-row lg:items-stretch justify-between gap-6">
          {/* Bottom-Left Quick Links + Giant Slide Counter */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-5 lg:gap-10 lg:pl-14 lg:pb-8">
            <div className="flex flex-col gap-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#15191D]">
              <button
                type="button"
                onClick={() => onOpenVehicleDetail(currentVehicle)}
                className="inline-flex items-center gap-1.5 hover:text-[#303840] transition-colors w-fit cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{dict.quickSpecs}</span>
              </button>
              <button
                type="button"
                onClick={onExploreFleet}
                className="inline-flex items-center gap-1.5 hover:text-[#303840] transition-colors w-fit cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{dict.quickFleet}</span>
              </button>
              {isComingSoon ? (
                <span className="inline-flex items-center gap-1.5 text-[#303840]/75 w-fit cursor-default">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{dict.comingSoonCta}</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onBookVehicle(currentVehicle)}
                  className="inline-flex items-center gap-1.5 hover:text-[#303840] transition-colors w-fit cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{dict.quickBook}</span>
                </button>
              )}
            </div>

            <div className="hidden sm:flex items-baseline gap-1.5 font-display select-none">
              <span className="text-[56px] lg:text-[68px] font-extralight leading-none text-[#15191D] tabular-nums">
                {slideNum}
              </span>
              <span className="text-[14px] font-mono-num text-[#303840] tracking-[0.06em]">
                / {totalNum}
              </span>
            </div>
          </div>

          {/* Center-Right Spec Metrics cleanly enclosed in solid #303840 charcoal container */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-[#303840] px-6 sm:px-10 py-6 lg:py-7 lg:min-w-[54%] text-white">
            {isComingSoon || !currentVehicle.specsVerified ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 sm:gap-10 flex-1">
                <div className="flex flex-col items-center text-center">
                  <Clock className="w-4 h-4 text-[#C9D0D5] mb-1.5 stroke-[1.5]" />
                  <span className="font-mono-num text-[13px] font-semibold uppercase tracking-[0.08em] whitespace-nowrap text-white">
                    {isComingSoon
                      ? dict.comingSoonBadge
                      : locale === 'id'
                        ? 'Tersedia'
                        : 'Available'}
                  </span>
                  <span className="text-[10px] tracking-[0.12em] uppercase text-[#C9D0D5] mt-0.5 leading-tight">
                    {dict.specStatus}
                  </span>
                </div>
                <div className="flex flex-col items-center text-center">
                  <Users className="w-4 h-4 text-[#C9D0D5] mb-1.5 stroke-[1.5]" />
                  <span className="font-mono-num text-[13px] font-semibold whitespace-nowrap text-white">
                    {isComingSoon
                      ? dict.specStatusPending
                      : locale === 'id'
                        ? 'Konfirmasi WA'
                        : 'Confirm WA'}
                  </span>
                  <span className="text-[10px] tracking-[0.12em] uppercase text-[#C9D0D5] mt-0.5 leading-tight">
                    {dict.specPassengers}
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-1 flex flex-col items-center text-center">
                  <Gauge className="w-4 h-4 text-[#C9D0D5] mb-1.5 stroke-[1.5]" />
                  <span className="font-mono-num text-[13px] font-semibold whitespace-nowrap text-white">
                    {isComingSoon
                      ? dict.specStatusPending
                      : locale === 'id'
                        ? 'Dengan Driver'
                        : 'With Driver'}
                  </span>
                  <span className="text-[10px] tracking-[0.12em] uppercase text-[#C9D0D5] mt-0.5 leading-tight">
                    {isComingSoon
                      ? dict.specTransmission
                      : locale === 'id'
                        ? 'Skema Layanan'
                        : 'Service Mode'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-5 sm:gap-10 flex-1">
                <div className="flex flex-col items-center text-center">
                  <Users className="w-4 h-4 text-[#C9D0D5] mb-1.5 stroke-[1.5]" />
                  <span className="font-mono-num text-[15px] font-semibold whitespace-nowrap text-white">
                    {currentVehicle.specs.passengers}
                  </span>
                  <span className="text-[10px] tracking-[0.12em] uppercase text-[#C9D0D5] mt-0.5 leading-tight">
                    {dict.specPassengers}
                  </span>
                </div>
                <div className="flex flex-col items-center text-center">
                  <Briefcase className="w-4 h-4 text-[#C9D0D5] mb-1.5 stroke-[1.5]" />
                  <span className="font-mono-num text-[14px] font-semibold whitespace-nowrap text-white">
                    {currentVehicle.specs.luggage[locale].split(' ')[0]}
                  </span>
                  <span className="text-[10px] tracking-[0.12em] uppercase text-[#C9D0D5] mt-0.5 leading-tight">
                    {dict.specLuggage}
                  </span>
                </div>
                <div className="flex flex-col items-center text-center">
                  <Gauge className="w-4 h-4 text-[#C9D0D5] mb-1.5 stroke-[1.5]" />
                  <span className="font-mono-num text-[13px] sm:text-[14px] font-semibold whitespace-nowrap text-white">
                    {currentVehicle.specs.transmission[locale].split(' ')[0]}
                  </span>
                  <span className="text-[10px] tracking-[0.12em] uppercase text-[#C9D0D5] mt-0.5 leading-tight">
                    {dict.specTransmission}
                  </span>
                </div>
              </div>
            )}

            {/* Bottom-Right Horizontal Progress Dashes */}
            <div
              className="hidden lg:flex items-center gap-1.5 lg:pr-6 shrink-0"
              aria-label={dict.thumbnailLabel}
            >
              {visibleVehicles.map((vehicle, idx) => {
                const active = idx === currentIndex;
                return (
                  <button
                    key={vehicle.slug}
                    type="button"
                    onClick={() => onChangeActiveSlug(vehicle.slug)}
                    aria-label={`${idx + 1}: ${vehicle.name}`}
                    className={`h-[2px] transition-all duration-300 cursor-pointer ${
                      active
                        ? 'w-9 bg-white'
                        : 'w-4 bg-[#A5B2BB]/55 hover:bg-white/85'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Verbatim Driver-Service-Only Editorial Bar */}
      <div className="bg-[#15191D] text-white border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-center sm:text-left">
          <p className="text-[12px] sm:text-[13px] font-medium tracking-[0.02em] text-[#FFFFFF]">
            {dict.driverOnlyBanner}
          </p>
          <span className="text-[11px] font-mono-num tracking-[0.1em] uppercase text-[#A5B2BB] whitespace-nowrap shrink-0">
            {dict.locationLabel}
          </span>
        </div>
      </div>
    </section>
  );
};
