# Bustanuddin Play — Phase 05 Curriculum & Question Engine

## Official curriculum verification

The product uses the official phase convention: Fase A is generally Classes I–II, Fase B Classes III–IV, and Fase C Classes V–VI. The government CP documents define outcomes by phase, not by the product's two-chapter-per-class structure. Therefore the `PRODUCT_CURRICULUM` catalog is explicitly marked `draft-needs-teacher-validation`.

Official references consulted:

- [Sistem Informasi Kurikulum Nasional — CP reference](https://kurikulum.kemdikbud.go.id/kurikulum-merdeka/capaian-pembelajaran#filter-cp)
- [Official BSKAP CP decision document](https://kurikulum.kemdikbud.go.id/file/1692927593_manage_file.pdf)

The detailed Mathematics SD PDF was not reliably readable through the current retrieval environment. Consequently, this repository does not claim that the proposed chapter split is an official government sequence. A teacher must validate the draft mapping against the current CP/Panduan Mata Pelajaran Matematika before classroom deployment.

## Product mapping

The repository contains 12 product chapters: two per class from Class 1 through Class 6. Each entry records objectives, prerequisites, subtopics, number bounds, compatibility, and validation status in `lib/curriculum/catalog.ts`.

## Implemented procedural family

The first complete family is `multiplication-equal-groups`:

- Template ID: `g3-b1-mult-groups-01`
- Grade: 3
- Phase: B
- Chapter: `g3-b1`
- Topic: multiplication as equal groups
- Objective: model equal-group situations as multiplication
- Bloom: C3
- Difficulty: Easy
- Interaction: `WORD_PROBLEM` with numeric answer
- Constraints: `a ∈ [2,5]`, `b ∈ [2,10]`, `a×b ≤ 50`
- Explanation: `{a} groups × {b} objects per group = {answer}`
- Compatible games: Tarik Tambang and Math Racing

The existing `makeQuestion` path now uses this family for Class 3, Chapter 1, Easy mode. Other classes and difficulty/template families remain explicitly incomplete rather than being presented as curriculum-complete.

## Fairness and General Challenge

`generateFairPair` pairs two questions from the same family, Bloom level, difficulty, estimated time, and game compatibility. Parameter values differ by seed but remain within the same constraints.

`generateGeneralChallengeQueue` alternates `b1`, `b2`, `b1`, `b2` deterministically. For 20 questions this gives 10 questions per chapter. Odd counts alternate the extra slot by the deterministic index rule.

## Renderer contract

`components/question-renderer/QuestionRenderer.tsx` recognizes the required interaction types:

`NUMERIC_INPUT`, `VISUAL_COUNTING`, `MULTIPLE_CHOICE`, `FRACTION_INPUT`, `DECIMAL_INPUT`, `SEQUENCING`, `MATCHING`, `PATTERN_COMPLETION`, `GRID_CONSTRUCTION`, `ERROR_ANALYSIS`, and `WORD_PROBLEM`.

Only the first procedural family is complete. Unsupported types render a clearly labelled review slot; they are not claimed as playable content.

## Current bank status

| Metric | Actual | MVP target |
|---|---:|---:|
| Templates | 1 | 120 |
| Product chapters | 12 | 12 |
| Validated template families | 1 | Multiple families across all 12 chapters |
| Bloom distribution | C3: 1 | Balanced C1–C4 by curriculum need |
| Difficulty distribution | Easy: 1 | Easy/Medium/Hard by chapter plan |
| Teacher validation | Pending for all product mapping | Required before release |

## Validation rules implemented

- Exact answer check for the generated multiplication result.
- Parameter bounds.
- Maximum answer bound.
- Duplicate distractor detection.
- Deterministic seeded generation.
- Same-family fairness pairing.
- Balanced General Challenge queue.

Future families must add validators for fraction equivalence, decimal normalization, unit consistency, zero division, ambiguity, and explanation correctness before entering the active catalog.
