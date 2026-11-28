import React from 'react';
import { Trash2 } from 'lucide-react';
import Modal from '../../../../shared/components/Modal';
import { Button } from '../../../../shared';
import { Category } from '../../../../types';

interface ProductVariantRowProps {
  variant: { size: string; stock: number };
  index: number;
  isRemovable: boolean;
  onChange: (index: number, field: string, value: any) => void;
  onRemove: (index: number) => void;
}

const ProductVariantRow: React.FC<ProductVariantRowProps> = ({
  variant,
  index,
  isRemovable,
  onChange,
  onRemove,
}) => {
  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        placeholder="Size (e.g. 42)"
        value={variant.size}
        onChange={(e) => onChange(index, 'size', e.target.value)}
        className="w-1/2 px-3 py-1.5 border border-gray-300 rounded-xl text-xs"
      />
      <input
        type="number"
        placeholder="Stok"
        value={variant.stock}
        onChange={(e) => onChange(index, 'stock', Number(e.target.value))}
        className="w-1/2 px-3 py-1.5 border border-gray-300 rounded-xl text-xs"
      />
      {isRemovable && (
        <button
          type="button"
          onClick={() => onRemove(index)}
          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
};

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingId: number | string | null;
  form: {
    category_id: string;
    name: string;
    price: string;
    gender: string;
    sku: string;
    slug: string;
    description: string;
    img_url: string;
    variants: { size: string; stock: number }[];
  };
  setForm: React.Dispatch<React.SetStateAction<any>>;
  categories: Category[];
  setSelectedFile: (file: File | null) => void;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onVariantChange: (index: number, field: string, value: any) => void;
  onAddVariantRow: () => void;
  onRemoveVariantRow: (index: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  editingId,
  form,
  setForm,
  categories,
  setSelectedFile,
  submitting,
  onSubmit,
  onVariantChange,
  onAddVariantRow,
  onRemoveVariantRow,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingId ? 'Edit Produk' : 'Tambah Produk Baru'}
      maxWidth="max-w-lg"
    >
      <form onSubmit={onSubmit} className="space-y-4">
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

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-label font-bold text-gray-700">Varian Ukuran & Stok</label>
            <button
              type="button"
              onClick={onAddVariantRow}
              className="text-[11px] font-label text-blue-600 font-bold hover:underline cursor-pointer"
            >
              + Tambah Ukuran
            </button>
          </div>
          <div className="space-y-2">
            {form.variants.map((v, i) => (
              <ProductVariantRow
                key={i}
                variant={v}
                index={i}
                isRemovable={form.variants.length > 1}
                onChange={onVariantChange}
                onRemove={onRemoveVariantRow}
              />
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
  );
};
