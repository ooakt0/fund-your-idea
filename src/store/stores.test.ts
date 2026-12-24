import { beforeEach, describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({ signInWithPassword: vi.fn(), signUp: vi.fn(), signOut: vi.fn() }));
const profile = vi.hoisted(() => vi.fn());

vi.mock('../supabaseClient', () => ({
  isDemo: false,
  hasDatabase: true,
  supabase: { auth, from: () => ({ select: () => ({ eq: () => ({ maybeSingle: profile }) }) }) },
}));

import { useAuthStore } from './authStore';
import { toThreads, type Message } from './messagesStore';

const user = { id: 'u1', email: 'a@example.com' };

beforeEach(() => {
  vi.stubGlobal('window', { location: { origin: 'https://fund.example.com' } });
  vi.clearAllMocks();
  useAuthStore.setState({ user: null, isAuthenticated: false, loading: false, error: null });
  profile.mockResolvedValue({ data: { name: 'Ada', role: 'creator', created_at: '2026-01-01' }, error: null });
});

describe('accounts', () => {
  it('signs in and loads the profile', async () => {
    auth.signInWithPassword.mockResolvedValue({ data: { user }, error: null });
    expect(await useAuthStore.getState().login('a@example.com', 'secret-pass')).toBe(true);
    expect(useAuthStore.getState().user).toMatchObject({ id: 'u1', name: 'Ada', role: 'creator' });
  });

  it('explains a wrong password and stays signed out', async () => {
    auth.signInWithPassword.mockResolvedValue({ data: {}, error: { message: 'Invalid login credentials' } });
    expect(await useAuthStore.getState().login('a@example.com', 'nope')).toBe(false);
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: false, loading: false });
    expect(useAuthStore.getState().error).toMatch(/don’t match/);
  });

  it('signs out an account that has no profile here', async () => {
    auth.signInWithPassword.mockResolvedValue({ data: { user }, error: null });
    profile.mockResolvedValue({ data: null, error: null });
    expect(await useAuthStore.getState().login('a@example.com', 'secret-pass')).toBe(false);
    expect(auth.signOut).toHaveBeenCalled();
  });

  it('asks new members to check their email', async () => {
    auth.signUp.mockResolvedValue({ data: { user, session: null }, error: null });
    expect(await useAuthStore.getState().signup('Ada', 'a@example.com', 'secret-pass', 'creator')).toBe('check-email');
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(auth.signUp.mock.calls[0][0].options.data).toEqual({ app: 'fund-your-idea', name: 'Ada', role: 'creator' });
  });
});

describe('conversations', () => {
  const msg = (id: string, from: string, to: string, at: string, idea = 'i1', readAt: string | null = null): Message => ({
    id, ideaId: idea, ideaTitle: idea, senderId: from, recipientId: to, otherName: from === 'me' ? to : from, body: id, createdAt: at, readAt,
  });

  it('groups by idea and person, counts unread, newest first', () => {
    const threads = toThreads([msg('1', 'bo', 'me', '1', 'i1', 'x'), msg('2', 'me', 'bo', '2'), msg('3', 'bo', 'me', '3', 'i2'), msg('4', 'cy', 'me', '4')], 'me');
    expect(threads.map((t) => t.key)).toEqual(['i1:cy', 'i2:bo', 'i1:bo']);
    expect(threads.map((t) => t.unread)).toEqual([1, 1, 0]);
  });
});
