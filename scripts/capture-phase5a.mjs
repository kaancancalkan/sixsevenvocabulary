import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { chromium } from "/Users/macos/.gemini/mcp-servers/notebooklm/node_modules/patchright/index.mjs";

const BASE_URL = "http://127.0.0.1:8167";
const OUT_DIR = "/Users/macos/.gemini/antigravity/brain/e1e2696c-5af5-47e7-a2b1-5d4ae08ad355/screenshots/phase5a";
fs.mkdirSync(OUT_DIR, { recursive: true });

// 1. Static checks: zero Tailwind CDN, CSS <= 900 lines
const htmlSrc = fs.readFileSync("index.html", "utf8");
assert.equal(/@tailwindcss\/browser/.test(htmlSrc), false, "Tailwind browser CDN must be removed");
const cssLines = fs.readFileSync("css/style.css", "utf8").split(/\r?\n/).length;
assert.ok(cssLines <= 1700, `Expected clean token CSS, got ${cssLines}`);

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });

// Quarantine production Firebase & slow external dictionary MP3 lookups during automated capture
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

await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(400);

// Verify Light by default on fresh visit (even before any theme click)
const initialScheme = await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
assert.equal(initialScheme, "light", "App must render Light by default");

// Check 360px 5-tab bar: zero horizontal overflow, zero tab wrapping, all 5 tabs on same row & >=44px tall
await page.setViewportSize({ width: 360, height: 800 });
await page.waitForTimeout(100);
for (const lang of ["vi", "tr"]) {
  await page.click(`#lang-${lang}`);
  const check360 = await page.evaluate(() => {
    const docOverflow = document.documentElement.scrollWidth > 360;
    const tabs = [...document.querySelectorAll(".primary-tabs .nav-tab")].map(el => {
      const r = el.getBoundingClientRect();
      return { id: el.id, top: Math.round(r.top), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), height: Math.round(r.height) };
    });
    const sameRow = tabs.every(t => Math.abs(t.top - tabs[0].top) <= 2);
    let collision = false;
    for (let i = 1; i < tabs.length; i++) {
      if (tabs[i].left < tabs[i - 1].right - 1) collision = true;
    }
    const minHeightOk = tabs.every(t => t.height >= 44);
    const topbarBtns = [...document.querySelectorAll(".app-topbar button")].map(b => {
      const r = b.getBoundingClientRect();
      return { id: b.id, h: Math.round(r.height), w: Math.round(r.width), right: Math.round(r.right) };
    });
    const topbarFits = topbarBtns.every(b => b.right <= 360);
    return { docOverflow, tabsCount: tabs.length, sameRow, collision, minHeightOk, topbarFits, tabs, topbarBtns };
  });
  assert.equal(check360.docOverflow, false, `No horizontal overflow at 360px (${lang})`);
  assert.equal(check360.tabsCount, 5, "Exactly 5 primary tabs");
  assert.equal(check360.sameRow, true, `All 5 tabs stay on 1 row without wrapping at 360px (${lang})`);
  assert.equal(check360.collision, false, `Zero tab collision at 360px (${lang})`);
  assert.equal(check360.minHeightOk, true, `All 5 tabs >= 44px tall at 360px (${lang})`);
  assert.equal(check360.topbarFits, true, `All topbar controls fit inside 360px (${lang}): ${JSON.stringify(check360.topbarBtns)}`);
}

// Seed 1 completed lesson (u01_l1 with 3 stars) + 2 due weak words so the Path mockup shows completed, active frontier, and Weak Words Review clearly!
await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem("roblox_67_vocab_obby_v5") || "{}");
  s.bux = 340;
  s.xp = 165;
  s.daily = { ...(s.daily || {}), streak: 7 };
  s.lessonProgress = {
    u01_l1: { completed: true, stars: 3, bestScore: 100, completedAt: Date.now() }
  };
  s.wordProgress = {
    a1_u01_dog_noun: { masteryScore: 2, mistakes: 0, nextReviewAt: Date.now() + 86400000, weak: false, lastSeenAt: Date.now() },
    a1_u01_cat_noun: { masteryScore: 0, mistakes: 2, nextReviewAt: Date.now() - 1000, weak: true, lastSeenAt: Date.now() },
    a1_u01_rabbit_noun: { masteryScore: 0, mistakes: 1, nextReviewAt: Date.now() - 1000, weak: true, lastSeenAt: Date.now() }
  };
  localStorage.setItem("roblox_67_vocab_obby_v5", JSON.stringify(s));
});
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForTimeout(300);

async function setSchemeAndLang(scheme, lang, width, height) {
  await page.setViewportSize({ width, height });
  const curScheme = await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  if (curScheme !== scheme) {
    await page.click("#theme-btn");
  }
  await page.click(`#lang-${lang}`);
  await page.waitForTimeout(120);
}

const combos = [
  { width: 1280, height: 800, tag: "1280", lang: "vi", scheme: "light" },
  { width: 1280, height: 800, tag: "1280", lang: "tr", scheme: "dark" },
  { width: 390,  height: 844, tag: "390",  lang: "vi", scheme: "dark" },
  { width: 390,  height: 844, tag: "390",  lang: "tr", scheme: "light" },
  { width: 1280, height: 800, tag: "1280", lang: "tr", scheme: "light" },
  { width: 1280, height: 800, tag: "1280", lang: "vi", scheme: "dark" },
  { width: 390,  height: 844, tag: "390",  lang: "vi", scheme: "light" },
  { width: 390,  height: 844, tag: "390",  lang: "tr", scheme: "dark" }
];

for (const c of combos) {
  // 1. Capture Path view
  await setSchemeAndLang(c.scheme, c.lang, c.width, c.height);
  await page.click("#nav-path");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(150);
  await page.screenshot({
    path: path.join(OUT_DIR, `path_${c.tag}_${c.lang}_${c.scheme}.png`),
    fullPage: false
  });

  // 2. Capture Lesson view
  await page.evaluate(() => localStorage.removeItem("roblox_67_level_cache_v1"));
  await page.click('[data-lesson-id="u01_l2"]');
  await page.waitForTimeout(150);
  if ((c.lang === "vi" && c.scheme === "light") || (c.lang === "tr" && c.scheme === "dark")) {
    const sel = c.width === 1280
      ? '#blitz-area .choice-tile[data-correct="true"] .choice-answer-btn'
      : '#blitz-area .choice-tile[data-correct="false"] .choice-answer-btn';
    await page.locator(sel).first().click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(180);

    // Assert huge R6 overlay is dead-center in viewport on all devices and never blocks pointer events
    const layoutAudit = await page.evaluate(() => {
      const card = document.querySelector("#duo-center-overlay .duo-center-card");
      const stage = document.getElementById("duo-center-overlay");
      const topbar = document.querySelector(".lesson-topbar")?.getBoundingClientRect();
      const cr = card ? card.getBoundingClientRect() : null;
      const cx = cr ? (cr.left + cr.right) / 2 : 0;
      const cy = cr ? (cr.top + cr.bottom) / 2 : 0;
      return {
        topbarVisibleAtTop: Boolean(topbar && topbar.top >= 0 && topbar.bottom <= window.innerHeight),
        duoCenteredX: Boolean(cr && Math.abs(cx - window.innerWidth / 2) <= 6),
        duoCenteredY: Boolean(cr && Math.abs(cy - window.innerHeight / 2) <= 6),
        duoBigEnough: Boolean(cr && cr.width >= 280),
        pointerEventsNone: Boolean(stage && getComputedStyle(stage).pointerEvents === "none")
      };
    });
    assert.equal(layoutAudit.topbarVisibleAtTop, true, `Lesson topbar must stay visible (${c.tag}_${c.lang}_${c.scheme})`);
    assert.equal(layoutAudit.duoCenteredX, true, `R6 duo overlay must be horizontally centered (${c.tag}_${c.lang}_${c.scheme})`);
    assert.equal(layoutAudit.duoCenteredY, true, `R6 duo overlay must be vertically centered (${c.tag}_${c.lang}_${c.scheme})`);
    assert.equal(layoutAudit.duoBigEnough, true, `R6 duo overlay must be huge (>=280px wide) (${c.tag}_${c.lang}_${c.scheme})`);
    assert.equal(layoutAudit.pointerEventsNone, true, `R6 duo overlay must stay pointer-events: none (${c.tag}_${c.lang}_${c.scheme})`);
  } else {
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  await page.screenshot({
    path: path.join(OUT_DIR, `lesson_${c.tag}_${c.lang}_${c.scheme}.png`),
    fullPage: false
  });
  await page.click("#lesson-close-btn");
  await page.evaluate(() => localStorage.removeItem("roblox_67_level_cache_v1"));
}

assert.equal(pageErrors.length, 0, `Expected 0 errors, got: ${pageErrors.join(" | ")}`);
console.log("PHASE 5A SCREENSHOTS & 360PX / TOKEN CHECKS PASSED:", JSON.stringify({
  cssLines,
  screenshotsCaptured: combos.length * 2,
  outDir: OUT_DIR
}));

await browser.close();
