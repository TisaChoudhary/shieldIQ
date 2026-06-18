import React, { useEffect, useState } from 'react';
import { Search, Filter, AlertOctagon, Scale, ShieldAlert, ArrowRight } from 'lucide-react';
import api from '../services/api';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filters
  const [riskLevel, setRiskLevel] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const response = await api.get('/alerts', {
        params: { riskLevel, status, search }
      });
      setAlerts(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch fraud alerts data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [riskLevel, status, search]);

  const handleStatusChange = async (alertId, newStatus) => {
    try {
      await api.put(`/alerts/${alertId}`, { status: newStatus });
      // Refresh alert status list
      fetchAlerts();
    } catch (err) {
      console.error(err);
      alert('Failed to update alert status.');
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'High Risk':
        return 'text-rose-600 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-950/20 dark:border-rose-900/40';
      case 'Medium Risk':
        return 'text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-950/20 dark:border-amber-900/40';
      case 'Low Risk':
        return 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/20 dark:border-emerald-900/40';
      default:
        return 'text-slate-600 bg-slate-50 border-slate-200 dark:text-slate-400 dark:bg-slate-800 dark:border-slate-700';
    }
  };

  const getScoreColorClass = (score) => {
    if (score >= 71) return 'bg-rose-500';
    if (score >= 31) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-6">
      
      {/* Filtering Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-slate-200 dark:bg-slate-900 dark:border-slate-800 glass-panel">
        
        {/* Search */}
        <div className="relative md:col-span-2">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            placeholder="Search alerts by linked Order ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm"
          />
        </div>

        {/* Filter Risk */}
        <div className="relative">
          <select
            value={riskLevel}
            onChange={(e) => setRiskLevel(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm text-slate-700 dark:text-slate-300"
          >
            <option value="">All Risk Tiers</option>
            <option value="High Risk">High Risk</option>
            <option value="Medium Risk">Medium Risk</option>
            <option value="Low Risk">Low Risk</option>
          </select>
        </div>

        {/* Filter Status */}
        <div className="relative">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-indigo-500 text-sm text-slate-700 dark:text-slate-300"
          >
            <option value="">All Statuses</option>
            <option value="Pending Review">Pending Review</option>
            <option value="Flagged Fraudulent">Flagged Fraudulent</option>
            <option value="Approved Return">Approved Return</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Alerts Feed */}
      {error && (
        <div className="p-4 bg-rose-50 text-rose-700 text-center rounded-xl border border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/40">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="p-6 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl animate-pulse space-y-4">
              <div className="flex justify-between items-center">
                <div className="h-6 bg-slate-200 dark:bg-slate-800 w-36 rounded-full"></div>
                <div className="h-6 bg-slate-200 dark:bg-slate-800 w-24 rounded-full"></div>
              </div>
              <div className="h-4 bg-slate-200 dark:bg-slate-800 w-2/3 rounded"></div>
              <div className="h-12 bg-slate-100 dark:bg-slate-850 rounded"></div>
            </div>
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200 rounded-xl dark:bg-slate-900 dark:border-slate-800 glass-panel text-slate-400">
          No return fraud alerts match the selected filter criteria.
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div 
              key={alert.id} 
              className={`p-6 bg-white border rounded-xl shadow-sm dark:bg-slate-900 dark:border-slate-800 glass-panel animate-fade-in transition-all duration-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-6
                ${alert.status === 'Resolved' ? 'opacity-65' : ''}
              `}
            >
              {/* Alert Meta Description */}
              <div className="flex-1 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${getRiskColor(alert.risk_level)}`}>
                    <AlertOctagon className="w-3.5 h-3.5" />
                    {alert.risk_level}
                  </span>
                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 font-mono">
                    {alert.order_id}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    &bull; {new Date(alert.created_at).toLocaleDateString(undefined, { 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                <h4 className="text-base font-bold text-slate-950 dark:text-white truncate">
                  {alert.product_name} <span className="text-xs font-normal text-slate-500 font-mono">({alert.customer_id})</span>
                </h4>

                <p className="text-sm text-slate-600 dark:text-slate-350 leading-relaxed">
                  {alert.reason}
                </p>

                {/* Score visualization slider */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-400">Fraud Score:</span>
                  <div className="w-48 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${getScoreColorClass(alert.fraud_score)}`} style={{ width: `${alert.fraud_score}%` }}></div>
                  </div>
                  <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">{alert.fraud_score} / 100</span>
                </div>
              </div>

              {/* Weight Comparison & Action Box */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 pt-4 md:pt-0 md:pl-6">
                
                {/* Weight Compare mini-widget */}
                <div className="flex items-center justify-around gap-4 bg-slate-50/60 p-3 rounded-lg dark:bg-slate-950/20 border border-slate-200/50 dark:border-slate-800/40 text-center">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Shipped Wt.</span>
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{alert.original_weight} lbs</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Returned Wt.</span>
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{alert.returned_weight} lbs</span>
                  </div>
                </div>

                {/* Status Resolution dropdown */}
                <div className="flex flex-col gap-1.5 min-w-[160px]">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Resolution Status</span>
                  <select
                    value={alert.status}
                    onChange={(e) => handleStatusChange(alert.id, e.target.value)}
                    className="px-3 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm font-semibold rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer
                      theme-select text-slate-800 dark:text-slate-200
                    "
                  >
                    <option value="Pending Review">Pending Review</option>
                    <option value="Flagged Fraudulent">Flagged Fraudulent</option>
                    <option value="Approved Return">Approved Return</option>
                    <option value="Resolved">Resolved (Safe)</option>
                  </select>
                </div>

              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default Alerts;
