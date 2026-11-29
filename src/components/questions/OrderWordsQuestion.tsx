import { useEffect, useMemo, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import type { OrderWordsQuestion as OrderWordsQuestionType } from '../../types/curriculum';
import { AudioControls } from './AudioControls';

export interface OrderWordsQuestionProps {
  question: OrderWordsQuestionType;
  onSubmitAnswer: (answer: string) => void;
  disabled: boolean;
  triedWrongValues: string[];
  selectedCorrectValue?: string;
}

interface WordTile {
  index: number;
  word: string;
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function shuffleWordsDeterministically(
  words: string[],
  seedKey: string,
): WordTile[] {
  const tiles: WordTile[] = words.map((word, index) => ({ index, word }));
  let state = hashSeed(seedKey) || 1;

  for (let i = tiles.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const temp = tiles[i];
    tiles[i] = tiles[j];
    tiles[j] = temp;
  }

  return tiles;
}

/**
 * Renders a word-ordering exercise with a deterministic word bank,
 * interactive sentence tray, clear button, and submit check.
 */
export function OrderWordsQuestion({
  question,
  onSubmitAnswer,
  disabled,
  triedWrongValues,
  selectedCorrectValue,
}: OrderWordsQuestionProps) {
  const shuffledTiles = useMemo(
    () => shuffleWordsDeterministically(question.words, question.id),
    [question.id, question.words],
  );

  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  useEffect(() => {
    setSelectedIndices([]);
  }, [question.id]);

  const selectedSet = useMemo(
    () => new Set(selectedIndices),
    [selectedIndices],
  );

  const selectedTiles = useMemo(
    () =>
      selectedIndices
        .map((idx) => shuffledTiles.find((tile) => tile.index === idx))
        .filter((tile): tile is WordTile => tile !== undefined),
    [selectedIndices, shuffledTiles],
  );

  const assembledSentence = selectedTiles.map((tile) => tile.word).join(' ');
  const alreadyTriedWrong =
    assembledSentence.length > 0 &&
    triedWrongValues.includes(assembledSentence);

  const handleAddTile = (tileIndex: number) => {
    if (disabled || selectedSet.has(tileIndex)) return;
    setSelectedIndices((prev) => [...prev, tileIndex]);
  };

  const handleRemoveTile = (tileIndex: number) => {
    if (disabled) return;
    setSelectedIndices((prev) => prev.filter((id) => id !== tileIndex));
  };

  const handleClear = () => {
    if (disabled) return;
    setSelectedIndices([]);
  };

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <p className="text-xl font-bold leading-snug text-slate-800 sm:text-2xl">
          {question.promptVi}
        </p>
        {question.visual && (
          <div className="text-4xl" aria-hidden="true">
            {question.visual}
          </div>
        )}
        <AudioControls audioText={question.audioText} />
      </div>

      {/* Sentence tray */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-slate-500">
            Câu của em:
          </span>
          <button
            type="button"
            disabled={disabled || selectedIndices.length === 0}
            onClick={handleClear}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3 text-base font-bold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Xóa hết</span>
          </button>
        </div>

        <div
          data-testid="sentence-tray"
          className={`flex min-h-18 flex-wrap items-center gap-2.5 rounded-2xl border-2 p-4 transition ${
            selectedCorrectValue
              ? 'border-emerald-400 bg-emerald-50/70'
              : 'border-dashed border-sky-300 bg-sky-50/50'
          }`}
        >
          {selectedTiles.length > 0 ? (
            selectedTiles.map((tile) => (
              <button
                key={tile.index}
                type="button"
                disabled={disabled}
                onClick={() => handleRemoveTile(tile.index)}
                className="chunky min-h-[52px] rounded-xl border-2 border-sky-400 bg-white px-4 py-2 text-xl font-bold text-sky-900 hover:border-rose-300 hover:bg-rose-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {tile.word}
              </button>
            ))
          ) : selectedCorrectValue ? (
            <span className="text-lg font-bold text-emerald-800">
              {selectedCorrectValue}
            </span>
          ) : (
            <span className="text-base font-semibold text-slate-400">
              Chạm vào các từ bên dưới để xếp thành câu nhé...
            </span>
          )}
        </div>
      </div>

      {/* Word bank & submit (hidden once answered/explained to keep feedback above the fold) */}
      {!disabled && (
        <>
          <div
            data-testid="word-bank"
            className="flex flex-wrap items-center gap-2 rounded-2xl bg-slate-50 p-3.5"
          >
            {shuffledTiles.map((tile) => {
              const isPlaced = selectedSet.has(tile.index);
              if (isPlaced) {
                return (
                  <span
                    key={tile.index}
                    aria-hidden="true"
                    className="inline-block min-h-[52px] min-w-14 rounded-xl border-2 border-dashed border-slate-200 bg-slate-100 px-4 py-2 text-xl font-bold text-transparent select-none"
                  >
                    {tile.word}
                  </span>
                );
              }

              return (
                <button
                  key={tile.index}
                  type="button"
                  onClick={() => handleAddTile(tile.index)}
                  className="chunky min-h-[52px] rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-xl font-bold text-slate-800 hover:border-sky-400 hover:bg-sky-50 cursor-pointer"
                >
                  {tile.word}
                </button>
              );
            })}
          </div>

          {alreadyTriedWrong && (
            <p className="text-sm font-semibold text-amber-700">
              Em đã thử cách xếp này rồi, hãy đổi vị trí các từ nhé!
            </p>
          )}

          {selectedTiles.length > 0 && selectedTiles.length < shuffledTiles.length && (
            <p className="text-sm font-semibold text-slate-500">
              Hãy chọn đủ {shuffledTiles.length} thẻ từ trước khi kiểm tra ({selectedTiles.length}/{shuffledTiles.length}).
            </p>
          )}

          <div>
            <button
              type="button"
              disabled={
                selectedTiles.length < shuffledTiles.length || alreadyTriedWrong
              }
              onClick={() => onSubmitAnswer(assembledSentence)}
              className="chunky inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-7 text-lg font-extrabold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-300 cursor-pointer sm:w-auto"
            >
              <Check className="h-5 w-5" aria-hidden="true" />
              <span>Kiểm tra</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
