import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, ArrowLeft, ArrowRight, X } from 'lucide-react';
import api from '../services/api';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    order_id: '',
    product_name: '',
    customer_id: '',
    original_weight: '',
    order_date: ''
  });

  const [formError, setFormError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/orders', {
        params: { page, limit, search }
      });
      setOrders(response.data.orders);
      setTotal(response.data.total);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch orders data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, search]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleOpenCreate = () => {
    setFormData({
      order_id: '',
      product_name: '',
      customer_id: '',
      original_weight: '',
      order_date: new Date().toISOString().split('T')[0]
    });
    setFormError('');
    setShowCreateModal(true);
  };

  const handleOpenEdit = (order) => {
    setSelectedOrder(order);
    setFormData({
      order_id: order.order_id,
      product_name: order.product_name,
      customer_id: order.customer_id,
      original_weight: order.original_weight,
      order_date: new Date(order.order_date).toISOString().split('T')[0]
    });
    setFormError('');
    setShowEditModal(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setActionLoading(true);

    try {
      await api.post('/orders', formData);
      setShowCreateModal(false);
      fetchOrders();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create order.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setActionLoading(true);

    try {
      await api.put(`/orders/${selectedOrder.id}`, {
        product_name: formData.product_name,
        customer_id: formData.customer_id,
        original_weight: formData.original_weight,
        order_date: formData.order_date
      });
      setShowEditModal(false);
      fetchOrders();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update order.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm('Confirm order deletion? Linked returns and alerts will be removed.')) {
      return;
    }

    try {
      await api.delete(`/orders/${orderId}`);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete order.');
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
            placeholder="Search orders..."
            value={search}
            onChange={handleSearchChange}
            className="w-full pl-8 pr-3 py-1.5 border border-slate-250 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
          />
        </div>

        {/* Create Action */}
        <button
          onClick={handleOpenCreate}
          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 transition-none flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Log Order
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
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Product Name</th>
                <th className="px-4 py-3">Customer ID</th>
                <th className="px-4 py-3">Original Weight</th>
                <th className="px-4 py-3">Order Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 dark:divide-slate-800">
              {loading ? (
                [1, 2, 3].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-3"><div className="h-3.5 bg-slate-100 dark:bg-slate-800 w-16 rounded"></div></td>
                    <td className="px-4 py-3"><div className="h-3.5 bg-slate-100 dark:bg-slate-800 w-32 rounded"></div></td>
                    <td className="px-4 py-3"><div className="h-3.5 bg-slate-100 dark:bg-slate-800 w-20 rounded"></div></td>
                    <td className="px-4 py-3"><div className="h-3.5 bg-slate-100 dark:bg-slate-800 w-12 rounded"></div></td>
                    <td className="px-4 py-3"><div className="h-3.5 bg-slate-100 dark:bg-slate-800 w-20 rounded"></div></td>
                    <td className="px-4 py-3 text-right"><div className="h-5 bg-slate-100 dark:bg-slate-800 w-10 rounded ml-auto"></div></td>
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-xs text-slate-400 font-mono">
                    No orders registered.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-850/40">
                    <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white table-num">{order.order_id}</td>
                    <td className="px-4 py-2.5 text-slate-700 dark:text-slate-350">{order.product_name}</td>
                    <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 font-mono">{order.customer_id}</td>
                    <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300 font-semibold table-num">{order.original_weight} lbs</td>
                    <td className="px-4 py-2.5 text-slate-500 dark:text-slate-450 table-num">
                      {new Date(order.order_date).toLocaleDateString(undefined, { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </td>
                    <td className="px-4 py-2.5 text-right space-x-1.5">
                      <button
                        onClick={() => handleOpenEdit(order)}
                        title="Edit Order"
                        className="p-1 inline-flex text-slate-455 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(order.id)}
                        title="Delete Order"
                        className="p-1 inline-flex text-slate-455 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-455"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Toolbar */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/10">
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              Page {page} of {totalPages} ({total} total orders)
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

      {/* CREATE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded dark:bg-slate-900 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">Log Shipment Order</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-4 space-y-3">
              {formError && (
                <div className="p-2 bg-rose-50 text-rose-700 text-[10px] font-semibold rounded dark:bg-rose-950/20 dark:text-rose-455">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Order ID</label>
                <input
                  type="text"
                  required
                  value={formData.order_id}
                  onChange={(e) => setFormData({ ...formData, order_id: e.target.value })}
                  placeholder="e.g. ORD-1092"
                  className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Product Name</label>
                <input
                  type="text"
                  required
                  value={formData.product_name}
                  onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                  placeholder="e.g. Headphones"
                  className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Customer ID</label>
                  <input
                    type="text"
                    required
                    value={formData.customer_id}
                    onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                    placeholder="e.g. CUST-55"
                    className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Weight (lbs)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={formData.original_weight}
                    onChange={(e) => setFormData({ ...formData, original_weight: e.target.value })}
                    placeholder="e.g. 1.25"
                    className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Order Date</label>
                <input
                  type="date"
                  required
                  value={formData.order_date}
                  onChange={(e) => setFormData({ ...formData, order_date: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 border border-slate-200 rounded text-xs font-semibold text-slate-700 dark:border-slate-800 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-semibold dark:bg-slate-100 dark:text-slate-900 disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : 'Save'}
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
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">Edit Shipment Order</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600">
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
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-400">Order ID (ReadOnly)</label>
                <input
                  type="text"
                  disabled
                  value={formData.order_id}
                  className="w-full px-3 py-1.5 border border-slate-250 bg-slate-50 rounded dark:bg-slate-850 dark:border-slate-800 text-slate-455 cursor-not-allowed text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Product Name</label>
                <input
                  type="text"
                  required
                  value={formData.product_name}
                  onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                  placeholder="e.g. Headphones"
                  className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Customer ID</label>
                  <input
                    type="text"
                    required
                    value={formData.customer_id}
                    onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                    placeholder="e.g. CUST-55"
                    className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Weight (lbs)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={formData.original_weight}
                    onChange={(e) => setFormData({ ...formData, original_weight: e.target.value })}
                    placeholder="e.g. 1.25"
                    className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500">Order Date</label>
                <input
                  type="date"
                  required
                  value={formData.order_date}
                  onChange={(e) => setFormData({ ...formData, order_date: e.target.value })}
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

export default Orders;
