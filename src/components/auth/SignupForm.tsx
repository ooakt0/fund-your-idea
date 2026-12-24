import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { AlertCircle, Loader } from 'lucide-react';

const SignupForm: React.FC = () => {
  const [params] = useSearchParams();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'creator' | 'investor'>(params.get('role') === 'investor' ? 'investor' : 'creator');
  const [checkEmail, setCheckEmail] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  
  const { signup, loading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const validateForm = () => {
    if (password !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return false;
    }
    
    if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      return false;
    }
    
    setPasswordError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    const result = await signup(name.trim(), email.trim(), password, role);
    if (result === 'signed-in') navigate('/dashboard');
    if (result === 'check-email') setCheckEmail(true);
  };

  if (checkEmail) {
    return (
      <div className="max-w-md w-full space-y-4 p-6 bg-white rounded-xl shadow-md text-center" role="status">
        <h2 className="text-3xl font-bold text-gray-900">Check your email</h2>
        <p className="text-gray-600">We sent a link to {email}. Open it to finish setting up your account. If you already have an account, sign in instead.</p>
        <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">Sign in</Link>
      </div>
    );
  }

  return (
    <div className="max-w-md w-full space-y-8 p-6 bg-white rounded-xl shadow-md">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900">Create your account</h2>
        <p className="mt-2 text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
            Sign in
          </Link>
        </p>
      </div>

      {(error || passwordError) && (
        <div className="bg-error-50 border-l-4 border-error-500 p-4 rounded">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-error-500 mr-3" />
            <p className="text-sm text-error-700">{error || passwordError}</p>
          </div>
          <button 
            onClick={() => {
              clearError();
              setPasswordError('');
            }}
            className="mt-2 text-xs text-error-700 hover:text-error-600 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <label htmlFor="name" className="form-label">
              Full name
            </label>
            <input
              id="name"
              name="name"
              maxLength={80}
              type="text"
              autoComplete="name"
              required
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
            />
          </div>
          
          <div>
            <label htmlFor="email" className="form-label">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          
          <div>
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
            />
          </div>
          
          <div>
            <label htmlFor="confirm-password" className="form-label">
              Confirm password
            </label>
            <input
              id="confirm-password"
              name="confirm-password"
              type="password"
              autoComplete="new-password"
              required
              className="input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="********"
            />
          </div>
          
          <div>
            <label className="form-label">I am a</label>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={role === 'creator'}
                className={`border rounded-md text-center py-2 cursor-pointer transition-colors ${
                  role === 'creator'
                    ? 'bg-primary-50 border-primary-600 text-primary-700'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
                onClick={() => setRole('creator')}
              >
                <span className="font-medium">Creator</span>
                <p className="text-xs mt-1 text-gray-500">I have an idea to fund</p>
              </button>
              <button
                type="button"
                aria-pressed={role === 'investor'}
                className={`border rounded-md text-center py-2 cursor-pointer transition-colors ${
                  role === 'investor'
                    ? 'bg-primary-50 border-primary-600 text-primary-700'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
                onClick={() => setRole('investor')}
              >
                <span className="font-medium">Investor</span>
                <p className="text-xs mt-1 text-gray-500">I want to meet creators</p>
              </button>
            </div>
          </div>
        </div>

        <p className="text-sm text-gray-600">
          We store your name, email, ideas and messages to run the site. Other members see your name, never your email. To delete your account, write to{' '}
          <a href="mailto:info@ooaktech.com" className="text-primary-600 underline">info@ooaktech.com</a>.
        </p>

        <div>
          <button
            type="submit"
            className="btn btn-primary w-full py-2.5"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <Loader className="h-5 w-5 mr-2 animate-spin" />
                Creating account...
              </span>
            ) : (
              'Create account'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SignupForm;