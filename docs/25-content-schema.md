# 25 — Versioned Lesson & Assessment Content Schema (`schemaVersion: 2`)

> **Purpose**: Define the canonical, extensible TypeScript and JSON schema for lessons, modular blocks, assessments, interactive visualizations, and source traceability in AI Engineering Academy.

---

## 1. Design Principles

1. **Data-Driven Extensibility**: Adding a new lesson or course requires adding typed data records—never editing `LessonPlayerPage.tsx` JSX switches.
2. **Pedagogical Tiering**: Every lesson and block declares a `tier` (`core | practice | enrichment | reference`) so essential foundations stay clean while deeper CS/systems notes remain optional and non-blocking.
3. **Quality Lifecycle**: Content declares `qualityStatus` (`draft | in_review | approved | published`) to separate starter previews from reviewed, source-cited units.
4. **Honest Environment Scope**: Hands-on blocks declare `environmentScope` (`simulated | host_command_reference | mixed`) so learners always know which commands run in the browser sandbox versus on a real Ubuntu/Linux workstation.
5. **Bilingual & LTR-Safe**: All learner-facing text uses `LocalizedText` (`{ ar: string; en: string }`), while shell commands, paths, code, and URLs remain LTR-isolated.

---

## 2. Lesson Schema (`schemaVersion: 2`)

```ts
export type ContentQualityStatus = 'draft' | 'in_review' | 'approved' | 'published';
export type ContentTier = 'core' | 'practice' | 'enrichment' | 'reference';
export type EnvironmentScope = 'simulated' | 'host_command_reference' | 'mixed';

export interface SourceReference {
  title: LocalizedText;
  url: string; // Primary official documentation URL (https://...)
  publisher?: string;
  verifiedAt?: string;
  note?: LocalizedText;
  awaitingVerification?: boolean;
}

export interface Lesson {
  schemaVersion: number; // Current: 2
  id: string;
  slug: string;
  courseCode: string;
  courseSlug: string;
  qualityStatus: ContentQualityStatus;
  tier: ContentTier;
  environmentScope?: EnvironmentScope;
  title: LocalizedText;
  subtitle: LocalizedText;
  estimatedMinutes: number;
  prerequisites?: LocalizedText[];
  verifiedSource: boolean;
  sourceRef: LocalizedText;
  references?: SourceReference[];
  instructorNote?: LocalizedText;
  blocks: LessonBlock[];
  nextLessonSlug?: string;
  nextLabSlug?: string;
}
```

---

## 3. Supported Block Types (18 Modular Blocks)

| Block Type | Category | Completion Evidence Rule | Purpose |
|---|---|---|---|
| `outcome` | Conceptual | Advance / View | Measurable behavioral learning outcomes |
| `text` | Conceptual | Advance / View | Motivation-first prose & engineering framing |
| `callout` | Conceptual | Advance / View | Warnings, security rules, real-vs-sandbox distinctions |
| `diagram` | Visual | Advance / View | Static architectural SVG concept diagrams |
| `code` | Worked Example | Advance / View | Copyable, LTR-isolated CLI/Python/TOML examples |
| `code_trace` | Active Trace | Trace all lines | Step-by-step state & line explanation |
| `interactive_viz` | Active Lab | Complete action goal | Purpose-built interactive system visualizers |
| `prediction` | Active Check | Correct prediction | Hypothesis testing before revealing output |
| `terminal_sim` | Sandbox Lab | Pass deterministic rules | Safe virtual Linux FS/env/permissions terminal |
| `quiz` | Assessment | Pass objective or rubric | `single_choice`, `multiple_select`, `ordering`, `short_answer` |
| `matching` | Assessment | Match pairs accurately | Concept-to-role / octal-to-meaning mapping |
| `flashcards` | Active Recall | Review all cards | Spaced concept-check card deck |
| `misconceptions` | Diagnostic | Advance / View | Common traps paired with engineering fixes |
| `reflection` | Teach-Back | Save reflection >= 4 chars | Synthesis in learner's own words |
| `project_link` | Transfer | Click link | Connect skill to project milestone |
| `project_checkpoint` | Transfer | Track milestone status | Inline readiness check inside lesson |
| `instructor_note` | Pedagogy | Advance / View | Collapsible guidance for instructors/advanced readers |
| `source` | Traceability | Advance / View | Primary official docs + verification status |

*Note*: Blocks marked `tier: 'enrichment'` are optional deep dives and never block `completed` status on a `core` or `practice` lesson.

---

## 4. Question Schema (`QuizQuestion`)

- Supported types: `single_choice | multiple_select | ordering | matching | short_answer`
- `hints`: **3 progressive hints** (`[Tier 1: Concept Pointer, Tier 2: Problem Narrowing, Tier 3: Method Without Spoiler]`), with `>= 2` minimum accepted for legacy compatibility and `3` enforced on `approved` / `published` items.
- `assessmentMode`: `'objective'` for deterministic machine-gradable items (`single_choice`, `multiple_select`, `ordering`, `matching`) and `'self_rubric'` strictly for `short_answer` (never misrepresented as AI-graded).
- `references`: Optional array of `SourceReference` linking directly to primary documentation.

---

## 5. Validation Rules (`src/engine/contentValidator.ts`)

`validateContentBundle()` verifies:
1. Unique IDs/slugs/codes across courses, modules, lessons, blocks, exercises, questions, and projects.
2. Complete bilingual `ar`/`en` translations for titles, prompts, options, pairs, rubrics, hints, explanations, and misconception notes.
3. Valid `schemaVersion >= 2`, `qualityStatus`, `tier`, and `ALLOWED_BLOCK_TYPES`.
4. Type-specific block payloads (`code_trace.steps`, `flashcards`, `interactiveVizConfig`, `predictionConfig`, `terminalConfig`, `quizQuestionId`, `projectCheckpointConfig`).
5. Objective question integrity (`correctIndices`, `matchingPairs.length >= 2`, `hints.length >= 2`, warning if `< 3` on approved/published).
6. Valid `https://` URLs on structured `references` and non-empty `sourceRef`.
7. Acyclic prerequisite graph via 3-color DFS.
