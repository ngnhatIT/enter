import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Lightbulb, Zap } from 'lucide-react';
import { evaluateAttempt, type FeedbackResult } from '../engine/feedback';
import { speakEnglish } from '../services/speech';
import type { FeedbackMode, Question } from '../types/curriculum';
import { FeedbackCard } from './FeedbackCard';
import { SummaryModal } from './SummaryModal';
import { FillBlankQuestion } from './questions/FillBlankQuestion';
import { MatchPairsQuestion } from './questions/MatchPairsQuestion';
import { MultipleChoiceQuestion } from './questions/MultipleChoiceQuestion';
import { OrderWordsQuestion } from './questions/OrderWordsQuestion';

export interface ExerciseRunnerProps {
  title: string;
  questions: Question[];
  feedbackMode: FeedbackMode;
  onChangeFeedbackMode: (mode: FeedbackMode) => void;
  initialIndex?: number;
  initialCorrectCount?: number;
  initialMissedQuestionIds?: string[];
  exitLabel?: string;
  onProgressChange?: (state: {
    currentIndex: number;
    correctCount: number;
    missedQuestionIds: string[];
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
  const feedbackRef = useRef<HTMLDivElement | null>(null);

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
          Chưa có câu hỏi nào trong bài học này.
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
    });
  };

  const handleSubmitAnswer = (answer: string) => {
    if (!currentQuestion || isQuestionDisabled) return;

    const nextAttempt = attemptNumber + 1;
    const result = evaluateAttempt(
      currentQuestion,
      answer,
      feedbackMode,
      nextAttempt,
    );

    setAttemptNumber(nextAttempt);
    setFeedbackResult(result);

    if (result.status === 'hint') {
      speakEnglish(currentQuestion.audioText, 0.85);
      setLastWrongAnswer(answer);
      setTriedWrongValues((prev) =>
        prev.includes(answer) ? prev : [...prev, answer],
      );
      return;
    }

    if (result.status === 'explained') {
      setLastWrongAnswer(answer);
      setTriedWrongValues((prev) =>
        prev.includes(answer) ? prev : [...prev, answer],
      );
      recordExplainedMistake(currentQuestion.id, answer);
      return;
    }

    setSelectedCorrectValue(answer);
    const nextCorrectCount = !hadExplained ? correctCount + 1 : correctCount;
    if (!hadExplained) {
      setCorrectCount(nextCorrectCount);
    }
    onQuestionResult?.(currentQuestion.id, !hadExplained);
    onProgressChange?.({
      currentIndex,
      correctCount: nextCorrectCount,
      missedQuestionIds,
    });
  };

  const handleRevealExplanation = () => {
    if (!currentQuestion || isQuestionDisabled) return;

    const result = evaluateAttempt(
      currentQuestion,
      lastWrongAnswer,
      feedbackMode,
      attemptNumber,
      true,
    );

    setFeedbackResult(result);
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
    resetQuestionState();
  };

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
      <div className="rounded-3xl border-2 border-amber-200 bg-white p-3.5 shadow-sm sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-3.5 py-1.5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-50 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{exitLabel}</span>
          </button>

          <h1 className="text-base font-extrabold text-slate-800 sm:text-lg">
            {title}
          </h1>

          <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-800 sm:text-sm">
            Câu {currentIndex + 1} / {questions.length}
          </span>
        </div>

        {/* Progress bar */}
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Feedback mode toggle */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Chế độ phản hồi:
          </span>
          <div className="inline-flex rounded-2xl border-2 border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              aria-pressed={feedbackMode === 'hint-first'}
              onClick={() => onChangeFeedbackMode('hint-first')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-extrabold transition cursor-pointer ${
                feedbackMode === 'hint-first'
                  ? 'bg-amber-400 text-amber-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tự suy nghĩ</span>
            </button>
            <button
              type="button"
              aria-pressed={feedbackMode === 'instant'}
              onClick={() => onChangeFeedbackMode('instant')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-extrabold transition cursor-pointer ${
                feedbackMode === 'instant'
                  ? 'bg-sky-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Giải thích ngay</span>
            </button>
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl border-2 border-sky-100 bg-white p-4 shadow-sm sm:p-5">
        {renderQuestion()}
      </div>

      {/* Feedback Card */}
      {feedbackResult && (
        <div ref={feedbackRef}>
          <FeedbackCard
            result={feedbackResult}
            onContinue={handleContinue}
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
          onRetry={handleRetry}
          onExit={onExit}
        />
      )}
    </div>
  );
}
