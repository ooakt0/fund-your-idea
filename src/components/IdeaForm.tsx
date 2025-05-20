import React, { useState } from 'react';
import { supabase } from '../supabaseClient';

const IdeaForm: React.FC<{ existingIdea?: any; onSave?: () => void }> = ({ existingIdea, onSave }) => {
  const [title, setTitle] = useState(existingIdea?.title || '');
  const [description, setDescription] = useState(existingIdea?.description || '');
  const [error, setError] = useState<string | null>(null);

  // Example for adding a new idea (replace addDoc)
  const handleAddIdea = async (ideaData: any) => {
    // await addDoc(collection(db, 'ideas'), ideaData);
    const { error } = await supabase.from('ideas').insert([ideaData]);
    if (error) throw error;
  };

  // Example for updating an idea (replace updateDoc)
  const handleUpdateIdea = async (id: string, ideaData: any) => {
    // await updateDoc(doc(db, 'ideas', id), ideaData);
    const { error } = await supabase.from('ideas').update(ideaData).eq('id', id);
    if (error) throw error;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      if (existingIdea) {
        // Update existing idea
        await handleUpdateIdea(existingIdea.id, { title, description });
      } else {
        // Add new idea
        await handleAddIdea({ title, description });
      }
      setTitle('');
      setDescription('');
      if (onSave) onSave();
    } catch (error) {
      setError('Failed to save idea');
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-red-500">{error}</p>}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>
      <div>
        <button
          type="submit"
          className="w-full inline-flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          {existingIdea ? 'Update Idea' : 'Add Idea'}
        </button>
      </div>
    </form>
  );
};

export default IdeaForm;