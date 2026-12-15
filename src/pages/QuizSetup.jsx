import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Play,
  ArrowRightLeft,
  ListChecks,
  Hash,
  Shuffle,
  AlertCircle,
} from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import {
  BOOKS,
  getBookById,
  getVocabularyByBookAndChapter,
  getVocabularyById,
} from '../utils/quizHelpers';

function OptionGroup({ title, icon: Icon, options, value, onChange }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-semibold text-[#141E30]">
        {Icon && <Icon className="w-4 h-4 text-[#B91C1C]" />}
        <span>{title}</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {options.map((opt) => {
          const isSelected = value === opt.value;
          const isDisabled = Boolean(opt.disabled);
          return (
            <button
              key={opt.value}
              type="button"
              disabled={isDisabled}
              onClick={() => !isDisabled && onChange(opt.value)}
              className={`p-3.5 rounded-xl border text-left transition-all duration-150 ${
                isDisabled
                  ? 'bg-[#FAF8F4]/60 border-[#E7E0D3] text-[#94A3B8] opacity-60 cursor-not-allowed'
                  : isSelected
                    ? 'bg-[#141E30] border-[#141E30] text-[#FAF8F4] shadow-xs cursor-pointer'
                    : 'bg-[#FAF8F4] border-[#E7E0D3] text-[#141E30] hover:bg-white hover:border-[#C9BEA8] cursor-pointer'
              }`}
            >
              <p className="text-sm font-semibold">{opt.label}</p>
              {opt.desc && (
                <p
                  className={`text-xs mt-0.5 ${
                    isSelected && !isDisabled ? 'text-[#CBD5E1]' : 'text-[#64748B]'
                  }`}
                >
                  {opt.desc}
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function QuizSetup({ onStartQuiz }) {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const reviewVocabIds = location.state?.reviewVocabIds || null;
  const isReviewMode = Boolean(reviewVocabIds && reviewVocabIds.length > 0);

  const initialBookId =
    getBookById(searchParams.get('book'))?.id || BOOKS[0].id;
  const [selectedBookId, setSelectedBookId] = useState(initialBookId);

  const availableChaptersForBook = useMemo(() => {
    const book = getBookById(selectedBookId);
    if (!book) return [];
    return book.chapters.map((ch) => ({
      ...ch,
      vocabCount: getVocabularyByBookAndChapter(book.id, ch.chapter).length,
    }));
  }, [selectedBookId]);

  const firstActiveChapter = useMemo(() => {
    const found = availableChaptersForBook.find((c) => c.vocabCount > 0);
    return found ? found.chapter : availableChaptersForBook[0]?.chapter || 1;
  }, [availableChaptersForBook]);

  const paramChapter = Number(searchParams.get('chapter'));
  const [selectedChapter, setSelectedChapter] = useState(() => {
    if (
      paramChapter &&
      getVocabularyByBookAndChapter(initialBookId, paramChapter).length > 0
    ) {
      return paramChapter;
    }
    return firstActiveChapter;
  });

  useEffect(() => {
    const currentValid =
      getVocabularyByBookAndChapter(selectedBookId, selectedChapter).length > 0;
    if (!currentValid) {
      setSelectedChapter(firstActiveChapter);
    }
  }, [selectedBookId, selectedChapter, firstActiveChapter]);

  const [direction, setDirection] = useState('jp-to-id');
  const [quizType, setQuizType] = useState('multiple-choice');
  const [questionCount, setQuestionCount] = useState('10');
  const [order, setOrder] = useState('random');

  const reviewVocabulary = useMemo(() => {
    if (!isReviewMode) return [];
    return reviewVocabIds.map((id) => getVocabularyById(id)).filter(Boolean);
  }, [isReviewMode, reviewVocabIds]);

  const chapterVocab = useMemo(
    () => getVocabularyByBookAndChapter(selectedBookId, selectedChapter),
    [selectedBookId, selectedChapter]
  );

  const activePool = isReviewMode ? reviewVocabulary : chapterVocab;

  useEffect(() => {
    if (activePool.length === 0) return;
    if (questionCount === '20' && activePool.length < 20) {
      setQuestionCount('all');
    } else if (questionCount === '10' && activePool.length < 10) {
      setQuestionCount('all');
    }
  }, [activePool.length, questionCount]);

  const effectiveQuestionCount =
    questionCount === 'all'
      ? activePool.length
      : Math.min(Number(questionCount) || activePool.length, activePool.length);

  const selectedBook = getBookById(selectedBookId);
  const selectedChapterMeta = selectedBook?.chapters.find(
    (c) => c.chapter === Number(selectedChapter)
  );

  const handleStart = () => {
    if (activePool.length === 0) return;

    const started = onStartQuiz({
      bookId: isReviewMode ? null : selectedBookId,
      chapter: isReviewMode ? null : selectedChapter,
      customVocabulary: isReviewMode ? reviewVocabulary : null,
      isReviewMode,
      config: {
        direction,
        type: quizType,
        count: questionCount,
        order,
      },
    });

    if (started) {
      navigate('/quiz');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
      <div className="space-y-1.5">
        <Link
          to={isReviewMode ? '/review' : `/books/${selectedBookId}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#141E30] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>
            {isReviewMode
              ? 'Kembali ke Vocabulary Review'
              : `Kembali ke ${selectedBook?.title || 'Daftar Bab'}`}
          </span>
        </Link>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#141E30]">
            Konfigurasi Quiz
          </h1>
          <Badge variant="accent">
            {isReviewMode
              ? `Mode Review (${activePool.length} kata)`
              : `${selectedBook?.title} • Bab ${selectedChapter}`}
          </Badge>
        </div>
        <p className="text-sm text-[#475569]">
          Sesuaikan arah soal, tipe kuis, jumlah pertanyaan, dan urutan sebelum memulai latihan.
        </p>
      </div>

      {!isReviewMode && (
        <Card className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="quiz-book"
                className="block text-xs font-semibold uppercase tracking-wider text-[#64748B]"
              >
                Buku
              </label>
              <select
                id="quiz-book"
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

            <div className="space-y-1.5">
              <label
                htmlFor="quiz-chapter"
                className="block text-xs font-semibold uppercase tracking-wider text-[#64748B]"
              >
                Bab
              </label>
              <select
                id="quiz-chapter"
                value={selectedChapter}
                onChange={(e) => setSelectedChapter(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E0D3] bg-[#FAF8F4] text-sm font-medium text-[#141E30] focus:outline-none focus:border-[#141E30]"
              >
                {availableChaptersForBook.map((ch) => (
                  <option
                    key={ch.chapter}
                    value={ch.chapter}
                    disabled={ch.vocabCount === 0}
                  >
                    Bab {ch.chapter}: {ch.topic}{' '}
                    {ch.vocabCount > 0
                      ? `(${ch.vocabCount} kata)`
                      : '(Belum tersedia)'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedChapterMeta && (
            <div className="text-xs text-[#475569] bg-[#FAF8F4] px-3.5 py-2.5 rounded-xl border border-[#E7E0D3] flex items-center justify-between">
              <span>
                Topik: <strong className="text-[#141E30]">{selectedChapterMeta.topic}</strong>
              </span>
              <span className="font-medium text-[#141E30]">
                {activePool.length} kosakata tersedia
              </span>
            </div>
          )}
        </Card>
      )}

      <Card className="space-y-6">
        <OptionGroup
          title="Arah Pertanyaan"
          icon={ArrowRightLeft}
          value={direction}
          onChange={setDirection}
          options={[
            {
              value: 'jp-to-id',
              label: 'Japanese → Indonesian',
              desc: 'Tebak arti bahasa Indonesia',
            },
            {
              value: 'id-to-jp',
              label: 'Indonesian → Japanese',
              desc: 'Tebak kata bahasa Jepang',
            },
            {
              value: 'random',
              label: 'Random Direction',
              desc: 'Acak dua arah setiap soal',
            },
          ]}
        />

        <OptionGroup
          title="Jenis Quiz"
          icon={ListChecks}
          value={quizType}
          onChange={setQuizType}
          options={[
            {
              value: 'multiple-choice',
              label: 'Multiple Choice',
              desc: '4 pilihan jawaban',
            },
            {
              value: 'typing',
              label: 'Typing Answer',
              desc: 'Ketik jawaban langsung',
            },
            {
              value: 'mixed',
              label: 'Mixed Quiz',
              desc: 'Kombinasi acak keduanya',
            },
          ]}
        />

        <OptionGroup
          title="Jumlah Soal"
          icon={Hash}
          value={questionCount}
          onChange={setQuestionCount}
          options={[
            {
              value: '10',
              label: '10 Questions',
              desc:
                activePool.length < 10
                  ? `Minimal 10 kata (tersedia ${activePool.length})`
                  : 'Sesi singkat & fokus',
              disabled: activePool.length < 10,
            },
            {
              value: '20',
              label: '20 Questions',
              desc:
                activePool.length < 20
                  ? `Minimal 20 kata (tersedia ${activePool.length})`
                  : 'Latihan intensif',
              disabled: activePool.length < 20,
            },
            {
              value: 'all',
              label: 'All Vocabulary',
              desc: `${activePool.length} kosakata tersedia`,
            },
          ]}
        />

        <OptionGroup
          title="Urutan Soal"
          icon={Shuffle}
          value={order}
          onChange={setOrder}
          options={[
            {
              value: 'sequential',
              label: 'Sequential',
              desc: 'Sesuai urutan dataset',
            },
            {
              value: 'random',
              label: 'Random',
              desc: 'Acak setiap sesi quiz',
            },
          ]}
        />

        {activePool.length === 0 ? (
          <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-center gap-2.5 text-sm text-[#B91C1C]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              Tidak ada kosakata yang tersedia pada pilihan ini. Silakan pilih bab lain.
            </span>
          </div>
        ) : (
          <div className="pt-2 border-t border-[#F0EAE0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-[#64748B]">
              Siap menguji {effectiveQuestionCount} pertanyaan unik dari {activePool.length} kosakata yang tersedia pada bab ini.
            </p>
            <Button
              variant="accent"
              size="lg"
              onClick={handleStart}
              className="shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Quiz</span>
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
