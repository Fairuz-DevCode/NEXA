import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { Address } from '../../../types';
import { useAuth } from '../../auth';

interface AddressSelectorProps {
  addresses: Address[];
  selectedAddressId: number | string | null;
  onSelectAddress?: (id: number | string) => void;
}

export const AddressSelector: React.FC<AddressSelectorProps> = ({
  addresses,
  selectedAddressId,
}) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  // Cari alamat yang sedang terpilih atau alamat pertama
  const selectedAddress =
    addresses.find((a) => String(a.id) === String(selectedAddressId)) ||
    addresses[0] ||
    null;

  const handleGoToAddressSelection = () => {
    navigate('/checkout/address');
  };

  return (
    <div className="relative overflow-hidden bg-white rounded-2xl border border-gray-200 shadow-xs hover:border-gray-300 transition-all">
      {/* ── SHOPEE-STYLE TOP RIBBON (Decorative Postal Stripe) ── */}
      <div className="h-1 w-full bg-[repeating-linear-gradient(45deg,#ef4444,#ef4444_20px,#3b82f6_20px,#3b82f6_40px,#ffffff_40px,#ffffff_48px)] opacity-85" />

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
            <button
              type="button"
              onClick={handleGoToAddressSelection}
              className="px-5 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold font-label rounded-xl shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Pilih / Tambah Alamat</span>
            </button>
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
                {currentUser?.username || currentUser?.name || 'Penerima'} ({selectedAddress.phone})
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
              {selectedAddress.street_address}, {selectedAddress.city}, {selectedAddress.postal_code} ({selectedAddress.country})
            </p>

            <div className="mt-2.5 flex items-center justify-between">
              {selectedAddress.latitude && selectedAddress.longitude ? (
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60 font-medium">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Titik Peta Terpasang Akurat</span>
                </span>
              ) : (
                <span className="text-[10px] text-gray-400">
                  Alamat pengiriman pesanan Anda
                </span>
              )}

              <span className="text-[11px] font-bold text-gray-500 group-hover/card:text-blue-600 flex items-center gap-0.5">
                <span>Klik untuk ganti alamat</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddressSelector;
