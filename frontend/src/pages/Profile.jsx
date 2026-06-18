import React, { useState } from 'react';
import { User, ShieldAlert, KeyRound, CheckCircle } from 'lucide-react';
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
      
      // Update local storage
      const updatedUser = response.data.user;
      localStorage.setItem('user', JSON.stringify(updatedUser));
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
      }
      
      setSuccess('Profile details updated successfully.');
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

      // Update local storage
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
      setError(err.response?.data?.message || 'Failed to change password. Make sure current password is correct.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Response Messages */}
      {success && (
        <div className="p-4 bg-emerald-50 text-emerald-700 text-sm font-semibold rounded-xl border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/40 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          {success}
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 text-rose-700 text-sm font-semibold rounded-xl border border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/50">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column Profile info summary */}
        <div className="p-6 bg-white border border-slate-200 rounded-xl dark:bg-slate-900 dark:border-slate-800 shadow-sm glass-panel text-center space-y-4">
          <div className="mx-auto w-20 h-20 rounded-full bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-3xl font-extrabold shadow-inner">
            {name ? name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{name}</h3>
            <span className="text-xs text-slate-400 font-medium block">{email}</span>
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-left space-y-2">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Account Specifications</span>
            <div className="text-xs text-slate-500 space-y-1">
              <p>Platform status: <span className="text-emerald-500 font-semibold">Active</span></p>
              <p>Member Since: {new Date(cachedUser.createdAt || Date.now()).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}</p>
            </div>
          </div>
        </div>

        {/* Right Column Fields form */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Profile Name update */}
          <form onSubmit={handleProfileSubmit} className="p-6 bg-white border border-slate-200 rounded-xl dark:bg-slate-900 dark:border-slate-800 shadow-sm glass-panel space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <User className="w-5 h-5 text-indigo-500" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Account Settings</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-400">Email Address (ReadOnly)</label>
                <input
                  type="email"
                  disabled
                  value={email}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg dark:bg-slate-850 dark:border-slate-800 text-slate-400 text-sm cursor-not-allowed"
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-400">Seller Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition disabled:opacity-50"
              >
                Save General Settings
              </button>
            </div>
          </form>

          {/* Password Reset update */}
          <form onSubmit={handlePasswordSubmit} className="p-6 bg-white border border-slate-200 rounded-xl dark:bg-slate-900 dark:border-slate-800 shadow-sm glass-panel space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <KeyRound className="w-5 h-5 text-indigo-500" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Change Credentials Password</h3>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-400">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autocomplete="current-password"
                placeholder="Enter current password"
                className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm text-slate-800 dark:text-slate-200"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-400">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autocomplete="new-password"
                  placeholder="At least 6 characters"
                  className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm text-slate-800 dark:text-slate-200"
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-400">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  autocomplete="new-password"
                  placeholder="Match password above"
                  className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition disabled:opacity-50"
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
