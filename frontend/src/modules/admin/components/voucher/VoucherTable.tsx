import React from 'react';
import { AlertCircle, RefreshCw, Edit3, Trash2 } from 'lucide-react';
import { VoucherItem, VOUCHER_TABLE_COLUMNS, VOUCHER_FILTER_TABS } from '../../constants';
import { AdminPagination } from '../AdminPagination';

interface VoucherTableRowProps {
  voucher: VoucherItem;
  rowNumber: number;
  onToggleStatus: (id: number) => void;
  onOpenEdit: (voucher: VoucherItem) => void;
  onDelete: (id: number, code: string) => void;
}

const VoucherTableRow: React.FC<VoucherTableRowProps> = ({
  voucher,
  rowNumber,
  onToggleStatus,
  onOpenEdit,
  onDelete,
}) => {
  const isManualVIP = Boolean(voucher.targetUserId || voucher.distributionType === 'manual_user');
  const hasLimitQuota = voucher.quota !== null && voucher.quota !== undefined && Number(voucher.quota) > 0;

  return (
    <tr className="hover:bg-gray-50/60 transition-colors">
      <td className="py-3.5 px-3 text-center font-bold text-gray-400 font-mono text-xs">
        {rowNumber}
      </td>
      <td className="py-3.5 px-4 border-l border-gray-100">
        <div className="flex items-center gap-2">
          <span className="font-mono font-black text-gray-900 tracking-wider text-xs">
            {voucher.code}
          </span>
          {isManualVIP ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 shrink-0">
              Eksklusif VIP
            </span>
          ) : hasLimitQuota ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
              Kuota Terbatas
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
              Semua Akun
            </span>
          )}
        </div>
      </td>
      <td className="py-3.5 px-4 border-l border-gray-100">
        <span className="font-bold text-gray-900 text-xs block">
          {voucher.desc || 'Promo Diskon'}
        </span>
        <span className="text-[11px] text-gray-400 font-medium">
          {voucher.type} {voucher.minPurchase ? `• Min. Belanja Rp ${voucher.minPurchase.toLocaleString('id-ID')}` : '• Tanpa Min. Belanja'}
        </span>
      </td>
      <td className="py-3.5 px-4 font-black text-gray-900 border-l border-gray-100">{voucher.discount}</td>
      <td className="py-3.5 px-4 w-48 border-l border-gray-100">
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] font-medium font-label">
            <span className="text-gray-500">Terpakai:</span>
            <span className="font-bold text-gray-900">{voucher.used}</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-1.5 rounded-full transition-all duration-500 ${
                voucher.progress >= 90
                  ? 'bg-rose-500'
                  : voucher.progress >= 50
                  ? 'bg-amber-500'
                  : 'bg-blue-600'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, voucher.progress))}%` }}
            />
          </div>
        </div>
      </td>
      <td className="py-3.5 px-4 text-gray-600 text-[11px] border-l border-gray-100 whitespace-nowrap">
        {voucher.period}
      </td>
      <td className="py-3.5 px-4 text-center border-l border-gray-100">
        <button
          type="button"
          onClick={() => onToggleStatus(voucher.id)}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
            voucher.active
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-100'
              : 'bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              voucher.active ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'
            }`}
          />
          <span>{voucher.active ? 'Aktif' : 'Nonaktif'}</span>
        </button>
      </td>
      <td className="py-3.5 px-4 text-center border-l border-gray-100 whitespace-nowrap">
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => onOpenEdit(voucher)}
            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
            title="Edit Voucher"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(voucher.id, voucher.code)}
            className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
            title="Hapus Voucher"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};

interface VoucherTableProps {
  displayedVouchers: VoucherItem[];
  filterStatus: 'Semua' | 'Aktif' | 'Nonaktif';
  onFilterStatusChange: (status: 'Semua' | 'Aktif' | 'Nonaktif') => void;
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  error: string | null;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onToggleStatus: (id: number) => void;
  onOpenEdit: (voucher: VoucherItem) => void;
  onDelete: (id: number, code: string) => void;
}

export const VoucherTable: React.FC<VoucherTableProps> = ({
  displayedVouchers,
  filterStatus,
  onFilterStatusChange,
  page,
  limit,
  totalItems,
  totalPages,
  error,
  onPageChange,
  onRetry,
  onToggleStatus,
  onOpenEdit,
  onDelete,
}) => {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {VOUCHER_FILTER_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => onFilterStatusChange(tab)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold font-label transition-all cursor-pointer ${
              filterStatus === tab
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {tab === 'Semua' ? 'Semua Voucher' : tab}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200">
        <table className="w-full text-left text-xs font-body border-collapse">
          <thead>
            <tr className="bg-gray-50/80 text-gray-500 font-label font-bold border-b border-gray-200">
              {VOUCHER_TABLE_COLUMNS.map((col, idx) => (
                <th
                  key={idx}
                  className={`py-3.5 px-4 whitespace-nowrap ${
                    col.align === 'center' ? 'text-center' : 'text-left'
                  } ${col.className || ''}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {error ? (
              <tr>
                <td colSpan={VOUCHER_TABLE_COLUMNS.length} className="py-10 px-4 text-center">
                  <div className="inline-flex flex-col items-center gap-3 max-w-md mx-auto">
                    <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-rose-700 leading-relaxed">{error}</p>
                    <button
                      type="button"
                      onClick={onRetry}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Coba Muat Ulang</span>
                    </button>
                  </div>
                </td>
              </tr>
            ) : displayedVouchers.length === 0 ? (
              <tr>
                <td colSpan={VOUCHER_TABLE_COLUMNS.length} className="py-10 text-center text-gray-400 font-label">
                  Belum ada voucher yang cocok dengan filter atau pencarian Anda.
                </td>
              </tr>
            ) : (
              displayedVouchers.map((v, idx) => (
                <VoucherTableRow
                  key={v.id}
                  voucher={v}
                  rowNumber={(page - 1) * limit + idx + 1}
                  onToggleStatus={onToggleStatus}
                  onOpenEdit={onOpenEdit}
                  onDelete={onDelete}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminPagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={limit}
        onPageChange={onPageChange}
        label="voucher"
      />
    </div>
  );
};
