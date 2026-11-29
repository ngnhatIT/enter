import { describe, expect, it } from 'vitest';
import {
  getMistakeQuestionIds,
  recordMasteryAttempt,
  recordMistake,
} from '../mistakes';
import type { MistakeRecord } from '../../types/curriculum';

describe('mistakes tracker', () => {
  it('records a new mistake with wrongCount 1 and correctStreak 0 without mutating input', () => {
    const initial: Record<string, MistakeRecord> = {};
    const updated = recordMistake(initial, 'q1', 'b');

    expect(initial).toEqual({});
    expect(updated['q1']).toBeDefined();
    expect(updated['q1'].questionId).toBe('q1');
    expect(updated['q1'].wrongCount).toBe(1);
    expect(updated['q1'].lastWrongAnswer).toBe('b');
    expect(updated['q1'].correctStreak).toBe(0);
    expect(typeof updated['q1'].lastAttemptAt).toBe('string');
  });

  it('increments wrongCount and resets correctStreak on subsequent mistakes', () => {
    const first = recordMistake({}, 'q1', 'b');
    const afterOneCorrect = recordMasteryAttempt(first, 'q1', true);
    expect(afterOneCorrect['q1'].correctStreak).toBe(1);

    const secondWrong = recordMistake(afterOneCorrect, 'q1', 'c');
    expect(secondWrong['q1'].wrongCount).toBe(2);
    expect(secondWrong['q1'].lastWrongAnswer).toBe('c');
    expect(secondWrong['q1'].correctStreak).toBe(0);
  });

  it('removes mistake after 2 consecutive correct answers in recordMasteryAttempt', () => {
    const mistakes = recordMistake({}, 'q1', 'b');

    const after1 = recordMasteryAttempt(mistakes, 'q1', true);
    expect(after1['q1']).toBeDefined();
    expect(after1['q1'].correctStreak).toBe(1);

    const after2 = recordMasteryAttempt(after1, 'q1', true);
    expect(after2['q1']).toBeUndefined();
    expect(Object.keys(after2)).toHaveLength(0);
  });

  it('resets correctStreak on wrong answer in recordMasteryAttempt', () => {
    const mistakes = recordMistake({}, 'q1', 'b');
    const after1 = recordMasteryAttempt(mistakes, 'q1', true);
    expect(after1['q1'].correctStreak).toBe(1);

    const afterWrong = recordMasteryAttempt(after1, 'q1', false);
    expect(afterWrong['q1']).toBeDefined();
    expect(afterWrong['q1'].correctStreak).toBe(0);
  });

  it('getMistakeQuestionIds returns all active mistake question IDs', () => {
    let mistakes = recordMistake({}, 'q1', 'b');
    mistakes = recordMistake(mistakes, 'q2', 'c');
    mistakes = recordMistake(mistakes, 'q2', 'd');

    const ids = getMistakeQuestionIds(mistakes);
    expect(ids).toHaveLength(2);
    expect(ids).toContain('q1');
    expect(ids).toContain('q2');
    expect(ids[0]).toBe('q2');
  });

  it('recordMasteryAttempt ignores unknown questionIds', () => {
    const initial = recordMistake({}, 'q1', 'b');
    const result = recordMasteryAttempt(initial, 'non-existent', true);

    expect(result).toEqual(initial);
    expect(result).not.toBe(initial);
  });
});
