    /* =========================================================================
       1. I18N & PERSISTENT STATE
       ========================================================================= */
    const I18N = {
      vi: {
        navMap: "Bản đồ Obby", navCards: "Thẻ 3D", navLib: "Thư viện", navShop: "Cửa hàng", navImport: "Nhập 5K+",
        questsBtn: "Nhiệm vụ", questsTitle: "📜 Nhiệm vụ hàng ngày",
        welcome: "🙌 6-7! Sẵn sàng nhảy Roblox Vocab Obby chưa?",
        feverMsg: "🔥 CHẾ ĐỘ 6-7 FEVER! NHÂN ĐÔI BLOXBUX & XP!",
        oofMsg: ["OOF! Thử lại nhé!", "Ối! Rơi khỏi bục rồi, cố lên!", "OOF! Xem đáp án đúng bên dưới nhé!"]
      },
      tr: {
        navMap: "Obby Haritası", navCards: "3D Kartlar", navLib: "Kütüphane", navShop: "Mağaza", navImport: "5K+ Yükle",
        questsBtn: "Görevler", questsTitle: "📜 Günlük Görevler",
        welcome: "🙌 6-7! Roblox Vocab Obby'ye atlamaya hazır mısın?",
        feverMsg: "🔥 6-7 FEVER MODU! 2X BLOXBUX VE XP!",
        oofMsg: ["OOF! Tekrar dene!", "Eyvah! Platformdan düştün, devam!", "OOF! Doğru cevaba göz at!"]
      },
      both: {
        navMap: "Obby Map", navCards: "3D Cards", navLib: "Library", navShop: "Crates & Shop", navImport: "Import 5K+",
        questsBtn: "Quests", questsTitle: "📜 Günlük Görevler / Nhiệm vụ hàng ngày",
        welcome: "🙌 6-7! Ready for Roblox Vocab Obby? (VN + TR)",
        feverMsg: "🔥 6-7 FEVER MODE! 2X BLOXBUX & XP!",
        oofMsg: ["OOF! Try again! / Thử lại! / Tekrar dene!"]
      }
    };

    const STORAGE_KEY = "roblox_67_vocab_obby_v5";
    let state = {
      lang: "both",
      bux: 150,
      xp: 0,
      muted: false,
      ownedHats: ["none"],
      equippedHat: "none",
      ownedPets: ["none"],
      equippedPet: "none",
      mastered: {},
      feverCount: 0,
      daily: { date: "", streak: 1, grandClaimed: false, quests: [] }
    };

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) state = { ...state, ...JSON.parse(raw) };
      } catch (e) {}
    }
    function saveState() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    }
    function t(key) {
      return (I18N[state.lang] && I18N[state.lang][key]) || I18N.both[key] || key;
    }

    /* =========================================================================
       2. WEB AUDIO SYNTHESIZER & SPEECH API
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
      hype() { this.tone(523, 0.12, "sawtooth", 0.11); this.tone(659, 0.12, "sawtooth", 0.11, 0.1); this.tone(784, 0.26, "sawtooth", 0.12, 0.2); },
      oof() { this.tone(240, 0.14, "sawtooth", 0.16); this.tone(145, 0.24, "sawtooth", 0.18, 0.09); },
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
       3. 20 THEMATIC ROBLOX WORLD GROUPS (400 CURATED A1-A2 WORDS) + 5,500+ MEGA POOL
       ========================================================================= */
