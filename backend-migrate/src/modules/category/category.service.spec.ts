import { NotFoundException } from '@nestjs/common';
import { CategoryService } from './category.service';

describe('CategoryService', () => {
  const prisma: any = {
    categories: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };
  const service = new CategoryService(prisma);
  beforeEach(() => jest.clearAllMocks());

  it('mencari parent berdasarkan slug saat membuat kategori', async () => {
    prisma.categories.findFirst.mockResolvedValue({ id: 4 });
    prisma.categories.create.mockResolvedValue({ id: 5 });
    await service.create({
      name: 'Sepatu',
      slug: 'sepatu',
      parent_slug: 'fashion',
    });
    expect(prisma.categories.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { name: 'Sepatu', slug: 'sepatu', parent_id: 4 },
      }),
    );
  });

  it('hanya menampilkan kategori aktif', async () => {
    prisma.categories.findMany.mockResolvedValue([]);
    await service.getAll();
    expect(prisma.categories.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { deleted_at: null } }),
    );
  });

  it('soft delete kategori yang ditemukan', async () => {
    prisma.categories.findFirst.mockResolvedValue({ id: 5 });
    await service.remove(5);
    expect(prisma.categories.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 5 },
        data: { deleted_at: expect.any(Date) },
      }),
    );
  });

  it('menolak soft delete kategori yang tidak ada', async () => {
    prisma.categories.findFirst.mockResolvedValue(null);
    await expect(service.remove(5)).rejects.toBeInstanceOf(NotFoundException);
  });
});
