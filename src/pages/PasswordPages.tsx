import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const Card: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="min-h-screen bg-gray-100 flex flex-col justify-center py-12 px-4">
    <div className="mx-auto w-full max-w-md space-y-6 p-6 bg-white rounded-xl shadow-md">
      <h1 className="text-3xl font-bold text-gray-900 text-center">{title}</h1>
      {children}
    </div>
  </div>
);

export const ForgotPassword: React.FC = () => {
  const { sendReset, loading, error } = useAuthStore();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  if (sent) return <Card title="Check your email"><p className="text-gray-600">If {email} has an account, a link to choose a new password is on its way.</p></Card>;
  return (
    <Card title="Reset your password">
      <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setSent(await sendReset(email.trim())); }}>
        <label htmlFor="email" className="form-label">Email address</label>
        <input id="email" type="email" autoComplete="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        {error && <p role="alert" className="text-error-700">{error}</p>}
        <button className="btn btn-primary w-full" disabled={loading}>{loading ? 'Sending...' : 'Email me a link'}</button>
      </form>
    </Card>
  );
};

export const ResetPassword: React.FC = () => {
  const { setPassword, loading, error, ready, isAuthenticated } = useAuthStore();
  const [value, setValue] = useState('');
  const [done, setDone] = useState(false);
  if (!ready) return null;
  if (!isAuthenticated) return <Card title="This link has expired"><p className="text-gray-600">Links work once and for a short time. <Link className="text-primary-600 underline" to="/forgot-password">Get a new one</Link>.</p></Card>;
  if (done) return <Card title="Password changed"><Link className="btn btn-primary w-full" to="/dashboard">Go to your dashboard</Link></Card>;
  return (
    <Card title="Choose a new password">
      <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setDone(await setPassword(value)); }}>
        <label htmlFor="password" className="form-label">New password (at least 8 characters)</label>
        <input id="password" type="password" autoComplete="new-password" minLength={8} required className="input" value={value} onChange={(e) => setValue(e.target.value)} />
        {error && <p role="alert" className="text-error-700">{error}</p>}
        <button className="btn btn-primary w-full" disabled={loading}>{loading ? 'Saving...' : 'Save password'}</button>
      </form>
    </Card>
  );
};
