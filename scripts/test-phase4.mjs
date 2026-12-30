import assert from "node:assert/strict";
import { chromium } from "/Users/macos/.gemini/mcp-servers/notebooklm/node_modules/patchright/index.mjs";

const BASE_URL = "http://127.0.0.1:8167";

async function runMainWorld(page, fnSource) {
  return page.evaluate(async (body) => {
    const id = "mw_" + Math.random().toString(36).slice(2);
    return new Promise((resolve, reject) => {
      const onDone = (ev) => {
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
          const res = await (${body})();
          document.documentElement.setAttribute("data-${id}", JSON.stringify({ res }));
        } catch (e) {
          document.documentElement.setAttribute("data-${id}", JSON.stringify({ err: String(e && e.stack || e) }));
        }
        document.documentElement.dispatchEvent(new Event("${id}"));
      })();`;
      document.head.appendChild(s);
      s.remove();
    });
  }, fnSource);
}

/**
 * Helper to complete whatever current exercise is active in #view-game either
 * correctly (wantCorrect = true) or wrongly (wantCorrect = false).
 */
async function performCurrentExerciseStep(page, wantCorrect = true) {
  const info = await runMainWorld(page, `() => {
    const { ex, word } = getActiveExerciseAndWord();
    return {
      type: ex.type,
      misses: ex.misses || 0,
      requeued: Boolean(ex.requeued),
      wordId: word ? word.id : null,
      wordEn: word ? word.en : null,
      exampleEn: word ? getWordExample(word).en : null,
      pairWords: pairsState ? pairsState.items.map(x => x.en) : null
    };
  }`);

  if (info.type === "hear_pick_meaning" || info.type === "meaning_pick_en" || info.type === "listening") {
    if (info.type === "listening") {
      // Exercise the 0.68x turtle button on listening exercises
      await page.click("#listen-turtle-btn");
    }
    const selector = wantCorrect
      ? '#blitz-area .choice-tile[data-correct="true"] .choice-answer-btn'
      : '#blitz-area .choice-tile[data-correct="false"] .choice-answer-btn';
    await page.locator(selector).first().click();
  } else if (info.type === "match_pairs") {
    if (wantCorrect) {
      for (const en of info.pairWords) {
        await runMainWorld(page, `() => {
          const enWord = ${JSON.stringify(en)};
          const enBtn = [...document.querySelectorAll("#pairs-col-en .pair-tile")].find(b => b.getAttribute("data-pair-en") === enWord);
          const trBtn = [...document.querySelectorAll("#pairs-col-tr .pair-tile")].find(b => b.getAttribute("data-pair-meaning") === enWord);
          enBtn.click();
          trBtn.click();
        }`);
      }
    } else {
      await runMainWorld(page, `() => {
        const enWord = pairsState.items[0].en;
        const wrongWord = pairsState.items[1].en;
        const enBtn = [...document.querySelectorAll("#pairs-col-en .pair-tile")].find(b => b.getAttribute("data-pair-en") === enWord);
        const trBtn = [...document.querySelectorAll("#pairs-col-tr .pair-tile")].find(b => b.getAttribute("data-pair-meaning") === wrongWord);
        enBtn.click();
        trBtn.click();
      }`);
    }
  } else if (info.type === "sentence_builder") {
    if (wantCorrect) {
      await runMainWorld(page, `() => {
        clearSentenceBuilder();
        const usedIds = new Set();
        for (const targetTok of sentenceState.targetTokens) {
          const brick = sentenceState.bank.find(b => !usedIds.has(b.id) && normalizeSentenceToken(b.word) === normalizeSentenceToken(targetTok));
          if (brick) {
            usedIds.add(brick.id);
            pickSentenceWord(brick.id, brick.word, null);
          }
        }
        checkSentenceBuilder();
      }`);
    } else {
      await runMainWorld(page, `() => {
        clearSentenceBuilder();
        const b0 = sentenceState.bank[0];
        pickSentenceWord(b0.id, b0.word, null);
        checkSentenceBuilder();
      }`);
    }
  } else if (info.type === "typing") {
    // Test case + surrounding space insensitivity on correct typing answers!
    const typedValue = wantCorrect ? `   ${info.wordEn.toUpperCase()}   ` : "wrong_answer_xyz";
    await page.fill("#typing-input", typedValue);
    await page.click("#typing-submit-btn");
  } else {
    throw new Error(`Unknown exercise type: ${info.type}`);
  }

  return info;
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });

const pageErrors = [];
let blockedProdRequests = 0;

await context.route(/https:\/\/(firestore|identitytoolkit|securetoken|firebaseinstallations)\.googleapis\.com\/.*/, route => {
  blockedProdRequests++;
  return route.abort();
});
await context.route("https://api.dictionaryapi.dev/**", route =>
  route.fulfill({ status: 200, contentType: "application/json", body: "[]" })
);

const page = await context.newPage();
page.on("pageerror", err => pageErrors.push(String(err)));
page.on("console", msg => {
  if (msg.type() === "error") {
    pageErrors.push(msg.text());
  }
});

await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(300);

/* =========================================================================
   1. VERIFY CURRICULUM PATH, STRICT DISTRACTORS (ALL 1,052 WORDS),
      MULTI-ORDER SENTENCE BUILDER, SRS INTERVALS & BROKEN-AUDIO RESILIENCE
   ========================================================================= */
const unitChecks = await runMainWorld(page, `async () => {
  // 1a. Check all 1,052 words produce 3 strict same-POS, same-CEFR, non-synonym distractors
  let distractorChecks = 0;
  for (const w of VOCAB_ALL) {
    const ds = pickStrictDistractors(w, VOCAB_ALL, 3);
    if (ds.length !== 3) throw new Error("Expected 3 distractors for " + w.id + ", got " + ds.length);
    for (const d of ds) {
      if (d.pos !== w.pos) throw new Error("POS mismatch for " + w.id + " vs " + d.id);
      if (d.cefr !== w.cefr) throw new Error("CEFR mismatch for " + w.id + " vs " + d.id);
      if (areWordsSynonyms(w, d)) throw new Error("Synonym leak for " + w.id + " vs " + d.id);
    }
    distractorChecks++;
  }

  // 1b. Multi-order sentence builder checks
  const fakeEntry1 = { en: "blanket", example: { en: "Pull an extra wool blanket over the bed tonight.", vi: "x", tr: "y" } };
  const orderCanonical = isValidSentenceOrder("Pull an extra wool blanket over the bed tonight", fakeEntry1);
  const orderFrontedAdv = isValidSentenceOrder("Tonight pull an extra wool blanket over the bed", fakeEntry1);

  const fakeEntry2 = { en: "trash", example: { en: "Separate paper and plastic before taking out the kitchen trash.", vi: "x", tr: "y" } };
  const orderCoordSwap = isValidSentenceOrder("Separate plastic and paper before taking out the kitchen trash", fakeEntry2);

  const fakeEntry3 = { en: "on average", example: { en: "On average, coastal express trains depart every twelve minutes.", vi: "x", tr: "y" } };
  const orderEndPhrase = isValidSentenceOrder("Coastal express trains depart every twelve minutes on average", fakeEntry3);
  const orderInvalid = isValidSentenceOrder("Blanket pull bed tonight over wool extra the an", fakeEntry1);

  // 1c. Typing normalization checks
  const typingOk = isValidTypingAnswer("   THANK   YOU  ", { en: "thank you" }) && !isValidTypingAnswer("thank", { en: "thank you" });

  // 1d. SRS 1, 3, 7, 14, 30 day schedule & -2 wrong schedule on an isolated test word
  const DAY = 24 * 60 * 60 * 1000;
  const t0 = 1_800_000_000_000;
  const testW = VOCAB_ALL[VOCAB_ALL.length - 1];
  delete state.wordProgress[testW.id];
  const s1 = recordWordResult(testW, true, { nowMs: t0 });
  const s2 = recordWordResult(testW, true, { nowMs: t0 });
  const s3 = recordWordResult(testW, true, { nowMs: t0 });
  const s4 = recordWordResult(testW, true, { nowMs: t0 });
  const s5 = recordWordResult(testW, true, { nowMs: t0 });
  const s5Cap = recordWordResult(testW, true, { nowMs: t0 });
  const sWrong = recordWordResult(testW, false, { nowMs: t0 + 999 });
  const sWrongFloor = recordWordResult(testW, false, { nowMs: t0 + 1999 });
  const sFloorZero = recordWordResult(testW, false, { nowMs: t0 + 2999 });
  delete state.wordProgress[testW.id];
  delete state.mastered[testW.en];
  saveState();

  // 1e. Simulate total audio & voice failure so Run 1-3 prove broken audio never blocks lessons
  window.Audio = class BrokenAudio {
    addEventListener() {}
    pause() {}
    play() { return Promise.reject(new Error("Simulated Audio Output Blocked")); }
  };
  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices = () => [];
  }
  const brokenSpeakReturnedCleanly = await Sound.speak("hello", { slow: true });

  return {
    unitDomCount: document.querySelectorAll("#stages-grid [data-unit-id]").length,
    lessonNodeCount: document.querySelectorAll("#stages-grid .lesson-node-btn").length,
    distractorChecks,
    sentenceOrders: { orderCanonical, orderFrontedAdv, orderCoordSwap, orderEndPhrase, orderInvalid },
    typingOk,
    srsDays: [
      Math.round((s1.nextReviewAt - t0) / DAY),
      Math.round((s2.nextReviewAt - t0) / DAY),
      Math.round((s3.nextReviewAt - t0) / DAY),
      Math.round((s4.nextReviewAt - t0) / DAY),
      Math.round((s5.nextReviewAt - t0) / DAY),
      s5Cap.masteryScore
    ],
    srsWrong: {
      afterFirstWrongScore: sWrong.masteryScore,
      afterFirstWrongDueNow: sWrong.nextReviewAt === t0 + 999,
      afterSecondWrongScore: sWrongFloor.masteryScore,
      floorZeroScore: sFloorZero.masteryScore
    },
    brokenSpeakReturnedCleanly: typeof brokenSpeakReturnedCleanly === "boolean"
  };
}`);

assert.equal(unitChecks.unitDomCount, 42, "Renders all 42 themed curriculum units on the Path");
assert.equal(unitChecks.lessonNodeCount, 210, "Renders all 210 lesson nodes on the winding Path");
assert.equal(unitChecks.distractorChecks, 1052, "All 1,052 words pass strict POS + CEFR + non-synonym distractor check");
assert.deepEqual(unitChecks.sentenceOrders, {
  orderCanonical: true,
  orderFrontedAdv: true,
  orderCoordSwap: true,
  orderEndPhrase: true,
  orderInvalid: false
}, "Sentence builder accepts canonical + valid alternative word orders and rejects gibberish");
assert.equal(unitChecks.typingOk, true, "Typing ignores case and surrounding whitespace");
assert.deepEqual(unitChecks.srsDays, [1, 3, 7, 14, 30, 5], "SRS intervals follow 1, 3, 7, 14, 30 days capped at score 5");
assert.deepEqual(unitChecks.srsWrong, {
  afterFirstWrongScore: 3, // 5 - 2 = 3
  afterFirstWrongDueNow: true,
  afterSecondWrongScore: 1, // 3 - 2 = 1
  floorZeroScore: 0 // max(0, 1 - 2) = 0
}, "Wrong answers apply score - 2 (minimum 0) and set nextReviewAt to due now");
assert.equal(unitChecks.brokenSpeakReturnedCleanly, true, "Broken Audio + empty voices never throws or hangs");

/* =========================================================================
   2. AUTOMATED RUN 1: PERFECT LESSON (u01_l1, 11 RISING-DIFFICULTY EXERCISES)
   ========================================================================= */
await page.click('[data-lesson-id="u01_l1"]');
const seenStepsRun1 = [];
for (let i = 0; i < 11; i++) {
  const stepInfo = await performCurrentExerciseStep(page, true);
  seenStepsRun1.push(stepInfo.type);
  await page.click("#continue-btn");
}

const run1Result = await runMainWorld(page, `() => {
  const completeVisible = !document.getElementById("stage-complete").classList.contains("hidden");
  const lp = state.lessonProgress["u01_l1"];
  const u01Words = LESSONS_BY_ID.get("u01_l1").wordIds;
  const wordScores = u01Words.map(id => state.wordProgress[id]?.masteryScore || 0);
  const allScheduledFuture = u01Words.every(id => (state.wordProgress[id]?.nextReviewAt || 0) > Date.now() + 20 * 3600 * 1000);
  const cachedCleared = LevelCache.getSession("u01_l1", "lesson") === null;
  return { completeVisible, lp, wordScores, allScheduledFuture, cachedCleared };
}`);

assert.deepEqual(seenStepsRun1, [
  "hear_pick_meaning",
  "hear_pick_meaning",
  "meaning_pick_en",
  "meaning_pick_en",
  "listening",
  "listening",
  "match_pairs",
  "sentence_builder",
  "sentence_builder",
  "typing",
  "typing"
], "Lesson exercises progress strictly through all 6 rising difficulty stages");
assert.equal(run1Result.completeVisible, true, "Perfect lesson reaches completion screen");
assert.equal(run1Result.lp?.completed, true, "Marks u01_l1 completed");
assert.equal(run1Result.lp?.stars, 3, "Awards 3 stars for a 0-mistake perfect lesson");
assert.deepEqual(run1Result.wordScores, [1, 1, 1, 1, 1], "All 5 lesson words advance from 0 -> 1 masteryScore");
assert.equal(run1Result.allScheduledFuture, true, "All 5 words scheduled ~1 day out");
assert.equal(run1Result.cachedCleared, true, "Completed lesson cleared from LevelCache");

await page.click('#stage-complete button[onclick="closeActiveStage()"]');

/* =========================================================================
   3. AUTOMATED RUN 2: LESSON WITH MISTAKES, RE-QUEUE, 3-MISS PASS/WEAK
      & WEAK WORDS REVIEW LESSON (u01_l2)
   ========================================================================= */
await page.click('[data-lesson-id="u01_l2"]');

// Exercise 0 (word A): miss ONCE -> must re-queue to end of lesson!
const wordAInfo = await performCurrentExerciseStep(page, false);
await page.click("#continue-btn");

// Exercise 1 (word B): miss ONCE -> re-queues to end of lesson!
const wordBInfo = await performCurrentExerciseStep(page, false);
await page.click("#continue-btn");

// Complete original exercises 2..10 cleanly (9 exercises)
for (let i = 2; i < 11; i++) {
  await performCurrentExerciseStep(page, true);
  await page.click("#continue-btn");
}

// Now we are in the re-queued tail!
// First re-queued item is word A: answer it RIGHT this time!
const rqA = await performCurrentExerciseStep(page, true);
assert.equal(rqA.requeued, true, "Missed word A returned at the end of the lesson");
assert.equal(rqA.wordId, wordAInfo.wordId, "First re-queued item matches missed word A");
await page.click("#continue-btn");

// Next re-queued item is word B (currently misses === 1): miss a 2nd time -> re-queues again!
const rqB2 = await performCurrentExerciseStep(page, false);
assert.equal(rqB2.wordId, wordBInfo.wordId);
assert.equal(rqB2.misses, 1);
await page.click("#continue-btn");

// Word B returns for its 3rd attempt (misses === 2): miss a 3rd time -> 3-miss rule!
// Must show answer, mark weak, NOT re-queue a 4th time, and let learner pass on Continue!
const rqB3 = await performCurrentExerciseStep(page, false);
assert.equal(rqB3.wordId, wordBInfo.wordId);
assert.equal(rqB3.misses, 2);

const threeMissState = await runMainWorld(page, `() => ({
  lastOutcome: session.lastOutcome,
  bannerText: document.getElementById("example-text").textContent,
  isAtEndOfQueue: session.exerciseIndex === session.exercises.length - 1,
  wordBProgress: state.wordProgress[${JSON.stringify(wordBInfo.wordId)}],
  wordAProgress: state.wordProgress[${JSON.stringify(wordAInfo.wordId)}]
})`);

assert.equal(threeMissState.lastOutcome, "revealed_pass", "3rd miss triggers answer reveal + pass state");
assert.equal(threeMissState.isAtEndOfQueue, true, "3rd miss does NOT re-queue a 4th time");
assert.equal(threeMissState.wordBProgress.weak, true, "3rd miss marks word B as weak");
assert.equal(threeMissState.wordBProgress.mistakes, 3, "Records all 3 mistakes on word B");
assert.equal(threeMissState.wordBProgress.masteryScore, 0, "Word B masteryScore clamped at 0");
assert.ok(threeMissState.wordAProgress.nextReviewAt <= Date.now(), "Missed word A remains due now for review");

// Click Continue -> passes and finishes u01_l2!
await page.click("#continue-btn");

const afterRun2 = await runMainWorld(page, `() => ({
  completeVisible: !document.getElementById("stage-complete").classList.contains("hidden"),
  u01_l2_done: Boolean(state.lessonProgress["u01_l2"]?.completed),
  dueWeakIds: getDueAndWeakWords().map(w => w.id)
})`);
assert.equal(afterRun2.completeVisible, true, "Learner passes lesson after 3-miss reveal Continue");
assert.equal(afterRun2.u01_l2_done, true, "u01_l2 marked completed");
assert.ok(afterRun2.dueWeakIds.includes(wordBInfo.wordId), "Weak Words Review queue includes 3-miss weak word B");
assert.ok(afterRun2.dueWeakIds.includes(wordAInfo.wordId), "Weak Words Review queue includes due missed word A");

// Return to Path and launch Weak Words Review lesson
await page.click('#stage-complete button[onclick="closeActiveStage()"]');
const weakBadgeCount = await page.textContent("#weak-review-count");
assert.ok(Number(weakBadgeCount) >= 2, "Path Weak Words Review badge displays due/weak count >= 2");

await page.click("#weak-review-btn");
const weakLessonWordIds = await runMainWorld(page, `() => session.wordIds`);
assert.ok(weakLessonWordIds.includes(wordBInfo.wordId), "Weak Words Review lesson pulls weak word B");
assert.ok(weakLessonWordIds.includes(wordAInfo.wordId), "Weak Words Review lesson pulls due word A");

// Close Weak Words Review and discard its cache before Run 3
await page.click("#lesson-close-btn");
await runMainWorld(page, `() => LevelCache.clearSession("weak_review", "lesson")`);

/* =========================================================================
   4. AUTOMATED RUN 3: MID-LESSON RELOAD RESUME FROM LEVELCACHE (u01_l3)
   ========================================================================= */
await page.click('[data-lesson-id="u01_l3"]');
for (let i = 0; i < 4; i++) {
  await performCurrentExerciseStep(page, true);
  await page.click("#continue-btn");
}

const beforeReload = await runMainWorld(page, `() => ({
  lessonId: session.lessonId,
  exerciseIndex: session.exerciseIndex,
  buxEarned: session.buxEarned,
  xpEarned: session.xpEarned,
  remainingTypes: session.exercises.slice(session.exerciseIndex).map(e => e.type)
})`);
assert.equal(beforeReload.exerciseIndex, 4, "Reached exercise index 4 (5 / 11) before reload");

// Perform real browser page reload!
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForTimeout(250);

const afterReload = await runMainWorld(page, `() => ({
  currentView,
  lessonId: session?.lessonId,
  exerciseIndex: session?.exerciseIndex,
  buxEarned: session?.buxEarned,
  xpEarned: session?.xpEarned,
  progressPill: document.getElementById("stage-progress-pill")?.textContent,
  remainingTypes: session?.exercises.slice(session.exerciseIndex).map(e => e.type)
})`);

assert.equal(afterReload.currentView, "game", "Reload mid-lesson automatically resumes inside #view-game");
assert.equal(afterReload.lessonId, "u01_l3", "Resumes exact lesson u01_l3");
assert.equal(afterReload.exerciseIndex, 4, "Resumes at exact exercise index 4");
assert.equal(afterReload.progressPill, "5 / 11", "Progress indicator shows 5 / 11 after reload");
assert.equal(afterReload.buxEarned, beforeReload.buxEarned, "Preserves mid-lesson BloxBux earned");
assert.deepEqual(afterReload.remainingTypes, beforeReload.remainingTypes, "Preserves exact remaining exercise queue");

// Finish the remaining 7 exercises of u01_l3 after reload!
for (let i = 4; i < 11; i++) {
  await performCurrentExerciseStep(page, true);
  await page.click("#continue-btn");
}
const u01L3Done = await runMainWorld(page, `() => Boolean(state.lessonProgress["u01_l3"]?.completed)`);
assert.equal(u01L3Done, true, "Resumed lesson u01_l3 finishes cleanly after reload");
await page.click('#stage-complete button[onclick="closeActiveStage()"]');

/* =========================================================================
   5. ARCADE TAB CHECK (TOWER SPEEDRUN 45S, 6-7 BOSS RAID, MATCH MADNESS)
   ========================================================================= */
await page.click("#nav-arcade");
const arcadeCheck = await runMainWorld(page, `() => ({
  speedrunBtn: Boolean(document.getElementById("arcade-speedrun-btn")),
  bossBtn: Boolean(document.getElementById("arcade-boss-btn")),
  pairsBtn: Boolean(document.getElementById("arcade-pairs-btn"))
})`);
assert.deepEqual(arcadeCheck, { speedrunBtn: true, bossBtn: true, pairsBtn: true }, "Arcade tab hosts Speedrun, Boss Raid, and Match Madness");

await page.click("#arcade-speedrun-btn");
const speedrunActive = await runMainWorld(page, `() => ({
  kind: session?.kind,
  mode: gameMode,
  hudVisible: !document.getElementById("speedrun-hud").classList.contains("hidden")
})`);
assert.deepEqual(speedrunActive, { kind: "arcade", mode: "speedrun", hudVisible: true });
await page.click("#lesson-close-btn");

assert.equal(pageErrors.length, 0, `Expected 0 console/page errors, got: ${pageErrors.join(" | ")}`);
assert.equal(blockedProdRequests, 0, "Zero production Firestore requests attempted");

console.log("PHASE 4 GATE VERIFICATION PASSED:", JSON.stringify({
  units: 42,
  lessons: 210,
  strictDistractorWordsChecked: unitChecks.distractorChecks,
  perfectLessonStars: run1Result.lp.stars,
  threeMissWeakFlagged: threeMissState.wordBProgress.weak,
  weakWordsPulled: weakLessonWordIds.length,
  resumedAtExercise: `${afterReload.exerciseIndex + 1}/11`,
  arcadeModesVerified: ["speedrun", "boss", "pairs"],
  consoleErrors: pageErrors.length
}));

await browser.close();
