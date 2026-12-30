# AGENTS.md — Operating Rules for `sixsevenvocabulary`

Repo: `/Users/macos/VsCode/sixsevenvocabulary`
Live vanilla-JS ESL vocabulary app (English → Vietnamese `vi`, English → Turkish `tr`), deployed on Netlify / GitHub Pages with Firebase Cloud Auto-Save (`sixseven-vocab-5685`). Real learners have saved progress in it.

## Mandatory Operating Rules

1. **Plan first.** Read `index.html`, `css/`, `js/`, `sw.js`, `scripts/`, `package.json`, `firestore.rules`, `firebase.json`. Produce an implementation plan and task list, then wait for user approval before executing. After approval, work through all phases without asking again unless a phase rule explicitly requires an approval checkpoint (such as the Phase 5 Path + Lesson mockup review).
2. **Verify claims.** Bug descriptions are leads, not facts. Reproduce each bug before fixing it. When the code disagrees with a lead, trust the code and report the exact discrepancy.
3. **Branch safety.** Work exclusively on `overhaul/v4`. Make clean phase commits (and validated 50-word batch commits in Phase 3). **Never** push or merge to `main`—pushing to `main` may deploy directly to live learners. Provide exact merge and push commands at the end.
4. **Proof, not claims.** A phase is complete only when its verification gate passes. Always record and paste the exact command and real output. For UI work, use the browser agent and capture screenshots at `1280×800` and `390×844`, in `vi` and `tr`, light and dark.
5. **Never fake a pass.** Never weaken, skip, or hardcode a test to make it green. If something fails after 3 genuine attempts, report what failed and why.
6. **Production Firebase quarantine.** **Do not touch** `js/firebase-config.js` (`sixseven-vocab-5685`) or `firestore.rules`. Never write test data to production Firestore; always isolate `*.googleapis.com` or use the Firebase Emulator / stubbed `CloudSync` during local runs, screenshots, and automated tests.
7. **Stack discipline.** Plain HTML, CSS, and vanilla JS only. No framework, no required build step, no Tailwind browser CDN.
8. **Language & UX invariants.**
   - Two translation modes only: `vi` (Vietnamese) and `tr` (Turkish). Zero `both` mode, zero cross-language leaks, zero untranslated English UI chrome.
   - Single persistent `<footer id="footer">` outside all views linking to `https://kaancancalkan.github.io/` (`Kaan Can Calkan.`).
   - Dual R6 characters dance on correct answers and cry on wrong answers without blocking clicks, honoring `prefers-reduced-motion: reduce`.
