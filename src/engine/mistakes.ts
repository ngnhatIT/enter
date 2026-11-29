import type { MistakeRecord, Question } from '../types/curriculum';

const MASTERY_STREAK_REQUIRED = 2;

/**
 * Records a wrong answer for a question, resetting its mastery streak to 0.
 * Optionally stores a question snapshot for procedurally generated questions.
 */
export function recordMistake(
  mistakes: Record<string, MistakeRecord>,
  questionId: string,
  wrongAnswer: string,
  questionSnapshot?: Question,
): Record<string, MistakeRecord> {
  const existing = mistakes[questionId];
  const now = new Date().toISOString();

  return {
    ...mistakes,
    [questionId]: {
      questionId,
      wrongCount: (existing?.wrongCount ?? 0) + 1,
      lastWrongAnswer: wrongAnswer,
      correctStreak: 0,
      lastAttemptAt: now,
      questionSnapshot: questionSnapshot ?? existing?.questionSnapshot,
    },
  };
}

/**
 * Updates mastery progress for a previously missed question.
 * Removes the mistake once the learner reaches 2 consecutive correct answers.
 */
export function recordMasteryAttempt(
  mistakes: Record<string, MistakeRecord>,
  questionId: string,
  isCorrect: boolean,
): Record<string, MistakeRecord> {
  const existing = mistakes[questionId];
  if (!existing) {
    return { ...mistakes };
  }

  const now = new Date().toISOString();

  if (isCorrect) {
    const nextStreak = existing.correctStreak + 1;
    if (nextStreak >= MASTERY_STREAK_REQUIRED) {
      const { [questionId]: _removed, ...rest } = mistakes;
      return rest;
    }

    return {
      ...mistakes,
      [questionId]: {
        ...existing,
        correctStreak: nextStreak,
        lastAttemptAt: now,
      },
    };
  }

  return {
    ...mistakes,
    [questionId]: {
      ...existing,
      correctStreak: 0,
      lastAttemptAt: now,
    },
  };
}

/**
 * Returns active mistake question IDs ordered by wrongCount descending,
 * then most recently attempted.
 */
export function getMistakeQuestionIds(
  mistakes: Record<string, MistakeRecord>,
): string[] {
  return Object.values(mistakes)
    .sort((a, b) => {
      if (b.wrongCount !== a.wrongCount) {
        return b.wrongCount - a.wrongCount;
      }
      return b.lastAttemptAt.localeCompare(a.lastAttemptAt);
    })
    .map((record) => record.questionId);
}
