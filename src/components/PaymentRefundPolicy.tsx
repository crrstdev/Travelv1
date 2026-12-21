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
              ? 'Pembayaran awal = DP 50% (dari total biaya disepakati) + jasa booking mulai Rp25.000 terpisah. Sisa pembayaran = Total disepakati − DP.'
              : 'Initial payment = 50% DP (of agreed total) + separate booking fee from Rp25,000. Remaining balance = Agreed total − DP.'}
          </li>
          <li>
            {isId
              ? 'Biaya BBM, tol, dan parkir yang belum dikonfirmasi tidak dimasukkan ke perhitungan DP sementara sebagai Rp0.'
              : 'Unconfirmed fuel (BBM), tolls, and parking are excluded from provisional DP and never assumed to be Rp0.'}
          </li>
          <li>
            {isId
              ? 'Jika batal setelah DP diterima, refund maksimal 25% dari DP rental; jasa booking tidak dikembalikan dan nominal final dikonfirmasi via WhatsApp.'
              : 'If canceled after DP is received, max refund is 25% of rental DP; booking fee is non-refundable and final refund is confirmed via WhatsApp.'}
          </li>
        </ul>
      </div>
    );
  }

  const paymentRules = isId
    ? [
        'Pelanggan wajib membayar DP minimal 50% dari total biaya pemesanan yang telah disepakati (DP = 50% × Total biaya disepakati).',
        'Biaya layanan booking mulai Rp25.000 ditambahkan terpisah (Pembayaran awal = DP + biaya layanan booking) dan tidak masuk perhitungan DP 50%.',
        'Sisa pembayaran (Total biaya disepakati − DP) dilunasi sesuai kesepakatan sebelum atau saat layanan berlangsung.',
        'Jika estimasi BBM berdasarkan rute, tol, atau parkir belum diketahui, komponen tersebut tidak dihitung sebagai Rp0 dan dasar DP dikonfirmasi lebih dulu.',
        'Pemesanan belum terkonfirmasi sebelum pembayaran awal diterima dan diverifikasi melalui saluran resmi Sahabat Holiday.',
      ]
    : [
        'Customers must pay a minimum 50% DP of the agreed total booking cost (DP = 50% × Agreed total).',
        'The booking service fee starting from Rp25,000 is added separately (Initial payment = DP + booking fee) and excluded from the 50% DP base.',
        'The remaining balance (Agreed total − DP) is settled before or during service as agreed.',
        'If route-based fuel (BBM), tolls, or parking are unknown, they are not treated as Rp0 and the DP basis is confirmed prior to payment.',
        'A booking is not confirmed until the initial payment is received and verified through official Sahabat Holiday channels.',
      ];

  const refundRules = isId
    ? [
        'Pembatalan booking wajib disampaikan melalui WhatsApp resmi Sahabat Holiday.',
        'Jika pelanggan membatalkan pesanan setelah pembayaran DP diterima, pengembalian dana maksimal sebesar 25% dari nominal DP rental yang telah dibayarkan.',
        'Biaya layanan booking tidak termasuk dalam perhitungan refund dan tidak dapat dikembalikan.',
        'Refund maksimal 25% bukan jaminan otomatis; nominal refund final ditentukan dan dikonfirmasi Sahabat Holiday setelah verifikasi pembatalan.',
        'Estimasi waktu pengembalian dana diinformasikan kepada pelanggan sebelum pembayaran dilakukan.',
      ]
    : [
        'Booking cancellations must be submitted via Sahabat Holiday’s official WhatsApp.',
        'If a customer cancels after DP is received, the maximum refund is 25% of the rental DP paid.',
        'The booking service fee is excluded from refund calculations and is non-refundable.',
        'A maximum 25% refund is not automatic; the final amount is confirmed by Sahabat Holiday after cancellation verification.',
        'Estimated refund processing timeframes are communicated to customers prior to payment.',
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
