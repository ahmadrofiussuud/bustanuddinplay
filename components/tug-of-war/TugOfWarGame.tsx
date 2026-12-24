'use client';
import { memo, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { isCorrectAnswer, makeQuestion } from '../../lib/game/question-engine';
import { createTugAttemptId, resolveTugBatch, TUG_BATCH_WINDOW_MS, type TugAttempt, type TugOutcome, type TugTeam } from '../../lib/game/tug-engine';
import type { Difficulty, Question } from '../../lib/game/types';

type TeamState = { questionIndex: number; answerBuffer: string; submitted: boolean; feedback: 'correct' | 'wrong' | 'locked' | null; correctCount: number; answeredCount: number };
const initialTeam = (questionIndex: number): TeamState => ({ questionIndex, answerBuffer: '', submitted: false, feedback: null, correctCount: 0, answeredCount: 0 });

export function TugOfWarGame({ grade, chapter, difficulty, duration, onBack, onFinish }: { grade: number; chapter: number; difficulty: Difficulty; duration: number; teamNames?: { blue: string; red: string }; onBack: () => void; onFinish: () => void }) {
  const [seconds, setSeconds] = useState(duration * 60); const [paused, setPaused] = useState(false); const [muted, setMuted] = useState(false); const [volume, setVolume] = useState(70); const [reducedMotion, setReducedMotion] = useState(false); const [ropePosition, setRopePosition] = useState(0); const [outcome, setOutcome] = useState<TugOutcome>(null); const [lastBatch, setLastBatch] = useState<{ correctLeft: number; correctRight: number } | null>(null);
  const [teams, setTeams] = useState<Record<TugTeam, TeamState>>({ blue: initialTeam(0), red: initialTeam(1) }); const pendingAttempts = useRef<TugAttempt[]>([]); const processedIds = useRef(new Set<string>()); const attemptSequence = useRef(0); const batchTimer = useRef<number | null>(null); const positionRef = useRef(0); const endedRef = useRef(false);
  const blueQuestion = useMemo(() => makeQuestion(grade, chapter, difficulty, teams.blue.questionIndex), [grade, chapter, difficulty, teams.blue.questionIndex]); const redQuestion = useMemo(() => makeQuestion(grade, chapter, difficulty, teams.red.questionIndex + 19), [grade, chapter, difficulty, teams.red.questionIndex]); const questions: Record<TugTeam, Question> = { blue: blueQuestion, red: redQuestion };
  const flushBatch = useCallback((timeExpired = false) => { if (!pendingAttempts.current.length && !timeExpired) return null; const result = resolveTugBatch(positionRef.current, pendingAttempts.current, processedIds.current, timeExpired); result.acceptedAttempts.forEach((attempt) => processedIds.current.add(attempt.id)); pendingAttempts.current = []; positionRef.current = result.position; setRopePosition(result.position); setLastBatch({ correctLeft: result.correctLeft, correctRight: result.correctRight }); if (result.outcome) { endedRef.current = true; setOutcome(result.outcome); } return result; }, []);
  const finishByTimeout = useCallback(() => { if (!endedRef.current) flushBatch(true); }, [flushBatch]);
  useEffect(() => { if (paused || outcome) return; const timer = window.setInterval(() => setSeconds((value) => { if (value <= 1) { window.clearInterval(timer); finishByTimeout(); return 0; } return value - 1; }), 1000); return () => window.clearInterval(timer); }, [paused, outcome, finishByTimeout]);
  useEffect(() => () => { if (batchTimer.current) window.clearTimeout(batchTimer.current); }, []);
  const updateTeam = (team: TugTeam, updater: (current: TeamState) => TeamState) => setTeams((current) => ({ ...current, [team]: updater(current[team]) }));
  const handleKey = (team: TugTeam, key: string) => { if (paused || outcome || teams[team].submitted) return; updateTeam(team, (current) => { if (key === 'delete') return { ...current, answerBuffer: current.answerBuffer.slice(0, -1) }; if (key === 'slash') return current.answerBuffer.includes('/') || !current.answerBuffer ? current : { ...current, answerBuffer: `${current.answerBuffer}/` }; if (!/^\d$/.test(key) || current.answerBuffer.length >= 8) return current; return { ...current, answerBuffer: `${current.answerBuffer}${key}` }; }); };
  const isValid = (team: TugTeam) => questions[team].inputType === 'fraction' ? /^\d+\/\d+$/.test(teams[team].answerBuffer) : /^\d+$/.test(teams[team].answerBuffer);
  const submit = (team: TugTeam) => { if (paused || outcome || teams[team].submitted || !isValid(team)) return; const question = questions[team]; const value = teams[team].answerBuffer; const correct = question.inputType === 'fraction' ? value === question.correctValue : isCorrectAnswer({ ...question, answer: 0 }, Number(value) === Number(question.correctValue) ? 0 : 1); const attempt: TugAttempt = { id: createTugAttemptId(team, teams[team].questionIndex, ++attemptSequence.current), team, correct, submittedAt: performance.now(), questionIndex: teams[team].questionIndex }; pendingAttempts.current.push(attempt); updateTeam(team, (state) => ({ ...state, submitted: true, feedback: correct ? 'correct' : 'wrong', answeredCount: state.answeredCount + 1 })); if (!batchTimer.current) batchTimer.current = window.setTimeout(() => { batchTimer.current = null; flushBatch(); }, TUG_BATCH_WINDOW_MS); window.setTimeout(() => { if (!endedRef.current) updateTeam(team, (state) => ({ ...state, questionIndex: state.questionIndex + 1, answerBuffer: '', submitted: false, feedback: null, correctCount: state.correctCount + (correct ? 1 : 0) })); }, 1000); };
  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>, team: TugTeam, key: string) => { event.preventDefault(); event.stopPropagation(); handleKey(team, key); }; const mins = Math.floor(seconds / 60).toString().padStart(2, '0'); const secs = (seconds % 60).toString().padStart(2, '0');
  return <main className="tug-game"><header className="tug-topbar"><button className="tug-back" onClick={onBack} aria-label="Kembali">&lt;</button><div><h1>Tarik Tambang</h1><small>Matematika - duel dua tim</small></div><div className="tug-top-actions"><strong className="tug-timer">{mins}:{secs}</strong><button className="tug-tool" onClick={() => setPaused((value) => !value)}>{paused ? 'Lanjutkan' : 'Jeda'}</button><button className="tug-tool" onClick={() => document.documentElement.requestFullscreen?.()}>Fullscreen</button><button className="tug-tool" onClick={() => setMuted((value) => !value)}>{muted ? 'Suara mati' : 'Suara aktif'}</button><label className="tug-volume">Vol <input aria-label="Volume" type="range" min="0" max="100" value={volume} onChange={(event) => setVolume(Number(event.target.value))} /></label><button className={`tug-tool ${reducedMotion ? 'active' : ''}`} onClick={() => setReducedMotion((value) => !value)}>{reducedMotion ? 'Motion rendah' : 'Motion penuh'}</button></div></header><section className="tug-board"><TeamPanel team="blue" question={blueQuestion} state={teams.blue} paused={paused || !!outcome} onPointerDown={handlePointerDown} onSubmit={submit} /><TugArenaScene ropePosition={ropePosition} paused={paused} reducedMotion={reducedMotion} lastBatch={lastBatch} /><TeamPanel team="red" question={redQuestion} state={teams.red} paused={paused || !!outcome} onPointerDown={handlePointerDown} onSubmit={submit} /></section>{paused && !outcome && <Overlay title="Permainan Dijeda" text="Timer, input, dan animasi terkunci." onResume={() => setPaused(false)} onFinish={onFinish} />}{outcome && <Overlay title={outcome === 'draw' ? 'Seri!' : outcome === 'blue' ? 'Tim Biru Menang!' : 'Tim Merah Menang!'} text={seconds === 0 ? 'Batch jawaban terakhir sudah diproses.' : 'Posisi tali mencapai batas kemenangan.'} onFinish={onFinish} />}</main>;
}

function Overlay({ title, text, onResume, onFinish }: { title: string; text: string; onResume?: () => void; onFinish: () => void }) { return <div className="tug-paused"><div className="tug-paused-card"><h2>{title}</h2><p>{text}</p>{onResume && <button className="tug-tool" onClick={onResume}>Lanjutkan</button>}<button className="tug-tool" onClick={onFinish}>Selesai</button></div></div>; }

const TugArenaScene = memo(function TugArenaScene({ ropePosition, paused, reducedMotion, lastBatch }: {
  ropePosition: number;
  paused: boolean;
  reducedMotion: boolean;
  lastBatch: { correctLeft: number; correctRight: number } | null;
}) {
  const group = useRef<HTMLDivElement>(null);
  const visual = useRef(0);
  useEffect(() => {
    const element = group.current;
    if (!element || paused) return;
    const start = visual.current;
    const delta = ropePosition - start;
    const started = performance.now();
    let frame: number;
    function paint(now: number) {
      const t = reducedMotion || !delta ? 1 : Math.min(1, Math.max(0, (now - started) / 520));
      visual.current = start + delta * t * t * (3 - 2 * t);
      element!.style.transform = 'translateX(' + visual.current * .08 + '%)';
      if (t < 1) frame = requestAnimationFrame(paint);
    }
    frame = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(frame);
  }, [ropePosition, paused, reducedMotion]);

  const message = lastBatch?.correctLeft && lastBatch.correctRight ? 'Kedua tim sama kuat!'
    : ropePosition === 0 ? 'Tali seimbang' : 'Tim ' + (ropePosition < 0 ? 'Biru' : 'Merah') + ' unggul ' + Math.abs(ropePosition / 10) + ' tarikan';
  return <section className="duel-field" aria-label="Arena Tarik Tambang">
    <div className="duel-status" aria-live="polite">{message}</div>
    <div className="duel-lines" aria-hidden="true" />
    <div className="duel-group" ref={group}>
      <img draggable={false} src="/assets/tug-of-war/characters/duel.webp" width="1536" height="468"
        alt="Tiga siswa Tim Biru di kiri dan tiga siswa Tim Merah di kanan saling menarik satu tali berpita kuning" />
    </div>
    <div className="duel-guide">Tarik pita kuning melewati garis timmu!</div>
  </section>;
});

function TeamPanel({ team, question, state, paused, onPointerDown, onSubmit }: { team: TugTeam; question: Question; state: TeamState; paused: boolean; onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>, team: TugTeam, key: string) => void; onSubmit: (team: TugTeam) => void }) { const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'delete', '0', 'submit']; const submitValid = question.inputType === 'fraction' ? /^\d+\/\d+$/.test(state.answerBuffer) : /^\d+$/.test(state.answerBuffer); return <article data-testid={`${team}-answer-panel`} className={`tug-team-panel ${team}`}><div className="tug-team-heading"><span className="tug-team-symbol">{team === 'blue' ? 'B' : 'M'}</span><div><h2>Tim {team === 'blue' ? 'Biru' : 'Merah'}</h2><small>{team === 'blue' ? 'Kelompok 1' : 'Kelompok 2'} - soal mandiri</small></div></div><div className="tug-question"><small>{question.topic} - Soal {state.questionIndex + (team === 'blue' ? 1 : 0)}</small><strong>{question.prompt}</strong></div>{question.inputType === 'fraction' && <button className="tug-fraction-key" disabled={paused || state.submitted} onPointerDown={(event) => onPointerDown(event, team, 'slash')}>Tambahkan /</button>}<div className={`tug-answer-display ${state.answerBuffer ? '' : 'empty'}`}>{state.answerBuffer || 'Jawaban'}</div><div className="tug-keypad">{keys.map((key) => <button key={key} className={`tug-key ${key === 'delete' ? 'delete' : ''} ${key === 'submit' ? 'submit' : ''}`} disabled={paused || state.submitted || (key === 'submit' && !submitValid)} onPointerDown={(event) => key === 'submit' ? (event.preventDefault(), onSubmit(team)) : onPointerDown(event, team, key)}>{key === 'delete' ? 'Hapus' : key === 'submit' ? 'Submit' : key}</button>)}</div><div className={`tug-team-feedback ${state.feedback || ''}`}>{state.feedback === 'correct' ? 'Benar! Ayo tarik!' : state.feedback === 'wrong' ? 'Belum tepat. Ayo coba lagi!' : ''}</div><div className="tug-correct-count">Jawaban benar: {state.correctCount}</div></article>; }
