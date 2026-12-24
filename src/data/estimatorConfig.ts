import type { LocalizedText, VehicleSlug } from '../types/rental';

export type FuelProductId =
  | 'pertalite'
  | 'pertamax'
  | 'pertamax_turbo'
  | 'dexlite'
  | 'pertamina_dex';

export type FuelCategory = 'gasoline' | 'diesel';

export type TollVehicleClass = 'I' | 'II' | 'III' | 'IV' | 'V';

export interface FuelProductSpec {
  id: FuelProductId;
  name: string;
  category: FuelCategory;
  ronOrCn: string;
  note: LocalizedText;
}

export interface FuelPriceRecord {
  productId: FuelProductId;
  name: string;
  category: FuelCategory;
  ronOrCn: string;
  province: string;
  pricePerLiter: number;
  effectiveDate: string;
  sourceName: string;
  sourceUrl: string;
  isOfficialSubsidized: boolean;
}

export interface FuelDataset {
  province: string;
  regionLabel: LocalizedText;
  prices: FuelPriceRecord[];
  lastUpdatedIso: string;
  effectiveDate: string;
  dataStatus: 'live_verified' | 'cached_reference' | 'stale';
  sourceUrls: Array<{ name: string; url: string }>;
  warningMessage: LocalizedText | null;
}

export interface VehicleFuelConfig {
  slug: VehicleSlug;
  /** Default fuel product selected in estimator; user can override when supported. */
  defaultFuelId: FuelProductId;
  /** Allowed fuel products matching the vehicle's engine option(s). */
  supportedFuelIds: FuelProductId[];
  /**
   * Configurable estimated consumption (km/liter) for route planning ONLY.
   * Deliberately labeled as an estimate, NOT an official manufacturer claim.
   * Set null when vehicle specs are pending verification so UI requests manual confirmation.
   */
  estimatedKmPerLiter: number | null;
  consumptionNote: LocalizedText;
  /**
   * Official BPJT / Kepmen PUPR No. 370/KPTS/M/2007 toll classification.
   * Passenger cars, MPVs, SUVs, and 2-axle passenger minibuses (Hiace) belong to Golongan I.
   */
  tollClass: TollVehicleClass;
  tollClassNote: LocalizedText;
}

export interface TollSegmentDefinition {
  id: string;
  corridorId: string;
  name: string;
  operator: string;
  operatorUrl: string;
  entryGate: string;
  exitGate: string;
  /** Official tariff per one-way pass indexed by BPJT vehicle class. */
  tariffsByClass: Partial<Record<TollVehicleClass, number>>;
  effectiveDate: string;
  referenceUrl: string;
  /** Keywords matched against OSRM step names / refs to detect this segment. */
  matchPatterns: string[];
  /** Distance heuristic fallback (km of toll road inside corridor bbox) only when needed alongside OSRM detection. */
  bbox?: { minLat: number; maxLat: number; minLng: number; maxLng: number };
}

export interface TollDataset {
  segments: TollSegmentDefinition[];
  lastUpdatedIso: string;
  effectiveDate: string;
  dataStatus: 'live_verified' | 'cached_reference' | 'stale';
  sourceUrls: Array<{ name: string; url: string }>;
  warningMessage: LocalizedText | null;
}

export interface PresetPlace {
  id: string;
  name: LocalizedText;
  shortLabel: string;
  address: string;
  lat: number;
  lng: number;
  region: 'malang_kota' | 'kota_batu' | 'airport_mlg' | 'airport_sub' | 'outside';
  province: string;
}

export const OFFICIAL_FUEL_SOURCES: Array<{ name: string; url: string }> = [
  { name: 'PT Pertamina (Persero)', url: 'https://www.pertamina.com/' },
  { name: 'PT Pertamina Patra Niaga', url: 'https://pertaminapatraniaga.com/' },
  { name: 'MyPertamina – Informasi Harga BBM', url: 'https://mypertamina.id/fuels-harga' },
];

export const OFFICIAL_TOLL_SOURCES: Array<{ name: string; url: string }> = [
  { name: 'BPJT Kementerian Pekerjaan Umum', url: 'https://bpjt.pu.go.id/' },
  { name: 'PT Jasa Marga (Persero) Tbk', url: 'https://www.jasamarga.com/' },
];

export const FUEL_PRODUCTS: FuelProductSpec[] = [
  {
    id: 'pertalite',
    name: 'Pertalite',
    category: 'gasoline',
    ronOrCn: 'RON 90',
    note: { id: 'BBM penugasan / subsidi', en: 'Assigned / subsidized petrol' },
  },
  {
    id: 'pertamax',
    name: 'Pertamax',
    category: 'gasoline',
    ronOrCn: 'RON 92',
    note: { id: 'BBM non-subsidi bensin', en: 'Non-subsidized petrol' },
  },
  {
    id: 'pertamax_turbo',
    name: 'Pertamax Turbo',
    category: 'gasoline',
    ronOrCn: 'RON 98',
    note: { id: 'BBM performa tinggi bensin', en: 'High-octane petrol' },
  },
  {
    id: 'dexlite',
    name: 'Dexlite',
    category: 'diesel',
    ronOrCn: 'CN 51',
    note: { id: 'BBM non-subsidi diesel', en: 'Non-subsidized diesel' },
  },
  {
    id: 'pertamina_dex',
    name: 'Pertamina Dex',
    category: 'diesel',
    ronOrCn: 'CN 53',
    note: { id: 'BBM diesel kualitas tinggi', en: 'High-cetane diesel' },
  },
];

/**
 * Verified official reference baseline for Provinsi Jawa Timur (Pertamina Patra Niaga).
 * Used as the cached reference dataset when official portals do not offer a public JSON API
 * or are temporarily unreachable; timestamp & source are displayed transparently.
 */
export const DEFAULT_EAST_JAVA_FUEL_PRICES: FuelDataset = {
  province: 'Jawa Timur',
  regionLabel: {
    id: 'Provinsi Jawa Timur (berlaku di Malang, Batu, Surabaya & sekitarnya)',
    en: 'East Java Province (applicable in Malang, Batu, Surabaya & surrounding areas)',
  },
  effectiveDate: '2026-09-01',
  lastUpdatedIso: '2026-12-24T00:00:00.000Z',
  dataStatus: 'cached_reference',
  sourceUrls: OFFICIAL_FUEL_SOURCES,
  warningMessage: {
    id: 'Menggunakan data referensi resmi tersimpan Pertamina Patra Niaga Jawa Timur (situs resmi tidak menyediakan API publik terbuka). Verifikasi kembali harga SPBU terbaru sebelum keberangkatan.',
    en: 'Using cached official Pertamina Patra Niaga East Java reference prices (official portals do not expose a public JSON API). Always re-confirm current pump prices prior to departure.',
  },
  prices: [
    {
      productId: 'pertalite',
      name: 'Pertalite',
      category: 'gasoline',
      ronOrCn: 'RON 90',
      province: 'Jawa Timur',
      pricePerLiter: 10000,
      effectiveDate: '2026-09-01',
      sourceName: 'Pertamina Patra Niaga (Jawa Timur)',
      sourceUrl: 'https://pertaminapatraniaga.com/',
      isOfficialSubsidized: true,
    },
    {
      productId: 'pertamax',
      name: 'Pertamax',
      category: 'gasoline',
      ronOrCn: 'RON 92',
      province: 'Jawa Timur',
      pricePerLiter: 15950,
      effectiveDate: '2026-09-01',
      sourceName: 'Pertamina Patra Niaga (Jawa Timur)',
      sourceUrl: 'https://pertaminapatraniaga.com/',
      isOfficialSubsidized: false,
    },
    {
      productId: 'pertamax_turbo',
      name: 'Pertamax Turbo',
      category: 'gasoline',
      ronOrCn: 'RON 98',
      province: 'Jawa Timur',
      pricePerLiter: 19600,
      effectiveDate: '2026-09-01',
      sourceName: 'Pertamina Patra Niaga (Jawa Timur)',
      sourceUrl: 'https://pertaminapatraniaga.com/',
      isOfficialSubsidized: false,
    },
    {
      productId: 'dexlite',
      name: 'Dexlite',
      category: 'diesel',
      ronOrCn: 'CN 51',
      province: 'Jawa Timur',
      pricePerLiter: 23700,
      effectiveDate: '2026-09-01',
      sourceName: 'Pertamina Patra Niaga (Jawa Timur)',
      sourceUrl: 'https://pertaminapatraniaga.com/',
      isOfficialSubsidized: false,
    },
    {
      productId: 'pertamina_dex',
      name: 'Pertamina Dex',
      category: 'diesel',
      ronOrCn: 'CN 53',
      province: 'Jawa Timur',
      pricePerLiter: 25200,
      effectiveDate: '2026-09-01',
      sourceName: 'Pertamina Patra Niaga (Jawa Timur)',
      sourceUrl: 'https://pertaminapatraniaga.com/',
      isOfficialSubsidized: false,
    },
  ],
};

/**
 * Configurable estimated fuel consumption (km/L) per fleet vehicle.
 * Explicitly NOT presented as official manufacturer ratings.
 * Users and maintainers can adjust these constants in one central config file.
 */
export const VEHICLE_FUEL_CONFIGS: Record<VehicleSlug, VehicleFuelConfig> = {
  avanza: {
    slug: 'avanza',
    defaultFuelId: 'pertamax',
    supportedFuelIds: ['pertalite', 'pertamax', 'pertamax_turbo'],
    estimatedKmPerLiter: 12,
    consumptionNote: {
      id: 'Nilai perkiraan operasional (~12 km/L), bukan angka resmi pabrikan. Konsumsi aktual dipengaruhi lalu lintas, beban penumpang, AC, medan menanjak, dan gaya berkendara.',
      en: 'Operational estimate (~12 km/L), not an official manufacturer figure. Actual consumption varies with traffic, load, AC usage, hill gradients, and driving style.',
    },
    tollClass: 'I',
    tollClassNote: {
      id: 'Golongan I (BPJT — MPV / kendaraan penumpang 2 gandar)',
      en: 'Class I (BPJT — MPV / 2-axle passenger car)',
    },
  },
  'innova-reborn': {
    slug: 'innova-reborn',
    defaultFuelId: 'dexlite',
    supportedFuelIds: ['dexlite', 'pertamina_dex', 'pertalite', 'pertamax', 'pertamax_turbo'],
    estimatedKmPerLiter: 10.5,
    consumptionNote: {
      id: 'Nilai perkiraan operasional (~10,5 km/L), bukan angka resmi pabrikan. Varian diesel/bensin dikonfirmasi saat pemesanan.',
      en: 'Operational estimate (~10.5 km/L), not an official manufacturer figure. Exact diesel/petrol engine variant is confirmed during booking.',
    },
    tollClass: 'I',
    tollClassNote: {
      id: 'Golongan I (BPJT — MPV / kendaraan penumpang 2 gandar)',
      en: 'Class I (BPJT — MPV / 2-axle passenger car)',
    },
  },
  'innova-zenix': {
    slug: 'innova-zenix',
    defaultFuelId: 'pertamax',
    supportedFuelIds: ['pertamax', 'pertamax_turbo', 'pertalite'],
    estimatedKmPerLiter: 13.5,
    consumptionNote: {
      id: 'Nilai perkiraan operasional (~13,5 km/L), bukan angka resmi pabrikan. Konsumsi aktual dapat berbeda antara varian bensin & hybrid serta medan perjalanan.',
      en: 'Operational estimate (~13.5 km/L), not an official manufacturer figure. Actual consumption differs between petrol & hybrid units and terrain.',
    },
    tollClass: 'I',
    tollClassNote: {
      id: 'Golongan I (BPJT — MPV / kendaraan penumpang 2 gandar)',
      en: 'Class I (BPJT — MPV / 2-axle passenger car)',
    },
  },
  'hiace-commuter': {
    slug: 'hiace-commuter',
    defaultFuelId: 'dexlite',
    supportedFuelIds: ['dexlite', 'pertamina_dex'],
    estimatedKmPerLiter: 8.5,
    consumptionNote: {
      id: 'Nilai perkiraan operasional (~8,5 km/L), bukan angka resmi pabrikan. Beban penuh 14 penumpang & tanjakan pegunungan memengaruhi pemakaian solar.',
      en: 'Operational estimate (~8.5 km/L), not an official manufacturer figure. Full 14-passenger load and mountain climbs affect diesel usage.',
    },
    tollClass: 'I',
    tollClassNote: {
      id: 'Golongan I (BPJT Kepmen PUPR 370/KPTS/M/2007 — minibus/bus kecil 2 gandar)',
      en: 'Class I (BPJT Decree 370/KPTS/M/2007 — 2-axle passenger minibus)',
    },
  },
  'hiace-premio': {
    slug: 'hiace-premio',
    defaultFuelId: 'dexlite',
    supportedFuelIds: ['dexlite', 'pertamina_dex'],
    estimatedKmPerLiter: 8.5,
    consumptionNote: {
      id: 'Nilai perkiraan operasional (~8,5 km/L), bukan angka resmi pabrikan. Konsumsi aktual menyesuaikan beban rombongan, AC, dan kontur rute.',
      en: 'Operational estimate (~8.5 km/L), not an official manufacturer figure. Actual usage varies by passenger load, AC, and terrain.',
    },
    tollClass: 'I',
    tollClassNote: {
      id: 'Golongan I (BPJT Kepmen PUPR 370/KPTS/M/2007 — minibus/bus kecil 2 gandar)',
      en: 'Class I (BPJT Decree 370/KPTS/M/2007 — 2-axle passenger minibus)',
    },
  },
  'hiace-premio-luxury': {
    slug: 'hiace-premio-luxury',
    defaultFuelId: 'dexlite',
    supportedFuelIds: ['dexlite', 'pertamina_dex'],
    estimatedKmPerLiter: null,
    consumptionNote: {
      id: 'Konfigurasi unit Luxury bervariasi dan belum terverifikasi otomatis; masukkan perkiraan manual atau konfirmasi konsumsi BBM melalui WhatsApp.',
      en: 'Luxury unit configuration varies and is not automatically verified; enter a manual estimate or confirm consumption via WhatsApp.',
    },
    tollClass: 'I',
    tollClassNote: {
      id: 'Golongan I (BPJT Kepmen PUPR 370/KPTS/M/2007 — minibus/bus kecil 2 gandar)',
      en: 'Class I (BPJT Decree 370/KPTS/M/2007 — 2-axle passenger minibus)',
    },
  },
  alphard: {
    slug: 'alphard',
    defaultFuelId: 'pertamax_turbo',
    supportedFuelIds: ['pertamax', 'pertamax_turbo'],
    estimatedKmPerLiter: null,
    consumptionNote: {
      id: 'Unit berstatus Coming Soon; estimasi konsumsi belum ditetapkan.',
      en: 'Vehicle is Coming Soon; consumption estimate not yet assigned.',
    },
    tollClass: 'I',
    tollClassNote: {
      id: 'Golongan I (BPJT — MPV mewah 2 gandar)',
      en: 'Class I (BPJT — Luxury 2-axle MPV)',
    },
  },
  fortuner: {
    slug: 'fortuner',
    defaultFuelId: 'pertamina_dex',
    supportedFuelIds: ['dexlite', 'pertamina_dex'],
    estimatedKmPerLiter: null,
    consumptionNote: {
      id: 'Unit berstatus Coming Soon; estimasi konsumsi belum ditetapkan.',
      en: 'Vehicle is Coming Soon; consumption estimate not yet assigned.',
    },
    tollClass: 'I',
    tollClassNote: {
      id: 'Golongan I (BPJT — SUV 2 gandar)',
      en: 'Class I (BPJT — 2-axle SUV)',
    },
  },
  'honda-brio': {
    slug: 'honda-brio',
    defaultFuelId: 'pertamax',
    supportedFuelIds: ['pertalite', 'pertamax', 'pertamax_turbo'],
    estimatedKmPerLiter: null,
    consumptionNote: {
      id: 'Unit berstatus Coming Soon; estimasi konsumsi belum ditetapkan.',
      en: 'Vehicle is Coming Soon; consumption estimate not yet assigned.',
    },
    tollClass: 'I',
    tollClassNote: {
      id: 'Golongan I (BPJT — city car 2 gandar)',
      en: 'Class I (BPJT — 2-axle city car)',
    },
  },
};

/**
 * Official East Java toll road segments from BPJT / Jasa Marga Group / operators.
 * Only verified official rates are listed; routes outside covered segments return
 * "Estimasi tarif tol belum tersedia" instead of guessed numbers.
 */
export const DEFAULT_EAST_JAVA_TOLL_DATASET: TollDataset = {
  effectiveDate: '2026-01-01',
  lastUpdatedIso: '2026-12-24T00:00:00.000Z',
  dataStatus: 'cached_reference',
  sourceUrls: [
    ...OFFICIAL_TOLL_SOURCES,
    { name: 'PT Citra Margatama Surabaya (Waru–Juanda)', url: 'https://bpjt.pu.go.id/' },
    { name: 'PT Trans Jawa Paspro Jalan Tol', url: 'https://pasprojalantol.co.id/' },
  ],
  warningMessage: {
    id: 'Tarif tol mengacu pada data referensi resmi BPJT Kementerian PU & Jasa Marga tersimpan (tarif terjauh/representatif per ruas). Periksa kembali tarif gerbang aktual bila rute mengambil exit berbeda.',
    en: 'Toll rates use cached official BPJT & Jasa Marga reference data (representative/full-segment rates per corridor). Re-verify exact gate charges if taking intermediate exits.',
  },
  segments: [
    {
      id: 'pandaan-malang',
      corridorId: 'mapan',
      name: 'Tol Pandaan – Malang (Mapan)',
      operator: 'PT Jasamarga Pandaan-Malang',
      operatorUrl: 'https://www.jasamarga.com/',
      entryGate: 'GT Malang (Madyopuro) / Singosari / Pakis',
      exitGate: 'GT Pandaan',
      tariffsByClass: {
        I: 38000,
        II: 57500,
        III: 57500,
        IV: 76500,
        V: 76500,
      },
      effectiveDate: '2026-01-01',
      referenceUrl: 'https://bpjt.pu.go.id/',
      matchPatterns: ['tol pandaan - malang', 'tol pandaan-malang', 'pandaan - malang', 'pandaan-malang', 'mapan', 'tol malang', 'tol pandaan'],
      bbox: { minLat: -7.99, maxLat: -7.65, minLng: 112.64, maxLng: 112.76 },
    },
    {
      id: 'gempol-pandaan',
      corridorId: 'gempan',
      name: 'Tol Gempol – Pandaan',
      operator: 'PT Jasamarga Pandaan Tol',
      operatorUrl: 'https://www.jasamarga.com/',
      entryGate: 'GT Pandaan',
      exitGate: 'GT Gempol IC / Gempol JC',
      tariffsByClass: {
        I: 14500,
        II: 21500,
        III: 21500,
        IV: 29000,
        V: 29000,
      },
      effectiveDate: '2026-01-01',
      referenceUrl: 'https://bpjt.pu.go.id/',
      matchPatterns: ['tol gempol - pandaan', 'tol gempol-pandaan', 'gempol - pandaan', 'gempol-pandaan', 'pandaan - gempol', 'gempan'],
      bbox: { minLat: -7.66, maxLat: -7.56, minLng: 112.68, maxLng: 112.73 },
    },
    {
      id: 'surabaya-gempol',
      corridorId: 'surgem',
      name: 'Tol Surabaya – Gempol (Gempol – Porong – Waru)',
      operator: 'PT Jasa Marga (Persero) Tbk',
      operatorUrl: 'https://www.jasamarga.com/',
      entryGate: 'GT Gempol / Kejapanan',
      exitGate: 'GT Waru / Sidoarjo / Surabaya',
      tariffsByClass: {
        I: 19500,
        II: 29500,
        III: 29500,
        IV: 39000,
        V: 39000,
      },
      effectiveDate: '2026-01-01',
      referenceUrl: 'https://bpjt.pu.go.id/',
      matchPatterns: ['tol surabaya - gempol', 'tol surabaya-gempol', 'surabaya - gempol', 'surabaya-gempol', 'gempol - surabaya', 'surgem', 'tol porong', 'tol sidoarjo'],
      bbox: { minLat: -7.57, maxLat: -7.33, minLng: 112.70, maxLng: 112.76 },
    },
    {
      id: 'waru-juanda',
      corridorId: 'warujuanda',
      name: 'Tol Waru – Bandara Juanda',
      operator: 'PT Citra Margatama Surabaya',
      operatorUrl: 'https://bpjt.pu.go.id/',
      entryGate: 'SS Waru',
      exitGate: 'GT Juanda',
      tariffsByClass: {
        I: 9500,
        II: 14000,
        III: 14000,
        IV: 18500,
        V: 18500,
      },
      effectiveDate: '2026-01-01',
      referenceUrl: 'https://bpjt.pu.go.id/',
      matchPatterns: ['tol waru - juanda', 'tol waru-juanda', 'waru - juanda', 'waru-juanda', 'tol juanda'],
      bbox: { minLat: -7.39, maxLat: -7.33, minLng: 112.72, maxLng: 112.80 },
    },
    {
      id: 'gempol-pasuruan',
      corridorId: 'gempas',
      name: 'Tol Gempol – Pasuruan (Grati)',
      operator: 'PT Jasamarga Gempol Pasuruan',
      operatorUrl: 'https://www.jasamarga.com/',
      entryGate: 'GT Gempol',
      exitGate: 'GT Grati',
      tariffsByClass: {
        I: 48500,
        II: 72500,
        III: 72500,
        IV: 97000,
        V: 97000,
      },
      effectiveDate: '2025-11-01',
      referenceUrl: 'https://bpjt.pu.go.id/',
      matchPatterns: ['tol gempol - pasuruan', 'tol gempol-pasuruan', 'gempol - pasuruan', 'gempol-pasuruan', 'gempas'],
      bbox: { minLat: -7.75, maxLat: -7.56, minLng: 112.72, maxLng: 113.02 },
    },
    {
      id: 'pasuruan-probolinggo',
      corridorId: 'paspro',
      name: 'Tol Pasuruan – Probolinggo Timur (Paspro)',
      operator: 'PT Trans Jawa Paspro Jalan Tol',
      operatorUrl: 'https://pasprojalantol.co.id/',
      entryGate: 'GT Grati',
      exitGate: 'GT Probolinggo Timur',
      tariffsByClass: {
        I: 40000,
        II: 60000,
        III: 60000,
        IV: 80000,
        V: 80000,
      },
      effectiveDate: '2025-11-01',
      referenceUrl: 'https://pasprojalantol.co.id/',
      matchPatterns: ['tol pasuruan - probolinggo', 'tol pasuruan-probolinggo', 'pasuruan - probolinggo', 'pasuruan-probolinggo', 'paspro'],
      bbox: { minLat: -7.84, maxLat: -7.72, minLng: 113.00, maxLng: 113.28 },
    },
  ],
};

/**
 * Curated quick-select preset locations in Malang & East Java to make route testing instant
 * without requiring users to type long addresses. All coordinates represent real landmarks.
 */
export const PRESET_LOCATIONS: PresetPlace[] = [
  {
    id: 'stasiun-malang',
    name: { id: 'Stasiun Malang Kota Baru', en: 'Malang Kota Baru Station' },
    shortLabel: 'Malang Kota',
    address: 'Jl. Trunojoyo No.10, Klojen, Malang Kota, Jawa Timur',
    lat: -7.9773,
    lng: 112.6368,
    region: 'malang_kota',
    province: 'Jawa Timur',
  },
  {
    id: 'alun-alun-malang',
    name: { id: 'Alun-Alun Kota Malang', en: 'Malang City Square' },
    shortLabel: 'Pusat Malang',
    address: 'Alun-Alun Merdeka, Klojen, Malang Kota, Jawa Timur',
    lat: -7.9826,
    lng: 112.6308,
    region: 'malang_kota',
    province: 'Jawa Timur',
  },
  {
    id: 'bandara-mlg',
    name: { id: 'Bandara Abdul Rachman Saleh', en: 'Abdul Rachman Saleh Airport' },
    shortLabel: 'Bandara MLG',
    address: 'Pakis, Kabupaten Malang, Jawa Timur',
    lat: -7.9266,
    lng: 112.7145,
    region: 'airport_mlg',
    province: 'Jawa Timur',
  },
  {
    id: 'kota-batu',
    name: { id: 'Alun-Alun Kota Batu / Jatim Park', en: 'Kota Batu / Jatim Park Area' },
    shortLabel: 'Kota Batu',
    address: 'Jl. Kartini, Ngaglik, Kota Batu, Jawa Timur',
    lat: -7.8712,
    lng: 112.5269,
    region: 'kota_batu',
    province: 'Jawa Timur',
  },
  {
    id: 'museum-angkut',
    name: { id: 'Museum Angkut Batu', en: 'Museum Angkut Batu' },
    shortLabel: 'Museum Angkut',
    address: 'Jl. Terusan Sultan Agung No.2, Kota Batu, Jawa Timur',
    lat: -7.8789,
    lng: 112.5197,
    region: 'kota_batu',
    province: 'Jawa Timur',
  },
  {
    id: 'bromo-cemoro',
    name: { id: 'Cemoro Lawang (Gunung Bromo)', en: 'Cemoro Lawang (Mount Bromo)' },
    shortLabel: 'Bromo',
    address: 'Ngadisari, Sukapura, Probolinggo, Jawa Timur',
    lat: -7.9228,
    lng: 112.9711,
    region: 'outside',
    province: 'Jawa Timur',
  },
  {
    id: 'bandara-juanda',
    name: { id: 'Bandara Internasional Juanda (T1/T2)', en: 'Juanda International Airport (SUB)' },
    shortLabel: 'Bandara Juanda',
    address: 'Sidoarjo / Surabaya, Jawa Timur',
    lat: -7.3798,
    lng: 112.7875,
    region: 'airport_sub',
    province: 'Jawa Timur',
  },
  {
    id: 'surabaya-tunjungan',
    name: { id: 'Pusat Kota Surabaya (Tunjungan)', en: 'Surabaya City Center (Tunjungan)' },
    shortLabel: 'Surabaya',
    address: 'Jl. Tunjungan, Genteng, Surabaya, Jawa Timur',
    lat: -7.2624,
    lng: 112.7383,
    region: 'outside',
    province: 'Jawa Timur',
  },
  {
    id: 'pantai-balekambang',
    name: { id: 'Pantai Balekambang (Malang Selatan)', en: 'Balekambang Beach (South Malang)' },
    shortLabel: 'Malang Selatan',
    address: 'Bantur, Kabupaten Malang, Jawa Timur',
    lat: -8.4036,
    lng: 112.5396,
    region: 'outside',
    province: 'Jawa Timur',
  },
];

export const ESTIMATOR_MANDATORY_DISCLAIMER: LocalizedText = {
  id: 'Seluruh nilai BBM, tarif tol, dan total perjalanan merupakan estimasi berdasarkan referensi data resmi yang tersedia saat perhitungan dilakukan. Biaya aktual dapat berubah mengikuti harga BBM, perubahan tarif tol, kondisi rute, lalu lintas, penggunaan kendaraan, dan kebutuhan perjalanan. Nominal akhir akan dikonfirmasi oleh admin Sahabat Holiday sebelum booking disetujui.',
  en: 'All fuel (BBM), toll rates, and trip totals are estimates based on official reference data available at the time of calculation. Actual costs may change depending on fuel prices, toll adjustments, route conditions, traffic, vehicle usage, and travel needs. The final amount will be confirmed by Sahabat Holiday admin before your booking is approved.',
};
