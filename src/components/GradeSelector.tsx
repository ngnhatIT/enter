import { useState } from 'react';
import { BookOpen, Lightbulb, Play, RotateCcw, ShieldCheck, Star, Trash2, Trophy } from 'lucide-react';
import { getQuestionsByUnit, getUnitsByGrade } from '../data/index';
import { estimateGradeQuestionPoolSize } from '../engine/generator';
import type {
  ActiveExamSession,
  ExamMode,
  GradeLevel,
  Unit,
  UnitProgress,
} from '../types/curriculum';

const GRADES: GradeLevel[] = [1, 2, 3, 4, 5];

const GRADE_DESCRIPTIONS: Record<GradeLevel, string> = {
  1: 'Làm quen bảng chữ cái, màu sắc, số đếm và gia đình.',
  2: 'Khám phá động vật, đồ dùng học tập, đồ ăn và bộ phận cơ thể.',
  3: 'Thực hành chào hỏi, trường học, bạn bè và thời tiết.',
  4: 'Học thói quen hằng ngày, sở thích, khả năng và các tháng.',
  5: 'Chinh phục thì quá khứ đơn, so sánh, dự định tương lai và sức khỏe.',
};

export interface GradeSelectorProps {
  selectedGrade: GradeLevel;
  unitProgress: Record<string, UnitProgress>;
  activeExam?: ActiveExamSession;
  onSelectGrade: (grade: GradeLevel) => void;
  onStartUnit: (unit: Unit) => void;
  onStudyUnit?: (unit: Unit) => void;
  onStartExam: (grade: GradeLevel, count: 20 | 50 | 150, mode?: ExamMode) => void;
  onResumeExam: (exam: ActiveExamSession) => void;
  onDiscardExam: (grade: GradeLevel) => void;
}

/**
 * Grade 1–5 tab switcher, 6-unit curriculum grid with study guides, and comprehensive exam launcher.
 */
export function GradeSelector({
  selectedGrade,
  unitProgress,
  activeExam,
  onSelectGrade,
  onStartUnit,
  onStudyUnit,
  onStartExam,
  onResumeExam,
  onDiscardExam,
}: GradeSelectorProps) {
  const [examMode, setExamMode] = useState<ExamMode>('practice');
  const [homeTab, setHomeTab] = useState<'all' | 'units' | 'exam'>('all');
  const units = getUnitsByGrade(selectedGrade);
  const poolSize = estimateGradeQuestionPoolSize(selectedGrade);

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-3xl border-2 border-amber-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800">
              Chọn lớp học của bé
            </h1>
            <p className="mt-1 text-sm font-semibold text-slate-500">
              {GRADE_DESCRIPTIONS[selectedGrade]}
            </p>
          </div>
        </div>

        <div
          className="mt-3 grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap sm:gap-2"
          role="tablist"
          aria-label="Chọn khối lớp"
        >
          {GRADES.map((grade) => {
            const isSelected = grade === selectedGrade;
            return (
              <button
                key={grade}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectGrade(grade)}
                className={`rounded-2xl border-2 px-2 py-2 text-center text-xs font-extrabold transition active:scale-95 cursor-pointer sm:px-4 sm:text-base ${
                  isSelected
                    ? 'border-amber-400 bg-amber-400 text-slate-900 shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-300 hover:bg-amber-50'
                }`}
              >
                Lớp {grade}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <span className="text-xs font-extrabold uppercase tracking-wide text-slate-400">
            Hiển thị:
          </span>
          <div className="inline-flex rounded-2xl border-2 border-slate-200 bg-slate-50 p-0.5">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'units', label: `📚 Bài học (${units.length})` },
                { id: 'exam', label: '🏆 Thi Tổng Hợp' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHomeTab(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  homeTab === tab.id
                    ? 'bg-sky-500 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Comprehensive Exam Section (Placed prominently at top, never buried at bottom) */}
      {homeTab !== 'units' && (
        <div className="rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-500 text-white shadow-sm">
                <Trophy className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-slate-800 sm:text-xl">
                  Thi Tổng Hợp Lớp {selectedGrade}
                </h2>
                <p className="text-xs font-bold text-indigo-700 sm:text-sm">
                  Ngân hàng {poolSize.toLocaleString('vi-VN')}+ biến thể câu hỏi
                  không trùng lặp — tự động lưu tiến độ làm dở
                </p>
              </div>
            </div>
          </div>

          {activeExam && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4">
              <div>
                <p className="text-sm font-extrabold text-amber-950">
                  Đang làm dở: {activeExam.title} (câu {activeExam.currentIndex + 1}/
                  {activeExam.questions.length})
                </p>
                <p className="text-xs font-semibold text-amber-800">
                  Đã đúng {activeExam.correctCount} câu — Bé có thể làm tiếp ngay!
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onResumeExam(activeExam)}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-400 px-4 py-2 text-sm font-extrabold text-slate-900 shadow-sm transition hover:bg-amber-500 active:scale-95 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Làm tiếp ngay</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDiscardExam(selectedGrade)}
                  aria-label="Hủy bài thi đang làm dở"
                  className="inline-flex items-center gap-1 rounded-2xl border-2 border-amber-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hủy</span>
                </button>
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 text-[11px] font-extrabold text-indigo-800">
              <span className="rounded-full bg-white/90 px-2.5 py-1 shadow-2xs">🎧 Nghe hiểu</span>
              <span className="rounded-full bg-white/90 px-2.5 py-1 shadow-2xs">📖 Từ vựng</span>
              <span className="rounded-full bg-white/90 px-2.5 py-1 shadow-2xs">✏️ Ngữ pháp</span>
              <span className="rounded-full bg-white/90 px-2.5 py-1 shadow-2xs">🧩 Sắp xếp câu</span>
              <span className="rounded-full bg-white/90 px-2.5 py-1 shadow-2xs">🔗 Ghép cặp</span>
            </div>

            <div className="inline-flex rounded-2xl border-2 border-indigo-200 bg-white p-0.5">
              <button
                type="button"
                aria-pressed={examMode === 'practice'}
                onClick={() => setExamMode('practice')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  examMode === 'practice'
                    ? 'bg-indigo-500 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Luyện thi</span>
              </button>
              <button
                type="button"
                aria-pressed={examMode === 'strict'}
                onClick={() => setExamMode('strict')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  examMode === 'strict'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Thi thật</span>
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {(
              [
                { count: 20, label: 'Đề nhanh 20 câu', sub: 'Ôn nhanh 5–10 phút • Đủ 5 kỹ năng', cls: 'border-sky-200 bg-white hover:border-sky-400 text-sky-900' },
                { count: 50, label: 'Đề chuẩn 50 câu', sub: 'Đánh giá toàn diện 6 chủ đề', cls: 'border-indigo-200 bg-white hover:border-indigo-400 text-indigo-900' },
                { count: 150, label: 'Thử thách 150 câu', sub: 'Lưu làm dở qua nhiều buổi', cls: 'border-purple-300 bg-purple-50/70 hover:border-purple-500 text-purple-950' },
              ] as const
            ).map((tier) => (
              <button
                key={tier.count}
                type="button"
                onClick={() => onStartExam(selectedGrade, tier.count, examMode)}
                className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition active:scale-95 cursor-pointer ${tier.cls}`}
              >
                <span className="text-base font-extrabold">{tier.label}</span>
                <span className="mt-1 text-xs font-semibold opacity-75">
                  {tier.sub}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {homeTab !== 'exam' && (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {units.map((unit) => {
          const baseCount = getQuestionsByUnit(unit.id).length;
          const questionCount = Math.max(20, baseCount);
          const progress = unitProgress[unit.id];
          const isCompleted = Boolean(progress?.completed);
          const starsEarned = progress?.starsEarned ?? 0;

          return (
            <article
              key={unit.id}
              className="flex flex-col justify-between rounded-3xl border-2 border-amber-100 bg-white p-5 shadow-sm transition hover:border-amber-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl text-3xl"
                      style={{ backgroundColor: `${unit.color}22` }}
                      aria-hidden="true"
                    >
                      {unit.icon}
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-800">
                        {unit.titleVi}
                      </h2>
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                        {unit.titleEn}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-700">
                    {questionCount} câu
                  </span>
                </div>

                <p className="mt-3 text-sm font-medium text-slate-600">
                  {unit.descriptionVi}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="space-y-1">
                  <div
                    className="flex items-center gap-1"
                    aria-label={`Đạt ${starsEarned} trên 3 sao`}
                  >
                    {[1, 2, 3].map((starIndex) => (
                      <Star
                        key={starIndex}
                        className={`h-5 w-5 ${
                          starIndex <= starsEarned
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-200'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  {isCompleted && progress && (
                    <p className="text-xs font-bold text-emerald-600">
                      Điểm cao nhất: {progress.bestScore}/{progress.totalQuestions}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {onStudyUnit && (
                    <button
                      type="button"
                      onClick={() => onStudyUnit(unit)}
                      className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-extrabold text-amber-900 transition hover:bg-amber-100 active:scale-95 cursor-pointer"
                    >
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      <span>Bài giảng</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onStartUnit(unit)}
                    className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold text-white transition active:scale-95 cursor-pointer ${
                      isCompleted
                        ? 'bg-emerald-500 hover:bg-emerald-600'
                        : 'bg-sky-500 hover:bg-sky-600'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>Làm lại</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                        <span>Bắt đầu học</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      )}
    </section>
  );
}
