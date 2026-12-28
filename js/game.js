    let gameMode = "blitz";
    let poolMode = "core";
    let isFever = false;
    let session = null;
    let spellInput = [];
    let sentenceState = null;
    let pairsState = null;
    let heroResetTimer = null;

    const ROBLOX_CHAT_LINES = [];

    function renderStarTrioSVG(stars = 0, sizeCls = "w-3.5 h-3.5") {
      return Array.from({ length: 3 }, (_, i) => {
        const filled = i < stars;
        return `<svg class="${sizeCls} ${filled ? "text-amber-400" : "text-slate-300 dark:text-slate-600"}" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="m10 1.8 2.5 5.1 5.6.8-4.1 4 1 5.6L10 14.6l-5 2.7 1-5.6-4.1-4 5.6-.8L10 1.8Z"/>
        </svg>`;
      }).join("");
    }

    function addRobloxChat(sender, msg, colorClass = "text-amber-300") {
      const logEl = document.getElementById("rblx-chat-log");
      if (!logEl) return;
      ROBLOX_CHAT_LINES.push({ sender, msg, colorClass, id: Date.now() + Math.random() });
      if (ROBLOX_CHAT_LINES.length > 4) ROBLOX_CHAT_LINES.shift();
      logEl.innerHTML = ROBLOX_CHAT_LINES.map((line, idx) => {
        const isLatest = idx === ROBLOX_CHAT_LINES.length - 1;
        return `<div class="truncate ${isLatest ? "chat-line-new" : ""}">
          <span class="${line.colorClass} font-mono font-bold">[${escapeHtmlAttr(line.sender)}]</span>
          <span class="text-slate-200 ml-1">${escapeHtmlAttr(line.msg)}</span>
        </div>`;
      }).join("");
    }

    function setHeroFace(face = "idle") {
      ["idle", "happy", "cry", "fail", "hype"].forEach(f => {
        const el = document.getElementById(`r6-face-${f}`);
        if (el) el.classList.toggle("hidden", f !== face);
      });
    }

    function setHeroHP(pct = 100) {
      const fill = document.getElementById("r6-hp-fill");
      const txt = document.getElementById("r6-hp-text");
      const clamped = Math.max(0, Math.min(100, pct));
      if (fill) {
        fill.style.width = `${clamped}%`;
        fill.className = `h-full transition-all duration-300 ${clamped <= 25 ? "bg-rose-500" : clamped <= 60 ? "bg-amber-400" : "bg-emerald-400"}`;
      }
      if (txt) {
        txt.textContent = `${clamped} HP`;
        txt.className = `text-[10px] font-mono font-bold tabular-nums ${clamped <= 25 ? "text-rose-400" : "text-emerald-300"}`;
      }
    }

    function setGameMode(m) {
      gameMode = m;
      ["blitz", "enpick", "pairs", "sentence", "spell"].forEach(modeId => {
        const btn = document.getElementById(`mode-${modeId}`);
        if (btn) {
          btn.className = `rblx-btn ${modeId === m ? "btn-rblx-green" : "btn-rblx-white"} px-3 py-1.5 text-xs sm:text-sm`;
        }
      });
      if (currentView === "game" && session) {
        startStage(session.groupId);
      }
    }

    function setPoolMode(p) {
      poolMode = p;
      document.getElementById("pool-core").className = `rblx-btn ${p === "core" ? "btn-rblx-blue" : "btn-rblx-white"} px-3 py-1.5 text-xs`;
      document.getElementById("pool-mega").className = `rblx-btn ${p === "mega" ? "btn-rblx-purple" : "btn-rblx-white"} px-3 py-1.5 text-xs`;
      renderStages();
    }

    function filterToB1Worlds() {
      const sel = document.getElementById("cefr-filter");
      if (sel) sel.value = "B1";
      renderStages();
      document.getElementById("stages-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function renderStages() {
      const pool = getActivePool();
      const cefrVal = document.getElementById("cefr-filter")?.value || "ALL";
      document.getElementById("total-pool-badge").textContent = pool.length.toLocaleString();
      const allGroups = [...WORLDS, ...CUSTOM_GROUPS];
      const visibleGroups = allGroups.filter(g => {
        if (cefrVal === "ALL") return true;
        return pool.some(w => w.groupId === g.id);
      });

      document.getElementById("stages-grid").innerHTML = visibleGroups.map((g, idx) => {
        const groupWords = pool.filter(w => w.groupId === g.id);
        const count = groupWords.length;
        const masteredInGroup = groupWords.filter(w => (state.mastered && state.mastered[w.en] > 0)).length;
        const masteryPct = count > 0 ? Math.min(100, Math.round((masteredInGroup / count) * 100)) : 0;
        const isB1 = g.cefrTier === "B1" || (g.items && g.items.every(w => w.cefr === "B1"));
        const tierLabel = isB1 ? "B1" : "A1–A2";
        const tierCls = isB1 ? "cefr-B1" : "cefr-A1";
        const stars = (state.stageStars && state.stageStars[g.id]) || 0;
        const stageNum = String(idx + 1).padStart(2, "0");

        return `<button type="button" onclick="startStage('${g.id}')" class="world-stage-card" style="--world-accent:${g.color}; --stagger:${Math.min(idx, 16)}">
          <div class="flex items-start justify-between w-full gap-2">
            <span class="world-icon-tile" style="background:${g.color}20">${g.icon}</span>
            <div class="flex flex-col items-end gap-1">
              <div class="flex items-center gap-1">
                <span class="px-2 py-0.5 rounded-md ${tierCls} font-mono font-bold text-[10px] border">${tierLabel}</span>
                <span class="px-2 py-0.5 rounded-md bg-slate-900 text-slate-100 font-mono font-bold text-[10px]">#${stageNum}</span>
              </div>
              <div class="flex items-center gap-0.5" title="${stars}/3 Stars">${renderStarTrioSVG(stars)}</div>
            </div>
          </div>

          <div class="w-full space-y-2">
            <div class="font-display font-bold text-base sm:text-lg stage-card-title leading-snug">${escapeHtmlAttr(g.name)}</div>
            <div class="world-mastery-track" title="${masteredInGroup}/${count} mastered">
              <div class="world-mastery-fill" style="width:${masteryPct}%"></div>
            </div>
            <div class="flex items-center justify-between text-[11px] font-bold stage-card-meta">
              <span>${count} words</span>
              <span class="font-mono text-[10px] tabular-nums opacity-80">${masteredInGroup}/${count} learned</span>
            </div>
          </div>
        </button>`;
      }).join("");
    }

    function startStage(groupId) {
      const pool = getActivePool();
      let list = groupId === "MIXED" ? pool : pool.filter(w => w.groupId === groupId);
      if (list.length < 5) list = pool;

      // Deduplicate by English word AND formatted meaning so Tap Pairs & choices never collide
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

      session = {
        groupId,
        title: groupId === "MIXED" ? "Mixed Obby Server" : `${grp.icon} ${grp.name}`,
        words: shuffled,
        index: 0,
        correct: 0,
        mistakes: 0,
        streak: 0,
        buxEarned: 0,
        xpEarned: 0,
        answered: false
      };
      pairsState = null;
      setFever(false);
      setHeroHP(100);
      document.getElementById("stage-title").textContent = session.title;
      document.getElementById("game-stage").classList.remove("hidden");
      document.getElementById("stage-complete").classList.add("hidden");
      addRobloxChat("Server", `Joined ${session.title} (${gameMode.toUpperCase()})`, "text-sky-400");
      openView("game");
      renderQuestion();
    }

    function replayStage() { if (session) startStage(session.groupId); }

    function getMiniR6SVG(animClass = "", mode = "idle") {
      const isCry = mode === "oof" || mode === "cry";
      const isDance = mode === "hop";
      return `<svg viewBox="0 0 36 44" class="w-6 h-8 sm:w-8 sm:h-10 mb-1 overflow-visible ${animClass}">
        <rect x="11" y="30" width="6" height="11" rx="1.5" fill="#1d4ed8" stroke="#0f172a" stroke-width="2"/>
        <rect x="19" y="30" width="6" height="11" rx="1.5" fill="#1d4ed8" stroke="#0f172a" stroke-width="2"/>
        <rect x="10" y="16" width="16" height="15" rx="2" fill="#16a34a" stroke="#0f172a" stroke-width="2"/>
        <rect x="3" y="${isDance ? 11 : 17}" width="6" height="12" rx="1.5" fill="#fde047" stroke="#0f172a" stroke-width="2"/>
        <rect x="27" y="${isDance ? 11 : 17}" width="6" height="12" rx="1.5" fill="#fde047" stroke="#0f172a" stroke-width="2"/>
        <rect x="12" y="3" width="12" height="12" rx="3" fill="#fde047" stroke="#0f172a" stroke-width="2"/>
        ${isCry ? `
          <rect x="13.8" y="9" width="2.4" height="11" rx="1.2" fill="#38bdf8"/>
          <rect x="19.8" y="9" width="2.4" height="11" rx="1.2" fill="#38bdf8"/>
          <path d="M15.5 12.8 Q18 10.6 20.5 12.8" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>
        ` : `
          <circle cx="15.5" cy="8.5" r="1.2" fill="#0f172a"/>
          <circle cx="20.5" cy="8.5" r="1.2" fill="#0f172a"/>
          ${isDance ? `<text x="-2" y="9" font-size="8" font-weight="900" fill="#16a34a">6</text><text x="32" y="9" font-size="8" font-weight="900" fill="#7c3aed">7</text>` : ""}
        `}
      </svg>`;
    }

    function renderObbyTrack(mode = "idle") {
      const track = document.getElementById("obby-track");
      const total = Math.max(1, session.words.length);
      const colors = ["#ef4444","#f97316","#eab308","#22c55e","#06b6d4","#3b82f6","#8b5cf6","#ec4899","#14b8a6","#facc15"];
      const animCls = mode === "hop" ? "mini-hop" : mode === "oof" ? "mini-oof" : "";
      const clampedIdx = Math.min(session.index, total - 1);
      track.innerHTML = Array.from({ length: total }, (_, i) => {
        const isHere = i === clampedIdx;
        const passed = i < clampedIdx;
        const isLast = i === total - 1;
        const lavaCls = (isHere && mode === "oof") ? "obby-lava-flash" : "";
        const stateCls = isHere ? "is-current" : passed ? "is-passed" : "";
        return `<div class="flex flex-col items-center flex-1 min-w-0 relative">
          ${isLast ? `<div class="checkpoint-beam"></div>` : ""}
          ${isHere ? getMiniR6SVG(animCls, mode) : isLast ? `<div class="text-base sm:text-xl mb-1.5 relative z-10 select-none">🏁</div>` : `<div class="h-8 sm:h-10 mb-1"></div>`}
          <div class="obby-platform-3d ${stateCls} ${lavaCls}" style="--plat-color:${colors[i % colors.length]}"></div>
        </div>`;
      }).join("");
    }

    function pickUniqueDistractors(targetWord, pool, count = 3) {
      const usedEn = new Set([targetWord.en.trim().toLowerCase()]);
      const usedVi = new Set([targetWord.vi.trim().toLowerCase()]);
      const usedTr = new Set([targetWord.tr.trim().toLowerCase()]);
      const usedMean = new Set([formatMeaning(targetWord).trim().toLowerCase()]);
      const picked = [];

      const candidates = pool.toSorted(() => Math.random() - 0.5);
      const tryAddFrom = list => {
        for (const cand of list) {
          if (picked.length >= count) return;
          const kEn = cand.en.trim().toLowerCase();
          const kVi = cand.vi.trim().toLowerCase();
          const kTr = cand.tr.trim().toLowerCase();
          const kMean = formatMeaning(cand).trim().toLowerCase();
          if (usedEn.has(kEn) || usedVi.has(kVi) || usedTr.has(kTr) || usedMean.has(kMean)) continue;
          usedEn.add(kEn);
          usedVi.add(kVi);
          usedTr.add(kTr);
          usedMean.add(kMean);
          picked.push(cand);
        }
      };

      tryAddFrom(candidates);
      if (picked.length < count && typeof CORE_WORDS !== "undefined") {
        tryAddFrom(CORE_WORDS.toSorted(() => Math.random() - 0.5));
      }
      return picked;
    }

    function renderQuestion() {
      const w = session.words[session.index];
      session.answered = false;
      document.getElementById("stage-progress-pill").textContent = `${Math.min(session.index + 1, session.words.length)} / ${session.words.length}`;

      const qCard = document.getElementById("question-card");
      if (qCard) {
        qCard.classList.remove("question-enter");
        void qCard.offsetWidth;
        qCard.classList.add("question-enter");
      }

      const cefrEl = document.getElementById("q-cefr");
      cefrEl.textContent = w.cefr;
      cefrEl.className = `px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold tracking-wider ${w.cefr === "B1" ? "bg-purple-600 text-white" : w.cefr === "A2" ? "bg-sky-600 text-white" : "bg-emerald-600 text-white"}`;
      document.getElementById("q-group").textContent = w.groupName;

      const emojiEl = document.getElementById("q-emoji");
      emojiEl.textContent = w.emoji;
      emojiEl.setAttribute("data-speak", w.en);
      emojiEl.title = `Tap to hear "${w.en}"`;

      document.getElementById("example-banner").classList.add("hidden");
      document.getElementById("next-wrap").classList.add("hidden");
      document.getElementById("blitz-area").classList.add("hidden");
      document.getElementById("spell-area").classList.add("hidden");
      document.getElementById("sentence-area")?.classList.add("hidden");
      document.getElementById("pairs-area").classList.add("hidden");
      document.getElementById("prompt-audio-bar").classList.remove("hidden");
      qCard.classList.remove("hidden");

      renderObbyTrack("idle");

      if (gameMode === "blitz") {
        // MODE 1: OBBY BLITZ (English Word + Clickable Context Sentence -> Pick Meaning)
        const sent = buildWordSentence(w);
        document.getElementById("q-prompt").innerHTML = `
          <div>${renderSpeakableWords(w.en, "duo-word-lg")}</div>
          <div class="mt-2 text-sm sm:text-base font-bold xp-meta-text">${renderSpeakableWords(sent.en, "duo-word-sm")}</div>
        `;
        document.getElementById("q-hint").textContent = "Tap any English word above to hear it • Choose meaning (Keys 1–4)";
        document.getElementById("blitz-area").classList.remove("hidden");
        Sound.speak(w.en);

        const distractors = pickUniqueDistractors(w, getActivePool(), 3);
        const options = [w, ...distractors].toSorted(() => Math.random() - 0.5);
        document.getElementById("blitz-area").innerHTML = options.map((opt, idx) => `
          <button type="button" data-correct="${opt.en === w.en}" data-opt-en="${escapeHtmlAttr(opt.en)}" onclick="answerBlitz(this, ${opt.en === w.en})" class="choice-tile justify-between">
            <span class="flex items-center gap-2.5 min-w-0">
              <span class="choice-keycap">${idx + 1}</span>
              <span class="leading-snug truncate-2">${escapeHtmlAttr(formatMeaning(opt))}</span>
            </span>
            <span class="choice-en-reveal hidden shrink-0">${renderSpeakableWords(opt.en, "duo-word-sm")}</span>
          </button>
        `).join("");
      } else if (gameMode === "enpick") {
        // MODE 2: DUOLINGO EN PICK (Meaning -> Tap English Choice; clicking ANY choice speaks that English word!)
        document.getElementById("prompt-audio-bar").classList.add("hidden");
        document.getElementById("q-prompt").textContent = formatMeaning(w);
        document.getElementById("q-hint").textContent = "Tap the matching English word — every card speaks when tapped! (Keys 1–4)";
        document.getElementById("blitz-area").classList.remove("hidden");

        const distractors = pickUniqueDistractors(w, getActivePool(), 3);
        const options = [w, ...distractors].toSorted(() => Math.random() - 0.5);
        document.getElementById("blitz-area").innerHTML = options.map((opt, idx) => `
          <button type="button" data-correct="${opt.en === w.en}" data-opt-en="${escapeHtmlAttr(opt.en)}" onclick="answerEnPick(this, ${opt.en === w.en}, '${escapeHtmlAttr(opt.en)}')" class="choice-tile justify-between">
            <span class="flex items-center gap-2.5 min-w-0">
              <span class="choice-keycap">${idx + 1}</span>
              <span class="text-lg select-none">${opt.emoji}</span>
              <span class="font-display font-bold text-base sm:text-lg">${renderSpeakableWords(opt.en, "duo-word-inline", false)}</span>
            </span>
            <span class="choice-en-reveal hidden text-xs font-bold opacity-75 shrink-0">${escapeHtmlAttr(formatMeaning(opt))}</span>
          </button>
        `).join("");
      } else if (gameMode === "pairs") {
        // MODE 3: DUOLINGO TAP PAIRS (5 English tiles x 5 Meaning tiles; every English tap speaks!)
        qCard.classList.add("hidden");
        document.getElementById("pairs-area").classList.remove("hidden");
        initPairsBoard();
      } else if (gameMode === "sentence") {
        // MODE 4: DUOLINGO WORD BANK SENTENCE BUILDER (Every tapped word brick speaks aloud!)
        const sent = buildWordSentence(w);
        document.getElementById("q-prompt").textContent = formatSentenceMeaning(sent);
        document.getElementById("q-hint").textContent = "Tap English word bricks to build the sentence — every word speaks when tapped!";
        document.getElementById("sentence-area").classList.remove("hidden");
        initSentenceBuilder(w, sent);
      } else {
        // MODE 5: LUAU SPELL (Hear & Spell with interactive removable letter slots)
        document.getElementById("q-prompt").textContent = formatMeaning(w);
        document.getElementById("q-hint").textContent = "Listen & tap letter tiles to spell the English word (tap placed tiles to undo)";
        document.getElementById("spell-area").classList.remove("hidden");
        Sound.speak(w.en);
        initSpell(w.en);
      }
    }

    function revealAllChoiceEnglishChips(highlightCorrect = false) {
      document.querySelectorAll("#blitz-area .choice-en-reveal").forEach(el => {
        el.classList.remove("hidden");
      });
      if (highlightCorrect) {
        document.querySelectorAll('#blitz-area button[data-correct="true"]').forEach(btn => {
          btn.classList.add("is-correct-hint");
        });
      }
    }

    function answerBlitz(btn, isRight) {
      if (session.answered) return;
      const w = session.words[session.index];
      const tappedEn = btn.getAttribute("data-opt-en");
      if (isRight) {
        btn.classList.add("is-correct");
        revealAllChoiceEnglishChips(false);
        Sound.speak(w.en, { triggerEl: btn });
        onCorrect(w, btn);
      } else {
        btn.classList.add("is-wrong");
        revealAllChoiceEnglishChips(true);
        if (tappedEn) Sound.speak(tappedEn, { triggerEl: btn });
        onWrong();
      }
    }

    function answerEnPick(btn, isRight, optEn) {
      // Always speak the tapped English option immediately like Duolingo!
      Sound.speak(optEn, { triggerEl: btn, trackQuest: true });
      if (session.answered) return;
      const w = session.words[session.index];
      if (isRight) {
        btn.classList.add("is-correct");
        revealAllChoiceEnglishChips(false);
        onCorrect(w, btn, { skipAutoSpeak: true });
      } else {
        btn.classList.add("is-wrong");
        revealAllChoiceEnglishChips(true);
        onWrong({ skipOofTone: false });
      }
    }

    /* =========================================================================
       DUOLINGO TAP PAIRS ENGINE (5 EN x 5 MEANING PER BOARD)
       ========================================================================= */
    function initPairsBoard() {
      const batchStart = session.index >= 5 ? 5 : 0;
      let slice = session.words.slice(batchStart, batchStart + 5);
      if (slice.length < 2) slice = session.words.slice(0, Math.min(5, session.words.length));

      pairsState = {
        batchStart,
        items: slice,
        enOrder: slice.toSorted(() => Math.random() - 0.5),
        trOrder: slice.toSorted(() => Math.random() - 0.5),
        selectedEn: null,
        selectedTr: null,
        matched: new Set()
      };
      renderPairsBoard();
    }

    function renderPairsBoard() {
      if (!pairsState) return;
      const enCol = document.getElementById("pairs-col-en");
      const trCol = document.getElementById("pairs-col-tr");
      const boardNum = pairsState.batchStart >= 5 ? 2 : 1;
      const totalBoards = session.words.length > 5 ? 2 : 1;
      const statusEl = document.getElementById("pairs-board-status");
      if (statusEl) {
        statusEl.textContent = `Board ${boardNum}/${totalBoards} • Tap any English tile to hear it & match its translation`;
      }

      enCol.innerHTML = pairsState.enOrder.map(item => {
        const done = pairsState.matched.has(item.en);
        const sel = pairsState.selectedEn === item.en;
        const safeEn = escapeHtmlAttr(item.en);
        return `<button type="button" ${done ? "disabled" : ""} onclick="tapPairEnglish('${safeEn}', this)" class="pair-tile ${done ? "is-matched" : sel ? "is-selected" : ""}">
          <span class="flex items-center gap-2 min-w-0">
            <span class="text-lg select-none">${item.emoji}</span>
            <span class="font-display font-bold text-sm sm:text-base truncate">${safeEn}</span>
          </span>
          <span class="duo-wave shrink-0" aria-hidden="true"><i></i><i></i><i></i></span>
        </button>`;
      }).join("");

      trCol.innerHTML = pairsState.trOrder.map(item => {
        const done = pairsState.matched.has(item.en);
        const sel = pairsState.selectedTr === item.en;
        const safeEn = escapeHtmlAttr(item.en);
        return `<button type="button" ${done ? "disabled" : ""} onclick="tapPairMeaning('${safeEn}', this)" class="pair-tile ${done ? "is-matched" : sel ? "is-selected" : ""}">
          <span class="text-xs sm:text-sm font-extrabold leading-snug text-left">${escapeHtmlAttr(formatMeaning(item))}</span>
        </button>`;
      }).join("");
    }

    function tapPairEnglish(enWord, btnEl) {
      if (!pairsState || pairsState.matched.has(enWord)) return;
      // Duolingo signature: ALWAYS pronounce the English word the instant it's tapped!
      Sound.speak(enWord, { triggerEl: btnEl, trackQuest: true });
      pairsState.selectedEn = pairsState.selectedEn === enWord ? null : enWord;
      checkPairAttempt(btnEl);
    }

    function tapPairMeaning(enWord, btnEl) {
      if (!pairsState || pairsState.matched.has(enWord)) return;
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
        const wordObj = pairsState.items.find(x => x.en === enPick) || session.words[session.index];
        pairsState.matched.add(enPick);
        session.correct++;
        session.streak++;
        state.mastered[wordObj.en] = (state.mastered[wordObj.en] || 0) + 1;
        trackQuestProgress("obby_runner", 1);

        if ((session.streak === 6 || session.streak === 7) && !isFever) {
          setFever(true);
          state.feverCount++;
          trackQuestProgress("fever_hype", 1);
          Sound.hype();
          setSpeech(t("feverMsg"));
          addRobloxChat("System", "6-7 FEVER MODE ACTIVATED (2x XP & BUX)", "text-fuchsia-400");
        }

        const mult = isFever ? 2 : 1;
        const buxGain = (15 + (wordObj.cefr === "B1" ? 5 : 0)) * mult;
        const xpGain = (25 + (wordObj.cefr === "B1" ? 10 : 0)) * mult;
        session.buxEarned += buxGain;
        session.xpEarned += xpGain;
        state.bux += buxGain;

        Sound.coin();
        animateMascots("67-happy");

        const rect = anchorEl ? anchorEl.getBoundingClientRect() : { left: window.innerWidth * 0.5, top: window.innerHeight * 0.45, width: 0 };
        const px = rect.left + rect.width / 2;
        spawnCubes(px, rect.top, 12, ["6", "7"]);
        floatPopup(`+${buxGain} BUX`, "#fde047", px - 18, rect.top);
        floatPopup(`+${xpGain} XP`, "#4ade80", px + 34, rect.top - 14);

        addXP(xpGain);
        saveState();
        updateHUD();
        renderPairsBoard();

        // Advance Obby platform runner
        if (session.index + 1 < session.words.length) {
          session.index++;
          renderObbyTrack("hop");
        } else {
          renderObbyTrack("hop");
        }
        document.getElementById("stage-progress-pill").textContent = `${Math.min(pairsState.batchStart + pairsState.matched.size, session.words.length)} / ${session.words.length}`;

        // Board complete?
        if (pairsState.matched.size >= pairsState.items.length) {
          triggerCorrect67Burst(session.streak);
          setTimeout(() => {
            if (pairsState.batchStart === 0 && session.words.length > 5) {
              session.index = 5;
              initPairsBoard();
              renderObbyTrack("idle");
            } else {
              finishStageCheckpoint();
            }
          }, 520);
        }
      } else {
        session.mistakes = (session.mistakes || 0) + 1;
        session.streak = 0;
        setFever(false);
        Sound.cry();
        animateMascots("67-cry");
        renderObbyTrack("oof");
        updateHUD();
        renderPairsBoard();
        const pairsWrap = document.getElementById("pairs-area");
        if (pairsWrap) {
          pairsWrap.classList.remove("stage-cam-shake");
          void pairsWrap.offsetWidth;
          pairsWrap.classList.add("stage-cam-shake");
        }
      }
    }

    /* =========================================================================
       DUOLINGO WORD BANK SENTENCE BUILDER (EVERY WORD BRICK SPEAKS ON TAP!)
       ========================================================================= */
    function initSentenceBuilder(w, sent) {
      const targetTokens = sent.en.split(/\s+/).filter(Boolean);
      const distractorPool = ["always", "never", "quickly", "happy", "small", "blue", "under", "maybe"]
        .filter(d => !targetTokens.some(t => t.toLowerCase() === d.toLowerCase()))
        .toSorted(() => Math.random() - 0.5)
        .slice(0, 2);
      const bank = [...targetTokens, ...distractorPool]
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
        slotsEl.innerHTML = `<span class="text-xs font-bold xp-meta-text self-center select-none">Tap English words below to assemble the sentence...</span>`;
      } else {
        slotsEl.innerHTML = sentenceState.pickedIds.map((id, pos) => {
          const tok = sentenceState.bank.find(b => b.id === id);
          const safeWord = escapeHtmlAttr(tok.word);
          return `<button type="button" onclick="unpickSentenceWord(${pos}, '${safeWord}', this)" class="duo-bank-brick is-placed">
            <span>${safeWord}</span>
            <span class="duo-wave" aria-hidden="true"><i></i><i></i><i></i></span>
          </button>`;
        }).join("");
      }

      bankEl.innerHTML = sentenceState.bank.map(item => {
        const used = pickedSet.has(item.id);
        const safeWord = escapeHtmlAttr(item.word);
        return `<button type="button" ${used ? "disabled" : ""} onclick="pickSentenceWord(${item.id}, '${safeWord}', this)" class="duo-bank-brick ${used ? "is-used" : ""}">
          <span>${safeWord}</span>
          <span class="duo-wave" aria-hidden="true"><i></i><i></i><i></i></span>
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
      const attempt = sentenceState.pickedIds
        .map(id => sentenceState.bank.find(b => b.id === id)?.word || "")
        .join(" ")
        .trim()
        .toLowerCase();
      const target = sentenceState.targetTokens.join(" ").trim().toLowerCase();
      if (attempt === target) {
        trackQuestProgress("spell_pro", 1);
        Sound.speak(sentenceState.sent.en, { trackQuest: true });
        onCorrect(sentenceState.wordObj, document.getElementById("sentence-slots"), { skipAutoSpeak: true });
      } else {
        onWrong();
      }
    }

    /* =========================================================================
       LUAU BLOCK SPELL (REMOVABLE SLOTS + AUDIO HINT)
       ========================================================================= */
    function initSpell(word) {
      spellInput = [];
      const letters = Array.from(word.replace(/\s+/g, "")).toSorted(() => Math.random() - 0.5);
      document.getElementById("spell-slots").replaceChildren();
      document.getElementById("spell-letters").innerHTML = letters.map((ch, i) => `
        <button type="button" id="sp-${i}" onclick="pickLetter(${i}, '${escapeHtmlAttr(ch)}')" class="rblx-btn btn-rblx-yellow w-11 h-11 text-lg uppercase">${escapeHtmlAttr(ch)}</button>
      `).join("");
    }

    function renderSpellSlots() {
      const tray = document.getElementById("spell-slots");
      if (!spellInput.length) {
        tray.replaceChildren();
        return;
      }
      tray.innerHTML = spellInput.map((x, slotIdx) => `
        <button type="button" onclick="unpickLetter(${slotIdx})" title="Tap to remove letter" class="w-10 h-10 rounded-xl bg-slate-900 text-amber-300 border-2 border-slate-900 font-display font-bold text-lg flex items-center justify-center uppercase shadow-sm hover:bg-rose-600 hover:text-white transition-colors cursor-pointer">${escapeHtmlAttr(x.ch)}</button>
      `).join("");
    }

    function pickLetter(idx, ch) {
      if (session && session.answered) return;
      const btn = document.getElementById(`sp-${idx}`);
      if (!btn || btn.disabled) return;
      btn.disabled = true;
      btn.classList.add("opacity-35");
      spellInput.push({ idx, ch });
      Sound.jump();
      renderSpellSlots();
    }

    function unpickLetter(slotIdx) {
      if (session && session.answered) return;
      const removed = spellInput.splice(slotIdx, 1)[0];
      if (removed) {
        const btn = document.getElementById(`sp-${removed.idx}`);
        if (btn) {
          btn.disabled = false;
          btn.classList.remove("opacity-35");
        }
      }
      renderSpellSlots();
    }

    function clearSpell() {
      if (session && session.answered) return;
      const w = session.words[session.index];
      initSpell(w.en);
    }

    function checkSpell() {
      if (session.answered) return;
      const w = session.words[session.index];
      const target = w.en.replace(/\s+/g, "").toLowerCase();
      const attempt = spellInput.map(x => x.ch).join("").toLowerCase();
      if (attempt === target) {
        trackQuestProgress("spell_pro", 1);
        Sound.speak(w.en);
        onCorrect(w);
      } else {
        onWrong();
      }
    }

    function onCorrect(w, el = null, opts = {}) {
      session.answered = true;
      session.correct++;
      session.streak++;
      state.mastered[w.en] = (state.mastered[w.en] || 0) + 1;
      trackQuestProgress("obby_runner", 1);

      if (session.streak === 6 || session.streak === 7) {
        if (!isFever) {
          setFever(true);
          state.feverCount++;
          trackQuestProgress("fever_hype", 1);
          Sound.hype();
          if (!opts.skipAutoSpeak) Sound.speak("Six! Seven! Fever!");
          setSpeech(t("feverMsg"));
          addRobloxChat("System", "6-7 FEVER MODE ACTIVATED (2x XP & BUX)", "text-fuchsia-400");
        }
      } else {
        const list = (I18N[state.lang] && I18N[state.lang].happy67) || I18N.both.happy67;
        setSpeech(list[Math.floor(Math.random() * list.length)]);
      }

      const mult = isFever ? 2 : 1;
      const b1Bonus = w.cefr === "B1" ? 10 : 0;
      const buxGain = (15 + (w.cefr === "B1" ? 5 : 0)) * mult;
      const xpGain = (25 + b1Bonus) * mult;
      session.buxEarned += buxGain;
      session.xpEarned += xpGain;
      state.bux += buxGain;

      Sound.sixSeven();
      Sound.combo(session.streak);
      animateMascots("67-happy");
      triggerCorrect67Burst(session.streak);
      renderObbyTrack("hop");
      addRobloxChat("You", `/e 67 — "${w.en}" (+${xpGain} XP)`, "text-emerald-400");

      const rect = el ? el.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight * 0.45, width: 0 };
      const px = rect.left + rect.width / 2, py = rect.top;
      spawnCubes(px, py, isFever ? 28 : 16, ["6", "7"]);
      floatPopup(`+${buxGain} BUX`, "#fde047", px - 24, py);
      floatPopup(`+${xpGain} XP`, "#4ade80", px + 38, py - 18);

      const sent = buildWordSentence(w);
      const banner = document.getElementById("example-banner");
      document.getElementById("example-text").innerHTML = `
        <div>${renderSpeakableWords(w.en, "duo-word-inline text-emerald-700 dark:text-emerald-300")} <span class="opacity-50 mx-1.5">—</span> <span>VN: ${escapeHtmlAttr(w.vi)}</span> <span class="opacity-40 mx-1.5">|</span> <span>TR: ${escapeHtmlAttr(w.tr)}</span></div>
        <div class="mt-1 text-xs font-bold opacity-85">${renderSpeakableWords(sent.en, "duo-word-sm")}</div>
      `;
      banner.classList.remove("hidden");
      document.getElementById("next-wrap").classList.remove("hidden");

      addXP(xpGain);
      saveState();
      updateHUD();
    }

    function onWrong() {
      session.answered = true;
      const wrongWord = session && session.words ? session.words[session.index] : null;
      session.mistakes = (session.mistakes || 0) + 1;
      session.streak = 0;
      setFever(false);
      Sound.cry();
      animateMascots("67-cry");
      renderObbyTrack("oof");
      triggerWrongOofBurst(wrongWord);
      document.getElementById("next-wrap")?.classList.remove("hidden");
      addRobloxChat("You", "/e cry — Wrong answer, wiping tears...", "text-sky-300");
      updateHUD();
      const list = (I18N[state.lang] && I18N[state.lang].oofMsg) || I18N.both.oofMsg;
      setSpeech(list[Math.floor(Math.random() * list.length)]);
    }

    function finishStageCheckpoint() {
      document.getElementById("game-stage").classList.add("hidden");
      document.getElementById("stage-complete").classList.remove("hidden");

      const total = Math.max(1, session.words.length);
      const effectiveScore = gameMode === "pairs"
        ? Math.max(1, total - (session.mistakes || 0))
        : session.correct;
      const ratio = effectiveScore / total;
      const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
      if (session.groupId !== "MIXED") {
        state.stageStars[session.groupId] = Math.max(state.stageStars[session.groupId] || 0, stars);
      }
      const clearBonusXP = 50;
      session.xpEarned += clearBonusXP;

      document.getElementById("stage-stars-display").innerHTML = renderStarTrioSVG(stars, "w-9 h-9");
      document.getElementById("stage-summary").textContent = `Completed ${session.words.length} words • Earned +${session.buxEarned} BloxBux & +${session.xpEarned} XP`;

      const recapEl = document.getElementById("stage-words-recap");
      if (recapEl) {
        recapEl.innerHTML = session.words.map(w =>
          `<span class="recap-word-pill">${w.emoji} ${renderSpeakableWords(w.en, "duo-word-sm")}</span>`
        ).join("");
      }

      Sound.crate();
      animateMascots("67-happy");
      addRobloxChat("Server", `Checkpoint cleared (${stars}/3 stars) +${clearBonusXP} XP`, "text-amber-300");
      spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.4, 36, ["6", "7"]);
      addXP(clearBonusXP);
      renderStages();
    }

    function nextQuestion() {
      if (session.index + 1 >= session.words.length) {
        finishStageCheckpoint();
      } else {
        session.index++;
        renderQuestion();
      }
    }

    function speakCurrentWord(slow = false, btnEl = null) {
      if (session && session.words[session.index]) {
        const w = session.words[session.index];
        const textToSpeak = gameMode === "sentence" ? buildWordSentence(w).en : w.en;
        Sound.speak(textToSpeak, { slow, triggerEl: btnEl, trackQuest: true });
      }
    }

    /* =========================================================================
       7. ARTICULATED ROBLOX R6 "6-7" GESTURE, OOF! RAGDOLL & EMOTES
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

      let duration = 1950;

      if (type === "67-happy" || type === "dance67" || type === "joy") {
        rig.classList.add("state-67-happy");
        setHeroFace("happy");
        setHeroHP(100);
        duration = 1950;
      } else if (type === "67-cry" || type === "cry") {
        rig.classList.add("state-67-cry");
        setHeroFace("cry");
        setHeroHP(40);
        duration = 2100;
        setTimeout(() => {
          setHeroHP(100);
        }, 1750);
      } else if (type === "67-fail" || type === "dizzy" || type === "oof") {
        rig.classList.add("state-67-fail");
        setHeroFace("fail");
        setHeroHP(0);
        duration = 1400;
        setTimeout(() => {
          setHeroHP(100);
          showForcefield(1250);
          Sound.respawn();
        }, 1050);
      } else if (type === "dance") {
        rig.classList.add("state-dance");
        setHeroFace("hype");
        duration = 1900;
      } else if (type === "cheer") {
        rig.classList.add("state-cheer");
        setHeroFace("happy");
        duration = 1800;
      } else if (type === "wave") {
        rig.classList.add("state-wave");
        setHeroFace("happy");
        duration = 1150;
      } else if (type === "flip") {
        rig.classList.add("state-flip");
        setHeroFace("hype");
        duration = 920;
      } else if (type === "levelup") {
        rig.classList.add("state-levelup");
        setHeroFace("happy");
        showForcefield(1800);
        duration = 1550;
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
        const list = (I18N[state.lang] && I18N[state.lang].happy67) || I18N.both.happy67;
        setSpeech(list[Math.floor(Math.random() * list.length)]);
        addRobloxChat("You", "/e 67 — SIX-SEVEN!", "text-amber-300");
        return;
      }

      if (emoteName === "cry" || emoteName === "oof") {
        Sound.cry();
        animateMascots("67-cry");
        triggerWrongOofBurst(null);
        const list = (I18N[state.lang] && I18N[state.lang].oofMsg) || I18N.both.oofMsg;
        setSpeech(list[Math.floor(Math.random() * list.length)]);
        addRobloxChat("You", "/e cry — Crying rivers on SpawnLocation!", "text-sky-300");
        return;
      }

      Sound.emote();
      animateMascots(emoteName);
      const labels = {
        dance: "/e dance — Studio R6 groove activated.",
        cheer: "/e cheer — Ready for the next Obby stage!",
        wave:  "/e wave — Greeting the server lobby.",
        flip:  "/e flip — Clean 360 Tower of Hell backflip!"
      };
      setSpeech(labels[emoteName] || "Roblox Emote");
      addRobloxChat("You", `/e ${emoteName}`, "text-sky-400");
      spawnCubes(window.innerWidth * 0.32, 180, 14, ["6", "7"]);
    }

    function trigger67Hype() {
      playEmote("67");
    }

    function triggerLevelUpCelebration(newLevel, bonusBux, rank) {
      Sound.levelUp();
      animateMascots("levelup");
      addRobloxChat("Server", `LEVEL UP! Lv.${newLevel} ${rank.title}`, "text-amber-300");
      const layer = document.getElementById("answer-fx-layer");
      const overlay = document.createElement("div");
      overlay.className = "fx-levelup-overlay";
      overlay.innerHTML = `
        <div class="fx-levelup-card">
          <div class="text-4xl mb-2">${rank.icon}</div>
          <div class="font-mono font-bold text-xs uppercase tracking-widest text-emerald-600">${t("levelUpTitle")}</div>
          <div class="font-display font-bold text-2xl sm:text-3xl mt-1">Level ${newLevel} • ${escapeHtmlAttr(rank.title)}</div>
          <div class="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-slate-900 text-amber-300 font-mono font-bold text-sm">+${bonusBux} BloxBux Bonus</div>
        </div>
      `;
      layer.appendChild(overlay);
      spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.45, 48, ["6", "7"]);
      showToast(`Level ${newLevel} Unlocked (${rank.title}) • +${bonusBux} BloxBux`);
      setTimeout(() => overlay.remove(), 2450);
    }

    function triggerCorrect67Burst(streak = 1) {
      const layer = document.getElementById("answer-fx-layer");
      const ring = document.createElement("div");
      ring.className = "fx-67-ring";
      const stamp = document.createElement("div");
      stamp.className = "fx-67-stamp";
      stamp.innerHTML = `
        <div class="fx-67-tile fx-67-tile-6">6</div>
        <div class="fx-67-tile fx-67-tile-7">7</div>
        ${streak >= 2 ? `<div class="pl-1 pr-1.5 text-left"><div class="text-[10px] font-mono uppercase tracking-wider text-slate-400 leading-none">Combo</div><div class="font-display font-bold text-base text-amber-300 leading-tight">x${streak}</div></div>` : ""}
      `;
      layer.appendChild(ring);
      layer.appendChild(stamp);
      setTimeout(() => { ring.remove(); stamp.remove(); }, 920);
    }

    function triggerWrongOofBurst(correctWord = null) {
      const layer = document.getElementById("answer-fx-layer");
      const stageEl = document.getElementById("game-stage");
      if (stageEl && !stageEl.classList.contains("hidden")) {
        stageEl.classList.remove("stage-cam-shake");
        void stageEl.offsetWidth;
        stageEl.classList.add("stage-cam-shake");
      }
      const vig = document.createElement("div");
      vig.className = "fx-oof-vignette";
      const banner = document.createElement("div");
      banner.className = "fx-oof-banner";
      banner.textContent = state.lang === "tr" ? "ÜHÜÜ! 😭" : state.lang === "vi" ? "HU HU! 😭" : "BOOO-HOO! 😭";
      layer.appendChild(vig);
      layer.appendChild(banner);
      spawnCubes(window.innerWidth * 0.32, window.innerHeight * 0.25, 16, ["💧"]);
      setTimeout(() => { vig.remove(); banner.remove(); }, 950);

      if (correctWord) {
        revealAllChoiceEnglishChips();
        const sent = buildWordSentence(correctWord);
        const b = document.getElementById("example-banner");
        document.getElementById("example-text").innerHTML = `
          <div><span class="text-rose-600 font-black mr-1">Answer:</span> ${renderSpeakableWords(correctWord.en, "duo-word-inline")} <span class="opacity-50 mx-1.5">—</span> <span>VN: ${escapeHtmlAttr(correctWord.vi)}</span> <span class="opacity-40 mx-1.5">|</span> <span>TR: ${escapeHtmlAttr(correctWord.tr)}</span></div>
          <div class="mt-1 text-xs font-bold opacity-85">${renderSpeakableWords(sent.en, "duo-word-sm")}</div>
        `;
        b.classList.remove("hidden");
      }
    }

    function setFever(on) {
      isFever = on;
      document.body.classList.toggle("fever-mode", on);
      document.getElementById("fever-banner").classList.toggle("hidden", !on);
    }
