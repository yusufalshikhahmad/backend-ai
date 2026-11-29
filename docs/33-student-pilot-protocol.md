# Stage 4G — Student Pilot Protocol & Evaluation Instruments

**PILOT EXECUTION STATUS:** `READY TO RUN — NO PILOT SESSIONS HAVE BEEN EXECUTED YET`  
**DATA INTEGRITY NOTE:** Zero learner sessions, completion timings, or participant scores have been collected or recorded. All templates below are prepared instruments ready for an upcoming 5–10 participant moderated pilot.

---

## 1. Pilot Objectives & Target Cohort
- **Target Sample:** 5–10 learners (mix of Arabic-first beginners with zero Linux experience, bilingual CS/engineering learners, and backend developers new to AI infrastructure).
- **Session Duration:** 45–60 minutes per participant (moderated 1:1 think-aloud + 10-minute debrief).
- **Core Questions to Answer:**
  1. Can a beginner navigate from `/` → `/learn` → `AIB-100` Lesson 1 & 2 → `/lab/linux-aib100` → `/review` → `/projects/linux-ai-service-scaffold` without facilitator rescue?
  2. Do 3-tier hints help learners self-correct without immediately spoiling the answer?
  3. Are Arabic technical explanations + LTR-isolated shell commands natural to read?
  4. Where do learners misinterpret mastery status (`completed` vs `mastered`), project draft vs verified evidence, or local-only storage?

---

## 2. Pre-Session Facilitator Setup Checklist
1. Open the deployed preview or `http://localhost:3000` in a clean incognito browser window (or open `/profile` → **Delete All Local Data & Preferences** and confirm clean defaults).
2. Confirm language matches the participant's preferred starting language (`AR` default or `EN`).
3. Do **not** enable any analytics or tracking; take manual notes using the observation sheet below (or ask permission before local screen recording).
4. Explain upfront: *"This is a client-side prototype — progress stays only in this browser, and we are testing the platform, not testing you. Think aloud whenever something feels unclear or surprising."*

---

## 3. Moderated Task Script (5 Core Tasks)

| Task | Prompt Given to Participant | Target Success Signal |
|---|---|---|
| **T1 — Entry & Path Discovery** | "You want to start learning how Linux environments work for AI services. Find the first lesson and start it." | Reaches `/lesson/aib-100-linux-files-terminal` via prompt composer or `/learn` → `AIB-100` without dead ends. |
| **T2 — Active Lesson Flow (Lesson 1)** | "Work through Lesson 1 step by step: try the filesystem explorer, prediction question, safe terminal simulator, checkpoint, and reflection." | Explores `filesystem-explorer`, submits prediction, completes `ls -la` + `mkdir -p` + `touch` in terminal sim, completes quiz, saves reflection. |
| **T3 — Secrets & Env Hygiene (Lesson 2 + Lab)** | "Open Lesson 2 or the Linux Lab and fix the `.env` secret leak simulation and environment exercise." | Understands `.env` vs `.env.example` + `.gitignore`, completes `ex-aib100-env-config`. |
| **T4 — Mastery, Spaced Review & Hints** | "Check your lesson mastery breakdown, then open the Review page to see what is due and how hint usage affects mastery." | Opens mastery breakdown pill, locates `/review` Due Queue vs Sample Bank, understands 0-hint requirement for `mastered`. |
| **T5 — Project Evidence & Local Data Export** | "Open the AIB-100 project workspace, check what is still missing before submission, then export a backup of your progress." | Identifies unmet milestones/deliverables vs draft save on `/projects/linux-ai-service-scaffold`, exports JSON on `/profile`. |

---

## 4. Observation Sheet Template (Per Session)

```markdown
### Pilot Session Log — Participant ID: P-__ (NOT YET RUN)
- Date / Facilitator:
- Background (Beginner / CS Student / Backend Dev):
- Primary Language & Device/Viewport (e.g., Desktop 1440px AR / Mobile 390px EN):

| Task | Outcome (Pass / Pass w/ Nudge / Fail) | Time (mm:ss) | Hints Used | Friction / Confusion Notes |
|---|---|---|---|---|
| T1 Entry & Discovery | | | N/A | |
| T2 Lesson 1 Flow | | | | |
| T3 Secrets & Lab | | | | |
| T4 Mastery & Review | | | | |
| T5 Project & Export | | | N/A | |
```

---

## 5. Confusion Log Template

| Timestamp | Route / Block ID | Severity (Blocker / Major / Minor) | Observed Confusion or Unexpected Behavior | Root Cause Hypothesis (UI / Copy / Concept / Bug) | Proposed Fix |
|---|---|---|---|---|---|
| | | | | | |

---

## 6. Post-Session Debrief Questions (AR / EN)
1. **Clarity:** *"ما الخطوة التي شعرت فيها بالتردد أو عدم وضوح المطلوب؟ / Which step felt least clear about what to do next?"*
2. **Bilingual & LTR Readability:** *"هل كان التنقل بين النص العربي وأوامر Linux الإنجليزية مريحاً على شاشتك؟ / Was mixing Arabic explanations with English terminal commands easy to read?"*
3. **Hints vs. Spoilers:** *"هل ساعدتك التلميحات المتدرجة على التفكير أم احتجت مساعدة إضافية؟ / Did the 3-tier hints help you reason without giving away the answer too early?"*
4. **Mastery Trustworthiness:** *"هل فهمت الفرق بين إتمام الدرس وبين إتقانه بدون تلميحات، ولماذا لم يُعتبر المشروع مكتملاً بعد حفظ المسودة؟ / Did you understand why hint-assisted passes don't unlock Mastered and why partial project drafts stay In Progress?"*
5. **Highest-Value Improvement:** *"لو استطعنا تحسين شيء واحد قبل إضافة حسابات الطلاب، فما هو؟ / If we could improve one thing before adding student accounts, what should it be?"*

---

## 7. Learning Outcome Verification Checklist & Rubric

| Outcome Check | Verification Method | Rubric (0 = Missing, 1 = Assisted, 2 = Independent) |
|---|---|---|
| Distinguishes absolute (`/`) vs relative (`..`) paths | Lesson 1 prediction + `q-aib100-relative-absolute` + teach-back explanation | `0` / `1` / `2` |
| Explains why `.env` is ignored while `.env.example` has placeholders | `secret-leak-sim` + `q-aib100-env-hygiene` | `0` / `1` / `2` |
| Uses `pwd`, `ls -la`, `mkdir -p`, and `touch` accurately in sequence | Terminal Lab `ex-aib100-nav-tree` without facilitator prompt | `0` / `1` / `2` |
| Understands local-only persistence & JSON backup before clearing browser state | Successfully explains export + reset vs full delete on `/profile` | `0` / `1` / `2` |

**Pilot Exit Criteria (Go/No-Go to Stage 5 Backend):**
- `>= 80%` of beginner participants complete T1–T3 without facilitator intervention.
- `0` unresolved severity-1 (blocker) usability, RTL/LTR layout, or accessibility issues discovered during sessions.
- Median System Usability / comprehension feedback confirms readiness for multi-device account persistence (Stage 5).
