import { useMemo, useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import { speakEnglish } from '../../services/speech';
import type { MatchPairItem, MatchPairsQuestion as MatchPairsQuestionType } from '../../types/curriculum';
import { AudioControls } from './AudioControls';

export interface MatchPairsQuestionProps {
  question: MatchPairsQuestionType;
  onSubmitAnswer: (answer: string) => void;
  onPairMistake?: (wrongSummary: string) => void;
  disabled: boolean;
}

function deterministicShuffle<T>(items: readonly T[], seedText: string): T[] {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Interactive pair-matching question: tap a left card and its matching right card.
 * Shows immediate Vietnamese explanation when a mismatched pair is tapped.
 */
export function MatchPairsQuestion({
  question,
  onSubmitAnswer,
  onPairMistake,
  disabled,
}: MatchPairsQuestionProps) {
  const leftItems = useMemo(
    () => deterministicShuffle(question.pairs, `${question.id}-left`),
    [question.id, question.pairs],
  );
  const rightItems = useMemo(
    () => deterministicShuffle(question.pairs, `${question.id}-right`),
    [question.id, question.pairs],
  );

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mismatchMessage, setMismatchMessage] = useState<string | null>(null);

  const evaluatePair = (leftId: string, rightId: string) => {
    const leftPair = question.pairs.find((p) => p.id === leftId);
    const rightPair = question.pairs.find((p) => p.id === rightId);
    if (!leftPair || !rightPair) return;

    if (leftId === rightId) {
      const nextMatched = matchedIds.includes(leftId)
        ? matchedIds
        : [...matchedIds, leftId];
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setMismatchMessage(null);

      if (nextMatched.length === question.pairs.length) {
        onSubmitAnswer('ALL_MATCHED');
      }
    } else {
      const msg = `"${leftPair.left}" nghĩa là "${leftPair.right}", còn "${rightPair.right}" là "${rightPair.left}" nhé!`;
      setMismatchMessage(msg);
      setSelectedLeftId(null);
      setSelectedRightId(null);
      onPairMistake?.(`${leftPair.left} ≠ ${rightPair.right}`);
    }
  };

  const handleSelectLeft = (pair: MatchPairItem) => {
    if (disabled || matchedIds.includes(pair.id)) return;
    speakEnglish(pair.left);
    setMismatchMessage(null);
    if (selectedRightId) {
      evaluatePair(pair.id, selectedRightId);
    } else {
      setSelectedLeftId(pair.id === selectedLeftId ? null : pair.id);
    }
  };

  const handleSelectRight = (pair: MatchPairItem) => {
    if (disabled || matchedIds.includes(pair.id)) return;
    setMismatchMessage(null);
    if (selectedLeftId) {
      evaluatePair(selectedLeftId, pair.id);
    } else {
      setSelectedRightId(pair.id === selectedRightId ? null : pair.id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-3 py-1 text-xs font-extrabold text-purple-800">
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Nối cặp ({matchedIds.length}/{question.pairs.length})</span>
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-slate-800 sm:text-2xl">
            {question.promptVi}
          </h2>
        </div>
        <AudioControls audioText={question.audioText} />
      </div>

      {mismatchMessage && (
        <div
          role="status"
          className="rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-950 animate-gentle-shake"
        >
          🦉 Gợi ý nối từ: {mismatchMessage}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2.5">
          {leftItems.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isSelected = selectedLeftId === pair.id;
            return (
              <button
                key={pair.id}
                type="button"
                disabled={disabled || isMatched}
                onClick={() => handleSelectLeft(pair)}
                className={`flex w-full items-center justify-between gap-2 rounded-2xl border-2 px-3.5 py-3 text-left text-base font-bold shadow-sm transition active:scale-[0.98] disabled:cursor-default cursor-pointer sm:text-lg ${
                  isMatched
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                    : isSelected
                      ? 'border-sky-500 bg-sky-100 text-sky-950 ring-2 ring-sky-200'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50'
                }`}
              >
                <span className="flex items-center gap-2">
                  {pair.leftVisual && <span aria-hidden="true">{pair.leftVisual}</span>}
                  <span>{pair.left}</span>
                </span>
                {isMatched && <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {rightItems.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isSelected = selectedRightId === pair.id;
            return (
              <button
                key={pair.id}
                type="button"
                disabled={disabled || isMatched}
                onClick={() => handleSelectRight(pair)}
                className={`flex w-full items-center justify-between gap-2 rounded-2xl border-2 px-3.5 py-3 text-left text-base font-bold shadow-sm transition active:scale-[0.98] disabled:cursor-default cursor-pointer sm:text-lg ${
                  isMatched
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                    : isSelected
                      ? 'border-sky-500 bg-sky-100 text-sky-950 ring-2 ring-sky-200'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50'
                }`}
              >
                <span className="flex items-center gap-2">
                  {pair.rightVisual && <span aria-hidden="true">{pair.rightVisual}</span>}
                  <span>{pair.right}</span>
                </span>
                {isMatched && <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
