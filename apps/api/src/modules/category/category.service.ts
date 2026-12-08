import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CreateCategoryDto } from './dto';

const CATEGORY_SELECT = {
  id: true,
  name: true,
  slug: true,
  parent_id: true,
} as const;

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(payload: CreateCategoryDto) {
    const existingSlug = await this.prisma.categories.findFirst({
      where: { slug: payload.slug, deleted_at: null },
      select: { id: true },
    });

    if (existingSlug) {
      throw new ConflictException(`Slug "${payload.slug}" sudah digunakan`);
    }

    let resolvedParentId: number | null = payload.parent_id ?? null;

    if (resolvedParentId) {
      const parentExists = await this.prisma.categories.findFirst({
        where: { id: resolvedParentId, deleted_at: null },
        select: { id: true },
      });

      if (!parentExists) {
        throw new NotFoundException('Parent category not found');
      }
    } else if (payload.parent_slug) {
      const parentBySlug = await this.prisma.categories.findFirst({
        where: { slug: payload.parent_slug, deleted_at: null },
        select: { id: true },
      });

      if (parentBySlug) {
        resolvedParentId = parentBySlug.id;
      }
    }

    try {
      return await this.prisma.categories.create({
        data: {
          name: payload.name,
          slug: payload.slug,
          parent_id: resolvedParentId,
        },
        select: CATEGORY_SELECT,
      });
    } catch (err: any) {
      if (err.code === 'P2002') {
        throw new ConflictException(`Slug "${payload.slug}" sudah digunakan`);
      }
      throw new BadRequestException('Failed to create category');
    }
  }

  async findAll() {
    return this.prisma.categories.findMany({
      where: { deleted_at: null },
      orderBy: { id: 'asc' },
      select: CATEGORY_SELECT,
    });
  }

  async findOne(id: number) {
    const category = await this.prisma.categories.findFirst({
      where: { id, deleted_at: null },
      select: CATEGORY_SELECT,
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async remove(id: number): Promise<boolean> {
    const existing = await this.prisma.categories.findFirst({
      where: { id, deleted_at: null },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('Categories not found');
    }

    await this.prisma.categories.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });

    return true;
  }
}