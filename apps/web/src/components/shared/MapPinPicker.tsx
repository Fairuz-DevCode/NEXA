import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation, Check, X, Loader2 } from 'lucide-react';

// Perbaikan issue icon asset Leaflet di bundler Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export interface SelectedLocationData {
  latitude: number;
  longitude: number;
  street_address?: string;
  province?: string;
  city?: string;
  district?: string;
  postal_code?: string;
}

interface MapPinPickerProps {
  isOpen: boolean;
  onClose: () => void;
  initialLat?: number | null;
  initialLng?: number | null;
  onSelectLocation: (data: SelectedLocationData) => void;
}

export const MapPinPicker: React.FC<MapPinPickerProps> = ({
  isOpen,
  onClose,
  initialLat,
  initialLng,
  onSelectLocation,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  // Default ke Monas Jakarta jika koordinat belum tersedia
  const defaultLat = initialLat || -6.175392;
  const defaultLng = initialLng || 106.827153;

  const [currentCoords, setCurrentCoords] = useState<{ lat: number; lng: number }>({
    lat: defaultLat,
    lng: defaultLng,
  });
  const [addressPreview, setAddressPreview] = useState<string>('Memuat alamat lokasi...');
  const [loadingGeocode, setLoadingGeocode] = useState<boolean>(false);
  const [locatingUser, setLocatingUser] = useState<boolean>(false);

  // Fungsi Reverse Geocoding via OpenStreetMap Nominatim API
  const reverseGeocode = async (lat: number, lng: number) => {
    setLoadingGeocode(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
        {
          headers: {
            'Accept-Language': 'id,en',
          },
        }
      );
      if (response.ok) {
        const data = await response.json();
        const addr = data.address || {};

        const isoProvinceMap: Record<string, string> = {
          'ID-JK': 'DKI Jakarta',
          'ID-YO': 'DI Yogyakarta',
          'ID-AC': 'Aceh',
          'ID-JB': 'Jawa Barat',
          'ID-JT': 'Jawa Tengah',
          'ID-JI': 'Jawa Timur',
          'ID-BT': 'Banten',
          'ID-BA': 'Bali',
        };
        const road = addr.road || addr.pedestrian || addr.suburb || '';
        const isoCode = addr['ISO3166-2-lvl4'] || '';
        const province = addr.state || addr.region || isoProvinceMap[isoCode] || '';
        const city = addr.city || addr.county || addr.town || addr.municipality || '';
        const rawDistrict =
          addr.city_district ||
          addr.municipality ||
          addr.suburb ||
          addr.district ||
          addr.town ||
          addr.village ||
          '';
        const district = rawDistrict && rawDistrict !== city ? rawDistrict : '';
        const postal = addr.postcode || '';

        // Ambil bagian alamat spesifik (nama tempat, jalan, kelurahan) tanpa mengulang kecamatan/kota/provinsi/kode pos/negara
        const redundantParts = new Set(
          [
            district,
            city,
            province,
            province === 'DKI Jakarta' ? 'Daerah Khusus Ibukota Jakarta' : '',
            postal,
            addr.country,
            'Indonesia',
          ]
            .filter(Boolean)
            .map((v: string) => v.toLowerCase().trim())
        );
        const specificParts = (data.display_name || '')
          .split(',')
          .map((p: string) => p.trim())
          .filter((p: string) => p && !redundantParts.has(p.toLowerCase()));

        const fullStreet =
          specificParts.join(', ') ||
          [road, addr.village, addr.suburb].filter(Boolean).join(', ') ||
          data.display_name ||
          '';
        setAddressPreview(data.display_name || fullStreet || `${lat.toFixed(5)}, ${lng.toFixed(5)}`);

        return {
          street_address: fullStreet,
          province,
          city,
          district,
          postal_code: postal,
        };
      }
    } catch {
      setAddressPreview(`Titik koordinat: ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    } finally {
      setLoadingGeocode(false);
    }
    return {};
  };

  // Inisialisasi Peta Leaflet
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      if (!mapContainerRef.current) return;

      // Hapus map lama jika ada
      if (mapInstanceRef.current) {
        if ((mapInstanceRef.current as any)._syncTimers) {
          ((mapInstanceRef.current as any)._syncTimers as ReturnType<typeof setTimeout>[]).forEach(clearTimeout);
        }
        if ((mapInstanceRef.current as any)._resizeObserver) {
          (mapInstanceRef.current as any)._resizeObserver.disconnect();
        }
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = L.map(mapContainerRef.current).setView([currentCoords.lat, currentCoords.lng], 16);
      mapInstanceRef.current = map;

      // Tile layer OpenStreetMap
      const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      const syncSize = () => {
        if (!mapInstanceRef.current) return;
        mapInstanceRef.current.invalidateSize({ animate: false });
      };

      tileLayer.on('load', syncSize);
      const t1 = setTimeout(syncSize, 80);
      const t2 = setTimeout(syncSize, 250);

      let resizeObserver: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
        resizeObserver = new ResizeObserver(syncSize);
        resizeObserver.observe(mapContainerRef.current);
      }
      (map as any)._resizeObserver = resizeObserver;
      (map as any)._syncTimers = [t1, t2];

      // Marker pin yang dapat digeser (draggable)
      const marker = L.marker([currentCoords.lat, currentCoords.lng], {
        draggable: true,
      }).addTo(map);
      markerRef.current = marker;

      // Event drag marker
      marker.on('dragend', () => {
        const position = marker.getLatLng();
        setCurrentCoords({ lat: position.lat, lng: position.lng });
        reverseGeocode(position.lat, position.lng);
      });

      // Event klik peta untuk memindahkan marker
      map.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        setCurrentCoords({ lat, lng });
        reverseGeocode(lat, lng);
      });

      // Panggil reverse geocode awal
      reverseGeocode(currentCoords.lat, currentCoords.lng);
    }, 150);

    return () => {
      clearTimeout(timer);
      if (mapInstanceRef.current) {
        if ((mapInstanceRef.current as any)._syncTimers) {
          ((mapInstanceRef.current as any)._syncTimers as ReturnType<typeof setTimeout>[]).forEach(clearTimeout);
        }
        if ((mapInstanceRef.current as any)._resizeObserver) {
          (mapInstanceRef.current as any)._resizeObserver.disconnect();
        }
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isOpen]);

  // Fitur "Gunakan Lokasi GPS Saya"
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Browser Anda tidak mendukung geolokasi GPS.');
      return;
    }

    setLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingUser(false);
        const { latitude, longitude } = pos.coords;
        setCurrentCoords({ lat: latitude, lng: longitude });

        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.setView([latitude, longitude], 17);
          markerRef.current.setLatLng([latitude, longitude]);
        }
        reverseGeocode(latitude, longitude);
      },
      (err) => {
        setLocatingUser(false);
        alert('Gagal mendeteksi lokasi GPS. Pastikan izin lokasi diizinkan di browser.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleConfirmLocation = async () => {
    const geocoded = await reverseGeocode(currentCoords.lat, currentCoords.lng);
    onSelectLocation({
      latitude: currentCoords.lat,
      longitude: currentCoords.lng,
      street_address: geocoded?.street_address,
      province: geocoded?.province,
      city: geocoded?.city,
      district: geocoded?.district,
      postal_code: geocoded?.postal_code,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[92vh]">
        {/* Header Modal */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-500 text-white rounded-xl shadow-xs">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold font-headline text-gray-900">
                Pilih Titik Pinpoint Lokasi
              </h3>
              <p className="text-xs text-gray-500">
                Klik peta atau geser pin untuk menentukan koordinat presisi pengiriman
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Map Container & Action Overlay */}
        <div className="relative flex-1 min-h-[450px] sm:min-h-[500px]">
          <div ref={mapContainerRef} className="w-full h-full min-h-[450px] sm:min-h-[500px] z-0" />

          {/* Tombol GPS floating */}
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={locatingUser}
            className="absolute top-4 right-4 z-1000 flex items-center gap-2 px-3 py-2 bg-white text-gray-900 text-xs font-bold font-label rounded-xl shadow-md hover:bg-gray-50 transition-all border border-gray-200 cursor-pointer disabled:opacity-75"
          >
            {locatingUser ? (
              <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
            ) : (
              <Navigation className="w-4 h-4 text-sky-600" />
            )}
            <span>{locatingUser ? 'Mencari GPS...' : 'Lokasi Saya Saat Ini'}</span>
          </button>
        </div>

        {/* Footer Info & Konfirmasi */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 space-y-3">
          <div className="flex items-start gap-2 bg-white p-3 rounded-xl border border-gray-200">
            <MapPin className="w-4 h-4 text-gray-700 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                  Alamat Terdeteksi (Nominatim OSM)
                </span>
                <span className="text-[11px] font-mono text-gray-600 bg-gray-100 px-1.5 py-0.5 rounded">
                  {currentCoords.lat.toFixed(5)}, {currentCoords.lng.toFixed(5)}
                </span>
              </div>
              <p className="text-xs font-semibold text-gray-900 mt-0.5 line-clamp-2">
                {loadingGeocode ? 'Sedang menerjemahkan titik peta...' : addressPreview}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-white border border-gray-300 text-gray-700 font-label font-bold rounded-xl text-xs hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmLocation}
              disabled={loadingGeocode}
              className="flex-1 py-2.5 bg-sky-500 text-white font-label font-bold rounded-xl text-xs hover:bg-sky-600 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 shadow-xs"
            >
              <Check className="w-4 h-4" />
              <span>Gunakan Titik Pin Ini</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapPinPicker;
