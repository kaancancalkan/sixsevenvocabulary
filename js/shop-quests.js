    const HATS = [
      { id: "none", name: "Bacon Hair (Default)", icon: "🥓", price: 0 },
      { id: "crown", name: "Blox Crown", icon: "👑", price: 120 },
      { id: "dominus", name: "6-7 Dominus Aureus", icon: "😈", price: 250 },
      { id: "wings", name: "Rainbow Obby Wings", icon: "🌈", price: 200 },
      { id: "viking", name: "Valkyrie Helm", icon: "🛡️", price: 150 },
      { id: "tophat", name: "Builder Club Hat", icon: "🎩", price: 180 }
    ];
    const PETS = [
      { id: "none", name: "No Companion", icon: "—", price: 0 },
      { id: "cat", name: "Cube Cat", icon: "🐱", price: 140 },
      { id: "doge", name: "Golden Doge", icon: "🐶", price: 200 },
      { id: "dragon", name: "Neon 6-7 Dragon", icon: "🐉", price: 320 },
      { id: "slime", name: "Studio Slime", icon: "🟢", price: 110 }
    ];

    function renderMascotGear() {
      const hat = state.equippedHat;
      const hf = document.getElementById("gear-hero-front");
      const hb = document.getElementById("gear-hero-back");
      if (hf) hf.replaceChildren();
      if (hb) hb.replaceChildren();

      if (hf && hb) {
        if (hat === "crown") {
          hf.innerHTML = `<polygon points="131,36 137,20 150,29 163,20 169,36" fill="#facc15" stroke="#0f172a" stroke-width="3"/>`;
        } else if (hat === "dominus") {
          hf.innerHTML = `<path d="M126,44 L150,16 L174,44 L166,44 L150,27 L134,44 Z" fill="#0f172a" stroke="#facc15" stroke-width="2.5"/>`;
        } else if (hat === "wings") {
          hb.innerHTML = `<polygon points="126,76 88,52 96,108 126,102" fill="#f472b6" stroke="#0f172a" stroke-width="3"/><polygon points="174,76 212,52 204,108 174,102" fill="#38bdf8" stroke="#0f172a" stroke-width="3"/>`;
        } else if (hat === "viking") {
          hf.innerHTML = `<path d="M129,39 Q150,20 171,39 Z" fill="#94a3b8" stroke="#0f172a" stroke-width="3"/><path d="M129,35 L114,22 L125,40 Z M171,35 L186,22 L175,40 Z" fill="#fef08a" stroke="#0f172a" stroke-width="2.5"/>`;
        } else if (hat === "tophat") {
          hf.innerHTML = `<rect x="126" y="33" width="48" height="6" rx="2" fill="#0f172a"/><rect x="135" y="14" width="30" height="20" rx="2" fill="#0f172a" stroke="#facc15" stroke-width="2.5"/>`;
        }
      }

      const petSlot = document.getElementById("pet-slot");
      if (!petSlot) return;
      const pet = state.equippedPet;
      if (pet === "cat") {
        petSlot.innerHTML = `<rect x="234" y="64" width="32" height="30" rx="7" fill="#fb923c" stroke="#0f172a" stroke-width="3"/><polygon points="237,64 242,52 248,64" fill="#fb923c" stroke="#0f172a" stroke-width="2.5"/><polygon points="252,64 258,52 263,64" fill="#fb923c" stroke="#0f172a" stroke-width="2.5"/><circle cx="244" cy="78" r="2.4" fill="#0f172a"/><circle cx="256" cy="78" r="2.4" fill="#0f172a"/>`;
      } else if (pet === "doge") {
        petSlot.innerHTML = `<rect x="234" y="64" width="34" height="30" rx="7" fill="#facc15" stroke="#0f172a" stroke-width="3"/><circle cx="244" cy="76" r="2.5" fill="#0f172a"/><circle cx="258" cy="76" r="2.5" fill="#0f172a"/><ellipse cx="251" cy="84" rx="5" ry="3" fill="#92400e"/>`;
      } else if (pet === "dragon") {
        petSlot.innerHTML = `<rect x="233" y="62" width="34" height="32" rx="7" fill="#a855f7" stroke="#0f172a" stroke-width="3"/><polygon points="233,76 220,66 225,86" fill="#22d3ee" stroke="#0f172a" stroke-width="2.5"/><circle cx="244" cy="76" r="2.5" fill="#fde047"/><circle cx="257" cy="76" r="2.5" fill="#fde047"/>`;
      } else if (pet === "slime") {
        petSlot.innerHTML = `<rect x="235" y="68" width="32" height="26" rx="8" fill="#4ade80" stroke="#0f172a" stroke-width="3"/><circle cx="245" cy="80" r="2.4" fill="#0f172a"/><circle cx="257" cy="80" r="2.4" fill="#0f172a"/>`;
      } else {
        petSlot.replaceChildren();
      }
    }

    function renderShop() {
      document.getElementById("shop-hats").innerHTML = HATS.map(h => {
        const owned = state.ownedHats.includes(h.id);
        const eq = state.equippedHat === h.id;
        return `<div class="shop-item-tile ${eq ? "is-equipped" : ""}">
          <div class="w-11 h-11 rounded-xl bg-black/5 border-2 border-slate-700/40 flex items-center justify-center text-2xl shadow-sm">${h.icon}</div>
          <div class="font-display font-bold text-sm leading-tight">${escapeHtmlAttr(h.name)}</div>
          <button type="button" onclick="buyOrEquip('hat','${h.id}',${h.price})" class="rblx-btn ${eq ? "btn-rblx-green" : owned ? "btn-rblx-blue" : "btn-rblx-yellow"} px-3 py-1.5 text-xs w-full">
            ${eq ? escapeHtmlAttr(t("shopEquipped")) : owned ? escapeHtmlAttr(t("shopEquip")) : `${h.price} Bux`}
          </button>
        </div>`;
      }).join("");

      document.getElementById("shop-pets").innerHTML = PETS.map(p => {
        const owned = state.ownedPets.includes(p.id);
        const eq = state.equippedPet === p.id;
        return `<div class="shop-item-tile ${eq ? "is-equipped" : ""}">
          <div class="w-11 h-11 rounded-xl bg-black/5 border-2 border-slate-700/40 flex items-center justify-center text-2xl font-mono font-bold shadow-sm">${p.icon}</div>
          <div class="font-display font-bold text-sm leading-tight">${escapeHtmlAttr(p.name)}</div>
          <button type="button" onclick="buyOrEquip('pet','${p.id}',${p.price})" class="rblx-btn ${eq ? "btn-rblx-green" : owned ? "btn-rblx-blue" : "btn-rblx-yellow"} px-3 py-1.5 text-xs w-full">
            ${eq ? escapeHtmlAttr(t("shopEquipped")) : owned ? escapeHtmlAttr(t("shopEquip")) : `${p.price} Bux`}
          </button>
        </div>`;
      }).join("");
    }

    function buyOrEquip(type, id, price) {
      const ownedArr = type === "hat" ? state.ownedHats : state.ownedPets;
      if (ownedArr.includes(id)) {
        if (type === "hat") state.equippedHat = id; else state.equippedPet = id;
        Sound.coin();
      } else {
        if (state.bux < price) { showToast(`${price} Bux — ${t("shopNeedBuxToast")}`); return; }
        state.bux -= price;
        ownedArr.push(id);
        if (type === "hat") state.equippedHat = id; else state.equippedPet = id;
        Sound.crate();
        animateMascots("cheer");
        if (typeof addRobloxChat === "function") addRobloxChat("Catalog", `Equipped ${id}`, "text-amber-300");
        spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.4, 22);
      }
      saveState();
      updateHUD();
      renderMascotGear();
      renderShop();
    }

    function hatchMysteryCrate(cost = 100, freeGolden = false) {
      if (!freeGolden && state.bux < cost) {
        showToast(t("shopCrateNeedBux"));
        return;
      }
      if (!freeGolden) state.bux -= cost;

      const crateEl = document.getElementById("crate-box-icon");
      if (crateEl) {
        crateEl.classList.remove("crate-shaking");
        void crateEl.offsetWidth;
        crateEl.classList.add("crate-shaking");
      }

      const pool = [
        ...HATS.filter(h => h.id !== "none").map(h => ({ ...h, kind: "hat" })),
        ...PETS.filter(p => p.id !== "none").map(p => ({ ...p, kind: "pet" }))
      ];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const ownedArr = pick.kind === "hat" ? state.ownedHats : state.ownedPets;
      let msg = "";
      if (ownedArr.includes(pick.id)) {
        state.bux += 60;
        msg = `${t("shopCrateDupPrefix")} ${pick.name} ${t("shopCrateDupSuffix")}`;
      } else {
        ownedArr.push(pick.id);
        if (pick.kind === "hat") state.equippedHat = pick.id; else state.equippedPet = pick.id;
        msg = `${t("shopCrateUnlockPrefix")} ${pick.icon} ${pick.name}`;
      }
      Sound.crate();
      animateMascots("67-happy");
      if (typeof addRobloxChat === "function") addRobloxChat("Crate", msg, "text-emerald-400");
      spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.35, 32, ["6", "7"]);
      const res = document.getElementById("crate-result");
      if (res) { res.textContent = msg; res.classList.remove("hidden"); }
      showToast(msg);
      saveState();
      updateHUD();
      renderMascotGear();
      renderShop();
    }

    /* =========================================================================
       5. DAILY QUESTS & PROGRESSION QUEST TREE (NATIVE TOP-LAYER <dialog>)
       ========================================================================= */
    function qLoc(obj, field) {
      const key = state.lang === "tr" ? `${field}Tr` : `${field}Vi`;
      return (obj && obj[key]) || (obj && obj[field]) || "";
    }

    const QUEST_TEMPLATES = [
      {
        id: "obby_runner",
        title: "Tower of Hell Runner",
        titleVi: "Chạy tháp Obby",
        titleTr: "Obby Kule Koşucusu",
        desc: "Answer 8 Obby questions correctly",
        descVi: "Trả lời đúng 8 câu hỏi Obby",
        descTr: "8 Obby sorusunu doğru yanıtla",
        target: 8, reward: 120
      },
      {
        id: "flash_master",
        title: "3D Card Collector",
        titleVi: "Sưu tầm thẻ 3D",
        titleTr: "3D Kart Koleksiyoncusu",
        desc: "Master 5 Blox Flashcards",
        descVi: "Thuộc 5 thẻ từ vựng 3D",
        descTr: "5 adet 3D kartı başarıyla öğren",
        target: 5, reward: 100
      },
      {
        id: "fever_hype",
        title: "6-7 Emote Legend",
        titleVi: "Huyền thoại 6-7 Fever",
        titleTr: "6-7 Fever Efsanesi",
        desc: "Trigger /e 67 or Fever 2 times",
        descVi: "Kích hoạt /e 67 hoặc Fever 2 lần",
        descTr: "/e 67 veya Fever modunu 2 kez tetikle",
        target: 2, reward: 90
      },
      {
        id: "spell_pro",
        title: "Luau Block Speller",
        titleVi: "Cao thủ đánh vần Luau",
        titleTr: "Luau Heceleme Ustası",
        desc: "Complete 3 Luau Spell or Word Bank challenges",
        descVi: "Hoàn thành 3 thử thách Đánh vần hoặc Ghép câu",
        descTr: "3 Luau Hecele veya Cümle Kur görevini tamamla",
        target: 3, reward: 110
      },
      {
        id: "audio_ear",
        title: "Active Listener",
        titleVi: "Thính giả chăm chỉ",
        titleTr: "Aktif Dinleyici",
        desc: "Listen to 4 English pronunciations",
        descVi: "Nghe 4 lượt phát âm tiếng Anh",
        descTr: "4 İngilizce telaffuzu dinle",
        target: 4, reward: 80
      }
    ];

    const B1_WORLD_IDS = ["science_b1", "emotions_b1", "society_b1", "work_b1", "health_b1", "verbs_b1"];

    const QUEST_TREE_BRANCHES = [
      {
        id: "obby_path",
        name: "Obby Runner Path",
        nameVi: "Nhánh Chạy Obby",
        nameTr: "Obby Koşucu Yolu",
        icon: "🏃",
        accent: "#22c55e",
        nodes: [
          {
            id: "tree_obby_1", tier: 1, req: null,
            title: "Spawn Pad Rookie", titleVi: "Tân binh Spawn", titleTr: "Spawn Çaylağı",
            desc: "Reach Player Level 2", descVi: "Đạt Cấp người chơi 2", descTr: "Oyuncu Seviyesi 2'ye ulaş",
            target: 2, rewardBux: 100, rewardXP: 40,
            getProgress: () => getLevelInfo(state.xp).level
          },
          {
            id: "tree_obby_2", tier: 2, req: "tree_obby_1",
            title: "Checkpoint Sprinter", titleVi: "Chinh phục 3 Thế giới", titleTr: "Checkpoint Koşucusu",
            desc: "Clear 3 Obby Worlds with stars", descVi: "Hoàn thành 3 thế giới Obby có sao", descTr: "3 Obby dünyasını yıldızla tamamla",
            target: 3, rewardBux: 180, rewardXP: 80,
            getProgress: () => Object.values(state.stageStars || {}).filter(s => s > 0).length
          },
          {
            id: "tree_obby_3", tier: 3, req: "tree_obby_2",
            title: "Tower of Hell Climber", titleVi: "Bậc thầy leo tháp", titleTr: "Kule Tırmanıcısı",
            desc: "Reach Level 6 (Obby Runner Rank)", descVi: "Đạt Cấp 6 (Hạng Obby Runner)", descTr: "Seviye 6'ya ulaş (Obby Runner)",
            target: 6, rewardBux: 350, rewardXP: 150,
            getProgress: () => getLevelInfo(state.xp).level
          }
        ]
      },
      {
        id: "vocab_path",
        name: "Vocab & B1 Scholar Path",
        nameVi: "Nhánh Từ vựng & B1",
        nameTr: "Kelime & B1 Bilgini Yolu",
        icon: "📚",
        accent: "#8b5cf6",
        nodes: [
          {
            id: "tree_vocab_1", tier: 1, req: null,
            title: "Word Collector", titleVi: "Người sưu tầm từ", titleTr: "Kelime Toplayıcısı",
            desc: "Master 5 English words", descVi: "Thuộc 5 từ tiếng Anh", descTr: "5 İngilizce kelime öğren",
            target: 5, rewardBux: 100, rewardXP: 40,
            getProgress: () => typeof getLearnedWordCount === "function" ? getLearnedWordCount() : Object.keys(state.mastered || {}).length
          },
          {
            id: "tree_vocab_2", tier: 2, req: "tree_vocab_1",
            title: "Polyglot Builder", titleVi: "Kỹ sư đa ngôn ngữ", titleTr: "Çok Dilli Usta",
            desc: "Master 20 English words", descVi: "Thuộc 20 từ tiếng Anh", descTr: "20 İngilizce kelime öğren",
            target: 20, rewardBux: 220, rewardXP: 90,
            getProgress: () => typeof getLearnedWordCount === "function" ? getLearnedWordCount() : Object.keys(state.mastered || {}).length
          },
          {
            id: "tree_vocab_3", tier: 3, req: "tree_vocab_2",
            title: "B1 Island Explorer", titleVi: "Nhà thám hiểm đảo B1", titleTr: "B1 Adası Kaşifi",
            desc: "Clear any B1 Intermediate Island", descVi: "Hoàn thành 1 đảo trung cấp B1", descTr: "Herhangi bir B1 adasını tamamla",
            target: 1, rewardBux: 400, rewardXP: 180,
            getProgress: () => {
              const legacyB1Cleared = B1_WORLD_IDS.filter(id => (state.stageStars || {})[id] > 0).length;
              const unitB1Cleared = (typeof UNITS !== "undefined" ? UNITS : [])
                .filter(u => u.cefr === "B1" && ((state.stageStars || {})[u.id] > 0 || (u.lessons || []).some(l => state.lessonProgress?.[l.id]?.completed)))
                .length;
              return Math.max(legacyB1Cleared, unitB1Cleared);
            }
          }
        ]
      },
      {
        id: "studio_path",
        name: "Studio & Voice Master Path",
        nameVi: "Nhánh Giọng đọc Studio",
        nameTr: "Stüdyo & Telaffuz Yolu",
        icon: "🔊",
        accent: "#0ea5e9",
        nodes: [
          {
            id: "tree_voice_1", tier: 1, req: null,
            title: "Tap-to-Speak Listener", titleVi: "Chạm để nghe", titleTr: "Dokun-Dinle Uzmanı",
            desc: "Listen to 5 English pronunciations", descVi: "Nghe 5 lượt phát âm tiếng Anh", descTr: "5 İngilizce telaffuzu dinle",
            target: 5, rewardBux: 80, rewardXP: 35,
            getProgress: () => Number(state.audioCount) || 0
          },
          {
            id: "tree_voice_2", tier: 2, req: "tree_voice_1",
            title: "6-7 Fever Starter", titleVi: "Người châm lửa 6-7 Fever", titleTr: "6-7 Fever Başlatıcısı",
            desc: "Trigger 6-7 Fever Mode 2 times", descVi: "Kích hoạt chế độ 6-7 Fever 2 lần", descTr: "6-7 Fever modunu 2 kez tetikle",
            target: 2, rewardBux: 180, rewardXP: 80,
            getProgress: () => Number(state.feverCount) || 0
          },
          {
            id: "tree_voice_3", tier: 3, req: "tree_voice_2",
            title: "Studio Voice Pro", titleVi: "Chuyên gia luyện nghe", titleTr: "Stüdyo Ses Profesyoneli",
            desc: "Listen to 20 English pronunciations", descVi: "Nghe 20 lượt phát âm tiếng Anh", descTr: "20 İngilizce telaffuzu dinle",
            target: 20, rewardBux: 300, rewardXP: 140,
            getProgress: () => Number(state.audioCount) || 0
          }
        ]
      }
    ];

    let activeQuestsTab = "daily";

    function getAllQuestTreeNodes() {
      return QUEST_TREE_BRANCHES.flatMap(b => b.nodes);
    }

    function getQuestTreeNodeStatus(node) {
      const claimedMap = state.questTreeClaimed || {};
      const claimed = Boolean(claimedMap[node.id]);
      const prereqMet = !node.req || Boolean(claimedMap[node.req]);
      const rawCurrent = Math.max(0, Number(node.getProgress()) || 0);
      const current = Math.min(node.target, rawCurrent);
      const pct = Math.min(100, Math.round((current / node.target) * 100));
      const ready = prereqMet && !claimed && rawCurrent >= node.target;
      return { current, rawCurrent, target: node.target, pct, prereqMet, ready, claimed };
    }

    function getTodayStr() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    function calendarDayDiff(prevIso, nextIso) {
      if (!prevIso || !nextIso) return NaN;
      if (typeof Temporal !== "undefined" && Temporal.PlainDate) {
        try {
          const d1 = Temporal.PlainDate.from(prevIso);
          const d2 = Temporal.PlainDate.from(nextIso);
          return d1.until(d2, { largestUnit: "days" }).days;
        } catch (e) {}
      }
      const p1 = String(prevIso).split("-").map(Number);
      const p2 = String(nextIso).split("-").map(Number);
      if (p1.length !== 3 || p2.length !== 3) return NaN;
      const utc1 = Date.UTC(p1[0], p1[1] - 1, p1[2]);
      const utc2 = Date.UTC(p2[0], p2[1] - 1, p2[2]);
      return Math.round((utc2 - utc1) / 86400000);
    }

    function ensureDailyQuests() {
      const today = getTodayStr();
      if (state.daily.date !== today || !state.daily.quests.length) {
        if (state.daily.date && state.daily.date !== today) {
          const diff = calendarDayDiff(state.daily.date, today);
          state.daily.streak = diff === 1 ? (Number(state.daily.streak) || 1) + 1 : 1;
        } else if (!state.daily.date) {
          state.daily.streak = 1;
        }
        state.daily.date = today;
        state.daily.grandClaimed = false;
        state.daily.quests = QUEST_TEMPLATES.map(q => ({ ...q, progress: 0, claimed: false }));
        saveState();
      }
      updateQuestHUD();
    }

    function trackQuestProgress(id, delta = 1) {
      const q = state.daily.quests.find(x => x.id === id);
      if (!q || q.progress >= q.target) {
        updateQuestHUD();
        return;
      }
      q.progress = Math.min(q.target, q.progress + delta);
      if (q.progress === q.target) {
        Sound.coin();
        const tpl = QUEST_TEMPLATES.find(x => x.id === q.id) || q;
        showToast(`${t("questCompleteToastPrefix")} ${qLoc(tpl, "title")} (+${q.reward} ${t("questCompleteToastSuffix")})`);
      }
      saveState();
      updateQuestHUD();
    }

    function updateQuestHUD() {
      const done = state.daily.quests.filter(q => q.progress >= q.target).length;
      const dailyUnclaimed = state.daily.quests.some(q => q.progress >= q.target && !q.claimed) || (done === 5 && !state.daily.grandClaimed);
      const treeReadyCount = getAllQuestTreeNodes().filter(n => getQuestTreeNodeStatus(n).ready).length;
      const unclaimed = dailyUnclaimed || treeReadyCount > 0;
      const countEl = document.getElementById("hud-quest-count");
      if (countEl) countEl.textContent = `${done}/5`;
      const badgeEl = document.getElementById("quest-badge");
      if (badgeEl) badgeEl.classList.toggle("hidden", !unclaimed);
      const treeBadgeEl = document.getElementById("qtree-tab-badge");
      if (treeBadgeEl) {
        treeBadgeEl.classList.toggle("hidden", treeReadyCount === 0);
        treeBadgeEl.textContent = String(treeReadyCount);
      }
    }

    function switchQuestsTab(tab) {
      activeQuestsTab = tab === "tree" ? "tree" : "daily";
      const dailyBtn = document.getElementById("quests-tab-daily");
      const treeBtn = document.getElementById("quests-tab-tree");
      const dailyPanel = document.getElementById("quests-panel-daily");
      const treePanel = document.getElementById("quests-panel-tree");
      const isTree = activeQuestsTab === "tree";

      if (dailyBtn) {
        dailyBtn.className = `quest-tab-btn rblx-btn ${isTree ? "btn-rblx-white" : "btn-rblx-green"} px-3 py-1.5 text-xs sm:text-sm`;
        dailyBtn.setAttribute("aria-selected", String(!isTree));
        dailyBtn.tabIndex = isTree ? -1 : 0;
      }
      if (treeBtn) {
        treeBtn.className = `quest-tab-btn rblx-btn ${isTree ? "btn-rblx-purple" : "btn-rblx-white"} px-3 py-1.5 text-xs sm:text-sm relative`;
        treeBtn.setAttribute("aria-selected", String(isTree));
        treeBtn.tabIndex = isTree ? 0 : -1;
      }
      if (dailyPanel) {
        dailyPanel.classList.toggle("hidden", isTree);
        dailyPanel.hidden = isTree;
      }
      if (treePanel) {
        treePanel.classList.toggle("hidden", !isTree);
        treePanel.hidden = !isTree;
      }
    }

    function renderQuestTreeBody() {
      const listEl = document.getElementById("qtree-list");
      const summaryEl = document.getElementById("qtree-summary");
      if (!listEl) return;

      const allNodes = getAllQuestTreeNodes();
      const claimedCount = allNodes.filter(n => Boolean((state.questTreeClaimed || {})[n.id])).length;
      if (summaryEl) summaryEl.textContent = `${claimedCount} / ${allNodes.length} ${t("questsClaimedSuffix")}`;

      listEl.innerHTML = QUEST_TREE_BRANCHES.map(branch => {
        const nodesHtml = branch.nodes.map((node, idx) => {
          const st = getQuestTreeNodeStatus(node);
          const tierLabel = ["I", "II", "III"][node.tier - 1] || String(node.tier);
          const btnClass = st.claimed
            ? "btn-rblx-white"
            : st.ready
              ? "btn-rblx-green"
              : "btn-rblx-white";
          const btnLabel = st.claimed
            ? t("questsClaimedCheck")
            : !st.prereqMet
              ? `🔒 ${t("questsLocked")}`
              : st.ready
                ? `${t("questsClaimBtn")} +${node.rewardBux}`
                : `+${node.rewardBux} Bux`;
          const connector = idx < branch.nodes.length - 1
            ? `<div class="ml-5 h-3 w-0.5 ${st.claimed ? "bg-emerald-500" : "bg-slate-500/35"}"></div>`
            : "";

          return `<div>
            <div class="p-3 rounded-2xl border-2 ${st.ready ? "border-emerald-500 bg-emerald-500/10" : st.claimed ? "border-slate-500/30 bg-black/5 opacity-80" : !st.prereqMet ? "border-slate-700/25 bg-black/5 opacity-60" : "border-slate-700/40 bg-black/5"} space-y-2">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-start gap-2.5 min-w-0">
                  <span class="w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs shrink-0 ${st.claimed ? "bg-emerald-600 text-white" : st.prereqMet ? "bg-slate-900 text-amber-300" : "bg-slate-700/40 text-slate-400"}">${tierLabel}</span>
                  <div class="min-w-0">
                    <div class="font-display font-bold text-sm leading-tight">${escapeHtmlAttr(qLoc(node, "title"))}</div>
                    <div class="text-xs font-semibold xp-meta-text">${escapeHtmlAttr(qLoc(node, "desc"))} <span class="font-mono">(${st.current}/${st.target})</span></div>
                    <div class="text-[11px] font-mono font-bold text-amber-500">+${node.rewardBux} Bux • +${node.rewardXP} XP</div>
                  </div>
                </div>
                <button type="button" onclick="claimQuestTreeNode('${node.id}')" ${st.ready ? "" : "disabled"} class="rblx-btn ${btnClass} px-3 py-1.5 text-xs shrink-0">
                  ${escapeHtmlAttr(btnLabel)}
                </button>
              </div>
              <div class="w-full h-1.5 bg-slate-500/20 rounded-full overflow-hidden">
                <div class="h-full transition-all duration-300" style="width:${st.pct}%; background:${branch.accent};"></div>
              </div>
            </div>
            ${connector}
          </div>`;
        }).join("");

        return `<div class="p-3 rounded-2xl border-2 border-slate-700/35 bg-black/5 space-y-2">
          <div class="flex items-center gap-2 font-display font-bold text-sm">
            <span>${branch.icon}</span>
            <span>${escapeHtmlAttr(qLoc(branch, "name"))}</span>
          </div>
          <div>${nodesHtml}</div>
        </div>`;
      }).join("");
    }

    function claimQuestTreeNode(id) {
      const node = getAllQuestTreeNodes().find(n => n.id === id);
      if (!node) return;
      const st = getQuestTreeNodeStatus(node);
      if (!st.ready || st.claimed) return;

      if (!state.questTreeClaimed) state.questTreeClaimed = {};
      state.questTreeClaimed[node.id] = true;
      state.bux += node.rewardBux;
      Sound.levelUp();
      spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.4, 24, ["6", "7"]);
      if (typeof addRobloxChat === "function") {
        addRobloxChat("QuestTree", `Unlocked ${qLoc(node, "title")} (+${node.rewardBux} Bux)`, "text-purple-300");
      }
      showToast(`${t("questTreeToastPrefix")} ${qLoc(node, "title")} (+${node.rewardBux} Bux, +${node.rewardXP} XP)`);
      addXP(node.rewardXP);
      saveState();
      updateHUD();
      updateQuestHUD();
      renderQuestsDialogBody();
    }

    function renderQuestsDialogBody() {
      document.getElementById("dq-streak").textContent = state.daily.streak;
      document.getElementById("dq-list").innerHTML = state.daily.quests.map(q => {
        const tpl = QUEST_TEMPLATES.find(x => x.id === q.id) || q;
        const pct = Math.round((q.progress / q.target) * 100);
        const ready = q.progress >= q.target && !q.claimed;
        return `<div class="p-3.5 rounded-2xl border-2 border-slate-700/40 bg-black/5 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="font-display font-bold text-sm">${escapeHtmlAttr(qLoc(tpl, "title"))}</div>
              <div class="text-xs font-semibold xp-meta-text">${escapeHtmlAttr(qLoc(tpl, "desc"))} <span class="font-mono">(${q.progress}/${q.target})</span></div>
            </div>
            <button type="button" onclick="claimQuest('${q.id}')" ${ready ? "" : "disabled"} class="rblx-btn ${q.claimed ? "btn-rblx-white" : ready ? "btn-rblx-green" : "btn-rblx-white"} px-3 py-1.5 text-xs shrink-0">
              ${q.claimed ? escapeHtmlAttr(t("questsClaimed")) : `+${q.reward} Bux`}
            </button>
          </div>
          <div class="w-full h-2 bg-slate-500/20 rounded-full overflow-hidden">
            <div class="h-full bg-emerald-500 transition-all duration-300" style="width:${pct}%"></div>
          </div>
        </div>`;
      }).join("");

      const allDone = state.daily.quests.every(q => q.progress >= q.target);
      const grandBtn = document.getElementById("dq-grand-btn");
      grandBtn.disabled = !allDone || state.daily.grandClaimed;
      grandBtn.className = `rblx-btn ${allDone && !state.daily.grandClaimed ? "btn-rblx-green" : "btn-rblx-dark"} px-4 py-2 text-xs sm:text-sm w-full sm:w-auto shrink-0`;
      grandBtn.textContent = state.daily.grandClaimed ? t("questsClaimed") : allDone ? t("questsClaim500") : t("questsLocked");

      renderQuestTreeBody();
      switchQuestsTab(activeQuestsTab);
    }

    function openQuestsModal() {
      renderQuestsDialogBody();
      const dlg = document.getElementById("quests-modal");
      if (!dlg) return;
      if (typeof dlg.showModal === "function") {
        if (!dlg.open) dlg.showModal();
      } else {
        dlg.setAttribute("open", "");
      }
    }

    function closeQuestsModal() {
      const dlg = document.getElementById("quests-modal");
      if (!dlg) return;
      if (typeof dlg.close === "function" && dlg.open) dlg.close();
      else dlg.removeAttribute("open");
    }

    function claimQuest(id) {
      const q = state.daily.quests.find(x => x.id === id);
      if (!q || q.claimed || q.progress < q.target) return;
      q.claimed = true;
      state.bux += q.reward;
      Sound.coin();
      spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.4, 20);
      addXP(50);
      saveState();
      updateHUD();
      updateQuestHUD();
      renderQuestsDialogBody();
    }

    function claimGrandPrize() {
      const allDone = state.daily.quests.every(q => q.progress >= q.target);
      if (!allDone || state.daily.grandClaimed) return;
      state.daily.grandClaimed = true;
      state.bux += 500;
      addXP(150);
      saveState();
      hatchMysteryCrate(0, true);
      updateHUD();
      updateQuestHUD();
      renderQuestsDialogBody();
    }

    function startMidnightTimer() {
      setInterval(() => {
        if (getTodayStr() !== state.daily.date) {
          ensureDailyQuests();
          if (document.getElementById("quests-modal")?.open) {
            renderQuestsDialogBody();
          }
        }
        const now = new Date();
        const mid = new Date(now);
        mid.setHours(24, 0, 0, 0);
        const diff = Math.max(0, Math.floor((mid - now) / 1000));
        const h = String(Math.floor(diff / 3600)).padStart(2, "0");
        const m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
        const s = String(diff % 60).padStart(2, "0");
        const el = document.getElementById("dq-timer");
        if (el) el.textContent = `${h}:${m}:${s}`;
      }, 1000);
    }

    // Keyboard arrow navigation inside the Quests tablist
    document.addEventListener("DOMContentLoaded", () => {
      const tablist = document.getElementById("quests-tablist");
      if (!tablist) return;
      tablist.addEventListener("keydown", e => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return;
        e.preventDefault();
        const nextTab = e.key === "Home"
          ? "daily"
          : e.key === "End"
            ? "tree"
            : activeQuestsTab === "daily" ? "tree" : "daily";
        switchQuestsTab(nextTab);
        document.getElementById(nextTab === "tree" ? "quests-tab-tree" : "quests-tab-daily")?.focus();
      });
    });

    // Safari / older browser light-dismiss fallback for <dialog closedby="any">
    (function initDialogLightDismissFallback() {
      if (typeof HTMLDialogElement === "undefined" || "closedBy" in HTMLDialogElement.prototype) return;
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      document.addEventListener("DOMContentLoaded", () => {
        for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
          let pressedOutside = false;
          dialog.addEventListener("pointerdown", e => { pressedOutside = outside(e, dialog); });
          dialog.addEventListener("pointerup", e => {
            if (pressedOutside && outside(e, dialog)) dialog.close();
          });
        }
      });
    })();
