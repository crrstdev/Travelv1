import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Crosshair, MapPin, Search, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { Locale } from '../types/rental';

interface LocationPickerModalProps {
  isOpen: boolean;
  target: 'pickup' | 'dropoff';
  locale: Locale;
  initialLat: number;
  initialLng: number;
  onConfirm: (coords: { lat: number; lng: number; addressHint?: string }) => void;
  onClose: () => void;
}

const PIN_ICON = L.divIcon({
  className: 'sh-leaflet-pin',
  html: '<div style="width:18px;height:18px;background:#15191D;border:3px solid #FFFFFF;border-radius:9999px;box-shadow:0 3px 10px rgba(21,25,29,0.45);"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({
  isOpen,
  target,
  locale,
  initialLat,
  initialLng,
  onConfirm,
  onClose,
}) => {
  const dict = TRANSLATIONS[locale].booking;
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [lat, setLat] = useState(initialLat);
  const [lng, setLng] = useState(initialLng);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [addressHint, setAddressHint] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!isOpen) return;
    setLat(initialLat);
    setLng(initialLng);
    setAddressHint(undefined);
    setSearchError(null);
    setQuery('');
  }, [isOpen, initialLat, initialLng]);

  useEffect(() => {
    if (!isOpen || !mapElRef.current) return;

    const map = L.map(mapElRef.current, {
      center: [initialLat, initialLng],
      zoom: 13,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([initialLat, initialLng], {
      draggable: true,
      icon: PIN_ICON,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      setLat(pos.lat);
      setLng(pos.lng);
    });

    map.on('click', (evt: L.LeafletMouseEvent) => {
      marker.setLatLng(evt.latlng);
      setLat(evt.latlng.lat);
      setLng(evt.latlng.lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    setTimeout(() => {
      map.invalidateSize();
    }, 80);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [isOpen, initialLat, initialLng]);

  if (!isOpen) return null;

  const moveMarker = (nextLat: number, nextLng: number) => {
    setLat(nextLat);
    setLng(nextLng);
    markerRef.current?.setLatLng([nextLat, nextLng]);
    mapRef.current?.setView([nextLat, nextLng], 15, { animate: true });
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearching(true);
    setSearchError(null);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        `${trimmed}, East Java, Indonesia`,
      )}`;
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error('Search failed');
      const data = (await res.json()) as Array<{
        lat: string;
        lon: string;
        display_name?: string;
      }>;
      if (!data.length) {
        setSearchError(dict.mapSearchEmpty);
        return;
      }
      const nextLat = Number(data[0].lat);
      const nextLng = Number(data[0].lon);
      if (Number.isFinite(nextLat) && Number.isFinite(nextLng)) {
        moveMarker(nextLat, nextLng);
        setAddressHint(data[0].display_name);
      } else {
        setSearchError(dict.mapSearchEmpty);
      }
    } catch {
      setSearchError(dict.mapSearchEmpty);
    } finally {
      setSearching(false);
    }
  };

  const handleUseMyGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        moveMarker(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        setSearchError(dict.mapSearchEmpty);
      },
      { timeout: 8000 },
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={target === 'pickup' ? dict.mapModalTitlePickup : dict.mapModalTitleDropoff}
      className="fixed inset-0 z-50 bg-[#15191D]/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white w-full max-w-3xl border border-[#C9D0D5] flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#C9D0D5] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-[#15191D]" />
            <h3 className="font-display text-[19px] font-medium text-[#15191D]">
              {target === 'pickup' ? dict.mapModalTitlePickup : dict.mapModalTitleDropoff}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.mapClose}
            className="w-9 h-9 inline-flex items-center justify-center text-[#303840] hover:bg-[#F1F3F5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Toolbar */}
        <form
          onSubmit={handleSearch}
          className="px-5 py-3 bg-[#F4F6F7] border-b border-[#C9D0D5] flex flex-col sm:flex-row gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#303840]/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.mapSearchPlaceholder}
              className="w-full pl-9 pr-3 py-2 bg-white border border-[#C9D0D5] text-[13px] text-[#15191D] focus:outline-none focus:border-[#15191D]"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={searching}
              className="px-4 py-2 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {searching ? dict.mapSearching : dict.mapSearchButton}
            </button>
            <button
              type="button"
              onClick={handleUseMyGps}
              className="px-3 py-2 bg-white hover:bg-[#E9ECEF] border border-[#C9D0D5] text-[#15191D] text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>{dict.useMyLocation}</span>
            </button>
          </div>
        </form>

        {searchError && (
          <p className="px-5 py-2 bg-[#FFF4E5] text-[#663C00] text-[12px] border-b border-[#F3D9B1]">
            {searchError}
          </p>
        )}

        {/* Map Canvas */}
        <div className="relative w-full h-[360px] sm:h-[420px] bg-[#E2E6EA]">
          <div ref={mapElRef} className="w-full h-full" />
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-[#C9D0D5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[12px] text-[#303840]">{dict.mapHelper}</p>
            <p className="font-mono-num text-[12px] font-semibold text-[#15191D] mt-0.5">
              {dict.mapCoordinatesLabel}: {lat.toFixed(5)}, {lng.toFixed(5)}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-[#C9D0D5] text-[#303840] text-[11px] font-semibold tracking-[0.1em] uppercase hover:border-[#15191D] cursor-pointer"
            >
              {dict.mapClose}
            </button>
            <button
              type="button"
              onClick={() => onConfirm({ lat, lng, addressHint })}
              className="px-5 py-2.5 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.1em] uppercase cursor-pointer"
            >
              {dict.mapConfirm}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
