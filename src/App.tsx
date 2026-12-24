import React, { useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { ArticleDetailPage, ArticlesDirectoryPage } from './components/ArticlesPages';
import { BackToTopButton } from './components/BackToTopButton';
import { BookingSection } from './components/BookingSection';
import { ContactPage } from './components/ContactPage';
import { FleetGallerySection } from './components/FleetGallerySection';
import { HomePage } from './components/HomePage';
import { MouPage, TermsPage } from './components/LegalPages';
import { Navbar } from './components/Navbar';
import { PageHeader } from './components/PageHeader';
import { PartnerDetailPage } from './components/PartnerDetailPage';
import { PartnersDirectoryPage } from './components/PartnersDirectoryPage';
import { PricelistPage } from './components/PricelistPage';
import { RentalEstimatorPage } from './components/RentalEstimatorPage';
import { SiteFooter } from './components/SiteFooter';
import { VehicleDetailPage } from './components/VehicleDetailPage';
import { ARTICLES } from './data/articlesData';
import { FLEET_VEHICLES } from './data/fleetData';
import { PARTNERS } from './data/partnersData';
import { TRANSLATIONS } from './i18n/translations';
import type {
  AppRoute,
  ArticleItem,
  FleetVehicle,
  Locale,
  PageView,
  PartnerItem,
  TripServiceType,
  VehicleSlug,
} from './types/rental';
import { buildAppRoute, isVehicleComingSoon, parseAppRoute } from './utils/bookingLogic';
import { installImageProtection } from './utils/imageProtection';
import { applySeoMetadata } from './utils/seo';

const LANG_STORAGE_KEY = 'sahabat_holiday_lang';

function resolveInitialRoute(): AppRoute {
  let savedLang: Locale = 'id';
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'en' || stored === 'id') {
      savedLang = stored;
    }
  } catch {
    // Ignore storage errors in restricted browser contexts
  }
  return parseAppRoute(window.location.pathname, savedLang);
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => resolveInitialRoute());
  const [heroSlug, setHeroSlug] = useState<VehicleSlug>(FLEET_VEHICLES[0].slug);
  const [bookingSlug, setBookingSlug] = useState<VehicleSlug>(FLEET_VEHICLES[0].slug);
  const [bookingServicePreset, setBookingServicePreset] = useState<TripServiceType | undefined>(
    undefined,
  );

  const activeVehicle: FleetVehicle | null =
    route.view === 'vehicle' && route.vehicleSlug
      ? FLEET_VEHICLES.find((v) => v.slug === route.vehicleSlug) || null
      : null;

  const activePartner: PartnerItem | null =
    route.view === 'partner' && route.partnerSlug
      ? PARTNERS.find((p) => p.slug === route.partnerSlug) || null
      : null;

  const activeArticle: ArticleItem | null =
    route.view === 'article' && route.articleSlug
      ? ARTICLES.find((a) => a.slug === route.articleSlug) || null
      : null;

  // Keep SEO metadata, canonical, hreflang, and JSON-LD synced with current route & locale
  useEffect(() => {
    applySeoMetadata(route, activeVehicle, activePartner, activeArticle);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, route.lang);
    } catch {
      // Ignore storage errors
    }
  }, [route, activeVehicle, activePartner, activeArticle]);

  // Normalize initial bare '/' path to '/id/' or '/en/' cleanly for SEO URLs
  useEffect(() => {
    const currentPath = window.location.pathname;
    if (currentPath === '/' || currentPath === '') {
      const target = buildAppRoute(route.lang, 'home');
      window.history.replaceState({}, '', target);
    }
  }, []);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveInitialRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Install global protection preventing direct image drag, selection, preview, and downloads
  useEffect(() => {
    return installImageProtection();
  }, []);

  const navigate = (nextRoute: AppRoute) => {
    const path = buildAppRoute(
      nextRoute.lang,
      nextRoute.view,
      nextRoute.vehicleSlug,
      nextRoute.partnerSlug,
      nextRoute.articleSlug,
    );
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateView = (view: PageView, presetService?: TripServiceType) => {
    if (view === 'booking') {
      setBookingServicePreset(presetService);
    }
    navigate({ lang: route.lang, view, vehicleSlug: null, partnerSlug: null, articleSlug: null });
  };

  const handleOpenPartner = (partner: PartnerItem) => {
    navigate({
      lang: route.lang,
      view: 'partner',
      vehicleSlug: null,
      partnerSlug: partner.slug,
      articleSlug: null,
    });
  };

  const handleOpenArticle = (article: ArticleItem) => {
    navigate({
      lang: route.lang,
      view: 'article',
      vehicleSlug: null,
      partnerSlug: null,
      articleSlug: article.slug,
    });
  };

  const handleChangeLocale = (nextLang: Locale) => {
    if (nextLang === route.lang) return;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }
    const nextRoute: AppRoute = {
      lang: nextLang,
      view: route.view,
      vehicleSlug: route.vehicleSlug,
      partnerSlug: route.partnerSlug,
      articleSlug: route.articleSlug,
    };
    const path = buildAppRoute(
      nextRoute.lang,
      nextRoute.view,
      nextRoute.vehicleSlug,
      nextRoute.partnerSlug,
      nextRoute.articleSlug,
    );
    window.history.pushState({}, '', path);
    setRoute(nextRoute);
  };

  const handleOpenVehicleDetail = (vehicle: FleetVehicle) => {
    setHeroSlug(vehicle.slug);
    if (!isVehicleComingSoon(vehicle)) {
      setBookingSlug(vehicle.slug);
    }
    navigate({
      lang: route.lang,
      view: 'vehicle',
      vehicleSlug: vehicle.slug,
      partnerSlug: null,
      articleSlug: null,
    });
  };

  const handleBookVehicle = (vehicle: FleetVehicle) => {
    if (isVehicleComingSoon(vehicle)) {
      handleOpenVehicleDetail(vehicle);
      return;
    }
    setBookingSlug(vehicle.slug);
    setBookingServicePreset('daily_rental');
    navigate({
      lang: route.lang,
      view: 'booking',
      vehicleSlug: null,
      partnerSlug: null,
      articleSlug: null,
    });
  };

  const dict = TRANSLATIONS[route.lang];
  const heroSurface: 'dark' | 'light' =
    route.view === 'home' ||
    route.view === 'booking' ||
    route.view === 'contact' ||
    route.view === 'mou' ||
    route.view === 'estimator'
      ? 'dark'
      : 'light';

  return (
    <div className="min-h-screen bg-white text-[#15191D] flex flex-col overflow-x-hidden">
      <Navbar
        locale={route.lang}
        activeView={route.view}
        heroSurface={heroSurface}
        onChangeLocale={handleChangeLocale}
        onNavigateView={handleNavigateView}
      />

      <main className="flex-1">
        {route.view === 'home' && (
          <HomePage
            locale={route.lang}
            vehicles={FLEET_VEHICLES}
            heroSlug={heroSlug}
            onChangeHeroSlug={setHeroSlug}
            onOpenVehicleDetail={handleOpenVehicleDetail}
            onBookVehicle={handleBookVehicle}
            onNavigateView={handleNavigateView}
            onOpenPartner={handleOpenPartner}
          />
        )}

        {route.view === 'fleet' && (
          <>
            <PageHeader
              locale={route.lang}
              kicker={dict.fleet.kicker}
              title={dict.fleet.title}
              subtitle={dict.fleet.subtitle}
              currentLabel={route.lang === 'id' ? 'Armada' : 'Fleet'}
              variant="silver"
              onNavigateHome={() => handleNavigateView('home')}
            />
            <FleetGallerySection
              locale={route.lang}
              vehicles={FLEET_VEHICLES}
              showHeader={false}
              onOpenDetail={handleOpenVehicleDetail}
              onBookVehicle={handleBookVehicle}
            />
          </>
        )}

        {route.view === 'vehicle' && activeVehicle && (
          <VehicleDetailPage
            locale={route.lang}
            vehicle={activeVehicle}
            allVehicles={FLEET_VEHICLES}
            onNavigateHome={() => handleNavigateView('home')}
            onBackToFleet={() => handleNavigateView('fleet')}
            onSelectVehicle={handleOpenVehicleDetail}
            onBookVehicle={handleBookVehicle}
          />
        )}

        {route.view === 'pricelist' && (
          <PricelistPage
            locale={route.lang}
            vehicles={FLEET_VEHICLES}
            onNavigateView={handleNavigateView}
            onOpenVehicleDetail={handleOpenVehicleDetail}
            onBookVehicle={handleBookVehicle}
          />
        )}

        {route.view === 'booking' && (
          <>
            <PageHeader
              locale={route.lang}
              kicker={dict.booking.kicker}
              title={dict.booking.title}
              subtitle={dict.booking.subtitle}
              currentLabel="Booking"
              variant="charcoal"
              onNavigateHome={() => handleNavigateView('home')}
            />
            <BookingSection
              locale={route.lang}
              vehicles={FLEET_VEHICLES}
              selectedVehicleSlug={bookingSlug}
              onVehicleSlugChange={setBookingSlug}
              initialServiceType={bookingServicePreset}
            />
          </>
        )}

        {route.view === 'about' && (
          <AboutPage locale={route.lang} onNavigateView={handleNavigateView} />
        )}

        {route.view === 'contact' && (
          <ContactPage locale={route.lang} onNavigateView={handleNavigateView} />
        )}

        {route.view === 'partners' && (
          <PartnersDirectoryPage
            locale={route.lang}
            onNavigateView={handleNavigateView}
            onOpenPartner={handleOpenPartner}
          />
        )}

        {route.view === 'partner' && activePartner && (
          <PartnerDetailPage
            locale={route.lang}
            partner={activePartner}
            onNavigateView={handleNavigateView}
            onOpenPartner={handleOpenPartner}
          />
        )}

        {route.view === 'articles' && (
          <ArticlesDirectoryPage
            locale={route.lang}
            onNavigateView={handleNavigateView}
            onOpenArticle={handleOpenArticle}
          />
        )}

        {route.view === 'article' && activeArticle && (
          <ArticleDetailPage
            locale={route.lang}
            article={activeArticle}
            onNavigateView={handleNavigateView}
            onOpenArticle={handleOpenArticle}
            onOpenVehicleDetail={handleOpenVehicleDetail}
          />
        )}

        {route.view === 'terms' && (
          <TermsPage locale={route.lang} onNavigateView={handleNavigateView} />
        )}

        {route.view === 'mou' && (
          <MouPage locale={route.lang} onNavigateView={handleNavigateView} />
        )}

        {route.view === 'estimator' && (
          <RentalEstimatorPage
            locale={route.lang}
            vehicles={FLEET_VEHICLES}
            onNavigateView={handleNavigateView}
          />
        )}
      </main>

      <SiteFooter
        locale={route.lang}
        activeView={route.view}
        vehicles={FLEET_VEHICLES}
        onChangeLocale={handleChangeLocale}
        onNavigateView={handleNavigateView}
        onSelectVehicle={handleOpenVehicleDetail}
        onOpenPartner={handleOpenPartner}
      />

      <BackToTopButton label={dict.footer.backToTop} />
    </div>
  );
}
