import { create } from 'zustand';
import { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('saas_ticket_token') : null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  login: (token, user) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('saas_ticket_token', token);
    }
    set({ token, user, isAuthenticated: true, error: null });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('saas_ticket_token');
    }
    set({ token: null, user: null, isAuthenticated: false, error: null });
  },

  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setUser: (user) => set({ user, isAuthenticated: !!user }),
}));
