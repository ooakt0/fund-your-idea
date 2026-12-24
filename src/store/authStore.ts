import { create } from 'zustand';
import { User } from '../types';
import { supabase, isDemo } from '../supabaseClient';

type Role = User['role'];

const demoUsers: Record<Role, User> = {
  creator: { id: '1', name: 'John Creator', email: 'creator@example.com', role: 'creator', createdAt: '2023-11-01T00:00:00Z' },
  investor: { id: '2', name: 'Sarah Investor', email: 'investor@example.com', role: 'investor', createdAt: '2023-11-01T00:00:00Z' },
};
const DEMO_KEY = 'fyi-demo-user';

type AuthStore = {
  user: User | null;
  isAuthenticated: boolean;
  ready: boolean; // false until we know whether someone is already signed in
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string, role: Role) => Promise<'signed-in' | 'check-email' | 'failed'>;
  sendReset: (email: string) => Promise<boolean>;
  setPassword: (password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
  enterDemo: (role: Role) => void;
};

const messageFor = (error: unknown) => {
  const text = error instanceof Error ? error.message : String((error as { message?: string })?.message ?? '');
  if (/invalid login credentials/i.test(text)) return 'That email and password don’t match. Please try again.';
  if (/email not confirmed/i.test(text)) return 'Please open the link in the email we sent you, then sign in.';
  if (/rate limit/i.test(text)) return 'Too many emails were sent recently. Please try again in an hour.';
  if (/fetch|network/i.test(text)) return 'We couldn’t reach the server. Check your connection and try again.';
  return text || 'Something went wrong. Please try again.';
};

const loadProfile = async (id: string, email: string): Promise<User> => {
  const { data, error } = await supabase.from('profiles').select('name, role, created_at').eq('id', id).maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('This account isn’t set up for Fund Your Idea. Please email info@ooaktech.com.');
  return { id, email, name: data.name, role: data.role, createdAt: data.created_at };
};

export const useAuthStore = create<AuthStore>((set) => {
  const attempt = async <T,>(work: () => Promise<T>, failed: T): Promise<T> => {
    set({ loading: true, error: null });
    try {
      return await work();
    } catch (error) {
      set({ error: messageFor(error) });
      return failed;
    } finally {
      set({ loading: false });
    }
  };

  return {
    user: null,
    isAuthenticated: false,
    ready: false,
    loading: false,
    error: null,

    login: (email, password) =>
      attempt(async () => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        try {
          set({ user: await loadProfile(data.user.id, data.user.email ?? email), isAuthenticated: true });
        } catch (profileError) {
          await supabase.auth.signOut();
          throw profileError;
        }
        return true;
      }, false),

    signup: (name, email, password, role) =>
      attempt<'signed-in' | 'check-email' | 'failed'>(async () => {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { app: 'fund-your-idea', name, role }, emailRedirectTo: `${window.location.origin}/dashboard` },
        });
        if (error) throw error;
        if (!data.session || !data.user) return 'check-email';
        set({ user: await loadProfile(data.user.id, email), isAuthenticated: true });
        return 'signed-in';
      }, 'failed'),

    sendReset: (email) =>
      attempt(async () => {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        return true;
      }, false),

    setPassword: (password) =>
      attempt(async () => {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        return true;
      }, false),

    logout: async () => {
      if (isDemo) localStorage.removeItem(DEMO_KEY);
      else await supabase.auth.signOut();
      set({ user: null, isAuthenticated: false });
    },

    clearError: () => set({ error: null }),

    enterDemo: (role) => {
      if (!isDemo) return;
      localStorage.setItem(DEMO_KEY, role);
      set({ user: demoUsers[role], isAuthenticated: true, error: null });
    },
  };
});

export const startAuth = () => {
  if (isDemo) {
    const role = localStorage.getItem(DEMO_KEY) as Role | null;
    const user = role ? demoUsers[role] ?? null : null;
    useAuthStore.setState({ user, isAuthenticated: Boolean(user), ready: true });
    return;
  }
  supabase.auth.onAuthStateChange((_event, session) => {
    if (!session) {
      useAuthStore.setState({ user: null, isAuthenticated: false, ready: true });
      return;
    }
    if (useAuthStore.getState().user?.id === session.user.id) return;
    // Supabase calls made inside this callback can deadlock, so load the profile just after it.
    setTimeout(async () => {
      try {
        const user = await loadProfile(session.user.id, session.user.email ?? '');
        useAuthStore.setState({ user, isAuthenticated: true, ready: true });
      } catch (error) {
        useAuthStore.setState({ user: null, isAuthenticated: false, ready: true, error: messageFor(error) });
      }
    }, 0);
  });
};
