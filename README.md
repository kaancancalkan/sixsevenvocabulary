# 6-7 VOCAB OBBY — Studio Edition (A1–B1 English • VN / TR)

A handcrafted, Roblox Studio-inspired English vocabulary game built with modern Baseline Web Platform APIs and **Duolingo-style tap-to-speak audio** for Vietnamese (`VN`) and Turkish (`TR`) learners across **CEFR A1, A2, and B1**.

## Highlights

- **Duolingo-Style Tap-to-Speak & Slow Turtle Mode (`0.68x`)**:
  - Click or tap **any English word** (or individual word token in multi-word phrases) anywhere in the app to hear real studio human pronunciation (with Neural SpeechSynthesis fallback) and a live 3-bar soundwave animation.
  - Dedicated **Normal (`R`)** and **Slow Turtle (`S`, pitch-preserved `0.68x`)** audio controls across game stages, flashcards, and the library.
- **4 Interactive English Game Modes**:
  1. **Obby Blitz** — Read/hear the English word and pick the matching meaning; reveals clickable English audio chips on all 4 options after answering.
  2. **EN Pick** — Read the VN/TR meaning and tap the matching English card; tapping any choice immediately pronounces that English word aloud.
  3. **Tap Pairs** — Duolingo-style 5×5 live word-matching board where every English tile speaks on tap and advances the 3D Obby runner.
  4. **Luau Spell** — Listen to the target word and assemble letter tiles (tap placed tiles to undo).
- **Modern Baseline Web Platform Architecture**:
  - Native adaptive **Light & Dark Mode** via `<meta name="color-scheme" content="light dark">`, CSS `light-dark()`, and zero-FOUC system-revertible theme toggle.
  - Smooth SPA **View Transitions API** (`document.startViewTransition`) with programmatic accessibility focus routing.
  - Native top-layer `<dialog closedby="any">` Daily Quests modal with `@starting-style` and discrete `overlay`/`display` transitions.
  - Physics-tuned articulated **R6 SVG Character Rig** with squash-and-stretch anticipation, blinking idle state, dynamic ground contact shadow, `/e 67` & `/e oof` ragdoll respawn, and pauseable background motion (`WCAG 2.2.2`).
  - Installable **PWA Web App Manifest** (`manifest.webmanifest`) + offline `localStorage` & `IndexedDB` bulk 5,000+ CSV/JSON importer.

## Run Locally

```bash
npm run dev
# or: python3 -m http.server 8000
```

Validate JavaScript syntax:

```bash
npm run check
```

## Author

© [Kaan Can Calkan](https://kaancancalkan.github.io/) — All Rights Reserved.
