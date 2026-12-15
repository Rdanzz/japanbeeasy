import React, { useState, useEffect, useRef } from 'react';
import { Send } from 'lucide-react';
import Button from '../common/Button';

export default function TypingAnswer({
  question,
  currentAnswer = null,
  onSubmit,
}) {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef(null);
  const isAnswered = Boolean(currentAnswer);

  useEffect(() => {
    setInputValue('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [question.questionIndex]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isAnswered || !inputValue.trim()) return;
    onSubmit(inputValue);
  };

  const placeholderText =
    question.direction === 'jp-to-id'
      ? 'Ketik arti bahasa Indonesia (contoh: Pelajar)...'
      : 'Ketik romaji, hiragana, atau kanji (contoh: gakusei)...';

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          ref={inputRef}
          type="text"
          value={isAnswered ? currentAnswer.userAnswer : inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={isAnswered}
          placeholder={placeholderText}
          autoComplete="off"
          className={`flex-1 px-4 py-3 rounded-xl border text-sm sm:text-base transition-colors focus:outline-none ${
            isAnswered
              ? currentAnswer.isCorrect
                ? 'bg-[#ECFDF5] border-[#15803D] text-[#14532D]'
                : 'bg-[#FEF2F2] border-[#B91C1C] text-[#7F1D1D]'
              : 'bg-[#FAF8F4] border-[#E7E0D3] text-[#141E30] focus:bg-white focus:border-[#141E30]'
          }`}
        />

        {!isAnswered && (
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={!inputValue.trim()}
            className="shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Check Answer</span>
          </Button>
        )}
      </div>

      {!isAnswered && (
        <p className="text-xs text-[#64748B]">
          {question.direction === 'jp-to-id'
            ? 'Spasi berlebih dan huruf kapital akan diabaikan secara otomatis.'
            : 'Anda dapat menjawab dengan romaji, hiragana, atau kanji. Huruf kapital dan spasi berlebih diabaikan.'}
        </p>
      )}
    </form>
  );
}
