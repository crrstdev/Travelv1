import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { PARTNERS } from '../data/partnersData';
import type { Locale, PageView, PartnerItem } from '../types/rental';
import { buildAppRoute } from '../utils/bookingLogic';

interface PartnersSliderSectionProps {
  locale: Locale;
  onNavigateView: (view: PageView) => void;
  onOpenPartner: (partner: PartnerItem) => void;
}

export const PartnersSliderSection: React.FC<PartnersSliderSectionProps> = ({
  locale,
  onNavigateView,
  onOpenPartner,
}) => {
  const isId = locale === 'id';
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = PARTNERS.length;

  useEffect(() => {
    if (paused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % count);
  };

  // Build smooth rotated display order so both slides remain visible on desktop while advancing smoothly
  const orderedSlides = Array.from({ length: count }, (_, idx) => PARTNERS[(activeIndex + idx) % count]);

  return (
    <section
      id="our-partners"
      aria-label={isId ? 'Partner Kami' : 'Our Partners'}
      className="bg-[#F4F6F7] border-t border-[#C9D0D5] py-20 lg:py-24 overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#C9D0D5]">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#303840] mb-2">
              {isId ? 'Jaringan Kolaborasi' : 'Collaboration Network'}
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-light tracking-[0.04em] uppercase text-[#15191D]">
              OUR PARTNERS
            </h2>
            <p className="mt-2.5 text-[15px] text-[#303840]/85">
              Growing Together, Creating Better Experiences.
            </p>
          </div>

          <div className="flex items-center gap-4 self-start md:self-end">
            {/* Manual Carousel Arrows */}
            <div className="flex items-center border border-[#C9D0D5] bg-white">
              <button
                type="button"
                data-partner-prev="true"
                onClick={handlePrev}
                aria-label={isId ? 'Partner sebelumnya' : 'Previous partner'}
                className="w-11 h-11 inline-flex items-center justify-center text-[#15191D] hover:bg-[#15191D] hover:text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                data-partner-next="true"
                onClick={handleNext}
                aria-label={isId ? 'Partner berikutnya' : 'Next partner'}
                className="w-11 h-11 inline-flex items-center justify-center text-[#15191D] hover:bg-[#15191D] hover:text-white transition-colors border-l border-[#C9D0D5] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <a
              href={buildAppRoute(locale, 'partners')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('partners');
              }}
              className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] uppercase text-[#15191D] hover:text-[#303840] pb-1 border-b border-[#15191D] whitespace-nowrap"
            >
              <span>{isId ? 'Lihat Semua' : 'View All'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Horizontal Logo Slider Track */}
        <div className="mt-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 transition-all duration-500">
            {orderedSlides.map((partner, idx) => {
              const profileHref = buildAppRoute(locale, 'partner', null, partner.slug);
              return (
                <a
                  key={partner.slug}
                  href={profileHref}
                  data-partner-slide={partner.slug}
                  data-slide-position={idx}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenPartner(partner);
                  }}
                  className="group bg-white border border-[#C9D0D5] hover:border-[#15191D] transition-all duration-300 flex flex-col overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15191D]"
                >
                  {/* Seamless Official Logo Stage: Grayscale by default -> Full Color on Hover */}
                  <div
                    className="protected-media h-44 sm:h-48 px-6 sm:px-8 flex items-center justify-center grayscale transition-all duration-500 ease-out group-hover:grayscale-0 overflow-hidden"
                    style={{ backgroundColor: partner.logoBgHex }}
                  >
                    <img
                      src={partner.logoUrl}
                      alt={partner.logoAlt[locale]}
                      width={partner.logoWidth}
                      height={partner.logoHeight}
                      loading="lazy"
                      draggable={false}
                      className="max-h-20 sm:max-h-24 w-auto max-w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </div>

                  {/* Minimal Editorial Caption */}
                  <div className="px-5 sm:px-6 py-5 flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between border-t border-[#C9D0D5]/70 bg-white">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#303840]/75">
                        {partner.orderNumber} · {partner.category[locale]}
                      </p>
                      <h3 className="font-display text-[20px] font-medium text-[#15191D] mt-0.5 leading-snug">
                        {partner.name}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#303840] group-hover:text-[#15191D] shrink-0 transition-colors">
                      <span>{isId ? 'Profil Partner' : 'Partner Profile'}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>

          {/* Minimal Slide Indicators */}
          <div className="mt-6 flex items-center justify-center gap-2">
            {PARTNERS.map((partner, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={partner.slug}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`${isId ? 'Tampilkan' : 'Show'} ${partner.name}`}
                  aria-pressed={active}
                  className={`h-[3px] transition-all duration-300 cursor-pointer ${
                    active ? 'w-10 bg-[#15191D]' : 'w-5 bg-[#A5B2BB] hover:bg-[#303840]'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
