import assert from 'node:assert/strict';
import test from 'node:test';
import { clampTugPosition, getTugOutcome, resolveTugBatch, type TugAttempt } from '../lib/game/tug-engine';

const attempt = (id: string, team: 'blue' | 'red', correct: boolean): TugAttempt => ({ id, team, correct, submittedAt: 1, questionIndex: 0 });

test('combines near-simultaneous answers atomically', () => {
  const result = resolveTugBatch(0, [attempt('a', 'blue', true), attempt('b', 'red', true)], new Set());
  assert.equal(result.position, 0);
  assert.equal(result.correctLeft, 1);
  assert.equal(result.correctRight, 1);
});

test('does not let callback order affect the formula', () => {
  const first = resolveTugBatch(-20, [attempt('a', 'blue', true), attempt('b', 'red', false)], new Set());
  const second = resolveTugBatch(-20, [attempt('b', 'red', false), attempt('a', 'blue', true)], new Set());
  assert.equal(first.position, -30);
  assert.equal(second.position, first.position);
});

test('ignores duplicate attempt IDs', () => {
  const result = resolveTugBatch(0, [attempt('same', 'blue', true), attempt('same', 'blue', true)], new Set());
  assert.equal(result.position, -10);
  assert.equal(result.acceptedAttempts.length, 1);
});

test('clamps victory and resolves timeout outcomes', () => {
  assert.equal(clampTugPosition(120), 100);
  assert.equal(clampTugPosition(-120), -100);
  assert.equal(getTugOutcome(-30, true), 'blue');
  assert.equal(getTugOutcome(30, true), 'red');
  assert.equal(getTugOutcome(0, true), 'draw');
});
