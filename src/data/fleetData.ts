import type {
  DestinationItem,
  FleetVehicle,
  ServiceStandardItem,
  SiteConfig,
} from '../types/rental';

export const HERO_ROAD_IMAGE = '/src/assets/vehicles/hero-bromo-road.webp';

export const SITE_CONFIG: SiteConfig = {
  brandName: 'Sahabat Holiday',
  domain: 'sahabatholiday.com',
  canonicalOrigin: 'https://sahabatholiday.com',
  whatsappNumber: '6282343717712',
  whatsappDisplay: '+62 823-4371-7712',
  email: 'sahabatholidaycareer@gmail.com',
  cityLabel: {
    id: 'Malang Kota, Jawa Timur, Indonesia',
    en: 'Malang Kota, East Java, Indonesia',
  },
  coordinates: {
    lat: -7.9797,
    lng: 112.6304,
  },
};

export const FLEET_VEHICLES: FleetVehicle[] = [
  {
    slug: 'hiace-premio',
    orderNumber: '01',
    name: 'Toyota Hiace Premio',
    heroTitlePrimary: 'HIACE',
    heroTitleSecondary: 'PREMIO',
    group: 'van',
    status: 'available',
    categoryLabel: {
      id: 'Minibus Eksekutif',
      en: 'Premium Passenger Van',
    },
    tagline: {
      id: 'Kabin semi-bonnet senyap dengan kenyamanan ekstra untuk rombongan premium.',
      en: 'Quiet semi-bonnet cabin crafted for refined group travel across East Java.',
    },
    description: {
      id: 'Toyota Hiace Premio menghadirkan desain semi-bonnet modern dengan peredaman kabin lebih baik, ruang kaki lega, dan suspensi halus. Pilihan ideal bagi tamu perusahaan, keluarga besar, maupun wisata VIP Malang Kota dan Kota Batu bersama sopir profesional. Seluruh pemesanan dilakukan tanpa lepas kunci melalui WhatsApp.',
      en: 'Toyota Hiace Premio combines a modern semi-bonnet chassis with superior cabin insulation, generous legroom, and smooth ride composure. Ideal for corporate delegations, executive families, and private Malang–Batu tours with a professional driver. Available strictly with chauffeur service via WhatsApp.',
    },
    sideImage: '/src/assets/vehicles/hiace-premio-side.webp',
    sideImageWidth: 1280,
    sideImageHeight: 520,
    sideImageAlt: {
      id: 'Toyota Hiace Premio silver tampak samping – Rental Hiace Premio Malang Sahabat Holiday',
      en: 'Silver Toyota Hiace Premio side profile – Malang premium van rental with driver',
    },
    gallery: [
      {
        id: 'hp-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/hiace-premio-side.webp',
        imageWidth: 1280,
        imageHeight: 520,
        alt: {
          id: 'Toyota Hiace Premio tampak samping untuk sewa mobil dengan sopir di Malang',
          en: 'Toyota Hiace Premio side view for chauffeur-driven rental in Malang',
        },
        caption: {
          id: 'Eksterior Profil Samping',
          en: 'Exterior Side Profile',
        },
      },
      {
        id: 'hp-34',
        kind: 'exterior_threequarter',
        imageUrl: '/src/assets/vehicles/hiace-premio-threequarter.webp',
        imageWidth: 1200,
        imageHeight: 896,
        alt: {
          id: 'Toyota Hiace Premio sudut tiga perempat eksterior Sahabat Holiday Malang',
          en: 'Toyota Hiace Premio three-quarter exterior view in Malang',
        },
        caption: {
          id: 'Eksterior Sudut 3/4',
          en: 'Exterior 3/4 Studio Angle',
        },
      },
      {
        id: 'hp-cabin',
        kind: 'cabin_blueprint',
        alt: {
          id: 'Skema tata letak kursi kabin Toyota Hiace Premio 12 penumpang',
          en: 'Toyota Hiace Premio 12-passenger cabin seating configuration diagram',
        },
        caption: {
          id: 'Konfigurasi Kabin 12 Kursi',
          en: '12-Seat Cabin Layout',
        },
      },
    ],
    specsVerified: true,
    specs: {
      passengers: '12',
      passengersMax: 12,
      transmission: { id: 'Manual 6-Percepatan', en: '6-Speed Manual' },
      airConditioning: { id: 'AC Individual Per Baris', en: 'Individual Row AC Vents' },
      luggage: { id: '8–10 Koper Kabin', en: '8–10 Medium Suitcases' },
      year: '2024',
      fuelType: { id: 'Diesel', en: 'Diesel' },
      driverIncluded: true,
    },
    cabinLayout: {
      rows: [
        { label: { id: 'Baris Depan', en: 'Front Cockpit' }, seats: 1, style: 'cockpit' },
        { label: { id: 'Baris 2', en: 'Row 2' }, seats: 2, style: 'captain' },
        { label: { id: 'Baris 3', en: 'Row 3' }, seats: 3, style: 'bench' },
        { label: { id: 'Baris 4', en: 'Row 4' }, seats: 3, style: 'bench' },
        { label: { id: 'Baris 5', en: 'Row 5' }, seats: 4, style: 'rear' },
      ],
      luggageNote: {
        id: 'Ruang bagasi belakang memanjang, ideal untuk koper rombongan wisata dan perlengkapan acara.',
        en: 'Full-width rear luggage compartment suited for group suitcases and event equipment.',
      },
    },
    facilities: {
      id: [
        'Kursi reclining empuk dengan armrest',
        'AC individual merata hingga baris belakang',
        'Sistem audio & Bluetooth hiburan',
        'Port pengisian daya USB di kabin',
        'Pintu geser lebar untuk akses nyaman',
        'Termasuk sopir profesional rute Jawa Timur',
      ],
      en: [
        'Plush reclining seats with armrests',
        'Individual ceiling AC vents through rear row',
        'Bluetooth audio & entertainment system',
        'In-cabin USB charging outlets',
        'Wide sliding entry door for easy boarding',
        'Professional East Java chauffeur included',
      ],
    },
    pricing: {
      priceMode: 'call_me',
      dailyRate: 0,
      note: {
        id: 'Tarif menyesuaikan rute, durasi, dan jadwal perjalanan. Silakan konfirmasi harga melalui WhatsApp.',
        en: 'Rates adjust based on route, duration, and dates. Please confirm pricing via WhatsApp.',
      },
    },
    seo: {
      title: {
        id: 'Rental Hiace Premio Malang Dengan Sopir – Sahabat Holiday',
        en: 'Toyota Hiace Premio Rental Malang With Driver – Sahabat Holiday',
      },
      description: {
        id: 'Sewa Hiace Premio di Malang Kota dan Kota Batu lengkap dengan sopir profesional. Kapasitas 12 penumpang untuk rombongan bisnis maupun wisata.',
        en: 'Charter a Toyota Hiace Premio in Malang and Batu with a professional driver. Spacious 12-passenger executive van for corporate and group tours.',
      },
      keywords: {
        id: 'Rental Hiace Premio Malang, Sewa Hiace Premio Malang, Rental Mobil Dengan Sopir Malang, Rental Mobil Kota Batu',
        en: 'Hiace Premio Rental Malang, Executive Van Malang, Malang Chauffeur Service, Batu Car Rental',
      },
    },
  },
  {
    slug: 'innova-zenix',
    orderNumber: '02',
    name: 'Toyota Innova Zenix',
    heroTitlePrimary: 'INNOVA',
    heroTitleSecondary: 'ZENIX',
    group: 'mpv',
    status: 'available',
    categoryLabel: {
      id: 'MPV Premium Modern',
      en: 'Modern Premium MPV',
    },
    tagline: {
      id: 'Desain modern, kabin senyap, dan kenyamanan kelas atas untuk perjalanan Malang.',
      en: 'Contemporary refinement and quiet comfort designed for modern private travel.',
    },
    description: {
      id: 'Toyota Innova Zenix menawarkan siluet crossover modern, platform monocoque yang stabil, dan keheningan kabin unggulan. Layanan rental Innova Zenix Malang ini sangat cocok untuk perjalanan eksekutif, antar jemput bandara, serta liburan keluarga di Malang Kota dan Kota Batu bersama sopir berpengalaman.',
      en: 'Toyota Innova Zenix pairs a sleek crossover silhouette with a refined monocoque chassis and whisper-quiet cabin. Our chauffeur-driven Innova Zenix rental in Malang suits executive itineraries, airport transfers, and upscale family journeys across Malang and Batu.',
    },
    sideImage: '/src/assets/vehicles/innova-zenix-side.webp',
    sideImageWidth: 1280,
    sideImageHeight: 520,
    sideImageAlt: {
      id: 'Toyota Innova Zenix silver tampak samping – Rental Innova Zenix Malang Sahabat Holiday',
      en: 'Silver Toyota Innova Zenix side profile – Malang modern MPV rental with driver',
    },
    gallery: [
      {
        id: 'iz-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/innova-zenix-side.webp',
        imageWidth: 1280,
        imageHeight: 520,
        alt: {
          id: 'Toyota Innova Zenix silver profil samping untuk sewa mobil Malang dengan sopir',
          en: 'Silver Toyota Innova Zenix side profile for private car rental in Malang',
        },
        caption: {
          id: 'Eksterior Profil Samping',
          en: 'Exterior Side Profile',
        },
      },
      {
        id: 'iz-cabin',
        kind: 'cabin_blueprint',
        alt: {
          id: 'Skema tata letak kabin Toyota Innova Zenix 7 penumpang',
          en: 'Toyota Innova Zenix 7-passenger cabin layout diagram',
        },
        caption: {
          id: 'Konfigurasi Kabin 7 Kursi',
          en: '7-Seat Cabin Layout',
        },
      },
    ],
    specsVerified: true,
    specs: {
      passengers: '7',
      passengersMax: 7,
      transmission: { id: 'Otomatis CVT', en: 'Automatic CVT' },
      airConditioning: { id: 'AC Digital Dual-Zone', en: 'Digital Dual-Zone AC' },
      luggage: { id: '3–4 Koper Sedang', en: '3–4 Medium Suitcases' },
      year: '2024',
      fuelType: { id: 'Bensin / Hybrid', en: 'Petrol / Hybrid' },
      driverIncluded: true,
    },
    cabinLayout: {
      rows: [
        { label: { id: 'Baris Depan', en: 'Front Cockpit' }, seats: 1, style: 'cockpit' },
        { label: { id: 'Baris 2', en: 'Row 2' }, seats: 2, style: 'captain' },
        { label: { id: 'Baris 3', en: 'Row 3' }, seats: 3, style: 'rear' },
      ],
      luggageNote: {
        id: 'Bagasi belakang lega dan praktis untuk perjalanan bandara maupun menginap di Batu.',
        en: 'Practical rear cargo space tailored for airport luggage and overnight Batu stays.',
      },
    },
    facilities: {
      id: [
        'Kabin modern senyap & suspensi halus',
        'AC digital otomatis hingga baris belakang',
        'Head unit layar sentuh & konektivitas ponsel',
        'Port pengisian USB di baris penumpang',
        'Ruang kaki lapang untuk perjalanan jauh',
        'Termasuk sopir profesional & berpengalaman',
      ],
      en: [
        'Quiet modern cabin with smooth ride damping',
        'Automatic digital climate control across rows',
        'Touchscreen infotainment with smartphone sync',
        'Rear-row USB charging ports',
        'Generous legroom for longer East Java drives',
        'Experienced professional chauffeur included',
      ],
    },
    pricing: {
      priceMode: 'starting_estimate',
      dailyRate: 1200000,
      note: {
        id: 'Harga mulai per hari untuk layanan rental dengan driver. Belum termasuk biaya driver (Rp250.000/hari), jasa booking (mulai Rp25.000), tol, dan parkir.',
        en: 'Starting daily rate for chauffeur-driven rental. Excludes driver service (Rp250,000/day), booking fee (from Rp25,000), tolls, and parking.',
      },
    },
    seo: {
      title: {
        id: 'Rental Innova Zenix Malang Dengan Sopir – Sahabat Holiday',
        en: 'Toyota Innova Zenix Rental Malang With Driver – Sahabat Holiday',
      },
      description: {
        id: 'Sewa mobil Innova Zenix di Malang Kota dan Batu dengan sopir profesional. Harga mulai Rp1.200.000/hari (belum termasuk driver, tol, dan parkir), tanpa lepas kunci.',
        en: 'Rent a Toyota Innova Zenix in Malang and Batu with a professional driver. Starting from Rp1,200,000/day (excludes driver, tolls, and parking).',
      },
      keywords: {
        id: 'Rental Innova Zenix Malang, Sewa Innova Zenix Malang, Rental Mobil Malang, Rental Mobil Kota Batu',
        en: 'Innova Zenix Rental Malang, Premium MPV Rental East Java, Malang Airport Transfer',
      },
    },
  },
  {
    slug: 'innova-reborn',
    orderNumber: '03',
    name: 'Toyota Innova Reborn',
    heroTitlePrimary: 'INNOVA',
    heroTitleSecondary: 'REBORN',
    group: 'mpv',
    status: 'available',
    categoryLabel: {
      id: 'MPV Eksekutif Nyaman',
      en: 'Comfortable Premium MPV',
    },
    tagline: {
      id: 'Ketangguhan sasis ladder-frame dan kenyamanan kabin andalan untuk rute Batu & Bromo.',
      en: 'Proven chassis composure and plush ride comfort built for Batu hills and Bromo routes.',
    },
    description: {
      id: 'Toyota Innova Reborn tetap menjadi standar kenyamanan utama untuk rental mobil Malang Raya. Mesin bertenaga, suspensi empuk, serta ruang kabin lapang menjadikannya pilihan terpercaya bagi perjalanan dinas, wisata Kota Batu, hingga jalur Gunung Bromo bersama sopir lokal berpengalaman.',
      en: 'Toyota Innova Reborn remains a trusted choice across Greater Malang. Strong torque, supple suspension, and a spacious cabin deliver dependable comfort for business itineraries, Batu highland tours, and Mount Bromo transfers with an experienced local driver.',
    },
    sideImage: '/src/assets/vehicles/innova-reborn-side.webp',
    sideImageWidth: 1280,
    sideImageHeight: 520,
    sideImageAlt: {
      id: 'Toyota Innova Reborn abu-abu tampak samping – Rental Innova Reborn Malang',
      en: 'Charcoal grey Toyota Innova Reborn side profile – Malang car rental with driver',
    },
    gallery: [
      {
        id: 'ir-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/innova-reborn-side.webp',
        imageWidth: 1280,
        imageHeight: 520,
        alt: {
          id: 'Toyota Innova Reborn tampak samping di studio untuk sewa mobil Malang',
          en: 'Toyota Innova Reborn studio side view for Malang chauffeur rental',
        },
        caption: {
          id: 'Eksterior Profil Samping',
          en: 'Exterior Side Profile',
        },
      },
      {
        id: 'ir-34',
        kind: 'exterior_threequarter',
        imageUrl: '/src/assets/vehicles/innova-reborn-threequarter.webp',
        imageWidth: 1200,
        imageHeight: 896,
        alt: {
          id: 'Toyota Innova Reborn sudut tiga perempat eksterior Sahabat Holiday',
          en: 'Toyota Innova Reborn three-quarter studio exterior photo',
        },
        caption: {
          id: 'Eksterior Sudut 3/4',
          en: 'Exterior 3/4 Studio Angle',
        },
      },
      {
        id: 'ir-cabin',
        kind: 'cabin_blueprint',
        alt: {
          id: 'Skema tata letak kursi Toyota Innova Reborn 7 penumpang',
          en: 'Toyota Innova Reborn 7-passenger cabin seating diagram',
        },
        caption: {
          id: 'Konfigurasi Kabin 7 Kursi',
          en: '7-Seat Cabin Layout',
        },
      },
    ],
    specsVerified: true,
    specs: {
      passengers: '7',
      passengersMax: 7,
      transmission: { id: 'Otomatis', en: 'Automatic' },
      airConditioning: { id: 'AC Digital Double Blower', en: 'Digital Double-Blower AC' },
      luggage: { id: '3–4 Koper Sedang', en: '3–4 Medium Suitcases' },
      year: '2023',
      fuelType: { id: 'Diesel / Bensin', en: 'Diesel / Petrol' },
      driverIncluded: true,
    },
    cabinLayout: {
      rows: [
        { label: { id: 'Baris Depan', en: 'Front Cockpit' }, seats: 1, style: 'cockpit' },
        { label: { id: 'Baris 2', en: 'Row 2' }, seats: 2, style: 'captain' },
        { label: { id: 'Baris 3', en: 'Row 3' }, seats: 3, style: 'rear' },
      ],
      luggageNote: {
        id: 'Kursi baris ketiga dapat dilipat untuk ruang koper tambahan pada perjalanan bandara.',
        en: 'Foldable third-row seats expand cargo capacity for extra suitcases when needed.',
      },
    },
    facilities: {
      id: [
        'Suspensi nyaman untuk tanjakan Kota Batu',
        'AC digital dingin merata di semua baris',
        'Head unit touchscreen & Bluetooth',
        'Kursi baris tengah lega dengan armrest',
        'Kabin bersih sebelum jadwal penjemputan',
        'Termasuk sopir profesional berpengalaman',
      ],
      en: [
        'Supple suspension tuned for Batu highland climbs',
        'Cold digital climate control across every row',
        'Touchscreen audio with Bluetooth connectivity',
        'Spacious middle-row seats with armrests',
        'Cleaned cabin before every scheduled pickup',
        'Professional local driver included',
      ],
    },
    pricing: {
      priceMode: 'starting_estimate',
      dailyRate: 1100000,
      note: {
        id: 'Harga mulai per hari untuk layanan rental dengan driver. Belum termasuk biaya driver (Rp250.000/hari), jasa booking (mulai Rp25.000), tol, dan parkir.',
        en: 'Starting daily rate for chauffeur-driven rental. Excludes driver service (Rp250,000/day), booking fee (from Rp25,000), tolls, and parking.',
      },
    },
    seo: {
      title: {
        id: 'Rental Innova Reborn Malang Dengan Sopir – Sahabat Holiday',
        en: 'Toyota Innova Reborn Rental Malang With Driver – Sahabat Holiday',
      },
      description: {
        id: 'Sewa Toyota Innova Reborn di Malang Kota dengan sopir profesional. Harga mulai Rp1.100.000/hari (belum termasuk driver, tol, dan parkir), tanpa lepas kunci.',
        en: 'Book a Toyota Innova Reborn in Malang with driver. Starting from Rp1,100,000/day (excludes driver, tolls, and parking).',
      },
      keywords: {
        id: 'Rental Innova Reborn Malang, Sewa Mobil Malang, Rental Mobil Dengan Sopir Malang, Rental Mobil Kota Batu',
        en: 'Innova Reborn Rental Malang, Private Car Rental Malang, Malang Driver Service',
      },
    },
  },
  {
    slug: 'avanza',
    orderNumber: '04',
    name: 'Toyota Avanza',
    heroTitlePrimary: 'TOYOTA',
    heroTitleSecondary: 'AVANZA',
    group: 'mpv',
    status: 'available',
    categoryLabel: {
      id: 'MPV Keluarga Praktis',
      en: 'Family MPV',
    },
    tagline: {
      id: 'Lincah di dalam kota, nyaman untuk keluarga, dan efisien untuk rute harian.',
      en: 'Agile in city traffic, comfortable for families, and practical for daily charters.',
    },
    description: {
      id: 'Toyota Avanza generasi modern menyajikan kabin fleksibel hingga 7 penumpang dengan AC double blower dan manuver lincah di jalanan Malang Kota. Solusi sewa Avanza Malang bersama sopir yang praktis untuk keluarga kecil, antar jemput stasiun, dan kunjungan wisata Kota Batu.',
      en: 'The modern Toyota Avanza offers flexible seating for up to 7 passengers, double-blower air conditioning, and agile handling through Malang Kota. A practical chauffeur-driven choice for small families, station pickups, and day trips to Batu.',
    },
    sideImage: '/src/assets/vehicles/avanza-side.webp',
    sideImageWidth: 1280,
    sideImageHeight: 520,
    sideImageAlt: {
      id: 'Toyota Avanza putih mutiara tampak samping – Rental Avanza Malang Sahabat Holiday',
      en: 'Pearl white Toyota Avanza side profile – Malang family MPV rental with driver',
    },
    gallery: [
      {
        id: 'av-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/avanza-side.webp',
        imageWidth: 1280,
        imageHeight: 520,
        alt: {
          id: 'Toyota Avanza putih tampak samping untuk sewa mobil keluarga di Malang',
          en: 'White Toyota Avanza side view for family car rental in Malang',
        },
        caption: {
          id: 'Eksterior Profil Samping',
          en: 'Exterior Side Profile',
        },
      },
      {
        id: 'av-34',
        kind: 'exterior_threequarter',
        imageUrl: '/src/assets/vehicles/avanza-threequarter.webp',
        imageWidth: 1200,
        imageHeight: 896,
        alt: {
          id: 'Toyota Avanza sudut tiga perempat eksterior Sahabat Holiday Malang',
          en: 'Toyota Avanza three-quarter exterior studio photo',
        },
        caption: {
          id: 'Eksterior Sudut 3/4',
          en: 'Exterior 3/4 Studio Angle',
        },
      },
      {
        id: 'av-cabin',
        kind: 'cabin_blueprint',
        alt: {
          id: 'Skema tata letak kursi Toyota Avanza 7 penumpang',
          en: 'Toyota Avanza 7-passenger cabin seating diagram',
        },
        caption: {
          id: 'Konfigurasi Kabin 7 Kursi',
          en: '7-Seat Cabin Layout',
        },
      },
    ],
    specsVerified: true,
    specs: {
      passengers: '7',
      passengersMax: 7,
      transmission: { id: 'Otomatis CVT', en: 'Automatic CVT' },
      airConditioning: { id: 'AC Double Blower', en: 'Double-Blower AC' },
      luggage: { id: '2–3 Koper Kabin', en: '2–3 Cabin Suitcases' },
      year: '2024',
      fuelType: { id: 'Bensin', en: 'Petrol' },
      driverIncluded: true,
    },
    cabinLayout: {
      rows: [
        { label: { id: 'Baris Depan', en: 'Front Cockpit' }, seats: 1, style: 'cockpit' },
        { label: { id: 'Baris 2', en: 'Row 2' }, seats: 3, style: 'bench' },
        { label: { id: 'Baris 3', en: 'Row 3' }, seats: 2, style: 'rear' },
      ],
      luggageNote: {
        id: 'Konfigurasi kursi fleksibel untuk menyeimbangkan jumlah penumpang dan barang bawaan.',
        en: 'Flexible seat folding balances passenger capacity and day-trip luggage.',
      },
    },
    facilities: {
      id: [
        'AC double blower sejuk hingga baris ketiga',
        'Audio hiburan & konektivitas Bluetooth',
        'Port pengisian daya USB di kabin',
        'Akses lincah untuk jalur pusat kota Malang',
        'Ruang bagasi fleksibel sesuai kebutuhan',
        'Termasuk sopir profesional & ramah',
      ],
      en: [
        'Double-blower AC reaching the third row',
        'Audio entertainment with Bluetooth',
        'In-cabin USB charging port',
        'Easy maneuverability on Malang city streets',
        'Flexible luggage folding arrangement',
        'Friendly professional chauffeur included',
      ],
    },
    pricing: {
      priceMode: 'starting_estimate',
      dailyRate: 700000,
      note: {
        id: 'Harga mulai per hari untuk layanan rental dengan driver. Belum termasuk biaya driver (Rp250.000/hari), jasa booking (mulai Rp25.000), tol, dan parkir.',
        en: 'Starting daily rate for chauffeur-driven rental. Excludes driver service (Rp250,000/day), booking fee (from Rp25,000), tolls, and parking.',
      },
    },
    seo: {
      title: {
        id: 'Rental Avanza Malang Dengan Sopir – Sahabat Holiday',
        en: 'Toyota Avanza Rental Malang With Driver – Sahabat Holiday',
      },
      description: {
        id: 'Sewa Toyota Avanza di Malang Kota dan Kota Batu dengan sopir profesional. Harga mulai Rp700.000/hari (belum termasuk driver, tol, dan parkir), tanpa lepas kunci.',
        en: 'Rent a Toyota Avanza in Malang with a professional driver. Starting from Rp700,000/day (excludes driver, tolls, and parking).',
      },
      keywords: {
        id: 'Rental Avanza Malang, Sewa Avanza Malang, Rental Mobil Malang, Rental Mobil Dengan Sopir Malang',
        en: 'Avanza Rental Malang, Family Car Rental Malang, Malang Chauffeur Service',
      },
    },
  },
  {
    slug: 'hiace-commuter',
    orderNumber: '05',
    name: 'Toyota Hiace Commuter',
    heroTitlePrimary: 'HIACE',
    heroTitleSecondary: 'COMMUTER',
    group: 'van',
    status: 'available',
    categoryLabel: {
      id: 'Transportasi Rombongan',
      en: 'Group Transportation',
    },
    tagline: {
      id: 'Kapasitas lega hingga 14 penumpang dengan kabin tinggi untuk wisata bersama.',
      en: 'High-roof capacity for up to 14 passengers built for cohesive group travel.',
    },
    description: {
      id: 'Toyota Hiace Commuter adalah armada favorit untuk rombongan wisata keluarga, study tour, gathering kantor, dan perjalanan ziarah di Malang Kota, Kota Batu, maupun Jawa Timur. Kabin tinggi serta AC plafon merata membuat perjalanan grup bersama sopir tetap nyaman sepanjang hari.',
      en: 'Toyota Hiace Commuter is the dependable workhorse for family reunions, school trips, corporate retreats, and East Java excursions. A high-roof interior and full-cabin air conditioning keep larger groups comfortable all day with a professional driver.',
    },
    sideImage: '/src/assets/vehicles/hiace-commuter-side.webp',
    sideImageWidth: 1280,
    sideImageHeight: 520,
    sideImageAlt: {
      id: 'Toyota Hiace Commuter putih tampak samping – Rental Hiace Commuter Malang Sahabat Holiday',
      en: 'White Toyota Hiace Commuter side profile – Malang group van rental with driver',
    },
    gallery: [
      {
        id: 'hc-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/hiace-commuter-side.webp',
        imageWidth: 1280,
        imageHeight: 520,
        alt: {
          id: 'Toyota Hiace Commuter putih profil samping untuk rombongan wisata Malang',
          en: 'White Toyota Hiace Commuter side profile for group travel in Malang',
        },
        caption: {
          id: 'Eksterior Profil Samping',
          en: 'Exterior Side Profile',
        },
      },
      {
        id: 'hc-cabin',
        kind: 'cabin_blueprint',
        alt: {
          id: 'Skema tata letak kursi kabin Toyota Hiace Commuter 14 penumpang',
          en: 'Toyota Hiace Commuter 14-passenger cabin seating diagram',
        },
        caption: {
          id: 'Konfigurasi Kabin 14 Kursi',
          en: '14-Seat Cabin Layout',
        },
      },
    ],
    specsVerified: true,
    specs: {
      passengers: '14',
      passengersMax: 14,
      transmission: { id: 'Manual 5-Percepatan', en: '5-Speed Manual' },
      airConditioning: { id: 'AC Ducting Plafon Penuh', en: 'Full-Roof Ducted AC' },
      luggage: { id: '8–12 Tas Rombongan', en: '8–12 Group Bags' },
      year: '2023',
      fuelType: { id: 'Diesel', en: 'Diesel' },
      driverIncluded: true,
    },
    cabinLayout: {
      rows: [
        { label: { id: 'Baris Depan', en: 'Front Cockpit' }, seats: 1, style: 'cockpit' },
        { label: { id: 'Baris 2', en: 'Row 2' }, seats: 3, style: 'bench' },
        { label: { id: 'Baris 3', en: 'Row 3' }, seats: 3, style: 'bench' },
        { label: { id: 'Baris 4', en: 'Row 4' }, seats: 3, style: 'bench' },
        { label: { id: 'Baris 5', en: 'Row 5' }, seats: 4, style: 'rear' },
      ],
      luggageNote: {
        id: 'Akses bagasi belakang lebar untuk koper, ransel rombongan, serta logistik acara.',
        en: 'Wide rear access for group luggage, backpacks, and retreat supplies.',
      },
    },
    facilities: {
      id: [
        'Kabin atap tinggi untuk mobilitas rombongan lega',
        'AC plafon merata di setiap baris kursi',
        'Audio kabin untuk perjalanan grup',
        '14 kursi penumpang ergonomis & reclining',
        'Cocok untuk wisata Malang, Batu & luar kota',
        'Termasuk sopir berpengalaman rute rombongan',
      ],
      en: [
        'High-roof interior for easy passenger movement',
        'Full-length ceiling air conditioning vents',
        'Cabin audio system for group trips',
        '14 ergonomic reclining passenger seats',
        'Tailored for Malang, Batu & intercity routes',
        'Experienced group-tour chauffeur included',
      ],
    },
    pricing: {
      priceMode: 'call_me',
      dailyRate: 0,
      note: {
        id: 'Tarif menyesuaikan rute, durasi, dan jadwal perjalanan. Silakan konfirmasi harga melalui WhatsApp.',
        en: 'Rates adjust based on route, duration, and dates. Please confirm pricing via WhatsApp.',
      },
    },
    seo: {
      title: {
        id: 'Rental Hiace Commuter Malang Dengan Sopir – Sahabat Holiday',
        en: 'Toyota Hiace Commuter Rental Malang With Driver – Sahabat Holiday',
      },
      description: {
        id: 'Sewa Toyota Hiace Commuter kapasitas 14 penumpang di Malang Kota dan Kota Batu lengkap dengan sopir profesional. Pesan langsung via WhatsApp.',
        en: 'Charter a 14-passenger Toyota Hiace Commuter in Malang and Batu with a professional driver. Ideal for group tours and retreats.',
      },
      keywords: {
        id: 'Rental Hiace Commuter Malang, Sewa Hiace Malang, Sewa Mobil Malang, Rental Mobil Kota Batu',
        en: 'Hiace Commuter Rental Malang, Group Van Rental Malang, East Java Minibus Charter',
      },
    },
  },
  {
    slug: 'hiace-premio-luxury',
    orderNumber: '06',
    brand: 'Toyota',
    name: 'Toyota Hiace Premio Luxury',
    heroTitlePrimary: 'PREMIO',
    heroTitleSecondary: 'LUXURY',
    group: 'van',
    status: 'available',
    categoryLabel: {
      id: 'Minibus Eksekutif Luxury',
      en: 'Luxury Executive Van',
    },
    tagline: {
      id: 'Pilihan perjalanan rombongan nyaman dengan driver profesional untuk rute Malang dan sekitarnya.',
      en: 'Executive group travel with a professional driver across Malang and surrounding destinations.',
    },
    description: {
      id: 'Toyota Hiace Premio Luxury tersedia di Sahabat Holiday untuk kebutuhan perjalanan rombongan, tamu korporasi, kunjungan keluarga besar, serta wisata Malang Raya dan Kota Batu bersama driver profesional. Detail konfigurasi kabin, fasilitas unit, serta tarif final dikonfirmasi langsung melalui WhatsApp sesuai rute dan jadwal perjalanan Anda.',
      en: 'Toyota Hiace Premio Luxury is available through Sahabat Holiday for group trips, corporate guests, extended families, and private Malang & Batu itineraries with a professional driver. Specific cabin layout, onboard features, and final pricing are confirmed directly via WhatsApp based on your route and schedule.',
    },
    preparationNotice: {
      id: 'Spesifikasi interior, jumlah kursi, dan fitur rinci unit dapat berbeda tergantung konfigurasi kendaraan yang tersedia. Silakan konfirmasi detail lengkap serta tarif terbaru melalui WhatsApp.',
      en: 'Exact interior specifications, seating capacity, and onboard amenities vary by assigned unit configuration. Please confirm full details and latest pricing via WhatsApp.',
    },
    sideImage: '/src/assets/vehicles/hiace-premio-luxury-threequarter.webp',
    sideImageWidth: 1280,
    sideImageHeight: 720,
    sideImageAlt: {
      id: 'Toyota Hiace Premio Luxury silver sudut depan 3/4 di area hotel premium Malang – Sahabat Holiday',
      en: 'Silver Toyota Hiace Premio Luxury front three-quarter view at a boutique hotel driveway in Malang',
    },
    photoStyle: 'editorial',
    photoObjectPosition: 'object-[50%_58%]',
    assetStatusNote: {
      id: 'Foto eksterior & interior merupakan referensi visual sementara; dokumentasi unit resmi dikonfirmasi melalui WhatsApp sebelum pemesanan.',
      en: 'Exterior and interior imagery serve as temporary visual references; official unit photos are confirmed via WhatsApp prior to booking.',
    },
    gallery: [
      {
        id: 'hpl-34',
        kind: 'exterior_threequarter',
        imageUrl: '/src/assets/vehicles/hiace-premio-luxury-threequarter.webp',
        imageWidth: 1280,
        imageHeight: 720,
        alt: {
          id: 'Toyota Hiace Premio Luxury silver sudut depan 3/4 di area hotel premium Malang – Sahabat Holiday',
          en: 'Front three-quarter exterior view of silver Toyota Hiace Premio Luxury at a Malang boutique hotel',
        },
        caption: {
          id: 'Eksterior Sudut 3/4',
          en: 'Exterior 3/4 Angle',
        },
      },
      {
        id: 'hpl-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/hiace-premio-luxury-side.webp',
        imageWidth: 1280,
        imageHeight: 720,
        alt: {
          id: 'Toyota Hiace Premio Luxury silver profil samping di area driveway hotel Malang',
          en: 'Side profile of silver Toyota Hiace Premio Luxury along a Malang hotel driveway',
        },
        caption: {
          id: 'Eksterior Profil Samping',
          en: 'Exterior Side Profile',
        },
      },
      {
        id: 'hpl-interior',
        kind: 'exterior_interior',
        imageUrl: '/src/assets/vehicles/hiace-premio-luxury-interior.webp',
        imageWidth: 1280,
        imageHeight: 714,
        alt: {
          id: 'Referensi visual kabin interior kelas luxury Toyota Hiace Premio Luxury Sahabat Holiday',
          en: 'Visual reference of luxury-class cabin interior for Toyota Hiace Premio Luxury',
        },
        caption: {
          id: 'Referensi Interior',
          en: 'Interior Reference',
        },
      },
    ],
    specsVerified: false,
    specs: {
      passengers: 'TBA',
      passengersMax: null,
      transmission: { id: 'Konfirmasi WhatsApp', en: 'Confirm via WhatsApp' },
      airConditioning: { id: 'Konfirmasi WhatsApp', en: 'Confirm via WhatsApp' },
      luggage: { id: 'Konfirmasi WhatsApp', en: 'Confirm via WhatsApp' },
      year: 'TBA',
      fuelType: { id: 'Konfirmasi WhatsApp', en: 'Confirm via WhatsApp' },
      driverIncluded: true,
    },
    facilities: {
      id: [
        'Tersedia khusus layanan wajib dengan driver profesional (tidak melayani lepas kunci).',
        'Rincian konfigurasi kursi, fasilitas interior, dan kapasitas bagasi dikonfirmasi melalui WhatsApp sesuai unit yang dijadwalkan.',
        'Foto interior pada galeri merupakan referensi visual kelas luxury; konfirmasi detail unit dilakukan sebelum pembayaran.',
      ],
      en: [
        'Available strictly with a professional driver (no self-drive service).',
        'Exact seating configuration, cabin amenities, and luggage capacity are confirmed via WhatsApp for the assigned unit.',
        'Interior imagery serves as a visual reference for the luxury class; full unit details are confirmed prior to payment.',
      ],
    },
    pricing: {
      priceMode: 'call_me',
      dailyRate: 0,
      note: {
        id: 'Konfirmasi harga melalui WhatsApp. Harga rental belum termasuk biaya driver (Rp250.000/hari), jasa booking (mulai Rp25.000), tol, dan parkir.',
        en: 'Confirm pricing via WhatsApp. Rental rate excludes driver fee (Rp250,000/day), booking service fee (from Rp25,000), tolls, and parking.',
      },
    },
    seo: {
      title: {
        id: 'Rental Hiace Premio Luxury Malang dengan Driver | Sahabat Holiday',
        en: 'Toyota Hiace Premio Luxury Rental Malang with Driver | Sahabat Holiday',
      },
      description: {
        id: 'Nikmati perjalanan rombongan dengan Toyota Hiace Premio Luxury dari Sahabat Holiday. Tanyakan harga dan ketersediaan untuk perjalanan Malang dan sekitarnya melalui WhatsApp.',
        en: 'Travel with your group in the Toyota Hiace Premio Luxury from Sahabat Holiday. Inquire about pricing and availability for Malang and surrounding routes via WhatsApp.',
      },
      keywords: {
        id: 'Rental Hiace Premio Luxury Malang, Sewa Hiace Premio Luxury Malang, Rental Hiace Malang, Transportasi Rombongan Malang',
        en: 'Hiace Premio Luxury Rental Malang, Executive Van Malang, Group Charter Malang',
      },
    },
  },
  {
    slug: 'alphard',
    orderNumber: '07',
    name: 'Toyota Alphard',
    heroTitlePrimary: 'TOYOTA',
    heroTitleSecondary: 'ALPHARD',
    group: 'mpv',
    status: 'coming_soon',
    categoryLabel: {
      id: 'MPV Mewah Eksekutif',
      en: 'Luxury Premium MPV',
    },
    tagline: {
      id: 'Segera hadir untuk layanan perjalanan VIP dan eksekutif dengan sopir di Malang Kota.',
      en: 'Coming soon for executive and VIP chauffeur-driven travel in Malang Kota.',
    },
    description: {
      id: 'Toyota Alphard akan segera melengkapi lini armada Sahabat Holiday di kategori Luxury Premium MPV untuk layanan sewa mobil dengan sopir di Malang Kota dan Kota Batu. Kendaraan ini sedang dalam tahap persiapan operasional; spesifikasi rinci unit, fasilitas kabin, serta tarif resmi akan diumumkan setelah kendaraan siap melayani pemesanan.',
      en: 'Toyota Alphard will soon join the Sahabat Holiday fleet in the Luxury Premium MPV category for chauffeur-driven travel across Malang Kota and Kota Batu. This vehicle is currently being prepared; verified unit specifications, cabin amenities, and official rates will be published once the vehicle is ready for booking.',
    },
    preparationNotice: {
      id: 'Kendaraan sedang dalam tahap persiapan dan belum tersedia untuk pemesanan saat ini. Spesifikasi unit serta tarif belum ditetapkan dan akan diperbarui setelah unit resmi beroperasi.',
      en: 'This vehicle is currently being prepared and is not yet available for booking. Verified unit specifications and rental rates will be announced once the vehicle enters service.',
    },
    sideImage: '/src/assets/vehicles/alphard-side.webp',
    sideImageWidth: 1280,
    sideImageHeight: 520,
    sideImageAlt: {
      id: 'Toyota Alphard putih mutiara tampak samping – Coming Soon Rental Alphard Malang Sahabat Holiday',
      en: 'Pearl white Toyota Alphard side profile – Coming Soon Malang luxury MPV rental',
    },
    gallery: [
      {
        id: 'al-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/alphard-side.webp',
        imageWidth: 1280,
        imageHeight: 520,
        alt: {
          id: 'Toyota Alphard tampak samping profil eksterior – Segera Hadir di Sahabat Holiday Malang',
          en: 'Toyota Alphard side exterior studio view – Coming soon to Sahabat Holiday Malang',
        },
        caption: {
          id: 'Eksterior Profil Samping',
          en: 'Exterior Side Profile',
        },
      },
      {
        id: 'al-34',
        kind: 'exterior_threequarter',
        imageUrl: '/src/assets/vehicles/alphard-threequarter.webp',
        imageWidth: 1376,
        imageHeight: 768,
        alt: {
          id: 'Toyota Alphard putih mutiara sudut tiga perempat di galeri studio – Rental Alphard Malang',
          en: 'Pearl white Toyota Alphard three-quarter showroom view – Coming Soon Malang rental',
        },
        caption: {
          id: 'Galeri Studio 3/4',
          en: 'Studio 3/4 Gallery',
        },
      },
    ],
    specsVerified: false,
    specs: {
      passengers: 'TBA',
      passengersMax: null,
      transmission: { id: 'Menunggu verifikasi unit', en: 'Pending unit verification' },
      airConditioning: { id: 'Menunggu verifikasi unit', en: 'Pending unit verification' },
      luggage: { id: 'Menunggu verifikasi unit', en: 'Pending unit verification' },
      year: 'TBA',
      fuelType: { id: 'Menunggu verifikasi unit', en: 'Pending unit verification' },
      driverIncluded: true,
    },
    facilities: {
      id: [
        'Direncanakan untuk layanan wajib dengan sopir profesional (tanpa lepas kunci).',
        'Rincian fasilitas kabin unit akan dipublikasikan setelah pemeriksaan dan verifikasi armada selesai.',
      ],
      en: [
        'Planned exclusively for professional chauffeur-driven service (no self-drive).',
        'Detailed cabin amenities will be published once unit inspection and verification are complete.',
      ],
    },
    pricing: {
      priceMode: 'coming_soon',
      dailyRate: 0,
      note: {
        id: 'Harga belum ditetapkan karena unit masih dalam tahap persiapan.',
        en: 'Pricing has not yet been determined while this vehicle is being prepared.',
      },
    },
    seo: {
      title: {
        id: 'Rental Alphard Malang (Segera Hadir) – Sahabat Holiday',
        en: 'Toyota Alphard Rental Malang (Coming Soon) – Sahabat Holiday',
      },
      description: {
        id: 'Informasi Toyota Alphard kategori Luxury Premium MPV yang sedang dipersiapkan oleh Sahabat Holiday untuk layanan dengan sopir di Malang Kota dan Batu.',
        en: 'Preview Toyota Alphard, an upcoming Luxury Premium MPV joining Sahabat Holiday chauffeur-driven fleet in Malang Kota and Batu. Currently in preparation.',
      },
      keywords: {
        id: 'Rental Alphard Malang, Sewa Alphard Malang, Luxury MPV Malang, Sahabat Holiday Malang',
        en: 'Alphard Rental Malang, Luxury MPV Malang, Executive Car Malang Coming Soon',
      },
    },
  },
  {
    slug: 'fortuner',
    orderNumber: '08',
    name: 'Toyota Fortuner',
    heroTitlePrimary: 'TOYOTA',
    heroTitleSecondary: 'FORTUNER',
    group: 'suv',
    status: 'coming_soon',
    categoryLabel: {
      id: 'SUV Premium',
      en: 'Premium SUV',
    },
    tagline: {
      id: 'Segera hadir untuk perjalanan dinas dan eksplorasi premium bersama sopir di Jawa Timur.',
      en: 'Coming soon for executive travel and scenic highland routes with a driver.',
    },
    description: {
      id: 'Toyota Fortuner segera hadir di katalog Sahabat Holiday pada kategori Premium SUV untuk memenuhi kebutuhan rental Fortuner Malang bersama sopir profesional. Unit saat ini masih dalam tahap persiapan operasional, sehingga spesifikasi teknis terverifikasi, fasilitas, serta informasi tarif akan ditampilkan setelah unit resmi siap dipesan.',
      en: 'Toyota Fortuner is preparing to join Sahabat Holiday in the Premium SUV category for chauffeur-driven travel across Malang Kota, Batu, and East Java. The unit is currently being prepared; verified specifications, amenities, and pricing will be released once the vehicle is ready for reservation.',
    },
    preparationNotice: {
      id: 'Kendaraan sedang dalam tahap persiapan dan belum tersedia untuk pemesanan saat ini. Spesifikasi unit serta tarif belum ditetapkan dan akan diperbarui setelah unit resmi beroperasi.',
      en: 'This vehicle is currently being prepared and is not yet available for booking. Verified unit specifications and rental rates will be announced once the vehicle enters service.',
    },
    sideImage: '/src/assets/vehicles/fortuner-side.webp',
    sideImageWidth: 1280,
    sideImageHeight: 520,
    sideImageAlt: {
      id: 'Toyota Fortuner abu-abu gelap tampak samping – Coming Soon Rental Fortuner Malang Sahabat Holiday',
      en: 'Dark charcoal Toyota Fortuner side profile – Coming Soon Malang premium SUV rental',
    },
    gallery: [
      {
        id: 'ft-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/fortuner-side.webp',
        imageWidth: 1280,
        imageHeight: 520,
        alt: {
          id: 'Toyota Fortuner tampak samping profil eksterior – Segera Hadir di Sahabat Holiday Malang',
          en: 'Toyota Fortuner side exterior studio view – Coming soon to Sahabat Holiday Malang',
        },
        caption: {
          id: 'Eksterior Profil Samping',
          en: 'Exterior Side Profile',
        },
      },
      {
        id: 'ft-34',
        kind: 'exterior_threequarter',
        imageUrl: '/src/assets/vehicles/fortuner-threequarter.webp',
        imageWidth: 1376,
        imageHeight: 768,
        alt: {
          id: 'Toyota Fortuner abu-abu gelap sudut tiga perempat di galeri studio – Rental Fortuner Malang',
          en: 'Charcoal Toyota Fortuner three-quarter showroom view – Coming Soon Malang SUV rental',
        },
        caption: {
          id: 'Galeri Studio 3/4',
          en: 'Studio 3/4 Gallery',
        },
      },
    ],
    specsVerified: false,
    specs: {
      passengers: 'TBA',
      passengersMax: null,
      transmission: { id: 'Menunggu verifikasi unit', en: 'Pending unit verification' },
      airConditioning: { id: 'Menunggu verifikasi unit', en: 'Pending unit verification' },
      luggage: { id: 'Menunggu verifikasi unit', en: 'Pending unit verification' },
      year: 'TBA',
      fuelType: { id: 'Menunggu verifikasi unit', en: 'Pending unit verification' },
      driverIncluded: true,
    },
    facilities: {
      id: [
        'Direncanakan untuk layanan wajib dengan sopir profesional (tanpa lepas kunci).',
        'Rincian fasilitas kabin unit akan dipublikasikan setelah pemeriksaan dan verifikasi armada selesai.',
      ],
      en: [
        'Planned exclusively for professional chauffeur-driven service (no self-drive).',
        'Detailed cabin amenities will be published once unit inspection and verification are complete.',
      ],
    },
    pricing: {
      priceMode: 'coming_soon',
      dailyRate: 0,
      note: {
        id: 'Harga belum ditetapkan karena unit masih dalam tahap persiapan.',
        en: 'Pricing has not yet been determined while this vehicle is being prepared.',
      },
    },
    seo: {
      title: {
        id: 'Rental Fortuner Malang (Segera Hadir) – Sahabat Holiday',
        en: 'Toyota Fortuner Rental Malang (Coming Soon) – Sahabat Holiday',
      },
      description: {
        id: 'Informasi Toyota Fortuner kategori Premium SUV yang sedang dipersiapkan oleh Sahabat Holiday untuk layanan sewa dengan sopir di Malang Kota dan Batu.',
        en: 'Preview Toyota Fortuner, an upcoming Premium SUV joining Sahabat Holiday chauffeur-driven fleet in Malang Kota and Batu. Currently in preparation.',
      },
      keywords: {
        id: 'Rental Fortuner Malang, Sewa Fortuner Malang, Premium SUV Malang, Sahabat Holiday Malang',
        en: 'Fortuner Rental Malang, Premium SUV Malang, East Java Chauffeur SUV Coming Soon',
      },
    },
  },
  {
    slug: 'honda-brio',
    orderNumber: '09',
    brand: 'Honda',
    name: 'Honda Brio',
    heroTitlePrimary: 'HONDA',
    heroTitleSecondary: 'BRIO',
    group: 'hatchback',
    status: 'coming_soon',
    categoryLabel: {
      id: 'City Car Kompak',
      en: 'Compact City Car',
    },
    tagline: {
      id: 'Segera hadir sebagai pilihan armada praktis untuk perjalanan di area Malang.',
      en: 'Coming soon as a compact addition for convenient travel across Malang.',
    },
    description: {
      id: 'Honda Brio segera hadir sebagai bagian dari rencana pengembangan armada Sahabat Holiday untuk kebutuhan mobilitas di Malang Kota dan sekitarnya. Saat ini unit masih berstatus Coming Soon sehingga belum tersedia untuk pemesanan dan tarif resmi belum ditetapkan. Hubungi WhatsApp kami untuk menanyakan informasi terbaru mengenai armada ini.',
      en: 'Honda Brio is coming soon as part of the Sahabat Holiday fleet expansion for convenient travel across Malang Kota and surrounding areas. This vehicle is currently unavailable for booking and official pricing has not yet been set. Reach out via WhatsApp to ask for the latest fleet information.',
    },
    preparationNotice: {
      id: 'Unit ini berstatus Coming Soon dan belum dapat dipesan. Belum ada jadwal peluncuran maupun tarif resmi yang diumumkan.',
      en: 'This vehicle is currently marked Coming Soon and cannot be booked yet. No launch date or official rate has been announced.',
    },
    sideImage: '/src/assets/vehicles/honda-brio-threequarter.webp',
    sideImageWidth: 1280,
    sideImageHeight: 720,
    sideImageAlt: {
      id: 'Honda Brio silver sudut depan 3/4 di kawasan urban modern Malang – Coming Soon Sahabat Holiday',
      en: 'Silver Honda Brio front three-quarter view on a modern urban boulevard in Malang – Coming Soon',
    },
    photoStyle: 'editorial',
    photoObjectPosition: 'object-[50%_55%]',
    assetStatusNote: {
      id: 'Aset visual referensi sementara untuk katalog Coming Soon; foto unit resmi akan diperbarui saat armada siap beroperasi.',
      en: 'Temporary visual reference asset for the Coming Soon catalog; official unit photos will be published upon launch.',
    },
    gallery: [
      {
        id: 'hb-34',
        kind: 'exterior_threequarter',
        imageUrl: '/src/assets/vehicles/honda-brio-threequarter.webp',
        imageWidth: 1280,
        imageHeight: 720,
        alt: {
          id: 'Honda Brio silver sudut depan 3/4 di kawasan urban modern Malang – Segera Hadir di Sahabat Holiday',
          en: 'Silver Honda Brio front three-quarter view on a modern Malang street – Coming soon to Sahabat Holiday',
        },
        caption: {
          id: 'Eksterior Sudut 3/4',
          en: 'Exterior 3/4 Angle',
        },
      },
      {
        id: 'hb-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/honda-brio-side.webp',
        imageWidth: 1280,
        imageHeight: 720,
        alt: {
          id: 'Honda Brio silver profil samping di jalanan kota modern Malang – Segera Hadir',
          en: 'Silver Honda Brio side profile on a modern urban street in Malang – Coming Soon',
        },
        caption: {
          id: 'Eksterior Profil Samping',
          en: 'Exterior Side Profile',
        },
      },
    ],
    specsVerified: false,
    specs: {
      passengers: 'TBA',
      passengersMax: null,
      transmission: { id: 'Menunggu verifikasi unit', en: 'Pending unit verification' },
      airConditioning: { id: 'Menunggu verifikasi unit', en: 'Pending unit verification' },
      luggage: { id: 'Menunggu verifikasi unit', en: 'Pending unit verification' },
      year: 'TBA',
      fuelType: { id: 'Menunggu verifikasi unit', en: 'Pending unit verification' },
      driverIncluded: true,
    },
    facilities: {
      id: [
        'Direncanakan untuk layanan wajib dengan sopir profesional (tanpa lepas kunci).',
        'Rincian spesifikasi unit dan fasilitas akan diumumkan setelah kendaraan siap beroperasi.',
      ],
      en: [
        'Planned exclusively for professional chauffeur-driven service (no self-drive).',
        'Verified specifications and features will be announced once the unit enters service.',
      ],
    },
    pricing: {
      priceMode: 'coming_soon',
      dailyRate: 0,
      note: {
        id: 'Harga belum ditetapkan karena unit berstatus Coming Soon.',
        en: 'Pricing is not yet available while this vehicle is Coming Soon.',
      },
    },
    seo: {
      title: {
        id: 'Honda Brio Rental Malang – Segera Hadir | Sahabat Holiday',
        en: 'Honda Brio Rental Malang – Coming Soon | Sahabat Holiday',
      },
      description: {
        id: 'Honda Brio segera hadir sebagai pilihan armada Sahabat Holiday untuk kebutuhan perjalanan di Malang. Hubungi WhatsApp untuk informasi ketersediaan terbaru.',
        en: 'Honda Brio is coming soon to the Sahabat Holiday fleet for travel needs in Malang. Contact WhatsApp for the latest availability updates.',
      },
      keywords: {
        id: 'Honda Brio Rental Malang, Sewa Honda Brio Malang, Armada Coming Soon Sahabat Holiday, Rental Mobil Malang',
        en: 'Honda Brio Rental Malang, Upcoming Fleet Sahabat Holiday, Malang Car Rental',
      },
    },
  },
];

export const DESTINATIONS: DestinationItem[] = [
  {
    id: 'malang-kota',
    number: '01',
    name: { id: 'Malang Kota', en: 'Malang Kota' },
    zone: { id: 'Area Utama', en: 'Primary Zone' },
    distanceNote: { id: 'Stasiun Kota Baru · Pusat Kota · Bandara', en: 'Station · City Center · Airport' },
    feeNote: { id: 'Biaya wilayah Rp 0', en: 'Rp 0 area fee' },
    description: {
      id: 'Layanan antar jemput Stasiun Malang Kota Baru, Bandara Abdulrachman Saleh, hotel, kampus, serta kawasan bisnis tanpa biaya tambahan wilayah.',
      en: 'Door-to-door transfers covering Malang Kota Baru Station, Abdulrachman Saleh Airport, hotels, and business districts with Rp 0 regional surcharge.',
    },
  },
  {
    id: 'kota-batu',
    number: '02',
    name: { id: 'Kota Batu', en: 'Kota Batu' },
    zone: { id: 'Dataran Tinggi', en: 'Highland Resort Zone' },
    distanceNote: { id: '± 20 km dari pusat Malang Kota', en: '± 20 km from Malang center' },
    feeNote: { id: 'Rp 250.000 / sekali jalan', en: 'Rp 250,000 / one-way' },
    description: {
      id: 'Akses menuju villa, hotel pegunungan, dan destinasi wisata populer Batu dengan biaya tambahan jemput atau antar Rp 250.000 per sekali jalan.',
      en: 'Private access to Batu mountain resorts, villas, and scenic attractions with a Rp 250,000 one-way pickup or drop-off fee.',
    },
  },
  {
    id: 'bromo',
    number: '03',
    name: { id: 'Kawasan Gunung Bromo', en: 'Mount Bromo Corridor' },
    zone: { id: 'Wisata Ikonik', en: 'Signature Excursion' },
    distanceNote: { id: '± 2–2,5 jam perjalanan', en: '± 2–2.5 hours drive' },
    feeNote: { id: 'Konfirmasi WhatsApp', en: 'WhatsApp confirmation' },
    description: {
      id: 'Antar jemput menuju titik transfer jeep Bromo melalui jalur Tumpang, Tosari, maupun Cemoro Lawang dengan sopir berpengalaman rute pegunungan.',
      en: 'Private transfers to Bromo jeep staging points via Tumpang, Tosari, or Cemoro Lawang operated by mountain-experienced drivers.',
    },
  },
  {
    id: 'east-java',
    number: '04',
    name: { id: 'Surabaya & Jawa Timur', en: 'Surabaya & East Java' },
    zone: { id: 'Antarkota', en: 'Intercity Transfer' },
    distanceNote: { id: 'Juanda · Malang Selatan · Banyuwangi', en: 'Juanda · South Malang · Banyuwangi' },
    feeNote: { id: 'Konfirmasi WhatsApp', en: 'WhatsApp confirmation' },
    description: {
      id: 'Perjalanan privat antarkota menuju Bandara Juanda Surabaya, pantai Malang Selatan, hingga tur lintas kota di seluruh Jawa Timur.',
      en: 'Direct intercity charters to Surabaya Juanda Airport, South Malang coastlines, and multi-day tours throughout East Java.',
    },
  },
];

export const SERVICE_STANDARDS: ServiceStandardItem[] = [
  {
    id: 'chauffeur-only',
    number: '01',
    title: {
      id: 'Layanan Wajib Dengan Sopir',
      en: 'Exclusively Chauffeur-Driven',
    },
    description: {
      id: 'Seluruh unit aktif dioperasikan oleh sopir profesional Sahabat Holiday tanpa layanan lepas kunci.',
      en: 'Every active vehicle is operated exclusively by a Sahabat Holiday driver with no self-drive option.',
    },
  },
  {
    id: 'transparent-fees',
    number: '02',
    title: {
      id: 'Transparansi Biaya Wilayah',
      en: 'Upfront Regional Fees',
    },
    description: {
      id: 'Komponen biaya Malang Kota Rp 0, Kota Batu Rp 250.000 sekali jalan, dan wilayah luar area dikonfirmasi melalui WhatsApp.',
      en: 'Malang Kota carries Rp 0 area fee, Kota Batu is Rp 250,000 one-way, and outside zones are confirmed via WhatsApp.',
    },
  },
  {
    id: 'upcoming-fleet',
    number: '03',
    title: {
      id: 'Ekspansi Armada Segera Hadir',
      en: 'Upcoming Fleet Additions',
    },
    description: {
      id: 'Toyota Alphard, Toyota Fortuner, dan Honda Brio sedang dipersiapkan untuk melengkapi pilihan armada Sahabat Holiday dan belum menerima pemesanan.',
      en: 'Toyota Alphard, Toyota Fortuner, and Honda Brio are currently being prepared for future service and are not yet open for booking.',
    },
  },
];
