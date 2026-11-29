import { BookOpenCheck, Flame, Lightbulb, ShieldCheck, Star, Zap } from 'lucide-react';
import type { FeedbackMode } from '../types/curriculum';

export interface HeaderProps {
  stars: number;
  streakDays: number;
  feedbackMode: FeedbackMode;
  mistakeCount: number;
  activeView: 'home' | 'exercise' | 'exam' | 'mistakes' | 'parent';
  onChangeFeedbackMode: (mode: FeedbackMode) => void;
  onOpenHome: () => void;
  onOpenMistakes: () => void;
  onOpenParent: () => void;
}

/**
 * Kid-friendly top navigation bar with Owl mascot, stars/streak badges,
 * feedback mode toggle, mistake review shortcut, and parent dashboard entry.
 */
export function Header({
  stars,
  streakDays,
  feedbackMode,
  mistakeCount,
  activeView,
  onChangeFeedbackMode,
  onOpenHome,
  onOpenMistakes,
  onOpenParent,
}: HeaderProps) {
  const showModeToggle = activeView !== 'exercise' && activeView !== 'exam';

  return (
    <header className="border-b-2 border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:px-6">
        <button
          type="button"
          onClick={onOpenHome}
          className="flex items-center gap-2 rounded-2xl px-1.5 py-1 text-left transition hover:bg-amber-50 active:scale-95 cursor-pointer"
        >
          <span
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-xl shadow-sm sm:h-10 sm:w-10 sm:text-2xl"
            aria-hidden="true"
          >
            🦉
          </span>
          <div className="hidden min-[460px]:block">
            <span className="block whitespace-nowrap font-['Baloo_2'] text-lg font-extrabold leading-tight text-[#2f5bea]">
              Bé Học Tiếng Anh
            </span>
            <span className="hidden text-[11px] font-bold text-slate-500 sm:block">
              Tiểu học Lớp 1 – Lớp 5
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border-2 border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-amber-700 sm:text-sm"
            aria-label={`Tổng số sao: ${stars}`}
          >
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
            <span>{stars}</span>
          </div>

          <div
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border-2 border-orange-200 bg-orange-50 px-2.5 py-1 text-xs font-extrabold text-orange-700 sm:text-sm"
            aria-label={`Chuỗi ngày học: ${streakDays} ngày`}
          >
            <Flame className="h-4 w-4 fill-orange-400 text-orange-500" aria-hidden="true" />
            <span>{streakDays}<span className="hidden sm:inline"> ngày</span></span>
          </div>

          {showModeToggle && (
            <div
              className="hidden rounded-2xl border-2 border-slate-200 bg-slate-100 p-0.5 sm:inline-flex"
              role="group"
              aria-label="Chế độ phản hồi"
            >
              <button
                type="button"
                onClick={() => onChangeFeedbackMode('hint-first')}
                aria-pressed={feedbackMode === 'hint-first'}
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-extrabold transition cursor-pointer ${
                  feedbackMode === 'hint-first'
                    ? 'bg-amber-400 text-amber-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tự suy nghĩ</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeFeedbackMode('instant')}
                aria-pressed={feedbackMode === 'instant'}
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-extrabold transition cursor-pointer ${
                  feedbackMode === 'instant'
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Giải thích ngay</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenMistakes}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-2xl border-2 px-2.5 py-1.5 text-xs font-extrabold transition active:scale-95 cursor-pointer sm:text-sm ${
              activeView === 'mistakes'
                ? 'border-rose-400 bg-rose-500 text-white'
                : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Câu hay sai</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-xs font-extrabold ${
                activeView === 'mistakes'
                  ? 'bg-white/25 text-white'
                  : 'bg-rose-200 text-rose-800'
              }`}
            >
              {mistakeCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenParent}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-2xl border-2 px-2.5 py-1.5 text-xs font-extrabold transition active:scale-95 cursor-pointer sm:text-sm ${
              activeView === 'parent'
                ? 'border-indigo-400 bg-indigo-500 text-white'
                : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Góc phụ huynh</span>
          </button>
        </div>
      </div>
    </header>
  );
}
