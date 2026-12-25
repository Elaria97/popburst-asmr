/* 玩法 11 · 超写实敲碎晶莹大冰块 & 极地薄冰 ASMR（3D 冰川蓝冰冻宝藏 / 脆冰摇摇杯 / 极地碎薄冰）
 * - 彻底摒弃移动端易丢失的 emoji 文本：纯 Canvas 3D 高精矢量绘制 4 款璀璨宝藏（极地蓝钻 / 冰封红玫瑰 / 冰雪皇冠 / 人鱼珍珠贝），全手机端 100% 清晰可见！
 * - 解冻保护冷却防连点误清 + 真 3/4 立体多面冰川晶块（顶面/正面/右侧厚度面 + 边缘全反射冰蓝折光 + 冰冻微气泡柱 + 锐利分叉晶裂与内部斜裂光面 + 冷雾融水洼）！
 */
const ToyIce = (() => {
  const MODES = [
    { id: 'block', name: '🧊 敲冰取宝', hint: '敲击晶莹 3D 大蓝冰！敲出锐利晶裂并彻底击碎，取出冰封璀璨宝藏！' },
    { id: 'cup', name: '🥤 摇晃脆冰杯', hint: '搅动或摇晃冰杯里 26 颗晶莹冰块，听超清凉叮叮当当碰杯声！' },
    { id: 'sheet', name: '❄️ 踩碎薄冰面', hint: '轻点冰湖薄冰面，一片片冰片咔嚓裂开沉入冰湖！' },
  ];
  const TREASURES = [
    { id: 'diamond', name: '极地蓝钻', glow: '#38BDF8' },
    { id: 'rose',    name: '冰封红玫瑰', glow: '#FB7185' },
    { id: 'crown',   name: '冰雪皇冠', glow: '#FBBF24' },
    { id: 'pearl',   name: '人鱼珍珠贝', glow: '#F472B6' },
  ];

  let W = 390, H = 540, cx = 195, cy = 278;
  let modeIdx = 0;
  let hp = 12, maxHp = 12, treasureIdx = 0, freed = false;
  let freedCooldown = 0, freedAge = 0;
  let tSec = 0;
  let cracks = [], fracturePlanes = [], shards = [], deskChips = [], ripples = [], frostMist = [];
  let cubes = []; // 冰杯里的物理冰块
  let tiles = []; // 极地薄冰块网格
  let hammerAnim = 0, hammerPos = { x: 240, y: 220 };
  let impactFlash = 0;
  let cupTiltX = 0, cupTiltY = 0.28, cupShakeX = 0, cupShakeY = 0;
  let motionState = 'off'; // 'off' | 'on' | 'no_https' | 'denied'
  let lastMotionShake = 0, prevAcc = null, motionBound = false;
  let press = null;
  let host = null;

  const M = () => MODES[modeIdx];

  // 预生成冰块内部自然上升冻结的微气泡柱与冰霜微晶（不规则真实分布）
  const ICE_BUBBLES = Array.from({ length: 58 }, (_, i) => {
    const col = (i % 7) - 3;
    const seed = i * 47 + 13;
    return {
      ux: Math.max(-0.46, Math.min(0.46, col * 0.13 + (((seed % 19) - 9) / 100))),
      uy: ((seed * 31) % 92) / 100 - 0.46,
      r: 0.9 + (i % 4) * 0.65,
      streak: i % 3 === 0,
      len: 2.2 + (i % 5) * 1.4,
      alpha: 0.28 + ((seed % 5) * 0.11),
      ang: (((seed % 11) - 5) * 0.03),
    };
  });
  const CUP_DROPS = Array.from({ length: 22 }, (_, i) => ({
    ux: ((i * 41) % 86 + 7) / 100,
    uy: ((i * 59) % 80 + 10) / 100,
    r: 1.5 + (i % 3) * 1.05,
  }));

  const timers = new Set();
  let isActive = false;
  function addTimer(fn, ms) {
    const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id);
    return id;
  }
  function clearTimers() {
    timers.forEach(id => clearTimeout(id));
    timers.clear();
  }

  function resetMode() {
    clearTimers();
    cracks = [];
    fracturePlanes = [];
    shards = [];
    deskChips = [];
    ripples = [];
    freed = false;
    freedCooldown = 0;
    freedAge = 0;
    impactFlash = 0;
    hp = maxHp = 12;
    treasureIdx = (treasureIdx + 1) % TREASURES.length;

    frostMist = Array.from({ length: 7 }, (_, i) => ({
      ox: (i - 3) * 28,
      ph: i * 1.15,
      sp: 12 + (i % 3) * 5,
      r: 18 + (i % 4) * 7,
    }));

    // 冰杯 26 颗透明小冰块
    cubes = [];
    for (let i = 0; i < 26; i++) {
      cubes.push({
        x: cx + (Math.random() - 0.5) * 116,
        y: cy - 30 + (Math.random() - 0.5) * 130,
        vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2,
        sz: 24 + Math.random() * 12, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.05,
      });
    }

    // 极地贝加尔湖自然不规则多边形薄冰面
    buildOrganicIceTiles(false);
  }

  function canUsePhoneShake() {
    if (typeof GameGlobal !== 'undefined' && GameGlobal.__IS_WX_DEVTOOLS) return false;
    if (typeof wx !== 'undefined' && typeof wx.startAccelerometer === 'function') return true;
    if (typeof window !== 'undefined' && window.bridge && window.bridge.device && window.bridge.device.type) {
      const dt = String(window.bridge.device.type).toLowerCase();
      if (dt === 'mobile' || dt === 'tablet') return true;
      if (dt === 'desktop') return false;
    }
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
    if (/Mobi|Android|iPhone|iPad|iPod/i.test(ua)) return true;
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches && (navigator.maxTouchPoints || 0) > 1) return true;
    return false;
  }

  function getStageBox() {
    const dockTop = (typeof window !== 'undefined' && typeof window.__PLAY_DOCK_TOP_LOCAL === 'number' && window.__PLAY_DOCK_TOP_LOCAL > 140)
      ? window.__PLAY_DOCK_TOP_LOCAL
      : (H - 120);
    const topSafe = dockTop < 440 ? 64 : 88;
    const availH = Math.max(140, dockTop - topSafe);
    return { topSafe, dockTop, availH, scy: topSafe + availH * 0.5 };
  }

  function cupGeo() {
    const sb = getStageBox();
    const sc = Math.max(0.62, Math.min(1, (sb.availH - 22) / 260));
    const topW = 198 * sc, botW = 156 * sc, ch = 246 * sc;
    const y0 = sb.scy - ch * 0.5;
    return { sc, topW, botW, ch, y0, cy: sb.scy };
  }

  function buildOrganicIceTiles(preserveStage = false) {
    const cols = 5, rows = 5;
    const sb = getStageBox();
    const lakeW = Math.max(120, Math.min(316, W - 46));
    const lakeH = Math.max(140, Math.min(316, sb.availH - 20));
    const x0 = cx - lakeW / 2, y0 = sb.scy - lakeH / 2;
    const cw = lakeW / cols, ch = lakeH / rows;
    // 构建自然扰动的交错网格顶点：彻底告别生硬九宫格方块，变成贝加尔湖真实不规则多边形冰面！
    const pts = [];
    for (let r = 0; r <= rows; r++) {
      const rowPts = [];
      for (let c = 0; c <= cols; c++) {
        const isEdgeX = c === 0 || c === cols;
        const isEdgeY = r === 0 || r === rows;
        const seed = r * 17 + c * 31;
        const jx = isEdgeX ? 0 : Math.sin(seed * 2.13) * cw * 0.24;
        const jy = isEdgeY ? 0 : Math.cos(seed * 1.77) * ch * 0.24;
        rowPts.push({ x: x0 + c * cw + jx, y: y0 + r * ch + jy });
      }
      pts.push(rowPts);
    }
    const oldStages = preserveStage ? tiles.map(t => t.stage) : [];
    const oldHits = preserveStage ? tiles.map(t => t.hitPt) : [];
    const next = [];
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const poly = [pts[r][c], pts[r][c + 1], pts[r + 1][c + 1], pts[r + 1][c]];
        const px = (poly[0].x + poly[1].x + poly[2].x + poly[3].x) * 0.25;
        const py = (poly[0].y + poly[1].y + poly[2].y + poly[3].y) * 0.25;
        next.push({
          poly, cx: px, cy: py,
          x: x0 + c * cw, y: y0 + r * ch, w: cw, h: ch,
          stage: preserveStage && idx < oldStages.length ? oldStages[idx] : 0,
          hitPt: preserveStage && idx < oldHits.length ? oldHits[idx] : null,
          frostSeed: (r * 7 + c * 13) * 0.65,
          sink: 0,
        });
        idx++;
      }
    }
    tiles = next;
  }

  function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
      if (((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-6) + xi)) inside = !inside;
    }
    return inside;
  }

  function blockGeo() {
    const sb = getStageBox();
    const sz = Math.min(206, W * 0.54, Math.max(115, sb.availH * 0.74));
    const dx = Math.round(24 * (sz / 206)), dy = Math.round(20 * (sz / 206)); // 3/4 立体顶面与右侧面厚重透视
    const x0 = cx - sz / 2 - dx * 0.35;
    const y0 = sb.scy - sz / 2 + 6;
    return { sz, dx, dy, x0, y0, bcx: x0 + sz * 0.5, bcy: y0 + sz * 0.5 };
  }

  function spawnIceShards(x, y, n = 10) {
    const bg = blockGeo();
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, spd = 2.4 + Math.random() * 6.0;
      const pts = [];
      const sides = 3 + (i % 3);
      for (let k = 0; k < sides; k++) {
        const pa = (k / sides) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const pr = 0.55 + Math.random() * 0.55;
        pts.push({ x: Math.cos(pa) * pr, y: Math.sin(pa) * pr });
      }
      shards.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 3.0,
        sz: 4.5 + Math.random() * 9.5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.30,
        life: 1.05, pts, floorY: bg.y0 + bg.sz + 8 + (Math.random() - 0.5) * 20,
      });
    }
    if (shards.length > 140) shards.splice(0, shards.length - 140);
  }

  // 生成写实折线渐细晶裂树（非卡通蓝粗线，而是带折角分支与内部半透明折射裂面的真冰裂！）
  function addCrystalCrack(ix, iy, power = 1) {
    const branches = 3 + Math.floor(Math.random() * 3);
    for (let b = 0; b < branches; b++) {
      const baseA = (b / branches) * Math.PI * 2 + (Math.random() - 0.5) * 0.9;
      const segs = 3 + Math.floor(Math.random() * 3);
      const pts = [{ x: ix, y: iy }];
      let px = ix, py = iy, ang = baseA;
      for (let s = 0; s < segs; s++) {
        const step = (14 + Math.random() * 20) * power * (1 - s * 0.14);
        ang += (Math.random() - 0.5) * 0.62;
        px += Math.cos(ang) * step;
        py += Math.sin(ang) * step;
        pts.push({ x: px, y: py });
        // 随机分叉细支裂纹
        if (s >= 1 && Math.random() < 0.65) {
          const subA = ang + (Math.random() < 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.55);
          const subLen = 10 + Math.random() * 18;
          cracks.push({
            pts: [{ x: px, y: py }, { x: px + Math.cos(subA) * subLen, y: py + Math.sin(subA) * subLen }],
            w: 0.75,
            depth: 0.55,
          });
        }
      }
      cracks.push({ pts, w: 1.55 + Math.random() * 0.45, depth: 0.95 });
    }
    // 内部半透明斜切折射光面（真冰受击后内部出现的多边形银白/冰蓝闪光面！）
    if (fracturePlanes.length < 22) {
      const a1 = Math.random() * Math.PI * 2;
      const a2 = a1 + 0.55 + Math.random() * 0.85;
      const r1 = 18 + Math.random() * 30;
      const r2 = 16 + Math.random() * 26;
      fracturePlanes.push({
        p0: { x: ix, y: iy },
        p1: { x: ix + Math.cos(a1) * r1, y: iy + Math.sin(a1) * r1 },
        p2: { x: ix + Math.cos(a2) * r2, y: iy + Math.sin(a2) * r2 },
        bright: Math.random() < 0.55,
      });
    }
  }

  function hitBlock(x, y) {
    if (freed) {
      // 防连点误清保护：解冻后至少展示 0.85 秒让玩家欣赏宝藏！
      if (freedCooldown > 0) return;
      resetMode();
      ASMR.glazePour(0);
      host && host.refreshUI();
      return;
    }
    const bg = blockGeo();
    const cxClamped = Math.max(bg.x0 + 18, Math.min(bg.x0 + bg.sz - 18, x));
    const cyClamped = Math.max(bg.y0 + 18, Math.min(bg.y0 + bg.sz - 18, y));
    hammerAnim = 1;
    impactFlash = 1;
    hammerPos = { x: cxClamped, y: cyClamped };
    const pan = Math.max(-0.7, Math.min(0.7, (cxClamped - cx) / (W * 0.45)));
    hp = Math.max(0, hp - 1);

    addCrystalCrack(cxClamped, cyClamped, 0.85 + (1 - hp / maxHp) * 0.55);
    spawnIceShards(cxClamped, cyClamped, hp === 0 ? 40 : 11);

    // 落在桌面水洼旁的零星碎冰碴
    for (let i = 0; i < (hp === 0 ? 12 : 2); i++) {
      if (deskChips.length < 30) {
        deskChips.push({
          x: bg.bcx + (Math.random() - 0.5) * (bg.sz * 1.15),
          y: bg.y0 + bg.sz + 4 + (Math.random() - 0.5) * 22,
          sz: 3.5 + Math.random() * 6,
          rot: Math.random() * 6,
        });
      }
    }

    if (hp === 0) {
      freed = true;
      freedCooldown = 0.90;
      freedAge = 0;
      ASMR.iceShatter(pan);
      ASMR.chime(0);
      host && host.burst(bg.bcx, bg.bcy, '#B8F2FF', 30, { shard: true });
      host && host.addScore(25, bg.bcx, bg.bcy - 64, `解冻 ${TREASURES[treasureIdx].name}!`, '#0EA5E9');
      host && host.toast(`❄️ 冰块彻底碎裂！取出「${TREASURES[treasureIdx].name}」`);
      host && host.shake(5.5);
    } else {
      ASMR.iceCrack(0.85 + (1 - hp / maxHp) * 0.35, pan);
      host && host.addScore(5, cxClamped, cyClamped - 24, '咔嚓冰裂!', '#38BDF8');
      host && host.shake(2.8);
    }
    host && host.refreshUI();
  }

  function shakeCup(ix = 0, iy = 0, fromSensor = false) {
    for (const cb of cubes) {
      cb.vx += ix !== 0 ? (ix + (Math.random() - 0.5) * 6) : ((Math.random() - 0.5) * 12);
      cb.vy += iy !== 0 ? (iy + (Math.random() - 0.5) * 6) : -(4.5 + Math.random() * 6.5);
      cb.vr += (Math.random() - 0.5) * 0.28;
    }
    cupShakeX = Math.max(-14, Math.min(14, ix || (Math.random() < 0.5 ? 10 : -10)));
    cupShakeY = Math.max(-10, Math.min(10, iy || -6));
    const nClinks = fromSensor ? 3 : 4;
    for (let i = 0; i < nClinks; i++) {
      addTimer(() => ASMR.glassClink(1.05 + Math.random() * 0.55, (Math.random() - 0.5) * 0.55), i * 48);
    }
    host && host.addScore(fromSensor ? 8 : 6, cx, cy - 60, fromSensor ? '体感摇冰!' : '叮当摇冰!', '#38BDF8');
    host && host.shake(2.4);
  }

  function onDeviceMotion(e) {
    if (!isActive || M().id !== 'cup') return;
    const g = e.accelerationIncludingGravity;
    if (g && (g.x !== null || g.y !== null)) {
      const gx = (g.x || 0), gy = (g.y || 0);
      cupTiltX = Math.max(-0.48, Math.min(0.48, -gx * 0.045));
      cupTiltY = Math.max(-0.35, Math.min(0.48, Math.max(-9.8, Math.min(9.8, -gy)) * 0.045));
      const a = e.acceleration;
      let ax = 0, ay = 0, mag = 0;
      if (a && a.x !== null && a.y !== null && (Math.abs(a.x) + Math.abs(a.y) + Math.abs(a.z || 0) > 0.1)) {
        ax = a.x; ay = a.y;
        mag = Math.hypot(a.x, a.y, a.z || 0);
      } else if (prevAcc) {
        ax = gx - prevAcc.x; ay = gy - prevAcc.y;
        mag = Math.hypot(ax, ay, (g.z || 0) - prevAcc.z);
      }
      prevAcc = { x: gx, y: gy, z: g.z || 0 };

      const now = performance.now();
      if (mag > 6.5 && now - lastMotionShake > 170) {
        lastMotionShake = now;
        ASMR.unlock();
        shakeCup(Math.max(-14, Math.min(14, ax * 1.15)), Math.max(-14, Math.min(14, -ay * 1.15)), true);
      }
    }
  }

  function disableMotionSensor(silent) {
    motionState = 'off';
    prevAcc = null;
    cupTiltX = 0;
    cupTiltY = 0.28;
    if (motionBound) {
      window.removeEventListener('devicemotion', onDeviceMotion);
      motionBound = false;
    }
    if (!silent) {
      host && host.toast('已关闭手机摇晃感应');
      host && host.refreshUI();
    }
  }

  async function toggleMotionSensor() {
    if (motionState === 'on') {
      disableMotionSensor(false);
      return;
    }
    await enableMotionSensor();
  }

  async function enableMotionSensor() {
    if (!window.isSecureContext && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      motionState = 'no_https';
      host && host.toast('手机摇晃感应需 HTTPS 网址（局域网 HTTP 被浏览器限制），也可直接左右甩滑冰杯哦！', 3400);
      host && host.refreshUI();
      return;
    }
    if (typeof DeviceMotionEvent === 'undefined') {
      motionState = 'denied';
      host && host.toast('当前设备不支持体感加速计，可直接滑动或点「摇晃冰杯」🥤', 2600);
      host && host.refreshUI();
      return;
    }
    try {
      if (typeof DeviceMotionEvent.requestPermission === 'function') {
        const res = await DeviceMotionEvent.requestPermission();
        if (res !== 'granted') {
          motionState = 'denied';
          host && host.toast('未授予运动与方向权限，可在 Safari 设置中开启或点按钮摇冰', 2800);
          host && host.refreshUI();
          return;
        }
      }
      prevAcc = null;
      lastMotionShake = 0;
      if (motionBound) {
        window.removeEventListener('devicemotion', onDeviceMotion);
        motionBound = false;
      }
      if (isActive) {
        window.addEventListener('devicemotion', onDeviceMotion, { passive: true });
        motionBound = true;
      }
      motionState = 'on';
      ASMR.chime(0);
      host && host.toast('📱 摇晃感应已开启！晃动手机听清脆冰块叮当！', 2600);
      host && host.refreshUI();
    } catch (_) {
      motionState = 'denied';
      host && host.toast('体感权限请求失败，请点按钮或手指甩滑冰杯摇晃 🥤', 2600);
      host && host.refreshUI();
    }
  }

  function renderUI() {
    const m = M();
    const pills = `<div class="sub-pills">${MODES.map((it, i) => `<button class="pill ${i === modeIdx ? 'on' : ''}" data-act="mode" data-v="${i}">${it.name}</button>`).join('')}</div>`;
    if (m.id === 'block') {
      const pct = Math.round(((maxHp - hp) / maxHp) * 100);
      const tName = TREASURES[treasureIdx].name;
      const hitLabel = freed ? '🧊 冰封新宝藏' : '🔨 猛敲一锤';
      return `${pills}
        <div class="sub-stat-bar"><span>冰裂进度 <b>${pct}%</b></span><span class="stat-hint">${freed ? `已取出「${tName}」✨` : `冰封中：${tName}`}</span></div>
        <div class="sub-actions"><button class="act-btn primary-press" data-act="hit">${hitLabel}</button><button class="act-btn" data-act="reset">🔄 换新蓝冰</button></div>`;
    }
    if (m.id === 'cup') {
      const showShake = canUsePhoneShake();
      const sLabel = motionState === 'on' ? '✅ 摇晃已开·点关' : '📱 点此开启摇晃';
      const sHint = showShake
        ? (motionState === 'on' ? '📱 摇晃已开启·晃动听叮当' : '甩滑屏幕或点左下角开启摇晃')
        : '甩滑冰杯或点下方摇冰听叮当';
      const motionBtn = showShake ? `<button class="act-btn ${motionState === 'on' ? 'on' : ''}" data-act="motion">${sLabel}</button>` : '';
      return `${pills}
        <div class="sub-stat-bar"><span>冰块数量 <b>${cubes.length}</b> 颗</span><span class="stat-hint">${sHint}</span></div>
        <div class="sub-actions">${motionBtn}<button class="act-btn primary-press" data-act="shake">🥤 摇冰杯</button></div>`;
    }
    const left = tiles.filter(t => t.stage < 2).length;
    return `${pills}
      <div class="sub-stat-bar"><span>完整冰面 <b>${left}/${tiles.length}</b></span><span class="stat-hint">轻点或滑过冰面咔嚓踩碎</span></div>
      <div class="sub-actions"><button class="act-btn primary-press" data-act="reset">❄️ 重新结冰</button></div>`;
  }

  function onAction(act, val) {
    if (act === 'mode') {
      modeIdx = +val;
      if (M().id !== 'cup' && motionState === 'on') disableMotionSensor(true);
      resetMode(); host && host.setHint && host.setHint(M().hint); host && host.refreshUI();
    } else if (act === 'hit') {
      if (freed) {
        freedCooldown = 0;
        resetMode();
        ASMR.glazePour(0);
        host && host.refreshUI();
      } else {
        const bg = blockGeo();
        hitBlock(bg.bcx + (Math.random() - 0.5) * 90, bg.bcy + (Math.random() - 0.5) * 90);
      }
    } else if (act === 'shake') {
      shakeCup();
    } else if (act === 'motion') {
      toggleMotionSensor();
    } else if (act === 'reset') {
      resetMode(); ASMR.glazePour(0); host && host.refreshUI();
    }
  }

  function layoutTiles() {
    buildOrganicIceTiles(tiles.length === 25);
  }

  function resize(w, h) {
    W = w; H = h; cx = w / 2; cy = h * 0.47;
    if (!cubes.length || !tiles.length) {
      resetMode();
      host && host.refreshUI();
    } else {
      layoutTiles();
    }
  }

  function onDown(x, y) {
    press = { x, y, px: x, py: y };
    const m = M();
    if (m.id === 'block') {
      const bg = blockGeo();
      if (freed || (x >= bg.x0 - 20 && x <= bg.x0 + bg.sz + bg.dx + 20 && y >= bg.y0 - bg.dy - 20 && y <= bg.y0 + bg.sz + 24)) {
        hitBlock(x, y);
      }
    } else if (m.id === 'cup') {
      for (const cb of cubes) {
        const d = Math.hypot(cb.x - x, cb.y - y);
        if (d < 64) { cb.vx += (cb.x - x) * 0.14; cb.vy += (cb.y - y) * 0.14 - 2.5; cb.vr += (Math.random() - 0.5) * 0.18; }
      }
      ASMR.glassClink(1.15 + Math.random() * 0.45, (x - cx) / (W * 0.5));
      host && host.addScore(2, x, y - 16, '叮当!', '#38BDF8');
    } else if (m.id === 'sheet') {
      tapSheetAt(x, y);
    }
  }

  function tapSheetAt(x, y) {
    for (const t of tiles) {
      if (t.stage >= 2) continue;
      if (t.poly ? pointInPoly(x, y, t.poly) : (x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h)) {
        t.stage++;
        t.hitPt = { x, y };
        const tx = t.cx || (t.x + t.w / 2), ty = t.cy || (t.y + t.h / 2);
        const pan = Math.max(-0.7, Math.min(0.7, (tx - cx) / (W * 0.45)));
        if (t.stage === 1) {
          ASMR.iceCrack(0.85 + Math.random() * 0.25, pan);
          spawnIceShards(x, y, 6);
        } else {
          ASMR.iceShatter(pan);
          spawnIceShards(x, y, 14);
          ripples.push({ x, y, r: 8, life: 1 });
          ripples.push({ x, y, r: 2, life: 0.72 });
          host && host.addScore(5, tx, ty - 14, '碎冰落水!', '#0EA5E9');
        }
        host && host.refreshUI();
        if (tiles.every(it => it.stage >= 2)) {
          addTimer(() => { resetMode(); host && host.toast('整片冰湖踩碎啦！已重新结冰 ❄️'); host && host.refreshUI(); }, 900);
        }
        break;
      }
    }
  }

  function onMove(x, y) {
    if (!press) return;
    const vx = x - press.px, vy = y - press.py;
    press.px = x; press.py = y;
    if (M().id === 'cup' && Math.hypot(vx, vy) > 3) {
      cupShakeX = Math.max(-14, Math.min(14, cupShakeX + vx * 0.35));
      cupShakeY = Math.max(-10, Math.min(10, cupShakeY + vy * 0.25));
      for (const cb of cubes) {
        const d = Math.hypot(cb.x - x, cb.y - y);
        const f = d < 64 ? 0.30 : 0.12;
        cb.vx += vx * f; cb.vy += vy * f; cb.vr += vx * 0.012;
      }
      if (Math.random() < 0.26) ASMR.glassClink(1.08 + Math.random() * 0.5, (x - cx) / (W * 0.5));
    } else if (M().id === 'sheet' && Math.hypot(vx, vy) > 5) {
      tapSheetAt(x, y);
    }
  }
  function onUp() { press = null; }

  function update(dt) {
    tSec += dt;
    if (hammerAnim > 0) hammerAnim = Math.max(0, hammerAnim - dt * 5.2);
    if (impactFlash > 0) impactFlash = Math.max(0, impactFlash - dt * 6.5);
    if (freed) {
      freedAge += dt;
      if (freedCooldown > 0) freedCooldown = Math.max(0, freedCooldown - dt);
    }
    for (let i = shards.length - 1; i >= 0; i--) {
      const s = shards[i];
      s.x += s.vx; s.y += s.vy; s.vy += 0.32; s.rot += s.vr; s.life -= dt * 1.15;
      if (s.life <= 0) shards.splice(i, 1);
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].r += dt * 75; ripples[i].life -= dt * 1.4;
      if (ripples[i].life <= 0) ripples.splice(i, 1);
    }
    if (M().id === 'cup') {
      cupShakeX *= 0.84; cupShakeY *= 0.84;
      const cg = cupGeo();
      const minX = cx - cg.botW * 0.44, maxX = cx + cg.botW * 0.44;
      const minY = cg.y0 + 26 * cg.sc, maxY = cg.y0 + cg.ch - 26 * cg.sc;
      for (const cb of cubes) {
        cb.vx += cupTiltX; cb.vy += cupTiltY;
        cb.x += cb.vx; cb.y += cb.vy; cb.rot += cb.vr;
        cb.vx *= 0.96; cb.vy *= 0.96; cb.vr *= 0.96;
        if (cb.x < minX) {
          if (Math.abs(cb.vx) > 3.2 && Math.random() < 0.35) ASMR.glassClink(1.15 + Math.random() * 0.4, -0.45);
          cb.x = minX; cb.vx *= -0.62;
        }
        if (cb.x > maxX) {
          if (Math.abs(cb.vx) > 3.2 && Math.random() < 0.35) ASMR.glassClink(1.15 + Math.random() * 0.4, 0.45);
          cb.x = maxX; cb.vx *= -0.62;
        }
        if (cb.y < minY) { cb.y = minY; cb.vy *= -0.45; }
        if (cb.y > maxY) {
          if (Math.abs(cb.vy) > 4.0 && Math.random() < 0.28) ASMR.glassClink(1.0 + Math.random() * 0.35, 0);
          cb.y = maxY; cb.vy *= -0.48;
        }
      }
      for (let i = 0; i < cubes.length; i++) for (let j = i + 1; j < cubes.length; j++) {
        const a = cubes[i], b = cubes[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.1;
        const minD = (a.sz + b.sz) * 0.45;
        if (d < minD) {
          const push = (minD - d) * 0.35, nx = dx / d, ny = dy / d;
          a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
        }
      }
    }
  }

  // =========================================================================
  // 4 款纯 Canvas 3D 高精璀璨宝藏（零 Emoji 字体依赖，iOS/Android/微信 100% 永不消失！）
  // =========================================================================
  function drawTreasure(ctx, idx, x, y, isFreed) {
    const item = TREASURES[idx] || TREASURES[0];
    const floatY = isFreed ? Math.sin(tSec * 2.8) * 6 - Math.min(10, freedAge * 18) : 0;
    const sc = isFreed ? 1.18 + Math.sin(tSec * 3.5) * 0.03 : 0.96;

    ctx.save();
    ctx.translate(x, y + floatY);
    ctx.scale(sc, sc);

    // 宝藏柔光晕（解冻后绽放璀璨星环！）
    const haloR = isFreed ? 92 : 58;
    const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, haloR);
    halo.addColorStop(0, isFreed ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.50)');
    halo.addColorStop(0.45, item.glow + (isFreed ? '55' : '28'));
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, haloR, 0, Math.PI * 2); ctx.fill();

    if (item.id === 'diamond') {
      // 1. 极地多面切割蓝钻（冠部台面 + 星小面 + 亭部深蓝火彩 + 镜面高光！）
      ctx.beginPath();
      ctx.moveTo(-34, -22); ctx.lineTo(34, -22); ctx.lineTo(50, -4); ctx.lineTo(0, 48); ctx.lineTo(-50, -4);
      ctx.closePath();
      const dg = ctx.createLinearGradient(-44, -24, 36, 46);
      dg.addColorStop(0, '#E0F7FF'); dg.addColorStop(0.28, '#38BDF8'); dg.addColorStop(0.68, '#0284C7'); dg.addColorStop(1, '#1E3A8A');
      ctx.fillStyle = dg; ctx.fill();

      // 左上明亮冠面
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath(); ctx.moveTo(-34, -22); ctx.lineTo(0, -22); ctx.lineTo(-14, -4); ctx.lineTo(-50, -4); ctx.closePath(); ctx.fill();
      // 顶部中央台面
      ctx.fillStyle = 'rgba(224, 249, 255, 0.85)';
      ctx.beginPath(); ctx.moveTo(-22, -22); ctx.lineTo(22, -22); ctx.lineTo(14, -4); ctx.lineTo(-14, -4); ctx.closePath(); ctx.fill();
      // 亭部折射亮面 & 深海蓝切面
      ctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
      ctx.beginPath(); ctx.moveTo(-50, -4); ctx.lineTo(-14, -4); ctx.lineTo(0, 48); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(3, 105, 161, 0.55)';
      ctx.beginPath(); ctx.moveTo(14, -4); ctx.lineTo(50, -4); ctx.lineTo(0, 48); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.65)';
      ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(14, -4); ctx.lineTo(0, 48); ctx.closePath(); ctx.fill();

      // 锐利棱线与星芒反光
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-34, -22); ctx.lineTo(34, -22); ctx.lineTo(50, -4); ctx.lineTo(0, 48); ctx.lineTo(-50, -4); ctx.closePath();
      ctx.moveTo(-50, -4); ctx.lineTo(50, -4);
      ctx.moveTo(-22, -22); ctx.lineTo(-14, -4); ctx.lineTo(0, 48);
      ctx.moveTo(22, -22); ctx.lineTo(14, -4); ctx.lineTo(0, 48);
      ctx.stroke();
    } else if (item.id === 'rose') {
      // 2. 冰封立体丝绒红玫瑰（青翠花茎叶 + 多层卷边红丝绒花瓣 + 露珠高光！）
      ctx.strokeStyle = '#15803D'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(4, 34, -3, 52); ctx.stroke();
      // 左右翠绿叶与花萼
      const leafG = ctx.createLinearGradient(-28, 22, 28, 42);
      leafG.addColorStop(0, '#4ADE80'); leafG.addColorStop(1, '#15803D');
      ctx.fillStyle = leafG;
      ctx.beginPath(); ctx.ellipse(-18, 36, 15, 7, -0.45, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(17, 32, 14, 6.5, 0.42, 0, Math.PI * 2); ctx.fill();
      // 外层深红丝绒花瓣
      const petals = [
        { x: -16, y: -4, rx: 22, ry: 26, rot: -0.35, c0: '#FB7185', c1: '#9F1239' },
        { x: 16,  y: -2, rx: 22, ry: 26, rot: 0.32,  c0: '#F43F5E', c1: '#881337' },
        { x: 0,   y: -14, rx: 24, ry: 22, rot: 0,    c0: '#FDA4AF', c1: '#BE123C' },
        { x: -10, y: 6,  rx: 20, ry: 20, rot: -0.2,  c0: '#FF5C77', c1: '#9F1239' },
        { x: 11,  y: 6,  rx: 20, ry: 20, rot: 0.22,  c0: '#E11D48', c1: '#881337' },
        { x: 0,   y: 0,  rx: 18, ry: 19, rot: 0,     c0: '#FF758F', c1: '#BE123C' },
      ];
      for (const p of petals) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        const pg = ctx.createRadialGradient(-5, -8, 2, 0, 2, p.ry * 1.1);
        pg.addColorStop(0, p.c0); pg.addColorStop(1, p.c1);
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 228, 232, 0.38)'; ctx.lineWidth = 1.1; ctx.stroke();
        ctx.restore();
      }
      // 玫瑰花心精致螺旋瓣
      ctx.strokeStyle = '#7F1D1D'; ctx.lineWidth = 2.0; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 3.4; a += 0.22) {
        const rr = 1.8 + a * 1.35;
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr * 0.85 - 2;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      // 剔透花瓣水珠
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.beginPath(); ctx.arc(-11, -12, 3.0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(14, 2, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (item.id === 'crown') {
      // 3. 冰雪鎏金皇冠（3D 雕花香槟金冠体 + 红蓝主宝 + 珍珠冠尖！）
      const cg = ctx.createLinearGradient(-44, -22, 44, 34);
      cg.addColorStop(0, '#FEF08A'); cg.addColorStop(0.35, '#F59E0B'); cg.addColorStop(0.7, '#FDE047'); cg.addColorStop(1, '#B45309');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(-38, 24);
      ctx.lineTo(-46, -14); ctx.lineTo(-20, 4); ctx.lineTo(0, -32); ctx.lineTo(20, 4); ctx.lineTo(46, -14); ctx.lineTo(38, 24);
      ctx.quadraticCurveTo(0, 34, -38, 24);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 251, 235, 0.90)'; ctx.lineWidth = 1.8; ctx.stroke();
      // 底部厚金环
      const bandG = ctx.createLinearGradient(-40, 18, 40, 32);
      bandG.addColorStop(0, '#D97706'); bandG.addColorStop(0.5, '#FEF08A'); bandG.addColorStop(1, '#92400E');
      ctx.fillStyle = bandG;
      ctx.beginPath(); ctx.roundRect(-40, 16, 80, 14, 7); ctx.fill();
      // 冠尖三颗圆润珍珠
      [[-46, -16], [0, -35], [46, -16]].forEach(([px, py]) => {
        const pg = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, 7);
        pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.6, '#E0F2FE'); pg.addColorStop(1, '#93C5FD');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, 6.2, 0, Math.PI * 2); ctx.fill();
      });
      // 中央冰蓝主钻 + 两侧红宝石
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(8, 8); ctx.lineTo(0, 20); ctx.lineTo(-8, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#E0F2FE'; ctx.beginPath(); ctx.arc(-2, 5, 2.5, 0, Math.PI * 2); ctx.fill();
      [-22, 22].forEach(gx => {
        ctx.fillStyle = '#F43F5E'; ctx.beginPath(); ctx.arc(gx, 14, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFE4E6'; ctx.beginPath(); ctx.arc(gx - 1.5, 12.5, 1.5, 0, Math.PI * 2); ctx.fill();
      });
    } else {
      // 4. 人鱼珍珠贝（珠光贝壳扇翼 + 温润粉白大明珠！）
      const shG = ctx.createRadialGradient(-8, -12, 6, 0, 8, 52);
      shG.addColorStop(0, '#FFF1F7'); shG.addColorStop(0.5, '#FBCFE8'); shG.addColorStop(1, '#DB2777');
      ctx.fillStyle = shG;
      ctx.beginPath();
      ctx.moveTo(0, 34);
      ctx.bezierCurveTo(-48, 22, -52, -24, -22, -34);
      ctx.quadraticCurveTo(0, -44, 22, -34);
      ctx.bezierCurveTo(52, -24, 48, 22, 0, 34);
      ctx.closePath(); ctx.fill();
      // 贝壳放射棱纹
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; ctx.lineWidth = 1.6;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(0, 30); ctx.quadraticCurveTo(i * 11, -2, i * 13, -30 + Math.abs(i) * 4); ctx.stroke();
      }
      // 居中温润粉白大珍珠
      const pG = ctx.createRadialGradient(-7, -2, 2, 0, 6, 20);
      pG.addColorStop(0, '#FFFFFF'); pG.addColorStop(0.45, '#FDF2F8'); pG.addColorStop(0.82, '#F9A8D4'); pG.addColorStop(1, '#BE185D');
      ctx.fillStyle = pG;
      ctx.beginPath(); ctx.arc(0, 6, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(-6, -1, 5.5, 3.2, -0.5, 0, Math.PI * 2); ctx.fill();
    }

    // 璀璨动态四角星芒（解冻后闪耀更明显！）
    const starPts = isFreed
      ? [[-46, -34, 10], [44, -28, 9], [36, 36, 7], [-38, 32, 8]]
      : [[-28, -24, 6], [28, -16, 5]];
    starPts.forEach(([sx, sy, sr], k) => {
      const pulse = 0.55 + Math.sin(tSec * 4.2 + k * 1.7) * 0.45;
      const r = sr * pulse;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.55 + pulse * 0.45})`;
      ctx.beginPath();
      ctx.moveTo(sx, sy - r); ctx.lineTo(sx + r * 0.22, sy - r * 0.22);
      ctx.lineTo(sx + r, sy); ctx.lineTo(sx + r * 0.22, sy + r * 0.22);
      ctx.lineTo(sx, sy + r); ctx.lineTo(sx - r * 0.22, sy + r * 0.22);
      ctx.lineTo(sx - r, sy); ctx.lineTo(sx - r * 0.22, sy - r * 0.22);
      ctx.closePath(); ctx.fill();
    });

    ctx.restore();
  }

  function draw(ctx) {
    const m = M();
    if (m.id === 'block') {
      const bg = blockGeo();
      const { sz, dx, dy, x0, y0, bcx, bcy } = bg;

      // 0. 极地微寒浅冰蓝微距影棚桌面氛围（干净清新、凸显冰块透明折射！）
      const studioG = ctx.createLinearGradient(0, 0, 0, H);
      studioG.addColorStop(0, '#F7FBFE');
      studioG.addColorStop(0.62, '#EDF6FC');
      studioG.addColorStop(1, '#DCEBF6');
      ctx.fillStyle = studioG;
      ctx.fillRect(0, -24, W, H + 104);

      ctx.save();
      // 1. 底部融水洼 + 真实冰块蓝绿折射焦散投影
      const baseY = y0 + sz + 8;
      // 柔和接地接触影
      ctx.fillStyle = 'rgba(12, 74, 110, 0.16)';
      ctx.beginPath(); ctx.ellipse(bcx + 12, baseY + 4, sz * 0.62, 22, 0, 0, Math.PI * 2); ctx.fill();

      // 清透融水洼（带边缘暗色水膜 + 冰蓝焦散亮心 + 锐利水边高光！）
      const puddleG = ctx.createRadialGradient(bcx - 10, baseY + 2, 16, bcx + 6, baseY + 4, sz * 0.78);
      puddleG.addColorStop(0, 'rgba(165, 243, 252, 0.68)');
      puddleG.addColorStop(0.45, 'rgba(56, 189, 248, 0.34)');
      puddleG.addColorStop(0.82, 'rgba(14, 165, 233, 0.16)');
      puddleG.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = puddleG;
      ctx.beginPath(); ctx.ellipse(bcx + 8, baseY + 4, sz * 0.74, 29, 0, 0, Math.PI * 2); ctx.fill();
      // 水洼前沿液面亮线
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(bcx + 8, baseY + 4, sz * 0.64, 21, 0, 0.12, Math.PI - 0.12); ctx.stroke();

      // 散落在水洼旁的碎冰碴
      for (const dc of deskChips) {
        ctx.save(); ctx.translate(dc.x, dc.y); ctx.rotate(dc.rot);
        ctx.fillStyle = 'rgba(224, 247, 255, 0.85)';
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)'; ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-dc.sz, -dc.sz * 0.25); ctx.lineTo(dc.sz * 0.6, -dc.sz * 0.6);
        ctx.lineTo(dc.sz, dc.sz * 0.4); ctx.lineTo(-dc.sz * 0.3, dc.sz * 0.65);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // 2. 如果尚未解冻：先画冰块后壁/底壁内部折光 -> 再画内部 3D 宝藏 -> 再叠画清透 3D 冰体与真晶裂！
      if (!freed) {
        // 冰块背面与底面深蓝冰川折射底色（透过透明冰体隐约可见的立体厚度感！）
        const backG = ctx.createLinearGradient(x0, y0 - dy, x0 + sz + dx, y0 + sz);
        backG.addColorStop(0, 'rgba(207, 244, 255, 0.58)');
        backG.addColorStop(0.5, 'rgba(125, 211, 252, 0.34)');
        backG.addColorStop(1, 'rgba(14, 116, 178, 0.42)');
        ctx.fillStyle = backG;
        ctx.beginPath();
        ctx.moveTo(x0 + 12, y0);
        ctx.lineTo(x0 + dx + 12, y0 - dy);
        ctx.lineTo(x0 + sz + dx - 10, y0 - dy);
        ctx.lineTo(x0 + sz + dx, y0 - dy + 10);
        ctx.lineTo(x0 + sz + dx, y0 + sz - dy - 10);
        ctx.lineTo(x0 + sz - 8, y0 + sz);
        ctx.lineTo(x0 + 12, y0 + sz);
        ctx.closePath();
        ctx.fill();
      }

      // 3. 3D 高精璀璨矢量宝藏（手机端 100% 永不消失！）
      drawTreasure(ctx, treasureIdx, bcx + 4, bcy, freed);

      if (freed) {
        // 解冻后底部柔光提示
        ctx.save();
        ctx.font = '700 13px -apple-system, sans-serif';
        ctx.fillStyle = '#0369A1';
        ctx.textAlign = 'center';
        ctx.fillText(`✨ 已解冻「${TREASURES[treasureIdx].name}」· 点一下再冰封下一件`, cx, baseY + 46);
        ctx.restore();
      } else {
        // 4. 冰块顶部折射晶面（3/4 立体顶面，带斜光带与棱脊高光！）
        const traceTopFace = () => {
          ctx.beginPath();
          ctx.moveTo(x0 + 14, y0 + 2);
          ctx.lineTo(x0 + dx + 14, y0 - dy);
          ctx.lineTo(x0 + sz + dx - 12, y0 - dy);
          ctx.lineTo(x0 + sz - 12, y0 + 2);
          ctx.closePath();
        };
        const topG = ctx.createLinearGradient(x0, y0 - dy, x0 + sz + dx, y0);
        topG.addColorStop(0, 'rgba(248, 253, 255, 0.92)');
        topG.addColorStop(0.38, 'rgba(196, 240, 255, 0.64)');
        topG.addColorStop(0.75, 'rgba(125, 211, 252, 0.56)');
        topG.addColorStop(1, 'rgba(232, 249, 255, 0.88)');
        ctx.fillStyle = topG;
        traceTopFace(); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 1.3; ctx.stroke();

        // 5. 冰块右侧 3D 厚度侧面（深冰川青蓝全反射，瞬间建立真 3D 块体感！）
        const traceRightFace = () => {
          ctx.beginPath();
          ctx.moveTo(x0 + sz - 12, y0 + 2);
          ctx.lineTo(x0 + sz + dx - 12, y0 - dy);
          ctx.quadraticCurveTo(x0 + sz + dx, y0 - dy + 2, x0 + sz + dx, y0 - dy + 14);
          ctx.lineTo(x0 + sz + dx, y0 + sz - dy - 12);
          ctx.quadraticCurveTo(x0 + sz + dx - 2, y0 + sz - dy + 2, x0 + sz - 10, y0 + sz - 2);
          ctx.lineTo(x0 + sz - 2, y0 + sz - 14);
          ctx.lineTo(x0 + sz - 2, y0 + 14);
          ctx.closePath();
        };
        const rightG = ctx.createLinearGradient(x0 + sz - 10, y0, x0 + sz + dx, y0 + sz);
        rightG.addColorStop(0, 'rgba(186, 236, 255, 0.72)');
        rightG.addColorStop(0.32, 'rgba(56, 189, 248, 0.62)');
        rightG.addColorStop(0.76, 'rgba(2, 132, 199, 0.70)');
        rightG.addColorStop(1, 'rgba(14, 116, 178, 0.78)');
        ctx.fillStyle = rightG;
        traceRightFace(); ctx.fill();
        ctx.strokeStyle = 'rgba(224, 247, 255, 0.78)'; ctx.lineWidth = 1.2; ctx.stroke();

        // 6. 冰块正面厚重晶透前壁（中心极透看清宝藏 + 四周真实冰层厚边全反射 + 冰冻微气泡列 + 内部折射光面 + 锐利分叉晶裂！）
        ctx.save();
        ctx.beginPath(); ctx.roundRect(x0, y0, sz, sz, 16); ctx.clip();

        // 6a. 光学透明径向渐变：中心几乎玻璃般透明（alpha 0.10），边缘形成真实厚冰的深青蓝折射壁！
        const ig = ctx.createRadialGradient(bcx - 16, bcy - 16, 22, bcx, bcy, sz * 0.74);
        ig.addColorStop(0, 'rgba(240, 252, 255, 0.10)');
        ig.addColorStop(0.46, 'rgba(186, 236, 255, 0.22)');
        ig.addColorStop(0.76, 'rgba(56, 189, 248, 0.44)');
        ig.addColorStop(0.92, 'rgba(3, 105, 161, 0.56)');
        ig.addColorStop(1, 'rgba(224, 249, 255, 0.85)');
        ctx.fillStyle = ig; ctx.fillRect(x0, y0, sz, sz);

        // 6b. 冰层内部斜向玻璃镜面反光带
        const band = ctx.createLinearGradient(x0, y0, x0 + sz, y0 + sz);
        band.addColorStop(0, 'rgba(255, 255, 255, 0.48)');
        band.addColorStop(0.18, 'rgba(255, 255, 255, 0.04)');
        band.addColorStop(0.46, 'rgba(255, 255, 255, 0.18)');
        band.addColorStop(0.56, 'rgba(255, 255, 255, 0)');
        band.addColorStop(0.84, 'rgba(186, 242, 255, 0.16)');
        band.addColorStop(1, 'rgba(255, 255, 255, 0.36)');
        ctx.fillStyle = band; ctx.fillRect(x0, y0, sz, sz);

        // 6c. 底部与四角微霜云雾（真实大冰块边缘微白冻雾！）
        const frostBot = ctx.createLinearGradient(0, y0 + sz - 42, 0, y0 + sz);
        frostBot.addColorStop(0, 'rgba(255, 255, 255, 0)');
        frostBot.addColorStop(1, 'rgba(240, 250, 255, 0.46)');
        ctx.fillStyle = frostBot; ctx.fillRect(x0, y0 + sz - 42, sz, 42);

        // 6d. 真实冰冻气泡列（细小密集微气泡与竖向气泡针）
        for (const bb of ICE_BUBBLES) {
          const bx = bcx + bb.ux * (sz - 22), by = bcy + bb.uy * (sz - 22);
          ctx.fillStyle = `rgba(255, 255, 255, ${bb.alpha})`;
          if (bb.streak) {
            ctx.save(); ctx.translate(bx, by); ctx.rotate(bb.ang);
            ctx.beginPath(); ctx.ellipse(0, 0, bb.r * 0.45, bb.len, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          } else {
            ctx.beginPath(); ctx.arc(bx, by, bb.r, 0, Math.PI * 2); ctx.fill();
          }
        }

        // 6e. 内部受击斜裂光面（真实冰块被敲后内部泛起的银白/浅蓝棱面反光！）
        for (const fp of fracturePlanes) {
          ctx.fillStyle = fp.bright ? 'rgba(255, 255, 255, 0.24)' : 'rgba(125, 211, 252, 0.20)';
          ctx.beginPath();
          ctx.moveTo(fp.p0.x, fp.p0.y); ctx.lineTo(fp.p1.x, fp.p1.y); ctx.lineTo(fp.p2.x, fp.p2.y);
          ctx.closePath(); ctx.fill();
        }

        // 6f. 真实锐利渐细晶裂网（细暗折射边 + 极细银白晶裂心，告别粗蓝塑料管！）
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const cr of cracks) {
          const pts = cr.pts;
          if (!pts || pts.length < 2) continue;
          // 轻微偏移的深冰蓝折射重影
          ctx.strokeStyle = `rgba(3, 105, 161, ${0.42 * cr.depth})`;
          ctx.lineWidth = cr.w + 0.9;
          ctx.beginPath();
          ctx.moveTo(pts[0].x + 0.9, pts[0].y + 1.1);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x + 0.9, pts[i].y + 1.1);
          ctx.stroke();
          // 锐利银白冰裂主缝
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.95 * cr.depth})`;
          ctx.lineWidth = cr.w;
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
          ctx.stroke();
        }

        // 敲击瞬间冰面冷白微闪
        if (impactFlash > 0) {
          const fl = ctx.createRadialGradient(hammerPos.x, hammerPos.y, 2, hammerPos.x, hammerPos.y, 56);
          fl.addColorStop(0, `rgba(255, 255, 255, ${impactFlash * 0.72})`);
          fl.addColorStop(1, 'rgba(186, 230, 253, 0)');
          ctx.fillStyle = fl; ctx.fillRect(x0, y0, sz, sz);
        }

        // 6g. 内侧立体玻璃倒角厚壁暗线 + 锐利左/上高光脊线
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.34)'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.roundRect(x0 + 5, y0 + 5, sz - 10, sz - 10, 13); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x0 + 16, y0 + 2); ctx.lineTo(x0 + sz - 16, y0 + 2);
        ctx.moveTo(x0 + 2, y0 + 16); ctx.lineTo(x0 + 2, y0 + sz - 18);
        ctx.stroke();
        ctx.restore();

        // 7. 冰块外缘细腻晶莹轮廓 + 飘散冷白寒雾
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(x0, y0, sz, sz, 16); ctx.stroke();

        for (const fm of frostMist) {
          const prog = ((tSec * fm.sp + fm.ph * 28) % 90) / 90;
          const mx = bcx + fm.ox + Math.sin(tSec * 1.4 + fm.ph) * 10;
          const my = y0 + sz - 12 + prog * 28;
          const a = Math.sin(prog * Math.PI) * 0.16;
          ctx.fillStyle = `rgba(230, 248, 255, ${a})`;
          ctx.beginPath(); ctx.arc(mx, my, fm.r * (0.8 + prog * 0.5), 0, Math.PI * 2); ctx.fill();
        }
      }

      // 8. 精致金属锤头 + 胡桃木柄敲冰锤
      if (hammerAnim > 0) {
        ctx.save(); ctx.translate(hammerPos.x + 28, hammerPos.y - 26); ctx.rotate(-0.62 + (1 - hammerAnim) * 0.92);
        const hg = ctx.createLinearGradient(-4, 0, 4, 0);
        hg.addColorStop(0, '#5C3A21'); hg.addColorStop(0.5, '#A06D43'); hg.addColorStop(1, '#3D2414');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.roundRect(-4.5, 0, 9, 58, 4); ctx.fill();
        const mg = ctx.createLinearGradient(-22, -16, 22, 6);
        mg.addColorStop(0, '#F8FAFC'); mg.addColorStop(0.5, '#94A3B8'); mg.addColorStop(1, '#475569');
        ctx.fillStyle = mg; ctx.beginPath(); ctx.roundRect(-23, -15, 46, 20, 6); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    } else if (m.id === 'cup') {
      // 超拟真微锥形玻璃脆冰杯（双层杯壁反光 + 26 颗立体倒角带冰心冰块 + 外壁冷雾凝水珠！）
      const studioG = ctx.createLinearGradient(0, 0, 0, H);
      studioG.addColorStop(0, '#F7FBFE'); studioG.addColorStop(1, '#DFEEF8');
      ctx.fillStyle = studioG; ctx.fillRect(0, -24, W, H + 104);

      ctx.save();
      ctx.translate(cupShakeX, cupShakeY);
      const cg2 = cupGeo();
      const { topW, botW, ch, y0 } = cg2;
      const traceCup = () => {
        ctx.beginPath();
        ctx.moveTo(cx - topW / 2, y0);
        ctx.lineTo(cx + topW / 2, y0);
        ctx.lineTo(cx + botW / 2, y0 + ch - 18);
        ctx.quadraticCurveTo(cx + botW / 2, y0 + ch, cx + botW / 2 - 20, y0 + ch);
        ctx.lineTo(cx - botW / 2 + 20, y0 + ch);
        ctx.quadraticCurveTo(cx - botW / 2, y0 + ch, cx - botW / 2, y0 + ch - 18);
        ctx.closePath();
      };
      ctx.fillStyle = 'rgba(14, 90, 140, 0.16)';
      ctx.beginPath(); ctx.ellipse(cx, y0 + ch + 10, botW * 0.56, 14, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save(); traceCup(); ctx.clip();
      const wg = ctx.createLinearGradient(cx, y0, cx, y0 + ch);
      wg.addColorStop(0, 'rgba(224, 246, 255, 0.34)');
      wg.addColorStop(0.35, 'rgba(142, 224, 255, 0.44)');
      wg.addColorStop(1, 'rgba(24, 152, 232, 0.58)');
      ctx.fillStyle = wg; ctx.fillRect(cx - topW, y0, topW * 2, ch);

      for (const cb of cubes) {
        const s = cb.sz;
        ctx.save(); ctx.translate(cb.x, cb.y); ctx.rotate(cb.rot);
        const cg = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
        cg.addColorStop(0, 'rgba(255, 255, 255, 0.90)');
        cg.addColorStop(0.45, 'rgba(196, 240, 255, 0.58)');
        cg.addColorStop(1, 'rgba(56, 189, 248, 0.72)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.roundRect(-s / 2, -s / 2, s, s, 6); ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.44)';
        ctx.beginPath(); ctx.roundRect(-s * 0.22, -s * 0.22, s * 0.44, s * 0.44, 3); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(-s / 2, -s / 2, s, s, 6); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.fillRect(cx - topW / 2 + 12, y0 + 10, 14, ch - 26);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(cx + topW / 2 - 22, y0 + 10, 8, ch - 26);
      ctx.restore();

      traceCup(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(cx, y0, topW / 2, 10, 0, 0, Math.PI * 2); ctx.stroke();
      for (const dr of CUP_DROPS) {
        const dx = cx - (botW / 2) + dr.ux * botW;
        const dy = y0 + dr.uy * ch;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.beginPath(); ctx.arc(dx, dy, dr.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(dx - dr.r * 0.3, dy - dr.r * 0.3, dr.r * 0.36, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else {
      // 贝加尔湖通透蓝冰湖面（雪霜岸缘 + 深蓝翡翠湖底卵石与水波焦散 + 自然不规则多边形立厚冰板 + 放射晶裂！）
      const studioBg = ctx.createLinearGradient(0, 0, 0, H);
      studioBg.addColorStop(0, '#F1F8FD'); studioBg.addColorStop(1, '#DCECF7');
      ctx.fillStyle = studioBg; ctx.fillRect(0, -24, W, H + 104);

      const sbL = getStageBox();
      const lakeW = Math.max(120, Math.min(316, W - 46));
      const lakeH = Math.max(140, Math.min(316, sbL.availH - 20));
      const x0 = cx - lakeW / 2, y0 = sbL.scy - lakeH / 2;
      ctx.save();
      // 柔和结霜雪岸外框阴影 + 冰雪岸边晕边
      ctx.shadowColor = 'rgba(14, 74, 118, 0.22)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#073554';
      ctx.beginPath(); ctx.roundRect(x0 - 4, y0 - 4, lakeW + 8, lakeH + 8, 30); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;

      // 裁切至自然圆润冰湖域内
      ctx.save();
      ctx.beginPath(); ctx.roundRect(x0, y0, lakeW, lakeH, 26); ctx.clip();

      // 1. 清澈深幽蓝绿冰湖底水体 + 水下流动焦散光带 + 湖底圆润鹅卵石 + 冰下冻结气泡群！
      const lg = ctx.createRadialGradient(cx - 24, cy - 30, 16, cx, cy, lakeW * 0.78);
      lg.addColorStop(0, '#1481B5');
      lg.addColorStop(0.45, '#094E78');
      lg.addColorStop(0.82, '#052C49');
      lg.addColorStop(1, '#031A2E');
      ctx.fillStyle = lg;
      ctx.fillRect(x0, y0, lakeW, lakeH);

      // 湖底隐约可见的冰川圆润鹅卵石（敲碎冰板落水后清晰透出！）
      for (let p = 0; p < 14; p++) {
        const px = x0 + 26 + ((p * 73) % (lakeW - 52));
        const py = y0 + 26 + ((p * 59) % (lakeH - 52));
        const prx = 12 + (p % 4) * 5, pry = 8 + (p % 3) * 4;
        const pG = ctx.createRadialGradient(px - 3, py - 2, 1, px, py, prx);
        pG.addColorStop(0, 'rgba(92, 168, 206, 0.26)');
        pG.addColorStop(1, 'rgba(4, 28, 48, 0.42)');
        ctx.fillStyle = pG;
        ctx.beginPath(); ctx.ellipse(px, py, prx, pry, (p * 0.9) % 3, 0, Math.PI * 2); ctx.fill();
      }

      // 缓慢游动的水下日光焦散光带
      for (let w = 0; w < 4; w++) {
        const wy = y0 + 48 + w * 74 + Math.sin(tSec * 1.3 + w * 1.4) * 10;
        ctx.strokeStyle = 'rgba(125, 224, 255, 0.14)'; ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(x0 - 10, wy);
        ctx.bezierCurveTo(cx - 60, wy - 18, cx + 60, wy + 18, x0 + lakeW + 10, wy - 6);
        ctx.stroke();
      }

      // 碎冰落水后的多层扩散水波纹
      for (const rp of ripples) {
        ctx.strokeStyle = `rgba(204, 245, 255, ${rp.life * 0.85})`; ctx.lineWidth = 2.0 * rp.life;
        ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
      }

      // 2. 不规则自然多边形薄冰板（含 3D 冰板侧壁厚度 + 半透明冰霜光泽 + 冰封白气泡 + 放射晶裂！）
      const tracePoly = (poly, ox = 0, oy = 0, shrink = 0.972, pcx = 0, pcy = 0) => {
        ctx.beginPath();
        poly.forEach((pt, idx) => {
          const px = pcx + (pt.x - pcx) * shrink + ox;
          const py = pcy + (pt.y - pcy) * shrink + oy;
          if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.closePath();
      };

      // 先画每块冰板下方露出的 3D 冰晶厚壁（水面上立体浮冰厚感！）
      for (const t of tiles) {
        if (t.stage >= 2 || !t.poly) continue;
        tracePoly(t.poly, 0, 4.5, 0.974, t.cx, t.cy);
        ctx.fillStyle = t.stage === 1 ? 'rgba(56, 168, 222, 0.56)' : 'rgba(104, 198, 242, 0.72)';
        ctx.fill();
      }

      // 再画每块冰板通透冰晶顶面
      for (const t of tiles) {
        if (t.stage >= 2 || !t.poly) continue;
        ctx.save();
        tracePoly(t.poly, 0, 0, 0.974, t.cx, t.cy);
        const tg = ctx.createLinearGradient(t.x, t.y, t.x + t.w, t.y + t.h);
        if (t.stage === 1) {
          tg.addColorStop(0, 'rgba(232, 249, 255, 0.72)');
          tg.addColorStop(0.5, 'rgba(162, 224, 252, 0.52)');
          tg.addColorStop(1, 'rgba(92, 194, 244, 0.60)');
        } else {
          tg.addColorStop(0, 'rgba(246, 253, 255, 0.84)');
          tg.addColorStop(0.48, 'rgba(186, 234, 255, 0.66)');
          tg.addColorStop(1, 'rgba(126, 208, 248, 0.76)');
        }
        ctx.fillStyle = tg;
        ctx.fill();

        // 冰板内部细微斜向霜纹与冻结小气泡
        ctx.save();
        ctx.clip();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath(); ctx.arc(t.cx - 8 + Math.sin(t.frostSeed) * 8, t.cy - 6, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(t.cx + 10, t.cy + 8 + Math.cos(t.frostSeed) * 6, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(t.x - 6, t.y + t.h * 0.45); ctx.lineTo(t.x + t.w * 0.75, t.y - 6); ctx.stroke();

        // 受击 1 次后的立体多分支放射晶裂纹（从实际踩点向四周裂开！）
        if (t.stage === 1) {
          const hx = (t.hitPt && t.hitPt.x) || t.cx;
          const hy = (t.hitPt && t.hitPt.y) || t.cy;
          ctx.strokeStyle = 'rgba(3, 105, 161, 0.52)'; ctx.lineWidth = 2.0;
          ctx.beginPath();
          for (let k = 0; k < 5; k++) {
            const a = t.frostSeed + (k / 5) * Math.PI * 2;
            const mx = hx + Math.cos(a) * 16, my = hy + Math.sin(a) * 16;
            const ex = mx + Math.cos(a + 0.25) * 28, ey = my + Math.sin(a + 0.25) * 28;
            ctx.moveTo(hx, hy); ctx.lineTo(mx, my); ctx.lineTo(ex, ey);
          }
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)'; ctx.lineWidth = 1.05;
          ctx.stroke();
          // 中心白霜裂点
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.beginPath(); ctx.arc(hx, hy, 3.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();

        // 冰板锐利晶莹边缘高光
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)'; ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.restore();
      }

      // 3. 贯穿整片冰湖的柔和冬日斜阳镜面反光带 + 岸边微霜雪缘
      const sunGlint = ctx.createLinearGradient(x0, y0, x0 + lakeW, y0 + lakeH);
      sunGlint.addColorStop(0.00, 'rgba(255, 255, 255, 0.22)');
      sunGlint.addColorStop(0.32, 'rgba(255, 255, 255, 0)');
      sunGlint.addColorStop(0.50, 'rgba(255, 255, 255, 0.14)');
      sunGlint.addColorStop(0.65, 'rgba(255, 255, 255, 0)');
      sunGlint.addColorStop(1.00, 'rgba(224, 248, 255, 0.16)');
      ctx.fillStyle = sunGlint;
      ctx.fillRect(x0, y0, lakeW, lakeH);
      ctx.restore();

      // 外围雪霜冻岸描边
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.roundRect(x0, y0, lakeW, lakeH, 26); ctx.stroke();
      ctx.restore();
    }

    // 飞溅的多面晶莹碎冰渣
    for (const s of shards) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, s.life));
      ctx.translate(s.x, s.y); ctx.rotate(s.rot);
      const sg = ctx.createLinearGradient(-s.sz, -s.sz, s.sz, s.sz);
      sg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      sg.addColorStop(0.55, 'rgba(186, 236, 255, 0.85)');
      sg.addColorStop(1, 'rgba(56, 189, 248, 0.82)');
      ctx.fillStyle = sg;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'; ctx.lineWidth = 0.9;
      ctx.beginPath();
      const pts = s.pts || [{ x: -1, y: -0.3 }, { x: 0.8, y: -0.5 }, { x: 0.4, y: 0.8 }];
      ctx.moveTo(pts[0].x * s.sz, pts[0].y * s.sz);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x * s.sz, pts[i].y * s.sz);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  function onEnter() {
    isActive = true;
    if (motionState === 'on' && M().id === 'cup' && !motionBound) {
      prevAcc = null;
      window.addEventListener('devicemotion', onDeviceMotion, { passive: true });
      motionBound = true;
    }
  }
  function onExit() {
    isActive = false;
    press = null;
    clearTimers();
    disableMotionSensor(true);
  }

  return {
    id: 'ice', name: '敲碎冰块', MODES,
    get hint() { return M().hint; },
    init(h) { host = h; isActive = true; resetMode(); },
    onEnter, onExit,
    setMode(id) { const idx = MODES.findIndex(m => m.id === id); if (idx >= 0) { modeIdx = idx; resetMode(); } },
    resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
  };
})();
