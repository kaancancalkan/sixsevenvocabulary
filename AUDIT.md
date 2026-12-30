# Phase 1 Baseline Audit — `sixsevenvocabulary`

Generated on branch `overhaul/v4` from baseline commit `4750a2b`.

---

## 1. Saved-Data & Storage Schema

Live learners currently persist progress across **three storage layers**: `localStorage`, `IndexedDB`, and **Cloud Firestore** (`sixseven-vocab-5685`).

### 1.1 `localStorage` Keys

| Key | Owner File | Type | Purpose |
| :--- | :--- | :--- | :--- |
| `roblox_67_vocab_obby_v5` | `js/i18n-sound.js` | JSON Object | Primary learner profile, economy, avatar gear, word mastery counts, world stars, daily streak/quests, and quest tree claims. |
| `roblox_67_level_cache_v1` | `js/i18n-sound.js` | JSON Object | Mid-stage resume cache (up to 30 recent unfinished sessions) plus last active view/mode/filter preferences. |
| `color-scheme` | `index.html`, `js/app.js` | `"light" \| "dark"` | Explicit user theme override (absent when matching OS scheme). |
| `roblox_67_firebase_config_v1` | `js/firebase-sync.js` | JSON Object | Optional user-supplied Firebase Web SDK config override. |
| `roblox_67_firebase_meta_v1` | `js/firebase-sync.js` | JSON Object | Sync timestamps `{ lastSyncedAt: number, localUpdatedAt: number }`. |

#### `roblox_67_vocab_obby_v5` (`state`) Field-by-Field Breakdown

| Field | Type & Default | Word / World Reference? | Migration Requirement |
| :--- | :--- | :--- | :--- |
| `lang` | `"vi" \| "tr"` (`"vi"`) | None (older saves may have `"both"`, normalized to `"vi"` on load) | **Preserve** (`"tr"` stays `"tr"`, else `"vi"`). |
| `bux` | `number` (`150`) | None | **Preserve exact balance.** |
| `xp` | `number` (`0`) | None | **Preserve exact XP.** |
| `level` | `number` (`1`) | Derived via `getLevelInfo(state.xp).level` (`100 + (L-1)*50` curve) | **Preserve / derive from `xp`.** |
| `muted` | `boolean` (`false`) | None | **Preserve.** |
| `ownedHats` | `string[]` (`["none"]`) | Hat IDs: `"none"`, `"crown"`, `"dominus"`, `"wings"`, `"viking"`, `"tophat"` | **Preserve.** |
| `equippedHat` | `string` (`"none"`) | Hat ID | **Preserve.** |
| `ownedPets` | `string[]` (`["none"]`) | Pet IDs: `"none"`, `"cat"`, `"doge"`, `"dragon"`, `"slime"` | **Preserve.** |
| `equippedPet` | `string` (`"none"`) | Pet ID | **Preserve.** |
| `mastered` | `Record<string, number>` (`{}`) | **YES — keyed by raw English string `w.en`** (e.g., `{"dog": 3, "big dog": 1, "experiment": 2}`) storing cumulative correct answers. | **Migrate:** Map matching real headwords/collocations (case-insensitive) to new stable `wordProgress[wordId]` (`masteryScore` `1..5`, `mistakes: 0`, `nextReviewAt`); drop deleted procedural `MEGA_WORDS` phrases (`"big dog"`, `"see a cat"`). |
| `stageStars` | `Record<string, number>` (`{}`) | **YES — keyed by legacy `RAW_WORLDS` `groupId`** (`"animals"`, `"food"`, ..., `"science_b1"`, or `"custom_*"`) → `1..3` stars. | **Migrate / Preserve:** Map legacy world stars onto matching themed Units/Lessons where applicable and keep `stageStars` intact so `QUEST_TREE_BRANCHES` star/B1 counters never regress. |
| `feverCount` | `number` (`0`) | None | **Preserve.** |
| `audioCount` | `number` (`0`) | None | **Preserve.** |
| `questTreeClaimed` | `Record<string, boolean>` (`{}`) | Node IDs (`tree_obby_1..3`, `tree_vocab_1..3`, `tree_voice_1..3`) | **Preserve.** |
| `daily` | `{ date, streak, grandClaimed, quests }` | `date`: `"YYYY-MM-DD"`, `streak`: consecutive day count, `grandClaimed`: boolean, `quests`: array of 5 daily quest objects (`obby_runner`, `flash_master`, `fever_hype`, `spell_pro`, `audio_ear`) | **Preserve** (`streak`, `date`, `grandClaimed`, and active daily quest progress). |

#### `roblox_67_level_cache_v1` (`LevelCache`) Field-by-Field Breakdown

| Field | Type | Word / World Reference? | Migration Requirement |
| :--- | :--- | :--- | :--- |
| `lastView` | `string` | View ID (`"map"`, `"game"`, `"flashcards"`, `"library"`, `"shop"`, `"import"`) | Map legacy `"map"` → `"path"`, `"library"` → `"dictionary"`, `"import"` → `"dictionary"`. |
| `gameMode` | `string` | Mode ID (`"blitz"`, `"enpick"`, `"listen"`, `"pairs"`, `"sentence"`, `"speedrun"`, `"boss"`, `"spell"`) | Adapt cleanly to Path lesson / Arcade modes. |
| `poolMode` | `"core" \| "mega"` | Legacy procedural pool toggle | Deprecated & ignored once `MEGA_WORDS` is deleted. |
| `cefrFilter` | `"ALL" \| "A1" \| "A2" \| "B1"` | CEFR filter | Preserve where applicable. |
| `lastSessionKey` | `string \| null` | **YES — `"${groupId}::${mode}"`** | Validate on load; discard gracefully if session belongs to deleted procedural words. |
| `sessions` | `Record<string, Session>` | **YES — `session.groupId`, `session.words[]` (`{en, vi, tr, cefr, emoji, groupId, groupName}`), and `session.pairsMatched[]` (`en[]`)** | Upgrade to store stable lesson `id`, `wordId` references, exercise queue, per-item miss counts, and progress; gracefully discard legacy procedural sessions without throwing. |

### 1.2 `IndexedDB` (`Roblox67VocabDB`)

- **Object Store:** `customWords` (`keyPath: "id"`, `autoIncrement: true`)
- **Record Shape:** `{ id: number, en: string, vi: string, tr: string, group: string, cefr: "A1"|"A2"|"B1", emoji: string }`
- **Word Reference:** Every record defines a custom learner-imported word grouped by `group`. Must remain readable and manageable from the Dictionary CSV/JSON Import modal.

### 1.3 Cloud Firestore (`sixseven-vocab-5685`)

- **Document Path:** `users/{auth.uid}/saves/main` (enforced by `firestore.rules`: `request.auth != null && request.auth.uid == userId`)
- **Payload Shape (`schemaVersion: 1`):**
  ```json
  {
    "schemaVersion": 1,
    "updatedAt": 1735530000000,
    "serverUpdatedAt": "<Firestore ServerTimestamp>",
    "reason": "state | levelCache | manual | flush | initial-seed | google-signin",
    "state": { "...same shape as roblox_67_vocab_obby_v5..." },
    "levelCache": { "...same shape as roblox_67_level_cache_v1..." }
  }
  ```
- **Conflict Resolution (`js/firebase-sync.js`):**
  - Unions `ownedHats`, `ownedPets`, `questTreeClaimed`, and `mastered`; takes `Math.max` for `xp`, `stageStars[k]`, `feverCount`, `audioCount`; picks newer `bux` by timestamp; merges same-day `daily.quests` by `Math.max(progress)` and `Boolean(claimed)`.
  - **Overhaul Requirement:** `mergePlayerStates` must run legacy v1 payloads through the same word-ID migration before merging, and merge new v2 fields (`wordProgress` by max mastery/latest review timestamp, `lessonProgress` by completed/max stars) so cross-device sync between old cloud saves and v4 clients never loses data.

---

## 2. Surviving Features Inventory

Every item below currently exists for live users and **must survive** into the overhauled v4 app:

1. **Bilingual Translation Switcher (`VN | TR`):** Instant UI & content switch between Vietnamese (`vi`) and Turkish (`tr`), persisted in `state.lang`.
2. **Economy & Progression:** BloxBux balance, XP curve (`100 + (L-1)*50`), Level-Up celebration & BloxBux bonus (`50 * newLevel`), 7 Rank tiers, and `6-7 FEVER` (`2×` multiplier on 6+ streak).
3. **Daily Streak, Daily Quests & 3-Branch Quest Tree:** Calendar-day streak counter, midnight reset countdown, 5 Daily Quests + 5/5 Grand Completion Chest, and the 9-node Quest Tree modal (`<dialog id="quests-modal">`).
4. **Avatar Shop & Mystery 6-7 Crate:** 6 Hats, 5 Companion Pets, 100-Bux Mystery Crate with 60-Bux duplicate refund, and live SVG gear rendering on the R6 mascot.
5. **Dual R6 Character Reactions:** Two R6 characters (`6` and `7`) dancing on correct answers and crying with tears on wrong answers, plus Web Audio SFX (`sixSeven`, `cry`, `coin`, `levelUp`, `crate`) and Mute toggle.
6. **Realistic Voice Engine & `0.68x` Slow Turtle Audio:** Human dictionary MP3 lookup (`api.dictionaryapi.dev`, cached with `AbortSignal.timeout`) + pitch-preserved `0.68x` slow playback + Neural `SpeechSynthesis` fallback + live `.is-speaking` indicator.
7. **Exercise & Arcade Variety:**
   - Core learning exercises (Meaning choice, English choice, Listening with `0.68x` turtle, Tap Pairs, Word-Bank Sentence Builder, Typing/Spelling) — graduating into the structured **Winding Path** (`Units → Lessons` + `Weak Words Review`).
   - Fast-paced Roblox mini-games (**Tower Speedrun 45s**, **6-7 Boss Raid**, **Match Madness**) — graduating into the dedicated **Arcade** tab.
8. **3D Flashcards (`Flashcards` tab):** Interactive flip cards with audio, `0.68x` slow audio, and deck completion bonus.
9. **Searchable Vocabulary Reference (`Dictionary` tab):** Search by English or active translation language, filter by CEFR / Unit, normal & `0.68x` slow audio triggers, plus custom CSV/JSON word import/clear (`IndexedDB`).
10. **Mid-Lesson Checkpoint Resume (`LevelCache`):** Reloading or leaving mid-lesson saves progress and resumes seamlessly.
11. **Firebase Cloud Auto-Save (`CloudSync`):** Anonymous zero-friction backup, Google Sign-In account linking (`linkWithPopup`), manual Sync Now, custom Firebase config dialog (`<dialog id="cloud-modal">`), and offline reconnect flush.
12. **Adaptive Light / Dark Theme & Accessibility:** Zero-FOUC theme toggle, keyboard shortcuts (`1–4`, `Enter`, `R`, `S`), `prefers-reduced-motion` support, and the single persistent `<footer id="footer">` linking to `https://kaancancalkan.github.io/` (`Kaan Can Calkan.`).

---

## 3. Baseline Code Audit Findings (Verified Against Source)

1. **Nested Interactive Elements Breaking 2×2 Choice Grid (`js/i18n-sound.js` + `js/game.js`):**
   - `renderSpeakableWords()` outputs `<button class="duo-phrase-speaker">` for multi-word items and `<span role="button" tabindex="0">` for single words.
   - `renderQuestion()` places `renderSpeakableWords()` inside `<button class="choice-tile">` in `blitz`/`speedrun`/`boss` and `enpick`. Whenever a multi-word entry appears, the HTML5 parser closes the outer `<button class="choice-tile">` early and places `.duo-phrase-speaker` as a sibling grid cell inside `#blitz-area`.
2. **Service Worker HTTP-Cache Staleness (`sw.js`):**
   - `roblox-67-vocab-v3` uses `fetch(request)` without `cache: "no-cache"`, allowing the browser's HTTP disk cache to satisfy SW network-first fetches with stale JS/CSS, and `cache.addAll(CORE_ASSETS)` fails atomically if any legacy asset path changes.
3. **Procedural Vocabulary Slop (`js/vocab-data.js`):**
   - `MEGA_WORDS` generates 6,020 synthetic adjective+noun / verb+noun combinations (`"super table"`, `"magic fridge"`, `"see a homework"`) and `buildWordSentence()` reuses ~20 rigid sentence frames (`"This X is very useful"`, `"Everything looks X today"`) across thousands of items, with zero IPA or part-of-speech metadata.
4. **Remaining Language Isolation Leaks (`js/vocab-data.js`, `js/shop-quests.js`, `index.html`):**
   - World titles (`"Animals Obby"`, `"Science Lab (B1)"`), Shop item titles (`"Blox Crown"`, `"Cube Cat"`), Rank titles (`"Bacon Hair"`), several ARIA labels, and the CSV import placeholder still expose English or mixed VN+TR text regardless of selected language.
5. **CSS Bloat, Unlayered `.hidden` Override & Viewport Push-Down (`css/style.css` + Tailwind CDN):**
   - `index.html` loads `@tailwindcss/browser@4` (`@layer utilities`) while `css/style.css` (2,575 unlayered lines) defines `.fever-pill { display: inline-flex; }`, overriding `.hidden` so `#fever-banner` is permanently visible even at 0 streak and overlaps prompt text (`baseline_game_enpick_1280_vi_light.png`).
   - `.emote-chip-danger` uses `#fecdd3` text on `rgba(244,63,94,0.24)`, rendering `/e cry` illegible in light mode (`baseline_map_1280_vi_light.png`).
   - Persistent multi-row header + in-game mode bar + 3D track push `#blitz-area` choices completely below the `1280×800` fold, and `#blitz-area > *` fractures from `4` expected grid children into `8` (Blitz) or `12` (EN Pick) DOM children on multi-word items.
   - Unused selectors remain across `css/style.css` (`rblx-bg-world`, `sky-grid-overlay`, `rblx-cloud`, `rblx-baseplate`, `floating-obby-part`, `rblx-hero-banner`, `hero-scrim`, `rblx-chat-box`, `rblx-leaderboard`, `fx-67-stamp`, `fx-oof-banner`, etc.).
