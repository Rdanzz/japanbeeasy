import React from 'react';
import { Clock, CheckCircle2, HelpCircle } from 'lucide-react';
import ProgressBar from '../common/ProgressBar';
import { formatShortTime } from '../../utils/quizHelpers';

export default function QuizProgress({
  currentIndex = 0,
  totalQuestions = 0,
  score = 0,
  elapsedSeconds = 0,
}) {
  const currentDisplay = Math.min(currentIndex + 1, totalQuestions);

  return (
    <div className="bg-white border border-[#E7E0D3] rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(20,30,48,0.03)] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-center gap-2 font-semibold text-[#141E30]">
          <HelpCircle className="w-4 h-4 text-[#B91C1C]" />
          <span>
            Soal {currentDisplay} dari {totalQuestions}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="inline-flex items-center gap-1.5 font-medium text-[#15803D] bg-[#ECFDF5] px-2.5 py-1 rounded-full border border-[#BBF7D0] text-xs">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Skor: {score}</span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[#475569] font-mono text-xs bg-[#FAF8F4] px-2.5 py-1 rounded-full border border-[#E7E0D3]">
            <Clock className="w-3.5 h-3.5 text-[#64748B]" />
            <span>{formatShortTime(elapsedSeconds)}</span>
          </div>
        </div>
      </div>

      <ProgressBar value={currentDisplay} max={totalQuestions} color="accent" />
    </div>
  );
}
