/* PopBurst ASMR · Overseas Platform SDK Adapter (YouTube Playables / Playgama Bridge v2 / CrazyGames v3 / Poki SDK)
 * Includes Revenue-Optimized Ad Pacing & Playgama Telemetry v1.2.0 (V9.0.6):
 * - Natural-breakpoint Interstitial/Midgame ads (90s initial grace + 150s cooldown, zero launch spam)
 * - Rewarded Video ads across all 4 portals
 * - Playgama Bridge v2 gameVersion tagging, 30s aggregated performance_sample, onboarding funnel (lobby_ready, first_toy_opened, first_interaction, locked_toy_clicked), puzzle_outcome, toy_session_ended (incl. pagehide unload), shop_opened, unlock_toy
 * - CrazyGames gameplayStart/gameplayStop throttle-safe coalescing (eliminates {"status":"throttled"})
 */
window.PopOverseasSDK = (() => {
  const BUILD_VERSION = '9.0.7';
  const platform = (window.POP_OVERSEAS_PLATFORM || 'web').toLowerCase();
  const bootTs = Date.now();
  const FIRST_AD_GRACE_MS = 90 * 1000;   // Never interrupt first 90s of onboarding
  const INTERSTITIAL_CD_MS = 150 * 1000; // Minimum 2.5 min between interstitials
  let lastInterstitialTs = 0;
  let lastToyEnterTs = 0;
  let adBusy = false;
  let ytReadySent = false, cgInited = false, pgInited = false, pgReady = false, pokiInited = false;
  let inGameplay = false;
  let lobbyReadyTracked = false;
  let firstToyTracked = false;
  let firstInteractionTracked = false;
  let activeScene = 'lobby';
  let activeLevel = null;
  let lastLevelStartKey = '';
  let lastLevelStartTs = 0;
  const pendingEvents = [];
  let cgGameplayActive = false;
  let cgPendingStopTimer = null;
  let cgPendingStartTimer = null;
  let cgLastSignalTs = 0;

  const safeAudioMute = (m) => { try { if (typeof ASMR !== 'undefined' && ASMR.setMuted) ASMR.setMuted(!!m); } catch (_) {} };
  const safeAudioPause = () => { try { if (typeof ASMR !== 'undefined' && ASMR.suspendForBg) ASMR.suspendForBg(); } catch (_) {} };
  const safeAudioResume = () => { try { if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg(); } catch (_) {} };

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
    if (scene) activeScene = String(scene);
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

  // Canonical 30s aggregated performance_sample collector (Playgama Telemetry Guide v1.2.0)
  let perfStarted = false;
  function startPerfSampler() {
    if (perfStarted || typeof requestAnimationFrame !== 'function') return;
    perfStarted = true;
    let lastTs = 0;
    let winStart = performance.now();
    let frames = [];
    let totalMs = 0;
    let slow50 = 0;
    const tick = (now) => {
      if (document.hidden) {
        lastTs = 0;
      } else if (lastTs > 0) {
        const dt = now - lastTs;
        if (dt > 0 && dt < 1000) {
          if (frames.length < 2400) frames.push(dt);
          totalMs += dt;
          if (dt > 50) slow50 += 1;
        }
      }
      if (!document.hidden) lastTs = now;
      if (now - winStart >= 30000) {
        const n = frames.length;
        if (n >= 15 && totalMs > 0) {
          frames.sort((a, b) => a - b);
          const p95 = frames[Math.min(n - 1, Math.floor(n * 0.95))];
          const avgFps = Math.round((1000 / (totalMs / n)) * 10) / 10;
          trackEvent('performance_sample', {
            avg_fps: avgFps,
            p95_frame_ms: Math.round(p95 * 10) / 10,
            slow_frames_gt_50ms: slow50,
            sample_frames: n,
            scene: activeScene,
            viewport_w: window.innerWidth || 0,
            viewport_h: window.innerHeight || 0,
          });
        }
        winStart = now;
        frames = [];
        totalMs = 0;
        slow50 = 0;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function sendPlatformMsg(name, options) {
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
      if (window.ytgame.game && window.ytgame.game.firstFrameReady) window.ytgame.game.firstFrameReady();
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

  async function initPlaygama() {
    if (pgInited || typeof window.bridge === 'undefined' || !window.bridge) return;
    pgInited = true;
    try {
      try { window.bridge.gameVersion = BUILD_VERSION; } catch (_) {}
      if (window.bridge.initialize) await window.bridge.initialize();
      pgReady = true;
      flushPendingEvents();
      if (window.bridge.platform && typeof window.bridge.platform.isAudioEnabled === 'boolean' && !window.bridge.platform.isAudioEnabled) {
        safeAudioMute(true);
      }
      if (window.bridge.platform && window.bridge.platform.sendMessage) {
        window.bridge.platform.sendMessage('game_ready');
      }
      if (window.bridge.advertisement && window.bridge.advertisement.setMinimumDelayBetweenInterstitial) {
        window.bridge.advertisement.setMinimumDelayBetweenInterstitial(120);
      }
      if (window.bridge.game && window.bridge.game.on) {
        window.bridge.game.on('visibility_state_changed', s => (s === 'hidden' ? safeAudioPause() : safeAudioResume()));
      }
      if (window.bridge.platform && window.bridge.platform.on) {
        window.bridge.platform.on('pause_state_changed', p => (p ? safeAudioPause() : safeAudioResume()));
        window.bridge.platform.on('audio_state_changed', enabled => safeAudioMute(!enabled));
      }
    } catch (_) {
      pgReady = true;
      flushPendingEvents();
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
      if (window.bridge && window.bridge.platform && window.bridge.platform.sendMessage) {
        window.bridge.platform.sendMessage('gameplay_started');
      }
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
      if (window.bridge && window.bridge.platform && window.bridge.platform.sendMessage) {
        window.bridge.platform.sendMessage('gameplay_stopped');
      }
    } catch (_) {}
  }

  function maybeShowInterstitial(reason) {
    if (adBusy) return false;
    const now = Date.now();
    if (now - bootTs < FIRST_AD_GRACE_MS) return false;
    if (lastInterstitialTs && now - lastInterstitialTs < INTERSTITIAL_CD_MS) return false;
    if (lastToyEnterTs && now - lastToyEnterTs < 20000) return false; // played at least 20s

    // 1. Playgama Bridge Interstitial
    if (typeof window.bridge !== 'undefined' && window.bridge && window.bridge.advertisement && window.bridge.advertisement.showInterstitial) {
      adBusy = true;
      lastInterstitialTs = now;
      gameplayStop(true);
      const onState = state => {
        if (state === 'opened') safeAudioPause();
        if (state === 'closed' || state === 'failed') {
          adBusy = false;
          safeAudioResume();
          try { window.bridge.advertisement.off && window.bridge.advertisement.off('interstitial_state_changed', onState); } catch (_) {}
        }
      };
      try {
        window.bridge.advertisement.on && window.bridge.advertisement.on('interstitial_state_changed', onState);
        window.bridge.advertisement.showInterstitial();
        return true;
      } catch (_) { adBusy = false; safeAudioResume(); }
    }

    // 2. CrazyGames Midgame Interstitial
    if (typeof window.CrazyGames !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad && window.CrazyGames.SDK.ad.requestAd) {
      adBusy = true;
      lastInterstitialTs = now;
      gameplayStop(true);
      safeAudioPause();
      try {
        window.CrazyGames.SDK.ad.requestAd('midgame', {
          adStarted: () => safeAudioPause(),
          adFinished: () => { adBusy = false; safeAudioResume(); },
          adError: () => { adBusy = false; safeAudioResume(); },
        });
        return true;
      } catch (_) { adBusy = false; safeAudioResume(); }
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
      gameplayStop(true);
      safeAudioPause();
      window.PokiSDK.commercialBreak().then(() => {
        adBusy = false; safeAudioResume();
      }).catch(() => {
        adBusy = false; safeAudioResume();
      });
      return true;
    }

    return false;
  }

  function showRewardedAd({ rewardName, title, onReward, onToast, onFallback }) {
    if (adBusy) return true;

    // 1. YouTube Playables Rewarded Ad
    if (typeof window.ytgame !== 'undefined' && window.ytgame && window.ytgame.ads && window.ytgame.ads.requestRewardedAd) {
      adBusy = true;
      safeAudioPause();
      window.ytgame.ads.requestRewardedAd(rewardName || 'free_gems').then(earned => {
        adBusy = false; safeAudioResume();
        if (earned) { lastInterstitialTs = Date.now(); onReward && onReward(); }
        else onToast && onToast('Watch the full ad to claim your reward 🎬');
      }).catch(() => {
        adBusy = false; safeAudioResume();
        onToast && onToast('Ad unavailable right now, please try again');
      });
      return true;
    }

    // 2. Playgama Bridge v2 Rewarded Ad
    if (typeof window.bridge !== 'undefined' && window.bridge && window.bridge.advertisement && window.bridge.advertisement.showRewarded) {
      adBusy = true;
      let handled = false;
      gameplayStop(true);
      const onState = state => {
        if (state === 'opened') safeAudioPause();
        if (state === 'rewarded') { handled = true; lastInterstitialTs = Date.now(); onReward && onReward(); }
        if (state === 'closed' || state === 'failed') {
          adBusy = false;
          safeAudioResume();
          try { window.bridge.advertisement.off && window.bridge.advertisement.off('rewarded_state_changed', onState); } catch (_) {}
          if (state === 'failed' && !handled) onToast && onToast('Ad unavailable right now, please try again');
        }
      };
      try {
        window.bridge.advertisement.on && window.bridge.advertisement.on('rewarded_state_changed', onState);
        const placement = (title && /涡轮|喷头|Turbo/i.test(title)) ? 'turbo_booster'
          : (title && /锤|敲碎|Hammer/i.test(title)) ? 'hammer_revive'
          : (title && /复活|护盾|清孔|磁铁|空罐/i.test(title)) ? 'puzzle_booster'
          : 'free_gems';
        window.bridge.advertisement.showRewarded(placement);
        return true;
      } catch (_) { adBusy = false; safeAudioResume(); }
    }

    // 3. CrazyGames SDK v3 Rewarded Ad
    if (typeof window.CrazyGames !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad && window.CrazyGames.SDK.ad.requestAd) {
      adBusy = true;
      gameplayStop(true);
      safeAudioPause();
      try {
        window.CrazyGames.SDK.ad.requestAd('rewarded', {
          adStarted: () => safeAudioPause(),
          adFinished: () => {
            adBusy = false; safeAudioResume();
            lastInterstitialTs = Date.now();
            onReward && onReward();
          },
          adError: (err) => {
            adBusy = false; safeAudioResume();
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
      } catch (_) { adBusy = false; safeAudioResume(); }
    }

    // 4. Poki SDK Rewarded Break
    if (typeof window.PokiSDK !== 'undefined' && window.PokiSDK && window.PokiSDK.rewardedBreak) {
      adBusy = true;
      gameplayStop(true);
      safeAudioPause();
      window.PokiSDK.rewardedBreak().then(success => {
        adBusy = false; safeAudioResume();
        if (success) { lastInterstitialTs = Date.now(); onReward && onReward(); }
        else onToast && onToast('Watch the full ad to claim your reward 🎬');
      }).catch(() => {
        adBusy = false; safeAudioResume();
        onToast && onToast('Ad unavailable right now, please try again');
      });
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
  };
})();
