import apiClient from './apiClient';

export const getProducts = () => {
  return apiClient.get('/products');
};

export const getProductById = (id) => {
  return apiClient.get(`/products/${id}`);
};

export const createProduct = (productData) => {
  return apiClient.post('/products', productData);
};

export const updateProduct = (id, productData) => {
  return apiClient.put(`/products/${id}`, productData);
};

export const deleteProduct = (id) => {
  return apiClient.delete(`/products/${id}`);
};
