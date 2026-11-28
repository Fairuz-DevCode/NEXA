import React from 'react';
import { Truck, Crown, Ticket, Check, Copy } from 'lucide-react';
import { VoucherTicketCardProps } from '../../../../types';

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
    <div className="relative bg-white rounded-3xl border border-gray-200/90 shadow-xs hover:shadow-md transition-all overflow-hidden p-4 sm:p-5 flex flex-col justify-between group">
      <div className="absolute -left-2.5 top-9 w-5 h-5 rounded-full bg-[#f8fafc] border-r border-gray-200 shadow-inner z-10" />

      <div>
        <div className="flex items-center justify-between gap-2 pl-2">
          <div className="flex items-center gap-2">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-white shadow-2xs ${
                isOngkir ? 'bg-emerald-500' : isVip ? 'bg-amber-500' : 'bg-sky-600'
              }`}
            >
              {isOngkir ? <Truck size={12} /> : isVip ? <Crown size={12} /> : <Ticket size={12} />}
            </div>
            <span className="text-xs font-black font-headline tracking-wider text-gray-800 uppercase">
              {isOngkir ? 'NEXA ONGKIR' : isVip ? 'VIP REWARD' : 'NEXA EXCLUSIVE'}
            </span>
          </div>

          <span
            className={`text-[11px] font-label font-black px-2.5 py-0.5 rounded-full border ${
              isOngkir
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : isVip
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-sky-50 text-sky-800 border-sky-200'
            }`}
          >
            {v.discountLabel}
          </span>
        </div>

        <div className="border-b border-dashed border-gray-200 my-3 -ml-4 pl-4" />

        {specificProductImg ? (
          <div className="flex items-start justify-between gap-3 pl-1">
            <div className="flex-1 min-w-0 pr-1">
              <h4 className="text-sm sm:text-base font-black font-headline text-gray-900 leading-snug group-hover:text-sky-600 transition-colors line-clamp-2">
                {v.title}
              </h4>
              <p className="text-[11px] text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                {v.description}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-3 text-[11px]">
                <span className="w-5 h-5 rounded-full bg-amber-400 text-amber-950 font-black text-[10px] flex items-center justify-center shrink-0 shadow-2xs">
                  🪙
                </span>
                <span className="font-extrabold text-gray-800">
                  Min. Rp {(v.minPurchase || 0).toLocaleString('id-ID')}
                </span>
                <span className="text-gray-300">•</span>
                <span className="text-amber-600 font-bold">{validityText}</span>
              </div>
            </div>

            <div className="w-24 sm:w-28 h-24 sm:h-28 rounded-2xl overflow-hidden shrink-0 border border-gray-100 bg-gradient-to-br from-slate-100 to-gray-50 relative shadow-2xs">
              <img
                src={specificProductImg}
                alt={v.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/60 text-white font-mono text-[9px] font-bold uppercase backdrop-blur-xs">
                {v.code}
              </span>
            </div>
          </div>
        ) : (
          <div className="pl-1 space-y-2">
            <h4 className="text-sm sm:text-base font-black font-headline text-gray-900 leading-snug group-hover:text-sky-600 transition-colors">
              {v.title}
            </h4>
            <p className="text-xs text-gray-500 leading-relaxed">{v.description}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200/60 text-amber-900 font-bold">
                <span>🪙</span>
                <span>Min. belanja Rp {(v.minPurchase || 0).toLocaleString('id-ID')}</span>
              </span>
              <span className="text-gray-300">•</span>
              <span className="inline-flex items-center gap-1 text-gray-500 font-medium">
                <span>📅</span>
                <span>{validityText}</span>
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] pl-1">
        <div className="flex items-center gap-1.5 font-mono text-xs">
          <span className="text-gray-400 text-[10px] font-bold">KODE:</span>
          <span className="font-black text-gray-900 bg-gray-100 px-2.5 py-0.5 rounded-lg border border-gray-200/80">
            {v.code}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onCopy(v.code)}
          className={`flex items-center gap-1.5 font-label font-bold cursor-pointer shrink-0 px-3 py-1.5 rounded-xl text-xs transition-colors shadow-2xs ${
            isCopied
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-gray-900 text-white hover:bg-sky-600'
          }`}
        >
          {isCopied ? (
            <>
              <Check size={13} className="text-emerald-600 stroke-[2.5]" />
              <span>Tersalin</span>
            </>
          ) : (
            <>
              <Copy size={13} />
              <span>Salin Kode</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
