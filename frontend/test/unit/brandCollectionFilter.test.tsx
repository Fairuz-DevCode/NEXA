import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useProductCatalog } from '../../src/modules/product/hooks/useProductCatalog';
import { brandsList } from '../../src/modules/product/constants/filterSidebarConstants';
import * as productApi from '../../src/modules/product/services/productApi';

vi.mock('../../src/modules/product/services/productApi', () => ({
  getProducts: vi.fn(),
}));

const sampleProducts = [
  { id: 1, name: 'Pro Speed Carbon Runner Men', price: 1550000 },
  { id: 2, name: 'Aeroflow Cloud Runner Women', price: 1420000 },
  { id: 3, name: 'Nike Dunk Low Retro White Black', price: 1650000 },
  { id: 4, name: 'Adidas Samba OG Cloud White Core Black', price: 1800000 },
  { id: 5, name: 'Reebok Club C 85 Vintage Chalk', price: 1350000 },
  { id: 6, name: 'Hoka Clifton 9 All White', price: 2599000 },
  { id: 7, name: 'Converse Chuck 70 Vintage High Top Black', price: 1100000 },
  { id: 8, name: '910 Nineten Geist Ekiden Hyperpulse', price: 699000 },
];

describe('Collections Brand Filter (/product?category=brand)', () => {
  beforeEach(() => {
    vi.mocked(productApi.getProducts).mockResolvedValue({
      products: sampleProducts,
    });
  });

  it('menyalakan semua filter brand dan hanya menampilkan sepatu yang memiliki brand', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MemoryRouter initialEntries={['/product?category=brand']}>{children}</MemoryRouter>
    );

    const { result } = renderHook(() => useProductCatalog(), { wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.filters.selectedBrands).toEqual(brandsList);
    expect(result.current.products.map((p) => p.name)).toEqual([
      'Nike Dunk Low Retro White Black',
      'Adidas Samba OG Cloud White Core Black',
      'Reebok Club C 85 Vintage Chalk',
      'Hoka Clifton 9 All White',
      'Converse Chuck 70 Vintage High Top Black',
      '910 Nineten Geist Ekiden Hyperpulse',
    ]);
  });

  it('menampilkan semua produk tanpa filter brand saat membuka halaman Shop (/product)', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MemoryRouter initialEntries={['/product']}>{children}</MemoryRouter>
    );

    const { result } = renderHook(() => useProductCatalog(), { wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.filters.selectedBrands).toEqual([]);
    expect(result.current.products).toHaveLength(sampleProducts.length);
  });

  it('membaca query ?search=boot dari URL dan meneruskannya ke getProducts', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MemoryRouter initialEntries={['/product?search=boot']}>{children}</MemoryRouter>
    );

    const { result } = renderHook(() => useProductCatalog(), { wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.filters.searchQuery).toBe('boot');
    expect(productApi.getProducts).toHaveBeenCalledWith(
      expect.objectContaining({
        search: 'boot',
      })
    );
  });
});
