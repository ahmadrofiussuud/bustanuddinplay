import type { GameId, Team } from './types';

/** Shared score utility. Game-specific movement is resolved by each game engine. */
export function scoreTeamAnswer(team: Team, correct: boolean, _game: GameId, _remainingSeconds: number, _durationSeconds: number): Team {
  if (!correct) return { ...team, answered: team.answered + 1 };
  return {
    ...team,
    answered: team.answered + 1,
    correct: team.correct + 1,
    score: team.score + 10,
    distance: team.distance + 10,
    blocks: team.blocks + 1,
  };
}

export function summarizeTeams(teams: Team[]) {
  const total = teams.reduce((sum, team) => sum + team.answered, 0);
  const correct = teams.reduce((sum, team) => sum + team.correct, 0);
  return { total, correct, accuracy: total ? Math.round((correct / total) * 100) : 0 };
}
