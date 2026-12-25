/* 爽感爆爆屋 · 7 款高拟真 3D 基础解压 ASMR 玩具（写实材质贴图 + 橡胶阻尼慢切 + 真实雪地/熔炉质地！）
 * 1. popcorn     : 🍿 噼啪爆米花（120 粒起爆 + 随时加玉米续爆 · 溢出满锅的 3D 奶油爆米花山 + 燃气灶蓝焰）
 * 2. bubble_blow : ✨ 梦幻吹泡泡（夏日晴空光斑景深背景 + 超通透菲涅尔彩虹薄膜大泡 + 3D 珠光泡泡棒 + 飞溅微水珠）
 * 3. hourglass   : ✦ 星辰流沙漏（3D 车床黄铜三柱 + 4 种物理材质/流速/专属音效 + 倾斜重力 + 隐藏幸运符 + 外部磁铁隔空吸沙）
 * 4. snow_draw   : ❄️ 雪地写字画画（程序化真实粉雪起伏与数千微晶颗粒质感 + 立体受光深雪槽 + 推起雪棱碎块）
 * 5. forge       : 🔥 熔金锻银烧璃（耐火砖锻造台 + 3D 石墨坩埚 + 多面体原矿/琉璃碎晶 + 蓝焰喷枪 + 焦散成品）
 * 6. wax_seal    : 🕯️ 复古火漆印章（手工棉纸金丝信封 + 多色八角蜡粒混色大理石拉丝 + 3D 花梨铜章挤边压印 + 雕花浮雕描金笔）
 * 7. eraser      : 🔪 丝滑切橡皮（完整 4 面 3D 立体橡皮含右侧纸套立面与内嵌胶芯 + 真实橡胶阻尼渐进慢切！）
 */
'use strict';

const ToyExtra = (() => {
  const MODES = [
    { id: 'popcorn',     name: '🍿 爆米花',   dark: false, hint: '按住锅底或点大火连爆，还能随时再添玉米爆成山！' },
    { id: 'bubble_blow', name: '✨ 吹泡泡',   dark: false, hint: '按住空处吹出通透彩虹大泡，轻点或滑动啵啵戳破！' },
    { id: 'hourglass',   name: '✦ 星辰沙漏',  dark: true,  hint: '轻敲玻璃听回响、左右拖动倾斜，4 种材质与流速自由切换！' },
    { id: 'snow_draw',   name: '❄️ 雪地画画', dark: false, hint: '在蓬松真雪地上自由写字画画，推起雪棱听咯吱声！' },
    { id: 'forge',       name: '🔥 熔金烧璃', dark: true,  hint: '拖蓝焰喷枪熔化原矿，再倾斜坩埚倒入模具淬火出成品！' },
    { id: 'wax_seal',    name: '🕯️ 火漆印章', dark: false, hint: '投多色蜡粒混出大理石纹，长按融化倒蜡压浮雕，再用描金笔涂金！' },
    { id: 'eraser',      name: '🔪 切橡皮',   dark: false, hint: '顺滑慢拖感受橡胶阻尼切入，竖切横切斜切都丝滑！' },
  ];

  let host = null, W = 390, H = 700, modeIdx = 0;
  const M = () => MODES[modeIdx] || MODES[0];

  function makeOffscreen(w, h) {
    const c = (typeof document !== 'undefined' && typeof document.createElement === 'function')
      ? document.createElement('canvas')
      : wx.createCanvas();
    if (typeof GameGlobal !== 'undefined' && GameGlobal.__wxEnhanceCanvas) GameGlobal.__wxEnhanceCanvas(c);
    c.width = Math.max(2, Math.round(w));
    c.height = Math.max(2, Math.round(h));
    return c;
  }

  // 确定性伪随机（避免每次刷新纹理闪动）
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // =========================================================================
  // 1. 🍿 噼啪爆米花（120 粒起爆 · 可随时续添玉米 · 立体爆米花山！）
  // =========================================================================
  const POP_FLAVORS = [
    { name: '黄油原味', col: '#FFFDF2', shade: '#FDE68A', deep: '#D97706', kernel: '#F59E0B', dust: '#FEF08A' },
    { name: '焦糖脆壳', col: '#FEF3C7', shade: '#D97706', deep: '#78350F', kernel: '#B45309', dust: '#F59E0B' },
    { name: '草莓粉爆', col: '#FFF1F2', shade: '#FDA4AF', deep: '#BE123C', kernel: '#F43F5E', dust: '#FBCFE8' },
    { name: '浓郁芝士', col: '#FEF9C3', shade: '#FACC15', deep: '#B45309', kernel: '#EA580C', dust: '#FDE047' },
  ];
  let pcFlavor = 0, pcKernels = [], pcHeat = 0.16, pcHeating = false, pcPopped = 0, pcFlameT = 0, pcSteam = [], pcBubbles = [];
  let pcBurstQueue = 0, pcBurstCd = 0;

  function makeKernel(cx, cy, dropFromTop = false) {
    const a = Math.random() * Math.PI * 2;
    const d = Math.sqrt(Math.random()) * 102;
    return {
      x: cx + Math.cos(a) * d,
      y: cy + Math.sin(a) * d * 0.72,
      vx: 0, vy: 0,
      z: dropFromTop ? (115 + Math.random() * 95) : 0,
      vz: dropFromTop ? -(60 + Math.random() * 80) : 0,
      pileZ: 0,
      popped: false,
      thresh: 0.24 + Math.random() * 0.72,
      rot: Math.random() * 6.28,
      scale: 1,
      size: 0.88 + Math.random() * 0.34,
      lobes: [Math.random() * 6, Math.random() * 6, Math.random() * 6, Math.random() * 6],
    };
  }

  function initPopcorn() {
    pcHeat = 0.16; pcPopped = 0; pcKernels = []; pcSteam = []; pcBubbles = [];
    pcBurstQueue = 0; pcBurstCd = 0;
    const cx = W * 0.5, cy = H * 0.49;
    for (let i = 0; i < 120; i++) pcKernels.push(makeKernel(cx, cy, false));
    host && host.refreshUI && host.refreshUI();
  }

  function addMoreKernels() {
    const cx = W * 0.5, cy = H * 0.49;
    // 若锅里已堆太多，清理最早垫底的 45 颗保持流畅且持续溢出感！
    if (pcKernels.length > 220) {
      const removed = pcKernels.splice(0, 50);
      pcPopped = pcKernels.filter(k => k.popped).length;
    }
    for (let i = 0; i < 65; i++) pcKernels.push(makeKernel(cx, cy, true));
    ASMR.glazePour(0);
    host && host.addScore && host.addScore(8, cx, cy - 55, '🌽 哗啦倒入 +65 粒金玉米!', '#D97706');
    host && host.refreshUI && host.refreshUI();
  }

  function popOneKernel(k) {
    if (!k || k.popped) return;
    k.popped = true; pcPopped++;
    const a = Math.random() * Math.PI * 2;
    k.vx = Math.cos(a) * (45 + Math.random() * 95);
    k.vy = Math.sin(a) * (32 + Math.random() * 72);
    k.vz = 215 + Math.random() * 145;
    // 越往后爆出的爆米花越往上堆积，形成立体满锅冒尖的电影院爆米花山！
    k.pileZ = Math.min(46, (pcPopped / 120) * 34 + Math.random() * 14);
    k.scale = 0.32;
    if (pcSteam.length < 28) {
      pcSteam.push({ x: k.x, y: k.y - 12 - k.pileZ * 0.5, vy: -32 - Math.random() * 38, r: 9 + Math.random() * 9, life: 0.78 });
    }
    ASMR.popcornPop((k.x / W) * 2 - 1);
    host && host.shake && host.shake(1.3);
    if (pcPopped % 15 === 0 || pcPopped === pcKernels.length) {
      const msg = pcPopped === pcKernels.length ? '🍿 整锅爆成山啦! 点「再加一把」续爆!' : `🍿 噼啪连爆 ${pcPopped} 颗!`;
      host && host.addScore && host.addScore(12, k.x, k.y - 34, msg, '#D97706');
      host && host.refreshUI && host.refreshUI();
    }
  }

  // =========================================================================
  // 2. ✨ 梦幻吹泡泡（写实超透明菲涅尔肥皂膜 + 夏日光斑晴空景深 + 3D 珠光泡泡棒）
  // =========================================================================
  const WANDS = [
    { name: '经典圆环', hueBase: 195, multi: 1, colA: '#FFF1F2', colB: '#F472B6', colC: '#BE185D', hoopR: 23 },
    { name: '连环双泡', hueBase: 175, multi: 2, colA: '#ECFEFF', colB: '#22D3EE', colC: '#0369A1', hoopR: 18 },
    { name: '巨型虹彩', hueBase: 275, multi: 1, giant: true, colA: '#F5F3FF', colB: '#A78BFA', colC: '#6D28D9', hoopR: 30 },
  ];
  let bbWand = 0, bbBubbles = [], bbRings = [], bbDroplets = [], bbMotes = [];
  let bbGrowing = null, bbDown = false, bbPopSwipe = false, bbPopCount = 0;
  let bbWandX = 195, bbWandY = 520, bbTime = 0;
  let bbBgCache = { key: '', canvas: null };

  function getBubbleBg() {
    const key = `${W}x${H}`;
    if (bbBgCache.key === key && bbBgCache.canvas) return bbBgCache.canvas;
    const c = makeOffscreen(W, H);
    const g = c.getContext('2d');
    const rng = mulberry32(8217);

    // 1. 夏日晴空渐变（顶部柔和浅晴空保证浅色顶栏清晰，中下部加深晴空蓝+林间柔焦让超透明泡泡晶莹发光！）
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0.00, '#BFE6FC');
    sky.addColorStop(0.16, '#87CCF4');
    sky.addColorStop(0.42, '#4A9AD6');
    sky.addColorStop(0.66, '#5D8EC4');
    sky.addColorStop(0.82, '#538E8C');
    sky.addColorStop(1.00, '#36686C');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);

    // 2. 左上暖阳柔和斜射丁达尔光束
    g.save();
    const sunG = g.createRadialGradient(W * 0.14, H * 0.12, 12, W * 0.14, H * 0.12, W * 0.95);
    sunG.addColorStop(0, 'rgba(255, 251, 232, 0.56)');
    sunG.addColorStop(0.35, 'rgba(254, 240, 210, 0.18)');
    sunG.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = sunG; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(-20 + i * 75, 40);
      g.rotate(0.52 + i * 0.04);
      const beam = g.createLinearGradient(0, 0, 0, H * 0.9);
      beam.addColorStop(0, 'rgba(255, 250, 230, 0.16)');
      beam.addColorStop(0.65, 'rgba(255, 250, 230, 0.04)');
      beam.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = beam;
      g.fillRect(-26, 0, 52 + i * 12, H * 0.95);
      g.restore();
    }
    g.restore();

    // 3. 蓬松柔焦油画积云（云顶暖奶油白，云底微紫晴空影）
    const drawCloud = (cx, cy, sc, op) => {
      const puffs = [[-36, 8, 28], [-14, -6, 36], [16, -2, 33], [40, 10, 25], [4, 12, 30]];
      g.save(); g.translate(cx, cy); g.scale(sc, sc * 0.72);
      for (const [px, py, pr] of puffs) {
        const cg = g.createRadialGradient(px - pr * 0.2, py - pr * 0.3, pr * 0.1, px, py, pr * 1.15);
        cg.addColorStop(0, `rgba(255, 252, 246, ${0.72 * op})`);
        cg.addColorStop(0.58, `rgba(235, 244, 255, ${0.36 * op})`);
        cg.addColorStop(1, 'rgba(210, 228, 252, 0)');
        g.fillStyle = cg;
        g.beginPath(); g.arc(px, py, pr * 1.15, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    };
    drawCloud(W * 0.22, H * 0.26, 1.35, 0.85);
    drawCloud(W * 0.78, H * 0.34, 1.55, 0.78);
    drawCloud(W * 0.48, H * 0.48, 1.25, 0.55);

    // 4. 下半屏大光圈 f/1.4 梦幻花园散景光斑（翠绿/湖蓝/暖金/淡粉柔和虚化）
    const bokehCols = [
      'rgba(110, 231, 183, 0.20)',
      'rgba(253, 230, 138, 0.22)',
      'rgba(186, 230, 253, 0.20)',
      'rgba(251, 207, 232, 0.18)',
      'rgba(167, 243, 208, 0.16)',
      'rgba(255, 255, 255, 0.20)',
    ];
    for (let i = 0; i < 42; i++) {
      const bx = rng() * W;
      const by = H * 0.46 + Math.pow(rng(), 0.75) * (H * 0.56);
      const br = 12 + rng() * 44;
      const col = bokehCols[Math.floor(rng() * bokehCols.length)];
      const bg = g.createRadialGradient(bx, by, br * 0.2, bx, by, br);
      bg.addColorStop(0, col);
      bg.addColorStop(0.76, col);
      bg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = bg;
      g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
    }

    // 底部柔和草地远景渐变收暗，衬托 3D 珠光泡泡棒与漂浮气泡
    const ground = g.createLinearGradient(0, H * 0.68, 0, H);
    ground.addColorStop(0, 'rgba(34, 78, 86, 0)');
    ground.addColorStop(1, 'rgba(22, 58, 66, 0.48)');
    g.fillStyle = ground; g.fillRect(0, H * 0.68, W, H * 0.32);

    bbBgCache = { key, canvas: c };
    return c;
  }

  function makeBubbleObj(x, y, vx, vy, r, hue) {
    return {
      x, y, vx, vy, r, hue,
      wob: Math.random() * 6.28,
      wobSpd: 2.2 + Math.random() * 1.8,
      filmPh: Math.random() * 6.28,
      swirlDir: Math.random() < 0.5 ? 1 : -1,
    };
  }

  function popBubbleAt(idx) {
    const b = bbBubbles[idx];
    if (!b) return;
    bbBubbles.splice(idx, 1);
    bbPopCount++;
    bbRings.push({ x: b.x, y: b.y, r: b.r * 0.96, hue: b.hue, life: 1 });
    const nDrop = Math.min(22, Math.max(12, Math.round(b.r * 0.42)));
    for (let k = 0; k < nDrop; k++) {
      const a = (k / nDrop) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const spd = 48 + Math.random() * 105 + b.r * 0.9;
      bbDroplets.push({
        x: b.x + Math.cos(a) * b.r * 0.88,
        y: b.y + Math.sin(a) * b.r * 0.88,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 14,
        r: 1.3 + Math.random() * 2.4,
        hue: (b.hue + k * 24) % 360,
        life: 0.72 + Math.random() * 0.34,
      });
    }
    ASMR.bubblePop(0.84 + Math.random() * 0.42, (b.x / W) * 2 - 1);
    host && host.addScore && host.addScore(5, b.x, b.y - 12, '啵!', `hsl(${b.hue}, 82%, 58%)`);
  }

  function initBubbles() {
    bbBubbles = []; bbRings = []; bbDroplets = []; bbGrowing = null; bbPopCount = 0;
    bbWandX = W * 0.5; bbWandY = H - 186;
    bbMotes = Array.from({ length: 24 }, () => ({
      x: Math.random() * W, y: 95 + Math.random() * (H - 220),
      r: 1.2 + Math.random() * 2.8, ph: Math.random() * 6.28, vy: -4 - Math.random() * 9,
    }));
    const presets = [
      [0.24, 0.30, 44], [0.68, 0.25, 34], [0.46, 0.42, 56],
      [0.78, 0.48, 26], [0.22, 0.54, 30], [0.58, 0.58, 22], [0.35, 0.22, 20],
    ];
    presets.forEach(([fx, fy, r], i) => {
      bbBubbles.push(makeBubbleObj(
        W * fx, H * fy,
        (Math.random() - 0.5) * 18, -11 - Math.random() * 14,
        r, (WANDS[bbWand].hueBase + i * 48) % 360
      ));
    });
    host && host.refreshUI && host.refreshUI();
  }

  function spawnBlowBurst() {
    const cx = W * 0.5, wy = H - 186;
    for (let i = 0; i < 11; i++) {
      bbBubbles.push(makeBubbleObj(
        cx + (Math.random() - 0.5) * 84, wy - 10 + (Math.random() - 0.5) * 32,
        (Math.random() - 0.5) * 76, -42 - Math.random() * 68,
        17 + Math.random() * 34, (Math.random() * 360) | 0
      ));
    }
    if (bbBubbles.length > 32) bbBubbles.splice(0, bbBubbles.length - 32);
    ASMR.bubbleBlow(0.78, 0);
    host && host.addScore && host.addScore(10, W * 0.5, H * 0.44, '✨ 漫天晶透彩虹泡泡!', '#0284C7');
  }

  // =========================================================================
  // 3. ✦ 星辰流沙漏（4 种截然不同的物理材质 · 流速 · 专属音效 · 倾斜/轻敲/磁铁/寻宝！）
  // =========================================================================
  const SANDS = [
    {
      id: 'fine', name: '✨ 鎏金细沙', speedTag: '柔和舒缓', rate: 0.018, sfxMs: 165,
      c1: '#FEF08A', c2: '#EAB308', c3: '#92400E',
      glow: 'rgba(251, 191, 36, 0.34)', deskGlow: 'rgba(251, 191, 36, 0.24)',
      hint: '轻敲玻璃听清脆回响，左右拖动倾斜沙漏看流沙偏移！',
    },
    {
      id: 'crystal', name: '💎 碎晶彩珠', speedTag: '清脆滚落', rate: 0.025, sfxMs: 155,
      c1: '#FBCFE8', c2: '#A855F7', c3: '#3B0764',
      glow: 'rgba(192, 132, 252, 0.36)', deskGlow: 'rgba(192, 132, 252, 0.24)',
      hint: '碎晶彩珠叮铃弹跳滚落，找找里面藏着的 3 枚星月幸运符！',
      palette: ['#F472B6', '#C084FC', '#38BDF8', '#FDE047', '#34D399', '#FB923C'],
    },
    {
      id: 'oil', name: '💧 深海油滴', speedTag: '超慢疗愈', rate: 0.0095, sfxMs: 520,
      c1: '#67E8F9', c2: '#0284C7', c3: '#0C4A6E',
      glow: 'rgba(56, 189, 248, 0.38)', deskGlow: 'rgba(34, 211, 238, 0.28)',
      hint: '超慢速深海油滴啵噗滑落，轻敲玻璃冒出成串珍珠气泡！',
    },
    {
      id: 'ferro', name: '⚡ 黑曜磁沙', speedTag: '磁力顺流', rate: 0.032, sfxMs: 140,
      c1: '#94A3B8', c2: '#334155', c3: '#090D16',
      glow: 'rgba(56, 189, 248, 0.34)', deskGlow: 'rgba(56, 189, 248, 0.30)',
      hint: '按住拖动外部马蹄磁铁，隔空吸弯铁沙流让磁刺起舞！',
    },
  ];
  const HG_CHARM_DEFS = [
    { sym: '★', name: '星辰金符', thresh: 0.85, col: '#FDE047' },
    { sym: '☾', name: '弯月银符', thresh: 0.56, col: '#E0F2FE' },
    { sym: '✦', name: '幸运星芒', thresh: 0.26, col: '#F9A8D4' },
  ];
  let hgSand = 0, hgTop = 1.0, hgFlipAnim = 0, hgGrains = [], hgStars = [], hgLastSfx = 0, hgFlips = 0;
  let hgTilt = 0, hgTargetTilt = 0, hgShakeAng = 0, hgShakeV = 0;
  let hgDown = false, hgDownX = 0, hgDownY = 0, hgMoved = 0;
  let hgOilBubbles = [], hgDropPinch = 0, hgWaveT = 0, hgTapWaves = [];
  let hgCharms = [], hgFoundCharms = 0;
  let hgMag = { active: false, x: 0, y: 0, snapped: false };
  let hgCrystalSeeds = [];

  function initHourglass(keepFlips = false) {
    hgTop = 1.0; hgFlipAnim = 0; hgGrains = []; hgOilBubbles = []; hgTapWaves = [];
    hgDropPinch = 0; hgTilt = 0; hgTargetTilt = 0; hgShakeAng = 0; hgShakeV = 0;
    hgDown = false; hgMag.active = false; hgMag.snapped = false;
    if (!keepFlips) hgFlips = 0;
    hgFoundCharms = 0;
    hgCharms = HG_CHARM_DEFS.map((c, idx) => ({
      ...c, idx, state: 'top', x: (idx - 1) * 18, y: -28 - idx * 24, vx: 0, vy: 0, rot: idx * 0.6,
    }));
    const rng = mulberry32(4099 + hgSand * 97);
    hgCrystalSeeds = Array.from({ length: 185 }, () => ({
      nx: (rng() - 0.5) * 2.0, ny: rng(),
      r: 3.6 + rng() * 3.8,
      rot: rng() * Math.PI * 2,
      sides: rng() < 0.5 ? 5 : 6,
      ci: Math.floor(rng() * 6),
      shine: rng(),
    }));
    hgStars = Array.from({ length: 48 }, () => ({
      x: Math.random() * W, y: 72 + Math.random() * (H - 220),
      r: 0.7 + Math.random() * 1.9, ph: Math.random() * 6.28,
    }));
    if (M().id === 'hourglass') {
      host && host.setHint && host.setHint(SANDS[hgSand].hint);
    }
    host && host.refreshUI && host.refreshUI();
  }

  function tapHourglassGlass(tx, ty) {
    const cx = W * 0.5, cy = H * 0.45;
    const rx = typeof tx === 'number' ? tx : cx;
    const ry = typeof ty === 'number' ? ty : cy;
    const s = SANDS[hgSand];
    const pan = Math.max(-0.8, Math.min(0.8, (rx / W) * 2 - 1));
    try { ASMR.ceramicClink(pan); } catch (e) {}
    hgShakeV += (rx < cx ? 2.4 : -2.4);
    hgTapWaves.push({ x: rx, y: ry, r: 8, life: 1.0, col: s.c1 });
    if (hgTop <= 0.015) {
      flipHourglass();
      return;
    }
    if (s.id === 'oil') {
      for (let i = 0; i < 8; i++) {
        hgOilBubbles.push({
          x: (Math.random() - 0.5) * 90,
          y: 112 - Math.random() * 38,
          vy: -26 - Math.random() * 32,
          r: 2.6 + Math.random() * 4.4,
          ph: Math.random() * 6.28,
        });
      }
      try { ASMR.sandTrickle(pan, 'oil'); } catch (e) {}
      host && host.addScore && host.addScore(4, rx, ry - 18, '💧 叮~ 珍珠气泡上浮!', '#67E8F9');
    } else if (s.id === 'crystal') {
      for (let i = 0; i < 7; i++) {
        hgGrains.push({
          x: (Math.random() - 0.5) * 8, y: 4 + Math.random() * 12,
          vx: (Math.random() - 0.5) * 56, vy: 85 + Math.random() * 90,
          r: 3.2 + Math.random() * 2.4, ci: (Math.random() * 6) | 0,
          rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 8, bounced: false,
        });
      }
      try { ASMR.sandTrickle(pan, 'crystal'); } catch (e) {}
      host && host.addScore && host.addScore(4, rx, ry - 18, '💎 叮铃~ 碎晶摇晃!', '#FBCFE8');
    } else if (s.id === 'ferro') {
      try { ASMR.magnetSnap(pan); } catch (e) {}
      for (let i = 0; i < 10; i++) {
        hgGrains.push({
          x: (Math.random() - 0.5) * 14, y: 6 + Math.random() * 20,
          vx: (Math.random() - 0.5) * 48, vy: 155 + Math.random() * 95,
          r: 1.8 + Math.random() * 1.5,
        });
      }
      host && host.addScore && host.addScore(4, rx, ry - 18, '⚡ 磁沙共振刺起!', '#67E8F9');
    } else {
      for (let i = 0; i < 10; i++) {
        hgGrains.push({
          x: (Math.random() - 0.5) * 9, y: 4 + Math.random() * 18,
          vx: (Math.random() - 0.5) * 28, vy: 120 + Math.random() * 75,
          r: 1.4 + Math.random() * 1.6,
        });
      }
      host && host.addScore && host.addScore(4, rx, ry - 18, '🔔 叮~ 清脆玻璃音!', '#FEF08A');
    }
  }

  function flipHourglass() {
    if (hgFlipAnim > 0) return;
    hgFlipAnim = 0.01; hgFlips++; hgGrains = []; hgOilBubbles = []; hgDropPinch = 0;
    hgTilt = 0; hgTargetTilt = 0;
    hgFoundCharms = 0;
    hgCharms.forEach((c, idx) => { c.state = 'top'; c.x = (idx - 1) * 18; c.y = -28 - idx * 24; c.vx = 0; c.vy = 0; });
    try { ASMR.glazePour(0); } catch (e) {}
    host && host.addScore && host.addScore(8, W * 0.5, H * 0.34, `✦ 翻转${SANDS[hgSand].name}~`, SANDS[hgSand].c1);
    host && host.refreshUI && host.refreshUI();
  }

  // =========================================================================
  // 4. ❄️ 雪地写字画画（程序化写实起伏粉雪肌理 + 微晶星点 + 立体深凹雪痕！）
  // =========================================================================
  // 4. ❄️ 雪地写字画画（像素级法线光照真雪丘 + 写实带松针积雪分叉枯枝 + 6 瓣精致冰晶雪花！）
  // =========================================================================
  const SNOW_TINTS = [
    {
      name: '纯白厚雪',
      litRgb: [255, 255, 255], midRgb: [236, 244, 252], shRgb: [176, 206, 236],
      grainLo: 'rgba(122, 162, 204, 0.28)', grainHi: 'rgba(255, 255, 255, 0.96)',
      trenchDeep: '#6B9FD1', trenchDark: '#8AB7E0', trenchMid: '#BCD8F3', trenchLit: '#F2F8FF',
      rimHi: '#FFFFFF', rimSh: 'rgba(104, 146, 192, 0.36)', flakeGlow: 'rgba(110, 168, 224, 0.48)',
    },
    {
      name: '樱花彩雪',
      litRgb: [255, 252, 254], midRgb: [250, 233, 242], shRgb: [220, 174, 202],
      grainLo: 'rgba(196, 134, 170, 0.25)', grainHi: 'rgba(255, 255, 255, 0.96)',
      trenchDeep: '#BE709C', trenchDark: '#D88EB5', trenchMid: '#F2C0D9', trenchLit: '#FFF5FA',
      rimHi: '#FFFFFF', rimSh: 'rgba(182, 118, 154, 0.34)', flakeGlow: 'rgba(206, 128, 174, 0.45)',
    },
    {
      name: '极光冰蓝',
      litRgb: [248, 254, 255], midRgb: [216, 240, 252], shRgb: [134, 196, 230],
      grainLo: 'rgba(66, 152, 198, 0.26)', grainHi: 'rgba(255, 255, 255, 0.96)',
      trenchDeep: '#3E8EC0', trenchDark: '#5CA9D6', trenchMid: '#9AD4F2', trenchLit: '#EEFAFF',
      rimHi: '#FFFFFF', rimSh: 'rgba(54, 134, 180, 0.36)', flakeGlow: 'rgba(56, 162, 218, 0.50)',
    },
    {
      name: '晨光暖雪',
      litRgb: [255, 253, 246], midRgb: [246, 235, 216], shRgb: [204, 180, 148],
      grainLo: 'rgba(180, 146, 106, 0.25)', grainHi: 'rgba(255, 255, 252, 0.96)',
      trenchDeep: '#B28654', trenchDark: '#CFA572', trenchMid: '#E9CCA4', trenchLit: '#FFFBF2',
      rimHi: '#FFFFFF', rimSh: 'rgba(162, 124, 82, 0.32)', flakeGlow: 'rgba(188, 154, 112, 0.42)',
    },
  ];
  let snTint = 0, snTool = 'stick', snStrokes = [], snCur = null, snFlakes = [], snGlints = [], snCrumbs = [], snLastSfx = 0, snPtr = null;
  let snRestPos = null;
  let snowTexCache = { key: '', cv: null };

  function makeSnowFbm(seed) {
    const rnd = mulberry32(seed);
    const N = 32, grid = new Float32Array(N * N);
    for (let i = 0; i < grid.length; i++) grid[i] = rnd();
    const s = (x, y) => {
      const xi = ((Math.floor(x) % N) + N) % N, yi = ((Math.floor(y) % N) + N) % N;
      const x1 = (xi + 1) % N, y1 = (yi + 1) % N;
      const fx = x - Math.floor(x), fy = y - Math.floor(y);
      const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      const a = grid[yi * N + xi], b = grid[yi * N + x1], c = grid[y1 * N + xi], d = grid[y1 * N + x1];
      return (a + (b - a) * ux) + ((c + (d - c) * ux) - (a + (b - a) * ux)) * uy;
    };
    return (x, y) => s(x, y) * 0.52 + s(x * 2.2 + 5.1, y * 2.2 + 8.3) * 0.30 + s(x * 4.8 + 13.4, y * 4.8 + 2.9) * 0.18;
  }

  function getSnowTexture() {
    const key = `${W}x${H}_${snTint}`;
    if (snowTexCache.key === key && snowTexCache.cv) return snowTexCache.cv;
    const t = SNOW_TINTS[snTint];
    const c = makeOffscreen(W, H), g = c.getContext('2d');
    const rnd = mulberry32(42071 + snTint * 997);
    const fbm = makeSnowFbm(8191 + snTint * 313);

    // 1. 像素级分形高度场法线光照雪原（优先真像素光照，不支持 putImageData 时平滑降级矢量雪丘渐变，绝不黑屏！）
    let snowPxOk = false;
    try {
      const sw = Math.max(64, Math.round(W * 0.5)), sh = Math.max(64, Math.round(H * 0.5));
      const small = makeOffscreen(sw, sh), sg = small.getContext('2d');
      if (typeof sg.putImageData === 'function' && typeof sg.createImageData === 'function') {
        const img = sg.createImageData(sw, sh), d = img.data;
        const hMap = new Float32Array(sw * sh);
        for (let y = 0; y < sh; y++) {
          for (let x = 0; x < sw; x++) {
            const drift = Math.sin(x * 0.022 + y * 0.036 + fbm(x * 0.015, y * 0.015) * 3.8) * 0.42;
            const pillow = fbm(x * 0.032 + 4.1, y * 0.032 + 7.2) * 0.55;
            const powder = fbm(x * 0.14 + 19.3, y * 0.14 + 11.7) * 0.22;
            hMap[y * sw + x] = drift + pillow + powder;
          }
        }
        for (let y = 0; y < sh; y++) {
          const ym = Math.max(0, y - 1), yp = Math.min(sh - 1, y + 1);
          for (let x = 0; x < sw; x++) {
            const xm = Math.max(0, x - 1), xp = Math.min(sw - 1, x + 1);
            const gx = (hMap[y * sw + xp] - hMap[y * sw + xm]) * 3.4;
            const gy = (hMap[yp * sw + x] - hMap[ym * sw + x]) * 3.4;
            const nl = (-gx * 0.72 - gy * 0.69 + 1.0) / Math.hypot(gx, gy, 1.0);
            const elev = hMap[y * sw + x];
            const lit = Math.max(0, Math.min(1, (nl - 0.56) * 2.1 + elev * 0.14));
            const micro = (rnd() - 0.5) * 9;
            let r, gr, b;
            if (lit < 0.52) {
              const f = lit / 0.52;
              r = t.shRgb[0] + (t.midRgb[0] - t.shRgb[0]) * f;
              gr = t.shRgb[1] + (t.midRgb[1] - t.shRgb[1]) * f;
              b = t.shRgb[2] + (t.midRgb[2] - t.shRgb[2]) * f;
            } else {
              const f = (lit - 0.52) / 0.48;
              r = t.midRgb[0] + (t.litRgb[0] - t.midRgb[0]) * f;
              gr = t.midRgb[1] + (t.litRgb[1] - t.midRgb[1]) * f;
              b = t.midRgb[2] + (t.litRgb[2] - t.midRgb[2]) * f;
            }
            const idx = (y * sw + x) * 4;
            d[idx] = Math.max(0, Math.min(255, r + micro));
            d[idx + 1] = Math.max(0, Math.min(255, gr + micro));
            d[idx + 2] = Math.max(0, Math.min(255, b + micro * 0.85));
            d[idx + 3] = 255;
          }
        }
        sg.putImageData(img, 0, 0);
        g.imageSmoothingEnabled = true;
        g.drawImage(small, 0, 0, W, H);
        snowPxOk = true;
      }
    } catch (_) { snowPxOk = false; }
    if (!snowPxOk) {
      const bg = g.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, `rgb(${t.litRgb.join(',')})`);
      bg.addColorStop(0.55, `rgb(${t.midRgb.join(',')})`);
      bg.addColorStop(1, `rgb(${t.shRgb.join(',')})`);
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
    }

    // 2. 数千颗高分辨微细粉雪颗粒 + 微凸小雪团（近看也有真实松软雪粒肌理！）
    for (let i = 0; i < 4200; i++) {
      const x = rnd() * W, y = rnd() * H, r = 0.55 + rnd() * 1.45;
      g.fillStyle = rnd() < 0.56 ? t.grainHi : t.grainLo;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 160; i++) {
      const x = rnd() * W, y = 70 + rnd() * (H - 180), r = 1.8 + rnd() * 3.8;
      g.fillStyle = t.rimSh; g.beginPath(); g.arc(x + 1.2, y + 1.4, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = t.rimHi; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }

    // 3. 角落柔美厚雪松枝点缀（多层放射羽状针叶 + 蓬松积雪帽 + 冷蓝落影，自然融入真实雪原！）
    const drawCornerPine = (px, py, ang, sc) => {
      g.save(); g.translate(px, py); g.rotate(ang); g.scale(sc, sc);
      // 投在雪地上的淡淡冷蓝枝影
      g.fillStyle = t.rimSh;
      g.beginPath(); g.ellipse(36, 16, 40, 14, 0.24, 0, Math.PI * 2); g.fill();
      // 三层丰盈放射针叶束（深松绿 → 翠松绿 → 覆霜浅青）
      g.lineCap = 'round';
      for (let layer = 0; layer < 3; layer++) {
        const col = layer === 0 ? '#14382A' : (layer === 1 ? '#235943' : '#4E826B');
        const nCount = layer === 0 ? 34 : (layer === 1 ? 28 : 18);
        g.strokeStyle = col; g.lineWidth = layer === 0 ? 2.4 : (layer === 1 ? 1.8 : 1.2);
        for (let i = 0; i < nCount; i++) {
          const frac = i / Math.max(1, nCount - 1);
          const bx = 4 + frac * 62, by = frac * 15;
          const side = i % 2 === 0 ? -1 : 1;
          const fan = 0.22 + side * (0.55 + rnd() * 0.45);
          const len = (11 + rnd() * 9) * (1 - frac * 0.35);
          g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(fan) * len, by + Math.sin(fan) * len); g.stroke();
        }
      }
      // 木质主枝干
      g.strokeStyle = '#4A2B15'; g.lineWidth = 3.6;
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(30, 7, 64, 16); g.stroke();
      // 枝叶上方厚实蓬松的自然积雪团（带冷蓝下影）
      [[14, -2, 13, 6], [30, 3, 15, 6.8], [48, 9, 13, 5.8], [61, 14, 8, 4]].forEach(([sx, sy, rx, ry]) => {
        g.fillStyle = t.rimSh; g.beginPath(); g.ellipse(sx + 1, sy + 2.5, rx, ry, 0.22, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(sx, sy, rx, ry, 0.22, 0, Math.PI * 2); g.fill();
      });
      // 两颗小巧冬青小红果点亮冬日生机
      [[24, 9], [28, 12]].forEach(([rx, ry]) => {
        g.fillStyle = '#DC2626'; g.beginPath(); g.arc(rx, ry, 3.2, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.arc(rx - 1, ry - 1, 1.0, 0, Math.PI * 2); g.fill();
      });
      g.restore();
    };
    drawCornerPine(W + 6, 134, Math.PI - 0.34, 1.0);
    drawCornerPine(-8, H - 170, -0.32, 0.92);

    // 4. 柔和冬日暗角收边
    const vig = g.createRadialGradient(W * 0.5, H * 0.46, Math.min(W, H) * 0.36, W * 0.5, H * 0.46, Math.max(W, H) * 0.72);
    vig.addColorStop(0, 'rgba(255,255,255,0)');
    vig.addColorStop(1, t.rimSh);
    g.fillStyle = vig; g.fillRect(0, 0, W, H);

    snowTexCache = { key, cv: c };
    return c;
  }

  function initSnow() {
    snStrokes = []; snCur = null; snCrumbs = []; snPtr = null;
    snRestPos = { x: W * 0.68, y: H * 0.62 };
    snFlakes = Array.from({ length: 48 }, (_, i) => {
      const crystal = i < 24;
      return {
        x: Math.random() * W,
        y: 62 + Math.random() * (H - 180),
        r: crystal ? (5.5 + Math.random() * 7.5) : (1.6 + Math.random() * 3.0),
        vy: crystal ? (16 + Math.random() * 20) : (10 + Math.random() * 18),
        ph: Math.random() * 6.28,
        rot: Math.random() * 6.28,
        vr: (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.85),
        kind: crystal ? (i % 3) : -1, // 0: 经典六瓣蕨叶晶, 1: 皇家星钻雪花, 2: 冰棱蕾丝雪花, -1: 远景柔焦雪沫
        alpha: crystal ? (0.78 + Math.random() * 0.22) : (0.55 + Math.random() * 0.38),
      };
    });
    snGlints = Array.from({ length: 76 }, () => ({ x: Math.random() * W, y: 74 + Math.random() * (H - 210), r: 1.1 + Math.random() * 1.9, ph: Math.random() * 6.28 }));
    host && host.refreshUI && host.refreshUI();
  }

  // =========================================================================
  // 5. 🔥 熔金锻银·烧琉璃（3D 炭火耐火炉 + 带导流嘴石墨坩埚 + 4 款立体铸铁模具 + 倾斜倒液浇铸 + 淬火开模！）
  // =========================================================================
  const METALS = [
    {
      name: '24K 黄金', solid: '#EAB308', hi: '#FEF9C3', dark: '#854D0E',
      molten: '#FEF08A', mid: '#F97316', glow: '#FB923C', stamp: 'AU 999.9',
      maxTemp: 1064, glass: false,
    },
    {
      name: '999 纯银', solid: '#CBD5E1', hi: '#FFFFFF', dark: '#475569',
      molten: '#F8FAFC', mid: '#93C5FD', glow: '#60A5FA', stamp: 'Ag 999',
      maxTemp: 962, glass: false,
    },
    {
      name: '极光琉璃', solid: '#7C3AED', hi: '#67E8F9', dark: '#3B0764',
      molten: '#A5F3FC', mid: '#E879F9', glow: '#38BDF8', stamp: 'AURORA',
      maxTemp: 1280, glass: true,
    },
  ];
  const MOLDS = [
    { id: 'bar',   name: '财富金条', label: '金条' },
    { id: 'cat',   name: '招财萌猫', label: '招财猫' },
    { id: 'crown', name: '皇家王冠', label: '王冠' },
    { id: 'heart', name: '切面钻心', label: '钻心' },
  ];
  // 预设多面体晶块/原矿几何（真实原石与碎琉璃片轮廓）
  const ORE_CHUNKS = [
    { ox: -24, oy: -4, sc: 0.96, rot: -0.22, pts: [[-16,-7],[-4,-17],[14,-10],[18,5],[3,14],[-14,10]] },
    { ox: 20,  oy: 4,  sc: 0.90, rot: 0.35,  pts: [[-14,-11],[5,-15],[17,-4],[12,12],[-7,14],[-17,3]] },
    { ox: -2,  oy: -13, sc: 0.84, rot: 0.12, pts: [[-12,-9],[3,-14],[15,-5],[10,10],[-9,10]] },
    { ox: -8,  oy: 12, sc: 0.88, rot: -0.40, pts: [[-14,-8],[4,-13],[16,0],[8,12],[-11,10]] },
    { ox: 10,  oy: -8, sc: 0.74, rot: 0.62,  pts: [[-11,-8],[3,-12],[13,-2],[7,11],[-10,7]] },
  ];
  let fgMetal = 0, fgMold = 0, fgTemp = 0, fgPhase = 'melt'; // 'melt' | 'pour' | 'quench' | 'done'
  let fgTorch = { x: 245, y: 215, active: false };
  let fgPouring = false, fgAutoPour = false, fgTilt = 0, fgFill = 0, fgCool = 0;
  let fgSparks = [], fgSteam = [], fgGlints = [], fgLastSfx = 0, fgForged = 0;
  let forgeTexCache = { key: '', cv: null };

  // 绘制 4 款模具型腔/3D成品的统一矢量路径（原点居中，尺度约 -56..56 × -46..46）
  function traceMoldPath(ctx, moldId, s = 1) {
    ctx.beginPath();
    if (moldId === 'bar') {
      ctx.roundRect(-54 * s, -28 * s, 108 * s, 56 * s, 11 * s);
    } else if (moldId === 'cat') {
      // 完整立体招财萌猫半身像轮廓：双尖猫耳 + 圆嘟嘟脸颊 + 右侧高举招财小猫爪 + 圆润抱福身躯！
      ctx.moveTo(-30 * s, -16 * s);
      // 左猫耳
      ctx.lineTo(-34 * s, -44 * s);
      ctx.quadraticCurveTo(-20 * s, -40 * s, -11 * s, -30 * s);
      // 头顶
      ctx.quadraticCurveTo(0, -34 * s, 11 * s, -30 * s);
      // 右猫耳
      ctx.quadraticCurveTo(20 * s, -40 * s, 34 * s, -44 * s);
      ctx.lineTo(30 * s, -16 * s);
      // 右颊衔接高举的招财小爪轮廓！
      ctx.quadraticCurveTo(38 * s, -10 * s, 45 * s, -22 * s);
      ctx.bezierCurveTo(53 * s, -24 * s, 55 * s, -10 * s, 47 * s, 2 * s);
      // 右侧丰满坐身到平底
      ctx.bezierCurveTo(44 * s, 22 * s, 38 * s, 42 * s, 18 * s, 44 * s);
      ctx.lineTo(-18 * s, 44 * s);
      // 左侧丰满坐身与左颊
      ctx.bezierCurveTo(-40 * s, 42 * s, -44 * s, 18 * s, -34 * s, 2 * s);
      ctx.bezierCurveTo(-40 * s, -6 * s, -36 * s, -12 * s, -30 * s, -16 * s);
      ctx.closePath();
    } else if (moldId === 'crown') {
      // 皇家三峰带顶珠立体王冠
      ctx.moveTo(-48 * s, 28 * s);
      ctx.lineTo(-54 * s, -20 * s);
      ctx.lineTo(-24 * s, 0);
      ctx.lineTo(0, -38 * s);
      ctx.lineTo(24 * s, 0);
      ctx.lineTo(54 * s, -20 * s);
      ctx.lineTo(48 * s, 28 * s);
      ctx.quadraticCurveTo(0, 38 * s, -48 * s, 28 * s);
      ctx.closePath();
    } else {
      // 豪华切面钻心
      ctx.moveTo(0, 44 * s);
      ctx.bezierCurveTo(-58 * s, 14 * s, -56 * s, -38 * s, -23 * s, -38 * s);
      ctx.bezierCurveTo(-8 * s, -38 * s, -2 * s, -24 * s, 0, -16 * s);
      ctx.bezierCurveTo(2 * s, -24 * s, 8 * s, -38 * s, 23 * s, -38 * s);
      ctx.bezierCurveTo(56 * s, -38 * s, 58 * s, 14 * s, 0, 44 * s);
      ctx.closePath();
    }
  }

  function getForgeTexture() {
    const key = `${W}x${H}`;
    if (forgeTexCache.key === key && forgeTexCache.cv) return forgeTexCache.cv;
    const c = makeOffscreen(W, H);
    const g = c.getContext('2d');
    const rnd = mulberry32(88317);

    // 1. 深沉黑玄武岩与耐火砖工作台底色
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#130E12');
    bg.addColorStop(0.45, '#1D1415');
    bg.addColorStop(1, '#120C0E');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // 2. 交错耐火砖砌缝与粗砺石面肌理
    const bh = 38, bw = 74;
    for (let row = 0; row * bh < H + bh; row++) {
      const y = row * bh;
      const offset = (row % 2) * (bw * 0.5);
      for (let col = -1; col * bw < W + bw; col++) {
        const x = col * bw + offset;
        const shade = 20 + Math.floor(rnd() * 14);
        const warm = Math.floor(rnd() * 10);
        g.fillStyle = `rgb(${shade + warm + 6}, ${shade + 2}, ${shade + 3})`;
        g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
        // 砖面微高光棱
        g.fillStyle = 'rgba(255, 220, 190, 0.035)';
        g.fillRect(x + 2, y + 2, bw - 4, 3);
        g.fillStyle = 'rgba(0, 0, 0, 0.32)';
        g.fillRect(x + 2, y + bh - 4, bw - 4, 2);
      }
    }

    // 3. 高温烧灼烟灰与玄武岩矿砂微粒
    for (let i = 0; i < 2200; i++) {
      const x = rnd() * W, y = rnd() * H;
      const r = 0.6 + rnd() * 1.6;
      g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.34)' : 'rgba(255, 200, 160, 0.06)';
      g.fillRect(x, y, r, r);
    }

    // 4. 铁砧台中央灼痕圈 + 暗角聚焦
    const cx = W * 0.5, cy = H * 0.49;
    const scorch = g.createRadialGradient(cx, cy + 18, 40, cx, cy + 18, 178);
    scorch.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    scorch.addColorStop(0.65, 'rgba(28, 12, 8, 0.35)');
    scorch.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = scorch;
    g.beginPath(); g.ellipse(cx, cy + 18, 178, 126, 0, 0, Math.PI * 2); g.fill();

    forgeTexCache = { key, cv: c };
    return c;
  }

  function initForge() {
    fgTemp = 0; fgPhase = 'melt'; fgPouring = false; fgAutoPour = false;
    fgTilt = 0; fgFill = 0; fgCool = 0;
    fgSparks = []; fgSteam = []; fgGlints = [];
    fgTorch = { x: W * 0.66, y: H * 0.27, active: false };
    host && host.refreshUI && host.refreshUI();
  }

  function advanceForgeAction() {
    if (fgPhase === 'melt') {
      fgTemp = 1; fgPhase = 'pour'; fgAutoPour = true; fgPouring = true;
      ASMR.glazePour(0);
      host && host.toast && host.toast(`🔥 正在将滚烫${METALS[fgMetal].name}倾倒进「${MOLDS[fgMold].name}」模具！`, 1800);
      host && host.refreshUI && host.refreshUI();
    } else if (fgPhase === 'pour') {
      if (fgFill < 0.98) {
        fgAutoPour = true; fgPouring = true; ASMR.glazePour(0);
      } else {
        startForgeQuench();
      }
    } else if (fgPhase === 'quench') {
      fgCool = Math.min(1, fgCool + 0.45);
    } else {
      initForge();
      ASMR.glazePour(0);
    }
  }

  function startForgeQuench() {
    if (fgPhase === 'quench' || fgPhase === 'done') return;
    fgPhase = 'quench'; fgCool = 0.01; fgPouring = false; fgAutoPour = false;
    ASMR.forgeQuench(0);
    const mx = W * 0.60, my = H * 0.57;
    for (let i = 0; i < 40; i++) {
      fgSteam.push({
        x: mx + (Math.random() - 0.5) * 108, y: my + (Math.random() - 0.5) * 44,
        vx: (Math.random() - 0.5) * 75, vy: -58 - Math.random() * 98,
        r: 13 + Math.random() * 22, life: 1.0,
      });
    }
    host && host.shake && host.shake(2.6);
    host && host.refreshUI && host.refreshUI();
  }

  // =========================================================================
  // 6. 🕯️ 复古火漆印章工坊（多色八角蜡粒混色大理石 + 烛火黄铜勺倾倒 + 3D 雕塑浮雕 + 描金笔！）
  // =========================================================================
  const WAX_COLS = [
    { name: '勃艮第红', col: '#9F1239', mid: '#BE123C', hi: '#FDA4AF', rim: '#4C0519', pearl: '#FFE4E6' },
    { name: '樱花珠光', col: '#DB2777', mid: '#EC4899', hi: '#FBCFE8', rim: '#701A4B', pearl: '#FFF1F2' },
    { name: '星空蓝金', col: '#1E3A8A', mid: '#2563EB', hi: '#93C5FD', rim: '#0F172A', pearl: '#DBEAFE' },
    { name: '复古墨绿', col: '#065F46', mid: '#059669', hi: '#6EE7B7', rim: '#022C22', pearl: '#D1FAE5' },
  ];
  const STAMPS = [
    { id: 'rose',  name: '🌹 玫瑰' },
    { id: 'paw',   name: '🐾 猫爪' },
    { id: 'crown', name: '👑 王冠' },
    { id: 'moon',  name: '🌙 星月' },
  ];
  let wxCol = 0, wxStamp = 0, wxStep = 'melt'; // 'melt' | 'pouring' | 'poured' | 'stamped'
  let wxMelt = 0.14, wxHolding = false, wxPourProg = 0, wxStampAnim = 0, wxDoneCount = 0;
  let wxBeads = [], wxSwirlT = 0, wxTime = 0, wxHasFoil = true, wxFoilFlakes = [];
  let wxGild = 0, wxAutoGild = false, wxPenPtr = null, wxSparkles = [], wxLastSfx = 0;
  let wxLobeSeed = 137;
  let waxDeskCache = { key: '', canvas: null };

  function makeWaxBeads(primaryIdx, mixSecondary = false) {
    const offsets = [[-13, -8], [12, -9], [-1, 10], [-14, 7], [13, 6]];
    const initCols = mixSecondary
      ? [primaryIdx, primaryIdx, (primaryIdx + 2) % WAX_COLS.length]
      : [primaryIdx, primaryIdx, primaryIdx];
    return initCols.map((ci, i) => ({
      ci, ox: offsets[i][0], oy: offsets[i][1], rot: i * 0.85 + 0.25, pop: 1,
    }));
  }

  function makeFoilFlakes(seed) {
    const rng = mulberry32(seed);
    return Array.from({ length: 16 }, () => ({
      a: rng() * Math.PI * 2,
      d: 0.18 + Math.sqrt(rng()) * 0.72,
      w: 2.6 + rng() * 4.4,
      h: 1.8 + rng() * 3.0,
      rot: rng() * Math.PI,
    }));
  }

  const WAX_PAD_TOP = 96;
  const WAX_PAD_BOT = 190;
  function getWaxDeskTex() {
    const totH = H + WAX_PAD_TOP + WAX_PAD_BOT;
    const key = `${W}x${totH}`;
    if (waxDeskCache.key === key && waxDeskCache.canvas) return waxDeskCache.canvas;
    const c = makeOffscreen(W, totH), g = c.getContext('2d');
    const rng = mulberry32(7331);
    const cx = W * 0.5, cy = WAX_PAD_TOP + H * 0.485;

    // 1. 复古欧式胡桃木书桌桌面（上延刘海下延底栏，全面屏 0 留白断层，信封精准居中不拉伸！）
    const bg = g.createLinearGradient(0, 0, 0, totH);
    bg.addColorStop(0, '#E8D6BE'); bg.addColorStop(0.5, '#D7BE9D'); bg.addColorStop(1, '#B99872');
    g.fillStyle = bg; g.fillRect(0, 0, W, totH);
    g.strokeStyle = 'rgba(92, 58, 28, 0.08)'; g.lineWidth = 1.6;
    for (let y = 12; y < totH; y += 16) {
      g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(W * 0.35, y + (rng() - 0.5) * 6, W * 0.7, y + (rng() - 0.5) * 6, W, y);
      g.stroke();
    }
    // 书桌暖柔暗角
    const vig = g.createRadialGradient(cx, cy, W * 0.24, cx, cy, totH * 0.58);
    vig.addColorStop(0, 'rgba(255, 250, 238, 0.22)');
    vig.addColorStop(1, 'rgba(72, 42, 18, 0.28)');
    g.fillStyle = vig; g.fillRect(0, 0, W, totH);

    // 右上与左下点缀的干花枝叶（复古法式文房氛围！）
    const drawSprig = (sx, sy, ang, sc) => {
      g.save(); g.translate(sx, sy); g.rotate(ang); g.scale(sc, sc);
      g.strokeStyle = '#7C5D3B'; g.lineWidth = 2.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(22, -16, 62, -26); g.stroke();
      for (let i = 1; i <= 5; i++) {
        const px = i * 11, py = -i * 4.5;
        g.fillStyle = i % 2 === 0 ? '#A38B6D' : '#8C7A5B';
        g.beginPath(); g.ellipse(px - 4, py - 8, 8, 3.2, -0.7, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(px + 2, py + 7, 8, 3.2, 0.6, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    };
    drawSprig(W - 88, cy - 122, -0.18, 1.05);
    drawSprig(26, cy + 124, 2.75, 0.95);

    // 2. 写实手工棉纸信封（带毛边纤维噪点 + 香槟金丝带 + 立体折盖阴影 + 烫金细边！）
    const ew = Math.min(W - 38, 326), eh = 228;
    const ex = cx - ew * 0.5, ey = cy - eh * 0.5;
    // 落地双层柔影
    g.fillStyle = 'rgba(64, 38, 16, 0.22)';
    g.beginPath(); g.roundRect(ex + 5, ey + 11, ew, eh, 12); g.fill();
    g.fillStyle = 'rgba(64, 38, 16, 0.12)';
    g.beginPath(); g.roundRect(ex + 2, ey + 5, ew, eh, 12); g.fill();
    // 手工棉纸信封底面
    const envG = g.createLinearGradient(ex, ey, ex + ew, ey + eh);
    envG.addColorStop(0, '#FFFDF7'); envG.addColorStop(0.55, '#FBF3E4'); envG.addColorStop(1, '#EFE2C9');
    g.fillStyle = envG;
    g.beginPath(); g.roundRect(ex, ey, ew, eh, 10); g.fill();
    // 细腻棉纸肌理颗粒与短纤维
    g.save();
    g.beginPath(); g.roundRect(ex, ey, ew, eh, 10); g.clip();
    for (let i = 0; i < 650; i++) {
      g.fillStyle = rng() < 0.5 ? 'rgba(180, 148, 108, 0.10)' : 'rgba(255, 255, 255, 0.45)';
      g.fillRect(ex + rng() * ew, ey + rng() * eh, 1.4, 1.4);
    }
    // 信封底侧左右折翼压线阴影
    g.fillStyle = 'rgba(176, 142, 102, 0.13)';
    g.beginPath(); g.moveTo(ex, ey + eh); g.lineTo(cx, cy + 2); g.lineTo(ex + ew, ey + eh); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(186, 152, 114, 0.38)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(ex + 4, ey + eh - 4); g.lineTo(cx, cy + 2); g.lineTo(ex + ew - 4, ey + eh - 4); g.stroke();
    // 横跨信封的香槟金丝缎带
    const ribG = g.createLinearGradient(0, cy - 2, 0, cy + 20);
    ribG.addColorStop(0, '#FDE68A'); ribG.addColorStop(0.45, '#D4A148'); ribG.addColorStop(1, '#9A6D22');
    g.fillStyle = ribG; g.fillRect(ex, cy + 1, ew, 15);
    g.fillStyle = 'rgba(255, 251, 235, 0.42)'; g.fillRect(ex, cy + 3, ew, 3);
    // 顶部倒三角信封舌盖（带自然立体投影 + 内嵌烫金细线边框）
    g.fillStyle = 'rgba(92, 58, 28, 0.16)';
    g.beginPath(); g.moveTo(ex, ey); g.lineTo(cx, cy + 26); g.lineTo(ex + ew, ey); g.closePath(); g.fill();
    const flapG = g.createLinearGradient(ex, ey, ex, cy + 22);
    flapG.addColorStop(0, '#FFFDF9'); flapG.addColorStop(1, '#F3E6CE');
    g.fillStyle = flapG;
    g.beginPath(); g.moveTo(ex, ey); g.lineTo(cx, cy + 20); g.lineTo(ex + ew, ey); g.closePath(); g.fill();
    // 烫金内边框折线
    g.strokeStyle = 'rgba(212, 161, 72, 0.55)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(ex + 18, ey + 8); g.lineTo(cx, cy + 10); g.lineTo(ex + ew - 18, ey + 8); g.stroke();
    g.strokeStyle = 'rgba(168, 134, 96, 0.52)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(ex, ey); g.lineTo(cx, cy + 20); g.lineTo(ex + ew, ey); g.stroke();
    g.restore();
    // 信封外轮廓精修边
    g.strokeStyle = 'rgba(154, 120, 82, 0.62)'; g.lineWidth = 1.6;
    g.beginPath(); g.roundRect(ex, ey, ew, eh, 10); g.stroke();

    waxDeskCache = { key, canvas: c };
    return c;
  }

  function initWax(mixDefault = true) {
    wxStep = 'melt'; wxMelt = 0.14; wxHolding = false; wxPourProg = 0; wxStampAnim = 0;
    wxGild = 0; wxAutoGild = false; wxPenPtr = null; wxSparkles = [];
    wxLobeSeed = 100 + ((wxDoneCount * 73 + wxCol * 19 + wxStamp * 31) % 900);
    wxBeads = makeWaxBeads(wxCol, mixDefault);
    wxFoilFlakes = makeFoilFlakes(wxLobeSeed + 51);
    host && host.refreshUI && host.refreshUI();
  }

  function addWaxBead(colIdx) {
    wxCol = colIdx;
    if (wxStep !== 'melt') {
      initWax(false);
    }
    const offsets = [[-13, -8], [12, -9], [-1, 10], [-14, 7], [13, 6]];
    if (wxBeads.length >= 5) wxBeads.shift();
    const slot = offsets[wxBeads.length % offsets.length];
    wxBeads.push({ ci: colIdx, ox: slot[0] + (Math.random() - 0.5) * 4, oy: slot[1] + (Math.random() - 0.5) * 4, rot: Math.random() * 6.28, pop: 0.25 });
    wxMelt = Math.max(0.12, wxMelt - 0.14);
    try { ASMR.ceramicClink((Math.random() - 0.5) * 0.4); } catch (_) {}
    const uniq = new Set(wxBeads.map(b => b.ci)).size;
    if (uniq >= 2) {
      host && host.addScore && host.addScore(4, W * 0.5, H * 0.35, `✨ 投入${WAX_COLS[colIdx].name} · ${uniq}色大理石混蜡!`, WAX_COLS[colIdx].mid);
    }
    host && host.refreshUI && host.refreshUI();
  }

  function advanceWaxStep() {
    if (wxStep === 'melt') {
      wxMelt = 1; wxStep = 'pouring'; wxPourProg = 0.01;
      try { ASMR.glazePour(0); } catch (_) {}
      const uniq = new Set(wxBeads.map(b => b.ci)).size;
      const tip = uniq >= 2 ? '✨ 倾倒双色大理石珠光蜡液~' : '✨ 倾倒浓郁珠光火漆蜡液~';
      host && host.addScore && host.addScore(10, W * 0.5, H * 0.38, tip, WAX_COLS[wxCol].mid);
    } else if (wxStep === 'pouring') {
      wxPourProg = 1; wxStep = 'poured';
    } else if (wxStep === 'poured') {
      wxStep = 'stamped'; wxStampAnim = 0.01; wxGild = 0; wxAutoGild = false; wxDoneCount++;
      try { ASMR.waxSealStamp(0); } catch (_) {}
      host && host.shake && host.shake(2.8);
      host && host.burst && host.burst(W * 0.5, H * 0.485, '#FDE047', 22);
      host && host.addScore && host.addScore(22, W * 0.5, H * 0.36, `💮 压出「${STAMPS[wxStamp].name}」立体浮雕章! 滑动描金~`, WAX_COLS[wxCol].mid);
    } else if (wxStep === 'stamped' && wxGild < 0.95) {
      wxAutoGild = true;
      try { ASMR.chime(0); } catch (_) {}
    } else {
      initWax(true);
    }
    host && host.refreshUI && host.refreshUI();
  }

  // =========================================================================
  // 7. 🔪 丝滑切橡皮 — 完整 4 面 3D 立体橡皮（含右侧纸套立面+内嵌胶芯）+ 真实橡胶阻尼渐进慢切！
  // =========================================================================
  const ERASERS = [
    { name: '彩虹夹心', layers: ['#FDA4AF', '#FDE68A', '#86EFAC', '#93C5FD', '#DDD6FE'], wrap: '#3B82F6', wrapTop: '#60A5FA', wrapDark: '#1E40AF' },
    { name: '奶白经典', layers: ['#FFFFFF', '#F8FAFC', '#EEF2F6', '#E2E8F0'], wrap: '#2563EB', wrapTop: '#60A5FA', wrapDark: '#1E3A8A' },
    { name: '抹茶红豆', layers: ['#DCFCE7', '#86EFAC', '#991B1B', '#86EFAC', '#DCFCE7'], wrap: '#15803D', wrapTop: '#4ADE80', wrapDark: '#14532D' },
    { name: '草莓慕斯', layers: ['#FFE4E6', '#FB7185', '#FFFBEB', '#FB7185', '#FFE4E6'], wrap: '#E11D48', wrapTop: '#FB7185', wrapDark: '#881337' },
  ];
  const ER_TOTAL_SLICES = 18;
  let erIdx = 0, erRemain = ER_TOTAL_SLICES, erSlices = [], erCrumbs = [];
  // 真实橡胶阻尼慢切状态：erCutTarget 随手指缓慢累积，erCutProg 以粘弹性阻尼追赶，0→1 渐进切穿并卷起！
  let erCutProg = 0, erCutTarget = 0, erAutoCutting = false, erSfxStage = 0;
  let erDown = false, erLastPtr = { x: 0, y: 0 }, erDragTotal = 0;

  function initEraser(idx = erIdx) {
    erIdx = (idx + ERASERS.length) % ERASERS.length;
    erRemain = ER_TOTAL_SLICES; erSlices = []; erCrumbs = [];
    erCutProg = 0; erCutTarget = 0; erAutoCutting = false; erSfxStage = 0;
    erDown = false; erDragTotal = 0;
    host && host.refreshUI && host.refreshUI();
  }

  function getEraserGeo() {
    const cx = W * 0.5, cy = H * 0.47;
    const totalW = 202, eh = 96, depthX = 24, depthY = 20;
    const sliceW = totalW / ER_TOTAL_SLICES;
    const remW = Math.max(14, totalW * (erRemain / ER_TOTAL_SLICES));
    const rightX = cx + totalW * 0.5 - 12; // 右移留出右侧 3D 立面空间！
    const startX = rightX - remW;
    return { cx, cy, totalW, eh, depthX, depthY, sliceW, remW, startX, rightX };
  }

  function startSlowAutoCut() {
    if (erRemain <= 0) { initEraser(erIdx); ASMR.glazePour(0); return; }
    erAutoCutting = true;
    erCutTarget = 1.02;
  }

  function detachCurrentSlice() {
    const g = getEraserGeo();
    const er = ERASERS[erIdx];
    const sliceX = g.startX + g.sliceW * 0.5;
    erRemain = Math.max(0, erRemain - 1);
    erCutProg = 0; erCutTarget = 0; erAutoCutting = false; erSfxStage = 0;
    erSlices.push({
      x: sliceX - 4, y: g.cy + 4,
      vx: -38 - Math.random() * 44,
      vy: -36 - Math.random() * 34,
      rot: -0.42 - Math.random() * 0.25,
      vr: -1.9 - Math.random() * 2.1,
      layers: er.layers,
      w: Math.max(10, g.sliceW + 1),
      h: g.eh * 0.78,
      floorY: g.cy + 98 + Math.random() * 28,
    });
    for (let i = 0; i < 12; i++) {
      erCrumbs.push({
        x: sliceX + (Math.random() - 0.5) * 14, y: g.cy + (Math.random() - 0.5) * 58,
        vx: -18 + (Math.random() - 0.5) * 64, vy: -24 - Math.random() * 40,
        r: 1.8 + Math.random() * 2.6, col: er.layers[i % er.layers.length],
        floorY: g.cy + 110 + Math.random() * 26,
      });
    }
    ASMR.eraserSlice(1.0, (sliceX / W) * 2 - 1);
    host && host.shake && host.shake(1.2);
    host && host.addScore && host.addScore(8, sliceX, g.cy - 54, erRemain === 0 ? '✨ 整块橡皮丝滑切完啦!' : '沙——阻尼切出 Q 弹卷片!', er.wrap);
    host && host.refreshUI && host.refreshUI();
  }

  // =========================================================================
  // 统一生命周期与触控事件（按需初始化各子玩法，秒开且 100% 隔离！）
  // =========================================================================
  const extraInited = new Set();
  function ensureExtraMode(id) {
    if (extraInited.has(id)) return;
    extraInited.add(id);
    if (id === 'popcorn') initPopcorn();
    else if (id === 'bubble_blow') initBubbles();
    else if (id === 'hourglass') initHourglass();
    else if (id === 'snow_draw') initSnow();
    else if (id === 'forge') initForge();
    else if (id === 'wax_seal') initWax();
    else if (id === 'eraser') initEraser(erIdx);
  }
  function init(h) { host = h; }
  function setMode(sub) {
    const idx = MODES.findIndex(m => m.id === sub);
    if (idx >= 0) modeIdx = idx;
    const id = M().id;
    extraInited.add(id);
    if (id === 'popcorn') initPopcorn();
    else if (id === 'bubble_blow') initBubbles();
    else if (id === 'hourglass') initHourglass();
    else if (id === 'snow_draw') initSnow();
    else if (id === 'forge') initForge();
    else if (id === 'wax_seal') initWax();
    else if (id === 'eraser') initEraser(erIdx);
    host && host.setHint && host.setHint(M().hint);
    host && host.refreshUI && host.refreshUI();
  }
  function resize(w, h) {
    if (w !== W || h !== H) {
      W = w; H = h;
      snowTexCache.key = '';
      forgeTexCache.key = '';
      bbBgCache.key = '';
      waxDeskCache.key = '';
    }
  }

  function onDown(x, y) {
    const id = M().id;
    ensureExtraMode(id);
    if (id === 'popcorn') {
      pcHeating = true;
      const raw = pcKernels.find(k => !k.popped && Math.hypot(k.x - x, k.y - y) < 48) || pcKernels.find(k => !k.popped);
      if (raw) popOneKernel(raw);
    } else if (id === 'bubble_blow') {
      for (let i = bbBubbles.length - 1; i >= 0; i--) {
        const b = bbBubbles[i];
        if (Math.hypot(x - b.x, y - b.y) <= b.r + 12) {
          popBubbleAt(i);
          bbPopSwipe = true;
          return;
        }
      }
      bbPopSwipe = false;
      bbDown = true;
      bbGrowing = makeBubbleObj(x, y - 12, 0, 0, 12, (WANDS[bbWand].hueBase + Math.random() * 90) % 360);
      ASMR.bubbleBlow(0.32, (x / W) * 2 - 1);
    } else if (id === 'hourglass') {
      hgDown = true; hgDownX = x; hgDownY = y; hgMoved = 0;
      if (SANDS[hgSand].id === 'ferro') {
        hgMag.active = true; hgMag.x = x; hgMag.y = y;
        if (!hgMag.snapped) {
          hgMag.snapped = true;
          try { ASMR.magnetSnap((x / W) * 2 - 1); } catch (e) {}
        }
      }
    } else if (id === 'snow_draw') {
      snPtr = { x, y };
      snRestPos = { x, y };
      if (snTool === 'paw' || snTool === 'heart') {
        snStrokes.push({ stamp: snTool, x, y, r: 23 });
        for (let k = 0; k < 10; k++) {
          snCrumbs.push({ x: x + (Math.random() - 0.5) * 28, y: y + (Math.random() - 0.5) * 24, vx: (Math.random() - 0.5) * 58, vy: -20 - Math.random() * 35, r: 2 + Math.random() * 3, life: 0.8 });
        }
        ASMR.snowCarve(0.9, (x / W) * 2 - 1);
        host && host.addScore && host.addScore(5, x, y - 16, snTool === 'paw' ? '🐾 踩出深雪爪印!' : '❄️ 印出深雪爱心!', '#0284C7');
      } else {
        snCur = { pts: [{ x, y }], clumps: [], width: snTool === 'glove' ? 22 : 12 };
        snStrokes.push(snCur); ASMR.snowCarve(0.7, (x / W) * 2 - 1);
      }
    } else if (id === 'forge') {
      if (fgPhase === 'melt') {
        fgTorch.active = true; fgTorch.x = x; fgTorch.y = y; ASMR.torchRoar((x / W) * 2 - 1);
      } else if (fgPhase === 'pour') {
        if (fgFill < 0.99) { fgPouring = true; fgAutoPour = false; ASMR.glazePour(0); }
        else startForgeQuench();
      } else if (fgPhase === 'done') {
        // 轻点/擦拭成品抛光出星光与清脆金属回响！
        ASMR.ceramicClink((x / W) * 2 - 1);
        for (let k = 0; k < 6; k++) {
          fgGlints.push({ x: x + (Math.random() - 0.5) * 70, y: y + (Math.random() - 0.5) * 60, r: 5 + Math.random() * 8, life: 1.0 });
        }
        host && host.addScore && host.addScore(5, x, y - 24, '✨ 镜面抛光增亮!', METALS[fgMetal].hi);
      }
    } else if (id === 'wax_seal') {
      if (wxStep === 'melt') {
        wxHolding = true; wxPenPtr = { x, y };
        try { ASMR.fireCrackle('pine', 0.65, 0); } catch (_) {}
      } else if (wxStep === 'stamped' && wxStampAnim >= 0.92 && wxGild < 0.99) {
        wxHolding = true; wxPenPtr = { x, y };
        wxGild = Math.min(1, wxGild + 0.16);
        try { ASMR.ceramicClink((x / W) * 2 - 1); } catch (_) {}
        for (let k = 0; k < 5; k++) {
          wxSparkles.push({ x: x + (Math.random() - 0.5) * 28, y: y + (Math.random() - 0.5) * 28, r: 3 + Math.random() * 4.5, life: 1.0 });
        }
        if (wxGild >= 0.99) {
          try { ASMR.giftFanfare(0); } catch (_) {}
          host && host.burst && host.burst(W * 0.5, H * 0.485, '#FEF08A', 26);
          host && host.addScore && host.addScore(18, W * 0.5, H * 0.36, `✨ 24K 鎏金「${STAMPS[wxStamp].name}」大功告成!`, '#D97706');
          host && host.refreshUI && host.refreshUI();
        }
      } else {
        advanceWaxStep();
      }
    } else if (id === 'eraser') {
      if (erRemain <= 0) { initEraser(erIdx); ASMR.glazePour(0); return; }
      erDown = true; erAutoCutting = false; erDragTotal = 0;
      erLastPtr = { x, y };
      // 刚落刀轻微切入表层（模拟刀刃压上橡皮瞬间的回弹咬合感！）
      erCutTarget = Math.max(erCutTarget, 0.08);
    }
  }

  function onMove(x, y) {
    const id = M().id;
    if (id === 'bubble_blow') {
      if (bbPopSwipe) {
        for (let i = bbBubbles.length - 1; i >= 0; i--) {
          const b = bbBubbles[i];
          if (Math.hypot(x - b.x, y - b.y) <= b.r + 10) popBubbleAt(i);
        }
      } else if (bbDown && bbGrowing) {
        bbGrowing.x = x; bbGrowing.y = y - Math.min(34, bbGrowing.r * 0.55);
      }
    }
    else if (id === 'hourglass' && hgDown) {
      hgMoved += Math.hypot(x - hgDownX, y - hgDownY);
      if (SANDS[hgSand].id === 'ferro') {
        hgMag.active = true; hgMag.x = x; hgMag.y = y;
      } else {
        // 左右拖动平稳倾斜沙漏 ±24°（让流沙与沙堆随重力自然偏移！）
        const dx = Math.max(-130, Math.min(130, x - W * 0.5));
        hgTargetTilt = (dx / 130) * 0.42;
      }
    }
    else if (id === 'snow_draw' && snCur) {
      snPtr = { x, y };
      snRestPos = { x, y };
      const last = snCur.pts[snCur.pts.length - 1], d = Math.hypot(x - last.x, y - last.y);
      if (d > 4.5) {
        snCur.pts.push({ x, y });
        // 在划痕两侧留下真实被推开的散落小雪块！
        if (Math.random() < 0.65 && snCur.clumps.length < 90) {
          const nx = -(y - last.y) / d, ny = (x - last.x) / d;
          const side = Math.random() < 0.5 ? 1 : -1;
          const off = snCur.width * 0.65 + 4 + Math.random() * 7;
          snCur.clumps.push({ x: x + nx * off * side, y: y + ny * off * side, r: 2.2 + Math.random() * 3.8 });
        }
        const now = performance.now();
        if (now - snLastSfx > 75) { snLastSfx = now; ASMR.snowCarve(Math.min(1, d / 24), (x / W) * 2 - 1); }
        if (Math.random() < 0.55) snCrumbs.push({ x: x + (Math.random() - 0.5) * 16, y: y + (Math.random() - 0.5) * 16, vx: (Math.random() - 0.5) * 44, vy: -16 - Math.random() * 28, r: 2 + Math.random() * 2.8, life: 0.75 });
      }
    } else if (id === 'forge' && fgTorch.active) { fgTorch.x = x; fgTorch.y = y; }
    else if (id === 'wax_seal' && wxHolding) {
      wxPenPtr = { x, y };
      if (wxStep === 'melt') {
        // 拖动搅拌针加速大理石纹旋转与融化！
        wxSwirlT += 0.14;
        wxMelt = Math.min(1, wxMelt + 0.012);
      } else if (wxStep === 'stamped' && wxStampAnim >= 0.92 && wxGild < 1) {
        wxGild = Math.min(1, wxGild + 0.042);
        const now = performance.now();
        if (now - wxLastSfx > 140) { wxLastSfx = now; try { ASMR.ceramicClink((x / W) * 2 - 1); } catch (_) {} }
        if (Math.random() < 0.65) {
          wxSparkles.push({ x: x + (Math.random() - 0.5) * 20, y: y + (Math.random() - 0.5) * 20, r: 2.5 + Math.random() * 4, life: 0.9 });
        }
        if (wxGild >= 0.99) {
          wxGild = 1; wxHolding = false;
          try { ASMR.giftFanfare(0); } catch (_) {}
          host && host.burst && host.burst(W * 0.5, H * 0.485, '#FEF08A', 26);
          host && host.addScore && host.addScore(18, W * 0.5, H * 0.36, `✨ 24K 鎏金「${STAMPS[wxStamp].name}」大功告成!`, '#D97706');
          host && host.refreshUI && host.refreshUI();
        }
      }
    }
    else if (id === 'eraser' && erDown) {
      const dx = x - erLastPtr.x, dy = y - erLastPtr.y;
      const step = Math.hypot(dx, dy);
      erLastPtr = { x, y };
      if (step > 0.5) {
        erDragTotal += step;
        // 真实橡胶阻尼手感：竖切/横切/斜切都按约 125px 完整切穿 1 片（切入中段略有粘弹阻力）
        const resistance = 0.72 + 0.35 * Math.sin(erCutProg * Math.PI);
        erCutTarget = Math.min(1.02, erCutTarget + (step / (118 * resistance)));
      }
    }
  }

  function onUp() {
    const id = M().id;
    if (id === 'popcorn') pcHeating = false;
    else if (id === 'bubble_blow') {
      bbDown = false; bbPopSwipe = false;
      if (bbGrowing) {
        const w = WANDS[bbWand];
        for (let i = 0; i < (w.multi || 1); i++) {
          bbBubbles.push(makeBubbleObj(
            bbGrowing.x + (w.multi === 2 ? (i === 0 ? -18 : 18) : 0),
            bbGrowing.y - i * 12,
            (Math.random() - 0.5) * 24, -22 - Math.random() * 24,
            Math.max(16, bbGrowing.r - i * 6), (bbGrowing.hue + i * 52) % 360
          ));
        }
        if (bbBubbles.length > 32) bbBubbles.splice(0, bbBubbles.length - 32);
        ASMR.bubbleBlow(bbGrowing.r / 70, (bbGrowing.x / W) * 2 - 1);
        bbGrowing = null;
      }
    } else if (id === 'hourglass') {
      if (hgDown && hgMoved < 16) {
        tapHourglassGlass(hgDownX, hgDownY);
      }
      hgDown = false;
      hgTargetTilt = 0;
      hgMag.active = false; hgMag.snapped = false;
    } else if (id === 'snow_draw') { snCur = null; snPtr = null; }
    else if (id === 'forge') {
      fgTorch.active = false;
      if (!fgAutoPour) fgPouring = false;
    }
    else if (id === 'wax_seal') { wxHolding = false; wxPenPtr = null; }
    else if (id === 'eraser') {
      if (erDown) {
        if (erDragTotal < 12) {
          // 轻点时启动丝滑慢切阻尼动画（0.75 秒稳步切穿，绝不瞬间弹断！）
          startSlowAutoCut();
        } else if (erCutProg > 0.68) {
          // 已切过三分之二，松手顺势慢切收尾
          erAutoCutting = true; erCutTarget = 1.02;
        }
      }
      erDown = false;
    }
  }

  function update(dt) {
    const id = M().id;
    ensureExtraMode(id);
    if (id === 'popcorn') {
      pcFlameT += dt;
      pcHeat = pcHeating ? Math.min(1, pcHeat + dt * 0.48) : Math.max(0.16, pcHeat - dt * 0.10);
      const cx = W * 0.5, cy = H * 0.49;
      // 大火连爆队列（稳定连绵砰砰爆 24 颗！）
      if (pcBurstQueue > 0) {
        pcBurstCd -= dt;
        if (pcBurstCd <= 0) {
          pcBurstCd = 0.048;
          pcBurstQueue--;
          const unpopped = pcKernels.filter(k => !k.popped);
          if (unpopped.length) popOneKernel(unpopped[(Math.random() * unpopped.length) | 0]);
          else pcBurstQueue = 0;
        }
      }
      // 滚烫黄油气泡
      if (pcHeat > 0.35 && Math.random() < dt * 10 * pcHeat && pcBubbles.length < 18) {
        const a = Math.random() * Math.PI * 2, d = Math.random() * 98;
        pcBubbles.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.72, r: 2 + Math.random() * 4, life: 0.6 });
      }
      for (let i = pcBubbles.length - 1; i >= 0; i--) {
        pcBubbles[i].r += dt * 7; pcBubbles[i].life -= dt * 1.4;
        if (pcBubbles[i].life <= 0) pcBubbles.splice(i, 1);
      }
      for (const k of pcKernels) {
        if (!k.popped && k.z > 0) {
          k.z += k.vz * dt; k.vz -= 540 * dt;
          if (k.z <= 0) { k.z = 0; k.vz = 0; }
        }
        if (!k.popped && k.z === 0 && pcHeat >= k.thresh && Math.random() < dt * (4.2 + pcHeat * 9.5)) {
          popOneKernel(k);
        }
        if (k.popped) {
          k.scale = Math.min(1, k.scale + dt * 5.2);
          k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; k.vz -= 640 * dt;
          if (k.z < k.pileZ) {
            k.z = k.pileZ;
            if (Math.abs(k.vz) > 40) k.vz = Math.abs(k.vz) * 0.32; else k.vz = 0;
            k.vx *= 0.62; k.vy *= 0.62;
          }
          const dx = k.x - cx, dy = (k.y - cy) / 0.76, dist = Math.hypot(dx, dy);
          if (dist > 120) { const s = 120 / dist; k.x = cx + dx * s; k.y = cy + dy * 0.76 * s; k.vx *= -0.45; k.vy *= -0.45; }
        }
      }
      for (let i = pcSteam.length - 1; i >= 0; i--) {
        pcSteam[i].y += pcSteam[i].vy * dt; pcSteam[i].r += dt * 14; pcSteam[i].life -= dt * 1.05;
        if (pcSteam[i].life <= 0) pcSteam.splice(i, 1);
      }
    } else if (id === 'bubble_blow') {
      bbTime += dt;
      const targetWX = bbGrowing ? bbGrowing.x : (W * 0.5 + Math.sin(bbTime * 1.4) * 10);
      const targetWY = bbGrowing ? Math.min(H - 160, bbGrowing.y + bbGrowing.r + (WANDS[bbWand].hoopR || 23) * 0.42) : (H - 186 + Math.cos(bbTime * 1.8) * 4);
      bbWandX += (targetWX - bbWandX) * Math.min(1, dt * 11);
      bbWandY += (targetWY - bbWandY) * Math.min(1, dt * 11);
      if (bbDown && bbGrowing) {
        bbGrowing.r = Math.min(WANDS[bbWand].giant ? 88 : 60, bbGrowing.r + dt * 44);
        bbGrowing.wob += dt * 4.4;
      }
      for (const b of bbBubbles) {
        b.wob += dt * (b.wobSpd || 3.0);
        b.x += (b.vx + Math.sin(b.wob * 0.75) * 14) * dt;
        b.y += b.vy * dt;
        b.vx *= (1 - dt * 0.35);
        b.vy += (-16 - b.vy) * Math.min(1, dt * 0.85);
        if (b.x < b.r + 10) { b.x = b.r + 10; b.vx = Math.abs(b.vx) + 6; }
        if (b.x > W - b.r - 10) { b.x = W - b.r - 10; b.vx = -Math.abs(b.vx) - 6; }
        if (b.y < 82 - b.r) { b.y = H - 150 + b.r; b.x = 46 + Math.random() * (W - 92); }
      }
      for (const m of bbMotes) {
        m.ph += dt * 1.8; m.y += m.vy * dt; m.x += Math.sin(m.ph) * 6 * dt;
        if (m.y < 85) { m.y = H - 135; m.x = Math.random() * W; }
      }
      for (let i = bbRings.length - 1; i >= 0; i--) {
        bbRings[i].r += dt * 74; bbRings[i].life -= dt * 3.1;
        if (bbRings[i].life <= 0) bbRings.splice(i, 1);
      }
      for (let i = bbDroplets.length - 1; i >= 0; i--) {
        const d = bbDroplets[i];
        d.x += d.vx * dt; d.y += d.vy * dt;
        d.vx *= (1 - dt * 2.8); d.vy += 185 * dt;
        d.life -= dt * 1.65;
        if (d.life <= 0) bbDroplets.splice(i, 1);
      }
    } else if (id === 'hourglass') {
      const s = SANDS[hgSand];
      const cx = W * 0.5, cy = H * 0.45, bh = 138;
      hgWaveT += dt;
      // 倾斜阻尼插值 + 轻敲玻璃的微幅回弹震颤
      hgTilt += (hgTargetTilt - hgTilt) * Math.min(1, dt * 7.5);
      hgShakeV += (-hgShakeAng * 120 - hgShakeV * 11) * dt;
      hgShakeAng += hgShakeV * dt;
      for (let i = hgTapWaves.length - 1; i >= 0; i--) {
        hgTapWaves[i].r += dt * 105; hgTapWaves[i].life -= dt * 2.4;
        if (hgTapWaves[i].life <= 0) hgTapWaves.splice(i, 1);
      }
      if (hgFlipAnim > 0) {
        hgFlipAnim += dt * 2.15;
        if (hgFlipAnim >= 1) {
          hgFlipAnim = 0;
          hgTop = Math.max(0.25, 1 - hgTop);
          if (hgTop < 0.38) hgTop = 1.0;
        }
      } else if (hgTop > 0) {
        // 倾斜角越大，颈口有效流速略微减缓（符合真实重力沙漏物理）
        const tiltEff = Math.cos(hgTilt * 1.15);
        hgTop = Math.max(0, hgTop - dt * s.rate * tiltEff);
        const botFrac = 1 - hgTop;
        const floorLocalY = bh - 12 - botFrac * (bh - 30) * 0.86;
        const magRelX = hgMag.active ? (hgMag.x - cx) : 0;
        const magRelY = hgMag.active ? (hgMag.y - cy) : 0;
        const magDist = hgMag.active ? Math.hypot(magRelX, magRelY) : 999;
        const magPull = (s.id === 'ferro' && hgMag.active && magDist < 220)
          ? Math.max(-1, Math.min(1, magRelX / 95)) * (1 - magDist / 230) : 0;

        if (s.id === 'oil') {
          // 深海油滴：超慢速粘稠拉长液颈 → 啵地滴落缓沉 + 珍珠气泡袅袅上升！
          hgDropPinch += dt * 0.72 * tiltEff;
          if (hgDropPinch >= 1) {
            hgDropPinch = 0;
            hgGrains.push({
              x: (Math.random() - 0.5) * 3, y: 10,
              vx: Math.sin(-hgTilt) * 18 + (Math.random() - 0.5) * 6,
              vy: 26 + Math.random() * 10,
              r: 5.4 + Math.random() * 2.2,
              wob: Math.random() * 6.28,
            });
            try { ASMR.sandTrickle(Math.sin(-hgTilt) * 0.4, 'oil'); } catch (e) {}
            if (Math.random() < 0.72 && hgOilBubbles.length < 24) {
              hgOilBubbles.push({
                x: (Math.random() - 0.5) * 62,
                y: floorLocalY + 6,
                vy: -11 - Math.random() * 14,
                r: 2.2 + Math.random() * 3.4,
                ph: Math.random() * 6.28,
              });
            }
          }
        } else if (s.id === 'crystal') {
          // 碎晶彩珠：舒缓晶石颗颗滚落弹跳 + 3 枚星月幸运符按进度掉落！
          if (Math.random() < 0.34 && hgGrains.length < 36) {
            hgGrains.push({
              x: (Math.random() - 0.5) * 5, y: 2,
              vx: Math.sin(-hgTilt) * 36 + (Math.random() - 0.5) * 18,
              vy: 56 + Math.random() * 42,
              r: 3.1 + Math.random() * 2.2,
              ci: (Math.random() * 6) | 0,
              rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 5,
              bounced: false,
            });
          }
          // 检测 3 枚隐藏幸运符触发掉落
          for (const ch of hgCharms) {
            if (ch.state === 'top' && hgTop <= ch.thresh) {
              ch.state = 'falling'; ch.x = (Math.random() - 0.5) * 4; ch.y = 4;
              ch.vx = (ch.idx - 1) * 14 + (Math.random() - 0.5) * 10; ch.vy = 54;
            }
          }
          const now = performance.now();
          if (now - hgLastSfx > s.sfxMs) { hgLastSfx = now; try { ASMR.sandTrickle(Math.sin(-hgTilt) * 0.5, 'crystal'); } catch (e) {} }
        } else if (s.id === 'ferro') {
          // 黑曜磁沙：平稳顺滑金属铁屑流，留足时间拖拽外部磁铁吸弯起舞！
          if (Math.random() < 0.68 && hgGrains.length < 52) {
            hgGrains.push({
              x: (Math.random() - 0.5) * 4.5, y: 2,
              vx: magPull * 65 + (Math.random() - 0.5) * 10,
              vy: 102 + Math.random() * 58,
              r: 1.5 + Math.random() * 1.4,
            });
          }
          const now = performance.now();
          if (now - hgLastSfx > s.sfxMs) { hgLastSfx = now; try { ASMR.sandTrickle(magPull * 0.65, 'ferro'); } catch (e) {} }
        } else {
          // 鎏金细沙：柔和舒缓闪烁星金微粒流
          if (Math.random() < 0.62 && hgGrains.length < 44) {
            hgGrains.push({
              x: (Math.random() - 0.5) * 4, y: 2,
              vx: Math.sin(-hgTilt) * 30 + (Math.random() - 0.5) * 8,
              vy: 76 + Math.random() * 46,
              r: 1.3 + Math.random() * 1.5,
            });
          }
          const now = performance.now();
          if (now - hgLastSfx > s.sfxMs) { hgLastSfx = now; try { ASMR.sandTrickle(Math.sin(-hgTilt) * 0.5, 'fine'); } catch (e) {} }
        }

        // 更新下落颗粒（本地沙漏坐标系）
        for (let i = hgGrains.length - 1; i >= 0; i--) {
          const g = hgGrains[i];
          if (s.id === 'oil') {
            g.wob += dt * 3.8;
            g.x += (g.vx + Math.sin(g.wob) * 9) * dt;
            g.y += g.vy * dt;
          } else {
            if (s.id === 'ferro' && Math.abs(magPull) > 0.05) {
              g.vx += magPull * 300 * dt;
            } else {
              g.vx += Math.sin(-hgTilt) * 120 * dt;
            }
            g.x += g.vx * dt;
            g.y += g.vy * dt;
            g.vy += (s.id === 'crystal' ? 115 : 72) * dt;
            if (g.rot !== undefined) g.rot += (g.vr || 0) * dt;
          }
          // 防止飞出吹制玻璃壁外
          const maxR = Math.max(8, Math.min(72, 10 + (g.y / bh) * 66));
          if (g.x < -maxR) { g.x = -maxR; g.vx = Math.abs(g.vx) * 0.45; }
          if (g.x > maxR) { g.x = maxR; g.vx = -Math.abs(g.vx) * 0.45; }
          if (g.y >= floorLocalY) {
            if (s.id === 'crystal' && !g.bounced) {
              g.bounced = true;
              g.y = floorLocalY - 1;
              g.vy = -34 - Math.random() * 34;
              g.vx = (g.x >= 0 ? 1 : -1) * (28 + Math.random() * 38);
            } else {
              hgGrains.splice(i, 1);
            }
          }
        }
        // 更新幸运符下落与落座
        if (s.id === 'crystal') {
          for (const ch of hgCharms) {
            if (ch.state === 'falling') {
              ch.x += ch.vx * dt; ch.y += ch.vy * dt; ch.vy += 170 * dt; ch.rot += dt * 3.2;
              if (ch.y >= floorLocalY - 4) {
                ch.y = floorLocalY - 2; ch.state = 'bottom'; hgFoundCharms++;
                try { ASMR.chime((ch.x / 80) * 0.5); } catch (e) {}
                host && host.burst && host.burst(cx + ch.x, cy + ch.y, ch.col, 14);
                host && host.addScore && host.addScore(10, cx + ch.x, cy + ch.y - 24, `✨ 掉落幸运符「${ch.name}」(${hgFoundCharms}/3)!`, ch.col);
              }
            }
          }
        }
      }
      // 持续更新油滴模式中反向上浮的珍珠气泡
      for (let i = hgOilBubbles.length - 1; i >= 0; i--) {
        const b = hgOilBubbles[i];
        b.ph += dt * 4.2;
        b.y += b.vy * dt;
        b.x += Math.sin(b.ph) * 14 * dt;
        if (b.y < 14) hgOilBubbles.splice(i, 1);
      }
    } else if (id === 'snow_draw') {
      for (const f of snFlakes) {
        f.ph += dt * 1.65;
        f.rot += (f.vr || 0.5) * dt;
        f.y += f.vy * dt;
        f.x += Math.sin(f.ph) * (f.kind >= 0 ? 18 : 11) * dt;
        if (f.y > H - 125) { f.y = 52; f.x = Math.random() * W; }
      }
      for (let i = snCrumbs.length - 1; i >= 0; i--) { const c = snCrumbs[i]; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 120 * dt; c.life -= dt * 1.4; if (c.life <= 0) snCrumbs.splice(i, 1); }
    } else if (id === 'forge') {
      const crX = W * 0.31, crY = H * 0.36;
      const mdX = W * 0.60, mdY = H * 0.58;
      if (fgPhase === 'melt') {
        if (fgTorch.active && Math.hypot(fgTorch.x - crX, fgTorch.y - crY) < 165) {
          fgTemp = Math.min(1, fgTemp + dt * 0.38);
          const now = performance.now(); if (now - fgLastSfx > 130) { fgLastSfx = now; ASMR.torchRoar((fgTorch.x / W) * 2 - 1); }
          if (Math.random() < 0.85) fgSparks.push({ x: crX + (Math.random() - 0.5) * 60, y: crY + (Math.random() - 0.5) * 28, vx: (Math.random() - 0.5) * 145, vy: -95 - Math.random() * 125, life: 0.72, col: fgMetal === 2 ? '#67E8F9' : '#FDE047' });
          if (fgTemp >= 1) {
            fgPhase = 'pour'; fgTorch.active = false;
            ASMR.chime(0);
            host && host.toast && host.toast(`🔥 ${METALS[fgMetal].name}已彻底熔融！按住屏幕或点「倒入模具」浇铸！`, 2200);
            host && host.refreshUI && host.refreshUI();
          }
        }
      } else if (fgPhase === 'pour') {
        const activePour = (fgPouring || fgAutoPour) && fgFill < 1;
        fgTilt += ((activePour ? 1 : 0) - fgTilt) * Math.min(1, dt * 7.5);
        if (activePour && fgTilt > 0.45) {
          fgFill = Math.min(1, fgFill + dt * 0.58);
          const now = performance.now();
          if (now - fgLastSfx > 160) { fgLastSfx = now; ASMR.glazePour(0.15); }
          if (Math.random() < 0.9) {
            fgSparks.push({
              x: mdX + (Math.random() - 0.5) * 42, y: mdY + (Math.random() - 0.5) * 22,
              vx: (Math.random() - 0.5) * 125, vy: -75 - Math.random() * 110,
              life: 0.65, col: fgMetal === 2 ? '#67E8F9' : '#FEF08A',
            });
          }
          if (fgFill >= 1) {
            fgPouring = false; fgAutoPour = false;
            ASMR.chime(0.2);
            host && host.toast && host.toast(`✨ 模具已注满！点击屏幕或「淬火开模」降温成型！`, 2000);
            host && host.refreshUI && host.refreshUI();
          }
        }
      } else if (fgPhase === 'quench') {
        fgTilt += (0 - fgTilt) * Math.min(1, dt * 8);
        fgCool += dt * 0.92;
        if (Math.random() < 0.75) {
          fgSteam.push({
            x: mdX + (Math.random() - 0.5) * 86, y: mdY + (Math.random() - 0.5) * 32,
            vx: (Math.random() - 0.5) * 55, vy: -62 - Math.random() * 82,
            r: 12 + Math.random() * 18, life: 0.95,
          });
        }
        if (fgCool >= 1) {
          fgCool = 1; fgPhase = 'done'; fgForged++;
          ASMR.giftFanfare(0);
          host && host.burst && host.burst(W * 0.5, H * 0.48, METALS[fgMetal].molten, 32);
          host && host.addScore && host.addScore(35, W * 0.5, H * 0.36, `✨ 铸成「${METALS[fgMetal].name}·${MOLDS[fgMold].name}」!`, METALS[fgMetal].hi);
          host && host.refreshUI && host.refreshUI();
        }
      }
      for (let i = fgSparks.length - 1; i >= 0; i--) { const s = fgSparks[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 240 * dt; s.life -= dt * 1.5; if (s.life <= 0) fgSparks.splice(i, 1); }
      for (let i = fgSteam.length - 1; i >= 0; i--) { const s = fgSteam[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 18; s.life -= dt * 1.05; if (s.life <= 0) fgSteam.splice(i, 1); }
      for (let i = fgGlints.length - 1; i >= 0; i--) { fgGlints[i].life -= dt * 2.1; if (fgGlints[i].life <= 0) fgGlints.splice(i, 1); }
    } else if (id === 'wax_seal') {
      wxTime += dt;
      wxSwirlT += dt * (wxHolding && wxStep === 'melt' ? 2.4 : 0.65);
      for (const b of wxBeads) { if (b.pop < 1) b.pop = Math.min(1, b.pop + dt * 5.2); }
      if (wxStep === 'melt' && wxHolding) {
        wxMelt = Math.min(1, wxMelt + dt * 0.54);
        const now = performance.now();
        if (now - wxLastSfx > 240) { wxLastSfx = now; try { ASMR.fireCrackle('pine', 0.48, 0); } catch (_) {} }
        if (wxMelt >= 1) { wxHolding = false; advanceWaxStep(); }
      }
      if (wxStep === 'pouring') {
        wxPourProg = Math.min(1, wxPourProg + dt * 1.45);
        if (wxPourProg >= 1) { wxStep = 'poured'; host && host.refreshUI && host.refreshUI(); }
      }
      if (wxStep === 'stamped') {
        if (wxStampAnim < 1) wxStampAnim = Math.min(1, wxStampAnim + dt * 1.35);
        if (wxAutoGild && wxStampAnim >= 0.92) {
          wxGild = Math.min(1, wxGild + dt * 1.15);
          if (Math.random() < 0.6) {
            const ang = wxTime * 7, rad = 20 + Math.sin(wxTime * 5) * 24;
            wxSparkles.push({ x: W * 0.5 + Math.cos(ang) * rad, y: H * 0.485 + Math.sin(ang) * rad, r: 3 + Math.random() * 4.5, life: 0.95 });
          }
          if (wxGild >= 1) {
            wxAutoGild = false;
            try { ASMR.giftFanfare(0); } catch (_) {}
            host && host.burst && host.burst(W * 0.5, H * 0.485, '#FEF08A', 26);
            host && host.addScore && host.addScore(18, W * 0.5, H * 0.36, `✨ 24K 鎏金「${STAMPS[wxStamp].name}」大功告成!`, '#D97706');
            host && host.refreshUI && host.refreshUI();
          }
        }
      }
      for (let i = wxSparkles.length - 1; i >= 0; i--) {
        wxSparkles[i].life -= dt * 2.0;
        if (wxSparkles[i].life <= 0) wxSparkles.splice(i, 1);
      }
    } else if (id === 'eraser') {
      // 真实橡胶粘弹性阻尼推进：不管拖拽还是自动慢切，刀刃都在高阻尼中平稳慢切，伴随细腻分段摩擦音效与碎屑！
      if (erAutoCutting) {
        // 慢切总耗时 ~0.72 秒，中段阻尼略慢、末尾切断略快！
        const autoSpd = 1.15 + 0.55 * erCutProg * erCutProg;
        erCutProg = Math.min(1, erCutProg + dt * autoSpd);
      } else if (erCutTarget > erCutProg) {
        // 粘弹阻尼追赶（上限速度 2.3/s，防止瞬间一帧切断！）
        const delta = Math.min(dt * 2.25, (erCutTarget - erCutProg) * Math.min(1, dt * 8.5));
        erCutProg = Math.min(1, erCutProg + delta);
      }
      // 切入过程中分段橡胶阻尼摩擦声 + 实时刀刃微屑
      if (erCutProg > 0.14) {
        const stage = erCutProg > 0.78 ? 3 : (erCutProg > 0.48 ? 2 : 1);
        if (stage > erSfxStage) {
          erSfxStage = stage;
          const g = getEraserGeo();
          ASMR.eraserSlice(0.42 + stage * 0.16, (g.startX / W) * 2 - 1);
          const er = ERASERS[erIdx];
          for (let k = 0; k < 3; k++) {
            erCrumbs.push({
              x: g.startX + g.sliceW * 0.5 + (Math.random() - 0.5) * 8,
              y: g.cy - g.eh * 0.5 + g.eh * erCutProg,
              vx: -14 - Math.random() * 28, vy: -12 - Math.random() * 22,
              r: 1.5 + Math.random() * 1.8, col: er.layers[Math.min(er.layers.length - 1, Math.floor(erCutProg * er.layers.length))],
              floorY: g.cy + 108 + Math.random() * 22,
            });
          }
        }
      }
      if (erCutProg >= 0.995 && erRemain > 0) {
        detachCurrentSlice();
      }
      for (const s of erSlices) {
        s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 420 * dt; s.rot += s.vr * dt;
        if (s.y > s.floorY) { s.y = s.floorY; s.vy = 0; s.vx *= 0.65; s.vr *= 0.5; }
      }
      for (const c of erCrumbs) {
        c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 380 * dt;
        if (c.y > c.floorY) { c.y = c.floorY; c.vy = 0; c.vx *= 0.6; }
      }
    }
  }

  // =========================================================================
  // 高质感写实绘制引擎
  // =========================================================================
  function drawPopcorn(ctx) {
    const fl = POP_FLAVORS[pcFlavor], cx = W * 0.5, cy = H * 0.49;
    // 暖木灶台纹理底板（上下全屏无缝延伸）
    const bg = ctx.createLinearGradient(0, -24, 0, H + 80);
    bg.addColorStop(0, '#FDF4E7'); bg.addColorStop(0.55, '#F5DEC2'); bg.addColorStop(1, '#E6C29B');
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);
    ctx.strokeStyle = 'rgba(138, 86, 38, 0.08)'; ctx.lineWidth = 1.4;
    for (let y = 70; y < H + 80; y += 34) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // 燃气灶黑色铸铁炉架 + 闪烁蓝橙火环
    ctx.strokeStyle = 'rgba(42, 32, 24, 0.42)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5 + 0.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 118, cy + 10 + Math.sin(a) * 90);
      ctx.lineTo(cx + Math.cos(a) * 162, cy + 10 + Math.sin(a) * 124);
      ctx.stroke();
    }
    const fg = ctx.createRadialGradient(cx, cy + 14, 78, cx, cy + 14, 182);
    fg.addColorStop(0, `rgba(249, 115, 22, ${0.52 * pcHeat})`);
    fg.addColorStop(0.58, `rgba(56, 189, 248, ${0.26 * pcHeat})`);
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(cx, cy + 14, 182, 0, Math.PI * 2); ctx.fill();
    if (pcHeat > 0.28) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + pcFlameT * 0.4;
        const wob = 1 + 0.22 * Math.sin(pcFlameT * 18 + i * 2.1);
        const fx = cx + Math.cos(a) * (142 * wob), fy = cy + 10 + Math.sin(a) * (110 * wob);
        ctx.fillStyle = i % 2 === 0 ? `rgba(56, 189, 248, ${0.62 * pcHeat})` : `rgba(251, 146, 60, ${0.58 * pcHeat})`;
        ctx.beginPath(); ctx.arc(fx, fy, 7 * pcHeat, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 3D 锤纹黄油铜锅柄 + 锅身立体明暗
    const hg = ctx.createLinearGradient(cx + 110, cy - 15, cx + 110, cy + 15);
    hg.addColorStop(0, '#B45309'); hg.addColorStop(0.45, '#78350F'); hg.addColorStop(1, '#3B1604');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.roundRect(cx + 122, cy - 14, 74, 28, 13); ctx.fill();
    ctx.fillStyle = 'rgba(36, 16, 4, 0.28)'; ctx.beginPath(); ctx.ellipse(cx, cy + 20, 148, 114, 0, 0, Math.PI * 2); ctx.fill();
    const rimG = ctx.createLinearGradient(cx - 145, cy - 95, cx + 145, cy + 95);
    rimG.addColorStop(0, '#FEF08A'); rimG.addColorStop(0.32, '#D97706'); rimG.addColorStop(0.72, '#92400E'); rimG.addColorStop(1, '#F59E0B');
    ctx.fillStyle = rimG; ctx.beginPath(); ctx.ellipse(cx, cy + 6, 146, 113, 0, 0, Math.PI * 2); ctx.fill();
    const panG = ctx.createRadialGradient(cx - 32, cy - 28, 16, cx, cy, 134);
    panG.addColorStop(0, '#623D22'); panG.addColorStop(0.7, '#341C0E'); panG.addColorStop(1, '#1E0F06');
    ctx.fillStyle = panG; ctx.beginPath(); ctx.ellipse(cx, cy, 134, 103, 0, 0, Math.PI * 2); ctx.fill();
    // 融化滚烫黄油底液 + 滋滋小油泡
    const bgButter = ctx.createRadialGradient(cx, cy, 12, cx, cy, 122);
    bgButter.addColorStop(0, 'rgba(254, 240, 138, 0.72)'); bgButter.addColorStop(1, 'rgba(217, 119, 6, 0.16)');
    ctx.fillStyle = bgButter; ctx.beginPath(); ctx.ellipse(cx, cy, 124, 94, 0, 0, Math.PI * 2); ctx.fill();
    for (const bb of pcBubbles) {
      ctx.strokeStyle = `rgba(255, 251, 220, ${bb.life * 0.75})`; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(bb.x, bb.y, bb.r, 0, Math.PI * 2); ctx.stroke();
    }

    // 深度排序：底层未爆玉米先画，堆高与跳起的爆米花后画，呈现饱满立体爆米花山！
    const sorted = pcKernels.slice().sort((a, b) => (a.y + a.z * 0.4) - (b.y + b.z * 0.4));
    for (const k of sorted) {
      const jit = !k.popped && pcHeat > 0.22 ? Math.sin(pcFlameT * 38 + k.rot) * pcHeat * 3 : 0;
      ctx.save(); ctx.translate(k.x + jit, k.y - k.z); ctx.rotate(k.rot);
      if (!k.popped) {
        const kg = ctx.createRadialGradient(-2, -2, 1, 0, 0, 7.5);
        kg.addColorStop(0, '#FEF08A'); kg.addColorStop(1, fl.kernel);
        ctx.fillStyle = kg; ctx.beginPath(); ctx.ellipse(0, 0, 6.8, 4.9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-2, -1.6, 2.2, 1.1, -0.3, 0, Math.PI * 2); ctx.fill();
      } else {
        const sc = k.scale * k.size;
        ctx.scale(sc, sc);
        // 爆米花底部微阴影增强层次堆叠感
        ctx.fillStyle = 'rgba(66, 32, 6, 0.24)'; ctx.beginPath(); ctx.arc(1, 5, 11.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = fl.deep; ctx.beginPath(); ctx.arc(0, 2.5, 9.5, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 4; i++) {
          const a = k.lobes[i] + i * 1.55, lx = Math.cos(a) * 6.2, ly = Math.sin(a) * 5.8;
          const lg = ctx.createRadialGradient(lx - 2.2, ly - 2.2, 1, lx, ly, 9.5);
          lg.addColorStop(0, fl.col); lg.addColorStop(0.72, fl.shade); lg.addColorStop(1, fl.deep);
          ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 8.8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.78)'; ctx.beginPath(); ctx.arc(-2.5, -3.5, 2.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    for (const st of pcSteam) {
      ctx.save(); ctx.globalAlpha = st.life * 0.34; ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    const pcHudMsg = `🍿 ${fl.name} · 已爆 ${pcPopped}/${pcKernels.length} · ${Math.round(60 + pcHeat * 170)}°C`;
    ctx.font = 'bold 12px sans-serif';
    const pcHudW = Math.min(W - 20, Math.max(220, ctx.measureText(pcHudMsg).width + 30));
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.roundRect(cx - pcHudW * 0.5, 92, pcHudW, 30, 15); ctx.fill();
    ctx.fillStyle = '#B45309'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(pcHudMsg, cx, 107, pcHudW - 18);
  }

  function drawBubble(ctx, b) {
    const r = b.r;
    if (r < 2) return;
    const h0 = ((b.hue || 195) + bbTime * 18 * (b.swirlDir || 1)) % 360;
    const h1 = (h0 + 115) % 360;
    const h2 = (h0 + 235) % 360;
    const wob = b.wob || 0;
    const sx = 1 + Math.sin(wob) * 0.036 + Math.cos(wob * 1.9 + (b.filmPh || 0)) * 0.014;
    const sy = 1 / sx;

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(sx, sy);

    // 1. 极度通透中空玻璃膜基底（中心几乎完全透明，仅在掠射边缘起菲涅尔虹彩！）
    const shellG = ctx.createRadialGradient(0, 0, r * 0.04, 0, 0, r);
    shellG.addColorStop(0.00, 'rgba(255, 255, 255, 0.012)');
    shellG.addColorStop(0.58, 'rgba(255, 255, 255, 0.025)');
    shellG.addColorStop(0.78, `hsla(${h0}, 92%, 78%, 0.11)`);
    shellG.addColorStop(0.91, `hsla(${h1}, 96%, 76%, 0.30)`);
    shellG.addColorStop(0.97, `hsla(${h2}, 98%, 85%, 0.52)`);
    shellG.addColorStop(1.00, 'rgba(255, 255, 255, 0.72)');
    ctx.fillStyle = shellG;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();

    // 2. 真实肥皂膜流动彩虹干涉弧带（牛顿环薄层偏光：仅沿球面边缘微光流转，不遮挡内部通透感！）
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
    const rotPh = (b.filmPh || 0) + bbTime * 0.42 * (b.swirlDir || 1);
    const ox1 = Math.cos(rotPh - 2.2) * r * 0.46, oy1 = Math.sin(rotPh - 2.2) * r * 0.46;
    const film1 = ctx.createRadialGradient(ox1, oy1, r * 0.12, ox1, oy1, r * 0.95);
    film1.addColorStop(0.00, 'rgba(255, 255, 255, 0)');
    film1.addColorStop(0.46, `hsla(${(h0 + 30) % 360}, 95%, 74%, 0.22)`);
    film1.addColorStop(0.68, `hsla(${(h0 + 145) % 360}, 96%, 72%, 0.25)`);
    film1.addColorStop(0.84, `hsla(${(h0 + 255) % 360}, 95%, 78%, 0.18)`);
    film1.addColorStop(1.00, 'rgba(255, 255, 255, 0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = film1;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();

    // 对侧暖色油膜彩虹反光带（绿-金-粉紫偏光）
    const ox2 = -ox1 * 0.92, oy2 = -oy1 * 0.92;
    const film2 = ctx.createRadialGradient(ox2, oy2, r * 0.14, ox2, oy2, r * 0.88);
    film2.addColorStop(0.00, 'rgba(255, 255, 255, 0)');
    film2.addColorStop(0.50, `hsla(${(h1 + 55) % 360}, 96%, 72%, 0.20)`);
    film2.addColorStop(0.74, `hsla(${(h2 + 40) % 360}, 98%, 76%, 0.24)`);
    film2.addColorStop(1.00, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = film2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();

    // 底部重力微汇肥皂液发光虹彩月牙（真实泡泡底部液膜略厚产生的彩边！）
    const botPool = ctx.createRadialGradient(0, r * 0.72, r * 0.08, 0, r * 0.72, r * 0.56);
    botPool.addColorStop(0.00, `hsla(${(h0 + 180) % 360}, 98%, 82%, 0.36)`);
    botPool.addColorStop(0.55, `hsla(${(h0 + 290) % 360}, 95%, 75%, 0.20)`);
    botPool.addColorStop(1.00, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = botPool;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();

    // 边缘流动虹彩细丝光带（紧贴球面内沿流转，中心依旧保持 98% 玻璃般晶透！）
    const ribA = rotPh * 0.85;
    ctx.lineCap = 'round';
    ctx.strokeStyle = `hsla(${(h0 + 165) % 360}, 98%, 78%, 0.38)`;
    ctx.lineWidth = Math.max(1.8, r * 0.075);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.92, ribA - 0.55, ribA + 0.65); ctx.stroke();
    ctx.strokeStyle = `hsla(${(h0 + 305) % 360}, 98%, 80%, 0.34)`;
    ctx.lineWidth = Math.max(1.6, r * 0.068);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.90, ribA + 2.35, ribA + 3.45); ctx.stroke();
    ctx.restore();

    // 3. 极细物理折射暗边（让超透明泡泡在白云前也保持清晰立体轮廓！）
    ctx.strokeStyle = 'rgba(18, 52, 92, 0.15)';
    ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.arc(0, 0, Math.max(1, r - 0.6), 0, Math.PI * 2); ctx.stroke();

    // 4. 球面畸变天空窗高光（非死板纯白椭圆，真实贴合球体曲率！）
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.87, -2.52, -1.80);
    ctx.arc(0, 0, r * 0.67, -1.80, -2.52, true);
    ctx.closePath();
    const winG = ctx.createRadialGradient(-r * 0.45, -r * 0.55, r * 0.02, -r * 0.40, -r * 0.48, r * 0.46);
    winG.addColorStop(0.00, 'rgba(255, 255, 255, 0.92)');
    winG.addColorStop(0.52, 'rgba(255, 255, 255, 0.48)');
    winG.addColorStop(1.00, 'rgba(255, 255, 255, 0.06)');
    ctx.fillStyle = winG;
    ctx.fill();
    ctx.restore();

    // 左上针尖太阳星芒高光点 + 二次小天窗点（大泡自带柔美四角星芒反光！）
    const gx = -r * 0.50, gy = -r * 0.46;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.beginPath(); ctx.arc(gx, gy, Math.max(1.4, r * 0.072), 0, Math.PI * 2); ctx.fill();
    if (r >= 30) {
      const sp = Math.min(11, r * 0.17);
      ctx.save(); ctx.translate(gx, gy);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.moveTo(0, -sp); ctx.lineTo(sp * 0.20, -sp * 0.20); ctx.lineTo(sp, 0);
      ctx.lineTo(sp * 0.20, sp * 0.20); ctx.lineTo(0, sp); ctx.lineTo(-sp * 0.20, sp * 0.20);
      ctx.lineTo(-sp, 0); ctx.lineTo(-sp * 0.20, -sp * 0.20); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.beginPath(); ctx.arc(-r * 0.22, -r * 0.66, Math.max(1.0, r * 0.044), 0, Math.PI * 2); ctx.fill();

    // 右下柔和倒映彩光弧（地面/草地与二次反射）
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.86, 0.40, 1.20);
    ctx.arc(0, 0, r * 0.74, 1.20, 0.40, true);
    ctx.closePath();
    ctx.fillStyle = `hsla(${h2}, 96%, 86%, 0.40)`;
    ctx.fill();
    ctx.restore();

    // 极细最外层柔亮空气分界线
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();

    ctx.restore();
  }

  function drawBubbleWand(ctx, wx, wy, w) {
    ctx.save();
    ctx.translate(wx, wy);
    const lean = Math.max(-0.35, Math.min(0.35, (wx - W * 0.5) / 260));
    ctx.rotate(lean);

    // 1. 3D 珠光螺纹手柄（带柱面高光 + 投影）
    const hr = w.hoopR || 23;
    const handleTop = w.multi === 2 ? hr * 1.15 : hr - 1;
    ctx.save();
    ctx.strokeStyle = 'rgba(15, 35, 58, 0.22)'; ctx.lineWidth = 10.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(3, handleTop + 4); ctx.lineTo(3, handleTop + 72); ctx.stroke();
    const stG = ctx.createLinearGradient(-6, 0, 6, 0);
    stG.addColorStop(0, w.colC); stG.addColorStop(0.32, w.colA); stG.addColorStop(0.62, w.colB); stG.addColorStop(1, w.colC);
    ctx.strokeStyle = stG; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.moveTo(0, handleTop); ctx.lineTo(0, handleTop + 70); ctx.stroke();
    // 手柄装饰金环与高光细线
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath(); ctx.roundRect(-6.5, handleTop + 5, 13, 5.5, 2.5); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-2, handleTop + 12); ctx.lineTo(-2, handleTop + 64); ctx.stroke();
    ctx.restore();

    // 2. 吹圈主体（支持 经典圆环 / 连环双泡 8 字双环 / 巨型星珠环 + 圈内流动肥皂液膜！）
    const drawHoop = (hx, hy, rad) => {
      // 圈内微亮流动肥皂液膜
      const filmG = ctx.createLinearGradient(hx - rad, hy - rad, hx + rad, hy + rad);
      const fh = (w.hueBase + bbTime * 42) % 360;
      filmG.addColorStop(0, `hsla(${fh}, 95%, 82%, 0.26)`);
      filmG.addColorStop(0.5, `hsla(${(fh + 120) % 360}, 95%, 80%, 0.16)`);
      filmG.addColorStop(1, `hsla(${(fh + 240) % 360}, 95%, 84%, 0.28)`);
      ctx.fillStyle = filmG;
      ctx.beginPath(); ctx.arc(hx, hy, rad - 2, 0, Math.PI * 2); ctx.fill();

      // 3D 珠光环身 + 挂液齿纹
      ctx.strokeStyle = 'rgba(15, 35, 58, 0.22)'; ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.arc(hx + 2, hy + 2.5, rad, 0, Math.PI * 2); ctx.stroke();
      const ringG = ctx.createLinearGradient(hx - rad, hy - rad, hx + rad, hy + rad);
      ringG.addColorStop(0, w.colA); ringG.addColorStop(0.42, w.colB); ringG.addColorStop(0.8, w.colC); ringG.addColorStop(1, w.colA);
      ctx.strokeStyle = ringG; ctx.lineWidth = 6.2;
      ctx.beginPath(); ctx.arc(hx, hy, rad, 0, Math.PI * 2); ctx.stroke();
      // 内缘防滴挂液细槽点
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; ctx.lineWidth = 1.4;
      ctx.setLineDash([2.5, 4.5]);
      ctx.beginPath(); ctx.arc(hx, hy, rad - 2.6, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      // 外弧高光反光
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(hx, hy, rad + 0.8, -2.35, -1.15); ctx.stroke();
    };

    if (w.multi === 2) {
      drawHoop(-hr * 0.72, -2, hr * 0.88);
      drawHoop(hr * 0.72, -2, hr * 0.88);
    } else {
      drawHoop(0, 0, hr);
      if (w.giant) {
        // 巨型虹彩棒外缘 4 颗珠光小星珠装饰
        for (let k = 0; k < 4; k++) {
          const a = k * Math.PI * 0.5 + 0.78;
          ctx.fillStyle = '#FEF9C3';
          ctx.beginPath(); ctx.arc(Math.cos(a) * (hr + 4.5), Math.sin(a) * (hr + 4.5), 3.1, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawBubbleBlow(ctx) {
    const cx = W * 0.5;
    // 1. 晴空积云 + 暖阳丁达尔光束 + 大光圈花园散景底图（上下全屏无缝延伸！）
    ctx.fillStyle = '#CFEFFF'; ctx.fillRect(0, -24, W, H + 104);
    ctx.drawImage(getBubbleBg(), 0, -90, W, H + 260);

    // 2. 漂浮暖金微光粒子
    for (const m of bbMotes) {
      const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(m.ph * 1.4));
      ctx.fillStyle = `rgba(255, 251, 225, ${a})`;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
    }

    // 3. 3D 珠光泡泡棒（吹大泡泡时有透明肥皂拉丝液颈连接泡泡！）
    const w = WANDS[bbWand];
    drawBubbleWand(ctx, bbWandX, bbWandY, w);
    if (bbGrowing) {
      ctx.save();
      const neckG = ctx.createLinearGradient(bbWandX, bbWandY, bbGrowing.x, bbGrowing.y);
      neckG.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
      neckG.addColorStop(0.5, `hsla(${bbGrowing.hue}, 95%, 82%, 0.22)`);
      neckG.addColorStop(1, 'rgba(255, 255, 255, 0.14)');
      ctx.fillStyle = neckG;
      ctx.beginPath();
      ctx.moveTo(bbWandX - w.hoopR * 0.65, bbWandY - 4);
      ctx.quadraticCurveTo((bbWandX + bbGrowing.x) * 0.5 - 6, (bbWandY + bbGrowing.y) * 0.5, bbGrowing.x - bbGrowing.r * 0.35, bbGrowing.y + bbGrowing.r * 0.72);
      ctx.lineTo(bbGrowing.x + bbGrowing.r * 0.35, bbGrowing.y + bbGrowing.r * 0.72);
      ctx.quadraticCurveTo((bbWandX + bbGrowing.x) * 0.5 + 6, (bbWandY + bbGrowing.y) * 0.5, bbWandX + w.hoopR * 0.65, bbWandY - 4);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // 4. 所有漂浮超透明彩虹泡泡 & 正在吹大的泡泡
    for (const b of bbBubbles) drawBubble(ctx, b);
    if (bbGrowing) drawBubble(ctx, bbGrowing);

    // 5. 戳破瞬间的晶莹飞溅微水珠 + 消散彩雾环
    for (const r of bbRings) {
      ctx.save(); ctx.globalAlpha = r.life * 0.65;
      ctx.strokeStyle = `hsla(${r.hue}, 95%, 84%, 0.85)`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    for (const d of bbDroplets) {
      ctx.save(); ctx.globalAlpha = Math.min(1, d.life * 1.25);
      ctx.fillStyle = `hsla(${d.hue}, 95%, 88%, 0.92)`;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(d.x - d.r * 0.3, d.y - d.r * 0.3, d.r * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 6. 顶部半透明毛玻璃计数胶囊（动态适配中英文宽度）
    ctx.save();
    const bbHudMsg = `✨ 已戳破 ${bbPopCount} 颗彩虹泡泡`;
    ctx.font = 'bold 12px sans-serif';
    const bbHudW = Math.min(W - 20, Math.max(192, ctx.measureText(bbHudMsg).width + 30));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath(); ctx.roundRect(cx - bbHudW * 0.5, 90, bbHudW, 28, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#0369A1'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(bbHudMsg, cx, 104, bbHudW - 18);
    ctx.restore();
  }

  function traceHourglassBulb(ctx, bw, bh) {
    ctx.beginPath();
    ctx.moveTo(-bw + 16, -bh + 2);
    ctx.lineTo(bw - 16, -bh + 2);
    ctx.bezierCurveTo(bw - 14, -44, 14, -18, 7.5, 0);
    ctx.bezierCurveTo(14, 18, bw - 14, 44, bw - 16, bh - 2);
    ctx.lineTo(-bw + 16, bh - 2);
    ctx.bezierCurveTo(-bw + 14, 44, -14, 18, -7.5, 0);
    ctx.bezierCurveTo(-14, -18, -bw + 14, -44, -bw + 16, -bh + 2);
    ctx.closePath();
  }

  function drawHorseshoeMagnet(ctx, x, y, ang, active) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    // 磁场脉冲涟漪
    if (active) {
      const pulse = 0.5 + 0.5 * Math.sin(hgWaveT * 10);
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = `rgba(56, 189, 248, ${(0.45 - i * 0.12) * (0.7 + 0.3 * pulse)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(-20, 0, 14 + i * 10 + pulse * 4, Math.PI * 0.68, Math.PI * 1.32);
        ctx.stroke();
      }
    }
    // 软阴影
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath(); ctx.ellipse(2, 18, 28, 8, 0, 0, Math.PI * 2); ctx.fill();
    // 上红 N 极半弧 + 下蓝 S 极半弧（U 形开口朝左指向沙漏！）
    ctx.lineCap = 'butt';
    ctx.lineWidth = 13;
    // 红极 (N)
    ctx.strokeStyle = '#DC2626';
    ctx.beginPath(); ctx.moveTo(-18, -15); ctx.lineTo(6, -15); ctx.arc(6, 0, 15, -Math.PI * 0.5, 0); ctx.stroke();
    // 蓝极 (S)
    ctx.strokeStyle = '#2563EB';
    ctx.beginPath(); ctx.moveTo(-18, 15); ctx.lineTo(6, 15); ctx.arc(6, 0, 15, Math.PI * 0.5, 0, true); ctx.stroke();
    // 金属高光轮廓线
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-16, -18.5); ctx.lineTo(6, -18.5); ctx.arc(6, 0, 18.5, -Math.PI * 0.5, Math.PI * 0.5); ctx.lineTo(-16, 18.5); ctx.stroke();
    // 银钢磁极头
    const tipG = ctx.createLinearGradient(-26, -22, -16, -8);
    tipG.addColorStop(0, '#F8FAFC'); tipG.addColorStop(0.5, '#CBD5E1'); tipG.addColorStop(1, '#64748B');
    ctx.fillStyle = tipG;
    ctx.beginPath(); ctx.roundRect(-27, -21.5, 11, 13, 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-27, 8.5, 11, 13, 2); ctx.fill();
    // N / S 刻字
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('N', -4, -15); ctx.fillText('S', -4, 15);
    ctx.restore();
  }

  function drawHourglass(ctx) {
    const s = SANDS[hgSand], cx = W * 0.5, cy = H * 0.45;
    const bw = 90, bh = 138;
    const now = performance.now() / 600;

    // 1. 静谧天文馆深夜书房星空背景 + 细微星云辉光（上下全屏无缝延伸！）
    const bg = ctx.createLinearGradient(0, -24, 0, H + 80);
    bg.addColorStop(0, '#070B19'); bg.addColorStop(0.52, '#131630'); bg.addColorStop(1, '#100C1C');
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);
    const neb = ctx.createRadialGradient(cx, cy - 28, 22, cx, cy - 28, 235);
    neb.addColorStop(0, s.glow); neb.addColorStop(0.55, 'rgba(30, 41, 82, 0.16)'); neb.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = neb; ctx.fillRect(0, -24, W, H + 104);

    for (const st of hgStars) {
      ctx.fillStyle = `rgba(255,255,255,${0.22 + 0.62 * (0.5 + 0.5 * Math.sin(now + st.ph))})`;
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
    }

    // 2. 写实深胡桃木观星书桌（带横向木纹 + 沙漏底座压影 + 玻璃折射色光）
    const deskY = cy + bh + 18;
    const deskG = ctx.createLinearGradient(0, deskY - 6, 0, H + 220);
    deskG.addColorStop(0, '#3B2316'); deskG.addColorStop(0.16, '#2A180F'); deskG.addColorStop(1, '#140B07');
    ctx.fillStyle = deskG; ctx.fillRect(0, deskY, W, H + 220 - deskY);
    // 桌沿高光折角
    ctx.fillStyle = 'rgba(253, 230, 138, 0.14)'; ctx.fillRect(0, deskY, W, 2.2);
    // 细腻胡桃木纹
    ctx.strokeStyle = 'rgba(255, 220, 180, 0.05)'; ctx.lineWidth = 1.4;
    for (let y = deskY + 14; y < H + 220; y += 18) {
      ctx.beginPath(); ctx.moveTo(0, y);
      ctx.bezierCurveTo(W * 0.33, y + Math.sin(y) * 3, W * 0.66, y - Math.sin(y) * 3, W, y);
      ctx.stroke();
    }
    // 桌面折射光晕 + 实体底影
    const caustic = ctx.createRadialGradient(cx, deskY + 10, 10, cx, deskY + 10, 138);
    caustic.addColorStop(0, s.deskGlow); caustic.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = caustic; ctx.beginPath(); ctx.ellipse(cx, deskY + 10, 138, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath(); ctx.ellipse(cx, deskY + 6, bw + 18, 13, 0, 0, Math.PI * 2); ctx.fill();

    // 计算外部磁铁相对偏移（用于黑曜磁沙模式吸弯流沙与拉长磁刺）
    const magRelX = hgMag.active ? (hgMag.x - cx) : 0;
    const magRelY = hgMag.active ? (hgMag.y - cy) : 0;
    const magDist = hgMag.active ? Math.hypot(magRelX, magRelY) : 999;
    const magStr = (s.id === 'ferro' && hgMag.active && magDist < 225) ? (1 - magDist / 235) : 0;
    const magPullX = magStr * Math.max(-1, Math.min(1, magRelX / 92));

    // 3. 3D 沙漏整体变换（180° 翻转 / 左右重力倾斜 / 轻敲震颤）
    ctx.save();
    ctx.translate(cx, cy);
    const totalRot = (hgFlipAnim > 0 ? hgFlipAnim * Math.PI : 0) + hgTilt + hgShakeAng;
    ctx.rotate(totalRot);

    // 3a. 后侧黄铜立柱（透过半透明吹制玻璃隐约可见，纵深立体感瞬间拉满！）
    const rearBrass = ctx.createLinearGradient(-4, 0, 4, 0);
    rearBrass.addColorStop(0, '#451A03'); rearBrass.addColorStop(0.5, '#92400E'); rearBrass.addColorStop(1, '#361302');
    ctx.fillStyle = rearBrass;
    ctx.fillRect(-3.5, -bh, 7, bh * 2);

    // 3b. 玻璃腔体内部裁剪 & 4 种差异化物理材质渲染
    ctx.save();
    traceHourglassBulb(ctx, bw, bh);
    // 玻璃腔体底色（深海油滴内部装满清澈矿水！）
    if (s.id === 'oil') {
      const watG = ctx.createLinearGradient(-bw, -bh, bw, bh);
      watG.addColorStop(0, 'rgba(14, 165, 233, 0.16)');
      watG.addColorStop(0.5, 'rgba(6, 182, 212, 0.22)');
      watG.addColorStop(1, 'rgba(8, 51, 68, 0.28)');
      ctx.fillStyle = watG;
    } else {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.065)';
    }
    ctx.fill();
    ctx.clip();

    const botFrac = 1 - hgTop;
    const topH = hgTop * (bh - 16);
    const coneH = botFrac * (bh - 20);
    const tiltShift = Math.sin(-hgTilt) * 34;

    if (s.id === 'oil') {
      // 【深海油滴】：浓稠发光上层蓝绿精油 + 拉丝滴颈 + 慢速滑落油珠 + 波浪液面 + 上升珍珠气泡！
      if (hgTop > 0.01) {
        const oilTopG = ctx.createLinearGradient(0, -bh, 0, 4);
        oilTopG.addColorStop(0, '#A5F3FC'); oilTopG.addColorStop(0.45, '#06B6D4'); oilTopG.addColorStop(1, '#0369A1');
        ctx.fillStyle = oilTopG;
        ctx.beginPath();
        ctx.moveTo(-bw, -topH - tiltShift * 0.35);
        ctx.quadraticCurveTo(0, -topH + 5 + Math.sin(hgWaveT * 3) * 2.5, bw, -topH + tiltShift * 0.35);
        ctx.lineTo(bw, 4); ctx.lineTo(-bw, 4); ctx.closePath(); ctx.fill();
        // 液面高光弯月弧
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.65)'; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-bw + 10, -topH - tiltShift * 0.3);
        ctx.quadraticCurveTo(0, -topH + 6 + Math.sin(hgWaveT * 3) * 2.5, bw - 10, -topH + tiltShift * 0.3);
        ctx.stroke();
      }
      // 颈口正在缓慢拉长凝聚欲坠的油滴（黏度拉伸感！）
      if (hgTop > 0.01 && hgFlipAnim === 0) {
        const dropL = 6 + hgDropPinch * 14;
        const dropR = 2.6 + hgDropPinch * 3.8;
        const dg = ctx.createRadialGradient(-dropR * 0.3, dropL - 2, 1, 0, dropL, dropR * 1.4);
        dg.addColorStop(0, '#E0F2FE'); dg.addColorStop(0.5, '#22D3EE'); dg.addColorStop(1, '#0284C7');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.moveTo(-3.2, -1);
        ctx.quadraticCurveTo(-2, dropL * 0.55, -dropR, dropL);
        ctx.arc(0, dropL, dropR, Math.PI, 0, true);
        ctx.quadraticCurveTo(2, dropL * 0.55, 3.2, -1);
        ctx.closePath(); ctx.fill();
      }
      // 底部缓动波纹半透油池
      if (botFrac > 0.01) {
        const poolY = bh - Math.max(8, coneH * 0.88);
        const poolG = ctx.createLinearGradient(0, poolY, 0, bh);
        poolG.addColorStop(0, '#22D3EE'); poolG.addColorStop(0.42, '#0284C7'); poolG.addColorStop(1, '#0C4A6E');
        ctx.fillStyle = poolG;
        ctx.beginPath();
        ctx.moveTo(-bw, bh); ctx.lineTo(bw, bh);
        ctx.lineTo(bw, poolY + tiltShift * 0.45);
        for (let x = bw; x >= -bw; x -= 12) {
          const wy = poolY + (x / bw) * tiltShift * 0.45 + Math.sin(x * 0.065 + hgWaveT * 3.6) * 3.2;
          ctx.lineTo(x, wy);
        }
        ctx.closePath(); ctx.fill();
        // 液面荧光涟漪线
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.72)'; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = -bw; x <= bw; x += 12) {
          const wy = poolY + (x / bw) * tiltShift * 0.45 + Math.sin(x * 0.065 + hgWaveT * 3.6) * 3.2;
          if (x === -bw) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      // 慢速滑落中的发光圆润油滴
      for (const g of hgGrains) {
        const og = ctx.createRadialGradient(g.x - g.r * 0.35, g.y - g.r * 0.35, 0.8, g.x, g.y, g.r * 1.2);
        og.addColorStop(0, '#ECFEFF'); og.addColorStop(0.45, '#22D3EE'); og.addColorStop(1, '#0369A1');
        ctx.fillStyle = og;
        ctx.beginPath(); ctx.ellipse(g.x, g.y, g.r * 0.92, g.r * 1.15, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.arc(g.x - g.r * 0.32, g.y - g.r * 0.38, g.r * 0.28, 0, Math.PI * 2); ctx.fill();
      }
      // 反向上浮的晶莹珍珠气泡
      for (const b of hgOilBubbles) {
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.82)'; ctx.lineWidth = 1.2;
        ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath(); ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.28, 0, Math.PI * 2); ctx.fill();
      }
    } else if (s.id === 'crystal') {
      // 【碎晶彩珠】：多彩多面体碎晶堆叠 + 彩珠弹跳流 + 3 枚发光星月幸运符！
      const drawFacetedBead = (bx, by, br, col, rot, sides) => {
        ctx.save(); ctx.translate(bx, by); ctx.rotate(rot);
        ctx.fillStyle = col;
        ctx.beginPath();
        for (let k = 0; k < sides; k++) {
          const a = (k / sides) * Math.PI * 2;
          const px = Math.cos(a) * br, py = Math.sin(a) * br * 0.88;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill();
        // 棱面反光高光三角
        ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.beginPath(); ctx.moveTo(-br * 0.55, -br * 0.45); ctx.lineTo(br * 0.25, -br * 0.55); ctx.lineTo(-br * 0.1, br * 0.05); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)'; ctx.lineWidth = 0.7; ctx.stroke();
        ctx.restore();
      };
      // 上腔彩晶底座 + 实体切面晶石
      if (hgTop > 0.01) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-bw, -topH - tiltShift * 0.3);
        ctx.quadraticCurveTo(0, -topH + 14, bw, -topH + tiltShift * 0.3);
        ctx.lineTo(bw, 2); ctx.lineTo(-bw, 2); ctx.closePath();
        const cTopG = ctx.createLinearGradient(0, -topH, 0, 2);
        cTopG.addColorStop(0, '#581C87'); cTopG.addColorStop(1, '#31104E');
        ctx.fillStyle = cTopG; ctx.fill();
        ctx.clip();
        for (const sd of hgCrystalSeeds) {
          const by = -topH + 4 + sd.ny * (topH + 4);
          const bx = sd.nx * (bw - 12);
          drawFacetedBead(bx, by, sd.r, s.palette[sd.ci], sd.rot, sd.sides);
        }
        // 尚埋在上腔里的金光幸运符微露一角
        for (const ch of hgCharms) {
          if (ch.state === 'top' && Math.abs(ch.y) < topH) {
            ctx.fillStyle = ch.col; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(ch.sym, ch.x, ch.y);
          }
        }
        ctx.restore();
      }
      // 下腔彩晶圆锥山 + 实体切面晶石
      if (botFrac > 0.01) {
        const apexX = tiltShift * 0.55;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-bw, bh); ctx.lineTo(bw, bh); ctx.lineTo(bw, bh - coneH * 0.5);
        ctx.quadraticCurveTo(apexX, bh - coneH * 1.24, -bw, bh - coneH * 0.5);
        ctx.closePath();
        const cBotG = ctx.createLinearGradient(0, bh - coneH, 0, bh);
        cBotG.addColorStop(0, '#6B21A8'); cBotG.addColorStop(1, '#2E1065');
        ctx.fillStyle = cBotG; ctx.fill();
        ctx.clip();
        for (const sd of hgCrystalSeeds) {
          const by = bh - sd.ny * coneH * 1.15;
          const bx = apexX * 0.35 + sd.nx * (bw - 10);
          drawFacetedBead(bx, by, sd.r * 1.06, s.palette[(sd.ci + 2) % 6], sd.rot + 1, sd.sides);
        }
        ctx.restore();
      }
      // 下落滚跳中的碎晶彩珠
      for (const g of hgGrains) {
        drawFacetedBead(g.x, g.y, g.r, s.palette[g.ci % 6], g.rot || 0, 5);
      }
      // 正在掉落或已落座在底部彩晶山上的 3 枚璀璨幸运符！
      for (const ch of hgCharms) {
        if (ch.state !== 'top') {
          ctx.save(); ctx.translate(ch.x, ch.y); ctx.rotate(ch.rot * 0.25);
          const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, 17);
          cg.addColorStop(0, 'rgba(254, 240, 138, 0.95)'); cg.addColorStop(0.55, 'rgba(251, 191, 36, 0.35)'); cg.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(30, 14, 58, 0.72)'; ctx.strokeStyle = ch.col; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(0, 0, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = ch.col; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(ch.sym, 0, 0.5);
          ctx.restore();
        }
      }
    } else if (s.id === 'ferro') {
      // 【黑曜磁沙】：深邃钛黑磁沙 + 磁力吸弯流线 + 底部 19 根随外部磁铁狂舞伸长的 3D 磁流体尖刺！
      const fG = ctx.createLinearGradient(-bw * 0.6, -bh, bw * 0.6, bh);
      fG.addColorStop(0, '#94A3B8'); fG.addColorStop(0.38, '#334155'); fG.addColorStop(0.8, '#1E293B'); fG.addColorStop(1, '#0B1120');
      if (hgTop > 0.01) {
        ctx.fillStyle = fG;
        ctx.beginPath();
        ctx.moveTo(-bw, -topH); ctx.quadraticCurveTo(0, -topH + 14, bw, -topH);
        ctx.lineTo(bw, 2); ctx.lineTo(-bw, 2); ctx.closePath(); ctx.fill();
        // 上腔磁砂表面金属冷反光边
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.42)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-bw + 10, -topH); ctx.quadraticCurveTo(0, -topH + 14, bw - 10, -topH); ctx.stroke();
      }
      // 底部磁流体底座 + 动态 3D 刺猬磁峰（磁铁靠近时整片磁刺朝磁铁方向倾倒伸长！）
      if (botFrac > 0.01) {
        const basePeakY = bh - coneH * 0.92;
        const leanX = magPullX * 48;
        ctx.fillStyle = fG;
        ctx.beginPath();
        ctx.moveTo(-bw, bh); ctx.lineTo(bw, bh); ctx.lineTo(bw, bh - coneH * 0.44);
        ctx.quadraticCurveTo(leanX * 0.45, basePeakY, -bw, bh - coneH * 0.44);
        ctx.closePath(); ctx.fill();
        // 19 根立体液态金属磁流体刺峰
        const spikeN = 19;
        for (let i = 0; i < spikeN; i++) {
          const frac = (i / (spikeN - 1)) * 2 - 1; // -1..1
          const sx = frac * (bw - 20);
          const arch = 1 - frac * frac * 0.74;
          const sy = bh - coneH * (0.42 + 0.56 * arch);
          const nearMag = Math.max(0, 1 - Math.abs(sx - magRelX) / 130) * magStr;
          const spH = (16 + 26 * arch + nearMag * 42 + Math.sin(hgWaveT * 7 + i * 1.4) * 2.8) * Math.min(1, botFrac * 3.0);
          const tipX = sx + leanX * (0.48 + nearMag * 1.05);
          const tipY = sy - spH;
          const spG = ctx.createLinearGradient(sx, sy, tipX, tipY);
          spG.addColorStop(0, '#0F172A'); spG.addColorStop(0.55, '#64748B'); spG.addColorStop(1, nearMag > 0.16 ? '#67E8F9' : '#E2E8F0');
          ctx.fillStyle = spG;
          ctx.beginPath();
          ctx.moveTo(sx - 5.2, sy + 6);
          ctx.quadraticCurveTo((sx + tipX) * 0.5 - 1.5, (sy + tipY) * 0.5, tipX, tipY);
          ctx.quadraticCurveTo((sx + tipX) * 0.5 + 1.5, (sy + tipY) * 0.5, sx + 5.2, sy + 6);
          ctx.closePath(); ctx.fill();
        }
        // 底座嵌入的发光蓝色钕磁铁微光反射
        const neoG = ctx.createLinearGradient(0, bh - 22, 0, bh);
        neoG.addColorStop(0, 'rgba(56, 189, 248, 0)'); neoG.addColorStop(1, 'rgba(56, 189, 248, 0.44)');
        ctx.fillStyle = neoG; ctx.fillRect(-bw, bh - 22, bw * 2, 22);
      }
      // 被磁铁吸弯的铁沙流束！
      if (hgTop > 0.01 && hgFlipAnim === 0) {
        const endY = bh - coneH * 0.78;
        const bendX = magPullX * 54;
        ctx.strokeStyle = magStr > 0.1 ? '#94A3B8' : '#64748B';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(bendX, endY * 0.52, bendX * 0.72, endY); ctx.stroke();
        for (const g of hgGrains) {
          ctx.fillStyle = g.r > 2.2 ? '#CBD5E1' : '#475569';
          ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else {
      // 【鎏金细沙】：暖阳石英金沙 + 漏斗旋涡 + 细腻闪烁云母金粒 + 重力偏移沙锥！
      const sandG = ctx.createLinearGradient(-bw * 0.6, -bh, bw * 0.6, bh);
      sandG.addColorStop(0, '#FEF9C3'); sandG.addColorStop(0.42, '#F59E0B'); sandG.addColorStop(1, '#92400E');
      ctx.fillStyle = sandG;
      if (hgTop > 0.01) {
        ctx.beginPath();
        ctx.moveTo(-bw, -topH - tiltShift * 0.35);
        ctx.quadraticCurveTo(0, -topH + 14, bw, -topH + tiltShift * 0.35);
        ctx.lineTo(bw, 2); ctx.lineTo(-bw, 2); ctx.closePath(); ctx.fill();
      }
      if (botFrac > 0.01) {
        const apexX = tiltShift * 0.65;
        ctx.beginPath();
        ctx.moveTo(-bw, bh); ctx.lineTo(bw, bh); ctx.lineTo(bw, bh - coneH * 0.5);
        ctx.quadraticCurveTo(apexX, bh - coneH * 1.28, -bw, bh - coneH * 0.5);
        ctx.closePath(); ctx.fill();
        // 金沙斜面微闪云母星点
        for (let i = 0; i < 24; i++) {
          const sd = hgCrystalSeeds[i];
          const sy = bh - sd.ny * coneH * 0.92;
          const sx = apexX * 0.4 + sd.nx * (bw * 0.45);
          const gl = 0.25 + 0.75 * Math.pow(Math.abs(Math.sin(now * 2.2 + sd.rot)), 3);
          ctx.fillStyle = `rgba(255, 251, 235, ${gl * 0.85})`;
          ctx.fillRect(sx, sy, 1.8, 1.8);
        }
      }
      if (hgTop > 0.01 && hgFlipAnim === 0) {
        const endY = bh - coneH * 0.92;
        const apexX = tiltShift * 0.65;
        ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(apexX * 0.45, endY * 0.5, apexX, endY); ctx.stroke();
        for (const g of hgGrains) {
          ctx.fillStyle = g.r > 2.1 ? '#FFFBEB' : '#FDE047';
          ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    ctx.restore();

    // 3c. 双层吹制硼硅玻璃轮廓 + 左右 S 形高光反光
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'; ctx.lineWidth = 5;
    traceHourglassBulb(ctx, bw, bh); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)'; ctx.lineWidth = 1.9;
    traceHourglassBulb(ctx, bw, bh); ctx.stroke();
    // 左上/右下精致高光弯带
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-bw + 25, -bh + 20); ctx.quadraticCurveTo(-bw + 28, -56, -18, -20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-bw + 25, bh - 20); ctx.quadraticCurveTo(-bw + 28, 56, -18, 20); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(bw - 25, -bh + 24); ctx.quadraticCurveTo(bw - 28, -54, 17, -19); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bw - 25, bh - 24); ctx.quadraticCurveTo(bw - 28, 54, 17, 19); ctx.stroke();

    // 3d. 车床精工 3D 阶梯黄铜顶盖 + 底座 + 2 根前侧带雕环立柱！
    const brassCapG = ctx.createLinearGradient(-bw - 18, 0, bw + 18, 0);
    brassCapG.addColorStop(0, '#5A2608'); brassCapG.addColorStop(0.22, '#FDE68A'); brassCapG.addColorStop(0.48, '#D97706'); brassCapG.addColorStop(0.76, '#FEF08A'); brassCapG.addColorStop(1, '#451A03');
    // 左右前侧立柱 + 车床装饰凸环
    [-bw + 1, bw - 9].forEach(px => {
      const pg = ctx.createLinearGradient(px, 0, px + 8, 0);
      pg.addColorStop(0, '#5A2608'); pg.addColorStop(0.35, '#FEF08A'); pg.addColorStop(0.7, '#B45309'); pg.addColorStop(1, '#451A03');
      ctx.fillStyle = pg;
      ctx.fillRect(px, -bh, 8, bh * 2);
      [-bh + 18, 0, bh - 18].forEach(ry => {
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.roundRect(px - 2.5, ry - 4.5, 13, 9, 4); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 251, 235, 0.35)'; ctx.lineWidth = 0.8; ctx.stroke();
      });
    });
    // 顶部三阶雕花黄铜冠盖
    ctx.fillStyle = brassCapG;
    ctx.beginPath(); ctx.roundRect(-bw - 8, -bh - 6, (bw + 8) * 2, 10, 4); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-bw - 16, -bh - 18, (bw + 16) * 2, 14, 7); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-bw - 6, -bh - 24, (bw + 6) * 2, 8, 4); ctx.fill();
    // 底部三阶雕花黄铜基座
    ctx.beginPath(); ctx.roundRect(-bw - 8, bh - 4, (bw + 8) * 2, 10, 4); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-bw - 16, bh + 4, (bw + 16) * 2, 14, 7); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-bw - 20, bh + 16, (bw + 20) * 2, 7, 3.5); ctx.fill();
    // 黑曜磁沙模式：底座嵌有蓝光钕磁环
    if (s.id === 'ferro') {
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.roundRect(-bw + 14, bh - 3, (bw - 14) * 2, 4, 2); ctx.fill();
    }
    // 顶/底盖柔和金属顶光细线
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.45)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-bw - 10, -bh - 16.5); ctx.lineTo(bw + 10, -bh - 16.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-bw - 10, bh + 5.5); ctx.lineTo(bw + 10, bh + 5.5); ctx.stroke();
    ctx.restore();

    // 4. 轻敲玻璃扩展清脆音波纹
    for (const w of hgTapWaves) {
      ctx.save(); ctx.globalAlpha = w.life * 0.75;
      ctx.strokeStyle = w.col; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // 5. 黑曜磁沙专属：可自由拖动的外部 3D 马蹄磁铁（未拖动时优雅停靠在右侧桌面作为交互引导！）
    if (s.id === 'ferro') {
      const mx = hgMag.active ? hgMag.x : Math.min(W - 44, cx + bw + 54);
      const my = hgMag.active ? hgMag.y : (cy + 58 + Math.sin(hgWaveT * 2.6) * 4);
      const aimAng = Math.atan2(cy + 30 - my, cx - mx) + Math.PI;
      drawHorseshoeMagnet(ctx, mx, my, aimAng, hgMag.active);
      if (!hgMag.active) {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.9)'; ctx.font = 'bold 10.5px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('拖我吸沙', mx, my + 32);
      }
    }

    // 6. 顶部质感信息胶囊
    const extraTxt = s.id === 'crystal' ? ` · 幸运符 ${hgFoundCharms}/3` : ` · ${s.speedTag}`;
    const labelTxt = `${s.name}${extraTxt} · 剩余 ${Math.round(hgTop * 100)}%`;
    ctx.save();
    ctx.font = 'bold 12px sans-serif';
    const tw = Math.min(W - 36, ctx.measureText(labelTxt).width + 28);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.62)';
    ctx.beginPath(); ctx.roundRect(cx - tw * 0.5, 86, tw, 28, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#F8FAFC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(labelTxt, cx, 100);
    ctx.restore();
  }

  // 写实 3D 挂雪分叉枯树枝笔（弯曲木纹主干 + 2 根自然分叉小枝 + 树节 + 寒冬绿松针 + 枝脊积雪 + 雪地冷蓝投影！）
  function drawWinterTwig(ctx, tipX, tipY, active) {
    ctx.save();
    ctx.translate(tipX, tipY);
    if (!active) ctx.rotate(0.14); // 停放雪面时略微放平

    const drawBranchStroke = (pts, wStart, wEnd, col, ox = 0, oy = 0) => {
      const segs = 12;
      ctx.lineCap = 'round';
      for (let i = 0; i < segs; i++) {
        const t0 = i / segs, t1 = (i + 1) / segs;
        const p = t => {
          const it = 1 - t;
          return [
            it * it * pts[0][0] + 2 * it * t * pts[1][0] + t * t * pts[2][0] + ox,
            it * it * pts[0][1] + 2 * it * t * pts[1][1] + t * t * pts[2][1] + oy,
          ];
        };
        const a = p(t0), b = p(t1);
        ctx.strokeStyle = col;
        ctx.lineWidth = wStart + (wEnd - wStart) * ((t0 + t1) * 0.5);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
    };

    const mainPts = [[0, 0], [34, -36], [76, -84]];
    const fork1 = [[28, -30], [50, -34], [68, -28]]; // 右下小分叉
    const fork2 = [[44, -48], [46, -72], [38, -90]]; // 上侧小分叉

    // 1. 投射在雪面上的真实冷蓝斜影（握持书写时向右下飘离，平放时紧贴树枝）
    const shOffX = active ? 8 : 4, shOffY = active ? 11 : 6;
    drawBranchStroke(mainPts, 5.2, 11.5, 'rgba(84, 126, 174, 0.24)', shOffX, shOffY);
    drawBranchStroke(fork1, 3.8, 1.8, 'rgba(84, 126, 174, 0.22)', shOffX, shOffY);
    drawBranchStroke(fork2, 4.0, 1.8, 'rgba(84, 126, 174, 0.22)', shOffX, shOffY);

    // 2. 树皮暗底轮廓（深胡桃老木色）
    drawBranchStroke(mainPts, 4.6, 11.2, '#3B1D0A');
    drawBranchStroke(fork1, 4.2, 1.8, '#3B1D0A');
    drawBranchStroke(fork2, 4.6, 1.8, '#3B1D0A');

    // 3. 树皮暖褐中层纹理
    drawBranchStroke(mainPts, 3.4, 8.6, '#6E3B1D', -0.6, -0.8);
    drawBranchStroke(fork1, 3.0, 1.2, '#6E3B1D', -0.5, -0.6);
    drawBranchStroke(fork2, 3.2, 1.2, '#6E3B1D', -0.5, -0.6);

    // 4. 左上受光树皮亮木脊 + 精致粗糙树皮斜纹与树节！
    drawBranchStroke(mainPts, 1.6, 4.0, '#A16842', -1.5, -2.0);
    ctx.strokeStyle = 'rgba(38, 16, 4, 0.55)'; ctx.lineWidth = 1.2;
    [[16, -18, 22, -23], [32, -35, 39, -42], [50, -55, 58, -62], [62, -68, 69, -75]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });
    // 树枝折断处浅米色木芯尖端（沾着一撮细白粉雪！）
    ctx.fillStyle = '#E6C9A2';
    ctx.beginPath(); ctx.ellipse(0.5, -0.5, 2.8, 1.8, -0.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath(); ctx.arc(-1, 0.5, 2.6, 0, Math.PI * 2); ctx.fill();

    // 5. 分叉处自然木节凸起 + 末端挂霜冬青松针与两颗冬日小红果！
    ctx.fillStyle = '#5C3116';
    ctx.beginPath(); ctx.ellipse(29, -31, 4.5, 3.2, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(44, -48, 5.0, 3.5, -0.8, 0, Math.PI * 2); ctx.fill();
    const drawNeedleTuft = (nx, ny, baseA) => {
      for (let k = -3; k <= 3; k++) {
        const a = baseA + k * 0.24, len = 10 + (3 - Math.abs(k)) * 2.2;
        ctx.strokeStyle = k % 2 === 0 ? '#163D2D' : '#2D6A4F'; ctx.lineWidth = 1.65; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx + Math.cos(a) * len, ny + Math.sin(a) * len); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.beginPath(); ctx.arc(nx + Math.cos(a) * len, ny + Math.sin(a) * len, 1.05, 0, Math.PI * 2); ctx.fill();
      }
    };
    drawNeedleTuft(66, -28, -0.15);
    drawNeedleTuft(39, -89, -1.72);
    // 分叉腋窝点缀两颗鲜活冬青小红果（画龙点睛！）
    [[45, -51, 3.1], [49, -48, 2.7]].forEach(([bx, by, br]) => {
      ctx.fillStyle = '#DC2626'; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.beginPath(); ctx.arc(bx - 1, by - 1, br * 0.34, 0, Math.PI * 2); ctx.fill();
    });

    // 6. 栖落在树杈背上的松软小白雪盖！
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    [[26, -34, 8, 3.2, -0.75], [52, -62, 11, 3.8, -0.82], [53, -36, 7.5, 2.6, 0.12]].forEach(([sx, sy, rx, ry, rot]) => {
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  // 绘制 3 款精致 6 瓣冰晶雪花（冷蓝柔晕衬托 + 锐利纯白六角冰晶分支，在白雪上依旧璀璨夺目！）
  function drawCrystalSnowflake(ctx, f, glowCol) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.globalAlpha = f.alpha;
    if (f.kind < 0) {
      // 远景柔焦朦胧雪沫
      const g = ctx.createRadialGradient(0, 0, 0.3, 0, 0, f.r * 1.4);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.6, 'rgba(240, 249, 255, 0.72)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, f.r * 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }
    ctx.rotate(f.rot);
    const R = f.r;
    const strokeCrystal = (col, lwBoost) => {
      ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 0; i < 6; i++) {
        ctx.save(); ctx.rotate((i / 6) * Math.PI * 2);
        // 主冰晶轴
        ctx.lineWidth = (R > 9 ? 1.5 : 1.15) + lwBoost;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -R); ctx.stroke();
        // 外层 V 形冰晶分支
        ctx.lineWidth = (R > 9 ? 1.15 : 0.9) + lwBoost * 0.85;
        const b1 = R * 0.62, l1 = R * 0.32;
        ctx.beginPath();
        ctx.moveTo(-l1 * 0.7, -b1 - l1 * 0.68); ctx.lineTo(0, -b1); ctx.lineTo(l1 * 0.7, -b1 - l1 * 0.68);
        ctx.stroke();
        if (f.kind === 0) {
          // 经典蕨叶雪花：第二层精致内分叉
          const b2 = R * 0.36, l2 = R * 0.24;
          ctx.beginPath();
          ctx.moveTo(-l2 * 0.72, -b2 - l2 * 0.62); ctx.lineTo(0, -b2); ctx.lineTo(l2 * 0.72, -b2 - l2 * 0.62);
          ctx.stroke();
        } else if (f.kind === 1) {
          // 皇家星钻雪花：臂端小菱形冰晶花瓣
          ctx.beginPath();
          ctx.moveTo(0, -R - 1.2); ctx.lineTo(R * 0.16, -R * 0.82); ctx.lineTo(0, -R * 0.66); ctx.lineTo(-R * 0.16, -R * 0.82); ctx.closePath();
          ctx.stroke();
        }
        ctx.restore();
      }
      // 中心六边形冰核
      if (f.kind !== 2) {
        ctx.lineWidth = 1.0 + lwBoost * 0.7;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const px = Math.cos(a) * R * 0.26, py = Math.sin(a) * R * 0.26;
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath(); ctx.stroke();
      }
    };
    // 淡淡冷蓝冰晕描底（保证雪花在亮白厚雪上依然剔透精致！）
    strokeCrystal(glowCol, 2.0);
    // 锐利纯白冰晶主骨
    strokeCrystal('#FFFFFF', 0);
    if (R > 9.5) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawSnowDraw(ctx) {
    const t = SNOW_TINTS[snTint];
    // 1. 渲染法线光照真雪原 + 微晶雪粒 + 角落挂雪松枝底图（上下全屏无缝延伸！）
    ctx.fillStyle = `rgb(${t.midRgb.join(',')})`; ctx.fillRect(0, -24, W, H + 104);
    ctx.drawImage(getSnowTexture(), 0, -90, W, H + 260);

    // 2. 日光照射下的璀璨钻石雪晶微闪（四角星芒）
    const tm = performance.now() / 420;
    for (const g of snGlints) {
      const a = Math.pow(Math.abs(Math.sin(tm + g.ph)), 3);
      if (a < 0.25) continue;
      ctx.save(); ctx.globalAlpha = a * 0.95; ctx.fillStyle = '#FFFFFF';
      const s = g.r * 2.2;
      ctx.beginPath();
      ctx.moveTo(g.x, g.y - s); ctx.lineTo(g.x + s * 0.26, g.y - s * 0.26); ctx.lineTo(g.x + s, g.y);
      ctx.lineTo(g.x + s * 0.26, g.y + s * 0.26); ctx.lineTo(g.x, g.y + s); ctx.lineTo(g.x - s * 0.26, g.y + s * 0.26);
      ctx.lineTo(g.x - s, g.y); ctx.lineTo(g.x - s * 0.26, g.y - s * 0.26); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // 3. 3D 方向受光深雪槽 + 两侧翻起的松软颗粒雪棱与散落雪团
    for (const st of snStrokes) {
      if (st.stamp) {
        ctx.save(); ctx.translate(st.x, st.y);
        if (st.stamp === 'paw') {
          const pads = [[0, 7, 15, 11.5], [-15, -8, 6.2, 6.2], [-5.5, -14.5, 6.2, 6.2], [5.5, -14.5, 6.2, 6.2], [15, -8, 6.2, 6.2]];
          pads.forEach(([ox, oy, rx, ry]) => {
            ctx.fillStyle = t.rimSh; ctx.beginPath(); ctx.ellipse(ox + 3, oy + 3, rx + 3, ry + 3, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = t.rimHi; ctx.beginPath(); ctx.ellipse(ox + 1.5, oy + 1.5, rx + 2.5, ry + 2.5, 0, 0, Math.PI * 2); ctx.fill();
          });
          pads.forEach(([ox, oy, rx, ry]) => {
            const pg = ctx.createLinearGradient(ox - rx, oy - ry, ox + rx, oy + ry);
            pg.addColorStop(0, t.trenchDeep); pg.addColorStop(0.52, t.trenchMid); pg.addColorStop(1, t.trenchLit);
            ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(ox, oy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
          });
        } else {
          const heart = (dx, dy, sc) => {
            ctx.save(); ctx.translate(dx, dy); ctx.scale(sc, sc);
            ctx.beginPath(); ctx.moveTo(0, 17); ctx.bezierCurveTo(-26, 0, -24, -22, 0, -6); ctx.bezierCurveTo(24, -22, 26, 0, 0, 17); ctx.closePath();
            ctx.restore();
          };
          ctx.fillStyle = t.rimSh; heart(4, 4, 1.12); ctx.fill();
          ctx.fillStyle = t.rimHi; heart(2, 2, 1.09); ctx.fill();
          const hg = ctx.createLinearGradient(-20, -18, 20, 18);
          hg.addColorStop(0, t.trenchDeep); hg.addColorStop(0.52, t.trenchMid); hg.addColorStop(1, t.trenchLit);
          ctx.fillStyle = hg; heart(0, 0, 1.0); ctx.fill();
        }
        ctx.restore();
      } else if (st.pts.length >= 2) {
        const trace = (ox, oy) => {
          ctx.beginPath();
          st.pts.forEach((p, i) => i ? ctx.lineTo(p.x + ox, p.y + oy) : ctx.moveTo(p.x + ox, p.y + oy));
          ctx.stroke();
        };
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // 外侧雪棱投下的冷蓝柔影
        ctx.strokeStyle = t.rimSh; ctx.lineWidth = st.width + 14; trace(3.8, 4.4);
        // 两侧翻起的高光松雪堆棱
        ctx.strokeStyle = t.rimHi; ctx.lineWidth = st.width + 9.5; trace(1.6, 1.9);
        // 凹槽深层左上背阴壁（真实深雪槽陡壁感！）
        ctx.strokeStyle = t.trenchDeep; ctx.lineWidth = st.width + 1.5; trace(-1.5, -1.5);
        // 凹槽次阴壁过渡
        ctx.strokeStyle = t.trenchDark; ctx.lineWidth = st.width; trace(-0.4, -0.4);
        // 凹槽主中调冷蓝雪底
        ctx.strokeStyle = t.trenchMid; ctx.lineWidth = st.width - 2.2; trace(1.0, 1.0);
        // 凹槽右下受光雪底微亮边
        ctx.strokeStyle = t.trenchLit; ctx.lineWidth = Math.max(3, st.width * 0.38); trace(2.4, 2.4);
        ctx.restore();

        // 沿划痕两侧散落的真实翻出松软小雪团
        if (st.clumps) {
          for (const cl of st.clumps) {
            ctx.fillStyle = t.rimSh; ctx.beginPath(); ctx.arc(cl.x + 1.6, cl.y + 1.9, cl.r, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = t.rimHi; ctx.beginPath(); ctx.arc(cl.x, cl.y, cl.r, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }

    // 4. 写实 3D 挂雪带松针分叉树枝（书写时跟手压入雪槽，松手后自然静卧雪面！）
    if (snTool === 'stick') {
      const pos = snPtr || snRestPos || { x: W * 0.68, y: H * 0.62 };
      drawWinterTwig(ctx, pos.x, pos.y, !!snPtr);
    }

    // 5. 精致 6 瓣冰晶雪花飘落 + 划雪溅起粉雪粒
    for (const f of snFlakes) drawCrystalSnowflake(ctx, f, t.flakeGlow);
    for (const c of snCrumbs) { ctx.save(); ctx.globalAlpha = c.life; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }

  // 绘制高奢精工 3D 成品金属/琉璃铸件（真 3D 挤出厚壁 + 4 款珠宝级雕塑细节 + 动态镜面扫光！）
  function drawCastMasterpiece(ctx, cx, cy, s, mt, moldId, heatGlow, tm) {
    ctx.save();
    ctx.translate(cx, cy);
    // 1. 底部立体浇铸厚侧壁（双层深浅挤出金属厚度！）
    ctx.save();
    ctx.translate(0, 10.5 * s);
    ctx.fillStyle = heatGlow > 0.3 ? mt.mid : mt.dark;
    traceMoldPath(ctx, moldId, s); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(0, 5.5 * s);
    ctx.fillStyle = heatGlow > 0.3 ? mt.molten : (mt.glass ? '#4C1D95' : mt.solid);
    traceMoldPath(ctx, moldId, s); ctx.fill();
    ctx.restore();

    // 2. 正面镜面金属 / 极光通透琉璃主表面
    const g = ctx.createLinearGradient(-56 * s, -44 * s, 56 * s, 46 * s);
    if (heatGlow > 0.25) {
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.38, mt.molten); g.addColorStop(0.78, mt.mid); g.addColorStop(1, mt.dark);
    } else if (mt.glass) {
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.22, '#67E8F9'); g.addColorStop(0.54, '#A855F7'); g.addColorStop(0.84, '#EC4899'); g.addColorStop(1, '#312E81');
    } else {
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.18, mt.hi); g.addColorStop(0.42, mt.solid); g.addColorStop(0.68, mt.hi); g.addColorStop(0.88, mt.solid); g.addColorStop(1, mt.dark);
    }
    ctx.fillStyle = g;
    traceMoldPath(ctx, moldId, s); ctx.fill();

    // 3. 珠宝级内部雕塑浮雕细节与镜面扫光
    ctx.save();
    traceMoldPath(ctx, moldId, s); ctx.clip();
    const engraveDark = mt.glass ? 'rgba(30, 14, 68, 0.56)' : 'rgba(72, 34, 6, 0.72)';
    const engraveHi = 'rgba(255, 255, 255, 0.82)';

    // 内部柔和厚边内凹立体受光
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)'; ctx.lineWidth = 5 * s;
    ctx.save(); ctx.translate(-2 * s, -2 * s); traceMoldPath(ctx, moldId, s); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = 'rgba(18, 8, 2, 0.24)'; ctx.lineWidth = 4.5 * s;
    ctx.save(); ctx.translate(2.2 * s, 2.6 * s); traceMoldPath(ctx, moldId, s); ctx.stroke(); ctx.restore();

    if (moldId === 'bar') {
      // 【瑞士银行级 3D 倒角铸造金条】：四面斜坡镜面反光 + 皇冠徽标 + 精雕钢印 + 编号铭文！
      // 上/左斜倒角受光高光面 + 下/右倒角暗面
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath(); ctx.moveTo(-54 * s, -28 * s); ctx.lineTo(54 * s, -28 * s); ctx.lineTo(43 * s, -19 * s); ctx.lineTo(-43 * s, -19 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath(); ctx.moveTo(-54 * s, -28 * s); ctx.lineTo(-43 * s, -19 * s); ctx.lineTo(-43 * s, 19 * s); ctx.lineTo(-54 * s, 28 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(20, 8, 2, 0.24)';
      ctx.beginPath(); ctx.moveTo(-54 * s, 28 * s); ctx.lineTo(-43 * s, 19 * s); ctx.lineTo(43 * s, 19 * s); ctx.lineTo(54 * s, 28 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(20, 8, 2, 0.16)';
      ctx.beginPath(); ctx.moveTo(54 * s, -28 * s); ctx.lineTo(54 * s, 28 * s); ctx.lineTo(43 * s, 19 * s); ctx.lineTo(43 * s, -19 * s); ctx.closePath(); ctx.fill();

      // 内台双线精雕边槽
      ctx.strokeStyle = engraveDark; ctx.lineWidth = 1.6 * s;
      ctx.beginPath(); ctx.roundRect(-43 * s, -19 * s, 86 * s, 38 * s, 6 * s); ctx.stroke();
      ctx.strokeStyle = engraveHi; ctx.lineWidth = 1.1 * s;
      ctx.beginPath(); ctx.roundRect(-41.5 * s, -17.5 * s, 83 * s, 35 * s, 5 * s); ctx.stroke();

      // 顶部迷你浮雕皇冠徽记
      ctx.fillStyle = engraveDark;
      ctx.beginPath();
      ctx.moveTo(-8 * s, -9.5 * s); ctx.lineTo(-10 * s, -15 * s); ctx.lineTo(-4 * s, -12 * s);
      ctx.lineTo(0, -16.5 * s); ctx.lineTo(4 * s, -12 * s); ctx.lineTo(10 * s, -15 * s); ctx.lineTo(8 * s, -9.5 * s);
      ctx.closePath(); ctx.fill();

      // 立体凹刻主铭文（先刻浅高光底，再压深凹影，呈真钢印感！）
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `bold ${Math.round(12.5 * s)}px sans-serif`;
      ctx.fillStyle = engraveHi; ctx.fillText(mt.stamp, 0.8 * s, 1.5 * s);
      ctx.fillStyle = engraveDark; ctx.fillText(mt.stamp, 0, 0.7 * s);

      // 下方成色与克重小铭文 + 限量钢印编号
      const subTxt = mt.glass ? 'FINE CRYSTAL · 100CT' : (fgMetal === 1 ? 'FINE SILVER · 1000g' : 'FINE GOLD · 1000g');
      ctx.font = `bold ${Math.round(6.6 * s)}px sans-serif`;
      ctx.fillStyle = engraveDark; ctx.fillText(subTxt, 0, 10.5 * s);
      ctx.font = `${Math.round(5.6 * s)}px monospace`;
      ctx.fillStyle = mt.glass ? 'rgba(255,255,255,0.82)' : 'rgba(92, 48, 8, 0.65)';
      ctx.fillText('№ 888666', 0, 16 * s);
    } else if (moldId === 'cat') {
      // 【超精致立体浮雕招财萌猫】：耳窝凹雕 / 额头虎纹 / 弯月笑眼 / 鼻嘴胡须 / 高举招财猫爪肉垫 / 红珐琅项圈金铃 / 抱「福」金币！
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';

      // 1. 双耳立体内耳窝凹雕（带红宝石/珠光微亮耳心）
      [[-1, -29, -37, -18, -26, -26, -18], [1, 29, -37, 18, -26, 26, -18]].forEach(([, x1, y1, x2, y2, x3, y3]) => {
        ctx.fillStyle = mt.glass ? 'rgba(255, 255, 255, 0.42)' : 'rgba(180, 72, 24, 0.36)';
        ctx.beginPath(); ctx.moveTo(x1 * s, y1 * s); ctx.lineTo(x2 * s, y2 * s); ctx.lineTo(x3 * s, y3 * s); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = engraveHi; ctx.lineWidth = 1.0 * s; ctx.stroke();
      });

      // 2. 额头三道萌趣浮雕小虎纹
      ctx.strokeStyle = engraveDark; ctx.lineWidth = 2.0 * s;
      ctx.beginPath();
      ctx.moveTo(0, -28 * s); ctx.lineTo(0, -21 * s);
      ctx.moveTo(-6 * s, -26.5 * s); ctx.lineTo(-4.5 * s, -21.5 * s);
      ctx.moveTo(6 * s, -26.5 * s); ctx.lineTo(4.5 * s, -21.5 * s);
      ctx.stroke();

      // 3. 喜庆招财弯月眯眯笑眼（双层立体雕线！）
      [[-13, -9], [13, -9]].forEach(([ex, ey]) => {
        ctx.strokeStyle = engraveHi; ctx.lineWidth = 2.6 * s;
        ctx.beginPath(); ctx.arc(ex * s, (ey + 1.2) * s, 6.2 * s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.strokeStyle = engraveDark; ctx.lineWidth = 2.3 * s;
        ctx.beginPath(); ctx.arc(ex * s, ey * s, 6.2 * s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      });

      // 4. 立体小猫鼻 + 经典 ω 微笑猫嘴 + 腮红圆窝 + 左右各 3 根细腻雕花胡须！
      ctx.fillStyle = mt.glass ? '#FFFFFF' : '#B91C1C';
      ctx.beginPath();
      ctx.moveTo(-3.2 * s, -4.5 * s); ctx.lineTo(3.2 * s, -4.5 * s); ctx.lineTo(0, -1.2 * s); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = engraveDark; ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.moveTo(0, -1.2 * s); ctx.lineTo(0, 1.5 * s);
      ctx.arc(-4.2 * s, 1.2 * s, 4.2 * s, 0, Math.PI * 0.88);
      ctx.moveTo(0, 1.2 * s);
      ctx.arc(4.2 * s, 1.2 * s, 4.2 * s, Math.PI * 0.12, Math.PI);
      ctx.stroke();
      // 柔和腮红高光小晕
      ctx.fillStyle = mt.glass ? 'rgba(244, 114, 182, 0.45)' : 'rgba(239, 68, 68, 0.28)';
      ctx.beginPath(); ctx.ellipse(-20 * s, -2 * s, 5.2 * s, 3.2 * s, 0, 0, Math.PI * 2); ctx.ellipse(20 * s, -2 * s, 5.2 * s, 3.2 * s, 0, 0, Math.PI * 2); ctx.fill();
      // 左右雕花猫胡须
      ctx.strokeStyle = engraveDark; ctx.lineWidth = 1.25 * s;
      [[-24, -5, -34, -7], [-25, -1, -35, -1], [-24, 3, -33, 5], [24, -5, 33, -7], [25, -1, 34, -1], [24, 3, 32, 5]].forEach(([x1, y1, x2, y2]) => {
        ctx.beginPath(); ctx.moveTo(x1 * s, y1 * s); ctx.lineTo(x2 * s, y2 * s); ctx.stroke();
      });

      // 5. 右侧高举的招财小猫爪（精雕 3 颗萌系小肉垫 + 爪纹！）
      ctx.fillStyle = mt.glass ? 'rgba(255, 255, 255, 0.65)' : 'rgba(180, 62, 24, 0.35)';
      ctx.beginPath(); ctx.ellipse(44 * s, -12 * s, 4.2 * s, 3.4 * s, 0.3, 0, Math.PI * 2); ctx.fill();
      [[41, -18], [45.5, -19.5], [49, -16]].forEach(([px, py]) => {
        ctx.beginPath(); ctx.arc(px * s, py * s, 1.8 * s, 0, Math.PI * 2); ctx.fill();
      });

      // 6. 脖颈喜庆绯红珐琅围巾项圈 + 立体雕花金铃铛！
      const colG = ctx.createLinearGradient(-28 * s, 8 * s, 28 * s, 14 * s);
      colG.addColorStop(0, mt.glass ? '#38BDF8' : '#991B1B');
      colG.addColorStop(0.5, mt.glass ? '#F472B6' : '#EF4444');
      colG.addColorStop(1, mt.glass ? '#6366F1' : '#991B1B');
      ctx.strokeStyle = colG; ctx.lineWidth = 5.5 * s;
      ctx.beginPath(); ctx.moveTo(-26 * s, 9 * s); ctx.quadraticCurveTo(0, 16 * s, 26 * s, 9 * s); ctx.stroke();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.78)'; ctx.lineWidth = 1.2 * s;
      ctx.beginPath(); ctx.moveTo(-25 * s, 7.2 * s); ctx.quadraticCurveTo(0, 14 * s, 25 * s, 7.2 * s); ctx.stroke();
      // 立体球面招财铃铛（带凹缝与镜面高光点！）
      const blG = ctx.createRadialGradient(-2.5 * s, 13.5 * s, 1 * s, 0, 16 * s, 8 * s);
      blG.addColorStop(0, '#FFFFFF'); blG.addColorStop(0.4, '#FEF08A'); blG.addColorStop(1, '#B45309');
      ctx.fillStyle = blG; ctx.beginPath(); ctx.arc(0, 16 * s, 6.8 * s, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = engraveDark; ctx.lineWidth = 1.2 * s; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4.8 * s, 17.5 * s); ctx.lineTo(4.8 * s, 17.5 * s); ctx.stroke();
      ctx.fillStyle = engraveDark; ctx.beginPath(); ctx.arc(0, 17.5 * s, 1.5 * s, 0, Math.PI * 2); ctx.fill();

      // 7. 胸前双爪环抱的立体招财「福」字椭圆金币（小判金）！
      ctx.fillStyle = mt.glass ? 'rgba(255,255,255,0.28)' : 'rgba(254, 249, 195, 0.35)';
      ctx.strokeStyle = engraveDark; ctx.lineWidth = 1.6 * s;
      ctx.beginPath(); ctx.ellipse(0, 32.5 * s, 17 * s, 10.2 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = engraveHi; ctx.lineWidth = 0.9 * s;
      ctx.beginPath(); ctx.ellipse(0, 32.5 * s, 14 * s, 7.6 * s, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = engraveDark; ctx.font = `bold ${Math.round(11 * s)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('福', 0, 32.8 * s);
      // 左侧扶着金币的小左爪轮廓
      ctx.fillStyle = mt.glass ? 'rgba(255,255,255,0.45)' : mt.hi;
      ctx.strokeStyle = engraveDark; ctx.lineWidth = 1.2 * s;
      ctx.beginPath(); ctx.ellipse(-20 * s, 30 * s, 6.5 * s, 4.8 * s, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (moldId === 'crown') {
      // 【帝国珠宝级 3D 王冠】：顶珠徽饰 + 雕刻拱肋 + 双珍珠链戒带 + 多切面红蓝宝石镶嵌！
      // 1. 冠身拱形立体雕刻脊线与卷草暗纹
      ctx.strokeStyle = engraveHi; ctx.lineWidth = 1.8 * s;
      ctx.beginPath(); ctx.moveTo(0, -34 * s); ctx.lineTo(0, 14 * s); ctx.stroke();
      ctx.strokeStyle = engraveDark; ctx.lineWidth = 1.4 * s;
      ctx.beginPath(); ctx.moveTo(-24 * s, 0); ctx.quadraticCurveTo(-18 * s, 12 * s, -12 * s, 15 * s);
      ctx.moveTo(24 * s, 0); ctx.quadraticCurveTo(18 * s, 12 * s, 12 * s, 15 * s); ctx.stroke();

      // 2. 冠底双层戒带 + 11 颗精雕连珠珍珠！
      ctx.fillStyle = 'rgba(20, 8, 2, 0.16)';
      ctx.beginPath(); ctx.moveTo(-47 * s, 16 * s); ctx.quadraticCurveTo(0, 24 * s, 47 * s, 16 * s);
      ctx.lineTo(46 * s, 28 * s); ctx.quadraticCurveTo(0, 36 * s, -46 * s, 28 * s); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = engraveHi; ctx.lineWidth = 1.5 * s;
      ctx.beginPath(); ctx.moveTo(-47 * s, 16 * s); ctx.quadraticCurveTo(0, 24 * s, 47 * s, 16 * s); ctx.stroke();
      for (let i = -5; i <= 5; i++) {
        const px = i * 8.2 * s, py = (23.5 - Math.abs(i) * 0.48) * s;
        ctx.fillStyle = engraveDark; ctx.beginPath(); ctx.arc(px + 0.6 * s, py + 0.8 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFBEB'; ctx.beginPath(); ctx.arc(px, py, 2.0 * s, 0, Math.PI * 2); ctx.fill();
      }

      // 3. 中央八角切割皇家红宝石（或极光钻）+ 金属爪镶框！
      const drawGem = (gx, gy, rx, ry, cHi, cMid, cDark) => {
        ctx.save(); ctx.translate(gx, gy);
        ctx.strokeStyle = engraveDark; ctx.lineWidth = 2.6 * s;
        ctx.beginPath(); ctx.moveTo(0, -ry); ctx.lineTo(rx, 0); ctx.lineTo(0, ry); ctx.lineTo(-rx, 0); ctx.closePath(); ctx.stroke();
        const gg = ctx.createRadialGradient(-rx * 0.25, -ry * 0.25, 1, 0, 0, ry);
        gg.addColorStop(0, cHi); gg.addColorStop(0.5, cMid); gg.addColorStop(1, cDark);
        ctx.fillStyle = gg; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 1.0 * s; ctx.stroke();
        // 宝石内部亮切面
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath(); ctx.moveTo(0, -ry * 0.55); ctx.lineTo(rx * 0.35, -ry * 0.1); ctx.lineTo(-rx * 0.15, -ry * 0.15); ctx.closePath(); ctx.fill();
        ctx.restore();
      };
      drawGem(0, 1 * s, 9.5 * s, 13 * s, '#FFE4E6', mt.glass ? '#38BDF8' : '#E11D48', mt.glass ? '#1E3A8A' : '#881337');
      drawGem(-28 * s, 6 * s, 6.2 * s, 7.5 * s, '#E0F2FE', '#0EA5E9', '#075985');
      drawGem(28 * s, 6 * s, 6.2 * s, 7.5 * s, '#E0F2FE', '#0EA5E9', '#075985');
    } else {
      // 【14 切面高级珠宝心形切割钻】：真台面 + 14 个独立明暗折射冠部切面 + 火彩光斑！
      const ctr = [0, 4 * s];
      const ringInner = [
        [0, -9 * s], [15 * s, -22 * s], [30 * s, -12 * s], [25 * s, 9 * s],
        [0, 26 * s], [-25 * s, 9 * s], [-30 * s, -12 * s], [-15 * s, -22 * s],
      ];
      const ringOuter = [
        [0, -16 * s], [23 * s, -38 * s], [51 * s, -16 * s], [40 * s, 16 * s],
        [0, 44 * s], [-40 * s, 16 * s], [-51 * s, -16 * s], [-23 * s, -38 * s],
      ];
      // 外圈 8 块梯形/三角冠面交替明暗折射！
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8;
        const lum = [0.36, -0.14, 0.24, -0.26, -0.20, 0.18, 0.42, 0.28][i];
        ctx.fillStyle = lum >= 0 ? `rgba(255, 255, 255, ${lum})` : `rgba(18, 8, 36, ${-lum})`;
        ctx.beginPath();
        ctx.moveTo(ringInner[i][0], ringInner[i][1]);
        ctx.lineTo(ringOuter[i][0], ringOuter[i][1]);
        ctx.lineTo(ringOuter[j][0], ringOuter[j][1]);
        ctx.lineTo(ringInner[j][0], ringInner[j][1]);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.56)'; ctx.lineWidth = 1.2 * s; ctx.stroke();
      }
      // 内部 8 块星形台面小切面
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8;
        const lum = i % 2 === 0 ? 0.28 : -0.10;
        ctx.fillStyle = lum >= 0 ? `rgba(255, 255, 255, ${lum})` : `rgba(24, 12, 42, ${-lum})`;
        ctx.beginPath();
        ctx.moveTo(ctr[0], ctr[1]);
        ctx.lineTo(ringInner[i][0], ringInner[i][1]);
        ctx.lineTo(ringInner[j][0], ringInner[j][1]);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)'; ctx.lineWidth = 1.1 * s; ctx.stroke();
      }
      // 顶部宝石火彩璀璨星闪点
      [[-14 * s, -16 * s, 5.5 * s], [16 * s, -8 * s, 4.2 * s]].forEach(([fx, fy, fr]) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(fx, fy - fr); ctx.lineTo(fx + fr * 0.24, fy - fr * 0.24); ctx.lineTo(fx + fr, fy);
        ctx.lineTo(fx + fr * 0.24, fy + fr * 0.24); ctx.lineTo(fx, fy + fr); ctx.lineTo(fx - fr * 0.24, fy + fr * 0.24);
        ctx.lineTo(fx - fr, fy); ctx.lineTo(fx - fr * 0.24, fy - fr * 0.24); ctx.closePath(); ctx.fill();
      });
    }

    // 动态流光扫掠高光带（最后叠加在浮雕上，质感爆棚！）
    const sweepX = ((tm * 95) % 240) - 120;
    const swG = ctx.createLinearGradient(sweepX - 24, -50, sweepX + 24, 50);
    swG.addColorStop(0, 'rgba(255,255,255,0)');
    swG.addColorStop(0.5, 'rgba(255,255,255,0.46)');
    swG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = swG; ctx.fillRect(-72 * s, -54 * s, 144 * s, 108 * s);
    ctx.restore();

    // 4. 锐利亮白倒角边脊 + 王冠三峰立体顶珠（超出轮廓线外缘更显霸气！）
    ctx.strokeStyle = heatGlow > 0.25 ? '#FFFFFF' : 'rgba(255,255,255,0.82)';
    ctx.lineWidth = 2.2;
    traceMoldPath(ctx, moldId, s); ctx.stroke();
    if (moldId === 'crown') {
      [[-54 * s, -23 * s, 4.4 * s], [0, -42 * s, 5.8 * s], [54 * s, -23 * s, 4.4 * s]].forEach(([ox, oy, or]) => {
        const og = ctx.createRadialGradient(ox - or * 0.3, oy - or * 0.3, 0.5, ox, oy, or);
        og.addColorStop(0, '#FFFFFF'); og.addColorStop(0.45, mt.hi); og.addColorStop(1, mt.dark);
        ctx.fillStyle = og; ctx.beginPath(); ctx.arc(ox, oy, or, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1; ctx.stroke();
      });
    }
    ctx.restore();
  }

  function drawForge(ctx) {
    const mt = METALS[fgMetal], md = MOLDS[fgMold];
    const tm = performance.now() / 1000;
    // 1. 耐火砖 & 玄武岩锻造工坊实景工作台（上下全屏无缝延伸！）
    ctx.fillStyle = '#120A08'; ctx.fillRect(0, -24, W, H + 104);
    ctx.drawImage(getForgeTexture(), 0, -90, W, H + 260);

    // 顶部进度与步骤提示胶囊
    const statusTxt = fgPhase === 'done'
      ? `✨ 铸造完成：${mt.name}·${md.name}（轻点抛光 · 已造 ${fgForged} 件）`
      : (fgPhase === 'quench'
        ? `💧 滋滋淬火降温中 ${Math.round(fgCool * 100)}%…`
        : (fgPhase === 'pour'
          ? `🔥 倒入「${md.name}」模具：${Math.round(fgFill * 100)}%（按住或点下方按钮）`
          : `🔥 ${mt.name} · 炉温 ${Math.round(35 + fgTemp * (mt.maxTemp - 35))}°C (${Math.round(fgTemp * 100)}%)`));
    ctx.fillStyle = 'rgba(15, 12, 18, 0.78)'; ctx.beginPath(); ctx.roundRect(W * 0.5 - 156, 88, 312, 32, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.42)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = (fgPhase === 'done' || fgTemp >= 1) ? '#FDE047' : '#FED7AA';
    ctx.font = 'bold 11.5px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(statusTxt, W * 0.5, 104);

    if (fgPhase === 'done') {
      // 成品居中展示台（天鹅绒锻造展示座 + 立体 3D 成品 + 扫光 + 抛光星芒！）
      const cx = W * 0.5, cy = H * 0.47;
      const halo = ctx.createRadialGradient(cx, cy, 12, cx, cy, 155);
      halo.addColorStop(0, mt.molten); halo.addColorStop(0.45, mt.glow); halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, 155, 0, Math.PI * 2); ctx.fill();
      // 奢华黑曜天鹅绒金边展台底座
      ctx.fillStyle = 'rgba(0,0,0,0.58)'; ctx.beginPath(); ctx.ellipse(cx, cy + 72, 126, 38, 0, 0, Math.PI * 2); ctx.fill();
      const baseG = ctx.createLinearGradient(cx - 118, cy + 44, cx + 118, cy + 76);
      baseG.addColorStop(0, '#52525B'); baseG.addColorStop(0.5, '#27272A'); baseG.addColorStop(1, '#18181B');
      ctx.fillStyle = baseG; ctx.beginPath(); ctx.ellipse(cx, cy + 62, 118, 33, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.42)'; ctx.lineWidth = 1.8; ctx.stroke();
      const velG = ctx.createRadialGradient(cx, cy + 56, 8, cx, cy + 60, 102);
      velG.addColorStop(0, '#3F1D2B'); velG.addColorStop(1, '#180B12');
      ctx.fillStyle = velG; ctx.beginPath(); ctx.ellipse(cx, cy + 60, 102, 24, 0, 0, Math.PI * 2); ctx.fill();

      drawCastMasterpiece(ctx, cx, cy - 10, 1.56, mt, md.id, 0, tm);
      ctx.fillStyle = '#FEF9C3'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`✨ ${mt.name} · ${md.name} ✨`, cx, cy + 116);

      for (const gl of fgGlints) {
        ctx.save(); ctx.globalAlpha = gl.life; ctx.fillStyle = '#FFFFFF';
        const r = gl.r;
        ctx.beginPath();
        ctx.moveTo(gl.x, gl.y - r); ctx.lineTo(gl.x + r * 0.25, gl.y - r * 0.25); ctx.lineTo(gl.x + r, gl.y);
        ctx.lineTo(gl.x + r * 0.25, gl.y + r * 0.25); ctx.lineTo(gl.x, gl.y + r); ctx.lineTo(gl.x - r * 0.25, gl.y + r * 0.25);
        ctx.lineTo(gl.x - r, gl.y); ctx.lineTo(gl.x - r * 0.25, gl.y - r * 0.25); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      return;
    }

    const crBaseX = W * 0.31, crBaseY = H * 0.36;
    const mdX = W * 0.60, mdY = H * 0.59;

    // 2. 左上方：红热炭火耐火炉盘（炭块余烬呼吸闪烁！）
    const glowPower = 0.30 + fgTemp * 0.55 + (fgTorch.active ? 0.22 : 0);
    const fireHalo = ctx.createRadialGradient(crBaseX, crBaseY + 18, 20, crBaseX, crBaseY + 18, 138);
    fireHalo.addColorStop(0, `rgba(249, 115, 22, ${0.58 * glowPower})`);
    fireHalo.addColorStop(0.55, `rgba(220, 38, 38, ${0.26 * glowPower})`);
    fireHalo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fireHalo; ctx.beginPath(); ctx.arc(crBaseX, crBaseY + 18, 138, 0, Math.PI * 2); ctx.fill();
    // 铸铁炉圈与红炭
    ctx.fillStyle = '#18181B'; ctx.beginPath(); ctx.ellipse(crBaseX, crBaseY + 34, 88, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#52525B'; ctx.lineWidth = 4; ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, pulse = 0.6 + 0.4 * Math.sin(tm * 5 + i * 1.7);
      ctx.fillStyle = `rgba(249, 115, 22, ${0.42 * pulse * glowPower})`;
      ctx.beginPath(); ctx.ellipse(crBaseX + Math.cos(a) * 56, crBaseY + 32 + Math.sin(a) * 22, 12, 6, a, 0, Math.PI * 2); ctx.fill();
    }

    // 3. 右下方：厚重 3D 倒角黑铸铁开顶模具（带四角定位销 + 立体凹陷型腔 + 实时注入发光熔融金属！）
    ctx.save();
    ctx.translate(mdX, mdY);
    // 铸铁模具接地重阴影
    ctx.fillStyle = 'rgba(0,0,0,0.58)'; ctx.beginPath(); ctx.roundRect(-94, -56, 194, 132, 18); ctx.fill();
    // 铸铁厚前立面（3D 高度！）
    const mFront = ctx.createLinearGradient(-92, 0, 92, 0);
    mFront.addColorStop(0, '#3F3F46'); mFront.addColorStop(0.5, '#27272A'); mFront.addColorStop(1, '#18181B');
    ctx.fillStyle = mFront; ctx.beginPath(); ctx.roundRect(-92, -48, 184, 120, 16); ctx.fill();
    // 铸铁磨砂顶面台板
    const mTop = ctx.createLinearGradient(-92, -62, 92, 54);
    mTop.addColorStop(0, '#64748B'); mTop.addColorStop(0.35, '#475569'); mTop.addColorStop(1, '#1E293B');
    ctx.fillStyle = mTop; ctx.beginPath(); ctx.roundRect(-92, -62, 184, 114, 16); ctx.fill();
    ctx.strokeStyle = fgFill > 0.05 ? `rgba(251, 146, 60, ${0.35 + fgFill * 0.5})` : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2; ctx.stroke();
    // 四角工业定位铆钉
    [[-78, -48], [78, -48], [-78, 38], [78, 38]].forEach(([px, py]) => {
      ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#94A3B8'; ctx.beginPath(); ctx.arc(px - 1, py - 1, 2.2, 0, Math.PI * 2); ctx.fill();
    });

    // 深邃凹陷的 3D 模具型腔（左上深影壁 + 右下受光斜坡！）
    ctx.save();
    ctx.translate(0, -4);
    ctx.fillStyle = '#09090B';
    traceMoldPath(ctx, md.id, 1.05); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2; ctx.stroke();

    // 实时注入模具的滚烫熔融液 / 淬火冷却成型！
    if (fgFill > 0.01) {
      ctx.save();
      traceMoldPath(ctx, md.id, 1.0); ctx.clip();
      const coolGlow = fgPhase === 'quench' ? Math.max(0, 1 - fgCool) : 1;
      const fillH = 92 * fgFill;
      const fillTopY = 44 - fillH;
      if (coolGlow > 0.2) {
        const lg = ctx.createRadialGradient(0, fillTopY + fillH * 0.45, 6, 0, 0, 74);
        lg.addColorStop(0, '#FFFFFF');
        lg.addColorStop(0.38, mt.molten);
        lg.addColorStop(0.75, mt.mid);
        lg.addColorStop(1, mt.dark);
        ctx.fillStyle = lg;
        ctx.fillRect(-68, fillTopY, 136, fillH + 10);
        // 液面沸腾对流亮波纹
        ctx.fillStyle = 'rgba(255,255,255,0.52)';
        ctx.beginPath(); ctx.ellipse(Math.sin(tm * 7) * 6, fillTopY + 5, 36 * fgFill, 5, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        drawCastMasterpiece(ctx, 0, 0, 1.0, mt, md.id, coolGlow, tm);
      }
      ctx.restore();
      // 发光液面照亮铸铁型腔内壁的橙红辉光
      const mGlow = ctx.createRadialGradient(0, 0, 12, 0, 0, 86);
      const glowAlpha = (fgPhase === 'quench' ? (1 - fgCool) : 1) * fgFill * 0.45;
      mGlow.addColorStop(0, mt.glass ? `rgba(103,232,249,${glowAlpha})` : `rgba(251,146,60,${glowAlpha})`);
      mGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mGlow; ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.fill();
    } else {
      // 空模具标签提示
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(md.name, 0, 2);
    }
    ctx.restore();
    ctx.restore();

    // 4. 3D 带导流嘴石墨坩埚（倾斜倒模时由锻造钢钳抬起并向右倾斜倾倒！）
    const crX = crBaseX + fgTilt * (mdX - crBaseX - 88);
    const crY = crBaseY - fgTilt * 36;
    const tiltAng = fgTilt * 0.72;
    const spoutLocalX = 68, spoutLocalY = -12;
    const spoutWorldX = crX + spoutLocalX * Math.cos(tiltAng) - spoutLocalY * Math.sin(tiltAng);
    const spoutWorldY = crY + spoutLocalX * Math.sin(tiltAng) + spoutLocalY * Math.cos(tiltAng);

    // 4a. 正在倾倒的炽热发光金属/琉璃抛物线液流（从导流嘴精准灌入铸铁模具中心！）
    if (fgPhase === 'pour' && fgTilt > 0.42 && fgFill < 0.99) {
      const targetX = mdX - 4, targetY = mdY - 6;
      const ctrlX = spoutWorldX + (targetX - spoutWorldX) * 0.65, ctrlY = spoutWorldY + 12;
      ctx.save();
      ctx.lineCap = 'round';
      // 外层炽热光晕流
      ctx.strokeStyle = mt.glass ? 'rgba(103, 232, 249, 0.48)' : 'rgba(249, 115, 22, 0.52)';
      ctx.lineWidth = 22 + Math.sin(tm * 32) * 2.5;
      ctx.beginPath(); ctx.moveTo(spoutWorldX, spoutWorldY); ctx.quadraticCurveTo(ctrlX, ctrlY, targetX, targetY); ctx.stroke();
      // 中层金/银/琉璃熔液主柱
      ctx.strokeStyle = mt.molten;
      ctx.lineWidth = 10.5 + Math.sin(tm * 26) * 1.4;
      ctx.beginPath(); ctx.moveTo(spoutWorldX, spoutWorldY); ctx.quadraticCurveTo(ctrlX, ctrlY, targetX, targetY); ctx.stroke();
      // 中心白热高光流心
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(spoutWorldX, spoutWorldY); ctx.quadraticCurveTo(ctrlX, ctrlY, targetX, targetY); ctx.stroke();
      // 落点飞溅发光水花圈
      const spG = ctx.createRadialGradient(targetX, targetY, 2, targetX, targetY, 26);
      spG.addColorStop(0, '#FFFFFF'); spG.addColorStop(0.5, mt.molten); spG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = spG; ctx.beginPath(); ctx.arc(targetX, targetY, 26, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 4b. 3D 锥台形带肋纹石墨坩埚 + 铁匠长柄夹钳！
    ctx.save();
    ctx.translate(crX, crY);
    ctx.rotate(tiltAng);
    // 左侧锻造铁匠夹钳手柄
    const tongG = ctx.createLinearGradient(-120, -8, -50, 8);
    tongG.addColorStop(0, '#475569'); tongG.addColorStop(0.5, '#94A3B8'); tongG.addColorStop(1, '#334155');
    ctx.strokeStyle = tongG; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-125, -16); ctx.lineTo(-56, -4); ctx.moveTo(-125, 4); ctx.lineTo(-56, 6); ctx.stroke();
    // 坩埚立体锥台外壁（厚石墨陶瓷金属感 + 底部热红爬升！）
    const bodyG = ctx.createLinearGradient(-64, 0, 64, 0);
    bodyG.addColorStop(0, '#52525B'); bodyG.addColorStop(0.32, '#27272A'); bodyG.addColorStop(0.75, '#18181B'); bodyG.addColorStop(1, '#3F3F46');
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.moveTo(-64, -12); ctx.lineTo(-48, 38); ctx.quadraticCurveTo(0, 52, 48, 38); ctx.lineTo(64, -12);
    ctx.closePath(); ctx.fill();
    // 外壁受热暗红辉光
    if (fgTemp > 0.25) {
      const heatW = ctx.createLinearGradient(0, 44, 0, -8);
      heatW.addColorStop(0, `rgba(234, 88, 12, ${0.65 * fgTemp})`); heatW.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = heatW; ctx.fill();
    }
    // 坩埚顶沿厚倒角 + 右侧突出 V 形倒液导流嘴！
    const rimG = ctx.createLinearGradient(-66, -34, 72, 16);
    rimG.addColorStop(0, '#71717A'); rimG.addColorStop(0.5, '#3F3F46'); rimG.addColorStop(1, '#18181B');
    ctx.fillStyle = rimG;
    ctx.beginPath();
    ctx.ellipse(0, -12, 66, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    // 导流嘴 V 形突出耳（无缝融合于坩埚厚唇！）
    ctx.beginPath(); ctx.moveTo(52, -21); ctx.lineTo(75, -12); ctx.lineTo(52, -3); ctx.fill();
    ctx.strokeStyle = `rgba(251, 146, 60, ${0.24 + fgTemp * 0.62})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(54, -20); ctx.lineTo(75, -12); ctx.lineTo(54, -4); ctx.stroke();

    // 坩埚深邃内腔
    ctx.fillStyle = fgTemp > 0.3 ? `rgba(140, 36, 10, ${0.4 + fgTemp * 0.5})` : '#0B0A0E';
    ctx.beginPath(); ctx.ellipse(0, -12, 54, 24, 0, 0, Math.PI * 2); ctx.fill();

    // 坩埚内熔融池（随倒出量 fgFill 减少而液面下降！）
    const remLiquid = Math.max(0, 1 - fgFill * 0.92);
    if (fgTemp > 0.08 && remLiquid > 0.04) {
      const rx = (18 + fgTemp * 34) * Math.sqrt(remLiquid);
      const ry = rx * 0.44;
      const mg = ctx.createRadialGradient(-4, -12, 3, 0, -12, rx);
      mg.addColorStop(0, fgTemp > 0.45 ? '#FFFFFF' : mt.molten);
      mg.addColorStop(0.45, mt.molten); mg.addColorStop(0.8, mt.mid); mg.addColorStop(1, mt.dark);
      ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(fgTilt * 14, -12, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    }
    // 未完全熔化的立体多面体原矿/碎琉璃
    if (fgTemp < 0.94 && fgPhase === 'melt') {
      const meltShrink = Math.max(0.18, 1 - fgTemp * 0.82);
      for (let idx = 0; idx < ORE_CHUNKS.length; idx++) {
        const ch = ORE_CHUNKS[idx];
        ctx.save();
        ctx.translate(ch.ox * meltShrink, -12 + ch.oy * 0.55 * meltShrink);
        ctx.rotate(ch.rot);
        ctx.scale(ch.sc * 0.72 * meltShrink, ch.sc * 0.72 * meltShrink);
        const cg = ctx.createLinearGradient(-16, -14, 16, 14);
        if (mt.glass) {
          cg.addColorStop(0, idx % 2 === 0 ? '#A5F3FC' : '#F5D0FE');
          cg.addColorStop(0.5, idx % 2 === 0 ? '#8B5CF6' : '#06B6D4');
          cg.addColorStop(1, '#3B0764');
        } else {
          cg.addColorStop(0, fgTemp > 0.35 ? '#FFFFFF' : mt.hi);
          cg.addColorStop(0.48, mt.solid); cg.addColorStop(1, mt.dark);
        }
        ctx.fillStyle = cg;
        ctx.beginPath(); ch.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.38)';
        ctx.beginPath(); ctx.moveTo(ch.pts[0][0], ch.pts[0][1]); ctx.lineTo(ch.pts[1][0], ch.pts[1][1]); ctx.lineTo(ch.pts[2][0], ch.pts[2][1]); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();

    // 5. 精致 3D 黄铜工业喷枪（仅熔炼阶段显示！）
    if (fgPhase === 'melt') {
      const tx = fgTorch.active ? fgTorch.x : (crBaseX + 108);
      const ty = fgTorch.active ? fgTorch.y : (crBaseY - 76);
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(fgTorch.active ? 0.56 : 0.78);
      if (fgTorch.active) {
        const flick = 0.92 + Math.sin(tm * 42) * 0.1;
        const outer = ctx.createRadialGradient(0, 40, 6, 0, 50, 62 * flick);
        outer.addColorStop(0, 'rgba(255,255,255,0.96)');
        outer.addColorStop(0.3, 'rgba(56, 189, 248, 0.86)');
        outer.addColorStop(0.65, 'rgba(37, 99, 235, 0.42)');
        outer.addColorStop(1, 'rgba(37, 99, 235, 0)');
        ctx.fillStyle = outer; ctx.beginPath(); ctx.ellipse(0, 46, 30 * flick, 58 * flick, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#E0F2FE'; ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(0, 54 * flick); ctx.lineTo(6, 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-3.5, 4); ctx.lineTo(0, 32 * flick); ctx.lineTo(3.5, 4); ctx.closePath(); ctx.fill();
      }
      const nozG = ctx.createLinearGradient(-8, 0, 8, 0);
      nozG.addColorStop(0, '#92400E'); nozG.addColorStop(0.45, '#FDE68A'); nozG.addColorStop(1, '#78350F');
      ctx.fillStyle = nozG; ctx.beginPath(); ctx.roundRect(-7.5, -14, 15, 18, 3); ctx.fill();
      const tubeG = ctx.createLinearGradient(-6, 0, 6, 0);
      tubeG.addColorStop(0, '#64748B'); tubeG.addColorStop(0.4, '#F1F5F9'); tubeG.addColorStop(1, '#334155');
      ctx.fillStyle = tubeG; ctx.beginPath(); ctx.roundRect(-6, -54, 12, 42, 3); ctx.fill();
      ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.roundRect(-9.5, -84, 19, 32, 6); ctx.fill();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();
    }

    for (const p of fgSparks) { ctx.save(); ctx.globalAlpha = p.life; ctx.fillStyle = p.col || '#FDE047'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    for (const s of fgSteam) { ctx.save(); ctx.globalAlpha = s.life * 0.68; ctx.fillStyle = '#F8FAFC'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }

  // 绘制 3D 切面八角火漆蜡粒
  function drawWaxBead(ctx, x, y, r, wc, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    // 底部厚壁阴影
    ctx.fillStyle = wc.rim;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.39;
      const px = Math.cos(a) * r, py = Math.sin(a) * r * 0.85 + 2.4;
      k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    // 顶部切面本体
    const bg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
    bg.addColorStop(0, wc.hi); bg.addColorStop(0.45, wc.mid); bg.addColorStop(1, wc.col);
    ctx.fillStyle = bg;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.39;
      const px = Math.cos(a) * r, py = Math.sin(a) * r * 0.85;
      k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    // 内凹压纹高光面
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.28, r * 0.28, r * 0.14, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 绘制大理石流纹融蜡（支持多色蜡粒自动混合旋转丝纹 + 24K 碎金箔！）
  function drawMarbledWaxFill(ctx, r, swirlAngle, showFoil) {
    const uniqCols = [];
    for (const b of wxBeads) if (!uniqCols.includes(b.ci)) uniqCols.push(b.ci);
    if (!uniqCols.length) uniqCols.push(wxCol);
    const baseC = WAX_COLS[uniqCols[0]];

    const baseG = ctx.createRadialGradient(-r * 0.28, -r * 0.32, r * 0.08, 0, 0, r * 1.05);
    baseG.addColorStop(0, baseC.hi);
    baseG.addColorStop(0.38, baseC.mid);
    baseG.addColorStop(0.82, baseC.col);
    baseG.addColorStop(1, baseC.rim);
    ctx.fillStyle = baseG;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.16, 0, Math.PI * 2); ctx.fill();

    // 珠光流心大理石漩涡丝纹（单色也有细腻珠光缎面纹，多色则呈惊艳大理石拉丝！）
    ctx.save();
    ctx.rotate(swirlAngle);
    const secC = WAX_COLS[uniqCols[1] !== undefined ? uniqCols[1] : uniqCols[0]];
    const triC = WAX_COLS[uniqCols[2] !== undefined ? uniqCols[2] : (uniqCols[1] !== undefined ? uniqCols[1] : uniqCols[0])];
    const ribbons = [
      { col: uniqCols.length >= 2 ? secC.mid : baseC.hi, a: 0.42, lw: r * 0.22, ph: 0 },
      { col: uniqCols.length >= 2 ? secC.hi : baseC.pearl, a: 0.30, lw: r * 0.10, ph: 0.35 },
      { col: uniqCols.length >= 3 ? triC.mid : baseC.pearl, a: 0.26, lw: r * 0.14, ph: 2.2 },
    ];
    for (const rb of ribbons) {
      ctx.save();
      ctx.globalAlpha = rb.a;
      ctx.strokeStyle = rb.col;
      ctx.lineWidth = rb.lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let t = 0; t <= 24; t++) {
        const f = t / 24;
        const ang = rb.ph + f * Math.PI * 2.4;
        const rad = f * r * 0.94;
        const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
        t ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 嵌在蜡液里的 24K 闪烁碎金箔！
    if (showFoil) {
      for (const fl of wxFoilFlakes) {
        const fx = Math.cos(fl.a + swirlAngle * 0.3) * r * fl.d;
        const fy = Math.sin(fl.a + swirlAngle * 0.3) * r * fl.d;
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(fl.rot + swirlAngle * 0.3);
        const fg = ctx.createLinearGradient(-fl.w, 0, fl.w, 0);
        fg.addColorStop(0, '#FEF08A'); fg.addColorStop(0.5, '#F59E0B'); fg.addColorStop(1, '#FFFBEB');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(-fl.w * 0.5, -fl.h * 0.4); ctx.lineTo(fl.w * 0.5, -fl.h * 0.2);
        ctx.lineTo(fl.w * 0.3, fl.h * 0.5); ctx.lineTo(-fl.w * 0.4, fl.h * 0.3);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
  }

  // 4 款精雕 3D 浮雕火漆图案矢量雕刻（非普通文字 Emoji，带外圈珍珠珠边 + 巴洛克立体雕刻！）
  function traceWaxReliefArt(ctx, stampId, R, strokeCol, fillCol) {
    ctx.save();
    ctx.strokeStyle = strokeCol;
    ctx.fillStyle = fillCol;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 外圈复古双细线 + 24 颗立体雕花连珠珍珠边！
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.96, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.81, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(Math.cos(a) * R * 0.885, Math.sin(a) * R * 0.885, 1.75, 0, Math.PI * 2); ctx.fill();
    }

    if (stampId === 'rose') {
      // 【巴洛克立体玫瑰】：下托双叶 + 5 枚外层花瓣 + 4 枚内层卷瓣 + 旋涡花蕊
      [-1, 1].forEach(side => {
        ctx.save(); ctx.translate(side * R * 0.28, R * 0.42); ctx.rotate(side * 0.48);
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.quadraticCurveTo(side * R * 0.22, -R * 0.14, side * R * 0.34, R * 0.04);
        ctx.quadraticCurveTo(side * R * 0.16, R * 0.16, 0, 0); ctx.fill();
        ctx.restore();
      });
      // 花茎
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, R * 0.24); ctx.quadraticCurveTo(R * 0.06, R * 0.48, -R * 0.04, R * 0.66); ctx.stroke();
      // 外层 5 枚饱满弧瓣
      ctx.save(); ctx.translate(0, -R * 0.08);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI * 0.5;
        ctx.save(); ctx.rotate(a);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-R * 0.16, -R * 0.14);
        ctx.bezierCurveTo(-R * 0.26, -R * 0.46, R * 0.26, -R * 0.46, R * 0.16, -R * 0.14);
        ctx.stroke();
        ctx.restore();
      }
      // 中层 4 枚卷瓣 + 螺旋花心
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.35;
        ctx.save(); ctx.rotate(a);
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.arc(0, -R * 0.13, R * 0.15, Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
        ctx.restore();
      }
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      for (let t = 0; t <= 18; t++) {
        const f = t / 18, a = f * Math.PI * 3.1, rad = f * R * 0.17;
        t ? ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : ctx.moveTo(0, 0);
      }
      ctx.stroke();
      ctx.restore();
    } else if (stampId === 'paw') {
      // 【招财圆润猫爪】：立体爱心主肉垫 + 4 颗歪头圆滚肉球 + 底部细蝶结
      ctx.beginPath();
      ctx.moveTo(0, R * 0.42);
      ctx.bezierCurveTo(-R * 0.42, R * 0.44, -R * 0.38, -R * 0.06, 0, R * 0.06);
      ctx.bezierCurveTo(R * 0.38, -R * 0.06, R * 0.42, R * 0.44, 0, R * 0.42);
      ctx.closePath(); ctx.fill();
      const toes = [[-0.36, -0.10, -0.35, 0.13, 0.17], [-0.14, -0.34, -0.14, 0.135, 0.18], [0.14, -0.34, 0.14, 0.135, 0.18], [0.36, -0.10, 0.35, 0.13, 0.17]];
      toes.forEach(([tx, ty, rot, rx, ry]) => {
        ctx.save(); ctx.translate(tx * R, ty * R); ctx.rotate(rot);
        ctx.beginPath(); ctx.ellipse(0, 0, rx * R, ry * R, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      // 左右小星点缀
      [[-0.52, 0.24], [0.52, 0.24]].forEach(([sx, sy]) => {
        ctx.beginPath(); ctx.arc(sx * R, sy * R, 2.4, 0, Math.PI * 2); ctx.fill();
      });
    } else if (stampId === 'crown') {
      // 【皇家巴洛克王冠】：5 尖镂空冠身 + 冠顶宝珠 + 菱形宝石戒带 + 两侧月桂枝！
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-R * 0.42, R * 0.26);
      ctx.lineTo(-R * 0.50, -R * 0.22);
      ctx.lineTo(-R * 0.24, R * 0.02);
      ctx.lineTo(0, -R * 0.40);
      ctx.lineTo(R * 0.24, R * 0.02);
      ctx.lineTo(R * 0.50, -R * 0.22);
      ctx.lineTo(R * 0.42, R * 0.26);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // 冠顶三颗皇家宝珠
      [[-0.50, -0.27, 3.6], [0, -0.46, 4.5], [0.50, -0.27, 3.6]].forEach(([bx, by, br]) => {
        ctx.beginPath(); ctx.arc(bx * R, by * R, br, 0, Math.PI * 2); ctx.fill();
      });
      // 底部精致雕花冠底环
      ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.roundRect(-R * 0.44, R * 0.31, R * 0.88, R * 0.14, 4); ctx.fill();
      // 下方对称小月桂弧
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, R * 0.18, R * 0.58, 0.62, 1.32); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, R * 0.18, R * 0.58, Math.PI - 1.32, Math.PI - 0.62); ctx.stroke();
    } else {
      // 【星月魔法阵】：精致弯月 + 八芒罗盘星 + 轨道星点！
      ctx.save(); ctx.translate(-R * 0.08, 0);
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.46, 0.55, Math.PI * 2 - 0.55);
      ctx.arc(R * 0.22, -R * 0.04, R * 0.36, Math.PI * 2 - 0.82, 0.82, true);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      // 弯月怀中八芒罗盘大星
      const drawStar8 = (sx, sy, outerR) => {
        ctx.save(); ctx.translate(sx, sy);
        ctx.beginPath();
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2 - Math.PI * 0.5;
          const rad = k % 2 === 0 ? (k % 4 === 0 ? outerR : outerR * 0.64) : outerR * 0.24;
          k ? ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath(); ctx.fill();
        ctx.restore();
      };
      drawStar8(R * 0.25, -R * 0.06, R * 0.26);
      drawStar8(R * 0.18, R * 0.36, R * 0.11);
      drawStar8(-R * 0.36, -R * 0.44, R * 0.09);
      ctx.beginPath(); ctx.arc(R * 0.45, R * 0.22, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-R * 0.04, -R * 0.56, 2.0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // 绘制 3D 车床花梨木柄 + 雕花实心黄铜火漆章头
  function drawBrassStampHandle(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // 软阴影
    ctx.fillStyle = 'rgba(42, 18, 8, 0.26)';
    ctx.beginPath(); ctx.ellipse(4, 10, 42, 16, 0, 0, Math.PI * 2); ctx.fill();
    // 实心厚黄铜圆章头（带 3D 圆柱侧壁与高光）
    const headG = ctx.createLinearGradient(-42, 0, 42, 0);
    headG.addColorStop(0, '#78350F'); headG.addColorStop(0.24, '#FDE68A'); headG.addColorStop(0.52, '#D97706'); headG.addColorStop(0.78, '#FEF08A'); headG.addColorStop(1, '#5A2608');
    ctx.fillStyle = headG;
    ctx.beginPath(); ctx.roundRect(-41, -18, 82, 22, [8, 8, 16, 16]); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -18, 41, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
    // 车床黄铜收腰颈环
    ctx.fillStyle = headG;
    ctx.beginPath(); ctx.roundRect(-16, -34, 32, 18, 6); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -34, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
    // 曲线花梨红木实木手柄（葫芦流线造型 + 柔和漆面反光！）
    const woodG = ctx.createLinearGradient(-22, 0, 22, 0);
    woodG.addColorStop(0, '#3B150A'); woodG.addColorStop(0.30, '#8A3B20'); woodG.addColorStop(0.58, '#5E2310'); woodG.addColorStop(0.85, '#7C321A'); woodG.addColorStop(1, '#290E06');
    ctx.fillStyle = woodG;
    ctx.beginPath();
    ctx.moveTo(-13, -34);
    ctx.bezierCurveTo(-18, -56, -24, -76, -20, -102);
    ctx.bezierCurveTo(-18, -122, 18, -122, 20, -102);
    ctx.bezierCurveTo(24, -76, 18, -56, 13, -34);
    ctx.closePath(); ctx.fill();
    // 漆面镜光细带
    ctx.strokeStyle = 'rgba(255, 235, 215, 0.34)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-9, -46); ctx.bezierCurveTo(-14, -68, -15, -88, -10, -108); ctx.stroke();
    // 顶帽黄铜小圆钮
    ctx.fillStyle = headG;
    ctx.beginPath(); ctx.ellipse(0, -118, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawWaxSeal(ctx) {
    const wc = WAX_COLS[wxCol], st = STAMPS[wxStamp], cx = W * 0.5, cy = H * 0.485;
    // 1. 复古书桌 + 手工棉纸金丝带信封（带上下出血，0 顶部/底部留白缝，信封原比例居中！）
    const desk = getWaxDeskTex();
    ctx.drawImage(desk, 0, -WAX_PAD_TOP, W, H + WAX_PAD_TOP + WAX_PAD_BOT);

    // 2. 分阶段写实 3D 渲染
    if (wxStep === 'melt') {
      // 【阶段 1】：雕花胡桃木烛火熔炉 + 摇曳双层烛焰 + 3D 黄铜熔蜡勺 + 多色八角蜡粒融化大理石！
      const spX = cx, spY = cy - 28;
      // 下方复古胡桃木铜环熔蜡烛台
      const stY = spY + 92;
      ctx.fillStyle = 'rgba(42, 20, 8, 0.30)';
      ctx.beginPath(); ctx.ellipse(spX, stY + 28, 60, 14, 0, 0, Math.PI * 2); ctx.fill();
      const stoveG = ctx.createLinearGradient(spX - 54, 0, spX + 54, 0);
      stoveG.addColorStop(0, '#3B1E0D'); stoveG.addColorStop(0.3, '#7C431E'); stoveG.addColorStop(0.7, '#582C11'); stoveG.addColorStop(1, '#2A1408');
      ctx.fillStyle = stoveG;
      ctx.beginPath(); ctx.roundRect(spX - 52, stY - 22, 104, 48, [10, 10, 18, 18]); ctx.fill();
      // 炉身拱形透光风窗 + 白色小圆茶蜡
      ctx.fillStyle = '#1E0D05';
      ctx.beginPath(); ctx.arc(spX, stY + 26, 24, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath(); ctx.roundRect(spX - 16, stY + 12, 32, 14, 3); ctx.fill();
      // 顶圈亮黄铜护沿
      const brG = ctx.createLinearGradient(spX - 56, 0, spX + 56, 0);
      brG.addColorStop(0, '#78350F'); brG.addColorStop(0.3, '#FDE68A'); brG.addColorStop(0.65, '#D97706'); brG.addColorStop(1, '#5A2608');
      ctx.fillStyle = brG;
      ctx.beginPath(); ctx.roundRect(spX - 56, stY - 28, 112, 10, 5); ctx.fill();

      // 摇曳双层真实烛焰（长按加热时火焰拔高更旺！）
      const boost = wxHolding ? 1.32 : 1.0;
      const sway = Math.sin(wxTime * 11) * 3.5;
      const flY = stY + 8;
      const halo = ctx.createRadialGradient(spX + sway * 0.5, flY - 18, 4, spX, flY - 14, 58 * boost);
      halo.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
      halo.addColorStop(0.45, 'rgba(249, 115, 22, 0.34)');
      halo.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(spX, flY - 14, 58 * boost, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(spX, flY);
      ctx.quadraticCurveTo(spX - 11 * boost, flY - 14, spX + sway, flY - 34 * boost);
      ctx.quadraticCurveTo(spX + 11 * boost, flY - 14, spX, flY);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.moveTo(spX, flY - 2);
      ctx.quadraticCurveTo(spX - 5 * boost, flY - 10, spX + sway * 0.5, flY - 21 * boost);
      ctx.quadraticCurveTo(spX + 5 * boost, flY - 10, spX, flY - 2);
      ctx.closePath(); ctx.fill();

      // 3D 复古黄铜倾倒熔蜡勺（带左侧尖嘴导流口 + 车床红木长柄！）
      ctx.save();
      ctx.translate(spX, spY);
      // 木柄投影 & 实木手柄
      ctx.fillStyle = 'rgba(42, 20, 8, 0.24)';
      ctx.beginPath(); ctx.roundRect(42, -3, 94, 16, 8); ctx.fill();
      const hG = ctx.createLinearGradient(0, -10, 0, 10);
      hG.addColorStop(0, '#9A4826'); hG.addColorStop(0.45, '#5E2310'); hG.addColorStop(1, '#2D0F06');
      ctx.fillStyle = hG;
      ctx.beginPath(); ctx.roundRect(44, -8, 92, 16, 8); ctx.fill();
      ctx.fillStyle = brG;
      ctx.beginPath(); ctx.roundRect(40, -10, 14, 20, 4); ctx.fill();
      // 勺体外部 3D 黄铜厚壁 + 左侧导流小嘴
      ctx.fillStyle = 'rgba(42, 20, 8, 0.28)';
      ctx.beginPath(); ctx.ellipse(2, 10, 52, 48, 0, 0, Math.PI * 2); ctx.fill();
      const bowlG = ctx.createRadialGradient(-16, -20, 6, 0, 0, 54);
      bowlG.addColorStop(0, '#FEF08A'); bowlG.addColorStop(0.42, '#D97706'); bowlG.addColorStop(0.84, '#92400E'); bowlG.addColorStop(1, '#451A03');
      ctx.fillStyle = bowlG;
      ctx.beginPath();
      ctx.arc(0, 0, 50, Math.PI + 0.22, Math.PI * 3 - 0.22);
      ctx.quadraticCurveTo(-55, 10, -60, 0);
      ctx.quadraticCurveTo(-55, -10, Math.cos(Math.PI + 0.22) * 50, Math.sin(Math.PI + 0.22) * 50);
      ctx.closePath(); ctx.fill();
      // 勺膛内腔深铜凹槽
      const inG = ctx.createRadialGradient(8, 10, 4, 0, 0, 42);
      inG.addColorStop(0, '#451A03'); inG.addColorStop(0.75, '#78350F'); inG.addColorStop(1, '#B45309');
      ctx.fillStyle = inG;
      ctx.beginPath(); ctx.arc(0, 0, 41, 0, Math.PI * 2); ctx.fill();

      // 勺内正在融化的多色大理石蜡液 + 软化缩小的 3D 八角蜡粒！
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, 39, 0, Math.PI * 2); ctx.clip();
      if (wxMelt > 0.16) {
        const poolR = Math.min(39, 10 + wxMelt * 30);
        drawMarbledWaxFill(ctx, poolR, wxSwirlT, wxHasFoil && wxMelt > 0.45);
        // 液面柔亮热反光弧
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, poolR * 0.72, -2.5, -1.3); ctx.stroke();
      }
      if (wxMelt < 0.88) {
        const meltSc = Math.max(0.15, 1 - Math.max(0, wxMelt - 0.18) * 1.15);
        for (const b of wxBeads) {
          drawWaxBead(ctx, b.ox * meltSc, b.oy * meltSc, 12.5 * meltSc * b.pop, WAX_COLS[b.ci], b.rot + wxSwirlT * 0.35);
        }
      }
      ctx.restore();
      // 勺口高光金边
      ctx.strokeStyle = 'rgba(255, 251, 235, 0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 46, -2.6, -0.7); ctx.stroke();
      ctx.restore();

      // 拖动搅拌时显示的精致黄金搅拌针
      if (wxHolding && wxPenPtr) {
        ctx.save();
        ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(wxPenPtr.x, wxPenPtr.y); ctx.lineTo(wxPenPtr.x + 36, wxPenPtr.y - 46); ctx.stroke();
        ctx.fillStyle = '#D97706'; ctx.beginPath(); ctx.arc(wxPenPtr.x + 36, wxPenPtr.y - 46, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else {
      // 【阶段 2 / 3 / 4】：倾倒大理石蜡液 → 3D 铜章下压挤出厚实外卷蜡边 → 雕塑浮雕 & 24K 描金笔！
      const sealX = cx, sealY = cy + 12;
      const isPouring = wxStep === 'pouring';
      const isPoured = wxStep === 'poured';
      const isStamped = wxStep === 'stamped';
      // 下压瞬间蜡液外挤膨胀出饱满有机不规则厚边！
      const squeeze = isStamped ? Math.min(1, wxStampAnim * 2.4) : 0;
      const baseR = isPouring
        ? (16 + wxPourProg * 46)
        : (62 + squeeze * 11);

      // 2a. 有机不规则厚实火漆外卷轮廓（确定性柔和波浪裂瓣，宛如真实手压厚蜡饼！）
      const traceWaxRim = (rad, sx = 0, sy = 0) => {
        ctx.beginPath();
        const N = 48;
        for (let i = 0; i <= N; i++) {
          const a = (i / N) * Math.PI * 2;
          const bump = Math.sin(a * 4 + wxLobeSeed) * 3.8
            + Math.cos(a * 7 + wxLobeSeed * 1.7) * 2.2
            + Math.sin(a * 2 - wxLobeSeed * 0.6) * 2.6;
          const rr = rad + bump * (0.45 + 0.55 * squeeze);
          const px = sx + Math.cos(a) * rr, py = sy + Math.sin(a) * rr;
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath();
      };

      ctx.save();
      ctx.translate(sealX, sealY);

      // 落地柔和厚蜡投影
      ctx.fillStyle = 'rgba(42, 14, 16, 0.30)';
      traceWaxRim(baseR + 1.5, 3, 6.5); ctx.fill();

      // 立体厚蜡外卷底壁
      const priC = WAX_COLS[wxBeads[0] ? wxBeads[0].ci : wxCol];
      ctx.fillStyle = priC.rim;
      traceWaxRim(baseR, 0, 2.5); ctx.fill();

      // 蜡饼本体大理石珠光流纹 + 24K 碎金箔！
      ctx.save();
      traceWaxRim(baseR - 1.2, 0, 0);
      ctx.clip();
      drawMarbledWaxFill(ctx, baseR, wxSwirlT * 0.25, wxHasFoil);
      ctx.restore();

      // 外卷厚蜡缘立体光影（左上亮光弧 + 右下厚边阴影，质感直逼实物照片！）
      ctx.save();
      traceWaxRim(baseR - 1.2, 0, 0); ctx.clip();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)'; ctx.lineWidth = 6.5;
      traceWaxRim(baseR - 3.2, -2.5, -2.5); ctx.stroke();
      ctx.strokeStyle = 'rgba(20, 4, 8, 0.34)'; ctx.lineWidth = 6;
      traceWaxRim(baseR - 2.5, 3, 3.2); ctx.stroke();
      ctx.restore();

      // 若仍在倾倒或待盖章：柔和流动热蜡顶面高光
      if (isPouring || isPoured) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.30)';
        ctx.beginPath(); ctx.ellipse(-baseR * 0.26, -baseR * 0.28, baseR * 0.32, baseR * 0.16, -0.58, 0, Math.PI * 2); ctx.fill();
      }

      // 2b. 已压印：内凹圆槽 + 3D 雕刻浮雕图案 + 渐进 24K 鎏金描金层 + 镜面扫光！
      if (isStamped && wxStampAnim >= 0.32) {
        const innerR = baseR * 0.72;
        // 铜章压出的下陷内槽（上暗下亮，符合左上受光凹槽光学规律！）
        const pitG = ctx.createLinearGradient(-innerR, -innerR, innerR, innerR);
        pitG.addColorStop(0, 'rgba(18, 4, 8, 0.36)');
        pitG.addColorStop(0.5, 'rgba(0, 0, 0, 0.04)');
        pitG.addColorStop(1, 'rgba(255, 255, 255, 0.22)');
        ctx.fillStyle = pitG;
        ctx.beginPath(); ctx.arc(0, 0, innerR + 3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(20, 4, 8, 0.42)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, 0, innerR + 2.5, 0, Math.PI * 2); ctx.stroke();

        // 3D 雕塑浮雕三层立体雕刻（底影 → 顶光棱 → 主体浮雕！）
        ctx.save();
        ctx.translate(1.8, 2.0);
        traceWaxReliefArt(ctx, st.id, innerR * 0.90, 'rgba(18, 4, 8, 0.56)', 'rgba(18, 4, 8, 0.56)');
        ctx.restore();

        ctx.save();
        ctx.translate(-1.2, -1.3);
        traceWaxReliefArt(ctx, st.id, innerR * 0.90, priC.pearl, priC.pearl);
        ctx.restore();

        traceWaxReliefArt(ctx, st.id, innerR * 0.90, priC.hi, priC.hi);

        // 24K 鎏金描金层（随 wxGild 0→1 渐显奢华金属金箔光泽！）
        if (wxGild > 0.02) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, wxGild);
          const goldG = ctx.createLinearGradient(-innerR, -innerR, innerR, innerR);
          goldG.addColorStop(0, '#FFFBEB'); goldG.addColorStop(0.32, '#FDE047'); goldG.addColorStop(0.65, '#D97706'); goldG.addColorStop(1, '#FEF08A');
          traceWaxReliefArt(ctx, st.id, innerR * 0.90, goldG, goldG);
          // 金属扫光高光带
          const sweepX = ((wxTime * 0.55) % 1.8 - 0.9) * innerR * 2.2;
          ctx.globalCompositeOperation = 'lighter';
          ctx.beginPath(); ctx.arc(0, 0, innerR, 0, Math.PI * 2); ctx.clip();
          const swG = ctx.createLinearGradient(sweepX - 24, -innerR, sweepX + 24, innerR);
          swG.addColorStop(0, 'rgba(255,255,255,0)'); swG.addColorStop(0.5, `rgba(255,251,220,${0.32 * wxGild})`); swG.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = swG; ctx.fillRect(-innerR, -innerR, innerR * 2, innerR * 2);
          ctx.restore();
        }
      }
      ctx.restore();

      // 2c. 倾斜黄铜勺倒蜡动画（wxStep === 'pouring'）
      if (isPouring) {
        const spX = sealX + 76, spY = sealY - 96;
        // 倾泻而下的浓稠光泽拉丝蜡液流！
        ctx.save();
        const streamG = ctx.createLinearGradient(spX - 42, spY + 12, sealX, sealY);
        streamG.addColorStop(0, priC.hi); streamG.addColorStop(0.5, priC.mid); streamG.addColorStop(1, priC.col);
        ctx.strokeStyle = streamG; ctx.lineWidth = Math.max(4, (1 - wxPourProg * 0.4) * 14); ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(spX - 42, spY + 14);
        ctx.quadraticCurveTo(sealX + 18, sealY - 36, sealX, sealY - 4);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(spX - 44, spY + 14);
        ctx.quadraticCurveTo(sealX + 14, sealY - 36, sealX - 3, sealY - 8);
        ctx.stroke();
        ctx.restore();
        // 倾斜中的 3D 黄铜勺
        ctx.save(); ctx.translate(spX, spY); ctx.rotate(-0.62);
        const hG = ctx.createLinearGradient(0, -8, 0, 8);
        hG.addColorStop(0, '#9A4826'); hG.addColorStop(1, '#3B150A');
        ctx.fillStyle = hG; ctx.beginPath(); ctx.roundRect(30, -7, 74, 14, 7); ctx.fill();
        const bG = ctx.createRadialGradient(-10, -10, 4, 0, 0, 38);
        bG.addColorStop(0, '#FEF08A'); bG.addColorStop(0.55, '#D97706'); bG.addColorStop(1, '#78350F');
        ctx.fillStyle = bG; ctx.beginPath(); ctx.ellipse(0, 0, 40, 26, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // 2d. 悬停待压 OR 下压冷却揭起中的 3D 花梨木柄黄铜火漆章！
      if (isPoured) {
        const hoverY = sealY - 82 + Math.sin(wxTime * 4) * 5;
        drawBrassStampHandle(ctx, sealX + 74, hoverY, 0.92);
      } else if (isStamped && wxStampAnim < 0.98) {
        let lift = 0;
        if (wxStampAnim < 0.34) {
          const p = wxStampAnim / 0.34;
          lift = (1 - p * p) * 125;
        } else if (wxStampAnim < 0.62) {
          lift = 0; // 牢牢按压定型瞬间！
        } else {
          const p = (wxStampAnim - 0.62) / 0.36;
          lift = p * p * 165;
        }
        drawBrassStampHandle(ctx, sealX, sealY - 6 - lift, 1.0);
      }

      // 2e. 描金阶段的 3D 金属描金笔（随手指涂抹或一键自动描金绕浮雕游走！）
      if (isStamped && wxStampAnim >= 0.92 && (wxHolding || wxAutoGild) && wxGild < 1) {
        const px = wxAutoGild ? (sealX + Math.cos(wxTime * 6.5) * 32) : (wxPenPtr ? wxPenPtr.x : sealX + 20);
        const py = wxAutoGild ? (sealY + Math.sin(wxTime * 6.5) * 28) : (wxPenPtr ? wxPenPtr.y : sealY - 10);
        ctx.save(); ctx.translate(px, py); ctx.rotate(0.55);
        // 描金笔尖金色墨光
        ctx.fillStyle = '#FDE047';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-4, -14); ctx.lineTo(4, -14); ctx.closePath(); ctx.fill();
        // 金属香槟金笔杆
        const penG = ctx.createLinearGradient(-6, 0, 6, 0);
        penG.addColorStop(0, '#92400E'); penG.addColorStop(0.35, '#FEF08A'); penG.addColorStop(0.7, '#D97706'); penG.addColorStop(1, '#451A03');
        ctx.fillStyle = penG;
        ctx.beginPath(); ctx.roundRect(-5.5, -96, 11, 82, 4); ctx.fill();
        ctx.restore();
      }
    }

    // 3. 描金闪烁星芒粒子
    for (const sp of wxSparkles) {
      ctx.save(); ctx.globalAlpha = sp.life; ctx.fillStyle = '#FEF08A';
      const s = sp.r;
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y - s); ctx.lineTo(sp.x + s * 0.25, sp.y - s * 0.25); ctx.lineTo(sp.x + s, sp.y);
      ctx.lineTo(sp.x + s * 0.25, sp.y + s * 0.25); ctx.lineTo(sp.x, sp.y + s); ctx.lineTo(sp.x - s * 0.25, sp.y + s * 0.25);
      ctx.lineTo(sp.x - s, sp.y); ctx.lineTo(sp.x - s * 0.25, sp.y - s * 0.25); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // 4. 顶部暖色质感状态胶囊
    const uniqC = new Set(wxBeads.map(b => b.ci)).size;
    let statusTxt = '';
    if (wxStep === 'melt') statusTxt = `🕯️ ${uniqC}色混蜡(${wxBeads.length}粒) · 融化 ${Math.round(wxMelt * 100)}%`;
    else if (wxStep === 'pouring') statusTxt = '✨ 正在拉丝倾倒大理石珠光蜡液…';
    else if (wxStep === 'poured') statusTxt = '👇 点击蜡液压下 3D 浮雕黄铜章！';
    else if (wxGild < 0.99) statusTxt = `✨ 「${st.name}」浮雕已成型 · 滑动涂抹 24K 描金 (${Math.round(wxGild * 100)}%)`;
    else statusTxt = `✨ 24K 鎏金「${st.name}」复古信封装封印完成（已封 ${wxDoneCount} 封）`;

    ctx.save();
    ctx.font = 'bold 11.8px sans-serif';
    const tw = Math.min(W - 28, ctx.measureText(statusTxt).width + 26);
    ctx.fillStyle = 'rgba(255, 252, 245, 0.90)';
    ctx.beginPath(); ctx.roundRect(cx - tw * 0.5, 86, tw, 28, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(180, 130, 72, 0.42)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#78350F'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(statusTxt, cx, 100);
    ctx.restore();
  }

  function drawEraser(ctx) {
    const er = ERASERS[erIdx];
    const g = getEraserGeo();
    const { cx, cy, eh, depthX, depthY, sliceW, remW, startX, rightX } = g;
    const topY = cy - eh * 0.5;
    const botY = cy + eh * 0.5;

    // 1. 专业墨绿自愈切割垫（网格 + 厘米标尺刻度，上下全屏无缝延伸！）
    const bg = ctx.createLinearGradient(0, -24, 0, H + 80);
    bg.addColorStop(0, '#E1F0ED'); bg.addColorStop(1, '#C5DDD8');
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);
    ctx.strokeStyle = 'rgba(15, 118, 110, 0.14)'; ctx.lineWidth = 1;
    for (let x = 20; x < W; x += 26) { ctx.beginPath(); ctx.moveTo(x, 70); ctx.lineTo(x, H - 140); ctx.stroke(); }
    for (let y = 70; y < H - 140; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // 顶部标尺数字
    ctx.fillStyle = 'rgba(15, 118, 110, 0.35)'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    for (let i = 1; i <= 12; i++) ctx.fillText(String(i), 20 + i * 26, 128);

    const hasPeel = erCutProg > 0.01 && erRemain > 0;
    const cutX = startX + sliceW; // 当前正被阻尼慢切的刀口线
    const bodyStartX = hasPeel ? cutX : startX;
    const bodyW = Math.max(2, rightX - bodyStartX);

    // 2. 完整 3D 橡皮长方体落地柔和投影（包含右侧立面投出的斜影！）
    ctx.fillStyle = 'rgba(15, 23, 42, 0.17)';
    ctx.beginPath();
    ctx.moveTo(startX + 6, botY + 12);
    ctx.lineTo(rightX + 8, botY + 12);
    ctx.lineTo(rightX + depthX + 10, botY - depthY + 14);
    ctx.lineTo(rightX + depthX + 4, topY - depthY + 16);
    ctx.lineTo(startX + depthX, topY - depthY + 16);
    ctx.closePath(); ctx.fill();

    // 3. 主橡皮本体（右侧未切部分：顶面 + 正面 + 完整 3D 右侧立面！）
    const lh = eh / er.layers.length;
    const wrapW = Math.min(bodyW, 68);
    const wrapX = rightX - wrapW;

    // 3a. 顶面透视面（橡胶露头顶面 + 纸套顶面）
    ctx.fillStyle = er.layers[0];
    ctx.beginPath();
    ctx.moveTo(bodyStartX, topY);
    ctx.lineTo(bodyStartX + depthX, topY - depthY);
    ctx.lineTo(rightX + depthX, topY - depthY);
    ctx.lineTo(rightX, topY);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 1.1; ctx.stroke();

    // 3b. 正面多层夹心橡胶
    ctx.save();
    ctx.beginPath(); ctx.roundRect(bodyStartX, topY, bodyW, eh, [2, 3, 3, 2]); ctx.clip();
    er.layers.forEach((c, i) => {
      ctx.fillStyle = c; ctx.fillRect(bodyStartX, topY + i * lh, bodyW, lh + 1);
      // 柔和顶光照在胶层上沿
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(bodyStartX, topY + i * lh, bodyW, 2);
    });
    ctx.restore();
    ctx.strokeStyle = 'rgba(15,23,42,0.14)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(bodyStartX, topY, bodyW, eh, [2, 3, 3, 2]); ctx.stroke();

    // 3c. 【修复关键！】完整 3D 右侧立面（含阴影多层橡胶切面 OR 立体蓝纸套右侧面 + 内嵌胶芯！）
    if (wrapW > 10) {
      // 纸套顶面
      ctx.fillStyle = er.wrapTop;
      ctx.beginPath();
      ctx.moveTo(wrapX, topY - 2);
      ctx.lineTo(wrapX + depthX, topY - depthY - 2);
      ctx.lineTo(rightX + depthX + 2, topY - depthY - 2);
      ctx.lineTo(rightX + 2, topY - 2);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.16)'; ctx.lineWidth = 1; ctx.stroke();

      // 纸套正面
      const wg = ctx.createLinearGradient(wrapX, topY, wrapX, botY);
      wg.addColorStop(0, er.wrap); wg.addColorStop(1, er.wrapDark);
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.roundRect(wrapX, topY - 2, wrapW + 2, eh + 4, [2, 2, 2, 2]); ctx.fill();
      // 白色印刷线条与 SOFT 商标
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(wrapX + 4, topY + 12, wrapW - 6, 3);
      ctx.fillRect(wrapX + 4, botY - 15, wrapW - 6, 2);
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 11.5px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('SOFT', wrapX + wrapW * 0.5, cy);

      // 纸套 3D 右侧立面（深蓝厚纸边框 + 内部露出的立体彩色橡胶端面 + 内阴影！）
      ctx.fillStyle = er.wrapDark;
      ctx.beginPath();
      ctx.moveTo(rightX + 2, topY - 2);
      ctx.lineTo(rightX + depthX + 2, topY - depthY - 2);
      ctx.lineTo(rightX + depthX + 2, botY - depthY + 2);
      ctx.lineTo(rightX + 2, botY + 2);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1.2; ctx.stroke();

      // 内嵌在右侧纸套开口里的多层 3D 橡胶端面（立体感直接拉满！）
      const pad = 3.5;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(rightX + 2 + pad * 0.7, topY + pad);
      ctx.lineTo(rightX + depthX + 2 - pad * 0.7, topY - depthY + pad);
      ctx.lineTo(rightX + depthX + 2 - pad * 0.7, botY - depthY - pad);
      ctx.lineTo(rightX + 2 + pad * 0.7, botY - pad);
      ctx.closePath(); ctx.clip();
      const innerH = eh - pad * 2;
      er.layers.forEach((c, i) => {
        const y0 = topY + pad + (i / er.layers.length) * innerH;
        const y1 = topY + pad + ((i + 1) / er.layers.length) * innerH;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(rightX + 2, y0);
        ctx.lineTo(rightX + depthX + 2, y0 - depthY);
        ctx.lineTo(rightX + depthX + 2, y1 - depthY + 1);
        ctx.lineTo(rightX + 2, y1 + 1);
        ctx.closePath(); ctx.fill();
      });
      // 右侧面冷灰阴影压暗，符合左上受光透视规律！
      ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
      ctx.fillRect(rightX, topY - depthY, depthX + 6, eh + depthY + 6);
      ctx.restore();
    } else {
      // 切到最后薄片时直接绘制橡胶本身的 3D 右侧立面
      er.layers.forEach((c, i) => {
        const y0 = topY + i * lh, y1 = y0 + lh + 0.8;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(rightX, y0); ctx.lineTo(rightX + depthX, y0 - depthY);
        ctx.lineTo(rightX + depthX, y1 - depthY); ctx.lineTo(rightX, y1);
        ctx.closePath(); ctx.fill();
      });
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.moveTo(rightX, topY); ctx.lineTo(rightX + depthX, topY - depthY);
      ctx.lineTo(rightX + depthX, botY - depthY); ctx.lineTo(rightX, botY);
      ctx.closePath(); ctx.fill();
    }

    // 4. 正在被阻尼慢切的左侧薄片（随 erCutProg 0→1 渐进切开、向外弹弯卷起，刀口露出深色 V 形切缝！）
    if (hasPeel) {
      const cutDepthY = eh * erCutProg;
      const hingeY = topY + cutDepthY;
      const bendAng = -erCutProg * erCutProg * 0.52;

      // 4a. 尚未切断的下半段（牢牢连在橡皮主体上）
      if (cutDepthY < eh - 1) {
        ctx.save();
        ctx.beginPath(); ctx.rect(startX, hingeY, sliceW + 1, botY - hingeY); ctx.clip();
        er.layers.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(startX, topY + i * lh, sliceW + 1, lh + 1); });
        ctx.restore();
        ctx.strokeStyle = 'rgba(15,23,42,0.14)'; ctx.lineWidth = 1;
        ctx.strokeRect(startX, hingeY, sliceW, botY - hingeY);
      }

      // 4b. 已切开的上半段橡胶条（绕切口铰链向外柔韧弯曲卷起！）
      ctx.save();
      ctx.translate(cutX, hingeY);
      ctx.rotate(bendAng);
      // 卷起片顶面
      ctx.fillStyle = er.layers[0];
      ctx.beginPath();
      ctx.moveTo(-sliceW, -cutDepthY);
      ctx.lineTo(-sliceW + depthX, -cutDepthY - depthY);
      ctx.lineTo(depthX, -cutDepthY - depthY);
      ctx.lineTo(0, -cutDepthY);
      ctx.closePath(); ctx.fill();
      // 卷起片正面多层色彩
      ctx.save();
      ctx.beginPath(); ctx.rect(-sliceW, -cutDepthY, sliceW, cutDepthY + 1); ctx.clip();
      er.layers.forEach((c, i) => {
        ctx.fillStyle = c; ctx.fillRect(-sliceW, topY - hingeY + i * lh, sliceW, lh + 1);
      });
      ctx.restore();
      ctx.strokeStyle = 'rgba(15,23,42,0.18)'; ctx.lineWidth = 1.1;
      ctx.strokeRect(-sliceW, -cutDepthY, sliceW, cutDepthY);
      ctx.restore();

      // 4c. 刀刃切入处逼真的暗色 V 形切缝 & 局部橡胶受压微凹影
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(cutX, topY); ctx.lineTo(cutX, hingeY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cutX, topY); ctx.lineTo(cutX + depthX, topY - depthY); ctx.stroke();
    }

    // 5. 高光 3D 银色美工刀片（随 erCutProg 顺着橡胶阻尼平滑切入！）
    const knifeX = cutX + 2;
    const knifeTipY = topY - 12 + erCutProg * (eh + 10);
    ctx.save();
    ctx.translate(knifeX, knifeTipY);
    ctx.rotate(0.32 - erCutProg * 0.08);
    // 刀片投向橡皮的微影
    ctx.fillStyle = 'rgba(15,23,42,0.16)';
    ctx.beginPath(); ctx.moveTo(2, -74); ctx.lineTo(18, -88); ctx.lineTo(18, 2); ctx.lineTo(2, 16); ctx.closePath(); ctx.fill();
    // 银钢镜面刀身 + 折断线刻痕
    const bladeG = ctx.createLinearGradient(0, 0, 16, 0);
    bladeG.addColorStop(0, '#FFFFFF'); bladeG.addColorStop(0.45, '#E2E8F0'); bladeG.addColorStop(0.8, '#94A3B8'); bladeG.addColorStop(1, '#475569');
    ctx.fillStyle = bladeG;
    ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(16, -90); ctx.lineTo(16, -2); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = 'rgba(71,85,105,0.45)'; ctx.lineWidth = 1;
    for (let k = -20; k >= -66; k -= 16) {
      ctx.beginPath(); ctx.moveTo(0, k); ctx.lineTo(16, k - 14); ctx.stroke();
    }
    ctx.restore();

    // 6. 已切落弹软薄片（带轻微弯曲厚度）& 橡皮屑
    for (const s of erSlices) {
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
      const slh = s.h / s.layers.length;
      ctx.fillStyle = 'rgba(15,23,42,0.14)'; ctx.beginPath(); ctx.roundRect(-s.w * 0.5 + 2, -s.h * 0.5 + 3, s.w, s.h, 4); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.roundRect(-s.w * 0.5, -s.h * 0.5, s.w, s.h, 4); ctx.clip();
      s.layers.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-s.w * 0.5, -s.h * 0.5 + i * slh, s.w, slh + 1); });
      ctx.restore();
      ctx.strokeStyle = 'rgba(15,23,42,0.16)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(-s.w * 0.5, -s.h * 0.5, s.w, s.h, 4); ctx.stroke();
      ctx.restore();
    }
    for (const c of erCrumbs) { ctx.fillStyle = c.col; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill(); }

    // 顶部切面状态 + 实时阻尼进度条
    ctx.fillStyle = '#0F766E'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    const pctTxt = erCutProg > 0.04 ? ` · 阻尼切入 ${Math.round(erCutProg * 100)}%` : '（慢拖感受橡胶阻尼切感）';
    ctx.fillText(`✦ ${er.name} · 已切 ${ER_TOTAL_SLICES - erRemain}/${ER_TOTAL_SLICES} 片${pctTxt}`, cx, 100);
  }

  function draw(ctx) {
    const id = M().id;
    ensureExtraMode(id);
    if (id === 'popcorn') drawPopcorn(ctx);
    else if (id === 'bubble_blow') drawBubbleBlow(ctx);
    else if (id === 'hourglass') drawHourglass(ctx);
    else if (id === 'snow_draw') drawSnowDraw(ctx);
    else if (id === 'forge') drawForge(ctx);
    else if (id === 'wax_seal') drawWaxSeal(ctx);
    else drawEraser(ctx);
  }

  // 精简专注底栏
  function renderUI() {
    const id = M().id;
    if (id === 'popcorn') {
      const fls = POP_FLAVORS.map((f, i) => `<button class="pill ${i === pcFlavor ? 'on' : ''}" data-act="pcFlavor" data-v="${i}">${f.name}</button>`).join('');
      return `<div class="sub-pills">${fls}</div><div class="sub-actions"><button class="act-btn" data-act="pcAdd">🌽 再加一把</button><button class="act-btn" data-act="pcReset">🔄 换新锅</button><button class="act-btn primary-press" data-act="pcBurst">🔥 大火连爆</button></div>`;
    }
    if (id === 'bubble_blow') {
      const ws = WANDS.map((w, i) => `<button class="pill ${i === bbWand ? 'on' : ''}" data-act="bbWand" data-v="${i}">${w.name}</button>`).join('');
      return `<div class="sub-pills">${ws}</div><div class="sub-actions"><button class="act-btn" data-act="bbClear">✨ 清空天空</button><button class="act-btn primary-press" data-act="bbBurst">💨 吹满天泡泡</button></div>`;
    }
    if (id === 'hourglass') {
      const ss = SANDS.map((s, i) => `<button class="pill ${i === hgSand ? 'on' : ''}" data-act="hgSand" data-v="${i}">${s.name}</button>`).join('');
      return `<div class="sub-pills">${ss}</div><div class="sub-actions"><button class="act-btn" data-act="hgTap">🔔 轻敲玻璃</button><button class="act-btn primary-press" data-act="hgFlip">✦ 180° 翻转沙漏</button></div>`;
    }
    if (id === 'snow_draw') {
      const ts = SNOW_TINTS.map((t, i) => `<button class="pill ${i === snTint ? 'on' : ''}" data-act="snTint" data-v="${i}">${t.name}</button>`).join('');
      return `<div class="sub-pills">${ts}</div><div class="sub-pills"><button class="pill ${snTool === 'stick' ? 'on' : ''}" data-act="snTool" data-v="stick">✏️ 细雪笔</button><button class="pill ${snTool === 'glove' ? 'on' : ''}" data-act="snTool" data-v="glove">✋ 粗雪道</button><button class="pill ${snTool === 'paw' ? 'on' : ''}" data-act="snTool" data-v="paw">🐾 爪印</button><button class="pill ${snTool === 'heart' ? 'on' : ''}" data-act="snTool" data-v="heart">❄️ 爱心</button></div><div class="sub-actions"><button class="act-btn primary-press" data-act="snReset">❄️ 下新雪铺平</button></div>`;
    }
    if (id === 'forge') {
      const ms = METALS.map((m, i) => `<button class="pill ${i === fgMetal ? 'on' : ''}" data-act="fgMetal" data-v="${i}">${m.name}</button>`).join('');
      const mds = MOLDS.map((m, i) => `<button class="pill ${i === fgMold ? 'on' : ''}" data-act="fgMold" data-v="${i}">${m.label}</button>`).join('');
      const actLabel = fgPhase === 'done'
        ? '✨ 再铸一件'
        : (fgPhase === 'quench' ? '💧 淬火中…' : (fgPhase === 'pour' ? (fgFill >= 0.98 ? '💧 淬火开模' : '🔥 倾倒注满模具') : '🔥 极速熔融并倒模'));
      return `<div class="sub-pills">${ms}</div><div class="sub-pills">${mds}</div><div class="sub-actions"><button class="act-btn" data-act="fgReset">🔄 重来</button><button class="act-btn primary-press" data-act="fgCast">${actLabel}</button></div>`;
    }
    if (id === 'wax_seal') {
      const cs = WAX_COLS.map((c, i) => `<button class="pill ${wxBeads.some(b => b.ci === i) ? 'on' : ''}" data-act="wxCol" data-v="${i}">${c.name}</button>`).join('');
      const ss = STAMPS.map((s, i) => `<button class="pill ${i === wxStamp ? 'on' : ''}" data-act="wxStamp" data-v="${i}">${s.name}</button>`).join('');
      const leftBtn = wxStep === 'stamped'
        ? `<button class="act-btn" data-act="wxReset">✉️ 换新信封</button>`
        : `<button class="act-btn" data-act="wxFoil">${wxHasFoil ? '✨ 金箔已加' : '✨ 撒碎金箔'}</button>`;
      const rightTxt = wxStep === 'melt'
        ? '🔥 融化并倒蜡'
        : (wxStep === 'pouring' ? '✨ 倾倒中…' : (wxStep === 'poured' ? '💮 压下铜章' : (wxGild < 0.95 ? '✨ 浮雕描金' : '✉️ 封下一封')));
      return `<div class="sub-pills">${cs}</div><div class="sub-pills">${ss}</div><div class="sub-actions">${leftBtn}<button class="act-btn primary-press" data-act="wxNext">${rightTxt}</button></div>`;
    }
    const es = ERASERS.map((e, i) => `<button class="pill ${i === erIdx ? 'on' : ''}" data-act="erIdx" data-v="${i}">${e.name}</button>`).join('');
    return `<div class="sub-pills">${es}</div><div class="sub-actions"><button class="act-btn" data-act="erReset">🔄 换新橡皮</button><button class="act-btn primary-press" data-act="erCut">🔪 阻尼慢切一片</button></div>`;
  }

  function onAction(act, val) {
    if (act === 'pcFlavor') { pcFlavor = +val || 0; initPopcorn(); ASMR.ratchetTick(1, 0); }
    else if (act === 'pcAdd') { addMoreKernels(); }
    else if (act === 'pcReset') { initPopcorn(); ASMR.glazePour(0); }
    else if (act === 'pcBurst') {
      pcHeat = 1;
      const left = pcKernels.filter(k => !k.popped).length;
      if (left < 12) addMoreKernels();
      pcBurstQueue = Math.min(48, pcBurstQueue + 26);
      pcBurstCd = 0;
    }
    else if (act === 'bbWand') { bbWand = +val || 0; ASMR.ratchetTick(1, 0); host && host.refreshUI && host.refreshUI(); }
    else if (act === 'bbClear') { bbBubbles = []; ASMR.glazePour(0); }
    else if (act === 'bbBurst') { spawnBlowBurst(); }
    else if (act === 'hgSand') { hgSand = +val || 0; initHourglass(true); try { ASMR.ratchetTick(1, 0); ASMR.sandTrickle(0, SANDS[hgSand].id); } catch (e) {} }
    else if (act === 'hgTap') { tapHourglassGlass(W * 0.5 + 32, H * 0.45 - 24); }
    else if (act === 'hgFlip') { flipHourglass(); }
    else if (act === 'snTint') { snTint = +val || 0; snowTexCache.key = ''; ASMR.ratchetTick(1, 0); host && host.refreshUI && host.refreshUI(); }
    else if (act === 'snTool') { snTool = val || 'stick'; ASMR.ratchetTick(1, 0); host && host.refreshUI && host.refreshUI(); }
    else if (act === 'snReset') { initSnow(); ASMR.glazePour(0); host && host.toast && host.toast('❄️ 刚下完一场厚厚新雪！', 1600); }
    else if (act === 'fgMetal') { fgMetal = +val || 0; initForge(); ASMR.ratchetTick(1, 0); }
    else if (act === 'fgMold') { fgMold = +val || 0; if (fgPhase === 'done') initForge(); else { fgFill = 0; fgCool = 0; } ASMR.ratchetTick(1, 0); host && host.refreshUI && host.refreshUI(); }
    else if (act === 'fgReset') { initForge(); ASMR.glazePour(0); }
    else if (act === 'fgCast') { advanceForgeAction(); }
    else if (act === 'wxCol') { addWaxBead(+val || 0); }
    else if (act === 'wxFoil') { wxHasFoil = !wxHasFoil; try { ASMR.chime(0); } catch (_) {} host && host.toast && host.toast(wxHasFoil ? '✨ 已撒入 24K 闪烁碎金箔！' : '已切换为纯净珠光蜡', 1400); host && host.refreshUI && host.refreshUI(); }
    else if (act === 'wxReset') { initWax(true); try { ASMR.glazePour(0); } catch (_) {} }
    else if (act === 'wxStamp') { wxStamp = +val || 0; try { ASMR.ratchetTick(1, 0); } catch (_) {} host && host.refreshUI && host.refreshUI(); }
    else if (act === 'wxNext') { advanceWaxStep(); }
    else if (act === 'erIdx') { initEraser(+val || 0); ASMR.ratchetTick(1, 0); }
    else if (act === 'erReset') { initEraser(erIdx); ASMR.glazePour(0); }
    else if (act === 'erCut') { startSlowAutoCut(); }
  }

  return {
    id: 'extra', name: '创意解压玩具',
    get dark() { return !!M().dark; },
    get hint() { return M().hint; },
    init, setMode, resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
    onExit() { pcHeating = false; pcBurstQueue = 0; bbDown = false; bbPopSwipe = false; bbGrowing = null; hgDown = false; hgMag.active = false; hgTilt = 0; hgTargetTilt = 0; snCur = null; snPtr = null; fgTorch.active = false; wxHolding = false; erDown = false; erAutoCutting = false; },
  };
})();
