# Stage 4D & 4E — Accessibility, Contrast, RTL & Responsive Reliability Audit

**Date:** 2026-11-29  
**Scope:** Stages 4D (WCAG 2.2 AA, Keyboard, Focus, Contrast, RTL/LTR) and 4E (Responsive 360px–1440px, 200% Zoom Reflow, Touch Targets)  
**Target:** Prototype 0.4 (`AI Engineering Academy`)

---

## 1. Automated & Browser-Verified Test Scope

Executed via Playwright Chromium (`tests/e2e/accessibility-responsive.spec.ts`) + `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag22aa`) against the live local app on `http://127.0.0.1:3000`:

1. **Axe WCAG 2.2 AA Dual-Locale / Dual-Theme Matrix (20 Route Scans):**
   - **Pass 1 (Arabic RTL + Dark Theme):** `/`, `/learn`, `/course/linux-environment`, `/lesson/aib-100-linux-files-terminal`, `/lab/linux-aib100`, `/projects/linux-ai-service-scaffold`, `/review`, `/dashboard`, `/profile`, `/author` -> **0 Axe violations, 0 console/page errors**.
   - **Pass 2 (English LTR + Light Theme):** All 10 routes above -> **0 Axe violations, 0 console/page errors**.
2. **Keyboard Navigation & Focus Management Checks:**
   - **Skip Link:** `Tab` on `/` focuses `.skip-link`; `Enter` moves focus to `<main id="main-content" tabIndex={-1}>`.
   - **Mobile Drawer Escape & Focus Return (`390×844`):** Opening drawer sets `aria-expanded="true"`; pressing `Escape` closes the drawer and returns focus cleanly to the hamburger trigger button (`menuButtonRef`).
   - **Quiz Radiogroup Arrow Keys:** On `/review` Sample Bank, focusing the first `role="radio"` option and pressing `ArrowDown` moves selection and DOM focus to option 2 (`aria-checked="true"`).
   - **Quiz Feedback Focus:** Submitting a checkpoint moves focus to the `role="status"` feedback region.
3. **Responsive Reflow & Overflow Checks (`scrollWidth - clientWidth <= 1`):**
   - Verified across 9 critical routes at **5 viewports**: `360×800`, `390×844`, `768×1024`, `1024×768`, `1440×900`.
   - Verified **200% zoom reflow** (`640×450` CSS pixels) on `/`, `/lesson/aib-100-linux-files-terminal`, `/lab/linux-aib100`, and `/author`.
4. **Visual Screenshot Inspection (6 PNG Captures):**
   - Visually inspected desktop (`1440×900`) and mobile (`390×844`) captures in both Arabic RTL Dark and English LTR Light (`desktop-home-ar-dark.png`, `desktop-lesson-ar-dark.png`, `desktop-author-ar-dark.png`, `desktop-dashboard-en-light.png`, `mobile-home-en-light.png`, `mobile-lesson-en-light.png`).

---

## 2. Accessibility & Layout Defects Found & Fixed During Audit

| Defect | Root Cause | Fix Applied | Verification |
| :--- | :--- | :--- | :--- |
| **Light-mode warning & success contrast failure** | `--color-warning` (`#B45309`) measured `3.88:1`–`4.43:1` over light `surface-2` / tinted warning background on `/learn`; `--color-success` (`#15803D`) bordered `4.4:1` on `#EDF1F7`. | Updated `html.light` in `src/index.css` to `--color-warning: #92400E` and `--color-success: #166534`. | Axe WCAG 2.2 AA (`0` violations across all 10 light routes). |
| **Light-mode `.brand-gradient-bg` dark-on-dark button text** | Visual inspection of `desktop-dashboard-en-light.png` & `mobile-home-en-light.png` showed `text-[#07111D]` over light-mode dark gradient (`#0369A1`→`#6D28D9`) — invisible to Axe gradient heuristics. | Added `html.light .brand-gradient-bg { color: #FFFFFF !important; }` in `src/index.css`. | Visually confirmed crisp white text in re-captured PNGs. |
| **Theme/direction FOUC & stale transition state on Light reload** | `index.html` hard-coded `<html class="dark">`, so reloading in Light caused `transition-colors` elements to stay dark (`#171D27`) mid-transition for `150ms`. | Added synchronous pre-paint inline `<script>` in `index.html` `<head>` applying saved `ai_eng_lang`, `ai_eng_theme`, and `ai_eng_reduced_motion` prior to render. | Visually confirmed clean light surfaces immediately on first paint in `desktop-dashboard-en-light.png` and `mobile-home-en-light.png`. |
| **157px horizontal overflow on `/` at `768×1024`** | `Navbar.tsx` switched to desktop horizontal nav at `md` (`768px`), wider than 768px with brand + 5 links + 3 actions. | Changed desktop nav & mobile drawer breakpoints from `md:` to `lg:` (`1024px`) in `src/components/Navbar.tsx`. | Playwright overflow check `<= 1px` across all 5 viewports. |
| **Radiogroup `ArrowDown` failed to advance from unfocused selection & skipped DOM focus** | `QuizCheckpoint.tsx` and `PredictionBlock.tsx` derived next option only from `selectedSingle` instead of focused index and did not move `.focus()`. | Added `radioRefs` and focus-aware `ArrowDown`/`ArrowRight`/`ArrowUp`/`ArrowLeft` selection + `.focus()` transfer in both components. | Playwright keyboard test passing. |
| **RTL stat alignment drift in Author Studio** | Placing `ltr-isolate` on full-width `<p>` in `AuthorPreviewPage.tsx` left-aligned numbers away from right-aligned Arabic labels. | Moved `ltr-isolate` onto `<span className="ltr-isolate inline-block">` inside normal RTL-aligned `<p>` elements. | Visually verified in `desktop-author-ar-dark.png`. |
| **Heading hierarchy & landmark gaps** | Missing `<main>` on `/`, `h1 -> h3` jumps on Home/Dashboard/Review, and sub-44px icon/utility buttons on Quiz/Terminal/Projects/Author. | Added Skip Link + `#main-content` landmark, normalized `h1 -> h2 -> h3` hierarchy, raised interactive controls to `min-h-[44px]`, added `role="log" aria-live="polite"` in `SimulatedTerminal.tsx`. | Axe `0` violations + keyboard inspection. |

---

## 3. Honest Boundaries & Remaining Manual Verification

Automated `@axe-core/playwright` testing catches structural, contrast, ARIA, and landmark defects (~30–40% of real-world WCAG criteria), **not full human assistive-technology usability**. Before claiming full WCAG 2.2 AA conformance in production, run manual checks for:

1. **Screen Reader Walkthroughs (NVDA + Firefox/Chrome on Windows, VoiceOver on macOS/iOS, TalkBack on Android):**
   - Verify Arabic RTL announcement cadence inside mixed Arabic/English lesson blocks and `.ltr-isolate` terminal/code spans.
   - Verify `SimulatedTerminal` `role="log"` live command announcements are helpful without flooding output on `ls -la`.
2. **Switch / Voice Control Testing:**
   - Verify matching-question two-step selection and ordering move-up/move-down buttons with speech recognition labels.
3. **Browser Zoom & OS High Contrast Mode:**
   - Test Windows High Contrast / `forced-colors: active` mode across custom CSS variable borders and `.gradient-border-composer`.
