import React from 'react';
import { AddressLocationModalProps } from '../../../../types';

export const AddressLocationModal: React.FC<AddressLocationModalProps> = ({
  province,
  city,
  district,
  postalCode,
  streetAddress,
  courierNotes,
  isDefault,
  onProvinceChange,
  onCityChange,
  onDistrictChange,
  onPostalCodeChange,
  onStreetAddressChange,
  onCourierNotesChange,
  onIsDefaultChange,
}) => (
  <div className="space-y-3.5">
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="block text-xs font-label font-bold text-gray-700 mb-1">
          Provinsi
        </label>
        <input
          type="text"
          required
          placeholder="DKI Jakarta"
          value={province || ''}
          onChange={(e) => onProvinceChange(e.target.value)}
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
          value={city}
          onChange={(e) => onCityChange(e.target.value)}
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
          placeholder="Tebet"
          value={district || ''}
          onChange={(e) => onDistrictChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-xs font-label font-bold text-gray-700 mb-1">
          Kode Pos
        </label>
        <input
          type="text"
          required
          placeholder="12810"
          value={postalCode}
          onChange={(e) => onPostalCodeChange(e.target.value)}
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
        placeholder="Nama jalan, nomor rumah, RT/RW, blok, patokan spesifik"
        value={streetAddress}
        onChange={(e) => onStreetAddressChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
      />
    </div>

    <div>
      <label className="block text-xs font-label font-bold text-gray-700 mb-1">
        Catatan untuk Kurir (Opsional)
      </label>
      <input
        type="text"
        placeholder="Contoh: Titipkan di satpam, pagar warna hitam"
        value={courierNotes || ''}
        onChange={(e) => onCourierNotesChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
      />
    </div>

    <label className="flex items-center gap-2 cursor-pointer pt-1">
      <input
        type="checkbox"
        checked={isDefault || false}
        onChange={(e) => onIsDefaultChange(e.target.checked)}
        className="rounded text-sky-500 focus:ring-sky-500 w-4 h-4"
      />
      <span className="text-xs text-gray-700 font-label font-bold">
        Jadikan sebagai alamat utama (default)
      </span>
    </label>
  </div>
);

export default AddressLocationModal;
