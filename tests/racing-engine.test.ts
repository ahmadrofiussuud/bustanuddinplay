import assert from 'node:assert/strict';
import test from 'node:test';
import { getRacingOutcome, resolveRacingBatch, type RacingAttempt } from '../lib/game/racing-engine';

const attempt = (id: string, team: 'blue' | 'red', correct: boolean): RacingAttempt => ({ id, team, correct, submittedAt: 1, questionIndex: 0 });

test('only the submitting team advances', () => {
  const result = resolveRacingBatch({ blue: 0, red: 0 }, [attempt('b', 'blue', true)], new Set());
  assert.deepEqual(result.distances, { blue: 10, red: 0 });
});

test('near-simultaneous finish is a draw', () => {
  const result = resolveRacingBatch({ blue: 90, red: 90 }, [attempt('b', 'blue', true), attempt('r', 'red', true)], new Set());
  assert.deepEqual(result.distances, { blue: 100, red: 100 });
  assert.equal(result.outcome, 'draw');
});

test('wrong answers do not move a vehicle', () => {
  const result = resolveRacingBatch({ blue: 40, red: 20 }, [attempt('b', 'blue', false), attempt('r', 'red', false)], new Set());
  assert.deepEqual(result.distances, { blue: 40, red: 20 });
});

test('duplicate IDs cannot score twice', () => {
  const result = resolveRacingBatch({ blue: 0, red: 0 }, [attempt('same', 'blue', true), attempt('same', 'blue', true)], new Set());
  assert.equal(result.distances.blue, 10);
  assert.equal(result.acceptedAttempts.length, 1);
});

test('timeout compares distance and supports a draw', () => {
  assert.equal(getRacingOutcome({ blue: 70, red: 60 }, true), 'blue');
  assert.equal(getRacingOutcome({ blue: 60, red: 70 }, true), 'red');
  assert.equal(getRacingOutcome({ blue: 60, red: 60 }, true), 'draw');
});
