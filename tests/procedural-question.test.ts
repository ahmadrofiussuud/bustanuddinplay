import assert from 'node:assert/strict';
import test from 'node:test';
import { generateFairPair, generateGeneralChallengeQueue, generateMultiplicationGroups, validateGeneratedQuestion } from '../lib/question-engine/procedural';

test('multiplication family stays within constraints across 1000 seeds', () => {
  for (let seed = 0; seed < 1000; seed += 1) {
    const question = generateMultiplicationGroups(seed);
    const validation = validateGeneratedQuestion(question);
    assert.equal(validation.valid, true, `${seed}: ${validation.issues.join(', ')}`);
    assert.equal(Number(question.correctValue), question.parameters.a * question.parameters.b);
  }
});

test('paired questions preserve fairness metadata', () => {
  const pair = generateFairPair(42);
  assert.equal(pair.sameFamily, true);
  assert.equal(pair.sameDifficulty, true);
  assert.equal(pair.sameBloom, true);
  assert.equal(pair.equalEstimatedTime, true);
});

test('general challenge alternates chapters deterministically', () => {
  const queue = generateGeneralChallengeQueue(3, 20, 100);
  assert.equal(queue.length, 20);
  assert.equal(queue.filter((item) => item.chapterId === 'g3-b1').length, 10);
  assert.equal(queue.filter((item) => item.chapterId === 'g3-b2').length, 10);
  assert.deepEqual(queue.slice(0, 4).map((item) => item.chapterId), ['g3-b1', 'g3-b2', 'g3-b1', 'g3-b2']);
});
