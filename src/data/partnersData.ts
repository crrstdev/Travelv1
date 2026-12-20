import type { PartnerItem } from '../types/rental';

export const PARTNERS: PartnerItem[] = [
  {
    slug: 'pickupme-laundry',
    orderNumber: '01',
    name: 'PickupMe Laundry',
    websiteUrl: 'https://pickupmelaundry.my.id',
    websiteDisplay: 'pickupmelaundry.my.id',
    category: {
      id: 'Laundry Service',
      en: 'Laundry Service',
    },
    logoUrl: '/assets/partners/pickupme-laundry.png',
    logoWidth: 605,
    logoHeight: 166,
    logoBgHex: '#DCCBF5',
    logoAlt: {
      id: 'Logo resmi PickupMe Laundry – Partner layanan laundry Sahabat Holiday',
      en: 'Official PickupMe Laundry logo – Laundry service partner featured by Sahabat Holiday',
    },
    recommendedSahabatLogo: 'dark',
    summary: {
      id: 'Layanan laundry profesional yang membantu menjaga kebersihan pakaian dan kenyamanan kebutuhan harian pelanggan.',
      en: 'A dedicated laundry service supporting clean garments and convenient everyday care for travelers and local residents.',
    },
    description: {
      id: 'PickupMe Laundry bergerak di bidang layanan laundry (Laundry Service) yang berfokus pada kemudahan dan kerapian perawatan pakaian. Informasi lengkap mengenai layanan, cakupan area, serta pemesanan dapat dilihat langsung melalui website resmi PickupMe Laundry.',
      en: 'PickupMe Laundry operates in the laundry service category, focusing on convenient and attentive garment care. Full service details, coverage, and ordering information are available directly on PickupMe Laundry’s official website.',
    },
    partnershipInfo: {
      id: 'PickupMe Laundry tercantum dalam direktori partner Sahabat Holiday sebagai referensi layanan pendukung bagi pelanggan. Detail program kerja sama khusus atau promo bersama belum ditetapkan secara publik; silakan hubungi masing-masing brand melalui saluran resmi.',
      en: 'PickupMe Laundry is featured in the Sahabat Holiday partner directory as a supporting service reference for travelers. Specific joint promotions or custom partnership programs are not publicly announced; please reach each brand via its official channel.',
    },
    visitLabel: 'Visit PickupMe Laundry',
    seo: {
      title: {
        id: 'PickupMe Laundry – Partner Sahabat Holiday Malang',
        en: 'PickupMe Laundry – Sahabat Holiday Partner',
      },
      description: {
        id: 'Profil partner PickupMe Laundry (Laundry Service) dalam direktori Our Partners Sahabat Holiday Malang. Kunjungi website resmi pickupmelaundry.my.id.',
        en: 'Partner profile for PickupMe Laundry (Laundry Service) featured in the Sahabat Holiday Our Partners directory. Visit pickupmelaundry.my.id.',
      },
      keywords: {
        id: 'PickupMe Laundry, Partner Sahabat Holiday, Laundry Service, Direktori Partner Malang',
        en: 'PickupMe Laundry, Sahabat Holiday Partner, Laundry Service, Malang Partner Directory',
      },
    },
  },
  {
    slug: 'acaravia',
    orderNumber: '02',
    name: 'Acaravia',
    websiteUrl: 'https://acaravia.com',
    websiteDisplay: 'acaravia.com',
    category: {
      id: 'Photography & Videography',
      en: 'Photography & Videography',
    },
    logoUrl: '/assets/partners/acaravia.png',
    logoWidth: 427,
    logoHeight: 105,
    logoBgHex: '#070709',
    logoAlt: {
      id: 'Logo resmi Acaravia – Partner Photography & Videography Sahabat Holiday',
      en: 'Official Acaravia logo – Photography & Videography partner featured by Sahabat Holiday',
    },
    recommendedSahabatLogo: 'light',
    summary: {
      id: 'Layanan fotografi dan videografi profesional untuk dokumentasi acara serta momen perjalanan berkesan.',
      en: 'Professional photography and videography services capturing events, journeys, and memorable moments.',
    },
    description: {
      id: 'Acaravia merupakan layanan di bidang Photography & Videography yang berfokus pada dokumentasi visual profesional. Portofolio, pilihan layanan dokumentasi, serta informasi kontak dapat diakses langsung melalui website resmi Acaravia.',
      en: 'Acaravia specializes in Photography & Videography, focusing on professional visual documentation. Portfolio showcases, service options, and direct booking inquiries are available on Acaravia’s official website.',
    },
    partnershipInfo: {
      id: 'Acaravia tercantum dalam direktori partner Sahabat Holiday sebagai referensi layanan dokumentasi visual bagi pelanggan. Rincian kolaborasi paket tertentu belum ditetapkan secara publik; silakan konfirmasi langsung melalui saluran resmi masing-masing brand.',
      en: 'Acaravia is featured in the Sahabat Holiday partner directory as a visual documentation reference for travelers and events. Specific bundled collaborations are not publicly announced; please confirm directly through each brand’s official channel.',
    },
    visitLabel: 'Visit Acaravia',
    seo: {
      title: {
        id: 'Acaravia – Partner Photography & Videography Sahabat Holiday',
        en: 'Acaravia – Photography & Videography Partner | Sahabat Holiday',
      },
      description: {
        id: 'Profil partner Acaravia (Photography & Videography) dalam direktori Our Partners Sahabat Holiday Malang. Kunjungi website resmi acaravia.com.',
        en: 'Partner profile for Acaravia (Photography & Videography) featured in the Sahabat Holiday Our Partners directory. Visit acaravia.com.',
      },
      keywords: {
        id: 'Acaravia, Partner Sahabat Holiday, Photography Videography, Dokumentasi Perjalanan Malang',
        en: 'Acaravia, Sahabat Holiday Partner, Photography and Videography, Malang Travel Documentation',
      },
    },
  },
];

export function buildSahabatBacklinkSnippet(
  partner: Pick<PartnerItem, 'recommendedSahabatLogo'>,
): string {
  const logoFile =
    partner.recommendedSahabatLogo === 'light'
      ? 'https://sahabatholiday.com/assets/sahabat-holiday-logo-light.svg'
      : 'https://sahabatholiday.com/assets/sahabat-holiday-logo.svg';

  return `<a href="https://sahabatholiday.com/" title="Sahabat Holiday – Premium Car Rental Malang">\n  <img src="${logoFile}" alt="Sahabat Holiday – Premium Car Rental Malang" width="248" height="40" />\n  <span>Sahabat Holiday – Premium Car Rental Malang</span>\n</a>`;
}

export function buildSahabatTextBacklinkSnippet(): string {
  return `<a href="https://sahabatholiday.com/">Sahabat Holiday – Premium Car Rental Malang</a>`;
}
