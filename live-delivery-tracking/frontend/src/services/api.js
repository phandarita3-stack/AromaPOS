const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

function buildUrl(path) {
  return `${API_BASE}${path}`;
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const res = await fetch(buildUrl(path), {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  login(email, password) {
    return request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  },

  getMe(token) {
    return request('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
  },

  // Customer tracking
  getTrackOrder(orderId, token) {
    return request(`/api/track/${encodeURIComponent(orderId)}?token=${encodeURIComponent(token)}`);
  },

  getTrackRoute(orderId, token, fromLat, fromLng) {
    const params = new URLSearchParams({ token });
    if (typeof fromLat === 'number' && typeof fromLng === 'number') {
      params.set('fromLat', String(fromLat));
      params.set('fromLng', String(fromLng));
    }
    return request(`/api/track/${encodeURIComponent(orderId)}/route?${params.toString()}`);
  },

  // Driver endpoints
  getDriverOrders(token) {
    return request('/api/driver/orders', {
      headers: { Authorization: `Bearer ${token}` }
    });
  },

  sendDriverLocation(token, payload) {
    return request('/api/driver/location', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload)
    });
  },

  updateDriverOrderStatus(token, orderId, status) {
    return request(`/api/driver/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status })
    });
  },

  // Admin endpoints
  getAdminOverview(token) {
    return request('/api/admin/overview', {
      headers: { Authorization: `Bearer ${token}` }
    });
  },

  assignOrderDriver(token, orderId, driverId) {
    return request(`/api/admin/orders/${encodeURIComponent(orderId)}/assign`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ driverId })
    });
  },

  updateAdminOrderStatus(token, orderId, status) {
    return request(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status })
    });
  },

  createAdminOrder(token, payload) {
    return request('/api/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload)
    });
  }
};
