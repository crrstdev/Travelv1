export type Locale = 'id' | 'en';

export type VehicleSlug =
  | 'hiace-premio'
  | 'avanza'
  | 'innova-reborn'
  | 'innova-zenix'
  | 'hiace-commuter';

export type VehicleGroup = 'mpv' | 'van';

export type PriceDisplayMode = 'starting_estimate' | 'call_me';

export type PickupDropoffArea = 'malang_kota' | 'kota_batu' | 'outside';

export interface LocalizedText {
  id: string;
  en: string;
}

export interface VehicleGalleryItem {
  id: string;
  kind: 'exterior_side' | 'exterior_threequarter' | 'cabin_blueprint';
  imageUrl?: string;
  alt: LocalizedText;
  caption: LocalizedText;
}

export interface CabinSeatRow {
  label: LocalizedText;
  seats: number;
  style: 'cockpit' | 'captain' | 'bench' | 'rear';
}

export interface FleetVehicle {
  slug: VehicleSlug;
  orderNumber: string;
  name: string;
  heroTitlePrimary: string;
  heroTitleSecondary: string;
  group: VehicleGroup;
  categoryLabel: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  sideImage: string;
  sideImageAlt: LocalizedText;
  gallery: VehicleGalleryItem[];
  specs: {
    passengers: string;
    passengersMax: number;
    transmission: LocalizedText;
    airConditioning: LocalizedText;
    luggage: LocalizedText;
    year: string;
    fuelType: LocalizedText;
    driverIncluded: true;
  };
  cabinLayout: {
    rows: CabinSeatRow[];
    luggageNote: LocalizedText;
  };
  facilities: {
    id: string[];
    en: string[];
  };
  pricing: {
    priceMode: PriceDisplayMode;
    dailyRate: number;
    note: LocalizedText;
  };
  seo: {
    title: LocalizedText;
    description: LocalizedText;
    keywords: LocalizedText;
  };
}

export interface DestinationItem {
  id: string;
  number: string;
  name: LocalizedText;
  zone: LocalizedText;
  distanceNote: LocalizedText;
  feeNote: LocalizedText;
  description: LocalizedText;
}

export interface TestimonialRecord {
  id: string;
  customerName: string;
  role: LocalizedText;
  vehicleUsed: string;
  quote: LocalizedText;
}

export interface AppRoute {
  lang: Locale;
  view: 'home' | 'fleet' | 'vehicle';
  vehicleSlug: VehicleSlug | null;
}

export interface SiteConfig {
  brandName: string;
  domain: string;
  canonicalOrigin: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  email: string;
  cityLabel: LocalizedText;
  coordinates: {
    lat: number;
    lng: number;
  };
}
