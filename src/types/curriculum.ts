export type GradeLevel = 1 | 2 | 3 | 4 | 5;

export type FeedbackMode = 'hint-first' | 'instant';

export type QuestionType =
  | 'multiple-choice'
  | 'listen-choose'
  | 'fill-blank'
  | 'type-word'
  | 'find-error'
  | 'order-words'
  | 'match-pairs';

export interface QuestionOption {
  id: string;
  text: string;
  visual?: string;
  wrongReason?: string;
}

export interface BaseQuestion {
  id: string;
  grade: GradeLevel;
  unitId: string;
  promptVi: string;
  promptEn?: string;
  visual?: string;
  audioText: string;
  hint: string;
  explanation: string;
  memoryTip: string;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: 'multiple-choice' | 'listen-choose';
  options: QuestionOption[];
  correctOptionId: string;
}

export interface FillBlankQuestion extends BaseQuestion {
  type: 'fill-blank';
  sentenceParts: [string, string];
  choices: QuestionOption[];
  correctChoiceId: string;
}

export interface OrderWordsQuestion extends BaseQuestion {
  type: 'order-words';
  words: string[];
  correctSentence: string;
  grammarPattern: string;
}

export interface MatchPairItem {
  id: string;
  left: string;
  leftVisual?: string;
  right: string;
  rightVisual?: string;
}

export interface MatchPairsQuestion extends BaseQuestion {
  type: 'match-pairs';
  pairs: MatchPairItem[];
}

export interface TypeWordQuestion extends BaseQuestion {
  type: 'type-word';
  maskedWord?: string;
  sentenceParts?: [string, string];
  correctWord: string;
  meaningVi?: string;
}

export interface FindErrorSegment {
  text: string;
  optionId?: string;
}

export interface FindErrorQuestion extends BaseQuestion {
  type: 'find-error';
  segments: FindErrorSegment[];
  options: QuestionOption[];
  correctOptionId: string;
  correction: string;
}

export type IoeSkillCategory =
  | 'all'
  | 'type-word'
  | 'find-error'
  | 'odd-one-out'
  | 'true-false'
  | 'pronunciation'
  | 'order-words'
  | 'reading';

export type Question =
  | MultipleChoiceQuestion
  | FillBlankQuestion
  | TypeWordQuestion
  | FindErrorQuestion
  | OrderWordsQuestion
  | MatchPairsQuestion;

export interface Unit {
  id: string;
  grade: GradeLevel;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  icon: string;
  color: string;
}

export interface MistakeRecord {
  questionId: string;
  wrongCount: number;
  lastWrongAnswer: string;
  correctStreak: number;
  lastAttemptAt: string;
  questionSnapshot?: Question;
}

export interface LessonVocabItem {
  word: string;
  phonetic: string;
  meaningVi: string;
  emoji: string;
  exampleEn: string;
  exampleVi: string;
}

export interface LessonGrammarPoint {
  titleVi: string;
  formula: string;
  explanationVi: string;
  examples: { en: string; vi: string }[];
}

export interface LessonGuide {
  unitId: string;
  objectivesVi: string[];
  vocab: LessonVocabItem[];
  grammar: LessonGrammarPoint[];
  proTips: string[];
}

export type ExamMode = 'practice' | 'strict';

export interface ActiveExamSession {
  grade: GradeLevel;
  title: string;
  mode?: ExamMode;
  questions: Question[];
  currentIndex: number;
  correctCount: number;
  missedQuestionIds: string[];
  elapsedSeconds?: number;
  updatedAt: string;
}

export interface UnitProgress {
  unitId: string;
  completed: boolean;
  starsEarned: number;
  bestScore: number;
  totalQuestions: number;
  lastAttemptAt: string;
}

export interface UserProgress {
  stars: number;
  streakDays: number;
  lastStudyDate: string | null;
  feedbackMode: FeedbackMode;
  unitProgress: Record<string, UnitProgress>;
  mistakes: Record<string, MistakeRecord>;
  activeExams?: Record<number, ActiveExamSession>;
}
