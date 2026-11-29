import { QuizQuestion } from '../types/academy';
import { computeNextAttempt, getDueReviewAttempts } from './reviewEngine';

export { computeNextAttempt, getDueReviewAttempts };

export interface GradeSubmissionInput {
  selectedSingle: number | null;
  selectedMulti: number[];
  orderIndices: number[];
  matchingAnswers?: Record<string, string>; // leftPairId -> rightPairId
  rubricChecked: number[];
}

export function gradeQuestionAttempt(
  question: QuizQuestion,
  input: GradeSubmissionInput
): { correctness: 'correct' | 'partial' | 'incorrect'; assessmentMode: 'objective' | 'self_rubric' } {
  if (question.type === 'single_choice') {
    const ok = Boolean(
      input.selectedSingle !== null && question.correctIndices?.includes(input.selectedSingle)
    );
    return { correctness: ok ? 'correct' : 'incorrect', assessmentMode: 'objective' };
  }

  if (question.type === 'multiple_select') {
    const target = new Set(question.correctIndices ?? []);
    const chosen = new Set(input.selectedMulti);
    const exactMatch = target.size === chosen.size && [...target].every((x) => chosen.has(x));
    const someOverlap = [...chosen].some((x) => target.has(x));
    let correctness: 'correct' | 'partial' | 'incorrect' = 'incorrect';
    if (exactMatch) correctness = 'correct';
    else if (someOverlap && chosen.size <= target.size + 1) correctness = 'partial';
    return { correctness, assessmentMode: 'objective' };
  }

  if (question.type === 'ordering') {
    const target = question.correctIndices ?? [];
    const matches = input.orderIndices.filter((val, idx) => val === target[idx]).length;
    let correctness: 'correct' | 'partial' | 'incorrect' = 'incorrect';
    if (target.length > 0 && matches === target.length) correctness = 'correct';
    else if (matches >= 2) correctness = 'partial';
    return { correctness, assessmentMode: 'objective' };
  }

  if (question.type === 'matching') {
    const pairs = question.matchingPairs ?? [];
    const answers = input.matchingAnswers ?? {};
    const matchedCorrect = pairs.filter((pair) => answers[pair.id] === pair.id).length;
    let correctness: 'correct' | 'partial' | 'incorrect' = 'incorrect';
    if (pairs.length > 0 && matchedCorrect === pairs.length) {
      correctness = 'correct';
    } else if (pairs.length > 0 && matchedCorrect >= Math.ceil(pairs.length / 2)) {
      correctness = 'partial';
    }
    return { correctness, assessmentMode: 'objective' };
  }

  // short_answer uses self-assessment rubric ONLY (never automated grading)
  const totalRubric = question.rubricChecklist?.length ?? 1;
  let correctness: 'correct' | 'partial' | 'incorrect' = 'incorrect';
  if (input.rubricChecked.length >= totalRubric) correctness = 'correct';
  else if (input.rubricChecked.length >= 1) correctness = 'partial';

  return { correctness, assessmentMode: 'self_rubric' };
}
