import React from 'react';
import { Truck, Crown, Ticket, Check, Copy } from 'lucide-react';
import { VoucherTicketCardProps } from '@/types';

export const VoucherTicketCard: React.FC<VoucherTicketCardProps> = ({
  voucher: v,
  isCopied,
  onCopy,
}) => {
  const isOngkir =
    (v.discountType || '').toLowerCase().includes('ongkir') ||
    v.code.toLowerCase().includes('freeship');

  const isVip =
    v.code.toLowerCase().includes('vip') ||
    (v.title || '').toLowerCase().includes('vip') ||
    (v.description || '').toLowerCase().includes('vip');

  const validityText =
    v.periodLabel ||
    (v.validUntil
      ? new Date(v.validUntil).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : 'Selalu Berlaku');

  const specificProductImg = v.product_image || v.productImage || null;

  return (
    <div className="relative bg-white dark:bg-[#161F30] rounded-2xl border border-gray-200/90 dark:border-slate-700/80 shadow-xs hover:shadow-md transition-all overflow-hidden p-3.5 flex flex-col justify-between group">
      <div>
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-white shadow-2xs shrink-0 ${
                isOngkir ? 'bg-emerald-500' : isVip ? 'bg-amber-500' : 'bg-sky-600'
              }`}
            >
              {isOngkir ? <Truck size={11} /> : isVip ? <Crown size={11} /> : <Ticket size={11} />}
            </div>
            <span className="text-[10px] font-black font-headline tracking-wider text-gray-800 dark:text-slate-200 uppercase truncate">
              {isOngkir ? 'NEXA ONGKIR' : isVip ? 'VIP REWARD' : 'NEXA EXCLUSIVE'}
            </span>
          </div>

          <span
            className={`text-[10px] font-label font-black px-2 py-0.5 rounded-full border shrink-0 ${
              isOngkir
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                : isVip
                ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
                : 'bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800/60'
            }`}
          >
            {v.discountLabel}
          </span>
        </div>

        {/* Perforated ticket divider with matching left & right notches */}
        <div className="relative my-3 -mx-3.5 flex items-center">
          <span className="w-3.5 h-3.5 rounded-full bg-white dark:bg-[#111827] border border-gray-200/90 dark:border-slate-700/80 -ml-2 shrink-0" />
          <div className="flex-1 border-b border-dashed border-gray-200 dark:border-slate-700/80 mx-1" />
          <span className="w-3.5 h-3.5 rounded-full bg-white dark:bg-[#111827] border border-gray-200/90 dark:border-slate-700/80 -mr-2 shrink-0" />
        </div>

        {specificProductImg ? (
          <div className="space-y-2">
            <div className="w-full h-24 rounded-xl overflow-hidden border border-gray-100 dark:border-slate-700 bg-[#F1F3F6] dark:bg-[#ECEFF3] relative">
              <img
                src={specificProductImg}
                alt={v.title}
                className="w-full h-full object-contain mix-blend-multiply p-1.5 group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <h4 className="text-xs font-black font-headline text-gray-900 dark:text-slate-100 leading-snug group-hover:text-sky-500 transition-colors line-clamp-2">
              {v.title}
            </h4>
            <p className="text-[11px] text-gray-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
              {v.description}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px]">
              <span className="font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/50 px-2 py-0.5 rounded-md">
                Min. Rp {(v.minPurchase || 0).toLocaleString('id-ID')}
              </span>
              <span className="text-gray-400 dark:text-slate-500">{validityText}</span>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <h4 className="text-xs font-black font-headline text-gray-900 dark:text-slate-100 leading-snug group-hover:text-sky-500 transition-colors line-clamp-2">
              {v.title}
            </h4>
            <p className="text-[11px] text-gray-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
              {v.description}
            </p>
            <div className="flex flex-col gap-1 pt-0.5 text-[10px]">
              <span className="inline-flex items-center self-start gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/50 text-amber-900 dark:text-amber-300 font-bold">
                Min. Rp {(v.minPurchase || 0).toLocaleString('id-ID')}
              </span>
              <span className="text-gray-500 dark:text-slate-400 font-medium">
                {validityText}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 pt-2.5 border-t border-gray-100 dark:border-slate-700/80 flex items-center justify-between gap-2 text-[10px]">
        <span className="font-mono font-black text-gray-900 dark:text-slate-100 bg-gray-100 dark:bg-[#0D1320] px-2 py-1 rounded-lg border border-gray-200/80 dark:border-slate-700 truncate">
          {v.code}
        </span>

        <button
          type="button"
          onClick={() => onCopy(v.code)}
          className={`flex items-center gap-1 font-label font-bold cursor-pointer shrink-0 px-2.5 py-1 rounded-lg text-[11px] transition-colors shadow-2xs ${
            isCopied
              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
              : 'bg-sky-600 text-white hover:bg-sky-700'
          }`}
        >
          {isCopied ? (
            <>
              <Check size={12} className="stroke-[2.5]" />
              <span>Disalin</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Salin</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
