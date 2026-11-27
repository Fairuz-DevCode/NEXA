import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface AdminPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  label?: string;
}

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
      <div className="text-gray-500 font-label">
        Menampilkan <span className="font-extrabold text-gray-900">{from}</span> -{' '}
        <span className="font-extrabold text-gray-900">{to}</span> dari{' '}
        <span className="font-extrabold text-gray-900">{totalItems}</span> {label}
      </div>

      {/* Kontrol Navigasi Index Halaman */}
      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          {/* Tombol Sebelumnya */}
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
            title="Halaman sebelumnya"
          >
            <ChevronLeft size={14} />
            <span className="hidden sm:inline">Sebelumnya</span>
          </button>

          {/* Tombol Indeks Halaman Langsung (Direct Index Jump) */}
          <div className="flex items-center gap-1">
            {pages.map((p, idx) => {
              if (p === '...') {
                return (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-2 py-1 text-gray-400 font-extrabold select-none"
                  >
                    ...
                  </span>
                );
              }

              const pageNum = p as number;
              const isActive = pageNum === currentPage;

              return (
                <button
                  key={`page-${pageNum}`}
                  type="button"
                  onClick={() => onPageChange(pageNum)}
                  className={`min-w-[32px] h-8 px-2 flex items-center justify-center rounded-lg font-headline text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-black text-white font-black shadow-xs pointer-events-none'
                      : 'bg-white hover:bg-gray-100 text-gray-700 font-bold border border-gray-200'
                  }`}
                  title={`Langsung lompat ke halaman ${pageNum}`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          {/* Tombol Selanjutnya */}
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
            title="Halaman selanjutnya"
          >
            <span className="hidden sm:inline">Selanjutnya</span>
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminPagination;
