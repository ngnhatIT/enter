import { useState } from 'react';
import { ArrowLeft, BookOpenCheck, Play, Sparkles } from 'lucide-react';
import { UNITS, getQuestionById } from '../data/index';
import { getMistakeQuestionIds } from '../engine/mistakes';
import type {
  FeedbackMode,
  MistakeRecord,
  Question,
  Unit,
} from '../types/curriculum';
import { ExerciseRunner } from './ExerciseRunner';

export interface MistakeReviewProps {
  mistakes: Record<string, MistakeRecord>;
  feedbackMode: FeedbackMode;
  onChangeFeedbackMode: (mode: FeedbackMode) => void;
  onReviewAnswer: (
    questionId: string,
    isCorrect: boolean,
    wrongAnswer?: string,
  ) => void;
  onBack: () => void;
}

interface MistakeItem {
  record: MistakeRecord;
  question: Question;
  unit: Unit | undefined;
}

/**
 * Displays the learner's missed questions with mastery streak progress
 * and launches focused review sessions via ExerciseRunner.
 */
export function MistakeReview({
  mistakes,
  feedbackMode,
  onChangeFeedbackMode,
  onReviewAnswer,
  onBack,
}: MistakeReviewProps) {
  const [activeReviewQuestions, setActiveReviewQuestions] = useState<
    Question[] | null
  >(null);

  const mistakeItems: MistakeItem[] = getMistakeQuestionIds(mistakes)
    .map((questionId) => {
      const record = mistakes[questionId];
      const question = getQuestionById(questionId) ?? record?.questionSnapshot;
      if (!record || !question) return null;
      const unit = UNITS.find((u) => u.id === question.unitId);
      return { record, question, unit };
    })
    .filter((item): item is MistakeItem => item !== null);

  if (activeReviewQuestions !== null) {
    return (
      <ExerciseRunner
        title="Ôn tập lỗi sai"
        questions={activeReviewQuestions}
        feedbackMode={feedbackMode}
        onChangeFeedbackMode={onChangeFeedbackMode}
        onQuestionResult={onReviewAnswer}
        onComplete={() => {}}
        onExit={() => setActiveReviewQuestions(null)}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-sm sm:p-5">
        {mistakeItems.length > 0 && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-3.5 py-2 text-sm font-extrabold text-slate-700 transition hover:bg-slate-50 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại</span>
          </button>
        )}

        <div className="flex items-center gap-2">
          <BookOpenCheck className="h-6 w-6 text-rose-500" aria-hidden="true" />
          <h1 className="text-xl font-extrabold text-slate-800">
            Ôn tập lỗi sai
          </h1>
        </div>

        <span className="rounded-full bg-rose-100 px-3.5 py-1 text-sm font-extrabold text-rose-700">
          {mistakeItems.length} câu cần ôn lại
        </span>
      </div>

      {mistakeItems.length === 0 ? (
        <div className="rounded-3xl border-2 border-emerald-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <Sparkles className="h-8 w-8" aria-hidden="true" />
          </div>
          <p className="text-xl font-extrabold text-emerald-800">
            Tuyệt vời! Bé chưa có câu nào cần ôn lại.
          </p>
          <p className="mt-2 text-sm font-semibold text-slate-600">
            Khi làm bài, các câu trả lời chưa đúng sẽ được lưu ở đây để bé luyện tập lại.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-600 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span>Quay lại</span>
          </button>
        </div>
      ) : (
        <>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() =>
                setActiveReviewQuestions(
                  mistakeItems.map((item) => item.question),
                )
              }
              className="inline-flex items-center gap-2 rounded-2xl bg-rose-500 px-7 py-3.5 text-lg font-extrabold text-white shadow-md transition hover:bg-rose-600 active:scale-95 cursor-pointer"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              <span>Ôn tập ngay ({mistakeItems.length} câu)</span>
            </button>
          </div>

          <ul className="space-y-3">
            {mistakeItems.map(({ record, question, unit }) => (
              <li
                key={record.questionId}
                className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-sky-800">
                        Lớp {question.grade}
                      </span>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-900">
                        {unit ? unit.titleVi : question.unitId}
                      </span>
                    </div>
                    <p className="text-base font-extrabold text-slate-800 sm:text-lg">
                      {question.promptVi}
                    </p>
                    {question.type === 'listen-choose' && (
                      <p className="text-sm font-bold text-sky-700">
                        🔊 Nội dung nghe: &ldquo;{question.audioText}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-start gap-1.5 text-xs font-extrabold sm:flex-col sm:items-end">
                    <span className="rounded-full bg-rose-100 px-3 py-1 text-rose-700">
                      Sai {record.wrongCount} lần
                    </span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
                      Thuộc bài: {record.correctStreak}/2
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
