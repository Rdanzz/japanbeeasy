import React from 'react';

const BADGE_STYLES = {
  neutral: 'bg-[#F3EFE6] text-[#3B475C] border-[#E7E0D3]',
  navy: 'bg-[#141E30]/8 text-[#141E30] border-[#141E30]/15',
  accent: 'bg-[#B91C1C]/10 text-[#991B1B] border-[#B91C1C]/20',
  success: 'bg-[#ECFDF5] text-[#166534] border-[#BBF7D0]',
  warning: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  danger: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
};

export default function Badge({
  children,
  variant = 'neutral',
  className = '',
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border ${
        BADGE_STYLES[variant] || BADGE_STYLES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
