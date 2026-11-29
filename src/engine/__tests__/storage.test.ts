import { beforeEach, describe, expect, it } from 'vitest';
import {
  completeExam,
  createDefaultProgress,
  exportProgressJson,
  importProgressJson,
  loadProgress,
  resetProgress,
  saveProgress,
} from '../storage';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns default progress when localStorage is empty', () => {
    const progress = loadProgress();
    expect(progress).toEqual(createDefaultProgress());
    expect(progress.stars).toBe(0);
    expect(progress.streakDays).toBe(0);
    expect(progress.lastStudyDate).toBeNull();
    expect(progress.feedbackMode).toBe('hint-first');
    expect(progress.unitProgress).toEqual({});
    expect(progress.mistakes).toEqual({});
  });

  it('saves and loads progress from localStorage', () => {
    const progress = createDefaultProgress();
    progress.stars = 12;
    progress.feedbackMode = 'instant';

    saveProgress(progress);
    const loaded = loadProgress();

    expect(loaded).toEqual(progress);
  });

  it('recovers safely from corrupted JSON or invalid shape in localStorage', () => {
    localStorage.setItem('vietnamese-kids-english-progress-v1', '{not valid json');
    expect(loadProgress()).toEqual(createDefaultProgress());

    localStorage.setItem(
      'vietnamese-kids-english-progress-v1',
      JSON.stringify({ stars: 'many', feedbackMode: 'unknown' }),
    );
    expect(loadProgress()).toEqual(createDefaultProgress());
  });

  it('exports and imports valid progress JSON', () => {
    const progress = createDefaultProgress();
    progress.stars = 5;
    progress.streakDays = 3;
    progress.feedbackMode = 'instant';

    const json = exportProgressJson(progress);
    const imported = importProgressJson(json);

    expect(imported).toEqual(progress);
  });

  it('throws an Error on invalid JSON or invalid UserProgress shape in importProgressJson', () => {
    expect(() => importProgressJson('{bad json')).toThrow();
    expect(() =>
      importProgressJson(
        JSON.stringify({
          stars: 'not-a-number',
          unitProgress: {},
          mistakes: {},
          feedbackMode: 'hint-first',
        }),
      ),
    ).toThrow();
    expect(() =>
      importProgressJson(
        JSON.stringify({
          stars: 10,
          streakDays: 1,
          lastStudyDate: null,
          feedbackMode: 'invalid-mode',
          unitProgress: {},
          mistakes: {},
        }),
      ),
    ).toThrow();
    expect(() =>
      importProgressJson(
        JSON.stringify({
          stars: 0,
          streakDays: 0,
          lastStudyDate: null,
          feedbackMode: 'hint-first',
          unitProgress: {
            'g1-u1': {
              unitId: 'g1-u1',
              completed: true,
              starsEarned: -1,
              bestScore: 5,
              totalQuestions: 6,
              lastAttemptAt: '2026-11-29T10:00:00.000Z',
            },
          },
          mistakes: {},
        }),
      ),
    ).toThrow();
    expect(() =>
      importProgressJson(
        JSON.stringify({
          stars: 0,
          streakDays: 0,
          lastStudyDate: null,
          feedbackMode: 'hint-first',
          unitProgress: {},
          mistakes: {
            'g1-u1-q1': {
              questionId: 'g1-u1-q1',
              wrongCount: -2,
              lastWrongAnswer: 'b',
              correctStreak: -1,
              lastAttemptAt: '2026-11-29T10:00:00.000Z',
            },
          },
        }),
      ),
    ).toThrow();
  });

  it('resets progress in localStorage and returns default progress', () => {
    const progress = createDefaultProgress();
    progress.stars = 20;
    saveProgress(progress);

    const reset = resetProgress();
    expect(reset).toEqual(createDefaultProgress());
    expect(loadProgress()).toEqual(createDefaultProgress());
  });

  it('completeExam awards stars and starts a streak', () => {
    const first = completeExam(createDefaultProgress(), 1, 5, 5);
    expect(first.stars).toBe(3);
    expect(first.streakDays).toBe(1);
    expect(first.lastStudyDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('completeExam increments streak on consecutive days and resets after a gap', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${String(
      yesterday.getMonth() + 1,
    ).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

    const consecutiveBase = createDefaultProgress();
    consecutiveBase.streakDays = 4;
    consecutiveBase.lastStudyDate = yesterdayStr;

    const consecutiveResult = completeExam(consecutiveBase, 1, 5, 5);
    expect(consecutiveResult.streakDays).toBe(5);

    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 3);
    const oldStr = `${twoDaysAgo.getFullYear()}-${String(
      twoDaysAgo.getMonth() + 1,
    ).padStart(2, '0')}-${String(twoDaysAgo.getDate()).padStart(2, '0')}`;

    const gapBase = createDefaultProgress();
    gapBase.streakDays = 4;
    gapBase.lastStudyDate = oldStr;

    const gapResult = completeExam(gapBase, 1, 5, 5);
    expect(gapResult.streakDays).toBe(1);
  });
});
