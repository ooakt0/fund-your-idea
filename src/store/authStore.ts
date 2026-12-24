import { create } from 'zustand';
import { User } from '../types';
import { supabase, isDemo } from '../supabaseClient';

const demoUsers: Record<'creator' | 'investor', User> = {
  creator: { id: '1', name: 'John Creator', email: 'creator@example.com', role: 'creator', createdAt: '2023-11-01T00:00:00Z' },
  investor: { id: '2', name: 'Sarah Investor', email: 'investor@example.com', role: 'investor', createdAt: '2023-11-01T00:00:00Z' },
};

export type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
};

export type AuthActions = {
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, role: 'creator' | 'investor') => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  enterDemo: (role: 'creator' | 'investor') => void;
};

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
        if (error || !data.user) {
        // Show a specific message if the email is not confirmed
        if (error) {
          console.error('Login error:', error);
        }
        set({ error: error?.message || 'Login failed', loading: false });
        return;
      }
      // Fetch user profile from 'users' table (use correct table and column names)
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();
      if (profileError || !profile) {
        if (profileError) {
          console.error('Profile fetch error:', profileError);
        }
        set({ error: profileError?.message || 'User profile not found', loading: false });
        return;
      }
      const user: User = {
        id: data.user.id,
        name: profile.name,
        email: data.user.email || '',
        role: profile.role,
        profileImage: profile.profileImage,
        bio: profile.bio,
        createdAt: profile.createdAt || new Date().toISOString(),
      };
      set({ user, isAuthenticated: true, loading: false });
      localStorage.setItem('user', JSON.stringify(user));
    } catch (error: any) {
      console.error('Unexpected login error:', error);
      set({
        error: error?.message || 'An unknown error occurred',
        loading: false,
      });
    }
  },

  signup: async (name, email, password, role) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });
        if (error || !data.user) {
        throw new Error(error?.message || 'Signup failed');
      }
      // Insert user profile into 'users' table using the authenticated user's id
      const { error: profileError } = await supabase.from('users').insert([
        {
          id: data.user.id, // use the authenticated user's id
          name,
          email,
          role,
          createdAt: new Date().toISOString(),
        },
      ]);
      if (profileError) {
        throw new Error(profileError.message);
      }
      // Ask user to verify their email before signing in
      set({ loading: false, error: 'Please verify your email address before signing in.' });
    } catch (error: any) {
      set({
        error: error?.message || 'An unknown error occurred',
        loading: false,
      });
    }
  },

  logout: async () => {
    if (!isDemo) await supabase.auth.signOut();
    localStorage.removeItem('user');
    set({ user: null, isAuthenticated: false });
  },

  clearError: () => set({ error: null }),

  enterDemo: (role) => {
    if (!isDemo) return;
    const user = demoUsers[role];
    localStorage.setItem('user', JSON.stringify(user));
    set({ user, isAuthenticated: true, loading: false, error: null });
  },
}));

// Subscribe to Supabase auth state changes
if (!isDemo) supabase.auth.onAuthStateChange(async (event, session) => {
  if (event === 'SIGNED_OUT' || !session?.user) {
    useAuthStore.setState({ user: null, isAuthenticated: false });
    localStorage.removeItem('user');
  } else if (event === 'SIGNED_IN' && session.user) {
    // Fetch user profile from 'users' table
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', session.user.id)
      .single();
    if (profile) {
      const user: User = {
        id: session.user.id,
        name: profile.name,
        email: session.user.email || '',
        role: profile.role,
        profileImage: profile.profileImage,
        bio: profile.bio,
        createdAt: profile.createdAt || new Date().toISOString(),
      };
      useAuthStore.setState({ user, isAuthenticated: true });
      localStorage.setItem('user', JSON.stringify(user));
    }
  }
});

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