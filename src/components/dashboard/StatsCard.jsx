import React from 'react';
import Card from '../common/Card';

export default function StatsCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'navy',
}) {
  const iconWrapClass =
    accent === 'red'
      ? 'bg-[#B91C1C]/10 text-[#B91C1C]'
      : accent === 'green'
        ? 'bg-[#15803D]/10 text-[#15803D]'
        : 'bg-[#141E30]/8 text-[#141E30]';

  return (
    <Card padding="p-5" className="flex items-start justify-between gap-4">
      <div className="space-y-1">
        <p className="text-xs font-medium text-[#64748B] tracking-wide uppercase">
          {label}
        </p>
        <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141E30]">
          {value}
        </p>
        {subtext && <p className="text-xs text-[#64748B] pt-0.5">{subtext}</p>}
      </div>
      {Icon && (
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconWrapClass}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
    </Card>
  );
}
