import type { SiteSettings, TestimonialItem, VehicleItem } from '../types/rental';

export const STATIC_SITE_SETTINGS: SiteSettings = {
  whatsapp_number: '6282343717712',
  whatsapp_display: '0823-4371-7712',
  office_city: 'Malang Kota, Jawa Timur',
  office_address:
    'Malang Kota, Jawa Timur (Titik penjemputan & lokasi serah terima dikonfirmasi langsung melalui WhatsApp resmi)',
  service_areas:
    'Malang Kota, Stasiun Kota Baru, Bandara Abdulrachman Saleh, Terminal Arjosari, Kota Batu, Bromo, dan seluruh Jawa Timur.',
  pickup_instructions:
    'Penjemputan tersedia di area Malang Kota, Stasiun Kota Baru, Bandara Abdulrachman Saleh, hotel, maupun titik temu yang disepakati bersama tim Sahabat Holiday.',
  map_lat: '-7.9797',
  map_lng: '112.6304',
  seo_title: 'Sahabat Holiday – Rental Mobil Malang Kota Terpercaya',
  seo_description:
    'Sewa mobil di Malang Kota bersama Sahabat Holiday. Tersedia Toyota Avanza, Innova Reborn, Hiace, dan Isuzu Elf Long lepas kunci atau dengan sopir berpengalaman.',
  seo_keywords:
    'Rental Mobil Malang Kota, Sewa Mobil Malang, Rental Avanza Malang, Rental Innova Reborn Malang, Rental Hiace Malang, Rental Elf Malang',
  canonical_base: 'https://sahabatholiday.com',
};

export const STATIC_VEHICLES: VehicleItem[] = [
  {
    id: 1,
    vehicleCode: 'SH-AVZ-01',
    slug: 'toyota-avanza-malang',
    name: 'Toyota Avanza',
    category: 'Toyota Avanza',
    mainImage: '/src/assets/images/fleet_toyota_avanza_1797512052931.jpg',
    gallery: [
      {
        id: 101,
        imageUrl: '/src/assets/images/fleet_toyota_avanza_1797512052931.jpg',
        caption: 'Toyota Avanza - Tampak Utama',
        sortOrder: 0,
      },
    ],
    passengerCapacity: 7,
    transmission: 'Automatic',
    year: 2024,
    description:
      'MPV keluarga 7-penumpang yang lincah, hemat bahan bakar, dan nyaman untuk mobilitas dalam Malang Kota, wisata Kota Batu, hingga perjalanan dinas.',
    facilities: [
      'AC Double Blower',
      'Audio & Bluetooth',
      'USB Charging Port',
      'Bagasi Fleksibel',
      'Asuransi Perjalanan',
    ],
    availabilityStatus: 'available',
    isFeatured: true,
    pricing: {
      basePrice: null,
      withDriverPrice: null,
      selfDrivePrice: null,
      overtimePerHour: null,
      currency: 'IDR',
      priceNotes: 'Tarif resmi dikonfirmasi langsung oleh admin Sahabat Holiday via WhatsApp.',
    },
    bookedRanges: [],
  },
  {
    id: 2,
    vehicleCode: 'SH-INV-01',
    slug: 'toyota-innova-reborn-malang',
    name: 'Toyota Innova Reborn',
    category: 'Toyota Innova Reborn',
    mainImage: '/src/assets/images/fleet_innova_reborn_1797512053796.jpg',
    gallery: [
      {
        id: 201,
        imageUrl: '/src/assets/images/fleet_innova_reborn_1797512053796.jpg',
        caption: 'Toyota Innova Reborn - Tampak Utama',
        sortOrder: 0,
      },
    ],
    passengerCapacity: 7,
    transmission: 'Automatic',
    year: 2023,
    description:
      'MPV eksekutif bermesin bertenaga dengan suspensi empuk dan kabin senyap. Ideal untuk perjalanan bisnis, keluarga, serta wisata Bromo dan luar kota.',
    facilities: [
      'Captain Seat / Kabin Luas',
      'AC Digital Climate',
      'Head Unit Touchscreen',
      'Suspensi Nyaman',
      'Air Mineral & Tisu',
    ],
    availabilityStatus: 'available',
    isFeatured: true,
    pricing: {
      basePrice: null,
      withDriverPrice: null,
      selfDrivePrice: null,
      overtimePerHour: null,
      currency: 'IDR',
      priceNotes: 'Tarif resmi dikonfirmasi langsung oleh admin Sahabat Holiday via WhatsApp.',
    },
    bookedRanges: [],
  },
  {
    id: 3,
    vehicleCode: 'SH-HIA-01',
    slug: 'toyota-hiace-malang',
    name: 'Toyota Hiace',
    category: 'Toyota Hiace',
    mainImage: '/src/assets/images/fleet_toyota_hiace_1797512053643.jpg',
    gallery: [
      {
        id: 301,
        imageUrl: '/src/assets/images/fleet_toyota_hiace_1797512053643.jpg',
        caption: 'Toyota Hiace - Tampak Utama',
        sortOrder: 0,
      },
    ],
    passengerCapacity: 14,
    transmission: 'Manual',
    year: 2023,
    description:
      'Minibus eksekutif berkapasitas hingga 14 penumpang dengan ruang kaki lega dan atap tinggi. Pilihan utama rombongan wisata keluarga, tamu perusahaan, dan ziarah.',
    facilities: [
      '14 Kursi Reclining',
      'AC Individual Per Baris',
      'Audio Karaoke & Mic',
      'Charger Tiap Baris',
      'Bagasi Belakang Luas',
    ],
    availabilityStatus: 'available',
    isFeatured: true,
    pricing: {
      basePrice: null,
      withDriverPrice: null,
      selfDrivePrice: null,
      overtimePerHour: null,
      currency: 'IDR',
      priceNotes: 'Tarif resmi dikonfirmasi langsung oleh admin Sahabat Holiday via WhatsApp.',
    },
    bookedRanges: [],
  },
  {
    id: 4,
    vehicleCode: 'SH-ELF-01',
    slug: 'isuzu-elf-long-malang',
    name: 'Isuzu Elf Long',
    category: 'Isuzu Elf Long',
    mainImage: '/src/assets/images/fleet_isuzu_elf_1797512054050.jpg',
    gallery: [
      {
        id: 401,
        imageUrl: '/src/assets/images/fleet_isuzu_elf_1797512054050.jpg',
        caption: 'Isuzu Elf Long - Tampak Utama',
        sortOrder: 0,
      },
    ],
    passengerCapacity: 19,
    transmission: 'Manual',
    year: 2023,
    description:
      'Microbus long-chassis berkapasitas 19 penumpang untuk kebutuhan study tour, gathering kantor, dan rombongan besar di Malang Raya serta seluruh Jawa Timur.',
    facilities: [
      '19 Kursi Ergonomis',
      'AC Ducting Dingin',
      'TV LED & Sound System',
      'Bagasi Ekstra Besar',
      'Sopir Berpengalaman Rute Jatim',
    ],
    availabilityStatus: 'available',
    isFeatured: false,
    pricing: {
      basePrice: null,
      withDriverPrice: null,
      selfDrivePrice: null,
      overtimePerHour: null,
      currency: 'IDR',
      priceNotes: 'Tarif resmi dikonfirmasi langsung oleh admin Sahabat Holiday via WhatsApp.',
    },
    bookedRanges: [],
  },
];

export const STATIC_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 1,
    customerName: 'Rizky Pratama',
    customerRole: 'Kunjungan Kerja · Surabaya',
    rating: 5,
    quote:
      'Penjemputan di Stasiun Malang Kota Baru tepat waktu, unit Innova Reborn sangat bersih dan wangi. Sopirnya hafal jalur alternatif ke Batu.',
    vehicleUsed: 'Toyota Innova Reborn',
    avatarInitials: 'RP',
    isPublished: true,
  },
  {
    id: 2,
    customerName: 'Nadia Kusuma',
    customerRole: 'Liburan Keluarga · Jakarta',
    rating: 5,
    quote:
      'Proses pemesanan lewat website dan WhatsApp sangat jelas. Kami sewa Toyota Hiace untuk 12 orang selama 3 hari di Malang-Bromo tanpa kendala.',
    vehicleUsed: 'Toyota Hiace',
    avatarInitials: 'NK',
    isPublished: true,
  },
  {
    id: 3,
    customerName: 'Hendra Wijaya',
    customerRole: 'Koordinator Gathering · Semarang',
    rating: 5,
    quote:
      'Isuzu Elf Long dalam kondisi prima dan AC dingin merata sampai baris belakang. Pelayanan admin responsif dari konfirmasi jadwal hingga selesai.',
    vehicleUsed: 'Isuzu Elf Long',
    avatarInitials: 'HW',
    isPublished: true,
  },
];
