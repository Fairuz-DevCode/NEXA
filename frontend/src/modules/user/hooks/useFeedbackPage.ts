import { useState } from 'react';
import { useToast } from '../../../shared/components/Toast';
import { submitFeedback } from '../services/userApi';

export const useFeedbackPage = () => {
  const toast = useToast();
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackCategory, setFeedbackCategory] = useState<string>('Produk & Kualitas');
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  const [feedbackSending, setFeedbackSending] = useState(false);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackMessage.trim()) return;
    setFeedbackSending(true);
    try {
      await submitFeedback({
        category: feedbackCategory,
        rating: feedbackRating,
        message: feedbackMessage.trim(),
      });
      toast.success('Terima kasih atas ulasan dan masukan Anda!');
      setFeedbackMessage('');
    } catch (err: any) {
      console.error('Feedback error:', err);
      toast.error(
        err.response?.data?.message || 'Gagal mengirim feedback. Silakan coba lagi.'
      );
    } finally {
      setFeedbackSending(false);
    }
  };

  return {
    feedbackRating,
    setFeedbackRating,
    feedbackCategory,
    setFeedbackCategory,
    feedbackMessage,
    setFeedbackMessage,
    feedbackSending,
    handleSubmitFeedback,
  };
};

export default useFeedbackPage;
