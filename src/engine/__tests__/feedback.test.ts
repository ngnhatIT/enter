import { describe, expect, it } from 'vitest';
import { evaluateAttempt } from '../feedback';
import type {
  FillBlankQuestion,
  MultipleChoiceQuestion,
  OrderWordsQuestion,
  TypeWordQuestion,
} from '../../types/curriculum';

const mcQuestion: MultipleChoiceQuestion = {
  id: 'g1-u1-q1',
  grade: 1,
  unitId: 'g1-u1',
  type: 'multiple-choice',
  promptVi: 'Quả táo tiếng Anh là gì?',
  audioText: 'Apple',
  options: [
    { id: 'a', text: 'Apple' },
    {
      id: 'b',
      text: 'Banana',
      wrongReason: 'Banana là quả chuối, không phải quả táo.',
    },
    {
      id: 'c',
      text: 'Orange',
      wrongReason: 'Orange là quả cam.',
    },
  ],
  correctOptionId: 'a',
  hint: 'Bắt đầu bằng chữ cái A.',
  explanation: 'Apple có nghĩa là quả táo.',
  memoryTip: 'Nhớ chữ A như hình quả táo tròn!',
};

const listenQuestion: MultipleChoiceQuestion = {
  id: 'g1-u1-q2',
  grade: 1,
  unitId: 'g1-u1',
  type: 'listen-choose',
  promptVi: 'Nghe và chọn từ đúng',
  audioText: 'Cat',
  options: [
    { id: 'a', text: 'Cat' },
    {
      id: 'b',
      text: 'Dog',
      wrongReason: 'Dog là con chó, còn từ vừa nghe là Cat.',
    },
  ],
  correctOptionId: 'a',
  hint: 'Con vật kêu meo meo.',
  explanation: 'Cat là con mèo.',
  memoryTip: 'C-A-T đọc là két, giống tiếng mèo kêu.',
};

const fillBlankQuestion: FillBlankQuestion = {
  id: 'g2-u1-q1',
  grade: 2,
  unitId: 'g2-u1',
  type: 'fill-blank',
  promptVi: 'Điền từ còn thiếu vào chỗ trống',
  audioText: 'She is happy',
  sentenceParts: ['She ', ' happy.'],
  choices: [
    { id: 'c1', text: 'is' },
    {
      id: 'c2',
      text: 'are',
      wrongReason: 'Chủ ngữ "She" là số ít nên không đi với "are".',
    },
    {
      id: 'c3',
      text: 'am',
      wrongReason: '"am" chỉ đi với chủ ngữ "I".',
    },
  ],
  correctChoiceId: 'c1',
  hint: '"She" là ngôi thứ 3 số ít.',
  explanation: 'He / She / It đi với động từ to be "is".',
  memoryTip: '1 người (He/She/It) -> is (ngắn gọn).',
};

const orderWordsQuestion: OrderWordsQuestion = {
  id: 'g3-u1-q1',
  grade: 3,
  unitId: 'g3-u1',
  type: 'order-words',
  promptVi: 'Sắp xếp các từ thành câu đúng',
  audioText: 'I like green apples',
  words: ['apples', 'I', 'green', 'like'],
  correctSentence: 'I like green apples',
  grammarPattern: 'S + like + adj + noun(s)',
  hint: 'Bắt đầu bằng chủ ngữ "I" rồi đến động từ.',
  explanation: 'Tính từ "green" đứng trước danh từ "apples".',
  memoryTip: 'Tiếng Anh: màu sắc trước, đồ vật sau (green apples).',
};

describe('evaluateAttempt', () => {
  describe('multiple-choice and listen-choose', () => {
    it('returns correct result when option matches correctOptionId', () => {
      const result = evaluateAttempt(mcQuestion, 'a', 'hint-first', 1);

      expect(result.isCorrect).toBe(true);
      expect(result.status).toBe('correct');
      expect(result.messageVi).toBeTruthy();
      expect(result.correctAnswerText).toBe('Apple');
      expect(result.explanation).toBe(mcQuestion.explanation);
      expect(result.memoryTip).toBe(mcQuestion.memoryTip);
    });

    it('in hint-first mode on attempt 1 wrong, returns status hint without revealing answer', () => {
      const result = evaluateAttempt(mcQuestion, 'b', 'hint-first', 1);

      expect(result.isCorrect).toBe(false);
      expect(result.status).toBe('hint');
      expect(result.hint).toBe(mcQuestion.hint);
      expect(result.correctAnswerText).toBeUndefined();
      expect(result.wrongReason).toBeUndefined();
      expect(result.explanation).toBeUndefined();
      expect(result.memoryTip).toBeUndefined();
    });

    it('in hint-first mode on attempt 2 wrong, returns status explained with wrongReason, explanation, memoryTip', () => {
      const result = evaluateAttempt(mcQuestion, 'b', 'hint-first', 2);

      expect(result.isCorrect).toBe(false);
      expect(result.status).toBe('explained');
      expect(result.wrongReason).toBe(
        'Banana là quả chuối, không phải quả táo.',
      );
      expect(result.explanation).toBe(mcQuestion.explanation);
      expect(result.memoryTip).toBe(mcQuestion.memoryTip);
      expect(result.correctAnswerText).toBe('Apple');
    });

    it('in hint-first mode with forceReveal=true on attempt 1 wrong, returns status explained', () => {
      const result = evaluateAttempt(listenQuestion, 'b', 'hint-first', 1, true);

      expect(result.isCorrect).toBe(false);
      expect(result.status).toBe('explained');
      expect(result.wrongReason).toBe(
        'Dog là con chó, còn từ vừa nghe là Cat.',
      );
      expect(result.explanation).toBe(listenQuestion.explanation);
      expect(result.memoryTip).toBe(listenQuestion.memoryTip);
      expect(result.correctAnswerText).toBe('Cat');
    });

    it('in instant mode on attempt 1 wrong, returns status explained immediately', () => {
      const result = evaluateAttempt(mcQuestion, 'c', 'instant', 1);

      expect(result.isCorrect).toBe(false);
      expect(result.status).toBe('explained');
      expect(result.wrongReason).toBe('Orange là quả cam.');
      expect(result.explanation).toBe(mcQuestion.explanation);
      expect(result.memoryTip).toBe(mcQuestion.memoryTip);
      expect(result.correctAnswerText).toBe('Apple');
    });
  });

  describe('fill-blank', () => {
    it('evaluates correct choice and wrong choice reasons', () => {
      const correct = evaluateAttempt(fillBlankQuestion, 'c1', 'hint-first', 1);
      expect(correct.isCorrect).toBe(true);
      expect(correct.status).toBe('correct');
      expect(correct.correctAnswerText).toBe('is');

      const wrong = evaluateAttempt(fillBlankQuestion, 'c2', 'instant', 1);
      expect(wrong.isCorrect).toBe(false);
      expect(wrong.status).toBe('explained');
      expect(wrong.wrongReason).toBe(
        'Chủ ngữ "She" là số ít nên không đi với "are".',
      );
      expect(wrong.correctAnswerText).toBe('is');
    });
  });

  describe('order-words', () => {
    it('normalizes extra leading, trailing, and inner whitespace', () => {
      const result = evaluateAttempt(
        orderWordsQuestion,
        '   I   like   green   apples  ',
        'hint-first',
        1,
      );

      expect(result.isCorrect).toBe(true);
      expect(result.status).toBe('correct');
      expect(result.correctAnswerText).toBe('I like green apples');
      expect(result.grammarPattern).toBe('S + like + adj + noun(s)');
    });

    it('returns hint on first wrong attempt in hint-first and explained with grammarPattern on second attempt', () => {
      const hintResult = evaluateAttempt(
        orderWordsQuestion,
        'I like apples green',
        'hint-first',
        1,
      );
      expect(hintResult.isCorrect).toBe(false);
      expect(hintResult.status).toBe('hint');
      expect(hintResult.hint).toBe(orderWordsQuestion.hint);
      expect(hintResult.correctAnswerText).toBeUndefined();

      const explainedResult = evaluateAttempt(
        orderWordsQuestion,
        'I like apples green',
        'hint-first',
        2,
      );
      expect(explainedResult.isCorrect).toBe(false);
      expect(explainedResult.status).toBe('explained');
      expect(explainedResult.correctAnswerText).toBe('I like green apples');
      expect(explainedResult.grammarPattern).toBe('S + like + adj + noun(s)');
      expect(explainedResult.explanation).toBe(orderWordsQuestion.explanation);
      expect(explainedResult.memoryTip).toBe(orderWordsQuestion.memoryTip);
    });
  });

  describe('type-word with a masked word', () => {
    const q: TypeWordQuestion = {
      id: 'ioe-tw-1',
      grade: 3,
      unitId: 'g3-u1',
      type: 'type-word',
      promptVi: 'Điền chữ cái còn thiếu',
      audioText: 'seventeen',
      hint: '',
      explanation: '',
      memoryTip: '',
      maskedWord: 's e v _ n t e _ n',
      correctWord: 'seventeen',
    };

    it('accepts just the missing letters, the whole word, and rejects wrong letters', () => {
      expect(evaluateAttempt(q, 'ee', 'instant', 1).isCorrect).toBe(true);
      expect(evaluateAttempt(q, 'e e', 'instant', 1).isCorrect).toBe(true);
      expect(evaluateAttempt(q, 'Seventeen', 'instant', 1).isCorrect).toBe(true);
      expect(evaluateAttempt(q, 'e', 'instant', 1).isCorrect).toBe(false);
      expect(evaluateAttempt(q, 'ae', 'instant', 1).isCorrect).toBe(false);
    });
  });

});
