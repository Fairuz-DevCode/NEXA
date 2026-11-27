import prisma from "../../config/prisma.js";
import {
  CreateProductDTO,
  ProductQueryFilters,
  ProductResponse,
  ProductVariantDTO,
  UpdateProductDTO,
} from "./product.types.js";

export class ProductModel {
  static async createProduct(
    tx: any,
    { category_id, sku, name, slug, description, price, img_url }: CreateProductDTO
  ): Promise<ProductResponse> {
    const db = tx || prisma;
    const generatedSlug =
      slug ||
      (name
        ? name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
        : `prod-${Date.now()}`);

    return (await db.products.create({
      data: {
        category_id,
        sku: sku || `SKU-${Date.now()}`,
        name,
        slug: generatedSlug,
        description: description ?? null,
        price,
        img_url: img_url || "",
      },
    })) as any;
  }

  static async createVariant(
    tx: any,
    productId: number,
    { size, stock }: ProductVariantDTO
  ): Promise<ProductVariantDTO> {
    const db = tx || prisma;
    return await db.product_variants.create({
      data: {
        product_id: Number(productId),
        size,
        stock,
      },
    });
  }

  static async getAllProducts(
    limitOrFilters: number | ProductQueryFilters = 10,
    offsetArg = 0,
    filterArg?: string
  ): Promise<{ products: ProductResponse[]; totalItems: number }> {
    const opts: ProductQueryFilters =
      typeof limitOrFilters === "object"
        ? limitOrFilters
        : { limit: limitOrFilters, offset: offsetArg, filter: filterArg };

    const limit = opts.limit !== undefined ? Number(opts.limit) : 10;
    const offset = opts.offset !== undefined ? Number(opts.offset) : 0;
    const filter = opts.filter;
    const category = opts.category;
    const gender = opts.gender;
    const minPrice = opts.minPrice;
    const maxPrice = opts.maxPrice;
    const search = opts.search;
    const sort = opts.sort;

    const whereClause: any = { deleted_at: null };

    // 1. Filter New Arrivals: Produk yang dibuat dalam 7 hari terakhir
    if (filter === "new-arrivals") {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      whereClause.created_at = { gte: sevenDaysAgo };
    }

    // 2. Filter Kategori (slug atau ID)
    if (category && category !== "All Product" && category !== "Semua") {
      if (/^\d+$/.test(category)) {
        whereClause.category_id = Number(category);
      } else {
        const catSlug = category.toLowerCase().trim();
        whereClause.categories = {
          OR: [
            { slug: { contains: catSlug, mode: "insensitive" } },
            { name: { contains: catSlug, mode: "insensitive" } },
          ],
        };
      }
    }

    // 3. Filter Gender (men, women, unisex, kids)
    if (gender) {
      const g = gender.toLowerCase().trim();
      if (g === "man" || g === "men") {
        whereClause.gender = { in: ["men", "unisex"] };
      } else if (g === "woman" || g === "women") {
        whereClause.gender = { in: ["women", "unisex"] };
      } else if (g === "children" || g === "kids") {
        whereClause.gender = "kids";
      } else if (["men", "women", "unisex", "kids"].includes(g)) {
        whereClause.gender = g;
      }
    }

    // 4. Filter Rentang Harga
    if (minPrice !== undefined || maxPrice !== undefined) {
      whereClause.price = {};
      if (minPrice !== undefined && !isNaN(Number(minPrice))) {
        whereClause.price.gte = Number(minPrice);
      }
      if (maxPrice !== undefined && !isNaN(Number(maxPrice))) {
        whereClause.price.lte = Number(maxPrice);
      }
    }

    // 5. Search Text (Name & Description)
    if (search && search.trim().length > 0) {
      const query = search.trim();
      whereClause.AND = whereClause.AND || [];
      whereClause.AND.push({
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
        ],
      });
    }

    // 6. Sorting / Ordering
    let orderBy: any = { id: "asc" };
    if (sort === "newest" || filter === "new-arrivals") {
      orderBy = { created_at: "desc" };
    } else if (sort === "oldest") {
      orderBy = { created_at: "asc" };
    } else if (sort === "price-asc") {
      orderBy = { price: "asc" };
    } else if (sort === "price-desc") {
      orderBy = { price: "desc" };
    }

    const [products, totalItems] = await Promise.all([
      prisma.products.findMany({
        where: whereClause,
        orderBy,
        take: limit,
        skip: offset,
        select: {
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
        },
      }),
      prisma.products.count({
        where: whereClause,
      }),
    ]);

    const formattedProducts = products.map((p: any) => ({
      ...p,
      variants: p.product_variants,
    }));

    return {
      products: formattedProducts as any,
      totalItems,
    };
  }

  /**
   * Keyset / Cursor-based Pagination:
   * Menggunakan kursor penanda `id` terakhir daripada OFFSET tradisional yang lambat pada data ratusan ribu baris.
   */
  static async getProductsByCursor(
    limit: number = 10,
    cursor?: number,
    search?: string
  ): Promise<{ products: ProductResponse[]; nextCursor: number | null }> {
    const whereClause: any = { deleted_at: null };

    if (cursor) {
      whereClause.id = { gt: cursor };
    }

    if (search && search.trim().length > 0) {
      whereClause.OR = [
        { name: { contains: search.trim(), mode: "insensitive" } },
        { description: { contains: search.trim(), mode: "insensitive" } },
      ];
    }

    const rows = await prisma.products.findMany({
      where: whereClause,
      orderBy: { id: "asc" },
      take: limit + 1,
      select: {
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
      },
    });

    let nextCursor: number | null = null;
    if (rows.length > limit) {
      rows.pop();
      nextCursor = rows[rows.length - 1].id;
    }

    const formattedRows = rows.map((r: any) => ({
      ...r,
      variants: r.product_variants,
    }));

    return {
      products: formattedRows as any,
      nextCursor,
    };
  }

  /**
   * Full-Text Search (FTS) dengan toleransi salah ketik (Typo-Tolerance):
   * 1. Coba pencarian berbasis GIN Trigram Index (ILIKE)
   * 2. Jika tidak ada hasil (karena typo), fallback ke Trigram word_similarity threshold
   */
  static async searchProductsFuzzy(
    query: string,
    limit: number = 10,
    cursor?: number
  ): Promise<{ products: ProductResponse[]; nextCursor: number | null }> {
    const cleanQuery = query.trim();

    // 1. Eksekusi pencarian exact / partial match via GIN Trigram Index
    const exactMatches = await this.getProductsByCursor(limit, cursor, cleanQuery);
    if (exactMatches.products.length > 0) {
      return exactMatches;
    }

    // 2. Fallback Typo-Tolerance: Hitung kemiripan trigram menggunakan word_similarity
    const cursorFilter = cursor ? Number(cursor) : 0;
    const fuzzyRows = await prisma.$queryRaw<any[]>`
      SELECT 
        p.id, 
        p.category_id, 
        p.name, 
        p.slug, 
        p.price, 
        p.img_url, 
        p.created_at,
        word_similarity(${cleanQuery}, p.name) AS score
      FROM products p
      WHERE p.deleted_at IS NULL
        AND (${cleanQuery} <% p.name OR word_similarity(${cleanQuery}, p.name) > 0.3)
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
      products: fuzzyRows as any,
      nextCursor,
    };
  }

  static async getProductById(id: number | string): Promise<ProductResponse | null> {
    const p = await prisma.products.findFirst({
      where: { id: Number(id), deleted_at: null },
      include: {
        product_variants: {
          where: { deleted_at: null },
          select: { id: true, size: true, stock: true },
        },
      },
    });

    if (!p) return null;

    return {
      ...p,
      variants: p.product_variants,
    } as any;
  }

  static async updateProduct(
    tx: any,
    id: number | string,
    { category_id, sku, img_url, name, slug, description, price }: UpdateProductDTO
  ): Promise<ProductResponse | null> {
    const db = tx || prisma;
    return (await db.products.update({
      where: { id: Number(id) },
      data: {
        ...(category_id !== undefined && { category_id }),
        ...(sku !== undefined && { sku }),
        ...(img_url !== undefined && { img_url }),
        ...(name !== undefined && { name }),
        ...(slug !== undefined && { slug }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price }),
      },
    })) as any;
  }

  static async updateProductVariant(
    tx: any,
    id: number | string,
    { size, stock }: ProductVariantDTO
  ): Promise<ProductVariantDTO | null> {
    const db = tx || prisma;
    return await db.product_variants.update({
      where: { id: Number(id) },
      data: {
        size,
        stock,
      },
    });
  }

  static async deleteProduct(tx: any, productId: number | string): Promise<any> {
    const db = tx || prisma;
    return await db.products.update({
      where: { id: Number(productId) },
      data: {
        deleted_at: new Date(),
      },
      select: { id: true },
    });
  }

  static async deleteVariants(tx: any, productId: number | string): Promise<void> {
    const db = tx || prisma;
    await db.product_variants.updateMany({
      where: {
        product_id: Number(productId),
        deleted_at: null,
      },
      data: {
        deleted_at: new Date(),
      },
    });
  }

  static async findCategories(slug: string, parentId: number | null = null): Promise<any> {
    return await prisma.categories.findFirst({
      where: {
        slug,
        parent_id: parentId,
        deleted_at: null,
      },
    });
  }

  static async getSubcategories(parentId: number): Promise<any[]> {
    return await prisma.categories.findMany({
      where: {
        parent_id: parentId,
        deleted_at: null,
      },
      orderBy: { id: "asc" },
    });
  }

  static async getProductsByCategoryId(categoryId: number): Promise<ProductResponse[]> {
    return (await prisma.products.findMany({
      where: {
        category_id: categoryId,
        deleted_at: null,
      },
      orderBy: { id: "asc" },
    })) as any;
  }

  static async getProductBySlug(slug: string): Promise<ProductResponse | null> {
    const p = await prisma.products.findFirst({
      where: { slug, deleted_at: null },
      include: {
        product_variants: {
          where: { deleted_at: null },
          select: { id: true, size: true, stock: true },
        },
      },
    });

    if (!p) return null;

    return {
      ...p,
      variants: p.product_variants,
    } as any;
  }

  static async getCategoriesById(id: number): Promise<any> {
    return await prisma.categories.findFirst({
      where: {
        id: Number(id),
        deleted_at: null,
      },
    });
  }
}
