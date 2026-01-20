import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useAuthStore } from '../../stores/auth';
import api from '../../lib/api';

vi.mock('../lib/api');

describe('Auth Store', () => {
  let pinia;

  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    pinia = null;
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const mockUser = { id: 1, email: 'test@example.com' };
      const mockToken = 'mock-token';
      api.post.mockResolvedValue({
        data: { user: mockUser, token: mockToken }
      });

      const authStore = useAuthStore();
      await authStore.register('test@example.com', 'password123');

      expect(authStore.user).toEqual(mockUser);
      expect(authStore.token).toBe(mockToken);
      expect(localStorage.getItem('token')).toBe(mockToken);
      expect(api.post).toHaveBeenCalledWith('/auth/register', {
        email: 'test@example.com',
        password: 'password123'
      });
    });

    it('should handle registration error', async () => {
      api.post.mockRejectedValue({
        response: { data: { error: 'Email already exists' } }
      });

      const authStore = useAuthStore();
      
      await expect(authStore.register('test@example.com', 'password123'))
        .rejects.toThrow();
      
      expect(authStore.error).toBe('Email already exists');
      expect(authStore.user).toBeNull();
      expect(authStore.token).toBeNull();
    });
  });

  describe('login', () => {
    it('should login with valid credentials', async () => {
      const mockUser = { id: 1, email: 'test@example.com' };
      const mockToken = 'mock-token';
      api.post.mockResolvedValue({
        data: { user: mockUser, token: mockToken }
      });

      const authStore = useAuthStore();
      await authStore.login('test@example.com', 'password123');

      expect(authStore.user).toEqual(mockUser);
      expect(authStore.token).toBe(mockToken);
      expect(localStorage.getItem('token')).toBe(mockToken);
      expect(api.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password123'
      });
    });

    it('should handle login error', async () => {
      api.post.mockRejectedValue({
        response: { data: { error: 'Invalid email or password' } }
      });

      const authStore = useAuthStore();
      
      await expect(authStore.login('test@example.com', 'wrong'))
        .rejects.toThrow();
      
      expect(authStore.error).toBe('Invalid email or password');
      expect(authStore.user).toBeNull();
    });
  });

  describe('logout', () => {
    it('should clear user and token', async () => {
      api.post.mockResolvedValue({ data: { message: 'Logged out' } });
      localStorage.setItem('token', 'mock-token');

      const authStore = useAuthStore();
      authStore.user = { id: 1, email: 'test@example.com' };
      authStore.token = 'mock-token';

      await authStore.logout();

      expect(authStore.user).toBeNull();
      expect(authStore.token).toBeNull();
      expect(localStorage.getItem('token')).toBeNull();
      expect(api.post).toHaveBeenCalledWith('/auth/logout');
    });
  });

  describe('restore', () => {
    it('should restore user session with valid token', async () => {
      localStorage.setItem('token', 'mock-token');
      const mockUser = { id: 1, email: 'test@example.com' };
      api.get.mockResolvedValue({ data: mockUser });

      const authStore = useAuthStore();
      await authStore.restore();

      expect(authStore.user).toEqual(mockUser);
      expect(authStore.token).toBe('mock-token');
      expect(api.get).toHaveBeenCalledWith('/auth/me');
    });

    it('should clear token if invalid', async () => {
      localStorage.setItem('token', 'invalid-token');
      api.get.mockRejectedValue({ response: { status: 401 } });

      const authStore = useAuthStore();
      await authStore.restore();

      expect(authStore.user).toBeNull();
      expect(authStore.token).toBeNull();
      expect(localStorage.getItem('token')).toBeNull();
    });

    it('should not call API if no token in localStorage', async () => {
      const authStore = useAuthStore();
      await authStore.restore();

      expect(api.get).not.toHaveBeenCalled();
    });
  });
});
