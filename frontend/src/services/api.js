import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Dashboard API
export const getDashboardStats = () => api.get('/api/admin/dashboard');

// Jobs API
export const getJobs = (params) => api.get('/api/jobs', { params });
export const getJobStats = () => api.get('/api/jobs/stats');
export const getJob = (id) => api.get(`/api/jobs/${id}`);
export const updateJob = (id, data) => api.put(`/api/jobs/${id}`, data);
export const deleteJob = (id) => api.delete(`/api/jobs/${id}`);
export const bulkDeleteJobs = (jobIds) => api.post('/api/jobs/bulk-delete', { jobIds });
export const triggerScraping = (keyword, location) =>
  api.post('/api/jobs/scrape', { keyword, location });
export const cleanOldJobs = (daysOld) => api.post('/api/jobs/clean', { daysOld });

// Users API
export const getUsers = (params) => api.get('/api/admin/users', { params });
export const getUser = (id) => api.get(`/api/admin/users/${id}`);
export const getUserByWhatsApp = (number) => api.get(`/api/admin/users/whatsapp/${number}`);
export const updateUser = (id, data) => api.put(`/api/admin/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/api/admin/users/${id}`);

export default api;
