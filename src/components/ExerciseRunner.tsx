import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Clock, Lightbulb, ShieldCheck, Volume2, VolumeX, Zap } from 'lucide-react';
import { evaluateAttempt, type FeedbackResult } from '../engine/feedback';
import { speakEnglish } from '../services/speech';
import { isSoundMuted, playCue, setSoundMuted } from '../services/sound';
import type { ExamMode, FeedbackMode, Question, QuestionType } from '../types/curriculum';
import { FeedbackCard } from './FeedbackCard';
import { SummaryModal } from './SummaryModal';
import { FillBlankQuestion } from './questions/FillBlankQuestion';
import { FindErrorQuestion } from './questions/FindErrorQuestion';
import { MatchPairsQuestion } from './questions/MatchPairsQuestion';
import { MultipleChoiceQuestion } from './questions/MultipleChoiceQuestion';
import { OrderWordsQuestion } from './questions/OrderWordsQuestion';
import { TypeWordQuestion } from './questions/TypeWordQuestion';

const SKILL_BADGE_MAP: Record<QuestionType, { label: string; cls: string }> = {
  'listen-choose': { label: '🎧 Nghe hiểu', cls: 'bg-sky-100 text-sky-800' },
  'multiple-choice': { label: '📖 Từ vựng & Ngữ nghĩa', cls: 'bg-amber-100 text-amber-800' },
  'fill-blank': { label: '✏️ Ngữ pháp & Điền từ', cls: 'bg-emerald-100 text-emerald-800' },
  'type-word': { label: '⌨️ IOE — Gõ từ / Điền chữ', cls: 'bg-violet-100 text-violet-800' },
  'find-error': { label: '🔍 IOE — Tìm lỗi sai', cls: 'bg-rose-100 text-rose-800' },
  'order-words': { label: '🧩 Sắp xếp câu', cls: 'bg-indigo-100 text-indigo-800' },
  'match-pairs': { label: '🔗 Ghép cặp từ', cls: 'bg-pink-100 text-pink-800' },
};

function formatClock(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface ExerciseRunnerProps {
  title: string;
  questions: Question[];
  feedbackMode: FeedbackMode;
  onChangeFeedbackMode: (mode: FeedbackMode) => void;
  initialIndex?: number;
  initialCorrectCount?: number;
  initialMissedQuestionIds?: string[];
  initialElapsedSeconds?: number;
  isExam?: boolean;
  examMode?: ExamMode;
  exitLabel?: string;
  onProgressChange?: (state: {
    currentIndex: number;
    correctCount: number;
    missedQuestionIds: string[];
    elapsedSeconds?: number;
  }) => void;
  onQuestionResult?: (
    questionId: string,
    isCorrectWithoutExplanation: boolean,
    lastWrongAnswer?: string,
  ) => void;
  onComplete: (result: {
    correctCount: number;
    totalQuestions: number;
    missedQuestionIds: string[];
  }) => void;
  onExit: () => void;
}

/**
 * Interactive exercise session runner supporting hint-first and instant feedback modes,
 * per-question attempt tracking, audio hint replay, and end-of-session summary.
 */
export function ExerciseRunner({
  title,
  questions,
  feedbackMode,
  onChangeFeedbackMode,
  initialIndex = 0,
  initialCorrectCount = 0,
  initialMissedQuestionIds = [],
  initialElapsedSeconds = 0,
  isExam = false,
  examMode = 'practice',
  exitLabel = 'Quay lại',
  onProgressChange,
  onQuestionResult,
  onComplete,
  onExit,
}: ExerciseRunnerProps) {
  const safeInitialIndex = Math.min(
    Math.max(0, initialIndex),
    Math.max(0, questions.length - 1),
  );
  const [runKey, setRunKey] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(safeInitialIndex);
  const [attemptNumber, setAttemptNumber] = useState(0);
  const [triedWrongValues, setTriedWrongValues] = useState<string[]>([]);
  const [selectedCorrectValue, setSelectedCorrectValue] = useState<
    string | undefined
  >(undefined);
  const [feedbackResult, setFeedbackResult] = useState<FeedbackResult | null>(
    null,
  );
  const [hadExplained, setHadExplained] = useState(false);
  const [lastWrongAnswer, setLastWrongAnswer] = useState('');
  const [correctCount, setCorrectCount] = useState(initialCorrectCount);
  const [missedQuestionIds, setMissedQuestionIds] = useState<string[]>(
    initialMissedQuestionIds,
  );
  const [isCompleted, setIsCompleted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(initialElapsedSeconds);
  const [combo, setCombo] = useState(0);
  const [muted, setMuted] = useState(isSoundMuted);
  const [confirmingExit, setConfirmingExit] = useState(false);
  const feedbackRef = useRef<HTMLDivElement | null>(null);

  const effectiveFeedbackMode: FeedbackMode =
    isExam && examMode === 'strict' ? 'instant' : feedbackMode;

  useEffect(() => {
    if (!isExam || isCompleted) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isExam, isCompleted]);

  useEffect(() => {
    if (feedbackResult) {
      feedbackRef.current?.scrollIntoView?.({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [feedbackResult]);

  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border-2 border-amber-200 bg-white p-8 text-center shadow-sm">
        <p className="text-lg font-bold text-slate-700">
          Chưa có câu hỏi nào trong đề này.
        </p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-sky-500 px-5 py-2.5 text-base font-extrabold text-white transition hover:bg-sky-600 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Quay lại</span>
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const isQuestionDisabled =
    feedbackResult?.status === 'correct' ||
    feedbackResult?.status === 'explained';

  const progressPercent = Math.round(
    ((currentIndex + (isQuestionDisabled ? 1 : 0)) / questions.length) * 100,
  );

  const resetQuestionState = () => {
    setAttemptNumber(0);
    setTriedWrongValues([]);
    setSelectedCorrectValue(undefined);
    setFeedbackResult(null);
    setHadExplained(false);
    setLastWrongAnswer('');
  };

  const recordExplainedMistake = (questionId: string, wrongAnswer: string) => {
    if (hadExplained) return;
    setHadExplained(true);
    const nextMissed = missedQuestionIds.includes(questionId)
      ? missedQuestionIds
      : [...missedQuestionIds, questionId];
    setMissedQuestionIds(nextMissed);
    onQuestionResult?.(questionId, false, wrongAnswer);
    onProgressChange?.({
      currentIndex,
      correctCount,
      missedQuestionIds: nextMissed,
      elapsedSeconds: isExam ? elapsedSeconds : undefined,
    });
  };

  const handleSubmitAnswer = (answer: string) => {
    if (!currentQuestion || isQuestionDisabled) return;

    const nextAttempt = attemptNumber + 1;
    const result = evaluateAttempt(
      currentQuestion,
      answer,
      effectiveFeedbackMode,
      nextAttempt,
    );

    setAttemptNumber(nextAttempt);
    setFeedbackResult(result);

    if (result.status === 'hint') {
      setCombo(0);
      playCue('wrong');
      speakEnglish(currentQuestion.audioText, 0.85);
      setLastWrongAnswer(answer);
      setTriedWrongValues((prev) =>
        prev.includes(answer) ? prev : [...prev, answer],
      );
      return;
    }

    if (result.status === 'explained') {
      setCombo(0);
      playCue('wrong');
      setLastWrongAnswer(answer);
      setTriedWrongValues((prev) =>
        prev.includes(answer) ? prev : [...prev, answer],
      );
      recordExplainedMistake(currentQuestion.id, answer);
      return;
    }

    setSelectedCorrectValue(answer);
    playCue('correct');
    if (!hadExplained && attemptNumber === 0) setCombo((c) => c + 1);
    const nextCorrectCount = !hadExplained ? correctCount + 1 : correctCount;
    if (!hadExplained) {
      setCorrectCount(nextCorrectCount);
    }
    onQuestionResult?.(currentQuestion.id, !hadExplained);
    onProgressChange?.({
      currentIndex,
      correctCount: nextCorrectCount,
      missedQuestionIds,
      elapsedSeconds: isExam ? elapsedSeconds : undefined,
    });
  };

  const handleRevealExplanation = () => {
    if (!currentQuestion || isQuestionDisabled) return;

    const result = evaluateAttempt(
      currentQuestion,
      lastWrongAnswer,
      effectiveFeedbackMode,
      attemptNumber,
      true,
    );

    setFeedbackResult(result);
    setCombo(0);
    recordExplainedMistake(currentQuestion.id, lastWrongAnswer);
  };

  const handleContinue = () => {
    if (currentIndex < questions.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      resetQuestionState();
      onProgressChange?.({
        currentIndex: nextIndex,
        correctCount,
        missedQuestionIds,
        elapsedSeconds: isExam ? elapsedSeconds : undefined,
      });
      return;
    }

    setIsCompleted(true);
    onComplete({
      correctCount,
      totalQuestions: questions.length,
      missedQuestionIds,
    });
  };

  const handleRetry = () => {
    setRunKey((prev) => prev + 1);
    setCurrentIndex(0);
    setCorrectCount(0);
    setMissedQuestionIds([]);
    setIsCompleted(false);
    setCombo(0);
    resetQuestionState();
  };

  // Unit practice is not saved mid-way (exams are), so ask before throwing work away.
  const hasUnsavedWork = !isExam && !isCompleted && (currentIndex > 0 || attemptNumber > 0);
  const handleExitClick = () => (hasUnsavedWork ? setConfirmingExit(true) : onExit());

  const missedQuestions = missedQuestionIds
    .map((id) => questions.find((q) => q.id === id))
    .filter((q): q is Question => q !== undefined);

  const renderQuestion = () => {
    const questionKey = `${runKey}-${currentQuestion.id}`;
    switch (currentQuestion.type) {
      case 'multiple-choice':
      case 'listen-choose':
        return (
          <MultipleChoiceQuestion
            key={questionKey}
            question={currentQuestion}
            onSubmitAnswer={handleSubmitAnswer}
            disabled={isQuestionDisabled}
            triedWrongValues={triedWrongValues}
            selectedCorrectValue={selectedCorrectValue}
          />
        );
      case 'fill-blank':
        return (
          <FillBlankQuestion
            key={questionKey}
            question={currentQuestion}
            onSubmitAnswer={handleSubmitAnswer}
            disabled={isQuestionDisabled}
            triedWrongValues={triedWrongValues}
            selectedCorrectValue={selectedCorrectValue}
          />
        );
      case 'type-word':
        return (
          <TypeWordQuestion
            key={questionKey}
            question={currentQuestion}
            onSubmitAnswer={handleSubmitAnswer}
            disabled={isQuestionDisabled}
            triedWrongValues={triedWrongValues}
            selectedCorrectValue={selectedCorrectValue}
          />
        );
      case 'find-error':
        return (
          <FindErrorQuestion
            key={questionKey}
            question={currentQuestion}
            onSubmitAnswer={handleSubmitAnswer}
            disabled={isQuestionDisabled}
            triedWrongValues={triedWrongValues}
            selectedCorrectValue={selectedCorrectValue}
          />
        );
      case 'order-words':
        return (
          <OrderWordsQuestion
            key={questionKey}
            question={currentQuestion}
            onSubmitAnswer={handleSubmitAnswer}
            disabled={isQuestionDisabled}
            triedWrongValues={triedWrongValues}
            selectedCorrectValue={selectedCorrectValue}
          />
        );
      case 'match-pairs':
        return (
          <MatchPairsQuestion
            key={questionKey}
            question={currentQuestion}
            onSubmitAnswer={handleSubmitAnswer}
            onPairMistake={(wrongSummary) => {
              recordExplainedMistake(currentQuestion.id, wrongSummary);
            }}
            disabled={isQuestionDisabled}
          />
        );
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {/* Header */}
      <div className="sheet rounded-3xl border-y-2 border-r-2 border-slate-200 p-3 shadow-sm sm:p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExitClick}
            title={exitLabel}
            className="chunky inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-3 py-1.5 text-base font-extrabold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">{exitLabel}</span>
          </button>

          <h1 className="min-w-0 flex-1 truncate text-base font-extrabold text-slate-800 sm:text-lg">
            {title}
          </h1>

          {isExam && (
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1.5 text-sm font-extrabold tabular-nums text-indigo-800 sm:text-base"
              aria-label={`Thời gian làm bài ${formatClock(elapsedSeconds)}`}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span aria-hidden="true">{formatClock(elapsedSeconds)}</span>
            </span>
          )}
          <span className="shrink-0 rounded-full bg-sky-100 px-2.5 py-1.5 text-sm font-extrabold tabular-nums text-sky-800 sm:text-base">
            Câu {currentIndex + 1} / {questions.length}
          </span>
        </div>

        {/* Progress bar + streak */}
        <div className="mt-3 flex items-center gap-2">
          <div className="h-4 flex-1 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Tiến độ bài làm" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPercent}>
            <div
              className="h-full rounded-full bg-[var(--pen)] shadow-[inset_0_-4px_0_rgb(0_0_0/0.12)] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {combo >= 2 && (
            <span
              key={combo}
              className="animate-pop-in shrink-0 rounded-full bg-orange-100 px-2.5 py-1 text-sm font-extrabold text-orange-700"
              aria-label={`Đúng liền ${combo} câu`}
            >
              🔥 {combo}
            </span>
          )}
        </div>

        {/* Mode (feedback toggle, or strict-exam badge) + sound */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          {isExam && examMode === 'strict' ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1.5 text-sm font-extrabold text-purple-900">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Thi thật: chọn 1 lần</span>
            </span>
          ) : (
            <div
              role="group"
              aria-label="Chế độ phản hồi"
              className="inline-flex min-w-0 rounded-2xl border-2 border-slate-200 bg-slate-50 p-0.5"
            >
              <button
                type="button"
                aria-pressed={feedbackMode === 'hint-first'}
                onClick={() => onChangeFeedbackMode('hint-first')}
                className={`inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-1 text-sm font-extrabold transition cursor-pointer sm:px-3 ${
                  feedbackMode === 'hint-first'
                    ? 'bg-amber-400 text-amber-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <Lightbulb className="hidden h-4 w-4 min-[400px]:block" aria-hidden="true" />
                <span>Tự suy nghĩ</span>
              </button>
              <button
                type="button"
                aria-pressed={feedbackMode === 'instant'}
                onClick={() => onChangeFeedbackMode('instant')}
                className={`inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-1 text-sm font-extrabold transition cursor-pointer sm:px-3 ${
                  feedbackMode === 'instant'
                    ? 'bg-sky-500 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <Zap className="hidden h-4 w-4 min-[400px]:block" aria-hidden="true" />
                <span>Giải thích ngay</span>
              </button>
            </div>
          )}
          <button
            type="button"
            aria-label={muted ? 'Bật âm thanh thưởng' : 'Tắt âm thanh thưởng'}
            aria-pressed={muted}
            onClick={() => {
              setSoundMuted(!muted);
              setMuted(!muted);
            }}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            {muted ? <VolumeX className="h-5 w-5" aria-hidden="true" /> : <Volume2 className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Question Card */}
      <div className="sheet rounded-3xl border-y-2 border-r-2 border-slate-200 p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-extrabold ${
              SKILL_BADGE_MAP[currentQuestion.type].cls
            }`}
          >
            {SKILL_BADGE_MAP[currentQuestion.type].label}
          </span>
          {isExam && (
            <span className="inline-flex items-center gap-2 text-sm font-extrabold tabular-nums" aria-label={`Đúng ${correctCount} câu, sai ${missedQuestionIds.length} câu`}>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700" aria-hidden="true">✓ {correctCount}</span>
              <span className="rounded-full bg-rose-50 px-2.5 py-1 text-rose-600" aria-hidden="true">✗ {missedQuestionIds.length}</span>
            </span>
          )}
        </div>
        {renderQuestion()}
      </div>

      {/* Feedback Card */}
      {feedbackResult && (
        <div ref={feedbackRef}>
          <FeedbackCard
            result={feedbackResult}
            onContinue={handleContinue}
            milestone={
              questions.length >= 20 &&
              (currentIndex + 1) % 10 === 0 &&
              currentIndex + 1 < questions.length
                ? `🏁 Bé đã làm xong ${currentIndex + 1}/${questions.length} câu. Cố lên nhé!`
                : undefined
            }
            onRevealExplanation={
              feedbackResult.status === 'hint'
                ? handleRevealExplanation
                : undefined
            }
          />
        </div>
      )}

      {/* Summary Modal */}
      {isCompleted && (
        <SummaryModal
          title={title}
          correctCount={correctCount}
          totalQuestions={questions.length}
          missedQuestions={missedQuestions}
          questions={questions}
          missedQuestionIds={missedQuestionIds}
          elapsedSeconds={isExam ? elapsedSeconds : undefined}
          isExam={isExam}
          onRetry={handleRetry}
          onExit={onExit}
        />
      )}

      {confirmingExit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onKeyDown={(e) => e.key === 'Escape' && setConfirmingExit(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="exit-confirm-title"
            className="animate-pop-in w-full max-w-sm rounded-3xl border-4 border-amber-200 bg-white p-6 text-center shadow-2xl"
          >
            <span className="text-5xl" aria-hidden="true">🦉</span>
            <h2 id="exit-confirm-title" className="mt-2 text-xl font-extrabold text-slate-800">
              Bé muốn dừng lại à?
            </h2>
            <p className="mt-1 text-base font-semibold text-slate-600">
              Bé đang làm câu {currentIndex + 1}/{questions.length}. Nếu thoát, lần sau bé sẽ làm lại từ câu 1.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setConfirmingExit(false)}
                className="chunky inline-flex min-h-[56px] items-center justify-center rounded-2xl bg-[var(--pen)] px-6 text-lg font-extrabold text-white hover:bg-[#2548c4] cursor-pointer"
              >
                Học tiếp
              </button>
              <button
                type="button"
                onClick={onExit}
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border-2 border-slate-200 bg-white px-6 text-base font-extrabold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Thoát ra
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
