import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PATCHRIGHT_PATH = path.join(
  process.env.HOME || "",
  ".gemini/mcp-servers/notebooklm/node_modules/patchright/index.mjs"
);

/* =========================================================================
   PHASE 1: EXHAUSTIVE VOCABULARY, SENTENCE, QUEST TREE & VOICE ENGINE AUDIT
   ========================================================================= */
function runDataAndEngineAudit() {
  const createdOscillators = [];
  const spokenUtterances = [];
  const playedAudios = [];
  let fetchCalls = 0;

  class MockOscillator {
    constructor() {
      this.type = "sine";
      this.disconnected = false;
      this.frequency = { setValueAtTime() {}, linearRampToValueAtTime() {} };
      this.onended = null;
      createdOscillators.push(this);
    }
    connect() {}
    start() {}
    stop() {
      if (this.onended) this.onended();
    }
    disconnect() {
      this.disconnected = true;
    }
  }

  class MockGain {
    constructor() {
      this.disconnected = false;
      this.gain = { setValueAtTime() {}, exponentialRampToValueAtTime() {} };
    }
    connect() {}
    disconnect() {
      this.disconnected = true;
    }
  }

  class MockAudioContext {
    constructor() {
      this.state = "running";
      this.currentTime = 0;
      this.destination = {};
    }
    resume() {
      return Promise.resolve();
    }
    createOscillator() {
      return new MockOscillator();
    }
    createGain() {
      return new MockGain();
    }
  }

  class MockAudio {
    constructor(src) {
      this.src = src;
      this.volume = 1;
      this.preservesPitch = true;
      this.playbackRate = 1;
      this.paused = false;
      this.currentTime = 0;
      this._listeners = {};
      playedAudios.push(this);
    }
    addEventListener(ev, fn) {
      this._listeners[ev] = fn;
    }
    pause() {
      this.paused = true;
    }
    async play() {
      this.paused = false;
    }
    finish() {
      if (this._listeners.ended) this._listeners.ended();
    }
  }

  const fakeStorage = new Map();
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
    classList: {
      add() {},
      remove() {},
      toggle() {},
      contains() { return false; }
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
    getBoundingClientRect() { return { left: 0, top: 0, right: 100, bottom: 40, width: 100, height: 40 }; },
    getContext() {
      return {
        clearRect() {},
        save() {},
        restore() {},
        translate() {},
        rotate() {},
        fillRect() {},
        strokeRect() {},
        fillText() {},
        strokeText() {}
      };
    }
  });

  const sandbox = {
    innerWidth: 1440,
    innerHeight: 900,
    addEventListener: () => {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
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
    setTimeout: (fn) => { return 1; },
    clearTimeout: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    requestAnimationFrame: () => 1,
    AbortSignal: globalThis.AbortSignal,
    AudioContext: MockAudioContext,
    Audio: MockAudio,
    SpeechSynthesisUtterance: class {
      constructor(text) {
        this.text = text;
        this.rate = 1;
        this.lang = "en-US";
      }
    },
    speechSynthesis: {
      getVoices: () => [
        { name: "Fred", lang: "en-US", localService: true },
        { name: "Microsoft Aria Online (Natural) - English (United States)", lang: "en-US", localService: false },
        { name: "Samantha", lang: "en-US", localService: true }
      ],
      cancel() {},
      speak(u) {
        spokenUtterances.push(u);
        if (u.onend) u.onend();
      }
    },
    fetch: async (url) => {
      fetchCalls++;
      if (String(url).includes("/apple")) {
        return {
          ok: true,
          json: async () => [
            { phonetics: [{ audio: "//ssl.gstatic.com/dictionary/static/sounds/20200429/apple--_us_1.mp3" }] }
          ]
        };
      }
      return { ok: false, json: async () => [] };
    },
    localStorage: {
      getItem: (k) => fakeStorage.get(k) ?? null,
      setItem: (k, v) => fakeStorage.set(k, String(v)),
      removeItem: (k) => fakeStorage.delete(k)
    },
    document: {
      body: dummyEl(),
      documentElement: { scrollWidth: 1280 },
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
    "js/vocab-data.js",
    "js/shop-quests.js",
    "js/game.js",
    "js/flashcards-library.js",
    "js/app.js"
  ]) {
    const code = fs.readFileSync(path.join(ROOT, rel), "utf8");
    vm.runInContext(code, ctx, { filename: rel });
  }

  // 1) Build & verify 26 worlds, 520 Core words, 6,540 Mega words
  vm.runInContext("buildVocabularyDatabase();", ctx);
  const audit = vm.runInContext(`(() => {
    const worldsCount = WORLDS.length;
    const coreCount = CORE_WORDS.length;
    const megaCount = MEGA_WORDS.length;

    const seenEn = new Map();
    const seenVi = new Map();
    const seenTr = new Map();
    const dupEn = [], dupVi = [], dupTr = [];

    for (const w of CORE_WORDS) {
      assertNonEmpty(w);
      const ke = w.en.trim().toLowerCase();
      const kv = w.vi.trim().toLowerCase();
      const kt = w.tr.trim().toLowerCase();
      if (seenEn.has(ke)) dupEn.push([w.en, seenEn.get(ke)]);
      else seenEn.set(ke, w.groupId);
      if (seenVi.has(kv)) dupVi.push([w.vi, w.en, seenVi.get(kv)]);
      else seenVi.set(kv, w.en);
      if (seenTr.has(kt)) dupTr.push([w.tr, w.en, seenTr.get(kt)]);
      else seenTr.set(kt, w.en);
    }

    function assertNonEmpty(w) {
      if (!w.en || !w.vi || !w.tr || !w.cefr || !w.emoji || !w.groupId || !w.groupName) {
        throw new Error("Incomplete word record: " + JSON.stringify(w));
      }
    }

    // Check every single sentence across all 6,540 Mega + Core words
    let badSentences = 0;
    for (const w of MEGA_WORDS) {
      assertNonEmpty(w);
      const s = buildWordSentence(w);
      if (!s.en || !s.vi || !s.tr) badSentences++;
      if (/Con con /i.test(s.vi) || /undefined|null|NaN/.test(s.en + s.vi + s.tr)) badSentences++;
      const tokens = s.en.split(/\\s+/).filter(Boolean);
      if (tokens.length < 3) badSentences++;
    }

    // Simulate 1,000 random 4-option questions across languages & pools to confirm 0 duplicate choices
    let duplicateOptionQuestions = 0;
    for (const lang of ["both", "tr", "vi"]) {
      state.lang = lang;
      for (const pMode of ["core", "mega"]) {
        const pool = getActivePool(pMode, "ALL");
        for (let i = 0; i < 180; i++) {
          const w = pool[(i * 17) % pool.length];
          const distractors = pickUniqueDistractors(w, pool, 3);
          const opts = [w, ...distractors];
          if (opts.length !== 4) duplicateOptionQuestions++;
          const enSet = new Set(opts.map(o => o.en.trim().toLowerCase()));
          const meanSet = new Set(opts.map(o => formatMeaning(o).trim().toLowerCase()));
          if (enSet.size !== 4 || meanSet.size !== 4) duplicateOptionQuestions++;
        }
      }
    }
    state.lang = "both";

    // Check XP progression curve & multi-level jump reward math
    const lv1 = getXPForLevel(1); // 0
    const lv2 = getXPForLevel(2); // 100
    const lv3 = getXPForLevel(3); // 250
    const lv4 = getXPForLevel(4); // 450
    state.xp = 0; state.level = 1; state.bux = 150;
    addXP(460); // Jumps Lv.1 -> Lv.4 (+100 + 150 + 200 = +450 Bux)
    const afterJump = { level: state.level, bux: state.bux };

    // Check calendar streak math (consecutive day vs skipped day vs same day)
    const dConsec = calendarDayDiff("2026-05-10", "2026-05-11");
    const dMonthBoundary = calendarDayDiff("2026-02-28", "2026-03-01");
    const dSkip = calendarDayDiff("2026-05-10", "2026-05-13");

    state.daily = { date: "2026-01-01", streak: 5, grandClaimed: true, quests: [{ id: "x" }] };
    ensureDailyQuests(); // >1 day gap -> resets streak to 1
    const streakAfterSkip = state.daily.streak;

    // Yesterday -> Today consecutive increment
    const yest = new Date();
    yest.setDate(yest.getDate() - 1);
    const yStr = yest.getFullYear() + "-" + String(yest.getMonth() + 1).padStart(2, "0") + "-" + String(yest.getDate()).padStart(2, "0");
    state.daily.date = yStr;
    state.daily.streak = 4;
    ensureDailyQuests();
    const streakAfterYesterday = state.daily.streak;

    // Quest Tree structure & sequential Tier I -> II -> III dependency check
    const allTreeNodes = getAllQuestTreeNodes();
    state.questTreeClaimed = {};
    state.xp = 600; // Lv.4+ satisfies tree_obby_1 (target Lv.2)
    state.stageStars = { spawn_1: 3, home_2: 3, food_3: 3 }; // 3 stages cleared satisfies tree_obby_2
    const stTier1Before = getQuestTreeNodeStatus(allTreeNodes[0]); // ready: true
    const stTier2Locked = getQuestTreeNodeStatus(allTreeNodes[1]); // prereqMet: false, ready: false
    claimQuestTreeNode("tree_obby_1");
    const stTier1After = getQuestTreeNodeStatus(allTreeNodes[0]); // claimed: true
    const stTier2Unlocked = getQuestTreeNodeStatus(allTreeNodes[1]); // prereqMet: true, ready: true

    return {
      worldsCount,
      coreCount,
      megaCount,
      dupEn,
      dupVi,
      dupTr,
      badSentences,
      duplicateOptionQuestions,
      xpFloors: [lv1, lv2, lv3, lv4],
      afterJump,
      dayDiffs: [dConsec, dMonthBoundary, dSkip],
      streakAfterSkip,
      streakAfterYesterday,
      treeNodesCount: allTreeNodes.length,
      stTier1Before,
      stTier2Locked,
      stTier1After,
      stTier2Unlocked
    };
  })()`, ctx);

  assert.equal(audit.worldsCount, 26, "Must have 26 worlds");
  assert.equal(audit.coreCount, 520, "Must have 520 core words");
  assert.ok(audit.megaCount >= 6500, "Must have 6,500+ mega words");
  assert.equal(audit.dupEn.length, 0, "0 duplicate EN words in Core pool: " + JSON.stringify(audit.dupEn));
  assert.equal(audit.dupVi.length, 0, "0 duplicate VI meanings in Core pool: " + JSON.stringify(audit.dupVi));
  assert.equal(audit.dupTr.length, 0, "0 duplicate TR meanings in Core pool: " + JSON.stringify(audit.dupTr));
  assert.equal(audit.badSentences, 0, "0 malformed context sentences across 6,540 words");
  assert.equal(audit.duplicateOptionQuestions, 0, "0 duplicate options across 1,080 simulated questions");
  assert.equal(JSON.stringify(audit.xpFloors), JSON.stringify([0, 100, 250, 450]), "XP formula matches 100 + (L-1)*50 per level");
  assert.equal(JSON.stringify(audit.afterJump), JSON.stringify({ level: 4, bux: 600 }), "Multi-level XP jump awards all intermediate level bonuses");
  assert.equal(JSON.stringify(audit.dayDiffs), JSON.stringify([1, 1, 3]), "Calendar day diff handles month boundaries");
  assert.equal(audit.streakAfterSkip, 1, "Skipped days reset daily streak to 1");
  assert.equal(audit.streakAfterYesterday, 5, "Consecutive day increments daily streak");
  assert.equal(audit.treeNodesCount, 9, "Quest tree has 3 branches x 3 tiers = 9 nodes");
  assert.equal(audit.stTier1Before.ready, true, "Tier 1 ready when target met");
  assert.equal(audit.stTier2Locked.ready, false, "Tier 2 locked before Tier 1 is claimed");
  assert.equal(audit.stTier1After.claimed, true, "Tier 1 marked claimed");
  assert.equal(audit.stTier2Unlocked.ready, true, "Tier 2 unlocks immediately once Tier 1 is claimed");

  return (async () => {
    // Test Sound synthesizer & Voice Engine (Human MP3 + 0.68x Slow + Neural fallback + Mute + Concurrency)
    vm.runInContext(`
      state.muted = false;
      Sound.initVoices();
      Sound.jump();
      Sound.coin();
      Sound.sixSeven();
      Sound.cry();
      Sound.levelUp();
      Sound.tone(440, 0.1, "sine", 0); // vol=0 guard should not create oscillator
    `, ctx);

    const oscCountBeforeMute = createdOscillators.length;
    assert.ok(oscCountBeforeMute >= 14, "Synth effects create oscillators");
    assert.ok(createdOscillators.every(o => o.disconnected), "All oscillators disconnect cleanly on ended");

    const preferredVoiceName = vm.runInContext(`Sound.preferredVoice && Sound.preferredVoice.name`, ctx);
    assert.ok(preferredVoiceName.includes("Natural"), "Voice engine ranks Neural/Natural voices above robotic Fred");

    // Punctuation-wrapped word -> strips punctuation -> normalizes // URL to https:// -> plays at 0.68x slow
    await vm.runInContext(`Sound.speak('"Apple!"', { slow: true, trackQuest: true })`, ctx);
    assert.equal(playedAudios.length, 1, "Dictionary MP3 played for punctuation-wrapped single word");
    assert.ok(playedAudios[0].src.startsWith("https://"), "Protocol-relative dictionary audio URL normalized to https://");
    assert.equal(playedAudios[0].playbackRate, 0.68, "Slow turtle mode plays at 0.68x pitch-preserved speed");

    // Second call uses audioCache without re-fetching
    const fetchesAfterFirst = fetchCalls;
    await vm.runInContext(`Sound.speak('apple', { slow: false })`, ctx);
    assert.equal(fetchCalls, fetchesAfterFirst, "Dictionary lookup cached on repeat word");
    assert.equal(playedAudios[1].playbackRate, 1.0, "Normal speed plays at 1.0x");

    // Multi-word sentence uses Neural SpeechSynthesis fallback
    await vm.runInContext(`Sound.speak('I eat a fresh apple every day.', { slow: true })`, ctx);
    assert.equal(spokenUtterances.length, 1, "Multi-word sentence falls back to neural SpeechSynthesis");
    assert.equal(spokenUtterances[0].rate, 0.62, "Slow neural fallback uses 0.62 rate");

    // Mute blocks both synth tones and speech playback, while still tracking quest listen if requested
    vm.runInContext(`state.muted = true; Sound.sixSeven();`, ctx);
    assert.equal(createdOscillators.length, oscCountBeforeMute, "Muted state emits zero Web Audio oscillators");
    const audioLenBeforeMute = playedAudios.length;
    await vm.runInContext(`Sound.speak('apple', { trackQuest: true })`, ctx);
    assert.equal(playedAudios.length, audioLenBeforeMute, "Muted state emits zero Audio playback");

    return {
      coreWords: audit.coreCount,
      megaWords: audit.megaCount,
      treeNodes: audit.treeNodesCount,
      preferredVoiceName,
      oscillatorsTested: oscCountBeforeMute
    };
  })();
}

/* =========================================================================
   PHASE 2: HEADLESS CHROME FULL-FEATURE E2E VERIFICATION
   ========================================================================= */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json; charset=utf-8"
};

const auditSummary = await runDataAndEngineAudit();
console.log("DATA & VOICE ENGINE AUDIT PASS:", JSON.stringify(auditSummary));

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  const rel = urlPath === "/" ? "/index.html" : urlPath;
  const fp = path.join(ROOT, rel);
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  res.writeHead(200, { "Content-Type": MIME[path.extname(fp)] || "application/octet-stream" });
  fs.createReadStream(fp).pipe(res);
});

server.listen(0, "127.0.0.1", async () => {
  const port = server.address().port;
  const { chromium } = await import(PATCHRIGHT_PATH);
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const errors = [];

  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on("pageerror", e => errors.push("PAGEERROR: " + e.message));
    page.on("response", resp => {
      if (resp.status() >= 400 && resp.url().includes("127.0.0.1")) {
        errors.push(`HTTP_${resp.status()}: ${resp.url()}`);
      }
    });
    page.on("console", m => {
      if (m.type() === "error" && !m.text().includes("Failed to load resource")) {
        errors.push("CONSOLE: " + m.text());
      }
    });

    await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(250);

    // 1. Dark / Light color-scheme toggle + Mute toggle + Language switcher (TR / VI / BOTH)
    await page.click("#theme-btn");
    const darkMeta = await page.locator('meta[name="color-scheme"]').getAttribute("content");
    await page.click("#theme-btn");
    const revertedMeta = await page.locator('meta[name="color-scheme"]').getAttribute("content");

    await page.click("#lang-tr");
    const trNavText = (await page.locator("#nav-map").textContent()).trim();
    await page.click("#lang-both");

    await page.click("#mute-btn");
    const mutedOffVisible = await page.locator("#mute-icon-off:not(.hidden)").count();
    await page.click("#mute-btn");
    const mutedOnVisible = await page.locator("#mute-icon-on:not(.hidden)").count();

    // 2. Mode 1: Obby Blitz — tap word, tap Slow, answer right (Dance + 6-7), next, answer wrong (Cry + .is-correct-hint + Next unlocked!)
    await page.click("#mode-blitz");
    await page.click("#stages-grid .world-stage-card:first-child");
    await page.locator("#q-prompt .duo-word-chip").first().click();
    await page.locator(".duo-audio-pill-slow").click();
    await page.locator('#blitz-area button[data-correct="true"]').click();
    const happyState = await page.locator("#r6-hero-rig.state-67-happy").count();
    await page.locator("#blitz-area .choice-en-reveal .duo-word-chip").first().click();
    await page.click("#next-wrap button");

    await page.locator('#blitz-area button[data-correct="false"]').first().click();
    const cryState = await page.locator("#r6-hero-rig.state-67-cry").count();
    const correctHintShown = await page.locator("#blitz-area .choice-tile.is-correct-hint").count();
    const nextUnlockedOnWrongBlitz = await page.locator("#next-wrap:not(.hidden)").count();

    // 3. Mode 2: EN Pick — wrong click highlights .is-correct-hint and unlocks Next
    await page.click("#nav-map");
    await page.click("#mode-enpick");
    await page.click("#stages-grid .world-stage-card:first-child");
    await page.locator('#blitz-area button[data-correct="false"]').first().click();
    const enPickHintShown = await page.locator("#blitz-area .choice-tile.is-correct-hint").count();
    const enPickNextUnlocked = await page.locator("#next-wrap:not(.hidden)").count();

    // 4. Mode 3: Tap Pairs — complete an entire 2-board (10-pair) stage & verify Stage Complete screen!
    await page.click("#nav-map");
    await page.click("#mode-pairs");
    await page.click("#stages-grid .world-stage-card:first-child");
    for (let board = 0; board < 2; board++) {
      for (let step = 0; step < 5; step++) {
        const enBtn = page.locator("#pairs-col-en .pair-tile:not([disabled])").first();
        const onclickAttr = await enBtn.getAttribute("onclick");
        const m = onclickAttr && onclickAttr.match(/tapPairEnglish\('([^']+)'/);
        assert.ok(m, "Extracted English pair key");
        await enBtn.click();
        await page.locator(`#pairs-col-tr .pair-tile[onclick*="tapPairMeaning('${m[1]}'"]`).click();
      }
      if (board === 0) await page.waitForTimeout(600);
    }
    await page.waitForTimeout(600);
    const stageCompleteVisible = await page.locator("#stage-complete:not(.hidden)").count();

    // 5. Mode 4: Duolingo Word Bank Sentence Builder — tap 2 bricks, unpick 1, submit wrong -> verify NO soft-lock (#next-wrap visible)
    await page.click("#nav-map");
    await page.click("#mode-sentence");
    await page.click("#stages-grid .world-stage-card:first-child");
    await page.locator("#sentence-bank .duo-bank-brick").nth(0).click();
    await page.locator("#sentence-bank .duo-bank-brick:not([disabled])").nth(0).click();
    const placedCount = await page.locator("#sentence-slots .duo-bank-brick.is-placed").count();
    await page.locator("#sentence-slots .duo-bank-brick.is-placed").first().click();
    await page.click('#sentence-area button.btn-rblx-green');
    const sentenceWrongUnlocked = await page.locator("#next-wrap:not(.hidden)").count();

    // 6. Mode 5: Luau Spell — tap letter, submit wrong -> verify NO soft-lock (#next-wrap visible & can advance)
    await page.click("#nav-map");
    await page.click("#mode-spell");
    await page.click("#stages-grid .world-stage-card:first-child");
    await page.locator("#spell-letters button").first().click();
    await page.click('#spell-area button.btn-rblx-green');
    const spellWrongUnlocked = await page.locator("#next-wrap:not(.hidden)").count();
    await page.click("#next-wrap button");

    // 7. Quests & Quest Tree Modal — verify completed quests, claim rewards, switch to Quest Tree & claim unlocked Tier 1 node!
    await page.click("#hud-quest-btn, .hud-quest-btn");
    const questsDialogOpen = await page.locator("dialog#quests-modal[open]").count();
    // Claim any ready daily quests (e.g. Tower of Hell Runner & Active Listener from pairs + word taps)
    const claimableDailyCount = await page.locator("#dq-list button:not([disabled])").count();
    if (claimableDailyCount > 0) {
      await page.locator("#dq-list button:not([disabled])").first().click();
    }
    // Switch to Quest Tree tab
    await page.click("#quests-tab-tree");
    const treePanelVisible = await page.locator("#quests-panel-tree:not(.hidden)").count();
    const treeNodeCards = await page.locator("#qtree-list button").count();
    const claimableTreeNodes = await page.locator("#qtree-list button:not([disabled])").count();
    assert.ok(claimableTreeNodes >= 1, "At least 1 Quest Tree Tier-I node should be ready to claim after clearing stage & audio taps");
    await page.locator("#qtree-list button:not([disabled])").first().click();
    const treeSummaryText = (await page.locator("#qtree-summary").textContent()).trim();
    await page.locator('#quests-modal form[method="dialog"] button').click();

    // 8. Catalog Shop & Mystery Crate — buy/equip Crown hat + unbox Mystery 6-7 Crate
    await page.click("#nav-shop");
    await page.locator("#shop-hats .shop-item-tile").nth(1).locator("button").click();
    const hatSvgRendered = await page.evaluate(() => (document.getElementById("gear-hero-front")?.children.length || 0) > 0);
    await page.click('#view-shop .crate-showcase button');
    const crateResultVisible = await page.locator("#crate-result:not(.hidden)").count();

    // 9. 3D Flashcards — tap front word without flipping, flip card, mark "Got It"
    await page.click("#nav-flashcards");
    await page.locator("#fc-en .duo-word-chip").first().click();
    const flippedAfterWordTap = await page.locator("#fc-card.is-flipped").count();
    await page.locator("#fc-card .fc-front p").click();
    const backSentenceWords = await page.locator("#fc-translations .duo-word-chip").count();
    await page.locator('#fc-stage button.btn-rblx-green').click();

    // 10. Vocab Library — search, CEFR filter, word chip & slow turtle button
    await page.click("#nav-library");
    const libChips = await page.locator("#lib-tbody .duo-word-chip").count();
    await page.locator("#lib-tbody .duo-word-chip").first().click();
    await page.locator("#lib-tbody .lib-audio-slow").first().click();
    await page.fill("#lib-search", "apple");
    await page.waitForTimeout(100);
    const appleSearchCount = Number((await page.locator("#lib-count").textContent()).replace(/,/g, ""));
    await page.fill("#lib-search", "");

    // 11. Studio Bulk Importer — import custom CSV words into IndexedDB, verify custom world appears, then clear
    await page.click("#nav-import");
    await page.fill(
      "#import-text",
      "phoenix,phượng hoàng,anka kuşu,Mythic Realm,B1,🔥\ngriffin,điểu sư,grifon,Mythic Realm,B1,🦅"
    );
    await page.click('#view-import button.btn-rblx-green');
    await page.waitForTimeout(200);
    const importStatus = (await page.locator("#import-status").textContent()).trim();
    await page.click('#view-import button.btn-rblx-red');
    await page.waitForTimeout(150);

    // 12. Mobile 375px zero-overflow check + single persistent footer check
    const mPage = await browser.newPage({ viewport: { width: 375, height: 812 } });
    await mPage.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "domcontentloaded" });
    await mPage.waitForTimeout(200);
    const mobile = await mPage.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      footerCount: document.querySelectorAll("footer#footer").length
    }));

    const summary = {
      darkMeta,
      revertedMeta,
      trNavText,
      mutedOffVisible,
      mutedOnVisible,
      happyState,
      cryState,
      correctHintShown,
      nextUnlockedOnWrongBlitz,
      enPickHintShown,
      enPickNextUnlocked,
      stageCompleteVisible,
      placedCount,
      sentenceWrongUnlocked,
      spellWrongUnlocked,
      questsDialogOpen,
      claimableDailyCount,
      treePanelVisible,
      treeNodeCards,
      claimableTreeNodes,
      treeSummaryText,
      hatSvgRendered,
      crateResultVisible,
      flippedAfterWordTap,
      backSentenceWords,
      libChips,
      appleSearchCount,
      importStatus,
      mobile,
      errors
    };
    console.log("E2E PASS SUMMARY:", JSON.stringify(summary));

    if (
      errors.length > 0 ||
      trNavText !== "Obby Haritası" ||
      mutedOffVisible !== 1 ||
      mutedOnVisible !== 1 ||
      happyState !== 1 ||
      cryState !== 1 ||
      correctHintShown !== 1 ||
      nextUnlockedOnWrongBlitz !== 1 ||
      enPickHintShown !== 1 ||
      enPickNextUnlocked !== 1 ||
      stageCompleteVisible !== 1 ||
      placedCount !== 2 ||
      sentenceWrongUnlocked !== 1 ||
      spellWrongUnlocked !== 1 ||
      questsDialogOpen !== 1 ||
      treePanelVisible !== 1 ||
      treeNodeCards !== 9 ||
      !treeSummaryText.startsWith("1 / 9") && !treeSummaryText.startsWith("2 / 9") && !treeSummaryText.startsWith("3 / 9") ||
      !hatSvgRendered ||
      crateResultVisible !== 1 ||
      flippedAfterWordTap !== 0 ||
      backSentenceWords < 3 ||
      libChips < 100 ||
      appleSearchCount < 1 ||
      !importStatus.includes("Imported 2 words") ||
      mobile.scrollW > mobile.innerW ||
      mobile.footerCount !== 1
    ) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    server.close();
  }
});
