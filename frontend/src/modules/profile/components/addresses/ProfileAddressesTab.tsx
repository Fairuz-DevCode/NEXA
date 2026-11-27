import React from 'react';
import { MapPin, Plus, Trash2, Pencil, Loader2 } from 'lucide-react';
import { Address, ProfileAddressesTabProps } from '../../../../types';

// ==========================================
// 1. SUB-KOMPONEN: HEADER
// ==========================================
const AddressHeader: React.FC<{ onOpenAddModal: () => void }> = ({ onOpenAddModal }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-gray-100">
    <div className="flex items-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 shrink-0 border border-sky-100/80">
        <MapPin size={28} className="stroke-[1.8]" />
      </div>
      <div>
        <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
          Addresses
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Kelola alamat pengiriman pesanan produk streetwear Anda
        </p>
      </div>
    </div>

    <button
      type="button"
      onClick={onOpenAddModal}
      className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-xs font-label font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
    >
      <Plus size={14} />
      <span>Add New Address</span>
    </button>
  </div>
);

// ==========================================
// 2. SUB-KOMPONEN: EMPTY STATE
// ==========================================
const AddressEmptyState: React.FC<{ onOpenAddModal: () => void }> = ({ onOpenAddModal }) => (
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
      onClick={onOpenAddModal}
      className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-label font-bold rounded-xl transition cursor-pointer"
    >
      + Tambah Alamat Sekarang
    </button>
  </div>
);

// ==========================================
// 3. SUB-KOMPONEN: KARTU ALAMAT
// ==========================================
interface AddressCardProps {
  address: Address;
  isDefault: boolean;
  onSetDefault: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const AddressCard: React.FC<AddressCardProps> = ({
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

// ==========================================
// 4. KOMPONEN UTAMA (ORCHESTRATOR)
// ==========================================
export const ProfileAddressesTab: React.FC<ProfileAddressesTabProps> = ({
  addresses,
  loadingAddresses,
  defaultAddressId,
  onOpenAddModal,
  onEditAddress,
  onSetDefaultAddress,
  onDeleteAddress,
}) => {
  return (
    <div className="space-y-6">
      <AddressHeader onOpenAddModal={onOpenAddModal} />

      {loadingAddresses ? (
        <div className="py-12 flex justify-center items-center">
          <Loader2 size={24} className="animate-spin text-gray-400" />
        </div>
      ) : addresses.length === 0 ? (
        <AddressEmptyState onOpenAddModal={onOpenAddModal} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <AddressCard
              key={addr.id}
              address={addr}
              isDefault={
                Boolean(addr.is_default) ||
                String(addr.id) === String(defaultAddressId)
              }
              onSetDefault={() => onSetDefaultAddress(addr.id!)}
              onEdit={() => onEditAddress(addr)}
              onDelete={() => onDeleteAddress(addr.id!)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
