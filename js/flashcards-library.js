    let fcDeck = [];
    let fcTotal = 0;

    function populateFlashcardWorlds() {
      const sel = document.getElementById("fc-world");
      const all = [{ id: "MIXED", name: "🌈 Mixed All Worlds" }, ...WORLDS, ...CUSTOM_GROUPS];
      sel.innerHTML = all.map(g => `<option value="${g.id}">${g.icon ? g.icon + " " : ""}${g.name}</option>`).join("");
    }

    function initFlashcardDeck() {
      const wid = document.getElementById("fc-world").value || "MIXED";
      const pMode = document.getElementById("fc-pool").value || "core";
      const cefr = document.getElementById("fc-cefr").value || "ALL";
      let list = getActivePool(pMode, cefr);
      if (wid !== "MIXED") list = list.filter(w => w.groupId === wid);
      if (!list.length) list = getActivePool(pMode, "ALL");
      fcDeck = [...list].sort(() => Math.random() - 0.5).slice(0, 12);
      fcTotal = fcDeck.length;
      document.getElementById("fc-stage").classList.remove("hidden");
      document.getElementById("fc-complete-card").classList.add("hidden");
      renderFlashcard();
    }

    function renderFlashcard() {
      if (!fcDeck.length) {
        document.getElementById("fc-stage").classList.add("hidden");
        document.getElementById("fc-complete-card").classList.remove("hidden");
        state.bux += 100;
        Sound.crate();
        animateMascots("cheer");
        spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.4, 50, ["6", "7", "🏆"]);
        addXP(100);
        saveState();
        updateHUD();
        return;
      }
      const w = fcDeck[0];
      document.getElementById("fc-card").classList.remove("is-flipped");
      document.getElementById("fc-counter").textContent = `${fcTotal - fcDeck.length + 1} / ${fcTotal}`;
      document.getElementById("fc-front-badge").textContent = `${w.cefr} • ${w.groupName.toUpperCase()}`;
      document.getElementById("fc-emoji").textContent = w.emoji;
      document.getElementById("fc-en").textContent = w.en;
      document.getElementById("fc-back-en").textContent = w.en;

      let html = "";
      if (state.lang === "vi" || state.lang === "both") {
        html += `<div class="p-2.5 rounded-xl bg-white/10 border border-white/20 text-lg font-extrabold">🇻🇳 ${w.vi}</div>`;
      }
      if (state.lang === "tr" || state.lang === "both") {
        html += `<div class="p-2.5 rounded-xl bg-white/10 border border-white/20 text-lg font-extrabold">🇹🇷 ${w.tr}</div>`;
      }
      document.getElementById("fc-translations").innerHTML = html;
      if (document.getElementById("fc-autospeak").checked) Sound.speak(w.en);
    }

    function flipFlashcard() {
      document.getElementById("fc-card").classList.toggle("is-flipped");
      Sound.jump();
    }
    function speakFlashcard() {
      if (fcDeck.length) { Sound.speak(fcDeck[0].en); trackQuestProgress("audio_ear", 1); }
    }
    function flashcardAction(act) {
      if (!fcDeck.length) return;
      const card = fcDeck.shift();
      if (act === "again") {
        fcDeck.push(card);
        Sound.oof();
      } else {
        state.bux += 15;
        Sound.coin();
        trackQuestProgress("flash_master", 1);
        floatPopup("+15 BUX!", "#fde047", window.innerWidth * 0.5, window.innerHeight * 0.45);
        addXP(card.cefr === "B1" ? 15 : 10);
        saveState();
        updateHUD();
      }
      renderFlashcard();
    }

    /* =========================================================================
       9. PAGINATED BLOX VOCAB LIBRARY
       ========================================================================= */
    let libPage = 1;
    const LIB_PER_PAGE = 50;

    function populateLibraryGroups() {
      const sel = document.getElementById("lib-group");
      const all = [{ id: "ALL", name: "All Groups" }, ...WORLDS, ...CUSTOM_GROUPS];
      sel.innerHTML = all.map(g => `<option value="${g.id}">${g.icon ? g.icon + " " : ""}${g.name}</option>`).join("");
    }

    function renderLibrary() {
      const q = (document.getElementById("lib-search").value || "").trim().toLowerCase();
      const gid = document.getElementById("lib-group").value || "ALL";
      const cefr = document.getElementById("lib-cefr")?.value || "ALL";
      const pMode = document.getElementById("lib-pool").value || "core";
      let list = getActivePool(pMode, cefr);
      if (gid !== "ALL") list = list.filter(w => w.groupId === gid);
      if (q) list = list.filter(w => w.en.toLowerCase().includes(q) || w.vi.toLowerCase().includes(q) || w.tr.toLowerCase().includes(q));

      document.getElementById("lib-count").textContent = list.length.toLocaleString();
      const totalPages = Math.max(1, Math.ceil(list.length / LIB_PER_PAGE));
      libPage = Math.min(Math.max(1, libPage), totalPages);
      const slice = list.slice((libPage - 1) * LIB_PER_PAGE, libPage * LIB_PER_PAGE);

      document.getElementById("lib-tbody").innerHTML = slice.map(w => `
        <tr class="hover:bg-sky-50">
          <td class="p-2.5">${w.emoji} <span class="text-slate-900">${w.en}</span></td>
          <td class="p-2.5 text-slate-700">${w.vi}</td>
          <td class="p-2.5 text-slate-700">${w.tr}</td>
          <td class="p-2.5"><span class="px-2 py-0.5 rounded-full text-xs border cefr-${w.cefr}">${w.cefr}</span></td>
          <td class="p-2.5 text-center"><button onclick="Sound.speak('${w.en.replace(/'/g, "\\'")}')" class="px-2.5 py-1 rounded-lg bg-sky-500 text-white text-xs">🔊</button></td>
        </tr>
      `).join("");
      document.getElementById("lib-page-info").textContent = `Page ${libPage} / ${totalPages}`;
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
      document.getElementById("import-status").textContent = "Cleared all custom imported words.";
    }

    function rebuildCustomGroups(rows) {
      const map = {};
      rows.forEach(r => {
        const gName = r.group || "Custom World";
        const gid = "custom_" + gName.toLowerCase().replace(/[^a-z0-9]+/g, "_");
        if (!map[gid]) map[gid] = { id: gid, name: gName, icon: "⭐", color: "#f59e0b", items: [] };
        map[gid].items.push({ en: r.en, vi: r.vi, tr: r.tr, cefr: r.cefr || "A1", emoji: r.emoji || "⭐", groupId: gid, groupName: gName });
      });
      CUSTOM_GROUPS = Object.values(map);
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
        if (!rows.length) { document.getElementById("import-status").textContent = "No valid rows found."; return; }
        await saveCustomWordsIDB(rows);
        const all = await loadCustomWordsIDB();
        rebuildCustomGroups(all);
        document.getElementById("import-status").textContent = `✅ Imported ${rows.length} words! Total custom: ${all.length}.`;
        Sound.crate();
      } catch (e) {
        document.getElementById("import-status").textContent = "Parse error: check CSV or JSON format.";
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

    /* =========================================================================
       11. VIEW ROUTING, HUD, KEYBOARD SHORTCUTS, PARTICLES & FOOTER GUARD
       ========================================================================= */
