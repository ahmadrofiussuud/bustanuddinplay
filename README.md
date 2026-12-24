# Bustanuddin Play

Bustanuddin Play is a local, temporary-state mathematics game for SD classes 1–6 on one Interactive Flat Panel. It has no login, database, AI service, paid API, or session persistence.

## Games

- Tarik Tambang — simultaneous answer battle; authoritative rope position.
- Math Racing — simultaneous answer race; independent vehicle distance.
- Tower Builder — simultaneous grid construction; independent mathematical workspaces.

## Run locally

```bash
npm install
npm run dev
```

Development previews:

- `/dev/art-review`
- `/dev/question-bank`
- `/dev/tower-builder`

## Verification

```bash
npm run build
```

The repository contains engine tests for question generation, Tug of War, Math Racing, Tower Builder, shared session timing, scoring, and learning analytics. The exact test command and results are recorded in [docs/TEST-REPORT.md](docs/TEST-REPORT.md).

Final visual approval is pending original game artwork and licensed local audio. Browser automation in this environment is not a substitute for testing on a physical IFP.
