import React, { useState, useEffect, useCallback } from 'react';
import {
  MapPin,
  Plus,
  Edit3,
  Trash2,
  Star,
  Loader2,
  Building2,
  Phone,
  Power,
  Search,
} from 'lucide-react';
import Modal from '../../../shared/components/Modal';
import { MapPinPicker, SelectedLocationData } from '../../../shared/components/MapPinPicker';
import { MiniMapPreview } from '../../../shared/components/MiniMapPreview';
import { useToast } from '../../../shared/components/Toast';
import {
  adminCreateStoreBranch,
  adminDeleteStoreBranch,
  adminGetStoreAddress,
  adminSetPrimaryStoreBranch,
  adminToggleStoreBranch,
  adminUpdateStoreAddress,
  adminUpdateStoreBranch,
} from '../services/adminApi';
import { StoreAddressData } from '../types';

const EMPTY_BRANCH_FORM: StoreAddressData = {
  store_name: '',
  contact_name: '',
  contact_phone: '',
  street_address: '',
  district: '',
  city: '',
  province: '',
  postal_code: '',
  country: 'Indonesia',
  latitude: null,
  longitude: null,
  is_primary: false,
  is_active: true,
};

interface StoreBranchesTabProps {
  defaultContactName?: string;
  defaultContactPhone?: string;
}

export const StoreBranchesTab: React.FC<StoreBranchesTabProps> = ({
  defaultContactName = '',
  defaultContactPhone = '',
}) => {
  const toast = useToast();
  const [branches, setBranches] = useState<StoreAddressData[]>([]);
  const [storeConfigured, setStoreConfigured] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [branchFilter, setBranchFilter] = useState<'Semua' | 'Utama' | 'Aktif'>('Semua');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [editingBranchId, setEditingBranchId] = useState<number | null>(null);
  const [form, setForm] = useState<StoreAddressData>(EMPTY_BRANCH_FORM);

  const loadBranches = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminGetStoreAddress();
      setBranches(res.addresses || (res.address ? [res.address] : []));
      setStoreConfigured(Boolean(res.is_configured));
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Gagal memuat daftar cabang toko');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  const handleOpenCreate = () => {
    setFormError(null);
    setEditingBranchId(null);
    setForm({
      ...EMPTY_BRANCH_FORM,
      contact_name: defaultContactName,
      contact_phone: defaultContactPhone,
      is_primary: branches.length === 0,
    });
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (branch: StoreAddressData) => {
    setFormError(null);
    setEditingBranchId(branch.id || null);
    setForm({
      ...EMPTY_BRANCH_FORM,
      ...branch,
      district: branch.district || '',
    });
    setIsFormModalOpen(true);
  };

  const handleMapSelect = (data: SelectedLocationData) => {
    setForm((prev) => ({
      ...prev,
      latitude: data.latitude,
      longitude: data.longitude,
      street_address: data.street_address || prev.street_address,
      city: data.city || prev.city,
      postal_code: data.postal_code || prev.postal_code,
    }));
    setIsMapOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setFormError(null);
      let res;
      try {
        res = editingBranchId
          ? await adminUpdateStoreBranch(editingBranchId, form)
          : await adminCreateStoreBranch(form);
      } catch (apiErr: any) {
        if (
          apiErr?.response?.status === 404 &&
          ((!editingBranchId && branches.length === 0) || (editingBranchId !== null && branches.length <= 1))
        ) {
          res = await adminUpdateStoreAddress(form);
        } else {
          throw apiErr;
        }
      }
      setBranches(res.addresses || []);
      setStoreConfigured(Boolean(res.is_configured));
      setIsFormModalOpen(false);
      toast.success(
        editingBranchId
          ? 'Data cabang toko berhasil diperbarui'
          : 'Cabang toko baru berhasil ditambahkan'
      );
    } catch (err: any) {
      const status = err?.response?.status;
      const msg =
        status === 404
          ? 'Endpoint multi-cabang (/api/admin/store-addresses) belum aktif di container backend (404). Jalankan: docker compose up -d --build backend'
          : err?.response?.data?.message || err?.message || 'Gagal menyimpan cabang toko';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleSetPrimary = async (id: number) => {
    try {
      const res = await adminSetPrimaryStoreBranch(id);
      setBranches(res.addresses || []);
      setStoreConfigured(Boolean(res.is_configured));
      toast.success('Cabang utama berhasil diperbarui');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Gagal mengubah cabang utama');
    }
  };

  const handleToggleActive = async (id: number) => {
    try {
      const res = await adminToggleStoreBranch(id);
      setBranches(res.addresses || []);
      setStoreConfigured(Boolean(res.is_configured));
      toast.success('Status keaktifan cabang diperbarui');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Gagal mengubah status cabang');
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Hapus cabang "${name}" secara permanen?`)) return;
    try {
      const res = await adminDeleteStoreBranch(id);
      setBranches(res.addresses || []);
      setStoreConfigured(Boolean(res.is_configured));
      toast.success(`Cabang "${name}" dihapus`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Gagal menghapus cabang');
    }
  };

  const displayedBranches = branches.filter((b) => {
    if (branchFilter === 'Utama' && !b.is_primary) return false;
    if (branchFilter === 'Aktif' && !b.is_active) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      b.store_name?.toLowerCase().includes(q) ||
      b.city?.toLowerCase().includes(q) ||
      b.district?.toLowerCase().includes(q) ||
      b.contact_name?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header & Action Button with Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
              Store Address &amp; Cabang ({branches.length})
            </h1>
            {storeConfigured && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border bg-emerald-50 text-emerald-700 border-emerald-200">
                • Ongkir Aktif
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed max-w-2xl">
            Kelola satu atau beberapa cabang toko/gudang. Saat customer checkout, ongkos kirim otomatis dihitung dari cabang aktif yang jaraknya paling dekat ke alamat customer.
          </p>
        </div>

        {/* Action Button & Search Bar at Top Right */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto justify-end">
          {/* Search Bar */}
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Cari cabang, kota, kontak..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-black outline-none"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-label font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Plus size={15} />
            <span>Tambah Cabang</span>
          </button>
        </div>
      </div>

      {/* Sub Tabs: Filter Cabang di bawah garis line border */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {(['Semua', 'Utama', 'Aktif'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setBranchFilter(tab)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold font-label transition-all cursor-pointer ${
              branchFilter === tab
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {tab === 'Semua' ? 'Semua Cabang' : `Cabang ${tab}`}
          </button>
        ))}
      </div>

      {/* List Cabang */}
      {loading ? (
        <div className="py-12 flex items-center justify-center text-gray-400 text-xs gap-2">
          <Loader2 size={16} className="animate-spin text-sky-500" />
          <span>Memuat daftar cabang toko...</span>
        </div>
      ) : branches.length === 0 ? (
        <div className="p-10 rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto">
            <Building2 size={22} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-gray-900">Belum Ada Cabang Toko</h3>
            <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
              Tambahkan minimal 1 alamat cabang toko/gudang lengkap dengan titik peta agar perhitungan ongkos kirim Biteship aktif saat customer checkout.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl transition cursor-pointer inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>Buat Cabang Pertama</span>
          </button>
        </div>
      ) : displayedBranches.length === 0 ? (
        <div className="p-8 rounded-2xl border border-gray-100 bg-gray-50/50 text-center text-xs text-gray-400">
          Tidak ada cabang yang cocok dengan pencarian atau filter Anda.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {displayedBranches.map((b) => (
            <div
              key={b.id}
              className={`p-5 rounded-2xl border transition-all ${
                b.is_active
                  ? b.is_primary
                    ? 'border-sky-300 bg-sky-50/20 shadow-xs'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                  : 'border-gray-200 bg-gray-50/70 opacity-75'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Building2 size={16} className="text-sky-600 shrink-0" />
                    <h3 className="text-sm font-extrabold font-headline text-gray-900">
                      {b.store_name}
                    </h3>
                    {b.is_primary && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-sky-500 text-white">
                        CABANG UTAMA
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        b.is_active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-gray-100 text-gray-500 border-gray-200'
                      }`}
                    >
                      {b.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600 font-medium">
                    <span>PIC: <strong className="text-gray-800">{b.contact_name}</strong></span>
                    <span className="inline-flex items-center gap-1">
                      <Phone size={12} className="text-gray-400" />
                      {b.contact_phone}
                    </span>
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed">
                    {b.street_address}
                    {b.district ? `, Kec. ${b.district}` : ''}, {b.city}
                    {b.province ? `, ${b.province}` : ''} — <strong className="font-mono">{b.postal_code}</strong>
                  </p>

                  <div className="pt-1">
                    {b.latitude && b.longitude ? (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200">
                        <MapPin size={12} />
                        Titik Lokasi Terpasang
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                        <MapPin size={12} />
                        Pin Peta Belum Diatur (Disarankan edit untuk akurasi jarak terdekat)
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap sm:flex-col items-stretch sm:items-end gap-2 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(b)}
                      className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 size={13} />
                      <span>Edit</span>
                    </button>

                    {b.id && (
                      <button
                        type="button"
                        onClick={() => handleToggleActive(b.id!)}
                        title={b.is_active ? 'Nonaktifkan Cabang' : 'Aktifkan Cabang'}
                        className="px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Power size={13} className={b.is_active ? 'text-emerald-600' : 'text-gray-400'} />
                      </button>
                    )}

                    {b.id && (
                      <button
                        type="button"
                        onClick={() => handleDelete(b.id!, b.store_name)}
                        title="Hapus Cabang"
                        className="p-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>

                  {!b.is_primary && b.id && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(b.id!)}
                      className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Star size={12} />
                      <span>Jadikan Utama</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Create / Edit Cabang */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingBranchId ? 'Edit Alamat Cabang Toko' : 'Tambah Cabang Toko Baru'}
        maxWidth="max-w-lg sm:max-w-2xl lg:max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 font-body">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {formError}
            </div>
          )}
          {/* Map Pinpoint */}
          <div className="p-3.5 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
                <MapPin className="w-4 h-4 text-sky-600" />
                <span>Titik Koordinat Cabang (Untuk Jarak Terdekat)</span>
              </div>
              <button
                type="button"
                onClick={() => setIsMapOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition cursor-pointer"
              >
                {form.latitude && form.longitude ? 'Ubah Titik di Peta' : 'Pilih Lokasi di Peta'}
              </button>
            </div>
            {form.latitude && form.longitude ? (
              <MiniMapPreview
                latitude={Number(form.latitude)}
                longitude={Number(form.longitude)}
                heightClass="h-56 sm:h-64"
                onClick={() => setIsMapOpen(true)}
              />
            ) : (
              <p className="text-[11px] text-gray-500">
                Pilih lokasi di peta agar jarak cabang ke customer dihitung otomatis secara akurat.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold font-label text-gray-700">
                Nama Cabang / Toko *
              </label>
              <input
                type="text"
                required
                value={form.store_name}
                onChange={(e) => setForm({ ...form, store_name: e.target.value })}
                placeholder="e.g. NEXA Cabang Surabaya"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold font-label text-gray-700">
                Nama Kontak / PIC *
              </label>
              <input
                type="text"
                required
                value={form.contact_name}
                onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                placeholder="Penanggung jawab cabang"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold font-label text-gray-700">
                Nomor Telepon / WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={form.contact_phone}
                onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                placeholder="081234567890"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold font-label text-gray-700">
                Kode Pos *
              </label>
              <input
                type="text"
                required
                value={form.postal_code}
                onChange={(e) => setForm({ ...form, postal_code: e.target.value })}
                placeholder="e.g. 60111"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold font-label text-gray-700">
              Alamat Lengkap Cabang *
            </label>
            <textarea
              rows={2}
              required
              value={form.street_address}
              onChange={(e) => setForm({ ...form, street_address: e.target.value })}
              placeholder="Nama jalan, nomor gedung, patokan..."
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold font-label text-gray-700">Kecamatan</label>
              <input
                type="text"
                value={form.district || ''}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                placeholder="Kecamatan"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold font-label text-gray-700">Kota / Kabupaten *</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g. Surabaya"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold font-label text-gray-700">Provinsi</label>
              <input
                type="text"
                value={form.province}
                onChange={(e) => setForm({ ...form, province: e.target.value })}
                placeholder="e.g. Jawa Timur"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-1 text-xs font-semibold text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.is_primary)}
              onChange={(e) => setForm({ ...form, is_primary: e.target.checked })}
              className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
            />
            <span>Jadikan sebagai cabang utama (fallback jika customer belum pin peta)</span>
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setIsFormModalOpen(false)}
              className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              <span>{editingBranchId ? 'Simpan Perubahan' : 'Simpan Cabang'}</span>
            </button>
          </div>
        </form>
      </Modal>

      <MapPinPicker
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        initialLat={form.latitude}
        initialLng={form.longitude}
        onSelectLocation={handleMapSelect}
      />
    </div>
  );
};
