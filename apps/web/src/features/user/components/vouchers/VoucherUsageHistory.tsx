import React from 'react';
import { History } from 'lucide-react';
import { VoucherUsageHistoryProps } from '@/types';

export const VoucherUsageHistory: React.FC<VoucherUsageHistoryProps> = ({ historyList }) => (
  <div className="pt-4 border-t border-gray-100 space-y-3">
    <div className="flex items-center gap-2">
      <History size={16} className="text-gray-500" />
      <h3 className="text-sm font-extrabold font-headline text-gray-900">
        Riwayat Pemakaian Promo & Poin
      </h3>
    </div>

    {historyList.length > 0 ? (
      <div className="space-y-2">
        {historyList.map((h) => {
          const dateStr = h.created_at
            ? new Date(h.created_at).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })
            : '-';

          return (
            <div
              key={h.id}
              className="p-3.5 rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-800/40 hover:bg-gray-50 dark:hover:bg-slate-800/70 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  {h.voucher_code && (
                    <span className="font-mono font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-100">
                      {h.voucher_code}
                    </span>
                  )}
                  {h.shipping_voucher_code && (
                    <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                      {h.shipping_voucher_code} (Ongkir)
                    </span>
                  )}
                  {Boolean(h.points_used && h.points_used > 0) && (
                    <span className="font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">
                      {h.points_used} Pts
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-400 mt-1">
                  Pesanan <strong className="text-gray-700 font-mono">#{h.order_number}</strong> • {dateStr}
                </p>
              </div>

              <div className="text-right">
                <span className="font-bold text-emerald-600 block">
                  -Rp {Number((h.discount_amount || 0) + (h.points_discount || 0)).toLocaleString('id-ID')}
                </span>
                <span className="text-[10px] text-gray-400 capitalize">Status: {h.status}</span>
              </div>
            </div>
          );
        })}
      </div>
    ) : (
      <div className="p-4 rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-800/40 text-xs text-gray-500 dark:text-slate-400">
        Belum ada riwayat pemakaian voucher atau penukaran poin. Salin salah satu kode promo aktif di atas untuk digunakan saat checkout!
      </div>
    )}
  </div>
);
