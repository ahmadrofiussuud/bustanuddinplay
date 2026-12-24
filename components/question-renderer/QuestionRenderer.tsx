'use client';

import type { Question } from '../../lib/game/types';

export function QuestionRenderer({ question }: { question: Question }) {
  const type = question.interactionType || (question.inputType === 'fraction' ? 'FRACTION_INPUT' : 'NUMERIC_INPUT');
  return <div className={`question-renderer renderer-${type.toLowerCase()}`} data-question-type={type}>
    <small>{question.topic}</small>
    <strong>{question.prompt}</strong>
    {type === 'WORD_PROBLEM' && <p className="renderer-hint">Baca informasi penting, lalu tulis jawabanmu.</p>}
    {type === 'VISUAL_COUNTING' && <div className="renderer-visual-slot">Visual soal menunggu aset edukatif</div>}
    {type === 'MULTIPLE_CHOICE' && <div className="renderer-choice-note">Pilihan digunakan karena tujuan soal memerlukan perbandingan opsi.</div>}
    {type === 'ERROR_ANALYSIS' && <div className="renderer-choice-note">Pilih langkah yang perlu diperbaiki.</div>}
    {type === 'GRID_CONSTRUCTION' && <div className="renderer-grid-slot">Grid konstruksi menunggu renderer permainan.</div>}
    {question.explanation && <details><summary>Pembahasan</summary><p>{question.explanation}</p></details>}
  </div>;
}
