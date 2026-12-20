import React from 'react';
import { ArrowRight, MessageCircle, Plane, ShieldCheck } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  FleetVehicle,
  Locale,
  PageView,
  PartnerItem,
  TripServiceType,
  VehicleSlug,
} from '../types/rental';
import { buildAppRoute, formatVehicleRateLabel } from '../utils/bookingLogic';
import { HeroShowcase } from './HeroShowcase';
import { PartnersSliderSection } from './PartnersSliderSection';
import { VehiclePicture } from './VehiclePicture';

interface HomePageProps {
  locale: Locale;
  vehicles: FleetVehicle[];
  heroSlug: VehicleSlug;
  onChangeHeroSlug: (slug: VehicleSlug) => void;
  onOpenVehicleDetail: (vehicle: FleetVehicle) => void;
  onBookVehicle: (vehicle: FleetVehicle) => void;
  onNavigateView: (view: PageView, presetService?: TripServiceType) => void;
  onOpenPartner: (partner: PartnerItem) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  locale,
  vehicles,
  heroSlug,
  onChangeHeroSlug,
  onOpenVehicleDetail,
  onBookVehicle,
  onNavigateView,
  onOpenPartner,
}) => {
  const dict = TRANSLATIONS[locale];
  const featured = vehicles.filter((v) => v.status === 'available').slice(0, 3);
  const fleetHref = buildAppRoute(locale, 'fleet');
  const bookingHref = buildAppRoute(locale, 'booking');

  return (
    <>
      {/* 1. Full-Screen Luxury Automotive Hero Slider */}
      <HeroShowcase
        locale={locale}
        vehicles={vehicles}
        activeSlug={heroSlug}
        onChangeActiveSlug={onChangeHeroSlug}
        onOpenVehicleDetail={onOpenVehicleDetail}
        onExploreFleet={() => onNavigateView('fleet')}
        onBookVehicle={onBookVehicle}
      />

      {/* 2. Brand Introduction Strip */}
      <section className="bg-white border-b border-[#C9D0D5] py-16 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#303840] mb-3">
              {locale === 'id' ? 'Sahabat Holiday · Malang Kota' : 'Sahabat Holiday · Malang Kota'}
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.9rem)] font-light leading-[1.1] text-[#15191D] text-balance">
              {locale === 'id'
                ? 'Rental Mobil Dengan Sopir Profesional di Malang & Kota Batu'
                : 'Chauffeur-Driven Car Rental Across Malang & Batu'}
            </h2>
          </div>
          <div className="lg:col-span-5 space-y-5">
            <p className="text-[15px] leading-relaxed text-[#303840]/90">
              {locale === 'id'
                ? 'Solusi transportasi privat yang bersih, tepat waktu, dan transparan untuk perjalanan harian, wisata keluarga, maupun antar jemput bandara. Seluruh unit wajib menggunakan sopir profesional tanpa layanan lepas kunci.'
                : 'Clean, punctual, and transparent private transport for daily trips, family tours, and airport transfers. Every vehicle is operated by a professional driver with no self-drive option.'}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={fleetHref}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateView('fleet');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#15191D] text-[#15191D] hover:bg-[#15191D] hover:text-white text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors"
              >
                <span>{locale === 'id' ? 'Lihat Armada' : 'Explore Fleet'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={bookingHref}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateView('booking');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{locale === 'id' ? 'Pesan Sekarang' : 'Book Now'}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Highlighted Flagship Fleet (Strictly 3 units max on Home) */}
      <section className="bg-[#F4F6F7] border-b border-[#C9D0D5] py-20 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-[#C9D0D5]">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-2">
                {locale === 'id' ? 'Armada Unggulan' : 'Featured Fleet'}
              </p>
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.6rem)] font-light text-[#15191D]">
                {locale === 'id' ? 'Tiga Pilihan Utama Perjalanan Anda' : 'Three Signature Vehicles'}
              </h2>
            </div>
            <a
              href={fleetHref}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('fleet');
              }}
              className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] uppercase text-[#15191D] hover:text-[#303840] pb-1 border-b border-[#15191D] self-start sm:self-end"
            >
              <span>{locale === 'id' ? 'Lihat Semua Armada (7)' : 'View All Fleet (7)'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            {featured.map((vehicle) => {
              const detailHref = buildAppRoute(locale, 'vehicle', vehicle.slug);
              return (
                <article
                  key={vehicle.slug}
                  data-featured-vehicle={vehicle.slug}
                  className="group flex flex-col border-b border-[#C9D0D5] pb-6"
                >
                  <a
                    href={detailHref}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenVehicleDetail(vehicle);
                    }}
                    className="relative aspect-[16/10] bg-gradient-to-br from-[#DFE4E8] via-[#C9D0D5] to-[#B7C1C8] p-5 flex items-center justify-center overflow-hidden"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-0 w-[34%] bg-[#303840]/12"
                      style={{ clipPath: 'polygon(40% 0%, 100% 0%, 100% 100%, 0% 100%)' }}
                    />
                    <span className="absolute top-3.5 left-4 font-mono-num text-[11px] tracking-[0.14em] text-[#303840]/80">
                      {vehicle.orderNumber}
                    </span>
                    <VehiclePicture
                      src={vehicle.sideImage}
                      alt={vehicle.sideImageAlt[locale]}
                      width={vehicle.sideImageWidth}
                      height={vehicle.sideImageHeight}
                      loading="lazy"
                      className="relative z-10 w-full h-full object-contain drop-shadow-[0_14px_20px_rgba(21,25,29,0.28)] transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </a>

                  <p className="mt-4 text-[11px] tracking-[0.12em] uppercase text-[#303840]/80">
                    {vehicle.categoryLabel[locale]} · {vehicle.specs.passengers}{' '}
                    {dict.fleet.passengersUnit}
                  </p>
                  <h3 className="mt-1.5 font-display text-[22px] font-medium text-[#15191D]">
                    <a
                      href={detailHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenVehicleDetail(vehicle);
                      }}
                      className="hover:text-[#303840]"
                    >
                      {vehicle.name}
                    </a>
                  </h3>
                  <div className="mt-3 flex items-center justify-between gap-2 pt-3 border-t border-[#C9D0D5]/70 text-[12px]">
                    <span className="font-mono-num font-semibold text-[#15191D] uppercase tracking-[0.04em]">
                      {formatVehicleRateLabel(vehicle.pricing, locale, vehicle.status)}
                    </span>
                    <a
                      href={detailHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenVehicleDetail(vehicle);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#303840] hover:text-[#15191D]"
                    >
                      <span>{dict.fleet.viewDetails}</span>
                      <ArrowRight className="w-3 h-3" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Service Advantages */}
      <section className="bg-white border-b border-[#C9D0D5] py-20 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="max-w-2xl mb-12">
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-2">
              {dict.about.kicker}
            </p>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.6rem)] font-light text-[#15191D]">
              {dict.about.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {dict.about.reasons.map((item) => (
              <div key={item.index} className="border-t border-[#C9D0D5] pt-5">
                <span className="font-mono-num text-[12px] tracking-[0.16em] text-[#A5B2BB]">
                  {item.index}
                </span>
                <h3 className="font-display text-[19px] font-medium text-[#15191D] mt-2">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#303840]/85">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Airport Transfer Highlight Band */}
      <section className="bg-[#15191D] text-white py-20 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C9D0D5] mb-3">
              <Plane className="w-4 h-4" />
              <span>{locale === 'id' ? 'Antar Jemput Bandara' : 'Airport Transfer'}</span>
            </div>
            <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.9rem)] font-light leading-[1.1] text-white text-balance">
              {locale === 'id'
                ? 'Layanan Bandara Abdul Rachman Saleh & Juanda Surabaya'
                : 'Abdul Rachman Saleh & Juanda Surabaya Airport Transfers'}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#DFE4E8] max-w-2xl">
              {locale === 'id'
                ? 'Tersedia penjemputan, pengantaran, maupun perjalanan pulang-pergi menuju hotel atau alamat Anda di Malang Kota dan Kota Batu. Tarif dikonfirmasi langsung melalui WhatsApp sesuai jadwal dan jumlah penumpang.'
                : 'Available for pickup, drop-off, and round-trip transfers straight to your hotel or address in Malang Kota and Batu. Rates are confirmed directly via WhatsApp based on your schedule and party size.'}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={bookingHref}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateView('booking', 'airport_transfer');
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white hover:bg-[#DFE4E8] text-[#15191D] text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {locale === 'id' ? 'Pesan Transfer Bandara' : 'Book Airport Transfer'}
                </span>
              </a>
              <a
                href={fleetHref}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateView('fleet');
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-white/30 hover:border-white text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
              >
                <span>{locale === 'id' ? 'Lihat Semua Armada' : 'Browse Full Fleet'}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#303840] p-7 border border-white/10 space-y-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#C9D0D5] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-[18px] font-medium text-white">
                  {locale === 'id' ? 'Transparansi Tarif & Area' : 'Transparent Area Pricing'}
                </h3>
                <p className="mt-1.5 text-[13px] text-[#DFE4E8] leading-relaxed">
                  {locale === 'id'
                    ? 'Malang Kota Rp 0 biaya tambahan wilayah · Kota Batu Rp 250.000 sekali jalan (Rp 500.000 pulang-pergi) · Tarif bandara dikonfirmasi melalui WhatsApp.'
                    : 'Malang Kota Rp 0 area fee · Kota Batu Rp 250,000 one-way (Rp 500,000 round-trip) · Airport transfer rates confirmed via WhatsApp.'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-white/15 text-[12px]">
              <div className="bg-[#15191D]/60 p-3.5">
                <p className="text-[#A5B2BB] uppercase tracking-[0.1em] text-[10px]">MLG</p>
                <p className="text-white font-medium mt-1">
                  {locale === 'id'
                    ? 'Bandara Abdul Rachman Saleh Malang'
                    : 'Abdul Rachman Saleh Airport Malang'}
                </p>
              </div>
              <div className="bg-[#15191D]/60 p-3.5">
                <p className="text-[#A5B2BB] uppercase tracking-[0.1em] text-[10px]">SUB</p>
                <p className="text-white font-medium mt-1">
                  {locale === 'id'
                    ? 'Bandara Internasional Juanda Surabaya'
                    : 'Juanda International Airport Surabaya'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Our Partners Horizontal Logo Slider */}
      <PartnersSliderSection
        locale={locale}
        onNavigateView={onNavigateView}
        onOpenPartner={onOpenPartner}
      />
    </>
  );
};
