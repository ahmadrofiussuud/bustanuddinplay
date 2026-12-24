export type RacingTeam = 'blue' | 'red';
export type RacingOutcome = 'blue' | 'red' | 'draw' | null;

export type RacingAttempt = {
  id: string;
  team: RacingTeam;
  correct: boolean;
  submittedAt: number;
  questionIndex: number;
};

export type RacingDistance = { blue: number; red: number };
export type RacingBatchResult = { distances: RacingDistance; acceptedAttempts: RacingAttempt[]; correctBlue: number; correctRed: number; outcome: RacingOutcome; finishedThisBatch: RacingTeam[] };

export const RACING_BATCH_WINDOW_MS = 150;
export const RACING_FINISH_DISTANCE = 100;
export const RACING_STEP_DISTANCE = 10;

export function clampDistance(distance: number, finishDistance = RACING_FINISH_DISTANCE) {
  return Math.min(Math.max(0, distance), finishDistance);
}

export function getRacingOutcome(distances: RacingDistance, timeExpired = false, finishDistance = RACING_FINISH_DISTANCE): RacingOutcome {
  const blueFinished = distances.blue >= finishDistance;
  const redFinished = distances.red >= finishDistance;
  if (blueFinished && redFinished) return 'draw';
  if (blueFinished) return 'blue';
  if (redFinished) return 'red';
  if (!timeExpired) return null;
  if (distances.blue > distances.red) return 'blue';
  if (distances.red > distances.blue) return 'red';
  return 'draw';
}

export function createRacingAttemptId(team: RacingTeam, questionIndex: number, sequence: number) {
  return `race-${team}-${questionIndex}-${sequence}-${Date.now()}`;
}

/** Resolves both teams as one batch so callback order cannot decide a winner. */
export function resolveRacingBatch(current: RacingDistance, attempts: RacingAttempt[], processedIds: Set<string>, timeExpired = false, finishDistance = RACING_FINISH_DISTANCE): RacingBatchResult {
  const acceptedAttempts = attempts.filter((attempt, index, list) => list.findIndex((candidate) => candidate.id === attempt.id) === index && !processedIds.has(attempt.id));
  const correctBlue = acceptedAttempts.filter((attempt) => attempt.team === 'blue' && attempt.correct).length;
  const correctRed = acceptedAttempts.filter((attempt) => attempt.team === 'red' && attempt.correct).length;
  const distances = { blue: clampDistance(current.blue + RACING_STEP_DISTANCE * correctBlue, finishDistance), red: clampDistance(current.red + RACING_STEP_DISTANCE * correctRed, finishDistance) };
  const finishedThisBatch = (['blue', 'red'] as RacingTeam[]).filter((team) => current[team] < finishDistance && distances[team] >= finishDistance);
  return { distances, acceptedAttempts, correctBlue, correctRed, finishedThisBatch, outcome: getRacingOutcome(distances, timeExpired, finishDistance) };
}
