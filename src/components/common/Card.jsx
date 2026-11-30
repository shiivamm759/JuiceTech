import React from 'react';

/**
 * UNIT II: COMPONENT COMPOSITION & CARD CONTAINER
 */
export const Card = ({
  children,
  className = '',
  hoverEffect = false,
  padding = 'default',
  onClick,
  ...props
}) => {
  const paddings = {
    none: 'p-0',
    sm: 'p-4',
    default: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border border-slate-100/80 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] transition-all duration-200 ${
        hoverEffect ? 'hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-0.5 cursor-pointer' : ''
      } ${paddings[padding] || paddings.default} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
