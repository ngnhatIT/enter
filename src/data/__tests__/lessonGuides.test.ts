import { describe, it, expect } from 'vitest';
import { UNITS } from '../index';
import { getLessonGuideByUnit, LESSON_GUIDES } from '../lessonGuides';
import { generateUnitPracticeQuestions } from '../../engine/generator';

describe('Lesson Guides & Unit Practice Generation', () => {
  it('provides a complete lesson guide for every one of the 30 units', () => {
    expect(LESSON_GUIDES).toHaveLength(30);

    for (const unit of UNITS) {
      const guide = getLessonGuideByUnit(unit.id);
      expect(guide, `Missing guide for ${unit.id}`).toBeDefined();
      expect(guide!.objectivesVi.length).toBeGreaterThanOrEqual(2);
      expect(guide!.vocab.length).toBeGreaterThanOrEqual(6);
      expect(guide!.grammar.length).toBeGreaterThanOrEqual(1);
      expect(guide!.proTips.length).toBeGreaterThanOrEqual(1);

      for (const v of guide!.vocab) {
        expect(v.word.trim().length).toBeGreaterThan(0);
        expect(v.phonetic.trim().length).toBeGreaterThan(0);
        expect(v.meaningVi.trim().length).toBeGreaterThan(0);
        expect(v.exampleEn.trim().length).toBeGreaterThan(0);
        expect(v.exampleVi.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('generates 20 topic-aligned practice questions with varied types for every unit', () => {
    for (const unit of UNITS) {
      const questions = generateUnitPracticeQuestions(unit, 20, 42);
      expect(questions).toHaveLength(20);
      const types = new Set(questions.map((q) => q.type));
      expect(types.size).toBeGreaterThanOrEqual(4);
      for (const q of questions) {
        expect(q.unitId).toBe(unit.id);
        expect(q.grade).toBe(unit.grade);
      }
    }
  });
});
