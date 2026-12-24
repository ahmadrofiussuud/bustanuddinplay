import assert from 'node:assert/strict';
import test from 'node:test';
import { clampGameplayMinutes, createSessionClock, pauseSessionClock, resumeSessionClock, startSessionClock, tickSessionClock } from '../lib/game/session-timer';
import { summarizeLearningAttempts, type LearningAttempt } from '../lib/game/learning-analytics';
import { scoreTeamAnswer } from '../lib/game/scoring-engine';

test('session timer caps active gameplay at 20 minutes and pause stops time', () => {
  assert.equal(clampGameplayMinutes(40), 20);
  let clock = createSessionClock(40);
  clock = startSessionClock(clock);
  clock = tickSessionClock(clock, 5);
  assert.equal(clock.remainingSeconds, 1195);
  clock = pauseSessionClock(clock);
  assert.deepEqual(tickSessionClock(clock, 10), clock);
  assert.equal(resumeSessionClock(clock).status, 'running');
});

test('learning summary separates wrong attempts from unfinished challenges', () => {
  const base = { teamId: 'blue', game: 'tower' as const, templateFamily: 'filled-rectangle', chapterId: 'g4-b2', learningObjective: 'Menghitung luas', bloomLevel: 'C3' as const, difficulty: 'Mudah' as const, activeResponseDurationMs: 1000, explanation: 'Luas = kotak satuan.' };
  const attempts: LearningAttempt[] = [
    { ...base, questionId: 'q1', result: 'incorrect', attemptCount: 1, firstAttemptCorrect: false },
    { ...base, questionId: 'q1', result: 'correct', attemptCount: 2, firstAttemptCorrect: false },
    { ...base, questionId: 'q2', result: 'unfinished', attemptCount: 0, firstAttemptCorrect: false },
  ];
  const summary = summarizeLearningAttempts(attempts);
  assert.equal(summary.correctAttempts, 1);
  assert.equal(summary.incorrectAttempts, 1);
  assert.equal(summary.unfinishedChallenges, 1);
  assert.equal(summary.firstAttemptAccuracy, 0);
});

test('shared answer scoring has no speed bonus', () => {
  const team = { name: 'Tim Biru', color: '#2474df', score: 0, correct: 0, answered: 0, distance: 0, blocks: 0 };
  const fast = scoreTeamAnswer(team, true, 'racing', 100, 120);
  const slow = scoreTeamAnswer(team, true, 'racing', 1, 120);
  assert.equal(fast.distance, 10);
  assert.equal(slow.distance, 10);
});
