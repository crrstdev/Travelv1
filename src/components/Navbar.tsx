import React, { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { Locale, PageView } from '../types/rental';
import { buildAppRoute } from '../utils/bookingLogic';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  locale: Locale;
  activeView: PageView;
  heroSurface?: 'dark' | 'light';
  onChangeLocale: (next: Locale) => void;
  onNavigateView: (view: PageView) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  locale,
  activeView,
  heroSurface = 'light',
  onChangeLocale,
  onNavigateView,
}) => {
  const dict = TRANSLATIONS[locale].nav;
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [activeView]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const isDarkSurface = scrolled || mobileOpen;
  const useLightInk = isDarkSurface || heroSurface === 'dark';

  const isActive = (view: PageView) => {
    if (view === 'fleet') return activeView === 'fleet' || activeView === 'vehicle';
    if (view === 'articles') return activeView === 'articles' || activeView === 'article';
    return activeView === view;
  };

  const navItems: Array<{ view: PageView; label: string }> = [
    { view: 'home', label: locale === 'id' ? 'Beranda' : 'Home' },
    { view: 'fleet', label: locale === 'id' ? 'Armada' : 'Fleet' },
    { view: 'pricelist', label: 'Pricelist' },
    { view: 'estimator', label: locale === 'id' ? 'Estimasi' : 'Estimator' },
    { view: 'booking', label: dict.booking },
    { view: 'articles', label: locale === 'id' ? 'Artikel' : 'Articles' },
    { view: 'about', label: locale === 'id' ? 'Tentang Kami' : 'About Us' },
    { view: 'contact', label: locale === 'id' ? 'Kontak' : 'Contact' },
  ];

  const bookingLabel = locale === 'id' ? 'Pesan WhatsApp' : 'WhatsApp Booking';
  const bookingHref = buildAppRoute(locale, 'booking');

  return (
    <header
      data-navbar-scrolled={scrolled ? 'true' : 'false'}
      data-navbar-surface={useLightInk ? 'light-ink' : 'dark-ink'}
      className={`fixed top-0 left-0 right-0 z-50 w-full border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-in-out motion-reduce:transition-none ${
        isDarkSurface
          ? 'bg-[#15191D]/88 backdrop-blur-xl border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.28)]'
          : 'bg-transparent border-transparent shadow-none'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 lg:h-20 flex items-center justify-between gap-4 xl:gap-6">
        {/* Brand Emblem */}
        <a
          href={buildAppRoute(locale, 'home')}
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            onNavigateView('home');
          }}
          className={`shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
            useLightInk ? 'focus-visible:ring-white/70' : 'focus-visible:ring-[#303840]'
          }`}
          aria-label="Sahabat Holiday"
        >
          <BrandMark variant={useLightInk ? 'light' : 'dark'} />
        </a>

        {/* Multi-page navigation links grouped cleanly after logo so homepage diagonal backdrop stays clear */}
        <nav
          aria-label={locale === 'id' ? 'Navigasi Utama' : 'Primary Navigation'}
          className="hidden xl:flex items-center gap-4 2xl:gap-5 mr-auto"
        >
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
                className={`text-[11px] 2xl:text-[12px] font-medium tracking-[0.08em] 2xl:tracking-[0.1em] uppercase whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors duration-300 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 ${
                  useLightInk
                    ? active
                      ? 'border-white text-white font-semibold focus-visible:ring-white/70'
                      : 'border-transparent text-white/80 hover:text-white hover:border-white/45 focus-visible:ring-white/70'
                    : active
                      ? 'border-[#15191D] text-[#15191D] font-semibold focus-visible:ring-[#303840]'
                      : 'border-transparent text-[#303840] hover:text-[#15191D] hover:border-[#303840]/40 focus-visible:ring-[#303840]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right Controls: Language Switcher + Booking CTA */}
        <div className="hidden xl:flex items-center gap-3 2xl:gap-4 shrink-0">
          <div
            role="group"
            aria-label={dict.languageLabel}
            className={`flex items-center border backdrop-blur-sm transition-colors duration-300 motion-reduce:transition-none ${
              useLightInk
                ? 'border-white/30 bg-white/10'
                : 'border-[#303840]/30 bg-white/70'
            }`}
          >
            {(['id', 'en'] as const).map((langOption) => (
              <button
                key={langOption}
                type="button"
                data-lang-switch={langOption}
                onClick={() => onChangeLocale(langOption)}
                aria-pressed={locale === langOption}
                className={`px-2.5 py-1.5 text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors duration-200 motion-reduce:transition-none cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  useLightInk
                    ? locale === langOption
                      ? 'bg-white text-[#15191D] focus-visible:ring-white/70'
                      : 'text-white/85 hover:bg-white/15 focus-visible:ring-white/70'
                    : locale === langOption
                      ? 'bg-[#15191D] text-white focus-visible:ring-[#303840]'
                      : 'text-[#303840] hover:bg-[#C9D0D5]/50 focus-visible:ring-[#303840]'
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
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors duration-300 motion-reduce:transition-none whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
              useLightInk
                ? 'bg-white text-[#15191D] hover:bg-[#DFE4E8] focus-visible:ring-white/70'
                : 'bg-[#15191D] text-white hover:bg-[#303840] focus-visible:ring-[#303840]'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{bookingLabel}</span>
          </a>
        </div>

        {/* Mobile Controls */}
        <div className="flex xl:hidden items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label={dict.languageLabel}
            className={`flex items-center border backdrop-blur-sm transition-colors duration-300 motion-reduce:transition-none ${
              useLightInk
                ? 'border-white/30 bg-white/10'
                : 'border-[#303840]/30 bg-white/70'
            }`}
          >
            {(['id', 'en'] as const).map((langOption) => (
              <button
                key={langOption}
                type="button"
                data-lang-switch-mobile={langOption}
                onClick={() => onChangeLocale(langOption)}
                aria-pressed={locale === langOption}
                className={`px-2 py-1.5 text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer transition-colors duration-200 motion-reduce:transition-none ${
                  useLightInk
                    ? locale === langOption
                      ? 'bg-white text-[#15191D]'
                      : 'text-white/85'
                    : locale === langOption
                      ? 'bg-[#15191D] text-white'
                      : 'text-[#303840]'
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
            className={`w-10 h-10 inline-flex items-center justify-center border backdrop-blur-sm cursor-pointer transition-colors duration-300 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 ${
              useLightInk
                ? 'bg-white/10 border-white/25 text-white hover:bg-white/20 focus-visible:ring-white/70'
                : 'bg-white/70 border-[#303840]/25 text-[#15191D] hover:bg-white focus-visible:ring-[#303840]'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer (Dark semi-transparent glassmorphic overlay for guaranteed readability) */}
      {mobileOpen && (
        <div
          data-mobile-drawer="open"
          className="xl:hidden bg-[#15191D]/95 backdrop-blur-xl border-t border-white/10 px-5 py-5 space-y-4 shadow-[0_16px_40px_rgba(0,0,0,0.35)]"
        >
          <nav
            aria-label={locale === 'id' ? 'Navigasi Mobile' : 'Mobile Navigation'}
            className="flex flex-col divide-y divide-white/10"
          >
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
                  className={`py-3.5 text-left text-[13px] tracking-[0.12em] uppercase flex items-center justify-between transition-colors motion-reduce:transition-none ${
                    active ? 'font-semibold text-white' : 'font-medium text-white/80 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="w-1.5 h-1.5 bg-white" />}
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
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-white hover:bg-[#DFE4E8] text-[#15191D] text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors motion-reduce:transition-none"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{bookingLabel}</span>
          </a>
        </div>
      )}
    </header>
  );
};
