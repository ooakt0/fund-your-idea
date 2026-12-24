import { create } from 'zustand';
import { mockIdeas } from '../data/mockData';
import type { Idea } from '../types';
import { hasDatabase, supabase } from '../supabaseClient';

const KEY = 'fyi-demo';

type Saved = { added: Idea[]; saved: string[] };

const load = (): Saved => {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '');
    return { added: data.added ?? [], saved: data.saved ?? [] };
  } catch {
    return { added: [], saved: [] };
  }
};

const store = (data: Saved) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Private browsing can block storage. The demo still works until the page is closed.
  }
};

type IdeasState = {
  ideas: Idea[];
  loadIdeas: () => Promise<void>;
  saved: string[];
  addIdea: (idea: Idea) => void;
  toggleSaved: (id: string) => void;
};

const initial = load();

// Ideas that a visitor adds or saves stay in their own browser.
export const useIdeasStore = create<IdeasState>((set, get) => ({
  ideas: [...initial.added, ...mockIdeas],
  saved: initial.saved,
  // The sample ideas ship with the app, so the page still works if the database is paused or offline.
  loadIdeas: async () => {
    if (!hasDatabase) return;
    const { data, error } = await supabase.from('ideas').select('*').order('created_at', { ascending: false });
    if (error || !data?.length) return;
    set({
      ideas: [
        ...load().added,
        ...data.map((row): Idea => ({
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
        })),
      ],
    });
  },
  addIdea: (idea) => {
    set({ ideas: [idea, ...get().ideas] });
    store({ added: [idea, ...load().added], saved: get().saved });
  },
  toggleSaved: (id) => {
    const { saved } = get();
    set({ saved: saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id] });
    store({ added: load().added, saved: get().saved });
  },
}));
