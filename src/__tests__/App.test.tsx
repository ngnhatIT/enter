import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../App';
import { STORAGE_KEY, createDefaultProgress, saveProgress } from '../engine/storage';

vi.mock('../services/speech', () => ({
  speakEnglish: vi.fn(),
  isSpeechSupported: vi.fn(() => true),
}));

describe('App integration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders Grade 1–5 tabs and only offers IOE and comprehensive exam practice', () => {
    render(<App />);

    expect(screen.getByText('Bé Học Tiếng Anh')).toBeInTheDocument();
    for (let grade = 1; grade <= 5; grade += 1) {
      expect(screen.getByRole('tab', { name: `Lớp ${grade}` })).toBeInTheDocument();
    }

    expect(screen.queryByRole('button', { name: /Bài học/ })).not.toBeInTheDocument();
    expect(screen.getByText(/Luyện Đề Thi IOE Lớp 1/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Lớp 3' }));
    expect(screen.getByText(/Luyện Đề Thi IOE Lớp 3/)).toBeInTheDocument();
  });

  it('starts a 30-question IOE mock test from the home button and saves it on exit', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu thi thử/i }));
    expect(screen.getByText(/Câu 1 \/ 30/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Lưu & Thoát/i }));
    expect(screen.getByText(/Đang làm dở: Thi Thử IOE Tổng Hợp/)).toBeInTheDocument();
  });

  it('toggles feedback mode and navigates to MistakeReview', () => {
    render(<App />);

    // The feedback toggle lives inside the exercise screen, not on the home header.
    expect(screen.queryByRole('button', { name: /Tự suy nghĩ/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu thi thử/i }));
    expect(screen.getByRole('button', { name: /Tự suy nghĩ/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Giải thích ngay/i }));

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    expect(saved.feedbackMode).toBe('instant');

    fireEvent.click(screen.getByRole('button', { name: /Lưu & Thoát/i }));

    fireEvent.click(screen.getByRole('button', { name: /Câu hay sai/i }));
    expect(screen.getByText('Ôn tập lỗi sai')).toBeInTheDocument();
  });

  it('gates ParentDashboard behind math check and preserves progress on invalid JSON import', () => {
    const seededProgress = {
      ...createDefaultProgress(),
      stars: 5,
      streakDays: 2,
      unitProgress: {
        'g1-u1': {
          unitId: 'g1-u1',
          completed: true,
          starsEarned: 3,
          bestScore: 6,
          totalQuestions: 6,
          lastAttemptAt: '2026-11-29T10:00:00.000Z',
        },
      },
      mistakes: {
        'g1-u1-q1': {
          questionId: 'g1-u1-q1',
          wrongCount: 2,
          lastWrongAnswer: 'Ball',
          correctStreak: 0,
          lastAttemptAt: '2026-11-29T10:00:00.000Z',
        },
      },
    };
    saveProgress(seededProgress);

    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Góc phụ huynh/i }));

    // Locked state: math gate shown
    const mathPrompt = screen.getByText(/\d+\s*\+\s*\d+\s*=\s*\?/);
    const match = /(\d+)\s*\+\s*(\d+)\s*=\s*\?/.exec(mathPrompt.textContent || '');
    expect(match).not.toBeNull();
    const expectedSum = Number(match![1]) + Number(match![2]);

    const answerInput = screen.getByLabelText(/Đáp án phép tính/i);
    fireEvent.change(answerInput, { target: { value: String(expectedSum + 1) } });
    fireEvent.click(screen.getByRole('button', { name: /Mở khóa/i }));

    expect(screen.getByText(/chưa đúng/i)).toBeInTheDocument();
    expect(screen.queryByText(/Xuất tiến độ/i)).not.toBeInTheDocument();

    // Correct answer unlocks dashboard
    fireEvent.change(answerInput, { target: { value: String(expectedSum) } });
    fireEvent.click(screen.getByRole('button', { name: /Mở khóa/i }));

    expect(screen.getByText(/Xuất tiến độ/i)).toBeInTheDocument();
    expect(screen.getByText(/Câu cần ôn lại/)).toBeInTheDocument();
    expect(screen.getByText(/Ball/)).toBeInTheDocument();

    // Invalid JSON import shows error without wiping progress
    const jsonInput = screen.getByLabelText(/Dữ liệu JSON tiến độ/i);
    fireEvent.change(jsonInput, { target: { value: '{not valid json' } });
    fireEvent.click(screen.getByRole('button', { name: /Nhập tiến độ/i }));

    expect(screen.getByText(/không hợp lệ/i)).toBeInTheDocument();
    const afterInvalid = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    expect(afterInvalid.stars).toBe(5);
    expect(afterInvalid.unitProgress['g1-u1'].completed).toBe(true);
  });

  it('resolves stored option IDs to option text in ParentDashboard mistakes', () => {
    const seededProgress = {
      ...createDefaultProgress(),
      mistakes: {
        'g1-u1-q1': {
          questionId: 'g1-u1-q1',
          wrongCount: 1,
          lastWrongAnswer: 'b',
          correctStreak: 0,
          lastAttemptAt: '2026-11-29T10:00:00.000Z',
        },
      },
    };
    saveProgress(seededProgress);

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Góc phụ huynh/i }));

    const mathPrompt = screen.getByText(/\d+\s*\+\s*\d+\s*=\s*\?/);
    const match = /(\d+)\s*\+\s*(\d+)\s*=\s*\?/.exec(mathPrompt.textContent || '');
    expect(match).not.toBeNull();
    const expectedSum = Number(match![1]) + Number(match![2]);

    fireEvent.change(screen.getByLabelText(/Đáp án phép tính/i), {
      target: { value: String(expectedSum) },
    });
    fireEvent.click(screen.getByRole('button', { name: /Mở khóa/i }));

    expect(screen.getByText(/Đáp án bé đã chọn: Ball/)).toBeInTheDocument();
  });

  it('launches a 150-question comprehensive exam and supports saving & resuming', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Thi tổng hợp/i }));
    expect(screen.getByText(/Thi Tổng Hợp Lớp 1/i)).toBeInTheDocument();
    expect(screen.getByText(/15\.000|15,000|biến thể câu hỏi/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Thử thách 150 câu/i }));
    expect(screen.getByText(/Câu 1 \/ 150/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Lưu & Thoát/i }));
    expect(screen.getByText(/Đang làm dở: Thi Tổng Hợp Lớp 1 \(150 câu\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Làm tiếp ngay/i }));
    expect(screen.getByText(/Câu 1 \/ 150/i)).toBeInTheDocument();
  });

  it('asks before a new test replaces the saved, unfinished one', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu thi thử/i }));
    fireEvent.click(screen.getByRole('button', { name: /Lưu & Thoát/i }));

    fireEvent.click(screen.getByRole('button', { name: /Thi tổng hợp/i }));
    fireEvent.click(screen.getByRole('button', { name: /Đề nhanh 20 câu/i }));
    const ask = screen.getByRole('alertdialog');
    expect(screen.queryByText(/Câu 1 \/ 20/)).not.toBeInTheDocument();

    fireEvent.click(within(ask).getByRole('button', { name: 'Làm tiếp đề cũ' }));
    expect(screen.getByText(/Câu 1 \/ 30/)).toBeInTheDocument();
  });

});
