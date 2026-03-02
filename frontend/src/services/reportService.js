import apiClient from './apiClient';

// download report in specified format (xlsx or pdf)
export const exportReport = (format) => {
  return apiClient.get(`/reports/export?format=${format}`, {
    responseType: 'blob'
  });
};
