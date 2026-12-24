# Phase 04 — Asset and Runtime Gaps

## Character sprites

Phase 02 did not deliver approved character sprite sheets or layered transparent assets. Therefore the Phase 04 scene deliberately keeps neutral character asset slots. No geometric character, emoji, or low-quality generated art was added.

Required before character animation approval:

- Six original student characters, three per team.
- Seven poses per character: idle, ready, pulling, resisting, losing balance, victory, recover.
- Visible hand grips and rope-contact anchors.
- Atlas metadata or layered PNG/WebP anchor metadata.
- Approved visual review against `docs/ART-DIRECTION.md`.

The engine now defines the required state vocabulary in `lib/game/tug-engine.ts`: `IDLE`, `READY`, `PULL`, `RESIST`, `SLIDE`, `RECOVER`, `VICTORY`, and `DEFEAT`. The renderer must map approved sprite/layer assets to those states in a later pass.

## Audio

No licensed local audio files were present. No audio paths were invented and no remote audio was downloaded.

Required files:

- `public/assets/audio/button-press.ogg`
- `public/assets/audio/correct.ogg`
- `public/assets/audio/incorrect.ogg`
- `public/assets/audio/rope-pull.ogg`
- `public/assets/audio/footstep.ogg`
- `public/assets/audio/victory.ogg`
- `public/assets/audio/countdown.ogg`

Mute, volume, and reduced-motion controls exist in the Tarik Tambang UI, but playback is intentionally not claimed until licensed files are supplied.

## Verification boundary

The authoritative rope mechanics and unit tests are complete. Actual visual approval, 60 FPS measurement, and screenshot/video capture require the user-facing browser to access the local server and the approved art/audio files to exist.
