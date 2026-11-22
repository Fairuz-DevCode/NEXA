import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Plus, Check, CheckCircle2, AlertCircle, Settings } from 'lucide-react';
import { Address } from '../../../types';
import { useAuth } from '../../auth';
import { getAddresses, createAddress } from '../services/checkoutApi';
import AddAddressModal from '../components/AddAddressModal';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';

export const CheckoutAddressSelect: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | number | null>(null);

  // Modal Add Address State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newAddrForm, setNewAddrForm] = useState<{
    label: string;
    phone: string;
    street_address: string;
    city: string;
    country: string;
    postal_code: string;
    latitude?: number | null;
    longitude?: number | null;
  }>({
    label: 'Rumah',
    phone: currentUser?.phone || '',
    street_address: '',
    city: '',
    country: 'Indonesia',
    postal_code: '',
    latitude: null,
    longitude: null,
  });

  const defaultProfileAddressId = localStorage.getItem('nexa_default_address_id');

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const data = await getAddresses();
      setAddresses(data || []);

      // Tentukan alamat yang terpilih saat ini
      const activeCheckoutId = localStorage.getItem('nexa_checkout_address_id');
      if (activeCheckoutId && data?.some((a) => String(a.id) === String(activeCheckoutId))) {
        setSelectedId(activeCheckoutId);
      } else if (defaultProfileAddressId && data?.some((a) => String(a.id) === String(defaultProfileAddressId))) {
        setSelectedId(defaultProfileAddressId);
      } else if (data && data.length > 0 && data[0].id) {
        setSelectedId(data[0].id);
      }
    } catch {
      // Handle error gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleConfirmSelection = (idToConfirm?: string | number) => {
    const finalId = idToConfirm || selectedId;
    if (!finalId) {
      alert('Pilih alamat pengiriman terlebih dahulu.');
      return;
    }
    localStorage.setItem('nexa_checkout_address_id', String(finalId));
    navigate('/checkout');
  };

  const handleAddNewAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await createAddress(newAddrForm);
      setIsAddModalOpen(false);
      // Reset form
      setNewAddrForm({
        label: 'Rumah',
        phone: currentUser?.phone || '',
        street_address: '',
        city: '',
        country: 'Indonesia',
        postal_code: '',
        latitude: null,
        longitude: null,
      });
      // Refresh and auto-select newly added address
      await fetchAddresses();
      if (created?.id) {
        setSelectedId(created.id);
        localStorage.setItem('nexa_checkout_address_id', String(created.id));
      }
    } catch (err: any) {
      alert('Gagal menambah alamat: ' + (err.response?.data?.message || err.message));
    }
  };

  if (loading) {
    return <LoadingSpinner text="Memuat daftar alamat..." />;
  }

  const selectedAddressObj = addresses.find((a) => String(a.id) === String(selectedId));

  return (
    <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 py-8 font-body max-w-4xl mx-auto min-h-[calc(100vh-80px)] flex flex-col justify-between">
      <div>
        {/* Top Navigation & Breadcrumb */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-150">
          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="inline-flex items-center gap-1.5 text-xs font-bold font-label text-gray-600 hover:text-black transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Checkout</span>
          </button>

          <Link
            to="/profile?tab=address"
            className="inline-flex items-center gap-1.5 text-xs font-bold font-label text-gray-500 hover:text-black transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Kelola di Profil</span>
          </Link>
        </div>

        {/* Page Title & Add Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-black font-headline text-gray-900 tracking-tight">
              Pilih Alamat Pengiriman
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Pilih salah satu alamat di bawah ini untuk digunakan pada pesanan checkout Anda.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-black hover:bg-gray-800 text-white rounded-xl text-xs font-bold font-label transition-colors shadow-xs cursor-pointer shrink-0 self-start sm:self-center"
          >
            <Plus size={15} />
            <span>Tambah Alamat Baru</span>
          </button>
        </div>

        {/* List of Addresses */}
        {addresses.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200">
            <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-gray-900 mb-1">Belum Ada Alamat Pengiriman</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto mb-5">
              Anda belum memiliki alamat pengiriman tersimpan di akun. Tambahkan alamat pertama sekarang.
            </p>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold font-label rounded-xl shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
            >
              <Plus size={15} />
              <span>Tambah Alamat Sekarang</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3.5 mb-24">
            {addresses.map((addr, index) => {
              const isSelected = String(addr.id) === String(selectedId);
              const isDefaultProfile =
                String(addr.id) === String(defaultProfileAddressId) ||
                (!defaultProfileAddressId && index === 0);

              return (
                <div
                  key={addr.id}
                  onClick={() => setSelectedId(addr.id!)}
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
                          {currentUser?.username || currentUser?.name || 'Penerima'}
                        </span>
                        <span className="text-xs text-gray-600 font-medium">({addr.phone})</span>

                        <span className="text-[10px] font-bold font-label uppercase px-2 py-0.5 bg-gray-100 text-gray-700 rounded-md border border-gray-200">
                          {addr.label || 'Rumah'}
                        </span>

                        {isDefaultProfile && (
                          <span className="text-[10px] font-bold font-label uppercase px-2 py-0.5 border border-red-500 text-red-600 rounded-md bg-red-50/50">
                            Utama
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-gray-700 leading-relaxed font-body">
                        {addr.street_address}, {addr.city}, {addr.postal_code} ({addr.country})
                      </p>

                      <div className="mt-2.5 flex items-center gap-3">
                        {addr.latitude && addr.longitude ? (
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
                          handleConfirmSelection(addr.id!);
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
            })}
          </div>
        )}
      </div>

      {/* ── BOTTOM STICKY BAR (Pilihan Alamat) ── */}
      {addresses.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 py-3.5 px-4 sm:px-8 shadow-lg">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
            <div className="flex-1 truncate">
              <span className="text-[11px] font-label font-bold text-gray-400 uppercase tracking-wider block">
                Alamat Terpilih:
              </span>
              <p className="text-xs font-bold font-headline text-gray-900 truncate">
                {selectedAddressObj ? (
                  <>
                    <span className="text-blue-600">[{selectedAddressObj.label || 'Rumah'}]</span>{' '}
                    {selectedAddressObj.street_address}, {selectedAddressObj.city}
                  </>
                ) : (
                  'Pilih salah satu alamat di atas'
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-bold font-label rounded-xl transition cursor-pointer"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={() => handleConfirmSelection()}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold font-label rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Check size={14} />
                <span>Gunakan Alamat Ini</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah Alamat Baru */}
      <AddAddressModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        form={newAddrForm}
        setForm={setNewAddrForm}
        onSubmit={handleAddNewAddressSubmit}
      />
    </div>
  );
};

export default CheckoutAddressSelect;
