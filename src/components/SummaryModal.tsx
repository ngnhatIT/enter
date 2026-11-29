import { ArrowLeft, CheckCircle2, RotateCcw, Star, Trophy } from 'lucide-react';
import type { Question } from '../types/curriculum';

export interface SummaryModalProps {
  title: string;
  correctCount: number;
  totalQuestions: number;
  missedQuestions: Question[];
  onRetry: () => void;
  onExit: () => void;
}

function calculateSummaryStars(
  correctCount: number,
  totalQuestions: number,
): number {
  if (totalQuestions <= 0) return 0;
  const ratio = correctCount / totalQuestions;
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.6) return 2;
  return 1;
}

function getEncouragementMessage(starsEarned: number): string {
  if (starsEarned >= 3) return 'Xuất sắc! Bé làm bài siêu đỉnh!';
  if (starsEarned === 2) return 'Giỏi lắm! Cố thêm chút nữa nhé!';
  return 'Cố lên nhé! Bé đã hoàn thành bài rồi!';
}

function getCorrectAnswerLabel(question: Question): string {
  switch (question.type) {
    case 'multiple-choice':
    case 'listen-choose':
      return (
        question.options.find((opt) => opt.id === question.correctOptionId)
          ?.text ?? ''
      );
    case 'fill-blank':
      return (
        question.choices.find((choice) => choice.id === question.correctChoiceId)
          ?.text ?? ''
      );
    case 'order-words':
      return question.correctSentence;
  }
}

/**
 * Displays end-of-exercise results with earned stars, score summary,
 * explanations for missed questions, and retry/exit actions.
 */
export function SummaryModal({
  title,
  correctCount,
  totalQuestions,
  missedQuestions,
  onRetry,
  onExit,
}: SummaryModalProps) {
  const starsEarned = calculateSummaryStars(correctCount, totalQuestions);
  const percent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl rounded-3xl border-4 border-amber-200 bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-500">
            <Trophy className="h-9 w-9" aria-hidden="true" />
          </div>

          <h2
            id="summary-modal-title"
            className="text-2xl font-extrabold text-slate-800"
          >
            Hoàn thành: {title}
          </h2>
          <p className="mt-1 text-base font-bold text-amber-700">
            {getEncouragementMessage(starsEarned)}
          </p>

          {/* Stars */}
          <div className="mt-4 flex items-center gap-2" aria-label={`Đạt ${starsEarned} trên 3 sao`}>
            {[1, 2, 3].map((starIndex) => {
              const filled = starIndex <= starsEarned;
              return (
                <Star
                  key={starIndex}
                  data-testid={`summary-star-${starIndex}`}
                  className={`h-10 w-10 transition-transform ${
                    filled
                      ? 'fill-amber-400 text-amber-400 drop-shadow-xs'
                      : 'fill-slate-100 text-slate-300'
                  }`}
                  aria-hidden="true"
                />
              );
            })}
          </div>
          <p className="mt-2 text-lg font-extrabold text-amber-600">
            {starsEarned} / 3 sao
          </p>

          <div className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-sky-50 px-5 py-2.5 text-base font-extrabold text-sky-900">
            <span>
              Đúng {correctCount}/{totalQuestions} câu ({percent}%)
            </span>
          </div>
        </div>

        {/* Missed questions review */}
        <div className="mt-6">
          {missedQuestions.length === 0 ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-4 text-base font-bold text-emerald-800">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Tuyệt vời! Bé trả lời đúng tất cả các câu!</span>
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-slate-700">
                Các câu cần nhớ thêm ({missedQuestions.length} câu):
              </h3>
              <ul className="max-h-60 space-y-3 overflow-y-auto pr-1">
                {missedQuestions.map((question) => (
                  <li
                    key={question.id}
                    className="rounded-2xl border-2 border-amber-100 bg-amber-50/60 p-4 text-left"
                  >
                    <p className="text-sm font-extrabold text-slate-800">
                      {question.promptVi}
                    </p>
                    <p className="mt-1 text-sm font-bold text-emerald-700">
                      Đáp án đúng: {getCorrectAnswerLabel(question)}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {question.explanation}
                    </p>
                    {question.memoryTip && (
                      <p className="mt-1 text-xs font-bold text-amber-800">
                        💡 {question.memoryTip}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-400 px-6 py-3 text-base font-extrabold text-amber-950 shadow-sm transition hover:bg-amber-500 active:scale-95 cursor-pointer"
          >
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            <span>Làm lại</span>
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-6 py-3 text-base font-extrabold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span>Quay lại</span>
          </button>
        </div>
      </div>
    </div>
  );
}
