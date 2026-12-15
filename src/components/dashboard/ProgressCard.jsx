import React from 'react';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';
import Badge from '../common/Badge';

export default function ProgressCard({
  completedChapters = 0,
  totalChapters = 50,
  availableChapters = 10,
  totalCorrect = 0,
  totalIncorrect = 0,
  accuracy = 0,
}) {
  const overallPercent =
    totalChapters > 0
      ? Math.round((completedChapters / totalChapters) * 100)
      : 0;
  const availablePercent =
    availableChapters > 0
      ? Math.round((completedChapters / availableChapters) * 100)
      : 0;

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#141E30]">
            Learning Progress
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Perkembangan penguasaan bab dari seluruh seri Minna no Nihongo
          </p>
        </div>
        <Badge variant="navy">{overallPercent}% dari 50 Bab</Badge>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#3B475C]">
            Bab Selesai Dilatih ({completedChapters} / {totalChapters} bab)
          </span>
          <span className="font-semibold text-[#141E30]">{overallPercent}%</span>
        </div>
        <ProgressBar value={completedChapters} max={totalChapters} color="navy" />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#3B475C]">
            Progres Dataset Tersedia ({completedChapters} / {availableChapters} bab aktif)
          </span>
          <span className="font-semibold text-[#B91C1C]">
            {Math.min(100, availablePercent)}%
          </span>
        </div>
        <ProgressBar
          value={completedChapters}
          max={availableChapters}
          color="accent"
        />
      </div>

      <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#F0EAE0] text-center">
        <div className="p-2.5 rounded-xl bg-[#FAF8F4]">
          <p className="text-[11px] text-[#64748B]">Jawaban Benar</p>
          <p className="text-base font-bold text-[#15803D] mt-0.5">
            {totalCorrect}
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-[#FAF8F4]">
          <p className="text-[11px] text-[#64748B]">Jawaban Salah</p>
          <p className="text-base font-bold text-[#B91C1C] mt-0.5">
            {totalIncorrect}
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-[#FAF8F4]">
          <p className="text-[11px] text-[#64748B]">Akurasi</p>
          <p className="text-base font-bold text-[#141E30] mt-0.5">
            {accuracy}%
          </p>
        </div>
      </div>
    </Card>
  );
}
