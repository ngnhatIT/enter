import { useEffect, useState, type FormEvent } from 'react';
import { Check, Keyboard } from 'lucide-react';
import type { TypeWordQuestion as TypeWordQuestionType } from '../../types/curriculum';
import { AudioControls } from './AudioControls';

export interface TypeWordQuestionProps {
  question: TypeWordQuestionType;
  onSubmitAnswer: (answer: string) => void;
  disabled: boolean;
  triedWrongValues: string[];
  selectedCorrectValue?: string;
}

/**
 * Renders an IOE-style typing exercise: either masked-letter word spelling
 * (e.g., "s _ h _ o l") or sentence cloze where the learner types the missing word.
 */
export function TypeWordQuestion({
  question,
  onSubmitAnswer,
  disabled,
  triedWrongValues,
  selectedCorrectValue,
}: TypeWordQuestionProps) {
  const [typedValue, setTypedValue] = useState('');

  useEffect(() => {
    setTypedValue('');
  }, [question.id]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = typedValue.trim();
    if (!cleaned || disabled) return;
    onSubmitAnswer(cleaned);
  };

  const isRevealed = Boolean(selectedCorrectValue) || disabled;
  const hasWrongAttempt = triedWrongValues.length > 0 && !isRevealed;

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <p className="text-xl font-bold leading-snug text-slate-800 sm:text-2xl">
          {question.promptVi}
        </p>
        <AudioControls audioText={question.audioText} />
      </div>

      <div className="rounded-2xl border-2 border-violet-200 bg-violet-50/70 p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-4">
          {question.visual && (
            <span className="text-4xl sm:text-5xl" aria-hidden="true">
              {question.visual}
            </span>
          )}

          {question.maskedWord && (
            <div className="space-y-1">
              <p className="font-mono text-3xl font-extrabold tracking-[0.2em] text-violet-900 sm:text-4xl">
                {isRevealed ? question.correctWord.split('').join(' ') : question.maskedWord}
              </p>
              {question.meaningVi && (
                <p className="text-base font-bold text-slate-600">
                  Nghĩa tiếng Việt: <span className="text-violet-800">{question.meaningVi}</span>
                </p>
              )}
            </div>
          )}

          {question.sentenceParts && (
            <div className="space-y-1.5">
              <p className="text-xl font-bold leading-relaxed text-slate-800 sm:text-2xl">
                <span>{question.sentenceParts[0]}</span>
                {isRevealed ? (
                  <span className="mx-1 inline-block rounded-xl border-2 border-emerald-500 bg-emerald-100 px-3 py-0.5 font-extrabold text-emerald-800">
                    {question.correctWord}
                  </span>
                ) : (
                  <span className="mx-1 inline-block min-w-18 rounded-xl border-2 border-dashed border-violet-400 bg-white px-3 py-0.5 text-center font-extrabold text-violet-500">
                    {typedValue.trim() || '______'}
                  </span>
                )}
                <span>{question.sentenceParts[1]}</span>
              </p>
              {question.meaningVi && (
                <p className="text-sm font-semibold text-slate-500">
                  💡 {question.meaningVi}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Keyboard
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={isRevealed ? question.correctWord : typedValue}
            onChange={(e) => setTypedValue(e.target.value)}
            disabled={disabled}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={question.maskedWord ? "Gõ chữ còn thiếu" : "Gõ từ vào đây"}
            aria-label="Nhập từ tiếng Anh"
            className={`min-h-[56px] w-full rounded-2xl border-2 py-3.5 pl-12 pr-4 text-xl font-extrabold outline-none transition ${
              isRevealed
                ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                : hasWrongAttempt
                  ? 'border-rose-300 bg-rose-50/40 text-slate-800 focus:border-violet-500'
                  : 'border-slate-200 bg-white text-slate-800 focus:border-violet-500'
            }`}
          />
        </div>
        <button
          type="submit"
          disabled={disabled || typedValue.trim().length === 0}
          className="chunky inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-violet-600 px-7 text-lg font-extrabold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          <Check className="h-5 w-5" aria-hidden="true" />
          <span>Kiểm tra</span>
        </button>
      </form>
    </div>
  );
}
