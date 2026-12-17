import React from 'react';
import { CalendarCheck2, LockKeyhole, MessageCircle, PhoneCall } from 'lucide-react';
import type { SiteSettings } from '../types/rental';
import { normalizeWhatsAppNumber } from '../utils/bookingLogic';
import { BrandMark } from './BrandMark';

interface CtaAndFooterProps {
  settings: SiteSettings;
  onQuickBooking: () => void;
  onNavigateSection: (id: string) => void;
  onOpenAdmin: () => void;
}

export const CtaAndFooter: React.FC<CtaAndFooterProps> = ({
  settings,
  onQuickBooking,
  onNavigateSection,
  onOpenAdmin,
}) => {
  const waRaw = settings.whatsapp_number || '6282343717712';
  const waDisplay = settings.whatsapp_display || '0823-4371-7712';
  const waHref = `https://wa.me/${normalizeWhatsAppNumber(
    waRaw,
  )}?text=${encodeURIComponent('Halo Sahabat Holiday, saya ingin memesan layanan rental mobil di Malang.')}`;

  return (
    <>
      {/* Bold CTA Banner matching RoadTripRent lower showcase */}
      <section id="kontak" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-xl"
            style={{
              background: 'linear-gradient(115deg, #008B72 0%, #007762 60%, #FFA500 100%)',
            }}
          >
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-bold tracking-wide text-white/85">
                Sahabat Holiday · Malang Kota
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-balance">
                Siap Berangkat Menjelajahi Malang & Jawa Timur?
              </h2>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                Kirim jadwal perjalanan Anda sekarang untuk pengecekan ketersediaan armada dan
                konfirmasi cepat bersama admin resmi Sahabat Holiday.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onQuickBooking}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#20252B] hover:bg-slate-100 font-bold text-sm transition-colors cursor-pointer"
              >
                <CalendarCheck2 className="w-4 h-4 text-[#008B72]" aria-hidden="true" />
                <span>Buat Permintaan Booking</span>
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#20252B] hover:bg-black text-white font-bold text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#FFA500]" aria-hidden="true" />
                <span>WhatsApp {waDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Professional Footer */}
      <footer className="bg-[#20252B] text-slate-300 pt-14 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
            <div className="space-y-4">
              <BrandMark inverted />
              <p className="text-sm text-slate-400 leading-relaxed">
                Layanan rental mobil profesional di Malang Kota untuk perjalanan wisata, keluarga,
                dan korporasi di seluruh Jawa Timur.
              </p>
              <p className="text-xs text-slate-400">
                Domain Resmi: <span className="text-white font-semibold">sahabatholiday.com</span>
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white">Navigasi</h3>
              <ul className="space-y-2 text-sm">
                {[
                  { id: 'home', label: 'Home' },
                  { id: 'armada', label: 'Daftar Armada' },
                  { id: 'layanan', label: 'Keunggulan Layanan' },
                  { id: 'tentang-kami', label: 'Lokasi Malang Kota' },
                  { id: 'kontak', label: 'Kontak Booking' },
                ].map((link) => (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateSection(link.id);
                      }}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white">Kategori Armada</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>Rental Avanza Malang</li>
                <li>Rental Innova Reborn Malang</li>
                <li>Rental Hiace Malang</li>
                <li>Rental Elf Long Malang</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white">Kontak & Portal</h3>
              <div className="space-y-2.5 text-sm text-slate-400">
                <p className="flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-[#FFA500]" aria-hidden="true" />
                  <span className="font-mono-num text-white">{waDisplay}</span>
                </p>
                <p>{settings.office_city || 'Malang Kota, Jawa Timur'}</p>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="mt-2 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-white/15 hover:border-white/35 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <LockKeyhole className="w-3.5 h-3.5 text-[#FFA500]" aria-hidden="true" />
                  <span>Dashboard Admin</span>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>&copy; {new Date().getFullYear()} Sahabat Holiday (sahabatholiday.com). Seluruh hak cipta dilindungi.</p>
            <p>Rental Mobil Malang Kota · Jawa Timur, Indonesia</p>
          </div>
        </div>
      </footer>

      {/* Mobile Floating WhatsApp Button */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat WhatsApp Sahabat Holiday"
        className="md:hidden fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#008B72] hover:bg-[#00735E] text-white font-bold text-sm shadow-lg shadow-[#008B72]/30 transition-transform hover:scale-105"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" />
        <span>WhatsApp</span>
      </a>
    </>
  );
};
