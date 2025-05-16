import { create } from 'zustand';
import { User } from '../types';

export type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
};

export type AuthActions = {
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, role: 'creator' | 'investor') => Promise<void>;
  logout: () => void;
  clearError: () => void;
};

const validateWithN8n = async (userData: { email: string; role?: string; name?: string }) => {
  try {
    const response = await fetch('YOUR_N8N_WEBHOOK_URL', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      throw new Error('User validation failed');
    }

    const data = await response.json();
    return data.approved;
  } catch (error) {
    console.error('N8n validation error:', error);
    throw new Error('User validation failed');
  }
};

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      // Validate user with n8n webhook
      // const isApproved = await validateWithN8n({ email });
      
      // if (!isApproved) {
      //   throw new Error('User not approved');
      // }

      // Mock successful login
      if (email === 'creator@example.com' && password === 'password') {
        const user: User = {
          id: '1',
          name: 'John Creator',
          email: 'creator@example.com',
          role: 'creator',
          profileImage: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=400',
          bio: 'Tech entrepreneur with 5+ years of experience',
          createdAt: new Date().toISOString(),
        };
        set({ user, isAuthenticated: true, loading: false });
        localStorage.setItem('user', JSON.stringify(user));
        return;
      }
      
      if (email === 'investor@example.com' && password === 'password') {
        const user: User = {
          id: '2',
          name: 'Sarah Investor',
          email: 'investor@example.com',
          role: 'investor',
          profileImage: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400',
          bio: 'Angel investor looking for innovative tech startups',
          createdAt: new Date().toISOString(),
        };
        set({ user, isAuthenticated: true, loading: false });
        localStorage.setItem('user', JSON.stringify(user));
        return;
      }
      
      throw new Error('Invalid credentials');
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An unknown error occurred', 
        loading: false 
      });
    }
  },

  signup: async (name, email, password, role) => {
    set({ loading: true, error: null });
    try {
      // Validate new user with n8n webhook
      const isApproved = await validateWithN8n({ email, name, role });
      
      if (!isApproved) {
        throw new Error('User registration not approved');
      }

      // Mock successful signup
      const user: User = {
        id: Math.random().toString(36).substring(2, 9),
        name,
        email,
        role,
        createdAt: new Date().toISOString(),
      };
      
      set({ user, isAuthenticated: true, loading: false });
      localStorage.setItem('user', JSON.stringify(user));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An unknown error occurred', 
        loading: false 
      });
    }
  },

  logout: () => {
    localStorage.removeItem('user');
    set({ user: null, isAuthenticated: false });
  },

  clearError: () => set({ error: null }),
}));

// Function to initialize auth state from localStorage
export const initializeAuthStore = () => {
  const storedUser = localStorage.getItem('user');
  if (storedUser) {
    try {
      const user = JSON.parse(storedUser) as User;
      useAuthStore.setState({ user, isAuthenticated: true });
    } catch (error) {
      localStorage.removeItem('user');
    }
  }
};