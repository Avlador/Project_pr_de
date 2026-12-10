import { getStoredUser } from './storage';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
).replace(/\/+$/, '');

async function request(endpoint, options = {}) {
  const { method = 'GET', body, requiresAuth = false } = options;
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (requiresAuth) {
    const user = getStoredUser();
    if (!user?.id) {
      throw new Error('Требуется авторизация. Войдите в систему.');
    }
    headers['x-user-id'] = String(user.id);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Нет соединения с сервером. Проверьте, запущен ли бэкенд.');
  }

  const rawText = await response.text();
  let data = null;

  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const serverMessage =
      data?.error || data?.message || `Ошибка сервера (HTTP ${response.status})`;
    throw new Error(serverMessage);
  }

  return data;
}

export function loginUser(login) {
  return request('/auth/login', {
    method: 'POST',
    body: { login: String(login).trim() },
  });
}

export function fetchCategories() {
  return request('/categories');
}

export function fetchProducts({ search = '', categoryId = '', sort = '' } = {}) {
  const params = new URLSearchParams();

  const trimmedSearch = String(search).trim();
  if (trimmedSearch) {
    params.set('search', trimmedSearch);
  }

  if (categoryId !== '' && categoryId !== null && categoryId !== undefined) {
    params.set('categoryId', String(categoryId));
  }

  if (sort) {
    params.set('sort', String(sort));
  }

  const queryString = params.toString();
  return request(queryString ? `/products?${queryString}` : '/products');
}

export function fetchProductById(id) {
  return request(`/products/${id}`);
}

export function fetchOrders() {
  return request('/orders', {
    requiresAuth: true,
  });
}

export function createOrder({ productId, quantity }) {
  return request('/orders', {
    method: 'POST',
    requiresAuth: true,
    body: {
      productId: Number(productId),
      quantity: Number(quantity),
    },
  });
}

export function updateOrderStatus(orderId, status) {
  return request(`/orders/${orderId}`, {
    method: 'PATCH',
    requiresAuth: true,
    body: { status },
  });
}

export function deleteOrder(orderId) {
  return request(`/orders/${orderId}`, {
    method: 'DELETE',
    requiresAuth: true,
  });
}