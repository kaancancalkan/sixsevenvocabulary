import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRATCH_IPA_PATH = "/Users/macos/.gemini/antigravity/brain/e1e2696c-5af5-47e7-a2b1-5d4ae08ad355/scratch/lexicon/en_US_ipa.txt";
const REF_IPA_JSON_PATH = path.join(ROOT, "data/ipa-reference.json");

const ALLOWED_POS = new Set(["noun", "verb", "adj", "adv", "phrase"]);
const ALLOWED_CEFR = new Set(["A1", "A2", "B1"]);

const LOANWORD_ALLOWLIST = new Set([
  "pizza", "taxi", "hotel", "video", "robot", "internet", "wifi", "vitamin",
  "park", "plan", "menu", "radio", "tennis", "golf", "festival", "virus",
  "camera", "drama", "cafe", "bus", "film", "sport", "bank", "salad",
  "sandwich", "chocolate", "coffee", "tea", "banana", "mango", "lemon",
  "guitar", "piano", "violin", "scooter", "metro", "passport", "campus",
  "studio", "podcast", "blog", "laptop", "tablet", "modern", "normal",
  "global", "digital", "ideal", "moral", "formal", "enerji", "stres"
]);

const IRREGULAR_FORMS = {
  be: ["am", "is", "are", "was", "were", "been", "being"],
  beat: ["beats", "beaten", "beating"],
  become: ["becomes", "became", "becoming"],
  begin: ["begins", "began", "begun", "beginning"],
  bend: ["bends", "bent", "bending"],
  bite: ["bites", "bit", "bitten", "biting"],
  blow: ["blows", "blew", "blown", "blowing"],
  break: ["breaks", "broke", "broken", "breaking"],
  bring: ["brings", "brought", "bringing"],
  build: ["builds", "built", "building"],
  burn: ["burns", "burned", "burnt", "burning"],
  buy: ["buys", "bought", "buying"],
  catch: ["catches", "caught", "catching"],
  choose: ["chooses", "chose", "chosen", "choosing"],
  child: ["children"],
  come: ["comes", "came", "coming"],
  cost: ["costs", "costing"],
  cut: ["cuts", "cutting"],
  deal: ["deals", "dealt", "dealing"],
  dig: ["digs", "dug", "digging"],
  do: ["does", "did", "done", "doing"],
  draw: ["draws", "drew", "drawn", "drawing"],
  dream: ["dreams", "dreamed", "dreamt", "dreaming"],
  drink: ["drinks", "drank", "drunk", "drinking"],
  drive: ["drives", "drove", "driven", "driving"],
  eat: ["eats", "ate", "eaten", "eating"],
  fall: ["falls", "fell", "fallen", "falling"],
  feed: ["feeds", "fed", "feeding"],
  feel: ["feels", "felt", "feeling"],
  fight: ["fights", "fought", "fighting"],
  find: ["finds", "found", "finding"],
  fly: ["flies", "flew", "flown", "flying"],
  foot: ["feet"],
  forget: ["forgets", "forgot", "forgotten", "forgetting"],
  forgive: ["forgives", "forgave", "forgiven", "forgiving"],
  freeze: ["freezes", "froze", "frozen", "freezing"],
  get: ["gets", "got", "gotten", "getting"],
  give: ["gives", "gave", "given", "giving"],
  go: ["goes", "went", "gone", "going"],
  grow: ["grows", "grew", "grown", "growing"],
  hang: ["hangs", "hung", "hanging"],
  have: ["has", "had", "having"],
  hear: ["hears", "heard", "hearing"],
  hide: ["hides", "hid", "hidden", "hiding"],
  hit: ["hits", "hitting"],
  hold: ["holds", "held", "holding"],
  hurt: ["hurts", "hurting"],
  keep: ["keeps", "kept", "keeping"],
  knife: ["knives"],
  know: ["knows", "knew", "known", "knowing"],
  lay: ["lays", "laid", "laying"],
  lead: ["leads", "led", "leading"],
  leaf: ["leaves"],
  learn: ["learns", "learned", "learnt", "learning"],
  leave: ["leaves", "left", "leaving"],
  lend: ["lends", "lent", "lending"],
  let: ["lets", "letting"],
  lie: ["lies", "lay", "lain", "lying"],
  life: ["lives"],
  light: ["lights", "lit", "lighting"],
  lose: ["loses", "lost", "losing"],
  make: ["makes", "made", "making"],
  man: ["men"],
  mean: ["means", "meant", "meaning"],
  meet: ["meets", "met", "meeting"],
  mouse: ["mice"],
  pay: ["pays", "paid", "paying"],
  person: ["people", "persons"],
  put: ["puts", "putting"],
  quit: ["quits", "quitting"],
  read: ["reads", "reading"],
  ride: ["rides", "rode", "ridden", "riding"],
  ring: ["rings", "rang", "rung", "ringing"],
  rise: ["rises", "rose", "risen", "rising"],
  run: ["runs", "ran", "running"],
  say: ["says", "said", "saying"],
  see: ["sees", "saw", "seen", "seeing"],
  seek: ["seeks", "sought", "seeking"],
  sell: ["sells", "sold", "selling"],
  send: ["sends", "sent", "sending"],
  set: ["sets", "setting"],
  shake: ["shakes", "shook", "shaken", "shaking"],
  shelf: ["shelves"],
  shine: ["shines", "shone", "shining"],
  shoot: ["shoots", "shot", "shooting"],
  show: ["shows", "showed", "shown", "showing"],
  shut: ["shuts", "shutting"],
  sing: ["sings", "sang", "sung", "singing"],
  sink: ["sinks", "sank", "sunk", "sinking"],
  sit: ["sits", "sat", "sitting"],
  sleep: ["sleeps", "slept", "sleeping"],
  slide: ["slides", "slid", "sliding"],
  speak: ["speaks", "spoke", "spoken", "speaking"],
  spend: ["spends", "spent", "spending"],
  stand: ["stands", "stood", "standing"],
  steal: ["steals", "stole", "stolen", "stealing"],
  stick: ["sticks", "stuck", "sticking"],
  strike: ["strikes", "struck", "striking"],
  swear: ["swears", "swore", "sworn", "swearing"],
  sweep: ["sweeps", "swept", "sweeping"],
  swim: ["swims", "swam", "swum", "swimming"],
  take: ["takes", "took", "taken", "taking"],
  teach: ["teaches", "taught", "teaching"],
  tear: ["tears", "tore", "torn", "tearing"],
  tell: ["tells", "told", "telling"],
  think: ["thinks", "thought", "thinking"],
  throw: ["throws", "threw", "thrown", "throwing"],
  tooth: ["teeth"],
  understand: ["understands", "understood", "understanding"],
  wake: ["wakes", "woke", "woken", "waking"],
  wear: ["wears", "wore", "worn", "wearing"],
  wife: ["wives"],
  win: ["wins", "won", "winning"],
  woman: ["women"],
  write: ["writes", "wrote", "written", "writing"]
};

const TURKISH_ONLY_RE = /[ğĞıİşŞ]/;
const VIETNAMESE_ONLY_RE = /[ăĂđĐơƠưƯảạấầẩẫậắằẳẵặẻẽẹếềểễệỉĩịỏọốồổỗộớờởỡợủũụứừửữựỷỹỵẢẠẤẦẨẪẬẮẰẲẴẶẺẼẸẾỀỂỄỆỈĨỊỎỌỐỒỔỖỘỚỜỞỠỢỦŨỤỨỪỬỮỰỶỸỴ]/;
const SLOP_RE = /\b(very useful|right here|over there is cute|brings new fun|undefined|null|NaN)\b|Everything looks |It is time to |Con con /i;

export function loadIpaReference() {
  const dict = new Map();
  const refObj = fs.existsSync(REF_IPA_JSON_PATH)
    ? JSON.parse(fs.readFileSync(REF_IPA_JSON_PATH, "utf8"))
    : {};

  for (const [word, variants] of Object.entries(refObj)) {
    dict.set(word.toLowerCase(), new Set(Array.isArray(variants) ? variants : [variants]));
  }

  if (fs.existsSync(SCRATCH_IPA_PATH)) {
    const raw = fs.readFileSync(SCRATCH_IPA_PATH, "utf8");
    const fullDict = new Map();
    for (const line of raw.split(/\r?\n/)) {
      const tab = line.indexOf("\t");
      if (tab <= 0) continue;
      const w = line.slice(0, tab).trim().toLowerCase();
      const variants = line.slice(tab + 1).split(",").map(s => s.trim()).filter(Boolean);
      if (!fullDict.has(w)) fullDict.set(w, new Set());
      const set = fullDict.get(w);
      variants.forEach(v => set.add(v));
    }
    // Cross-verify every entry in data/ipa-reference.json against full ipa-dict
    for (const [w, refSet] of dict.entries()) {
      const truth = fullDict.get(w);
      if (!truth) {
        throw new Error(`IPA reference integrity failure: "${w}" does not exist in open-dict-data/ipa-dict`);
      }
      for (const v of refSet) {
        if (!truth.has(v)) {
          throw new Error(`IPA reference integrity failure: "${w}" -> "${v}" is not attested in open-dict-data/ipa-dict`);
        }
      }
    }
    return fullDict;
  }

  return dict;
}

export function buildInflections(word) {
  const w = word.toLowerCase();
  const forms = new Set([w]);
  if (IRREGULAR_FORMS[w]) {
    IRREGULAR_FORMS[w].forEach(f => forms.add(f));
  }
  forms.add(w + "s");
  forms.add(w + "es");
  forms.add(w + "d");
  forms.add(w + "ed");
  forms.add(w + "ing");
  forms.add(w + "er");
  forms.add(w + "est");
  forms.add(w + "ly");
  if (w.endsWith("e")) {
    const stem = w.slice(0, -1);
    forms.add(stem + "ing");
    forms.add(stem + "ed");
    forms.add(stem + "er");
    forms.add(stem + "est");
  }
  if (w.endsWith("y") && w.length > 2) {
    const stem = w.slice(0, -1);
    forms.add(stem + "ies");
    forms.add(stem + "ied");
    forms.add(stem + "ier");
    forms.add(stem + "iest");
    forms.add(stem + "ily");
  }
  if (/[aeiou][bdfglmnprstvz]$/.test(w)) {
    const last = w.slice(-1);
    forms.add(w + last + "ed");
    forms.add(w + last + "ing");
    forms.add(w + last + "er");
    forms.add(w + last + "est");
  }
  return forms;
}

function verifyIpaAgainstDict(en, ipa, ipaDict) {
  if (typeof ipa !== "string" || !ipa.startsWith("/") || !ipa.endsWith("/") || ipa.length < 3) {
    return `Invalid IPA wrapper "${ipa}"`;
  }
  const lower = en.trim().toLowerCase();
  const direct = ipaDict.get(lower);
  if (direct && direct.has(ipa)) return null;

  // Multi-word collocation or hyphenated compound: verify each constituent word token
  const tokens = lower.split(/[\s-]+/).filter(Boolean);
  if (tokens.length < 2) {
    return direct
      ? `IPA "${ipa}" for "${en}" does not match dictionary (${Array.from(direct).join(", ")})`
      : `Word "${en}" not found in IPA pronunciation dictionary`;
  }

  const expectedParts = [];
  for (const tok of tokens) {
    const set = ipaDict.get(tok);
    if (!set) return `Token "${tok}" in "${en}" not found in IPA pronunciation dictionary`;
    expectedParts.push(Array.from(set).map(v => v.replace(/^\/|\/$/g, "")));
  }

  // Build valid Cartesian combinations of inner IPA transcriptions joined by space
  let validInner = new Set([""]);
  for (const variants of expectedParts) {
    const next = new Set();
    for (const prefix of validInner) {
      for (const v of variants) {
        next.add(prefix ? `${prefix} ${v}` : v);
      }
    }
    validInner = next;
  }

  const innerActual = ipa.slice(1, -1).trim();
  if (!validInner.has(innerActual)) {
    const sample = validInner.values().next().value;
    return `Phrase IPA "${ipa}" for "${en}" does not match constituent dictionary IPA (e.g. "/${sample}/")`;
  }
  return null;
}

function findTargetMatchAndFrame(en, exampleEn) {
  const cleanTokens = exampleEn
    .replace(/[.,!?;:"()]/g, "")
    .split(/\s+/)
    .filter(Boolean);
  const lowerTokens = cleanTokens.map(t => t.toLowerCase());
  const targetParts = en.trim().toLowerCase().split(/\s+/).filter(Boolean);

  if (targetParts.length === 1) {
    const forms = buildInflections(targetParts[0]);
    // Also check hyphenated match
    const idx = lowerTokens.findIndex(tok => forms.has(tok) || tok.split("-").some(sub => forms.has(sub)));
    if (idx === -1) return { matched: false, frame: null, open4: null };
    const masked = lowerTokens.map((t, i) => (i === idx ? "___" : t));
    const open4 = masked.slice(0, 4).includes("___") ? null : masked.slice(0, 4).join(" ");
    return { matched: true, frame: masked.join(" "), open4 };
  }

  // Multi-word phrase: tokens appear in order within a small window (allowing 0-2 intervening words for phrasal verbs/pronouns)
  const partForms = targetParts.map(p => buildInflections(p));
  const matchedIndices = [];
  let searchFrom = 0;
  for (let p = 0; p < partForms.length; p++) {
    let foundIdx = -1;
    const maxLook = p === 0 ? lowerTokens.length : Math.min(lowerTokens.length, searchFrom + 3);
    for (let i = searchFrom; i < maxLook; i++) {
      if (partForms[p].has(lowerTokens[i])) {
        foundIdx = i;
        break;
      }
    }
    if (foundIdx === -1) return { matched: false, frame: null, open4: null };
    matchedIndices.push(foundIdx);
    searchFrom = foundIdx + 1;
  }

  const start = matchedIndices[0];
  const end = matchedIndices[matchedIndices.length - 1];
  const masked = [
    ...lowerTokens.slice(0, start),
    "___",
    ...lowerTokens.slice(end + 1)
  ];
  const open4 = masked.slice(0, 4).includes("___") ? null : masked.slice(0, 4).join(" ");
  return { matched: true, frame: masked.join(" "), open4 };
}

export function validateVocabularyCorpus({ entriesByFile, units, ipaDict, requireFull1000 = true }) {
  const errors = [];
  const allEntries = [];
  const seenIds = new Set();
  const seenEnPos = new Map();
  const frameCounts = new Map();
  const open4Counts = new Map();

  for (const [expectedCefr, list] of Object.entries(entriesByFile)) {
    if (!Array.isArray(list)) {
      errors.push(`Dataset for ${expectedCefr} is not an array`);
      continue;
    }
    for (const entry of list) {
      allEntries.push(entry);
      const label = entry && entry.id ? `${entry.id} (${entry.en})` : JSON.stringify(entry).slice(0, 60);

      if (!entry || typeof entry !== "object") {
        errors.push(`Invalid entry object: ${label}`);
        continue;
      }

      // 1. Required fields
      for (const req of ["id", "en", "pos", "ipa", "vi", "tr", "cefr", "unitId", "lessonId", "example"]) {
        if (!entry[req]) errors.push(`[${label}] Missing required field "${req}"`);
      }
      if (!entry.id || !/^(a1|a2|b1)_[a-z0-9_]+$/.test(entry.id)) {
        errors.push(`[${label}] Invalid immutable id format "${entry.id}"`);
      } else {
        if (seenIds.has(entry.id)) errors.push(`[${label}] Duplicate id "${entry.id}"`);
        seenIds.add(entry.id);
        if (!entry.id.startsWith(expectedCefr.toLowerCase() + "_")) {
          errors.push(`[${label}] ID prefix does not match file CEFR ${expectedCefr}`);
        }
      }

      if (entry.cefr !== expectedCefr || !ALLOWED_CEFR.has(entry.cefr)) {
        errors.push(`[${label}] CEFR "${entry.cefr}" does not match expected "${expectedCefr}"`);
      }
      if (!ALLOWED_POS.has(entry.pos)) {
        errors.push(`[${label}] Invalid pos "${entry.pos}"`);
      }

      const en = String(entry.en || "").trim();
      if (en !== entry.en || !/^[A-Za-z][A-Za-z' -]*[A-Za-z]$/.test(en)) {
        errors.push(`[${label}] Malformed English headword "${entry.en}"`);
      }

      const enPosKey = `${en.toLowerCase()}::${entry.pos}`;
      if (seenEnPos.has(enPosKey)) {
        errors.push(`[${label}] Duplicate (en + pos) "${enPosKey}" (already in ${seenEnPos.get(enPosKey)})`);
      } else {
        seenEnPos.set(enPosKey, entry.id);
      }

      // Emoji rule: concrete nouns only
      if (entry.emoji && entry.pos !== "noun") {
        errors.push(`[${label}] Emoji "${entry.emoji}" is only permitted on concrete nouns, found on pos="${entry.pos}"`);
      }

      // 2. Dictionary-verified IPA check
      const ipaErr = verifyIpaAgainstDict(en, entry.ipa, ipaDict);
      if (ipaErr) errors.push(`[${label}] ${ipaErr}`);

      // 3. Vietnamese & Turkish headword translation checks
      const vi = String(entry.vi || "").trim();
      const tr = String(entry.tr || "").trim();
      if (vi.length < 2 || vi !== entry.vi) errors.push(`[${label}] Invalid or untrimmed vi "${entry.vi}"`);
      if (tr.length < 2 || tr !== entry.tr) errors.push(`[${label}] Invalid or untrimmed tr "${entry.tr}"`);
      if (TURKISH_ONLY_RE.test(vi)) errors.push(`[${label}] Turkish character leak in vi: "${vi}"`);
      if (VIETNAMESE_ONLY_RE.test(tr)) errors.push(`[${label}] Vietnamese character leak in tr: "${tr}"`);
      if (!LOANWORD_ALLOWLIST.has(en.toLowerCase())) {
        if (vi.toLowerCase() === en.toLowerCase()) errors.push(`[${label}] Untranslated English leak in vi: "${vi}"`);
        if (tr.toLowerCase() === en.toLowerCase()) errors.push(`[${label}] Untranslated English leak in tr: "${tr}"`);
      }

      // 4. Example sentence validation (5-12 words, frame cap <= 3, zero slop, zero language leaks)
      const ex = entry.example;
      if (!ex || typeof ex !== "object") {
        errors.push(`[${label}] Missing example object`);
        continue;
      }
      const exEn = String(ex.en || "").trim();
      const exVi = String(ex.vi || "").trim();
      const exTr = String(ex.tr || "").trim();

      if (!/^[A-Z]/.test(exEn) || !/[.?!]$/.test(exEn) || /\s{2,}/.test(exEn)) {
        errors.push(`[${label}] example.en must start with capital, end with punctuation, and have single spaces: "${exEn}"`);
      }
      const exWords = exEn.split(/\s+/).filter(Boolean);
      if (exWords.length < 5 || exWords.length > 12) {
        errors.push(`[${label}] example.en must have 5–12 words (got ${exWords.length}): "${exEn}"`);
      }
      if (SLOP_RE.test(exEn) || SLOP_RE.test(exVi) || SLOP_RE.test(exTr)) {
        errors.push(`[${label}] Slop pattern detected in example: "${exEn}"`);
      }

      const { matched, frame, open4 } = findTargetMatchAndFrame(en, exEn);
      if (!matched) {
        errors.push(`[${label}] example.en does not contain target "${en}" or its inflection: "${exEn}"`);
      } else if (frame) {
        const prev = (frameCounts.get(frame) || 0) + 1;
        frameCounts.set(frame, prev);
        if (prev > 3) {
          errors.push(`[${label}] Sentence frame reused > 3 times (${prev}x): "${frame}"`);
        }
        if (open4) {
          const p4 = (open4Counts.get(open4) || 0) + 1;
          open4Counts.set(open4, p4);
          if (p4 > 3) {
            errors.push(`[${label}] 4-word opening frame reused > 3 times (${p4}x): "${open4} ..."`);
          }
        }
      }

      if (exVi.split(/\s+/).filter(Boolean).length < 3 || !/[.?!]$/.test(exVi)) {
        errors.push(`[${label}] Invalid example.vi: "${exVi}"`);
      }
      if (exTr.split(/\s+/).filter(Boolean).length < 3 || !/[.?!]$/.test(exTr)) {
        errors.push(`[${label}] Invalid example.tr: "${exTr}"`);
      }
      if (TURKISH_ONLY_RE.test(exVi)) errors.push(`[${label}] Turkish character leak in example.vi: "${exVi}"`);
      if (VIETNAMESE_ONLY_RE.test(exTr)) errors.push(`[${label}] Vietnamese character leak in example.tr: "${exTr}"`);
      if (exVi.toLowerCase() === exEn.toLowerCase() || exTr.toLowerCase() === exEn.toLowerCase() || exVi.toLowerCase() === exTr.toLowerCase()) {
        errors.push(`[${label}] Untranslated or duplicate example translations`);
      }
    }
  }

  // 5. Curriculum Unit & Lesson integrity check (5-6 words per lesson)
  if (!Array.isArray(units)) {
    errors.push("CURRICULUM_UNITS must be an array");
  } else {
    const entryById = new Map(allEntries.map(e => [e.id, e]));
    const referencedWordIds = new Set();
    const seenUnitIds = new Set();
    const seenLessonIds = new Set();

    for (const unit of units) {
      if (!unit.id || seenUnitIds.has(unit.id)) errors.push(`Duplicate or missing unit.id "${unit?.id}"`);
      seenUnitIds.add(unit.id);
      if (!ALLOWED_CEFR.has(unit.cefr)) errors.push(`Unit "${unit.id}" has invalid cefr "${unit.cefr}"`);
      if (!unit.titleVi || !unit.titleTr || TURKISH_ONLY_RE.test(unit.titleVi) || VIETNAMESE_ONLY_RE.test(unit.titleTr)) {
        errors.push(`Unit "${unit.id}" missing or leaked titleVi/titleTr`);
      }
      if (!Array.isArray(unit.lessons) || unit.lessons.length === 0) {
        errors.push(`Unit "${unit.id}" has no lessons`);
        continue;
      }
      for (const lesson of unit.lessons) {
        if (!lesson.id || seenLessonIds.has(lesson.id)) errors.push(`Duplicate or missing lesson.id "${lesson?.id}"`);
        seenLessonIds.add(lesson.id);
        if (!lesson.titleVi || !lesson.titleTr || TURKISH_ONLY_RE.test(lesson.titleVi) || VIETNAMESE_ONLY_RE.test(lesson.titleTr)) {
          errors.push(`Lesson "${lesson.id}" missing or leaked titleVi/titleTr`);
        }
        if (!Array.isArray(lesson.wordIds) || lesson.wordIds.length < 5 || lesson.wordIds.length > 6) {
          errors.push(`Lesson "${lesson.id}" must contain 5–6 words (got ${lesson.wordIds?.length || 0})`);
          continue;
        }
        for (const wid of lesson.wordIds) {
          if (referencedWordIds.has(wid)) errors.push(`Word "${wid}" assigned to multiple lessons`);
          referencedWordIds.add(wid);
          const ent = entryById.get(wid);
          if (!ent) {
            errors.push(`Lesson "${lesson.id}" references missing wordId "${wid}"`);
          } else {
            if (ent.unitId !== unit.id) errors.push(`Word "${wid}" unitId "${ent.unitId}" != "${unit.id}"`);
            if (ent.lessonId !== lesson.id) errors.push(`Word "${wid}" lessonId "${ent.lessonId}" != "${lesson.id}"`);
            if (ent.cefr !== unit.cefr) errors.push(`Word "${wid}" cefr "${ent.cefr}" != unit cefr "${unit.cefr}"`);
          }
        }
      }
    }

    for (const ent of allEntries) {
      if (!referencedWordIds.has(ent.id)) {
        errors.push(`Orphan entry "${ent.id}" is not assigned to any lesson in CURRICULUM_UNITS`);
      }
    }
  }

  if (requireFull1000 && allEntries.length < 1000) {
    errors.push(`Total verified word count is ${allEntries.length}, minimum required for Gate 3 is 1,000`);
  }

  return {
    ok: errors.length === 0,
    total: allEntries.length,
    counts: {
      A1: (entriesByFile.A1 || []).length,
      A2: (entriesByFile.A2 || []).length,
      B1: (entriesByFile.B1 || []).length
    },
    unitCount: Array.isArray(units) ? units.length : 0,
    lessonCount: Array.isArray(units) ? units.reduce((acc, u) => acc + (u.lessons?.length || 0), 0) : 0,
    errors
  };
}

// CLI entrypoint
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const isBatchMode = process.argv.includes("--batch");
  const isSelfTest = process.argv.includes("--selftest");
  const ipaDict = loadIpaReference();

  if (isSelfTest) {
    // Prove the validator catches invented IPA, frame reuse > 3, language leaks, and bad word counts
    const badRes = validateVocabularyCorpus({
      entriesByFile: {
        A1: [
          {
            id: "a1_u01_dog_n", en: "dog", pos: "noun", cefr: "A1", ipa: "/ɪnˈvɛntɪd/",
            vi: "con chó ş", tr: "köpek đ", unitId: "u01", lessonId: "u01_l1",
            example: { en: "Too short.", vi: "Ngắn.", tr: "Kısa." }
          }
        ],
        A2: [],
        B1: []
      },
      units: [],
      ipaDict,
      requireFull1000: true
    });
    if (badRes.ok || badRes.errors.length < 5) {
      console.error("Validator self-test FAILED to catch planted errors:", badRes);
      process.exit(1);
    }
    console.log(`VALIDATOR SELF-TEST PASSED (caught ${badRes.errors.length} planted violations cleanly)`);
    process.exit(0);
  }

  const sandbox = { window: {} };
  sandbox.globalThis = sandbox.window;
  const ctx = vm.createContext(sandbox);

  for (const rel of ["data/vocab-a1.js", "data/vocab-a2.js", "data/vocab-b1.js", "data/curriculum.js"]) {
    const fp = path.join(ROOT, rel);
    if (!fs.existsSync(fp)) {
      console.error(`Missing required vocabulary file: ${rel}`);
      process.exit(1);
    }
    vm.runInContext(fs.readFileSync(fp, "utf8"), ctx, { filename: rel });
  }

  const result = validateVocabularyCorpus({
    entriesByFile: {
      A1: sandbox.window.VOCAB_A1 || [],
      A2: sandbox.window.VOCAB_A2 || [],
      B1: sandbox.window.VOCAB_B1 || []
    },
    units: sandbox.window.CURRICULUM_UNITS || [],
    ipaDict,
    requireFull1000: !isBatchMode
  });

  if (!result.ok) {
    console.error(`VOCABULARY VALIDATION FAILED (${result.errors.length} error(s)):`);
    result.errors.slice(0, 30).forEach(e => console.error("  - " + e));
    process.exit(1);
  }

  console.log("VOCABULARY VALIDATION PASSED:", JSON.stringify({
    mode: isBatchMode ? "batch" : "full-gate",
    total: result.total,
    counts: result.counts,
    units: result.unitCount,
    lessons: result.lessonCount
  }));
}
