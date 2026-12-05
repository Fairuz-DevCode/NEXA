import { BadRequestException, NotFoundException } from '@nestjs/common';
import { OrderService } from './order.service';

describe('OrderService', () => {
  const tx: any = {
    orders: { create: jest.fn(), update: jest.fn() },
    order_items: { create: jest.fn() },
    product_variants: { updateMany: jest.fn() },
    shippings: { create: jest.fn() },
    cart_items: { deleteMany: jest.fn() },
    users: { update: jest.fn() },
  };
  const prisma: any = {
    addresses: { findFirst: jest.fn() },
    carts: { findUnique: jest.fn() },
    cart_items: { findMany: jest.fn() },
    orders: { findUnique: jest.fn() },
    $transaction: jest.fn((callback: any) => callback(tx)),
  };
  const service = new OrderService(prisma);
  beforeEach(() => jest.clearAllMocks());
  it('menolak checkout jika alamat bukan milik pengguna', async () => {
    prisma.addresses.findFirst.mockResolvedValue(null);
    await expect(
      service.create(8, { address_id: 4, shipping_cost: 0 }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
  it('menolak checkout dengan keranjang kosong', async () => {
    prisma.addresses.findFirst.mockResolvedValue({ id: 4 });
    prisma.carts.findUnique.mockResolvedValue(null);
    await expect(
      service.create(8, { address_id: 4, shipping_cost: 0 }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
  it('memastikan stok masih cukup saat transaksi checkout', async () => {
    prisma.addresses.findFirst.mockResolvedValue({
      id: 4,
      label: 'Rumah',
      phone: '0812',
      street_address: 'Jalan',
      city: 'Gresik',
      postal_code: '61116',
      country: 'Indonesia',
    });
    prisma.carts.findUnique.mockResolvedValue({ id: 3 });
    prisma.cart_items.findMany.mockResolvedValue([
      {
        product_id: 2,
        product_variant_id: 5,
        quantity: 2,
        products: { name: 'Hoodie', price: 100 },
        product_variants: { size: 'L', stock: 2 },
      },
    ]);
    tx.orders.create.mockResolvedValue({
      id: 9,
      order_number: 'ORD-1',
      total_amount: 200,
      shipping_cost: 0,
    });
    tx.product_variants.updateMany.mockResolvedValue({ count: 0 });
    await expect(
      service.create(8, { address_id: 4, shipping_cost: 0 }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
  it('membatasi detail pesanan ke pemilik kecuali admin', async () => {
    prisma.orders.findUnique.mockResolvedValue({ id: 9, user_id: 7 });
    await expect(service.detail(8, 9)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(service.detail(8, 9, 'admin')).resolves.toEqual(
      expect.objectContaining({ id: 9 }),
    );
  });
  it('menolak pembatalan setelah pesanan dikirim', async () => {
    prisma.orders.findUnique.mockResolvedValue({
      id: 9,
      user_id: 8,
      status: 'shipped',
    });
    await expect(service.cancel(8, 9)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
