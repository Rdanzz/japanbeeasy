import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  History,
  Pencil,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Check,
  X,
} from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import StatsCard from '../components/dashboard/StatsCard';
import ProgressCard from '../components/dashboard/ProgressCard';
import BookCard from '../components/dashboard/BookCard';
import {
  ALL_VOCABULARY,
  BOOKS,
  formatDuration,
  formatRelativeDate,
  getBookById,
  getTimeGreeting,
  getVocabularyByBook,
  getVocabularyByBookAndChapter,
} from '../utils/quizHelpers';

export default function Dashboard({
  progress,
  accuracy,
  reviewCount,
  onUpdateUserName,
}) {
  const greeting = getTimeGreeting();
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(progress.userName || 'Pelajar');

  const completedChapterKeys = Object.keys(progress.chapterProgress || {}).filter(
    (key) => progress.chapterProgress[key]?.completed
  );

  const availableChaptersList = BOOKS.flatMap((book) =>
    book.chapters
      .filter(
        (ch) => getVocabularyByBookAndChapter(book.id, ch.chapter).length > 0
      )
      .map((ch) => ({ bookId: book.id, bookTitle: book.title, ...ch }))
  );

  // Determine Continue Learning target
  const lastHistory = progress.quizHistory.find((item) => !item.isReviewMode);
  let continueTarget = {
    bookId: 'minna-1',
    bookTitle: 'Minna no Nihongo I',
    chapter: 1,
    topic: 'Perkenalan & Profesi',
    reason: 'Mulai perjalanan kosakata Anda dari Bab 1.',
    ctaLabel: 'Mulai Bab 1',
  };

  if (lastHistory && lastHistory.bookId && lastHistory.chapter) {
    const book = getBookById(lastHistory.bookId);
    const nextChapterNum = lastHistory.chapter + 1;
    const nextChapterVocab = getVocabularyByBookAndChapter(
      lastHistory.bookId,
      nextChapterNum
    );
    if (lastHistory.accuracy >= 80 && nextChapterVocab.length > 0) {
      const nextMeta = book?.chapters.find((c) => c.chapter === nextChapterNum);
      continueTarget = {
        bookId: lastHistory.bookId,
        bookTitle: book?.title || lastHistory.bookTitle,
        chapter: nextChapterNum,
        topic: nextMeta?.topic || `Bab ${nextChapterNum}`,
        reason: `Akurasi Bab ${lastHistory.chapter} Anda ${lastHistory.accuracy}%. Siap lanjut ke bab berikutnya.`,
        ctaLabel: `Lanjut ke Bab ${nextChapterNum}`,
      };
    } else {
      const currentMeta = book?.chapters.find(
        (c) => c.chapter === lastHistory.chapter
      );
      continueTarget = {
        bookId: lastHistory.bookId,
        bookTitle: book?.title || lastHistory.bookTitle,
        chapter: lastHistory.chapter,
        topic: currentMeta?.topic || `Bab ${lastHistory.chapter}`,
        reason: `Terakhir berlatih dengan akurasi ${lastHistory.accuracy}%. Perkuat kembali hafalan bab ini.`,
        ctaLabel: `Ulangi Bab ${lastHistory.chapter}`,
      };
    }
  }

  const handleSaveName = (e) => {
    e.preventDefault();
    onUpdateUserName(nameDraft);
    setIsEditingName(false);
  };

  const recentHistory = progress.quizHistory.slice(0, 5);

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Greeting & Hero */}
      <section className="bg-white border border-[#E7E0D3] rounded-3xl p-6 sm:p-10 shadow-[0_4px_20px_rgba(20,30,48,0.04)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#F3EFE6]/70 rounded-bl-full -z-0 pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="accent">
              <span className="font-jp">{greeting.jp}</span>
            </Badge>

            {isEditingName ? (
              <form
                onSubmit={handleSaveName}
                className="inline-flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  maxLength={28}
                  className="px-2.5 py-1 text-xs rounded-lg border border-[#141E30] bg-[#FAF8F4] text-[#141E30] focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="p-1 rounded-lg bg-[#141E30] text-white cursor-pointer"
                  aria-label="Simpan nama"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(progress.userName || 'Pelajar');
                    setIsEditingName(false);
                  }}
                  className="p-1 rounded-lg bg-[#F3EFE6] text-[#475569] cursor-pointer"
                  aria-label="Batal ubah nama"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setNameDraft(progress.userName || 'Pelajar');
                  setIsEditingName(true);
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#141E30] transition-colors cursor-pointer"
                title="Ubah nama sapaan"
              >
                <span>
                  {greeting.id}, <strong className="text-[#141E30]">{progress.userName}</strong>
                </span>
                <Pencil className="w-3 h-3 text-[#94A3B8]" />
              </button>
            )}
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#141E30] leading-tight">
              Master Your Japanese Vocabulary
            </h1>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-2xl">
              Uji dan pertajam hafalan kosakata Minna no Nihongo Shokyuu I &amp; II melalui kuis pilihan ganda, ketik jawaban, serta review khusus kata yang masih keliru.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link to="/books">
              <Button variant="primary" size="lg">
                <Play className="w-4 h-4 fill-current" />
                <span>Start Practicing</span>
              </Button>
            </Link>
            <Link to="/quiz/setup">
              <Button variant="secondary" size="lg">
                <span>Atur Quiz Kustom</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            {reviewCount > 0 && (
              <Link to="/review">
                <Button variant="danger" size="lg">
                  <RotateCcw className="w-4 h-4" />
                  <span>Review {reviewCount} Kata Salah</span>
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          label="Total Kosakata"
          value={ALL_VOCABULARY.length}
          subtext={`Tersebar di ${availableChaptersList.length} bab aktif`}
          icon={BookOpen}
          accent="navy"
        />
        <StatsCard
          label="Quiz Diselesaikan"
          value={progress.totalQuizzes}
          subtext="Sesi latihan tersimpan"
          icon={CheckCircle2}
          accent="green"
        />
        <StatsCard
          label="Overall Accuracy"
          value={`${accuracy}%`}
          subtext={`${progress.totalCorrect} benar dari ${progress.totalCorrect + progress.totalIncorrect} soal`}
          icon={Target}
          accent="navy"
        />
        <StatsCard
          label="Perlu Diulang"
          value={reviewCount}
          subtext="Kosakata pada daftar review"
          icon={RotateCcw}
          accent="red"
        />
      </section>

      {/* Continue Learning & Progress */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 flex flex-col">
          <Card className="flex-1 flex flex-col justify-between gap-6 bg-[#FCFBF8]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="accent">
                  <Sparkles className="w-3 h-3" />
                  <span>Continue Learning</span>
                </Badge>
                <span className="text-xs font-medium text-[#64748B]">
                  Rekomendasi
                </span>
              </div>

              <div className="space-y-1 pt-1">
                <p className="text-xs font-medium text-[#64748B]">
                  {continueTarget.bookTitle}
                </p>
                <h2 className="text-xl font-bold text-[#141E30]">
                  Bab {continueTarget.chapter} — {continueTarget.topic}
                </h2>
                <p className="text-sm text-[#475569] leading-relaxed pt-1">
                  {continueTarget.reason}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#E7E0D3]">
              <Link
                to={`/quiz/setup?book=${continueTarget.bookId}&chapter=${continueTarget.chapter}`}
                className="flex-1"
              >
                <Button variant="accent" className="w-full">
                  <span>{continueTarget.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to={`/books/${continueTarget.bookId}`}>
                <Button variant="secondary">Lihat Bab</Button>
              </Link>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <ProgressCard
            completedChapters={completedChapterKeys.length}
            totalChapters={50}
            availableChapters={availableChaptersList.length}
            totalCorrect={progress.totalCorrect}
            totalIncorrect={progress.totalIncorrect}
            accuracy={accuracy}
          />
        </div>
      </section>

      {/* Book Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#141E30]">
              Seri Minna no Nihongo
            </h2>
            <p className="text-sm text-[#64748B]">
              Pilih buku untuk menjelajahi daftar bab dan mulai latihan.
            </p>
          </div>
          <Link
            to="/books"
            className="text-sm font-medium text-[#B91C1C] hover:text-[#991B1B] inline-flex items-center gap-1"
          >
            <span>Semua Buku</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BOOKS.map((book) => {
            const bookVocab = getVocabularyByBook(book.id);
            const completedForBook = book.chapters.filter(
              (ch) => progress.chapterProgress[`${book.id}:${ch.chapter}`]?.completed
            ).length;
            const availableForBook = book.chapters.filter(
              (ch) => getVocabularyByBookAndChapter(book.id, ch.chapter).length > 0
            ).length;

            return (
              <BookCard
                key={book.id}
                book={book}
                vocabCount={bookVocab.length}
                completedChapters={completedForBook}
                availableChapterCount={availableForBook}
              />
            );
          })}
        </div>
      </section>

      {/* Recent Quiz History */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-[#141E30]" />
            <h2 className="text-xl font-bold text-[#141E30]">
              Recent Quiz History
            </h2>
          </div>
          {recentHistory.length > 0 && (
            <span className="text-xs text-[#64748B]">
              Menampilkan {recentHistory.length} sesi terakhir
            </span>
          )}
        </div>

        {recentHistory.length === 0 ? (
          <Card className="text-center py-10 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F3EFE6] text-[#64748B] flex items-center justify-center mx-auto">
              <History className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-[#141E30]">
                Belum Ada Riwayat Quiz
              </h3>
              <p className="text-sm text-[#64748B] max-w-md mx-auto">
                Mulai sesi latihan pertama Anda untuk melihat statistik akurasi, skor, dan perkembangan bab secara otomatis.
              </p>
            </div>
            <div className="pt-2">
              <Link to="/quiz/setup">
                <Button variant="primary">Mulai Quiz Pertama</Button>
              </Link>
            </div>
          </Card>
        ) : (
          <Card padding="p-0" className="overflow-hidden">
            <div className="divide-y divide-[#F0EAE0]">
              {recentHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF8F4]/70 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-[#141E30]">
                        {item.isReviewMode
                          ? 'Review Kosakata Salah'
                          : `${item.bookTitle} — Bab ${item.chapter}`}
                      </span>
                      <Badge
                        variant={
                          item.accuracy >= 80
                            ? 'success'
                            : item.accuracy >= 60
                              ? 'navy'
                              : 'accent'
                        }
                      >
                        {item.accuracy}% Akurasi
                      </Badge>
                    </div>
                    <p className="text-xs text-[#64748B]">
                      {formatRelativeDate(item.completedAt)} • Durasi{' '}
                      {formatDuration(item.durationSeconds)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-xs sm:text-sm">
                    <span className="font-medium text-[#141E30]">
                      Skor:{' '}
                      <strong>
                        {item.correctAnswers}/{item.totalQuestions}
                      </strong>
                    </span>
                    {!item.isReviewMode && item.bookId && item.chapter && (
                      <Link
                        to={`/quiz/setup?book=${item.bookId}&chapter=${item.chapter}`}
                        className="text-xs font-medium text-[#B91C1C] hover:underline"
                      >
                        Latih Lagi
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
