import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MultipleChoiceQuestion } from '../questions/MultipleChoiceQuestion';
import { FillBlankQuestion } from '../questions/FillBlankQuestion';
import { OrderWordsQuestion } from '../questions/OrderWordsQuestion';
import { FeedbackCard } from '../FeedbackCard';
import * as speechService from '../../services/speech';
import type {
  MultipleChoiceQuestion as MultipleChoiceQuestionType,
  FillBlankQuestion as FillBlankQuestionType,
  OrderWordsQuestion as OrderWordsQuestionType,
} from '../../types/curriculum';
import type { FeedbackResult } from '../../engine/feedback';

vi.mock('../../services/speech', () => ({
  speakEnglish: vi.fn(),
  isSpeechSupported: vi.fn(() => true),
}));

const sampleMcQuestion: MultipleChoiceQuestionType = {
  id: 'g3-u1-q1',
  grade: 3,
  unitId: 'g3-u1',
  type: 'multiple-choice',
  promptVi: 'Buổi sáng khi gặp cô giáo, em chào bằng tiếng Anh như thế nào?',
  promptEn: 'Good ___!',
  visual: '🌅',
  audioText: 'Good morning',
  hint: '"Morning" nghĩa là buổi sáng.',
  explanation: '"Good morning" dùng để chào nhau vào buổi sáng.',
  memoryTip: 'Morning (sáng) -> Afternoon (chiều) -> Evening (tối)!',
  options: [
    { id: 'a', text: 'Good morning' },
    {
      id: 'b',
      text: 'Good afternoon',
      wrongReason: '"Good afternoon" dùng để chào vào buổi chiều.',
    },
    {
      id: 'c',
      text: 'Good night',
      wrongReason: '"Good night" dùng để chúc ngủ ngon.',
    },
  ],
  correctOptionId: 'a',
};

const sampleListenQuestion: MultipleChoiceQuestionType = {
  ...sampleMcQuestion,
  id: 'g3-u1-q2',
  type: 'listen-choose',
  promptVi: 'Nghe và chọn câu đúng nhé!',
  promptEn: 'How are you?',
  audioText: 'How are you?',
};

const sampleFillBlankQuestion: FillBlankQuestionType = {
  id: 'g3-u1-q3',
  grade: 3,
  unitId: 'g3-u1',
  type: 'fill-blank',
  promptVi: 'Điền từ đúng để giới thiệu tên của mình: "Tên tôi là Mai."',
  visual: '👧',
  audioText: 'My name is Mai',
  hint: 'Từ có nghĩa là "tên" trong tiếng Anh.',
  explanation: '"My name is + Tên" dùng để giới thiệu tên của bản thân.',
  memoryTip: 'Name = Tên.',
  sentenceParts: ['My ', ' is Mai.'],
  choices: [
    { id: 'a', text: 'name' },
    {
      id: 'b',
      text: 'school',
      wrongReason: '"school" nghĩa là trường học.',
    },
    {
      id: 'c',
      text: 'friend',
      wrongReason: '"friend" nghĩa là bạn bè.',
    },
  ],
  correctChoiceId: 'a',
};

const sampleOrderWordsQuestion: OrderWordsQuestionType = {
  id: 'g3-u1-q4',
  grade: 3,
  unitId: 'g3-u1',
  type: 'order-words',
  promptVi: 'Sắp xếp các từ sau thành câu hoàn chỉnh: "Rất vui được gặp bạn."',
  audioText: 'Nice to meet you.',
  hint: 'Bắt đầu bằng từ "Nice".',
  explanation: '"Nice to meet you." là mẫu câu lịch sự khi gặp gỡ.',
  memoryTip: 'Nice + to meet + you.',
  words: ['meet', 'Nice', 'you.', 'to'],
  correctSentence: 'Nice to meet you.',
  grammarPattern: 'Nice + to + V + you',
};

describe('Question UI Components', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('MultipleChoiceQuestion', () => {
    it('renders prompt, visual, audio controls, options and submits clicked option', () => {
      const onSubmit = vi.fn();
      render(
        <MultipleChoiceQuestion
          question={sampleMcQuestion}
          onSubmitAnswer={onSubmit}
          disabled={false}
          triedWrongValues={[]}
        />,
      );

      expect(screen.getByText(sampleMcQuestion.promptVi)).toBeInTheDocument();
      expect(screen.getByText('🌅')).toBeInTheDocument();
      expect(screen.getByText('Good ___!')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /^Nghe$/i }));
      expect(speechService.speakEnglish).toHaveBeenCalledWith('Good morning', 1.0);

      fireEvent.click(screen.getByRole('button', { name: /Nghe chậm/i }));
      expect(speechService.speakEnglish).toHaveBeenCalledWith('Good morning', 0.75);

      const optionSpeakBtn = screen.getByRole('button', {
        name: /Nghe lựa chọn B/i,
      });
      fireEvent.click(optionSpeakBtn);
      expect(speechService.speakEnglish).toHaveBeenCalledWith('Good afternoon');
      expect(onSubmit).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole('button', { name: /Good morning/i }));
      expect(onSubmit).toHaveBeenCalledWith('a');
    });

    it('disables options in triedWrongValues and all options when disabled', () => {
      const onSubmit = vi.fn();
      const { rerender } = render(
        <MultipleChoiceQuestion
          question={sampleMcQuestion}
          onSubmitAnswer={onSubmit}
          disabled={false}
          triedWrongValues={['b']}
        />,
      );

      const wrongBtn = screen.getByRole('button', { name: /Good afternoon/i });
      expect(wrongBtn).toBeDisabled();
      expect(screen.getByRole('button', { name: /Good morning/i })).not.toBeDisabled();

      rerender(
        <MultipleChoiceQuestion
          question={sampleMcQuestion}
          onSubmitAnswer={onSubmit}
          disabled={true}
          triedWrongValues={['b']}
          selectedCorrectValue="a"
        />,
      );

      expect(screen.getByRole('button', { name: /Good morning/i })).toBeDisabled();
      expect(screen.getByRole('button', { name: /Good night/i })).toBeDisabled();
    });

    it('hides promptEn for listen-choose until disabled is true', () => {
      const onSubmit = vi.fn();
      const { rerender } = render(
        <MultipleChoiceQuestion
          question={sampleListenQuestion}
          onSubmitAnswer={onSubmit}
          disabled={false}
          triedWrongValues={[]}
        />,
      );

      expect(screen.queryByText('How are you?')).not.toBeInTheDocument();

      rerender(
        <MultipleChoiceQuestion
          question={sampleListenQuestion}
          onSubmitAnswer={onSubmit}
          disabled={true}
          triedWrongValues={[]}
        />,
      );

      expect(screen.getByText('How are you?')).toBeInTheDocument();
    });
  });

  describe('FillBlankQuestion', () => {
    it('renders sentence parts, blank slot, choices and submits clicked choice', () => {
      const onSubmit = vi.fn();
      render(
        <FillBlankQuestion
          question={sampleFillBlankQuestion}
          onSubmitAnswer={onSubmit}
          disabled={false}
          triedWrongValues={['b']}
        />,
      );

      expect(screen.getByText(sampleFillBlankQuestion.promptVi)).toBeInTheDocument();
      expect(screen.getByText('___')).toBeInTheDocument();
      expect(screen.getByText(/My/)).toBeInTheDocument();
      expect(screen.getByText(/is Mai\./)).toBeInTheDocument();

      expect(screen.getByRole('button', { name: 'school' })).toBeDisabled();

      fireEvent.click(screen.getByRole('button', { name: 'name' }));
      expect(onSubmit).toHaveBeenCalledWith('a');
    });

    it('fills blank slot with selectedCorrectValue text when provided', () => {
      render(
        <FillBlankQuestion
          question={sampleFillBlankQuestion}
          onSubmitAnswer={vi.fn()}
          disabled={true}
          triedWrongValues={[]}
          selectedCorrectValue="a"
        />,
      );

      expect(screen.queryByText('___')).not.toBeInTheDocument();
      expect(screen.getAllByText('name').length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('OrderWordsQuestion', () => {
    it('builds sentence in tray, removes/clears tiles, and submits joined sentence', () => {
      const onSubmit = vi.fn();
      render(
        <OrderWordsQuestion
          question={sampleOrderWordsQuestion}
          onSubmitAnswer={onSubmit}
          disabled={false}
          triedWrongValues={[]}
        />,
      );

      expect(screen.getByText(sampleOrderWordsQuestion.promptVi)).toBeInTheDocument();

      const submitBtn = screen.getByRole('button', { name: /Kiểm tra/i });
      expect(submitBtn).toBeDisabled();

      fireEvent.click(screen.getByRole('button', { name: 'Nice' }));
      fireEvent.click(screen.getByRole('button', { name: 'to' }));
      fireEvent.click(screen.getByRole('button', { name: 'meet' }));
      fireEvent.click(screen.getByRole('button', { name: 'you.' }));

      expect(submitBtn).not.toBeDisabled();
      fireEvent.click(submitBtn);
      expect(onSubmit).toHaveBeenCalledWith('Nice to meet you.');

      // Remove a tile from tray and clear
      fireEvent.click(screen.getByRole('button', { name: 'you.' }));
      fireEvent.click(screen.getByRole('button', { name: /Xóa hết/i }));
      expect(submitBtn).toBeDisabled();
    });

    it('keeps word bank order stable across re-renders for the same question', () => {
      const onSubmit = vi.fn();
      const { container, rerender } = render(
        <OrderWordsQuestion
          question={sampleOrderWordsQuestion}
          onSubmitAnswer={onSubmit}
          disabled={false}
          triedWrongValues={[]}
        />,
      );

      const getBankTexts = () =>
        Array.from(container.querySelectorAll('[data-testid="word-bank"] button')).map(
          (el) => el.textContent,
        );

      const initialOrder = getBankTexts();
      expect(initialOrder).toHaveLength(4);

      rerender(
        <OrderWordsQuestion
          question={{ ...sampleOrderWordsQuestion }}
          onSubmitAnswer={onSubmit}
          disabled={false}
          triedWrongValues={['wrong sentence']}
        />,
      );

      expect(getBankTexts()).toEqual(initialOrder);
    });
  });

  describe('FeedbackCard', () => {
    it('renders hint state with Owl mascot and optional "Xem giải thích" button', () => {
      const onContinue = vi.fn();
      const onReveal = vi.fn();
      const hintResult: FeedbackResult = {
        isCorrect: false,
        status: 'hint',
        messageVi: 'Chưa đúng rồi, thử lại nhé!',
        hint: '"Morning" nghĩa là buổi sáng.',
      };

      const { rerender } = render(
        <FeedbackCard
          result={hintResult}
          onContinue={onContinue}
          onRevealExplanation={onReveal}
        />,
      );

      expect(screen.getByText(/🦉 Gợi ý của Cú Mèo/)).toBeInTheDocument();
      expect(screen.getByText('Chưa đúng rồi, thử lại nhé!')).toBeInTheDocument();
      expect(screen.getByText('"Morning" nghĩa là buổi sáng.')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Xem giải thích/i }));
      expect(onReveal).toHaveBeenCalledTimes(1);

      rerender(<FeedbackCard result={hintResult} onContinue={onContinue} />);
      expect(
        screen.queryByRole('button', { name: /Xem giải thích/i }),
      ).not.toBeInTheDocument();
    });

    it('renders explained state with wrongReason, grammarPattern, correctAnswerText, explanation, memoryTip and Tiếp tục button', () => {
      const onContinue = vi.fn();
      const explainedResult: FeedbackResult = {
        isCorrect: false,
        status: 'explained',
        messageVi: 'Hãy xem giải thích để nhớ lâu hơn nhé!',
        wrongReason: '"Good afternoon" dùng để chào vào buổi chiều.',
        grammarPattern: 'Good + buổi trong ngày',
        correctAnswerText: 'Good morning',
        explanation: '"Good morning" dùng để chào nhau vào buổi sáng.',
        memoryTip: 'Morning (sáng) -> Afternoon (chiều)!',
      };

      render(<FeedbackCard result={explainedResult} onContinue={onContinue} />);

      expect(
        screen.getByText('"Good afternoon" dùng để chào vào buổi chiều.'),
      ).toBeInTheDocument();
      expect(screen.getByText('Good + buổi trong ngày')).toBeInTheDocument();
      expect(screen.getByText('Good morning')).toBeInTheDocument();
      expect(
        screen.getByText('"Good morning" dùng để chào nhau vào buổi sáng.'),
      ).toBeInTheDocument();
      expect(screen.getByText(/💡 Mẹo nhớ/)).toBeInTheDocument();
      expect(
        screen.getByText('Morning (sáng) -> Afternoon (chiều)!'),
      ).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Tiếp tục/i }));
      expect(onContinue).toHaveBeenCalledTimes(1);
    });

    it('renders correct state with celebration, explanation, memoryTip and Tiếp tục button', () => {
      const onContinue = vi.fn();
      const correctResult: FeedbackResult = {
        isCorrect: true,
        status: 'correct',
        messageVi: 'Chính xác! Giỏi lắm!',
        explanation: '"Good morning" dùng để chào nhau vào buổi sáng.',
        memoryTip: 'Morning = buổi sáng.',
      };

      render(<FeedbackCard result={correctResult} onContinue={onContinue} />);

      expect(screen.getByText(/🎉 Tuyệt vời!/)).toBeInTheDocument();
      expect(screen.getByText('Chính xác! Giỏi lắm!')).toBeInTheDocument();
      expect(
        screen.getByText('"Good morning" dùng để chào nhau vào buổi sáng.'),
      ).toBeInTheDocument();
      expect(screen.getByText('Morning = buổi sáng.')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Tiếp tục/i }));
      expect(onContinue).toHaveBeenCalledTimes(1);
    });
  });
});
