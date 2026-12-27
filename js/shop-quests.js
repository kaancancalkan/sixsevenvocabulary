    const HATS = [
      { id: "none", name: "Bacon Hair (Default)", icon: "🥓", price: 0 },
      { id: "crown", name: "Blox Crown", icon: "👑", price: 120 },
      { id: "dominus", name: "6-7 Dominus Aureus", icon: "😈", price: 250 },
      { id: "wings", name: "Rainbow Obby Wings", icon: "🌈", price: 200 },
      { id: "viking", name: "Valkyrie Helm", icon: "🛡️", price: 150 },
      { id: "tophat", name: "Builder Club Hat", icon: "🎩", price: 180 }
    ];
    const PETS = [
      { id: "none", name: "No Pet", icon: "🚫", price: 0 },
      { id: "cat", name: "Adopt Me Cube Cat", icon: "🐱", price: 140 },
      { id: "doge", name: "Golden Doge", icon: "🐶", price: 200 },
      { id: "dragon", name: "Neon 6-7 Dragon", icon: "🐉", price: 320 },
      { id: "slime", name: "Pet Sim Slime", icon: "🟢", price: 110 }
    ];

    function renderMascotGear() {
      const hat = state.equippedHat;
      const hf = document.getElementById("gear-hero-front");
      const hb = document.getElementById("gear-hero-back");
      if (hf) hf.innerHTML = "";
      if (hb) hb.innerHTML = "";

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
        petSlot.innerHTML = "";
      }
    }

    function renderShop() {
      document.getElementById("shop-hats").innerHTML = HATS.map(h => {
        const owned = state.ownedHats.includes(h.id);
        const eq = state.equippedHat === h.id;
        return `<div class="p-3 rounded-2xl border-2 border-slate-900 bg-slate-50 flex flex-col items-center gap-1.5 text-center">
          <div class="text-3xl">${h.icon}</div>
          <div class="font-display font-bold text-sm">${h.name}</div>
          <button onclick="buyOrEquip('hat','${h.id}',${h.price})" class="rblx-btn ${eq ? 'btn-rblx-green' : owned ? 'btn-rblx-blue' : 'btn-rblx-yellow'} px-3 py-1 text-xs w-full">
            ${eq ? 'Equipped ✓' : owned ? 'Equip' : `${h.price} 🪙`}
          </button>
        </div>`;
      }).join("");

      document.getElementById("shop-pets").innerHTML = PETS.map(p => {
        const owned = state.ownedPets.includes(p.id);
        const eq = state.equippedPet === p.id;
        return `<div class="p-3 rounded-2xl border-2 border-slate-900 bg-slate-50 flex flex-col items-center gap-1.5 text-center">
          <div class="text-3xl">${p.icon}</div>
          <div class="font-display font-bold text-sm">${p.name}</div>
          <button onclick="buyOrEquip('pet','${p.id}',${p.price})" class="rblx-btn ${eq ? 'btn-rblx-green' : owned ? 'btn-rblx-blue' : 'btn-rblx-yellow'} px-3 py-1 text-xs w-full">
            ${eq ? 'Equipped ✓' : owned ? 'Equip' : `${p.price} 🪙`}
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
        if (state.bux < price) { showToast("Not enough BloxBux! Play Obby or Flashcards! 🪙"); return; }
        state.bux -= price;
        ownedArr.push(id);
        if (type === "hat") state.equippedHat = id; else state.equippedPet = id;
        Sound.crate();
        animateMascots("cheer");
        if (typeof addRobloxChat === "function") addRobloxChat("Catalog", `Equipped new ${type}: ${id}! ✨`, "text-yellow-300");
        spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.4, 30);
      }
      saveState();
      updateHUD();
      renderMascotGear();
      renderShop();
    }

    function hatchMysteryCrate(cost = 100, freeGolden = false) {
      if (!freeGolden && state.bux < cost) {
        showToast("Need 100 🪙 BloxBux to hatch a crate!");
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
        msg = `🎁 Duplicate ${pick.icon} ${pick.name}! Refunded +60 🪙 BloxBux!`;
      } else {
        ownedArr.push(pick.id);
        if (pick.kind === "hat") state.equippedHat = pick.id; else state.equippedPet = pick.id;
        msg = `🎉 UNLOCKED & EQUIPPED: ${pick.icon} ${pick.name}!`;
      }
      Sound.crate();
      animateMascots("67-happy");
      if (typeof addRobloxChat === "function") addRobloxChat("Crate", msg, "text-emerald-300");
      spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.35, 45, ["6", "7", "🎁", "★"]);
      const res = document.getElementById("crate-result");
      if (res) { res.textContent = msg; res.classList.remove("hidden"); }
      showToast(msg);
      saveState();
      updateHUD();
      renderMascotGear();
      renderShop();
    }

    /* =========================================================================
       5. DAILY QUESTS SYSTEM
       ========================================================================= */
    const QUEST_TEMPLATES = [
      { id: "obby_runner", title: "Tower of Hell Runner", desc: "Answer 8 Obby questions correctly", target: 8, reward: 120 },
      { id: "flash_master", title: "3D Card Collector", desc: "Master 5 Blox Flashcards", target: 5, reward: 100 },
      { id: "fever_hype", title: "6-7 Emote Legend", desc: "Trigger /e 67 or Fever 2 times", target: 2, reward: 90 },
      { id: "spell_pro", title: "Luau Block Speller", desc: "Complete 3 Block Spell words", target: 3, reward: 110 },
      { id: "audio_ear", title: "Super Listener", desc: "Listen to 4 English pronunciations", target: 4, reward: 80 }
    ];

    function getTodayStr() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    function ensureDailyQuests() {
      const today = getTodayStr();
      if (state.daily.date !== today || !state.daily.quests.length) {
        state.daily.streak = state.daily.date ? state.daily.streak + 1 : 1;
        state.daily.date = today;
        state.daily.grandClaimed = false;
        state.daily.quests = QUEST_TEMPLATES.map(q => ({ ...q, progress: 0, claimed: false }));
        saveState();
      }
      updateQuestHUD();
    }

    function trackQuestProgress(id, delta = 1) {
      const q = state.daily.quests.find(x => x.id === id);
      if (!q || q.progress >= q.target) return;
      q.progress = Math.min(q.target, q.progress + delta);
      if (q.progress === q.target) {
        Sound.coin();
        showToast(`📜 Quest Ready: ${q.title}! Claim +${q.reward} 🪙!`);
      }
      saveState();
      updateQuestHUD();
    }

    function updateQuestHUD() {
      const done = state.daily.quests.filter(q => q.progress >= q.target).length;
      const unclaimed = state.daily.quests.some(q => q.progress >= q.target && !q.claimed) || (done === 5 && !state.daily.grandClaimed);
      document.getElementById("hud-quest-count").textContent = `${done}/5`;
      document.getElementById("quest-badge").classList.toggle("hidden", !unclaimed);
    }

    function openQuestsModal() {
      document.getElementById("dq-streak").textContent = state.daily.streak;
      document.getElementById("dq-list").innerHTML = state.daily.quests.map(q => {
        const pct = Math.round((q.progress / q.target) * 100);
        const ready = q.progress >= q.target && !q.claimed;
        return `<div class="p-3 rounded-2xl border-2 border-slate-900 bg-white space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="font-display font-bold text-sm text-slate-900">${q.title}</div>
              <div class="text-xs font-bold text-slate-500">${q.desc} (${q.progress}/${q.target})</div>
            </div>
            <button onclick="claimQuest('${q.id}')" ${ready ? "" : "disabled"} class="rblx-btn ${q.claimed ? 'btn-rblx-white opacity-60' : ready ? 'btn-rblx-green' : 'btn-rblx-white opacity-60'} px-3 py-1 text-xs">
              ${q.claimed ? 'Claimed ✓' : `+${q.reward} 🪙`}
            </button>
          </div>
          <div class="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-900">
            <div class="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all" style="width:${pct}%"></div>
          </div>
        </div>`;
      }).join("");

      const allDone = state.daily.quests.every(q => q.progress >= q.target);
      const grandBtn = document.getElementById("dq-grand-btn");
      grandBtn.disabled = !allDone || state.daily.grandClaimed;
      grandBtn.textContent = state.daily.grandClaimed ? "Claimed ✓" : allDone ? "Claim 500 🪙!" : "Locked";
      document.getElementById("quests-modal").classList.remove("hidden");
    }

    function closeQuestsModal() { document.getElementById("quests-modal").classList.add("hidden"); }

    function claimQuest(id) {
      const q = state.daily.quests.find(x => x.id === id);
      if (!q || q.claimed || q.progress < q.target) return;
      q.claimed = true;
      state.bux += q.reward;
      Sound.coin();
      spawnCubes(window.innerWidth * 0.5, window.innerHeight * 0.4, 24);
      addXP(50);
      saveState();
      updateHUD();
      updateQuestHUD();
      openQuestsModal();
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
      openQuestsModal();
    }

    function startMidnightTimer() {
      setInterval(() => {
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

    /* =========================================================================
       6. OBBY GAMEPLAY (OBBY BLITZ & BLOCK SPELL) + 6-7 & OOF! ANIMATIONS
       ========================================================================= */
