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
      setError('Failed to fetch dashboard metrics. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Theme-compliant colors for the Pie Chart
  const COLORS = {
    'Low Risk': '#10b981',    // Emerald 500
    'Medium Risk': '#f59e0b', // Amber 500
    'High Risk': '#f43f5e'    // Rose 500
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'order_created':
        return 'bg-blue-100 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400';
      case 'return_received':
        return 'bg-purple-100 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400';
      case 'alert_generated':
        return 'bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400';
      default:
        return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  if (error) {
    return (
      <div className="p-6 text-center">
        <div className="p-4 bg-rose-50 text-rose-700 font-semibold rounded-lg inline-block dark:bg-rose-950/20 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50">
          {error}
        </div>
      </div>
    );
  }

  const { summary = {}, riskDistribution = [], monthlyTrends = [], recentActivities = [] } = stats || {};

  return (
    <div className="space-y-6">
      
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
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
          change={summary.suspiciousReturns > 0 ? "Needs Review" : "Healthy"}
          changeType={summary.suspiciousReturns > 0 ? "danger" : "increase"}
          loading={loading}
        />
        <StatCard
          title="Fraud Rate"
          value={`${summary.fraudRate ?? 0}%`}
          icon={TrendingUp}
          change="Goal < 5.0%"
          changeType={summary.fraudRate > 8 ? "danger" : "increase"}
          loading={loading}
        />
        <StatCard
          title="High Risk Alerts"
          value={summary.highRiskAlerts ?? 0}
          icon={AlertOctagon}
          change={summary.highRiskAlerts > 0 ? "Critical Action" : "No Alerts"}
          changeType={summary.highRiskAlerts > 0 ? "danger" : "increase"}
          loading={loading}
        />
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Monthly Trend Area Chart */}
        <div className="lg:col-span-2 p-6 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl shadow-sm glass-panel flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Return & Fraud Trends</h3>
            <p className="text-xs text-slate-400">Comparing total returns with flagged return packages</p>
          </div>
          <div className="h-72 mt-6">
            {loading ? (
              <div className="w-full h-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded-lg"></div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrends}>
                  <defs>
                    <linearGradient id="colorReturns" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorSuspicious" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px'
                    }} 
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Area type="monotone" dataKey="Total Returns" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorReturns)" />
                  <Area type="monotone" dataKey="Suspicious Returns" stroke="#f43f5e" strokeWidth={2} fillOpacity={1} fill="url(#colorSuspicious)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Risk Distribution Pie Chart */}
        <div className="p-6 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl shadow-sm glass-panel flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Risk Profile Distribution</h3>
            <p className="text-xs text-slate-400">Total flagged packages sorted by risk tiering</p>
          </div>
          <div className="h-64 mt-4 flex items-center justify-center relative">
            {loading ? (
              <div className="w-40 h-40 rounded-full bg-slate-100 dark:bg-slate-800 animate-pulse"></div>
            ) : riskDistribution.every(item => item.value === 0) ? (
              <span className="text-sm text-slate-400">No return claims processed.</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDistribution.filter(item => item.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {riskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          
          {/* Pie Chart Legend details */}
          <div className="mt-4 grid grid-cols-3 text-center gap-1">
            {riskDistribution.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[item.name] }}></span>
                  <span className="text-slate-500 dark:text-slate-400">{item.name.split(' ')[0]}</span>
                </div>
                <span className="text-lg font-bold mt-0.5 text-slate-800 dark:text-white">
                  {loading ? '...' : item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Bottom Row - Activity Log */}
      <div className="p-6 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl shadow-sm glass-panel">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Recent Warehouse Activity</h3>
        
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/20 p-3 rounded-lg animate-pulse">
                <div className="w-10 h-10 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 w-2/3 rounded"></div>
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 w-1/4 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : recentActivities.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            No activities logged. Add orders and returns to view dynamic events here.
          </div>
        ) : (
          <div className="space-y-4">
            {recentActivities.map((act, index) => (
              <div key={index} className="flex items-start gap-4 p-3.5 bg-slate-50 hover:bg-slate-100/70 border border-slate-100/50 dark:bg-slate-800/10 dark:hover:bg-slate-800/20 dark:border-slate-800/30 rounded-xl transition duration-150">
                <div className={`p-2 rounded-lg flex-shrink-0 ${getActivityColor(act.type)}`}>
                  {act.type === 'order_created' && <ShoppingCart className="w-5 h-5" />}
                  {act.type === 'return_received' && <RefreshCw className="w-5 h-5" />}
                  {act.type === 'alert_generated' && <AlertOctagon className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                    {act.message}
                  </p>
                  <span className="text-xs text-slate-400 mt-1 block">
                    {new Date(act.date).toLocaleString(undefined, { 
                      month: 'short', 
                      day: 'numeric', 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboard;
