import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { Locale } from '../types/rental';
import { buildAppRoute } from '../utils/bookingLogic';

interface PageHeaderProps {
  locale: Locale;
  kicker: string;
  title: string;
  subtitle: string;
  currentLabel: string;
  variant?: 'silver' | 'charcoal';
  onNavigateHome: () => void;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  locale,
  kicker,
  title,
  subtitle,
  currentLabel,
  variant = 'silver',
  onNavigateHome,
}) => {
  const isDark = variant === 'charcoal';
  const homeLabel = locale === 'id' ? 'Beranda' : 'Home';
  const homeHref = buildAppRoute(locale, 'home');

  return (
    <section
      className={`relative pt-24 lg:pt-28 pb-12 lg:pb-16 overflow-hidden border-b ${
        isDark
          ? 'bg-[#15191D] text-white border-white/10'
          : 'bg-gradient-to-br from-[#DFE4E8] via-[#C9D0D5] to-[#B7C1C8] text-[#15191D] border-[#C9D0D5]'
      }`}
    >
      {/* Signature Porsche-inspired diagonal geometric plane */}
      <div
        aria-hidden="true"
        className={`pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[34%] ${
          isDark ? 'bg-[#303840]/65' : 'bg-[#303840]/12'
        }`}
        style={{ clipPath: 'polygon(36% 0%, 100% 0%, 100% 100%, 0% 100%)' }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
        <nav
          aria-label="Breadcrumb"
          className={`flex items-center gap-2 text-[12px] mb-6 ${
            isDark ? 'text-[#C9D0D5]' : 'text-[#303840]'
          }`}
        >
          <a
            href={homeHref}
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className={isDark ? 'hover:text-white' : 'hover:text-[#15191D]'}
          >
            {homeLabel}
          </a>
          <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          <span className={isDark ? 'text-white font-medium' : 'text-[#15191D] font-medium'}>
            {currentLabel}
          </span>
        </nav>

        <p
          className={`text-[11px] font-semibold tracking-[0.22em] uppercase mb-3 ${
            isDark ? 'text-[#A5B2BB]' : 'text-[#303840]'
          }`}
        >
          {kicker}
        </p>
        <h1 className="font-display text-[clamp(2rem,4vw,3.5rem)] font-light leading-[1.06] tracking-[-0.02em] max-w-3xl text-balance">
          {title}
        </h1>
        <p
          className={`mt-4 text-[15px] sm:text-[16px] leading-relaxed max-w-2xl ${
            isDark ? 'text-[#DFE4E8]' : 'text-[#303840]/90'
          }`}
        >
          {subtitle}
        </p>
      </div>
    </section>
  );
};
