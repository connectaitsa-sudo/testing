import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
}

// Vendor API
export const vendorAPI = {
  register: (data: any) => api.post('/vendors/register', data),
  getProfile: () => api.get('/vendors/me'),
  updateProfile: (data: any) => api.put('/vendors/me', data),
  getDashboard: () => api.get('/vendors/dashboard'),
}

// Product API
export const productAPI = {
  getAll: (params?: any) => api.get('/products', { params }),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
}

// Order API
export const orderAPI = {
  getAll: () => api.get('/orders'),
  getById: (id: string) => api.get(`/orders/${id}`),
  create: (data: any) => api.post('/orders', data),
  updateStatus: (id: string, data: any) => api.put(`/orders/${id}/status`, data),
}

// Payment API
export const paymentAPI = {
  createIntent: (orderId: string) => api.post('/payments/create-intent', { orderId }),
  requestPayout: (amount: number) => api.post('/payments/vendor-payout', { amount }),
}

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getVendors: (params?: any) => api.get('/admin/vendors', { params }),
  verifyVendor: (id: string, data: any) => api.put(`/admin/vendors/${id}/verify`, data),
  updateCommission: (id: string, rate: number) => api.put(`/admin/vendors/${id}/commission`, { commissionRate: rate }),
  getTransactions: (params?: any) => api.get('/admin/transactions', { params }),
  approvePayout: (id: string) => api.post(`/admin/transactions/${id}/approve`),
}

// Category API
export const categoryAPI = {
  getAll: () => api.get('/categories'),
  create: (data: any) => api.post('/categories', data),
}

// Review API
export const reviewAPI = {
  create: (data: any) => api.post('/reviews', data),
}

export default api
