    /* =========================================================================
       1. I18N, ROBLOX RANK SYSTEM & PERSISTENT STATE
       ========================================================================= */
    const I18N = {
      vi: {
        navMap: "Bản đồ Obby", navCards: "Thẻ 3D", navLib: "Thư viện", navShop: "Catalog & Pet", navImport: "Nhập 5K+",
        questsBtn: "Nhiệm vụ", questsTitle: "📜 Nhiệm vụ Roblox hàng ngày",
        welcome: "🙌 /e 67! Sẵn sàng nhảy Roblox Vocab Obby chưa?",
        feverMsg: "🔥 CHẾ ĐỘ 6-7 FEVER! NHÂN ĐÔI BLOXBUX & XP!",
        levelUpTitle: "LÊN CẤP ROBLOX! 🎉",
        happy67: ["🙌 6-7! Chuẩn quá! Nhân vật nhảy ăn mừng!", "🤩 SIX-SEVEN! Pro Tower of Hell luôn!", "🔥 6-7! Quá đỉnh, lên XP cực nhanh!"],
        oofMsg: ["💀 OOF! Rơi mất 6-7 rồi! Đang respawn...", "😵 OOF! Chạm gạch lava! Bật ForceField hồi sinh!", "💀 OOF! Thử lại nào, xem đáp án bên dưới nhé!"]
      },
      tr: {
        navMap: "Obby Haritası", navCards: "3D Kartlar", navLib: "Kütüphane", navShop: "Catalog & Pet", navImport: "5K+ Yükle",
        questsBtn: "Görevler", questsTitle: "📜 Günlük Roblox Görevleri",
        welcome: "🙌 /e 67! Roblox Vocab Obby'de 6-7 yapmaya hazır mısın?",
        feverMsg: "🔥 6-7 FEVER MODU! 2X BLOXBUX VE XP!",
        levelUpTitle: "ROBLOX SEVİYE ATLADIN! 🎉",
        happy67: ["🙌 6-7! Süper yaptın! Karakter mutluluktan uçuyor!", "🤩 SIX-SEVEN! Tam bir Tower of Hell prosu!", "🔥 6-7! Harika kombo, BloxBux yağdı!"],
        oofMsg: ["💀 OOF! 6-7 olmadı, parçalandın! Respawn oluyor...", "😵 OOF! Lava bloğuna bastın! ForceField açıldı!", "💀 OOF! Tekrar dene, doğru cevaba göz at!"]
      },
      both: {
        navMap: "Obby Map", navCards: "3D Cards", navLib: "Library", navShop: "Catalog & Pets", navImport: "Import 5K+",
        questsBtn: "Quests", questsTitle: "📜 Roblox Daily Quests / Günlük Görevler",
        welcome: "🙌 /e 67! Do the 6-7 gesture in Roblox Vocab Obby! (A1–B1)",
        feverMsg: "🔥 6-7 FEVER MODE! 2X BLOXBUX & XP!",
        levelUpTitle: "ROBLOX LEVEL UP! 🎉",
        happy67: ["🙌 6-7! Nailed it! / Quá đỉnh! / Süper yaptın!", "🤩 SIX-SEVEN! Happy R6 Victory Dance!"],
        oofMsg: ["💀 OOF! Dropped 6-7! Respawning on SpawnLocation..."]
      }
    };

    const STORAGE_KEY = "roblox_67_vocab_obby_v5";
    let state = {
      lang: "both",
      bux: 150,
      xp: 0,
      level: 1,
      muted: false,
      ownedHats: ["none"],
      equippedHat: "none",
      ownedPets: ["none"],
      equippedPet: "none",
      mastered: {},
      stageStars: {},
      feverCount: 0,
      daily: { date: "", streak: 1, grandClaimed: false, quests: [] }
    };

    const ROBLOX_RANKS = [
      { minLv: 1,  title: "Bacon Hair",        icon: "🥓" },
      { minLv: 3,  title: "Guest 67",          icon: "🧱" },
      { minLv: 6,  title: "Obby Runner",       icon: "🏃" },
      { minLv: 10, title: "Tower of Hell Pro", icon: "🔥" },
      { minLv: 15, title: "Bloxburg Builder",  icon: "🏠" },
      { minLv: 20, title: "Dominus Legend",    icon: "😈" },
      { minLv: 30, title: "Roblox Admin",      icon: "👑" }
    ];

    function getXPForLevel(lvl) {
      if (lvl <= 1) return 0;
      return Math.floor(100 * (lvl - 1) + 40 * (lvl - 1) * (lvl - 2));
    }

    function getRankForLevel(lvl) {
      let chosen = ROBLOX_RANKS[0];
      for (const r of ROBLOX_RANKS) {
        if (lvl >= r.minLv) chosen = r;
      }
      return chosen;
    }

    function getLevelInfo(xp = state.xp) {
      let lvl = 1;
      while (xp >= getXPForLevel(lvl + 1) && lvl < 99) {
        lvl++;
      }
      const curFloor = getXPForLevel(lvl);
      const nextFloor = getXPForLevel(lvl + 1);
      const xpInLevel = xp - curFloor;
      const xpNeeded = Math.max(1, nextFloor - curFloor);
      const progressPct = Math.min(100, Math.round((xpInLevel / xpNeeded) * 100));
      return {
        level: lvl,
        currentLevelXP: curFloor,
        nextLevelXP: nextFloor,
        xpInLevel,
        xpNeeded,
        progressPct,
        rank: getRankForLevel(lvl)
      };
    }

    function addXP(amount) {
      if (!amount || amount <= 0) return;
      const oldLevel = getLevelInfo(state.xp).level;
      state.xp += amount;
      const info = getLevelInfo(state.xp);
      state.level = info.level;

      if (info.level > oldLevel) {
        const bonusBux = 50 * info.level;
        state.bux += bonusBux;
        saveState();
        if (typeof triggerLevelUpCelebration === "function") {
          triggerLevelUpCelebration(info.level, bonusBux, info.rank);
        }
      } else {
        saveState();
      }
      if (typeof updateHUD === "function") updateHUD();
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) state = { ...state, ...JSON.parse(raw) };
        if (!state.stageStars) state.stageStars = {};
        state.level = getLevelInfo(state.xp).level;
      } catch (e) {}
    }
    function saveState() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    }
    function t(key) {
      return (I18N[state.lang] && I18N[state.lang][key]) || I18N.both[key] || key;
    }

    /* =========================================================================
       2. WEB AUDIO SYNTHESIZER & SPEECH API (ROBLOX FX)
       ========================================================================= */
    const Sound = {
      ctx: null,
      init() {
        if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (this.ctx.state === "suspended") this.ctx.resume();
      },
      tone(freq, dur, type = "sine", vol = 0.14, delay = 0) {
        if (state.muted) return;
        try {
          this.init();
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
          gain.gain.setValueAtTime(vol, this.ctx.currentTime + delay);
          gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + dur);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(this.ctx.currentTime + delay);
          osc.stop(this.ctx.currentTime + delay + dur);
        } catch (e) {}
      },
      jump() { this.tone(320, 0.12, "square", 0.1); this.tone(540, 0.14, "triangle", 0.12, 0.06); },
      coin() { this.tone(987, 0.1, "sine", 0.14); this.tone(1318, 0.22, "sine", 0.14, 0.08); },
      combo(n) { const base = 440 + Math.min(n, 10) * 55; this.tone(base, 0.12, "triangle", 0.15); this.tone(base * 1.25, 0.18, "triangle", 0.15, 0.07); },
      sixSeven() {
        // Rhythmic upbeat "6-7! 6-7!" bounce riff
        this.tone(587, 0.11, "triangle", 0.15, 0);
        this.tone(659, 0.14, "triangle", 0.16, 0.12);
        this.tone(784, 0.12, "triangle", 0.15, 0.26);
        this.tone(880, 0.22, "triangle", 0.16, 0.38);
      },
      hype() { this.tone(523, 0.12, "sawtooth", 0.11); this.tone(659, 0.12, "sawtooth", 0.11, 0.1); this.tone(784, 0.26, "sawtooth", 0.12, 0.2); },
      oof() {
        // Classic Roblox-inspired descending OOF! thud
        this.tone(290, 0.11, "sawtooth", 0.18, 0);
        this.tone(195, 0.16, "sawtooth", 0.19, 0.07);
        this.tone(125, 0.26, "triangle", 0.18, 0.15);
      },
      respawn() { this.tone(360, 0.12, "sine", 0.1); this.tone(540, 0.14, "sine", 0.1, 0.09); this.tone(720, 0.18, "sine", 0.1, 0.18); },
      emote() { this.tone(494, 0.09, "triangle", 0.12); this.tone(659, 0.11, "triangle", 0.12, 0.08); this.tone(784, 0.14, "triangle", 0.12, 0.16); },
      levelUp() {
        [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.22, "triangle", 0.16, i * 0.09));
      },
      crate() { [440, 554, 659, 880].forEach((f, i) => this.tone(f, 0.18, "triangle", 0.15, i * 0.08)); },
      speak(text) {
        if (state.muted || !("speechSynthesis" in window)) return;
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = "en-US";
          u.rate = 0.92;
          window.speechSynthesis.speak(u);
        } catch (e) {}
      }
    };

    /* =========================================================================
       3. 26 THEMATIC ROBLOX WORLD GROUPS (520 CURATED A1-B1 WORDS) + 6,500+ MEGA POOL
       ========================================================================= */
