import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FindErrorQuestion } from '../../components/questions/FindErrorQuestion';
import { TypeWordQuestion } from '../../components/questions/TypeWordQuestion';
import type {
  FindErrorQuestion as FindErrorQuestionType,
  GradeLevel,
  IoeSkillCategory,
  TypeWordQuestion as TypeWordQuestionType,
} from '../../types/curriculum';
import { evaluateAttempt } from '../feedback';
import { generateIoePracticeQuestions } from '../generator';

describe('IOE generator and evaluation', () => {
  const grades: GradeLevel[] = [1, 2, 3, 4, 5];
  const categories: IoeSkillCategory[] = [
    'all',
    'type-word',
    'find-error',
    'odd-one-out',
    'true-false',
    'pronunciation',
    'reading',
    'order-words',
  ];

  it('generates requested IOE questions across all grades and categories', () => {
    for (const grade of grades) {
      for (const cat of categories) {
        const questions = generateIoePracticeQuestions(grade, cat, 5, 42);
        expect(questions.length).toBe(5);
        for (const q of questions) {
          expect(q.grade).toBe(grade);
          expect(q.promptVi.length).toBeGreaterThan(0);
          expect(q.explanation.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('evaluates type-word case-insensitively and trims whitespace', () => {
    const q: TypeWordQuestionType = {
      id: 'tw-1',
      grade: 3,
      unitId: 'g3-u1',
      type: 'type-word',
      promptVi: 'Gõ từ đúng:',
      maskedWord: 's _ h _ o l',
      correctWord: 'school',
      audioText: 'school',
      hint: '6 letters',
      explanation: 'school',
      memoryTip: 'school',
    };

    const ok = evaluateAttempt(q, '  ScHoOl ', 'hint-first', 1);
    expect(ok.isCorrect).toBe(true);
    expect(ok.status).toBe('correct');

    const bad = evaluateAttempt(q, 'skool', 'hint-first', 1);
    expect(bad.isCorrect).toBe(false);
    expect(bad.status).toBe('hint');
  });

  it('evaluates find-error questions with correction text', () => {
    const q: FindErrorQuestionType = {
      id: 'fe-1',
      grade: 3,
      unitId: 'g3-u1',
      type: 'find-error',
      promptVi: 'Tìm lỗi sai:',
      segments: [
        { text: 'This', optionId: 'a' },
        { text: ' ' },
        { text: 'are', optionId: 'b' },
        { text: ' ' },
        { text: 'my', optionId: 'c' },
        { text: ' ' },
        { text: 'cat', optionId: 'd' },
        { text: '.' },
      ],
      options: [
        { id: 'a', text: 'This', wrongReason: 'ok' },
        { id: 'b', text: 'are' },
        { id: 'c', text: 'my', wrongReason: 'ok' },
        { id: 'd', text: 'cat', wrongReason: 'ok' },
      ],
      correctOptionId: 'b',
      correction: 'are -> is',
      audioText: 'This are my cat.',
      hint: 'Check verb',
      explanation: 'are -> is',
      memoryTip: 'This is',
    };

    const ok = evaluateAttempt(q, 'b', 'instant', 1);
    expect(ok.isCorrect).toBe(true);
    expect(ok.correctAnswerText).toContain('are -> is');

    const bad = evaluateAttempt(q, 'a', 'instant', 1);
    expect(bad.isCorrect).toBe(false);
    expect(bad.status).toBe('explained');
  });

  it('renders TypeWordQuestion and submits typed answer', () => {
    const onSubmit = vi.fn();
    const q: TypeWordQuestionType = {
      id: 'tw-ui',
      grade: 2,
      unitId: 'g2-u1',
      type: 'type-word',
      promptVi: 'Gõ từ còn thiếu:',
      maskedWord: 'c _ t',
      meaningVi: 'con mèo',
      correctWord: 'cat',
      audioText: 'cat',
      hint: 'c-a-t',
      explanation: 'cat',
      memoryTip: 'cat',
    };

    render(
      <TypeWordQuestion
        question={q}
        onSubmitAnswer={onSubmit}
        disabled={false}
        triedWrongValues={[]}
      />,
    );

    const input = screen.getByLabelText('Nhập từ tiếng Anh');
    fireEvent.change(input, { target: { value: 'cat' } });
    fireEvent.click(screen.getByRole('button', { name: /Kiểm tra/i }));
    expect(onSubmit).toHaveBeenCalledWith('cat');
  });

  it('renders FindErrorQuestion and submits clicked error segment', () => {
    const onSubmit = vi.fn();
    const q: FindErrorQuestionType = {
      id: 'fe-ui',
      grade: 4,
      unitId: 'g4-u1',
      type: 'find-error',
      promptVi: 'Tìm lỗi sai:',
      segments: [
        { text: 'She', optionId: 'a' },
        { text: ' ' },
        { text: 'can', optionId: 'b' },
        { text: ' ' },
        { text: 'to sing', optionId: 'c' },
        { text: ' ' },
        { text: 'well', optionId: 'd' },
      ],
      options: [
        { id: 'a', text: 'She' },
        { id: 'b', text: 'can' },
        { id: 'c', text: 'to sing' },
        { id: 'd', text: 'well' },
      ],
      correctOptionId: 'c',
      correction: 'to sing -> sing',
      audioText: 'She can to sing well',
      hint: 'can + V',
      explanation: 'can sing',
      memoryTip: 'can + V',
    };

    render(
      <FindErrorQuestion
        question={q}
        onSubmitAnswer={onSubmit}
        disabled={false}
        triedWrongValues={[]}
      />,
    );

    const buttons = screen.getAllByRole('button', { name: /to sing/i });
    fireEvent.click(buttons[0]);
    expect(onSubmit).toHaveBeenCalledWith('c');
  });
});
