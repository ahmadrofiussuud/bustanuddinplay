# Bustanuddin Play — Game Architecture

## Architectural rule

Game state is the source of truth. Renderers display state and request intents; they never decide score, correctness, victory, or progression.

```text
Input Engine → Game/Session State → Question & Scoring Engines
                         ↓
                 Renderer + Animation
                         ↓
                  Learning Analytics
```

## Responsibilities

### Question Engine

Inputs: grade, chapter, difficulty, question index, game mode.  
Outputs: typed question, answer model, topic, Bloom level, validation metadata.

Current Phase 01 foundation: `lib/game/question-engine.ts` contains deterministic generation and answer validation. It still needs the full grade/curriculum matrix in Phase 02.

### Session Engine

Owns session lifecycle, duration, pause/resume, question index, and finish transitions. It must not render UI or award points.

Current Phase 01 foundation: `lib/game/session-engine.ts` defines a typed session and pure `createSession`/`tickSession` functions. The existing page timer remains temporarily wired to local state until the gameplay controller is migrated.

### Scoring Engine

Owns points, correct/incorrect counts, speed bonus, and game-specific progress values. It receives validated answer events; it does not inspect DOM or animation state.

Current Phase 01 foundation: `lib/game/scoring-engine.ts` contains pure team scoring and aggregate summary functions.

### Input Engine

Normalizes IFP touch/keyboard input into intents. Each game gets a specific input model:

| Game | Input model | Required state |
|---|---|---|
| Tarik Tambang | Two simultaneous team submissions within a question window | team answer, submittedAt, locked, result |
| Math Racing | One active team turn | activeTeam, answer, turn deadline, result |
| Tower Builder | Team answer creates a construction action | team answer, block status, construction count |

Numeric keypad is required for arithmetic questions. Multiple-choice may remain for conceptual/fraction questions only if the learning objective supports it.

### Game Renderer

Renders team cards, question board, arena, feedback, and progress. It consumes state and emits intents such as `SUBMIT_ANSWER`, `PAUSE_SESSION`, or `NEXT_QUESTION`.

### Animation Controller

Maps state transitions to visual motion. Examples: rope displacement after both Tarik Tambang submissions are validated; car movement after a Racing score event; block drop after a Tower Builder construction event. Animation completion must never award points.

### Audio Controller

Phase 01 only defines the boundary. It will consume semantic events (`correct`, `wrong`, `countdown`, `victory`) and honor the sound setting. No audio dependency is required yet.

### Learning Analytics

Computes temporary in-memory summaries: accuracy, response count, topic accuracy, difficulty accuracy, and team comparison. It must not imply persistent storage.

## Game-specific state machines

### Tarik Tambang — simultaneous battle

```text
QUESTION_OPEN
  → BOTH_TEAMS_SUBMITTED → VALIDATE_BOTH → APPLY_RESULT → ANIMATE_ROPE → NEXT_QUESTION
  → TIME_WINDOW_EXPIRED → VALIDATE_AVAILABLE_SUBMISSIONS → APPLY_RESULT → NEXT_QUESTION
```

There is no `activeTurn` in this machine.

### Math Racing — turn-based competition

```text
TURN_OPEN → TEAM_SUBMITS → VALIDATE → APPLY_DISTANCE → ANIMATE_CAR → NEXT_TURN
```

### Tower Builder — construction challenge

```text
QUESTION_OPEN → TEAM_SUBMITS → VALIDATE → ADD_OR_SKIP_BLOCK → ANIMATE_BLOCK → NEXT_QUESTION
```

## Foundation files added in Phase 01

- `lib/game/types.ts`: shared domain types only.
- `lib/game/question-engine.ts`: deterministic question generation and validation.
- `lib/game/session-engine.ts`: typed session lifecycle primitives.
- `lib/game/scoring-engine.ts`: pure scoring and summary functions.

The page remains the temporary composition layer. Full controller/renderer extraction is intentionally deferred until the acceptance criteria are agreed and Tarik Tambang’s simultaneous interaction is implemented first.
