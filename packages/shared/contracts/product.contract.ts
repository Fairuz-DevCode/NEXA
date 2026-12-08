export interface ProductVariantInput {
  id?: number;
  size: string;
  stock: number;
}

export interface CreateProductRequest {
  category_id: number;
  sku?: string;
  name: string;
  slug?: string;
  description?: string | null;
  price: number;
  img_url?: string;
  gender?: string;
  variants?: ProductVariantInput[];
}

export type UpdateProductRequest = Partial<CreateProductRequest>;

export type ProductSort = 'newest' | 'oldest' | 'price-asc' | 'price-desc';

export interface ProductQuery {
  limit?: number;
  offset?: number;
  filter?: string;
  category?: string;
  gender?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: ProductSort;
}

export interface ProductFeedQuery {
  limit?: number;
  cursor?: number;
  search?: string;
}
