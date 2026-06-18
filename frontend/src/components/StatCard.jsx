import React from 'react';

const StatCard = ({ title, value, icon: Icon, change, changeType, loading }) => {
  return (
    <div className="p-4 rounded border border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800 transition-none">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {title}
        </span>
        <div className="text-slate-400">
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        {loading ? (
          <div className="h-7 w-20 bg-slate-100 dark:bg-slate-800 animate-pulse rounded"></div>
        ) : (
          <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white table-num">
            {value}
          </span>
        )}

        {!loading && change && (
          <span className={`inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded
            ${changeType === 'increase' 
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-450 border border-emerald-100 dark:border-emerald-900/40' 
              : changeType === 'danger' 
                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-450 border border-rose-100 dark:border-rose-900/40'
                : 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-150 dark:border-slate-700'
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
