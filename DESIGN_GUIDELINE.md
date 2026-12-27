# ROBLOX 6-7 VOCAB OBBY — Antigravity Master Design & Engineering Guideline

> Drop this file into Antigravity IDE as your master design & architecture reference for **ROBLOX 6-7 VOCAB OBBY**.

## 1. Visual Identity & Design Tokens
- **Theme**: Playful, tactile **Roblox Studio / Classic Obby** aesthetic (sky-to-grass backdrop, studded baseplate, floating Obby bricks, chunky `#0f172a` borders, 3D tactile button depth).
- **Fonts**: `'Fredoka', sans-serif` (Display / Headings / Buttons / Numbers) + `'Nunito', sans-serif` (Body / Translations).
- **Palette**:
  - Sky: `#38bdf8` → `#bae6fd` → `#86efac` | Grass Baseplate: `#22c55e` (border `#15803d`)
  - Outline / Shadow: `#0f172a` (`border: 3px–4px`, hard drop shadow `0 5px 0 #0f172a` / `0 8px 0 #0f172a`)
  - BloxBux Gold: `#facc15` / `#fde047`
  - CEFR Badges: `A1` Emerald (`#16a34a`), `A2` Sky (`#0284c7`), `B1` Purple (`#9333ea`)
- **Logo**: `.rblx-logo-tilt` (36×36px tilted `-14deg` square with upright `67`).
- **3D Assets (`assets/`)**: `hero-obby.jpg`, `b1-worlds.jpg`, `mystery-crate.jpg`.

## 2. Articulated Roblox R6 Rig & Animations (`#r6-hero-svg`, `viewBox="0 0 300 175"`)
- **Joint Origins**:
  - `#r6-hero-rig` (`150px 142px`), `#r6-head-group` (`150px 64px`), `#r6-torso-group` (`150px 98px`), `#r6-arm-l` (`122px 74px`), `#r6-arm-r` (`178px 74px`), `#r6-leg-l` (`138px 118px`), `#r6-leg-r` (`162px 118px`).
- **4 Swappable Faces (`setHeroFace`)**: `idle` (classic smile), `happy` (star eyes + blush + big grin), `fail` (red X-eyes + wavy frown + dizzy stars), `hype` (cool shades).
- **Core States (`animateMascots`)**:
  - `state-idle`: Subtle breathing bob + opposite arm sway.
  - `state-67-happy` (`/e 67` & correct answer): Palms-up alternating seesaw arm motion + popping `#hand-num-6` & `#hand-num-7` blocks + joyful hop + `happy` face + `Sound.sixSeven()`.
  - `state-67-fail` (`/e oof` & wrong answer): Blocks tumble, limbs visibly detach/ragdoll apart, `fail` face, HP drops to `0 HP` (red), then respawns on SpawnLocation pad with glowing cyan `#r6-forcefield` dome + `100 HP` (green) + `Sound.respawn()`.
  - Emotes: `state-dance` (`/e dance`), `state-cheer` (`/e cheer`), `state-wave` (`/e wave`), `state-flip` (`/e flip`), `state-levelup`.

## 3. Roblox UI Widgets & Systems
- **Overhead Billboard GUI**: `#r6-billboard-rank` + live HP bar (`#r6-hp-fill`, `#r6-hp-text`).
- **Live Roblox Chat (`#rblx-chat-log`)**: Translucent 4-line feed logging server joins, `/e 67`, `/e oof`, Fever, Crate hatches, and Level-Ups.
- **Server Leaderboard (`#rblx-leaderboard-list`)**: Live XP ranking vs. `BaconHair99`, `NoobMaster67`, `ObbyQueen_VN`, `BloxKing_TR`.
- **Levels & 7 Roblox Ranks**: XP per level = `100 + (L - 1) * 50`. Ranks: `Bacon Hair` (Lv.1), `Guest 67` (Lv.3), `Obby Runner` (Lv.6), `Tower of Hell Pro` (Lv.10), `Bloxburg Builder` (Lv.15), `Dominus Legend` (Lv.20), `Roblox Admin` (Lv.30).
- **Catalog Shop & Pets**: Hats (`Blox Crown`, `6-7 Dominus Aureus`, `Rainbow Obby Wings`, `Valkyrie Helm`, `Builder Club Hat`), Pets (`Adopt Me Cube Cat`, `Golden Doge`, `Neon 6-7 Dragon`, `Pet Sim Slime`), Mystery 6-7 Crate (`100 🪙`).
- **Vocabulary Architecture**: 26 Roblox Worlds (20 A1–A2 + 6 B1 = **520 Core Words**; **6,540 Mega Pool**), EN + VN + TR, plus IndexedDB Bulk 5,000+ CSV/JSON Importer.
- **Mobile & Footer Rules**: `max-width: 100vw; overflow-x: hidden;`, `touch-action: manipulation`, 10-platform Obby track with zero horizontal scroll, and a single persistent `<footer id="footer">` outside all views linking to `https://kaancancalkan.github.io/`.
