const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const employeeApi = {
  getAll: () => request('/employees'),
  getById: (id) => request(`/employees/${id}`),
  create: (data) => request('/employees', { method: 'POST', body: JSON.stringify(data) }),
  delete: (id) => request(`/employees/${id}`, { method: 'DELETE' }),
};

export const attendanceApi = {
  getByEmployee: (employeeId) => request(`/attendance/employee/${employeeId}`),
  getAll: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.date) searchParams.set('date', params.date);
    if (params.employeeId) searchParams.set('employeeId', params.employeeId);
    const query = searchParams.toString();
    return request(`/attendance${query ? `?${query}` : ''}`);
  },
  mark: (data) => request('/attendance', { method: 'POST', body: JSON.stringify(data) }),
  getSummary: () => request('/attendance/summary'),
};

export const dashboardApi = {
  getSummary: () => request('/dashboard/summary'),
};
