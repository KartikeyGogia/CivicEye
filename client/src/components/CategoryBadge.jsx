import React from 'react';
import {
  AlertTriangle,
  Zap,
  Beer,
  Gauge,
  CarFront,
  ShieldAlert,
} from 'lucide-react';
import { CATEGORY_COLORS } from '../utils/constants';

const CategoryBadge = ({ category, size = 'md' }) => {
  const name = typeof category === 'object' && category ? category.name : category || 'Unclassified';
  const slug = typeof category === 'object' && category ? category.slug : (name || '').toLowerCase().replace(/\s+/g, '-');

  const config = CATEGORY_COLORS[slug] || {
    bg: 'bg-slate-50',
    text: 'text-slate-700',
    border: 'border-slate-200',
    badge: 'bg-slate-100 text-slate-800',
  };

  const getIcon = () => {
    switch (slug) {
      case 'rash-driving':
        return <Zap className="w-3.5 h-3.5" />;
      case 'accident':
        return <AlertTriangle className="w-3.5 h-3.5" />;
      case 'drunk-driving':
        return <Beer className="w-3.5 h-3.5" />;
      case 'overspeeding':
        return <Gauge className="w-3.5 h-3.5" />;
      case 'hit-and-run':
        return <CarFront className="w-3.5 h-3.5" />;
      default:
        return <ShieldAlert className="w-3.5 h-3.5" />;
    }
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 font-medium gap-1',
    md: 'text-xs px-2.5 py-1 font-semibold gap-1.5',
    lg: 'text-sm px-3 py-1.5 font-semibold gap-2',
  };

  return (
    <span
      className={`inline-flex items-center rounded-lg border ${config.bg} ${config.text} ${config.border} ${sizeClasses[size] || sizeClasses.md}`}
    >
      {getIcon()}
      <span>{name}</span>
    </span>
  );
};

export default CategoryBadge;
