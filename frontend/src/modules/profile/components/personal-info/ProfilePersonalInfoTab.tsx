import React from 'react';
import { CheckCircle2, Check, Loader2, Bell } from 'lucide-react';
import { ProfilePersonalInfoTabProps } from '../../../../types';

// ==========================================
// KONSTANTA LOKAL
// ==========================================
const SHOE_SIZES = ['38', '39', '40', '41', '42', '43', '44', '45'];
const CLOTHING_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const STYLES = ['Streetwear', 'Minimalist', 'Sporty', 'Vintage'];

const NOTIF_OPTIONS = [
  {
    key: 'orderEmail' as const,
    title: 'Status Pesanan (Email)',
    desc: 'Update pembayaran & resi pengiriman',
  },
  {
    key: 'orderWhatsapp' as const,
    title: 'Status Pesanan (WhatsApp)',
    desc: 'Notifikasi instan kurir & pengiriman',
  },
  {
    key: 'promoEmail' as const,
    title: 'Promo & New Drop (Email)',
    desc: 'Info rilis sneakers & voucher eksklusif',
  },
  {
    key: 'promoWhatsapp' as const,
    title: 'Promo & New Drop (WhatsApp)',
    desc: 'Pemberitahuan flash sale & member promo',
  },
];

// ==========================================
// 1. SUB-KOMPONEN: HEADER & STATUS
// ==========================================
const PersonalInfoHeader: React.FC<{ profileSuccess: boolean }> = ({ profileSuccess }) => (
  <div className="space-y-4">
    <div className="pb-6 border-b border-gray-100">
      <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
        Personal Information
      </h1>
      <p className="text-xs text-gray-400 mt-1 leading-relaxed max-w-xl">
        Perbarui rincian akun, preferensi ukuran streetwear, dan informasi kontak pribadi Anda untuk kemudahan verifikasi dan pengiriman pesanan.
      </p>
    </div>

    {profileSuccess && (
      <div className="flex items-center gap-2 p-3.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-label font-bold">
        <CheckCircle2 size={16} />
        <span>Data profil berhasil disimpan!</span>
      </div>
    )}
  </div>
);

// ==========================================
// 2. SUB-KOMPONEN: INFORMASI DASAR (NAMA, EMAIL, KONTAK, GENDER)
// ==========================================
interface BasicInfoFieldsProps {
  firstName: string;
  lastName: string;
  displayEmail: string;
  phone: string;
  phoneError: string | null;
  birthDate: string;
  gender: 'male' | 'female' | '';
  onFirstNameChange: (val: string) => void;
  onLastNameChange: (val: string) => void;
  onPhoneChange: (val: string) => void;
  onBirthDateChange: (val: string) => void;
  onGenderChange: (val: 'male' | 'female') => void;
}

const BasicInfoFields: React.FC<BasicInfoFieldsProps> = ({
  firstName,
  lastName,
  displayEmail,
  phone,
  phoneError,
  birthDate,
  gender,
  onFirstNameChange,
  onLastNameChange,
  onPhoneChange,
  onBirthDateChange,
  onGenderChange,
}) => (
  <div className="space-y-5">
    {/* First & Last Name */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
      <div className="space-y-2">
        <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
          First name
        </label>
        <input
          type="text"
          required
          value={firstName}
          onChange={(e) => onFirstNameChange(e.target.value)}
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
          onChange={(e) => onLastNameChange(e.target.value)}
          placeholder="Last name"
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition bg-white"
        />
      </div>
    </div>

    {/* Email */}
    <div className="space-y-2">
      <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
        Email
      </label>
      <input
        type="email"
        value={displayEmail}
        disabled
        className="w-full px-4 py-3 border border-gray-200 bg-gray-50/70 rounded-xl text-xs sm:text-sm text-gray-500 cursor-not-allowed outline-none"
      />
    </div>

    {/* Phone & Birth Date */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
      <div className="space-y-2">
        <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
          Phone / WhatsApp Number
        </label>
        <div
          className={`flex items-center border rounded-xl overflow-hidden focus-within:ring-1 transition bg-white ${
            phoneError
              ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500'
              : 'border-gray-200 focus-within:border-sky-500 focus-within:ring-sky-500'
          }`}
        >
          <div className="flex items-center gap-1.5 px-3.5 py-3 bg-gray-50 border-r border-gray-200 text-xs font-semibold text-gray-600 shrink-0">
            <span>🇮🇩 (+62)</span>
          </div>
          <input
            type="tel"
            value={phone}
            onChange={(e) => onPhoneChange(e.target.value.replace(/[^\d\-]/g, ''))}
            placeholder="81234567890"
            className="w-full px-3.5 py-3 text-xs sm:text-sm text-gray-800 outline-none bg-transparent"
          />
        </div>
        {phoneError && (
          <p className="text-[11px] text-rose-600 font-medium">{phoneError}</p>
        )}
      </div>

      <div className="space-y-2">
        <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
          Date of Birth
        </label>
        <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden px-3.5 py-3 focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500 transition bg-white">
          <input
            type="date"
            value={birthDate}
            onChange={(e) => onBirthDateChange(e.target.value)}
            className="w-full text-xs sm:text-sm text-gray-800 outline-none bg-transparent cursor-pointer"
          />
        </div>
      </div>
    </div>

    {/* Gender Selector */}
    <div className="space-y-2">
      <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
        Gender
      </label>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onGenderChange('male')}
          className={`w-32 sm:w-36 py-2.5 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-label font-bold transition-all cursor-pointer ${
            gender === 'male'
              ? 'bg-sky-500 border-sky-500 text-white shadow-xs'
              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
          }`}
        >
          <span className="text-base font-bold">♂</span>
          <span>Male</span>
          {gender === 'male' && <Check size={14} className="text-white ml-auto" />}
        </button>

        <button
          type="button"
          onClick={() => onGenderChange('female')}
          className={`w-32 sm:w-36 py-2.5 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-label font-bold transition-all cursor-pointer ${
            gender === 'female'
              ? 'bg-sky-500 border-sky-500 text-white shadow-xs'
              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
          }`}
        >
          <span className="text-base font-bold">♀</span>
          <span>Female</span>
          {gender === 'female' && <Check size={14} className="text-white ml-auto" />}
        </button>
      </div>
    </div>
  </div>
);

// ==========================================
// 3. SUB-KOMPONEN: PREFERENSI UKURAN & GAYA
// ==========================================
interface StylePreferencesProps {
  preferredShoeSize: string;
  preferredClothingSize: string;
  preferredStyle: string;
  onPreferredShoeSizeChange: (val: string) => void;
  onPreferredClothingSizeChange: (val: string) => void;
  onPreferredStyleChange: (val: string) => void;
}

const StylePreferencesSection: React.FC<StylePreferencesProps> = ({
  preferredShoeSize,
  preferredClothingSize,
  preferredStyle,
  onPreferredShoeSizeChange,
  onPreferredClothingSizeChange,
  onPreferredStyleChange,
}) => (
  <div className="pt-4 border-t border-gray-100 space-y-4">
    <div>
      <h3 className="text-xs sm:text-[13px] font-bold font-label text-gray-800">
        Preferensi Ukuran & Gaya
      </h3>
      <p className="text-[11px] text-gray-400 mt-0.5">
        Simpan ukuran sepatu & pakaian favorit untuk pemilihan varian lebih cepat.
      </p>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Shoe Sizes */}
      <div className="space-y-2">
        <label className="block text-[11px] font-bold font-label text-gray-600 uppercase tracking-wider">
          Ukuran Sepatu (EU)
        </label>
        <div className="flex flex-wrap gap-1.5">
          {SHOE_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() =>
                onPreferredShoeSizeChange(preferredShoeSize === sz ? '' : sz)
              }
              className={`px-3 py-1.5 rounded-lg border text-xs font-label font-bold transition cursor-pointer ${
                preferredShoeSize === sz
                  ? 'bg-sky-500 border-sky-500 text-white shadow-xs'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Clothing Sizes */}
      <div className="space-y-2">
        <label className="block text-[11px] font-bold font-label text-gray-600 uppercase tracking-wider">
          Ukuran Pakaian
        </label>
        <div className="flex flex-wrap gap-1.5">
          {CLOTHING_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() =>
                onPreferredClothingSizeChange(preferredClothingSize === sz ? '' : sz)
              }
              className={`px-3.5 py-1.5 rounded-lg border text-xs font-label font-bold transition cursor-pointer ${
                preferredClothingSize === sz
                  ? 'bg-sky-500 border-sky-500 text-white shadow-xs'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>
    </div>

    {/* Style Pills */}
    <div className="space-y-2">
      <label className="block text-[11px] font-bold font-label text-gray-600 uppercase tracking-wider">
        Gaya Favorit
      </label>
      <div className="flex flex-wrap gap-2">
        {STYLES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() =>
              onPreferredStyleChange(preferredStyle === st ? '' : st)
            }
            className={`px-3.5 py-1.5 rounded-xl border text-xs font-label font-bold transition cursor-pointer ${
              preferredStyle === st
                ? 'bg-sky-500 border-sky-500 text-white shadow-xs'
                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            {st}
          </button>
        ))}
      </div>
    </div>
  </div>
);

// ==========================================
// 4. SUB-KOMPONEN: PENGATURAN NOTIFIKASI
// ==========================================
interface NotificationProps {
  notificationPrefs: Record<string, boolean>;
  onNotificationPrefChange: (key: string, val: boolean) => void;
}

const NotificationPreferencesSection: React.FC<NotificationProps> = ({
  notificationPrefs,
  onNotificationPrefChange,
}) => (
  <div className="pt-4 border-t border-gray-100 space-y-3">
    <div className="flex items-center gap-2">
      <Bell size={15} className="text-sky-600" />
      <h3 className="text-xs sm:text-[13px] font-bold font-label text-gray-800">
        Pengaturan Notifikasi
      </h3>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {NOTIF_OPTIONS.map((item) => {
        const checked = Boolean(notificationPrefs[item.key]);
        return (
          <label
            key={item.key}
            className="flex items-start justify-between gap-3 p-3.5 rounded-xl border border-gray-200 bg-gray-50/40 hover:bg-gray-50 transition cursor-pointer"
          >
            <div>
              <span className="text-xs font-bold font-label text-gray-800 block">
                {item.title}
              </span>
              <span className="text-[11px] text-gray-400">{item.desc}</span>
            </div>
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => onNotificationPrefChange(item.key, e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-gray-300 text-sky-500 focus:ring-sky-500 accent-sky-500 cursor-pointer shrink-0"
            />
          </label>
        );
      })}
    </div>
  </div>
);

// ==========================================
// 5. SUB-KOMPONEN: TOMBOL AKSI FORM
// ==========================================
interface FormActionsProps {
  profileSaving: boolean;
  onCancel: () => void;
}

const FormActionButtons: React.FC<FormActionsProps> = ({ profileSaving, onCancel }) => (
  <div className="flex items-center gap-3 pt-3">
    <button
      type="submit"
      disabled={profileSaving}
      className="px-8 py-3 bg-sky-500 hover:bg-sky-600 text-white font-label font-bold text-xs rounded-xl transition shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
    >
      {profileSaving ? (
        <>
          <Loader2 size={14} className="animate-spin" />
          <span>Saving...</span>
        </>
      ) : (
        <span>Save</span>
      )}
    </button>

    <button
      type="button"
      onClick={onCancel}
      className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 font-label font-bold text-xs rounded-xl transition cursor-pointer"
    >
      Cancel
    </button>
  </div>
);

// ==========================================
// 6. KOMPONEN UTAMA (ORCHESTRATOR DI PALING AKHIR)
// ==========================================
export const ProfilePersonalInfoTab: React.FC<ProfilePersonalInfoTabProps> = ({
  firstName,
  lastName,
  displayEmail,
  phone,
  phoneError,
  birthDate,
  gender,
  preferredShoeSize,
  preferredClothingSize,
  preferredStyle,
  notificationPrefs,
  profileSaving,
  profileSuccess,
  onFirstNameChange,
  onLastNameChange,
  onPhoneChange,
  onBirthDateChange,
  onGenderChange,
  onPreferredShoeSizeChange,
  onPreferredClothingSizeChange,
  onPreferredStyleChange,
  onNotificationPrefChange,
  onSave,
  onCancel,
}) => {
  return (
    <div className="space-y-6">
      <PersonalInfoHeader profileSuccess={profileSuccess} />

      <form onSubmit={onSave} className="space-y-6 pt-2">
        <BasicInfoFields
          firstName={firstName}
          lastName={lastName}
          displayEmail={displayEmail}
          phone={phone}
          phoneError={phoneError}
          birthDate={birthDate}
          gender={gender}
          onFirstNameChange={onFirstNameChange}
          onLastNameChange={onLastNameChange}
          onPhoneChange={onPhoneChange}
          onBirthDateChange={onBirthDateChange}
          onGenderChange={onGenderChange}
        />

        <StylePreferencesSection
          preferredShoeSize={preferredShoeSize}
          preferredClothingSize={preferredClothingSize}
          preferredStyle={preferredStyle}
          onPreferredShoeSizeChange={onPreferredShoeSizeChange}
          onPreferredClothingSizeChange={onPreferredClothingSizeChange}
          onPreferredStyleChange={onPreferredStyleChange}
        />

        <NotificationPreferencesSection
          notificationPrefs={notificationPrefs}
          onNotificationPrefChange={onNotificationPrefChange}
        />

        <FormActionButtons
          profileSaving={profileSaving}
          onCancel={onCancel}
        />
      </form>
    </div>
  );
};
