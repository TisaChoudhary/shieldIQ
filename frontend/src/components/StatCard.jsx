import React from 'react';

const StatCard = ({ title, value, icon: Icon, change, changeType, loading }) => {
  return (
    <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm dark:bg-slate-900 dark:border-slate-800 transition-all duration-200 hover:shadow-md animate-fade-in glass-panel">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          {title}
        </span>
        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg dark:bg-indigo-950/40 dark:text-indigo-400">
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between">
        {loading ? (
          <div className="h-9 w-24 bg-slate-200 dark:bg-slate-800 animate-pulse rounded"></div>
        ) : (
          <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {value}
          </span>
        )}

        {!loading && change && (
          <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full
            ${changeType === 'increase' 
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' 
              : changeType === 'danger' 
                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
            }
          `}>
            {change}
          </span>
        )}
      </div>
    </div>
  );
};

export default StatCard;
