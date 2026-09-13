import React from 'react';
import { STATUS_CONFIG } from '../utils/constants';

const StatusBadge = ({ status, size = 'md' }) => {
  const config = STATUS_CONFIG[status] || {
    label: status || 'Unknown',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    dotColor: 'bg-slate-400',
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 font-medium',
    md: 'text-xs px-2.5 py-1 font-semibold',
    lg: 'text-sm px-3 py-1.5 font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${config.color} ${sizeClasses[size] || sizeClasses.md} transition-colors`}
    >
      <span
        className={`inline-block w-2 h-2 rounded-full ${config.dotColor} animate-pulse`}
      />
      {config.label}
    </span>
  );
};

export default StatusBadge;
