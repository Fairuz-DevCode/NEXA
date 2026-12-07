import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AddressService } from './address.service';

describe('AddressService', () => {
  const prisma: any = {
    addresses: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    $transaction: jest.fn((callback) => callback(prisma)),
  };
  let service: AddressService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AddressService(prisma);
  });

  const dto: any = {
    label: 'Rumah',
    phone: '+628123456789',
    street_address: 'Jl. Mawar No. 1',
    city: 'Bandung',
    postal_code: '40111',
    country: 'Indonesia',
  };

  it('menjadikan alamat pertama sebagai alamat utama dan mengisi default country', async () => {
    prisma.addresses.findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);
    const dtoWithoutCountry = { ...dto };
    delete dtoWithoutCountry.country;
    prisma.addresses.create.mockResolvedValue({
      id: 1,
      ...dtoWithoutCountry,
      country: 'Indonesia',
      user_id: 7,
      is_default: true,
    });
    const result = await service.create(7, dtoWithoutCountry);
    expect(prisma.addresses.updateMany).toHaveBeenCalledWith({
      where: { user_id: 7, deleted_at: null },
      data: { is_default: false },
    });
    expect(prisma.addresses.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        user_id: 7,
        country: 'Indonesia',
        is_default: true,
      }),
    });
    expect(result.id).toBe(1);
  });

  it('mereset alamat utama lama saat alamat baru diminta sebagai alamat utama', async () => {
    const existing = [
      { id: 1, street_address: 'Jl. Melati No. 2', postal_code: '40111' },
    ];
    prisma.addresses.findMany
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce(existing);
    prisma.addresses.create.mockResolvedValue({
      id: 2,
      ...dto,
      user_id: 7,
      is_default: true,
    });
    await service.create(7, { ...dto, is_default: true });
    expect(prisma.addresses.updateMany).toHaveBeenCalledWith({
      where: { user_id: 7, deleted_at: null },
      data: { is_default: false },
    });
    expect(prisma.addresses.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ is_default: true }),
    });
  });

  it('tidak menjadikan alamat kedua sebagai alamat utama jika tidak diminta', async () => {
    const existing = [
      { id: 1, street_address: 'Jl. Melati No. 2', postal_code: '40111' },
    ];
    prisma.addresses.findMany
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce(existing);
    prisma.addresses.create.mockResolvedValue({
      id: 2,
      ...dto,
      user_id: 7,
      is_default: false,
    });
    await service.create(7, { ...dto, is_default: false });
    expect(prisma.addresses.updateMany).not.toHaveBeenCalled();
    expect(prisma.addresses.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ is_default: false }),
    });
  });

  it('menolak pembuatan alamat setelah mencapai sepuluh alamat', async () => {
    prisma.addresses.findMany.mockResolvedValue(
      Array.from({ length: 10 }, (_, id) => ({
        id,
        street_address: 'x',
        postal_code: '1',
      })),
    );
    await expect(service.create(7, dto)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('menolak alamat yang sama pada kode pos yang sama', async () => {
    prisma.addresses.findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 1, street_address: 'Jl. Mawar No. 1', postal_code: '40111' },
      ]);
    await expect(
      service.create(7, {
        ...dto,
        street_address: 'Jl Mawar No 1',
        postal_code: '40111',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.addresses.create).not.toHaveBeenCalled();
  });

  it('menolak alamat yang terlalu mirip (>90%) dengan nomor dan kode pos sama', async () => {
    const existing = [
      {
        id: 1,
        street_address: 'Jalan Soekarno Hatta No. 123',
        postal_code: '40111',
      },
    ];
    prisma.addresses.findMany
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce(existing);
    await expect(
      service.create(7, {
        ...dto,
        street_address: 'Jalan Soekarno Hata No. 123',
        postal_code: '40111',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.addresses.create).not.toHaveBeenCalled();
  });

  it('mengizinkan alamat dengan nomor rumah berbeda', async () => {
    prisma.addresses.findMany
      .mockResolvedValueOnce([
        { id: 1, street_address: 'Jl. Mawar No. 1', postal_code: '40111' },
      ])
      .mockResolvedValueOnce([
        { id: 1, street_address: 'Jl. Mawar No. 1', postal_code: '40111' },
      ]);
    prisma.addresses.create.mockResolvedValue({
      id: 2,
      ...dto,
      street_address: 'Jl. Mawar No. 2',
      user_id: 7,
    });
    await expect(
      service.create(7, {
        ...dto,
        street_address: 'Jl. Mawar No. 2',
        postal_code: '40111',
      }),
    ).resolves.toBeDefined();
  });

  it('mengizinkan alamat yang sama jika kode pos berbeda', async () => {
    prisma.addresses.findMany
      .mockResolvedValueOnce([
        { id: 1, street_address: 'Jl. Mawar No. 1', postal_code: '40111' },
      ])
      .mockResolvedValueOnce([
        { id: 1, street_address: 'Jl. Mawar No. 1', postal_code: '40111' },
      ]);
    prisma.addresses.create.mockResolvedValue({ id: 2, ...dto, user_id: 7 });
    await expect(
      service.create(7, { ...dto, postal_code: '40211' }),
    ).resolves.toBeDefined();
  });

  it('mengembalikan alamat berdasarkan alamat utama lalu id', async () => {
    const addresses = [
      { id: 2, is_default: false },
      { id: 1, is_default: true },
    ];
    prisma.addresses.findMany.mockResolvedValue(addresses);
    await expect(service.getAll(7)).resolves.toEqual(addresses);
    expect(prisma.addresses.findMany).toHaveBeenCalledWith({
      where: { user_id: 7, deleted_at: null },
      orderBy: [{ is_default: 'desc' }, { id: 'asc' }],
    });
  });

  it('mengembalikan error saat memperbarui alamat yang tidak ditemukan', async () => {
    prisma.addresses.findFirst.mockResolvedValue(null);
    await expect(service.update(99, 7, { label: 'Kantor' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('menolak pembaruan alamat jika menjadi duplikat dengan alamat lain', async () => {
    prisma.addresses.findFirst.mockResolvedValue({
      id: 2,
      user_id: 7,
      street_address: 'Jl. Melati No. 5',
      postal_code: '40111',
    });
    prisma.addresses.findMany.mockResolvedValue([
      { id: 1, street_address: 'Jl. Mawar No. 1', postal_code: '40111' },
      { id: 2, street_address: 'Jl. Melati No. 5', postal_code: '40111' },
    ]);
    await expect(
      service.update(2, 7, { street_address: 'Jl Mawar No 1' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.addresses.update).not.toHaveBeenCalled();
  });

  it('mengizinkan pembaruan alamat sendiri tanpa dianggap duplikat dengan dirinya sendiri', async () => {
    prisma.addresses.findFirst.mockResolvedValue({
      id: 2,
      user_id: 7,
      street_address: 'Jl. Mawar No. 1',
      postal_code: '40111',
    });
    prisma.addresses.findMany.mockResolvedValue([
      { id: 2, street_address: 'Jl. Mawar No. 1', postal_code: '40111' },
    ]);
    prisma.addresses.update.mockResolvedValue({
      id: 2,
      street_address: 'Jl. Mawar No. 1',
      postal_code: '40111',
    });
    await expect(
      service.update(2, 7, { street_address: 'Jl. Mawar No. 1' }),
    ).resolves.toBeDefined();
    expect(prisma.addresses.updateMany).not.toHaveBeenCalled();
  });

  it('hanya memperbarui alamat milik pengguna', async () => {
    prisma.addresses.findFirst.mockResolvedValue({
      id: 2,
      user_id: 7,
      street_address: 'Jl. Lama',
      postal_code: '40111',
    });
    prisma.addresses.update.mockResolvedValue({ id: 2, label: 'Kantor' });
    await service.update(2, 7, { label: 'Kantor' });
    expect(prisma.addresses.update).toHaveBeenCalledWith({
      where: { id: 2 },
      data: { label: 'Kantor' },
    });
  });

  it('menjadikan alamat pilihan sebagai alamat utama dan mereset alamat lain', async () => {
    prisma.addresses.findFirst.mockResolvedValue({ id: 2, user_id: 7 });
    prisma.addresses.update.mockResolvedValue({ id: 2, is_default: true });
    await service.update(2, 7, { is_default: true });
    expect(prisma.addresses.updateMany).toHaveBeenCalledWith({
      where: { user_id: 7, deleted_at: null },
      data: { is_default: false },
    });
    expect(prisma.addresses.update).toHaveBeenCalledWith({
      where: { id: 2 },
      data: { is_default: true },
    });
  });

  it('mengubah alamat menjadi alamat utama melalui setDefault', async () => {
    prisma.addresses.findFirst.mockResolvedValue({ id: 2, user_id: 7 });
    prisma.addresses.update.mockResolvedValue({ id: 2, is_default: true });
    await service.setDefault(2, 7);
    expect(prisma.addresses.updateMany).toHaveBeenCalledTimes(1);
    expect(prisma.addresses.update).toHaveBeenCalledWith({
      where: { id: 2 },
      data: { is_default: true },
    });
  });

  it('mengembalikan error saat menjadikan alamat yang tidak ada sebagai alamat utama', async () => {
    prisma.addresses.findFirst.mockResolvedValue(null);
    await expect(service.setDefault(99, 7)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('mengembalikan error saat menghapus alamat yang tidak ada', async () => {
    prisma.addresses.findFirst.mockResolvedValue(null);
    await expect(service.remove(99, 7)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('menghapus alamat secara lunak dan menghapus status alamat utama', async () => {
    prisma.addresses.findFirst.mockResolvedValue({ id: 2, user_id: 7 });
    prisma.addresses.update.mockResolvedValue({
      id: 2,
      deleted_at: new Date(),
      is_default: false,
    });
    await service.remove(2, 7);
    expect(prisma.addresses.update).toHaveBeenCalledWith({
      where: { id: 2 },
      data: { deleted_at: expect.any(Date), is_default: false },
    });
  });
});
