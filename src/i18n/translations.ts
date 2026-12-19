import type { Locale } from '../types/rental';

export interface TranslationDictionary {
  meta: {
    homeTitle: string;
    homeDescription: string;
    homeKeywords: string;
    fleetTitle: string;
    fleetDescription: string;
    fleetKeywords: string;
  };
  nav: {
    home: string;
    fleet: string;
    services: string;
    about: string;
    contact: string;
    whatsappBooking: string;
    openMenu: string;
    closeMenu: string;
    languageLabel: string;
  };
  hero: {
    filterAll: string;
    filterMpv: string;
    filterVan: string;
    quickSpecs: string;
    quickFleet: string;
    quickBook: string;
    exploreFleet: string;
    bookWhatsapp: string;
    prevSlide: string;
    nextSlide: string;
    specPassengers: string;
    specLuggage: string;
    specTransmission: string;
    callMeRate: string;
    startingFrom: string;
    perDay: string;
    locationLabel: string;
    driverOnlyBanner: string;
    thumbnailLabel: string;
  };
  fleet: {
    kicker: string;
    title: string;
    subtitle: string;
    filterAll: string;
    filterMpv: string;
    filterVan: string;
    viewDetails: string;
    bookNow: string;
    passengersUnit: string;
    driverIncluded: string;
    callMe: string;
    startingFrom: string;
    perDay: string;
    detailBreadcrumbHome: string;
    detailBreadcrumbFleet: string;
    backToFleet: string;
    galleryLabel: string;
    galleryExteriorSide: string;
    galleryExteriorAngle: string;
    galleryCabinLayout: string;
    specificationsTitle: string;
    specPassengerCap: string;
    specTransmission: string;
    specAirCon: string;
    specLuggage: string;
    specServiceMode: string;
    specServiceModeValue: string;
    specYear: string;
    specFuel: string;
    facilitiesTitle: string;
    pricingTitle: string;
    pricingDisclaimer: string;
    cabinTitle: string;
    cabinSubtitle: string;
    cabinDriverSeat: string;
    cabinPassengerSeat: string;
    cabinLuggageZone: string;
    bookVehicleCta: string;
    otherFleetTitle: string;
  };
  driverSection: {
    kicker: string;
    title: string;
    statement: string;
    noSelfDriveTitle: string;
    noSelfDriveDesc: string;
    servicesTitle: string;
    services: Array<{
      index: string;
      title: string;
      description: string;
    }>;
  };
  about: {
    kicker: string;
    title: string;
    subtitle: string;
    reasons: Array<{
      index: string;
      title: string;
      description: string;
    }>;
  };
  destinations: {
    kicker: string;
    title: string;
    subtitle: string;
  };
  testimonials: {
    kicker: string;
    title: string;
    subtitle: string;
  };
  booking: {
    kicker: string;
    title: string;
    subtitle: string;
    driverNotice: string;
    sectionCustomer: string;
    sectionTrip: string;
    sectionPickup: string;
    sectionDropoff: string;
    sectionNotes: string;
    fieldName: string;
    placeholderName: string;
    fieldWhatsapp: string;
    placeholderWhatsapp: string;
    fieldVehicle: string;
    fieldDate: string;
    fieldTime: string;
    fieldDuration: string;
    durationDaysUnit: string;
    fieldPassengers: string;
    fieldDestination: string;
    placeholderDestination: string;
    fieldPickupArea: string;
    fieldPickupAddress: string;
    placeholderPickupAddress: string;
    fieldPickupGps: string;
    fieldPickupPhoto: string;
    fieldDropoffArea: string;
    fieldDropoffAddress: string;
    placeholderDropoffAddress: string;
    fieldDropoffGps: string;
    fieldDropoffPhoto: string;
    fieldNotes: string;
    placeholderNotes: string;
    areaMalangKota: string;
    areaKotaBatu: string;
    areaOutside: string;
    pickOnMap: string;
    useMyLocation: string;
    openGoogleMaps: string;
    choosePhoto: string;
    removePhoto: string;
    photoHelper: string;
    photoSelectedPrefix: string;
    summaryTitle: string;
    summaryVehicle: string;
    summaryBaseRate: string;
    summaryPickupFee: string;
    summaryDropoffFee: string;
    summaryTotal: string;
    summaryOutsideNotice: string;
    summaryFinalConfirm: string;
    submitWhatsapp: string;
    resetForm: string;
    validationName: string;
    validationPhone: string;
    validationDate: string;
    validationDestination: string;
    validationPickupAddress: string;
    validationDropoffAddress: string;
    resultTitle: string;
    resultOpenWhatsapp: string;
    resultCopyMessage: string;
    resultCopied: string;
    resultAttachmentTitle: string;
    resultAttachmentWarning: string;
    resultSelectedPhotos: string;
    resultNoPhotos: string;
    mapModalTitlePickup: string;
    mapModalTitleDropoff: string;
    mapSearchPlaceholder: string;
    mapSearchButton: string;
    mapSearching: string;
    mapSearchEmpty: string;
    mapHelper: string;
    mapConfirm: string;
    mapClose: string;
    mapCoordinatesLabel: string;
  };
  contact: {
    kicker: string;
    title: string;
    subtitle: string;
    labelWhatsapp: string;
    labelDomain: string;
    labelLocation: string;
    labelHours: string;
    hoursValue: string;
    chatWhatsapp: string;
    termsTitle: string;
    termsItems: string[];
  };
  footer: {
    tagline: string;
    colNavigation: string;
    colFleet: string;
    colLanguage: string;
    driverSummary: string;
    copyright: string;
    backToTop: string;
    stickyWhatsapp: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationDictionary> = {
  id: {
    meta: {
      homeTitle: 'Sahabat Holiday – Rental Mobil Malang Dengan Sopir Profesional',
      homeDescription:
        'Rental mobil Malang Kota dan Batu dengan sopir profesional. Armada Toyota Hiace Premio, Innova Zenix, Innova Reborn, Avanza, dan Hiace Commuter. Pesan via WhatsApp.',
      homeKeywords:
        'Rental Mobil Malang, Sewa Mobil Malang, Rental Mobil Malang Dengan Sopir, Rental Hiace Malang, Rental Hiace Premio Malang, Rental Innova Reborn Malang, Rental Innova Zenix Malang, Rental Avanza Malang, Rental Mobil Batu',
      fleetTitle: 'Armada Kami – Sahabat Holiday Rental Mobil Malang',
      fleetDescription:
        'Pilih armada premium dengan sopir di Malang Kota dan Kota Batu: Toyota Hiace Premio, Avanza, Innova Reborn, Innova Zenix, dan Hiace Commuter.',
      fleetKeywords:
        'Rental Hiace Premio Malang, Rental Innova Zenix Malang, Rental Innova Reborn Malang, Rental Avanza Malang, Rental Hiace Commuter Malang',
    },
    nav: {
      home: 'Beranda',
      fleet: 'Armada',
      services: 'Layanan',
      about: 'Tentang Kami',
      contact: 'Kontak',
      whatsappBooking: 'Pesan WhatsApp',
      openMenu: 'Buka menu navigasi',
      closeMenu: 'Tutup menu navigasi',
      languageLabel: 'Pilih bahasa',
    },
    hero: {
      filterAll: 'Semua',
      filterMpv: 'MPV',
      filterVan: 'Minibus',
      quickSpecs: 'Spesifikasi Teknis',
      quickFleet: 'Jelajahi Armada',
      quickBook: 'Pesan WhatsApp',
      exploreFleet: 'Jelajahi Armada',
      bookWhatsapp: 'Pesan via WhatsApp',
      prevSlide: 'Kendaraan sebelumnya',
      nextSlide: 'Kendaraan berikutnya',
      specPassengers: 'Kapasitas Penumpang',
      specLuggage: 'Kapasitas Bagasi',
      specTransmission: 'Transmisi',
      callMeRate: 'Hubungi Kami',
      startingFrom: 'Mulai',
      perDay: '/ hari',
      locationLabel: 'Malang Kota · Jawa Timur',
      driverOnlyBanner:
        'Seluruh armada Sahabat Holiday tersedia dengan layanan sopir profesional. Tidak tersedia layanan lepas kunci.',
      thumbnailLabel: 'Pilih model kendaraan',
    },
    fleet: {
      kicker: 'Katalog Armada',
      title: 'Lima Kendaraan Pilihan Dengan Sopir',
      subtitle:
        'Setiap unit dirawat secara berkala dan hanya disewakan bersama sopir profesional berpengalaman di rute Malang Kota, Kota Batu, dan Jawa Timur.',
      filterAll: 'Semua Armada',
      filterMpv: 'MPV Keluarga & Eksekutif',
      filterVan: 'Minibus Rombongan',
      viewDetails: 'Lihat Detail',
      bookNow: 'Pesan WhatsApp',
      passengersUnit: 'Penumpang',
      driverIncluded: 'Termasuk Sopir',
      callMe: 'Hubungi Kami',
      startingFrom: 'Mulai',
      perDay: '/ hari',
      detailBreadcrumbHome: 'Beranda',
      detailBreadcrumbFleet: 'Armada',
      backToFleet: 'Kembali ke Daftar Armada',
      galleryLabel: 'Galeri Kendaraan',
      galleryExteriorSide: 'Profil Samping Studio',
      galleryExteriorAngle: 'Sudut Eksterior 3/4',
      galleryCabinLayout: 'Tata Letak Kabin',
      specificationsTitle: 'Spesifikasi Lengkap',
      specPassengerCap: 'Kapasitas Penumpang',
      specTransmission: 'Transmisi',
      specAirCon: 'Pendingin Udara',
      specLuggage: 'Kapasitas Bagasi',
      specServiceMode: 'Skema Layanan',
      specServiceModeValue: 'Wajib Dengan Sopir (Tanpa Lepas Kunci)',
      specYear: 'Tahun Model',
      specFuel: 'Bahan Bakar',
      facilitiesTitle: 'Fasilitas Kabin',
      pricingTitle: 'Informasi Tarif',
      pricingDisclaimer:
        'Tarif final dan ketersediaan armada wajib dikonfirmasi melalui WhatsApp sesuai rute, durasi, serta jadwal perjalanan.',
      cabinTitle: 'Konfigurasi Tempat Duduk & Ruang Bagasi',
      cabinSubtitle:
        'Skema kabin ilustratif untuk membantu merencanakan kenyamanan rombongan dan penempatan barang bawaan.',
      cabinDriverSeat: 'Sopir',
      cabinPassengerSeat: 'Penumpang',
      cabinLuggageZone: 'Area Bagasi Belakang',
      bookVehicleCta: 'Pesan Unit Ini via WhatsApp',
      otherFleetTitle: 'Armada Lainnya',
    },
    driverSection: {
      kicker: 'Standar Layanan',
      title: 'Khusus Layanan Dengan Sopir Profesional',
      statement:
        'Seluruh armada Sahabat Holiday tersedia dengan layanan sopir profesional. Tidak tersedia layanan lepas kunci.',
      noSelfDriveTitle: 'Tanpa Lepas Kunci',
      noSelfDriveDesc:
        'Kami tidak menyediakan sewa lepas kunci atau tanpa sopir guna menjaga standar keselamatan, kenyamanan, dan kualitas perawatan setiap unit.',
      servicesTitle: 'Cakupan Layanan Perjalanan',
      services: [
        {
          index: '01',
          title: 'Antar Jemput Bandara & Stasiun',
          description:
            'Penjemputan tepat waktu di Bandara Abdulrachman Saleh dan Stasiun Malang Kota Baru menuju hotel atau alamat tujuan.',
        },
        {
          index: '02',
          title: 'Wisata Malang Raya & Kota Batu',
          description:
            'Perjalanan wisata keluarga maupun rombongan dengan rute fleksibel ke Kota Batu, Gunung Bromo, dan pesisir Malang Selatan.',
        },
        {
          index: '03',
          title: 'Perjalanan Dinas & Korporasi',
          description:
            'Unit eksekutif seperti Innova Zenix, Innova Reborn, dan Hiace Premio untuk tamu perusahaan, kunjungan kerja, dan konferensi.',
        },
        {
          index: '04',
          title: 'Perjalanan Rombongan & Luar Kota',
          description:
            'Armada Hiace Premio dan Hiace Commuter untuk acara keluarga, gathering, ziarah, serta perjalanan antarkota di Jawa Timur.',
        },
      ],
    },
    about: {
      kicker: 'Tentang Sahabat Holiday',
      title: 'Presisi Otomotif Dalam Setiap Perjalanan',
      subtitle:
        'Berbasis di Malang Kota, Sahabat Holiday menghadirkan pengalaman sewa mobil yang tertata, bersih, transparan, dan didukung pengemudi lokal berpengalaman.',
      reasons: [
        {
          index: '01',
          title: 'Unit Terawat & Bersih',
          description:
            'Setiap kendaraan melewati pemeriksaan kebersihan kabin, pendingin udara, rem, dan ban sebelum jadwal penjemputan dimulai.',
        },
        {
          index: '02',
          title: 'Sopir Berpengalaman Rute Jatim',
          description:
            'Pengemudi ramah yang menguasai jalur alternatif Malang Kota, tanjakan Kota Batu, hingga rute wisata pegunungan.',
        },
        {
          index: '03',
          title: 'Transparansi Biaya Wilayah',
          description:
            'Komponen biaya penjemputan dan pengantaran Malang Kota serta Kota Batu dihitung terbuka sebelum pemesanan dikirim.',
        },
        {
          index: '04',
          title: 'Pemesanan Langsung via WhatsApp',
          description:
            'Tanpa registrasi rumit atau dashboard akun. Koordinasi unit, jadwal, titik peta, dan harga final langsung bersama tim resmi.',
        },
      ],
    },
    destinations: {
      kicker: 'Rute & Destinasi',
      title: 'Jangkauan Malang Kota & Kota Batu',
      subtitle:
        'Melayani mobilitas dalam kota, dataran tinggi Batu, hingga perjalanan wisata populer di Jawa Timur dengan perhitungan biaya wilayah yang jelas.',
    },
    testimonials: {
      kicker: 'Ulasan Pelanggan',
      title: 'Pengalaman Perjalanan Bersama Kami',
      subtitle:
        'Catatan singkat dari keluarga, tamu dinas, dan koordinator rombongan yang menggunakan armada Sahabat Holiday.',
    },
    booking: {
      kicker: 'Formulir Pemesanan',
      title: 'Pesan Kendaraan Langsung via WhatsApp',
      subtitle:
        'Lengkapi detail perjalanan di bawah ini untuk menghitung biaya tambahan wilayah secara otomatis dan menyusun pesan pemesanan ke WhatsApp resmi Sahabat Holiday.',
      driverNotice:
        'Seluruh armada Sahabat Holiday tersedia dengan layanan sopir profesional. Tidak tersedia layanan lepas kunci.',
      sectionCustomer: '01. Data Pelanggan & Kendaraan',
      sectionTrip: '02. Jadwal & Tujuan Perjalanan',
      sectionPickup: '03. Lokasi Penjemputan',
      sectionDropoff: '04. Lokasi Pengantaran',
      sectionNotes: '05. Catatan Tambahan',
      fieldName: 'Nama Lengkap',
      placeholderName: 'Contoh: Budi Santoso',
      fieldWhatsapp: 'Nomor WhatsApp',
      placeholderWhatsapp: 'Contoh: 081234567890',
      fieldVehicle: 'Pilihan Kendaraan',
      fieldDate: 'Tanggal Rental',
      fieldTime: 'Jam Penjemputan',
      fieldDuration: 'Durasi Rental (Hari)',
      durationDaysUnit: 'Hari',
      fieldPassengers: 'Jumlah Penumpang',
      fieldDestination: 'Tujuan Perjalanan',
      placeholderDestination: 'Contoh: Malang Kota, Kota Batu, atau Bromo',
      fieldPickupArea: 'Wilayah Penjemputan',
      fieldPickupAddress: 'Alamat Penjemputan',
      placeholderPickupAddress: 'Nama hotel, stasiun, bandara, atau jalan lengkap',
      fieldPickupGps: 'Titik GPS Penjemputan',
      fieldPickupPhoto: 'Lampiran Foto Lokasi Penjemputan (Opsional)',
      fieldDropoffArea: 'Wilayah Pengantaran',
      fieldDropoffAddress: 'Alamat Pengantaran',
      placeholderDropoffAddress: 'Nama hotel, stasiun, bandara, atau jalan lengkap',
      fieldDropoffGps: 'Titik GPS Pengantaran',
      fieldDropoffPhoto: 'Lampiran Foto Lokasi Pengantaran (Opsional)',
      fieldNotes: 'Catatan Tambahan',
      placeholderNotes: 'Permintaan kursi anak, jadwal penerbangan, titik kumpul, atau kebutuhan khusus lainnya.',
      areaMalangKota: 'Malang Kota (Rp 0 biaya tambahan)',
      areaKotaBatu: 'Kota Batu (+Rp 250.000 sekali jalan)',
      areaOutside: 'Di Luar Cakupan Malang Kota & Batu',
      pickOnMap: 'Pilih di Peta',
      useMyLocation: 'Gunakan GPS Saya',
      openGoogleMaps: 'Buka Google Maps',
      choosePhoto: 'Pilih Foto',
      removePhoto: 'Hapus',
      photoHelper: 'Format JPG, PNG, atau WebP. File tidak terkirim otomatis lewat link WhatsApp.',
      photoSelectedPrefix: 'Foto dipilih:',
      summaryTitle: 'Rincian Estimasi Biaya',
      summaryVehicle: 'Kendaraan',
      summaryBaseRate: 'Estimasi Sewa Kendaraan',
      summaryPickupFee: 'Biaya Jemput Wilayah',
      summaryDropoffFee: 'Biaya Antar Wilayah',
      summaryTotal: 'Total Estimasi',
      summaryOutsideNotice: 'Biaya tambahan di luar area layanan memerlukan konfirmasi melalui WhatsApp.',
      summaryFinalConfirm:
        'Harga sewa final, BBM/tol/parkir, dan ketersediaan armada wajib dikonfirmasi melalui WhatsApp.',
      submitWhatsapp: 'Buat Pesan & Buka WhatsApp',
      resetForm: 'Reset Formulir',
      validationName: 'Mohon masukkan nama lengkap pelanggan.',
      validationPhone: 'Mohon masukkan nomor WhatsApp aktif.',
      validationDate: 'Mohon pilih tanggal rental yang valid (minimal besok).',
      validationDestination: 'Mohon isi tujuan perjalanan.',
      validationPickupAddress: 'Mohon lengkapi alamat penjemputan.',
      validationDropoffAddress: 'Mohon lengkapi alamat pengantaran.',
      resultTitle: 'Ringkasan Pesanan Siap Dikirim ke WhatsApp',
      resultOpenWhatsapp: 'Lanjutkan ke WhatsApp',
      resultCopyMessage: 'Salin Pesan',
      resultCopied: 'Pesan Tersalin',
      resultAttachmentTitle: 'Panduan Penting Lampiran Foto',
      resultAttachmentWarning:
        'Tautan WhatsApp (wa.me) tidak dapat melampirkan file foto secara otomatis. Lampiran Anda belum terkirim sebelum Anda mengirimkannya secara manual di dalam ruang chat WhatsApp setelah tautan dibuka.',
      resultSelectedPhotos: 'Foto yang perlu dilampirkan manual:',
      resultNoPhotos: 'Tidak ada foto yang dipilih. Anda tetap dapat mengirim foto lokasi langsung di chat WhatsApp.',
      mapModalTitlePickup: 'Pilih Titik Penjemputan',
      mapModalTitleDropoff: 'Pilih Titik Pengantaran',
      mapSearchPlaceholder: 'Cari alamat, hotel, atau stasiun di Malang/Batu...',
      mapSearchButton: 'Cari',
      mapSearching: 'Mencari...',
      mapSearchEmpty: 'Alamat tidak ditemukan. Silakan klik langsung pada peta.',
      mapHelper: 'Klik atau geser pin pada peta untuk menentukan koordinat akurat.',
      mapConfirm: 'Gunakan Titik Ini',
      mapClose: 'Tutup Peta',
      mapCoordinatesLabel: 'Koordinat',
    },
    contact: {
      kicker: 'Kontak & Ketentuan',
      title: 'Hubungi Tim Reservasi Sahabat Holiday',
      subtitle:
        'Konsultasikan jadwal perjalanan, ketersediaan unit, serta estimasi tarif terbaik langsung bersama admin kami di Malang Kota.',
      labelWhatsapp: 'WhatsApp Resmi',
      labelDomain: 'Website Resmi',
      labelLocation: 'Lokasi Operasional',
      labelHours: 'Jam Layanan',
      hoursValue: 'Setiap Hari · 24 Jam (Konfirmasi WhatsApp)',
      chatWhatsapp: 'Chat WhatsApp Sekarang',
      termsTitle: 'Syarat & Ketentuan Layanan',
      termsItems: [
        'Seluruh armada Sahabat Holiday tersedia dengan layanan sopir profesional. Tidak tersedia layanan lepas kunci.',
        'Biaya tambahan penjemputan di wilayah Kota Batu sebesar Rp 250.000 per sekali jalan.',
        'Biaya tambahan pengantaran di wilayah Kota Batu sebesar Rp 250.000 per sekali jalan (total Rp 500.000 jika jemput dan antar keduanya di Kota Batu).',
        'Komponen biaya wilayah Malang Kota sebesar Rp 0.',
        'Lokasi penjemputan atau pengantaran di luar Malang Kota dan Kota Batu memerlukan konfirmasi biaya melalui WhatsApp.',
        'Harga akhir, komponen BBM/tol/parkir, dan ketersediaan kendaraan wajib dikonfirmasi melalui WhatsApp.',
      ],
    },
    footer: {
      tagline:
        'Layanan rental mobil dengan sopir profesional di Malang Kota dan Kota Batu, Jawa Timur.',
      colNavigation: 'Navigasi',
      colFleet: 'Armada',
      colLanguage: 'Bahasa',
      driverSummary: 'Wajib Dengan Sopir · Tanpa Lepas Kunci',
      copyright: 'Hak cipta dilindungi.',
      backToTop: 'Kembali ke atas',
      stickyWhatsapp: 'Pesan WhatsApp',
    },
  },
  en: {
    meta: {
      homeTitle: 'Sahabat Holiday – Malang Chauffeur Service & Car Rental',
      homeDescription:
        'Premium car rental in Malang Kota and Batu with professional drivers. Toyota Hiace Premio, Innova Zenix, Innova Reborn, Avanza, and Hiace Commuter. Book via WhatsApp.',
      homeKeywords:
        'Car Rental Malang, Private Car Rental Malang, Malang Chauffeur Service, Premium Car Rental East Java, Malang Airport Transfer, Hiace Premio Malang, Innova Zenix Malang',
      fleetTitle: 'Our Fleet – Sahabat Holiday Malang Car Rental',
      fleetDescription:
        'Explore our driver-operated fleet in Malang and Batu: Toyota Hiace Premio, Avanza, Innova Reborn, Innova Zenix, and Hiace Commuter.',
      fleetKeywords:
        'Toyota Hiace Premio Malang, Toyota Innova Zenix Malang, Toyota Innova Reborn Malang, Toyota Avanza Malang, Toyota Hiace Commuter Malang',
    },
    nav: {
      home: 'Home',
      fleet: 'Our Fleet',
      services: 'Services',
      about: 'About Us',
      contact: 'Contact',
      whatsappBooking: 'WhatsApp Booking',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      languageLabel: 'Select language',
    },
    hero: {
      filterAll: 'All',
      filterMpv: 'MPV',
      filterVan: 'Van',
      quickSpecs: 'Technical Specs',
      quickFleet: 'Explore Fleet',
      quickBook: 'Book via WhatsApp',
      exploreFleet: 'Explore Fleet',
      bookWhatsapp: 'Book via WhatsApp',
      prevSlide: 'Previous vehicle',
      nextSlide: 'Next vehicle',
      specPassengers: 'Passenger Capacity',
      specLuggage: 'Luggage Capacity',
      specTransmission: 'Transmission',
      callMeRate: 'Call Me',
      startingFrom: 'From',
      perDay: '/ day',
      locationLabel: 'Malang Kota · East Java',
      driverOnlyBanner:
        'All Sahabat Holiday vehicles come with professional driver services. Self-drive rentals are not available.',
      thumbnailLabel: 'Select vehicle model',
    },
    fleet: {
      kicker: 'Vehicle Collection',
      title: 'Five Signature Chauffeur-Driven Vehicles',
      subtitle:
        'Every vehicle is regularly inspected and operated strictly with our experienced local drivers across Malang Kota, Batu, and East Java.',
      filterAll: 'All Vehicles',
      filterMpv: 'Executive & Family MPV',
      filterVan: 'Group Passenger Van',
      viewDetails: 'View Details',
      bookNow: 'Book via WhatsApp',
      passengersUnit: 'Passengers',
      driverIncluded: 'Driver Included',
      callMe: 'Call Me',
      startingFrom: 'From',
      perDay: '/ day',
      detailBreadcrumbHome: 'Home',
      detailBreadcrumbFleet: 'Our Fleet',
      backToFleet: 'Back to Our Fleet',
      galleryLabel: 'Vehicle Gallery',
      galleryExteriorSide: 'Studio Side Profile',
      galleryExteriorAngle: 'Exterior 3/4 Angle',
      galleryCabinLayout: 'Cabin Seating Layout',
      specificationsTitle: 'Full Specifications',
      specPassengerCap: 'Passenger Capacity',
      specTransmission: 'Transmission',
      specAirCon: 'Air Conditioning',
      specLuggage: 'Luggage Capacity',
      specServiceMode: 'Service Mode',
      specServiceModeValue: 'Chauffeur-Driven Only (No Self-Drive)',
      specYear: 'Model Year',
      specFuel: 'Fuel Type',
      facilitiesTitle: 'Cabin Amenities',
      pricingTitle: 'Rental Rate Information',
      pricingDisclaimer:
        'All final rental prices and vehicle availability must be confirmed via WhatsApp based on route, duration, and travel dates.',
      cabinTitle: 'Seating Configuration & Luggage Bay',
      cabinSubtitle:
        'Illustrative cabin diagram designed to help plan passenger comfort and luggage placement.',
      cabinDriverSeat: 'Driver',
      cabinPassengerSeat: 'Passenger',
      cabinLuggageZone: 'Rear Luggage Area',
      bookVehicleCta: 'Book This Vehicle via WhatsApp',
      otherFleetTitle: 'Explore Other Vehicles',
    },
    driverSection: {
      kicker: 'Service Standard',
      title: 'Exclusively Professional Driver Services',
      statement:
        'All Sahabat Holiday vehicles come with professional driver services. Self-drive rentals are not available.',
      noSelfDriveTitle: 'No Self-Drive Rentals',
      noSelfDriveDesc:
        'We do not offer keyless, driverless, or self-drive rentals in order to uphold our safety, comfort, and vehicle care standards.',
      servicesTitle: 'Core Mobility Services',
      services: [
        {
          index: '01',
          title: 'Airport & Rail Transfers',
          description:
            'Punctual pickup and drop-off at Abdulrachman Saleh Airport and Malang Kota Baru Station straight to your hotel or destination.',
        },
        {
          index: '02',
          title: 'Malang & Batu Private Tours',
          description:
            'Flexible private itineraries across Malang Kota, Batu highlands, Mount Bromo sunrise routes, and South Malang coastlines.',
        },
        {
          index: '03',
          title: 'Corporate & Executive Travel',
          description:
            'Refined Innova Zenix, Innova Reborn, and Hiace Premio transport tailored for business visits, VIP guests, and conferences.',
        },
        {
          index: '04',
          title: 'Group Charters Across East Java',
          description:
            'Spacious Hiace Premio and Hiace Commuter passenger vans ideal for family gatherings, retreats, and intercity transfers.',
        },
      ],
    },
    about: {
      kicker: 'Why Choose Sahabat Holiday',
      title: 'Disciplined Service For Every Mile',
      subtitle:
        'Headquartered in Malang Kota, Sahabat Holiday delivers punctual, spotless, and transparent private car rental backed by experienced East Java chauffeurs.',
      reasons: [
        {
          index: '01',
          title: 'Meticulously Maintained Fleet',
          description:
            'Every vehicle undergoes cabin cleanliness, climate control, braking, and tire inspections prior to each pickup.',
        },
        {
          index: '02',
          title: 'Experienced Local Chauffeurs',
          description:
            'Courteous drivers fluent in Malang city traffic, Batu highland climbs, and scenic East Java touring routes.',
        },
        {
          index: '03',
          title: 'Transparent Area Surcharges',
          description:
            'Pickup and drop-off charges for Malang Kota and Batu are calculated clearly before you send your WhatsApp booking.',
        },
        {
          index: '04',
          title: 'Direct WhatsApp Reservations',
          description:
            'No account registration or complex portals. Coordinate vehicles, map pins, schedules, and final rates directly with our team.',
        },
      ],
    },
    destinations: {
      kicker: 'Destinations',
      title: 'Malang Kota & Batu Route Coverage',
      subtitle:
        'Serving city transfers, Batu mountain resorts, and East Java excursions with clear regional pickup and drop-off pricing.',
    },
    testimonials: {
      kicker: 'Client Stories',
      title: 'Travelers Who Rode With Us',
      subtitle:
        'Notes from families, corporate guests, and group coordinators who booked with Sahabat Holiday.',
    },
    booking: {
      kicker: 'Reservation Form',
      title: 'Direct WhatsApp Booking',
      subtitle:
        'Complete your itinerary details below to calculate regional surcharges automatically and generate a ready-to-send message to Sahabat Holiday official WhatsApp.',
      driverNotice:
        'All Sahabat Holiday vehicles come with professional driver services. Self-drive rentals are not available.',
      sectionCustomer: '01. Customer & Vehicle Selection',
      sectionTrip: '02. Rental Schedule & Destination',
      sectionPickup: '03. Pickup Location',
      sectionDropoff: '04. Drop-off Location',
      sectionNotes: '05. Additional Notes',
      fieldName: 'Customer Name',
      placeholderName: 'Example: Daniel Carter',
      fieldWhatsapp: 'WhatsApp Number',
      placeholderWhatsapp: 'Example: +6281234567890',
      fieldVehicle: 'Vehicle Selection',
      fieldDate: 'Rental Date',
      fieldTime: 'Pickup Time',
      fieldDuration: 'Rental Duration (Days)',
      durationDaysUnit: 'Days',
      fieldPassengers: 'Passenger Count',
      fieldDestination: 'Travel Destination',
      placeholderDestination: 'Example: Malang Kota, Batu City, or Mount Bromo',
      fieldPickupArea: 'Pickup Area',
      fieldPickupAddress: 'Pickup Address',
      placeholderPickupAddress: 'Hotel name, station, airport, or street address',
      fieldPickupGps: 'Pickup GPS Location',
      fieldPickupPhoto: 'Pickup Location Photo Attachment (Optional)',
      fieldDropoffArea: 'Drop-off Area',
      fieldDropoffAddress: 'Drop-off Address',
      placeholderDropoffAddress: 'Hotel name, station, airport, or street address',
      fieldDropoffGps: 'Drop-off GPS Location',
      fieldDropoffPhoto: 'Drop-off Location Photo Attachment (Optional)',
      fieldNotes: 'Additional Notes',
      placeholderNotes: 'Flight number, child seat requests, meeting instructions, or special needs.',
      areaMalangKota: 'Malang Kota (Rp 0 additional fee)',
      areaKotaBatu: 'Kota Batu (+Rp 250,000 one-way)',
      areaOutside: 'Outside Malang Kota & Batu Service Area',
      pickOnMap: 'Pick on Map',
      useMyLocation: 'Use My GPS',
      openGoogleMaps: 'Open Google Maps',
      choosePhoto: 'Select Photo',
      removePhoto: 'Remove',
      photoHelper: 'JPG, PNG, or WebP. Files are not attached automatically via WhatsApp links.',
      photoSelectedPrefix: 'Selected photo:',
      summaryTitle: 'Price Breakdown',
      summaryVehicle: 'Vehicle',
      summaryBaseRate: 'Estimated Vehicle Rate',
      summaryPickupFee: 'Pickup Area Fee',
      summaryDropoffFee: 'Drop-off Area Fee',
      summaryTotal: 'Estimated Total',
      summaryOutsideNotice: 'Additional charges require WhatsApp confirmation.',
      summaryFinalConfirm:
        'All final rental prices, fuel/tolls/parking, and vehicle availability must be confirmed via WhatsApp.',
      submitWhatsapp: 'Generate & Open WhatsApp',
      resetForm: 'Reset Form',
      validationName: 'Please enter customer name.',
      validationPhone: 'Please enter a valid WhatsApp number.',
      validationDate: 'Please select a valid rental date (tomorrow or later).',
      validationDestination: 'Please enter your travel destination.',
      validationPickupAddress: 'Please enter your pickup address.',
      validationDropoffAddress: 'Please enter your drop-off address.',
      resultTitle: 'Booking Summary Ready for WhatsApp',
      resultOpenWhatsapp: 'Open WhatsApp Chat',
      resultCopyMessage: 'Copy Message',
      resultCopied: 'Message Copied',
      resultAttachmentTitle: 'Important Photo Attachment Notice',
      resultAttachmentWarning:
        'WhatsApp wa.me links cannot automatically attach uploaded files. Your selected photos have not been delivered yet—please attach them manually inside the WhatsApp chat after it opens.',
      resultSelectedPhotos: 'Photos to attach manually:',
      resultNoPhotos: 'No photos selected. You may still share location photos directly in the WhatsApp chat.',
      mapModalTitlePickup: 'Select Pickup Point',
      mapModalTitleDropoff: 'Select Drop-off Point',
      mapSearchPlaceholder: 'Search address, hotel, or station in Malang/Batu...',
      mapSearchButton: 'Search',
      mapSearching: 'Searching...',
      mapSearchEmpty: 'Address not found. Click directly on the map instead.',
      mapHelper: 'Click or drag the marker to pinpoint exact GPS coordinates.',
      mapConfirm: 'Confirm Point',
      mapClose: 'Close Map',
      mapCoordinatesLabel: 'Coordinates',
    },
    contact: {
      kicker: 'Contact & Terms',
      title: 'Speak With Our Malang Reservation Desk',
      subtitle:
        'Confirm vehicle availability, multi-day routes, and final quotes directly with our official WhatsApp team.',
      labelWhatsapp: 'Official WhatsApp',
      labelDomain: 'Official Website',
      labelLocation: 'Operating Base',
      labelHours: 'Operating Hours',
      hoursValue: 'Daily · 24 Hours (WhatsApp Confirmation)',
      chatWhatsapp: 'Chat on WhatsApp',
      termsTitle: 'Terms & Conditions',
      termsItems: [
        'All Sahabat Holiday vehicles come with professional driver services. Self-drive rentals are not available.',
        'Pickup fee in Kota Batu is Rp 250,000 per one-way trip.',
        'Drop-off fee in Kota Batu is Rp 250,000 per one-way trip (Rp 500,000 total when both pickup and drop-off are in Kota Batu).',
        'Malang Kota carries Rp 0 additional fee for this regional component.',
        'Locations outside Malang Kota and Kota Batu: Additional charges require WhatsApp confirmation.',
        'All final rental prices, fuel/tolls/parking, and vehicle availability must be confirmed via WhatsApp.',
      ],
    },
    footer: {
      tagline:
        'Professional chauffeur-driven car rental service based in Malang Kota, East Java, Indonesia.',
      colNavigation: 'Navigation',
      colFleet: 'Our Fleet',
      colLanguage: 'Language',
      driverSummary: 'Chauffeur-Driven Only · No Self-Drive',
      copyright: 'All rights reserved.',
      backToTop: 'Back to top',
      stickyWhatsapp: 'Book WhatsApp',
    },
  },
};
