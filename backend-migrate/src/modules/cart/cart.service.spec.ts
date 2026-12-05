import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CartService } from './cart.service';

describe('CartService', () => {
  const prisma: any = {
    carts: { upsert: jest.fn() },
    cart_items: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    product_variants: { findFirst: jest.fn() },
  };
  const service = new CartService(prisma);
  beforeEach(() => jest.clearAllMocks());

  it('menggabungkan item dan menghitung total keranjang', async () => {
    prisma.carts.upsert.mockResolvedValue({ id: 3, user_id: 8 });
    prisma.cart_items.findMany.mockResolvedValue([
      {
        id: 1,
        product_id: 2,
        product_variant_id: 5,
        quantity: 2,
        products: { name: 'Hoodie', img_url: '/h.jpg', price: 100000 },
        product_variants: { size: 'L' },
      },
    ]);
    await expect(service.get(8)).resolves.toEqual(
      expect.objectContaining({
        total_price: 200000,
        items: [expect.objectContaining({ subtotal: 200000, size: 'L' })],
      }),
    );
  });

  it('menolak kuantitas tambah yang melebihi stok', async () => {
    prisma.product_variants.findFirst.mockResolvedValue({
      id: 5,
      product_id: 2,
      stock: 1,
    });
    await expect(
      service.add(8, { product_id: 2, product_variant_id: 5, quantity: 2 }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('menambahkan item baru dengan varian valid', async () => {
    prisma.product_variants.findFirst.mockResolvedValue({
      id: 5,
      product_id: 2,
      stock: 4,
    });
    prisma.carts.upsert.mockResolvedValue({ id: 3, user_id: 8 });
    prisma.cart_items.findFirst.mockResolvedValue(null);
    prisma.cart_items.create.mockResolvedValue({ id: 9 });
    await service.add(8, { product_id: 2, product_variant_id: 5, quantity: 2 });
    expect(prisma.cart_items.create).toHaveBeenCalledWith({
      data: { cart_id: 3, product_id: 2, product_variant_id: 5, quantity: 2 },
    });
  });

  it('membatasi perubahan jumlah ke pemilik keranjang', async () => {
    prisma.cart_items.findUnique.mockResolvedValue({
      id: 1,
      carts: { user_id: 7 },
      product_variants: { stock: 10 },
    });
    await expect(service.update(8, 1, 2)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('menghapus item milik pengguna', async () => {
    prisma.cart_items.findUnique.mockResolvedValue({
      id: 1,
      carts: { user_id: 8 },
      product_variants: { stock: 10 },
    });
    await service.remove(8, 1);
    expect(prisma.cart_items.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });
});
