/* 玩法 16 · 炉火噼啪听火 & 1/f 粉红噪音工坊 Cozy Hearth & Campfire ASMR
 * - 5 种高治愈真实烧火与粉红噪音场景：
 *   1. 🏕️ 露营松木篝火（松脂清脆噼啪 + 鹅卵石火圈 + 星空飞火星）
 *   2. 🏠 暖冬壁炉橡木（红砖铸铁壁炉 + 厚实橡木咔哒深响 + 浑厚褐粉暖底噪）
 *   3. 🌧️ 雨夜帐篷炭火（黑铁备长炭火盆 + 帐篷外绵绵暖雨粉红沙沙声）
 *   4. 🎋 围炉竹炭脆响（手作陶土围炉 + 竹节果木噼里啪啦脆爆 + 轻飘白灰）
 *   5. 🔥 极简粉红火毯（纯正 1/f 粉红噪音助眠 + 呼吸感暗红炭火绒光）
 * - 沉浸交互：手指滑动/点按拨火炭床（立体声噼啪爆火星）、🪵 添木柴、💨 吹风鼓火、🎧 粉红噪音档位（柔和/浓郁/纯火）、✨ 撒松针爆火星
 */
const ToyFire = (() => {
  const MODES = [
    {
      id: 'pine',
      name: '🏕️ 露营松木',
      hint: '滑动拨动松木炭火，听松脂噼啪爆响与森林柴火燃烧声',
      bgTop: '#0E121E', bgMid: '#1C1414', bgBot: '#130C09',
      glowCol: [255, 132, 42],
      flameOuter: 'rgba(255, 76, 18, 0.76)',
      flameMid: 'rgba(255, 166, 38, 0.88)',
      flameCore: 'rgba(255, 245, 200, 0.94)',
      sparkCol: ['#FFD166', '#FF9F43', '#FFF3B0', '#FF6B35'],
      crackleRate: 2.35,
      woodCol: ['#5C3822', '#3F2516', '#72462B'],
      flameScale: 1.04,
      ambientTag: '松脂噼啪 · 森林篝火',
    },
    {
      id: 'oak',
      name: '🏠 暖冬壁炉',
      hint: '老橡木在红砖壁炉里缓慢燃烧，厚实低沉木裂声最催眠',
      bgTop: '#160D0B', bgMid: '#24140F', bgBot: '#140B08',
      glowCol: [248, 102, 34],
      flameOuter: 'rgba(235, 62, 16, 0.78)',
      flameMid: 'rgba(255, 146, 32, 0.86)',
      flameCore: 'rgba(255, 234, 178, 0.92)',
      sparkCol: ['#FFB347', '#FF7B29', '#FFE4A0'],
      crackleRate: 1.45,
      woodCol: ['#4A2C1D', '#321D13', '#613A27'],
      flameScale: 0.96,
      ambientTag: '橡木深响 · 温暖壁炉',
    },
    {
      id: 'rain',
      name: '🌧️ 雨夜炭火',
      hint: '帐篷外绵绵细雨沙沙声，帐内炭盆暖光微鸣超治愈',
      bgTop: '#0B131E', bgMid: '#141B26', bgBot: '#111013',
      glowCol: [255, 118, 48],
      flameOuter: 'rgba(245, 88, 28, 0.68)',
      flameMid: 'rgba(255, 162, 54, 0.80)',
      flameCore: 'rgba(255, 238, 194, 0.86)',
      sparkCol: ['#FFC86B', '#FF8E3C', '#FFF0C2'],
      crackleRate: 1.65,
      woodCol: ['#2C2726', '#1C1919', '#3D3532'],
      flameScale: 0.74,
      ambientTag: '帐篷细雨 · 炭盆微鸣',
    },
    {
      id: 'bamboo',
      name: '🎋 围炉竹炭',
      hint: '干竹节与果木在粗陶炉里噼里啪啦脆响，暖意融融',
      bgTop: '#131317', bgMid: '#1E1612', bgBot: '#140E0B',
      glowCol: [255, 145, 58],
      flameOuter: 'rgba(255, 96, 26, 0.74)',
      flameMid: 'rgba(255, 184, 58, 0.88)',
      flameCore: 'rgba(255, 250, 224, 0.95)',
      sparkCol: ['#FFE17D', '#FF9F43', '#FFF8D6', '#7DD3FC'],
      crackleRate: 3.15,
      woodCol: ['#493B2A', '#2F271E', '#64523A'],
      flameScale: 0.88,
      ambientTag: '竹节脆爆 · 围炉煮茶',
    },
    {
      id: 'pink',
      name: '🔥 助眠粉噪',
      hint: '纯净粉噪音包裹微光炭床，护眼静心助眠模式',
      bgTop: '#120A0C', bgMid: '#1D0F12', bgBot: '#100809',
      glowCol: [238, 86, 68],
      flameOuter: 'rgba(220, 64, 48, 0.56)',
      flameMid: 'rgba(255, 134, 78, 0.66)',
      flameCore: 'rgba(255, 218, 178, 0.72)',
      sparkCol: ['#FFB6A0', '#FF8A65', '#FFE0CC'],
      crackleRate: 0.75,
      woodCol: ['#4D2E25', '#331D18', '#6B4033'],
      flameScale: 0.56,
      ambientTag: '粉噪音助眠 · 微光炭床',
    },
  ];

  const PINK_LABELS = ['纯柴火', '粉噪音', '强粉噪'];

  let W = 390, H = 560, cx = 195, cy = 355;
  let modeIdx = 0;
  let pinkLevel = 0; // 默认 0=纯柴火声，点击切换 1=粉噪音 / 2=强粉噪
  let heat = 0.76;   // 火势 0.35 ~ 1.35
  let blowBoost = 0;
  let tSec = 0;
  let crackleTimer = 0.35;
  let ambientOn = false;
  let host = null;

  let embers = [];       // 炭床呼吸发光单元
  let flames = [];       // 立体火焰舌头
  let sparks = [];       // 上升飞舞火星
  let smokes = [];       // 柔和微烟与热浪
  let fallingLogs = [];  // 添柴掉落动画原木
  let extraLogs = [];    // 叠加上去的额外木柴（最多显示 4 根）
  let raindrops = [];    // rain 模式雨滴
  let stars = [];        // pine 模式远空微星
  let pointer = null;    // 当前手指拨火位置
  let stirAcc = 0;
  let crackleCount = 0;

  const M = () => MODES[modeIdx];

  function rebuildScene() {
    cx = W * 0.5;
    cy = H * 0.65;
    embers = [];
    for (let i = 0; i < 42; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      embers.push({
        ox: Math.cos(a) * r * 86,
        oy: Math.sin(a) * r * 24,
        rx: 6 + Math.random() * 12,
        ry: 3.5 + Math.random() * 5.5,
        rot: (Math.random() - 0.5) * 0.8,
        ph: Math.random() * Math.PI * 2,
        sp: 1.4 + Math.random() * 2.4,
        hot: 0.45 + Math.random() * 0.55,
      });
    }
    flames = [];
    for (let i = 0; i < 11; i++) {
      const u = (i / 10) * 2 - 1;
      flames.push({
        ox: u * 48 + (Math.random() - 0.5) * 8,
        oy: (Math.random() - 0.5) * 10 - Math.abs(u) * 4,
        w: (24 + (1 - Math.abs(u)) * 22) * (0.85 + Math.random() * 0.25),
        h: (74 + (1 - Math.abs(u)) * 78) * (0.85 + Math.random() * 0.30),
        ph: Math.random() * Math.PI * 2,
        sp: 3.2 + Math.random() * 2.8,
        lean: u * 0.16,
      });
    }
    raindrops = [];
    for (let i = 0; i < 54; i++) {
      raindrops.push({
        x: Math.random() * W,
        y: Math.random() * H,
        len: 12 + Math.random() * 16,
        vy: 360 + Math.random() * 240,
        alpha: 0.12 + Math.random() * 0.22,
      });
    }
    stars = [];
    for (let i = 0; i < 36; i++) {
      stars.push({
        x: Math.random() * W,
        y: 16 + Math.random() * (H * 0.42),
        r: 0.7 + Math.random() * 1.4,
        ph: Math.random() * Math.PI * 2,
      });
    }
    sparks = [];
    smokes = [];
    fallingLogs = [];
    extraLogs = [];
    for (let i = 0; i < 14; i++) {
      spawnSpark(cx + (Math.random() - 0.5) * 90, cy - 12 - Math.random() * 70, 0.7);
    }
  }

  function spawnSpark(x, y, power = 1, colOverride = null) {
    const m = M();
    const pal = m.sparkCol;
    sparks.push({
      x, y,
      vx: (Math.random() - 0.5) * 42 * power,
      vy: -(48 + Math.random() * 88) * power,
      r: 1.2 + Math.random() * 2.4,
      life: 1,
      decay: 0.48 + Math.random() * 0.55,
      swayPh: Math.random() * Math.PI * 2,
      swaySp: 3 + Math.random() * 4,
      col: colOverride || pal[Math.floor(Math.random() * pal.length)],
    });
    if (sparks.length > 130) sparks.shift();
  }

  function spawnSmoke(x, y) {
    smokes.push({
      x, y,
      vx: (Math.random() - 0.5) * 14,
      vy: -(24 + Math.random() * 26),
      r: 16 + Math.random() * 18,
      life: 1,
      decay: 0.24 + Math.random() * 0.14,
    });
    if (smokes.length > 26) smokes.shift();
  }

  function ensureAmbient() {
    if (!ambientOn) return;
    ASMR.fireAmbientStart(M().id, pinkLevel, heat + blowBoost * 0.35);
  }

  function onEnter() {
    ambientOn = true;
    ASMR.fireAmbientStart(M().id, pinkLevel, heat);
  }

  function onExit() {
    ambientOn = false;
    pointer = null;
    ASMR.fireAmbientStop();
  }

  function addLog() {
    const m = M();
    ensureAmbient();
    const angle = (Math.random() - 0.5) * 0.52;
    const targetX = cx + (Math.random() - 0.5) * 48;
    const targetY = cy - 4 + (Math.random() - 0.5) * 14;
    fallingLogs.push({
      x: targetX + (Math.random() - 0.5) * 18,
      y: cy - 180,
      ty: targetY,
      vy: 120,
      rot: angle + (Math.random() - 0.5) * 0.4,
      tRot: angle,
      len: 86 + Math.random() * 26,
      rad: 11 + Math.random() * 4,
      landed: false,
    });
    heat = Math.min(1.28, heat + 0.18);
    ASMR.fireAmbientUpdate(m.id, pinkLevel, heat);
    host && host.refreshUI();
  }

  function blowFire() {
    const m = M();
    ensureAmbient();
    blowBoost = 1.0;
    heat = Math.min(1.32, heat + 0.15);
    ASMR.fireBlow(m.id, 0);
    ASMR.fireAmbientUpdate(m.id, pinkLevel, heat + 0.3);
    for (let i = 0; i < 26; i++) {
      spawnSpark(cx + (Math.random() - 0.5) * 90, cy - 8 - Math.random() * 35, 1.35);
    }
    crackleCount += 5;
    host && host.addScore(6, cx, cy - 95, '呼—— 炭火烧旺啦!', '#FFB347');
    host && host.shake(1.8);
    host && host.refreshUI();
  }

  function sprinklePineNeedles() {
    const m = M();
    ensureAmbient();
    blowBoost = Math.max(blowBoost, 0.65);
    ASMR.fireSparkBurst(m.id, 0);
    const burstCols = ['#FFE17D', '#FF9F43', '#FFF7D6', '#7DD3FC', '#FF85A1'];
    for (let i = 0; i < 38; i++) {
      const useSpecial = i % 6 === 0;
      spawnSpark(
        cx + (Math.random() - 0.5) * 96,
        cy - 14 - Math.random() * 42,
        1.45,
        useSpecial ? burstCols[i % burstCols.length] : null
      );
    }
    crackleCount += 9;
    host && host.addScore(8, cx, cy - 110, '噼里啪啦! 爆满天火星!', '#FFD166');
    host && host.shake(2.2);
    host && host.refreshUI();
  }

  function togglePinkNoise() {
    pinkLevel = (pinkLevel + 1) % 3;
    ensureAmbient();
    ASMR.fireAmbientUpdate(M().id, pinkLevel, heat);
    const tips = [
      '🪵 已切换「纯柴火声」：关闭粉噪音，只听真实木柴噼啪燃烧',
      '🎧 已开启「粉噪音」：柔和舒缓的助眠粉噪音 + 柴火声',
      '🌙 已开启「强粉噪」：浓郁沉浸粉噪音包裹，更易入睡专注',
    ];
    host && host.toast(tips[pinkLevel]);
    host && host.refreshUI();
  }

  function setMode(val) {
    const idx = typeof val === 'string' && isNaN(+val)
      ? Math.max(0, MODES.findIndex(x => x.id === val))
      : Math.max(0, Math.min(MODES.length - 1, +val || 0));
    modeIdx = idx;
    if (idx === 4 && pinkLevel === 0) pinkLevel = 1;
    heat = idx === 4 ? 0.62 : 0.78;
    blowBoost = 0;
    rebuildScene();
    ensureAmbient();
    ASMR.fireAmbientUpdate(M().id, pinkLevel, heat);
    ASMR.fireCrackle(M().id, 0.9, 0);
    host && host.refreshUI();
  }

  function renderUI() {
    const m = M();
    const firePct = Math.round(Math.min(100, Math.max(30, (heat / 1.25) * 100)));
    return `
      <div class="sub-pills">
        ${MODES.map((item, i) => `<button class="pill ${i === modeIdx ? 'on' : ''}" data-act="mode" data-v="${i}">${item.name}</button>`).join('')}
      </div>
      <div class="sub-stat-bar">
        <span class="mini-stat">${m.ambientTag} · 噼啪 <b>${crackleCount}</b></span>
        <span class="mini-stat">火势 <b>${firePct}%</b> · ${PINK_LABELS[pinkLevel]}</span>
      </div>
      <div class="sub-actions wide-grid">
        <button class="act-btn" data-act="log">🪵 添木柴</button>
        <button class="act-btn" data-act="blow">💨 吹鼓火</button>
        <button class="act-btn ${pinkLevel > 0 ? 'on' : ''}" data-act="pink">${pinkLevel === 0 ? '🔇 粉噪:关' : (pinkLevel === 1 ? '🎧 粉噪:柔' : '🌙 粉噪:强')}</button>
        <button class="act-btn primary-press" data-act="spark">✨ 爆火星</button>
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'mode') setMode(val);
    else if (act === 'log') addLog();
    else if (act === 'blow') blowFire();
    else if (act === 'pink') togglePinkNoise();
    else if (act === 'spark') sprinklePineNeedles();
  }

  function resize(w, h) {
    W = w; H = h;
    rebuildScene();
  }

  function stirAt(x, y, strength = 1) {
    const m = M();
    ensureAmbient();
    const pan = Math.max(-0.72, Math.min(0.72, (x - cx) / (W * 0.44)));
    ASMR.fireCrackle(m.id, strength, pan);
    crackleCount++;
    const cnt = Math.round(5 + strength * 6);
    for (let i = 0; i < cnt; i++) {
      spawnSpark(x + (Math.random() - 0.5) * 26, y + (Math.random() - 0.5) * 16, 0.9 + strength * 0.35);
    }
    heat = Math.min(1.26, heat + 0.025);
    for (const em of embers) {
      const ex = cx + em.ox, ey = cy + 6 + em.oy;
      if (Math.hypot(ex - x, ey - y) < 62) em.hot = Math.min(1.4, em.hot + 0.38);
    }
  }

  function onDown(x, y) {
    pointer = { x, y, px: x, py: y };
    stirAcc = 0;
    const dist = Math.hypot((x - cx) * 0.72, (y - cy) * 1.15);
    if (dist < 130) {
      stirAt(x, y, 1.05);
      host && host.addScore(3, x, y - 22, M().id === 'bamboo' ? '噼啪脆响!' : '拨火爆星!', '#FFB347');
      host && host.shake(1.1);
      host && host.refreshUI();
    } else {
      ensureAmbient();
      ASMR.fireCrackle(M().id, 0.7, Math.max(-0.7, Math.min(0.7, (x - cx) / (W * 0.45))));
      spawnSpark(x, y, 0.8);
    }
  }

  function onMove(x, y) {
    if (!pointer) return;
    const d = Math.hypot(x - pointer.px, y - pointer.py);
    pointer.px = x; pointer.py = y; pointer.x = x; pointer.y = y;
    const inFire = Math.hypot((x - cx) * 0.72, (y - cy) * 1.15) < 132;
    if (!inFire) return;
    stirAcc += d;
    if (stirAcc > 24) {
      stirAcc = 0;
      stirAt(x, y, 0.82);
    }
  }

  function onUp() {
    pointer = null;
  }

  function update(dt) {
    tSec += dt;
    const m = M();

    // 缓慢呼吸稳定火势
    const baseHeat = m.id === 'pink' ? 0.62 : 0.76;
    heat += (baseHeat - heat) * Math.min(1, dt * 0.09);
    if (blowBoost > 0) blowBoost = Math.max(0, blowBoost - dt * 0.75);
    if (ambientOn && Math.floor((tSec - dt) * 2) !== Math.floor(tSec * 2)) {
      ASMR.fireAmbientUpdate(m.id, pinkLevel, heat + blowBoost * 0.35);
    }

    // 自然随机噼啪燃烧声 + 同步火星（戴耳机挂机也能一直听！）
    crackleTimer -= dt * (0.7 + (heat + blowBoost * 0.6) * 0.55);
    if (crackleTimer <= 0) {
      const rate = m.crackleRate;
      crackleTimer = (0.22 + Math.random() * 0.92) / rate;
      if (ambientOn) {
        const sx = cx + (Math.random() - 0.5) * 96;
        const sy = cy - 6 - Math.random() * 28;
        const pan = Math.max(-0.68, Math.min(0.68, (sx - cx) / 130));
        const iv = 0.52 + Math.random() * 0.62;
        ASMR.fireCrackle(m.id, iv, pan);
        spawnSpark(sx, sy, 0.75 + iv * 0.45);
        if (Math.random() < 0.35) spawnSpark(sx + (Math.random() - 0.5) * 16, sy - 4, 0.65);
        crackleCount++;
      }
    }

    // 持续飘起轻柔微烟与细小火星
    if (Math.random() < dt * (m.id === 'pink' ? 2.8 : 6.2) * (heat + blowBoost * 0.5)) {
      spawnSpark(cx + (Math.random() - 0.5) * 86, cy - 12 - Math.random() * 24, 0.55 + heat * 0.35);
    }
    if (m.id !== 'pink' && Math.random() < dt * 2.4) {
      spawnSmoke(cx + (Math.random() - 0.5) * 44, cy - 90 * m.flameScale * heat);
    }

    // 掉落木柴物理
    for (let i = fallingLogs.length - 1; i >= 0; i--) {
      const fl = fallingLogs[i];
      fl.vy += 920 * dt;
      fl.y += fl.vy * dt;
      fl.rot += (fl.tRot - fl.rot) * Math.min(1, dt * 8);
      if (fl.y >= fl.ty) {
        fl.y = fl.ty;
        const pan = Math.max(-0.5, Math.min(0.5, (fl.x - cx) / 140));
        ASMR.fireWoodDrop(m.id, pan);
        for (let k = 0; k < 22; k++) {
          spawnSpark(fl.x + (Math.random() - 0.5) * 60, fl.y - 6, 1.25);
        }
        crackleCount += 4;
        extraLogs.push({ x: fl.x - cx, y: fl.y - cy, rot: fl.tRot, len: fl.len, rad: fl.rad, char: 0.08 });
        if (extraLogs.length > 4) extraLogs.shift();
        host && host.addScore(6, fl.x, fl.y - 42, '咚咔! 添上新木柴!', '#FFA94D');
        host && host.shake(2.6);
        host && host.refreshUI();
        fallingLogs.splice(i, 1);
      }
    }
    for (const el of extraLogs) {
      el.char = Math.min(1, el.char + dt * 0.035);
    }

    // 炭床温度自然衰减回稳态
    for (const em of embers) {
      em.hot += (0.68 - em.hot) * Math.min(1, dt * 0.6);
    }

    // 火星飘散物理
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += (s.vx + Math.sin(tSec * s.swaySp + s.swayPh) * 24) * dt;
      s.y += s.vy * dt;
      s.vx *= Math.pow(0.28, dt);
      s.vy -= 14 * dt; // 热气流缓慢托举
      s.life -= s.decay * dt;
      if (s.life <= 0 || s.y < -20) sparks.splice(i, 1);
    }

    // 轻烟
    for (let i = smokes.length - 1; i >= 0; i--) {
      const sm = smokes[i];
      sm.x += (sm.vx + Math.sin(tSec * 1.1 + i) * 8) * dt;
      sm.y += sm.vy * dt;
      sm.r += 16 * dt;
      sm.life -= sm.decay * dt;
      if (sm.life <= 0) smokes.splice(i, 1);
    }

    // 雨夜雨滴
    if (m.id === 'rain') {
      for (const rd of raindrops) {
        rd.y += rd.vy * dt;
        rd.x -= rd.vy * 0.14 * dt;
        if (rd.y > H + 20) {
          rd.y = -20;
          rd.x = Math.random() * (W + 80);
        }
      }
    }
  }

  // ---------- 精细场景绘制辅助 ----------
  function drawWoodLog(ctx, x, y, len, rad, rot, cols, charAmt = 0.72) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    // 主木身 3D 圆柱阴影
    const bodyG = ctx.createLinearGradient(0, -rad, 0, rad);
    bodyG.addColorStop(0, cols[2]);
    bodyG.addColorStop(0.42, cols[0]);
    bodyG.addColorStop(0.82, cols[1]);
    bodyG.addColorStop(1, '#1A0F0A');
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.roundRect(-len * 0.5, -rad, len, rad * 2, rad * 0.72);
    ctx.fill();

    // 真实树皮沟槽纹理
    ctx.strokeStyle = 'rgba(18, 8, 4, 0.45)';
    ctx.lineWidth = 1.2;
    for (let k = -2; k <= 2; k++) {
      const yy = k * rad * 0.34;
      ctx.beginPath();
      ctx.moveTo(-len * 0.42, yy);
      ctx.bezierCurveTo(-len * 0.14, yy + (k % 2 ? 2.2 : -2.2), len * 0.16, yy - 1.8, len * 0.42, yy + 0.8);
      ctx.stroke();
    }

    // 底部被炉火烤亮碳化发光裂缝（柔和炭红渗透，告别生硬折线）
    const pulse = 0.68 + Math.sin(tSec * 3.2 + x * 0.05) * 0.22 + blowBoost * 0.35;
    if (charAmt > 0.05) {
      const glowG = ctx.createLinearGradient(0, rad * 0.02, 0, rad);
      glowG.addColorStop(0, 'rgba(255, 110, 20, 0)');
      glowG.addColorStop(0.50, `rgba(255, 86, 16, ${0.46 * charAmt * pulse})`);
      glowG.addColorStop(1, `rgba(255, 204, 88, ${0.84 * charAmt * pulse})`);
      ctx.fillStyle = glowG;
      ctx.beginPath();
      ctx.roundRect(-len * 0.44, 0, len * 0.88, rad, rad * 0.55);
      ctx.fill();

      // 真实焦炭龟裂灼热微斑
      for (let c = -3; c <= 3; c++) {
        const cx0 = c * (len * 0.115);
        const cg = ctx.createRadialGradient(cx0, rad * 0.68, 0.5, cx0, rad * 0.68, rad * 0.52);
        cg.addColorStop(0, `rgba(255, 224, 130, ${0.78 * charAmt * pulse})`);
        cg.addColorStop(0.55, `rgba(255, 96, 18, ${0.38 * charAmt * pulse})`);
        cg.addColorStop(1, 'rgba(255, 60, 10, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(cx0, rad * 0.68, rad * 0.52, rad * 0.30, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 锯木横截面年轮（右端）
    ctx.fillStyle = '#9C724A';
    ctx.beginPath();
    ctx.ellipse(len * 0.46, 0, rad * 0.48, rad * 0.90, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(66, 38, 20, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(len * 0.46, 0, rad * 0.28, rad * 0.56, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawSceneBackdrop(ctx, m, glowAlpha) {
    // 1. 深邃温暖夜色/壁炉渐变底
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, m.bgTop);
    bg.addColorStop(0.58, m.bgMid);
    bg.addColorStop(1, m.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, -24, W, H + 104);

    // 2. 场景专属氛围环境层
    if (m.id === 'pine') {
      // 露营夜空微星 + 远处松树剪影
      for (const st of stars) {
        const tw = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(tSec * 1.6 + st.ph));
        ctx.fillStyle = `rgba(255, 244, 224, ${tw * 0.55})`;
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(10, 12, 18, 0.72)';
      ctx.beginPath();
      ctx.moveTo(0, cy - 18);
      for (let x = 0; x <= W + 24; x += 28) {
        const treeH = 26 + ((x * 37) % 42);
        ctx.lineTo(x - 10, cy - 18);
        ctx.lineTo(x, cy - 18 - treeH);
        ctx.lineTo(x + 12, cy - 18);
      }
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
      ctx.fill();
    } else if (m.id === 'oak') {
      // 暖冬红砖壁炉膛纹理 + 炉拱阴影
      const brickW = 54, brickH = 22;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 154, 88, 0.08)';
      ctx.lineWidth = 1.2;
      for (let row = 0; row < Math.ceil(cy / brickH) + 2; row++) {
        const y = row * brickH;
        const off = (row % 2) * (brickW * 0.5);
        for (let col = -1; col < Math.ceil(W / brickW) + 1; col++) {
          const x = col * brickW + off;
          ctx.fillStyle = (row + col) % 3 === 0 ? 'rgba(62, 26, 18, 0.42)' : 'rgba(46, 20, 14, 0.36)';
          ctx.fillRect(x + 2, y + 2, brickW - 4, brickH - 4);
          ctx.strokeRect(x + 2, y + 2, brickW - 4, brickH - 4);
        }
      }
      // 拱形黑铸铁壁炉框暗角
      const archG = ctx.createRadialGradient(cx, cy - 50, 100, cx, cy - 40, W * 0.72);
      archG.addColorStop(0, 'rgba(0,0,0,0)');
      archG.addColorStop(0.75, 'rgba(12, 6, 4, 0.45)');
      archG.addColorStop(1, 'rgba(8, 4, 3, 0.88)');
      ctx.fillStyle = archG;
      ctx.fillRect(0, -24, W, H + 104);
      ctx.restore();
    } else if (m.id === 'rain') {
      // 帐篷顶微光布幕 + 窗外斜落细雨
      ctx.save();
      ctx.strokeStyle = 'rgba(186, 224, 255, 0.20)';
      ctx.lineWidth = 1.1;
      for (const rd of raindrops) {
        // 避开中心火盆内部，营造「篷外雨打、篷内暖火」的纵深
        const nearFire = Math.hypot(rd.x - cx, rd.y - cy) < 115;
        ctx.globalAlpha = nearFire ? rd.alpha * 0.25 : rd.alpha;
        ctx.beginPath();
        ctx.moveTo(rd.x, rd.y);
        ctx.lineTo(rd.x - rd.len * 0.14, rd.y + rd.len);
        ctx.stroke();
      }
      ctx.restore();
      // 帐篷顶部三角轮廓暗影（向上延展覆盖刘海状态栏，零顶部断层！）
      ctx.fillStyle = 'rgba(10, 14, 22, 0.65)';
      ctx.beginPath();
      ctx.moveTo(-8, -96); ctx.lineTo(W + 8, -96); ctx.lineTo(W + 8, 88);
      ctx.quadraticCurveTo(cx, 18, -8, 88);
      ctx.closePath(); ctx.fill();
    }

    // 3. 动态跳动的暖橘炉火环境光晕（随火焰摇曳呼吸）
    const [gr, gg, gb] = m.glowCol;
    const rad = Math.min(W, H) * (0.62 + heat * 0.16 + blowBoost * 0.12);
    const halo = ctx.createRadialGradient(cx, cy - 36, 12, cx, cy - 36, rad);
    halo.addColorStop(0, `rgba(${gr}, ${gg}, ${gb}, ${0.38 * glowAlpha})`);
    halo.addColorStop(0.45, `rgba(${gr}, ${Math.round(gg * 0.65)}, ${gb}, ${0.15 * glowAlpha})`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, -24, W, H + 104);
  }

  function drawFirepitContainer(ctx, m, glowAlpha) {
    // 地面暖光倒影
    const floorG = ctx.createRadialGradient(cx, cy + 28, 10, cx, cy + 28, 178);
    floorG.addColorStop(0, `rgba(255, 118, 36, ${0.34 * glowAlpha})`);
    floorG.addColorStop(0.55, `rgba(120, 44, 16, ${0.16 * glowAlpha})`);
    floorG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = floorG;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 30, 176, 56, 0, 0, Math.PI * 2);
    ctx.fill();

    if (m.id === 'pine') {
      // 后排河卵石火圈
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        if (Math.sin(ang) > 0.12) continue; // 前排留到木柴后画
        drawRiverStone(ctx, cx + Math.cos(ang) * 124, cy + 16 + Math.sin(ang) * 34, 20 + (i % 3) * 4, ang, glowAlpha);
      }
    } else if (m.id === 'rain' || m.id === 'bamboo') {
      // 黑铁炭火盆 / 手作粗陶围炉后沿
      ctx.save();
      const rimCol = m.id === 'bamboo' ? '#5C4030' : '#262930';
      const innerCol = m.id === 'bamboo' ? '#2A1912' : '#15161A';
      ctx.fillStyle = innerCol;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 12, 126, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 10;
      ctx.stroke();
      // 暖光内壁高光
      ctx.strokeStyle = `rgba(255, 152, 68, ${0.28 * glowAlpha})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 12, 120, 34, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (m.id === 'oak') {
      // 铸铁壁炉底托架
      ctx.fillStyle = '#1B1412';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 16, 132, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#33241E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 115, cy + 28); ctx.lineTo(cx + 115, cy + 28);
      ctx.stroke();
    }
  }

  function drawRiverStone(ctx, x, y, r, ang, glowAlpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(ang) * 0.25);
    const sg = ctx.createRadialGradient(-r * 0.22, -r * 0.3, 2, 0, 0, r * 1.15);
    sg.addColorStop(0, '#6B5C54');
    sg.addColorStop(0.6, '#3B322E');
    sg.addColorStop(1, '#1A1513');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.12, r * 0.74, 0, 0, Math.PI * 2);
    ctx.fill();
    // 朝向火堆一侧的暖红火光反光
    const rimX = x < cx ? r * 0.35 : -r * 0.35;
    const rg = ctx.createRadialGradient(rimX, -r * 0.15, 1, rimX, -r * 0.15, r * 0.85);
    rg.addColorStop(0, `rgba(255, 148, 56, ${0.42 * glowAlpha})`);
    rg.addColorStop(1, 'rgba(255, 120, 30, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.12, r * 0.74, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawEmberBed(ctx, m, glowAlpha) {
    // 炭灰暗床
    const bedR = m.id === 'pink' ? 132 : 102;
    const bedG = ctx.createRadialGradient(cx, cy + 12, 6, cx, cy + 12, bedR);
    bedG.addColorStop(0, `rgba(255, 114, 28, ${0.65 * glowAlpha})`);
    bedG.addColorStop(0.55, `rgba(148, 36, 12, ${0.55 * glowAlpha})`);
    bedG.addColorStop(1, 'rgba(24, 12, 9, 0.85)');
    ctx.fillStyle = bedG;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 14, bedR, bedR * 0.30, 0, 0, Math.PI * 2);
    ctx.fill();

    // 一块块呼吸起伏的灼热红炭块
    for (const em of embers) {
      const p = Math.min(1.3, em.hot * (0.78 + 0.22 * Math.sin(tSec * em.sp + em.ph)) + blowBoost * 0.45);
      const ex = cx + em.ox * (m.id === 'pink' ? 1.25 : 1);
      const ey = cy + 12 + em.oy * (m.id === 'pink' ? 1.15 : 1);
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(em.rot);
      const eg = ctx.createRadialGradient(0, 0, 1, 0, 0, em.rx);
      if (p > 0.95) {
        eg.addColorStop(0, 'rgba(255, 240, 178, 0.96)');
        eg.addColorStop(0.45, 'rgba(255, 122, 26, 0.88)');
        eg.addColorStop(1, 'rgba(92, 22, 8, 0)');
      } else {
        eg.addColorStop(0, `rgba(255, 138, 38, ${0.85 * p})`);
        eg.addColorStop(0.55, `rgba(196, 46, 16, ${0.72 * p})`);
        eg.addColorStop(1, 'rgba(40, 14, 10, 0)');
      }
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.ellipse(0, 0, em.rx, em.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawLogsStack(ctx, m) {
    if (m.id === 'pink') {
      // 极简助眠炭火毯：2 根低调微亮炭木半埋在红炭床里（仍完整渲染玩家手动添上的新木柴与掉落动画！）
      drawWoodLog(ctx, cx - 34, cy + 10, 106, 12, 0.16, m.woodCol, 0.92);
      drawWoodLog(ctx, cx + 30, cy + 12, 102, 11, -0.22, m.woodCol, 0.95);
    } else if (m.id === 'rain' || m.id === 'bamboo') {
      // 炭盆 / 围炉：备长炭 / 竹炭交叉叠放
      drawWoodLog(ctx, cx - 36, cy + 6, 86, 10, 0.28, m.woodCol, 0.90);
      drawWoodLog(ctx, cx + 34, cy + 8, 84, 10, -0.32, m.woodCol, 0.92);
      drawWoodLog(ctx, cx, cy + 12, 92, 9.5, 0.04, m.woodCol, 0.85);
    } else if (m.id === 'oak') {
      // 壁炉厚实粗橡木
      drawWoodLog(ctx, cx - 22, cy + 8, 136, 16, 0.14, m.woodCol, 0.86);
      drawWoodLog(ctx, cx + 20, cy + 10, 132, 15, -0.18, m.woodCol, 0.88);
      drawWoodLog(ctx, cx - 4, cy - 2, 114, 13, 0.03, m.woodCol, 0.72);
    } else {
      // 露营松木篝火经典三角架柴堆
      drawWoodLog(ctx, cx - 38, cy + 4, 116, 13, 0.44, m.woodCol, 0.82);
      drawWoodLog(ctx, cx + 38, cy + 4, 116, 13, -0.44, m.woodCol, 0.84);
      drawWoodLog(ctx, cx - 10, cy + 14, 126, 12.5, -0.12, m.woodCol, 0.88);
      drawWoodLog(ctx, cx + 14, cy + 12, 118, 12, 0.18, m.woodCol, 0.80);
    }

    // 玩家手动添上的新木柴
    for (const el of extraLogs) {
      drawWoodLog(ctx, cx + el.x, cy + el.y, el.len, el.rad, el.rot, m.woodCol, el.char);
    }
    // 正在下落的木柴
    for (const fl of fallingLogs) {
      drawWoodLog(ctx, fl.x, fl.y, fl.len, fl.rad, fl.rot, m.woodCol, 0.05);
    }
  }

  function drawFlamePlume(ctx, x, y, w, h, sway1, sway2, stops) {
    // 真实柔和渐变 S 形火苗（底部亮白暖金 -> 中部橘金 -> 焰尖丝滑羽化透明，彻底告别尖锐纸片感）
    const g = ctx.createLinearGradient(x, y + w * 0.15, x + sway2, y - h);
    for (const [offset, col] of stops) g.addColorStop(offset, col);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.52, y);
    ctx.bezierCurveTo(
      x - w * 0.68 + sway1 * 0.30, y - h * 0.34,
      x - w * 0.36 + sway2 * 0.75, y - h * 0.72,
      x + sway2 - w * 0.06, y - h
    );
    ctx.quadraticCurveTo(
      x + sway2 + w * 0.04, y - h * 1.05,
      x + sway2 + w * 0.09, y - h * 0.96
    );
    ctx.bezierCurveTo(
      x + w * 0.38 + sway1 * 0.62, y - h * 0.66,
      x + w * 0.66 + sway1 * 0.20, y - h * 0.32,
      x + w * 0.52, y
    );
    ctx.quadraticCurveTo(x, y + w * 0.30, x - w * 0.52, y);
    ctx.closePath();
    ctx.fill();
  }

  function drawVolumetricFlames(ctx, m) {
    const scale = m.flameScale * (0.76 + heat * 0.34 + blowBoost * 0.32);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // 1. 柔和热浪外辉（大面积柔焦暖光）
    const fGlow = ctx.createRadialGradient(cx, cy - 38 * scale, 8, cx, cy - 38 * scale, 140 * scale);
    fGlow.addColorStop(0, `rgba(${m.glowCol[0]}, ${m.glowCol[1]}, ${m.glowCol[2]}, 0.56)`);
    fGlow.addColorStop(0.50, `rgba(${m.glowCol[0]}, ${Math.round(m.glowCol[1] * 0.48)}, 10, 0.20)`);
    fGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fGlow;
    ctx.beginPath();
    ctx.arc(cx, cy - 38 * scale, 140 * scale, 0, Math.PI * 2);
    ctx.fill();

    // 2. 丝滑柔和体积火焰（外橘红羽化层 -> 中暖琥珀层 -> 内乳白亮核）
    const outerStops = [
      [0.0, 'rgba(255, 130, 32, 0.55)'],
      [0.42, 'rgba(245, 76, 16, 0.42)'],
      [0.80, 'rgba(205, 42, 8, 0.16)'],
      [1.0, 'rgba(180, 28, 4, 0)'],
    ];
    const midStops = [
      [0.0, 'rgba(255, 224, 132, 0.72)'],
      [0.45, 'rgba(255, 152, 34, 0.54)'],
      [0.84, 'rgba(242, 86, 16, 0.16)'],
      [1.0, 'rgba(220, 56, 8, 0)'],
    ];
    const coreStops = [
      [0.0, 'rgba(255, 252, 226, 0.86)'],
      [0.52, 'rgba(255, 218, 120, 0.52)'],
      [1.0, 'rgba(255, 140, 32, 0)'],
    ];

    for (const fl of flames) {
      const wave1 = Math.sin(tSec * fl.sp + fl.ph);
      const wave2 = Math.cos(tSec * (fl.sp * 1.55) + fl.ph * 1.3);
      const h = fl.h * scale * (0.86 + 0.14 * wave1 + 0.08 * wave2);
      const w = fl.w * (0.94 + 0.10 * wave2) * Math.min(1.25, 0.82 + heat * 0.28);
      const sway1 = (wave1 * 12 + fl.lean * 28) * (0.7 + blowBoost * 0.45);
      const sway2 = (wave1 * 16 + wave2 * 10 + fl.lean * 40) * (0.7 + blowBoost * 0.5);
      const fx = cx + fl.ox * (m.id === 'pink' ? 1.15 : 0.88);
      const fy = cy + 3 + fl.oy;

      drawFlamePlume(ctx, fx, fy, w * 1.42, h * 1.12, sway1 * 0.9, sway2 * 1.08, outerStops);
      drawFlamePlume(ctx, fx, fy - 2, w * 0.96, h * 0.82, sway1 * 0.8, sway2 * 0.86, midStops);
      drawFlamePlume(ctx, fx, fy - 4, w * 0.56, h * 0.50, sway1 * 0.5, sway2 * 0.52, coreStops);
    }

    // 3. 底部火芯柔和光团，把所有火苗融为一体
    const coreBall = ctx.createRadialGradient(cx, cy - 12 * scale, 4, cx, cy - 16 * scale, 56 * scale);
    coreBall.addColorStop(0, 'rgba(255, 248, 214, 0.72)');
    coreBall.addColorStop(0.5, 'rgba(255, 168, 48, 0.34)');
    coreBall.addColorStop(1, 'rgba(255, 86, 16, 0)');
    ctx.fillStyle = coreBall;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 12 * scale, 62 * scale, 38 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawForegroundRim(ctx, m, glowAlpha) {
    if (m.id === 'pine') {
      // 前排河卵石火圈
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        if (Math.sin(ang) <= 0.12) continue;
        drawRiverStone(ctx, cx + Math.cos(ang) * 124, cy + 18 + Math.sin(ang) * 34, 21 + (i % 3) * 4, ang, glowAlpha);
      }
    } else if (m.id === 'rain' || m.id === 'bamboo') {
      // 炭盆 / 陶炉前弧外壁
      ctx.save();
      const bodyG = ctx.createLinearGradient(cx - 126, cy + 16, cx + 126, cy + 62);
      if (m.id === 'bamboo') {
        bodyG.addColorStop(0, '#4E3426');
        bodyG.addColorStop(0.5, '#6B4834');
        bodyG.addColorStop(1, '#322018');
      } else {
        bodyG.addColorStop(0, '#1D2026');
        bodyG.addColorStop(0.5, '#2E333C');
        bodyG.addColorStop(1, '#14161A');
      }
      ctx.fillStyle = bodyG;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 12, 130, 40, 0, 0, Math.PI);
      ctx.lineTo(cx - 102, cy + 62);
      ctx.quadraticCurveTo(cx, cy + 84, cx + 102, cy + 62);
      ctx.closePath();
      ctx.fill();
      // 盆沿暖金高光
      ctx.strokeStyle = `rgba(255, 166, 84, ${0.32 * glowAlpha})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 12, 126, 38, 0, 0.08, Math.PI - 0.08);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawFirePoker(ctx) {
    if (!pointer) return;
    ctx.save();
    const px = pointer.x, py = pointer.y;
    // 纤细深铁拨火棍从右下角斜伸至指尖，棍尖被炉火映红
    const sx = Math.min(W + 30, px + 145), sy = Math.min(H + 30, py + 115);
    const g = ctx.createLinearGradient(px, py, sx, sy);
    g.addColorStop(0, '#FFAE52');
    g.addColorStop(0.18, '#6B4638');
    g.addColorStop(1, '#1E1A18');
    ctx.strokeStyle = g;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // 棍尖炽热微光
    const tipG = ctx.createRadialGradient(px, py, 1, px, py, 18);
    tipG.addColorStop(0, 'rgba(255, 224, 140, 0.85)');
    tipG.addColorStop(0.5, 'rgba(255, 118, 36, 0.35)');
    tipG.addColorStop(1, 'rgba(255, 100, 20, 0)');
    ctx.fillStyle = tipG;
    ctx.beginPath(); ctx.arc(px, py, 18, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function draw(ctx) {
    const m = M();
    const flicker = 0.88 + 0.12 * Math.sin(tSec * 7.2) + 0.06 * Math.cos(tSec * 12.7);
    const glowAlpha = Math.min(1.35, (0.72 + heat * 0.35 + blowBoost * 0.35) * flicker);

    // 1. 场景背景与暖光大晕染
    drawSceneBackdrop(ctx, m, glowAlpha);

    // 2. 顶部微淡柔烟
    for (const sm of smokes) {
      const sg = ctx.createRadialGradient(sm.x, sm.y, 1, sm.x, sm.y, sm.r);
      sg.addColorStop(0, `rgba(255, 220, 190, ${sm.life * 0.065})`);
      sg.addColorStop(1, 'rgba(255, 220, 190, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2); ctx.fill();
    }

    // 3. 火圈 / 炉盆后半部
    drawFirepitContainer(ctx, m, glowAlpha);

    // 4. 呼吸发光红炭床
    drawEmberBed(ctx, m, glowAlpha);

    // 5. 质感柴火堆（+ 掉落与叠放木柴）
    drawLogsStack(ctx, m);

    // 6. 3 层有机立体火焰
    drawVolumetricFlames(ctx, m);

    // 7. 火圈 / 炉盆前半遮挡（真实纵深！）
    drawForegroundRim(ctx, m, glowAlpha);

    // 8. 飞舞火星（带发光尾迹）
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const s of sparks) {
      ctx.globalAlpha = Math.min(1, s.life * 1.15);
      // 柔和外晕
      const sg = ctx.createRadialGradient(s.x, s.y, 0.2, s.x, s.y, s.r * 3.2);
      sg.addColorStop(0, s.col);
      sg.addColorStop(1, 'rgba(255, 120, 20, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2); ctx.fill();
      // 亮白芯
      ctx.fillStyle = '#FFF9E0';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.72, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 9. 手指拨火铁棍
    drawFirePoker(ctx);
  }

  return {
    id: 'fire',
    name: '炉火噼啪听火',
    dark: true,
    MODES,
    get hint() { return M().hint; },
    init(h) { host = h; rebuildScene(); },
    setMode,
    onEnter,
    onExit,
    resize,
    onDown,
    onMove,
    onUp,
    update,
    draw,
    renderUI,
    onAction,
  };
})();
