import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { chromium } from "/Users/macos/.gemini/mcp-servers/notebooklm/node_modules/patchright/index.mjs";

const BASE_URL = "http://127.0.0.1:8167";
const SHOT_DIR = "/Users/macos/.gemini/antigravity/brain/e1e2696c-5af5-47e7-a2b1-5d4ae08ad355/screenshots/final";
fs.mkdirSync(SHOT_DIR, { recursive: true });

const VIET_ONLY_RE = /[ăđêôơưĂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/;
const TR_ONLY_RE = /[ğĞşŞıİ]/;

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });

// Production Firebase quarantine + fast offline mock for dictionary audio
await context.route(/https:\/\/(firestore|identitytoolkit|securetoken|firebaseinstallations)\.googleapis\.com\/.*/, r => r.abort());
await context.route("https://api.dictionaryapi.dev/**", r =>
  r.fulfill({ status: 200, contentType: "application/json", body: "[]" })
);

const pageErrors = [];
const page = await context.newPage();
page.on("pageerror", e => pageErrors.push("PAGEERROR: " + e.message));
page.on("console", m => {
  if (m.type() === "error" && !m.text().includes("api.dictionaryapi.dev")) {
    pageErrors.push("CONSOLE: " + m.text());
  }
});

async function assertNoNestedInteractive(label) {
  const nested = await page.evaluate(() => {
    const bad = [];
    for (const el of document.querySelectorAll("button, a[href], [role='button']")) {
      const inner = el.querySelector("button, a[href], input, select, textarea, [role='button']");
      if (inner) bad.push(`${el.tagName}.${el.className} > ${inner.tagName}.${inner.className}`);
    }
    return bad;
  });
  assert.equal(nested.length, 0, `Nested interactive elements in ${label}: ${nested.join("; ")}`);
}

async function assertSingleFooter() {
  const footer = await page.evaluate(() => {
    const all = [...document.querySelectorAll("footer")];
    const link = document.querySelector("#footer a");
    const insideView = Boolean(document.querySelector(".view-panel #footer"));
    return {
      count: all.length,
      id: all[0]?.id || "",
      href: link?.getAttribute("href") || "",
      text: link?.textContent?.trim() || "",
      insideView
    };
  });
  assert.equal(footer.count, 1, "Exactly one footer");
  assert.equal(footer.id, "footer");
  assert.equal(footer.href, "https://kaancancalkan.github.io/");
  assert.equal(footer.text, "Kaan Can Calkan.");
  assert.equal(footer.insideView, false, "Footer must live outside all view panels");
}

async function assertRenderedLangIsolation(lang, label) {
  const text = await page.evaluate(() => {
    // Collect visible text excluding <script>, <style>, and English-only learning content
    const skip = new Set(["SCRIPT", "STYLE", "NOSCRIPT"]);
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const el = node.parentElement;
      if (!el || skip.has(el.tagName)) continue;
      if (el.closest(".hidden, [hidden], .sr-only, dialog:not([open])")) continue;
      const t = node.nodeValue.trim();
      if (t) out.push(t);
    }
    return out.join(" ");
  });
  assert.equal(/VN·TR/.test(text), false, `Found VN·TR leak in ${lang} (${label})`);
  if (lang === "tr") {
    assert.equal(VIET_ONLY_RE.test(text), false, `Vietnamese leak in TR rendered DOM (${label}): ${text.match(VIET_ONLY_RE)?.[0]}`);
  } else {
    assert.equal(TR_ONLY_RE.test(text), false, `Turkish leak in VI rendered DOM (${label}): ${text.match(TR_ONLY_RE)?.[0]}`);
  }
}

await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(450);

// 1. Fresh load checks: Light by default, single footer, SW registration, zero nested interactive
const initialScheme = await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
assert.equal(initialScheme, "light", "Light theme by default");
await assertSingleFooter();
await assertNoNestedInteractive("path");

// 2. Honest empty state for Weak Words Review when 0 words are due/weak
const emptyWeak = await page.evaluate(() => {
  document.getElementById("weak-review-btn").click();
  return {
    pathStillVisible: !document.getElementById("view-path").classList.contains("hidden"),
    gameStillHidden: document.getElementById("view-game").classList.contains("hidden"),
    count: document.getElementById("weak-review-count").textContent
  };
});
assert.equal(emptyWeak.count, "0", "Fresh learner has 0 due weak words");
assert.equal(emptyWeak.pathStillVisible, true, "Clicking Weak Review with 0 due words stays on Path");
assert.equal(emptyWeak.gameStillHidden, true, "Game view does not open when 0 weak words are due");

// 3. Language isolation scan across all 5 views in both VI and TR
for (const lang of ["vi", "tr"]) {
  await page.click(`#lang-${lang}`);
  await page.waitForTimeout(100);
  for (const [navId, viewLabel] of [
    ["#nav-path", "path"],
    ["#nav-arcade", "arcade"],
    ["#nav-flashcards", "flashcards"],
    ["#nav-library", "library"],
    ["#nav-shop", "shop"]
  ]) {
    await page.click(navId);
    await page.waitForTimeout(100);
    await assertNoNestedInteractive(`${viewLabel}_${lang}`);
    await assertRenderedLangIsolation(lang, viewLabel);
  }
}

// Capture clean desktop screenshots of Arcade, Flashcards, Dictionary, Shop in TR Light
await page.click("#lang-tr");
for (const [navId, name] of [
  ["#nav-arcade", "arcade_1280_tr_light.png"],
  ["#nav-flashcards", "flashcards_1280_tr_light.png"],
  ["#nav-library", "dictionary_1280_tr_light.png"],
  ["#nav-shop", "shop_1280_tr_light.png"]
]) {
  await page.click(navId);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(SHOT_DIR, name), fullPage: false });
}

// 4. Test Dictionary search + CSV Import modal
await page.click("#nav-library");
await page.fill("#lib-search", "horse");
await page.waitForTimeout(80);
const searchRows = await page.locator("#lib-tbody tr").count();
assert.ok(searchRows >= 1, "Dictionary search finds 'horse'");
await page.fill("#lib-search", "");
await page.click("#open-import-btn");
assert.equal(await page.evaluate(() => document.getElementById("import-modal").open), true, "Import dialog opens");
await page.evaluate(() => document.getElementById("import-modal").close());

// 5. Test Shop buy/equip + Quests dialog + CloudSync & JSON Backup restore
await page.click("#nav-shop");
await page.click("#crate-box-icon");
await page.waitForTimeout(100);
assert.equal(await page.locator("#crate-result").isVisible(), true, "Mystery crate shows result");

await page.click("#streak-quests-btn");
await page.waitForTimeout(100);
assert.equal(await page.evaluate(() => document.getElementById("quests-modal").open), true, "Quests dialog opens");
await page.click("#quests-tab-tree");
assert.equal(await page.evaluate(() => document.getElementById("quests-panel-tree").hidden), false, "Quest tree tab switches");
await page.evaluate(() => document.getElementById("quests-modal").close());

// CloudSync dialog + real JSON Progress Backup Import via #backup-import-file (normalizes legacy "both" -> "vi")
await page.click("#cloud-sync-btn");
await page.waitForTimeout(100);
assert.equal(await page.evaluate(() => document.getElementById("cloud-modal").open), true, "Cloud & Backup dialog opens");
const backupJson = JSON.stringify({
  schemaVersion: 4,
  state: {
    lang: "both",
    bux: 555,
    xp: 220,
    daily: { date: new Date().toISOString().slice(0, 10), streak: 4, grandClaimed: false, quests: [] },
    wordProgress: {
      a1_u01_dog_noun: { masteryScore: 0, mistakes: 2, nextReviewAt: Date.now() - 1000, weak: true, lastSeenAt: Date.now() }
    }
  }
});
await page.setInputFiles("#backup-import-file", {
  name: "backup.json",
  mimeType: "application/json",
  buffer: Buffer.from(backupJson, "utf8")
});
await page.waitForTimeout(200);
await page.evaluate(() => document.getElementById("cloud-modal").close());

const backupRes = await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem("roblox_67_vocab_obby_v5") || "{}");
  return {
    lang: s.lang,
    bux: s.bux,
    weakBadge: document.getElementById("weak-review-count")?.textContent?.trim(),
    hudBux: document.getElementById("hud-bux")?.textContent?.trim()
  };
});
assert.equal(backupRes.lang, "vi", "JSON backup import normalizes legacy 'both' to 'vi'");
assert.equal(backupRes.bux, 555, "JSON backup restores BloxBux");
assert.equal(backupRes.weakBadge, "1", "JSON backup restores weak word count");

// 6. Full 11-question mixed Path lesson + 2x2 desktop grid + double-submission guard + keyboard 1-4/Enter + reload resume
await page.click("#nav-path");
await page.waitForTimeout(120);
await page.click('[data-lesson-id="u01_l1"]');
await page.waitForTimeout(150);
await assertNoNestedInteractive("lesson_active");

// Verify true 2x2 choice grid at 1280px
const gridDesktop = await page.evaluate(() => {
  const tiles = [...document.querySelectorAll("#blitz-area .choice-tile")].map(el => el.getBoundingClientRect());
  return {
    count: tiles.length,
    row1SameY: tiles.length === 4 && Math.abs(tiles[0].top - tiles[1].top) <= 2,
    col2RightOfCol1: tiles.length === 4 && tiles[1].left > tiles[0].right - 2,
    row2BelowRow1: tiles.length === 4 && tiles[2].top > tiles[0].bottom - 2
  };
});
assert.equal(gridDesktop.count, 4);
assert.equal(gridDesktop.row1SameY, true, "Desktop 2x2 row 1 aligned");
assert.equal(gridDesktop.col2RightOfCol1, true, "Desktop 2x2 col 2 right of col 1");
assert.equal(gridDesktop.row2BelowRow1, true, "Desktop 2x2 row 2 below row 1");

// Verify 1-column at 390px
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(100);
const gridMobile = await page.evaluate(() => {
  const tiles = [...document.querySelectorAll("#blitz-area .choice-tile")].map(el => el.getBoundingClientRect());
  return {
    stacked: tiles.length === 4 && tiles[1].top > tiles[0].bottom - 2,
    noOverflow: document.documentElement.scrollWidth <= 390
  };
});
assert.equal(gridMobile.stacked, true, "Mobile <640px stacks into 1 column");
assert.equal(gridMobile.noOverflow, true, "No horizontal overflow at 390px");
await page.setViewportSize({ width: 1280, height: 800 });

// Double-submission guard test on Question 1 + Animation Toggle Off/On test
await page.click("#lesson-anim-btn");
await page.waitForTimeout(80);
assert.equal(await page.locator("#lesson-anim-btn").getAttribute("aria-pressed"), "false", "Lesson animation toggle turns animations off");
const beforeDouble = await page.evaluate(() => JSON.parse(localStorage.getItem("roblox_67_vocab_obby_v5") || "{}"));
await page.locator('#blitz-area .choice-tile[data-correct="true"] .choice-answer-btn').first().click();
await page.waitForTimeout(80);
assert.equal(await page.locator("#duo-center-overlay").count(), 0, "Disabled animations suppress R6 overlay completely");
await page.click("#lesson-anim-btn");
assert.equal(await page.locator("#lesson-anim-btn").getAttribute("aria-pressed"), "true", "Lesson animation toggle turns animations back on");
const afterFirstClick = await page.evaluate(() => JSON.parse(localStorage.getItem("roblox_67_vocab_obby_v5") || "{}"));
await page.locator('#blitz-area .choice-tile .choice-answer-btn').first().click({ force: true });
await page.waitForTimeout(80);
const afterSecondClick = await page.evaluate(() => JSON.parse(localStorage.getItem("roblox_67_vocab_obby_v5") || "{}"));
assert.ok(afterFirstClick.bux > beforeDouble.bux, "First answer awards Bux");
assert.equal(afterSecondClick.bux, afterFirstClick.bux, "Second click cannot award duplicate Bux");
assert.equal(afterSecondClick.xp, afterFirstClick.xp, "Second click cannot award duplicate XP");

// Press Enter to continue to Exercise 2
await page.keyboard.press("Enter");
await page.waitForTimeout(120);
assert.equal(await page.locator("#stage-progress-pill").textContent(), "2 / 11", "Enter advances to exercise 2/11");

// Reload mid-lesson and verify LevelCache auto-resume!
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForTimeout(450);
const resumed = await page.evaluate(() => ({
  gameVisible: !document.getElementById("view-game").classList.contains("hidden"),
  progress: document.getElementById("stage-progress-pill")?.textContent?.trim()
}));
assert.equal(resumed.gameVisible, true, "Reload mid-lesson resumes directly into game view");
assert.equal(resumed.progress, "2 / 11", "Resumed at exact exercise 2 / 11");

// Load curated vocab lookup in Node via vm so the E2E script can solve pairs/sentence/typing via real clicks & typing
const vCtx = vm.createContext({ window: {} });
vm.runInContext(fs.readFileSync("data/vocab-a1.js", "utf8"), vCtx);
vm.runInContext(fs.readFileSync("data/vocab-a2.js", "utf8"), vCtx);
vm.runInContext(fs.readFileSync("data/vocab-b1.js", "utf8"), vCtx);
const vocabById = new Map();
for (const item of [...vCtx.window.VOCAB_A1, ...vCtx.window.VOCAB_A2, ...vCtx.window.VOCAB_B1]) {
  vocabById.set(item.id, { id: item.id, en: item.en, exampleEn: item.example.en });
}

// Complete the remaining exercises of the 11-question mixed lesson
for (let guard = 0; guard < 20; guard++) {
  const done = await page.evaluate(() => !document.getElementById("stage-complete").classList.contains("hidden"));
  if (done) break;
  const active = await page.evaluate(() => {
    const cache = JSON.parse(localStorage.getItem("roblox_67_level_cache_v1") || "{}");
    const sess = cache.sessions?.["u01_l1::lesson"];
    const ex = sess?.exercises?.[sess.exerciseIndex];
    return {
      blitzOpen: !document.getElementById("blitz-area").classList.contains("hidden"),
      pairsOpen: !document.getElementById("pairs-area").classList.contains("hidden"),
      sentenceOpen: !document.getElementById("sentence-area").classList.contains("hidden"),
      typingOpen: !document.getElementById("typing-area").classList.contains("hidden"),
      wordId: ex?.wordId || ""
    };
  });

  if (active.blitzOpen) {
    await page.locator('#blitz-area .choice-tile[data-correct="true"] .choice-answer-btn').first().click();
    if (guard === 0) {
      await page.waitForTimeout(100);
      const animBox = await page.evaluate(() => {
        const card = document.querySelector("#duo-center-overlay .duo-center-card");
        if (!card) return null;
        const r = card.getBoundingClientRect();
        return {
          width: Math.round(r.width),
          cxDiff: Math.abs(Math.round((r.left + r.right) / 2 - window.innerWidth / 2)),
          cyDiff: Math.abs(Math.round((r.top + r.bottom) / 2 - window.innerHeight / 2))
        };
      });
      assert.ok(animBox && animBox.width >= 300, `Desktop center animation must be huge: ${JSON.stringify(animBox)}`);
      assert.ok(animBox.cxDiff <= 8 && animBox.cyDiff <= 8, `Desktop animation must be centered: ${JSON.stringify(animBox)}`);
      await page.screenshot({ path: path.join(SHOT_DIR, "center_anim_1280.png"), fullPage: false });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(80);
      await page.screenshot({ path: path.join(SHOT_DIR, "center_anim_390.png"), fullPage: false });
      await page.setViewportSize({ width: 1280, height: 800 });
    }
  } else if (active.pairsOpen) {
    const enList = await page.evaluate(() => [...document.querySelectorAll("#pairs-col-en button")].map(b => b.getAttribute("data-pair-en")));
    for (const en of enList) {
      await page.locator(`#pairs-col-en button[data-pair-en="${en.replace(/"/g, '\\"')}"]`).click();
      await page.locator(`#pairs-col-tr button[data-pair-meaning="${en.replace(/"/g, '\\"')}"]`).click();
    }
  } else if (active.sentenceOpen) {
    const entry = vocabById.get(active.wordId);
    const tokens = entry.exampleEn.replace(/[.,!?;:]/g, "").split(/\s+/).filter(Boolean);
    for (const tok of tokens) {
      await page.locator(`#sentence-bank button:not([disabled])`).filter({ hasText: new RegExp(`^\\s*${tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[.,!?;:]*\\s*$`, "i") }).first().click();
    }
    await page.click("#check-sentence-btn");
  } else if (active.typingOpen) {
    const entry = vocabById.get(active.wordId);
    await page.fill("#typing-input", `  ${entry.en.toUpperCase()}  `);
    await page.click("#typing-submit-btn");
  }
  await page.waitForTimeout(80);
  await page.click("#continue-btn");
  await page.waitForTimeout(80);
}
assert.equal(await page.evaluate(() => !document.getElementById("stage-complete").classList.contains("hidden")), true, "Full 11-question lesson completed end to end");

// 7. Service Worker v4 Cache & Offline Reload check
await page.click("#stage-complete .btn-green");
await page.waitForTimeout(800);
const swInfo = await page.evaluate(async () => {
  const cacheKeys = typeof caches !== "undefined" ? await caches.keys() : [];
  return { cacheKeys };
});
assert.ok(swInfo.cacheKeys.includes("roblox-67-vocab-v4"), `Expected cache roblox-67-vocab-v4, got ${JSON.stringify(swInfo.cacheKeys)}`);

assert.equal(pageErrors.length, 0, `Expected 0 console/page errors before offline check, got: ${pageErrors.join(" | ")}`);

await context.setOffline(true);
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForTimeout(300);
const offlineTitle = await page.evaluate(() => document.querySelector(".brand-title")?.textContent?.trim() || "");
assert.ok(offlineTitle.length > 0, "Offline reload renders app from SW v4 cache");
await context.setOffline(false);

const nonOfflineErrors = pageErrors.filter(e => !e.includes("ERR_INTERNET_DISCONNECTED"));
assert.equal(nonOfflineErrors.length, 0, `Expected 0 console/page errors, got: ${nonOfflineErrors.join(" | ")}`);
console.log("E2E VERIFICATION PASSED:", JSON.stringify({
  nestedInteractive: 0,
  desktopGrid2x2: true,
  mobileGrid1Col: true,
  doubleSubmissionGuarded: true,
  midLessonResumed: true,
  fullMixedLessonCompleted: true,
  weakEmptyStateHonest: true,
  jsonBackupRestored: true,
  swCache: swInfo.cacheKeys,
  offlineReloadOk: true,
  consoleErrors: 0
}));

await browser.close();
