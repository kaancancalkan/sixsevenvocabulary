    let gameMode = "blitz";
    let poolMode = "core";
    let isFever = false;
    let session = null;
    let spellInput = [];

    function setGameMode(m) {
      gameMode = m;
      document.getElementById("mode-blitz").className = `rblx-btn ${m === "blitz" ? "btn-rblx-green" : "btn-rblx-white"} px-3 py-1.5 text-xs sm:text-sm`;
      document.getElementById("mode-spell").className = `rblx-btn ${m === "spell" ? "btn-rblx-green" : "btn-rblx-white"} px-3 py-1.5 text-xs sm:text-sm`;
    }

    function setPoolMode(p) {
      poolMode = p;
      document.getElementById("pool-core").className = `rblx-btn ${p === "core" ? "btn-rblx-blue" : "btn-rblx-white"} px-3 py-1.5 text-xs`;
      document.getElementById("pool-mega").className = `rblx-btn ${p === "mega" ? "btn-rblx-purple" : "btn-rblx-white"} px-3 py-1.5 text-xs`;
      renderStages();
    }

    function renderStages() {
      const pool = getActivePool();
      document.getElementById("total-pool-badge").textContent = pool.length.toLocaleString();
      const allGroups = [...WORLDS, ...CUSTOM_GROUPS];
      document.getElementById("stages-grid").innerHTML = allGroups.map((g, idx) => {
        const count = pool.filter(w => w.groupId === g.id).length;
        return `<button onclick="startStage('${g.id}')" class="rblx-card p-4 text-left hover:-translate-y-1 transition flex flex-col justify-between gap-2 bg-white">
          <div class="flex items-center justify-between w-full">
            <span class="w-11 h-11 rounded-2xl border-2 border-slate-900 flex items-center justify-center text-2xl shadow-sm" style="background:${g.color}22">${g.icon}</span>
            <span class="px-2.5 py-0.5 rounded-full bg-slate-900 text-yellow-300 font-display font-bold text-xs">Stage ${idx + 1}</span>
          </div>
          <div>
            <div class="font-display font-bold text-lg text-slate-900">${g.name}</div>
            <div class="text-xs font-extrabold text-slate-500">${count} words ready</div>
          </div>
        </button>`;
      }).join("");
    }

    function startStage(groupId) {
      const pool = getActivePool();
      let list = groupId === "MIXED" ? pool : pool.filter(w => w.groupId === groupId);
      if (list.length < 4) list = pool;
      const shuffled = [...list].sort(() => Math.random() - 0.5).slice(0, 10);
      const grp = [...WORLDS, ...CUSTOM_GROUPS].find(g => g.id === groupId);

      session = {
        groupId,
        title: groupId === "MIXED" ? "🌈 Mixed All Obby!" : `${grp.icon} ${grp.name}`,
        words: shuffled,
        index: 0,
        correct: 0,
        streak: 0,
        buxEarned: 0,
        xpEarned: 0,
        answered: false
      };
      setFever(false);
      document.getElementById("stage-title").textContent = session.title;
      document.getElementById("game-stage").classList.remove("hidden");
      document.getElementById("stage-complete").classList.add("hidden");
      openView("game");
      renderQuestion();
    }

    function replayStage() { if (session) startStage(session.groupId); }

    function renderObbyTrack(hop = false) {
      const track = document.getElementById("obby-track");
      const colors = ["#ef4444","#f97316","#facc15","#22c55e","#06b6d4","#3b82f6","#8b5cf6","#ec4899","#14b8a6","#eab308"];
      track.innerHTML = Array.from({ length: 10 }, (_, i) => {
        const isHere = i === session.index;
        const passed = i < session.index;
        return `<div class="flex flex-col items-center flex-1 relative">
          ${isHere ? `<div class="text-2xl mb-1 ${hop ? 'mini-hop' : ''}">🧑</div>` : i === 9 ? `<div class="text-xl mb-1">🏁</div>` : `<div class="h-7"></div>`}
          <div class="w-full h-5 rounded-lg border-2 border-slate-900 rblx-stud-bar shadow-sm ${passed ? 'opacity-55' : ''}" style="background-color:${colors[i]}"></div>
        </div>`;
      }).join("");
    }

    function renderQuestion() {
      const w = session.words[session.index];
      session.answered = false;
      document.getElementById("stage-progress-pill").textContent = `${session.index + 1} / ${session.words.length}`;
      document.getElementById("q-cefr").textContent = w.cefr;
      document.getElementById("q-group").textContent = w.groupName;
      document.getElementById("q-emoji").textContent = w.emoji;
      document.getElementById("example-banner").classList.add("hidden");
      document.getElementById("next-wrap").classList.add("hidden");
      renderObbyTrack(false);

      if (gameMode === "blitz") {
        document.getElementById("q-prompt").textContent = w.en;
        document.getElementById("q-hint").textContent = "Pick the right meaning (Keys 1–4)";
        document.getElementById("blitz-area").classList.remove("hidden");
        document.getElementById("spell-area").classList.add("hidden");
        Sound.speak(w.en);

        const distractors = getActivePool().filter(x => x.en !== w.en).sort(() => Math.random() - 0.5).slice(0, 3);
        const options = [w, ...distractors].sort(() => Math.random() - 0.5);
        document.getElementById("blitz-area").innerHTML = options.map((opt, idx) => `
          <button onclick="answerBlitz(this, ${opt.en === w.en})" class="rblx-btn btn-rblx-white p-4 text-left justify-start text-sm sm:text-base">
            <span class="w-7 h-7 rounded-lg bg-slate-900 text-yellow-300 flex items-center justify-center text-xs shrink-0">${idx + 1}</span>
            <span>${formatMeaning(opt)}</span>
          </button>
        `).join("");
      } else {
        document.getElementById("q-prompt").textContent = formatMeaning(w);
        document.getElementById("q-hint").textContent = "Tap the Roblox letter blocks to spell the English word!";
        document.getElementById("blitz-area").classList.add("hidden");
        document.getElementById("spell-area").classList.remove("hidden");
        initSpell(w.en);
      }
    }

    function answerBlitz(btn, isRight) {
      if (session.answered) return;
      const w = session.words[session.index];
      if (isRight) {
        btn.className = "rblx-btn btn-rblx-green p-4 text-left justify-start text-sm sm:text-base";
        onCorrect(w, btn);
      } else {
        btn.className = "rblx-btn btn-rblx-red p-4 text-left justify-start text-sm sm:text-base";
        onWrong();
      }
    }

    function initSpell(word) {
      spellInput = [];
      const letters = word.replace(/\s+/g, "").split("").sort(() => Math.random() - 0.5);
      document.getElementById("spell-slots").innerHTML = "";
      document.getElementById("spell-letters").innerHTML = letters.map((ch, i) => `
        <button id="sp-${i}" onclick="pickLetter(${i}, '${ch.replace(/'/g, "\\'")}')" class="rblx-btn btn-rblx-yellow w-11 h-11 text-lg uppercase">${ch}</button>
      `).join("");
    }
    function pickLetter(idx, ch) {
      const btn = document.getElementById(`sp-${idx}`);
      if (!btn || btn.disabled) return;
      btn.disabled = true;
      btn.classList.add("opacity-40");
      spellInput.push({ idx, ch });
      document.getElementById("spell-slots").innerHTML = spellInput.map(x => `<span class="w-10 h-10 rounded-xl bg-indigo-600 text-white border-2 border-slate-900 font-display font-bold text-lg flex items-center justify-center uppercase">${x.ch}</span>`).join("");
    }
    function clearSpell() {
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
        onCorrect(w);
      } else {
        onWrong();
      }
    }

    function onCorrect(w, el = null) {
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
          Sound.speak("Six! Seven! Fever!");
          setSpeech(t("feverMsg"));
        }
      }

      const mult = isFever ? 2 : 1;
      const buxGain = 15 * mult;
      const xpGain = 25 * mult;
      session.buxEarned += buxGain;
      session.xpEarned += xpGain;
      state.bux += buxGain;
      state.xp += xpGain;

      Sound.jump();
      Sound.combo(session.streak);
      animateMascots("dance67");
      triggerCorrect67Burst(session.streak);
      renderObbyTrack(true);

      const rect = el ? el.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight * 0.45, width: 0 };
      const px = rect.left + rect.width / 2, py = rect.top;
      spawnCubes(px, py, isFever ? 36 : 22, isFever ? ["6", "7"] : null);
      floatPopup(`+${buxGain} BUX!`, "#fde047", px, py);
      floatPopup(`+${xpGain} XP!`, "#4ade80", px + 50, py - 24);

      const banner = document.getElementById("example-banner");
      document.getElementById("example-text").innerHTML = `✅ <strong>${w.en}</strong> — 🇻🇳 ${w.vi} &nbsp;|&nbsp; 🇹🇷 ${w.tr}`;
      banner.classList.remove("hidden");
      document.getElementById("next-wrap").classList.remove("hidden");
      saveState();
      updateHUD();
    }

    function onWrong() {
      const wrongWord = session && session.words ? session.words[session.index] : null;
      session.streak = 0;
      setFever(false);
      Sound.oof();
      animateMascots("dizzy");
      triggerWrongOofBurst(wrongWord);
      updateHUD();
      const list = I18N[state.lang === "tr" ? "tr" : "vi"].oofMsg;
      setSpeech(list[Math.floor(Math.random() * list.length)]);
    }

    function nextQuestion() {
      if (session.index + 1 >= session.words.length) {
        document.getElementById("game-stage").classList.add("hidden");
        document.getElementById("stage-complete").classList.remove("hidden");
        document.getElementById("stage-summary").textContent = `Score: ${session.correct}/${session.words.length} • Earned +${session.buxEarned} 🪙 & +${session.xpEarned} XP!`;
        Sound.crate();
        spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.4, 55, ["6", "7", "🏁", "★"]);
      } else {
        session.index++;
        renderQuestion();
      }
    }

    function speakCurrentWord() {
      if (session && session.words[session.index]) {
        Sound.speak(session.words[session.index].en);
        trackQuestProgress("audio_ear", 1);
      }
    }

    /* =========================================================================
       7. DRAMATIC 6-7 & OOF! ANIMATIONS + CANVAS CONFETTI
       ========================================================================= */
    function animateMascots(type) {
      const a6 = document.getElementById("avatar-6"), a7 = document.getElementById("avatar-7");
      const d6 = document.getElementById("dizzy-6"), d7 = document.getElementById("dizzy-7");
      const f6 = document.getElementById("face-6"), f7 = document.getElementById("face-7");
      a6.classList.remove("r6-joy", "r6-oof", "r6-dance-67", "r6-dizzy-bonk");
      a7.classList.remove("r6-joy", "r6-oof", "r6-dance-67", "r6-dizzy-bonk");
      d6.classList.add("hidden"); d7.classList.add("hidden");
      f6.classList.remove("hidden"); f7.classList.remove("hidden");
      void a6.offsetWidth;
      if (type === "dance67") { a6.classList.add("r6-dance-67"); a7.classList.add("r6-dance-67"); }
      else if (type === "joy") { a6.classList.add("r6-joy"); a7.classList.add("r6-joy"); }
      else if (type === "dizzy") {
        a6.classList.add("r6-dizzy-bonk"); a7.classList.add("r6-dizzy-bonk");
        f6.classList.add("hidden"); f7.classList.add("hidden");
        d6.classList.remove("hidden"); d7.classList.remove("hidden");
        setTimeout(() => {
          d6.classList.add("hidden"); d7.classList.add("hidden");
          f6.classList.remove("hidden"); f7.classList.remove("hidden");
        }, 950);
      }
    }

    function triggerCorrect67Burst(streak = 1) {
      const layer = document.getElementById("answer-fx-layer");
      const burst = document.createElement("div");
      burst.className = "fx-67-overlay";
      burst.innerHTML = `<div class="fx-67-ring"></div><div class="flex items-center gap-3 sm:gap-5"><div class="fx-num-6">6</div><div class="fx-num-7">7</div></div>`;
      layer.appendChild(burst);
      spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.42, 46, ["6", "7", "★", "🙌"]);
      if (streak >= 2) floatPopup(`STREAK x${streak}!`, "#38bdf8", window.innerWidth * 0.5, window.innerHeight * 0.24);
      setTimeout(() => burst.remove(), 980);
    }

    function triggerWrongOofBurst(correctWord = null) {
      const layer = document.getElementById("answer-fx-layer");
      const stageEl = document.getElementById("game-stage");
      if (stageEl) {
        stageEl.classList.remove("stage-cam-shake");
        void stageEl.offsetWidth;
        stageEl.classList.add("stage-cam-shake");
      }
      const vig = document.createElement("div");
      vig.className = "fx-oof-vignette";
      const banner = document.createElement("div");
      banner.className = "fx-oof-banner";
      banner.textContent = "OOF!";
      layer.appendChild(vig);
      layer.appendChild(banner);
      setTimeout(() => { vig.remove(); banner.remove(); }, 1000);

      if (correctWord) {
        const b = document.getElementById("example-banner");
        document.getElementById("example-text").innerHTML = `❌ <strong>${correctWord.en}</strong> — 🇻🇳 ${correctWord.vi} &nbsp;|&nbsp; 🇹🇷 ${correctWord.tr}`;
        b.classList.remove("hidden");
      }
    }

    function trigger67Hype() {
      Sound.hype();
      Sound.speak("Six! Seven!");
      animateMascots("dance67");
      triggerCorrect67Burst(0);
      trackQuestProgress("fever_hype", 1);
      setSpeech("🙌 SIX! SEVEN! Let's crush this Obby!");
    }

    function setFever(on) {
      isFever = on;
      document.body.classList.toggle("fever-mode", on);
      document.getElementById("fever-banner").classList.toggle("hidden", !on);
    }

    /* =========================================================================
       8. 3D COLLECTIBLE BLOX FLASHCARDS
       ========================================================================= */
