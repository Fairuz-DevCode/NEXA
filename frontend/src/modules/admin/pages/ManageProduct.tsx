import React from 'react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { useManageProduct } from '../hooks/useManageProducts';
import { AdminQuickNav } from '../components/AdminQuickNav';
import { ProductTable, ProductModal } from '../components/product';

interface ManageProductProps {
  embedded?: boolean;
}

export const ManageProduct: React.FC<ManageProductProps> = ({ embedded = false }) => {
  const {
    loading,
    categories,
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
      <ProductTable
        filteredProducts={filteredProducts}
        totalItems={totalItems}
        totalPages={totalPages}
        page={page}
        limit={limit}
        searchQuery={searchQuery}
        selectedCategoryFilter={selectedCategoryFilter}
        onSearchChange={setSearchQuery}
        onSelectCategoryFilter={setSelectedCategoryFilter}
        onOpenAdd={handleOpenAdd}
        onOpenEdit={handleOpenEdit}
        onDelete={handleDelete}
        onPageChange={setPage}
      />

      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingId={editingId}
        form={form}
        setForm={setForm}
        categories={categories}
        setSelectedFile={setSelectedFile}
        submitting={submitting}
        onSubmit={handleSubmit}
        onVariantChange={handleVariantChange}
        onAddVariantRow={addVariantRow}
        onRemoveVariantRow={removeVariantRow}
      />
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
