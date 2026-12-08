import { env } from './env';

export function getImageUrl(path?: string | null): string {
  if (!path) return '/placeholder-product.png';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const cleanPath = path.replace(/^\/+/, '');
  return env.AWS_S3_URL ? `${env.AWS_S3_URL}/${cleanPath}` : `/${cleanPath}`;
}
