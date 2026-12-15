import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import QuizProgress from '../components/quiz/QuizProgress';
import QuizCard from '../components/quiz/QuizCard';

export default function QuizPage({
  session,
  elapsedSeconds,
  onSelectOption,
  onSubmitTyping,
  onNextQuestion,
  onAbandonQuiz,
}) {
  const navigate = useNavigate();

  if (!session || session.isCompleted || !session.questions?.length) {
    return (
      <div className="max-w-xl mx-auto py-8 animate-fade-up">
        <Card className="text-center py-12 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#F3EFE6] text-[#141E30] flex items-center justify-center mx-auto">
            <SlidersHorizontal className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-[#141E30]">
              Belum Ada Sesi Quiz Aktif
            </h1>
            <p className="text-sm text-[#64748B] max-w-sm mx-auto">
              Silakan pilih buku, bab, dan konfigurasi quiz terlebih dahulu untuk memulai latihan.
            </p>
          </div>
          <div className="pt-2 flex items-center justify-center gap-3">
            <Link to="/quiz/setup">
              <Button variant="accent">Atur &amp; Mulai Quiz</Button>
            </Link>
            <Link to="/books">
              <Button variant="secondary">Pilih Buku</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const currentQuestion = session.questions[session.currentIndex];
  const score = session.answers.filter((a) => a.isCorrect).length;
  const isLastQuestion = session.currentIndex >= session.questions.length - 1;

  const handleNext = () => {
    const outcome = onNextQuestion();
    if (outcome?.finished) {
      navigate('/quiz/result');
    }
  };

  const handleExit = () => {
    const target = session.isReviewMode
      ? '/review'
      : session.bookId
        ? `/books/${session.bookId}`
        : '/quiz/setup';
    onAbandonQuiz();
    navigate(target);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-up">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#141E30] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Keluar Sesi</span>
        </button>

        <span className="text-xs font-medium text-[#475569]">
          {session.isReviewMode
            ? 'Review Kosakata Salah'
            : `${session.bookTitle} • Bab ${session.chapter}`}
        </span>
      </div>

      <QuizProgress
        currentIndex={session.currentIndex}
        totalQuestions={session.questions.length}
        score={score}
        elapsedSeconds={elapsedSeconds}
      />

      <QuizCard
        question={currentQuestion}
        currentAnswer={session.currentAnswer}
        isLastQuestion={isLastQuestion}
        onSelectOption={onSelectOption}
        onSubmitTyping={onSubmitTyping}
        onNext={handleNext}
      />
    </div>
  );
}
