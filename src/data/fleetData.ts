import type {
  DestinationItem,
  FleetVehicle,
  SiteConfig,
  TestimonialRecord,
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
    categoryLabel: {
      id: 'Minibus Eksekutif',
      en: 'Premium Passenger Van',
    },
    tagline: {
      id: 'Kabin semi-bonnet senyap dengan kenyamanan ekstra untuk rombongan premium.',
      en: 'Quiet semi-bonnet cabin crafted for refined group travel across East Java.',
    },
    description: {
      id: 'Toyota Hiace Premio menghadirkan desain semi-bonnet modern dengan peredaman kabin lebih baik, ruang kaki lega, dan suspensi halus. Pilihan ideal bagi tamu perusahaan, keluarga besar, maupun wisata VIP Malang dan Kota Batu bersama sopir profesional.',
      en: 'Toyota Hiace Premio combines a modern semi-bonnet chassis with superior cabin insulation, generous legroom, and smooth ride composure. Ideal for corporate delegations, executive families, and private Malang–Batu tours with a professional driver.',
    },
    sideImage: '/src/assets/vehicles/hiace-premio-side.webp',
    sideImageAlt: {
      id: 'Toyota Hiace Premio silver tampak samping – Rental Hiace Premio Malang Sahabat Holiday',
      en: 'Silver Toyota Hiace Premio side profile – Malang premium van rental with driver',
    },
    gallery: [
      {
        id: 'hp-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/hiace-premio-side.webp',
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
        id: 'Sewa Toyota Hiace Premio di Malang Kota dan Kota Batu lengkap dengan sopir profesional. Kapasitas 12 penumpang, kabin nyaman, pesan via WhatsApp.',
        en: 'Charter a Toyota Hiace Premio in Malang and Batu with a professional driver. Comfortable 12-passenger executive van for corporate and group tours.',
      },
      keywords: {
        id: 'Rental Hiace Premio Malang, Sewa Hiace Premio Malang, Rental Hiace Malang, Minibus Mewah Malang',
        en: 'Hiace Premio Rental Malang, Executive Van Malang, Malang Chauffeur Service, East Java Group Transport',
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
    categoryLabel: {
      id: 'MPV Premium Modern',
      en: 'Modern Premium MPV',
    },
    tagline: {
      id: 'Desain modern, kabin senyap, dan kenyamanan kelas atas untuk perjalanan Malang.',
      en: 'Contemporary refinement and quiet comfort designed for modern private travel.',
    },
    description: {
      id: 'Toyota Innova Zenix menawarkan siluet crossover modern, platform monocoque yang stabil, dan keheningan kabin unggulan. Sangat cocok untuk perjalanan eksekutif, antar jemput bandara, serta liburan keluarga di Malang Kota dan Kota Batu.',
      en: 'Toyota Innova Zenix pairs a sleek crossover silhouette with a refined monocoque chassis and whisper-quiet cabin. Well suited for executive itineraries, airport transfers, and upscale family journeys across Malang and Batu.',
    },
    sideImage: '/src/assets/vehicles/innova-zenix-side.webp',
    sideImageAlt: {
      id: 'Toyota Innova Zenix silver tampak samping – Rental Innova Zenix Malang Sahabat Holiday',
      en: 'Silver Toyota Innova Zenix side profile – Malang modern MPV rental with driver',
    },
    gallery: [
      {
        id: 'iz-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/innova-zenix-side.webp',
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
      dailyRate: 950000,
      note: {
        id: 'Estimasi harga mulai per hari termasuk jasa sopir. Belum termasuk BBM, tol, parkir, serta biaya wilayah Kota Batu bila berlaku.',
        en: 'Starting daily estimate with driver included. Fuel, tolls, parking, and applicable Batu area fees are excluded.',
      },
    },
    seo: {
      title: {
        id: 'Rental Innova Zenix Malang Dengan Sopir – Sahabat Holiday',
        en: 'Toyota Innova Zenix Rental Malang With Driver – Sahabat Holiday',
      },
      description: {
        id: 'Sewa Toyota Innova Zenix di Malang Kota dengan sopir profesional. Estimasi mulai Rp 950.000/hari, kabin modern dan nyaman.',
        en: 'Rent a Toyota Innova Zenix in Malang with a professional driver. Starting estimate from Rp 950,000/day for executive and family travel.',
      },
      keywords: {
        id: 'Rental Innova Zenix Malang, Sewa Innova Zenix Malang, Rental Mobil Premium Malang',
        en: 'Innova Zenix Rental Malang, Premium Car Rental East Java, Malang Airport Transfer',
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
    categoryLabel: {
      id: 'MPV Eksekutif Nyaman',
      en: 'Comfortable Premium MPV',
    },
    tagline: {
      id: 'Ketangguhan sasis ladder-frame dan kenyamanan kabin andalan untuk rute Batu & Bromo.',
      en: 'Proven chassis composure and plush ride comfort built for Batu hills and Bromo routes.',
    },
    description: {
      id: 'Toyota Innova Reborn tetap menjadi standar kenyamanan utama di Malang Raya. Mesin bertenaga, suspensi empuk, serta ruang kabin lapang menjadikannya pilihan terpercaya untuk perjalanan bisnis maupun liburan keluarga.',
      en: 'Toyota Innova Reborn remains a trusted favorite across Greater Malang. Strong torque, supple suspension, and a spacious cabin deliver dependable comfort for business visits and family sightseeing.',
    },
    sideImage: '/src/assets/vehicles/innova-reborn-side.webp',
    sideImageAlt: {
      id: 'Toyota Innova Reborn abu-abu tampak samping – Rental Innova Reborn Malang',
      en: 'Charcoal grey Toyota Innova Reborn side profile – Malang car rental with driver',
    },
    gallery: [
      {
        id: 'ir-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/innova-reborn-side.webp',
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
        'Kabin bersih dan wangi sebelum penjemputan',
        'Termasuk sopir profesional berpengalaman',
      ],
      en: [
        'Supple suspension tuned for Batu highland climbs',
        'Cold digital climate control across every row',
        'Touchscreen audio with Bluetooth connectivity',
        'Spacious middle-row seats with armrests',
        'Freshly detailed cabin before every pickup',
        'Professional local driver included',
      ],
    },
    pricing: {
      priceMode: 'starting_estimate',
      dailyRate: 750000,
      note: {
        id: 'Estimasi harga mulai per hari termasuk jasa sopir. Belum termasuk BBM, tol, parkir, serta biaya wilayah Kota Batu bila berlaku.',
        en: 'Starting daily estimate with driver included. Fuel, tolls, parking, and applicable Batu area fees are excluded.',
      },
    },
    seo: {
      title: {
        id: 'Rental Innova Reborn Malang Dengan Sopir – Sahabat Holiday',
        en: 'Toyota Innova Reborn Rental Malang With Driver – Sahabat Holiday',
      },
      description: {
        id: 'Sewa Toyota Innova Reborn di Malang Kota dengan sopir. Estimasi mulai Rp 750.000/hari untuk wisata Batu, Bromo, dan perjalanan dinas.',
        en: 'Book a Toyota Innova Reborn in Malang with driver. Starting estimate Rp 750,000/day for Batu tours, Bromo trips, and corporate travel.',
      },
      keywords: {
        id: 'Rental Innova Reborn Malang, Sewa Innova Malang, Rental Mobil Malang Dengan Sopir',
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
    categoryLabel: {
      id: 'MPV Keluarga Praktis',
      en: 'Family MPV',
    },
    tagline: {
      id: 'Lincah di dalam kota, nyaman untuk keluarga, dan efisien untuk rute harian.',
      en: 'Agile in city traffic, comfortable for families, and practical for daily charters.',
    },
    description: {
      id: 'Toyota Avanza generasi modern menyajikan kabin fleksibel hingga 7 penumpang dengan AC double blower dan konsumsi bahan bakar efisien. Solusi praktis bagi pasangan, keluarga kecil, dan mobilitas harian di Malang Kota maupun Kota Batu.',
      en: 'The modern Toyota Avanza offers flexible seating for up to 7 passengers, double-blower air conditioning, and practical maneuverability. Ideal for couples, small families, and daily travel around Malang Kota and Batu.',
    },
    sideImage: '/src/assets/vehicles/avanza-side.webp',
    sideImageAlt: {
      id: 'Toyota Avanza putih mutiara tampak samping – Rental Avanza Malang Sahabat Holiday',
      en: 'Pearl white Toyota Avanza side profile – Malang family MPV rental with driver',
    },
    gallery: [
      {
        id: 'av-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/avanza-side.webp',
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
      dailyRate: 550000,
      note: {
        id: 'Estimasi harga mulai per hari termasuk jasa sopir. Belum termasuk BBM, tol, parkir, serta biaya wilayah Kota Batu bila berlaku.',
        en: 'Starting daily estimate with driver included. Fuel, tolls, parking, and applicable Batu area fees are excluded.',
      },
    },
    seo: {
      title: {
        id: 'Rental Avanza Malang Dengan Sopir – Sahabat Holiday',
        en: 'Toyota Avanza Rental Malang With Driver – Sahabat Holiday',
      },
      description: {
        id: 'Sewa Toyota Avanza di Malang Kota dengan sopir profesional. Estimasi mulai Rp 550.000/hari, cocok untuk keluarga dan perjalanan dinas.',
        en: 'Rent a Toyota Avanza in Malang with a professional driver. Starting estimate Rp 550,000/day for family sightseeing and city transfers.',
      },
      keywords: {
        id: 'Rental Avanza Malang, Sewa Avanza Malang, Rental Mobil Malang Murah Dengan Sopir',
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
    categoryLabel: {
      id: 'Transportasi Rombongan',
      en: 'Group Transportation',
    },
    tagline: {
      id: 'Kapasitas lega hingga 14 penumpang dengan kabin tinggi untuk wisata bersama.',
      en: 'High-roof capacity for up to 14 passengers built for cohesive group travel.',
    },
    description: {
      id: 'Toyota Hiace Commuter adalah armada favorit untuk rombongan wisata keluarga, study tour, gathering kantor, dan perjalanan ziarah di Malang Raya maupun Jawa Timur. Kabin tinggi serta AC merata membuat perjalanan grup tetap nyaman sepanjang hari.',
      en: 'Toyota Hiace Commuter is the dependable workhorse for family reunions, school trips, corporate retreats, and East Java excursions. A high-roof interior and full-cabin air conditioning keep larger groups comfortable all day.',
    },
    sideImage: '/src/assets/vehicles/hiace-commuter-side.webp',
    sideImageAlt: {
      id: 'Toyota Hiace Commuter putih tampak samping – Rental Hiace Malang Sahabat Holiday',
      en: 'White Toyota Hiace Commuter side profile – Malang group van rental with driver',
    },
    gallery: [
      {
        id: 'hc-side',
        kind: 'exterior_side',
        imageUrl: '/src/assets/vehicles/hiace-commuter-side.webp',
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
        'Audio kabin & mikrofon wisata (sesuai unit)',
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
        id: 'Sewa Toyota Hiace Commuter kapasitas 14 penumpang di Malang Kota & Batu lengkap dengan sopir profesional. Pesan cepat via WhatsApp.',
        en: 'Charter a 14-passenger Toyota Hiace Commuter in Malang and Batu with a professional driver. Ideal for group tours and retreats.',
      },
      keywords: {
        id: 'Rental Hiace Commuter Malang, Sewa Hiace Malang, Sewa Mobil Rombongan Malang',
        en: 'Hiace Commuter Rental Malang, Group Van Rental Malang, East Java Minibus Charter',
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

export const TESTIMONIALS: TestimonialRecord[] = [
  {
    id: 't1',
    customerName: 'Rizky Pratama',
    role: {
      id: 'Kunjungan Kerja · Surabaya',
      en: 'Corporate Travel · Surabaya',
    },
    vehicleUsed: 'Toyota Innova Reborn',
    quote: {
      id: 'Penjemputan di Stasiun Malang Kota Baru tepat waktu, unit Innova Reborn bersih dan nyaman. Sopir hafal jalur alternatif menuju Batu tanpa macet.',
      en: 'Punctual pickup at Malang Kota Baru Station with a spotless Innova Reborn. Our driver navigated alternate routes up to Batu effortlessly.',
    },
  },
  {
    id: 't2',
    customerName: 'Nadia Kusuma',
    role: {
      id: 'Wisata Keluarga · Jakarta',
      en: 'Family Holiday · Jakarta',
    },
    vehicleUsed: 'Toyota Hiace Premio',
    quote: {
      id: 'Kabin Hiace Premio sangat senyap untuk perjalanan tiga hari bersama orang tua dan anak-anak. Koordinasi via WhatsApp jelas dari awal hingga selesai.',
      en: 'The Hiace Premio cabin was remarkably quiet throughout our three-day family trip. Coordination over WhatsApp remained clear from pickup to return.',
    },
  },
  {
    id: 't3',
    customerName: 'Hendra Wijaya',
    role: {
      id: 'Koordinator Acara · Semarang',
      en: 'Event Coordinator · Semarang',
    },
    vehicleUsed: 'Toyota Hiace Commuter',
    quote: {
      id: 'Kami memesan Hiace Commuter untuk rombongan kantor. Rincian biaya wilayah Batu transparan sejak awal dan sopir sangat sigap mengikuti jadwal acara.',
      en: 'We chartered the Hiace Commuter for our office retreat. Regional fees for Batu were stated upfront and the driver stayed right on schedule.',
    },
  },
];
