import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Compass, ExternalLink, MapPin, Navigation } from 'lucide-react';
import type { SiteSettings } from '../types/rental';

interface LocationSectionProps {
  settings: SiteSettings;
}

const PICKUP_POINTS = [
  { name: 'Pusat Layanan Malang Kota', lat: -7.9797, lng: 112.6304 },
  { name: 'Stasiun Malang Kota Baru', lat: -7.9773, lng: 112.6368 },
  { name: 'Bandara Abdulrachman Saleh', lat: -7.9266, lng: 112.7145 },
  { name: 'Terminal Arjosari Malang', lat: -7.9344, lng: 112.6584 },
];

export const LocationSection: React.FC<LocationSectionProps> = ({ settings }) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const lat = Number(settings.map_lat) || -7.9797;
  const lng = Number(settings.map_lng) || 112.6304;
  const officeCity = settings.office_city || 'Malang Kota, Jawa Timur';
  const officeAddress =
    settings.office_address ||
    'Malang Kota, Jawa Timur (Alamat detail dapat diatur admin)';
  const serviceAreas =
    settings.service_areas ||
    'Malang Kota, Stasiun Kota Baru, Bandara Abdulrachman Saleh, Kota Batu';
  const pickupInstructions =
    settings.pickup_instructions ||
    'Tim kami mengantarkan unit langsung ke stasiun, bandara, hotel, atau titik penjemputan di Malang Kota.';

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom: 12,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const primaryMarker = L.circleMarker([lat, lng], {
      radius: 10,
      color: '#FFFFFF',
      weight: 3,
      fillColor: '#008B72',
      fillOpacity: 1,
    }).addTo(map);
    primaryMarker.bindPopup(`<strong>Sahabat Holiday</strong><br/>${officeCity}`);

    PICKUP_POINTS.slice(1).forEach((pt) => {
      L.circleMarker([pt.lat, pt.lng], {
        radius: 7,
        color: '#FFFFFF',
        weight: 2,
        fillColor: '#FFA500',
        fillOpacity: 1,
      })
        .addTo(map)
        .bindPopup(`<strong>Titik Jemput:</strong><br/>${pt.name}`);
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [lat, lng, officeCity]);

  const gmapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const osmUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=14/${lat}/${lng}`;

  return (
    <section id="tentang-kami" className="py-16 sm:py-24 bg-[#F8FAFB] border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Info Card */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-bold tracking-wide text-[#008B72]">
                Lokasi Layanan & Penjemputan
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#20252B]">
                Rental Mobil Malang Kota & Sekitarnya
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Sahabat Holiday melayani kebutuhan transportasi wisata, keluarga, dan bisnis di
                Malang Kota dengan prosedur pemesanan yang jelas dan armada siap jalan.
              </p>

              <div className="pt-2 space-y-4 border-t border-slate-100">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#008B72] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Alamat Operasional</p>
                    <p className="text-sm font-semibold text-[#20252B] mt-0.5">{officeAddress}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Compass className="w-5 h-5 text-[#FFA500] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Area Layanan</p>
                    <p className="text-sm text-slate-700 mt-0.5 leading-relaxed">{serviceAreas}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Navigation className="w-5 h-5 text-[#008B72] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Lokasi Penjemputan</p>
                    <p className="text-sm text-slate-700 mt-0.5 leading-relaxed">
                      {pickupInstructions}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
              <a
                href={gmapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#008B72] hover:bg-[#00735E] text-white text-sm font-semibold transition-colors"
              >
                <Navigation className="w-4 h-4" aria-hidden="true" />
                <span>Petunjuk Arah</span>
              </a>
              <a
                href={osmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-[#20252B] transition-colors"
              >
                <span>Buka OpenStreetMap</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Interactive OpenStreetMap */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col min-h-[360px]">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-4 bg-white">
              <span className="text-sm font-bold text-[#20252B]">
                Peta Area Penjemputan — {officeCity}
              </span>
              <span className="text-xs text-slate-500 font-mono-num">
                {lat.toFixed(4)}, {lng.toFixed(4)}
              </span>
            </div>
            <div
              ref={mapContainerRef}
              aria-label="Peta interaktif lokasi rental mobil Malang Kota"
              className="w-full flex-1 min-h-[320px] z-10"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
