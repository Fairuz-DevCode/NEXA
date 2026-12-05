import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCategoryDto) {
    let parentId = dto.parent_id ?? null;

    if (!parentId && dto.parent_slug) {
      const parent = await this.prisma.categories.findFirst({
        where: { slug: dto.parent_slug, deleted_at: null },
        select: { id: true },
      });
      parentId = parent?.id ?? null;
    }

    return this.prisma.categories.create({
      data: { name: dto.name, slug: dto.slug, parent_id: parentId },
      select: { id: true, name: true, slug: true, parent_id: true },
    });
  }

  getAll() {
    return this.prisma.categories.findMany({
      where: { deleted_at: null },
      orderBy: { id: 'asc' },
      select: { id: true, name: true, slug: true, parent_id: true },
    });
  }

  async remove(id: number) {
    const category = await this.prisma.categories.findFirst({
      where: { id, deleted_at: null },
      select: { id: true },
    });
    if (!category) throw new NotFoundException('Kategori tidak ditemukan');

    await this.prisma.categories.update({
      where: { id },
      data: { deleted_at: new Date() },
      select: { id: true },
    });
  }
}
