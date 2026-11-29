import { useState } from 'react';
import {
  BookOpen,
  Check,
  Lightbulb,
  Play,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { getLessonGuideByUnit } from '../data/lessonGuides';
import { speakEnglish } from '../services/speech';
import type { Unit } from '../types/curriculum';

export interface LessonStudyModalProps {
  unit: Unit;
  actionLabel?: string;
  onStartPractice?: () => void;
  onClose: () => void;
}

/**
 * Interactive pre-lesson study modal with vocabulary flashcards, audio playback,
 * grammar formulas, and pedagogical pro-tips for any Grade 1-5 unit.
 */
export function LessonStudyModal({
  unit,
  actionLabel = 'Vào làm bài tập (20 câu)',
  onStartPractice,
  onClose,
}: LessonStudyModalProps) {
  const guide = getLessonGuideByUnit(unit.id);
  const [activeTab, setActiveTab] = useState<'vocab' | 'grammar'>('vocab');
  const [learnedWords, setLearnedWords] = useState<Record<string, boolean>>({});

  const toggleLearned = (word: string) => {
    setLearnedWords((prev) => ({
      ...prev,
      [word]: !prev[word],
    }));
  };

  if (!guide) return null;

  const learnedCount = Object.values(learnedWords).filter(Boolean).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-study-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-3 backdrop-blur-xs sm:p-5"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-4 border-sky-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-sky-50 via-white to-amber-50 p-5">
          <div className="flex items-center gap-3">
            <span
              className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl text-3xl shadow-xs"
              style={{ backgroundColor: `${unit.color}22` }}
              aria-hidden="true"
            >
              {unit.icon}
            </span>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-extrabold text-sky-800">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Bài giảng Lớp {unit.grade}
              </span>
              <h2
                id="lesson-study-title"
                className="mt-1 text-xl font-extrabold text-slate-800 sm:text-2xl"
              >
                {unit.titleVi}
              </h2>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                {unit.titleEn}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bài giảng"
            className="rounded-2xl border-2 border-slate-200 bg-white p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Objectives */}
          <div className="rounded-2xl border-2 border-amber-100 bg-amber-50/70 p-4">
            <p className="text-xs font-extrabold uppercase tracking-wide text-amber-800">
              Mục tiêu bài học
            </p>
            <ul className="mt-2 space-y-1.5">
              {guide.objectivesVi.map((obj) => (
                <li
                  key={obj}
                  className="flex items-start gap-2 text-sm font-bold text-slate-700"
                >
                  <Sparkles
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
                    aria-hidden="true"
                  />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tab switcher */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="flex gap-2" role="tablist" aria-label="Nội dung bài giảng">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'vocab'}
                onClick={() => setActiveTab('vocab')}
                className={`rounded-2xl px-4 py-2 text-sm font-extrabold transition cursor-pointer ${
                  activeTab === 'vocab'
                    ? 'bg-sky-500 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Từ vựng ({guide.vocab.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'grammar'}
                onClick={() => setActiveTab('grammar')}
                className={`rounded-2xl px-4 py-2 text-sm font-extrabold transition cursor-pointer ${
                  activeTab === 'grammar'
                    ? 'bg-indigo-500 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Ngữ pháp & Mẹo nhớ
              </button>
            </div>

            {activeTab === 'vocab' && (
              <span className="text-xs font-extrabold text-emerald-700">
                Đã thuộc: {learnedCount}/{guide.vocab.length}
              </span>
            )}
          </div>

          {/* Vocab Cards */}
          {activeTab === 'vocab' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {guide.vocab.map((item) => {
                const isLearned = Boolean(learnedWords[item.word]);
                return (
                  <div
                    key={item.word}
                    className={`flex flex-col justify-between rounded-2xl border-2 p-4 transition ${
                      isLearned
                        ? 'border-emerald-300 bg-emerald-50/50'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-3xl" aria-hidden="true">
                            {item.emoji}
                          </span>
                          <div>
                            <h3 className="text-lg font-extrabold text-slate-800">
                              {item.word}
                            </h3>
                            <p className="text-xs font-semibold text-slate-400">
                              {item.phonetic}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => speakEnglish(item.word, 0.85)}
                          aria-label={`Nghe phát âm từ ${item.word}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 transition hover:bg-sky-200 active:scale-95 cursor-pointer"
                        >
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="mt-2 text-base font-extrabold text-sky-700">
                        {item.meaningVi}
                      </p>

                      <div className="mt-2 rounded-xl bg-slate-50 p-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-slate-700">
                            {item.exampleEn}
                          </p>
                          <button
                            type="button"
                            onClick={() => speakEnglish(item.exampleEn, 0.9)}
                            aria-label={`Nghe câu ví dụ ${item.exampleEn}`}
                            className="shrink-0 text-sky-600 hover:text-sky-800 cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-slate-500">
                          {item.exampleVi}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleLearned(item.word)}
                      className={`mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                        isLearned
                          ? 'bg-emerald-500 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isLearned ? 'Đã thuộc từ này' : 'Đánh dấu đã thuộc'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Grammar & Tips */}
          {activeTab === 'grammar' && (
            <div className="space-y-4">
              {guide.grammar.map((point) => (
                <div
                  key={point.titleVi}
                  className="rounded-2xl border-2 border-indigo-100 bg-indigo-50/40 p-4"
                >
                  <h3 className="text-base font-extrabold text-indigo-950">
                    {point.titleVi}
                  </h3>
                  <div className="mt-2 rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-sm font-extrabold text-indigo-700">
                    {point.formula}
                  </div>
                  <p className="mt-2.5 text-sm font-medium text-slate-700">
                    {point.explanationVi}
                  </p>
                  <div className="mt-3 space-y-2">
                    {point.examples.map((ex) => (
                      <div
                        key={ex.en}
                        className="flex items-center justify-between gap-2 rounded-xl bg-white p-2.5 shadow-2xs"
                      >
                        <div>
                          <p className="text-sm font-extrabold text-slate-800">
                            {ex.en}
                          </p>
                          <p className="text-xs font-medium text-slate-500">
                            {ex.vi}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakEnglish(ex.en, 0.9)}
                          aria-label={`Nghe ví dụ ${ex.en}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 hover:bg-indigo-200 cursor-pointer"
                        >
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
                <div className="flex items-center gap-2 text-sm font-extrabold text-amber-900">
                  <Lightbulb className="h-4 w-4 text-amber-600" aria-hidden="true" />
                  <span>Mẹo ghi nhớ siêu tốc</span>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {guide.proTips.map((tip) => (
                    <li
                      key={tip}
                      className="text-sm font-semibold text-amber-950"
                    >
                      • {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border-2 border-slate-200 bg-white px-5 py-2.5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
          >
            Đóng
          </button>
          {onStartPractice && (
            <button
              type="button"
              onClick={onStartPractice}
              className="inline-flex items-center gap-2 rounded-2xl bg-sky-500 px-6 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-sky-600 active:scale-95 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{actionLabel}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
