import React from 'react';
import { Star, MessageSquare, Sparkles } from 'lucide-react';
import { AdminPagination } from '../AdminPagination';
import { FeedbackItem } from '../../../../types';
import { FEEDBACK_CATEGORIES } from '../../constants';

interface FeedbackKpiCardsProps {
  averageRating: string;
  totalFeedback: number;
  topCategory: string;
}

const FeedbackKpiCards: React.FC<FeedbackKpiCardsProps> = ({
  averageRating,
  totalFeedback,
  topCategory,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
      <div className="p-4 bg-amber-50/60 border border-amber-100 rounded-2xl flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
          <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
        </div>
        <div>
          <span className="text-[11px] font-bold text-amber-700 font-label">Rata-Rata Kepuasan</span>
          <p className="text-2xl font-black font-headline text-gray-900 mt-0.5 flex items-center gap-1">
            {averageRating} <span className="text-xs text-gray-400 font-normal">/ 5.0</span>
          </p>
        </div>
      </div>

      <div className="p-4 bg-blue-50/60 border border-blue-100 rounded-2xl flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
          <MessageSquare className="w-5 h-5 text-blue-700" />
        </div>
        <div>
          <span className="text-[11px] font-bold text-blue-700 font-label">Total Masukan Masuk</span>
          <p className="text-2xl font-black font-headline text-gray-900 mt-0.5">
            {totalFeedback} <span className="text-xs text-gray-400 font-normal">Ulasan</span>
          </p>
        </div>
      </div>

      <div className="p-4 bg-purple-50/60 border border-purple-100 rounded-2xl flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5 text-purple-700" />
        </div>
        <div>
          <span className="text-[11px] font-bold text-purple-700 font-label">Kategori Paling Sering</span>
          <p className="text-sm font-black font-headline text-gray-900 mt-1 truncate max-w-[180px]">
            {topCategory}
          </p>
        </div>
      </div>
    </div>
  );
};

interface FeedbackCardItemProps {
  item: FeedbackItem;
}

const FeedbackCardItem: React.FC<FeedbackCardItemProps> = ({ item }) => {
  const dateStr = item.created_at
    ? new Date(item.created_at).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '-';

  return (
    <div className="p-5 rounded-2xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:shadow-xs transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
            {item.user_name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h4 className="font-bold text-gray-900 text-xs">{item.user_name}</h4>
            <p className="text-[10px] text-gray-400">{item.user_email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-900">
            {item.category}
          </span>
          <span className="text-[10px] text-gray-400 font-medium">{dateStr}</span>
        </div>
      </div>

      <div className="flex items-center gap-1 mb-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-3.5 h-3.5 ${
              star <= item.rating
                ? 'fill-amber-400 text-amber-400'
                : 'fill-gray-200 text-gray-200'
            }`}
          />
        ))}
        <span className="text-xs font-bold text-gray-700 ml-1">
          {item.rating}.0
        </span>
      </div>

      <p className="text-xs text-gray-700 font-medium leading-relaxed bg-white p-3 rounded-xl border border-gray-100">
        "{item.message}"
      </p>
    </div>
  );
};

interface FeedbackSectionProps {
  feedbacks: FeedbackItem[];
  feedPage: number;
  feedLimit: number;
  feedTotal: number;
  feedTotalPages: number;
  feedbackStats: { totalFeedback: number; averageRating: string };
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  onPageChange: (page: number) => void;
}

export const FeedbackSection: React.FC<FeedbackSectionProps> = ({
  feedbacks,
  feedPage,
  feedLimit,
  feedTotal,
  feedTotalPages,
  feedbackStats,
  selectedCategory,
  onSelectCategory,
  onPageChange,
}) => {
  const averageRating = feedbackStats.averageRating || '5.0';

  const categoryCounts = feedbacks.reduce((acc, f) => {
    acc[f.category] = (acc[f.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topCategory = Object.keys(categoryCounts).length > 0
    ? Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0][0]
    : 'Produk & Kualitas';

  return (
    <div>
      <FeedbackKpiCards
        averageRating={averageRating}
        totalFeedback={feedbackStats.totalFeedback || feedTotal}
        topCategory={topCategory}
      />

      <div className="flex flex-wrap items-center gap-2 mb-5">
        {FEEDBACK_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onSelectCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold font-label transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-black text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {feedbacks.length === 0 ? (
        <div className="py-12 text-center text-gray-400">
          <MessageSquare className="w-12 h-12 mx-auto text-gray-300 mb-2" />
          <p className="font-bold text-sm text-gray-700">Belum ada ulasan pada kategori ini</p>
          <p className="text-xs text-gray-400">Pilih kategori lain untuk melihat masukan pelanggan.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {feedbacks.map((item) => (
            <FeedbackCardItem key={item.id} item={item} />
          ))}
        </div>
      )}

      <AdminPagination
        currentPage={feedPage}
        totalPages={feedTotalPages}
        totalItems={feedTotal}
        itemsPerPage={feedLimit}
        onPageChange={onPageChange}
        label="ulasan"
      />
    </div>
  );
};
