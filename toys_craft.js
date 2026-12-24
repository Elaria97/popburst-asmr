/* 玩法 15 · 手作机械与日常强迫症工坊（3 款高拟真物理 ASMR 玩具）
 * 1. ✏️ 手摇卷笔刀削铅笔 (pencil)    ：复古薄荷绿手摇机械卷笔刀 + 旋转曲柄 + 铅笔肉眼可见逐毫米削短 + 连续螺旋波浪卷木屑落满透明仓 + 实时笔尖特写！
 * 2. 📦 嘶啦撕封箱胶带 (tape)       ：瓦楞纸快递箱 + 3 种材质胶带（透明封箱/牛皮纸/和纸）+ 实时卷曲折面与微粘丝 + 随手速变化的嘶啦撕胶带拟音！
 * 3. 🍡 木槌打热乎麻糍 (mochi_pound)：凿纹花岗岩石臼 + 冒热气 Q 弹白糯米团 + 实木长柄大槌重砸弹跳形变 + 花生黄豆粉/黑芝麻/抹茶粉尘雾飞扬！
 */
const ToyCraft = (() => {
  const MODES = [
    { id: 'pencil',      name: '✏️ 削铅笔',       hint: '摇动复古卷笔刀或切小刀手削，听雪松木屑沙沙卷落！' },
    { id: 'tape',        name: '📦 嘶啦撕胶带',   hint: '按住底部翘起的胶带头往上稳稳撕开，听透明封箱胶带滋啦撕离！' },
    { id: 'mochi_pound', name: '🔨 木槌打麻糍',   hint: '连点或下滑挥动木槌重砸蒸糯米，捣出 100% 软糯拉丝麻糍！' },
  ];

  const PENCIL_STYLES = [
    { name: '经典 2B 黄杆', coat: '#F59E0B', coatHi: '#FDE68A', coatDark: '#B45309', core: '#232830', coreHi: '#7C8594', coreDark: '#0F1318', trim: '#FBBF24' },
    { name: '樱花粉彩铅',   coat: '#EC5899', coatHi: '#FBCFE8', coatDark: '#9D174D', core: '#D62872', coreHi: '#FBCFE8', coreDark: '#7A113E', trim: '#F472B6' },
    { name: '星空蓝彩铅',   coat: '#3B82F6', coatHi: '#BFDBFE', coatDark: '#1E40AF', core: '#1D4ED8', coreHi: '#93C5FD', coreDark: '#172554', trim: '#60A5FA' },
  ];

  const TAPE_STYLES = [
    { id: 'clear', name: '透明封箱胶带', col: 'rgba(218, 168, 72, 0.52)', edge: 'rgba(255, 240, 195, 0.72)', curl: 'rgba(232, 186, 92, 0.78)' },
    { id: 'kraft', name: '牛皮纸宽胶带', col: 'rgba(186, 138, 86, 0.94)', edge: 'rgba(226, 188, 140, 0.85)', curl: 'rgba(204, 158, 108, 0.96)' },
    { id: 'washi', name: '樱花和纸胶带', col: 'rgba(249, 168, 212, 0.82)', edge: 'rgba(255, 240, 248, 0.90)', curl: 'rgba(251, 207, 232, 0.92)' },
  ];

  const MOCHI_TOPPINGS = [
    { name: '花生黄豆粉', col: '#C98F3E', col2: '#E9C484', crumb: '#8A5618', dust: 'rgba(226, 182, 108, 0.82)', tint: 'rgba(232, 192, 122, 0.16)' },
    { name: '醇香黑芝麻', col: '#242228', col2: '#4A4652', crumb: '#121115', dust: 'rgba(54, 50, 60, 0.72)', tint: 'rgba(42, 38, 48, 0.14)' },
    { name: '宇治抹茶粉', col: '#4F7E2E', col2: '#7CB34E', crumb: '#355A1D', dust: 'rgba(104, 158, 66, 0.78)', tint: 'rgba(116, 174, 74, 0.16)' },
  ];

  // 预生成花岗岩石臼矿物颗粒、蒸糯米粒、石唇散粉（零帧间闪烁，超强微距材质感！）
  const STONE_SPECKS = Array.from({ length: 130 }, (_, i) => {
    const s = i * 67 + 19;
    return {
      u: ((s * 31) % 200) / 100 - 1,      // -1..1
      v: ((s * 47) % 100) / 100,          // 0..1
      r: 0.7 + (i % 4) * 0.55,
      dark: i % 3 !== 0,
      a: 0.14 + (i % 5) * 0.055,
    };
  });
  const RICE_GRAINS = Array.from({ length: 108 }, (_, i) => {
    const a = i * 2.39996;
    const rad = Math.sqrt((i + 0.5) / 108);
    return {
      ux: Math.cos(a) * rad * 0.88,
      uy: Math.sin(a) * rad * 0.84,
      rot: a + ((i % 7) - 3) * 0.25,
      len: 4.8 + (i % 4) * 0.85,
      wid: 2.3 + (i % 3) * 0.42,
      bright: (i % 5) * 0.06,
    };
  });
  const RIM_DUST = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2 + ((i % 5) - 2) * 0.08;
    const dist = 0.82 + ((i * 19) % 34) / 100;
    return { a, dist, sz: 1.1 + (i % 4) * 0.65, onTable: i % 3 === 0 };
  });

  let host = null;
  let modeIdx = 0;
  let W = 390, H = 580;
  let clock = 0;
  let pointerDown = false;
  let px = 0, py = 0, lastPx = 0, lastPy = 0;

  // ---------- 1. 削铅笔状态（复古3D卷笔刀 + 小刀手削双模式） ----------
  let pencilTool = 'crank'; // 'crank' | 'knife'
  let pencilStyleIdx = 0;
  let pencilLen = 16.0;    // 厘米 16.0 -> 2.4 肉眼可见持续削短！
  let sharpness = 0.12;    // 0 -> 1 笔尖锐利度
  let crankAng = 0;
  let crankVel = 0;
  let lastCrankAnglePtr = null;
  let holdingCrankBtn = false;
  let sharpenerVib = 0;
  let shavings = [];       // 实时喷出并飘落堆积的螺旋波浪木屑！
  let binPile = [];        // 落在透明亚克力木屑仓底的卷曲木屑堆
  let graphiteDust = [];   // 细微铅芯粉尘颗粒
  let activeRibbon = 0;    // 当前正在从滚刀口吐出的连续卷曲长木屑弧度
  let lastPencilSfx = 0;
  let lastPencilFloat = 0;
  let stubCelebrated = false;

  // 小刀手削专属状态（不规则手工削面 + 刀片顺木纹削动 + 飞落木片屑堆）
  let knifeStrokes = 0;
  let knifeAnim = null;    // { t, dur, side: -1|1, startX, endX, hitDone }
  let knifeDragDist = 0;
  let knifeCollar = [];    // 7 个漆面与雪松木交界处的不规则锯齿起伏
  let knifeTopProf = [];   // 上缘 5 个不规则削面高低起伏
  let knifeBotProf = [];   // 下缘 5 个不规则削面高低起伏
  let knifeFacets = [];    // 已经削出的立体木纹削面条 { y0, y1, xStart, shade, jitter }
  let knifeChips = [];     // 小刀削下的不规则卷曲长木屑片
  let knifeLeadBias = 0;   // 手削石墨笔尖的微不对称斜度
  let knifeHoverX = 0, knifeHoverY = 0;

  // ---------- 2. 撕胶带状态 ----------
  let tapeStyleIdx = 0;
  let tapePeelProg = 0.06; // 0.06 (底部微翘起头) -> 1.0 (整条撕净!)
  let tapeCount = 0;
  let tapeSnapped = false;
  let tapeFlyOff = 0;      // 撕完后整条卷曲飞离动画 0..1
  let boxOpenProg = 0;     // 真实纸箱双盖向外敞开动画 0..1！
  let boxHasSurprise = false;
  let boxSurpriseFired = false;
  let boxHoldTime = 0;
  let boxCrinkles = [];    // 箱内彩色拉菲草/缓冲纸条
  let boxEnter = 1;        // 新箱子滑入动画 0..1
  let tapePulling = false;
  let lastTapeSfx = 0;
  let tapeFuzz = [];       // 撕开时纸箱表皮微纤屑

  // ---------- 3. 打麻糍状态 ----------
  let toppingIdx = 0;
  let mochiHits = 0;
  let mochiChewy = 0;      // 0..100% 软糯 Q 弹度（0%=晶莹蒸糯米粒 -> 100%=丝滑软糯拉丝麻糍）
  let mochiSquash = 0;     // 弹性压扁形变量
  let mochiVel = 0;
  let mochiDent = 0;       // 木槌砸出的真实深压坑（砸后缓缓回弹饱满）
  let malletPull = 0;      // 抬槌瞬间麻糍粘在槌底向上拉丝的实时高度 0..1
  let mochiStretchX = 0, mochiStretchY = 0, mochiDragging = false;
  let malletAng = 0.72;    // 实木大槌高举在上方（正角度=顺时针，-X 槌头抬高在上方！）
  let malletAnim = null;   // { t, dur, hitDone }
  let flourPuffs = [];     // 飞扬的花生黄豆粉/抹茶粉尘云
  let steamWisps = [];     // 袅袅热气
  let toppingDots = [];    // 洒在麻糍表面的颗粒粉与花生碎

  const M = () => MODES[modeIdx];

  // =========================================================================
  // 初始化
  // =========================================================================
  function resetKnifeGeometry() {
    knifeStrokes = 0;
    knifeAnim = null;
    knifeDragDist = 0;
    knifeChips = [];
    knifeLeadBias = (Math.random() - 0.5) * 0.9;
    knifeCollar = Array.from({ length: 7 }, () => (Math.random() - 0.5) * 2.2);
    knifeTopProf = [0.80, 0.62, 0.44, 0.26, 0.10];
    knifeBotProf = [0.81, 0.63, 0.45, 0.27, 0.11];
    knifeFacets = [
      { yFrac0: -0.96, yFrac1: -0.36, xOff: -1.5, shade: 0.14, grain: 0.28 },
      { yFrac0: -0.38, yFrac1: 0.36,  xOff: 1.5,  shade: 0.02, grain: 0.64 },
      { yFrac0: 0.34,  yFrac1: 0.96,  xOff: -1.0, shade: -0.13, grain: 0.52 },
    ];
  }

  function initPencil(newStyle = false) {
    if (newStyle) pencilStyleIdx = (pencilStyleIdx + 1) % PENCIL_STYLES.length;
    pencilLen = 16.0;
    sharpness = 0.10;
    crankVel = 0;
    activeRibbon = 0;
    shavings = [];
    binPile = [];
    graphiteDust = [];
    stubCelebrated = false;
    resetKnifeGeometry();
  }

  let ripTimer = null;
  function clearRipTimer() { if (ripTimer) { clearTimeout(ripTimer); ripTimer = null; } }

  function initTape(nextBox = false) {
    clearRipTimer();
    tapePeelProg = 0.06;
    tapeSnapped = false;
    tapeFlyOff = 0;
    boxOpenProg = 0;
    boxHasSurprise = false;
    boxSurpriseFired = false;
    boxHoldTime = 0;
    tapePulling = false;
    tapeFuzz = [];
    const cPal = ['#FDE68A', '#FBCFE8', '#BAE6FD', '#BBF7D0', '#DDD6FE', '#FED7AA'];
    boxCrinkles = Array.from({ length: 24 }, (_, i) => ({
      rx: (Math.random() - 0.5) * 0.78,
      ry: (Math.random() - 0.5) * 0.78,
      len: 20 + Math.random() * 26,
      rot: Math.random() * Math.PI,
      col: cPal[i % cPal.length],
    }));
    boxEnter = nextBox ? 0.01 : 1;
  }

  function initMochi() {
    mochiHits = 0;
    mochiChewy = 0;
    mochiSquash = 0;
    mochiVel = 0;
    mochiDent = 0;
    malletPull = 0;
    mochiStretchX = 0; mochiStretchY = 0; mochiDragging = false;
    malletAng = 0.72;
    malletAnim = null;
    flourPuffs = [];
    toppingDots = [];
    for (let i = 0; i < 46; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 74;
      toppingDots.push({ ux: Math.cos(a) * r, uy: Math.sin(a) * r * 0.62, sz: 1.1 + Math.random() * 2.4, alt: i % 3 });
    }
    steamWisps = [];
    for (let i = 0; i < 7; i++) {
      steamWisps.push({ x: (i - 3) * 20 + (Math.random() - 0.5) * 10, y: -Math.random() * 110, r: 18 + Math.random() * 14, ph: i * 1.1 });
    }
  }

  function initCurrentMode() {
    const id = M().id;
    if (id === 'pencil') initPencil(false);
    else if (id === 'tape') initTape(false);
    else if (id === 'mochi_pound') initMochi();
  }

  // =========================================================================
  // 1. 削铅笔核心物理：摇动曲柄 -> 削短 + 吐出螺旋卷木屑 + 机械拟音
  // =========================================================================
  function getSharpenerGeo() {
    const sx = W * 0.56;
    const sy = H * 0.50;
    const crankCx = sx + 74;
    const crankCy = sy - 10;
    return { sx, sy, crankCx, crankCy };
  }

  function getKnifePencilGeo() {
    const cy = H * 0.45;
    const baseLen = Math.max(84, Math.min(176, (pencilLen / 16.0) * (W * 0.44)));
    const tipX = W * 0.79;
    const coneLen = 44 + sharpness * 28; // 真实手工削出的雪松木锥长度（44 -> 72px）
    const collarX = tipX - coneLen;
    const barrelStartX = Math.max(36, collarX - baseLen);
    const halfH = 14.5;
    return { cy, barrelStartX, collarX, tipX, coneLen, halfH };
  }

  function triggerKnifeWhittle(sideHint = 0, power = 1) {
    if (pencilLen <= 3.6) {
      if (!stubCelebrated) {
        stubCelebrated = true;
        ASMR.chime(0);
        host && host.toast('铅笔手削成迷你手工笔头啦！点「换新笔」继续削 ✏️');
      }
      return;
    }
    const side = sideHint !== 0 ? Math.sign(sideHint) : (knifeStrokes % 2 === 0 ? -1 : 1);
    knifeAnim = { t: 0, dur: 0.28, side, power, hitDone: false };
  }

  function applyKnifeSlice(side, power = 1) {
    const ps = PENCIL_STYLES[pencilStyleIdx];
    const geo = getKnifePencilGeo();
    knifeStrokes++;
    sharpness = Math.min(1, sharpness + 0.085 + Math.random() * 0.035);
    pencilLen = Math.max(3.6, pencilLen - (0.36 + Math.random() * 0.14));
    knifeLeadBias = Math.max(-3.6, Math.min(3.6, knifeLeadBias + (Math.random() - 0.5) * 1.4));

    // 让漆面交界线与上下削面轮廓产生真实手工“微平面削痕”（保持纤细圆锥比例不变形）
    const collarIdx = side < 0
      ? Math.floor(Math.random() * 3)
      : 4 + Math.floor(Math.random() * 3);
    knifeCollar[collarIdx] = Math.max(-5.5, Math.min(4.5, knifeCollar[collarIdx] - (1.0 + Math.random() * 2.2)));
    knifeCollar[3] = Math.max(-4.5, Math.min(4.5, knifeCollar[3] + (Math.random() - 0.5) * 1.8));

    const prof = side < 0 ? knifeTopProf : knifeBotProf;
    for (let i = 0; i < prof.length; i++) {
      const u = (i + 1) / (prof.length + 1);
      const ideal = Math.pow(1 - u, 0.96);
      const chiselStep = (Math.random() - 0.5) * (0.065 * (1 - u * 0.55));
      prof[i] = Math.max(0.04, Math.min(0.96, prof[i] * 0.45 + (ideal + chiselStep) * 0.55));
    }

    // 叠加一块新削出来的手工平削木纹面（保留略微不规则棱角与色差）
    const y0 = side < 0 ? (-0.96 + Math.random() * 0.35) : (0.05 + Math.random() * 0.35);
    const y1 = Math.min(0.96, y0 + 0.42 + Math.random() * 0.28);
    knifeFacets.push({
      yFrac0: y0,
      yFrac1: y1,
      xOff: (Math.random() - 0.5) * 14,
      shade: (side < 0 ? 0.08 : -0.10) + (Math.random() - 0.5) * 0.14,
      grain: Math.random(),
    });
    if (knifeFacets.length > 7) knifeFacets.shift();

    // 削出 1~2 片不规则卷曲长条木屑片 + 微量石墨粉尘！
    const chipCount = 1 + (Math.random() < 0.45 ? 1 : 0);
    for (let c = 0; c < chipCount; c++) {
      const cx0 = geo.collarX + geo.coneLen * (0.28 + Math.random() * 0.44);
      const cy0 = geo.cy + side * (geo.halfH * (0.45 + Math.random() * 0.35));
      knifeChips.push({
        x: cx0,
        y: cy0,
        vx: 48 + Math.random() * 72 + c * 18,
        vy: side * (22 + Math.random() * 35) - 24,
        rot: (Math.random() - 0.5) * 1.1,
        vrot: (Math.random() - 0.5) * 7.5,
        len: 18 + Math.random() * 14,
        wid: 6.5 + Math.random() * 4.5,
        curl: 0.45 + Math.random() * 0.55,
        trim: ps.coat,
        hasPaint: Math.random() < 0.72,
        restY: geo.cy + 88 + Math.random() * 58,
      });
    }
    if (knifeChips.length > 52) knifeChips.splice(0, knifeChips.length - 52);

    if (sharpness > 0.42) {
      for (let k = 0; k < 3; k++) {
        graphiteDust.push({
          x: geo.tipX - 8 + (Math.random() - 0.5) * 14,
          y: geo.cy + (Math.random() - 0.5) * 10,
          vx: 20 + Math.random() * 48,
          vy: 15 + Math.random() * 45,
          r: 1.1 + Math.random() * 1.4,
          col: ps.core,
          life: 1,
        });
      }
    }

    ASMR.pencilWhittle(power, sharpness > 0.55, 0.12);
    if (host) {
      host.shake(1.2);
      const label = sharpness > 0.85 ? '手工削尖! 🔪' : (knifeStrokes % 2 === 0 ? '嚓——卷木屑!' : '哧啦削一刀!');
      host.addScore(4, geo.collarX + geo.coneLen * 0.55, geo.cy - 44, label, ps.coatDark);
      host.refreshUI();
    }
  }

  function advancePencilCrank(deltaRad) {
    const absD = Math.abs(deltaRad);
    if (absD < 0.01) return;
    crankAng += deltaRad;
    if (pencilLen <= 2.4) {
      if (!stubCelebrated) {
        stubCelebrated = true;
        ASMR.chime(0);
        host && host.toast('铅笔削成超迷你短头啦！点「拔出换新笔」继续削 ✏️');
      }
      return;
    }

    const ps = PENCIL_STYLES[pencilStyleIdx];
    const { sx, sy } = getSharpenerGeo();
    // 铅笔随摇动肉眼可见地持续变短！
    pencilLen = Math.max(2.4, pencilLen - absD * 0.24);
    sharpness = Math.min(1, sharpness + absD * 0.085);
    sharpenerVib = Math.min(1, sharpenerVib + absD * 0.65);
    activeRibbon += absD;

    // 连续吐出一圈圈带外漆彩边的波浪雪松木屑！
    if (activeRibbon > 0.42) {
      activeRibbon = 0;
      const inBin = Math.random() < 0.62;
      shavings.push({
        x: sx - 24 + (Math.random() - 0.5) * 14,
        y: sy + 18,
        vx: (inBin ? (Math.random() - 0.35) * 34 : -45 - Math.random() * 65),
        vy: inBin ? (25 + Math.random() * 45) : (-35 - Math.random() * 55),
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        r: 9 + Math.random() * 7.5,
        coils: 1.2 + Math.random() * 0.9,
        trim: ps.coat,
        inBin,
        restY: inBin ? (sy + 68 - Math.min(34, binPile.length * 0.72) + (Math.random() - 0.5) * 8) : (sy + 96 + Math.random() * 34),
      });
      // 细微石墨铅芯粉
      for (let k = 0; k < 2; k++) {
        graphiteDust.push({
          x: sx - 20 + (Math.random() - 0.5) * 16,
          y: sy + 20,
          vx: (Math.random() - 0.5) * 45,
          vy: 20 + Math.random() * 55,
          r: 1.2 + Math.random() * 1.4,
          col: ps.core,
          life: 1,
        });
      }
      if (host) {
        const nowF = performance.now();
        if (nowF - lastPencilFloat > 420) {
          lastPencilFloat = nowF;
          host.addScore(2, sx - 16, sy - 66, sharpness > 0.85 ? '削得超尖! ✏️' : '咔嚓卷木屑~', ps.coatDark);
        } else {
          host.addScore(2, -999, -999, '', ps.coatDark);
        }
        host.refreshUI();
      }
    }

    const now = performance.now();
    if (now - lastPencilSfx > 64) {
      lastPencilSfx = now;
      ASMR.pencilCrank(Math.min(1.8, absD * 7.5), sharpness, 0.15);
    }
  }

  // =========================================================================
  // 2. 撕胶带核心交互
  // =========================================================================
  function getBoxRect() {
    const bw = Math.min(W * 0.62, 246);
    const bh = Math.min(H * 0.54, 310);
    const bx = (W - bw) * 0.5;
    const by = H * 0.49 - bh * 0.5 + 8;
    const tapeW = 58;
    return { bx, by, bw, bh, tapeW, seamX: W * 0.5 };
  }

  function advanceTapePeel(y, vel) {
    if (tapeSnapped) return;
    const { by, bh, seamX } = getBoxRect();
    const botY = by + bh - 12;
    const topY = by + 12;
    const targetProg = Math.max(tapePeelProg, Math.min(1, (botY - y) / Math.max(80, botY - topY)));
    const delta = targetProg - tapePeelProg;
    if (delta > 0.004) {
      const prevBucket = Math.floor(tapePeelProg * 12);
      tapePeelProg = targetProg;
      if (Math.floor(tapePeelProg * 12) !== prevBucket) host && host.refreshUI();
      const now = performance.now();
      if (now - lastTapeSfx > 42) {
        lastTapeSfx = now;
        const ts = TAPE_STYLES[tapeStyleIdx];
        ASMR.tapePeel(Math.max(0.55, vel / 11), ts.id, 0);
      }
      // 撕扯时飞出细微瓦楞纸纤维屑
      if (Math.random() < 0.55) {
        const peelY = botY - tapePeelProg * (botY - topY);
        tapeFuzz.push({
          x: seamX + (Math.random() - 0.5) * 56,
          y: peelY,
          vx: (Math.random() - 0.5) * 48,
          vy: -20 - Math.random() * 40,
          r: 1.4 + Math.random() * 2.0,
          life: 1,
        });
      }
      if (tapePeelProg >= 0.96) {
        tapePeelProg = 1;
        tapeSnapped = true;
        tapeFlyOff = 0.01;
        boxOpenProg = 0.01;
        boxHoldTime = 0;
        // 偶尔惊喜开箱（约 36% 概率，不是每拆一个箱子都爆，留住期待感！）
        boxHasSurprise = Math.random() < 0.36;
        boxSurpriseFired = false;
        tapeCount++;
        ASMR.tapeSnap(0);
        host && host.addScore(20, seamX, by + 34, boxHasSurprise ? '📦 箱盖弹开！里面有宝贝!' : '嘶啦——开箱真解压! 📦', '#B45309');
        host && host.shake(2.4);
        host && host.refreshUI();
      }
    }
  }

  // =========================================================================
  // 3. 打麻糍核心交互
  // =========================================================================
  function triggerMochiPound(power = 1) {
    malletAnim = { t: 0, dur: 0.34, hitDone: false, power };
  }

  function onMochiImpact(power = 1) {
    mochiHits++;
    mochiChewy = Math.min(100, mochiChewy + Math.round(8 * power));
    mochiSquash = Math.min(1.0, mochiSquash + 0.68 * power);
    mochiDent = Math.min(1.0, mochiDent + 0.85 * power);
    mochiVel = 4.6 * power;

    const tp = MOCHI_TOPPINGS[toppingIdx];
    const mx = W * 0.5, my = H * 0.55;
    // 炸出柔雾状喷香黄豆粉/抹茶粉云 + 细碎颗粒！
    for (let i = 0; i < 22; i++) {
      const ang = -Math.PI + Math.random() * Math.PI;
      const isCloud = i < 7;
      const spd = isCloud ? (36 + Math.random() * 78) : (60 + Math.random() * 155);
      flourPuffs.push({
        x: mx + (Math.random() - 0.5) * 58,
        y: my - 6 + (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (isCloud ? 28 : 50),
        r: isCloud ? (16 + Math.random() * 14) : (1.6 + Math.random() * 2.6),
        isCloud,
        col: isCloud ? tp.dust : (i % 3 === 0 ? tp.crumb : (i % 2 === 0 ? tp.col : tp.col2)),
        life: 1,
      });
    }
    // 每次砸击补充细腻撒粉颗粒
    if (toppingDots.length < 96) {
      for (let k = 0; k < 4; k++) {
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 80;
        toppingDots.push({ ux: Math.cos(a) * r, uy: Math.sin(a) * r * 0.62, sz: 1.1 + Math.random() * 2.2, alt: k % 3 });
      }
    }
    ASMR.mochiPound(power, mochiChewy / 100, 0);
    if (host) {
      host.shake(2.6 * power);
      const msg = mochiChewy >= 100 ? '100% 软糯拉丝麻糍! 🍡✨' : (mochiHits % 3 === 0 ? '咚—噗叽! Q弹~' : '咚!');
      host.addScore(5, mx + (Math.random() - 0.5) * 40, my - 64, msg, '#B45309');
      if (mochiChewy === 100 && mochiHits === 13) {
        ASMR.chime(0);
        host.toast('热乎麻糍打到 100% Q 弹拉丝啦！往上拖拽还能拉丝 🍡✨');
      }
      host.refreshUI();
    }
  }

  // =========================================================================
  // 生命周期 & 触控事件
  // =========================================================================
  function init(h) {
    host = h;
    initCurrentMode();
  }

  function setMode(id) {
    const idx = MODES.findIndex(m => m.id === id);
    if (idx >= 0) {
      modeIdx = idx;
      initCurrentMode();
    }
  }

  function resize(w, h) {
    W = w; H = h;
    initCurrentMode();
  }

  function onDown(x, y) {
    pointerDown = true;
    px = lastPx = x; py = lastPy = y;
    const id = M().id;
    if (id === 'pencil') {
      if (pencilTool === 'knife') {
        knifeHoverX = x; knifeHoverY = y;
        knifeDragDist = 0;
        const geo = getKnifePencilGeo();
        const sideHint = y < geo.cy ? -1 : 1;
        triggerKnifeWhittle(sideHint, 1.0);
      } else {
        const { crankCx, crankCy } = getSharpenerGeo();
        lastCrankAnglePtr = Math.atan2(y - crankCy, x - crankCx);
        advancePencilCrank(0.28);
      }
    } else if (id === 'tape') {
      tapePulling = true;
      advanceTapePeel(y, 12);
    } else if (id === 'mochi_pound') {
      const mx = W * 0.5, my = H * 0.55;
      // 向上按住拖动可拉扯麻糍，轻点/下划直接重砸木槌！
      if (Math.hypot(x - mx, y - my) < 76) {
        mochiDragging = true;
        triggerMochiPound(1.0);
      } else {
        triggerMochiPound(1.1);
      }
    }
  }

  function onMove(x, y) {
    if (!pointerDown) return;
    const vx = x - lastPx, vy = y - lastPy;
    const vel = Math.hypot(vx, vy);
    const id = M().id;
    if (id === 'pencil') {
      if (pencilTool === 'knife') {
        knifeHoverX = x; knifeHoverY = y;
        // 沿铅笔向右推滑小刀连续削片！
        if (vx > 1.2) {
          knifeDragDist += vx;
          if (knifeDragDist > 36 && (!knifeAnim || knifeAnim.t > knifeAnim.dur * 0.72)) {
            knifeDragDist = 0;
            const geo = getKnifePencilGeo();
            triggerKnifeWhittle(y < geo.cy ? -1 : 1, Math.min(1.3, 0.85 + vel * 0.025));
          }
        }
      } else {
        const { crankCx, crankCy } = getSharpenerGeo();
        const ang = Math.atan2(y - crankCy, x - crankCx);
        if (lastCrankAnglePtr !== null) {
          let d = ang - lastCrankAnglePtr;
          while (d > Math.PI) d -= Math.PI * 2;
          while (d < -Math.PI) d += Math.PI * 2;
          if (Math.abs(d) > 0.01) advancePencilCrank(Math.abs(d) * 1.35);
        }
        lastCrankAnglePtr = ang;
      }
    } else if (id === 'tape' && tapePulling) {
      advanceTapePeel(y, vel);
    } else if (id === 'mochi_pound' && mochiDragging) {
      const mx = W * 0.5, my = H * 0.55;
      if (y < my - 26) {
        mochiStretchX = Math.max(-45, Math.min(45, x - mx));
        mochiStretchY = Math.max(-95, Math.min(0, y - my));
        if (vel > 5 && Math.random() < 0.35) ASMR.mochiStretch(vel, 0);
      }
    }
    lastPx = px = x; lastPy = py = y;
  }

  function onUp() {
    pointerDown = false;
    lastCrankAnglePtr = null;
    tapePulling = false;
    mochiDragging = false;
  }

  function onHold(act, isDown) {
    if (act === 'crank') holdingCrankBtn = !!isDown;
  }

  // =========================================================================
  // 物理更新
  // =========================================================================
  function update(dt) {
    clock += dt;
    const id = M().id;
    if (id === 'pencil') {
      if (pencilTool === 'crank') {
        // 长按曲柄按钮或长按画布持续顺滑手摇削短！
        if ((holdingCrankBtn || (pointerDown && Math.hypot(px - lastPx, py - lastPy) < 2)) && pencilLen > 2.4) {
          advancePencilCrank(dt * 6.8);
        }
        sharpenerVib *= Math.pow(0.02, dt);
        for (let i = shavings.length - 1; i >= 0; i--) {
          const s = shavings[i];
          s.vy += 320 * dt;
          s.x += s.vx * dt; s.y += s.vy * dt;
          s.rot += s.vrot * dt;
          if (s.y >= s.restY) {
            s.y = s.restY;
            if (s.inBin) {
              binPile.push({ x: s.x, y: s.y, r: s.r, rot: s.rot, trim: s.trim });
              if (binPile.length > 52) binPile.shift();
              shavings.splice(i, 1);
            } else {
              s.vx *= 0.25; s.vy = 0; s.vrot = 0;
            }
          }
        }
        if (shavings.length > 36) shavings.splice(0, shavings.length - 36);
      } else {
        // 小刀手削推进动画 + 木屑片飘落堆积
        if (knifeAnim) {
          knifeAnim.t += dt;
          if (!knifeAnim.hitDone && knifeAnim.t >= knifeAnim.dur * 0.34) {
            knifeAnim.hitDone = true;
            applyKnifeSlice(knifeAnim.side, knifeAnim.power);
          }
          if (knifeAnim.t >= knifeAnim.dur) knifeAnim = null;
        }
        for (let i = knifeChips.length - 1; i >= 0; i--) {
          const ch = knifeChips[i];
          if (ch.y < ch.restY) {
            ch.vy += 360 * dt;
            ch.x += ch.vx * dt;
            ch.y += ch.vy * dt;
            ch.rot += ch.vrot * dt;
            if (ch.y >= ch.restY) {
              ch.y = ch.restY;
              ch.vx = 0; ch.vy = 0; ch.vrot = 0;
            }
          }
        }
      }
      for (let i = graphiteDust.length - 1; i >= 0; i--) {
        const d = graphiteDust[i];
        d.vy += 260 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt * 1.4;
        if (d.life <= 0) graphiteDust.splice(i, 1);
      }
    } else if (id === 'tape') {
      if (boxEnter < 1) boxEnter = Math.min(1, boxEnter + dt * 3.8);
      if (tapeSnapped) {
        tapeFlyOff += dt * 1.95;
        if (boxOpenProg < 1) {
          boxOpenProg = Math.min(1, boxOpenProg + dt * 2.4);
          if (boxHasSurprise && !boxSurpriseFired && boxOpenProg >= 0.52) {
            boxSurpriseFired = true;
            const { by, bh, seamX } = getBoxRect();
            host && host.triggerSurprise && host.triggerSurprise('tape', seamX, by + bh * 0.46, { guaranteed: true, fromBox: true });
          }
        } else {
          boxHoldTime += dt;
          const waitDur = boxHasSurprise ? 2.2 : 1.05;
          if (boxHoldTime >= waitDur) {
            initTape(true);
            host && host.refreshUI();
          }
        }
      }
      for (let i = tapeFuzz.length - 1; i >= 0; i--) {
        const f = tapeFuzz[i];
        f.vy += 200 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt * 1.8;
        if (f.life <= 0) tapeFuzz.splice(i, 1);
      }
    } else if (id === 'mochi_pound') {
      // 实木大槌从上方高举 -> 蓄力微抬 -> 迅猛从上往下砸中麻糍 -> 回弹抬起
      if (malletAnim) {
        malletAnim.t += dt;
        const u = Math.min(1, malletAnim.t / malletAnim.dur);
        if (u < 0.14) {
          // 瞬间蓄力微高举 (+0.72 -> +0.86)
          const p = u / 0.14;
          malletAng = 0.72 + Math.sin(p * Math.PI * 0.5) * 0.14;
        } else if (u < 0.38) {
          // 从上往下加速重砸 (+0.86 -> -0.06)
          const p = (u - 0.14) / 0.24;
          malletAng = 0.86 - p * p * 0.92;
        } else {
          if (!malletAnim.hitDone) {
            malletAnim.hitDone = true;
            onMochiImpact(malletAnim.power);
          }
          // 砸中后弹性抬回上方待机位 (-0.06 -> +0.72)，前半程带出热麻糍粘连拉丝起峰！
          const p = (u - 0.38) / 0.62;
          malletAng = -0.06 + (1 - Math.pow(1 - p, 2)) * 0.78;
          malletPull = p < 0.52 ? Math.sin((p / 0.52) * Math.PI) * (0.28 + (mochiChewy / 100) * 0.72) : 0;
        }
        if (u >= 1) { malletAng = 0.72; malletPull = 0; malletAnim = null; }
      } else {
        malletPull *= Math.pow(0.005, dt);
      }
      // 麻糍团 Q 弹阻尼弹簧回弹 + 深砸坑柔缓回鼓
      const acc = -mochiSquash * 46 - mochiVel * 5.4;
      mochiVel += acc * dt;
      mochiSquash += mochiVel * dt;
      mochiDent = Math.max(0, mochiDent - dt * 1.15);
      if (!mochiDragging) {
        mochiStretchX *= Math.pow(0.01, dt);
        mochiStretchY *= Math.pow(0.01, dt);
      }
      for (let i = flourPuffs.length - 1; i >= 0; i--) {
        const f = flourPuffs[i];
        f.vy += (f.isCloud ? -18 : 260) * dt;
        f.x += f.vx * dt; f.y += f.vy * dt;
        f.vx *= Math.pow(0.25, dt);
        f.life -= dt * (f.isCloud ? 1.05 : 1.55);
        if (f.life <= 0) flourPuffs.splice(i, 1);
      }
      for (const s of steamWisps) {
        s.y -= dt * 22;
        if (s.y < -125) s.y = 0;
      }
    }
  }

  // =========================================================================
  // 渲染 1：复古手摇卷笔刀削铅笔
  // =========================================================================
  function drawShavingCurl(ctx, x, y, r, rot, trim) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    // 雪松木色波浪扇形卷曲木屑 + 彩色外漆边缘！
    const wg = ctx.createRadialGradient(-r * 0.2, -r * 0.2, 1, 0, 0, r * 1.1);
    wg.addColorStop(0, '#F5DEC0');
    wg.addColorStop(0.65, '#E2BA8C');
    wg.addColorStop(1, '#C4915C');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0.2, Math.PI * 1.68);
    ctx.arc(0, 0, r * 0.36, Math.PI * 1.68, 0.2, true);
    ctx.closePath();
    ctx.fill();
    // 铅笔外漆鲜艳彩边（波浪卷边一眼识别是铅笔木屑！）
    ctx.strokeStyle = trim;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0.25, Math.PI * 1.62);
    ctx.stroke();
    // 内圈精细木纹线
    ctx.strokeStyle = 'rgba(138, 92, 48, 0.38)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, 0.35, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawKnifeChip(ctx, ch) {
    ctx.save();
    ctx.translate(ch.x, ch.y);
    ctx.rotate(ch.rot);
    // 手削长条微卷雪松木片（与卷笔刀扇形卷屑明显区分！）
    ctx.fillStyle = 'rgba(78, 52, 24, 0.14)';
    ctx.beginPath();
    ctx.ellipse(1.5, 3, ch.len * 0.48, ch.wid * 0.42, 0.08, 0, Math.PI * 2);
    ctx.fill();

    const wg = ctx.createLinearGradient(-ch.len * 0.5, -ch.wid * 0.5, ch.len * 0.5, ch.wid * 0.5);
    wg.addColorStop(0, '#F7E3C6');
    wg.addColorStop(0.55, '#E4BC8C');
    wg.addColorStop(1, '#C5925B');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(-ch.len * 0.5, -ch.wid * 0.35);
    ctx.quadraticCurveTo(0, -ch.wid * (0.65 + ch.curl * 0.45), ch.len * 0.52, -ch.wid * 0.15);
    ctx.quadraticCurveTo(ch.len * 0.58, ch.wid * 0.25, ch.len * 0.36, ch.wid * 0.48);
    ctx.quadraticCurveTo(-ch.len * 0.06, ch.wid * (0.25 - ch.curl * 0.25), -ch.len * 0.46, ch.wid * 0.38);
    ctx.closePath();
    ctx.fill();

    // 一侧残留彩色漆边（更有真实削铅笔木片感！）
    if (ch.hasPaint) {
      ctx.strokeStyle = ch.trim;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-ch.len * 0.46, -ch.wid * 0.32);
      ctx.quadraticCurveTo(0, -ch.wid * (0.60 + ch.curl * 0.40), ch.len * 0.44, -ch.wid * 0.14);
      ctx.stroke();
    }
    // 细木纹线
    ctx.strokeStyle = 'rgba(130, 86, 44, 0.35)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-ch.len * 0.36, 0);
    ctx.quadraticCurveTo(0, -ch.wid * 0.18, ch.len * 0.34, ch.wid * 0.12);
    ctx.stroke();
    ctx.restore();
  }

  function drawCraftKnife(ctx, x, y, angle, cutProg) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // 刀身落地柔影
    ctx.save();
    ctx.translate(6, 12);
    ctx.fillStyle = 'rgba(60, 42, 24, 0.18)';
    ctx.beginPath();
    ctx.roundRect(-24, -10, 134, 22, 8);
    ctx.fill();
    ctx.restore();

    // 1. 锋利不锈钢斜口削铅笔刀片（带清晰双刃反光与折断刻度线）
    const bladeG = ctx.createLinearGradient(-34, -8, 12, 10);
    bladeG.addColorStop(0, '#FFFFFF');
    bladeG.addColorStop(0.42, '#DCE4EE');
    bladeG.addColorStop(0.75, '#94A3B8');
    bladeG.addColorStop(1, '#CBD5E1');
    ctx.fillStyle = bladeG;
    ctx.beginPath();
    ctx.moveTo(-36, 7);       // 刀尖
    ctx.lineTo(-16, -7.5);    // 刀背斜切口
    ctx.lineTo(14, -7.5);
    ctx.lineTo(14, 7);
    ctx.closePath();
    ctx.fill();

    // 精磨镜面刃口亮带
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(-36, 7);
    ctx.lineTo(-28, 3.8);
    ctx.lineTo(14, 3.8);
    ctx.lineTo(14, 7);
    ctx.closePath();
    ctx.fill();

    // 美工刀片斜向折断线
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.34)';
    ctx.lineWidth = 0.9;
    for (let k = -10; k <= 8; k += 8) {
      ctx.beginPath();
      ctx.moveTo(k - 4, 6.5);
      ctx.lineTo(k + 4, -7);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-36, 7); ctx.lineTo(-16, -7.5); ctx.lineTo(14, -7.5); ctx.lineTo(14, 7); ctx.closePath();
    ctx.stroke();

    // 2. 金属锁刀套头
    const collarG = ctx.createLinearGradient(12, -10, 12, 10);
    collarG.addColorStop(0, '#94A3B8');
    collarG.addColorStop(0.4, '#F1F5F9');
    collarG.addColorStop(1, '#475569');
    ctx.fillStyle = collarG;
    ctx.beginPath();
    ctx.roundRect(12, -9.5, 14, 19, [3, 2, 2, 3]);
    ctx.fill();

    // 3. 胡桃木+拉丝铝复古手削刀柄（立体圆柱感）
    const handleG = ctx.createLinearGradient(26, -11, 26, 11);
    handleG.addColorStop(0, '#C78E5A');
    handleG.addColorStop(0.35, '#9A5F32');
    handleG.addColorStop(0.75, '#6B3E1D');
    handleG.addColorStop(1, '#42240E');
    ctx.fillStyle = handleG;
    ctx.beginPath();
    ctx.roundRect(24, -10.5, 86, 21, [4, 11, 11, 4]);
    ctx.fill();
    // 刀柄高光棱线
    ctx.fillStyle = 'rgba(255, 238, 214, 0.30)';
    ctx.beginPath();
    ctx.roundRect(28, -8.2, 76, 4.2, 2);
    ctx.fill();

    // 黄铜推刀滑扣 + 滚花纹理
    const slideG = ctx.createLinearGradient(42, -5, 42, 5);
    slideG.addColorStop(0, '#FDE68A');
    slideG.addColorStop(0.5, '#D97706');
    slideG.addColorStop(1, '#92400E');
    ctx.fillStyle = slideG;
    ctx.beginPath();
    ctx.roundRect(40 + cutProg * 4, -5.2, 20, 10.4, 3.5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.55)';
    ctx.lineWidth = 1;
    for (let g = 44; g <= 56; g += 3) {
      ctx.beginPath(); ctx.moveTo(g + cutProg * 4, -4); ctx.lineTo(g + cutProg * 4, 4); ctx.stroke();
    }
    ctx.restore();
  }

  function drawKnifePencilScene(ctx) {
    const ps = PENCIL_STYLES[pencilStyleIdx];
    const geo = getKnifePencilGeo();
    const { cy, barrelStartX, collarX, tipX, coneLen, halfH } = geo;

    // 1. 暖白手工切割垫桌面（淡淡毫米标尺网格 + 自然暖日光）
    const matG = ctx.createLinearGradient(0, 0, W, H);
    matG.addColorStop(0, '#F6F1E7');
    matG.addColorStop(0.55, '#ECE4D5');
    matG.addColorStop(1, '#DFD3BE');
    ctx.fillStyle = matG;
    ctx.fillRect(0, -24, W, H + 104);

    // 切割垫淡雅精细网格
    ctx.save();
    ctx.strokeStyle = 'rgba(124, 108, 86, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 24; x < W; x += 26) {
      ctx.moveTo(x, 80); ctx.lineTo(x, H - 120);
    }
    for (let y = 96; y < H - 120; y += 26) {
      ctx.moveTo(16, y); ctx.lineTo(W - 16, y);
    }
    ctx.stroke();
    // 顶部柔和暖日光晕
    const sunG = ctx.createRadialGradient(W * 0.2, H * 0.16, 12, W * 0.25, H * 0.2, W * 0.85);
    sunG.addColorStop(0, 'rgba(255, 253, 246, 0.65)');
    sunG.addColorStop(1, 'rgba(255, 253, 246, 0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(0, -24, W, H + 104);
    ctx.restore();

    drawMiniPill(ctx, W * 0.5, 108, `手削 ${knifeStrokes} 刀 · 剩余 ${pencilLen.toFixed(1)} cm · 锐度 ${Math.round(sharpness * 100)}%`, '#9A5F32');

    // 2. 落在切割垫上的手削木片屑堆
    for (const ch of knifeChips) {
      drawKnifeChip(ctx, ch);
    }

    // 3. 略带自然手持倾斜角(-4.5°)的近景六角雪松铅笔（含不规则手工削面！）
    ctx.save();
    const pivotX = W * 0.50;
    ctx.translate(pivotX, cy);
    ctx.rotate(-0.075);
    ctx.translate(-pivotX, -cy);

    // 铅笔落地柔影
    ctx.fillStyle = 'rgba(72, 48, 22, 0.16)';
    ctx.beginPath();
    ctx.ellipse((barrelStartX + tipX) * 0.5 + 4, cy + halfH + 14, (tipX - barrelStartX) * 0.50, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3a. 左侧橡皮擦 + 压纹黄铜箍
    ctx.fillStyle = '#F7A8C8';
    ctx.beginPath(); ctx.roundRect(barrelStartX - 24, cy - halfH + 1, 18, halfH * 2 - 2, [7, 1, 1, 7]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath(); ctx.roundRect(barrelStartX - 21, cy - halfH + 3, 12, 4.5, 2); ctx.fill();

    const ferG = ctx.createLinearGradient(0, cy - halfH, 0, cy + halfH);
    ferG.addColorStop(0, '#C2781A'); ferG.addColorStop(0.35, '#FEF08A'); ferG.addColorStop(0.75, '#D97706'); ferG.addColorStop(1, '#78350F');
    ctx.fillStyle = ferG;
    ctx.fillRect(barrelStartX - 8, cy - halfH - 0.5, 15, halfH * 2 + 1);
    ctx.strokeStyle = 'rgba(110, 48, 12, 0.45)'; ctx.lineWidth = 1.1;
    for (let rx = barrelStartX - 4; rx <= barrelStartX + 3; rx += 3.5) {
      ctx.beginPath(); ctx.moveTo(rx, cy - halfH); ctx.lineTo(rx, cy + halfH); ctx.stroke();
    }

    // 3b. 先计算真实六角「3 拱扇贝漆木交界」坐标，让笔杆涂漆严格裁剪在扇贝交界线左侧（零溢出尖角！）
    const bLen = Math.max(24, collarX - (barrelStartX + 7));
    const ridgeTopY = cy - halfH * 0.42;
    const ridgeBotY = cy + halfH * 0.42;
    const cTop = collarX + (knifeCollar[0] || 0) * 0.55;
    const cR1  = collarX + 4.8 + (knifeCollar[2] || 0) * 0.55;
    const cR2  = collarX + 4.8 + (knifeCollar[4] || 0) * 0.55;
    const cBot = collarX + (knifeCollar[6] || 0) * 0.55;
    const archTopCtrlX = collarX - 3.6 + (knifeCollar[1] || 0) * 0.45;
    const archMidCtrlX = collarX - 5.2 + (knifeCollar[3] || 0) * 0.55;
    const archBotCtrlX = collarX - 3.6 + (knifeCollar[5] || 0) * 0.45;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(barrelStartX + 7, cy - halfH);
    ctx.lineTo(cTop + 0.6, cy - halfH);
    ctx.quadraticCurveTo(archTopCtrlX + 0.6, (cy - halfH + ridgeTopY) * 0.5, cR1 + 0.6, ridgeTopY);
    ctx.quadraticCurveTo(archMidCtrlX + 0.6, cy, cR2 + 0.6, ridgeBotY);
    ctx.quadraticCurveTo(archBotCtrlX + 0.6, (cy + halfH + ridgeBotY) * 0.5, cBot + 0.6, cy + halfH);
    ctx.lineTo(barrelStartX + 7, cy + halfH);
    ctx.closePath();
    ctx.clip();

    const topFaceG = ctx.createLinearGradient(0, cy - halfH, 0, ridgeTopY);
    topFaceG.addColorStop(0, ps.coatHi);
    topFaceG.addColorStop(1, ps.coat);
    ctx.fillStyle = topFaceG;
    ctx.fillRect(barrelStartX + 7, cy - halfH, bLen + 14, halfH * 0.58);

    const midFaceG = ctx.createLinearGradient(0, ridgeTopY, 0, ridgeBotY);
    midFaceG.addColorStop(0, ps.coat);
    midFaceG.addColorStop(0.55, ps.coat);
    midFaceG.addColorStop(1, ps.coatDark);
    ctx.fillStyle = midFaceG;
    ctx.fillRect(barrelStartX + 7, ridgeTopY, bLen + 14, halfH * 0.84);

    const botFaceG = ctx.createLinearGradient(0, ridgeBotY, 0, cy + halfH);
    botFaceG.addColorStop(0, ps.coatDark);
    botFaceG.addColorStop(0.85, ps.coatDark);
    botFaceG.addColorStop(1, ps.coat);
    ctx.fillStyle = botFaceG;
    ctx.fillRect(barrelStartX + 7, ridgeBotY, bLen + 14, halfH * 0.58);

    // 六角笔杆顶部反光棱线 + 底部暗棱线
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(barrelStartX + 7, ridgeTopY); ctx.lineTo(cR1 + 1, ridgeTopY); ctx.stroke();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath(); ctx.moveTo(barrelStartX + 7, ridgeBotY); ctx.lineTo(cR2 + 1, ridgeBotY); ctx.stroke();

    if (bLen > 56) {
      ctx.fillStyle = 'rgba(255, 250, 235, 0.78)';
      ctx.font = '700 8.5px ui-monospace, monospace';
      ctx.fillText('STUDIO · 2B', barrelStartX + 18, cy + 3);
    }
    ctx.restore();

    // 3c. 真实六角铅笔「3 拱扇贝漆木交界」+ 手工雪松木圆锥 + 细木纹与削面
    const coreR = 3.9; // 真实铅芯半径（约占笔杆直径 27%，告别粗短假块！）
    const tipY = cy + knifeLeadBias * 0.35;
    const leadLen = 8 + sharpness * 15; // 钝笔 9.5px 短锥芯 -> 削尖 23px 针尖长芯
    const woodEndX = tipX - leadLen;
    const woodSpan = Math.max(24, woodEndX - collarX);
    const tipR = Math.max(0.45, (1 - sharpness) * 1.9 + 0.45); // 笔尖微圆角半径

    function traceWoodConePath() {
      ctx.beginPath();
      ctx.moveTo(cTop, cy - halfH);
      // 上缘手工微平面削棱（自然收束到笔芯木套边缘 woodEndX, tipY - coreR）
      for (let i = 0; i < knifeTopProf.length; i++) {
        const u = (i + 1) / (knifeTopProf.length + 1);
        const px0 = collarX + woodSpan * u;
        const rHere = coreR + (halfH - coreR) * knifeTopProf[i];
        ctx.lineTo(px0, cy + (tipY - cy) * u - rHere);
      }
      ctx.lineTo(woodEndX, tipY - coreR);
      // 木套与铅芯的微弧椭圆交界线（立体圆柱斜切效果！）
      ctx.quadraticCurveTo(woodEndX + 2.4, tipY, woodEndX, tipY + coreR);
      // 下缘手工微平面削棱
      for (let i = knifeBotProf.length - 1; i >= 0; i--) {
        const u = (i + 1) / (knifeBotProf.length + 1);
        const px0 = collarX + woodSpan * u;
        const rHere = coreR + (halfH - coreR) * knifeBotProf[i];
        ctx.lineTo(px0, cy + (tipY - cy) * u + rHere);
      }
      ctx.lineTo(cBot, cy + halfH);
      // 左侧 3 段经典六角扇贝拱形交界线（从下往上闭合！）
      ctx.quadraticCurveTo(archBotCtrlX, (cy + halfH + ridgeBotY) * 0.5, cR2, ridgeBotY);
      ctx.quadraticCurveTo(archMidCtrlX, cy, cR1, ridgeTopY);
      ctx.quadraticCurveTo(archTopCtrlX, (cy - halfH + ridgeTopY) * 0.5, cTop, cy - halfH);
      ctx.closePath();
    }

    ctx.save();
    traceWoodConePath();
    // 真实雪松木 3D 圆柱明暗渐变（顶面受光 -> 暖杏雪松 -> 核心暗影 -> 底缘桌面柔和反光）
    const woodBaseG = ctx.createLinearGradient(0, cy - halfH, 0, cy + halfH);
    woodBaseG.addColorStop(0.00, '#F5DEC0');
    woodBaseG.addColorStop(0.22, '#FBF0DD');
    woodBaseG.addColorStop(0.50, '#E4BA89');
    woodBaseG.addColorStop(0.80, '#B9824D');
    woodBaseG.addColorStop(0.93, '#976233');
    woodBaseG.addColorStop(1.00, '#B5814E');
    ctx.fillStyle = woodBaseG;
    ctx.fill();
    ctx.clip();

    // 叠绘手工小刀削出的浅立体平削面（柔和高光/暗面，不脏不突兀）
    for (const fc of knifeFacets) {
      const fy0 = cy + fc.yFrac0 * halfH;
      const fy1 = cy + fc.yFrac1 * halfH;
      ctx.fillStyle = fc.shade >= 0
        ? `rgba(255, 250, 238, ${Math.min(0.28, fc.shade * 1.4)})`
        : `rgba(110, 62, 22, ${Math.min(0.26, -fc.shade * 1.3)})`;
      ctx.beginPath();
      ctx.moveTo(collarX - 6, fy0);
      ctx.lineTo(woodEndX + 2, tipY + fc.yFrac0 * coreR);
      ctx.lineTo(woodEndX + 2, tipY + fc.yFrac1 * coreR);
      ctx.lineTo(collarX - 6, fy1);
      ctx.closePath();
      ctx.fill();
    }

    // 细腻逼真的雪松木年轮纤维丝 + 微型棕色导管木孔（沿圆锥向笔尖收敛！）
    ctx.lineCap = 'round';
    for (let g = 0; g < 15; g++) {
      const f = -0.88 + (g / 14) * 1.76;
      const gy0 = cy + f * halfH;
      const gy1 = tipY + f * coreR;
      const isDarkFiber = g % 3 === 0;
      ctx.strokeStyle = isDarkFiber ? 'rgba(128, 76, 34, 0.22)' : 'rgba(164, 108, 56, 0.14)';
      ctx.lineWidth = isDarkFiber ? 0.9 : 0.65;
      ctx.beginPath();
      ctx.moveTo(collarX - 4, gy0);
      ctx.quadraticCurveTo(
        collarX + woodSpan * 0.48,
        (gy0 + gy1) * 0.5 + Math.sin(g * 2.1) * 1.1,
        woodEndX + 1,
        gy1
      );
      ctx.stroke();
    }
    // 细微雪松木棕红色树脂小短纹（实拍铅笔最具辨识度的微观细节！）
    ctx.fillStyle = 'rgba(120, 68, 28, 0.24)';
    for (let p = 0; p < 16; p++) {
      const u = 0.14 + ((p * 29) % 74) / 100;
      const vf = (((p * 47) % 160) / 80 - 1) * 0.82;
      const rx = collarX + woodSpan * u;
      const rSpan = coreR + (halfH - coreR) * (1 - u);
      const ry = cy + (tipY - cy) * u + vf * rSpan;
      ctx.fillRect(rx, ry, 3.2 + (p % 3) * 1.4, 0.85);
    }

    // 漆木交界处的微妙厚度投影（立显烤漆层包覆在雪松木外的立体阶差！）
    ctx.strokeStyle = 'rgba(92, 48, 16, 0.36)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cTop + 0.8, cy - halfH);
    ctx.quadraticCurveTo(archTopCtrlX + 1.2, (cy - halfH + ridgeTopY) * 0.5, cR1 + 0.8, ridgeTopY);
    ctx.quadraticCurveTo(archMidCtrlX + 1.4, cy, cR2 + 0.8, ridgeBotY);
    ctx.quadraticCurveTo(archBotCtrlX + 1.2, (cy + halfH + ridgeBotY) * 0.5, cBot + 0.8, cy + halfH);
    ctx.stroke();

    // 六角木锥两条顺向棱脊柔光线
    ctx.strokeStyle = 'rgba(255, 250, 238, 0.42)';
    ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.moveTo(cR1, ridgeTopY); ctx.lineTo(woodEndX, tipY - coreR * 0.42); ctx.stroke();
    ctx.strokeStyle = 'rgba(110, 62, 22, 0.22)';
    ctx.beginPath(); ctx.moveTo(cR2, ridgeBotY); ctx.lineTo(woodEndX, tipY + coreR * 0.42); ctx.stroke();

    // 靠近笔芯交界处的轻微压暗环境光遮蔽
    const tipAo = ctx.createLinearGradient(woodEndX - 8, 0, woodEndX + 2, 0);
    tipAo.addColorStop(0, 'rgba(90, 50, 20, 0)');
    tipAo.addColorStop(1, 'rgba(72, 38, 14, 0.22)');
    ctx.fillStyle = tipAo;
    ctx.fillRect(woodEndX - 8, cy - halfH, 12, halfH * 2);
    ctx.restore();

    // 木锥极细微柔边收口（消除锯齿感）
    ctx.save();
    traceWoodConePath();
    ctx.strokeStyle = 'rgba(118, 72, 34, 0.26)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();

    // 3d. 单一顺滑 3D 锥形石墨 / 蜡质彩铅笔芯（与木套无缝衔接，带真实光泽与微妙圆尖！）
    ctx.save();
    const leadG = ctx.createLinearGradient(0, tipY - coreR, 0, tipY + coreR);
    leadG.addColorStop(0.00, ps.core);
    leadG.addColorStop(0.28, ps.coreHi || '#6B7280');
    leadG.addColorStop(0.58, ps.core);
    leadG.addColorStop(0.90, ps.coreDark || '#111827');
    leadG.addColorStop(1.00, ps.core);
    ctx.fillStyle = leadG;
    ctx.beginPath();
    ctx.moveTo(woodEndX - 0.5, tipY - coreR);
    ctx.lineTo(tipX - tipR, tipY - tipR);
    ctx.arc(tipX - tipR, tipY, tipR, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.lineTo(woodEndX - 0.5, tipY + coreR);
    ctx.quadraticCurveTo(woodEndX + 2.0, tipY, woodEndX - 0.5, tipY - coreR);
    ctx.closePath();
    ctx.fill();

    // 木套与笔芯交界的微暗环线（真实嵌入木心质感）
    ctx.strokeStyle = 'rgba(42, 22, 8, 0.34)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(woodEndX - 0.3, tipY - coreR);
    ctx.quadraticCurveTo(woodEndX + 2.1, tipY, woodEndX - 0.3, tipY + coreR);
    ctx.stroke();

    // 笔芯上沿一道细腻高光（石墨金属光泽 / 彩铅蜡质高光）
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.lineWidth = 0.95;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(woodEndX + 1.5, tipY - coreR * 0.46);
    ctx.lineTo(tipX - tipR - 1.2, tipY - tipR * 0.52);
    ctx.stroke();
    ctx.restore();

    // 削动中的实时卷起木屑丝（在刀锋前瞬间卷起！）
    if (knifeAnim && knifeAnim.t > knifeAnim.dur * 0.15 && knifeAnim.t < knifeAnim.dur * 0.78) {
      const p = (knifeAnim.t - knifeAnim.dur * 0.15) / (knifeAnim.dur * 0.63);
      const kx = collarX + coneLen * (0.14 + p * 0.76);
      const ky = cy + knifeAnim.side * (halfH * (0.85 - p * 0.45));
      ctx.save();
      ctx.translate(kx, ky);
      ctx.strokeStyle = '#E8C391';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(10 * p, knifeAnim.side * 14 * p, 16 * p, knifeAnim.side * 6 * p);
      ctx.stroke();
      ctx.strokeStyle = ps.coat;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, knifeAnim.side * 1.5);
      ctx.quadraticCurveTo(10 * p, knifeAnim.side * 15 * p, 15 * p, knifeAnim.side * 7 * p);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // end rotated pencil

    // 4. 石墨粉尘粒子
    for (const d of graphiteDust) {
      ctx.globalAlpha = Math.max(0, d.life);
      ctx.fillStyle = d.col;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 5. 立体手削美工小刀（待机悬于铅笔上方，滑动/点击时贴木纹顺滑削进！）
    let kx = collarX + coneLen * 0.36;
    let ky = cy - 42;
    let kAng = -0.34;
    let kCut = 0;
    if (knifeAnim) {
      const u = knifeAnim.t / knifeAnim.dur;
      const ease = u < 0.75 ? (u / 0.75) : (1 - (u - 0.75) / 0.25 * 0.3);
      kCut = Math.sin(Math.min(1, u / 0.75) * Math.PI);
      const side = knifeAnim.side;
      kx = collarX + coneLen * (0.08 + ease * 0.84);
      ky = cy + side * (halfH * (0.95 - ease * 0.32) + 8) - (1 - kCut) * 14;
      kAng = side < 0 ? (-0.28 + ease * 0.14) : (0.28 - ease * 0.14);
    } else {
      // 柔和呼吸微悬浮提示“顺向右滑或点击削木”
      ky += Math.sin(clock * 2.4) * 3.5;
    }
    drawCraftKnife(ctx, kx, ky, kAng, kCut);

    // 柔和方向引导提示（前 2 刀时显示，之后淡出保持画面极简纯净）
    if (knifeStrokes < 2) {
      ctx.save();
      ctx.fillStyle = 'rgba(130, 88, 44, 0.58)';
      ctx.font = '700 11.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('→ 向右顺木纹滑动或点击铅笔，一刀一刀手工削尖', W * 0.5, cy + 72);
      ctx.restore();
    }
  }

  function drawPencilScene(ctx) {
    if (pencilTool === 'knife') {
      drawKnifePencilScene(ctx);
      return;
    }

    const ps = PENCIL_STYLES[pencilStyleIdx];
    const { sx, sy } = getSharpenerGeo();
    const vibX = (Math.random() - 0.5) * sharpenerVib * 2.0;
    const vibY = (Math.random() - 0.5) * sharpenerVib * 2.0;

    // 1. 温暖橡木书桌背景（细木纹 + 柔和日光斜照）
    const deskG = ctx.createLinearGradient(0, 0, 0, H);
    deskG.addColorStop(0, '#F6EDE0');
    deskG.addColorStop(0.56, '#EBD8BF');
    deskG.addColorStop(1, '#D7B992');
    ctx.fillStyle = deskG;
    ctx.fillRect(0, -24, W, H + 104);

    ctx.strokeStyle = 'rgba(130, 88, 48, 0.07)'; ctx.lineWidth = 1.4;
    for (let y = 140; y < H; y += 22) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(W * 0.35, y + 4, W * 0.7, y - 4, W, y + 2); ctx.stroke();
    }

    drawMiniPill(ctx, W * 0.5, 108, `剩余长度 ${pencilLen.toFixed(1)} cm · 锐度 ${Math.round(sharpness * 100)}%`, '#0F766E');

    // 左上角「🔍 实时笔尖特写镜」
    drawTipMagnifier(ctx, 74, 178, ps);

    // 桌面上散落的卷曲木屑
    for (const s of shavings) {
      if (!s.inBin) drawShavingCurl(ctx, s.x, s.y, s.r, s.rot, s.trim);
    }

    ctx.save();
    ctx.translate(vibX, vibY);

    // 3/4 透视立体尺寸定义：前面宽 102，高 136；右侧深度退缩 (+34, -18)
    const fx0 = sx - 54, fx1 = sx + 48;
    const fy0 = sy - 58, fy1 = sy + 78;
    const dx = 34, dy = -18; // 右后方立体纵深向量

    // 2. 机身多层次 3D 落地接触投影（匹配梯形底座透视）
    ctx.save();
    ctx.fillStyle = 'rgba(46, 32, 18, 0.22)';
    ctx.beginPath();
    ctx.moveTo(fx0 - 4, fy1 + 10);
    ctx.lineTo(fx1 + 8, fy1 + 14);
    ctx.lineTo(fx1 + dx + 14, fy1 + dy + 10);
    ctx.lineTo(fx0 + dx + 2, fy1 + dy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(46, 32, 18, 0.10)';
    ctx.beginPath();
    ctx.ellipse(sx + 16, fy1 + 4, 86, 20, -0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. 正在被慢慢吃进 3D 镀铬卡盘孔的六角雪松铅笔！
    const chuckEntryX = fx0 - 12;
    const pencilPxLen = Math.max(26, (pencilLen / 16.0) * 164);
    const pStartX = chuckEntryX - pencilPxLen;
    const py = sy - 18;

    // 铅笔落地柔影
    ctx.fillStyle = 'rgba(72, 46, 20, 0.15)';
    ctx.beginPath(); ctx.roundRect(pStartX - 18, py + 24, pencilPxLen + 26, 9, 5); ctx.fill();

    // 粉色橡皮擦 + 压纹金属箍
    ctx.fillStyle = '#F9A8D4';
    ctx.beginPath(); ctx.roundRect(pStartX - 22, py - 7, 16, 14, [6, 1, 1, 6]); ctx.fill();
    const ferG = ctx.createLinearGradient(0, py - 8, 0, py + 8);
    ferG.addColorStop(0, '#D97706'); ferG.addColorStop(0.45, '#FEF08A'); ferG.addColorStop(1, '#92400E');
    ctx.fillStyle = ferG;
    ctx.fillRect(pStartX - 10, py - 7.5, 13, 15);
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.45)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pStartX - 6, py - 7); ctx.lineTo(pStartX - 6, py + 7); ctx.moveTo(pStartX - 2, py - 7); ctx.lineTo(pStartX - 2, py + 7); ctx.stroke();

    // 六角铅笔三个立体切面
    ctx.fillStyle = ps.coatHi;   ctx.fillRect(pStartX + 3, py - 7.5, pencilPxLen + 10, 4.5);
    ctx.fillStyle = ps.coat;     ctx.fillRect(pStartX + 3, py - 3.0, pencilPxLen + 10, 6.0);
    ctx.fillStyle = ps.coatDark; ctx.fillRect(pStartX + 3, py + 3.0, pencilPxLen + 10, 4.5);
    if (pencilPxLen > 62) {
      ctx.fillStyle = 'rgba(255,255,255,0.70)';
      ctx.font = '700 8px ui-monospace, monospace';
      ctx.fillText('HB · 2B', pStartX + 18, py + 2.5);
    }

    // 4. 立体 3/4 透视复古手摇卷笔刀机身（底座 + 右侧面 + 顶斜面 + 正面烤漆壳 + 3D 透明抽屉仓！）
    // 4a. 底部防滑深灰橡胶底座台（前缘 + 右侧斜边）
    ctx.fillStyle = '#2B343B';
    ctx.beginPath();
    ctx.moveTo(fx0 - 2, fy1 + 2);
    ctx.lineTo(fx1 + 2, fy1 + 2);
    ctx.lineTo(fx1 + dx + 3, fy1 + dy + 2);
    ctx.lineTo(fx1 + dx + 3, fy1 + dy + 9);
    ctx.lineTo(fx1 + 2, fy1 + 10);
    ctx.lineTo(fx0 - 2, fy1 + 10);
    ctx.closePath();
    ctx.fill();

    // 4b. 右侧面纵深暗面（true 3D side extrusion wall）
    const sideG = ctx.createLinearGradient(fx1, fy0, fx1 + dx, fy1 + dy);
    sideG.addColorStop(0, '#5FA895');
    sideG.addColorStop(0.5, '#428372');
    sideG.addColorStop(1, '#295B4E');
    ctx.fillStyle = sideG;
    ctx.beginPath();
    ctx.moveTo(fx1, fy0 + 8);
    ctx.lineTo(fx1 + dx, fy0 + dy + 8);
    ctx.lineTo(fx1 + dx, fy1 + dy + 2);
    ctx.lineTo(fx1, fy1 + 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(22, 58, 49, 0.35)'; ctx.lineWidth = 1.2; ctx.stroke();

    // 4c. 顶部 3/4 倾斜拱面机盖（承接暖日光的最亮顶面！）
    const topG = ctx.createLinearGradient(fx0, fy0 + dy, fx1 + dx, fy0 + 12);
    topG.addColorStop(0, '#D6F5EB');
    topG.addColorStop(0.55, '#9FDCCA');
    topG.addColorStop(1, '#71BAA6');
    ctx.fillStyle = topG;
    ctx.beginPath();
    ctx.moveTo(fx0 + 10, fy0);
    ctx.lineTo(fx0 + dx + 10, fy0 + dy);
    ctx.lineTo(fx1 + dx - 4, fy0 + dy);
    ctx.quadraticCurveTo(fx1 + dx, fy0 + dy, fx1 + dx, fy0 + dy + 8);
    ctx.lineTo(fx1, fy0 + 8);
    ctx.quadraticCurveTo(fx1, fy0, fx1 - 6, fy0);
    ctx.closePath();
    ctx.fill();
    // 顶部机盖边缘亮脊高光
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; ctx.lineWidth = 1.6; ctx.stroke();

    // 4d. 正面烤漆金属主壳体（带倒角弧顶 + 立体明暗过渡）
    const frontG = ctx.createLinearGradient(fx0, fy0, fx1, fy1);
    frontG.addColorStop(0, '#A5E0CF');
    frontG.addColorStop(0.32, '#7CC7B3');
    frontG.addColorStop(0.78, '#53A18D');
    frontG.addColorStop(1, '#3B7D6D');
    ctx.fillStyle = frontG;
    ctx.beginPath();
    ctx.roundRect(fx0, fy0, fx1 - fx0, fy1 - fy0 + 2, [14, 10, 6, 8]);
    ctx.fill();
    // 顶前倒角镜面光带
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.beginPath(); ctx.roundRect(fx0 + 8, fy0 + 5, fx1 - fx0 - 16, 10, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(fx0, fy0, fx1 - fx0, fy1 - fy0 + 2, [14, 10, 6, 8]); ctx.stroke();

    // 复古黄铜铭牌（细节拉满工业质感！）
    const badgeX = fx0 + 22, badgeY = fy0 + 20;
    const badgeG = ctx.createLinearGradient(badgeX, badgeY, badgeX + 54, badgeY + 15);
    badgeG.addColorStop(0, '#FDE68A'); badgeG.addColorStop(0.5, '#D99B38'); badgeG.addColorStop(1, '#9E681B');
    ctx.fillStyle = badgeG;
    ctx.beginPath(); ctx.roundRect(badgeX, badgeY, 54, 15, 4); ctx.fill();
    ctx.fillStyle = '#4A2B0A';
    ctx.font = '800 8px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('POP · NO.5', badgeX + 27, badgeY + 10.5);
    ctx.textAlign = 'left';

    // 4e. 3D 透明亚克力抽屉木屑仓（正面玻璃面 + 右侧延伸透明侧壁 + 立体金属拉手！）
    const binX = fx0 + 8, binY = sy + 6, binW = (fx1 - fx0) - 16, binH = 66;
    // 右侧亚克力透明侧窗（体现抽屉的 3D 深度！）
    ctx.save();
    ctx.fillStyle = 'rgba(232, 245, 240, 0.42)';
    ctx.beginPath();
    ctx.moveTo(fx1, binY + 2);
    ctx.lineTo(fx1 + dx - 4, binY + dy + 4);
    ctx.lineTo(fx1 + dx - 4, binY + binH + dy - 2);
    ctx.lineTo(fx1, binY + binH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.52)'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.restore();

    // 正面亚克力抽屉仓（内含实景 3D 堆积的螺旋木屑 + 底部内壁深度阴影）
    ctx.save();
    ctx.beginPath(); ctx.roundRect(binX, binY, binW, binH, 8); ctx.clip();
    const binBg = ctx.createLinearGradient(binX, binY, binX, binY + binH);
    binBg.addColorStop(0, 'rgba(220, 238, 232, 0.72)');
    binBg.addColorStop(0.25, 'rgba(246, 252, 250, 0.60)');
    binBg.addColorStop(1, 'rgba(200, 222, 215, 0.76)');
    ctx.fillStyle = binBg;
    ctx.fillRect(binX, binY, binW, binH);
    // 抽屉内部顶沿投影（立刻显出空腔纵深！）
    ctx.fillStyle = 'rgba(30, 62, 54, 0.16)';
    ctx.fillRect(binX, binY, binW, 8);
    // 仓内螺旋木屑堆积层
    for (const bp of binPile) drawShavingCurl(ctx, bp.x, bp.y, bp.r * 0.85, bp.rot, bp.trim);
    for (const s of shavings) { if (s.inBin) drawShavingCurl(ctx, s.x, s.y, s.r * 0.88, s.rot, s.trim); }
    for (const d of graphiteDust) {
      ctx.globalAlpha = Math.max(0, d.life);
      ctx.fillStyle = d.col; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // 玻璃斜向双道高光反射
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.beginPath(); ctx.moveTo(binX + 6, binY); ctx.lineTo(binX + 24, binY); ctx.lineTo(binX + 6, binY + binH); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
    ctx.beginPath(); ctx.moveTo(binX + 30, binY); ctx.lineTo(binX + 38, binY); ctx.lineTo(binX + 18, binY + binH); ctx.lineTo(binX + 12, binY + binH); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(binX, binY, binW, binH, 8); ctx.stroke();
    // 抽屉底部立体镀铬小拉手条
    const pullG = ctx.createLinearGradient(0, binY + binH - 12, 0, binY + binH - 4);
    pullG.addColorStop(0, '#FFFFFF'); pullG.addColorStop(0.5, '#CBD5E1'); pullG.addColorStop(1, '#64748B');
    ctx.fillStyle = pullG;
    ctx.beginPath(); ctx.roundRect(binX + binW * 0.32, binY + binH - 10, binW * 0.36, 5.5, 3); ctx.fill();

    // 4f. 左侧 3D 阶梯镀铬拉丝卡盘套筒 + 弹簧双金属捏耳 + 真实进笔孔！
    const chY = py;
    // 卡盘内嵌法兰阴影
    ctx.fillStyle = 'rgba(24, 54, 46, 0.34)';
    ctx.beginPath(); ctx.ellipse(fx0 + 1, chY, 10, 21, 0, 0, Math.PI * 2); ctx.fill();
    // 外层阶梯圆柱筒
    const chG = ctx.createLinearGradient(0, chY - 19, 0, chY + 19);
    chG.addColorStop(0, '#E2E8F0'); chG.addColorStop(0.28, '#FFFFFF'); chG.addColorStop(0.65, '#94A3B8'); chG.addColorStop(1, '#475569');
    ctx.fillStyle = chG;
    ctx.beginPath(); ctx.roundRect(fx0 - 15, chY - 18, 18, 36, [6, 3, 3, 6]); ctx.fill();
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)'; ctx.lineWidth = 1.1; ctx.stroke();
    // 进笔口暗环（包住铅笔杆，营造“铅笔插进卡盘内部”的真实层次！）
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.ellipse(fx0 - 15, chY, 4.5, 11.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1.4; ctx.stroke();
    // 上方立体弹簧双金属捏耳（带厚度斜边）
    ctx.fillStyle = '#64748B';
    ctx.beginPath(); ctx.roundRect(fx0 - 10, chY - 28, 12, 11, 3); ctx.fill();
    ctx.fillStyle = chG;
    ctx.beginPath(); ctx.roundRect(fx0 - 12, chY - 29, 11, 11, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)'; ctx.lineWidth = 1; ctx.stroke();

    // 5. 右后侧 3D 透视椭圆轨道金属手摇曲柄 + 车削胡桃木圆把！
    const hubX = fx1 + dx * 0.54;
    const hubY = sy - 16 + dy * 0.54;
    ctx.save();
    ctx.translate(hubX, hubY);

    // 3/4 透视虚线椭圆轨道提示（竖长横窄，符合侧面透视！）
    ctx.strokeStyle = 'rgba(15, 118, 110, 0.24)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.ellipse(0, 0, 27, 46, -0.14, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);

    // 侧面金属轴套底座（3D 圆柱短轴）
    ctx.fillStyle = '#1E293B';
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 14, -0.14, 0, Math.PI * 2); ctx.fill();
    const hubG = ctx.createLinearGradient(0, -11, 0, 11);
    hubG.addColorStop(0, '#FFFFFF'); hubG.addColorStop(0.5, '#CBD5E1'); hubG.addColorStop(1, '#475569');
    ctx.fillStyle = hubG;
    ctx.beginPath(); ctx.ellipse(3, -1, 8.5, 11.5, -0.14, 0, Math.PI * 2); ctx.fill();

    // 按 3/4 透视椭圆计算摇把位置 + 远近缩放（近端大亮、远端略小）
    const orbitRx = 27, orbitRy = 46;
    const rawX = Math.cos(crankAng) * orbitRx;
    const rawY = Math.sin(crankAng) * orbitRy;
    const tilt = -0.14;
    const knobX = rawX * Math.cos(tilt) - rawY * Math.sin(tilt);
    const knobY = rawX * Math.sin(tilt) + rawY * Math.cos(tilt);
    const depthScale = 0.88 + 0.22 * (Math.cos(crankAng) * 0.5 + 0.5);

    // 曲柄投射在机身右侧面上的动态软影
    ctx.strokeStyle = 'rgba(20, 48, 40, 0.20)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-2, 4); ctx.lineTo(knobX * 0.82 - 5, knobY * 0.85 + 6); ctx.stroke();

    // 3D 阶梯镀铬金属曲柄臂
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 9.5 * depthScale; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(3, -1); ctx.lineTo(knobX, knobY); ctx.stroke();
    ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 3.2 * depthScale;
    ctx.beginPath(); ctx.moveTo(3, -2.5); ctx.lineTo(knobX, knobY - 1.5); ctx.stroke();

    // 中心黄铜锁紧轴帽
    ctx.fillStyle = '#D99B38';
    ctx.beginPath(); ctx.arc(4, -1, 4.5, 0, Math.PI * 2); ctx.fill();

    // 3D 车削胡桃木蘑菇形摇把（带木柄颈部 + 球头光泽）
    const kr = 14.5 * depthScale;
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 5 * depthScale;
    ctx.beginPath(); ctx.moveTo(knobX, knobY); ctx.lineTo(knobX + 7 * depthScale, knobY - 3 * depthScale); ctx.stroke();
    const kHeadX = knobX + 9 * depthScale, kHeadY = knobY - 4 * depthScale;
    const kg = ctx.createRadialGradient(kHeadX - kr * 0.32, kHeadY - kr * 0.32, 1.5, kHeadX, kHeadY, kr);
    kg.addColorStop(0, '#D49A6A'); kg.addColorStop(0.55, '#8A5128'); kg.addColorStop(1, '#3D1E0A');
    ctx.fillStyle = kg;
    ctx.beginPath(); ctx.arc(kHeadX, kHeadY, kr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 240, 220, 0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawTipMagnifier(ctx, mx, my, ps) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 252, 245, 0.92)';
    ctx.beginPath(); ctx.arc(mx, my, 38, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#86CEBA'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(mx, my, 36, 0, Math.PI * 2); ctx.clip();
    // 真实微距六角铅笔笔尖（3 拱扇贝漆边 + 雪松木纹圆锥 + 立体光泽铅芯）
    const mh = 12.5;
    const cX = mx - 13;
    const tipX = mx + 14 + sharpness * 14;
    const leadLen = 6 + sharpness * 10;
    const wEndX = tipX - leadLen;
    const coreR = 3.4;
    const tipR = Math.max(0.4, (1 - sharpness) * 1.7 + 0.4);
    const rTop = my - mh * 0.42, rBot = my + mh * 0.42;

    // 3 面六角漆面杆（严格裁剪在 3 拱扇贝交界线左侧，零溢出！）
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(mx - 40, my - mh);
    ctx.lineTo(cX + 0.5, my - mh);
    ctx.quadraticCurveTo(cX - 2.8, (my - mh + rTop) * 0.5, cX + 4.2, rTop);
    ctx.quadraticCurveTo(cX - 4.0, my, cX + 4.2, rBot);
    ctx.quadraticCurveTo(cX - 2.8, (my + mh + rBot) * 0.5, cX + 0.5, my + mh);
    ctx.lineTo(mx - 40, my + mh);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = ps.coatHi;   ctx.fillRect(mx - 40, my - mh, 36, mh * 0.58);
    ctx.fillStyle = ps.coat;     ctx.fillRect(mx - 40, rTop, 36, mh * 0.84);
    ctx.fillStyle = ps.coatDark; ctx.fillRect(mx - 40, rBot, 36, mh * 0.58);
    ctx.restore();

    // 鲜削雪松木锥（3 拱扇贝交界）
    const woodG = ctx.createLinearGradient(0, my - mh, 0, my + mh);
    woodG.addColorStop(0.0, '#F5DEC0');
    woodG.addColorStop(0.25, '#FBF0DD');
    woodG.addColorStop(0.55, '#E2B886');
    woodG.addColorStop(0.88, '#AE7742');
    woodG.addColorStop(1.0, '#C08A54');
    ctx.fillStyle = woodG;
    ctx.beginPath();
    ctx.moveTo(cX, my - mh);
    ctx.lineTo(wEndX, my - coreR);
    ctx.quadraticCurveTo(wEndX + 2.0, my, wEndX, my + coreR);
    ctx.lineTo(cX, my + mh);
    ctx.quadraticCurveTo(cX - 3.2, (my + mh + rBot) * 0.5, cX + 3.8, rBot);
    ctx.quadraticCurveTo(cX - 4.4, my, cX + 3.8, rTop);
    ctx.quadraticCurveTo(cX - 3.2, (my - mh + rTop) * 0.5, cX, my - mh);
    ctx.closePath();
    ctx.fill();

    // 细密雪松木纹纤维
    ctx.strokeStyle = 'rgba(130, 78, 34, 0.22)';
    ctx.lineWidth = 0.7;
    for (let g = -3; g <= 3; g++) {
      const f = g / 3.8;
      ctx.beginPath();
      ctx.moveTo(cX + 1, my + f * mh);
      ctx.lineTo(wEndX, my + f * coreR);
      ctx.stroke();
    }

    // 立体锥形石墨/彩铅芯
    const leadG = ctx.createLinearGradient(0, my - coreR, 0, my + coreR);
    leadG.addColorStop(0.0, ps.core);
    leadG.addColorStop(0.30, ps.coreHi || '#6B7280');
    leadG.addColorStop(0.65, ps.core);
    leadG.addColorStop(1.0, ps.coreDark || '#111827');
    ctx.fillStyle = leadG;
    ctx.beginPath();
    ctx.moveTo(wEndX - 0.4, my - coreR);
    ctx.lineTo(tipX - tipR, my - tipR);
    ctx.arc(tipX - tipR, my, tipR, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.lineTo(wEndX - 0.4, my + coreR);
    ctx.quadraticCurveTo(wEndX + 1.8, my, wEndX - 0.4, my - coreR);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(wEndX + 1, my - coreR * 0.45);
    ctx.lineTo(tipX - tipR - 0.8, my - tipR * 0.5);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#475569'; ctx.font = '700 9.5px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🔍 笔尖特写', mx, my + 50);
    ctx.restore();
  }

  // =========================================================================
  // 渲染 2：嘶啦撕快递封箱胶带
  // =========================================================================
  function drawTapeScene(ctx) {
    const ts = TAPE_STYLES[tapeStyleIdx];
    // 桌面底色
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#EAE4DA'); bg.addColorStop(1, '#D7CEBF');
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);

    const { bx, by, bw, bh, tapeW, seamX } = getBoxRect();
    const enterOff = (1 - (1 - Math.pow(1 - boxEnter, 3))) * 90;

    ctx.save();
    ctx.translate(0, enterOff);

    // 1. 瓦楞纸快递纸箱（撕完胶带后双盖向外 3D 翻开，露出立体箱内拉菲草与开箱金光！）
    ctx.fillStyle = 'rgba(56, 38, 22, 0.24)';
    ctx.beginPath(); ctx.roundRect(bx + 6, by + 14, bw, bh, 12); ctx.fill();

    // 箱体底层深邃内部（双盖翻开时自然显露立体箱腔 + 彩色拉菲草缓冲丝！）
    const openEase = boxOpenProg > 0 ? (1 - Math.pow(1 - boxOpenProg, 3)) : 0;
    if (openEase > 0.01) {
      const innerG = ctx.createRadialGradient(seamX, by + bh * 0.5, 16, seamX, by + bh * 0.5, bw * 0.65);
      innerG.addColorStop(0, boxHasSurprise ? '#6B421E' : '#4C3320');
      innerG.addColorStop(1, '#2B1B0F');
      ctx.fillStyle = innerG;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill();
      // 立体箱内四壁透视折角
      ctx.strokeStyle = 'rgba(214, 172, 122, 0.35)'; ctx.lineWidth = 2;
      ctx.strokeRect(bx + 18, by + 18, bw - 36, bh - 36);
      ctx.beginPath();
      ctx.moveTo(bx + 4, by + 4); ctx.lineTo(bx + 18, by + 18);
      ctx.moveTo(bx + bw - 4, by + 4); ctx.lineTo(bx + bw - 18, by + 18);
      ctx.moveTo(bx + 4, by + bh - 4); ctx.lineTo(bx + 18, by + bh - 18);
      ctx.moveTo(bx + bw - 4, by + bh - 4); ctx.lineTo(bx + bw - 18, by + bh - 18);
      ctx.stroke();
      // 箱内彩色拉菲草缓冲丝
      ctx.save();
      ctx.beginPath(); ctx.roundRect(bx + 14, by + 14, bw - 28, bh - 28, 6); ctx.clip();
      for (const ck of boxCrinkles) {
        const cxk = seamX + ck.rx * (bw - 44), cyk = by + bh * 0.5 + ck.ry * (bh - 44);
        ctx.save(); ctx.translate(cxk, cyk); ctx.rotate(ck.rot);
        ctx.strokeStyle = ck.col; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-ck.len * 0.5, 0); ctx.quadraticCurveTo(0, 6, ck.len * 0.5, 0); ctx.stroke();
        ctx.restore();
      }
      // 偶发惊喜金光内晕
      if (boxHasSurprise) {
        const glow = ctx.createRadialGradient(seamX, by + bh * 0.5, 10, seamX, by + bh * 0.5, bw * 0.52);
        glow.addColorStop(0, `rgba(254, 240, 138, ${0.72 * openEase})`);
        glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = glow; ctx.fillRect(bx, by, bw, bh);
      }
      ctx.restore();
    }

    // 绘制左右两扇可 3D 外翻的瓦楞纸箱盖（openEase 0->1：从中央合拢平滑外翻展开！）
    const halfW = bw * 0.5;
    const flapAngle = openEase * (Math.PI * 0.72); // 0 -> ~130° 外翻敞开
    const flapCos = Math.cos(flapAngle);
    const drawFlap = (isRight) => {
      const hingeX = isRight ? (bx + bw) : bx;
      const dir = isRight ? -1 : 1;
      const projW = halfW * flapCos;
      const flareY = Math.sin(flapAngle) * 16;
      ctx.save();
      // 翻开时投向桌面的影子
      if (openEase > 0.1) {
        ctx.fillStyle = 'rgba(46, 28, 12, 0.16)';
        ctx.beginPath();
        ctx.moveTo(hingeX, by + 6);
        ctx.lineTo(hingeX + dir * projW + (isRight ? 6 : -6), by + 14 - flareY * 0.4);
        ctx.lineTo(hingeX + dir * projW + (isRight ? 6 : -6), by + bh + 12 + flareY * 0.4);
        ctx.lineTo(hingeX, by + bh + 6);
        ctx.closePath(); ctx.fill();
      }
      // 正面外皮 vs 翻出背面深色瓦楞内皮
      const isBack = flapCos < 0;
      const fg = ctx.createLinearGradient(hingeX, by, hingeX + dir * projW, by + bh);
      if (isBack) {
        fg.addColorStop(0, '#B88D5E'); fg.addColorStop(1, '#9A7045');
      } else {
        fg.addColorStop(0, '#D4B084'); fg.addColorStop(0.55, '#C49A6C'); fg.addColorStop(1, '#AE8255');
      }
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(hingeX, by);
      ctx.lineTo(hingeX + dir * projW, by - flareY);
      ctx.lineTo(hingeX + dir * projW, by + bh + flareY);
      ctx.lineTo(hingeX, by + bh);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(92, 58, 28, 0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
      // 细腻横向瓦楞肌理
      if (Math.abs(projW) > 12) {
        ctx.save(); ctx.clip();
        ctx.strokeStyle = 'rgba(104, 68, 36, 0.11)'; ctx.lineWidth = 2;
        const xMin = Math.min(hingeX, hingeX + dir * projW);
        const xMax = Math.max(hingeX, hingeX + dir * projW);
        for (let y = by + 8; y < by + bh - 4; y += 7) {
          ctx.beginPath(); ctx.moveTo(xMin, y); ctx.lineTo(xMax, y); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    };
    drawFlap(false);
    drawFlap(true);

    // 未翻开时的中央箱盖对接暗缝
    if (openEase < 0.05) {
      ctx.fillStyle = '#4A2F1B';
      ctx.fillRect(seamX - 1.5, by, 3, bh);
    }

    // 已撕开区域露出的撕扯毛糙纸纤维痕
    const botY = by + bh - 10;
    const topY = by + 10;
    const peelY = botY - tapePeelProg * (botY - topY);
    if (tapePeelProg > 0.08 && !tapeSnapped) {
      ctx.fillStyle = 'rgba(240, 220, 192, 0.28)';
      ctx.fillRect(seamX - tapeW * 0.46, peelY, tapeW * 0.92, botY - peelY);
    }

    // 2. 尚未撕开的紧贴胶带段
    if (!tapeSnapped) {
      ctx.fillStyle = ts.col;
      ctx.fillRect(seamX - tapeW * 0.5, topY, tapeW, Math.max(0, peelY - topY));
      // 胶带塑料光泽高光竖条
      ctx.fillStyle = ts.edge;
      ctx.fillRect(seamX - tapeW * 0.36, topY, 9, Math.max(0, peelY - topY));
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(seamX + tapeW * 0.22, topY, 4, Math.max(0, peelY - topY));

      // 撕离折线处的亮白微粘丝张力线！
      ctx.strokeStyle = 'rgba(255, 252, 238, 0.85)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(seamX - tapeW * 0.5, peelY); ctx.lineTo(seamX + tapeW * 0.5, peelY); ctx.stroke();
      for (let k = -3; k <= 3; k++) {
        ctx.strokeStyle = 'rgba(255, 248, 225, 0.55)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(seamX + k * 9, peelY); ctx.lineTo(seamX + k * 9 + (k % 2 ? 2 : -2), peelY + 7); ctx.stroke();
      }
    }

    // 3. 向上卷曲翻起的立体胶带舌（真实反光卷边 + 底部投影！）
    const curlH = Math.min(115, 24 + tapePeelProg * 95);
    const flyY = tapeFlyOff * 160;
    const flyAlpha = Math.max(0, 1 - Math.max(0, tapeFlyOff - 0.45) * 1.6);
    if (flyAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = flyAlpha;
      ctx.translate(seamX, peelY - flyY);
      // 卷起胶带投影
      ctx.fillStyle = 'rgba(42, 26, 12, 0.22)';
      ctx.beginPath(); ctx.roundRect(-tapeW * 0.5 + 8, -curlH + 14, tapeW, curlH, 8); ctx.fill();
      // 胶带翻卷曲面
      const cg = ctx.createLinearGradient(0, -curlH, 0, 0);
      cg.addColorStop(0, ts.edge);
      cg.addColorStop(0.38, ts.curl);
      cg.addColorStop(0.85, ts.col);
      cg.addColorStop(1, 'rgba(255,255,255,0.82)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(-tapeW * 0.5, 0);
      ctx.quadraticCurveTo(-tapeW * 0.54, -curlH * 0.55, -tapeW * 0.44, -curlH);
      ctx.lineTo(tapeW * 0.44, -curlH);
      ctx.quadraticCurveTo(tapeW * 0.54, -curlH * 0.55, tapeW * 0.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.2; ctx.stroke();

      // 初始微翘提示小箭头
      if (tapePeelProg < 0.14) {
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 11px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('▲ 向上撕开', 0, -curlH * 0.45);
      }
      ctx.restore();
    }

    // 纸箱微屑
    for (const f of tapeFuzz) {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = '#EBD2B0'; ctx.fillRect(f.x, f.y, f.r, f.r);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    drawMiniPill(ctx, W * 0.5, 108, `${ts.name} · 已撕 ${tapeCount} 箱 (${Math.round(tapePeelProg * 100)}%)`, '#92400E');
  }

  // =========================================================================
  // 渲染 3：超写实传统凿纹深石臼 × 实木大槌打热乎麻糍（蒸糯米粒 -> 丝滑Q弹麻糍 -> 抬槌拉丝！）
  // =========================================================================
  function drawMochiScene(ctx) {
    const tp = MOCHI_TOPPINGS[toppingIdx];
    const mx = W * 0.5, my = H * 0.53;
    const chewyRatio = mochiChewy / 100;

    // 1. 温暖日光实木厨房案板桌面（木板纹理 + 左上自然窗光 + 桌角散落撒粉）
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#FAF3E7'); bg.addColorStop(0.55, '#ECDAC1'); bg.addColorStop(1, '#D1B38D');
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);
    const sunG = ctx.createRadialGradient(W * 0.16, H * 0.14, 10, W * 0.22, H * 0.20, W * 0.92);
    sunG.addColorStop(0, 'rgba(255, 253, 246, 0.72)'); sunG.addColorStop(1, 'rgba(255, 253, 246, 0)');
    ctx.fillStyle = sunG; ctx.fillRect(0, -24, W, H + 104);
    ctx.strokeStyle = 'rgba(128, 86, 46, 0.08)'; ctx.lineWidth = 1.4;
    for (let y = 32; y < H; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(W * 0.33, y + ((y % 56) ? 3 : -3), W * 0.68, y - 2, W, y + 2); ctx.stroke();
    }

    // 2. 厚重手工凿纹花岗岩深石臼（真实 3D 桶身高度 + 凿痕肌理 + 盐胡椒花岗岩矿点！）
    const mRx = 132, mRy = 82;
    const barrelH = 56;
    // 石臼沉重接地投影
    const shG = ctx.createRadialGradient(mx + 6, my + barrelH + 14, 24, mx + 6, my + barrelH + 14, mRx * 1.24);
    shG.addColorStop(0, 'rgba(42, 26, 12, 0.34)');
    shG.addColorStop(0.70, 'rgba(42, 26, 12, 0.16)');
    shG.addColorStop(1, 'rgba(42, 26, 12, 0)');
    ctx.fillStyle = shG;
    ctx.beginPath(); ctx.ellipse(mx + 6, my + barrelH + 16, mRx * 1.22, mRy * 0.86, 0, 0, Math.PI * 2); ctx.fill();

    // 桌面上围绕石臼底座散落的喷香撒粉
    for (const rd of RIM_DUST) {
      if (!rd.onTable) continue;
      const tx = mx + Math.cos(rd.a) * mRx * (rd.dist + 0.20);
      const ty = my + barrelH * 0.72 + Math.sin(rd.a) * mRy * (rd.dist + 0.16);
      ctx.fillStyle = tp.dust;
      ctx.beginPath(); ctx.arc(tx, ty, rd.sz * 1.35, 0, Math.PI * 2); ctx.fill();
    }

    // 3D 花岗岩石臼桶身外壁（上宽下微收的厚实古朴石臼廓形！）
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(mx - mRx, my);
    ctx.bezierCurveTo(mx - mRx + 4, my + barrelH * 0.58, mx - mRx * 0.88, my + barrelH + mRy * 0.58, mx, my + barrelH + mRy * 0.72);
    ctx.bezierCurveTo(mx + mRx * 0.88, my + barrelH + mRy * 0.58, mx + mRx - 4, my + barrelH * 0.58, mx + mRx, my);
    ctx.closePath();
    const stoneG = ctx.createLinearGradient(mx - mRx, my, mx + mRx, my + 24);
    stoneG.addColorStop(0, '#787D86');
    stoneG.addColorStop(0.24, '#C8CDD3');
    stoneG.addColorStop(0.48, '#AFB5BC');
    stoneG.addColorStop(0.82, '#737982');
    stoneG.addColorStop(1, '#4C515A');
    ctx.fillStyle = stoneG;
    ctx.fill();

    // 桶身裁切内绘手工竖向凿痕凹槽 + 花岗岩盐胡椒颗粒质感！
    ctx.clip();
    for (let g = -7; g <= 7; g++) {
      const gx = mx + g * 17;
      ctx.strokeStyle = g % 2 === 0 ? 'rgba(255, 255, 255, 0.13)' : 'rgba(32, 36, 42, 0.16)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(gx, my + 12);
      ctx.quadraticCurveTo(gx + g * 0.6, my + barrelH + 22, gx + g * 1.2, my + barrelH + mRy);
      ctx.stroke();
    }
    for (const sp of STONE_SPECKS) {
      ctx.fillStyle = sp.dark ? `rgba(34, 38, 44, ${sp.a})` : `rgba(252, 250, 246, ${sp.a * 1.2})`;
      ctx.beginPath();
      ctx.arc(mx + sp.u * mRx, my + sp.v * (barrelH + mRy * 0.72), sp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 石臼厚实圆角石唇顶沿（带微粗颗粒、暖光倒角与零星黄豆粉/抹茶粉！）
    ctx.save();
    const lipG = ctx.createRadialGradient(mx - 42, my - 26, 16, mx, my, mRx * 1.05);
    lipG.addColorStop(0, '#EDEAE4');
    lipG.addColorStop(0.55, '#C5C8CE');
    lipG.addColorStop(0.88, '#959AA2');
    lipG.addColorStop(1, '#71767E');
    ctx.fillStyle = lipG;
    ctx.beginPath(); ctx.ellipse(mx, my, mRx, mRy, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(mx, my, mRx, mRy, 0, 0, Math.PI * 2); ctx.clip();
    for (const sp of STONE_SPECKS) {
      ctx.fillStyle = sp.dark ? `rgba(42, 46, 52, ${sp.a * 0.85})` : `rgba(255, 255, 255, ${sp.a})`;
      ctx.beginPath(); ctx.arc(mx + sp.u * mRx, my + (sp.v * 2 - 1) * mRy, sp.r * 0.9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(mx, my, mRx - 1, mRy - 1, 0, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();

    // 石唇边自然飘落的薄撒粉点缀
    for (const rd of RIM_DUST) {
      if (rd.onTable) continue;
      const rx = mx + Math.cos(rd.a) * mRx * rd.dist;
      const ry = my + Math.sin(rd.a) * mRy * rd.dist;
      ctx.fillStyle = tp.dust;
      ctx.beginPath(); ctx.arc(rx, ry, rd.sz, 0, Math.PI * 2); ctx.fill();
    }

    // 石臼深邃石壁内槽（上深下浅真实凹壁立体感 + 内壁微湿糯米浆反光）
    const bowlRx = mRx * 0.79, bowlRy = mRy * 0.74;
    const cavG = ctx.createLinearGradient(mx, my - bowlRy, mx, my + bowlRy);
    cavG.addColorStop(0, '#3D424B');
    cavG.addColorStop(0.45, '#595F6A');
    cavG.addColorStop(1, '#7A808B');
    ctx.fillStyle = cavG;
    ctx.beginPath(); ctx.ellipse(mx, my + 4, bowlRx, bowlRy, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(28, 32, 38, 0.45)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(mx, my + 4, bowlRx, bowlRy, 0, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // 3. 超写实热乎糯米麻糍团（0%=颗粒分明晶莹蒸糯米 -> 100%=丝滑反光Q弹拉丝大麻糍！）
    const sxScale = 1 + mochiSquash * 0.24;
    const syScale = 1 - mochiSquash * 0.14;
    const dRx = Math.min(bowlRx * 0.94, 86 * sxScale);
    const dRy = Math.min(bowlRy * 0.92, 57 * syScale);

    ctx.save();
    ctx.translate(mx, my + 6);
    // 麻糍紧贴石臼内壁的暖暗压影
    ctx.fillStyle = 'rgba(24, 22, 20, 0.34)';
    ctx.beginPath(); ctx.ellipse(0, 6, dRx * 1.02, dRy * 0.98, 0, 0, Math.PI * 2); ctx.fill();

    // 有机饱满褶皱麻糍外形（越打越圆润饱满，锤击瞬间边缘向外翻涌！）
    const traceMochiBody = () => {
      ctx.beginPath();
      const N = 28;
      const pts = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        const grainBump = (1 - chewyRatio) * (Math.sin(a * 11 + 1.3) * 0.032 + Math.cos(a * 7) * 0.022);
        const squashWave = Math.sin(a * 5 + clock * 2.2) * (0.014 + Math.abs(mochiSquash) * 0.042);
        const wob = 1 + grainBump + squashWave;
        let vx = Math.cos(a) * dRx * wob;
        let vy = Math.sin(a) * dRy * wob;
        // 向上手拉拖拽出饱满奶白拉丝峰
        if (mochiStretchY < -6 && Math.sin(a) < -0.25) {
          const pull = Math.pow(-Math.sin(a), 1.85);
          vx += mochiStretchX * pull * 0.78;
          vy += mochiStretchY * pull;
        }
        pts.push([vx, vy]);
      }
      for (let i = 0; i < N; i++) {
        const cur = pts[i], nxt = pts[(i + 1) % N];
        const midX = (cur[0] + nxt[0]) * 0.5, midY = (cur[1] + nxt[1]) * 0.5;
        if (i === 0) {
          const prv = pts[N - 1];
          ctx.moveTo((prv[0] + cur[0]) * 0.5, (prv[1] + cur[1]) * 0.5);
        }
        ctx.quadraticCurveTo(cur[0], cur[1], midX, midY);
      }
      ctx.closePath();
    };

    // 温润奶白半透明糯米主体渐变（带微暖米白厚重次表面光感！）
    const mg = ctx.createRadialGradient(-dRx * 0.28, -dRy * 0.30, 8, 0, 4, dRx * 1.12);
    mg.addColorStop(0, '#FFFFFF');
    mg.addColorStop(0.45, '#FCF8F0');
    mg.addColorStop(0.80, '#EAE0CF');
    mg.addColorStop(1, '#C5B59B');
    ctx.fillStyle = mg;
    traceMochiBody();
    ctx.fill();

    // 裁切内绘：蒸糯米粒随击打融化融合 -> 砸击压坑与四周鼓胀褶皱 -> 撒粉融入与柔润反光！
    ctx.save();
    traceMochiBody();
    ctx.clip();

    // 3a. 0%~75% 时肉眼可见的一颗颗晶莹蒸糯米粒（越砸越融化消失，变成 100% 细腻丝滑麻糍！）
    const grainVis = Math.max(0, 1 - chewyRatio * 1.25);
    if (grainVis > 0.02) {
      for (const gr of RICE_GRAINS) {
        const gx = gr.ux * dRx, gy = gr.uy * dRy;
        ctx.save();
        ctx.translate(gx, gy); ctx.rotate(gr.rot);
        ctx.fillStyle = `rgba(218, 206, 184, ${0.46 * grainVis})`;
        ctx.beginPath(); ctx.ellipse(0.6, 0.8, gr.len, gr.wid, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255, 253, 248, ${(0.72 + gr.bright) * grainVis})`;
        ctx.beginPath(); ctx.ellipse(0, 0, gr.len * 0.92, gr.wid * 0.85, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    // 3b. 淡淡揉入麻糍表皮的口味色晕（越打越匀香！）
    if (mochiHits > 0) {
      const tintG = ctx.createRadialGradient(0, 0, 6, 0, 0, dRx * 0.92);
      tintG.addColorStop(0, tp.tint);
      tintG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = tintG;
      ctx.fillRect(-dRx - 10, -dRy - 10, dRx * 2 + 20, dRy * 2 + 20);
    }

    // 3c. 木槌重砸出的真实立体深凹坑（上暗下亮反光唇缘 + 四周受压鼓起的高光浪边！）
    const dentStrength = Math.max(mochiDent, Math.max(0, mochiSquash) * 0.75);
    if (dentStrength > 0.04) {
      const crRx = 36 + dentStrength * 14, crRy = 22 + dentStrength * 9;
      // 凹坑四周被挤高的一圈亮润鼓包高光
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.68 * dentStrength})`;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, 1, crRx + 5, crRy + 4, 0, 0, Math.PI * 2); ctx.stroke();
      // 凹坑深影（上方深暖灰褐 -> 下方受光柔和回亮）
      const dimpG = ctx.createLinearGradient(0, -crRy, 0, crRy);
      dimpG.addColorStop(0, `rgba(146, 124, 96, ${0.56 * dentStrength})`);
      dimpG.addColorStop(0.55, `rgba(182, 160, 132, ${0.34 * dentStrength})`);
      dimpG.addColorStop(1, `rgba(255, 252, 245, ${0.35 * dentStrength})`);
      ctx.fillStyle = dimpG;
      ctx.beginPath(); ctx.ellipse(0, 1, crRx, crRy, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 3d. 越打越光滑油润的 Q 弹麻糍缎面水光（像刚打好的手工麻糍泛着微湿糯光！）
    const glossA = 0.45 + chewyRatio * 0.45;
    ctx.fillStyle = `rgba(255, 255, 255, ${glossA})`;
    ctx.beginPath(); ctx.ellipse(-dRx * 0.30, -dRy * 0.30, dRx * 0.32, dRy * 0.16, -0.32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255, 255, 255, ${glossA * 0.55})`;
    ctx.beginPath(); ctx.ellipse(dRx * 0.28, dRy * 0.26, dRx * 0.18, dRy * 0.09, 0.25, 0, Math.PI * 2); ctx.fill();

    // 3e. 表面绒绒细粉层（柔雾状细腻黄豆粉/黑芝麻粉/抹茶粉晕 + 零星微碎坚果粒，告别生硬大圆点！）
    const patchCount = 5;
    for (let pi = 0; pi < patchCount; pi++) {
      const pa = pi * 1.28 + 0.4;
      const pr = (pi === 0 ? 0 : 28 + (pi % 2) * 18);
      const px = Math.cos(pa) * pr * sxScale;
      const py = Math.sin(pa) * pr * 0.62 * syScale;
      const rad = (24 + (pi % 3) * 10) * (0.75 + chewyRatio * 0.35);
      const pg = ctx.createRadialGradient(px, py, 2, px, py, rad);
      pg.addColorStop(0, tp.dust);
      pg.addColorStop(0.55, tp.tint);
      pg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.globalAlpha = 0.42 + Math.min(0.32, mochiHits * 0.03);
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.ellipse(px, py, rad, rad * 0.66, pa * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (const d of toppingDots) {
      const dx = d.ux * sxScale, dy = d.uy * syScale;
      const r = d.sz * 0.52;
      ctx.fillStyle = d.alt === 0 ? tp.col : (d.alt === 1 ? tp.col2 : tp.crumb);
      ctx.globalAlpha = d.alt === 2 ? 0.68 : 0.56;
      ctx.beginPath(); ctx.ellipse(dx, dy, r * 1.25, r * 0.85, d.ux, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // 麻糍柔和暖白边缘轮廓
    ctx.strokeStyle = 'rgba(176, 154, 126, 0.32)'; ctx.lineWidth = 1.1;
    traceMochiBody(); ctx.stroke();
    ctx.restore();

    // 4. 抬槌瞬间「真实粘连拉丝起峰」（热乎糯米紧粘木槌底被向上拉起一条晶莹软糯柱！）
    const pivX = mx + 124;
    const pivY = my - 34;
    const headLocalX = -123, headLocalY = 38;
    const headWorldX = pivX + headLocalX * Math.cos(malletAng) - headLocalY * Math.sin(malletAng);
    const headWorldY = pivY + headLocalX * Math.sin(malletAng) + headLocalY * Math.cos(malletAng);

    if (malletPull > 0.04) {
      const pullTopX = mx + (headWorldX - mx) * Math.min(0.92, malletPull * 1.15);
      const pullTopY = my + 4 + (headWorldY - (my + 4)) * Math.min(0.94, malletPull * 1.15);
      const neckW = 9 + (1 - malletPull) * 14;
      const baseW = 24 + (1 - malletPull) * 18;
      ctx.save();
      const strG = ctx.createLinearGradient(mx - baseW, my, mx + baseW, pullTopY);
      strG.addColorStop(0, '#EAE0CF'); strG.addColorStop(0.42, '#FFFFFF'); strG.addColorStop(1, '#DDD0BA');
      ctx.fillStyle = strG;
      ctx.beginPath();
      ctx.moveTo(mx - baseW, my + 8);
      ctx.quadraticCurveTo(mx - neckW * 0.65, (my + pullTopY) * 0.52, pullTopX - neckW, pullTopY);
      ctx.lineTo(pullTopX + neckW, pullTopY);
      ctx.quadraticCurveTo(mx + neckW * 0.65, (my + pullTopY) * 0.52, mx + baseW, my + 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(mx - baseW * 0.35, my + 4);
      ctx.quadraticCurveTo(mx - neckW * 0.25, (my + pullTopY) * 0.52, pullTopX - neckW * 0.35, pullTopY + 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. 柔焦袅袅上升的温热糯米蒸汽（径向羽化薄雾，告别生硬白圆球！）
    for (const w of steamWisps) {
      const prog = Math.abs(w.y) / 125;
      const alpha = Math.sin(prog * Math.PI) * 0.22;
      if (alpha <= 0.01) continue;
      const sx = mx + w.x + Math.sin(clock * 1.4 + w.ph) * 12;
      const sy = my - 18 + w.y;
      const sr = w.r * (0.75 + prog * 0.85);
      const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
      sg.addColorStop(0, `rgba(255, 253, 248, ${alpha})`);
      sg.addColorStop(1, 'rgba(255, 253, 248, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    }

    // 6. 砸击飞扬的柔雾黄豆粉/抹茶粉尘云 + 脆粒
    for (const f of flourPuffs) {
      ctx.save();
      if (f.isCloud) {
        const fg = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.r);
        fg.addColorStop(0, f.col);
        fg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.globalAlpha = Math.max(0, f.life * 0.52);
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.globalAlpha = Math.max(0, f.life * 0.94);
        ctx.fillStyle = f.col;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 7. 精雕实木长柄麻糍大槌（高举在石臼上方 -> 从上往下狠狠砸下，带实木年轮纹与槌底糯米浆！）
    const heightNorm = Math.max(0, Math.min(1, (malletAng + 0.06) / 0.92));
    ctx.save();
    ctx.fillStyle = `rgba(68, 42, 18, ${0.28 - heightNorm * 0.17})`;
    ctx.beginPath();
    ctx.ellipse(mx + heightNorm * 16, my + 4, 28 + heightNorm * 16, 12 + heightNorm * 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(pivX, pivY);
    ctx.rotate(malletAng);
    // 车床旋制榉木长柄（带木纹丝与高光脊）
    const hG = ctx.createLinearGradient(0, -10, 0, 10);
    hG.addColorStop(0, '#E2B482'); hG.addColorStop(0.45, '#B27842'); hG.addColorStop(1, '#5D3516');
    ctx.fillStyle = hG;
    ctx.beginPath(); ctx.roundRect(-126, -9.5, 158, 19, 9.5); ctx.fill();
    ctx.fillStyle = 'rgba(255, 244, 224, 0.34)';
    ctx.beginPath(); ctx.roundRect(-118, -6.5, 142, 4.2, 2.2); ctx.fill();
    // 榫卯木楔接缝环
    ctx.fillStyle = '#532E12';
    ctx.beginPath(); ctx.roundRect(-102, -10.5, 6, 21, 2); ctx.fill();

    // 厚重实木大槌头（圆柱倒角 + 纵横实木纹理 + 槌底沾满热糯米浆与撒粉！）
    const mG = ctx.createLinearGradient(-148, -44, -98, 44);
    mG.addColorStop(0, '#E2AA6E'); mG.addColorStop(0.38, '#B87B44'); mG.addColorStop(0.78, '#855024'); mG.addColorStop(1, '#553012');
    ctx.fillStyle = mG;
    ctx.beginPath(); ctx.roundRect(-148, -44, 48, 88, 13); ctx.fill();
    // 裁切内绘细腻实木纹理弧线
    ctx.save();
    ctx.beginPath(); ctx.roundRect(-148, -44, 48, 88, 13); ctx.clip();
    ctx.strokeStyle = 'rgba(72, 38, 14, 0.22)'; ctx.lineWidth = 1.2;
    for (let k = -3; k <= 3; k++) {
      ctx.beginPath();
      ctx.moveTo(-148 + (k + 3.5) * 7, -44);
      ctx.quadraticCurveTo(-148 + (k + 3.5) * 7 + 4, 0, -148 + (k + 3.5) * 7 - 2, 44);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 245, 228, 0.26)';
    ctx.beginPath(); ctx.roundRect(-143, -38, 11, 74, 5); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(65, 36, 12, 0.38)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(-148, -44, 48, 88, 13); ctx.stroke();

    // 槌底（朝下砸面）沾着温润粘稠的白糯米浆与撒粉！
    ctx.fillStyle = 'rgba(255, 252, 244, 0.88)';
    ctx.beginPath(); ctx.ellipse(-124, 40, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tp.col;
    ctx.beginPath(); ctx.arc(-130, 41, 1.8, 0, Math.PI * 2); ctx.arc(-118, 39, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    const stageTxt = mochiChewy < 40 ? '蒸糯米初捣' : (mochiChewy < 100 ? '渐成软糯团' : '100% 软糯拉丝 ✨');
    drawMiniPill(ctx, W * 0.5, 108, `${tp.name}麻糍 · ${stageTxt} (${mochiChewy}%)`, '#92400E');
  }

  function drawMiniPill(ctx, cx, y, text, color) {
    ctx.save();
    ctx.font = '700 11.5px system-ui, -apple-system, sans-serif';
    const pw = ctx.measureText(text).width + 24;
    ctx.fillStyle = 'rgba(255, 252, 246, 0.88)';
    ctx.beginPath(); ctx.roundRect(cx - pw * 0.5, y - 12, pw, 24, 999); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.06)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, y + 0.5);
    ctx.restore();
  }

  function draw(ctx) {
    const id = M().id;
    if (id === 'pencil') drawPencilScene(ctx);
    else if (id === 'tape') drawTapeScene(ctx);
    else if (id === 'mochi_pound') drawMochiScene(ctx);
  }

  // =========================================================================
  // 底部操作区 UI（对齐 app.js 标准接口）
  // =========================================================================
  function renderUI() {
    const id = M().id;
    const pills = `<div class="sub-pills">${MODES.map((m, i) => `<button class="pill ${i === modeIdx ? 'on' : ''}" data-act="mode" data-v="${i}">${m.name}</button>`).join('')}</div>`;
    if (id === 'pencil') {
      const ps = PENCIL_STYLES[pencilStyleIdx];
      const toolTabs = `<div class="seg-tabs">
        <button class="seg-tab ${pencilTool === 'crank' ? 'on' : ''}" data-act="ptool" data-v="crank">⚙️ 复古卷笔刀</button>
        <button class="seg-tab ${pencilTool === 'knife' ? 'on' : ''}" data-act="ptool" data-v="knife">🔪 小刀手削</button>
      </div>`;
      const statLeft = pencilTool === 'crank'
        ? `剩余 <b>${pencilLen.toFixed(1)}cm</b> · 卷屑 <b>${binPile.length}</b>`
        : `手削 <b>${knifeStrokes}</b> 刀 · 木片 <b>${knifeChips.length}</b>`;
      const mainBtn = pencilTool === 'crank'
        ? `<button class="act-btn primary-press" data-hold="crank">🔄 按住狂摇</button>`
        : `<button class="act-btn primary-press" data-act="whittle">🔪 顺势削一刀</button>`;
      return `${pills}${toolTabs}
        <div class="sub-stat-bar">
          <span class="mini-stat">${statLeft}</span>
          <span class="mini-stat">${ps.name}</span>
        </div>
        <div class="sub-actions wide-grid cols-2">
          <button class="act-btn" data-act="reset">✏️ 换新笔</button>
          ${mainBtn}
        </div>`;
    }
    if (id === 'tape') {
      return `${pills}
        <div class="sub-stat-bar">
          <span class="mini-stat">${TAPE_STYLES[tapeStyleIdx].name}</span>
          <span class="stat-hint">已撕 <b>${Math.round(tapePeelProg * 100)}%</b></span>
        </div>
        <div class="sub-actions wide-grid cols-2">
          <button class="act-btn" data-act="style">🔄 换胶带</button>
          <button class="act-btn primary-press" data-act="rip">⚡ 一撕到底</button>
        </div>`;
    }
    return `${pills}
      <div class="sub-stat-bar">
        <span class="mini-stat">软糯 Q弹度 <b>${mochiChewy}%</b></span>
        <span class="stat-hint">自上而下捣打麻糍</span>
      </div>
      <div class="sub-actions wide-grid cols-2">
        <button class="act-btn" data-act="topping">🔄 换蘸粉</button>
        <button class="act-btn primary-press" data-act="pound">🔨 砸一槌</button>
      </div>`;
  }

  function onAction(act, val) {
    const id = M().id;
    if (act === 'mode') {
      modeIdx = Number(val) || 0;
      initCurrentMode();
      ASMR.ratchetTick(1, 0);
      host && host.refreshUI();
    } else if (act === 'ptool' && id === 'pencil') {
      pencilTool = val === 'knife' ? 'knife' : 'crank';
      holdingCrankBtn = false;
      ASMR.ratchetTick(pencilTool === 'knife' ? 2 : 0, 0);
      host && host.setHint(
        pencilTool === 'knife'
          ? '顺木纹向右滑动或点击铅笔，用美工小刀削出略带不规则棱面的手工笔尖！'
          : '摇动卷笔刀曲柄（或长按画布）削短铅笔，听木屑沙沙声！'
      );
      host && host.refreshUI();
    } else if (act === 'whittle' && id === 'pencil') {
      triggerKnifeWhittle(0, 1.08);
    } else if (act === 'reset' && id === 'pencil') {
      ASMR.pencilSnap(0);
      initPencil(true);
      host && host.toast(`咔哒！换上一支全新「${PENCIL_STYLES[pencilStyleIdx].name}」✏️`);
      host && host.refreshUI();
    } else if (act === 'style' && id === 'tape') {
      tapeStyleIdx = (tapeStyleIdx + 1) % TAPE_STYLES.length;
      initTape(true);
      ASMR.ratchetTick(tapeStyleIdx, 0);
      host && host.toast(`已切换「${TAPE_STYLES[tapeStyleIdx].name}」📦`);
      host && host.refreshUI();
    } else if (act === 'rip' && id === 'tape') {
      // 一键爽快连撕到底！
      clearRipTimer();
      const step = () => {
        ripTimer = null;
        if (tapeSnapped || M().id !== 'tape') return;
        const { by, bh } = getBoxRect();
        const nextY = (by + bh - 12) - (tapePeelProg + 0.14) * (bh - 24);
        advanceTapePeel(nextY, 22);
        if (!tapeSnapped) ripTimer = setTimeout(step, 55);
      };
      step();
    } else if (act === 'topping' && id === 'mochi_pound') {
      toppingIdx = (toppingIdx + 1) % MOCHI_TOPPINGS.length;
      ASMR.ratchetTick(toppingIdx, 0);
      host && host.toast(`已换上「${MOCHI_TOPPINGS[toppingIdx].name}」🍡`);
      host && host.refreshUI();
    } else if (act === 'pound' && id === 'mochi_pound') {
      triggerMochiPound(1.15);
    }
  }

  function onExit() {
    clearRipTimer();
    holdingCrankBtn = false;
    pointerDown = false;
    lastCrankAnglePtr = null;
    tapePulling = false;
    mochiDragging = false;
  }

  return {
    id: 'craft',
    name: '卷笔刀削铅笔',
    MODES,
    get hint() {
      if (M().id === 'pencil') {
        return pencilTool === 'knife'
          ? '顺木纹向右滑动或点击铅笔，用美工小刀削出略带不规则棱面的手工笔尖！'
          : '摇动卷笔刀曲柄（或长按画布）削短铅笔，听木屑沙沙声！';
      }
      return M().hint;
    },
    init, onExit, setMode, resize, onDown, onMove, onUp, onHold, update, draw, renderUI, onAction,
  };
})();
