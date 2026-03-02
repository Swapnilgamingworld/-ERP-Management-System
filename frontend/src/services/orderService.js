import apiClient from './apiClient';

export const getOrders = () => {
  return apiClient.get('/orders');
};

export const getOrderById = (id) => {
  return apiClient.get(`/orders/${id}`);
};

export const createOrder = (orderData) => {
  return apiClient.post('/orders', orderData);
};

export const updateOrder = (id, orderData) => {
  return apiClient.put(`/orders/${id}`, orderData);
};

export const deleteOrder = (id) => {
  return apiClient.delete(`/orders/${id}`);
};
