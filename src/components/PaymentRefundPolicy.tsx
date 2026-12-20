import React from 'react';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import type { Locale } from '../types/rental';

interface PaymentRefundPolicyProps {
  locale: Locale;
  variant?: 'full' | 'compact';
}

export const PaymentRefundPolicy: React.FC<PaymentRefundPolicyProps> = ({
  locale,
  variant = 'full',
}) => {
  const isId = locale === 'id';

  if (variant === 'compact') {
    return (
      <div
        data-policy-summary="booking"
        className="mt-4 p-4 bg-[#15191D] border border-white/15 text-[11px] leading-relaxed text-[#DFE4E8] space-y-2.5"
      >
        <p className="font-semibold tracking-[0.12em] uppercase text-white flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-[#C9D0D5] shrink-0" />
          <span>
            {isId ? 'Ringkasan DP, Pembayaran & Refund' : 'DP, Payment & Refund Summary'}
          </span>
        </p>
        <ul className="space-y-1.5 list-disc pl-4 text-[#C9D0D5]">
          <li>
            {isId
              ? 'Pembayaran awal = DP 50% (dari total rental + driver) + jasa booking Rp25.000 terpisah. Sisa 50% dibayar sebelum atau saat layanan berlangsung.'
              : 'Initial payment = 50% DP (of agreed rental + driver total) + separate Rp25,000 booking fee. Remaining 50% is paid before or during service.'}
          </li>
          <li>
            {isId
              ? 'Jika batal setelah DP diterima, refund maksimal 25% dari DP rental (contoh DP Rp475.000 → maks Rp118.750). Jasa booking Rp25.000 tidak dikembalikan.'
              : 'If canceled after DP is received, maximum refund is 25% of the rental DP (e.g., DP Rp475,000 → max Rp118,750). Booking fee Rp25,000 is non-refundable.'}
          </li>
          <li>
            {isId
              ? 'Refund tidak otomatis sebesar 25%; nominal final dan estimasi waktu proses dikonfirmasi oleh admin melalui WhatsApp.'
              : 'Refund up to 25% is not automatic; final amount and processing timeframe are confirmed by our admin via WhatsApp.'}
          </li>
        </ul>
      </div>
    );
  }

  const paymentRules = isId
    ? [
        'Pelanggan wajib melakukan pembayaran DP sebesar 50% dari total biaya rental dan driver yang telah disepakati.',
        'Biaya jasa booking sebesar Rp25.000 ditambahkan secara terpisah pada pembayaran awal.',
        'Sisa pembayaran sebesar 50% dibayarkan sesuai kesepakatan sebelum atau saat layanan berlangsung.',
        'Pemesanan baru diproses setelah pembayaran awal diterima dan diverifikasi.',
        'Semua biaya tambahan seperti tol dan parkir dapat dibayarkan sesuai biaya aktual atau kesepakatan sebelum perjalanan.',
      ]
    : [
        'Customers must pay a 50% down payment (DP) of the agreed rental and driver total.',
        'The Rp25,000 booking service fee is added separately to the initial payment.',
        'The remaining 50% balance is settled as agreed before or during the service.',
        'Bookings are only processed once the initial payment is received and verified.',
        'All additional charges such as tolls and parking are paid based on actual costs or prior agreement before the trip.',
      ];

  const refundRules = isId
    ? [
        'Jika pelanggan membatalkan pesanan setelah pembayaran DP diterima, pengembalian dana maksimal sebesar 25% dari nominal DP rental yang telah dibayarkan.',
        'Biaya jasa booking Rp25.000 tidak termasuk dalam perhitungan refund dan tidak dikembalikan.',
        'Refund maksimal 25% bukan berarti pengembalian otomatis sebesar 25%; nominal final harus diinformasikan dan dikonfirmasi oleh pihak Sahabat Holiday.',
        'Proses refund dilakukan setelah pembatalan diverifikasi oleh admin melalui WhatsApp.',
        'Estimasi waktu proses refund diinformasikan kepada pelanggan sebelum pembayaran dilakukan.',
      ]
    : [
        'If a customer cancels after the DP is received, the maximum refund is 25% of the rental DP paid.',
        'The Rp25,000 booking service fee is excluded from refund calculations and is non-refundable.',
        'A maximum 25% refund does not mean an automatic 25% payout; the final amount must be communicated and confirmed by Sahabat Holiday.',
        'Refund processing begins after the cancellation is verified by our admin via WhatsApp.',
        'Estimated refund processing time is communicated to customers before payment.',
      ];

  return (
    <section
      id="payment-refund-policy"
      aria-label={isId ? 'Ketentuan Pembayaran dan Refund' : 'Payment and Refund Terms'}
      className="bg-white py-16 lg:py-24 border-b border-[#C9D0D5]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* 4. Ketentuan Pembayaran */}
        <div
          id="ketentuan-pembayaran"
          className="border border-[#C9D0D5] bg-[#F4F6F7] p-7 sm:p-10 flex flex-col justify-between gap-8"
        >
          <div className="space-y-6">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-2">
                <ShieldCheck className="w-4 h-4" />
                <span>{isId ? '04 · Pembayaran & DP' : '04 · Payment & DP'}</span>
              </p>
              <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.2rem)] font-light text-[#15191D]">
                {isId ? 'Ketentuan Pembayaran' : 'Payment Terms'}
              </h2>
            </div>

            <ol className="space-y-3.5 text-[14px] leading-relaxed text-[#303840]">
              {paymentRules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="font-mono-num text-[11px] font-semibold text-[#15191D] bg-white border border-[#C9D0D5] w-6 h-6 shrink-0 inline-flex items-center justify-center mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="bg-white border border-[#C9D0D5] p-5 space-y-4">
            <div className="pb-3 border-b border-[#C9D0D5]">
              <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#303840]/75">
                {isId ? 'Rumus Pembayaran Awal' : 'Initial Payment Formula'}
              </p>
              <p className="font-mono-num text-[13px] sm:text-[14px] font-semibold text-[#15191D] mt-1">
                {isId
                  ? 'Pembayaran awal = DP 50% + biaya jasa booking Rp25.000'
                  : 'Initial payment = 50% DP + Rp25,000 booking fee'}
              </p>
            </div>
            <div className="text-[13px] space-y-1.5 text-[#303840]">
              <p className="font-semibold text-[#15191D]">
                {isId
                  ? 'Contoh jika total rental dan driver adalah Rp950.000:'
                  : 'Example if rental and driver total Rp950,000:'}
              </p>
              <div className="flex justify-between gap-2">
                <span>{isId ? 'DP 50%' : '50% DP'}</span>
                <span className="font-mono-num font-semibold text-[#15191D]">Rp475.000</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>{isId ? 'Biaya jasa booking' : 'Booking service fee'}</span>
                <span className="font-mono-num font-semibold text-[#15191D]">Rp25.000</span>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-[#C9D0D5]/70 font-semibold text-[#15191D]">
                <span>{isId ? 'Total pembayaran awal' : 'Total initial payment'}</span>
                <span className="font-mono-num">Rp500.000</span>
              </div>
              <div className="flex justify-between gap-2 text-[#303840]">
                <span>{isId ? 'Sisa pembayaran' : 'Remaining balance'}</span>
                <span className="font-mono-num font-semibold text-[#15191D]">Rp475.000</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Ketentuan Pembatalan dan Refund */}
        <div
          id="ketentuan-refund"
          className="border border-[#15191D] bg-[#15191D] text-white p-7 sm:p-10 flex flex-col justify-between gap-8"
        >
          <div className="space-y-6">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C9D0D5] mb-2">
                <AlertCircle className="w-4 h-4" />
                <span>{isId ? '05 · Pembatalan & Refund' : '05 · Cancellation & Refund'}</span>
              </p>
              <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.2rem)] font-light text-white">
                {isId ? 'Ketentuan Pembatalan dan Refund' : 'Cancellation & Refund Policy'}
              </h2>
            </div>

            <ol className="space-y-3.5 text-[14px] leading-relaxed text-[#DFE4E8]">
              {refundRules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="font-mono-num text-[11px] font-semibold text-[#15191D] bg-[#C9D0D5] w-6 h-6 shrink-0 inline-flex items-center justify-center mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="bg-[#303840]/65 border border-white/15 p-5 space-y-3">
            <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#C9D0D5]">
              {isId ? 'Contoh Perhitungan Refund' : 'Example Refund Calculation'}
            </p>
            <div className="text-[13px] space-y-1.5 text-[#DFE4E8]">
              <p className="font-semibold text-white">
                {isId
                  ? 'Jika DP rental yang dibayarkan Rp475.000:'
                  : 'If the rental DP paid is Rp475,000:'}
              </p>
              <div className="flex justify-between gap-2">
                <span>{isId ? 'Maksimal refund (25% × Rp475.000)' : 'Max refund (25% × Rp475,000)'}</span>
                <span className="font-mono-num font-semibold text-white">Rp118.750</span>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-white/15 text-[#C9D0D5]">
                <span>{isId ? 'Biaya jasa booking Rp25.000' : 'Booking service fee Rp25,000'}</span>
                <span className="font-semibold text-white">
                  {isId ? 'Tidak dikembalikan' : 'Non-refundable'}
                </span>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-[#A5B2BB] pt-1">
              {isId
                ? 'Ketentuan ini disampaikan sebelum pemesanan diselesaikan dan sebelum diarahkan ke WhatsApp agar kebijakan pembatalan dipahami sejak awal.'
                : 'This policy is shown before booking completion and before redirecting to WhatsApp so cancellation terms are clear upfront.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
