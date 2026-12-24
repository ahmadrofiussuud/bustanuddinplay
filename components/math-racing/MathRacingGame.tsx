'use client';

import { memo, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { makeQuestion } from '../../lib/game/question-engine';
import { createRacingAttemptId, resolveRacingBatch, RACING_BATCH_WINDOW_MS, type RacingAttempt, type RacingDistance, type RacingOutcome, type RacingTeam } from '../../lib/game/racing-engine';
import type { Difficulty, Question } from '../../lib/game/types';

type HistoryEntry = { questionId: string; attemptId: string; correct: boolean; answeredAt: number };
type TeamState = { questionIndex: number; answerBuffer: string; submitted: boolean; feedback: 'correct' | 'wrong' | null; correctCount: number; incorrectCount: number; history: HistoryEntry[] };
const initialTeam = (questionIndex: number): TeamState => ({ questionIndex, answerBuffer: '', submitted: false, feedback: null, correctCount: 0, incorrectCount: 0, history: [] });

type Props = { grade: number; chapter: number; difficulty: Difficulty; duration: number; onBack: () => void; onFinish: () => void };

export function MathRacingGame({ grade, chapter, difficulty, duration, onBack, onFinish }: Props) {
  const [seconds, setSeconds] = useState(duration * 60);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(70);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [distances, setDistances] = useState<RacingDistance>({ blue: 0, red: 0 });
  const [outcome, setOutcome] = useState<RacingOutcome>(null);
  const [teams, setTeams] = useState<Record<RacingTeam, TeamState>>({ blue: initialTeam(0), red: initialTeam(1) });
  const pendingAttempts = useRef<RacingAttempt[]>([]);
  const processedIds = useRef(new Set<string>());
  const attemptSequence = useRef(0);
  const batchTimer = useRef<number | null>(null);
  const distancesRef = useRef<RacingDistance>({ blue: 0, red: 0 });
  const endedRef = useRef(false);

  const blueQuestion = useMemo(() => makeQuestion(grade, chapter, difficulty, teams.blue.questionIndex), [grade, chapter, difficulty, teams.blue.questionIndex]);
  const redQuestion = useMemo(() => makeQuestion(grade, chapter, difficulty, teams.red.questionIndex + 31), [grade, chapter, difficulty, teams.red.questionIndex]);
  const questions: Record<RacingTeam, Question> = { blue: blueQuestion, red: redQuestion };

  const flushBatch = useCallback((timeExpired = false) => {
    if (!pendingAttempts.current.length && !timeExpired) return null;
    const result = resolveRacingBatch(distancesRef.current, pendingAttempts.current, processedIds.current, timeExpired);
    result.acceptedAttempts.forEach((attempt) => processedIds.current.add(attempt.id));
    pendingAttempts.current = [];
    distancesRef.current = result.distances;
    setDistances(result.distances);
    if (result.outcome) { endedRef.current = true; setOutcome(result.outcome); }
    return result;
  }, []);

  const finishByTimeout = useCallback(() => { if (!endedRef.current) flushBatch(true); }, [flushBatch]);
  useEffect(() => {
    if (paused || outcome) return;
    const timer = window.setInterval(() => setSeconds((value) => {
      if (value <= 1) { window.clearInterval(timer); finishByTimeout(); return 0; }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [paused, outcome, finishByTimeout]);
  useEffect(() => () => { if (batchTimer.current) window.clearTimeout(batchTimer.current); }, []);

  const updateTeam = (team: RacingTeam, updater: (current: TeamState) => TeamState) => setTeams((current) => ({ ...current, [team]: updater(current[team]) }));
  const handleKey = (team: RacingTeam, key: string) => {
    if (paused || outcome || teams[team].submitted) return;
    updateTeam(team, (current) => {
      if (key === 'delete') return { ...current, answerBuffer: current.answerBuffer.slice(0, -1) };
      if (key === 'slash') return current.answerBuffer.includes('/') || !current.answerBuffer ? current : { ...current, answerBuffer: `${current.answerBuffer}/` };
      if (!/^\d$/.test(key) || current.answerBuffer.length >= 8) return current;
      return { ...current, answerBuffer: `${current.answerBuffer}${key}` };
    });
  };
  const isValid = (team: RacingTeam) => questions[team].inputType === 'fraction' ? /^\d+\/\d+$/.test(teams[team].answerBuffer) : /^\d+$/.test(teams[team].answerBuffer);
  const isAnswerCorrect = (question: Question, value: string) => {
    if (question.inputType === 'fraction') {
      const [sn, sd] = value.split('/').map(Number); const [cn, cd] = String(question.correctValue ?? '').split('/').map(Number);
      return sd > 0 && cd > 0 && sn * cd === cn * sd;
    }
    return Number(value) === Number(question.correctValue);
  };
  const submit = (team: RacingTeam) => {
    if (paused || outcome || teams[team].submitted || !isValid(team)) return;
    const question = questions[team]; const submittedValue = teams[team].answerBuffer; const correct = isAnswerCorrect(question, submittedValue);
    const attemptId = createRacingAttemptId(team, teams[team].questionIndex, ++attemptSequence.current);
    pendingAttempts.current.push({ id: attemptId, team, correct, submittedAt: performance.now(), questionIndex: teams[team].questionIndex });
    updateTeam(team, (state) => ({ ...state, submitted: true, feedback: correct ? 'correct' : 'wrong', history: [...state.history, { questionId: `${team}-${state.questionIndex}`, attemptId, correct, answeredAt: Date.now() }] }));
    if (!batchTimer.current) batchTimer.current = window.setTimeout(() => { batchTimer.current = null; flushBatch(); }, RACING_BATCH_WINDOW_MS);
    window.setTimeout(() => {
      if (endedRef.current) return;
      updateTeam(team, (state) => ({ ...state, questionIndex: state.questionIndex + 1, answerBuffer: '', submitted: false, feedback: null, correctCount: state.correctCount + (correct ? 1 : 0), incorrectCount: state.incorrectCount + (correct ? 0 : 1) }));
    }, 900);
  };
  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>, team: RacingTeam, key: string) => { event.preventDefault(); event.stopPropagation(); handleKey(team, key); };
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0'); const secs = (seconds % 60).toString().padStart(2, '0');

  return <main className="racing-game">
    <header className="racing-topbar">
      <button className="racing-back" onClick={onBack} aria-label="Kembali">Kembali</button>
      <div><h1>Math Racing</h1><small>Matematika - balapan simultan</small></div>
      <div className="racing-actions"><strong className="racing-timer">{mins}:{secs}</strong><button className="racing-tool" onClick={() => setPaused((value) => !value)}>{paused ? 'Lanjutkan' : 'Jeda'}</button><button className="racing-tool" onClick={() => document.documentElement.requestFullscreen?.()}>Fullscreen</button><button className="racing-tool" onClick={() => setMuted((value) => !value)}>{muted ? 'Suara mati' : 'Suara aktif'}</button><label className="racing-volume"><span>Vol</span><input aria-label="Volume" type="range" min="0" max="100" value={volume} onChange={(event) => setVolume(Number(event.target.value))} /></label><button className={`racing-tool ${reducedMotion ? 'active' : ''}`} onClick={() => setReducedMotion((value) => !value)}>{reducedMotion ? 'Motion rendah' : 'Motion penuh'}</button></div>
    </header>
    <section className="racing-board"><RacingTeamPanel team="blue" question={blueQuestion} state={teams.blue} paused={paused || !!outcome} onPointerDown={handlePointerDown} onSubmit={submit} /><RacingArena distances={distances} paused={paused} reducedMotion={reducedMotion} /><RacingTeamPanel team="red" question={redQuestion} state={teams.red} paused={paused || !!outcome} onPointerDown={handlePointerDown} onSubmit={submit} /></section>
    {paused && !outcome && <div className="racing-overlay"><div><h2>Balapan Dijeda</h2><p>Timer, input, dan kendaraan terkunci.</p><button className="racing-tool" onClick={() => setPaused(false)}>Lanjutkan</button><button className="racing-tool" onClick={onFinish}>Akhiri Sesi</button></div></div>}
    {outcome && <div className="racing-overlay"><div><h2>{outcome === 'draw' ? 'Hasil Seri' : outcome === 'blue' ? 'Tim Biru Menang' : 'Tim Merah Menang'}</h2><p>{seconds === 0 ? 'Waktu habis. Jarak tempuh terbesar menjadi penentu.' : 'Kendaraan mencapai garis finish.'}</p><button className="racing-tool" onClick={onFinish}>Selesai</button></div></div>}
  </main>;
}

const RacingArena = memo(function RacingArena({ distances, paused, reducedMotion }: { distances: RacingDistance; paused: boolean; reducedMotion: boolean }) {
  const blueCar = useRef<HTMLImageElement>(null); const redCar = useRef<HTMLImageElement>(null); const current = useRef<RacingDistance>({ blue: 0, red: 0 });
  useEffect(() => {
    const starts = { ...current.current }; const delta = { blue: distances.blue - starts.blue, red: distances.red - starts.red }; const duration = reducedMotion ? 0 : 650; const started = performance.now(); let frame = 0;
    const paint = (value: RacingDistance) => { current.current = value; if (blueCar.current) blueCar.current.style.left = `${value.blue}%`; if (redCar.current) redCar.current.style.left = `${value.red}%`; };
    const animate = (now: number) => { if (paused) return; const progress = duration === 0 ? 1 : Math.min(1, (now - started) / duration); const eased = 1 - Math.pow(1 - progress, 3); paint({ blue: starts.blue + delta.blue * eased, red: starts.red + delta.red * eased }); if (progress < 1) frame = requestAnimationFrame(animate); };
    frame = requestAnimationFrame(animate); return () => cancelAnimationFrame(frame);
  }, [distances.blue, distances.red, paused, reducedMotion]);
  return <section className="racing-arena-panel" aria-label="Arena Math Racing">
    <div className="racing-scene">
      <div className="racing-track">
        <div className="racing-start">START</div><div className="racing-finish">FINISH</div>
        {(['blue', 'red'] as const).map(team => (
          <div key={team} className={'racing-lane ' + team}>
            <img ref={team === 'blue' ? blueCar : redCar} className="racing-vehicle" draggable={false}
              src={'/assets/racing/vehicles/' + team + '.webp'} alt={team === 'blue' ? 'Mobil Tim Biru' : 'Mobil Tim Merah'} />
            <span>{distances[team]} / 100</span>
          </div>
        ))}
      </div>
    </div>
  </section>;
});

function RacingTeamPanel({ team, question, state, paused, onPointerDown, onSubmit }: { team: RacingTeam; question: Question; state: TeamState; paused: boolean; onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>, team: RacingTeam, key: string) => void; onSubmit: (team: RacingTeam) => void }) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'delete', '0', 'submit']; const submitValid = question.inputType === 'fraction' ? /^\d+\/\d+$/.test(state.answerBuffer) : /^\d+$/.test(state.answerBuffer);
  return <article className={`racing-team-panel ${team}`} data-testid={`${team}-racing-panel`}><div className="racing-team-heading"><span>{team === 'blue' ? 'B' : 'M'}</span><div><h2>Tim {team === 'blue' ? 'Biru' : 'Merah'}</h2><small>Soal mandiri - {state.correctCount} benar</small></div></div><div className="racing-question"><small>{question.topic} - Soal {state.questionIndex + 1}</small><strong>{question.prompt}</strong></div>{question.inputType === 'fraction' && <button className="racing-fraction" disabled={paused || state.submitted} onPointerDown={(event) => onPointerDown(event, team, 'slash')}>Tambahkan /</button>}<div className={`racing-display ${state.answerBuffer ? '' : 'empty'}`} aria-live="polite">{state.answerBuffer || 'Jawaban'}</div><div className="racing-keypad">{keys.map((key) => <button key={key} className={`${key === 'delete' ? 'delete' : ''} ${key === 'submit' ? 'submit' : ''}`} disabled={paused || state.submitted || (key === 'submit' && !submitValid)} onPointerDown={(event) => key === 'submit' ? (event.preventDefault(), onSubmit(team)) : onPointerDown(event, team, key)}>{key === 'delete' ? 'Hapus' : key === 'submit' ? 'Submit' : key}</button>)}</div><div className={`racing-feedback ${state.feedback || ''}`}>{state.feedback === 'correct' ? 'Benar! Kendaraan maju 10 unit.' : state.feedback === 'wrong' ? 'Belum tepat. Kendaraan tetap di tempat.' : ''}</div><div className="racing-history">Jawaban salah: {state.incorrectCount} - Riwayat: {state.history.length}</div></article>;
}
