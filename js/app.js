    let currentView = "map";
    function openView(name) {
      currentView = name;
      ["map", "game", "flashcards", "library", "shop", "import"].forEach(v => {
        document.getElementById(`view-${v}`).classList.toggle("hidden", v !== name);
      });
      if (name === "flashcards") { populateFlashcardWorlds(); initFlashcardDeck(); }
      if (name === "library") { populateLibraryGroups(); renderLibrary(); }
      if (name === "shop") renderShop();
      enforceSingleFooter();
    }

    function setLang(l) {
      state.lang = l;
      ["vi", "tr", "both"].forEach(k => {
        const b = document.getElementById(`lang-${k}`);
        b.className = `px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-extrabold transition ${k === l ? 'bg-yellow-400 text-slate-900' : 'text-slate-300 hover:text-white'}`;
      });
      document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
      setSpeech(t("welcome"));
      saveState();
      if (currentView === "flashcards" && fcDeck.length) renderFlashcard();
    }

    function toggleMute() {
      state.muted = !state.muted;
      document.getElementById("mute-btn").textContent = state.muted ? "🔇" : "🔊";
      saveState();
    }

    function renderRobloxLeaderboard() {
      const lbEl = document.getElementById("rblx-leaderboard-list");
      if (!lbEl) return;
      const bots = [
        { name: "BaconHair99", xp: 180, isMe: false },
        { name: "NoobMaster67", xp: 520, isMe: false },
        { name: "ObbyQueen_VN", xp: 940, isMe: false },
        { name: "BloxKing_TR", xp: 1450, isMe: false },
        { name: "You (Hero)", xp: state.xp, isMe: true }
      ];
      bots.sort((a, b) => b.xp - a.xp);
      lbEl.innerHTML = bots.slice(0, 4).map((p, idx) => `
        <div class="flex items-center justify-between gap-1 ${p.isMe ? "text-yellow-300 font-black" : "text-slate-200"}">
          <span class="truncate">${idx + 1}. ${p.name}</span>
          <span class="shrink-0 ${p.isMe ? "text-emerald-300" : "text-slate-400"}">${p.xp.toLocaleString()}</span>
        </div>
      `).join("");
    }

    function updateHUD() {
      const info = getLevelInfo(state.xp);
      document.getElementById("hud-bux").textContent = state.bux.toLocaleString();
      document.getElementById("hud-xp").textContent = state.xp.toLocaleString();
      document.getElementById("hud-streak").textContent = session ? session.streak : 0;

      const lvEl = document.getElementById("hud-level");
      const iconEl = document.getElementById("hud-rank-icon");
      const badgeEl = document.getElementById("xp-rank-badge");
      const billboardEl = document.getElementById("r6-billboard-rank");
      const fillEl = document.getElementById("xp-progress-fill");
      const textEl = document.getElementById("xp-progress-text");
      const textDesktopEl = document.getElementById("xp-progress-text-desktop");

      if (lvEl) lvEl.textContent = info.level;
      if (iconEl) iconEl.textContent = info.rank.icon;
      if (badgeEl) badgeEl.textContent = `${info.rank.icon} Lv.${info.level} • ${info.rank.title}`;
      if (billboardEl) billboardEl.textContent = `${info.rank.icon} ${info.rank.title} • Lv.${info.level}`;
      if (fillEl) fillEl.style.width = `${info.progressPct}%`;
      const xpLabel = `${info.xpInLevel.toLocaleString()} / ${info.xpNeeded.toLocaleString()} XP (${info.progressPct}%)`;
      if (textEl) textEl.textContent = xpLabel;
      if (textDesktopEl) textDesktopEl.textContent = xpLabel;

      renderRobloxLeaderboard();
    }

    function setSpeech(msg) { document.getElementById("mascot-speech").textContent = msg; }

    function showToast(msg) {
      const div = document.createElement("div");
      div.className = "px-4 py-2.5 rounded-2xl bg-slate-900 text-yellow-300 border-2 border-yellow-300 font-display font-bold text-xs sm:text-sm shadow-xl";
      div.textContent = msg;
      document.getElementById("toast-layer").appendChild(div);
      setTimeout(() => div.remove(), 3000);
    }

    function floatPopup(text, color, x, y) {
      const el = document.createElement("div");
      el.className = "float-popup";
      el.style.color = color;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.textContent = text;
      document.getElementById("popup-layer").appendChild(el);
      setTimeout(() => el.remove(), 950);
    }

    /* Canvas 60fps Studded Confetti Engine */
    const fxCanvas = document.getElementById("fx-canvas");
    const fxCtx = fxCanvas.getContext("2d");
    let particles = [];
    function resizeCanvas() { fxCanvas.width = window.innerWidth; fxCanvas.height = window.innerHeight; }
    window.addEventListener("resize", resizeCanvas);

    function spawnCubes(x, y, count = 24, symbols = null) {
      const colors = ["#fde047", "#4ade80", "#38bdf8", "#f472b6", "#c084fc", "#fb923c"];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 3 + Math.random() * 8;
        particles.push({
          x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 3,
          size: 8 + Math.random() * 10, color: colors[i % colors.length],
          sym: symbols ? symbols[i % symbols.length] : null,
          life: 1, rot: Math.random() * 6, vrot: (Math.random() - 0.5) * 0.25
        });
      }
    }

    function animateFX() {
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      particles = particles.filter(p => p.life > 0.02);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.24; p.rot += p.vrot; p.life -= 0.018;
        fxCtx.save();
        fxCtx.globalAlpha = p.life;
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        if (p.sym) {
          fxCtx.font = `bold ${p.size + 10}px Fredoka, sans-serif`;
          fxCtx.fillStyle = p.color;
          fxCtx.strokeStyle = "#0f172a";
          fxCtx.lineWidth = 3;
          fxCtx.strokeText(p.sym, 0, 0);
          fxCtx.fillText(p.sym, 0, 0);
        } else {
          fxCtx.fillStyle = p.color;
          fxCtx.strokeStyle = "#0f172a";
          fxCtx.lineWidth = 2;
          fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          fxCtx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size);
        }
        fxCtx.restore();
      });
      requestAnimationFrame(animateFX);
    }

    /* Keyboard Shortcuts */
    document.addEventListener("keydown", e => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (currentView === "game" && gameMode === "blitz" && ["1","2","3","4"].includes(e.key)) {
        const btns = document.querySelectorAll("#blitz-area button");
        const b = btns[Number(e.key) - 1];
        if (b) b.click();
      } else if (currentView === "game" && e.key === "Enter" && session && session.answered) {
        nextQuestion();
      } else if (currentView === "flashcards") {
        if (e.code === "Space") { e.preventDefault(); flipFlashcard(); }
        else if (e.key === "ArrowLeft") flashcardAction("again");
        else if (e.key === "ArrowRight") flashcardAction("gotit");
        else if (e.key.toLowerCase() === "r") speakFlashcard();
      }
    });

    /* Single Footer DOM Guard */
    function enforceSingleFooter() {
      const yearEl = document.getElementById("footer-year");
      if (yearEl) yearEl.textContent = String(new Date().getFullYear());
      const footers = document.querySelectorAll("footer#footer, footer");
      footers.forEach((f, idx) => { if (idx > 0) f.remove(); });
    }

    /* Boot */
    window.onload = async function () {
      loadState();
      buildVocabularyDatabase();
      const customRows = await loadCustomWordsIDB();
      if (customRows.length) rebuildCustomGroups(customRows);
      ensureDailyQuests();
      startMidnightTimer();
      enforceSingleFooter();
      resizeCanvas();
      animateFX();
      setLang(state.lang);
      document.getElementById("mute-btn").textContent = state.muted ? "🔇" : "🔊";
      renderMascotGear();
      updateHUD();
      renderStages();
      if (typeof addRobloxChat === "function") {
        addRobloxChat("Server", "Welcome to ROBLOX 6-7 VOCAB OBBY! 🧱", "text-cyan-300");
        addRobloxChat("NoobMaster67", "Try /e 67 or /e oof! 🙌💀", "text-yellow-300");
      }
    };
