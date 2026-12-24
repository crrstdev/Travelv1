export type Locale = 'id' | 'en';

export type VehicleSlug =
  | 'hiace-premio'
  | 'hiace-premio-luxury'
  | 'avanza'
  | 'innova-reborn'
  | 'innova-zenix'
  | 'hiace-commuter'
  | 'alphard'
  | 'fortuner'
  | 'honda-brio';

export type VehicleGroup = 'mpv' | 'van' | 'suv' | 'hatchback';

export type VehicleStatus = 'available' | 'coming_soon';

export type PriceDisplayMode = 'starting_estimate' | 'call_me' | 'coming_soon';

export type TripServiceType = 'daily_rental' | 'airport_transfer' | 'tour_trip';

export type TripDirection = 'one_way' | 'round_trip';

export type AirportTransferDirection = 'pickup' | 'dropoff' | 'round_trip';

export type AirportId = 'airport_mlg' | 'airport_sub';

export type PickupDropoffArea =
  | 'malang_kota'
  | 'kota_batu'
  | 'airport_mlg'
  | 'airport_sub'
  | 'outside';

export interface LocalizedText {
  id: string;
  en: string;
}

export interface VehicleGalleryItem {
  id: string;
  kind: 'exterior_side' | 'exterior_threequarter' | 'exterior_interior' | 'cabin_blueprint';
  imageUrl?: string;
  imageWidth?: number;
  imageHeight?: number;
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
  brand?: string;
  name: string;
  heroTitlePrimary: string;
  heroTitleSecondary: string;
  group: VehicleGroup;
  status: VehicleStatus;
  categoryLabel: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  preparationNotice?: LocalizedText;
  sideImage: string;
  sideImageWidth: number;
  sideImageHeight: number;
  sideImageAlt: LocalizedText;
  photoStyle?: 'studio' | 'editorial' | 'cutout';
  photoObjectPosition?: string;
  assetStatusNote?: LocalizedText;
  gallery: VehicleGalleryItem[];
  specsVerified: boolean;
  specs: {
    passengers: string;
    passengersMax: number | null;
    transmission: LocalizedText;
    airConditioning: LocalizedText;
    luggage: LocalizedText;
    year: string;
    fuelType: LocalizedText;
    driverIncluded: true;
  };
  cabinLayout?: {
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

export interface ServiceStandardItem {
  id: string;
  number: string;
  title: LocalizedText;
  description: LocalizedText;
}

export type PartnerSlug = 'pickupme-laundry' | 'acaravia';

export interface PartnerItem {
  slug: PartnerSlug;
  orderNumber: string;
  name: string;
  websiteUrl: string;
  websiteDisplay: string;
  category: LocalizedText;
  logoUrl: string;
  logoWidth: number;
  logoHeight: number;
  logoBgHex: string;
  logoAlt: LocalizedText;
  recommendedSahabatLogo: 'dark' | 'light';
  summary: LocalizedText;
  description: LocalizedText;
  partnershipInfo: LocalizedText;
  visitLabel: string;
  seo: {
    title: LocalizedText;
    description: LocalizedText;
    keywords: LocalizedText;
  };
}

export type ArticleSlug =
  | 'panduan-rental-mobil-malang'
  | 'wisata-keluarga-malang'
  | 'malang-ke-bromo'
  | 'rental-hiace-rombongan-malang'
  | 'antar-jemput-bandara-juanda-malang'
  | 'wisata-malang-dan-batu'
  | 'perbedaan-avanza-innova-reborn-zenix';

export interface ArticleSection {
  heading: LocalizedText;
  paragraphs?: { id: string[]; en: string[] };
  bullets?: { id: string[]; en: string[] };
}

export interface ArticleItem {
  slug: ArticleSlug;
  orderNumber: string;
  category: LocalizedText;
  datePublished: string;
  dateModified: string;
  readMinutes: number;
  heroImage: string;
  heroImageWidth: number;
  heroImageHeight: number;
  heroImageAlt: LocalizedText;
  title: LocalizedText;
  excerpt: LocalizedText;
  sections: ArticleSection[];
  relatedVehicleSlugs: VehicleSlug[];
  seo: {
    title: LocalizedText;
    description: LocalizedText;
    keywords: LocalizedText;
  };
}

export type PageView =
  | 'home'
  | 'fleet'
  | 'vehicle'
  | 'pricelist'
  | 'booking'
  | 'about'
  | 'contact'
  | 'partners'
  | 'partner'
  | 'articles'
  | 'article'
  | 'terms'
  | 'mou'
  | 'estimator';

export interface AppRoute {
  lang: Locale;
  view: PageView;
  vehicleSlug: VehicleSlug | null;
  partnerSlug?: PartnerSlug | null;
  articleSlug?: ArticleSlug | null;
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
