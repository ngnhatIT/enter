import { useEffect, useState } from 'react';
import {
  generateExamQuestions,
  generateIoePracticeQuestions,
  generateUnitPracticeQuestions,
} from './engine/generator';
import { recordMasteryAttempt, recordMistake } from './engine/mistakes';
import {
  clearActiveExam,
  completeExam,
  completeUnit,
  loadProgress,
  saveActiveExam,
  saveProgress,
} from './engine/storage';
import type {
  ActiveExamSession,
  ExamMode,
  FeedbackMode,
  GradeLevel,
  IoeSkillCategory,
  Question,
  Unit,
  UserProgress,
} from './types/curriculum';
import { ExerciseRunner } from './components/ExerciseRunner';
import { GradeSelector } from './components/GradeSelector';
import { Header } from './components/Header';
import { LessonStudyModal } from './components/LessonStudyModal';
import { MistakeReview } from './components/MistakeReview';
import { ParentDashboard } from './components/ParentDashboard';

const GRADE_KEY = 'bhta.selectedGrade';

type AppView = 'home' | 'exercise' | 'exam' | 'mistakes' | 'parent';

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(() => {
    try {
      const saved = Number(localStorage.getItem(GRADE_KEY));
      return saved >= 1 && saved <= 5 ? (saved as GradeLevel) : 1;
    } catch {
      return 1;
    }
  });
  const [activeView, setActiveView] = useState<AppView>('home');
  const [activeUnit, setActiveUnit] = useState<Unit | null>(null);
  const [studyingUnit, setStudyingUnit] = useState<Unit | null>(null);
  const [activeUnitQuestions, setActiveUnitQuestions] = useState<Question[]>([]);
  const [runningExam, setRunningExam] = useState<ActiveExamSession | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleChangeFeedbackMode = (mode: FeedbackMode) => {
    setProgress((prev) => ({
      ...prev,
      feedbackMode: mode,
    }));
  };

  const handleStartUnit = (unit: Unit) => {
    setRunningExam(null);
    setActiveUnit(unit);
    setActiveUnitQuestions(generateUnitPracticeQuestions(unit, 20));
    setActiveView('exercise');
  };

  const handleStartExam = (
    grade: GradeLevel,
    count: 20 | 50 | 150,
    mode: ExamMode = 'practice',
  ) => {
    const questions = generateExamQuestions(grade, count);
    const exam: ActiveExamSession = {
      grade,
      title: `Thi Tổng Hợp Lớp ${grade} (${count} câu)`,
      mode,
      questions,
      currentIndex: 0,
      correctCount: 0,
      missedQuestionIds: [],
      elapsedSeconds: 0,
      updatedAt: new Date().toISOString(),
    };
    setProgress((prev) => saveActiveExam(prev, exam));
    setActiveUnit(null);
    setRunningExam(exam);
    setActiveView('exam');
  };

  const handleStartIoePractice = (
    grade: GradeLevel,
    category: IoeSkillCategory,
    count: number,
    mode: ExamMode = 'practice',
  ) => {
    const categoryTitles: Record<IoeSkillCategory, string> = {
      all: 'Thi Thử IOE Tổng Hợp',
      'type-word': 'IOE: Gõ từ & Điền chữ cái',
      'find-error': 'IOE: Tìm lỗi sai',
      'odd-one-out': 'IOE: Tìm từ khác loại',
      'true-false': 'IOE: Nhìn hình Đúng/Sai',
      pronunciation: 'IOE: Phát âm khác',
      reading: 'IOE: Đọc hiểu ngắn',
      'order-words': 'IOE: Sắp xếp câu',
    };
    const questions = generateIoePracticeQuestions(grade, category, count);
    const exam: ActiveExamSession = {
      grade,
      title: `${categoryTitles[category]} — Lớp ${grade} (${count} câu)`,
      mode,
      questions,
      currentIndex: 0,
      correctCount: 0,
      missedQuestionIds: [],
      elapsedSeconds: 0,
      updatedAt: new Date().toISOString(),
    };
    setProgress((prev) => saveActiveExam(prev, exam));
    setActiveUnit(null);
    setRunningExam(exam);
    setActiveView('exam');
  };

  const handleResumeExam = (exam: ActiveExamSession) => {
    setActiveUnit(null);
    setRunningExam(exam);
    setActiveView('exam');
  };

  const handleDiscardExam = (grade: GradeLevel) => {
    setProgress((prev) => clearActiveExam(prev, grade));
  };

  const handleExitExercise = () => {
    setActiveUnit(null);
    setRunningExam(null);
    setActiveView('home');
  };

  const handleOpenHome = () => {
    setActiveUnit(null);
    setRunningExam(null);
    setActiveView('home');
  };

  const handleOpenMistakes = () => {
    setActiveUnit(null);
    setRunningExam(null);
    setActiveView('mistakes');
  };

  const handleOpenParent = () => {
    setActiveUnit(null);
    setRunningExam(null);
    setActiveView('parent');
  };

  return (
    <div className="min-h-screen text-slate-800">
      {activeView !== 'exercise' && activeView !== 'exam' && (
        <Header
          stars={progress.stars}
          streakDays={progress.streakDays}
          feedbackMode={progress.feedbackMode}
          mistakeCount={Object.keys(progress.mistakes).length}
          activeView={activeView}
          onChangeFeedbackMode={handleChangeFeedbackMode}
          onOpenHome={handleOpenHome}
          onOpenMistakes={handleOpenMistakes}
          onOpenParent={handleOpenParent}
        />
      )}

      <main className="px-4 py-6 sm:px-6 sm:py-8">
        {activeView === 'home' && (
          <GradeSelector
            selectedGrade={selectedGrade}
            unitProgress={progress.unitProgress}
            activeExam={progress.activeExams?.[selectedGrade]}
            onSelectGrade={(grade) => {
              setSelectedGrade(grade);
              try {
                localStorage.setItem(GRADE_KEY, String(grade));
              } catch {
                /* storage blocked: grade just won't persist */
              }
            }}
            onStartUnit={handleStartUnit}
            onStudyUnit={(unit) => setStudyingUnit(unit)}
            onStartExam={handleStartExam}
            onStartIoePractice={handleStartIoePractice}
            onResumeExam={handleResumeExam}
            onDiscardExam={handleDiscardExam}
          />
        )}

        {activeView === 'exam' && runningExam && (
          <ExerciseRunner
            key={`${runningExam.grade}-${runningExam.updatedAt}`}
            title={runningExam.title}
            questions={runningExam.questions}
            feedbackMode={progress.feedbackMode}
            onChangeFeedbackMode={handleChangeFeedbackMode}
            initialIndex={runningExam.currentIndex}
            initialCorrectCount={runningExam.correctCount}
            initialMissedQuestionIds={runningExam.missedQuestionIds}
            initialElapsedSeconds={runningExam.elapsedSeconds ?? 0}
            isExam
            examMode={runningExam.mode ?? 'practice'}
            exitLabel="Lưu & Thoát"
            onProgressChange={({
              currentIndex,
              correctCount,
              missedQuestionIds,
              elapsedSeconds,
            }) => {
              setProgress((prev) => {
                const current = prev.activeExams?.[runningExam.grade] ?? runningExam;
                return saveActiveExam(prev, {
                  ...current,
                  currentIndex,
                  correctCount,
                  missedQuestionIds,
                  elapsedSeconds: elapsedSeconds ?? current.elapsedSeconds,
                  updatedAt: new Date().toISOString(),
                });
              });
            }}
            onQuestionResult={(
              questionId,
              isCorrectWithoutExplanation,
              lastWrongAnswer,
            ) => {
              if (!isCorrectWithoutExplanation) {
                const snapshot = runningExam.questions.find(
                  (q) => q.id === questionId,
                );
                setProgress((prev) => ({
                  ...prev,
                  mistakes: recordMistake(
                    prev.mistakes,
                    questionId,
                    lastWrongAnswer ?? '',
                    snapshot,
                  ),
                }));
              }
            }}
            onComplete={({ correctCount, totalQuestions }) => {
              setProgress((prev) =>
                completeExam(prev, runningExam.grade, correctCount, totalQuestions),
              );
            }}
            onExit={handleExitExercise}
          />
        )}

        {activeView === 'exercise' && activeUnit && (
          <ExerciseRunner
            key={activeUnit.id}
            title={activeUnit.titleVi}
            questions={activeUnitQuestions}
            studyUnit={activeUnit}
            feedbackMode={progress.feedbackMode}
            onChangeFeedbackMode={handleChangeFeedbackMode}
            onQuestionResult={(
              questionId,
              isCorrectWithoutExplanation,
              lastWrongAnswer,
            ) => {
              if (!isCorrectWithoutExplanation) {
                const snapshot = activeUnitQuestions.find(
                  (q) => q.id === questionId,
                );
                setProgress((prev) => ({
                  ...prev,
                  mistakes: recordMistake(
                    prev.mistakes,
                    questionId,
                    lastWrongAnswer ?? '',
                    snapshot,
                  ),
                }));
              }
            }}
            onComplete={({ correctCount, totalQuestions }) => {
              setProgress((prev) =>
                completeUnit(prev, activeUnit.id, correctCount, totalQuestions),
              );
            }}
            onExit={handleExitExercise}
          />
        )}

        {activeView === 'mistakes' && (
          <MistakeReview
            mistakes={progress.mistakes}
            feedbackMode={progress.feedbackMode}
            onChangeFeedbackMode={handleChangeFeedbackMode}
            onReviewAnswer={(questionId, isCorrect, wrongAnswer) => {
              setProgress((prev) => ({
                ...prev,
                mistakes: isCorrect
                  ? recordMasteryAttempt(prev.mistakes, questionId, true)
                  : recordMistake(
                      prev.mistakes,
                      questionId,
                      wrongAnswer ?? '',
                    ),
              }));
            }}
            onBack={handleOpenHome}
          />
        )}

        {activeView === 'parent' && (
          <ParentDashboard
            progress={progress}
            onImportProgress={(next) => setProgress(next)}
            onResetProgress={(next) => setProgress(next)}
            onBack={handleOpenHome}
          />
        )}
      </main>

      {studyingUnit && (
        <LessonStudyModal
          unit={studyingUnit}
          onStartPractice={() => {
            const target = studyingUnit;
            setStudyingUnit(null);
            handleStartUnit(target);
          }}
          onClose={() => setStudyingUnit(null)}
        />
      )}
    </div>
  );
}

export default App;
