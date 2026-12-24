import React from 'react';
import { MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '../data/fleetData';
import { PARTNERS } from '../data/partnersData';
import { TRANSLATIONS } from '../i18n/translations';
import type { FleetVehicle, Locale, PageView, PartnerItem } from '../types/rental';
import { buildAppRoute, isVehicleComingSoon } from '../utils/bookingLogic';
import { BrandMark } from './BrandMark';

interface SiteFooterProps {
  locale: Locale;
  activeView: PageView;
  vehicles: FleetVehicle[];
  onChangeLocale: (next: Locale) => void;
  onNavigateView: (view: PageView) => void;
  onSelectVehicle: (vehicle: FleetVehicle) => void;
  onOpenPartner: (partner: PartnerItem) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  locale,
  activeView,
  vehicles,
  onChangeLocale,
  onNavigateView,
  onSelectVehicle,
  onOpenPartner,
}) => {
  const dict = TRANSLATIONS[locale];
  const bookingHref = buildAppRoute(locale, 'booking');
  const navLinks: Array<{ view: PageView; label: string }> = [
    { view: 'home', label: locale === 'id' ? 'Beranda' : 'Home' },
    { view: 'fleet', label: locale === 'id' ? 'Armada' : 'Fleet' },
    { view: 'pricelist', label: 'Pricelist' },
    { view: 'estimator', label: locale === 'id' ? 'Estimasi Rental' : 'Rental Estimator' },
    { view: 'booking', label: 'Booking' },
    { view: 'articles', label: locale === 'id' ? 'Artikel' : 'Articles' },
    { view: 'about', label: locale === 'id' ? 'Tentang Kami' : 'About Us' },
    { view: 'contact', label: locale === 'id' ? 'Kontak' : 'Contact' },
    { view: 'terms', label: locale === 'id' ? 'Syarat & Ketentuan' : 'Terms & Conditions' },
    { view: 'mou', label: locale === 'id' ? 'MOU Pemesanan' : 'Booking MOU' },
  ];

  return (
    <>
      <footer className="bg-[#15191D] text-[#C9D0D5] pt-14 pb-24 lg:pb-12 border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="lg:col-span-3">
              <BrandMark variant="light" />
              <p className="mt-4 text-[13px] leading-relaxed text-[#A5B2BB] max-w-xs">
                {dict.footer.tagline}
              </p>
              <p className="mt-4 text-[11px] tracking-[0.12em] uppercase text-white/90">
                {dict.footer.driverSummary}
              </p>
            </div>

            <div className="lg:col-span-2">
              <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-white mb-4">
                {dict.footer.colNavigation}
              </h4>
              <ul className="space-y-2.5 text-[13px]">
                {navLinks.map((item) => (
                  <li key={item.view}>
                    <a
                      href={buildAppRoute(locale, item.view)}
                      aria-current={activeView === item.view ? 'page' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateView(item.view);
                      }}
                      className={
                        activeView === item.view
                          ? 'text-white font-semibold'
                          : 'hover:text-white transition-colors'
                      }
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-white mb-4">
                {dict.footer.colFleet}
              </h4>
              <ul className="space-y-2.5 text-[13px]">
                {vehicles.map((v) => (
                  <li key={v.slug}>
                    <a
                      href={buildAppRoute(locale, 'vehicle', v.slug)}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectVehicle(v);
                      }}
                      className="hover:text-white transition-colors inline-flex items-center gap-2"
                    >
                      <span>{v.name}</span>
                      {isVehicleComingSoon(v) && (
                        <span className="text-[9px] tracking-[0.14em] uppercase text-[#C9D0D5]/80">
                          {locale === 'id' ? '(Segera)' : '(Soon)'}
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-white mb-4">
                Our Partners
              </h4>
              <ul className="space-y-2.5 text-[13px]">
                <li>
                  <a
                    href={buildAppRoute(locale, 'partners')}
                    aria-current={activeView === 'partners' ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateView('partners');
                    }}
                    className={
                      activeView === 'partners'
                        ? 'text-white font-semibold'
                        : 'hover:text-white transition-colors'
                    }
                  >
                    Our Partners
                  </a>
                </li>
                {PARTNERS.map((p) => (
                  <li key={p.slug}>
                    <a
                      href={buildAppRoute(locale, 'partner', null, p.slug)}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenPartner(p);
                      }}
                      className="hover:text-white transition-colors"
                    >
                      {p.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-white mb-4">
                {dict.footer.colLanguage}
              </h4>
              <div className="flex flex-col gap-2 items-start text-[13px]">
                <a
                  href={buildAppRoute(
                    'id',
                    activeView === 'vehicle'
                      ? 'fleet'
                      : activeView === 'partner'
                        ? 'partners'
                        : activeView === 'article'
                          ? 'articles'
                          : activeView,
                  )}
                  onClick={(e) => {
                    e.preventDefault();
                    onChangeLocale('id');
                  }}
                  className={
                    locale === 'id'
                      ? 'text-white font-semibold'
                      : 'text-[#A5B2BB] hover:text-white'
                  }
                >
                  ID – Bahasa Indonesia
                </a>
                <a
                  href={buildAppRoute(
                    'en',
                    activeView === 'vehicle'
                      ? 'fleet'
                      : activeView === 'partner'
                        ? 'partners'
                        : activeView === 'article'
                          ? 'articles'
                          : activeView,
                  )}
                  onClick={(e) => {
                    e.preventDefault();
                    onChangeLocale('en');
                  }}
                  className={
                    locale === 'en'
                      ? 'text-white font-semibold'
                      : 'text-[#A5B2BB] hover:text-white'
                  }
                >
                  EN – English
                </a>
              </div>
            </div>
          </div>

          <div className="pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12px] text-[#A5B2BB]">
            <p>
              © {new Date().getFullYear()} {SITE_CONFIG.brandName}. {dict.footer.copyright}
            </p>
            <p className="font-mono-num">
              {SITE_CONFIG.domain} · {SITE_CONFIG.whatsappDisplay}
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky WhatsApp Booking Bar (links to /booking/) */}
      {activeView !== 'booking' && (
        <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#15191D]/96 backdrop-blur-md border-t border-white/15 px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-white truncate">
              {SITE_CONFIG.brandName}
            </p>
            <p className="text-[10px] text-[#A5B2BB] truncate">{dict.footer.driverSummary}</p>
          </div>
          <a
            href={bookingHref}
            onClick={(e) => {
              e.preventDefault();
              onNavigateView('booking');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white text-[#15191D] text-[11px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{locale === 'id' ? 'Pesan WhatsApp' : 'Book WhatsApp'}</span>
          </a>
        </div>
      )}
    </>
  );
};
