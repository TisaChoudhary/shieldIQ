import React, { useState } from 'react';
import { User, KeyRound, CheckCircle } from 'lucide-react';
import api from '../services/api';

const Profile = () => {
  const cachedUser = JSON.parse(localStorage.getItem('user') || '{}');
  const [name, setName] = useState(cachedUser.name || '');
  const [email] = useState(cachedUser.email || '');
  
  // Password updates
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await api.put('/auth/profile', { name });
      const updatedUser = response.data.user;
      localStorage.setItem('user', JSON.stringify(updatedUser));
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
      }
      setSuccess('Store details updated successfully.');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to update profile settings.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmNewPassword) {
      return setError('New passwords do not match.');
    }

    if (newPassword.length < 6) {
      return setError('New password must be at least 6 characters long.');
    }

    setLoading(true);

    try {
      const response = await api.put('/auth/profile', {
        name,
        currentPassword,
        newPassword
      });

      const updatedUser = response.data.user;
      localStorage.setItem('user', JSON.stringify(updatedUser));
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
      }

      setSuccess('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to change password. Verify current password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      
      {/* Response Messages */}
      {success && (
        <div className="p-3 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/40 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          {success}
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 text-rose-700 text-xs font-semibold rounded border border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/50">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Left Column Profile info summary */}
        <div className="p-5 bg-white border border-slate-200 rounded dark:bg-slate-900 dark:border-slate-800 text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-sm bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center text-2xl font-bold border border-slate-200 dark:border-slate-700">
            {name ? name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{name}</h3>
            <span className="text-xs text-slate-400 block font-mono mt-0.5">{email}</span>
          </div>
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-left space-y-1.5">
            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Store Specifications</span>
            <div className="text-[11px] text-slate-500 space-y-1 font-mono">
              <p>Status: <span className="text-emerald-600 font-bold">Active</span></p>
              <p>Created: {new Date(cachedUser.createdAt || Date.now()).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}</p>
            </div>
          </div>
        </div>

        {/* Right Column Fields form */}
        <div className="md:col-span-2 space-y-5">
          
          {/* Profile Name update */}
          <form onSubmit={handleProfileSubmit} className="p-5 bg-white border border-slate-200 rounded dark:bg-slate-900 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <User className="w-4 h-4 text-slate-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">General Settings</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Email Address (ReadOnly)</label>
                <input
                  type="email"
                  disabled
                  value={email}
                  className="w-full px-3 py-1.5 border border-slate-200 bg-slate-50 rounded text-slate-400 text-xs cursor-not-allowed dark:bg-slate-850 dark:border-slate-800"
                />
              </div>
              
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Seller Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={loading}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 transition-none disabled:opacity-50"
              >
                Save General Settings
              </button>
            </div>
          </form>

          {/* Password Reset update */}
          <form onSubmit={handlePasswordSubmit} className="p-5 bg-white border border-slate-200 rounded dark:bg-slate-900 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <KeyRound className="w-4 h-4 text-slate-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">Change Credentials Password</h3>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autocomplete="current-password"
                placeholder="Enter current password"
                className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs text-slate-800 dark:text-slate-200"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autocomplete="new-password"
                  placeholder="At least 6 characters"
                  className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs text-slate-800 dark:text-slate-200"
                />
              </div>
              
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  autocomplete="new-password"
                  placeholder="Match password above"
                  className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={loading}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 transition-none disabled:opacity-50"
              >
                Change Password
              </button>
            </div>
          </form>

        </div>
      </div>

    </div>
  );
};

export default Profile;
