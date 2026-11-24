export interface ProductVariantDTO {
  id?: number;
  size: string;
  stock: number;
}

export interface CreateProductDTO {
  category_id: number;
  sku?: string;
  name: string;
  slug?: string;
  description?: string;
  price: number;
  img_url?: string;
  variants?: ProductVariantDTO[];
}

export interface UpdateProductDTO {
  category_id?: number;
  sku?: string;
  name?: string;
  slug?: string;
  description?: string;
  price?: number;
  img_url?: string;
  variants?: ProductVariantDTO[];
}

export interface ProductResponse {
  id: number;
  category_id: number;
  sku: string | null;
  name: string;
  slug: string;
  description: string;
  price: number;
  img_url: string | null;
  gender?: string | null;
  created_at?: Date;
  categories?: {
    id: number;
    name: string;
    slug: string;
  };
  variants?: ProductVariantDTO[];
}

export interface ProductQueryFilters {
  limit?: number;
  offset?: number;
  page?: number;
  filter?: string;
  category?: string;
  gender?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: string;
}
