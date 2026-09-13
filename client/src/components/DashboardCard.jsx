import React from 'react';

const DashboardCard = ({
  title,
  value,
  icon: Icon,
  subtitle,
  color = 'blue',
  onClick,
  active = false,
}) => {
  const colorSchemes = {
    blue: {
      border: 'hover:border-blue-300',
      iconBg: 'bg-blue-50 text-blue-600',
      activeBorder: 'border-blue-500 ring-2 ring-blue-100',
    },
    amber: {
      border: 'hover:border-amber-300',
      iconBg: 'bg-amber-50 text-amber-600',
      activeBorder: 'border-amber-500 ring-2 ring-amber-100',
    },
    indigo: {
      border: 'hover:border-indigo-300',
      iconBg: 'bg-indigo-50 text-indigo-600',
      activeBorder: 'border-indigo-500 ring-2 ring-indigo-100',
    },
    purple: {
      border: 'hover:border-purple-300',
      iconBg: 'bg-purple-50 text-purple-600',
      activeBorder: 'border-purple-500 ring-2 ring-purple-100',
    },
    emerald: {
      border: 'hover:border-emerald-300',
      iconBg: 'bg-emerald-50 text-emerald-600',
      activeBorder: 'border-emerald-500 ring-2 ring-emerald-100',
    },
    rose: {
      border: 'hover:border-rose-300',
      iconBg: 'bg-rose-50 text-rose-600',
      activeBorder: 'border-rose-500 ring-2 ring-rose-100',
    },
  };

  const scheme = colorSchemes[color] || colorSchemes.blue;

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border p-5 transition-all shadow-sm ${
        onClick ? 'cursor-pointer' : ''
      } ${
        active
          ? scheme.activeBorder
          : `border-slate-200 ${scheme.border} hover:shadow-md`
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {title}
        </span>
        {Icon && (
          <div className={`p-2 rounded-xl ${scheme.iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {value !== undefined ? value : 0}
        </span>
      </div>
      {subtitle && <p className="text-xs text-slate-500 mt-2">{subtitle}</p>}
    </div>
  );
};

export default DashboardCard;
