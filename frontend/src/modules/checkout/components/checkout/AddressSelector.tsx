import React from 'react';
import { MapPin, ChevronRight, AlertCircle } from 'lucide-react';
import { Button } from '../../../../shared';
import { AddressSelectorProps } from '../../../../types';

export const AddressSelector: React.FC<AddressSelectorProps> = ({
  selectedAddress,
  recipientName,
  onGoToAddressSelection,
}) => {
  return (
    <div className="relative overflow-hidden bg-white rounded-2xl border border-gray-200 shadow-xs hover:border-gray-300 transition-all">
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-red-500 fill-red-100" />
            <h2 className="text-base font-extrabold font-headline text-gray-900 tracking-tight">
              1. Alamat Pengiriman
            </h2>
          </div>

          <button
            type="button"
            onClick={onGoToAddressSelection}
            className="text-xs font-bold font-label text-blue-600 hover:text-blue-700 flex items-center gap-0.5 group cursor-pointer transition-colors"
          >
            <span>{selectedAddress ? 'Pilih Alamat Lain' : 'Tambah Alamat'}</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {selectedAddress ? (
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold font-headline text-gray-900">
                  {recipientName} ({selectedAddress.phone})
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold font-label bg-gray-100 text-gray-700 rounded uppercase">
                  {selectedAddress.label || 'Utama'}
                </span>
                {selectedAddress.is_default && (
                  <span className="px-1.5 py-0.5 text-[9px] font-bold font-label border border-red-500 text-red-600 rounded uppercase">
                    Utama
                  </span>
                )}
              </div>

              <p className="text-xs text-gray-600 font-body leading-relaxed">
                {selectedAddress.street_address}
                {selectedAddress.district ? `, ${selectedAddress.district}` : ''},{' '}
                {selectedAddress.city}
                {selectedAddress.province ? `, ${selectedAddress.province}` : ''},{' '}
                {selectedAddress.postal_code} ({selectedAddress.country || 'Indonesia'})
              </p>

              {selectedAddress.courier_notes && (
                <p className="text-[11px] text-gray-400 italic">
                  Catatan Kurir: "{selectedAddress.courier_notes}"
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onGoToAddressSelection}
              className="text-xs font-bold font-label text-blue-600 hover:text-blue-700 self-start cursor-pointer hover:underline"
            >
              Ubah Alamat &gt;
            </button>
          </div>
        ) : (
          <div className="text-center py-4">
            <AlertCircle className="w-7 h-7 text-amber-500 mx-auto mb-2" />
            <p className="text-xs font-bold font-headline text-gray-900">
              Belum ada alamat pengiriman terpilih
            </p>
            <p className="text-[11px] text-gray-500 mt-1 mb-3">
              Silakan pilih atau tambahkan alamat terlebih dahulu agar ongkir dapat dihitung.
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onGoToAddressSelection}
              className="rounded-xl font-bold font-headline text-xs px-4 py-2"
            >
              Pilih Alamat
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddressSelector;
