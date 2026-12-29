import axios from 'axios';

function normalizeApiBaseUrl(rawUrl) {
  if (!rawUrl) return '/api';
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) return '/api';
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL);

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('careertrack-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function getRecordId(record) {
  return record?._id || record?.id;
}

export function extractErrorMessage(error, fallback = 'Something went wrong.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}

export const healthApi = {
  check: async () => {
    const res = await apiClient.get('/health');
    return res.data;
  },
};

export const authApi = {
  // Render's free web service can take about a minute to wake after inactivity.
  // Registration also waits for SMTP to deliver the verification email.
  register: async (data) => (await apiClient.post('/auth/register', data, { timeout: 120000 })).data,
  verifyEmail: async (data) => (await apiClient.post('/auth/verify-email', data)).data,
  login: async (data) => (await apiClient.post('/auth/login', data)).data,
  me: async () => (await apiClient.get('/auth/me')).data,
};

export const applicationsApi = {
  getAll: async () => {
    const res = await apiClient.get('/applications');
    return res.data;
  },
  create: async (data) => {
    const res = await apiClient.post('/applications', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await apiClient.put(`/applications/${id}`, data);
    return res.data;
  },
  updateStatus: async (id, status) => {
    const res = await apiClient.patch(`/applications/${id}/status`, { status });
    return res.data;
  },
  remove: async (id) => {
    const res = await apiClient.delete(`/applications/${id}`);
    return res.data;
  },
};

export const interviewsApi = {
  getAll: async () => {
    const res = await apiClient.get('/interviews');
    return res.data;
  },
  create: async (data) => {
    const res = await apiClient.post('/interviews', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await apiClient.put(`/interviews/${id}`, data);
    return res.data;
  },
  remove: async (id) => {
    const res = await apiClient.delete(`/interviews/${id}`);
    return res.data;
  },
};

export const followUpsApi = {
  getAll: async () => {
    const res = await apiClient.get('/followups');
    return res.data;
  },
  create: async (data) => {
    const res = await apiClient.post('/followups', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await apiClient.put(`/followups/${id}`, data);
    return res.data;
  },
  updateStatus: async (id, status) => {
    const res = await apiClient.patch(`/followups/${id}/status`, { status });
    return res.data;
  },
  remove: async (id) => {
    const res = await apiClient.delete(`/followups/${id}`);
    return res.data;
  },
};

export const resumesApi = {
  getAll: async () => {
    const res = await apiClient.get('/resumes');
    return res.data;
  },
  upload: async (formData) => {
    const res = await apiClient.post('/resumes', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 20000,
    });
    return res.data;
  },
  remove: async (id) => {
    const res = await apiClient.delete(`/resumes/${id}`);
    return res.data;
  },
  getDownloadUrl: (id) => `${API_BASE_URL}/resumes/${id}/download`,
};

export const gmailApi = {
  status: async () => (await apiClient.get('/gmail/status')).data,
  authUrl: async () => (await apiClient.get('/gmail/auth')).data,
  sync: async () => (await apiClient.post('/gmail/sync')).data,
  detections: async (status) => (await apiClient.get('/gmail/detections', { params: status ? { status } : {} })).data,
  updateDetection: async (id, data) => (await apiClient.put(`/gmail/detections/${id}`, data)).data,
  approveDetection: async (id, data) => (await apiClient.post(`/gmail/detections/${id}/approve`, data)).data,
  discardDetection: async (id) => (await apiClient.post(`/gmail/detections/${id}/discard`)).data,
  disconnect: async () => (await apiClient.delete('/gmail/disconnect')).data,
};
