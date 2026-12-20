import React from 'react';
import { ArrowLeft, ArrowRight, FileText, ShieldCheck } from 'lucide-react';
import {
  LEGAL_EFFECTIVE_DATE,
  MOU_DOC_VERSION,
  TERMS_DOC_VERSION,
  getMouContent,
  getTermsContent,
} from '../data/legalData';
import type { Locale, PageView } from '../types/rental';
import { buildAppRoute } from '../utils/bookingLogic';
import { PageHeader } from './PageHeader';

interface LegalPageProps {
  locale: Locale;
  onNavigateView: (view: PageView) => void;
}

export const TermsPage: React.FC<LegalPageProps> = ({ locale, onNavigateView }) => {
  const isId = locale === 'id';
  const terms = getTermsContent(locale);

  return (
    <>
      <PageHeader
        locale={locale}
        kicker={`${terms.kicker} · ${TERMS_DOC_VERSION}`}
        title={terms.title}
        subtitle={terms.subtitle}
        currentLabel={isId ? 'Syarat & Ketentuan' : 'Terms & Conditions'}
        variant="silver"
        onNavigateHome={() => onNavigateView('home')}
      />

      <article className="bg-white py-14 lg:py-20 border-b border-[#C9D0D5]">
        <div className="max-w-[960px] mx-auto px-5 sm:px-8 lg:px-10 space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#C9D0D5] text-[12px] text-[#303840]">
            <p className="inline-flex items-center gap-2 font-mono-num">
              <ShieldCheck className="w-4 h-4 text-[#15191D]" />
              <span>
                {isId ? 'Versi Dokumen:' : 'Document Version:'}{' '}
                <strong className="text-[#15191D]">{TERMS_DOC_VERSION}</strong> ·{' '}
                {isId ? 'Berlaku:' : 'Effective:'} {LEGAL_EFFECTIVE_DATE[locale]}
              </span>
            </p>
            <a
              href={buildAppRoute(locale, 'mou')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('mou');
              }}
              className="inline-flex items-center gap-1.5 font-semibold tracking-[0.12em] uppercase text-[#15191D] hover:text-[#303840] border-b border-[#15191D] pb-0.5"
            >
              <span>{isId ? 'Baca MOU Pemesanan' : 'Read Booking MOU'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-10">
            {terms.sections.map((section) => (
              <section
                key={section.code}
                id={`section-${section.code.toLowerCase()}`}
                className="space-y-4 pb-8 border-b border-[#C9D0D5]/80 last:border-b-0 last:pb-0"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-[12px] font-semibold bg-[#15191D] text-white px-2.5 py-1">
                    {section.code}
                  </span>
                  <h2 className="font-display text-[clamp(1.4rem,2.4vw,1.9rem)] font-light text-[#15191D]">
                    {section.title}
                  </h2>
                </div>

                {section.formula && (
                  <div className="bg-[#15191D] text-white p-5">
                    <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#C9D0D5]">
                      {section.formula.label}
                    </p>
                    <p className="mt-1 font-mono-num text-[15px] sm:text-[17px] font-semibold">
                      {section.formula.expression}
                    </p>
                  </div>
                )}

                <ol className="space-y-3 text-[15px] leading-relaxed text-[#303840]">
                  {section.items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3.5">
                      <span className="font-mono-num text-[11px] font-semibold text-[#15191D] bg-[#F4F6F7] border border-[#C9D0D5] w-6 h-6 shrink-0 inline-flex items-center justify-center mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>

          <div className="pt-8 border-t border-[#C9D0D5] flex flex-wrap items-center gap-3">
            <a
              href={buildAppRoute(locale, 'booking')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('booking');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#15191D] hover:bg-[#303840] text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isId ? 'Kembali ke Halaman Booking' : 'Go to Booking Page'}</span>
            </a>
            <a
              href={buildAppRoute(locale, 'pricelist')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('pricelist');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white border border-[#15191D] text-[#15191D] hover:bg-[#15191D] hover:text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <span>{isId ? 'Lihat Pricelist & Simulasi' : 'View Pricelist & Estimator'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </article>
    </>
  );
};

export const MouPage: React.FC<LegalPageProps> = ({ locale, onNavigateView }) => {
  const isId = locale === 'id';
  const mou = getMouContent(locale);

  const summaryRows = [
    mou.fieldLabels.customerName,
    mou.fieldLabels.customerPhone,
    mou.fieldLabels.vehicleName,
    mou.fieldLabels.orderDate,
    mou.fieldLabels.usageDate,
    mou.fieldLabels.agreedTotal,
    mou.fieldLabels.dpAmount,
    mou.fieldLabels.bookingFee,
    mou.fieldLabels.remainingPayment,
  ];

  return (
    <>
      <PageHeader
        locale={locale}
        kicker={`${mou.kicker} · ${MOU_DOC_VERSION}`}
        title={mou.title}
        subtitle={mou.disclaimerNote}
        currentLabel={isId ? 'MOU Pemesanan' : 'Booking MOU'}
        variant="charcoal"
        onNavigateHome={() => onNavigateView('home')}
      />

      <article className="bg-white py-14 lg:py-20 border-b border-[#C9D0D5]">
        <div className="max-w-[960px] mx-auto px-5 sm:px-8 lg:px-10 space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#C9D0D5] text-[12px] text-[#303840]">
            <p className="inline-flex items-center gap-2 font-mono-num">
              <FileText className="w-4 h-4 text-[#15191D]" />
              <span>
                {isId ? 'Versi Dokumen:' : 'Document Version:'}{' '}
                <strong className="text-[#15191D]">{MOU_DOC_VERSION}</strong> ·{' '}
                {isId ? 'Berlaku:' : 'Effective:'} {LEGAL_EFFECTIVE_DATE[locale]}
              </span>
            </p>
            <a
              href={buildAppRoute(locale, 'terms')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('terms');
              }}
              className="inline-flex items-center gap-1.5 font-semibold tracking-[0.12em] uppercase text-[#15191D] hover:text-[#303840] border-b border-[#15191D] pb-0.5"
            >
              <span>{isId ? 'Baca Syarat & Ketentuan' : 'Read Terms & Conditions'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#F4F6F7] border border-[#C9D0D5] p-6">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#303840]">
                {mou.partyFirstLabel}
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-[#15191D]">
                {mou.partyFirstDesc}
              </p>
            </div>
            <div className="bg-[#F4F6F7] border border-[#C9D0D5] p-6">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#303840]">
                {mou.partySecondLabel}
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-[#15191D]">
                {mou.partySecondDesc}
              </p>
            </div>
          </div>

          <div className="space-y-8">
            {mou.articles.map((article) => (
              <section
                key={article.number}
                id={`pasal-${article.number}`}
                className="space-y-3 pb-7 border-b border-[#C9D0D5]/80 last:border-b-0"
              >
                <h2 className="font-display text-[clamp(1.3rem,2.2vw,1.75rem)] font-medium text-[#15191D]">
                  {article.title}
                </h2>
                {article.paragraphs?.map((p, idx) => (
                  <p key={idx} className="text-[15px] leading-relaxed text-[#303840]">
                    {p}
                  </p>
                ))}
                {article.items && (
                  <ol className="space-y-2.5 text-[15px] leading-relaxed text-[#303840]">
                    {article.items.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="font-mono-num text-[11px] font-semibold text-[#15191D] bg-[#F4F6F7] border border-[#C9D0D5] w-6 h-6 shrink-0 inline-flex items-center justify-center mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            ))}
          </div>

          <section className="space-y-4">
            <h2 className="font-display text-[22px] font-light text-[#15191D]">
              {mou.summaryHeading}
            </h2>
            <dl className="border border-[#C9D0D5] divide-y divide-[#C9D0D5] text-[14px]">
              {summaryRows.map((label) => (
                <div
                  key={label}
                  className="px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 bg-white even:bg-[#F4F6F7]/60"
                >
                  <dt className="text-[#303840] font-medium">{label}</dt>
                  <dd className="text-[#303840]/75 italic">
                    {isId ? 'Diisi saat konfirmasi pemesanan' : 'Filled during booking confirmation'}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="bg-[#15191D] text-white p-5 text-[13px] leading-relaxed">
            {mou.disclaimerNote}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={buildAppRoute(locale, 'booking')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('booking');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#15191D] hover:bg-[#303840] text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isId ? 'Kembali ke Halaman Booking' : 'Go to Booking Page'}</span>
            </a>
            <a
              href={buildAppRoute(locale, 'pricelist')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('pricelist');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white border border-[#15191D] text-[#15191D] hover:bg-[#15191D] hover:text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <span>{isId ? 'Lihat Pricelist & Simulasi' : 'View Pricelist & Estimator'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </article>
    </>
  );
};
