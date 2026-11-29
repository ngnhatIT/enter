import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  UNITS,
  QUESTIONS,
  getUnitsByGrade,
  getQuestionsByUnit,
  getQuestionById,
} from '../index';
import { isSpeechSupported, speakEnglish } from '../../services/speech';
import type { GradeLevel } from '../../types/curriculum';

describe('Curriculum Data (Grades 1-5)', () => {
  const grades: GradeLevel[] = [1, 2, 3, 4, 5];

  it('has exactly 5 grades, 6 units per grade (30 units total), and 6 questions per unit (180 questions total)', () => {
    expect(UNITS).toHaveLength(30);
    expect(QUESTIONS).toHaveLength(180);

    for (const grade of grades) {
      const gradeUnits = getUnitsByGrade(grade);
      expect(gradeUnits).toHaveLength(6);

      for (const unit of gradeUnits) {
        const unitQuestions = getQuestionsByUnit(unit.id);
        expect(unitQuestions).toHaveLength(6);
        for (const q of unitQuestions) {
          expect(q.grade).toBe(grade);
          expect(q.unitId).toBe(unit.id);
        }
      }
    }
  });

  it('has unique unit IDs and unique question IDs', () => {
    const unitIds = UNITS.map((u) => u.id);
    expect(new Set(unitIds).size).toBe(UNITS.length);

    const questionIds = QUESTIONS.map((q) => q.id);
    expect(new Set(questionIds).size).toBe(QUESTIONS.length);
  });

  it('resolves questions by ID and returns undefined for unknown IDs', () => {
    const first = QUESTIONS[0];
    expect(getQuestionById(first.id)).toEqual(first);
    expect(getQuestionById('non-existent-question-id')).toBeUndefined();
  });

  it('ensures every unit has required non-empty metadata', () => {
    for (const unit of UNITS) {
      expect(unit.id.trim().length).toBeGreaterThan(0);
      expect(unit.titleVi.trim().length).toBeGreaterThan(0);
      expect(unit.titleEn.trim().length).toBeGreaterThan(0);
      expect(unit.descriptionVi.trim().length).toBeGreaterThan(0);
      expect(unit.icon.trim().length).toBeGreaterThan(0);
      expect(unit.color.trim().length).toBeGreaterThan(0);
    }
  });

  it('ensures every question has non-empty promptVi, audioText, hint, explanation, and memoryTip', () => {
    for (const q of QUESTIONS) {
      expect(q.promptVi.trim().length, `${q.id} promptVi`).toBeGreaterThan(0);
      expect(q.audioText.trim().length, `${q.id} audioText`).toBeGreaterThan(0);
      expect(q.hint.trim().length, `${q.id} hint`).toBeGreaterThan(0);
      expect(q.explanation.trim().length, `${q.id} explanation`).toBeGreaterThan(0);
      expect(q.memoryTip.trim().length, `${q.id} memoryTip`).toBeGreaterThan(0);
    }
  });

  it('ensures every wrong option in multiple-choice, listen-choose, and fill-blank has a non-empty wrongReason', () => {
    for (const q of QUESTIONS) {
      if (q.type === 'multiple-choice' || q.type === 'listen-choose') {
        expect(q.options.length, `${q.id} options length`).toBeGreaterThanOrEqual(2);
        const correctOption = q.options.find((opt) => opt.id === q.correctOptionId);
        expect(correctOption, `${q.id} correctOptionId`).toBeDefined();

        for (const opt of q.options) {
          expect(opt.text.trim().length, `${q.id} option ${opt.id} text`).toBeGreaterThan(0);
          if (opt.id !== q.correctOptionId) {
            expect(
              opt.wrongReason?.trim().length ?? 0,
              `${q.id} wrong option ${opt.id} wrongReason`,
            ).toBeGreaterThan(0);
          }
        }
      } else if (q.type === 'fill-blank') {
        expect(q.sentenceParts).toHaveLength(2);
        expect(q.choices.length, `${q.id} choices length`).toBeGreaterThanOrEqual(2);
        const correctChoice = q.choices.find((c) => c.id === q.correctChoiceId);
        expect(correctChoice, `${q.id} correctChoiceId`).toBeDefined();

        for (const choice of q.choices) {
          expect(choice.text.trim().length, `${q.id} choice ${choice.id} text`).toBeGreaterThan(0);
          if (choice.id !== q.correctChoiceId) {
            expect(
              choice.wrongReason?.trim().length ?? 0,
              `${q.id} wrong choice ${choice.id} wrongReason`,
            ).toBeGreaterThan(0);
          }
        }
      } else if (q.type === 'order-words') {
        expect(q.grammarPattern.trim().length, `${q.id} grammarPattern`).toBeGreaterThan(0);
        expect(q.correctSentence.trim().length, `${q.id} correctSentence`).toBeGreaterThan(0);
        const expectedWords = q.correctSentence.trim().split(/\s+/).slice().sort();
        const actualWords = q.words.slice().sort();
        expect(actualWords, `${q.id} words match correctSentence`).toEqual(expectedWords);
      }
    }
  });
});

describe('Web Speech Service', () => {
  const originalSpeechSynthesis = window.speechSynthesis;
  const originalUtterance = globalThis.SpeechSynthesisUtterance;

  afterEach(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      value: originalSpeechSynthesis,
      configurable: true,
      writable: true,
    });
    if (originalUtterance === undefined) {
      // @ts-expect-error cleanup test mock
      delete globalThis.SpeechSynthesisUtterance;
    } else {
      globalThis.SpeechSynthesisUtterance = originalUtterance;
    }
    vi.restoreAllMocks();
  });

  it('does not throw when window.speechSynthesis is undefined', () => {
    Object.defineProperty(window, 'speechSynthesis', {
      value: undefined,
      configurable: true,
      writable: true,
    });
    // Ensure `'speechSynthesis' in window` is false
    // @ts-expect-error delete for test
    delete window.speechSynthesis;

    expect(isSpeechSupported()).toBe(false);
    expect(() => speakEnglish('hello')).not.toThrow();
  });

  it('cancels ongoing speech and speaks with en-US and given rate when supported', () => {
    const cancel = vi.fn();
    const speak = vi.fn();
    Object.defineProperty(window, 'speechSynthesis', {
      value: { cancel, speak },
      configurable: true,
      writable: true,
    });

    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      constructor(text: string) {
        this.text = text;
      }
    }
    globalThis.SpeechSynthesisUtterance = MockUtterance as unknown as typeof SpeechSynthesisUtterance;

    expect(isSpeechSupported()).toBe(true);

    speakEnglish('   ');
    expect(cancel).not.toHaveBeenCalled();
    expect(speak).not.toHaveBeenCalled();

    speakEnglish('Hello world', 0.85);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenCalledTimes(1);
    const utterance = speak.mock.calls[0][0] as MockUtterance;
    expect(utterance.text).toBe('Hello world');
    expect(utterance.lang).toBe('en-US');
    expect(utterance.rate).toBe(0.85);
  });
});
