import { Injectable, NotFoundException } from '@nestjs/common';
import { gender_type } from '@prisma/client';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { CreateProductDto, UpdateProductDto } from '../dto';

@Injectable()
export class ProductService {
  constructor(private readonly prisma: PrismaService) {}

  private buildSlug(name?: string, customSlug?: string): string {
    if (customSlug) return customSlug;
    if (name) {
      return name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }
    return `prod-${Date.now()}`;
  }

  async create(payload: CreateProductDto) {
    const { variants, ...productData } = payload;

    return this.prisma.$transaction(async (tx) => {
      const newProduct = await tx.products.create({
        data: {
          category_id: productData.category_id,
          sku: productData.sku || `SKU-${Date.now()}`,
          name: productData.name,
          slug: this.buildSlug(productData.name, productData.slug),
          description: productData.description ?? null,
          price: productData.price,
          img_url: productData.img_url || '',
          ...(productData.gender !== undefined && {
            gender: productData.gender as gender_type,
          }),
        },
      });

      const createdVariants =
        variants && variants.length > 0
          ? await Promise.all(
              variants.map((variant) =>
                tx.product_variants.create({
                  data: {
                    product_id: newProduct.id,
                    size: variant.size,
                    stock: variant.stock,
                  },
                }),
              ),
            )
          : [];

      return {
        ...newProduct,
        variants: createdVariants,
      };
    });
  }

  async findOne(productId: number) {
    const product = await this.prisma.products.findFirst({
      where: { id: productId, deleted_at: null },
      include: {
        product_variants: {
          where: { deleted_at: null },
          select: { id: true, size: true, stock: true },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return {
      ...product,
      variants: product.product_variants,
    };
  }

  async update(productId: number, payload: UpdateProductDto) {
    const { variants, ...productData } = payload;

    const existing = await this.prisma.products.findFirst({
      where: { id: productId, deleted_at: null },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('Product not found');
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedProduct = await tx.products.update({
        where: { id: productId },
        data: {
          ...(productData.category_id !== undefined && {
            category_id: productData.category_id,
          }),
          ...(productData.sku !== undefined && { sku: productData.sku }),
          ...(productData.img_url !== undefined && {
            img_url: productData.img_url,
          }),
          ...(productData.name !== undefined && { name: productData.name }),
          ...(productData.slug !== undefined && { slug: productData.slug }),
          ...(productData.description !== undefined && {
            description: productData.description,
          }),
          ...(productData.price !== undefined && { price: productData.price }),
          ...(productData.gender !== undefined && {
            gender: productData.gender as gender_type,
          }),
        },
      });

      const processedVariants =
        variants && variants.length > 0
          ? await Promise.all(
              variants.map((variant) => {
                if (variant.id) {
                  return tx.product_variants.update({
                    where: { id: variant.id },
                    data: {
                      size: variant.size,
                      stock: variant.stock,
                    },
                  });
                }

                return tx.product_variants.create({
                  data: {
                    product_id: productId,
                    size: variant.size,
                    stock: variant.stock,
                  },
                });
              }),
            )
          : [];

      return {
        ...updatedProduct,
        variants: processedVariants,
      };
    });
  }

  async remove(productId: number): Promise<boolean> {
    const existing = await this.prisma.products.findFirst({
      where: { id: productId, deleted_at: null },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('Product not found');
    }

    const now = new Date();

    await this.prisma.$transaction(async (tx) => {
      await tx.product_variants.updateMany({
        where: {
          product_id: productId,
          deleted_at: null,
        },
        data: {
          deleted_at: now,
        },
      });

      await tx.products.update({
        where: { id: productId },
        data: {
          deleted_at: now,
        },
      });
    });

    return true;
  }
}