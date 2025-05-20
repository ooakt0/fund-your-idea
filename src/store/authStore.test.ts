import { useAuthStore } from './authStore';
import { supabase } from '../supabaseClient';
import { User } from '../types';
import 'jest';

jest.mock('../supabaseClient', () => ({
  supabase: {
    auth: {
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
    },
    from: jest.fn(() => ({
      insert: jest.fn(),
      select: jest.fn(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn(),
      update: jest.fn(),
    })),
  },
}));

const mockUser = {
  id: 'user123',
  email: 'test@example.com',
};

const mockProfile: User = {
  id: 'user123',
  name: 'Test User',
  email: 'test@example.com',
  role: 'creator' as 'creator',
  createdAt: '2024-01-01T00:00:00Z',
};

describe('authStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      loading: false,
      error: null,
    });
    localStorage.clear();
  });

  it('signs up a user and updates state', async () => {
    (supabase.auth.signUp as jest.Mock).mockResolvedValue({
      data: { user: mockUser },
      error: null,
    });
    (supabase.from as jest.Mock).mockReturnValue({
      insert: jest.fn().mockResolvedValue({ error: null }),
    });

    await useAuthStore.getState().signup('Test User', 'test@example.com', 'pass', 'creator');

    const { user, isAuthenticated, error } = useAuthStore.getState();
    expect(user?.id).toBe('user123');
    expect(user?.name).toBe('Test User');
    expect(isAuthenticated).toBe(true);
    expect(error).toBeNull();
  });

  it('logs in a user and updates state', async () => {
    (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
      data: { user: mockUser },
      error: null,
    });
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: mockProfile, error: null }),
    });

    await useAuthStore.getState().login('test@example.com', 'pass');

    const { user, isAuthenticated, error } = useAuthStore.getState();
    expect(user?.id).toBe('user123');
    expect(user?.name).toBe('Test User');
    expect(isAuthenticated).toBe(true);
    expect(error).toBeNull();
  });

  it('logs out a user and updates state', async () => {
    (supabase.auth.signOut as jest.Mock).mockResolvedValue({ error: null });

    useAuthStore.setState({
      user: mockProfile,
      isAuthenticated: true,
      loading: false,
      error: null,
    });

    await useAuthStore.getState().logout();

    const { user, isAuthenticated } = useAuthStore.getState();
    expect(user).toBeNull();
    expect(isAuthenticated).toBe(false);
  });
});
