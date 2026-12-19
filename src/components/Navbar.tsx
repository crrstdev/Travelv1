import React, { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { Locale } from '../types/rental';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  locale: Locale;
  isHeroOverlay: boolean;
  onChangeLocale: (next: Locale) => void;
  onNavigateHome: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenBooking: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  locale,
  isHeroOverlay,
  onChangeLocale,
  onNavigateHome,
  onNavigateSection,
  onOpenBooking,
}) => {
  const dict = TRANSLATIONS[locale].nav;
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const solid = scrolled || !isHeroOverlay || mobileOpen;

  const navItems: Array<{ label: string; action: () => void }> = [
    { label: dict.home, action: onNavigateHome },
    { label: dict.fleet, action: () => onNavigateSection('fleet') },
    { label: dict.services, action: () => onNavigateSection('services') },
    { label: dict.about, action: () => onNavigateSection('about') },
    { label: dict.contact, action: () => onNavigateSection('contact') },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        solid
          ? 'bg-white/96 backdrop-blur-md border-b border-[#C9D0D5]/70 shadow-[0_1px_16px_rgba(21,25,29,0.06)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 lg:h-20 flex items-center justify-between gap-4 lg:gap-8">
        {/* Brand Emblem */}
        <a
          href={`/${locale}/`}
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            onNavigateHome();
          }}
          className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#303840]"
          aria-label="Sahabat Holiday"
        >
          <BrandMark variant="dark" />
        </a>

        {/* Minimal single-line navigation */}
        <nav
          aria-label={dict.home}
          className="hidden lg:flex items-center gap-7"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className={`text-[12px] font-medium tracking-[0.12em] uppercase whitespace-nowrap shrink-0 py-1 border-b border-transparent transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#303840] ${
                solid
                  ? 'text-[#303840] hover:text-[#15191D] hover:border-[#15191D]'
                  : 'text-[#15191D] hover:text-[#303840] hover:border-[#15191D]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Controls: Language Switcher + WhatsApp Booking */}
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          <div
            role="group"
            aria-label={dict.languageLabel}
            className="flex items-center border border-[#303840]/30 bg-white/80 backdrop-blur-sm"
          >
            {(['id', 'en'] as const).map((langOption) => (
              <button
                key={langOption}
                type="button"
                onClick={() => onChangeLocale(langOption)}
                aria-pressed={locale === langOption}
                className={`px-2.5 py-1.5 text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#303840] ${
                  locale === langOption
                    ? 'bg-[#15191D] text-white'
                    : 'text-[#303840] hover:bg-[#C9D0D5]/50'
                }`}
              >
                {langOption.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenBooking}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#303840]"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{dict.whatsappBooking}</span>
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label={dict.languageLabel}
            className="flex items-center border border-[#303840]/30 bg-white/90"
          >
            {(['id', 'en'] as const).map((langOption) => (
              <button
                key={langOption}
                type="button"
                onClick={() => onChangeLocale(langOption)}
                aria-pressed={locale === langOption}
                className={`px-2 py-1.5 text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer ${
                  locale === langOption ? 'bg-[#15191D] text-white' : 'text-[#303840]'
                }`}
              >
                {langOption.toUpperCase()}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? dict.closeMenu : dict.openMenu}
            aria-expanded={mobileOpen}
            className="w-10 h-10 inline-flex items-center justify-center bg-white/90 border border-[#303840]/20 text-[#15191D] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#303840]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-[#C9D0D5]/70 px-5 py-5 space-y-4">
          <nav className="flex flex-col divide-y divide-[#C9D0D5]/50">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  item.action();
                }}
                className="py-3.5 text-left text-[13px] font-medium tracking-[0.12em] uppercase text-[#15191D] hover:text-[#303840] cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenBooking();
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#15191D] text-white text-[12px] font-semibold tracking-[0.12em] uppercase cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{dict.whatsappBooking}</span>
          </button>
        </div>
      )}
    </header>
  );
};
