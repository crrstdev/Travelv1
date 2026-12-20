import React, { useState } from 'react';
import { ArrowRight, Check, Copy, Globe } from 'lucide-react';
import {
  PARTNERS,
  buildSahabatBacklinkSnippet,
  buildSahabatTextBacklinkSnippet,
} from '../data/partnersData';
import type { Locale, PageView, PartnerItem } from '../types/rental';
import { buildAppRoute } from '../utils/bookingLogic';
import { PageHeader } from './PageHeader';

interface PartnersDirectoryPageProps {
  locale: Locale;
  onNavigateView: (view: PageView) => void;
  onOpenPartner: (partner: PartnerItem) => void;
}

export const PartnersDirectoryPage: React.FC<PartnersDirectoryPageProps> = ({
  locale,
  onNavigateView,
  onOpenPartner,
}) => {
  const isId = locale === 'id';
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      // Clipboard ignored cleanly if browser blocks programmatic write
    }
  };

  return (
    <>
      <PageHeader
        locale={locale}
        kicker={isId ? 'Jaringan Kolaborasi' : 'Collaboration Network'}
        title="OUR PARTNERS"
        subtitle={
          isId
            ? 'Growing Together, Creating Better Experiences. Jelajahi profil partner yang tercantum dalam jaringan Sahabat Holiday.'
            : 'Growing Together, Creating Better Experiences. Explore the partner profiles featured in the Sahabat Holiday network.'
        }
        currentLabel={isId ? 'Our Partners' : 'Our Partners'}
        variant="silver"
        onNavigateHome={() => onNavigateView('home')}
      />

      {/* Partner Directory Grid */}
      <section className="bg-white py-16 lg:py-24 border-b border-[#C9D0D5]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {PARTNERS.map((partner) => {
              const profileHref = buildAppRoute(locale, 'partner', null, partner.slug);
              return (
                <article
                  key={partner.slug}
                  data-partner-card={partner.slug}
                  className="border border-[#C9D0D5] bg-white flex flex-col justify-between group hover:border-[#15191D] transition-colors"
                >
                  <div>
                    <a
                      href={profileHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenPartner(partner);
                      }}
                      className="protected-media h-52 px-8 flex items-center justify-center grayscale transition-all duration-500 ease-out group-hover:grayscale-0 overflow-hidden"
                      style={{ backgroundColor: partner.logoBgHex }}
                    >
                      <img
                        src={partner.logoUrl}
                        alt={partner.logoAlt[locale]}
                        width={partner.logoWidth}
                        height={partner.logoHeight}
                        loading="lazy"
                        draggable={false}
                        className="max-h-24 w-auto max-w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    </a>
                    <div className="p-7 space-y-3">
                      <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#303840]/80">
                        {partner.orderNumber} · {partner.category[locale]}
                      </p>
                      <h2 className="font-display text-[28px] font-medium text-[#15191D]">
                        <a
                          href={profileHref}
                          onClick={(e) => {
                            e.preventDefault();
                            onOpenPartner(partner);
                          }}
                          className="hover:text-[#303840]"
                        >
                          {partner.name}
                        </a>
                      </h2>
                      <p className="text-[15px] leading-relaxed text-[#303840]/90">
                        {partner.summary[locale]}
                      </p>
                      <p className="inline-flex items-center gap-2 text-[13px] font-mono-num text-[#303840] pt-1">
                        <Globe className="w-3.5 h-3.5" />
                        <span>{partner.websiteDisplay}</span>
                      </p>
                    </div>
                  </div>

                  <div className="px-7 pb-7 pt-2 flex flex-wrap gap-3">
                    <a
                      href={profileHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenPartner(partner);
                      }}
                      className="inline-flex items-center gap-2 px-5 py-3 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors"
                    >
                      <span>{isId ? 'Lihat Profil Partner' : 'View Partner Profile'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Official Partner Logo & Reciprocal Backlink HTML Snippet Kit */}
      <section className="bg-[#F4F6F7] py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 space-y-10">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-2">
              {isId ? 'Panduan Tautan Partner' : 'Partner Reference'}
            </p>
            <h2 className="font-display text-[clamp(1.7rem,2.8vw,2.4rem)] font-light text-[#15191D]">
              {isId
                ? 'Identitas Brand & Snippet Tautan Sahabat Holiday'
                : 'Sahabat Holiday Brand Identity & Link Snippets'}
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-[#303840]">
              {isId
                ? 'Seluruh logo resmi Sahabat Holiday dan partner ditampilkan hanya sebagai elemen visual dan tidak disediakan untuk diunduh langsung. Bagi partner yang ingin memasang tautan teks timbal balik menuju https://sahabatholiday.com/, silakan gunakan snippet HTML standar di bawah ini. Tautan hanya aktif apabila benar-benar dipasang pada website masing-masing partner.'
                : 'All official Sahabat Holiday and partner logos are displayed for visual reference only and are not offered for direct download. Partners who wish to display a reciprocal link to https://sahabatholiday.com/ may use the standard HTML snippets below. Links are only active once placed on each partner’s website.'}
            </p>
          </div>

          {/* Official Brand Logo Previews (Visual Only — No Download Controls) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-[#C9D0D5] p-6 flex flex-col justify-between gap-5">
              <div className="protected-media h-24 flex items-center justify-center bg-white border border-[#C9D0D5]/60 px-4">
                <img
                  src="/assets/sahabat-holiday-logo.svg"
                  alt="Sahabat Holiday – Premium Car Rental Malang"
                  width={248}
                  height={40}
                  draggable={false}
                  className="max-h-10 w-auto"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[12px] text-[#303840]">
                  {isId ? 'Identitas Visual · Latar Terang' : 'Brand Visual · Light Surface'}
                </span>
                <span className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#303840]/75">
                  {isId ? 'Hanya Tampilan' : 'Display Only'}
                </span>
              </div>
            </div>

            <div className="bg-white border border-[#C9D0D5] p-6 flex flex-col justify-between gap-5">
              <div className="protected-media h-24 flex items-center justify-center bg-[#15191D] px-4">
                <img
                  src="/assets/sahabat-holiday-logo-light.svg"
                  alt="Sahabat Holiday – Premium Car Rental Malang"
                  width={248}
                  height={40}
                  draggable={false}
                  className="max-h-10 w-auto"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[12px] text-[#303840]">
                  {isId ? 'Identitas Visual · Latar Gelap' : 'Brand Visual · Dark Surface'}
                </span>
                <span className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#303840]/75">
                  {isId ? 'Hanya Tampilan' : 'Display Only'}
                </span>
              </div>
            </div>
          </div>

          {/* Partner-Specific HTML Snippets */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {PARTNERS.map((partner) => {
              const snippet = buildSahabatBacklinkSnippet(partner);
              const textSnippet = buildSahabatTextBacklinkSnippet();
              return (
                <div
                  key={partner.slug}
                  className="bg-white border border-[#C9D0D5] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#C9D0D5]">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#303840]/75">
                        {isId ? 'Snippet untuk' : 'Snippet for'}
                      </p>
                      <h3 className="font-display text-[20px] font-medium text-[#15191D]">
                        {partner.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(partner.slug, snippet)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#15191D] text-[#15191D] hover:bg-[#15191D] hover:text-white text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
                    >
                      {copiedKey === partner.slug ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>{isId ? 'Disalin' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{isId ? 'Salin HTML' : 'Copy HTML'}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="bg-[#15191D] text-[#DFE4E8] p-4 text-[11px] leading-relaxed overflow-x-auto font-mono-num">
                    <code>{snippet}</code>
                  </pre>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#303840]">
                    <span className="truncate font-mono-num">{textSnippet}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(`${partner.slug}-txt`, textSnippet)}
                      className="text-[#15191D] font-semibold uppercase tracking-[0.08em] shrink-0 cursor-pointer hover:underline"
                    >
                      {copiedKey === `${partner.slug}-txt`
                        ? isId
                          ? 'Disalin'
                          : 'Copied'
                        : isId
                          ? 'Salin Teks'
                          : 'Copy Link'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
