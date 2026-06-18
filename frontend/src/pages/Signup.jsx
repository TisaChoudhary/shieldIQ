import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, User, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import api from '../services/api';

const Signup = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    if (password.length < 6) {
      return setError('Password must be at least 6 characters long');
    }

    setLoading(true);

    try {
      const response = await api.post('/auth/signup', { name, email, password });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        'Registration failed. Check network or backend status.'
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
            Register Seller Store
          </h2>
        </div>

        {/* Dynamic Alerts */}
        {error && (
          <div className="mt-4 p-2 bg-rose-50 text-rose-700 text-xs font-semibold rounded border border-rose-250 dark:bg-rose-950/20 dark:text-rose-455 dark:border-rose-900/50 text-center">
            {error}
          </div>
        )}

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          
          {/* Seller Name */}
          <div>
            <label className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-400">Seller Name / Store</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs text-slate-800 dark:text-slate-200"
                placeholder="Acme Stores Inc."
              />
            </div>
          </div>

          {/* Email Address */}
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
                className="w-full pl-8 pr-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs text-slate-800 dark:text-slate-200"
                placeholder="admin@acme.com"
              />
            </div>
          </div>

          {/* Password */}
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
                autoComplete="new-password"
                className="w-full pl-8 pr-8 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs text-slate-800 dark:text-slate-200"
                placeholder="At least 6 characters"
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

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-400">Confirm Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                className="w-full pl-8 pr-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs text-slate-800 dark:text-slate-200"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded text-xs transition-none dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 disabled:opacity-50"
          >
            {loading ? 'Creating store account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-[10px] text-slate-450 text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-slate-900 dark:text-slate-350 hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;
