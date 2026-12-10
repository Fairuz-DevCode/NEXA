import React from 'react';
import { Check } from 'lucide-react';
import { BasicInfoFieldsProps, StylePreferencesProps } from '@/types';
import { SHOE_SIZES, STYLES } from '../definitions';

// ============================================================================
// Subcomponents
// ============================================================================

export const BasicInfoFields: React.FC<BasicInfoFieldsProps> = ({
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
        className="w-full px-4 py-3 border border-gray-200 dark:border-slate-700/80 bg-gray-50/70 dark:bg-slate-800/60 rounded-xl text-xs sm:text-sm text-gray-500 dark:text-slate-300 cursor-not-allowed outline-none"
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

export const StylePreferencesSection: React.FC<StylePreferencesProps> = ({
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

    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
  </div>
);

// ============================================================================
// Combined Main Component
// ============================================================================

export interface PersonalInfoSectionProps extends BasicInfoFieldsProps, StylePreferencesProps {}

export const PersonalInfoSection: React.FC<PersonalInfoSectionProps> = (props) => (
  <div className="space-y-6">
    <BasicInfoFields {...props} />
    <StylePreferencesSection {...props} />
  </div>
);

export default PersonalInfoSection;
