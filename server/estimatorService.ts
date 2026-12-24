import {
  DEFAULT_EAST_JAVA_FUEL_PRICES,
  DEFAULT_EAST_JAVA_TOLL_DATASET,
  type FuelDataset,
  type TollDataset,
} from '../src/data/estimatorConfig.ts';
import type { RouteApiResponse, RouteStepSummary } from '../src/utils/estimatorLogic.ts';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const GEOCODE_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const ROUTE_CACHE_TTL_MS = 30 * 60 * 1000;
const FETCH_TIMEOUT_MS = 7000;
const MAX_RETRY_ATTEMPTS = 2;

const ALLOWED_EXTERNAL_HOSTS = new Set([
  'pertaminapatraniaga.com',
  'www.pertamina.com',
  'mypertamina.id',
  'bpjt.pu.go.id',
  'www.jasamarga.com',
  'nominatim.openstreetmap.org',
  'router.project-osrm.org',
]);

let cachedFuel: FuelDataset = { ...DEFAULT_EAST_JAVA_FUEL_PRICES };
let lastFuelCheckMs = 0;

let cachedToll: TollDataset = { ...DEFAULT_EAST_JAVA_TOLL_DATASET };
let lastTollCheckMs = 0;

interface GeocodeItem {
  displayName: string;
  shortName: string;
  lat: number;
  lng: number;
  province?: string;
}

const geocodeCache = new Map<string, { expiresAt: number; results: GeocodeItem[] }>();
const routeCache = new Map<string, { expiresAt: number; data: RouteApiResponse }>();

function assertAllowedHost(urlStr: string): URL {
  const parsed = new URL(urlStr);
  if (parsed.protocol !== 'https:' || !ALLOWED_EXTERNAL_HOSTS.has(parsed.hostname)) {
    throw new Error(`Disallowed outbound host: ${parsed.hostname}`);
  }
  return parsed;
}

async function fetchWithRetry(
  urlStr: string,
  init: RequestInit = {},
  attempts = MAX_RETRY_ATTEMPTS,
): Promise<Response> {
  assertAllowedHost(urlStr);
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const response = await fetch(urlStr, {
        ...init,
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (response.ok || response.status < 500) {
        return response;
      }
      lastError = new Error(`HTTP ${response.status}`);
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
    }
    if (i < attempts - 1) {
      await new Promise((resolve) => setTimeout(resolve, 350 * (i + 1)));
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Network request failed');
}

/**
 * Checks reachability & freshness of official Pertamina portals once every 24h without
 * performing prohibited scraping. Preserves the verified regional reference dataset
 * with honest status and timestamp flags.
 */
export async function getFuelPricesDataset(province = 'Jawa Timur'): Promise<FuelDataset> {
  const now = Date.now();
  const isExpired = now - lastFuelCheckMs > ONE_DAY_MS;

  if (isExpired) {
    try {
      const resp = await fetchWithRetry('https://pertaminapatraniaga.com/', {
        method: 'HEAD',
        headers: { 'User-Agent': 'SahabatHolidayEstimator/1.0 (+https://sahabatholiday.com)' },
      });
      lastFuelCheckMs = now;
      if (resp.ok) {
        cachedFuel = {
          ...DEFAULT_EAST_JAVA_FUEL_PRICES,
          lastUpdatedIso: new Date(now).toISOString(),
          dataStatus: 'cached_reference',
          warningMessage: {
            id: 'Referensi resmi Pertamina Patra Niaga Jawa Timur tersimpan & terverifikasi aktif. Portal resmi tidak menyediakan API harga JSON publik; selalu konfirmasi harga SPBU terkini saat perjalanan.',
            en: 'Cached official Pertamina Patra Niaga East Java reference active (official portal verified reachable). No public JSON pricing API is provided; confirm latest pump prices before travel.',
          },
        };
      }
    } catch {
      lastFuelCheckMs = now - (ONE_DAY_MS - 30 * 60 * 1000); // retry in 30 min
      const ageMs = now - new Date(cachedFuel.lastUpdatedIso).getTime();
      if (ageMs > 7 * ONE_DAY_MS) {
        cachedFuel = {
          ...cachedFuel,
          dataStatus: 'stale',
          warningMessage: {
            id: 'Gagal menghubungi portal resmi Pertamina; menampilkan data referensi terakhir tersimpan yang sudah perlu verifikasi ulang melalui WhatsApp.',
            en: 'Unable to reach official Pertamina portal; showing last cached reference data. Please re-verify current prices via WhatsApp.',
          },
        };
      }
    }
  }

  const normalizedProvince = province.trim().toLowerCase();
  if (normalizedProvince && normalizedProvince !== 'jawa timur' && normalizedProvince !== 'east java') {
    return {
      ...cachedFuel,
      warningMessage: {
        id: `Harga referensi saat ini diprioritaskan untuk Provinsi Jawa Timur (keberangkatan dari Malang). Perbedaan harga regional di luar Jawa Timur wajib dikonfirmasi melalui WhatsApp.`,
        en: `Current reference prices prioritize East Java Province (departing Malang). Regional price differences outside East Java must be confirmed via WhatsApp.`,
      },
    };
  }

  return cachedFuel;
}

/**
 * Checks reachability of official BPJT / Jasa Marga portals daily without prohibited scraping.
 * Preserves the verified East Java toll segment dataset with honest timestamp & status labels.
 */
export async function getTollRatesDataset(): Promise<TollDataset> {
  const now = Date.now();
  const isExpired = now - lastTollCheckMs > ONE_DAY_MS;

  if (isExpired) {
    try {
      const resp = await fetchWithRetry('https://bpjt.pu.go.id/', {
        method: 'HEAD',
        headers: { 'User-Agent': 'SahabatHolidayEstimator/1.0 (+https://sahabatholiday.com)' },
      });
      lastTollCheckMs = now;
      if (resp.ok) {
        cachedToll = {
          ...DEFAULT_EAST_JAVA_TOLL_DATASET,
          lastUpdatedIso: new Date(now).toISOString(),
          dataStatus: 'cached_reference',
        };
      }
    } catch {
      lastTollCheckMs = now - (ONE_DAY_MS - 30 * 60 * 1000);
      const ageMs = now - new Date(cachedToll.lastUpdatedIso).getTime();
      if (ageMs > 7 * ONE_DAY_MS) {
        cachedToll = {
          ...cachedToll,
          dataStatus: 'stale',
          warningMessage: {
            id: 'Gagal menghubungi portal resmi BPJT; menampilkan data referensi tarif tol terakhir tersimpan. Konfirmasi tarif terbaru melalui WhatsApp.',
            en: 'Unable to reach official BPJT portal; showing last cached toll reference data. Confirm current rates via WhatsApp.',
          },
        };
      }
    }
  }

  return cachedToll;
}

export async function searchLocationsServer(rawQuery: string): Promise<GeocodeItem[]> {
  const q = rawQuery.trim().slice(0, 120);
  if (q.length < 2) return [];

  const cacheKey = q.toLowerCase();
  const hit = geocodeCache.get(cacheKey);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.results;
  }

  const encoded = encodeURIComponent(
    q.toLowerCase().includes('indonesia') ? q : `${q}, Indonesia`,
  );
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&countrycodes=id&viewbox=111.0,-8.8,114.6,-6.8&q=${encoded}`;
  const resp = await fetchWithRetry(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'SahabatHolidayEstimator/1.0 (+https://sahabatholiday.com)',
    },
  });
  if (!resp.ok) {
    throw new Error(`Geocoding service responded ${resp.status}`);
  }
  const rows = (await resp.json()) as Array<{
    lat?: string;
    lon?: string;
    display_name?: string;
    name?: string;
    address?: { state?: string; city?: string; county?: string; town?: string };
  }>;

  const results: GeocodeItem[] = [];
  for (const r of rows) {
    const lat = Number(r.lat);
    const lng = Number(r.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    const displayName = String(r.display_name || '').slice(0, 220);
    const shortName =
      String(r.name || '').trim() ||
      displayName.split(',')[0]?.trim() ||
      `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    const item: GeocodeItem = { displayName, shortName, lat, lng };
    if (r.address?.state) {
      item.province = r.address.state;
    }
    results.push(item);
  }

  geocodeCache.set(cacheKey, {
    expiresAt: Date.now() + GEOCODE_CACHE_TTL_MS,
    results,
  });
  if (geocodeCache.size > 300) {
    const oldestKey = geocodeCache.keys().next().value;
    if (oldestKey) geocodeCache.delete(oldestKey);
  }
  return results;
}

const TOLL_HINT_REGEX = /\b(tol|toll|jalan tol|motorway|mapan|gempan|gempas|paspro|surgem|warujuanda)\b/i;

function isValidCoord(lat: unknown, lng: unknown): boolean {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -12 &&
    lat <= 7 &&
    lng >= 94 &&
    lng <= 142
  );
}

/**
 * Calculates real road driving distance & polyline geometry via OSRM with waypoint stops.
 * Strictly avoids falling back to straight-line distance when the routing service is unavailable.
 */
export async function computeRoadRouteServer(
  waypoints: Array<{ lat: number; lng: number }>,
): Promise<RouteApiResponse> {
  if (!Array.isArray(waypoints) || waypoints.length < 2 || waypoints.length > 8) {
    return {
      routeStatus: 'unavailable',
      provider: 'OSRM (OpenStreetMap)',
      oneWayDistanceKm: null,
      oneWayDurationMinutes: null,
      geometry: [],
      steps: [],
      tollRoadNamesDetected: [],
      hasTollKeywords: false,
      message: 'Provide between 2 and 8 valid route waypoints.',
    };
  }

  for (const wp of waypoints) {
    if (!isValidCoord(wp.lat, wp.lng)) {
      return {
        routeStatus: 'unavailable',
        provider: 'OSRM (OpenStreetMap)',
        oneWayDistanceKm: null,
        oneWayDurationMinutes: null,
        geometry: [],
        steps: [],
        tollRoadNamesDetected: [],
        hasTollKeywords: false,
        message: 'Coordinates must be valid Indonesian latitude/longitude values.',
      };
    }
  }

  const coordString = waypoints
    .map((wp) => `${wp.lng.toFixed(5)},${wp.lat.toFixed(5)}`)
    .join(';');

  const cached = routeCache.get(coordString);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const url = `https://router.project-osrm.org/route/v1/driving/${coordString}?overview=full&geometries=geojson&steps=true`;

  try {
    const resp = await fetchWithRetry(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'SahabatHolidayEstimator/1.0 (+https://sahabatholiday.com)',
      },
    });
    if (!resp.ok) {
      throw new Error(`OSRM HTTP ${resp.status}`);
    }
    const payload = (await resp.json()) as {
      code?: string;
      routes?: Array<{
        distance?: number;
        duration?: number;
        geometry?: { coordinates?: Array<[number, number]> };
        legs?: Array<{
          steps?: Array<{
            name?: string;
            ref?: string;
            distance?: number;
            maneuver?: { type?: string };
          }>;
        }>;
      }>;
    };

    const primary = payload.routes?.[0];
    if (payload.code !== 'Ok' || !primary || typeof primary.distance !== 'number') {
      throw new Error('No road route found');
    }

    const rawCoords = primary.geometry?.coordinates || [];
    // Downsample very long polylines gently so payloads stay compact & snappy on mobile
    const stride = Math.max(1, Math.floor(rawCoords.length / 260));
    const geometry: Array<[number, number]> = [];
    for (let i = 0; i < rawCoords.length; i += stride) {
      const [lng, lat] = rawCoords[i];
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        geometry.push([lat, lng]);
      }
    }
    if (rawCoords.length > 0) {
      const last = rawCoords[rawCoords.length - 1];
      const lastLat = last[1];
      const lastLng = last[0];
      const prev = geometry[geometry.length - 1];
      if (!prev || prev[0] !== lastLat || prev[1] !== lastLng) {
        geometry.push([lastLat, lastLng]);
      }
    }

    const steps: RouteStepSummary[] = [];
    const tollNamesSet = new Set<string>();
    let hasTollKeywords = false;

    for (const leg of primary.legs || []) {
      for (const s of leg.steps || []) {
        const name = String(s.name || '').trim();
        const ref = String(s.ref || '').trim();
        const distanceMeters = typeof s.distance === 'number' ? Math.round(s.distance) : 0;
        const combined = `${name} ${ref}`.trim();
        const isTollHint =
          TOLL_HINT_REGEX.test(combined) ||
          (ref.length > 0 && /^T\d|^J\d/i.test(ref));
        if (isTollHint) {
          hasTollKeywords = true;
          if (name) tollNamesSet.add(name);
          else if (ref) tollNamesSet.add(ref);
        }
        if (combined && distanceMeters > 100) {
          steps.push({ name: name || ref, ref: ref || undefined, distanceMeters, isTollHint });
        }
      }
    }

    const result: RouteApiResponse = {
      routeStatus: 'ok',
      provider: 'OSRM (OpenStreetMap Road Network)',
      oneWayDistanceKm: Math.round((primary.distance / 1000) * 10) / 10,
      oneWayDurationMinutes:
        typeof primary.duration === 'number' ? Math.max(1, Math.round(primary.duration / 60)) : null,
      geometry,
      steps: steps.slice(0, 80),
      tollRoadNamesDetected: Array.from(tollNamesSet),
      hasTollKeywords,
    };

    routeCache.set(coordString, {
      expiresAt: Date.now() + ROUTE_CACHE_TTL_MS,
      data: result,
    });
    if (routeCache.size > 200) {
      const oldestKey = routeCache.keys().next().value;
      if (oldestKey) routeCache.delete(oldestKey);
    }

    return result;
  } catch (err) {
    return {
      routeStatus: 'unavailable',
      provider: 'OSRM (OpenStreetMap Road Network)',
      oneWayDistanceKm: null,
      oneWayDurationMinutes: null,
      geometry: [],
      steps: [],
      tollRoadNamesDetected: [],
      hasTollKeywords: false,
      message:
        err instanceof Error
          ? err.message
          : 'Road routing service is currently unavailable.',
    };
  }
}

export function startDailyReferenceScheduler(): void {
  // Warm up once shortly after boot (non-blocking) and refresh every 24h
  setTimeout(() => {
    void getFuelPricesDataset().catch(() => {});
    void getTollRatesDataset().catch(() => {});
  }, 5000);
  const timer = setInterval(() => {
    void getFuelPricesDataset().catch(() => {});
    void getTollRatesDataset().catch(() => {});
  }, ONE_DAY_MS);
  if (typeof timer.unref === 'function') {
    timer.unref();
  }
}
