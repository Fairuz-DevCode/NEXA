import React from 'react';
import { Plus, Edit3, Trash2, Package, Search } from 'lucide-react';
import { getImageUrl } from '../../../../shared/utils/imageUrl';
import { Button } from '../../../../shared';
import { AdminPagination } from '../AdminPagination';
import { Product } from '../../../../types';
import { PRODUCT_TABLE_COLUMNS, PRODUCT_CATEGORY_TABS } from '../../constants';

interface ProductTableRowProps {
  product: Product;
  rowNumber: number;
  onOpenEdit: (product: Product) => void;
  onDelete: (id: string | number) => void;
}

const ProductTableRow: React.FC<ProductTableRowProps> = ({
  product,
  rowNumber,
  onOpenEdit,
  onDelete,
}) => {
  const image = getImageUrl((product as any).img_url || product.image_url || product.image);
  const categoryName = product.category || (product as any).categories?.name || (product as any).Category?.name || 'Uncategorized';
  const skuCode = (product as any).sku || `SKU-${product.id}-STX`;
  const costPrice = (product as any).costPrice || `Rp ${Number((product.price || 1000000) * 0.8).toLocaleString('id-ID')}`;
  const sellPrice = (product as any).sellPrice || `Rp ${Number(product.price || 1500000).toLocaleString('id-ID')}`;
  const variantsList: { stock: number; size?: string; id?: any }[] = (product as any).variants || (product as any).product_variants || [];
  const totalStock = variantsList.length > 0
    ? variantsList.reduce((acc, v) => acc + Number(v.stock || 0), 0)
    : Number(product.stock || 0);

  return (
    <tr className="hover:bg-gray-50/60 transition-colors">
      <td className="py-3.5 px-3 text-center font-bold text-gray-400 font-mono text-xs">
        {rowNumber}
      </td>
      <td className="py-3.5 px-4 min-w-[240px] border-l border-gray-100">
        <div className="flex items-center gap-3.5">
          <img
            src={image}
            alt={product.name}
            className="w-12 h-12 object-contain shrink-0"
          />
          <div className="min-w-0">
            <h4 className="font-bold text-gray-900 line-clamp-1">{product.name}</h4>
            <p className="text-[11px] text-gray-400 line-clamp-1 mt-0.5">
              {(product as any).details || product.description || 'Size Range: EU 40-44'}
            </p>
          </div>
        </div>
      </td>
      <td className="py-3.5 px-4 font-bold text-gray-900 text-xs border-l border-gray-100">
        {categoryName}
      </td>
      <td className="py-3.5 px-4 font-mono font-bold text-gray-600 border-l border-gray-100">{skuCode}</td>
      <td className="py-3.5 px-4 text-gray-500 font-bold border-l border-gray-100">{costPrice}</td>
      <td className="py-3.5 px-4 text-black font-extrabold border-l border-gray-100">{sellPrice}</td>
      <td className="py-3.5 px-4 text-center border-l border-gray-100">
        <div className="font-extrabold text-gray-900 text-xs">
          {totalStock}
        </div>
        {variantsList.length > 0 && (
          <div className="text-[10px] text-gray-500 font-mono mt-0.5 flex flex-wrap justify-center gap-x-1.5 gap-y-0.5 max-w-[150px] mx-auto">
            {variantsList.map((v: any, vIdx: number) => (
              <span key={v.id || vIdx} className="whitespace-nowrap">
                {v.size}:{' '}
                <span
                  className={
                    Number(v.stock) <= 3
                      ? 'text-rose-600 font-bold'
                      : 'text-gray-700 font-medium'
                  }
                >
                  {v.stock}
                </span>
              </span>
            ))}
          </div>
        )}
      </td>
      <td className="py-3.5 px-4 border-l border-gray-100">
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => onOpenEdit(product)}
            className="p-1.5 text-gray-500 hover:text-black hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            title="Edit Produk"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(product.id)}
            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
            title="Hapus Produk"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};

interface ProductTableProps {
  filteredProducts: Product[];
  totalItems: number;
  totalPages: number;
  page: number;
  limit: number;
  searchQuery: string;
  selectedCategoryFilter: string;
  onSearchChange: (value: string) => void;
  onSelectCategoryFilter: (category: string) => void;
  onOpenAdd: () => void;
  onOpenEdit: (product: Product) => void;
  onDelete: (id: string | number) => void;
  onPageChange: (page: number) => void;
}

export const ProductTable: React.FC<ProductTableProps> = ({
  filteredProducts,
  totalItems,
  totalPages,
  page,
  limit,
  searchQuery,
  selectedCategoryFilter,
  onSearchChange,
  onSelectCategoryFilter,
  onOpenAdd,
  onOpenEdit,
  onDelete,
  onPageChange,
}) => {
  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6 pb-6 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-black" />
            <h2 className="text-xl font-extrabold font-headline text-gray-900">
              Manajemen Produk & Matriks Stok Vault ({totalItems})
            </h2>
          </div>
          <p className="text-xs text-gray-500 font-label mt-1">
            Katalog konfirmasi rasio, harga alas floor price, dan alokasi gudang pusat.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto justify-end">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Cari nama model, SKU, barcode..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-black outline-none"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          </div>

          <Button
            type="button"
            variant="blue"
            size="md"
            icon={Plus}
            onClick={onOpenAdd}
            className="rounded-xl text-xs shrink-0 whitespace-nowrap"
          >
            Tambah Produk
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {PRODUCT_CATEGORY_TABS.map((cat, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectCategoryFilter(cat.split(' ')[0])}
              className={`px-3 py-1.5 rounded-full text-xs font-bold font-label transition-all cursor-pointer ${
                selectedCategoryFilter === cat.split(' ')[0]
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="text-xs font-label text-gray-500 flex items-center gap-2">
          <span>Total Database: {totalItems} Item</span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200">
        <table className="w-full text-left text-xs font-body border-collapse">
          <thead>
            <tr className="bg-gray-50/80 text-gray-500 font-label font-bold border-b border-gray-200">
              {PRODUCT_TABLE_COLUMNS.map((col, idx) => (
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
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={PRODUCT_TABLE_COLUMNS.length} className="py-8 text-center text-gray-400 font-label">
                  Tidak ada produk ditemukan.
                </td>
              </tr>
            ) : (
              filteredProducts.map((prod, idx) => (
                <ProductTableRow
                  key={prod.id}
                  product={prod}
                  rowNumber={(page - 1) * limit + idx + 1}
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
        label="produk"
      />
    </>
  );
};
