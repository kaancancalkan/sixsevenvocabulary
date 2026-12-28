# ROBLOX 6-7 VOCAB OBBY — Antigravity Master Design & Animation Guideline (v3.0)

> Master UI, Animation, Sound, and Architecture specification for **ROBLOX 6-7 VOCAB OBBY** (synced with NotebookLM MCP).

## 1. Calm Matte UI System (v3.0 Low Eye-Fatigue Standard)
- **Philosophy**: Tactile Duolingo clarity × Roblox 6-7 charm — zero visual clutter, zero loud sky gradients, zero harsh 3px black outlines.
- **Surfaces**:
  - Light mode canvas: `#f4f6fa` | Elevated cards: `#ffffff` | Soft borders: `1.5px solid #cbd5e1` | Soft shadow: `0 4px 14px rgba(15, 23, 42, 0.06)` + tactile `3px` bottom lip.
  - Dark mode canvas: `#0f172a` | Elevated cards: `#1e293b` | Soft borders: `1.5px solid #334155` | Soft glow elevation.
- **Typography**: `'Fredoka', sans-serif` (Display / Titles / Mode Cards / Keycaps) + `'Nunito', sans-serif` (Body / Translations / Sentences).
- **Compact Studio Header**: Mini R6 preview + `/e 67` & `/e cry` quick emote buttons + Navigation tabs (`Worlds`, `Flashcards`, `Library`, `Shop`, `Import`) + slim XP progress rail.
- **Above-the-Fold 8-Mode Hub (4×2 Grid)**:
  1. `blitz` — **Obby Blitz** (Soft Amber `#fef3c7` / `#f59e0b`): EN → Meaning 4-choice.
  2. `enpick` — **EN Pick** (Soft Sky `#e0f2fe` / `#0284c7`): Meaning → Tap English (each tile speaks on tap).
  3. `listen` — **Listening Obby** (Soft Violet `#ede9fe` / `#7c3aed`): Audio-first + Slow Turtle (`S`).
  4. `pairs` — **Tap Pairs / Match Madness** (Soft Emerald `#dcfce7` / `#16a34a`): 5×5 Duolingo-style tap matching.
  5. `sentence` — **Word Bank** (Soft Coral `#ffedd5` / `#ea580c`): Tap-to-speak sentence assembly.
  6. `speedrun` — **Tower Speedrun** (Soft Teal `#ccfbf1` / `#0d9488`): 45s timer, `+3s / -4s`, `2x` BloxBux.
  7. `boss` — **6-7 Boss Raid** (Soft Rose `#ffe4e6` / `#e11d48`): 100 HP Boss vs 100 HP Squad, `+150 Bux` Chest.
  8. `spell` — **Luau Spell** (Soft Gold `#fef9c3` / `#ca8a04`): Interactive letter tile spelling.
- **1-Click Launch & In-Game Switcher**: Clicking any mode card launches `#view-game` immediately (`setGameMode(mode, true)`), with an in-game 8-mode switcher bar (`#inmode-*`) and `1–4` keyboard shortcuts across all choice modes.
- **Strict Language Isolation**: `vi` shows zero Turkish; `tr` shows zero Vietnamese; `both` shows both cleanly.

## 2. Dual-Character Roblox R6 Animation System (`showCenterDuoOverlay`)
- **Center-Screen Stage (`.duo-center-stage`)**: Appears dead-center over the viewport on every correct or wrong answer without blocking layout flow.
- **Characters**:
  - **Character 6 (Left)**: Emerald torso (`#16a34a`) with bold yellow `6`, blue legs (`#1d4ed8`), yellow R6 head.
  - **Character 7 (Right)**: Royal purple torso (`#7c3aed`) with cyan `7`, crimson legs (`#e11d48`), yellow R6 head.
- **State A — 6-7 Victory Dance (`.duo-mode-dance`, `1750ms`)**: Spring-physics alternating jump & squash-and-stretch (`cubic-bezier(0.34, 1.56, 0.64, 1)`), opposite-phase seesaw arms raising `6` and `7`, star-shaped happy eyes + blush, floating golden `6`/`7` blocks and musical notes (`♪`, `♫`), plus combo badge.
- **State B — Wrong Answer Cry (`.duo-mode-cry`, `1850ms`)**: Synchronized hunched sob-shiver, animated sky-blue waterfall tear streams (`duo-tear-stream`), bouncing droplets, pulsing tear puddle beneath both feet, bobbing grey rainclouds with falling rainlines, and stage camera shake.

## 3. Visual Assets (`assets/`)
- `assets/ui-design-v3.jpg` — Calm Matte 8-Mode Hub & Duolingo Question Card UI showcase.
- `assets/anim-duo-67-sheet.jpg` — 3D Keyframe Sheet for 2-Character R6 6-7 Victory Dance & Wrong Answer Cry.
- `assets/arena-boss-speedrun.jpg` — 3D Arena Key Art for 6-7 Boss Raid & Neon Tower Speedrun.
- Legacy 3D assets: `assets/mystery-crate.jpg`, `assets/hero-obby.jpg`, `assets/b1-worlds.jpg`.

## 4. Levels, Quests, Vocabulary & Guardrails
- **Levels & Ranks**: XP per level `100 + (L - 1) * 50`, 7 Roblox Ranks (`Bacon Hair` → `Roblox Admin`).
- **Vocabulary**: 26 Roblox Worlds (20 A1–A2 + 6 B1 = 520 Core Words; 6,540 Mega Pool) + IndexedDB 5,000+ CSV/JSON importer.
- **Mobile & Footer**: `max-width: 100vw; overflow-x: hidden;`, `touch-action: manipulation`, single persistent `<footer id="footer">` outside all views linking to `https://kaancancalkan.github.io/`.
