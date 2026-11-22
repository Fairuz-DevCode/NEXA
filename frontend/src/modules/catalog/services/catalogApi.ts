import API from "../../../shared/services/api";

export const getProducts = async (page = 1, limit = 10, filter?: string) => {
  const filterQuery = filter ? `&filter=${encodeURIComponent(filter)}` : '';
  const res = await API.get(`/products?page=${page}&limit=${limit}${filterQuery}`);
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
