import React, { useEffect, useState } from 'react';
import { AuthAccountModal } from './components/AuthAccountModal';
import { BackToTopButton } from './components/BackToTopButton';
import { BookingModal } from './components/BookingModal';
import { CtaAndFooter } from './components/CtaAndFooter';
import { FleetSection } from './components/FleetSection';
import { HeroSection } from './components/HeroSection';
import { LocationSection } from './components/LocationSection';
import { Navbar } from './components/Navbar';
import { ServicesSection } from './components/ServicesSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import {
  TrustAndSearchSection,
  type SearchFilterCriteria,
} from './components/TrustAndSearchSection';
import { VehicleDetailModal } from './components/VehicleDetailModal';
import {
  STATIC_SITE_SETTINGS,
  STATIC_TESTIMONIALS,
  STATIC_VEHICLES,
} from './data/staticRentalData';
import {
  fetchMyBookings,
  logoutUser,
  type AuthUser,
  type SavedBookingItem,
} from './services/apiClient';
import type { VehicleItem } from './types/rental';
import type { VehicleCategory } from './utils/bookingLogic';

export default function App() {
  const vehicles = STATIC_VEHICLES;
  const testimonials = STATIC_TESTIMONIALS;
  const settings = STATIC_SITE_SETTINGS;

  const [searchFilter, setSearchFilter] = useState<SearchFilterCriteria>({
    pickupLocation: 'Malang Kota',
    startDate: '',
    endDate: '',
    category: 'ALL',
  });

  const [detailVehicle, setDetailVehicle] = useState<VehicleItem | null>(() => {
    const pathname = window.location.pathname;
    if (pathname.startsWith('/armada/')) {
      const slug = pathname.replace('/armada/', '').trim();
      return vehicles.find((v) => v.slug === slug) || null;
    }
    return null;
  });

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingVehicle, setBookingVehicle] = useState<VehicleItem | null>(null);

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [myBookings, setMyBookings] = useState<SavedBookingItem[]>([]);

  useEffect(() => {
    if (settings.seo_title) {
      document.title = settings.seo_title;
    }
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta && settings.seo_description) {
      descMeta.setAttribute('content', settings.seo_description);
    }

    const onPopState = () => {
      const pathname = window.location.pathname;
      if (pathname.startsWith('/armada/')) {
        const slug = pathname.replace('/armada/', '').trim();
        setDetailVehicle(vehicles.find((v) => v.slug === slug) || null);
      } else {
        setDetailVehicle(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [settings.seo_description, settings.seo_title, vehicles]);

  const scrollToSection = (sectionId: string) => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenDetail = (vehicle: VehicleItem) => {
    setDetailVehicle(vehicle);
    window.history.pushState({}, '', `/armada/${vehicle.slug}`);
  };

  const handleCloseDetail = () => {
    setDetailVehicle(null);
    if (window.location.pathname.startsWith('/armada/')) {
      window.history.pushState({}, '', '/');
    }
  };

  const handleOpenBooking = (vehicle: VehicleItem | null) => {
    setDetailVehicle(null);
    if (window.location.pathname.startsWith('/armada/')) {
      window.history.pushState({}, '', '/');
    }
    setBookingVehicle(vehicle || vehicles[0] || null);
    setBookingModalOpen(true);
  };

  const handleApplySearch = (criteria: SearchFilterCriteria) => {
    setSearchFilter(criteria);
    scrollToSection('armada');
  };

  const handleSelectCategory = (cat: 'ALL' | VehicleCategory) => {
    setSearchFilter((prev) => ({ ...prev, category: cat }));
  };

  const handleAuthSuccess = async (user: AuthUser) => {
    setAuthUser(user);
    try {
      const list = await fetchMyBookings();
      setMyBookings(list);
    } catch {
      setMyBookings([]);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    setAuthUser(null);
    setMyBookings([]);
  };

  const handleBookingSaved = async () => {
    if (authUser) {
      try {
        const list = await fetchMyBookings();
        setMyBookings(list);
      } catch {
        // Ignore transient history refresh errors
      }
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#20252B] flex flex-col">
      <Navbar
        whatsappNumber={settings.whatsapp_number || '6282343717712'}
        authUser={authUser}
        onNavigateSection={scrollToSection}
        onOpenAccount={() => setAuthModalOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          whatsappNumber={settings.whatsapp_number || '6282343717712'}
          onExploreFleet={() => scrollToSection('armada')}
          onQuickBooking={() => handleOpenBooking(vehicles[0] || null)}
        />

        <TrustAndSearchSection
          initialFilter={searchFilter}
          onApplySearch={handleApplySearch}
        />

        <ServicesSection />

        <FleetSection
          vehicles={vehicles}
          loading={false}
          searchFilter={searchFilter}
          onSelectCategory={handleSelectCategory}
          onOpenDetail={handleOpenDetail}
          onOpenBooking={handleOpenBooking}
        />

        <TestimonialsSection testimonials={testimonials} />

        <LocationSection settings={settings} />
      </main>

      <CtaAndFooter
        settings={settings}
        onQuickBooking={() => handleOpenBooking(vehicles[0] || null)}
        onNavigateSection={scrollToSection}
      />

      <VehicleDetailModal
        vehicle={detailVehicle}
        onClose={handleCloseDetail}
        onProceedBooking={(v) => handleOpenBooking(v)}
      />

      <BookingModal
        isOpen={bookingModalOpen}
        vehicles={vehicles}
        settings={settings}
        authUser={authUser}
        initialVehicle={bookingVehicle}
        initialStartDate={searchFilter.startDate}
        initialEndDate={searchFilter.endDate}
        onClose={() => setBookingModalOpen(false)}
        onBookingSaved={handleBookingSaved}
        onOpenAuth={() => {
          setBookingModalOpen(false);
          setAuthModalOpen(true);
        }}
      />

      <AuthAccountModal
        isOpen={authModalOpen}
        authUser={authUser}
        bookings={myBookings}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
        onBookingsUpdated={setMyBookings}
        onOpenNewBooking={() => {
          setAuthModalOpen(false);
          handleOpenBooking(vehicles[0] || null);
        }}
      />

      <BackToTopButton
        hidden={bookingModalOpen || Boolean(detailVehicle) || authModalOpen}
      />
    </div>
  );
}
