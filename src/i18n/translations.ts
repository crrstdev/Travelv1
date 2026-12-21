import type { Locale } from '../types/rental';

export interface TranslationDictionary {
  meta: {
    homeTitle: string;
    homeDescription: string;
    homeKeywords: string;
    fleetTitle: string;
    fleetDescription: string;
    fleetKeywords: string;
    pricelistTitle: string;
    pricelistDescription: string;
    pricelistKeywords: string;
    bookingTitle: string;
    bookingDescription: string;
    bookingKeywords: string;
    aboutTitle: string;
    aboutDescription: string;
    aboutKeywords: string;
    contactTitle: string;
    contactDescription: string;
    contactKeywords: string;
  };
  nav: {
    home: string;
    fleet: string;
    pricelist: string;
    booking: string;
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
    filterSuv: string;
    quickSpecs: string;
    quickFleet: string;
    quickBook: string;
    exploreFleet: string;
    bookWhatsapp: string;
    comingSoonBadge: string;
    comingSoonCta: string;
    prevSlide: string;
    nextSlide: string;
    specPassengers: string;
    specLuggage: string;
    specTransmission: string;
    specStatus: string;
    specStatusPending: string;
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
    filterSuv: string;
    viewDetails: string;
    bookNow: string;
    comingSoonBadge: string;
    comingSoonPreparing: string;
    comingSoonDisabledCta: string;
    comingSoonNoPrice: string;
    comingSoonSpecsNote: string;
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
    specStatus: string;
    specStatusAvailable: string;
    specStatusComingSoon: string;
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
  standards: {
    kicker: string;
    title: string;
    subtitle: string;
  };
  booking: {
    kicker: string;
    title: string;
    subtitle: string;
    driverNotice: string;
    comingSoonNote: string;
    section1Service: string;
    section2Vehicle: string;
    section3Schedule: string;
    section4Customer: string;
    serviceDailyTitle: string;
    serviceDailyDesc: string;
    serviceAirportTitle: string;
    serviceAirportDesc: string;
    serviceTourTitle: string;
    serviceTourDesc: string;
    airportDirectionLabel: string;
    airportDirPickup: string;
    airportDirDropoff: string;
    airportDirRoundTrip: string;
    airportSelectLabel: string;
    airportMlg: string;
    airportSub: string;
    airportRateNotice: string;
    fieldFlightNumber: string;
    placeholderFlightNumber: string;
    fieldArrivalDate: string;
    fieldArrivalTime: string;
    fieldReturnDate: string;
    fieldReturnTime: string;
    fieldLuggage: string;
    fieldHotelAddressPickup: string;
    fieldHotelAddressDropoff: string;
    fieldHotelAddressRound: string;
    fieldCityZone: string;
    fieldName: string;
    placeholderName: string;
    fieldWhatsapp: string;
    placeholderWhatsapp: string;
    fieldDate: string;
    fieldTime: string;
    fieldDuration: string;
    durationDaysUnit: string;
    fieldPassengers: string;
    fieldTourDestination: string;
    placeholderTourDestination: string;
    fieldPickupLocation: string;
    fieldDropoffLocation: string;
    fieldAddressLandmark: string;
    placeholderAddressLandmark: string;
    fieldNotes: string;
    placeholderNotes: string;
    areaMalangKota: string;
    areaKotaBatu: string;
    areaAirportMlg: string;
    areaAirportSub: string;
    areaOutside: string;
    optionalExtrasToggle: string;
    optionalExtrasHint: string;
    pickOnMap: string;
    useMyLocation: string;
    clearPin: string;
    choosePhoto: string;
    removePhoto: string;
    photoHelper: string;
    photoSelectedPrefix: string;
    pinSelectedPrefix: string;
    summaryTitle: string;
    summaryService: string;
    summaryVehicle: string;
    summaryBaseRate: string;
    summaryPickupFee: string;
    summaryDropoffFee: string;
    summaryBatuFee: string;
    summaryTotal: string;
    summaryAirportNote: string;
    summaryOutsideNotice: string;
    summaryFinalConfirm: string;
    submitBookNow: string;
    resetForm: string;
    validationName: string;
    validationPhone: string;
    validationDate: string;
    validationReturnDate: string;
    validationAddress: string;
    resultTitle: string;
    resultPendingNotice: string;
    resultOpenWhatsapp: string;
    resultCopyMessage: string;
    resultCopied: string;
    resultPhotoReminder: string;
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
      homeTitle: 'Rental Mobil Malang dengan Driver | Sahabat Holiday',
      homeDescription:
        'Sahabat Holiday menyediakan rental mobil Malang dengan driver untuk perjalanan harian, wisata, perjalanan bisnis, dan antar jemput bandara. Booking mudah melalui WhatsApp.',
      homeKeywords:
        'Rental Mobil Malang, Sewa Mobil Malang, Rental Mobil Malang dengan Driver, Sewa Mobil Malang Harian, Rental Mobil Bandara Malang, Rental Mobil Bandara Juanda ke Malang, Rental Mobil Wisata Malang, Rental Hiace Malang, Sewa Hiace Premio Malang, Rental Innova Zenix Malang, Rental Avanza Malang, Rental Mobil Malang Kota, Transportasi Wisata Malang, Rental Mobil Kota Batu',
      fleetTitle: 'Armada Kami – 9 Pilihan Mobil Rental Malang | Sahabat Holiday',
      fleetDescription:
        'Katalog armada Sahabat Holiday di Malang Kota dan Kota Batu: Avanza, Innova Reborn, Innova Zenix, Hiace Commuter, Hiace Premio, Hiace Premio Luxury, serta Alphard, Fortuner & Honda Brio segera hadir.',
      fleetKeywords:
        'Rental Mobil Malang, Rental Hiace Premio Luxury Malang, Rental Hiace Premio Malang, Rental Innova Zenix Malang, Rental Innova Reborn Malang, Rental Avanza Malang, Rental Hiace Commuter Malang, Rental Alphard Malang, Rental Fortuner Malang, Honda Brio Malang',
      pricelistTitle: 'Pricelist Rental Mobil Malang – Sahabat Holiday',
      pricelistDescription:
        'Daftar harga rental mobil Malang dengan driver Sahabat Holiday: Avanza mulai Rp700.000, Innova Reborn Rp1.100.000, Innova Zenix Rp1.200.000, driver Rp250.000/hari, BBM sesuai rute, jasa booking mulai Rp25.000, serta simulasi estimasi biaya.',
      pricelistKeywords:
        'Pricelist Rental Mobil Malang, Harga Sewa Mobil Malang, Biaya Driver Rental Mobil Malang, Harga Avanza Malang, Harga Innova Reborn Malang, Harga Innova Zenix Malang, Booking Rental Mobil Malang',
      bookingTitle: 'Booking Rental Mobil & Antar Jemput Bandara – Sahabat Holiday Malang',
      bookingDescription:
        'Formulir booking singkat via WhatsApp untuk rental mobil harian, perjalanan wisata, dan antar jemput Bandara Abdul Rachman Saleh Malang & Juanda Surabaya.',
      bookingKeywords:
        'Booking Rental Mobil Malang, Antar Jemput Bandara Abdul Rachman Saleh, Transfer Bandara Juanda Malang, Sewa Mobil WhatsApp Malang',
      aboutTitle: 'Tentang Kami – Sahabat Holiday Rental Mobil Dengan Sopir Malang',
      aboutDescription:
        'Profil layanan, visi misi, standar pengemudi profesional, dan area operasional Sahabat Holiday di Malang Kota dan Kota Batu.',
      aboutKeywords:
        'Tentang Sahabat Holiday, Rental Mobil Dengan Sopir Malang, Layanan Transportasi Malang Kota, Sewa Mobil Kota Batu',
      contactTitle: 'Kontak & Area Layanan – Sahabat Holiday Malang',
      contactDescription:
        'Hubungi Sahabat Holiday melalui WhatsApp 082343717712 untuk informasi ketersediaan armada, layanan Malang Kota, Kota Batu, dan antar jemput bandara.',
      contactKeywords:
        'Kontak Sahabat Holiday, WhatsApp Rental Mobil Malang, Area Layanan Malang Kota, Antar Jemput Bandara Malang',
    },
    nav: {
      home: 'Beranda',
      fleet: 'Armada',
      pricelist: 'Pricelist',
      booking: 'Booking',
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
      filterSuv: 'SUV',
      quickSpecs: 'Spesifikasi Teknis',
      quickFleet: 'Jelajahi Armada',
      quickBook: 'Pesan WhatsApp',
      exploreFleet: 'Jelajahi Armada',
      bookWhatsapp: 'Pesan via WhatsApp',
      comingSoonBadge: 'Coming Soon',
      comingSoonCta: 'Segera Hadir',
      prevSlide: 'Kendaraan sebelumnya',
      nextSlide: 'Kendaraan berikutnya',
      specPassengers: 'Kapasitas Penumpang',
      specLuggage: 'Kapasitas Bagasi',
      specTransmission: 'Transmisi',
      specStatus: 'Status Armada',
      specStatusPending: 'Dipersiapkan',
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
      title: 'Pilihan Armada Dengan Sopir Profesional',
      subtitle:
        'Enam unit aktif siap dipesan melalui WhatsApp dengan driver berpengalaman di Malang Kota dan Kota Batu. Toyota Alphard, Toyota Fortuner, dan Honda Brio berstatus Coming Soon.',
      filterAll: 'Semua Armada',
      filterMpv: 'MPV',
      filterVan: 'Minibus',
      filterSuv: 'SUV',
      viewDetails: 'Lihat Detail',
      bookNow: 'Pesan WhatsApp',
      comingSoonBadge: 'Coming Soon',
      comingSoonPreparing: 'Sedang Dipersiapkan',
      comingSoonDisabledCta: 'Belum Tersedia',
      comingSoonNoPrice: 'Harga belum ditetapkan',
      comingSoonSpecsNote:
        'Kapasitas penumpang, fasilitas rinci, dan tarif resmi akan dipublikasikan setelah kendaraan selesai diverifikasi.',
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
      specStatus: 'Status Unit',
      specStatusAvailable: 'Tersedia (Konfirmasi WhatsApp)',
      specStatusComingSoon: 'Coming Soon — Sedang Dipersiapkan',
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
    standards: {
      kicker: 'Standar Transparansi',
      title: 'Informasi Layanan & Rencana Armada',
      subtitle:
        'Seluruh informasi layanan, kebijakan tanpa lepas kunci, dan status kendaraan diumumkan secara jujur tanpa klaim berlebihan.',
    },
    booking: {
      kicker: 'Booking Cepat',
      title: 'Pesan Kendaraan via WhatsApp',
      subtitle:
        'Cukup 4 langkah singkat untuk menyiapkan pesanan Anda. Tanpa login, tanpa form panjang, dan langsung terhubung ke WhatsApp resmi kami.',
      driverNotice:
        'Semua kendaraan wajib menggunakan sopir profesional. Tidak tersedia layanan lepas kunci.',
      comingSoonNote:
        'Toyota Alphard, Toyota Fortuner, dan Honda Brio berstatus Coming Soon dan belum dapat dipesan.',
      section1Service: '01. Jenis Perjalanan',
      section2Vehicle: '02. Pilih Kendaraan',
      section3Schedule: '03. Jadwal & Lokasi',
      section4Customer: '04. Informasi Pemesan',
      serviceDailyTitle: 'Rental Mobil Harian',
      serviceDailyDesc: 'Mobilitas fleksibel Malang Kota, Batu, & sekitarnya.',
      serviceAirportTitle: 'Antar Jemput Bandara',
      serviceAirportDesc: 'Abdul Rachman Saleh Malang & Juanda Surabaya.',
      serviceTourTitle: 'Perjalanan Wisata',
      serviceTourDesc: 'Kota Batu, Bromo, Pantai Selatan, & wisata Jatim.',
      airportDirectionLabel: 'Arah Layanan Bandara',
      airportDirPickup: 'Penjemputan Bandara',
      airportDirDropoff: 'Antar ke Bandara',
      airportDirRoundTrip: 'Pulang-Pergi (PP)',
      airportSelectLabel: 'Pilih Bandara',
      airportMlg: 'Bandara Abdul Rachman Saleh Malang',
      airportSub: 'Bandara Internasional Juanda Surabaya',
      airportRateNotice: 'Konfirmasi harga melalui WhatsApp',
      fieldFlightNumber: 'Nomor Penerbangan (Opsional)',
      placeholderFlightNumber: 'Contoh: GA 290 / JT 562',
      fieldArrivalDate: 'Tanggal Kedatangan',
      fieldArrivalTime: 'Jam Kedatangan',
      fieldReturnDate: 'Tanggal Kembali',
      fieldReturnTime: 'Jam Jemput Kembali',
      fieldLuggage: 'Jumlah Koper',
      fieldHotelAddressPickup: 'Alamat Hotel / Tujuan',
      fieldHotelAddressDropoff: 'Alamat Hotel / Titik Jemput',
      fieldHotelAddressRound: 'Alamat Hotel / Lokasi di Malang atau Batu',
      fieldCityZone: 'Wilayah Hotel / Alamat',
      fieldName: 'Nama Pelanggan',
      placeholderName: 'Contoh: Budi Santoso',
      fieldWhatsapp: 'Nomor WhatsApp Aktif',
      placeholderWhatsapp: 'Contoh: 081234567890',
      fieldDate: 'Tanggal Berangkat',
      fieldTime: 'Jam Jemput',
      fieldDuration: 'Durasi (Hari)',
      durationDaysUnit: 'Hari',
      fieldPassengers: 'Jumlah Penumpang',
      fieldTourDestination: 'Tujuan Wisata (Opsional)',
      placeholderTourDestination: 'Contoh: Bromo, Jatim Park, atau Pantai Balekambang',
      fieldPickupLocation: 'Lokasi Jemput',
      fieldDropoffLocation: 'Lokasi Antar',
      fieldAddressLandmark: 'Alamat / Patokan',
      placeholderAddressLandmark: 'Nama hotel, stasiun, atau jalan singkat',
      fieldNotes: 'Catatan Tambahan (Opsional)',
      placeholderNotes: 'Kursi anak, permintaan khusus, atau info tambahan lainnya.',
      areaMalangKota: 'Malang Kota (Rp 0)',
      areaKotaBatu: 'Kota Batu (+Rp 250.000)',
      areaAirportMlg: 'Bandara Abdul Rachman Saleh (Konfirmasi WA)',
      areaAirportSub: 'Bandara Juanda Surabaya (Konfirmasi WA)',
      areaOutside: 'Lokasi Lainnya (Konfirmasi WA)',
      optionalExtrasToggle: 'Tambah titik peta atau foto lokasi (Opsional)',
      optionalExtrasHint: 'Tidak wajib diisi. Cukup tulis alamat/patokan di atas.',
      pickOnMap: 'Pilih Titik Peta',
      useMyLocation: 'Gunakan GPS',
      clearPin: 'Hapus Pin',
      choosePhoto: 'Lampirkan Foto',
      removePhoto: 'Hapus',
      photoHelper: 'Opsional. Foto dikirim manual di ruang chat WhatsApp.',
      photoSelectedPrefix: 'Foto dipilih:',
      pinSelectedPrefix: 'Titik peta:',
      summaryTitle: 'Ringkasan Pesanan',
      summaryService: 'Layanan',
      summaryVehicle: 'Kendaraan',
      summaryBaseRate: 'Estimasi Sewa',
      summaryPickupFee: 'Biaya Jemput',
      summaryDropoffFee: 'Biaya Antar',
      summaryBatuFee: 'Biaya Wilayah Batu',
      summaryTotal: 'Estimasi Total',
      summaryAirportNote: 'Tarif antar jemput bandara dikonfirmasi admin melalui WhatsApp.',
      summaryOutsideNotice: 'Tarif luar cakupan dikonfirmasi melalui WhatsApp.',
      summaryFinalConfirm:
        'Pemesanan belum terkonfirmasi sebelum tim Sahabat Holiday membalas chat WhatsApp Anda.',
      submitBookNow: 'BOOK NOW · WHATSAPP',
      resetForm: 'Reset',
      validationName: 'Mohon isi nama pelanggan.',
      validationPhone: 'Mohon isi nomor WhatsApp aktif yang valid.',
      validationDate: 'Mohon pilih tanggal yang valid (minimal besok).',
      validationReturnDate: 'Tanggal kembali harus sama atau setelah tanggal berangkat.',
      validationAddress: 'Mohon isi alamat atau patokan lokasi.',
      resultTitle: 'Pesan WhatsApp Siap Dikirim',
      resultPendingNotice:
        'Pemesanan belum otomatis terkonfirmasi hanya karena WhatsApp terbuka. Silakan kirim pesan dan tunggu konfirmasi ketersediaan serta harga dari admin.',
      resultOpenWhatsapp: 'Buka WhatsApp Sekarang',
      resultCopyMessage: 'Salin Pesan',
      resultCopied: 'Tersalin',
      resultPhotoReminder: 'Pengingat: foto lokasi perlu dilampirkan manual di chat WhatsApp:',
      mapModalTitlePickup: 'Pilih Titik Penjemputan',
      mapModalTitleDropoff: 'Pilih Titik Pengantaran',
      mapSearchPlaceholder: 'Cari alamat, hotel, atau stasiun...',
      mapSearchButton: 'Cari',
      mapSearching: 'Mencari...',
      mapSearchEmpty: 'Lokasi tidak ditemukan. Klik langsung pada peta.',
      mapHelper: 'Klik atau geser pin untuk menyimpan titik peta opsional.',
      mapConfirm: 'Gunakan Titik Ini',
      mapClose: 'Tutup',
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
      homeTitle: 'Malang Car Rental with Driver | Sahabat Holiday',
      homeDescription:
        'Sahabat Holiday provides chauffeur-driven car rental in Malang for daily trips, tours, business travel, and airport transfers. Easy WhatsApp booking.',
      homeKeywords:
        'Malang Car Rental, Car Rental With Driver Malang, Hiace Premio Malang, Hiace Premio Luxury Malang, Innova Zenix Malang, Batu Car Rental, Juanda Malang Airport Transfer',
      fleetTitle: 'Our Fleet – 9 Rental Vehicles in Malang | Sahabat Holiday',
      fleetDescription:
        'Browse our chauffeur-driven fleet in Malang and Batu: Avanza, Innova Reborn, Innova Zenix, Hiace Commuter, Hiace Premio, Hiace Premio Luxury, plus upcoming Alphard, Fortuner & Honda Brio.',
      fleetKeywords:
        'Toyota Hiace Premio Luxury Malang, Toyota Hiace Premio Malang, Toyota Innova Zenix Malang, Toyota Innova Reborn Malang, Toyota Avanza Malang, Toyota Hiace Commuter Malang, Toyota Alphard Malang, Toyota Fortuner Malang, Honda Brio Malang',
      pricelistTitle: 'Malang Car Rental Pricelist – Sahabat Holiday',
      pricelistDescription:
        'Sahabat Holiday Malang car rental pricelist with driver: Avanza from Rp700,000, Innova Reborn Rp1,100,000, Innova Zenix Rp1,200,000, driver fee Rp250,000/day, route-based fuel (BBM), booking fee from Rp25,000, and cost estimator.',
      pricelistKeywords:
        'Malang Car Rental Pricelist, Malang Chauffeur Service Rates, Avanza Innova Zenix Malang Price, Malang Booking Policy',
      bookingTitle: 'Book Car Rental & Airport Transfer – Sahabat Holiday Malang',
      bookingDescription:
        'Quick WhatsApp booking for daily car rental, private tours, and airport transfers for Abdul Rachman Saleh Malang and Juanda Surabaya.',
      bookingKeywords:
        'Book Car Rental Malang, Abdul Rachman Saleh Airport Transfer, Juanda Airport Transfer Malang, WhatsApp Car Booking Malang',
      aboutTitle: 'About Us – Sahabat Holiday Malang Chauffeur Service',
      aboutDescription:
        'Service profile, vision and mission, professional chauffeur standards, and Malang Kota & Batu operating coverage of Sahabat Holiday.',
      aboutKeywords:
        'About Sahabat Holiday, Chauffeur Service Malang, Private Car Rental East Java, Malang Driver Service',
      contactTitle: 'Contact & Service Area – Sahabat Holiday Malang',
      contactDescription:
        'Reach Sahabat Holiday via WhatsApp at 082343717712 for vehicle inquiries across Malang Kota, Kota Batu, and airport transfers.',
      contactKeywords:
        'Contact Sahabat Holiday, WhatsApp Car Rental Malang, Malang Service Area, Airport Transfer Inquiry',
    },
    nav: {
      home: 'Home',
      fleet: 'Fleet',
      pricelist: 'Pricelist',
      booking: 'Booking',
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
      filterSuv: 'SUV',
      quickSpecs: 'Technical Specs',
      quickFleet: 'Explore Fleet',
      quickBook: 'Book via WhatsApp',
      exploreFleet: 'Explore Fleet',
      bookWhatsapp: 'Book via WhatsApp',
      comingSoonBadge: 'Coming Soon',
      comingSoonCta: 'Coming Soon',
      prevSlide: 'Previous vehicle',
      nextSlide: 'Next vehicle',
      specPassengers: 'Passenger Capacity',
      specLuggage: 'Luggage Capacity',
      specTransmission: 'Transmission',
      specStatus: 'Fleet Status',
      specStatusPending: 'In Preparation',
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
      title: 'Chauffeur-Driven Fleet Catalog',
      subtitle:
        'Six active vehicles are open for WhatsApp booking with professional local drivers across Malang Kota and Batu. Toyota Alphard, Toyota Fortuner, and Honda Brio are Coming Soon.',
      filterAll: 'All Vehicles',
      filterMpv: 'MPV',
      filterVan: 'Van',
      filterSuv: 'SUV',
      viewDetails: 'View Details',
      bookNow: 'Book via WhatsApp',
      comingSoonBadge: 'Coming Soon',
      comingSoonPreparing: 'Currently Preparing',
      comingSoonDisabledCta: 'Not Yet Available',
      comingSoonNoPrice: 'Price not yet announced',
      comingSoonSpecsNote:
        'Passenger capacity, detailed cabin amenities, and official rental rates will be published once unit verification is complete.',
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
      specStatus: 'Availability Status',
      specStatusAvailable: 'Available (WhatsApp Confirmation)',
      specStatusComingSoon: 'Coming Soon — In Preparation',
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
    standards: {
      kicker: 'Service Standards',
      title: 'Transparent Operations & Upcoming Fleet',
      subtitle:
        'Service policies, chauffeur-only terms, and vehicle launch statuses presented clearly without inflated claims.',
    },
    booking: {
      kicker: 'Quick Booking',
      title: 'Book via WhatsApp',
      subtitle:
        'Complete 4 simple steps to prepare your booking request. No account, no clutter—straight to our official WhatsApp.',
      driverNotice:
        'All vehicles include a professional driver. Self-drive rentals are not available.',
      comingSoonNote:
        'Toyota Alphard, Toyota Fortuner, and Honda Brio are currently Coming Soon and not yet open for booking.',
      section1Service: '01. Trip Type',
      section2Vehicle: '02. Select Vehicle',
      section3Schedule: '03. Schedule & Location',
      section4Customer: '04. Your Details',
      serviceDailyTitle: 'Daily Car Rental',
      serviceDailyDesc: 'Flexible trips across Malang Kota, Batu, & nearby.',
      serviceAirportTitle: 'Airport Transfer',
      serviceAirportDesc: 'Abdul Rachman Saleh Malang & Juanda Surabaya.',
      serviceTourTitle: 'Private Tour',
      serviceTourDesc: 'Batu City, Mount Bromo, beaches, & East Java.',
      airportDirectionLabel: 'Transfer Direction',
      airportDirPickup: 'Airport Pickup',
      airportDirDropoff: 'Drop-off to Airport',
      airportDirRoundTrip: 'Round-Trip',
      airportSelectLabel: 'Select Airport',
      airportMlg: 'Abdul Rachman Saleh Airport Malang',
      airportSub: 'Juanda International Airport Surabaya',
      airportRateNotice: 'Confirm price via WhatsApp',
      fieldFlightNumber: 'Flight Number (Optional)',
      placeholderFlightNumber: 'Example: GA 290 / JT 562',
      fieldArrivalDate: 'Arrival Date',
      fieldArrivalTime: 'Arrival Time',
      fieldReturnDate: 'Return Date',
      fieldReturnTime: 'Return Pickup Time',
      fieldLuggage: 'Luggage Count',
      fieldHotelAddressPickup: 'Hotel / Destination Address',
      fieldHotelAddressDropoff: 'Hotel / Pickup Address',
      fieldHotelAddressRound: 'Hotel / Address in Malang or Batu',
      fieldCityZone: 'Hotel / Address Zone',
      fieldName: 'Customer Name',
      placeholderName: 'Example: Daniel Carter',
      fieldWhatsapp: 'Active WhatsApp Number',
      placeholderWhatsapp: 'Example: +6281234567890',
      fieldDate: 'Pickup Date',
      fieldTime: 'Pickup Time',
      fieldDuration: 'Duration (Days)',
      durationDaysUnit: 'Days',
      fieldPassengers: 'Passengers',
      fieldTourDestination: 'Tour Destination (Optional)',
      placeholderTourDestination: 'Example: Mount Bromo, Batu City, or South Beaches',
      fieldPickupLocation: 'Pickup Location',
      fieldDropoffLocation: 'Drop-off Location',
      fieldAddressLandmark: 'Address / Landmark',
      placeholderAddressLandmark: 'Hotel name, station, or street landmark',
      fieldNotes: 'Additional Notes (Optional)',
      placeholderNotes: 'Child seat, special requests, or extra details.',
      areaMalangKota: 'Malang Kota (Rp 0)',
      areaKotaBatu: 'Kota Batu (+Rp 250,000)',
      areaAirportMlg: 'Abdul Rachman Saleh Airport (Confirm via WA)',
      areaAirportSub: 'Juanda Airport Surabaya (Confirm via WA)',
      areaOutside: 'Other Location (Confirm via WA)',
      optionalExtrasToggle: 'Add map pin or location photo (Optional)',
      optionalExtrasHint: 'Not required. Typing your address/landmark above is enough.',
      pickOnMap: 'Pick on Map',
      useMyLocation: 'Use GPS',
      clearPin: 'Clear Pin',
      choosePhoto: 'Attach Photo',
      removePhoto: 'Remove',
      photoHelper: 'Optional. Photos must be sent manually inside WhatsApp chat.',
      photoSelectedPrefix: 'Selected photo:',
      pinSelectedPrefix: 'Map pin:',
      summaryTitle: 'Booking Summary',
      summaryService: 'Service',
      summaryVehicle: 'Vehicle',
      summaryBaseRate: 'Estimated Rate',
      summaryPickupFee: 'Pickup Fee',
      summaryDropoffFee: 'Drop-off Fee',
      summaryBatuFee: 'Kota Batu Area Fee',
      summaryTotal: 'Estimated Total',
      summaryAirportNote: 'Airport transfer rates are confirmed via WhatsApp.',
      summaryOutsideNotice: 'Outside area rates require WhatsApp confirmation.',
      summaryFinalConfirm:
        'Your booking is not confirmed until our team replies in WhatsApp.',
      submitBookNow: 'BOOK NOW · WHATSAPP',
      resetForm: 'Reset',
      validationName: 'Please enter your name.',
      validationPhone: 'Please enter an active WhatsApp number.',
      validationDate: 'Please select a valid date (tomorrow or later).',
      validationReturnDate: 'Return date must be on or after the departure date.',
      validationAddress: 'Please enter your address or landmark.',
      resultTitle: 'WhatsApp Message Ready',
      resultPendingNotice:
        'Opening WhatsApp does not automatically confirm your booking. Please send the message and wait for our team to confirm availability and pricing.',
      resultOpenWhatsapp: 'Open WhatsApp Now',
      resultCopyMessage: 'Copy Message',
      resultCopied: 'Copied',
      resultPhotoReminder: 'Reminder: please attach your selected photo manually in WhatsApp:',
      mapModalTitlePickup: 'Select Pickup Point',
      mapModalTitleDropoff: 'Select Drop-off Point',
      mapSearchPlaceholder: 'Search address, hotel, or station...',
      mapSearchButton: 'Search',
      mapSearching: 'Searching...',
      mapSearchEmpty: 'Location not found. Click directly on the map.',
      mapHelper: 'Click or drag the pin to save an optional map point.',
      mapConfirm: 'Use This Point',
      mapClose: 'Close',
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
