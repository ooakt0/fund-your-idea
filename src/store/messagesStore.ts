import { create } from 'zustand';
import { mockMessages } from '../data/mockData';
import { isDemo, supabase } from '../supabaseClient';
import { useAuthStore } from './authStore';

export type Message = {
  id: string;
  ideaId: string;
  ideaTitle: string;
  senderId: string;
  recipientId: string;
  otherName: string;
  body: string;
  createdAt: string;
  readAt: string | null;
};

export type Thread = { key: string; ideaId: string; ideaTitle: string; otherId: string; otherName: string; messages: Message[]; unread: number };

type Row = {
  id: string; idea_id: string; sender_id: string; recipient_id: string; body: string; created_at: string; read_at: string | null;
  idea: { title: string } | null; sender: { name: string } | null; recipient: { name: string } | null;
};

type MessagesStore = {
  messages: Message[];
  load: () => Promise<void>;
  send: (ideaId: string, recipientId: string, body: string) => Promise<void>;
  markRead: (ids: string[]) => Promise<void>;
};

const names: Record<string, string> = { '1': 'John Creator', '2': 'Sarah Investor' };

export const useMessagesStore = create<MessagesStore>((set, get) => ({
  messages: [],

  load: async () => {
    const me = useAuthStore.getState().user?.id;
    if (!me) {
      set({ messages: [] });
      return;
    }
    if (isDemo) {
      set({
        messages: mockMessages
          .filter((m) => m.senderId === me || m.receiverId === me)
          .map((m) => ({
            id: m.id, ideaId: '1', ideaTitle: 'EcoTrack - Sustainable Living App', senderId: m.senderId, recipientId: m.receiverId,
            otherName: names[m.senderId === me ? m.receiverId : m.senderId], body: m.content, createdAt: m.timestamp, readAt: m.read ? m.timestamp : null,
          })),
      });
      return;
    }
    const { data, error } = await supabase
      .from('messages')
      .select('id, idea_id, sender_id, recipient_id, body, created_at, read_at, idea:ideas(title), sender:profiles!messages_sender_id_fkey(name), recipient:profiles!messages_recipient_id_fkey(name)')
      .order('created_at');
    if (error) throw error;
    set({
      messages: (data as unknown as Row[]).map((m) => ({
        id: m.id, ideaId: m.idea_id, ideaTitle: m.idea?.title ?? 'An idea', senderId: m.sender_id, recipientId: m.recipient_id,
        otherName: (m.sender_id === me ? m.recipient : m.sender)?.name ?? 'Member', body: m.body, createdAt: m.created_at, readAt: m.read_at,
      })),
    });
  },

  send: async (ideaId, recipientId, body) => {
    const me = useAuthStore.getState().user?.id;
    if (!me) throw new Error('Please sign in first.');
    if (isDemo) throw new Error('This is a demo, so messages aren’t sent.');
    const { error } = await supabase.from('messages').insert({ idea_id: ideaId, sender_id: me, recipient_id: recipientId, body });
    if (error) throw error;
    await get().load();
  },

  markRead: async (ids) => {
    if (!ids.length) return;
    const now = new Date().toISOString();
    set({ messages: get().messages.map((m) => (ids.includes(m.id) ? { ...m, readAt: now } : m)) });
    if (!isDemo) await supabase.from('messages').update({ read_at: now }).in('id', ids);
  },
}));

// One conversation per idea and person, newest first.
export const toThreads = (messages: Message[], me: string): Thread[] => {
  const threads = new Map<string, Thread>();
  for (const m of messages) {
    const otherId = m.senderId === me ? m.recipientId : m.senderId;
    const key = `${m.ideaId}:${otherId}`;
    const t = threads.get(key) ?? { key, ideaId: m.ideaId, ideaTitle: m.ideaTitle, otherId, otherName: m.otherName, messages: [], unread: 0 };
    t.messages.push(m);
    if (m.recipientId === me && !m.readAt) t.unread += 1;
    threads.set(key, t);
  }
  const last = (t: Thread) => t.messages[t.messages.length - 1].createdAt;
  return [...threads.values()].sort((a, b) => last(b).localeCompare(last(a)));
};
