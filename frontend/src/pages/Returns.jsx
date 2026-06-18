import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, ArrowLeft, ArrowRight, X, ShieldAlert } from 'lucide-react';
import api from '../services/api';

const Returns = () => {
  const [returns, setReturns] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    return_id: '',
    order_id: '',
    returned_weight: '',
    return_date: ''
  });

  const [formError, setFormError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchReturns = async () => {
    setLoading(true);
    try {
      const response = await api.get('/returns', {
        params: { page, limit, search }
      });
      setReturns(response.data.returns);
      setTotal(response.data.total);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch returns data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, [page, search]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1); // Reset page to 1 on new search
  };

  const handleOpenAdd = () => {
    setFormData({
      return_id: '',
      order_id: '',
      returned_weight: '',
      return_date: new Date().toISOString().split('T')[0]
    });
    setFormError('');
    setShowAddModal(true);
  };

  const handleOpenEdit = (ret) => {
    setSelectedReturn(ret);
    setFormData({
      return_id: ret.return_id,
      order_id: ret.order_id,
      returned_weight: ret.returned_weight,
      return_date: new Date(ret.return_date).toISOString().split('T')[0]
    });
    setFormError('');
    setShowEditModal(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setActionLoading(true);

    try {
      await api.post('/returns', formData);
      setShowAddModal(false);
      fetchReturns();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to register return package.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setActionLoading(true);

    try {
      await api.put(`/returns/${selectedReturn.id}`, {
        returned_weight: formData.returned_weight,
        return_date: formData.return_date
      });
      setShowEditModal(false);
      fetchReturns();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update return package.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (returnId) => {
    if (!window.confirm('Are you sure you want to delete this return package? The corresponding fraud alert will also be deleted.')) {
      return;
    }

    try {
      await api.delete(`/returns/${returnId}`);
      fetchReturns();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete return.');
    }
  };

  const getRiskBadge = (risk) => {
    switch (risk) {
      case 'High Risk':
        return 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/50';
      case 'Medium Risk':
        return 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/50';
      case 'Low Risk':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50';
      default:
        return 'bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      
      {/* Search & Actions Header */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 dark:bg-slate-900 dark:border-slate-800 glass-panel">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            placeholder="Search return scan IDs, linked order IDs..."
            value={search}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm"
          />
        </div>

        {/* Add Action */}
        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition flex items-center justify-center gap-1.5 shadow"
        >
          <Plus className="w-4 h-4" /> Log Return Package
        </button>
      </div>

      {/* Main Table Panel */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm dark:bg-slate-900 dark:border-slate-800 glass-panel overflow-hidden">
        
        {error && (
          <div className="p-4 bg-rose-50 text-rose-700 text-center dark:bg-rose-950/20 dark:text-rose-400 border-b border-rose-200 dark:border-rose-900/40">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase text-slate-500 tracking-wider dark:bg-slate-800/40 dark:border-slate-800">
                <th className="px-6 py-4">Return ID</th>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Product Name</th>
                <th className="px-6 py-4">Shipped Wt.</th>
                <th className="px-6 py-4">Returned Wt.</th>
                <th className="px-6 py-4">Risk Level</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {loading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-4 bg-slate-200 dark:bg-slate-800 w-20 rounded"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-slate-200 dark:bg-slate-800 w-20 rounded"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-slate-200 dark:bg-slate-800 w-32 rounded"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-slate-200 dark:bg-slate-800 w-16 rounded"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-slate-200 dark:bg-slate-800 w-16 rounded"></div></td>
                    <td className="px-6 py-4"><div className="h-6 bg-slate-200 dark:bg-slate-800 w-20 rounded-full"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-slate-200 dark:bg-slate-800 w-16 rounded"></div></td>
                    <td className="px-6 py-4 text-right"><div className="h-6 bg-slate-200 dark:bg-slate-800 w-12 rounded ml-auto"></div></td>
                  </tr>
                ))
              ) : returns.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-slate-400 dark:text-slate-500">
                    No returns logged. Click "Log Return Package" to analyze a return box.
                  </td>
                </tr>
              ) : (
                returns.map((ret) => {
                  const mismatch = ret.original_weight > 0 
                    ? Math.round(Math.abs((ret.original_weight - ret.returned_weight) / ret.original_weight) * 10000) / 100
                    : 0;
                  return (
                    <tr key={ret.id} className="text-sm hover:bg-slate-50/50 dark:hover:bg-slate-850/40 transition">
                      <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">{ret.return_id}</td>
                      <td className="px-6 py-4 text-indigo-600 dark:text-indigo-400 font-semibold">{ret.order_id}</td>
                      <td className="px-6 py-4 text-slate-700 dark:text-slate-300">{ret.product_name}</td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-mono text-xs">{ret.original_weight} lbs</td>
                      <td className="px-6 py-4 text-slate-700 dark:text-slate-200 font-semibold">{ret.returned_weight} lbs</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${getRiskBadge(ret.risk_level)}`}>
                          {ret.risk_level}
                          {mismatch >= 8 && <span className="text-[10px] font-bold">({mismatch}%)</span>}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-semibold
                          ${ret.alert_status === 'Pending Review' ? 'text-amber-500' : ''}
                          ${ret.alert_status === 'Flagged Fraudulent' ? 'text-rose-500 font-bold' : ''}
                          ${ret.alert_status === 'Approved Return' ? 'text-emerald-500' : ''}
                          ${ret.alert_status === 'Resolved' ? 'text-slate-400 line-through' : ''}
                        `}>
                          {ret.alert_status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEdit(ret)}
                          title="Edit Weight / Date"
                          className="p-1.5 inline-flex bg-slate-100 dark:bg-slate-850 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-400 rounded transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(ret.id)}
                          title="Delete Return"
                          className="p-1.5 inline-flex bg-slate-100 dark:bg-slate-850 text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 rounded transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Toolbar */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/20">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Showing page {page} of {totalPages} ({total} total return logs)
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage(prev => Math.max(1, prev - 1))}
                className="p-1.5 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
                className="p-1.5 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ADD RETURN MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-2xl dark:bg-slate-900 dark:border-slate-800 glass-panel overflow-hidden animate-fade-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Log Return Package</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-2.5 bg-rose-50 text-rose-700 text-xs font-semibold rounded dark:bg-rose-950/20 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-400">Return ID / Scan Label</label>
                <input
                  type="text"
                  required
                  value={formData.return_id}
                  onChange={(e) => setFormData({ ...formData, return_id: e.target.value })}
                  placeholder="e.g. RET-9092"
                  className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-400">Linked Order ID</label>
                <input
                  type="text"
                  required
                  value={formData.order_id}
                  onChange={(e) => setFormData({ ...formData, order_id: e.target.value })}
                  placeholder="e.g. ORD-9801 (Matches order in system)"
                  className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-400">Returned Package Weight (lbs)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={formData.returned_weight}
                  onChange={(e) => setFormData({ ...formData, returned_weight: e.target.value })}
                  placeholder="e.g. 1.20"
                  className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-400">Return Processed Date</label>
                <input
                  type="date"
                  required
                  value={formData.return_date}
                  onChange={(e) => setFormData({ ...formData, return_date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow disabled:opacity-50"
                >
                  {actionLoading ? 'Analyzing...' : 'Log & Analyze'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT RETURN MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-2xl dark:bg-slate-900 dark:border-slate-800 glass-panel overflow-hidden animate-fade-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Edit Return Record</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-2.5 bg-rose-50 text-rose-700 text-xs font-semibold rounded dark:bg-rose-950/20 dark:text-rose-400">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-slate-400">Return ID (ReadOnly)</label>
                <input
                  type="text"
                  disabled
                  value={formData.return_id}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg dark:bg-slate-850 dark:border-slate-800 text-slate-400 text-sm cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-slate-450 text-slate-400">Linked Order ID (ReadOnly)</label>
                <input
                  type="text"
                  disabled
                  value={formData.order_id}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg dark:bg-slate-850 dark:border-slate-800 text-slate-400 text-sm cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-400">Returned Package Weight (lbs)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={formData.returned_weight}
                  onChange={(e) => setFormData({ ...formData, returned_weight: e.target.value })}
                  placeholder="e.g. 1.20"
                  className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-400">Return Processed Date</label>
                <input
                  type="date"
                  required
                  value={formData.return_date}
                  onChange={(e) => setFormData({ ...formData, return_date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow disabled:opacity-50"
                >
                  {actionLoading ? 'Updating...' : 'Update Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Returns;
