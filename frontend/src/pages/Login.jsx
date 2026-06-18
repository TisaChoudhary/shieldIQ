import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldAlert, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import api from '../services/api';

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  useEffect(() => {
    // Check if redirecting from expired token session
    if (searchParams.get('expired')) {
      setInfoMessage('Your session has expired. Please log in again.');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      
      // Save credentials to local storage
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      // Redirect
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        'Unable to connect. Please check your credentials or backend status.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 sm:px-6 transition-colors duration-200">
      <div className="max-w-md w-full space-y-8 p-8 bg-white border border-slate-200 rounded-2xl dark:bg-slate-900 dark:border-slate-800 shadow-xl glass-panel">
        
        {/* Header / Brand */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400 justify-center">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <span className="text-2xl tracking-tight text-slate-800 dark:text-white">ShieldIQ</span>
          </Link>
          <h2 className="mt-6 text-3xl font-extrabold text-slate-950 dark:text-white">
            Log in to your account
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Or{' '}
            <Link to="/signup" className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300">
              create a new seller account
            </Link>
          </p>
        </div>

        {/* Dynamic Alerts */}
        {error && (
          <div className="p-3 bg-rose-50 text-rose-700 text-sm font-semibold rounded-lg border border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/50 text-center">
            {error}
          </div>
        )}

        {infoMessage && (
          <div className="p-3 bg-amber-50 text-amber-700 text-sm font-semibold rounded-lg border border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/50 text-center">
            {infoMessage}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autocomplete="current-password"
                  className="w-full pl-10 pr-10 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-500"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Remember & Recovery links */}
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400 cursor-pointer">
              <input type="checkbox" className="rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer border-slate-200 dark:border-slate-800 dark:bg-slate-950" />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300">
              Forgot password?
            </Link>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 flex items-center justify-center gap-2 shadow hover:shadow-md disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 pt-4 border-t border-slate-100 dark:border-slate-800">
          Demo login: <span className="font-medium text-indigo-500">seller@shieldiq.com</span> / <span className="font-medium text-indigo-500">password123</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
