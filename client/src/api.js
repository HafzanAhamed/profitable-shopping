import axios from 'axios';

const getDefaultApiBase = () => {
  if (typeof window === 'undefined') return 'http://localhost:5000';
  const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  if (isLocal) {
    return `${window.location.protocol}//${window.location.hostname}:5000`;
  }
  // In production, assume API is served from the same origin to avoid mixed-content issues.
  return window.location.origin;
};

export const API_BASE = import.meta.env.VITE_API_BASE || getDefaultApiBase();

export const api = axios.create({
  baseURL: API_BASE,
});

const getAdminAuthHeaders = () => {
  try {
    const token = localStorage.getItem('ps_admin_token');
    if (!token) return {};
    return { Authorization: `Bearer ${token}` };
  } catch {
    return {};
  }
};

export const setAuthToken = (token, options = {}) => {
  const { persist = true } = options;
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    if (persist) {
      try {
        localStorage.setItem('ps_admin_token', token);
      } catch {
        /* ignore storage errors */
      }
    }
  } else {
    delete api.defaults.headers.common.Authorization;
    if (persist) {
      try {
        localStorage.removeItem('ps_admin_token');
      } catch {
        /* ignore storage errors */
      }
    }
  }
};

export const fetchProducts = () => api.get('/api/products').then((res) => res.data);

export const createProduct = (formData) =>
  api.post('/api/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data', ...getAdminAuthHeaders() },
  });

export const deleteProduct = (id) =>
  api.delete(`/api/products/${id}`, { headers: getAdminAuthHeaders() }).then((res) => res.data);

export const createOrder = (payload) => api.post('/api/orders', payload).then((res) => res.data);

export const getProductStream = () => new EventSource(`${API_BASE}/api/stream/products`);

export const uploadSlip = (orderId, file) => {
  const data = new FormData();
  data.append('slip', file);
  return api
    .post(`/api/orders/${orderId}/slip`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((res) => res.data);
};

export const fetchReviews = (productId, limit = 20) =>
  api
    .get('/api/reviews', { params: { productId, limit } })
    .then((res) => res.data);

export const createReview = (payload) => api.post('/api/reviews', payload).then((res) => res.data);

export const fetchOrders = () =>
  api.get('/api/orders', { headers: getAdminAuthHeaders() }).then((res) => res.data);

export const deleteOrder = (id) =>
  api.delete(`/api/orders/${id}`, { headers: getAdminAuthHeaders() }).then((res) => res.data);

export const adminLogin = ({ loginId, password }) =>
  api.post('/api/auth/login', { loginId, password }).then((res) => res.data);

export const registerCustomer = (payload) =>
  api.post('/api/auth/register', payload).then((res) => res.data);

export const loginCustomer = (payload) =>
  api.post('/api/auth/customer-login', payload).then((res) => res.data);

export const createPayHereCheckout = (orderId) =>
  api.post('/api/payhere/checkout', { orderId }).then((res) => res.data);

export const sendSupportMessage = (payload) =>
  api.post('/api/support', payload).then((res) => res.data);

export const fetchChatMessages = (sessionId) =>
  api.get(`/api/chat/messages/${sessionId}`).then((res) => res.data);

export const sendChatMessage = (payload) =>
  api.post('/api/chat/messages', payload).then((res) => res.data);

export const fetchChatSessions = () =>
  api.get('/api/chat/sessions', { headers: getAdminAuthHeaders() }).then((res) => res.data);

export const sendAdminChatMessage = (payload) =>
  api.post('/api/chat/admin/messages', payload, { headers: getAdminAuthHeaders() }).then((res) => res.data);

export const deleteChatSession = (sessionId) =>
  api.delete(`/api/chat/sessions/${sessionId}`, { headers: getAdminAuthHeaders() }).then((res) => res.data);

try {
  const savedToken = localStorage.getItem('ps_admin_token');
  if (savedToken) {
    setAuthToken(savedToken, { persist: false });
  }
} catch {
  /* ignore */
}
