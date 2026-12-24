import React from 'react';
import LoginForm from '../components/auth/LoginForm';
import DemoEntry from '../components/auth/DemoEntry';
import { isDemo } from '../supabaseClient';

const Login: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        {isDemo ? <DemoEntry /> : <LoginForm />}
      </div>
    </div>
  );
};

export default Login;