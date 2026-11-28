import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { OrdersPaginationProps } from '../../../../types';

export const OrdersPagination: React.FC<OrdersPaginationProps> = ({
  page,
  limit,
  total,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 mt-4 border-t border-gray-100 font-label">
      <div className="text-xs text-gray-500">
        Menampilkan{' '}
        <span className="font-bold text-gray-900">
          {(page - 1) * limit + 1}
        </span>{' '}
        -{' '}
        <span className="font-bold text-gray-900">
          {Math.min(page * limit, total)}
        </span>{' '}
        dari{' '}
        <span className="font-bold text-gray-900">{total}</span> pesanan
      </div>

      {/* Indexed Page Numbers */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
            page <= 1
              ? 'border-gray-100 text-gray-300 cursor-not-allowed bg-gray-50/50'
              : 'border-gray-200 text-gray-700 hover:bg-gray-100 hover:text-black cursor-pointer bg-white shadow-2xs'
          }`}
        >
          <ChevronLeft size={14} />
          <span className="hidden sm:inline">Sebelumnya</span>
        </button>

        <div className="flex items-center gap-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            if (
              totalPages > 7 &&
              p !== 1 &&
              p !== totalPages &&
              Math.abs(p - page) > 1
            ) {
              if (p === 2 || p === totalPages - 1) {
                return (
                  <span key={p} className="px-1 text-gray-400 text-xs">
                    ...
                  </span>
                );
              }
              return null;
            }

            const isActive = p === page;
            return (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                className={`min-w-8 h-8 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                  isActive
                    ? 'bg-sky-500 text-white shadow-xs scale-105'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200/80 hover:border-gray-300'
                }`}
                title={`Buka halaman ${p} via database indexing`}
              >
                {p}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
            page >= totalPages
              ? 'border-gray-100 text-gray-300 cursor-not-allowed bg-gray-50/50'
              : 'border-gray-200 text-gray-700 hover:bg-gray-100 hover:text-black cursor-pointer bg-white shadow-2xs'
          }`}
        >
          <span className="hidden sm:inline">Selanjutnya</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};
