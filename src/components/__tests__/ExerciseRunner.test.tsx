import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ExerciseRunner } from '../ExerciseRunner';
import { MistakeReview } from '../MistakeReview';
import { SummaryModal } from '../SummaryModal';
import * as speechService from '../../services/speech';
import { getQuestionById } from '../../data/index';
import type {
  FillBlankQuestion,
  MistakeRecord,
  MultipleChoiceQuestion,
  Question,
} from '../../types/curriculum';

vi.mock('../../services/speech', () => ({
  speakEnglish: vi.fn(),
  isSpeechSupported: vi.fn(() => true),
}));

const sampleQuestions: Question[] = [
  {
    id: 'q1',
    grade: 3,
    unitId: 'g3-u1',
    type: 'multiple-choice',
    promptVi: 'Buổi sáng em chào như thế nào?',
    promptEn: 'Good ___!',
    visual: '🌅',
    audioText: 'Good morning',
    hint: '"Morning" nghĩa là buổi sáng.',
    explanation: '"Good morning" dùng để chào nhau vào buổi sáng.',
    memoryTip: 'Morning = buổi sáng!',
    options: [
      { id: 'a', text: 'Good morning' },
      {
        id: 'b',
        text: 'Good afternoon',
        wrongReason: '"Good afternoon" dùng vào buổi chiều.',
      },
      {
        id: 'c',
        text: 'Good night',
        wrongReason: '"Good night" dùng để chúc ngủ ngon.',
      },
    ],
    correctOptionId: 'a',
  } satisfies MultipleChoiceQuestion,
  {
    id: 'q2',
    grade: 3,
    unitId: 'g3-u1',
    type: 'fill-blank',
    promptVi: 'Điền từ thích hợp: "Tên tôi là Mai."',
    visual: '👧',
    audioText: 'My name is Mai',
    hint: 'Từ có nghĩa là "tên".',
    explanation: '"My name is" dùng để giới thiệu tên.',
    memoryTip: 'Name = Tên.',
    sentenceParts: ['My ', ' is Mai.'],
    choices: [
      { id: 'a', text: 'name' },
      { id: 'b', text: 'school', wrongReason: '"school" nghĩa là trường học.' },
    ],
    correctChoiceId: 'a',
  } satisfies FillBlankQuestion,
];

describe('ExerciseRunner', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('in hint-first mode, shows hint and replays audio on 1st wrong attempt, then reveals explanation on 2nd wrong attempt and records mistake once', () => {
    const onQuestionResult = vi.fn();
    const onComplete = vi.fn();

    render(
      <ExerciseRunner
        title="Chào hỏi"
        questions={sampleQuestions}
        feedbackMode="hint-first"
        onChangeFeedbackMode={vi.fn()}
        onQuestionResult={onQuestionResult}
        onComplete={onComplete}
        onExit={vi.fn()}
      />,
    );

    expect(screen.getByText('Chào hỏi')).toBeInTheDocument();
    expect(screen.getByText('Câu 1 / 2')).toBeInTheDocument();

    // 1st wrong attempt
    fireEvent.click(screen.getByRole('button', { name: /Good afternoon/ }));

    expect(screen.getByText(/Gợi ý của Cú Mèo/)).toBeInTheDocument();
    expect(
      screen.getByText('"Morning" nghĩa là buổi sáng.'),
    ).toBeInTheDocument();
    expect(speechService.speakEnglish).toHaveBeenCalledWith(
      'Good morning',
      0.85,
    );
    expect(onQuestionResult).not.toHaveBeenCalled();

    // Question stays interactive so another option can be clicked
    const correctBtn = screen.getByRole('button', { name: /Good morning/ });
    expect(correctBtn).not.toBeDisabled();

    // 2nd wrong attempt
    fireEvent.click(screen.getByRole('button', { name: /Good night/ }));

    expect(
      screen.getByText('Hãy xem giải thích để nhớ lâu hơn nhé!'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('"Good morning" dùng để chào nhau vào buổi sáng.'),
    ).toBeInTheDocument();
    expect(onQuestionResult).toHaveBeenCalledTimes(1);
    expect(onQuestionResult).toHaveBeenCalledWith('q1', false, 'c');

    // Options are now disabled
    expect(
      screen.getByRole('button', { name: /Good morning/ }),
    ).toBeDisabled();
  });

  it('in hint-first mode, clicking "Xem giải thích" after 1st wrong attempt reveals explanation and records mistake once', () => {
    const onQuestionResult = vi.fn();

    render(
      <ExerciseRunner
        title="Chào hỏi"
        questions={sampleQuestions}
        feedbackMode="hint-first"
        onChangeFeedbackMode={vi.fn()}
        onQuestionResult={onQuestionResult}
        onComplete={vi.fn()}
        onExit={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Good afternoon/ }));
    expect(onQuestionResult).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Xem giải thích' }));

    expect(
      screen.getByText('Hãy xem giải thích để nhớ lâu hơn nhé!'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('"Good morning" dùng để chào nhau vào buổi sáng.'),
    ).toBeInTheDocument();
    expect(onQuestionResult).toHaveBeenCalledTimes(1);
    expect(onQuestionResult).toHaveBeenCalledWith('q1', false, 'b');
  });

  it('in hint-first mode, answering correctly after a hint counts as correct without explanation', () => {
    const onQuestionResult = vi.fn();

    render(
      <ExerciseRunner
        title="Chào hỏi"
        questions={sampleQuestions}
        feedbackMode="hint-first"
        onChangeFeedbackMode={vi.fn()}
        onQuestionResult={onQuestionResult}
        onComplete={vi.fn()}
        onExit={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Good afternoon/ }));
    fireEvent.click(screen.getByRole('button', { name: /Good morning/ }));

    expect(screen.getByText('Chính xác! Giỏi lắm!')).toBeInTheDocument();
    expect(onQuestionResult).toHaveBeenCalledTimes(1);
    expect(onQuestionResult).toHaveBeenCalledWith('q1', true);
  });

  it('in instant mode, clicking a wrong option immediately reveals full explanation', () => {
    const onQuestionResult = vi.fn();

    render(
      <ExerciseRunner
        title="Chào hỏi"
        questions={sampleQuestions}
        feedbackMode="instant"
        onChangeFeedbackMode={vi.fn()}
        onQuestionResult={onQuestionResult}
        onComplete={vi.fn()}
        onExit={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Good afternoon/ }));

    expect(screen.queryByText(/Gợi ý của Cú Mèo/)).not.toBeInTheDocument();
    expect(
      screen.getByText('Hãy xem giải thích để nhớ lâu hơn nhé!'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('"Good morning" dùng để chào nhau vào buổi sáng.'),
    ).toBeInTheDocument();
    expect(onQuestionResult).toHaveBeenCalledTimes(1);
    expect(onQuestionResult).toHaveBeenCalledWith('q1', false, 'b');
  });

  it('completing all questions calls onComplete and renders SummaryModal with stars earned and missed explanations', () => {
    const onComplete = vi.fn();
    const onExit = vi.fn();

    render(
      <ExerciseRunner
        title="Chào hỏi"
        questions={sampleQuestions}
        feedbackMode="instant"
        onChangeFeedbackMode={vi.fn()}
        onComplete={onComplete}
        onExit={onExit}
      />,
    );

    // Question 1: answer correctly
    fireEvent.click(screen.getByRole('button', { name: /Good morning/ }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục/ }));

    // Question 2: answer wrong in instant mode
    expect(screen.getByText('Câu 2 / 2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'school' }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục/ }));

    expect(onComplete).toHaveBeenCalledWith({
      correctCount: 1,
      totalQuestions: 2,
      missedQuestionIds: ['q2'],
    });

    // SummaryModal is shown (1/2 = 50% -> 2 stars)
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/2 \/ 3 sao/)).toBeInTheDocument();
    expect(within(dialog).getByText(/1\/2/)).toBeInTheDocument();
    expect(
      within(dialog).getByText('"My name is" dùng để giới thiệu tên.'),
    ).toBeInTheDocument();

    // Retry resets to Question 1
    fireEvent.click(within(dialog).getByRole('button', { name: 'Làm lại' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Câu 1 / 2')).toBeInTheDocument();

    // Complete again and click Quay lại in SummaryModal
    fireEvent.click(screen.getByRole('button', { name: /Good morning/ }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục/ }));
    fireEvent.click(screen.getByRole('button', { name: 'name' }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục/ }));

    const dialogAfterRetry = screen.getByRole('dialog');
    expect(within(dialogAfterRetry).getByText(/3 \/ 3 sao/)).toBeInTheDocument();
    fireEvent.click(
      within(dialogAfterRetry).getByRole('button', { name: 'Quay lại' }),
    );
    expect(onExit).toHaveBeenCalledTimes(1);
  });
});

describe('SummaryModal', () => {
  it('awards 3 stars for >= 80%, 2 stars for >= 50%, 1 star for > 0%, and 0 stars for <= 0', () => {
    const { rerender } = render(
      <SummaryModal
        title="Bài 1"
        correctCount={4}
        totalQuestions={5}
        missedQuestions={[]}
        onRetry={vi.fn()}
        onExit={vi.fn()}
      />,
    );
    expect(screen.getByText(/3 \/ 3 sao/)).toBeInTheDocument();

    rerender(
      <SummaryModal
        title="Bài 1"
        correctCount={1}
        totalQuestions={2}
        missedQuestions={[]}
        onRetry={vi.fn()}
        onExit={vi.fn()}
      />,
    );
    expect(screen.getByText(/2 \/ 3 sao/)).toBeInTheDocument();

    rerender(
      <SummaryModal
        title="Bài 1"
        correctCount={2}
        totalQuestions={5}
        missedQuestions={[]}
        onRetry={vi.fn()}
        onExit={vi.fn()}
      />,
    );
    expect(screen.getByText(/1 \/ 3 sao/)).toBeInTheDocument();

    rerender(
      <SummaryModal
        title="Bài 1"
        correctCount={0}
        totalQuestions={5}
        missedQuestions={[]}
        onRetry={vi.fn()}
        onExit={vi.fn()}
      />,
    );
    expect(screen.getByText(/0 \/ 3 sao/)).toBeInTheDocument();
  });
});

describe('MistakeReview', () => {
  it('renders encouraging empty state when there are no mistakes', () => {
    const onBack = vi.fn();

    render(
      <MistakeReview
        mistakes={{}}
        feedbackMode="hint-first"
        onChangeFeedbackMode={vi.fn()}
        onReviewAnswer={vi.fn()}
        onBack={onBack}
      />,
    );

    expect(
      screen.getByText('Tuyệt vời! Bé chưa có câu nào cần ôn lại.'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Quay lại/ }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('lists mistakes with mastery progress and opens ExerciseRunner on review button click', () => {
    const q = getQuestionById('g1-u1-q1');
    expect(q).toBeDefined();

    const mistakes: Record<string, MistakeRecord> = {
      'g1-u1-q1': {
        questionId: 'g1-u1-q1',
        wrongCount: 2,
        lastWrongAnswer: 'b',
        correctStreak: 1,
        lastAttemptAt: '2026-11-29T10:00:00.000Z',
      },
    };

    const onReviewAnswer = vi.fn();

    render(
      <MistakeReview
        mistakes={mistakes}
        feedbackMode="instant"
        onChangeFeedbackMode={vi.fn()}
        onReviewAnswer={onReviewAnswer}
        onBack={vi.fn()}
      />,
    );

    expect(screen.getByText(q!.promptVi)).toBeInTheDocument();
    expect(screen.getByText(/Lớp 1/)).toBeInTheDocument();
    expect(screen.getByText(/2 lần/)).toBeInTheDocument();
    expect(screen.getByText(/1\/2/)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Ôn tập ngay (1 câu)' }),
    );

    expect(screen.getByText('Câu 1 / 1')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Apple/ }));
    expect(onReviewAnswer).toHaveBeenCalledWith('g1-u1-q1', true);
  });

describe('ExerciseRunner exit confirmation', () => {
  it('exits straight away before any answer, but asks once the child has started', () => {
    const onExit = vi.fn();
    const props = {
      title: 'Bài thử',
      questions: sampleQuestions,
      feedbackMode: 'hint-first' as const,
      onChangeFeedbackMode: vi.fn(),
      onComplete: vi.fn(),
      onExit,
    };
    const { unmount } = render(<ExerciseRunner {...props} />);
    fireEvent.click(screen.getByRole('button', { name: /Quay lại/ }));
    expect(onExit).toHaveBeenCalledTimes(1);
    unmount();

    render(<ExerciseRunner {...props} />);
    fireEvent.click(screen.getByRole('button', { name: /Good afternoon/ }));
    fireEvent.click(screen.getByRole('button', { name: /Quay lại/ }));
    const ask = screen.getByRole('alertdialog');
    fireEvent.click(within(ask).getByRole('button', { name: 'Học tiếp' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(onExit).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Quay lại/ }));
    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Thoát ra' }));
    expect(onExit).toHaveBeenCalledTimes(2);
  });
});

});
