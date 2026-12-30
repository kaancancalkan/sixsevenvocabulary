/* =========================================================================
   6. WINDING LEARNING PATH, 6-STEP RISING-DIFFICULTY LESSON LOOP & ARCADE
   ========================================================================= */
let gameMode = "blitz";
let isFever = false;
let session = null;
let sentenceState = null;
let pairsState = null;
let currentChoices = [];
let heroResetTimer = null;
let speedrunTimer = null;
let speedrunSeconds = 45;
let bossState = null;
let centerDuoTimer = null;

function renderStarTrioSVG(stars = 0, sizeCls = "w-3.5 h-3.5") {
  return Array.from({ length: 3 }, (_, i) => {
    const filled = i < stars;
    return `<svg class="${sizeCls} ${filled ? "text-amber-400" : "text-slate-300 dark:text-slate-600"}" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="m10 1.8 2.5 5.1 5.6.8-4.1 4 1 5.6L10 14.6l-5 2.7 1-5.6-4.1-4 5.6-.8L10 1.8Z"/>
    </svg>`;
  }).join("");
}

function setHeroFace(face = "idle") {
  ["idle", "happy", "cry", "fail", "hype"].forEach(f => {
    const el = document.getElementById(`r6-face-${f}`);
    if (el) el.classList.toggle("hidden", f !== face);
  });
}

function stopSpeedrunTimer() {
  if (speedrunTimer) {
    clearInterval(speedrunTimer);
    speedrunTimer = null;
  }
}

function updateSpeedrunHUD() {
  const txt = document.getElementById("speedrun-timer-text");
  const fill = document.getElementById("speedrun-bar-fill");
  if (txt) {
    txt.textContent = `${speedrunSeconds}s`;
    txt.className = `font-mono font-bold text-sm tabular-nums shrink-0 ${speedrunSeconds <= 10 ? "text-rose-400 animate-pulse" : "text-amber-300"}`;
  }
  if (fill) {
    const pct = Math.max(0, Math.min(100, Math.round((speedrunSeconds / 45) * 100)));
    fill.style.width = `${pct}%`;
    fill.className = `h-full transition-all duration-300 ${speedrunSeconds <= 10 ? "bg-rose-500" : "bg-gradient-to-r from-amber-400 to-emerald-400"}`;
  }
}

function persistCurrentSession() {
  if (!session || typeof LevelCache === "undefined") return;
  const stageCompleteEl = document.getElementById("stage-complete");
  if (stageCompleteEl && !stageCompleteEl.classList.contains("hidden")) return;

  if (session.kind === "lesson") {
    session.pairsMatched = pairsState ? Array.from(pairsState.matched) : [];
    LevelCache.saveLessonSession(session);
    return;
  }

  LevelCache.saveSession(session, gameMode, {
    speedrunSeconds,
    bossState,
    pairsBatchStart: pairsState ? pairsState.batchStart : 0,
    pairsMatched: pairsState ? Array.from(pairsState.matched) : []
  });
}

function startSpeedrunTimer(initialSeconds = 45) {
  stopSpeedrunTimer();
  speedrunSeconds = Math.max(5, Number(initialSeconds) || 45);
  updateSpeedrunHUD();
  speedrunTimer = setInterval(() => {
    if (typeof currentView !== "undefined" && currentView !== "game") { stopSpeedrunTimer(); return; }
    if (!session || gameMode !== "speedrun") { stopSpeedrunTimer(); return; }
    speedrunSeconds = Math.max(0, speedrunSeconds - 1);
    if (Sound.towerTick) Sound.towerTick(speedrunSeconds <= 10);
    updateSpeedrunHUD();
    if (speedrunSeconds > 0 && speedrunSeconds % 3 === 0) persistCurrentSession();
    if (speedrunSeconds <= 0) {
      stopSpeedrunTimer();
      Sound.cry();
      finishStageCheckpoint();
    }
  }, 1000);
}

function updateBossHUD() {
  if (!bossState) return;
  const bTxt = document.getElementById("boss-hp-text");
  const bFill = document.getElementById("boss-hp-fill");
  const sTxt = document.getElementById("boss-squad-hp-text");
  const sFill = document.getElementById("boss-squad-hp-fill");
  if (bTxt) bTxt.textContent = `${bossState.bossHp} / ${bossState.bossMax} HP`;
  if (bFill) bFill.style.width = `${Math.max(0, Math.round((bossState.bossHp / bossState.bossMax) * 100))}%`;
  if (sTxt) sTxt.textContent = `${bossState.squadHp} HP`;
  if (sFill) sFill.style.width = `${Math.max(0, Math.round((bossState.squadHp / bossState.squadMax) * 100))}%`;
}

function formatRevealMeaning(w) {
  if (!w) return "";
  return `<span>${escapeHtmlAttr(state.lang === "tr" ? w.tr : w.vi)}</span>`;
}

function syncModeButtons(m) {
  ["blitz", "enpick", "listen", "pairs", "sentence", "speedrun", "boss", "spell"].forEach(modeId => {
    document.getElementById(`mode-${modeId}`)?.classList.toggle("is-active", modeId === m);
    document.getElementById(`inmode-${modeId}`)?.classList.toggle("is-active", modeId === m);
  });
}

function setGameMode(m, autoLaunch = false) {
  gameMode = m;
  syncModeButtons(m);
  if (typeof LevelCache !== "undefined") LevelCache.setPrefs({ gameMode: m });
  if (autoLaunch) startArcadeMode(m);
}

function closeActiveStage() {
  stopSpeedrunTimer();
  persistCurrentSession();
  const targetView = session && session.kind === "arcade" ? "arcade" : "path";
  openView(targetView);
}

/* =========================================================================
   WINDING PATH RENDERER & RESUME / WEAK WORDS REVIEW BANNERS
   ========================================================================= */
function hasMeaningfulSessionProgress(saved) {
  if (!saved) return false;
  if (saved.kind === "lesson" || Array.isArray(saved.exercises)) {
    return Boolean(
      saved.exerciseIndex > 0 ||
      (Array.isArray(saved.pairsMatched) && saved.pairsMatched.length > 0) ||
      (Number(saved.mistakes) || 0) > 0
    );
  }
  return Boolean(
    saved.index > 0 ||
    (saved.pairsMatched && saved.pairsMatched.length > 0) ||
    (saved.bossState && saved.bossState.bossHp < saved.bossState.bossMax)
  );
}

function renderResumeBanner() {
  const banner = document.getElementById("resume-level-banner");
  if (!banner || typeof LevelCache === "undefined") return;
  const saved = LevelCache.getLastActiveSession();
  if (!hasMeaningfulSessionProgress(saved)) {
    banner.classList.add("hidden");
    return;
  }

  let total = 1;
  let doneCount = 0;
  let modeLabel = "LESSON";

  if (saved.kind === "lesson" || Array.isArray(saved.exercises)) {
    total = Math.max(1, saved.exercises.length);
    doneCount = Math.min(total, saved.exerciseIndex);
    modeLabel = saved.lessonId === "weak_review" ? "SRS" : "PATH";
  } else {
    total = Math.max(1, saved.words.length);
    doneCount = saved.gameMode === "pairs"
      ? Math.min(total, (saved.pairsBatchStart || 0) + (saved.pairsMatched?.length || 0))
      : Math.min(total, saved.index);
    modeLabel = String(saved.gameMode || "ARCADE").toUpperCase();
  }

  const pct = Math.max(8, Math.round((doneCount / total) * 100));
  const titleEl = document.getElementById("resume-stage-title");
  const progEl = document.getElementById("resume-stage-progress");
  const modeEl = document.getElementById("resume-mode-pill");
  const fillEl = document.getElementById("resume-progress-fill");
  if (titleEl) titleEl.textContent = saved.title || saved.lessonId || saved.groupId;
  if (progEl) progEl.textContent = `${Math.min(doneCount + 1, total)} / ${total}`;
  if (modeEl) modeEl.textContent = modeLabel;
  if (fillEl) fillEl.style.width = `${pct}%`;
  banner.classList.remove("hidden");
}

function resumeLastLevel(opts = {}) {
  if (typeof LevelCache === "undefined") return;
  const saved = LevelCache.getLastActiveSession();
  if (!saved) {
    renderResumeBanner();
    return;
  }
  if (saved.kind === "lesson" || Array.isArray(saved.exercises)) {
    if (saved.lessonId === "weak_review") {
      startWeakWordsLesson({ silentResume: Boolean(opts.silentResume) });
    } else {
      startLesson(saved.lessonId || saved.groupId, { silentResume: Boolean(opts.silentResume) });
    }
    return;
  }
  gameMode = saved.gameMode || gameMode;
  syncModeButtons(gameMode);
  startStage(saved.groupId, { resumeAnyMode: false, arcade: true, silentResume: Boolean(opts.silentResume) });
}

function discardLastLevelCache() {
  if (typeof LevelCache === "undefined") return;
  const saved = LevelCache.getLastActiveSession();
  if (saved) {
    const mode = saved.kind === "lesson" ? "lesson" : saved.gameMode;
    LevelCache.clearSession(saved.lessonId || saved.groupId, mode);
  }
  renderResumeBanner();
  renderStages();
}

function getFrontierLessonId() {
  for (const u of UNITS) {
    for (const les of u.lessons) {
      if (!state.lessonProgress?.[les.id]?.completed) return les.id;
    }
  }
  return UNITS[0]?.lessons?.[0]?.id || null;
}

function renderWeakWordsCard() {
  const dueWeak = typeof getDueAndWeakWords === "function" ? getDueAndWeakWords() : [];
  const countEl = document.getElementById("weak-review-count");
  const descEl = document.getElementById("weak-review-desc");
  const btnEl = document.getElementById("weak-review-btn");
  if (countEl) countEl.textContent = String(dueWeak.length);
  if (descEl) {
    descEl.textContent = dueWeak.length > 0
      ? `${dueWeak.length} ${t("weakReviewReadyDesc")}`
      : t("weakReviewEmptyDesc");
  }
  if (btnEl) {
    btnEl.disabled = false;
    btnEl.classList.toggle("opacity-70", dueWeak.length === 0);
  }
}

function populateArcadeUnits() {
  const sel = document.getElementById("arcade-unit-select");
  if (!sel) return;
  const prev = sel.value || "MIXED";
  const opts = [
    { id: "MIXED", label: `${t("cefrAll")} (${VOCAB_ALL.length})` },
    { id: "CEFR_A1", label: t("cefrA1") },
    { id: "CEFR_A2", label: t("cefrA2") },
    { id: "CEFR_B1", label: t("cefrB1") },
    ...UNITS.map(u => ({ id: u.id, label: `${u.cefr} • ${t("unitLabel")} ${u.order}: ${getUnitTitle(u)}` })),
    ...CUSTOM_GROUPS.map(g => ({ id: g.id, label: g.name }))
  ];
  sel.innerHTML = opts.map(o => `<option value="${escapeHtmlAttr(o.id)}">${escapeHtmlAttr(o.label)}</option>`).join("");
  sel.value = opts.some(o => o.id === prev) ? prev : "MIXED";
}

function startArcadeMode(mode, explicitDeckId = null) {
  gameMode = mode;
  syncModeButtons(mode);
  const deckId = explicitDeckId || document.getElementById("arcade-unit-select")?.value || "MIXED";
  startStage(deckId, { forceFresh: false, resumeAnyMode: false, arcade: true });
}

function renderStages() {
  const pool = getActivePool();
  const cefrVal = document.getElementById("cefr-filter")?.value || "ALL";
  if (typeof LevelCache !== "undefined") LevelCache.setPrefs({ cefrFilter: cefrVal });
  const badgeEl = document.getElementById("total-pool-badge");
  if (badgeEl) badgeEl.textContent = pool.length.toLocaleString();

  renderWeakWordsCard();

  const gridEl = document.getElementById("stages-grid");
  if (!gridEl) return;

  const frontierId = getFrontierLessonId();
  const visibleUnits = UNITS.filter(u => cefrVal === "ALL" || u.cefr === cefrVal);
  const serpentineOffsets = [0, -34, 0, 34, 0, -24];

  const unitsHtml = visibleUnits.map(u => {
    const unitWords = VOCAB_ALL.filter(w => w.unitId === u.id);
    const learnedWords = unitWords.filter(w => isWordLearned(w)).length;
    const completedLessons = u.lessons.filter(l => state.lessonProgress?.[l.id]?.completed).length;
    const pct = unitWords.length ? Math.round((learnedWords / unitWords.length) * 100) : 0;
    const tierCls = u.cefr === "B1" ? "cefr-B1" : u.cefr === "A2" ? "cefr-A2" : "cefr-A1";

    const lessonsHtml = u.lessons.map((les, lIdx) => {
      const prog = state.lessonProgress?.[les.id];
      const isCompleted = Boolean(prog?.completed);
      const isCurrent = les.id === frontierId;
      const stars = prog?.stars || 0;
      const cachedLesson = typeof LevelCache !== "undefined" ? LevelCache.getSession(les.id, "lesson") : null;
      const hasCached = hasMeaningfulSessionProgress(cachedLesson);
      const offsetPx = serpentineOffsets[lIdx % serpentineOffsets.length];

      const statusBadge = hasCached
        ? `<span class="px-2 py-0.5 rounded-md bg-amber-300 text-slate-900 font-mono font-bold text-[10px]">▶ ${escapeHtmlAttr(t("savedBadge"))} ${cachedLesson.exerciseIndex + 1}/${cachedLesson.exercises.length}</span>`
        : isCurrent
          ? `<span class="px-2 py-0.5 rounded-md bg-emerald-600 text-white font-mono font-bold text-[10px]">${escapeHtmlAttr(t("lessonCurrentBadge"))}</span>`
          : isCompleted
            ? `<span class="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono font-bold text-[10px]">${escapeHtmlAttr(t("lessonDoneBadge"))}</span>`
            : "";

      const nodeRingStyle = isCurrent
        ? `border-color:${u.color}; box-shadow: 0 4px 0 ${u.color};`
        : isCompleted
          ? `border-color:#16a34a;`
          : "";

      return `
      <div class="flex flex-col items-center w-full" style="transform: translateX(${offsetPx}px);">
        ${lIdx > 0 ? `<div class="w-1 h-4 rounded-full ${isCompleted ? "bg-emerald-500" : "bg-slate-400/40"}"></div>` : ""}
        <button type="button" data-lesson-id="${les.id}" onclick="startLesson('${les.id}')" class="lesson-node-btn rblx-card w-full max-w-md p-3.5 flex items-center justify-between gap-3 text-left transition-transform hover:-translate-y-0.5" style="${nodeRingStyle}">
          <div class="flex items-center gap-3 min-w-0">
            <span class="w-11 h-11 rounded-2xl border-2 border-slate-900 flex items-center justify-center font-mono font-bold text-sm shrink-0 ${isCompleted ? "bg-emerald-500 text-white" : isCurrent ? "bg-amber-300 text-slate-900" : "bg-black/5"}" style="${!isCompleted && !isCurrent ? `background:${u.color}18` : ""}">
              ${isCompleted
                ? `<svg class="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 10.5 3.5 3.5 7.5-7.5"/></svg>`
                : `${u.order}.${lIdx + 1}`}
            </span>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="font-mono font-bold text-[11px] xp-meta-text uppercase">${escapeHtmlAttr(t("lessonLabel"))} ${lIdx + 1}</span>
                ${statusBadge}
              </div>
              <div class="font-display font-bold text-sm sm:text-base truncate">${escapeHtmlAttr(getLessonTitle(les))}</div>
              <div class="text-[11px] font-bold xp-meta-text">${les.wordIds.length} ${escapeHtmlAttr(t("wordsUnit"))}</div>
            </div>
          </div>
          <div class="flex flex-col items-end gap-1 shrink-0">
            <div class="flex items-center gap-0.5">${renderStarTrioSVG(stars)}</div>
            <span class="text-xs font-display font-bold" style="color:${u.color}">${escapeHtmlAttr(isCompleted ? t("lessonPracticeBtn") : t("lessonStartBtn"))} →</span>
          </div>
        </button>
      </div>`;
    }).join("");

    return `
    <article class="rblx-card p-4 sm:p-5 space-y-4" data-unit-id="${u.id}">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 surface-divider-bottom">
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded-md ${tierCls} font-mono font-bold text-xs border">${u.cefr}</span>
            <span class="font-mono font-bold text-xs xp-meta-text uppercase">${escapeHtmlAttr(t("unitLabel"))} ${u.order}</span>
          </div>
          <h3 class="font-display font-bold text-lg sm:text-xl">${escapeHtmlAttr(getUnitTitle(u))}</h3>
        </div>
        <div class="sm:text-right space-y-1 shrink-0">
          <div class="text-xs font-mono font-bold xp-meta-text tabular-nums">${completedLessons}/${u.lessons.length} ${escapeHtmlAttr(t("lessonLabel"))} • ${learnedWords}/${unitWords.length} ${escapeHtmlAttr(t("learnedUnit"))}</div>
          <div class="world-mastery-track sm:w-44">
            <div class="world-mastery-fill" style="width:${pct}%"></div>
          </div>
        </div>
      </div>
      <div class="flex flex-col items-center py-1">
        ${lessonsHtml}
      </div>
    </article>`;
  }).join("");

  const customHtml = CUSTOM_GROUPS.map(g => `
    <article class="rblx-card p-4 flex items-center justify-between gap-3">
      <div>
        <span class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-mono font-bold text-[10px]">CSV</span>
        <h3 class="font-display font-bold text-base mt-1">${escapeHtmlAttr(g.name)}</h3>
        <p class="text-xs font-bold xp-meta-text">${g.items.length} ${escapeHtmlAttr(t("wordsUnit"))}</p>
      </div>
      <button type="button" onclick="startStage('${g.id}', { arcade: true })" class="rblx-btn btn-rblx-green px-4 py-2 text-xs sm:text-sm">${escapeHtmlAttr(t("lessonStartBtn"))}</button>
    </article>
  `).join("");

  gridEl.innerHTML = unitsHtml + customHtml;
  renderResumeBanner();
}

/* =========================================================================
   6-STEP RISING-DIFFICULTY LESSON GENERATOR (10–12 EXERCISES PER LESSON)
   1. hear_pick_meaning (2x2)
   2. meaning_pick_en (2x2, speaks on tap)
   3. listening (2x2, 1.0x + 0.68x turtle + non-blocking fallback)
   4. match_pairs (4–5 pairs)
   5. sentence_builder (word bank, accepts every valid order)
   6. typing (case & outer-space insensitive)
   ========================================================================= */
function buildLessonExercises(targetWords, pairPoolWords = null) {
  const words = targetWords.filter(Boolean);
  if (!words.length) return [];
  const wAt = idx => words[idx % words.length];
  const pairCandidates = Array.isArray(pairPoolWords) && pairPoolWords.length >= 4
    ? pairPoolWords.slice(0, 5)
    : words.slice(0, 5);

  const queue = [
    { step: 1, type: "hear_pick_meaning", wordId: wAt(0).id, misses: 0, requeued: false },
    { step: 1, type: "hear_pick_meaning", wordId: wAt(1).id, misses: 0, requeued: false },
    { step: 2, type: "meaning_pick_en",   wordId: wAt(2).id, misses: 0, requeued: false },
    { step: 2, type: "meaning_pick_en",   wordId: wAt(3).id, misses: 0, requeued: false },
    { step: 3, type: "listening",         wordId: wAt(4).id, misses: 0, requeued: false },
    { step: 3, type: "listening",         wordId: wAt(words.length > 5 ? 5 : 0).id, misses: 0, requeued: false },
    {
      step: 4,
      type: "match_pairs",
      wordId: wAt(0).id,
      pairWordIds: pairCandidates.map(w => w.id),
      misses: 0,
      requeued: false
    },
    { step: 5, type: "sentence_builder",  wordId: wAt(1).id, misses: 0, requeued: false },
    { step: 5, type: "sentence_builder",  wordId: wAt(4).id, misses: 0, requeued: false },
    { step: 6, type: "typing",            wordId: wAt(2).id, misses: 0, requeued: false },
    { step: 6, type: "typing",            wordId: wAt(3).id, misses: 0, requeued: false }
  ];

  if (words.length >= 6) {
    queue.push({ step: 6, type: "typing", wordId: wAt(5).id, misses: 0, requeued: false });
  }
  return queue;
}

function startLesson(lessonId, opts = {}) {
  const forceFresh = Boolean(opts.forceFresh);
  if (lessonId === "weak_review") {
    startWeakWordsLesson(opts);
    return;
  }
  const lesson = LESSONS_BY_ID.get(lessonId);
  if (!lesson) {
    startStage(lessonId, opts);
    return;
  }

  let cached = null;
  if (!forceFresh && typeof LevelCache !== "undefined") {
    cached = LevelCache.getSession(lessonId, "lesson");
  } else if (forceFresh && typeof LevelCache !== "undefined") {
    LevelCache.clearSession(lessonId, "lesson");
  }

  const unit = UNITS_BY_ID.get(lesson.unitId);
  const title = `${unit ? unit.cefr + " • " : ""}${getLessonTitle(lesson)}`;

  let restoredPairs = null;
  let resumed = false;

  if (cached && Array.isArray(cached.exercises) && cached.exerciseIndex < cached.exercises.length) {
    session = {
      kind: "lesson",
      lessonId,
      unitId: lesson.unitId,
      groupId: lessonId,
      title: cached.title || title,
      wordIds: Array.isArray(cached.wordIds) && cached.wordIds.length ? [...cached.wordIds] : [...lesson.wordIds],
      exercises: cached.exercises.map(ex => ({ ...ex })),
      initialExerciseCount: Number(cached.initialExerciseCount) || cached.exercises.length,
      exerciseIndex: Number(cached.exerciseIndex) || 0,
      correct: Number(cached.correct) || 0,
      mistakes: Number(cached.mistakes) || 0,
      streak: Number(cached.streak) || 0,
      hearts: typeof cached.hearts === "number" ? cached.hearts : 5,
      buxEarned: Number(cached.buxEarned) || 0,
      xpEarned: Number(cached.xpEarned) || 0,
      missedWordIds: Array.isArray(cached.missedWordIds) ? [...cached.missedWordIds] : [],
      creditedWordIds: Array.isArray(cached.creditedWordIds) ? [...cached.creditedWordIds] : [],
      answered: false,
      lastOutcome: null
    };
    if (Array.isArray(cached.pairsMatched) && cached.pairsMatched.length) {
      restoredPairs = cached.pairsMatched;
    }
    resumed = hasMeaningfulSessionProgress(cached);
  } else {
    const lessonWords = lesson.wordIds.map(id => VOCAB_BY_ID.get(id)).filter(Boolean);
    const exercises = buildLessonExercises(lessonWords);
    session = {
      kind: "lesson",
      lessonId,
      unitId: lesson.unitId,
      groupId: lessonId,
      title,
      wordIds: lessonWords.map(w => w.id),
      exercises,
      initialExerciseCount: exercises.length,
      exerciseIndex: 0,
      correct: 0,
      mistakes: 0,
      streak: 0,
      hearts: 5,
      buxEarned: 0,
      xpEarned: 0,
      missedWordIds: [],
      creditedWordIds: [],
      answered: false,
      lastOutcome: null
    };
  }

  launchActiveSessionUI(restoredPairs, resumed, opts);
}

function startWeakWordsLesson(opts = {}) {
  const forceFresh = Boolean(opts.forceFresh);
  let cached = null;
  if (!forceFresh && typeof LevelCache !== "undefined") {
    cached = LevelCache.getSession("weak_review", "lesson");
  } else if (forceFresh && typeof LevelCache !== "undefined") {
    LevelCache.clearSession("weak_review", "lesson");
  }

  let restoredPairs = null;
  let resumed = false;

  if (cached && Array.isArray(cached.exercises) && cached.exerciseIndex < cached.exercises.length) {
    session = {
      kind: "lesson",
      lessonId: "weak_review",
      unitId: null,
      groupId: "weak_review",
      title: t("weakReviewTitle"),
      wordIds: Array.isArray(cached.wordIds) ? [...cached.wordIds] : [],
      exercises: cached.exercises.map(ex => ({ ...ex })),
      initialExerciseCount: Number(cached.initialExerciseCount) || cached.exercises.length,
      exerciseIndex: Number(cached.exerciseIndex) || 0,
      correct: Number(cached.correct) || 0,
      mistakes: Number(cached.mistakes) || 0,
      streak: Number(cached.streak) || 0,
      hearts: typeof cached.hearts === "number" ? cached.hearts : 5,
      buxEarned: Number(cached.buxEarned) || 0,
      xpEarned: Number(cached.xpEarned) || 0,
      missedWordIds: Array.isArray(cached.missedWordIds) ? [...cached.missedWordIds] : [],
      creditedWordIds: Array.isArray(cached.creditedWordIds) ? [...cached.creditedWordIds] : [],
      answered: false,
      lastOutcome: null
    };
    if (Array.isArray(cached.pairsMatched) && cached.pairsMatched.length) {
      restoredPairs = cached.pairsMatched;
    }
    resumed = hasMeaningfulSessionProgress(cached);
  } else {
    let dueWeak = getDueAndWeakWords();
    if (!dueWeak.length) {
      dueWeak = VOCAB_ALL.slice(0, 5);
    }
    const targetWords = dueWeak.slice(0, 6);
    // Ensure Match Pairs step always has at least 4 distinct non-synonym words
    const pairPool = [...targetWords];
    if (pairPool.length < 4) {
      const anchor = pairPool[0];
      const fillers = pickStrictDistractors(anchor, VOCAB_ALL, 5 - pairPool.length);
      for (const f of fillers) {
        if (!pairPool.some(existing => areWordsSynonyms(existing, f))) {
          pairPool.push(f);
        }
        if (pairPool.length >= 4) break;
      }
    }
    const exercises = buildLessonExercises(targetWords, pairPool);
    session = {
      kind: "lesson",
      lessonId: "weak_review",
      unitId: null,
      groupId: "weak_review",
      title: t("weakReviewTitle"),
      wordIds: targetWords.map(w => w.id),
      exercises,
      initialExerciseCount: exercises.length,
      exerciseIndex: 0,
      correct: 0,
      mistakes: 0,
      streak: 0,
      hearts: 5,
      buxEarned: 0,
      xpEarned: 0,
      missedWordIds: [],
      creditedWordIds: [],
      answered: false,
      lastOutcome: null
    };
  }

  launchActiveSessionUI(restoredPairs, resumed, opts);
}

function launchActiveSessionUI(restoredPairs, resumed, opts = {}) {
  pairsState = null;
  sentenceState = null;
  stopSpeedrunTimer();
  bossState = null;
  setFever((session.streak || 0) >= 6);
  document.getElementById("speedrun-hud")?.classList.add("hidden");
  document.getElementById("boss-hud")?.classList.add("hidden");
  document.getElementById("stage-title").textContent = session.title;
  document.getElementById("game-stage")?.classList.remove("hidden");
  document.getElementById("stage-complete")?.classList.add("hidden");

  openView("game");
  renderQuestion();

  if (restoredPairs && pairsState) {
    pairsState.matched = new Set(restoredPairs.filter(en => pairsState.items.some(it => it.en === en)));
    renderPairsBoard();
  }
  persistCurrentSession();
  if (resumed && !opts.silentResume) {
    showToast(`▶ ${t("resumedToast")} ${session.exerciseIndex + 1}/${session.exercises.length}`);
  }
}

/* =========================================================================
   ARCADE & DIRECT STAGE LAUNCHER (SPEEDRUN 45S, 6-7 BOSS RAID, MATCH MADNESS)
   ========================================================================= */
function resolveDeckWords(groupId) {
  const pool = getActivePool("ALL");
  if (groupId === "CEFR_A1") return pool.filter(w => w.cefr === "A1");
  if (groupId === "CEFR_A2") return pool.filter(w => w.cefr === "A2");
  if (groupId === "CEFR_B1") return pool.filter(w => w.cefr === "B1");
  if (groupId === "MIXED") return pool;
  const filtered = pool.filter(w => w.groupId === groupId || w.unitId === groupId);
  return filtered.length >= 4 ? filtered : pool;
}

function startStage(groupId, opts = {}) {
  const forceFresh = Boolean(opts && opts.forceFresh);
  const resumeAnyMode = Boolean(opts && opts.resumeAnyMode);

  let cached = null;
  if (!forceFresh && typeof LevelCache !== "undefined") {
    cached = resumeAnyMode
      ? LevelCache.getBestSessionForGroup(groupId, gameMode)
      : LevelCache.getSession(groupId, gameMode);
  } else if (forceFresh && typeof LevelCache !== "undefined") {
    LevelCache.clearSession(groupId, gameMode);
  }

  let resumed = false;
  let restoredPairsMatched = null;
  let restoredSpeedrunSeconds = 45;

  if (cached && Array.isArray(cached.words) && cached.words.length > 0 && cached.index < cached.words.length) {
    if (cached.gameMode && cached.gameMode !== gameMode) {
      gameMode = cached.gameMode;
      syncModeButtons(gameMode);
    }
    session = {
      kind: "arcade",
      groupId: cached.groupId,
      title: cached.title,
      words: cached.words,
      index: cached.index,
      correct: Number(cached.correct) || 0,
      mistakes: Number(cached.mistakes) || 0,
      streak: Number(cached.streak) || 0,
      hearts: 5,
      buxEarned: Number(cached.buxEarned) || 0,
      xpEarned: Number(cached.xpEarned) || 0,
      answered: false,
      lastOutcome: null
    };
    restoredSpeedrunSeconds = typeof cached.speedrunSeconds === "number" ? Math.max(5, cached.speedrunSeconds) : 45;
    if (gameMode === "pairs" && Array.isArray(cached.pairsMatched) && cached.pairsMatched.length) {
      restoredPairsMatched = cached.pairsMatched;
    }
    resumed = hasMeaningfulSessionProgress(cached);
  } else {
    const list = resolveDeckWords(groupId);
    const uniqueStageWords = [];
    const seenEn = new Set();
    const seenMeaning = new Set();
    for (const item of list.toSorted(() => Math.random() - 0.5)) {
      const kEn = item.en.trim().toLowerCase();
      const kMean = formatMeaning(item).trim().toLowerCase();
      if (!seenEn.has(kEn) && !seenMeaning.has(kMean)) {
        seenEn.add(kEn);
        seenMeaning.add(kMean);
        uniqueStageWords.push(item);
      }
      if (uniqueStageWords.length >= 10) break;
    }
    const shuffled = uniqueStageWords.length >= 4 ? uniqueStageWords : list.toSorted(() => Math.random() - 0.5).slice(0, 10);
    const grp = [...WORLDS, ...CUSTOM_GROUPS].find(g => g.id === groupId);
    const modeTitle = gameMode === "speedrun"
      ? t("modeSpeedrunTitle")
      : gameMode === "boss"
        ? t("modeBossTitle")
        : gameMode === "pairs"
          ? t("modeMatchMadnessTitle")
          : (grp ? grp.name : t("mixedServerTitle"));

    session = {
      kind: "arcade",
      groupId,
      title: grp ? `${modeTitle} • ${grp.name}` : modeTitle,
      words: shuffled,
      index: 0,
      correct: 0,
      mistakes: 0,
      streak: 0,
      hearts: 5,
      buxEarned: 0,
      xpEarned: 0,
      answered: false,
      lastOutcome: null
    };
  }

  pairsState = null;
  sentenceState = null;
  stopSpeedrunTimer();
  setFever(session.streak >= 6);
  document.getElementById("speedrun-hud")?.classList.toggle("hidden", gameMode !== "speedrun");
  document.getElementById("boss-hud")?.classList.toggle("hidden", gameMode !== "boss");
  if (gameMode === "boss") {
    bossState = (resumed && cached && cached.bossState)
      ? { ...cached.bossState }
      : { bossHp: 100, bossMax: 100, squadHp: 100, squadMax: 100, defeated: false };
    updateBossHUD();
  } else {
    bossState = null;
  }

  document.getElementById("stage-title").textContent = session.title;
  document.getElementById("game-stage")?.classList.remove("hidden");
  document.getElementById("stage-complete")?.classList.add("hidden");
  openView("game");
  if (gameMode === "speedrun") startSpeedrunTimer(restoredSpeedrunSeconds);
  renderQuestion();
  if (gameMode === "pairs" && restoredPairsMatched && pairsState) {
    pairsState.matched = new Set(restoredPairsMatched.filter(en => pairsState.items.some(it => it.en === en)));
    renderPairsBoard();
  }
  persistCurrentSession();
  if (resumed && !opts.silentResume) {
    showToast(`▶ ${t("resumedToast")} ${session.index + 1}/${session.words.length}`);
  }
}

function replayStage() {
  if (!session) return;
  if (session.kind === "lesson") {
    startLesson(session.lessonId, { forceFresh: true });
  } else {
    startStage(session.groupId, { forceFresh: true, arcade: true });
  }
}

/* =========================================================================
   STRICT DISTRACTORS & UNIFIED EXERCISE RENDERING
   ========================================================================= */
function pickUniqueDistractors(targetWord, pool, count = 3) {
  return pickStrictDistractors(targetWord, pool, count);
}

function getActiveExerciseAndWord() {
  if (!session) return { ex: null, word: null };
  if (session.kind === "lesson") {
    const ex = session.exercises[session.exerciseIndex] || null;
    const word = ex ? (VOCAB_BY_ID.get(ex.wordId) || resolveVerifiedWord(ex.wordId)) : null;
    return { ex, word };
  }
  const word = session.words[session.index] || null;
  const arcadeTypeMap = {
    blitz: "hear_pick_meaning",
    speedrun: "hear_pick_meaning",
    boss: "hear_pick_meaning",
    enpick: "meaning_pick_en",
    listen: "listening",
    pairs: "match_pairs",
    sentence: "sentence_builder",
    spell: "typing"
  };
  return {
    ex: { type: arcadeTypeMap[gameMode] || "hear_pick_meaning", misses: 0, requeued: false },
    word
  };
}

function updateStageTopProgress() {
  if (!session) return;
  const total = session.kind === "lesson" ? Math.max(1, session.exercises.length) : Math.max(1, session.words.length);
  const currentIdx = session.kind === "lesson" ? session.exerciseIndex : session.index;
  const pill = document.getElementById("stage-progress-pill");
  if (pill) pill.textContent = `${Math.min(currentIdx + 1, total)} / ${total}`;
  const fill = document.getElementById("lesson-progress-fill");
  if (fill) {
    const pct = Math.max(6, Math.min(100, Math.round(((currentIdx + (session.answered ? 1 : 0)) / total) * 100)));
    fill.style.width = `${pct}%`;
  }
  const heartsEl = document.getElementById("lesson-hearts-pill");
  if (heartsEl) heartsEl.textContent = `♥ ${typeof session.hearts === "number" ? session.hearts : 5}`;
  const comboEl = document.getElementById("lesson-combo-pill");
  if (comboEl) comboEl.textContent = `x${session.streak || 0}`;
}

function toggleListeningFallbackHint() {
  const hintBox = document.getElementById("listening-fallback-hint");
  if (!hintBox) return;
  const { word } = getActiveExerciseAndWord();
  if (!word) return;
  const sent = getWordExample(word);
  hintBox.textContent = `${word.ipa || ""} • ${formatMeaning(word)} (${sent.vi && state.lang !== "tr" ? sent.vi : sent.tr})`;
  hintBox.classList.toggle("hidden");
}

function getStepLabelForType(type) {
  switch (type) {
    case "hear_pick_meaning": return t("stepHearMeaning");
    case "meaning_pick_en": return t("stepMeaningPickEn");
    case "listening": return t("stepListening");
    case "match_pairs": return t("stepMatchPairs");
    case "sentence_builder": return t("stepSentenceBuilder");
    case "typing": return t("stepTyping");
    default: return t("stepHearMeaning");
  }
}

function renderQuestion() {
  const { ex, word: w } = getActiveExerciseAndWord();
  if (!ex || (!w && ex.type !== "match_pairs")) return;

  session.answered = false;
  session.lastOutcome = null;
  updateStageTopProgress();

  const stepLabelEl = document.getElementById("exercise-step-label");
  if (stepLabelEl) stepLabelEl.textContent = getStepLabelForType(ex.type);

  const reqBadge = document.getElementById("exercise-requeue-badge");
  if (reqBadge) reqBadge.classList.toggle("hidden", !ex.requeued);

  const missBadge = document.getElementById("exercise-miss-badge");
  if (missBadge) {
    if (ex.misses > 0) {
      missBadge.textContent = `${ex.misses}/3`;
      missBadge.classList.remove("hidden");
    } else {
      missBadge.classList.add("hidden");
    }
  }

  const qCard = document.getElementById("question-card");
  if (qCard) {
    qCard.classList.remove("question-enter");
    void qCard.offsetWidth;
    qCard.classList.add("question-enter");
    qCard.classList.remove("hidden");
  }

  // Hide all answer panels before activating the current exercise type
  document.getElementById("example-banner")?.classList.add("hidden");
  document.getElementById("next-wrap")?.classList.add("hidden");
  document.getElementById("blitz-area")?.classList.add("hidden");
  document.getElementById("pairs-area")?.classList.add("hidden");
  document.getElementById("sentence-area")?.classList.add("hidden");
  document.getElementById("typing-area")?.classList.add("hidden");
  document.getElementById("listening-fallback-wrap")?.classList.add("hidden");
  document.getElementById("listening-fallback-hint")?.classList.add("hidden");
  document.getElementById("prompt-audio-bar")?.classList.remove("hidden");

  if (w) {
    const cefrEl = document.getElementById("q-cefr");
    if (cefrEl) {
      cefrEl.textContent = w.cefr;
      cefrEl.className = `px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold tracking-wider ${w.cefr === "B1" ? "bg-purple-600 text-white" : w.cefr === "A2" ? "bg-sky-600 text-white" : "bg-emerald-600 text-white"}`;
    }
    const posEl = document.getElementById("q-pos");
    if (posEl) {
      posEl.textContent = w.pos || "word";
      posEl.classList.toggle("hidden", !w.pos);
    }
    const grpEl = document.getElementById("q-group");
    if (grpEl) grpEl.textContent = w.groupName || "";

    const emojiEl = document.getElementById("q-emoji");
    if (emojiEl) {
      // Concrete noun emoji only when present on the verified entry
      if (w.emoji && ex.type !== "listening") {
        emojiEl.textContent = w.emoji;
        emojiEl.setAttribute("data-speak", w.en);
        emojiEl.classList.remove("hidden");
      } else {
        emojiEl.textContent = "";
        emojiEl.classList.add("hidden");
      }
    }
  }

  const ipaEl = document.getElementById("q-ipa");
  const promptEl = document.getElementById("q-prompt");
  const hintEl = document.getElementById("q-hint");

  if (ex.type === "hear_pick_meaning") {
    // STEP 1: Hear & see English word -> pick meaning (2x2)
    promptEl.innerHTML = `<div>${renderSpeakableWords(w.en, "duo-word-lg")}</div>`;
    if (ipaEl) {
      ipaEl.textContent = w.ipa || "";
      ipaEl.classList.toggle("hidden", !w.ipa);
    }
    if (hintEl) {
      hintEl.textContent = gameMode === "speedrun" && session.kind === "arcade"
        ? t("hintSpeedrun")
        : gameMode === "boss" && session.kind === "arcade"
          ? t("hintBoss")
          : t("hintBlitz");
    }
    document.getElementById("blitz-area")?.classList.remove("hidden");
    Sound.speak(w.en);

    const distractors = pickStrictDistractors(w, VOCAB_ALL, 3);
    currentChoices = [w, ...distractors].toSorted(() => Math.random() - 0.5);
    document.getElementById("blitz-area").innerHTML = currentChoices.map((opt, idx) => {
      const safeEn = escapeHtmlAttr(opt.en);
      const isRight = opt.en === w.en;
      return `
      <div class="choice-tile" data-correct="${isRight}" data-opt-en="${safeEn}" data-opt-pos="${escapeHtmlAttr(opt.pos || "")}" data-opt-cefr="${escapeHtmlAttr(opt.cefr || "")}">
        <button type="button" class="choice-answer-btn" data-correct="${isRight}" data-opt-en="${safeEn}" data-choice-index="${idx}" onclick="answerChoice(${idx})">
          <span class="choice-keycap">${idx + 1}</span>
          <span class="leading-snug truncate-2">${escapeHtmlAttr(formatMeaning(opt))}</span>
        </button>
        <button type="button" class="choice-speak-btn choice-en-reveal hidden" data-speak="${safeEn}" aria-label="Pronounce ${safeEn}">
          <span class="choice-speak-word">${safeEn}</span>
          <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.5 4.2 5.2 7.5H2.5v5h2.7l4.3 3.3V4.2Zm3.7 2.3a1 1 0 0 1 1.4 0 5.2 5.2 0 0 1 0 7 1 1 0 1 1-1.4-1.4 3.2 3.2 0 0 0 0-4.2 1 1 0 0 1 0-1.4Z"/></svg>
        </button>
      </div>`;
    }).join("");
  } else if (ex.type === "meaning_pick_en") {
    // STEP 2: Meaning -> tap English word (speaks on tap, 2x2 sibling buttons)
    document.getElementById("prompt-audio-bar")?.classList.add("hidden");
    if (ipaEl) ipaEl.classList.add("hidden");
    promptEl.textContent = formatMeaning(w);
    if (hintEl) hintEl.textContent = t("hintEnpick");
    document.getElementById("blitz-area")?.classList.remove("hidden");

    const distractors = pickStrictDistractors(w, VOCAB_ALL, 3);
    currentChoices = [w, ...distractors].toSorted(() => Math.random() - 0.5);
    document.getElementById("blitz-area").innerHTML = currentChoices.map((opt, idx) => {
      const safeEn = escapeHtmlAttr(opt.en);
      const isRight = opt.en === w.en;
      return `
      <div class="choice-tile" data-correct="${isRight}" data-opt-en="${safeEn}" data-opt-pos="${escapeHtmlAttr(opt.pos || "")}" data-opt-cefr="${escapeHtmlAttr(opt.cefr || "")}">
        <button type="button" class="choice-answer-btn" data-correct="${isRight}" data-opt-en="${safeEn}" data-choice-index="${idx}" onclick="answerChoice(${idx}, true)">
          <span class="choice-keycap">${idx + 1}</span>
          <span class="font-display font-bold text-base sm:text-lg">${safeEn}</span>
          <span class="choice-en-reveal hidden text-xs font-bold opacity-75 ml-auto">${escapeHtmlAttr(formatMeaning(opt))}</span>
        </button>
        <button type="button" class="choice-speak-btn" data-speak="${safeEn}" aria-label="Pronounce ${safeEn}">
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.5 4.2 5.2 7.5H2.5v5h2.7l4.3 3.3V4.2Zm3.7 2.3a1 1 0 0 1 1.4 0 5.2 5.2 0 0 1 0 7 1 1 0 1 1-1.4-1.4 3.2 3.2 0 0 0 0-4.2 1 1 0 0 1 0-1.4Z"/></svg>
        </button>
      </div>`;
    }).join("");
  } else if (ex.type === "listening") {
    // STEP 3: Listening with 1.0x + 0.68x turtle button + non-blocking fallback
    document.getElementById("prompt-audio-bar")?.classList.add("hidden");
    document.getElementById("listening-fallback-wrap")?.classList.remove("hidden");
    if (ipaEl) ipaEl.classList.add("hidden");
    promptEl.innerHTML = `
      <div class="flex flex-wrap items-center justify-center gap-3 py-2">
        <button type="button" id="listen-main-btn" onclick="speakCurrentWord(false, this)" class="listen-orb-btn" aria-label="Play normal speed">
          <svg class="w-7 h-7" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.5 4.2 5.2 7.5H2.5v5h2.7l4.3 3.3V4.2Zm3.7 2.3a1 1 0 0 1 1.4 0 5.2 5.2 0 0 1 0 7 1 1 0 1 1-1.4-1.4 3.2 3.2 0 0 0 0-4.2 1 1 0 0 1 0-1.4Z"/></svg>
        </button>
        <button type="button" id="listen-turtle-btn" onclick="speakCurrentWord(true, this)" class="duo-audio-pill duo-audio-pill-slow" aria-label="Play slow 0.68x speed">
          <svg class="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path stroke-linecap="round" d="M10 6v4l2.5 1.5"/></svg>
          <span class="font-mono font-bold text-xs">0.68x</span>
          <span>${escapeHtmlAttr(t("slowTurtleBtn"))}</span>
        </button>
      </div>
    `;
    if (hintEl) hintEl.textContent = t("hintListen");
    document.getElementById("blitz-area")?.classList.remove("hidden");
    if (Sound.listenChime) Sound.listenChime();
    Sound.speak(w.en);

    const distractors = pickStrictDistractors(w, VOCAB_ALL, 3);
    currentChoices = [w, ...distractors].toSorted(() => Math.random() - 0.5);
    document.getElementById("blitz-area").innerHTML = currentChoices.map((opt, idx) => {
      const safeEn = escapeHtmlAttr(opt.en);
      const isRight = opt.en === w.en;
      return `
      <div class="choice-tile" data-correct="${isRight}" data-opt-en="${safeEn}" data-opt-pos="${escapeHtmlAttr(opt.pos || "")}" data-opt-cefr="${escapeHtmlAttr(opt.cefr || "")}">
        <button type="button" class="choice-answer-btn" data-correct="${isRight}" data-opt-en="${safeEn}" data-choice-index="${idx}" onclick="answerChoice(${idx}, true)">
          <span class="choice-keycap">${idx + 1}</span>
          <span class="font-display font-bold text-base sm:text-lg">${safeEn}</span>
          <span class="choice-en-reveal hidden text-xs font-bold opacity-75 ml-auto">${escapeHtmlAttr(formatMeaning(opt))}</span>
        </button>
        <button type="button" class="choice-speak-btn" data-speak="${safeEn}" aria-label="Pronounce ${safeEn}">
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.5 4.2 5.2 7.5H2.5v5h2.7l4.3 3.3V4.2Zm3.7 2.3a1 1 0 0 1 1.4 0 5.2 5.2 0 0 1 0 7 1 1 0 1 1-1.4-1.4 3.2 3.2 0 0 0 0-4.2 1 1 0 0 1 0-1.4Z"/></svg>
        </button>
      </div>`;
    }).join("");
  } else if (ex.type === "match_pairs") {
    // STEP 4: Match 4–5 pairs
    qCard?.classList.add("hidden");
    document.getElementById("pairs-area")?.classList.remove("hidden");
    initPairsBoard(ex);
  } else if (ex.type === "sentence_builder") {
    // STEP 5: Word-bank sentence builder from example (accepts every valid order)
    if (ipaEl) ipaEl.classList.add("hidden");
    const sent = getWordExample(w);
    promptEl.textContent = formatSentenceMeaning(sent);
    if (hintEl) hintEl.textContent = t("hintSentence");
    document.getElementById("sentence-area")?.classList.remove("hidden");
    initSentenceBuilder(w, sent);
  } else if (ex.type === "typing") {
    // STEP 6: Typing (case & surrounding-space insensitive)
    document.getElementById("prompt-audio-bar")?.classList.add("hidden");
    promptEl.textContent = formatMeaning(w);
    if (ipaEl) {
      ipaEl.textContent = w.ipa || "";
      ipaEl.classList.toggle("hidden", !w.ipa);
    }
    if (hintEl) hintEl.textContent = `${w.pos ? w.pos.toUpperCase() + " • " : ""}${w.en.length} chars`;
    const typingArea = document.getElementById("typing-area");
    typingArea?.classList.remove("hidden");
    const input = document.getElementById("typing-input");
    if (input) {
      input.value = "";
      input.disabled = false;
      input.placeholder = t("typingPlaceholder");
      setTimeout(() => { try { input.focus({ preventScroll: true }); } catch {} }, 20);
    }
  }
}

function revealAllChoiceEnglishChips(highlightCorrect = false) {
  document.querySelectorAll("#blitz-area .choice-en-reveal").forEach(el => {
    el.classList.remove("hidden");
  });
  if (highlightCorrect) {
    document.querySelectorAll('#blitz-area .choice-tile[data-correct="true"]').forEach(tile => {
      tile.classList.add("is-correct-hint");
    });
  }
}

function answerChoice(choiceIdx, speakPicked = false) {
  if (!session || session.answered) return;
  const opt = currentChoices[choiceIdx];
  const { word: w } = getActiveExerciseAndWord();
  if (!opt || !w) return;

  const tiles = document.querySelectorAll("#blitz-area .choice-tile");
  const tile = tiles[choiceIdx] || null;
  const isRight = opt.en === w.en;

  if (speakPicked) {
    Sound.speak(opt.en, { triggerEl: tile, trackQuest: true });
  }

  if (isRight) {
    tile?.classList.add("is-correct");
    revealAllChoiceEnglishChips(false);
    if (!speakPicked) Sound.speak(w.en, { triggerEl: tile });
    onCorrect(w, tile, { skipAutoSpeak: speakPicked });
  } else {
    tile?.classList.add("is-wrong");
    revealAllChoiceEnglishChips(true);
    if (!speakPicked) Sound.speak(opt.en, { triggerEl: tile });
    onWrong(w);
  }
}

/* =========================================================================
   STEP 4 & ARCADE MATCH MADNESS: 4–5 PAIRS ENGINE
   ========================================================================= */
function initPairsBoard(ex = null) {
  let slice = [];
  let batchStart = 0;

  if (session.kind === "lesson" && ex && Array.isArray(ex.pairWordIds)) {
    slice = ex.pairWordIds.map(id => VOCAB_BY_ID.get(id)).filter(Boolean);
  } else {
    batchStart = session.index >= 5 ? 5 : 0;
    slice = session.words.slice(batchStart, batchStart + 5);
    if (slice.length < 2) slice = session.words.slice(0, Math.min(5, session.words.length));
  }

  // Ensure unique English & localized meaning on the board
  const deduped = [];
  const seenEn = new Set();
  const seenMean = new Set();
  for (const it of slice) {
    const kEn = it.en.trim().toLowerCase();
    const kMean = formatMeaning(it).trim().toLowerCase();
    if (!seenEn.has(kEn) && !seenMean.has(kMean)) {
      seenEn.add(kEn);
      seenMean.add(kMean);
      deduped.push(it);
    }
  }

  pairsState = {
    batchStart,
    items: deduped,
    enOrder: deduped.toSorted(() => Math.random() - 0.5),
    trOrder: deduped.toSorted(() => Math.random() - 0.5),
    selectedEn: null,
    selectedTr: null,
    matched: new Set(),
    boardMistakes: 0
  };
  renderPairsBoard();
}

function renderPairsBoard() {
  if (!pairsState) return;
  const enCol = document.getElementById("pairs-col-en");
  const trCol = document.getElementById("pairs-col-tr");
  const statusEl = document.getElementById("pairs-board-status");
  if (statusEl) {
    statusEl.textContent = `${pairsState.matched.size}/${pairsState.items.length} • ${t("pairsHint")}`;
  }

  enCol.innerHTML = pairsState.enOrder.map(item => {
    const done = pairsState.matched.has(item.en);
    const sel = pairsState.selectedEn === item.en;
    const safeEn = escapeHtmlAttr(item.en);
    return `<button type="button" data-pair-en="${safeEn}" ${done ? "disabled" : ""} onclick="tapPairEnglish(${JSON.stringify(item.en).replace(/"/g, "&quot;")}, this)" class="pair-tile ${done ? "is-matched" : sel ? "is-selected" : ""}">
      <span class="flex items-center gap-2 min-w-0">
        ${item.emoji ? `<span class="text-base select-none">${item.emoji}</span>` : ""}
        <span class="font-display font-bold text-sm sm:text-base truncate">${safeEn}</span>
      </span>
      <span class="duo-wave shrink-0" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>`;
  }).join("");

  trCol.innerHTML = pairsState.trOrder.map(item => {
    const done = pairsState.matched.has(item.en);
    const sel = pairsState.selectedTr === item.en;
    const safeEn = escapeHtmlAttr(item.en);
    return `<button type="button" data-pair-meaning="${safeEn}" ${done ? "disabled" : ""} onclick="tapPairMeaning(${JSON.stringify(item.en).replace(/"/g, "&quot;")}, this)" class="pair-tile ${done ? "is-matched" : sel ? "is-selected" : ""}">
      <span class="text-xs sm:text-sm font-extrabold leading-snug text-left">${escapeHtmlAttr(formatMeaning(item))}</span>
    </button>`;
  }).join("");
}

function tapPairEnglish(enWord, btnEl) {
  if (!pairsState || pairsState.matched.has(enWord) || (session && session.answered)) return;
  Sound.speak(enWord, { triggerEl: btnEl, trackQuest: true });
  pairsState.selectedEn = pairsState.selectedEn === enWord ? null : enWord;
  checkPairAttempt(btnEl);
}

function tapPairMeaning(enWord, btnEl) {
  if (!pairsState || pairsState.matched.has(enWord) || (session && session.answered)) return;
  Sound.jump();
  pairsState.selectedTr = pairsState.selectedTr === enWord ? null : enWord;
  checkPairAttempt(btnEl);
}

function checkPairAttempt(anchorEl) {
  if (!pairsState.selectedEn || !pairsState.selectedTr) {
    renderPairsBoard();
    return;
  }

  const enPick = pairsState.selectedEn;
  const trPick = pairsState.selectedTr;
  pairsState.selectedEn = null;
  pairsState.selectedTr = null;

  if (enPick === trPick) {
    const wordObj = pairsState.items.find(x => x.en === enPick) || pairsState.items[0];
    pairsState.matched.add(enPick);
    Sound.coin();

    if (session.kind === "arcade") {
      session.correct++;
      session.streak++;
      recordWordResult(wordObj, true);
      trackQuestProgress("obby_runner", 1);
      const mult = isFever ? 2 : 1;
      const buxGain = 15 * mult;
      const xpGain = 25 * mult;
      session.buxEarned += buxGain;
      session.xpEarned += xpGain;
      state.bux += buxGain;
      addXP(xpGain);
      saveState();
      updateHUD();
      if (session.index + 1 < session.words.length) session.index++;
    }

    renderPairsBoard();
    persistCurrentSession();

    if (pairsState.matched.size >= pairsState.items.length) {
      if (session.kind === "lesson") {
        onCorrect(wordObj, anchorEl, { skipAutoSpeak: true });
      } else {
        triggerCorrect67Burst(session.streak);
        setTimeout(() => {
          if (pairsState && pairsState.batchStart === 0 && session.words.length > 5) {
            session.index = 5;
            initPairsBoard();
            persistCurrentSession();
          } else {
            finishStageCheckpoint();
          }
        }, 420);
      }
    }
  } else {
    const wrongWord = pairsState.items.find(x => x.en === enPick) || pairsState.items[0];
    pairsState.boardMistakes++;
    if (session.kind === "lesson") {
      const { ex } = getActiveExerciseAndWord();
      if (ex) {
        ex.misses = (ex.misses || 0) + 1;
        if (wrongWord && !session.missedWordIds.includes(wrongWord.id)) {
          session.missedWordIds.push(wrongWord.id);
        }
        const hitThree = ex.misses >= 3;
        if (wrongWord) recordWordResult(wrongWord, false, { forceWeak: hitThree });
        session.mistakes = (session.mistakes || 0) + 1;
        session.streak = 0;
        session.hearts = Math.max(0, (session.hearts ?? 5) - 1);
        setFever(false);
        Sound.cry();
        animateMascots("67-cry");
        triggerWrongOofBurst(null);
        updateStageTopProgress();

        if (hitThree) {
          // 3-miss rule on pairs: reveal all remaining pairs, mark weak, let learner pass via Continue
          pairsState.items.forEach(it => pairsState.matched.add(it.en));
          renderPairsBoard();
          session.answered = true;
          session.lastOutcome = "revealed_pass";
          renderFeedbackDrawer("revealed_pass", wrongWord);
          saveState();
          persistCurrentSession();
          return;
        }
        // Re-queue match_pairs once at the end of the lesson if not already queued from this step
        if (!ex._requeuedOnce) {
          ex._requeuedOnce = true;
          session.exercises.push({
            ...ex,
            _requeuedOnce: false,
            requeued: true
          });
        }
      }
    } else {
      session.mistakes = (session.mistakes || 0) + 1;
      session.streak = 0;
      setFever(false);
      Sound.cry();
      animateMascots("67-cry");
      triggerWrongOofBurst(null);
    }
    saveState();
    updateHUD();
    renderPairsBoard();
    persistCurrentSession();
  }
}

/* =========================================================================
   STEP 5: WORD-BANK SENTENCE BUILDER (ACCEPTS EVERY VALID WORD ORDER)
   ========================================================================= */
function initSentenceBuilder(w, sent) {
  const targetTokens = tokenizeSentenceDisplay(sent.en);
  const distractorWords = pickStrictDistractors(w, VOCAB_ALL, 3)
    .map(d => d.en.split(/\s+/)[0])
    .filter(tok => tok && !targetTokens.some(t => normalizeSentenceToken(t) === normalizeSentenceToken(tok)))
    .slice(0, 2);

  const bank = [...targetTokens, ...distractorWords]
    .map((word, idx) => ({ id: idx, word }))
    .toSorted(() => Math.random() - 0.5);

  sentenceState = {
    wordObj: w,
    sent,
    targetTokens,
    bank,
    pickedIds: []
  };
  renderSentenceBuilder();
}

function renderSentenceBuilder() {
  if (!sentenceState) return;
  const slotsEl = document.getElementById("sentence-slots");
  const bankEl = document.getElementById("sentence-bank");
  const pickedSet = new Set(sentenceState.pickedIds);

  if (!sentenceState.pickedIds.length) {
    slotsEl.innerHTML = `<span class="text-xs font-bold xp-meta-text self-center select-none">${escapeHtmlAttr(t("sentencePlaceholder"))}</span>`;
  } else {
    slotsEl.innerHTML = sentenceState.pickedIds.map((id, pos) => {
      const tok = sentenceState.bank.find(b => b.id === id);
      const safeWord = escapeHtmlAttr(tok.word);
      return `<button type="button" onclick="unpickSentenceWord(${pos}, ${JSON.stringify(tok.word).replace(/"/g, "&quot;")}, this)" class="duo-bank-brick is-placed">
        <span>${safeWord}</span>
      </button>`;
    }).join("");
  }

  bankEl.innerHTML = sentenceState.bank.map(item => {
    const used = pickedSet.has(item.id);
    const safeWord = escapeHtmlAttr(item.word);
    return `<button type="button" data-bank-word="${safeWord}" ${used ? "disabled" : ""} onclick="pickSentenceWord(${item.id}, ${JSON.stringify(item.word).replace(/"/g, "&quot;")}, this)" class="duo-bank-brick ${used ? "is-used" : ""}">
      <span>${safeWord}</span>
    </button>`;
  }).join("");
}

function pickSentenceWord(id, wordText, btnEl) {
  if (!sentenceState || (session && session.answered)) return;
  if (sentenceState.pickedIds.includes(id)) return;
  Sound.speak(wordText, { triggerEl: btnEl, trackQuest: true });
  sentenceState.pickedIds.push(id);
  renderSentenceBuilder();
}

function unpickSentenceWord(pos, wordText, btnEl) {
  if (!sentenceState || (session && session.answered)) return;
  Sound.speak(wordText, { triggerEl: btnEl, trackQuest: true });
  sentenceState.pickedIds.splice(pos, 1);
  renderSentenceBuilder();
}

function clearSentenceBuilder() {
  if (!sentenceState || (session && session.answered)) return;
  sentenceState.pickedIds = [];
  renderSentenceBuilder();
}

function checkSentenceBuilder() {
  if (!sentenceState || !session || session.answered) return;
  const attemptTokens = sentenceState.pickedIds
    .map(id => sentenceState.bank.find(b => b.id === id)?.word || "")
    .filter(Boolean);

  if (isValidSentenceOrder(attemptTokens, sentenceState.wordObj)) {
    trackQuestProgress("spell_pro", 1);
    Sound.speak(sentenceState.sent.en, { trackQuest: true });
    onCorrect(sentenceState.wordObj, document.getElementById("sentence-slots"), { skipAutoSpeak: true });
  } else {
    onWrong(sentenceState.wordObj);
  }
}

/* =========================================================================
   STEP 6: TYPING EXERCISE (IGNORES CASE AND SURROUNDING SPACES)
   ========================================================================= */
function checkTypingAnswer() {
  if (!session || session.answered) return;
  const input = document.getElementById("typing-input");
  const { word: w } = getActiveExerciseAndWord();
  if (!input || !w) return;

  if (isValidTypingAnswer(input.value, w)) {
    input.disabled = true;
    trackQuestProgress("spell_pro", 1);
    Sound.speak(w.en, { trackQuest: true });
    onCorrect(w, input, { skipAutoSpeak: true });
  } else {
    onWrong(w);
    if (session.lastOutcome === "revealed_pass") {
      input.value = w.en;
      input.disabled = true;
    }
  }
}

/* =========================================================================
   FEEDBACK DRAWER, SRS SCORING, RE-QUEUE & 3-MISS RULE
   ========================================================================= */
function renderFeedbackDrawer(outcome, w) {
  const banner = document.getElementById("example-banner");
  const iconEl = document.getElementById("feedback-status-icon");
  const headingEl = document.getElementById("feedback-status-heading");
  const textEl = document.getElementById("example-text");
  const nextWrap = document.getElementById("next-wrap");
  const continueBtn = document.getElementById("continue-btn");
  if (!banner || !textEl) return;

  const isCorrect = outcome === "correct";
  banner.classList.remove("hidden", "is-correct", "is-wrong");
  banner.classList.add(isCorrect ? "is-correct" : "is-wrong");

  if (iconEl) {
    iconEl.className = `w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${isCorrect ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`;
    iconEl.innerHTML = isCorrect
      ? `<svg class="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 10.5 3.5 3.5 7.5-7.5"/></svg>`
      : `<svg class="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path stroke-linecap="round" d="m5.5 5.5 9 9m0-9-9 9"/></svg>`;
  }

  if (headingEl) {
    headingEl.textContent = isCorrect
      ? t("correctHeading")
      : outcome === "revealed_pass"
        ? `${t("wrongHeading")} • 3/3`
        : t("wrongHeading");
    headingEl.className = `font-display font-bold text-base ${isCorrect ? "text-emerald-800 dark:text-emerald-200" : "text-rose-800 dark:text-rose-200"}`;
  }

  if (w) {
    const sent = getWordExample(w);
    const threeMissNote = outcome === "revealed_pass"
      ? `<div class="text-xs font-extrabold text-rose-700 dark:text-rose-300">${escapeHtmlAttr(t("threeMissRevealMsg"))}</div>`
      : "";
    textEl.innerHTML = `
      ${threeMissNote}
      <div class="flex flex-wrap items-center gap-1.5">
        ${!isCorrect ? `<span class="font-extrabold">${escapeHtmlAttr(t("answerLabel"))}:</span>` : ""}
        ${renderSpeakableWords(w.en, "duo-word-inline font-extrabold")}
        ${w.ipa ? `<span class="font-mono text-xs opacity-75">${escapeHtmlAttr(w.ipa)}</span>` : ""}
        <span class="opacity-50">—</span>
        <span class="font-bold">${formatRevealMeaning(w)}</span>
      </div>
      <div class="text-xs font-bold opacity-90">${renderSpeakableWords(sent.en, "duo-word-sm")}</div>
      <div class="text-xs opacity-80">${escapeHtmlAttr(formatSentenceMeaning(sent))}</div>
    `;
  }

  if (continueBtn) {
    continueBtn.className = `rblx-btn ${isCorrect ? "btn-rblx-green" : "btn-rblx-red"} px-6 py-3 text-base w-full`;
  }
  nextWrap?.classList.remove("hidden");
}

function refreshFeedbackDrawerLanguage() {
  if (!session || !session.answered) return;
  const { word } = getActiveExerciseAndWord();
  if (word) renderFeedbackDrawer(session.lastOutcome || "correct", word);
}

function onCorrect(w, el = null, opts = {}) {
  session.answered = true;
  session.lastOutcome = "correct";
  session.correct++;
  session.streak++;

  if (session.kind === "lesson") {
    if (w && !session.missedWordIds.includes(w.id) && !session.creditedWordIds.includes(w.id)) {
      session.creditedWordIds.push(w.id);
      recordWordResult(w, true);
    }
  } else if (w) {
    recordWordResult(w, true);
  }

  trackQuestProgress("obby_runner", 1);

  if (session.streak === 6 || session.streak === 7) {
    if (!isFever) {
      setFever(true);
      state.feverCount++;
      trackQuestProgress("fever_hype", 1);
      Sound.hype();
      setSpeech(t("feverMsg"));
    }
  } else {
    const list = (I18N[state.lang] && I18N[state.lang].happy67) || I18N.vi.happy67;
    setSpeech(list[Math.floor(Math.random() * list.length)]);
  }

  const isSpeedrun = session.kind === "arcade" && gameMode === "speedrun";
  const mult = (isFever ? 2 : 1) * (isSpeedrun ? 2 : 1);
  const b1Bonus = w && w.cefr === "B1" ? 10 : 0;
  const buxGain = (15 + (w && w.cefr === "B1" ? 5 : 0)) * mult;
  const xpGain = (25 + b1Bonus) * (isFever ? 2 : 1);
  session.buxEarned += buxGain;
  session.xpEarned += xpGain;
  state.bux += buxGain;

  const rect = el ? el.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight * 0.45, width: 0 };
  const px = rect.left + rect.width / 2, py = rect.top;

  if (isSpeedrun) {
    speedrunSeconds = Math.min(60, speedrunSeconds + 3);
    updateSpeedrunHUD();
    floatPopup("+3s", "#38bdf8", px, py - 34);
  } else if (session.kind === "arcade" && gameMode === "boss" && bossState) {
    bossState.bossHp = Math.max(0, bossState.bossHp - 20);
    updateBossHUD();
    if (Sound.bossHit) Sound.bossHit();
    floatPopup("-20 BOSS HP", "#fb7185", px, py - 34);
    if (bossState.bossHp <= 0 && !bossState.defeated) {
      bossState.defeated = true;
      state.bux += 150;
      session.buxEarned += 150;
      if (Sound.bossWin) Sound.bossWin();
      showToast(t("bossDefeatedToast"));
      setTimeout(() => {
        if (session && gameMode === "boss" && !document.getElementById("game-stage")?.classList.contains("hidden")) {
          finishStageCheckpoint();
        }
      }, 1150);
    }
  }

  Sound.sixSeven();
  Sound.combo(session.streak);
  animateMascots("67-happy");
  triggerCorrect67Burst(session.streak);

  spawnCubes(px, py, isFever ? 24 : 14, ["6", "7"]);
  floatPopup(`+${buxGain} BUX`, "#fde047", px - 24, py);
  floatPopup(`+${xpGain} XP`, "#4ade80", px + 38, py - 18);

  renderFeedbackDrawer("correct", w);
  updateStageTopProgress();
  addXP(xpGain);
  saveState();
  persistCurrentSession();
  updateHUD();
}

function onWrong(explicitWord = null) {
  const { ex, word: activeWord } = getActiveExerciseAndWord();
  const wrongWord = explicitWord || activeWord;

  session.answered = true;
  session.mistakes = (session.mistakes || 0) + 1;
  session.streak = 0;
  session.hearts = Math.max(0, (session.hearts ?? 5) - 1);
  setFever(false);

  let outcome = "wrong";

  if (session.kind === "lesson" && ex) {
    ex.misses = (ex.misses || 0) + 1;
    if (wrongWord && !session.missedWordIds.includes(wrongWord.id)) {
      session.missedWordIds.push(wrongWord.id);
    }
    const hitThreeMisses = ex.misses >= 3;
    if (wrongWord) {
      recordWordResult(wrongWord, false, { forceWeak: hitThreeMisses });
    }
    if (hitThreeMisses) {
      // 3-miss rule: show answer, mark weak, do NOT re-queue again, let learner pass via Continue
      outcome = "revealed_pass";
    } else {
      // Re-queue missed item to the end of the lesson
      session.exercises.push({
        ...ex,
        requeued: true
      });
    }
  } else if (wrongWord) {
    recordWordResult(wrongWord, false);
  }

  session.lastOutcome = outcome;

  Sound.cry();
  animateMascots("67-cry");
  triggerWrongOofBurst(null);

  if (session.kind === "arcade" && gameMode === "speedrun") {
    speedrunSeconds = Math.max(0, speedrunSeconds - 4);
    updateSpeedrunHUD();
    floatPopup("-4s", "#fb7185", window.innerWidth * 0.5, window.innerHeight * 0.35);
    if (speedrunSeconds <= 0) {
      stopSpeedrunTimer();
      setTimeout(() => finishStageCheckpoint(), 900);
    }
  } else if (session.kind === "arcade" && gameMode === "boss" && bossState) {
    bossState.squadHp = Math.max(0, bossState.squadHp - 25);
    updateBossHUD();
    floatPopup("-25 SQUAD HP", "#fb7185", window.innerWidth * 0.5, window.innerHeight * 0.35);
    if (bossState.squadHp <= 0) {
      setTimeout(() => finishStageCheckpoint(), 1100);
    }
  }

  renderFeedbackDrawer(outcome, wrongWord);
  updateStageTopProgress();
  saveState();
  persistCurrentSession();
  updateHUD();
  const list = (I18N[state.lang] && I18N[state.lang].oofMsg) || I18N.vi.oofMsg;
  setSpeech(list[Math.floor(Math.random() * list.length)]);
}

function finishStageCheckpoint() {
  stopSpeedrunTimer();
  if (session && typeof LevelCache !== "undefined") {
    if (session.kind === "lesson") {
      LevelCache.clearSession(session.lessonId, "lesson");
    } else {
      LevelCache.clearSession(session.groupId, gameMode);
    }
  }

  document.getElementById("game-stage")?.classList.add("hidden");
  document.getElementById("stage-complete")?.classList.remove("hidden");

  let recapWords = [];
  let stars = 3;

  if (session.kind === "lesson") {
    recapWords = (session.wordIds || []).map(id => VOCAB_BY_ID.get(id)).filter(Boolean);
    const baseCount = Math.max(1, session.initialExerciseCount || 11);
    const mistakeRatio = (session.mistakes || 0) / baseCount;
    stars = mistakeRatio === 0 ? 3 : mistakeRatio <= 0.28 ? 2 : 1;
    const scorePct = Math.max(10, Math.round(Math.max(0, 1 - mistakeRatio) * 100));

    if (session.lessonId && session.lessonId !== "weak_review") {
      if (!state.lessonProgress) state.lessonProgress = {};
      const prev = state.lessonProgress[session.lessonId];
      state.lessonProgress[session.lessonId] = {
        completed: true,
        stars: Math.max(prev?.stars || 0, stars),
        bestScore: Math.max(prev?.bestScore || 0, scorePct),
        completedAt: Date.now()
      };
      if (session.unitId) {
        const unit = UNITS_BY_ID.get(session.unitId);
        if (unit && unit.lessons.every(l => state.lessonProgress[l.id]?.completed)) {
          const minStars = Math.min(...unit.lessons.map(l => state.lessonProgress[l.id]?.stars || 1));
          state.stageStars[unit.id] = Math.max(state.stageStars[unit.id] || 0, minStars);
        }
      }
    }
  } else {
    recapWords = session.words || [];
    const total = Math.max(1, recapWords.length);
    const effectiveScore = gameMode === "pairs"
      ? Math.max(1, total - (session.mistakes || 0))
      : session.correct;
    const ratio = effectiveScore / total;
    stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
    if (session.groupId && session.groupId !== "MIXED") {
      state.stageStars[session.groupId] = Math.max(state.stageStars[session.groupId] || 0, stars);
    }
  }

  const clearBonusXP = 50;
  session.xpEarned += clearBonusXP;

  const starsEl = document.getElementById("stage-stars-display");
  if (starsEl) starsEl.innerHTML = renderStarTrioSVG(stars, "w-9 h-9");

  const summaryEl = document.getElementById("stage-summary");
  if (summaryEl) {
    summaryEl.textContent = `${t("completedWordsPrefix")} ${recapWords.length} ${t("wordsUnit")} • ${t("earnedPrefix")} +${session.buxEarned} BloxBux & +${session.xpEarned} XP`;
  }

  const recapEl = document.getElementById("stage-words-recap");
  if (recapEl) {
    recapEl.innerHTML = recapWords.map(w =>
      `<span class="recap-word-pill">${w.emoji ? w.emoji + " " : ""}${renderSpeakableWords(w.en, "duo-word-sm")}</span>`
    ).join("");
  }

  Sound.crate();
  animateMascots("67-happy");
  spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.4, 32, ["6", "7"]);
  addXP(clearBonusXP);
  saveState();
  renderStages();
  if (window.CloudSync) window.CloudSync.flush();
}

function nextQuestion() {
  if (!session) return;
  if (session.kind === "lesson") {
    if (session.exerciseIndex + 1 >= session.exercises.length) {
      finishStageCheckpoint();
    } else {
      session.exerciseIndex++;
      session.answered = false;
      persistCurrentSession();
      renderQuestion();
    }
    return;
  }

  if (session.index + 1 >= session.words.length) {
    finishStageCheckpoint();
  } else {
    session.index++;
    session.answered = false;
    persistCurrentSession();
    renderQuestion();
  }
}

function speakCurrentWord(slow = false, btnEl = null) {
  const { ex, word: w } = getActiveExerciseAndWord();
  if (!w) return;
  const textToSpeak = ex && ex.type === "sentence_builder" ? getWordExample(w).en : w.en;
  Sound.speak(textToSpeak, { slow, triggerEl: btnEl, trackQuest: true });
}

/* =========================================================================
   7. ARTICULATED DUAL R6 CHARACTERS (DANCE ON CORRECT, CRY ON WRONG,
      NON-BLOCKING POINTER-EVENTS: NONE, PREFERS-REDUCED-MOTION SAFE)
   ========================================================================= */
function showForcefield(durationMs = 1200) {
  const ff = document.getElementById("r6-forcefield");
  if (!ff) return;
  ff.classList.remove("hidden");
  setTimeout(() => ff.classList.add("hidden"), durationMs);
}

function animateMascots(type) {
  const rig = document.getElementById("r6-hero-rig");
  if (!rig) return;

  if (heroResetTimer) {
    clearTimeout(heroResetTimer);
    heroResetTimer = null;
  }

  const allStates = [
    "state-idle", "state-67-happy", "state-67-cry", "state-67-fail",
    "state-dance", "state-cheer", "state-wave", "state-flip", "state-levelup"
  ];
  rig.classList.remove(...allStates);
  void rig.offsetWidth;

  let duration = 1800;

  if (type === "67-happy" || type === "dance67" || type === "joy") {
    rig.classList.add("state-67-happy");
    setHeroFace("happy");
  } else if (type === "67-cry" || type === "cry") {
    rig.classList.add("state-67-cry");
    setHeroFace("cry");
  } else if (type === "cheer") {
    rig.classList.add("state-cheer");
    setHeroFace("happy");
  } else if (type === "levelup") {
    rig.classList.add("state-levelup");
    setHeroFace("happy");
    showForcefield(1600);
  } else {
    rig.classList.add("state-idle");
    setHeroFace("idle");
    return;
  }

  heroResetTimer = setTimeout(() => {
    rig.classList.remove(...allStates);
    rig.classList.add("state-idle");
    setHeroFace("idle");
  }, duration);
}

function playEmote(emoteName) {
  if (emoteName === "67") {
    Sound.sixSeven();
    Sound.speak("Six! Seven!");
    animateMascots("67-happy");
    triggerCorrect67Burst(0);
    trackQuestProgress("fever_hype", 1);
    const list = (I18N[state.lang] && I18N[state.lang].happy67) || I18N.vi.happy67;
    setSpeech(list[Math.floor(Math.random() * list.length)]);
    return;
  }
  if (emoteName === "cry" || emoteName === "oof") {
    Sound.cry();
    animateMascots("67-cry");
    triggerWrongOofBurst(null);
    const list = (I18N[state.lang] && I18N[state.lang].oofMsg) || I18N.vi.oofMsg;
    setSpeech(list[Math.floor(Math.random() * list.length)]);
    return;
  }
  Sound.emote();
  animateMascots(emoteName);
}

function triggerLevelUpCelebration(newLevel, bonusBux, rank) {
  Sound.levelUp();
  animateMascots("levelup");
  const layer = document.getElementById("answer-fx-layer");
  if (!layer) return;
  const overlay = document.createElement("div");
  overlay.className = "fx-levelup-overlay";
  overlay.innerHTML = `
    <div class="fx-levelup-card">
      <div class="text-4xl mb-2">${rank.icon}</div>
      <div class="font-mono font-bold text-xs uppercase tracking-widest text-emerald-600">${escapeHtmlAttr(t("levelUpTitle"))}</div>
      <div class="font-display font-bold text-2xl sm:text-3xl mt-1">${escapeHtmlAttr(t("levelLabel"))} ${newLevel} • ${escapeHtmlAttr(rank.title)}</div>
      <div class="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-slate-900 text-amber-300 font-mono font-bold text-sm">+${bonusBux} ${escapeHtmlAttr(t("levelUpBonusSuffix"))}</div>
    </div>
  `;
  layer.appendChild(overlay);
  spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.45, 36, ["6", "7"]);
  showToast(`${t("levelUnlockedToast")} ${newLevel} (${rank.title}) • +${bonusBux} BloxBux`);
  setTimeout(() => overlay.remove(), 2200);
}

function buildSingleCenterR6(opts) {
  const { cx, torsoFill, torsoHi, legFill, badgeText, badgeColor, sideClass, mode } = opts;
  const isDance = mode === "dance";
  const faceMarkup = isDance
    ? `
      <polygon points="-8,-6 -6.5,-2.8 -3,-2.3 -5.5,0 -4.9,3.5 -8,1.8 -11.1,3.5 -10.5,0 -13,-2.3 -9.5,-2.8" fill="#0f172a"/>
      <polygon points="8,-6 9.5,-2.8 13,-2.3 10.5,0 11.1,3.5 8,1.8 4.9,3.5 5.5,0 3,-2.3 6.5,-2.8" fill="#0f172a"/>
      <path d="M-9.5 6 Q0 16.5 9.5 6 Z" fill="#0f172a"/>
      <path d="M-5 10.5 Q0 14.5 5 10.5 Z" fill="#fb7185"/>
    `
    : `
      <path d="M-12.5 -1.5 L-6 1 L-12.5 3.5" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M12.5 -1.5 L6 1 L12.5 3.5" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect class="duo-tear-stream" x="-12.5" y="2.5" width="5.5" height="40" rx="2.7" fill="#38bdf8" opacity="0.95"/>
      <rect class="duo-tear-stream" x="7" y="2.5" width="5.5" height="40" rx="2.7" fill="#38bdf8" opacity="0.95"/>
      <path class="duo-sob-mouth" d="M-8 13 Q0 4.5 8 13 Q0 16 -8 13 Z" fill="#0f172a"/>
    `;

  const extraFX = isDance
    ? `
      <g class="duo-float-num">
        <rect x="-58" y="-66" width="28" height="28" rx="8" fill="${sideClass === "duo-char-left" ? "#16a34a" : "#7c3aed"}" stroke="#0f172a" stroke-width="2.8"/>
        <text x="-44" y="-45.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="20" fill="#fef08a">${sideClass === "duo-char-left" ? "6" : "7"}</text>
      </g>
    `
    : "";

  return `
    <g transform="translate(${cx}, 148)">
      <ellipse class="duo-ground-shadow" cx="0" cy="10" rx="34" ry="6" fill="rgba(15,23,42,0.28)"/>
      ${!isDance ? `<ellipse class="duo-tear-puddle" cx="0" cy="12" rx="42" ry="6.5" fill="#38bdf8" opacity="0.8"/>` : ""}
      <g class="duo-rig ${sideClass} ${isDance ? "duo-is-dancing" : "duo-is-crying"}">
        <g class="duo-leg-l">
          <rect x="-22" y="-26" width="20" height="30" rx="4" fill="${legFill}" stroke="#0f172a" stroke-width="3"/>
          <rect x="-22" y="-3" width="20" height="7" rx="2" fill="#0f172a"/>
        </g>
        <g class="duo-leg-r">
          <rect x="2" y="-26" width="20" height="30" rx="4" fill="${legFill}" stroke="#0f172a" stroke-width="3"/>
          <rect x="2" y="-3" width="20" height="7" rx="2" fill="#0f172a"/>
        </g>
        <g class="duo-torso">
          <rect x="-24" y="-74" width="48" height="48" rx="6" fill="${torsoFill}" stroke="#0f172a" stroke-width="3.2"/>
          <rect x="-21" y="-71" width="42" height="5" rx="2.5" fill="${torsoHi}" opacity="0.55"/>
          <rect x="-18" y="-63" width="36" height="27" rx="5" fill="#0f172a"/>
          <text x="0" y="-42.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="21" fill="${badgeColor}">${badgeText}</text>
        </g>
        <g class="duo-arm-l">
          <rect x="-45" y="-72" width="19" height="42" rx="5" fill="#fde047" stroke="#0f172a" stroke-width="3"/>
        </g>
        <g class="duo-arm-r">
          <rect x="26" y="-72" width="19" height="42" rx="5" fill="#fde047" stroke="#0f172a" stroke-width="3"/>
        </g>
        <g class="duo-head" transform="translate(0, -92)">
          <rect x="-20" y="-17" width="40" height="34" rx="8" fill="#fde047" stroke="#0f172a" stroke-width="3.2"/>
          ${faceMarkup}
        </g>
        ${extraFX}
      </g>
    </g>
  `;
}

function showCenterDuoOverlay(mode = "dance", streak = 0) {
  const layer = document.getElementById("answer-fx-layer");
  if (!layer) return;

  const prev = document.getElementById("duo-center-overlay");
  if (prev) prev.remove();
  if (centerDuoTimer) { clearTimeout(centerDuoTimer); centerDuoTimer = null; }

  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const isDance = mode === "dance";
  const titleText = isDance ? t("duoDanceTitle") : t("duoCryTitle");
  const comboHtml = isDance && streak >= 2
    ? `<span class="ml-2 px-2 py-0.5 rounded-lg bg-slate-900 text-amber-300 font-mono text-xs font-bold">x${streak} ${escapeHtmlAttr(t("comboSuffix"))}</span>`
    : "";

  const charLeft = buildSingleCenterR6({
    cx: 105, torsoFill: "#16a34a", torsoHi: "#4ade80", legFill: "#1d4ed8",
    badgeText: "6", badgeColor: "#fde047", sideClass: "duo-char-left", mode
  });
  const charRight = buildSingleCenterR6({
    cx: 235, torsoFill: "#7c3aed", torsoHi: "#c084fc", legFill: "#e11d48",
    badgeText: "7", badgeColor: "#7dd3fc", sideClass: "duo-char-right", mode
  });

  const wrap = document.createElement("div");
  wrap.id = "duo-center-overlay";
  wrap.style.pointerEvents = "none";
  wrap.className = `duo-center-stage ${isDance ? "duo-mode-dance" : "duo-mode-cry"}`;
  wrap.innerHTML = `
    <div class="duo-center-card ${isDance ? "duo-card-dance" : "duo-card-cry"}" style="pointer-events:none;">
      <div class="duo-center-badge">${titleText}${comboHtml}</div>
      <svg viewBox="0 0 340 190" class="w-56 sm:w-72 h-auto overflow-visible mx-auto">
        <rect x="24" y="150" width="292" height="14" rx="6" fill="#64748b" stroke="#0f172a" stroke-width="3"/>
        ${charLeft}
        ${charRight}
      </svg>
    </div>
  `;
  layer.appendChild(wrap);

  const ttl = reducedMotion ? 900 : (isDance ? 1550 : 1650);
  centerDuoTimer = setTimeout(() => {
    wrap.remove();
    centerDuoTimer = null;
  }, ttl);
}

function triggerCorrect67Burst(streak = 1) {
  showCenterDuoOverlay("dance", streak);
  spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.5, 18, ["6", "7"]);
}

function triggerWrongOofBurst() {
  showCenterDuoOverlay("cry", 0);
}

function setFever(on) {
  isFever = on;
  document.body?.classList.toggle("fever-mode", on);
  document.getElementById("fever-banner")?.classList.toggle("hidden", !on);
}
