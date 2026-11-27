import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface MiniMapPreviewProps {
  latitude: number;
  longitude: number;
  heightClass?: string;
  onClick?: () => void;
}

export const MiniMapPreview: React.FC<MiniMapPreviewProps> = ({
  latitude,
  longitude,
  heightClass = 'h-48',
  onClick,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const map = L.map(el, {
      center: [latitude, longitude],
      zoom: 15,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      touchZoom: false,
    });

    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    const marker = L.marker([latitude, longitude]).addTo(map);

    mapRef.current = map;
    markerRef.current = marker;

    const syncSize = () => {
      if (!mapRef.current) return;
      mapRef.current.invalidateSize({ animate: false });
      mapRef.current.setView([latitude, longitude], 15, { animate: false });
    };

    const observer = new ResizeObserver(() => {
      syncSize();
    });
    observer.observe(el);

    tileLayer.on('load', syncSize);

    const t1 = setTimeout(syncSize, 60);
    const t2 = setTimeout(syncSize, 220);
    const t3 = setTimeout(syncSize, 450);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      observer.disconnect();
      tileLayer.off('load', syncSize);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [latitude, longitude]);

  return (
    <div
      onClick={onClick}
      className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-gray-200 bg-gray-100 ${
        onClick ? 'cursor-pointer group' : ''
      }`}
    >
      <div
        ref={containerRef}
        style={{ width: '100%', height: '100%' }}
        className="w-full h-full z-0 pointer-events-none"
      />
      {onClick && (
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors flex items-end justify-end p-2.5 z-10 pointer-events-none">
          <span className="px-2.5 py-1 rounded-lg bg-white/95 text-sky-600 text-[10px] font-bold shadow-sm border border-sky-100">
            Klik untuk ubah titik peta
          </span>
        </div>
      )}
    </div>
  );
};

export default MiniMapPreview;
