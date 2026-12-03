import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  AdminPaginationProps,
  AdminPaginationInfoProps,
  AdminPaginationNavButtonProps,
  AdminPaginationPageButtonProps,
} from '../../../types';

export type { AdminPaginationProps };

// ─── Sub-components ───────────────────────────────────────────────────────────

export const AdminPaginationInfo: React.FC<AdminPaginationInfoProps> = ({
  from,
  to,
  totalItems,
  label = 'data',
}) => (
  <div className="text-gray-500 font-label">
    Menampilkan <span className="font-extrabold text-gray-900">{from}</span> -{' '}
    <span className="font-extrabold text-gray-900">{to}</span> dari{' '}
    <span className="font-extrabold text-gray-900">{totalItems}</span> {label}
  </div>
);

export const AdminPaginationNavButton: React.FC<AdminPaginationNavButtonProps> = ({
  direction,
  disabled,
  onClick,
  label,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
    title={direction === 'prev' ? 'Halaman sebelumnya' : 'Halaman selanjutnya'}
  >
    {direction === 'prev' && <ChevronLeft size={14} />}
    <span className="hidden sm:inline">{label}</span>
    {direction === 'next' && <ChevronRight size={14} />}
  </button>
);

export const AdminPaginationPageButton: React.FC<AdminPaginationPageButtonProps> = ({
  page,
  isActive = false,
  onClick,
}) => {
  if (page === '...') {
    return (
      <span className="px-2 py-1 text-gray-400 font-extrabold select-none">
        ...
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-w-[32px] h-8 px-2 flex items-center justify-center rounded-lg font-headline text-xs transition-colors cursor-pointer ${
        isActive
          ? 'bg-black text-white font-black shadow-xs pointer-events-none'
          : 'bg-white hover:bg-gray-100 text-gray-700 font-bold border border-gray-200'
      }`}
      title={`Langsung lompat ke halaman ${page}`}
    >
      {page}
    </button>
  );
};

// ─── Main Export ───────────────────────────────────────────────────────────────

export const AdminPagination: React.FC<AdminPaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  label = 'data',
}) => {
  if (totalItems <= 0) return null;

  const from = (currentPage - 1) * itemsPerPage + 1;
  const to = Math.min(currentPage * itemsPerPage, totalItems);

  // Generate page numbers array with ellipses for indexed jumping
  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | string)[] = [];
    if (currentPage <= 4) {
      for (let i = 1; i <= 5; i++) pages.push(i);
      pages.push('...');
      pages.push(totalPages);
    } else if (currentPage >= totalPages - 3) {
      pages.push(1);
      pages.push('...');
      for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      pages.push('...');
      pages.push(currentPage - 1);
      pages.push(currentPage);
      pages.push(currentPage + 1);
      pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  const pages = getPageNumbers();

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 text-xs font-body">
      {/* Keterangan Posisi Data */}
      <AdminPaginationInfo from={from} to={to} totalItems={totalItems} label={label} />

      {/* Kontrol Navigasi Index Halaman */}
      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          {/* Tombol Sebelumnya */}
          <AdminPaginationNavButton
            direction="prev"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            label="Sebelumnya"
          />

          {/* Tombol Indeks Halaman Langsung */}
          <div className="flex items-center gap-1">
            {pages.map((p, idx) => (
              <AdminPaginationPageButton
                key={typeof p === 'number' ? `page-${p}` : `ellipsis-${idx}`}
                page={p}
                isActive={p === currentPage}
                onClick={typeof p === 'number' ? () => onPageChange(p) : undefined}
              />
            ))}
          </div>

          {/* Tombol Selanjutnya */}
          <AdminPaginationNavButton
            direction="next"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            label="Selanjutnya"
          />
        </div>
      )}
    </div>
  );
};

export default AdminPagination;
