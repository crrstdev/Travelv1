import React from 'react';
import { ArrowRight, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { DESTINATIONS, HERO_ROAD_IMAGE, SERVICE_STANDARDS } from '../data/fleetData';
import { TRANSLATIONS } from '../i18n/translations';
import type { Locale, PageView } from '../types/rental';
import { buildAppRoute } from '../utils/bookingLogic';
import { PageHeader } from './PageHeader';
import { VehiclePicture } from './VehiclePicture';

interface AboutPageProps {
  locale: Locale;
  onNavigateView: (view: PageView) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ locale, onNavigateView }) => {
  const dict = TRANSLATIONS[locale];
  const isId = locale === 'id';

  const visionText = isId
    ? 'Menjadi pilihan layanan transportasi dengan sopir yang tepercaya, tertata, dan transparan bagi pelanggan di Malang Kota, Kota Batu, dan Jawa Timur.'
    : 'To be a trusted, well-organized, and transparent chauffeur-driven transportation choice for travelers across Malang Kota, Kota Batu, and East Java.';

  const missions = isId
    ? [
        'Menyediakan unit kendaraan bersih dan terawat yang selalu diperiksa sebelum jadwal penjemputan.',
        'Menjalankan seluruh layanan dengan sopir profesional tanpa skema lepas kunci demi standar keselamatan.',
        'Menyampaikan informasi tarif, biaya wilayah Batu, serta status ketersediaan unit secara jujur melalui WhatsApp.',
      ]
    : [
        'Maintain clean, well-inspected vehicles checked prior to every scheduled pickup.',
        'Operate strictly with professional drivers and no self-drive rentals to uphold safety standards.',
        'Communicate rental estimates, Kota Batu area fees, and vehicle availability honestly via WhatsApp.',
      ];

  return (
    <>
      <PageHeader
        locale={locale}
        kicker={isId ? 'Profil Layanan' : 'Company Profile'}
        title={isId ? 'Tentang Sahabat Holiday' : 'About Sahabat Holiday'}
        subtitle={
          isId
            ? 'Berbasis di Malang Kota, Jawa Timur, Sahabat Holiday fokus pada layanan sewa mobil dengan sopir profesional yang rapi, aman, dan mudah dipesan melalui WhatsApp.'
            : 'Based in Malang Kota, East Java, Sahabat Holiday focuses on professional chauffeur-driven car rental that is organized, safe, and easy to arrange via WhatsApp.'
        }
        currentLabel={isId ? 'Tentang Kami' : 'About Us'}
        variant="silver"
        onNavigateHome={() => onNavigateView('home')}
      />

      {/* Editorial Company Profile Split */}
      <section className="bg-white py-20 lg:py-24 border-b border-[#C9D0D5]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 relative aspect-[4/5] bg-[#303840] overflow-hidden">
            <VehiclePicture
              src={HERO_ROAD_IMAGE}
              alt={
                isId
                  ? 'Jalur wisata pegunungan Malang dan Kota Batu'
                  : 'Mountain touring route connecting Malang and Batu'
              }
              width={896}
              height={1200}
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#15191D]/70 via-transparent to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-6 text-white">
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#C9D0D5]">
                Malang Kota · East Java
              </p>
              <p className="font-display text-[22px] font-light mt-1">
                {isId ? 'Khusus Layanan Dengan Sopir' : 'Chauffeur-Driven Only'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-2">
                {isId ? 'Profil Layanan' : 'Service Profile'}
              </p>
              <h2 className="font-display text-[clamp(1.8rem,3vw,2.7rem)] font-light leading-[1.1] text-[#15191D]">
                {dict.driverSection.title}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[#303840]/90">
                {isId
                  ? 'Sahabat Holiday melayani kebutuhan mobilitas keluarga, rombongan wisata, kunjungan kerja, hingga antar jemput Bandara Abdul Rachman Saleh Malang dan Bandara Internasional Juanda Surabaya. Pemesanan dilakukan langsung bersama tim admin tanpa keharusan registrasi akun atau dashboard rumit.'
                  : 'Sahabat Holiday supports family trips, group tours, business travel, and airport transfers covering Abdul Rachman Saleh Airport Malang and Juanda International Airport Surabaya. Reservations are handled directly with our team via WhatsApp without accounts or portals.'}
              </p>
            </div>

            {/* Chauffeur-Only Box */}
            <div className="bg-[#15191D] text-white p-6 sm:p-7 flex items-start gap-4">
              <ShieldCheck className="w-6 h-6 text-[#C9D0D5] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-[20px] font-medium">
                  {dict.driverSection.noSelfDriveTitle}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#DFE4E8]">
                  {dict.driverSection.noSelfDriveDesc}
                </p>
              </div>
            </div>

            {/* Vision & Mission */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="bg-[#F4F6F7] p-6 border border-[#C9D0D5]">
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#303840]">
                  {isId ? 'Visi' : 'Vision'}
                </p>
                <p className="mt-3 text-[14px] leading-relaxed text-[#15191D]">{visionText}</p>
              </div>
              <div className="bg-[#F4F6F7] p-6 border border-[#C9D0D5]">
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#303840]">
                  {isId ? 'Misi' : 'Mission'}
                </p>
                <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[#303840]">
                  {missions.map((m) => (
                    <li key={m} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 bg-[#15191D] shrink-0" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Advantages & Service Standards */}
      <section className="bg-[#F4F6F7] py-20 lg:py-24 border-b border-[#C9D0D5]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="max-w-2xl mb-12">
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-2">
              {dict.standards.kicker}
            </p>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.6rem)] font-light text-[#15191D]">
              {isId ? 'Keunggulan & Standar Operasional' : 'Service Advantages & Standards'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mb-12">
            {SERVICE_STANDARDS.map((item) => (
              <div key={item.id} className="bg-white p-7 border border-[#C9D0D5]">
                <span className="font-mono-num text-[12px] tracking-[0.14em] text-[#A5B2BB]">
                  {item.number}
                </span>
                <h3 className="font-display text-[20px] font-medium text-[#15191D] mt-2">
                  {item.title[locale]}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#303840]">
                  {item.description[locale]}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-6 border-t border-[#C9D0D5]">
            {dict.about.reasons.map((item) => (
              <div key={item.index}>
                <span className="font-mono-num text-[12px] text-[#303840]/60">{item.index}</span>
                <h3 className="font-display text-[18px] font-medium text-[#15191D] mt-1">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#303840]/85">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Operating Area */}
      <section className="bg-white py-20 lg:py-24 border-b border-[#C9D0D5]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="max-w-2xl mb-10">
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-2">
              {dict.destinations.kicker}
            </p>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.6rem)] font-light text-[#15191D]">
              {isId ? 'Area Operasional Malang Raya & Kota Batu' : 'Malang & Batu Operating Coverage'}
            </h2>
          </div>

          <div className="divide-y divide-[#C9D0D5] border-y border-[#C9D0D5]">
            {DESTINATIONS.map((dest) => (
              <div
                key={dest.id}
                className="py-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="flex items-start gap-4 max-w-2xl">
                  <MapPin className="w-4 h-4 text-[#303840] shrink-0 mt-1" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#303840]/75">
                      {dest.number} · {dest.zone[locale]}
                    </p>
                    <h3 className="font-display text-[21px] font-medium text-[#15191D]">
                      {dest.name[locale]}
                    </h3>
                    <p className="mt-1 text-[14px] text-[#303840]/85">{dest.description[locale]}</p>
                  </div>
                </div>
                <div className="sm:text-right shrink-0 pl-8 sm:pl-0">
                  <p className="font-mono-num text-[13px] font-semibold text-[#15191D]">
                    {dest.feeNote[locale]}
                  </p>
                  <p className="text-[11px] text-[#303840]/75 mt-1">{dest.distanceNote[locale]}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <a
              href={buildAppRoute(locale, 'booking')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('booking');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#15191D] hover:bg-[#303840] text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isId ? 'Pesan via WhatsApp' : 'Book via WhatsApp'}</span>
            </a>
            <a
              href={buildAppRoute(locale, 'fleet')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('fleet');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#15191D] text-[#15191D] hover:bg-[#15191D] hover:text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <span>{isId ? 'Lihat Armada' : 'Explore Fleet'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
};
