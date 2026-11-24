import React from 'react';
import { LogOut } from 'lucide-react';
import { PROFILE_NAV_LINKS, ProfileTabType } from '../constants';
import { ProfileSidebarNavProps } from '../../../types';

export const ProfileSidebarNav: React.FC<ProfileSidebarNavProps> = ({
  displayName,
  displayEmail,
  activeTab,
  onSelectTab,
  onOpenLogoutModal,
}) => {
  return (
    <div className="md:col-span-4 lg:col-span-3 bg-white rounded-3xl p-6 sm:p-7 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-200/80 space-y-6">
      {/* User Profile Info Header */}
      <div className="flex flex-col items-center text-center pt-2">
        <div className="w-20 h-20 rounded-full bg-slate-200 border-2 border-white shadow-md flex items-center justify-center overflow-hidden mb-3">
          <div className="w-full h-full bg-gradient-to-tr from-slate-700 to-slate-900 text-white flex items-center justify-center font-bold text-2xl font-headline">
            {displayName.charAt(0).toUpperCase()}
          </div>
        </div>
        <h2 className="text-base font-extrabold text-gray-900 font-headline tracking-tight">
          {displayName}
        </h2>
        <span className="text-xs text-gray-400 font-medium mt-0.5">
          {displayEmail}
        </span>
      </div>

      {/* Navigation Menu List */}
      <div className="space-y-1 pt-2">
        {PROFILE_NAV_LINKS.map((item) => {
          const isSelected = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id as ProfileTabType)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all cursor-pointer text-left text-xs font-label ${
                isSelected
                  ? 'border-l-4 border-sky-500 bg-sky-50/70 text-sky-700 font-bold shadow-2xs'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50/80 font-medium'
              }`}
            >
              <Icon
                size={18}
                className={isSelected ? 'text-sky-600' : 'text-gray-400'}
              />
              <span>{item.label}</span>
            </button>
          );
        })}

        {/* Sign Out Button */}
        <div className="pt-4 mt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onOpenLogoutModal}
            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50/50 transition-all cursor-pointer text-left text-xs font-label font-medium"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
