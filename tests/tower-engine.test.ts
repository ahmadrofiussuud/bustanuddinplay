import assert from 'node:assert/strict';
import test from 'node:test';
import { createTowerWorkspace, createUnitObject, getPerimeter, makeTowerChallengePair, moveTowerObject, resetTowerWorkspace, resolveTowerBatch, TOWER_TARGET_LEVEL, undoTowerWorkspace, validateConstruction, type TowerAttempt, type TowerObject, type TowerScoreState } from '../lib/game/tower-engine';

const score = (): TowerScoreState => ({ score: 0, level: 0, attempts: 0, firstTryCorrect: 0, completedChallengeIds: [] });
const rectangle = (width: number, height: number): TowerObject[] => Array.from({ length: width * height }, (_, index) => { const object = createUnitObject(`b-${index}`); return { ...object, x: index % width, y: Math.floor(index / width) }; });
const attempt = (id: string, team: 'blue' | 'red', challengeId: string, valid: boolean): TowerAttempt => ({ id, team, challengeId, valid, submittedAt: 1, firstTry: true, feedback: valid ? 'ok' : 'not yet' });

test('accepts translated filled rectangles and computes area/perimeter', () => {
  const challenge = makeTowerChallengePair(4, 1, 'Mudah', 0).blue;
  const objects = rectangle(challenge.targetWidth ?? 1, challenge.targetHeight ?? 1).map((object) => ({ ...object, x: object.x + 2, y: object.y + 1 }));
  const result = validateConstruction(challenge, objects);
  assert.equal(result.valid, true);
  assert.equal(result.area, (challenge.targetWidth ?? 1) * (challenge.targetHeight ?? 1));
  assert.equal(getPerimeter(objects), 2 * ((challenge.targetWidth ?? 1) + (challenge.targetHeight ?? 1)));
});

test('rejects holes and accepts array rotation for equal complexity', () => {
  const challenge = makeTowerChallengePair(3, 0, 'Mudah', 0).blue;
  const objects = rectangle(challenge.targetColumns ?? 1, challenge.targetRows ?? 1);
  const hole = objects.slice(0, -1);
  assert.equal(validateConstruction(challenge, hole).valid, false);
  assert.equal(validateConstruction(challenge, objects).valid, true);
});

test('team workspaces undo and reset independently', () => {
  const blue = createTowerWorkspace('blue'); const red = createTowerWorkspace('red'); const object = { ...createUnitObject('blue-1'), x: 2, y: 1 };
  const blueMoved = moveTowerObject({ ...blue, objects: [object] }, object.id, 3, 2);
  assert.deepEqual(blueMoved.objects[0], { ...object, x: 3, y: 2 });
  assert.equal(red.objects.length, 0);
  assert.equal(undoTowerWorkspace(blueMoved).objects[0].x, 2);
  assert.equal(resetTowerWorkspace(blueMoved).objects.length, 0);
});

test('batch scoring is independent and duplicate challenge scoring is blocked', () => {
  const current = { blue: score(), red: score() };
  const result = resolveTowerBatch(current, [attempt('b-1', 'blue', 'c1', true), attempt('r-1', 'red', 'c2', true)], new Set());
  assert.deepEqual(result.scores.blue, { score: 10, level: 1, attempts: 1, firstTryCorrect: 1, completedChallengeIds: ['c1'] });
  assert.deepEqual(result.scores.red, { score: 10, level: 1, attempts: 1, firstTryCorrect: 1, completedChallengeIds: ['c2'] });
  const duplicate = resolveTowerBatch(result.scores, [attempt('b-2', 'blue', 'c1', true)], new Set());
  assert.equal(duplicate.scores.blue.score, 10);
  assert.equal(duplicate.scores.blue.level, 1);
  assert.equal(duplicate.scores.blue.attempts, 2);
});

test('both teams reaching target in one batch is a draw', () => {
  const current = { blue: { ...score(), level: TOWER_TARGET_LEVEL - 1 }, red: { ...score(), level: TOWER_TARGET_LEVEL - 1 } };
  const result = resolveTowerBatch(current, [attempt('b', 'blue', 'b-final', true), attempt('r', 'red', 'r-final', true)], new Set());
  assert.equal(result.outcome, 'draw');
});
