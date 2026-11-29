import { describe, it, expect } from 'vitest';
import type { GradeLevel, Question, UserProgress } from '../types/curriculum';

describe('project setup', () => {
  it('supports GradeLevel 1 to 5', () => {
    const grades: GradeLevel[] = [1, 2, 3, 4, 5];
    expect(grades).toHaveLength(5);
  });

  it('supports discriminated Question union and UserProgress structure', () => {
    const sampleQuestion: Question = {
      id: 'g1-u1-q1',
      grade: 1,
      unitId: 'g1-phonics',
      type: 'multiple-choice',
      promptVi: 'Chọn từ bắt đầu bằng âm /æ/:',
      audioText: 'Apple',
      hint: 'Đây là một loại quả màu đỏ quen thuộc.',
      explanation: 'Apple bắt đầu bằng chữ A phát âm là /æ/.',
      memoryTip: 'A - Apple - Quả táo!',
      options: [
        { id: 'a', text: 'Apple', visual: '🍎' },
        { id: 'b', text: 'Ball', visual: '⚽', wrongReason: 'Ball bắt đầu bằng âm /b/, không phải /æ/.' },
      ],
      correctOptionId: 'a',
    };

    const progress: UserProgress = {
      stars: 0,
      streakDays: 0,
      lastStudyDate: null,
      feedbackMode: 'hint-first',
      unitProgress: {},
      mistakes: {},
    };

    expect(sampleQuestion.type).toBe('multiple-choice');
    expect(progress.feedbackMode).toBe('hint-first');
  });
});
