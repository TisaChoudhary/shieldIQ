import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Mail, ArrowLeft } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call for forgot password
    setTimeout(() => {
      setSubmitted(true);
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 sm:px-6 transition-colors duration-200">
      <div className="max-w-md w-full space-y-8 p-8 bg-white border border-slate-200 rounded-2xl dark:bg-slate-900 dark:border-slate-800 shadow-xl glass-panel animate-fade-in">
        
        {/* Header / Brand */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400 justify-center">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <span className="text-2xl tracking-tight text-slate-800 dark:text-white">ShieldIQ</span>
          </Link>
          <h2 className="mt-6 text-3xl font-extrabold text-slate-950 dark:text-white">
            Reset password
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Enter your account email to receive recovery instructions.
          </p>
        </div>

        {submitted ? (
          <div className="space-y-6 text-center">
            <div className="p-4 bg-emerald-50 text-emerald-800 text-sm font-medium rounded-lg border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/40">
              Recovery instructions have been sent to <span className="font-bold">{email}</span>. Please verify your spam box if it doesn't show in 5 minutes.
            </div>
            <Link 
              to="/login" 
              className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Log In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 flex items-center justify-center gap-2 shadow disabled:opacity-50"
            >
              {loading ? 'Sending Instructions...' : 'Send Reset Link'}
            </button>

            <div className="text-center">
              <Link 
                to="/login" 
                className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Log In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
