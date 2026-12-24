import type { Difficulty, Question } from './types';
import { generateMultiplicationGroups } from '../question-engine/procedural';

function seedRandom(seed: number) {
  const value = Math.sin(seed * 999) * 10000;
  return value - Math.floor(value);
}

/** Deterministic question generation keeps a replay reproducible without a backend. */
export function makeQuestion(grade: number, chapter: number, difficulty: Difficulty, index: number): Question {
  if (grade === 3 && chapter === 0 && difficulty === 'Mudah') return generateMultiplicationGroups(index + 3);
  const hard = difficulty === 'Sulit' ? 2 : difficulty === 'Sedang' ? 1 : 0;
  const variant = (index + grade + chapter * 3 + hard) % 6;
  const a = Math.max(2, grade + 2 + Math.floor(seedRandom(index + grade) * (8 + hard * 4)));
  const b = Math.max(2, grade + 1 + Math.floor(seedRandom(index + grade + 7) * (6 + hard * 3)));

  if (chapter === 1) {
    const denominator = [2, 4, 5, 10][variant % 4];
    const numerator = Math.min(denominator - 1, 1 + (variant % Math.max(1, denominator - 1)));
    return {
      prompt: `Pecahan yang ditunjukkan oleh ${numerator} dari ${denominator} bagian adalah ...`,
      choices: [
        `${numerator}/${denominator}`,
        `${Math.max(1, numerator - 1)}/${denominator}`,
        `${Math.min(denominator, numerator + 1)}/${denominator}`,
        `${denominator}/${numerator}`,
      ],
      answer: 0,
      topic: 'Pecahan',
      inputType: 'fraction',
      correctValue: `${numerator}/${denominator}`,
    };
  }

  const mode = variant % 3;
  const answer = mode === 0 ? a + b : mode === 1 ? a * b : a * b + a;
  const prompt = mode === 0 ? `${a} + ${b} = ...` : mode === 1 ? `${a} x ${b} = ...` : `${a} x ${b} + ${a} = ...`;
  return { prompt, choices: [answer, answer + a, Math.max(0, answer - b), answer + 2].map(String), answer: 0, topic: 'Operasi Hitung', inputType: 'numeric', correctValue: String(answer) };
}

export function isCorrectAnswer(question: Question, answerIndex: number) {
  return answerIndex === question.answer;
}
