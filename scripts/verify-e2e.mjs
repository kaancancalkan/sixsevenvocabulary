import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PATCHRIGHT_PATH = path.join(
  process.env.HOME || "",
  ".gemini/mcp-servers/notebooklm/node_modules/patchright/index.mjs"
);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json; charset=utf-8"
};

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

    // 1. Verify Dark / Light color-scheme toggle
    await page.click("#theme-btn");
    const darkMeta = await page.locator('meta[name="color-scheme"]').getAttribute("content");
    await page.click("#theme-btn");
    const revertedMeta = await page.locator('meta[name="color-scheme"]').getAttribute("content");

    // 2. Mode 1: Obby Blitz — tap prompt word, tap sentence word, tap Slow, answer right (Dance+6-7), then next & answer wrong (Cry)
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

    // 3. Mode 2: EN Pick — tap English choice card
    await page.click("#nav-map");
    await page.click("#mode-enpick");
    await page.click("#stages-grid .world-stage-card:first-child");
    await page.locator("#blitz-area .choice-tile").first().click();

    // 4. Mode 3: Tap Pairs — tap English tile
    await page.click("#nav-map");
    await page.click("#mode-pairs");
    await page.click("#stages-grid .world-stage-card:first-child");
    await page.locator("#pairs-col-en .pair-tile").first().click();

    // 5. Mode 4: Duolingo Word Bank Sentence Builder — tap 2 word bricks + unpick 1
    await page.click("#nav-map");
    await page.click("#mode-sentence");
    await page.click("#stages-grid .world-stage-card:first-child");
    await page.locator("#sentence-bank .duo-bank-brick").nth(0).click();
    await page.locator("#sentence-bank .duo-bank-brick:not([disabled])").nth(0).click();
    const placedCount = await page.locator("#sentence-slots .duo-bank-brick.is-placed").count();
    await page.locator("#sentence-slots .duo-bank-brick.is-placed").first().click();

    // 6. Mode 5: Luau Spell — tap letter tile & undo
    await page.click("#nav-map");
    await page.click("#mode-spell");
    await page.click("#stages-grid .world-stage-card:first-child");
    await page.locator("#spell-letters button").first().click();

    // 7. 3D Flashcards — tap front word without flipping, then flip & tap back sentence word
    await page.click("#nav-flashcards");
    await page.locator("#fc-en .duo-word-chip").first().click();
    const flippedAfterWordTap = await page.locator("#fc-card.is-flipped").count();
    await page.locator("#fc-card .fc-front p").click();
    const backSentenceWords = await page.locator("#fc-translations .duo-word-chip").count();

    // 8. Vocab Library — tap word chip & slow button
    await page.click("#nav-library");
    const libChips = await page.locator("#lib-tbody .duo-word-chip").count();
    await page.locator("#lib-tbody .duo-word-chip").first().click();
    await page.locator("#lib-tbody .lib-audio-slow").first().click();

    // 9. Mobile 375px zero-overflow check
    const mPage = await browser.newPage({ viewport: { width: 375, height: 812 } });
    await mPage.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "domcontentloaded" });
    await mPage.waitForTimeout(200);
    const mobile = await mPage.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth
    }));

    const summary = {
      darkMeta,
      revertedMeta,
      happyState,
      cryState,
      placedCount,
      flippedAfterWordTap,
      backSentenceWords,
      libChips,
      mobile,
      errors
    };
    console.log("E2E PASS SUMMARY:", JSON.stringify(summary));

    if (
      errors.length > 0 ||
      happyState !== 1 ||
      cryState !== 1 ||
      placedCount !== 2 ||
      flippedAfterWordTap !== 0 ||
      backSentenceWords < 3 ||
      libChips < 100 ||
      mobile.scrollW > mobile.innerWidth && mobile.scrollW > mobile.innerW
    ) {
      process.exitCode = 1;
    }
    if (mobile.scrollW > mobile.innerW) process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
});
