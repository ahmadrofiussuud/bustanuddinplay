export type TugTeam = 'blue' | 'red';
export type TugOutcome = 'blue' | 'red' | 'draw' | null;
export type TugAnimationState = 'IDLE' | 'READY' | 'PULL' | 'RESIST' | 'SLIDE' | 'RECOVER' | 'VICTORY' | 'DEFEAT';
export type TugAnimationEvent = 'SESSION_READY' | 'CORRECT_PULL' | 'OPPONENT_PULL' | 'ROPE_SETTLED' | 'WIN' | 'LOSE' | 'RESET';

export type TugAttempt = {
  id: string;
  team: TugTeam;
  correct: boolean;
  submittedAt: number;
  questionIndex: number;
};

export type TugBatchResult = {
  position: number;
  correctLeft: number;
  correctRight: number;
  acceptedAttempts: TugAttempt[];
  outcome: TugOutcome;
};

export const TUG_BATCH_WINDOW_MS = 150;

export function nextTugAnimationState(current: TugAnimationState, event: TugAnimationEvent): TugAnimationState {
  if (event === 'SESSION_READY') return 'READY';
  if (event === 'CORRECT_PULL') return 'PULL';
  if (event === 'OPPONENT_PULL') return 'RESIST';
  if (event === 'ROPE_SETTLED' || event === 'RESET') return event === 'RESET' ? 'IDLE' : 'RECOVER';
  if (event === 'WIN') return 'VICTORY';
  if (event === 'LOSE') return 'DEFEAT';
  return current;
}

export function clampTugPosition(position: number) {
  return Math.max(-100, Math.min(100, position));
}

export function createTugAttemptId(team: TugTeam, questionIndex: number, sequence: number) {
  return `tug-${team}-${questionIndex}-${sequence}-${Date.now()}`;
}

export function getTugOutcome(position: number, timeExpired = false): TugOutcome {
  if (position <= -100) return 'blue';
  if (position >= 100) return 'red';
  if (!timeExpired) return null;
  if (position < 0) return 'blue';
  if (position > 0) return 'red';
  return 'draw';
}

/** Resolves an entire batch atomically; callback order cannot influence rope position. */
export function resolveTugBatch(currentPosition: number, attempts: TugAttempt[], processedIds: Set<string>, timeExpired = false): TugBatchResult {
  const uniqueAttempts = attempts.filter((attempt, index, list) => list.findIndex((candidate) => candidate.id === attempt.id) === index && !processedIds.has(attempt.id));
  const correctLeft = uniqueAttempts.filter((attempt) => attempt.team === 'blue' && attempt.correct).length;
  const correctRight = uniqueAttempts.filter((attempt) => attempt.team === 'red' && attempt.correct).length;
  const position = clampTugPosition(currentPosition + 10 * (correctRight - correctLeft));
  return { position, correctLeft, correctRight, acceptedAttempts: uniqueAttempts, outcome: getTugOutcome(position, timeExpired) };
}
