import React from 'react';

export default function ProgressBar({
  value = 0,
  max = 100,
  color = 'navy',
  height = 'h-2',
  className = '',
}) {
  const safeMax = max > 0 ? max : 100;
  const percentage = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  const fillClass =
    color === 'accent'
      ? 'bg-[#B91C1C]'
      : color === 'success'
        ? 'bg-[#15803D]'
        : 'bg-[#141E30]';

  return (
    <div
      className={`w-full bg-[#EFEAE0] rounded-full overflow-hidden ${height} ${className}`}
      role="progressbar"
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`${height} ${fillClass} rounded-full transition-all duration-500 ease-out`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
