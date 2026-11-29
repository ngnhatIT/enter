import { Play, RotateCcw, Star } from 'lucide-react';
import { getQuestionsByUnit, getUnitsByGrade } from '../data/index';
import type { GradeLevel, Unit, UnitProgress } from '../types/curriculum';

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
  onSelectGrade: (grade: GradeLevel) => void;
  onStartUnit: (unit: Unit) => void;
}

/**
 * Grade 1–5 tab switcher and 4-unit curriculum grid showing completion status,
 * earned stars, best scores, and launch actions.
 */
export function GradeSelector({
  selectedGrade,
  unitProgress,
  onSelectGrade,
  onStartUnit,
}: GradeSelectorProps) {
  const units = getUnitsByGrade(selectedGrade);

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
          className="mt-4 flex flex-wrap gap-2"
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
                className={`rounded-2xl border-2 px-4 py-2 text-sm font-extrabold transition active:scale-95 cursor-pointer sm:text-base ${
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
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {units.map((unit) => {
          const questionCount = getQuestionsByUnit(unit.id).length;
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
            </article>
          );
        })}
      </div>
    </section>
  );
}
