# Game Mechanics

## Shared rules

- Two active groups are the default for all three games.
- Gameplay duration is capped at 20 active minutes by `session-timer.ts`.
- Pause must stop input, timer progression, and gameplay animation.
- Every submit has a unique attempt ID and is processed once.
- A short 150 ms batch window resolves near-simultaneous victory conditions atomically.
- Renderer state never determines score or winner.

## Tarik Tambang

`P_next = clamp(P_current + 10 × (correctRight - correctLeft), -100, 100)`.

Wrong answers and timeouts do not pull the rope. At timeout, negative position wins blue, positive position wins red, and zero is a draw.

## Math Racing

Each vehicle starts at 0 on a 100-unit track.

`D_next = min(D_current + 10 × correctAnswer, 100)`.

Wrong answers do not move a vehicle. The first vehicle to reach 100 wins; simultaneous finish is a draw. At timeout, the greater distance wins.

## Tower Builder

Each valid construction gives +10 score and +1 tower level. Grid occupancy is authoritative. Validators calculate occupied area and perimeter from unit cells and accept translated valid solutions rather than one hardcoded coordinate.

Tower target is 10 valid levels in the current MVP. Simultaneous target completion is a draw; timeout compares actual levels.
