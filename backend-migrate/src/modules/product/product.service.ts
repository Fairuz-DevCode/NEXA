import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductService {
  constructor(private readonly prisma: PrismaService) {}
  private select = {
    id: true,
    category_id: true,
    sku: true,
    name: true,
    slug: true,
    description: true,
    price: true,
    img_url: true,
    gender: true,
    created_at: true,
    categories: { select: { id: true, name: true, slug: true } },
    product_variants: {
      where: { deleted_at: null },
      select: { id: true, size: true, stock: true },
    },
  };
  private map(product: any) {
    return { ...product, variants: product.product_variants ?? [] };
  }
  async create(dto: CreateProductDto) {
    const slug =
      dto.slug ??
      dto.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    return this.prisma.$transaction(async (tx: any) => {
      const product = await tx.products.create({
        data: {
          category_id: dto.category_id,
          sku: dto.sku ?? `SKU-${Date.now()}`,
          name: dto.name,
          slug,
          description: dto.description ?? null,
          price: dto.price,
          img_url: dto.img_url ?? '',
        },
        select: this.select,
      });
      for (const variant of dto.variants ?? [])
        await tx.product_variants.create({
          data: {
            product_id: product.id,
            size: variant.size,
            stock: variant.stock,
          },
        });
      return this.map(product);
    });
  }
  async list(query: any) {
    const limit = Math.min(Number(query.limit) || 10, 100);
    const page = Math.max(Number(query.page) || 1, 1);
    const where: any = { deleted_at: null };
    if (query.search)
      where.OR = [
        { name: { contains: String(query.search), mode: 'insensitive' } },
        {
          description: { contains: String(query.search), mode: 'insensitive' },
        },
      ];
    if (
      query.category &&
      query.category !== 'All Product' &&
      query.category !== 'Semua'
    )
      where.categories = {
        OR: [
          { slug: { contains: String(query.category), mode: 'insensitive' } },
          { name: { contains: String(query.category), mode: 'insensitive' } },
        ],
      };
    if (query.gender)
      where.gender =
        String(query.gender).toLowerCase() === 'men' ||
        String(query.gender).toLowerCase() === 'man'
          ? { in: ['men', 'unisex'] }
          : String(query.gender).toLowerCase();
    const orderBy: any =
      query.sort === 'price-asc'
        ? { price: 'asc' }
        : query.sort === 'price-desc'
          ? { price: 'desc' }
          : query.sort === 'newest'
            ? { created_at: 'desc' }
            : { id: 'asc' };
    const [rows, total] = await Promise.all([
      this.prisma.products.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        select: this.select,
      }),
      this.prisma.products.count({ where }),
    ]);
    return {
      products: rows.map((row: any) => this.map(row)),
      totalItems: total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }
  async findOne(identifier: string) {
    const numeric = /^\d+$/.test(identifier);
    const product = await this.prisma.products.findFirst({
      where: {
        ...(numeric ? { id: Number(identifier) } : { slug: identifier }),
        deleted_at: null,
      },
      include: {
        categories: { select: { id: true, name: true, slug: true } },
        product_variants: {
          where: { deleted_at: null },
          select: { id: true, size: true, stock: true },
        },
      },
    });
    if (!product) throw new NotFoundException('Produk tidak ditemukan');
    return this.map(product);
  }
  async update(id: number, dto: UpdateProductDto) {
    const { variants, ...data } = dto;
    const existing = await this.prisma.products.findFirst({
      where: { id, deleted_at: null },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Produk tidak ditemukan');
    return this.prisma.$transaction(async (tx: any) => {
      const product = await tx.products.update({
        where: { id },
        data,
        select: this.select,
      });
      for (const variant of variants ?? []) {
        if (variant.id)
          await tx.product_variants.update({
            where: { id: variant.id },
            data: { size: variant.size, stock: variant.stock },
          });
        else
          await tx.product_variants.create({
            data: { product_id: id, size: variant.size, stock: variant.stock },
          });
      }
      return this.map(product);
    });
  }
  async remove(id: number) {
    const existing = await this.prisma.products.findFirst({
      where: { id, deleted_at: null },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Produk tidak ditemukan');
    await this.prisma.$transaction([
      this.prisma.product_variants.updateMany({
        where: { product_id: id, deleted_at: null },
        data: { deleted_at: new Date() },
      }),
      this.prisma.products.update({
        where: { id },
        data: { deleted_at: new Date() },
      }),
    ]);
  }
}
