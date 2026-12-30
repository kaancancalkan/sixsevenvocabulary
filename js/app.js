    let currentView = "path";
    let prevHudValues = { bux: null, xp: null, streak: null, level: null };

    function openImportModal() {
      const dlg = document.getElementById("import-modal");
      if (dlg && typeof dlg.showModal === "function") {
        if (!dlg.open) dlg.showModal();
      } else if (dlg) {
        dlg.setAttribute("open", "");
      }
    }

    function normalizeViewName(name) {
      if (name === "map") return "path";
      if (name === "import") return "library";
      return name;
    }

    function applyViewDOM(rawName) {
      if (rawName === "import") {
        applyViewDOM("library");
        openImportModal();
        return;
      }
      const name = normalizeViewName(rawName);
      if (currentView === "game" && name !== "game") {
        if (typeof stopSpeedrunTimer === "function") stopSpeedrunTimer();
        if (typeof persistCurrentSession === "function") persistCurrentSession();
        if (typeof clearCenterDuoOverlay === "function") clearCenterDuoOverlay();
        particles = [];
      }
      currentView = name;
      document.body?.classList.toggle("in-lesson", name === "game");
      if (typeof LevelCache !== "undefined") LevelCache.setPrefs({ lastView: name });
      ["path", "arcade", "game", "flashcards", "library", "shop"].forEach(v => {
        document.getElementById(`view-${v}`)?.classList.toggle("hidden", v !== name);
      });
      const activeNav = name === "game"
        ? (typeof session === "object" && session && session.kind === "arcade" ? "arcade" : "path")
        : name;
      ["path", "arcade", "flashcards", "library", "shop"].forEach(n => {
        const tab = document.getElementById(`nav-${n}`);
        if (tab) tab.classList.toggle("is-active", n === activeNav);
      });
      if (name === "path" && typeof renderStages === "function") renderStages();
      if (name === "arcade" && typeof populateArcadeUnits === "function") populateArcadeUnits();
      if (name === "flashcards") { populateFlashcardWorlds(); initFlashcardDeck(); }
      if (name === "library") { populateLibraryGroups(); renderLibrary(); }
      if (name === "shop") renderShop();
      enforceSingleFooter();
    }

    function openView(rawName) {
      const name = normalizeViewName(rawName);
      if (rawName === "import") {
        applyViewDOM("import");
        return;
      }
      const focusTarget = () => {
        const panel = document.getElementById(`view-${name}`);
        if (panel) panel.focus({ preventScroll: true });
      };
      const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (!document.startViewTransition || prefersReduced || currentView === name) {
        applyViewDOM(name);
        focusTarget();
        return;
      }
      const transition = document.startViewTransition(() => applyViewDOM(name));
      transition.finished.finally(focusTarget);
    }

    function setLang(l) {
      const safeLang = l === "tr" ? "tr" : "vi";
      state.lang = safeLang;
      if (document.documentElement) document.documentElement.lang = safeLang;
      ["vi", "tr"].forEach(k => {
        const b = document.getElementById(`lang-${k}`);
        if (b) b.classList.toggle("is-active", k === safeLang);
      });
      document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
      const searchInput = document.getElementById("lib-search");
      if (searchInput) searchInput.placeholder = t("libSearchPlaceholder");
      const typingInput = document.getElementById("typing-input");
      if (typingInput) typingInput.placeholder = t("typingPlaceholder");
      setSpeech(t("welcome"));
      syncThemeIcon();
      updateHUD();
      saveState();
      if (window.CloudSync) window.CloudSync.updateUI();
      if (typeof renderStages === "function") renderStages();
      if (typeof populateArcadeUnits === "function") populateArcadeUnits();
      if (typeof populateFlashcardWorlds === "function") populateFlashcardWorlds();
      if (typeof populateLibraryGroups === "function") populateLibraryGroups();
      if (currentView === "flashcards" && fcDeck.length) renderFlashcard();
      if (currentView === "library") renderLibrary();
      if (currentView === "shop" && typeof renderShop === "function") renderShop();
      if (document.getElementById("quests-modal")?.open && typeof renderQuestsDialogBody === "function") {
        renderQuestsDialogBody();
      }
      if (currentView === "game" && session) {
        if (typeof updateActiveStageTitle === "function") updateActiveStageTitle();
        if (!session.answered) {
          renderQuestion();
        } else if (typeof refreshFeedbackDrawerLanguage === "function") {
          refreshFeedbackDrawerLanguage();
        }
      }
    }

    /* =========================================================================
       LIGHT-BY-DEFAULT / WARM CHARCOAL DARK COLOR SCHEME TOGGLE (ZERO FOUC)
       ========================================================================= */
    function getRenderedScheme() {
      let stored = null;
      try { stored = localStorage.getItem("color-scheme"); } catch {}
      return stored === "dark" ? "dark" : "light";
    }

    function syncThemeIcon() {
      const isDark = getRenderedScheme() === "dark";
      const moonEl = document.getElementById("theme-icon-moon");
      const sunEl = document.getElementById("theme-icon-sun");
      const btn = document.getElementById("theme-btn");
      if (document.documentElement) {
        if (isDark) document.documentElement.dataset.theme = "dark";
        else delete document.documentElement.dataset.theme;
      }
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) themeMeta.content = isDark ? "#1b1917" : "#f6f4ee";
      if (moonEl) moonEl.classList.toggle("hidden", isDark);
      if (sunEl) sunEl.classList.toggle("hidden", !isDark);
      if (btn) {
        const label = isDark
          ? (state.lang === "tr" ? "Açık tema" : "Giao diện sáng")
          : (state.lang === "tr" ? "Koyu tema" : "Giao diện tối");
        btn.setAttribute("aria-label", label);
      }
    }

    function toggleColorScheme() {
      const target = getRenderedScheme() === "dark" ? "light" : "dark";
      const meta = document.querySelector('meta[name="color-scheme"]');
      try {
        if (target === "light") localStorage.removeItem("color-scheme");
        else localStorage.setItem("color-scheme", "dark");
      } catch {}
      if (meta) meta.content = target;
      syncThemeIcon();
    }

    window.addEventListener("storage", e => {
      if (e.key === "color-scheme") {
        const meta = document.querySelector('meta[name="color-scheme"]');
        if (meta) meta.content = e.newValue === "dark" ? "dark" : "light";
        syncThemeIcon();
      }
    });

    function syncMuteIcon() {
      const onEl = document.getElementById("mute-icon-on");
      const offEl = document.getElementById("mute-icon-off");
      if (onEl && offEl) {
        onEl.classList.toggle("hidden", state.muted);
        offEl.classList.toggle("hidden", !state.muted);
      }
    }

    function toggleMute() {
      state.muted = !state.muted;
      syncMuteIcon();
      if (state.muted && typeof Sound.stopSpeech === "function") Sound.stopSpeech();
      saveState();
    }

    function syncAnimIcon() {
      const enabled = state.animationsEnabled !== false;
      const label = t("animBtnLabel");
      for (const [btnId, onId, offId] of [
        ["anim-btn", "anim-icon-on", "anim-icon-off"],
        ["lesson-anim-btn", "lesson-anim-icon-on", "lesson-anim-icon-off"]
      ]) {
        const btn = document.getElementById(btnId);
        const onEl = document.getElementById(onId);
        const offEl = document.getElementById(offId);
        if (onEl && offEl) {
          onEl.classList.toggle("hidden", !enabled);
          offEl.classList.toggle("hidden", enabled);
        }
        if (btn) {
          btn.setAttribute("aria-pressed", String(enabled));
          btn.setAttribute("aria-label", label);
          btn.title = label;
          btn.classList.toggle("is-anim-off", !enabled);
        }
      }
      document.body?.classList.toggle("animations-disabled", !enabled);
    }

    function toggleAnimations() {
      state.animationsEnabled = state.animationsEnabled === false;
      syncAnimIcon();
      if (!state.animationsEnabled) {
        if (typeof clearCenterDuoOverlay === "function") clearCenterDuoOverlay();
        particles = [];
      }
      saveState();
      showToast(state.animationsEnabled ? t("animOnToast") : t("animOffToast"));
    }

    function exportProgressBackup() {
      const payload = {
        schemaVersion: 4,
        exportedAt: new Date().toISOString(),
        state,
        levelCache: typeof LevelCache !== "undefined" ? LevelCache.load() : null
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `sixseven-vocab-backup-${getTodayStr()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      const stEl = document.getElementById("backup-status");
      if (stEl) stEl.textContent = t("backupExportedToast");
      showToast(t("backupExportedToast"));
    }

    function applyProgressBackupObject(parsed) {
      if (!parsed || typeof parsed !== "object") return false;
      const incomingState = parsed.state && typeof parsed.state === "object" ? parsed.state : parsed;
      if (typeof incomingState.bux !== "number" && typeof incomingState.xp !== "number" && !incomingState.wordProgress && !incomingState.lessonProgress) {
        return false;
      }
      const migrated = typeof migrateSavedStateToV4 === "function" ? migrateSavedStateToV4(incomingState) : incomingState;
      if (migrated.lang === "both" || (migrated.lang !== "vi" && migrated.lang !== "tr")) {
        migrated.lang = "vi";
      }
      state = { ...state, ...migrated };
      if (parsed.levelCache && typeof parsed.levelCache === "object" && typeof LevelCache !== "undefined") {
        const sanitized = typeof sanitizeLevelCacheToV4 === "function" ? sanitizeLevelCacheToV4(parsed.levelCache) : parsed.levelCache;
        LevelCache.save(sanitized);
      }
      saveState();
      setLang(state.lang);
      updateHUD();
      renderStages();
      renderMascotGear();
      return true;
    }

    function importProgressBackup(ev) {
      const file = ev?.target?.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = e => {
        const stEl = document.getElementById("backup-status");
        try {
          const parsed = JSON.parse(String(e.target?.result || ""));
          if (!applyProgressBackupObject(parsed)) throw new Error("Invalid schema");
          if (stEl) stEl.textContent = t("backupImportedToast");
          showToast(t("backupImportedToast"));
        } catch {
          if (stEl) stEl.textContent = t("backupInvalidToast");
          showToast(t("backupInvalidToast"));
        }
      };
      reader.readAsText(file);
    }

    function bumpHudChip(el) {
      const chip = el?.closest(".hud-stat-chip");
      if (!chip) return;
      chip.classList.remove("hud-bump");
      void chip.offsetWidth;
      chip.classList.add("hud-bump");
    }

    function updateHUD() {
      const info = getLevelInfo(state.xp);
      const buxEl = document.getElementById("hud-bux");
      const xpEl = document.getElementById("hud-xp");
      const streakEl = document.getElementById("hud-streak");
      const lvEl = document.getElementById("hud-level");
      const curStreak = Number(state.daily?.streak) || 1;

      if (buxEl) {
        buxEl.textContent = state.bux.toLocaleString();
        if (prevHudValues.bux !== null && state.bux > prevHudValues.bux) bumpHudChip(buxEl);
      }
      if (xpEl) {
        xpEl.textContent = state.xp.toLocaleString();
        if (prevHudValues.xp !== null && state.xp > prevHudValues.xp) bumpHudChip(xpEl);
      }
      if (streakEl) {
        streakEl.textContent = curStreak;
        if (prevHudValues.streak !== null && curStreak > prevHudValues.streak) bumpHudChip(streakEl);
      }

      prevHudValues = { bux: state.bux, xp: state.xp, streak: curStreak, level: info.level };

      const badgeEl = document.getElementById("xp-rank-badge");
      const fillEl = document.getElementById("xp-progress-fill");
      const textEl = document.getElementById("xp-progress-text");

      if (lvEl) lvEl.textContent = info.level;
      if (badgeEl) badgeEl.textContent = `${t("levelLabel")} ${info.level}`;
      if (fillEl) fillEl.style.width = `${info.progressPct}%`;
      const xpLabel = `${info.xpInLevel.toLocaleString()} / ${info.xpNeeded.toLocaleString()} XP`;
      if (textEl) textEl.textContent = xpLabel;
    }

    function setSpeech(msg) {
      const el = document.getElementById("mascot-speech");
      if (el) el.textContent = msg;
    }

    function showToast(msg) {
      const div = document.createElement("div");
      div.className = "studio-toast";
      div.textContent = msg;
      document.getElementById("toast-layer").appendChild(div);
      setTimeout(() => {
        div.classList.add("is-leaving");
        setTimeout(() => div.remove(), 220);
      }, 2700);
    }

    function floatPopup(text, color, x, y) {
      if (state.animationsEnabled === false) return;
      const el = document.createElement("div");
      el.className = "float-popup";
      el.style.color = color;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.textContent = text;
      document.getElementById("popup-layer").appendChild(el);
      setTimeout(() => el.remove(), 900);
    }

    /* Canvas 60fps Studded Brick Particle Engine */
    const fxCanvas = document.getElementById("fx-canvas");
    const fxCtx = fxCanvas.getContext("2d");
    let particles = [];
    function resizeCanvas() { fxCanvas.width = window.innerWidth; fxCanvas.height = window.innerHeight; }
    window.addEventListener("resize", resizeCanvas);

    function spawnCubes(x, y, count = 20, symbols = null) {
      if (state.animationsEnabled === false || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
      const colors = ["#fde047", "#22c55e", "#38bdf8", "#a855f7", "#fb923c"];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.5 + Math.random() * 6.5;
        particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 3.2,
          size: 8 + Math.random() * 8,
          color: colors[i % colors.length],
          sym: symbols ? symbols[i % symbols.length] : null,
          life: 1,
          rot: Math.random() * 6,
          vrot: (Math.random() - 0.5) * 0.2
        });
      }
    }

    function animateFX() {
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      if (particles.length) {
        particles = particles.filter(p => p.life > 0.02);
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.25;
          p.vx *= 0.985;
          p.rot += p.vrot;
          p.life -= 0.022;
          fxCtx.save();
          fxCtx.globalAlpha = Math.max(0, p.life);
          fxCtx.translate(p.x, p.y);
          fxCtx.rotate(p.rot);
          if (p.sym) {
            fxCtx.font = `700 ${Math.round(p.size + 8)}px Fredoka, sans-serif`;
            fxCtx.fillStyle = p.color;
            fxCtx.strokeStyle = "#0f172a";
            fxCtx.lineWidth = 3;
            fxCtx.strokeText(p.sym, 0, 0);
            fxCtx.fillText(p.sym, 0, 0);
          } else {
            const half = p.size / 2;
            fxCtx.fillStyle = p.color;
            fxCtx.strokeStyle = "#0f172a";
            fxCtx.lineWidth = 2;
            fxCtx.fillRect(-half, -half, p.size, p.size);
            fxCtx.strokeRect(-half, -half, p.size, p.size);
            fxCtx.fillStyle = "rgba(255,255,255,0.35)";
            fxCtx.fillRect(-half + 2, -half + 2, p.size - 4, 3);
          }
          fxCtx.restore();
        }
      }
      requestAnimationFrame(animateFX);
    }

    /* Keyboard Shortcuts (1-4 answer, Enter submit typing or continue, R normal audio, S slow turtle audio) */
    document.addEventListener("keydown", e => {
      if (document.getElementById("quests-modal")?.open || document.getElementById("cloud-modal")?.open || document.getElementById("import-modal")?.open) return;

      if (e.target.id === "typing-input") {
        if (e.key === "Enter" && currentView === "game" && session) {
          e.preventDefault();
          if (session.answered) nextQuestion();
          else if (typeof checkTypingAnswer === "function") checkTypingAnswer();
        }
        return;
      }

      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;

      const keyLower = e.key.toLowerCase();
      if (currentView === "game") {
        if (session && !session.answered && ["1", "2", "3", "4"].includes(e.key)) {
          const blitzArea = document.getElementById("blitz-area");
          if (blitzArea && !blitzArea.classList.contains("hidden")) {
            const btns = blitzArea.querySelectorAll(".choice-answer-btn");
            const b = btns[Number(e.key) - 1];
            if (b) b.click();
          }
        } else if (e.key === "Enter" && session && session.answered) {
          e.preventDefault();
          nextQuestion();
        } else if (keyLower === "r") {
          speakCurrentWord(false);
        } else if (keyLower === "s") {
          speakCurrentWord(true);
        }
      } else if (currentView === "flashcards") {
        if (e.code === "Space") { e.preventDefault(); flipFlashcard(); }
        else if (e.key === "ArrowLeft") flashcardAction("again");
        else if (e.key === "ArrowRight") flashcardAction("gotit");
        else if (keyLower === "r") speakFlashcard(false);
        else if (keyLower === "s") speakFlashcard(true);
      }
    });

    /* Single Footer DOM Guard */
    function enforceSingleFooter() {
      const yearEl = document.getElementById("footer-year");
      if (yearEl) yearEl.textContent = String(new Date().getFullYear());
      const footers = document.querySelectorAll("footer#footer, footer");
      footers.forEach((f, idx) => { if (idx > 0) f.remove(); });
    }

    /* Flush mid-level local cache & Firebase Cloud sync cleanly on tab close / mobile backgrounding */
    window.addEventListener("pagehide", () => {
      if (typeof persistCurrentSession === "function") persistCurrentSession();
      if (window.CloudSync) window.CloudSync.flush();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        if (typeof persistCurrentSession === "function") persistCurrentSession();
        if (window.CloudSync) window.CloudSync.flush();
      }
    });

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
      syncMuteIcon();
      syncAnimIcon();
      syncThemeIcon();
      renderMascotGear();
      updateHUD();

      // Restore cached level preferences & auto-resume unfinished level if page was reloaded mid-game
      const cachedPrefs = typeof LevelCache !== "undefined" ? LevelCache.load() : null;
      if (cachedPrefs) {
        if (cachedPrefs.gameMode) {
          gameMode = cachedPrefs.gameMode;
          if (typeof syncModeButtons === "function") syncModeButtons(gameMode);
        }
        const cefrSel = document.getElementById("cefr-filter");
        if (cefrSel && cachedPrefs.cefrFilter) cefrSel.value = cachedPrefs.cefrFilter;
      }

      setLang(state.lang);
      renderStages();

      if (cachedPrefs && cachedPrefs.lastView === "game" && typeof LevelCache !== "undefined") {
        const lastSess = LevelCache.getLastActiveSession();
        if (lastSess) {
          const hasLessonProg = lastSess.kind === "lesson" && (
            lastSess.exerciseIndex > 0 ||
            (Array.isArray(lastSess.pairsMatched) && lastSess.pairsMatched.length > 0) ||
            (Number(lastSess.mistakes) || 0) > 0
          );
          const hasArcadeProg = lastSess.kind !== "lesson" && (
            lastSess.index > 0 ||
            (lastSess.pairsMatched && lastSess.pairsMatched.length > 0) ||
            (lastSess.bossState && lastSess.bossState.bossHp < lastSess.bossState.bossMax)
          );
          if (hasLessonProg || hasArcadeProg) {
            resumeLastLevel({ silentResume: true });
          }
        }
      }

      if (window.CloudSync) {
        window.CloudSync.init();
      }

      if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      }
    };
