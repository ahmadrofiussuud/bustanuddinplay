export type GameId = 'tug' | 'racing' | 'tower';
export type Difficulty = 'Mudah' | 'Sedang' | 'Sulit';
export type BloomLevel = 'C1' | 'C2' | 'C3' | 'C4';
export type InteractionType = 'NUMERIC_INPUT' | 'VISUAL_COUNTING' | 'MULTIPLE_CHOICE' | 'FRACTION_INPUT' | 'DECIMAL_INPUT' | 'SEQUENCING' | 'MATCHING' | 'PATTERN_COMPLETION' | 'GRID_CONSTRUCTION' | 'ERROR_ANALYSIS' | 'WORD_PROBLEM';
export type GameCompatibility = 'tug' | 'racing' | 'tower';

export type Question = {
  prompt: string;
  choices: string[];
  answer: number;
  topic: string;
  inputType?: 'numeric' | 'fraction';
  correctValue?: string;
  templateId?: string;
  grade?: number;
  phase?: 'A' | 'B' | 'C';
  chapterId?: string;
  learningObjective?: string;
  bloomLevel?: BloomLevel;
  difficulty?: Difficulty;
  interactionType?: InteractionType;
  explanation?: string;
  estimatedSeconds?: number;
  gameCompatibility?: GameCompatibility[];
};

export type Team = {
  name: string;
  color: string;
  score: number;
  correct: number;
  answered: number;
  distance: number;
  blocks: number;
};

export type SessionStatus = 'idle' | 'running' | 'paused' | 'finished';

export type GameSession = {
  game: GameId;
  grade: number;
  chapter: number;
  difficulty: Difficulty;
  durationSeconds: number;
  remainingSeconds: number;
  status: SessionStatus;
  questionIndex: number;
  teams: Team[];
};
