import { PRODUCT_CURRICULUM } from '../curriculum/catalog';
import type { BloomLevel, Difficulty, GameCompatibility } from './types';

export type TowerTeam = 'blue' | 'red';
export type TowerShape = 'square' | 'rectangle' | 'triangle';
export type TowerChallengeKind = 'COUNT' | 'RECTANGLE' | 'AREA' | 'ARRAY' | 'PATTERN';
export type TowerOutcome = TowerTeam | 'draw' | null;
export type Cell = { x: number; y: number };

export type TowerObject = {
  id: string;
  shape: TowerShape;
  width: number;
  height: number;
  x: number;
  y: number;
  orientation: 0 | 90 | 180 | 270;
  occupiedCells: Cell[];
  color?: string;
};

export type TowerChallenge = {
  id: string;
  familyId: string;
  kind: TowerChallengeKind;
  grade: number;
  chapterId: string;
  phase: 'A' | 'B' | 'C';
  difficulty: Difficulty;
  bloomLevel: BloomLevel;
  gameCompatibility: GameCompatibility[];
  prompt: string;
  feedbackHint: string;
  targetCount?: number;
  targetShape?: TowerShape;
  targetWidth?: number;
  targetHeight?: number;
  targetArea?: number;
  targetRows?: number;
  targetColumns?: number;
  targetPattern?: string[];
  allowRotation?: boolean;
};

export type TowerWorkspaceState = {
  team: TowerTeam;
  objects: TowerObject[];
  selectedObjectId: string | null;
  undoHistory: TowerObject[][];
};

export type TowerScoreState = {
  score: number;
  level: number;
  attempts: number;
  firstTryCorrect: number;
  completedChallengeIds: string[];
};

export type TowerAttempt = {
  id: string;
  team: TowerTeam;
  challengeId: string;
  valid: boolean;
  submittedAt: number;
  firstTry: boolean;
  feedback: string;
};

export type TowerBatchResult = {
  scores: Record<TowerTeam, TowerScoreState>;
  acceptedAttempts: TowerAttempt[];
  validBlue: number;
  validRed: number;
  outcome: TowerOutcome;
};

export const TOWER_GRID_COLUMNS = 8;
export const TOWER_GRID_ROWS = 6;
export const TOWER_TARGET_LEVEL = 10;
export const TOWER_BATCH_WINDOW_MS = 150;
export const TOWER_SUBMIT_COOLDOWN_MS = 350;

const phaseForGrade = (grade: number): 'A' | 'B' | 'C' => grade <= 2 ? 'A' : grade <= 4 ? 'B' : 'C';
const seeded = (seed: number) => Math.abs(Math.sin(seed * 12_989.8) * 43_758.5453) % 1;

export function makeTowerChallengePair(grade: number, chapter: number, difficulty: Difficulty, index: number) {
  const curriculum = PRODUCT_CURRICULUM.filter((item) => item.grade === grade);
  const chapterRecord = curriculum[chapter === 1 ? 1 : 0] ?? curriculum[0] ?? PRODUCT_CURRICULUM[0];
  const phase = phaseForGrade(grade);
  const hardOffset = difficulty === 'Sulit' ? 1 : 0;
  const width = 2 + ((index + grade + hardOffset) % 3);
  const height = 2 + ((index + chapter + hardOffset) % 2);
  const kind: TowerChallengeKind = grade <= 2 ? 'COUNT' : grade === 3 && chapter === 0 ? 'ARRAY' : chapter === 1 ? 'RECTANGLE' : 'AREA';
  const common = { grade, chapterId: chapterRecord.chapterId, phase, difficulty, bloomLevel: phase === 'A' ? 'C2' as BloomLevel : 'C3' as BloomLevel, gameCompatibility: ['tower'] as GameCompatibility[], familyId: kind === 'ARRAY' ? 'array-equal-groups' : kind === 'RECTANGLE' ? 'filled-rectangle' : kind === 'COUNT' ? 'shape-count' : 'unit-area', allowRotation: true };
  const make = (team: TowerTeam): TowerChallenge => {
    const swapped = team === 'red';
    const w = swapped ? height : width;
    const h = swapped ? width : height;
    if (kind === 'COUNT') return { ...common, id: `tower-${grade}-${chapter}-${index}-${team}`, kind, targetCount: 3 + ((index + grade) % 3), targetShape: 'square', prompt: `Susun ${3 + ((index + grade) % 3)} persegi satuan di workspace.`, feedbackHint: 'Hitung jumlah persegi satuan tanpa ada yang tertinggal.' };
    if (kind === 'ARRAY') return { ...common, id: `tower-${grade}-${chapter}-${index}-${team}`, kind, targetRows: h, targetColumns: w, targetArea: w * h, prompt: `Buat array ${h} baris x ${w} kolom dengan balok satuan.`, feedbackHint: 'Setiap baris harus memiliki jumlah balok yang sama.' };
    if (kind === 'AREA') return { ...common, id: `tower-${grade}-${chapter}-${index}-${team}`, kind, targetArea: w * h, prompt: `Isi persegi panjang dengan luas ${w * h} kotak satuan.`, feedbackHint: 'Luas dihitung dari jumlah kotak satuan yang terisi.' };
    return { ...common, id: `tower-${grade}-${chapter}-${index}-${team}`, kind: 'RECTANGLE', targetWidth: w, targetHeight: h, targetArea: w * h, prompt: `Buat persegi panjang ${w} x ${h} dari balok satuan.`, feedbackHint: 'Susunan harus penuh, tanpa lubang, dan ukurannya sesuai.' };
  };
  return { blue: make('blue'), red: make('red') };
}

export function createUnitObject(id: string, color = '#2474df'): TowerObject {
  return { id, shape: 'square', width: 1, height: 1, x: 0, y: 0, orientation: 0, occupiedCells: [{ x: 0, y: 0 }], color };
}

export function createTowerWorkspace(team: TowerTeam): TowerWorkspaceState {
  return { team, objects: [], selectedObjectId: null, undoHistory: [] };
}

function cellsForObject(object: TowerObject): Cell[] {
  return object.occupiedCells.map((cell) => ({ x: object.x + cell.x, y: object.y + cell.y }));
}

export function getOccupiedCells(objects: TowerObject[]) {
  const cells = cellsForObject(objects[0] ?? createUnitObject('empty')).slice(objects.length ? 0 : 1);
  for (const object of objects.slice(1)) cells.push(...cellsForObject(object));
  return cells;
}

export function getPerimeter(objects: TowerObject[]) {
  const keys = new Set(getOccupiedCells(objects).map((cell) => `${cell.x},${cell.y}`));
  let perimeter = 0;
  for (const key of keys) {
    const [x, y] = key.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!keys.has(`${x + dx},${y + dy}`)) perimeter += 1;
  }
  return perimeter;
}

function filledRectangle(objects: TowerObject[], width: number, height: number, allowRotation: boolean) {
  const cells = getOccupiedCells(objects); const keys = new Set(cells.map((cell) => `${cell.x},${cell.y}`));
  const rotated = allowRotation && cells.length === width * height && cells.length > 0;
  const xs = cells.map((cell) => cell.x); const ys = cells.map((cell) => cell.y);
  const actualWidth = cells.length ? Math.max(...xs) - Math.min(...xs) + 1 : 0; const actualHeight = cells.length ? Math.max(...ys) - Math.min(...ys) + 1 : 0;
  const dimensionMatch = (actualWidth === width && actualHeight === height) || (rotated && actualWidth === height && actualHeight === width);
  if (!dimensionMatch || cells.length !== width * height) return false;
  for (let x = Math.min(...xs); x <= Math.max(...xs); x += 1) for (let y = Math.min(...ys); y <= Math.max(...ys); y += 1) if (!keys.has(`${x},${y}`)) return false;
  return true;
}

export function validateConstruction(challenge: TowerChallenge, objects: TowerObject[]) {
  const cells = getOccupiedCells(objects);
  const keys = cells.map((cell) => `${cell.x},${cell.y}`);
  if (!objects.length) return { valid: false, feedback: 'Workspace masih kosong.', area: 0, perimeter: 0 };
  if (new Set(keys).size !== keys.length) return { valid: false, feedback: 'Ada balok yang bertumpuk pada kotak yang sama.', area: 0, perimeter: 0 };
  if (cells.some((cell) => cell.x < 0 || cell.x >= TOWER_GRID_COLUMNS || cell.y < 0 || cell.y >= TOWER_GRID_ROWS)) return { valid: false, feedback: 'Ada balok di luar grid.', area: 0, perimeter: 0 };
  const area = cells.length; const perimeter = getPerimeter(objects);
  let valid = false; let feedback = challenge.feedbackHint;
  if (challenge.kind === 'COUNT') {
    valid = objects.length === challenge.targetCount && objects.every((object) => object.shape === challenge.targetShape);
    feedback = valid ? `Jumlah tepat: ${objects.length} persegi satuan.` : `Jumlah kotak belum sesuai. Targetnya ${challenge.targetCount}.`;
  } else if (challenge.kind === 'RECTANGLE') {
    valid = filledRectangle(objects, challenge.targetWidth ?? 1, challenge.targetHeight ?? 1, !!challenge.allowRotation);
    feedback = valid ? `Persegi panjang terbentuk. Luasnya ${area} kotak satuan dan kelilingnya ${perimeter} satuan.` : 'Susunan belum membentuk persegi panjang penuh tanpa lubang.';
  } else if (challenge.kind === 'ARRAY') {
    valid = filledRectangle(objects, challenge.targetColumns ?? 1, challenge.targetRows ?? 1, true);
    feedback = valid ? `Array tepat: ${challenge.targetRows} baris x ${challenge.targetColumns} kolom = ${area}.` : 'Setiap baris harus rapi dan memiliki jumlah balok yang sama.';
  } else if (challenge.kind === 'AREA') {
    valid = area === challenge.targetArea;
    feedback = valid ? `Luas tepat: ${area} kotak satuan.` : `Jumlah kotak belum sesuai. Target luasnya ${challenge.targetArea}.`;
  } else if (challenge.kind === 'PATTERN') {
    const pattern = objects.map((object) => object.color ?? '').join('|');
    valid = pattern === (challenge.targetPattern ?? []).join('|');
    feedback = valid ? 'Urutan pola sudah benar.' : 'Urutan pola belum benar.';
  }
  return { valid, feedback, area, perimeter };
}

export function moveTowerObject(workspace: TowerWorkspaceState, objectId: string, x: number, y: number): TowerWorkspaceState {
  const object = workspace.objects.find((item) => item.id === objectId); if (!object) return workspace;
  return { ...workspace, undoHistory: [...workspace.undoHistory, workspace.objects], objects: workspace.objects.map((item) => item.id === objectId ? { ...item, x, y } : item), selectedObjectId: objectId };
}

export function removeTowerObject(workspace: TowerWorkspaceState, objectId: string): TowerWorkspaceState {
  return { ...workspace, undoHistory: [...workspace.undoHistory, workspace.objects], objects: workspace.objects.filter((item) => item.id !== objectId), selectedObjectId: null };
}

export function undoTowerWorkspace(workspace: TowerWorkspaceState): TowerWorkspaceState {
  const previous = workspace.undoHistory.at(-1); if (!previous) return workspace;
  return { ...workspace, objects: previous, undoHistory: workspace.undoHistory.slice(0, -1), selectedObjectId: null };
}

export function resetTowerWorkspace(workspace: TowerWorkspaceState): TowerWorkspaceState {
  return { ...workspace, objects: [], undoHistory: [], selectedObjectId: null };
}

export function createTowerAttemptId(team: TowerTeam, challengeId: string, sequence: number) { return `tower-${team}-${challengeId}-${sequence}-${Date.now()}`; }

export function resolveTowerBatch(current: Record<TowerTeam, TowerScoreState>, attempts: TowerAttempt[], processedIds: Set<string>, targetLevel = TOWER_TARGET_LEVEL): TowerBatchResult {
  const unique = attempts.filter((attempt, index, list) => list.findIndex((candidate) => candidate.id === attempt.id) === index && !processedIds.has(attempt.id));
  const scores: Record<TowerTeam, TowerScoreState> = { blue: { ...current.blue, completedChallengeIds: [...current.blue.completedChallengeIds] }, red: { ...current.red, completedChallengeIds: [...current.red.completedChallengeIds] } };
  const acceptedAttempts: TowerAttempt[] = [];
  for (const attempt of unique) {
    const state = scores[attempt.team];
    const alreadyScored = state.completedChallengeIds.includes(attempt.challengeId);
    scores[attempt.team] = { ...state, attempts: state.attempts + 1 };
    if (attempt.valid && !alreadyScored) {
      scores[attempt.team] = { ...scores[attempt.team], score: state.score + 10, level: state.level + 1, firstTryCorrect: state.firstTryCorrect + (attempt.firstTry ? 1 : 0), completedChallengeIds: [...state.completedChallengeIds, attempt.challengeId] };
      acceptedAttempts.push(attempt);
    }
    processedIds.add(attempt.id);
  }
  const blueFinished = scores.blue.level >= targetLevel; const redFinished = scores.red.level >= targetLevel;
  return { scores, acceptedAttempts, validBlue: acceptedAttempts.filter((attempt) => attempt.team === 'blue').length, validRed: acceptedAttempts.filter((attempt) => attempt.team === 'red').length, outcome: blueFinished && redFinished ? 'draw' : blueFinished ? 'blue' : redFinished ? 'red' : null };
}

export function getTowerOutcome(scores: Record<TowerTeam, TowerScoreState>, timeExpired: boolean, targetLevel = TOWER_TARGET_LEVEL): TowerOutcome {
  if (scores.blue.level >= targetLevel && scores.red.level >= targetLevel) return 'draw';
  if (scores.blue.level >= targetLevel) return 'blue'; if (scores.red.level >= targetLevel) return 'red';
  if (!timeExpired) return null;
  return scores.blue.level === scores.red.level ? 'draw' : scores.blue.level > scores.red.level ? 'blue' : 'red';
}
