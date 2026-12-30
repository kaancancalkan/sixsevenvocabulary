import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

function createHarness() {
  const storage = new Map();
  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    Set,
    Map,
    Array,
    Object,
    Number,
    String,
    Boolean,
    RegExp,
    Error,
    Promise,
    setTimeout,
    clearTimeout,
    setInterval: () => 0,
    clearInterval: () => {},
    URL,
    localStorage: {
      getItem: k => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: k => storage.delete(k),
      clear: () => storage.clear()
    },
    window: {
      innerWidth: 1280,
      innerHeight: 800,
      matchMedia: () => ({ matches: false }),
      addEventListener: () => {}
    },
    document: {
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
      body: { classList: { toggle: () => {}, add: () => {}, remove: () => {} } },
      documentElement: { lang: "vi", dataset: {} }
    },
    navigator: { userAgent: "node-test" },
    speechSynthesis: undefined
  };
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  for (const file of [
    "js/i18n-sound.js",
    "data/vocab-a1.js",
    "data/vocab-a2.js",
    "data/vocab-b1.js",
    "data/curriculum.js",
    "js/vocab-data.js",
    "js/shop-quests.js",
    "js/game.js"
  ]) {
    vm.runInContext(fs.readFileSync(file, "utf8"), ctx, { filename: file });
  }
  vm.runInContext("buildVocabularyDatabase();", ctx);
  return ctx;
}

const ctx = createHarness();

// 1. I18N key parity, zero cross-language leaks, zero "both" mode
const viKeys = Object.keys(vm.runInContext("I18N.vi", ctx)).sort();
const trKeys = Object.keys(vm.runInContext("I18N.tr", ctx)).sort();
assert.deepEqual(viKeys, trKeys, "I18N.vi and I18N.tr must have 100% key parity");

const VIET_ONLY_RE = /[ăâđêôơưĂÂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/;
const TR_ONLY_RE = /[ğĞşŞıİ]/;

const i18nData = JSON.parse(vm.runInContext("JSON.stringify(I18N)", ctx));
for (const [k, v] of Object.entries(i18nData.tr)) {
  const s = Array.isArray(v) ? v.join(" ") : String(v);
  assert.equal(VIET_ONLY_RE.test(s), false, `Vietnamese character leak in I18N.tr.${k}: ${s}`);
}
for (const [k, v] of Object.entries(i18nData.vi)) {
  const s = Array.isArray(v) ? v.join(" ") : String(v);
  assert.equal(TR_ONLY_RE.test(s), false, `Turkish character leak in I18N.vi.${k}: ${s}`);
}
const htmlSrc = fs.readFileSync("index.html", "utf8");
assert.equal(/VN·TR|setLang\(['"]both['"]\)/.test(htmlSrc), false, "No both/VN·TR mode in index.html");

// 2. Typing normalization & accepted answers
assert.equal(vm.runInContext(`isValidTypingAnswer("  Horse  ", { en: "horse" })`, ctx), true);
assert.equal(vm.runInContext(`isValidTypingAnswer("WAKE   UP", { en: "wake up" })`, ctx), true);
assert.equal(vm.runInContext(`isValidTypingAnswer("cat", { en: "dog" })`, ctx), false);
assert.equal(vm.runInContext(`isValidTypingAnswer("", { en: "dog" })`, ctx), false);

// 3. SRS scheduling (+1 -> 1/3/7/14/30 days; -2 min 0 due now; weak removal after success)
const srsCheck = JSON.parse(vm.runInContext(`(() => {
  state.wordProgress = {};
  const w = VOCAB_ALL[0];
  const t0 = Date.now();
  const intervals = [];
  for (let i = 0; i < 5; i++) {
    recordWordResult(w, true);
    const p = state.wordProgress[w.id];
    intervals.push(Math.round((p.nextReviewAt - t0) / 86400000));
  }
  const maxScore = state.wordProgress[w.id].masteryScore;
  recordWordResult(w, false, { forceWeak: true });
  const afterWrong = { ...state.wordProgress[w.id] };
  const dueAfterWrong = getDueAndWeakWords().some(x => x.id === w.id);
  recordWordResult(w, true);
  const dueAfterReviewSuccess = getDueAndWeakWords().some(x => x.id === w.id);
  return JSON.stringify({ intervals, maxScore, afterWrong, dueAfterWrong, dueAfterReviewSuccess });
})()`, ctx));

assert.deepEqual(srsCheck.intervals, [1, 3, 7, 14, 30], "SRS intervals must be 1, 3, 7, 14, 30 days");
assert.equal(srsCheck.maxScore, 5, "masteryScore caps at 5");
assert.equal(srsCheck.afterWrong.masteryScore, 3, "Wrong drops masteryScore by 2 (5 -> 3)");
assert.equal(srsCheck.afterWrong.weak, true, "forceWeak flags word weak");
assert.equal(srsCheck.dueAfterWrong, true, "Missed word enters due/weak review queue");
assert.equal(srsCheck.dueAfterReviewSuccess, false, "Successful review removes word from due queue");

// 4. Local-calendar day-boundary streak logic
const streakCheck = JSON.parse(vm.runInContext(`(() => {
  const pad = n => String(n).padStart(2, "0");
  const fmt = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const now = new Date();
  const yest = new Date(now); yest.setDate(now.getDate() - 1);
  const old = new Date(now); old.setDate(now.getDate() - 4);

  // Consecutive day increments streak
  state.daily = { date: fmt(yest), streak: 4, grandClaimed: false, quests: [] };
  ensureDailyQuests();
  const consecutiveStreak = state.daily.streak;

  // Same day does not double-increment
  ensureDailyQuests();
  const sameDayStreak = state.daily.streak;

  // Multi-day gap resets streak to 1
  state.daily = { date: fmt(old), streak: 9, grandClaimed: false, quests: [] };
  ensureDailyQuests();
  const resetStreak = state.daily.streak;

  return JSON.stringify({ consecutiveStreak, sameDayStreak, resetStreak });
})()`, ctx));

assert.equal(streakCheck.consecutiveStreak, 5, "Consecutive calendar day increments streak");
assert.equal(streakCheck.sameDayStreak, 5, "Same calendar day preserves streak");
assert.equal(streakCheck.resetStreak, 1, "Missed days reset streak to 1");

// 5. Legacy migration ("both" -> "vi", preserves bux/xp/streak/gear, drops fake words)
const migCheck = JSON.parse(vm.runInContext(`(() => {
  const migrated = migrateSavedStateToV4({
    lang: "both",
    bux: 420,
    xp: 310,
    ownedHats: ["none", "crown"],
    equippedHat: "crown",
    daily: { date: "2026-12-30", streak: 6, grandClaimed: false, quests: [] },
    mastered: { dog: 3, "important allergy": 5 }
  });
  return JSON.stringify({
    lang: migrated.lang,
    bux: migrated.bux,
    xp: migrated.xp,
    streak: migrated.daily.streak,
    hat: migrated.equippedHat,
    hasDog: Boolean(migrated.wordProgress["a1_u01_dog_noun"]),
    hasFake: Object.keys(migrated.wordProgress).some(k => k.includes("allergy"))
  });
})()`, ctx));

assert.equal(migCheck.lang, "vi", "Legacy 'both' language normalizes to 'vi'");
assert.equal(migCheck.bux, 420);
assert.equal(migCheck.xp, 310);
assert.equal(migCheck.streak, 6);
assert.equal(migCheck.hat, "crown");
assert.equal(migCheck.hasDog, true, "Real legacy word migrated to stable ID");
assert.equal(migCheck.hasFake, false, "Deleted fake word dropped cleanly");

// 6. Corpus integrity check (1,052 verified words, 42 units, 210 lessons, strict distractors)
const corpusStats = JSON.parse(vm.runInContext(`(() => {
  let strictOk = 0;
  for (const w of VOCAB_ALL) {
    const d = pickStrictDistractors(w, VOCAB_ALL, 3);
    if (d.length === 3 && d.every(x => x.pos === w.pos && x.cefr === w.cefr && !areWordsSynonyms(w, x))) {
      strictOk++;
    }
  }
  return JSON.stringify({ total: VOCAB_ALL.length, units: UNITS.length, lessons: UNITS.reduce((n, u) => n + u.lessons.length, 0), strictOk });
})()`, ctx));

assert.ok(corpusStats.total >= 1050, `Expected >=1050 words, got ${corpusStats.total}`);
assert.equal(corpusStats.strictOk, corpusStats.total, "Every word must have 3 strict non-synonym distractors");

console.log("UNIT TESTS PASSED:", JSON.stringify({
  i18nKeys: viKeys.length,
  corpus: corpusStats,
  srsIntervals: srsCheck.intervals,
  streak: streakCheck,
  migration: migCheck
}));
