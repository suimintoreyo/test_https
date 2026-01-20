import axios from 'axios';

const apiBase = import.meta.env.VITE_API_BASE || 'http://localhost:3001';

const api = axios.create({
  baseURL: `${apiBase}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

if (api.interceptors?.request) {
  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );
}

if (api.interceptors?.response) {
  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (error.response?.status === 401) {
        const { useAuthStore } = await import('../stores/auth');
        const authStore = useAuthStore();
        authStore.logout();
      }
      return Promise.reject(error);
    }
  );
}

export default api;
