import React from 'react';
import { Info } from 'lucide-react';
import type { Locale } from '../types/rental';

interface PriceDisclaimerProps {
  locale: Locale;
  variant?: 'light' | 'dark' | 'compact';
}

export const PriceDisclaimer: React.FC<PriceDisclaimerProps> = ({
  locale,
  variant = 'light',
}) => {
  const isId = locale === 'id';
  const title = isId ? 'Catatan Harga dan Ketentuan' : 'Pricing Notice and Terms';
  const body = isId
    ? 'Harga yang tercantum pada website merupakan informasi harga dan tidak mengikat. Harga dapat berubah sewaktu-waktu tanpa pemberitahuan sebelumnya, termasuk perubahan harga yang belum diperbarui pada website. Untuk memperoleh informasi harga terbaru dan penawaran yang berlaku, pelanggan wajib melakukan konfirmasi langsung melalui WhatsApp Sahabat Holiday sebelum melakukan pemesanan. Biaya tambahan dapat berlaku berdasarkan lokasi, durasi, dan kebutuhan perjalanan. Syarat dan ketentuan berlaku.'
    : 'Prices displayed on this website are for informational purposes only and are non-binding. Prices may change at any time without prior notice, including changes that have not yet been updated on the website. Please contact Sahabat Holiday via WhatsApp to confirm the latest prices before making a reservation. Additional charges may apply depending on location, duration, and travel requirements. Terms and conditions apply.';

  if (variant === 'compact') {
    return (
      <div
        data-price-disclaimer="booking"
        className="mt-4 p-3.5 bg-[#303840]/80 border border-white/15 text-[11px] leading-relaxed text-[#DFE4E8] space-y-1.5"
      >
        <p className="font-semibold tracking-[0.12em] uppercase text-white flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-[#C9D0D5] shrink-0" />
          <span>{title}</span>
        </p>
        <p>{body}</p>
      </div>
    );
  }

  if (variant === 'dark') {
    return (
      <aside
        data-price-disclaimer="dark"
        className="bg-[#15191D] text-[#DFE4E8] border border-white/15 p-6 sm:p-8 flex items-start gap-4"
      >
        <Info className="w-5 h-5 text-[#C9D0D5] shrink-0 mt-0.5" />
        <div className="space-y-2">
          <h3 className="font-display text-[20px] font-medium text-white">{title}</h3>
          <p className="text-[14px] leading-relaxed text-[#C9D0D5]">{body}</p>
        </div>
      </aside>
    );
  }

  return (
    <aside
      data-price-disclaimer="light"
      className="bg-[#F4F6F7] border border-[#C9D0D5] border-l-4 border-l-[#15191D] p-6 sm:p-8 flex items-start gap-4"
    >
      <Info className="w-5 h-5 text-[#15191D] shrink-0 mt-0.5" />
      <div className="space-y-2">
        <h3 className="font-display text-[20px] sm:text-[22px] font-medium text-[#15191D]">
          {title}
        </h3>
        <p className="text-[14px] leading-relaxed text-[#303840]">{body}</p>
      </div>
    </aside>
  );
};
