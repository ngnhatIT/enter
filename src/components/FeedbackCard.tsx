import { useEffect, useRef } from 'react';
import { ArrowRight, Lightbulb, Sparkles } from 'lucide-react';
import type { FeedbackResult } from '../engine/feedback';

export interface FeedbackCardProps {
  result: FeedbackResult;
  onContinue: () => void;
  onRevealExplanation?: () => void;
  /** One-line progress cheer shown at checkpoints in long exams. */
  milestone?: string;
}

interface ExplanationDetailsProps {
  result: FeedbackResult;
  accent: 'explained' | 'correct';
}

function ExplanationDetails({ result, accent }: ExplanationDetailsProps) {
  const patternStyles =
    accent === 'correct'
      ? {
          container: 'border-emerald-200 bg-white/80',
          label: 'text-emerald-700',
          value: 'text-emerald-900',
        }
      : {
          container: 'border-indigo-200 bg-indigo-50',
          label: 'text-indigo-700',
          value: 'text-indigo-900',
        };

  const explanationBoxClass =
    accent === 'correct'
      ? 'border-emerald-200 bg-white/80'
      : 'border-sky-200 bg-white';

  return (
    <>
      {result.grammarPattern && (
        <div
          className={`flex flex-wrap items-center gap-2 rounded-2xl border p-3.5 ${patternStyles.container}`}
        >
          <span className={`text-sm font-bold ${patternStyles.label}`}>
            Mẫu câu:
          </span>
          <span className={`text-base font-extrabold ${patternStyles.value}`}>
            {result.grammarPattern}
          </span>
        </div>
      )}

      {result.explanation && (
        <p
          className={`rounded-2xl border p-3.5 text-base font-semibold text-slate-800 ${explanationBoxClass}`}
        >
          {result.explanation}
        </p>
      )}

      {result.memoryTip && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-3.5 text-base font-semibold text-amber-950">
          <div className="mb-1 flex items-center gap-1.5 text-sm font-extrabold text-amber-800">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            <span>Mẹo nhớ</span>
          </div>
          <p>{result.memoryTip}</p>
        </div>
      )}
    </>
  );
}

/**
 * Mascot-themed feedback card displaying hint, detailed explanation, or celebration.
 */
export function FeedbackCard({
  result,
  onContinue,
  onRevealExplanation,
  milestone,
}: FeedbackCardProps) {
  const continueRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    // Skip after typed answers: a held Enter there would click Continue and skip the explanation.
    if (result.status === 'hint') return;
    if (document.activeElement instanceof HTMLInputElement) return;
    continueRef.current?.focus({ preventScroll: true });
  }, [result]);
  if (result.status === 'hint') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="animate-pop-in rounded-3xl border-2 border-amber-300 bg-amber-50 p-5 text-amber-950 shadow-sm"
      >
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xl font-extrabold text-amber-900">
            <span>🦉 Gợi ý của Cú Mèo</span>
          </div>
          <p className="text-base font-bold text-amber-900">
            {result.messageVi}
          </p>
          {result.hint && (
            <p className="rounded-2xl border border-amber-200 bg-white/80 p-3.5 text-base font-semibold text-slate-800">
              {result.hint}
            </p>
          )}
          {onRevealExplanation && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onRevealExplanation}
                className="chunky inline-flex min-h-[48px] items-center gap-2 rounded-2xl border-2 border-amber-300 bg-white px-5 text-base font-extrabold text-amber-900 hover:bg-amber-100 cursor-pointer"
              >
                <span>Xem giải thích</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const isCorrect = result.status === 'correct';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-pop-in rounded-3xl border-2 p-5 shadow-sm ${
        isCorrect
          ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
          : 'border-rose-300 bg-sky-50 text-slate-800'
      }`}
    >
      <div className="space-y-3">
        {isCorrect ? (
          <>
            <div className="flex items-center gap-2 font-['Baloo_2'] text-2xl font-extrabold text-emerald-700 sm:text-3xl">
              <Sparkles className="h-7 w-7" aria-hidden="true" />
              <span>🎉 Tuyệt vời!</span>
            </div>
            <p className="text-base font-bold text-emerald-900">
              {result.messageVi}
            </p>
          </>
        ) : (
          <>
            <p className="text-xl font-extrabold text-rose-700">
              {result.messageVi}
            </p>
            {result.wrongReason && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-base font-semibold text-rose-900">
                {result.wrongReason}
              </div>
            )}
            {result.correctAnswerText && (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5">
                <span className="text-sm font-bold text-emerald-700">
                  Đáp án đúng:
                </span>
                <span className="text-base font-extrabold text-emerald-900">
                  {result.correctAnswerText}
                </span>
              </div>
            )}
          </>
        )}

        <ExplanationDetails
          result={result}
          accent={isCorrect ? 'correct' : 'explained'}
        />

        {milestone && (
          <p className="rounded-2xl bg-[var(--highlight)]/40 px-4 py-2.5 text-base font-extrabold text-slate-800">
            {milestone}
          </p>
        )}

        {/* Only the action sticks, so a long explanation never hides the question. */}
        <div className="sticky bottom-0 z-10 -mx-5 -mb-5 rounded-b-3xl bg-gradient-to-t from-white via-white/95 to-transparent px-5 pb-4 pt-4">
          <button
            type="button"
            ref={continueRef}
            onClick={onContinue}
            className={`chunky inline-flex min-h-[60px] w-full items-center justify-center gap-2 rounded-2xl px-8 py-3 text-xl font-extrabold text-white cursor-pointer sm:w-auto ${
              isCorrect
                ? 'bg-emerald-500 hover:bg-emerald-600'
                : 'bg-sky-500 hover:bg-sky-600'
            }`}
          >
            <span>Tiếp tục</span>
            <ArrowRight className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
