import React from 'react';
import SignupForm from '../components/auth/SignupForm';
import DemoEntry from '../components/auth/DemoEntry';
import { isDemo } from '../supabaseClient';

const Signup: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        {isDemo ? <DemoEntry /> : <SignupForm />}
      </div>
    </div>
  );
};

export default Signup;