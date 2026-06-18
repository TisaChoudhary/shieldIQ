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
      
      // Store credentials
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      // Redirect
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        'Registration failed. Please try again or check backend service.'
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
            Create your seller account
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Or{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300">
              sign in to an existing account
            </Link>
          </p>
        </div>

        {/* Dynamic Alerts */}
        {error && (
          <div className="p-3 bg-rose-50 text-rose-700 text-sm font-semibold rounded-lg border border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/50 text-center">
            {error}
          </div>
        )}

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="space-y-4">
            
            {/* Full Name */}
            <div>
              <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">Company / Seller Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm"
                  placeholder="Acme Store Inc."
                />
              </div>
            </div>

            {/* Email Address */}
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
                  placeholder="billing@acme.com"
                />
              </div>
            </div>

            {/* Password */}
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
                  autocomplete="new-password"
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

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">Confirm Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autocomplete="new-password"
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400">
            By signing up, you agree to our Terms of Service and weight threshold security protocols.
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 flex items-center justify-center gap-2 shadow hover:shadow-md disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Signup;
