import { useEffect, useState } from 'react';
import { getQuestionsByUnit } from './data/index';
import { recordMasteryAttempt, recordMistake } from './engine/mistakes';
import { completeUnit, loadProgress, saveProgress } from './engine/storage';
import type {
  FeedbackMode,
  GradeLevel,
  Unit,
  UserProgress,
} from './types/curriculum';
import { ExerciseRunner } from './components/ExerciseRunner';
import { GradeSelector } from './components/GradeSelector';
import { Header } from './components/Header';
import { MistakeReview } from './components/MistakeReview';
import { ParentDashboard } from './components/ParentDashboard';

type AppView = 'home' | 'exercise' | 'mistakes' | 'parent';

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(1);
  const [activeView, setActiveView] = useState<AppView>('home');
  const [activeUnit, setActiveUnit] = useState<Unit | null>(null);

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
    setActiveUnit(unit);
    setActiveView('exercise');
  };

  const handleExitExercise = () => {
    setActiveUnit(null);
    setActiveView('home');
  };

  const handleOpenHome = () => {
    setActiveUnit(null);
    setActiveView('home');
  };

  const handleOpenMistakes = () => {
    setActiveUnit(null);
    setActiveView('mistakes');
  };

  const handleOpenParent = () => {
    setActiveUnit(null);
    setActiveView('parent');
  };

  return (
    <div className="min-h-screen bg-amber-50/60 text-slate-800">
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

      <main className="px-4 py-6 sm:px-6 sm:py-8">
        {activeView === 'home' && (
          <GradeSelector
            selectedGrade={selectedGrade}
            unitProgress={progress.unitProgress}
            onSelectGrade={setSelectedGrade}
            onStartUnit={handleStartUnit}
          />
        )}

        {activeView === 'exercise' && activeUnit && (
          <ExerciseRunner
            key={activeUnit.id}
            title={activeUnit.titleVi}
            questions={getQuestionsByUnit(activeUnit.id)}
            feedbackMode={progress.feedbackMode}
            onChangeFeedbackMode={handleChangeFeedbackMode}
            onQuestionResult={(
              questionId,
              isCorrectWithoutExplanation,
              lastWrongAnswer,
            ) => {
              if (!isCorrectWithoutExplanation) {
                setProgress((prev) => ({
                  ...prev,
                  mistakes: recordMistake(
                    prev.mistakes,
                    questionId,
                    lastWrongAnswer ?? '',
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
    </div>
  );
}

export default App;
