import React, { useEffect, useState } from 'react';
import { BackToTopButton } from './components/BackToTopButton';
import { BookingSection } from './components/BookingSection';
import { ContactAndFooter } from './components/ContactAndFooter';
import { ExperienceSections } from './components/ExperienceSections';
import { FleetGallerySection } from './components/FleetGallerySection';
import { HeroShowcase } from './components/HeroShowcase';
import { Navbar } from './components/Navbar';
import { VehicleDetailPage } from './components/VehicleDetailPage';
import { FLEET_VEHICLES } from './data/fleetData';
import { TRANSLATIONS } from './i18n/translations';
import type { AppRoute, FleetVehicle, Locale, VehicleSlug } from './types/rental';
import { buildAppRoute, isVehicleComingSoon, parseAppRoute } from './utils/bookingLogic';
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

  const activeVehicle: FleetVehicle | null =
    route.view === 'vehicle' && route.vehicleSlug
      ? FLEET_VEHICLES.find((v) => v.slug === route.vehicleSlug) || null
      : null;

  // Keep SEO metadata, canonical, hreflang, and JSON-LD synced with current route & locale
  useEffect(() => {
    applySeoMetadata(route, activeVehicle);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, route.lang);
    } catch {
      // Ignore storage errors
    }
  }, [route, activeVehicle]);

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

  const navigate = (nextRoute: AppRoute, scrollTarget?: string) => {
    const path = buildAppRoute(nextRoute.lang, nextRoute.view, nextRoute.vehicleSlug);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(nextRoute);

    if (scrollTarget) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          document.getElementById(scrollTarget)?.scrollIntoView({ behavior: 'smooth' });
        }, 40);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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
    };
    const path = buildAppRoute(nextRoute.lang, nextRoute.view, nextRoute.vehicleSlug);
    window.history.pushState({}, '', path);
    setRoute(nextRoute);
  };

  const handleNavigateHome = () => {
    navigate({ lang: route.lang, view: 'home', vehicleSlug: null });
  };

  const handleNavigateSection = (sectionId: string) => {
    if (sectionId === 'fleet') {
      navigate({ lang: route.lang, view: 'fleet', vehicleSlug: null }, 'fleet');
      return;
    }
    navigate({ lang: route.lang, view: 'home', vehicleSlug: null }, sectionId);
  };

  const handleOpenVehicleDetail = (vehicle: FleetVehicle) => {
    setHeroSlug(vehicle.slug);
    if (!isVehicleComingSoon(vehicle)) {
      setBookingSlug(vehicle.slug);
    }
    navigate({ lang: route.lang, view: 'vehicle', vehicleSlug: vehicle.slug });
  };

  const handleBookVehicle = (vehicle: FleetVehicle) => {
    if (isVehicleComingSoon(vehicle)) {
      handleOpenVehicleDetail(vehicle);
      return;
    }
    setBookingSlug(vehicle.slug);
    navigate({ lang: route.lang, view: 'home', vehicleSlug: null }, 'booking');
  };

  const isHeroOverlay = route.view !== 'vehicle';

  return (
    <div className="min-h-screen bg-white text-[#15191D] flex flex-col overflow-x-hidden">
      <Navbar
        locale={route.lang}
        isHeroOverlay={isHeroOverlay}
        onChangeLocale={handleChangeLocale}
        onNavigateHome={handleNavigateHome}
        onNavigateSection={handleNavigateSection}
        onOpenBooking={() => handleNavigateSection('booking')}
      />

      <main className="flex-1">
        {route.view === 'vehicle' && activeVehicle ? (
          <>
            <VehicleDetailPage
              locale={route.lang}
              vehicle={activeVehicle}
              allVehicles={FLEET_VEHICLES}
              onBackToFleet={() => handleNavigateSection('fleet')}
              onSelectVehicle={handleOpenVehicleDetail}
              onBookVehicle={handleBookVehicle}
            />
            <BookingSection
              locale={route.lang}
              vehicles={FLEET_VEHICLES}
              selectedVehicleSlug={bookingSlug}
              onVehicleSlugChange={setBookingSlug}
            />
          </>
        ) : (
          <>
            <HeroShowcase
              locale={route.lang}
              vehicles={FLEET_VEHICLES}
              activeSlug={heroSlug}
              onChangeActiveSlug={setHeroSlug}
              onOpenVehicleDetail={handleOpenVehicleDetail}
              onExploreFleet={() => handleNavigateSection('fleet')}
              onBookVehicle={handleBookVehicle}
            />
            <FleetGallerySection
              locale={route.lang}
              vehicles={FLEET_VEHICLES}
              onOpenDetail={handleOpenVehicleDetail}
              onBookVehicle={handleBookVehicle}
            />
            <ExperienceSections locale={route.lang} />
            <BookingSection
              locale={route.lang}
              vehicles={FLEET_VEHICLES}
              selectedVehicleSlug={bookingSlug}
              onVehicleSlugChange={setBookingSlug}
            />
          </>
        )}
      </main>

      <ContactAndFooter
        locale={route.lang}
        vehicles={FLEET_VEHICLES}
        onChangeLocale={handleChangeLocale}
        onNavigateHome={handleNavigateHome}
        onNavigateSection={handleNavigateSection}
        onSelectVehicle={handleOpenVehicleDetail}
      />

      <BackToTopButton label={TRANSLATIONS[route.lang].footer.backToTop} />
    </div>
  );
}
