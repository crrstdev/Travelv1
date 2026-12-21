import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  FileText,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import {
  LEGAL_EFFECTIVE_DATE,
  MOU_DOC_VERSION,
  TERMS_DOC_VERSION,
  getMouContent,
  getTermsContent,
} from '../data/legalData';
import type { Locale, PageView } from '../types/rental';
import { buildAppRoute } from '../utils/bookingLogic';
import { loadSessionConsent, hasFullConsent } from '../utils/consentStorage';
import { PageHeader } from './PageHeader';

interface LegalPageProps {
  locale: Locale;
  onNavigateView: (view: PageView) => void;
}

export const TermsPage: React.FC<LegalPageProps> = ({ locale, onNavigateView }) => {
  const isId = locale === 'id';
  const terms = getTermsContent(locale);

  // On mobile, expand Pasal 1 & Pasal 5 initially so visitors immediately see general & BBM policies,
  // while desktop renders every article open via `md:block`.
  const [openCodes, setOpenCodes] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    terms.sections.forEach((sec, idx) => {
      initial[sec.code] = idx === 0 || idx === 4 || idx === 7;
    });
    return initial;
  });

  const allExpanded = terms.sections.every((s) => Boolean(openCodes[s.code]));

  const toggleSection = (code: string) => {
    setOpenCodes((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  const toggleAll = () => {
    const nextState = !allExpanded;
    const updated: Record<string, boolean> = {};
    terms.sections.forEach((s) => {
      updated[s.code] = nextState;
    });
    setOpenCodes(updated);
  };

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
            <div className="no-print flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                data-print-doc="terms"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#15191D] bg-white hover:bg-[#15191D] hover:text-white text-[#15191D] text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isId ? 'Cetak / Simpan PDF' : 'Print / Save PDF'}</span>
              </button>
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
          </div>

          {/* Mobile Accordion Controls */}
          <div className="no-print flex md:hidden items-center justify-between gap-3 bg-[#F4F6F7] border border-[#C9D0D5] px-4 py-3">
            <span className="text-[12px] font-medium text-[#303840]">
              {isId ? '13 Pasal Ketentuan Layanan' : '13 Service Articles'}
            </span>
            <button
              type="button"
              onClick={toggleAll}
              data-accordion-toggle-all="terms"
              className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#15191D] border-b border-[#15191D] cursor-pointer"
            >
              {allExpanded
                ? isId
                  ? 'Tutup Semua'
                  : 'Collapse All'
                : isId
                  ? 'Buka Semua'
                  : 'Expand All'}
            </button>
          </div>

          <div className="space-y-6 md:space-y-10">
            {terms.sections.map((section, idx) => {
              const isOpen = Boolean(openCodes[section.code]);
              const panelId = `terms-panel-${idx + 1}`;
              return (
                <section
                  key={section.code}
                  id={`pasal-${idx + 1}`}
                  data-legal-article={section.code}
                  className="border border-[#C9D0D5] md:border-0 md:border-b md:border-[#C9D0D5]/80 md:pb-8 md:last:border-b-0 md:last:pb-0"
                >
                  {/* Desktop Static Heading */}
                  <div className="hidden md:flex items-baseline gap-3 mb-4">
                    <span className="font-mono-num text-[11px] font-semibold tracking-[0.12em] bg-[#15191D] text-white px-2.5 py-1 shrink-0">
                      {section.code}
                    </span>
                    <h2 className="font-display text-[clamp(1.35rem,2.3vw,1.8rem)] font-light text-[#15191D]">
                      {section.title}
                    </h2>
                  </div>

                  {/* Mobile Accordion Button */}
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleSection(section.code)}
                    className="md:hidden w-full flex items-center justify-between gap-3 px-4 py-4 bg-[#F4F6F7] text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono-num text-[10px] font-semibold bg-[#15191D] text-white px-2 py-0.5 shrink-0">
                        {section.code}
                      </span>
                      <h2 className="font-display text-[17px] font-medium text-[#15191D] leading-snug">
                        {section.title}
                      </h2>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#15191D] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#15191D] shrink-0" />
                    )}
                  </button>

                  {/* Collapsible Content (Always visible on desktop md+ and @media print) */}
                  <div
                    id={panelId}
                    data-accordion-panel="true"
                    className={`${isOpen ? 'block' : 'hidden'} md:block px-4 pb-5 pt-4 md:p-0 space-y-4`}
                  >
                    {section.highlight && (
                      <div className="bg-[#15191D] text-white p-5 border-l-4 border-l-[#C9D0D5]">
                        <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#C9D0D5]">
                          {section.highlight.label}
                        </p>
                        <p className="mt-1.5 text-[14px] sm:text-[15px] leading-relaxed font-medium text-white">
                          “{section.highlight.text}”
                        </p>
                      </div>
                    )}

                    {section.table && (
                      <div className="border border-[#C9D0D5] overflow-x-auto">
                        <table className="w-full border-collapse text-left text-[13px] sm:text-[14px]">
                          <thead className="bg-[#15191D] text-white">
                            <tr className="text-[10px] font-semibold tracking-[0.14em] uppercase">
                              <th scope="col" className="py-3 px-4">
                                {section.table.headers[0]}
                              </th>
                              <th scope="col" className="py-3 px-4">
                                {section.table.headers[1]}
                              </th>
                              <th scope="col" className="py-3 px-4">
                                {section.table.headers[2]}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#C9D0D5]">
                            {section.table.rows.map((row) => (
                              <tr key={row.vehicle} className="bg-white even:bg-[#F4F6F7]/70">
                                <td className="py-3 px-4 font-medium text-[#15191D]">{row.vehicle}</td>
                                <td className="py-3 px-4 font-mono-num font-semibold text-[#15191D]">
                                  {row.price}
                                </td>
                                <td className="py-3 px-4 text-[12px] text-[#303840]">{row.status}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {section.table.footnote && (
                          <p className="px-4 py-2.5 bg-[#F4F6F7] border-t border-[#C9D0D5] text-[12px] text-[#303840]">
                            {section.table.footnote}
                          </p>
                        )}
                      </div>
                    )}

                    {section.formula && (
                      <div className="bg-[#15191D] text-white p-5 space-y-1.5">
                        <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#C9D0D5]">
                          {section.formula.label}
                        </p>
                        {section.formula.expressions.map((expr) => (
                          <p
                            key={expr}
                            className="font-mono-num text-[13px] sm:text-[15px] font-semibold text-white"
                          >
                            {expr}
                          </p>
                        ))}
                      </div>
                    )}

                    {section.items && (
                      <ol className="space-y-2.5 text-[14px] sm:text-[15px] leading-relaxed text-[#303840]">
                        {section.items.map((item, itemIdx) => (
                          <li key={itemIdx} className="flex items-start gap-3">
                            <span className="font-mono-num text-[11px] font-semibold text-[#15191D] bg-[#F4F6F7] border border-[#C9D0D5] w-6 h-6 shrink-0 inline-flex items-center justify-center mt-0.5">
                              {itemIdx + 1}
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ol>
                    )}

                    {section.subsections && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {section.subsections.map((sub) => (
                          <div
                            key={sub.heading}
                            className="bg-[#F4F6F7] border border-[#C9D0D5] p-5 space-y-3"
                          >
                            <h3 className="font-display text-[17px] font-semibold text-[#15191D]">
                              {sub.heading}
                            </h3>
                            <ol className="space-y-2.5 text-[14px] leading-relaxed text-[#303840]">
                              {sub.items.map((item, subIdx) => (
                                <li key={subIdx} className="flex items-start gap-2.5">
                                  <span className="font-mono-num text-[11px] font-semibold text-[#15191D] bg-white border border-[#C9D0D5] w-5 h-5 shrink-0 inline-flex items-center justify-center mt-0.5">
                                    {subIdx + 1}
                                  </span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          <div className="no-print pt-8 border-t border-[#C9D0D5] flex flex-wrap items-center gap-3">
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
            <a
              href={buildAppRoute(locale, 'mou')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('mou');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#A5B2BB] text-[#303840] hover:border-[#15191D] hover:text-[#15191D] text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <span>{isId ? 'Lihat MOU Pemesanan' : 'View Booking MOU'}</span>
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
  const sessionConsent = loadSessionConsent();
  const isConsented = hasFullConsent(sessionConsent);

  const summaryRows = [
    {
      label: mou.fieldLabels.customerName,
      defaultVal: isId ? 'Diisi pelanggan pada formulir booking' : 'Filled by customer on booking form',
    },
    {
      label: mou.fieldLabels.customerPhone,
      defaultVal: isId ? 'Nomor WhatsApp aktif pelanggan' : 'Customer active WhatsApp number',
    },
    {
      label: mou.fieldLabels.vehicleName,
      defaultVal: isId ? 'Sesuai armada yang dipilih' : 'Per selected fleet unit',
    },
    {
      label: mou.fieldLabels.usageDate,
      defaultVal: isId ? 'Sesuai jadwal perjalanan' : 'Per confirmed travel schedule',
    },
    {
      label: mou.fieldLabels.pickupLocation,
      defaultVal: isId ? 'Diisi sesuai titik penjemputan' : 'Filled per pickup address/area',
    },
    {
      label: mou.fieldLabels.destination,
      defaultVal: isId ? 'Diisi sesuai lokasi tujuan utama' : 'Filled per primary destination',
    },
    {
      label: mou.fieldLabels.travelRoute,
      defaultVal: isId ? 'Jemput, tujuan utama, tujuan tambahan & arah perjalanan' : 'Pickup, main destination, additional stops & direction',
    },
    {
      label: mou.fieldLabels.estimatedDistance,
      defaultVal: isId ? 'Dikonfirmasi via WhatsApp bila tersedia' : 'Confirmed via WhatsApp if available',
    },
    {
      label: mou.fieldLabels.rentalCost,
      defaultVal: isId ? 'Tarif mulai / konfirmasi WhatsApp' : 'Starting rate / Confirm via WhatsApp',
    },
    {
      label: mou.fieldLabels.driverCost,
      defaultVal: isId ? 'Rp250.000 / hari (terpisah)' : 'Rp250,000 / day (separate)',
    },
    {
      label: mou.fieldLabels.fuelEstimate,
      defaultVal: isId ? 'Menunggu Konfirmasi Rute dan Biaya BBM' : 'Awaiting Route and Fuel (BBM) Confirmation',
    },
    {
      label: mou.fieldLabels.tollEstimate,
      defaultVal: isId ? 'Belum dikonfirmasi (menyesuaikan rute tol)' : 'Awaiting confirmation (route-dependent)',
    },
    {
      label: mou.fieldLabels.parkingEstimate,
      defaultVal: isId ? 'Belum dikonfirmasi (tarif aktual lokasi)' : 'Awaiting confirmation (actual location fee)',
    },
    {
      label: mou.fieldLabels.bookingFee,
      defaultVal: isId ? 'Mulai Rp25.000 (non-refundable)' : 'From Rp25,000 (non-refundable)',
    },
    {
      label: mou.fieldLabels.agreedTotal,
      defaultVal: isId ? 'Total Final Menunggu Konfirmasi' : 'Final Total Awaiting Confirmation',
    },
    {
      label: mou.fieldLabels.dpAmount,
      defaultVal: isId ? '50% dari total yang telah disepakati' : '50% of agreed total cost',
    },
    {
      label: mou.fieldLabels.remainingPayment,
      defaultVal: isId ? 'Total disepakati − DP' : 'Agreed total − DP',
    },
    {
      label: mou.fieldLabels.consentStatus,
      defaultVal: isConsented
        ? isId
          ? `Disetujui aktif pada sesi (${sessionConsent.bookingRefId})`
          : `Actively agreed in session (${sessionConsent.bookingRefId})`
        : isId
          ? 'Belum dicentang (wajib centang 3 persetujuan pada booking/simulasi)'
          : 'Not yet checked (requires 3 consent boxes on booking/estimator)',
    },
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
            <div className="no-print flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                data-print-doc="mou"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#15191D] bg-white hover:bg-[#15191D] hover:text-white text-[#15191D] text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isId ? 'Cetak / Simpan PDF' : 'Print / Save PDF'}</span>
              </button>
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

          {/* 10-Row Cost Component Summary Table */}
          <section className="space-y-4">
            <h2 className="font-display text-[22px] font-light text-[#15191D]">
              {mou.componentTableHeading}
            </h2>
            <div className="border border-[#C9D0D5] overflow-x-auto">
              <table className="w-full border-collapse text-left text-[14px]">
                <thead className="bg-[#15191D] text-white">
                  <tr className="text-[11px] font-semibold tracking-[0.14em] uppercase">
                    <th scope="col" className="py-3.5 px-5">{mou.componentHeaders[0]}</th>
                    <th scope="col" className="py-3.5 px-5">{mou.componentHeaders[1]}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9D0D5]">
                  {mou.componentTable.map((row) => (
                    <tr key={row.component} className="bg-white even:bg-[#F4F6F7]/65">
                      <td className="py-3 px-5 font-medium text-[#15191D]">{row.component}</td>
                      <td className="py-3 px-5 text-[#303840]">{row.provision}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Required Fuel / Tolls / Parking Agreement Clause */}
          <div className="bg-[#15191D] text-white p-6 border-l-4 border-l-[#C9D0D5]">
            <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#C9D0D5]">
              {mou.fuelTollParkingClauseLabel}
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-white">
              “{mou.fuelTollParkingClause}”
            </p>
          </div>

          <div className="space-y-8">
            {mou.articles.map((article) => (
              <section
                key={article.number}
                id={`mou-pasal-${article.number}`}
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
              {summaryRows.map((row) => (
                <div
                  key={row.label}
                  className="px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 bg-white even:bg-[#F4F6F7]/60"
                >
                  <dt className="text-[#303840] font-medium">{row.label}</dt>
                  <dd className="text-[#303840]/85 text-left sm:text-right">{row.defaultVal}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="bg-[#15191D] text-white p-5 text-[13px] leading-relaxed">
            {mou.disclaimerNote}
          </div>

          <div className="no-print flex flex-wrap items-center gap-3">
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
            <a
              href={buildAppRoute(locale, 'terms')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('terms');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#A5B2BB] text-[#303840] hover:border-[#15191D] hover:text-[#15191D] text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <span>{isId ? 'Baca Syarat & Ketentuan' : 'Read Terms & Conditions'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </article>
    </>
  );
};
