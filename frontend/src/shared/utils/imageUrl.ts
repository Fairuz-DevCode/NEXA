const BACKEND_BASE = (import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace(/\/api$/, "") : "") || "http://localhost:5001";

export const getImageUrl = (img: any): string => {
  if (!img) return 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=500&q=80';
  
  let raw = typeof img === 'string' ? img : (img.img_url || img.image_url || img.product_img_url || '');
  if (!raw) return 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=500&q=80';

  // Jika URL mengarah ke /uploads/products/, arahkan langsung ke /img/products/ yang ada di public frontend
  if (raw.includes('/uploads/products/')) {
    const parts = raw.split('/uploads/products/');
    const filename = parts[parts.length - 1]?.split('?')[0];
    return `/img/products/${filename}`;
  }

  // Jika sudah URL /img/products/, sajikan langsung dari frontend public folder
  if (raw.startsWith('/img/products/')) {
    return raw;
  }

  if (raw.startsWith('http') || raw.startsWith('data:')) {
    // Jika URL absolut tapi mengarah ke port backend dengan /uploads/products/
    if (raw.includes('/uploads/products/')) {
      const parts = raw.split('/uploads/products/');
      const filename = parts[parts.length - 1]?.split('?')[0];
      return `/img/products/${filename}`;
    }
    return raw;
  }

  const path = raw.startsWith('/') ? raw : `/${raw}`;
  if (path.startsWith('/img/products/')) {
    return path;
  }

  return `${BACKEND_BASE}${path}`;
};
