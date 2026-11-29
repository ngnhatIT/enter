import { Volume2 } from 'lucide-react';
import type { MultipleChoiceQuestion as MultipleChoiceQuestionType } from '../../types/curriculum';
import { speakEnglish } from '../../services/speech';
import { AudioControls } from './AudioControls';

export interface MultipleChoiceQuestionProps {
  question: MultipleChoiceQuestionType;
  onSubmitAnswer: (answer: string) => void;
  disabled: boolean;
  triedWrongValues: string[];
  selectedCorrectValue?: string;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

/**
 * Renders both 'multiple-choice' and 'listen-choose' questions with audio playback,
 * per-option pronunciation, and visual feedback for tried or correct options.
 */
export function MultipleChoiceQuestion({
  question,
  onSubmitAnswer,
  disabled,
  triedWrongValues,
  selectedCorrectValue,
}: MultipleChoiceQuestionProps) {
  const showPromptEn =
    Boolean(question.promptEn) &&
    (question.type !== 'listen-choose' || disabled);

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <p className="text-xl font-bold leading-snug text-slate-800 sm:text-2xl">
          {question.promptVi}
        </p>

        {question.type === 'listen-choose' && !disabled && (
          <p className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3.5 py-1 text-sm font-semibold text-indigo-700">
            🎧 Hãy bấm &ldquo;Nghe&rdquo; trước rồi chọn đáp án nhé!
          </p>
        )}

        <AudioControls audioText={question.audioText} />
      </div>

      {(question.visual || showPromptEn) && (
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border-2 border-amber-100 bg-amber-50/70 px-4 py-2.5">
          {question.visual && (
            <span className="text-3xl sm:text-4xl" aria-hidden="true">
              {question.visual}
            </span>
          )}
          {showPromptEn && (
            <p className="text-lg font-extrabold tracking-wide text-slate-800 sm:text-xl">
              {question.promptEn}
            </p>
          )}
        </div>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2">
        {question.options.map((option, index) => {
          const isTriedWrong = triedWrongValues.includes(option.id);
          const isSelectedCorrect =
            selectedCorrectValue === option.id ||
            (disabled && option.id === question.correctOptionId);
          const isOptionDisabled = disabled || isTriedWrong;

          let cardClass =
            'border-slate-200 bg-white text-slate-800 hover:border-[#2f5bea] hover:bg-blue-50';
          if (isSelectedCorrect) {
            cardClass =
              'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-200';
          } else if (isTriedWrong) {
            cardClass =
              'border-rose-200 bg-rose-50/80 text-rose-400 opacity-75 animate-gentle-shake';
          }

          return (
            <div key={option.id} className="flex items-stretch gap-2">
              <button
                type="button"
                disabled={isOptionDisabled}
                onClick={() => onSubmitAnswer(option.id)}
                className={`flex flex-1 items-center gap-3 chunky min-h-[56px] rounded-2xl border-2 px-3.5 py-3 text-left text-lg font-bold disabled:cursor-not-allowed sm:text-xl ${cardClass}`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base font-extrabold ${
                    isSelectedCorrect
                      ? 'bg-emerald-500 text-white'
                      : isTriedWrong
                        ? 'bg-rose-200 text-rose-600'
                        : 'bg-sky-100 text-sky-700'
                  }`}
                >
                  {option.visual ?? OPTION_LABELS[index] ?? index + 1}
                </span>
                <span className={isTriedWrong ? 'line-through' : ''}>
                  {option.text}
                </span>
              </button>

              <button
                type="button"
                aria-label={`Nghe lựa chọn ${OPTION_LABELS[index] ?? index + 1}`}
                onClick={() => speakEnglish(option.text)}
                className="chunky flex min-h-[56px] min-w-[52px] items-center justify-center rounded-2xl border-2 border-slate-200 bg-white px-3.5 text-sky-600 transition hover:border-sky-300 hover:bg-sky-50 active:scale-95 cursor-pointer"
                title="Nghe phát âm"
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
