import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useIdeasStore } from '../store/ideasStore';
import type { Idea } from '../types';

const NewIdea: React.FC = () => {
  const { user } = useAuthStore();
  const addIdea = useIdeasStore((s) => s.addIdea);
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: 'Mobile App', stage: 'concept', goal: '25000' });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `new-${Date.now()}`;
    addIdea({
      id,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      stage: form.stage as Idea['stage'],
      creatorId: user!.id,
      creatorName: user!.name,
      fundingGoal: Math.max(1, Number(form.goal) || 1),
      currentFunding: 0,
      createdAt: new Date().toISOString(),
      imageUrl: '/idea.svg',
      tags: [form.category.toLowerCase()],
    });
    navigate(`/ideas/${id}`);
  };

  return (
    <div className="pt-12 pb-12 bg-gray-50 min-h-screen">
      <div className="container-custom max-w-2xl">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Share your idea</h1>
        <p className="text-gray-600 mb-8">In this demo, your idea is only saved in this browser.</p>
        <form onSubmit={submit} className="bg-white rounded-lg shadow-sm p-6 space-y-5">
          <div>
            <label htmlFor="title" className="form-label">Title</label>
            <input id="title" className="input" required maxLength={80} value={form.title} onChange={set('title')} />
          </div>
          <div>
            <label htmlFor="description" className="form-label">What is it, and who is it for?</label>
            <textarea id="description" className="input" rows={5} required maxLength={1000} value={form.description} onChange={set('description')} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="category" className="form-label">Category</label>
              <select id="category" className="select" value={form.category} onChange={set('category')}>
                {['Mobile App', 'Healthcare', 'Food & Beverage', 'Education', 'Productivity', 'Transportation'].map((c) => <option key={c}>{c}</option>)}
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
              <input id="goal" className="input" type="number" min={1} max={10000000} required value={form.goal} onChange={set('goal')} />
            </div>
          </div>
          <button className="btn btn-primary" type="submit">Post idea</button>
        </form>
      </div>
    </div>
  );
};

export default NewIdea;
