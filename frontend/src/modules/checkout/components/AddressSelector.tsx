import React from 'react';
import { MapPin, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../../../shared';
import { AddressSelectorProps } from '../../../types';
import { useAddressSelector } from '../hooks/useAddressSelector';

export const AddressSelector: React.FC<AddressSelectorProps> = ({
  addresses,
  selectedAddressId,
}) => {
  const {
    selectedAddress,
    recipientName,
    handleGoToAddressSelection,
  } = useAddressSelector({
    addresses,
    selectedAddressId,
  });

  return (
    <div className="relative overflow-hidden bg-white rounded-2xl border border-gray-200 shadow-xs hover:border-gray-300 transition-all">
      <div className="p-5 sm:p-6">
        {/* Header Alamat Pengiriman */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-red-500 fill-red-100" />
            <h2 className="text-base font-extrabold font-headline text-gray-900 tracking-tight">
              1. Alamat Pengiriman
            </h2>
          </div>

          <button
            type="button"
            onClick={handleGoToAddressSelection}
            className="text-xs font-bold font-label text-blue-600 hover:text-blue-700 flex items-center gap-0.5 group cursor-pointer transition-colors"
          >
            <span>{selectedAddress ? 'Pilih Alamat Lain' : 'Tambah Alamat'}</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Isi Alamat (Shopee Style) */}
        {!selectedAddress ? (
          /* Empty State: Belum ada alamat */
          <div className="text-center py-6 px-4 bg-gray-50/60 rounded-xl border border-gray-150">
            <AlertCircle className="w-7 h-7 text-amber-500 mx-auto mb-2" />
            <p className="text-xs font-semibold text-gray-700 mb-1">
              Belum ada alamat pengiriman tersimpan
            </p>
            <p className="text-[11px] text-gray-500 mb-4 max-w-sm mx-auto">
              Silakan pilih atau tambahkan alamat pengiriman untuk melanjutkan pemesanan checkout Anda.
            </p>
            <Button
              type="button"
              variant="primary"
              size="sm"
              icon={MapPin}
              onClick={handleGoToAddressSelection}
            >
              Pilih / Tambah Alamat
            </Button>
          </div>
        ) : (
          /* Card Alamat Terpilih Shopee Style */
          <div
            onClick={handleGoToAddressSelection}
            className="group/card cursor-pointer p-3.5 sm:p-4 rounded-xl bg-gray-50/50 hover:bg-gray-50 border border-gray-150 transition-all"
            title="Klik untuk memilih alamat lain"
          >
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 mb-1.5">
              <span className="text-sm font-extrabold text-gray-900 font-headline">
                {recipientName} ({selectedAddress.phone})
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-extrabold font-label uppercase px-2 py-0.5 bg-gray-200 text-gray-800 rounded">
                  {selectedAddress.label || 'Rumah'}
                </span>
                <span className="text-[10px] font-bold font-label uppercase px-2 py-0.5 border border-red-500 text-red-600 rounded bg-red-50/40">
                  Utama
                </span>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed font-body">
              {[
                selectedAddress.street_address,
                selectedAddress.district,
                selectedAddress.city,
                selectedAddress.province,
                selectedAddress.postal_code,
              ]
                .filter(Boolean)
                .join(', ')}{' '}
              ({selectedAddress.country})
            </p>
            {selectedAddress.courier_notes && (
              <p className="text-[11px] text-gray-500 mt-1 italic">
                Catatan kurir: {selectedAddress.courier_notes}
              </p>
            )}

            <div className="mt-2.5 flex items-center justify-between">
              {selectedAddress.latitude && selectedAddress.longitude ? (
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60 font-medium">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Titik Peta Terpasang Akurat</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60 font-medium">
                  <span>Pin Peta Belum Diatur</span>
                </span>
              )}

              <span className="text-[11px] font-bold font-label text-blue-600 group-hover/card:underline">
                Ubah Alamat &gt;
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddressSelector;
