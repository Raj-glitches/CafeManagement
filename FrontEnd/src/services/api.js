const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper function for API calls
const fetchAPI = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const config = {
  ...options,
  headers: {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  },
  body:
    options.body && typeof options.body !== 'string'
      ? JSON.stringify(options.body)
      : options.body,
};

  const response = await fetch(`${API_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

// Auth API
export const authAPI = {
  signup: (userData) => fetchAPI('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  verifySignupOtp: (data) => fetchAPI('/auth/verify-signup-otp', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  sendLoginOtp: (data) => fetchAPI('/auth/login-otp', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  verifyLoginOtp: (data) => fetchAPI('/auth/verify-login-otp', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getMe: () => fetchAPI('/auth/me'),
  getUsers: () => fetchAPI('/auth/users'),
  deleteUser: (id) => fetchAPI(`/auth/users/${id}`, { method: 'DELETE' }),
  // Step 1: Login with email+password (sends OTP)
  login: (credentials) => fetchAPI('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  // Legacy admin register
  register: (userData) => fetchAPI('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
};

// Menu API
export const menuAPI = {
  getAll: (category) => fetchAPI(`/menu${category ? `?category=${category}` : ''}`),
  getById: (id) => fetchAPI(`/menu/${id}`),
  create: (item) => fetchAPI('/menu', {
    method: 'POST',
    body: JSON.stringify(item),
  }),
  update: (id, item) => fetchAPI(`/menu/${id}`, {
    method: 'PUT',
    body: JSON.stringify(item),
  }),
  delete: (id) => fetchAPI(`/menu/${id}`, { method: 'DELETE' }),
  getCategories: () => fetchAPI('/menu/categories'),
};

// Order API
export const orderAPI = {
  getAll: (status, date) => {
    const params = new URLSearchParams();
    if (status && status !== 'All') params.append('status', status);
    if (date) params.append('date', date);
    return fetchAPI(`/orders${params.toString() ? `?${params.toString()}` : ''}`);
  },
  getById: (id) => fetchAPI(`/orders/${id}`),
  create: (orderData) => fetchAPI('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  }),
  updateStatus: (id, statusData) => fetchAPI(`/orders/${id}`, {
    method: 'PUT',
    body: JSON.stringify(statusData),
  }),
  delete: (id) => fetchAPI(`/orders/${id}`, { method: 'DELETE' }),
  getStats: () => fetchAPI('/orders/stats'),
};

// Inventory API
export const inventoryAPI = {
  getAll: (category, lowStock) => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.append('category', category);
    if (lowStock) params.append('lowStock', 'true');
    return fetchAPI(`/inventory${params.toString() ? `?${params.toString()}` : ''}`);
  },
  getById: (id) => fetchAPI(`/inventory/${id}`),
  create: (item) => fetchAPI('/inventory', {
    method: 'POST',
    body: JSON.stringify(item),
  }),
  update: (id, item) => fetchAPI(`/inventory/${id}`, {
    method: 'PUT',
    body: JSON.stringify(item),
  }),
  delete: (id) => fetchAPI(`/inventory/${id}`, { method: 'DELETE' }),
  getLowStock: () => fetchAPI('/inventory/alerts/low-stock'),
  restock: (id, quantity) => fetchAPI(`/inventory/${id}/restock`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  }),
};

// Bill API
export const billAPI = {
  getAll: (date) => fetchAPI(`/bills${date ? `?date=${date}` : ''}`),
  getById: (id) => fetchAPI(`/bills/${id}`),
  getByOrderId: (orderId) => fetchAPI(`/bills/order/${orderId}`),
  generate: (billData) => fetchAPI('/bills', {
    method: 'POST',
    body: JSON.stringify(billData),
  }),
};

// Payment API
export const paymentAPI = {
  createPaymentIntent: (orderId, amount) =>
    fetchAPI('/payment-stripe/create-payment-intent', {
      method: 'POST',
      body: {
        orderId,
        amount,
        currency: 'inr'
      }
    }),

  confirmPayment: (orderId, paymentIntentId) =>
    fetchAPI('/payment-stripe/confirm', {
      method: 'POST',
      body: {
        orderId,
        paymentIntentId
      }
    }),

  getPaymentStatus: (orderId) =>
    fetchAPI(`/payment-stripe/status/${orderId}`),

  getPayment: (orderId) =>
    fetchAPI(`/payment-stripe/${orderId}`),

  retryPayment: (orderId) =>
    fetchAPI('/payment-stripe/create-payment-intent', {
      method: 'POST',
      body: {
        orderId
      }
    }),

  refundPayment: (paymentIntentId) =>
    fetchAPI('/payment-stripe/refund', {
      method: 'POST',
      body: {
        paymentIntentId
      }
    })
};

export default fetchAPI;
