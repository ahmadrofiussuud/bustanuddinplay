# Bustanuddin Play — Product & Technical Audit

Audit date: 24 December 2026  
Scope: current repository implementation before Phase 02 gameplay development.

## Executive finding

The repository is a small Next.js client-only prototype. The navigation shell and three visual game placeholders are present, but the implementation is not yet a reliable classroom game engine. The largest product mismatch is Tarik Tambang: the current input model is one shared turn and one answer surface, while the product requires two teams to answer simultaneously. The current UI also prioritizes dashboard-style ranking over a shared Interactive Flat Panel arena.

## Repository inventory

| Area | Current state | Audit decision |
|---|---|---|
| Routing | One App Router route: `app/page.tsx`; screens are local React state | Keep for MVP; introduce route-level separation only if persistence or deep links become necessary |
| UI | `app/globals.css` plus four additional global stylesheets | Keep CSS approach temporarily, consolidate duplicate classroom rules before visual polish |
| Gameplay | `Play`, `TugArena`, `RacingArena`, `TowerArena` are in one file | Split domain logic first; split renderers in the next implementation phase |
| Assets | No `public/` or asset directory exists; characters are text/emoji/CSS shapes | Replace with owned classroom-safe SVG/PNG assets before final visual acceptance |
| Dependencies | Next 14, React 18, TypeScript only | Keep; no external game engine is justified for this MVP |
| Backend | None | Correct for the stated MVP constraint |

## Findings from source inspection

### Critical

1. `page.tsx:46` owns input, correctness, scoring, tug position, delayed progression, and turn rotation in one handler.
2. `page.tsx:46` advances `turn` after every answer. This makes Tarik Tambang turn-based, not simultaneous.
3. `page.tsx:8` models a question as multiple-choice only. There is no numeric keypad/input validation path for arithmetic.
4. `page.tsx:66` renders one question and one answer group for the entire play screen. Two team inputs cannot exist independently.
5. `page.tsx:46` lets a correct answer mutate `tugPosition` based on `turn % 2`, so the renderer and turn index jointly encode the game result rather than a dedicated game state.

### High

6. The same `answer` handler is used for all games even though the interaction models are different.
7. `page.tsx:23-36` generates only a small deterministic set of operations and fractions. There is no explicit grade curriculum map, Bloom level, validation of distractors, or question metadata.
8. `page.tsx:45` uses a component timer directly. Session completion is not represented as a state-machine transition and the timer callback is coupled to UI.
9. `Result` always sorts by `score`, even when Racing should primarily rank by distance and Tower Builder by construction progress.
10. `sound` is stored in state but no audio controller or audio playback exists.
11. No automated tests exist. Build is the only repeatable verification currently available.

### Medium

12. `app/classroom.css` and `app/classroom-override.css` overlap; the latter duplicates selectors to override the former.
13. The page component is a 300+ line monolith with compressed one-line functions, which makes review and testing difficult.
14. The result screen reports aggregate accuracy, but there is no learning analytics model by topic, difficulty, or team.
15. There is no explicit touch-target policy for IFP input, no debounce policy, and no simultaneous submission window.

## Keep / revise / replace

### Keep

- Next.js App Router, React state, TypeScript, deterministic local state.
- The existing navigation sequence: home → class → chapter → game → setup → play → result.
- Existing game IDs and session controls as temporary UI scaffolding.
- CSS-only animation for the MVP where it does not encode game truth.

### Revise

- Question generation into a typed Question Engine.
- Timer into a Session Engine with explicit `idle/running/paused/finished` status.
- Scoring into a pure Scoring Engine.
- Result aggregation into a Learning Analytics summary.
- Play screen layout into an IFP-first shared arena.

### Replace in later phases

- A/B/C/D geometric placeholders and emoji characters with a consistent owned asset set.
- One generic answer handler with per-game input controllers.
- Sidebar-heavy gameplay with team panels and large central arena.
- Multiple-choice arithmetic interaction with numeric keypad for arithmetic questions.

## Baseline verification

- `npm run build`: passed successfully.
- TypeScript validity check inside Next build: passed.
- Static route generation: passed for `/` and `/_not-found`.
- Browser console audit: not reliably executable from this sandbox because the user-facing Chrome localhost process is isolated from the tool process. No console result is claimed as verified.

## Phase 01 boundary

No game was redesigned end-to-end in this phase. The implementation stops after documenting the product mismatch, extracting pure foundation modules, and establishing acceptance criteria for the next phase.
