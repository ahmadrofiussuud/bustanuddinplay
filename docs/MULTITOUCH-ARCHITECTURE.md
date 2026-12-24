# Multi-touch Architecture

## State ownership

Each team owns its own question state, answer buffer, submit lock, feedback, history, drag state, workspace, and score state. There is no shared `activeTeam`, `currentTurn`, `sharedAnswerBuffer`, or global Tower drag object in the simultaneous game components.

## Pointer handling

- Keypads use Pointer Events and call `preventDefault()` to avoid the operating-system keyboard.
- Tower objects use pointer capture and store the owning `pointerId` in the team-local drag state.
- Pointer cancellation returns a dragged object to its last legal position.
- Submit locks the relevant team only; the other team remains interactive.
- Pause disables both workspaces or panels and stops the session clock.

## What is verified

Engine tests cover atomic batches, duplicate IDs, independent team scoring, grid validation, and independent undo/reset. Browser smoke tests performed through automation are simulated browser input only. They do not prove multi-touch behavior on a physical IFP.

## Required school-device test

On a real IFP, test two fingers from different screen zones, pointer cancellation by lifting one finger outside the workspace, fullscreen resize, active pointer during pause, and rapid simultaneous submit. Record the IFP model, browser version, viewport, touch hardware behavior, and measured latency.
