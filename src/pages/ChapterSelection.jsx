import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Lock,
} from 'lucide-react';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import ProgressBar from '../components/common/ProgressBar';
import {
  getBookById,
  getVocabularyByBookAndChapter,
} from '../utils/quizHelpers';

export default function ChapterSelection({ progress }) {
  const { bookId } = useParams();
  const book = getBookById(bookId);
  const [filterMode, setFilterMode] = useState('all');

  if (!book) {
    return (
      <Card className="text-center py-12 space-y-4">
        <h1 className="text-2xl font-bold text-[#141E30]">
          Buku Tidak Ditemukan
        </h1>
        <p className="text-sm text-[#64748B]">
          Buku yang Anda cari tidak tersedia. Silakan pilih dari daftar buku.
        </p>
        <Link to="/books">
          <Button variant="primary">Kembali ke Pilihan Buku</Button>
        </Link>
      </Card>
    );
  }

  const chaptersWithStats = book.chapters.map((ch) => {
    const vocabList = getVocabularyByBookAndChapter(book.id, ch.chapter);
    const chProgress = progress.chapterProgress[`${book.id}:${ch.chapter}`];
    const practicedCount = chProgress?.practicedWordIds?.length || 0;
    const vocabCount = vocabList.length;
    const practicePct =
      vocabCount > 0
        ? Math.min(100, Math.round((practicedCount / vocabCount) * 100))
        : 0;

    return {
      ...ch,
      vocabCount,
      isAvailable: vocabCount > 0,
      isCompleted: Boolean(chProgress?.completed),
      attempts: chProgress?.attempts || 0,
      bestAccuracy: chProgress?.bestAccuracy || 0,
      practicePct,
    };
  });

  const filteredChapters = chaptersWithStats.filter((ch) => {
    if (filterMode === 'available') return ch.isAvailable;
    if (filterMode === 'completed') return ch.isCompleted;
    return true;
  });

  const completedCount = chaptersWithStats.filter((c) => c.isCompleted).length;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            to="/books"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#141E30] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Pilihan Buku</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#141E30]">
              {book.title}
            </h1>
            <Badge variant={book.id === 'minna-1' ? 'navy' : 'accent'}>
              {book.level}
            </Badge>
          </div>
          <p className="text-sm text-[#475569]">
            Bab {book.chapterRange[0]}–{book.chapterRange[1]} • {completedCount} dari{' '}
            {book.chapters.length} bab pernah dilatih
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white border border-[#E7E0D3] p-1 rounded-xl self-start">
          {[
            { id: 'all', label: 'Semua (25)' },
            { id: 'available', label: 'Tersedia' },
            { id: 'completed', label: 'Sudah Dikerjakan' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                filterMode === tab.id
                  ? 'bg-[#141E30] text-[#FAF8F4]'
                  : 'text-[#475569] hover:text-[#141E30]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredChapters.length === 0 ? (
        <Card className="text-center py-10 space-y-2">
          <p className="font-semibold text-[#141E30]">
            Tidak ada bab pada filter ini
          </p>
          <p className="text-sm text-[#64748B]">
            Coba tampilkan semua bab atau mulai latihan pada bab yang tersedia.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredChapters.map((ch) => (
            <Card
              key={ch.chapter}
              hoverable={ch.isAvailable}
              padding="p-5"
              className={`flex flex-col justify-between gap-4 ${
                !ch.isAvailable ? 'opacity-70 bg-[#FAF8F4]' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
                      Bab {ch.chapter}
                    </span>
                    <h2 className="text-base font-bold text-[#141E30] mt-0.5">
                      {ch.topic}
                    </h2>
                  </div>

                  {ch.isCompleted ? (
                    <Badge variant="success">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Dikerjakan</span>
                    </Badge>
                  ) : ch.isAvailable ? (
                    <Badge variant="neutral">Siap Dilatih</Badge>
                  ) : (
                    <Badge variant="neutral">
                      <Lock className="w-3 h-3" />
                      <span>Segera</span>
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    {ch.vocabCount} kosakata
                  </span>
                  {ch.isCompleted && (
                    <span className="font-medium text-[#141E30]">
                      Terbaik: {ch.bestAccuracy}%
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                    <span>Progres latihan</span>
                    <span>{ch.practicePct}%</span>
                  </div>
                  <ProgressBar
                    value={ch.practicePct}
                    max={100}
                    color={ch.isCompleted ? 'success' : 'navy'}
                    height="h-1.5"
                  />
                </div>
              </div>

              {ch.isAvailable ? (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to={`/vocabulary?book=${book.id}&chapter=${ch.chapter}`}
                  >
                    <Button variant="secondary" size="sm" className="w-full">
                      <span>Lihat Kata</span>
                    </Button>
                  </Link>
                  <Link
                    to={`/quiz/setup?book=${book.id}&chapter=${ch.chapter}`}
                  >
                    <Button
                      variant={ch.isCompleted ? 'accent' : 'primary'}
                      size="sm"
                      className="w-full"
                    >
                      <span>{ch.isCompleted ? 'Ulangi' : 'Latihan'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              ) : (
                <Button variant="secondary" size="sm" disabled className="w-full">
                  Kosakata Belum Tersedia
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
