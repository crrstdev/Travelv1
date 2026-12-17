import React, { useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { normalizeWhatsAppNumber } from '../utils/bookingLogic';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  whatsappNumber: string;
  onNavigateSection: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'armada', label: 'Armada' },
  { id: 'layanan', label: 'Layanan' },
  { id: 'tentang-kami', label: 'Tentang Kami' },
  { id: 'kontak', label: 'Kontak' },
];

export const Navbar: React.FC<NavbarProps> = ({ whatsappNumber, onNavigateSection }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const waHref = `https://wa.me/${normalizeWhatsAppNumber(
    whatsappNumber,
  )}?text=${encodeURIComponent('Halo Sahabat Holiday, saya ingin bertanya tentang sewa mobil di Malang.')}`;

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="focus-visible:outline-2 focus-visible:outline-[#008B72] rounded-md"
        >
          <BrandMark />
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="hover:text-[#008B72] transition-colors whitespace-nowrap shrink-0 py-1"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FFA500] hover:bg-[#E69500] text-[#20252B] font-semibold text-sm transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-[#20252B] hover:bg-slate-50"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-2 shadow-lg">
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-[#20252B] hover:bg-slate-50 hover:text-[#008B72]"
            >
              {item.label}
            </a>
          ))}
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg bg-[#008B72] text-white font-semibold text-sm"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Hubungi WhatsApp</span>
          </a>
        </div>
      )}
    </header>
  );
};
