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
    if (searchParams.get('expired')) {
      setInfoMessage('Session expired. Please sign in again.');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        'Login failed. Confirm server status and credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 sm:px-6 transition-none">
      <div className="max-w-sm w-full p-6 bg-white border border-slate-200 rounded dark:bg-slate-900 dark:border-slate-800 shadow-none">
        
        {/* Header / Brand */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 font-semibold text-slate-800 dark:text-white justify-center">
            <ShieldAlert className="w-5 h-5 text-slate-900 dark:text-slate-100" />
            <span className="text-sm font-bold tracking-tight">ShieldIQ</span>
          </Link>
          <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
            Sign in to ShieldIQ
          </h2>
        </div>

        {/* Dynamic Alerts */}
        {error && (
          <div className="mt-4 p-2 bg-rose-50 text-rose-700 text-xs font-semibold rounded border border-rose-250 dark:bg-rose-950/20 dark:text-rose-450 dark:border-rose-900/50 text-center">
            {error}
          </div>
        )}

        {infoMessage && (
          <div className="mt-4 p-2 bg-amber-50 text-amber-700 text-xs font-semibold rounded border border-amber-250 dark:bg-amber-950/20 dark:text-amber-450 dark:border-amber-900/50 text-center">
            {infoMessage}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-400">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                placeholder="name@company.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-400">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autocomplete="current-password"
                className="w-full pl-8 pr-8 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Recovery and submit */}
          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 cursor-pointer">
              <input type="checkbox" className="rounded text-slate-900 border-slate-200 dark:border-slate-800 dark:bg-slate-950 cursor-pointer focus:ring-0" />
              <span>Keep me logged in</span>
            </label>
            <Link to="/forgot-password" className="font-semibold text-slate-900 dark:text-slate-350 hover:underline">
              Reset Password
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded text-xs transition-none dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-[10px] text-slate-450 text-slate-400">
          New to ShieldIQ?{' '}
          <Link to="/signup" className="font-semibold text-slate-900 dark:text-slate-350 hover:underline">
            Register store
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
