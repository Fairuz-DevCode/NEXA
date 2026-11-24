import API from "../../../shared/services/api";

export interface GetProductsParams {
  page?: number;
  limit?: number;
  filter?: string;
  category?: string;
  gender?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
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
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));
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
  return res.data.payload;
};

export const getProductById = async (id: number | string) => {
  const res = await API.get(`/products/${id}`);
  return res.data.payload;
};

export const getBySlugPath = async (slugPath: string) => {
  const res = await API.get(`/products/${slugPath}`);
  return res.data.payload;
};

export const getTopProducts = async (limit = 5) => {
  const res = await API.get(`/products?limit=${limit}`);
  return res.data?.payload?.products || [];
};
