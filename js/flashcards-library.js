    let fcDeck = [];
    let fcTotal = 0;
    let fcStreak = 0;
    let fcQuizAnswered = false;

    function populateFlashcardWorlds() {
      const sel = document.getElementById("fc-world");
      if (!sel) return;
      const prevVal = sel.value || "MIXED";
      const all = [{ id: "MIXED", name: t("fcMixedWorlds") }, ...WORLDS, ...CUSTOM_GROUPS];
      sel.innerHTML = all.map(g => `<option value="${g.id}">${g.icon ? g.icon + " " : ""}${escapeHtmlAttr(g.name)}</option>`).join("");
      sel.value = all.some(g => g.id === prevVal) ? prevVal : "MIXED";
    }

    function initFlashcardDeck() {
      const wid = document.getElementById("fc-world")?.value || "MIXED";
      const cefr = document.getElementById("fc-cefr")?.value || "ALL";
      let list = getActivePool(cefr);
      if (wid !== "MIXED") list = list.filter(w => w.groupId === wid);
      if (!list.length) list = getActivePool("ALL");
      fcDeck = list.toSorted(() => Math.random() - 0.5).slice(0, 12);
      fcTotal = fcDeck.length;
      fcStreak = 0;
      fcQuizAnswered = false;
      document.getElementById("fc-stage").classList.remove("hidden");
      document.getElementById("fc-complete-card").classList.add("hidden");
      renderFlashcard();
    }

    function renderFlashcard() {
      const fillEl = document.getElementById("fc-progress-fill");
      const streakEl = document.getElementById("fc-streak-pill");
      if (streakEl) streakEl.textContent = `🔥 ${fcStreak}`;

      if (!fcDeck.length) {
        if (fillEl) fillEl.style.width = "100%";
        document.getElementById("fc-stage").classList.add("hidden");
        document.getElementById("fc-complete-card").classList.remove("hidden");
        state.bux += 100;
        Sound.crate();
        animateMascots("cheer");
        spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.4, 36, ["6", "7"]);
        addXP(100);
        saveState();
        updateHUD();
        return;
      }

      const w = fcDeck[0];
      fcQuizAnswered = false;
      const doneCount = Math.max(0, fcTotal - fcDeck.length);
      if (fillEl) {
        const pct = Math.max(8, Math.round(((doneCount + 1) / Math.max(1, fcTotal)) * 100));
        fillEl.style.width = `${pct}%`;
      }

      const cardEl = document.getElementById("fc-card");
      cardEl.classList.remove("is-flipped", "fc-deal-in");
      cardEl.style.setProperty("--rx", "0deg");
      cardEl.style.setProperty("--ry", "0deg");
      void cardEl.offsetWidth;
      cardEl.classList.add("fc-deal-in");

      document.getElementById("fc-counter").textContent = `${doneCount + 1} / ${fcTotal}`;
      document.getElementById("fc-front-badge").textContent = `${w.cefr} • ${w.groupName.toUpperCase()}`;

      const fcEmoji = document.getElementById("fc-emoji");
      fcEmoji.textContent = w.emoji;
      fcEmoji.setAttribute("data-speak", w.en);
      fcEmoji.setAttribute("data-stop-flip", "1");
      fcEmoji.title = `Tap to hear "${w.en}"`;

      document.getElementById("fc-en").innerHTML = renderSpeakableWords(w.en, "duo-word-lg");
      document.getElementById("fc-back-en").innerHTML = renderSpeakableWords(w.en, "duo-word-inline text-amber-300");

      const sent = getWordExample(w);
      let html = "";
      if (state.lang === "tr") {
        html += `<div class="p-2.5 rounded-xl bg-white/10 border border-white/15 text-base sm:text-lg font-extrabold flex items-center justify-center gap-2"><span class="px-1.5 py-0.5 rounded bg-white/15 font-mono text-[10px] text-amber-300">TR</span><span>${escapeHtmlAttr(w.tr)}</span></div>`;
      } else {
        html += `<div class="p-2.5 rounded-xl bg-white/10 border border-white/15 text-base sm:text-lg font-extrabold flex items-center justify-center gap-2"><span class="px-1.5 py-0.5 rounded bg-white/15 font-mono text-[10px] text-sky-300">VN</span><span>${escapeHtmlAttr(w.vi)}</span></div>`;
      }
      html += `<div class="mt-2 p-2 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-slate-200">${renderSpeakableWords(sent.en, "duo-word-sm text-sky-200")}</div>`;
      document.getElementById("fc-translations").innerHTML = html;

      // Duolingo-style 4-tile interactive meaning quiz directly below the 3D Roblox card (sibling controls, zero nested buttons)
      const quizArea = document.getElementById("fc-quiz-area");
      if (quizArea) {
        const distractors = typeof pickStrictDistractors === "function"
          ? pickStrictDistractors(w, getActivePool(), 3)
          : (typeof pickUniqueDistractors === "function" ? pickUniqueDistractors(w, getActivePool(), 3) : []);
        const options = [w, ...distractors].toSorted(() => Math.random() - 0.5);
        quizArea.innerHTML = options.map((opt, idx) => {
          const safeEn = escapeHtmlAttr(opt.en);
          const isRight = opt.en === w.en;
          return `
          <div class="choice-tile" data-fc-correct="${isRight}">
            <button type="button" class="choice-answer-btn" data-fc-correct="${isRight}" data-choice-index="${idx}" onclick="answerFlashcardQuiz(this, ${isRight})">
              <span class="choice-keycap">${idx + 1}</span>
              <span class="leading-snug truncate-2">${escapeHtmlAttr(formatMeaning(opt))}</span>
            </button>
            <button type="button" class="choice-speak-btn" data-speak="${safeEn}" aria-label="Pronounce ${safeEn}">
              <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.5 4.2 5.2 7.5H2.5v5h2.7l4.3 3.3V4.2Zm3.7 2.3a1 1 0 0 1 1.4 0 5.2 5.2 0 0 1 0 7 1 1 0 1 1-1.4-1.4 3.2 3.2 0 0 0 0-4.2 1 1 0 0 1 0-1.4Z"/></svg>
            </button>
          </div>`;
        }).join("");
      }

      if (document.getElementById("fc-autospeak").checked) Sound.speak(w.en);
    }

    function answerFlashcardQuiz(btn, isRight) {
      if (!fcDeck.length || fcQuizAnswered) return;
      fcQuizAnswered = true;
      const w = fcDeck[0];
      const tile = btn?.closest(".choice-tile") || btn;
      const streakEl = document.getElementById("fc-streak-pill");

      if (isRight) {
        if (tile) tile.classList.add("is-correct");
        fcStreak++;
        if (streakEl) streakEl.textContent = `🔥 ${fcStreak}`;
        state.bux += 15;
        if (typeof recordWordResult === "function") recordWordResult(w, true);
        else state.mastered[w.en] = (state.mastered[w.en] || 0) + 1;
        Sound.sixSeven();
        Sound.speak(w.en);
        animateMascots("67-happy");
        if (typeof triggerCorrect67Burst === "function") triggerCorrect67Burst(fcStreak);
        trackQuestProgress("flash_master", 1);
        floatPopup("+15 BUX", "#fde047", window.innerWidth * 0.5, window.innerHeight * 0.45);
        addXP(w.cefr === "B1" ? 15 : 10);
        saveState();
        updateHUD();
        setTimeout(() => {
          if (fcDeck[0] === w) {
            fcDeck.shift();
            renderFlashcard();
          }
        }, 1050);
      } else {
        if (tile) tile.classList.add("is-wrong");
        document.querySelectorAll('#fc-quiz-area .choice-tile[data-fc-correct="true"]').forEach(el => {
          el.classList.add("is-correct-hint");
        });
        fcStreak = 0;
        if (streakEl) streakEl.textContent = `🔥 0`;
        document.getElementById("fc-card")?.classList.add("is-flipped");
        Sound.cry();
        animateMascots("67-cry");
        if (typeof triggerWrongOofBurst === "function") triggerWrongOofBurst(null);
      }
    }

    function flipFlashcard() {
      document.getElementById("fc-card").classList.toggle("is-flipped");
      Sound.jump();
    }

    function speakFlashcard(slow = false, btnEl = null) {
      if (fcDeck.length) {
        Sound.speak(fcDeck[0].en, { slow, triggerEl: btnEl, trackQuest: true });
      }
    }

    function flashcardAction(act) {
      if (!fcDeck.length) return;
      const card = fcDeck.shift();
      if (act === "again") {
        fcDeck.push(card);
        fcStreak = 0;
        Sound.cry();
        animateMascots("67-cry");
        if (typeof triggerWrongOofBurst === "function") triggerWrongOofBurst(null);
      } else {
        fcStreak++;
        state.bux += 15;
        if (typeof recordWordResult === "function") recordWordResult(card, true);
        else state.mastered[card.en] = (state.mastered[card.en] || 0) + 1;
        Sound.sixSeven();
        animateMascots("67-happy");
        if (typeof triggerCorrect67Burst === "function") triggerCorrect67Burst(fcStreak);
        trackQuestProgress("flash_master", 1);
        floatPopup("+15 BUX", "#fde047", window.innerWidth * 0.5, window.innerHeight * 0.45);
        addXP(card.cefr === "B1" ? 15 : 10);
        saveState();
        updateHUD();
      }
      renderFlashcard();
    }

    // Subtle physical 3D tilt on pointer hover for desktop flashcards
    (function initFlashcardTilt() {
      document.addEventListener("DOMContentLoaded", () => {
        const zone = document.getElementById("fc-tilt-zone");
        const card = document.getElementById("fc-card");
        if (!zone || !card) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

        zone.addEventListener("pointermove", e => {
          if (e.pointerType !== "mouse" || reduced.matches || document.body.classList.contains("ambient-paused")) return;
          const r = zone.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          card.classList.add("is-tilting");
          card.style.setProperty("--rx", `${(-ny * 8).toFixed(2)}deg`);
          card.style.setProperty("--ry", `${(nx * 10).toFixed(2)}deg`);
        });

        zone.addEventListener("pointerleave", () => {
          card.classList.remove("is-tilting");
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        });
      });
    })();

    /* =========================================================================
       9. PAGINATED BLOX VOCAB LIBRARY (EVERY WORD CLICKABLE LIKE DUOLINGO)
       ========================================================================= */
    let libPage = 1;
    const LIB_PER_PAGE = 50;

    function populateLibraryGroups() {
      const sel = document.getElementById("lib-group");
      if (!sel) return;
      const prevVal = sel.value || "ALL";
      const all = [{ id: "ALL", name: t("libAllWorlds") }, ...WORLDS, ...CUSTOM_GROUPS];
      sel.innerHTML = all.map(g => `<option value="${g.id}">${g.icon ? g.icon + " " : ""}${escapeHtmlAttr(g.name)}</option>`).join("");
      sel.value = all.some(g => g.id === prevVal) ? prevVal : "ALL";
    }

    function renderLibrary() {
      const q = (document.getElementById("lib-search").value || "").trim().toLowerCase();
      const gid = document.getElementById("lib-group")?.value || "ALL";
      const cefr = document.getElementById("lib-cefr")?.value || "ALL";
      const showVi = state.lang !== "tr";
      const showTr = state.lang === "tr";

      document.getElementById("lib-th-vi")?.classList.toggle("hidden", !showVi);
      document.getElementById("lib-th-tr")?.classList.toggle("hidden", !showTr);

      let list = getActivePool(cefr);
      if (gid !== "ALL") list = list.filter(w => w.groupId === gid);
      if (q) {
        list = list.filter(w =>
          w.en.toLowerCase().includes(q) ||
          (showVi && w.vi.toLowerCase().includes(q)) ||
          (showTr && w.tr.toLowerCase().includes(q))
        );
      }

      document.getElementById("lib-count").textContent = list.length.toLocaleString();
      const totalPages = Math.max(1, Math.ceil(list.length / LIB_PER_PAGE));
      libPage = Math.min(Math.max(1, libPage), totalPages);
      const slice = list.slice((libPage - 1) * LIB_PER_PAGE, libPage * LIB_PER_PAGE);

      document.getElementById("lib-tbody").innerHTML = slice.map(w => {
        const safeEn = escapeHtmlAttr(w.en);
        const sent = getWordExample(w);
        const emojiSpan = w.emoji
          ? `<span class="select-none cursor-pointer" data-speak="${safeEn}" title="Tap to pronounce">${w.emoji}</span>`
          : "";
        return `
        <tr class="lib-row transition-colors">
          <td class="p-3">
            <div class="flex flex-col gap-0.5">
              <div class="inline-flex items-center gap-2 flex-wrap">
                ${emojiSpan}
                ${renderSpeakableWords(w.en, "duo-word-inline font-extrabold")}
                ${w.ipa ? `<span class="font-mono text-[11px] xp-meta-text">${escapeHtmlAttr(w.ipa)}</span>` : ""}
                ${w.pos ? `<span class="px-1.5 py-0.5 rounded bg-black/5 font-mono text-[10px] uppercase xp-meta-text">${escapeHtmlAttr(w.pos)}</span>` : ""}
              </div>
              <div class="text-[11px] xp-meta-text">${renderSpeakableWords(sent.en, "duo-word-sm")}</div>
            </div>
          </td>
          ${showVi ? `<td class="p-3 lib-cell-muted">${escapeHtmlAttr(w.vi)}</td>` : ""}
          ${showTr ? `<td class="p-3 lib-cell-muted">${escapeHtmlAttr(w.tr)}</td>` : ""}
          <td class="p-3"><span class="px-2 py-0.5 rounded-md font-mono text-[11px] font-bold border cefr-${w.cefr}">${w.cefr}</span></td>
          <td class="p-3 text-center">
            <div class="inline-flex items-center justify-center gap-1">
              <button type="button" data-speak="${safeEn}" class="lib-audio-btn" title="Normal speed" aria-label="Pronounce ${safeEn}">
                <svg class="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.5 4.2 5.2 7.5H2.5v5h2.7l4.3 3.3V4.2Zm3.7 2.3a1 1 0 0 1 1.4 0 5.2 5.2 0 0 1 0 7 1 1 0 1 1-1.4-1.4 3.2 3.2 0 0 0 0-4.2 1 1 0 0 1 0-1.4Z"/></svg>
              </button>
              <button type="button" data-speak="${safeEn}" data-speak-slow="1" class="lib-audio-btn lib-audio-slow" title="Slow Duolingo turtle speed (0.68x)" aria-label="Pronounce ${safeEn} slowly">
                🐢
              </button>
            </div>
          </td>
        </tr>`;
      }).join("");
      document.getElementById("lib-page-info").textContent = `${t("libPageLabel")} ${libPage} / ${totalPages}`;
    }

    function changeLibPage(d) { libPage += d; renderLibrary(); }

    /* =========================================================================
       10. BULK 5,000+ CSV / JSON IMPORTER WITH INDEXEDDB
       ========================================================================= */
    function openVocabIDB() {
      return new Promise((res, rej) => {
        const req = indexedDB.open("Roblox67VocabDB", 1);
        req.onupgradeneeded = e => e.target.result.createObjectStore("customWords", { keyPath: "id", autoIncrement: true });
        req.onsuccess = e => res(e.target.result);
        req.onerror = e => rej(e);
      });
    }
    async function saveCustomWordsIDB(rows) {
      const db = await openVocabIDB();
      const tx = db.transaction("customWords", "readwrite");
      const store = tx.objectStore("customWords");
      rows.forEach(r => store.add(r));
      return new Promise(res => { tx.oncomplete = () => res(); });
    }
    async function loadCustomWordsIDB() {
      try {
        const db = await openVocabIDB();
        const tx = db.transaction("customWords", "readonly");
        const req = tx.objectStore("customWords").getAll();
        return new Promise(res => { req.onsuccess = () => res(req.result || []); req.onerror = () => res([]); });
      } catch (e) { return []; }
    }
    async function clearCustomWords() {
      const db = await openVocabIDB();
      const tx = db.transaction("customWords", "readwrite");
      tx.objectStore("customWords").clear();
      CUSTOM_GROUPS = [];
      renderStages(); populateFlashcardWorlds(); populateLibraryGroups();
      document.getElementById("import-status").textContent = t("importClearedMsg");
    }

    function rebuildCustomGroups(rows) {
      const grouped = typeof Object.groupBy === "function"
        ? Object.groupBy(rows, r => r.group || "Custom World")
        : rows.reduce((acc, r) => {
            const k = r.group || "Custom World";
            (acc[k] ??= []).push(r);
            return acc;
          }, Object.create(null));

      CUSTOM_GROUPS = Object.entries(grouped).map(([gName, items]) => {
        const gid = "custom_" + gName.toLowerCase().replace(/[^a-z0-9]+/g, "_");
        return {
          id: gid,
          name: gName,
          icon: "⭐",
          color: "#f59e0b",
          items: (items ?? []).map(r => ({
            en: r.en,
            vi: r.vi,
            tr: r.tr,
            cefr: r.cefr || "A1",
            emoji: r.emoji || "⭐",
            groupId: gid,
            groupName: gName
          }))
        };
      });
      renderStages(); populateFlashcardWorlds(); populateLibraryGroups();
    }

    function parseBulkText(text) {
      const trimmed = text.trim();
      if (!trimmed) return [];
      const normalizeCEFR = val => (["A1", "A2", "B1"].includes(String(val || "").toUpperCase()) ? String(val).toUpperCase() : "A1");
      if (trimmed.startsWith("[")) {
        const arr = JSON.parse(trimmed);
        return arr.filter(x => x.en && (x.vi || x.tr)).map(x => ({
          en: String(x.en).trim(), vi: String(x.vi || x.en).trim(), tr: String(x.tr || x.en).trim(),
          group: String(x.group || "Imported World").trim(), cefr: normalizeCEFR(x.cefr), emoji: x.emoji || "⭐"
        }));
      }
      return trimmed.split(/\r?\n/).map(line => line.split(",").map(s => s.trim())).filter(p => p.length >= 3 && p[0].toLowerCase() !== "en").map(p => ({
        en: p[0], vi: p[1], tr: p[2], group: p[3] || "Imported World", cefr: normalizeCEFR(p[4]), emoji: p[5] || "⭐"
      }));
    }

    async function importPastedWords() {
      try {
        const rows = parseBulkText(document.getElementById("import-text").value);
        if (!rows.length) { document.getElementById("import-status").textContent = t("importNoRowsMsg"); return; }
        await saveCustomWordsIDB(rows);
        const all = await loadCustomWordsIDB();
        rebuildCustomGroups(all);
        document.getElementById("import-status").textContent = `${t("importSuccessPrefix")} ${rows.length} ${t("importSuccessMid")} ${all.length} ${t("importSuccessSuffix")}`;
        Sound.crate();
      } catch (e) {
        document.getElementById("import-status").textContent = t("importErrorMsg");
      }
    }

    function handleImportFile(ev) {
      const file = ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = e => { document.getElementById("import-text").value = e.target.result; };
      reader.readAsText(file);
    }

    function downloadSampleCSV() {
      const csv = "en,vi,tr,group,cefr,emoji\ndragon,con rồng,ejderha,Fantasy World,A2,🐉\ncastle,lâu đài,kale,Fantasy World,A1,🏰\ngravity,trọng lực,yerçekimi,Science Lab,B1,🪐\nexperiment,thí nghiệm,deney,Science Lab,B1,🧪\n";
      const blob = new Blob([csv], { type: "text/csv" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "roblox_67_sample_words.csv";
      a.click();
    }
