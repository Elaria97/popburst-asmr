/* POP ASMR · 实时立体声 ASMR 音效合成引擎（纯 Web Audio API，零外部音频依赖）
 * 支持根据触控 X 坐标进行左右声道定位（佩戴耳机沉浸感更强）
 */
const ASMR = (() => {
  let ctx = null, master = null, comp = null;
  let panBank = null, silentBuf = null;
  let whiteBuf = null, pinkBuf = null;
  let userMuted = false, platformMuted = false, muted = false, stereo = true, volume = 0.85, unlocked = false;
  let needsGestureWake = true;
  let bgSuspended = false;
  let lastClockWall = 0, lastClockAudio = -1, frozenStrikes = 0, lastStrikeWall = 0;
  let lastGestureWakeWall = 0;
  let resumeInFlight = false;
  let muteSuspendTimer = null;
  let activeOneShotVoices = 0;
  const MAX_ONE_SHOT_VOICES = 80;
  const pendingSfxTimers = new Set();

  // 持久环境音运行态描述符（用于在 AudioContext closed / 僵尸重建后自动无感恢复）
  let fireActive = null;
  let candleActive = null;
  let natureActive = null;

  function scheduleSfx(fn, ms) {
    const id = setTimeout(() => {
      pendingSfxTimers.delete(id);
      if (muted || bgSuspended || (typeof document !== 'undefined' && document.hidden)) return;
      fn();
    }, ms);
    pendingSfxTimers.add(id);
    return id;
  }

  function clearPendingSfxTimers() {
    pendingSfxTimers.forEach(id => clearTimeout(id));
    pendingSfxTimers.clear();
  }

  function bindAutoDisconnect(source, nodes, countVoice = true) {
    if (countVoice) activeOneShotVoices++;
    let done = false;
    source.onended = () => {
      if (done) return;
      done = true;
      if (countVoice) activeOneShotVoices = Math.max(0, activeOneShotVoices - 1);
      for (let i = 0; i < nodes.length; i++) {
        try { nodes[i] && nodes[i].disconnect(); } catch (_) {}
      }
    };
  }

  function teardownNodes(sources, nodes) {
    for (let i = 0; i < sources.length; i++) {
      try { sources[i] && sources[i].stop(); } catch (_) {}
    }
    for (let i = 0; i < nodes.length; i++) {
      try { nodes[i] && nodes[i].disconnect(); } catch (_) {}
    }
  }

  function holdParam(param, t, minVal = 0.0001) {
    if (!param) return;
    if (typeof param.cancelAndHoldAtTime === 'function') {
      try { param.cancelAndHoldAtTime(t); return; } catch (_) {}
    }
    param.cancelScheduledValues(t);
    const v = Number.isFinite(param.value) ? param.value : minVal;
    param.setValueAtTime(Math.max(minVal, v), t);
  }

  function safePromise(v) {
    return (v && typeof v.then === 'function') ? v : Promise.resolve(v);
  }
  function isCtxRunning(c) {
    return !!c && (!c.state || c.state === 'running');
  }

  function kickAudioHardware(c) {
    if (!c || c.state === 'closed') return;
    try {
      const sr = (Number.isFinite(c.sampleRate) && c.sampleRate >= 8000) ? c.sampleRate : 44100;
      if (!silentBuf) silentBuf = c.createBuffer(1, 128, sr);
      const src = c.createBufferSource();
      src.buffer = silentBuf;
      src.connect(c.destination);
      bindAutoDisconnect(src, [src], false);
      src.start(0);
    } catch (_) {}
  }

  function clearAmbientLoopsSync() {
    clearTimeout(candleCrackleTimer); candleCrackleTimer = null;
    clearTimeout(natureEventTimer); natureEventTimer = null;
    if (fireNodes) {
      const n = fireNodes; fireNodes = null;
      teardownNodes([n.rumbleSrc, n.pinkSrc, n.rainSrc, n.lfo], [n.rumbleSrc, n.rumbleLp, n.rumbleGain, n.lfo, n.lfoGain, n.pinkSrc, n.pinkLp, n.pinkGain, n.rainSrc, n.rainBp, n.rainGain, n.bus]);
    }
    if (blenderNodes) {
      const n = blenderNodes; blenderNodes = null;
      teardownNodes([n.osc, n.swirl], [n.osc, n.lp, n.og, n.swirl, n.bp, n.sg, n.bus]);
    }
    if (candleLoopNode) {
      const n = candleLoopNode; candleLoopNode = null;
      teardownNodes([n.src], [n.src, n.flt, n.g]);
    }
    if (natureNodes) {
      const n = natureNodes; natureNodes = null;
      teardownNodes([n.srcLow, n.srcHi], [n.srcLow, n.fltLow, n.gLow, n.srcHi, n.fltHi, n.gHi]);
    }
  }

  function rearmAmbientDetailTimers() {
    if (!ctx || !isCtxRunning(ctx) || muted || bgSuspended || (typeof document !== 'undefined' && document.hidden)) return;
    if (fireNodes && fireActive) fireAmbientUpdate(fireActive.mode, fireActive.pinkLevel, fireActive.heat);
    if (candleLoopNode && candleActive) {
      candleLoopUpdate(candleActive.wickType);
      if (!candleCrackleTimer) candleCrackleTimer = setTimeout(scheduleCandleCrackle, 180);
    }
    if (natureNodes && natureActive) {
      applyNaturePreset(natureActive.mode, natureActive.intensity);
      if (!natureEventTimer) natureEventTimer = setTimeout(scheduleNatureDetail, 200);
    }
  }

  function restoreActiveAmbients() {
    if (!ctx || ctx.state === 'closed' || muted || bgSuspended) return;
    if (fireActive && !fireNodes) fireAmbientStart(fireActive.mode, fireActive.pinkLevel, fireActive.heat);
    if (candleActive && !candleLoopNode) candleLoopStart(candleActive.wickType);
    if (natureActive && !natureNodes) natureStart(natureActive.mode, natureActive.intensity);
  }

  function buildContext() {
    let localCtx = null;
    try {
      if (typeof window !== 'undefined' && typeof window.__createWxAudioContext === 'function') {
        localCtx = window.__createWxAudioContext();
      } else {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        localCtx = new AC();
      }
      if (!localCtx) return null;
    } catch (err) {
      console.warn('[ASMR] createContext failed:', err);
      ctx = null;
      return null;
    }
    try {
      ctx = localCtx;
      if (typeof localCtx.createDynamicsCompressor === 'function') {
        try {
          comp = localCtx.createDynamicsCompressor();
          comp.threshold.value = -14;
          comp.knee.value = 18;
          comp.ratio.value = 6;
          comp.attack.value = 0.002;
          comp.release.value = 0.12;
        } catch (_) {
          comp = localCtx.createGain();
        }
      } else {
        comp = localCtx.createGain();
      }

      master = localCtx.createGain();
      master.gain.value = muted ? 0 : volume;
      comp.connect(master);
      master.connect(localCtx.destination);

      // 预创建 11 路可复用立体声声相通道（微信不支持 createStereoPanner 时安全降级直连 comp）
      panBank = null;
      if (typeof localCtx.createStereoPanner === 'function') {
        try {
          panBank = [];
          for (let i = 0; i < 11; i++) {
            const p = localCtx.createStereoPanner();
            p.pan.value = -0.75 + i * 0.15;
            p.connect(comp);
            panBank.push(p);
          }
        } catch (_) {
          panBank = null;
        }
      }

      // 全量一次性音频节点自动断连护盾（仅追踪 wrap 后新建的瞬态节点，绝不误断外部/永久总线！）
      try {
        const permNodes = new Set([localCtx.destination, comp, master]);
        if (panBank) panBank.forEach(p => permNodes.add(p));
        const trackEdge = (node) => {
          if (!node || typeof node.connect !== 'function' || node.__agTracked) return node;
          node.__agTracked = true;
          node.__agTransient = true;
          const origConn = node.connect.bind(node);
          node.connect = function (dest) {
            if (dest && dest.__agTransient && !permNodes.has(dest)) {
              if (!node.__agOuts) node.__agOuts = new Set();
              node.__agOuts.add(dest);
            }
            return origConn.apply(this, arguments);
          };
          return node;
        };
        const collectChain = (root) => {
          const seen = new Set();
          const q = [root];
          while (q.length) {
            const cur = q.pop();
            if (!cur || !cur.__agTransient || seen.has(cur) || permNodes.has(cur)) continue;
            seen.add(cur);
            if (cur.__agOuts) cur.__agOuts.forEach(nxt => { if (nxt && nxt.__agTransient && !seen.has(nxt) && !permNodes.has(nxt)) q.push(nxt); });
          }
          return [...seen];
        };
        const wrapFactory = (name, isSource) => {
          if (typeof localCtx[name] !== 'function') return;
          const orig = localCtx[name].bind(localCtx);
          localCtx[name] = function () {
            const node = orig.apply(this, arguments);
            trackEdge(node);
            if (isSource && node && typeof node.start === 'function') {
              const origStart = node.start.bind(node);
              node.start = function () {
                if (!node.loop && !node.onended) {
                  const chain = collectChain(node);
                  chain.forEach(n => { n.__agRefs = (n.__agRefs || 0) + 1; });
                  let cleaned = false;
                  node.onended = () => {
                    if (cleaned) return;
                    cleaned = true;
                    chain.forEach(n => {
                      n.__agRefs = Math.max(0, (n.__agRefs || 1) - 1);
                      if (n.__agRefs <= 0) {
                        try { n.disconnect(); } catch (_) {}
                        if (n.__agOuts) n.__agOuts.clear();
                      }
                    });
                  };
                }
                return origStart.apply(this, arguments);
              };
            }
            return node;
          };
        };
        wrapFactory('createOscillator', true);
        wrapFactory('createBufferSource', true);
        wrapFactory('createGain', false);
        wrapFactory('createBiquadFilter', false);
        wrapFactory('createWaveShaper', false);
      } catch (_) {}

      const sr = (Number.isFinite(localCtx.sampleRate) && localCtx.sampleRate >= 8000) ? localCtx.sampleRate : 44100;
      try { silentBuf = localCtx.createBuffer(1, 128, sr); } catch (_) { silentBuf = null; }

      // 预生成 2 秒白噪声 & 粉红噪声缓冲（同时 copyToChannel 兼容 iOS/Android 微信原生 C++ AudioBuffer！）
      if (!whiteBuf || !pinkBuf || whiteBuf.sampleRate !== sr || pinkBuf.sampleRate !== sr) {
        const len = Math.round(sr * 2);
        whiteBuf = localCtx.createBuffer(1, len, sr);
        pinkBuf = localCtx.createBuffer(1, len, sr);
        const wd = whiteBuf.getChannelData(0), pd = pinkBuf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          wd[i] = w;
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.96900 * b2 + w * 0.1538520;
          b3 = 0.86650 * b3 + w * 0.3104856;
          b4 = 0.55000 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.0168980;
          pd[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
          b6 = w * 0.115926;
        }
        if (typeof whiteBuf.copyToChannel === 'function') {
          try { whiteBuf.copyToChannel(wd, 0); pinkBuf.copyToChannel(pd, 0); } catch (_) {}
        }
      }

      lastClockWall = performance.now();
      lastClockAudio = localCtx.currentTime || 0;
      frozenStrikes = 0;
      resumeInFlight = false;
      activeOneShotVoices = 0;
      unlocked = isCtxRunning(localCtx);

      try {
        localCtx.onstatechange = () => {
          if (ctx !== localCtx) return;
          if (isCtxRunning(localCtx)) {
            needsGestureWake = false;
            unlocked = true;
            lastClockWall = performance.now();
            lastClockAudio = localCtx.currentTime || 0;
            frozenStrikes = 0;
            if (master) {
              try {
                master.gain.cancelScheduledValues(localCtx.currentTime);
                master.gain.setValueAtTime(muted ? 0 : volume, localCtx.currentTime);
              } catch (_) {}
            }
            rearmAmbientDetailTimers();
          } else {
            needsGestureWake = true;
            unlocked = false;
            if (!bgSuspended && !(typeof document !== 'undefined' && document.hidden) && !muted && localCtx.state !== 'closed' && !resumeInFlight) {
              resumeInFlight = true;
              safePromise(localCtx.resume()).catch(() => {}).then(() => { if (ctx === localCtx) resumeInFlight = false; });
            }
          }
        };
      } catch (_) {}
      return localCtx;
    } catch (err) {
      console.warn('[ASMR] buildContext error:', err);
      ctx = null; master = null; comp = null; panBank = null;
      return null;
    }
  }

  function rebuildDeadContext() {
    clearPendingSfxTimers();
    clearAmbientLoopsSync();
    const old = ctx;
    ctx = null; master = null; comp = null; panBank = null; silentBuf = null;
    resumeInFlight = false;
    if (old) {
      try { old.onstatechange = null; } catch (_) {}
      if (old.state !== 'closed') {
        try { safePromise(old.close()).catch(() => {}); } catch (_) {}
      }
    }
    const created = buildContext();
    if (created) restoreActiveAmbients();
    return created;
  }

  function ensure(fromGesture = false) {
    if (muted) return null;
    if (!fromGesture && (bgSuspended || (typeof document !== 'undefined' && document.hidden))) return null;
    if (fromGesture) {
      bgSuspended = false;
      lastGestureWakeWall = performance.now();
      clearTimeout(muteSuspendTimer); muteSuspendTimer = null;
    }
    if (!ctx || ctx.state === 'closed') {
      if (ctx) {
        clearAmbientLoopsSync();
        try { ctx.onstatechange = null; } catch (_) {}
        ctx = null;
      }
      if (!buildContext()) return null;
      restoreActiveAmbients();
    }

    const nowWall = performance.now();
    // 移动端 iOS/微信 WebView 僵尸音频时钟自愈检测：
    // 若系统回报 state==='running' 但 currentTime 长时间纹丝不动，则在用户触屏手势内自动重建全新 AudioContext！
    if (ctx.state === 'running') {
      if (ctx.currentTime > lastClockAudio + 0.001) {
        lastClockAudio = ctx.currentTime;
        lastClockWall = nowWall;
        frozenStrikes = 0;
      } else if (fromGesture && lastClockWall > 0 && nowWall - lastClockWall > 650) {
        if (nowWall - lastStrikeWall >= 350) {
          lastStrikeWall = nowWall;
          frozenStrikes++;
        }
        if (frozenStrikes >= 2 || nowWall - lastClockWall > 1500) {
          if (!rebuildDeadContext()) return null;
        }
      }
    }

    if (!ctx) return null;
    const localCtx = ctx;
    if (!isCtxRunning(localCtx)) {
      // 同时覆盖 'suspended' 与 iOS 特有的 'interrupted'！
      needsGestureWake = true;
      if (!resumeInFlight && typeof localCtx.resume === 'function') {
        resumeInFlight = true;
        safePromise(localCtx.resume()).then(() => {
          if (ctx !== localCtx) return;
          resumeInFlight = false;
          if (!isCtxRunning(localCtx)) return;
          needsGestureWake = false;
          unlocked = true;
          lastClockWall = performance.now();
          lastClockAudio = localCtx.currentTime || 0;
          frozenStrikes = 0;
          if (master) {
            try {
              master.gain.cancelScheduledValues(localCtx.currentTime);
              master.gain.setValueAtTime(muted ? 0 : volume, localCtx.currentTime);
            } catch (_) {}
          }
          if (fromGesture) kickAudioHardware(localCtx);
          rearmAmbientDetailTimers();
        }).catch(() => {
          if (ctx === localCtx) resumeInFlight = false;
        });
      }
      if (fromGesture) kickAudioHardware(localCtx);
    } else if (fromGesture && needsGestureWake) {
      needsGestureWake = false;
      kickAudioHardware(localCtx);
    }

    unlocked = isCtxRunning(localCtx);
    return localCtx;
  }

  function wakeFromGesture() {
    ensure(true);
  }

  function isHealthy() {
    if (!ctx || !isCtxRunning(ctx) || needsGestureWake) return false;
    const nowWall = performance.now();
    if (lastClockWall > 0 && nowWall - lastClockWall > 700 && ctx.currentTime <= lastClockAudio + 0.001) {
      return false;
    }
    return true;
  }

  function outNode(pan = 0) {
    if (!stereo || !panBank) return comp;
    const safePan = Number.isFinite(pan) ? pan : 0;
    const clamped = Math.max(-0.75, Math.min(0.75, safePan));
    const idx = Math.max(0, Math.min(10, Math.round((clamped + 0.75) / 0.15)));
    return panBank[idx] || comp;
  }

  function vibe(ms = 8) {
    if (muted || bgSuspended || (typeof document !== 'undefined' && document.hidden)) return;
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    try { navigator.vibrate(ms); } catch (_) {}
  }

  function noiseBurst(buf, { delay = 0, dur = 0.05, type = 'bandpass', freq = 2000, freqEnd = null, q = 2, gain = 0.3, attack = 0.002, pan = 0 }) {
    if (!buf || muted || bgSuspended) return;
    const c = ensure(); if (!c || muted) return;
    if (!isCtxRunning(c) && performance.now() - lastGestureWakeWall > 400) return;
    if (activeOneShotVoices >= MAX_ONE_SHOT_VOICES) return;
    try {
      const safeDur = Math.max(0.005, Number.isFinite(dur) ? dur : 0.05);
      const safeDelay = Math.max(0, Number.isFinite(delay) ? delay : 0);
      const safeGain = Math.max(0.0002, Number.isFinite(gain) ? gain : 0.0002);
      const maxHz = Math.max(4000, (c.sampleRate || 44100) * 0.45);
      const safeFreq = Math.max(20, Math.min(maxHz, Number.isFinite(freq) ? freq : 2000));
      const t = (c.currentTime || 0) + safeDelay;
      const src = c.createBufferSource();
      src.buffer = buf;
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(safeFreq, t);
      if (freqEnd) {
        const safeEnd = Math.max(40, Math.min(maxHz, Number.isFinite(freqEnd) ? freqEnd : safeFreq));
        f.frequency.exponentialRampToValueAtTime(safeEnd, t + safeDur);
      }
      f.Q.value = Number.isFinite(q) ? q : 2;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(safeGain, t + Math.min(attack, safeDur * 0.4));
      g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur);
      src.connect(f); f.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(src, [src, f, g]);
      const bDur = buf.duration || 2;
      if (safeDur + 0.02 >= bDur) {
        src.loop = true;
        src.start(t, Math.random() * Math.max(0, bDur - 0.05));
        src.stop(t + safeDur + 0.02);
      } else {
        const maxOff = Math.max(0, bDur - safeDur - 0.05);
        const offset = maxOff > 0 ? Math.random() * maxOff : 0;
        src.start(t, offset, safeDur + 0.02);
      }
    } catch (_) {}
  }

  // 1. 脆皮裂开声（糖壳/蜡壳/巧克力脆壳）
  function crackle(intensity = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const count = Math.max(2, Math.min(7, Math.round(3 + intensity * 4)));
    for (let i = 0; i < count; i++) {
      const delay = i * (0.008 + Math.random() * 0.016);
      const freq = 2400 + Math.random() * 4200;
      noiseBurst(whiteBuf, {
        delay, dur: 0.014 + Math.random() * 0.022,
        type: 'bandpass', freq, freqEnd: freq * 0.65,
        q: 2.2 + Math.random() * 2.5, gain: (0.28 + Math.random() * 0.25) * Math.min(1.2, intensity),
        attack: 0.0008, pan: pan + (Math.random() - 0.5) * 0.25,
      });
    }
    // 脆壳断裂的一点低频骨架
    noiseBurst(pinkBuf, { delay: 0, dur: 0.035, type: 'bandpass', freq: 950 + Math.random() * 400, q: 1.5, gain: 0.22 * intensity, attack: 0.001, pan });
    vibe(10);
  }

  // 2. 海葡萄 / 爆珠 "bibobibo" 脆爆声
  function pop(size = 1, pan = 0, wet = true) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const dest = outNode(pan);
    // 主气泡音：快速上挑的清脆水珠感
    const osc = c.createOscillator();
    const g = c.createGain();
    const base = (540 + Math.random() * 340) / Math.max(0.65, Math.min(1.4, size));
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base * 0.72, t);
    osc.frequency.exponentialRampToValueAtTime(base * 2.55, t + 0.028);
    osc.frequency.exponentialRampToValueAtTime(base * 1.15, t + 0.055);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.36, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    osc.connect(g); g.connect(dest);
    osc.start(t); osc.stop(t + 0.065);

    // 膜破裂瞬态脆响
    noiseBurst(whiteBuf, { delay: 0, dur: 0.018, type: 'bandpass', freq: 3400 + Math.random() * 2400, q: 3.2, gain: 0.34, attack: 0.0006, pan });
    if (wet) {
      // 爆汁微溅声
      noiseBurst(pinkBuf, { delay: 0.012, dur: 0.045, type: 'highpass', freq: 1800 + Math.random() * 900, q: 1, gain: 0.14, attack: 0.004, pan });
    }
    vibe(6);
  }

  // 3. 软 fufu 捏捏揉压声
  let lastSquish = 0;
  function squish(intensity = 0.7, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastSquish < 85) return;
    lastSquish = now;
    const freq = 320 + Math.random() * 260 + intensity * 180;
    noiseBurst(pinkBuf, {
      dur: 0.09 + Math.random() * 0.06, type: 'bandpass',
      freq, freqEnd: freq * 0.65, q: 3.5, gain: 0.22 * Math.min(1.1, intensity), attack: 0.018, pan,
    });
  }

  // 4. 裹脆皮浇淋声
  function glazePour(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    for (let i = 0; i < 6; i++) {
      noiseBurst(pinkBuf, {
        delay: i * 0.055, dur: 0.11, type: 'bandpass',
        freq: 650 + i * 160, freqEnd: 450 + i * 120, q: 3, gain: 0.16, attack: 0.02, pan: (i - 2.5) * 0.12,
      });
    }
  }

  // 5. 玻璃 / 水晶切块 + 清脆落地叮当
  function glassSlice(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 晶莹切割摩擦声
    noiseBurst(whiteBuf, { dur: 0.12, type: 'bandpass', freq: 5200, freqEnd: 3200, q: 4, gain: 0.24, attack: 0.004, pan });
    // 脆裂微响
    crackle(0.7, pan);
    // 玻璃共鸣泛音
    const base = 1480 + Math.random() * 520;
    [1, 2.756, 4.92].forEach((ratio, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * ratio, t + 0.02);
      const amp = 0.11 / (idx + 1);
      g.gain.setValueAtTime(0.0001, t + 0.02);
      g.gain.linearRampToValueAtTime(amp, t + 0.026);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28 / (idx + 0.6));
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t + 0.02); osc.stop(t + 0.34);
    });
    vibe(12);
  }

  function glassClink(pitch = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const base = (1760 + Math.random() * 420) * pitch;
    [1, 2.71, 5.18].forEach((r, idx) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(base * r, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09 / (idx + 1), t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22 / (idx + 0.7));
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.25);
    });
  }

  // 6. 完美椰子切片（硬壳脆响 + 清脆椰肉 + 椰汁水花）
  function coconutSlice(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 外壳清脆一咔
    noiseBurst(pinkBuf, { dur: 0.04, type: 'bandpass', freq: 1100, freqEnd: 520, q: 2.5, gain: 0.42, attack: 0.001, pan });
    // 椰肉清脆切开
    noiseBurst(whiteBuf, { delay: 0.015, dur: 0.095, type: 'bandpass', freq: 3200, freqEnd: 1700, q: 2.2, gain: 0.26, attack: 0.003, pan });
    // 椰汁滴落
    for (let i = 0; i < 3; i++) {
      scheduleSfx(() => pop(1.25 + Math.random() * 0.3, pan + (Math.random() - 0.5) * 0.3, false), 35 + i * 38);
    }
    vibe(12);
  }

  // 7. 切地球（岩石脆裂 + 深层熔岩低鸣）
  function earthSlice(depthRatio = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 岩石切片声
    noiseBurst(pinkBuf, { dur: 0.14, type: 'bandpass', freq: 1400 - depthRatio * 600, freqEnd: 420, q: 1.8, gain: 0.38, attack: 0.004, pan });
    crackle(0.65, pan);
    // 越靠近地核，低频轰鸣越深沉
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    const f0 = 135 - depthRatio * 65;
    osc.frequency.setValueAtTime(f0 * 1.3, t);
    osc.frequency.exponentialRampToValueAtTime(f0, t + 0.24);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.18 + depthRatio * 0.14, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.3);
    vibe(14);
  }

  // 8. 软陶 / 香皂切片（干爽顺滑的切块 ASMR）
  function claySlice(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    noiseBurst(pinkBuf, { dur: 0.13, type: 'bandpass', freq: 2200, freqEnd: 1150, q: 2.0, gain: 0.30, attack: 0.006, pan });
    noiseBurst(whiteBuf, { delay: 0.02, dur: 0.08, type: 'bandpass', freq: 4400, freqEnd: 2600, q: 2.5, gain: 0.14, attack: 0.004, pan });
    // 切片落地轻响
    noiseBurst(pinkBuf, { delay: 0.12, dur: 0.04, type: 'lowpass', freq: 420, q: 1, gain: 0.18, attack: 0.002, pan: pan + 0.15 });
    vibe(8);
  }

  // 9. 气球水宝宝音效
  function balloonPump(pressure = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    noiseBurst(pinkBuf, { dur: 0.11, type: 'bandpass', freq: 900 + pressure * 1200, freqEnd: 1600 + pressure * 1400, q: 2, gain: 0.26, attack: 0.01, pan });
    const t = c.currentTime, osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160 + pressure * 180, t);
    osc.frequency.exponentialRampToValueAtTime(220 + pressure * 240, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.11);
  }

  function balloonPop(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 强烈爆破低频冲击
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.11);
    g.gain.setValueAtTime(0.65, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.14);
    // 乳胶撕裂白噪
    noiseBurst(whiteBuf, { dur: 0.14, type: 'bandpass', freq: 1800, freqEnd: 650, q: 0.8, gain: 0.65, attack: 0.0008, pan });
    vibe(35);
  }

  function waterBalloonPop(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 1. 乳胶瞬间绷破 "啪！"
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.085);
    g.gain.setValueAtTime(0.55, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.105);
    noiseBurst(whiteBuf, { dur: 0.055, type: 'bandpass', freq: 2400, freqEnd: 900, q: 1.2, gain: 0.48, attack: 0.0006, pan });
    // 2. 大水量 "哗啦——" 泼洒炸裂瀑布水声 + 后续清脆水珠滴落！
    noiseBurst(pinkBuf, { delay: 0.018, dur: 0.36, type: 'bandpass', freq: 1550, freqEnd: 460, q: 0.85, gain: 0.56, attack: 0.008, pan });
    noiseBurst(whiteBuf, { delay: 0.025, dur: 0.28, type: 'highpass', freq: 2200, q: 0.8, gain: 0.30, attack: 0.012, pan });
    for (let i = 0; i < 6; i++) {
      scheduleSfx(() => pop(1.0 + Math.random() * 0.75, pan + (Math.random() - 0.5) * 0.6, true), 90 + i * 52);
    }
    vibe(28);
  }

  function waterSlosh(intensity = 0.8, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    noiseBurst(pinkBuf, { dur: 0.14, type: 'bandpass', freq: 620 + Math.random() * 380, freqEnd: 320, q: 2.2, gain: 0.24 * intensity, attack: 0.016, pan });
    vibe(4);
  }

  let lastBounce = 0;
  function beadBounce(vel = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastBounce < 26) return;
    lastBounce = now;
    const t = c.currentTime;
    const osc = c.createOscillator(), g = c.createGain();
    const f = 920 + Math.random() * 780;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f * 0.85, t);
    osc.frequency.exponentialRampToValueAtTime(f * 1.45, t + 0.022);
    const amp = Math.min(0.16, 0.04 + vel * 0.015);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.036);
  }

  // 10. 赛博解压盘（4 颗独立声学键帽 + 6 大差异化轴体/音效包 + 磁吸推牌 + 棘轮旋钮）
  function keyThock(pitchMul = 1, clicky = false, pan = 0) {
    cyberKey(clicky ? 1 : 0, clicky ? 'blue' : 'mahjong', pan, pitchMul);
  }

  function cyberKey(keyIdx = 0, pack = 'mahjong', pan = 0, pitchMul = 1) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const jitter = 0.97 + Math.random() * 0.06;

    // 4 颗键帽各自不同的基础物理性格（0:爽THOCK深沉闷厚 | 1:脆CLICK高频脆响 | 2:爆SNAP中频弹爆 | 3:稳CLACK实心重击）
    // 针对手机/电脑外放做了响度与中频瞬态增强，保证每颗按键都清脆饱满有力度！
    if (pack === 'mahjong') {
      if (keyIdx === 0) {
        // 爽 THOCK：深沉空腔麻将闷厚触底 + 饱满中频石子腔鸣 + 回弹
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(210 * pitchMul * jitter, t);
        osc.frequency.exponentialRampToValueAtTime(76 * pitchMul, t + 0.068);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.92, t + 0.0018); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.09);

        const body = c.createOscillator(), bg = c.createGain();
        body.type = 'sine';
        body.frequency.setValueAtTime(480 * pitchMul * jitter, t);
        body.frequency.exponentialRampToValueAtTime(190 * pitchMul, t + 0.032);
        bg.gain.setValueAtTime(0.0001, t); bg.gain.linearRampToValueAtTime(0.54, t + 0.001); bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
        body.connect(bg); bg.connect(outNode(pan)); body.start(t); body.stop(t + 0.042);

        noiseBurst(pinkBuf, { dur: 0.032, type: 'bandpass', freq: 1200 * jitter, q: 1.4, gain: 1.18, attack: 0.0006, pan });
        noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 2100 * jitter, q: 2.0, gain: 0.48, attack: 0.0004, pan });
        noiseBurst(pinkBuf, { delay: 0.038, dur: 0.018, type: 'bandpass', freq: 1750, q: 1.8, gain: 0.48, attack: 0.0005, pan });
      } else if (keyIdx === 1) {
        // 脆 CLICK：石子轴清脆双拍脆弹（高频明快响亮）
        noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 4200 * jitter, q: 2.0, gain: 1.15, attack: 0.0003, pan });
        noiseBurst(whiteBuf, { delay: 0.012, dur: 0.016, type: 'bandpass', freq: 5600 * jitter, q: 2.2, gain: 0.92, attack: 0.0003, pan });
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(760 * jitter, t); osc.frequency.exponentialRampToValueAtTime(290, t + 0.028);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.68, t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.034);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.038);
      } else if (keyIdx === 2) {
        // 爆 SNAP：干脆利落的中高频石子爆点声
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(420 * jitter, t); osc.frequency.exponentialRampToValueAtTime(145, t + 0.038);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.86, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.046);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.05);
        noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 2850 * jitter, q: 1.8, gain: 1.25, attack: 0.0004, pan });
        noiseBurst(pinkBuf, { dur: 0.026, type: 'bandpass', freq: 1500 * jitter, q: 1.6, gain: 0.85, attack: 0.0005, pan });
      } else {
        // 稳 CLACK：重手厚实黄铜定位板大键触底
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(275 * jitter, t); osc.frequency.exponentialRampToValueAtTime(92, t + 0.056);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.96, t + 0.0012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.068);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.072);
        const sub = c.createOscillator(), sg = c.createGain();
        sub.type = 'triangle'; sub.frequency.setValueAtTime(520 * jitter, t); sub.frequency.exponentialRampToValueAtTime(175, t + 0.026);
        sg.gain.setValueAtTime(0.0001, t); sg.gain.linearRampToValueAtTime(0.46, t + 0.0008); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
        sub.connect(sg); sg.connect(outNode(pan)); sub.start(t); sub.stop(t + 0.036);
        noiseBurst(pinkBuf, { dur: 0.030, type: 'bandpass', freq: 1850 * jitter, q: 1.4, gain: 1.28, attack: 0.0005, pan });
        noiseBurst(whiteBuf, { delay: 0.006, dur: 0.018, type: 'bandpass', freq: 3300, q: 2.0, gain: 0.82, attack: 0.0004, pan });
      }
    } else if (pack === 'blue') {
      // 清脆青轴：4 键不同频段的钢丝段落双咔哒（高响度清脆利落！）
      const freqs = [3200, 5200, 4200, 2500];
      const bodies = [260, 480, 370, 205];
      const pings = [1550, 2350, 1950, 1280];
      const f = freqs[keyIdx % 4] * jitter, b = bodies[keyIdx % 4] * jitter, p = pings[keyIdx % 4] * jitter;
      noiseBurst(whiteBuf, { dur: 0.016, type: 'bandpass', freq: f, q: 2.0, gain: 1.32, attack: 0.00025, pan });
      noiseBurst(whiteBuf, { delay: 0.015, dur: 0.018, type: 'bandpass', freq: f * 1.22, q: 2.2, gain: 1.12, attack: 0.00025, pan });
      const ping = c.createOscillator(), pg = c.createGain();
      ping.type = 'triangle'; ping.frequency.setValueAtTime(p, t); ping.frequency.exponentialRampToValueAtTime(p * 0.46, t + 0.022);
      pg.gain.setValueAtTime(0.0001, t); pg.gain.linearRampToValueAtTime(0.52, t + 0.0006); pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.026);
      ping.connect(pg); pg.connect(outNode(pan)); ping.start(t); ping.stop(t + 0.03);
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(b, t + 0.012); osc.frequency.exponentialRampToValueAtTime(b * 0.45, t + 0.046);
      g.gain.setValueAtTime(0.0001, t + 0.012); g.gain.linearRampToValueAtTime(0.76, t + 0.013); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.052);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t + 0.012); osc.stop(t + 0.056);
    } else if (pack === 'rain') {
      // 雨滴茶轴：润泽饱满的雨滴落木微段落音（4 颗不同水珠润度与高低腔体）
      const tones = [330, 580, 450, 260];
      const f = tones[keyIdx % 4] * jitter;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * 0.84, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.52, t + 0.032);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, t + 0.068);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.82, t + 0.0025); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.082);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.088);
      const ov = c.createOscillator(), og = c.createGain();
      ov.type = 'triangle'; ov.frequency.setValueAtTime(f * 2.05, t); ov.frequency.exponentialRampToValueAtTime(f * 1.4, t + 0.03);
      og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(0.30, t + 0.0015); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
      ov.connect(og); og.connect(outNode(pan)); ov.start(t); ov.stop(t + 0.04);
      noiseBurst(pinkBuf, { dur: 0.032, type: 'bandpass', freq: 1350 + keyIdx * 480, q: 1.5, gain: 0.96, attack: 0.0015, pan });
      noiseBurst(whiteBuf, { dur: 0.015, type: 'bandpass', freq: 2600 + keyIdx * 420, q: 2.4, gain: 0.42, attack: 0.0005, pan });
    } else if (pack === 'typewriter') {
      // 复古打字机：铸铁连杆重敲色带 + 第 4 键（稳）附带响亮黄铜回车清铃 "叮！"
      const clackF = [2400, 3800, 3100, 1950][keyIdx % 4] * jitter;
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: clackF, q: 1.8, gain: 1.38, attack: 0.0003, pan });
      noiseBurst(pinkBuf, { delay: 0.007, dur: 0.038, type: 'lowpass', freq: 1100, q: 1.2, gain: 1.28, attack: 0.0008, pan });
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'square';
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1850;
      osc.frequency.setValueAtTime(210 + keyIdx * 48, t); osc.frequency.exponentialRampToValueAtTime(78, t + 0.042);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.64, t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      osc.connect(lp); lp.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.055);
      if (keyIdx === 3) {
        // 复古打字机回车铜铃 "叮——"
        [2480, 4960].forEach((bf, bi) => {
          const bo = c.createOscillator(), bg = c.createGain();
          bo.type = 'sine'; bo.frequency.setValueAtTime(bf, t + 0.018);
          bg.gain.setValueAtTime(0.0001, t + 0.018);
          bg.gain.linearRampToValueAtTime(bi === 0 ? 0.48 : 0.22, t + 0.021);
          bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
          bo.connect(bg); bg.connect(outNode(pan)); bo.start(t + 0.018); bo.stop(t + 0.54);
        });
      }
    } else if (pack === 'wood') {
      // 红木静心键：4 音阶五声空灵红木马林巴木块叩击（C4 / D4 / E4 / G4）
      const notes = [261.63, 293.66, 329.63, 392.00];
      const f = notes[keyIdx % 4] * jitter;
      [1, 2.75].forEach((m, mi) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(f * m, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(mi === 0 ? 0.90 : 0.36, t + 0.0018);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (mi === 0 ? 0.19 : 0.068));
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.21);
      });
      noiseBurst(pinkBuf, { dur: 0.024, type: 'bandpass', freq: f * 3.1, q: 2.0, gain: 0.98, attack: 0.0005, pan });
      noiseBurst(whiteBuf, { dur: 0.012, type: 'bandpass', freq: f * 5.2, q: 2.6, gain: 0.45, attack: 0.0004, pan });
    } else {
      // 赛博电音轴（synth）：4 颗未来全息晶振脉冲和弦音（C5 / E5 / G5 / B5）
      const notes = [523.25, 659.25, 783.99, 987.77];
      const f = notes[keyIdx % 4];
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = keyIdx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * (keyIdx === 0 ? 0.98 : 1.02), t + 0.11);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.72, t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.18);
      const sub = c.createOscillator(), sg = c.createGain();
      sub.type = 'sine'; sub.frequency.setValueAtTime(f * 0.5, t);
      sg.gain.setValueAtTime(0.0001, t); sg.gain.linearRampToValueAtTime(0.36, t + 0.002); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      sub.connect(sg); sg.connect(outNode(pan)); sub.start(t); sub.stop(t + 0.12);
      noiseBurst(whiteBuf, { dur: 0.016, type: 'highpass', freq: 3800, q: 1.5, gain: 0.68, attack: 0.0003, pan });
    }
    vibe(keyIdx === 0 || keyIdx === 3 ? 12 : 8);
  }

  function magnetSnap(pan = 0, pack = 'mahjong', step = 0, totalSteps = 8) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const ratio = totalSteps > 1 ? step / (totalSteps - 1) : 0.5;
    if (pack === 'wood') {
      // 算盘红木珠滑碰声
      const f = 520 + ratio * 380;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(f, t); osc.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.052);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.68, t + 0.0012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.062);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.068);
      noiseBurst(pinkBuf, { dur: 0.018, type: 'bandpass', freq: 1850, q: 1.8, gain: 0.78, attack: 0.0005, pan });
    } else if (pack === 'rain') {
      // 润泽雨滴阻尼推滑
      const f = 680 + ratio * 520;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(f * 0.85, t); osc.frequency.exponentialRampToValueAtTime(f * 1.32, t + 0.038);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.58, t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.052);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.058);
      noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 2400 + ratio * 900, q: 2.2, gain: 0.42, attack: 0.0004, pan });
    } else if (pack === 'typewriter') {
      // 金属滑轨卡齿 + 到头轻响铜铃
      noiseBurst(whiteBuf, { dur: 0.019, type: 'bandpass', freq: 3200 + ratio * 1200, q: 2.0, gain: 1.05, attack: 0.0003, pan });
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(920 + ratio * 380, t); osc.frequency.exponentialRampToValueAtTime(420, t + 0.02);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.45, t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.028);
      if (step === 0 || step === totalSteps - 1) {
        const bo = c.createOscillator(), bg = c.createGain();
        bo.type = 'sine'; bo.frequency.setValueAtTime(2640, t + 0.01);
        bg.gain.setValueAtTime(0.0001, t + 0.01); bg.gain.linearRampToValueAtTime(0.36, t + 0.014); bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
        bo.connect(bg); bg.connect(outNode(pan)); bo.start(t + 0.01); bo.stop(t + 0.38);
      }
    } else if (pack === 'synth') {
      // 赛博能量磁轨爬升音阶
      const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99, 880];
      const f = scale[step % scale.length];
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(f, t); osc.frequency.exponentialRampToValueAtTime(f * 1.06, t + 0.065);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.58, t + 0.0012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.082);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.088);
      noiseBurst(whiteBuf, { dur: 0.012, type: 'highpass', freq: 4000, q: 1.5, gain: 0.42, attack: 0.0003, pan });
    } else {
      // 麻将石子 / 青轴：标志性 CNC 磁铁两段吸附清脆金属撞击（随档位音高递增！）
      const mul = (pack === 'blue' ? 1.22 : 0.96) + ratio * 0.28;
      [0, 0.016].forEach((d, idx) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime((idx === 0 ? 1850 : 2850) * mul, t + d);
        osc.frequency.exponentialRampToValueAtTime((idx === 0 ? 920 : 1520) * mul, t + d + 0.025);
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.52 : 0.68, t + d + 0.0008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.032);
        osc.connect(g); g.connect(outNode(pan));
        osc.start(t + d); osc.stop(t + d + 0.036);
      });
      noiseBurst(whiteBuf, { delay: 0.014, dur: 0.016, type: 'bandpass', freq: 3600 * mul, q: 1.8, gain: 0.85, attack: 0.0004, pan });
    }
    vibe(10);
  }

  function ratchetTick(step = 0, pan = 0, pack = 'mahjong', boost = 1) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const b = Math.max(0.8, Math.min(2.2, boost || 1));
    if (pack === 'wood') {
      const f = 460 + (step % 8) * 52;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(f, t); osc.frequency.exponentialRampToValueAtTime(f * 0.74, t + 0.034);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.56 * b, t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      osc.connect(g); g.connect(outNode(pan)); bindAutoDisconnect(osc, [osc, g]); osc.start(t); osc.stop(t + 0.044);
      noiseBurst(pinkBuf, { dur: 0.016, type: 'bandpass', freq: f * 2.8, q: 1.8, gain: 0.68 * b, attack: 0.0004, pan });
    } else if (pack === 'synth') {
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      const f = notes[step % notes.length];
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(f, t); osc.frequency.exponentialRampToValueAtTime(f * 1.03, t + 0.045);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.46 * b, t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.056);
      osc.connect(g); g.connect(outNode(pan)); bindAutoDisconnect(osc, [osc, g]); osc.start(t); osc.stop(t + 0.062);
      noiseBurst(whiteBuf, { dur: 0.012, type: 'highpass', freq: 4200, q: 1.6, gain: 0.42 * b, attack: 0.0003, pan });
    } else if (pack === 'rain') {
      const f = 880 + (step % 6) * 140;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(f * 0.84, t); osc.frequency.exponentialRampToValueAtTime(f * 1.28, t + 0.026);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.48 * b, t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
      osc.connect(g); g.connect(outNode(pan)); bindAutoDisconnect(osc, [osc, g]); osc.start(t); osc.stop(t + 0.04);
      noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 2900, q: 2.2, gain: 0.45 * b, attack: 0.0004, pan });
    } else {
      // CNC 精密不锈钢棘轮卡齿：宽频清脆金属瞬态 + 棘爪撞击基频 + 腔体弹响（响亮清晰 + 自动回收节点防泄漏！）
      const base = pack === 'blue' ? 3500 : pack === 'typewriter' ? 2200 : 2700;
      const f = base + (step % 6) * 210;
      noiseBurst(whiteBuf, { dur: 0.016, type: 'bandpass', freq: f, q: 2.0, gain: 0.78 * b, attack: 0.0003, pan });
      const pawl = c.createOscillator(), pg = c.createGain();
      pawl.type = 'triangle';
      const pf = (pack === 'typewriter' ? 920 : pack === 'blue' ? 1480 : 1180) + (step % 12) * 58;
      pawl.frequency.setValueAtTime(pf, t);
      pawl.frequency.exponentialRampToValueAtTime(pf * 0.46, t + 0.02);
      pg.gain.setValueAtTime(0.0001, t);
      pg.gain.linearRampToValueAtTime(0.44 * b, t + 0.0006);
      pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
      pawl.connect(pg); pg.connect(outNode(pan));
      bindAutoDisconnect(pawl, [pawl, pg]);
      pawl.start(t); pawl.stop(t + 0.028);

      const body = c.createOscillator(), bg = c.createGain();
      body.type = 'sine';
      body.frequency.setValueAtTime(360 + (step % 6) * 28, t);
      body.frequency.exponentialRampToValueAtTime(140, t + 0.022);
      bg.gain.setValueAtTime(0.0001, t);
      bg.gain.linearRampToValueAtTime(0.32 * b, t + 0.0008);
      bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.026);
      body.connect(bg); bg.connect(outNode(pan));
      bindAutoDisconnect(body, [body, bg]);
      body.start(t); body.stop(t + 0.03);
    }
    vibe(7);
  }

  // 11. 液压机 + 4 种差异化材质专属压缩声（软木 / 干花泥 / 蜂蜡 / 动力沙）
  let lastPressSnd = 0;
  function pressCreak(baseType = 'wood', progress = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    const minGap = baseType === 'foam' ? 42 : baseType === 'sand' ? 52 : 66;
    if (now - lastPressSnd < minGap) return;
    lastPressSnd = now;
    const t = c.currentTime;

    // 轻柔液压泵低频仅在硬材质（木头/蜂蜡）中明显，避免盖住花泥干脆酥响
    if (baseType === 'wood' || baseType === 'wax') {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sawtooth';
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 155 + progress * 85;
      osc.frequency.setValueAtTime(52 + progress * 16, t);
      const amp = baseType === 'wood' ? 0.085 : 0.045;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
      osc.connect(lp); lp.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.095);
    }

    if (baseType === 'wood') {
      // 软木：厚重木纤维挤压吱呀 + 偶尔清脆木丝绷断
      noiseBurst(pinkBuf, { dur: 0.07, type: 'bandpass', freq: 440 + Math.random() * 380, freqEnd: 240, q: 4.0, gain: 0.30, attack: 0.005, pan });
      if (Math.random() < 0.65) {
        noiseBurst(whiteBuf, { delay: 0.008, dur: 0.018, type: 'bandpass', freq: 2300 + Math.random() * 1400, q: 3.6, gain: 0.24, attack: 0.0008, pan: pan + (Math.random() - 0.5) * 0.22 });
      }
      vibe(7);
    } else if (baseType === 'foam') {
      // 干花泥（核心 ASMR 酥脆粉压感）：极密集干脆微孔坍塌咔哧咔哧 + 细腻粉末沙沙声
      const bursts = 4 + Math.floor(Math.random() * 3);
      for (let i = 0; i < bursts; i++) {
        noiseBurst(whiteBuf, {
          delay: i * 0.009 + Math.random() * 0.004,
          dur: 0.016 + Math.random() * 0.012,
          type: 'bandpass',
          freq: 3800 + Math.random() * 4400,
          freqEnd: 2400 + Math.random() * 1600,
          q: 2.2 + Math.random() * 2.0,
          gain: 0.22 + Math.random() * 0.14,
          attack: 0.0006,
          pan: pan + (Math.random() - 0.5) * 0.42,
        });
      }
      // 底层干爽酥松沙沙气感
      noiseBurst(whiteBuf, { dur: 0.065, type: 'highpass', freq: 2800, q: 0.9, gain: 0.19, attack: 0.002, pan });
      vibe(4);
    } else if (baseType === 'wax') {
      // 蜂蜡：丝滑绵密、温润带一点点蜡质摩擦柔音（无干燥颗粒杂音）
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      const f = 260 + progress * 150 + Math.random() * 30;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.18, t + 0.07);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.085);
      noiseBurst(pinkBuf, { dur: 0.085, type: 'lowpass', freq: 540 + progress * 220, q: 2.6, gain: 0.25, attack: 0.016, pan });
      vibe(3);
    } else if (baseType === 'can') {
      // 铝制易拉罐褶皱压扁：高金属感铝箔咔啪褶皱 + 气泡嘶嘶微响！
      for (let i = 0; i < 3; i++) {
        noiseBurst(whiteBuf, {
          delay: i * 0.015, dur: 0.022, type: 'bandpass',
          freq: 2600 + Math.random() * 3400, freqEnd: 1400, q: 4.2,
          gain: 0.34, attack: 0.0005, pan: pan + (Math.random() - 0.5) * 0.3,
        });
      }
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640 + Math.random() * 420, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.032);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.18, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.042);
      vibe(9);
    } else if (baseType === 'chalk') {
      // 彩虹粉笔束干脆折断 + 细粉簌簌声
      noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 3800 + Math.random() * 2400, q: 3.0, gain: 0.38, attack: 0.0004, pan });
      noiseBurst(pinkBuf, { delay: 0.012, dur: 0.055, type: 'highpass', freq: 2400, q: 1.4, gain: 0.20, attack: 0.003, pan });
      vibe(8);
    } else if (baseType === 'crystal') {
      // 高压水晶球应力嘎吱微裂张力音
      noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 5200 + progress * 2400, q: 6.5, gain: 0.28 + progress * 0.16, attack: 0.0004, pan });
      vibe(6);
    } else if (baseType === 'lipstick') {
      // 丝绒口红群奶油般丝滑压扁滋润声
      noiseBurst(pinkBuf, { dur: 0.075, type: 'lowpass', freq: 680 + progress * 220, freqEnd: 280, q: 2.2, gain: 0.24, attack: 0.008, pan });
      vibe(4);
    } else {
      // 动力沙：蓬松颗粒绵密塌陷沙沙声（中频沙粒流动感）
      for (let i = 0; i < 3; i++) {
        noiseBurst(pinkBuf, {
          delay: i * 0.014, dur: 0.032, type: 'bandpass',
          freq: 1400 + Math.random() * 1600, freqEnd: 900, q: 1.5,
          gain: 0.26, attack: 0.003, pan: pan + (Math.random() - 0.5) * 0.35,
        });
      }
      noiseBurst(whiteBuf, { dur: 0.06, type: 'bandpass', freq: 3200, q: 1.1, gain: 0.14, attack: 0.004, pan });
      vibe(5);
    }
  }

  function flushLock(baseType = 'wood', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    if (baseType === 'foam') {
      // 花泥压到底：清脆蓬松的"噗哧酥停"
      for (let i = 0; i < 6; i++) {
        noiseBurst(whiteBuf, { delay: i * 0.01, dur: 0.025, type: 'bandpass', freq: 4200 + i * 500, q: 2.0, gain: 0.24, attack: 0.001, pan: (Math.random() - 0.5) * 0.35 });
      }
      noiseBurst(pinkBuf, { dur: 0.09, type: 'bandpass', freq: 850, freqEnd: 380, q: 1.2, gain: 0.28, attack: 0.003, pan });
      vibe(12);
    } else if (baseType === 'wax') {
      // 蜂蜡压到底：温润密封的"啵呜"
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(210, t);
      osc.frequency.exponentialRampToValueAtTime(92, t + 0.11);
      g.gain.setValueAtTime(0.32, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.14);
      vibe(10);
    } else if (baseType === 'sand') {
      // 动力沙压到底：沉稳沙堆压实噗通
      noiseBurst(pinkBuf, { dur: 0.12, type: 'lowpass', freq: 620, q: 1.2, gain: 0.36, attack: 0.004, pan });
      noiseBurst(whiteBuf, { delay: 0.02, dur: 0.08, type: 'bandpass', freq: 2400, q: 1.2, gain: 0.16, attack: 0.004, pan });
      vibe(14);
    } else {
      // 软木压到底：厚重木块严丝合缝落位声
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, t);
      osc.frequency.exponentialRampToValueAtTime(46, t + 0.12);
      g.gain.setValueAtTime(0.45, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.16);
      noiseBurst(pinkBuf, { dur: 0.045, type: 'bandpass', freq: 920, q: 2, gain: 0.28, attack: 0.001, pan });
      vibe(18);
    }
  }

  // 11b. 史莱姆专属 ASMR 拟音（黄油膏 / 草莓厚乳 / 抹茶奶盖 / 脆雪花膏 / 水光透泰）
  function slimePoke(type = 'butter', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    if (type === 'crunch') {
      // 脆脆雪花膏泥：清脆密集泡沫珠咔嚓挤压声 + 厚实软泥底音
      for (let i = 0; i < 6; i++) {
        noiseBurst(whiteBuf, {
          delay: i * 0.011, dur: 0.016, type: 'bandpass',
          freq: 3600 + Math.random() * 3800, q: 2.8, gain: 0.32, attack: 0.0006,
          pan: pan + (Math.random() - 0.5) * 0.35,
        });
      }
      squish(0.48, pan);
      vibe(9);
    } else if (type === 'butter') {
      // 黄油奶霜膏：哑光厚实软糯“噗闷”按压 + 细腻刮黄油低频擦声（无水感）
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(168 + Math.random() * 35, t);
      osc.frequency.exponentialRampToValueAtTime(68, t + 0.095);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.36, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.12);
      noiseBurst(pinkBuf, { dur: 0.10, type: 'lowpass', freq: 520, freqEnd: 240, q: 1.8, gain: 0.30, attack: 0.014, pan });
      vibe(6);
    } else if (type === 'strawberry') {
      // 草莓厚乳泥：绵密奶油起泡胶“啵噗”厚润戳洞 + 轻柔奶泡爆裂
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(255 + Math.random() * 65, t);
      osc.frequency.exponentialRampToValueAtTime(102, t + 0.082);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.34, t + 0.007);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.092);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.098);
      noiseBurst(pinkBuf, { dur: 0.085, type: 'bandpass', freq: 860, freqEnd: 380, q: 2.4, gain: 0.28, attack: 0.008, pan });
      if (Math.random() < 0.45) scheduleSfx(() => bubblePop(0.86 + Math.random() * 0.25, pan), 28);
      vibe(7);
    } else if (type === 'matcha') {
      // 抹茶厚奶盖：温润芝士黏土膏“咕叽”闷压 + 丝绒低频摩擦
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(200 + Math.random() * 45, t);
      osc.frequency.exponentialRampToValueAtTime(84, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.32, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.10);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.105);
      noiseBurst(pinkBuf, { dur: 0.095, type: 'bandpass', freq: 620, freqEnd: 290, q: 2.2, gain: 0.26, attack: 0.012, pan });
      vibe(7);
    } else {
      // 水光透泰：清亮湿润戳泥 + 高概率清脆气泡啪响
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360 + Math.random() * 140, t);
      osc.frequency.exponentialRampToValueAtTime(720 + Math.random() * 200, t + 0.036);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.30, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.052);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.058);
      noiseBurst(whiteBuf, { delay: 0.01, dur: 0.04, type: 'bandpass', freq: 1950, freqEnd: 920, q: 2.2, gain: 0.20, attack: 0.003, pan });
      if (Math.random() < 0.72) scheduleSfx(() => bubblePop(1.25 + Math.random() * 0.35, pan), 24);
      vibe(8);
    }
  }

  let lastSlimeDrag = 0;
  function slimeStretch(type = 'butter', speed = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastSlimeDrag < (type === 'crunch' ? 62 : 90)) return;
    lastSlimeDrag = now;
    const amp = Math.min(1.15, 0.38 + speed * 0.05);
    if (type === 'crunch') {
      for (let i = 0; i < 3; i++) {
        noiseBurst(whiteBuf, { delay: i * 0.012, dur: 0.014, type: 'bandpass', freq: 4200 + Math.random() * 3400, q: 3.0, gain: 0.24 * amp, attack: 0.0006, pan: pan + (Math.random() - 0.5) * 0.3 });
      }
    } else if (type === 'butter') {
      // 刮抹软黄油的细腻哑光丝滑擦声
      noiseBurst(pinkBuf, { dur: 0.11, type: 'lowpass', freq: 460 + Math.random() * 180, freqEnd: 260, q: 1.6, gain: 0.26 * amp, attack: 0.016, pan });
    } else if (type === 'strawberry') {
      noiseBurst(pinkBuf, { dur: 0.09, type: 'bandpass', freq: 620 + Math.random() * 260, freqEnd: 380, q: 2.5, gain: 0.24 * amp, attack: 0.012, pan });
      if (Math.random() < 0.22) bubblePop(0.88 + Math.random() * 0.25, pan);
    } else if (type === 'matcha') {
      noiseBurst(pinkBuf, { dur: 0.10, type: 'bandpass', freq: 500 + Math.random() * 210, freqEnd: 280, q: 2.2, gain: 0.24 * amp, attack: 0.014, pan });
    } else {
      noiseBurst(pinkBuf, { dur: 0.075, type: 'bandpass', freq: 980 + Math.random() * 480, freqEnd: 1580, q: 3.2, gain: 0.20 * amp, attack: 0.008, pan });
      if (Math.random() < 0.40) bubblePop(1.35 + Math.random() * 0.35, pan);
    }
  }

  function slimeFold(type = 'butter', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    slimePoke(type, pan);
    const pops = type === 'crunch' ? 7 : (type === 'butter' ? 4 : 5);
    for (let i = 0; i < pops; i++) {
      scheduleSfx(() => {
        if (type === 'crunch') crackle(0.9, (Math.random() - 0.5) * 0.5);
        else if (type === 'butter' || type === 'matcha') bubblePop(0.68 + Math.random() * 0.28, (Math.random() - 0.5) * 0.5);
        else if (type === 'strawberry') bubblePop(0.85 + Math.random() * 0.35, (Math.random() - 0.5) * 0.5);
        else bubblePop(1.05 + Math.random() * 0.55, (Math.random() - 0.5) * 0.5);
      }, 45 + i * 54);
    }
  }

  // 12. 透明捏捏塑料袋沙沙声 / 香皂脆切声 / 泡泡纸啪声 / 电子木鱼咚声
  let lastBag = 0;
  function bagCrinkle(intensity = 0.7, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastBag < 95) return;
    lastBag = now;
    noiseBurst(whiteBuf, { dur: 0.045 + Math.random() * 0.03, type: 'highpass', freq: 4200 + Math.random() * 2400, q: 1.5, gain: 0.14 * intensity, attack: 0.002, pan });
  }

  function soapSlice(pan = 0, style = 'curl') {
    const c = ensure(); if (!c || muted) return;
    const j = 0.92 + Math.random() * 0.16;
    if (style === 'grid') {
      // 格纹脆铲：密集干脆的蜡质小方块/小卷 "咔咔嚓嚓" 连续弹落声！
      for (let i = 0; i < 6; i++) {
        noiseBurst(whiteBuf, {
          delay: i * 0.022, dur: 0.028, type: 'bandpass',
          freq: (2900 + i * 380 + Math.random() * 450) * j, freqEnd: 1700,
          q: 2.3, gain: 0.28, attack: 0.0008, pan: pan + (Math.random() - 0.5) * 0.3,
        });
      }
      noiseBurst(pinkBuf, { dur: 0.14, type: 'bandpass', freq: 1550 * j, freqEnd: 820, q: 1.6, gain: 0.28, attack: 0.004, pan });
      vibe(10);
    } else {
      // 刨长肥皂卷：温润干爽蜡质滑切 "哧——沙沙沙——" + 末端卷片轻脆弹离！
      noiseBurst(pinkBuf, { dur: 0.19, type: 'bandpass', freq: 1380 * j, freqEnd: 920 * j, q: 1.5, gain: 0.34, attack: 0.008, pan });
      for (let i = 0; i < 4; i++) {
        noiseBurst(whiteBuf, {
          delay: i * 0.036, dur: 0.052, type: 'bandpass',
          freq: (2500 + i * 280 + Math.random() * 320) * j, freqEnd: 1900,
          q: 1.8, gain: 0.22, attack: 0.004, pan: pan + (i - 1.5) * 0.08,
        });
      }
      // 卷片末端脆断轻响
      noiseBurst(whiteBuf, { delay: 0.165, dur: 0.022, type: 'bandpass', freq: 3900 * j, freqEnd: 2400, q: 2.4, gain: 0.22, attack: 0.0008, pan: pan + 0.1 });
      vibe(8);
    }
  }

  function bubblePop(pitch = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 干脆利落的泡泡纸 "啪！"
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    const f = (420 + Math.random() * 220) * pitch;
    osc.frequency.setValueAtTime(f * 1.9, t);
    osc.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.025);
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.035);
    noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 3800 + Math.random() * 1800, q: 2.2, gain: 0.42, attack: 0.0005, pan });
    vibe(8);
  }

  function woodenFish(pitchMul = 1, pan = 0, mat = 'sandalwood') {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.985 + Math.random() * 0.03;

    if (mat === 'celadon') {
      // 冰裂青瓷：清脆温润瓷器空腔敲击 + 玻璃釉面高频泛音
      const base = 810 * pitchMul * j;
      [[1, 0.56, 0.28], [2.62, 0.24, 0.13], [4.15, 0.10, 0.06]].forEach(([r, amp, dec]) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * r * 1.02, t);
        osc.frequency.exponentialRampToValueAtTime(base * r, t + 0.015);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.0012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + dec + 0.02);
      });
      noiseBurst(whiteBuf, { dur: 0.012, type: 'bandpass', freq: 4400 * j, q: 2.6, gain: 0.42, attack: 0.0004, pan });
    } else if (mat === 'jade') {
      // 冰种翡翠：清冽玉磐余韵，通透空灵
      const base = 1020 * pitchMul * j;
      [[1, 0.54, 0.42], [2.41, 0.22, 0.22], [3.86, 0.11, 0.10]].forEach(([r, amp, dec]) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * r, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.0015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + dec + 0.03);
      });
      noiseBurst(whiteBuf, { dur: 0.010, type: 'bandpass', freq: 5600 * j, q: 3.0, gain: 0.36, attack: 0.0003, pan });
    } else if (mat === 'bronze') {
      // 古法鎏金铜：沉厚颂钵铜磬共鸣，温暖长尾泛音
      const base = 345 * pitchMul * j;
      [[1, 0.62, 0.72], [2.76, 0.26, 0.45], [5.08, 0.12, 0.24]].forEach(([r, amp, dec]) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = r === 1 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(base * r * 1.008, t);
        osc.frequency.exponentialRampToValueAtTime(base * r, t + 0.03);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.0025);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + dec + 0.04);
      });
      noiseBurst(pinkBuf, { dur: 0.024, type: 'bandpass', freq: 1450 * j, q: 1.8, gain: 0.56, attack: 0.0008, pan });
    } else if (mat === 'crystal') {
      // 剔透水晶：清澈高透石英水晶杯灵动泛音
      const base = 1240 * pitchMul * j;
      [[1, 0.46, 0.58], [2.01, 0.20, 0.36], [3.02, 0.09, 0.18]].forEach(([r, amp, dec]) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * r, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + dec + 0.03);
      });
      noiseBurst(whiteBuf, { dur: 0.009, type: 'highpass', freq: 5800, q: 1.8, gain: 0.32, attack: 0.0003, pan });
    } else if (mat === 'obsidian') {
      // 黑曜粗陶：极低沉厚实禅石闷敲，助眠静心
      const base = 318 * pitchMul * j;
      [[1, 0.72, 0.24], [1.96, 0.26, 0.10]].forEach(([r, amp, dec]) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * r * 1.08, t);
        osc.frequency.exponentialRampToValueAtTime(base * r, t + 0.022);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.0018);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + dec + 0.02);
      });
      noiseBurst(pinkBuf, { dur: 0.028, type: 'lowpass', freq: 980 * j, q: 1.3, gain: 0.85, attack: 0.0008, pan });
    } else {
      // 老山檀木：真实空腔红木木鱼共振（主频 + 2.18 倍木腔泛音 + 裹绒木槌瞬态）
      const base = 515 * pitchMul * j;
      [[1, 0.68, 0.27], [2.18, 0.28, 0.11], [3.35, 0.10, 0.05]].forEach(([r, amp, dec]) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * r * 1.05, t);
        osc.frequency.exponentialRampToValueAtTime(base * r, t + 0.02);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.0016);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        osc.connect(g); g.connect(outNode(pan));
        osc.start(t); osc.stop(t + dec + 0.02);
      });
      noiseBurst(pinkBuf, { dur: 0.022, type: 'bandpass', freq: 1750 * pitchMul, q: 2.2, gain: 0.72, attack: 0.0005, pan });
    }
    vibe(12);
  }

  // 12b. 4 种拟真捏捏材质专属音效：饼干掰断 / 面包松软吸气 / 年糕粘糯拉丝 / 袋内果浆爆流
  function cookieSnap(intensity = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 干脆利落的酥脆饼干“咔嚓！”掰断声 + 密集饼干碎屑掉渣
    noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 3400, freqEnd: 1600, q: 1.6, gain: 0.58 * intensity, attack: 0.0005, pan });
    noiseBurst(pinkBuf, { dur: 0.045, type: 'bandpass', freq: 1150, freqEnd: 460, q: 1.8, gain: 0.45 * intensity, attack: 0.0008, pan });
    const crumbs = 5 + Math.floor(Math.random() * 4);
    for (let i = 0; i < crumbs; i++) {
      noiseBurst(whiteBuf, {
        delay: 0.015 + i * 0.016 + Math.random() * 0.01,
        dur: 0.014, type: 'bandpass',
        freq: 3800 + Math.random() * 4200, q: 2.5,
        gain: (0.20 + Math.random() * 0.14) * intensity,
        attack: 0.0005, pan: pan + (Math.random() - 0.5) * 0.45,
      });
    }
    vibe(16);
  }

  let lastBreadSnd = 0;
  function breadSqueeze(intensity = 0.8, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastBreadSnd < 110) return;
    lastBreadSnd = now;
    // 松软慢回弹面包：细腻多孔气体“噗嘶——”柔和挤出声
    noiseBurst(pinkBuf, {
      dur: 0.16, type: 'bandpass',
      freq: 780 + Math.random() * 260, freqEnd: 360,
      q: 1.4, gain: 0.24 * intensity, attack: 0.025, pan,
    });
    noiseBurst(whiteBuf, {
      delay: 0.02, dur: 0.12, type: 'bandpass',
      freq: 2200, freqEnd: 1300,
      q: 1.2, gain: 0.09 * intensity, attack: 0.02, pan,
    });
    vibe(4);
  }

  let lastMochiSnd = 0;
  function mochiStretch(speed = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastMochiSnd < 95) return;
    lastMochiSnd = now;
    const t = c.currentTime;
    // 糯叽叽年糕拉丝：温润低沉粘糯弹性拉扯音
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    const f = 145 + Math.min(180, speed * 14);
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(f * 1.35, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.12);
    noiseBurst(pinkBuf, { dur: 0.095, type: 'bandpass', freq: 520 + speed * 35, freqEnd: 820, q: 3.0, gain: 0.16, attack: 0.015, pan });
  }

  let lastJamSlosh = 0;
  function jamSlosh(intensity = 0.8, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastJamSlosh < 92) return;
    lastJamSlosh = now;
    // 纯物理浓稠油脂/果泥揉搓声（去除卡通泡泡音，更像真实麦克风录制的湿润厚浆挤压声）
    noiseBurst(pinkBuf, { dur: 0.095, type: 'bandpass', freq: 760 + Math.random() * 380, freqEnd: 320, q: 2.6, gain: 0.22 * intensity, attack: 0.010, pan });
    noiseBurst(whiteBuf, { delay: 0.018, dur: 0.032, type: 'bandpass', freq: 2400 + Math.random() * 1400, freqEnd: 1200, q: 2.0, gain: 0.08 * intensity, attack: 0.004, pan });
  }

  // 12c. 纯物理拟真脆皮捏捏音效引擎（零卡通果冻音！薄蜡干脆剥裂 / 冰晶酥脆 / 起沙红油 / 绵密芋泥 / 柑橘果粒）
  function squishySound(modelId, phase = 'burst', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.88 + Math.random() * 0.24;

    if (modelId === 'sq_duckegg') {
      // 流油咸鸭蛋：薄脆蛋壳蜡皮干裂 + 浓厚起沙蛋黄细颗粒摩擦 + 醇厚红油漫流
      if (phase === 'crack') {
        waxShellCrack(pan, 'thin');
        for (let i = 0; i < 3; i++) {
          noiseBurst(whiteBuf, {
            delay: 0.022 + i * 0.015, dur: 0.012, type: 'bandpass',
            freq: (3500 + Math.random() * 2200) * j, freqEnd: 1700, q: 2.8,
            gain: 0.30 - i * 0.05, attack: 0.0005, pan: pan + (Math.random() - 0.5) * 0.3,
          });
        }
      } else {
        waxShellCrack(pan, 'thin');
        for (let i = 0; i < 7; i++) {
          noiseBurst(whiteBuf, {
            delay: 0.014 + i * 0.014, dur: 0.017, type: 'bandpass',
            freq: (2500 + Math.random() * 2300) * j, freqEnd: 1500, q: 1.9,
            gain: 0.19 + Math.random() * 0.06, attack: 0.001,
            pan: pan + (Math.random() - 0.5) * 0.35,
          });
        }
        noiseBurst(pinkBuf, { delay: 0.012, dur: 0.16, type: 'lowpass', freq: 520 * j, freqEnd: 220, q: 2.4, gain: 0.44, attack: 0.014, pan });
      }
      vibe(12);
    } else if (modelId === 'sq_yolk') {
      // 流心蛋黄酥：千层酥皮松脆 "咔哧酥裂" + 芝麻脆粒 + 滚烫金沙流心
      if (phase === 'crack') {
        for (let i = 0; i < 6; i++) {
          noiseBurst(whiteBuf, {
            delay: i * 0.014, dur: 0.018, type: 'bandpass',
            freq: (1450 + Math.random() * 1650) * j, freqEnd: 780, q: 1.5,
            gain: 0.38 - i * 0.04, attack: 0.0008, pan: pan + (Math.random() - 0.5) * 0.35,
          });
        }
        noiseBurst(pinkBuf, { dur: 0.045, type: 'bandpass', freq: 920 * j, freqEnd: 420, q: 1.4, gain: 0.46, attack: 0.001, pan });
      } else {
        for (let i = 0; i < 5; i++) {
          noiseBurst(whiteBuf, { delay: i * 0.016, dur: 0.016, type: 'bandpass', freq: (1900 + Math.random() * 1400) * j, q: 1.8, gain: 0.28, attack: 0.001, pan });
        }
        noiseBurst(pinkBuf, { delay: 0.018, dur: 0.15, type: 'lowpass', freq: 640 * j, freqEnd: 280, q: 2.0, gain: 0.40, attack: 0.012, pan });
      }
      vibe(11);
    } else if (modelId === 'sq_friedegg') {
      // 爆浆焦边荷包蛋：油煎焦边 "啪嚓" 脆折 + 嫩滑蛋白弹压 + 稀滑蛋液流心
      if (phase === 'crack') {
        for (let i = 0; i < 4; i++) {
          noiseBurst(whiteBuf, { delay: i * 0.011, dur: 0.010, type: 'highpass', freq: (4600 + i * 600) * j, q: 1.8, gain: 0.34, attack: 0.0004, pan });
        }
      } else {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(210 * j, t); osc.frequency.exponentialRampToValueAtTime(340 * j, t + 0.045);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.18, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.06);
        noiseBurst(pinkBuf, { delay: 0.01, dur: 0.14, type: 'bandpass', freq: 1120 * j, freqEnd: 460, q: 2.0, gain: 0.36, attack: 0.008, pan });
      }
      vibe(9);
    } else if (modelId === 'sq_orange') {
      // 砂糖橘：微泡糖蜡脆壳 + 10 颗清脆酸甜柑橘囊泡 "呲呲噗噗" 爆汁！
      if (phase === 'crack') {
        waxShellCrack(pan, 'sugar');
      } else {
        for (let i = 0; i < 10; i++) {
          noiseBurst(whiteBuf, {
            delay: i * 0.011 + Math.random() * 0.006, dur: 0.013, type: 'bandpass',
            freq: (4600 + Math.random() * 3800) * j, q: 2.2,
            gain: 0.28 + Math.random() * 0.10, attack: 0.0005,
            pan: pan + (Math.random() - 0.5) * 0.5,
          });
        }
        noiseBurst(pinkBuf, { dur: 0.11, type: 'highpass', freq: 2400, q: 1.0, gain: 0.26, attack: 0.004, pan });
      }
      vibe(9);
    } else if (modelId === 'sq_corn') {
      // 糯玉米：一粒粒饱满玉米壳连续短促 "咔哒-啵-咔哒" 爆破 + 绵密玉米奶浆
      if (phase === 'crack') {
        for (let i = 0; i < 3; i++) {
          const ko = c.createOscillator(), kg = c.createGain();
          ko.type = 'sine'; ko.frequency.setValueAtTime((480 + i * 95) * j, t + i * 0.025); ko.frequency.exponentialRampToValueAtTime((860 + i * 110) * j, t + i * 0.025 + 0.018);
          kg.gain.setValueAtTime(0.0001, t + i * 0.025); kg.gain.linearRampToValueAtTime(0.24, t + i * 0.026); kg.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.025 + 0.025);
          ko.connect(kg); kg.connect(outNode(pan)); ko.start(t + i * 0.025); ko.stop(t + i * 0.025 + 0.03);
          noiseBurst(whiteBuf, { delay: i * 0.025, dur: 0.012, type: 'bandpass', freq: (2800 + i * 420) * j, q: 2.8, gain: 0.34, attack: 0.0004, pan });
        }
      } else {
        for (let i = 0; i < 5; i++) {
          noiseBurst(whiteBuf, {
            delay: i * 0.020, dur: 0.014, type: 'bandpass',
            freq: (2400 + i * 440) * j, freqEnd: 1100, q: 3.0,
            gain: 0.32, attack: 0.0005, pan: pan + (Math.random() - 0.5) * 0.3,
          });
        }
        noiseBurst(pinkBuf, { delay: 0.025, dur: 0.13, type: 'lowpass', freq: 680 * j, freqEnd: 290, q: 2.2, gain: 0.36, attack: 0.012, pan });
      }
      vibe(10);
    } else if (modelId === 'sq_macaron') {
      // 冰晶马卡龙脆片：空腔杏仁蛋白酥壳干脆 "咔嚓嚓" + 厚实绵密奶油泥
      if (phase === 'crack') {
        noiseBurst(pinkBuf, { dur: 0.026, type: 'bandpass', freq: 1120 * j, freqEnd: 520, q: 1.7, gain: 0.52, attack: 0.0005, pan });
        let d = 0.006;
        for (let i = 0; i < 5; i++) {
          noiseBurst(whiteBuf, {
            delay: d, dur: 0.014 + Math.random() * 0.010, type: 'bandpass',
            freq: (1600 + Math.random() * 1400) * j, freqEnd: 880, q: 1.8,
            gain: 0.34 - i * 0.04, attack: 0.0005, pan: pan + (Math.random() - 0.5) * 0.3,
          });
          d += 0.011 + Math.random() * 0.011;
        }
      } else {
        for (let i = 0; i < 3; i++) {
          noiseBurst(whiteBuf, { delay: i * 0.014, dur: 0.016, type: 'bandpass', freq: (1450 + Math.random() * 1100) * j, freqEnd: 740, q: 1.8, gain: 0.28, attack: 0.0008, pan: pan + (Math.random() - 0.5) * 0.25 });
        }
        noiseBurst(pinkBuf, { delay: 0.016, dur: 0.11, type: 'lowpass', freq: 480 * j, freqEnd: 210, q: 2.0, gain: 0.34, attack: 0.012, pan });
      }
      vibe(10);
    } else if (modelId === 'sq_icegem') {
      // 冰晶琥珀糖：极高透冰晶玻璃糖壳脆裂 + 晶冻微震
      iceCrystalCrack(pan);
      if (phase === 'burst') {
        glassClink(1.65 * j, pan);
        noiseBurst(whiteBuf, { delay: 0.025, dur: 0.05, type: 'highpass', freq: 4800 * j, q: 1.4, gain: 0.30, attack: 0.002, pan });
      }
      vibe(11);
    } else if (modelId === 'sq_flower') {
      // 冰晶山茶花：轻盈霜糖花瓣细碎酥裂 + 丝滑花蜜微涌
      for (let i = 0; i < 6; i++) {
        noiseBurst(whiteBuf, {
          delay: i * 0.010, dur: 0.011, type: 'bandpass',
          freq: (3800 + Math.random() * 3400) * j, q: 2.2, gain: 0.26 - i * 0.025, attack: 0.0004, pan: pan + (Math.random() - 0.5) * 0.4,
        });
      }
      if (phase === 'burst') {
        noiseBurst(pinkBuf, { delay: 0.02, dur: 0.14, type: 'bandpass', freq: 1320 * j, freqEnd: 540, q: 2.0, gain: 0.32, attack: 0.008, pan });
      }
      vibe(9);
    } else if (modelId === 'sq_hawthorn') {
      // 冰糖雪球：硬质粗冰糖 "嘎嘣!" 重脆 + 酸甜红果酱
      noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 3400 * j, freqEnd: 1500, q: 1.9, gain: 0.62, attack: 0.0003, pan });
      iceCrystalCrack(pan);
      if (phase === 'burst') {
        noiseBurst(pinkBuf, { delay: 0.02, dur: 0.12, type: 'bandpass', freq: 1180 * j, freqEnd: 460, q: 2.0, gain: 0.34, attack: 0.006, pan });
      }
      vibe(12);
    } else if (modelId === 'sq_boba') {
      // 黑糖珍珠奶茶：厚蜡壳咔嚓 + Q 弹珍珠咕噜揉爆 + 润泽黑糖奶浆
      if (phase === 'crack') waxShellCrack(pan, 'thick');
      else {
        bobaPop(pan);
        noiseBurst(pinkBuf, { delay: 0.022, dur: 0.12, type: 'bandpass', freq: 780 * j, freqEnd: 340, q: 1.8, gain: 0.36, attack: 0.008, pan });
      }
      vibe(10);
    } else if (modelId === 'sq_taro') {
      // 芋泥奶酪球：干爽哑光薄蜡起皮 + 绵密厚重无水芋泥揉压
      if (phase === 'crack') waxShellCrack(pan, 'thin');
      else taroPasteSquish(pan);
      vibe(8);
    } else if (modelId === 'sq_grape') {
      // 爆汁青提：紧绷脆皮 "啪!" 破皮 + 清脆多汁水溅
      if (phase === 'crack') {
        noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 5200 * j, freqEnd: 2400, q: 2.5, gain: 0.48, attack: 0.0003, pan });
      } else {
        pop(1.35 * j, pan, true);
        noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 4900 * j, freqEnd: 1800, q: 2.6, gain: 0.42, attack: 0.0005, pan });
        noiseBurst(pinkBuf, { delay: 0.014, dur: 0.12, type: 'bandpass', freq: 1800 * j, freqEnd: 520, q: 2.0, gain: 0.36, attack: 0.006, pan });
      }
      vibe(11);
    } else if (modelId === 'sq_blueberry') {
      // 爆浆蓝莓：丰盈浆果集群 "噗叽-噗叽" 浓郁紫酱挤爆
      if (phase === 'crack') {
        waxShellCrack(pan, 'sugar');
      } else {
        pop(0.86 * j, pan - 0.15, true);
        scheduleSfx(() => pop(1.05 * j, pan + 0.15, true), 38);
        noiseBurst(pinkBuf, { delay: 0.015, dur: 0.14, type: 'bandpass', freq: 880 * j, freqEnd: 340, q: 2.1, gain: 0.42, attack: 0.006, pan });
      }
      vibe(11);
    } else {
      if (phase === 'crack') waxShellCrack(pan, 'thin');
      else noiseBurst(pinkBuf, { dur: 0.10, type: 'bandpass', freq: 980 * j, freqEnd: 420, q: 2.2, gain: 0.32, attack: 0.006, pan });
    }
  }

  // 12e-2. 捏捏揉碎混合阶段专属持续揉捏声（彻底告别所有捏捏揉捏都发同一种果酱声！）
  let lastKneadSnd = 0;
  function squishyKnead(modelId, speed = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastKneadSnd < 82) return;
    lastKneadSnd = now;
    const j = 0.90 + Math.random() * 0.20;
    const intensity = Math.min(1.3, 0.65 + speed * 0.035);

    if (modelId === 'sq_duckegg' || modelId === 'sq_yolk') {
      // 咸鸭蛋/蛋黄酥：沙沙起沙颗粒磨搓 + 浓厚红油揉混低频
      noiseBurst(whiteBuf, { dur: 0.048, type: 'bandpass', freq: 2700 * j, freqEnd: 1750, q: 1.6, gain: 0.22 * intensity, attack: 0.006, pan });
      noiseBurst(pinkBuf, { dur: 0.095, type: 'lowpass', freq: 520 * j, freqEnd: 240, q: 2.2, gain: 0.36 * intensity, attack: 0.01, pan });
    } else if (modelId === 'sq_taro' || modelId === 'sq_macaron' || modelId === 'sq_corn') {
      // 芋泥/马卡龙奶油/玉米泥：厚重绵密无水哑光压泥声（极度解压！）
      noiseBurst(pinkBuf, { dur: 0.10, type: 'lowpass', freq: 440 * j, freqEnd: 190, q: 1.9, gain: 0.40 * intensity, attack: 0.014, pan });
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 1450 * j, q: 2.2, gain: 0.12 * intensity, attack: 0.004, pan });
    } else if (modelId === 'sq_boba') {
      // 黑糖珍珠奶茶：袋内黑糖珍珠互相碰撞咕噜滚揉 + 偶发珍珠轻掐
      noiseBurst(pinkBuf, { dur: 0.085, type: 'bandpass', freq: 720 * j, freqEnd: 340, q: 2.4, gain: 0.34 * intensity, attack: 0.008, pan });
      if (Math.random() < 0.42) bobaPop(pan);
    } else if (modelId === 'sq_icegem' || modelId === 'sq_flower' || modelId === 'sq_hawthorn') {
      // 冰晶糖/山茶花/冰糖雪球：碎糖晶渣沙沙互碰 + 清透晶冻揉拉
      for (let i = 0; i < 3; i++) {
        noiseBurst(whiteBuf, { delay: i * 0.016, dur: 0.014, type: 'highpass', freq: (4400 + Math.random() * 2600) * j, q: 1.6, gain: 0.20 * intensity, attack: 0.001, pan: pan + (Math.random() - 0.5) * 0.3 });
      }
      noiseBurst(pinkBuf, { dur: 0.07, type: 'bandpass', freq: 1150 * j, freqEnd: 520, q: 2.2, gain: 0.24 * intensity, attack: 0.006, pan });
    } else if (modelId === 'sq_orange' || modelId === 'sq_grape' || modelId === 'sq_blueberry') {
      // 砂糖橘/青提/蓝莓：清亮多汁果肉挤榨 + 细微果粒气泡呲响
      noiseBurst(pinkBuf, { dur: 0.09, type: 'bandpass', freq: (modelId === 'sq_orange' ? 1900 : 1280) * j, freqEnd: 480, q: 1.9, gain: 0.34 * intensity, attack: 0.006, pan });
      noiseBurst(whiteBuf, { delay: 0.008, dur: 0.028, type: 'bandpass', freq: (modelId === 'sq_orange' ? 5400 : 3800) * j, q: 2.2, gain: 0.20 * intensity, attack: 0.002, pan });
    } else {
      // 荷包蛋等：滑嫩流心揉压
      noiseBurst(pinkBuf, { dur: 0.09, type: 'bandpass', freq: 920 * j, freqEnd: 380, q: 2.0, gain: 0.30 * intensity, attack: 0.008, pan });
    }
    vibe(4);
  }

  // 12f. 逼真薄蜡脆皮（3种厚度干裂配方）/ 干脆冰晶糖霜 / 绵密芋泥 / 9款水果专属音效！
  function waxShellCrack(pan = 0, style = 'thin') {
    const c = ensure(); if (!c || muted) return;
    const j = 0.88 + Math.random() * 0.24;
    // 纯高频短瞬态干脆蜡片剥裂（绝无正弦果冻回弹音！）
    const nSnaps = style === 'thin' ? 5 : style === 'sugar' ? 4 : 3;
    let accDelay = 0;
    for (let i = 0; i < nSnaps; i++) {
      const fBase = style === 'sugar' ? 4200 : style === 'thick' ? 1950 : 3100;
      const freq = (fBase + Math.random() * 2800) * j;
      noiseBurst(whiteBuf, {
        delay: accDelay,
        dur: (style === 'thin' ? 0.008 : 0.013) + Math.random() * 0.009,
        type: 'bandpass',
        freq, freqEnd: freq * 0.55,
        q: 2.4 + Math.random() * 1.8,
        gain: (0.38 - i * 0.045) * (0.85 + Math.random() * 0.3),
        attack: 0.0004,
        pan: pan + (Math.random() - 0.5) * 0.32,
      });
      accDelay += 0.007 + Math.random() * 0.015;
    }
    // 薄蜡壳受压时的干爽空腔脆折底层（低频短瞬态噪声，无振荡器！）
    noiseBurst(pinkBuf, {
      delay: 0.003, dur: style === 'thick' ? 0.036 : 0.022,
      type: 'bandpass', freq: (style === 'thick' ? 780 : 1250) * j, freqEnd: 460,
      q: 1.8, gain: style === 'thick' ? 0.34 : 0.22, attack: 0.0008, pan,
    });
    vibe(10);
  }

  function iceCrystalCrack(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.90 + Math.random() * 0.22;
    // 真实咬碎/捏碎冰晶琥珀糖的极高脆度干爽细晶连爆（纯噪声颗粒，不加卡通铃铛声！）
    let d = 0;
    for (let i = 0; i < 6; i++) {
      noiseBurst(whiteBuf, {
        delay: d, dur: 0.009 + Math.random() * 0.010, type: 'highpass',
        freq: (4800 + Math.random() * 3800) * j, q: 1.6,
        gain: (0.34 - i * 0.038), attack: 0.0003,
        pan: pan + (Math.random() - 0.5) * 0.42,
      });
      d += 0.006 + Math.random() * 0.012;
    }
    noiseBurst(whiteBuf, { delay: 0.004, dur: 0.022, type: 'bandpass', freq: 3200 * j, freqEnd: 1800, q: 3.0, gain: 0.24, attack: 0.0005, pan });
    vibe(10);
  }

  function bobaPop(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime, j = 0.88 + Math.random() * 0.26;
    // Q 弹珍珠颗粒被掐破的弹润低中频 "啵噗~" + 微微沙沙颗粒感
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340 * j, t);
    osc.frequency.exponentialRampToValueAtTime(860 * j, t + 0.028);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.062);
    noiseBurst(pinkBuf, { delay: 0.01, dur: 0.065, type: 'bandpass', freq: 1450 * j, freqEnd: 560, q: 2.2, gain: 0.24, attack: 0.004, pan });
    vibe(9);
  }

  function taroPasteSquish(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.9 + Math.random() * 0.2;
    // 绵密厚重芋泥奶酪泥（无稀水声，温润低频奶油泥挤压声）
    noiseBurst(pinkBuf, { dur: 0.12, type: 'lowpass', freq: 620 * j, freqEnd: 260, q: 2.8, gain: 0.36, attack: 0.015, pan });
    noiseBurst(whiteBuf, { delay: 0.025, dur: 0.05, type: 'bandpass', freq: 1200 * j, freqEnd: 680, q: 3.0, gain: 0.12, attack: 0.008, pan });
    vibe(6);
  }

  function fruitSliceSound(fruitId, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.18;
    if (fruitId === 'glass_fruit') {
      // 水晶玻璃果：冷冽钻石玻璃脆裂 + 三连棱镜叮铃共振！
      glassSlice(pan);
      scheduleSfx(() => iceCrystalCrack(pan), 55);
    } else if (fruitId === 'watermelon') {
      // 冰镇西瓜：清脆瓜皮咔嚓 + 标志性「沙沙沙」冰沙西瓜瓤纤维裂开颗粒感！
      noiseBurst(whiteBuf, { dur: 0.028, type: 'bandpass', freq: 3800 * j, freqEnd: 1700, q: 2.6, gain: 0.42, attack: 0.0008, pan });
      // 5 连微脉冲模拟西瓜沙瓤 "沙—沙—沙" 脆爽颗粒裂开！
      for (let i = 0; i < 5; i++) {
        noiseBurst(whiteBuf, {
          delay: 0.018 + i * 0.016,
          dur: 0.022 + Math.random() * 0.012,
          type: 'bandpass',
          freq: (2500 + Math.random() * 1900) * j,
          freqEnd: 1350,
          q: 2.4,
          gain: (0.28 - i * 0.032),
          attack: 0.001,
          pan: pan + (Math.random() - 0.5) * 0.25,
        });
      }
      noiseBurst(pinkBuf, { delay: 0.02, dur: 0.11, type: 'bandpass', freq: 1450 * j, freqEnd: 620, q: 1.4, gain: 0.24, attack: 0.006, pan });
    } else if (fruitId === 'grape') {
      // 爆汁巨峰葡萄：紧绷果皮一划即破 "啵噗！" 连爆 + 饱满水润果汁飞溅滴落！
      [0, 0.042, 0.088].forEach((d, idx) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        const f0 = (420 + idx * 140) * j;
        osc.frequency.setValueAtTime(f0, t + d);
        osc.frequency.exponentialRampToValueAtTime(f0 * 2.35, t + d + 0.026);
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.linearRampToValueAtTime(0.30 - idx * 0.06, t + d + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.048);
        osc.connect(g); g.connect(outNode(pan + (idx - 1) * 0.22));
        osc.start(t + d); osc.stop(t + d + 0.055);
      });
      noiseBurst(pinkBuf, { delay: 0.015, dur: 0.11, type: 'bandpass', freq: 1950 * j, freqEnd: 780, q: 1.8, gain: 0.30, attack: 0.004, pan });
      noiseBurst(whiteBuf, { delay: 0.03, dur: 0.08, type: 'highpass', freq: 3400, q: 1.2, gain: 0.18, attack: 0.006, pan });
    } else if (fruitId === 'avocado') {
      // 奶油牛油果：极其顺滑、零水声的柔润奶油切膏感
      lipstickSlice(pan);
      taroPasteSquish(pan);
    } else if (fruitId === 'lemon') {
      // 冰爽柠檬：高频酸爽柑橘汁雾 "呲——" 喷射 + 清脆切皮
      noiseBurst(whiteBuf, { dur: 0.055, type: 'bandpass', freq: 5200 * j, freqEnd: 2800, q: 1.6, gain: 0.34, attack: 0.002, pan });
      noiseBurst(whiteBuf, { delay: 0.03, dur: 0.13, type: 'highpass', freq: 4600, q: 1.0, gain: 0.24, attack: 0.008, pan });
      pop(1.38 * j, pan, true);
    } else if (fruitId === 'peach') {
      // 水蜜桃：软嫩切肉 + 甜腻蜜桃汁粘稠拉丝音
      noiseBurst(pinkBuf, { dur: 0.10, type: 'bandpass', freq: 1450 * j, freqEnd: 540, q: 2.2, gain: 0.30, attack: 0.006, pan });
      mochiStretch(5.8, pan);
    } else if (fruitId === 'kiwi') {
      // 翡翠猕猴桃：微糙毛皮切感 + 粘滑果胶拉丝 + 黑籽微响
      noiseBurst(whiteBuf, { dur: 0.032, type: 'bandpass', freq: 2900 * j, freqEnd: 1500, q: 2.0, gain: 0.24, attack: 0.002, pan });
      noiseBurst(pinkBuf, { delay: 0.015, dur: 0.095, type: 'bandpass', freq: 1750 * j, freqEnd: 680, q: 2.0, gain: 0.28, attack: 0.005, pan });
      mochiStretch(4.8, pan);
    } else if (fruitId === 'dragonfruit') {
      // 红心火龙果：绵润多汁红肉切开 + 密集黑芝麻籽沙沙轻响
      noiseBurst(pinkBuf, { dur: 0.10, type: 'bandpass', freq: 1900 * j, freqEnd: 760, q: 1.8, gain: 0.32, attack: 0.005, pan });
      for (let i = 0; i < 4; i++) {
        noiseBurst(whiteBuf, { delay: 0.018 + i * 0.013, dur: 0.016, type: 'bandpass', freq: 4100 + i * 650, q: 2.8, gain: 0.16, attack: 0.0008, pan: pan + (i - 1.5) * 0.16 });
      }
    } else {
      // 爆汁草莓：清脆咬断果蒂/嫩肉 + 浓甜草莓酱噗滋爆浆
      noiseBurst(whiteBuf, { dur: 0.025, type: 'bandpass', freq: 3300 * j, freqEnd: 1600, q: 2.4, gain: 0.34, attack: 0.001, pan });
      noiseBurst(pinkBuf, { delay: 0.015, dur: 0.085, type: 'bandpass', freq: 2150 * j, freqEnd: 880, q: 1.8, gain: 0.30, attack: 0.004, pan });
      pop(1.22 * j, pan, true);
    }
    vibe(10);
  }

  // 12d. 仿真鲜花专属音效：真实摘花瓣（茎根轻脆折断 + 丝滑花瓣摩挲）/ 白玉研钵重捣（咚！）/ 研磨出汁！
  function flowerPluck(pitch = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = (0.90 + Math.random() * 0.22) * pitch;
    // 1. 鲜嫩花瓣从花托扯离瞬间的微脆植物纤维折断 "咔哒"（纯物理滤波噪，绝无卡通泡泡正弦音！）
    noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 3600 * j, freqEnd: 1900, q: 3.4, gain: 0.34, attack: 0.0005, pan });
    noiseBurst(pinkBuf, { delay: 0.004, dur: 0.022, type: 'bandpass', freq: 1450 * j, freqEnd: 780, q: 2.2, gain: 0.22, attack: 0.0008, pan });
    // 2. 花瓣抽离时轻柔丝滑的花瓣摩擦沙沙声
    noiseBurst(pinkBuf, { delay: 0.012, dur: 0.044, type: 'bandpass', freq: 2450 * j, freqEnd: 1350, q: 1.6, gain: 0.14, attack: 0.004, pan });
    vibe(5);
  }

  function flowerPound(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.16;
    // 1. 白玉石杵重重捣进大理石研钵的厚实玉石钝响 "咚！"
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210 * j, t);
    osc.frequency.exponentialRampToValueAtTime(76 * j, t + 0.075);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.42, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.105);
    // 玉石轻碰脆感
    noiseBurst(whiteBuf, { dur: 0.016, type: 'bandpass', freq: 2150 * j, q: 4.2, gain: 0.24, attack: 0.0005, pan });
    // 2. 鲜花花瓣被一杵捣烂的湿润植物汁液 "噗叽" 揉裂声
    for (let i = 0; i < 3; i++) {
      noiseBurst(whiteBuf, {
        delay: 0.008 + i * 0.012, dur: 0.020, type: 'bandpass',
        freq: (2600 + Math.random() * 2400) * j, freqEnd: 1200, q: 2.0,
        gain: 0.22, attack: 0.001, pan: pan + (Math.random() - 0.5) * 0.3,
      });
    }
    noiseBurst(pinkBuf, { delay: 0.010, dur: 0.11, type: 'bandpass', freq: 980 * j, freqEnd: 380, q: 2.2, gain: 0.34, attack: 0.005, pan });
    vibe(14);
  }

  let lastFlowerCrush = 0;
  function flowerCrush(intensity = 0.9, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastFlowerCrush < 56) return;
    lastFlowerCrush = now;
    const j = 0.90 + Math.random() * 0.20;
    // 石杵转圈研磨花瓣：细微白玉研钵磨砂摩擦声 + 湿润植物纤维压碎出汁声！
    noiseBurst(pinkBuf, { dur: 0.078, type: 'bandpass', freq: 1320 * j, freqEnd: 680, q: 1.9, gain: 0.24 * intensity, attack: 0.005, pan });
    for (let i = 0; i < 3; i++) {
      noiseBurst(whiteBuf, {
        delay: i * 0.015, dur: 0.020, type: 'bandpass',
        freq: (2400 + Math.random() * 2600) * j, freqEnd: 1200, q: 2.2,
        gain: 0.20 * intensity, attack: 0.001, pan: pan + (Math.random() - 0.5) * 0.35,
      });
    }
    noiseBurst(pinkBuf, { delay: 0.012, dur: 0.095, type: 'lowpass', freq: 640 * j, freqEnd: 280, q: 1.8, gain: 0.26 * intensity, attack: 0.008, pan });
    vibe(7);
  }

  // 12e. 敲碎冰块 & 刮彩妆粉饼 / 切口红专属 ASMR 音效
  function iceCrack(intensity = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 深层冰裂清脆应力尖啸 + 高频玻璃脆裂
    noiseBurst(whiteBuf, { dur: 0.032, type: 'bandpass', freq: 4800 + Math.random() * 2400, freqEnd: 2200, q: 3.5, gain: 0.45 * intensity, attack: 0.0005, pan });
    [1, 1.87, 3.12].forEach((r, i) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime((1650 + Math.random() * 500) * r, t + i * 0.006);
      g.gain.setValueAtTime(0.0001, t + i * 0.006);
      g.gain.linearRampToValueAtTime(0.11 / (i + 1) * intensity, t + i * 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14 / (i + 0.7));
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t + i * 0.006); osc.stop(t + 0.16);
    });
    vibe(14);
  }

  function iceShatter(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    iceCrack(1.2, pan);
    // 多块碎冰叮叮当当飞溅落地声！
    for (let i = 0; i < 6; i++) {
      scheduleSfx(() => glassClink(1.1 + Math.random() * 0.65, pan + (Math.random() - 0.5) * 0.6), 28 + i * 34);
    }
    vibe(22);
  }

  let lastScrape = 0;
  function powderScrape(speed = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastScrape < 45) return;
    lastScrape = now;
    const amp = Math.min(1.1, 0.45 + speed * 0.04);
    // 金属刮刀刮碎细腻眼影粉饼的干爽沙沙脆粉音
    noiseBurst(whiteBuf, { dur: 0.048, type: 'bandpass', freq: 3400 + Math.random() * 2200, freqEnd: 1900, q: 1.8, gain: 0.24 * amp, attack: 0.002, pan });
    noiseBurst(pinkBuf, { dur: 0.052, type: 'bandpass', freq: 1350 + Math.random() * 500, q: 2.0, gain: 0.18 * amp, attack: 0.003, pan });
    vibe(3);
  }

  function lipstickSlice(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 丝绒口红膏体极其丝滑温润的 "滋——噗" 切膏声
    noiseBurst(pinkBuf, { dur: 0.11, type: 'lowpass', freq: 720, freqEnd: 320, q: 2.4, gain: 0.30, attack: 0.012, pan });
    noiseBurst(whiteBuf, { delay: 0.015, dur: 0.06, type: 'bandpass', freq: 1850, freqEnd: 1050, q: 2.0, gain: 0.10, attack: 0.006, pan });
    vibe(7);
  }

  // 12g. 弹弓弹珠/钢珠击碎不同材质与填充物专属 ASMR 音效（空玻璃/彩沙罐/水宝宝罐/液瓶/金属锡罐/陶瓷/灯泡！）
  let lastStretchSnd = 0;
  function slingshotStretch(tension = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastStretchSnd < 68) return;
    lastStretchSnd = now;
    noiseBurst(pinkBuf, { dur: 0.045, type: 'bandpass', freq: 520 + tension * 640, freqEnd: 780 + tension * 520, q: 4.5, gain: 0.14 + tension * 0.10, attack: 0.008, pan });
    vibe(2);
  }

  function slingshotRelease(isSteel = false, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 乳胶皮筋清脆回弹 + 钢珠沉重呼啸 vs 玻璃弹珠轻快破风！
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isSteel ? 158 : 242, t);
    osc.frequency.exponentialRampToValueAtTime(isSteel ? 56 : 86, t + 0.095);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(isSteel ? 0.42 : 0.30, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.105);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.115);
    noiseBurst(whiteBuf, { delay: 0.005, dur: 0.072, type: 'bandpass', freq: isSteel ? 1450 : 3000, freqEnd: isSteel ? 620 : 1200, q: 1.5, gain: isSteel ? 0.34 : 0.24, attack: 0.004, pan });
    vibe(isSteel ? 12 : 7);
  }

  function slingshotHit(mat = 'empty_glass', pan = 0, ammo = 'marble', kind = '') {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.16;
    const isSteel = ammo === 'steel';
    const pwr = isSteel ? 1.24 : 1.0;

    // 0. 弹丸材质专属首撞瞬态（一眼/一耳分辨「⚙️ 重钢珠闷重金属冲击」vs「🔮 玻璃弹珠高脆琉璃叮咔」！）
    if (isSteel) {
      // 重钢珠：深沉动能重击低频 + 坚硬轴承金属叮响 + 撞后沉重落桌滚动声
      const thud = c.createOscillator(), tg = c.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(175 * j, t);
      thud.frequency.exponentialRampToValueAtTime(48, t + 0.082);
      tg.gain.setValueAtTime(0.0001, t);
      tg.gain.linearRampToValueAtTime(0.76, t + 0.0012);
      tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.092);
      thud.connect(tg); tg.connect(outNode(pan)); thud.start(t); thud.stop(t + 0.098);

      [3880, 6080].forEach((mf, mi) => {
        const mo = c.createOscillator(), mg = c.createGain();
        mo.type = 'triangle'; mo.frequency.setValueAtTime(mf * j, t);
        mg.gain.setValueAtTime(0.0001, t);
        mg.gain.linearRampToValueAtTime(mi === 0 ? 0.28 : 0.16, t + 0.0006);
        mg.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
        mo.connect(mg); mg.connect(outNode(pan)); mo.start(t); mo.stop(t + 0.04);
      });
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 2350 * j, freqEnd: 880, q: 1.8, gain: 0.62, attack: 0.0004, pan });
      // 钢珠落地沉闷金属回弹
      scheduleSfx(() => {
        const c2 = ensure(); if (!c2 || muted) return;
        const t2 = c2.currentTime;
        const ro = c2.createOscillator(), rg = c2.createGain();
        ro.type = 'triangle'; ro.frequency.setValueAtTime(215 * j, t2); ro.frequency.exponentialRampToValueAtTime(88, t2 + 0.045);
        rg.gain.setValueAtTime(0.0001, t2); rg.gain.linearRampToValueAtTime(0.28, t2 + 0.001); rg.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.05);
        ro.connect(rg); rg.connect(outNode(pan)); ro.start(t2); ro.stop(t2 + 0.055);
      }, 115);
    } else {
      // 玻璃弹珠：极清脆琉璃首撞 "叮咔!" 高频纯正弦晶鸣 + 撞后轻盈弹珠落地跳响
      [4680, 7450].forEach((gf, gi) => {
        const go = c.createOscillator(), gg = c.createGain();
        go.type = 'sine'; go.frequency.setValueAtTime(gf * j, t);
        gg.gain.setValueAtTime(0.0001, t);
        gg.gain.linearRampToValueAtTime(gi === 0 ? 0.38 : 0.22, t + 0.0005);
        gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);
        go.connect(gg); gg.connect(outNode(pan)); go.start(t); go.stop(t + 0.054);
      });
      noiseBurst(whiteBuf, { dur: 0.013, type: 'highpass', freq: 5200 * j, q: 1.6, gain: 0.34, attack: 0.0003, pan });
      // 玻璃弹珠在木台上的清脆弹跳叮声
      scheduleSfx(() => glassClink(1.88 * j, pan + (Math.random() - 0.5) * 0.25), 95);
    }

    // 1. 按靶子材质 + 具体瓶罐品种分别合成真实声学破裂声！
    if (mat === 'tin_can') {
      // 区分厚复古白铁罐（低沉厚重 "DUANG!"）与薄冰镇铝汽水罐（高脆 "TING-KANG!" + 汽水微嘶）
      const isSilver = kind === 'tin_silver';
      const pitchK = (isSilver ? 0.80 : 1.16) * (isSteel ? 0.90 : 1.04) * j;
      const freqs = isSilver ? [440, 890, 1520, 2420] : [640, 1280, 2180, 3380];
      freqs.forEach((f, i) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f * pitchK, t);
        osc.frequency.exponentialRampToValueAtTime(f * pitchK * 0.94, t + (isSilver ? 0.32 : 0.22));
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime((0.30 * pwr) / (i * 0.55 + 1), t + 0.0012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (isSilver ? 0.34 : 0.24) / (i * 0.32 + 1));
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.38);
      });
      noiseBurst(whiteBuf, { dur: 0.024, type: 'bandpass', freq: (isSilver ? 2600 : 3800) * j, q: 2.0, gain: 0.48 * pwr, attack: 0.0004, pan });
      if (!isSilver) {
        // 冰镇汽水铝罐被砸瘪瞬间轻微碳酸嘶气声！
        noiseBurst(whiteBuf, { delay: 0.02, dur: 0.18, type: 'highpass', freq: 5600, q: 1.2, gain: 0.16, attack: 0.012, pan });
      }
      // 二次锡罐落地弹跳哐啷声
      scheduleSfx(() => {
        const c2 = ensure(); if (!c2 || muted) return;
        const t2 = c2.currentTime;
        [freqs[0] * 1.15, freqs[1] * 1.15].forEach((f2, idx) => {
          const o2 = c2.createOscillator(), g2 = c2.createGain();
          o2.type = 'triangle'; o2.frequency.setValueAtTime(f2 * pitchK, t2);
          g2.gain.setValueAtTime(0.0001, t2); g2.gain.linearRampToValueAtTime((0.18 * pwr) / (idx + 1), t2 + 0.001); g2.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.16);
          o2.connect(g2); g2.connect(outNode(pan)); o2.start(t2); o2.stop(t2 + 0.18);
        });
      }, 165);
      vibe(isSteel ? 26 : 16);

    } else if (mat === 'ceramic') {
      // 区分红陶花瓶（干哑低沉）/ 青瓷茶杯（清脆薄胎高瓷音）/ 白瓷奶壶（中频清亮瓷裂）
      const cPitch = (kind === 'vase_terra' ? 0.78 : kind === 'cup_celadon' ? 1.38 : 1.05) * j;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = kind === 'cup_celadon' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(660 * cPitch, t);
      osc.frequency.exponentialRampToValueAtTime(220 * cPitch, t + 0.068);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.48 * pwr, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.088);
      if (kind === 'cup_celadon') {
        // 薄胎青瓷额外清越瓷鸣泛音
        const co = c.createOscillator(), cg = c.createGain();
        co.type = 'sine'; co.frequency.setValueAtTime(2840 * j, t);
        cg.gain.setValueAtTime(0.0001, t); cg.gain.linearRampToValueAtTime(0.24, t + 0.001); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        co.connect(cg); cg.connect(outNode(pan)); co.start(t); co.stop(t + 0.18);
      }
      noiseBurst(whiteBuf, { dur: 0.038, type: 'bandpass', freq: 2650 * cPitch, freqEnd: 1150 * cPitch, q: 1.9, gain: 0.52 * pwr, attack: 0.0005, pan });
      for (let i = 0; i < 5; i++) {
        scheduleSfx(() => {
          noiseBurst(pinkBuf, { dur: 0.026, type: 'bandpass', freq: (1800 + Math.random() * 1400) * cPitch, q: 3.0, gain: 0.34, attack: 0.0008, pan: pan + (Math.random() - 0.5) * 0.5 });
        }, 62 + i * 40);
      }
      vibe(isSteel ? 24 : 16);

    } else if (mat === 'bulb') {
      // 真空玻璃灯泡：经典低频内爆 "噗砰!" + 极细脆薄玻璃粉叮铃落地（钨丝暖泡偏沉 vs 霓虹灯管偏亮电弧微响）
      const isNeon = kind === 'bulb_neon';
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime((isNeon ? 340 : 265) * j, t); osc.frequency.exponentialRampToValueAtTime(58, t + 0.09);
      g.gain.setValueAtTime(0.62 * pwr, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.105);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.11);
      noiseBurst(whiteBuf, { delay: 0.008, dur: 0.036, type: 'highpass', freq: isNeon ? 5800 : 4900, q: 1.5, gain: 0.48 * pwr, attack: 0.0005, pan });
      for (let i = 0; i < 7; i++) scheduleSfx(() => glassClink((isNeon ? 1.65 : 1.40) + Math.random() * 0.65, pan + (Math.random() - 0.5) * 0.6), 42 + i * 26);
      vibe(isSteel ? 26 : 19);

    } else if (mat === 'filled_sand') {
      // 彩沙满装玻璃罐：沙子吸振产生的低沉闷脆破罐 + 金属罐盖翻滚叮当 + 大股彩沙瀑布 "哗沙沙沙——"
      const damp = c.createOscillator(), dg = c.createGain();
      damp.type = 'triangle'; damp.frequency.setValueAtTime(420 * j, t); damp.frequency.exponentialRampToValueAtTime(165, t + 0.05);
      dg.gain.setValueAtTime(0.0001, t); dg.gain.linearRampToValueAtTime(0.36 * pwr, t + 0.001); dg.gain.exponentialRampToValueAtTime(0.0001, t + 0.058);
      damp.connect(dg); dg.connect(outNode(pan)); damp.start(t); damp.stop(t + 0.064);
      noiseBurst(whiteBuf, { dur: 0.028, type: 'bandpass', freq: 3300 * j, freqEnd: 1400, q: 2.2, gain: 0.48 * pwr, attack: 0.0005, pan });
      for (let i = 0; i < 4; i++) scheduleSfx(() => glassClink(0.88 + Math.random() * 0.36, pan + (Math.random() - 0.5) * 0.5), 28 + i * 38);
      noiseBurst(whiteBuf, { delay: 0.022, dur: 0.38, type: 'bandpass', freq: 4200, freqEnd: 2300, q: 1.0, gain: 0.34, attack: 0.015, pan });
      noiseBurst(pinkBuf, { delay: 0.028, dur: 0.40, type: 'highpass', freq: 1800, q: 0.8, gain: 0.32, attack: 0.02, pan });
      vibe(isSteel ? 22 : 15);

    } else if (mat === 'filled_beads') {
      // 水宝宝满装玻璃罐：湿润薄壁玻璃碎裂 + 密集 Q 弹水宝宝满屏弹跳 "bibo-啪嗒" 声！
      noiseBurst(whiteBuf, { dur: 0.026, type: 'bandpass', freq: 4500 * j, freqEnd: 1900, q: 2.3, gain: 0.48 * pwr, attack: 0.0005, pan });
      for (let i = 0; i < 4; i++) scheduleSfx(() => glassClink(1.18 + Math.random() * 0.52, pan + (Math.random() - 0.5) * 0.5), 24 + i * 32);
      for (let i = 0; i < 8; i++) scheduleSfx(() => pop(0.95 + Math.random() * 0.65, pan + (Math.random() - 0.5) * 0.7, true), 52 + i * 40);
      vibe(isSteel ? 24 : 17);

    } else if (mat === 'filled_liquid') {
      // 蓝莓碳酸汽水瓶：带压气泡 "噗哧!" 爆瓶 + 液体大股泼洒 "哗啦——" + 湿润厚玻璃碎响
      noiseBurst(whiteBuf, { dur: 0.026, type: 'bandpass', freq: 4100 * j, freqEnd: 1700, q: 2.2, gain: 0.50 * pwr, attack: 0.0005, pan });
      noiseBurst(whiteBuf, { delay: 0.012, dur: 0.20, type: 'highpass', freq: 5400, q: 1.2, gain: 0.24, attack: 0.008, pan });
      noiseBurst(pinkBuf, { delay: 0.018, dur: 0.34, type: 'bandpass', freq: 1600, freqEnd: 480, q: 0.9, gain: 0.52, attack: 0.008, pan });
      for (let i = 0; i < 5; i++) scheduleSfx(() => glassClink(1.05 + Math.random() * 0.50, pan + (Math.random() - 0.5) * 0.6), 34 + i * 36);
      vibe(isSteel ? 24 : 17);

    } else if (kind === 'bottle_amber') {
      // 厚壁琥珀玻璃瓶：壁厚低沉浑厚 "咚咔——哗啦" + 厚重玻璃大碎片低音落桌声
      [1360, 2180].forEach((f, i) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(f * j, t); osc.frequency.exponentialRampToValueAtTime(f * j * 0.88, t + 0.11);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime((0.28 * pwr) / (i + 1), t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.16);
      });
      noiseBurst(whiteBuf, { dur: 0.036, type: 'bandpass', freq: 2950 * j, freqEnd: 1180, q: 1.8, gain: 0.58 * pwr, attack: 0.0004, pan });
      for (let i = 0; i < 6; i++) {
        scheduleSfx(() => glassClink(0.74 + Math.random() * 0.42, pan + (Math.random() - 0.5) * 0.65), 26 + i * 38);
      }
      vibe(isSteel ? 26 : 19);

    } else if (kind === 'jar_empty') {
      // 宽口透明梅森空玻璃罐：标志性宽腔 "嗡叮——!" 共振 + 金属螺旋罐盖落地旋转叮当响！
      [690, 2560, 4120].forEach((f, i) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(f * j, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime((0.24 * pwr) / (i * 0.65 + 1), t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18 / (i * 0.4 + 1));
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.20);
      });
      noiseBurst(whiteBuf, { dur: 0.032, type: 'bandpass', freq: 4400 * j, freqEnd: 1850, q: 2.0, gain: 0.54 * pwr, attack: 0.0004, pan });
      for (let i = 0; i < 6; i++) {
        scheduleSfx(() => glassClink(1.12 + Math.random() * 0.62, pan + (Math.random() - 0.5) * 0.65), 24 + i * 34);
      }
      // 金属螺旋盖脱落后在木台上轻旋 "叮铃-哒"
      scheduleSfx(() => {
        const c2 = ensure(); if (!c2 || muted) return;
        const t2 = c2.currentTime;
        [1520, 2860].forEach((lf, li) => {
          const lo = c2.createOscillator(), lg = c2.createGain();
          lo.type = 'triangle'; lo.frequency.setValueAtTime(lf * j, t2);
          lg.gain.setValueAtTime(0.0001, t2); lg.gain.linearRampToValueAtTime(li === 0 ? 0.16 : 0.10, t2 + 0.001); lg.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.13);
          lo.connect(lg); lg.connect(outNode(pan)); lo.start(t2); lo.stop(t2 + 0.15);
        });
      }, 145);
      vibe(isSteel ? 26 : 19);

    } else if (kind === 'ice_bottle') {
      // 晶莹冰雕玻璃瓶：高张力极脆水晶冰裂 "咔嚓叮铃铃!!"（超高频晶透碎冰风铃感！）
      [3420, 5240].forEach((f, i) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(f * j, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime((0.26 * pwr) / (i + 1), t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.21);
      });
      noiseBurst(whiteBuf, { dur: 0.030, type: 'highpass', freq: 5800 * j, q: 1.5, gain: 0.56 * pwr, attack: 0.0003, pan });
      for (let i = 0; i < 8; i++) {
        scheduleSfx(() => glassClink(1.58 + Math.random() * 0.75, pan + (Math.random() - 0.5) * 0.72), 18 + i * 28);
      }
      vibe(isSteel ? 25 : 20);

    } else {
      // 翠绿细颈空汽水瓶（bottle_green）：经典明快高音细颈空腔 "叮——哗啦啦!!" 满屏碎玻璃瀑布！
      [2040, 3260].forEach((f, i) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(f * j, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime((0.26 * pwr) / (i + 1), t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.17);
      });
      noiseBurst(whiteBuf, { dur: 0.032, type: 'bandpass', freq: 4800 * j, freqEnd: 2100, q: 2.0, gain: 0.58 * pwr, attack: 0.0004, pan });
      for (let i = 0; i < 7; i++) {
        scheduleSfx(() => glassClink(1.06 + Math.random() * 0.72, pan + (Math.random() - 0.5) * 0.7), 22 + i * 32);
      }
      vibe(isSteel ? 26 : 20);
    }
  }

  // 12g. 写实强迫症馆专属物理 ASMR 拟音（割韭菜 / 剥橘子白丝 / 撕票根 / 银叉串青豆）
  function chiveSlice(count = 1, speed = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.88 + Math.random() * 0.24;
    const sp = Math.min(1.8, Math.max(0.55, speed));
    // 1. 锋利钢镰刀划过晨露叶片的清冽空气风切声 ("唰—")
    noiseBurst(whiteBuf, { dur: 0.036, type: 'highpass', freq: 3900 * j, freqEnd: 5600, q: 1.1, gain: 0.14 * Math.min(1.2, sp), attack: 0.002, pan });
    // 2. 多根饱满多汁脆茎逐根被切断的真实纤维 "咔嚓-嚓-嚓" 连脆声
    const n = Math.min(5, Math.max(1, count));
    for (let i = 0; i < n; i++) {
      const delay = i * (0.007 + Math.random() * 0.008);
      const pj = 0.84 + Math.random() * 0.34;
      const pPan = Math.max(-0.9, Math.min(0.9, pan + (Math.random() - 0.5) * 0.25));
      // 清脆多汁植物纤维横切主声
      noiseBurst(whiteBuf, { delay, dur: 0.018 + Math.random() * 0.008, type: 'bandpass', freq: 2350 * pj, freqEnd: 1350 * pj, q: 3.1, gain: 0.34 / (1 + i * 0.14), attack: 0.0005, pan: pPan });
      // 韭菜脆嫩茎管内部微脆腔爆裂感
      noiseBurst(pinkBuf, { delay: delay + 0.001, dur: 0.022, type: 'bandpass', freq: 880 * pj, freqEnd: 460 * pj, q: 2.8, gain: 0.26 / (1 + i * 0.14), attack: 0.0008, pan: pPan });
    }
    // 3. 切落翠绿叶片互相摩擦与坠落软沙声 ("沙沙—")
    noiseBurst(pinkBuf, { delay: 0.014, dur: 0.085, type: 'bandpass', freq: 1850 * j, freqEnd: 920, q: 1.0, gain: 0.16, attack: 0.006, pan });
    vibe(count >= 3 ? 11 : 6);
  }

  function chiveRegrow(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 花洒细密浇水喷雾 + 嫩芽破土沙沙拔节
    noiseBurst(pinkBuf, { dur: 0.34, type: 'bandpass', freq: 2600, freqEnd: 1500, q: 0.8, gain: 0.24, attack: 0.025, pan });
    for (let i = 0; i < 6; i++) {
      const d = 0.04 + i * 0.055 + Math.random() * 0.02;
      noiseBurst(whiteBuf, { delay: d, dur: 0.016, type: 'bandpass', freq: 1400 + i * 190, freqEnd: 2400 + i * 180, q: 4.5, gain: 0.16, attack: 0.001, pan: (Math.random() - 0.5) * 0.6 });
    }
    vibe(12);
  }

  function pithPeel(tension = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.9 + Math.random() * 0.22;
    const f = 2900 + tension * 1700;
    // 橘络白丝从湿润橘瓣薄膜缓缓剥离的细微 "嘶—微脆" 绒毛纤维声
    noiseBurst(whiteBuf, { dur: 0.028, type: 'bandpass', freq: f * j, freqEnd: f * 0.72, q: 2.8, gain: 0.16 + tension * 0.10, attack: 0.0015, pan });
    noiseBurst(pinkBuf, { dur: 0.032, type: 'bandpass', freq: 1020 * j, q: 1.8, gain: 0.10, attack: 0.003, pan });
  }

  function pithSnap(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.88 + Math.random() * 0.26;
    // 白丝整根剥断脱离开橘瓣时的清爽微 "啵-嘶" 释压感（无卡通正弦音）
    noiseBurst(whiteBuf, { dur: 0.015, type: 'bandpass', freq: 3100 * j, freqEnd: 1750, q: 3.4, gain: 0.30, attack: 0.0005, pan });
    noiseBurst(pinkBuf, { delay: 0.004, dur: 0.026, type: 'bandpass', freq: 1380 * j, freqEnd: 680, q: 2.2, gain: 0.22, attack: 0.001, pan });
    vibe(7);
  }

  function paperTearStep(vel = 1, progress = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.88 + Math.random() * 0.24;
    const v = Math.min(2.0, Math.max(0.5, vel));
    // 真实厚棉质票纸逐孔撕裂："咔-嘶啦" 干脆纸纤维撕扯声（随手指速度动态变化！）
    noiseBurst(whiteBuf, { dur: 0.016 + 0.012 / v, type: 'bandpass', freq: (3200 + progress * 900) * j, freqEnd: 1950 * j, q: 2.0, gain: 0.32 * Math.min(1.25, v), attack: 0.0004, pan });
    noiseBurst(pinkBuf, { delay: 0.003, dur: 0.032, type: 'bandpass', freq: 1320 * j, freqEnd: 780, q: 1.5, gain: 0.24, attack: 0.001, pan });
    vibe(5);
  }

  function paperTearFinish(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 最后一格纸孔清脆利落撕断 "啪-唰!" + 副券滑落纸面摩擦声
    noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 4100, freqEnd: 1650, q: 2.2, gain: 0.44, attack: 0.0004, pan });
    noiseBurst(pinkBuf, { delay: 0.015, dur: 0.11, type: 'bandpass', freq: 1450, freqEnd: 620, q: 1.1, gain: 0.22, attack: 0.005, pan: pan + 0.2 });
    vibe(14);
  }

  function peaSkewer(stackIdx = 0, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.94 + Math.random() * 0.12;
    const rise = 1 + Math.min(14, stackIdx) * 0.036;
    // 1. 银叉刺破紧绷鲜嫩青豆表皮的微脆 "咔噗" 声
    noiseBurst(whiteBuf, { dur: 0.013, type: 'bandpass', freq: 2700 * j * rise, freqEnd: 1400, q: 3.4, gain: 0.28, attack: 0.0004, pan });
    // 2. 饱满豆肉被穿过的温润短促 "啵" 共振（极短 32ms，随串起颗数微升带来强迫症连串爽感！）
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420 * rise * j, t);
    osc.frequency.exponentialRampToValueAtTime(690 * rise * j, t + 0.028);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.15, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.034);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.038);
    vibe(7);
  }

  function ceramicClink(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.96 + Math.random() * 0.08;
    // 轻触瓷盘时的细腻骨瓷银叉 "叮"
    [2980, 4480].forEach((f, i) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * j, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.06 / (i + 1), t + 0.001);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.052);
    });
  }

  // 12h. 手作工坊物理 ASMR 拟音（雪松木屑刨削 / 小刀手削铅笔 / 撕封箱胶带 / 木槌打热乎麻糍）
  function pencilCrank(speed = 1, sharpness = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.90 + Math.random() * 0.20;
    const sp = Math.min(1.8, Math.max(0.45, speed));
    const bright = 0.90 + sharpness * 0.28;
    const vol = Math.min(1.25, sp);
    // 1. 主层：真实干燥雪松木被刨刀连续削出薄木屑的 "沙沙嚓嚓" 纤维刨切声（3段微交错木纹颗粒）
    for (let i = 0; i < 3; i++) {
      const d = i * 0.017;
      const gj = 0.88 + Math.random() * 0.24;
      noiseBurst(pinkBuf, {
        delay: d, dur: 0.068, type: 'bandpass',
        freq: (1320 + i * 240) * bright * gj, freqEnd: (940 + i * 160) * bright,
        q: 1.45, gain: 0.40 * vol, attack: 0.005, pan: pan + (Math.random() - 0.5) * 0.14,
      });
    }
    // 2. 高频薄木片卷曲发出的干燥纸感 "沙嚓" 碎响（木屑卷边特征音）
    noiseBurst(whiteBuf, {
      delay: 0.006, dur: 0.056, type: 'bandpass',
      freq: 3550 * bright * j, freqEnd: 2350 * bright,
      q: 1.65, gain: 0.26 * vol, attack: 0.003, pan,
    });
    // 3. 细微干燥木纤维被切断时的轻脆微爆（模拟木质纹理阻力，克制柔和）
    if (Math.random() < 0.72) {
      noiseBurst(whiteBuf, {
        delay: 0.018 + Math.random() * 0.022, dur: 0.014, type: 'bandpass',
        freq: 4600 * j, freqEnd: 2900, q: 2.2, gain: 0.16 * vol, attack: 0.0008, pan,
      });
    }
    // 4. 雪松木杆空腔温润低中频共鸣 + 极轻微手摇滚刀机械底噪（不抢木屑主音）
    noiseBurst(pinkBuf, {
      dur: 0.065, type: 'bandpass',
      freq: 640 * j, freqEnd: 520, q: 2.0, gain: 0.20 * vol, attack: 0.006, pan,
    });
    vibe(4);
  }

  function pencilWhittle(power = 1, isCore = false, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.90 + Math.random() * 0.20;
    const amp = Math.min(1.3, Math.max(0.6, power));
    // 1. 小刀刀锋切入干燥雪松木头的干脆 "嚓！" 入口咬木声
    noiseBurst(pinkBuf, {
      dur: 0.042, type: 'bandpass',
      freq: 1450 * j, freqEnd: 880, q: 1.5, gain: 0.44 * amp, attack: 0.0018, pan,
    });
    noiseBurst(whiteBuf, {
      dur: 0.026, type: 'bandpass',
      freq: 3300 * j, freqEnd: 2100, q: 1.9, gain: 0.26 * amp, attack: 0.001, pan,
    });
    // 2. 顺着木纹向前推削的长条木屑撕离 "哧——沙——" 纤维切削声
    noiseBurst(pinkBuf, {
      delay: 0.018, dur: 0.125, type: 'bandpass',
      freq: 1820 * j, freqEnd: 1020 * j, q: 1.35, gain: 0.46 * amp, attack: 0.006, pan,
    });
    noiseBurst(whiteBuf, {
      delay: 0.028, dur: 0.105, type: 'bandpass',
      freq: 3850 * j, freqEnd: 2450, q: 1.7, gain: 0.28 * amp, attack: 0.005, pan,
    });
    // 3. 木纹中段微纤维脆断颗粒（2 颗随机干燥木刺微响）
    for (let k = 0; k < 2; k++) {
      noiseBurst(whiteBuf, {
        delay: 0.042 + k * 0.032 + Math.random() * 0.012, dur: 0.015, type: 'bandpass',
        freq: (3900 + k * 650) * j, freqEnd: 2500, q: 2.3, gain: 0.18 * amp, attack: 0.0006,
        pan: pan + (Math.random() - 0.5) * 0.2,
      });
    }
    // 4. 末端木屑卷断弹落时的清脆小 "嗒"
    noiseBurst(whiteBuf, {
      delay: 0.115, dur: 0.018, type: 'bandpass',
      freq: 4400 * j, freqEnd: 2900, q: 2.5, gain: 0.22 * amp, attack: 0.0005, pan: pan + 0.12,
    });
    // 5. 若刀锋刮到石墨铅芯，叠加细腻干爽的石墨微沙声
    if (isCore) {
      noiseBurst(whiteBuf, {
        delay: 0.055, dur: 0.075, type: 'bandpass',
        freq: 5200 * j, freqEnd: 4100, q: 2.6, gain: 0.15 * amp, attack: 0.004, pan,
      });
    }
    vibe(7);
  }

  function pencilSnap(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 金属卡盘弹簧弹开 "咔哒" 拔笔声
    noiseBurst(whiteBuf, { dur: 0.016, type: 'bandpass', freq: 3600, freqEnd: 1800, q: 3.2, gain: 0.32, attack: 0.0005, pan });
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180, t); osc.frequency.exponentialRampToValueAtTime(620, t + 0.035);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.046);
    vibe(9);
  }

  function tapePeel(vel = 1, mat = 'clear', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.88 + Math.random() * 0.24;
    const v = Math.min(2.2, Math.max(0.4, vel));
    if (mat === 'clear') {
      // 透明封箱胶带标志性粘脆塑料膜高频 "滋——嘶啦" 连串微爆撕离声！
      noiseBurst(whiteBuf, { dur: 0.032 + 0.025 / v, type: 'bandpass', freq: (3800 + v * 900) * j, freqEnd: 2600 * j, q: 2.4, gain: 0.30 * Math.min(1.3, v), attack: 0.001, pan });
      noiseBurst(pinkBuf, { delay: 0.003, dur: 0.042, type: 'bandpass', freq: (1850 + v * 350) * j, freqEnd: 1200, q: 1.9, gain: 0.24 * Math.min(1.2, v), attack: 0.002, pan });
      // 细密粘胶丝拉断微噼啪
      noiseBurst(whiteBuf, { delay: 0.012, dur: 0.010, type: 'highpass', freq: 5200 * j, q: 1.6, gain: 0.18, attack: 0.0004, pan });
    } else if (mat === 'kraft') {
      // 牛皮纸封箱带：厚实干爽纸纤维撕扯 "刷啦-咔"
      noiseBurst(pinkBuf, { dur: 0.048, type: 'bandpass', freq: 1450 * j, freqEnd: 880, q: 1.4, gain: 0.34 * Math.min(1.2, v), attack: 0.002, pan });
      noiseBurst(whiteBuf, { delay: 0.004, dur: 0.024, type: 'bandpass', freq: 3100 * j, freqEnd: 1900, q: 2.0, gain: 0.24, attack: 0.0008, pan });
    } else {
      // 和纸手账胶带：温柔细腻丝滑 "嘶沙—"
      noiseBurst(whiteBuf, { dur: 0.036, type: 'bandpass', freq: 3400 * j, freqEnd: 2200, q: 1.6, gain: 0.18 * Math.min(1.15, v), attack: 0.002, pan });
      noiseBurst(pinkBuf, { dur: 0.038, type: 'bandpass', freq: 1650 * j, q: 1.2, gain: 0.15, attack: 0.003, pan });
    }
    vibe(4);
  }

  function tapeSnap(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 胶带整条撕离瞬间的清脆回弹 "啪—唰!"
    noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 4400, freqEnd: 1750, q: 2.0, gain: 0.44, attack: 0.0004, pan });
    noiseBurst(pinkBuf, { delay: 0.012, dur: 0.075, type: 'bandpass', freq: 1900, freqEnd: 780, q: 1.3, gain: 0.24, attack: 0.003, pan });
    vibe(14);
  }

  function mochiPound(power = 1, chewy = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.93 + Math.random() * 0.14;
    const p = Math.min(1.4, Math.max(0.6, power));
    // 1. 重木槌砸入石臼深槽的低频沉闷石木共振 "咚——!"
    const sub = c.createOscillator(), sg = c.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(108 * j, t);
    sub.frequency.exponentialRampToValueAtTime(42 * j, t + 0.125);
    sg.gain.setValueAtTime(0.0001, t);
    sg.gain.linearRampToValueAtTime(0.56 * p, t + 0.004);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    sub.connect(sg); sg.connect(outNode(pan));
    sub.start(t); sub.stop(t + 0.17);
    // 2. 实木槌体中低频闷敲木声
    const wood = c.createOscillator(), wg = c.createGain();
    wood.type = 'triangle';
    wood.frequency.setValueAtTime(220 * j, t);
    wood.frequency.exponentialRampToValueAtTime(112 * j, t + 0.045);
    wg.gain.setValueAtTime(0.0001, t);
    wg.gain.linearRampToValueAtTime(0.24 * p, t + 0.002);
    wg.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    wood.connect(wg); wg.connect(outNode(pan));
    wood.start(t); wood.stop(t + 0.06);
    // 3. 热乎糯米团被压扁瞬间的湿润厚实粘糯 "噗叽-啪!" 拍击声
    noiseBurst(pinkBuf, { delay: 0.003, dur: 0.078, type: 'bandpass', freq: (520 + chewy * 300) * j, freqEnd: 290 * j, q: 2.0, gain: 0.48 * p, attack: 0.002, pan });
    // 4. 抬槌瞬间热麻糍拉丝粘连拔开的真实湿润 "叭唧-啵" 吸附声（越打越Q弹越有粘糯拉丝感！）
    noiseBurst(whiteBuf, { delay: 0.058, dur: 0.052, type: 'bandpass', freq: (1320 + chewy * 780) * j, freqEnd: 2480 * j, q: 2.6, gain: (0.14 + chewy * 0.24) * p, attack: 0.005, pan });
    vibe(Math.round(18 * p));
  }

  // 12i. 美食解压工坊物理 ASMR 拟音（熬糖裹糖葫芦 / 晶化凝脆壳 / 咬碎糖衣爆汁 / 手剥玉米粒）
  let lastSyrupSnd = 0;
  function syrupDip(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastSyrupSnd < 95) return;
    lastSyrupSnd = now;
    const t = c.currentTime;
    const j = 0.90 + Math.random() * 0.20;
    // 1. 滚烫熬糖锅浓稠琥珀糖浆咕嘟包裹声（低频粘稠滑涌 + 轻柔微沸气泡）
    const bub = c.createOscillator(), bg = c.createGain();
    bub.type = 'sine';
    bub.frequency.setValueAtTime(240 * j, t);
    bub.frequency.exponentialRampToValueAtTime(510 * j, t + 0.055);
    bg.gain.setValueAtTime(0.0001, t);
    bg.gain.linearRampToValueAtTime(0.24, t + 0.008);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.068);
    bub.connect(bg); bg.connect(outNode(pan)); bub.start(t); bub.stop(t + 0.075);
    noiseBurst(pinkBuf, { dur: 0.11, type: 'bandpass', freq: 680 * j, freqEnd: 1180 * j, q: 1.8, gain: 0.34, attack: 0.012, pan });
    noiseBurst(whiteBuf, { delay: 0.014, dur: 0.08, type: 'highpass', freq: 3800, q: 1.4, gain: 0.14, attack: 0.01, pan });
    vibe(5);
  }

  function sugarSolidify(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 糖浆迅速冷却结晶成玻璃般脆糖壳的晶莹闪耀清音！
    [1318.5, 1760, 2349.3, 3136].forEach((f, i) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.042);
      g.gain.setValueAtTime(0.0001, t + i * 0.042);
      g.gain.linearRampToValueAtTime(0.14 / (i * 0.25 + 1), t + i * 0.042 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.042 + 0.24);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t + i * 0.042); osc.stop(t + i * 0.042 + 0.26);
    });
    vibe(8);
  }

  function tanghuluCrack(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.16;
    // 极硬高透麦芽脆糖壳初裂 "咔嚓!" —— 干脆高频玻璃糖衣瞬态裂开声！
    noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 5200 * j, freqEnd: 2600, q: 1.8, gain: 0.88, attack: 0.0003, pan });
    noiseBurst(whiteBuf, { delay: 0.016, dur: 0.022, type: 'highpass', freq: 4400 * j, q: 1.4, gain: 0.62, attack: 0.0004, pan });
    const snap = c.createOscillator(), sg = c.createGain();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(2250 * j, t);
    snap.frequency.exponentialRampToValueAtTime(680 * j, t + 0.026);
    sg.gain.setValueAtTime(0.0001, t); sg.gain.linearRampToValueAtTime(0.42, t + 0.0006); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    snap.connect(sg); sg.connect(outNode(pan)); snap.start(t); snap.stop(t + 0.034);
    scheduleSfx(() => glassClink(1.72 * j, pan), 28);
    vibe(14);
  }

  function tanghuluBite(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.90 + Math.random() * 0.20;
    // 标志性网红吃播糖葫芦 "咔嚓咔嚓—滋!"：厚脆糖壳连环碎裂 + 鲜果多汁脆肉爆浆！
    [0, 0.028, 0.062].forEach((d, idx) => {
      noiseBurst(whiteBuf, {
        delay: d, dur: 0.024, type: 'bandpass',
        freq: (5600 - idx * 850) * j, freqEnd: 1900, q: 1.7,
        gain: (0.92 - idx * 0.14), attack: 0.0003, pan: pan + (idx - 1) * 0.14,
      });
    });
    // 鲜果脆咬多汁声（中低频爽脆果肉 + 微湿爆汁）
    const crunch = c.createOscillator(), cg = c.createGain();
    crunch.type = 'triangle';
    crunch.frequency.setValueAtTime(340 * j, t + 0.012);
    crunch.frequency.exponentialRampToValueAtTime(115, t + 0.075);
    cg.gain.setValueAtTime(0.0001, t + 0.012); cg.gain.linearRampToValueAtTime(0.55, t + 0.015); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.088);
    crunch.connect(cg); cg.connect(outNode(pan)); crunch.start(t + 0.012); crunch.stop(t + 0.095);
    noiseBurst(pinkBuf, { delay: 0.024, dur: 0.11, type: 'bandpass', freq: 1450 * j, freqEnd: 680, q: 1.5, gain: 0.56, attack: 0.004, pan });
    for (let i = 0; i < 3; i++) {
      scheduleSfx(() => glassClink(1.45 + Math.random() * 0.6, pan + (Math.random() - 0.5) * 0.4), 45 + i * 32);
    }
    vibe(18);
  }

  function cornKernelPop(combo = 0, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.94 + Math.random() * 0.12;
    const rise = 1 + Math.min(18, combo) * 0.024;
    // 1. 饱满玉米粒从玉米芯凹槽干脆抠脱的标志性 "啵嗒 / 咔嗒!" 纤维断蒂声
    const popOsc = c.createOscillator(), pg = c.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(420 * rise * j, t);
    popOsc.frequency.exponentialRampToValueAtTime(840 * rise * j, t + 0.022);
    pg.gain.setValueAtTime(0.0001, t);
    pg.gain.linearRampToValueAtTime(0.46, t + 0.0012);
    pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
    popOsc.connect(pg); pg.connect(outNode(pan)); popOsc.start(t); popOsc.stop(t + 0.036);

    // 2. 粒壳根蒂轻脆微裂声
    noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 3150 * rise * j, freqEnd: 1650, q: 2.6, gain: 0.54, attack: 0.0004, pan });
    // 3. 玉米粒落进粗陶碗里的干脆 "哒" 轻撞声
    scheduleSfx(() => {
      const c2 = ensure(); if (!c2 || muted) return;
      const t2 = c2.currentTime;
      const ko = c2.createOscillator(), kg = c2.createGain();
      ko.type = 'triangle'; ko.frequency.setValueAtTime((1650 + Math.random() * 480) * j, t2);
      ko.frequency.exponentialRampToValueAtTime(980, t2 + 0.018);
      kg.gain.setValueAtTime(0.0001, t2); kg.gain.linearRampToValueAtTime(0.18, t2 + 0.0008); kg.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.022);
      ko.connect(kg); kg.connect(outNode(pan)); ko.start(t2); ko.stop(t2 + 0.025);
    }, 105 + Math.random() * 55);
    vibe(8);
  }

  // 13. 篝火噼啪声 + 真实 1/f 粉红噪音 + 多木柴燃烧实时 ASMR 引擎
  let loopPinkBuf = null, loopBrownBuf = null;
  let fireNodes = null;

  function makeSeamlessLoopBuf(c, genFn) {
    const sr = (Number.isFinite(c.sampleRate) && c.sampleRate >= 8000) ? c.sampleRate : 44100;
    const len = Math.round(sr * 4);
    const fadeLen = Math.floor(sr * 0.28);
    const raw = new Float32Array(len + fadeLen);
    genFn(raw);
    const buf = c.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      if (i < fadeLen) {
        const t = i / fadeLen;
        const a = Math.cos(t * Math.PI * 0.5);
        const b = Math.sin(t * Math.PI * 0.5);
        out[i] = raw[i] * b + raw[len + i] * a;
      } else {
        out[i] = raw[i];
      }
    }
    if (typeof buf.copyToChannel === 'function') {
      try { buf.copyToChannel(out, 0); } catch (_) {}
    }
    return buf;
  }

  function ensureLoopPink(c) {
    const sr = (Number.isFinite(c.sampleRate) && c.sampleRate >= 8000) ? c.sampleRate : 44100;
    if (loopPinkBuf && loopPinkBuf.sampleRate === sr) return;
    loopPinkBuf = makeSeamlessLoopBuf(c, (arr) => {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < arr.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        arr[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.115;
        b6 = w * 0.115926;
      }
    });
  }

  function ensureLoopBrown(c) {
    const sr = (Number.isFinite(c.sampleRate) && c.sampleRate >= 8000) ? c.sampleRate : 44100;
    if (loopBrownBuf && loopBrownBuf.sampleRate === sr) return;
    loopBrownBuf = makeSeamlessLoopBuf(c, (arr) => {
      let last = 0;
      for (let i = 0; i < arr.length; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.024 * w) / 1.024;
        arr[i] = Math.max(-0.95, Math.min(0.95, last * 3.1));
      }
    });
  }

  function ensureFireBuffers(c) {
    ensureLoopPink(c);
    ensureLoopBrown(c);
  }

  function fireAmbientParams(mode, pinkLevel, heat) {
    const h = Math.max(0.25, Math.min(1.4, heat));
    // pinkLevel === 0 为纯柴火声（彻底关闭粉噪音层，仅保留真实火焰底鸣与木柴噼啪）
    const pMul = pinkLevel === 0 ? 0.0001 : (pinkLevel === 2 ? 1.60 : 1.0);
    switch (mode) {
      case 'oak': // 暖冬壁炉橡木：浑厚温暖的低频壁炉底噪
        return { rumbleFreq: 210 + h * 95, rumbleGain: 0.24 * h, pinkFreq: 780 + h * 180, pinkGain: Math.max(0.0001, 0.13 * pMul), rainGain: 0.0001 };
      case 'rain': // 雨夜帐篷炭火：帐篷细雨 + 温暖炭火底鸣（粉噪音按档位叠加）
        return { rumbleFreq: 200 + h * 75, rumbleGain: 0.15 * h, pinkFreq: 1200 + h * 240, pinkGain: Math.max(0.0001, 0.12 * pMul), rainGain: 0.14 };
      case 'bamboo': // 围炉竹炭脆响：轻盈炉膛气流 + 可选粉噪音
        return { rumbleFreq: 250 + h * 105, rumbleGain: 0.15 * h, pinkFreq: 1320 + h * 220, pinkGain: Math.max(0.0001, 0.11 * pMul), rainGain: 0.0001 };
      case 'pink': // 助眠粉噪模式：纯正 1/f 粉噪音为主角
        return { rumbleFreq: 175 + h * 55, rumbleGain: 0.15 * h, pinkFreq: 2150, pinkGain: Math.max(0.0001, 0.24 * (pinkLevel === 0 ? 0.0001 : pMul)), rainGain: 0.0001 };
      default: // 'pine' 露营松木篝火：自然呼吸起伏的温暖火浪 + 可选粉噪音
        return { rumbleFreq: 260 + h * 120, rumbleGain: 0.22 * h, pinkFreq: 1120 + h * 260, pinkGain: Math.max(0.0001, 0.14 * pMul), rainGain: 0.0001 };
    }
  }

  function fireAmbientStart(mode = 'pine', pinkLevel = 1, heat = 0.72) {
    fireActive = { mode, pinkLevel, heat };
    const c = ensure(); if (!c) return;
    ensureFireBuffers(c);
    if (fireNodes) {
      fireAmbientUpdate(mode, pinkLevel, heat);
      return;
    }
    const t = c.currentTime;
    const p = fireAmbientParams(mode, pinkLevel, heat);

    const bus = c.createGain();
    bus.gain.setValueAtTime(0.0001, t);
    bus.gain.linearRampToValueAtTime(1.0, t + 0.45);
    bus.connect(comp);

    // 1. 炉火深沉火焰呼吸低频层（Brown-Pink + 缓慢呼吸 LFO）
    const rumbleSrc = c.createBufferSource();
    rumbleSrc.buffer = loopBrownBuf; rumbleSrc.loop = true;
    const rumbleLp = c.createBiquadFilter();
    rumbleLp.type = 'lowpass'; rumbleLp.frequency.setValueAtTime(p.rumbleFreq, t); rumbleLp.Q.value = 0.85;
    const rumbleGain = c.createGain();
    rumbleGain.gain.setValueAtTime(p.rumbleGain, t);
    rumbleSrc.connect(rumbleLp); rumbleLp.connect(rumbleGain); rumbleGain.connect(bus);

    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.type = 'sine'; lfo.frequency.value = 0.34;
    lfoGain.gain.value = 55;
    lfo.connect(lfoGain); lfoGain.connect(rumbleLp.frequency);

    // 2. 温暖舒适 1/f 粉红噪音层（双声道微宽沉浸感）
    const pinkSrc = c.createBufferSource();
    pinkSrc.buffer = loopPinkBuf; pinkSrc.loop = true;
    const pinkLp = c.createBiquadFilter();
    pinkLp.type = 'lowpass'; pinkLp.frequency.setValueAtTime(p.pinkFreq, t); pinkLp.Q.value = 0.6;
    const pinkGain = c.createGain();
    pinkGain.gain.setValueAtTime(p.pinkGain, t);
    pinkSrc.connect(pinkLp); pinkLp.connect(pinkGain); pinkGain.connect(bus);

    // 3. 雨夜帐篷细雨粉红沙沙层（仅 rain 模式淡入）
    const rainSrc = c.createBufferSource();
    rainSrc.buffer = loopPinkBuf; rainSrc.loop = true;
    const rainBp = c.createBiquadFilter();
    rainBp.type = 'bandpass'; rainBp.frequency.value = 1750; rainBp.Q.value = 0.72;
    const rainGain = c.createGain();
    rainGain.gain.setValueAtTime(p.rainGain, t);
    rainSrc.connect(rainBp); rainBp.connect(rainGain); rainGain.connect(bus);

    rumbleSrc.start(t, Math.random() * 2);
    pinkSrc.start(t, Math.random() * 2);
    rainSrc.start(t, Math.random() * 2);
    lfo.start(t);

    fireNodes = { bus, rumbleSrc, rumbleLp, rumbleGain, lfo, lfoGain, pinkSrc, pinkLp, pinkGain, rainSrc, rainBp, rainGain };
  }

  function fireAmbientUpdate(mode = 'pine', pinkLevel = 1, heat = 0.72) {
    if (fireActive) fireActive = { mode, pinkLevel, heat };
    if (!fireNodes || !ctx || !isCtxRunning(ctx)) return;
    const t = ctx.currentTime;
    const p = fireAmbientParams(mode, pinkLevel, heat);
    fireNodes.rumbleLp.frequency.setTargetAtTime(p.rumbleFreq, t, 0.18);
    fireNodes.rumbleGain.gain.setTargetAtTime(p.rumbleGain, t, 0.18);
    fireNodes.pinkLp.frequency.setTargetAtTime(p.pinkFreq, t, 0.18);
    fireNodes.pinkGain.gain.setTargetAtTime(p.pinkGain, t, 0.18);
    fireNodes.rainGain.gain.setTargetAtTime(p.rainGain, t, 0.22);
  }

  function fireAmbientStop() {
    fireActive = null;
    if (!fireNodes) return;
    const n = fireNodes;
    fireNodes = null;
    const cleanup = () => teardownNodes(
      [n.rumbleSrc, n.pinkSrc, n.rainSrc, n.lfo],
      [n.rumbleSrc, n.rumbleLp, n.rumbleGain, n.lfo, n.lfoGain, n.pinkSrc, n.pinkLp, n.pinkGain, n.rainSrc, n.rainBp, n.rainGain, n.bus]
    );
    if (!ctx || !isCtxRunning(ctx)) { cleanup(); return; }
    const t = ctx.currentTime;
    try {
      holdParam(n.bus.gain, t);
      n.bus.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    } catch (_) {}
    setTimeout(cleanup, 240);
  }

  // 柴火燃烧噼啪爆裂声（5 种木柴专属音色）
  function fireCrackle(mode = 'pine', intensity = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.86 + Math.random() * 0.28;
    const iv = Math.max(0.35, Math.min(1.5, intensity));

    if (mode === 'oak') {
      // 橡木：厚实中低频木纤维开裂「咔哒」声
      noiseBurst(whiteBuf, { dur: 0.011, type: 'bandpass', freq: 2100 * j, freqEnd: 980, q: 2.8, gain: 0.42 * iv, attack: 0.0004, pan });
      noiseBurst(pinkBuf, { delay: 0.003, dur: 0.036, type: 'bandpass', freq: 620 * j, freqEnd: 290, q: 1.8, gain: 0.34 * iv, attack: 0.001, pan });
      if (Math.random() < 0.45) {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(240 * j, t); osc.frequency.exponentialRampToValueAtTime(110, t + 0.032);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.18 * iv, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.04);
      }
      return;
    }

    if (mode === 'bamboo') {
      // 竹炭/果木：清亮空灵的竹节爆裂「噼里啪啦」双连脆响
      const pops = Math.random() < 0.55 ? 2 : 1;
      for (let i = 0; i < pops; i++) {
        const d = i * (0.018 + Math.random() * 0.022);
        const p2 = Math.max(-0.75, Math.min(0.75, pan + (Math.random() - 0.5) * 0.32));
        noiseBurst(whiteBuf, { delay: d, dur: 0.009, type: 'bandpass', freq: (4200 + Math.random() * 2400) * j, freqEnd: 2100, q: 3.4, gain: 0.50 * iv, attack: 0.0003, pan: p2 });
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime((1350 + Math.random() * 680) * j, t + d); osc.frequency.exponentialRampToValueAtTime(520, t + d + 0.018);
        g.gain.setValueAtTime(0.0001, t + d); g.gain.linearRampToValueAtTime(0.22 * iv, t + d + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.022);
        osc.connect(g); g.connect(outNode(p2)); osc.start(t + d); osc.stop(t + d + 0.026);
      }
      return;
    }

    if (mode === 'rain') {
      // 雨夜备长炭：细腻清脆的小炭星「哔」声
      noiseBurst(whiteBuf, { dur: 0.007, type: 'bandpass', freq: (3600 + Math.random() * 2600) * j, freqEnd: 1900, q: 3.8, gain: 0.34 * iv, attack: 0.0003, pan });
      noiseBurst(pinkBuf, { delay: 0.002, dur: 0.018, type: 'bandpass', freq: 1150 * j, q: 2.0, gain: 0.18 * iv, attack: 0.001, pan });
      return;
    }

    if (mode === 'pink') {
      // 极简助眠粉红火毯：轻柔远距离微弱暖炭轻响，绝不惊醒
      noiseBurst(whiteBuf, { dur: 0.008, type: 'bandpass', freq: (1850 + Math.random() * 1100) * j, freqEnd: 920, q: 2.2, gain: 0.18 * iv, attack: 0.0006, pan });
      noiseBurst(pinkBuf, { dur: 0.022, type: 'lowpass', freq: 720, q: 0.9, gain: 0.14 * iv, attack: 0.002, pan });
      return;
    }

    // 默认 'pine' 露营松木：超解压松脂「噼啪!」清脆微爆 + 温暖木腔尾韵
    const bursts = Math.random() < 0.4 ? 2 : 1;
    for (let i = 0; i < bursts; i++) {
      const d = i * (0.012 + Math.random() * 0.024);
      const f = (3000 + Math.random() * 3600) * j;
      noiseBurst(whiteBuf, { delay: d, dur: 0.009 + Math.random() * 0.007, type: 'bandpass', freq: f, freqEnd: f * 0.52, q: 3.0 + Math.random() * 1.8, gain: (0.48 - i * 0.12) * iv, attack: 0.0003, pan: pan + (Math.random() - 0.5) * 0.28 });
    }
    noiseBurst(pinkBuf, { dur: 0.024, type: 'bandpass', freq: 920 * j, freqEnd: 460, q: 1.6, gain: 0.24 * iv, attack: 0.0008, pan });
  }

  // 添块干木柴落入火堆的沉稳「咚咔」+ 火星溅裂
  function fireWoodDrop(mode = 'pine', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165 + Math.random() * 25, t);
    osc.frequency.exponentialRampToValueAtTime(62, t + 0.085);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.42, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.12);

    noiseBurst(pinkBuf, { dur: 0.065, type: 'bandpass', freq: 520, freqEnd: 240, q: 1.4, gain: 0.44, attack: 0.002, pan });
    for (let i = 0; i < 4; i++) {
      scheduleSfx(() => fireCrackle(mode, 0.9 + Math.random() * 0.4, pan + (Math.random() - 0.5) * 0.5), 40 + i * 55);
    }
    vibe(14);
  }

  // 轻吹鼓火「呼——」暖风扫过炭床
  function fireBlow(mode = 'pine', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    noiseBurst(pinkBuf, { dur: 0.78, type: 'bandpass', freq: 340, freqEnd: 1080, q: 1.25, gain: 0.40, attack: 0.16, pan });
    noiseBurst(pinkBuf, { delay: 0.22, dur: 0.65, type: 'lowpass', freq: 720, freqEnd: 260, q: 0.8, gain: 0.26, attack: 0.12, pan });
    for (let i = 0; i < 5; i++) {
      scheduleSfx(() => fireCrackle(mode, 0.8 + Math.random() * 0.45, (Math.random() - 0.5) * 0.7), 160 + i * 95);
    }
    vibe(8);
  }

  // 撒松针 / 爆火星连环噼啪声
  function fireSparkBurst(mode = 'pine', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    noiseBurst(pinkBuf, { dur: 0.24, type: 'bandpass', freq: 2400, freqEnd: 1200, q: 1.2, gain: 0.28, attack: 0.015, pan });
    for (let i = 0; i < 9; i++) {
      scheduleSfx(() => {
        fireCrackle(mode === 'pink' ? 'pine' : mode, 0.72 + Math.random() * 0.62, Math.max(-0.75, Math.min(0.75, pan + (Math.random() - 0.5) * 0.95)));
      }, 25 + i * (45 + Math.random() * 35));
    }
    vibe(12);
  }

  // 14. V2.0 新增 5 大物理拟真 ASMR 音效（削果皮 / 破壁榨汁机 / 碗沿敲鸡蛋 / 捏碎干果壳 / 立体声摇铃）
  let lastPeelT = 0;
  function peelStroke(kind = 'apple', spd = 8, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastPeelT < 42) return;
    lastPeelT = now;
    const j = 0.90 + Math.random() * 0.22;
    const intensity = Math.min(1.25, 0.45 + spd * 0.04);
    const freqMap = { apple: 2650, carrot: 3350, potato: 2150, cucumber: 3050 };
    const baseF = (freqMap[kind] || 2700) * j;
    // 刀刃顺果皮纤维削过的清脆「沙沙滋啦」声
    noiseBurst(whiteBuf, { dur: 0.055, type: 'bandpass', freq: baseF, freqEnd: baseF * 0.72, q: 2.4, gain: 0.36 * intensity, attack: 0.005, pan });
    noiseBurst(pinkBuf, { dur: 0.068, type: 'bandpass', freq: baseF * 0.42, freqEnd: baseF * 0.30, q: 1.5, gain: 0.28 * intensity, attack: 0.006, pan });
  }

  function peelStripSnap(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 3800, freqEnd: 1900, q: 2.8, gain: 0.40, attack: 0.0005, pan });
    vibe(8);
  }

  // 破壁榨汁机：投料咚噗 / 碎冰咔啦 / 高速旋涡马达 / 倒奶昔咕噜
  let blenderNodes = null;
  function blenderDrop(isIce = false, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.16;
    if (isIce) {
      glassClink(1.25 * j, pan);
      noiseBurst(whiteBuf, { delay: 0.015, dur: 0.024, type: 'bandpass', freq: 4400 * j, q: 3.4, gain: 0.32, attack: 0.0006, pan });
    } else {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220 * j, t);
      osc.frequency.exponentialRampToValueAtTime(480 * j, t + 0.055);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.32, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.08);
      noiseBurst(pinkBuf, { delay: 0.01, dur: 0.045, type: 'bandpass', freq: 920 * j, q: 1.6, gain: 0.24, attack: 0.003, pan });
    }
    vibe(7);
  }

  function blenderMotorStart(iceCount = 0) {
    const c = ensure(); if (!c || muted) return;
    ensureLoopPink(c);
    if (blenderNodes) {
      blenderMotorUpdate(iceCount);
      return;
    }
    const t = c.currentTime;
    const bus = c.createGain();
    bus.gain.setValueAtTime(0.0001, t);
    bus.gain.linearRampToValueAtTime(0.82, t + 0.22);
    bus.connect(comp);

    // 柔顺破壁刀头旋涡音（不会刺耳，温暖圆润的机械低鸣）
    const osc = c.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(92, t);
    osc.frequency.exponentialRampToValueAtTime(168, t + 0.35);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 340; lp.Q.value = 1.6;
    const og = c.createGain(); og.gain.value = 0.24;
    osc.connect(lp); lp.connect(og); og.connect(bus);

    // 液体旋涡粉红湍流声
    const swirl = c.createBufferSource();
    swirl.buffer = loopPinkBuf; swirl.loop = true;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 780 + Math.min(6, iceCount) * 85; bp.Q.value = 0.85;
    const sg = c.createGain(); sg.gain.value = 0.34;
    swirl.connect(bp); bp.connect(sg); sg.connect(bus);

    osc.start(t); swirl.start(t, Math.random() * 2);
    blenderNodes = { bus, osc, lp, og, swirl, bp, sg };
  }

  function blenderMotorUpdate(iceCount = 0) {
    if (!blenderNodes || !ctx || !isCtxRunning(ctx)) return;
    const t = ctx.currentTime;
    blenderNodes.bp.frequency.setTargetAtTime(760 + Math.min(8, iceCount) * 95, t, 0.12);
    if (iceCount > 0 && Math.random() < 0.42) {
      noiseBurst(whiteBuf, { dur: 0.016, type: 'bandpass', freq: 3400 + Math.random() * 2800, freqEnd: 1400, q: 2.5, gain: 0.44, attack: 0.0005, pan: (Math.random() - 0.5) * 0.5 });
    }
  }

  function blenderMotorStop() {
    if (!blenderNodes) return;
    const n = blenderNodes;
    blenderNodes = null;
    const cleanup = () => teardownNodes(
      [n.osc, n.swirl],
      [n.osc, n.lp, n.og, n.swirl, n.bp, n.sg, n.bus]
    );
    if (!ctx || !isCtxRunning(ctx)) { cleanup(); return; }
    const t = ctx.currentTime;
    try {
      holdParam(n.osc.frequency, t, 20);
      n.osc.frequency.exponentialRampToValueAtTime(55, t + 0.22);
      holdParam(n.bus.gain, t);
      n.bus.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    } catch (_) {}
    setTimeout(cleanup, 280);
  }

  function blenderPour(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    noiseBurst(pinkBuf, { dur: 0.62, type: 'bandpass', freq: 480, freqEnd: 1180, q: 2.1, gain: 0.38, attack: 0.06, pan });
    for (let i = 0; i < 6; i++) {
      const d = i * 0.095 + Math.random() * 0.025;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      const bf = 260 + i * 48 + Math.random() * 45;
      osc.frequency.setValueAtTime(bf * 0.78, t + d);
      osc.frequency.exponentialRampToValueAtTime(bf * 1.65, t + d + 0.065);
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.linearRampToValueAtTime(0.22, t + d + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.075);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t + d); osc.stop(t + d + 0.08);
    }
  }

  // 碗沿敲鸡蛋：脆壳咔嗒磕裂 + 掰壳蛋黄滑落噗通 + 打蛋器搅打
  function eggTap(stage = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.94 + Math.random() * 0.12;
    // 陶瓷碗沿清脆敲击瞬态 + 空心蛋壳脆裂
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime((1480 - stage * 180) * j, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.032);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.42, t + 0.0012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.042);

    const crackHits = stage >= 2 ? 3 : 1;
    for (let i = 0; i < crackHits; i++) {
      noiseBurst(whiteBuf, { delay: i * 0.014, dur: 0.015, type: 'bandpass', freq: (3600 + i * 650) * j, freqEnd: 1650, q: 3.1, gain: 0.44 - i * 0.08, attack: 0.0004, pan });
    }
    vibe(10);
  }

  function eggSplitDrop(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 1. 蛋壳两半清脆掰裂声
    for (let i = 0; i < 3; i++) {
      noiseBurst(whiteBuf, { delay: i * 0.018, dur: 0.016, type: 'bandpass', freq: 3800 + Math.random() * 1800, freqEnd: 1700, q: 2.8, gain: 0.40, attack: 0.0005, pan: pan + (i - 1) * 0.15 });
    }
    // 2. 饱满蛋黄与清亮蛋清「噗通」滑进碗里的温润水润音
    const d = 0.095;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, t + d);
    osc.frequency.exponentialRampToValueAtTime(440, t + d + 0.06);
    osc.frequency.exponentialRampToValueAtTime(175, t + d + 0.13);
    g.gain.setValueAtTime(0.0001, t + d);
    g.gain.linearRampToValueAtTime(0.36, t + d + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.14);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t + d); osc.stop(t + d + 0.15);
    noiseBurst(pinkBuf, { delay: d, dur: 0.09, type: 'bandpass', freq: 720, freqEnd: 380, q: 1.4, gain: 0.28, attack: 0.008, pan });
    vibe(12);
  }

  // 筷子在粗陶碗里快速搅打蛋液：双竹筷轻敲瓷壁「哒哒哒」+ 粘滑生蛋液湿润甩动「哗啦噗叽」+ 后期绵密泡沫细嘶！
  let lastWhiskT = 0;
  let whiskBeatIdx = 0;
  function eggWhisk(spd = 10, pan = 0, mixProg = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    // 越快搅打，筷子敲瓷碗频率越密集（58ms ~ 95ms）
    const minGap = Math.max(54, 96 - Math.min(40, spd * 1.4));
    if (now - lastWhiskT < minGap) return;
    lastWhiskT = now;
    whiskBeatIdx++;

    const t = c.currentTime;
    const iv = Math.min(1.25, 0.52 + spd * 0.032);
    const mp = Math.max(0, Math.min(1, mixProg));
    const j = 0.90 + Math.random() * 0.20;
    const dest = outNode(pan);

    // 1. 标志性双筷尖敲刮瓷盘底与瓷壁的清脆温润「哒-哒」声（非金属正弦，带粗陶腔体泛音！）
    const hits = (spd > 9 && whiskBeatIdx % 2 === 0) ? [0, 0.024] : [0];
    hits.forEach((d, hi) => {
      const fBase = (hi === 0 ? 1560 : 2180) * (0.92 + Math.random() * 0.16);
      // 粗陶釉面微共鸣体
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(fBase, t + d);
      osc.frequency.exponentialRampToValueAtTime(fBase * 0.78, t + d + 0.022);
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.linearRampToValueAtTime((hi === 0 ? 0.16 : 0.11) * iv, t + d + 0.0008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.026);
      osc.connect(g); g.connect(dest); osc.start(t + d); osc.stop(t + d + 0.032);
      // 竹筷木质轻磕瞬态
      noiseBurst(whiteBuf, {
        delay: d, dur: 0.009, type: 'bandpass',
        freq: (3100 + hi * 750) * j, freqEnd: 1700, q: 3.4,
        gain: (hi === 0 ? 0.34 : 0.22) * iv, attack: 0.0003, pan,
      });
    });

    // 2. 粘滑生蛋液被筷子甩起拍打盘壁的湿润「哗啦噗叽」液体声（随打散进度逐渐变轻盈绵密！）
    const sloshFreq = (680 + mp * 440) * j;
    noiseBurst(pinkBuf, {
      dur: 0.072, type: 'bandpass',
      freq: sloshFreq, freqEnd: sloshFreq * 1.48, q: 1.8,
      gain: (0.34 - mp * 0.06) * iv, attack: 0.006, pan,
    });
    // 早期蛋白黏液拉扯湿润微「噗叽」气泡音
    if (Math.random() < (0.58 - mp * 0.22)) {
      const bo = c.createOscillator(), bg = c.createGain();
      bo.type = 'sine';
      const bf = 310 + Math.random() * 240;
      bo.frequency.setValueAtTime(bf, t + 0.008);
      bo.frequency.exponentialRampToValueAtTime(bf * 2.1, t + 0.030);
      bg.gain.setValueAtTime(0.0001, t + 0.008);
      bg.gain.linearRampToValueAtTime(0.08 * iv, t + 0.014);
      bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.034);
      bo.connect(bg); bg.connect(dest); bo.start(t + 0.008); bo.stop(t + 0.038);
    }

    // 3. 中后期打起绵密金黄蛋液细泡后的轻盈「嚓哗哗」发泡空气感
    if (mp > 0.35) {
      noiseBurst(whiteBuf, {
        delay: 0.005, dur: 0.055, type: 'highpass',
        freq: 3500 * j, q: 1.0,
        gain: 0.14 * mp * iv, attack: 0.008, pan,
      });
    }
    vibe(3);
  }

  // 捏碎干果壳：4 种干果截然不同的物理声学模型（纸皮核桃木壳连脆 / 开心果瓷质高音清脆 / 夏威夷果厚壳重炮爆裂 / 糖炒板栗柔韧革壳撕噗）
  let lastStrainT = 0;
  function nutStrain(kind = 'walnut', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastStrainT < 82) return;
    lastStrainT = now;
    const j = 0.90 + Math.random() * 0.20;
    if (kind === 'pistachio') {
      // 开心果：薄瓷硬壳高频细微「咔哒-叮」预裂
      noiseBurst(whiteBuf, { dur: 0.011, type: 'bandpass', freq: 4400 * j, freqEnd: 2900, q: 5.5, gain: 0.24, attack: 0.0004, pan });
    } else if (kind === 'macadamia') {
      // 夏威夷果：超硬厚壳承压低频「咯吱—闷响」
      noiseBurst(pinkBuf,  { dur: 0.028, type: 'bandpass', freq: 620 * j, freqEnd: 380, q: 3.4, gain: 0.34, attack: 0.002, pan });
      noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 2100 * j, q: 4.0, gain: 0.20, attack: 0.001, pan });
    } else if (kind === 'chestnut') {
      // 糖炒板栗：韧性纤维革壳揉捏「沙嚓—噗」摩擦声
      noiseBurst(pinkBuf,  { dur: 0.036, type: 'bandpass', freq: 1180 * j, freqEnd: 740, q: 1.6, gain: 0.28, attack: 0.004, pan });
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 2450 * j, q: 1.8, gain: 0.14, attack: 0.003, pan });
    } else {
      // 纸皮核桃：干木皱壳多点细微「咯吱咯吱」木纹挤压声
      noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 1750 * j, freqEnd: 1120, q: 3.4, gain: 0.28, attack: 0.0008, pan });
      noiseBurst(pinkBuf,  { dur: 0.024, type: 'bandpass', freq: 860 * j, q: 2.6, gain: 0.20, attack: 0.001, pan });
    }
  }

  function nutCrack(kind = 'walnut', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.16;

    if (kind === 'pistachio') {
      // 1. 开口开心果：薄如瓷片的高音清脆「啪叮!」单发利落脆弹 + 轻薄半壳清亮跳盘
      [2550 * j, 4750 * j].forEach((f, idx) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.88, t + 0.026);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.30 : 0.20, t + 0.0006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.044);
      });
      noiseBurst(whiteBuf, { dur: 0.012, type: 'highpass', freq: 3800 * j, q: 1.8, gain: 0.64, attack: 0.0002, pan });
      for (let i = 0; i < 2; i++) {
        scheduleSfx(() => {
          noiseBurst(whiteBuf, { dur: 0.009, type: 'bandpass', freq: 4400 + Math.random() * 1400, q: 4.5, gain: 0.24, attack: 0.0003, pan: pan + (i === 0 ? -0.3 : 0.3) });
        }, 72 + i * 48);
      }
      vibe(11);
      return;
    }

    if (kind === 'macadamia') {
      // 2. 夏威夷果：极厚实高密度球壳蓄能骤爆「嘣咔!!」低沉重炮爆裂 + 厚重双半壳砸盘闷响
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(210 * j, t);
      osc.frequency.exponentialRampToValueAtTime(58, t + 0.075);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.82, t + 0.001);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.105);
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 3450 * j, freqEnd: 1150, q: 1.5, gain: 0.86, attack: 0.0002, pan });
      noiseBurst(pinkBuf,  { delay: 0.004, dur: 0.048, type: 'lowpass', freq: 920 * j, q: 1.2, gain: 0.68, attack: 0.0005, pan });
      // 厚壳重砸实木盘「咚-嗒」
      for (let i = 0; i < 2; i++) {
        scheduleSfx(() => {
          noiseBurst(pinkBuf, { dur: 0.024, type: 'bandpass', freq: 720 + i * 260, q: 2.2, gain: 0.34, attack: 0.0008, pan: pan + (i === 0 ? -0.35 : 0.35) });
        }, 115 + i * 65);
      }
      vibe(26);
      return;
    }

    if (kind === 'chestnut') {
      // 3. 糖炒板栗：韧性烤焦革质壳「嘶噗—咔」纤维撕开 + 中空暖壳柔噗声（无瓷片叮声！）
      noiseBurst(pinkBuf,  { dur: 0.048, type: 'bandpass', freq: 1450 * j, freqEnd: 580, q: 1.2, gain: 0.58, attack: 0.002, pan });
      noiseBurst(whiteBuf, { delay: 0.006, dur: 0.034, type: 'bandpass', freq: 2350 * j, freqEnd: 1200, q: 1.4, gain: 0.42, attack: 0.002, pan });
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360 * j, t + 0.004);
      osc.frequency.exponentialRampToValueAtTime(165, t + 0.052);
      g.gain.setValueAtTime(0.0001, t + 0.004);
      g.gain.linearRampToValueAtTime(0.42, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.068);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t + 0.004); osc.stop(t + 0.075);
      vibe(13);
      return;
    }

    // 4. 纸皮核桃（walnut）：标志性空腔干木皱壳连环「咔啦咔嚓—嘎嘣!」+ 多片木壳滚动碰撞
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(310 * j, t);
    osc.frequency.exponentialRampToValueAtTime(112, t + 0.046);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.56, t + 0.0012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.058);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.065);
    [0, 0.011, 0.025, 0.042].forEach((d, idx) => {
      noiseBurst(whiteBuf, {
        delay: d, dur: 0.017, type: 'bandpass',
        freq: (2750 - idx * 340) * j, freqEnd: 920, q: 2.3,
        gain: 0.72 - idx * 0.14, attack: 0.0003, pan: Math.max(-0.85, Math.min(0.85, pan + (idx - 1.5) * 0.16)),
      });
    });
    for (let i = 0; i < 4; i++) {
      scheduleSfx(() => {
        noiseBurst(whiteBuf, { dur: 0.012, type: 'bandpass', freq: 1850 + Math.random() * 950, q: 2.6, gain: 0.24, attack: 0.0005, pan: pan + (Math.random() - 0.5) * 0.55 });
      }, 90 + i * 46);
    }
    vibe(19);
  }

  function nutKernelPop(pan = 0) {
    pop(1.05, pan, false);
  }

  // 清脆立体摇铃：真实多谐波金属 / 硼硅玻璃风铃 / 拨浪鼓物理模态合成
  function bellRing(kind = 'glass', energy = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const e = Math.max(0.25, Math.min(1.4, energy));
    const dest = outNode(pan);

    if (kind === 'nutshell') {
      // 天然果壳摇铃（9 款干果壳/猴面包果壳/非洲果壳串联碰撞）：空腔木质连串「咔哒哒咕噜—」治愈雨声瀑布感！
      const count = Math.min(11, Math.max(5, Math.round(5 + e * 5)));
      for (let i = 0; i < count; i++) {
        const d = i * (0.016 + Math.random() * 0.024) + Math.random() * 0.015;
        const pPan = Math.max(-0.8, Math.min(0.8, pan + (Math.random() - 0.5) * 0.65));
        const destI = outNode(pPan);
        // 每颗中空干果壳独特的空腔木质共鸣频率（780Hz ~ 2250Hz 错落分布）
        const f1 = 760 + Math.random() * 1180;
        const f2 = f1 * (1.58 + Math.random() * 0.34);
        const vol = (0.14 + Math.random() * 0.12) * e * (1 - i * 0.045);
        [f1, f2].forEach((ff, hi) => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = hi === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(ff * 1.08, t + d);
          osc.frequency.exponentialRampToValueAtTime(ff * 0.94, t + d + 0.036);
          g.gain.setValueAtTime(0.0001, t + d);
          g.gain.linearRampToValueAtTime(hi === 0 ? vol : vol * 0.45, t + d + 0.0012);
          g.gain.exponentialRampToValueAtTime(0.0001, t + d + (hi === 0 ? 0.048 : 0.030));
          osc.connect(g); g.connect(destI);
          osc.start(t + d); osc.stop(t + d + 0.056);
        });
        // 干硬果壳外壁轻磕木质瞬态
        noiseBurst(whiteBuf, {
          delay: d, dur: 0.009, type: 'bandpass',
          freq: 2100 + Math.random() * 1450, q: 3.2,
          gain: vol * 1.45, attack: 0.0003, pan: pPan,
        });
      }
      vibe(7);
      return;
    }

    if (kind === 'seashell') {
      // 天然贝壳风铃（珍珠母贝片 + 扇贝）：海风轻拂下薄脆珠贝「叮嗒叮铃—」清冽细碎瓷玉碰撞声！
      const count = Math.min(10, Math.max(5, Math.round(5 + e * 4.5)));
      for (let i = 0; i < count; i++) {
        const d = i * (0.022 + Math.random() * 0.032);
        const pPan = Math.max(-0.8, Math.min(0.8, pan + (Math.random() - 0.5) * 0.72));
        const destI = outNode(pPan);
        const f = 2750 + Math.random() * 3100;
        const vol = (0.11 + Math.random() * 0.08) * e * (1 - i * 0.05);
        // 轻薄珍珠母贝片高频瓷玉泛音（短促清透不刺耳）
        [1, 1.86].forEach((mul, hi) => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f * mul, t + d);
          g.gain.setValueAtTime(0.0001, t + d);
          g.gain.linearRampToValueAtTime(hi === 0 ? vol : vol * 0.35, t + d + 0.001);
          g.gain.exponentialRampToValueAtTime(0.0001, t + d + (hi === 0 ? 0.14 : 0.07));
          osc.connect(g); g.connect(destI);
          osc.start(t + d); osc.stop(t + d + 0.16);
        });
        noiseBurst(whiteBuf, {
          delay: d, dur: 0.008, type: 'highpass',
          freq: 4600, q: 1.8, gain: vol * 0.9, attack: 0.0003, pan: pPan,
        });
      }
      vibe(5);
      return;
    }

    if (kind === 'rattle') {
      // 传统木柄拨浪鼓：双面皮鼓清脆「咚嗒!」+ 滚珠弹打
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      const bf = 260 + Math.random() * 35;
      osc.frequency.setValueAtTime(bf * 1.45, t);
      osc.frequency.exponentialRampToValueAtTime(bf, t + 0.045);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.45 * e, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      osc.connect(g); g.connect(dest); osc.start(t); osc.stop(t + 0.14);
      noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 2400, q: 2.2, gain: 0.34 * e, attack: 0.0005, pan });
      vibe(8);
      return;
    }

    if (kind === 'sleigh') {
      // 圣诞串铃：多颗高频银色小铜珠清脆摇响「叮铃铃铃」
      for (let i = 0; i < 4; i++) {
        const d = i * (0.016 + Math.random() * 0.018);
        const f = 2650 + Math.random() * 2400;
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(f, t + d);
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.linearRampToValueAtTime(0.14 * e, t + d + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.28 + Math.random() * 0.16);
        osc.connect(g); g.connect(outNode(Math.max(-0.75, Math.min(0.75, pan + (Math.random() - 0.5) * 0.35))));
        osc.start(t + d); osc.stop(t + d + 0.48);
      }
      noiseBurst(whiteBuf, { dur: 0.045, type: 'highpass', freq: 5200, q: 1.2, gain: 0.16 * e, attack: 0.002, pan });
      return;
    }

    // 真实钟铃非整数倍泛音阵列（玻璃风铃 / 复古黄铜手铃 / 招财金铃铛）
    const presets = {
      glass: { base: 1480, ratios: [1, 2.756, 5.404], gains: [0.24, 0.13, 0.06], decay: 1.45 },
      brass: { base: 880,  ratios: [1, 2.0, 2.98, 4.16], gains: [0.26, 0.16, 0.10, 0.05], decay: 1.25 },
      gold:  { base: 1960, ratios: [1, 2.38, 3.85], gains: [0.22, 0.12, 0.05], decay: 0.95 },
    };
    const p = presets[kind] || presets.glass;
    const detune = 0.985 + Math.random() * 0.03;

    p.ratios.forEach((r, i) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.base * r * detune, t);
      const dur = p.decay / (1 + i * 0.55);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(p.gains[i] * e, t + 0.0025);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(dest);
      osc.start(t); osc.stop(t + dur + 0.04);
    });
    // 铃舌轻碰瞬态清脆音
    noiseBurst(whiteBuf, { dur: 0.010, type: 'bandpass', freq: p.base * 2.8, q: 4.0, gain: 0.22 * e, attack: 0.0004, pan });
    vibe(6);
  }

  // 14c. 掰粉笔 & 掰树枝 物理 ASMR 拟音（弯曲纤维吱嘎 + 干脆折断爆响 + 落地弹跳声）
  function stickBend(kind = 'chalk', tension = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.90 + Math.random() * 0.20;
    const t = Math.max(0.1, Math.min(1, tension));
    if (kind === 'twig' || kind === 'bamboo') {
      // 干枯木纤维受力拉扯细微「吱嘎—咔」预裂声
      noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: (1450 + t * 1800) * j, q: 4.5, gain: 0.12 + t * 0.16, attack: 0.001, pan });
      noiseBurst(pinkBuf, { dur: 0.026, type: 'bandpass', freq: (520 + t * 340) * j, q: 2.8, gain: 0.14 * t, attack: 0.002, pan });
    } else {
      // 干粉笔微粉摩擦 + 内部微裂纹轻响
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: (3200 + t * 1200) * j, q: 3.2, gain: 0.08 + t * 0.10, attack: 0.002, pan });
    }
  }

  function stickSnap(kind = 'chalk', scale = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.88 + Math.random() * 0.24;
    const sc = Math.max(0.55, Math.min(1.25, scale));
    const pitchLift = 1 / Math.pow(sc, 0.42); // 越短的粉笔/树枝，掰断音调越清脆高亢！

    if (kind === 'twig') {
      // 干枯松枝：短促脆烈木纤维崩断「咔嚓啪!」+ 碎裂次级木丝拉断声
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 2450 * pitchLift * j, freqEnd: 920, q: 1.8, gain: 0.72, attack: 0.0003, pan });
      noiseBurst(pinkBuf,  { dur: 0.036, type: 'bandpass', freq: 720 * pitchLift * j, freqEnd: 280, q: 1.5, gain: 0.62, attack: 0.0004, pan });
      // 木丝残裂微噼啪 2~3 声
      for (let i = 0; i < 3; i++) {
        const d = 0.012 + i * (0.010 + Math.random() * 0.011);
        noiseBurst(whiteBuf, { delay: d, dur: 0.011, type: 'bandpass', freq: (2800 + Math.random() * 1900) * pitchLift, q: 3.2, gain: 0.28 / (i + 1), attack: 0.0004, pan: Math.max(-0.8, Math.min(0.8, pan + (Math.random() - 0.5) * 0.35)) });
      }
      vibe(18);
    } else if (kind === 'bamboo') {
      // 干脆枯竹：标志性中空竹管「啪咚!」清冽共鸣脆爆！
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle';
      const bf = 690 * pitchLift * j;
      osc.frequency.setValueAtTime(bf * 1.28, t);
      osc.frequency.exponentialRampToValueAtTime(bf, t + 0.055);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.32, t + 0.0015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.10);
      noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 3400 * pitchLift * j, freqEnd: 1500, q: 2.2, gain: 0.68, attack: 0.0003, pan });
      vibe(16);
    } else {
      // 干脆白/彩粉笔：高脆度石膏瓷质「咔嗒!」利落折断 + 细微粉尘沙雾 + 半截落桌轻磕！
      [1820 * pitchLift * j, 3380 * pitchLift * j].forEach((f, idx) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.84, t + 0.028);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.26 : 0.16, t + 0.0008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.042);
      });
      noiseBurst(whiteBuf, { dur: 0.016, type: 'bandpass', freq: 4100 * pitchLift * j, freqEnd: 1950, q: 2.4, gain: 0.66, attack: 0.0003, pan });
      // 细腻粉笔灰轻扬沙沙声
      noiseBurst(pinkBuf,  { delay: 0.008, dur: 0.065, type: 'highpass', freq: 3600, q: 0.9, gain: 0.14, attack: 0.006, pan });
      // 断笔轻落木台微磕声
      noiseBurst(whiteBuf, { delay: 0.11, dur: 0.012, type: 'bandpass', freq: 2600 * pitchLift, q: 3.4, gain: 0.18, attack: 0.0005, pan: pan * 0.6 });
      vibe(14);
    }
  }

  // 14d. 古法研磨工坊 ASMR 拟音（陶瓷研磨盘擦山药 / 手摇咖啡磨咔嚓磨豆 / 粗陶擂钵磨黑芝麻与抹茶）
  function grindStroke(grinder = 'plate', item = 'yam', speed = 1, progress = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.88 + Math.random() * 0.24;
    const sp = Math.max(0.45, Math.min(1.8, speed));
    const fine = Math.max(0, Math.min(1, progress)); // 越细腻颗粒爆裂越少、顺滑沙沙越多

    if (grinder === 'mill') {
      // 复古黄铜手摇磨豆机：金属钢磨盘棘轮摩擦 + 烘焙咖啡豆/坚果「咔嘣咔嚓」碎豆连响！
      noiseBurst(pinkBuf, { dur: 0.055, type: 'bandpass', freq: 460 * j, freqEnd: 320, q: 1.8, gain: 0.24 * Math.min(1.2, sp), attack: 0.004, pan });
      if (item === 'coffee' || item === 'sesame') {
        const crunches = Math.random() < (0.82 - fine * 0.42) ? (item === 'coffee' ? 2 : 3) : 1;
        for (let i = 0; i < crunches; i++) {
          const d = i * (0.014 + Math.random() * 0.016);
          const f = (item === 'coffee' ? 2150 : 3200) * (0.85 + Math.random() * 0.35);
          noiseBurst(whiteBuf, { delay: d, dur: 0.014, type: 'bandpass', freq: f, freqEnd: f * 0.52, q: 2.6, gain: (0.34 - fine * 0.14) * Math.min(1.2, sp), attack: 0.0004, pan: Math.max(-0.8, Math.min(0.8, pan + (Math.random() - 0.5) * 0.25)) });
        }
      } else if (item === 'yam') {
        // 湿润粘滑山药过磨盘：湿沙柔滑挤压声
        noiseBurst(pinkBuf, { dur: 0.068, type: 'bandpass', freq: 980 * j, freqEnd: 620, q: 1.5, gain: 0.28, attack: 0.006, pan });
      } else {
        // 宇治干茶叶：极轻脆干叶沙沙揉碎
        noiseBurst(whiteBuf, { dur: 0.048, type: 'bandpass', freq: 3800 * j, freqEnd: 2200, q: 1.4, gain: 0.22, attack: 0.003, pan });
      }
      vibe(item === 'coffee' && fine < 0.7 ? 7 : 4);
    } else if (grinder === 'mortar') {
      // 粗陶擂钵+花椒木杵：厚重陶瓷棱纹低频共鸣「咕噜沙沙」+ 颗粒压碎脆响！
      noiseBurst(pinkBuf, { dur: 0.075, type: 'bandpass', freq: (360 + sp * 140) * j, freqEnd: 280, q: 2.2, gain: 0.34 * Math.min(1.2, sp), attack: 0.006, pan });
      if (item === 'yam') {
        // 湿滑山药泥在粗陶沟壑中搅拌「噗叽沙沙」粘稠拉丝音
        noiseBurst(pinkBuf, { dur: 0.070, type: 'bandpass', freq: 1120 * j, freqEnd: 680, q: 2.4, gain: 0.28, attack: 0.006, pan });
        if (Math.random() < 0.45) squish(0.55, pan);
      } else {
        const popFreq = item === 'coffee' ? 1950 : item === 'sesame' ? 2850 : 3650;
        noiseBurst(whiteBuf, { dur: 0.036, type: 'bandpass', freq: popFreq * j, freqEnd: popFreq * 0.6, q: 2.0, gain: (0.28 - fine * 0.12) * Math.min(1.2, sp), attack: 0.002, pan });
      }
      vibe(5);
    } else {
      // 日式陶瓷齿研磨盘：标志性瓷齿来回擦磨声！
      if (item === 'yam') {
        // 鲜山药擦陶瓷齿：极其上头的「嚓——沙噗」脆嫩纤维擦断 + 黏液滋润声！
        noiseBurst(whiteBuf, { dur: 0.056, type: 'bandpass', freq: (2150 + sp * 650) * j, freqEnd: 1350, q: 2.1, gain: 0.32 * Math.min(1.25, sp), attack: 0.003, pan });
        noiseBurst(pinkBuf,  { delay: 0.008, dur: 0.068, type: 'bandpass', freq: (760 + fine * 320) * j, freqEnd: 1180, q: 2.5, gain: 0.28 * Math.min(1.2, sp), attack: 0.006, pan });
      } else if (item === 'coffee') {
        noiseBurst(whiteBuf, { dur: 0.044, type: 'bandpass', freq: 2600 * j, freqEnd: 1200, q: 2.3, gain: 0.34, attack: 0.001, pan });
        noiseBurst(pinkBuf,  { dur: 0.050, type: 'bandpass', freq: 680 * j, q: 1.8, gain: 0.22, attack: 0.003, pan });
      } else {
        noiseBurst(whiteBuf, { dur: 0.048, type: 'bandpass', freq: (3100 + sp * 500) * j, freqEnd: 1850, q: 1.9, gain: 0.26, attack: 0.002, pan });
        noiseBurst(pinkBuf,  { dur: 0.052, type: 'bandpass', freq: 920 * j, q: 1.6, gain: 0.18, attack: 0.004, pan });
      }
      vibe(4);
    }
  }

  // 14e. 划火柴 & 香薰蜡烛（竹片/木片烛芯噼啪火星助眠 ASMR 声学引擎）
  let candleLoopNode = null;
  let candleCrackleTimer = null;
  let candleWickMode = 'bamboo';

  function matchStrike(pan = -0.25) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.16;
    // 1. 火柴头划过红磷粗砂纸的干脆颗粒摩擦「嚓——！」
    noiseBurst(whiteBuf, { dur: 0.095, type: 'bandpass', freq: 2400 * j, freqEnd: 4200 * j, q: 1.5, gain: 0.56, attack: 0.008, pan });
    noiseBurst(pinkBuf,  { dur: 0.085, type: 'bandpass', freq: 950 * j, freqEnd: 1650 * j, q: 1.8, gain: 0.34, attack: 0.006, pan });
    // 2. 硫磺火柴头轰然起火的经典「呼噗—滋滋！」爆燃起焰声
    noiseBurst(pinkBuf,  { delay: 0.075, dur: 0.24, type: 'bandpass', freq: 520 * j, freqEnd: 1450 * j, q: 0.95, gain: 0.62, attack: 0.012, pan: pan * 0.6 });
    noiseBurst(whiteBuf, { delay: 0.082, dur: 0.32, type: 'highpass', freq: 3800 * j, q: 0.9, gain: 0.32, attack: 0.016, pan: pan * 0.6 });
    // 几颗细微起火硫磺火星噼啪
    for (let i = 0; i < 4; i++) {
      const d = 0.11 + i * 0.045 + Math.random() * 0.025;
      noiseBurst(whiteBuf, { delay: d, dur: 0.009, type: 'bandpass', freq: 4400 + Math.random() * 2400, q: 3.4, gain: 0.22, attack: 0.0004, pan: pan * 0.5 });
    }
    vibe(14);
  }

  function candleSpark(wickType = 'bamboo', pan = 0, intensity = 1) {
    const c = ensure(); if (!c || muted) return;
    const iv = Math.max(0.25, Math.min(1.4, intensity));
    const j = 0.88 + Math.random() * 0.24;
    if (wickType === 'cotton') {
      // 双棉芯：极轻柔的蜡油微滋与暖风轻拂
      noiseBurst(whiteBuf, { dur: 0.016, type: 'highpass', freq: 5200 * j, q: 1.0, gain: 0.07 * iv, attack: 0.002, pan });
      return;
    }
    if (wickType === 'crosswood') {
      // 十字厚木芯：浑厚低沉的木纤维「噼啪-咔」爆裂火星（像迷你暖炉！）
      noiseBurst(whiteBuf, { dur: 0.012, type: 'bandpass', freq: 2950 * j, freqEnd: 1250, q: 2.6, gain: 0.44 * iv, attack: 0.0003, pan });
      noiseBurst(pinkBuf,  { dur: 0.022, type: 'bandpass', freq: 760 * j, q: 2.2, gain: 0.28 * iv, attack: 0.0006, pan });
      if (Math.random() < 0.45) {
        noiseBurst(whiteBuf, { delay: 0.016 + Math.random() * 0.018, dur: 0.009, type: 'bandpass', freq: 3800 * j, q: 3.2, gain: 0.26 * iv, attack: 0.0003, pan });
      }
      return;
    }
    // 竹片芯 / 卷曲雪松竹片芯（bamboo / cedar）：标志性高频清脆细密「噼里啪啦」竹纤维爆星声！
    const baseF = wickType === 'cedar' ? 4600 : 3950;
    const n = Math.random() < 0.55 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const d = i * (0.013 + Math.random() * 0.022);
      const pf = (baseF + (Math.random() - 0.5) * 1800) * j;
      noiseBurst(whiteBuf, {
        delay: d, dur: 0.008 + Math.random() * 0.006, type: 'bandpass',
        freq: pf, freqEnd: pf * 0.52, q: 3.1,
        gain: (0.36 - i * 0.09) * iv, attack: 0.00025,
        pan: Math.max(-0.75, Math.min(0.75, pan + (Math.random() - 0.5) * 0.25)),
      });
    }
    if (Math.random() < 0.40) {
      noiseBurst(pinkBuf, { dur: 0.018, type: 'bandpass', freq: 1120 * j, q: 2.4, gain: 0.16 * iv, attack: 0.0005, pan });
    }
  }

  function candleLight(wickType = 'bamboo', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 柔暖引燃烛芯「噗—呼」+ 立刻响起第一串治愈竹片噼啪声！
    noiseBurst(pinkBuf, { dur: 0.18, type: 'bandpass', freq: 420, freqEnd: 980, q: 1.0, gain: 0.42, attack: 0.015, pan });
    if (wickType !== 'cotton') {
      scheduleSfx(() => candleSpark(wickType, pan, 1.05), 110);
      scheduleSfx(() => candleSpark(wickType, pan * 0.5, 0.8), 240);
    }
    vibe(9);
  }

  function candleBlow(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 温柔吹灭烛火的轻柔气息「呼——」+ 烛芯余烬微「滋」
    noiseBurst(pinkBuf,  { dur: 0.34, type: 'bandpass', freq: 920, freqEnd: 340, q: 1.1, gain: 0.46, attack: 0.025, pan });
    noiseBurst(whiteBuf, { delay: 0.16, dur: 0.14, type: 'highpass', freq: 4200, q: 0.9, gain: 0.14, attack: 0.01, pan });
    vibe(6);
  }

  function scheduleCandleCrackle() {
    candleCrackleTimer = null;
    if (!candleLoopNode || !ctx || muted || bgSuspended || (typeof document !== 'undefined' && document.hidden) || !isCtxRunning(ctx)) return;
    const wt = candleWickMode;
    // 不同烛芯截然不同的助眠噼啪密度与音色！
    let nextMs = 340;
    if (wt === 'bamboo') {
      candleSpark('bamboo', (Math.random() - 0.5) * 0.35, 0.55 + Math.random() * 0.55);
      nextMs = 115 + Math.random() * 290;
    } else if (wt === 'cedar') {
      candleSpark('cedar', (Math.random() - 0.5) * 0.35, 0.48 + Math.random() * 0.50);
      nextMs = 140 + Math.random() * 320;
    } else if (wt === 'crosswood') {
      candleSpark('crosswood', (Math.random() - 0.5) * 0.30, 0.60 + Math.random() * 0.58);
      nextMs = 210 + Math.random() * 440;
    } else {
      if (Math.random() < 0.25) candleSpark('cotton', 0, 0.45);
      nextMs = 680 + Math.random() * 820;
    }
    candleCrackleTimer = setTimeout(scheduleCandleCrackle, nextMs);
  }

  function candleLoopStart(wickType = 'bamboo') {
    candleActive = { wickType };
    candleWickMode = wickType;
    const c = ensure(); if (!c) return;
    if (candleLoopNode) {
      candleLoopUpdate(wickType);
      return;
    }
    // 温暖极细微的蜡烛助眠暖底噪（低频暖流 + 极微弱细蜡油燃烧声，绝不吵耳！）
    const src = c.createBufferSource();
    src.buffer = pinkBuf;
    src.loop = true;
    const flt = c.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = wickType === 'crosswood' ? 320 : (wickType === 'cotton' ? 240 : 420);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, c.currentTime);
    const tgt = wickType === 'cotton' ? 0.045 : 0.075;
    g.gain.linearRampToValueAtTime(tgt, c.currentTime + 0.55);
    src.connect(flt); flt.connect(g); g.connect(outNode(0));
    src.start();
    candleLoopNode = { src, flt, g };
    clearTimeout(candleCrackleTimer); candleCrackleTimer = null;
    if (isCtxRunning(c) && !muted && !bgSuspended) {
      candleCrackleTimer = setTimeout(scheduleCandleCrackle, 180);
    }
  }

  function candleLoopUpdate(wickType = 'bamboo') {
    candleWickMode = wickType;
    if (candleActive) candleActive = { wickType };
    if (!candleLoopNode || !ctx || !isCtxRunning(ctx)) return;
    const t = ctx.currentTime;
    candleLoopNode.flt.frequency.setTargetAtTime(wickType === 'crosswood' ? 320 : (wickType === 'cotton' ? 240 : 420), t, 0.15);
    candleLoopNode.g.gain.setTargetAtTime(wickType === 'cotton' ? 0.045 : 0.075, t, 0.15);
  }

  function candleLoopStop() {
    candleActive = null;
    clearTimeout(candleCrackleTimer);
    candleCrackleTimer = null;
    if (!candleLoopNode) return;
    const node = candleLoopNode;
    candleLoopNode = null;
    const cleanup = () => teardownNodes([node.src], [node.src, node.flt, node.g]);
    if (!ctx || !isCtxRunning(ctx)) { cleanup(); return; }
    try {
      holdParam(node.g.gain, ctx.currentTime);
      node.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
    } catch (_) {}
    setTimeout(cleanup, 260);
  }

  // 14e. 治愈调色盘专属拟真 ASMR（水彩瓷盘沾水刷声 / 奶油油画膏刮刀抹声 / 矿石干粉研磨沙沙声！）
  function paletteDip(medium = 'watercolor', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.94 + Math.random() * 0.12;
    if (medium === 'watercolor') {
      // 白瓷调色盘轻脆敲击 + 饱满水珠 "啵咚" 浸润声
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540 * j, t);
      osc.frequency.exponentialRampToValueAtTime(1060 * j, t + 0.055);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.11);
      // 极轻白瓷清音
      const cl = c.createOscillator(), cg = c.createGain();
      cl.type = 'sine'; cl.frequency.setValueAtTime(2420 * j, t);
      cg.gain.setValueAtTime(0.0001, t); cg.gain.linearRampToValueAtTime(0.08, t + 0.001); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
      cl.connect(cg); cg.connect(outNode(pan)); cl.start(t); cl.stop(t + 0.075);
      noiseBurst(pinkBuf, { delay: 0.008, dur: 0.065, type: 'bandpass', freq: 1450 * j, freqEnd: 820, q: 1.8, gain: 0.16, attack: 0.004, pan });
      vibe(8);
    } else if (medium === 'paste') {
      // 厚实奶油油画膏挤出 "噗叽—滋" 绵密膏体声
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165 * j, t);
      osc.frequency.exponentialRampToValueAtTime(340 * j, t + 0.06);
      osc.frequency.exponentialRampToValueAtTime(110 * j, t + 0.13);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.22, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.15);
      noiseBurst(pinkBuf, { dur: 0.11, type: 'bandpass', freq: 720 * j, freqEnd: 1180, q: 1.6, gain: 0.24, attack: 0.012, pan });
      vibe(12);
    } else {
      // 矿石干色粉落盘轻扑 "噗沙—" + 石板轻触声
      noiseBurst(whiteBuf, { dur: 0.095, type: 'bandpass', freq: 3400 * j, freqEnd: 1850, q: 1.1, gain: 0.22, attack: 0.006, pan });
      noiseBurst(pinkBuf, { dur: 0.075, type: 'lowpass', freq: 950, q: 0.8, gain: 0.16, attack: 0.005, pan });
      vibe(9);
    }
  }

  function paletteMix(medium = 'watercolor', speed = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const spd = Math.max(0.4, Math.min(2.2, speed));
    const j = 0.92 + Math.random() * 0.16;
    if (medium === 'watercolor') {
      // 貂毛水彩笔在湿润白瓷盘里画圈晕染：柔和湿润水刷 "哗沙—涮涮"
      noiseBurst(pinkBuf, { dur: 0.09, type: 'bandpass', freq: (1180 + spd * 420) * j, freqEnd: 780 * j, q: 2.1, gain: 0.14 + spd * 0.06, attack: 0.008, pan });
      if (Math.random() < 0.35) {
        const t = c.currentTime;
        const bo = c.createOscillator(), bg = c.createGain();
        bo.type = 'sine';
        bo.frequency.setValueAtTime((680 + Math.random() * 340) * j, t);
        bo.frequency.exponentialRampToValueAtTime((1120 + Math.random() * 320) * j, t + 0.036);
        bg.gain.setValueAtTime(0.0001, t);
        bg.gain.linearRampToValueAtTime(0.065, t + 0.004);
        bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
        bo.connect(bg); bg.connect(outNode(pan)); bo.start(t); bo.stop(t + 0.05);
      }
    } else if (medium === 'paste') {
      // 不锈钢油画刮刀涂抹折叠奶油膏体：超解压厚实丝滑 "刮噗—滋抹" + 微金属刀片摩擦泛音！
      noiseBurst(pinkBuf, { dur: 0.095, type: 'bandpass', freq: (560 + spd * 310) * j, freqEnd: (880 + spd * 240) * j, q: 1.9, gain: 0.22 + spd * 0.07, attack: 0.008, pan });
      noiseBurst(whiteBuf, { dur: 0.065, type: 'bandpass', freq: (2400 + spd * 550) * j, q: 2.8, gain: 0.075 + spd * 0.03, attack: 0.005, pan });
    } else {
      // 水晶研磨杵压碎混合干矿石色粉：细腻酥脆干粉沙沙 "嚓沙沙—" + 细矿粒微爆！
      noiseBurst(whiteBuf, { dur: 0.088, type: 'bandpass', freq: (3600 + spd * 750) * j, freqEnd: 2200 * j, q: 1.2, gain: 0.18 + spd * 0.07, attack: 0.004, pan });
      noiseBurst(pinkBuf, { dur: 0.08, type: 'highpass', freq: 1950 * j, q: 0.9, gain: 0.14 + spd * 0.05, attack: 0.005, pan });
    }
  }

  // 14f. 田园切菜 & 择菜专属拟真 ASMR（4 种蔬菜差异脆切 + 砧板「笃笃」木响 + 撕豆筋 / 掰豆段 / 掐银芽！）
  function veggieChop(vegId = 'cucumber', thinIdx = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.93 + Math.random() * 0.14;
    const thinPitch = 1 + thinIdx * 0.11; // 越薄越轻脆高频！
    const thinDur = Math.max(0.022, 0.056 - thinIdx * 0.008);

    // 1. 菜刀切入不同蔬菜的专属清脆纤维声
    if (vegId === 'carrot') {
      // 胡萝卜：高密度硬脆 "咔嚓!" 断响
      noiseBurst(whiteBuf, { dur: thinDur * 0.85, type: 'bandpass', freq: 2950 * thinPitch * j, freqEnd: 1450, q: 2.0, gain: 0.44, attack: 0.0008, pan });
      noiseBurst(pinkBuf, { dur: thinDur, type: 'bandpass', freq: 1120 * j, q: 1.5, gain: 0.34, attack: 0.001, pan });
    } else if (vegId === 'lotus') {
      // 九孔莲藕：中空淀粉高脆 "咔嘣—嚓!"（带微微空腔共鸣！）
      const hOsc = c.createOscillator(), hG = c.createGain();
      hOsc.type = 'triangle';
      hOsc.frequency.setValueAtTime(520 * thinPitch * j, t);
      hOsc.frequency.exponentialRampToValueAtTime(240, t + 0.032);
      hG.gain.setValueAtTime(0.0001, t);
      hG.gain.linearRampToValueAtTime(0.20, t + 0.002);
      hG.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      hOsc.connect(hG); hG.connect(outNode(pan)); hOsc.start(t); hOsc.stop(t + 0.045);
      noiseBurst(whiteBuf, { dur: thinDur, type: 'bandpass', freq: 3450 * thinPitch * j, freqEnd: 1750, q: 2.2, gain: 0.42, attack: 0.0006, pan });
    } else if (vegId === 'onion') {
      // 紫皮洋葱：多层脆膜切裂 "沙咔—嚓!"
      noiseBurst(whiteBuf, { dur: thinDur * 1.15, type: 'bandpass', freq: 3900 * thinPitch * j, freqEnd: 2100, q: 1.4, gain: 0.36, attack: 0.002, pan });
      noiseBurst(pinkBuf, { dur: thinDur * 0.9, type: 'bandpass', freq: 1480 * j, q: 1.8, gain: 0.28, attack: 0.001, pan });
    } else {
      // 脆嫩黄瓜：饱满多汁爽脆 "嚓—咔!"
      noiseBurst(whiteBuf, { dur: thinDur, type: 'bandpass', freq: 3150 * thinPitch * j, freqEnd: 1650, q: 1.7, gain: 0.38, attack: 0.001, pan });
      noiseBurst(pinkBuf, { dur: thinDur * 1.1, type: 'bandpass', freq: 1320 * j, freqEnd: 780, q: 1.4, gain: 0.26, attack: 0.002, pan });
    }

    // 2. 刀刃落到实木枫木砧板上的经典治愈 "笃!" 木板叩击声（略延迟 14~20ms）
    const woodDelay = 0.015;
    const wo = c.createOscillator(), wg = c.createGain();
    wo.type = 'triangle';
    wo.frequency.setValueAtTime((245 + thinIdx * 24) * j, t + woodDelay);
    wo.frequency.exponentialRampToValueAtTime(112 * j, t + woodDelay + 0.046);
    wg.gain.setValueAtTime(0.0001, t + woodDelay);
    wg.gain.linearRampToValueAtTime(0.32 - thinIdx * 0.03, t + woodDelay + 0.002);
    wg.gain.exponentialRampToValueAtTime(0.0001, t + woodDelay + 0.055);
    wo.connect(wg); wg.connect(outNode(pan)); wo.start(t + woodDelay); wo.stop(t + woodDelay + 0.062);

    vibe(thinIdx >= 3 ? 6 : (thinIdx >= 2 ? 9 : 13));
  }

  function veggiePluck(kind = 'bean_snap', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.93 + Math.random() * 0.14;
    if (kind === 'bean_string') {
      // 撕四季豆老筋：先 "咔" 掐尖 + 顺长纤维撕下 "嘶啦——"
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 3200 * j, q: 2.4, gain: 0.36, attack: 0.0006, pan });
      noiseBurst(whiteBuf, { delay: 0.018, dur: 0.135, type: 'bandpass', freq: 4400 * j, freqEnd: 2600, q: 1.3, gain: 0.24, attack: 0.01, pan });
      vibe(10);
    } else if (kind === 'bean_snap') {
      // 掰断鲜嫩四季豆：极爽清脆 "咔嘣!" 一声断两截
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(640 * j, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.032);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.24, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
      o.connect(g); g.connect(outNode(pan)); o.start(t); o.stop(t + 0.044);
      noiseBurst(whiteBuf, { dur: 0.032, type: 'bandpass', freq: 3600 * j, freqEnd: 1500, q: 2.1, gain: 0.44, attack: 0.0005, pan });
      vibe(14);
    } else if (kind === 'leaf_snap') {
      // 剥青菜外叶：水润菜梗脆断 "咔嚓—嘶!"
      noiseBurst(whiteBuf, { dur: 0.044, type: 'bandpass', freq: 2700 * j, freqEnd: 1300, q: 1.8, gain: 0.40, attack: 0.001, pan });
      noiseBurst(pinkBuf, { delay: 0.014, dur: 0.08, type: 'bandpass', freq: 1450 * j, q: 1.2, gain: 0.24, attack: 0.008, pan });
      vibe(11);
    } else {
      // 掐嫩绿豆芽根须（择银芽）：小巧清脆水润 "啵咔!"
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(980 * j, t); o.frequency.exponentialRampToValueAtTime(420, t + 0.022);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.18, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.026);
      o.connect(g); g.connect(outNode(pan)); o.start(t); o.stop(t + 0.032);
      noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 4400 * j, q: 2.3, gain: 0.30, attack: 0.0005, pan });
      vibe(7);
    }
  }

  // 14g. 自然白噪音窗景 6 场景立体声连续引擎（窗外下雨含开关窗声学切换 / 花田微风 / 小雪 / 暴雪 / 小溪 / 海浪！）
  let natureNodes = null;
  let natureEventTimer = null;
  let natureMode = 'rain';
  let natureIntensity = 0.72; // 0.45 柔 / 0.74 中 / 1.0 强
  let natureWindowOpen = false; // 下雨模式：false 关窗（暖厚隔窗闷雨） / true 开窗（清冽直听窗外大雨与夜风）

  function playMeadowBirdsong(c, t, lvl, pan, forceBright = false) {
    const pick = Math.random();
    const safeLvl = Number.isFinite(lvl) ? lvl : 0.72;
    const vol = (forceBright ? 0.11 : 0.075) * Math.max(0.55, safeLvl);
    if (pick < 0.45) {
      // 清脆百灵/画眉三连音啾啾鸟鸣（手机外放超清甜治愈！）
      const base = 2400 + Math.random() * 850;
      const notes = [
        { dt: 0.00, f0: base,        f1: base * 1.28, dur: 0.095 },
        { dt: 0.13, f0: base * 1.15, f1: base * 1.42, dur: 0.085 },
        { dt: 0.25, f0: base * 1.32, f1: base * 0.96, dur: 0.135 },
      ];
      notes.forEach(n => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(n.f0, t + n.dt);
        o.frequency.exponentialRampToValueAtTime(n.f1, t + n.dt + n.dur);
        g.gain.setValueAtTime(0.0001, t + n.dt);
        g.gain.linearRampToValueAtTime(vol, t + n.dt + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n.dt + n.dur + 0.02);
        o.connect(g); g.connect(outNode(pan));
        o.start(t + n.dt); o.stop(t + n.dt + n.dur + 0.03);
      });
    } else if (pick < 0.78) {
      // 灵动林莺颤音「嘀哩哩~」
      const base = 3000 + Math.random() * 700;
      for (let k = 0; k < 4; k++) {
        const dt = k * 0.068;
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(base * (k % 2 ? 1.18 : 0.94), t + dt);
        o.frequency.exponentialRampToValueAtTime(base * (k % 2 ? 0.98 : 1.22), t + dt + 0.055);
        g.gain.setValueAtTime(0.0001, t + dt);
        g.gain.linearRampToValueAtTime(vol * 0.88, t + dt + 0.009);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.062);
        o.connect(g); g.connect(outNode(pan));
        o.start(t + dt); o.stop(t + dt + 0.07);
      }
    } else {
      // 远处温柔山谷双音鸟啼（清越悠扬！）
      const fHi = 1480 + Math.random() * 240;
      [0, 0.24].forEach((dt, idx) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        const f = idx ? fHi * 0.80 : fHi;
        o.frequency.setValueAtTime(f * 1.03, t + dt);
        o.frequency.exponentialRampToValueAtTime(f, t + dt + 0.16);
        g.gain.setValueAtTime(0.0001, t + dt);
        g.gain.linearRampToValueAtTime(vol * 0.72, t + dt + 0.028);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.19);
        o.connect(g); g.connect(outNode(pan * 0.8));
        o.start(t + dt); o.stop(t + dt + 0.21);
      });
    }
  }

  function scheduleNatureDetail() {
    natureEventTimer = null;
    if (!natureNodes) return;
    const c = ctx;
    if (!c || muted || bgSuspended || (typeof document !== 'undefined' && document.hidden) || !isCtxRunning(c)) {
      return;
    }
    const mode = natureMode;
    const lvl = natureIntensity;
    const pan = (Math.random() - 0.5) * 1.1;
    let nextMs = 300;

    if (mode === 'rain') {
      const t = c.currentTime;
      if (!natureWindowOpen) {
        // 关窗：轻柔圆润敲打玻璃窗的滴答水珠声
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        const f0 = 860 + Math.random() * 1150;
        o.frequency.setValueAtTime(f0, t);
        o.frequency.exponentialRampToValueAtTime(f0 * 1.32, t + 0.022);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.036 * lvl, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
        o.connect(g); g.connect(outNode(pan)); o.start(t); o.stop(t + 0.042);
        nextMs = Math.max(75, (145 + Math.random() * 230) / (0.5 + lvl));
      } else {
        // 开窗：清冽明亮的户外雨点溅打屋檐/树叶与细雨沙沙水花！
        noiseBurst(whiteBuf, { dur: 0.032 + Math.random() * 0.035, type: 'bandpass', freq: 2600 + Math.random() * 2400, freqEnd: 1500, q: 1.5, gain: 0.085 * lvl, attack: 0.002, pan });
        if (Math.random() < 0.45) {
          const o = c.createOscillator(), g = c.createGain();
          o.type = 'sine';
          const f0 = 1350 + Math.random() * 1650;
          o.frequency.setValueAtTime(f0, t);
          o.frequency.exponentialRampToValueAtTime(f0 * 1.45, t + 0.018);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.045 * lvl, t + 0.0015);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.026);
          o.connect(g); g.connect(outNode(pan)); o.start(t); o.stop(t + 0.032);
        }
        nextMs = Math.max(45, (85 + Math.random() * 140) / (0.5 + lvl));
      }
    } else if (mode === 'meadow') {
      // 花田微风阵拂 + 清甜生动的多声部林间鸟鸣！
      if (Math.random() < 0.56) {
        playMeadowBirdsong(c, c.currentTime, lvl, pan, false);
      } else {
        noiseBurst(pinkBuf, { dur: 0.72, type: 'bandpass', freq: 620 + Math.random() * 380, freqEnd: 380, q: 1.5, gain: 0.062 * lvl, attack: 0.22, pan });
      }
      nextMs = 700 + Math.random() * 1050;
    } else if (mode === 'snow_light') {
      // 极静谧冬夜落雪微风：极其柔和低频蓬松空气感 + 偶尔极微弱晶霜闪烁
      noiseBurst(pinkBuf, { dur: 0.9, type: 'lowpass', freq: 290 + Math.random() * 110, q: 0.7, gain: 0.042 * lvl, attack: 0.35, pan });
      nextMs = 850 + Math.random() * 950;
    } else if (mode === 'blizzard') {
      // 极地暴雪呼啸风鸣（关窗闷暖隔窗风啸 vs 开窗凛冽刺骨寒风呼啸！）
      const t = c.currentTime;
      const src = c.createBufferSource(); src.buffer = pinkBuf;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = natureWindowOpen ? 5.2 : 6.8;
      const fStart = natureWindowOpen ? (500 + Math.random() * 420) : (290 + Math.random() * 220);
      const fPeak = fStart * (natureWindowOpen ? (1.42 + Math.random() * 0.48) : (1.28 + Math.random() * 0.38));
      bp.frequency.setValueAtTime(fStart, t);
      bp.frequency.exponentialRampToValueAtTime(fPeak, t + 0.65);
      bp.frequency.exponentialRampToValueAtTime(fStart * 0.80, t + 1.55);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime((natureWindowOpen ? 0.20 : 0.11) * lvl, t + 0.52);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.65);
      src.connect(bp); bp.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(src, [src, bp, g]);
      src.start(t); src.stop(t + 1.7);
      if (natureWindowOpen && Math.random() < 0.48) {
        // 开窗时清脆冰霰与凛冽高音风雪掠过窗框
        noiseBurst(whiteBuf, { delay: 0.12, dur: 0.55, type: 'bandpass', freq: 2400 + Math.random() * 1100, freqEnd: 1300, q: 1.5, gain: 0.085 * lvl, attack: 0.14, pan: -pan * 0.6 });
      }
      nextMs = Math.max(380, ((natureWindowOpen ? 560 : 760) + Math.random() * 820) / (0.6 + lvl * 0.5));
    } else if (mode === 'stream') {
      // 山涧小溪潺潺石间水泡 "咕噜-叮咚" 立体水流声！
      const t = c.currentTime;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      const f0 = 420 + Math.random() * 760;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f0 * (1.42 + Math.random() * 0.4), t + 0.042);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.048 * lvl, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.056);
      o.connect(g); g.connect(outNode(pan)); o.start(t); o.stop(t + 0.065);
      noiseBurst(whiteBuf, { dur: 0.08, type: 'bandpass', freq: 1850 + Math.random() * 1400, q: 1.8, gain: 0.042 * lvl, attack: 0.015, pan });
      nextMs = Math.max(65, (110 + Math.random() * 160) / (0.55 + lvl * 0.5));
    } else {
      // ocean 由 natureWaveSync 实时同步潮汐浪涌呼吸，这里补充细腻退潮细沙气泡滋声
      noiseBurst(whiteBuf, { dur: 0.45, type: 'highpass', freq: 3400, q: 0.9, gain: 0.022 * lvl, attack: 0.12, pan });
      nextMs = 650 + Math.random() * 750;
    }

    natureEventTimer = setTimeout(scheduleNatureDetail, nextMs);
  }

  function applyNaturePreset(mode, intensity) {
    if (!natureNodes || !ctx || !isCtxRunning(ctx)) return;
    const t = ctx.currentTime;
    const rawInt = Number.isFinite(intensity) ? intensity : natureIntensity;
    const lvl = Math.max(0.25, Math.min(1.15, Number.isFinite(rawInt) ? rawInt : 0.72));
    const { fltLow, gLow, fltHi, gHi } = natureNodes;
    if (mode === 'rain') {
      if (natureWindowOpen) {
        // 开窗：高频彻底打开，户外密集雨幕与清凉夜风声扑面而来！
        fltLow.type = 'lowpass'; fltLow.frequency.setTargetAtTime(1650 + lvl * 850, t, 0.28);
        gLow.gain.setTargetAtTime(0.24 * lvl, t, 0.28);
        fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(0.55, t, 0.28); fltHi.frequency.setTargetAtTime(3800 + lvl * 1100, t, 0.28);
        gHi.gain.setTargetAtTime(0.22 * lvl, t, 0.28);
      } else {
        // 关窗：温润闷厚隔窗听雨，被窝安全感拉满！
        fltLow.type = 'lowpass'; fltLow.frequency.setTargetAtTime(500 + lvl * 220, t, 0.28);
        gLow.gain.setTargetAtTime(0.15 * lvl, t, 0.28);
        fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(0.95, t, 0.28); fltHi.frequency.setTargetAtTime(1750 + lvl * 520, t, 0.28);
        gHi.gain.setTargetAtTime(0.065 * lvl, t, 0.28);
      }
    } else if (mode === 'meadow') {
      fltLow.type = 'bandpass'; fltLow.Q.setTargetAtTime(1.1, t, 0.25); fltLow.frequency.setTargetAtTime(340 + lvl * 180, t, 0.25);
      gLow.gain.setTargetAtTime(0.12 * lvl, t, 0.25);
      fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(1.6, t, 0.25); fltHi.frequency.setTargetAtTime(1350 + lvl * 520, t, 0.25);
      gHi.gain.setTargetAtTime(0.055 * lvl, t, 0.25);
    } else if (mode === 'snow_light') {
      fltLow.type = 'lowpass'; fltLow.frequency.setTargetAtTime(240 + lvl * 90, t, 0.25);
      gLow.gain.setTargetAtTime(0.11 * lvl, t, 0.25);
      fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(1.4, t, 0.25); fltHi.frequency.setTargetAtTime(1900, t, 0.25);
      gHi.gain.setTargetAtTime(0.024 * lvl, t, 0.25);
    } else if (mode === 'blizzard') {
      if (natureWindowOpen) {
        // 开窗：高频寒风与凛冽雪霰彻底涌入，扑面极地暴风雪！
        fltLow.type = 'lowpass'; fltLow.frequency.setTargetAtTime(1400 + lvl * 750, t, 0.28);
        gLow.gain.setTargetAtTime(0.26 * lvl, t, 0.28);
        fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(1.35, t, 0.28); fltHi.frequency.setTargetAtTime(2300 + lvl * 900, t, 0.28);
        gHi.gain.setTargetAtTime(0.21 * lvl, t, 0.28);
      } else {
        // 关窗：隔着整块厚霜花玻璃听窗外狂风闷啸，屋内暖光安全感拉满！
        fltLow.type = 'lowpass'; fltLow.frequency.setTargetAtTime(340 + lvl * 200, t, 0.28);
        gLow.gain.setTargetAtTime(0.17 * lvl, t, 0.28);
        fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(3.2, t, 0.28); fltHi.frequency.setTargetAtTime(680 + lvl * 260, t, 0.28);
        gHi.gain.setTargetAtTime(0.085 * lvl, t, 0.28);
      }
    } else if (mode === 'stream') {
      fltLow.type = 'bandpass'; fltLow.Q.setTargetAtTime(0.85, t, 0.25); fltLow.frequency.setTargetAtTime(760 + lvl * 280, t, 0.25);
      gLow.gain.setTargetAtTime(0.15 * lvl, t, 0.25);
      fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(1.1, t, 0.25); fltHi.frequency.setTargetAtTime(2800 + lvl * 600, t, 0.25);
      gHi.gain.setTargetAtTime(0.10 * lvl, t, 0.25);
    } else {
      // ocean: 初始低涌底音，由 natureWaveSync 动态驱动呼吸潮汐！
      fltLow.type = 'lowpass'; fltLow.frequency.setTargetAtTime(320, t, 0.25);
      gLow.gain.setTargetAtTime(0.14 * lvl, t, 0.25);
      fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(0.9, t, 0.25); fltHi.frequency.setTargetAtTime(1400, t, 0.25);
      gHi.gain.setTargetAtTime(0.06 * lvl, t, 0.25);
    }
  }

  function natureStart(mode = 'rain', intensity = 0.72) {
    natureActive = { mode, intensity };
    natureMode = mode;
    natureIntensity = intensity;
    const c = ensure(); if (!c) return;
    if (natureNodes) {
      applyNaturePreset(mode, intensity);
      return;
    }
    const srcLow = c.createBufferSource(); srcLow.buffer = pinkBuf; srcLow.loop = true;
    const fltLow = c.createBiquadFilter();
    const gLow = c.createGain(); gLow.gain.setValueAtTime(0.0001, c.currentTime);
    srcLow.connect(fltLow); fltLow.connect(gLow); gLow.connect(outNode(-0.18));

    const srcHi = c.createBufferSource(); srcHi.buffer = whiteBuf; srcHi.loop = true;
    const fltHi = c.createBiquadFilter();
    const gHi = c.createGain(); gHi.gain.setValueAtTime(0.0001, c.currentTime);
    srcHi.connect(fltHi); fltHi.connect(gHi); gHi.connect(outNode(0.18));

    srcLow.start(); srcHi.start();
    natureNodes = { srcLow, fltLow, gLow, srcHi, fltHi, gHi };
    applyNaturePreset(mode, intensity);
    clearTimeout(natureEventTimer); natureEventTimer = null;
    if (isCtxRunning(c) && !muted && !bgSuspended) {
      natureEventTimer = setTimeout(scheduleNatureDetail, 200);
    }
  }

  function natureUpdate(mode, intensity) {
    if (typeof mode === 'number' && intensity === undefined) {
      intensity = mode;
      mode = natureMode;
    }
    if (mode) natureMode = mode;
    if (Number.isFinite(intensity)) natureIntensity = intensity;
    if (natureActive) natureActive = { mode: natureMode, intensity: natureIntensity };
    applyNaturePreset(natureMode, natureIntensity);
  }

  let lastWaveSyncWall = 0;
  function natureWaveSync(waveAmt = 0.5) {
    if (!natureNodes || !ctx || muted || bgSuspended || !isCtxRunning(ctx) || natureMode !== 'ocean') return;
    const nowWall = performance.now();
    if (nowWall - lastWaveSyncWall < 30) return;
    lastWaveSyncWall = nowWall;
    const t = ctx.currentTime;
    const w = Math.max(0, Math.min(1, Number.isFinite(waveAmt) ? waveAmt : 0.5));
    const lvl = natureIntensity;
    natureNodes.fltLow.frequency.setTargetAtTime(220 + w * 560, t, 0.14);
    natureNodes.gLow.gain.setTargetAtTime((0.08 + w * 0.17) * lvl, t, 0.14);
    natureNodes.fltHi.frequency.setTargetAtTime(900 + w * 2100, t, 0.14);
    natureNodes.gHi.gain.setTargetAtTime((0.02 + w * 0.12) * lvl, t, 0.14);
  }

  function natureSetWindow(isOpen, playSfx = true) {
    natureWindowOpen = !!isOpen;
    if ((natureMode === 'rain' || natureMode === 'blizzard') && natureNodes) applyNaturePreset(natureMode, natureIntensity);
    if (!playSfx) return;
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 真实木窗铜锁扣「咔哒」+ 木窗框轻滑/轻合声！
    noiseBurst(whiteBuf, { dur: 0.025, type: 'bandpass', freq: isOpen ? 2400 : 1850, q: 2.5, gain: 0.26, attack: 0.001, pan: 0 });
    noiseBurst(pinkBuf, { delay: 0.04, dur: 0.26, type: 'bandpass', freq: isOpen ? 520 : 380, freqEnd: isOpen ? 820 : 220, q: 1.8, gain: 0.28, attack: 0.03, pan: 0 });
    if (!isOpen) {
      // 关窗落锁沉稳轻咚
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(165, t + 0.24); o.frequency.exponentialRampToValueAtTime(78, t + 0.34);
      g.gain.setValueAtTime(0.0001, t + 0.24); g.gain.linearRampToValueAtTime(0.28, t + 0.246); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      o.connect(g); g.connect(outNode(0)); o.start(t + 0.24); o.stop(t + 0.38);
    }
    vibe(12);
  }

  function natureAccent(mode = 'rain', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const winBoost = natureWindowOpen ? 1.18 : 1.0;
    if (mode === 'rain') {
      // 温柔远雷（专为手机外放 + 耳机双端调校：中低频 240~560Hz 清晰云层滚雷 + 深沉低频底鸣，手机上也能清清楚楚听见隆隆雷声！）
      noiseBurst(pinkBuf, { delay: 0.00, dur: 1.55, type: 'bandpass', freq: 340, freqEnd: 175, q: 0.85, gain: 0.82 * winBoost, attack: 0.16, pan });
      noiseBurst(pinkBuf, { delay: 0.05, dur: 1.75, type: 'lowpass',  freq: 460, freqEnd: 150, q: 0.70, gain: 0.76 * winBoost, attack: 0.22, pan: pan * 0.4 });
      // 云层二次滚荡回声（隆隆—呜隆隆…）
      noiseBurst(pinkBuf, { delay: 0.48, dur: 1.45, type: 'bandpass', freq: 290, freqEnd: 145, q: 0.95, gain: 0.64 * winBoost, attack: 0.20, pan: -pan * 0.55 });
      noiseBurst(pinkBuf, { delay: 1.05, dur: 1.35, type: 'lowpass',  freq: 320, freqEnd: 120, q: 0.75, gain: 0.46 * winBoost, attack: 0.24, pan: pan * 0.35 });
      // 耳机深低潜震感
      const sub = c.createOscillator(), sg = c.createGain();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(78, t); sub.frequency.exponentialRampToValueAtTime(44, t + 1.85);
      sg.gain.setValueAtTime(0.0001, t); sg.gain.linearRampToValueAtTime(0.26 * winBoost, t + 0.18); sg.gain.exponentialRampToValueAtTime(0.0001, t + 1.95);
      sub.connect(sg); sg.connect(outNode(pan * 0.3)); sub.start(t); sub.stop(t + 2.0);
      vibe(18);
    } else if (mode === 'lightning') {
      // ⚡ 闪电惊雷：瞬间高频撕裂电弧脆劈「啪嚓——!」+ 紧随震撼立体声滚滚炸雷（手机外放超震撼清晰！）
      // 1) 瞬态高压闪电空气撕裂声
      noiseBurst(whiteBuf, { delay: 0.00, dur: 0.14, type: 'bandpass', freq: 3600, freqEnd: 1250, q: 1.1, gain: 0.95 * winBoost, attack: 0.001, pan });
      noiseBurst(whiteBuf, { delay: 0.03, dur: 0.24, type: 'bandpass', freq: 1150, freqEnd: 380,  q: 0.9, gain: 0.92 * winBoost, attack: 0.003, pan: pan * 0.5 });
      noiseBurst(whiteBuf, { delay: 0.08, dur: 0.16, type: 'highpass', freq: 2400, q: 0.8, gain: 0.52 * winBoost, attack: 0.005, pan: -pan * 0.4 });
      // 2) 震撼炸雷主峰 + 多段山谷回荡滚雷
      noiseBurst(pinkBuf, { delay: 0.10, dur: 1.95, type: 'lowpass',  freq: 760, freqEnd: 170, q: 0.75, gain: 0.96 * winBoost, attack: 0.025, pan });
      noiseBurst(pinkBuf, { delay: 0.14, dur: 1.65, type: 'bandpass', freq: 420, freqEnd: 165, q: 0.85, gain: 0.86 * winBoost, attack: 0.04, pan: -pan * 0.3 });
      noiseBurst(pinkBuf, { delay: 0.65, dur: 1.85, type: 'lowpass',  freq: 520, freqEnd: 135, q: 0.75, gain: 0.72 * winBoost, attack: 0.16, pan: -pan * 0.65 });
      noiseBurst(pinkBuf, { delay: 1.35, dur: 1.65, type: 'lowpass',  freq: 340, freqEnd: 110, q: 0.75, gain: 0.48 * winBoost, attack: 0.24, pan: pan * 0.45 });
      // 炸雷重低冲击波
      const boom = c.createOscillator(), bg = c.createGain();
      boom.type = 'sawtooth';
      const bf = c.createBiquadFilter(); bf.type = 'lowpass'; bf.frequency.setValueAtTime(220, t + 0.08); bf.frequency.exponentialRampToValueAtTime(65, t + 1.4);
      boom.frequency.setValueAtTime(92, t + 0.08); boom.frequency.exponentialRampToValueAtTime(38, t + 1.45);
      bg.gain.setValueAtTime(0.0001, t + 0.08); bg.gain.linearRampToValueAtTime(0.38 * winBoost, t + 0.11); bg.gain.exponentialRampToValueAtTime(0.0001, t + 1.55);
      boom.connect(bf); bf.connect(bg); bg.connect(outNode(0)); boom.start(t + 0.08); boom.stop(t + 1.6);
      vibe([24, 35, 18]);
    } else if (mode === 'stream') {
      // 投石入溪清脆 "咕咚!" 水花声
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(340, t); o.frequency.exponentialRampToValueAtTime(920, t + 0.085);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.26, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      o.connect(g); g.connect(outNode(pan)); o.start(t); o.stop(t + 0.12);
      noiseBurst(whiteBuf, { delay: 0.02, dur: 0.14, type: 'bandpass', freq: 2400, freqEnd: 1100, q: 1.4, gain: 0.16, attack: 0.01, pan });
      vibe(10);
    } else if (mode === 'ocean') {
      // 一朵大浪温柔卷上沙滩 "哗沙沙——"
      noiseBurst(pinkBuf, { dur: 1.6, type: 'lowpass', freq: 980, freqEnd: 320, q: 0.8, gain: 0.26, attack: 0.38, pan });
      noiseBurst(whiteBuf, { delay: 0.2, dur: 1.4, type: 'bandpass', freq: 2800, freqEnd: 1200, q: 0.9, gain: 0.14, attack: 0.3, pan });
      vibe(10);
    } else if (mode === 'blizzard') {
      // 🌪️ 极地暴雪狂风呼啸（立体声双峰高Q呼啸「呼呜——呜呜——!」+ 浑厚风压轰鸣 + 冰粒扑打霜窗声！）
      // 1) 主风啸声轨：双峰高Q扫频模拟寒风穿过屋檐缝隙的逼真呼啸
      const s1 = c.createBufferSource(); s1.buffer = pinkBuf; s1.loop = true;
      const bp1 = c.createBiquadFilter(); bp1.type = 'bandpass'; bp1.Q.value = 7.2;
      bp1.frequency.setValueAtTime(260, t);
      bp1.frequency.exponentialRampToValueAtTime(980, t + 0.58);
      bp1.frequency.exponentialRampToValueAtTime(620, t + 1.05);
      bp1.frequency.exponentialRampToValueAtTime(1120, t + 1.48);
      bp1.frequency.exponentialRampToValueAtTime(240, t + 2.55);
      const g1 = c.createGain();
      g1.gain.setValueAtTime(0.0001, t);
      g1.gain.linearRampToValueAtTime(0.76, t + 0.42);
      g1.gain.linearRampToValueAtTime(0.68, t + 1.45);
      g1.gain.exponentialRampToValueAtTime(0.0001, t + 2.65);
      s1.connect(bp1); bp1.connect(g1); g1.connect(outNode(Math.max(-0.6, pan - 0.25)));
      bindAutoDisconnect(s1, [s1, bp1, g1]);
      s1.start(t); s1.stop(t + 2.7);

      // 2) 对侧立体声和声风啸（形成环绕包裹的呼啸风浪！）
      const s2 = c.createBufferSource(); s2.buffer = pinkBuf; s2.loop = true;
      const bp2 = c.createBiquadFilter(); bp2.type = 'bandpass'; bp2.Q.value = 5.6;
      bp2.frequency.setValueAtTime(360, t + 0.14);
      bp2.frequency.exponentialRampToValueAtTime(840, t + 0.85);
      bp2.frequency.exponentialRampToValueAtTime(300, t + 2.4);
      const g2 = c.createGain();
      g2.gain.setValueAtTime(0.0001, t + 0.14);
      g2.gain.linearRampToValueAtTime(0.56, t + 0.65);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
      s2.connect(bp2); bp2.connect(g2); g2.connect(outNode(Math.min(0.6, pan + 0.35)));
      bindAutoDisconnect(s2, [s2, bp2, g2]);
      s2.start(t + 0.14); s2.stop(t + 2.55);

      // 3) 狂风掠过木屋的浑厚风压轰鸣（开窗时更凛冽直面，关窗时温润隔窗闷鸣）
      noiseBurst(pinkBuf, { delay: 0.0, dur: 2.45, type: 'lowpass', freq: natureWindowOpen ? 1450 : 580, freqEnd: natureWindowOpen ? 360 : 170, q: 0.8, gain: (natureWindowOpen ? 0.88 : 0.72), attack: 0.28, pan: 0 });
      noiseBurst(whiteBuf, { delay: 0.12, dur: 2.1, type: 'bandpass', freq: natureWindowOpen ? 2800 : 1400, freqEnd: natureWindowOpen ? 1050 : 620, q: 1.15, gain: (natureWindowOpen ? 0.44 : 0.26), attack: 0.24, pan: -pan * 0.4 });

      // 4) 急促细密冰粒雪霰扑打结霜玻璃窗的沙沙脆响
      for (let i = 0; i < 12; i++) {
        const d = 0.18 + i * 0.15 + Math.random() * 0.08;
        noiseBurst(whiteBuf, {
          delay: d, dur: 0.028 + Math.random() * 0.025, type: 'bandpass',
          freq: 2400 + Math.random() * 2400, q: 2.2,
          gain: 0.18 + Math.random() * 0.16, attack: 0.002,
          pan: (Math.random() - 0.5) * 0.9,
        });
      }
      vibe([14, 42, 22, 34, 14]);
    } else if (mode === 'meadow') {
      // 花田拂风 + 清脆悦耳鸟鸣合唱！
      noiseBurst(pinkBuf, { dur: 0.95, type: 'bandpass', freq: 880, freqEnd: 340, q: 1.2, gain: 0.16, attack: 0.22, pan });
      playMeadowBirdsong(c, t + 0.04, Math.max(0.8, natureIntensity), pan, true);
      vibe(8);
    } else {
      // ❄️ 静谧小雪 · 雪舞微涡（立体声旋转卷雪气流「呼旋——沙沙——」+ 晶莹空灵星夜冰晶微泛音！）
      // 1) 左→右交错旋转卷雪风流（清晰柔美、富有空间盘旋感！）
      const w1 = c.createBufferSource(); w1.buffer = pinkBuf; w1.loop = true;
      const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 3.8;
      f1.frequency.setValueAtTime(340, t);
      f1.frequency.exponentialRampToValueAtTime(920, t + 0.62);
      f1.frequency.exponentialRampToValueAtTime(420, t + 1.45);
      f1.frequency.exponentialRampToValueAtTime(760, t + 1.85);
      f1.frequency.exponentialRampToValueAtTime(280, t + 2.35);
      const wg1 = c.createGain();
      wg1.gain.setValueAtTime(0.0001, t);
      wg1.gain.linearRampToValueAtTime(0.58, t + 0.34);
      wg1.gain.linearRampToValueAtTime(0.42, t + 1.45);
      wg1.gain.exponentialRampToValueAtTime(0.0001, t + 2.42);
      w1.connect(f1); f1.connect(wg1); wg1.connect(outNode(-0.45));
      bindAutoDisconnect(w1, [w1, f1, wg1]);
      w1.start(t); w1.stop(t + 2.45);

      const w2 = c.createBufferSource(); w2.buffer = pinkBuf; w2.loop = true;
      const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 4.2;
      f2.frequency.setValueAtTime(480, t + 0.18);
      f2.frequency.exponentialRampToValueAtTime(1240, t + 0.92);
      f2.frequency.exponentialRampToValueAtTime(460, t + 2.15);
      const wg2 = c.createGain();
      wg2.gain.setValueAtTime(0.0001, t + 0.18);
      wg2.gain.linearRampToValueAtTime(0.46, t + 0.68);
      wg2.gain.exponentialRampToValueAtTime(0.0001, t + 2.25);
      w2.connect(f2); f2.connect(wg2); wg2.connect(outNode(0.45));
      bindAutoDisconnect(w2, [w2, f2, wg2]);
      w2.start(t + 0.18); w2.stop(t + 2.3);

      // 2) 细碎晶莹雪粉在空中旋飞的丝滑沙沙声
      noiseBurst(whiteBuf, { delay: 0.08, dur: 1.95, type: 'bandpass', freq: 2400, freqEnd: 4200, q: 1.5, gain: 0.26, attack: 0.32, pan: 0 });
      noiseBurst(whiteBuf, { delay: 0.55, dur: 1.55, type: 'bandpass', freq: 3800, freqEnd: 1800, q: 1.8, gain: 0.20, attack: 0.25, pan: pan * 0.4 });

      // 3) 3 颗极轻柔梦幻的冰晶星光泛音（衬托浪漫雪舞漩涡氛围，治愈不刺耳）
      [1318.5, 1568.0, 2093.0].forEach((freq, idx) => {
        const dt0 = t + 0.16 + idx * 0.24;
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, dt0);
        o.frequency.exponentialRampToValueAtTime(freq * 1.012, dt0 + 0.65);
        g.gain.setValueAtTime(0.0001, dt0);
        g.gain.linearRampToValueAtTime(0.055, dt0 + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, dt0 + 0.85);
        o.connect(g); g.connect(outNode((idx - 1) * 0.38));
        o.start(dt0); o.stop(dt0 + 0.9);
      });
      vibe([10, 28, 10]);
    }
  }

  function natureStop() {
    natureActive = null;
    clearTimeout(natureEventTimer);
    natureEventTimer = null;
    if (!natureNodes) return;
    const n = natureNodes;
    natureNodes = null;
    const cleanup = () => teardownNodes(
      [n.srcLow, n.srcHi],
      [n.srcLow, n.fltLow, n.gLow, n.srcHi, n.fltHi, n.gHi]
    );
    if (!ctx || !isCtxRunning(ctx)) { cleanup(); return; }
    try {
      holdParam(n.gLow.gain, ctx.currentTime);
      holdParam(n.gHi.gain, ctx.currentTime);
      n.gLow.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      n.gHi.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
    } catch (_) {}
    setTimeout(cleanup, 260);
  }

  // 15. 奖励和弦（猜中动物 / 多巴胺满格）
  function chime(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(f, t + i * 0.06);
      g.gain.setValueAtTime(0.0001, t + i * 0.06);
      g.gain.linearRampToValueAtTime(0.14, t + i * 0.06 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.06 + 0.42);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t + i * 0.06); osc.stop(t + i * 0.06 + 0.45);
    });
  }

  // 16. 惊喜盲盒 & 新玩法专属立体声 ASMR 拟音（玩偶/炸弹/拧螺丝/清洁/合成/爆米花/吹泡泡/沙漏/踩雪/喷枪淬火/火漆/切橡皮）
  function giftFanfare(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    [587.33, 783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = i % 2 === 0 ? 'triangle' : 'sine';
      const st = t + i * 0.048;
      o.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.14, st + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.36);
      o.connect(g); g.connect(outNode(pan + (i - 2) * 0.14));
      bindAutoDisconnect(o, [o, g]);
      o.start(st); o.stop(st + 0.38);
    });
    vibe([12, 24, 16]);
  }

  function bombFuse(pan = 0) {
    const c = ensure(); if (!c || muted || !whiteBuf) return;
    const t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = whiteBuf;
    const flt = c.createBiquadFilter(); flt.type = 'bandpass';
    flt.frequency.setValueAtTime(3400, t); flt.frequency.linearRampToValueAtTime(5800, t + 0.22);
    flt.Q.value = 3.2;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    src.connect(flt); flt.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(src, [src, flt, g]);
    src.start(t, Math.random() * 0.4, 0.26);
  }

  function bombCartoonBoom(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 搞笑 Q 弹卡通“砰-啵!”
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(190, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.28);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    o.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(o, [o, g]);
    o.start(t); o.stop(t + 0.34);
    if (pinkBuf) {
      const src = c.createBufferSource(); src.buffer = pinkBuf;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(180, t + 0.35);
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.26, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      src.connect(lp); lp.connect(ng); ng.connect(outNode(pan));
      bindAutoDisconnect(src, [src, lp, ng]);
      src.start(t, Math.random() * 0.3, 0.38);
    }
    vibe([28, 30, 18]);
  }

  function screwUnscrew(pitch = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    for (let i = 0; i < 4; i++) {
      const st = t + i * 0.032;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime((720 + i * 165) * pitch, st);
      o.frequency.exponentialRampToValueAtTime((420 + i * 110) * pitch, st + 0.025);
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800 * pitch; bp.Q.value = 2.4;
      g.gain.setValueAtTime(0.11, st); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.028);
      o.connect(bp); bp.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(o, [o, bp, g]);
      o.start(st); o.stop(st + 0.032);
    }
    vibe(10);
  }

  function boardDrop(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    [0, 0.08, 0.14].forEach((dt, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(240 - i * 45, t + dt);
      o.frequency.exponentialRampToValueAtTime(95, t + dt + 0.07);
      g.gain.setValueAtTime(0.16 / (i + 1), t + dt);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.08);
      o.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(o, [o, g]);
      o.start(t + dt); o.stop(t + dt + 0.09);
    });
    vibe(14);
  }

  function cleanScrub(vel = 0.7, pan = 0) {
    const c = ensure(); if (!c || muted || !whiteBuf) return;
    const t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = whiteBuf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400 + Math.min(1, vel) * 1900, t);
    bp.Q.value = 1.6;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.08 + Math.min(0.1, vel * 0.08), t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    src.connect(bp); bp.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(src, [src, bp, g]);
    src.start(t, Math.random() * 0.5, 0.10);
  }

  function mergePop(tier = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const base = 280 * Math.pow(1.12, Math.min(10, tier));
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(base * 0.75, t);
    o.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.08);
    o.frequency.exponentialRampToValueAtTime(base * 1.15, t + 0.16);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(o, [o, g]);
    o.start(t); o.stop(t + 0.24);
    vibe(14);
  }

  function popcornPop(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    const f0 = 360 + Math.random() * 240;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(920 + Math.random() * 420, t + 0.022);
    o.frequency.exponentialRampToValueAtTime(160, t + 0.055);
    g.gain.setValueAtTime(0.24, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.062);
    o.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(o, [o, g]);
    o.start(t); o.stop(t + 0.068);
    if (whiteBuf) {
      const s = c.createBufferSource(); s.buffer = whiteBuf;
      const bp = c.createBiquadFilter(); bp.type = 'highpass'; bp.frequency.value = 1900;
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.18, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
      s.connect(bp); bp.connect(ng); ng.connect(outNode(pan));
      bindAutoDisconnect(s, [s, bp, ng]);
      s.start(t, Math.random() * 0.5, 0.042);
    }
    vibe(9);
  }

  function bubbleBlow(size = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    const f = 540 - Math.min(1, size) * 280;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.38, t + 0.085);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    o.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(o, [o, g]);
    o.start(t); o.stop(t + 0.12);
  }

  function sandTrickle(pan = 0, mat = 'fine') {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    if (mat === 'oil') {
      // 深海慢流油滴：柔和共鸣水滴啵噗声（bloop）
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      const baseF = 290 + Math.random() * 140;
      o.frequency.setValueAtTime(baseF, t);
      o.frequency.exponentialRampToValueAtTime(baseF * 1.95, t + 0.095);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      o.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(o, [o, g]);
      o.start(t); o.stop(t + 0.14);
      return;
    }
    if (mat === 'crystal') {
      // 碎晶彩珠：清脆剔透碎玻璃叮铃碰撞声
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      const f = 2200 + Math.random() * 2400;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.92, t + 0.065);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.048, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
      o.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(o, [o, g]);
      o.start(t); o.stop(t + 0.08);
      return;
    }
    if (!whiteBuf) return;
    const src = c.createBufferSource(); src.buffer = whiteBuf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass';
    const g = c.createGain();
    if (mat === 'ferro') {
      // 黑曜磁铁沙：厚重金属铁屑沙沙摩擦 + 微弱低频磁力嗡鸣
      bp.frequency.setValueAtTime(1900 + Math.random() * 1400, t); bp.Q.value = 3.2;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.062, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
      const hum = c.createOscillator(), hg = c.createGain();
      hum.type = 'sine'; hum.frequency.setValueAtTime(128 + Math.random() * 24, t);
      hg.gain.setValueAtTime(0.0001, t);
      hg.gain.linearRampToValueAtTime(0.028, t + 0.015);
      hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      hum.connect(hg); hg.connect(outNode(pan));
      bindAutoDisconnect(hum, [hum, hg]);
      hum.start(t); hum.stop(t + 0.095);
    } else {
      // 鎏金细沙：细腻轻盈石英细沙沙沙声
      bp.frequency.setValueAtTime(5200 + Math.random() * 2400, t); bp.Q.value = 2.6;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.045, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    }
    src.connect(bp); bp.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(src, [src, bp, g]);
    src.start(t, Math.random() * 0.6, 0.095);
  }

  function snowCarve(vel = 0.6, pan = 0) {
    const c = ensure(); if (!c || muted || !whiteBuf) return;
    const t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = whiteBuf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100 + Math.min(1, vel) * 1400, t); bp.Q.value = 1.9;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11 + Math.min(0.12, vel * 0.1), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
    src.connect(bp); bp.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(src, [src, bp, g]);
    src.start(t, Math.random() * 0.6, 0.095);
  }

  function torchRoar(pan = 0) {
    const c = ensure(); if (!c || muted || !pinkBuf) return;
    const t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = pinkBuf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(480 + Math.random() * 220, t); bp.Q.value = 0.9;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.13, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    src.connect(bp); bp.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(src, [src, bp, g]);
    src.start(t, Math.random() * 0.5, 0.18);
  }

  function forgeQuench(pan = 0) {
    const c = ensure(); if (!c || muted || !whiteBuf) return;
    const t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = whiteBuf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3800, t); bp.frequency.exponentialRampToValueAtTime(1200, t + 0.65);
    bp.Q.value = 1.2;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
    src.connect(bp); bp.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(src, [src, bp, g]);
    src.start(t, 0, 0.75);
    vibe([18, 22, 14]);
  }

  function waxSealStamp(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const dest = outNode(pan);

    // 1. t+0.00s：黄铜印章起手轻落风声与木柄轻叩（立刻给按压反馈，告别无声空等！）
    if (pinkBuf) {
      const ws = c.createBufferSource(); ws.buffer = pinkBuf;
      const wbp = c.createBiquadFilter(); wbp.type = 'bandpass';
      wbp.frequency.setValueAtTime(1400, t); wbp.frequency.exponentialRampToValueAtTime(520, t + 0.16);
      wbp.Q.value = 1.6;
      const wg = c.createGain();
      wg.gain.setValueAtTime(0.001, t);
      wg.gain.linearRampToValueAtTime(0.14, t + 0.04);
      wg.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      ws.connect(wbp); wbp.connect(wg); wg.connect(dest);
      bindAutoDisconnect(ws, [ws, wbp, wg]);
      ws.start(t, Math.random() * 0.3, 0.20);
    }

    // 2. t+0.20s（精确对齐 wxStampAnim=0.34 触蜡瞬间）：沉稳花梨木+实心黄铜落印重咚 + 金属泛音 + 热蜡挤边噗嗤！
    const tHit = t + 0.20;
    const body = c.createOscillator(), bg = c.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(290, tHit);
    body.frequency.exponentialRampToValueAtTime(92, tHit + 0.15);
    bg.gain.setValueAtTime(0.001, tHit);
    bg.gain.linearRampToValueAtTime(0.46, tHit + 0.012);
    bg.gain.exponentialRampToValueAtTime(0.0001, tHit + 0.22);
    body.connect(bg); bg.connect(dest);
    bindAutoDisconnect(body, [body, bg]);
    body.start(tHit); body.stop(tHit + 0.24);

    // 实心黄铜章头短促清脆金属泛音（手机/笔记本扬声器清晰可听！）
    [1180, 1890].forEach((freq, idx) => {
      const mo = c.createOscillator(), mg = c.createGain();
      mo.type = 'sine';
      mo.frequency.setValueAtTime(freq, tHit);
      mo.frequency.exponentialRampToValueAtTime(freq * 0.96, tHit + 0.14);
      mg.gain.setValueAtTime(0.001, tHit);
      mg.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.08, tHit + 0.006);
      mg.gain.exponentialRampToValueAtTime(0.0001, tHit + 0.15);
      mo.connect(mg); mg.connect(dest);
      bindAutoDisconnect(mo, [mo, mg]);
      mo.start(tHit); mo.stop(tHit + 0.17);
    });

    // 熔融火漆蜡被铜章压开挤出圆润厚边的黏稠“噗滋”挤压音
    if (pinkBuf) {
      const sq = c.createBufferSource(); sq.buffer = pinkBuf;
      const sbp = c.createBiquadFilter(); sbp.type = 'bandpass';
      sbp.frequency.setValueAtTime(980, tHit + 0.01);
      sbp.frequency.exponentialRampToValueAtTime(380, tHit + 0.22);
      sbp.Q.value = 2.2;
      const sg = c.createGain();
      sg.gain.setValueAtTime(0.001, tHit + 0.01);
      sg.gain.linearRampToValueAtTime(0.32, tHit + 0.045);
      sg.gain.exponentialRampToValueAtTime(0.0001, tHit + 0.24);
      sq.connect(sbp); sbp.connect(sg); sg.connect(dest);
      bindAutoDisconnect(sq, [sq, sbp, sg]);
      sq.start(tHit + 0.01, Math.random() * 0.4, 0.26);
    }

    // 3. t+0.47s（精确对齐 wxStampAnim=0.62 抬章揭印瞬间）：火漆冷却脱模清脆“啵哒”吸力回弹声！
    const tLift = t + 0.47;
    if (pinkBuf) {
      const pl = c.createBufferSource(); pl.buffer = pinkBuf;
      const pbp = c.createBiquadFilter(); pbp.type = 'bandpass';
      pbp.frequency.setValueAtTime(2200, tLift); pbp.Q.value = 2.6;
      const pg = c.createGain();
      pg.gain.setValueAtTime(0.001, tLift);
      pg.gain.linearRampToValueAtTime(0.20, tLift + 0.012);
      pg.gain.exponentialRampToValueAtTime(0.0001, tLift + 0.075);
      pl.connect(pbp); pbp.connect(pg); pg.connect(dest);
      bindAutoDisconnect(pl, [pl, pbp, pg]);
      pl.start(tLift, Math.random() * 0.4, 0.09);
    }
    const pop = c.createOscillator(), popG = c.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(340, tLift + 0.01);
    pop.frequency.exponentialRampToValueAtTime(660, tLift + 0.045);
    pop.frequency.exponentialRampToValueAtTime(240, tLift + 0.095);
    popG.gain.setValueAtTime(0.001, tLift + 0.01);
    popG.gain.linearRampToValueAtTime(0.28, tLift + 0.025);
    popG.gain.exponentialRampToValueAtTime(0.0001, tLift + 0.11);
    pop.connect(popG); popG.connect(dest);
    bindAutoDisconnect(pop, [pop, popG]);
    pop.start(tLift + 0.01); pop.stop(tLift + 0.13);

    vibe([14, 30, 22]);
  }

  function eraserSlice(vel = 0.7, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 软橡皮特有的低阻尼轻涩切割摩擦 + 尾端“噗”弹开
    if (pinkBuf) {
      const src = c.createBufferSource(); src.buffer = pinkBuf;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.setValueAtTime(880 + vel * 680, t); bp.Q.value = 2.8;
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      src.connect(bp); bp.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(src, [src, bp, g]);
      src.start(t, Math.random() * 0.4, 0.16);
    }
    const o = c.createOscillator(), og = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(220, t + 0.08);
    o.frequency.exponentialRampToValueAtTime(125, t + 0.15);
    og.gain.setValueAtTime(0.001, t + 0.08);
    og.gain.linearRampToValueAtTime(0.11, t + 0.09);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    o.connect(og); og.connect(outNode(pan));
    bindAutoDisconnect(o, [o, og]);
    o.start(t + 0.08); o.stop(t + 0.18);
    vibe(10);
  }

  function applyEffectiveMuteState(fromUserGesture = false) {
    muted = !!(userMuted || platformMuted);
    clearTimeout(muteSuspendTimer); muteSuspendTimer = null;
    if (muted) {
      clearPendingSfxTimers();
      clearTimeout(candleCrackleTimer); candleCrackleTimer = null;
      clearTimeout(natureEventTimer); natureEventTimer = null;
      try { if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(0); } catch (_) {}
      if (master && ctx && ctx.state !== 'closed') {
        try {
          master.gain.cancelScheduledValues(ctx.currentTime);
          if (platformMuted) master.gain.setValueAtTime(0, ctx.currentTime);
          else master.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
        } catch (_) {}
      }
      if (ctx && isCtxRunning(ctx) && typeof ctx.suspend === 'function') {
        if (platformMuted) {
          safePromise(ctx.suspend()).catch(() => {});
        } else {
          muteSuspendTimer = setTimeout(() => {
            muteSuspendTimer = null;
            if (muted && ctx && isCtxRunning(ctx) && typeof ctx.suspend === 'function') safePromise(ctx.suspend()).catch(() => {});
          }, 140);
        }
      }
    } else {
      if (fromUserGesture) {
        wakeFromGesture();
      } else if (!bgSuspended && !(typeof document !== 'undefined' && document.hidden)) {
        if (ctx && ctx.state !== 'closed' && !isCtxRunning(ctx) && !resumeInFlight && typeof ctx.resume === 'function') {
          const localCtx = ctx;
          resumeInFlight = true;
          safePromise(localCtx.resume()).then(() => {
            if (ctx !== localCtx) return;
            resumeInFlight = false;
            if (!isCtxRunning(localCtx) || muted) return;
            needsGestureWake = false;
            unlocked = true;
            lastClockWall = performance.now();
            lastClockAudio = localCtx.currentTime || 0;
            frozenStrikes = 0;
            if (master) {
              try {
                master.gain.cancelScheduledValues(localCtx.currentTime);
                master.gain.setValueAtTime(volume, localCtx.currentTime);
              } catch (_) {}
            }
            rearmAmbientDetailTimers();
          }).catch(() => {
            if (ctx === localCtx) resumeInFlight = false;
          });
        }
      }
      if (master && ctx && ctx.state !== 'closed') {
        try {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setTargetAtTime(volume, ctx.currentTime, 0.02);
        } catch (_) {}
      }
      rearmAmbientDetailTimers();
    }
  }

  return {
    unlock: wakeFromGesture,
    wakeFromGesture,
    isHealthy,
    get unlocked() { return unlocked; },
    get muted() { return userMuted; },
    get platformMuted() { return platformMuted; },
    get effectiveMuted() { return muted; },
    setMuted(m) {
      userMuted = !!m;
      applyEffectiveMuteState(true);
    },
    setPlatformMuted(m) {
      platformMuted = !!m;
      applyEffectiveMuteState(false);
    },
    suspendForBg() {
      bgSuspended = true;
      needsGestureWake = true;
      clearTimeout(muteSuspendTimer); muteSuspendTimer = null;
      clearPendingSfxTimers();
      clearTimeout(candleCrackleTimer); candleCrackleTimer = null;
      clearTimeout(natureEventTimer); natureEventTimer = null;
      blenderMotorStop();
      try { if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(0); } catch (_) {}
      if (ctx && isCtxRunning(ctx) && typeof ctx.suspend === 'function') safePromise(ctx.suspend()).catch(() => {});
    },
    resumeFromBg() {
      bgSuspended = false;
      if (!ctx || muted) return;
      if (ctx.state === 'closed') {
        clearAmbientLoopsSync();
        try { ctx.onstatechange = null; } catch (_) {}
        ctx = null;
        if (buildContext()) restoreActiveAmbients();
        return;
      }
      if (isCtxRunning(ctx)) {
        needsGestureWake = false;
        unlocked = true;
        lastClockWall = performance.now();
        lastClockAudio = ctx.currentTime || 0;
        frozenStrikes = 0;
        if (master) {
          try {
            master.gain.cancelScheduledValues(ctx.currentTime);
            master.gain.setTargetAtTime(volume, ctx.currentTime, 0.02);
          } catch (_) {}
        }
        rearmAmbientDetailTimers();
        return;
      }
      needsGestureWake = true;
      const localCtx = ctx;
      if (!resumeInFlight && typeof localCtx.resume === 'function') {
        resumeInFlight = true;
        safePromise(localCtx.resume()).then(() => {
          if (ctx !== localCtx) return;
          resumeInFlight = false;
          if (!isCtxRunning(localCtx) || muted) return;
          needsGestureWake = false;
          unlocked = true;
          lastClockWall = performance.now();
          lastClockAudio = localCtx.currentTime || 0;
          frozenStrikes = 0;
          if (master) {
            try {
              master.gain.cancelScheduledValues(localCtx.currentTime);
              master.gain.setTargetAtTime(volume, localCtx.currentTime, 0.02);
            } catch (_) {}
          }
          rearmAmbientDetailTimers();
        }).catch(() => {
          if (ctx === localCtx) resumeInFlight = false;
        });
      }
    },
    get stereo() { return stereo; },
    setStereo(s) { stereo = !!s; },
    crackle, pop, squish, glazePour, glassSlice, glassClink,
    coconutSlice, earthSlice, claySlice, balloonPump, balloonPop, waterBalloonPop, waterSlosh, beadBounce,
    keyThock, cyberKey, magnetSnap, ratchetTick, pressCreak, flushLock,
    slimePoke, slimeStretch, slimeFold,
    cookieSnap, breadSqueeze, mochiStretch, jamSlosh,
    squishySound, squishyKnead, flowerPluck, flowerPound, flowerCrush,
    waxShellCrack, iceCrystalCrack, bobaPop, taroPasteSquish, fruitSliceSound,
    iceCrack, iceShatter, powderScrape, lipstickSlice,
    slingshotStretch, slingshotRelease, slingshotHit,
    chiveSlice, chiveRegrow, pithPeel, pithSnap, paperTearStep, paperTearFinish, peaSkewer, ceramicClink,
    pencilCrank, pencilWhittle, pencilSnap, tapePeel, tapeSnap, mochiPound,
    syrupDip, sugarSolidify, tanghuluCrack, tanghuluBite, cornKernelPop,
    bagCrinkle, soapSlice, bubblePop, woodenFish, chime,
    fireAmbientStart, fireAmbientUpdate, fireAmbientStop, fireCrackle, fireWoodDrop, fireBlow, fireSparkBurst,
    peelStroke, peelStripSnap, blenderDrop, blenderMotorStart, blenderMotorUpdate, blenderMotorStop, blenderPour,
    eggTap, eggSplitDrop, eggWhisk, nutStrain, nutCrack, nutKernelPop, bellRing,
    stickBend, stickSnap, grindStroke,
    matchStrike, candleSpark, candleLight, candleBlow, candleLoopStart, candleLoopUpdate, candleLoopStop,
    paletteDip, paletteMix,
    veggieChop, veggiePluck,
    natureStart, natureUpdate, natureSetWindow, natureWaveSync, natureAccent, natureStop,
    giftFanfare, bombFuse, bombCartoonBoom, screwUnscrew, boardDrop, cleanScrub, mergePop,
    popcornPop, bubbleBlow, sandTrickle, snowCarve, torchRoar, forgeQuench, waxSealStamp, eraserSlice,
  };
})();
