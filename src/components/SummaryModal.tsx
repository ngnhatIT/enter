import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  RotateCcw,
  Star,
  Trophy,
} from 'lucide-react';
import { useEffect } from 'react';
import { calculateStars } from '../engine/storage';
import { playCue } from '../services/sound';
import type { Question, QuestionType } from '../types/curriculum';

export interface SummaryModalProps {
  title: string;
  correctCount: number;
  totalQuestions: number;
  missedQuestions: Question[];
  questions?: Question[];
  missedQuestionIds?: string[];
  elapsedSeconds?: number;
  isExam?: boolean;
  onRetry: () => void;
  onExit: () => void;
}

const SKILL_META: Record<
  QuestionType,
  { label: string; colorClass: string }
> = {
  'listen-choose': { label: 'Nghe hiểu', colorClass: 'bg-sky-500' },
  'multiple-choice': { label: 'Từ vựng & Ngữ nghĩa', colorClass: 'bg-amber-500' },
  'fill-blank': { label: 'Ngữ pháp & Điền từ', colorClass: 'bg-emerald-500' },
  'type-word': { label: 'IOE — Gõ từ / Điền chữ', colorClass: 'bg-violet-500' },
  'find-error': { label: 'IOE — Tìm lỗi sai', colorClass: 'bg-rose-500' },
  'order-words': { label: 'Sắp xếp câu', colorClass: 'bg-indigo-500' },
  'match-pairs': { label: 'Ghép cặp từ', colorClass: 'bg-pink-500' },
};

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getExamRank(percent: number): {
  title: string;
  badgeClass: string;
} {
  if (percent >= 90) {
    return {
      title: 'Huy chương Vàng • Xuất sắc',
      badgeClass: 'border-amber-300 bg-amber-100 text-amber-900',
    };
  }
  if (percent >= 75) {
    return {
      title: 'Huy chương Bạc • Giỏi',
      badgeClass: 'border-slate-300 bg-slate-100 text-slate-800',
    };
  }
  if (percent >= 50) {
    return {
      title: 'Huy chương Đồng • Khá',
      badgeClass: 'border-orange-300 bg-orange-100 text-orange-900',
    };
  }
  return {
    title: 'Chứng nhận Nỗ lực • Cần ôn thêm',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-900',
  };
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
    case 'type-word':
      return question.correctWord;
    case 'find-error': {
      const wrongPart =
        question.options.find((opt) => opt.id === question.correctOptionId)
          ?.text ?? '';
      return `${wrongPart} (${question.correction})`;
    }
    case 'order-words':
      return question.correctSentence;
    case 'match-pairs':
      return question.pairs.map((p) => `${p.left} = ${p.right}`).join(', ');
  }
}

/**
 * Displays end-of-exercise results with earned stars, score summary,
 * 5-skill breakdown report, exam rank badge, explanations for missed questions,
 * and retry/exit actions.
 */
export function SummaryModal({
  title,
  correctCount,
  totalQuestions,
  missedQuestions,
  questions,
  missedQuestionIds,
  elapsedSeconds,
  isExam = false,
  onRetry,
  onExit,
}: SummaryModalProps) {
  const starsEarned = calculateStars(correctCount, totalQuestions);
  const percent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const examRank = getExamRank(percent);

  useEffect(() => {
    if (starsEarned >= 2) playCue('win');
  }, [starsEarned]);

  // Compute per-skill breakdown when full question list is available
  const missedSet = new Set(
    missedQuestionIds ?? missedQuestions.map((q) => q.id),
  );
  const skillStats = questions
    ? (Object.keys(SKILL_META) as QuestionType[])
        .map((type) => {
          const ofType = questions.filter((q) => q.type === type);
          if (ofType.length === 0) return null;
          const correctOfType = ofType.filter((q) => !missedSet.has(q.id)).length;
          const pct = Math.round((correctOfType / ofType.length) * 100);
          return {
            type,
            label: SKILL_META[type].label,
            colorClass: SKILL_META[type].colorClass,
            correct: correctOfType,
            total: ofType.length,
            pct,
          };
        })
        .filter((s): s is NonNullable<typeof s> => s !== null)
    : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      {starsEarned >= 2 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 28 }, (_, i) => (
            <span
              key={i}
              className="confetti"
              style={{
                left: `${(i * 37) % 100}%`,
                background: ['#2f5bea', '#ffd43b', '#e5484d', '#1fa971'][i % 4],
                animationDelay: `${(i % 7) * 0.12}s`,
                animationDuration: `${2.2 + (i % 5) * 0.35}s`,
              }}
            />
          ))}
        </div>
      )}
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border-4 border-amber-200 bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          {starsEarned >= 2 ? (
            <span className="stamp animate-stamp mb-4 h-24 w-24 text-2xl" aria-hidden="true">
              {starsEarned >= 3 ? 'Giỏi!' : 'Khen!'}
            </span>
          ) : (
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-500">
              <Trophy className="h-9 w-9" aria-hidden="true" />
            </div>
          )}

          <h2
            id="summary-modal-title"
            className="text-2xl font-extrabold text-slate-800"
          >
            Hoàn thành: {title}
          </h2>
          <p className="mt-1 text-base font-bold text-amber-700">
            {getEncouragementMessage(starsEarned)}
          </p>

          {isExam && (
            <div
              className={`mt-3 inline-flex items-center gap-1.5 rounded-full border-2 px-4 py-1 text-sm font-extrabold ${examRank.badgeClass}`}
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>{examRank.title}</span>
            </div>
          )}

          {/* Stars */}
          <div className="mt-4 flex items-center gap-2" aria-label={`Đạt ${starsEarned} trên 3 sao`}>
            {[1, 2, 3].map((starIndex) => {
              const filled = starIndex <= starsEarned;
              return (
                <Star
                  key={starIndex}
                  data-testid={`summary-star-${starIndex}`}
                  style={filled ? { animationDelay: `${starIndex * 0.25}s`, animationFillMode: 'backwards' } : undefined}
                  className={`h-10 w-10 ${
                    filled
                      ? 'animate-pop-in fill-amber-400 text-amber-400 drop-shadow-xs'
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

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-2xl bg-sky-50 px-5 py-2.5 text-base font-extrabold text-sky-900">
              <span>
                Đúng {correctCount}/{totalQuestions} câu ({percent}%)
              </span>
            </div>
            {typeof elapsedSeconds === 'number' && elapsedSeconds > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-2xl bg-indigo-50 px-4 py-2.5 text-sm font-extrabold text-indigo-900">
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>{formatDuration(elapsedSeconds)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Skill Breakdown */}
        {skillStats.length > 0 && (
          <div className="mt-5 rounded-2xl border-2 border-slate-100 bg-slate-50/70 p-4">
            <h3 className="text-sm font-extrabold text-slate-700">
              Phân tích năng lực theo kỹ năng
            </h3>
            <div className="mt-3 space-y-2.5">
              {skillStats.map((stat) => (
                <div key={stat.type}>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>{stat.label}</span>
                    <span>
                      {stat.correct}/{stat.total} ({stat.pct}%)
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${stat.colorClass}`}
                      style={{ width: `${stat.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Missed questions review */}
        <div className="mt-5">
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
              <ul className="max-h-56 space-y-3 overflow-y-auto pr-1">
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
