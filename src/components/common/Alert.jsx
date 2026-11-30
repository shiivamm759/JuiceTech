import React from 'react';
import { AlertCircle, CheckCircle, Info, XCircle } from 'lucide-react';

/**
 * UNIT II: ALERT BANNER
 */
export const Alert = ({ type = 'info', title, message, className = '' }) => {
  const styles = {
    info: {
      bg: 'bg-blue-50 border-blue-200 text-blue-800',
      icon: <Info className="w-5 h-5 text-blue-600 flex-shrink-0" />,
    },
    success: {
      bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
      icon: <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
    },
    warning: {
      bg: 'bg-amber-50 border-amber-200 text-amber-800',
      icon: <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />,
    },
    error: {
      bg: 'bg-rose-50 border-rose-200 text-rose-800',
      icon: <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />,
    },
  };

  const current = styles[type] || styles.info;

  return (
    <div className={`p-4 rounded-2xl border flex items-start gap-3 ${current.bg} ${className}`}>
      {current.icon}
      <div className="space-y-0.5">
        {title && <h4 className="text-sm font-semibold">{title}</h4>}
        {message && <p className="text-xs leading-relaxed opacity-90">{message}</p>}
      </div>
    </div>
  );
};

export default Alert;
