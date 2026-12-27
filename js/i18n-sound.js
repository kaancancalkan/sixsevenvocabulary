    /* =========================================================================
       1. I18N, ROBLOX RANK SYSTEM & PERSISTENT STATE
       ========================================================================= */
    const I18N = {
      vi: {
        navMap: "Bản đồ Obby", navCards: "Thẻ 3D", navLib: "Thư viện", navShop: "Catalog", navImport: "Nhập 5K+",
        questsBtn: "Nhiệm vụ", questsTitle: "Nhiệm vụ hàng ngày",
        welcome: "Sẵn sàng chinh phục 26 thế giới Roblox Vocab Obby chưa? Chọn một bản đồ để bắt đầu.",
        feverMsg: "6-7 FEVER! Nhân đôi BloxBux & XP đang kích hoạt!",
        levelUpTitle: "LÊN CẤP ROBLOX!",
        happy67: ["6-7 chuẩn nhịp! Tiếp tục giữ chuỗi combo nhé.", "SIX-SEVEN! Nhảy mượt như pro Tower of Hell!", "6-7! Phản xạ cực nhanh, cộng thêm XP!"],
        oofMsg: ["OOF! Trượt nhịp 6-7 rồi — đang hồi sinh trên SpawnLocation...", "OOF! Chạm gạch lava! Đã bật ForceField, xem đáp án bên dưới nhé.", "OOF! Thử lại ở bệ tiếp theo nào!"]
      },
      tr: {
        navMap: "Obby Haritası", navCards: "3D Kartlar", navLib: "Kütüphane", navShop: "Catalog", navImport: "5K+ Yükle",
        questsBtn: "Görevler", questsTitle: "Günlük Görevler",
        welcome: "26 Roblox dünyasında kelime parkuruna hazır mısın? Başlamak için bir harita seç.",
        feverMsg: "6-7 FEVER AKTİF! 2x BloxBux ve 2x XP kazanıyorsun!",
        levelUpTitle: "SEVİYE ATLADIN!",
        happy67: ["6-7 tam isabet! Seriyi bozmadan devam et.", "SIX-SEVEN! Gerçek bir Tower of Hell oyuncusu!", "6-7! Harika refleks, BloxBux ve XP eklendi."],
        oofMsg: ["OOF! 6-7 kaçtı, karakter dağıldı — SpawnLocation üzerinde doğuyor...", "OOF! Lav bloğuna bastın! ForceField açıldı, doğru cevaba göz at.", "OOF! Sorun yok, bir sonraki platformda toparla!"]
      },
      both: {
        navMap: "Obby Map", navCards: "3D Cards", navLib: "Library", navShop: "Catalog", navImport: "Import 5K+",
        questsBtn: "Quests", questsTitle: "Daily Quests",
        welcome: "Ready to run 26 Roblox worlds? Pick a stage below or test /e 67 in the viewport.",
        feverMsg: "6-7 FEVER MODE — 2X BLOXBUX & XP ACTIVE",
        levelUpTitle: "LEVEL UP!",
        happy67: ["6-7 nailed! Clean landing on the next stud.", "SIX-SEVEN! Smooth R6 combo — keep the streak alive!"],
        oofMsg: ["OOF! Missed the jump — respawning with ForceField..."]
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

      // Realistic Duolingo-Style Voice Engine:
      // 1) Real human studio pronunciation via Free Dictionary API (cached, AbortSignal.timeout)
      // 2) Pitch-preserved Slow Turtle Mode (0.68x) + Neural SpeechSynthesis fallback
      // 3) Live .is-speaking visual waveform state on clicked word chips
      audioCache: new Map(),
      currentAudio: null,
      preferredVoice: null,
      _voicesInitialized: false,
      _speakingEls: new Set(),

      initVoices() {
        if (this._voicesInitialized || !("speechSynthesis" in window)) return;
        this._voicesInitialized = true;
        const pickBest = () => {
          const voices = window.speechSynthesis.getVoices() || [];
          if (!voices.length) return;
          const badNames = /albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|hysterical|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|espeak/i;
          const enVoices = voices.filter(v => /^en[-_]/i.test(v.lang) && !badNames.test(v.name));
          if (!enVoices.length) return;

          const score = (v) => {
            let s = 0;
            const n = v.name || "";
            if (/en[-_]US/i.test(v.lang)) s += 20;
            else if (/en[-_]GB/i.test(v.lang)) s += 15;
            else s += 8;

            if (/natural|neural/i.test(n)) s += 100;
            if (/online/i.test(n) && /microsoft/i.test(n)) s += 90;
            if (/premium|enhanced|siri/i.test(n)) s += 85;
            if (/aria|jenny|guy|emma|ava|zoe|allison|nicky|andrew|brian/i.test(n)) s += 45;
            if (/google us english/i.test(n)) s += 75;
            if (/google uk english/i.test(n)) s += 65;
            if (/samantha|alex|daniel|karen|moira|tessa/i.test(n)) s += 40;
            if (!v.localService) s += 15;
            return s;
          };

          const ranked = enVoices.toSorted((a, b) => score(b) - score(a));
          this.preferredVoice = ranked[0];
        };

        pickBest();
        if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
          window.speechSynthesis.onvoiceschanged = pickBest;
        }
      },

      _markSpeaking(cleanText, triggerEl, active) {
        if (!active) {
          for (const el of this._speakingEls) el.classList.remove("is-speaking");
          this._speakingEls.clear();
          return;
        }
        const targets = [];
        if (triggerEl && triggerEl.classList) targets.push(triggerEl);
        const norm = cleanText.toLowerCase();
        document.querySelectorAll("[data-speak]").forEach(el => {
          if ((el.getAttribute("data-speak") || "").trim().toLowerCase() === norm) {
            targets.push(el);
          }
        });
        for (const el of targets) {
          el.classList.add("is-speaking");
          this._speakingEls.add(el);
        }
      },

      stopSpeech() {
        this._markSpeaking("", null, false);
        if (this.currentAudio) {
          try {
            this.currentAudio.pause();
            this.currentAudio.currentTime = 0;
          } catch (e) {}
          this.currentAudio = null;
        }
        if ("speechSynthesis" in window) {
          try { window.speechSynthesis.cancel(); } catch (e) {}
        }
      },

      speakNeuralFallback(text, { slow = false, triggerEl = null } = {}) {
        if (state.muted || !("speechSynthesis" in window)) return;
        try {
          this.initVoices();
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = this.preferredVoice ? this.preferredVoice.lang : "en-US";
          if (this.preferredVoice) u.voice = this.preferredVoice;
          u.rate = slow ? 0.62 : 0.96;
          u.pitch = 1.0;
          u.volume = 1.0;
          this._markSpeaking(text, triggerEl, true);
          const clear = () => this._markSpeaking("", null, false);
          u.onend = clear;
          u.onerror = clear;
          window.speechSynthesis.speak(u);
        } catch (e) {
          this._markSpeaking("", null, false);
        }
      },

      async fetchHumanAudioUrl(word) {
        const key = word.toLowerCase().trim();
        if (this.audioCache.has(key)) return this.audioCache.get(key);

        try {
          const signal = typeof AbortSignal !== "undefined" && AbortSignal.timeout
            ? AbortSignal.timeout(1400)
            : undefined;
          const res = await fetch(
            `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`,
            signal ? { signal } : undefined
          );
          if (!res.ok) {
            this.audioCache.set(key, null);
            return null;
          }
          const data = await res.json();
          const phonetics = [];
          for (const entry of data || []) {
            if (Array.isArray(entry.phonetics)) phonetics.push(...entry.phonetics);
          }
          const urls = phonetics.map(p => p && p.audio).filter(Boolean);
          const bestUrl =
            urls.find(u => /-us\.mp3/i.test(u)) ||
            urls.find(u => /-uk\.mp3/i.test(u)) ||
            urls[0] ||
            null;

          this.audioCache.set(key, bestUrl);
          return bestUrl;
        } catch (e) {
          return null;
        }
      },

      async speak(text, opts = {}) {
        if (state.muted || !text) return;
        const clean = String(text).trim();
        if (!clean) return;
        const slow = Boolean(opts && opts.slow);
        const triggerEl = (opts && opts.triggerEl) || null;
        if (opts && opts.trackQuest && typeof trackQuestProgress === "function") {
          trackQuestProgress("audio_ear", 1);
        }

        this.initVoices();
        this.stopSpeech();

        // Use real human studio pronunciation for single English words
        const isSingleWord = /^[a-zA-Z'-]+$/.test(clean);
        if (isSingleWord) {
          const url = await this.fetchHumanAudioUrl(clean);
          if (url && !state.muted) {
            try {
              const audio = new Audio(url);
              audio.volume = 1.0;
              if ("preservesPitch" in audio) audio.preservesPitch = true;
              if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = true;
              audio.playbackRate = slow ? 0.68 : 1.0;
              this.currentAudio = audio;
              this._markSpeaking(clean, triggerEl, true);
              const clear = () => {
                if (this.currentAudio === audio) this.currentAudio = null;
                this._markSpeaking("", null, false);
              };
              audio.addEventListener("ended", clear, { once: true });
              audio.addEventListener("error", clear, { once: true });
              await audio.play();
              return;
            } catch (e) {
              this._markSpeaking("", null, false);
            }
          }
        }

        this.speakNeuralFallback(clean, { slow, triggerEl });
      }
    };

    // Preload voices early so the best neural voice is ready on first click
    window.Sound = Sound;
    Sound.initVoices();

    /**
     * Escape HTML special chars safely for attributes and text
     */
    function escapeHtmlAttr(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }

    /**
     * Render Duolingo-style tappable English word token(s).
     * Every individual English word in a phrase (or single word) is clickable
     * and pronounces itself immediately with a subtle animated audio underline & wave!
     */
    function renderSpeakableWords(enText, extraCls = "") {
      const raw = String(enText ?? "").trim();
      if (!raw) return "";
      const parts = raw.split(/\s+/);
      if (parts.length === 1) {
        const safe = escapeHtmlAttr(raw);
        return `<span role="button" tabindex="0" data-speak="${safe}" data-stop-flip="1" class="duo-word-chip ${extraCls}" title="Tap to pronounce &quot;${safe}&quot;">
          <span class="duo-word-text">${safe}</span>
          <span class="duo-wave" aria-hidden="true"><i></i><i></i><i></i></span>
        </span>`;
      }
      // Multi-word phrase: each word token is clickable individually + whole-phrase audio chip
      const tokensHtml = parts.map(tok => {
        const cleanTok = tok.replace(/^[^a-zA-Z0-9'-]+|[^a-zA-Z0-9'-]+$/g, "") || tok;
        const safeTok = escapeHtmlAttr(cleanTok);
        const safeDisp = escapeHtmlAttr(tok);
        return `<span role="button" tabindex="0" data-speak="${safeTok}" data-stop-flip="1" class="duo-word-chip ${extraCls}" title="Tap to pronounce &quot;${safeTok}&quot;"><span class="duo-word-text">${safeDisp}</span></span>`;
      }).join(" ");
      const safeFull = escapeHtmlAttr(raw);
      return `<span class="inline-flex flex-wrap items-center justify-center gap-1.5">${tokensHtml}<button type="button" data-speak="${safeFull}" data-stop-flip="1" class="duo-phrase-speaker" title="Pronounce full phrase &quot;${safeFull}&quot;" aria-label="Pronounce ${safeFull}"><svg class="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.5 4.2 5.2 7.5H2.5v5h2.7l4.3 3.3V4.2Zm3.7 2.3a1 1 0 0 1 1.4 0 5.2 5.2 0 0 1 0 7 1 1 0 1 1-1.4-1.4 3.2 3.2 0 0 0 0-4.2 1 1 0 0 1 0-1.4Z"/></svg></button></span>`;
    }

    // Global Event Delegation for Duolingo-style tap-to-speak anywhere in the DOM
    document.addEventListener("click", e => {
      const target = e.target.closest("[data-speak]");
      if (!target) return;
      if (target.hasAttribute("data-stop-flip")) {
        e.stopPropagation();
      }
      const word = target.getAttribute("data-speak");
      const isSlow = target.getAttribute("data-speak-slow") === "1";
      if (word) {
        Sound.speak(word, { slow: isSlow, triggerEl: target, trackQuest: true });
      }
    });

    document.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const target = e.target.closest?.("[data-speak]");
      if (!target || target.tagName === "BUTTON") return;
      e.preventDefault();
      e.stopPropagation();
      const word = target.getAttribute("data-speak");
      const isSlow = target.getAttribute("data-speak-slow") === "1";
      if (word) {
        Sound.speak(word, { slow: isSlow, triggerEl: target, trackQuest: true });
      }
    });

    /* =========================================================================
       3. 26 THEMATIC ROBLOX WORLD GROUPS (520 CURATED A1-B1 WORDS) + 6,500+ MEGA POOL
       ========================================================================= */
