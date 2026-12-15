import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  RotateCcw,
  BookOpen,
  LayoutDashboard,
  CheckCircle2,
  XCircle,
  Filter,
} from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import QuizResultCard from '../components/quiz/QuizResultCard';
import { loadLastQuizResult } from '../utils/storageHelpers';
import { getVocabularyById } from '../utils/quizHelpers';

export default function QuizResult({ onRetryQuiz }) {
  const navigate = useNavigate();
  const result = loadLastQuizResult();
  const [answerFilter, setAnswerFilter] = useState('all');

  if (!result) {
    return (
      <div className="max-w-xl mx-auto py-8 animate-fade-up">
        <Card className="text-center py-12 space-y-4">
          <h1 className="text-xl font-bold text-[#141E30]">
            Hasil Quiz Tidak Tersedia
          </h1>
          <p className="text-sm text-[#64748B]">
            Selesaikan satu sesi quiz terlebih dahulu untuk melihat ringkasan hasil.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link to="/quiz/setup">
              <Button variant="accent">Mulai Quiz</Button>
            </Link>
            <Link to="/">
              <Button variant="secondary">Dashboard</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const handleRetry = () => {
    const customVocabulary = result.isReviewMode
      ? (result.vocabIds || []).map((id) => getVocabularyById(id)).filter(Boolean)
      : null;

    const ok = onRetryQuiz({
      bookId: result.bookId,
      chapter: result.chapter,
      customVocabulary,
      isReviewMode: result.isReviewMode,
      config: result.config,
    });

    if (ok) {
      navigate('/quiz');
    }
  };

  const handleReviewIncorrectOnly = () => {
    const wrongVocabIds = Array.from(
      new Set(
        result.answers.filter((a) => !a.isCorrect).map((a) => a.vocabId)
      )
    );
    const wrongVocab = wrongVocabIds
      .map((id) => getVocabularyById(id))
      .filter(Boolean);

    if (wrongVocab.length > 0) {
      const ok = onRetryQuiz({
        bookId: null,
        chapter: null,
        customVocabulary: wrongVocab,
        isReviewMode: true,
        config: {
          ...result.config,
          count: 'all',
        },
      });
      if (ok) {
        navigate('/quiz');
        return;
      }
    }
    navigate('/review');
  };

  const displayedAnswers =
    answerFilter === 'incorrect'
      ? result.answers.filter((a) => !a.isCorrect)
      : result.answers;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <QuizResultCard result={result} />

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="accent" onClick={handleRetry}>
          <RotateCcw className="w-4 h-4" />
          <span>Retry Quiz</span>
        </Button>

        {result.incorrectAnswers > 0 && (
          <Button variant="primary" onClick={handleReviewIncorrectOnly}>
            <Filter className="w-4 h-4" />
            <span>Review Incorrect Answers ({result.incorrectAnswers})</span>
          </Button>
        )}

        <Link
          to={result.bookId ? `/books/${result.bookId}` : '/books'}
        >
          <Button variant="secondary">
            <BookOpen className="w-4 h-4" />
            <span>Back to Chapter</span>
          </Button>
        </Link>

        <Link to="/">
          <Button variant="ghost">
            <LayoutDashboard className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Button>
        </Link>
      </div>

      {/* Review Answers List */}
      <Card padding="p-0" className="overflow-hidden">
        <div className="p-5 sm:px-6 border-b border-[#E7E0D3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#141E30]">Review Answers</h2>
            <p className="text-xs text-[#64748B]">
              Periksa detail jawaban Anda untuk setiap pertanyaan pada sesi ini.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-[#FAF8F4] border border-[#E7E0D3] p-1 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setAnswerFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                answerFilter === 'all'
                  ? 'bg-[#141E30] text-white'
                  : 'text-[#475569] hover:text-[#141E30]'
              }`}
            >
              Semua ({result.answers.length})
            </button>
            <button
              type="button"
              onClick={() => setAnswerFilter('incorrect')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                answerFilter === 'incorrect'
                  ? 'bg-[#B91C1C] text-white'
                  : 'text-[#475569] hover:text-[#141E30]'
              }`}
            >
              Salah ({result.incorrectAnswers})
            </button>
          </div>
        </div>

        {displayedAnswers.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            Tidak ada jawaban salah pada sesi ini. Kerja bagus!
          </div>
        ) : (
          <div className="divide-y divide-[#F0EAE0]">
            {displayedAnswers.map((ans, idx) => (
              <div
                key={`${ans.vocabId}-${idx}`}
                className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#64748B]">
                      #{ans.questionIndex + 1}
                    </span>
                    <span className="font-jp font-bold text-base text-[#141E30]">
                      {ans.japanese}
                    </span>
                    {ans.japanese !== ans.hiragana && (
                      <span className="font-jp text-xs text-[#64748B]">
                        ({ans.hiragana})
                      </span>
                    )}
                    <span className="text-xs text-[#64748B]">
                      • {ans.romaji}
                    </span>
                  </div>

                  <p className="text-sm text-[#3B475C]">
                    Arti: <strong className="text-[#141E30]">{ans.meaning}</strong>
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span
                      className={
                        ans.isCorrect ? 'text-[#15803D]' : 'text-[#B91C1C]'
                      }
                    >
                      Jawaban Anda:{' '}
                      <strong className="font-jp">{ans.userAnswer}</strong>
                    </span>
                    {!ans.isCorrect && (
                      <span className="text-[#475569]">
                        Seharusnya:{' '}
                        <strong className="font-jp text-[#141E30]">
                          {ans.correctAnswer}
                        </strong>
                      </span>
                    )}
                  </div>
                </div>

                <div className="shrink-0">
                  {ans.isCorrect ? (
                    <Badge variant="success">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Benar</span>
                    </Badge>
                  ) : (
                    <Badge variant="danger">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Salah</span>
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
