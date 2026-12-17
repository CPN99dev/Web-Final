// src/services/api.js
/**
 * Tầng dịch vụ giao tiếp với Backend REST API.
 * Tự động gắn token (Authorization: Bearer ...) và chuẩn hoá lỗi trả về.
 */
export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const TOKEN_KEY = 'tb_token';
export const tokenStore = {
  get: () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t) => { try { localStorage.setItem(TOKEN_KEY, t); } catch { /* bỏ qua */ } },
  clear: () => { try { localStorage.removeItem(TOKEN_KEY); } catch { /* bỏ qua */ } }
};

// Lỗi API có thêm status và errors theo từng trường
export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors || {};
  }
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

async function request(endpoint, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
      body: options.body && !(options.body instanceof FormData) ? JSON.stringify(options.body) : options.body
    });
  } catch {
    throw new ApiError('Không kết nối được máy chủ. Hãy kiểm tra backend đã chạy chưa.', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized(data.message);
    throw new ApiError(data.message || `Lỗi HTTP ${res.status}`, res.status, data.errors);
  }
  return data;
}

const qs = (params = {}) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') q.append(k, v); });
  const s = q.toString();
  return s ? `?${s}` : '';
};

export const imageUrl = (url) => (!url ? null : /^https?:\/\//.test(url) ? url : `${API_BASE}${url}`);

export const api = {
  // === AUTH ===
  register: (data) => request('/api/auth/register', { method: 'POST', body: data }),
  login: (identifier, password) => request('/api/auth/login', { method: 'POST', body: { identifier, password } }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me'),

  // === HỒ SƠ ===
  updateProfile: (data) => request('/api/profile', { method: 'PUT', body: data }),
  changePassword: (data) => request('/api/profile/password', { method: 'PUT', body: data }),

  // === THỰC ĐƠN ===
  getCategories: () => request('/api/categories'),
  createCategory: (data) => request('/api/categories', { method: 'POST', body: data }),
  updateCategory: (id, data) => request(`/api/categories/${id}`, { method: 'PUT', body: data }),
  deleteCategory: (id) => request(`/api/categories/${id}`, { method: 'DELETE' }),

  getDishes: (params) => request(`/api/dishes${qs(params)}`),
  createDish: (data) => request('/api/dishes', { method: 'POST', body: data }),
  updateDish: (id, data) => request(`/api/dishes/${id}`, { method: 'PUT', body: data }),
  setDishStatus: (id, status) => request(`/api/dishes/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteDish: (id) => request(`/api/dishes/${id}`, { method: 'DELETE' }),
  uploadDishImage: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return request('/api/uploads/dish-image', { method: 'POST', body: fd });
  },

  // === KHU VỰC & BÀN ===
  getAreas: () => request('/api/areas'),
  createArea: (data) => request('/api/areas', { method: 'POST', body: data }),
  updateArea: (id, data) => request(`/api/areas/${id}`, { method: 'PUT', body: data }),
  deleteArea: (id) => request(`/api/areas/${id}`, { method: 'DELETE' }),

  getTables: (params) => request(`/api/tables${qs(params)}`),
  createTable: (data) => request('/api/tables', { method: 'POST', body: data }),
  updateTable: (id, data) => request(`/api/tables/${id}`, { method: 'PUT', body: data }),
  setTableStatus: (id, status) => request(`/api/tables/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteTable: (id) => request(`/api/tables/${id}`, { method: 'DELETE' }),

  // === KHUNG PHỤC VỤ ===
  getSlots: (params) => request(`/api/slots${qs(params)}`),
  createSlot: (data) => request('/api/slots', { method: 'POST', body: data }),
  bulkCreateSlots: (data) => request('/api/slots/bulk', { method: 'POST', body: data }),
  updateSlot: (id, data) => request(`/api/slots/${id}`, { method: 'PUT', body: data }),
  setSlotActive: (id, is_active) => request(`/api/slots/${id}/active`, { method: 'PATCH', body: { is_active } }),
  deleteSlot: (id) => request(`/api/slots/${id}`, { method: 'DELETE' }),

  // === ĐẶT BÀN ===
  findTables: (params) => request(`/api/availability${qs(params)}`),
  createReservation: (data) => request('/api/reservations', { method: 'POST', body: data }),
  getMyReservations: () => request('/api/reservations/my'),
  getReservation: (id) => request(`/api/reservations/${id}`),
  searchReservations: (params) => request(`/api/reservations${qs(params)}`),
  updateReservationItems: (id, items) => request(`/api/reservations/${id}/items`, { method: 'PUT', body: { items } }),
  cancelReservation: (id, reason) => request(`/api/reservations/${id}/cancel`, { method: 'PATCH', body: { reason } }),
  setReservationStatus: (id, status) => request(`/api/reservations/${id}/status`, { method: 'PATCH', body: { status } }),

  // === THỐNG KÊ ===
  getStatsOverview: (params) => request(`/api/stats/overview${qs(params)}`),
  getTopDishes: (params) => request(`/api/stats/top-dishes${qs(params)}`),

  // === TÀI KHOẢN (admin) ===
  getUsers: (params) => request(`/api/users${qs(params)}`),
  createUser: (data) => request('/api/users', { method: 'POST', body: data }),
  updateUser: (id, data) => request(`/api/users/${id}`, { method: 'PATCH', body: data })
};
