import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Parking APIs
export const parkingAPI = {
  getLocations: () => api.get('/parking/locations'),
  getLocationSlots: (id, params) => api.get(`/parking/locations/${id}/slots`, { params }),
  getAvailableSlots: (params) => api.get('/parking/available-slots', { params }),
  createLocation: (data) => api.post('/parking/locations', data),
  updateLocation: (id, data) => api.put(`/parking/locations/${id}`, data),
  deleteLocation: (id) => api.delete(`/parking/locations/${id}`),
  createSlot: (data) => api.post('/parking/slots', data),
  updateSlot: (id, data) => api.put(`/parking/slots/${id}`, data),
  deleteSlot: (id) => api.delete(`/parking/slots/${id}`),
};

// Booking APIs
export const bookingAPI = {
  createBooking: (data) => api.post('/bookings', data),
  getMyBookings: () => api.get('/bookings/my-bookings'),
  getBookingById: (id) => api.get(`/bookings/${id}`),
  cancelBooking: (id) => api.put(`/bookings/${id}/cancel`),
};

// Admin APIs
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getAllBookings: (params) => api.get('/admin/bookings', { params }),
  getAllUsers: () => api.get('/admin/users'),
  getRevenue: () => api.get('/admin/revenue'),
};

// Payment APIs
export const paymentAPI = {
  simulatePayment: (data) => api.post('/payments/simulate', data),
  getPayment: (bookingId) => api.get(`/payments/${bookingId}`),
};

export default api;
