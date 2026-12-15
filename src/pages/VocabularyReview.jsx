import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  RotateCcw,
  Play,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { BOOKS, getBookById, getVocabularyById } from '../utils/quizHelpers';

export default function VocabularyReview({ progress, onToggleMastered }) {
  const navigate = useNavigate();
  const [selectedBook, setSelectedBook] = useState('all');
  const [selectedChapter, setSelectedChapter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('unmastered');

  const masteredSet = useMemo(
    () => new Set((progress.masteredVocabulary || []).map(String)),
    [progress.masteredVocabulary]
  );

  const incorrectEntries = useMemo(() => {
    return Object.values(progress.incorrectVocabulary || {})
      .map((entry) => {
        const vocab = getVocabularyById(entry.vocabId);
        if (!vocab) return null;
        return {
          ...vocab,
          mistakes: entry.mistakes || 1,
          lastMistakeAt: entry.lastMistakeAt,
          isMastered: masteredSet.has(String(vocab.id)),
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.mistakes - a.mistakes);
  }, [progress.incorrectVocabulary, masteredSet]);

  const availableChapters = useMemo(() => {
    const filteredByBook =
      selectedBook === 'all'
        ? incorrectEntries
        : incorrectEntries.filter((item) => item.book === selectedBook);
    return Array.from(new Set(filteredByBook.map((item) => item.chapter))).sort(
      (a, b) => a - b
    );
  }, [incorrectEntries, selectedBook]);

  const filteredItems = useMemo(() => {
    return incorrectEntries.filter((item) => {
      if (selectedBook !== 'all' && item.book !== selectedBook) return false;
      if (
        selectedChapter !== 'all' &&
        item.chapter !== Number(selectedChapter)
      ) {
        return false;
      }
      if (statusFilter === 'unmastered' && item.isMastered) return false;
      if (statusFilter === 'mastered' && !item.isMastered) return false;
      return true;
    });
  }, [incorrectEntries, selectedBook, selectedChapter, statusFilter]);

  const unmasteredVisibleIds = filteredItems
    .filter((item) => !item.isMastered)
    .map((item) => item.id);

  const allUnmasteredIds = incorrectEntries
    .filter((item) => !item.isMastered)
    .map((item) => item.id);

  const handlePracticeMistakes = () => {
    const idsToPractice =
      unmasteredVisibleIds.length > 0
        ? unmasteredVisibleIds
        : filteredItems.map((i) => i.id);

    if (idsToPractice.length === 0) return;

    navigate('/quiz/setup', {
      state: { reviewVocabIds: idsToPractice },
    });
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
            Vocabulary Review
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#141E30]">
            Daftar Kosakata yang Pernah Salah
          </h1>
          <p className="text-sm text-[#475569]">
            Tinjau kembali kata yang keliru, tandai jika sudah dikuasai, atau latih ulang melalui quiz khusus.
          </p>
        </div>

        {allUnmasteredIds.length > 0 && (
          <Button
            variant="accent"
            size="md"
            onClick={handlePracticeMistakes}
            disabled={filteredItems.length === 0}
            className="shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              Latihan Ulang ({unmasteredVisibleIds.length || filteredItems.length} kata)
            </span>
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card padding="p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="review-book"
              className="block text-xs font-semibold text-[#64748B]"
            >
              Filter Buku
            </label>
            <select
              id="review-book"
              value={selectedBook}
              onChange={(e) => {
                setSelectedBook(e.target.value);
                setSelectedChapter('all');
              }}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E7E0D3] bg-[#FAF8F4] text-sm text-[#141E30] focus:outline-none focus:border-[#141E30]"
            >
              <option value="all">Semua Buku</option>
              {BOOKS.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="review-chapter"
              className="block text-xs font-semibold text-[#64748B]"
            >
              Filter Bab
            </label>
            <select
              id="review-chapter"
              value={selectedChapter}
              onChange={(e) => setSelectedChapter(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E7E0D3] bg-[#FAF8F4] text-sm text-[#141E30] focus:outline-none focus:border-[#141E30]"
            >
              <option value="all">Semua Bab</option>
              {availableChapters.map((ch) => (
                <option key={ch} value={ch}>
                  Bab {ch}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="review-status"
              className="block text-xs font-semibold text-[#64748B]"
            >
              Status Penguasaan
            </label>
            <select
              id="review-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E7E0D3] bg-[#FAF8F4] text-sm text-[#141E30] focus:outline-none focus:border-[#141E30]"
            >
              <option value="unmastered">
                Perlu Review ({allUnmasteredIds.length})
              </option>
              <option value="mastered">
                Sudah Dikuasai ({incorrectEntries.length - allUnmasteredIds.length})
              </option>
              <option value="all">Semua ({incorrectEntries.length})</option>
            </select>
          </div>
        </div>
      </Card>

      {/* List or Empty State */}
      {incorrectEntries.length === 0 ? (
        <Card className="text-center py-12 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] text-[#15803D] flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#141E30]">
              Belum Ada Kosakata Salah
            </h2>
            <p className="text-sm text-[#64748B] max-w-md mx-auto">
              Kosakata yang pernah dijawab salah saat kuis akan muncul di sini secara otomatis untuk Anda pelajari ulang.
            </p>
          </div>
          <div className="pt-2">
            <Link to="/books">
              <Button variant="primary">
                <BookOpen className="w-4 h-4" />
                <span>Mulai Latihan Sekarang</span>
              </Button>
            </Link>
          </div>
        </Card>
      ) : filteredItems.length === 0 ? (
        <Card className="text-center py-10 space-y-2">
          <p className="font-semibold text-[#141E30]">
            Tidak ada kosakata yang cocok dengan filter
          </p>
          <p className="text-sm text-[#64748B]">
            Ubah filter buku, bab, atau status penguasaan untuk melihat daftar lainnya.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const book = getBookById(item.book);
            return (
              <Card
                key={item.id}
                padding="p-5"
                className={`flex flex-col justify-between gap-4 ${
                  item.isMastered ? 'bg-[#FCFBF8] opacity-85' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="navy">
                        {book?.id === 'minna-1' ? 'Minna I' : 'Minna II'} • Bab{' '}
                        {item.chapter}
                      </Badge>
                      <Badge variant="neutral">{item.category}</Badge>
                    </div>
                    <Badge variant={item.isMastered ? 'success' : 'danger'}>
                      {item.isMastered
                        ? 'Sudah Dikuasai'
                        : `${item.mistakes}x salah`}
                    </Badge>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <h3 className="font-jp text-2xl font-bold text-[#141E30]">
                        {item.japanese}
                      </h3>
                      {item.japanese !== item.hiragana && (
                        <span className="font-jp text-sm text-[#64748B]">
                          {item.hiragana}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-[#B91C1C]">
                      {item.romaji}
                    </p>
                    <p className="text-sm font-semibold text-[#3B475C] pt-1">
                      {item.meaning}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F0EAE0] flex items-center justify-between gap-2">
                  <Button
                    variant={item.isMastered ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => onToggleMastered(item.id)}
                    className="w-full"
                  >
                    {item.isMastered ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Kembalikan ke Review</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Tandai Dikuasai</span>
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
