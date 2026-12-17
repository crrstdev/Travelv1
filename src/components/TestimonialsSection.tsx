import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import type { TestimonialItem } from '../types/rental';

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  testimonials,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  if (testimonials.length === 0) {
    return null;
  }

  const current = testimonials[activeIndex % testimonials.length];

  return (
    <section className="relative py-20 bg-white overflow-hidden border-t border-slate-100">
      {/* Subtle Orange & Emerald ambient side glows matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 w-72 h-72 rounded-full bg-[#FFA500]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-8 w-80 h-80 rounded-full bg-[#008B72]/15 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#20252B]">
            Kata Pelanggan Sahabat Holiday
          </h2>
          <p className="text-sm sm:text-base text-slate-500">
            Pengalaman nyata perjalanan bersama armada kami di Malang Kota, Batu, dan Jawa Timur.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Testimonial Card */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-1" aria-label={`Rating ${current.rating} dari 5`}>
                  {Array.from({ length: current.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-4 h-4 fill-[#FFA500] text-[#FFA500]"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <Quote className="w-6 h-6 text-[#008B72]/40" aria-hidden="true" />
              </div>

              <blockquote className="text-base sm:text-lg text-[#20252B] leading-relaxed font-medium">
                “{current.quote}”
              </blockquote>

              <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100">
                <div>
                  <p className="text-base font-bold text-[#20252B]">{current.customerName}</p>
                  <p className="text-xs sm:text-sm text-slate-500">
                    {current.customerRole}
                    {current.vehicleUsed ? ` · ${current.vehicleUsed}` : ''}
                  </p>
                </div>

                {testimonials.length > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Testimoni sebelumnya"
                      onClick={() =>
                        setActiveIndex(
                          (prev) => (prev - 1 + testimonials.length) % testimonials.length,
                        )
                      }
                      className="w-10 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-[#20252B] cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Testimoni berikutnya"
                      onClick={() =>
                        setActiveIndex((prev) => (prev + 1) % testimonials.length)
                      }
                      className="w-10 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-[#20252B] cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Avatar Selector Cluster */}
          <div className="lg:col-span-5 flex flex-wrap items-center justify-center gap-4">
            {testimonials.map((t, idx) => {
              const active = idx === activeIndex % testimonials.length;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Lihat testimoni ${t.customerName}`}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#008B72] bg-[#008B72]/5 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                      active
                        ? 'bg-[#008B72] text-white'
                        : 'bg-[#FFA500]/15 text-[#20252B]'
                    }`}
                  >
                    {t.avatarInitials}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-[#20252B] truncate">
                      {t.customerName}
                    </span>
                    <span className="block text-xs text-slate-500 truncate">
                      {t.vehicleUsed || t.customerRole}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
