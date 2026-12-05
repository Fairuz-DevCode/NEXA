import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import { compare, hash } from 'bcryptjs';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { PrismaService } from '../../core/prisma/prisma.service';
import { ChangeUserPasswordDto } from './dto/change-user-password.dto';
import { DeleteUserAccountDto } from './dto/delete-user-account.dto';
import { SubmitFeedbackDto } from './dto/submit-feedback.dto';
import { UpdateUserProfileDto } from './dto/update-user-profile.dto';

const profileSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  avatar_url: true,
  gender: true,
  birth_date: true,
  preferred_shoe_size: true,
  preferred_clothing_size: true,
  preferred_style: true,
  notification_prefs: true,
  loyalty_points: true,
  role: true,
  is_two_factor_enabled: true,
  created_at: true,
} satisfies Prisma.usersSelect;
type UploadedAvatar = { buffer: Buffer; mimetype: string; size: number };

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async getProfile(userId: number) {
    const user = await this.prisma.users.findFirst({
      where: { id: userId, deleted_at: null },
      select: { ...profileSelect, password: true },
    });
    if (!user) throw new NotFoundException('Pengguna tidak ditemukan');
    const { password, ...profile } = user;
    return { ...profile, has_password: Boolean(password) };
  }

  async updateProfile(userId: number, dto: UpdateUserProfileDto) {
    if (!Object.keys(dto).length)
      throw new BadRequestException('Setidaknya satu data harus diubah');
    const user = await this.prisma.users.findFirst({
      where: { id: userId, deleted_at: null },
      select: { id: true },
    });
    if (!user) throw new NotFoundException('Pengguna tidak ditemukan');
    return this.prisma.users.update({
      where: { id: userId },
      data: dto as Prisma.usersUpdateInput,
      select: profileSelect,
    });
  }

  async updateAvatar(userId: number, file: UploadedAvatar) {
    if (!file) throw new BadRequestException('File foto profil wajib dipilih');
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!allowed.includes(file.mimetype.toLowerCase()))
      throw new BadRequestException(
        'Hanya file JPEG, PNG, atau WebP yang diperbolehkan',
      );
    if (file.size > 5 * 1024 * 1024)
      throw new BadRequestException('Ukuran foto maksimal 5 MB');
    const directory =
      this.config.get<string>('upload.directory') ||
      path.join(process.cwd(), 'public');
    const outputDirectory = path.join(directory, 'img', 'avatars');
    await fs.mkdir(outputDirectory, { recursive: true });
    const filename = `avatar-${userId}-${Date.now()}.webp`;
    await sharp(file.buffer)
      .resize(400, 400, { fit: 'cover', position: 'center' })
      .webp({ quality: 85 })
      .toFile(path.join(outputDirectory, filename));
    return this.prisma.users.update({
      where: { id: userId },
      data: { avatar_url: `/uploads/avatars/${filename}` },
      select: profileSelect,
    });
  }

  async changePassword(userId: number, dto: ChangeUserPasswordDto) {
    const user = await this.prisma.users.findFirst({
      where: { id: userId, deleted_at: null },
      select: { password: true },
    });
    if (!user) throw new NotFoundException('Pengguna tidak ditemukan');
    if (!(await compare(dto.currentPassword, user.password)))
      throw new BadRequestException('Password lama salah');
    await this.prisma.users.update({
      where: { id: userId },
      data: { password: await hash(dto.newPassword, 12) },
    });
  }

  getSessions(userId: number) {
    return this.prisma.refresh_tokens.findMany({
      where: { user_id: userId, expires_at: { gt: new Date() } },
      select: { id: true, created_at: true, expires_at: true },
      orderBy: { created_at: 'desc' },
    });
  }
  async logoutAll(userId: number) {
    await this.prisma.refresh_tokens.deleteMany({ where: { user_id: userId } });
  }

  async getVouchers(userId: number) {
    const [user, orders, vouchers] = await Promise.all([
      this.prisma.users.findUnique({
        where: { id: userId },
        select: { loyalty_points: true },
      }),
      this.prisma.orders.findMany({
        where: {
          user_id: userId,
          status: { in: ['paid', 'shipped', 'completed'] },
        },
        select: { total_amount: true },
      }),
      this.prisma.vouchers.findMany({
        where: {
          is_active: true,
          OR: [{ target_user_id: null }, { target_user_id: userId }],
        },
        orderBy: { created_at: 'desc' },
      }),
    ]);
    const totalSpent = orders.reduce(
      (sum, order) => sum + order.total_amount,
      0,
    );
    const points = user?.loyalty_points ?? 0;
    return {
      loyaltyPoints: points,
      tier:
        points >= 2500
          ? 'Platinum VIP'
          : points >= 1000
            ? 'Gold Street'
            : 'Silver Member',
      totalSpent,
      availableVouchers: vouchers.map((voucher) => ({
        code: voucher.code,
        title: voucher.description || voucher.code,
        description: `${voucher.discount_type}: ${voucher.discount_label}`,
        discountType: voucher.discount_type,
        discountLabel: voucher.discount_label,
        discountValue: voucher.discount_value,
        maxDiscount: voucher.max_discount,
        minPurchase: voucher.min_purchase,
        quota: voucher.quota,
        validUntil: voucher.valid_until?.toISOString() ?? null,
        periodLabel: voucher.period_label,
        active: voucher.is_active,
        targetUserId: voucher.target_user_id,
        distributionType: voucher.distribution_type,
      })),
      usageHistory: [],
    };
  }

  async exportData(userId: number) {
    const [account, addresses, orders, wishlists] = await Promise.all([
      this.prisma.users.findFirst({
        where: { id: userId, deleted_at: null },
        select: profileSelect,
      }),
      this.prisma.addresses.findMany({
        where: { user_id: userId, deleted_at: null },
        orderBy: { id: 'asc' },
      }),
      this.prisma.orders.findMany({
        where: { user_id: userId },
        include: { order_items: true },
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.wishlists.findMany({
        where: { user_id: userId },
        include: {
          products: {
            select: { id: true, name: true, slug: true, price: true },
          },
        },
      }),
    ]);
    return {
      exported_at: new Date().toISOString(),
      account,
      addresses,
      orders,
      wishlists,
    };
  }

  async deleteAccount(userId: number, dto: DeleteUserAccountDto) {
    const user = await this.prisma.users.findFirst({
      where: { id: userId, deleted_at: null },
      select: { password: true },
    });
    if (!user) throw new NotFoundException('Pengguna tidak ditemukan');
    if (user.password) {
      if (
        !dto.currentPassword ||
        !(await compare(dto.currentPassword, user.password))
      )
        throw new BadRequestException(
          'Password salah, penghapusan akun dibatalkan',
        );
    } else if (dto.confirmText !== 'HAPUS AKUN')
      throw new BadRequestException(
        "Ketik 'HAPUS AKUN' untuk konfirmasi penghapusan akun",
      );
    await this.prisma.$transaction(async (tx) => {
      await tx.refresh_tokens.deleteMany({ where: { user_id: userId } });
      await tx.wishlists.deleteMany({ where: { user_id: userId } });
      await tx.addresses.updateMany({
        where: { user_id: userId, deleted_at: null },
        data: { deleted_at: new Date() },
      });
      await tx.users.update({
        where: { id: userId },
        data: {
          name: `Pengguna Dihapus #${userId}`,
          email: `deleted_${userId}_${Date.now()}@deleted.local`,
          phone: null,
          avatar_url: null,
          google_id: null,
          is_two_factor_enabled: false,
          two_factor_secret: null,
          notification_prefs: Prisma.JsonNull,
          deleted_at: new Date(),
        },
      });
    });
  }

  submitFeedback(userId: number, dto: SubmitFeedbackDto) {
    if (!dto.message.trim())
      throw new BadRequestException('Pesan masukan tidak boleh kosong');
    return this.prisma.feedbacks.create({
      data: {
        user_id: userId,
        category: dto.category || 'Umum',
        rating: dto.rating || 5,
        message: dto.message.trim(),
      },
    });
  }
}
