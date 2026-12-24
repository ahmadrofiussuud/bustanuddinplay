# Bustanuddin Play — Asset Manifest

Status vocabulary: `available`, `needs-production`, `waiting-approval`, `integrated`.

No final artwork was present in the repository at the start of Phase 02. All production assets below are therefore marked `needs-production`; the review page deliberately renders neutral slots rather than fake final art.

## Shared

| File | Resolution | Format | Function | Anchors / frames | Source / license | Status |
|---|---:|---|---|---|---|---|
| `shared/ui-panel-bg.webp` | 1920×1080 | WebP | Shared IFP board background | N/A | Original production, license pending | needs-production |
| `shared/ui-icons.svg` | 256×256 atlas | SVG | Pause, sound, fullscreen, back | N/A | Original vector set | needs-production |
| `shared/team-badge-blue.svg` | 160×80 | SVG | Blue team label | center | Original vector set | needs-production |
| `shared/team-badge-red.svg` | 160×80 | SVG | Red team label | center | Original vector set | needs-production |

## Tarik Tambang — priority set

| File | Resolution | Format | Function | Anchors / frames | Source / license | Status |
|---|---:|---|---|---|---|---|
| `tug-of-war/backgrounds/school-sports-arena.webp` | 1920×1080 | WebP | School sports court / IFP background | horizon, left/right zones | Original production, license pending | needs-production |
| `tug-of-war/backgrounds/grass-foreground.webp` | 1920×260 | WebP | Foreground grass and dirt | baseline | Original production, license pending | needs-production |
| `tug-of-war/rope/rope-main.webp` | 1400×96 | WebP | Textured rope | left grip, center marker, right grip | Original production, license pending | needs-production |
| `tug-of-war/rope/rope-marker.svg` | 96×120 | SVG | Center victory marker | center | Original vector set | needs-production |
| `tug-of-war/effects/win-line.svg` | 24×560 | SVG | Win boundary | centerline | Original vector set | needs-production |
| `tug-of-war/effects/dust-small.webp` | 256×128 | WebP | Foot movement dust | emitter origin | Original production, license pending | needs-production |
| `tug-of-war/effects/victory-burst.webp` | 512×512 | WebP | Team victory burst | center | Original production, license pending | needs-production |
| `tug-of-war/effects/defeat-burst.webp` | 512×512 | WebP | Losing-side reaction effect | center | Original production, license pending | needs-production |

### Character sheet specification

Each file is a layered transparent WebP or sprite sheet at 2× gameplay size. Recommended base character canvas: 320×480 px. Export one sheet per character and pose family, not a screenshot of the whole arena.

| File pattern | Frames | Required anchors |
|---|---:|---|
| `tug-of-war/characters/blue-student-{01..03}.webp` | idle, ready, pulling, resisting, losing-balance, victory, recover | `hand_l`, `hand_r`, `foot_l`, `foot_r`, `pelvis`, `chest`, `head`, `rope_contact` |
| `tug-of-war/characters/red-student-{01..03}.webp` | idle, ready, pulling, resisting, losing-balance, victory, recover | same anchor schema |

Pose export order: `idle`, `ready`, `pulling`, `resisting`, `losing_balance`, `victory`, `recover`. If exported as a sprite sheet, include a JSON atlas with frame rectangles and anchor coordinates.

## Math Racing — planning only

| File | Resolution | Format | Function | Status |
|---|---:|---|---|---|
| `racing/vehicles/vehicle-{01..04}.webp` | 320×180 each | WebP | Four side-view vehicles | needs-production |
| `racing/vehicles/vehicle-wheel-atlas.webp` | 512×128 | WebP | Wheel animation | needs-production |
| `racing/backgrounds/four-lane-track.webp` | 1920×720 | WebP | Four-lane track | needs-production |
| `racing/effects/dust-boost.webp` | 384×192 | WebP | Acceleration dust | needs-production |
| `racing/podium/podium.webp` | 960×540 | WebP | Result podium | needs-production |

Vehicles use a consistent side perspective, horizontal movement direction, wheel baseline, and visual scale. No gameplay integration in Phase 02.

## Tower Builder — planning only

| File | Resolution | Format | Function | Status |
|---|---:|---|---|---|
| `tower-builder/backgrounds/construction-arena.webp` | 1920×1080 | WebP | Construction arena | needs-production |
| `tower-builder/grid/grid-board.svg` | 1200×640 | SVG | Accurate construction grid | needs-production |
| `tower-builder/blocks/block-square.svg` | 160×160 | SVG | Square learning object | needs-production |
| `tower-builder/blocks/block-rectangle.svg` | 240×120 | SVG | Rectangle learning object | needs-production |
| `tower-builder/blocks/block-triangle.svg` | 160×160 | SVG | Triangle learning object | needs-production |
| `tower-builder/effects/block-success.webp` | 384×384 | WebP | Success particles | needs-production |

Geometric blocks remain mathematically accurate in front and orthographic views. Decorative perspective must not distort the shape being taught.

## Licensing gate

No third-party asset may be integrated until its source URL, license type, attribution requirement, and local filename are recorded here. Generated/original assets require an internal ownership note before approval. The current manifest contains no imported third-party assets.

## Phase 08 QA status

Local illustrations generated for Bustanuddin Play, pending teacher and physical IFP review. The original PNGs are kept under docs/art-source. The application loads only local WebP exports. No external artwork was imported.

| File under public/assets | Pixels | Use |
|---|---|---|
| tug-of-war/characters/duel.webp | 1536 × 468 | Single transparent frame, blue left and red right, center knot at (766, 278). Both teams move with the rope. No individual poses yet. |
| racing/vehicles/blue.webp and red.webp | 768 × 400 each | Transparent karts, center anchor. Wheels baked into each frame. |
| shared/school-field.webp | 1254 × 1254 | School grounds |
| tower-builder/backgrounds/build-site.webp | 1122 × 1402 | Construction site |
