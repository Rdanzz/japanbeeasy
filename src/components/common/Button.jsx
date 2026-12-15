import React from 'react';

const VARIANTS = {
  primary:
    'bg-[#141E30] text-[#FAF8F4] hover:bg-[#1F2E47] border border-transparent shadow-sm',
  accent:
    'bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-transparent shadow-sm',
  secondary:
    'bg-[#FFFFFF] text-[#141E30] hover:bg-[#F3EFE6] border border-[#E7E0D3] shadow-xs',
  ghost:
    'bg-transparent text-[#24324B] hover:bg-[#F3EFE6] border border-transparent',
  danger:
    'bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2] border border-[#FECACA]',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3 text-sm sm:text-base gap-2.5',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]/40 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
