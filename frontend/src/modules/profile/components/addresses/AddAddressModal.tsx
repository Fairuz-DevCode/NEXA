import React from 'react';
import Modal from '../../../../shared/components/Modal';
import { MapPinPicker } from '../../../../shared/components/MapPinPicker';
import { MiniMapPreview } from '../../../../shared/components/MiniMapPreview';
import { MapPin } from 'lucide-react';
import { AddAddressModalProps } from '../../../../types';
import { useAddAddressModal } from '../../hooks/useAddAddressModal';

export const AddAddressModal: React.FC<AddAddressModalProps & { isEditing?: boolean }> = ({
  isOpen,
  onClose,
  form,
  setForm,
  onSubmit,
  isEditing = false,
}) => {
  const {
    isMapPickerOpen,
    setIsMapPickerOpen,
    mapError,
    fieldError,
    handleLocationSelected,
    handleFormSubmit,
  } = useAddAddressModal(form, setForm, onSubmit);

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={isEditing ? 'Edit Alamat Pengiriman' : 'Tambah Alamat Baru'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-3.5">
          {/* Tombol Buka Peta Pinpoint Leaflet (WAJIB) */}
          <div
            className={`p-3.5 rounded-xl border transition-all ${
              mapError
                ? 'bg-rose-50/70 border-rose-300 ring-1 ring-rose-300'
                : 'bg-gray-50 border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-label font-bold text-gray-900">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>Titik Pinpoint Peta (Wajib)</span>
                <span className="text-rose-500 font-bold">*</span>
              </div>
              <button
                type="button"
                onClick={() => setIsMapPickerOpen(true)}
                className="px-3.5 py-1.5 text-xs font-label font-bold rounded-xl bg-sky-500 hover:bg-sky-600 text-white transition-colors cursor-pointer shadow-xs"
              >
                {form.latitude && form.longitude ? 'Ubah Titik di Peta' : 'Pilih di Peta'}
              </button>
            </div>

            {form.latitude && form.longitude ? (
              <div className="mt-2.5">
                <MiniMapPreview
                  latitude={Number(form.latitude)}
                  longitude={Number(form.longitude)}
                  heightClass="h-52 sm:h-56"
                  onClick={() => setIsMapPickerOpen(true)}
                />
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

          {fieldError && (
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-label border border-rose-200">
              ⚠️ {fieldError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">
                Label Alamat
              </label>
              <input
                type="text"
                required
                placeholder="Rumah / Kantor"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">
                Nama Penerima
              </label>
              <input
                type="text"
                required
                placeholder="Nama lengkap penerima"
                value={form.recipient_name || ''}
                onChange={(e) => setForm({ ...form, recipient_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">
              Nomor HP / WhatsApp Penerima
            </label>
            <input
              type="tel"
              required
              placeholder="081234567890"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/[^\d+]/g, '') })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">
                Provinsi
              </label>
              <input
                type="text"
                required
                placeholder="DKI Jakarta"
                value={form.province || ''}
                onChange={(e) => setForm({ ...form, province: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">
                Kota / Kabupaten
              </label>
              <input
                type="text"
                required
                placeholder="Jakarta Selatan"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">
                Kecamatan
              </label>
              <input
                type="text"
                required
                placeholder="Kebayoran Baru"
                value={form.district || ''}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">
                Kode Pos (5 Digit)
              </label>
              <input
                type="text"
                required
                maxLength={5}
                placeholder="12190"
                value={form.postal_code}
                onChange={(e) => setForm({ ...form, postal_code: e.target.value.replace(/\D/g, '') })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">
              Alamat Lengkap
            </label>
            <textarea
              required
              rows={2}
              placeholder="Nama Jalan, RT/RW, No. Rumah"
              value={form.street_address}
              onChange={(e) => setForm({ ...form, street_address: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">
              Catatan Kurir / Patokan (Opsional)
            </label>
            <input
              type="text"
              placeholder="Misal: Rumah pagar hitam sebelah minimarket"
              value={form.courier_notes || ''}
              onChange={(e) => setForm({ ...form, courier_notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-label font-semibold text-gray-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={Boolean(form.is_default)}
              onChange={(e) => setForm({ ...form, is_default: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-sky-500 accent-sky-500 cursor-pointer"
            />
            <span>Jadikan sebagai alamat utama (otomatis terisi saat checkout)</span>
          </label>

          <button
            type="submit"
            className="w-full py-2.5 bg-sky-500 hover:bg-sky-600 text-white font-label font-bold rounded-xl text-sm transition-colors mt-2 cursor-pointer shadow-xs"
          >
            {isEditing ? 'Simpan Perubahan Alamat' : 'Simpan Alamat'}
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
