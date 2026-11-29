import { beforeEach, describe, expect, it } from 'vitest';
import {
  completeUnit,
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

  it('completeUnit updates unitProgress, adds newly earned stars only, and updates streak', () => {
    const initial = createDefaultProgress();
    const first = completeUnit(initial, 'g1-u1', 4, 5);

    expect(first.unitProgress['g1-u1']).toBeDefined();
    expect(first.unitProgress['g1-u1'].completed).toBe(true);
    expect(first.unitProgress['g1-u1'].bestScore).toBe(4);
    expect(first.unitProgress['g1-u1'].totalQuestions).toBe(5);
    expect(first.unitProgress['g1-u1'].starsEarned).toBeGreaterThan(0);
    expect(first.stars).toBe(first.unitProgress['g1-u1'].starsEarned);
    expect(first.streakDays).toBe(1);
    expect(first.lastStudyDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    // Replay same unit with lower score: stars should not decrease or double-count
    const lowerReplay = completeUnit(first, 'g1-u1', 2, 5);
    expect(lowerReplay.unitProgress['g1-u1'].bestScore).toBe(4);
    expect(lowerReplay.unitProgress['g1-u1'].starsEarned).toBe(
      first.unitProgress['g1-u1'].starsEarned,
    );
    expect(lowerReplay.stars).toBe(first.stars);

    // Replay same unit with higher score (5/5 -> 3 stars if previously 2 or same if already 3)
    const twoStars = completeUnit(createDefaultProgress(), 'g1-u2', 3, 5);
    expect(twoStars.unitProgress['g1-u2'].starsEarned).toBe(2);
    expect(twoStars.stars).toBe(2);

    const upgraded = completeUnit(twoStars, 'g1-u2', 5, 5);
    expect(upgraded.unitProgress['g1-u2'].starsEarned).toBe(3);
    expect(upgraded.stars).toBe(3);
  });

  it('completeUnit increments streak on consecutive days and resets after a gap', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${String(
      yesterday.getMonth() + 1,
    ).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

    const consecutiveBase = createDefaultProgress();
    consecutiveBase.streakDays = 4;
    consecutiveBase.lastStudyDate = yesterdayStr;

    const consecutiveResult = completeUnit(consecutiveBase, 'g1-u1', 5, 5);
    expect(consecutiveResult.streakDays).toBe(5);

    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 3);
    const oldStr = `${twoDaysAgo.getFullYear()}-${String(
      twoDaysAgo.getMonth() + 1,
    ).padStart(2, '0')}-${String(twoDaysAgo.getDate()).padStart(2, '0')}`;

    const gapBase = createDefaultProgress();
    gapBase.streakDays = 4;
    gapBase.lastStudyDate = oldStr;

    const gapResult = completeUnit(gapBase, 'g1-u1', 5, 5);
    expect(gapResult.streakDays).toBe(1);
  });
});
