import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Layers } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import ProgressBar from '../common/ProgressBar';

export default function BookCard({
  book,
  vocabCount = 0,
  completedChapters = 0,
  availableChapterCount = 0,
}) {
  const [startCh, endCh] = book.chapterRange;
  const totalBookChapters = endCh - startCh + 1;
  const progressPct = Math.round((completedChapters / totalBookChapters) * 100);
  const isBook1 = book.id === 'minna-1';

  return (
    <Card hoverable className="flex flex-col justify-between gap-5">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant={isBook1 ? 'navy' : 'accent'}>{book.level}</Badge>
              <span className="text-xs font-medium text-[#64748B]">
                Bab {startCh}–{endCh}
              </span>
            </div>
            <h3 className="text-xl font-bold text-[#141E30] pt-1">
              {book.title}
            </h3>
            <p className="font-jp text-xs text-[#64748B]">{book.japaneseTitle}</p>
          </div>

          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              isBook1
                ? 'bg-[#141E30] text-[#FAF8F4]'
                : 'bg-[#B91C1C] text-white'
            }`}
          >
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        <p className="text-sm text-[#475569] leading-relaxed">
          {book.description}
        </p>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#64748B]" />
            {vocabCount} kosakata aktif ({availableChapterCount} bab terisi)
          </span>
        </div>
      </div>

      <div className="space-y-4 pt-2 border-t border-[#F0EAE0]">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#64748B]">
              Progres Buku ({completedChapters}/{totalBookChapters} bab)
            </span>
            <span className="font-semibold text-[#141E30]">{progressPct}%</span>
          </div>
          <ProgressBar
            value={completedChapters}
            max={totalBookChapters}
            color={isBook1 ? 'navy' : 'accent'}
          />
        </div>

        <Link
          to={`/books/${book.id}`}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAF8F4] hover:bg-[#141E30] text-[#141E30] hover:text-[#FAF8F4] border border-[#E7E0D3] hover:border-[#141E30] text-sm font-medium transition-all duration-200"
        >
          <span>Pilih Buku Ini</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </Card>
  );
}
