import { ARTICLES } from '../data/articlesData';
import { FLEET_VEHICLES, SITE_CONFIG } from '../data/fleetData';
import { PARTNERS } from '../data/partnersData';
import { TRANSLATIONS } from '../i18n/translations';
import type { AppRoute, ArticleItem, FleetVehicle, PartnerItem } from '../types/rental';
import { buildAppRoute, isVehicleComingSoon } from './bookingLogic';

export interface RouteSeoData {
  lang: 'id' | 'en';
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
  canonicalUrl: string;
  idUrl: string;
  enUrl: string;
  jsonLd: Record<string, unknown>;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string): void {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]`;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) {
      el.setAttribute('hreflang', hreflang);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function buildVehicleJsonLd(
  vehicle: FleetVehicle,
  lang: 'id' | 'en',
  canonicalUrl: string,
): Record<string, unknown> {
  const ogImage = `${SITE_CONFIG.canonicalOrigin}${vehicle.sideImage}`;
  const isComingSoon = isVehicleComingSoon(vehicle);

  const schema: Record<string, unknown> = {
    '@type': 'Vehicle',
    '@id': `${canonicalUrl}#vehicle`,
    name: vehicle.name,
    category: vehicle.categoryLabel[lang],
    description: vehicle.description[lang],
    image: ogImage,
    url: canonicalUrl,
    brand: {
      '@type': 'Brand',
      name: vehicle.brand || 'Toyota',
    },
  };

  if (vehicle.specsVerified) {
    schema.modelDate = vehicle.specs.year;
    if (vehicle.specs.passengersMax) {
      schema.seatingCapacity = vehicle.specs.passengersMax;
    }
    schema.vehicleTransmission = vehicle.specs.transmission[lang];
    schema.fuelType = vehicle.specs.fuelType[lang];
  }

  if (!isComingSoon) {
    if (vehicle.pricing.priceMode === 'starting_estimate' && vehicle.pricing.dailyRate > 0) {
      schema.offers = {
        '@type': 'Offer',
        priceCurrency: 'IDR',
        priceSpecification: {
          '@type': 'PriceSpecification',
          minPrice: vehicle.pricing.dailyRate,
          priceCurrency: 'IDR',
        },
        url: canonicalUrl,
        seller: {
          '@id': `${SITE_CONFIG.canonicalOrigin}/#business`,
        },
      };
    } else {
      schema.offers = {
        '@type': 'Offer',
        priceCurrency: 'IDR',
        url: canonicalUrl,
        seller: {
          '@id': `${SITE_CONFIG.canonicalOrigin}/#business`,
        },
      };
    }
  }

  return schema;
}

export function buildRouteSeoData(
  route: AppRoute,
  vehicle: FleetVehicle | null,
  partner: PartnerItem | null = null,
  article: ArticleItem | null = null,
): RouteSeoData {
  const { lang, view } = route;
  const dict = TRANSLATIONS[lang];

  let title = dict.meta.homeTitle;
  let description = dict.meta.homeDescription;
  let keywords = dict.meta.homeKeywords;
  let ogImage = `${SITE_CONFIG.canonicalOrigin}/src/assets/vehicles/hiace-premio-side.webp`;

  if (view === 'fleet') {
    title = dict.meta.fleetTitle;
    description = dict.meta.fleetDescription;
    keywords = dict.meta.fleetKeywords;
  } else if (view === 'pricelist') {
    title = dict.meta.pricelistTitle;
    description = dict.meta.pricelistDescription;
    keywords = dict.meta.pricelistKeywords;
  } else if (view === 'booking') {
    title = dict.meta.bookingTitle;
    description = dict.meta.bookingDescription;
    keywords = dict.meta.bookingKeywords;
  } else if (view === 'about') {
    title = dict.meta.aboutTitle;
    description = dict.meta.aboutDescription;
    keywords = dict.meta.aboutKeywords;
    ogImage = `${SITE_CONFIG.canonicalOrigin}/src/assets/vehicles/hero-bromo-road.webp`;
  } else if (view === 'contact') {
    title = dict.meta.contactTitle;
    description = dict.meta.contactDescription;
    keywords = dict.meta.contactKeywords;
  } else if (view === 'partners') {
    title =
      lang === 'id'
        ? 'Our Partners – Direktori Partner Sahabat Holiday Malang'
        : 'Our Partners – Sahabat Holiday Partner Directory';
    description =
      lang === 'id'
        ? 'Growing Together, Creating Better Experiences. Jelajahi profil partner Sahabat Holiday: PickupMe Laundry dan Acaravia.'
        : 'Growing Together, Creating Better Experiences. Explore partners featured by Sahabat Holiday: PickupMe Laundry and Acaravia.';
    keywords =
      lang === 'id'
        ? 'Our Partners Sahabat Holiday, Partner Malang, PickupMe Laundry, Acaravia'
        : 'Sahabat Holiday Partners, Malang Partner Directory, PickupMe Laundry, Acaravia';
  } else if (view === 'partner' && partner) {
    title = partner.seo.title[lang];
    description = partner.seo.description[lang];
    keywords = partner.seo.keywords[lang];
    ogImage = `${SITE_CONFIG.canonicalOrigin}${partner.logoUrl}`;
  } else if (view === 'articles') {
    title =
      lang === 'id'
        ? 'Artikel & Panduan Perjalanan Malang | Sahabat Holiday'
        : 'Malang Travel Articles & Guides | Sahabat Holiday';
    description =
      lang === 'id'
        ? 'Kumpulan panduan rental mobil Malang dengan driver, wisata keluarga, rute Bromo, sewa Hiace rombongan, dan transfer Bandara Juanda ke Malang.'
        : 'Curated guides on Malang chauffeur-driven car rental, family itineraries, Bromo routes, Hiace group charters, and Juanda Airport transfers.';
    keywords =
      lang === 'id'
        ? 'Artikel Rental Mobil Malang, Panduan Wisata Malang Batu, Rute Malang Bromo, Transfer Bandara Juanda'
        : 'Malang Car Rental Articles, Malang Batu Travel Guide, Juanda Transfer Tips';
    ogImage = `${SITE_CONFIG.canonicalOrigin}/src/assets/vehicles/hero-bromo-road.webp`;
  } else if (view === 'article' && article) {
    title = article.seo.title[lang];
    description = article.seo.description[lang];
    keywords = article.seo.keywords[lang];
    ogImage = `${SITE_CONFIG.canonicalOrigin}${article.heroImage}`;
  } else if (view === 'terms') {
    title =
      lang === 'id'
        ? 'Syarat dan Ketentuan Layanan Sahabat Holiday'
        : 'Sahabat Holiday Service Terms and Conditions';
    description =
      lang === 'id'
        ? 'Syarat dan ketentuan lengkap (13 Pasal) layanan rental mobil dengan sopir Sahabat Holiday Malang: cakupan wilayah, biaya driver, BBM berdasarkan rute, tol, parkir, DP 50%, jasa booking, serta kebijakan pembatalan & refund.'
        : 'Complete 13-article terms and conditions for Sahabat Holiday chauffeur-driven car rental in Malang: service coverage, driver fee, route-based fuel (BBM), tolls, parking, 50% DP, booking fee, and cancellation/refund policy.';
    keywords =
      lang === 'id'
        ? 'Syarat dan Ketentuan Sahabat Holiday, Ketentuan Biaya BBM Rute, Ketentuan DP 50%, Kebijakan Refund Rental Mobil Malang'
        : 'Sahabat Holiday Terms and Conditions, Route Fuel Policy, 50% DP Policy, Malang Car Rental Refund Policy';
  } else if (view === 'mou') {
    title =
      lang === 'id'
        ? 'MOU Pemesanan Layanan Rental Mobil – Sahabat Holiday'
        : 'Booking Memorandum of Understanding (MOU) – Sahabat Holiday';
    description =
      lang === 'id'
        ? 'Ringkasan kesepakatan pemesanan (MOU) Sahabat Holiday mencakup komponen biaya (kendaraan, driver, BBM, tol, parkir, booking fee), ketentuan DP 50%, perubahan rute, pembatalan, dan 18 informasi pemesanan.'
        : 'Booking agreement summary (MOU) for Sahabat Holiday covering vehicle, driver, fuel (BBM), tolls, parking, booking fee, 50% DP, route changes, cancellation, and 18 booking summary fields.';
    keywords =
      lang === 'id'
        ? 'MOU Pemesanan Sahabat Holiday, Kesepakatan Rental Mobil Malang, Klausul BBM Tol Parkir, Ketentuan DP dan Refund'
        : 'Sahabat Holiday Booking MOU, Car Rental Agreement Malang, Fuel Tolls Parking Clause, DP and Refund Summary';
  } else if (view === 'estimator') {
    title =
      lang === 'id'
        ? 'Estimasi Otomatis BBM & Tarif Tol Rental Mobil Malang | Sahabat Holiday'
        : 'Automated Fuel & Toll Car Rental Estimator Malang | Sahabat Holiday';
    description =
      lang === 'id'
        ? 'Kalkulasi otomatis estimasi biaya BBM, tarif tol Jawa Timur, jasa driver, dan perkiraan total rental mobil Malang berdasarkan rute jalan aktual serta referensi resmi Pertamina & BPJT.'
        : 'Calculate automated fuel (BBM) and East Java toll estimates for Malang car rental based on real road-network routes and official Pertamina & BPJT reference rates.';
    keywords =
      lang === 'id'
        ? 'Estimasi BBM Rental Mobil Malang, Hitung Tarif Tol Malang Surabaya, Kalkulator Sewa Mobil Malang, Estimasi Rental Mobil Sahabat Holiday'
        : 'Malang Car Rental Estimator, Fuel Cost Calculator Malang, Malang Surabaya Toll Tariff, Sahabat Holiday Estimator';
  } else if (view === 'vehicle' && vehicle) {
    title = vehicle.seo.title[lang];
    description = vehicle.seo.description[lang];
    keywords = vehicle.seo.keywords[lang];
    ogImage = `${SITE_CONFIG.canonicalOrigin}${vehicle.sideImage}`;
  }

  const canonicalPath = buildAppRoute(lang, view, vehicle?.slug, partner?.slug, article?.slug);
  const idPath = buildAppRoute('id', view, vehicle?.slug, partner?.slug, article?.slug);
  const enPath = buildAppRoute('en', view, vehicle?.slug, partner?.slug, article?.slug);

  const canonicalUrl = `${SITE_CONFIG.canonicalOrigin}${canonicalPath}`;
  const idUrl = `${SITE_CONFIG.canonicalOrigin}${idPath}`;
  const enUrl = `${SITE_CONFIG.canonicalOrigin}${enPath}`;

  const breadcrumbItems: Array<Record<string, unknown>> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: lang === 'id' ? 'Beranda' : 'Home',
      item: `${SITE_CONFIG.canonicalOrigin}/${lang}/`,
    },
  ];

  if (view === 'fleet' || view === 'vehicle') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: lang === 'id' ? 'Armada' : 'Fleet',
      item: `${SITE_CONFIG.canonicalOrigin}${buildAppRoute(lang, 'fleet')}`,
    });
  } else if (view === 'pricelist') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: 'Pricelist',
      item: canonicalUrl,
    });
  } else if (view === 'booking') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: 'Booking',
      item: canonicalUrl,
    });
  } else if (view === 'about') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: lang === 'id' ? 'Tentang Kami' : 'About Us',
      item: canonicalUrl,
    });
  } else if (view === 'contact') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: lang === 'id' ? 'Kontak' : 'Contact',
      item: canonicalUrl,
    });
  } else if (view === 'partners' || view === 'partner') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: 'Our Partners',
      item: `${SITE_CONFIG.canonicalOrigin}${buildAppRoute(lang, 'partners')}`,
    });
  } else if (view === 'articles' || view === 'article') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: lang === 'id' ? 'Artikel' : 'Articles',
      item: `${SITE_CONFIG.canonicalOrigin}${buildAppRoute(lang, 'articles')}`,
    });
  } else if (view === 'terms') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: lang === 'id' ? 'Syarat & Ketentuan' : 'Terms & Conditions',
      item: canonicalUrl,
    });
  } else if (view === 'mou') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: lang === 'id' ? 'MOU Pemesanan' : 'Booking MOU',
      item: canonicalUrl,
    });
  } else if (view === 'estimator') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: lang === 'id' ? 'Estimasi Rental' : 'Rental Estimator',
      item: canonicalUrl,
    });
  }

  if (view === 'vehicle' && vehicle) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: vehicle.name,
      item: canonicalUrl,
    });
  } else if (view === 'partner' && partner) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: partner.name,
      item: canonicalUrl,
    });
  } else if (view === 'article' && article) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: article.title[lang],
      item: canonicalUrl,
    });
  }

  const primaryImageId = `${canonicalUrl}#primaryimage`;
  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'ImageObject',
      '@id': primaryImageId,
      url: ogImage,
      contentUrl: ogImage,
      caption: title,
    },
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description,
      inLanguage: lang === 'id' ? 'id-ID' : 'en',
      isPartOf: {
        '@id': `${SITE_CONFIG.canonicalOrigin}/#website`,
      },
      about: {
        '@id': `${SITE_CONFIG.canonicalOrigin}/#business`,
      },
      primaryImageOfPage: {
        '@id': primaryImageId,
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    },
  ];

  if (view === 'fleet') {
    graph.push({
      '@type': 'ItemList',
      name: lang === 'id' ? 'Armada Sahabat Holiday' : 'Sahabat Holiday Fleet',
      itemListElement: FLEET_VEHICLES.map((v, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: v.name,
        url: `${SITE_CONFIG.canonicalOrigin}${buildAppRoute(lang, 'vehicle', v.slug)}`,
      })),
    });
  }

  if (view === 'partners') {
    graph.push({
      '@type': 'ItemList',
      name: 'Sahabat Holiday Partners',
      itemListElement: PARTNERS.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: p.name,
        url: `${SITE_CONFIG.canonicalOrigin}${buildAppRoute(lang, 'partner', null, p.slug)}`,
      })),
    });
  }

  if (view === 'articles') {
    graph.push({
      '@type': 'ItemList',
      name: lang === 'id' ? 'Artikel & Panduan Perjalanan Malang' : 'Malang Travel Articles & Guides',
      itemListElement: ARTICLES.map((a, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: a.title[lang],
        url: `${SITE_CONFIG.canonicalOrigin}${buildAppRoute(lang, 'article', null, null, a.slug)}`,
      })),
    });
  }

  if (view === 'article' && article) {
    graph.push({
      '@type': 'BlogPosting',
      '@id': `${canonicalUrl}#article`,
      headline: article.title[lang],
      description: article.excerpt[lang],
      image: [ogImage],
      datePublished: article.datePublished,
      dateModified: article.dateModified,
      inLanguage: lang === 'id' ? 'id-ID' : 'en',
      mainEntityOfPage: {
        '@id': `${canonicalUrl}#webpage`,
      },
      author: {
        '@id': `${SITE_CONFIG.canonicalOrigin}/#organization`,
      },
      publisher: {
        '@id': `${SITE_CONFIG.canonicalOrigin}/#organization`,
      },
    });
  }

  if (view === 'vehicle' && vehicle) {
    graph.push(buildVehicleJsonLd(vehicle, lang, canonicalUrl));
  }

  return {
    lang,
    title,
    description,
    keywords,
    ogImage,
    canonicalUrl,
    idUrl,
    enUrl,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': graph,
    },
  };
}

export function applySeoMetadata(
  route: AppRoute,
  vehicle: FleetVehicle | null,
  partner: PartnerItem | null = null,
  article: ArticleItem | null = null,
): void {
  const seo = buildRouteSeoData(route, vehicle, partner, article);
  document.documentElement.lang = seo.lang;

  document.title = seo.title;
  upsertMeta('name', 'description', seo.description);
  upsertMeta('name', 'keywords', seo.keywords);
  upsertMeta('name', 'robots', 'index, follow');

  upsertMeta('property', 'og:title', seo.title);
  upsertMeta('property', 'og:description', seo.description);
  upsertMeta('property', 'og:url', seo.canonicalUrl);
  upsertMeta('property', 'og:locale', seo.lang === 'id' ? 'id_ID' : 'en_US');
  upsertMeta('property', 'og:locale:alternate', seo.lang === 'id' ? 'en_US' : 'id_ID');
  upsertMeta('property', 'og:image', seo.ogImage);

  upsertMeta('name', 'twitter:title', seo.title);
  upsertMeta('name', 'twitter:description', seo.description);
  upsertMeta('name', 'twitter:image', seo.ogImage);

  upsertLink('canonical', seo.canonicalUrl);
  upsertLink('alternate', seo.idUrl, 'id-ID');
  upsertLink('alternate', seo.enUrl, 'en');
  upsertLink('alternate', seo.idUrl, 'x-default');

  const existing = document.getElementById('sahabat-dynamic-schema');
  if (existing) existing.remove();

  const script = document.createElement('script');
  script.id = 'sahabat-dynamic-schema';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(seo.jsonLd);
  document.head.appendChild(script);
}
