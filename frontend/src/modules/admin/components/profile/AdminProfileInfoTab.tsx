import React from 'react';
import { Bell, Check, CheckCircle2, Loader2 } from 'lucide-react';
import { useProfilePage } from '../../../user/hooks';

interface AdminProfileInfoTabProps {
  displayEmail: string;
}

export const AdminProfileInfoTab: React.FC<AdminProfileInfoTabProps> = ({ displayEmail }) => {
  const {
    profileForm,
    setProfileForm,
    phoneError,
    setPhoneError,
    gender,
    setGender,
    notificationPrefs,
    setNotificationPrefs,
    profileSaving,
    profileSuccess,
    handleSaveProfile,
    firstName,
    lastName,
    setFirstName,
    setLastName,
    nameParts,
    handleFirstNameChange,
    handleLastNameChange,
  } = useProfilePage();

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
            Admin Information
          </h1>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed max-w-xl">
            Kelola identitas administrator, kontak operasional toko, dan preferensi notifikasi kendali sistem NEXA.
          </p>
        </div>
        <span className="text-xs font-bold text-gray-900 font-label">
          Role: Super Admin
        </span>
      </div>

      {profileSuccess && (
        <div className="flex items-center gap-2 p-3.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-label font-bold">
          <CheckCircle2 size={16} />
          <span>Pengaturan akun admin berhasil disimpan!</span>
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-6 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
          <div className="space-y-2">
            <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
              First name
            </label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => handleFirstNameChange(e.target.value)}
              placeholder="First name"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition bg-white"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
              Last name
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => handleLastNameChange(e.target.value)}
              placeholder="Last name"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition bg-white"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
            Admin Email
          </label>
          <input
            type="email"
            disabled
            value={displayEmail}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-400 bg-gray-50/70 outline-none cursor-not-allowed"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
          <div className="space-y-2">
            <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
              Phone / WhatsApp Operasional
            </label>
            <div
              className={`flex items-center border rounded-xl overflow-hidden bg-white transition ${
                phoneError
                  ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-1 focus-within:ring-rose-500'
                  : 'border-gray-200 focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500'
              }`}
            >
              <div className="flex items-center gap-2 px-3.5 py-3 border-r border-gray-100 bg-gray-50/50 text-xs font-semibold text-gray-700 shrink-0">
                <span className="inline-block w-4 h-3 rounded-[2px] overflow-hidden border border-gray-200">
                  <span className="block h-1/2 bg-red-600" />
                  <span className="block h-1/2 bg-white" />
                </span>
                <span>(+62)</span>
              </div>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => {
                  setPhoneError('');
                  setProfileForm({ ...profileForm, phone: e.target.value });
                }}
                placeholder="812-3456-7890"
                className="w-full px-3.5 py-3 text-xs sm:text-sm text-gray-800 bg-white outline-none"
              />
            </div>
            {phoneError && (
              <p className="text-[11px] font-medium text-rose-500 pt-0.5">{phoneError}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
              Gender
            </label>
            <div className="grid grid-cols-2 gap-3 h-[46px]">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`px-4 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-between transition cursor-pointer ${
                  gender === 'male'
                    ? 'border-sky-500 bg-sky-500 text-white shadow-sm'
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span>Male</span>
                {gender === 'male' && <Check size={14} className="text-white" />}
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`px-4 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-between transition cursor-pointer ${
                  gender === 'female'
                    ? 'border-sky-500 bg-sky-500 text-white shadow-sm'
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span>Female</span>
                {gender === 'female' && <Check size={14} className="text-white" />}
              </button>
            </div>
          </div>
        </div>

        {/* Pengaturan Notifikasi Operasional Admin */}
        <div className="pt-5 border-t border-gray-100 space-y-3">
          <div className="flex items-center gap-2">
            <Bell size={15} className="text-sky-600" />
            <h3 className="text-xs font-extrabold font-headline text-gray-900">
              Notifikasi Operasional Admin
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50/70 cursor-pointer transition">
              <div>
                <p className="text-xs font-bold text-gray-800">Alert Pesanan Baru</p>
                <p className="text-[10px] text-gray-400">Pemberitahuan setiap checkout masuk</p>
              </div>
              <input
                type="checkbox"
                checked={notificationPrefs.orderEmail}
                onChange={(e) =>
                  setNotificationPrefs((p) => ({ ...p, orderEmail: e.target.checked }))
                }
                className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50/70 cursor-pointer transition">
              <div>
                <p className="text-xs font-bold text-gray-800">Alert Pembayaran Masuk</p>
                <p className="text-[10px] text-gray-400">Saat status order berubah Paid</p>
              </div>
              <input
                type="checkbox"
                checked={notificationPrefs.orderWhatsapp}
                onChange={(e) =>
                  setNotificationPrefs((p) => ({ ...p, orderWhatsapp: e.target.checked }))
                }
                className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50/70 cursor-pointer transition">
              <div>
                <p className="text-xs font-bold text-gray-800">Peringatan Stok Menipis</p>
                <p className="text-[10px] text-gray-400">Saat stok varian produk tersisa ≤ 5</p>
              </div>
              <input
                type="checkbox"
                checked={notificationPrefs.promoEmail}
                onChange={(e) =>
                  setNotificationPrefs((p) => ({ ...p, promoEmail: e.target.checked }))
                }
                className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50/70 cursor-pointer transition">
              <div>
                <p className="text-xs font-bold text-gray-800">Peringatan Keamanan Vault</p>
                <p className="text-[10px] text-gray-400">Alert saat HTTP 401/403 terdeteksi</p>
              </div>
              <input
                type="checkbox"
                checked={notificationPrefs.promoWhatsapp}
                onChange={(e) =>
                  setNotificationPrefs((p) => ({ ...p, promoWhatsapp: e.target.checked }))
                }
                className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
              />
            </label>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={profileSaving}
            className="px-7 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-label font-bold rounded-xl shadow-xs transition cursor-pointer disabled:opacity-50 flex items-center gap-2"
          >
            {profileSaving && <Loader2 size={14} className="animate-spin" />}
            <span>Save</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPhoneError('');
              setFirstName(nameParts[0] || '');
              setLastName(nameParts.slice(1).join(' ') || '');
            }}
            className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-label font-bold rounded-xl transition cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};
