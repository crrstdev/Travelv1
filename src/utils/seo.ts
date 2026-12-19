import { SITE_CONFIG } from '../data/fleetData';
import { TRANSLATIONS } from '../i18n/translations';
import type { AppRoute, FleetVehicle } from '../types/rental';
import { buildAppRoute } from './bookingLogic';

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

export function applySeoMetadata(
  route: AppRoute,
  vehicle: FleetVehicle | null,
): void {
  const { lang, view } = route;
  const dict = TRANSLATIONS[lang];

  document.documentElement.lang = lang;

  let title = dict.meta.homeTitle;
  let description = dict.meta.homeDescription;
  let keywords = dict.meta.homeKeywords;
  let ogImage = `${SITE_CONFIG.canonicalOrigin}/src/assets/vehicles/hiace-premio-side.webp`;

  if (view === 'fleet') {
    title = dict.meta.fleetTitle;
    description = dict.meta.fleetDescription;
    keywords = dict.meta.fleetKeywords;
  } else if (view === 'vehicle' && vehicle) {
    title = vehicle.seo.title[lang];
    description = vehicle.seo.description[lang];
    keywords = vehicle.seo.keywords[lang];
    ogImage = `${SITE_CONFIG.canonicalOrigin}${vehicle.sideImage}`;
  }

  const canonicalPath = buildAppRoute(lang, view, vehicle?.slug);
  const idPath = buildAppRoute('id', view, vehicle?.slug);
  const enPath = buildAppRoute('en', view, vehicle?.slug);

  const canonicalUrl = `${SITE_CONFIG.canonicalOrigin}${canonicalPath}`;
  const idUrl = `${SITE_CONFIG.canonicalOrigin}${idPath}`;
  const enUrl = `${SITE_CONFIG.canonicalOrigin}${enPath}`;

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'keywords', keywords);

  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:locale', lang === 'id' ? 'id_ID' : 'en_US');
  upsertMeta('property', 'og:image', ogImage);

  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', ogImage);

  upsertLink('canonical', canonicalUrl);
  upsertLink('alternate', idUrl, 'id');
  upsertLink('alternate', enUrl, 'en');
  upsertLink('alternate', idUrl, 'x-default');

  // Dynamic BreadcrumbList + Vehicle JSON-LD schema
  const existing = document.getElementById('sahabat-dynamic-schema');
  if (existing) existing.remove();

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
      name: lang === 'id' ? 'Armada' : 'Our Fleet',
      item: `${SITE_CONFIG.canonicalOrigin}${buildAppRoute(lang, 'fleet')}`,
    });
  }

  if (view === 'vehicle' && vehicle) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: vehicle.name,
      item: canonicalUrl,
    });
  }

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    },
  ];

  if (view === 'vehicle' && vehicle) {
    graph.push({
      '@type': 'Vehicle',
      name: vehicle.name,
      description: vehicle.description[lang],
      image: ogImage,
      brand: {
        '@type': 'Brand',
        name: 'Toyota',
      },
      modelDate: vehicle.specs.year,
      seatingCapacity: vehicle.specs.passengersMax,
      vehicleTransmission: vehicle.specs.transmission[lang],
      fuelType: vehicle.specs.fuelType[lang],
      offers:
        vehicle.pricing.priceMode === 'starting_estimate' && vehicle.pricing.dailyRate > 0
          ? {
              '@type': 'Offer',
              priceCurrency: 'IDR',
              price: vehicle.pricing.dailyRate,
              availability: 'https://schema.org/InStock',
              url: canonicalUrl,
            }
          : {
              '@type': 'Offer',
              priceCurrency: 'IDR',
              availability: 'https://schema.org/InStock',
              url: canonicalUrl,
            },
    });
  }

  const script = document.createElement('script');
  script.id = 'sahabat-dynamic-schema';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  });
  document.head.appendChild(script);
}
