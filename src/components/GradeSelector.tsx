import { useState } from 'react';
import { Lightbulb, Play, ShieldCheck, Trash2, Trophy } from 'lucide-react';
import { estimateGradeQuestionPoolSize } from '../engine/generator';
import type {
  ActiveExamSession,
  ExamMode,
  GradeLevel,
  IoeSkillCategory,
} from '../types/curriculum';

const IOE_SKILL_CARDS: {
  id: IoeSkillCategory;
  icon: string;
  title: string;
  desc: string;
  count: number;
}[] = [
  {
    id: 'type-word',
    icon: '⌨️',
    title: 'Gõ từ & Điền chữ cái',
    desc: 'Điền chữ cái còn thiếu (s _ h _ o l) và gõ từ vào ô trống.',
    count: 20,
  },
  {
    id: 'find-error',
    icon: '🔍',
    title: 'Tìm lỗi sai trong câu',
    desc: 'Phát hiện phần gạch chân (A/B/C/D) bị sai ngữ pháp.',
    count: 20,
  },
  {
    id: 'odd-one-out',
    icon: '🎯',
    title: 'Tìm từ khác loại',
    desc: 'Chọn 1 từ không cùng nhóm chủ đề với 3 từ còn lại.',
    count: 20,
  },
  {
    id: 'true-false',
    icon: '✅',
    title: 'Nhìn hình Đúng / Sai',
    desc: 'Quan sát hình minh họa và chọn True (Đúng) hoặc False (Sai).',
    count: 20,
  },
  {
    id: 'pronunciation',
    icon: '🗣️',
    title: 'Phát âm khác',
    desc: 'Tìm từ có phần gạch chân phát âm khác các từ còn lại.',
    count: 12,
  },
  {
    id: 'reading',
    icon: '📖',
    title: 'Đọc hiểu đoạn văn ngắn',
    desc: 'Đọc đoạn văn ngắn và trả lời câu hỏi đúng thông tin.',
    count: 8,
  },
  {
    id: 'order-words',
    icon: '🧩',
    title: 'Sắp xếp từ thành câu',
    desc: 'Xếp các từ xáo trộn thành câu tiếng Anh hoàn chỉnh.',
    count: 20,
  },
];

const GRADES: GradeLevel[] = [1, 2, 3, 4, 5];

// One colour per grade so a child recognises "their" class at a glance.
const GRADE_COLORS: Record<GradeLevel, string> = {
  1: '#f08c00',
  2: '#2f9e44',
  3: '#1c7ed6',
  4: '#ae3ec9',
  5: '#e8590c',
};

const GRADE_DESCRIPTIONS: Record<GradeLevel, string> = {
  1: 'Làm quen bảng chữ cái, màu sắc, số đếm và gia đình.',
  2: 'Khám phá động vật, đồ dùng học tập, đồ ăn và bộ phận cơ thể.',
  3: 'Thực hành chào hỏi, trường học, bạn bè và thời tiết.',
  4: 'Học thói quen hằng ngày, sở thích, khả năng và các tháng.',
  5: 'Chinh phục thì quá khứ đơn, so sánh, dự định tương lai và sức khỏe.',
};

export interface GradeSelectorProps {
  selectedGrade: GradeLevel;
  activeExam?: ActiveExamSession;
  onSelectGrade: (grade: GradeLevel) => void;
  onStartExam: (grade: GradeLevel, count: 20 | 50 | 150, mode?: ExamMode) => void;
  onStartIoePractice: (
    grade: GradeLevel,
    category: IoeSkillCategory,
    count: number,
    mode?: ExamMode,
  ) => void;
  onResumeExam: (exam: ActiveExamSession) => void;
  onDiscardExam: (grade: GradeLevel) => void;
}

/**
 * Grade 1–5 picker with IOE practice and comprehensive exam launchers.
 */
export function GradeSelector({
  selectedGrade,
  activeExam,
  onSelectGrade,
  onStartExam,
  onStartIoePractice,
  onResumeExam,
  onDiscardExam,
}: GradeSelectorProps) {
  const [examMode, setExamMode] = useState<ExamMode>('practice');
  // Each grade keeps one saved exam; starting another would silently replace it.
  const [pendingStart, setPendingStart] = useState<(() => void) | null>(null);
  const guardStart = (start: () => void) => (activeExam ? setPendingStart(() => start) : start());
  const [homeTab, setHomeTab] = useState<'exam' | 'ioe'>('ioe');
  const poolSize = estimateGradeQuestionPoolSize(selectedGrade);

  const gradeColor = GRADE_COLORS[selectedGrade];

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      {/* Grade picker: five big numbered tiles a 6-year-old can hit without reading. */}
      <div>
        <h1 className="mb-2 px-1 text-xl font-extrabold text-slate-800 sm:text-2xl">
          Bé học lớp mấy?
        </h1>
        <div className="grid grid-cols-5 gap-2 sm:gap-3" role="tablist" aria-label="Chọn khối lớp">
          {GRADES.map((grade) => {
            const isSelected = grade === selectedGrade;
            return (
              <button
                key={grade}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`Lớp ${grade}`}
                onClick={() => onSelectGrade(grade)}
                style={isSelected ? { backgroundColor: GRADE_COLORS[grade], borderColor: GRADE_COLORS[grade] } : undefined}
                className={`chunky flex min-h-[72px] flex-col items-center justify-center rounded-2xl border-2 cursor-pointer sm:min-h-[84px] ${
                  isSelected ? 'text-white' : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                }`}
              >
                <span className="text-xs font-extrabold sm:text-sm">Lớp</span>
                <span className="font-['Baloo_2'] text-3xl font-extrabold leading-none sm:text-4xl">{grade}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 px-1 text-sm font-semibold text-slate-500">{GRADE_DESCRIPTIONS[selectedGrade]}</p>
      </div>

      {/* Hero: exactly one obvious next step. */}
      {activeExam ? (
        <div className="sheet rounded-3xl border-y-2 border-r-2 border-amber-300 bg-amber-50 p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-start gap-3">
            <span className="text-4xl sm:text-5xl" aria-hidden="true">📝</span>
            <div className="min-w-0 flex-1">
              <p className="text-base font-extrabold text-amber-950 sm:text-lg">
                Đang làm dở: {activeExam.title}
              </p>
              <p className="mt-1 text-sm font-bold text-amber-800">
                Bé đang ở câu {activeExam.currentIndex + 1}/{activeExam.questions.length}, đã đúng {activeExam.correctCount} câu.
              </p>
            </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onResumeExam(activeExam)}
                className="chunky animate-nudge inline-flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl bg-amber-400 px-6 text-lg font-extrabold text-slate-900 hover:bg-amber-500 cursor-pointer sm:flex-none"
              >
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                <span>Làm tiếp ngay</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Xóa bài thi đang làm dở? Bé sẽ không làm tiếp được nữa.')) {
                    onDiscardExam(selectedGrade);
                  }
                }}
                aria-label="Hủy bài thi đang làm dở"
                title="Hủy bài thi đang làm dở"
                className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-amber-300 bg-white text-slate-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
              >
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="sheet rounded-3xl border-y-2 border-r-2 border-slate-200 p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex items-center gap-4 sm:flex-1">
              <span
                className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl text-5xl sm:h-24 sm:w-24 sm:text-6xl"
                style={{ backgroundColor: `${gradeColor}26` }}
                aria-hidden="true"
              >
                🦉
              </span>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-slate-500">Luyện thi lớp {selectedGrade}</p>
                <h2 className="text-xl font-extrabold leading-tight text-slate-800 sm:text-2xl">
                  Làm thử một đề IOE 30 câu nhé!
                </h2>
                <p className="text-sm font-bold text-slate-500">Đủ các dạng: gõ từ, tìm lỗi, đọc hiểu…</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onStartIoePractice(selectedGrade, 'all', 30, 'practice')}
              className="chunky animate-nudge inline-flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-[var(--pen)] px-6 text-xl font-extrabold text-white hover:bg-[#2548c4] cursor-pointer sm:w-60"
            >
              <Play className="h-6 w-6 fill-current" aria-hidden="true" />
              <span>Bắt đầu thi thử</span>
            </button>
          </div>
        </div>
      )}

      {/* Two big picture tabs instead of one long page of everything. */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3" role="group" aria-label="Chọn phần luyện tập">
        {(
          [
            { id: 'ioe', icon: '🏅', label: 'Luyện IOE', on: 'border-violet-500 bg-violet-50 text-violet-700' },
            { id: 'exam', icon: '🏆', label: 'Thi tổng hợp', on: 'border-indigo-500 bg-indigo-50 text-indigo-700' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={homeTab === tab.id}
            onClick={() => setHomeTab(tab.id)}
            className={`chunky flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-2xl border-2 px-1 py-2 text-sm font-extrabold cursor-pointer sm:flex-row sm:gap-2 sm:text-base ${
              homeTab === tab.id ? tab.on : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            <span className="text-2xl" aria-hidden="true">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Applies to every full test below, so it lives above both tabs. */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span className="px-1 text-sm font-extrabold text-slate-600">Kiểu làm đề:</span>
        <div className="grid grid-cols-2 gap-1 rounded-2xl border-2 border-slate-200 bg-white p-1 sm:w-[28rem]" role="group" aria-label="Kiểu làm đề">
          <button
            type="button"
            aria-pressed={examMode === 'practice'}
            onClick={() => setExamMode('practice')}
            className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl px-2 py-1 text-center transition cursor-pointer ${
              examMode === 'practice' ? 'bg-indigo-500 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-base font-extrabold">
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              Luyện thi
            </span>
            <span className="text-xs font-bold opacity-80">Sai được gợi ý, làm lại</span>
          </button>
          <button
            type="button"
            aria-pressed={examMode === 'strict'}
            onClick={() => setExamMode('strict')}
            className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl px-2 py-1 text-center transition cursor-pointer ${
              examMode === 'strict' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-base font-extrabold">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Thi thật
            </span>
            <span className="text-xs font-bold opacity-80">Chọn 1 lần, không gợi ý</span>
          </button>
        </div>
      </div>

      {/* Comprehensive Exam Section (Placed prominently at top, never buried at bottom) */}
      {homeTab === 'exam' && (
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

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 text-sm font-extrabold text-indigo-800">
              <span className="rounded-full bg-white/90 px-2.5 py-1 shadow-2xs">🎧 Nghe hiểu</span>
              <span className="rounded-full bg-white/90 px-2.5 py-1 shadow-2xs">📖 Từ vựng</span>
              <span className="rounded-full bg-white/90 px-2.5 py-1 shadow-2xs">✏️ Ngữ pháp</span>
              <span className="rounded-full bg-white/90 px-2.5 py-1 shadow-2xs">🧩 Sắp xếp câu</span>
              <span className="rounded-full bg-white/90 px-2.5 py-1 shadow-2xs">🔗 Ghép cặp</span>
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
                onClick={() => guardStart(() => onStartExam(selectedGrade, tier.count, examMode))}
                className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition active:scale-95 cursor-pointer ${tier.cls}`}
              >
                <span className="text-base font-extrabold">{tier.label}</span>
                <span className="mt-1 text-sm font-semibold opacity-75">
                  {tier.sub}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {homeTab === 'ioe' && (
        <div className="rounded-3xl border-2 border-violet-200 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 p-5 shadow-sm sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-2xl text-white shadow-sm">
                🏅
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-slate-800 sm:text-xl">
                  Luyện Đề Thi IOE Lớp {selectedGrade}
                </h2>
                <p className="text-xs font-bold text-violet-700 sm:text-sm">
                  Đầy đủ các dạng đề thi Olympic Tiếng Anh IOE: Gõ từ, Tìm lỗi sai, Từ khác loại, Đúng/Sai, Phát âm & Đọc hiểu
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {([
                { count: 30, label: '⚡ Thi thử 30 câu' },
                { count: 100, label: '🏅 Tự luyện 100 câu' },
              ] as const).map((preset) => (
                <button
                  key={preset.count}
                  type="button"
                  onClick={() =>
                    guardStart(() => onStartIoePractice(selectedGrade, 'all', preset.count, examMode))
                  }
                  className="chunky inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl bg-violet-600 px-4 text-base font-extrabold text-white hover:bg-violet-700 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {IOE_SKILL_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() =>
                  guardStart(() => onStartIoePractice(selectedGrade, card.id, card.count, 'practice'))
                }
                className="flex flex-col justify-between rounded-2xl border-2 border-violet-100 bg-white p-4 text-left shadow-xs transition hover:border-violet-400 hover:bg-violet-50/40 active:scale-[0.99] cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xl" aria-hidden="true">
                      {card.icon}
                    </span>
                    <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-sm font-extrabold text-violet-700">
                      {card.count} câu
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-extrabold text-slate-800">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-slate-600">
                    {card.desc}
                  </p>
                </div>
                <span className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-violet-100 px-4 text-base font-extrabold text-violet-700">
                  Luyện dạng này
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {pendingStart && activeExam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onKeyDown={(e) => e.key === 'Escape' && setPendingStart(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="replace-exam-title"
            className="animate-pop-in w-full max-w-sm rounded-3xl border-4 border-amber-200 bg-white p-6 text-center shadow-2xl"
          >
            <span className="text-5xl" aria-hidden="true">📝</span>
            <h2 id="replace-exam-title" className="mt-2 text-xl font-extrabold text-slate-800">
              Bé còn một đề đang làm dở
            </h2>
            <p className="mt-1 text-base font-semibold text-slate-600">
              Đề cũ đang ở câu {activeExam.currentIndex + 1}/{activeExam.questions.length}. Làm đề mới thì đề cũ sẽ bị xóa.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setPendingStart(null);
                  onResumeExam(activeExam);
                }}
                className="chunky inline-flex min-h-[56px] items-center justify-center rounded-2xl bg-amber-400 px-6 text-lg font-extrabold text-slate-900 hover:bg-amber-500 cursor-pointer"
              >
                Làm tiếp đề cũ
              </button>
              <button
                type="button"
                onClick={() => {
                  const start = pendingStart;
                  setPendingStart(null);
                  start();
                }}
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border-2 border-slate-200 bg-white px-6 text-base font-extrabold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Làm đề mới
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
