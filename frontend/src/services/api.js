const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}));
    throw new Error(errorPayload.message || 'No fue posible completar la operación.');
  }

  return response.json();
};

export const api = {
  getDashboard: () => request('/api/dashboard'),
  getRisks: () => request('/api/risks'),
  createRisk: (payload) =>
    request('/api/risks', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateRiskStatus: (id, status) =>
    request(`/api/risks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
};
