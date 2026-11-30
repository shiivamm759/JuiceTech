import React from 'react';

/**
 * UNIT II: BADGE UI COMPONENT
 * Renders category tags, dietary indicators, and subscription statuses.
 */
export const Badge = ({
  children,
  variant = 'default', // 'brand' | 'citrus' | 'blue' | 'purple' | 'amber' | 'rose' | 'default'
  size = 'md',
  className = '',
}) => {
  const variants = {
    brand: 'bg-emerald-50 text-emerald-800 border-emerald-200/60',
    citrus: 'bg-orange-50 text-orange-800 border-orange-200/60',
    blue: 'bg-sky-50 text-sky-800 border-sky-200/60',
    purple: 'bg-purple-50 text-purple-800 border-purple-200/60',
    amber: 'bg-amber-50 text-amber-800 border-amber-200/60',
    rose: 'bg-rose-50 text-rose-800 border-rose-200/60',
    default: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5 font-medium',
  };

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${variants[variant] || variants.default} ${sizes[size] || sizes.md} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
