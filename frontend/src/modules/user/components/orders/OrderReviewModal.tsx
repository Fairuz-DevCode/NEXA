import React, { useState, useEffect } from 'react';
import { Loader2, CheckCircle2, Star, Sparkles } from 'lucide-react';
import Modal from '../../../../shared/components/Modal';
import { ProductImage } from '../../../../shared';
import { useToast } from '../../../../shared/components/Toast';
import { createProductReviewApi } from '../../../product-detail/services/productDetailApi';
import { OrderReviewModalProps } from '../../../../types';

const useOrderReviewModal = ({ isOpen, order }: { isOpen: boolean; order: any }) => {
  const toast = useToast();
  const items: any[] = order?.items || order?.OrderItems || [];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [reviewedProductIds, setReviewedProductIds] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (isOpen) {
      setSelectedIndex(0);
      setRating(5);
      setHoverRating(0);
      setComment('');
      setReviewedProductIds({});
    }
  }, [isOpen, order]);

  const currentItem = items[selectedIndex] || items[0];
  const productId =
    currentItem?.product_id ||
    currentItem?.Product?.id ||
    currentItem?.productId ||
    currentItem?.id;

  const isCurrentItemReviewed = Boolean(reviewedProductIds[productId]);

  const handleSelectQuickTag = (tag: string) => {
    if (isCurrentItemReviewed) return;
    setComment((prev) => (prev ? `${prev}, ${tag}` : tag));
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) {
      toast.error('ID produk tidak valid.');
      return;
    }

    if (rating < 1 || rating > 5) {
      toast.error('Silakan berikan rating antara 1 hingga 5 bintang.');
      return;
    }

    try {
      setSubmitting(true);
      await createProductReviewApi(productId, {
        rating,
        comment: comment.trim(),
      });

      toast.success(
        `Terima kasih! Ulasan untuk "${currentItem.product_name || currentItem.Product?.name || 'Produk'}" berhasil dikirim.`
      );

      setReviewedProductIds((prev) => ({ ...prev, [productId]: true }));
      setComment('');

      const nextUnreviewedIndex = items.findIndex(
        (it, idx) =>
          idx > selectedIndex &&
          !reviewedProductIds[it.product_id || it.Product?.id || it.productId || it.id]
      );

      if (nextUnreviewedIndex !== -1) {
        setSelectedIndex(nextUnreviewedIndex);
        setRating(5);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Gagal mengirim ulasan';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const allItemsReviewed = items.every((it) => {
    const pid = it.product_id || it.Product?.id || it.productId || it.id;
    return Boolean(reviewedProductIds[pid]);
  });

  return {
    items,
    selectedIndex,
    setSelectedIndex,
    currentItem,
    rating,
    setRating,
    hoverRating,
    setHoverRating,
    comment,
    setComment,
    submitting,
    reviewedProductIds,
    isCurrentItemReviewed,
    allItemsReviewed,
    handleSelectQuickTag,
    handleSubmitReview,
  };
};

// ==========================================
// 1. SUB-KOMPONEN: SELECTOR PRODUK (JIKA BANYAK ITEM)
// ==========================================
interface ReviewProductSelectorProps {
  items: any[];
  selectedIndex: number;
  reviewedProductIds: Record<number, boolean>;
  onSelectIndex: (idx: number) => void;
}

const ReviewProductSelector: React.FC<ReviewProductSelectorProps> = ({
  items,
  selectedIndex,
  reviewedProductIds,
  onSelectIndex,
}) => {
  if (items.length <= 1) return null;

  return (
    <div className="space-y-2">
      <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 font-label block">
        Pilih Produk yang Ingin Diulas ({items.length} Item)
      </span>
      <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none">
        {items.map((item, idx) => {
          const pid = item.product_id || item.Product?.id || item.productId || item.id;
          const isReviewed = Boolean(reviewedProductIds[pid]);
          const isSelected = idx === selectedIndex;

          return (
            <button
              key={item.id || idx}
              type="button"
              onClick={() => onSelectIndex(idx)}
              className={`flex items-center gap-2.5 p-2 rounded-xl border text-left shrink-0 transition-all cursor-pointer ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/50 shadow-xs ring-1 ring-blue-600'
                  : 'border-gray-200 bg-white hover:bg-gray-50'
              }`}
            >
              <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden shrink-0 flex items-center justify-center p-1">
                <ProductImage
                  src={item.img_url || item.product_img_url || item.Product?.img_url || ''}
                  alt={item.product_name || 'Produk'}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="max-w-[130px]">
                <p className="text-xs font-bold text-gray-900 truncate">
                  {item.product_name || item.Product?.name || `Item ${idx + 1}`}
                </p>
                <span className="text-[10px] text-gray-400 font-label block">
                  {isReviewed ? (
                    <span className="text-emerald-600 font-semibold inline-flex items-center gap-0.5">
                      <CheckCircle2 size={10} /> Sudah Diulas
                    </span>
                  ) : (
                    `Size ${item.size || '-'}`
                  )}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ==========================================
// 2. SUB-KOMPONEN: KARTU PRODUK TERPILIH
// ==========================================
interface SelectedProductCardProps {
  item: any;
  isReviewed: boolean;
}

const SelectedProductCard: React.FC<SelectedProductCardProps> = ({ item, isReviewed }) => (
  <div className="flex items-center gap-3.5 pb-2 border-b border-gray-100">
    <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 flex items-center justify-center bg-gray-50 border border-gray-100 p-1">
      <ProductImage
        src={item?.img_url || item?.product_img_url || item?.Product?.img_url || ''}
        alt={item?.product_name || 'Produk'}
        className="w-full h-full object-contain"
      />
    </div>
    <div className="flex-1 min-w-0">
      <h4 className="text-sm font-bold font-headline text-gray-900 truncate">
        {item?.product_name || item?.Product?.name || 'Streetwear Item'}
      </h4>
      <div className="flex items-center gap-2 mt-0.5">
        {item?.size && (
          <span className="text-xs text-gray-500 font-label">
            Ukuran: <strong className="text-gray-800 font-semibold">{item.size}</strong>
          </span>
        )}
        {isReviewed && (
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md inline-flex items-center gap-1 font-label">
            <CheckCircle2 size={12} /> Ulasan Tersimpan
          </span>
        )}
      </div>
    </div>
  </div>
);

// ==========================================
// 3. SUB-KOMPONEN: BINTANG RATING & QUICK TAGS
// ==========================================
const RATING_LABELS: Record<number, string> = {
  1: 'Sangat Buruk',
  2: 'Kurang Memuaskan',
  3: 'Cukup Baik',
  4: 'Sangat Bagus & Sesuai',
  5: 'Luar Biasa / Sempurna!',
};

const QUICK_TAGS = [
  'Kualitas bahan mantap',
  'Ukuran pas di badan',
  'Jahitan rapi & presisi',
  'Pengiriman cepat',
  'Packing aman',
  'Original streetwear',
];

interface ReviewRatingAndTagsProps {
  rating: number;
  hoverRating: number;
  onRatingChange: (star: number) => void;
  onHoverChange: (star: number) => void;
  onSelectTag: (tag: string) => void;
}

const ReviewRatingAndTags: React.FC<ReviewRatingAndTagsProps> = ({
  rating,
  hoverRating,
  onRatingChange,
  onHoverChange,
  onSelectTag,
}) => {
  const activeStarCount = hoverRating || rating;

  return (
    <div className="space-y-4">
      {/* Interactive Stars */}
      <div className="text-center py-2 space-y-1.5">
        <label className="text-xs font-bold text-gray-700 block font-headline">
          Berapa bintang untuk produk ini?
        </label>
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onRatingChange(star)}
              onMouseEnter={() => onHoverChange(star)}
              onMouseLeave={() => onHoverChange(0)}
              className="p-1 hover:scale-125 transition-transform cursor-pointer focus:outline-none"
              aria-label={`Beri bintang ${star}`}
            >
              <Star
                className={`w-8 h-8 transition-colors ${
                  star <= activeStarCount
                    ? 'fill-amber-400 text-amber-500 drop-shadow-xs'
                    : 'text-gray-200 hover:text-gray-300'
                }`}
              />
            </button>
          ))}
        </div>
        <p className="text-xs font-bold text-amber-600 font-label">
          {RATING_LABELS[activeStarCount] || 'Pilih Bintang'}
        </p>
      </div>

      {/* Quick Tag Recommendations */}
      <div>
        <span className="text-[11px] font-bold text-gray-500 font-label flex items-center gap-1 mb-2">
          <Sparkles size={12} className="text-amber-500" /> Pilih Kata Kunci Cepat:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onSelectTag(tag)}
              className="text-[11px] font-medium font-label px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
            >
              + {tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 4. SUB-KOMPONEN: TAMPILAN SUKSES ULASAN
// ==========================================
interface ReviewSuccessCardProps {
  allItemsReviewed: boolean;
  onClose: () => void;
}

const ReviewSuccessCard: React.FC<ReviewSuccessCardProps> = ({
  allItemsReviewed,
  onClose,
}) => (
  <div className="py-8 text-center bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-5 space-y-2">
    <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
      <CheckCircle2 size={24} />
    </div>
    <h4 className="text-sm font-bold font-headline text-emerald-950">
      Ulasan Produk Ini Telah Berhasil Dikirim!
    </h4>
    <p className="text-xs text-emerald-800 font-body max-w-sm mx-auto">
      Terima kasih atas ulasan dan penilaian bintang yang Anda berikan. Masukan Anda sangat berarti bagi komunitas NEXA Streetwear.
    </p>

    {allItemsReviewed ? (
      <div className="pt-3">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold font-label rounded-xl shadow-md shadow-blue-600/25 transition-colors cursor-pointer"
        >
          Tutup Selesai
        </button>
      </div>
    ) : (
      <p className="text-xs text-gray-500 font-label pt-2">
        Pilih produk lain di atas untuk melanjutkan pengulasan item berikutnya.
      </p>
    )}
  </div>
);

// ==========================================
// 5. KOMPONEN UTAMA MODAL REVIEW
// ==========================================
export const OrderReviewModal: React.FC<OrderReviewModalProps> = ({
  isOpen,
  onClose,
  order,
}) => {
  const {
    items,
    selectedIndex,
    setSelectedIndex,
    currentItem,
    rating,
    setRating,
    hoverRating,
    setHoverRating,
    comment,
    setComment,
    submitting,
    reviewedProductIds,
    isCurrentItemReviewed,
    allItemsReviewed,
    handleSelectQuickTag,
    handleSubmitReview,
  } = useOrderReviewModal({ isOpen, order });

  if (!isOpen || !order || items.length === 0) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Beri Ulasan Pesanan #${order.order_number || order.id}`}
      maxWidth="max-w-lg"
    >
      <div className="space-y-5">
        <p className="text-xs text-gray-500 font-label -mt-2">
          Bagikan pengalaman berbelanja Anda untuk membantu pembeli lain dan meningkatkan layanan kami.
        </p>

        {/* 1. Selector Produk (jika banyak item) */}
        <ReviewProductSelector
          items={items}
          selectedIndex={selectedIndex}
          reviewedProductIds={reviewedProductIds}
          onSelectIndex={(idx) => {
            setSelectedIndex(idx);
            setRating(5);
            setHoverRating(0);
          }}
        />

        {/* 2. Kartu Produk Terpilih */}
        <SelectedProductCard
          item={currentItem}
          isReviewed={isCurrentItemReviewed}
        />

        {/* 3. Tampilan Sukses ATAU Form Pengisian Ulasan */}
        {isCurrentItemReviewed ? (
          <ReviewSuccessCard
            allItemsReviewed={allItemsReviewed}
            onClose={onClose}
          />
        ) : (
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <ReviewRatingAndTags
              rating={rating}
              hoverRating={hoverRating}
              onRatingChange={setRating}
              onHoverChange={setHoverRating}
              onSelectTag={handleSelectQuickTag}
            />

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1.5 font-headline">
                Tulis Ulasan Detail Anda (Opsional)
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ceritakan detail bahan, kenyamanan pemakaian, ukuran, atau kemasan streetwear ini..."
                className="w-full text-xs p-3.5 bg-white rounded-xl border border-gray-200 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 transition-all font-body resize-none"
                maxLength={500}
              />
              <div className="flex justify-between items-center text-[10px] text-gray-400 font-label mt-1">
                <span>Minimal rating 1 bintang diperlukan.</span>
                <span>{comment.length}/500</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-label font-bold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-label font-bold shadow-md shadow-blue-600/20 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 active:scale-[0.99]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Mengirim...</span>
                  </>
                ) : (
                  <span>Kirim Ulasan</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};

export default OrderReviewModal;
