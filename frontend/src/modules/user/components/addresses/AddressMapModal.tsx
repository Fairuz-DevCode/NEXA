import React from 'react';
import { MapPin } from 'lucide-react';
import { MiniMapPreview } from '../../../../shared/components/MiniMapPreview';
import { AddressMapModalProps } from '../../../../types';

export const AddressMapModal: React.FC<AddressMapModalProps> = ({
  latitude,
  longitude,
  mapError,
  onOpenMapPicker,
}) => {
  const hasCoordinates = Boolean(latitude && longitude);

  return (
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
          onClick={onOpenMapPicker}
          className="px-3.5 py-1.5 text-xs font-label font-bold rounded-xl bg-sky-500 hover:bg-sky-600 text-white transition-colors cursor-pointer shadow-xs"
        >
          {hasCoordinates ? 'Ubah Titik di Peta' : 'Pilih di Peta'}
        </button>
      </div>

      {hasCoordinates ? (
        <div className="mt-2.5">
          <MiniMapPreview
            latitude={Number(latitude)}
            longitude={Number(longitude)}
            heightClass="h-52 sm:h-56"
            onClick={onOpenMapPicker}
          />
          <p className="text-[11px] text-gray-500 mt-1.5">
            Koordinat: {Number(latitude).toFixed(6)}, {Number(longitude).toFixed(6)}
          </p>
        </div>
      ) : (
        <p className="text-xs text-gray-400 mt-1.5">
          Tandai titik lokasi tepat Anda di peta agar kurir Biteship dapat menghitung ongkos kirim secara akurat.
        </p>
      )}

      {mapError && (
        <p className="text-xs text-rose-500 mt-1.5 font-semibold">
          {mapError}
        </p>
      )}
    </div>
  );
};

export default AddressMapModal;
