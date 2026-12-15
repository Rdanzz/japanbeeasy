import React from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import MultipleChoice from './MultipleChoice';
import TypingAnswer from './TypingAnswer';

export default function QuizCard({
  question,
  currentAnswer,
  isLastQuestion,
  onSelectOption,
  onSubmitTyping,
  onNext,
}) {
  const isAnswered = Boolean(currentAnswer);
  const directionLabel =
    question.direction === 'jp-to-id'
      ? 'Jepang → Indonesia'
      : 'Indonesia → Jepang';

  const typeLabel =
    question.type === 'multiple-choice' ? 'Pilihan Ganda' : 'Ketik Jawaban';

  return (
    <Card className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#F0EAE0]">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="navy">{directionLabel}</Badge>
          <Badge variant="neutral">{typeLabel}</Badge>
          <Badge variant="neutral">{question.vocab.category}</Badge>
        </div>
        <span className="text-xs font-medium text-[#64748B]">
          Bab {question.vocab.chapter}
        </span>
      </div>

      <div className="py-4 text-center space-y-2">
        <p className="text-xs uppercase tracking-wider font-medium text-[#64748B]">
          {question.direction === 'jp-to-id'
            ? 'Apa arti kosakata berikut?'
            : 'Apa bahasa Jepang dari kata berikut?'}
        </p>
        <h2
          className={`font-bold text-[#141E30] ${
            question.direction === 'jp-to-id'
              ? 'font-jp text-3xl sm:text-5xl tracking-wide'
              : 'text-2xl sm:text-4xl'
          }`}
        >
          {question.promptText}
        </h2>
        {question.direction === 'jp-to-id' && question.promptSubtext && (
          <p className="font-jp text-base sm:text-lg text-[#64748B]">
            {question.promptSubtext}
          </p>
        )}
      </div>

      {question.type === 'multiple-choice' ? (
        <MultipleChoice
          options={question.options}
          currentAnswer={currentAnswer}
          onSelect={onSelectOption}
        />
      ) : (
        <TypingAnswer
          question={question}
          currentAnswer={currentAnswer}
          onSubmit={onSubmitTyping}
        />
      )}

      {isAnswered && (
        <div
          className={`p-4 sm:p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-up ${
            currentAnswer.isCorrect
              ? 'bg-[#ECFDF5] border-[#BBF7D0]'
              : 'bg-[#FEF2F2] border-[#FECACA]'
          }`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {currentAnswer.isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
                  <span className="font-semibold text-sm text-[#14532D]">
                    Jawaban Benar
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-[#B91C1C]" />
                  <span className="font-semibold text-sm text-[#7F1D1D]">
                    Kurang Tepat
                  </span>
                </>
              )}
            </div>

            {!currentAnswer.isCorrect && (
              <p className="text-sm text-[#7F1D1D]">
                Jawaban benar:{' '}
                <span className="font-semibold font-jp">
                  {question.correctAnswerDisplay}
                </span>
              </p>
            )}

            <p className="text-xs text-[#475569] font-jp">
              {question.vocab.japanese} ({question.vocab.hiragana} •{' '}
              {question.vocab.romaji}) — {question.vocab.meaning}
            </p>
          </div>

          <Button
            variant={currentAnswer.isCorrect ? 'primary' : 'accent'}
            size="md"
            onClick={onNext}
            className="shrink-0"
          >
            <span>{isLastQuestion ? 'Lihat Hasil' : 'Next Question'}</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </Card>
  );
}
