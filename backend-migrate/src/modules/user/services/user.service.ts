import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { TokenService } from '../../auth/services/token.service';
import {
  ChangePasswordDto,
  DeleteAccountDto,
  UpdateProfileDto,
} from '../dto';

export const USER_PROFILE_SELECT = {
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
} as const;

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
  ) {}

  async getUserById(userId: number) {
    const user = await this.prisma.users.findFirst({
      where: { id: userId, deleted_at: null },
      select: {
        ...USER_PROFILE_SELECT,
        password: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password, ...rest } = user;
    return {
      ...rest,
      has_password: Boolean(password && password.length > 0),
    };
  }

  async updateProfile(userId: number, payload: UpdateProfileDto) {
    const existing = await this.prisma.users.findFirst({
      where: { id: userId, deleted_at: null },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.users.update({
      where: { id: userId },
      data: {
        ...(payload.name !== undefined && { name: payload.name }),
        ...(payload.phone !== undefined && { phone: payload.phone }),
        ...(payload.gender !== undefined && { gender: payload.gender }),
        ...(payload.birth_date !== undefined && {
          birth_date: payload.birth_date || null,
        }),
        ...(payload.preferred_shoe_size !== undefined && {
          preferred_shoe_size: payload.preferred_shoe_size,
        }),
        ...(payload.preferred_clothing_size !== undefined && {
          preferred_clothing_size: payload.preferred_clothing_size,
        }),
        ...(payload.preferred_style !== undefined && {
          preferred_style: payload.preferred_style,
        }),
        ...(payload.notification_prefs !== undefined && {
          notification_prefs:
            payload.notification_prefs === null
              ? Prisma.JsonNull
              : (payload.notification_prefs as Prisma.InputJsonValue),
        }),
      },
      select: USER_PROFILE_SELECT,
    });
  }

  async updateAvatar(userId: number, avatarUrl: string) {
    const existing = await this.prisma.users.findFirst({
      where: { id: userId, deleted_at: null },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.users.update({
      where: { id: userId },
      data: { avatar_url: avatarUrl },
      select: USER_PROFILE_SELECT,
    });
  }

  async changePassword(userId: number, payload: ChangePasswordDto): Promise<boolean> {
    const user = await this.prisma.users.findFirst({
      where: { id: userId, deleted_at: null },
      select: {
        id: true,
        password: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPasswordMatch = await bcrypt.compare(
      payload.currentPassword,
      user.password,
    );
    if (!isPasswordMatch) {
      throw new BadRequestException('password lama salah');
    }

    const hashedPassword = await bcrypt.hash(payload.newPassword, 10);

    await this.prisma.users.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return true;
  }

  async getActiveSessions(userId: number) {
    return this.prisma.refresh_tokens.findMany({
      where: {
        user_id: userId,
        expires_at: { gt: new Date() },
      },
      select: {
        id: true,
        created_at: true,
        expires_at: true,
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async logoutAllSessions(userId: number): Promise<boolean> {
    await this.tokenService.revokeAllUserTokens(userId);
    return true;
  }

  async exportUserData(userId: number) {
    const [user, addresses, orders, wishlists] = await Promise.all([
      this.prisma.users.findFirst({
        where: { id: userId, deleted_at: null },
        select: USER_PROFILE_SELECT,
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

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      exported_at: new Date().toISOString(),
      account: user,
      addresses,
      orders,
      wishlists,
    };
  }

  async deleteAccount(userId: number, payload: DeleteAccountDto): Promise<boolean> {
    const user = await this.prisma.users.findFirst({
      where: { id: userId, deleted_at: null },
      select: {
        id: true,
        password: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.password && user.password.length > 0) {
      if (!payload.currentPassword) {
        throw new BadRequestException(
          'Masukkan password saat ini untuk konfirmasi penghapusan akun',
        );
      }
      const isMatch = await bcrypt.compare(
        payload.currentPassword,
        user.password,
      );
      if (!isMatch) {
        throw new BadRequestException(
          'Password salah, penghapusan akun dibatalkan',
        );
      }
    } else if (payload.confirmText !== 'HAPUS AKUN') {
      throw new BadRequestException(
        "Ketik 'HAPUS AKUN' untuk konfirmasi penghapusan akun",
      );
    }

    await this.tokenService.revokeAllUserTokens(userId);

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
          name: `Deleted User #${userId}`,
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

    return true;
  }
}