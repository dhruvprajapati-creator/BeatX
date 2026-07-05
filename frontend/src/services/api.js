import axios from 'axios';

const api = axios.create({
  baseURL: '/api'
});

// Add a request interceptor to include the JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('beatx_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data)
};

export const songAPI = {
  generate: (data) => api.post('/generate', data),
  getLibrary: () => api.get('/songs'),
  deleteSong: (id) => api.delete(`/songs/${id}`)
};

export default api;
