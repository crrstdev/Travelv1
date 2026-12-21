import React from 'react';
import { ArrowLeft, ArrowRight, Calendar, ChevronRight, Clock, MessageCircle } from 'lucide-react';
import { ARTICLES } from '../data/articlesData';
import { FLEET_VEHICLES } from '../data/fleetData';
import type { ArticleItem, FleetVehicle, Locale, PageView } from '../types/rental';
import { buildAppRoute, formatVehicleRateLabel, isVehicleComingSoon } from '../utils/bookingLogic';
import { PageHeader } from './PageHeader';
import { VehiclePicture } from './VehiclePicture';

interface ArticlesDirectoryPageProps {
  locale: Locale;
  onNavigateView: (view: PageView) => void;
  onOpenArticle: (article: ArticleItem) => void;
}

export const ArticlesDirectoryPage: React.FC<ArticlesDirectoryPageProps> = ({
  locale,
  onNavigateView,
  onOpenArticle,
}) => {
  const isId = locale === 'id';

  return (
    <>
      <PageHeader
        locale={locale}
        kicker={isId ? 'Panduan & Informasi Lokal' : 'Local Travel Guides'}
        title={
          isId
            ? 'Artikel & Panduan Perjalanan Malang'
            : 'Malang Travel Guides & Articles'
        }
        subtitle={
          isId
            ? 'Informasi praktis seputar rental mobil Malang dengan driver, pilihan armada, rute wisata Kota Batu, Gunung Bromo, dan antar jemput Bandara Juanda.'
            : 'Practical guides on chauffeur-driven car rental in Malang, fleet selection, Kota Batu and Mount Bromo routes, and Surabaya Juanda Airport transfers.'
        }
        currentLabel={isId ? 'Artikel' : 'Articles'}
        variant="silver"
        onNavigateHome={() => onNavigateView('home')}
      />

      <section className="bg-white py-16 lg:py-24 border-b border-[#C9D0D5]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {ARTICLES.map((article) => {
              const href = buildAppRoute(locale, 'article', null, null, article.slug);
              return (
                <article
                  key={article.slug}
                  data-article-card={article.slug}
                  className="group flex flex-col border-b border-[#C9D0D5] pb-7"
                >
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenArticle(article);
                    }}
                    className="protected-media relative aspect-[16/9] rounded-sm bg-[#DFE4E8] overflow-hidden block"
                  >
                    <VehiclePicture
                      src={article.heroImage}
                      alt={article.heroImageAlt[locale]}
                      width={article.heroImageWidth}
                      height={article.heroImageHeight}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  </a>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.12em] text-[#303840]/80">
                    <span className="font-semibold text-[#15191D]">
                      {article.category[locale]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono-num">
                      <Calendar className="w-3 h-3" />
                      {article.datePublished}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono-num">
                      <Clock className="w-3 h-3" />
                      {article.readMinutes} {isId ? 'mnt' : 'min'}
                    </span>
                  </div>

                  <h2 className="mt-2.5 font-display text-[22px] font-medium leading-snug text-[#15191D]">
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenArticle(article);
                      }}
                      className="hover:text-[#303840]"
                    >
                      {article.title[locale]}
                    </a>
                  </h2>

                  <p className="mt-2.5 text-[14px] leading-relaxed text-[#303840]/85 line-clamp-3 flex-1">
                    {article.excerpt[locale]}
                  </p>

                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenArticle(article);
                    }}
                    className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#15191D] hover:text-[#303840] pt-3 border-t border-[#C9D0D5]/70"
                  >
                    <span>{isId ? 'Baca Artikel' : 'Read Article'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};

interface ArticleDetailPageProps {
  locale: Locale;
  article: ArticleItem;
  onNavigateView: (view: PageView) => void;
  onOpenArticle: (article: ArticleItem) => void;
  onOpenVehicleDetail: (vehicle: FleetVehicle) => void;
}

export const ArticleDetailPage: React.FC<ArticleDetailPageProps> = ({
  locale,
  article,
  onNavigateView,
  onOpenArticle,
  onOpenVehicleDetail,
}) => {
  const isId = locale === 'id';
  const homeHref = buildAppRoute(locale, 'home');
  const articlesHref = buildAppRoute(locale, 'articles');
  const relatedVehicles = article.relatedVehicleSlugs
    .map((slug) => FLEET_VEHICLES.find((v) => v.slug === slug))
    .filter((v): v is FleetVehicle => Boolean(v));
  const otherArticles = ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <article
      className="bg-white pt-20 lg:pt-24 border-b border-[#C9D0D5]"
      data-article-slug={article.slug}
    >
      {/* Breadcrumb */}
      <div className="bg-[#F4F6F7] border-b border-[#C9D0D5]/70">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[12px] text-[#303840] min-w-0"
          >
            <a
              href={homeHref}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('home');
              }}
              className="hover:text-[#15191D] shrink-0"
            >
              {isId ? 'Beranda' : 'Home'}
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-[#A5B2BB] shrink-0" />
            <a
              href={articlesHref}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('articles');
              }}
              className="hover:text-[#15191D] shrink-0"
            >
              {isId ? 'Artikel' : 'Articles'}
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-[#A5B2BB] shrink-0" />
            <span className="text-[#15191D] font-medium truncate">{article.title[locale]}</span>
          </nav>

          <a
            href={articlesHref}
            onClick={(e) => {
              e.preventDefault();
              onNavigateView('articles');
            }}
            className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#303840] hover:text-[#15191D] shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isId ? 'Semua Artikel' : 'All Articles'}</span>
          </a>
        </div>
      </div>

      {/* Article Hero Header */}
      <header className="max-w-[960px] mx-auto px-5 sm:px-8 pt-12 lg:pt-16 pb-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] uppercase tracking-[0.14em] text-[#303840]">
          <span className="font-semibold text-[#15191D]">{article.category[locale]}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={article.datePublished} className="font-mono-num">
            {isId ? 'Diterbitkan ' : 'Published '}
            {article.datePublished}
          </time>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">
            {article.readMinutes} {isId ? 'menit baca' : 'min read'}
          </span>
        </div>

        <h1 className="mt-4 font-display text-[clamp(2rem,4vw,3.1rem)] font-light leading-[1.12] text-[#15191D] text-balance">
          {article.title[locale]}
        </h1>

        <p className="mt-5 text-[17px] leading-relaxed text-[#303840]/90">
          {article.excerpt[locale]}
        </p>
      </header>

      {/* Featured Image */}
      <div className="max-w-[1040px] mx-auto px-5 sm:px-8">
        <div className="aspect-[16/9] bg-[#DFE4E8] overflow-hidden border border-[#C9D0D5]">
          <VehiclePicture
            src={article.heroImage}
            alt={article.heroImageAlt[locale]}
            width={article.heroImageWidth}
            height={article.heroImageHeight}
            loading="eager"
            fetchPriority="high"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Editorial Body */}
      <div className="max-w-[820px] mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-10">
        {article.sections.map((section) => (
          <section key={section.heading.en} className="space-y-4">
            <h2 className="font-display text-[clamp(1.45rem,2.4vw,1.95rem)] font-medium text-[#15191D] pb-2 border-b border-[#C9D0D5]">
              {section.heading[locale]}
            </h2>
            {section.paragraphs?.[locale]?.map((para, pIdx) => (
              <p
                key={pIdx}
                className="text-[15.5px] leading-[1.78] text-[#303840]"
              >
                {para}
              </p>
            ))}
            {section.bullets && (
              <ul className="space-y-2.5 pl-1 pt-1">
                {section.bullets[locale].map((bullet, bIdx) => (
                  <li
                    key={bIdx}
                    className="flex items-start gap-3 text-[15px] leading-[1.7] text-[#303840]"
                  >
                    <span className="w-1.5 h-1.5 bg-[#15191D] shrink-0 mt-2.5" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {/* Honest Contextual CTA Box */}
        <div className="bg-[#15191D] text-white p-7 sm:p-8 space-y-4 mt-10">
          <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#C9D0D5]">
            Sahabat Holiday · Malang Kota
          </p>
          <h3 className="font-display text-[24px] font-light text-white">
            {isId
              ? 'Siap Merencanakan Perjalanan di Malang?'
              : 'Ready to Plan Your Trip in Malang?'}
          </h3>
          <p className="text-[14px] leading-relaxed text-[#DFE4E8]">
            {isId
              ? 'Cek daftar harga mulai, lakukan simulasi estimasi awal sebelum tol dan parkir, atau hubungi admin melalui WhatsApp untuk konfirmasi ketersediaan armada dengan driver.'
              : 'Check starting daily rates, preview initial estimates before tolls and parking, or contact our team on WhatsApp to confirm driver-included availability.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={buildAppRoute(locale, 'booking')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('booking');
              }}
              className="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-[#DFE4E8] text-[#15191D] text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isId ? 'Buka Halaman Booking' : 'Go to Booking'}</span>
            </a>
            <a
              href={buildAppRoute(locale, 'pricelist')}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('pricelist');
              }}
              className="inline-flex items-center gap-2 px-5 py-3 border border-white/30 hover:border-white text-white text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <span>{isId ? 'Lihat Pricelist' : 'View Pricelist'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Related Fleet */}
      {relatedVehicles.length > 0 && (
        <section className="bg-[#F4F6F7] border-t border-[#C9D0D5] py-14 lg:py-16">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
            <h2 className="font-display text-[24px] font-light text-[#15191D] mb-7">
              {isId ? 'Armada Terkait' : 'Related Vehicles'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedVehicles.map((v) => {
                const href = buildAppRoute(locale, 'vehicle', v.slug);
                return (
                  <a
                    key={v.slug}
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenVehicleDetail(v);
                    }}
                    className="group bg-white border border-[#C9D0D5] p-4 flex flex-col hover:border-[#15191D] transition-colors"
                  >
                    <div
                      className={`protected-media aspect-[16/9] rounded-sm flex items-center justify-center overflow-hidden ${
                        v.photoStyle === 'editorial'
                          ? 'bg-[#15191D]'
                          : v.photoStyle === 'studio'
                            ? 'bg-[#C1C9CF]'
                            : 'bg-[#DFE4E8] p-3'
                      }`}
                    >
                      <VehiclePicture
                        src={v.sideImage}
                        alt={v.sideImageAlt[locale]}
                        width={v.sideImageWidth}
                        height={v.sideImageHeight}
                        loading="lazy"
                        className={
                          v.photoStyle === 'editorial'
                            ? `w-full h-full object-cover ${v.photoObjectPosition || 'object-center'} group-hover:scale-[1.04] transition-transform duration-500 motion-reduce:transition-none`
                            : 'w-full h-full object-contain object-center group-hover:scale-[1.03] transition-transform duration-300 motion-reduce:transition-none'
                        }
                      />
                    </div>
                    <p className="mt-3 text-[10px] uppercase tracking-[0.12em] text-[#303840]/80">
                      {v.categoryLabel[locale]}
                    </p>
                    <p className="font-display text-[18px] font-medium text-[#15191D] mt-0.5">
                      {v.name}
                    </p>
                    <p className="font-mono-num text-[12px] text-[#303840] mt-1 uppercase">
                      {isVehicleComingSoon(v)
                        ? 'Coming Soon'
                        : formatVehicleRateLabel(v.pricing, locale, v.status)}
                    </p>
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Other Articles */}
      <section className="bg-white border-t border-[#C9D0D5] py-14 lg:py-16">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <h2 className="font-display text-[24px] font-light text-[#15191D] mb-7">
            {isId ? 'Panduan Lainnya' : 'More Travel Guides'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherArticles.map((other) => {
              const href = buildAppRoute(locale, 'article', null, null, other.slug);
              return (
                <a
                  key={other.slug}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenArticle(other);
                  }}
                  className="border-t border-[#C9D0D5] pt-4 group block"
                >
                  <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#303840]/80">
                    {other.category[locale]}
                  </p>
                  <p className="mt-1.5 font-display text-[18px] font-medium text-[#15191D] group-hover:text-[#303840]">
                    {other.title[locale]}
                  </p>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </article>
  );
};
