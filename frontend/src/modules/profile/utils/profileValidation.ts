export const stripIndonesianPhonePrefix = (phone: string): string => {
  const cleaned = (phone || '').replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+62')) return cleaned.slice(3);
  if (cleaned.startsWith('62') && cleaned.length > 9) return cleaned.slice(2);
  if (cleaned.startsWith('0')) return cleaned.slice(1);
  return cleaned;
};

export const normalizeIndonesianPhone = (phone: string): string => {
  const digits = (phone || '').replace(/[^\d+]/g, '');
  if (!digits) return '';
  if (digits.startsWith('+62')) return `0${digits.slice(3)}`;
  if (digits.startsWith('62') && digits.length > 9) return `0${digits.slice(2)}`;
  if (digits.startsWith('8')) return `0${digits}`;
  return digits;
};

export const isValidIndonesianPhone = (phone: string): boolean => {
  const normalized = normalizeIndonesianPhone(phone);
  return /^08[1-9][0-9]{7,11}$/.test(normalized);
};

export const isValidPostalCode = (postalCode: string): boolean => {
  return /^[0-9]{5}$/.test((postalCode || '').trim());
};
