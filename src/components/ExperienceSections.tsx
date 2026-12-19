import React from 'react';
import { MapPin, Quote, ShieldCheck } from 'lucide-react';
import { DESTINATIONS, HERO_ROAD_IMAGE, TESTIMONIALS } from '../data/fleetData';
import { TRANSLATIONS } from '../i18n/translations';
import type { Locale } from '../types/rental';

interface ExperienceSectionsProps {
  locale: Locale;
}

export const ExperienceSections: React.FC<ExperienceSectionsProps> = ({ locale }) => {
  const dict = TRANSLATIONS[locale];

  return (
    <>
      {/* Driver Service Only & Services Band */}
      <section
        id="services"
        className="bg-[#15191D] text-white py-20 lg:py-28"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start pb-14 border-b border-white/15">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#A5B2BB] mb-3">
                {dict.driverSection.kicker}
              </p>
              <h2 className="font-display text-[clamp(1.9rem,3.4vw,3rem)] font-light leading-[1.1] tracking-[-0.01em] text-white text-balance">
                {dict.driverSection.title}
              </h2>
              <p className="mt-5 text-[16px] leading-relaxed text-[#FFFFFF] max-w-2xl">
                {dict.driverSection.statement}
              </p>
            </div>

            <div className="lg:col-span-5 bg-[#303840] p-7 border border-white/10">
              <ShieldCheck className="w-6 h-6 text-[#C9D0D5] mb-3 stroke-[1.5]" />
              <h3 className="font-display text-[20px] font-medium text-white">
                {dict.driverSection.noSelfDriveTitle}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#DFE4E8]">
                {dict.driverSection.noSelfDriveDesc}
              </p>
            </div>
          </div>

          <div className="mt-12">
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#A5B2BB] mb-8">
              {dict.driverSection.servicesTitle}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {dict.driverSection.services.map((service) => (
                <div
                  key={service.index}
                  className="border-t border-white/20 pt-5"
                >
                  <span className="font-mono-num text-[12px] tracking-[0.14em] text-[#A5B2BB]">
                    {service.index}
                  </span>
                  <h3 className="font-display text-[20px] font-medium text-white mt-2">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-[#C9D0D5]/90">
                    {service.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Sahabat Holiday */}
      <section
        id="about"
        className="bg-[#F4F6F7] py-20 lg:py-28 border-b border-[#C9D0D5]"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="max-w-2xl mb-14">
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#303840] mb-3">
              {dict.about.kicker}
            </p>
            <h2 className="font-display text-[clamp(1.9rem,3.2vw,2.9rem)] font-light leading-[1.1] text-[#15191D] text-balance">
              {dict.about.title}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#303840]/85">
              {dict.about.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-10">
            {dict.about.reasons.map((item) => (
              <div
                key={item.index}
                className="flex gap-6 pb-8 border-b border-[#C9D0D5]"
              >
                <span className="font-display text-[36px] font-extralight leading-none text-[#A5B2BB] tabular-nums shrink-0">
                  {item.index}
                </span>
                <div>
                  <h3 className="font-display text-[21px] font-medium text-[#15191D]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#303840]/90">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Malang & Batu Destination Showcase */}
      <section className="bg-white py-20 lg:py-28 border-b border-[#C9D0D5]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            {/* Editorial Mountain Route Image */}
            <div className="lg:col-span-5 relative min-h-[340px] overflow-hidden bg-[#303840]">
              <img
                src={HERO_ROAD_IMAGE}
                alt={
                  locale === 'id'
                    ? 'Jalur wisata pegunungan Malang, Kota Batu, dan Bromo Jawa Timur'
                    : 'Mountain touring road connecting Malang, Batu, and Mount Bromo East Java'
                }
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#15191D]/88 via-[#15191D]/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7 sm:p-8 text-white">
                <p className="text-[11px] font-mono-num tracking-[0.16em] uppercase text-[#C9D0D5]">
                  {dict.destinations.kicker}
                </p>
                <h2 className="font-display text-[28px] sm:text-[32px] font-light leading-[1.12] mt-2">
                  {dict.destinations.title}
                </h2>
                <p className="mt-3 text-[13px] leading-relaxed text-[#DFE4E8]">
                  {dict.destinations.subtitle}
                </p>
              </div>
            </div>

            {/* Destination Rows */}
            <div className="lg:col-span-7 flex flex-col justify-between divide-y divide-[#C9D0D5]">
              {DESTINATIONS.map((dest) => (
                <div
                  key={dest.id}
                  className="py-6 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-4 max-w-lg">
                    <MapPin className="w-4 h-4 text-[#303840] shrink-0 mt-1" />
                    <div>
                      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#303840]/75">
                        <span>{dest.number}</span>
                        <span aria-hidden="true">·</span>
                        <span>{dest.zone[locale]}</span>
                      </div>
                      <h3 className="font-display text-[22px] font-medium text-[#15191D] mt-0.5">
                        {dest.name[locale]}
                      </h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[#303840]/85">
                        {dest.description[locale]}
                      </p>
                    </div>
                  </div>
                  <div className="sm:text-right shrink-0 pl-8 sm:pl-0">
                    <p className="font-mono-num text-[13px] font-semibold text-[#15191D] whitespace-nowrap">
                      {dest.feeNote[locale]}
                    </p>
                    <p className="text-[11px] text-[#303840]/75 mt-1">
                      {dest.distanceNote[locale]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="bg-[#C9D0D5]/35 py-20 lg:py-24 border-b border-[#C9D0D5]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="max-w-2xl mb-12">
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#303840] mb-3">
              {dict.testimonials.kicker}
            </p>
            <h2 className="font-display text-[clamp(1.8rem,3vw,2.6rem)] font-light text-[#15191D]">
              {dict.testimonials.title}
            </h2>
            <p className="mt-3 text-[14px] text-[#303840]/85">
              {dict.testimonials.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.id}
                className="bg-white p-7 border border-[#C9D0D5]/80 flex flex-col justify-between"
              >
                <div>
                  <Quote className="w-5 h-5 text-[#A5B2BB] mb-4" />
                  <p className="text-[14px] leading-relaxed text-[#303840]">
                    {item.quote[locale]}
                  </p>
                </div>
                <footer className="mt-6 pt-4 border-t border-[#C9D0D5]/60">
                  <p className="font-display text-[16px] font-semibold text-[#15191D]">
                    {item.customerName}
                  </p>
                  <p className="text-[12px] text-[#303840]/80 mt-0.5">
                    {item.role[locale]} · {item.vehicleUsed}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
