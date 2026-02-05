import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (name, email, password, confirmPassword) =>
    api.post('/auth/register', { name, email, password, confirmPassword }),
  login: (email, password) => api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
};

export const transactionAPI = {
  getAll: (params) => api.get('/transactions', { params }),
  getDashboard: (period) => api.get('/transactions/dashboard/summary', { params: { period } }),
  create: (data) => api.post('/transactions', data),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  delete: (id) => api.delete(`/transactions/${id}`),
};

export const analyticsAPI = {
  categoryWise: () => api.get('/analytics/category-summary'),
  divisionWise: () => api.get('/analytics/division-summary'),
  monthlyBreakdown: () => api.get('/analytics/monthly-breakdown'),
};

export const accountAPI = {
  getAll: () => api.get('/accounts'),
  create: (data) => api.post('/accounts', data),
  transfer: (data) => api.post('/accounts/transfer', data),
};

export const dashboardAPI = {
  getSummary: (period) => api.get('/transactions/dashboard/summary', { params: { period } }),
};
