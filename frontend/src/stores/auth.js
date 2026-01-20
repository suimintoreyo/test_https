import { defineStore } from 'pinia';
import api from '../lib/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null
  }),

  actions: {
    async register(email, password) {
      this.loading = true;
      this.error = null;
      try {
        const response = await api.post('/auth/register', { email, password });
        this.user = response.data.user;
        this.token = response.data.token;
        localStorage.setItem('token', this.token);
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.error || 'Registration failed';
        console.error('Registration error:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async login(email, password) {
      this.loading = true;
      this.error = null;
      try {
        const response = await api.post('/auth/login', { email, password });
        this.user = response.data.user;
        this.token = response.data.token;
        localStorage.setItem('token', this.token);
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.error || 'Login failed';
        console.error('Login error:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async logout() {
      this.loading = true;
      try {
        await api.post('/auth/logout');
      } catch (error) {
        console.error('Logout error:', error);
      } finally {
        this.user = null;
        this.token = null;
        localStorage.removeItem('token');
        this.loading = false;
      }
    },

    async restore() {
      const token = localStorage.getItem('token');
      if (!token) {
        return;
      }

      this.loading = true;
      try {
        const response = await api.get('/auth/me');
        this.user = response.data;
      } catch (error) {
        console.error('Restore session error:', error);
        localStorage.removeItem('token');
        this.token = null;
      } finally {
        this.loading = false;
      }
    }
  }
});
