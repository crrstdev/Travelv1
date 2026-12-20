import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Clock, Globe, MapPin, MessageCircle, Plane, Send } from 'lucide-react';
import { SITE_CONFIG } from '../data/fleetData';
import { TRANSLATIONS } from '../i18n/translations';
import type { Locale, PageView } from '../types/rental';
import { buildSimpleWhatsAppUrl, normalizeWhatsAppNumber } from '../utils/bookingLogic';
import { PageHeader } from './PageHeader';

interface ContactPageProps {
  locale: Locale;
  onNavigateView: (view: PageView) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ locale, onNavigateView }) => {
  const dict = TRANSLATIONS[locale].contact;
  const isId = locale === 'id';

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  // Read-only Leaflet OpenStreetMap showing Malang Kota & Kota Batu service coverage (no fake street office pin)
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [-7.94, 112.58],
      zoom: 11,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 16,
    }).addTo(map);

    // Malang Kota coverage circle (Rp 0 area fee)
    L.circle([-7.9797, 112.6304], {
      radius: 4500,
      color: '#15191D',
      weight: 2,
      fillColor: '#303840',
      fillOpacity: 0.16,
    })
      .addTo(map)
      .bindPopup(
        isId ? 'Malang Kota (Rp 0 biaya wilayah)' : 'Malang Kota (Rp 0 area fee)',
      );

    // Kota Batu coverage circle (Rp 250.000 one-way)
    L.circle([-7.8671, 112.5239], {
      radius: 3800,
      color: '#303840',
      weight: 2,
      dashArray: '6, 6',
      fillColor: '#A5B2BB',
      fillOpacity: 0.22,
    })
      .addTo(map)
      .bindPopup(
        isId
          ? 'Kota Batu (+Rp 250.000 sekali jalan / Rp 500.000 PP)'
          : 'Kota Batu (+Rp 250,000 one-way / Rp 500,000 round-trip)',
      );

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [isId]);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !message.trim()) {
      setError(
        isId
          ? 'Mohon isi nama dan pertanyaan Anda terlebih dahulu.'
          : 'Please enter your name and inquiry message.',
      );
      return;
    }

    const lines = isId
      ? [
          'Halo Sahabat Holiday, saya ingin bertanya.',
          '',
          `Nama: ${name.trim()}`,
          ...(phone.trim() ? [`No. WhatsApp: ${phone.trim()}`] : []),
          `Pertanyaan: ${message.trim()}`,
        ]
      : [
          'Hello Sahabat Holiday, I have a question.',
          '',
          `Name: ${name.trim()}`,
          ...(phone.trim() ? [`WhatsApp: ${phone.trim()}`] : []),
          `Question: ${message.trim()}`,
        ];

    const url = `https://wa.me/${normalizeWhatsAppNumber(
      SITE_CONFIG.whatsappNumber,
    )}?text=${encodeURIComponent(lines.join('\n'))}`;
    setSentUrl(url);

    try {
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } catch {
      // User can tap the rendered button cleanly
    }
  };

  const directWaUrl = buildSimpleWhatsAppUrl(SITE_CONFIG.whatsappNumber, locale);
  const inputCls =
    'w-full px-4 py-3 bg-white border border-[#C9D0D5] text-[15px] text-[#15191D] placeholder:text-[#A5B2BB] focus:outline-none focus:border-[#15191D] transition-colors';
  const labelCls =
    'block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#303840] mb-1.5';

  return (
    <>
      <PageHeader
        locale={locale}
        kicker={isId ? 'Komunikasi Langsung' : 'Direct Communication'}
        title={isId ? 'Kontak & Area Layanan' : 'Contact & Service Area'}
        subtitle={
          isId
            ? 'Hubungi tim Sahabat Holiday langsung melalui WhatsApp untuk cek ketersediaan unit, tarif antar jemput bandara, atau jadwal perjalanan Anda.'
            : 'Reach the Sahabat Holiday desk directly via WhatsApp for vehicle availability, airport transfer quotes, or travel planning.'
        }
        currentLabel={isId ? 'Kontak' : 'Contact'}
        variant="charcoal"
        onNavigateHome={() => onNavigateView('home')}
      />

      {/* Contact Info + Simple Inquiry Form */}
      <section className="bg-white py-16 lg:py-24 border-b border-[#C9D0D5]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Direct Contact Details */}
          <div className="lg:col-span-6 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-[#F4F6F7] p-6 border border-[#C9D0D5]">
                <MessageCircle className="w-5 h-5 text-[#15191D] mb-3" />
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#303840]">
                  {isId ? 'WhatsApp Resmi' : 'Official WhatsApp'}
                </p>
                <p className="font-mono-num text-[20px] font-semibold text-[#15191D] mt-1">
                  082343717712
                </p>
                <p className="text-[12px] text-[#303840]/80 mt-0.5">+6282343717712</p>
              </div>

              <div className="bg-[#F4F6F7] p-6 border border-[#C9D0D5]">
                <Globe className="w-5 h-5 text-[#15191D] mb-3" />
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#303840]">
                  {dict.labelDomain}
                </p>
                <p className="text-[18px] font-semibold text-[#15191D] mt-1">
                  {SITE_CONFIG.domain}
                </p>
              </div>

              <div className="bg-[#F4F6F7] p-6 border border-[#C9D0D5]">
                <MapPin className="w-5 h-5 text-[#15191D] mb-3" />
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#303840]">
                  {isId ? 'Area Layanan Utama' : 'Primary Service Area'}
                </p>
                <p className="text-[15px] font-medium text-[#15191D] mt-1">
                  {SITE_CONFIG.cityLabel[locale]}
                </p>
              </div>

              <div className="bg-[#F4F6F7] p-6 border border-[#C9D0D5]">
                <Clock className="w-5 h-5 text-[#15191D] mb-3" />
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#303840]">
                  {dict.labelHours}
                </p>
                <p className="text-[14px] font-medium text-[#15191D] mt-1">{dict.hoursValue}</p>
              </div>
            </div>

            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-7 py-4 bg-[#15191D] hover:bg-[#303840] text-white text-[12px] font-semibold tracking-[0.14em] uppercase transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{dict.chatWhatsapp}</span>
            </a>

            {/* Batu & Airport Service Note */}
            <div className="bg-[#303840] text-white p-6 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#C9D0D5]">
                <Plane className="w-4 h-4" />
                <span>
                  {isId
                    ? 'Layanan Kota Batu & Bandara'
                    : 'Kota Batu & Airport Transfers'}
                </span>
              </div>
              <p className="text-[14px] leading-relaxed text-[#DFE4E8]">
                {isId
                  ? 'Penjemputan/pengantaran Kota Batu dikenakan biaya wilayah Rp 250.000 sekali jalan (Rp 500.000 pulang-pergi). Layanan Bandara Abdul Rachman Saleh Malang dan Bandara Internasional Juanda Surabaya dilayani berdasarkan konfirmasi harga melalui WhatsApp.'
                  : 'Kota Batu pickup/drop-off carries an area fee of Rp 250,000 one-way (Rp 500,000 round-trip). Transfers for Abdul Rachman Saleh Airport Malang and Juanda International Airport Surabaya are arranged with price confirmation via WhatsApp.'}
              </p>
            </div>
          </div>

          {/* Right: Simple WhatsApp Inquiry Form */}
          <div className="lg:col-span-6 bg-[#F4F6F7] border border-[#C9D0D5] p-6 sm:p-8">
            <h2 className="font-display text-[26px] font-light text-[#15191D] pb-3 border-b border-[#C9D0D5]">
              {isId ? 'Kirim Pertanyaan via WhatsApp' : 'Send a WhatsApp Inquiry'}
            </h2>
            <p className="mt-3 text-[14px] text-[#303840]/85">
              {isId
                ? 'Tulis pertanyaan singkat Anda tanpa perlu membuat akun. Pesan langsung diteruskan ke WhatsApp 082343717712.'
                : 'Send a quick question with no account needed. Your message opens directly in WhatsApp 082343717712.'}
            </p>

            <form onSubmit={handleInquirySubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="inq-name" className={labelCls}>
                  {isId ? 'Nama' : 'Name'} *
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isId ? 'Nama Anda' : 'Your name'}
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="inq-phone" className={labelCls}>
                  {isId ? 'Nomor WhatsApp (Opsional)' : 'WhatsApp Number (Optional)'}
                </label>
                <input
                  id="inq-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={isId ? 'Contoh: 081234567890' : 'Example: +6281234567890'}
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="inq-msg" className={labelCls}>
                  {isId ? 'Pertanyaan / Pesan' : 'Question / Message'} *
                </label>
                <textarea
                  id="inq-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    isId
                      ? 'Contoh: Apakah Hiace Premio tersedia tanggal 25 untuk rute Malang–Bromo?'
                      : 'Example: Is Hiace Premio available for a Malang–Bromo trip?'
                  }
                  className={inputCls}
                />
              </div>

              {error && (
                <p role="alert" className="text-[13px] font-medium text-[#7F1D1D]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#15191D] hover:bg-[#303840] text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{isId ? 'Kirim ke WhatsApp' : 'Send via WhatsApp'}</span>
              </button>

              {sentUrl && (
                <div className="pt-2">
                  <a
                    href={sentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#15191D] bg-white text-[#15191D] text-[12px] font-semibold tracking-[0.1em] uppercase"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{isId ? 'Buka Chat WhatsApp' : 'Open WhatsApp Chat'}</span>
                  </a>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Service Area Map + Terms */}
      <section className="bg-[#F4F6F7] py-16 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[24px] font-light text-[#15191D] mb-4">
              {isId ? 'Peta Area Layanan Malang Kota & Kota Batu' : 'Malang Kota & Kota Batu Service Area Map'}
            </h2>
            <div
              ref={mapContainerRef}
              className="w-full h-[360px] border border-[#C9D0D5] bg-[#DFE4E8] z-0"
              aria-label={isId ? 'Peta area layanan Malang dan Batu' : 'Service area map'}
            />
            <p className="mt-2.5 text-[12px] text-[#303840]/80">
              {isId
                ? 'Menampilkan cakupan wilayah layanan (bukan alamat kantor fisik). Koordinat penjemputan dikonfirmasi melalui WhatsApp.'
                : 'Displays general service coverage (not a physical office address). Exact pickup locations are confirmed via WhatsApp.'}
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#15191D] text-white p-7">
            <h2 className="font-display text-[22px] font-light pb-4 border-b border-white/15">
              {dict.termsTitle}
            </h2>
            <ul className="mt-5 space-y-3.5">
              {dict.termsItems.map((term, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[13px] leading-relaxed text-[#DFE4E8]">
                  <span className="font-mono-num text-[11px] text-[#A5B2BB] mt-0.5 shrink-0">
                    0{idx + 1}
                  </span>
                  <span>{term}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
};
