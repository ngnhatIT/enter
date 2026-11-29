import type { FindErrorQuestion as FindErrorQuestionType } from '../../types/curriculum';
import { AudioControls } from './AudioControls';

export interface FindErrorQuestionProps {
  question: FindErrorQuestionType;
  onSubmitAnswer: (optionId: string) => void;
  disabled: boolean;
  triedWrongValues: string[];
  selectedCorrectValue?: string;
}

/**
 * Renders an IOE-style "Find the Error" question where 4 parts of a sentence
 * are underlined and labeled (A)-(D) for the learner to spot the mistake.
 */
export function FindErrorQuestion({
  question,
  onSubmitAnswer,
  disabled,
  triedWrongValues,
  selectedCorrectValue,
}: FindErrorQuestionProps) {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <p className="text-xl font-bold leading-snug text-slate-800 sm:text-2xl">
          {question.promptVi}
        </p>
        <AudioControls audioText={question.audioText} />
      </div>

      <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/40 p-5">
        <p className="text-xl font-bold leading-loose text-slate-800 sm:text-2xl">
          {question.segments.map((seg, idx) => {
            if (!seg.optionId) {
              return <span key={idx}>{seg.text}</span>;
            }
            const optId = seg.optionId;
            const isTriedWrong = triedWrongValues.includes(optId);
            const isSelectedCorrect =
              selectedCorrectValue === optId ||
              (disabled && optId === question.correctOptionId);

            let badgeCls =
              'border-b-4 border-sky-500 bg-sky-50 text-sky-900 hover:bg-sky-100';
            if (isSelectedCorrect) {
              badgeCls =
                'border-b-4 border-emerald-600 bg-emerald-100 text-emerald-900';
            } else if (isTriedWrong) {
              badgeCls =
                'border-b-4 border-rose-300 bg-rose-100 text-rose-400 line-through';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={disabled || isTriedWrong}
                onClick={() => onSubmitAnswer(optId)}
                className={`mx-0.5 inline-flex items-baseline gap-1 rounded-lg px-2 py-0.5 font-extrabold transition cursor-pointer disabled:cursor-not-allowed ${badgeCls}`}
              >
                <span className="text-xs font-black uppercase text-slate-500">
                  ({optId})
                </span>
                <span>{seg.text}</span>
              </button>
            );
          })}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {question.options.map((option) => {
          const isTriedWrong = triedWrongValues.includes(option.id);
          const isSelectedCorrect =
            selectedCorrectValue === option.id ||
            (disabled && option.id === question.correctOptionId);
          const isOptionDisabled = disabled || isTriedWrong;

          let cardClass =
            'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50';
          if (isSelectedCorrect) {
            cardClass =
              'border-emerald-500 bg-emerald-100 text-emerald-900 ring-2 ring-emerald-200';
          } else if (isTriedWrong) {
            cardClass =
              'border-rose-200 bg-rose-50 text-rose-400 line-through opacity-75 animate-gentle-shake';
          }

          return (
            <button
              key={option.id}
              type="button"
              disabled={isOptionDisabled}
              onClick={() => onSubmitAnswer(option.id)}
              className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-bold shadow-sm transition active:scale-95 disabled:cursor-not-allowed cursor-pointer ${cardClass}`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-extrabold uppercase text-slate-700">
                {option.id}
              </span>
              <span className="underline decoration-2 underline-offset-4">
                {option.text}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
