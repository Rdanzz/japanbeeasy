import React from 'react';
import { Info } from 'lucide-react';
import BookCard from '../components/dashboard/BookCard';
import {
  BOOKS,
  getVocabularyByBook,
  getVocabularyByBookAndChapter,
} from '../utils/quizHelpers';

export default function BookSelection({ progress }) {
  return (
    <div className="space-y-8 animate-fade-up">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
          Kurikulum Minna no Nihongo
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#141E30]">
          Pilih Buku Pembelajaran
        </h1>
        <p className="text-sm sm:text-base text-[#475569] max-w-2xl">
          Pilih antara Minna no Nihongo I (Bab 1–25) untuk tingkat pemula atau Minna no Nihongo II (Bab 26–50) untuk tingkat dasar lanjutan.
        </p>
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

      <div className="p-4 sm:p-5 rounded-2xl bg-[#F3EFE6]/80 border border-[#E7E0D3] flex items-start gap-3">
        <Info className="w-5 h-5 text-[#141E30] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-[#475569] space-y-1">
          <p className="font-semibold text-[#141E30]">Catatan Dataset Kosakata</p>
          <p>
            Minna no Nihongo I (Bab 1–25) dimuat langsung dari dataset CSV Anda (937 kosakata), sedangkan Minna no Nihongo II saat ini memuat dataset contoh pada Bab 26–30 dan siap dilengkapi hingga Bab 50.
          </p>
        </div>
      </div>
    </div>
  );
}
