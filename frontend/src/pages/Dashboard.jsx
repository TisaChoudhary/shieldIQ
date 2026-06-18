import React, { useEffect, useState } from 'react';
import { ShoppingCart, RefreshCw, AlertTriangle, AlertOctagon, TrendingUp } from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import api from '../services/api';
import StatCard from '../components/StatCard';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/alerts/stats');
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      setError('Failed to load dashboard metrics. Ensure database fallback is initialized.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Strict flat B2B risk tier colors
  const COLORS = {
    'Low Risk': '#10b981',    // Emerald 500
    'Medium Risk': '#f59e0b', // Amber 500
    'High Risk': '#ef4444'    // Red 500
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'order_created':
        return 'border-blue-150 text-blue-600 bg-blue-50/50 dark:border-blue-900/40 dark:bg-blue-950/20';
      case 'return_received':
        return 'border-purple-150 text-purple-600 bg-purple-50/50 dark:border-purple-900/40 dark:bg-purple-950/20';
      case 'alert_generated':
        return 'border-rose-150 text-rose-600 bg-rose-50/50 dark:border-rose-900/40 dark:bg-rose-950/20';
      default:
        return 'border-slate-200 text-slate-600 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/40';
    }
  };

  if (error) {
    return (
      <div className="p-4 text-center">
        <div className="p-3 bg-rose-50 text-rose-700 text-xs font-semibold rounded inline-block dark:bg-rose-950/20 dark:text-rose-455 border border-rose-200 dark:border-rose-900/50">
          {error}
        </div>
      </div>
    );
  }

  const { summary = {}, riskDistribution = [], monthlyTrends = [], recentActivities = [] } = stats || {};

  return (
    <div className="space-y-6">
      
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="Total Orders"
          value={summary.totalOrders ?? 0}
          icon={ShoppingCart}
          change="+14% MoM"
          changeType="increase"
          loading={loading}
        />
        <StatCard
          title="Total Returns"
          value={summary.totalReturns ?? 0}
          icon={RefreshCw}
          change="+5% MoM"
          changeType="increase"
          loading={loading}
        />
        <StatCard
          title="Suspicious Returns"
          value={summary.suspiciousReturns ?? 0}
          icon={AlertTriangle}
          change={summary.suspiciousReturns > 0 ? "Needs Review" : "0 Flagged"}
          changeType={summary.suspiciousReturns > 0 ? "danger" : "increase"}
          loading={loading}
        />
        <StatCard
          title="Fraud Rate"
          value={`${summary.fraudRate ?? 0}%`}
          icon={TrendingUp}
          change="Goal < 5%"
          changeType={summary.fraudRate > 8 ? "danger" : "increase"}
          loading={loading}
        />
        <StatCard
          title="High Risk Alerts"
          value={summary.highRiskAlerts ?? 0}
          icon={AlertOctagon}
          change={summary.highRiskAlerts > 0 ? "Action Required" : "No Alerts"}
          changeType={summary.highRiskAlerts > 0 ? "danger" : "increase"}
          loading={loading}
        />
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Monthly Trend Area Chart */}
        <div className="lg:col-span-2 p-5 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">Return & Fraud Trends</h3>
            <p className="text-[10px] text-slate-455 text-slate-400 mt-0.5">Monthly summary of processed return shipments vs suspicious discrepancies</p>
          </div>
          <div className="h-72 mt-6">
            {loading ? (
              <div className="w-full h-full bg-slate-50 dark:bg-slate-950 animate-pulse rounded border border-slate-100 dark:border-slate-850"></div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrends}>
                  <CartesianGrid strokeDasharray="2 2" className="stroke-slate-200 dark:stroke-slate-800" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      border: 'none',
                      borderRadius: '4px',
                      color: '#fff',
                      fontSize: '11px'
                    }} 
                  />
                  <Legend verticalAlign="top" height={32} iconType="rect" iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
                  <Area type="monotone" dataKey="Total Returns" stroke="#6366f1" strokeWidth={1.5} fill="#6366f1" fillOpacity={0.03} />
                  <Area type="monotone" dataKey="Suspicious Returns" stroke="#ef4444" strokeWidth={1.5} fill="#ef4444" fillOpacity={0.03} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Risk Distribution Pie Chart */}
        <div className="p-5 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">Risk Profile Distribution</h3>
            <p className="text-[10px] text-slate-455 text-slate-400 mt-0.5">Inventory breakdown categorized by evaluated score tiers</p>
          </div>
          <div className="h-56 mt-4 flex items-center justify-center relative">
            {loading ? (
              <div className="w-32 h-32 rounded-full border-4 border-slate-150 border-t-slate-800 animate-spin"></div>
            ) : riskDistribution.every(item => item.value === 0) ? (
              <span className="text-xs text-slate-400 font-mono">No parsed claims processed.</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDistribution.filter(item => item.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={65}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {riskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      border: 'none',
                      borderRadius: '4px',
                      color: '#fff',
                      fontSize: '11px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          
          {/* Legend */}
          <div className="mt-4 grid grid-cols-3 text-center gap-1 border-t border-slate-100 dark:border-slate-800 pt-3">
            {riskDistribution.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <div className="flex items-center gap-1 text-[10px] font-bold text-slate-450 text-slate-400 uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-none" style={{ backgroundColor: COLORS[item.name] }}></span>
                  <span>{item.name.split(' ')[0]}</span>
                </div>
                <span className="text-sm font-bold mt-0.5 text-slate-900 dark:text-white table-num">
                  {loading ? '...' : item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Bottom Row - Activity Log */}
      <div className="p-5 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-4">Operations Log</h3>
        
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-10 bg-slate-100 dark:bg-slate-800/40 animate-pulse rounded border border-slate-100"></div>
            ))}
          </div>
        ) : recentActivities.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400 font-mono">
            Empty operations queue.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/60 border border-slate-200 dark:border-slate-800 rounded overflow-hidden">
            {recentActivities.map((act, index) => (
              <div key={index} className="flex items-center justify-between gap-4 p-3 bg-white dark:bg-slate-900 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`px-1.5 py-0.5 rounded-[2px] text-[9px] font-bold uppercase tracking-wide border ${getActivityColor(act.type)}`}>
                    {act.type.replace('_', ' ')}
                  </span>
                  <p className="font-medium text-slate-700 dark:text-slate-300 truncate">
                    {act.message}
                  </p>
                </div>
                <span className="text-[10px] text-slate-400 flex-shrink-0 font-mono table-num">
                  {new Date(act.date).toLocaleTimeString(undefined, { 
                    hour: '2-digit', 
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false
                  })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboard;
