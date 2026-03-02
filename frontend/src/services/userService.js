import apiClient from './apiClient';

export const registerUser = (userData) => {
  return apiClient.post('/users/register', userData);
};

export const loginUser = (credentials) => {
  return apiClient.post('/users/login', credentials);
};

export const getUserProfile = () => {
  return apiClient.get('/users/profile');
};
