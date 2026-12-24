import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { AlertTriangle, Compass, Loader2, Navigation } from 'lucide-react';
import type { Locale } from '../types/rental';
import type { RouteWaypoint } from '../utils/estimatorLogic';

interface RouteMapPreviewProps {
  locale: Locale;
  waypoints: RouteWaypoint[];
  geometry: Array<[number, number]>;
  oneWayDistanceKm: number | null;
  oneWayDurationMinutes: number | null;
  tripDistanceKm: number | null;
  tollRoadNames: string[];
  loading: boolean;
  errorMessage: string | null;
}

function createWaypointIcon(labelText: string, isEndpoint: boolean): L.DivIcon {
  const wrapper = document.createElement('div');
  wrapper.className = 'sh-route-marker-badge';
  wrapper.style.width = '28px';
  wrapper.style.height = '28px';
  wrapper.style.borderRadius = '9999px';
  wrapper.style.display = 'flex';
  wrapper.style.alignItems = 'center';
  wrapper.style.justifyContent = 'center';
  wrapper.style.fontFamily = '"JetBrains Mono", ui-monospace, monospace';
  wrapper.style.fontSize = '11px';
  wrapper.style.fontWeight = '700';
  wrapper.style.background = isEndpoint ? '#15191D' : '#303840';
  wrapper.style.color = '#FFFFFF';
  wrapper.style.border = '2.5px solid #FFFFFF';
  wrapper.style.boxShadow = '0 4px 12px rgba(21,25,29,0.4)';
  wrapper.textContent = labelText;

  return L.divIcon({
    className: 'sh-route-pin',
    html: wrapper,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function formatDuration(minutes: number, locale: Locale): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) {
    return `${mins} ${locale === 'id' ? 'mnt' : 'min'}`;
  }
  return locale === 'id' ? `${hrs} j ${mins} mnt` : `${hrs}h ${mins}m`;
}

export const RouteMapPreview: React.FC<RouteMapPreviewProps> = ({
  locale,
  waypoints,
  geometry,
  oneWayDistanceKm,
  oneWayDurationMinutes,
  tripDistanceKm,
  tollRoadNames,
  loading,
  errorMessage,
}) => {
  const isId = locale === 'id';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [-7.75, 112.68],
      zoom: 9,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (geometry.length > 1) {
      L.polyline(geometry, {
        color: '#FFFFFF',
        weight: 8,
        opacity: 0.75,
        lineJoin: 'round',
        lineCap: 'round',
      }).addTo(group);

      const routeLine = L.polyline(geometry, {
        color: '#15191D',
        weight: 4.5,
        opacity: 0.95,
        lineJoin: 'round',
        lineCap: 'round',
      }).addTo(group);

      map.fitBounds(routeLine.getBounds(), { padding: [44, 44], maxZoom: 14 });
    }

    waypoints.forEach((wp, idx) => {
      const isStart = idx === 0;
      const isEnd = idx === waypoints.length - 1;
      const badge = isStart ? 'A' : isEnd && waypoints.length >= 2 ? 'B' : String(idx);
      const marker = L.marker([wp.lat, wp.lng], {
        icon: createWaypointIcon(badge, isStart || isEnd),
        title: wp.label,
      });

      const tip = document.createElement('span');
      tip.textContent = wp.label;
      marker.bindTooltip(tip, { direction: 'top', offset: [0, -14] });
      marker.addTo(group);
    });

    if (geometry.length <= 1 && waypoints.length > 0) {
      const bounds = L.latLngBounds(waypoints.map((w) => [w.lat, w.lng] as [number, number]));
      if (waypoints.length === 1) {
        map.setView([waypoints[0].lat, waypoints[0].lng], 12);
      } else {
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 13 });
      }
    }
  }, [waypoints, geometry]);

  return (
    <div className="bg-white border border-[#C9D0D5] overflow-hidden">
      {/* Top metrics strip */}
      <div className="px-5 py-4 bg-[#15191D] text-white flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <Navigation className="w-4 h-4 text-[#C9D0D5] shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#C9D0D5]">
              {isId ? 'Peta Jaringan Jalan Aktual' : 'Actual Road-Network Route Map'}
            </p>
            <p className="text-[13px] text-white truncate">
              {waypoints.length >= 2
                ? waypoints.map((w) => w.label).join(' → ')
                : isId
                  ? 'Pilih titik jemput dan tujuan untuk menghitung rute'
                  : 'Select pickup and destination to compute route'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-right">
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#A5B2BB]">
              {isId ? 'Jarak 1 Arah' : 'One-Way'}
            </p>
            <p
              data-map-oneway-km="true"
              className="font-mono-num text-[15px] font-semibold text-white"
            >
              {oneWayDistanceKm !== null ? `${oneWayDistanceKm.toFixed(1)} km` : '—'}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#A5B2BB]">
              {isId ? 'Total Rute' : 'Total Route'}
            </p>
            <p
              data-map-trip-km="true"
              className="font-mono-num text-[15px] font-semibold text-white"
            >
              {tripDistanceKm !== null ? `${tripDistanceKm.toFixed(1)} km` : '—'}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#A5B2BB]">
              {isId ? 'Estimasi Waktu' : 'Est. Time'}
            </p>
            <p className="font-mono-num text-[15px] font-semibold text-white">
              {oneWayDurationMinutes !== null ? formatDuration(oneWayDurationMinutes, locale) : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Leaflet Map Canvas */}
      <div className="relative h-[300px] sm:h-[380px] w-full bg-[#DFE4E8]">
        <div
          ref={containerRef}
          data-route-map="leaflet"
          className="h-full w-full z-0"
          aria-label={isId ? 'Peta rute perjalanan jalan raya' : 'Road route preview map'}
        />

        {loading && (
          <div className="absolute inset-0 z-10 bg-[#15191D]/45 backdrop-blur-[2px] flex items-center justify-center">
            <div className="bg-white border border-[#C9D0D5] px-5 py-3 flex items-center gap-2.5 text-[13px] font-medium text-[#15191D]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>
                {isId ? 'Menghitung jarak jaringan jalan aktual…' : 'Calculating actual road route…'}
              </span>
            </div>
          </div>
        )}

        {!loading && errorMessage && (
          <div className="absolute inset-x-4 bottom-4 z-10 bg-[#15191D]/92 text-white border border-white/20 p-3.5 flex items-start gap-2.5 text-[12px]">
            <AlertTriangle className="w-4 h-4 text-[#F4D9A0] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                {isId ? 'Rute otomatis sementara tidak tersedia' : 'Automated routing temporarily unavailable'}
              </p>
              <p className="text-[#DFE4E8] mt-0.5">
                {isId
                  ? 'Kami tidak mengganti jarak jalan dengan garis lurus. Coba tekan Hitung Ulang Rute atau konfirmasi jarak melalui WhatsApp.'
                  : 'We never substitute straight-line distance. Try Recalculate Route or confirm distance via WhatsApp.'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Road/Toll Summary Strip */}
      <div className="px-5 py-3 bg-[#F4F6F7] border-t border-[#C9D0D5] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#303840]">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="w-3.5 h-3.5 text-[#15191D] shrink-0" />
          <span className="truncate">
            {tollRoadNames.length > 0
              ? `${isId ? 'Koridor tol terdeteksi:' : 'Toll corridors detected:'} ${tollRoadNames.slice(0, 3).join(', ')}${tollRoadNames.length > 3 ? ` +${tollRoadNames.length - 3}` : ''}`
              : oneWayDistanceKm !== null
                ? isId
                  ? 'Rute non-tol / arteri utama'
                  : 'Non-toll arterial road route'
                : isId
                  ? 'Menunggu perhitungan rute dari jaringan jalan OpenStreetMap'
                  : 'Waiting for OpenStreetMap road-network calculation'}
          </span>
        </div>
        <span className="text-[11px] font-mono-num text-[#303840]/80 shrink-0">
          {isId ? 'Sumber rute: OSRM / OpenStreetMap' : 'Routing: OSRM / OpenStreetMap'}
        </span>
      </div>
    </div>
  );
};
