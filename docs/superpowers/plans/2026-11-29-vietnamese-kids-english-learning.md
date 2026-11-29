# Vietnamese Kids English Learning App (Grades 1–5) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a kid-friendly English learning and exercise web app for Vietnamese primary students (Grades 1–5) that provides step-by-step hints and specific Vietnamese explanations for every wrong answer.

**Architecture:** Client-side React + TypeScript + Tailwind CSS SPA with zero backend dependencies. Curriculum data (`src/data/grade1.ts`–`grade5.ts`) is strictly typed so every wrong option carries a tailored `wrongReason`, paired with a deterministic feedback engine (`src/engine/`) supporting both `hint-first` and `instant` modes, a mistake-review bank, Web Speech API pronunciation, and `localStorage` persistence.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Vitest, React Testing Library.

**Spec:** [docs/superpowers/specs/2026-11-29-vietnamese-kids-english-learning-design.md](../../specs/2026-11-29-vietnamese-kids-english-learning-design.md)

## Global Constraints

- Target grades: `1 | 2 | 3 | 4 | 5` (Vietnamese primary school curriculum).
- 5 grades × 4 units/grade × 6 questions/unit = 120 questions total.
- Every question must have `hint`, `explanation`, and `memoryTip` in kid-friendly Vietnamese.
- Every wrong option in `multiple-choice`, `listen-choose`, and `fill-blank` must have a non-empty `wrongReason` explaining why that specific choice is incorrect.
- Two toggleable feedback modes: `'hint-first'` (1st wrong attempt shows hint + replays audio; 2nd wrong or "Xem giải thích" shows full explanation) and `'instant'` (1st wrong attempt shows full explanation immediately).
- Mistake mastery rule: a question in `mistakes` is cleared after 2 consecutive correct answers in review (`correctStreak >= 2`).
- Parent Dashboard must be gated behind a simple addition math check to prevent accidental clicks by young children.

## Review Focus

- **Corrupted or incompatible `localStorage` JSON:** `loadProgress()` must catch `JSON.parse` errors or missing fields and safely fall back to default progress without crashing the app.
- **Browser without `window.speechSynthesis`:** `speakEnglish()` must check for `window.speechSynthesis` availability and no-op cleanly without throwing.
- **Repeated wrong clicks on the same option in `hint-first` mode:** Clicking the same wrong option twice or clicking a second wrong option after the hint is shown must transition cleanly to `'explained'` without duplicating mistake counts in the same question attempt.
- **Order-words comparison with punctuation/casing/extra spaces:** `evaluateAttempt` for `order-words` must normalize whitespace when comparing the assembled sentence against `correctSentence`.
- **Parent Dashboard math gate & invalid JSON import:** Entering a wrong math answer must keep the dashboard locked; importing malformed JSON must show an error message without overwriting existing progress.

---

### Task 1: Project Scaffolding, TypeScript Types & Vitest Setup

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css`, `src/main.tsx`
- Create: `src/types/curriculum.ts`
- Test: `src/__tests__/setup.test.ts`

**Interfaces:**
- Produces: `GradeLevel`, `FeedbackMode`, `QuestionType`, `QuestionOption`, `MultipleChoiceQuestion`, `FillBlankQuestion`, `OrderWordsQuestion`, `Question`, `Unit`, `MistakeRecord`, `UnitProgress`, `UserProgress` in `src/types/curriculum.ts`.

- [ ] **Step 1: Initialize Vite React-TS project and install dependencies**
Run in `/Users/bi/Documents/web`:
`npm create vite@latest . -- --template react-ts` (or scaffold files cleanly if directory has `docs/`), then install `lucide-react`, `tailwindcss`, `@tailwindcss/vite`, and devDependencies `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`.

- [ ] **Step 2: Configure Vitest and Tailwind CSS**
Update `vite.config.ts` to include `@tailwindcss/vite` and `test: { environment: 'jsdom', globals: true, setupFiles: './src/__tests__/setup.ts' }`. Set `src/index.css` with `@import "tailwindcss";` and friendly rounded typography.

- [ ] **Step 3: Create `src/types/curriculum.ts`**
Define all exact interfaces matching the spec: `GradeLevel` (`1 | 2 | 3 | 4 | 5`), `FeedbackMode` (`'hint-first' | 'instant'`), `QuestionType`, `Question`, `Unit`, `MistakeRecord`, `UnitProgress`, and `UserProgress`.

- [ ] **Step 4: Write and run smoke test `src/__tests__/setup.test.ts`**
```ts
import { describe, it, expect } from 'vitest';
import type { GradeLevel } from '../types/curriculum';

describe('project setup', () => {
  it('supports GradeLevel 1 to 5', () => {
    const grades: GradeLevel[] = [1, 2, 3, 4, 5];
    expect(grades).toHaveLength(5);
  });
});
```
Run: `npx vitest run src/__tests__/setup.test.ts` -> Expected: PASS.

---

### Task 2: Feedback Engine, Mistake Tracker & LocalStorage Persistence

**Files:**
- Create: `src/engine/feedback.ts`
- Create: `src/engine/mistakes.ts`
- Create: `src/engine/storage.ts`
- Test: `src/engine/__tests__/feedback.test.ts`
- Test: `src/engine/__tests__/mistakes.test.ts`
- Test: `src/engine/__tests__/storage.test.ts`

**Interfaces:**
- Consumes: `Question`, `FeedbackMode`, `UserProgress`, `MistakeRecord` from `src/types/curriculum.ts`.
- Produces:
  - `evaluateAttempt(question: Question, answer: string, mode: FeedbackMode, attemptNumber: number, forceReveal?: boolean): FeedbackResult`
  - `recordMistake(mistakes: Record<string, MistakeRecord>, questionId: string, wrongAnswer: string): Record<string, MistakeRecord>`
  - `recordMasteryAttempt(mistakes: Record<string, MistakeRecord>, questionId: string, isCorrect: boolean): Record<string, MistakeRecord>`
  - `loadProgress(): UserProgress`, `saveProgress(progress: UserProgress): void`, `createDefaultProgress(): UserProgress`, `exportProgressJson(progress: UserProgress): string`, `importProgressJson(json: string): UserProgress`, `resetProgress(): UserProgress`.

- [ ] **Step 1: Write failing tests for `evaluateAttempt`, `mistakes`, and `storage`**
Cover:
- `hint-first` attempt 1 wrong returns `status: 'hint'` with `hint` and without revealing answer.
- `hint-first` attempt 2 wrong (or `forceReveal: true`) returns `status: 'explained'` with `wrongReason`, `explanation`, `memoryTip`.
- `instant` attempt 1 wrong returns `status: 'explained'` immediately.
- `order-words` normalizes extra whitespace.
- `recordMasteryAttempt` removes mistake after 2 consecutive correct answers (`correctStreak >= 2`), resets streak on wrong answer.
- `loadProgress` recovers safely from corrupted JSON in `localStorage`; `importProgressJson` throws on invalid JSON.

- [ ] **Step 2: Run tests to verify they fail**
Run: `npx vitest run src/engine/__tests__` -> Expected: FAIL (modules not found).

- [ ] **Step 3: Implement `src/engine/feedback.ts`, `src/engine/mistakes.ts`, and `src/engine/storage.ts`**

- [ ] **Step 4: Run tests to verify they pass**
Run: `npx vitest run src/engine/__tests__` -> Expected: PASS.

---

### Task 3: Web Speech Service & Curriculum Data (Grades 1–5, 120 Questions)

**Files:**
- Create: `src/services/speech.ts`
- Create: `src/data/grade1.ts`, `src/data/grade2.ts`, `src/data/grade3.ts`, `src/data/grade4.ts`, `src/data/grade5.ts`, `src/data/index.ts`
- Test: `src/data/__tests__/curriculum.test.ts`

**Interfaces:**
- Consumes: `GradeLevel`, `Unit`, `Question` from `src/types/curriculum.ts`.
- Produces:
  - `speakEnglish(text: string, rate?: number): void`, `isSpeechSupported(): boolean`
  - `UNITS: Unit[]`, `QUESTIONS: Question[]`, `getUnitsByGrade(grade: GradeLevel): Unit[]`, `getQuestionsByUnit(unitId: string): Question[]`, `getQuestionById(id: string): Question | undefined`.

- [ ] **Step 1: Write failing curriculum validation test `src/data/__tests__/curriculum.test.ts`**
Assert:
- Exactly 5 grades, 4 units per grade (20 units total), 6 questions per unit (120 questions total).
- All `unit.id` and `question.id` values are unique.
- Every question has non-empty `promptVi`, `audioText`, `hint`, `explanation`, `memoryTip`.
- Every wrong option in `multiple-choice`, `listen-choose`, and `fill-blank` has a non-empty `wrongReason`.
- `speakEnglish('hello')` does not throw when `window.speechSynthesis` is undefined.

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run src/data/__tests__/curriculum.test.ts` -> Expected: FAIL.

- [ ] **Step 3: Implement `src/services/speech.ts` and `src/data/grade1.ts`..`grade5.ts` + `src/data/index.ts`**

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run src/data/__tests__/curriculum.test.ts` -> Expected: PASS.

---

### Task 4: Question UI Components & Mascot Feedback Card

**Files:**
- Create: `src/components/questions/MultipleChoiceQuestion.tsx`
- Create: `src/components/questions/FillBlankQuestion.tsx`
- Create: `src/components/questions/OrderWordsQuestion.tsx`
- Create: `src/components/FeedbackCard.tsx`
- Test: `src/components/__tests__/questions.test.tsx`

**Interfaces:**
- Consumes: `Question`, `FeedbackResult` from `src/types/curriculum.ts` & `src/engine/feedback.ts`; `speakEnglish` from `src/services/speech.ts`.
- Produces: Question components accepting `{ question, onSubmitAnswer, disabled, triedWrongValues }` and `FeedbackCard` accepting `{ result, onContinue, onRevealExplanation? }`.

- [ ] **Step 1: Write failing component tests `src/components/__tests__/questions.test.tsx`**
Test rendering & click submission for `MultipleChoiceQuestion`, `FillBlankQuestion`, `OrderWordsQuestion`, and `FeedbackCard` (both `hint` state with "Xem giải thích" button and `explained` state showing `wrongReason`, `explanation`, `memoryTip`).

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run src/components/__tests__/questions.test.tsx` -> Expected: FAIL.

- [ ] **Step 3: Implement the 3 question components and `FeedbackCard.tsx`**

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run src/components/__tests__/questions.test.tsx` -> Expected: PASS.

---

### Task 5: Exercise Runner, Mistake Review & Summary Modal

**Files:**
- Create: `src/components/ExerciseRunner.tsx`
- Create: `src/components/MistakeReview.tsx`
- Create: `src/components/SummaryModal.tsx`
- Test: `src/components/__tests__/ExerciseRunner.test.tsx`

**Interfaces:**
- Consumes: `evaluateAttempt`, `recordMistake`, `recordMasteryAttempt`, Question components, `FeedbackCard`, `speakEnglish`.
- Produces: `ExerciseRunner`, `MistakeReview`, `SummaryModal`.

- [ ] **Step 1: Write failing tests `src/components/__tests__/ExerciseRunner.test.tsx`**
Verify:
- In `'hint-first'` mode, clicking a wrong option shows the hint first; clicking another wrong option (or clicking "Xem giải thích") reveals the full explanation and calls `onMistake`.
- In `'instant'` mode, clicking a wrong option immediately reveals the full explanation.
- Completing all questions triggers `SummaryModal` with stars earned.

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run src/components/__tests__/ExerciseRunner.test.tsx` -> Expected: FAIL.

- [ ] **Step 3: Implement `ExerciseRunner.tsx`, `MistakeReview.tsx`, and `SummaryModal.tsx`**

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run src/components/__tests__/ExerciseRunner.test.tsx` -> Expected: PASS.

---

### Task 6: Home Shell, Parent Dashboard, App Integration & Browser Verification

**Files:**
- Create: `src/components/Header.tsx`
- Create: `src/components/GradeSelector.tsx`
- Create: `src/components/ParentDashboard.tsx`
- Modify: `src/App.tsx`
- Test: `src/__tests__/App.test.tsx`

**Interfaces:**
- Consumes: All components, `UNITS`, `QUESTIONS`, `storage.ts`.
- Produces: Complete integrated application in `src/App.tsx`.

- [ ] **Step 1: Write failing integration test `src/__tests__/App.test.tsx`**
Verify:
- Renders Grade 1–5 tabs, switching grade shows that grade's 4 units.
- Starting a unit opens `ExerciseRunner`.
- Parent Dashboard blocks access on wrong math answer and unlocks on correct math answer; invalid JSON import shows error message without wiping progress.

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run src/__tests__/App.test.tsx` -> Expected: FAIL.

- [ ] **Step 3: Implement `Header.tsx`, `GradeSelector.tsx`, `ParentDashboard.tsx`, and `App.tsx`**

- [ ] **Step 4: Run full test suite and production build**
Run: `npx vitest run && npm run build` -> Expected: All tests PASS, build succeeds with 0 TypeScript errors.

- [ ] **Step 5: Verify live app in Chrome**
Start Vite dev server, open in browser, test Grade 1–5 switching, hint-first vs instant wrong-answer explanations, mistake review, and Parent Dashboard math gate.
