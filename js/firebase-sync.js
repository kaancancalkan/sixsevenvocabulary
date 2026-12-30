/* =========================================================================
   GOOGLE FIREBASE CLOUD AUTO-SYNC ENGINE (FIRESTORE + AUTH)
   Automatically backs up & syncs player profile (state) and mid-level
   checkpoints (LevelCache) across devices with smart conflict merging.
   ========================================================================= */
(function () {
  const FB_CONFIG_OVERRIDE_KEY = "roblox_67_firebase_config_v1";
  const FB_META_KEY = "roblox_67_firebase_meta_v1";
  const FIREBASE_SDK_VER = "11.6.0";
  const PUSH_DEBOUNCE_MS = 1200;

  function hasValidConfig(cfg) {
    return Boolean(
      cfg &&
      typeof cfg === "object" &&
      typeof cfg.apiKey === "string" && cfg.apiKey.trim().length > 8 &&
      typeof cfg.projectId === "string" && cfg.projectId.trim().length > 2
    );
  }

  function loadStoredConfig() {
    try {
      const raw = localStorage.getItem(FB_CONFIG_OVERRIDE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (hasValidConfig(parsed)) return parsed;
      }
    } catch (e) {}
    return null;
  }

  function loadMeta() {
    try {
      const raw = localStorage.getItem(FB_META_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { lastSyncedAt: 0, localUpdatedAt: 0 };
  }

  function saveMeta(meta) {
    try { localStorage.setItem(FB_META_KEY, JSON.stringify(meta)); } catch (e) {}
  }

  function parseFirebaseConfigInput(rawText) {
    const text = String(rawText || "").trim();
    if (!text) return null;
    // Direct JSON attempt
    try {
      const parsed = JSON.parse(text);
      if (hasValidConfig(parsed)) return parsed;
    } catch (e) {}
    // Allow pasting Firebase Console JS snippet: const firebaseConfig = { apiKey: "...", ... };
    const fields = ["apiKey", "authDomain", "projectId", "storageBucket", "messagingSenderId", "appId", "measurementId"];
    const extracted = {};
    for (const f of fields) {
      const re = new RegExp(`["']?${f}["']?\\s*:\\s*["']([^"']+)["']`);
      const m = text.match(re);
      if (m && m[1]) extracted[f] = m[1].trim();
    }
    return hasValidConfig(extracted) ? extracted : null;
  }

  function mergePlayerStates(localRaw, cloudRaw, localTs, cloudTs) {
    const localState = typeof migrateSavedStateToV4 === "function" ? migrateSavedStateToV4(localRaw) : { ...localRaw };
    if (!cloudRaw || typeof cloudRaw !== "object") return { ...localState };
    const cloudState = typeof migrateSavedStateToV4 === "function" ? migrateSavedStateToV4(cloudRaw) : { ...cloudRaw };
    const cloudNewer = (cloudTs || 0) >= (localTs || 0);

    const ownedHats = Array.from(new Set([...(localState.ownedHats || ["none"]), ...(cloudState.ownedHats || ["none"])]));
    const ownedPets = Array.from(new Set([...(localState.ownedPets || ["none"]), ...(cloudState.ownedPets || ["none"])]));
    const questTreeClaimed = { ...(localState.questTreeClaimed || {}), ...(cloudState.questTreeClaimed || {}) };

    const wordProgress = { ...(localState.wordProgress || {}) };
    for (const [wid, cRec] of Object.entries(cloudState.wordProgress || {})) {
      if (!cRec || typeof cRec !== "object") continue;
      const lRec = wordProgress[wid];
      if (!lRec) {
        wordProgress[wid] = { ...cRec };
      } else {
        const cSeen = Number(cRec.lastSeenAt) || 0;
        const lSeen = Number(lRec.lastSeenAt) || 0;
        if (cSeen > lSeen) {
          wordProgress[wid] = {
            ...cRec,
            mistakes: Math.max(Number(lRec.mistakes) || 0, Number(cRec.mistakes) || 0)
          };
        } else if (lSeen > cSeen) {
          wordProgress[wid] = {
            ...lRec,
            mistakes: Math.max(Number(lRec.mistakes) || 0, Number(cRec.mistakes) || 0)
          };
        } else {
          const bestScore = Math.max(Number(lRec.masteryScore) || 0, Number(cRec.masteryScore) || 0);
          wordProgress[wid] = {
            masteryScore: bestScore,
            mistakes: Math.max(Number(lRec.mistakes) || 0, Number(cRec.mistakes) || 0),
            nextReviewAt: Math.max(Number(lRec.nextReviewAt) || 0, Number(cRec.nextReviewAt) || 0),
            weak: Boolean(lRec.weak || cRec.weak),
            lastSeenAt: Math.max(lSeen, cSeen)
          };
        }
      }
    }

    const lessonProgress = { ...(localState.lessonProgress || {}) };
    for (const [lid, cLes] of Object.entries(cloudState.lessonProgress || {})) {
      if (!cLes || typeof cLes !== "object") continue;
      const lLes = lessonProgress[lid];
      if (!lLes) {
        lessonProgress[lid] = { ...cLes };
      } else {
        lessonProgress[lid] = {
          completed: Boolean(lLes.completed || cLes.completed),
          stars: Math.max(Number(lLes.stars) || 0, Number(cLes.stars) || 0),
          bestScore: Math.max(Number(lLes.bestScore) || 0, Number(cLes.bestScore) || 0),
          completedAt: Math.max(Number(lLes.completedAt) || 0, Number(cLes.completedAt) || 0)
        };
      }
    }

    const mastered = { ...(localState.mastered || {}) };
    for (const [k, v] of Object.entries(cloudState.mastered || {})) {
      mastered[k] = Math.max(Number(mastered[k]) || 0, Number(v) || 0);
    }

    const stageStars = { ...(localState.stageStars || {}) };
    for (const [k, v] of Object.entries(cloudState.stageStars || {})) {
      stageStars[k] = Math.max(Number(stageStars[k]) || 0, Number(v) || 0);
    }

    const mergedXp = Math.max(Number(localState.xp) || 0, Number(cloudState.xp) || 0);
    const mergedBux = cloudNewer
      ? (typeof cloudState.bux === "number" ? cloudState.bux : localState.bux)
      : (typeof localState.bux === "number" ? localState.bux : cloudState.bux);

    let mergedDaily = localState.daily || { date: "", streak: 1, grandClaimed: false, quests: [] };
    if (cloudState.daily && typeof cloudState.daily === "object") {
      const lDate = String(mergedDaily.date || "");
      const cDate = String(cloudState.daily.date || "");
      if (cDate > lDate) {
        mergedDaily = { ...cloudState.daily };
      } else if (cDate === lDate) {
        const qMap = new Map();
        for (const q of (mergedDaily.quests || [])) qMap.set(q.id, { ...q });
        for (const q of (cloudState.daily.quests || [])) {
          const prev = qMap.get(q.id);
          if (!prev) {
            qMap.set(q.id, { ...q });
          } else {
            qMap.set(q.id, {
              ...prev,
              progress: Math.max(Number(prev.progress) || 0, Number(q.progress) || 0),
              claimed: Boolean(prev.claimed || q.claimed)
            });
          }
        }
        mergedDaily = {
          ...mergedDaily,
          streak: Math.max(Number(mergedDaily.streak) || 1, Number(cloudState.daily.streak) || 1),
          grandClaimed: Boolean(mergedDaily.grandClaimed || cloudState.daily.grandClaimed),
          quests: Array.from(qMap.values())
        };
      }
    }

    const base = cloudNewer ? { ...localState, ...cloudState } : { ...cloudState, ...localState };
    const nextState = {
      ...base,
      schemaVersion: 4,
      lang: base.lang === "tr" ? "tr" : "vi",
      xp: mergedXp,
      bux: mergedBux,
      ownedHats,
      ownedPets,
      wordProgress,
      lessonProgress,
      mastered,
      stageStars,
      questTreeClaimed,
      feverCount: Math.max(Number(localState.feverCount) || 0, Number(cloudState.feverCount) || 0),
      audioCount: Math.max(Number(localState.audioCount) || 0, Number(cloudState.audioCount) || 0),
      daily: mergedDaily
    };
    if (typeof getLevelInfo === "function") {
      nextState.level = getLevelInfo(nextState.xp).level;
    }
    return nextState;
  }

  function mergeLevelCaches(localCache, cloudCache, localTs, cloudTs) {
    if (!cloudCache || typeof cloudCache !== "object") {
      return typeof sanitizeLevelCacheToV4 === "function" ? sanitizeLevelCacheToV4(localCache) : localCache;
    }
    const cloudNewer = (cloudTs || 0) >= (localTs || 0);
    const sessions = { ...(localCache.sessions || {}) };
    for (const [k, s] of Object.entries(cloudCache.sessions || {})) {
      if (!s || ((!Array.isArray(s.words) || !s.words.length) && (!Array.isArray(s.exercises) || !s.exercises.length))) continue;
      const cur = sessions[k];
      if (!cur || (Number(s.updatedAt) || 0) > (Number(cur.updatedAt) || 0)) {
        sessions[k] = s;
      }
    }
    // Keep bounded to 30 most recent
    const keys = Object.keys(sessions);
    if (keys.length > 30) {
      keys
        .sort((a, b) => (sessions[a]?.updatedAt || 0) - (sessions[b]?.updatedAt || 0))
        .slice(0, keys.length - 30)
        .forEach(k => delete sessions[k]);
    }
    const base = cloudNewer ? { ...localCache, ...cloudCache } : { ...cloudCache, ...localCache };
    const merged = {
      ...base,
      sessions
    };
    return typeof sanitizeLevelCacheToV4 === "function" ? sanitizeLevelCacheToV4(merged) : merged;
  }

  const CloudSync = {
    status: "unconfigured", // unconfigured | connecting | synced | syncing | offline | error
    user: null,
    app: null,
    auth: null,
    db: null,
    sdk: null,
    unsubSnapshot: null,
    pushTimer: null,
    pendingPush: false,
    applyingRemote: false,
    lastError: "",
    meta: loadMeta(),

    getActiveConfig() {
      const override = loadStoredConfig();
      if (override) return override;
      if (hasValidConfig(window.FIREBASE_CONFIG)) return window.FIREBASE_CONFIG;
      return null;
    },

    isConfigured() {
      return Boolean(this.getActiveConfig());
    },

    setStatus(nextStatus, errMsg = "") {
      this.status = nextStatus;
      this.lastError = errMsg || "";
      this.updateUI();
    },

    async loadSDK() {
      if (this.sdk) return this.sdk;
      const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VER}`;
      const [appMod, authMod, fsMod] = await Promise.all([
        import(`${base}/firebase-app.js`),
        import(`${base}/firebase-auth.js`),
        import(`${base}/firebase-firestore.js`)
      ]);
      this.sdk = { appMod, authMod, fsMod };
      return this.sdk;
    },

    async init() {
      const cfg = this.getActiveConfig();
      if (!cfg) {
        this.setStatus("unconfigured");
        return false;
      }
      if (!navigator.onLine) {
        this.setStatus("offline");
      } else {
        this.setStatus("connecting");
      }

      try {
        const { appMod, authMod, fsMod } = await this.loadSDK();
        if (this.unsubSnapshot) {
          try { this.unsubSnapshot(); } catch (e) {}
          this.unsubSnapshot = null;
        }
        const existing = appMod.getApps();
        this.app = existing.length ? existing[0] : appMod.initializeApp(cfg);
        this.auth = authMod.getAuth(this.app);

        try {
          this.db = fsMod.initializeFirestore(this.app, {
            localCache: fsMod.persistentLocalCache({
              tabManager: fsMod.persistentMultipleTabManager()
            })
          });
        } catch (e) {
          this.db = fsMod.getFirestore(this.app);
        }

        authMod.onAuthStateChanged(this.auth, async (user) => {
          this.user = user || null;
          if (!user) {
            // Auto sign-in anonymously so every player gets zero-friction cloud backup
            try {
              await authMod.signInAnonymously(this.auth);
            } catch (anonErr) {
              this.setStatus("error", anonErr?.message || "Auth required");
            }
            return;
          }
          await this.attachRealtimeListener();
        });

        window.addEventListener("online", () => {
          if (this.user && this.pendingPush) this.pushNow("reconnect");
          else if (this.user) this.setStatus("synced");
        });
        window.addEventListener("offline", () => {
          if (this.isConfigured()) this.setStatus("offline");
        });

        return true;
      } catch (err) {
        this.setStatus("error", err?.message || "Firebase init failed");
        return false;
      }
    },

    _getDocRef() {
      if (!this.db || !this.user || !this.sdk) return null;
      return this.sdk.fsMod.doc(this.db, "users", this.user.uid, "saves", "main");
    },

    async attachRealtimeListener() {
      const ref = this._getDocRef();
      if (!ref) return;
      if (this.unsubSnapshot) {
        try { this.unsubSnapshot(); } catch (e) {}
        this.unsubSnapshot = null;
      }

      const { fsMod } = this.sdk;
      let initialHandled = false;

      this.unsubSnapshot = fsMod.onSnapshot(
        ref,
        (snap) => {
          if (!snap.exists()) {
            initialHandled = true;
            // First time on cloud for this account — push current local progress up
            this.pushNow("initial-seed");
            return;
          }
          const remote = snap.data();
          if (snap.metadata && snap.metadata.hasPendingWrites) {
            return;
          }
          this.applyRemotePayload(remote, !initialHandled);
          initialHandled = true;
          this.meta.lastSyncedAt = Date.now();
          saveMeta(this.meta);
          this.setStatus(navigator.onLine ? "synced" : "offline");
        },
        (err) => {
          this.setStatus(navigator.onLine ? "error" : "offline", err?.message || "Sync error");
        }
      );
    },

    applyRemotePayload(remote, isInitialLoad = false) {
      if (!remote || typeof remote !== "object") return;
      const remoteTs = Number(remote.updatedAt) || 0;
      const localTs = Number(this.meta.localUpdatedAt) || 0;

      this.applyingRemote = true;
      try {
        if (remote.state && typeof state === "object") {
          const mergedState = mergePlayerStates(state, remote.state, localTs, remoteTs);
          Object.assign(state, mergedState);
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
        }

        if (remote.levelCache && typeof LevelCache !== "undefined") {
          const localCache = LevelCache.load();
          const mergedCache = mergeLevelCaches(localCache, remote.levelCache, localTs, remoteTs);
          try { localStorage.setItem(LEVEL_CACHE_KEY, JSON.stringify(mergedCache)); } catch (e) {}
        }

        this.meta.localUpdatedAt = Math.max(localTs, remoteTs);
        this.meta.lastSyncedAt = Date.now();
        saveMeta(this.meta);

        // Refresh UI safely without interrupting an active question mid-click
        if (typeof updateHUD === "function") updateHUD();
        if (typeof updateQuestHUD === "function") updateQuestHUD();
        if (typeof renderMascotGear === "function") renderMascotGear();
        if (typeof currentView !== "undefined" && currentView === "map" && typeof renderStages === "function") {
          renderStages();
        }
        if (isInitialLoad && typeof showToast === "function" && remoteTs > localTs && localTs > 0) {
          showToast(t("cloudRestoredToast"));
        }
      } finally {
        this.applyingRemote = false;
      }
    },

    schedulePush(reason = "change") {
      if (this.applyingRemote) return;
      this.meta.localUpdatedAt = Date.now();
      saveMeta(this.meta);

      if (!this.isConfigured()) return;
      this.pendingPush = true;
      if (!navigator.onLine) {
        this.setStatus("offline");
        return;
      }
      if (this.pushTimer) clearTimeout(this.pushTimer);
      this.pushTimer = setTimeout(() => {
        this.pushTimer = null;
        this.pushNow(reason);
      }, PUSH_DEBOUNCE_MS);
    },

    async pushNow(reason = "manual") {
      if (this.applyingRemote) return false;
      const ref = this._getDocRef();
      if (!ref) return false;
      if (!navigator.onLine) {
        this.pendingPush = true;
        this.setStatus("offline");
        return false;
      }

      if (this.pushTimer) {
        clearTimeout(this.pushTimer);
        this.pushTimer = null;
      }

      this.setStatus("syncing");
      try {
        const { fsMod } = this.sdk;
        const now = Date.now();
        const payload = {
          schemaVersion: 1,
          updatedAt: now,
          serverUpdatedAt: fsMod.serverTimestamp(),
          reason,
          state: typeof state === "object" ? JSON.parse(JSON.stringify(state)) : {},
          levelCache: typeof LevelCache !== "undefined" ? LevelCache.load() : {}
        };
        await fsMod.setDoc(ref, payload, { merge: true });
        this.pendingPush = false;
        this.meta.localUpdatedAt = now;
        this.meta.lastSyncedAt = now;
        saveMeta(this.meta);
        this.setStatus("synced");
        return true;
      } catch (err) {
        this.pendingPush = true;
        this.setStatus(navigator.onLine ? "error" : "offline", err?.message || "Push failed");
        return false;
      }
    },

    flush() {
      if (this.pendingPush && this.user && navigator.onLine) {
        this.pushNow("flush");
      }
    },

    async signInWithGoogle() {
      if (!this.isConfigured()) {
        if (typeof showToast === "function") showToast(t("cloudNeedConfig"));
        return false;
      }
      try {
        if (!this.auth) await this.init();
        const { authMod } = this.sdk;
        const provider = new authMod.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });

        // If currently anonymous, try linking to preserve progress seamlessly; otherwise sign in normally
        if (this.auth.currentUser && this.auth.currentUser.isAnonymous) {
          try {
            await authMod.linkWithPopup(this.auth.currentUser, provider);
          } catch (linkErr) {
            if (linkErr && (linkErr.code === "auth/credential-already-in-use" || linkErr.code === "auth/email-already-in-use")) {
              await authMod.signInWithPopup(this.auth, provider);
            } else {
              throw linkErr;
            }
          }
        } else {
          await authMod.signInWithPopup(this.auth, provider);
        }

        await this.attachRealtimeListener();
        await this.pushNow("google-signin");
        if (typeof showToast === "function") showToast(t("cloudSignedInToast"));
        return true;
      } catch (err) {
        this.setStatus("error", err?.message || "Google Sign-In failed");
        if (typeof showToast === "function") showToast(`Cloud: ${err?.message || "Sign-in failed"}`);
        return false;
      }
    },

    async signOutAccount() {
      if (!this.auth || !this.sdk) return;
      try {
        await this.pushNow("pre-signout");
        await this.sdk.authMod.signOut(this.auth);
        this.user = null;
        this.updateUI();
        if (typeof showToast === "function") showToast(t("cloudSignedOutToast"));
      } catch (e) {}
    },

    async saveConfigFromInput(rawText) {
      const parsed = parseFirebaseConfigInput(rawText);
      if (!parsed) return { ok: false, error: typeof t === "function" ? t("cloudInvalidConfig") : "Invalid Firebase config." };
      try {
        localStorage.setItem(FB_CONFIG_OVERRIDE_KEY, JSON.stringify(parsed));
      } catch (e) {}
      // Reset existing Firebase app if project changed
      this.app = null;
      this.auth = null;
      this.db = null;
      const ok = await this.init();
      return { ok, config: parsed };
    },

    clearStoredConfig() {
      try { localStorage.removeItem(FB_CONFIG_OVERRIDE_KEY); } catch (e) {}
      if (this.unsubSnapshot) {
        try { this.unsubSnapshot(); } catch (e) {}
        this.unsubSnapshot = null;
      }
      this.user = null;
      this.setStatus(this.isConfigured() ? "connecting" : "unconfigured");
      if (this.isConfigured()) this.init();
    },

    updateUI() {
      const dot = document.getElementById("cloud-status-dot");
      const label = document.getElementById("cloud-status-label");
      const modalStatus = document.getElementById("cloud-modal-status");
      const modalAccount = document.getElementById("cloud-account-info");
      const modalLastSync = document.getElementById("cloud-last-sync");
      const googleBtn = document.getElementById("cloud-google-btn");
      const signoutBtn = document.getElementById("cloud-signout-btn");
      const syncNowBtn = document.getElementById("cloud-syncnow-btn");
      const errBox = document.getElementById("cloud-error-box");

      const statusTextMap = {
        unconfigured: typeof t === "function" ? t("cloudLocalOnly") : "Local",
        connecting: typeof t === "function" ? t("cloudConnecting") : "Connecting...",
        syncing: typeof t === "function" ? t("cloudSyncing") : "Syncing...",
        synced: typeof t === "function" ? t("cloudSynced") : "Cloud",
        offline: typeof t === "function" ? t("cloudOffline") : "Offline",
        error: typeof t === "function" ? t("cloudError") : "Error"
      };

      const dotColors = {
        unconfigured: "bg-slate-400",
        connecting: "bg-amber-400 animate-pulse",
        syncing: "bg-sky-400 animate-pulse",
        synced: "bg-emerald-400",
        offline: "bg-amber-500",
        error: "bg-rose-500"
      };

      if (dot) {
        dot.className = `w-2 h-2 rounded-full shrink-0 ${dotColors[this.status] || "bg-slate-400"}`;
      }
      if (label) {
        label.textContent = statusTextMap[this.status] || "Local";
      }
      if (modalStatus) {
        modalStatus.textContent = statusTextMap[this.status] || "Local";
      }
      if (modalAccount) {
        if (!this.isConfigured()) {
          modalAccount.textContent = typeof t === "function" ? t("cloudNotConnectedDesc") : "Firebase not connected yet.";
        } else if (this.user && !this.user.isAnonymous) {
          modalAccount.textContent = `${this.user.displayName || "Google User"} (${this.user.email || this.user.uid.slice(0, 8)})`;
        } else if (this.user && this.user.isAnonymous) {
          modalAccount.textContent = `${typeof t === "function" ? t("cloudGuestLabel") : "Guest Cloud ID"}: ${this.user.uid.slice(0, 10)}…`;
        } else {
          modalAccount.textContent = "...";
        }
      }
      if (modalLastSync) {
        if (this.meta.lastSyncedAt) {
          const d = new Date(this.meta.lastSyncedAt);
          modalLastSync.textContent = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        } else {
          modalLastSync.textContent = "—";
        }
      }
      if (googleBtn) {
        const isGoogleSignedIn = Boolean(this.user && !this.user.isAnonymous);
        googleBtn.classList.toggle("hidden", isGoogleSignedIn);
      }
      if (signoutBtn) {
        const isGoogleSignedIn = Boolean(this.user && !this.user.isAnonymous);
        signoutBtn.classList.toggle("hidden", !isGoogleSignedIn);
      }
      if (syncNowBtn) {
        syncNowBtn.disabled = !this.isConfigured() || !this.user;
      }
      if (errBox) {
        if (this.lastError) {
          errBox.textContent = this.lastError;
          errBox.classList.remove("hidden");
        } else {
          errBox.textContent = "";
          errBox.classList.add("hidden");
        }
      }
    },

    // Expose pure helpers for unit tests
    _helpers: {
      hasValidConfig,
      parseFirebaseConfigInput,
      mergePlayerStates,
      mergeLevelCaches
    }
  };

  window.CloudSync = CloudSync;

  window.openCloudModal = function () {
    const dlg = document.getElementById("cloud-modal");
    const cfgInput = document.getElementById("cloud-config-input");
    if (cfgInput && !cfgInput.value.trim()) {
      const active = CloudSync.getActiveConfig();
      if (active) cfgInput.value = JSON.stringify(active, null, 2);
    }
    CloudSync.updateUI();
    if (dlg && typeof dlg.showModal === "function") dlg.showModal();
  };

  window.handleSaveCloudConfig = async function () {
    const input = document.getElementById("cloud-config-input");
    const statusEl = document.getElementById("cloud-config-feedback");
    if (!input) return;
    const res = await CloudSync.saveConfigFromInput(input.value);
    if (!res.ok) {
      if (statusEl) {
        statusEl.textContent = res.error || "Invalid Firebase config";
        statusEl.className = "text-xs font-bold text-rose-500";
      }
      return;
    }
    if (statusEl) {
      statusEl.textContent = typeof t === "function" ? t("cloudConfigSaved") : "Firebase connected!";
      statusEl.className = "text-xs font-bold text-emerald-500";
    }
    if (typeof showToast === "function") showToast(t("cloudConfigSaved"));
  };

  window.handleResetCloudConfig = function () {
    const input = document.getElementById("cloud-config-input");
    const statusEl = document.getElementById("cloud-config-feedback");
    CloudSync.clearStoredConfig();
    if (input) input.value = "";
    if (statusEl) statusEl.textContent = "";
  };
})();
