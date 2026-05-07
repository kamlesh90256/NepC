// API Client
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Add auth token if available
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Clear token on 401
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `HTTP ${response.status}`);
  }

  return data;
}

// Auth endpoints
export const auth = {
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  otp: {
    request: (phone) => request('/auth/otp/request', { method: 'POST', body: JSON.stringify({ phone }) }),
    verify: (phone, otp) => request('/auth/otp/verify', { method: 'POST', body: JSON.stringify({ phone, otp }) }),
  },
};

// Products
export const products = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/products?${qs}`);
  },
  get: (id) => request(`/products/${id}`),
  create: (payload) => request('/products', { method: 'POST', body: JSON.stringify(payload) }),
};

// Cart
export const cart = {
  get: () => request('/cart'),
  add: (product_id, quantity) => 
    request('/cart/add', { method: 'POST', body: JSON.stringify({ product_id, quantity }) }),
  removeItem: (itemId) => request(`/cart/item/${itemId}`, { method: 'DELETE' }),
  checkout: (payment_method) => 
    request('/cart/checkout', { method: 'POST', body: JSON.stringify({ payment_method }) }),
};

// Orders
export const orders = {
  list: () => request('/orders'),
  get: (id) => request(`/orders/${id}`),
};

// Payments
export const payments = {
  initiate: (order_id, provider) =>
    request('/payments/initiate', { method: 'POST', body: JSON.stringify({ order_id, provider }) }),
  status: (order_id) => request(`/payments/status/${order_id}`),
};

// Tracking
export const tracking = {
  get: (order_id) => request(`/tracking/${order_id}`),
};

// Search
export const search = {
  products: (q, params = {}) => 
    request(`/search/products?q=${encodeURIComponent(q)}&${new URLSearchParams(params).toString()}`),
  related: (product_id, limit = 5) => request(`/search/related/${product_id}?limit=${limit}`),
};

// AI
export const ai = {
  recommendations: (limit = 10) => request(`/ai/recommendations?limit=${limit}`),
  trending: (limit = 10) => request(`/ai/trending?limit=${limit}`),
  chat: (message, language = 'en') => 
    request('/ai/chat', { method: 'POST', body: JSON.stringify({ message, language }) }),
};

// Addresses
export const addresses = {
  regions: () => request('/addresses/regions'),
  list: () => request('/addresses'),
  create: (payload) => request('/addresses', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) => request(`/addresses/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  delete: (id) => request(`/addresses/${id}`, { method: 'DELETE' }),
};

// Sellers
export const sellers = {
  onboard: (shop_name) => 
    request('/sellers/onboard', { method: 'POST', body: JSON.stringify({ shop_name }) }),
  profile: () => request('/sellers/profile'),
  products: () => request('/sellers/products'),
  createProduct: (payload) => 
    request('/sellers/products', { method: 'POST', body: JSON.stringify(payload) }),
};

// Admin
export const admin = {
  users: () => request('/admin/users'),
  setRole: (user_id, role) => 
    request(`/admin/users/${user_id}/role`, { method: 'POST', body: JSON.stringify({ role }) }),
  sellers: () => request('/admin/sellers'),
  verifySeller: (seller_id, verified) => 
    request(`/admin/sellers/${seller_id}/verify`, { method: 'POST', body: JSON.stringify({ verified }) }),
  stats: () => request('/admin/stats'),
};

// Returns
export const returns = {
  list: () => request('/returns'),
  initiate: (order_id, reason) => 
    request('/returns', { method: 'POST', body: JSON.stringify({ order_id, reason }) }),
  approve: (id) => request(`/returns/${id}/approve`, { method: 'POST' }),
  reject: (id) => request(`/returns/${id}/reject`, { method: 'POST' }),
};

// Notifications
export const notifications = {
  getReferral: () => request('/notifications/referral'),
  applyReferral: (code) => 
    request('/notifications/referral/apply', { method: 'POST', body: JSON.stringify({ referral_code: code }) }),
};
