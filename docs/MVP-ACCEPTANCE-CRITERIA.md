# Bustanuddin Play — MVP Acceptance Criteria

## Product-level criteria

- [ ] A teacher can start a session without login, backend, database, AI, or paid API.
- [ ] The teacher can choose class 1–6, one of two chapters, or combined evaluation.
- [ ] The teacher can choose easy, medium, or hard difficulty and a duration of 5–20 minutes.
- [ ] All state is temporary and resets when a new session starts.
- [ ] The whole core play surface is legible and touchable on an Interactive Flat Panel.
- [ ] No critical action depends on hover, tiny text, or mouse precision.

## Learning criteria

- [ ] Every question has grade, chapter, difficulty, topic, and Bloom level metadata.
- [ ] Bloom level does not exceed C4.
- [ ] Arithmetic questions support a numeric keypad and reject malformed input.
- [ ] Distractors are mathematically valid and diagnostically meaningful where multiple-choice is used.
- [ ] The result screen reports total answered, correct answers, accuracy, and topic-level summary.

## Tarik Tambang criteria — must be implemented first

- [ ] Two teams see separate answer areas at the same time.
- [ ] Both teams can submit during the same question window.
- [ ] One team’s submission never changes the other team’s input field.
- [ ] The rope moves only after the game state validates the simultaneous result.
- [ ] The renderer does not calculate score or decide the winner.
- [ ] A timeout handles one-sided submission deterministically.
- [ ] There is no active-turn label in Tarik Tambang.
- [ ] The rope is visibly held by both team characters/assets.

## Math Racing criteria

- [ ] Exactly one team is active per turn.
- [ ] A correct answer changes distance through the Scoring Engine.
- [ ] The car animation reflects the state after scoring and cannot award points itself.
- [ ] Turn order, timeout, pause, and finish are deterministic.

## Tower Builder criteria

- [ ] A correct answer adds exactly one block to the submitting team.
- [ ] An incorrect answer adds no block and does not mutate another team’s tower.
- [ ] Block animation follows a committed state change.
- [ ] Victory ranking uses the construction metric, not a generic score fallback.

## Technical criteria

- [ ] `npm run build` passes with no TypeScript errors.
- [ ] Question generation and validation are unit-testable pure functions.
- [ ] Session ticking is unit-testable without a browser timer.
- [ ] Scoring is unit-testable without rendering components.
- [ ] Input, state transition, renderer, animation, audio, and analytics have explicit boundaries.
- [ ] No console errors occur during a complete happy-path session in a real browser.
- [ ] No missing chunk error occurs after a clean build and restart.

## Phase 01 exit gate

Phase 01 is complete when the three documents exist, the pure foundation modules compile, the baseline build passes, and no full game redesign is claimed. The next phase should implement Tarik Tambang’s simultaneous state machine and numeric input before visual polish of the other games.
