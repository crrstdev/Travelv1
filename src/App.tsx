import React, { useCallback, useEffect, useState } from 'react';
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
import { AdminDashboardApp } from './components/admin/AdminDashboardApp';
import { apiRequest } from './services/api';
import type { SiteSettings, TestimonialItem, VehicleItem } from './types/rental';
import type { ServiceType, VehicleCategory } from './utils/bookingLogic';

interface BootstrapResponse {
  vehicles: VehicleItem[];
  testimonials: TestimonialItem[];
  settings: SiteSettings;
}

export default function App() {
  const [routePath, setRoutePath] = useState<string>(() => window.location.pathname);
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({});
  const [loading, setLoading] = useState(true);

  const [searchFilter, setSearchFilter] = useState<SearchFilterCriteria>({
    pickupLocation: 'Malang Kota',
    startDate: '',
    endDate: '',
    category: 'ALL',
  });

  const [detailVehicle, setDetailVehicle] = useState<VehicleItem | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingVehicle, setBookingVehicle] = useState<VehicleItem | null>(null);
  const [bookingServiceType, setBookingServiceType] =
    useState<ServiceType>('dengan_sopir');

  const fetchPublicData = useCallback(async () => {
    try {
      const data = await apiRequest<BootstrapResponse>('/api/public/bootstrap');
      setVehicles(data.vehicles);
      setTestimonials(data.testimonials);
      setSettings(data.settings);

      // Update dynamic SEO title & meta description from admin settings
      if (data.settings.seo_title) {
        document.title = data.settings.seo_title;
      }
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta && data.settings.seo_description) {
        descMeta.setAttribute('content', data.settings.seo_description);
      }

      // Open detail modal automatically if URL is /armada/:slug
      const pathname = window.location.pathname;
      if (pathname.startsWith('/armada/')) {
        const slug = pathname.replace('/armada/', '').trim();
        const matched = data.vehicles.find((v) => v.slug === slug);
        if (matched) {
          setDetailVehicle(matched);
        }
      }
    } catch (err) {
      console.error('Failed loading public data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPublicData();
  }, [fetchPublicData]);

  useEffect(() => {
    const onPopState = () => setRoutePath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
      setRoutePath(path);
    }
  };

  const scrollToSection = (sectionId: string) => {
    if (routePath !== '/') {
      navigateTo('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (routePath.startsWith('/admin')) {
    return (
      <AdminDashboardApp
        onBackHome={() => navigateTo('/')}
        onPublicDataChanged={fetchPublicData}
      />
    );
  }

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

  const handleOpenBooking = (vehicle: VehicleItem | null, service: ServiceType) => {
    setDetailVehicle(null);
    if (window.location.pathname.startsWith('/armada/')) {
      window.history.pushState({}, '', '/');
    }
    setBookingVehicle(vehicle || vehicles[0] || null);
    setBookingServiceType(service);
    setBookingModalOpen(true);
  };

  const handleApplySearch = (criteria: SearchFilterCriteria) => {
    setSearchFilter(criteria);
    scrollToSection('armada');
  };

  const handleSelectCategory = (cat: 'ALL' | VehicleCategory) => {
    setSearchFilter((prev) => ({ ...prev, category: cat }));
  };

  return (
    <div className="min-h-screen bg-white text-[#20252B] flex flex-col">
      <Navbar
        whatsappNumber={settings.whatsapp_number || '6282343717712'}
        onNavigateSection={scrollToSection}
      />

      <main className="flex-1">
        <HeroSection
          whatsappNumber={settings.whatsapp_number || '6282343717712'}
          onExploreFleet={() => scrollToSection('armada')}
          onQuickBooking={() => handleOpenBooking(vehicles[0] || null, 'dengan_sopir')}
        />

        <TrustAndSearchSection
          initialFilter={searchFilter}
          onApplySearch={handleApplySearch}
        />

        <ServicesSection />

        <FleetSection
          vehicles={vehicles}
          loading={loading}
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
        onQuickBooking={() => handleOpenBooking(vehicles[0] || null, 'dengan_sopir')}
        onNavigateSection={scrollToSection}
        onOpenAdmin={() => navigateTo('/admin')}
      />

      <VehicleDetailModal
        vehicle={detailVehicle}
        onClose={handleCloseDetail}
        onProceedBooking={(v, srv) => handleOpenBooking(v, srv)}
      />

      <BookingModal
        isOpen={bookingModalOpen}
        vehicles={vehicles}
        settings={settings}
        initialVehicle={bookingVehicle}
        initialServiceType={bookingServiceType}
        initialStartDate={searchFilter.startDate}
        initialEndDate={searchFilter.endDate}
        initialPickupLocation={searchFilter.pickupLocation}
        onClose={() => setBookingModalOpen(false)}
        onBookingCreated={fetchPublicData}
      />
    </div>
  );
}
