import type { FillBlankQuestion as FillBlankQuestionType } from '../../types/curriculum';
import { AudioControls } from './AudioControls';

export interface FillBlankQuestionProps {
  question: FillBlankQuestionType;
  onSubmitAnswer: (answer: string) => void;
  disabled: boolean;
  triedWrongValues: string[];
  selectedCorrectValue?: string;
}

/**
 * Renders a fill-in-the-blank sentence with clickable word chips.
 */
export function FillBlankQuestion({
  question,
  onSubmitAnswer,
  disabled,
  triedWrongValues,
  selectedCorrectValue,
}: FillBlankQuestionProps) {
  const filledText = selectedCorrectValue
    ? (question.choices.find((c) => c.id === selectedCorrectValue)?.text ??
      selectedCorrectValue)
    : undefined;

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <p className="text-xl font-bold leading-snug text-slate-800 sm:text-2xl">
          {question.promptVi}
        </p>
        <AudioControls audioText={question.audioText} />
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border-2 border-sky-200 bg-sky-50/60 p-5">
        {question.visual && (
          <span className="text-4xl sm:text-5xl" aria-hidden="true">
            {question.visual}
          </span>
        )}
        <p className="text-xl font-bold leading-relaxed text-slate-800 sm:text-2xl">
          <span>{question.sentenceParts[0]}</span>
          {filledText ? (
            <span className="mx-1 inline-block rounded-xl border-2 border-emerald-500 bg-emerald-100 px-3 py-0.5 font-extrabold text-emerald-800">
              {filledText}
            </span>
          ) : (
            <span className="mx-1 inline-block min-w-16 rounded-xl border-2 border-dashed border-sky-400 bg-white px-3 py-0.5 text-center font-extrabold text-sky-500">
              ___
            </span>
          )}
          <span>{question.sentenceParts[1]}</span>
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {question.choices.map((choice) => {
          const isTriedWrong = triedWrongValues.includes(choice.id);
          const isSelectedCorrect =
            selectedCorrectValue === choice.id ||
            (disabled && choice.id === question.correctChoiceId);
          const isChipDisabled = disabled || isTriedWrong;

          let chipClass =
            'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50';
          if (isSelectedCorrect) {
            chipClass =
              'border-emerald-500 bg-emerald-100 text-emerald-900 ring-2 ring-emerald-200';
          } else if (isTriedWrong) {
            chipClass =
              'border-rose-200 bg-rose-50 text-rose-400 line-through opacity-75 animate-gentle-shake';
          }

          return (
            <button
              key={choice.id}
              type="button"
              disabled={isChipDisabled}
              onClick={() => onSubmitAnswer(choice.id)}
              className={`inline-flex items-center gap-2 rounded-2xl border-2 px-5 py-3 text-lg font-bold shadow-sm transition active:scale-95 disabled:cursor-not-allowed ${chipClass}`}
            >
              {choice.visual && <span aria-hidden="true">{choice.visual}</span>}
              <span>{choice.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
