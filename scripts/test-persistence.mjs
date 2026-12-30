import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function createPersistenceHarness(initialStorage = {}) {
  const storage = new Map(Object.entries(initialStorage));
  const cloudDocs = new Map();
  let snapshotCallback = null;

  const elementsById = new Map();
  const makeEl = (initialClasses = []) => {
    const cls = new Set(initialClasses);
    return {
      textContent: "",
      innerHTML: "",
      value: "ALL",
      checked: false,
      disabled: false,
      hidden: false,
      open: false,
      className: initialClasses.join(" "),
      dataset: {},
      style: { setProperty() {} },
      classList: {
        add(...names) { names.forEach(n => cls.add(n)); },
        remove(...names) { names.forEach(n => cls.delete(n)); },
        toggle(n, force) {
          const on = force === undefined ? !cls.has(n) : Boolean(force);
          if (on) cls.add(n); else cls.delete(n);
          return on;
        },
        contains(n) { return cls.has(n); }
      },
      setAttribute() {},
      getAttribute() { return ""; },
      removeAttribute() {},
      replaceChildren() {},
      appendChild() {},
      focus() {},
      click() {},
      scrollIntoView() {},
      closest() { return null; },
      showModal() { this.open = true; },
      close() { this.open = false; },
      getBoundingClientRect() {
        return { left: 0, top: 0, right: 120, bottom: 48, width: 120, height: 48 };
      },
      getContext() {
        return {
          clearRect() {}, save() {}, restore() {}, translate() {}, rotate() {},
          fillRect() {}, strokeRect() {}, fillText() {}, strokeText() {}
        };
      }
    };
  };
  const getEl = (id) => {
    if (!elementsById.has(id)) {
      const hiddenByDefault = id === "stage-complete" || id === "quests-modal" || id === "cloud-modal";
      elementsById.set(id, makeEl(hiddenByDefault ? ["hidden"] : []));
    }
    return elementsById.get(id);
  };

  const sandbox = {
    console,
    Math,
    Date,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    JSON,
    Promise,
    encodeURIComponent,
    innerWidth: 1280,
    innerHeight: 800,
    navigator: { onLine: true },
    location: { protocol: "http:", hostname: "127.0.0.1", search: "" },
    setTimeout: (fn) => { return 1; },
    clearTimeout: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    requestAnimationFrame: () => 1,
    addEventListener: () => {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    AbortSignal: globalThis.AbortSignal,
    AudioContext: class {
      constructor() { this.state = "running"; this.currentTime = 0; this.destination = {}; }
      resume() { return Promise.resolve(); }
      createOscillator() {
        return {
          frequency: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} },
          connect() {}, start() {}, stop() { if (this.onended) this.onended(); }, disconnect() {}
        };
      }
      createGain() {
        return {
          gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
          connect() {}, disconnect() {}
        };
      }
    },
    Audio: class {
      constructor(src) { this.src = src; }
      addEventListener() {}
      pause() {}
      play() { return Promise.resolve(); }
    },
    speechSynthesis: { getVoices: () => [], cancel() {}, speak() {} },
    SpeechSynthesisUtterance: class { constructor(t) { this.text = t; } },
    fetch: async () => ({ ok: false, json: async () => [] }),
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k)
    },
    document: {
      body: makeEl(),
      documentElement: { scrollWidth: 1280 },
      visibilityState: "visible",
      getElementById: (id) => getEl(id),
      querySelector: () => makeEl(),
      querySelectorAll: () => [],
      createElement: () => makeEl(),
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
    const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
    vm.runInContext(src, ctx, { filename: rel });
  }

  // Inject stubbed Firebase SDK into CloudSync so zero network traffic ever leaves the process
  const stubbedSdk = {
    appMod: {
      getApps: () => [],
      initializeApp: (cfg) => ({ name: "[STUB]", options: cfg })
    },
    authMod: {
      getAuth: () => ({ currentUser: { uid: "stub_user_67", isAnonymous: true } }),
      onAuthStateChanged: (_auth, cb) => {
        cb({ uid: "stub_user_67", isAnonymous: true });
      },
      signInAnonymously: async () => ({ user: { uid: "stub_user_67", isAnonymous: true } })
    },
    fsMod: {
      initializeFirestore: () => ({ type: "stub-firestore" }),
      persistentLocalCache: () => ({}),
      persistentMultipleTabManager: () => ({}),
      getFirestore: () => ({ type: "stub-firestore" }),
      doc: (_db, ...segments) => segments.join("/"),
      serverTimestamp: () => "SERVER_TS",
      setDoc: async (ref, payload, opts) => {
        const prev = (opts && opts.merge && cloudDocs.get(ref)) || {};
        cloudDocs.set(ref, { ...prev, ...payload });
      },
      onSnapshot: (ref, onNext) => {
        snapshotCallback = onNext;
        const existing = cloudDocs.get(ref);
        onNext({
          exists: () => Boolean(existing),
          data: () => existing || null,
          metadata: { hasPendingWrites: false }
        });
        return () => { snapshotCallback = null; };
      }
    }
  };

  sandbox.window.FIREBASE_CONFIG = {
    apiKey: "STUB_FAKE_API_KEY_123456",
    projectId: "stub-local-project",
    appId: "1:000:web:stub"
  };
  sandbox.window.CloudSync.sdk = stubbedSdk;

  return {
    ctx,
    storage,
    cloudDocs,
    triggerRemoteSnapshot(docData) {
      cloudDocs.set("users/stub_user_67/saves/main", docData);
      if (snapshotCallback) {
        snapshotCallback({
          exists: () => true,
          data: () => docData,
          metadata: { hasPendingWrites: false }
        });
      }
    }
  };
}

/* =========================================================================
   TEST 1: SAVE & LOAD PLAYER STATE (ECONOMY, GEAR, STREAK, LEGACY LANG)
   ========================================================================= */
{
  const savedFixture = {
    lang: "both", // legacy value before 2-lang switch -> must normalize cleanly to "vi"
    bux: 780,
    xp: 460, // Level 4 floor is 450
    muted: true,
    ownedHats: ["none", "crown", "dominus"],
    equippedHat: "dominus",
    ownedPets: ["none", "dragon"],
    equippedPet: "dragon",
    mastered: { dog: 4, experiment: 2 },
    stageStars: { animals: 3, science_b1: 2 },
    feverCount: 3,
    audioCount: 19,
    questTreeClaimed: { tree_obby_1: true },
    daily: {
      date: "2026-12-30",
      streak: 9,
      grandClaimed: false,
      quests: [{ id: "obby_runner", progress: 5, target: 8, reward: 120, claimed: false }]
    }
  };

  const { ctx, storage } = createPersistenceHarness({
    roblox_67_vocab_obby_v5: JSON.stringify(savedFixture)
  });

  const loaded = vm.runInContext(`(() => {
    loadState();
    buildVocabularyDatabase();
    return JSON.parse(JSON.stringify(state));
  })()`, ctx);

  assert.equal(loaded.lang, "vi", "Legacy 'both' lang normalizes safely to 'vi'");
  assert.equal(loaded.bux, 780, "Preserves BloxBux balance");
  assert.equal(loaded.xp, 460, "Preserves total XP");
  assert.equal(loaded.level, 4, "Derives player level 4 from 460 XP");
  assert.equal(loaded.muted, true, "Preserves muted preference");
  assert.equal(loaded.equippedHat, "dominus", "Preserves equipped hat");
  assert.equal(loaded.equippedPet, "dragon", "Preserves equipped pet");
  assert.equal(loaded.mastered.dog, 4, "Preserves word mastery map");
  assert.equal(loaded.stageStars.science_b1, 2, "Preserves world stage stars");
  assert.equal(loaded.daily.streak, 9, "Preserves daily streak");
  assert.equal(loaded.questTreeClaimed.tree_obby_1, true, "Preserves quest tree claims");

  // Mutate & saveState -> verify persisted JSON in localStorage
  vm.runInContext(`state.lang = "tr"; state.bux += 50; saveState();`, ctx);
  const rawAfterSave = JSON.parse(storage.get("roblox_67_vocab_obby_v5"));
  assert.equal(rawAfterSave.lang, "tr");
  assert.equal(rawAfterSave.bux, 830);
}

/* =========================================================================
   TEST 2: MID-LEVEL CHECKPOINT SAVE, RESUME, COMPLETION CLEAR & 30-CAP LRU
   ========================================================================= */
{
  const { ctx, storage } = createPersistenceHarness();
  const resumeCheck = vm.runInContext(`(() => {
    loadState();
    buildVocabularyDatabase();

    // Start u01 stage in blitz mode and answer 3 questions
    gameMode = "blitz";
    startStage("u01", { forceFresh: true });
    const initialWords = session.words.map(w => w.en);
    session.index = 2;
    session.correct = 2;
    session.streak = 2;
    session.buxEarned = 30;
    session.xpEarned = 50;
    session.answered = true; // Question index 2 answered -> checkpoint should store index 3
    persistCurrentSession();

    const cachedMid = LevelCache.getSession("u01", "blitz");

    // Simulate reload: clear in-memory session and re-open stage
    session = null;
    startStage("u01", { resumeAnyMode: false, silentResume: true });
    const resumedSnapshot = {
      index: session.index,
      correct: session.correct,
      buxEarned: session.buxEarned,
      sameWordOrder: JSON.stringify(session.words.map(w => w.en)) === JSON.stringify(initialWords)
    };

    // Completing final question clears session from LevelCache
    session.index = session.words.length - 1;
    session.answered = true;
    persistCurrentSession();
    const afterFinish = LevelCache.getSession("u01", "blitz");

    // Verify 30-entry LRU bound
    for (let i = 0; i < 35; i++) {
      LevelCache.saveSession(
        { groupId: "g_" + i, title: "G" + i, words: [{ en: "dog", vi: "chó", tr: "köpek" }, { en: "cat", vi: "mèo", tr: "kedi" }], index: 0, answered: false },
        "blitz"
      );
    }
    const totalCached = Object.keys(LevelCache.load().sessions).length;

    return { cachedMidIndex: cachedMid?.index, resumedSnapshot, afterFinish, totalCached };
  })()`, ctx);

  assert.equal(resumeCheck.cachedMidIndex, 3, "Answered question index 2 checkpoints at next index 3");
  assert.equal(resumeCheck.resumedSnapshot.index, 3, "Resumes at exact question index 3");
  assert.equal(resumeCheck.resumedSnapshot.correct, 2, "Restores correct count");
  assert.equal(resumeCheck.resumedSnapshot.buxEarned, 30, "Restores earned BloxBux");
  assert.equal(resumeCheck.resumedSnapshot.sameWordOrder, true, "Restores identical stage word order");
  assert.equal(resumeCheck.afterFinish, null, "Completed session is cleared from LevelCache");
  assert.equal(resumeCheck.totalCached, 30, "LevelCache evicts oldest sessions beyond 30-session cap");
  assert.ok(storage.has("roblox_67_level_cache_v1"), "LevelCache writes to localStorage");
}

/* =========================================================================
   TEST 3: STUBBED CLOUDSYNC INIT, INITIAL SEED, REMOTE MERGE & CONFIG PARSE
   ========================================================================= */
{
  const { ctx, cloudDocs, triggerRemoteSnapshot } = createPersistenceHarness({
    roblox_67_vocab_obby_v5: JSON.stringify({
      lang: "vi",
      bux: 220,
      xp: 120,
      ownedHats: ["none", "crown"],
      equippedHat: "crown",
      ownedPets: ["none"],
      equippedPet: "none",
      mastered: { dog: 2 },
      stageStars: { animals: 2 },
      questTreeClaimed: { tree_obby_1: true },
      daily: {
        date: "2026-12-30",
        streak: 3,
        grandClaimed: false,
        quests: [{ id: "obby_runner", progress: 4, target: 8, reward: 120, claimed: false }]
      }
    })
  });

  vm.runInContext(`loadState(); buildVocabularyDatabase();`, ctx);
  const initOk = await vm.runInContext(`CloudSync.init()`, ctx);
  assert.equal(initOk, true, "Stubbed CloudSync initializes cleanly");

  // Initial snapshot saw empty cloud doc -> should have seeded cloud storage immediately
  const seededDoc = cloudDocs.get("users/stub_user_67/saves/main");
  assert.ok(seededDoc, "Initial empty cloud doc is seeded from local state");
  assert.equal(seededDoc.state.bux, 220);
  assert.equal(seededDoc.state.equippedHat, "crown");

  // Simulate newer remote save from a second device with extra hat, higher stars, and quest progress
  triggerRemoteSnapshot({
    schemaVersion: 1,
    updatedAt: Date.now() + 50000,
    state: {
      lang: "tr",
      bux: 490,
      xp: 310,
      ownedHats: ["none", "wings"],
      equippedHat: "wings",
      ownedPets: ["none", "cat"],
      equippedPet: "cat",
      mastered: { cat: 5 },
      stageStars: { animals: 3, food: 2 },
      questTreeClaimed: { tree_vocab_1: true },
      daily: {
        date: "2026-12-30",
        streak: 4,
        grandClaimed: false,
        quests: [{ id: "obby_runner", progress: 8, target: 8, reward: 120, claimed: true }]
      }
    },
    levelCache: {
      lastView: "game",
      gameMode: "enpick",
      lastSessionKey: "food::enpick",
      sessions: {
        "food::enpick": {
          groupId: "food",
          title: "Food & Drinks",
          gameMode: "enpick",
          words: [{ en: "apple", vi: "quả táo", tr: "elma" }, { en: "bread", vi: "bánh mì", tr: "ekmek" }],
          index: 1,
          updatedAt: Date.now() + 50000
        }
      }
    }
  });

  const merged = vm.runInContext(`({
    state: JSON.parse(JSON.stringify(state)),
    cache: LevelCache.load(),
    parsedSnippet: CloudSync._helpers.parseFirebaseConfigInput('const firebaseConfig = { apiKey: "AIzaSyTestKey999999", projectId: "demo-proj-1" };')
  })`, ctx);

  assert.equal(merged.state.lang, "tr", "Adopts newer remote language");
  assert.equal(merged.state.bux, 490, "Adopts newer remote BloxBux balance");
  assert.equal(merged.state.xp, 310, "Takes max XP across devices");
  assert.deepEqual(
    merged.state.ownedHats.sort(),
    ["crown", "none", "wings"],
    "Unions ownedHats from both devices without losing local purchases"
  );
  assert.equal(merged.state.mastered.dog, 2, "Preserves local mastered word");
  assert.equal(merged.state.mastered.cat, 5, "Merges remote mastered word");
  assert.equal(merged.state.stageStars.animals, 3, "Takes max stageStars per world");
  assert.equal(merged.state.stageStars.food, 2, "Adds remote stageStars");
  assert.equal(merged.state.questTreeClaimed.tree_obby_1, true, "Preserves local quest tree claim");
  assert.equal(merged.state.questTreeClaimed.tree_vocab_1, true, "Merges remote quest tree claim");
  assert.equal(merged.state.daily.quests[0].progress, 8, "Takes max daily quest progress");
  assert.equal(merged.state.daily.quests[0].claimed, true, "Preserves claimed flag");
  assert.equal(merged.cache.sessions["food::enpick"].index, 1, "Merges remote mid-level checkpoint");
  assert.equal(merged.parsedSnippet.projectId, "demo-proj-1", "Parses pasted JS Firebase snippet");
}

console.log("PERSISTENCE & CLOUDSYNC SAFETY-NET TESTS PASSED (3/3 suites, 0 production network calls)");
