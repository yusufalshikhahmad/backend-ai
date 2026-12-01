# M7 — Updated Student Pilot Protocol & Evaluation Instruments

**PILOT EXECUTION STATUS:** `READY TO RUN — NO PILOT SESSIONS HAVE BEEN EXECUTED YET`  
**DATA INTEGRITY NOTE:** Zero learner sessions, completion timings, or participant scores have been collected or recorded. All templates below are prepared instruments updated for **AI Engineering Academy by 404 Found** (all 16/16 core courses, `TRACK-NLP-AR`, Reference Hub `/reference`, and **404 Found AI** BYOK).

---

## 1. Pilot Objectives & Target Cohort
- **Target Sample:** 6–12 learners across three cohorts:
  1. Arabic-first beginners starting `AIB-100` (Linux Bash vs Windows PowerShell 7 + WSL2).
  2. Backend/Python engineers testing Semesters 2–4 (`AIB-120`..`AIB-490`) + Reference Hub (`/reference`).
  3. Arabic NLP specialists testing `TRACK-NLP-AR` (`/tracks/advanced-nlp`, `/lab/arabic-nlp-studio`).
- **Session Duration:** 50–60 minutes per participant (moderated 1:1 think-aloud + 10-minute debrief).
- **Core Questions to Answer:**
  1. Does the first-visit OS onboarding (`Linux` vs `Windows PowerShell 7 + WSL2`) align commands and lessons cleanly without confusion?
  2. Can a learner move smoothly across `/learn` → `AIB-100` / Semester 4 lessons → `/lab/*` → `/reference` → `/projects/*` without dead ends?
  3. Does **404 Found AI** clearly communicate BYOK privacy (keys stay local in memory or optional AES-GCM encrypted vault, never sent to the Academy server) and honor Quiz Spoiler Lock?
  4. Do `TRACK-NLP-AR` and `/lab/arabic-nlp-studio` make Unicode NFKC, clitic segmentation, tokenizer fertility, BIO `-100` alignment, and Hybrid RRF immediately intuitive?

---

## 2. Pre-Session Facilitator Setup Checklist
1. Open the live URL or `http://localhost:3000` in a fresh incognito browser window (or reset via `/profile` → **Delete All Local Data & Preferences**).
2. Confirm language matches the participant's preferred starting language (`AR` default RTL Dark or `EN` LTR Light).
3. If testing live BYOK in **404 Found AI**, use a dedicated throwaway low-quota test key (never a personal production key), and verify clearing the key works via **Wipe Key / Vault**.
4. Remind the participant: *"We are testing the platform, not testing you. Think aloud whenever a label, Arabic/English transition, or workflow feels unexpected."*

---

## 3. Moderated Task Script (7 Core Tasks)

| Task | Prompt Given to Participant | Target Success Signal |
|---|---|---|
| **T1 — OS Onboarding & Entry** | "Select your real operating system (Linux or Windows PowerShell 7 + WSL2) and start the first `AIB-100` lesson." | Completes OS canvas, verifies commands match chosen OS, reaches `/lesson/aib-100-linux-files-terminal`. |
| **T2 — Active Lesson & Dual-Shell Lab** | "Complete the filesystem/env blocks and run the lab exercise in your chosen shell, then use `⌘K` to compare Linux ↔ Windows." | Completes interactive lab steps, inspects cross-OS command translator without facilitator rescue. |
| **T3 — Mastery, FSRS Review & Hints** | "Answer a checkpoint using a hint, then inspect `/review` to see how hint usage affects FSRS scheduling and mastery." | Distinguishes `completed` vs independent `mastered`, locates due queue vs demo items. |
| **T4 — 404 Found AI (BYOK & Spoiler Lock)** | "Open **404 Found AI** from inside an unanswered quiz block and inspect the BYOK key storage controls and Spoiler Lock notice." | Identifies client-side BYOK model (in-memory vs optional AES-GCM vault), observes Spoiler Lock active on unanswered checkpoint. |
| **T5 — Advanced Arabic NLP Studio** | "Navigate to `/tracks/advanced-nlp` and `/lab/arabic-nlp-studio`: enable destructive `ة→ه` folding, compare tokenizer fertility, and switch Hybrid RRF." | Spots collision warning, compares fertility scores across 3 tokenizers, sees Hybrid RRF reach 100% slice pass rate. |
| **T6 — Semester 4 & Reference Hub** | "Open `/reference`, search in Arabic or English for `PagedAttention` or `حقن الأوامر`, and expand an Interview Q&A card." | Uses search + course filter + tabs cleanly and follows a linked lesson or official source. |
| **T7 — Project Evidence, GitHub Verifier & Backup** | "Open `/projects/ai-backend-production-capstone` (or `AIB-100`), inspect readiness gates, and export a local JSON backup from `/profile`." | Understands milestone/evidence gates, optional cloud sync vs local-only mode, and JSON backup export. |

---

## 4. Observation Sheet Template (Per Session)

```markdown
### Pilot Session Log — Participant ID: P-__ (NOT YET RUN)
- Date / Facilitator:
- Cohort (Beginner / Backend Dev / Arabic NLP):
- OS Track & Viewport (e.g., Windows PowerShell 7 · 1440px AR Dark / Mobile 390px EN Light):

| Task | Outcome (Pass / Pass w/ Nudge / Fail) | Time (mm:ss) | Hints Used | Friction / Confusion Notes |
|---|---|---|---|---|
| T1 OS Onboarding & Entry | | | N/A | |
| T2 Lesson & Dual-Shell Lab | | | | |
| T3 Mastery & FSRS Review | | | | |
| T4 404 Found AI BYOK & Spoiler Lock | | | N/A | |
| T5 Advanced Arabic NLP Studio | | | N/A | |
| T6 Semester 4 & Reference Hub | | | N/A | |
| T7 Project Evidence & Backup | | | N/A | |
```

---

## 5. Post-Session Debrief Questions (AR / EN)
1. **OS & Bilingual Flow:** *"هل كان التنقل بين الشرح العربي وأوامر Linux/PowerShell الإنجليزية واضحاً بدون تداخل اتجاهات؟ / Was switching between Arabic prose and LTR shell/code blocks comfortable?"*
2. **404 Found AI Trust:** *"هل شعرت بالوضوح والأمان تجاه كيفية تخزين مفتاح API (BYOK) محلياً دون إرساله لخادم الأكاديمية؟ / Was the client-side BYOK key privacy guarantee clear and trustworthy?"*
3. **Pedagogical Depth:** *"هل ساعدت التلميحات الثلاثية، وقفل حرق الإجابة (Spoiler Lock)، ومختبر NLP العربي على فهم الأسباب الهندسية بعمق؟ / Did 3-tier hints, Spoiler Lock, and the Arabic NLP Studio deepen engineering intuition?"*
4. **Reference Hub Utility:** *"هل ساعدك مركز المراجع (`/reference`) وبنك أسئلة المقابلات في ربط المصطلحات بالدروس العملية؟ / Did the Reference Hub and Interview Q&A bank connect well with the lessons?"*
5. **Top Priority Fix:** *"ما أكثر تفصيل واحد تود تحسينه قبل إطلاق الدفعة الكاملة؟ / What single improvement would add the most value before full cohort rollout?"*

---

## 6. Pilot Exit Criteria (Production Cohort Rollout)
- `>= 85%` of participants complete T1–T6 without facilitator rescue.
- `0` severity-1 (blocker) RTL/BiDi, accessibility, or BYOK key-handling misunderstandings.
- `100%` of tested routes maintain 0 Axe WCAG 2.2 AA violations and 0 console/CSP errors.
