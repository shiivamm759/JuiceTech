import React from 'react';

/**
 * UNIT II & V: LOADING SPINNER
 * Used during TanStack React Query data fetching states.
 */
export const LoadingSpinner = ({ size = 'md', message = 'Loading fresh juices...' }) => {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-3',
    lg: 'h-12 w-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 space-y-3">
      <div
        className={`animate-spin rounded-full border-brand-200 border-t-brand-600 ${sizes[size] || sizes.md}`}
      />
      {message && <p className="text-sm font-medium text-slate-500 animate-pulse">{message}</p>}
    </div>
  );
};

export default LoadingSpinner;
