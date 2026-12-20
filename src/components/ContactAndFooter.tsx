import React from 'react';
import { Clock, Globe, MapPin, MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '../data/fleetData';
import { TRANSLATIONS } from '../i18n/translations';
import type { FleetVehicle, Locale } from '../types/rental';
import { buildAppRoute, buildSimpleWhatsAppUrl, isVehicleComingSoon } from '../utils/bookingLogic';
import { BrandMark } from './BrandMark';

interface ContactAndFooterProps {
  locale: Locale;
  vehicles: FleetVehicle[];
  onChangeLocale: (next: Locale) => void;
  onNavigateHome: () => void;
  onNavigateSection: (sectionId: string) => void;
  onSelectVehicle: (vehicle: FleetVehicle) => void;
}

export const ContactAndFooter: React.FC<ContactAndFooterProps> = ({
  locale,
  vehicles,
  onChangeLocale,
  onNavigateHome,
  onNavigateSection,
  onSelectVehicle,
}) => {
  const dict = TRANSLATIONS[locale];
  const directWaUrl = buildSimpleWhatsAppUrl(SITE_CONFIG.whatsappNumber, locale);

  return (
    <>
      {/* Contact & Terms Band */}
      <section
        id="contact"
        className="bg-[#303840] text-white py-20 lg:py-24"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#C9D0D5] mb-3">
                {dict.contact.kicker}
              </p>
              <h2 className="font-display text-[clamp(1.9rem,3.2vw,2.8rem)] font-light leading-[1.1] text-white text-balance">
                {dict.contact.title}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[#DFE4E8] max-w-xl">
                {dict.contact.subtitle}
              </p>

              <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-white/15 pt-7">
                <div>
                  <dt className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] uppercase text-[#A5B2BB]">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{dict.contact.labelWhatsapp}</span>
                  </dt>
                  <dd className="font-mono-num text-[15px] text-white mt-1.5">
                    {SITE_CONFIG.whatsappDisplay}
                  </dd>
                </div>
                <div>
                  <dt className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] uppercase text-[#A5B2BB]">
                    <Globe className="w-3.5 h-3.5" />
                    <span>{dict.contact.labelDomain}</span>
                  </dt>
                  <dd className="text-[15px] text-white mt-1.5">
                    {SITE_CONFIG.domain}
                  </dd>
                </div>
                <div>
                  <dt className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] uppercase text-[#A5B2BB]">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{dict.contact.labelLocation}</span>
                  </dt>
                  <dd className="text-[14px] text-white mt-1.5">
                    {SITE_CONFIG.cityLabel[locale]}
                  </dd>
                </div>
                <div>
                  <dt className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] uppercase text-[#A5B2BB]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{dict.contact.labelHours}</span>
                  </dt>
                  <dd className="text-[14px] text-white mt-1.5">
                    {dict.contact.hoursValue}
                  </dd>
                </div>
              </dl>

              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2.5 px-7 py-3.5 bg-white hover:bg-[#DFE4E8] text-[#15191D] text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{dict.contact.chatWhatsapp}</span>
              </a>
            </div>

            {/* Terms & Conditions */}
            <div className="lg:col-span-6 bg-[#15191D] p-7 sm:p-9 border border-white/10">
              <h3 className="font-display text-[22px] font-light text-white pb-4 border-b border-white/15">
                {dict.contact.termsTitle}
              </h3>
              <ul className="mt-5 space-y-3.5">
                {dict.contact.termsItems.map((term, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-[13px] leading-relaxed text-[#DFE4E8]"
                  >
                    <span className="font-mono-num text-[11px] text-[#A5B2BB] mt-0.5 shrink-0">
                      0{idx + 1}
                    </span>
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Luxury Minimal Footer */}
      <footer className="bg-[#15191D] text-[#C9D0D5] pt-14 pb-24 lg:pb-12 border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="lg:col-span-4">
              <BrandMark variant="light" />
              <p className="mt-4 text-[13px] leading-relaxed text-[#A5B2BB] max-w-xs">
                {dict.footer.tagline}
              </p>
              <p className="mt-4 text-[11px] tracking-[0.12em] uppercase text-white/90">
                {dict.footer.driverSummary}
              </p>
            </div>

            <div className="lg:col-span-3">
              <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-white mb-4">
                {dict.footer.colNavigation}
              </h4>
              <ul className="space-y-2.5 text-[13px]">
                <li>
                  <button type="button" onClick={onNavigateHome} className="hover:text-white cursor-pointer">
                    {dict.nav.home}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('fleet')} className="hover:text-white cursor-pointer">
                    {dict.nav.fleet}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('services')} className="hover:text-white cursor-pointer">
                    {dict.nav.services}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('about')} className="hover:text-white cursor-pointer">
                    {dict.nav.about}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('booking')} className="hover:text-white cursor-pointer">
                    {dict.nav.whatsappBooking}
                  </button>
                </li>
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
                          (Soon)
                        </span>
                      )}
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
                  href="/id/"
                  onClick={(e) => {
                    e.preventDefault();
                    onChangeLocale('id');
                  }}
                  className={locale === 'id' ? 'text-white font-semibold' : 'text-[#A5B2BB] hover:text-white'}
                >
                  ID – Bahasa Indonesia
                </a>
                <a
                  href="/en/"
                  onClick={(e) => {
                    e.preventDefault();
                    onChangeLocale('en');
                  }}
                  className={locale === 'en' ? 'text-white font-semibold' : 'text-[#A5B2BB] hover:text-white'}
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

      {/* Mobile Sticky WhatsApp Booking Bar (respecting <= 15% mobile height budget) */}
      <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#15191D]/96 backdrop-blur-md border-t border-white/15 px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-white truncate">
            {SITE_CONFIG.brandName}
          </p>
          <p className="text-[10px] text-[#A5B2BB] truncate">
            {dict.footer.driverSummary}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateSection('booking')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white text-[#15191D] text-[11px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>{dict.footer.stickyWhatsapp}</span>
        </button>
      </div>
    </>
  );
};
