import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  Clock,
  ExternalLink,
  Fuel,
  Info,
  Loader2,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  Route as RouteIcon,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_EAST_JAVA_FUEL_PRICES,
  DEFAULT_EAST_JAVA_TOLL_DATASET,
  ESTIMATOR_MANDATORY_DISCLAIMER,
  FUEL_PRODUCTS,
  PRESET_LOCATIONS,
  VEHICLE_FUEL_CONFIGS,
  type FuelDataset,
  type FuelProductId,
  type PresetPlace,
  type TollDataset,
} from '../data/estimatorConfig';
import { SITE_CONFIG } from '../data/fleetData';
import type { FleetVehicle, Locale, PageView, TripDirection, VehicleSlug } from '../types/rental';
import {
  buildAppRoute,
  formatCompactRupiah,
  getBookableVehicles,
  getTripDirectionLabel,
  DRIVER_FEE_PER_DAY,
} from '../utils/bookingLogic';
import {
  hasFullConsent,
  loadSessionConsent,
  saveSessionConsent,
  type BookingConsentState,
} from '../utils/consentStorage';
import {
  buildEstimatorWhatsAppUrl,
  calculateFullRentalEstimate,
  formatEffectiveDate,
  formatIndonesianDateTime,
  type RouteApiResponse,
  type RouteWaypoint,
} from '../utils/estimatorLogic';
import { BookingConsentGate } from './BookingConsentGate';
import { LegalDocumentModal, type LegalDocKind } from './LegalDocumentModal';
import { PageHeader } from './PageHeader';
import { RouteMapPreview } from './RouteMapPreview';

interface RentalEstimatorPageProps {
  locale: Locale;
  vehicles: FleetVehicle[];
  onNavigateView: (view: PageView) => void;
}

interface GeocodeSuggestion {
  displayName: string;
  shortName: string;
  lat: number;
  lng: number;
  province?: string;
}

const ESTIMATOR_VEHICLE_ORDER: VehicleSlug[] = [
  'avanza',
  'innova-reborn',
  'innova-zenix',
  'hiace-commuter',
  'hiace-premio',
  'hiace-premio-luxury',
];

function presetToWaypoint(place: PresetPlace, locale: Locale): RouteWaypoint {
  return {
    label: place.name[locale],
    lat: place.lat,
    lng: place.lng,
    region: place.region,
    province: place.province,
  };
}

function inferRegionFromText(text: string): RouteWaypoint['region'] {
  const lower = text.toLowerCase();
  if (lower.includes('batu')) return 'kota_batu';
  if (lower.includes('juanda')) return 'airport_sub';
  if (lower.includes('abdul rachman') || lower.includes('abdulrachman')) return 'airport_mlg';
  if (lower.includes('malang') && !lower.includes('selatan') && !lower.includes('bantur') && !lower.includes('kepanjen')) {
    return 'malang_kota';
  }
  return 'outside';
}

interface PlaceSearchInputProps {
  id: string;
  label: string;
  locale: Locale;
  valueLabel: string;
  placeholder: string;
  onSelect: (wp: RouteWaypoint) => void;
}

const PlaceSearchInput: React.FC<PlaceSearchInputProps> = ({
  id,
  label,
  locale,
  valueLabel,
  placeholder,
  onSelect,
}) => {
  const isId = locale === 'id';
  const [query, setQuery] = useState(valueLabel);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<GeocodeSuggestion[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setQuery(valueLabel);
  }, [valueLabel]);

  useEffect(() => {
    const onOutsideClick = (evt: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(evt.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  const runSearch = async (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    setSearchError(null);
    setOpen(true);
    try {
      const resp = await fetch(`/api/geocode?q=${encodeURIComponent(trimmed)}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = (await resp.json()) as { results?: GeocodeSuggestion[] };
      setResults(Array.isArray(data.results) ? data.results : []);
    } catch {
      setSearchError(
        isId
          ? 'Pencarian alamat sementara tidak tersedia. Gunakan pilihan lokasi cepat di bawah.'
          : 'Address search is temporarily unavailable. Use the quick location presets below.',
      );
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <label
        htmlFor={id}
        className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5"
      >
        {label}
      </label>
      <div className="flex gap-1.5">
        <div className="relative flex-1 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-[#303840]/65 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id={id}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void runSearch(query);
              }
            }}
            placeholder={placeholder}
            className="w-full h-11 pl-9 pr-3 bg-[#F4F6F7] border border-[#C9D0D5] focus:border-[#15191D] focus:outline-none text-[13px] text-[#15191D] placeholder:text-[#A5B2BB]"
          />
        </div>
        <button
          type="button"
          onClick={() => void runSearch(query)}
          aria-label={isId ? 'Cari lokasi' : 'Search location'}
          className="h-11 px-3 bg-[#15191D] hover:bg-[#303840] text-white inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors"
        >
          {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </button>
      </div>

      {open && (results.length > 0 || searchError || !searching) && (
        <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-[#15191D] shadow-lg max-h-60 overflow-y-auto">
          {searchError && (
            <p className="p-3 text-[12px] text-[#303840]">{searchError}</p>
          )}
          {!searchError && results.length === 0 && !searching && (
            <p className="p-3 text-[12px] text-[#303840]/80">
              {isId ? 'Lokasi tidak ditemukan. Coba kata kunci lebih spesifik.' : 'No locations found. Try a more specific name.'}
            </p>
          )}
          {results.map((item, idx) => (
            <button
              key={`${item.lat}-${item.lng}-${idx}`}
              type="button"
              onClick={() => {
                onSelect({
                  label: item.shortName,
                  lat: item.lat,
                  lng: item.lng,
                  region: inferRegionFromText(item.displayName),
                  province: item.province || 'Jawa Timur',
                });
                setQuery(item.shortName);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2.5 border-b last:border-b-0 border-[#E5E9EC] hover:bg-[#F4F6F7] cursor-pointer transition-colors"
            >
              <p className="text-[13px] font-semibold text-[#15191D]">{item.shortName}</p>
              <p className="text-[11px] text-[#303840]/80 line-clamp-1">{item.displayName}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const RentalEstimatorPage: React.FC<RentalEstimatorPageProps> = ({
  locale,
  vehicles,
  onNavigateView,
}) => {
  const isId = locale === 'id';

  const bookableVehicles = useMemo(() => {
    const available = getBookableVehicles(vehicles);
    const ordered = ESTIMATOR_VEHICLE_ORDER.map((slug) =>
      available.find((v) => v.slug === slug),
    ).filter((v): v is FleetVehicle => Boolean(v));
    return ordered.length > 0 ? ordered : available;
  }, [vehicles]);

  const comingSoonVehicles = useMemo(
    () => vehicles.filter((v) => v.status === 'coming_soon'),
    [vehicles],
  );

  // Reference datasets (fetched from server-side cached endpoints)
  const [fuelDataset, setFuelDataset] = useState<FuelDataset>(DEFAULT_EAST_JAVA_FUEL_PRICES);
  const [tollDataset, setTollDataset] = useState<TollDataset>(DEFAULT_EAST_JAVA_TOLL_DATASET);
  const [refLoading, setRefLoading] = useState(false);

  // User selections
  const [selectedSlug, setSelectedSlug] = useState<VehicleSlug>('avanza');
  const [fuelProductId, setFuelProductId] = useState<FuelProductId>(
    VEHICLE_FUEL_CONFIGS.avanza.defaultFuelId,
  );
  const [customKmInput, setCustomKmInput] = useState('');
  const [rentalDays, setRentalDays] = useState(1);
  const [driverDays, setDriverDays] = useState(1);
  const [tripDirection, setTripDirection] = useState<TripDirection>('one_way');
  const [preferTollRoad, setPreferTollRoad] = useState<boolean>(true);
  const [extraDistanceInput, setExtraDistanceInput] = useState('0');
  const [parkingInput, setParkingInput] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [usageDate, setUsageDate] = useState('');

  // Waypoints: default Stasiun Malang Kota Baru -> Bandara Juanda (shows real East Java toll & road route immediately)
  const defaultPickup = PRESET_LOCATIONS.find((p) => p.id === 'stasiun-malang')!;
  const defaultDest = PRESET_LOCATIONS.find((p) => p.id === 'bandara-juanda')!;

  const [pickup, setPickup] = useState<RouteWaypoint>(() => presetToWaypoint(defaultPickup, locale));
  const [destination, setDestination] = useState<RouteWaypoint>(() =>
    presetToWaypoint(defaultDest, locale),
  );
  const [additionalStops, setAdditionalStops] = useState<RouteWaypoint[]>([]);

  // Routing result
  const [routeResult, setRouteResult] = useState<RouteApiResponse | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  // Consent state shared across booking/estimator
  const [consent, setConsent] = useState<BookingConsentState>(() => loadSessionConsent());
  const [openLegalDoc, setOpenLegalDoc] = useState<LegalDocKind | null>(null);
  const allConsented = hasFullConsent(consent);

  const activeVehicle =
    bookableVehicles.find((v) => v.slug === selectedSlug) || bookableVehicles[0];
  const vehicleFuelConfig = VEHICLE_FUEL_CONFIGS[activeVehicle.slug];

  const supportedFuels = useMemo(
    () =>
      FUEL_PRODUCTS.filter((fp) => vehicleFuelConfig.supportedFuelIds.includes(fp.id)),
    [vehicleFuelConfig.supportedFuelIds],
  );

  // Sync fuel product when vehicle changes if previous product is unsupported
  useEffect(() => {
    if (!vehicleFuelConfig.supportedFuelIds.includes(fuelProductId)) {
      setFuelProductId(vehicleFuelConfig.defaultFuelId);
    }
    setCustomKmInput('');
  }, [activeVehicle.slug]);

  // Fetch cached official fuel & toll reference datasets from backend
  const loadReferenceDatasets = useCallback(async () => {
    setRefLoading(true);
    try {
      const [fuelResp, tollResp] = await Promise.all([
        fetch('/api/fuel-prices?province=Jawa%20Timur'),
        fetch('/api/toll-rates'),
      ]);
      if (fuelResp.ok) {
        const fuelData = (await fuelResp.json()) as FuelDataset;
        if (Array.isArray(fuelData.prices) && fuelData.prices.length > 0) {
          setFuelDataset(fuelData);
        }
      }
      if (tollResp.ok) {
        const tollData = (await tollResp.json()) as TollDataset;
        if (Array.isArray(tollData.segments) && tollData.segments.length > 0) {
          setTollDataset(tollData);
        }
      }
    } catch {
      // Keep default cached official reference transparently
    } finally {
      setRefLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReferenceDatasets();
  }, [loadReferenceDatasets]);

  const allWaypoints = useMemo(
    () => [pickup, ...additionalStops, destination],
    [pickup, additionalStops, destination],
  );

  const calculateRoadRoute = useCallback(async (wps: RouteWaypoint[]) => {
    if (wps.length < 2) return;
    setRouteLoading(true);
    setRouteError(null);
    try {
      const resp = await fetch('/api/route-estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          waypoints: wps.map((w) => ({ lat: w.lat, lng: w.lng })),
        }),
      });
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const data = (await resp.json()) as RouteApiResponse;
      if (data.routeStatus === 'ok' && data.oneWayDistanceKm !== null) {
        setRouteResult(data);
        setRouteError(null);
      } else {
        setRouteResult(null);
        setRouteError(data.message || 'Route unavailable');
      }
    } catch (err) {
      setRouteResult(null);
      setRouteError(err instanceof Error ? err.message : 'Route service unavailable');
    } finally {
      setRouteLoading(false);
    }
  }, []);

  // Recalculate automatically whenever pickup, stops, or destination change
  useEffect(() => {
    void calculateRoadRoute(allWaypoints);
  }, [allWaypoints, calculateRoadRoute]);

  const parsedCustomKm = useMemo(() => {
    const val = Number(customKmInput.replace(',', '.'));
    return Number.isFinite(val) && val > 0 && val <= 40 ? val : null;
  }, [customKmInput]);

  const parsedExtraKm = useMemo(() => {
    const val = Number(extraDistanceInput);
    return Number.isFinite(val) && val > 0 ? Math.min(1000, val) : 0;
  }, [extraDistanceInput]);

  const parsedParking = useMemo(() => {
    const digits = parkingInput.replace(/[^\d]/g, '');
    const val = Number(digits);
    return Number.isFinite(val) && val > 0 ? val : null;
  }, [parkingInput]);

  const estimate = useMemo(
    () =>
      calculateFullRentalEstimate({
        vehicle: activeVehicle,
        rentalDays,
        driverDays,
        tripDirection,
        preferTollRoad,
        fuelProductId,
        customKmPerLiter: parsedCustomKm,
        extraDistanceKm: parsedExtraKm,
        route: routeResult,
        pickupRegion: pickup.region,
        dropoffRegion: destination.region,
        parkingEstimateInput: parsedParking,
        fuelDataset,
        tollDataset,
        locale,
      }),
    [
      activeVehicle,
      rentalDays,
      driverDays,
      tripDirection,
      preferTollRoad,
      fuelProductId,
      parsedCustomKm,
      parsedExtraKm,
      routeResult,
      pickup.region,
      destination.region,
      parsedParking,
      fuelDataset,
      tollDataset,
      locale,
    ],
  );

  const handleToggleTerms = (checked: boolean) => {
    setConsent((prev) => {
      const next: BookingConsentState = {
        ...prev,
        termsAccepted: checked,
        termsAcceptedAt: checked ? new Date().toISOString() : null,
      };
      saveSessionConsent(next);
      return next;
    });
  };

  const handleToggleMou = (checked: boolean) => {
    setConsent((prev) => {
      const next: BookingConsentState = {
        ...prev,
        mouAccepted: checked,
        mouAcceptedAt: checked ? new Date().toISOString() : null,
      };
      saveSessionConsent(next);
      return next;
    });
  };

  const handleToggleFuelTerms = (checked: boolean) => {
    setConsent((prev) => {
      const next: BookingConsentState = {
        ...prev,
        fuelTermsAccepted: checked,
        fuelTermsAcceptedAt: checked ? new Date().toISOString() : null,
      };
      saveSessionConsent(next);
      return next;
    });
  };

  const handleRentalDays = (nextVal: number) => {
    const clamped = Math.max(1, Math.min(30, Math.floor(nextVal || 1)));
    setRentalDays(clamped);
    setDriverDays(clamped);
  };

  const handleDriverDays = (nextVal: number) => {
    const clamped = Math.max(1, Math.min(30, Math.floor(nextVal || 1)));
    setDriverDays(clamped);
  };

  const routeLabels = allWaypoints.map((w) => w.label);

  const waUrl = allConsented
    ? buildEstimatorWhatsAppUrl({
        whatsappNumber: SITE_CONFIG.whatsappNumber,
        estimate,
        routeLabels,
        customerName: customerName.trim() || undefined,
        usageDate: usageDate || undefined,
        consentMeta: {
          bookingRefId: consent.bookingRefId,
          termsVersion: consent.termsVersion,
          mouVersion: consent.mouVersion,
        },
      })
    : null;

  const simpleWaUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    isId
      ? `Halo Sahabat Holiday, saya ingin konfirmasi estimasi tarif tol dan biaya BBM untuk rute: ${routeLabels.join(' → ')} (${activeVehicle.name}).`
      : `Hello Sahabat Holiday, I would like to confirm toll tariffs and fuel estimates for the route: ${routeLabels.join(' → ')} (${activeVehicle.name}).`,
  )}`;

  const dataStatusLabel = (status: FuelDataset['dataStatus']) => {
    if (status === 'live_verified') return isId ? 'Terverifikasi Langsung' : 'Live Verified';
    if (status === 'stale') return isId ? 'Perlu Pembaruan' : 'Stale / Verify';
    return isId ? 'Referensi Resmi Tersimpan' : 'Cached Official Reference';
  };

  return (
    <>
      <PageHeader
        locale={locale}
        kicker={isId ? 'Kalkulator Rute, BBM & Tol Resmi' : 'Official Route, Fuel & Toll Calculator'}
        title={isId ? 'Estimasi Otomatis BBM & Tarif Tol' : 'Automated Fuel & Toll Estimator'}
        subtitle={
          isId
            ? 'Hitung estimasi biaya BBM dan tarif tol berdasarkan jaringan jalan raya aktual dari Malang menggunakan referensi harga resmi Pertamina & BPJT.'
            : 'Estimate fuel (BBM) and toll charges based on actual road-network routes from Malang using official Pertamina & BPJT reference rates.'
        }
        currentLabel={isId ? 'Estimasi Rental' : 'Rental Estimator'}
        variant="charcoal"
        onNavigateHome={() => onNavigateView('home')}
      />

      <section className="bg-[#F4F6F7] py-12 lg:py-16 border-b border-[#C9D0D5]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 space-y-10">
          {/* Quick Route Scenario Presets */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#C9D0D5]">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#303840]">
                {isId ? 'Skenario Rute Populer dari Malang' : 'Popular Route Scenarios from Malang'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  {
                    id: 'juanda',
                    label: isId ? 'Malang → Bandara Juanda (Tol)' : 'Malang → Juanda Airport (Toll)',
                    fromId: 'stasiun-malang',
                    toId: 'bandara-juanda',
                  },
                  {
                    id: 'batu',
                    label: isId ? 'Malang → Kota Batu (Non-Tol)' : 'Malang → Kota Batu (Non-Toll)',
                    fromId: 'stasiun-malang',
                    toId: 'kota-batu',
                  },
                  {
                    id: 'surabaya',
                    label: isId ? 'Malang → Surabaya Pusat' : 'Malang → Surabaya Center',
                    fromId: 'stasiun-malang',
                    toId: 'surabaya-tunjungan',
                  },
                  {
                    id: 'bromo',
                    label: isId ? 'Malang → Bromo (Cemoro Lawang)' : 'Malang → Bromo (Cemoro Lawang)',
                    fromId: 'stasiun-malang',
                    toId: 'bromo-cemoro',
                  },
                  {
                    id: 'balekambang',
                    label: isId ? 'Malang → Pantai Balekambang' : 'Malang → Balekambang Beach',
                    fromId: 'alun-alun-malang',
                    toId: 'pantai-balekambang',
                  },
                ].map((scenario) => (
                  <button
                    key={scenario.id}
                    type="button"
                    data-preset-route={scenario.id}
                    onClick={() => {
                      const fromPlace = PRESET_LOCATIONS.find((p) => p.id === scenario.fromId)!;
                      const toPlace = PRESET_LOCATIONS.find((p) => p.id === scenario.toId)!;
                      setPickup(presetToWaypoint(fromPlace, locale));
                      setDestination(presetToWaypoint(toPlace, locale));
                      setAdditionalStops([]);
                    }}
                    className="px-3.5 py-2 bg-white border border-[#C9D0D5] hover:border-[#15191D] text-[12px] font-medium text-[#15191D] cursor-pointer transition-colors"
                  >
                    {scenario.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                void calculateRoadRoute(allWaypoints);
                void loadReferenceDatasets();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#15191D] hover:bg-[#15191D] hover:text-white text-[#15191D] text-[11px] font-semibold tracking-[0.12em] uppercase cursor-pointer transition-colors shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${routeLoading || refLoading ? 'animate-spin' : ''}`} />
              <span>{isId ? 'Hitung Ulang Rute' : 'Recalculate Route'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: Controls */}
            <div className="xl:col-span-5 space-y-6">
              <div className="bg-white border border-[#C9D0D5] p-6 sm:p-7 space-y-5">
                <div className="flex items-center gap-2 border-b border-[#E5E9EC] pb-3">
                  <Calculator className="w-4 h-4 text-[#15191D]" />
                  <h2 className="font-display text-[20px] font-medium text-[#15191D]">
                    {isId ? 'Parameter Kendaraan & Rute' : 'Vehicle & Route Parameters'}
                  </h2>
                </div>

                {/* Vehicle Selector */}
                <div>
                  <label
                    htmlFor="est-vehicle"
                    className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5"
                  >
                    {isId ? 'Pilih Armada (Dengan Driver)' : 'Select Vehicle (With Driver)'}
                  </label>
                  <select
                    id="est-vehicle"
                    data-est-vehicle="true"
                    value={activeVehicle.slug}
                    onChange={(e) => setSelectedSlug(e.target.value as VehicleSlug)}
                    className="w-full h-11 px-3.5 bg-[#F4F6F7] border border-[#C9D0D5] focus:border-[#15191D] focus:outline-none text-[13px] font-medium text-[#15191D]"
                  >
                    {bookableVehicles.map((v) => {
                      const rateLabel =
                        v.pricing.priceMode === 'call_me' || v.pricing.dailyRate <= 0
                          ? isId
                            ? 'Konfirmasi WA'
                            : 'Confirm WA'
                          : `${isId ? 'Mulai' : 'From'} ${formatCompactRupiah(v.pricing.dailyRate, locale)}/${isId ? 'hari' : 'day'}`;
                      return (
                        <option key={v.slug} value={v.slug}>
                          {v.name} ({rateLabel})
                        </option>
                      );
                    })}
                  </select>
                  <p className="mt-1.5 text-[11px] text-[#303840]/80">
                    {vehicleFuelConfig.tollClassNote[locale]}
                  </p>
                  {comingSoonVehicles.length > 0 && (
                    <p className="mt-1 text-[11px] text-[#303840]/70">
                      {isId
                        ? `Tidak termasuk unit Coming Soon: ${comingSoonVehicles.map((v) => v.name).join(', ')}.`
                        : `Excludes Coming Soon units: ${comingSoonVehicles.map((v) => v.name).join(', ')}.`}
                    </p>
                  )}
                </div>

                {/* Fuel Type & Optional Consumption Override */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-8">
                    <label
                      htmlFor="est-fuel"
                      className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5"
                    >
                      {isId ? 'Jenis BBM (Jawa Timur)' : 'Fuel Type (East Java)'}
                    </label>
                    <select
                      id="est-fuel"
                      data-est-fuel="true"
                      value={fuelProductId}
                      onChange={(e) => setFuelProductId(e.target.value as FuelProductId)}
                      className="w-full h-11 px-3 bg-[#F4F6F7] border border-[#C9D0D5] focus:border-[#15191D] focus:outline-none text-[13px] font-medium text-[#15191D]"
                    >
                      {supportedFuels.map((fp) => {
                        const priceRec = fuelDataset.prices.find((p) => p.productId === fp.id);
                        return (
                          <option key={fp.id} value={fp.id}>
                            {fp.name}{priceRec ? ` — ${formatCompactRupiah(priceRec.pricePerLiter, locale)}/L` : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="sm:col-span-4">
                    <label
                      htmlFor="est-kml"
                      className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5"
                    >
                      {isId ? 'Est. km/L' : 'Est. km/L'}
                    </label>
                    <input
                      id="est-kml"
                      type="number"
                      min={3}
                      max={40}
                      step="0.5"
                      value={customKmInput}
                      onChange={(e) => setCustomKmInput(e.target.value)}
                      placeholder={
                        vehicleFuelConfig.estimatedKmPerLiter !== null
                          ? String(vehicleFuelConfig.estimatedKmPerLiter)
                          : isId
                            ? 'Manual'
                            : 'Manual'
                      }
                      className="w-full h-11 px-3 bg-[#F4F6F7] border border-[#C9D0D5] focus:border-[#15191D] focus:outline-none font-mono-num text-[13px] text-[#15191D] placeholder:text-[#A5B2BB]"
                    />
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-[#303840]/85 bg-[#F4F6F7] border border-[#E5E9EC] p-3">
                  {vehicleFuelConfig.consumptionNote[locale]}
                </p>

                {/* Route Direction & Toll Preference */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5">
                      {isId ? 'Pilihan Perjalanan' : 'Trip Direction'}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['one_way', 'round_trip'] as const).map((dir) => {
                        const active = tripDirection === dir;
                        return (
                          <button
                            key={dir}
                            type="button"
                            data-est-direction={dir}
                            aria-pressed={active}
                            onClick={() => setTripDirection(dir)}
                            className={`py-2.5 px-2 border text-[11px] font-semibold tracking-[0.04em] uppercase cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#15191D] text-white border-[#15191D]'
                                : 'bg-[#F4F6F7] text-[#15191D] border-[#C9D0D5] hover:border-[#15191D]'
                            }`}
                          >
                            {getTripDirectionLabel(dir, locale)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5">
                      {isId ? 'Preferensi Jalan Tol' : 'Toll Road Option'}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { val: true, label: isId ? 'Via Tol' : 'Use Toll' },
                        { val: false, label: isId ? 'Non-Tol' : 'No Toll' },
                      ].map((opt) => {
                        const active = preferTollRoad === opt.val;
                        return (
                          <button
                            key={String(opt.val)}
                            type="button"
                            data-est-toll-mode={opt.val ? 'toll' : 'non_toll'}
                            aria-pressed={active}
                            onClick={() => setPreferTollRoad(opt.val)}
                            className={`py-2.5 px-2 border text-[11px] font-semibold tracking-[0.04em] uppercase cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#15191D] text-white border-[#15191D]'
                                : 'bg-[#F4F6F7] text-[#15191D] border-[#C9D0D5] hover:border-[#15191D]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Pickup & Main Destination Search */}
                <div className="space-y-4 pt-1">
                  <PlaceSearchInput
                    id="est-pickup"
                    label={isId ? 'Titik Penjemputan' : 'Pickup Point'}
                    locale={locale}
                    valueLabel={pickup.label}
                    placeholder={isId ? 'Cari hotel, stasiun, atau alamat…' : 'Search hotel, station, or address…'}
                    onSelect={setPickup}
                  />

                  <PlaceSearchInput
                    id="est-destination"
                    label={isId ? 'Tujuan Utama' : 'Main Destination'}
                    locale={locale}
                    valueLabel={destination.label}
                    placeholder={isId ? 'Cari bandara, wisata, atau kota…' : 'Search airport, attraction, or city…'}
                    onSelect={setDestination}
                  />

                  {/* Additional Stops */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840]">
                        {isId ? `Tujuan Tambahan (${additionalStops.length}/4)` : `Additional Stops (${additionalStops.length}/4)`}
                      </span>
                      {additionalStops.length < 4 && (
                        <button
                          type="button"
                          onClick={() => {
                            const preset = PRESET_LOCATIONS.find(
                              (p) =>
                                p.id === 'museum-angkut' &&
                                !additionalStops.some((s) => s.label === p.name[locale]),
                            ) || PRESET_LOCATIONS[1];
                            setAdditionalStops((prev) => [...prev, presetToWaypoint(preset, locale)]);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15191D] hover:text-[#303840] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{isId ? 'Tambah Titik' : 'Add Stop'}</span>
                        </button>
                      )}
                    </div>
                    {additionalStops.map((stop, idx) => (
                      <div key={`${stop.label}-${idx}`} className="flex items-end gap-2">
                        <div className="flex-1 min-w-0">
                          <PlaceSearchInput
                            id={`est-stop-${idx}`}
                            label={`${isId ? 'Singgah' : 'Stop'} ${idx + 1}`}
                            locale={locale}
                            valueLabel={stop.label}
                            placeholder={isId ? 'Cari titik singgah…' : 'Search stop…'}
                            onSelect={(wp) =>
                              setAdditionalStops((prev) =>
                                prev.map((existing, i) => (i === idx ? wp : existing)),
                              )
                            }
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setAdditionalStops((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={isId ? 'Hapus titik singgah' : 'Remove stop'}
                          className="h-11 w-11 border border-[#C9D0D5] hover:border-[#15191D] text-[#303840] hover:text-[#15191D] inline-flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Duration & Optional Extras */}
                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <label
                      htmlFor="est-rental-days"
                      className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5"
                    >
                      {isId ? 'Hari Rental' : 'Rental Days'}
                    </label>
                    <div className="flex items-center border border-[#C9D0D5] bg-[#F4F6F7]">
                      <button
                        type="button"
                        onClick={() => handleRentalDays(rentalDays - 1)}
                        className="w-10 h-11 inline-flex items-center justify-center hover:bg-[#DFE4E8] cursor-pointer"
                        aria-label={isId ? 'Kurangi hari rental' : 'Decrease rental days'}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        id="est-rental-days"
                        type="number"
                        min={1}
                        max={30}
                        value={rentalDays}
                        onChange={(e) => handleRentalDays(Number(e.target.value))}
                        className="flex-1 min-w-0 bg-transparent text-center font-mono-num text-[14px] font-semibold text-[#15191D] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleRentalDays(rentalDays + 1)}
                        className="w-10 h-11 inline-flex items-center justify-center hover:bg-[#DFE4E8] cursor-pointer"
                        aria-label={isId ? 'Tambah hari rental' : 'Increase rental days'}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="est-driver-days"
                      className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5"
                    >
                      {isId ? 'Hari Driver' : 'Driver Days'}
                    </label>
                    <div className="flex items-center border border-[#C9D0D5] bg-[#F4F6F7]">
                      <button
                        type="button"
                        onClick={() => handleDriverDays(driverDays - 1)}
                        className="w-10 h-11 inline-flex items-center justify-center hover:bg-[#DFE4E8] cursor-pointer"
                        aria-label={isId ? 'Kurangi hari driver' : 'Decrease driver days'}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        id="est-driver-days"
                        type="number"
                        min={1}
                        max={30}
                        value={driverDays}
                        onChange={(e) => handleDriverDays(Number(e.target.value))}
                        className="flex-1 min-w-0 bg-transparent text-center font-mono-num text-[14px] font-semibold text-[#15191D] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleDriverDays(driverDays + 1)}
                        className="w-10 h-11 inline-flex items-center justify-center hover:bg-[#DFE4E8] cursor-pointer"
                        aria-label={isId ? 'Tambah hari driver' : 'Increase driver days'}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="est-extra-km"
                      className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5"
                    >
                      {isId ? 'Jarak Tambahan (km)' : 'Extra Distance (km)'}
                    </label>
                    <input
                      id="est-extra-km"
                      type="number"
                      min={0}
                      max={1000}
                      value={extraDistanceInput}
                      onChange={(e) => setExtraDistanceInput(e.target.value)}
                      className="w-full h-11 px-3 bg-[#F4F6F7] border border-[#C9D0D5] focus:border-[#15191D] focus:outline-none font-mono-num text-[13px] text-[#15191D]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="est-parking"
                      className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5"
                    >
                      {isId ? 'Parkir Manual (Rp, Opsional)' : 'Manual Parking (Rp, Optional)'}
                    </label>
                    <input
                      id="est-parking"
                      type="text"
                      inputMode="numeric"
                      value={parkingInput}
                      onChange={(e) => setParkingInput(e.target.value)}
                      placeholder={isId ? 'Kosongkan bila belum pasti' : 'Leave blank if unknown'}
                      className="w-full h-11 px-3 bg-[#F4F6F7] border border-[#C9D0D5] focus:border-[#15191D] focus:outline-none font-mono-num text-[13px] text-[#15191D] placeholder:text-[#A5B2BB]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="est-name"
                      className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5"
                    >
                      {isId ? 'Nama Anda (Opsional)' : 'Your Name (Optional)'}
                    </label>
                    <input
                      id="est-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={isId ? 'Untuk pesan WhatsApp' : 'For WhatsApp summary'}
                      className="w-full h-11 px-3 bg-[#F4F6F7] border border-[#C9D0D5] focus:border-[#15191D] focus:outline-none text-[13px] text-[#15191D] placeholder:text-[#A5B2BB]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="est-date"
                      className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#303840] mb-1.5"
                    >
                      {isId ? 'Tanggal Pakai (Opsional)' : 'Travel Date (Optional)'}
                    </label>
                    <input
                      id="est-date"
                      type="date"
                      value={usageDate}
                      onChange={(e) => setUsageDate(e.target.value)}
                      className="w-full h-11 px-3 bg-[#F4F6F7] border border-[#C9D0D5] focus:border-[#15191D] focus:outline-none text-[13px] text-[#15191D]"
                    />
                  </div>
                </div>
              </div>

              {/* Official Data Freshness & Source Card */}
              <div className="bg-white border border-[#C9D0D5] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-[#E5E9EC] pb-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#15191D]" />
                    <h3 className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#15191D]">
                      {isId ? 'Sumber Referensi Data Resmi' : 'Official Data Reference Sources'}
                    </h3>
                  </div>
                  <span className="text-[10px] font-semibold tracking-[0.12em] uppercase px-2 py-0.5 bg-[#F4F6F7] border border-[#C9D0D5] text-[#303840]">
                    {dataStatusLabel(fuelDataset.dataStatus)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
                  <div className="bg-[#F4F6F7] p-3 border border-[#E5E9EC] space-y-1">
                    <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#303840]">
                      <Fuel className="w-3 h-3" />
                      <span>{isId ? 'Harga BBM Terakhir Diperbarui' : 'Fuel Price Last Updated'}</span>
                    </p>
                    <p className="font-mono-num text-[12px] font-semibold text-[#15191D]">
                      {formatIndonesianDateTime(fuelDataset.lastUpdatedIso, locale)}
                    </p>
                    <p className="text-[11px] text-[#303840]/80">
                      {isId ? 'Berlaku:' : 'Effective:'} {formatEffectiveDate(fuelDataset.effectiveDate, locale)} · {fuelDataset.province}
                    </p>
                  </div>

                  <div className="bg-[#F4F6F7] p-3 border border-[#E5E9EC] space-y-1">
                    <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#303840]">
                      <Clock className="w-3 h-3" />
                      <span>{isId ? 'Tarif Tol Terakhir Diperbarui' : 'Toll Tariff Last Updated'}</span>
                    </p>
                    <p className="font-mono-num text-[12px] font-semibold text-[#15191D]">
                      {formatIndonesianDateTime(tollDataset.lastUpdatedIso, locale)}
                    </p>
                    <p className="text-[11px] text-[#303840]/80">
                      {isId ? 'Berlaku:' : 'Effective:'} {formatEffectiveDate(tollDataset.effectiveDate, locale)} · {isId ? 'Jawa Timur' : 'East Java'}
                    </p>
                  </div>
                </div>

                {fuelDataset.warningMessage && (
                  <p className="text-[11px] leading-relaxed text-[#303840] bg-[#F4F6F7] border-l-2 border-[#303840] pl-3 py-1">
                    {fuelDataset.warningMessage[locale]}
                  </p>
                )}

                <div className="space-y-1.5 text-[12px]">
                  <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#303840]">
                    {isId ? 'Tautan Sumber Resmi' : 'Official Portal Links'}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                    {[...fuelDataset.sourceUrls, ...tollDataset.sourceUrls]
                      .filter((src, idx, arr) => arr.findIndex((x) => x.url === src.url) === idx)
                      .map((src) => (
                        <a
                          key={src.url}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#15191D] hover:text-[#303840] underline underline-offset-2 text-[11px]"
                        >
                          <span>{src.name}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Map, Tables, 3-Part Totals, Disclaimer & Consent */}
            <div className="xl:col-span-7 space-y-6">
              {/* Interactive Leaflet Map */}
              <RouteMapPreview
                locale={locale}
                waypoints={allWaypoints}
                geometry={routeResult?.geometry || []}
                oneWayDistanceKm={estimate.oneWayDistanceKm}
                oneWayDurationMinutes={routeResult?.oneWayDurationMinutes ?? null}
                tripDistanceKm={estimate.totalDistanceKm}
                tollRoadNames={
                  estimate.tolls.segments.length > 0
                    ? estimate.tolls.segments.map((s) => s.name)
                    : routeResult?.tollRoadNamesDetected || []
                }
                loading={routeLoading}
                errorMessage={routeError}
              />

              {/* 7-Row Cost Breakdown Table */}
              <div className="bg-white border border-[#C9D0D5] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#C9D0D5] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#303840]">
                      {isId ? 'Rincian Komponen Estimasi' : 'Estimate Component Breakdown'}
                    </p>
                    <h2 className="font-display text-[22px] font-medium text-[#15191D]">
                      {isId ? 'Estimasi Biaya Perjalanan & Rental' : 'Estimated Rental & Travel Costs'}
                    </h2>
                  </div>
                  <span className="text-[11px] font-mono-num text-[#303840]">
                    {activeVehicle.name} · {getTripDirectionLabel(tripDirection, locale)}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px] border-collapse">
                    <thead className="bg-[#F4F6F7] border-b border-[#C9D0D5] text-[10px] font-semibold tracking-[0.14em] uppercase text-[#303840]">
                      <tr>
                        <th scope="col" className="py-3 px-5">{isId ? 'Komponen' : 'Component'}</th>
                        <th scope="col" className="py-3 px-4">{isId ? 'Dasar Perhitungan / Status' : 'Basis / Status'}</th>
                        <th scope="col" className="py-3 px-5 text-right">{isId ? 'Estimasi' : 'Estimate'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E9EC]">
                      <tr>
                        <td className="py-3.5 px-5 font-medium text-[#15191D]">
                          {isId ? '1. Rental kendaraan' : '1. Vehicle rental'}
                        </td>
                        <td className="py-3.5 px-4 text-[#303840] text-[12px]">
                          {estimate.isCallMeVehicle
                            ? isId
                              ? `${estimate.rentalDays} hari · Tarif dikonfirmasi via WhatsApp`
                              : `${estimate.rentalDays} day(s) · Rate confirmed via WhatsApp`
                            : `${estimate.rentalDays} ${isId ? 'hari' : 'day(s)'} × ${formatCompactRupiah(activeVehicle.pricing.dailyRate, locale)} (${isId ? 'harga mulai' : 'starting rate'})`}
                        </td>
                        <td
                          data-row-rental="true"
                          className="py-3.5 px-5 text-right font-mono-num font-semibold text-[#15191D] whitespace-nowrap"
                        >
                          {estimate.rentalSubtotal !== null
                            ? formatCompactRupiah(estimate.rentalSubtotal, locale)
                            : isId
                              ? 'Konfirmasi WA'
                              : 'Confirm WA'}
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3.5 px-5 font-medium text-[#15191D]">
                          {isId ? '2. Driver' : '2. Driver'}
                        </td>
                        <td className="py-3.5 px-4 text-[#303840] text-[12px]">
                          {`${estimate.driverDays} ${isId ? 'hari' : 'day(s)'} × ${formatCompactRupiah(DRIVER_FEE_PER_DAY, locale)}`}
                        </td>
                        <td
                          data-row-driver="true"
                          className="py-3.5 px-5 text-right font-mono-num font-semibold text-[#15191D] whitespace-nowrap"
                        >
                          {formatCompactRupiah(estimate.driverSubtotal, locale)}
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3.5 px-5 font-medium text-[#15191D]">
                          {isId ? '3. Estimasi biaya BBM' : '3. Estimated fuel (BBM)'}
                        </td>
                        <td className="py-3.5 px-4 text-[#303840] text-[12px]">
                          {estimate.fuel.status === 'estimated' &&
                          estimate.fuel.estimatedLiters !== null &&
                          estimate.fuel.totalDistanceKm !== null
                            ? `${estimate.fuel.fuelProductName} (${formatCompactRupiah(estimate.fuel.pricePerLiter, locale)}/L) · ${estimate.fuel.totalDistanceKm.toFixed(1)} km ÷ ${estimate.fuel.estimatedKmPerLiter} km/L = ${estimate.fuel.estimatedLiters.toFixed(2)} L`
                            : estimate.fuel.statusLabel}
                        </td>
                        <td
                          data-row-fuel="true"
                          className="py-3.5 px-5 text-right font-mono-num font-semibold text-[#15191D] whitespace-nowrap"
                        >
                          {estimate.fuel.estimatedFuelCost !== null
                            ? formatCompactRupiah(estimate.fuel.estimatedFuelCost, locale)
                            : isId
                              ? 'Menunggu data'
                              : 'Pending'}
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3.5 px-5 font-medium text-[#15191D]">
                          {isId ? '4. Estimasi tarif tol' : '4. Estimated toll tariff'}
                        </td>
                        <td className="py-3.5 px-4 text-[#303840] text-[12px]">
                          {estimate.tolls.statusLabel}
                        </td>
                        <td
                          data-row-toll="true"
                          className="py-3.5 px-5 text-right font-mono-num font-semibold text-[#15191D] whitespace-nowrap"
                        >
                          {estimate.tolls.status === 'estimated' && estimate.tolls.totalTollCost !== null
                            ? formatCompactRupiah(estimate.tolls.totalTollCost, locale)
                            : estimate.tolls.status === 'no_toll'
                              ? 'Rp0'
                              : isId
                                ? 'Konfirmasi WA'
                                : 'Confirm WA'}
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3.5 px-5 font-medium text-[#15191D]">
                          {isId ? '5. Parkir' : '5. Parking'}
                        </td>
                        <td className="py-3.5 px-4 text-[#303840] text-[12px]">
                          {estimate.parkingStatusLabel}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono-num font-semibold text-[#15191D] whitespace-nowrap">
                          {estimate.parkingAmount !== null
                            ? formatCompactRupiah(estimate.parkingAmount, locale)
                            : isId
                              ? 'Tarif aktual'
                              : 'Actual fee'}
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3.5 px-5 font-medium text-[#15191D]">
                          {isId ? '6. Pickup / drop-off Batu' : '6. Kota Batu pickup/drop-off'}
                        </td>
                        <td className="py-3.5 px-4 text-[#303840] text-[12px]">
                          {estimate.batuAreaFee > 0
                            ? isId
                              ? 'Rp250.000 per arah melibatkan wilayah Kota Batu'
                              : 'Rp250,000 per leg involving Kota Batu area'
                            : isId
                              ? 'Tidak berlaku untuk rute ini'
                              : 'Not applicable to this route'}
                        </td>
                        <td
                          data-row-batu="true"
                          className="py-3.5 px-5 text-right font-mono-num font-semibold text-[#15191D] whitespace-nowrap"
                        >
                          {formatCompactRupiah(estimate.batuAreaFee, locale)}
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3.5 px-5 font-medium text-[#15191D]">
                          {isId ? '7. Biaya layanan booking' : '7. Booking service fee'}
                        </td>
                        <td className="py-3.5 px-4 text-[#303840] text-[12px]">
                          {isId
                            ? 'Terpisah dari DP 50% · non-refundable'
                            : 'Separate from 50% DP · non-refundable'}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono-num font-semibold text-[#15191D] whitespace-nowrap">
                          {isId ? 'Mulai ' : 'From '}
                          {formatCompactRupiah(estimate.bookingServiceFee, locale)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Toll Segments Detail Table */}
              <div
                data-toll-section="true"
                className="bg-white border border-[#C9D0D5] overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-[#C9D0D5] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <RouteIcon className="w-4 h-4 text-[#15191D]" />
                    <h3 className="font-display text-[19px] font-medium text-[#15191D]">
                      {isId ? 'Rincian Ruas Tol Terdeteksi' : 'Detected Toll Segments'}
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono-num px-2 py-0.5 bg-[#F4F6F7] border border-[#C9D0D5] text-[#15191D]">
                    {isId ? `Golongan ${estimate.tolls.vehicleClass}` : `Class ${estimate.tolls.vehicleClass}`}
                  </span>
                </div>

                {estimate.tolls.status === 'estimated' && estimate.tolls.segments.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[12px] border-collapse">
                      <thead className="bg-[#F4F6F7] border-b border-[#C9D0D5] text-[10px] font-semibold tracking-[0.12em] uppercase text-[#303840]">
                        <tr>
                          <th scope="col" className="py-2.5 px-5">{isId ? 'Ruas & Operator' : 'Corridor & Operator'}</th>
                          <th scope="col" className="py-2.5 px-4">{isId ? 'Gerbang Masuk – Keluar' : 'Entry – Exit'}</th>
                          <th scope="col" className="py-2.5 px-4 text-right">{isId ? '1 Arah' : 'One-Way'}</th>
                          <th scope="col" className="py-2.5 px-5 text-right">{isId ? 'Total Rute' : 'Trip Tariff'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E9EC]">
                        {estimate.tolls.segments.map((seg) => (
                          <tr key={seg.id}>
                            <td className="py-3 px-5">
                              <p className="font-semibold text-[#15191D]">{seg.name}</p>
                              <a
                                href={seg.operatorUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-[#303840] hover:underline"
                              >
                                <span>{seg.operator}</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            </td>
                            <td className="py-3 px-4 text-[#303840]">
                              {seg.entryGate} → {seg.exitGate}
                              <span className="block text-[10px] text-[#303840]/75">
                                {isId ? 'Berlaku' : 'Eff.'} {seg.effectiveDate}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right font-mono-num text-[#303840] whitespace-nowrap">
                              {formatCompactRupiah(seg.oneWayTariff, locale)}
                            </td>
                            <td className="py-3 px-5 text-right font-mono-num font-semibold text-[#15191D] whitespace-nowrap">
                              {formatCompactRupiah(seg.tripTariff, locale)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px]">
                    <div className="flex items-start gap-2.5">
                      {estimate.tolls.status === 'unavailable' ? (
                        <AlertTriangle className="w-4 h-4 text-[#303840] shrink-0 mt-0.5" />
                      ) : (
                        <Info className="w-4 h-4 text-[#303840] shrink-0 mt-0.5" />
                      )}
                      <p data-toll-status-msg="true" className="text-[#303840]">
                        {estimate.tolls.statusLabel}
                      </p>
                    </div>
                    {estimate.tolls.status === 'unavailable' && (
                      <a
                        href={simpleWaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#15191D] text-white text-[11px] font-semibold uppercase tracking-[0.1em] shrink-0"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{isId ? 'Tanya Admin WA' : 'Ask Admin WA'}</span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* 3 DISTINCT TOTAL SECTIONS: A, B, C */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-[#C9D0D5] p-5 space-y-1.5">
                  <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#303840]">
                    {isId ? 'A. Estimasi biaya yang sudah diketahui' : 'A. Known base charges'}
                  </p>
                  <p
                    data-total-section-a="true"
                    className="font-mono-num text-[22px] font-semibold text-[#15191D]"
                  >
                    {estimate.knownBaseSubtotal !== null
                      ? formatCompactRupiah(estimate.knownBaseSubtotal, locale)
                      : isId
                        ? 'Konfirmasi WA'
                        : 'Confirm WA'}
                  </p>
                  <p className="text-[11px] text-[#303840]/85 leading-snug">
                    {isId
                      ? 'Sewa unit + driver + biaya wilayah Batu (jika ada).'
                      : 'Rental + driver + Kota Batu fee (if applicable).'}
                  </p>
                </div>

                <div className="bg-white border border-[#C9D0D5] p-5 space-y-1.5">
                  <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#303840]">
                    {isId ? 'B. Estimasi biaya perjalanan' : 'B. Estimated travel costs'}
                  </p>
                  <p
                    data-total-section-b="true"
                    className="font-mono-num text-[22px] font-semibold text-[#15191D]"
                  >
                    {estimate.knownTravelSubtotal !== null
                      ? formatCompactRupiah(estimate.knownTravelSubtotal, locale)
                      : isId
                        ? 'Menunggu data'
                        : 'Pending'}
                  </p>
                  <p className="text-[11px] text-[#303840]/85 leading-snug">
                    {isId
                      ? 'Estimasi BBM + tol terdeteksi + parkir manual (bila diisi).'
                      : 'Estimated fuel + detected tolls + manual parking (if entered).'}
                  </p>
                </div>

                <div className="bg-[#15191D] text-white p-5 space-y-1.5">
                  <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#C9D0D5]">
                    {isId ? 'C. Perkiraan Total Biaya' : 'C. Estimated Total Cost'}
                  </p>
                  <p
                    data-total-section-c="true"
                    className="font-mono-num text-[24px] font-semibold text-white"
                  >
                    {estimate.estimatedCombinedTotal !== null
                      ? formatCompactRupiah(estimate.estimatedCombinedTotal, locale)
                      : isId
                        ? 'Konfirmasi WA'
                        : 'Confirm WA'}
                  </p>
                  <p className="text-[11px] text-[#C9D0D5] leading-snug">
                    {estimate.hasMissingComponents
                      ? isId
                        ? `Sementara · belum mencakup: ${estimate.missingComponentLabels.join(', ')}`
                        : `Provisional · pending: ${estimate.missingComponentLabels.join(', ')}`
                      : isId
                        ? 'Belum termasuk jasa booking (terpisah).'
                        : 'Excludes separate booking service fee.'}
                  </p>
                </div>
              </div>

              {/* DP 50% Notice + Booking Consent Gate + WhatsApp Action */}
              <div className="bg-[#15191D] text-white p-6 sm:p-8 space-y-6">
                <div className="border-b border-white/15 pb-5 space-y-3">
                  <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#C9D0D5]">
                    {isId ? 'Ketentuan DP 50% & Pembayaran Awal' : '50% DP & Initial Payment Terms'}
                  </p>
                  {estimate.provisionalDpAmount !== null && estimate.provisionalInitialPayment !== null ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.1em] text-[#A5B2BB]">
                          {isId ? 'DP 50% (Sementara)' : '50% DP (Provisional)'}
                        </p>
                        <p className="font-mono-num text-[18px] font-semibold text-white">
                          {formatCompactRupiah(estimate.provisionalDpAmount, locale)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.1em] text-[#A5B2BB]">
                          {isId ? 'DP + Jasa Booking' : 'DP + Booking Fee'}
                        </p>
                        <p className="font-mono-num text-[18px] font-semibold text-white">
                          {formatCompactRupiah(estimate.provisionalInitialPayment, locale)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.1em] text-[#A5B2BB]">
                          {isId ? 'Sisa Sementara' : 'Provisional Balance'}
                        </p>
                        <p className="font-mono-num text-[18px] font-semibold text-white">
                          {estimate.provisionalRemainingPayment !== null
                            ? formatCompactRupiah(estimate.provisionalRemainingPayment, locale)
                            : '—'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[13px] text-[#DFE4E8]">
                      {isId
                        ? 'Nominal DP 50% final menunggu konfirmasi tarif unit & biaya perjalanan melalui WhatsApp.'
                        : 'Final 50% DP awaits confirmation of vehicle rate & travel costs via WhatsApp.'}
                    </p>
                  )}
                  <p className="text-[12px] leading-relaxed text-[#F4D9A0]">
                    {estimate.dpNotice}
                  </p>
                </div>

                {/* Mandatory 3-checkbox Consent Gate */}
                <BookingConsentGate
                  locale={locale}
                  consent={consent}
                  idPrefix="auto-estimator"
                  onToggleTerms={handleToggleTerms}
                  onToggleMou={handleToggleMou}
                  onToggleFuelTerms={handleToggleFuelTerms}
                  onOpenDoc={setOpenLegalDoc}
                />

                {allConsented && waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-auto-estimator-submit="whatsapp"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-white hover:bg-[#DFE4E8] text-[#15191D] text-[12px] font-bold tracking-[0.1em] uppercase transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>
                      {isId
                        ? 'Kirim Estimasi & Konfirmasi via WhatsApp'
                        : 'Send Estimate & Confirm via WhatsApp'}
                    </span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    data-auto-estimator-submit="whatsapp"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#303840] text-[#A5B2BB] border border-white/15 text-[12px] font-bold tracking-[0.1em] uppercase cursor-not-allowed"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>
                      {isId
                        ? 'Centang 3 Persetujuan untuk Lanjut WhatsApp'
                        : 'Agree to All 3 Terms to Continue on WhatsApp'}
                    </span>
                  </button>
                )}
              </div>

              {/* Mandatory Verbatim Disclaimer */}
              <div
                data-mandatory-disclaimer="true"
                className="bg-white border border-[#C9D0D5] border-l-4 border-l-[#15191D] p-5 space-y-2"
              >
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#15191D]">
                  {isId ? 'Pemberitahuan Penting / Disclaimer Estimasi' : 'Important Estimate Disclaimer'}
                </p>
                <p className="text-[13px] leading-relaxed text-[#303840]">
                  {ESTIMATOR_MANDATORY_DISCLAIMER[locale]}
                </p>
              </div>

              {/* Related Page Links */}
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={buildAppRoute(locale, 'pricelist')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateView('pricelist');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-[#15191D] text-[#15191D] hover:bg-[#15191D] hover:text-white text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors"
                >
                  <span>{isId ? 'Lihat Pricelist' : 'View Pricelist'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href={buildAppRoute(locale, 'booking')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateView('booking');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-[#C9D0D5] hover:border-[#15191D] text-[#15191D] text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors"
                >
                  <span>{isId ? 'Formulir Booking Lengkap' : 'Full Booking Form'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href={buildAppRoute(locale, 'terms')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateView('terms');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 border border-[#A5B2BB] text-[#303840] hover:border-[#15191D] hover:text-[#15191D] text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors"
                >
                  <span>{isId ? 'Syarat & Ketentuan' : 'Terms & Conditions'}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <LegalDocumentModal
        docKind={openLegalDoc}
        locale={locale}
        onClose={() => setOpenLegalDoc(null)}
        mouSummary={{
          bookingRefId: consent.bookingRefId,
          customerName: customerName.trim() || undefined,
          vehicleName: activeVehicle.name,
          orderDate: new Date().toISOString().slice(0, 10),
          usageDate: usageDate || undefined,
          pickupLocation: pickup.label,
          destination: destination.label,
          travelRoute: `${getTripDirectionLabel(tripDirection, locale)} · ${routeLabels.join(' → ')}${
            estimate.totalDistanceKm !== null ? ` (${estimate.totalDistanceKm.toFixed(1)} km)` : ''
          }`,
          rentalCostLabel:
            estimate.rentalSubtotal !== null
              ? `${formatCompactRupiah(estimate.rentalSubtotal, locale)} (${estimate.rentalDays} ${isId ? 'hari' : 'day(s)'})`
              : isId
                ? 'Konfirmasi via WhatsApp'
                : 'Confirm via WhatsApp',
          driverCostLabel: `${formatCompactRupiah(estimate.driverSubtotal, locale)} (${estimate.driverDays} ${isId ? 'hari' : 'day(s)'})`,
          fuelEstimateLabel:
            estimate.fuel.estimatedFuelCost !== null
              ? `${formatCompactRupiah(estimate.fuel.estimatedFuelCost, locale)} (${estimate.fuel.fuelProductName}, ~${estimate.fuel.estimatedLiters?.toFixed(2)} L)`
              : estimate.fuel.statusLabel,
          tollEstimateLabel:
            estimate.tolls.status === 'estimated' && estimate.tolls.totalTollCost !== null
              ? `${formatCompactRupiah(estimate.tolls.totalTollCost, locale)} (Gol. ${estimate.tolls.vehicleClass})`
              : estimate.tolls.statusLabel,
          parkingEstimateLabel:
            estimate.parkingAmount !== null
              ? formatCompactRupiah(estimate.parkingAmount, locale)
              : estimate.parkingStatusLabel,
          bookingFeeLabel: `${isId ? 'Mulai ' : 'From '}${formatCompactRupiah(estimate.bookingServiceFee, locale)}`,
          agreedTotalLabel:
            estimate.estimatedCombinedTotal !== null
              ? `${formatCompactRupiah(estimate.estimatedCombinedTotal, locale)} (${isId ? 'estimasi' : 'estimate'})`
              : isId
                ? 'Menunggu konfirmasi admin'
                : 'Awaiting admin confirmation',
          dpAmountLabel:
            estimate.provisionalDpAmount !== null
              ? `${formatCompactRupiah(estimate.provisionalDpAmount, locale)} (${isId ? '50% sementara' : '50% provisional'})`
              : isId
                ? 'Menunggu konfirmasi'
                : 'Awaiting confirmation',
          remainingPaymentLabel:
            estimate.provisionalRemainingPayment !== null
              ? formatCompactRupiah(estimate.provisionalRemainingPayment, locale)
              : isId
                ? 'Menunggu konfirmasi'
                : 'Awaiting confirmation',
          consentStatusLabel: allConsented
            ? isId
              ? `Disetujui 3/3 (${consent.bookingRefId})`
              : `Agreed 3/3 (${consent.bookingRefId})`
            : isId
              ? 'Menunggu persetujuan 3 checkbox'
              : 'Awaiting 3 consent checkboxes',
        }}
      />
    </>
  );
};
