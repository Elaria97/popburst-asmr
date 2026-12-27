/* PopBurst ASMR · Overseas Platform SDK Adapter (YouTube Playables / Playgama Bridge v2 / CrazyGames v3 / Poki SDK)
 * Includes Revenue-Optimized Ad Pacing & Playgama Telemetry v1.2.0 (V9.0.6):
 * - Natural-breakpoint Interstitial/Midgame ads (90s initial grace + 150s cooldown, zero launch spam)
 * - Rewarded Video ads across all 4 portals
 * - Playgama Bridge v2 gameVersion tagging, 30s aggregated performance_sample, onboarding funnel (lobby_ready, first_toy_opened, first_interaction, locked_toy_clicked), puzzle_outcome, toy_session_ended (incl. pagehide unload), shop_opened, unlock_toy
 * - CrazyGames gameplayStart/gameplayStop throttle-safe coalescing (eliminates {"status":"throttled"})
 */
window.PopOverseasSDK = (() => {
  const BUILD_VERSION = '9.0.22';
  if (typeof window !== 'undefined' && window.bridge) {
    try { window.bridge.gameVersion = BUILD_VERSION; } catch (_) {}
  }
  const platform = (window.POP_OVERSEAS_PLATFORM || 'web').toLowerCase();
  const bootTs = Date.now();
  const FIRST_AD_GRACE_MS = 60 * 1000;   // Gentle grace period for non-Bridge portals
  const INTERSTITIAL_CD_MS = 120 * 1000; // Minimum 2 min between interstitials on non-Bridge portals
  const CLOUD_KEY = 'popasmr_save_v1';
  const CLOUD_LS_KEYS = [
    'popasmr_score',
    'popasmr_coins_v2',
    'popasmr_unlocked_v3',
    'popasmr_props_v1',
    'popasmr_equip_v1',
    'popasmr_favs_v1',
    'popasmr_daily_limits_v2',
    'popasmr_profile_v1',
    'popasmr_play_prefs_v1',
  ];
  let hadLocalSaveAtBoot = false;
  try { hadLocalSaveAtBoot = localStorage.getItem('popasmr_coins_v2') !== null; } catch (_) {}
  let lastSavedSnapshot = '';
  let storageSyncTimer = null;
  let pgPlatformLang = 'en';
  let lastInterstitialTs = 0;
  let lastToyEnterTs = 0;
  let adBusy = false;
  let ytReadySent = false, cgInited = false, pgInited = false, pgReady = false, pokiInited = false;
  let inGameplay = false;
  let gamePaused = false;
  let lobbyReadyTracked = false;
  let firstToyTracked = false;
  let firstInteractionTracked = false;
  let activeScene = 'lobby';
  let activeLevel = null;
  let lastLevelStartKey = '';
  let lastLevelStartTs = 0;
  const pendingEvents = [];
  const pendingPlatformMsgs = [];
  let cgGameplayActive = false;
  let cgPendingStopTimer = null;
  let cgPendingStartTimer = null;
  let cgLastSignalTs = 0;

  const safeAudioMute = (m) => {
    try {
      if (typeof ASMR !== 'undefined') {
        if (ASMR.setPlatformMuted) ASMR.setPlatformMuted(!!m);
        else if (ASMR.setMuted) ASMR.setMuted(!!m);
      }
    } catch (_) {}
    try { window.dispatchEvent(new CustomEvent('popasmr:audiosync')); } catch (_) {}
  };
  const safeFocusIframe = () => {
    try {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible' && typeof document.hasFocus === 'function' && !document.hasFocus()) {
        window.focus();
      }
    } catch (_) {}
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('pointerdown', safeFocusIframe, { passive: true, capture: true });
    window.addEventListener('touchstart', safeFocusIframe, { passive: true, capture: true });
  }
  const safeGamePause = () => {
    gamePaused = true;
    try { if (typeof window.__POP_SET_PAUSED === 'function') window.__POP_SET_PAUSED(true); } catch (_) {}
  };
  const safeGameResume = () => {
    gamePaused = false;
    try { if (typeof window.__POP_SET_PAUSED === 'function') window.__POP_SET_PAUSED(false); } catch (_) {}
  };
  const safeAudioPause = () => { safeGamePause(); try { if (typeof ASMR !== 'undefined' && ASMR.suspendForBg) ASMR.suspendForBg(); } catch (_) {} };
  const safeAudioResume = () => { safeGameResume(); try { if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg(); } catch (_) {} };
  const reportLoadProgress = (pct) => {
    try {
      if (typeof window.bridge !== 'undefined' && window.bridge && typeof window.bridge.setGameLoadingProgress === 'function') {
        window.bridge.setGameLoadingProgress(pct);
      }
    } catch (_) {}
  };
  const isRewardedSupported = () => {
    if (platform === 'web') return false;
    if (platform === 'playgama') {
      if (!pgReady) return true;
      try {
        if (window.bridge && window.bridge.advertisement && window.bridge.advertisement.isRewardedSupported === false) return false;
      } catch (_) {}
    }
    if (platform === 'youtube') {
      try {
        return Boolean(window.ytgame && window.ytgame.ads && typeof window.ytgame.ads.requestRewardedAd === 'function');
      } catch (_) { return false; }
    }
    return true;
  };

  function sanitizeFlatData(obj) {
    const out = { build_version: BUILD_VERSION };
    if (obj && typeof obj === 'object') {
      Object.keys(obj).forEach((k) => {
        const v = obj[k];
        if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
          if (typeof v === 'number' && !Number.isFinite(v)) return;
          out[k] = v;
        }
      });
    }
    return out;
  }

  function sendBridgeEvent(eventName, payload) {
    try {
      if (typeof window.bridge !== 'undefined' && window.bridge && window.bridge.analytics && window.bridge.analytics.send) {
        window.bridge.analytics.send(eventName, payload);
        return true;
      }
    } catch (_) {}
    return false;
  }

  function flushPendingEvents() {
    while (pendingPlatformMsgs.length > 0) {
      const [name, opts] = pendingPlatformMsgs.shift();
      try {
        if (typeof window.bridge !== 'undefined' && window.bridge && window.bridge.platform && window.bridge.platform.sendMessage) {
          if (opts && typeof opts === 'object') window.bridge.platform.sendMessage(name, opts);
          else window.bridge.platform.sendMessage(name);
        }
      } catch (_) {}
    }
    while (pendingEvents.length > 0) {
      const [ev, data] = pendingEvents.shift();
      sendBridgeEvent(ev, data);
    }
  }

  function trackEvent(eventName, data) {
    if (!eventName || typeof eventName !== 'string') return;
    const payload = sanitizeFlatData(data);
    if (platform === 'playgama' && !pgReady) {
      if (pendingEvents.length < 24) pendingEvents.push([eventName, payload]);
      return;
    }
    sendBridgeEvent(eventName, payload);
  }

  function setScene(scene) {
    if (scene) {
      activeScene = String(scene);
      if (activeScene.indexOf('play:') === 0) lastToyEnterTs = Date.now();
    }
  }

  function lobbyReady(totalToys) {
    if (lobbyReadyTracked) return;
    lobbyReadyTracked = true;
    const vw = window.innerWidth || 0;
    const vh = window.innerHeight || 0;
    const lang = (typeof PopI18n !== 'undefined' && PopI18n.getLang) ? PopI18n.getLang() : 'en';
    trackEvent('lobby_ready', {
      viewport_w: vw,
      viewport_h: vh,
      is_landscape: vw > vh,
      total_toys: Number(totalToys) || 78,
      lang: String(lang || 'en'),
      sec_since_boot: Math.max(0, Math.round((Date.now() - bootTs) / 1000)),
    });
  }

  function lockedToyClicked(toyId, unlockCost, coins) {
    if (!toyId) return;
    trackEvent('locked_toy_clicked', {
      toy_id: String(toyId),
      unlock_cost: Number(unlockCost) || 0,
      coins: Number(coins) || 0,
    });
  }

  function markInteraction(toyId, cat) {
    if (firstInteractionTracked || !toyId) return;
    firstInteractionTracked = true;
    const now = Date.now();
    trackEvent('first_interaction', {
      toy_id: String(toyId),
      cat: String(cat || 'toy'),
      sec_since_open: Math.max(0, Math.round((now - (lastToyEnterTs || bootTs)) / 1000)),
      sec_since_boot: Math.max(0, Math.round((now - bootTs) / 1000)),
    });
  }

  // Single adapter transport for performance_sample (swap here when Bridge exposes system-events API)
  function emitPerformanceSample(sample) {
    trackEvent('performance_sample', sample);
  }

  // Canonical 30s aggregated performance_sample collector (Playgama Telemetry Guide v1.2.0)
  let perfStarted = false;
  function startPerfSampler() {
    if (perfStarted || typeof requestAnimationFrame !== 'function') return;
    perfStarted = true;
    const TARGET_FPS = 60;
    const round1 = (v) => Math.round(v * 10) / 10;
    const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1))];
    const isActiveGameplay = () => !document.hidden && !gamePaused && !adBusy && inGameplay && activeScene !== 'lobby';
    let lastTs = 0;
    let winStart = 0;
    let lastGameplayScene = '';
    let frames = [];
    let activeMs = 0;
    let over50 = 0, over100 = 0, over250 = 0, over500 = 0, over1000 = 0;
    let jsErrCnt = 0, rejErrCnt = 0;
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => { lastTs = 0; });
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('error', () => { if (winStart > 0) jsErrCnt += 1; });
      window.addEventListener('unhandledrejection', () => { if (winStart > 0) rejErrCnt += 1; });
    }
    const tick = (now) => {
      const active = isActiveGameplay();
      if (!active) {
        lastTs = 0;
      } else {
        if (winStart === 0) winStart = now;
        lastGameplayScene = activeScene;
        if (lastTs > 0) {
          const dt = now - lastTs;
          if (dt > 0 && dt < 10000) {
            if (frames.length < 2400) frames.push(dt);
            activeMs += dt;
            if (dt > 50) over50 += 1;
            if (dt > 100) over100 += 1;
            if (dt > 250) over250 += 1;
            if (dt > 500) over500 += 1;
            if (dt > 1000) over1000 += 1;
          }
        }
        lastTs = now;
      }
      if (winStart > 0 && now - winStart >= 30000) {
        const n = frames.length;
        if (n >= 15 && activeMs >= 5000) {
          frames.sort((a, b) => a - b);
          const p50 = pct(frames, 0.50);
          const p90 = pct(frames, 0.90);
          const p95 = pct(frames, 0.95);
          const p99 = pct(frames, 0.99);
          const maxMs = frames[n - 1];
          const sample = {
            target_fps: TARGET_FPS,
            window_ms: Math.round(now - winStart),
            active_ms: Math.round(activeMs),
            frame_count: n,
            fps_avg: round1((n * 1000) / activeMs),
            fps_p10: round1(1000 / Math.max(1, p90)),
            frame_time_p50_ms: round1(p50),
            frame_time_p95_ms: round1(p95),
            frame_time_p99_ms: round1(p99),
            frame_time_max_ms: round1(maxMs),
            frames_over_50ms: over50,
            frames_over_100ms: over100,
            frames_over_250ms: over250,
            frames_over_500ms: over500,
            frames_over_1000ms: over1000,
            game_version: BUILD_VERSION,
            js_error_count: jsErrCnt,
            unhandled_rejection_count: rejErrCnt,
            scene: lastGameplayScene || activeScene,
            viewport_w: window.innerWidth || 0,
            viewport_h: window.innerHeight || 0,
          };
          if (typeof performance !== 'undefined' && performance.memory && typeof performance.memory.usedJSHeapSize === 'number') {
            sample.memory_used_mb = round1(performance.memory.usedJSHeapSize / 1048576);
            sample.memory_measurement_supported = true;
            sample.memory_measurement_type = 'js_heap';
          } else {
            sample.memory_measurement_supported = false;
          }
          emitPerformanceSample(sample);
        }
        winStart = active ? now : 0;
        lastGameplayScene = active ? activeScene : '';
        frames = [];
        activeMs = 0;
        over50 = 0; over100 = 0; over250 = 0; over500 = 0; over1000 = 0;
        jsErrCnt = 0; rejErrCnt = 0;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function sendPlatformMsg(name, options) {
    if (platform === 'playgama' && !pgReady) {
      if (pendingPlatformMsgs.length < 16) pendingPlatformMsgs.push([name, options]);
      return;
    }
    try {
      if (typeof window.bridge !== 'undefined' && window.bridge && window.bridge.platform && window.bridge.platform.sendMessage) {
        if (options && typeof options === 'object') window.bridge.platform.sendMessage(name, options);
        else window.bridge.platform.sendMessage(name);
      }
    } catch (_) {}
  }

  function levelStart(world, level) {
    const w = String(world || 'toy');
    const lv = String(level || '1');
    const now = Date.now();
    const key = w + ':' + lv;
    if (key === lastLevelStartKey && now - lastLevelStartTs < 400) return;
    lastLevelStartKey = key;
    lastLevelStartTs = now;
    activeLevel = { world: w, level: lv, startedAt: now };
    sendPlatformMsg('level_started', { world: w, level: lv });
    if (!firstToyTracked) {
      firstToyTracked = true;
      trackEvent('first_toy_opened', {
        world: w,
        level: lv,
        sec_since_boot: Math.max(0, Math.round((now - bootTs) / 1000)),
      });
    }
  }

  function levelComplete(world, level, extra) {
    const w = String(world || (activeLevel && activeLevel.world) || 'toy');
    const lv = String(level || (activeLevel && activeLevel.level) || '1');
    const dur = activeLevel ? Math.max(0, Math.round((Date.now() - activeLevel.startedAt) / 1000)) : 0;
    sendPlatformMsg('level_completed', { world: w, level: lv });
    if (extra && extra.achievement) {
      sendPlatformMsg('player_got_achievement');
      try {
        if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game && window.CrazyGames.SDK.game.happytime) {
          window.CrazyGames.SDK.game.happytime();
        }
      } catch (_) {}
    }
    if (extra && extra.puzzle) {
      trackEvent('puzzle_outcome', {
        puzzle_id: w,
        level: lv,
        outcome: 'win',
        score: typeof extra.score === 'number' ? extra.score : 0,
        duration_sec: dur,
      });
    }
    syncStorage(false);
  }

  function levelFail(world, level, reason, extra) {
    const w = String(world || (activeLevel && activeLevel.world) || 'toy');
    const lv = String(level || (activeLevel && activeLevel.level) || '1');
    const dur = activeLevel ? Math.max(0, Math.round((Date.now() - activeLevel.startedAt) / 1000)) : 0;
    sendPlatformMsg('level_failed', { world: w, level: lv });
    trackEvent('puzzle_outcome', {
      puzzle_id: w,
      level: lv,
      outcome: 'fail',
      reason: String(reason || 'failed'),
      score: extra && typeof extra.score === 'number' ? extra.score : 0,
      duration_sec: dur,
    });
  }

  function toySessionEnd(toyId, cat, durationSec, exitReason, isChallenge) {
    if (!toyId) return;
    const dur = Math.max(0, Math.round(durationSec || 0));
    trackEvent('toy_session_ended', {
      toy_id: String(toyId),
      cat: String(cat || 'toy'),
      duration_sec: dur,
      exit_reason: String(exitReason || 'back'),
    });
    if (!isChallenge && dur >= 15) {
      sendPlatformMsg('level_completed', { world: String(cat || 'toy'), level: String(toyId) });
    }
  }

  function shopOpened(source) {
    trackEvent('shop_opened', { source: String(source || 'lobby') });
  }

  function applyPlatformUiPolicy() {
    const inYT = platform === 'youtube' || (typeof window.ytgame !== 'undefined' && window.ytgame && window.ytgame.IN_PLAYABLES_ENV);
    if (inYT) {
      document.documentElement.classList.add('yt-playables-env');
      ['lobbyPosterBtn', 'playPosterBtn', 'privacyLink'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
      });
    }
  }

  function initYouTube() {
    if (typeof window.ytgame === 'undefined' || !window.ytgame) return;
    try {
      const sendFirstFrame = () => {
        try { if (window.ytgame.game && window.ytgame.game.firstFrameReady) window.ytgame.game.firstFrameReady(); } catch (_) {}
      };
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(sendFirstFrame);
      else sendFirstFrame();
      if (window.ytgame.system) {
        if (window.ytgame.system.isAudioEnabled) safeAudioMute(!window.ytgame.system.isAudioEnabled());
        if (window.ytgame.system.onAudioEnabledChange) window.ytgame.system.onAudioEnabledChange(en => safeAudioMute(!en));
        if (window.ytgame.system.onPause) window.ytgame.system.onPause(safeAudioPause);
        if (window.ytgame.system.onResume) window.ytgame.system.onResume(safeAudioResume);
      }
      const sendReady = () => {
        if (ytReadySent) return;
        ytReadySent = true;
        try { if (window.ytgame.game && window.ytgame.game.gameReady) window.ytgame.game.gameReady(); } catch (_) {}
      };
      if (document.readyState === 'complete') sendReady();
      else window.addEventListener('load', sendReady, { once: true });
      setTimeout(sendReady, 800);
    } catch (_) {}
  }

  async function initCrazyGames() {
    if (cgInited || typeof window.CrazyGames === 'undefined' || !window.CrazyGames || !window.CrazyGames.SDK) return;
    cgInited = true;
    try {
      if (window.CrazyGames.SDK.init) await window.CrazyGames.SDK.init();
      const g = window.CrazyGames.SDK.game;
      if (g) {
        if (g.sdkGameLoadingStart) g.sdkGameLoadingStart();
        else if (g.loadingStart) g.loadingStart();
        if (g.settings && typeof g.settings.muteAudio === 'boolean') safeAudioMute(g.settings.muteAudio);
        if (g.addSettingsChangeListener) {
          g.addSettingsChangeListener((newSettings) => {
            if (newSettings && typeof newSettings.muteAudio === 'boolean') safeAudioMute(newSettings.muteAudio);
          });
        }
        setTimeout(() => {
          try {
            if (g.sdkGameLoadingStop) g.sdkGameLoadingStop();
            else if (g.loadingStop) g.loadingStop();
          } catch (_) {}
        }, 120);
      }
    } catch (_) {}
  }

  function buildCloudSnapshot() {
    const d = {};
    CLOUD_LS_KEYS.forEach(k => {
      try {
        const v = localStorage.getItem(k);
        if (v !== null) d[k] = v;
      } catch (_) {}
    });
    return JSON.stringify(d);
  }

  function mergeJsonArrayKey(key, cloudRaw) {
    try {
      const cArr = JSON.parse(cloudRaw);
      if (!Array.isArray(cArr)) return;
      const lArr = JSON.parse(localStorage.getItem(key) || '[]');
      const merged = Array.from(new Set([...(Array.isArray(lArr) ? lArr : []), ...cArr]));
      localStorage.setItem(key, JSON.stringify(merged));
    } catch (_) {}
  }

  function applyCloudSnapshot(raw) {
    if (!raw) return false;
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      const d = (parsed && typeof parsed === 'object' && parsed.d && typeof parsed.d === 'object') ? parsed.d : parsed;
      if (!d || typeof d !== 'object') return false;
      let changed = false;
      if (d.popasmr_score != null) {
        const cs = Number(d.popasmr_score) || 0;
        const ls = Number(localStorage.getItem('popasmr_score') || 0) || 0;
        if (cs > ls) { localStorage.setItem('popasmr_score', String(cs)); changed = true; }
      }
      if (d.popasmr_coins_v2 != null) {
        const cc = Number(d.popasmr_coins_v2);
        const rawLocal = localStorage.getItem('popasmr_coins_v2');
        if (Number.isFinite(cc) && (!hadLocalSaveAtBoot || rawLocal === null || cc > Number(rawLocal))) {
          localStorage.setItem('popasmr_coins_v2', String(Math.max(0, cc)));
          changed = true;
        }
      }
      if (d.popasmr_unlocked_v3) { mergeJsonArrayKey('popasmr_unlocked_v3', d.popasmr_unlocked_v3); changed = true; }
      if (d.popasmr_props_v1) { mergeJsonArrayKey('popasmr_props_v1', d.popasmr_props_v1); changed = true; }
      if (d.popasmr_favs_v1) { mergeJsonArrayKey('popasmr_favs_v1', d.popasmr_favs_v1); changed = true; }
      if (d.popasmr_equip_v1 && (!hadLocalSaveAtBoot || !localStorage.getItem('popasmr_equip_v1'))) {
        localStorage.setItem('popasmr_equip_v1', d.popasmr_equip_v1);
        changed = true;
      }
      if (d.popasmr_daily_limits_v2 && (!hadLocalSaveAtBoot || !localStorage.getItem('popasmr_daily_limits_v2'))) {
        localStorage.setItem('popasmr_daily_limits_v2', d.popasmr_daily_limits_v2);
        changed = true;
      }
      if (d.popasmr_profile_v1 && (!hadLocalSaveAtBoot || !localStorage.getItem('popasmr_profile_v1'))) {
        localStorage.setItem('popasmr_profile_v1', d.popasmr_profile_v1);
        changed = true;
      }
      if (d.popasmr_play_prefs_v1 && (!hadLocalSaveAtBoot || !localStorage.getItem('popasmr_play_prefs_v1'))) {
        localStorage.setItem('popasmr_play_prefs_v1', d.popasmr_play_prefs_v1);
        changed = true;
      }
      if (changed) {
        lastSavedSnapshot = buildCloudSnapshot();
        window.dispatchEvent(new CustomEvent('popasmr:cloudsync'));
      }
      return changed;
    } catch (_) {
      return false;
    }
  }

  function syncStorage(immediate) {
    if (!pgReady) return;
    if (typeof window.bridge === 'undefined' || !window.bridge || !window.bridge.storage || !window.bridge.storage.set) return;
    const flush = () => {
      storageSyncTimer = null;
      const snap = buildCloudSnapshot();
      if (snap === lastSavedSnapshot) return;
      lastSavedSnapshot = snap;
      try {
        const p = window.bridge.storage.set([CLOUD_KEY], [snap]);
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_) {}
    };
    if (immediate) {
      if (storageSyncTimer) { clearTimeout(storageSyncTimer); storageSyncTimer = null; }
      flush();
    } else if (!storageSyncTimer) {
      storageSyncTimer = setTimeout(flush, 1200);
    }
  }

  async function initPlaygama() {
    if (pgInited || typeof window.bridge === 'undefined' || !window.bridge) return;
    pgInited = true;
    let pgGameReadySent = false;
    const sendPgGameReady = () => {
      if (pgGameReadySent) return;
      pgGameReadySent = true;
      try {
        reportLoadProgress(100);
        if (window.bridge && window.bridge.platform && window.bridge.platform.sendMessage) {
          window.bridge.platform.sendMessage('game_ready');
        }
      } catch (_) {}
    };
    try {
      try { window.bridge.gameVersion = BUILD_VERSION; } catch (_) {}
      if (window.bridge.initialize) await window.bridge.initialize();
      try { window.bridge.gameVersion = BUILD_VERSION; } catch (_) {}
      pgReady = true;
      reportLoadProgress(60);
      // Read platform language per Playgama Bridge SDK checklist
      try {
        if (window.bridge.platform && window.bridge.platform.language) {
          pgPlatformLang = String(window.bridge.platform.language);
        }
      } catch (_) {}
      // Subscribe to lifecycle/audio/pause events BEFORE async storage.get() so focus/audio transitions during boot are never missed
      if (window.bridge.game && window.bridge.game.on) {
        window.bridge.game.on('visibility_state_changed', s => {
          if (s === 'hidden') { syncStorage(true); safeAudioPause(); }
          else safeAudioResume();
        });
      }
      if (window.bridge.platform && window.bridge.platform.on) {
        window.bridge.platform.on('pause_state_changed', p => (p ? safeAudioPause() : safeAudioResume()));
        window.bridge.platform.on('audio_state_changed', enabled => safeAudioMute(!enabled));
      }
      if (window.bridge.platform && typeof window.bridge.platform.isAudioEnabled === 'boolean') {
        safeAudioMute(!window.bridge.platform.isAudioEnabled);
      }
      if (window.bridge.platform && window.bridge.platform.isPaused === true) {
        safeAudioPause();
      }
      if (window.bridge.advertisement && window.bridge.advertisement.interstitialState === 'opened') {
        safeAudioPause();
      }
      // Restore cloud save via Playgama Bridge Storage with 1.5s cap so slow storage never traps the player behind Playgama's loading overlay
      if (window.bridge.storage && window.bridge.storage.get) {
        try {
          const TIMEOUT_SENTINEL = Symbol('storage_timeout');
          const storagePromise = Promise.resolve(window.bridge.storage.get([CLOUD_KEY]))
            .then(data => {
              const cloudVal = Array.isArray(data) ? data[0] : data;
              if (cloudVal) {
                applyCloudSnapshot(cloudVal);
              } else {
                syncStorage(true);
              }
              return data;
            })
            .catch(() => null);
          await Promise.race([
            storagePromise,
            new Promise(resolve => setTimeout(() => resolve(TIMEOUT_SENTINEL), 1500)),
          ]);
        } catch (_) {}
      }
      if (window.bridge.platform && typeof window.bridge.platform.isAudioEnabled === 'boolean') {
        safeAudioMute(!window.bridge.platform.isAudioEnabled);
      }
      sendPgGameReady();
      flushPendingEvents();
      try { window.dispatchEvent(new CustomEvent('popasmr:sdksync')); } catch (_) {}
    } catch (_) {
      pgReady = true;
      sendPgGameReady();
      flushPendingEvents();
      try { window.dispatchEvent(new CustomEvent('popasmr:sdksync')); } catch (_) {}
    }
  }

  async function initPoki() {
    if (pokiInited || typeof window.PokiSDK === 'undefined' || !window.PokiSDK) return;
    pokiInited = true;
    try {
      await window.PokiSDK.init();
      window.PokiSDK.gameLoadingFinished && window.PokiSDK.gameLoadingFinished();
    } catch (_) {}
  }

  function cgEmitStart() {
    if (cgPendingStopTimer) { clearTimeout(cgPendingStopTimer); cgPendingStopTimer = null; }
    if (cgPendingStartTimer) { clearTimeout(cgPendingStartTimer); cgPendingStartTimer = null; }
    if (cgGameplayActive) return;
    const now = Date.now();
    const wait = 450 - (now - cgLastSignalTs);
    if (wait > 0) {
      cgPendingStartTimer = setTimeout(() => {
        cgPendingStartTimer = null;
        if (inGameplay && !cgGameplayActive) cgEmitStart();
      }, wait);
      return;
    }
    cgGameplayActive = true;
    cgLastSignalTs = now;
    try {
      if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game && window.CrazyGames.SDK.game.gameplayStart) {
        window.CrazyGames.SDK.game.gameplayStart();
      }
    } catch (_) {}
  }

  function cgEmitStop(immediate) {
    if (cgPendingStartTimer) { clearTimeout(cgPendingStartTimer); cgPendingStartTimer = null; }
    if (cgPendingStopTimer) { clearTimeout(cgPendingStopTimer); cgPendingStopTimer = null; }
    if (!cgGameplayActive) return;
    const doStop = () => {
      if (!cgGameplayActive) return;
      cgGameplayActive = false;
      cgLastSignalTs = Date.now();
      try {
        if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game && window.CrazyGames.SDK.game.gameplayStop) {
          window.CrazyGames.SDK.game.gameplayStop();
        }
      } catch (_) {}
    };
    if (immediate) {
      doStop();
    } else {
      cgPendingStopTimer = setTimeout(() => {
        cgPendingStopTimer = null;
        if (!inGameplay) doStop();
      }, 650);
    }
  }

  function gameplayStart() {
    lastToyEnterTs = Date.now();
    if (inGameplay) return;
    inGameplay = true;
    try {
      cgEmitStart();
      if (window.PokiSDK && window.PokiSDK.gameplayStart) window.PokiSDK.gameplayStart();
    } catch (_) {}
  }

  function gameplayStop(immediate) {
    if (!inGameplay) {
      if (immediate) cgEmitStop(true);
      return;
    }
    inGameplay = false;
    try {
      cgEmitStop(!!immediate);
      if (window.PokiSDK && window.PokiSDK.gameplayStop) window.PokiSDK.gameplayStop();
    } catch (_) {}
  }

  function maybeShowInterstitial(reason) {
    if (adBusy) return false;
    const now = Date.now();

    // 1. Playgama Bridge Interstitial — delegate cooldown timing to Bridge per Playgama Rule 2.1.2, with loading-aware watchdog
    if (pgReady && typeof window.bridge !== 'undefined' && window.bridge && window.bridge.advertisement && window.bridge.advertisement.showInterstitial) {
      if (window.bridge.advertisement.isInterstitialSupported === false) return false;
      const isNaturalBreak = reason === 'puzzle_complete' || reason === 'toy_restart' || reason === 'back_to_lobby' || reason === 'toy_switch' || reason === 'level_completed';
      if (!isNaturalBreak) return false;
      adBusy = true;
      lastInterstitialTs = now;
      const wasInGameplay = inGameplay;
      gameplayStop(true);
      let opened = false;
      let done = false;
      let watchdog = null;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(watchdog);
        adBusy = false;
        safeFocusIframe();
        safeAudioResume();
        if (wasInGameplay && activeScene !== 'lobby') gameplayStart();
        try { window.bridge.advertisement.off && window.bridge.advertisement.off('interstitial_state_changed', onState); } catch (_) {}
      };
      watchdog = setTimeout(() => { if (!opened) finish(); }, 4000);
      const onState = state => {
        if (state === 'loading') {
          clearTimeout(watchdog);
          watchdog = setTimeout(() => { if (!opened) finish(); }, 12000);
        }
        if (state === 'opened') { opened = true; clearTimeout(watchdog); safeAudioPause(); }
        if (state === 'closed' || state === 'failed') finish();
      };
      try {
        window.bridge.advertisement.on && window.bridge.advertisement.on('interstitial_state_changed', onState);
        window.bridge.advertisement.showInterstitial(reason || 'level_completed');
        return true;
      } catch (_) { finish(); }
    }

    // Non-Bridge portals: enforce gentle onboarding grace + cooldown
    if (now - bootTs < FIRST_AD_GRACE_MS) return false;
    if (lastInterstitialTs && now - lastInterstitialTs < INTERSTITIAL_CD_MS) return false;
    if (lastToyEnterTs && now - lastToyEnterTs < 15000) return false;

    // 2. CrazyGames Midgame Interstitial
    if (typeof window.CrazyGames !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad && window.CrazyGames.SDK.ad.requestAd) {
      adBusy = true;
      lastInterstitialTs = now;
      const wasInGameplay = inGameplay;
      gameplayStop(true);
      safeAudioPause();
      const resumeAfter = () => { adBusy = false; safeAudioResume(); if (wasInGameplay && activeScene !== 'lobby') gameplayStart(); };
      try {
        window.CrazyGames.SDK.ad.requestAd('midgame', {
          adStarted: () => safeAudioPause(),
          adFinished: resumeAfter,
          adError: resumeAfter,
        });
        return true;
      } catch (_) { resumeAfter(); }
    }

    // 3. YouTube Playables Interstitial
    if (typeof window.ytgame !== 'undefined' && window.ytgame && window.ytgame.ads && window.ytgame.ads.requestInterstitialAd) {
      adBusy = true;
      lastInterstitialTs = now;
      safeAudioPause();
      window.ytgame.ads.requestInterstitialAd().then(() => {
        adBusy = false; safeAudioResume();
      }).catch(() => {
        adBusy = false; safeAudioResume();
      });
      return true;
    }

    // 4. Poki Commercial Break
    if (typeof window.PokiSDK !== 'undefined' && window.PokiSDK && window.PokiSDK.commercialBreak) {
      adBusy = true;
      lastInterstitialTs = now;
      const wasInGameplay = inGameplay;
      gameplayStop(true);
      safeAudioPause();
      const resumeAfter = () => { adBusy = false; safeAudioResume(); if (wasInGameplay && activeScene !== 'lobby') gameplayStart(); };
      window.PokiSDK.commercialBreak().then(resumeAfter).catch(resumeAfter);
      return true;
    }

    return false;
  }

  function showRewardedAd({ rewardName, title, onReward, onToast, onFallback }) {
    if (adBusy) return true;

    // 1. YouTube Playables Rewarded Ad (SDK resolves void/true on completion; requires clean ASCII reward ID)
    if (typeof window.ytgame !== 'undefined' && window.ytgame && window.ytgame.ads && typeof window.ytgame.ads.requestRewardedAd === 'function') {
      adBusy = true;
      safeAudioPause();
      const ytRewardId = (title && /涡轮|喷头|Turbo/i.test(title)) ? 'turbo-booster-20s'
        : (title && /锤|敲碎|Hammer/i.test(title)) ? 'hammer-revive-3'
        : (title && /复活|护盾|清孔|磁铁|空罐/i.test(title)) ? 'puzzle-booster'
        : (title && /解锁|Unlock/i.test(title)) ? 'unlock-exclusive-toy'
        : 'free-gems-60';
      window.ytgame.ads.requestRewardedAd(ytRewardId).then(earned => {
        adBusy = false; safeAudioResume();
        if (earned !== false) { lastInterstitialTs = Date.now(); onReward && onReward(); }
        else onToast && onToast('Watch the full ad to claim your reward 🎬');
      }).catch(() => {
        adBusy = false; safeAudioResume();
        onToast && onToast('Ad unavailable right now, please try again');
      });
      return true;
    }

    // 2. Playgama Bridge v2 Rewarded Ad (reward ONLY on 'rewarded' per Rule 2.2.5 + watchdog to prevent adBusy lockup)
    if (pgReady && typeof window.bridge !== 'undefined' && window.bridge && window.bridge.advertisement && window.bridge.advertisement.showRewarded) {
      if (window.bridge.advertisement.isRewardedSupported === false) {
        onToast && onToast('Ad unavailable right now, please try again');
        return true;
      }
      adBusy = true;
      let handled = false;
      let opened = false;
      let done = false;
      const wasInGameplay = inGameplay;
      gameplayStop(true);
      const finish = (st) => {
        if (done) return;
        done = true;
        clearTimeout(watchdog);
        adBusy = false;
        safeFocusIframe();
        safeAudioResume();
        if (wasInGameplay && activeScene !== 'lobby') gameplayStart();
        try { window.bridge.advertisement.off && window.bridge.advertisement.off('rewarded_state_changed', onState); } catch (_) {}
        if (st === 'failed' && !handled) onToast && onToast('Ad unavailable right now, please try again');
        else if (st === 'closed' && !handled) onToast && onToast('Watch the full ad to claim your reward 🎬');
      };
      let watchdog = setTimeout(() => { if (!opened) finish('failed'); }, 4500);
      const onState = state => {
        if (state === 'loading') {
          clearTimeout(watchdog);
          watchdog = setTimeout(() => { if (!opened) finish('failed'); }, 15000);
        }
        if (state === 'opened') { opened = true; clearTimeout(watchdog); safeAudioPause(); }
        if (state === 'rewarded') { handled = true; lastInterstitialTs = Date.now(); onReward && onReward(); syncStorage(true); }
        if (state === 'closed' || state === 'failed') finish(state);
      };
      try {
        window.bridge.advertisement.on && window.bridge.advertisement.on('rewarded_state_changed', onState);
        const placement = (title && /涡轮|喷头|Turbo/i.test(title)) ? 'turbo_booster'
          : (title && /锤|敲碎|Hammer/i.test(title)) ? 'hammer_revive'
          : (title && /复活|护盾|清孔|磁铁|空罐/i.test(title)) ? 'puzzle_booster'
          : 'free_gems';
        window.bridge.advertisement.showRewarded(placement);
        return true;
      } catch (_) { finish('failed'); }
    }

    // 3. CrazyGames SDK v3 Rewarded Ad
    if (typeof window.CrazyGames !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad && window.CrazyGames.SDK.ad.requestAd) {
      adBusy = true;
      const wasInGameplay = inGameplay;
      gameplayStop(true);
      safeAudioPause();
      const restorePlay = () => { adBusy = false; safeAudioResume(); if (wasInGameplay && activeScene !== 'lobby') gameplayStart(); };
      try {
        window.CrazyGames.SDK.ad.requestAd('rewarded', {
          adStarted: () => safeAudioPause(),
          adFinished: () => {
            restorePlay();
            lastInterstitialTs = Date.now();
            onReward && onReward();
          },
          adError: (err) => {
            restorePlay();
            const code = (err && typeof err === 'object') ? (err.code || '') : String(err || '');
            const msg = (err && typeof err === 'object') ? (err.message || '') : '';
            if (code === 'adsDisabled' || /basic launch|adsDisabled/i.test(code + ' ' + msg)) {
              onReward && onReward();
              return;
            }
            onToast && onToast('Ad unavailable right now, please try again');
          },
        });
        return true;
      } catch (_) { restorePlay(); }
    }

    // 4. Poki SDK Rewarded Break
    if (typeof window.PokiSDK !== 'undefined' && window.PokiSDK && window.PokiSDK.rewardedBreak) {
      adBusy = true;
      const wasInGameplay = inGameplay;
      gameplayStop(true);
      safeAudioPause();
      const restorePlay = () => { adBusy = false; safeAudioResume(); if (wasInGameplay && activeScene !== 'lobby') gameplayStart(); };
      window.PokiSDK.rewardedBreak().then(success => {
        restorePlay();
        if (success) { lastInterstitialTs = Date.now(); onReward && onReward(); }
        else onToast && onToast('Watch the full ad to claim your reward 🎬');
      }).catch(() => {
        restorePlay();
        onToast && onToast('Ad unavailable right now, please try again');
      });
      return true;
    }

    // Production overseas portals must NEVER fall back to fake mock ads
    if (platform !== 'web') {
      onToast && onToast('Ad unavailable right now, please try again');
      return true;
    }
    return false;
  }

  function boot() { applyPlatformUiPolicy(); initYouTube(); initCrazyGames(); initPlaygama(); initPoki(); startPerfSampler(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();

  return {
    platform,
    buildVersion: BUILD_VERSION,
    gameplayStart,
    gameplayStop,
    maybeShowInterstitial,
    showRewardedAd,
    isRewardedSupported,
    trackEvent,
    setScene,
    lobbyReady,
    lockedToyClicked,
    markInteraction,
    levelStart,
    levelComplete,
    levelFail,
    toySessionEnd,
    shopOpened,
    syncStorage,
    get platformLang() { return pgPlatformLang; },
  };
})();
