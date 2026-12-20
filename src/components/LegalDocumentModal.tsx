import React, { useEffect } from 'react';
import { ArrowLeft, ExternalLink, FileText, ShieldCheck, X } from 'lucide-react';
import {
  LEGAL_EFFECTIVE_DATE,
  MOU_DOC_VERSION,
  TERMS_DOC_VERSION,
  getMouContent,
  getTermsContent,
  type MouDynamicSummary,
} from '../data/legalData';
import type { Locale } from '../types/rental';
import { buildAppRoute } from '../utils/bookingLogic';

export type LegalDocKind = 'terms' | 'mou';

interface LegalDocumentModalProps {
  docKind: LegalDocKind | null;
  locale: Locale;
  mouSummary?: MouDynamicSummary;
  onClose: () => void;
}

export const LegalDocumentModal: React.FC<LegalDocumentModalProps> = ({
  docKind,
  locale,
  mouSummary,
  onClose,
}) => {
  const isId = locale === 'id';

  useEffect(() => {
    if (!docKind) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [docKind, onClose]);

  if (!docKind) return null;

  const isTerms = docKind === 'terms';
  const terms = getTermsContent(locale);
  const mou = getMouContent(locale);
  const docVersion = isTerms ? TERMS_DOC_VERSION : MOU_DOC_VERSION;
  const standaloneHref = buildAppRoute(locale, isTerms ? 'terms' : 'mou');
  const pendingConfirm = isId ? 'Dikonfirmasi via WhatsApp' : 'Confirmed via WhatsApp';

  const summaryRows = [
    { label: mou.fieldLabels.customerName, value: mouSummary?.customerName || '—' },
    { label: mou.fieldLabels.customerPhone, value: mouSummary?.customerPhone || '—' },
    { label: mou.fieldLabels.vehicleName, value: mouSummary?.vehicleName || '—' },
    {
      label: mou.fieldLabels.orderDate,
      value: mouSummary?.orderDate || new Date().toISOString().slice(0, 10),
    },
    { label: mou.fieldLabels.usageDate, value: mouSummary?.usageDate || '—' },
    { label: mou.fieldLabels.agreedTotal, value: mouSummary?.agreedTotalLabel || pendingConfirm },
    { label: mou.fieldLabels.dpAmount, value: mouSummary?.dpAmountLabel || pendingConfirm },
    {
      label: mou.fieldLabels.bookingFee,
      value: mouSummary?.bookingFeeLabel || (isId ? 'Mulai Rp25.000' : 'From Rp25,000'),
    },
    {
      label: mou.fieldLabels.remainingPayment,
      value: mouSummary?.remainingPaymentLabel || pendingConfirm,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      data-legal-modal={docKind}
      className="fixed inset-0 z-[70] bg-[#15191D]/75 backdrop-blur-sm flex items-center justify-center p-0 sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative bg-white text-[#15191D] w-full h-full sm:h-auto sm:max-h-[88vh] sm:max-w-3xl flex flex-col border-0 sm:border sm:border-[#C9D0D5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="shrink-0 bg-[#15191D] text-white px-5 py-4 sm:px-7 sm:py-5 flex items-start justify-between gap-4 border-b border-white/10">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#C9D0D5]">
              {isTerms ? <ShieldCheck className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
              <span>
                {isTerms ? terms.kicker : mou.kicker} · {docVersion}
              </span>
            </p>
            <h2
              id="legal-modal-title"
              className="mt-1 font-display text-[19px] sm:text-[23px] font-light leading-snug text-white"
            >
              {isTerms ? terms.title : mou.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isId ? 'Tutup dokumen' : 'Close document'}
            className="w-9 h-9 shrink-0 inline-flex items-center justify-center border border-white/25 hover:border-white hover:bg-white/10 text-white cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7 sm:py-7 space-y-6">
          <p className="text-[12px] text-[#303840]/85 bg-[#F4F6F7] border border-[#C9D0D5] px-4 py-3 leading-relaxed">
            {isId
              ? `Versi dokumen: ${docVersion} · Berlaku mulai ${LEGAL_EFFECTIVE_DATE.id}. Membaca dokumen ini tidak otomatis mencentang persetujuan — silakan kembali dan centang checkbox secara aktif.`
              : `Document version: ${docVersion} · Effective ${LEGAL_EFFECTIVE_DATE.en}. Opening this document does not automatically grant consent — please return and check the boxes actively.`}
          </p>

          {isTerms ? (
            <div className="space-y-6">
              {terms.sections.map((section) => (
                <section
                  key={section.code}
                  className="border-t border-[#C9D0D5] pt-5 space-y-3"
                >
                  <h3 className="font-display text-[19px] font-medium text-[#15191D]">
                    {section.code}. {section.title}
                  </h3>
                  {section.formula && (
                    <div className="bg-[#15191D] text-white px-4 py-3 text-[13px]">
                      <span className="block text-[10px] tracking-[0.16em] uppercase text-[#C9D0D5]">
                        {section.formula.label}
                      </span>
                      <span className="font-mono-num font-semibold mt-0.5 block">
                        {section.formula.expression}
                      </span>
                    </div>
                  )}
                  <ol className="space-y-2.5 text-[14px] leading-relaxed text-[#303840]">
                    {section.items.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3">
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
          ) : (
            <div className="space-y-6">
              {/* Parties */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#F4F6F7] border border-[#C9D0D5] p-4">
                  <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#303840]">
                    {mou.partyFirstLabel}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#15191D]">
                    {mou.partyFirstDesc}
                  </p>
                </div>
                <div className="bg-[#F4F6F7] border border-[#C9D0D5] p-4">
                  <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#303840]">
                    {mou.partySecondLabel}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#15191D]">
                    {mou.partySecondDesc}
                  </p>
                </div>
              </div>

              {/* Articles */}
              {mou.articles.map((article) => (
                <section
                  key={article.number}
                  className="border-t border-[#C9D0D5] pt-4 space-y-2.5"
                >
                  <h3 className="font-display text-[18px] font-medium text-[#15191D]">
                    {article.title}
                  </h3>
                  {article.paragraphs?.map((p, idx) => (
                    <p key={idx} className="text-[14px] leading-relaxed text-[#303840]">
                      {p}
                    </p>
                  ))}
                  {article.items && (
                    <ol className="space-y-2 text-[14px] leading-relaxed text-[#303840]">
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

              {/* Information Summary Table */}
              <div className="border-t-2 border-[#15191D] pt-5 space-y-3">
                <h3 className="font-display text-[18px] font-medium text-[#15191D]">
                  {mou.summaryHeading}
                </h3>
                <dl className="divide-y divide-[#C9D0D5] border border-[#C9D0D5] text-[13px]">
                  {summaryRows.map((row) => (
                    <div
                      key={row.label}
                      className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 bg-white even:bg-[#F4F6F7]/60"
                    >
                      <dt className="text-[#303840] font-medium">{row.label}</dt>
                      <dd className="font-mono-num font-semibold text-[#15191D] sm:text-right">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                {mouSummary?.bookingRefId && (
                  <p className="text-[11px] font-mono-num text-[#303840]/80">
                    {isId ? 'ID Referensi Sesi:' : 'Session Reference ID:'} {mouSummary.bookingRefId}
                  </p>
                )}
              </div>

              <div className="bg-[#15191D] text-white p-4 text-[12px] leading-relaxed">
                {mou.disclaimerNote}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="shrink-0 bg-[#F4F6F7] border-t border-[#C9D0D5] px-5 py-4 sm:px-7 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
          <a
            href={standaloneHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#303840] hover:text-[#15191D]"
          >
            <span>{isId ? 'Buka Halaman Penuh' : 'Open Full Page'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.14em] uppercase cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isId ? 'Kembali ke Formulir' : 'Back to Form'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
