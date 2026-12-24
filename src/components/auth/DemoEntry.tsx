import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lightbulb, Briefcase } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const DemoEntry: React.FC = () => {
  const enterDemo = useAuthStore((s) => s.enterDemo);
  const navigate = useNavigate();
  const enter = (role: 'creator' | 'investor') => {
    enterDemo(role);
    navigate('/dashboard');
  };

  return (
    <div className="max-w-md w-full space-y-6 p-6 bg-white rounded-xl shadow-md">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900">Try the demo</h2>
        <p className="mt-2 text-gray-600">Pick a side to look around. You don't need an account.</p>
      </div>
      <button onClick={() => enter('creator')} className="btn btn-primary w-full py-3">
        <Lightbulb className="h-5 w-5 mr-2" />
        Continue as a creator
      </button>
      <button onClick={() => enter('investor')} className="btn btn-outline w-full py-3">
        <Briefcase className="h-5 w-5 mr-2" />
        Continue as an investor
      </button>
    </div>
  );
};

export default DemoEntry;
