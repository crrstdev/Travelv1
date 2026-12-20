import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Car,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/fleetData';
import type { FleetVehicle, Locale, PageView, VehicleSlug } from '../types/rental';
import {
  buildAllInWhatsAppUrl,
  buildAppRoute,
  buildDriverServiceWhatsAppUrl,
  isVehicleComingSoon,
} from '../utils/bookingLogic';
import { PageHeader } from './PageHeader';
import { PriceDisclaimer } from './PriceDisclaimer';
import { VehiclePicture } from './VehiclePicture';

interface PricelistPageProps {
  locale: Locale;
  vehicles: FleetVehicle[];
  onNavigateView: (view: PageView) => void;
  onOpenVehicleDetail: (vehicle: FleetVehicle) => void;
  onBookVehicle: (vehicle: FleetVehicle) => void;
}

const PRICELIST_ORDER: VehicleSlug[] = [
  'avanza',
  'innova-reborn',
  'innova-zenix',
  'hiace-premio',
  'hiace-commuter',
  'alphard',
  'fortuner',
];

export const PricelistPage: React.FC<PricelistPageProps> = ({
  locale,
  vehicles,
  onNavigateView,
  onOpenVehicleDetail,
  onBookVehicle,
}) => {
  const isId = locale === 'id';

  const orderedVehicles = PRICELIST_ORDER.map((slug) =>
    vehicles.find((v) => v.slug === slug),
  ).filter((v): v is FleetVehicle => Boolean(v));

  const driverWaUrl = buildDriverServiceWhatsAppUrl(SITE_CONFIG.whatsappNumber, locale);
  const allInWaUrl = buildAllInWhatsAppUrl(SITE_CONFIG.whatsappNumber, locale);

  const additionalFees = isId
    ? [
        {
          index: '01',
          label: 'Penjemputan Kota Batu',
          value: 'Rp250.000',
          unit: 'per sekali jalan',
          note: 'Biaya tambahan wilayah untuk penjemputan dari area Kota Batu.',
        },
        {
          index: '02',
          label: 'Pengantaran Kota Batu',
          value: 'Rp250.000',
          unit: 'per sekali jalan',
          note: 'Biaya tambahan wilayah untuk pengantaran menuju area Kota Batu.',
        },
        {
          index: '03',
          label: 'Airport Transfer',
          value: 'Konfirmasi via WhatsApp',
          unit: 'MLG / SUB',
          note: 'Tarif antar jemput Bandara Abdul Rachman Saleh Malang & Juanda Surabaya menyesuaikan jadwal dan tujuan.',
        },
        {
          index: '04',
          label: 'Biaya Perjalanan Tambahan',
          value: 'Menyesuaikan Rute',
          unit: 'berdasarkan kebutuhan',
          note: 'Biaya luar kota, overtime, parkir, tol, atau rute khusus disesuaikan berdasarkan kebutuhan dan tujuan perjalanan.',
        },
      ]
    : [
        {
          index: '01',
          label: 'Kota Batu Pickup',
          value: 'Rp250.000',
          unit: 'per one-way',
          note: 'Regional surcharge for pickups originating within Kota Batu.',
        },
        {
          index: '02',
          label: 'Kota Batu Drop-off',
          value: 'Rp250.000',
          unit: 'per one-way',
          note: 'Regional surcharge for drop-offs ending within Kota Batu.',
        },
        {
          index: '03',
          label: 'Airport Transfer',
          value: 'Confirm via WhatsApp',
          unit: 'MLG / SUB',
          note: 'Rates for Abdul Rachman Saleh Malang & Juanda Surabaya depend on schedule and destination.',
        },
        {
          index: '04',
          label: 'Additional Travel Fees',
          value: 'Route Dependent',
          unit: 'based on trip needs',
          note: 'Intercity routes, overtime, tolls, parking, or special requests vary by destination and travel requirements.',
        },
      ];

  return (
    <>
      <PageHeader
        locale={locale}
        kicker={isId ? 'Informasi Tarif & Layanan' : 'Rates & Service Guide'}
        title="Transparent Pricing, Comfortable Journey"
        subtitle={
          isId
            ? 'Temukan informasi layanan dan estimasi biaya perjalanan bersama Sahabat Holiday.'
            : 'Explore our service options and estimated travel cost guide with Sahabat Holiday.'
        }
        currentLabel="Pricelist"
        variant="silver"
        onNavigateHome={() => onNavigateView('home')}
      />

      {/* A. VEHICLE RENTAL */}
      <section
        id="vehicle-rental"
        className="bg-white py-16 lg:py-24 border-b border-[#C9D0D5]"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#C9D0D5]">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-2">
                <Car className="w-3.5 h-3.5" />
                <span>{isId ? 'A. Rental Kendaraan' : 'A. Vehicle Rental'}</span>
              </div>
              <h2 className="font-display text-[clamp(1.8rem,3.2vw,2.75rem)] font-light text-[#15191D]">
                {isId ? 'Daftar Armada & Informasi Tarif' : 'Fleet Overview & Rate Inquiry'}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#303840]/85">
                {isId
                  ? 'Seluruh unit aktif dilayani bersama sopir profesional tanpa layanan lepas kunci. Tarif kendaraan dikonfirmasi sesuai tanggal, rute, dan durasi perjalanan Anda.'
                  : 'All active vehicles are operated exclusively with a professional driver (no self-drive). Vehicle rates are confirmed based on your travel dates, route, and duration.'}
              </p>
            </div>
            <a
              href={buildAppRoute(locale, 'fleet')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('fleet');
              }}
              className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] uppercase text-[#15191D] hover:text-[#303840] pb-1 border-b border-[#15191D] self-start md:self-end shrink-0"
            >
              <span>{isId ? 'Lihat Galeri Armada' : 'View Fleet Gallery'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="divide-y divide-[#C9D0D5] border-b border-[#C9D0D5]">
            {orderedVehicles.map((vehicle) => {
              const comingSoon = isVehicleComingSoon(vehicle);
              const detailHref = buildAppRoute(locale, 'vehicle', vehicle.slug);
              const bookingHref = buildAppRoute(locale, 'booking');

              return (
                <article
                  key={vehicle.slug}
                  data-pricelist-vehicle={vehicle.slug}
                  className={`py-7 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center ${
                    comingSoon ? 'bg-[#F4F6F7]/70 -mx-5 sm:-mx-8 lg:-mx-14 px-5 sm:px-8 lg:px-14' : ''
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="lg:col-span-3">
                    <a
                      href={detailHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenVehicleDetail(vehicle);
                      }}
                      className="block relative aspect-[16/9] bg-gradient-to-br from-[#DFE4E8] via-[#C9D0D5] to-[#B7C1C8] p-3 flex items-center justify-center overflow-hidden group"
                    >
                      <VehiclePicture
                        src={vehicle.sideImage}
                        alt={vehicle.sideImageAlt[locale]}
                        width={vehicle.sideImageWidth}
                        height={vehicle.sideImageHeight}
                        loading="lazy"
                        className={`w-full h-full object-contain drop-shadow-[0_10px_14px_rgba(21,25,29,0.22)] transition-transform duration-300 group-hover:scale-[1.03] ${
                          comingSoon ? 'opacity-85' : ''
                        }`}
                      />
                      {comingSoon && (
                        <span className="absolute top-2.5 right-2.5 bg-[#15191D] text-white text-[9px] font-semibold tracking-[0.2em] uppercase px-2.5 py-1">
                          Coming Soon
                        </span>
                      )}
                    </a>
                  </div>

                  {/* Vehicle Name & Info */}
                  <div className="lg:col-span-4 space-y-1.5">
                    <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#303840]/80">
                      {vehicle.categoryLabel[locale]}
                      {vehicle.specsVerified && (
                        <>
                          {' '}
                          · {vehicle.specs.passengers}{' '}
                          {isId ? 'Penumpang' : 'Passengers'}
                        </>
                      )}
                    </p>
                    <h3 className="font-display text-[24px] font-medium text-[#15191D]">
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
                    <p className="text-[13px] leading-relaxed text-[#303840]/85">
                      {comingSoon
                        ? isId
                          ? 'Kendaraan sedang dipersiapkan dan belum tersedia untuk pemesanan saat ini.'
                          : 'This vehicle is currently being prepared and is not yet open for booking.'
                        : isId
                          ? 'Termasuk standar layanan dengan sopir profesional · Tanpa lepas kunci.'
                          : 'Chauffeur-driven service only · No self-drive available.'}
                    </p>
                  </div>

                  {/* Price Column (Honest — zero fabricated rates) */}
                  <div className="lg:col-span-2">
                    {comingSoon ? (
                      <div>
                        <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#303840]">
                          Status
                        </p>
                        <p className="font-mono-num text-[14px] font-semibold uppercase tracking-[0.06em] text-[#15191D] mt-1">
                          Coming Soon
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#303840]/75">
                          {isId ? 'Tarif Kendaraan' : 'Vehicle Rate'}
                        </p>
                        <p className="font-mono-num text-[15px] font-semibold text-[#15191D] mt-1">
                          Price on Request
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="lg:col-span-3 flex flex-wrap lg:justify-end gap-2.5">
                    {comingSoon ? (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="inline-flex items-center justify-center px-5 py-3 bg-[#C9D0D5] text-[#303840] text-[11px] font-semibold tracking-[0.12em] uppercase cursor-not-allowed"
                      >
                        {isId ? 'Belum Tersedia' : 'Not Yet Available'}
                      </button>
                    ) : (
                      <a
                        href={bookingHref}
                        data-inquire-vehicle={vehicle.slug}
                        onClick={(e) => {
                          e.preventDefault();
                          onBookVehicle(vehicle);
                        }}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors whitespace-nowrap"
                      >
                        <span>{isId ? 'Tanyakan Harga' : 'Ask for Price'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <a
                      href={detailHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenVehicleDetail(vehicle);
                      }}
                      className="inline-flex items-center justify-center px-4 py-3 border border-[#303840]/35 hover:border-[#15191D] text-[#15191D] text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors whitespace-nowrap"
                    >
                      {isId ? 'Detail' : 'Details'}
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* B. DRIVER SERVICE & C. ALL-IN TRAVEL PACKAGE */}
      <section className="bg-[#F4F6F7] py-16 lg:py-24 border-b border-[#C9D0D5]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* B. DRIVER SERVICE */}
          <div
            id="driver-service"
            className="bg-white border border-[#C9D0D5] p-7 sm:p-10 flex flex-col justify-between gap-8"
          >
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840]">
                <ShieldCheck className="w-4 h-4" />
                <span>{isId ? 'B. Jasa Sopir' : 'B. Driver Service'}</span>
              </div>

              <div>
                <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.2rem)] font-light text-[#15191D]">
                  {isId ? 'Layanan Sopir Profesional' : 'Professional Driver Service'}
                </h2>
                <div className="mt-4 flex items-baseline gap-2 pb-4 border-b border-[#C9D0D5]">
                  <span className="font-mono-num text-[clamp(1.85rem,3vw,2.5rem)] font-semibold text-[#15191D]">
                    Rp250.000
                  </span>
                  <span className="text-[14px] text-[#303840]">
                    {isId ? '/ hari' : '/ day'}
                  </span>
                </div>
              </div>

              <p className="text-[15px] leading-relaxed text-[#303840]">
                {isId
                  ? 'Jasa sopir profesional untuk menemani perjalanan Anda dengan nyaman.'
                  : 'Professional driver service to accompany your journey comfortably and safely.'}
              </p>

              <div className="bg-[#F4F6F7] border border-[#C9D0D5] p-4 flex items-start gap-3 text-[13px] leading-relaxed text-[#15191D]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#303840]" />
                <p>
                  {isId
                    ? 'Biaya sopir merupakan tarif jasa terpisah. Mohon konfirmasi kepada tim admin apakah jasa sopir sudah termasuk dalam paket kendaraan sebelum menghitung total biaya agar tidak terjadi double charge.'
                    : 'The driver fee is a separate service rate. Please confirm with our team whether driver service is already included in your vehicle package before calculating the total cost to avoid double charges.'}
                </p>
              </div>
            </div>

            <div>
              <a
                href={driverWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-wa-driver="true"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#15191D] hover:bg-[#303840] text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {isId ? 'Konfirmasi Jasa Sopir via WhatsApp' : 'Confirm Driver Service via WhatsApp'}
                </span>
              </a>
            </div>
          </div>

          {/* C. ALL-IN TRAVEL PACKAGE */}
          <div
            id="all-in-package"
            className="bg-[#15191D] text-white p-7 sm:p-10 flex flex-col justify-between gap-8 relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-[38%] bg-[#303840]/35"
              style={{ clipPath: 'polygon(42% 0%, 100% 0%, 100% 100%, 0% 100%)' }}
            />

            <div className="relative z-10 space-y-5">
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C9D0D5]">
                <Briefcase className="w-4 h-4" />
                <span>{isId ? 'C. Paket All-In' : 'C. All-In Service'}</span>
              </div>

              <div>
                <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.2rem)] font-light tracking-[0.04em] uppercase text-white">
                  ALL-IN TRAVEL PACKAGE
                </h2>
                <div className="mt-4 pb-4 border-b border-white/15">
                  <p className="font-mono-num text-[clamp(1.35rem,2.4vw,1.9rem)] font-medium text-[#DFE4E8]">
                    Contact Us for Quotation
                  </p>
                </div>
              </div>

              <p className="text-[15px] leading-relaxed text-[#DFE4E8]">
                {isId
                  ? 'Paket perjalanan dengan layanan yang dapat disesuaikan berdasarkan tujuan, durasi perjalanan, jenis kendaraan dan kebutuhan pelanggan.'
                  : 'A customizable travel package tailored to your destination, trip duration, vehicle preference, and specific travel requirements.'}
              </p>

              <p className="text-[13px] leading-relaxed text-[#A5B2BB]">
                {isId
                  ? 'Dapatkan penawaran transparan sesuai itinerary Anda di Malang Kota, Kota Batu, Bromo, maupun perjalanan antarkota Jawa Timur.'
                  : 'Request a transparent quotation matching your itinerary across Malang Kota, Kota Batu, Mount Bromo, or East Java intercity routes.'}
              </p>
            </div>

            <div className="relative z-10">
              <a
                href={allInWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-wa-allin="true"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-white hover:bg-[#DFE4E8] text-[#15191D] text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {isId
                    ? 'Hubungi WhatsApp untuk Harga All-In'
                    : 'Contact WhatsApp for All-In Price'}
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* D. ADDITIONAL FEES & PRICE DISCLAIMER */}
      <section
        id="additional-fees"
        className="bg-white py-16 lg:py-24"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 space-y-14">
          <div>
            <div className="max-w-2xl mb-8">
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-2">
                {isId ? 'D. Biaya Tambahan' : 'D. Additional Fees'}
              </p>
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-light text-[#15191D]">
                {isId ? 'Rincian Biaya Wilayah & Kebutuhan Khusus' : 'Regional & Trip Add-On Fees'}
              </h2>
            </div>

            <div className="divide-y divide-[#C9D0D5] border-y border-[#C9D0D5]">
              {additionalFees.map((fee) => (
                <div
                  key={fee.index}
                  className="py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-4 max-w-2xl">
                    <span className="font-mono-num text-[12px] tracking-[0.14em] text-[#A5B2BB] mt-1">
                      {fee.index}
                    </span>
                    <div>
                      <h3 className="font-display text-[19px] font-medium text-[#15191D]">
                        {fee.label}
                      </h3>
                      <p className="text-[13px] text-[#303840]/85 mt-0.5">{fee.note}</p>
                    </div>
                  </div>
                  <div className="sm:text-right pl-8 sm:pl-0 shrink-0">
                    <p className="font-mono-num text-[16px] font-semibold text-[#15191D]">
                      {fee.value}
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.1em] text-[#303840]/75 mt-0.5">
                      {fee.unit}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Required Price Disclaimer */}
          <PriceDisclaimer locale={locale} variant="light" />

          {/* Internal Navigation CTAs */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <a
              href={buildAppRoute(locale, 'booking')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('booking');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#15191D] hover:bg-[#303840] text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isId ? 'Lanjut ke Halaman Booking' : 'Go to Booking Page'}</span>
            </a>
            <a
              href={buildAppRoute(locale, 'fleet')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('fleet');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#15191D] text-[#15191D] hover:bg-[#15191D] hover:text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <span>{isId ? 'Lihat Semua Armada' : 'Browse Full Fleet'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
};
