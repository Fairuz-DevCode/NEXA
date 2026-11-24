/**
 * Utility untuk format mata uang Rupiah
 */
export const formatRupiah = (
  amount: number | string | null | undefined,
  options?: { withPrefix?: boolean }
): string => {
  const withPrefix = options?.withPrefix ?? true;
  const num = typeof amount === 'number' ? amount : Number(amount || 0);

  if (isNaN(num)) {
    return withPrefix ? 'Rp 0' : '0';
  }

  const formatted = Math.round(num).toLocaleString('id-ID');
  return withPrefix ? `Rp ${formatted}` : formatted;
};

export default formatRupiah;
