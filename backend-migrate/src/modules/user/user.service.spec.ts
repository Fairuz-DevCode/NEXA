import { BadRequestException, NotFoundException } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { UserService } from './user.service';

describe('UserService', () => {
  const prisma: any = {
    users: { findFirst: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    refresh_tokens: { findMany: jest.fn(), deleteMany: jest.fn() },
    orders: { findMany: jest.fn() },
    vouchers: { findMany: jest.fn() },
    addresses: { findMany: jest.fn(), updateMany: jest.fn() },
    wishlists: { findMany: jest.fn(), deleteMany: jest.fn() },
    feedbacks: { create: jest.fn() },
    $transaction: jest.fn((callback) => callback(prisma)),
  };
  const config: any = { get: jest.fn(() => 'public') };
  let service: UserService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new UserService(prisma, config);
  });

  it('mengambil profil tanpa membocorkan kata sandi', async () => {
    prisma.users.findFirst.mockResolvedValue({
      id: 8,
      email: 'user@example.com',
      password: 'rahasia',
      name: 'Pengguna',
    });
    await expect(service.getProfile(8)).resolves.toEqual(
      expect.objectContaining({ id: 8, has_password: true }),
    );
    expect(await service.getProfile(8)).not.toHaveProperty('password');
  });

  it('mengembalikan 404 jika profil tidak ditemukan', async () => {
    prisma.users.findFirst.mockResolvedValue(null);
    await expect(service.getProfile(8)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('menolak perubahan profil tanpa field', async () => {
    await expect(service.updateProfile(8, {})).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(prisma.users.update).not.toHaveBeenCalled();
  });

  it('memperbarui field profil yang dikirim saja', async () => {
    prisma.users.findFirst.mockResolvedValue({ id: 8 });
    prisma.users.update.mockResolvedValue({ id: 8, name: 'Nama Baru' });
    await service.updateProfile(8, { name: 'Nama Baru' });
    expect(prisma.users.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 8 },
        data: { name: 'Nama Baru' },
      }),
    );
  });

  it('menolak pergantian kata sandi jika kata sandi lama salah', async () => {
    prisma.users.findFirst.mockResolvedValue({
      password: '$2a$10$invalidhash',
    });
    await expect(
      service.changePassword(8, {
        currentPassword: 'salah',
        newPassword: 'KataSandiBaru123!',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('menghapus semua token refresh saat keluar dari semua sesi', async () => {
    await service.logoutAll(8);
    expect(prisma.refresh_tokens.deleteMany).toHaveBeenCalledWith({
      where: { user_id: 8 },
    });
  });

  it('menyertakan jumlah sesi aktif dan batas waktu token', async () => {
    const sessions = [{ id: 1, expires_at: new Date(Date.now() + 60_000) }];
    prisma.refresh_tokens.findMany.mockResolvedValue(sessions);
    await expect(service.getSessions(8)).resolves.toEqual(sessions);
    expect(prisma.refresh_tokens.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { user_id: 8, expires_at: { gt: expect.any(Date) } },
      }),
    );
  });

  it('menghitung poin, tingkat keanggotaan, dan total belanja', async () => {
    prisma.users.findUnique.mockResolvedValue({ loyalty_points: 1200 });
    prisma.orders.findMany.mockResolvedValue([
      { total_amount: 100000 },
      { total_amount: 50000 },
    ]);
    prisma.vouchers.findMany.mockResolvedValue([]);
    const result = await service.getVouchers(8);
    expect(result).toEqual(
      expect.objectContaining({
        loyaltyPoints: 1200,
        tier: 'Gold Street',
        totalSpent: 150000,
        availableVouchers: [],
        usageHistory: [],
      }),
    );
  });

  it('menghapus data secara lunak dalam transaksi setelah konfirmasi kata sandi', async () => {
    prisma.users.findFirst.mockResolvedValue({
      password: await hash('KataSandi123!', 4),
    });
    prisma.users.update.mockResolvedValue({ id: 8 });
    await service.deleteAccount(8, { currentPassword: 'KataSandi123!' });
    expect(prisma.$transaction).toHaveBeenCalled();
    expect(prisma.addresses.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { user_id: 8, deleted_at: null } }),
    );
    expect(prisma.users.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 8 },
        data: expect.objectContaining({ deleted_at: expect.any(Date) }),
      }),
    );
  });

  it('menolak penghapusan akun tanpa konfirmasi yang benar', async () => {
    prisma.users.findFirst.mockResolvedValue({ password: '' });
    await expect(
      service.deleteAccount(8, { confirmText: 'HAPUS' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('menolak masukan kosong dan menyimpan masukan yang valid', async () => {
    expect(() =>
      service.submitFeedback(8, {
        message: '   ',
        category: 'Umum',
        rating: 5,
      }),
    ).toThrow(BadRequestException);
    prisma.feedbacks.create.mockResolvedValue({ id: 2 });
    await service.submitFeedback(8, {
      message: 'Layanan baik',
      rating: 5,
      category: 'Layanan',
    });
    expect(prisma.feedbacks.create).toHaveBeenCalledWith({
      data: {
        user_id: 8,
        category: 'Layanan',
        rating: 5,
        message: 'Layanan baik',
      },
    });
  });
});
