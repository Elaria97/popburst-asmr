/* 玩法 27 · 自然白噪音窗景（ToyNature / nature_env）
 * 6 种电影级写实交互自然助眠声景 × 实时立体声白噪音合成：
 * 1. 🌧️ 窗外下雨：胡桃木对开实木窗（支持一键开窗/关窗，视觉推窗+声学闷润/清冽实时切换！）+ 3D 挂珠折射雨滴 + 窗台热茶小绿植 + 远山万家灯火 + 手机外放清晰可闻的「⛈️ 温柔远雷」与「⚡ 闪电惊雷（分叉天际闪电+霹雳炸雷）」！
 * 2. 🌸 花田微风：新海诚暖阳花海丘陵 + 柔光云朵与随风涌动花浪 + 飘飞花瓣蒲公英，划屏拂起花香微风！
 * 3. ❄️ 静谧小雪：微光极光星夜 + 积雪远山松林 + 炊烟袅袅暖灯小木屋 + 三层景深轻盈飘雪！
 * 4. 🌨️ 极地暴雪：温暖木屋霜花木窗视角，屋内暖光隔窗听窗外狂风暴雪呼啸横飞，安全感拉满！
 * 5. 🏞️ 山涧小溪：林间丁达尔斑驳光束 + 翡翠清溪水底卵石焦散水光 + 苔藓蕨叶 + 点溪面投石溅涟漪！
 * 6. 🌊 海岸海浪：晚霞暮色星海 + 镜面湿沙滩倒影 + 与潮汐声完全同频呼吸的层层蕾丝白沫海浪！
 */
const ToyNature = (() => {
  const SCENES = [
    {
      id: 'rain', name: '🌧️ 窗外下雨', dark: true,
      descClosed: '关窗闷润听雨 · 划玻璃拨雨滴',
      descOpen: '开窗直听夜雨 · 晚风清冽扑面',
      desc: '关窗闷润听雨 · 划玻璃拨雨滴',
      hint: '可自由开关窗户感受室内外雨声变化，还可触发温柔远雷或闪电惊雷！',
      surgeLabel: '⛈️ 温柔远雷',
      surgeToast: '⛈️ 远处云层滚过一阵低沉温柔的闷雷…',
    },
    {
      id: 'meadow', name: '🌸 花田微风', dark: false,
      desc: '手绘吉卜力花海 · 鸟鸣蝴蝶翩跹',
      hint: '指尖轻划花海掀动阵阵微风，听清脆林间鸟鸣、看蝴蝶翩翩起舞！',
      surgeLabel: '🐦 鸟鸣拂风',
      surgeToast: '🌸 一阵暖风拂过花海，林间鸟儿清脆鸣唱、彩蝶翩翩起舞…',
    },
    {
      id: 'snow_light', name: '❄️ 静谧小雪', dark: true,
      desc: '星夜极光暖屋 · 雪花轻飘极静助眠',
      hint: '在暖灯木屋旁静看雪花轻落，沉浸冬夜万籁俱寂的包裹感！',
      surgeLabel: '❄️ 雪舞微涡',
      surgeToast: '❄️ 细碎雪晶在星夜中轻轻打旋飘落…',
    },
    {
      id: 'blizzard', name: '🌨️ 极地暴雪', dark: true,
      descClosed: '整块霜花玻璃隔寒 · 室内暖灯听暴雪',
      descOpen: '整扇玻璃已上推 · 极地狂风扑面而来',
      desc: '整块霜花玻璃隔寒 · 室内暖灯听暴雪',
      hint: '整块全景玻璃支持一键或上下滑动开关窗，感受隔窗暖意与开窗极地寒风！',
      surgeLabel: '💨 强风呼啸',
      surgeToast: '🌨️ 一股极地阵风裹着大雪呼啸掠过木屋…',
    },
    {
      id: 'stream', name: '🏞️ 山涧小溪', dark: false,
      desc: '清澈林间溪流 · 点溪面投石溅水花',
      hint: '轻点透亮溪面投石溅水，聆听清脆潺潺流水与石间水泡声！',
      surgeLabel: '🪨 投石溅水',
      surgeToast: '🏞️ 咕咚！小石子落入山涧溅起一圈圈清凉涟漪～',
    },
    {
      id: 'ocean', name: '🌊 海岸海浪', dark: true,
      desc: '晚霞海滩潮汐 · 海浪与声景同频呼吸',
      hint: '跟着潮起潮落放慢呼吸，也可轻划呼唤一朵温柔海浪！',
      surgeLabel: '🌊 涌起大浪',
      surgeToast: '🌊 一朵满载白沫的温柔海浪缓缓卷上细沙…',
    },
  ];

  const INTENSITIES = [
    { label: '轻柔', val: 0.48 },
    { label: '适中', val: 0.76 },
    { label: '沉浸强', val: 1.00 },
  ];

  // 确定性远景星点、城市窗灯、水底鹅卵石（零闪烁）
  const STARS = Array.from({ length: 42 }, (_, i) => ({
    u: ((i * 37 + 11) % 96 + 2) / 100,
    v: ((i * 53 + 7) % 44 + 4) / 100,
    r: 0.7 + (i % 3) * 0.55,
    ph: i * 1.3,
  }));
  const CITY_TOWERS = Array.from({ length: 13 }, (_, i) => ({
    u: (i / 12.5) + 0.01,
    w: 0.065 + (i % 4) * 0.018,
    h: 0.07 + ((i * 31) % 10) * 0.014,
    lit: (i * 7) % 5,
  }));
  const PEBBLES = Array.from({ length: 24 }, (_, i) => ({
    u: 0.22 + ((i * 37 + 5) % 56) / 100,
    v: 0.14 + ((i * 59 + 11) % 72) / 100,
    rx: 7 + (i % 4) * 4.5,
    ry: 5 + (i % 3) * 3.2,
    rot: (i * 0.7) % Math.PI,
    col: ['#475569', '#57534E', '#3F6258', '#64748B', '#78716C'][i % 5],
  }));

  // 手绘水彩插画背景图预加载（花田微风 / 山涧小溪 / 海岸海浪）
  const BG_SRCS = {
    meadow: 'assets/nat_meadow.webp?v=180',
    stream: 'assets/nat_stream.webp?v=180',
    ocean:  'assets/nat_ocean.webp?v=180',
  };
  const bgImgs = {};
  function preloadBgImgs() {
    Object.keys(BG_SRCS).forEach(k => {
      if (bgImgs[k]) return;
      const im = new Image();
      im.src = BG_SRCS[k];
      bgImgs[k] = im;
    });
  }
  function drawPaintedBackdrop(ctx, key, driftX = 0, driftY = 0) {
    const im = bgImgs[key];
    if (!im || !im.complete || !im.naturalWidth) return false;
    // 覆盖刘海屏顶部偏移与底部安全区，实现真全屏 0 断层无裁切铺满！
    const topY = -64, fullH = H + 180;
    const scale = Math.max((W + 16) / im.naturalWidth, (fullH + 16) / im.naturalHeight);
    const dw = im.naturalWidth * scale;
    const dh = im.naturalHeight * scale;
    const dx = (W - dw) * 0.5 + driftX;
    const dy = topY + (fullH - dh) * 0.5 + driftY;
    ctx.drawImage(im, dx, dy, dw, dh);
    return true;
  }

  let host = null;
  let W = 390, H = 560;
  let sceneIdx = 0;
  let intIdx = 1;
  let playing = true;
  let clock = 0;
  let gust = 0;
  let thunderFlash = 0;
  let winOpen = false;     // 下雨模式窗户开关状态
  let winOpenProg = 0;     // 0=关窗 -> 1=开窗 平滑动画插值
  let blizWinOpen = false; // 暴雪模式整块全景玻璃窗户开关状态
  let blizWinProg = 0;     // 0=关窗 -> 1=整块玻璃上推开窗 平滑插值
  let lightningBolts = []; // 实时分叉天际闪电折线

  // 各场景粒子池
  let rainDrops = [];
  let glassDrops = [];
  let petals = [];
  let butterflies = [];    // 花田手绘翩跹彩蝶（双翅扇动 + 自然轨迹！）
  let skyBirds = [];       // 花田/海岸远空轻盈飞鸟
  let snowFlakes = [];
  let streamLeaves = [];
  let streamRipples = [];
  let tossedStones = [];   // 正在抛向溪面的 3D 鹅卵石（抛物线飞行！）
  let sunkenStones = [];   // 落入清澈溪底微微闪光的湿润鹅卵石
  let splashDrops = [];    // 投石入水溅起的晶莹水花微珠
  let oceanWaveT = 0;
  let oceanExtra = 0;

  const S = () => SCENES[sceneIdx];
  const INT = () => INTENSITIES[intIdx];

  function seedParticles() {
    rainDrops = Array.from({ length: 95 }, () => ({
      x: Math.random() * 460, y: Math.random() * 780,
      len: 16 + Math.random() * 24, spd: 420 + Math.random() * 260,
      a: 0.20 + Math.random() * 0.34, layer: Math.random() < 0.35 ? 1 : 0,
    }));
    glassDrops = Array.from({ length: 36 }, (_, i) => ({
      x: 30 + Math.random() * 330,
      y: 92 + Math.random() * 440,
      r: i < 14 ? (1.8 + Math.random() * 1.6) : (3.2 + (i % 5) * 1.15),
      vy: i < 14 ? (1.2 + Math.random() * 3) : (7 + Math.random() * 18),
      trail: i < 14 ? 0 : (18 + (i % 4) * 12),
      wobble: Math.random() * 6.28,
    }));
    const bfPals = [
      { wingA: '#FDE047', wingB: '#F59E0B', rim: '#78350F' }, // 暖金凤蝶
      { wingA: '#BAE6FD', wingB: '#38BDF8', rim: '#0369A1' }, // 天蓝闪蝶
      { wingA: '#FBCFE8', wingB: '#F472B6', rim: '#9D174D' }, // 樱粉蝶
      { wingA: '#FFFBEB', wingB: '#FDE68A', rim: '#92400E' }, // 奶白粉蝶
      { wingA: '#DDD6FE', wingB: '#A78BFA', rim: '#5B21B6' }, // 薰衣草紫蝶
    ];
    butterflies = Array.from({ length: 6 }, (_, i) => ({
      x: 55 + (i * 58) % 290,
      y: 280 + (i % 3) * 95 + Math.random() * 40,
      vx: (i % 2 ? 1 : -1) * (16 + Math.random() * 14),
      vy: (Math.random() - 0.5) * 14,
      sz: 8.5 + (i % 3) * 2.2,
      flapPh: Math.random() * 6.28,
      flapSpd: 9.5 + Math.random() * 3.5,
      pal: bfPals[i % bfPals.length],
    }));
    skyBirds = Array.from({ length: 3 }, (_, i) => ({
      x: 40 + i * 115,
      y: 138 + i * 32,
      vx: 16 + i * 5,
      sz: 6.5 + (i % 2) * 2.2,
      ph: i * 2.1,
    }));
    petals = Array.from({ length: 32 }, (_, i) => ({
      x: Math.random() * 420, y: 120 + Math.random() * 480,
      vx: 22 + Math.random() * 26, vy: -8 + Math.random() * 20,
      r: 3 + (i % 4) * 1.4, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 2.6,
      dandelion: i % 3 === 0,
      col: i % 2 === 0 ? '#FFD1DC' : '#FFF9EB',
    }));
    snowFlakes = Array.from({ length: 110 }, (_, i) => ({
      x: Math.random() * 460, y: Math.random() * 780,
      layer: i % 3,
      r: (i % 3 === 0 ? 1.8 : i % 3 === 1 ? 3.2 : 5.6) + Math.random() * 1.5,
      ph: Math.random() * 6.28,
      spd: 24 + (i % 3) * 22 + Math.random() * 16,
    }));
    streamLeaves = Array.from({ length: 6 }, (_, i) => ({
      x: 110 + (i * 38) % 170, y: 120 + i * 95,
      rot: i * 1.1, vr: 0.4 + (i % 3) * 0.3,
      col: i % 3 === 0 ? '#EA580C' : (i % 2 === 0 ? '#4ADE80' : '#86EFAC'),
    }));
    streamRipples = [];
    tossedStones = [];
    sunkenStones = [];
    splashDrops = [];
    lightningBolts = [];
  }

  // 小雪立体漩涡 & 暴雪狂风呼啸冲击态
  let snowVortex = { life: 0, maxLife: 2.6, x: 195, y: 310, spin: 0 };
  let vortexFlakes = [];
  let blizzardSurge = 0; // 0..1 暴风呼啸强烈视觉冲击
  let blizzardPelts = []; // 暴雪冰粒击打霜窗的微粒

  function spawnSnowVortex(cx, cy) {
    snowVortex = {
      life: 2.6,
      maxLife: 2.6,
      x: Math.max(W * 0.26, Math.min(W * 0.74, cx)),
      y: Math.max(H * 0.24, Math.min(H * 0.50, cy)),
      spin: 0,
    };
    vortexFlakes = [];
    for (let i = 0; i < 76; i++) {
      vortexFlakes.push({
        ang: (i / 76) * Math.PI * 2 + Math.random() * 0.6,
        rad: 10 + Math.random() * 128,
        vr: 26 + Math.random() * 38,
        va: 3.2 + Math.random() * 2.9,
        r: 1.4 + Math.random() * 3.1,
        star: i % 5 === 0,
        bokeh: i % 3 === 0,
        alpha: 0.55 + Math.random() * 0.45,
      });
    }
  }

  function spawnBlizzardPelts() {
    for (let i = 0; i < 28; i++) {
      blizzardPelts.push({
        x: Math.random() * W,
        y: 80 + Math.random() * (H - 260),
        r: 1.6 + Math.random() * 3.0,
        vx: -(320 + Math.random() * 260),
        vy: 60 + Math.random() * 110,
        life: 0.7 + Math.random() * 1.4,
        maxLife: 2.1,
      });
    }
    if (blizzardPelts.length > 64) blizzardPelts.splice(0, blizzardPelts.length - 64);
  }

  function spawnLightningBolt(startX = W * (0.28 + Math.random() * 0.44)) {
    // 递归构建极具张力的天际分叉闪电路径（主干 + 3 条细电弧分叉！）
    const pts = [{ x: startX, y: 68 }];
    let cx = startX, cy = 68;
    const targetY = H * (0.46 + Math.random() * 0.12);
    const branches = [];
    while (cy < targetY) {
      cy += 18 + Math.random() * 24;
      cx += (Math.random() - 0.5) * 34;
      cx = Math.max(36, Math.min(W - 36, cx));
      pts.push({ x: cx, y: cy });
      if (branches.length < 4 && cy > 120 && Math.random() < 0.38) {
        const bPts = [{ x: cx, y: cy }];
        let bx = cx, by = cy;
        const dir = Math.random() < 0.5 ? -1 : 1;
        for (let k = 0; k < 3; k++) {
          bx += dir * (14 + Math.random() * 18);
          by += 14 + Math.random() * 18;
          bPts.push({ x: bx, y: by });
        }
        branches.push(bPts);
      }
    }
    lightningBolts.push({ pts, branches, life: 1.0 });
    if (lightningBolts.length > 3) lightningBolts.shift();
  }

  function syncTheme() {
    const isDark = !!S().dark;
    if (typeof GameGlobal !== 'undefined' && typeof GameGlobal.__setDarkTheme === 'function') {
      GameGlobal.__setDarkTheme(isDark);
    }
    const playEl = document.getElementById('play');
    if (!playEl || !playEl.classList.contains('active')) return;
    document.body.classList.toggle('dark', isDark);
  }

  const isCurWinOpen = () => (S().id === 'blizzard' ? blizWinOpen : winOpen);

  function syncAudio() {
    ASMR.natureSetWindow && ASMR.natureSetWindow(isCurWinOpen(), false);
    if (playing) ASMR.natureStart(S().id, INT().val);
    else ASMR.natureStop();
  }

  function init(h) {
    host = h;
    preloadBgImgs();
    seedParticles();
    playing = true;
    winOpenProg = winOpen ? 1 : 0;
    blizWinProg = blizWinOpen ? 1 : 0;
    syncTheme();
    syncAudio();
  }

  function onEnter() {
    syncTheme();
    syncAudio();
  }

  function onExit() {
    dragPrev = null;
    ASMR.natureStop();
  }

  function resize(w, h) { W = w; H = h; }

  function launchStreamStone(tx, ty) {
    // 将落水目标温柔约束在溪流中央区域，确保每次投石都能清脆落水！
    const targetX = Math.max(W * 0.22, Math.min(W * 0.78, tx));
    const targetY = Math.max(H * 0.26, Math.min(H * 0.68, ty));
    const stoneCols = [
      { hi: '#CBD5E1', mid: '#64748B', lo: '#334155' },
      { hi: '#D6D3D1', mid: '#78716C', lo: '#44403C' },
      { hi: '#A7F3D0', mid: '#4D7C6F', lo: '#1E3A34' },
      { hi: '#E7E5E4', mid: '#8C7A68', lo: '#4A3F35' },
    ];
    tossedStones.push({
      sx: W * (0.42 + Math.random() * 0.16),
      sy: H - 150,
      tx: targetX,
      ty: targetY,
      t: 0,
      dur: 0.42,
      arcH: 76 + Math.random() * 34,
      r: 10.5 + Math.random() * 3.5,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 10,
      col: stoneCols[Math.floor(Math.random() * stoneCols.length)],
    });
    if (tossedStones.length > 8) tossedStones.shift();
  }

  function triggerSurge(x = W * 0.5, y = H * 0.46, forceKind = null) {
    const s = S();
    const kind = forceKind || s.id;
    const pan = Math.max(-0.5, Math.min(0.5, (x - W * 0.5) / (W * 0.5)));

    if (kind === 'stream') {
      // 投石：先抛出真实 3D 鹅卵石，入水瞬间再炸开水花 + 涟漪 + 咕咚落水声！
      launchStreamStone(x, y);
      host && host.addScore(4, x, y - 24, '🪨 投石入溪 ✨', '#0F766E');
      return;
    }

    ASMR.natureAccent(kind, pan);
    gust = Math.min(2.4, gust + 1.3);

    if (kind === 'lightning') {
      thunderFlash = 1.25;
      spawnLightningBolt(W * (0.26 + Math.random() * 0.48));
      for (const d of glassDrops) d.vy += 38;
      host && host.shake && host.shake(2.6);
      host && host.addScore(6, x, y - 24, '⚡ 闪电惊雷!', '#E0F2FE');
      return;
    }

    if (s.id === 'rain') {
      thunderFlash = 0.72;
      for (const d of glassDrops) d.vy += 24;
    } else if (s.id === 'snow_light') {
      spawnSnowVortex(x, Math.min(y, H * 0.42));
    } else if (s.id === 'blizzard') {
      blizzardSurge = 1.0;
      gust = 2.6;
      spawnBlizzardPelts();
      host && host.shake && host.shake(2.2);
    } else if (s.id === 'ocean') {
      oceanExtra = Math.min(1, oceanExtra + 0.75);
    } else if (s.id === 'meadow') {
      // 拂风唤起花瓣 + 惊起一只轻盈蝴蝶飞舞！
      for (let i = 0; i < 6; i++) {
        petals.push({
          x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 40,
          vx: 55 + Math.random() * 48, vy: -22 + Math.random() * 20,
          r: 4 + Math.random() * 3, rot: Math.random() * 6, vr: 3.5,
          dandelion: i % 2 === 0, col: '#FFD1DC',
        });
      }
      if (petals.length > 52) petals.splice(0, petals.length - 52);
      const bf = butterflies[Math.floor(Math.random() * butterflies.length)];
      if (bf) { bf.x = x; bf.y = y; bf.vx = (Math.random() < 0.5 ? -1 : 1) * 34; bf.vy = -26; bf.flapSpd = 16; }
    }
    host && host.addScore(4, x, y - 24, s.surgeLabel.replace(/^[^\s]+\s*/, '') + ' ✨', s.dark ? '#93C5FD' : '#16A34A');
  }

  let dragPrev = null;
  let blizDrag = null;
  function setBlizzardWindow(open) {
    const next = !!open;
    if (blizWinOpen === next) return;
    blizWinOpen = next;
    if (!playing) { playing = true; syncAudio(); }
    ASMR.natureSetWindow && ASMR.natureSetWindow(blizWinOpen, true);
    if (blizWinOpen) {
      gust = Math.max(gust, 1.5);
      blizzardSurge = Math.max(blizzardSurge, 0.55);
      spawnBlizzardPelts();
    }
    host && host.toast(blizWinOpen ? '🌬️ 已上推整块全景玻璃窗，凛冽极地暴风雪扑面而来！' : '🪟 已合上整块霜花玻璃窗，室内暖灯隔窗听暴雪～');
    host && host.refreshUI();
  }

  function onDown(x, y) {
    if (!playing) { playing = true; syncAudio(); host && host.refreshUI(); }
    dragPrev = { x, y };
    if (S().id === 'stream') {
      triggerSurge(x, y);
    } else if (S().id === 'meadow') {
      triggerSurge(x, y);
    } else if (S().id === 'rain') {
      if (!winOpen) {
        for (const d of glassDrops) {
          if (Math.hypot(d.x - x, d.y - y) < 58) d.vy = Math.max(d.vy, 55 + Math.random() * 35);
        }
      }
      ASMR.pop(1.3, (x - W * 0.5) / (W * 0.5), true);
    } else if (S().id === 'snow_light') {
      triggerSurge(x, y);
    } else if (S().id === 'blizzard') {
      blizDrag = { x0: x, y0: y, toggled: false };
    } else {
      gust = Math.min(2.0, gust + 0.65);
    }
  }

  function onMove(x, y) {
    if (!dragPrev) return;
    const dx = x - dragPrev.x, dy = y - dragPrev.y;
    const spd = Math.hypot(dx, dy);
    dragPrev = { x, y };
    if (S().id === 'blizzard' && blizDrag && !blizDrag.toggled) {
      const totalDy = y - blizDrag.y0;
      if (totalDy < -44 && !blizWinOpen) {
        blizDrag.toggled = true;
        setBlizzardWindow(true);
        return;
      }
      if (totalDy > 44 && blizWinOpen) {
        blizDrag.toggled = true;
        setBlizzardWindow(false);
        return;
      }
    }
    if (spd > 3) {
      gust = Math.min(2.4, gust + spd * 0.015);
      if (S().id === 'rain' && !winOpen) {
        for (const d of glassDrops) {
          if (Math.hypot(d.x - x, d.y - y) < 40) { d.x += dx * 0.35; d.y += Math.max(2, dy * 0.4); d.vy += 18; }
        }
      } else if (S().id === 'stream' && Math.random() < 0.25) {
        streamRipples.push({ x, y, r: 4, life: 0.78 });
        if (streamRipples.length > 48) streamRipples.splice(0, streamRipples.length - 48);
      }
    }
  }

  function onUp() {
    if (S().id === 'blizzard' && blizDrag) {
      const bd = blizDrag;
      blizDrag = null;
      if (!bd.toggled) triggerSurge(bd.x0, bd.y0);
    }
    dragPrev = null;
  }

  function update(dt) {
    clock += dt;
    gust = Math.max(0, gust - dt * 0.85);
    thunderFlash = Math.max(0, thunderFlash - dt * 1.85);
    oceanExtra = Math.max(0, oceanExtra - dt * 0.25);
    blizzardSurge = Math.max(0, blizzardSurge - dt * 0.42);
    if (snowVortex.life > 0) {
      snowVortex.life = Math.max(0, snowVortex.life - dt);
      snowVortex.spin += dt * 4.8;
      snowVortex.x += Math.sin(clock * 1.6) * 14 * dt;
      snowVortex.y += Math.cos(clock * 1.3) * 8 * dt;
      for (const vf of vortexFlakes) {
        vf.ang += vf.va * dt;
        vf.rad += vf.vr * dt * (snowVortex.life > 0.7 ? 0.52 : 1.15);
        if (vf.rad > 155) vf.rad = 14 + Math.random() * 24;
      }
    }
    for (let i = blizzardPelts.length - 1; i >= 0; i--) {
      const bp = blizzardPelts[i];
      bp.x += bp.vx * dt;
      bp.y += bp.vy * dt;
      bp.life -= dt;
      if (bp.x < -30) bp.x = W + 20;
      if (bp.y > H) bp.y = 80;
      if (bp.life <= 0) blizzardPelts.splice(i, 1);
    }

    // 窗户平滑推开/闭合插值（下雨对开木窗 + 暴雪整块全景玻璃上推窗）
    const targetOpen = winOpen ? 1 : 0;
    winOpenProg += (targetOpen - winOpenProg) * Math.min(1, dt * 7.5);
    if (Math.abs(targetOpen - winOpenProg) < 0.005) winOpenProg = targetOpen;
    const targetBlizOpen = blizWinOpen ? 1 : 0;
    blizWinProg += (targetBlizOpen - blizWinProg) * Math.min(1, dt * 7.2);
    if (Math.abs(targetBlizOpen - blizWinProg) < 0.005) blizWinProg = targetBlizOpen;

    for (let i = lightningBolts.length - 1; i >= 0; i--) {
      lightningBolts[i].life -= dt * 2.4;
      if (lightningBolts[i].life <= 0) lightningBolts.splice(i, 1);
    }

    const s = S();
    const lv = INT().val;

    if (s.id === 'rain') {
      const windPush = (winOpen ? 76 : 52) + gust * 48;
      for (const r of rainDrops) {
        r.x -= windPush * dt * lv * (r.layer ? 1.2 : 0.85);
        r.y += r.spd * dt * (0.72 + lv * 0.5) * (r.layer ? 1.15 : 0.88);
        if (r.y > H + 20) { r.y = -20; r.x = Math.random() * (W + 100); }
        if (r.x < -30) r.x = W + 24;
      }
      for (const d of glassDrops) {
        d.vy = Math.max((d.trail ? 6 + lv * 14 : 1.5), d.vy * Math.pow(0.45, dt));
        d.y += d.vy * dt * (0.6 + lv * 0.5);
        d.x += Math.sin(clock * 2.1 + d.wobble) * (d.trail ? 3.5 : 0.6) * dt;
        if (d.y > H - 220) {
          d.y = 86 + Math.random() * 88;
          d.x = 34 + Math.random() * (W - 68);
          d.vy = d.trail ? (7 + Math.random() * 14) : (1.2 + Math.random() * 2.5);
        }
      }
    } else if (s.id === 'meadow') {
      for (const p of petals) {
        p.x += (p.vx * (0.6 + lv * 0.6) + gust * 68) * dt;
        p.y += (p.vy + Math.sin(clock * 2.4 + p.rot) * 14) * dt;
        p.rot += p.vr * dt;
        if (p.x > W + 30) { p.x = -20; p.y = 140 + Math.random() * (H * 0.56); }
        if (p.y > H - 140 || p.y < 80) p.y = 180 + Math.random() * (H * 0.45);
      }
      for (const bf of butterflies) {
        bf.flapSpd += (10.5 - bf.flapSpd) * Math.min(1, dt * 1.6);
        bf.flapPh += dt * bf.flapSpd;
        bf.vx += (Math.sin(clock * 1.1 + bf.flapPh * 0.1) * 14 + gust * 18) * dt;
        bf.vy += (Math.cos(clock * 1.4 + bf.x * 0.02) * 16) * dt;
        bf.vx = Math.max(-44, Math.min(54, bf.vx * Math.pow(0.82, dt)));
        bf.vy = Math.max(-36, Math.min(34, bf.vy * Math.pow(0.80, dt)));
        bf.x += bf.vx * dt;
        bf.y += bf.vy * dt;
        if (bf.x < 18) { bf.x = 18; bf.vx = Math.abs(bf.vx) + 12; }
        if (bf.x > W - 18) { bf.x = W - 18; bf.vx = -Math.abs(bf.vx) - 12; }
        if (bf.y < H * 0.28) { bf.y = H * 0.28; bf.vy = Math.abs(bf.vy) + 8; }
        if (bf.y > H - 205) { bf.y = H - 205; bf.vy = -Math.abs(bf.vy) - 10; }
      }
      for (const bd of skyBirds) {
        bd.x += bd.vx * dt;
        bd.y += Math.sin(clock * 1.8 + bd.ph) * 6 * dt;
        if (bd.x > W + 36) { bd.x = -36; bd.y = 120 + Math.random() * 90; }
      }
    } else if (s.id === 'snow_light' || s.id === 'blizzard') {
      const isBliz = s.id === 'blizzard';
      const blizOpenBoost = isBliz ? (1 + blizWinProg * 0.32) : 1;
      const vPow = (!isBliz && snowVortex.life > 0) ? Math.sin(Math.min(1, snowVortex.life / snowVortex.maxLife) * Math.PI) : 0;
      for (const f of snowFlakes) {
        let windX = isBliz
          ? -(220 + lv * 170 + gust * 185 + blizzardSurge * 340) * blizOpenBoost
          : (Math.sin(clock * 0.9 + f.ph) * 22 + gust * 28);
        let fallY = isBliz
          ? (f.spd * (2.2 + blizzardSurge * 1.55) * (0.7 + lv * 0.5) * (1 + blizWinProg * 0.18))
          : (f.spd * (0.6 + lv * 0.45));
        // 静谧小雪漩涡物理：卷入周围雪花绕漩涡中心优雅盘旋飞舞！
        if (vPow > 0.01) {
          const dx = f.x - snowVortex.x, dy = f.y - snowVortex.y;
          const dist = Math.hypot(dx, dy) + 1;
          if (dist < 220) {
            const inf = (1 - dist / 220) * vPow;
            const tx = -dy / dist, ty = dx / dist;
            windX += (tx * 290 - (dx / dist) * 58) * inf;
            fallY += (ty * 290 - (dy / dist) * 58 - 32) * inf;
          }
        }
        f.x += windX * dt * (0.65 + f.layer * 0.25);
        f.y += fallY * dt;
        if (f.y > H + 15) { f.y = -15; f.x = Math.random() * (W + 130); }
        if (f.y < -24) { f.y = H * 0.65; f.x = Math.random() * W; }
        if (f.x < -30) f.x = W + 25;
        if (f.x > W + 135) f.x = -20;
      }
    } else if (s.id === 'stream') {
      for (const lf of streamLeaves) {
        lf.y += (38 + lv * 40 + gust * 32) * dt;
        lf.x += Math.sin(clock * 1.8 + lf.rot) * 14 * dt;
        lf.rot += lf.vr * dt;
        if (lf.y > H - 150) { lf.y = 120; lf.x = W * 0.30 + Math.random() * (W * 0.40); }
      }
      // 更新飞行中的鹅卵石（到达落水点瞬间触发「咕咚!」声 + 水花冠 + 涟漪 + 沉底湿石！）
      for (let i = tossedStones.length - 1; i >= 0; i--) {
        const st = tossedStones[i];
        st.t += dt / st.dur;
        st.rot += st.vr * dt;
        if (st.t >= 1) {
          const pan = Math.max(-0.5, Math.min(0.5, (st.tx - W * 0.5) / (W * 0.5)));
          ASMR.natureAccent('stream', pan);
          streamRipples.push({ x: st.tx, y: st.ty, r: 5, life: 1.0 });
          streamRipples.push({ x: st.tx, y: st.ty, r: 1, life: 0.78 });
          streamRipples.push({ x: st.tx, y: st.ty, r: 0, life: 0.55 });
          if (streamRipples.length > 48) streamRipples.splice(0, streamRipples.length - 48);
          for (let k = 0; k < 12; k++) {
            const a = -Math.PI * (0.15 + Math.random() * 0.7);
            const spd = 45 + Math.random() * 88;
            splashDrops.push({
              x: st.tx + (Math.random() - 0.5) * 10,
              y: st.ty,
              vx: Math.cos(a) * spd * 0.7,
              vy: Math.sin(a) * spd - 30,
              r: 1.8 + Math.random() * 2.4,
              life: 1.0,
            });
          }
          if (splashDrops.length > 90) splashDrops.splice(0, splashDrops.length - 90);
          sunkenStones.push({ x: st.tx, y: st.ty, r: st.r * 0.72, rot: st.rot, col: st.col, life: 1.0 });
          if (sunkenStones.length > 14) sunkenStones.shift();
          tossedStones.splice(i, 1);
        }
      }
      for (let i = splashDrops.length - 1; i >= 0; i--) {
        const d = splashDrops[i];
        d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 320 * dt; d.life -= dt * 1.9;
        if (d.life <= 0) splashDrops.splice(i, 1);
      }
      for (let i = sunkenStones.length - 1; i >= 0; i--) {
        sunkenStones[i].life -= dt * 0.085;
        if (sunkenStones[i].life <= 0) sunkenStones.splice(i, 1);
      }
      for (let i = streamRipples.length - 1; i >= 0; i--) {
        streamRipples[i].r += dt * 58;
        streamRipples[i].life -= dt * 0.95;
        if (streamRipples[i].life <= 0) streamRipples.splice(i, 1);
      }
    } else if (s.id === 'ocean') {
      oceanWaveT += dt * (0.78 + lv * 0.22);
      const waveAmt = Math.min(1, 0.5 + 0.5 * Math.sin(oceanWaveT) + oceanExtra * 0.45);
      if (playing) ASMR.natureWaveSync(waveAmt);
      for (const bd of skyBirds) {
        bd.x += bd.vx * 0.75 * dt;
        bd.y += Math.sin(clock * 1.4 + bd.ph) * 4 * dt;
        if (bd.x > W + 36) { bd.x = -36; bd.y = 140 + Math.random() * 75; }
      }
    }
  }

  // ==================== 1. 窗外下雨：电影级实木对开雨夜窗（支持真实推窗/关窗 + 分叉闪电 + 暖灯热茶窗台！） ====================
  function drawRainScene(ctx) {
    const sillY = H - 224; // 温暖窗台高度（刚好落在底部操作面板上方，完整露出热茶与小盆栽！）
    const frameW = 20;

    // 1. 深邃雨夜暮蓝渐变天幕 + 流动雨云层（贯通 -24..H+80，0 断层！）
    const sky = ctx.createLinearGradient(0, -24, 0, sillY);
    sky.addColorStop(0.00, '#09111F');
    sky.addColorStop(0.45, '#132238');
    sky.addColorStop(0.82, '#1E324A');
    sky.addColorStop(1.00, '#2B3B4E');
    ctx.fillStyle = sky;
    ctx.fillRect(0, -24, W, H + 104);

    // 缓慢飘移的多层积雨云（闪电/远雷时自云层深处透出银紫电光！）
    ctx.save();
    for (let c = 0; c < 5; c++) {
      const cx2 = ((clock * (5 + c * 2.2) + c * 115) % (W + 200)) - 100;
      const cy2 = 108 + (c % 3) * 44;
      const cr = 72 + (c % 3) * 26;
      const clG = ctx.createRadialGradient(cx2, cy2, 10, cx2, cy2, cr);
      const flashBoost = Math.min(1, thunderFlash);
      clG.addColorStop(0, `rgba(${Math.round(45 + flashBoost * 165)}, ${Math.round(68 + flashBoost * 155)}, ${Math.round(104 + flashBoost * 145)}, ${(0.32 + flashBoost * 0.34).toFixed(3)})`);
      clG.addColorStop(1, 'rgba(15, 25, 42, 0)');
      ctx.fillStyle = clG;
      ctx.beginPath(); ctx.ellipse(cx2, cy2, cr * 1.45, cr * 0.58, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 2. ⚡ 分叉天际闪电（撕裂夜空主干电弧 + 银蓝辉光 + 多次电光频闪！）
    if (thunderFlash > 0.02) {
      const strobe = thunderFlash > 0.7 ? (0.7 + 0.3 * Math.sin(clock * 65)) : 1;
      ctx.fillStyle = `rgba(216, 236, 255, ${(Math.min(0.42, thunderFlash * 0.32 * strobe)).toFixed(3)})`;
      ctx.fillRect(0, -24, W, sillY + 24);
    }
    for (const bolt of lightningBolts) {
      ctx.save();
      const alpha = Math.max(0, Math.min(1, bolt.life * 1.3));
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // 闪电外层蓝紫强电晕
      ctx.shadowColor = 'rgba(147, 197, 253, 0.95)';
      ctx.shadowBlur = 22;
      ctx.strokeStyle = `rgba(186, 230, 253, ${(alpha * 0.72).toFixed(3)})`;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      bolt.pts.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
      ctx.stroke();
      // 闪电炽白核心
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // 细腻分支电弧
      ctx.lineWidth = 1.4;
      for (const br of bolt.branches) {
        ctx.beginPath();
        br.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. 远景层叠雾雨山脉 + 朦胧远城暖黄万家灯火（新海诚式雨夜浪漫美学！）
    ctx.fillStyle = '#0E1929';
    ctx.beginPath();
    ctx.moveTo(0, sillY - 120);
    ctx.quadraticCurveTo(W * 0.25, sillY - 178, W * 0.56, sillY - 134);
    ctx.quadraticCurveTo(W * 0.82, sillY - 166, W, sillY - 126);
    ctx.lineTo(W, sillY); ctx.lineTo(0, sillY); ctx.closePath(); ctx.fill();

    // 远城天际线剪影与柔和暖光灯火（开窗时更清澈，关窗时隔玻璃自带柔焦散景！）
    const bokehScale = 1.45 - winOpenProg * 0.55;
    for (const tw of CITY_TOWERS) {
      const tx = tw.u * W, twW = tw.w * W, twH = tw.h * H;
      const ty = sillY - twH;
      ctx.fillStyle = '#0A1220';
      ctx.fillRect(tx, ty, twW, twH);
      // 建筑暖黄小窗灯
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 2; c++) {
          if ((r + c + tw.lit) % 3 !== 0) continue;
          const wx = tx + 5 + c * (twW * 0.44);
          const wy = ty + 8 + r * 14;
          if (wy > sillY - 10) continue;
          const bRad = (4.2 + (r % 2) * 2.2) * bokehScale;
          const lg = ctx.createRadialGradient(wx, wy, 0.5, wx, wy, bRad);
          const isWarm = (r + tw.lit) % 4 !== 0;
          lg.addColorStop(0, isWarm ? 'rgba(255, 224, 150, 0.72)' : 'rgba(147, 197, 253, 0.56)');
          lg.addColorStop(1, 'rgba(255, 210, 120, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.arc(wx, wy, bRad, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    // 远方城市暖色微光大气雾晕
    const cityHaze = ctx.createLinearGradient(0, sillY - 88, 0, sillY);
    cityHaze.addColorStop(0, 'rgba(255, 196, 120, 0)');
    cityHaze.addColorStop(1, 'rgba(255, 184, 108, 0.14)');
    ctx.fillStyle = cityHaze;
    ctx.fillRect(0, sillY - 88, W, 88);

    // 4. 窗外多层细密斜雨丝（开窗后雨丝更加清澈密集！）
    ctx.save();
    ctx.lineCap = 'round';
    const rainCount = Math.round(rainDrops.length * (0.58 + INT().val * 0.42));
    for (let i = 0; i < rainCount; i++) {
      const r = rainDrops[i];
      if (r.y > sillY) continue;
      const al = r.a * (0.72 + winOpenProg * 0.45);
      ctx.strokeStyle = `rgba(210, 234, 255, ${Math.min(0.65, al).toFixed(3)})`;
      ctx.lineWidth = r.layer ? 1.35 : 0.85;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - (winOpen ? 6.5 : 4.2), r.y + r.len);
      ctx.stroke();
    }
    ctx.restore();

    // 5. 左右对开实木玻璃窗扇（支持平滑推开/闭合 3D 透视动画！）
    const innerL = frameW, innerR = W - frameW;
    const midX = W * 0.5;
    const sashFullW = (innerR - innerL) * 0.5;
    const sashVisW = Math.max(24, sashFullW * (1 - winOpenProg * 0.78));
    const paneTop = -24, paneBot = sillY;
    const muntinY = sillY * 0.54;

    // 5a. 关窗或半开时的玻璃水雾、暖灯反光与 3D 折射挂珠雨滴（严格裁剪在两扇玻璃窗内！）
    ctx.save();
    ctx.beginPath();
    ctx.rect(innerL, paneTop, sashVisW, paneBot - paneTop);
    ctx.rect(innerR - sashVisW, paneTop, sashVisW, paneBot - paneTop);
    ctx.clip();

    // 玻璃微蓝水汽凝霜与室内暖琥珀微反光
    const glassSheen = ctx.createLinearGradient(0, 0, W, sillY);
    glassSheen.addColorStop(0.00, 'rgba(186, 220, 255, 0.08)');
    glassSheen.addColorStop(0.50, 'rgba(255, 255, 255, 0.02)');
    glassSheen.addColorStop(1.00, 'rgba(255, 200, 128, 0.10)');
    ctx.fillStyle = glassSheen;
    ctx.fillRect(innerL, paneTop, innerR - innerL, paneBot - paneTop);

    // 立体折射玻璃挂珠 + 蜿蜒湿润水痕
    for (const d of glassDrops) {
      if (d.y > sillY - 6) continue;
      if (d.trail > 0) {
        ctx.strokeStyle = 'rgba(218, 240, 255, 0.16)';
        ctx.lineWidth = Math.max(1.0, d.r * 0.42);
        ctx.beginPath();
        ctx.moveTo(d.x, d.y - d.trail);
        ctx.quadraticCurveTo(d.x + Math.sin(d.wobble) * 2.5, d.y - d.trail * 0.5, d.x, d.y);
        ctx.stroke();
      }
      // 水珠底层阴影 + 晶莹凸透镜高光 + 底部暖黄灯火折射弧！
      ctx.fillStyle = 'rgba(8, 16, 28, 0.34)';
      ctx.beginPath(); ctx.ellipse(d.x + 0.8, d.y + 1.3, d.r * 0.88, d.r * 1.16, 0, 0, Math.PI * 2); ctx.fill();
      const dg = ctx.createRadialGradient(d.x - d.r * 0.28, d.y - d.r * 0.34, 0.4, d.x, d.y, d.r * 1.12);
      dg.addColorStop(0.00, 'rgba(255, 255, 255, 0.90)');
      dg.addColorStop(0.42, 'rgba(148, 206, 248, 0.22)');
      dg.addColorStop(0.84, 'rgba(255, 222, 160, 0.56)');
      dg.addColorStop(1.00, 'rgba(186, 224, 255, 0.24)');
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * 0.86, d.r * 1.15, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 5b. 渲染左右两扇胡桃木窗扇边框 + 横向木格 + 复古黄铜拉手
    const drawSashWood = (sx, sw, isLeft) => {
      const woodG = ctx.createLinearGradient(sx, 0, sx + sw, 0);
      woodG.addColorStop(0, '#3C2518'); woodG.addColorStop(0.5, '#27170F'); woodG.addColorStop(1, '#4A2F1F');
      ctx.fillStyle = woodG;
      // 竖边框
      ctx.fillRect(sx, paneTop, 9, paneBot - paneTop);
      ctx.fillRect(sx + sw - 9, paneTop, 9, paneBot - paneTop);
      // 中间横向木格条
      ctx.fillRect(sx, muntinY - 5, sw, 10);
      ctx.fillStyle = 'rgba(255, 214, 158, 0.18)';
      ctx.fillRect(sx + 8, muntinY - 5, sw - 16, 1.5);
      // 内侧复古拉丝黄铜执手锁扣
      const hx = isLeft ? (sx + sw - 5) : (sx + 5);
      ctx.fillStyle = '#D4AF37';
      ctx.beginPath(); ctx.roundRect(hx - 2.5, muntinY - 18, 5, 28, 2.5); ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(hx - 1.2, muntinY - 15, 1.4, 22);
    };
    drawSashWood(innerL, sashVisW, true);
    drawSashWood(innerR - sashVisW, sashVisW, false);

    // 5c. 开窗时两侧轻柔鼓动飘扬的奶白透光纱帘（一眼看出夜风吹进屋内！）
    if (winOpenProg > 0.04) {
      ctx.save();
      const billow = (10 + Math.sin(clock * 2.4) * 7 + gust * 10) * winOpenProg;
      ctx.fillStyle = `rgba(255, 246, 232, ${(0.18 * winOpenProg).toFixed(3)})`;
      // 左帘
      ctx.beginPath();
      ctx.moveTo(innerL, -24);
      ctx.quadraticCurveTo(innerL + 26 + billow, sillY * 0.38, innerL + 16 + billow * 1.3, sillY);
      ctx.lineTo(innerL, sillY); ctx.closePath(); ctx.fill();
      // 右帘
      ctx.beginPath();
      ctx.moveTo(innerR, -24);
      ctx.quadraticCurveTo(innerR - 26 - billow, sillY * 0.38, innerR - 16 - billow * 1.3, sillY);
      ctx.lineTo(innerR, sillY); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // 6. 室内厚实胡桃木外窗套 + 温暖桌灯反照的橡木窗台 + 热茶陶瓷杯 & 小绿植盆栽！
    ctx.save();
    // 左右外框厚木套（真全屏上下贯通至 -120..H+220，灵动岛与底部安全区 0 断层！）
    const sideG = ctx.createLinearGradient(0, 0, frameW, 0);
    sideG.addColorStop(0, '#1D110A'); sideG.addColorStop(0.75, '#382215'); sideG.addColorStop(1, '#523421');
    ctx.fillStyle = sideG;
    ctx.fillRect(0, -120, frameW, H + 340);
    const sideGR = ctx.createLinearGradient(W - frameW, 0, W, 0);
    sideGR.addColorStop(0, '#523421'); sideGR.addColorStop(0.25, '#382215'); sideGR.addColorStop(1, '#1D110A');
    ctx.fillStyle = sideGR;
    ctx.fillRect(W - frameW, -120, frameW, H + 340);

    // 温暖橡木窗台面（带室内暖黄台灯柔光泼洒，贯通至底部 H+220！）
    const sillG = ctx.createLinearGradient(0, sillY, 0, sillY + 34);
    sillG.addColorStop(0.00, '#6B4429');
    sillG.addColorStop(0.24, '#4C2E1B');
    sillG.addColorStop(1.00, '#1E120B');
    ctx.fillStyle = sillG;
    ctx.fillRect(0, sillY, W, H + 220 - sillY);
    // 窗台受室内暖灯照亮的边缘柔光带
    const lampGlow = ctx.createRadialGradient(W * 0.24, sillY + 6, 8, W * 0.24, sillY + 6, 145);
    lampGlow.addColorStop(0, 'rgba(255, 204, 128, 0.34)');
    lampGlow.addColorStop(1, 'rgba(255, 180, 90, 0)');
    ctx.fillStyle = lampGlow;
    ctx.fillRect(0, sillY - 36, W, 80);
    ctx.strokeStyle = 'rgba(255, 218, 168, 0.28)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(frameW, sillY + 1); ctx.lineTo(W - frameW, sillY + 1); ctx.stroke();

    // 窗台左侧：手作窑变粗陶热茶杯 + 实木杯垫 + 温润琥珀茶汤 + 袅袅热气丝
    const mugX = 64, mugY = sillY + 3;
    ctx.fillStyle = 'rgba(10, 5, 2, 0.48)';
    ctx.beginPath(); ctx.ellipse(mugX + 2, mugY + 2.5, 20, 5.2, 0, 0, Math.PI * 2); ctx.fill();
    // 软木小杯垫
    ctx.fillStyle = '#7A5234';
    ctx.beginPath(); ctx.ellipse(mugX, mugY + 1, 18, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 224, 178, 0.25)'; ctx.lineWidth = 0.9; ctx.stroke();
    // 陶杯耳柄
    ctx.strokeStyle = '#C7B49A'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(mugX + 13.5, mugY - 12.5, 6.2, -Math.PI * 0.45, Math.PI * 0.48); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 245, 230, 0.42)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(mugX + 13.5, mugY - 12.5, 6.2, -Math.PI * 0.40, -Math.PI * 0.05); ctx.stroke();
    // 粗陶杯身
    const mugG = ctx.createLinearGradient(mugX - 14, 0, mugX + 14, 0);
    mugG.addColorStop(0.00, '#FFF6E8');
    mugG.addColorStop(0.35, '#EAE0CF');
    mugG.addColorStop(0.75, '#B6A28A');
    mugG.addColorStop(1.00, '#6E5C48');
    ctx.fillStyle = mugG;
    ctx.beginPath(); ctx.roundRect(mugX - 14, mugY - 26, 28, 26, [3, 3, 8, 8]); ctx.fill();
    // 杯底粗陶露胎边
    ctx.fillStyle = 'rgba(116, 86, 62, 0.45)';
    ctx.beginPath(); ctx.roundRect(mugX - 12.5, mugY - 4.5, 25, 4.5, [0, 0, 7, 7]); ctx.fill();
    // 杯口与暖琥珀茶面
    ctx.fillStyle = '#EFE4D4';
    ctx.beginPath(); ctx.ellipse(mugX, mugY - 25.5, 14, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8F4D1E';
    ctx.beginPath(); ctx.ellipse(mugX, mugY - 25.2, 11.4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 224, 168, 0.35)';
    ctx.beginPath(); ctx.ellipse(mugX - 3, mugY - 25.6, 4.5, 1.0, 0, 0, Math.PI * 2); ctx.fill();
    // 袅袅热茶蒸汽
    ctx.strokeStyle = 'rgba(255, 248, 236, 0.32)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    for (let st = 0; st < 2; st++) {
      const sy0 = mugY - 30 - ((clock * 14 + st * 14) % 28);
      const sa = Math.sin(((mugY - 30 - sy0) / 28) * Math.PI);
      ctx.globalAlpha = Math.max(0, sa * 0.46);
      ctx.beginPath();
      ctx.moveTo(mugX - 4 + st * 8, sy0);
      ctx.quadraticCurveTo(mugX - 8 + st * 8 + Math.sin(clock * 2 + st) * 4, sy0 - 10, mugX - 2 + st * 8, sy0 - 20);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 窗台右侧：写实手作红陶盆 + 湿润培土 + 带茎叶脉垂蔓绿萝盆栽（随开窗微风真实摇曳！）
    const potX = W - 68, potY = sillY + 3;
    const potRimY = potY - 28;
    const breeze = Math.sin(clock * 1.9) * (0.6 + winOpenProg * 4.2) + Math.sin(clock * 3.4) * (0.25 + winOpenProg * 1.4);

    // 柔和接地投影（左侧暖灯投向右下方）
    ctx.fillStyle = 'rgba(8, 4, 2, 0.52)';
    ctx.beginPath(); ctx.ellipse(potX + 3, potY + 2.5, 22, 5.5, 0, 0, Math.PI * 2); ctx.fill();

    // 辅助函数：绘制单片写实心形绿萝叶片（含左右半叶明暗折面 + 中央主脉与侧脉 + 雨夜冷暖双面微光！）
    function drawPothosLeaf(lx, ly, angle, len, wid, tone, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(lx, ly);
      ctx.rotate(angle);

      // 叶片底层轻微落影
      ctx.fillStyle = 'rgba(6, 16, 10, 0.24)';
      ctx.beginPath();
      ctx.moveTo(0, 1.5);
      ctx.bezierCurveTo(-wid * 0.92, -len * 0.08, -wid * 0.85, -len * 0.62, 0, -len + 1.5);
      ctx.bezierCurveTo(wid * 0.85, -len * 0.62, wid * 0.92, -len * 0.08, 0, 1.5);
      ctx.fill();

      // 心形叶片主轮廓（左亮暖绿 / 右深森绿双色立体渐变）
      const lg = ctx.createLinearGradient(-wid * 0.7, -len * 0.15, wid * 0.7, -len * 0.85);
      if (tone === 'back') {
        lg.addColorStop(0.0, '#1D4227');
        lg.addColorStop(0.6, '#14311C');
        lg.addColorStop(1.0, '#0E2414');
      } else if (tone === 'bright') {
        lg.addColorStop(0.0, '#559654');
        lg.addColorStop(0.45, '#346E3C');
        lg.addColorStop(1.0, '#1E4A29');
      } else {
        lg.addColorStop(0.0, '#417F47');
        lg.addColorStop(0.50, '#285B33');
        lg.addColorStop(1.0, '#173A21');
      }
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-wid * 0.95, -len * 0.05, -wid * 0.88, -len * 0.62, 0, -len);
      ctx.bezierCurveTo(wid * 0.88, -len * 0.62, wid * 0.95, -len * 0.05, 0, 0);
      ctx.closePath();
      ctx.fill();

      // 右半叶柔和折叠暗面（呈现真实植物叶片中折立体感）
      ctx.fillStyle = 'rgba(8, 22, 13, 0.22)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -len);
      ctx.bezierCurveTo(wid * 0.88, -len * 0.62, wid * 0.95, -len * 0.05, 0, 0);
      ctx.closePath();
      ctx.fill();

      // 左半叶蜡质叶面高光（映出窗外雨夜微蓝光 + 室内暖光）
      if (tone !== 'back') {
        ctx.fillStyle = tone === 'bright' ? 'rgba(182, 228, 162, 0.26)' : 'rgba(156, 206, 178, 0.18)';
        ctx.beginPath();
        ctx.ellipse(-wid * 0.26, -len * 0.44, wid * 0.22, len * 0.25, 0.18, 0, Math.PI * 2);
        ctx.fill();
      }

      // 纤细中央叶脉 + 3 对羽状侧脉
      ctx.strokeStyle = tone === 'back' ? 'rgba(110, 160, 118, 0.26)' : 'rgba(176, 224, 156, 0.46)';
      ctx.lineWidth = 0.85;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.quadraticCurveTo(-0.5, -len * 0.5, 0, -len * 0.88);
      ctx.stroke();

      ctx.lineWidth = 0.55;
      ctx.strokeStyle = tone === 'back' ? 'rgba(110, 160, 118, 0.16)' : 'rgba(168, 216, 150, 0.28)';
      for (let v = 1; v <= 3; v++) {
        const vy = -len * (0.20 + v * 0.19);
        const vw = wid * (0.46 - v * 0.09);
        ctx.beginPath();
        ctx.moveTo(0, vy);
        ctx.quadraticCurveTo(-vw * 0.55, vy - 1.5, -vw, vy - 3.6);
        ctx.moveTo(0, vy);
        ctx.quadraticCurveTo(vw * 0.55, vy - 1.5, vw, vy - 3.6);
        ctx.stroke();
      }

      // 细微叶缘轮廓光
      ctx.strokeStyle = tone === 'back' ? 'rgba(18, 42, 24, 0.5)' : 'rgba(186, 228, 176, 0.22)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-wid * 0.95, -len * 0.05, -wid * 0.88, -len * 0.62, 0, -len);
      ctx.bezierCurveTo(wid * 0.88, -len * 0.62, wid * 0.95, -len * 0.05, 0, 0);
      ctx.stroke();
      ctx.restore();
    }

    // 辅助函数：绘制从泥土长出的自然弧形叶柄 + 叶片
    function drawStemAndLeaf(sx, sy, cpx, cpy, ex, ey, leafAngle, len, wid, tone, swayMul) {
      const sw = breeze * swayMul;
      const fx = ex + sw, fy = ey + Math.abs(sw) * 0.12;
      ctx.save();
      ctx.strokeStyle = tone === 'back' ? '#193B22' : '#2F6638';
      ctx.lineWidth = tone === 'back' ? 1.5 : 1.85;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cpx + sw * 0.45, cpy, fx, fy);
      ctx.stroke();
      // 叶柄细亮边
      if (tone !== 'back') {
        ctx.strokeStyle = 'rgba(148, 206, 134, 0.35)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(sx - 0.5, sy);
        ctx.quadraticCurveTo(cpx + sw * 0.45 - 0.5, cpy, fx - 0.4, fy);
        ctx.stroke();
      }
      ctx.restore();
      drawPothosLeaf(fx, fy, leafAngle + sw * 0.025, len, wid, tone, 1);
    }

    // 1) 后景深绿衬叶层（先画在盆口后方，营造茂密自然景深）
    drawStemAndLeaf(potX - 5, potRimY + 2, potX - 14, potRimY - 14, potX - 18, potRimY - 24, -0.78, 19, 10.5, 'back', 0.8);
    drawStemAndLeaf(potX + 2, potRimY + 2, potX + 3, potRimY - 18, potX + 5, potRimY - 30, 0.18, 21, 11.2, 'back', 1.0);
    drawStemAndLeaf(potX + 7, potRimY + 2, potX + 16, potRimY - 12, potX + 22, potRimY - 20, 0.85, 18, 10.0, 'back', 0.9);

    // 2) 红陶接水托盘 + 哑光手作红陶盆本体
    // 接水底盘
    const sauG = ctx.createLinearGradient(potX - 18, 0, potX + 18, 0);
    sauG.addColorStop(0.0, '#A85C3A'); sauG.addColorStop(0.55, '#7C3E24'); sauG.addColorStop(1.0, '#441E10');
    ctx.fillStyle = sauG;
    ctx.beginPath();
    ctx.moveTo(potX - 17, potY - 2.5); ctx.lineTo(potX + 17, potY - 2.5);
    ctx.lineTo(potX + 14.5, potY + 1.8); ctx.lineTo(potX - 14.5, potY + 1.8);
    ctx.closePath(); ctx.fill();

    // 红陶花盆锥形盆身（左侧暖灯柔光 + 右侧雨夜微蓝冷反光！）
    const potG = ctx.createLinearGradient(potX - 17, 0, potX + 17, 0);
    potG.addColorStop(0.00, '#CE7E56');
    potG.addColorStop(0.28, '#B6633D');
    potG.addColorStop(0.68, '#7F3D22');
    potG.addColorStop(0.92, '#4C2213');
    potG.addColorStop(1.00, '#5B3934'); // 窗外冷蓝反光细边
    ctx.fillStyle = potG;
    ctx.beginPath();
    ctx.moveTo(potX - 16.5, potRimY + 5);
    ctx.lineTo(potX + 16.5, potRimY + 5);
    ctx.lineTo(potX + 12.2, potY - 2);
    ctx.lineTo(potX - 12.2, potY - 2);
    ctx.closePath();
    ctx.fill();

    // 盆沿下方投射在盆身上的环形暗影
    ctx.fillStyle = 'rgba(28, 10, 4, 0.42)';
    ctx.beginPath();
    ctx.moveTo(potX - 16.5, potRimY + 5);
    ctx.lineTo(potX + 16.5, potRimY + 5);
    ctx.lineTo(potX + 15.8, potRimY + 8.6);
    ctx.lineTo(potX - 15.8, potRimY + 8.6);
    ctx.closePath();
    ctx.fill();

    // 红陶加厚卷边盆口
    const rimG = ctx.createLinearGradient(potX - 18.5, 0, potX + 18.5, 0);
    rimG.addColorStop(0.00, '#DA8C64');
    rimG.addColorStop(0.35, '#BF6C45');
    rimG.addColorStop(0.76, '#843F24');
    rimG.addColorStop(1.00, '#522618');
    ctx.fillStyle = rimG;
    ctx.beginPath();
    ctx.roundRect(potX - 18.5, potRimY - 1.5, 37, 7, 3);
    ctx.fill();
    // 盆口左上微高光
    ctx.strokeStyle = 'rgba(255, 212, 178, 0.36)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(potX - 16.5, potRimY - 0.6);
    ctx.lineTo(potX + 4, potRimY - 0.6);
    ctx.stroke();

    // 盆内湿润腐叶泥土 + 微小珍珠岩颗粒
    ctx.fillStyle = '#2A1911';
    ctx.beginPath(); ctx.ellipse(potX, potRimY - 0.2, 15.2, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3F271B';
    ctx.beginPath(); ctx.ellipse(potX - 2, potRimY - 0.4, 10, 1.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(218, 202, 180, 0.42)';
    [[-7, 0.2], [3, -0.4], [9, 0.3], [-1, 0.8]].forEach(([px, py]) => {
      ctx.beginPath(); ctx.arc(potX + px, potRimY + py, 0.85, 0, Math.PI * 2); ctx.fill();
    });

    // 3) 中景主株舒展绿萝叶片（从泥土弧线长出，层次错落有致）
    drawStemAndLeaf(potX - 4, potRimY, potX - 16, potRimY - 10, potX - 22, potRimY - 14, -1.18, 20, 11.2, 'bright', 0.9);
    drawStemAndLeaf(potX - 2, potRimY, potX - 8, potRimY - 16, potX - 11, potRimY - 26, -0.42, 22, 12.2, 'bright', 1.15);
    drawStemAndLeaf(potX + 1, potRimY, potX + 7, potRimY - 18, potX + 12, potRimY - 26, 0.44, 21, 11.6, 'mid', 1.1);
    drawStemAndLeaf(potX + 5, potRimY, potX + 16, potRimY - 8, potX + 23, potRimY - 10, 1.15, 19, 10.6, 'mid', 0.85);
    drawStemAndLeaf(potX - 1, potRimY + 0.5, potX - 2, potRimY - 8, potX - 1, potRimY - 14, -0.10, 17, 10.2, 'bright', 0.75);

    // 4) 前景优雅垂落绿萝藤蔓（自然垂挂过红陶盆口，随开窗微风轻轻荡漾！）
    ctx.save();
    const vineSw = breeze * 1.1;
    // 左前小垂枝
    ctx.strokeStyle = '#336C3C'; ctx.lineWidth = 1.65; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(potX - 7, potRimY + 0.5);
    ctx.bezierCurveTo(potX - 16, potRimY - 2, potX - 22 + vineSw * 0.35, potRimY + 7, potX - 18 + vineSw * 0.65, potRimY + 17);
    ctx.stroke();
    drawPothosLeaf(potX - 19 + vineSw * 0.45, potRimY + 8, -2.25 + vineSw * 0.03, 13.5, 7.6, 'bright', 1);
    drawPothosLeaf(potX - 18 + vineSw * 0.65, potRimY + 17, -2.78 + vineSw * 0.04, 12.5, 6.8, 'mid', 1);

    // 右前长垂蔓
    ctx.strokeStyle = '#2B5E34'; ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(potX + 8, potRimY + 0.5);
    ctx.bezierCurveTo(potX + 19, potRimY - 1, potX + 24 + vineSw * 0.4, potRimY + 10, potX + 19 + vineSw * 0.75, potRimY + 23);
    ctx.stroke();
    drawPothosLeaf(potX + 21 + vineSw * 0.42, potRimY + 10, 2.15 + vineSw * 0.03, 14.5, 8.0, 'mid', 1);
    drawPothosLeaf(potX + 19 + vineSw * 0.75, potRimY + 23, 2.75 + vineSw * 0.045, 13.0, 7.2, 'bright', 1);
    ctx.restore();
    ctx.restore();
  }

  // ==================== 2. 花田微风：手绘吉卜力水彩花海 + 翩跹彩蝶 + 远空飞鸟 + 飘飞花瓣 ====================
  function drawButterfly(ctx, bf) {
    const flap = Math.abs(Math.cos(bf.flapPh)); // 0.12..1 蝴蝶双翅轻盈扇动张合
    const wingScaleX = 0.22 + flap * 0.78;
    const tilt = Math.atan2(bf.vy, bf.vx) * 0.22;
    const r = bf.sz;
    ctx.save();
    ctx.translate(bf.x, bf.y);
    ctx.rotate(tilt);

    // 柔和翅膀投影
    ctx.fillStyle = 'rgba(42, 62, 28, 0.12)';
    ctx.beginPath(); ctx.ellipse(2, 9, r * 0.8 * wingScaleX, r * 0.35, 0, 0, Math.PI * 2); ctx.fill();

    // 左右双层手绘蝶翅（上翅大圆弧 + 下翅柔瓣 + 细致翅缘！）
    [-1, 1].forEach(side => {
      ctx.save();
      ctx.scale(side * wingScaleX, 1);
      // 上翅
      const wg = ctx.createRadialGradient(r * 0.4, -r * 0.25, 1, r * 0.5, -r * 0.25, r * 1.15);
      wg.addColorStop(0, bf.pal.wingA);
      wg.addColorStop(0.75, bf.pal.wingB);
      wg.addColorStop(1, bf.pal.rim);
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(r * 0.5, -r * 1.15, r * 1.45, -r * 0.82, r * 1.05, 0.5);
      ctx.quadraticCurveTo(r * 0.45, r * 0.2, 0, 0);
      ctx.fill();
      // 下翅
      ctx.fillStyle = bf.pal.wingB;
      ctx.beginPath();
      ctx.moveTo(0, 1);
      ctx.bezierCurveTo(r * 0.85, r * 0.15, r * 0.92, r * 0.98, r * 0.28, r * 0.88);
      ctx.quadraticCurveTo(0, r * 0.55, 0, 1);
      ctx.fill();
      // 翅面淡雅小白斑点
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath(); ctx.arc(r * 0.62, -r * 0.34, r * 0.14, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // 纤细蝶身与弯曲触角
    ctx.strokeStyle = bf.pal.rim; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -r * 0.32); ctx.lineTo(0, r * 0.48); ctx.stroke();
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.30); ctx.quadraticCurveTo(-r * 0.22, -r * 0.65, -r * 0.34, -r * 0.72);
    ctx.moveTo(0, -r * 0.30); ctx.quadraticCurveTo(r * 0.22, -r * 0.65, r * 0.34, -r * 0.72);
    ctx.stroke();
    ctx.restore();
  }

  function drawSkyBird(ctx, bd, col = 'rgba(42, 68, 92, 0.58)') {
    const flap = Math.sin(clock * 6.5 + bd.ph) * bd.sz * 0.52;
    ctx.save();
    ctx.translate(bd.x, bd.y);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-bd.sz, flap);
    ctx.quadraticCurveTo(-bd.sz * 0.42, -bd.sz * 0.45, 0, 0);
    ctx.quadraticCurveTo(bd.sz * 0.42, -bd.sz * 0.45, bd.sz, flap);
    ctx.stroke();
    ctx.restore();
  }

  function drawMeadowScene(ctx) {
    // 1. 手绘吉卜力水彩花海画卷底图（带极其轻柔的微风呼吸缓动视差！）
    const driftX = Math.sin(clock * 0.45) * 4 + gust * 2.5;
    const driftY = Math.cos(clock * 0.35) * 2.5;
    if (!drawPaintedBackdrop(ctx, 'meadow', driftX, driftY)) {
      const sky = ctx.createLinearGradient(0, -24, 0, H + 80);
      sky.addColorStop(0, '#60A5FA'); sky.addColorStop(0.5, '#FEF3C7'); sky.addColorStop(1, '#4ADE80');
      ctx.fillStyle = sky; ctx.fillRect(0, -24, W, H + 104);
    }

    // 2. 暖阳轻柔呼吸微光束
    const sunG = ctx.createRadialGradient(W * 0.72, H * 0.16, 10, W * 0.72, H * 0.16, W * 0.68);
    sunG.addColorStop(0, `rgba(255, 252, 232, ${(0.22 + Math.sin(clock * 1.1) * 0.05).toFixed(3)})`);
    sunG.addColorStop(1, 'rgba(255, 252, 232, 0)');
    ctx.fillStyle = sunG; ctx.fillRect(-8, -96, W + 16, H * 0.65 + 96);

    // 3. 远空优雅飞过的手绘小鸟剪影
    for (const bd of skyBirds) drawSkyBird(ctx, bd, 'rgba(38, 66, 94, 0.56)');

    // 4. 随风飘舞的樱粉花瓣、蒲公英绒絮与金色微光浮尘
    for (const p of petals) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      if (p.dandelion) {
        ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 1.0;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * p.r * 1.4, Math.sin(a) * p.r * 1.4); ctx.stroke();
        }
      } else {
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.25, p.r * 0.65, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 5. 6 只在花海中翩翩起舞的手绘彩蝶！
    for (const bf of butterflies) drawButterfly(ctx, bf);
  }

  // ==================== 3 & 4. 静谧小雪（微光极光星夜木屋）& 极地暴雪（霜花暖窗木屋视角！） ====================
  function drawSnowScene(ctx, isBlizzard) {
    const sky = ctx.createLinearGradient(0, -24, 0, H + 80);
    if (isBlizzard) {
      sky.addColorStop(0, '#070E1A'); sky.addColorStop(0.52, '#162438'); sky.addColorStop(1, '#26384E');
    } else {
      sky.addColorStop(0, '#0B132B'); sky.addColorStop(0.55, '#1C2E4A'); sky.addColorStop(1, '#334E73');
    }
    ctx.fillStyle = sky; ctx.fillRect(0, -24, W, H + 104);

    // 静谧小雪专属：微闪烁星空与淡青翡翠柔光极光幕！
    if (!isBlizzard) {
      for (const st of STARS) {
        const tw = 0.45 + 0.55 * Math.sin(clock * 1.8 + st.ph);
        ctx.fillStyle = `rgba(255, 252, 240, ${(tw * 0.72).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(st.u * W, st.v * H, st.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save();
      const auG = ctx.createLinearGradient(0, H * 0.12, W, H * 0.38);
      auG.addColorStop(0, 'rgba(52, 211, 153, 0)');
      auG.addColorStop(0.42, 'rgba(52, 211, 153, 0.16)');
      auG.addColorStop(0.68, 'rgba(56, 189, 248, 0.14)');
      auG.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = auG;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.24);
      ctx.bezierCurveTo(W * 0.35, H * 0.12 + Math.sin(clock * 0.6) * 16, W * 0.65, H * 0.32 - Math.cos(clock * 0.5) * 14, W, H * 0.18);
      ctx.lineTo(W, H * 0.36);
      ctx.bezierCurveTo(W * 0.65, H * 0.44, W * 0.35, H * 0.28, 0, H * 0.38);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // 远景积雪雪山轮廓（暴雪木屋窗台位于 sillY，让远山与暖灯木屋完整呈现在全景玻璃窗内！）
    const blizSillY = H - 224;
    const hillY = isBlizzard ? Math.min(H * 0.56, blizSillY - 46) : (H * 0.60);
    ctx.fillStyle = isBlizzard ? '#162334' : '#1E3352';
    ctx.beginPath();
    ctx.moveTo(0, hillY - 30);
    ctx.lineTo(W * 0.22, hillY - 96); ctx.lineTo(W * 0.46, hillY - 38);
    ctx.lineTo(W * 0.76, hillY - 112); ctx.lineTo(W, hillY - 40);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

    // 厚软洁白雪坡（贯通至屏幕最底端 H+80）
    const snowHill = ctx.createLinearGradient(0, hillY - 24, 0, H + 80);
    snowHill.addColorStop(0, isBlizzard ? '#CBD5E1' : '#EBF4FC');
    snowHill.addColorStop(1, isBlizzard ? '#52647A' : '#8BA7C4');
    ctx.fillStyle = snowHill;
    ctx.beginPath();
    ctx.moveTo(0, hillY);
    ctx.quadraticCurveTo(W * 0.36, hillY - 34, W, hillY + 14);
    ctx.lineTo(W, H + 80); ctx.lineTo(0, H + 80); ctx.closePath(); ctx.fill();

    // 挂雪冷杉松林（暴雪呼啸时狂风大幅吹弯树梢！）
    const treeSway = isBlizzard
      ? -(14 + gust * 16 + blizzardSurge * 26 + Math.sin(clock * (7.5 + blizzardSurge * 9)) * (5 + blizzardSurge * 6))
      : (Math.sin(clock * 1.1) * 2 + (snowVortex.life > 0 ? Math.sin(clock * 5.2) * 5 * (snowVortex.life / snowVortex.maxLife) : 0));
    [42, 96, W - 94, W - 40].forEach((tx, ti) => {
      const ty = hillY + (ti % 2 ? 12 : -6);
      for (let tier = 0; tier < 3; tier++) {
        const tw = 28 - tier * 6, th = 36, baseY = ty - tier * 20;
        const apexX = tx + treeSway * (0.4 + tier * 0.3);
        ctx.fillStyle = isBlizzard ? '#0F1B2C' : '#14253B';
        ctx.beginPath(); ctx.moveTo(apexX, baseY - th); ctx.lineTo(tx - tw, baseY); ctx.lineTo(tx + tw, baseY); ctx.closePath(); ctx.fill();
        // 松枝顶面积雪高光帽
        ctx.fillStyle = 'rgba(235, 245, 255, 0.65)';
        ctx.beginPath(); ctx.moveTo(apexX, baseY - th); ctx.lineTo(apexX - tw * 0.42, baseY - th * 0.56); ctx.lineTo(apexX + tw * 0.42, baseY - th * 0.56); ctx.closePath(); ctx.fill();
      }
    });

    // 暖灯小木屋 + 袅袅炊烟 + 雪地金色暖光晕
    const cabX = W * 0.54, cabY = hillY - 4;
    // 烟囱与袅袅白烟
    ctx.fillStyle = '#3B2518'; ctx.fillRect(cabX + 14, cabY - 58, 9, 22);
    for (let sm = 0; sm < 3; sm++) {
      const tSm = ((clock * 0.35 + sm * 0.33) % 1);
      const sx = cabX + 18 + (isBlizzard ? -tSm * 54 : Math.sin(clock + sm) * 10 + tSm * 14);
      const sy = cabY - 60 - tSm * 54;
      ctx.fillStyle = `rgba(226, 238, 250, ${((1 - tSm) * 0.32).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sx, sy, 5 + tSm * 12, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#2B1B12'; ctx.fillRect(cabX - 32, cabY - 36, 64, 40);
    ctx.fillStyle = '#EAF3FC';
    ctx.beginPath(); ctx.moveTo(cabX - 42, cabY - 33); ctx.lineTo(cabX, cabY - 64); ctx.lineTo(cabX + 42, cabY - 33); ctx.closePath(); ctx.fill();
    const glow = ctx.createRadialGradient(cabX, cabY - 12, 4, cabX, cabY - 12, 86);
    glow.addColorStop(0, 'rgba(255, 206, 108, 0.66)'); glow.addColorStop(1, 'rgba(255, 180, 72, 0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cabX, cabY - 12, 86, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FDE08A'; ctx.fillRect(cabX - 11, cabY - 25, 22, 16);
    ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cabX, cabY - 25); ctx.lineTo(cabX, cabY - 9); ctx.moveTo(cabX - 11, cabY - 17); ctx.lineTo(cabX + 11, cabY - 17); ctx.stroke();

    // 暴雪电影级斜切寒风雪雾丝带 + 暴风呼啸翻涌风雪云雾！
    if (isBlizzard) {
      const surge = blizzardSurge;
      ctx.save();
      // 1) 呼啸斜卷雪雾团（柔和半透明风雪云带横扫过木屋！）
      const mistN = surge > 0.04 ? 6 : 3;
      for (let m = 0; m < mistN; m++) {
        const mx = ((W * 1.6 - (clock * (240 + surge * 380) + m * 140)) % (W + 320)) - 120;
        const my = 140 + ((m * 105) % Math.max(40, H - 320)) + Math.sin(clock * 2.4 + m) * 24;
        const mr = 95 + (m % 3) * 38 + surge * 40;
        const mg = ctx.createRadialGradient(mx, my, 4, mx, my, mr);
        mg.addColorStop(0, `rgba(226, 240, 255, ${(0.09 + surge * 0.16).toFixed(2)})`);
        mg.addColorStop(1, 'rgba(226, 240, 255, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.ellipse(mx, my, mr * 1.65, mr * 0.52, -0.22, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2) 两端渐隐的优雅 S 形凛冽风切丝带（无生硬断头、电影风感！）
      ctx.lineCap = 'round';
      const streamCount = surge > 0.05 ? 14 : 6;
      for (let w = 0; w < streamCount; w++) {
        const wy = 96 + ((w * 48) % Math.max(40, H - 270)) + Math.sin(clock * (3.2 + surge * 4.5) + w) * 18;
        const speed = 380 + surge * 520 + (w % 3) * 85;
        const wx = ((W * 1.7 - (clock * speed + w * 102)) % (W + 280)) - 110;
        const span = 140 + surge * 95;
        const x1 = wx + span, y1 = wy - 30 - surge * 12;
        const x2 = wx - 50, y2 = wy + 26 + surge * 10;
        const lg = ctx.createLinearGradient(x1, y1, x2, y2);
        const peakA = Math.min(0.62, 0.16 + INT().val * 0.14 + surge * 0.34);
        lg.addColorStop(0, 'rgba(226, 244, 255, 0)');
        lg.addColorStop(0.35, `rgba(235, 248, 255, ${peakA.toFixed(2)})`);
        lg.addColorStop(0.7, `rgba(210, 236, 255, ${(peakA * 0.72).toFixed(2)})`);
        lg.addColorStop(1, 'rgba(226, 244, 255, 0)');
        ctx.strokeStyle = lg;
        ctx.lineWidth = (w % 2 === 0 ? 1.8 : 1.1) + surge * 1.1;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.bezierCurveTo(
          wx + span * 0.55, wy - 18 + Math.sin(clock * 6 + w) * (10 + surge * 14),
          wx + span * 0.10, wy + 16 - Math.cos(clock * 5 + w) * (8 + surge * 12),
          x2, y2
        );
        ctx.stroke();
      }
      if (surge > 0.02) {
        const sA = Math.sin(Math.min(1, surge) * Math.PI * 0.85);
        ctx.fillStyle = `rgba(220, 238, 255, ${(sA * 0.12).toFixed(2)})`;
        ctx.fillRect(0, -24, W, H + 104);
      }
      ctx.restore();
    }

    // 静谧小雪专属：唯美新海诚风「雪舞微涡」柔雾旋光带 + 76 颗带微光拖尾的晶莹旋舞雪晶！
    if (!isBlizzard && snowVortex.life > 0) {
      const prog = snowVortex.life / snowVortex.maxLife;
      const vA = Math.sin(Math.min(1, prog) * Math.PI);
      const vx = snowVortex.x, vy = snowVortex.y;
      ctx.save();
      // 1) 柔和极光青银漩涡星雾核心
      const vg = ctx.createRadialGradient(vx, vy, 6, vx, vy, 148);
      vg.addColorStop(0.00, `rgba(210, 246, 255, ${(vA * 0.28).toFixed(2)})`);
      vg.addColorStop(0.38, `rgba(110, 231, 210, ${(vA * 0.16).toFixed(2)})`);
      vg.addColorStop(0.75, `rgba(147, 197, 253, ${(vA * 0.06).toFixed(2)})`);
      vg.addColorStop(1.00, 'rgba(186, 238, 255, 0)');
      ctx.fillStyle = vg;
      ctx.beginPath(); ctx.ellipse(vx, vy, 154, 118, -0.12, 0, Math.PI * 2); ctx.fill();

      // 2) 分段渐隐柔光雪雾气流弧（头尾自然消隐、空灵轻盈，彻底杜绝生硬蚊香线！）
      ctx.lineCap = 'round';
      for (let arm = 0; arm < 5; arm++) {
        const baseA = snowVortex.spin * (arm % 2 === 0 ? 1.0 : 0.82) + arm * 1.26;
        const segs = 18;
        for (let s = 0; s < segs; s++) {
          const t0 = s / segs, t1 = (s + 1) / segs;
          const env = Math.sin(t0 * Math.PI); // 头尾渐隐为 0，中段柔亮！
          const a0 = baseA + t0 * Math.PI * 1.45;
          const a1 = baseA + t1 * Math.PI * 1.45;
          const r0 = 18 + t0 * 116 + (arm % 2) * 10;
          const r1 = 18 + t1 * 116 + (arm % 2) * 10;
          const x0 = vx + Math.cos(a0) * r0, y0 = vy + Math.sin(a0) * r0 * 0.74;
          const x1 = vx + Math.cos(a1) * r1, y1 = vy + Math.sin(a1) * r1 * 0.74;
          ctx.strokeStyle = arm % 2 === 0
            ? `rgba(236, 248, 255, ${(vA * env * 0.34).toFixed(3)})`
            : `rgba(140, 244, 224, ${(vA * env * 0.26).toFixed(3)})`;
          ctx.lineWidth = (1.2 + env * 3.8) * (arm % 2 === 0 ? 1 : 0.75);
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        }
      }

      // 3) 76 颗带柔美弧形运动尾迹的晶莹旋舞雪花 + 6 瓣微光星晶！
      for (const vf of vortexFlakes) {
        const px = vx + Math.cos(vf.ang) * vf.rad;
        const py = vy + Math.sin(vf.ang) * vf.rad * 0.74;
        const prevA = vf.ang - vf.va * 0.055;
        const ppx = vx + Math.cos(prevA) * (vf.rad - 2.2);
        const ppy = vy + Math.sin(prevA) * (vf.rad - 2.2) * 0.74;
        const fa = vA * vf.alpha * Math.max(0, 1 - vf.rad / 168);
        if (fa <= 0.02) continue;

        // 纤细雪粒飞旋拖尾
        ctx.strokeStyle = `rgba(224, 244, 255, ${(fa * 0.36).toFixed(2)})`;
        ctx.lineWidth = Math.max(0.8, vf.r * 0.45);
        ctx.beginPath(); ctx.moveTo(ppx, ppy); ctx.lineTo(px, py); ctx.stroke();

        ctx.globalAlpha = fa;
        if (vf.star) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.15;
          const sr = vf.r * 1.55;
          ctx.beginPath();
          for (let k = 0; k < 3; k++) {
            const ka = vf.ang + (k * Math.PI) / 3;
            ctx.moveTo(px - Math.cos(ka) * sr, py - Math.sin(ka) * sr);
            ctx.lineTo(px + Math.cos(ka) * sr, py + Math.sin(ka) * sr);
          }
          ctx.stroke();
        } else if (vf.bokeh) {
          const bg = ctx.createRadialGradient(px, py, 0.2, px, py, vf.r * 1.5);
          bg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
          bg.addColorStop(0.55, 'rgba(210, 242, 255, 0.45)');
          bg.addColorStop(1, 'rgba(210, 242, 255, 0)');
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.arc(px, py, vf.r * 1.5, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = '#F0F9FF';
          ctx.beginPath(); ctx.arc(px, py, vf.r * 0.85, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }

    // 三层景深雪花（暴雪时纤细锐利高速雪丝，自然细腻不笨重！）
    const activeN = Math.round(snowFlakes.length * (isBlizzard ? 1 : (0.50 + INT().val * 0.42)));
    for (let i = 0; i < activeN; i++) {
      const f = snowFlakes[i];
      ctx.save();
      ctx.globalAlpha = Math.min(0.92, 0.34 + f.layer * 0.24 + (isBlizzard ? blizzardSurge * 0.22 : 0));
      if (isBlizzard) {
        const streak = 12 + f.layer * 6 + blizzardSurge * 18;
        const dx = streak, dy = -(4.5 + blizzardSurge * 4);
        const sg = ctx.createLinearGradient(f.x, f.y, f.x + dx, f.y + dy);
        sg.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        sg.addColorStop(1, 'rgba(220, 240, 255, 0)');
        ctx.strokeStyle = sg;
        ctx.lineWidth = Math.min(2.1, 0.75 + f.layer * 0.52 + blizzardSurge * 0.28);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + dx, f.y + dy); ctx.stroke();
      } else {
        const sg = ctx.createRadialGradient(f.x, f.y, 0.5, f.x, f.y, f.r);
        sg.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
        sg.addColorStop(1, 'rgba(224, 242, 255, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 极地暴雪专属：整块无缝全景霜花大玻璃（支持平滑上推开窗 / 下拉关窗，零中缝零格栅！）+ 复古暖光风灯木窗台！
    if (isBlizzard) {
      const sillY = blizSillY;
      const frameW = 18;
      const innerL = frameW, innerR = W - frameW;
      const paneTop = -24;
      // 开窗时整块全景玻璃一直滑到屏幕最顶上收入檐槽，完全不遮挡上方画面！
      const openTopLimit = -28;
      const glassBotY = sillY - blizWinProg * (sillY - openTopLimit);
      const sashH = 13;

      // 1) 窗外/扑窗高速雪粒流线
      ctx.save();
      for (const bp of blizzardPelts) {
        const a = Math.max(0, Math.min(1, bp.life / 0.8));
        const pg = ctx.createLinearGradient(bp.x, bp.y, bp.x + 26, bp.y - 8);
        pg.addColorStop(0, `rgba(245, 252, 255, ${(a * 0.82).toFixed(2)})`);
        pg.addColorStop(1, 'rgba(245, 252, 255, 0)');
        ctx.strokeStyle = pg;
        ctx.lineWidth = Math.min(1.9, bp.r * 0.52);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bp.x, bp.y);
        ctx.lineTo(bp.x + 26, bp.y - 8);
        ctx.stroke();
      }
      ctx.restore();

      // 2) 整块全景无分割玻璃本体（随 glassBotY 整体平滑上下滑动，绝不拆成两半；滑至最顶后彻底收起不遮挡！）
      if (glassBotY > paneTop + 2) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(innerL, paneTop, innerR - innerL, Math.max(0, glassBotY - paneTop));
      ctx.clip();

      // 2a. 整块玻璃清透冷暖斜向镜面光泽（一眼看清这是一整块完整大玻璃！）
      const sheenG = ctx.createLinearGradient(innerL, paneTop, innerR, glassBotY);
      sheenG.addColorStop(0.00, 'rgba(204, 234, 255, 0.11)');
      sheenG.addColorStop(0.32, 'rgba(255, 255, 255, 0.03)');
      sheenG.addColorStop(0.48, 'rgba(220, 242, 255, 0.09)');
      sheenG.addColorStop(0.60, 'rgba(255, 255, 255, 0.01)');
      sheenG.addColorStop(1.00, 'rgba(255, 206, 142, 0.11)');
      ctx.fillStyle = sheenG;
      ctx.fillRect(innerL, paneTop, innerR - innerL, glassBotY - paneTop);

      // 2b. 玻璃四周轻柔凝霜雾晕（随整块玻璃一起上移，底边霜雾紧贴窗底框！）
      const paneMidY = (paneTop + glassBotY) * 0.5;
      const frostRad = Math.max(W * 0.62, (glassBotY - paneTop) * 0.64);
      const frostG = ctx.createRadialGradient(W * 0.5, paneMidY, Math.min(W * 0.20, frostRad * 0.34), W * 0.5, paneMidY, frostRad);
      frostG.addColorStop(0, 'rgba(224, 242, 255, 0)');
      frostG.addColorStop(0.72, `rgba(214, 238, 255, ${(0.14 + blizzardSurge * 0.12).toFixed(2)})`);
      frostG.addColorStop(1, `rgba(218, 242, 255, ${(0.34 + blizzardSurge * 0.18).toFixed(2)})`);
      ctx.fillStyle = frostG;
      ctx.fillRect(innerL, paneTop, innerR - innerL, glassBotY - paneTop);

      // 2c. 玻璃左下/右下角细腻晶霜冰花纹（跟着整块大玻璃一起上滑，极具冬日沉浸感！）
      const botFrostG = ctx.createLinearGradient(0, glassBotY - 58, 0, glassBotY);
      botFrostG.addColorStop(0, 'rgba(224, 244, 255, 0)');
      botFrostG.addColorStop(1, 'rgba(224, 244, 255, 0.24)');
      ctx.fillStyle = botFrostG;
      ctx.fillRect(innerL, glassBotY - 58, innerR - innerL, 58);

      ctx.strokeStyle = 'rgba(235, 248, 255, 0.34)';
      ctx.lineWidth = 1.0;
      ctx.lineCap = 'round';
      [innerL + 4, innerR - 4].forEach((cx0, sideIdx) => {
        const dir = sideIdx === 0 ? 1 : -1;
        const baseY = glassBotY - sashH - 2;
        for (let f = 0; f < 4; f++) {
          const ang = -0.25 - f * 0.34;
          const len = 18 + (f % 2) * 14;
          const ex = cx0 + Math.cos(ang) * len * dir;
          const ey = baseY + Math.sin(ang) * len;
          ctx.beginPath(); ctx.moveTo(cx0, baseY); ctx.lineTo(ex, ey); ctx.stroke();
          // 细小冰晶侧枝
          const mx = cx0 + (ex - cx0) * 0.55, my = baseY + (ey - baseY) * 0.55;
          ctx.beginPath();
          ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(ang - 0.5) * 6 * dir, my + Math.sin(ang - 0.5) * 6);
          ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(ang + 0.5) * 6 * dir, my + Math.sin(ang + 0.5) * 6);
          ctx.stroke();
        }
      });
      ctx.restore();

      // 3) 整块玻璃底部的一体式胡桃木下横梃 + 居中复古黄铜单提手（清晰呈现单扇整块上推窗结构！）
      ctx.save();
      if (blizWinProg > 0.02) {
        // 推开后玻璃下沿投下的柔和立体暗影，凸显悬浮开启层次
        const shG = ctx.createLinearGradient(0, glassBotY, 0, glassBotY + 14);
        shG.addColorStop(0, 'rgba(4, 10, 22, 0.36)');
        shG.addColorStop(1, 'rgba(4, 10, 22, 0)');
        ctx.fillStyle = shG;
        ctx.fillRect(innerL, glassBotY, innerR - innerL, 14);
      }
      const railY = glassBotY - sashH;
      const railG = ctx.createLinearGradient(0, railY, 0, glassBotY);
      railG.addColorStop(0.00, '#523421');
      railG.addColorStop(0.45, '#311E13');
      railG.addColorStop(1.00, '#1B100A');
      ctx.fillStyle = railG;
      ctx.fillRect(innerL, railY, innerR - innerL, sashH);
      // 玻璃压条顶边冰蓝微反光
      ctx.fillStyle = 'rgba(218, 242, 255, 0.44)';
      ctx.fillRect(innerL, railY, innerR - innerL, 1.5);
      ctx.fillStyle = 'rgba(255, 214, 158, 0.16)';
      ctx.fillRect(innerL, railY + 2, innerR - innerL, 1);

      // 居中拉丝复古黄铜上推单提手
      const hx = W * 0.5, hy = railY + sashH * 0.52;
      ctx.fillStyle = 'rgba(10, 5, 2, 0.48)';
      ctx.beginPath(); ctx.roundRect(hx - 23, hy - 3.5, 46, 8, 4); ctx.fill();
      const brassG = ctx.createLinearGradient(hx - 22, hy - 4, hx + 22, hy + 4);
      brassG.addColorStop(0.00, '#9A7026');
      brassG.addColorStop(0.35, '#FDE68A');
      brassG.addColorStop(0.65, '#D4A537');
      brassG.addColorStop(1.00, '#785016');
      ctx.fillStyle = brassG;
      ctx.beginPath(); ctx.roundRect(hx - 22, hy - 4.2, 44, 7.2, 3.6); ctx.fill();
      ctx.fillStyle = 'rgba(255, 252, 232, 0.70)';
      ctx.fillRect(hx - 16, hy - 3.2, 32, 1.6);
      ctx.restore();
      }

      // 4) 开窗瞬间涌入室内的极地冷雾气流与迎面雪花（仅从下方敞开窗洞吹入！）
      if (blizWinProg > 0.04) {
        const openTopY = Math.max(paneTop, glassBotY);
        ctx.save();
        ctx.beginPath();
        ctx.rect(innerL, openTopY, innerR - innerL, Math.max(0, sillY - openTopY + 26));
        ctx.clip();
        // 冷暖空气交汇涌进窗台的半透明寒雾流带
        for (let c = 0; c < 4; c++) {
          const cx2 = ((W * 1.35 - (clock * (190 + blizzardSurge * 240) + c * 110)) % (W + 180)) - 60;
          const cy2 = openTopY + 56 + (c / 4) * Math.max(60, sillY - openTopY - 50) + Math.sin(clock * 3.8 + c) * 14;
          const mr = 64 + (c % 2) * 28;
          const mg = ctx.createRadialGradient(cx2, cy2, 4, cx2, cy2, mr);
          mg.addColorStop(0, `rgba(226, 244, 255, ${(0.18 * blizWinProg * (1 + blizzardSurge * 0.5)).toFixed(3)})`);
          mg.addColorStop(1, 'rgba(226, 244, 255, 0)');
          ctx.fillStyle = mg;
          ctx.beginPath(); ctx.ellipse(cx2, cy2, mr * 1.7, mr * 0.45, -0.14, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // 5) 左右厚实木屋胡桃木外框（带玻璃滑槽凹轨）+ 温暖橡木窗台 + 摇曳复古暖光煤油风灯！
      ctx.save();
      const sideG = ctx.createLinearGradient(0, 0, frameW, 0);
      sideG.addColorStop(0, '#1B1009'); sideG.addColorStop(0.72, '#352014'); sideG.addColorStop(1, '#4E311E');
      ctx.fillStyle = sideG;
      ctx.fillRect(0, -120, frameW, H + 340);
      const sideGR = ctx.createLinearGradient(W - frameW, 0, W, 0);
      sideGR.addColorStop(0, '#4E311E'); sideGR.addColorStop(0.28, '#352014'); sideGR.addColorStop(1, '#1B1009');
      ctx.fillStyle = sideGR;
      ctx.fillRect(W - frameW, -120, frameW, H + 340);
      // 左右垂直滑轨暗缝与暖木内缘高光
      ctx.fillStyle = 'rgba(8, 12, 22, 0.55)';
      ctx.fillRect(frameW - 2.5, -120, 2.5, sillY + 120);
      ctx.fillRect(W - frameW, -120, 2.5, sillY + 120);

      // 温暖橡木窗台面（贯通至屏幕最底端 H+220）
      const sillG = ctx.createLinearGradient(0, sillY, 0, sillY + 34);
      sillG.addColorStop(0.00, '#6B4429');
      sillG.addColorStop(0.24, '#4A2C19');
      sillG.addColorStop(1.00, '#1A0F09');
      ctx.fillStyle = sillG;
      ctx.fillRect(0, sillY, W, H + 220 - sillY);
      ctx.strokeStyle = 'rgba(255, 218, 168, 0.28)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(frameW, sillY + 1); ctx.lineTo(W - frameW, sillY + 1); ctx.stroke();

      // 开窗时飘落堆积在窗台右侧的一抹蓬松新雪
      if (blizWinProg > 0.05) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.92, blizWinProg * 0.92);
        const driftX = W - 64;
        const snG = ctx.createLinearGradient(driftX - 44, sillY - 9, driftX + 44, sillY + 6);
        snG.addColorStop(0, '#F0F9FF'); snG.addColorStop(0.65, '#CFE4F7'); snG.addColorStop(1, '#94B4D1');
        ctx.fillStyle = snG;
        ctx.beginPath();
        ctx.moveTo(driftX - 42, sillY + 4);
        ctx.quadraticCurveTo(driftX - 8, sillY - 10 * blizWinProg, driftX + 26, sillY - 4 * blizWinProg);
        ctx.quadraticCurveTo(driftX + 44, sillY + 1, driftX + 46, sillY + 5);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // 窗台左侧：温暖复古黄铜煤油风灯（关窗平稳暖亮，开窗遇寒风轻轻摇曳！）
      const lanX = 58, lanY = sillY + 3;
      const flicker = Math.sin(clock * (4.2 + blizWinProg * 14)) * (0.04 + blizWinProg * 0.14)
        + Math.cos(clock * (7.8 + blizWinProg * 18)) * (0.02 + blizWinProg * 0.08);
      const flameTilt = (Math.sin(clock * (5.5 + blizWinProg * 12)) * 1.4 - 2.6) * blizWinProg;
      // 暖琥珀灯光泼洒在窗台上
      const lanGlow = ctx.createRadialGradient(lanX, lanY - 18, 4, lanX, lanY - 12, 138);
      lanGlow.addColorStop(0.00, `rgba(255, 206, 118, ${(0.42 + flicker * 0.35).toFixed(3)})`);
      lanGlow.addColorStop(0.45, `rgba(255, 168, 76, ${(0.16 + flicker * 0.15).toFixed(3)})`);
      lanGlow.addColorStop(1.00, 'rgba(255, 160, 64, 0)');
      ctx.fillStyle = lanGlow;
      ctx.beginPath(); ctx.arc(lanX, lanY - 12, 140, 0, Math.PI * 2); ctx.fill();
      // 提灯底座落影与青铜基座
      ctx.fillStyle = 'rgba(8, 4, 2, 0.52)';
      ctx.beginPath(); ctx.ellipse(lanX + 2, lanY + 2, 17, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5A3A20';
      ctx.beginPath(); ctx.roundRect(lanX - 13, lanY - 8, 26, 8, [3, 3, 5, 5]); ctx.fill();
      ctx.fillStyle = '#B8893E';
      ctx.fillRect(lanX - 10, lanY - 9.5, 20, 2.2);
      // 玻璃灯罩
      const chG = ctx.createLinearGradient(lanX - 10, 0, lanX + 10, 0);
      chG.addColorStop(0, 'rgba(255, 232, 178, 0.38)');
      chG.addColorStop(0.5, 'rgba(255, 244, 208, 0.62)');
      chG.addColorStop(1, 'rgba(186, 132, 68, 0.34)');
      ctx.fillStyle = chG;
      ctx.beginPath(); ctx.roundRect(lanX - 9.5, lanY - 31, 19, 22, 4); ctx.fill();
      // 灯罩内跳动的金色小火苗
      ctx.fillStyle = '#FF9F1C';
      ctx.beginPath();
      ctx.moveTo(lanX, lanY - 12);
      ctx.quadraticCurveTo(lanX - 4.5 + flameTilt * 0.4, lanY - 19, lanX + flameTilt, lanY - 25 - flicker * 4);
      ctx.quadraticCurveTo(lanX + 4.5 + flameTilt * 0.4, lanY - 19, lanX, lanY - 12);
      ctx.fill();
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath(); ctx.ellipse(lanX + flameTilt * 0.35, lanY - 17, 2.1, 3.8, flameTilt * 0.08, 0, Math.PI * 2); ctx.fill();
      // 提灯黄铜顶帽与提环
      ctx.fillStyle = '#6B4726';
      ctx.beginPath();
      ctx.moveTo(lanX - 13, lanY - 31); ctx.quadraticCurveTo(lanX, lanY - 40, lanX + 13, lanY - 31);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#D4A537'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(lanX, lanY - 39, 4.5, Math.PI, 0); ctx.stroke();

      // 开窗时几缕前景大雪花直接掠过窗台与风灯前方！
      if (blizWinProg > 0.08) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.88, blizWinProg * 0.88);
        ctx.lineCap = 'round';
        for (let k = 0; k < 14; k++) {
          const f = snowFlakes[k * 7];
          if (!f || f.y < glassBotY + 8 || f.y > sillY + 26) continue;
          const streak = 14 + blizzardSurge * 16;
          ctx.strokeStyle = 'rgba(244, 250, 255, 0.82)';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + streak, f.y - 4); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }
  }

  // ==================== 5. 山涧小溪：手绘吉卜力林间溪流水彩 + 真实抛石入水沉底 + 晶莹水花涟漪 ====================
  function drawPebble3D(ctx, x, y, r, rot, col, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    const pg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r * 1.15);
    pg.addColorStop(0, col.hi);
    pg.addColorStop(0.55, col.mid);
    pg.addColorStop(1, col.lo);
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.12, r * 0.84, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.25, r * 0.36, r * 0.16, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawStreamScene(ctx) {
    // 1. 手绘吉卜力林间翡翠清溪水彩底图
    const driftX = Math.sin(clock * 0.35) * 2.5;
    if (!drawPaintedBackdrop(ctx, 'stream', driftX, 0)) {
      ctx.fillStyle = '#0F4C46'; ctx.fillRect(0, -24, W, H + 104);
    }

    // 2. 落入清澈溪底的湿润鹅卵石（半透明折射水感，清晰看见刚投入的石头！）
    for (const ss of sunkenStones) {
      drawPebble3D(ctx, ss.x, ss.y, ss.r, ss.rot, ss.col, Math.min(0.76, ss.life * 0.76));
      // 水下波光轻拂石面
      ctx.strokeStyle = `rgba(210, 255, 245, ${(Math.min(0.35, ss.life * 0.35)).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(ss.x, ss.y, ss.r * 1.18, ss.r * 0.72, 0, -2.4, -0.5); ctx.stroke();
    }

    // 3. 轻盈流动的溪水白光丝带 + 斑驳阳光粼粼闪烁点
    ctx.save();
    ctx.lineCap = 'round';
    const spd = 62 + INT().val * 50;
    for (let i = 0; i < 14; i++) {
      const sx = W * 0.28 + ((i * 41) % (W * 0.44));
      const sy = ((clock * spd + i * 78) % (H * 0.72)) + 110;
      const al = Math.sin(((sy - 110) / (H * 0.72)) * Math.PI) * 0.34;
      ctx.strokeStyle = `rgba(240, 255, 252, ${Math.max(0, al).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + Math.sin(clock * 2.2 + i) * 8, sy + 20, sx - 2, sy + 42);
      ctx.stroke();
    }
    // 溪面日光粼粼星闪
    for (let k = 0; k < 10; k++) {
      const spA = Math.max(0, Math.sin(clock * 3.4 + k * 1.9));
      if (spA < 0.2) continue;
      const sx = W * 0.26 + ((k * 53 + 17) % Math.round(W * 0.48));
      const sy = H * 0.24 + ((k * 67 + 23) % Math.round(H * 0.46));
      ctx.fillStyle = `rgba(255, 253, 232, ${(spA * 0.65).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sx, sy, 1.8 + spA * 1.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 4. 顺流飘下的手绘绿叶与枫叶
    for (const lf of streamLeaves) {
      ctx.save(); ctx.translate(lf.x, lf.y); ctx.rotate(lf.rot);
      ctx.fillStyle = 'rgba(12, 48, 36, 0.22)';
      ctx.beginPath(); ctx.ellipse(2, 4, 9.5, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = lf.col;
      ctx.beginPath(); ctx.ellipse(0, 0, 9.5, 5.0, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.stroke();
      ctx.restore();
    }

    // 5. 投石入水扩散水波纹 + 溅起的晶莹水花珠
    for (const rp of streamRipples) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${(rp.life * 0.86).toFixed(2)})`;
      ctx.lineWidth = 2.0 * rp.life;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
    }
    for (const sp of splashDrops) {
      ctx.fillStyle = `rgba(240, 253, 255, ${(sp.life * 0.92).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill();
    }

    // 6. 正在空中划出优美抛物线飞向溪面的 3D 真实鹅卵石（带空中透视缩放与水面投影！）
    for (const st of tossedStones) {
      const u = Math.min(1, st.t);
      const px = st.sx + (st.tx - st.sx) * u;
      const groundY = st.sy + (st.ty - st.sy) * u;
      const lift = Math.sin(u * Math.PI) * st.arcH;
      const py = groundY - lift;
      const perspScale = 1.32 - u * 0.52;
      // 落水点水面投影随石头逼近收拢
      ctx.fillStyle = `rgba(12, 42, 36, ${(0.12 + u * 0.22).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(px, groundY + 4, st.r * perspScale * (1.2 - u * 0.35), st.r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      drawPebble3D(ctx, px, py, st.r * perspScale, st.rot, st.col, 1);
    }
  }

  // ==================== 6. 海岸海浪：手绘晚霞水彩海岸 + 同频呼吸蕾丝海浪 + 暮色海鸥 ====================
  function drawOceanScene(ctx) {
    const waveAmt = Math.min(1, 0.5 + 0.5 * Math.sin(oceanWaveT) + oceanExtra * 0.45);
    // 1. 手绘吉卜力/新海诚晚霞水彩海滩底图
    const driftX = Math.sin(clock * 0.3) * 3;
    if (!drawPaintedBackdrop(ctx, 'ocean', driftX, 0)) {
      const sky = ctx.createLinearGradient(0, -24, 0, H + 80);
      sky.addColorStop(0, '#3E2F62'); sky.addColorStop(0.4, '#FDBA74'); sky.addColorStop(1, '#E2C6A2');
      ctx.fillStyle = sky; ctx.fillRect(0, -24, W, H + 104);
    }

    // 2. 晚霞天际悠然滑翔的远方海鸥
    for (const bd of skyBirds.slice(0, 2)) drawSkyBird(ctx, bd, 'rgba(62, 44, 72, 0.55)');

    // 3. 海面随波闪烁的碎金晚霞倒影星光
    for (let k = 0; k < 12; k++) {
      const gA = Math.max(0, Math.sin(clock * 2.8 + k * 1.4));
      const wy = H * 0.43 + k * 11;
      const ww = (24 - k * 1.1) + gA * 12;
      ctx.fillStyle = `rgba(255, 236, 188, ${(0.16 + gA * 0.34).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(W * 0.54 + Math.sin(clock * 1.2 + k) * 9, wy, Math.max(4, ww), 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. 与潮汐白噪音完全同频呼吸起伏的柔和水彩海浪 + 蕾丝白沫（自然叠融在手绘沙滩上！）
    const shoreTop = H * 0.54;
    const waveY = H * 0.58 + waveAmt * (H * 0.14);

    // 退潮后湿润反光的晚霞镜面湿沙薄光
    const wetG = ctx.createLinearGradient(0, waveY - 14, 0, waveY + 38);
    wetG.addColorStop(0, `rgba(255, 224, 178, ${(0.14 + waveAmt * 0.14).toFixed(3)})`);
    wetG.addColorStop(1, 'rgba(255, 224, 178, 0)');
    ctx.fillStyle = wetG;
    ctx.fillRect(0, waveY - 14, W, 52);

    for (let layer = 0; layer < 2; layer++) {
      const ly = waveY - layer * 30 + Math.sin(oceanWaveT - layer * 0.9) * 10;
      const slope = 26; // 配合手绘斜岸线的柔美倾斜弧度
      const wg = ctx.createLinearGradient(0, shoreTop, 0, ly + 18);
      wg.addColorStop(0.00, 'rgba(14, 116, 144, 0)');
      wg.addColorStop(0.55, layer === 0 ? 'rgba(45, 175, 195, 0.34)' : 'rgba(20, 148, 168, 0.24)');
      wg.addColorStop(0.92, 'rgba(224, 247, 255, 0.52)');
      wg.addColorStop(1.00, 'rgba(255, 252, 248, 0.72)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(0, shoreTop);
      ctx.lineTo(W, shoreTop);
      ctx.lineTo(W, ly - slope);
      for (let x = W; x >= 0; x -= 20) {
        const tX = x / W;
        const curveY = ly + (0.5 - tX) * slope * 2 + Math.sin(x * 0.026 + clock * 1.7 + layer * 1.5) * 7;
        ctx.lineTo(x, curveY);
      }
      ctx.closePath();
      ctx.fill();

      // 细腻水彩蕾丝白沫浪缘（虚实柔和！）
      ctx.strokeStyle = `rgba(255, 252, 246, ${(0.76 - layer * 0.22).toFixed(2)})`;
      ctx.lineWidth = layer === 0 ? 3.8 : 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = 0; x <= W; x += 16) {
        const tX = x / W;
        const curveY = ly + (0.5 - tX) * slope * 2 + Math.sin(x * 0.026 + clock * 1.7 + layer * 1.5) * 7;
        if (x === 0) ctx.moveTo(x, curveY); else ctx.lineTo(x, curveY);
      }
      ctx.stroke();
    }
  }

  function draw(ctx) {
    const s = S();
    if (s.id === 'rain') drawRainScene(ctx);
    else if (s.id === 'meadow') drawMeadowScene(ctx);
    else if (s.id === 'snow_light') drawSnowScene(ctx, false);
    else if (s.id === 'blizzard') drawSnowScene(ctx, true);
    else if (s.id === 'stream') drawStreamScene(ctx);
    else drawOceanScene(ctx);

    // 顶部助眠状态胶囊下移至 y=136（彻底错开 y=88..123 的顶部 Toast 提示，绝不遮挡！）
    ctx.save();
    const winTag = (s.id === 'rain' || s.id === 'blizzard') ? (isCurWinOpen() ? ' · 开窗' : ' · 关窗') : '';
    const txt = `${s.name}${winTag} · ${playing ? `聆听中 (${INT().label})` : '已静音暂停'}`;
    ctx.font = '700 11.5px -apple-system, "PingFang SC", sans-serif';
    const tw = ctx.measureText(txt).width + 28;
    ctx.fillStyle = s.dark ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 252, 246, 0.88)';
    ctx.beginPath(); ctx.roundRect(W * 0.5 - tw * 0.5, 136, tw, 26, 13); ctx.fill();
    ctx.strokeStyle = s.dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = s.dark ? '#F8FAFC' : '#44403C'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, W * 0.5, 149);
    ctx.restore();
  }

  function renderUI() {
    const s = S();
    const sceneGrid = `<div class="tool-seg-row" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;">
      ${SCENES.map((sc, i) => `<button class="pill ${i === sceneIdx ? 'on' : ''}" style="width:100%;justify-content:center;padding:7px 4px;font-size:12px;" data-act="scene" data-v="${i}">${sc.name}</button>`).join('')}
    </div>`;

    if (s.id === 'rain') {
      const rainBar = `<div class="tool-seg-row" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <button class="pill ${winOpen ? 'on' : ''}" style="width:100%;justify-content:center;padding:6px 4px;font-size:11.5px;" data-act="window">${winOpen ? '🌬️ 开窗中 · 点此关窗' : '🪟 关窗中 · 点此开窗'}</button>
        <button class="pill" style="width:100%;justify-content:center;padding:6px 4px;font-size:11.5px;" data-act="intensity">🎚️ 雨量 · ${INT().label}</button>
      </div>`;
      if (s.id === 'blizzard') {
      const blizBar = `<div class="tool-seg-row" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <button class="pill ${blizWinOpen ? 'on' : ''}" style="width:100%;justify-content:center;padding:6px 4px;font-size:11.5px;" data-act="window">${blizWinOpen ? '🌬️ 开窗中 · 点此关窗' : '🪟 关窗中 · 点此开窗'}</button>
        <button class="pill" style="width:100%;justify-content:center;padding:6px 4px;font-size:11.5px;" data-act="intensity">🎚️ 风雪 · ${INT().label}</button>
      </div>`;
      return `${sceneGrid}${blizBar}
        <div class="sub-stat-bar">
          <span class="mini-stat">${blizWinOpen ? s.descOpen : s.descClosed}</span>
          <span class="stat-hint" style="white-space:nowrap;">${blizWinOpen ? '开窗凛冽' : '关窗闷暖'}</span>
        </div>
        <div class="sub-actions wide-grid cols-2">
          <button class="act-btn" data-act="surge">${s.surgeLabel}</button>
          <button class="act-btn primary-press" data-act="toggle">${playing ? '🔊 聆听中' : '▶ 开启声音'}</button>
        </div>`;
    }

    return `${sceneGrid}${rainBar}
        <div class="sub-stat-bar">
          <span class="mini-stat">${winOpen ? s.descOpen : s.descClosed}</span>
          <span class="stat-hint" style="white-space:nowrap;">${winOpen ? '开窗清冽' : '关窗闷润'}</span>
        </div>
        <div class="sub-actions wide-grid cols-3">
          <button class="act-btn" data-act="surge">⛈️ 温柔远雷</button>
          <button class="act-btn" data-act="lightning">⚡ 闪电惊雷</button>
          <button class="act-btn primary-press" data-act="toggle">${playing ? '🔊 聆听中' : '▶ 开启声音'}</button>
        </div>`;
    }

    if (s.id === 'blizzard') {
      const blizBar = `<div class="tool-seg-row" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <button class="pill ${blizWinOpen ? 'on' : ''}" style="width:100%;justify-content:center;padding:6px 4px;font-size:11.5px;" data-act="window">${blizWinOpen ? '🌬️ 开窗中 · 点此关窗' : '🪟 关窗中 · 点此开窗'}</button>
        <button class="pill" style="width:100%;justify-content:center;padding:6px 4px;font-size:11.5px;" data-act="intensity">🎚️ 风雪 · ${INT().label}</button>
      </div>`;
      return `${sceneGrid}${blizBar}
        <div class="sub-stat-bar">
          <span class="mini-stat">${blizWinOpen ? s.descOpen : s.descClosed}</span>
          <span class="stat-hint" style="white-space:nowrap;">${blizWinOpen ? '开窗凛冽' : '关窗闷暖'}</span>
        </div>
        <div class="sub-actions wide-grid cols-2">
          <button class="act-btn" data-act="surge">${s.surgeLabel}</button>
          <button class="act-btn primary-press" data-act="toggle">${playing ? '🔊 聆听中' : '▶ 开启声音'}</button>
        </div>`;
    }

    return `${sceneGrid}
      <div class="sub-stat-bar">
        <span class="mini-stat">${s.desc}</span>
        <span class="stat-hint" style="white-space:nowrap;">强度 <b>${INT().label}</b></span>
      </div>
      <div class="sub-actions wide-grid cols-3">
        <button class="act-btn" data-act="intensity">🎚️ ${INT().label}</button>
        <button class="act-btn" data-act="surge">${s.surgeLabel}</button>
        <button class="act-btn primary-press" data-act="toggle">${playing ? '🔊 聆听中' : '▶ 开启声音'}</button>
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'scene') {
      sceneIdx = Math.max(0, Math.min(SCENES.length - 1, +val || 0));
      gust = 0; thunderFlash = 0; oceanExtra = 0; lightningBolts = [];
      syncTheme();
      syncAudio();
      ASMR.ratchetTick(sceneIdx % 4, 0);
      host && host.setHint && host.setHint(S().hint);
      host && host.refreshUI();
    } else if (act === 'window') {
      if (S().id === 'blizzard') {
        setBlizzardWindow(!blizWinOpen);
      } else {
        winOpen = !winOpen;
        if (!playing) { playing = true; syncAudio(); }
        ASMR.natureSetWindow && ASMR.natureSetWindow(winOpen, true);
        host && host.toast(winOpen ? '🌬️ 已推开木窗，清冽夜雨与晚风扑面而来～' : '🪟 已合上木窗，听室内暖灯隔窗闷雨～');
        host && host.refreshUI();
      }
    } else if (act === 'intensity') {
      intIdx = (intIdx + 1) % INTENSITIES.length;
      if (playing) ASMR.natureUpdate(S().id, INT().val);
      ASMR.ratchetTick(intIdx, 0);
      host && host.toast(`自然环境声强度已切换为「${INT().label}」🎧`);
      host && host.refreshUI();
    } else if (act === 'surge') {
      if (!playing) { playing = true; syncAudio(); }
      triggerSurge(W * 0.5, H * 0.44);
      host && host.toast(S().surgeToast);
      host && host.refreshUI();
    } else if (act === 'lightning') {
      if (!playing) { playing = true; syncAudio(); }
      triggerSurge(W * 0.5, H * 0.36, 'lightning');
      host && host.toast('⚡ 咔嚓！一道闪电划破雨夜，滚滚惊雷响彻天际！');
      host && host.refreshUI();
    } else if (act === 'toggle') {
      playing = !playing;
      syncAudio();
      host && host.toast(playing ? `🎧 已开启「${S().name}」立体声白噪音` : '已暂停自然白噪音');
      host && host.refreshUI();
    }
  }

  return {
    id: 'nature_env',
    name: '自然白噪音窗景',
    get dark() { return !!S().dark; },
    get hint() { return S().hint; },
    init, onEnter, onExit, resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
  };
})();
