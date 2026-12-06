import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, store_settings } from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { PrismaService } from '../../core/prisma/prisma.service'; // Sesuaikan path PrismaService kamu
import { CreateVoucherDto } from './dto/create-voucher.dto';
import { DashboardQueryDto } from './dto/dashboard-query.dto';
import { FeedbackQueryDto, PaginationQueryDto } from './dto/pagination-query.dto';
import { UpdateVoucherDto } from './dto/update-voucher.dto';
import { UpsertStoreAddressDto } from './dto/upsert-store-address.dto';
import { VoucherResponseDto } from './dto/voucher-response.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  // ==================== DASHBOARD ====================

  async getDashboardOverview(query: DashboardQueryDto) {
    const salesRange = query.salesRange ?? 'weekly';
    const categoryRange = query.categoryRange ?? 'monthly';
    const topRange = query.topRange ?? 'weekly';

    const orderWhere: Prisma.ordersWhereInput = {
      ...(query.orderStatus &&
        query.orderStatus !== 'all' && {
          status: query.orderStatus as any,
        }),
      ...(query.search && {
        OR: [
          { order_number: { contains: query.search, mode: 'insensitive' } },
          {
            shipping_recipient_name: {
              contains: query.search,
              mode: 'insensitive',
            },
          },
        ],
      }),
    };

    const [totalRevenueAgg, totalOrders, totalCustomers, recentOrders] =
      await Promise.all([
        this.prisma.orders.aggregate({
          _sum: { total_amount: true },
          where: { status: { not: 'cancel' } },
        }),
        this.prisma.orders.count({ where: { status: { not: 'cancel' } } }),
        this.prisma.users.count({
          where: { role: 'user', deleted_at: null },
        }),
        this.prisma.orders.findMany({
          where: orderWhere,
          orderBy: { created_at: 'desc' },
          take: 10,
          include: { order_items: true },
        }),
      ]);

    return {
      summary: {
        totalRevenue: totalRevenueAgg._sum.total_amount ?? 0,
        totalOrders,
        totalCustomers,
      },
      filters: { salesRange, categoryRange, topRange },
      recentOrders,
    };
  }

  // ==================== VOUCHERS ====================

  async getVouchers(query?: PaginationQueryDto) {
    const page = query?.page ?? 1;
    const limit = query?.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.vouchersWhereInput = query?.search
      ? {
          OR: [
            { code: { contains: query.search, mode: 'insensitive' } },
            { description: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {};

    const [rows, total] = await Promise.all([
      this.prisma.vouchers.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: {
          _count: {
            select: { user_vouchers: { where: { is_used: true } } },
          },
        },
      }),
      this.prisma.vouchers.count({ where }),
    ]);

    const mapped = rows.map(({ _count, ...v }) => ({
      ...v,
      used_count: _count.user_vouchers,
    }));

    return {
      vouchers: plainToInstance(VoucherResponseDto, mapped, {
        excludeExtraneousValues: true,
      }),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async createVoucher(dto: CreateVoucherDto) {
    try {
      const created = await this.prisma.vouchers.create({
        data: this.buildVoucherCreateInput(dto),
      });

      return plainToInstance(
        VoucherResponseDto,
        { ...created, used_count: 0 },
        { excludeExtraneousValues: true },
      );
    } catch (err: any) {
      this.handleDuplicateVoucherError(err, dto.code);
    }
  }

  async updateVoucher(voucherId: number, dto: UpdateVoucherDto) {
    try {
      const updated = await this.prisma.vouchers.update({
        where: { id: voucherId },
        data: this.buildVoucherUpdateInput(dto),
        include: {
          _count: {
            select: { user_vouchers: { where: { is_used: true } } },
          },
        },
      });

      const { _count, ...voucherData } = updated;
      return plainToInstance(
        VoucherResponseDto,
        { ...voucherData, used_count: _count.user_vouchers },
        { excludeExtraneousValues: true },
      );
    } catch (err: any) {
      if (err?.code === 'P2025') {
        throw new NotFoundException('Voucher tidak ditemukan');
      }
      this.handleDuplicateVoucherError(err, dto.code);
    }
  }

  async toggleVoucherStatus(voucherId: number) {
    const existing = await this.prisma.vouchers.findUnique({
      where: { id: voucherId },
    });
    if (!existing) throw new NotFoundException('Voucher tidak ditemukan');

    const updated = await this.prisma.vouchers.update({
      where: { id: voucherId },
      data: { is_active: !existing.is_active },
      include: {
        _count: {
          select: { user_vouchers: { where: { is_used: true } } },
        },
      },
    });

    const { _count, ...voucherData } = updated;
    return plainToInstance(
      VoucherResponseDto,
      { ...voucherData, used_count: _count.user_vouchers },
      { excludeExtraneousValues: true },
    );
  }

  async deleteVoucher(voucherId: number): Promise<boolean> {
    try {
      await this.prisma.vouchers.delete({ where: { id: voucherId } });
      return true;
    } catch (err: any) {
      if (err?.code === 'P2025') {
        throw new NotFoundException('Voucher tidak ditemukan');
      }
      throw err;
    }
  }

  // ==================== CUSTOMERS & FEEDBACKS ====================

  async getCustomers(query?: PaginationQueryDto) {
    const page = query?.page ?? 1;
    const limit = query?.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.usersWhereInput = {
      role: 'user',
      deleted_at: null,
      ...(query?.search && {
        OR: [
          { name: { contains: query.search, mode: 'insensitive' } },
          { email: { contains: query.search, mode: 'insensitive' } },
          { phone: { contains: query.search, mode: 'insensitive' } },
        ],
      }),
    };

    const [customers, total] = await Promise.all([
      this.prisma.users.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar_url: true,
          loyalty_points: true,
          created_at: true,
        },
      }),
      this.prisma.users.count({ where }),
    ]);

    return {
      customers,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getFeedbacks(query?: FeedbackQueryDto) {
    const page = query?.page ?? 1;
    const limit = query?.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.feedbacksWhereInput = {
      ...(query?.category &&
        query.category !== 'all' && { category: query.category }),
      ...(query?.search && {
        message: { contains: query.search, mode: 'insensitive' },
      }),
    };

    const [feedbacks, total] = await Promise.all([
      this.prisma.feedbacks.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: {
          users: { select: { id: true, name: true, email: true, avatar_url: true } },
        },
      }),
      this.prisma.feedbacks.count({ where }),
    ]);

    return {
      feedbacks,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ==================== STORE ADDRESSES (store_settings) ====================

  async getStoreAddress() {
    const addresses = await this.prisma.store_settings.findMany({
      orderBy: [{ is_primary: 'desc' }, { id: 'asc' }],
    });

    const activeConfigured = addresses.filter(
      (b) => b.is_active && b.street_address && b.postal_code && b.city,
    );
    const primaryAddress =
      activeConfigured.find((b) => b.is_primary) ||
      activeConfigured[0] ||
      addresses[0] ||
      null;

    return {
      is_configured: activeConfigured.length > 0,
      address: primaryAddress,
      addresses,
    };
  }

  async updateStoreAddress(dto: UpsertStoreAddressDto) {
    const primary = await this.prisma.store_settings.findFirst({
      orderBy: [{ is_primary: 'desc' }, { id: 'asc' }],
    });

    if (primary) {
      await this.prisma.store_settings.update({
        where: { id: primary.id },
        data: { ...dto, updated_at: new Date() },
      });
    } else {
      await this.prisma.store_settings.create({
        data: { ...dto, is_primary: true, is_active: true },
      });
    }

    return this.getStoreAddress();
  }

  async createStoreBranch(dto: UpsertStoreAddressDto) {
    return this.executeBranchMutation(async () => {
      const count = await this.prisma.store_settings.count();
      const shouldBePrimary = dto.is_primary || count === 0;

      if (shouldBePrimary) {
        await this.prisma.store_settings.updateMany({
          data: { is_primary: false },
        });
      }

      return this.prisma.store_settings.create({
        data: {
          ...dto,
          is_primary: shouldBePrimary,
          is_active: dto.is_active ?? true,
        },
      });
    });
  }

  async updateStoreBranch(id: number, dto: UpsertStoreAddressDto) {
    return this.executeBranchMutation(async () => {
      if (dto.is_primary) {
        await this.prisma.store_settings.updateMany({
          where: { id: { not: id } },
          data: { is_primary: false },
        });
      }

      return this.prisma.store_settings.update({
        where: { id },
        data: { ...dto, updated_at: new Date() },
      });
    });
  }

  async setPrimaryStoreBranch(id: number) {
    return this.executeBranchMutation(async () => {
      const [, updated] = await this.prisma.$transaction([
        this.prisma.store_settings.updateMany({
          data: { is_primary: false },
        }),
        this.prisma.store_settings.update({
          where: { id },
          data: { is_primary: true, is_active: true, updated_at: new Date() },
        }),
      ]);
      return updated;
    });
  }

  async toggleStoreBranchActive(id: number) {
    return this.executeBranchMutation(async () => {
      const existing = await this.prisma.store_settings.findUnique({
        where: { id },
      });
      if (!existing) return null;

      return this.prisma.store_settings.update({
        where: { id },
        data: { is_active: !existing.is_active, updated_at: new Date() },
      });
    });
  }

  async deleteStoreBranch(id: number) {
    try {
      await this.prisma.store_settings.delete({ where: { id } });
      return this.getStoreAddress();
    } catch (err: any) {
      if (err?.code === 'P2025') {
        throw new NotFoundException('Cabang toko tidak ditemukan');
      }
      throw err;
    }
  }

  // ==================== PRIVATE HELPERS ====================

  private buildVoucherCreateInput(
    dto: CreateVoucherDto,
  ): Prisma.vouchersCreateInput {
    const discountLabel = dto.discount || '15%';
    const discountValue = parseInt(discountLabel.replace(/[^\d]/g, ''), 10) || 0;
    const targetUserId = dto.target_user_id ?? null;

    return {
      code: dto.code,
      description: dto.desc || 'Promo Diskon Spesial',
      discount_type: dto.type || 'Persentase (%)',
      discount_label: discountLabel,
      discount_value: discountValue,
      min_purchase: dto.min_purchase ?? 0,
      quota: dto.quota ?? null,
      period_label: dto.period || 'Always On',
      is_active: true,
      distribution_type:
        dto.distribution_type || (targetUserId ? 'manual_user' : 'all_users'),
      target_user_id: targetUserId,
      ...(targetUserId && {
        user_vouchers: {
          create: {
            user_id: targetUserId,
            is_used: false,
          },
        },
      }),
    };
  }

  private buildVoucherUpdateInput(
    dto: UpdateVoucherDto,
  ): Prisma.vouchersUpdateInput {
    const discountValue =
      dto.discount !== undefined
        ? parseInt(dto.discount.replace(/[^\d]/g, ''), 10) || 0
        : undefined;

    return {
      ...(dto.code !== undefined && { code: dto.code }),
      ...(dto.desc !== undefined && { description: dto.desc }),
      ...(dto.type !== undefined && { discount_type: dto.type }),
      ...(dto.discount !== undefined && {
        discount_label: dto.discount,
        discount_value: discountValue,
      }),
      ...(dto.min_purchase !== undefined && { min_purchase: dto.min_purchase }),
      ...(dto.quota !== undefined && { quota: dto.quota }),
      ...(dto.period !== undefined && { period_label: dto.period }),
      ...(dto.distribution_type !== undefined && {
        distribution_type: dto.distribution_type,
      }),
      ...(dto.target_user_id !== undefined && {
        target_user_id: dto.target_user_id,
      }),
    };
  }

  private handleDuplicateVoucherError(err: any, code?: string): never {
    if (
      err?.code === 'P2002' ||
      err?.code === 'P2010' ||
      String(err?.message || '').includes('duplicate key')
    ) {
      throw new ConflictException(`Kode voucher '${code}' sudah ada`);
    }
    throw err;
  }

  private async executeBranchMutation(
    action: () => Promise<store_settings | null>,
  ) {
    try {
      const branch = await action();
      if (!branch) throw new NotFoundException('Cabang toko tidak ditemukan');
      const overview = await this.getStoreAddress();
      return { ...overview, branch };
    } catch (err: any) {
      if (err?.code === 'P2025') {
        throw new NotFoundException('Cabang toko tidak ditemukan');
      }
      throw err;
    }
  }
}