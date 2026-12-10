import API from "@/lib/api";
import type { ProductQuery } from "@shared/contracts/product.contract";

export interface GetProductsParams extends Omit<ProductQuery, 'sort'> {
  page?: number;
  sort?: string;
}

export const getProducts = async (
  pageOrParams: number | GetProductsParams = 1,
  limitArg = 10,
  filterArg?: string
) => {
  let params: GetProductsParams;
  if (typeof pageOrParams === 'object') {
    params = pageOrParams;
  } else {
    params = { page: pageOrParams, limit: limitArg, filter: filterArg };
  }

  const query = new URLSearchParams();
  const limit = params.limit ?? 10;
  const offset =
    params.offset !== undefined
      ? params.offset
      : params.page && params.page > 1
        ? (params.page - 1) * limit
        : 0;
  query.set('limit', String(limit));
  query.set('offset', String(offset));
  if (params.filter) query.set('filter', params.filter);
  if (params.category && params.category !== 'All Product') query.set('category', params.category);
  if (params.gender) query.set('gender', params.gender);
  if (params.minPrice !== undefined) query.set('minPrice', String(params.minPrice));
  if (params.maxPrice !== undefined) query.set('maxPrice', String(params.maxPrice));
  if (params.search && params.search.trim()) query.set('search', params.search.trim());
  if (params.sort) query.set('sort', params.sort);

  const queryString = query.toString();
  const url = `/products${queryString ? `?${queryString}` : ''}`;
  const res = await API.get(url);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const getProductById = async (id: number | string) => {
  const res = await API.get(`/products/${id}`);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const getBySlugPath = async (slugPath: string) => {
  const cleanSlug = slugPath.replace(/^\/+/, '');
  const res = await API.get(`/products/slug/${cleanSlug}`);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const getTopProducts = async (limit = 5) => {
  const res = await API.get(`/products?limit=${limit}`);
  const data = res.data?.payload ?? res.data?.data ?? res.data;
  return data?.products || [];
};
