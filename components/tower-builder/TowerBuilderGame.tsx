'use client';

import { memo, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createTowerAttemptId, createTowerWorkspace, createUnitObject, getOccupiedCells, makeTowerChallengePair, moveTowerObject, removeTowerObject, resetTowerWorkspace, resolveTowerBatch, TOWER_BATCH_WINDOW_MS, TOWER_GRID_COLUMNS, TOWER_GRID_ROWS, TOWER_SUBMIT_COOLDOWN_MS, TOWER_TARGET_LEVEL, undoTowerWorkspace, validateConstruction, type TowerChallenge, type TowerObject, type TowerOutcome, type TowerScoreState, type TowerTeam, type TowerWorkspaceState } from '../../lib/game/tower-engine';
import type { Difficulty } from '../../lib/game/types';

type DragState = { pointerId: number; objectId: string; originX: number; originY: number };
type TeamState = { challengeIndex: number; challenge: TowerChallenge; workspace: TowerWorkspaceState; score: TowerScoreState; selectedPalette: 'square' | 'rectangle'; submitted: boolean; feedback: string; feedbackTone: 'neutral' | 'good' | 'bad'; challengeAttempts: number; lastSubmittedAt: number; drag: DragState | null };
type Props = { grade: number; chapter: number; difficulty: Difficulty; duration: number; onBack: () => void; onFinish: () => void };

const initialScore = (): TowerScoreState => ({ score: 0, level: 0, attempts: 0, firstTryCorrect: 0, completedChallengeIds: [] });
const makeTeamState = (team: TowerTeam, challenge: TowerChallenge): TeamState => ({ challengeIndex: 0, challenge, workspace: createTowerWorkspace(team), score: initialScore(), selectedPalette: 'square', submitted: false, feedback: '', feedbackTone: 'neutral', challengeAttempts: 0, lastSubmittedAt: 0, drag: null });
const teamColor = (team: TowerTeam) => team === 'blue' ? '#2474df' : '#e94e63';

export function TowerBuilderGame({ grade, chapter, difficulty, duration, onBack, onFinish }: Props) {
  const [seconds, setSeconds] = useState(duration * 60);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(70);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [outcome, setOutcome] = useState<TowerOutcome>(null);
  const [teams, setTeams] = useState<Record<TowerTeam, TeamState>>(() => { const pair = makeTowerChallengePair(grade, chapter, difficulty, 0); return { blue: makeTeamState('blue', pair.blue), red: makeTeamState('red', pair.red) }; });
  const challenges = useMemo(() => ({ blue: Array.from({ length: 30 }, (_, index) => makeTowerChallengePair(grade, chapter, difficulty, index).blue), red: Array.from({ length: 30 }, (_, index) => makeTowerChallengePair(grade, chapter, difficulty, index).red) }), [grade, chapter, difficulty]);
  const scoresRef = useRef<Record<TowerTeam, TowerScoreState>>({ blue: initialScore(), red: initialScore() });
  const pendingAttempts = useRef<import('../../lib/game/tower-engine').TowerAttempt[]>([]);
  const processedIds = useRef(new Set<string>());
  const attemptSequence = useRef(0);
  const batchTimer = useRef<number | null>(null);
  const endedRef = useRef(false);

  const flushBatch = useCallback(() => {
    if (!pendingAttempts.current.length) return;
    const result = resolveTowerBatch(scoresRef.current, pendingAttempts.current, processedIds.current);
    pendingAttempts.current = [];
    scoresRef.current = result.scores;
    setTeams((current) => ({ blue: { ...current.blue, score: result.scores.blue, submitted: current.blue.submitted }, red: { ...current.red, score: result.scores.red, submitted: current.red.submitted } }));
    if (result.outcome) { endedRef.current = true; setOutcome(result.outcome); }
    for (const accepted of result.acceptedAttempts) {
      window.setTimeout(() => {
        if (endedRef.current) return;
        setTeams((current) => {
          const state = current[accepted.team]; const nextIndex = state.challengeIndex + 1;
          return { ...current, [accepted.team]: { ...state, challengeIndex: nextIndex, challenge: challenges[accepted.team][nextIndex] ?? state.challenge, workspace: resetTowerWorkspace(state.workspace), submitted: false, feedback: accepted.feedback, feedbackTone: 'good', challengeAttempts: 0, lastSubmittedAt: 0, drag: null } };
        });
      }, reducedMotion ? 0 : 700);
    }
  }, [challenges, reducedMotion]);

  const finishByTimeout = useCallback(() => {
    if (endedRef.current) return;
    flushBatch();
    const scoreState = scoresRef.current;
    const result = scoreState.blue.level === scoreState.red.level ? 'draw' : scoreState.blue.level > scoreState.red.level ? 'blue' : 'red';
    endedRef.current = true; setOutcome(result);
  }, [flushBatch]);

  useEffect(() => {
    if (paused || outcome) return;
    const timer = window.setInterval(() => setSeconds((value) => { if (value <= 1) { window.clearInterval(timer); finishByTimeout(); return 0; } return value - 1; }), 1000);
    return () => window.clearInterval(timer);
  }, [paused, outcome, finishByTimeout]);
  useEffect(() => () => { if (batchTimer.current) window.clearTimeout(batchTimer.current); }, []);

  const updateTeam = (team: TowerTeam, updater: (state: TeamState) => TeamState) => setTeams((current) => ({ ...current, [team]: updater(current[team]) }));
  const canPlace = (objects: TowerObject[], candidate: TowerObject) => {
    const candidateCells = getOccupiedCells([candidate]); const otherCells = getOccupiedCells(objects.filter((object) => object.id !== candidate.id));
    if (candidateCells.some((cell) => cell.x < 0 || cell.y < 0 || cell.x >= TOWER_GRID_COLUMNS || cell.y >= TOWER_GRID_ROWS)) return false;
    const occupied = new Set(otherCells.map((cell) => `${cell.x},${cell.y}`));
    return candidateCells.every((cell) => !occupied.has(`${cell.x},${cell.y}`));
  };
  const firstLegalPosition = (objects: TowerObject[], object: TowerObject) => { for (let y = 0; y < TOWER_GRID_ROWS; y += 1) for (let x = 0; x < TOWER_GRID_COLUMNS; x += 1) if (canPlace(objects, { ...object, x, y })) return { x, y }; return null; };
  const makePaletteObject = (team: TowerTeam, kind: 'square' | 'rectangle') => kind === 'square' ? createUnitObject(`${team}-block-${Date.now()}-${Math.random()}`, teamColor(team)) : { ...createUnitObject(`${team}-bar-${Date.now()}-${Math.random()}`, teamColor(team)), id: `${team}-bar-${Date.now()}-${Math.random()}`, shape: 'rectangle' as const, width: 2, occupiedCells: [{ x: 0, y: 0 }, { x: 1, y: 0 }] };
  const tapPlace = (team: TowerTeam, kind: 'square' | 'rectangle') => {
    if (paused || outcome || teams[team].submitted) return;
    updateTeam(team, (state) => { const object = makePaletteObject(team, kind); const position = firstLegalPosition(state.workspace.objects, object); if (!position) return { ...state, feedback: 'Grid penuh. Hapus atau ubah susunan terlebih dahulu.', feedbackTone: 'bad' }; const placed = { ...object, ...position }; return { ...state, workspace: { ...state.workspace, undoHistory: [...state.workspace.undoHistory, state.workspace.objects], objects: [...state.workspace.objects, placed], selectedObjectId: placed.id }, selectedPalette: kind }; });
  };
  const getDropPosition = (event: ReactPointerEvent<HTMLElement>, object: TowerObject) => { const grid = event.currentTarget.closest('[data-tower-grid]') as HTMLElement | null; if (!grid) return { x: object.x, y: object.y }; const rect = grid.getBoundingClientRect(); const cellWidth = rect.width / TOWER_GRID_COLUMNS; const cellHeight = rect.height / TOWER_GRID_ROWS; return { x: Math.round((event.clientX - rect.left) / cellWidth - object.width / 2), y: Math.round((event.clientY - rect.top) / cellHeight - object.height / 2) }; };
  const beginDrag = (team: TowerTeam, event: ReactPointerEvent<HTMLDivElement>, object: TowerObject) => { if (paused || outcome || teams[team].submitted) return; event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); updateTeam(team, (state) => ({ ...state, workspace: { ...state.workspace, selectedObjectId: object.id }, drag: { pointerId: event.pointerId, objectId: object.id, originX: object.x, originY: object.y } })); };
  const moveDrag = (team: TowerTeam, event: ReactPointerEvent<HTMLDivElement>) => { const state = teams[team]; if (!state.drag || state.drag.pointerId !== event.pointerId) return; const object = state.workspace.objects.find((item) => item.id === state.drag?.objectId); if (!object) return; const position = getDropPosition(event, object); updateTeam(team, (current) => ({ ...current, workspace: { ...current.workspace, objects: current.workspace.objects.map((item) => item.id === object.id ? { ...item, ...position } : item) } })); };
  const endDrag = (team: TowerTeam, event: ReactPointerEvent<HTMLDivElement>, cancelled = false) => { const state = teams[team]; if (!state.drag || state.drag.pointerId !== event.pointerId) return; const object = state.workspace.objects.find((item) => item.id === state.drag?.objectId); if (!object) return; const valid = !cancelled && canPlace(state.workspace.objects, object); updateTeam(team, (current) => { if (valid) return { ...current, workspace: { ...current.workspace, undoHistory: [...current.workspace.undoHistory, current.workspace.objects.map((item) => item.id === object.id ? { ...item, x: state.drag!.originX, y: state.drag!.originY } : item)] }, drag: null }; return { ...current, workspace: { ...current.workspace, objects: current.workspace.objects.map((item) => item.id === object.id ? { ...item, x: state.drag!.originX, y: state.drag!.originY } : item) }, feedback: 'Posisi tidak valid. Balok dikembalikan ke posisi legal sebelumnya.', feedbackTone: 'bad', drag: null }; }); };
  const rotateSelected = (team: TowerTeam) => updateTeam(team, (state) => { const selected = state.workspace.objects.find((object) => object.id === state.workspace.selectedObjectId); if (!selected) return state; const rotated = selected.shape === 'rectangle' ? { ...selected, width: selected.height, height: selected.width, orientation: ((selected.orientation + 90) % 360) as 0 | 90 | 180 | 270, occupiedCells: selected.occupiedCells.map((cell) => ({ x: cell.y, y: cell.x })) } : selected; return canPlace(state.workspace.objects, rotated) ? { ...state, workspace: { ...state.workspace, objects: state.workspace.objects.map((object) => object.id === selected.id ? rotated : object), undoHistory: [...state.workspace.undoHistory, state.workspace.objects] } } : { ...state, feedback: 'Rotasi tidak muat pada posisi ini.', feedbackTone: 'bad' }; });
  const removeSelected = (team: TowerTeam) => updateTeam(team, (state) => state.workspace.selectedObjectId ? { ...state, workspace: removeTowerObject(state.workspace, state.workspace.selectedObjectId) } : state);
  const undo = (team: TowerTeam) => updateTeam(team, (state) => ({ ...state, workspace: undoTowerWorkspace(state.workspace) }));
  const reset = (team: TowerTeam) => updateTeam(team, (state) => ({ ...state, workspace: resetTowerWorkspace(state.workspace), feedback: '', feedbackTone: 'neutral' }));
  const submit = (team: TowerTeam) => {
    const state = teams[team]; if (paused || outcome || state.submitted) return; const now = performance.now(); if (state.drag || now - state.lastSubmittedAt < TOWER_SUBMIT_COOLDOWN_MS) return;
    const validation = validateConstruction(state.challenge, state.workspace.objects); const attemptId = createTowerAttemptId(team, state.challenge.id, ++attemptSequence.current); const attempt = { id: attemptId, team, challengeId: state.challenge.id, valid: validation.valid, submittedAt: now, firstTry: state.challengeAttempts === 0, feedback: validation.feedback } as import('../../lib/game/tower-engine').TowerAttempt;
    pendingAttempts.current.push(attempt); updateTeam(team, (current) => ({ ...current, submitted: true, lastSubmittedAt: now, challengeAttempts: current.challengeAttempts + 1, feedback: validation.feedback, feedbackTone: validation.valid ? 'good' : 'bad' }));
    if (!batchTimer.current) batchTimer.current = window.setTimeout(() => { batchTimer.current = null; flushBatch(); }, TOWER_BATCH_WINDOW_MS);
    if (!validation.valid) window.setTimeout(() => { if (!endedRef.current) updateTeam(team, (current) => ({ ...current, submitted: false })); }, TOWER_SUBMIT_COOLDOWN_MS);
  };
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0'); const secs = (seconds % 60).toString().padStart(2, '0');
  return <main className="tower-game"><header className="tower-topbar"><button className="tower-tool" onClick={onBack}>Kembali</button><div><h1>Tower Builder</h1><small>Konstruksi matematika real-time</small></div><div className="tower-actions"><strong>{mins}:{secs}</strong><button className="tower-tool" onClick={() => setPaused((value) => !value)}>{paused ? 'Lanjutkan' : 'Jeda'}</button><button className="tower-tool" onClick={() => document.documentElement.requestFullscreen?.()}>Fullscreen</button><button className="tower-tool" onClick={() => setMuted((value) => !value)}>{muted ? 'Suara mati' : 'Suara aktif'}</button><label className="tower-volume">Vol <input aria-label="Volume" type="range" min="0" max="100" value={volume} onChange={(event) => setVolume(Number(event.target.value))} /></label><button className={`tower-tool ${reducedMotion ? 'active' : ''}`} onClick={() => setReducedMotion((value) => !value)}>{reducedMotion ? 'Motion rendah' : 'Motion penuh'}</button></div></header><section className="tower-board"><TowerWorkspace team="blue" state={teams.blue} paused={paused || !!outcome} onTapPlace={tapPlace} onBeginDrag={beginDrag} onMoveDrag={moveDrag} onEndDrag={endDrag} onRotate={rotateSelected} onRemove={removeSelected} onUndo={undo} onReset={reset} onSubmit={submit} /><TowerArena teams={teams} reducedMotion={reducedMotion} /><TowerWorkspace team="red" state={teams.red} paused={paused || !!outcome} onTapPlace={tapPlace} onBeginDrag={beginDrag} onMoveDrag={moveDrag} onEndDrag={endDrag} onRotate={rotateSelected} onRemove={removeSelected} onUndo={undo} onReset={reset} onSubmit={submit} /></section>{paused && !outcome && <div className="tower-overlay"><div><h2>Konstruksi Dijeda</h2><p>Timer, pointer, workspace, dan animasi terkunci.</p><button className="tower-tool" onClick={() => setPaused(false)}>Lanjutkan</button><button className="tower-tool" onClick={onFinish}>Akhiri Sesi</button></div></div>}{outcome && <div className="tower-overlay"><div><h2>{outcome === 'draw' ? 'Hasil Seri' : outcome === 'blue' ? 'Tim Biru Menang' : 'Tim Merah Menang'}</h2><p>{seconds === 0 ? 'Waktu habis. Level menara aktual menjadi penentu.' : 'Target level menara tercapai.'}</p><button className="tower-tool" onClick={onFinish}>Selesai</button></div></div>}</main>;
}

function TowerWorkspace({ team, state, paused, onTapPlace, onBeginDrag, onMoveDrag, onEndDrag, onRotate, onRemove, onUndo, onReset, onSubmit }: { team: TowerTeam; state: TeamState; paused: boolean; onTapPlace: (team: TowerTeam, kind: 'square' | 'rectangle') => void; onBeginDrag: (team: TowerTeam, event: ReactPointerEvent<HTMLDivElement>, object: TowerObject) => void; onMoveDrag: (team: TowerTeam, event: ReactPointerEvent<HTMLDivElement>) => void; onEndDrag: (team: TowerTeam, event: ReactPointerEvent<HTMLDivElement>, cancelled?: boolean) => void; onRotate: (team: TowerTeam) => void; onRemove: (team: TowerTeam) => void; onUndo: (team: TowerTeam) => void; onReset: (team: TowerTeam) => void; onSubmit: (team: TowerTeam) => void }) {
  return <article className={`tower-workspace ${team}`} data-testid={`${team}-tower-workspace`}><div className="tower-team-heading"><span>{team === 'blue' ? 'B' : 'M'}</span><div><h2>Tim {team === 'blue' ? 'Biru' : 'Merah'}</h2><small>Level {state.score.level}/{TOWER_TARGET_LEVEL} - Skor {state.score.score}</small></div></div><div className="tower-challenge"><small>Tantangan {state.challengeIndex + 1}</small><strong>{state.challenge.prompt}</strong></div><div className="tower-grid" data-tower-grid>{Array.from({ length: TOWER_GRID_COLUMNS * TOWER_GRID_ROWS }, (_, index) => <i key={index} />)}{state.workspace.objects.map((object) => <div key={object.id} className={`tower-object ${object.shape} ${state.workspace.selectedObjectId === object.id ? 'selected' : ''}`} style={{ left: `${object.x * 12.5}%`, top: `${object.y * 16.6667}%`, width: `${object.width * 12.5}%`, height: `${object.height * 16.6667}%`, background: object.color }} onPointerDown={(event) => onBeginDrag(team, event, object)} onPointerMove={(event) => onMoveDrag(team, event)} onPointerUp={(event) => onEndDrag(team, event)} onPointerCancel={(event) => onEndDrag(team, event, true)}></div>)}</div><div className="tower-palette"><button disabled={paused} onPointerDown={(event) => { event.preventDefault(); onTapPlace(team, 'square'); }}>Kotak satuan</button><button disabled={paused} onPointerDown={(event) => { event.preventDefault(); onTapPlace(team, 'rectangle'); }}>Balok 2x1</button></div><div className="tower-controls"><button disabled={paused || !state.workspace.selectedObjectId} onClick={() => onRotate(team)}>Putar</button><button disabled={paused || !state.workspace.selectedObjectId} onClick={() => onRemove(team)}>Hapus</button><button disabled={paused} onClick={() => onUndo(team)}>Undo</button><button disabled={paused} onClick={() => onReset(team)}>Reset</button></div><button className="tower-submit" disabled={paused || state.submitted} onClick={() => onSubmit(team)}>Periksa susunan</button><div className={`tower-feedback ${state.feedbackTone}`}>{state.feedback}</div><div className="tower-history">Percobaan: {state.score.attempts} - Benar percobaan pertama: {state.score.firstTryCorrect}</div></article>;
}

const TowerArena = memo(function TowerArena({ teams, reducedMotion }: { teams: Record<TowerTeam, TeamState>; reducedMotion: boolean }) { return <section className="tower-arena" aria-label="Arena progres menara"><div className="tower-arena-title">Bangun menara 10 lantai!</div><div className="tower-view"><TowerVisual team="blue" level={teams.blue.score.level} reducedMotion={reducedMotion} /><div className="tower-center-rule">VS</div><TowerVisual team="red" level={teams.red.score.level} reducedMotion={reducedMotion} /></div><div className="tower-target">Satu susunan benar menambah satu lantai.</div></section>; });
function TowerVisual({ team, level, reducedMotion }: { team: TowerTeam; level: number; reducedMotion: boolean }) { return <div className={`tower-visual ${team}`}><strong>Tim {team === 'blue' ? 'Biru' : 'Merah'}</strong><div className="tower-stack">{Array.from({ length: Math.min(level, TOWER_TARGET_LEVEL) }, (_, index) => <i key={index} className={!reducedMotion && index === level - 1 ? 'tower-bounce' : ''} aria-label={`Lantai ${index + 1}`}>{index + 1}</i>)}</div><span>Level {level}</span></div>; }
