import React from 'react';
import { Shield, CheckCircle2, Check, Loader2 } from 'lucide-react';
import { ProfilePersonalInfoTabProps } from '../../../types';

export const ProfilePersonalInfoTab: React.FC<ProfilePersonalInfoTabProps> = ({
  firstName,
  lastName,
  displayEmail,
  phone,
  birthDate,
  gender,
  profileSaving,
  profileSuccess,
  onFirstNameChange,
  onLastNameChange,
  onPhoneChange,
  onBirthDateChange,
  onGenderChange,
  onSave,
  onCancel,
}) => {
  return (
    <div className="space-y-6">
      {/* Card Header with Shield Glow Icon */}
      <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
        <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 shrink-0 border border-sky-100/80">
          <Shield size={28} className="stroke-[1.8]" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
            Personal Information
          </h1>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed max-w-xl">
            Perbarui rincian akun dan informasi kontak pribadi Anda untuk kemudahan verifikasi dan pengiriman pesanan.
          </p>
        </div>
      </div>

      {profileSuccess && (
        <div className="flex items-center gap-2 p-3.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-label font-bold">
          <CheckCircle2 size={16} />
          <span>Data profil berhasil disimpan!</span>
        </div>
      )}

      {/* Form with Outlined Cutout Labels matching Reference Image */}
      <form onSubmit={onSave} className="space-y-6 pt-2">
        {/* Row 1: First Name & Last Name */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="relative">
            <label className="absolute -top-2.5 left-3.5 bg-white px-1.5 text-[11px] font-semibold text-gray-400 font-label">
              First name
            </label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => onFirstNameChange(e.target.value)}
              placeholder="First name"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition"
            />
          </div>

          <div className="relative">
            <label className="absolute -top-2.5 left-3.5 bg-white px-1.5 text-[11px] font-semibold text-gray-400 font-label">
              Last name
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => onLastNameChange(e.target.value)}
              placeholder="Last name"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition"
            />
          </div>
        </div>

        {/* Row 2: Email */}
        <div className="relative">
          <label className="absolute -top-2.5 left-3.5 bg-white px-1.5 text-[11px] font-semibold text-gray-400 font-label">
            Email
          </label>
          <input
            type="email"
            value={displayEmail}
            disabled
            className="w-full px-4 py-3 border border-gray-200 bg-gray-50/50 rounded-xl text-xs sm:text-sm text-gray-500 cursor-not-allowed outline-none"
          />
        </div>

        {/* Row 3: Phone & Birth Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Phone with Country Flag */}
          <div className="relative flex items-center border border-gray-200 rounded-xl overflow-hidden focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500 transition">
            <label className="absolute -top-2.5 left-3.5 bg-white px-1.5 text-[11px] font-semibold text-gray-400 font-label z-10">
              Phone Number
            </label>
            <div className="flex items-center gap-1.5 pl-3.5 pr-2 py-3 bg-gray-50 border-r border-gray-200 text-xs font-semibold text-gray-600 shrink-0">
              <span>🇮🇩 (+62)</span>
            </div>
            <input
              type="tel"
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value)}
              placeholder="812-3456-7890"
              className="w-full px-3 py-3 text-xs sm:text-sm text-gray-800 outline-none"
            />
          </div>

          {/* Date of Birth */}
          <div className="relative">
            <label className="absolute -top-2.5 left-3.5 bg-white px-1.5 text-[11px] font-semibold text-gray-400 font-label">
              Date of Birth
            </label>
            <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden px-3.5 py-3 focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500 transition">
              <input
                type="date"
                value={birthDate}
                onChange={(e) => onBirthDateChange(e.target.value)}
                className="w-full text-xs sm:text-sm text-gray-800 outline-none bg-transparent"
              />
            </div>
          </div>
        </div>

        {/* Row 4: Gender Selector matching reference image */}
        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => onGenderChange('male')}
            className={`w-28 py-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer relative ${
              gender === 'male'
                ? 'bg-sky-500 border-sky-500 text-white shadow-xs'
                : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
            }`}
          >
            {gender === 'male' && (
              <div className="absolute top-1.5 right-1.5">
                <Check size={12} className="text-white" />
              </div>
            )}
            <span className="text-xl">♂</span>
            <span className="text-xs font-label font-bold">Male</span>
          </button>

          <button
            type="button"
            onClick={() => onGenderChange('female')}
            className={`w-28 py-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer relative ${
              gender === 'female'
                ? 'bg-sky-500 border-sky-500 text-white shadow-xs'
                : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
            }`}
          >
            {gender === 'female' && (
              <div className="absolute top-1.5 right-1.5">
                <Check size={12} className="text-white" />
              </div>
            )}
            <span className="text-xl">♀</span>
            <span className="text-xs font-label font-bold">Female</span>
          </button>
        </div>

        {/* Notice text */}
        <p className="text-[11px] text-gray-400 leading-relaxed font-body pt-1">
          In order to access all features of the service, please ensure your account details are accurate.
          You may use it for buying items and also for shipping processes.
        </p>

        {/* Buttons: Save and Cancel */}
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
      </form>
    </div>
  );
};
