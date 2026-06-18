import React, { useEffect, useState } from 'react';
import { Search, AlertOctagon, ArrowRight } from 'lucide-react';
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
      fetchAlerts();
    } catch (err) {
      console.error(err);
      alert('Failed to update alert status.');
    }
  };

  const getRiskColor = (risk) => {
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

  const getScoreColorClass = (score) => {
    if (score >= 71) return 'bg-red-500';
    if (score >= 31) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-4">
      
      {/* Filtering Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-white p-3 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded">
        {/* Search */}
        <div className="relative md:col-span-2">
          <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search by order reference ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 border border-slate-250 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs"
          />
        </div>

        {/* Filter Risk */}
        <div>
          <select
            value={riskLevel}
            onChange={(e) => setRiskLevel(e.target.value)}
            className="w-full px-2 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs text-slate-700 dark:text-slate-350 cursor-pointer"
          >
            <option value="">All Risks</option>
            <option value="High Risk">High Risk</option>
            <option value="Medium Risk">Medium Risk</option>
            <option value="Low Risk">Low Risk</option>
          </select>
        </div>

        {/* Filter Status */}
        <div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-2 py-1.5 border border-slate-200 bg-white rounded dark:bg-slate-950 dark:border-slate-800 focus:outline-none focus:border-slate-500 text-xs text-slate-700 dark:text-slate-350 cursor-pointer"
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
        <div className="p-3 bg-rose-50 text-rose-705 text-xs font-semibold rounded border border-rose-200 dark:bg-rose-950/20 dark:text-rose-455 text-center">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map(i => (
            <div key={i} className="p-5 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded animate-pulse space-y-3">
              <div className="h-4 bg-slate-100 dark:bg-slate-850 w-24 rounded"></div>
              <div className="h-3.5 bg-slate-100 dark:bg-slate-850 w-2/3 rounded"></div>
            </div>
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="text-center py-10 bg-white border border-slate-200 rounded dark:bg-slate-900 dark:border-slate-800 text-xs text-slate-400 font-mono">
          No warnings flagged.
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div 
              key={alert.id} 
              className={`p-4 bg-white border border-slate-200 rounded dark:bg-slate-900 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-none
                ${alert.status === 'Resolved' ? 'opacity-60 bg-slate-50/50' : ''}
              `}
            >
              {/* Alert Meta Description */}
              <div className="flex-1 space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] text-[10px] font-bold border ${getRiskColor(alert.risk_level)}`}>
                    <AlertOctagon className="w-3 h-3" />
                    {alert.risk_level}
                  </span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white font-mono table-num">
                    {alert.order_id}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium font-mono table-num">
                    &bull; {new Date(alert.created_at).toLocaleDateString(undefined, { 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric'
                    })}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {alert.product_name} <span className="font-mono font-normal text-slate-400">({alert.customer_id})</span>
                </h4>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {alert.reason}
                </p>

                {/* Score slider */}
                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                  <span>Score:</span>
                  <div className="w-32 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-sm overflow-hidden">
                    <div className={`h-full ${getScoreColorClass(alert.fraud_score)}`} style={{ width: `${alert.fraud_score}%` }}></div>
                  </div>
                  <span className="table-num text-slate-800 dark:text-slate-200">{alert.fraud_score}</span>
                </div>
              </div>

              {/* Weight Comparison */}
              <div className="flex items-center justify-between sm:justify-start gap-4 w-full md:w-auto border-t md:border-t-0 md:border-l border-slate-150 dark:border-slate-800 pt-3 md:pt-0 md:pl-4">
                
                {/* Weight Compare widget */}
                <div className="flex items-center gap-2.5 bg-slate-50/60 p-2 rounded-sm dark:bg-slate-950/20 border border-slate-200/50 dark:border-slate-800/40 text-center font-mono">
                  <div>
                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider">Shipped</span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-350 table-num">{alert.original_weight} lbs</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  <div>
                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider">Returned</span>
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-200 table-num">{alert.returned_weight} lbs</span>
                  </div>
                </div>

                {/* Status Resolution dropdown */}
                <div className="flex flex-col gap-1 min-w-[130px]">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Status Resolution</span>
                  <select
                    value={alert.status}
                    onChange={(e) => handleStatusChange(alert.id, e.target.value)}
                    className="px-2 py-1.5 border border-slate-200 bg-white dark:bg-slate-950 dark:border-slate-800 text-xs font-semibold rounded focus:outline-none cursor-pointer text-slate-800 dark:text-slate-200"
                  >
                    <option value="Pending Review">Pending Review</option>
                    <option value="Flagged Fraudulent">Flagged Fraudulent</option>
                    <option value="Approved Return">Approved Return</option>
                    <option value="Resolved">Resolved</option>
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
