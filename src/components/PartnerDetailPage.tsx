import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { PARTNERS, buildSahabatBacklinkSnippet } from '../data/partnersData';
import type { Locale, PageView, PartnerItem } from '../types/rental';
import { buildAppRoute } from '../utils/bookingLogic';

interface PartnerDetailPageProps {
  locale: Locale;
  partner: PartnerItem;
  onNavigateView: (view: PageView) => void;
  onOpenPartner: (partner: PartnerItem) => void;
}

export const PartnerDetailPage: React.FC<PartnerDetailPageProps> = ({
  locale,
  partner,
  onNavigateView,
  onOpenPartner,
}) => {
  const isId = locale === 'id';
  const [copied, setCopied] = useState(false);

  const otherPartners = PARTNERS.filter((p) => p.slug !== partner.slug);
  const homeHref = buildAppRoute(locale, 'home');
  const partnersHref = buildAppRoute(locale, 'partners');
  const snippet = buildSahabatBacklinkSnippet(partner);

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard restriction cleanly
    }
  };

  return (
    <article className="pt-16 lg:pt-20 bg-white">
      {/* Breadcrumb & Diagonal Automotive Header */}
      <header className="relative bg-[#C9D0D5] overflow-hidden border-b border-[#A5B2BB]/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[44%] bg-[#303840]/14"
          style={{ clipPath: 'polygon(30% 0%, 100% 0%, 100% 100%, 0% 100%)' }}
        />

        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-12 lg:py-16">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[12px] text-[#303840] mb-6"
          >
            <a
              href={homeHref}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('home');
              }}
              className="hover:text-[#15191D] transition-colors"
            >
              {isId ? 'Beranda' : 'Home'}
            </a>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <a
              href={partnersHref}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('partners');
              }}
              className="hover:text-[#15191D] transition-colors"
            >
              Our Partners
            </a>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="font-semibold text-[#15191D]">{partner.name}</span>
          </nav>

          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-2">
            {partner.orderNumber} · {partner.category[locale]}
          </p>
          <h1 className="font-display text-[clamp(2rem,4.5vw,3.8rem)] font-light leading-[1.06] text-[#15191D]">
            {partner.name}
          </h1>
          <p className="mt-4 text-[15px] sm:text-[16px] leading-relaxed text-[#303840] max-w-2xl">
            {partner.summary[locale]}
          </p>
        </div>
      </header>

      {/* Main Partner Profile Content */}
      <section className="py-16 lg:py-24 border-b border-[#C9D0D5]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Official Partner Logo Showcase & Direct Link Card */}
          <div className="lg:col-span-5 space-y-6">
            <div
              className="protected-media aspect-[16/9] border border-[#C9D0D5] flex items-center justify-center p-10 overflow-hidden"
              style={{ backgroundColor: partner.logoBgHex }}
            >
              <img
                src={partner.logoUrl}
                alt={partner.logoAlt[locale]}
                width={partner.logoWidth}
                height={partner.logoHeight}
                draggable={false}
                className="max-h-28 w-auto max-w-full object-contain"
              />
            </div>

            <div className="bg-[#F4F6F7] border border-[#C9D0D5] p-6 space-y-4">
              <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#C9D0D5]">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#303840]/75">
                    {isId ? 'Kategori Partner' : 'Partner Category'}
                  </p>
                  <p className="font-display text-[19px] font-medium text-[#15191D] mt-0.5">
                    {partner.category[locale]}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#303840]/75">
                  {isId ? 'Website Resmi' : 'Official Website'}
                </p>
                <a
                  href={partner.websiteUrl}
                  target="_blank"
                  rel="noopener"
                  className="mt-1 inline-flex items-center gap-2 font-mono-num text-[14px] font-semibold text-[#15191D] hover:underline break-all"
                >
                  <Globe className="w-4 h-4 shrink-0 text-[#303840]" />
                  <span>{partner.websiteUrl}</span>
                </a>
              </div>

              <a
                href={partner.websiteUrl}
                target="_blank"
                rel="noopener"
                data-visit-partner={partner.slug}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#15191D] hover:bg-[#303840] text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
              >
                <span>{partner.visitLabel}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right: Description, Partnership Information, & Back Links */}
          <div className="lg:col-span-7 space-y-10">
            <div className="space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840]">
                {isId ? 'Profil Partner' : 'Partner Overview'}
              </p>
              <h2 className="font-display text-[clamp(1.6rem,2.6vw,2.2rem)] font-light text-[#15191D]">
                {isId ? `Tentang ${partner.name}` : `About ${partner.name}`}
              </h2>
              <p className="text-[15px] leading-relaxed text-[#303840]/95">
                {partner.description[locale]}
              </p>
            </div>

            <div className="bg-[#15191D] text-white p-6 sm:p-7 flex items-start gap-4">
              <ShieldCheck className="w-5 h-5 text-[#C9D0D5] shrink-0 mt-0.5" />
              <div className="space-y-2">
                <h3 className="font-display text-[20px] font-medium">
                  {isId ? 'Informasi Kemitraan' : 'Partnership Information'}
                </h3>
                <p className="text-[14px] leading-relaxed text-[#DFE4E8]">
                  {partner.partnershipInfo[locale]}
                </p>
              </div>
            </div>

            {/* Reciprocal Backlink Snippet for this Partner */}
            <div className="border border-[#C9D0D5] bg-[#F4F6F7] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#303840]/75">
                    {isId ? 'Snippet Tautan Timbal Balik (Opsional)' : 'Reciprocal Link Snippet (Optional)'}
                  </p>
                  <h3 className="font-display text-[19px] font-medium text-[#15191D]">
                    {isId
                      ? `Badge HTML Sahabat Holiday untuk ${partner.name}`
                      : `Sahabat Holiday HTML Badge for ${partner.name}`}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleCopySnippet}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#15191D] text-[#15191D] hover:bg-[#15191D] hover:text-white text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{isId ? 'Disalin' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{isId ? 'Salin Snippet' : 'Copy Snippet'}</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="bg-[#15191D] text-[#DFE4E8] p-4 text-[11px] leading-relaxed overflow-x-auto font-mono-num">
                <code>{snippet}</code>
              </pre>
            </div>

            {/* Back to Sahabat Holiday Navigation */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={partnersHref}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateView('partners');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#15191D] text-[#15191D] hover:bg-[#15191D] hover:text-white text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isId ? 'Semua Partner' : 'All Partners'}</span>
              </a>
              <a
                href={homeHref}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateView('home');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9D0D5] text-[#303840] hover:border-[#15191D] hover:text-[#15191D] text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors"
              >
                <span>{isId ? 'Kembali ke Sahabat Holiday' : 'Back to Sahabat Holiday'}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Other Partners */}
      {otherPartners.length > 0 && (
        <section className="bg-[#F4F6F7] py-14 lg:py-20">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-6">
              {isId ? 'Partner Lainnya' : 'Other Partner'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {otherPartners.map((other) => (
                <a
                  key={other.slug}
                  href={buildAppRoute(locale, 'partner', null, other.slug)}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenPartner(other);
                  }}
                  className="group bg-white border border-[#C9D0D5] hover:border-[#15191D] p-6 flex items-center justify-between gap-6 transition-colors"
                >
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#303840]/75">
                      {other.category[locale]}
                    </p>
                    <h3 className="font-display text-[22px] font-medium text-[#15191D] mt-1">
                      {other.name}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#15191D] shrink-0">
                    <span>{isId ? 'Lihat' : 'View'}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
};
