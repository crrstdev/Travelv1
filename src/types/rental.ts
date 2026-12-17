import type { BookingStatus, ServiceType, VehicleCategory } from '../utils/bookingLogic';

export interface VehicleImageItem {
  id: number;
  imageUrl: string;
  caption: string;
  sortOrder: number;
}

export interface VehiclePricing {
  basePrice: number | null;
  withDriverPrice: number | null;
  selfDrivePrice: number | null;
  overtimePerHour: number | null;
  currency: string;
  priceNotes: string;
}

export interface BookedDateRange {
  startDate: string;
  endDate: string;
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
  availabilityStatus: 'available' | 'rented' | 'maintenance';
  isFeatured: boolean;
  pricing: VehiclePricing;
  bookedRanges: BookedDateRange[];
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

export interface BookingItem {
  id: number;
  bookingCode: string;
  vehicleId: number;
  vehicleName: string;
  vehicleCategory: string;
  customerId: number;
  customerName: string;
  customerPhone: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  pickupLocation: string;
  serviceType: ServiceType;
  unitPrice: number | null;
  estimatedTotal: number | null;
  notes: string;
  status: BookingStatus;
  whatsappOpenedAt: string | null;
  confirmedAt: string | null;
  rejectionReason: string;
  createdAt: string;
}

export interface CustomerItem {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  city: string;
  createdAt: string;
  totalBookings: number;
  confirmedBookings: number;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: 'superadmin' | 'admin';
  isActive?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export interface DashboardStats {
  totalVehicles: number;
  availableVehicles: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  completedBookings: number;
  totalCustomers: number;
  confirmedRevenue: number;
}

export interface AdminLogItem {
  id: number;
  user_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: string | null;
  created_at: string;
}
