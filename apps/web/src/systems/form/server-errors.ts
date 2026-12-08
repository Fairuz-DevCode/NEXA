import axios from 'axios';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

interface ValidationErrorPayload {
  message?: string | string[];
  errors?: Record<string, string | string[]>;
}

/**
 * Memetakan error validasi field dari server ke React Hook Form `setError`.
 */
export function applyServerFormErrors<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>
): string | null {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : 'Terjadi kesalahan saat menyimpan data.';
  }

  const data = error.response?.data as ValidationErrorPayload | undefined;
  if (data?.errors && typeof data.errors === 'object') {
    for (const [field, msg] of Object.entries(data.errors)) {
      const message = Array.isArray(msg) ? msg[0] : msg;
      if (message) {
        setError(field as Path<TFieldValues>, { type: 'server', message });
      }
    }
    return null;
  }

  if (Array.isArray(data?.message)) {
    return data.message.join(', ');
  }
  return data?.message || 'Validasi server gagal. Periksa kembali isian Anda.';
}
