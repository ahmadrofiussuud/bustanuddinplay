import type { BloomLevel, Difficulty, GameCompatibility, InteractionType } from '../game/types';

export type CurriculumPhase = 'A' | 'B' | 'C';

export type CurriculumChapter = {
  chapterId: string;
  grade: number;
  phase: CurriculumPhase;
  title: string;
  learningObjectives: string[];
  prerequisites: string[];
  subtopics: string[];
  numberBounds: string;
  compatibility: GameCompatibility[];
  validationStatus: 'draft-needs-teacher-validation';
};

export type QuestionTemplate = {
  templateId: string;
  familyId: string;
  grade: number;
  phase: CurriculumPhase;
  chapterId: string;
  topic: string;
  learningObjective: string;
  bloomLevel: BloomLevel;
  difficulty: Difficulty;
  interactionType: InteractionType;
  parameterConstraints: string;
  gameCompatibility: GameCompatibility[];
  estimatedSeconds: number;
  explanationPattern: string;
};
