const S3_BASE_URL = (import.meta.env.VITE_AWS_S3_URL || '').replace(/\/+$/, '');

export function getImageUrl(path?: string | null): string {
  if (!path) return '/placeholder-product.png'; // fallback jika null
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path; // sudah full URL
  }
  const cleanPath = path.replace(/^\/+/, '');
  return `${S3_BASE_URL}/${cleanPath}`;
}