import { generateFairPair, generateGeneralChallengeQueue, generateMultiplicationGroups, summarizeQuestionBank } from '../../../lib/question-engine/procedural';
import { PRODUCT_CURRICULUM, TEMPLATE_CATALOG } from '../../../lib/curriculum/catalog';
import './style.css';

export default function QuestionBankPage() {
  if (process.env.NODE_ENV !== 'development') return <main className="question-bank-locked">Development-only question bank preview.</main>;
  const sample = generateMultiplicationGroups(20261224);
  const pair = generateFairPair(20261224);
  const queue = generateGeneralChallengeQueue(3, 20, 20261224);
  const summary = summarizeQuestionBank();
  return <main className="question-bank-page">
    <header><div><p> BUSTANUDDIN PLAY · PHASE 05</p><h1>Question Bank Preview</h1><span>Guru/developer review · procedural engine · no AI/API</span></div><strong>Draft curriculum · teacher validation required</strong></header>
    <section className="bank-summary"><div><b>{summary.actualTemplates}</b><span>template aktif</span></div><div><b>{summary.targetTemplates}</b><span>target MVP</span></div><div><b>{summary.chapterCount}</b><span>chapter product</span></div><div><b>1</b><span>family tervalidasi</span></div></section>
    <section className="bank-grid"><article className="bank-card"><h2>Template aktif</h2><p className="template-id">{TEMPLATE_CATALOG[0].templateId}</p><dl><dt>Materi</dt><dd>{TEMPLATE_CATALOG[0].topic}</dd><dt>Tujuan</dt><dd>{TEMPLATE_CATALOG[0].learningObjective}</dd><dt>Bloom</dt><dd>{TEMPLATE_CATALOG[0].bloomLevel}</dd><dt>Kesulitan</dt><dd>{TEMPLATE_CATALOG[0].difficulty}</dd><dt>Interaksi</dt><dd>{TEMPLATE_CATALOG[0].interactionType}</dd><dt>Game</dt><dd>{TEMPLATE_CATALOG[0].gameCompatibility.join(', ')}</dd></dl></article><article className="bank-card question-preview"><h2>Generated question</h2><span>{sample.topic} · {sample.parameters.a} kelompok × {sample.parameters.b} benda</span><strong>{sample.prompt}</strong><div className="answer-preview">Jawaban benar: {sample.correctValue}</div><p>{sample.explanation}</p></article></section>
    <section className="bank-card"><h2>Fairness pair</h2><div className="pair-grid"><div><small>Tim Biru</small><strong>{pair.left.prompt}</strong><em>Seeded variant · answer {pair.left.correctValue}</em></div><div><small>Tim Merah</small><strong>{pair.right.prompt}</strong><em>Seeded variant · answer {pair.right.correctValue}</em></div></div><p className="fairness-ok">Family sama: {String(pair.sameFamily)} · Difficulty sama: {String(pair.sameDifficulty)} · Bloom sama: {String(pair.sameBloom)} · Estimasi waktu sama: {String(pair.equalEstimatedTime)}</p></section>
    <section className="bank-card"><h2>General Challenge queue · Kelas 3 · 20 soal</h2><div className="queue">{queue.map((item) => <span key={item.order}>{item.order + 1}. {item.chapterId}</span>)}</div></section>
    <section className="bank-card"><h2>Curriculum mapping status</h2><div className="curriculum-table">{PRODUCT_CURRICULUM.map((chapter) => <div key={chapter.chapterId}><b>{chapter.chapterId}</b><span>Kelas {chapter.grade} · Fase {chapter.phase}</span><strong>{chapter.title}</strong><em>{chapter.validationStatus}</em></div>)}</div></section>
  </main>;
}
