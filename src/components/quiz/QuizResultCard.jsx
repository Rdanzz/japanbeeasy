import React from 'react';
import { Award, CheckCircle2, XCircle, Clock, Target } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { formatDuration } from '../../utils/quizHelpers';

export default function QuizResultCard({ result }) {
  const {
    bookTitle,
    chapter,
    isReviewMode,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    accuracy,
    durationSeconds,
  } = result;

  const gradeBadge =
    accuracy >= 85
      ? { label: 'Sangat Baik', variant: 'success' }
      : accuracy >= 60
        ? { label: 'Cukup Baik', variant: 'navy' }
        : { label: 'Perlu Latihan Lagi', variant: 'accent' };

  return (
    <Card className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#F0EAE0]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant={gradeBadge.variant}>{gradeBadge.label}</Badge>
            <span className="text-xs text-[#64748B]">
              {isReviewMode
                ? 'Mode Review Kosakata Salah'
                : `${bookTitle} • Bab ${chapter}`}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#141E30]">
            Hasil Latihan Quiz
          </h1>
        </div>

        <div className="flex items-center gap-3 bg-[#FAF8F4] border border-[#E7E0D3] rounded-2xl px-5 py-3">
          <Award className="w-7 h-7 text-[#B91C1C]" />
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#64748B] font-medium">
              Final Score
            </p>
            <p className="text-2xl font-bold text-[#141E30]">
              {correctAnswers} / {totalQuestions}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E7E0D3] space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
            <Target className="w-3.5 h-3.5 text-[#141E30]" />
            <span>Akurasi</span>
          </div>
          <p className="text-2xl font-bold text-[#141E30]">{accuracy}%</p>
        </div>

        <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[#166534]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Jawaban Benar</span>
          </div>
          <p className="text-2xl font-bold text-[#15803D]">{correctAnswers}</p>
        </div>

        <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[#991B1B]">
            <XCircle className="w-3.5 h-3.5" />
            <span>Jawaban Salah</span>
          </div>
          <p className="text-2xl font-bold text-[#B91C1C]">{incorrectAnswers}</p>
        </div>

        <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E7E0D3] space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
            <Clock className="w-3.5 h-3.5 text-[#141E30]" />
            <span>Waktu Selesai</span>
          </div>
          <p className="text-2xl font-bold text-[#141E30]">
            {formatDuration(durationSeconds)}
          </p>
        </div>
      </div>
    </Card>
  );
}
