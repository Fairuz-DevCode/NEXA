import API from '../../../shared/services/api';
import { Product } from '../../../types';

export const adminCreateProduct = async (formData: FormData): Promise<Product> => {
  const res = await API.post('/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.payload;
};

export const adminUpdateProduct = async (id: number | string, formData: FormData): Promise<Product> => {
  const res = await API.patch(`/products/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.payload;
};

export const adminDeleteProduct = async (id: number | string): Promise<void> => {
  await API.delete(`/products/${id}`);
};
