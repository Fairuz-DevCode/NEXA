import { NotFoundException } from '@nestjs/common';
import { ProductService } from './product.service';

describe('ProductService', () => {
  const prisma: any = {
    products: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
    product_variants: {
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    $transaction: jest.fn((callback: any) =>
      typeof callback === 'function' ? callback(prisma) : Promise.all(callback),
    ),
  };
  const service = new ProductService(prisma);
  beforeEach(() => jest.clearAllMocks());

  it('membuat slug otomatis dan varian produk dalam transaksi', async () => {
    prisma.products.create.mockResolvedValue({
      id: 2,
      name: 'Hoodie Oversize',
      product_variants: [],
    });
    await service.create({
      category_id: 1,
      name: 'Hoodie Oversize',
      price: 200000,
      variants: [{ size: 'L', stock: 3 }],
    });
    expect(prisma.products.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ slug: 'hoodie-oversize' }),
      }),
    );
    expect(prisma.product_variants.create).toHaveBeenCalledWith({
      data: { product_id: 2, size: 'L', stock: 3 },
    });
  });

  it('menerapkan pencarian dan paginasi katalog', async () => {
    prisma.products.findMany.mockResolvedValue([]);
    prisma.products.count.mockResolvedValue(0);
    await service.list({
      search: 'hoodie',
      page: '2',
      limit: '5',
      sort: 'price-asc',
    });
    expect(prisma.products.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 5,
        take: 5,
        orderBy: { price: 'asc' },
        where: expect.objectContaining({
          deleted_at: null,
          OR: expect.any(Array),
        }),
      }),
    );
  });

  it('menolak detail produk yang tidak aktif', async () => {
    prisma.products.findFirst.mockResolvedValue(null);
    await expect(service.findOne('999')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('melakukan soft delete produk dan variannya', async () => {
    prisma.products.findFirst.mockResolvedValue({ id: 2 });
    await service.remove(2);
    expect(prisma.product_variants.updateMany).toHaveBeenCalled();
    expect(prisma.products.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 2 },
        data: { deleted_at: expect.any(Date) },
      }),
    );
  });
});
