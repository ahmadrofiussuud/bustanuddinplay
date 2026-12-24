import type { BloomLevel, Difficulty, GameId } from './types';

export type LearningAttemptResult = 'correct' | 'incorrect' | 'unfinished';
export type LearningAttempt = {
  teamId: string;
  game: GameId;
  questionId: string;
  templateFamily: string;
  chapterId: string;
  learningObjective: string;
  bloomLevel: BloomLevel;
  difficulty: Difficulty;
  correctAnswer?: string;
  submittedAnswer?: string;
  constructionState?: unknown;
  result: LearningAttemptResult;
  attemptCount: number;
  activeResponseDurationMs: number;
  firstAttemptCorrect: boolean;
  explanation: string;
};

export type LearningSummary = {
  challengesCompleted: number;
  correctAttempts: number;
  incorrectAttempts: number;
  unfinishedChallenges: number;
  attemptAccuracy: number;
  firstAttemptAccuracy: number;
  averageResponseMs: number;
  errorsByChapter: Record<string, number>;
};

export function summarizeLearningAttempts(attempts: LearningAttempt[]): LearningSummary {
  const submitted = attempts.filter((attempt) => attempt.result !== 'unfinished');
  const correct = submitted.filter((attempt) => attempt.result === 'correct');
  const firstAttemptChallenges = new Map<string, LearningAttempt>();
  for (const attempt of attempts) if (!firstAttemptChallenges.has(`${attempt.teamId}:${attempt.questionId}`)) firstAttemptChallenges.set(`${attempt.teamId}:${attempt.questionId}`, attempt);
  const firstAttempts = [...firstAttemptChallenges.values()];
  const errorsByChapter: Record<string, number> = {};
  submitted.filter((attempt) => attempt.result === 'incorrect').forEach((attempt) => { errorsByChapter[attempt.chapterId] = (errorsByChapter[attempt.chapterId] ?? 0) + 1; });
  return {
    challengesCompleted: correct.length,
    correctAttempts: correct.length,
    incorrectAttempts: submitted.length - correct.length,
    unfinishedChallenges: attempts.filter((attempt) => attempt.result === 'unfinished').length,
    attemptAccuracy: submitted.length ? Math.round((correct.length / submitted.length) * 100) : 0,
    firstAttemptAccuracy: firstAttempts.length ? Math.round((firstAttempts.filter((attempt) => attempt.firstAttemptCorrect).length / firstAttempts.length) * 100) : 0,
    averageResponseMs: submitted.length ? Math.round(submitted.reduce((sum, attempt) => sum + attempt.activeResponseDurationMs, 0) / submitted.length) : 0,
    errorsByChapter,
  };
}
