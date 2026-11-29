const MUTE_KEY = 'bhta.soundMuted';

type Cue = 'correct' | 'wrong' | 'win';

// Notes as [frequency Hz, start s, length s]; short, soft, major-key so a miss never feels harsh.
const CUES: Record<Cue, [number, number, number][]> = {
  correct: [[660, 0, 0.12], [880, 0.1, 0.18]],
  wrong: [[300, 0, 0.18]],
  win: [[523, 0, 0.14], [659, 0.14, 0.14], [784, 0.28, 0.14], [1047, 0.42, 0.3]],
};

let ctx: AudioContext | null = null;

export function isSoundMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSoundMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    /* storage blocked: mute lasts until reload */
  }
}

/** Plays a short reward tone. No-ops when muted or when Web Audio is unavailable (e.g. tests). */
export function playCue(cue: Cue): void {
  if (isSoundMuted() || typeof window === 'undefined') return;
  const Ctor = window.AudioContext;
  if (!Ctor) return;
  try {
    ctx ??= new Ctor();
    void ctx.resume();
    const t0 = ctx.currentTime;
    for (const [freq, start, len] of CUES[cue]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0 + start);
      gain.gain.exponentialRampToValueAtTime(0.18, t0 + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + start + len);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0 + start);
      osc.stop(t0 + start + len + 0.02);
    }
  } catch {
    /* audio blocked by the browser: stay silent */
  }
}
