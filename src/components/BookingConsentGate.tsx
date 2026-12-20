import React from 'react';
import { AlertCircle, FileText, ShieldCheck } from 'lucide-react';
import { MOU_DOC_VERSION, TERMS_DOC_VERSION } from '../data/legalData';
import type { Locale } from '../types/rental';
import type { BookingConsentState } from '../utils/consentStorage';
import type { LegalDocKind } from './LegalDocumentModal';

interface BookingConsentGateProps {
  locale: Locale;
  consent: BookingConsentState;
  idPrefix: string;
  onToggleTerms: (checked: boolean) => void;
  onToggleMou: (checked: boolean) => void;
  onOpenDoc: (kind: LegalDocKind) => void;
}

export const BookingConsentGate: React.FC<BookingConsentGateProps> = ({
  locale,
  consent,
  idPrefix,
  onToggleTerms,
  onToggleMou,
  onOpenDoc,
}) => {
  const isId = locale === 'id';
  const bothAccepted = consent.termsAccepted && consent.mouAccepted;
  const termsId = `${idPrefix}-consent-terms`;
  const mouId = `${idPrefix}-consent-mou`;

  return (
    <div
      data-consent-gate={idPrefix}
      className="mt-5 p-4 sm:p-5 bg-[#303840]/60 border border-white/20 space-y-4 text-white"
    >
      <div className="space-y-2">
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#C9D0D5] shrink-0" />
          <span>
            {isId
              ? 'Persetujuan Syarat & Ketentuan Pemesanan'
              : 'Booking Terms & Agreement Consent'}
          </span>
        </p>
        <ul className="space-y-1 text-[11px] leading-relaxed text-[#DFE4E8] list-disc pl-4">
          <li>
            {isId
              ? 'DP minimal 50% dari total biaya rental + driver yang disepakati.'
              : 'Minimum 50% DP of the agreed rental + driver total.'}
          </li>
          <li>
            {isId
              ? 'Biaya layanan booking mulai Rp25.000 ditambahkan terpisah.'
              : 'Booking service fee starting from Rp25,000 is added separately.'}
          </li>
          <li>
            {isId
              ? 'Pembatalan setelah DP diterima: refund maksimal 25% dari DP rental; biaya booking tidak dikembalikan.'
              : 'Cancellation after DP received: max 25% refund of rental DP; booking fee is non-refundable.'}
          </li>
        </ul>
      </div>

      {/* Document Reader Buttons (Modal keeps form & simulation state intact) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          data-open-doc="terms"
          onClick={() => onOpenDoc('terms')}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#15191D] border border-white/25 hover:border-white text-[#DFE4E8] hover:text-white text-[10px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>{isId ? 'Baca Syarat & Ketentuan' : 'Read Terms & Conditions'}</span>
        </button>
        <button
          type="button"
          data-open-doc="mou"
          onClick={() => onOpenDoc('mou')}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#15191D] border border-white/25 hover:border-white text-[#DFE4E8] hover:text-white text-[10px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span>{isId ? 'Baca MOU Pemesanan' : 'Read Booking MOU'}</span>
        </button>
      </div>

      {/* Two Mandatory Active Checkboxes (Never Pre-checked) */}
      <div className="space-y-2.5 pt-2 border-t border-white/15">
        <label
          htmlFor={termsId}
          className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[#DFE4E8] cursor-pointer select-none"
        >
          <input
            id={termsId}
            type="checkbox"
            data-consent-checkbox="terms"
            checked={consent.termsAccepted}
            onChange={(e) => onToggleTerms(e.target.checked)}
            className="mt-1 w-4 h-4 shrink-0 accent-white cursor-pointer"
          />
          <span>
            {isId
              ? 'Saya telah membaca dan menyetujui seluruh Syarat dan Ketentuan Sahabat Holiday.'
              : 'I have read and agree to all Sahabat Holiday Terms and Conditions.'}
          </span>
        </label>

        <label
          htmlFor={mouId}
          className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[#DFE4E8] cursor-pointer select-none"
        >
          <input
            id={mouId}
            type="checkbox"
            data-consent-checkbox="mou"
            checked={consent.mouAccepted}
            onChange={(e) => onToggleMou(e.target.checked)}
            className="mt-1 w-4 h-4 shrink-0 accent-white cursor-pointer"
          />
          <span>
            {isId
              ? 'Saya telah membaca dan menyetujui MOU Pemesanan, termasuk ketentuan DP, biaya layanan, pembatalan, dan refund.'
              : 'I have read and agree to the Booking MOU, including DP, booking fee, cancellation, and refund terms.'}
          </span>
        </label>
      </div>

      {/* Explicit Warning When Incomplete */}
      {!bothAccepted && (
        <p
          role="status"
          data-consent-warning="true"
          className="flex items-start gap-2 text-[11px] leading-relaxed text-[#F4D9A0] bg-[#15191D]/80 border border-[#F4D9A0]/40 px-3 py-2"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>
            {isId
              ? 'Silakan centang kedua persetujuan di atas terlebih dahulu sebelum melanjutkan booking via WhatsApp.'
              : 'Please check both agreement boxes above before continuing your booking via WhatsApp.'}
          </span>
        </p>
      )}

      {/* Honest Session-Only Storage Notice (Never Claims Server DB Persistence) */}
      <p className="text-[10px] leading-relaxed text-[#A5B2BB]">
        {isId
          ? `Versi S&K ${TERMS_DOC_VERSION} · MOU ${MOU_DOC_VERSION}. Status persetujuan disimpan sementara pada sesi browser ini (bukan database server) dan dicantumkan sebagai pernyataan pelanggan pada pesan WhatsApp.`
          : `Terms ${TERMS_DOC_VERSION} · MOU ${MOU_DOC_VERSION}. Consent status is kept in this browser session only (not stored on a server database) and included as your customer declaration in the WhatsApp message.`}
      </p>
    </div>
  );
};
