/**
 * Checks whether the browser Web Speech API (speechSynthesis + SpeechSynthesisUtterance)
 * is available in the current environment.
 */
export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    window.speechSynthesis !== undefined &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

/**
 * Speaks an English phrase using Web Speech API (en-US).
 * Safely no-ops if speech synthesis is unavailable or if text is blank.
 */
export function speakEnglish(text: string, rate = 1.0): void {
  if (!isSpeechSupported() || text.trim().length === 0) {
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
}
