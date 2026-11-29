import type {
  FeedbackMode,
  Question,
  QuestionOption,
} from '../types/curriculum';

export interface FeedbackResult {
  isCorrect: boolean;
  status: 'correct' | 'hint' | 'explained';
  messageVi: string;
  hint?: string;
  wrongReason?: string;
  explanation?: string;
  memoryTip?: string;
  correctAnswerText?: string;
  grammarPattern?: string;
}

interface EvaluationDetails {
  isCorrect: boolean;
  correctAnswerText?: string;
  wrongReason?: string;
  grammarPattern?: string;
}

function normalizeSentence(sentence: string): string {
  return sentence.trim().replace(/\s+/g, ' ');
}

function evaluateOptionBased(
  options: QuestionOption[],
  correctId: string,
  answer: string,
): EvaluationDetails {
  const correctOption = options.find((option) => option.id === correctId);
  const selectedOption = options.find((option) => option.id === answer);

  return {
    isCorrect: answer === correctId,
    correctAnswerText: correctOption?.text,
    wrongReason: selectedOption?.wrongReason,
  };
}

function inspectAnswer(question: Question, answer: string): EvaluationDetails {
  switch (question.type) {
    case 'multiple-choice':
    case 'listen-choose':
      return evaluateOptionBased(
        question.options,
        question.correctOptionId,
        answer,
      );
    case 'fill-blank':
      return evaluateOptionBased(
        question.choices,
        question.correctChoiceId,
        answer,
      );
    case 'type-word': {
      const normalizedInput = answer.trim().toLowerCase().replace(/\s+/g, ' ');
      const normalizedTarget = question.correctWord.trim().toLowerCase();
      // "s e v _ n t e e n": the child may type just the missing letters ("e") or the whole word.
      const missingLetters = question.maskedWord
        ? question.correctWord
            .split('')
            .filter((_, i) => question.maskedWord![i * 2] === '_')
            .join('')
            .toLowerCase()
        : '';
      return {
        isCorrect:
          normalizedInput === normalizedTarget ||
          (missingLetters !== '' && normalizedInput.replace(/\s/g, '') === missingLetters),
        correctAnswerText: question.correctWord,
      };
    }
    case 'find-error': {
      const base = evaluateOptionBased(
        question.options,
        question.correctOptionId,
        answer,
      );
      return {
        ...base,
        correctAnswerText: `${base.correctAnswerText ?? ''} (${question.correction})`,
      };
    }
    case 'order-words':
      return {
        isCorrect:
          normalizeSentence(answer) ===
          normalizeSentence(question.correctSentence),
        correctAnswerText: question.correctSentence,
        grammarPattern: question.grammarPattern,
      };
    case 'match-pairs':
      return {
        isCorrect: answer === 'ALL_MATCHED',
        correctAnswerText: question.pairs
          .map((p) => `${p.left} = ${p.right}`)
          .join(', '),
      };
  }
}

/**
 * Evaluates a learner's attempt against a question and returns localized feedback
 * according to the active feedback mode and attempt number.
 */
export function evaluateAttempt(
  question: Question,
  answer: string,
  mode: FeedbackMode,
  attemptNumber: number,
  forceReveal = false,
): FeedbackResult {
  const details = inspectAnswer(question, answer);

  if (details.isCorrect) {
    return {
      isCorrect: true,
      status: 'correct',
      messageVi: 'Chính xác! Giỏi lắm!',
      explanation: question.explanation,
      memoryTip: question.memoryTip,
      correctAnswerText: details.correctAnswerText,
      ...(details.grammarPattern
        ? { grammarPattern: details.grammarPattern }
        : {}),
    };
  }

  if (mode === 'hint-first' && attemptNumber <= 1 && !forceReveal) {
    return {
      isCorrect: false,
      status: 'hint',
      messageVi: 'Chưa đúng rồi, thử lại nhé!',
      hint: question.hint,
    };
  }

  return {
    isCorrect: false,
    status: 'explained',
    messageVi: 'Hãy xem giải thích để nhớ lâu hơn nhé!',
    wrongReason: details.wrongReason,
    explanation: question.explanation,
    memoryTip: question.memoryTip,
    correctAnswerText: details.correctAnswerText,
    ...(details.grammarPattern
      ? { grammarPattern: details.grammarPattern }
      : {}),
  };
}
