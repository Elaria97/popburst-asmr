/* 玩法 15 · 超写实美食解压工坊 V2（🍡 实拍锤纹铜锅冰糖葫芦 / 🌽 实拍手作粗陶碗手剥玉米粒）
 * - 🍡 糖葫芦：5 种高清实拍鲜果串 × 实拍手工锤纹红铜锅咕嘟熬糖 × 提签金色拔丝糖丝 × 晶莹玻璃脆糖衣星芒 × 咔嚓咬碎多汁果肉 + 手机微震动！
 * - 🌽 剥玉米：3 种写实玉米 × 117 颗饱满微距 3D 玉米粒 × 带晨露青翠叶脉苞叶 × 立体鳞片蜂窝玉米芯 × 3D 手作窑变斑点粗陶碗（玉米粒真实弹入碗内越堆越高！）
 */
const ToyFood = (() => {
  const MODES = [
    { id: 'tanghulu', name: '🍡 糖葫芦裹脆壳', hint: '把新鲜水果串拖进铜锅裹满琥珀糖浆，凝成脆壳后咔嚓咬碎！' },
    { id: 'corn_peel', name: '🌽 手剥玉米粒', hint: '顺着玉米排滑动或点按，一颗颗啵嗒剥下饱满玉米粒！' },
  ];

  // ========= 1. 实拍水果 + 实拍锤纹铜锅 + 手作粗陶碗素材 =========
  const FRUIT_IMGS = {};
  const FRUIT_IMG_SRCS = {
    strawberry: 'assets/fr_strawberry.webp?v=114',
    grape:      'assets/th_grape.webp?v=114',
    orange:     'assets/th_orange.webp?v=114',
    hawthorn:   'assets/th_hawthorn.webp?v=114',
    copper_pan: 'assets/food_copper_pan.webp?v=5',
    bowl_back:  'assets/food_ceramic_bowl_back.webp?v=2',
    bowl_front: 'assets/food_ceramic_bowl_front.webp?v=2',
  };
  function ensureFruitImgs() {
    for (const [k, src] of Object.entries(FRUIT_IMG_SRCS)) {
      if (!FRUIT_IMGS[k]) {
        const im = new Image();
        im.src = src;
        FRUIT_IMGS[k] = im;
      }
    }
  }
  ensureFruitImgs();

  function vibrateTap(level = 'light') {
    try {
      if (typeof wx !== 'undefined' && wx.vibrateShort) wx.vibrateShort({ type: level });
      else if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(level === 'heavy' ? 24 : level === 'medium' ? 14 : 8);
    } catch (_) {}
  }

  const FRUIT_DEFS = {
    strawberry: {
      id: 'strawberry', name: '鲜草莓', swatch: '#E11D48', ring: '#E11D48', bg: '#FFF1F2',
      bodyA: '#FF6B86', bodyB: '#E11D48', bodyC: '#9F1239',
      fleshA: '#FFA3B5', fleshB: '#E11D48', juice: '#F43F5E', r: 29, imgScale: 2.34, imgRot: -0.58,
    },
    grape: {
      id: 'grape', name: '脆青提', swatch: '#65A30D', ring: '#65A30D', bg: '#F7FEE7',
      bodyA: '#E3FCAA', bodyB: '#84CC16', bodyC: '#4D7C0F',
      fleshA: '#F0FDD6', fleshB: '#A3E635', juice: '#A3E635', r: 28, imgScale: 2.22, imgRot: 0.08,
    },
    hawthorn: {
      id: 'hawthorn', name: '红山楂', swatch: '#DC2626', ring: '#DC2626', bg: '#FEF2F2',
      bodyA: '#FB7185', bodyB: '#DC2626', bodyC: '#881337',
      fleshA: '#FEF0B8', fleshB: '#F59E0B', juice: '#EF4444', r: 28, imgScale: 2.18, imgRot: -0.06,
    },
    orange: {
      id: 'orange', name: '糖心橘', swatch: '#F97316', ring: '#F97316', bg: '#FFF7ED',
      bodyA: '#FECA8C', bodyB: '#F97316', bodyC: '#C2410C',
      fleshA: '#FFEDD5', fleshB: '#FB923C', juice: '#FB923C', r: 28, imgScale: 2.18, imgRot: 0.0,
    },
  };

  const FRUITS = [
    {
      id: 'mix', name: '彩虹混搭', swatch: 'linear-gradient(135deg,#FF5C77,#F97316,#84CC16)', ring: '#FF4D7B', bg: '#FFF1F5',
      seq: ['strawberry', 'grape', 'orange', 'hawthorn', 'strawberry'],
    },
    { ...FRUIT_DEFS.strawberry, seq: ['strawberry', 'strawberry', 'strawberry', 'strawberry', 'strawberry'] },
    { ...FRUIT_DEFS.grape,      seq: ['grape', 'grape', 'grape', 'grape', 'grape'] },
    { ...FRUIT_DEFS.orange,     seq: ['orange', 'orange', 'orange', 'orange', 'orange'] },
    { ...FRUIT_DEFS.hawthorn,   seq: ['hawthorn', 'hawthorn', 'hawthorn', 'hawthorn', 'hawthorn'] },
  ];

  // ========= 2. 剥玉米数据 =========
  const CORNS = [
    {
      id: 'sweet', name: '金黄甜玉米', swatch: '#FACC15', ring: '#D97706', bg: '#FEFCE8',
      hi: '#FFFDE6', mid: '#FFD732', midWarm: '#F5B014', lo: '#B45A08', rimGlow: '#FFE66D', germ: '#FFF9DF',
      cobA: '#F5E6C8', cobB: '#C9A874', cobDeep: '#A6814C', socketDark: '#7D5C2E', socketMid: '#B89460', socketRim: '#FBF3E2',
      silkCol: 'rgba(186, 126, 48, 0.72)', silkHi: 'rgba(242, 198, 114, 0.75)', mottle: false,
    },
    {
      id: 'white', name: '奶香白糯', swatch: '#EFE4CA', ring: '#A8926A', bg: '#FAF7F0',
      hi: '#FFFFFF', mid: '#F6EEDF', midWarm: '#E7D8BE', lo: '#B39E7C', rimGlow: '#FFFDF8', germ: '#FFFFFF',
      cobA: '#F3ECE0', cobB: '#C9B99B', cobDeep: '#A89677', socketDark: '#87765A', socketMid: '#BCAE94', socketRim: '#FAF6EC',
      silkCol: 'rgba(196, 162, 108, 0.68)', silkHi: 'rgba(238, 214, 164, 0.72)', mottle: false,
    },
    {
      id: 'purple', name: '紫黑花糯', swatch: '#7E22CE', ring: '#7E22CE', bg: '#FAF5FF',
      hi: '#ECCEFF', mid: '#6D23AC', midWarm: '#521882', lo: '#280C4F', rimGlow: '#B77BFF', germ: '#D8B4FE',
      altHi: '#FFFFFF', altMid: '#F1E5D6', altWarm: '#E1D0BC', altLo: '#A68E72', altRimGlow: '#FFFBF4', altGerm: '#FFFDF8',
      cobA: '#E5CEDB', cobB: '#AE84A0', cobDeep: '#8A5E7C', socketDark: '#623B58', socketMid: '#9B708E', socketRim: '#F5E7F0',
      silkCol: 'rgba(148, 88, 128, 0.68)', silkHi: 'rgba(206, 152, 186, 0.68)', mottle: true,
    },
  ];

  let W = 390, H = 720, cx = 195, cy = 330;
  let modeIdx = 0;
  let host = null;
  let tSec = 0;

  // 糖葫芦状态
  let fruitIdx = 0; // 默认即「彩虹混搭」，五彩缤纷超可爱！
  let thPhase = 'raw'; // 'raw' | 'cooling' | 'glazed' | 'done'
  let coolTimer = 0;
  let skewerX = 195, skewerY = 290, skewerRestX = 195, skewerRestY = 270;
  let skewerAng = -0.15;
  let skewerVelX = 0, skewerVelY = 0;
  let thDragging = false, thDragOffX = 0, thDragOffY = 0;
  let autoDipAnim = null;
  let thFruits = [];
  let panBubbles = [];
  let panRipples = []; // 蘸入糖锅时在滚烫琥珀糖浆表面荡开的真实波纹！
  let syrupDrips = [];
  let candyShards = [];
  let juiceDrops = [];
  let cutePops = [];
  let steamWisps = [];

  // 剥玉米状态（升级为 9列 × 13行 = 117 颗高密仿真玉米粒！）
  const CORN_COLS = 9, CORN_ROWS = 13;
  let cornIdx = 0;
  let kernels = [];
  let flyingKernels = [];
  let bowlKernels = [];
  let deskKernels = []; // 案板上点缀的几颗散落真实玉米粒
  let cornSilks = [];   // 真实自然卷曲玉米须
  let cornDragging = false;
  let peelCombo = 0, comboTimer = 0;
  let stripTimers = [];
  function clearStripTimers() {
    for (let i = 0; i < stripTimers.length; i++) clearTimeout(stripTimers[i]);
    stripTimers.length = 0;
  }

  const M = () => MODES[modeIdx];
  const FR = () => FRUITS[fruitIdx];
  const CR = () => CORNS[cornIdx];
  const getItemDef = (f) => FRUIT_DEFS[f.kind] || FRUIT_DEFS.strawberry;

  // =========================================================================
  // 糖葫芦初始化与逻辑
  // =========================================================================
  function panGeo() {
    // 满锅金黄糖浆 + 更扁平大气的实拍锤纹红铜锅：锅体适度放大居中，木柄自然探出右侧画外！
    const py = Math.min(H - 270, Math.max(376, H * 0.545));
    return { x: cx - 4, y: py, rx: Math.min(162, W * 0.42), ry: 58 };
  }

  function initTanghulu() {
    clearStripTimers();
    thPhase = 'raw';
    coolTimer = 0;
    autoDipAnim = null;
    thDragging = false;
    skewerVelX = 0; skewerVelY = 0;
    const pg = panGeo();
    skewerRestX = cx;
    skewerRestY = Math.max(228, pg.y - 178);
    skewerX = skewerRestX;
    skewerY = skewerRestY;
    skewerAng = -0.14;

    const seq = FR().seq;
    thFruits = [];
    const spacing = 50;
    for (let i = 0; i < 5; i++) {
      thFruits.push({
        idx: i,
        kind: seq[i] || 'strawberry',
        offset: (i - 2) * spacing,
        coat: 0,
        state: 'raw', // 'raw' | 'glazed' | 'cracked' | 'bitten' | 'eaten'
        crackAnim: 0,
        biteAnim: 0,
        jiggle: 0,
        blinkPhase: i * 1.45 + Math.random() * 2.5,
        glint: Math.random() * 6,
        seed: i * 17 + 3,
      });
    }
    syrupDrips = [];
    candyShards = [];
    juiceDrops = [];
    cutePops = [];
    panRipples = [];
    panBubbles = Array.from({ length: 14 }, (_, i) => ({
      a: (i / 14) * Math.PI * 2,
      dist: 0.14 + ((i * 37) % 72) / 100,
      r: 1.8 + (i % 4) * 1.05,
      ph: i * 0.9,
      sp: 1.2 + (i % 4) * 0.35,
    }));
    steamWisps = Array.from({ length: 6 }, (_, i) => ({
      x: cx + (i - 2.5) * 34,
      y: pg.y - 18 - (i % 3) * 24,
      ph: i * 1.1,
      sp: 18 + (i % 3) * 7,
    }));
  }

  function fruitWorldPos(f) {
    const ca = Math.cos(skewerAng), sa = Math.sin(skewerAng);
    return {
      x: skewerX + f.offset * ca,
      y: skewerY + f.offset * sa,
    };
  }

  function spawnCutePop(x, y, kind = 'sparkle', col = '#FF5C85') {
    cutePops.push({
      x: x + (Math.random() - 0.5) * 24,
      y: y - 10,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -1.4 - Math.random() * 1.2,
      sz: 6 + Math.random() * 5,
      kind, col,
      life: 1,
    });
    if (cutePops.length > 26) cutePops.shift();
  }

  function startCooling() {
    if (thPhase !== 'raw') return;
    thPhase = 'cooling';
    coolTimer = 0;
    thDragging = false;
    autoDipAnim = null;
    ASMR.sugarSolidify(0);
    vibrateTap('medium');
    for (const f of thFruits) {
      f.jiggle = 1;
      const p = fruitWorldPos(f);
      spawnCutePop(p.x, p.y - 16, 'sparkle', '#FFF8DC');
    }
    host && host.toast('✨ 晶莹玻璃糖衣叮咚凝壳啦！点击水果咔嚓咬碎！');
    host && host.refreshUI();
  }

  function coatFruitAt(f, amount, wx, wy) {
    if (f.coat >= 1) return;
    const prev = f.coat;
    f.coat = Math.min(1, f.coat + amount);
    f.jiggle = Math.max(f.jiggle, 0.45);
    if (Math.floor(f.coat * 5) > Math.floor(prev * 5)) {
      ASMR.syrupDip(Math.max(-0.6, Math.min(0.6, (wx - cx) / 160)));
      vibrateTap('light');
      panRipples.push({ x: wx, y: wy + 6, r: 8, maxR: 54, life: 1 });
      if (panRipples.length > 14) panRipples.shift();
    }
    if (Math.random() < 0.42) {
      syrupDrips.push({
        x: wx + (Math.random() - 0.5) * 18,
        y: wy + 18,
        vy: 0.6 + Math.random() * 1.2,
        len: 10 + Math.random() * 16,
        r: 2.8 + Math.random() * 1.8,
        life: 1,
      });
      if (syrupDrips.length > 60) syrupDrips.splice(0, syrupDrips.length - 60);
    }
  }

  function hitGlazedFruit(f) {
    if (f.state === 'eaten') return;
    const pos = fruitWorldPos(f);
    const pan = Math.max(-0.65, Math.min(0.65, (pos.x - cx) / 170));
    const fr = getItemDef(f);

    if (f.state === 'glazed') {
      f.state = 'cracked';
      f.crackAnim = 1;
      f.jiggle = 1;
      ASMR.tanghuluCrack(pan);
      vibrateTap('medium');
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2, sp = 2.0 + Math.random() * 5.2;
        candyShards.push({
          x: pos.x + (Math.random() - 0.5) * 26, y: pos.y + (Math.random() - 0.5) * 26,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.6,
          sz: 3.5 + Math.random() * 5.5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35,
          col: i % 3 === 0 ? 'rgba(255, 250, 224, 0.92)' : 'rgba(245, 168, 28, 0.85)', life: 1.2,
        });
      }
      if (candyShards.length > 90) candyShards.splice(0, candyShards.length - 90);
      spawnCutePop(pos.x, pos.y - 20, 'sparkle', '#FFF8DC');
      host && host.shake(2.2);
      host && host.addScore(6, pos.x, pos.y - 42, '咔嚓裂脆壳!', '#C26A0E');
      host && host.refreshUI();
    } else if (f.state === 'cracked') {
      f.state = 'bitten';
      f.biteAnim = 1;
      f.jiggle = 1;
      ASMR.tanghuluBite(pan);
      vibrateTap('heavy');
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2, sp = 2.4 + Math.random() * 6.2;
        candyShards.push({
          x: pos.x + (Math.random() - 0.5) * 22, y: pos.y + (Math.random() - 0.5) * 22,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3.0,
          sz: 3.2 + Math.random() * 5.0, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
          col: i % 2 === 0 ? 'rgba(255, 244, 204, 0.92)' : 'rgba(235, 152, 18, 0.85)', life: 1.1,
        });
      }
      if (candyShards.length > 90) candyShards.splice(0, candyShards.length - 90);
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2, sp = 1.8 + Math.random() * 4.8;
        juiceDrops.push({
          x: pos.x, y: pos.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.2,
          r: 2.2 + Math.random() * 3.0, col: fr.juice, life: 1.0,
        });
      }
      if (juiceDrops.length > 90) juiceDrops.splice(0, juiceDrops.length - 90);
      host && host.shake(3.0);
      host && host.addScore(10, pos.x, pos.y - 44, '咔嚓爆汁!', fr.bodyB);
      host && host.refreshUI();
    } else if (f.state === 'bitten') {
      f.state = 'eaten';
      ASMR.tanghuluBite(pan);
      vibrateTap('medium');
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2, sp = 2.0 + Math.random() * 4.6;
        juiceDrops.push({
          x: pos.x, y: pos.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.0,
          r: 2.2 + Math.random() * 2.8, col: i % 2 ? fr.juice : '#FBBF24', life: 0.95,
        });
      }
      if (juiceDrops.length > 90) juiceDrops.splice(0, juiceDrops.length - 90);
      host && host.shake(2.0);
      host && host.addScore(8, pos.x, pos.y - 40, '啊呜吃光!', fr.bodyB);
      if (thFruits.every(x => x.state === 'eaten')) {
        thPhase = 'done';
        ASMR.chime(0);
        host && host.toast('🍡 整串冰糖葫芦咔嚓吃完啦！点「再串一串」继续做');
      }
      host && host.refreshUI();
    }
  }

  // =========================================================================
  // 写实手剥玉米粒初始化与逻辑
  // =========================================================================
  function cobGeo() {
    const cobW = Math.min(138, W * 0.36);
    const cobH = Math.min(284, Math.max(230, H * 0.40));
    const cobY = Math.max(248, Math.min(H * 0.40, 304));
    const bowlY = Math.min(H - 184, cobY + cobH * 0.5 + 80);
    return { x: cx, y: cobY, w: cobW, h: cobH, bowlX: cx, bowlY };
  }

  function initCorn() {
    clearStripTimers();
    cornDragging = false;
    peelCombo = 0;
    comboTimer = 0;
    flyingKernels = [];
    bowlKernels = [];
    kernels = [];
    const cr = CR();

    for (let r = 0; r < CORN_ROWS; r++) {
      for (let c = 0; c < CORN_COLS; c++) {
        // 顶部柔和饱满圆顶收尖 + 中腹丰润圆柱 + 底部自然微收进青翠苞叶窝！
        const rn = (r + 0.5) / CORN_ROWS;
        const taper = rn < 0.34
          ? 0.42 + Math.sin((rn / 0.34) * Math.PI * 0.5) * 0.58
          : rn > 0.80
            ? 1 - Math.pow((rn - 0.80) / 0.20, 1.55) * 0.18
            : 1.0;
        const alt = cr.mottle && ((r * 5 + c * 3 + ((r * c) % 4)) % 3 === 0);
        const seed = r * 31 + c * 17 + 7;
        kernels.push({
          r, c, rn, taper, peeled: false, alt,
          jitterX: ((seed % 7) - 3) * 0.32,
          jitterY: (((seed * 3) % 7) - 3) * 0.28,
          tilt: (((seed * 5) % 9) - 4) * 0.022,
          warmth: (seed % 5) * 0.04,
          seed,
        });
      }
    }

    // 真实柔卷垂落的金色玉米须（S形柔弯轻贴玉米顶肩与青苞叶，细腻自然不生硬！）
    cornSilks = Array.from({ length: 12 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const tier = i % 4;
      return {
        side,
        topOff: side * (2 + tier * 4.5),
        topRise: -3 - (i % 3) * 3,
        c1x: side * (16 + tier * 10),
        c1y: -14 - (i % 3) * 6,
        c2x: side * (44 + tier * 9),
        c2y: 12 + (i % 4) * 14,
        endX: side * (38 + (i % 3) * 14),
        endY: 46 + (i % 4) * 20,
        ph: i * 0.65,
        hi: i % 3 === 0,
      };
    });

    // 案板桌角点缀 3 颗掉落的写实玉米粒
    const cg = cobGeo();
    deskKernels = [
      { x: cg.x - 108, y: cg.bowlY + 14, rot: 0.45, alt: false },
      { x: cg.x - 94,  y: cg.bowlY + 22, rot: -0.7, alt: cr.mottle },
      { x: cg.x + 104, y: cg.bowlY + 18, rot: 1.1,  alt: false },
    ];
  }

  function kernelScreenPos(k, cg) {
    const rowH = cg.h / CORN_ROWS;
    const normC = ((k.c + 0.5) / CORN_COLS) * 2 - 1;
    const ang = normC * 1.32;
    const cosA = Math.cos(ang);
    // 真实 3D 圆柱透视弧度：顶排两翼微微下弯、中腹自然拱起、底排顺弧嵌入苞叶！
    const archY = (1 - cosA) * (k.rn < 0.25 ? 8.5 : k.rn > 0.80 ? -5.0 : 2.2);
    const y = cg.y - cg.h / 2 + (k.r + 0.5) * rowH + archY + k.jitterY;
    const halfW = (cg.w * 0.50) * k.taper;
    const x = cg.x + Math.sin(ang) * halfW + k.jitterX;
    // 边缘列自然透视收窄、中间列饱满圆润，消除平板网格感
    const kw = (cg.w / CORN_COLS) * k.taper * (0.48 + cosA * 0.76);
    const kh = rowH * (k.r === 0 ? 0.86 : 0.98);
    // 强烈自然窗光圆柱明暗：左偏中强高光、左右两侧温润琥珀阴影
    const light = Math.max(0.22, Math.min(1.0, 0.30 + Math.pow(Math.max(0, Math.cos(ang + 0.28)), 0.85) * 0.72));
    return { x, y, kw, kh, light, ang, normC };
  }

  function popKernel(k, vx = 0, vy = 0) {
    if (k.peeled) return false;
    k.peeled = true;
    const cg = cobGeo();
    const pos = kernelScreenPos(k, cg);
    const pan = Math.max(-0.7, Math.min(0.7, (pos.x - cx) / 140));
    peelCombo++;
    comboTimer = 0.55;

    // 纯真实物理剥落初速度（按玉米圆柱表面法线轻轻向外崩脱 + 轻微继承手指滑动速度，绝无中心吸力磁铁，自然抛物线落进下方粗陶宽口碗！）
    const outAngle = (pos.normC || 0) * 0.55;
    const popSpeed = 0.75 + Math.random() * 0.95;
    flyingKernels.push({
      x: pos.x, y: pos.y,
      vx: Math.sin(outAngle) * popSpeed + Math.max(-1.8, Math.min(1.8, vx * 0.10)) + (Math.random() - 0.5) * 1.15,
      vy: -1.5 - Math.random() * 1.7 + Math.max(-1.2, Math.min(1.6, vy * 0.08)),
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.30,
      w: Math.max(10.5, pos.kw * 0.92),
      h: Math.max(12.5, pos.kh * 0.84),
      rCol: 5.8,
      alt: k.alt,
      inBowl: false,
      onDesk: false,
      bounces: 0,
    });

    ASMR.cornKernelPop(peelCombo, pan);
    vibrateTap('light');
    // 静默计分，彻底告别挡住玉米粒的满屏叠堆白字！连击展示移到玉米顶上方清爽呈现
    host && host.addScore(2);
    if (peelCombo % 4 === 1) host && host.shake(0.65);
    const left = kernels.filter(it => !it.peeled).length;
    if (left === 0) {
      ASMR.chime(0);
      vibrateTap('medium');
      host && host.toast('🌽 117 颗玉米粒一颗不剩全部剥光！强迫症极度舒适 ✨');
    }
    host && host.refreshUI();
    return true;
  }

  function peelAt(x, y, vx = 0, vy = 0) {
    const cg = cobGeo();
    let hit = 0;
    for (const k of kernels) {
      if (k.peeled) continue;
      const p = kernelScreenPos(k, cg);
      if (Math.abs(x - p.x) <= p.kw * 0.78 + 5 && Math.abs(y - p.y) <= p.kh * 0.72 + 5) {
        if (popKernel(k, vx, vy)) hit++;
        if (hit >= 2) break;
      }
    }
  }

  function stripOneColumn() {
    clearStripTimers();
    let bestCol = -1, bestCnt = 0;
    for (let c = 0; c < CORN_COLS; c++) {
      const cnt = kernels.filter(k => k.c === c && !k.peeled).length;
      if (cnt > bestCnt) { bestCnt = cnt; bestCol = c; }
    }
    if (bestCol < 0) {
      initCorn(); ASMR.bagCrinkle(0.7, 0); host && host.toast(`已换上全新「${CR().name}」🌽`); host && host.refreshUI(); return;
    }
    const colList = kernels.filter(k => k.c === bestCol && !k.peeled).sort((a, b) => a.r - b.r);
    colList.forEach((k, idx) => {
      stripTimers.push(setTimeout(() => { popKernel(k, 0, 2); }, idx * 32));
    });
  }

  // =========================================================================
  // 统一插件接口
  // =========================================================================
  function renderUI() {
    const modePills = `<div class="sub-pills">${MODES.map((m, i) => `<button class="pill ${i === modeIdx ? 'on' : ''}" data-act="mode" data-v="${i}" style="flex:1;text-align:center">${m.name}</button>`).join('')}</div>`;
    if (M().id === 'tanghulu') {
      const chips = `<div class="color-pills">${FRUITS.map((f, i) => `<button class="color-chip ${i === fruitIdx ? 'on' : ''}" data-act="fruit" data-v="${i}"${FRUIT_IMG_SRCS[f.id] ? ` data-img="${FRUIT_IMG_SRCS[f.id]}"` : ''} style="--chip-ring:${f.ring};--chip-bg:${f.bg}"><i style="background:${f.swatch}"></i>${f.name}</button>`).join('')}</div>`;
      const coated = thFruits.filter(f => f.coat >= 0.92).length;
      const eaten = thFruits.filter(f => f.state === 'eaten').length;
      const statL = thPhase === 'raw' ? `裹糖进度 <b>${coated}/5</b> 颗` : thPhase === 'cooling' ? '✨ 晶莹凝壳中…' : `已吃 <b>${eaten}/5</b> 颗`;
      const statR = thPhase === 'raw' ? '拖签入锅蘸满琥珀糖衣' : thPhase === 'done' ? '🎉 整串咔嚓吃完！' : '点击水果咔嚓咬碎爆汁';
      const mainBtn = thPhase === 'raw'
        ? '<button class="act-btn primary-press" data-act="autoDip">🍯 一键裹糖浆</button>'
        : thPhase === 'done'
          ? '<button class="act-btn primary-press" data-act="reset">🍡 再串一串</button>'
          : '<button class="act-btn primary-press" data-act="biteNext">🦷 咔嚓咬一口</button>';
      return `${modePills}${chips}<div class="sub-stat-bar"><span>${statL}</span><span class="stat-hint">${statR}</span></div><div class="sub-actions wide-grid cols-2"><button class="act-btn" data-act="reset">🔄 换新串</button>${mainBtn}</div>`;
    }

    const cornChips = `<div class="color-pills" style="grid-template-columns:repeat(3,minmax(0,1fr))">${CORNS.map((c, i) => `<button class="color-chip ${i === cornIdx ? 'on' : ''}" data-act="corn" data-v="${i}" style="--chip-ring:${c.ring};--chip-bg:${c.bg}"><i style="background:${c.swatch}"></i>${c.name}</button>`).join('')}</div>`;
    const peeled = kernels.filter(k => k.peeled).length;
    const pct = Math.round((peeled / (kernels.length || 1)) * 100);
    return `${modePills}${cornChips}<div class="sub-stat-bar"><span>已剥 <b>${peeled}/${kernels.length}</b> 粒 (${pct}%)</span><span class="stat-hint">顺排滑动如拉链般爽剥</span></div><div class="sub-actions wide-grid cols-2"><button class="act-btn" data-act="reset">🔄 换新玉米</button><button class="act-btn primary-press" data-act="stripCol">⚡ 剥一整排</button></div>`;
  }

  function onAction(act, val) {
    if (act === 'mode') {
      modeIdx = +val;
      if (M().id === 'tanghulu') initTanghulu(); else initCorn();
      ASMR.ratchetTick(modeIdx, 0);
      host && host.setHint && host.setHint(M().hint);
      host && host.refreshUI();
    } else if (act === 'fruit') {
      fruitIdx = +val;
      initTanghulu();
      ASMR.ratchetTick(fruitIdx + 2, 0);
      host && host.toast(`已串好新鲜「${FR().name}」糖葫芦，拖进铜锅裹糖吧！`);
      host && host.refreshUI();
    } else if (act === 'corn') {
      cornIdx = +val;
      initCorn();
      ASMR.bagCrinkle(0.65, 0);
      host && host.toast(`已换上新鲜「${CR().name}」🌽`);
      host && host.refreshUI();
    } else if (act === 'autoDip') {
      if (thPhase === 'raw' && !autoDipAnim) {
        autoDipAnim = { t: 0 };
        ASMR.syrupDip(0);
      }
    } else if (act === 'biteNext') {
      const target = thFruits.find(f => f.state !== 'eaten');
      if (target) hitGlazedFruit(target);
      else { initTanghulu(); host && host.refreshUI(); }
    } else if (act === 'stripCol') {
      stripOneColumn();
    } else if (act === 'reset') {
      if (M().id === 'tanghulu') {
        initTanghulu(); ASMR.glazePour(0); host && host.toast(`已换上全新「${FR().name}」鲜果串 🍡`);
      } else {
        initCorn(); ASMR.bagCrinkle(0.7, 0); host && host.toast(`已换上饱满「${CR().name}」🌽`);
      }
      host && host.refreshUI();
    }
  }

  function setMode(id) {
    const idx = MODES.findIndex(m => m.id === id);
    if (idx >= 0) {
      modeIdx = idx;
      if (M().id === 'tanghulu') initTanghulu(); else initCorn();
    }
  }

  function resize(w, h) {
    W = w; H = h; cx = w / 2; cy = h * 0.48;
    if (M().id === 'tanghulu') initTanghulu();
    else initCorn();
  }

  let lastPtr = null;
  function onDown(x, y) {
    lastPtr = { x, y };
    if (M().id === 'tanghulu') {
      if (thPhase === 'raw') {
        autoDipAnim = null;
        thDragging = true;
        thDragOffX = skewerX - x;
        thDragOffY = skewerY - y;
        if (Math.hypot(x - skewerX, y - skewerY) > 120) {
          thDragOffX = 0; thDragOffY = -12;
          skewerX = x; skewerY = y - 12;
        }
        for (const f of thFruits) f.jiggle = 0.55;
      } else if (thPhase === 'glazed') {
        let best = null, bestD = 54;
        for (const f of thFruits) {
          if (f.state === 'eaten') continue;
          const p = fruitWorldPos(f);
          const d = Math.hypot(x - p.x, y - p.y);
          if (d < bestD) { bestD = d; best = f; }
        }
        if (best) hitGlazedFruit(best);
      } else if (thPhase === 'done') {
        initTanghulu(); ASMR.glazePour(0); host && host.refreshUI();
      }
    } else {
      cornDragging = true;
      peelAt(x, y, 0, 0);
    }
  }

  function onMove(x, y) {
    const vx = lastPtr ? x - lastPtr.x : 0;
    const vy = lastPtr ? y - lastPtr.y : 0;
    lastPtr = { x, y };
    if (M().id === 'tanghulu') {
      if (thPhase === 'raw' && thDragging) {
        const pg = panGeo();
        skewerVelX = vx; skewerVelY = vy;
        skewerX = Math.max(76, Math.min(W - 76, x + thDragOffX));
        skewerY = Math.max(155, Math.min(pg.y + 12, y + thDragOffY));
        skewerAng = -0.14 + Math.max(-0.24, Math.min(0.24, vx * 0.013));
      }
    } else if (cornDragging) {
      if (Math.hypot(vx, vy) > 2.2) peelAt(x, y, vx, vy);
    }
  }

  function onUp() {
    lastPtr = null;
    thDragging = false;
    cornDragging = false;
  }

  function update(dt) {
    tSec += dt;
    if (M().id === 'tanghulu') {
      const pg = panGeo();
      skewerVelX *= 0.86; skewerVelY *= 0.86;
      if (autoDipAnim && thPhase === 'raw') {
        autoDipAnim.t += dt;
        const p = autoDipAnim.t;
        if (p < 0.35) {
          const k = p / 0.35;
          skewerX = skewerRestX + (pg.x - skewerRestX) * k;
          skewerY = skewerRestY + (pg.y - 6 - skewerRestY) * k;
          skewerAng = -0.14 * (1 - k);
        } else if (p < 1.35) {
          const sw = (p - 0.35) * Math.PI * 3.0;
          skewerX = pg.x + Math.sin(sw) * 26;
          skewerY = pg.y - 5 + Math.cos(sw * 1.5) * 7;
          skewerAng = Math.sin(sw) * 0.11;
        } else {
          autoDipAnim = null;
        }
      } else if (thPhase === 'raw' && !thDragging) {
        // 待机时轻盈可爱的呼吸浮动
        skewerY = skewerRestY + Math.sin(tSec * 2.4) * 3.5;
        skewerAng = -0.14 + Math.sin(tSec * 1.8) * 0.024;
      }

      if (thPhase === 'raw') {
        for (const f of thFruits) {
          const pos = fruitWorldPos(f);
          const inPanX = Math.abs(pos.x - pg.x) < pg.rx * 0.98;
          const inPanY = pos.y > pg.y - pg.ry * 0.98 && pos.y < pg.y + pg.ry * 0.98;
          if (inPanX && inPanY) {
            coatFruitAt(f, dt * 1.65, pos.x, pos.y);
          }
        }
        if (thFruits.every(f => f.coat >= 0.96)) {
          thFruits.forEach(f => { f.coat = 1; });
          startCooling();
        }
      } else if (thPhase === 'cooling') {
        coolTimer += dt;
        const targetY = Math.max(242, H * 0.345);
        skewerX += (cx - skewerX) * Math.min(1, dt * 7);
        skewerY += (targetY - skewerY) * Math.min(1, dt * 7);
        skewerAng += (-0.15 - skewerAng) * Math.min(1, dt * 7);
        if (coolTimer >= 0.75) {
          thPhase = 'glazed';
          thFruits.forEach(f => { f.state = 'glazed'; });
          host && host.refreshUI();
        }
      } else {
        const targetY = Math.max(242, H * 0.345) + Math.sin(tSec * 2.2) * 3;
        skewerX += (cx - skewerX) * Math.min(1, dt * 6);
        skewerY += (targetY - skewerY) * Math.min(1, dt * 6);
        skewerAng += (-0.15 - skewerAng) * Math.min(1, dt * 6);
      }

      for (const f of thFruits) {
        if (f.crackAnim > 0) f.crackAnim = Math.max(0, f.crackAnim - dt * 4);
        if (f.biteAnim > 0) f.biteAnim = Math.max(0, f.biteAnim - dt * 4);
        if (f.jiggle > 0) f.jiggle = Math.max(0, f.jiggle - dt * 3.4);
      }
      for (let i = syrupDrips.length - 1; i >= 0; i--) {
        const d = syrupDrips[i];
        d.y += d.vy; d.vy += 0.24; d.life -= dt * 1.4;
        if (d.y > pg.y + 8 || d.life <= 0) syrupDrips.splice(i, 1);
      }
      for (let i = candyShards.length - 1; i >= 0; i--) {
        const s = candyShards[i];
        s.x += s.vx; s.y += s.vy; s.vy += 0.34; s.rot += s.vr; s.life -= dt * 1.1;
        if (s.life <= 0) candyShards.splice(i, 1);
      }
      for (let i = juiceDrops.length - 1; i >= 0; i--) {
        const j = juiceDrops[i];
        j.x += j.vx; j.y += j.vy; j.vy += 0.30; j.life -= dt * 1.25;
        if (j.life <= 0) juiceDrops.splice(i, 1);
      }
      for (let i = panRipples.length - 1; i >= 0; i--) {
        const rp = panRipples[i];
        rp.r += (rp.maxR - rp.r) * Math.min(1, dt * 6);
        rp.life -= dt * 1.35;
        if (rp.life <= 0) panRipples.splice(i, 1);
      }
      for (let i = cutePops.length - 1; i >= 0; i--) {
        const cp = cutePops[i];
        cp.x += cp.vx; cp.y += cp.vy; cp.life -= dt * 1.15;
        if (cp.life <= 0) cutePops.splice(i, 1);
      }
    } else {
      if (comboTimer > 0) {
        comboTimer -= dt;
        if (comboTimer <= 0) peelCombo = 0;
      }
      const cg = cobGeo();
      // 真实重力抛物线 + 粗陶碗内曲面边界反弹 + 玉米粒之间真实刚体碰撞滚散堆叠（彻底删除中心磁铁吸力！）
      const bowlHalfW = 94;
      const bowlRimY = cg.bowlY - 8;
      const bowlBottomY = cg.bowlY + 28;
      const deskY = cg.bowlY + 34;

      // 1. 空中飞落与碗内滚动的玉米粒统一走纯重力运动
      for (let i = flyingKernels.length - 1; i >= 0; i--) {
        const fk = flyingKernels[i];
        fk.vy += 0.46; // 纯向下重力，零横向磁铁吸力！
        fk.x += fk.vx;
        fk.y += fk.vy;
        fk.rot += fk.vr;
        fk.vx *= 0.996;
        fk.vr *= 0.992;

        // 判断是否落入粗陶碗口范围内
        const dxB = fk.x - cg.bowlX;
        if (Math.abs(dxB) < bowlHalfW - 4 && fk.y >= bowlRimY) {
          // 落入碗内，立即加入碗内刚体物理堆叠列表（接管真实碰撞与碗壁滚动！）
          if (bowlKernels.length < 130) {
            bowlKernels.push({
              x: fk.x, y: fk.y,
              vx: fk.vx * 0.72, vy: fk.vy * 0.65,
              rot: fk.rot, vr: fk.vr * 0.7,
              w: fk.w, h: fk.h, rCol: fk.rCol || 5.8,
              alt: fk.alt,
            });
          }
          flyingKernels.splice(i, 1);
          continue;
        }
        // 若甩到碗外两侧，则自然掉落到木案板上反弹滚停（真实桌面物理！）
        if (fk.y >= deskY) {
          fk.y = deskY;
          if (Math.abs(fk.vy) > 1.3 && fk.bounces < 2) {
            fk.vy = -fk.vy * (0.34 + Math.random() * 0.08);
            fk.vx *= 0.68;
            fk.vr = fk.vx * 0.14;
            fk.bounces++;
          } else {
            fk.vy = 0;
            fk.vx *= 0.82;
            fk.vr *= 0.78;
            if (Math.abs(fk.vx) < 0.08) {
              if (deskKernels.length < 28) {
                deskKernels.push({ x: Math.max(18, Math.min(W - 18, fk.x)), y: deskY - 2 + (Math.random() - 0.5) * 6, rot: fk.rot, alt: fk.alt });
              }
              flyingKernels.splice(i, 1);
            }
          }
        }
      }

      // 2. 碗内全部玉米粒实时刚体碰撞 + 曲面碗壁滚动物理（新掉下来的玉米粒会真实撞开底下的玉米粒、自然滚铺满整只碗！）
      for (const bk of bowlKernels) {
        bk.vy += 0.36;
        bk.x += bk.vx;
        bk.y += bk.vy;
        bk.rot += bk.vr;
        bk.vx *= 0.94;
        bk.vy *= 0.96;
        bk.vr *= 0.90;
      }
      // 2 轮刚体圆球碰撞分离与动量传递（杜绝重叠成一团！）
      for (let iter = 0; iter < 2; iter++) {
        for (let i = 0; i < bowlKernels.length; i++) {
          const a = bowlKernels[i];
          for (let j = i + 1; j < bowlKernels.length; j++) {
            const b = bowlKernels[j];
            const dx = b.x - a.x, dy = b.y - a.y;
            const minD = (a.rCol || 5.8) + (b.rCol || 5.8) - 0.8;
            const d2 = dx * dx + dy * dy;
            if (d2 < minD * minD && d2 > 0.0001) {
              const d = Math.sqrt(d2);
              const nx = dx / d, ny = dy / d;
              const overlap = (minD - d) * 0.52;
              a.x -= nx * overlap; a.y -= ny * overlap;
              b.x += nx * overlap; b.y += ny * overlap;
              // 真实碰撞反弹冲量交换
              const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
              const vn = rvx * nx + rvy * ny;
              if (vn < 0) {
                const imp = -vn * 0.58;
                a.vx -= nx * imp; a.vy -= ny * imp;
                b.vx += nx * imp; b.vy += ny * imp;
                a.vr += (nx * 0.04); b.vr -= (nx * 0.04);
              }
            }
          }
        }
        // 曲面粗陶碗内壁边界约束（碗底微弧抛物线，碰到弧形内壁会顺着碗弧自然滑落！）
        for (const bk of bowlKernels) {
          let dx = bk.x - cg.bowlX;
          if (Math.abs(dx) > bowlHalfW - 7) {
            dx = Math.sign(dx) * (bowlHalfW - 7);
            bk.x = cg.bowlX + dx;
            bk.vx *= -0.35;
          }
          const u = dx / bowlHalfW;
          const wallY = bowlBottomY - u * u * 30;
          if (bk.y > wallY) {
            bk.y = wallY;
            // 沿碗弧斜率自然向低处滑滚 + 真实微弹跳
            const slope = -2 * u * (30 / bowlHalfW);
            if (bk.vy > 1.2) {
              bk.vy = -bk.vy * 0.28;
            } else {
              bk.vy = 0;
            }
            bk.vx = bk.vx * 0.86 + slope * 0.16;
            bk.vr = bk.vx * 0.12;
          }
          if (Math.abs(bk.vx) < 0.04 && Math.abs(bk.vy) < 0.06) {
            bk.vx = 0; bk.vy = 0; bk.vr *= 0.6;
          }
        }
      }
    }
  }

  // =========================================================================
  // V2 超写实实拍锤纹铜锅冰糖葫芦渲染（去掉卡通彩旗与蝴蝶结 -> 实拍手工红铜锅 + 滚烫波纹糖浆 + 原木竹签 + 玻璃脆壳咬痕！）
  // =========================================================================
  function drawCopperPan(ctx, pg, dim) {
    ctx.save();
    ctx.globalAlpha = dim;
    const panIm = FRUIT_IMGS.copper_pan;
    if (panIm && panIm.complete && panIm.naturalWidth > 0) {
      // 更大更满的扁平锤纹红铜锅（锅身大气居中、木柄自然延伸至右侧画外，不再为迁就锅柄而缩窄锅口！）
      const drawW = Math.min(W * 1.24, pg.rx * 3.12);
      const drawH = drawW * (panIm.naturalHeight / panIm.naturalWidth);
      const imgX = pg.x - drawW * 0.344;
      const imgY = pg.y - drawH * 0.521;

      // (a) 柔润棚拍双层桌面投影（紧贴锅底的深暖接触影 + 向右下柔散的环境漫反射影）
      const baseCx = imgX + drawW * 0.346;
      const baseCy = imgY + drawH * 0.905;
      const baseRx = drawW * 0.318;
      const baseRy = drawH * 0.155;
      ctx.save();
      const ambG = ctx.createRadialGradient(baseCx + 12, baseCy + 10, baseRx * 0.18, baseCx + 12, baseCy + 10, baseRx * 1.18);
      ambG.addColorStop(0, 'rgba(98, 56, 30, 0.24)');
      ambG.addColorStop(0.55, 'rgba(112, 68, 38, 0.11)');
      ambG.addColorStop(1, 'rgba(112, 68, 38, 0)');
      ctx.fillStyle = ambG;
      ctx.beginPath();
      ctx.ellipse(baseCx + 12, baseCy + 10, baseRx * 1.18, baseRy * 1.28, -0.05, 0, Math.PI * 2);
      ctx.fill();

      const aoG = ctx.createRadialGradient(baseCx, baseCy + 2, baseRx * 0.10, baseCx, baseCy + 2, baseRx * 0.84);
      aoG.addColorStop(0, 'rgba(68, 34, 16, 0.34)');
      aoG.addColorStop(0.62, 'rgba(86, 46, 22, 0.14)');
      aoG.addColorStop(1, 'rgba(86, 46, 22, 0)');
      ctx.fillStyle = aoG;
      ctx.beginPath();
      ctx.ellipse(baseCx, baseCy + 2, baseRx * 0.84, baseRy * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.drawImage(panIm, imgX, imgY, drawW, drawH);

      // 在满满的红铜锅琥珀糖浆液面内叠加细腻的实时焦糖微气泡与蘸糖琥珀波纹！
      const sRx = drawW * 0.296, sRy = drawH * 0.268;
      ctx.save();
      ctx.beginPath(); ctx.ellipse(pg.x, pg.y, sRx, sRy, 0, 0, Math.PI * 2); ctx.clip();
      for (const b of panBubbles) {
        const cycle = (tSec * b.sp + b.ph) % 2.4;
        const grow = cycle < 1.8 ? cycle / 1.8 : 1 - (cycle - 1.8) / 0.6;
        const bx = pg.x + Math.cos(b.a + tSec * 0.14) * (sRx * 0.72) * b.dist;
        const by = pg.y + Math.sin(b.a + tSec * 0.14) * (sRy * 0.70) * b.dist;
        const rr = Math.max(1.0, b.r * (0.35 + grow * 0.65));
        ctx.fillStyle = `rgba(255, 224, 148, ${0.26 * grow})`;
        ctx.beginPath(); ctx.arc(bx, by, rr, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(255, 246, 206, ${0.52 * grow})`; ctx.lineWidth = 0.75; ctx.stroke();
      }
      for (const rp of panRipples) {
        ctx.strokeStyle = `rgba(255, 244, 196, ${Math.max(0, rp.life * 0.58)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.48, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    } else {
      // 首帧贴图尚未加载完时的轻量回退
      ctx.fillStyle = '#C25E2C';
      ctx.beginPath(); ctx.ellipse(pg.x, pg.y, pg.rx, pg.ry, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 袅袅上升的极轻柔温热糖香白汽
    if (thPhase === 'raw') {
      for (const sw of steamWisps) {
        const sy = pg.y - 18 - ((tSec * sw.sp + sw.ph * 25) % 80);
        const sx = sw.x + Math.sin(tSec * 2 + sw.ph) * 9;
        const a = Math.sin(((pg.y - 18 - sy) / 80) * Math.PI) * 0.16;
        ctx.fillStyle = `rgba(255, 252, 245, ${a})`;
        ctx.beginPath(); ctx.arc(sx, sy, 11 + (pg.y - 18 - sy) * 0.11, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // 实拍草莓在原图 [-0.5, 0.5] 坐标系下的像素级精准果身轮廓点（完整包覆尖端、两侧丰润果肩至绿叶根部，绝不露边！）
  const STRAWBERRY_RING = [
    [ 0.402,  0.091],
    [ 0.408,  0.278],
    [ 0.308,  0.486],
    [ 0.092,  0.442],
    [-0.068,  0.360],
    [-0.214,  0.264],
    [-0.326,  0.092],
    [-0.274, -0.120],
    [-0.088, -0.205],
    [ 0.092, -0.266],
    [ 0.296, -0.266],
    [ 0.396, -0.086],
  ];

  // 按每款实拍水果像素级轮廓贴合绘制厚实晶莹吹糖玻璃外壳（在 fr.imgRot 坐标系内精准对齐每颗实拍图！）
  function traceFruitGlassShell(ctx, fr, r, pad = 3.6) {
    const sz = r * (fr.imgScale || 2.18);
    ctx.beginPath();
    if (fr.id === 'strawberry') {
      const cxN = 0.090, cyN = 0.091;
      const pts = STRAWBERRY_RING.map(([nx, ny]) => {
        const vx = (nx - cxN) * sz, vy = (ny - cyN) * sz;
        const d = Math.hypot(vx, vy) || 1;
        return [cxN * sz + vx * (1 + pad / d), cyN * sz + vy * (1 + pad / d)];
      });
      const n = pts.length;
      const mid0x = (pts[n - 1][0] + pts[0][0]) * 0.5;
      const mid0y = (pts[n - 1][1] + pts[0][1]) * 0.5;
      ctx.moveTo(mid0x, mid0y);
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5);
      }
    } else if (fr.id === 'grape') {
      ctx.ellipse(0, sz * 0.032, sz * 0.376 + pad, sz * 0.436 + pad, 0, 0, Math.PI * 2);
    } else if (fr.id === 'orange') {
      ctx.ellipse(0, 0, sz * 0.468 + pad, sz * 0.468 + pad, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(0, 0, sz * 0.470 + pad, sz * 0.448 + pad, 0, 0, Math.PI * 2);
    }
    ctx.closePath();
  }

  // 返回水果果体中心在竹签局部坐标系中的微调偏移（确保草莓的高光、裂纹与垂坠凝糖珠稳落果心！）
  function fruitBodyCenter(fr, r) {
    if (fr.id !== 'strawberry') return { x: 0, y: fr.id === 'grape' ? r * 0.06 : 0 };
    const sz = r * (fr.imgScale || 2.34);
    const a = fr.imgRot || 0;
    const ca = Math.cos(a), sa = Math.sin(a);
    const lx = 0.090 * sz, ly = 0.091 * sz;
    return { x: lx * ca - ly * sa, y: lx * sa + ly * ca };
  }

  function drawOneFruit(ctx, f) {
    if (f.state === 'eaten') return;
    const fr = getItemDef(f);
    const pos = fruitWorldPos(f);
    const r = fr.r;
    const jig = Math.sin(f.jiggle * Math.PI * 3) * f.jiggle * 0.09;
    const bounceX = 1 + (f.crackAnim + f.biteAnim) * 0.09 + jig;
    const bounceY = 1 + (f.crackAnim + f.biteAnim) * 0.09 - jig;
    const bc = fruitBodyCenter(fr, r);

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(skewerAng);
    ctx.scale(bounceX, bounceY);

    // 柔和悬浮投影
    ctx.fillStyle = 'rgba(98, 52, 24, 0.14)';
    ctx.beginPath(); ctx.ellipse(bc.x + 2, r * 1.02, r * 0.78, 5.2, 0, 0, Math.PI * 2); ctx.fill();

    const isBitten = f.state === 'bitten';
    if (isBitten) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r + 32, 0, Math.PI * 2);
      ctx.arc(bc.x - 10, bc.y - r * 0.72, 14.5, 0, Math.PI * 2, true);
      ctx.arc(bc.x + 5, bc.y - r * 0.80, 15.5, 0, Math.PI * 2, true);
      ctx.arc(bc.x + 18, bc.y - r * 0.56, 12.5, 0, Math.PI * 2, true);
      ctx.clip('evenodd');
    }

    // 0. 底层厚重晶莹玻璃外缘折射垫底（顶部清透冷白、底部自然重力微聚淡琥珀，既有厚重玻璃壁感又不发死！）
    if (f.coat > 0.04) {
      const c = f.coat;
      ctx.save();
      ctx.rotate(fr.imgRot || 0);
      traceFruitGlassShell(ctx, fr, r, 3.6 * c);
      const baseGlassG = ctx.createLinearGradient(-r, -r, r, r);
      baseGlassG.addColorStop(0, `rgba(255, 253, 244, ${0.34 * c})`);
      baseGlassG.addColorStop(0.55, `rgba(252, 212, 118, ${0.24 * c})`);
      baseGlassG.addColorStop(1, `rgba(232, 146, 26, ${0.36 * c})`);
      ctx.fillStyle = baseGlassG;
      ctx.fill();
      ctx.restore();
    }

    // 1. 真实微距实拍水果本体
    const im = FRUIT_IMGS[fr.id];
    if (im && im.complete && im.naturalWidth > 0) {
      ctx.save();
      ctx.rotate(fr.imgRot || 0);
      const sz = r * (fr.imgScale || 2.18);
      ctx.drawImage(im, -sz * 0.5, -sz * 0.5, sz, sz);
      ctx.restore();
    } else {
      const gg = ctx.createRadialGradient(-8, -9, 3, 0, 2, r * 1.15);
      gg.addColorStop(0, fr.bodyA); gg.addColorStop(0.55, fr.bodyB); gg.addColorStop(1, fr.bodyC);
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    }

    // 2. V2.2 超写实「厚重晶莹吹糖玻璃脆壳」：中心 94% 高透亮 + 3.8px 立体双层厚玻璃折射壳壁 + 底部琥珀重力糖珠 + 锐利窗光镜面弧！
    if (f.coat > 0.04) {
      const c = f.coat;
      const isHard = thPhase === 'glazed' || thPhase === 'done' || thPhase === 'cooling';

      ctx.save();
      // (a) 底部重力垂坠的厚实清透琥珀凝糖泪珠（一眼看出真熬冰糖浇壳的厚重玻璃感！）
      const dropX = bc.x;
      const dropY = bc.y + (fr.id === 'grape' ? r * 1.02 : r * 0.96);
      const dropG = ctx.createRadialGradient(dropX - 2.0, dropY - 1.5, 0.9, dropX, dropY + 2, 9.2 * c);
      dropG.addColorStop(0, `rgba(255, 252, 232, ${0.92 * c})`);
      dropG.addColorStop(0.42, `rgba(246, 174, 38, ${0.68 * c})`);
      dropG.addColorStop(0.82, `rgba(196, 98, 12, ${0.46 * c})`);
      dropG.addColorStop(1, 'rgba(196, 98, 12, 0)');
      ctx.fillStyle = dropG;
      ctx.beginPath();
      ctx.moveTo(dropX - 6.8 * c, dropY - 3.5 * c);
      ctx.quadraticCurveTo(dropX, dropY + 12.0 * c, dropX + 6.8 * c, dropY - 3.5 * c);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(190, 96, 14, ${0.36 * c})`;
      ctx.lineWidth = 0.85 * c;
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 255, 255, ${0.94 * c})`;
      ctx.beginPath(); ctx.ellipse(dropX - 1.8 * c, dropY + 2.0 * c, 1.9 * c, 1.15 * c, -0.3, 0, Math.PI * 2); ctx.fill();

      // (b) 100% 精准贴合果形（含完整草莓尖与果肩）的晶莹厚玻璃壳内层光影
      ctx.save();
      ctx.rotate(fr.imgRot || 0);
      traceFruitGlassShell(ctx, fr, r, 3.8 * c);
      ctx.clip();
      // 旋回统一自然窗光坐标系，确保 5 颗水果的窗光反射与重力底光方向完全一致！
      ctx.rotate(-(fr.imgRot || 0));

      // 中心 94% 高透亮 + 顶部冷白折射亮沿 + 底部自然流聚增厚的温润琥珀玻璃弯月折射层
      const menG = ctx.createLinearGradient(bc.x, bc.y - r - 4, bc.x, bc.y + r + 8);
      menG.addColorStop(0, `rgba(255, 255, 252, ${0.24 * c})`);
      menG.addColorStop(0.22, `rgba(255, 254, 245, ${0.05 * c})`);
      menG.addColorStop(0.58, 'rgba(255, 255, 255, 0)');
      menG.addColorStop(0.80, `rgba(228, 134, 16, ${0.22 * c})`);
      menG.addColorStop(1, `rgba(248, 178, 40, ${0.50 * c})`);
      ctx.fillStyle = menG;
      ctx.fillRect(bc.x - r - 18, bc.y - r - 18, (r + 18) * 2, (r + 18) * 2);

      // 清晰明显的「厚玻璃曲面柔光窗反射」（左上主弯月镜面光 + 紧邻针尖亮斑 + 右下清晰暖反光弧！）
      const gloss = isHard ? 0.98 : 0.72;
      ctx.fillStyle = `rgba(255, 255, 255, ${gloss * 0.92 * c})`;
      ctx.beginPath();
      ctx.moveTo(bc.x - r * 0.70, bc.y - r * 0.12);
      ctx.quadraticCurveTo(bc.x - r * 0.72, bc.y - r * 0.74, bc.x - r * 0.12, bc.y - r * 0.82);
      ctx.quadraticCurveTo(bc.x - r * 0.42, bc.y - r * 0.56, bc.x - r * 0.45, bc.y - r * 0.10);
      ctx.closePath();
      ctx.fill();
      // 二次高光晶点
      ctx.fillStyle = `rgba(255, 255, 255, ${gloss * 0.98 * c})`;
      ctx.beginPath(); ctx.ellipse(bc.x + r * 0.02, bc.y - r * 0.82, 3.4 * c, 1.8 * c, -0.18, 0, Math.PI * 2); ctx.fill();
      // 右下方厚玻璃环境暖反光亮弧
      ctx.strokeStyle = `rgba(255, 248, 220, ${0.66 * c})`;
      ctx.lineWidth = 2.3 * c;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(bc.x, bc.y, r * 0.88, 0.22, 1.24);
      ctx.stroke();

      // 冻结在厚玻璃糖层里的 3 颗细微熬糖小气泡
      ctx.strokeStyle = `rgba(255, 254, 245, ${0.62 * c})`;
      ctx.lineWidth = 0.8;
      [[-8, 9, 1.7], [11, 5, 1.35], [5, -11, 1.15]].forEach(([bx, by, br]) => {
        ctx.beginPath(); ctx.arc(bc.x + bx, bc.y + by, br, 0, Math.PI * 2); ctx.stroke();
      });

      // 嵌在厚脆糖表层的 4 颗香烤白芝麻
      [[-10, -8, 0.55], [11, -5, -0.45], [-8, 12, -0.6], [10, 10, 0.35]].forEach(([sx, sy, sr]) => {
        ctx.fillStyle = `rgba(128, 56, 12, ${0.24 * c})`;
        ctx.beginPath(); ctx.ellipse(bc.x + sx + 0.6, bc.y + sy + 0.8, 2.0, 1.0, sr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255, 248, 228, ${0.92 * c})`;
        ctx.beginPath(); ctx.ellipse(bc.x + sx, bc.y + sy, 1.85, 0.92, sr, 0, Math.PI * 2); ctx.fill();
      });

      // 敲裂厚脆壳时的真实玻璃蛛网碎裂折射纹
      if (f.state === 'cracked') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.lineWidth = 1.25;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bc.x - 2, bc.y - 3); ctx.lineTo(bc.x - 12, bc.y - 10); ctx.lineTo(bc.x - 20, bc.y - 6);
        ctx.moveTo(bc.x - 2, bc.y - 3); ctx.lineTo(bc.x + 10, bc.y - 12); ctx.lineTo(bc.x + 18, bc.y - 15);
        ctx.moveTo(bc.x - 2, bc.y - 3); ctx.lineTo(bc.x + 11, bc.y + 8); ctx.lineTo(bc.x + 16, bc.y + 18);
        ctx.moveTo(bc.x - 2, bc.y - 3); ctx.lineTo(bc.x - 10, bc.y + 9); ctx.lineTo(bc.x - 16, bc.y + 14);
        ctx.moveTo(bc.x - 12, bc.y - 10); ctx.lineTo(bc.x - 5, bc.y - 17);
        ctx.moveTo(bc.x + 10, bc.y - 12); ctx.lineTo(bc.x + 13, bc.y - 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(166, 78, 12, 0.36)';
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(bc.x - 1.2, bc.y - 2.1); ctx.lineTo(bc.x - 11.2, bc.y - 9.1);
        ctx.moveTo(bc.x - 1.2, bc.y - 2.1); ctx.lineTo(bc.x + 10.8, bc.y - 11.1);
        ctx.moveTo(bc.x - 1.2, bc.y - 2.1); ctx.lineTo(bc.x + 11.8, bc.y + 8.9);
        ctx.moveTo(bc.x - 1.2, bc.y - 2.1); ctx.lineTo(bc.x - 9.2, bc.y + 9.9);
        ctx.stroke();
      }
      ctx.restore();

      // (c) 厚重冰糖玻璃外壳「方向性光学双层折射壁」（左上迎光清透白金、右下重力增厚琥珀折射，彻底告别生硬描边！）
      ctx.save();
      ctx.rotate(fr.imgRot || 0);
      const wallG = ctx.createLinearGradient(-r, -r, r, r);
      wallG.addColorStop(0, `rgba(255, 254, 246, ${0.78 * c})`);
      wallG.addColorStop(0.45, `rgba(250, 198, 86, ${0.52 * c})`);
      wallG.addColorStop(1, `rgba(222, 132, 18, ${0.66 * c})`);
      traceFruitGlassShell(ctx, fr, r, 3.6 * c);
      ctx.strokeStyle = wallG;
      ctx.lineWidth = 3.2 * c;
      ctx.stroke();
      // 极细腻外玻璃折射薄沿（仅右下侧带清透焦糖玻璃边，自然不发飘！）
      const edgeG = ctx.createLinearGradient(-r, -r, r, r);
      edgeG.addColorStop(0, `rgba(236, 178, 78, ${0.24 * c})`);
      edgeG.addColorStop(0.5, `rgba(216, 134, 28, ${0.32 * c})`);
      edgeG.addColorStop(1, `rgba(182, 92, 12, ${0.46 * c})`);
      traceFruitGlassShell(ctx, fr, r, 4.7 * c);
      ctx.strokeStyle = edgeG;
      ctx.lineWidth = 0.9 * c;
      ctx.stroke();
      // 内壁锐利高光折射白线（让厚玻璃脆壳晶莹立体、吹弹可破！）
      traceFruitGlassShell(ctx, fr, r, 2.3 * c);
      ctx.strokeStyle = `rgba(255, 254, 245, ${0.86 * c})`;
      ctx.lineWidth = 1.55 * c;
      ctx.stroke();
      ctx.restore();

      // 凝壳后清透星芒微闪
      if (isHard && f.state === 'glazed') {
        const sp = Math.max(0, Math.sin(tSec * 3.0 + f.glint));
        if (sp > 0.32) {
          const sx = bc.x - r * 0.48, sy = bc.y - r * 0.60, sr = 5.4 * sp;
          ctx.fillStyle = `rgba(255, 255, 255, ${sp * 0.94})`;
          ctx.beginPath();
          ctx.moveTo(sx, sy - sr); ctx.lineTo(sx + sr * 0.22, sy - sr * 0.22); ctx.lineTo(sx + sr, sy);
          ctx.lineTo(sx + sr * 0.22, sy + sr * 0.22); ctx.lineTo(sx, sy + sr);
          ctx.lineTo(sx - sr * 0.22, sy + sr * 0.22); ctx.lineTo(sx - sr, sy); ctx.lineTo(sx - sr * 0.22, sy - sr * 0.22);
          ctx.closePath(); ctx.fill();
        }
      }
      ctx.restore();
    }

    if (isBitten) {
      ctx.restore();
      // 写实水润咬痕截面（柔和锯齿果肉湿润切口 + 崩断的晶莹糖衣微渣）
      ctx.save();
      const biteG = ctx.createLinearGradient(bc.x, bc.y - r * 0.58, bc.x, bc.y - r * 0.28);
      biteG.addColorStop(0, fr.fleshA);
      biteG.addColorStop(0.7, fr.fleshB);
      biteG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = biteG;
      ctx.beginPath();
      ctx.moveTo(bc.x - 17, bc.y - r * 0.44);
      ctx.quadraticCurveTo(bc.x - 8, bc.y - r * 0.33, bc.x, bc.y - r * 0.41);
      ctx.quadraticCurveTo(bc.x + 8, bc.y - r * 0.35, bc.x + 17, bc.y - r * 0.41);
      ctx.quadraticCurveTo(bc.x + 11, bc.y - r * 0.23, bc.x, bc.y - r * 0.25);
      ctx.quadraticCurveTo(bc.x - 11, bc.y - r * 0.23, bc.x - 17, bc.y - r * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 252, 240, 0.84)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(bc.x - 14, bc.y - r * 0.39); ctx.quadraticCurveTo(bc.x - 3, bc.y - r * 0.32, bc.x + 6, bc.y - r * 0.37); ctx.lineTo(bc.x + 14, bc.y - r * 0.35);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawTanghuluScene(ctx) {
    const pg = panGeo();

    // 1. 温暖日光手作甜品厨房桌面背景（去掉幼儿园彩旗，更高级纯净！）
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FDF8F2'); bg.addColorStop(0.55, '#F6EBE0'); bg.addColorStop(1, '#EBDAC6');
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);
    const halo = ctx.createRadialGradient(W * 0.22, H * 0.22, 18, cx, cy, W * 0.92);
    halo.addColorStop(0, 'rgba(255, 254, 250, 0.85)'); halo.addColorStop(1, 'rgba(255, 254, 250, 0)');
    ctx.fillStyle = halo; ctx.fillRect(0, -24, W, H + 104);

    // 2. 实拍浅口平底锤纹红铜熬糖锅
    const panShift = (thPhase === 'glazed' || thPhase === 'done') ? 68 : 0;
    const drawPg = { ...pg, y: pg.y + panShift };
    drawCopperPan(ctx, drawPg, (thPhase === 'glazed' || thPhase === 'done') ? 0.44 : 1.0);

    // 提签离开铜锅时，在水果底部与滚烫糖浆间拉出多股晶莹细长的「金色拔丝糖丝」！
    if (thPhase === 'raw' || thPhase === 'cooling') {
      for (const f of thFruits) {
        if (f.coat < 0.22) continue;
        const pos = fruitWorldPos(f);
        const distY = drawPg.y - pos.y;
        if (distY > 24 && distY < 155) {
          const alpha = Math.max(0, 1 - (distY - 24) / 131) * 0.72;
          ctx.save();
          ctx.strokeStyle = `rgba(235, 146, 14, ${alpha})`;
          ctx.lineWidth = Math.max(0.85, 2.5 * alpha);
          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y + 22);
          ctx.quadraticCurveTo(pos.x + Math.sin(tSec * 5 + f.idx) * 7, (pos.y + drawPg.y) * 0.5, pos.x, drawPg.y - 4);
          ctx.stroke();
          // 细微高光金丝伴行
          ctx.strokeStyle = `rgba(255, 248, 212, ${alpha * 0.75})`;
          ctx.lineWidth = 0.65;
          ctx.beginPath();
          ctx.moveTo(pos.x + 1.2, pos.y + 22);
          ctx.quadraticCurveTo(pos.x + 1.2 + Math.sin(tSec * 5 + f.idx) * 7, (pos.y + drawPg.y) * 0.5, pos.x + 1.0, drawPg.y - 4);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    if (thPhase === 'raw' && !thDragging && !autoDipAnim) {
      const bob = Math.sin(tSec * 3.6) * 3.5;
      ctx.save();
      ctx.fillStyle = 'rgba(136, 72, 24, 0.74)';
      ctx.font = '600 12.5px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('↓ 拖入平底红铜锅转圈裹满琥珀糖衣 ↓', cx, skewerRestY - 56 + bob);
      ctx.restore();
    }

    // 3. 滴落的拉丝金黄糖浆滴
    for (const d of syrupDrips) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, d.life * 0.88);
      ctx.strokeStyle = 'rgba(235, 146, 14, 0.62)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(d.x, d.y - d.len); ctx.lineTo(d.x, d.y); ctx.stroke();
      ctx.fillStyle = '#E5940C'; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,252,235,0.85)'; ctx.beginPath(); ctx.arc(d.x - 0.9, d.y - 0.9, d.r * 0.36, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 4. 超写实天然原木竹签（适配 5 颗饱满鲜果串尺寸）
    ctx.save();
    ctx.translate(skewerX, skewerY);
    ctx.rotate(skewerAng);
    // 竹签微投影
    ctx.fillStyle = 'rgba(92, 54, 24, 0.14)';
    ctx.beginPath(); ctx.roundRect(-158, 5, 336, 4.2, 2); ctx.fill();
    const stickG = ctx.createLinearGradient(0, -3.5, 0, 3.5);
    stickG.addColorStop(0, '#F7E7C6'); stickG.addColorStop(0.42, '#D9B17C'); stickG.addColorStop(0.82, '#A87948'); stickG.addColorStop(1, '#7A512A');
    ctx.fillStyle = stickG;
    ctx.beginPath();
    ctx.moveTo(-160, -3.4); ctx.lineTo(160, -3.0); ctx.lineTo(178, 0); ctx.lineTo(160, 3.0); ctx.lineTo(-160, 3.4);
    ctx.closePath(); ctx.fill();
    // 细微天然竹纤维纹与竹节环
    ctx.strokeStyle = 'rgba(116, 76, 36, 0.25)'; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(-156, -1.1); ctx.lineTo(158, -0.9); ctx.moveTo(-154, 1.4); ctx.lineTo(156, 1.1); ctx.stroke();
    ctx.fillStyle = 'rgba(128, 86, 44, 0.38)';
    ctx.fillRect(-136, -3.4, 2.5, 6.8);
    ctx.fillStyle = 'rgba(255, 245, 224, 0.45)';
    ctx.fillRect(-133.5, -3.4, 1.2, 6.8);

    // 4.5 相邻已裹糖水果之间的晶莹「琥珀玻璃糖桥」（还原手工蘸糖后连成一串的厚实玻璃质感！）
    for (let i = 0; i < thFruits.length - 1; i++) {
      const a = thFruits[i], b = thFruits[i + 1];
      if (a.state === 'eaten' || b.state === 'eaten') continue;
      const cc = Math.min(a.coat, b.coat);
      if (cc < 0.25) continue;
      const midX = (a.offset + b.offset) * 0.5;
      const bridgeG = ctx.createLinearGradient(midX, -11, midX, 13);
      bridgeG.addColorStop(0, `rgba(255, 250, 224, ${0.56 * cc})`);
      bridgeG.addColorStop(0.45, `rgba(246, 174, 38, ${0.34 * cc})`);
      bridgeG.addColorStop(1, `rgba(218, 122, 16, ${0.52 * cc})`);
      ctx.fillStyle = bridgeG;
      ctx.beginPath();
      ctx.moveTo(midX - 11, -11 * cc);
      ctx.quadraticCurveTo(midX, -5.5 * cc, midX + 11, -11 * cc);
      ctx.lineTo(midX + 11, 13 * cc);
      ctx.quadraticCurveTo(midX, 7.5 * cc, midX - 11, 13 * cc);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 253, 240, ${0.72 * cc})`;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(midX - 9, -8.5 * cc); ctx.quadraticCurveTo(midX, -4.8 * cc, midX + 9, -8.5 * cc);
      ctx.stroke();
    }
    ctx.restore();

    // 5. 5 颗灵动可爱萌水果与晶莹脆糖壳
    for (const f of thFruits) drawOneFruit(ctx, f);

    // 6. 咬碎飞溅的琥珀糖壳碎片、果汁珠与萌系爱心星光气泡
    for (const s of candyShards) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, s.life));
      ctx.translate(s.x, s.y); ctx.rotate(s.rot);
      ctx.fillStyle = s.col;
      ctx.beginPath();
      ctx.moveTo(0, -s.sz); ctx.lineTo(s.sz * 0.8, 0); ctx.lineTo(0, s.sz * 0.7); ctx.lineTo(-s.sz * 0.7, 0.2 * s.sz);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 0.9; ctx.stroke();
      ctx.restore();
    }
    for (const j of juiceDrops) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, j.life));
      ctx.fillStyle = j.col;
      ctx.beginPath(); ctx.arc(j.x, j.y, j.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(j.x - j.r * 0.3, j.y - j.r * 0.3, j.r * 0.32, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (const cp of cutePops) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, cp.life);
      ctx.translate(cp.x, cp.y);
      ctx.fillStyle = cp.col;
      const s = cp.sz * (0.7 + cp.life * 0.3);
      if (cp.kind === 'heart') {
        ctx.beginPath();
        ctx.moveTo(0, s * 0.6);
        ctx.bezierCurveTo(-s, 0, -s * 0.8, -s * 0.8, 0, -s * 0.25);
        ctx.bezierCurveTo(s * 0.8, -s * 0.8, s, 0, 0, s * 0.6);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.lineTo(s * 0.28, -s * 0.28); ctx.lineTo(s, 0);
        ctx.lineTo(s * 0.28, s * 0.28); ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.28, s * 0.28); ctx.lineTo(-s, 0); ctx.lineTo(-s * 0.28, -s * 0.28);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  // =========================================================================
  // 超写实手剥玉米粒渲染（橡木厨房案板 + 3D 圆柱丰润玉米棒 + 枕形饱满微距玉米粒 + 前后分层叶脉青翠苞叶 + 金丝玉米须 + 鳞片蜂窝芯 + 斑点粗陶碗）
  // =========================================================================
  function traceKernelPillow(ctx, hw, hh) {
    // 饱满圆润的枕形/水滴豆玉米粒轮廓（告别方格子！上下左右柔凸紧密互咬）
    ctx.beginPath();
    ctx.moveTo(0, -hh * 1.04);
    ctx.bezierCurveTo(hw * 0.92, -hh * 1.04, hw * 1.06, -hh * 0.38, hw * 0.98, hh * 0.22);
    ctx.bezierCurveTo(hw * 0.92, hh * 0.88, hw * 0.46, hh * 1.04, 0, hh * 1.04);
    ctx.bezierCurveTo(-hw * 0.46, hh * 1.04, -hw * 0.92, hh * 0.88, -hw * 0.98, hh * 0.22);
    ctx.bezierCurveTo(-hw * 1.06, -hh * 0.38, -hw * 0.92, -hh * 1.04, 0, -hh * 1.04);
    ctx.closePath();
  }

  function drawKernelShape(ctx, x, y, w, h, light, cr, isAlt, tilt = 0) {
    const hi = isAlt ? cr.altHi : cr.hi;
    const mid = isAlt ? cr.altMid : cr.mid;
    const midWarm = isAlt ? cr.altWarm : cr.midWarm;
    const lo = isAlt ? cr.altLo : cr.lo;
    const rimGlow = isAlt ? (cr.altRimGlow || cr.altHi) : (cr.rimGlow || cr.hi);
    const germ = isAlt ? cr.altGerm : cr.germ;
    ctx.save();
    ctx.translate(x, y);
    if (tilt) ctx.rotate(tilt);

    const hw = w * 0.5, hh = h * 0.5;
    traceKernelPillow(ctx, hw, hh);

    // 1. 饱满多汁甜玉米次表面径向渐变（顶偏左温润亮泽 -> 腹丰润金黄 -> 边沿焦糖深影）
    const kg = ctx.createRadialGradient(-hw * 0.26, -hh * 0.30, 0.8, 0, hh * 0.08, Math.max(w, h) * 0.82);
    kg.addColorStop(0, hi);
    kg.addColorStop(0.34, mid);
    kg.addColorStop(0.72, midWarm);
    kg.addColorStop(1, lo);
    ctx.fillStyle = kg;
    ctx.fill();

    // 2. 修复：在完整玉米粒路径上叠加真实 3D 圆柱侧向立体遮蔽阴影！
    if (light < 0.96) {
      traceKernelPillow(ctx, hw, hh);
      ctx.fillStyle = `rgba(68, 30, 4, ${(1 - light) * 0.62})`;
      ctx.fill();
    }

    // 3. 底部柔和通透反光（透亮饱满浆果感）+ 乳白胚芽小窝
    ctx.save();
    traceKernelPillow(ctx, hw, hh);
    ctx.clip();
    ctx.fillStyle = rimGlow;
    ctx.globalAlpha = 0.24 * light;
    ctx.beginPath();
    ctx.ellipse(0, hh * 0.58, hw * 0.62, hh * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = germ;
    ctx.globalAlpha = 0.34 * light;
    ctx.beginPath();
    ctx.ellipse(0, hh * 0.42, hw * 0.38, hh * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    // 饱满鲜嫩表皮双水润反光点
    if (light > 0.48) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.26 + light * 0.48})`;
      ctx.beginPath();
      ctx.ellipse(-hw * 0.28, -hh * 0.34, Math.max(1.2, w * 0.22), Math.max(1.0, h * 0.16), -0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 255, 255, ${0.18 + light * 0.26})`;
      ctx.beginPath();
      ctx.arc(hw * 0.20, -hh * 0.42, Math.max(0.7, w * 0.08), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. 颗粒间柔和深琥珀缝隙描边（完整绕枕形轮廓）
    traceKernelPillow(ctx, hw, hh);
    ctx.strokeStyle = 'rgba(92, 46, 8, 0.32)';
    ctx.lineWidth = 0.72;
    ctx.stroke();
    ctx.restore();
  }

  function traceCobPath(ctx, cg) {
    ctx.beginPath();
    ctx.moveTo(cg.x - cg.w * 0.22, cg.y - cg.h * 0.48);
    ctx.quadraticCurveTo(cg.x, cg.y - cg.h * 0.55, cg.x + cg.w * 0.22, cg.y - cg.h * 0.48);
    ctx.bezierCurveTo(cg.x + cg.w * 0.50, cg.y - cg.h * 0.24, cg.x + cg.w * 0.52, cg.y + cg.h * 0.34, cg.x + cg.w * 0.41, cg.y + cg.h * 0.49);
    ctx.quadraticCurveTo(cg.x, cg.y + cg.h * 0.54, cg.x - cg.w * 0.41, cg.y + cg.h * 0.49);
    ctx.bezierCurveTo(cg.x - cg.w * 0.52, cg.y + cg.h * 0.34, cg.x - cg.w * 0.50, cg.y - cg.h * 0.24, cg.x - cg.w * 0.22, cg.y - cg.h * 0.48);
    ctx.closePath();
  }

  // 绘制带细腻平行叶脉与嫩黄叶基的写实青翠玉米苞叶
  function drawCornHuskLeaf(ctx, cg, side, layer) {
    ctx.save();
    const isInner = layer === 1;
    const baseX = cg.x + side * (isInner ? 10 : 18);
    const baseY = cg.y + cg.h * (isInner ? 0.50 : 0.55);
    const tipX = cg.x + side * (isInner ? 86 : 112);
    const tipY = cg.y - cg.h * (isInner ? 0.24 : 0.10);
    const midOutX = cg.x + side * (isInner ? 98 : 126);
    const midOutY = cg.y + cg.h * (isInner ? 0.22 : 0.34);
    const midInX = cg.x + side * (isInner ? 56 : 74);
    const midInY = cg.y + cg.h * (isInner ? 0.14 : 0.24);

    const lg = ctx.createLinearGradient(baseX, baseY, tipX, tipY);
    if (isInner) {
      lg.addColorStop(0, '#EBF7C4'); lg.addColorStop(0.35, '#B2DD64'); lg.addColorStop(1, '#75B52F');
    } else {
      lg.addColorStop(0, '#9EC852'); lg.addColorStop(0.45, '#649F24'); lg.addColorStop(1, '#3B6E16');
    }

    // 柔和叶影
    ctx.save();
    ctx.translate(side * 3, 6);
    ctx.fillStyle = 'rgba(42, 34, 18, 0.13)';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.bezierCurveTo(midOutX, midOutY, tipX + side * 12, tipY + 46, tipX, tipY);
    ctx.bezierCurveTo(midInX, midInY, cg.x + side * 36, cg.y + cg.h * 0.42, cg.x, cg.y + cg.h * 0.52);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.bezierCurveTo(midOutX, midOutY, tipX + side * 12, tipY + 46, tipX, tipY);
    ctx.bezierCurveTo(midInX, midInY, cg.x + side * 36, cg.y + cg.h * 0.42, cg.x, cg.y + cg.h * 0.52);
    ctx.closePath();
    ctx.fill();

    // 裁切内绘多条细腻平行纵叶脉（植物写实度瞬间拉满！）
    ctx.save();
    ctx.clip();
    for (let v = -2; v <= 2; v++) {
      ctx.strokeStyle = v % 2 === 0 ? 'rgba(255, 255, 235, 0.30)' : 'rgba(38, 72, 12, 0.24)';
      ctx.lineWidth = v === 0 ? 1.3 : 0.85;
      ctx.beginPath();
      ctx.moveTo(baseX + v * 5, baseY);
      ctx.quadraticCurveTo(midOutX - side * (16 - v * 6), midOutY - 12, tipX + v * 3, tipY);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(48, 86, 16, 0.26)';
    ctx.lineWidth = 1.0;
    ctx.stroke();
    ctx.restore();
  }

  // 绘制包裹玉米底座前景的翻卷嫩青苞叶托领（彻底消除底部悬浮平切感！）
  function drawFrontHuskCollar(ctx, cg) {
    const by = cg.y + cg.h * 0.48;
    const rw = cg.w * 0.46;
    ctx.save();
    // 柔暗接缝影贴合在最底排玉米粒下方
    ctx.fillStyle = 'rgba(48, 68, 18, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cg.x, by + 2, rw * 0.96, 11, 0, 0, Math.PI);
    ctx.fill();

    // 左/右两片前景交叉轻抱玉米底部的嫩黄绿内苞叶襟
    [-1, 1].forEach((side) => {
      const collarG = ctx.createLinearGradient(cg.x, by - 6, cg.x + side * rw, by + 22);
      collarG.addColorStop(0, '#EBF7C5');
      collarG.addColorStop(0.55, '#9ED14D');
      collarG.addColorStop(1, '#5F9A22');
      ctx.fillStyle = collarG;
      ctx.beginPath();
      ctx.moveTo(cg.x - side * 12, by + 16);
      ctx.quadraticCurveTo(cg.x + side * rw * 0.55, by + 22, cg.x + side * rw * 1.12, by - 12);
      ctx.quadraticCurveTo(cg.x + side * rw * 0.62, by + 4, cg.x, by + 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(64, 108, 22, 0.26)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawCornScene(ctx) {
    const cg = cobGeo();
    const cr = CR();

    // 1. 温暖日光橡木厨房案板桌面（细腻木纹 + 左上自然窗光）
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#FBF5EA'); bg.addColorStop(0.52, '#EFE2CE'); bg.addColorStop(1, '#DEC7A8');
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);
    const sunG = ctx.createRadialGradient(W * 0.14, H * 0.14, 12, W * 0.20, H * 0.18, W * 0.88);
    sunG.addColorStop(0, 'rgba(255, 253, 246, 0.72)'); sunG.addColorStop(1, 'rgba(255, 253, 246, 0)');
    ctx.fillStyle = sunG; ctx.fillRect(0, -24, W, H + 104);

    ctx.strokeStyle = 'rgba(138, 98, 58, 0.08)'; ctx.lineWidth = 1.3;
    for (let y = 36; y < H; y += 26) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(W * 0.35, y + ((y % 52) ? 4 : -4), W * 0.7, y - 3, W, y + 2); ctx.stroke();
    }

    // 2. 底部 3D 手作窑变斑点粗陶深碗（前后双层遮挡：玉米粒真实落进碗内、堆在前碗沿后面越堆越高！）
    for (const dk of deskKernels) {
      ctx.save();
      ctx.fillStyle = 'rgba(72, 48, 22, 0.16)';
      ctx.beginPath(); ctx.ellipse(dk.x + 2, dk.y + 4, 7, 4, dk.rot, 0, Math.PI * 2); ctx.fill();
      drawKernelShape(ctx, dk.x, dk.y, 11.5, 13, 0.92, cr, dk.alt, dk.rot);
      ctx.restore();
    }

    ctx.save();
    const bx = cg.bowlX, by = cg.bowlY;
    const bBack = FRUIT_IMGS.bowl_back;
    const bFront = FRUIT_IMGS.bowl_front;
    const bowlW = 268, bowlH = 152;
    const bowlX0 = bx - bowlW * 0.5, bowlY0 = by - bowlH * 0.40;
    if (bBack && bBack.complete && bBack.naturalWidth > 0) {
      ctx.drawImage(bBack, bowlX0, bowlY0, bowlW, bowlH);
    } else {
      ctx.fillStyle = '#C9B39B';
      ctx.beginPath(); ctx.ellipse(bx, by, 90, 26, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 碗内越堆越满的已剥落玉米粒（坐落在真实粗陶碗窝内部！）
    for (const bk of bowlKernels) {
      drawKernelShape(ctx, bk.x, bk.y, bk.w * 0.94, bk.h * 0.94, 0.94, cr, bk.alt, bk.rot);
    }

    // 盖上粗陶碗前壁与前口沿（让碗里的玉米粒有真实被陶瓷碗托住的立体深度！）
    if (bFront && bFront.complete && bFront.naturalWidth > 0) {
      ctx.drawImage(bFront, bowlX0, bowlY0, bowlW, bowlH);
    }
    ctx.restore();

    // 3. 玉米棒软投影 + 双层四片带叶脉青翠苞叶
    ctx.save();
    ctx.fillStyle = 'rgba(62, 42, 18, 0.17)';
    ctx.beginPath(); ctx.ellipse(cg.x + 10, cg.y + 16, cg.w * 0.62, cg.h * 0.50, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    drawCornHuskLeaf(ctx, cg, -1, 0);
    drawCornHuskLeaf(ctx, cg, 1, 0);
    drawCornHuskLeaf(ctx, cg, -1, 1);
    drawCornHuskLeaf(ctx, cg, 1, 1);

    // 玉米底部粗壮青绿鲜切茎柄（带年轮纤维切口）
    ctx.save();
    const stemG = ctx.createLinearGradient(cg.x - 16, 0, cg.x + 16, 0);
    stemG.addColorStop(0, '#6CA22E'); stemG.addColorStop(0.45, '#BCE278'); stemG.addColorStop(1, '#52831E');
    ctx.fillStyle = stemG;
    ctx.beginPath(); ctx.roundRect(cg.x - 14, cg.y + cg.h * 0.48, 28, 26, [4, 4, 10, 10]); ctx.fill();
    ctx.fillStyle = '#EBF6CE';
    ctx.beginPath(); ctx.ellipse(cg.x, cg.y + cg.h * 0.48 + 24, 12, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 4. 立体圆顶玉米棒芯体（带 3D 圆柱明暗 + 细腻植物纤维纹理）
    ctx.save();
    const cobG = ctx.createLinearGradient(cg.x - cg.w * 0.50, 0, cg.x + cg.w * 0.50, 0);
    cobG.addColorStop(0, cr.cobDeep); cobG.addColorStop(0.28, cr.cobA); cobG.addColorStop(0.62, cr.cobA); cobG.addColorStop(1, cr.cobDeep);
    ctx.fillStyle = cobG;
    traceCobPath(ctx, cg);
    ctx.fill();

    // 5. 在玉米芯裁切范围内绘「超写实带纸质小鳞片的 3D 蜂窝玉米芯凹槽」
    ctx.clip();
    for (const k of kernels) {
      if (!k.peeled) continue;
      const p = kernelScreenPos(k, cg);
      ctx.save();
      ctx.translate(p.x, p.y);
      // 上暗下浅真实凹坑阴影（被周边玉米粒和苞片围出的深邃凹槽）
      const skG = ctx.createLinearGradient(0, -p.kh * 0.42, 0, p.kh * 0.42);
      skG.addColorStop(0, cr.socketDark);
      skG.addColorStop(0.58, cr.socketMid);
      skG.addColorStop(1, cr.socketRim);
      ctx.fillStyle = skG;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.kw * 0.45, p.kh * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      // 凹坑下唇翘起的薄纸质玉米芯小鳞片（真实剥玉米后一排排白鳞片！）
      ctx.fillStyle = cr.socketRim;
      ctx.beginPath();
      ctx.ellipse(0, p.kh * 0.27, p.kw * 0.42, p.kh * 0.14, 0, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 252, 244, 0.76)'; ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(p.kw, p.kh) * 0.40, 0.25, Math.PI - 0.25);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 6. 绘制未剥的 117 颗饱满枕形 3D 玉米粒（外列向中列紧凑叠压，饱满如真实甜玉米！）
    const colOrder = [0, 8, 1, 7, 2, 6, 3, 5, 4];
    for (const colIdx of colOrder) {
      for (const k of kernels) {
        if (k.peeled || k.c !== colIdx) continue;
        const p = kernelScreenPos(k, cg);
        drawKernelShape(ctx, p.x, p.y, p.kw * 1.12, p.kh * 1.07, p.light, cr, k.alt, k.tilt);
      }
    }

    // 7. 玉米顶部自然 S 形柔卷垂落的金丝玉米须（顺着玉米圆顶肩部轻柔垂下，细腻写实！）
    ctx.save();
    ctx.lineCap = 'round';
    for (const sk of cornSilks) {
      const sway = Math.sin(tSec * 1.5 + sk.ph) * 2.0;
      const sx = cg.x + sk.topOff;
      const sy = cg.y - cg.h * 0.48 + sk.topRise;
      ctx.strokeStyle = sk.hi ? cr.silkHi : cr.silkCol;
      ctx.lineWidth = sk.hi ? 0.95 : 0.78;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(
        cg.x + sk.c1x, sy + sk.c1y,
        cg.x + sk.c2x + sway, sy + sk.c2y,
        cg.x + sk.endX + sway * 1.3, sy + sk.endY
      );
      ctx.stroke();
    }
    ctx.restore();

    // 8. 前景翻卷嫩绿苞叶托领，轻抱玉米棒底座
    drawFrontHuskCollar(ctx, cg);

    // 9. 正在飞向粗陶碗的玉米粒
    for (const fk of flyingKernels) {
      drawKernelShape(ctx, fk.x, fk.y, fk.w, fk.h, 1.0, cr, fk.alt, fk.rot);
    }

    // 10. 清爽无遮挡的顶部极简连剥提示（悬在玉米顶上方，绝不糊在玉米粒脸上！）
    if (peelCombo >= 3 && comboTimer > 0) {
      const al = Math.min(1, comboTimer * 2.2);
      ctx.save();
      ctx.globalAlpha = al;
      ctx.font = '700 13.5px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(138, 76, 16, 0.88)';
      ctx.fillText(`拉链连剥 ×${peelCombo} 🌽`, cg.x, cg.y - cg.h * 0.5 - 24);
      ctx.restore();
    }
  }

  function draw(ctx) {
    if (M().id === 'tanghulu') drawTanghuluScene(ctx);
    else drawCornScene(ctx);
  }

  function onExit() {
    clearStripTimers();
    thDragging = false;
    cornDragging = false;
    autoDipAnim = null;
  }

  return {
    id: 'food',
    name: '美食解压工坊',
    MODES,
    get hint() { return M().hint; },
    init(h) { host = h; initTanghulu(); initCorn(); },
    onExit,
    setMode,
    resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
  };
})();
