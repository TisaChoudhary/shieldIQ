import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, ArrowLeft, ArrowRight, X } from 'lucide-react';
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
    setPage(1);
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
    if (!window.confirm('Delete return record? Cascade will remove associated alert.')) {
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
        return 'text-red-700 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-950/20 dark:border-red-900/40';
      case 'Medium Risk':
        return 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-950/20 dark:border-amber-900/40';
      case 'Low Risk':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/20 dark:border-emerald-900/40';
      default:
        return 'text-slate-700 bg-slate-50 border-slate-200 dark:text-slate-400 dark:bg-slate-800 dark:border-slate-700';
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-4">
      
      {/* Search & Actions Header */}
      <div className="flex justify-between items-center gap-4 bg-white p-3 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search returns..."
            value={search}
            onChange={handleSearchChange}
            className="w-full pl-8 pr-3 py-1.5 border border-slate-250 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
          />
        </div>

        {/* Add Action */}
        <button
          onClick={handleOpenAdd}
          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 transition-none flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Log Return Package
        </button>
      </div>

      {/* Main Table Panel */}
      <div className="bg-white border border-slate-200 rounded dark:bg-slate-900 dark:border-slate-800 overflow-hidden">
        
        {error && (
          <div className="p-3 bg-rose-50 text-rose-700 text-center text-xs font-semibold dark:bg-rose-950/20 dark:text-rose-455 border-b border-rose-200 dark:border-rose-900/40">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:bg-slate-800/40 dark:border-slate-800">
                <th className="px-4 py-3">Return ID</th>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Product Name</th>
                <th className="px-4 py-3">Shipped Wt.</th>
                <th className="px-4 py-3">Returned Wt.</th>
                <th className="px-4 py-3">Risk Level</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 dark:divide-slate-800">
              {loading ? (
                [1, 2, 3].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-3"><div className="h-3.5 bg-slate-100 dark:bg-slate-800 w-16 rounded"></div></td>
                    <td className="px-4 py-3"><div className="h-3.5 bg-slate-100 dark:bg-slate-800 w-16 rounded"></div></td>
                    <td className="px-4 py-3"><div className="h-3.5 bg-slate-100 dark:bg-slate-800 w-28 rounded"></div></td>
                    <td className="px-4 py-3"><div className="h-3.5 bg-slate-100 dark:bg-slate-800 w-12 rounded"></div></td>
                    <td className="px-4 py-3"><div className="h-3.5 bg-slate-100 dark:bg-slate-800 w-12 rounded"></div></td>
                    <td className="px-4 py-3"><div className="h-5 bg-slate-100 dark:bg-slate-800 w-16 rounded"></div></td>
                    <td className="px-4 py-3"><div className="h-3.5 bg-slate-100 dark:bg-slate-800 w-14 rounded"></div></td>
                    <td className="px-4 py-3 text-right"><div className="h-5 bg-slate-100 dark:bg-slate-800 w-10 rounded ml-auto"></div></td>
                  </tr>
                ))
              ) : returns.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-4 py-8 text-center text-xs text-slate-400 font-mono">
                    No return claims processed.
                  </td>
                </tr>
              ) : (
                returns.map((ret) => {
                  const mismatch = ret.original_weight > 0 
                    ? Math.round(Math.abs((ret.original_weight - ret.returned_weight) / ret.original_weight) * 10000) / 100
                    : 0;
                  return (
                    <tr key={ret.id} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-850/40">
                      <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white table-num">{ret.return_id}</td>
                      <td className="px-4 py-2.5 text-indigo-650 font-semibold font-mono table-num">{ret.order_id}</td>
                      <td className="px-4 py-2.5 text-slate-700 dark:text-slate-350">{ret.product_name}</td>
                      <td className="px-4 py-2.5 text-slate-550 text-slate-400 font-mono table-num">{ret.original_weight} lbs</td>
                      <td className="px-4 py-2.5 text-slate-700 dark:text-slate-200 font-semibold table-num">{ret.returned_weight} lbs</td>
                      <td className="px-4 py-2.5">
                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] text-[10px] font-semibold border ${getRiskBadge(ret.risk_level)}`}>
                          {ret.risk_level}
                          {mismatch >= 8 && <span className="font-bold">({mismatch}%)</span>}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className={`text-[10px] font-semibold
                          ${ret.alert_status === 'Pending Review' ? 'text-amber-600' : ''}
                          ${ret.alert_status === 'Flagged Fraudulent' ? 'text-rose-600 font-bold' : ''}
                          ${ret.alert_status === 'Approved Return' ? 'text-emerald-600' : ''}
                          ${ret.alert_status === 'Resolved' ? 'text-slate-450 line-through' : ''}
                        `}>
                          {ret.alert_status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right space-x-1.5">
                        <button
                          onClick={() => handleOpenEdit(ret)}
                          title="Edit Weight"
                          className="p-1 inline-flex text-slate-455 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(ret.id)}
                          title="Delete Return"
                          className="p-1 inline-flex text-slate-455 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-455"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/10">
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              Page {page} of {totalPages} ({total} total returns)
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={page === 1}
                onClick={() => setPage(prev => Math.max(1, prev - 1))}
                className="p-1 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
                className="p-1 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ADD MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded dark:bg-slate-900 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">Log Return Package</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-650">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-4 space-y-3">
              {formError && (
                <div className="p-2 bg-rose-50 text-rose-700 text-[10px] font-semibold rounded dark:bg-rose-950/20 dark:text-rose-455">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Return Scan Code</label>
                <input
                  type="text"
                  required
                  value={formData.return_id}
                  onChange={(e) => setFormData({ ...formData, return_id: e.target.value })}
                  placeholder="e.g. RET-9092"
                  className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Linked Order ID</label>
                <input
                  type="text"
                  required
                  value={formData.order_id}
                  onChange={(e) => setFormData({ ...formData, order_id: e.target.value })}
                  placeholder="e.g. ORD-9801"
                  className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Returned Weight (lbs)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={formData.returned_weight}
                  onChange={(e) => setFormData({ ...formData, returned_weight: e.target.value })}
                  placeholder="e.g. 1.20"
                  className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Return Date</label>
                <input
                  type="date"
                  required
                  value={formData.return_date}
                  onChange={(e) => setFormData({ ...formData, return_date: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 border border-slate-200 rounded text-xs font-semibold text-slate-700 dark:border-slate-800 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-semibold dark:bg-slate-100 dark:text-slate-900 disabled:opacity-50"
                >
                  {actionLoading ? 'Analyzing...' : 'Log & Analyze'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded dark:bg-slate-900 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">Edit Return Record</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-650">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-4 space-y-3">
              {formError && (
                <div className="p-2 bg-rose-50 text-rose-700 text-[10px] font-semibold rounded dark:bg-rose-950/20 dark:text-rose-455">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-400">Return ID (ReadOnly)</label>
                <input
                  type="text"
                  disabled
                  value={formData.return_id}
                  className="w-full px-3 py-1.5 border border-slate-250 bg-slate-50 rounded dark:bg-slate-850 dark:border-slate-800 text-slate-455 cursor-not-allowed text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-400">Linked Order ID (ReadOnly)</label>
                <input
                  type="text"
                  disabled
                  value={formData.order_id}
                  className="w-full px-3 py-1.5 border border-slate-250 bg-slate-50 rounded dark:bg-slate-855 dark:border-slate-800 text-slate-455 cursor-not-allowed text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Returned Weight (lbs)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={formData.returned_weight}
                  onChange={(e) => setFormData({ ...formData, returned_weight: e.target.value })}
                  placeholder="e.g. 1.20"
                  className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Return Date</label>
                <input
                  type="date"
                  required
                  value={formData.return_date}
                  onChange={(e) => setFormData({ ...formData, return_date: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-3 py-1.5 border border-slate-200 rounded text-xs font-semibold text-slate-700 dark:border-slate-800 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-semibold dark:bg-slate-100 dark:text-slate-900 disabled:opacity-50"
                >
                  {actionLoading ? 'Updating...' : 'Update'}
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
