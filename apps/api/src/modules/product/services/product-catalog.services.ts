import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { ProductFeedQueryDto, ProductQueryDto } from '../dto';

const PRODUCT_CATALOG_SELECT = {
  id: true,
  category_id: true,
  sku: true,
  name: true,
  slug: true,
  description: true,
  price: true,
  img_url: true,
  gender: true,
  categories: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  product_variants: {
    where: { deleted_at: null },
    select: { id: true, size: true, stock: true },
  },
  created_at: true,
} as const;

@Injectable()
export class ProductCatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ProductQueryDto) {
    const limit = query.limit ?? 10;
    const offset =
      query.offset ?? (query.page && query.page > 1 ? (query.page - 1) * limit : 0);
    const { filter, category, gender, minPrice, maxPrice, search, sort } =
      query;

    const whereClause: Prisma.productsWhereInput = { deleted_at: null };

    // 1. Filter New Arrivals: 7 hari terakhir
    if (filter === 'new-arrivals') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      whereClause.created_at = { gte: sevenDaysAgo };
    }

    // 2. Filter Kategori (slug atau ID)
    if (category && category !== 'All Product' && category !== 'Semua') {
      if (/^\d+$/.test(category)) {
        whereClause.category_id = Number(category);
      } else {
        const catSlug = category.toLowerCase().trim();
        whereClause.categories = {
          OR: [
            { slug: { contains: catSlug, mode: 'insensitive' } },
            { name: { contains: catSlug, mode: 'insensitive' } },
            {
              categories: {
                OR: [
                  { slug: { contains: catSlug, mode: 'insensitive' } },
                  { name: { contains: catSlug, mode: 'insensitive' } },
                ],
              },
            },
          ],
        };
      }
    }

    // 3. Filter Gender
    if (gender) {
      const g = gender.toLowerCase().trim();
      if (g === 'man' || g === 'men') {
        whereClause.gender = { in: ['men', 'unisex'] };
      } else if (g === 'woman' || g === 'women') {
        whereClause.gender = { in: ['women', 'unisex'] };
      } else if (g === 'children' || g === 'kids') {
        whereClause.gender = 'kids';
      } else if (['men', 'women', 'unisex', 'kids'].includes(g)) {
        whereClause.gender = g as Prisma.productsWhereInput['gender'];
      }
    }

    // 4. Filter Rentang Harga
    if (minPrice !== undefined || maxPrice !== undefined) {
      whereClause.price = {};
      if (minPrice !== undefined) {
        whereClause.price.gte = minPrice;
      }
      if (maxPrice !== undefined) {
        whereClause.price.lte = maxPrice;
      }
    }

    // 5. Search Text
    if (search && search.length > 0) {
      whereClause.AND = [
        {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        },
      ];
    }

    // 6. Sorting
    let orderBy: Prisma.productsOrderByWithRelationInput = { id: 'asc' };
    if (sort === 'newest' || filter === 'new-arrivals') {
      orderBy = { created_at: 'desc' };
    } else if (sort === 'oldest') {
      orderBy = { created_at: 'asc' };
    } else if (sort === 'price-asc') {
      orderBy = { price: 'asc' };
    } else if (sort === 'price-desc') {
      orderBy = { price: 'desc' };
    }

    const [products, totalItems] = await Promise.all([
      this.prisma.products.findMany({
        where: whereClause,
        orderBy,
        take: limit,
        skip: offset,
        select: PRODUCT_CATALOG_SELECT,
      }),
      this.prisma.products.count({ where: whereClause }),
    ]);

    return {
      products: products.map((p) => ({
        ...p,
        variants: p.product_variants,
      })),
      totalItems,
    };
  }

  async getFeed(query: ProductFeedQueryDto) {
    const limit = query.limit ?? 10;
    const { cursor, search } = query;

    if (search && search.length > 0) {
      return this.searchFuzzy(search, limit, cursor);
    }

    return this.getByCursor(limit, cursor);
  }

  async resolveSlugPath(slugPathArray: string[]) {
    if (!slugPathArray || slugPathArray.length === 0) {
      throw new BadRequestException('Invalid category or product path');
    }

    const matchingCategories = await this.prisma.categories.findMany({
      where: {
        slug: { in: slugPathArray },
        deleted_at: null,
      },
    });
    const categoryBySlug = new Map(
      matchingCategories.map((c) => [c.slug, c]),
    );

    let currentParentId: number | null = null;
    const categoryHierarchy: typeof matchingCategories = [];
    let isCategoryHierarchyValid = true;

    for (const slug of slugPathArray) {
      const category = categoryBySlug.get(slug);
      if (category && category.parent_id === currentParentId) {
        categoryHierarchy.push(category);
        currentParentId = category.id;
      } else {
        isCategoryHierarchyValid = false;
        break;
      }
    }

    if (
      isCategoryHierarchyValid &&
      categoryHierarchy.length === slugPathArray.length
    ) {
      const targetCategory = categoryHierarchy[categoryHierarchy.length - 1];
      const [subcategories, products] = await Promise.all([
        this.prisma.categories.findMany({
          where: { parent_id: targetCategory.id, deleted_at: null },
          orderBy: { id: 'asc' },
        }),
        this.prisma.products.findMany({
          where: { category_id: targetCategory.id, deleted_at: null },
          orderBy: { id: 'asc' },
        }),
      ]);

      return {
        type: 'category',
        category: {
          ...targetCategory,
          hierarchy: categoryHierarchy,
        },
        subcategories,
        products,
        path: `/categories/${slugPathArray.join('/')}`,
      };
    }

    const lastSlug = slugPathArray[slugPathArray.length - 1];
    const product = await this.prisma.products.findFirst({
      where: { slug: lastSlug, deleted_at: null },
      include: {
        product_variants: {
          where: { deleted_at: null },
          select: { id: true, size: true, stock: true },
        },
      },
    });

    if (product) {
      const category = await this.prisma.categories.findFirst({
        where: { id: product.category_id, deleted_at: null },
      });

      const categoryBreadcrumbs: Array<{
        id: number;
        name: string;
        slug: string;
        parent_id: number | null;
      }> = [];

      if (category) {
        const hierarchyResult = await this.prisma.$queryRaw<
          Array<{
            id: number;
            name: string;
            slug: string;
            parent_id: number | null;
          }>
        >`
          WITH RECURSIVE category_tree AS (
            SELECT id, name, slug, parent_id FROM categories WHERE id = ${category.id}
            UNION ALL
            SELECT c.id, c.name, c.slug, c.parent_id
            FROM categories c
            INNER JOIN category_tree ct ON ct.parent_id = c.id
          )
          SELECT id, name, slug, parent_id FROM category_tree;
        `;
        categoryBreadcrumbs.push(...[...hierarchyResult].reverse());
      }

      return {
        type: 'product',
        product: {
          ...product,
          variants: product.product_variants,
          category: category
            ? {
                ...category,
                path: `/categories/${categoryBreadcrumbs.map((c) => c.slug).join('/')}`,
              }
            : null,
        },
        path: `/categories/${slugPathArray.join('/')}`,
      };
    }

    throw new NotFoundException('Category or product not found');
  }

  private async getByCursor(limit: number, cursor?: number, search?: string) {
    const whereClause: Prisma.productsWhereInput = { deleted_at: null };

    if (cursor) {
      whereClause.id = { gt: cursor };
    }

    if (search && search.length > 0) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const rows = await this.prisma.products.findMany({
      where: whereClause,
      orderBy: { id: 'asc' },
      take: limit + 1,
      select: PRODUCT_CATALOG_SELECT,
    });

    let nextCursor: number | null = null;
    if (rows.length > limit) {
      rows.pop();
      nextCursor = rows[rows.length - 1].id;
    }

    return {
      products: rows.map((r) => ({
        ...r,
        variants: r.product_variants,
      })),
      nextCursor,
    };
  }

  private async searchFuzzy(query: string, limit: number, cursor?: number) {
    const exactMatches = await this.getByCursor(limit, cursor, query);
    if (exactMatches.products.length > 0) {
      return exactMatches;
    }

    const cursorFilter = cursor ?? 0;
    const fuzzyRows = await this.prisma.$queryRaw<Array<Record<string, any>>>`
      SELECT
        p.id,
        p.category_id,
        p.name,
        p.slug,
        p.price,
        p.img_url,
        p.created_at,
        word_similarity(${query}, p.name) AS score
      FROM products p
      WHERE p.deleted_at IS NULL
        AND (${query} <% p.name OR word_similarity(${query}, p.name) > 0.3)
        AND p.id > ${cursorFilter}
      ORDER BY score DESC, p.id ASC
      LIMIT ${limit + 1}
    `;

    let nextCursor: number | null = null;
    if (fuzzyRows.length > limit) {
      fuzzyRows.pop();
      nextCursor = fuzzyRows[fuzzyRows.length - 1].id;
    }

    return {
      products: fuzzyRows,
      nextCursor,
    };
  }
}