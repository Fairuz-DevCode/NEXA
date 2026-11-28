import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { AddressCardProps } from '../../../../types';

export const AddressCard: React.FC<AddressCardProps> = ({
  address,
  isDefault,
  onSetDefault,
  onEdit,
  onDelete,
}) => {
  const regionParts = [
    address.district,
    address.city,
    address.province,
    address.postal_code,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div
      className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
        isDefault
          ? 'border-sky-500 bg-sky-50/20 ring-1 ring-sky-500 shadow-2xs'
          : 'border-gray-200 hover:border-gray-300 bg-white'
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-xs font-headline text-gray-900">
              {address.label || 'Alamat Penerima'}
            </span>
            {address.recipient_name && (
              <span className="text-[11px] font-medium text-gray-500">
                • {address.recipient_name}
              </span>
            )}
          </div>
          {isDefault && (
            <span className="text-[10px] font-label font-bold px-2 py-0.5 rounded-full bg-sky-500 text-white shrink-0">
              Default
            </span>
          )}
        </div>
        <p className="text-xs text-gray-800 font-semibold mb-1">
          Telp: {address.phone}
        </p>
        <p className="text-xs text-gray-600 leading-relaxed font-body">
          {address.street_address}
          {regionParts ? `, ${regionParts}` : ''}
        </p>
        {address.courier_notes && (
          <p className="text-[11px] text-gray-500 mt-1.5 italic">
            Catatan kurir: {address.courier_notes}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
        {!isDefault ? (
          <button
            type="button"
            onClick={onSetDefault}
            className="text-xs font-label font-bold text-sky-600 hover:underline cursor-pointer"
          >
            Set as Default
          </button>
        ) : (
          <span className="text-[11px] text-gray-400 font-label">
            Alamat Utama
          </span>
        )}

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            className="p-1.5 text-gray-400 hover:text-sky-600 rounded-lg hover:bg-sky-50 transition cursor-pointer"
            title="Edit Alamat"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
            title="Hapus Alamat"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
