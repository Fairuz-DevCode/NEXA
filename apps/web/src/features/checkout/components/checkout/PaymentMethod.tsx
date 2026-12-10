import React from 'react';
import { ChevronDown, CheckCircle2, BadgeCheck } from 'lucide-react';
import {
  PaymentMethodProps,
  PaymentOptionCardProps,
  PaymentCategorySectionProps,
} from '@/types';

const PaymentOptionCard: React.FC<PaymentOptionCardProps> = ({
  option,
  isSelected,
  onSelect,
}) => (
  <button
    type="button"
    onClick={onSelect}
    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative flex items-center justify-between ${
      isSelected
        ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/35 ring-1 ring-blue-600 shadow-2xs'
        : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50 dark:hover:bg-slate-800/60'
    }`}
  >
    <div className="flex items-center gap-3.5 pr-2">
      {option.img_url ? (
        <div className="w-16 sm:w-18 h-8 flex items-center justify-center shrink-0">
          <img
            src={option.img_url}
            alt={option.name}
            className="w-full h-full max-h-8 object-contain"
          />
        </div>
      ) : (
        <div
          className={`px-2.5 py-1 rounded-md flex items-center justify-center font-black text-xs font-headline tracking-wider uppercase shrink-0 ${option.badgeColor}`}
        >
          {option.badge}
        </div>
      )}
      <div>
        <h4 className="text-xs font-bold font-headline text-gray-900">
          {option.name}
        </h4>
        <p className="text-[11px] text-gray-500 font-body leading-snug">
          {option.desc}
        </p>
        {option.tags && option.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {option.tags.map((tag) => (
              <span
                key={tag}
                className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-gray-100 text-gray-600"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>

    <div className="shrink-0 pl-1">
      {isSelected ? (
        <CheckCircle2 className="w-4.5 h-4.5 text-blue-600" />
      ) : (
        <div className="w-4.5 h-4.5 rounded-full border border-gray-300" />
      )}
    </div>
  </button>
);

const PaymentCategorySection: React.FC<PaymentCategorySectionProps> = ({
  category,
  isOpen,
  onToggle,
  selectedOption,
  currentPaymentType,
  onSelectPayment,
}) => (
  <div className="py-3 first:pt-0 last:pb-0">
    <button
      type="button"
      onClick={() => onToggle(category.id)}
      className="w-full py-2.5 px-1.5 flex items-center justify-between text-left transition-colors cursor-pointer rounded-xl hover:bg-gray-50/70 dark:hover:bg-slate-800/60 group"
    >
      <div className="pr-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="text-xs sm:text-sm font-bold font-headline text-gray-900 group-hover:text-blue-600 transition-colors">
            {category.title}
          </h3>
          {category.badge && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-label bg-gray-100 text-gray-700">
              {category.badge}
            </span>
          )}
        </div>
        <p className="text-[11px] text-gray-400 font-body mt-0.5 line-clamp-1">
          {category.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0 pl-2">
        {selectedOption && (
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold font-label bg-gray-100 dark:bg-[#ECEFF3] text-gray-900 dark:text-slate-900 border border-gray-200 dark:border-slate-700 shadow-2xs">
            {selectedOption.img_url ? (
              <img
                src={selectedOption.img_url}
                alt={selectedOption.name}
                className="h-3.5 w-auto object-contain"
              />
            ) : (
              <BadgeCheck size={13} />
            )}
            <span className="truncate max-w-35">{selectedOption.name}</span>
          </span>
        )}
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
            isOpen
              ? 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rotate-180'
              : 'bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 group-hover:bg-gray-200 dark:group-hover:bg-slate-700'
          }`}
        >
          <ChevronDown size={16} />
        </div>
      </div>
    </button>

    {isOpen && (
      <div className="pt-2 pb-2 px-1 space-y-2.5 animate-in fade-in duration-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {category.options.map((opt) => (
            <PaymentOptionCard
              key={opt.id}
              option={opt}
              isSelected={currentPaymentType === opt.id}
              onSelect={() => onSelectPayment(opt.id)}
            />
          ))}
        </div>
      </div>
    )}
  </div>
);

export const PaymentMethod: React.FC<PaymentMethodProps> = ({
  categories,
  openCategories,
  onToggleCategory,
  selectedPaymentType,
  onSelectPayment,
  getSelectedOptionForCategory,
}) => {
  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-base font-extrabold font-headline text-gray-900">
            3. Opsi Pembayaran
          </h2>
          <p className="text-[11px] text-gray-400 font-body">
            Pilih metode transfer, QRIS, atau kartu sesuai kenyamanan Anda
          </p>
        </div>
      </div>

      <div className="divide-y divide-gray-150">
        {categories.map((cat) => (
          <PaymentCategorySection
            key={cat.id}
            category={cat}
            isOpen={openCategories.includes(cat.id)}
            onToggle={onToggleCategory}
            selectedOption={getSelectedOptionForCategory(cat)}
            currentPaymentType={selectedPaymentType}
            onSelectPayment={onSelectPayment}
          />
        ))}
      </div>
    </div>
  );
};

export default PaymentMethod;
