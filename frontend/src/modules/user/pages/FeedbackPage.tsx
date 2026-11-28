import React from 'react';
import { Send, Loader2, MessageSquare, Star } from 'lucide-react';
import { useFeedbackPage } from '../hooks/useFeedbackPage';

export const FeedbackPage: React.FC = () => {
  const {
    feedbackRating,
    setFeedbackRating,
    feedbackCategory,
    setFeedbackCategory,
    feedbackMessage,
    setFeedbackMessage,
    feedbackSending,
    handleSubmitFeedback,
  } = useFeedbackPage();

  return (
    <div className="space-y-6 max-w-xl">
      {/* 1. Header */}
      <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
        <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 shrink-0 border border-sky-100/80">
          <MessageSquare size={28} className="stroke-[1.8]" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
            Need Help & Feedback
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Sampaikan pertanyaan atau masukan untuk layanan NEXA Streetwear
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmitFeedback} className="space-y-5">
        {/* Rating Kepuasan */}
        <div className="space-y-2">
          <label className="block text-xs font-label font-bold text-gray-700">
            Tingkat Kepuasan Layanan
          </label>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setFeedbackRating(star)}
                className="p-1 rounded-lg hover:bg-gray-50 transition cursor-pointer"
              >
                <Star
                  size={24}
                  className={
                    star <= feedbackRating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-gray-200'
                  }
                />
              </button>
            ))}
            <span className="text-xs font-label font-semibold text-gray-500 ml-2">
              {feedbackRating === 5
                ? 'Sangat Puas'
                : feedbackRating === 4
                ? 'Puas'
                : feedbackRating === 3
                ? 'Cukup'
                : feedbackRating === 2
                ? 'Kurang Puas'
                : 'Kecewa'}
            </span>
          </div>
        </div>

        {/* Kategori Masukan */}
        <div className="space-y-2">
          <label className="block text-xs font-label font-bold text-gray-700">
            Kategori
          </label>
          <select
            value={feedbackCategory}
            onChange={(e) => setFeedbackCategory(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition bg-white"
          >
            <option value="Produk & Kualitas">Produk & Kualitas</option>
            <option value="Pengiriman & Ekspedisi">Pengiriman & Ekspedisi</option>
            <option value="Pelayanan & Dukungan CS">Pelayanan & Dukungan CS</option>
            <option value="Aplikasi / Website Bug">Aplikasi / Website Bug</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>

        {/* Pesan Masukan */}
        <div className="space-y-2">
          <label className="block text-xs font-label font-bold text-gray-700">
            Pesan Masukan atau Keluhan
          </label>
          <textarea
            required
            rows={5}
            value={feedbackMessage}
            onChange={(e) => setFeedbackMessage(e.target.value)}
            placeholder="Tuliskan pengalaman atau saran Anda untuk perbaikan layanan kami..."
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={feedbackSending}
          className="px-8 py-3 bg-sky-500 hover:bg-sky-600 text-white font-label font-bold text-xs rounded-xl transition shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {feedbackSending ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              <span>Mengirim Masukan...</span>
            </>
          ) : (
            <>
              <Send size={14} />
              <span>Kirim Feedback</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default FeedbackPage;
