import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Eye,
  EyeOff,
  Play,
  Search,
  Sparkles,
  ArrowRight,
  Lock,
} from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import {
  BOOKS,
  getBookById,
  getVocabularyByBookAndChapter,
  normalizeAnswer,
} from '../utils/quizHelpers';

export default function VocabularyList() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialBookId =
    getBookById(searchParams.get('book'))?.id || BOOKS[0].id;
  const [selectedBookId, setSelectedBookId] = useState(initialBookId);

  const selectedBook = useMemo(
    () => getBookById(selectedBookId) || BOOKS[0],
    [selectedBookId]
  );

  const chaptersMeta = useMemo(() => {
    return selectedBook.chapters.map((ch) => ({
      ...ch,
      vocabCount: getVocabularyByBookAndChapter(selectedBook.id, ch.chapter)
        .length,
    }));
  }, [selectedBook]);

  const firstAvailableChapter = useMemo(() => {
    const found = chaptersMeta.find((c) => c.vocabCount > 0);
    return found ? found.chapter : selectedBook.chapterRange[0];
  }, [chaptersMeta, selectedBook]);

  const paramChapter = Number(searchParams.get('chapter'));
  const [selectedChapter, setSelectedChapter] = useState(() => {
    if (
      paramChapter &&
      paramChapter >= selectedBook.chapterRange[0] &&
      paramChapter <= selectedBook.chapterRange[1]
    ) {
      return paramChapter;
    }
    return firstAvailableChapter;
  });

  useEffect(() => {
    const [minCh, maxCh] = selectedBook.chapterRange;
    if (selectedChapter < minCh || selectedChapter > maxCh) {
      setSelectedChapter(firstAvailableChapter);
    }
  }, [selectedBook, selectedChapter, firstAvailableChapter]);

  useEffect(() => {
    setSearchParams(
      { book: selectedBookId, chapter: String(selectedChapter) },
      { replace: true }
    );
  }, [selectedBookId, selectedChapter, setSearchParams]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [hideMeaning, setHideMeaning] = useState(false);
  const [showRomaji, setShowRomaji] = useState(true);
  const [revealedIds, setRevealedIds] = useState({});

  useEffect(() => {
    setRevealedIds({});
  }, [selectedBookId, selectedChapter, hideMeaning]);

  useEffect(() => {
    setSelectedCategory('Semua');
  }, [selectedBookId, selectedChapter]);

  const chapterVocabulary = useMemo(
    () => getVocabularyByBookAndChapter(selectedBookId, selectedChapter),
    [selectedBookId, selectedChapter]
  );

  const availableCategories = useMemo(() => {
    const uniqueCats = Array.from(
      new Set(chapterVocabulary.map((item) => item.category).filter(Boolean))
    );
    return ['Semua', ...uniqueCats];
  }, [chapterVocabulary]);

  const currentChapterInfo = useMemo(
    () => chaptersMeta.find((c) => c.chapter === Number(selectedChapter)),
    [chaptersMeta, selectedChapter]
  );

  const filteredVocabulary = useMemo(() => {
    const query = normalizeAnswer(searchQuery);
    return chapterVocabulary.filter((item) => {
      if (
        selectedCategory !== 'Semua' &&
        item.category !== selectedCategory
      ) {
        return false;
      }
      if (!query) return true;
      return (
        normalizeAnswer(item.japanese).includes(query) ||
        normalizeAnswer(item.hiragana).includes(query) ||
        normalizeAnswer(item.romaji).includes(query) ||
        normalizeAnswer(item.meaning).includes(query)
      );
    });
  }, [chapterVocabulary, selectedCategory, searchQuery]);

  const toggleRevealCard = (id) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
            Belajar &amp; Hafalan
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#141E30]">
            Daftar Kosakata per Bab
          </h1>
          <p className="text-sm text-[#475569]">
            Pelajari kosakata terlebih dahulu, uji ingatan dengan menyembunyikan arti, lalu mulai latihan quiz saat sudah hafal.
          </p>
        </div>

        {chapterVocabulary.length > 0 && (
          <Link
            to={`/quiz/setup?book=${selectedBookId}&chapter=${selectedChapter}`}
            className="shrink-0"
          >
            <Button variant="accent" size="md">
              <Play className="w-4 h-4 fill-current" />
              <span>Sudah Hafal? Latihan Bab {selectedChapter}</span>
            </Button>
          </Link>
        )}
      </div>

      {/* Book, Chapter, Search & Study Controls */}
      <Card padding="p-5" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-4 space-y-1.5">
            <label
              htmlFor="vocab-book"
              className="block text-xs font-semibold uppercase tracking-wider text-[#64748B]"
            >
              Buku
            </label>
            <select
              id="vocab-book"
              value={selectedBookId}
              onChange={(e) => setSelectedBookId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E0D3] bg-[#FAF8F4] text-sm font-medium text-[#141E30] focus:outline-none focus:border-[#141E30]"
            >
              {BOOKS.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title} (Bab {book.chapterRange[0]}–{book.chapterRange[1]})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 space-y-1.5">
            <label
              htmlFor="vocab-chapter"
              className="block text-xs font-semibold uppercase tracking-wider text-[#64748B]"
            >
              Bab
            </label>
            <select
              id="vocab-chapter"
              value={selectedChapter}
              onChange={(e) => setSelectedChapter(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E0D3] bg-[#FAF8F4] text-sm font-medium text-[#141E30] focus:outline-none focus:border-[#141E30]"
            >
              {chaptersMeta.map((ch) => (
                <option key={ch.chapter} value={ch.chapter}>
                  Bab {ch.chapter}: {ch.topic}{' '}
                  {ch.vocabCount > 0 ? `(${ch.vocabCount} kata)` : '(Kosong)'}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 space-y-1.5">
            <label
              htmlFor="vocab-search"
              className="block text-xs font-semibold uppercase tracking-wider text-[#64748B]"
            >
              Cari Kosakata
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="vocab-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Kanji, kana, romaji, arti..."
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#E7E0D3] bg-[#FAF8F4] text-sm text-[#141E30] focus:bg-white focus:outline-none focus:border-[#141E30]"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-[#F0EAE0]">
          <div className="flex flex-wrap items-center gap-1.5">
            {availableCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === category
                    ? 'bg-[#141E30] text-[#FAF8F4]'
                    : 'bg-[#FAF8F4] text-[#475569] hover:bg-[#F3EFE6] border border-[#E7E0D3]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHideMeaning((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                hideMeaning
                  ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                  : 'bg-white text-[#141E30] border-[#E7E0D3] hover:bg-[#F3EFE6]'
              }`}
            >
              {hideMeaning ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
              <span>
                {hideMeaning ? 'Arti Disembunyikan' : 'Sembunyikan Arti'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowRomaji((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                showRomaji
                  ? 'bg-[#141E30]/8 text-[#141E30] border-[#141E30]/20'
                  : 'bg-white text-[#64748B] border-[#E7E0D3] hover:bg-[#F3EFE6]'
              }`}
            >
              <span>{showRomaji ? 'Romaji: Aktif' : 'Romaji: Tersembunyi'}</span>
            </button>
          </div>
        </div>
      </Card>

      {/* Chapter Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <Badge variant="navy">
            {selectedBook.title} • Bab {selectedChapter}
          </Badge>
          {currentChapterInfo && (
            <span className="text-sm font-semibold text-[#141E30]">
              {currentChapterInfo.topic}
            </span>
          )}
        </div>
        <span className="text-xs text-[#64748B]">
          Menampilkan {filteredVocabulary.length} dari {chapterVocabulary.length}{' '}
          kosakata
        </span>
      </div>

      {/* Vocabulary Cards or Empty State */}
      {chapterVocabulary.length === 0 ? (
        <Card className="text-center py-12 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#F3EFE6] text-[#64748B] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-lg font-bold text-[#141E30]">
              Kosakata Bab {selectedChapter} Belum Diisi
            </h2>
            <p className="text-sm text-[#64748B]">
              Kosakata lengkap Minna no Nihongo I (Bab 1–25) tersedia melalui dataset CSV, dan Minna no Nihongo II saat ini tersedia pada Bab 26–30. Silakan pilih bab yang tersedia di bawah ini.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {chaptersMeta
              .filter((c) => c.vocabCount > 0)
              .map((ch) => (
                <Button
                  key={ch.chapter}
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelectedChapter(ch.chapter)}
                >
                  Bab {ch.chapter} ({ch.vocabCount} kata)
                </Button>
              ))}
          </div>
        </Card>
      ) : filteredVocabulary.length === 0 ? (
        <Card className="text-center py-10 space-y-2">
          <p className="font-semibold text-[#141E30]">
            Kosakata tidak ditemukan
          </p>
          <p className="text-sm text-[#64748B]">
            Coba ubah kata kunci pencarian atau pilih kategori &ldquo;Semua&rdquo;.
          </p>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVocabulary.map((item, idx) => {
              const isMeaningVisible = !hideMeaning || Boolean(revealedIds[item.id]);

              return (
                <Card
                  key={item.id}
                  hoverable
                  padding="p-5"
                  className="flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#64748B]">
                        #{idx + 1}
                      </span>
                      <Badge variant="neutral">{item.category}</Badge>
                    </div>

                    <div className="space-y-1 pt-1">
                      <h2 className="font-jp text-2xl font-bold text-[#141E30] tracking-wide">
                        {item.japanese}
                      </h2>
                      {item.japanese !== item.hiragana && (
                        <p className="font-jp text-sm text-[#475569]">
                          {item.hiragana}
                        </p>
                      )}
                      {showRomaji && (
                        <p className="text-xs font-medium text-[#B91C1C]">
                          {item.romaji}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#F0EAE0]">
                    {isMeaningVisible ? (
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#141E30]">
                          {item.meaning}
                        </p>
                        {hideMeaning && (
                          <button
                            type="button"
                            onClick={() => toggleRevealCard(item.id)}
                            className="text-[11px] text-[#64748B] hover:text-[#141E30] cursor-pointer"
                          >
                            Tutup
                          </button>
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleRevealCard(item.id)}
                        className="w-full py-1.5 px-3 rounded-lg bg-[#FAF8F4] hover:bg-[#F3EFE6] border border-dashed border-[#D6CCB8] text-xs font-medium text-[#475569] transition-colors cursor-pointer"
                      >
                        Klik untuk lihat arti
                      </button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>

          <Card className="bg-[#FCFBF8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#B91C1C]/10 text-[#B91C1C] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#141E30]">
                  Sudah hafal kosakata Bab {selectedChapter}?
                </h3>
                <p className="text-xs text-[#475569] mt-0.5">
                  Langsung uji ingatan Anda dengan kuis pilihan ganda atau ketik jawaban.
                </p>
              </div>
            </div>

            <Link
              to={`/quiz/setup?book=${selectedBookId}&chapter=${selectedChapter}`}
              className="shrink-0"
            >
              <Button variant="primary" size="md">
                <BookOpen className="w-4 h-4" />
                <span>Mulai Latihan Bab {selectedChapter}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </Card>
        </>
      )}
    </div>
  );
}
