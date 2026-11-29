import { Turtle, Volume2 } from 'lucide-react';
import { speakEnglish } from '../../services/speech';

interface AudioControlsProps {
  audioText: string;
}

/**
 * Normal-speed and slow-speed English pronunciation buttons for question prompts.
 */
export function AudioControls({ audioText }: AudioControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => speakEnglish(audioText, 1.0)}
        className="chunky inline-flex min-h-[52px] items-center gap-2 rounded-2xl border-2 border-sky-300 bg-sky-500 px-5 py-2.5 text-base font-bold text-white shadow-sm transition hover:bg-sky-600 active:scale-95 cursor-pointer"
      >
        <Volume2 className="h-5 w-5" aria-hidden="true" />
        <span>Nghe</span>
      </button>

      <button
        type="button"
        onClick={() => speakEnglish(audioText, 0.75)}
        className="chunky inline-flex min-h-[52px] items-center gap-2 rounded-2xl border-2 border-sky-200 bg-sky-50 px-5 py-2.5 text-base font-bold text-sky-700 shadow-sm transition hover:bg-sky-100 active:scale-95 cursor-pointer"
      >
        <Turtle className="h-5 w-5" aria-hidden="true" />
        <span>Nghe chậm</span>
      </button>
    </div>
  );
}
