import type {
  ActiveExamSession,
  GradeLevel,
  MistakeRecord,
  UnitProgress,
  UserProgress,
} from '../types/curriculum';

export const STORAGE_KEY = 'vietnamese-kids-english-progress-v1';

const MS_PER_DAY = 86_400_000;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidUnitProgressEntry(value: unknown): value is UnitProgress {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.unitId === 'string' &&
    typeof value.completed === 'boolean' &&
    typeof value.starsEarned === 'number' &&
    Number.isFinite(value.starsEarned) &&
    value.starsEarned >= 0 &&
    typeof value.bestScore === 'number' &&
    Number.isFinite(value.bestScore) &&
    value.bestScore >= 0 &&
    typeof value.totalQuestions === 'number' &&
    Number.isFinite(value.totalQuestions) &&
    value.totalQuestions >= 0 &&
    typeof value.lastAttemptAt === 'string'
  );
}

function isValidMistakeEntry(value: unknown): value is MistakeRecord {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.questionId === 'string' &&
    typeof value.wrongCount === 'number' &&
    Number.isFinite(value.wrongCount) &&
    value.wrongCount >= 0 &&
    typeof value.lastWrongAnswer === 'string' &&
    typeof value.correctStreak === 'number' &&
    Number.isFinite(value.correctStreak) &&
    value.correctStreak >= 0 &&
    typeof value.lastAttemptAt === 'string'
  );
}

function isValidUserProgress(data: unknown): data is UserProgress {
  if (!isPlainObject(data)) return false;

  if (
    typeof data.stars !== 'number' ||
    !Number.isFinite(data.stars) ||
    data.stars < 0
  ) {
    return false;
  }

  if (
    typeof data.streakDays !== 'number' ||
    !Number.isFinite(data.streakDays) ||
    data.streakDays < 0
  ) {
    return false;
  }

  if (data.lastStudyDate !== null && typeof data.lastStudyDate !== 'string') {
    return false;
  }

  if (data.feedbackMode !== 'hint-first' && data.feedbackMode !== 'instant') {
    return false;
  }

  if (!isPlainObject(data.unitProgress) || !isPlainObject(data.mistakes)) {
    return false;
  }

  const unitEntriesValid = Object.values(data.unitProgress).every(
    isValidUnitProgressEntry,
  );
  const mistakeEntriesValid = Object.values(data.mistakes).every(
    isValidMistakeEntry,
  );

  if (data.activeExams !== undefined && !isPlainObject(data.activeExams)) {
    return false;
  }

  return unitEntriesValid && mistakeEntriesValid;
}

function getLocalDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateStringUtcMs(dateStr: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return Date.UTC(year, month - 1, day);
}

function computeNextStreakDays(
  currentStreak: number,
  lastStudyDate: string | null,
  today: string,
): number {
  if (!lastStudyDate) return 1;
  if (lastStudyDate === today) return Math.max(1, currentStreak);

  const lastMs = parseDateStringUtcMs(lastStudyDate);
  const todayMs = parseDateStringUtcMs(today);
  if (lastMs !== null && todayMs !== null && todayMs - lastMs === MS_PER_DAY) {
    return currentStreak + 1;
  }

  return 1;
}

/**
 * Calculates earned stars (0–3) from correct count and total questions.
 */
export function calculateStars(
  correctCount: number,
  totalQuestions: number,
): number {
  if (totalQuestions <= 0 || correctCount <= 0) return 0;
  const ratio = correctCount / totalQuestions;
  if (ratio >= 0.8) return 3;
  if (ratio >= 0.5) return 2;
  return 1;
}

/**
 * Creates a fresh default UserProgress object.
 */
export function createDefaultProgress(): UserProgress {
  return {
    stars: 0,
    streakDays: 0,
    lastStudyDate: null,
    feedbackMode: 'hint-first',
    unitProgress: {},
    mistakes: {},
  };
}

/**
 * Loads progress from localStorage, falling back to defaults if missing or corrupted.
 */
export function loadProgress(): UserProgress {
  try {
    if (typeof localStorage === 'undefined') {
      return createDefaultProgress();
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultProgress();
    }
    const parsed: unknown = JSON.parse(raw);
    return isValidUserProgress(parsed) ? parsed : createDefaultProgress();
  } catch {
    return createDefaultProgress();
  }
}

/**
 * Persists UserProgress to localStorage.
 */
export function saveProgress(progress: UserProgress): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

/**
 * Clears stored progress and returns a fresh default UserProgress.
 */
export function resetProgress(): UserProgress {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
  return createDefaultProgress();
}

/**
 * Serializes UserProgress into a formatted JSON string for export.
 */
export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(progress, null, 2);
}

/**
 * Parses and validates an exported UserProgress JSON string, persisting and returning it.
 * Throws an Error if the JSON is malformed or does not match the UserProgress shape.
 */
export function importProgressJson(json: string): UserProgress {
  const parsed: unknown = JSON.parse(json);
  if (!isValidUserProgress(parsed)) {
    throw new Error('Dữ liệu tiến trình học không hợp lệ.');
  }
  saveProgress(parsed);
  return parsed;
}

/**
 * Records unit completion, awards newly earned stars without double-counting,
 * and updates study streak and lastStudyDate.
 */
export function completeUnit(
  progress: UserProgress,
  unitId: string,
  correctCount: number,
  totalQuestions: number,
): UserProgress {
  const now = new Date();
  const today = getLocalDateString(now);
  const earnedThisRun = calculateStars(correctCount, totalQuestions);
  const prevUnit = progress.unitProgress[unitId];
  const prevStars = prevUnit?.starsEarned ?? 0;
  const bestStars = Math.max(prevStars, earnedThisRun);
  const newlyEarnedStars = Math.max(0, bestStars - prevStars);

  return {
    ...progress,
    stars: progress.stars + newlyEarnedStars,
    streakDays: computeNextStreakDays(
      progress.streakDays,
      progress.lastStudyDate,
      today,
    ),
    lastStudyDate: today,
    unitProgress: {
      ...progress.unitProgress,
      [unitId]: {
        unitId,
        completed: true,
        starsEarned: bestStars,
        bestScore: Math.max(prevUnit?.bestScore ?? 0, correctCount),
        totalQuestions,
        lastAttemptAt: now.toISOString(),
      },
    },
  };
}

/**
 * Saves or updates an in-progress resumable exam session for a grade.
 */
export function saveActiveExam(
  progress: UserProgress,
  exam: ActiveExamSession,
): UserProgress {
  return {
    ...progress,
    activeExams: {
      ...(progress.activeExams ?? {}),
      [exam.grade]: exam,
    },
  };
}

/**
 * Clears any saved in-progress exam session for a grade.
 */
export function clearActiveExam(
  progress: UserProgress,
  grade: GradeLevel,
): UserProgress {
  if (!progress.activeExams?.[grade]) {
    return progress;
  }
  const { [grade]: _removed, ...rest } = progress.activeExams;
  return {
    ...progress,
    activeExams: rest,
  };
}

/**
 * Records exam completion (awards stars, updates streak) and clears the active exam for that grade.
 */
export function completeExam(
  progress: UserProgress,
  grade: GradeLevel,
  correctCount: number,
  totalQuestions: number,
): UserProgress {
  const now = new Date();
  const today = getLocalDateString(now);
  const earnedStars = calculateStars(correctCount, totalQuestions);
  const cleared = clearActiveExam(progress, grade);

  return {
    ...cleared,
    stars: cleared.stars + earnedStars,
    streakDays: computeNextStreakDays(
      cleared.streakDays,
      cleared.lastStudyDate,
      today,
    ),
    lastStudyDate: today,
  };
}
