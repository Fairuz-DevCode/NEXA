import React from 'react';
import { Plus, Trash2, Edit3, Package, Search } from 'lucide-react';
import { getImageUrl } from '../../../shared/utils/imageUrl';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import Modal from '../../../shared/components/Modal';
import { Button } from '../../../shared';
import { useManageProduct } from '../hooks/useManageProducts';
import { AdminQuickNav } from '../components/AdminQuickNav';
import { AdminPagination } from '../components/AdminPagination';

interface ManageProductProps {
  embedded?: boolean;
}

export const ManageProduct: React.FC<ManageProductProps> = ({ embedded = false }) => {
  const {
    loading,
    categories,
    products,
    filteredProducts,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    searchQuery,
    setSearchQuery,
    page,
    setPage,
    limit,
    totalItems,
    totalPages,
    isModalOpen,
    setIsModalOpen,
    editingId,
    submitting,
    form,
    setForm,
    setSelectedFile,
    handleOpenAdd,
    handleOpenEdit,
    handleDelete,
    handleSubmit,
    handleVariantChange,
    addVariantRow,
    removeVariantRow,
  } = useManageProduct();

  if (loading) return <LoadingSpinner text="Memuat daftar produk..." />;

  const pageContent = (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/90 shadow-xl shadow-gray-200/40 mb-8 font-body">
      {/* Header & Action Button with Search Bar */}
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

        {/* Action Button & Search Bar at Top Right */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto justify-end">
          {/* Search Bar */}
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Cari nama model, SKU, barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-black outline-none"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          </div>

          <Button
            type="button"
            variant="blue"
            size="md"
            icon={Plus}
            onClick={handleOpenAdd}
            className="rounded-xl text-xs shrink-0 whitespace-nowrap"
          >
            Tambah Produk
          </Button>
        </div>
      </div>

      {/* Sub Tabs: Kategori di bawah garis line border */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {['Semua', 'Sneakers & Kasual', 'Formal & Oxford', 'Boots & Tactical', 'Heels & Flats'].map(
            (cat, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedCategoryFilter(cat.split(' ')[0])}
                className={`px-3 py-1.5 rounded-full text-xs font-bold font-label transition-all cursor-pointer ${
                  selectedCategoryFilter === cat.split(' ')[0]
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>

        <div className="text-xs font-label text-gray-500 flex items-center gap-2">
          <span>Total Database: {totalItems} Item</span>
        </div>
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto rounded-2xl border border-gray-200">
        <table className="w-full text-left text-xs font-body border-collapse">
          <thead>
            <tr className="bg-gray-50/80 text-gray-500 font-label font-bold border-b border-gray-200">
              <th className="py-3.5 px-3 text-center whitespace-nowrap w-12 font-bold text-gray-500">NO</th>
              <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">PRODUK & DETAIL</th>
              <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">KATEGORI</th>
              <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">SKU / BARCODE</th>
              <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">HARGA BELI</th>
              <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">HARGA JUAL</th>
              <th className="py-3.5 px-4 text-center whitespace-nowrap border-l border-gray-200/80">STOK LEVEL</th>
              <th className="py-3.5 px-4 text-center whitespace-nowrap border-l border-gray-200/80">AKSI CEPAT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-gray-400 font-label">
                  Tidak ada produk ditemukan.
                </td>
              </tr>
            ) : (
              filteredProducts.map((prod, idx) => {
                const image = getImageUrl((prod as any).img_url || prod.image_url || prod.image);
                const categoryName = prod.category || (prod as any).categories?.name || (prod as any).Category?.name || 'Uncategorized';
                const skuCode = (prod as any).sku || `SKU-${prod.id}-STX`;
                const costPrice = (prod as any).costPrice || `Rp ${Number((prod.price || 1000000) * 0.8).toLocaleString('id-ID')}`;
                const sellPrice = (prod as any).sellPrice || `Rp ${Number(prod.price || 1500000).toLocaleString('id-ID')}`;
                const variantsList: { stock: number }[] = (prod as any).variants || (prod as any).product_variants || [];
                const totalStock = variantsList.length > 0
                  ? variantsList.reduce((acc, v) => acc + Number(v.stock || 0), 0)
                  : Number(prod.stock || 0);

                return (
                  <tr key={prod.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="py-3.5 px-3 text-center font-bold text-gray-400 font-mono text-xs">
                      {(page - 1) * limit + idx + 1}
                    </td>
                    <td className="py-3.5 px-4 min-w-[240px] border-l border-gray-100">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={image}
                          alt={prod.name}
                          className="w-12 h-12 object-contain shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="font-bold text-gray-900 line-clamp-1">{prod.name}</h4>
                          <p className="text-[11px] text-gray-400 line-clamp-1 mt-0.5">{(prod as any).details || prod.description || 'Size Range: EU 40-44'}</p>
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
                          {variantsList.map((v: any, idx: number) => (
                            <span key={v.id || idx} className="whitespace-nowrap">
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
                          onClick={() => handleOpenEdit(prod)}
                          className="p-1.5 text-gray-500 hover:text-black hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                          title="Edit Produk"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(prod.id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Produk"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Terindeks Halaman (Server-side Page Indexing) */}
      <AdminPagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={limit}
        onPageChange={setPage}
        label="produk"
      />

      {/* Modal Form Product */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Produk' : 'Tambah Produk Baru'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Nama Produk</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">Harga (Rp)</label>
              <input
                type="number"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">Kategori</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none bg-white font-label"
              >
                <option value="">Pilih Kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">Gender</label>
              <select
                value={form.gender || 'man'}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm outline-none bg-white font-label"
              >
                <option value="man">Man</option>
                <option value="woman">Woman</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">
                SKU
              </label>
              <input
                type="text"
                placeholder="Auto-generated"
                value={form.sku || ''}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Upload File Gambar (JPEG/PNG/WebP)</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="w-full text-xs font-label file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-gray-100 file:text-gray-800 hover:file:bg-gray-200 border border-gray-300 rounded-xl p-1"
            />
          </div>

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Deskripsi</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
            />
          </div>

          {/* Variants */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-label font-bold text-gray-700">Varian Ukuran & Stok</label>
              <button
                type="button"
                onClick={addVariantRow}
                className="text-[11px] font-label text-blue-600 font-bold hover:underline cursor-pointer"
              >
                + Tambah Ukuran
              </button>
            </div>
            <div className="space-y-2">
              {form.variants.map((v, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Size (e.g. 42)"
                    value={v.size}
                    onChange={(e) => handleVariantChange(i, 'size', e.target.value)}
                    className="w-1/2 px-3 py-1.5 border border-gray-300 rounded-xl text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Stok"
                    value={v.stock}
                    onChange={(e) => handleVariantChange(i, 'stock', Number(e.target.value))}
                    className="w-1/2 px-3 py-1.5 border border-gray-300 rounded-xl text-xs"
                  />
                  {form.variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVariantRow(i)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Button
            type="submit"
            variant="blue"
            size="lg"
            fullWidth
            isLoading={submitting}
            loadingText="Menyimpan..."
            className="mt-2"
          >
            {editingId ? 'Update Produk' : 'Simpan Produk'}
          </Button>
        </form>
      </Modal>
    </div>
  );

  if (embedded) {
    return pageContent;
  }

  return (
    <div className="min-h-screen bg-[#f4f7f9] text-gray-900 py-6 font-body">
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30">
        <AdminQuickNav />
        {pageContent}
      </div>
    </div>
  );
};

export default ManageProduct;
