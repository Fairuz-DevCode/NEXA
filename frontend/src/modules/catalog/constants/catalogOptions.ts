export const topCategories = [
  'All Product',
  'Limited Edition',
  'Sneakers',
  'Boots',
  'Slippers',
  'Formal Shoes',
  'Sport shoes',
  'Slip-Ons',
  'Casual Shoes',
  'Loafers Shoes',
  'Running Shoes',
  'Basket Shoes',
];

export const genders = ['Man', 'Woman', 'Children'];

export const brandsList = ['Nike', 'Adidas', 'Reebook', 'Hoka', 'Converse', 'Nineten'];

export const priceRanges = [
  { label: 'Under Rp 500rb', max: 500000 },
  { label: 'Rp 500rb - Rp 1.5jt', min: 500000, max: 1500000 },
  { label: 'Rp 1.5jt - Rp 3jt', min: 1500000, max: 3000000 },
  { label: 'Over Rp 3jt', min: 3000000 },
];

export const colorsList = [
  { name: 'Black', hex: '#000000', border: false },
  { name: 'Yellow', hex: '#FACC15', border: false },
  { name: 'Red', hex: '#EF4444', border: false },
  { name: 'Purple', hex: '#A855F7', border: false },
  { name: 'Blue', hex: '#3B82F6', border: false },
  { name: 'White', hex: '#FFFFFF', border: true },
  { name: 'Green', hex: '#22C55E', border: false },
  { name: 'Multicolor', gradient: 'linear-gradient(135deg, #ff0000, #00ff00, #0000ff)', border: false },
];

export const materialsList = ['Real Skin', 'Canvas', 'Synthetic Skin', 'Mesh'];

export const solesList = ['Rubber Sole', 'EVA Sole'];

export const mockProducts = [
  {
    id: 'm1',
    name: 'Nike Air Force 1 07',
    sub: "Men's shoes",
    price: 1650000,
    oldPrice: 1830000,
    rating: 4.9,
    gender: 'Man',
    brand: 'Nike',
    category: 'Sneakers',
    color: 'White',
    material: 'Real Skin',
    sole: 'Rubber Sole',
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&auto=format&fit=crop&q=80',
  }
];
