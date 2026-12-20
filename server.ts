import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import type { PartnerSlug, VehicleSlug } from './src/types/rental.ts';
import {
  buildAppRoute,
  isKnownPublicPath,
  parseAppRoute,
} from './src/utils/bookingLogic.ts';

const ORIGIN = 'https://sahabatholiday.com';

interface ServerSeoMeta {
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
}

interface ServerVehicleMeta {
  name: string;
  sideImage: string;
  status: 'available' | 'coming_soon';
  categoryLabel: { id: string; en: string };
  description: { id: string; en: string };
  dailyRate: number;
  priceMode: 'starting_estimate' | 'call_me' | 'coming_soon';
  specsVerified: boolean;
  year?: string;
  passengersMax?: number;
  transmission?: { id: string; en: string };
  fuelType?: { id: string; en: string };
  seo: {
    id: { title: string; description: string; keywords: string };
    en: { title: string; description: string; keywords: string };
  };
}

const SERVER_PAGE_META: Record<
  'id' | 'en',
  Record<
    'home' | 'fleet' | 'pricelist' | 'booking' | 'about' | 'contact' | 'partners' | 'terms' | 'mou',
    ServerSeoMeta
  >
> = {
  id: {
    home: {
      title: 'Sahabat Holiday – Rental Mobil Malang Dengan Sopir Profesional',
      description:
        'Sewa mobil Malang Kota dan Kota Batu dengan sopir profesional. Layanan rental harian, perjalanan wisata, dan antar jemput bandara tanpa lepas kunci.',
      keywords:
        'Rental Mobil Malang, Sewa Mobil Malang, Rental Mobil Dengan Sopir Malang, Rental Hiace Premio Malang, Rental Innova Zenix Malang, Rental Mobil Kota Batu',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    fleet: {
      title: 'Armada Kami – Sahabat Holiday Rental Mobil Malang',
      description:
        'Katalog armada Sahabat Holiday di Malang Kota dan Kota Batu: Hiace Premio, Innova Zenix, Innova Reborn, Avanza, Hiace Commuter, serta Alphard & Fortuner segera hadir.',
      keywords:
        'Rental Mobil Malang, Rental Hiace Premio Malang, Rental Innova Zenix Malang, Rental Innova Reborn Malang, Rental Avanza Malang, Rental Hiace Commuter Malang, Rental Alphard Malang, Rental Fortuner Malang',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    pricelist: {
      title: 'Pricelist Rental Mobil Malang – Sahabat Holiday',
      description:
        'Daftar harga rental mobil Malang dengan driver Sahabat Holiday: Avanza mulai Rp700.000, Innova Reborn Rp1.100.000, Innova Zenix Rp1.200.000, biaya driver Rp250.000/hari, jasa booking mulai Rp25.000, serta simulasi estimasi biaya.',
      keywords:
        'Pricelist Rental Mobil Malang, Harga Sewa Mobil Malang, Biaya Driver Rental Mobil Malang, Harga Avanza Malang, Harga Innova Reborn Malang, Harga Innova Zenix Malang, Booking Rental Mobil Malang',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    booking: {
      title: 'Booking Rental Mobil & Antar Jemput Bandara – Sahabat Holiday Malang',
      description:
        'Formulir booking singkat via WhatsApp untuk rental mobil harian, perjalanan wisata, dan antar jemput Bandara Abdul Rachman Saleh Malang & Juanda Surabaya.',
      keywords:
        'Booking Rental Mobil Malang, Antar Jemput Bandara Abdul Rachman Saleh, Transfer Bandara Juanda Malang, Sewa Mobil WhatsApp Malang',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    about: {
      title: 'Tentang Kami – Sahabat Holiday Rental Mobil Dengan Sopir Malang',
      description:
        'Profil layanan, visi misi, standar pengemudi profesional, dan area operasional Sahabat Holiday di Malang Kota dan Kota Batu.',
      keywords:
        'Tentang Sahabat Holiday, Rental Mobil Dengan Sopir Malang, Layanan Transportasi Malang Kota, Sewa Mobil Kota Batu',
      ogImage: `${ORIGIN}/src/assets/vehicles/hero-bromo-road.webp`,
    },
    contact: {
      title: 'Kontak & Area Layanan – Sahabat Holiday Malang',
      description:
        'Hubungi Sahabat Holiday melalui WhatsApp 082343717712 untuk informasi ketersediaan armada, layanan Malang Kota, Kota Batu, dan antar jemput bandara.',
      keywords:
        'Kontak Sahabat Holiday, WhatsApp Rental Mobil Malang, Area Layanan Malang Kota, Antar Jemput Bandara Malang',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    partners: {
      title: 'Our Partners – Direktori Partner Sahabat Holiday Malang',
      description:
        'Growing Together, Creating Better Experiences. Jelajahi profil partner Sahabat Holiday: PickupMe Laundry dan Acaravia.',
      keywords:
        'Our Partners Sahabat Holiday, Partner Malang, PickupMe Laundry, Acaravia',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    terms: {
      title: 'Syarat dan Ketentuan Layanan Sahabat Holiday',
      description:
        'Syarat dan ketentuan resmi layanan rental mobil dengan sopir Sahabat Holiday Malang: biaya tambahan, DP 50%, jasa booking, pembatalan, refund maksimal 25%, dan perubahan jadwal.',
      keywords:
        'Syarat dan Ketentuan Sahabat Holiday, Ketentuan DP 50%, Kebijakan Refund Rental Mobil Malang',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    mou: {
      title: 'MOU Pemesanan Layanan Rental Mobil – Sahabat Holiday',
      description:
        'Ringkasan kesepakatan pemesanan (MOU) layanan rental mobil Sahabat Holiday mencakup pasal pemesanan, DP 50%, biaya layanan, pembatalan, dan refund.',
      keywords:
        'MOU Pemesanan Sahabat Holiday, Kesepakatan Rental Mobil Malang, Ketentuan DP dan Refund',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
  },
  en: {
    home: {
      title: 'Sahabat Holiday – Malang Chauffeur Service & Car Rental',
      description:
        'Private car rental in Malang Kota and Batu with professional drivers. Daily rental, private tours, and airport transfers—strictly chauffeur-driven.',
      keywords:
        'Malang Car Rental, Car Rental With Driver Malang, Hiace Premio Malang, Innova Zenix Malang, Batu Car Rental, Juanda Malang Airport Transfer',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    fleet: {
      title: 'Our Fleet – Sahabat Holiday Malang Car Rental',
      description:
        'Browse our chauffeur-driven fleet in Malang and Batu: Hiace Premio, Innova Zenix, Innova Reborn, Avanza, Hiace Commuter, plus upcoming Alphard & Fortuner.',
      keywords:
        'Toyota Hiace Premio Malang, Toyota Innova Zenix Malang, Toyota Innova Reborn Malang, Toyota Avanza Malang, Toyota Hiace Commuter Malang, Toyota Alphard Malang, Toyota Fortuner Malang',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    pricelist: {
      title: 'Malang Car Rental Pricelist – Sahabat Holiday',
      description:
        'Sahabat Holiday Malang car rental pricelist with driver: Avanza from Rp700,000, Innova Reborn Rp1,100,000, Innova Zenix Rp1,200,000, driver fee Rp250,000/day, booking fee from Rp25,000, and cost estimator.',
      keywords:
        'Malang Car Rental Pricelist, Malang Chauffeur Service Rates, Avanza Innova Zenix Malang Price, Malang Booking Policy',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    booking: {
      title: 'Book Car Rental & Airport Transfer – Sahabat Holiday Malang',
      description:
        'Quick WhatsApp booking for daily car rental, private tours, and airport transfers for Abdul Rachman Saleh Malang and Juanda Surabaya.',
      keywords:
        'Book Car Rental Malang, Abdul Rachman Saleh Airport Transfer, Juanda Airport Transfer Malang, WhatsApp Car Booking Malang',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    about: {
      title: 'About Us – Sahabat Holiday Malang Chauffeur Service',
      description:
        'Service profile, vision and mission, professional chauffeur standards, and Malang Kota & Batu operating coverage of Sahabat Holiday.',
      keywords:
        'About Sahabat Holiday, Chauffeur Service Malang, Private Car Rental East Java, Malang Driver Service',
      ogImage: `${ORIGIN}/src/assets/vehicles/hero-bromo-road.webp`,
    },
    contact: {
      title: 'Contact & Service Area – Sahabat Holiday Malang',
      description:
        'Reach Sahabat Holiday via WhatsApp at 082343717712 for vehicle inquiries across Malang Kota, Kota Batu, and airport transfers.',
      keywords:
        'Contact Sahabat Holiday, WhatsApp Car Rental Malang, Malang Service Area, Airport Transfer Inquiry',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    partners: {
      title: 'Our Partners – Sahabat Holiday Partner Directory',
      description:
        'Growing Together, Creating Better Experiences. Explore partners featured by Sahabat Holiday: PickupMe Laundry and Acaravia.',
      keywords:
        'Sahabat Holiday Partners, Malang Partner Directory, PickupMe Laundry, Acaravia',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    terms: {
      title: 'Sahabat Holiday Service Terms and Conditions',
      description:
        'Official terms and conditions for Sahabat Holiday chauffeur-driven car rental in Malang: fees, 50% DP, booking service fee, cancellations, max 25% refund, and schedule changes.',
      keywords:
        'Sahabat Holiday Terms and Conditions, 50% DP Policy, Malang Car Rental Refund Policy',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
    mou: {
      title: 'Booking Memorandum of Understanding (MOU) – Sahabat Holiday',
      description:
        'Booking agreement summary (MOU) for Sahabat Holiday car rental services covering booking terms, 50% DP, booking fee, cancellation, and refund.',
      keywords:
        'Sahabat Holiday Booking MOU, Car Rental Agreement Malang, DP and Refund Summary',
      ogImage: `${ORIGIN}/src/assets/vehicles/hiace-premio-side.webp`,
    },
  },
};

const SERVER_PARTNERS: Record<
  PartnerSlug,
  { name: string; logoUrl: string; id: ServerSeoMeta; en: ServerSeoMeta }
> = {
  'pickupme-laundry': {
    name: 'PickupMe Laundry',
    logoUrl: '/assets/partners/pickupme-laundry.png',
    id: {
      title: 'PickupMe Laundry – Partner Sahabat Holiday Malang',
      description:
        'Profil partner PickupMe Laundry (Laundry Service) dalam direktori Our Partners Sahabat Holiday Malang. Kunjungi website resmi pickupmelaundry.my.id.',
      keywords: 'PickupMe Laundry, Partner Sahabat Holiday, Laundry Service, Direktori Partner Malang',
      ogImage: `${ORIGIN}/assets/partners/pickupme-laundry.png`,
    },
    en: {
      title: 'PickupMe Laundry – Sahabat Holiday Partner',
      description:
        'Partner profile for PickupMe Laundry (Laundry Service) featured in the Sahabat Holiday Our Partners directory. Visit pickupmelaundry.my.id.',
      keywords: 'PickupMe Laundry, Sahabat Holiday Partner, Laundry Service, Malang Partner Directory',
      ogImage: `${ORIGIN}/assets/partners/pickupme-laundry.png`,
    },
  },
  acaravia: {
    name: 'Acaravia',
    logoUrl: '/assets/partners/acaravia.png',
    id: {
      title: 'Acaravia – Partner Photography & Videography Sahabat Holiday',
      description:
        'Profil partner Acaravia (Photography & Videography) dalam direktori Our Partners Sahabat Holiday Malang. Kunjungi website resmi acaravia.com.',
      keywords: 'Acaravia, Partner Sahabat Holiday, Photography Videography, Dokumentasi Perjalanan Malang',
      ogImage: `${ORIGIN}/assets/partners/acaravia.png`,
    },
    en: {
      title: 'Acaravia – Photography & Videography Partner | Sahabat Holiday',
      description:
        'Partner profile for Acaravia (Photography & Videography) featured in the Sahabat Holiday Our Partners directory. Visit acaravia.com.',
      keywords: 'Acaravia, Sahabat Holiday Partner, Photography and Videography, Malang Travel Documentation',
      ogImage: `${ORIGIN}/assets/partners/acaravia.png`,
    },
  },
};

const SERVER_PARTNER_SLUGS = Object.keys(SERVER_PARTNERS) as PartnerSlug[];

const SERVER_VEHICLES: Record<VehicleSlug, ServerVehicleMeta> = {
  'hiace-premio': {
    name: 'Toyota Hiace Premio',
    sideImage: '/src/assets/vehicles/hiace-premio-side.webp',
    status: 'available',
    categoryLabel: { id: 'Minibus Eksekutif', en: 'Premium Passenger Van' },
    description: {
      id: 'Toyota Hiace Premio menghadirkan desain semi-bonnet modern dengan peredaman kabin lebih baik, ruang kaki lega, dan suspensi halus bersama sopir profesional di Malang Kota dan Kota Batu.',
      en: 'Toyota Hiace Premio combines a modern semi-bonnet chassis with superior cabin insulation, generous legroom, and chauffeur-driven service across Malang and Batu.',
    },
    dailyRate: 0,
    priceMode: 'call_me',
    specsVerified: true,
    year: '2024',
    passengersMax: 12,
    transmission: { id: 'Manual 6-Percepatan', en: '6-Speed Manual' },
    fuelType: { id: 'Diesel', en: 'Diesel' },
    seo: {
      id: {
        title: 'Rental Hiace Premio Malang Dengan Sopir – Sahabat Holiday',
        description:
          'Sewa Hiace Premio di Malang Kota dan Kota Batu lengkap dengan sopir profesional. Kapasitas 12 penumpang untuk rombongan bisnis maupun wisata.',
        keywords:
          'Rental Hiace Premio Malang, Sewa Hiace Premio Malang, Rental Mobil Dengan Sopir Malang, Rental Mobil Kota Batu',
      },
      en: {
        title: 'Toyota Hiace Premio Rental Malang With Driver – Sahabat Holiday',
        description:
          'Charter a Toyota Hiace Premio in Malang and Batu with a professional driver. Spacious 12-passenger executive van for corporate and group tours.',
        keywords:
          'Hiace Premio Rental Malang, Executive Van Malang, Malang Chauffeur Service, Batu Car Rental',
      },
    },
  },
  'innova-zenix': {
    name: 'Toyota Innova Zenix',
    sideImage: '/src/assets/vehicles/innova-zenix-side.webp',
    status: 'available',
    categoryLabel: { id: 'MPV Premium Modern', en: 'Modern Premium MPV' },
    description: {
      id: 'Toyota Innova Zenix menawarkan siluet crossover modern, platform monocoque stabil, dan keheningan kabin unggulan bersama sopir di Malang Kota dan Kota Batu.',
      en: 'Toyota Innova Zenix pairs a sleek crossover silhouette with a refined monocoque chassis and whisper-quiet cabin with driver across Malang and Batu.',
    },
    dailyRate: 1200000,
    priceMode: 'starting_estimate',
    specsVerified: true,
    year: '2024',
    passengersMax: 7,
    transmission: { id: 'Otomatis CVT', en: 'Automatic CVT' },
    fuelType: { id: 'Bensin / Hybrid', en: 'Petrol / Hybrid' },
    seo: {
      id: {
        title: 'Rental Innova Zenix Malang Dengan Sopir – Sahabat Holiday',
        description:
          'Sewa mobil Innova Zenix di Malang Kota dan Batu dengan sopir profesional. Harga mulai Rp1.200.000/hari (belum termasuk driver, tol, dan parkir), tanpa lepas kunci.',
        keywords:
          'Rental Innova Zenix Malang, Sewa Innova Zenix Malang, Rental Mobil Malang, Rental Mobil Kota Batu',
      },
      en: {
        title: 'Toyota Innova Zenix Rental Malang With Driver – Sahabat Holiday',
        description:
          'Rent a Toyota Innova Zenix in Malang and Batu with a professional driver. Starting from Rp1,200,000/day (excludes driver, tolls, and parking).',
        keywords:
          'Innova Zenix Rental Malang, Premium MPV Rental East Java, Malang Airport Transfer',
      },
    },
  },
  'innova-reborn': {
    name: 'Toyota Innova Reborn',
    sideImage: '/src/assets/vehicles/innova-reborn-side.webp',
    status: 'available',
    categoryLabel: { id: 'MPV Eksekutif Nyaman', en: 'Comfortable Premium MPV' },
    description: {
      id: 'Toyota Innova Reborn menghadirkan suspensi empuk serta kabin lapang untuk perjalanan dinas, wisata Kota Batu, hingga jalur Bromo bersama sopir lokal berpengalaman.',
      en: 'Toyota Innova Reborn delivers supple suspension and spacious seating for business trips, Batu highland tours, and Mount Bromo transfers with an experienced local driver.',
    },
    dailyRate: 1100000,
    priceMode: 'starting_estimate',
    specsVerified: true,
    year: '2023',
    passengersMax: 7,
    transmission: { id: 'Otomatis', en: 'Automatic' },
    fuelType: { id: 'Diesel / Bensin', en: 'Diesel / Petrol' },
    seo: {
      id: {
        title: 'Rental Innova Reborn Malang Dengan Sopir – Sahabat Holiday',
        description:
          'Sewa Toyota Innova Reborn di Malang Kota dengan sopir profesional. Harga mulai Rp1.100.000/hari (belum termasuk driver, tol, dan parkir), tanpa lepas kunci.',
        keywords:
          'Rental Innova Reborn Malang, Sewa Mobil Malang, Rental Mobil Dengan Sopir Malang, Rental Mobil Kota Batu',
      },
      en: {
        title: 'Toyota Innova Reborn Rental Malang With Driver – Sahabat Holiday',
        description:
          'Book a Toyota Innova Reborn in Malang with driver. Starting from Rp1,100,000/day (excludes driver, tolls, and parking).',
        keywords:
          'Innova Reborn Rental Malang, Private Car Rental Malang, Malang Driver Service',
      },
    },
  },
  avanza: {
    name: 'Toyota Avanza',
    sideImage: '/src/assets/vehicles/avanza-side.webp',
    status: 'available',
    categoryLabel: { id: 'MPV Keluarga Praktis', en: 'Family MPV' },
    description: {
      id: 'Toyota Avanza menyajikan kabin fleksibel hingga 7 penumpang dengan AC double blower dan manuver lincah bersama sopir di Malang Kota.',
      en: 'Toyota Avanza offers flexible seating for up to 7 passengers, double-blower air conditioning, and agile city handling with driver across Malang Kota.',
    },
    dailyRate: 700000,
    priceMode: 'starting_estimate',
    specsVerified: true,
    year: '2024',
    passengersMax: 7,
    transmission: { id: 'Otomatis CVT', en: 'Automatic CVT' },
    fuelType: { id: 'Bensin', en: 'Petrol' },
    seo: {
      id: {
        title: 'Rental Avanza Malang Dengan Sopir – Sahabat Holiday',
        description:
          'Sewa Toyota Avanza di Malang Kota dan Kota Batu dengan sopir profesional. Harga mulai Rp700.000/hari (belum termasuk driver, tol, dan parkir), tanpa lepas kunci.',
        keywords:
          'Rental Avanza Malang, Sewa Avanza Malang, Rental Mobil Malang, Rental Mobil Dengan Sopir Malang',
      },
      en: {
        title: 'Toyota Avanza Rental Malang With Driver – Sahabat Holiday',
        description:
          'Rent a Toyota Avanza in Malang with a professional driver. Starting from Rp700,000/day (excludes driver, tolls, and parking).',
        keywords: 'Avanza Rental Malang, Family Car Rental Malang, Malang Chauffeur Service',
      },
    },
  },
  'hiace-commuter': {
    name: 'Toyota Hiace Commuter',
    sideImage: '/src/assets/vehicles/hiace-commuter-side.webp',
    status: 'available',
    categoryLabel: { id: 'Transportasi Rombongan', en: 'Group Transportation' },
    description: {
      id: 'Toyota Hiace Commuter adalah armada favorit untuk rombongan wisata keluarga, gathering kantor, dan perjalanan grup hingga 14 penumpang bersama sopir.',
      en: 'Toyota Hiace Commuter is the dependable workhorse for family reunions, corporate retreats, and group travel for up to 14 passengers with a driver.',
    },
    dailyRate: 0,
    priceMode: 'call_me',
    specsVerified: true,
    year: '2023',
    passengersMax: 14,
    transmission: { id: 'Manual 5-Percepatan', en: '5-Speed Manual' },
    fuelType: { id: 'Diesel', en: 'Diesel' },
    seo: {
      id: {
        title: 'Rental Hiace Commuter Malang Dengan Sopir – Sahabat Holiday',
        description:
          'Sewa Toyota Hiace Commuter kapasitas 14 penumpang di Malang Kota dan Kota Batu lengkap dengan sopir profesional. Pesan langsung via WhatsApp.',
        keywords:
          'Rental Hiace Commuter Malang, Sewa Hiace Malang, Sewa Mobil Malang, Rental Mobil Kota Batu',
      },
      en: {
        title: 'Toyota Hiace Commuter Rental Malang With Driver – Sahabat Holiday',
        description:
          'Charter a 14-passenger Toyota Hiace Commuter in Malang and Batu with a professional driver. Ideal for group tours and retreats.',
        keywords:
          'Hiace Commuter Rental Malang, Group Van Rental Malang, East Java Minibus Charter',
      },
    },
  },
  alphard: {
    name: 'Toyota Alphard',
    sideImage: '/src/assets/vehicles/alphard-side.webp',
    status: 'coming_soon',
    categoryLabel: { id: 'MPV Mewah Eksekutif', en: 'Luxury Premium MPV' },
    description: {
      id: 'Toyota Alphard sedang dipersiapkan oleh Sahabat Holiday di kategori Luxury Premium MPV untuk layanan dengan sopir di Malang Kota dan Kota Batu. Belum tersedia untuk pemesanan.',
      en: 'Toyota Alphard is currently being prepared by Sahabat Holiday in the Luxury Premium MPV category for chauffeur-driven travel across Malang Kota and Batu. Not yet available for booking.',
    },
    dailyRate: 0,
    priceMode: 'coming_soon',
    specsVerified: false,
    seo: {
      id: {
        title: 'Rental Alphard Malang (Segera Hadir) – Sahabat Holiday',
        description:
          'Informasi Toyota Alphard kategori Luxury Premium MPV yang sedang dipersiapkan oleh Sahabat Holiday untuk layanan dengan sopir di Malang Kota dan Batu.',
        keywords: 'Rental Alphard Malang, Sewa Alphard Malang, Luxury MPV Malang, Sahabat Holiday Malang',
      },
      en: {
        title: 'Toyota Alphard Rental Malang (Coming Soon) – Sahabat Holiday',
        description:
          'Preview Toyota Alphard, an upcoming Luxury Premium MPV joining Sahabat Holiday chauffeur-driven fleet in Malang Kota and Batu. Currently in preparation.',
        keywords: 'Alphard Rental Malang, Luxury MPV Malang, Executive Car Malang Coming Soon',
      },
    },
  },
  fortuner: {
    name: 'Toyota Fortuner',
    sideImage: '/src/assets/vehicles/fortuner-side.webp',
    status: 'coming_soon',
    categoryLabel: { id: 'SUV Premium', en: 'Premium SUV' },
    description: {
      id: 'Toyota Fortuner sedang dipersiapkan oleh Sahabat Holiday di kategori Premium SUV untuk layanan dengan sopir di Malang Kota dan Kota Batu. Belum tersedia untuk pemesanan.',
      en: 'Toyota Fortuner is currently being prepared by Sahabat Holiday in the Premium SUV category for chauffeur-driven travel across Malang Kota and Batu. Not yet available for booking.',
    },
    dailyRate: 0,
    priceMode: 'coming_soon',
    specsVerified: false,
    seo: {
      id: {
        title: 'Rental Fortuner Malang (Segera Hadir) – Sahabat Holiday',
        description:
          'Informasi Toyota Fortuner kategori Premium SUV yang sedang dipersiapkan oleh Sahabat Holiday untuk layanan sewa dengan sopir di Malang Kota dan Batu.',
        keywords: 'Rental Fortuner Malang, Sewa Fortuner Malang, Premium SUV Malang, Sahabat Holiday Malang',
      },
      en: {
        title: 'Toyota Fortuner Rental Malang (Coming Soon) – Sahabat Holiday',
        description:
          'Preview Toyota Fortuner, an upcoming Premium SUV joining Sahabat Holiday chauffeur-driven fleet in Malang Kota and Batu. Currently in preparation.',
        keywords: 'Fortuner Rental Malang, Premium SUV Malang, East Java Chauffeur SUV Coming Soon',
      },
    },
  },
};

const SERVER_VEHICLE_SLUGS = Object.keys(SERVER_VEHICLES) as VehicleSlug[];

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
};

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeJsonLdScript(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function applySecurityHeaders(res: http.ServerResponse): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Permissions-Policy',
    'geolocation=(self), camera=(), microphone=(), payment=()',
  );
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
}

function injectGoogleVerification(html: string): string {
  const token = (process.env.GOOGLE_SITE_VERIFICATION || '').trim();
  const safeToken = /^[A-Za-z0-9_-]{8,128}$/.test(token) ? token : '';
  const metaTag = safeToken
    ? `<meta name="google-site-verification" content="${safeToken}" />`
    : '';
  return html.replace('<!--GOOGLE_SITE_VERIFICATION_META-->', metaTag);
}

function injectRouteSeo(html: string, pathname: string, isNotFound: boolean): string {
  if (isNotFound) {
    return html
      .replace(/<meta name="robots" content="[^"]*"\s*\/>/i, '<meta name="robots" content="noindex, nofollow" />')
      .replace(/<title>[\s\S]*?<\/title>/i, '<title>Halaman Tidak Ditemukan – Sahabat Holiday</title>');
  }

  const route = parseAppRoute(pathname);
  const { lang, view, vehicleSlug, partnerSlug } = route;
  const vehicle = vehicleSlug ? SERVER_VEHICLES[vehicleSlug] || null : null;
  const partner = partnerSlug ? SERVER_PARTNERS[partnerSlug] || null : null;

  const baseMeta =
    view === 'vehicle' && vehicle
      ? {
          ...vehicle.seo[lang],
          ogImage: `${ORIGIN}${vehicle.sideImage}`,
        }
      : view === 'partner' && partner
        ? partner[lang]
        : SERVER_PAGE_META[lang][
            view === 'vehicle' ? 'fleet' : view === 'partner' ? 'partners' : view
          ];

  const canonicalPath = buildAppRoute(
    lang,
    view,
    vehicle ? vehicleSlug : null,
    partner ? partnerSlug : null,
  );
  const idPath = buildAppRoute(
    'id',
    view,
    vehicle ? vehicleSlug : null,
    partner ? partnerSlug : null,
  );
  const enPath = buildAppRoute(
    'en',
    view,
    vehicle ? vehicleSlug : null,
    partner ? partnerSlug : null,
  );
  const canonicalUrl = `${ORIGIN}${canonicalPath}`;
  const idUrl = `${ORIGIN}${idPath}`;
  const enUrl = `${ORIGIN}${enPath}`;

  const breadcrumbs: Array<Record<string, unknown>> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: lang === 'id' ? 'Beranda' : 'Home',
      item: `${ORIGIN}/${lang}/`,
    },
  ];
  if (view === 'fleet' || view === 'vehicle') {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 2,
      name: lang === 'id' ? 'Armada' : 'Fleet',
      item: `${ORIGIN}${buildAppRoute(lang, 'fleet')}`,
    });
  } else if (view === 'pricelist') {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 2,
      name: 'Pricelist',
      item: canonicalUrl,
    });
  } else if (view === 'booking') {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 2,
      name: 'Booking',
      item: canonicalUrl,
    });
  } else if (view === 'about') {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 2,
      name: lang === 'id' ? 'Tentang Kami' : 'About Us',
      item: canonicalUrl,
    });
  } else if (view === 'contact') {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 2,
      name: lang === 'id' ? 'Kontak' : 'Contact',
      item: canonicalUrl,
    });
  } else if (view === 'partners' || view === 'partner') {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 2,
      name: 'Our Partners',
      item: `${ORIGIN}${buildAppRoute(lang, 'partners')}`,
    });
  } else if (view === 'terms') {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 2,
      name: lang === 'id' ? 'Syarat & Ketentuan' : 'Terms & Conditions',
      item: canonicalUrl,
    });
  } else if (view === 'mou') {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 2,
      name: lang === 'id' ? 'MOU Pemesanan' : 'Booking MOU',
      item: canonicalUrl,
    });
  }
  if (view === 'vehicle' && vehicle && vehicleSlug) {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 3,
      name: vehicle.name,
      item: canonicalUrl,
    });
  } else if (view === 'partner' && partner && partnerSlug) {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 3,
      name: partner.name,
      item: canonicalUrl,
    });
  }

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs,
    },
  ];

  if (view === 'fleet') {
    graph.push({
      '@type': 'ItemList',
      name: lang === 'id' ? 'Armada Sahabat Holiday' : 'Sahabat Holiday Fleet',
      itemListElement: SERVER_VEHICLE_SLUGS.map((slug, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: SERVER_VEHICLES[slug].name,
        url: `${ORIGIN}${buildAppRoute(lang, 'vehicle', slug)}`,
      })),
    });
  }

  if (view === 'partners') {
    graph.push({
      '@type': 'ItemList',
      name: 'Sahabat Holiday Partners',
      itemListElement: SERVER_PARTNER_SLUGS.map((slug, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: SERVER_PARTNERS[slug].name,
        url: `${ORIGIN}${buildAppRoute(lang, 'partner', null, slug)}`,
      })),
    });
  }

  if (view === 'vehicle' && vehicle) {
    const vehicleSchema: Record<string, unknown> = {
      '@type': 'Vehicle',
      '@id': `${canonicalUrl}#vehicle`,
      name: vehicle.name,
      category: vehicle.categoryLabel[lang],
      description: vehicle.description[lang],
      image: `${ORIGIN}${vehicle.sideImage}`,
      url: canonicalUrl,
      brand: { '@type': 'Brand', name: 'Toyota' },
    };
    if (vehicle.specsVerified) {
      if (vehicle.year) vehicleSchema.modelDate = vehicle.year;
      if (vehicle.passengersMax) vehicleSchema.seatingCapacity = vehicle.passengersMax;
      if (vehicle.transmission) vehicleSchema.vehicleTransmission = vehicle.transmission[lang];
      if (vehicle.fuelType) vehicleSchema.fuelType = vehicle.fuelType[lang];
    }
    if (vehicle.status !== 'coming_soon') {
      if (vehicle.priceMode === 'starting_estimate' && vehicle.dailyRate > 0) {
        vehicleSchema.offers = {
          '@type': 'Offer',
          priceCurrency: 'IDR',
          priceSpecification: {
            '@type': 'PriceSpecification',
            minPrice: vehicle.dailyRate,
            priceCurrency: 'IDR',
          },
          url: canonicalUrl,
          seller: { '@id': `${ORIGIN}/#business` },
        };
      } else {
        vehicleSchema.offers = {
          '@type': 'Offer',
          priceCurrency: 'IDR',
          url: canonicalUrl,
          seller: { '@id': `${ORIGIN}/#business` },
        };
      }
    }
    graph.push(vehicleSchema);
  }

  const jsonLdTag = `<script id="sahabat-dynamic-schema" type="application/ld+json">${escapeJsonLdScript({
    '@context': 'https://schema.org',
    '@graph': graph,
  })}</script>`;

  const safeTitle = escapeHtmlAttr(baseMeta.title);
  const safeDesc = escapeHtmlAttr(baseMeta.description);
  const safeKeywords = escapeHtmlAttr(baseMeta.keywords);
  const safeOgImage = escapeHtmlAttr(baseMeta.ogImage);
  const safeCanonical = escapeHtmlAttr(canonicalUrl);
  const safeIdUrl = escapeHtmlAttr(idUrl);
  const safeEnUrl = escapeHtmlAttr(enUrl);

  return html
    .replace(/<html lang="[^"]*"/i, `<html lang="${lang}"`)
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/i,
      `<meta name="description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+name="keywords"[\s\S]*?\/>/i,
      `<meta name="keywords" content="${safeKeywords}" />`,
    )
    .replace(
      /<link rel="canonical" href="[^"]*"\s*\/>/i,
      `<link rel="canonical" href="${safeCanonical}" />`,
    )
    .replace(
      /<link rel="alternate" hreflang="id" href="[^"]*"\s*\/>/i,
      `<link rel="alternate" hreflang="id" href="${safeIdUrl}" />`,
    )
    .replace(
      /<link rel="alternate" hreflang="en" href="[^"]*"\s*\/>/i,
      `<link rel="alternate" hreflang="en" href="${safeEnUrl}" />`,
    )
    .replace(
      /<link rel="alternate" hreflang="x-default" href="[^"]*"\s*\/>/i,
      `<link rel="alternate" hreflang="x-default" href="${safeIdUrl}" />`,
    )
    .replace(
      /<meta property="og:locale" content="[^"]*"\s*\/>/i,
      `<meta property="og:locale" content="${lang === 'id' ? 'id_ID' : 'en_US'}" />`,
    )
    .replace(
      /<meta property="og:locale:alternate" content="[^"]*"\s*\/>/i,
      `<meta property="og:locale:alternate" content="${lang === 'id' ? 'en_US' : 'id_ID'}" />`,
    )
    .replace(
      /<meta property="og:url" content="[^"]*"\s*\/>/i,
      `<meta property="og:url" content="${safeCanonical}" />`,
    )
    .replace(
      /<meta property="og:title" content="[^"]*"\s*\/>/i,
      `<meta property="og:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/i,
      `<meta property="og:description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta property="og:image" content="[^"]*"\s*\/>/i,
      `<meta property="og:image" content="${safeOgImage}" />`,
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*"\s*\/>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta name="twitter:image" content="[^"]*"\s*\/>/i,
      `<meta name="twitter:image" content="${safeOgImage}" />`,
    )
    .replace('</head>', `    ${jsonLdTag}\n  </head>`);
}

function serveStaticDist(
  req: http.IncomingMessage,
  res: http.ServerResponse,
  distDir: string,
): void {
  const reqUrl = new URL(req.url || '/', 'http://localhost');
  let decodedPath = '/';
  try {
    decodedPath = decodeURIComponent(reqUrl.pathname);
  } catch {
    res.statusCode = 400;
    res.end('Bad Request');
    return;
  }

  const relativePath = decodedPath.replace(/^\/+/, '');
  const candidatePath = path.resolve(distDir, relativePath || 'index.html');

  // Confinement check against path traversal
  if (candidatePath !== distDir && !candidatePath.startsWith(distDir + path.sep)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  let fileToServe = candidatePath;
  const hasFileExt = path.extname(relativePath) !== '';
  let isSpaFallback = false;

  if (!fs.existsSync(fileToServe) || fs.statSync(fileToServe).isDirectory()) {
    if (hasFileExt) {
      res.statusCode = 404;
      res.end('Not Found');
      return;
    }
    fileToServe = path.resolve(distDir, 'index.html');
    isSpaFallback = true;
  }

  if (!fs.existsSync(fileToServe)) {
    res.statusCode = 404;
    res.end('Build output not found');
    return;
  }

  const ext = path.extname(fileToServe).toLowerCase();
  const isNotFound = isSpaFallback && !isKnownPublicPath(decodedPath);
  res.statusCode = isNotFound ? 404 : 200;

  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  if (ext === '.html') {
    res.setHeader('Cache-Control', 'no-cache');
    const rawHtml = fs.readFileSync(fileToServe, 'utf-8');
    const withVerification = injectGoogleVerification(rawHtml);
    res.end(injectRouteSeo(withVerification, decodedPath, isNotFound));
    return;
  }

  if (ext === '.webp' || ext === '.avif' || ext === '.jpg' || ext === '.png' || ext === '.woff2') {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  }
  fs.createReadStream(fileToServe).pipe(res);
}

async function startServer() {
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  let viteMiddlewares:
    | ((
        req: http.IncomingMessage,
        res: http.ServerResponse,
        next: () => void,
      ) => void)
    | null = null;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        allowedHosts: true,
      },
      appType: 'spa',
    });
    viteMiddlewares = vite.middlewares;
  }

  const distDir = path.resolve(process.cwd(), 'dist');

  const server = http.createServer((req, res) => {
    applySecurityHeaders(res);

    if (viteMiddlewares) {
      viteMiddlewares(req, res, () => {
        if (!res.headersSent) {
          res.statusCode = 404;
          res.end('Not Found');
        }
      });
      return;
    }

    serveStaticDist(req, res, distDir);
  });

  server.listen(port, '0.0.0.0', () => {
    console.log(`Sahabat Holiday running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
