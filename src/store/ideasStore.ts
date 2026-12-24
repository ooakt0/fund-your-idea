import { create } from 'zustand';
import { mockIdeas } from '../data/mockData';
import type { Idea } from '../types';
import { hasDatabase, isDemo, supabase } from '../supabaseClient';
import { useAuthStore } from './authStore';

const KEY = 'fyi-demo';

type Local = { added: Idea[]; saved: string[] };
export type IdeaDraft = Pick<Idea, 'title' | 'description' | 'category' | 'stage' | 'fundingGoal'>;

const load = (): Local => {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '');
    return { added: data.added ?? [], saved: data.saved ?? [] };
  } catch {
    return { added: [], saved: [] };
  }
};

const store = (data: Local) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Private browsing can block storage. The demo still works until the page is closed.
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fromRow = (row: Record<string, any>): Idea => ({
  id: row.id,
  title: row.title,
  description: row.description,
  category: row.category,
  creatorId: row.creator_id,
  creatorName: row.creator_name,
  fundingGoal: row.funding_goal,
  currentFunding: row.current_funding,
  createdAt: row.created_at,
  imageUrl: row.image_url,
  tags: row.tags,
  stage: row.stage,
  status: row.status,
  isSample: row.is_sample,
});

const toRow = (d: IdeaDraft) => ({
  title: d.title,
  description: d.description,
  category: d.category,
  stage: d.stage,
  funding_goal: d.fundingGoal,
  tags: [d.category.toLowerCase()],
});

type IdeasStore = {
  ideas: Idea[];
  saved: string[];
  loaded: boolean;
  loadIdeas: () => Promise<void>;
  loadSaved: () => Promise<void>;
  addIdea: (draft: IdeaDraft) => Promise<string>;
  updateIdea: (id: string, draft: IdeaDraft) => Promise<void>;
  deleteIdea: (id: string) => Promise<void>;
  toggleSaved: (id: string) => Promise<void>;
};

const initial: Local = isDemo ? load() : { added: [], saved: [] };

export const useIdeasStore = create<IdeasStore>((set, get) => ({
  ideas: [...initial.added, ...mockIdeas],
  saved: initial.saved,
  loaded: !hasDatabase,

  // The samples ship with the app, so the page still works if the database is paused or offline.
  loadIdeas: async () => {
    if (!hasDatabase) return;
    const { data, error } = await supabase.from('ideas').select('*').order('created_at', { ascending: false });
    if (error || !data?.length) {
      set({ loaded: true });
      return;
    }
    set({ ideas: [...(isDemo ? load().added : []), ...data.map(fromRow)], loaded: true });
  },

  loadSaved: async () => {
    if (isDemo) return;
    if (!useAuthStore.getState().user) {
      set({ saved: [] });
      return;
    }
    const { data } = await supabase.from('saved_ideas').select('idea_id');
    set({ saved: (data ?? []).map((r) => r.idea_id) });
  },

  addIdea: async (draft) => {
    const user = useAuthStore.getState().user;
    if (!user) throw new Error('Please sign in first.');
    if (isDemo) {
      const idea: Idea = {
        ...draft,
        id: `new-${Date.now()}`,
        creatorId: user.id,
        creatorName: user.name,
        currentFunding: 0,
        createdAt: new Date().toISOString(),
        imageUrl: '/idea.svg',
        tags: [draft.category.toLowerCase()],
      };
      set({ ideas: [idea, ...get().ideas] });
      store({ added: [idea, ...load().added], saved: get().saved });
      return idea.id;
    }
    const { data, error } = await supabase.from('ideas').insert({ owner_id: user.id, ...toRow(draft) }).select().single();
    if (error) throw error;
    set({ ideas: [fromRow(data), ...get().ideas] });
    return data.id;
  },

  updateIdea: async (id, draft) => {
    if (isDemo) {
      const change = (i: Idea) => (i.id === id ? { ...i, ...draft } : i);
      set({ ideas: get().ideas.map(change) });
      store({ added: load().added.map(change), saved: get().saved });
      return;
    }
    const { data, error } = await supabase.from('ideas').update(toRow(draft)).eq('id', id).select().single();
    if (error) throw error;
    set({ ideas: get().ideas.map((i) => (i.id === id ? fromRow(data) : i)) });
  },

  deleteIdea: async (id) => {
    if (!isDemo) {
      const { error } = await supabase.from('ideas').delete().eq('id', id);
      if (error) throw error;
    }
    set({ ideas: get().ideas.filter((i) => i.id !== id), saved: get().saved.filter((s) => s !== id) });
    if (isDemo) store({ added: load().added.filter((i) => i.id !== id), saved: get().saved });
  },

  toggleSaved: async (id) => {
    const before = get().saved;
    const removing = before.includes(id);
    set({ saved: removing ? before.filter((s) => s !== id) : [...before, id] });
    if (isDemo) {
      store({ added: load().added, saved: get().saved });
      return;
    }
    const user = useAuthStore.getState().user;
    const { error } = !user
      ? { error: true }
      : removing
        ? await supabase.from('saved_ideas').delete().eq('idea_id', id)
        : await supabase.from('saved_ideas').insert({ user_id: user.id, idea_id: id });
    if (error) set({ saved: before });
  },
}));
