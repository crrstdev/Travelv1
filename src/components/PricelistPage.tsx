import React from 'react';
import {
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
  buildPricelistInquiryWhatsAppUrl,
  buildVehicleInfoInquiryWhatsAppUrl,
  formatCompactRupiah,
  isVehicleComingSoon,
} from '../utils/bookingLogic';
import { CostEstimatorSection } from './CostEstimatorSection';
import { PageHeader } from './PageHeader';
import { PaymentRefundPolicy } from './PaymentRefundPolicy';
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
  'hiace-commuter',
  'hiace-premio',
  'hiace-premio-luxury',
  'alphard',
  'fortuner',
  'honda-brio',
];

export const PricelistPage: React.FC<PricelistPageProps> = ({
  locale,
  vehicles,
  onNavigateView,
  onOpenVehicleDetail,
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
          component: 'Jasa driver',
          rate: 'Rp250.000',
          note: 'Per hari (terpisah dari harga kendaraan)',
        },
        {
          component: 'Biaya BBM',
          rate: 'Menyesuaikan rute',
          note: 'Berdasarkan rute, tujuan, jarak & jenis kendaraan · diinformasikan sebelum konfirmasi',
        },
        {
          component: 'Jasa booking',
          rate: 'Mulai Rp25.000',
          note: 'Biaya layanan pemesanan (terpisah dari DP & non-refundable)',
        },
        {
          component: 'Tol',
          rate: 'Menyesuaikan rute',
          note: 'Berdasarkan lokasi penjemputan dan gerbang tol yang dilalui',
        },
        {
          component: 'Parkir',
          rate: 'Menyesuaikan lokasi',
          note: 'Berdasarkan tarif aktual lokasi dan durasi parkir',
        },
      ]
    : [
        {
          component: 'Driver service',
          rate: 'Rp250,000',
          note: 'Per day (separate from vehicle rate)',
        },
        {
          component: 'Fuel (BBM)',
          rate: 'Route-dependent',
          note: 'Based on route, destinations, distance & vehicle · communicated before confirmation',
        },
        {
          component: 'Booking service fee',
          rate: 'From Rp25,000',
          note: 'Reservation handling fee (separate from DP & non-refundable)',
        },
        {
          component: 'Tolls',
          rate: 'Route-dependent',
          note: 'Based on pickup point and highway toll gates traversed',
        },
        {
          component: 'Parking',
          rate: 'Location-dependent',
          note: 'Based on actual fees at each destination',
        },
      ];

  return (
    <>
      <PageHeader
        locale={locale}
        kicker={isId ? 'Informasi Harga & Ketentuan' : 'Rates & Policy Guide'}
        title={isId ? 'Pricelist Rental Mobil Malang' : 'Malang Car Rental Pricelist'}
        subtitle={
          isId
            ? 'Daftar harga mulai rental armada dengan driver, rincian biaya tambahan, simulasi estimasi awal, serta ketentuan DP dan pembatalan Sahabat Holiday.'
            : 'Starting chauffeur-driven rental rates, additional fees breakdown, initial cost estimator, and DP & cancellation terms at Sahabat Holiday.'
        }
        currentLabel="Pricelist"
        variant="silver"
        onNavigateHome={() => onNavigateView('home')}
      />

      {/* 1. TABEL HARGA RENTAL ARMADA */}
      <section
        id="vehicle-rental"
        aria-labelledby="fleet-table-heading"
        className="bg-white py-16 lg:py-24 border-b border-[#C9D0D5]"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#C9D0D5]">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-2">
                <Car className="w-3.5 h-3.5" />
                <span>{isId ? '01 · Tabel Harga Rental Armada' : '01 · Fleet Rental Price Table'}</span>
              </p>
              <h2
                id="fleet-table-heading"
                className="font-display text-[clamp(1.8rem,3.2vw,2.75rem)] font-light text-[#15191D]"
              >
                {isId ? 'Daftar Harga Rental Dengan Driver' : 'Chauffeur-Driven Rental Rates'}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#303840]/85">
                {isId
                  ? 'Semua kendaraan hanya tersedia dengan driver profesional, tidak melayani lepas kunci. Harga Avanza, Innova Reborn, dan Innova Zenix merupakan harga mulai.'
                  : 'All vehicles are operated strictly with a professional driver (no self-drive). Avanza, Innova Reborn, and Innova Zenix rates are starting prices.'}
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

          {/* Semantic SEO-friendly Table (Responsive Stacked Cards on Mobile < md) */}
          <div className="mt-8">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">
                {isId
                  ? 'Tabel harga mulai rental mobil Malang dengan driver Sahabat Holiday'
                  : 'Sahabat Holiday Malang chauffeur-driven car rental starting price table'}
              </caption>
              <thead className="hidden md:table-header-group border-b-2 border-[#15191D]">
                <tr className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840]">
                  <th scope="col" className="py-4 pr-4 w-14">No.</th>
                  <th scope="col" className="py-4 pr-6">{isId ? 'Nama Kendaraan' : 'Vehicle Name'}</th>
                  <th scope="col" className="py-4 pr-6">{isId ? 'Harga Mulai / Hari' : 'Starting Rate / Day'}</th>
                  <th scope="col" className="py-4 pr-6">{isId ? 'Status Harga' : 'Price Status'}</th>
                  <th scope="col" className="py-4 pr-6">{isId ? 'Keterangan' : 'Notes'}</th>
                  <th scope="col" className="py-4 text-right">{isId ? 'Pemesanan' : 'Booking'}</th>
                </tr>
              </thead>
              <tbody className="block md:table-row-group divide-y divide-[#C9D0D5]">
                {orderedVehicles.map((vehicle, index) => {
                  const comingSoon = isVehicleComingSoon(vehicle);
                  const isCallMe = !comingSoon && vehicle.pricing.dailyRate <= 0;
                  const detailHref = buildAppRoute(locale, 'vehicle', vehicle.slug);
                  const inquiryWaUrl = buildPricelistInquiryWhatsAppUrl(
                    SITE_CONFIG.whatsappNumber,
                    vehicle.name,
                    locale,
                  );

                  const statusLabel = comingSoon
                    ? 'Coming Soon'
                    : isCallMe
                      ? isId
                        ? 'Konfirmasi WhatsApp'
                        : 'WhatsApp Confirmation'
                      : isId
                        ? 'Harga Mulai'
                        : 'Starting Rate';

                  const noteLabel = comingSoon
                    ? isId
                      ? 'Unit sedang dipersiapkan dan belum dapat dipesan.'
                      : 'Vehicle is being prepared and cannot be booked yet.'
                    : isCallMe
                      ? isId
                        ? 'Wajib dengan driver · Harga & estimasi BBM dikonfirmasi via WhatsApp sesuai rute.'
                        : 'Driver required · Rate & fuel estimate confirmed via WhatsApp based on route.'
                      : isId
                        ? 'Layanan dengan driver (tanpa lepas kunci) · Belum termasuk driver, BBM, tol & parkir.'
                        : 'Driver-required service (no self-drive) · Excludes driver, fuel (BBM), tolls & parking.';

                  return (
                    <tr
                      key={vehicle.slug}
                      data-pricelist-vehicle={vehicle.slug}
                      className={`block md:table-row py-6 md:py-0 ${
                        comingSoon ? 'bg-[#F4F6F7]/80 md:bg-[#F4F6F7]/65 px-4 md:px-0 my-3 md:my-0 border border-[#C9D0D5] md:border-x-0' : ''
                      }`}
                    >
                      {/* No. */}
                      <td className="hidden md:table-cell py-5 pr-4 align-middle font-mono-num text-[12px] text-[#303840]/75">
                        {String(index + 1).padStart(2, '0')}
                      </td>

                      {/* Vehicle Name + Thumbnail */}
                      <td className="block md:table-cell md:py-5 md:pr-6 align-middle">
                        <div className="flex items-center gap-4">
                          <a
                            href={detailHref}
                            onClick={(e) => {
                              e.preventDefault();
                              onOpenVehicleDetail(vehicle);
                            }}
                            className={`protected-media w-24 sm:w-28 aspect-[16/9] rounded-sm shrink-0 flex items-center justify-center overflow-hidden ${
                              vehicle.photoStyle === 'editorial'
                                ? 'bg-[#15191D]'
                                : vehicle.photoStyle === 'studio'
                                  ? 'bg-[#C1C9CF]'
                                  : 'bg-gradient-to-br from-[#DFE4E8] via-[#C9D0D5] to-[#B7C1C8] p-2'
                            }`}
                          >
                            <VehiclePicture
                              src={vehicle.sideImage}
                              alt={vehicle.sideImageAlt[locale]}
                              width={vehicle.sideImageWidth}
                              height={vehicle.sideImageHeight}
                              loading="lazy"
                              className={
                                vehicle.photoStyle === 'editorial'
                                  ? `w-full h-full object-cover ${vehicle.photoObjectPosition || 'object-center'} ${
                                      comingSoon ? 'opacity-90' : ''
                                    }`
                                  : `w-full h-full object-contain object-center ${
                                      comingSoon ? 'opacity-90' : ''
                                    }`
                              }
                            />
                          </a>
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#303840]/75">
                              {String(index + 1).padStart(2, '0')} · {vehicle.categoryLabel[locale]}
                            </p>
                            <h3 className="font-display text-[20px] font-medium text-[#15191D] leading-snug">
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
                          </div>
                        </div>
                      </td>

                      {/* Starting Price / Day */}
                      <td className="flex md:table-cell items-baseline justify-between gap-4 pt-4 md:pt-5 md:pb-5 md:pr-6 align-middle">
                        <span className="md:hidden text-[11px] font-semibold tracking-[0.12em] uppercase text-[#303840]/75">
                          {isId ? 'Harga Mulai / Hari' : 'Starting / Day'}
                        </span>
                        {comingSoon ? (
                          <span className="font-mono-num text-[14px] font-semibold uppercase tracking-[0.06em] text-[#303840]">
                            Coming Soon
                          </span>
                        ) : isCallMe ? (
                          <span className="font-mono-num text-[14px] font-semibold text-[#15191D]">
                            {isId ? 'Konfirmasi WhatsApp' : 'Confirm via WhatsApp'}
                          </span>
                        ) : (
                          <div className="text-right md:text-left">
                            <span className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#303840]/80">
                              {isId ? 'Mulai dari' : 'Starting from'}
                            </span>
                            <span className="font-mono-num text-[19px] sm:text-[20px] font-semibold text-[#15191D]">
                              {formatCompactRupiah(vehicle.pricing.dailyRate, locale)}
                            </span>
                          </div>
                        )}
                      </td>

                      {/* Price Status */}
                      <td className="flex md:table-cell items-center justify-between gap-4 pt-2 md:pt-5 md:pb-5 md:pr-6 align-middle">
                        <span className="md:hidden text-[11px] font-semibold tracking-[0.12em] uppercase text-[#303840]/75">
                          {isId ? 'Status Harga' : 'Status'}
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap ${
                            comingSoon
                              ? 'bg-[#15191D] text-white'
                              : isCallMe
                                ? 'bg-[#E5E9EC] text-[#15191D] border border-[#A5B2BB]'
                                : 'bg-[#F4F6F7] text-[#15191D] border border-[#C9D0D5]'
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </td>

                      {/* Notes */}
                      <td className="block md:table-cell pt-2.5 md:pt-5 md:pb-5 md:pr-6 align-middle text-[13px] leading-relaxed text-[#303840]/90 max-w-xs">
                        {noteLabel}
                      </td>

                      {/* WhatsApp Action */}
                      <td className="block md:table-cell pt-4 md:pt-5 md:pb-5 align-middle md:text-right">
                        {comingSoon ? (
                          <div className="flex flex-col gap-2 md:items-end">
                            <button
                              type="button"
                              disabled
                              aria-disabled="true"
                              className="w-full md:w-auto inline-flex items-center justify-center px-4 py-2.5 bg-[#C9D0D5] text-[#303840] text-[11px] font-semibold tracking-[0.1em] uppercase cursor-not-allowed whitespace-nowrap"
                            >
                              {isId ? 'Belum Tersedia' : 'Not Available'}
                            </button>
                            {vehicle.slug === 'honda-brio' && (
                              <a
                                href={buildVehicleInfoInquiryWhatsAppUrl(
                                  SITE_CONFIG.whatsappNumber,
                                  vehicle.name,
                                  locale,
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-info-inquiry-vehicle={vehicle.slug}
                                className="w-full md:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 border border-[#303840]/40 hover:border-[#15191D] text-[#15191D] text-[10px] font-semibold tracking-[0.08em] uppercase transition-colors whitespace-nowrap"
                              >
                                <MessageCircle className="w-3 h-3" />
                                <span>
                                  {isId
                                    ? 'Tanyakan Informasi Armada'
                                    : 'Ask Fleet Info'}
                                </span>
                              </a>
                            )}
                          </div>
                        ) : (
                          <a
                            href={inquiryWaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-inquire-vehicle={vehicle.slug}
                            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors whitespace-nowrap"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>
                              {isId ? 'Tanya Harga & Booking' : 'Ask Price & Book'}
                            </span>
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Required Table Footnote */}
          <div className="mt-6 bg-[#F4F6F7] border border-[#C9D0D5] border-l-4 border-l-[#15191D] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[14px]">
            <p className="font-semibold text-[#15191D]">
              {isId
                ? 'Harga rental belum termasuk biaya driver, BBM, tol, parkir, dan biaya layanan booking.'
                : 'Rental rates exclude driver fee, fuel (BBM), tolls, parking, and booking service fee.'}
            </p>
            <p className="text-[12px] text-[#303840]">
              {isId
                ? 'Wajib dengan driver · Tidak melayani lepas kunci'
                : 'Driver required · No self-drive available'}
            </p>
          </div>
        </div>
      </section>

      {/* 2. RINCIAN BIAYA TAMBAHAN */}
      <section
        id="additional-fees"
        aria-labelledby="additional-fees-heading"
        className="bg-white py-16 lg:py-24 border-b border-[#C9D0D5]"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 space-y-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#303840] mb-2">
              {isId ? '02 · Rincian Terpisah' : '02 · Separate Breakdown'}
            </p>
            <h2
              id="additional-fees-heading"
              className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-light text-[#15191D]"
            >
              {isId ? 'Biaya Tambahan' : 'Additional Fees'}
            </h2>
          </div>

          <div className="border-t-2 border-[#15191D] border-b border-[#C9D0D5]">
            <table className="w-full border-collapse text-left">
              <thead className="hidden sm:table-header-group border-b border-[#C9D0D5] bg-[#F4F6F7]">
                <tr className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840]">
                  <th scope="col" className="py-4 px-5">
                    {isId ? 'Komponen Biaya' : 'Fee Component'}
                  </th>
                  <th scope="col" className="py-4 px-5">
                    {isId ? 'Tarif' : 'Rate'}
                  </th>
                  <th scope="col" className="py-4 px-5">
                    {isId ? 'Keterangan' : 'Notes'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C9D0D5]">
                {additionalFees.map((fee) => (
                  <tr
                    key={fee.component}
                    className="block sm:table-row py-4 sm:py-0"
                  >
                    <td className="block sm:table-cell sm:py-5 sm:px-5 font-display text-[19px] font-medium text-[#15191D]">
                      {fee.component}
                    </td>
                    <td className="block sm:table-cell pt-1 sm:py-5 sm:px-5 font-mono-num text-[16px] font-semibold text-[#15191D] whitespace-nowrap">
                      {fee.rate}
                    </td>
                    <td className="block sm:table-cell pt-1 sm:py-5 sm:px-5 text-[14px] text-[#303840]">
                      {fee.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-[13px] leading-relaxed text-[#303840]">
            {(isId
              ? [
                  'Biaya driver (Rp250.000/hari) dihitung terpisah dari harga sewa kendaraan.',
                  'Biaya BBM dihitung berdasarkan rute dan tujuan perjalanan serta diinformasikan sebelum konfirmasi.',
                  'Tarif tol menyesuaikan ruas tol dan lokasi penjemputan perjalanan.',
                  'Tarif parkir mengikuti biaya aktual di lokasi wisata, hotel, bandara, atau pemberhentian.',
                  'Biaya jasa booking mulai Rp25.000 terpisah dari DP 50% dan bersifat non-refundable.',
                  'Biaya wilayah Kota Batu: Rp250.000 sekali jalan (Rp500.000 PP). Semua biaya tambahan dikonfirmasi sebelum pembayaran.',
                ]
              : [
                  'Driver fees (Rp250,000/day) are calculated separately from base vehicle rates.',
                  'Fuel (BBM) costs are calculated by travel route and destinations, and shared before confirmation.',
                  'Toll charges depend on pickup points and highway toll gates traversed.',
                  'Parking charges follow actual fees at hotels, attractions, airports, or stops.',
                  'Booking service fee starts from Rp25,000, separate from 50% DP and non-refundable.',
                  'Kota Batu regional fee: Rp250,000 one-way (Rp500,000 round-trip). All fees confirmed before payment.',
                ]
            ).map((note) => (
              <li
                key={note}
                className="bg-[#F4F6F7] border border-[#C9D0D5] px-4 py-3 flex items-start gap-2.5"
              >
                <span className="w-1.5 h-1.5 bg-[#15191D] shrink-0 mt-1.5" />
                <span>{note}</span>
              </li>
            ))}
          </ul>

          {/* Compact Driver & All-In Inquiry Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="bg-[#F4F6F7] border border-[#C9D0D5] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#303840]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{isId ? 'Konfirmasi Jasa Driver' : 'Driver Service Inquiry'}</span>
                </p>
                <p className="font-mono-num text-[20px] font-semibold text-[#15191D]">
                  Rp250.000 <span className="text-[13px] font-sans font-normal text-[#303840]">{isId ? '/ hari' : '/ day'}</span>
                </p>
              </div>
              <a
                href={driverWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-wa-driver="true"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white border border-[#15191D] hover:bg-[#15191D] hover:text-white text-[#15191D] text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{isId ? 'Konfirmasi Driver' : 'Confirm Driver'}</span>
              </a>
            </div>

            <div className="bg-[#15191D] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#C9D0D5]">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>ALL-IN TRAVEL PACKAGE</span>
                </p>
                <p className="font-mono-num text-[15px] font-medium text-[#DFE4E8]">
                  {isId ? 'Harga menyesuaikan rute & durasi' : 'Custom quotation via WhatsApp'}
                </p>
              </div>
              <a
                href={allInWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-wa-allin="true"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white hover:bg-[#DFE4E8] text-[#15191D] text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{isId ? 'Tanya Paket All-In' : 'Ask All-In Package'}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SIMULASI ESTIMASI BIAYA */}
      <CostEstimatorSection locale={locale} vehicles={vehicles} />

      {/* 4. KETENTUAN PEMBAYARAN & 5. KETENTUAN PEMBATALAN DAN REFUND */}
      <PaymentRefundPolicy locale={locale} variant="full" />

      {/* DISCLAIMER & INTERNAL LINKS */}
      <section className="bg-[#F4F6F7] py-14 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 space-y-10">
          <PriceDisclaimer locale={locale} variant="light" />

          <div className="flex flex-wrap items-center gap-3">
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
              href={buildAppRoute(locale, 'estimator')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('estimator');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white border border-[#15191D] text-[#15191D] hover:bg-[#15191D] hover:text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <span>{isId ? 'Hitung Estimasi BBM & Tol' : 'Auto Fuel & Toll Estimator'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={buildAppRoute(locale, 'terms')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('terms');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white border border-[#15191D] text-[#15191D] hover:bg-[#15191D] hover:text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <span>{isId ? 'Syarat & Ketentuan' : 'Terms & Conditions'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={buildAppRoute(locale, 'mou')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('mou');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white border border-[#15191D] text-[#15191D] hover:bg-[#15191D] hover:text-white text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <span>{isId ? 'MOU Pemesanan' : 'Booking MOU'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={buildAppRoute(locale, 'fleet')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('fleet');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#A5B2BB] text-[#303840] hover:border-[#15191D] hover:text-[#15191D] text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <span>{isId ? 'Lihat Semua Armada' : 'Browse Full Fleet'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={buildAppRoute(locale, 'contact')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('contact');
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#A5B2BB] text-[#303840] hover:border-[#15191D] hover:text-[#15191D] text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <span>{isId ? 'Hubungi Kami' : 'Contact Us'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
};
