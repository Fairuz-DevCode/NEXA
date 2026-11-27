import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Address } from '../../../types';

interface CheckoutAddressCardProps {
  address: Address;
  isSelected: boolean;
  isDefaultProfile: boolean;
  recipientName: string;
  onSelect: (id: string | number) => void;
  onConfirm: (id: string | number) => void;
}

export const CheckoutAddressCard: React.FC<CheckoutAddressCardProps> = ({
  address,
  isSelected,
  isDefaultProfile,
  recipientName,
  onSelect,
  onConfirm,
}) => {
  return (
    <div
      onClick={() => onSelect(address.id!)}
      className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer relative ${
        isSelected
          ? 'border-blue-600 bg-blue-50/20 shadow-sm ring-1 ring-blue-600/30'
          : 'border-gray-200 bg-white hover:border-gray-300'
      }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Radio Button Circle Indicator */}
        <div className="pt-0.5 shrink-0">
          <div
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
              isSelected
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-gray-300 bg-white'
            }`}
          >
            {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
          </div>
        </div>

        {/* Address Content */}
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-sm font-extrabold text-gray-900 font-headline">
              {address.recipient_name || recipientName}
            </span>
            <span className="text-xs text-gray-600 font-medium">({address.phone})</span>

            <span className="text-[10px] font-bold font-label uppercase px-2 py-0.5 bg-gray-100 text-gray-700 rounded-md border border-gray-200">
              {address.label || 'Rumah'}
            </span>

            {(address.is_default || isDefaultProfile) && (
              <span className="text-[10px] font-bold font-label uppercase px-2 py-0.5 border border-red-500 text-red-600 rounded-md bg-red-50/50">
                Utama
              </span>
            )}
          </div>

          <p className="text-xs text-gray-700 leading-relaxed font-body">
            {[
              address.street_address,
              address.district,
              address.city,
              address.province,
              address.postal_code,
            ]
              .filter(Boolean)
              .join(', ')}{' '}
            ({address.country})
          </p>
          {address.courier_notes && (
            <p className="text-[11px] text-gray-500 mt-1 italic">
              Catatan kurir: {address.courier_notes}
            </p>
          )}

          <div className="mt-2.5 flex items-center gap-3">
            {address.latitude && address.longitude ? (
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60 font-medium">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>Titik Peta Tersimpan</span>
              </span>
            ) : (
              <span className="text-[10px] text-gray-400">Belum ada titik pin peta</span>
            )}
          </div>
        </div>

        {/* Quick Select Button on Right */}
        <div className="hidden sm:flex shrink-0 items-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onConfirm(address.id!);
            }}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              isSelected
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            {isSelected ? 'Gunakan Alamat Ini' : 'Pilih'}
          </button>
        </div>
      </div>
    </div>
  );
};
