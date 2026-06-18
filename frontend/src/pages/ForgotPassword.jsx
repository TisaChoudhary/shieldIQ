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
    setTimeout(() => {
      setSubmitted(true);
      setLoading(false);
    }, 1200);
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
            Reset Password
          </h2>
        </div>

        {submitted ? (
          <div className="space-y-4 text-center mt-6">
            <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded border border-emerald-250 dark:bg-emerald-950/20 dark:text-emerald-450 dark:border-emerald-900/40">
              Recovery link has been sent to <span className="font-bold">{email}</span>. Check your inbox.
            </div>
            <Link 
              to="/login" 
              className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-350 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </Link>
          </div>
        ) : (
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
                  className="w-full pl-8 pr-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs text-slate-800 dark:text-slate-200"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded text-xs transition-none dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 disabled:opacity-50"
            >
              {loading ? 'Sending link...' : 'Send Recovery Link'}
            </button>

            <div className="text-center">
              <Link 
                to="/login" 
                className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-350 hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
