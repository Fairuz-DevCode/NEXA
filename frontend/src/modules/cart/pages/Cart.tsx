import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';
import { getImageUrl } from '../../../shared/utils/imageUrl';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import EmptyState from '../../../shared/components/EmptyState';

export const Cart: React.FC = () => {
  const { cartData, cartLoading, updateQuantity, removeItem } = useCart();
  const { currentUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleProceedCheckout = () => {
    if (!currentUser) {
      toast.info('Silakan login terlebih dahulu untuk melakukan checkout pesanan');
      navigate('/login?redirect=/checkout');
      return;
    }
    navigate('/checkout');
  };

  const items = cartData?.items || [];
  const totalHarga = cartData?.total_price || 0;

  if (cartLoading) {
    return <LoadingSpinner text="Memuat keranjang belanja..." />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 py-8 lg:py-10 font-body">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold font-header text-gray-900">Keranjang Belanja</h1>
            <p className="text-xs text-gray-500 mt-1">Produk-produk streetwear yang Anda pilih untuk dibeli.</p>
          </div>
          <span className="text-xs font-bold font-label bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full">
            0 Barang
          </span>
        </div>

        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
          <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800 mb-2">Keranjang Belanja Anda Kosong</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6">
            Jelajahi koleksi sneakers dan footwear kami lalu tambahkan produk ke keranjang belanja Anda.
          </p>
          <Link
            to="/product"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold font-label shadow-md shadow-blue-600/20 transition-all cursor-pointer"
          >
            Mulai Belanja <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 py-8 font-body">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-gray-200 pb-4 mb-6">
        <Link
          to="/"
          className="p-1.5 -ml-1.5 rounded-xl text-gray-700 hover:text-black hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
          title="Kembali Belanja"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-extrabold font-headline text-gray-900 tracking-tight">
          Keranjang Belanja ({items.length} Item)
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {/* Item List */}
        <div className="lg:col-span-2 xl:col-span-3 space-y-4">
          {items.map((item: any) => {
            const product = item.Product || item.product;
            const variantSize = item.size || item.ProductVariant?.size;
            const image = getImageUrl(item.product_img_url || product?.img_url || product?.image_url || item);
            const price = Number(item.price || item.price_at_addition || product?.price || 0);

            return (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all"
              >
                {/* Image */}
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-50 shrink-0 flex items-center justify-center border border-gray-100">
                  <img
                    src={image}
                    alt={item.product_name || product?.name}
                    onError={(e: any) => {
                      const currentSrc = e.target.src || '';
                      if (currentSrc.includes('/products/')) {
                        const parts = currentSrc.split('/products/');
                        const filename = parts[parts.length - 1]?.split('?')[0];
                        if (filename && !currentSrc.startsWith('/img/products/')) {
                          e.target.src = `/img/products/${filename}`;
                          return;
                        }
                      }
                      e.target.onerror = null;
                      e.target.src =
                        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&q=80';
                    }}
                    className="w-full h-full object-contain p-2"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 px-4">
                  <h3 className="text-sm font-bold font-headline text-gray-900 line-clamp-1">
                    {item.product_name || product?.name || 'Produk'}
                  </h3>
                  {variantSize && (
                    <span className="inline-block text-xs font-label text-gray-500 mt-0.5">
                      Ukuran: <strong className="text-gray-800">{variantSize}</strong>
                    </span>
                  )}
                  <p className="text-sm font-extrabold text-desert_sand-600 mt-1">
                    Rp {price.toLocaleString('id-ID')}
                  </p>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50">
                    <button
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                      className="p-1.5 hover:bg-gray-200 rounded-l-xl text-gray-700 transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold font-label px-3 min-w-8 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-1.5 hover:bg-gray-200 rounded-r-xl text-gray-700 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                    title="Hapus item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary Sidebar */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm h-fit">
          <h2 className="text-lg font-bold font-headline text-gray-900 border-b border-gray-100 pb-3 mb-4">
            Ringkasan Belanja
          </h2>

          <div className="space-y-3 text-sm font-body mb-6">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span className="font-semibold text-gray-900">
                Rp {totalHarga.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Estimasi Ongkir</span>
              <span className="text-xs text-gray-400">Dihitung di checkout</span>
            </div>
            <div className="border-t border-gray-100 pt-3 flex justify-between items-center font-bold text-base">
              <span className="text-gray-900">Total Harga</span>
              <span className="text-xl font-black text-blue-600 font-headline">
                Rp {totalHarga.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          <button
            onClick={handleProceedCheckout}
            className="w-full py-3 px-4 rounded-xl bg-blue-600 text-white font-label font-bold text-sm flex items-center justify-center gap-2 hover:bg-blue-700 active:scale-98 transition-all shadow-md shadow-blue-600/25 cursor-pointer"
          >
            Lanjut ke Checkout <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
