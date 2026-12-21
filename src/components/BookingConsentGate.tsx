import React from 'react';
import { AlertCircle, FileText, ShieldCheck } from 'lucide-react';
import { MOU_DOC_VERSION, TERMS_DOC_VERSION } from '../data/legalData';
import type { Locale } from '../types/rental';
import { hasFullConsent, type BookingConsentState } from '../utils/consentStorage';
import type { LegalDocKind } from './LegalDocumentModal';

interface BookingConsentGateProps {
  locale: Locale;
  consent: BookingConsentState;
  idPrefix: string;
  onToggleTerms: (checked: boolean) => void;
  onToggleMou: (checked: boolean) => void;
  onToggleFuelTerms: (checked: boolean) => void;
  onOpenDoc: (kind: LegalDocKind) => void;
}

export const BookingConsentGate: React.FC<BookingConsentGateProps> = ({
  locale,
  consent,
  idPrefix,
  onToggleTerms,
  onToggleMou,
  onToggleFuelTerms,
  onOpenDoc,
}) => {
  const isId = locale === 'id';
  const allAccepted = hasFullConsent(consent);
  const termsId = `${idPrefix}-consent-terms`;
  const mouId = `${idPrefix}-consent-mou`;
  const fuelId = `${idPrefix}-consent-fuel`;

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
              ? 'Persetujuan Syarat, MOU & Biaya Perjalanan'
              : 'Terms, MOU & Route Cost Agreement'}
          </span>
        </p>
        <ul className="space-y-1 text-[11px] leading-relaxed text-[#DFE4E8] list-disc pl-4">
          <li>
            {isId
              ? 'Seluruh layanan wajib menggunakan driver (Rp250.000/hari, tanpa lepas kunci).'
              : 'All rentals include a driver (Rp250,000/day, no self-drive available).'}
          </li>
          <li>
            {isId
              ? 'Biaya BBM, tol, dan parkir terpisah berdasarkan rute dan lokasi perjalanan.'
              : 'Fuel (BBM), tolls, and parking are separate costs based on route and location.'}
          </li>
          <li>
            {isId
              ? 'DP minimal 50% dari total yang disepakati + jasa booking mulai Rp25.000 (non-refundable).'
              : 'Minimum 50% DP of agreed total + booking fee from Rp25,000 (non-refundable).'}
          </li>
          <li>
            {isId
              ? 'Pembatalan setelah DP diterima: refund maksimal 25% dari DP rental; biaya booking tidak dikembalikan.'
              : 'Cancellation after DP received: max 25% refund of rental DP; booking fee is non-refundable.'}
          </li>
        </ul>
      </div>

      {/* Document Reader Buttons (Modal preserves form & estimator state) */}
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

      {/* Three Mandatory Active Checkboxes (Never Pre-checked) */}
      <div className="space-y-3 pt-2.5 border-t border-white/15">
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
              ? 'Saya telah membaca dan menyetujui Syarat & Ketentuan Sahabat Holiday.'
              : 'I have read and agree to Sahabat Holiday Terms & Conditions.'}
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
              ? 'Saya telah membaca dan menyetujui MOU Pemesanan, termasuk ketentuan DP dan pembatalan.'
              : 'I have read and agree to the Booking MOU, including DP and cancellation terms.'}
          </span>
        </label>

        <label
          htmlFor={fuelId}
          className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[#DFE4E8] cursor-pointer select-none"
        >
          <input
            id={fuelId}
            type="checkbox"
            data-consent-checkbox="fuel"
            checked={consent.fuelTermsAccepted}
            onChange={(e) => onToggleFuelTerms(e.target.checked)}
            className="mt-1 w-4 h-4 shrink-0 accent-white cursor-pointer"
          />
          <span>
            {isId
              ? 'Saya memahami bahwa biaya BBM, tol, dan parkir dihitung terpisah sesuai rute dan lokasi perjalanan.'
              : 'I understand that fuel (BBM), tolls, and parking fees are calculated separately based on the travel route and locations.'}
          </span>
        </label>
      </div>

      {/* Explicit Warning When Incomplete */}
      {!allAccepted && (
        <p
          role="status"
          data-consent-warning="true"
          className="flex items-start gap-2 text-[11px] leading-relaxed text-[#F4D9A0] bg-[#15191D]/80 border border-[#F4D9A0]/40 px-3 py-2"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>
            {isId
              ? 'Silakan centang ketiga pernyataan persetujuan di atas terlebih dahulu sebelum melanjutkan booking via WhatsApp.'
              : 'Please check all three agreement boxes above before continuing your booking via WhatsApp.'}
          </span>
        </p>
      )}

      {/* Honest Session-Only Storage Notice */}
      <p className="text-[10px] leading-relaxed text-[#A5B2BB]">
        {isId
          ? `Versi S&K ${TERMS_DOC_VERSION} · MOU ${MOU_DOC_VERSION}. Status persetujuan dicatat pada sesi browser ini dan dicantumkan pada pesan WhatsApp; pemesanan belum terkonfirmasi sebelum admin membalas.`
          : `Terms ${TERMS_DOC_VERSION} · MOU ${MOU_DOC_VERSION}. Consent is recorded in this browser session and included in your WhatsApp request; booking is not confirmed until our team replies.`}
      </p>
    </div>
  );
};
