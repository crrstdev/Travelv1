import React, { useState } from 'react';
import { ArrowRight, Car, Clock3, MessageCircle, ShieldCheck } from 'lucide-react';
import { normalizeWhatsAppNumber } from '../utils/bookingLogic';

interface HeroSectionProps {
  whatsappNumber: string;
  onExploreFleet: () => void;
  onQuickBooking: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  whatsappNumber,
  onExploreFleet,
  onQuickBooking,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const waHref = `https://wa.me/${normalizeWhatsAppNumber(
    whatsappNumber,
  )}?text=${encodeURIComponent('Halo Sahabat Holiday, saya ingin menanyakan ketersediaan rental mobil di Malang Kota.')}`;

  return (
    <section id="home" className="relative bg-white overflow-hidden">
      {/* Diagonal geometric Emerald & Orange accent wedge matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-36 sm:h-48 lg:h-56"
      >
        <div
          className="absolute inset-0 bg-[#008B72]"
          style={{ clipPath: 'polygon(0 58%, 100% 18%, 100% 100%, 0% 100%)' }}
        />
        <div
          className="absolute inset-0 bg-[#FFA500]"
          style={{ clipPath: 'polygon(0 46%, 100% 6%, 100% 20%, 0% 60%)' }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6 z-10">
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#008B72]">
              Rental Mobil Profesional · Malang Kota, Jawa Timur
            </p>

            <h1 className="text-[clamp(2.15rem,4vw,3.45rem)] font-extrabold leading-[1.12] tracking-tight text-[#20252B] text-balance">
              Temukan Perjalanan Terbaik Bersama Sahabat Holiday
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Layanan sewa mobil terpercaya di Malang Kota dengan pilihan Toyota Avanza, Innova
              Reborn, Hiace, dan Isuzu Elf Long. Tersedia layanan dengan sopir berpengalaman
              maupun lepas kunci.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onExploreFleet}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#008B72] hover:bg-[#00735E] text-white font-semibold text-sm sm:text-base transition-colors shadow-sm cursor-pointer"
              >
                <span>Pilih Armada</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onQuickBooking}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FFA500] hover:bg-[#E69500] text-[#20252B] font-semibold text-sm sm:text-base transition-colors shadow-sm cursor-pointer"
              >
                <span>Booking Cepat</span>
              </button>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#20252B] font-semibold text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#008B72]" aria-hidden="true" />
                <span>Chat WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Vehicle Showcase Column */}
          <div className="lg:col-span-6 relative z-10 flex flex-col items-center">
            <div className="relative w-full max-w-2xl">
              {!imgFailed ? (
                <div className="overflow-hidden rounded-2xl bg-white shadow-xl">
                  <img
                    src="/src/assets/images/hero_rental_mpv_1797512052401.jpg"
                    alt="Armada MPV premium Sahabat Holiday di Malang Kota"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-auto max-h-[380px] object-cover object-center scale-[1.12] mx-auto"
                  />
                </div>
              ) : (
                <div className="w-full aspect-video rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center p-8 text-slate-600">
                  <Car className="w-14 h-14 text-[#008B72] mb-2" />
                  <span className="font-semibold text-sm">Armada Sahabat Holiday Malang</span>
                </div>
              )}

              {/* Subtle floating info cards inspired by reference */}
              <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur border border-slate-200 rounded-xl px-4 py-2.5 shadow-md absolute top-4 right-2">
                <ShieldCheck className="w-4 h-4 text-[#008B72] shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#20252B] whitespace-nowrap">
                  Unit Terawat & Bersih
                </span>
              </div>

              <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur border border-slate-200 rounded-xl px-4 py-2.5 shadow-md absolute bottom-10 left-2">
                <Clock3 className="w-4 h-4 text-[#FFA500] shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#20252B] whitespace-nowrap">
                  Antar-Jemput Malang Kota
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
