import type { VehicleCategory, ServiceType } from '../utils/bookingLogic';

export interface VehicleImageItem {
  id: number;
  imageUrl: string;
  caption: string;
  sortOrder: number;
}

export type PriceDisplayMode = 'starting_estimate' | 'call_me';

export interface VehiclePricing {
  priceMode: PriceDisplayMode;
  dailyRate: number; // Estimasi tarif mulai dengan sopir per hari (0 untuk Call Me)
  currency: string;
  priceNotes: string;
}

export interface VehicleItem {
  id: number;
  vehicleCode: string;
  slug: string;
  name: string;
  category: VehicleCategory;
  mainImage: string;
  gallery: VehicleImageItem[];
  passengerCapacity: number;
  transmission: 'Manual' | 'Automatic';
  year: number;
  description: string;
  facilities: string[];
  availabilityStatus: 'available';
  isFeatured: boolean;
  pricing: VehiclePricing;
}

export interface TestimonialItem {
  id: number;
  customerName: string;
  customerRole: string;
  rating: number;
  quote: string;
  vehicleUsed: string;
  avatarInitials: string;
  isPublished?: boolean;
}

export type SiteSettings = Record<string, string>;

export interface BookingFormState {
  customerName: string;
  customerPhone: string;
  vehicleId: number;
  startDate: string;
  pickupTime: string;
  durationDays: number;
  passengerCount: number;
  tripDestination: string;
  pickupRegion: 'Malang Kota' | 'Kota Batu' | 'Lainnya';
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  pickupPhotoName?: string;
  dropoffRegion: 'Malang Kota' | 'Kota Batu' | 'Lainnya';
  dropoffAddress: string;
  dropoffLat: number;
  dropoffLng: number;
  dropoffPhotoName?: string;
  notes: string;
}
