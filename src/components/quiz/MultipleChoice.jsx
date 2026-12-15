import React from 'react';
import { Check, X } from 'lucide-react';

export default function MultipleChoice({
  options = [],
  currentAnswer = null,
  onSelect,
}) {
  const isAnswered = Boolean(currentAnswer);
  const optionLetters = ['A', 'B', 'C', 'D'];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {options.map((option, idx) => {
        const isSelected =
          isAnswered && currentAnswer.selectedOptionId === option.id;
        const isCorrectOption = Boolean(option.isCorrect);

        let containerStyle =
          'bg-[#FAF8F4] border-[#E7E0D3] text-[#141E30] hover:border-[#141E30] hover:bg-white cursor-pointer';
        let badgeStyle =
          'bg-white border-[#E7E0D3] text-[#475569]';

        if (isAnswered) {
          if (isCorrectOption) {
            containerStyle =
              'bg-[#ECFDF5] border-[#15803D] text-[#14532D] cursor-default';
            badgeStyle =
              'bg-[#15803D] border-[#15803D] text-white';
          } else if (isSelected && !isCorrectOption) {
            containerStyle =
              'bg-[#FEF2F2] border-[#B91C1C] text-[#7F1D1D] cursor-default';
            badgeStyle =
              'bg-[#B91C1C] border-[#B91C1C] text-white';
          } else {
            containerStyle =
              'bg-[#FAF8F4]/60 border-[#E7E0D3] text-[#94A3B8] opacity-70 cursor-default';
            badgeStyle =
              'bg-[#F3EFE6] border-[#E7E0D3] text-[#94A3B8]';
          }
        }

        return (
          <button
            key={option.id}
            type="button"
            disabled={isAnswered}
            onClick={() => onSelect(option)}
            className={`group flex items-center justify-between gap-3 p-4 rounded-xl border text-left transition-all duration-150 ${containerStyle}`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`w-7 h-7 rounded-lg border text-xs font-semibold flex items-center justify-center shrink-0 transition-colors ${badgeStyle}`}
              >
                {optionLetters[idx] || idx + 1}
              </span>
              <div className="min-w-0">
                <p className="font-medium text-sm sm:text-base break-words font-jp">
                  {option.label}
                </p>
                {option.subLabel && (
                  <p className="text-xs opacity-75 mt-0.5 truncate font-jp">
                    {option.subLabel}
                  </p>
                )}
              </div>
            </div>

            {isAnswered && isCorrectOption && (
              <Check className="w-5 h-5 text-[#15803D] shrink-0" />
            )}
            {isAnswered && isSelected && !isCorrectOption && (
              <X className="w-5 h-5 text-[#B91C1C] shrink-0" />
            )}
          </button>
        );
      })}
    </div>
  );
}
