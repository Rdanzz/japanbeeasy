import React from 'react';

export default function Card({
  children,
  className = '',
  hoverable = false,
  padding = 'p-6',
  ...props
}) {
  return (
    <div
      className={`bg-white border border-[#E7E0D3] rounded-2xl shadow-[0_2px_10px_rgba(20,30,48,0.03)] ${
        hoverable
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(20,30,48,0.07)] hover:border-[#D6CCB8]'
          : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
