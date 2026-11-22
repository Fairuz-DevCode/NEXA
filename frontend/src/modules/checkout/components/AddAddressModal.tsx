import React, { useState } from 'react';
import Modal from '../../../shared/components/Modal';
import { MapPinPicker, SelectedLocationData } from '../../../shared/components/MapPinPicker';
import { MapPin, CheckCircle2 } from 'lucide-react';

interface AddAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  form: {
    label: string;
    phone: string;
    street_address: string;
    city: string;
    country: string;
    postal_code: string;
    latitude?: number | null;
    longitude?: number | null;
  };
  setForm: React.Dispatch<React.SetStateAction<{
    label: string;
    phone: string;
    street_address: string;
    city: string;
    country: string;
    postal_code: string;
    latitude?: number | null;
    longitude?: number | null;
  }>>;
  onSubmit: (e: React.FormEvent) => void;
}

export const AddAddressModal: React.FC<AddAddressModalProps> = ({
  isOpen,
  onClose,
  form,
  setForm,
  onSubmit,
}) => {
  const [isMapPickerOpen, setIsMapPickerOpen] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const handleLocationSelected = (data: SelectedLocationData) => {
    setMapError(null);
    setForm((prev) => ({
      ...prev,
      latitude: data.latitude,
      longitude: data.longitude,
      street_address: data.street_address || prev.street_address,
      city: data.city || prev.city,
      postal_code: data.postal_code || prev.postal_code,
    }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.latitude === null || form.latitude === undefined || form.longitude === null || form.longitude === undefined) {
      setMapError('Titik koordinat di peta wajib ditentukan sebelum menyimpan alamat.');
      setIsMapPickerOpen(true);
      return;
    }
    setMapError(null);
    onSubmit(e);
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Tambah Alamat Baru">
        <form onSubmit={handleFormSubmit} className="space-y-4">
          {/* Tombol Buka Peta Pinpoint Leaflet (WAJIB) */}
          <div className={`p-3.5 rounded-xl border transition-all ${
            mapError 
              ? 'bg-rose-50/70 border-rose-300 ring-1 ring-rose-300' 
              : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-label font-bold text-gray-900">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>Titik Pinpoint Peta (Wajib)</span>
                <span className="text-rose-500 font-bold">*</span>
              </div>
              <button
                type="button"
                onClick={() => setIsMapPickerOpen(true)}
                className={`px-3 py-1.5 text-xs font-label font-bold rounded-lg transition-colors cursor-pointer ${
                  form.latitude && form.longitude
                    ? 'bg-gray-900 hover:bg-black text-white'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white animate-pulse'
                }`}
              >
                {form.latitude && form.longitude ? 'Ubah Titik' : '📍 Pilih di Peta'}
              </button>
            </div>

            {form.latitude && form.longitude ? (
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200 mt-2">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  Koordinat: {form.latitude.toFixed(5)}, {form.longitude.toFixed(5)} (Terverifikasi)
                </span>
              </div>
            ) : (
              <p className="text-[11px] text-gray-500 mt-1">
                Wajib menentukan titik koordinat agar kurir dapat mengantar pesanan tepat ke lokasi.
              </p>
            )}

            {mapError && (
              <p className="text-xs text-rose-600 font-semibold mt-2">
                ⚠️ {mapError}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Label Alamat</label>
            <input
              type="text"
              required
              placeholder="Rumah / Kantor / Apartemen"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Nomor Telepon Penerima</label>
            <input
              type="text"
              required
              placeholder="08123456789"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Alamat Lengkap</label>
            <textarea
              required
              rows={2}
              placeholder="Nama Jalan, RT/RW, No. Rumah"
              value={form.street_address}
              onChange={(e) => setForm({ ...form, street_address: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">Kota</label>
              <input
                type="text"
                required
                placeholder="Jakarta Selatan"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">Kode Pos</label>
              <input
                type="text"
                required
                placeholder="12340"
                value={form.postal_code}
                onChange={(e) => setForm({ ...form, postal_code: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-black text-white font-label font-bold rounded-xl text-sm hover:bg-gray-800 transition-colors mt-2 cursor-pointer"
          >
            Simpan Alamat
          </button>
        </form>
      </Modal>

      {/* Modal Peta Leaflet */}
      <MapPinPicker
        isOpen={isMapPickerOpen}
        onClose={() => setIsMapPickerOpen(false)}
        initialLat={form.latitude}
        initialLng={form.longitude}
        onSelectLocation={handleLocationSelected}
      />
    </>
  );
};

export default AddAddressModal;
