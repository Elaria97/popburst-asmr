/* 玩法 15 · 美食解压工坊（🍡 灵动可爱冰糖葫芦裹脆壳 / 🌽 超写实手剥玉米粒）
 * - 🍡 糖葫芦：5 种鲜果串（混搭彩虹串 / 鲜草莓 / 脆青提 / 红山楂 / 糖心橘）× 暖萌小彩旗糖摊 × 锤纹铜锅咕嘟熬糖 × 竹签红丝带蝴蝶结 × 灵动会眨眼变表情的可爱水果 × 提签拉金糖丝 × 晶莹玻璃脆壳星芒 × 咔嚓裂壳咬出多汁果肉！
 * - 🌽 剥玉米：3 种玉米（金黄甜玉米 / 奶香白糯 / 紫黑花糯）× 9×13 (117 颗) 饱满自然微不规则牙形 3D 玉米粒 × 多层带叶脉青翠苞叶与金丝玉米须 × 真实鳞片蜂窝玉米芯凹槽 × 粗陶手作斑点接豆碗！
 */
const ToyFood = (() => {
  const MODES = [
    { id: 'tanghulu', name: '🍡 糖葫芦裹脆壳', hint: '把新鲜水果串拖进铜锅裹满琥珀糖浆，凝成脆壳后咔嚓咬碎！' },
    { id: 'corn_peel', name: '🌽 手剥玉米粒', hint: '顺着玉米排滑动或点按，一颗颗啵嗒剥下饱满玉米粒！' },
  ];

  // ========= 1. 冰糖葫芦实拍水果素材（4 款高清透明微距真水果，零卡通小表情！） =========
  const FRUIT_IMGS = {};
  const FRUIT_IMG_SRCS = {
    strawberry: 'assets/fr_strawberry.webp?v=114',
    grape:      'assets/th_grape.webp?v=114',
    orange:     'assets/th_orange.webp?v=114',
    hawthorn:   'assets/th_hawthorn.webp?v=114',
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

  const FRUIT_DEFS = {
    strawberry: {
      id: 'strawberry', name: '鲜草莓', swatch: '#E11D48', ring: '#E11D48', bg: '#FFF1F2',
      bodyA: '#FF6B86', bodyB: '#E11D48', bodyC: '#9F1239',
      fleshA: '#FFD9E0', fleshB: '#F43F5E', juice: '#F43F5E', r: 26, imgScale: 2.30, imgRot: -0.58,
    },
    grape: {
      id: 'grape', name: '脆青提', swatch: '#65A30D', ring: '#65A30D', bg: '#F7FEE7',
      bodyA: '#E3FCAA', bodyB: '#84CC16', bodyC: '#4D7C0F',
      fleshA: '#F0FDD6', fleshB: '#A3E635', juice: '#A3E635', r: 25, imgScale: 2.18, imgRot: 0.08,
    },
    hawthorn: {
      id: 'hawthorn', name: '红山楂', swatch: '#DC2626', ring: '#DC2626', bg: '#FEF2F2',
      bodyA: '#FB7185', bodyB: '#DC2626', bodyC: '#881337',
      fleshA: '#FEF0B8', fleshB: '#F59E0B', juice: '#EF4444', r: 25, imgScale: 2.16, imgRot: -0.06,
    },
    orange: {
      id: 'orange', name: '糖心橘', swatch: '#F97316', ring: '#F97316', bg: '#FFF7ED',
      bodyA: '#FECA8C', bodyB: '#F97316', bodyC: '#C2410C',
      fleshA: '#FFEDD5', fleshB: '#FB923C', juice: '#FB923C', r: 25, imgScale: 2.16, imgRot: 0.0,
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
  let syrupDrips = [];
  let candyShards = [];
  let juiceDrops = [];
  let cutePops = []; // 可爱小爱心与星光气泡！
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
    const py = Math.min(H - 216, Math.max(418, H * 0.65));
    return { x: cx, y: py, rx: Math.min(156, W * 0.41), ry: 55 };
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
    skewerRestY = pg.y - 146;
    skewerX = skewerRestX;
    skewerY = skewerRestY;
    skewerAng = -0.15;

    const seq = FR().seq;
    thFruits = [];
    const spacing = 46;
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
    panBubbles = Array.from({ length: 16 }, (_, i) => ({
      a: (i / 16) * Math.PI * 2,
      dist: 0.16 + ((i * 37) % 74) / 100,
      r: 3 + (i % 5) * 2.1,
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
    for (const f of thFruits) {
      f.jiggle = 1;
      const p = fruitWorldPos(f);
      spawnCutePop(p.x, p.y - 16, 'sparkle', '#FBBF24');
    }
    host && host.toast('✨ 晶莹糖衣叮咚凝壳啦！点击水果咔嚓咬碎！');
    host && host.refreshUI();
  }

  function coatFruitAt(f, amount, wx, wy) {
    if (f.coat >= 1) return;
    const prev = f.coat;
    f.coat = Math.min(1, f.coat + amount);
    f.jiggle = Math.max(f.jiggle, 0.45);
    if (Math.floor(f.coat * 5) > Math.floor(prev * 5)) {
      ASMR.syrupDip(Math.max(-0.6, Math.min(0.6, (wx - cx) / 160)));
      spawnCutePop(wx, wy - 18, Math.random() < 0.5 ? 'heart' : 'sparkle', '#FB923C');
    }
    if (Math.random() < 0.42) {
      syrupDrips.push({
        x: wx + (Math.random() - 0.5) * 18,
        y: wy + 18,
        vy: 0.6 + Math.random() * 1.2,
        len: 10 + Math.random() * 16,
        r: 3.2 + Math.random() * 2.2,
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
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2, sp = 2.0 + Math.random() * 5.2;
        candyShards.push({
          x: pos.x + (Math.random() - 0.5) * 26, y: pos.y + (Math.random() - 0.5) * 26,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.6,
          sz: 4 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35,
          col: i % 3 === 0 ? '#FEF3C7' : '#F59E0B', life: 1.2,
        });
      }
      if (candyShards.length > 90) candyShards.splice(0, candyShards.length - 90);
      spawnCutePop(pos.x, pos.y - 20, 'sparkle', '#F59E0B');
      host && host.shake(2.4);
      host && host.addScore(6, pos.x, pos.y - 32, '咔嚓裂脆壳! ✨', '#D97706');
      host && host.refreshUI();
    } else if (f.state === 'cracked') {
      f.state = 'bitten';
      f.biteAnim = 1;
      f.jiggle = 1;
      ASMR.tanghuluBite(pan);
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2, sp = 2.4 + Math.random() * 6.2;
        candyShards.push({
          x: pos.x + (Math.random() - 0.5) * 22, y: pos.y + (Math.random() - 0.5) * 22,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3.0,
          sz: 3.5 + Math.random() * 5.5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
          col: i % 2 === 0 ? '#FDE68A' : '#F59E0B', life: 1.1,
        });
      }
      if (candyShards.length > 90) candyShards.splice(0, candyShards.length - 90);
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2, sp = 1.8 + Math.random() * 4.8;
        juiceDrops.push({
          x: pos.x, y: pos.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.2,
          r: 2.5 + Math.random() * 3.5, col: fr.juice, life: 1.0,
        });
      }
      if (juiceDrops.length > 90) juiceDrops.splice(0, juiceDrops.length - 90);
      spawnCutePop(pos.x, pos.y - 22, 'heart', fr.bodyB);
      host && host.shake(3.6);
      host && host.addScore(10, pos.x, pos.y - 34, '咔嚓爆甜汁! 🍓', fr.bodyB);
      host && host.refreshUI();
    } else if (f.state === 'bitten') {
      f.state = 'eaten';
      ASMR.tanghuluBite(pan);
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2, sp = 2.0 + Math.random() * 4.6;
        juiceDrops.push({
          x: pos.x, y: pos.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.0,
          r: 2.4 + Math.random() * 3.2, col: i % 2 ? fr.juice : '#FBBF24', life: 0.95,
        });
      }
      if (juiceDrops.length > 90) juiceDrops.splice(0, juiceDrops.length - 90);
      spawnCutePop(pos.x, pos.y - 16, 'heart', '#FF4D7B');
      spawnCutePop(pos.x + 12, pos.y - 24, 'sparkle', '#FBBF24');
      host && host.shake(2.2);
      host && host.addScore(8, pos.x, pos.y - 30, '啊呜吃光! 🍡', fr.bodyB);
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

    const side = pos.x < cg.x ? -1 : 1;
    flyingKernels.push({
      x: pos.x, y: pos.y,
      vx: side * (2.0 + Math.random() * 2.8) + vx * 0.14 + (Math.random() - 0.5) * 1.4,
      vy: -3.2 - Math.random() * 2.4 + vy * 0.08,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.36,
      w: Math.max(10.5, pos.kw * 0.90),
      h: Math.max(12.5, pos.kh * 0.82),
      alt: k.alt,
      targetY: cg.bowlY - 5 + (Math.random() - 0.5) * 18,
    });

    ASMR.cornKernelPop(peelCombo, pan);
    host && host.addScore(2, pos.x, pos.y - 12, peelCombo % 6 === 0 ? `拉链连剥 ×${peelCombo}! 🌽` : '啵嗒!', CR().ring);
    if (peelCombo % 4 === 1) host && host.shake(0.8);
    const left = kernels.filter(it => !it.peeled).length;
    if (left === 0) {
      ASMR.chime(0);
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
          skewerX = cx;
          skewerY = skewerRestY + (pg.y - 10 - skewerRestY) * k;
          skewerAng = -0.15 * (1 - k);
        } else if (p < 1.35) {
          const sw = (p - 0.35) * Math.PI * 3.0;
          skewerX = cx + Math.sin(sw) * 28;
          skewerY = pg.y - 8 + Math.cos(sw * 1.5) * 8;
          skewerAng = Math.sin(sw) * 0.12;
        } else {
          autoDipAnim = null;
        }
      } else if (thPhase === 'raw' && !thDragging) {
        // 待机时轻盈可爱的呼吸浮动
        skewerY = skewerRestY + Math.sin(tSec * 2.4) * 3.5;
        skewerAng = -0.15 + Math.sin(tSec * 1.8) * 0.025;
      }

      if (thPhase === 'raw') {
        for (const f of thFruits) {
          const pos = fruitWorldPos(f);
          const inPanX = Math.abs(pos.x - pg.x) < pg.rx - 10;
          const inPanY = pos.y > pg.y - pg.ry * 0.72 && pos.y < pg.y + pg.ry * 0.75;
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
        const targetY = Math.max(255, H * 0.41);
        skewerX += (cx - skewerX) * Math.min(1, dt * 7);
        skewerY += (targetY - skewerY) * Math.min(1, dt * 7);
        skewerAng += (-0.16 - skewerAng) * Math.min(1, dt * 7);
        if (coolTimer >= 0.75) {
          thPhase = 'glazed';
          thFruits.forEach(f => { f.state = 'glazed'; });
          host && host.refreshUI();
        }
      } else {
        const targetY = Math.max(255, H * 0.41) + Math.sin(tSec * 2.2) * 3;
        skewerX += (cx - skewerX) * Math.min(1, dt * 6);
        skewerY += (targetY - skewerY) * Math.min(1, dt * 6);
        skewerAng += (-0.16 - skewerAng) * Math.min(1, dt * 6);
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
      for (let i = flyingKernels.length - 1; i >= 0; i--) {
        const fk = flyingKernels[i];
        fk.x += fk.vx; fk.y += fk.vy; fk.vy += 0.42; fk.rot += fk.vr;
        fk.vx += (cg.bowlX - fk.x) * 0.0045;
        if (fk.y >= fk.targetY) {
          if (bowlKernels.length < 120) {
            bowlKernels.push({
              x: Math.max(cg.bowlX - 74, Math.min(cg.bowlX + 74, fk.x)),
              y: cg.bowlY - 5 + (Math.random() - 0.5) * 18 - Math.min(20, bowlKernels.length * 0.18),
              rot: fk.rot, w: fk.w, h: fk.h, alt: fk.alt,
            });
          }
          flyingKernels.splice(i, 1);
        }
      }
    }
  }

  // =========================================================================
  // 灵动可爱糖葫芦渲染（小彩旗糖摊 + 红丝带竹签 + 会眨眼变表情的萌水果 + 拉丝糖浆 + 星芒脆壳！）
  // =========================================================================
  function drawFestiveBunting(ctx) {
    // 顶部柔和可爱日系糖摊小彩旗（不挡 HUD 提示栏，轻轻摇曳增添烟火气！）
    const y0 = 98;
    ctx.save();
    ctx.strokeStyle = 'rgba(180, 128, 92, 0.36)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, y0);
    ctx.quadraticCurveTo(cx, y0 + 24, W + 4, y0);
    ctx.stroke();

    const flagCols = ['#FF85A1', '#FFD166', '#95D5B2', '#FFB3C1', '#FDE68A', '#FFA8B8', '#BDE0FE'];
    const count = 7;
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const fx = u * W;
      const fy = y0 + Math.sin(u * Math.PI) * 12;
      const sway = Math.sin(tSec * 2.2 + i * 0.8) * 0.07;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(sway);
      ctx.fillStyle = flagCols[i % flagCols.length];
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.moveTo(-12, 0); ctx.lineTo(12, 0); ctx.lineTo(0, 18); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.arc(0, 6, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawCopperPan(ctx, pg, dim) {
    ctx.save();
    ctx.globalAlpha = dim;
    // 铜锅木手柄（带可爱圆润挂孔）
    ctx.save();
    ctx.translate(pg.x + pg.rx - 10, pg.y - 6);
    ctx.rotate(-0.18);
    const hG = ctx.createLinearGradient(0, -10, 0, 10);
    hG.addColorStop(0, '#C58B58'); hG.addColorStop(0.5, '#8A4E24'); hG.addColorStop(1, '#4A240E');
    ctx.fillStyle = hG;
    ctx.beginPath(); ctx.roundRect(0, -8.5, 76, 17, 8.5); ctx.fill();
    ctx.fillStyle = '#F3E3CE';
    ctx.beginPath(); ctx.arc(62, 0, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 锅底柔影
    ctx.fillStyle = 'rgba(72, 42, 18, 0.20)';
    ctx.beginPath(); ctx.ellipse(pg.x + 2, pg.y + 24, pg.rx + 12, pg.ry + 6, 0, 0, Math.PI * 2); ctx.fill();

    // 锤纹红铜锅外沿厚度
    const potG = ctx.createLinearGradient(pg.x - pg.rx, pg.y, pg.x + pg.rx, pg.y);
    potG.addColorStop(0, '#8A3818'); potG.addColorStop(0.28, '#E6945E'); potG.addColorStop(0.55, '#F8C79B');
    potG.addColorStop(0.82, '#C25E2C'); potG.addColorStop(1, '#66280E');
    ctx.fillStyle = potG;
    ctx.beginPath(); ctx.ellipse(pg.x, pg.y + 10, pg.rx + 8, pg.ry + 6, 0, 0, Math.PI * 2); ctx.fill();

    // 铜锅卷边亮环
    ctx.fillStyle = '#FAD2AA';
    ctx.beginPath(); ctx.ellipse(pg.x, pg.y, pg.rx + 6, pg.ry + 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(130, 56, 20, 0.42)'; ctx.lineWidth = 1.4; ctx.stroke();

    // 锅内滚烫琥珀糖浆液面
    const syrG = ctx.createRadialGradient(pg.x - 24, pg.y - 10, 10, pg.x, pg.y + 4, pg.rx);
    syrG.addColorStop(0, '#FEF0A8');
    syrG.addColorStop(0.35, '#F59E0B');
    syrG.addColorStop(0.78, '#C25A0A');
    syrG.addColorStop(1, '#853B0C');
    ctx.fillStyle = syrG;
    ctx.beginPath(); ctx.ellipse(pg.x, pg.y + 1, pg.rx - 4, pg.ry - 5, 0, 0, Math.PI * 2); ctx.fill();

    // 咕嘟冒泡熬糖动画
    for (const b of panBubbles) {
      const cycle = (tSec * b.sp + b.ph) % 2.4;
      const grow = cycle < 1.8 ? cycle / 1.8 : 1 - (cycle - 1.8) / 0.6;
      const bx = pg.x + Math.cos(b.a + tSec * 0.14) * (pg.rx - 22) * b.dist;
      const by = pg.y + Math.sin(b.a + tSec * 0.14) * (pg.ry - 14) * b.dist;
      const rr = Math.max(1.2, b.r * (0.4 + grow * 0.8));
      ctx.fillStyle = `rgba(255, 246, 205, ${0.46 * grow})`;
      ctx.beginPath(); ctx.arc(bx, by, rr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.68 * grow})`; ctx.lineWidth = 0.9; ctx.stroke();
    }

    ctx.fillStyle = 'rgba(255, 252, 232, 0.36)';
    ctx.beginPath(); ctx.ellipse(pg.x - 38, pg.y - 14, 52, 11, -0.14, 0, Math.PI * 2); ctx.fill();

    // 袅袅上升的温热糖香白汽
    if (thPhase === 'raw') {
      for (const sw of steamWisps) {
        const sy = pg.y - 16 - ((tSec * sw.sp + sw.ph * 25) % 86);
        const sx = sw.x + Math.sin(tSec * 2 + sw.ph) * 10;
        const a = Math.sin(((pg.y - 16 - sy) / 86) * Math.PI) * 0.24;
        ctx.fillStyle = `rgba(255, 252, 245, ${a})`;
        ctx.beginPath(); ctx.arc(sx, sy, 12 + (pg.y - 16 - sy) * 0.12, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawOneFruit(ctx, f) {
    if (f.state === 'eaten') return;
    const fr = getItemDef(f);
    const pos = fruitWorldPos(f);
    const r = fr.r;
    const jig = Math.sin(f.jiggle * Math.PI * 3) * f.jiggle * 0.09;
    const bounceX = 1 + (f.crackAnim + f.biteAnim) * 0.09 + jig;
    const bounceY = 1 + (f.crackAnim + f.biteAnim) * 0.09 - jig;

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(skewerAng);
    ctx.scale(bounceX, bounceY);

    // 柔和悬浮投影
    ctx.fillStyle = 'rgba(98, 52, 24, 0.16)';
    ctx.beginPath(); ctx.ellipse(2, r * 0.94, r * 0.76, 5.2, 0, 0, Math.PI * 2); ctx.fill();

    const isBitten = f.state === 'bitten';
    if (isBitten) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r + 18, 0, Math.PI * 2);
      ctx.arc(-8, -r * 0.72, 13, 0, Math.PI * 2, true);
      ctx.arc(5, -r * 0.80, 14, 0, Math.PI * 2, true);
      ctx.arc(16, -r * 0.56, 11, 0, Math.PI * 2, true);
      ctx.clip('evenodd');
    }

    // 1. 真实微距实拍水果本体（零卡通表情！完整呈现鲜草莓籽窝 / 阳光玫瑰青提果粉 / 鲜嫩橘络 / 大红山楂斑点！）
    const im = FRUIT_IMGS[fr.id];
    if (im && im.complete && im.naturalWidth > 0) {
      ctx.save();
      ctx.rotate(fr.imgRot || 0);
      const sz = r * (fr.imgScale || 2.18);
      ctx.drawImage(im, -sz * 0.5, -sz * 0.5, sz, sz);
      ctx.restore();
    } else {
      // 极短加载首帧回退渐变果体
      const gg = ctx.createRadialGradient(-8, -9, 3, 0, 2, r * 1.15);
      gg.addColorStop(0, fr.bodyA); gg.addColorStop(0.55, fr.bodyB); gg.addColorStop(1, fr.bodyC);
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    }

    // 2. 超写实晶莹琥珀玻璃脆糖壳（微厚外缘琥珀折射环 + 底部挂糖凝珠 + 冻结细糖泡 + 烘烤白芝麻 + 镜面反光窗！）
    if (f.coat > 0.04) {
      const c = f.coat;
      const isHard = thPhase === 'glazed' || thPhase === 'done' || thPhase === 'cooling';

      // 底部厚实晶莹琥珀挂糖滴珠
      ctx.save();
      const dropG = ctx.createRadialGradient(-2, r * 0.90, 1, 0, r * 0.98, 9.5 * c);
      dropG.addColorStop(0, `rgba(255, 245, 200, ${0.78 * c})`);
      dropG.addColorStop(0.5, `rgba(245, 158, 11, ${0.58 * c})`);
      dropG.addColorStop(1, `rgba(180, 83, 9, ${0.28 * c})`);
      ctx.fillStyle = dropG;
      ctx.beginPath(); ctx.ellipse(1, r * 0.96, 8.8 * c, 6.2 * c, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255, 255, 255, ${0.86 * c})`;
      ctx.beginPath(); ctx.arc(-2.4, r * 0.92, 1.9 * c, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 透明琥珀玻璃脆壳（中心极清透露出真实水果纹理，边缘显露厚糖衣的焦糖琥珀折射环！）
      const glazeG = ctx.createRadialGradient(-9, -10, 4, 0, 0, r + 3.5);
      glazeG.addColorStop(0, `rgba(255, 254, 244, ${0.32 * c})`);
      glazeG.addColorStop(0.48, `rgba(251, 191, 36, ${0.06 * c})`);
      glazeG.addColorStop(0.82, `rgba(217, 119, 6, ${0.28 * c})`);
      glazeG.addColorStop(0.95, `rgba(254, 243, 199, ${0.68 * c})`);
      glazeG.addColorStop(1, `rgba(255, 251, 235, ${0.25 * c})`);
      ctx.fillStyle = glazeG;
      ctx.beginPath(); ctx.arc(0, 0, r + 2.8 * c, 0, Math.PI * 2); ctx.fill();

      // 糖壳内封存的几颗微细熬糖小气泡（超真实冰糖葫芦微距细节！）
      ctx.fillStyle = `rgba(255, 252, 238, ${0.62 * c})`;
      [[-10, 8, 1.4], [12, 4, 1.1], [6, -12, 1.2], [-15, -4, 0.9]].forEach(([bx, by, br]) => {
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      });

      // 凝在脆糖表层的香烤白芝麻粒（带极淡暖影，真实诱人！）
      [[-12, -9, 0.55], [13, -6, -0.45], [-10, 12, -0.6], [11, 10, 0.35], [1, 15, 0.1]].forEach(([sx, sy, sr]) => {
        ctx.fillStyle = `rgba(146, 64, 14, ${0.28 * c})`;
        ctx.beginPath(); ctx.ellipse(sx + 0.6, sy + 0.8, 2.3, 1.2, sr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255, 249, 230, ${0.92 * c})`;
        ctx.beginPath(); ctx.ellipse(sx, sy, 2.1, 1.05, sr, 0, Math.PI * 2); ctx.fill();
      });

      // 玻璃糖衣锐利曲窗高光（凝壳后像吹糖玻璃般闪亮！）
      const gloss = isHard ? 0.92 : 0.62;
      ctx.fillStyle = `rgba(255, 255, 255, ${gloss * c})`;
      ctx.beginPath(); ctx.ellipse(-r * 0.36, -r * 0.38, r * 0.34, r * 0.14, -0.62, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-r * 0.10, -r * 0.58, r * 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255, 252, 238, ${0.72 * c})`;
      ctx.lineWidth = isHard ? 1.6 : 1.1;
      ctx.beginPath(); ctx.arc(0, 0, r + 2.2 * c, -Math.PI * 0.85, -Math.PI * 0.18); ctx.stroke();

      // 敲裂糖壳时的锐利玻璃裂纹
      if (f.state === 'cracked') {
        ctx.strokeStyle = 'rgba(180, 83, 9, 0.36)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-3, -2); ctx.lineTo(-15, -13); ctx.moveTo(-3, -2); ctx.lineTo(14, -11);
        ctx.moveTo(-3, -2); ctx.lineTo(12, 13); ctx.moveTo(-3, -2); ctx.lineTo(-13, 11);
        ctx.moveTo(4, -7); ctx.lineTo(11, -1);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 254, 245, 0.95)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // 凝壳后清透星芒微闪
      if (isHard && f.state === 'glazed') {
        const sp = Math.max(0, Math.sin(tSec * 3.2 + f.glint));
        if (sp > 0.25) {
          const sx = r * 0.54, sy = -r * 0.54, sr = 5.8 * sp;
          ctx.fillStyle = `rgba(255, 255, 255, ${sp * 0.92})`;
          ctx.beginPath();
          ctx.moveTo(sx, sy - sr); ctx.lineTo(sx + sr * 0.24, sy - sr * 0.24); ctx.lineTo(sx + sr, sy);
          ctx.lineTo(sx + sr * 0.24, sy + sr * 0.24); ctx.lineTo(sx, sy + sr);
          ctx.lineTo(sx - sr * 0.24, sy + sr * 0.24); ctx.lineTo(sx - sr, sy); ctx.lineTo(sx - sr * 0.24, sy - sr * 0.24);
          ctx.closePath(); ctx.fill();
        }
      }
    }

    if (isBitten) {
      ctx.restore();
      ctx.fillStyle = fr.fleshA;
      ctx.beginPath(); ctx.ellipse(2, -r * 0.44, r * 0.54, 5.8, 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = fr.fleshB; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.88)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-12, -r * 0.38); ctx.lineTo(-3, -r * 0.46); ctx.lineTo(9, -r * 0.40); ctx.stroke();
    }
    ctx.restore();
  }

  function drawTanghuluScene(ctx) {
    const pg = panGeo();

    // 1. 温暖柔和古风甜品糖摊背景
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FFF8F0'); bg.addColorStop(0.55, '#F9ECE0'); bg.addColorStop(1, '#EED9C4');
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);
    const halo = ctx.createRadialGradient(cx, cy - 30, 20, cx, cy - 10, 240);
    halo.addColorStop(0, 'rgba(255, 254, 250, 0.82)'); halo.addColorStop(1, 'rgba(255, 254, 250, 0)');
    ctx.fillStyle = halo; ctx.fillRect(0, -24, W, H + 104);

    // 顶部可爱暖萌小彩旗
    drawFestiveBunting(ctx);

    // 2. 熬糖铜锅
    const panShift = (thPhase === 'glazed' || thPhase === 'done') ? 54 : 0;
    const drawPg = { ...pg, y: pg.y + panShift };
    drawCopperPan(ctx, drawPg, (thPhase === 'glazed' || thPhase === 'done') ? 0.50 : 1.0);

    // 提签离开铜锅时，在水果底部与滚烫糖浆间拉出细长晶莹的「金黄拉丝糖丝」！
    if (thPhase === 'raw' || thPhase === 'cooling') {
      for (const f of thFruits) {
        if (f.coat < 0.25) continue;
        const pos = fruitWorldPos(f);
        const distY = drawPg.y - pos.y;
        if (distY > 24 && distY < 135) {
          const alpha = Math.max(0, 1 - (distY - 24) / 111) * 0.65;
          ctx.save();
          ctx.strokeStyle = `rgba(245, 158, 11, ${alpha})`;
          ctx.lineWidth = Math.max(1.0, 2.8 * alpha);
          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y + 22);
          ctx.quadraticCurveTo(pos.x + Math.sin(tSec * 5 + f.idx) * 6, (pos.y + drawPg.y) * 0.5, pos.x, drawPg.y - 4);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    if (thPhase === 'raw' && !thDragging && !autoDipAnim) {
      const bob = Math.sin(tSec * 4) * 4.5;
      ctx.save();
      ctx.fillStyle = 'rgba(180, 83, 9, 0.68)';
      ctx.font = '700 12px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('↓ 拖进铜锅里转圈裹满金黄琥珀糖浆 ↓', cx, pg.y - pg.ry - 20 + bob);
      ctx.restore();
    }

    // 3. 滴落的拉丝金黄糖浆滴
    for (const d of syrupDrips) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, d.life * 0.88);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(d.x, d.y - d.len); ctx.lineTo(d.x, d.y); ctx.stroke();
      ctx.fillStyle = '#F59E0B'; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.beginPath(); ctx.arc(d.x - 1, d.y - 1, d.r * 0.38, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 4. 竹签主体 + 手柄端喜庆可爱小红绳蝴蝶结（随晃动轻轻摆动！）
    ctx.save();
    ctx.translate(skewerX, skewerY);
    ctx.rotate(skewerAng);
    const stickG = ctx.createLinearGradient(0, -4, 0, 4);
    stickG.addColorStop(0, '#F8E4BD'); stickG.addColorStop(0.5, '#D5AA7A'); stickG.addColorStop(1, '#8D6035');
    ctx.fillStyle = stickG;
    ctx.beginPath();
    ctx.moveTo(-142, -3.6); ctx.lineTo(148, -3); ctx.lineTo(164, 0); ctx.lineTo(148, 3); ctx.lineTo(-142, 3.6);
    ctx.closePath(); ctx.fill();
    // 可爱珊瑚红丝带蝴蝶结与飘带（系在左侧竹签握把上！）
    const bx = -124;
    const ribSway = Math.sin(tSec * 3.2) * 3 + Math.max(-8, Math.min(8, -skewerVelX * 0.4));
    ctx.strokeStyle = '#FF4D7B'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, 2); ctx.quadraticCurveTo(bx - 10, 14, bx - 14 + ribSway, 24);
    ctx.moveTo(bx, 2); ctx.quadraticCurveTo(bx + 8, 15, bx + 10 + ribSway, 25);
    ctx.stroke();
    ctx.fillStyle = '#FF4D7B';
    ctx.beginPath(); ctx.ellipse(bx - 8, -3, 8, 5, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx + 8, -3, 8, 5, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFE08A';
    ctx.beginPath(); ctx.arc(bx, -1, 3.8, 0, Math.PI * 2); ctx.fill();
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

    // 2. 底部手作窑变斑点粗陶深碗 + 桌角 3 颗散落写实玉米粒
    for (const dk of deskKernels) {
      ctx.save();
      ctx.fillStyle = 'rgba(72, 48, 22, 0.18)';
      ctx.beginPath(); ctx.ellipse(dk.x + 2, dk.y + 4, 7, 4, dk.rot, 0, Math.PI * 2); ctx.fill();
      drawKernelShape(ctx, dk.x, dk.y, 11.5, 13, 0.92, cr, dk.alt, dk.rot);
      ctx.restore();
    }

    ctx.save();
    const bx = cg.bowlX, by = cg.bowlY;
    // 真实接地柔和影
    ctx.fillStyle = 'rgba(68, 44, 22, 0.20)';
    ctx.beginPath(); ctx.ellipse(bx + 3, by + 35, 76, 16, 0, 0, Math.PI * 2); ctx.fill();
    // 温润圆弧粗陶碗腹（饱满上宽下收的真实陶瓷碗廓，告别扁盖子！）
    const bowlBody = ctx.createLinearGradient(bx - 92, by, bx + 92, by + 34);
    bowlBody.addColorStop(0, '#72533D'); bowlBody.addColorStop(0.28, '#CEAF92'); bowlBody.addColorStop(0.68, '#9A785D'); bowlBody.addColorStop(1, '#583B28');
    ctx.fillStyle = bowlBody;
    ctx.beginPath();
    ctx.moveTo(bx - 92, by - 1);
    ctx.bezierCurveTo(bx - 88, by + 26, bx - 56, by + 38, bx, by + 38);
    ctx.bezierCurveTo(bx + 56, by + 38, bx + 88, by + 26, bx + 92, by - 1);
    ctx.closePath();
    ctx.fill();
    // 粗陶圈足底环
    ctx.fillStyle = '#5D402C';
    ctx.beginPath(); ctx.ellipse(bx, by + 36, 46, 5.5, 0, 0, Math.PI * 2); ctx.fill();

    // 碗内釉白米色 + 窑变细陶点
    const bowlIn = ctx.createRadialGradient(bx - 22, by - 8, 8, bx, by, 92);
    bowlIn.addColorStop(0, '#FFFDF9'); bowlIn.addColorStop(0.65, '#EFE5D6'); bowlIn.addColorStop(1, '#C5AF94');
    ctx.fillStyle = bowlIn;
    ctx.beginPath(); ctx.ellipse(bx, by - 2, 88, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(bx, by - 2, 87, 21, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(130, 96, 68, 0.18)';
    for (let i = 0; i < 24; i++) {
      const sx = bx - 78 + ((i * 41) % 156);
      const sy = by - 18 + ((i * 19) % 34);
      ctx.beginPath(); ctx.arc(sx, sy, 0.9 + (i % 2) * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // 碗口釉面描边与暖高光
    ctx.strokeStyle = '#9C7A5E'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(bx, by - 2, 89, 22.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 252, 245, 0.78)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(bx, by - 2, 87, 21, 0, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();

    // 碗内越堆越满的已剥落玉米粒！
    for (const bk of bowlKernels) {
      drawKernelShape(ctx, bk.x, bk.y, bk.w * 0.92, bk.h * 0.92, 0.92, cr, bk.alt, bk.rot);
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
