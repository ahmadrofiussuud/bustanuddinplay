# Phase 06 — Math Racing Verification & Asset Gaps

## Implemented

- Two independent team panels: Tim Biru and Tim Merah.
- Independent question, answer buffer, feedback, attempt ID, counts, and history per team.
- Pointer Events keypad input; no text input or operating-system virtual keyboard is used.
- Both teams can submit within one 150 ms batch window.
- `D_next = min(D_current + 10 × correctAnswer, 100)` is authoritative in `lib/game/racing-engine.ts`.
- Wrong answers do not move a vehicle.
- Duplicate attempt IDs are ignored.
- Simultaneous finish in one batch is a draw.
- Timeout resolves by distance, with equal distance as a draw.
- Pause locks both panels, timer, and animation; resume restores the session.
- Visual tween is driven from authoritative distance state and retargets from the currently painted position.
- No Tower Builder work was performed in this phase.

## Missing approved assets

The repository does not currently contain approved original Math Racing vehicle artwork or approved local audio. The center arena therefore uses an explicit asset slot labelled `ASET KENDARAAN MENUNGGU`; this is not presented as final artwork.

Required vehicle delivery before visual approval:

| Asset | Requirement | Status |
|---|---|---|
| Blue vehicle | Original cartoon vehicle, body, front/rear wheels, window, team identity, shadow | Menunggu aset disetujui |
| Red vehicle | Same perspective and scale as blue vehicle | Menunggu aset disetujui |
| Wheel layers | Separate layers or sprite frames for rotation | Menunggu aset disetujui |
| Track environment | Approved local background/landscape layers | Draft CSS environment only |
| Correct/wrong/finish audio | Local files with clear license/source | Belum tersedia |

No invented asset paths or unlicensed downloads were added.

## Actual verification

- Unit tests: 12 passed, 0 failed. This includes racing batch fairness, simultaneous finish, wrong-answer no movement, duplicate IDs, timeout outcomes, and existing Tug of War/question-engine regression tests.
- `npm run build`: passed with Next.js 14.2.15.
- Browser smoke test: the local page rendered the Math Racing board; both answer buffers accepted `154` and `56` independently, both submits produced `+10` distance, and pause disabled both panels.
- A browser screenshot was captured during the smoke test. Final visual approval remains blocked by the missing vehicle/audio assets.

## Acceptance status

The interaction and authoritative game-engine criteria are implemented and tested. The full Phase 06 acceptance cannot be marked complete until the approved vehicle artwork and licensed audio are supplied and visually reviewed.
