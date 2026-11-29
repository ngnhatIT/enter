import { describe, it, expect } from 'vitest';
import {
  estimateGradeQuestionPoolSize,
  generateExamQuestions,
} from '../generator';
import type { GradeLevel } from '../../types/curriculum';

describe('procedural question generator', () => {
  it('provides at least 15,000 unique question variations for every grade 1-5', () => {
    const grades: GradeLevel[] = [1, 2, 3, 4, 5];
    for (const grade of grades) {
      expect(estimateGradeQuestionPoolSize(grade)).toBeGreaterThanOrEqual(15000);
    }
  });

  it('generates 150 unique valid questions per grade with full pedagogical fields', () => {
    const grades: GradeLevel[] = [1, 2, 3, 4, 5];
    for (const grade of grades) {
      const questions = generateExamQuestions(grade, 150, 1000 + grade);
      expect(questions).toHaveLength(150);

      const uniqueIds = new Set(questions.map((q) => q.id));
      expect(uniqueIds.size).toBe(150);

      for (const q of questions) {
        expect(q.grade).toBe(grade);
        expect(q.promptVi.trim().length).toBeGreaterThan(0);
        expect(q.audioText.trim().length).toBeGreaterThan(0);
        expect(q.hint.trim().length).toBeGreaterThan(0);
        expect(q.explanation.trim().length).toBeGreaterThan(0);
        expect(q.memoryTip.trim().length).toBeGreaterThan(0);

        if (q.type === 'multiple-choice' || q.type === 'listen-choose') {
          const wrongs = q.options.filter((o) => o.id !== q.correctOptionId);
          expect(wrongs.length).toBeGreaterThan(0);
          for (const w of wrongs) {
            expect(w.wrongReason?.trim().length).toBeGreaterThan(0);
          }
        } else if (q.type === 'fill-blank') {
          const wrongs = q.choices.filter((c) => c.id !== q.correctChoiceId);
          expect(wrongs.length).toBeGreaterThan(0);
          for (const w of wrongs) {
            expect(w.wrongReason?.trim().length).toBeGreaterThan(0);
          }
        } else if (q.type === 'order-words') {
          expect(q.words.length).toBeGreaterThan(1);
          expect(q.correctSentence.trim().length).toBeGreaterThan(0);
        } else if (q.type === 'match-pairs') {
          expect(q.pairs.length).toBeGreaterThanOrEqual(4);
        }
      }

      const typesPresent = new Set(questions.map((q) => q.type));
      expect(typesPresent.has('multiple-choice')).toBe(true);
      expect(typesPresent.has('listen-choose')).toBe(true);
      expect(typesPresent.has('fill-blank')).toBe(true);
      expect(typesPresent.has('order-words')).toBe(true);
      expect(typesPresent.has('match-pairs')).toBe(true);
    }
  });
});
