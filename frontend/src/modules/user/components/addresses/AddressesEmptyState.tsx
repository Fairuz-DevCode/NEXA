import React from 'react';
import { MapPin } from 'lucide-react';
import { AddressesEmptyStateProps } from '../../../../types';

export const AddressesEmptyState: React.FC<AddressesEmptyStateProps> = ({ onAddAddress }) => (
  <div className="py-14 text-center border-2 border-dashed border-gray-200 rounded-2xl">
    <MapPin size={32} className="mx-auto text-gray-400 mb-2" />
    <h4 className="text-sm font-bold text-gray-800 mb-1">
      Belum Ada Alamat Tersimpan
    </h4>
    <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">
      Tambahkan alamat Anda untuk mempermudah perhitungan ongkir Biteship saat checkout.
    </p>
    <button
      type="button"
      onClick={onAddAddress}
      className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-label font-bold rounded-xl transition cursor-pointer"
    >
      + Tambah Alamat Sekarang
    </button>
  </div>
);

export default AddressesEmptyState;
