import { WishlistService } from './wishlist.service';

describe('WishlistService', () => {
  const prisma: any = {
    wishlists: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
  };
  const service = new WishlistService(prisma);
  beforeEach(() => jest.clearAllMocks());
  it('mengembalikan wishlist pengguna dengan detail produk', async () => {
    prisma.wishlists.findMany.mockResolvedValue([
      {
        id: 1,
        product_id: 4,
        created_at: new Date(),
        products: {
          name: 'Hoodie',
          slug: 'hoodie',
          price: 100,
          img_url: '/h',
          categories: { name: 'Atasan' },
        },
      },
    ]);
    await expect(service.get(8)).resolves.toEqual([
      expect.objectContaining({ product_id: 4, category_name: 'Atasan' }),
    ]);
  });
  it('menambah wishlist bila belum tersedia', async () => {
    prisma.wishlists.findUnique.mockResolvedValue(null);
    await expect(service.toggle(8, 4)).resolves.toEqual({ inWishlist: true });
    expect(prisma.wishlists.create).toHaveBeenCalledWith({
      data: { user_id: 8, product_id: 4 },
    });
  });
  it('menghapus wishlist bila sudah tersedia', async () => {
    prisma.wishlists.findUnique.mockResolvedValue({ id: 2 });
    await expect(service.toggle(8, 4)).resolves.toEqual({ inWishlist: false });
    expect(prisma.wishlists.delete).toHaveBeenCalledWith({ where: { id: 2 } });
  });
});
