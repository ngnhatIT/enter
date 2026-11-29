import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  Download,
  Lock,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { getQuestionById, getUnitsByGrade, UNITS } from '../data/index';
import { getMistakeQuestionIds } from '../engine/mistakes';
import {
  exportProgressJson,
  importProgressJson,
  resetProgress,
} from '../engine/storage';
import type { GradeLevel, Question, UserProgress } from '../types/curriculum';

const GRADES: GradeLevel[] = [1, 2, 3, 4, 5];

function resolveWrongAnswerDisplay(
  question: Question,
  lastWrongAnswer: string,
): { text: string; wrongReason?: string } {
  switch (question.type) {
    case 'multiple-choice':
    case 'listen-choose':
    case 'find-error': {
      const matched = question.options.find((opt) => opt.id === lastWrongAnswer);
      if (matched) {
        return { text: matched.text, wrongReason: matched.wrongReason };
      }
      return { text: lastWrongAnswer };
    }
    case 'fill-blank': {
      const matched = question.choices.find(
        (choice) => choice.id === lastWrongAnswer,
      );
      if (matched) {
        return { text: matched.text, wrongReason: matched.wrongReason };
      }
      return { text: lastWrongAnswer };
    }
    case 'type-word':
    case 'order-words':
    case 'match-pairs':
      return { text: lastWrongAnswer };
  }
}

function generateMathChallenge(): { left: number; right: number } {
  const left = 4 + Math.floor(Math.random() * 6);
  const right = 5 + Math.floor(Math.random() * 5);
  return { left, right };
}

export interface ParentDashboardProps {
  progress: UserProgress;
  onImportProgress: (next: UserProgress) => void;
  onResetProgress: (next: UserProgress) => void;
  onBack: () => void;
}

/**
 * Math-gated parent overview displaying learning statistics, per-grade breakdown,
 * top mistake explanations, and JSON backup/restore/reset controls.
 */
export function ParentDashboard({
  progress,
  onImportProgress,
  onResetProgress,
  onBack,
}: ParentDashboardProps) {
  const [challenge] = useState(generateMathChallenge);
  const [mathInput, setMathInput] = useState('');
  const [mathError, setMathError] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);

  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [exportMessage, setExportMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleUnlockSubmit = (event: FormEvent) => {
    event.preventDefault();
    const expected = challenge.left + challenge.right;
    const parsed = Number(mathInput.trim());
    if (!mathInput.trim() || !Number.isFinite(parsed) || parsed !== expected) {
      setMathError('Kết quả chưa đúng, phụ huynh vui lòng thử lại.');
      return;
    }
    setMathError('');
    setIsUnlocked(true);
  };

  if (!isUnlocked) {
    return (
      <section className="mx-auto max-w-md rounded-3xl border-2 border-indigo-200 bg-white p-6 shadow-sm">
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-3.5 py-2 text-sm font-extrabold text-slate-700 transition hover:bg-slate-50 active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại</span>
        </button>

        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-800">
            Góc phụ huynh
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-600">
            Vui lòng giải phép tính nhỏ để xác nhận bạn là phụ huynh.
          </p>
        </div>

        <form onSubmit={handleUnlockSubmit} className="mt-5 space-y-4">
          <div className="rounded-2xl bg-indigo-50 p-4 text-center">
            <p className="text-2xl font-extrabold text-indigo-700">
              {challenge.left} + {challenge.right} = ?
            </p>
          </div>

          <div>
            <label
              htmlFor="parent-math-answer"
              className="mb-1.5 block text-sm font-bold text-slate-700"
            >
              Đáp án phép tính
            </label>
            <input
              id="parent-math-answer"
              type="text"
              inputMode="numeric"
              value={mathInput}
              onChange={(e) => {
                setMathInput(e.target.value);
                if (mathError) setMathError('');
              }}
              placeholder="Nhập kết quả..."
              className="w-full rounded-2xl border-2 border-slate-200 px-4 py-2.5 text-base font-bold text-slate-800 focus:border-indigo-400 focus:outline-none"
            />
          </div>

          {mathError && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-bold text-rose-600">
              {mathError}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-2xl bg-indigo-500 px-5 py-3 text-base font-extrabold text-white transition hover:bg-indigo-600 active:scale-95 cursor-pointer"
          >
            Mở khóa
          </button>
        </form>
      </section>
    );
  }

  const completedUnits = Object.values(progress.unitProgress).filter(
    (entry) => entry.completed,
  );
  const totalBestScore = completedUnits.reduce(
    (sum, entry) => sum + entry.bestScore,
    0,
  );
  const totalQuestionsAttempted = completedUnits.reduce(
    (sum, entry) => sum + entry.totalQuestions,
    0,
  );
  const overallAccuracy =
    totalQuestionsAttempted > 0
      ? Math.round((totalBestScore / totalQuestionsAttempted) * 100)
      : 0;

  const mistakeEntries = getMistakeQuestionIds(progress.mistakes)
    .map((id) => {
      const record = progress.mistakes[id];
      const question = getQuestionById(id) ?? record?.questionSnapshot;
      if (!record || !question) return null;
      return { record, question };
    })
    .filter(
      (
        item,
      ): item is {
        record: NonNullable<UserProgress['mistakes'][string]>;
        question: NonNullable<ReturnType<typeof getQuestionById>>;
      } => item !== null,
    );

  const handleExport = () => {
    const json = exportProgressJson(progress);
    setImportText(json);
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'be-hoc-tieng-anh-tien-do.json';
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // Fallback for environments without Blob URL support; JSON is shown in textarea.
    }
    setExportMessage('Đã xuất dữ liệu tiến độ JSON thành công.');
  };

  const handleImportText = () => {
    if (!importText.trim()) {
      setImportStatus({
        type: 'error',
        message:
          'Dữ liệu JSON không hợp lệ. Tiến độ hiện tại vẫn được giữ nguyên.',
      });
      return;
    }

    try {
      const imported = importProgressJson(importText);
      onImportProgress(imported);
      setImportStatus({
        type: 'success',
        message: 'Đã nhập tiến độ học tập thành công.',
      });
    } catch {
      setImportStatus({
        type: 'error',
        message:
          'Dữ liệu JSON không hợp lệ. Tiến độ hiện tại vẫn được giữ nguyên.',
      });
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setImportText(content);
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleConfirmReset = () => {
    const fresh = resetProgress();
    onResetProgress(fresh);
    setConfirmReset(false);
    setImportStatus(null);
    setExportMessage('Đã đặt lại toàn bộ dữ liệu học tập.');
  };

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-indigo-200 bg-white p-5 shadow-sm">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-3.5 py-2 text-sm font-extrabold text-slate-700 transition hover:bg-slate-50 active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại</span>
        </button>

        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-indigo-600" aria-hidden="true" />
          <h1 className="text-xl font-extrabold text-slate-800">
            Bảng theo dõi dành cho phụ huynh
          </h1>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-3xl border-2 border-amber-200 bg-white p-4 text-center shadow-sm">
          <p className="text-xs font-bold text-slate-500">Tổng số sao</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600">
            ⭐ {progress.stars}
          </p>
        </div>
        <div className="rounded-3xl border-2 border-orange-200 bg-white p-4 text-center shadow-sm">
          <p className="text-xs font-bold text-slate-500">Chuỗi ngày học</p>
          <p className="mt-1 text-2xl font-extrabold text-orange-600">
            🔥 {progress.streakDays} ngày
          </p>
        </div>
        <div className="rounded-3xl border-2 border-sky-200 bg-white p-4 text-center shadow-sm">
          <p className="text-xs font-bold text-slate-500">Bài đã hoàn thành</p>
          <p className="mt-1 text-2xl font-extrabold text-sky-600">
            {completedUnits.length}/{UNITS.length}
          </p>
        </div>
        <div className="rounded-3xl border-2 border-emerald-200 bg-white p-4 text-center shadow-sm">
          <p className="text-xs font-bold text-slate-500">Độ chính xác chung</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">
            {overallAccuracy}%
          </p>
        </div>
      </div>

      {/* Grade 1–5 breakdown */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-800">
          Tiến độ theo từng lớp
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-5">
          {GRADES.map((grade) => {
            const gradeUnits = getUnitsByGrade(grade);
            const completedInGrade = gradeUnits
              .map((u) => progress.unitProgress[u.id])
              .filter((p) => p?.completed);
            const gradeScore = completedInGrade.reduce(
              (sum, p) => sum + (p?.bestScore ?? 0),
              0,
            );
            const gradeTotal = completedInGrade.reduce(
              (sum, p) => sum + (p?.totalQuestions ?? 0),
              0,
            );
            const gradeAccuracy =
              gradeTotal > 0 ? Math.round((gradeScore / gradeTotal) * 100) : 0;

            return (
              <div
                key={grade}
                className="rounded-2xl border-2 border-slate-100 bg-slate-50 p-3 text-center"
              >
                <p className="text-sm font-extrabold text-slate-800">
                  Lớp {grade}
                </p>
                <p className="mt-1 text-xs font-bold text-sky-700">
                  {completedInGrade.length}/{gradeUnits.length} bài
                </p>
                <p className="mt-0.5 text-xs font-bold text-emerald-600">
                  Chính xác: {gradeAccuracy}%
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top mistakes list */}
      <div className="rounded-3xl border-2 border-rose-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-800">
          Các câu bé hay làm sai ({mistakeEntries.length})
        </h2>
        {mistakeEntries.length === 0 ? (
          <p className="mt-3 text-sm font-medium text-slate-500">
            Chưa có lỗi sai nào cần lưu ý. Bé đang học rất tốt!
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {mistakeEntries.slice(0, 10).map(({ record, question }) => (
              <article
                key={record.questionId}
                className="rounded-2xl border-2 border-rose-100 bg-rose-50/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-extrabold text-slate-800">
                    {question.promptVi}
                    {question.type === 'listen-choose' && (
                      <span className="ml-2 text-xs font-bold text-sky-700">
                        (🔊 &ldquo;{question.audioText}&rdquo;)
                      </span>
                    )}
                  </p>
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-extrabold text-rose-700">
                    Sai {record.wrongCount} lần
                  </span>
                </div>
                {record.lastWrongAnswer && (() => {
                  const resolved = resolveWrongAnswerDisplay(
                    question,
                    record.lastWrongAnswer,
                  );
                  return (
                    <p className="mt-1 text-xs font-bold text-rose-600">
                      Đáp án bé đã chọn: {resolved.text}
                      {resolved.wrongReason ? ` — ${resolved.wrongReason}` : ''}
                    </p>
                  );
                })()}
                <p className="mt-1.5 text-xs font-medium text-slate-700">
                  💡 Giải thích để phụ huynh hướng dẫn bé: {question.explanation}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Export / Import / Reset */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <h2 className="text-lg font-extrabold text-slate-800">
          Quản lý dữ liệu tiến độ
        </h2>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-2xl bg-sky-500 px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-sky-600 active:scale-95 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Xuất tiến độ (JSON)</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-extrabold text-rose-700 transition hover:bg-rose-100 active:scale-95 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Đặt lại dữ liệu</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-rose-300 bg-rose-50 px-3 py-2">
              <span className="text-xs font-extrabold text-rose-700">
                Xác nhận xóa toàn bộ tiến độ?
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Xác nhận đặt lại</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Hủy
              </button>
            </div>
          )}
        </div>

        {exportMessage && (
          <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">
            {exportMessage}
          </p>
        )}

        <div className="space-y-2 border-t border-slate-100 pt-4">
          <label
            htmlFor="import-progress-json"
            className="block text-sm font-bold text-slate-700"
          >
            Dữ liệu JSON tiến độ
          </label>
          <textarea
            id="import-progress-json"
            rows={4}
            value={importText}
            onChange={(e) => {
              setImportText(e.target.value);
              if (importStatus) setImportStatus(null);
            }}
            placeholder="Dán chuỗi JSON tiến độ vào đây hoặc chọn tệp .json..."
            className="w-full rounded-2xl border-2 border-slate-200 p-3 font-mono text-xs text-slate-700 focus:border-indigo-400 focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleImportText}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-500 px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-indigo-600 active:scale-95 cursor-pointer"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Nhập tiến độ (JSON)</span>
            </button>

            <label className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-extrabold text-slate-700 transition hover:bg-slate-100 cursor-pointer">
              <span>Chọn tệp JSON</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          {importStatus && (
            <p
              className={`rounded-xl px-3 py-2 text-sm font-bold ${
                importStatus.type === 'error'
                  ? 'bg-rose-50 text-rose-600'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {importStatus.message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
