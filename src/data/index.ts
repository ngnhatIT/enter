import type { GradeLevel, Question, Unit } from '../types/curriculum';
import { EXTRA_UNITS, EXTRA_UNIT_QUESTIONS } from './extraUnits';
import { grade1Questions, grade1Units } from './grade1';
import { grade2Questions, grade2Units } from './grade2';
import { grade3Questions, grade3Units } from './grade3';
import { grade4Questions, grade4Units } from './grade4';
import { grade5Questions, grade5Units } from './grade5';

export const UNITS: Unit[] = [
  ...grade1Units,
  ...grade2Units,
  ...grade3Units,
  ...grade4Units,
  ...grade5Units,
  ...EXTRA_UNITS,
];

export const QUESTIONS: Question[] = [
  ...grade1Questions,
  ...grade2Questions,
  ...grade3Questions,
  ...grade4Questions,
  ...grade5Questions,
  ...EXTRA_UNIT_QUESTIONS,
];

export function getUnitsByGrade(grade: GradeLevel): Unit[] {
  return UNITS.filter((unit) => unit.grade === grade);
}

export function getQuestionsByUnit(unitId: string): Question[] {
  return QUESTIONS.filter((question) => question.unitId === unitId);
}

export function getQuestionById(id: string): Question | undefined {
  return QUESTIONS.find((question) => question.id === id);
}
