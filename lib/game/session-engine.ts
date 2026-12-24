import type { Difficulty, GameId, GameSession, Team } from './types';
import { clampGameplayMinutes } from './session-timer';

const TEAM_NAMES = ['Tim Garuda', 'Tim Cendekia', 'Tim Pancasila', 'Tim Satria'];
const TEAM_COLORS = ['#2563eb', '#ef4444', '#8b5cf6', '#16a34a'];

export function createTeams(count: number): Team[] {
  return Array.from({ length: count }, (_, index) => ({
    name: TEAM_NAMES[index],
    color: TEAM_COLORS[index],
    score: 0,
    correct: 0,
    answered: 0,
    distance: 0,
    blocks: 0,
  }));
}

export function createSession(input: { game: GameId; grade: number; chapter: number; difficulty: Difficulty; durationMinutes: number; teamCount: number }): GameSession {
  const durationSeconds = clampGameplayMinutes(input.durationMinutes) * 60;
  return {
    game: input.game,
    grade: input.grade,
    chapter: input.chapter,
    difficulty: input.difficulty,
    durationSeconds,
    remainingSeconds: durationSeconds,
    status: 'running',
    questionIndex: 0,
    teams: createTeams(input.teamCount),
  };
}

export function tickSession(session: GameSession): GameSession {
  if (session.status !== 'running') return session;
  const remainingSeconds = Math.max(0, session.remainingSeconds - 1);
  return { ...session, remainingSeconds, status: remainingSeconds === 0 ? 'finished' : session.status };
}
