/* =========================================================================
   3. VERIFIED A1–B1 VOCABULARY DATABASE, CURRICULUM INDEXES & V4 MIGRATION
   Sources & licenses documented in data/SOURCES.md.
   ========================================================================= */

const SRS_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30];
const DAY_MS = 24 * 60 * 60 * 1000;

// Exact concept synonyms from legacy v1-v5 RAW_WORLDS headwords
const LEGACY_HEADWORD_ALIASES = {
  grandma: "grandmother",
  grandpa: "grandfather"
};

let VOCAB_ALL = [];
let VOCAB_BY_ID = new Map();
let VOCAB_BY_EN = new Map();
let UNITS = [];
let UNITS_BY_ID = new Map();
let LESSONS_BY_ID = new Map();
let LEGACY_WORLD_TO_UNITS = new Map();
let WORLDS = [];
let CORE_WORDS = [];
let CUSTOM_GROUPS = [];

function getUnitTitle(unit, lang = (typeof state === "object" && state.lang === "tr" ? "tr" : "vi")) {
  if (!unit) return "";
  if (lang === "tr") return unit.titleTr || unit.name || unit.id;
  return unit.titleVi || unit.name || unit.id;
}

function getLessonTitle(lesson, lang = (typeof state === "object" && state.lang === "tr" ? "tr" : "vi")) {
  if (!lesson) return "";
  if (lang === "tr") return lesson.titleTr || lesson.titleVi || lesson.id;
  return lesson.titleVi || lesson.titleTr || lesson.id;
}

function buildVocabularyDatabase() {
  const a1 = Array.isArray(window.VOCAB_A1) ? window.VOCAB_A1 : [];
  const a2 = Array.isArray(window.VOCAB_A2) ? window.VOCAB_A2 : [];
  const b1 = Array.isArray(window.VOCAB_B1) ? window.VOCAB_B1 : [];
  const rawUnits = Array.isArray(window.CURRICULUM_UNITS) ? window.CURRICULUM_UNITS : [];

  UNITS = rawUnits.map((u, idx) => ({
    ...u,
    order: u.order || idx + 1,
    lessons: Array.isArray(u.lessons) ? u.lessons : []
  }));
  UNITS_BY_ID = new Map(UNITS.map(u => [u.id, u]));
  LESSONS_BY_ID = new Map();
  LEGACY_WORLD_TO_UNITS = new Map();

  for (const u of UNITS) {
    for (const lw of (u.legacyWorlds || [])) {
      if (!LEGACY_WORLD_TO_UNITS.has(lw)) LEGACY_WORLD_TO_UNITS.set(lw, []);
      LEGACY_WORLD_TO_UNITS.get(lw).push(u.id);
    }
    for (const les of u.lessons) {
      LESSONS_BY_ID.set(les.id, { ...les, unitId: u.id, cefr: u.cefr });
    }
  }

  VOCAB_BY_ID = new Map();
  VOCAB_BY_EN = new Map();
  VOCAB_ALL = [...a1, ...a2, ...b1].map(raw => {
    const unit = UNITS_BY_ID.get(raw.unitId);
    const entry = {
      ...raw,
      emoji: raw.emoji || "",
      groupId: raw.unitId,
      get groupName() {
        return getUnitTitle(unit);
      }
    };
    VOCAB_BY_ID.set(entry.id, entry);
    const key = entry.en.trim().toLowerCase();
    if (!VOCAB_BY_EN.has(key)) VOCAB_BY_EN.set(key, []);
    VOCAB_BY_EN.get(key).push(entry);
    return entry;
  });

  CORE_WORDS = VOCAB_ALL;

  WORLDS = UNITS.map(u => {
    const items = VOCAB_ALL.filter(w => w.unitId === u.id);
    return {
      id: u.id,
      get name() {
        return getUnitTitle(u);
      },
      titleVi: u.titleVi,
      titleTr: u.titleTr,
      icon: u.icon || "book",
      color: u.color || "#2563eb",
      cefrTier: u.cefr,
      order: u.order,
      lessons: u.lessons,
      legacyWorlds: u.legacyWorlds || [],
      items
    };
  });

  // Ensure loaded state & LevelCache are migrated once the verified lexicon is available
  if (typeof state === "object" && state) {
    const migrated = migrateSavedStateToV4(state);
    Object.assign(state, migrated);
  }
  if (typeof LevelCache !== "undefined" && typeof localStorage !== "undefined") {
    try {
      const raw = localStorage.getItem(LEVEL_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const clean = sanitizeLevelCacheToV4(parsed);
        localStorage.setItem(LEVEL_CACHE_KEY, JSON.stringify(clean));
      }
    } catch (e) {}
  }
}

function resolveVerifiedWord(wordOrKey) {
  if (!wordOrKey) return null;
  if (typeof wordOrKey === "object") {
    if (wordOrKey.id && VOCAB_BY_ID.has(wordOrKey.id)) return VOCAB_BY_ID.get(wordOrKey.id);
    if (wordOrKey.en) return resolveVerifiedWord(wordOrKey.en);
    return null;
  }
  const str = String(wordOrKey).trim();
  if (!str) return null;
  if (VOCAB_BY_ID.has(str)) return VOCAB_BY_ID.get(str);
  const lower = str.toLowerCase();
  const aliased = LEGACY_HEADWORD_ALIASES[lower] || lower;
  const list = VOCAB_BY_EN.get(aliased);
  if (!list || !list.length) return null;
  // Prefer lower CEFR tier first so basic legacy progress maps to the introductory entry
  const tierRank = { A1: 1, A2: 2, B1: 3 };
  return list.slice().sort((a, b) => (tierRank[a.cefr] || 9) - (tierRank[b.cefr] || 9))[0];
}

function migrateSavedStateToV4(rawState, nowMs = Date.now()) {
  const src = rawState && typeof rawState === "object" ? rawState : {};
  const wordProgress = {};

  // 1. Preserve existing v4 wordProgress entries pointing to real word IDs
  if (src.wordProgress && typeof src.wordProgress === "object") {
    for (const [wid, rec] of Object.entries(src.wordProgress)) {
      if (VOCAB_BY_ID.size > 0 && !VOCAB_BY_ID.has(wid)) continue;
      if (!rec || typeof rec !== "object") continue;
      const score = Math.max(0, Math.min(5, Math.round(Number(rec.masteryScore) || 0)));
      wordProgress[wid] = {
        masteryScore: score,
        mistakes: Math.max(0, Math.round(Number(rec.mistakes) || 0)),
        nextReviewAt: typeof rec.nextReviewAt === "number"
          ? rec.nextReviewAt
          : nowMs + SRS_INTERVAL_DAYS[score] * DAY_MS,
        weak: Boolean(rec.weak),
        lastSeenAt: Number(rec.lastSeenAt) || nowMs
      };
    }
  }

  // 2. Migrate legacy state.mastered ({ [en]: count }) to stable word IDs, dropping deleted procedural entries
  const cleanMastered = {};
  if (src.mastered && typeof src.mastered === "object") {
    for (const [legacyEn, rawCount] of Object.entries(src.mastered)) {
      const count = Math.round(Number(rawCount) || 0);
      if (count <= 0) continue;
      if (VOCAB_BY_ID.size === 0) {
        // Lexicon not built yet — keep raw mastered temporarily until buildVocabularyDatabase() runs
        cleanMastered[legacyEn] = count;
        continue;
      }
      const entry = resolveVerifiedWord(legacyEn);
      if (!entry) {
        // Deleted procedural fake word (e.g., "magic sofa", "see a dog") -> drop cleanly
        continue;
      }
      const score = Math.max(1, Math.min(5, count));
      const prev = wordProgress[entry.id];
      if (!prev || score > prev.masteryScore) {
        wordProgress[entry.id] = {
          masteryScore: score,
          mistakes: prev ? prev.mistakes : 0,
          nextReviewAt: prev ? prev.nextReviewAt : nowMs + SRS_INTERVAL_DAYS[score] * DAY_MS,
          weak: prev ? prev.weak : false,
          lastSeenAt: prev ? prev.lastSeenAt : nowMs
        };
      }
      cleanMastered[entry.en] = Math.max(cleanMastered[entry.en] || 0, count);
    }
  }

  // Backfill cleanMastered from wordProgress so any legacy reader stays consistent
  if (VOCAB_BY_ID.size > 0) {
    for (const [wid, rec] of Object.entries(wordProgress)) {
      const entry = VOCAB_BY_ID.get(wid);
      if (entry && rec.masteryScore > 0) {
        cleanMastered[entry.en] = Math.max(cleanMastered[entry.en] || 0, rec.masteryScore);
      }
    }
  }

  // 3. Preserve lessonProgress & stageStars (and project legacy world stars onto mapped units)
  const stageStars = {};
  if (src.stageStars && typeof src.stageStars === "object") {
    for (const [gid, val] of Object.entries(src.stageStars)) {
      const stars = Math.max(0, Math.min(3, Math.round(Number(val) || 0)));
      if (stars <= 0) continue;
      stageStars[gid] = Math.max(stageStars[gid] || 0, stars);
      if (LEGACY_WORLD_TO_UNITS.has(gid)) {
        for (const uid of LEGACY_WORLD_TO_UNITS.get(gid)) {
          stageStars[uid] = Math.max(stageStars[uid] || 0, stars);
        }
      }
    }
  }

  const lessonProgress = {};
  if (src.lessonProgress && typeof src.lessonProgress === "object") {
    for (const [lid, rec] of Object.entries(src.lessonProgress)) {
      if (LESSONS_BY_ID.size > 0 && !LESSONS_BY_ID.has(lid) && lid !== "weak_review") continue;
      if (!rec || typeof rec !== "object") continue;
      lessonProgress[lid] = {
        completed: Boolean(rec.completed),
        stars: Math.max(0, Math.min(3, Math.round(Number(rec.stars) || 0))),
        bestScore: Math.max(0, Math.round(Number(rec.bestScore) || 0)),
        completedAt: Number(rec.completedAt) || nowMs
      };
    }
  }

  const ownedHats = Array.isArray(src.ownedHats) && src.ownedHats.length
    ? Array.from(new Set(["none", ...src.ownedHats]))
    : ["none"];
  const ownedPets = Array.isArray(src.ownedPets) && src.ownedPets.length
    ? Array.from(new Set(["none", ...src.ownedPets]))
    : ["none"];

  const xp = Math.max(0, Math.round(Number(src.xp) || 0));
  const bux = typeof src.bux === "number" && Number.isFinite(src.bux) ? Math.max(0, Math.round(src.bux)) : 150;
  const dailySrc = src.daily && typeof src.daily === "object" ? src.daily : {};

  const out = {
    ...src,
    schemaVersion: 4,
    lang: src.lang === "tr" ? "tr" : "vi",
    bux,
    xp,
    level: typeof getLevelInfo === "function" ? getLevelInfo(xp).level : (Number(src.level) || 1),
    muted: Boolean(src.muted),
    ownedHats,
    equippedHat: ownedHats.includes(src.equippedHat) ? src.equippedHat : "none",
    ownedPets,
    equippedPet: ownedPets.includes(src.equippedPet) ? src.equippedPet : "none",
    wordProgress,
    lessonProgress,
    mastered: cleanMastered,
    stageStars,
    feverCount: Math.max(0, Math.round(Number(src.feverCount) || 0)),
    audioCount: Math.max(0, Math.round(Number(src.audioCount) || 0)),
    questTreeClaimed: src.questTreeClaimed && typeof src.questTreeClaimed === "object" ? { ...src.questTreeClaimed } : {},
    daily: {
      date: typeof dailySrc.date === "string" ? dailySrc.date : "",
      streak: Math.max(1, Math.round(Number(dailySrc.streak) || 1)),
      grandClaimed: Boolean(dailySrc.grandClaimed),
      quests: Array.isArray(dailySrc.quests) ? dailySrc.quests.map(q => ({ ...q })) : []
    }
  };
  return out;
}

function sanitizeLevelCacheToV4(rawCache) {
  const base = rawCache && typeof rawCache === "object" ? { ...rawCache } : {};
  delete base.poolMode;
  const cleanSessions = {};
  const rawSessions = base.sessions && typeof base.sessions === "object" ? base.sessions : {};

  for (const [key, sess] of Object.entries(rawSessions)) {
    if (!sess || typeof sess !== "object") continue;

    // Preserve Phase 4 exercise-queue lesson sessions intact if their wordIds are valid
    if (Array.isArray(sess.exercises) && sess.exercises.length > 0) {
      const validLesson = !sess.lessonId || sess.lessonId === "weak_review" || LESSONS_BY_ID.size === 0 || LESSONS_BY_ID.has(sess.lessonId);
      if (validLesson && typeof sess.exerciseIndex === "number" && sess.exerciseIndex < sess.exercises.length) {
        const sCopy = { ...sess };
        delete sCopy.poolMode;
        cleanSessions[key] = sCopy;
      }
      continue;
    }

    if (!Array.isArray(sess.words) || !sess.words.length) continue;
    const originalIndex = Math.max(0, Math.round(Number(sess.index) || 0));
    let adjustedIndex = originalIndex;
    const mappedWords = [];

    sess.words.forEach((w, idx) => {
      if (VOCAB_BY_ID.size === 0) {
        mappedWords.push(w);
        return;
      }
      const verified = resolveVerifiedWord(w);
      if (verified) {
        mappedWords.push(verified);
      } else if (w && typeof w.groupId === "string" && w.groupId.startsWith("custom_")) {
        mappedWords.push(w);
      } else {
        // Dropped fake procedural word
        if (idx < originalIndex) adjustedIndex = Math.max(0, adjustedIndex - 1);
      }
    });

    if (mappedWords.length >= 2 && adjustedIndex < mappedWords.length) {
      let groupId = sess.groupId;
      if (VOCAB_BY_ID.size > 0 && groupId && groupId !== "MIXED" && !UNITS_BY_ID.has(groupId) && !String(groupId).startsWith("custom_")) {
        const mappedUnits = LEGACY_WORLD_TO_UNITS.get(groupId);
        if (mappedUnits && mappedUnits.length) groupId = mappedUnits[0];
      }
      const sCopy = {
        ...sess,
        groupId,
        words: mappedWords,
        index: adjustedIndex
      };
      delete sCopy.poolMode;
      cleanSessions[key] = sCopy;
    }
  }

  base.sessions = cleanSessions;
  if (base.lastSessionKey && !cleanSessions[base.lastSessionKey]) {
    const remainingKeys = Object.keys(cleanSessions);
    base.lastSessionKey = remainingKeys.length ? remainingKeys[0] : null;
  }
  return base;
}

function recordWordResult(wordOrId, isCorrect, opts = {}) {
  const nowMs = typeof opts.nowMs === "number" ? opts.nowMs : Date.now();
  const forceWeak = Boolean(opts.forceWeak);
  const entry = resolveVerifiedWord(wordOrId);
  if (!entry || typeof state !== "object" || !state) return null;

  if (!state.wordProgress) state.wordProgress = {};
  if (!state.mastered) state.mastered = {};

  const prev = state.wordProgress[entry.id] || {
    masteryScore: 0,
    mistakes: 0,
    nextReviewAt: nowMs,
    weak: false,
    lastSeenAt: 0
  };

  let nextScore = prev.masteryScore;
  let nextMistakes = prev.mistakes;
  let nextReviewAt = prev.nextReviewAt;
  let weak = prev.weak;

  if (isCorrect) {
    nextScore = Math.min(5, prev.masteryScore + 1);
    const days = SRS_INTERVAL_DAYS[nextScore] || 1;
    nextReviewAt = nowMs + days * DAY_MS;
    if (!forceWeak) weak = false;
  } else {
    nextScore = Math.max(0, prev.masteryScore - 2);
    nextMistakes = prev.mistakes + 1;
    nextReviewAt = nowMs; // Due immediately
    if (forceWeak || prev.weak) weak = true;
  }
  if (forceWeak) weak = true;

  const updated = {
    masteryScore: nextScore,
    mistakes: nextMistakes,
    nextReviewAt,
    weak,
    lastSeenAt: nowMs
  };
  state.wordProgress[entry.id] = updated;
  if (nextScore > 0) {
    state.mastered[entry.en] = nextScore;
  } else {
    delete state.mastered[entry.en];
  }
  return updated;
}

function getWordMastery(wordOrId) {
  const entry = resolveVerifiedWord(wordOrId);
  if (!entry || typeof state !== "object" || !state || !state.wordProgress) {
    return { masteryScore: 0, mistakes: 0, nextReviewAt: 0, weak: false, lastSeenAt: 0 };
  }
  return state.wordProgress[entry.id] || { masteryScore: 0, mistakes: 0, nextReviewAt: 0, weak: false, lastSeenAt: 0 };
}

function isWordLearned(wordOrId) {
  if (wordOrId && typeof wordOrId === "object" && String(wordOrId.groupId || "").startsWith("custom_")) {
    return Boolean(state?.mastered?.[wordOrId.en] > 0);
  }
  return getWordMastery(wordOrId).masteryScore > 0;
}

function getLearnedWordCount() {
  if (typeof state !== "object" || !state) return 0;
  if (state.wordProgress && Object.keys(state.wordProgress).length > 0) {
    return Object.values(state.wordProgress).filter(r => r && r.masteryScore > 0).length;
  }
  return Object.values(state.mastered || {}).filter(v => Number(v) > 0).length;
}

function getDueAndWeakWords(nowMs = Date.now()) {
  if (typeof state !== "object" || !state || !state.wordProgress) return [];
  const results = [];
  for (const [wid, rec] of Object.entries(state.wordProgress)) {
    if (!rec) continue;
    const entry = VOCAB_BY_ID.get(wid);
    if (!entry) continue;
    const isDue = typeof rec.nextReviewAt === "number" && rec.nextReviewAt <= nowMs;
    const isWeak = Boolean(rec.weak) || (rec.mistakes > 0 && rec.masteryScore <= 2);
    if (isDue || isWeak) {
      results.push({ entry, rec });
    }
  }
  // Prioritize flagged weak words, lowest masteryScore, highest mistakes, earliest nextReviewAt
  results.sort((a, b) => {
    if (Boolean(a.rec.weak) !== Boolean(b.rec.weak)) return a.rec.weak ? -1 : 1;
    if (a.rec.masteryScore !== b.rec.masteryScore) return a.rec.masteryScore - b.rec.masteryScore;
    if (b.rec.mistakes !== a.rec.mistakes) return b.rec.mistakes - a.rec.mistakes;
    return (a.rec.nextReviewAt || 0) - (b.rec.nextReviewAt || 0);
  });
  return results.map(x => x.entry);
}

function getActivePool(cefrOverride = null) {
  const cFilter = cefrOverride || document.getElementById("cefr-filter")?.value || "ALL";
  const customFlat = CUSTOM_GROUPS.flatMap(g => g.items);
  let list = [...VOCAB_ALL, ...customFlat];
  if (cFilter && cFilter !== "ALL") list = list.filter(w => w.cefr === cFilter);
  return list;
}

function formatMeaning(w) {
  if (!w) return "";
  return state.lang === "tr" ? w.tr : w.vi;
}

function getWordExample(w) {
  if (w && w.example && typeof w.example === "object" && w.example.en) {
    return w.example;
  }
  return {
    en: String(w?.en || ""),
    vi: String(w?.vi || w?.en || ""),
    tr: String(w?.tr || w?.en || "")
  };
}

function formatSentenceMeaning(sent) {
  if (!sent) return "";
  return state.lang === "tr" ? sent.tr : sent.vi;
}

/* =========================================================================
   STRICT POS + CEFR NON-SYNONYM DISTRACTOR ENGINE & ANSWER VALIDATORS
   ========================================================================= */
function splitTranslationGlosses(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .split(/[,;/]+/)
    .map(s => s.trim())
    .filter(Boolean);
}

function areWordsSynonyms(a, b) {
  if (!a || !b) return false;
  if (a.id && b.id && a.id === b.id) return true;
  if (String(a.en || "").trim().toLowerCase() === String(b.en || "").trim().toLowerCase()) return true;
  if (a.synGroup && b.synGroup && a.synGroup === b.synGroup) return true;

  const aVi = splitTranslationGlosses(a.vi);
  const bVi = new Set(splitTranslationGlosses(b.vi));
  if (aVi.some(g => bVi.has(g))) return true;

  const aTr = splitTranslationGlosses(a.tr);
  const bTr = new Set(splitTranslationGlosses(b.tr));
  if (aTr.some(g => bTr.has(g))) return true;

  return false;
}

function pickStrictDistractors(targetWord, pool = VOCAB_ALL, count = 3) {
  const source = Array.isArray(pool) && pool.length >= 4 ? pool : VOCAB_ALL;
  const targetPos = targetWord?.pos || "noun";
  const targetCefr = targetWord?.cefr || "A1";

  const picked = [];
  const canAdd = cand => {
    if (!cand || !cand.en) return false;
    if (areWordsSynonyms(targetWord, cand)) return false;
    for (const existing of picked) {
      if (areWordsSynonyms(existing, cand)) return false;
    }
    return true;
  };

  // Primary strict pass: SAME part of speech AND SAME CEFR level, never a synonym
  const strictMatches = source
    .filter(c => c.pos === targetPos && c.cefr === targetCefr && canAdd(c))
    .toSorted(() => Math.random() - 0.5);

  for (const cand of strictMatches) {
    if (picked.length >= count) break;
    if (canAdd(cand)) picked.push(cand);
  }

  // Fallback only for small custom-imported user decks lacking pos metadata
  if (picked.length < count && VOCAB_ALL.length > 0) {
    const globalStrict = VOCAB_ALL
      .filter(c => c.pos === targetPos && c.cefr === targetCefr && canAdd(c))
      .toSorted(() => Math.random() - 0.5);
    for (const cand of globalStrict) {
      if (picked.length >= count) break;
      if (canAdd(cand)) picked.push(cand);
    }
  }
  if (picked.length < count) {
    const samePosAnyCefr = VOCAB_ALL
      .filter(c => c.pos === targetPos && canAdd(c))
      .toSorted(() => Math.random() - 0.5);
    for (const cand of samePosAnyCefr) {
      if (picked.length >= count) break;
      if (canAdd(cand)) picked.push(cand);
    }
  }
  return picked;
}

function normalizeSentenceToken(tok) {
  return String(tok || "")
    .replace(/[’‘`]/g, "'")
    .replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, "")
    .toLowerCase();
}

function tokenizeSentenceDisplay(sentenceEn) {
  return String(sentenceEn || "")
    .trim()
    .replace(/[.?!]+$/, "")
    .split(/\s+/)
    .map(t => t.replace(/^[,;:"]+/, "").replace(/[,;:"]+$/, ""))
    .filter(Boolean);
}

const MOVABLE_SINGLE_ADVERBS = new Set([
  "today", "tomorrow", "yesterday", "tonight", "now", "daily", "weekly",
  "monthly", "yearly", "indoors", "outdoors", "outside", "inside", "here",
  "there", "abroad", "downtown", "upstairs", "downstairs", "early",
  "everywhere", "immediately", "first", "together"
]);

const MOVABLE_EDGE_PHRASES = [
  ["on", "average"],
  ["in", "general"],
  ["in", "fact"],
  ["for", "instance"],
  ["at", "dawn"],
  ["at", "dusk"],
  ["at", "noon"],
  ["at", "night"],
  ["at", "midnight"],
  ["after", "dark"],
  ["after", "overtime"],
  ["before", "sunrise"],
  ["before", "leaving"],
  ["before", "baking"],
  ["every", "morning"],
  ["every", "evening"],
  ["every", "day"],
  ["every", "spring"],
  ["every", "summer"],
  ["every", "autumn"],
  ["every", "winter"],
  ["every", "time"],
  ["on", "monday"],
  ["on", "tuesday"],
  ["on", "friday"],
  ["on", "saturday"],
  ["on", "sunday"],
  ["in", "winter"],
  ["in", "summer"],
  ["in", "spring"],
  ["in", "autumn"]
];

function getAcceptedSentenceOrders(sentenceEn, altExamples = []) {
  const accepted = new Set();
  const seeds = [sentenceEn, ...(Array.isArray(altExamples) ? altExamples : [])].filter(Boolean);

  const addTokens = (toks) => {
    const norm = toks.map(normalizeSentenceToken).filter(Boolean);
    if (norm.length) accepted.add(norm.join(" "));
    return norm;
  };

  const baseLists = [];
  for (const s of seeds) {
    const norm = addTokens(tokenizeSentenceDisplay(s));
    if (norm.length) baseLists.push(norm);
  }

  // Generate grammatically valid permutations from each seed sentence
  const queue = [...baseLists];
  const visited = new Set(accepted);

  const enqueue = (arr) => {
    const key = arr.join(" ");
    if (!visited.has(key) && visited.size < 64) {
      visited.add(key);
      accepted.add(key);
      queue.push(arr);
    }
  };

  while (queue.length > 0) {
    const cur = queue.shift();
    const len = cur.length;
    if (len < 3) continue;

    // 1. Coordinated noun/adjective pairs: "X and Y" <-> "Y and X", "X or Y" <-> "Y or X"
    for (let i = 1; i < len - 1; i++) {
      if (cur[i] === "and" || cur[i] === "or") {
        const swapped = [...cur];
        [swapped[i - 1], swapped[i + 1]] = [swapped[i + 1], swapped[i - 1]];
        enqueue(swapped);
      }
    }

    // 2. Trailing movable single-word time/place adverb -> fronted
    if (MOVABLE_SINGLE_ADVERBS.has(cur[len - 1])) {
      enqueue([cur[len - 1], ...cur.slice(0, len - 1)]);
    }
    // Leading movable single-word time/place adverb -> end
    if (MOVABLE_SINGLE_ADVERBS.has(cur[0])) {
      enqueue([...cur.slice(1), cur[0]]);
    }

    // 3. Movable 2-word edge adverbial / time prepositional phrases (front <-> end)
    for (const [p0, p1] of MOVABLE_EDGE_PHRASES) {
      if (len >= 4 && cur[len - 2] === p0 && cur[len - 1] === p1) {
        enqueue([p0, p1, ...cur.slice(0, len - 2)]);
      }
      if (len >= 4 && cur[0] === p0 && cur[1] === p1) {
        enqueue([...cur.slice(2), p0, p1]);
      }
    }
  }

  return accepted;
}

function isValidSentenceOrder(attemptTokensOrString, wordEntry) {
  const sent = getWordExample(wordEntry);
  const rawTokens = Array.isArray(attemptTokensOrString)
    ? attemptTokensOrString
    : String(attemptTokensOrString || "").trim().split(/\s+/);
  const attemptNorm = rawTokens.map(normalizeSentenceToken).filter(Boolean).join(" ");
  if (!attemptNorm) return false;
  const accepted = getAcceptedSentenceOrders(sent.en, wordEntry?.altExamples);
  return accepted.has(attemptNorm);
}

function normalizeTypingAnswer(str) {
  return String(str ?? "")
    .replace(/[’‘`]/g, "'")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function isValidTypingAnswer(rawInput, wordEntry) {
  if (!wordEntry || !wordEntry.en) return false;
  const attempt = normalizeTypingAnswer(rawInput);
  const target = normalizeTypingAnswer(wordEntry.en);
  if (!attempt || !target) return false;
  if (attempt === target) return true;
  // Also accept hyphen-vs-space equivalence on hyphenated words
  if (attempt.replace(/-/g, " ") === target.replace(/-/g, " ")) return true;
  return false;
}
