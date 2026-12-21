import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gauge,
  MessageCircle,
  Plus,
  Users,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/fleetData';
import { TRANSLATIONS } from '../i18n/translations';
import type { FleetVehicle, Locale, VehicleGroup } from '../types/rental';
import {
  buildVehicleInfoInquiryWhatsAppUrl,
  formatVehicleRateLabel,
  isVehicleComingSoon,
} from '../utils/bookingLogic';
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

const AUTOPLAY_INTERVAL_MS = 5000;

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
  const [isInteracting, setIsInteracting] = useState(false);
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

  // 5-second autoplay (pauses while hovered/focused or if user prefers reduced motion)
  useEffect(() => {
    if (visibleVehicles.length <= 1 || isInteracting) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const nextIdx = (currentIndex + 1) % visibleVehicles.length;
      onChangeActiveSlug(visibleVehicles[nextIdx].slug);
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [visibleVehicles, currentIndex, isInteracting, onChangeActiveSlug]);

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
    setIsInteracting(true);
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const delta = e.changedTouches[0].clientX - touchStartX.current;
      touchStartX.current = null;
      if (Math.abs(delta) > 48) {
        if (delta < 0) handleNext();
        else handlePrev();
      }
    }
    setIsInteracting(false);
  };

  const slideNum = String(currentIndex + 1).padStart(2, '0');
  const totalNum = String(visibleVehicles.length).padStart(2, '0');
  const rateDisplay = formatVehicleRateLabel(
    currentVehicle.pricing,
    locale,
    currentVehicle.status,
  );

  const filterTabs: Array<{ key: 'all' | VehicleGroup; label: string }> = [
    { key: 'all', label: dict.filterAll },
    { key: 'mpv', label: dict.filterMpv },
    { key: 'van', label: dict.filterVan },
    { key: 'suv', label: dict.filterSuv },
    { key: 'hatchback', label: 'City Car' },
  ];

  return (
    <section
      id="home"
      aria-label="Sahabat Holiday Vehicle Showcase"
      className="relative w-full overflow-hidden bg-[#15191D] text-white"
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onFocusCapture={() => setIsInteracting(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsInteracting(false);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Desktop Seamless Full-Bleed Environmental Automotive Backdrop (Zero grey studio box) */}
      <div
        aria-hidden="true"
        className="protected-media hidden md:block absolute inset-0 z-0 overflow-hidden bg-[#15191D]"
      >
        <VehiclePicture
          key={`backdrop-${currentVehicle.slug}`}
          src={currentVehicle.sideImage}
          alt={currentVehicle.sideImageAlt[locale]}
          width={currentVehicle.sideImageWidth}
          height={currentVehicle.sideImageHeight}
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="animate-vehicle-in w-full h-full object-cover object-[50%_46%]"
        />
        {/* Subtle top gradient ensuring crisp white navbar, filter tabs, and headline contrast */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[44%] bg-gradient-to-b from-[#15191D]/84 via-[#15191D]/34 to-transparent" />
        {/* Soft left feather supporting the vertical model selector rail */}
        <div className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-[26%] bg-gradient-to-r from-[#15191D]/82 via-[#15191D]/30 to-transparent" />
        {/* Subtle signature right diagonal wing mirroring Sahabat Holiday luxury geometry */}
        <div
          className="pointer-events-none hidden xl:block absolute inset-y-0 right-0 w-[10%] bg-gradient-to-l from-[#15191D]/60 via-[#15191D]/20 to-transparent"
          style={{ clipPath: 'polygon(100% 0%, 100% 100%, 0% 100%, 58% 0%)' }}
        />
        {/* Seamless bottom gradient anchoring CTAs, counter, and spec bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-[#15191D]/92 via-[#15191D]/54 to-transparent" />
      </div>

      {/* Main Showroom Stage */}
      <div className="relative z-10 md:min-h-[calc(100svh-54px)] max-w-[1440px] mx-auto flex flex-col justify-between pt-16 lg:pt-[74px] pb-0">
        {/* Top Row: Category Filter + Clean Unboxed Rate / Status Readout */}
        <div className="relative z-20 px-4 sm:px-8 lg:px-14 flex flex-wrap items-center justify-between gap-3 pt-1 lg:pl-[190px]">
          <div
            role="tablist"
            aria-label={dict.thumbnailLabel}
            className="flex flex-wrap items-center gap-4 sm:gap-6"
          >
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={groupFilter === tab.key}
                onClick={() => handleFilterChange(tab.key)}
                className={`text-[10px] sm:text-[11px] tracking-[0.16em] uppercase pb-1 border-b transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                  groupFilter === tab.key
                    ? 'text-white font-semibold border-white'
                    : 'text-[#C9D0D5]/80 hover:text-white border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="text-right hidden sm:block">
            <p className="font-mono-num text-[12px] sm:text-[13px] font-semibold tracking-[0.06em] uppercase text-white whitespace-nowrap drop-shadow-[0_1px_8px_rgba(0,0,0,0.65)]">
              {rateDisplay}
            </p>
          </div>
        </div>

        {/* Desktop Model Headline anchored gracefully in upper sky headroom above vehicle roof */}
        <div
          key={`title-desktop-${currentVehicle.slug}`}
          className="animate-title-in hidden md:block w-full text-center pointer-events-none select-none z-10 mt-1 px-6"
        >
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 mb-1">
            <p className="text-[10px] sm:text-[11px] font-medium tracking-[0.22em] uppercase text-[#DFE4E8] drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]">
              {dict.locationLabel} · {currentVehicle.categoryLabel[locale]}
            </p>
            {isComingSoon && (
              <span className="inline-flex items-center px-2.5 py-0.5 bg-[#15191D]/90 backdrop-blur-sm text-white border border-white/30 rounded-[2px] text-[9px] sm:text-[10px] font-semibold tracking-[0.22em] uppercase">
                {dict.comingSoonBadge}
              </span>
            )}
          </div>
          <p
            aria-hidden="false"
            className="font-display font-extralight uppercase text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)] tracking-[0.08em] leading-[0.94] text-[clamp(2rem,4.9vw,4.65rem)] whitespace-nowrap"
          >
            {currentVehicle.heroTitlePrimary}{' '}
            <span className="font-light">{currentVehicle.heroTitleSecondary}</span>
          </p>
        </div>

        {/* Left Vertical Vehicle Thumbnail Rail (Desktop) */}
        <aside
          aria-label={dict.thumbnailLabel}
          className="hidden lg:flex flex-col gap-2 absolute left-8 xl:left-12 top-1/2 -translate-y-1/2 z-20"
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
                className="group flex items-center gap-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <span
                  className={`protected-media w-[70px] h-[39px] flex items-center justify-center rounded-[2px] overflow-hidden transition-all duration-200 ${
                    active
                      ? 'ring-2 ring-white scale-105 shadow-[0_6px_16px_rgba(0,0,0,0.5)]'
                      : 'opacity-65 ring-1 ring-white/25 group-hover:opacity-100 group-hover:scale-105'
                  }`}
                >
                  <VehiclePicture
                    src={vehicle.sideImage}
                    alt={vehicle.name}
                    width={vehicle.sideImageWidth}
                    height={vehicle.sideImageHeight}
                    loading={active ? 'eager' : 'lazy'}
                    sizes="70px"
                    className={`w-full h-full object-cover ${
                      vehicle.photoObjectPosition || 'object-center'
                    }`}
                  />
                </span>
                <span
                  className={`transition-all duration-200 flex items-center gap-2 ${
                    active ? 'opacity-100' : 'opacity-0 group-hover:opacity-85'
                  }`}
                >
                  <span className="w-3.5 h-px bg-white" />
                  <span className="text-[10px] font-medium tracking-[0.08em] uppercase text-white whitespace-nowrap drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                    {vehicle.heroTitleSecondary}
                    {soon ? ' · SOON' : ''}
                  </span>
                </span>
              </button>
            );
          })}
        </aside>

        {/* Mobile Full-Bleed Edge-to-Edge 16:9 Environmental Photo + Blended Masks (Zero box) */}
        <div className="md:hidden relative w-full mt-3">
          <div className="protected-media relative w-full aspect-[16/9] overflow-hidden bg-[#15191D]">
            <VehiclePicture
              key={`mobile-${currentVehicle.slug}`}
              src={currentVehicle.sideImage}
              alt={currentVehicle.sideImageAlt[locale]}
              width={currentVehicle.sideImageWidth}
              height={currentVehicle.sideImageHeight}
              loading="eager"
              fetchPriority="high"
              sizes="100vw"
              className={`animate-vehicle-in w-full h-full object-cover ${
                currentVehicle.photoObjectPosition || 'object-[50%_58%]'
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#15191D] via-[#15191D]/45 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#15191D] via-[#15191D]/50 to-transparent"
            />
            {isComingSoon && (
              <span className="absolute top-3 right-3 z-20 inline-flex items-center px-2.5 py-1 bg-[#15191D]/90 backdrop-blur-sm text-white border border-white/25 rounded-[2px] text-[10px] font-semibold tracking-[0.2em] uppercase">
                {dict.comingSoonBadge}
              </span>
            )}
          </div>

          <div
            key={`title-mobile-${currentVehicle.slug}`}
            className="animate-title-in px-5 pt-2 text-center"
          >
            <p className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#C9D0D5]">
              {dict.locationLabel} · {currentVehicle.categoryLabel[locale]}
            </p>
            <p className="mt-1 font-display font-light uppercase text-white tracking-[0.07em] leading-none text-[clamp(2rem,8.5vw,2.75rem)]">
              {currentVehicle.heroTitlePrimary}{' '}
              <span className="font-normal">{currentVehicle.heroTitleSecondary}</span>
            </p>
            <p className="mt-2 font-mono-num text-[12px] font-semibold text-[#C9D0D5] uppercase tracking-[0.08em]">
              {rateDisplay}
            </p>
          </div>
        </div>

        {/* Center Spacer & Prev / Next Arrows (Desktop stays clean so full vehicle shines in center) */}
        <div className="relative flex-1 flex flex-col justify-end items-center px-4 sm:px-10 lg:px-24 pb-4 md:pb-5">
          {/* Desktop Prev / Next Glass Arrows */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label={dict.prevSlide}
            className="hidden md:inline-flex items-center justify-center w-11 h-11 absolute left-4 lg:left-6 xl:left-[188px] top-1/2 -translate-y-1/2 text-white bg-[#15191D]/55 hover:bg-[#15191D]/85 backdrop-blur-md border border-white/20 transition-colors cursor-pointer z-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronLeft className="w-6 h-6 stroke-[1.5]" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label={dict.nextSlide}
            className="hidden md:inline-flex items-center justify-center w-11 h-11 absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 text-white bg-[#15191D]/55 hover:bg-[#15191D]/85 backdrop-blur-md border border-white/20 transition-colors cursor-pointer z-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronRight className="w-6 h-6 stroke-[1.5]" />
          </button>

          {/* Mobile Prev / Counter / Next Controls */}
          <div className="md:hidden mt-4 flex items-center justify-center gap-3 z-20">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={dict.prevSlide}
              className="w-10 h-10 inline-flex items-center justify-center bg-[#303840] text-white border border-white/20 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="font-mono-num text-[13px] font-semibold tracking-[0.12em] text-white bg-[#15191D] border border-white/20 px-4 py-2 min-w-[82px] text-center">
              {slideNum} / {totalNum}
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label={dict.nextSlide}
              className="w-10 h-10 inline-flex items-center justify-center bg-[#303840] text-white border border-white/20 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Primary Action CTAs anchored along lower edge */}
          <div className="relative z-20 mt-4 md:mt-0 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenVehicleDetail(currentVehicle)}
              className="px-6 py-3 bg-white hover:bg-[#DFE4E8] text-[#15191D] text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {locale === 'id' ? 'Detail Armada' : 'Vehicle Details'}
            </button>
            {isComingSoon ? (
              currentVehicle.slug === 'honda-brio' ? (
                <a
                  href={buildVehicleInfoInquiryWhatsAppUrl(
                    SITE_CONFIG.whatsappNumber,
                    currentVehicle.name,
                    locale,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-[#15191D]/85 hover:bg-[#303840] backdrop-blur-md text-white text-[11px] font-semibold tracking-[0.14em] uppercase border border-white/30 transition-colors whitespace-nowrap inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>
                    {locale === 'id' ? 'Tanyakan Informasi Armada' : 'Ask Fleet Information'}
                  </span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="px-6 py-3 bg-[#303840]/90 text-[#C9D0D5] text-[11px] font-semibold tracking-[0.14em] uppercase border border-white/20 cursor-not-allowed whitespace-nowrap inline-flex items-center gap-2"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{dict.comingSoonCta}</span>
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={() => onBookVehicle(currentVehicle)}
                className="px-6 py-3 bg-[#15191D]/90 hover:bg-[#303840] backdrop-blur-md text-white border border-white/30 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{dict.bookWhatsapp}</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Showroom Bar: Quick Links + Counter + Solid Charcoal Spec Panel */}
        <div className="relative z-20 px-5 sm:px-8 lg:px-0 flex flex-col lg:flex-row lg:items-stretch justify-between gap-6">
          {/* Bottom-Left Quick Links + Slide Counter */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-5 lg:gap-10 lg:pl-14 lg:pb-6">
            <div className="flex flex-col gap-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#DFE4E8]">
              <button
                type="button"
                onClick={() => onOpenVehicleDetail(currentVehicle)}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors w-fit cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{dict.quickSpecs}</span>
              </button>
              <button
                type="button"
                onClick={onExploreFleet}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors w-fit cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{dict.quickFleet}</span>
              </button>
              {isComingSoon ? (
                <span className="inline-flex items-center gap-1.5 text-[#A5B2BB] w-fit cursor-default">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{dict.comingSoonCta}</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onBookVehicle(currentVehicle)}
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors w-fit cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{dict.quickBook}</span>
                </button>
              )}
            </div>

            <div className="hidden sm:flex items-baseline gap-1.5 font-display select-none">
              <span className="text-[52px] lg:text-[62px] font-extralight leading-none text-white tabular-nums drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
                {slideNum}
              </span>
              <span className="text-[14px] font-mono-num text-[#C9D0D5] tracking-[0.06em]">
                / {totalNum}
              </span>
            </div>
          </div>

          {/* Center-Right Spec Metrics cleanly enclosed in signature #303840 charcoal container */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-[#303840]/95 backdrop-blur-md border-t border-white/10 px-6 sm:px-10 py-5 lg:py-6 lg:min-w-[54%] text-white">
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
      <div className="relative z-20 bg-[#15191D] text-white border-t border-white/10">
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
