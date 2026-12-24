import React, { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useIdeasStore } from '../store/ideasStore';
import type { Idea } from '../types';
import { isDemo } from '../supabaseClient';

const categories = ['Mobile App', 'Healthcare', 'Food & Beverage', 'Education', 'Productivity', 'Transportation', 'Other'];

const IdeaEditor: React.FC<{ idea?: Idea }> = ({ idea }) => {
  const { addIdea, updateIdea } = useIdeasStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: idea?.title ?? '',
    description: idea?.description ?? '',
    category: idea?.category ?? categories[0],
    stage: idea?.stage ?? 'concept',
    goal: String(idea?.fundingGoal ?? 25000),
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const draft = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      stage: form.stage as Idea['stage'],
      fundingGoal: Math.round(Number(form.goal)),
    };
    try {
      if (draft.title.length < 3) throw new Error('Please use a title with at least 3 letters.');
      if (draft.description.length < 10) throw new Error('Please describe your idea in at least a sentence.');
      const id = idea ? (await updateIdea(idea.id, draft), idea.id) : await addIdea(draft);
      navigate(`/ideas/${id}`);
    } catch (err) {
      setError((err as Error).message || 'Your idea wasn’t saved. Please try again.');
      setSaving(false);
    }
  };

  return (
    <div className="pt-12 pb-12 bg-gray-50 min-h-screen">
      <div className="container-custom max-w-2xl">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{idea ? 'Edit your idea' : 'Share your idea'}</h1>
        <p className="text-gray-600 mb-8">
          {isDemo ? 'In this demo, your idea is only saved in this browser.' : 'We check each new or edited idea before it appears to other people.'}
        </p>
        <form onSubmit={submit} className="bg-white rounded-lg shadow-sm p-6 space-y-5">
          <div>
            <label htmlFor="title" className="form-label">Title</label>
            <input id="title" className="input" required minLength={3} maxLength={80} value={form.title} onChange={set('title')} />
          </div>
          <div>
            <label htmlFor="description" className="form-label">What is it, and who is it for?</label>
            <textarea id="description" className="input" rows={6} required minLength={10} maxLength={2000} value={form.description} onChange={set('description')} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="category" className="form-label">Category</label>
              <select id="category" className="select" value={form.category} onChange={set('category')}>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="stage" className="form-label">Stage</label>
              <select id="stage" className="select" value={form.stage} onChange={set('stage')}>
                <option value="concept">Concept</option>
                <option value="prototype">Prototype</option>
                <option value="mvp">MVP</option>
                <option value="growth">Growth</option>
              </select>
            </div>
            <div>
              <label htmlFor="goal" className="form-label">Funding goal ($)</label>
              <input id="goal" className="input" type="number" min={1} max={10000000} step={1} required value={form.goal} onChange={set('goal')} />
            </div>
          </div>
          {error && <p role="alert" className="text-error-700">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : idea ? 'Save changes' : 'Post idea'}</button>
        </form>
      </div>
    </div>
  );
};

const NewIdea: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const { ideas, loaded } = useIdeasStore();
  if (!id) return user?.role === 'creator' ? <IdeaEditor /> : <Navigate to="/dashboard" replace />;
  const idea = ideas.find((i) => i.id === id);
  if (!idea && !loaded) return null;
  if (!idea || idea.isSample || idea.creatorId !== user?.id) return <Navigate to="/dashboard" replace />;
  return <IdeaEditor idea={idea} />;
};

export default NewIdea;
