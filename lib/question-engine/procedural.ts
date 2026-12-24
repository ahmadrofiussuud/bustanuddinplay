import type { Question } from '../game/types';
import { TEMPLATE_CATALOG } from '../curriculum/catalog';
import type { QuestionTemplate } from '../curriculum/types';

export type GeneratedQuestion = Question & { parameters: { a: number; b: number }; familyId: string };

export function seededRandom(seed: number) {
  const value = Math.sin(seed * 12_989.8) * 43_758.5453;
  return value - Math.floor(value);
}

function integerInRange(seed: number, min: number, max: number) {
  return min + Math.floor(seededRandom(seed) * (max - min + 1));
}

export function getTemplate(templateId: string): QuestionTemplate {
  const template = TEMPLATE_CATALOG.find((item) => item.templateId === templateId);
  if (!template) throw new Error(`Unknown question template: ${templateId}`);
  return template;
}

/** Complete first procedural family: multiplication represented as equal groups. */
export function generateMultiplicationGroups(seed: number, template: QuestionTemplate = getTemplate('g3-b1-mult-groups-01')): GeneratedQuestion {
  const a = integerInRange(seed + 11, 2, 5);
  const b = integerInRange(seed + 29, 2, 10);
  const answer = a * b;
  const distractors: number[] = [];
  for (const candidate of [answer + b, Math.max(0, answer - a), answer + 2, answer + 3, answer + 4, Math.max(0, answer - 1)]) {
    if (candidate !== answer && !distractors.includes(candidate)) distractors.push(candidate);
    if (distractors.length === 3) break;
  }
  return {
    prompt: `Ada ${a} kotak. Setiap kotak berisi ${b} pensil. Berapa jumlah seluruh pensil?`,
    choices: [String(answer), ...distractors.map(String)],
    answer: 0,
    topic: template.topic,
    inputType: 'numeric',
    correctValue: String(answer),
    templateId: template.templateId,
    grade: template.grade,
    phase: template.phase,
    chapterId: template.chapterId,
    learningObjective: template.learningObjective,
    bloomLevel: template.bloomLevel,
    difficulty: template.difficulty,
    interactionType: template.interactionType,
    explanation: template.explanationPattern.replace('{a}', String(a)).replace('{b}', String(b)).replace('{answer}', String(answer)),
    estimatedSeconds: template.estimatedSeconds,
    gameCompatibility: template.gameCompatibility,
    parameters: { a, b },
    familyId: template.familyId,
  };
}

export function validateGeneratedQuestion(question: GeneratedQuestion) {
  const { a, b } = question.parameters;
  const expected = a * b;
  const numericAnswer = Number(question.correctValue);
  const distractors = question.choices.map(Number);
  return {
    valid: a >= 2 && a <= 5 && b >= 2 && b <= 10 && expected <= 50 && numericAnswer === expected && new Set(question.choices).size === question.choices.length && distractors.every(Number.isFinite),
    issues: [
      ...(a < 2 || a > 5 ? ['a outside constraint'] : []),
      ...(b < 2 || b > 10 ? ['b outside constraint'] : []),
      ...(expected > 50 ? ['answer exceeds constraint'] : []),
      ...(numericAnswer !== expected ? ['incorrect answer'] : []),
      ...(new Set(question.choices).size !== question.choices.length ? ['duplicate distractor'] : []),
    ],
  };
}

export function generateFairPair(seed: number) {
  const left = generateMultiplicationGroups(seed);
  const right = generateMultiplicationGroups(seed + 1_000);
  return { left, right, sameFamily: left.familyId === right.familyId, sameDifficulty: left.difficulty === right.difficulty, sameBloom: left.bloomLevel === right.bloomLevel, equalEstimatedTime: left.estimatedSeconds === right.estimatedSeconds };
}

export function generateGeneralChallengeQueue(grade: number, totalQuestions: number, seed: number) {
  const chapters = [`g${grade}-b1`, `g${grade}-b2`];
  return Array.from({ length: totalQuestions }, (_, index) => ({ chapterId: chapters[index % 2], order: index, seed: seed + index }));
}

export function summarizeQuestionBank() {
  return { actualTemplates: TEMPLATE_CATALOG.length, targetTemplates: 120, chapterCount: 12, validatedFamilies: ['multiplication-equal-groups'], pendingFamilies: ['all remaining families'] };
}
