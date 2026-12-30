import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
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
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json; charset=utf-8"
};

let swRevision = 1;

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  if (urlPath === "/js/firebase-config.js") {
    res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
    res.end("window.FIREBASE_CONFIG = null;\n");
    return;
  }
  if (urlPath === "/sw.js") {
    const swSrc = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
    res.writeHead(200, {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-store"
    });
    res.end(`/* rev-${swRevision} */\n` + swSrc);
    return;
  }
  const rel = urlPath === "/" ? "/index.html" : urlPath;
  const fp = path.join(ROOT, rel);
  if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  res.writeHead(200, {
    "Content-Type": MIME[path.extname(fp)] || "application/octet-stream",
    "Cache-Control": "no-store"
  });
  fs.createReadStream(fp).pipe(res);
});

async function runMainWorldAsync(page, bodyCode) {
  return page.evaluate((code) => {
    return new Promise((resolve, reject) => {
      const id = "mw_" + Math.random().toString(36).slice(2);
      const onDone = () => {
        document.documentElement.removeEventListener(id, onDone);
        const detail = JSON.parse(document.documentElement.getAttribute("data-" + id) || "{}");
        document.documentElement.removeAttribute("data-" + id);
        if (detail.err) reject(new Error(detail.err));
        else resolve(detail.res);
      };
      document.documentElement.addEventListener(id, onDone);
      const s = document.createElement("script");
      s.textContent = `(async () => {
        try {
          const res = await (async () => { ${code} })();
          document.documentElement.setAttribute("data-${id}", JSON.stringify({ res }));
        } catch (err) {
          document.documentElement.setAttribute("data-${id}", JSON.stringify({ err: String(err && err.message || err) }));
        }
        document.documentElement.dispatchEvent(new Event("${id}"));
      })();`;
      document.head.appendChild(s);
      s.remove();
    });
  }, bodyCode);
}

async function scanNestedInteractive(page, label) {
  const violations = await page.evaluate((viewLabel) => {
    const SEL = [
      "button",
      "a[href]",
      'input:not([type="hidden"])',
      "select",
      "textarea",
      "summary",
      '[role="button"]',
      '[role="link"]',
      '[role="tab"]',
      '[role="checkbox"]',
      '[role="radio"]',
      '[role="switch"]',
      '[role="menuitem"]',
      "[onclick]",
      '[tabindex]:not([tabindex="-1"])'
    ].join(",");

    const all = Array.from(document.querySelectorAll(SEL));
    const found = [];
    for (const el of all) {
      let p = el.parentElement;
      while (p) {
        if (p.matches(SEL)) {
          found.push({
            view: viewLabel,
            outer: `${p.tagName.toLowerCase()}${p.id ? "#" + p.id : ""}${p.className ? "." + String(p.className).trim().split(/\s+/).join(".") : ""}`,
            inner: `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.className ? "." + String(el.className).trim().split(/\s+/).join(".") : ""}`
          });
          break;
        }
        p = p.parentElement;
      }
    }
    return found;
  }, label);
  return violations;
}

async function measureChoiceGrid(page) {
  return page.evaluate(() => {
    const container = document.getElementById("blitz-area");
    const children = Array.from(container.children);
    const rects = children.map(c => {
      const r = c.getBoundingClientRect();
      return {
        tag: c.tagName.toLowerCase(),
        cls: c.className,
        hasAnswerBtn: Boolean(c.querySelector(":scope > button.choice-answer-btn")),
        hasSpeakBtn: Boolean(c.querySelector(":scope > button.choice-speak-btn")),
        left: Math.round(r.left),
        top: Math.round(r.top),
        width: Math.round(r.width),
        height: Math.round(r.height)
      };
    });
    return { count: children.length, rects };
  });
}

server.listen(0, "127.0.0.1", async () => {
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/index.html`;
  const { chromium } = await import(PATCHRIGHT_PATH);
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const errors = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: "light" });
    await context.route("**/*.googleapis.com/**", route => route.abort());
    const page = await context.newPage();
    page.on("pageerror", e => errors.push("PAGEERROR: " + e.message));
    page.on("console", m => {
      if (m.type() === "error" && !m.text().includes("Failed to load resource")) {
        errors.push("CONSOLE: " + m.text());
      }
    });

    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);

    // Seed old v3 cache and trigger SW v4 upgrade in main page world to confirm old cache cleanup
    await runMainWorldAsync(page, `
      await navigator.serviceWorker.ready;
      const oldCache = await caches.open("roblox-67-vocab-v3");
      await oldCache.put("./legacy-test", new Response("stale"));
    `);
    swRevision = 2;
    await runMainWorldAsync(page, `
      const reg = await navigator.serviceWorker.getRegistration();
      await reg.update();
      const worker = reg.installing || reg.waiting || reg.active;
      if (worker && worker.state !== "activated") {
        await new Promise(resolve => {
          const check = () => { if (worker.state === "activated") { worker.removeEventListener("statechange", check); resolve(true); } };
          worker.addEventListener("statechange", check);
          check();
        });
      }
    `);

    const cacheKeys = await runMainWorldAsync(page, `return await caches.keys();`);
    assert.ok(cacheKeys.includes("roblox-67-vocab-v4"), "SW v4 cache must exist");
    assert.ok(!cacheKeys.includes("roblox-67-vocab-v3"), "Old SW v3 cache must be deleted on activate");

    const allViolations = [];
    allViolations.push(...(await scanNestedInteractive(page, "map")));

    // Switch to Mega pool (multi-word phrases!) and test Blitz & EN Pick 2x2 layout
    await page.click("#pool-mega");
    await page.click("#mode-blitz");
    await page.waitForTimeout(200);
    // Answer first question so .choice-en-reveal speaker buttons become visible
    await page.locator("#blitz-area .choice-answer-btn").first().click();
    await page.waitForTimeout(150);
    allViolations.push(...(await scanNestedInteractive(page, "game-blitz-revealed")));

    // Save Phase 2 visual proof screenshot of 2x2 grid on Mega multi-word phrases
    await page.locator("#blitz-area").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: "/Users/macos/.gemini/antigravity/brain/e1e2696c-5af5-47e7-a2b1-5d4ae08ad355/screenshots/baseline/phase2_fixed_blitz_1280_vi_light.png"
    });

    const grid1280 = await measureChoiceGrid(page);
    assert.equal(grid1280.count, 4, "Blitz grid must have exactly 4 direct child wrappers");
    assert.ok(grid1280.rects.every(r => r.tag === "div" && r.hasAnswerBtn && r.hasSpeakBtn), "Every choice tile is a <div> with sibling answer & speak buttons");
    assert.ok(Math.abs(grid1280.rects[0].top - grid1280.rects[1].top) <= 2, "1280px row 1 tiles align horizontally");
    assert.ok(Math.abs(grid1280.rects[2].top - grid1280.rects[3].top) <= 2, "1280px row 2 tiles align horizontally");
    assert.ok(grid1280.rects[1].left > grid1280.rects[0].left, "1280px column 2 is to the right of column 1");
    assert.ok(grid1280.rects[2].top > grid1280.rects[0].top, "1280px row 2 is below row 1");

    // Check exact 640px breakpoint (still 2x2)
    await page.setViewportSize({ width: 640, height: 800 });
    await page.waitForTimeout(120);
    const grid640 = await measureChoiceGrid(page);
    assert.ok(Math.abs(grid640.rects[0].top - grid640.rects[1].top) <= 2, "640px boundary renders 2x2 grid");
    assert.ok(grid640.rects[1].left > grid640.rects[0].left, "640px boundary has 2 columns");

    // Check exact 639px and 390px viewports (1 column)
    for (const w of [639, 390]) {
      await page.setViewportSize({ width: w, height: 844 });
      await page.waitForTimeout(120);
      const g = await measureChoiceGrid(page);
      assert.equal(g.rects[0].left, g.rects[1].left, `${w}px renders single column`);
      assert.ok(g.rects[0].top < g.rects[1].top && g.rects[1].top < g.rects[2].top && g.rects[2].top < g.rects[3].top, `${w}px stacks all 4 choices vertically`);
    }

    await page.setViewportSize({ width: 1280, height: 800 });

    // Scan all remaining game modes, views, and dialogs for nested interactive controls
    for (const mode of ["enpick", "listen", "pairs", "sentence", "spell", "speedrun", "boss"]) {
      await page.click(`#inmode-${mode}`);
      await page.waitForTimeout(120);
      allViolations.push(...(await scanNestedInteractive(page, `game-${mode}`)));
    }

    await page.click("#nav-flashcards");
    await page.waitForTimeout(150);
    allViolations.push(...(await scanNestedInteractive(page, "flashcards-front")));
    await page.locator(".fc-front .fc-flip-overlay").click({ position: { x: 28, y: 28 } });
    await page.waitForTimeout(150);
    allViolations.push(...(await scanNestedInteractive(page, "flashcards-back")));

    await page.click("#nav-library");
    await page.waitForTimeout(150);
    allViolations.push(...(await scanNestedInteractive(page, "library")));

    await page.click("#nav-shop");
    await page.waitForTimeout(150);
    allViolations.push(...(await scanNestedInteractive(page, "shop")));

    await page.click("#nav-import");
    await page.waitForTimeout(150);
    allViolations.push(...(await scanNestedInteractive(page, "import")));

    await page.click('button[onclick="openQuestsModal()"]');
    await page.waitForTimeout(120);
    allViolations.push(...(await scanNestedInteractive(page, "quests-daily")));
    await page.click("#quests-tab-tree");
    await page.waitForTimeout(120);
    allViolations.push(...(await scanNestedInteractive(page, "quests-tree")));
    await page.click('#quests-modal button[value="close"]');

    await page.click("#cloud-sync-btn");
    await page.waitForTimeout(120);
    allViolations.push(...(await scanNestedInteractive(page, "cloud-modal")));
    await page.click('#cloud-modal button[value="close"]');

    assert.deepEqual(allViolations, [], "Zero nested interactive elements allowed across any view: " + JSON.stringify(allViolations));

    // Mid-lesson Service Worker update + offline reload resume test on a fresh stage
    await page.click("#nav-map");
    await page.click("#pool-core");
    await page.click("#stages-grid .world-stage-card:first-child");
    await page.waitForTimeout(150);
    // Answer Q1 & advance to Q2, answer Q2 & advance to Q3
    for (let step = 0; step < 2; step++) {
      await page.locator('#blitz-area .choice-answer-btn[data-correct="true"]').click();
      await page.click("#next-wrap button");
    }
    const pillBeforeSwUpdate = (await page.locator("#stage-progress-pill").textContent()).trim();
    assert.equal(pillBeforeSwUpdate, "3 / 10", "Reached question 3 / 10 before SW update");

    // Trigger SW update mid-lesson and await full activated state
    swRevision = 3;
    await runMainWorldAsync(page, `
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.update();
        const worker = reg.installing || reg.waiting || reg.active;
        if (worker && worker.state !== "activated") {
          await new Promise(resolve => {
            const check = () => { if (worker.state === "activated") { worker.removeEventListener("statechange", check); resolve(true); } };
            worker.addEventListener("statechange", check);
            check();
          });
        }
      }
    `);
    await page.waitForTimeout(450);
    const pillAfterSwUpdate = (await page.locator("#stage-progress-pill").textContent()).trim();
    assert.equal(pillAfterSwUpdate, "3 / 10", "SW update must NOT wipe or reset a lesson in progress");

    // Go completely offline and reload -> SW v4 serves offline shell & LevelCache resumes at 3 / 10
    await context.setOffline(true);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(350);
    const pillAfterOfflineReload = (await page.locator("#stage-progress-pill").textContent()).trim();
    assert.equal(pillAfterOfflineReload, "3 / 10", "Offline reload serves cached app via SW v4 and resumes lesson at 3 / 10");
    await context.setOffline(false);

    assert.deepEqual(errors, [], "Zero console or page errors");
    console.log("PHASE 2 GATE PASSED:", JSON.stringify({
      nestedInteractiveViolations: allViolations.length,
      grid1280Children: grid1280.count,
      cacheKeys,
      pillAfterSwUpdate,
      pillAfterOfflineReload,
      errors: errors.length
    }));
  } finally {
    await browser.close();
    server.close();
  }
});
