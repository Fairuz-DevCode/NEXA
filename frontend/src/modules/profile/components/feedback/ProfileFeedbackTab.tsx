import React from 'react';
import { MessageSquare, Star, Send, Loader2 } from 'lucide-react';
import { ProfileFeedbackTabProps } from '../../../../types';

export const ProfileFeedbackTab: React.FC<ProfileFeedbackTabProps> = ({
  feedbackCategory,
  feedbackRating,
  feedbackMessage,
  feedbackSending,
  onCategoryChange,
  onRatingChange,
  onMessageChange,
  onSubmit,
}) => {
  return (
    <div className="space-y-6 max-w-xl">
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

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1.5">
            Feedback Category
          </label>
          <select
            value={feedbackCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition bg-white"
          >
            <option value="Produk & Kualitas">Produk & Kualitas Sepatu</option>
            <option value="Pengiriman & Kurir">Pengiriman & Logistik Kurir</option>
            <option value="Pembayaran & Transaksi">Pembayaran & Transaksi</option>
            <option value="Tampilan & Pengalaman Website">Tampilan & Pengalaman Website</option>
            <option value="Layanan Pelanggan">Layanan Pelanggan</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1.5">
            Rating Experience
          </label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => onRatingChange(star)}
                className="p-1 cursor-pointer transition hover:scale-110"
              >
                <Star
                  size={22}
                  className={
                    star <= feedbackRating
                      ? 'fill-amber-400 text-amber-500'
                      : 'text-gray-300'
                  }
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1.5">
            Your Message
          </label>
          <textarea
            rows={4}
            required
            value={feedbackMessage}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder="Tuliskan pengalaman atau kendala yang Anda alami..."
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition"
          />
        </div>

        <button
          type="submit"
          disabled={feedbackSending}
          className="px-7 py-3 bg-sky-500 hover:bg-sky-600 text-white text-xs font-label font-bold rounded-xl transition flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-xs"
        >
          {feedbackSending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
          <span>Submit Feedback</span>
        </button>
      </form>
    </div>
  );
};
