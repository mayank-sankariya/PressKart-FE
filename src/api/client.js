const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    let fields = {};
    try {
      const data = await res.json();
      if (data?.error) msg = data.error;
      if (data?.errors && typeof data.errors === 'object') fields = data.errors;
    } catch {
      msg = `Request failed (${res.status})`;
    }
    const err = new Error(msg);
    err.fields = fields;
    throw err;
  }
  return res.json();
}

export const api = {
  getState: (customerId, month) => {
    const params = new URLSearchParams();
    if (customerId) params.set('customerId', customerId);
    if (month) params.set('month', month);
    const qs = params.toString();
    return request(qs ? `/state?${qs}` : '/state');
  },
  updateShop: (shop) =>
    request('/state/shop', { method: 'PUT', body: JSON.stringify(shop) }),
  setCurrentCustomer: (customerId) =>
    request('/state/current-customer', { method: 'PUT', body: JSON.stringify({ customerId }) }),
  setCurrentMonth: (month) =>
    request('/state/current-month', { method: 'PUT', body: JSON.stringify({ month }) }),
  createCustomer: (payload) =>
    request('/customers', { method: 'POST', body: JSON.stringify(payload) }),
  updateCustomer: (id, payload) =>
    request(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCustomer: (id) =>
    request(`/customers/${id}`, { method: 'DELETE' }),
  saveDayEntry: (customerId, date, payload) =>
    request(`/entries/${customerId}/${date}`, { method: 'PUT', body: JSON.stringify(payload) }),
  clearDayEntry: (customerId, date) =>
    request(`/entries/${customerId}/${date}`, { method: 'DELETE' }),
  createPayment: (payload) =>
    request('/payments', { method: 'POST', body: JSON.stringify(payload) }),
  updatePayment: (id, payload) =>
    request(`/payments/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePayment: (id) =>
    request(`/payments/${id}`, { method: 'DELETE' }),
  assignInvoice: (customerId, month) =>
    request('/invoices/assign', { method: 'POST', body: JSON.stringify({ customerId, month }) }),
};
