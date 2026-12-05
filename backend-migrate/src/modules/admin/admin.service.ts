import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async dashboard() {
    const [orders, products, categories, customers] = await Promise.all([
      this.prisma.orders.count(),
      this.prisma.products.count({ where: { deleted_at: null } }),
      this.prisma.categories.count({ where: { deleted_at: null } }),
      this.prisma.users.count({ where: { role: 'user', deleted_at: null } }),
    ]);
    return { totals: { orders, products, categories, customers } };
  }

  async vouchers(q: any) {
    const page = Number(q.page) || 1;
    const limit = Number(q.limit) || 10;
    const where: any = q.search
      ? { code: { contains: String(q.search), mode: 'insensitive' } }
      : {};
    const [vouchers, total] = await Promise.all([
      this.prisma.vouchers.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.vouchers.count({ where }),
    ]);
    return { vouchers, total, page, totalPages: Math.ceil(total / limit) || 1 };
  }

  createVoucher(data: any) {
    return this.prisma.vouchers.create({ data });
  }

  async updateVoucher(id: number, data: any) {
    const exists = await this.prisma.vouchers.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Voucher tidak ditemukan');
    return this.prisma.vouchers.update({ where: { id }, data });
  }

  async toggleVoucher(id: number) {
    const voucher = await this.prisma.vouchers.findUnique({ where: { id } });
    if (!voucher) throw new NotFoundException('Voucher tidak ditemukan');
    return this.prisma.vouchers.update({
      where: { id },
      data: { is_active: !voucher.is_active },
    });
  }

  async deleteVoucher(id: number) {
    await this.prisma.vouchers.delete({ where: { id } });
  }

  async customers(q: any) {
    const page = Number(q.page) || 1;
    const limit = Number(q.limit) || 10;
    const where: any = { role: 'user', deleted_at: null };
    if (q.search)
      where.OR = [
        { name: { contains: String(q.search), mode: 'insensitive' } },
        { email: { contains: String(q.search), mode: 'insensitive' } },
      ];
    const [customers, total] = await Promise.all([
      this.prisma.users.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          created_at: true,
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.users.count({ where }),
    ]);
    return {
      customers,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async feedbacks(q: any) {
    const page = Number(q.page) || 1;
    const limit = Number(q.limit) || 6;
    const where = q.category ? { category: String(q.category) } : {};
    const [feedbacks, total] = await Promise.all([
      this.prisma.feedbacks.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { users: { select: { name: true, email: true } } },
      }),
      this.prisma.feedbacks.count({ where }),
    ]);
    return {
      feedbacks,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      stats: {},
    };
  }

  getStoreAddress() {
    return this.prisma.store_settings.findFirst({ orderBy: { id: 'asc' } });
  }

  async updateStoreAddress(data: any) {
    const current = await this.getStoreAddress();
    return current
      ? this.prisma.store_settings.update({ where: { id: current.id }, data })
      : this.prisma.store_settings.create({ data });
  }

  createStoreBranch(data: any) {
    return this.prisma.store_settings.create({ data });
  }

  updateStoreBranch(id: number, data: any) {
    return this.prisma.store_settings.update({ where: { id }, data });
  }

  async setPrimaryStoreBranch(id: number) {
    await this.prisma.store_settings.updateMany({
      data: { is_primary: false },
    });
    return this.prisma.store_settings.update({
      where: { id },
      data: { is_primary: true },
    });
  }

  async toggleStoreBranchActive(id: number) {
    const branch = await this.prisma.store_settings.findUnique({
      where: { id },
    });
    if (!branch) throw new NotFoundException('Cabang tidak ditemukan');
    return this.prisma.store_settings.update({
      where: { id },
      data: { is_active: !branch.is_active },
    });
  }

  deleteStoreBranch(id: number) {
    return this.prisma.store_settings.delete({ where: { id } });
  }
}
