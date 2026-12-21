import React, { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { Locale, PageView } from '../types/rental';
import { buildAppRoute } from '../utils/bookingLogic';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  locale: Locale;
  activeView: PageView;
  isHeroOverlay: boolean;
  onChangeLocale: (next: Locale) => void;
  onNavigateView: (view: PageView) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  locale,
  activeView,
  isHeroOverlay,
  onChangeLocale,
  onNavigateView,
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

  const isActive = (view: PageView) => {
    if (view === 'fleet') return activeView === 'fleet' || activeView === 'vehicle';
    if (view === 'articles') return activeView === 'articles' || activeView === 'article';
    return activeView === view;
  };

  const navItems: Array<{ view: PageView; label: string }> = [
    { view: 'home', label: locale === 'id' ? 'Beranda' : 'Home' },
    { view: 'fleet', label: locale === 'id' ? 'Armada' : 'Fleet' },
    { view: 'pricelist', label: 'Pricelist' },
    { view: 'booking', label: dict.booking },
    { view: 'articles', label: locale === 'id' ? 'Artikel' : 'Articles' },
    { view: 'about', label: locale === 'id' ? 'Tentang Kami' : 'About Us' },
    { view: 'contact', label: locale === 'id' ? 'Kontak' : 'Contact' },
  ];

  const bookingLabel = locale === 'id' ? 'Pesan WhatsApp' : 'WhatsApp Booking';
  const bookingHref = buildAppRoute(locale, 'booking');

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        solid
          ? 'bg-white/96 backdrop-blur-md border-b border-[#C9D0D5]/70 shadow-[0_1px_16px_rgba(21,25,29,0.06)]'
          : 'bg-white/90 backdrop-blur-md border-b border-[#C9D0D5]/60'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 lg:h-20 flex items-center justify-between gap-4 lg:gap-8">
        {/* Brand Emblem */}
        <a
          href={buildAppRoute(locale, 'home')}
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            onNavigateView('home');
          }}
          className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#303840]"
          aria-label="Sahabat Holiday"
        >
          <BrandMark variant="dark" />
        </a>

        {/* Multi-page navigation links with active indicator */}
        <nav aria-label={locale === 'id' ? 'Navigasi Utama' : 'Primary Navigation'} className="hidden lg:flex items-center gap-4 xl:gap-6">
          {navItems.map((item) => {
            const active = isActive(item.view);
            const href = buildAppRoute(locale, item.view);
            return (
              <a
                key={item.view}
                href={href}
                aria-current={active ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateView(item.view);
                }}
                className={`text-[12px] font-medium tracking-[0.12em] uppercase whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#303840] ${
                  active
                    ? 'border-[#15191D] text-[#15191D] font-semibold'
                    : 'border-transparent text-[#303840] hover:text-[#15191D] hover:border-[#303840]/40'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right Controls: Language Switcher + Booking CTA */}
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
                data-lang-switch={langOption}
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

          <a
            href={bookingHref}
            onClick={(e) => {
              e.preventDefault();
              onNavigateView('booking');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#303840]"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{bookingLabel}</span>
          </a>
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
                data-lang-switch-mobile={langOption}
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
            {navItems.map((item) => {
              const active = isActive(item.view);
              return (
                <a
                  key={item.view}
                  href={buildAppRoute(locale, item.view)}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileOpen(false);
                    onNavigateView(item.view);
                  }}
                  className={`py-3.5 text-left text-[13px] tracking-[0.12em] uppercase flex items-center justify-between ${
                    active ? 'font-bold text-[#15191D]' : 'font-medium text-[#303840]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="w-1.5 h-1.5 bg-[#15191D]" />}
                </a>
              );
            })}
          </nav>
          <a
            href={bookingHref}
            onClick={(e) => {
              e.preventDefault();
              setMobileOpen(false);
              onNavigateView('booking');
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#15191D] text-white text-[12px] font-semibold tracking-[0.12em] uppercase"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{bookingLabel}</span>
          </a>
        </div>
      )}
    </header>
  );
};
