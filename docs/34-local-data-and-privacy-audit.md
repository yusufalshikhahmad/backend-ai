# Stage 4H — Local Data, Lifecycle & Privacy Audit

## 1. Current Storage Inventory (Client-Side Only)

Prototype 0.4 has **no backend server, no authentication, no cookies, no third-party analytics SDKs, and no outbound telemetry**. All learner state and UI preferences are stored strictly in browser `localStorage` across four explicit keys:

| Key | Managed By | Purpose | Sample Value |
|---|---|---|---|
| `ai_eng_academy_state_v1` | `src/state/learnerStore.ts` | Versioned (`schemaVersion: 3`) learner progress: `openedLessons`, `completedBlockIds`, `lastVisitedBlockIndex`, `completedLabs`, `completedExercises`, `attempts`, `attemptHistory` (capped at 100 entries), `reviewConfig`, `reflections`, `projects`, `demoReviewLoaded`. | JSON object |
| `ai_eng_lang` | `src/context/AcademyContext.tsx` | UI language & text direction (`ar` RTL or `en` LTR). | `"ar"` / `"en"` |
| `ai_eng_theme` | `src/context/AcademyContext.tsx` | Theme selection (`dark` or `light`). | `"dark"` / `"light"` |
| `ai_eng_reduced_motion` | `src/context/AcademyContext.tsx` | Accessibility reduced-motion override (`true` / `false`). | `"false"` |

---

## 2. State Migration, Corruption & Mutability Safeguards
- **Factory Isolation (`createDefaultLearnerState`)**: Every default initialization, migration fallback, reset, and full-delete allocates a fresh object tree so nested maps/arrays never alias shared module constants.
- **Schema Migration (`parseAndMigrateLearnerState`)**:
  - Safely parses `localStorage` JSON inside `try/catch`; malformed JSON, primitives (`"string"`, `123`), arrays, or `null` revert cleanly to `createDefaultLearnerState()`.
  - Migrates unversioned v1 and v2 records cleanly to `CURRENT_SCHEMA_VERSION = 3` while type-checking every array item, map key, attempt correctness enum, timestamp, and `ReviewSchedulerConfig` bounds.
- **No Unintended Writes After Full Deletion**: `AcademyContext.deleteAllLocalData()` sets `suppressPrefSaveRef` before resetting React state to defaults (`ar` / `dark` / `reducedMotion: false`) and clears all 4 keys via `deleteAllLocalStorageData()`, preventing post-render `useEffect` hooks from immediately writing preference keys back to `localStorage`. Only subsequent explicit user toggles re-enable preference persistence.

---

## 3. User Data Controls (`/profile`)
1. **Export Progress (JSON)**: Downloads `ai-engineering-academy-progress-v3.json` containing the full `LearnerState` snapshot for manual backup or review by an instructor.
2. **Reset Learning Progress** (two-step confirmation): Clears `ai_eng_academy_state_v1` and resets learner progress while preserving display preferences (language, theme, reduced motion).
3. **Delete All Local Data & Preferences** (two-step confirmation): Wipes all 4 `localStorage` keys (`ai_eng_academy_state_v1`, `ai_eng_lang`, `ai_eng_theme`, `ai_eng_reduced_motion`) and announces completion via an accessible `role="status"` live region.
4. **In-UI Privacy Disclosure**: `/profile` explicitly lists all 4 keys and clarifies that zero data leaves the browser.

---

## 4. Privacy-Minimal Analytics Specification (Deferred to Stage 5+)

**Status:** **NOT IMPLEMENTED IN STAGE 4.** Zero tracking events are emitted today.

When backend accounts and explicit consent land in Stage 5, any learning telemetry should follow strict privacy minimization:
- **Opt-in / Notice**: Explicit disclosure + consent before emitting cohort metrics.
- **Zero Sensitive Content in Telemetry**: Never log free-text `reflection` answers, project `reflectionNote`, `artifactUrl`, or shell command history into generic analytics events unless explicitly submitted for grading.
- **Minimal Event Schema (Allowed Future Events)**:
  - `lesson_opened` (`lessonSlug`, `courseCode`, `lang`)
  - `checkpoint_attempted` (`questionId`, `correctness`, `hintCount`, `assessmentMode`)
  - `exercise_passed` (`exerciseId`, `hintsUsed`)
  - `project_evidence_verified` (`projectSlug`, `milestoneCount`)
- **Retention & Deletion**: Account deletion on backend must cascade-delete all attempts, reflections, and project submissions cleanly.
