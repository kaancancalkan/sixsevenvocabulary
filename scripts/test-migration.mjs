import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function createMigrationVM(initialStorage = {}) {
  const storage = new Map(Object.entries(initialStorage));
  const dummyEl = () => ({
    textContent: "",
    innerHTML: "",
    value: "ALL",
    checked: false,
    disabled: false,
    hidden: false,
    open: false,
    className: "",
    dataset: {},
    style: { setProperty() {} },
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    setAttribute() {},
    getAttribute() { return ""; },
    removeAttribute() {},
    replaceChildren() {},
    appendChild() {},
    focus() {},
    click() {},
    scrollIntoView() {},
    closest() { return null; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 40 }; },
    getContext() { return { clearRect() {}, save() {}, restore() {}, translate() {}, rotate() {}, fillRect() {}, strokeRect() {}, fillText() {}, strokeText() {} }; }
  });

  const sandbox = {
    console, Math, Date, Set, Map, Array, Object, String, Number, Boolean, RegExp, JSON, Promise, encodeURIComponent,
    innerWidth: 1280, innerHeight: 800,
    navigator: { onLine: true },
    location: { protocol: "http:", hostname: "127.0.0.1", search: "" },
    setTimeout: () => 1, clearTimeout: () => {}, setInterval: () => 1, clearInterval: () => {},
    requestAnimationFrame: () => 1, addEventListener: () => {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    AbortSignal: globalThis.AbortSignal,
    speechSynthesis: { getVoices: () => [], cancel() {}, speak() {} },
    SpeechSynthesisUtterance: class {},
    fetch: async () => ({ ok: false }),
    localStorage: {
      getItem: k => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: k => storage.delete(k)
    },
    document: {
      body: dummyEl(),
      documentElement: { scrollWidth: 1280 },
      visibilityState: "visible",
      getElementById: () => dummyEl(),
      querySelector: () => dummyEl(),
      querySelectorAll: () => [],
      createElement: () => dummyEl(),
      addEventListener: () => {}
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);

  for (const rel of [
    "js/i18n-sound.js",
    "data/vocab-a1.js",
    "data/vocab-a2.js",
    "data/vocab-b1.js",
    "data/curriculum.js",
    "js/vocab-data.js",
    "js/shop-quests.js",
    "js/game.js",
    "js/flashcards-library.js",
    "js/firebase-sync.js",
    "js/app.js"
  ]) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), ctx, { filename: rel });
  }
  return { ctx, storage };
}

/* =========================================================================
   SUITE 1: OLD-FORMAT LOCALSTORAGE v5 FIXTURE -> NEW STABLE WORD IDS
   - Real words (dog, experiment, grandma, confident) map to stable v4 IDs
   - Deleted fake MEGA_WORDS ("magic sofa", "see a dog", "important gravity",
     "super banana") are dropped cleanly without corrupting state
   - Economy (BloxBux, XP, level), streak, purchases, quests, stageStars, and
     settings survive 100% intact
   ========================================================================= */
{
  const legacyV5State = {
    lang: "both",
    bux: 1420,
    xp: 950,
    level: 6,
    muted: true,
    ownedHats: ["none", "crown", "dominus", "wings"],
    equippedHat: "dominus",
    ownedPets: ["none", "dragon", "cat"],
    equippedPet: "dragon",
    mastered: {
      dog: 4,
      experiment: 2,
      grandma: 3, // alias -> grandmother
      confident: 5,
      "magic sofa": 3, // fake procedural MEGA_WORD -> must be dropped
      "see a dog": 2, // fake procedural MEGA_WORD -> must be dropped
      "important gravity": 4, // fake procedural B1 MEGA_WORD -> must be dropped
      "super banana": 1 // fake procedural MEGA_WORD -> must be dropped
    },
    stageStars: {
      animals: 3,
      science_b1: 2
    },
    feverCount: 7,
    audioCount: 42,
    questTreeClaimed: {
      tree_obby_1: true,
      tree_vocab_1: true
    },
    daily: {
      date: "2026-12-30",
      streak: 14,
      grandClaimed: false,
      quests: [
        { id: "obby_runner", progress: 6, target: 8, reward: 120, claimed: false },
        { id: "audio_ear", progress: 4, target: 4, reward: 80, claimed: true }
      ]
    }
  };

  const legacyLevelCache = {
    lastView: "game",
    gameMode: "blitz",
    poolMode: "mega",
    cefrFilter: "ALL",
    lastSessionKey: "animals::blitz",
    sessions: {
      "animals::blitz": {
        groupId: "animals",
        title: "Animals Obby",
        gameMode: "blitz",
        poolMode: "mega",
        words: [
          { en: "magic sofa", vi: "ghế phép thuật", tr: "sihirli kanepe", cefr: "A2" },
          { en: "dog", vi: "con chó", tr: "köpek", cefr: "A1" },
          { en: "see a cat", vi: "thấy mèo", tr: "kedi görmek", cefr: "A1" },
          { en: "cat", vi: "con mèo", tr: "kedi", cefr: "A1" },
          { en: "bird", vi: "con chim", tr: "kuş", cefr: "A1" }
        ],
        index: 3, // pointing at "cat" after 2 dropped fake items before index 3 -> should adjust to index 1!
        correct: 2,
        mistakes: 0,
        streak: 2,
        buxEarned: 30,
        xpEarned: 50,
        updatedAt: 1700000000000
      },
      "fake_only::blitz": {
        groupId: "house",
        title: "Fake Mega Session",
        gameMode: "blitz",
        words: [
          { en: "magic sofa", vi: "x", tr: "y" },
          { en: "golden fridge", vi: "x", tr: "y" }
        ],
        index: 0,
        updatedAt: 1700000000000
      }
    }
  };

  const { ctx } = createMigrationVM({
    roblox_67_vocab_obby_v5: JSON.stringify(legacyV5State),
    roblox_67_level_cache_v1: JSON.stringify(legacyLevelCache)
  });

  const out = vm.runInContext(`(() => {
    loadState();
    buildVocabularyDatabase();
    return {
      state: JSON.parse(JSON.stringify(state)),
      cache: JSON.parse(JSON.stringify(LevelCache.load())),
      dogId: resolveVerifiedWord("dog")?.id,
      expId: resolveVerifiedWord("experiment")?.id,
      gmaId: resolveVerifiedWord("grandmother")?.id,
      confId: resolveVerifiedWord("confident")?.id,
      b1TreeStatus: getQuestTreeNodeStatus(getAllQuestTreeNodes().find(n => n.id === "tree_vocab_3"))
    };
  })()`, ctx);

  // 1. Non-word player assets & settings preserved 100%
  assert.equal(out.state.schemaVersion, 4);
  assert.equal(out.state.lang, "vi", "Legacy 'both' normalized to 'vi'");
  assert.equal(out.state.bux, 1420, "BloxBux preserved");
  assert.equal(out.state.xp, 950, "XP preserved");
  assert.equal(out.state.muted, true, "Muted setting preserved");
  assert.deepEqual(out.state.ownedHats.sort(), ["crown", "dominus", "none", "wings"], "Owned hats preserved");
  assert.equal(out.state.equippedHat, "dominus", "Equipped hat preserved");
  assert.deepEqual(out.state.ownedPets.sort(), ["cat", "dragon", "none"], "Owned pets preserved");
  assert.equal(out.state.equippedPet, "dragon", "Equipped pet preserved");
  assert.equal(out.state.daily.streak, 14, "14-day streak preserved");
  assert.equal(out.state.daily.quests.length, 2, "Daily quests preserved");
  assert.equal(out.state.feverCount, 7, "feverCount preserved");
  assert.equal(out.state.audioCount, 42, "audioCount preserved");
  assert.equal(out.state.questTreeClaimed.tree_obby_1, true, "Quest tree claims preserved");

  // 2. Real legacy words mapped to immutable v4 IDs with capped 0..5 masteryScore
  assert.ok(out.dogId && out.state.wordProgress[out.dogId], "dog mapped to stable v4 ID");
  assert.equal(out.state.wordProgress[out.dogId].masteryScore, 4);
  assert.ok(out.expId && out.state.wordProgress[out.expId], "experiment mapped to stable v4 ID");
  assert.equal(out.state.wordProgress[out.expId].masteryScore, 2);
  assert.ok(out.gmaId && out.state.wordProgress[out.gmaId], "grandma alias mapped to grandmother ID");
  assert.equal(out.state.wordProgress[out.gmaId].masteryScore, 3);
  assert.ok(out.confId && out.state.wordProgress[out.confId], "confident mapped to stable v4 ID");
  assert.equal(out.state.wordProgress[out.confId].masteryScore, 5);

  // 3. Fake procedural MEGA_WORDS dropped completely
  assert.equal(Object.keys(out.state.wordProgress).length, 4, "Only the 4 real words exist in wordProgress");
  assert.equal("magic sofa" in out.state.mastered, false, "Fake 'magic sofa' dropped from mastered");
  assert.equal("see a dog" in out.state.mastered, false, "Fake 'see a dog' dropped from mastered");
  assert.equal("important gravity" in out.state.mastered, false, "Fake 'important gravity' dropped from mastered");
  assert.equal("super banana" in out.state.mastered, false, "Fake 'super banana' dropped from mastered");

  // 4. Legacy world stars preserved & projected onto mapped units (and B1 quest tree progress preserved)
  assert.equal(out.state.stageStars.animals, 3);
  assert.equal(out.state.stageStars.science_b1, 2);
  assert.ok(out.b1TreeStatus.rawCurrent >= 1, "Legacy science_b1 star still satisfies B1 Quest Tree node");

  // 5. LevelCache sanitized: poolMode deleted, fake words stripped, session index adjusted, 100%-fake session dropped
  assert.equal("poolMode" in out.cache, false, "poolMode stripped from LevelCache");
  assert.equal("fake_only::blitz" in out.cache.sessions, false, "Session with only deleted fake words dropped cleanly");
  const cleanSess = out.cache.sessions["animals::blitz"];
  assert.ok(cleanSess, "Mixed session with 3 real words survives");
  assert.deepEqual(cleanSess.words.map(w => w.en), ["dog", "cat", "bird"], "Only verified words remain in cached session");
  assert.equal(cleanSess.index, 1, "Index adjusted from 3 -> 1 so player resumes on 'cat' cleanly");
}

/* =========================================================================
   SUITE 2: FIRESTORE CLOUDSYNC MERGE BETWEEN LEGACY v1 CLOUD DOC & v4 LOCAL
   ========================================================================= */
{
  const { ctx } = createMigrationVM();
  const cloudMerge = vm.runInContext(`(() => {
    buildVocabularyDatabase();
    const dogId = resolveVerifiedWord("dog").id;
    const bookId = resolveVerifiedWord("book").id;

    const localV4 = migrateSavedStateToV4({
      lang: "tr",
      bux: 600,
      xp: 400,
      ownedHats: ["none", "crown"],
      equippedHat: "crown",
      wordProgress: {
        [dogId]: { masteryScore: 3, mistakes: 1, nextReviewAt: 1800000000000, weak: false, lastSeenAt: 1750000000000 }
      },
      lessonProgress: {
        u01_l1: { completed: true, stars: 2, bestScore: 85, completedAt: 1750000000000 }
      },
      daily: { date: "2026-12-30", streak: 5, grandClaimed: false, quests: [] }
    });

    const remoteLegacyV1 = {
      lang: "both",
      bux: 920,
      xp: 550,
      ownedHats: ["none", "viking"],
      equippedHat: "viking",
      ownedPets: ["none", "slime"],
      equippedPet: "slime",
      mastered: {
        book: 4,
        "magic robot": 9, // fake MEGA_WORD from old cloud save -> must be dropped!
        "love a bus": 2
      },
      daily: { date: "2026-12-30", streak: 8, grandClaimed: false, quests: [] }
    };

    const merged = CloudSync._helpers.mergePlayerStates(localV4, remoteLegacyV1, 1000, 2000);
    return { merged: JSON.parse(JSON.stringify(merged)), dogId, bookId };
  })()`, ctx);

  assert.equal(cloudMerge.merged.bux, 920, "Adopts newer cloud Bux");
  assert.equal(cloudMerge.merged.xp, 550, "Takes max XP");
  assert.equal(cloudMerge.merged.daily.streak, 8, "Takes max streak");
  assert.deepEqual(cloudMerge.merged.ownedHats.sort(), ["crown", "none", "viking"], "Unions hats across v4 local and v1 cloud");
  assert.equal(cloudMerge.merged.wordProgress[cloudMerge.dogId].masteryScore, 3, "Preserves local v4 wordProgress");
  assert.equal(cloudMerge.merged.wordProgress[cloudMerge.bookId].masteryScore, 4, "Migrates & merges remote v1 'book' into wordProgress");
  assert.equal(Object.keys(cloudMerge.merged.wordProgress).length, 2, "Fake remote MEGA_WORDS dropped during CloudSync merge");
  assert.equal(cloudMerge.merged.lessonProgress.u01_l1.completed, true, "Preserves v4 lessonProgress across legacy cloud merge");
}

/* =========================================================================
   SUITE 3: ZERO PROCEDURAL MEGA_WORDS OR TEMPLATE GENERATORS REMAIN
   ========================================================================= */
{
  const vocabSrc = fs.readFileSync(path.join(ROOT, "js/vocab-data.js"), "utf8");
  assert.equal(/MEGA_WORDS/.test(vocabSrc), false, "MEGA_WORDS deleted from js/vocab-data.js");
  assert.equal(/buildWordSentence/.test(vocabSrc), false, "buildWordSentence template generator deleted");
  assert.equal(/poolCore|poolMega/.test(fs.readFileSync(path.join(ROOT, "index.html"), "utf8")), false, "poolCore/poolMega deleted from index.html");
}

console.log("PHASE 3 MIGRATION & LEXICON INTEGRATION TESTS PASSED (3/3 suites)");
