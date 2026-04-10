const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function request(path, options = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Error desconocido' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // Servicios
  services: {
    list:    ()         => request('/services'),
    listAll: ()         => request('/services/all'),
    create:  (data)     => request('/services', { method: 'POST', body: JSON.stringify(data) }),
    update:  (id, data) => request(`/services/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete:  (id)       => request(`/services/${id}`, { method: 'DELETE' }),
  },

  // Disponibilidad
  availability: {
    get: (date, service_id) => request(`/availability?date=${date}&service_id=${service_id}`),
  },

  // Citas
  appointments: {
    create: (data) => request('/appointments', { method: 'POST', body: JSON.stringify(data) }),
    list: (view, date) => request(`/appointments?view=${view}&date=${date}`),
    updateStatus: (id, status, notes) =>
      request(`/appointments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, notes }) }),
    notifyClient: (id) => request(`/appointments/${id}/notify-client`, { method: 'POST' }),
    getByClient: (clientId) => request(`/appointments/client/${clientId}`),
  },

  // Bloqueos
  blocks: {
    list: (from, to) => request(`/blocks?from=${from || ''}&to=${to || ''}`),
    create: (data) => request('/blocks', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id) => request(`/blocks/${id}`, { method: 'DELETE' }),
  },

  // Auth
  auth: {
    login: (email, password) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    me: () => request('/auth/me'),
  },
};
