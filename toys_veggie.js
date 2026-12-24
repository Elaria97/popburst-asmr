/* 玩法 26 · 田园切菜 & 手工择菜（ToyVeggie / veggie_prep）
 * 两大写实画室级中式厨房 ASMR 模式：
 * 1. 🔪 精准切蔬菜（4 种高拟真 3D 蔬菜 × 4 档真实 3D 厚度切薄：厚块 8mm / 中片 4mm / 薄片 2mm / 蝉翼 0.8mm！）：
 *    - 🥒 脆嫩青黄瓜（带刺瘤凹凸翠绿皮 + 三室透明水润籽心）
 *    - 🥕 甜脆红胡萝卜（细横环纹锥根 + 羽状绿樱 + 明亮髓心）
 *    - 🪷 九孔白嫩莲藕（带藕节奶白斑皮 + 标志性九孔梅花透光切面）
 *    - 🧅 多层脆紫洋葱（光泽酒紫纵纹包衣 + 须根 + 同心紫白脆环）
 *    每一片切落均按所选刀距渲染真实 3D 侧壁厚度（厚块 22px 厚圆柱块 → 中片 11px → 薄片 4.2px → 蝉翼 1.3px 半透明微卷薄片！），
 *    中途切换档位保留已切菜片，同案板直观看清「厚块 vs 蝉翼」刀工反差！
 * 2. 🥬 手工择菜（手工经纬编织竹筐 + 粗陶小碟 + 写实植物形态择菜！）：
 *    - 🫛 择四季豆（自然微弯带豆粒鼓包的真四季豆 + 贴合弧边撕老筋 + 咔嚓掰段露白豆剖面入筐堆叠！）
 *    - 🥬 剥鲜青菜（玉白肥厚勺形菜帮 + 褶皱翠绿脉叶露珠 + 逐片剥离露出翡翠嫩心！）
 *    - 🌱 掐银豆芽（10 根晶莹玉白曲芽 + 鹅黄双瓣豆头 + 弯曲褐须根精准掐净成翡翠银芽！）
 */
const ToyVeggie = (() => {
  const MODES = [
    { id: 'chop', name: '🔪 切蔬菜', hint: '厚块到蝉翼 4 档真实厚度随心切！中途切换可同板对比薄厚刀工！' },
    { id: 'prep', name: '🥬 手工择菜', hint: '在手工竹筐里慢悠悠择菜：撕四季豆老筋掰段、逐片剥青菜、掐银豆芽！' },
  ];

  const VEGGIES = [
    {
      id: 'cucumber', name: '🥒 黄瓜', full: '脆嫩青黄瓜',
      skinTop: '#74C365', skinMid: '#2D7A36', skinBot: '#14421B', skinDeep: '#0D2E12',
      fleshA: '#EBFAE4', fleshB: '#C3ECB4', juice: '#A7F3D0', rx: 102, ry: 34,
    },
    {
      id: 'carrot', name: '🥕 胡萝卜', full: '甜脆红胡萝卜',
      skinTop: '#FDBA74', skinMid: '#F97316', skinBot: '#C2410C', skinDeep: '#7C2D12',
      fleshA: '#FF9A3C', fleshB: '#EA580C', juice: '#FDBA74', rx: 104, ry: 33,
    },
    {
      id: 'lotus', name: '🪷 莲藕', full: '九孔白嫩莲藕',
      skinTop: '#FBF2E4', skinMid: '#E4C7A6', skinBot: '#B88E68', skinDeep: '#845E3E',
      fleshA: '#FFFDF8', fleshB: '#EFE2CF', juice: '#FFF6E6', rx: 100, ry: 42,
    },
    {
      id: 'onion', name: '🧅 紫洋葱', full: '多层脆紫洋葱',
      skinTop: '#F0ABFC', skinMid: '#9D174D', skinBot: '#581C4F', skinDeep: '#320B2E',
      fleshA: '#FDF4FF', fleshB: '#C026D3', juice: '#F5D0FE', rx: 80, ry: 52,
    },
  ];

  // 4 档真实 3D 厚度参数（thickPx 控制圆柱侧壁外皮厚度，alpha/curl 控制蝉翼透光微卷！）
  const THICKNESS = [
    { id: 'thick', label: '厚块 8mm',   short: '厚块 8mm',   mm: '8.0mm', stepFrac: 1 / 8,  thickPx: 20.0, fanStep: 30.0, alpha: 1.00, curl: 0.00, chopSpd: 5.8,  holdCd: 0.20,  ring: '#16A34A' },
    { id: 'med',   label: '中片 4mm',   short: '中片 4mm',   mm: '4.0mm', stepFrac: 1 / 15, thickPx: 10.5, fanStep: 19.0, alpha: 0.97, curl: 0.02, chopSpd: 8.2,  holdCd: 0.135, ring: '#0EA5E9' },
    { id: 'thin',  label: '薄片 2mm',   short: '薄片 2mm',   mm: '2.0mm', stepFrac: 1 / 25, thickPx: 4.2,  fanStep: 11.5, alpha: 0.87, curl: 0.08, chopSpd: 11.5, holdCd: 0.085, ring: '#8B5CF6' },
    { id: 'wafer', label: '蝉翼 0.8mm', short: '蝉翼 0.8mm', mm: '0.8mm', stepFrac: 1 / 42, thickPx: 1.3,  fanStep: 7.5,  alpha: 0.66, curl: 0.22, chopSpd: 16.5, holdCd: 0.048, ring: '#EC4899' },
  ];

  const PREP_ITEMS = [
    { id: 'beans',   name: '🫛 择四季豆', desc: '先撕去两侧老豆筋，再咔嚓掰成嫩豆段' },
    { id: 'bokchoy', name: '🥬 剥鲜青菜', desc: '由外向内逐片脆剥圆润菜叶，露嫩菜心' },
    { id: 'sprouts', name: '🌱 掐银豆芽', desc: '精准掐去弯曲须根，择出一筐翡翠银芽' },
  ];

  // 确定性砧板水珠点（避免帧间闪烁）
  const BOARD_DROPS = [
    { ux: -0.41, uy: -0.36, r: 2.8 }, { ux: -0.36, uy: -0.29, r: 1.7 },
    { ux: 0.34,  uy: -0.37, r: 2.3 }, { ux: 0.41,  uy: 0.33,  r: 2.6 },
    { ux: -0.39, uy: 0.32,  r: 1.9 },
  ];

  let host = null;
  let W = 390, H = 560;
  let modeIdx = 0;       // 0 chop, 1 prep
  let vegIdx = 2;        // 默认九孔白嫩莲藕（切面辨识度极高，随时切换黄瓜/胡萝卜/紫洋葱）
  let thinIdx = 0;       // 默认厚块 8mm，方便玩家切几块后点薄片/蝉翼直观看厚薄反差
  let prepIdx = 0;       // 0 beans, 1 bokchoy, 2 sprouts
  let clock = 0;

  // ---------- 切菜模式状态 ----------
  let remFrac = 1.0;     // 剩余待切蔬菜比例 1 -> 0（按实际切片毫米数消耗！）
  let cutCount = 0;
  let knifeProg = 0;
  let autoChop = false;
  let holdChop = false;
  let holdTimer = 0;
  let dragStart = null;
  let slices = [];       // 已切落并按真实厚度排布在砧板上的 3D 蔬菜片
  let nextFanX = 0;      // 动态记录下一片的目标落位偏移，让厚块与薄片自然紧贴不重叠
  let droplets = [];
  let lastChopFloat = 0;

  // ---------- 择菜模式状态 ----------
  let holdPrep = false;
  let holdPrepTimer = 0;
  let prepDrag = null;
  let basketDone = 0;
  let flyingBits = [];

  // 1) 四季豆状态
  let beanStrings = [false, false];
  let beanSnapMask = [false, false, false];
  let snappedPile = [];  // 已掰好堆在竹筐下方的 3D 嫩豆段
  let discardPile = [];  // 丢进右上角粗陶小碟的豆筋 / 须根
  // 2) 青菜剥叶状态
  let bokLeaves = [];
  let pluckedLeafPile = [];
  // 3) 掐豆芽状态
  let sprouts = [];

  const M = () => MODES[modeIdx];
  const V = () => VEGGIES[vegIdx];
  const TH = () => THICKNESS[thinIdx];
  const PR = () => PREP_ITEMS[prepIdx];

  function resetChop() {
    remFrac = 1.0;
    cutCount = 0;
    knifeProg = 0;
    autoChop = false;
    holdChop = false;
    holdTimer = 0;
    slices = [];
    nextFanX = 0;
    droplets = [];
  }

  function resetPrep(keepTotal = false) {
    clearTimers();
    if (!keepTotal) {
      basketDone = 0;
      snappedPile = [];
      discardPile = [];
      pluckedLeafPile = [];
    }
    flyingBits = [];
    holdPrep = false;
    holdPrepTimer = 0;

    beanStrings = [false, false];
    beanSnapMask = [false, false, false];

    bokLeaves = [];
    // 圆状包心青菜：外圈 6 片 + 内圈 4 片共 10 片，呈自然 360° 圆形莲座包裹菜心！
    const ringOuter = [0, 1, 2, 3, 4, 5].map(i => ({ idx: i, ang: (i / 6) * Math.PI * 2 + 0.25, layer: 0, plucked: false }));
    const ringInner = [0, 1, 2, 3].map(i => ({ idx: 6 + i, ang: (i / 4) * Math.PI * 2 + 0.65, layer: 1, plucked: false }));
    bokLeaves = [...ringOuter, ...ringInner];

    sprouts = [];
    for (let i = 0; i < 10; i++) {
      const row = Math.floor(i / 5);
      const col = i % 5;
      sprouts.push({
        idx: i,
        ux: (col - 2) * 44 + (row === 1 ? 12 : -10) + Math.sin(i * 3.1) * 5,
        uy: (row === 0 ? -40 : 42) + Math.cos(i * 2.3) * 6,
        rot: Math.sin(i * 1.9) * 0.24,
        trimmed: false,
        bend: (i % 2 === 0 ? 1 : -1) * (11 + (i % 3) * 4),
      });
    }
  }

  function completeChopSlice() {
    const v = V(), th = TH();
    if (remFrac <= 0.015) {
      holdChop = false;
      resetChop();
      host && host.toast(`已换上新鲜「${v.full}」✨`);
      host && host.refreshUI();
      return;
    }

    const usedFrac = Math.min(remFrac, th.stepFrac);
    remFrac = Math.max(0, remFrac - usedFrac);
    cutCount++;
    const eatenRatio = 1 - remFrac;

    const cx = W * 0.5, cy = H * 0.48;
    const cutX = cx - 8;
    const pan = Math.max(-0.5, Math.min(0.5, (cutX - cx) / (W * 0.5)));

    ASMR.veggieChop(v.id, thinIdx, pan);

    // 切落后的自然错落散开排布（右侧大片砧板空间，微倾自然松散，不挤成死板一坨！）
    const maxSpan = Math.min(148, W * 0.39);
    const colOffset = nextFanX % maxSpan;
    const rowLayer = Math.floor(nextFanX / maxSpan);
    const jitterX = (Math.random() - 0.5) * (thinIdx <= 1 ? 8 : 5);
    const fanX = cutX + 24 + colOffset + jitterX;
    // 上下自然微错位 + 满排后自然分落到下方第二列，层次舒展真实！
    const rowYOff = rowLayer === 0 ? (-10 + Math.sin(cutCount * 1.15) * 14) : (rowLayer === 1 ? (24 + Math.cos(cutCount * 1.1) * 12) : (48 + Math.sin(cutCount) * 8));
    const fanY = cy + 16 + rowYOff;
    nextFanX += th.fanStep + (thinIdx <= 1 ? (2 + Math.random() * 4) : 1);

    // 真实物理切片对象：锁存切下那一刻的厚度(thickPx)、透明度(alpha)与自然散落倾角！
    slices.push({
      vegId: v.id,
      tierIdx: thinIdx,
      ratio: eatenRatio,
      thickPx: th.thickPx * Math.min(1, usedFrac / th.stepFrac + 0.25),
      alpha: th.alpha,
      curl: th.curl,
      x: cutX + 8, y: cy + 8,
      tx: fanX, ty: fanY,
      vy: -2.2 - Math.random() * 0.9,
      rot: (Math.random() - 0.5) * (thinIdx === 3 ? 0.36 : 0.26),
      seed: Math.random() * 10,
      rest: false,
    });
    if (slices.length > 52) slices.shift();

    const dropN = thinIdx >= 3 ? 3 : 6;
    for (let k = 0; k < dropN; k++) {
      droplets.push({
        x: cutX + (Math.random() - 0.5) * 10,
        y: cy + 6 + (Math.random() - 0.5) * 24,
        vx: (Math.random() - 0.2) * 4.2,
        vy: -2.0 - Math.random() * 2.5,
        r: 1.4 + Math.random() * 2.2,
        col: v.juice,
        life: 1,
      });
    }
    if (droplets.length > 55) droplets.splice(0, droplets.length - 55);

    const finished = remFrac <= 0.015;
    const now = performance.now();
    const label = finished
      ? `✨ 整根切完共 ${cutCount} 片!`
      : `咔嚓 ${th.label} · 第 ${cutCount} 片`;
    if (host) {
      if (finished || now - lastChopFloat > 260) {
        lastChopFloat = now;
        host.addScore(thinIdx >= 2 ? 4 : 6, cutX - 18, cy - 76, label, v.skinMid);
      } else {
        host.addScore(3, -999, -999, '', v.skinMid);
      }
      host.shake(Math.max(0.8, 2.5 - thinIdx * 0.5));
      if (finished) {
        holdChop = false;
        ASMR.chime(0);
        host.toast(`👏 刀工绝了！整根「${v.full}」共切出 ${cutCount} 片，点「再切一根」继续`);
      }
      host.refreshUI();
    }
  }

  function triggerChop() {
    if (autoChop) return;
    if (remFrac <= 0.015) {
      resetChop();
      host && host.toast(`换上一根新鲜「${V().full}」✨`);
      host && host.refreshUI();
      return;
    }
    autoChop = true;
    knifeProg = Math.max(knifeProg, 0.08);
  }

  // ---------- 择菜核心交互 ----------
  function doOnePrepStep(tapX = null, tapY = null) {
    const cx = W * 0.5, cy = H * 0.48;
    const pr = PR();

    if (pr.id === 'beans') {
      if (!beanStrings[0]) {
        beanStrings[0] = true;
        ASMR.veggiePluck('bean_string', -0.2);
        flyingBits.push({ kind: 'string', x: cx - 35, y: cy - 22, vx: 1.6, vy: -3.2, rot: -0.25, vr: 0.09, life: 1, col: '#D9F0A8' });
        discardPile.push({ kind: 'string', rot: Math.random() * 3, dx: (Math.random() - 0.5) * 18, dy: (Math.random() - 0.5) * 12 });
        if (discardPile.length > 10) discardPile.shift();
        host && host.addScore(5, cx, cy - 72, '嘶啦—撕掉上豆筋!', '#4D7C0F');
        host && host.refreshUI();
        return;
      }
      if (!beanStrings[1]) {
        beanStrings[1] = true;
        ASMR.veggiePluck('bean_string', 0.2);
        flyingBits.push({ kind: 'string', x: cx + 35, y: cy + 16, vx: 1.9, vy: -3.0, rot: 0.25, vr: 0.08, life: 1, col: '#D9F0A8' });
        discardPile.push({ kind: 'string', rot: Math.random() * 3, dx: (Math.random() - 0.5) * 18, dy: (Math.random() - 0.5) * 12 });
        if (discardPile.length > 10) discardPile.shift();
        host && host.addScore(5, cx, cy - 72, '嘶啦—撕净下豆筋!', '#4D7C0F');
        host && host.refreshUI();
        return;
      }
      const nextSnap = beanSnapMask.findIndex(s => !s);
      if (nextSnap >= 0) {
        beanSnapMask[nextSnap] = true;
        basketDone++;
        const sx = cx - 54 + nextSnap * 44;
        ASMR.veggiePluck('bean_snap', (sx - cx) / 140);
        flyingBits.push({ kind: 'beanSeg', x: sx, y: cy - 4, vx: (Math.random() - 0.5) * 2.2, vy: 2.2, rot: (Math.random() - 0.5) * 0.7, vr: 0.12, life: 1 });
        // 真实落入竹筐下方堆叠的嫩豆段！
        snappedPile.push({
          ux: (Math.random() - 0.5) * 112,
          uy: 54 + Math.random() * 38,
          rot: (Math.random() - 0.5) * 1.15,
          len: 36 + Math.random() * 10,
        });
        if (snappedPile.length > 16) snappedPile.shift();
        host && host.shake(1.8);
        host && host.addScore(6, sx, cy - 62, '咔嚓—掰成嫩豆段!', '#16A34A');
        if (beanSnapMask.every(Boolean)) {
          // 最后一段也落入筐中
          snappedPile.push({ ux: (Math.random() - 0.5) * 90, uy: 64 + Math.random() * 26, rot: (Math.random() - 0.5) * 1.1, len: 40 });
          if (snappedPile.length > 16) snappedPile.shift();
          ASMR.chime(0);
          host && host.toast('🫛 这根四季豆择净掰好啦！自动拿下一根～');
          addTimer(() => { resetPrep(true); host && host.refreshUI(); }, 580);
        }
        host && host.refreshUI();
      }
    } else if (pr.id === 'bokchoy') {
      let target = null;
      if (tapX !== null) {
        let bestD = 999;
        for (const lf of bokLeaves) {
          if (lf.plucked) continue;
          const rDist = lf.layer === 0 ? 54 : 34;
          const lx = cx + Math.cos(lf.ang) * rDist;
          const ly = cy + Math.sin(lf.ang) * rDist;
          const d = Math.hypot(tapX - lx, tapY - ly);
          if (d < bestD) { bestD = d; target = lf; }
        }
      }
      if (!target) target = bokLeaves.find(l => !l.plucked);
      if (target) {
        target.plucked = true;
        basketDone++;
        const dx = Math.cos(target.ang), dy = Math.sin(target.ang);
        ASMR.veggiePluck('leaf_snap', dx * 0.35);
        flyingBits.push({
          kind: 'leaf', x: cx + dx * 48, y: cy + dy * 48,
          vx: dx * (2.6 + Math.random() * 1.4), vy: dy * 1.8 - 1.4,
          rot: target.ang + Math.PI * 0.5, vr: (dx >= 0 ? 1 : -1) * 0.11, life: 1,
        });
        pluckedLeafPile.push({
          ux: dx * (82 + Math.random() * 24),
          uy: dy * (76 + Math.random() * 22),
          rot: target.ang + Math.PI * 0.5 + (Math.random() - 0.5) * 0.4,
          scale: 0.52 + Math.random() * 0.10,
        });
        if (pluckedLeafPile.length > 10) pluckedLeafPile.shift();
        host && host.shake(1.6);
        const rem = bokLeaves.filter(l => !l.plucked).length;
        host && host.addScore(6, cx + dx * 32, cy - 72, rem === 0 ? '✨ 露出圆润嫩菜心!' : '咔嚓—剥下外叶!', '#15803D');
        if (rem === 0) {
          ASMR.chime(0);
          host && host.toast('🥬 整棵圆青菜择得水灵灵的！换下一棵～');
          addTimer(() => { resetPrep(true); host && host.refreshUI(); }, 760);
        }
        host && host.refreshUI();
      }
    } else {
      let target = null;
      if (tapX !== null) {
        let bestD = 78;
        for (const sp of sprouts) {
          if (sp.trimmed) continue;
          const rx = cx + sp.ux + sp.bend * 0.55;
          const ry = cy + sp.uy + 34;
          const d = Math.hypot(tapX - rx, tapY - ry);
          if (d < bestD) { bestD = d; target = sp; }
        }
      }
      if (!target) target = sprouts.find(s => !s.trimmed);
      if (target) {
        target.trimmed = true;
        basketDone++;
        const rx = cx + target.ux;
        const ry = cy + target.uy + 32;
        ASMR.veggiePluck('sprout_pinch', (rx - cx) / 140);
        flyingBits.push({ kind: 'root', x: rx, y: ry, vx: 1.6 + Math.random(), vy: -1.8, rot: 0, vr: 0.18, life: 1 });
        discardPile.push({ kind: 'root', rot: Math.random() * 4, dx: (Math.random() - 0.5) * 20, dy: (Math.random() - 0.5) * 14 });
        if (discardPile.length > 14) discardPile.shift();
        const rem = sprouts.filter(s => !s.trimmed).length;
        host && host.addScore(5, rx, ry - 40, rem === 0 ? '✨ 满筐翡翠银芽!' : '啵咔—掐去须根!', '#65A30D');
        if (rem === 0) {
          ASMR.chime(0);
          host && host.toast('🌱 10 根晶莹银芽择净啦！再抓一把继续掐～');
          addTimer(() => { resetPrep(true); host && host.refreshUI(); }, 760);
        }
        host && host.refreshUI();
      }
    }
  }

  const timers = new Set();
  function addTimer(fn, ms) {
    const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id);
    return id;
  }
  function clearTimers() {
    timers.forEach(id => clearTimeout(id));
    timers.clear();
  }

  function init(h) { host = h; resetChop(); resetPrep(false); }
  function onExit() {
    clearTimers();
    holdChop = false;
    holdPrep = false;
    dragStart = null;
    prepDrag = null;
    autoChop = false;
  }
  function resize(w, h) { W = w; H = h; }

  function onDown(x, y) {
    if (M().id === 'chop') {
      dragStart = { x, y, y0: y, moved: false };
      if (!autoChop) knifeProg = 0.08;
    } else {
      prepDrag = { x0: x, y0: y, fired: false };
      doOnePrepStep(x, y);
      prepDrag.fired = true;
    }
  }

  function onMove(x, y) {
    if (M().id === 'chop') {
      if (!dragStart || autoChop) return;
      const dy = y - dragStart.y0;
      if (Math.abs(dy) > 10) dragStart.moved = true;
      if (dy > 0) {
        knifeProg = Math.min(1, 0.08 + dy / 145);
        if (knifeProg >= 0.84) { autoChop = true; dragStart = null; }
      }
    } else if (prepDrag) {
      if (Math.hypot(x - prepDrag.x0, y - prepDrag.y0) > 36) {
        prepDrag.x0 = x; prepDrag.y0 = y;
        doOnePrepStep(x, y);
      }
    }
  }

  function onUp() {
    if (M().id === 'chop' && dragStart) {
      if (!dragStart.moved || knifeProg > 0.28) triggerChop();
      else knifeProg = 0;
      dragStart = null;
    }
    prepDrag = null;
  }

  function onHold(act, isDown) {
    if (act === 'chop') {
      holdChop = !!isDown;
      if (isDown) { holdTimer = 0; triggerChop(); }
    } else if (act === 'prep') {
      holdPrep = !!isDown;
      if (isDown) { holdPrepTimer = 0; doOnePrepStep(); }
    }
  }

  function update(dt) {
    clock += dt;
    if (M().id === 'chop') {
      const th = TH();
      if (autoChop) {
        knifeProg += dt * th.chopSpd;
        if (knifeProg >= 1) {
          knifeProg = 1; autoChop = false;
          completeChopSlice();
          const delay = holdChop ? 16 : 75;
          addTimer(() => { if (!dragStart && !autoChop) knifeProg = 0; }, delay);
        }
      } else if (holdChop && remFrac > 0.015) {
        holdTimer += dt;
        if (holdTimer >= th.holdCd) {
          holdTimer = 0;
          triggerChop();
        }
      } else if (!dragStart && knifeProg > 0) {
        knifeProg = Math.max(0, knifeProg - dt * 6.5);
      }

      for (const s of slices) {
        if (!s.rest) {
          s.x += (s.tx - s.x) * Math.min(1, dt * 11);
          s.y += (s.ty - s.y) * Math.min(1, dt * 9) + s.vy * 0.42;
          s.vy += 0.28;
          if (Math.abs(s.x - s.tx) < 1.2 && s.y >= s.ty - 2) {
            s.x = s.tx; s.y = s.ty; s.rest = true;
          }
        }
      }
      for (let i = droplets.length - 1; i >= 0; i--) {
        const d = droplets[i];
        d.x += d.vx; d.y += d.vy; d.vy += 0.24; d.life -= dt * 1.9;
        if (d.life <= 0) droplets.splice(i, 1);
      }
    } else {
      if (holdPrep) {
        holdPrepTimer += dt;
        const cd = prepIdx === 2 ? 0.16 : 0.26;
        if (holdPrepTimer >= cd) {
          holdPrepTimer = 0;
          doOnePrepStep();
        }
      }
      for (let i = flyingBits.length - 1; i >= 0; i--) {
        const b = flyingBits[i];
        b.x += b.vx; b.y += b.vy; b.vy += 0.22; b.rot += b.vr; b.life -= dt * 1.45;
        if (b.life <= 0) flyingBits.splice(i, 1);
      }
    }
  }

  // ---------- 公共背景：温暖阳光橡木厨房料理台 + 窗光斜射柔晕 ----------
  function drawKitchenBackdrop(ctx) {
    const bg = ctx.createLinearGradient(0, 0, W * 0.65, H);
    bg.addColorStop(0.00, '#FAF3E6');
    bg.addColorStop(0.42, '#EFE2CE');
    bg.addColorStop(1.00, '#DCC6A8');
    ctx.fillStyle = bg;
    ctx.fillRect(0, -24, W, H + 104);

    // 柔和天然白橡木台面拼接条与细腻木纹纤维
    ctx.save();
    for (let px = 0; px < W; px += 96) {
      ctx.strokeStyle = 'rgba(138, 102, 66, 0.08)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(142, 104, 68, 0.055)';
    ctx.lineWidth = 1.0;
    for (let y = 14; y < H; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(W * 0.35, y + Math.sin(y * 0.05) * 5, W * 0.7, y - Math.cos(y * 0.04) * 5, W, y + 2);
      ctx.stroke();
    }
    // 晨间斜射窗格日光束（自然摄影高级感）
    const sunG = ctx.createRadialGradient(W * 0.18, H * 0.12, 12, W * 0.25, H * 0.22, W * 0.85);
    sunG.addColorStop(0, 'rgba(255, 252, 240, 0.56)');
    sunG.addColorStop(0.5, 'rgba(255, 248, 232, 0.16)');
    sunG.addColorStop(1, 'rgba(255, 244, 224, 0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(0, -24, W, H + 104);
    ctx.restore();
  }

  // ---------- 辅助绘制：写实蔬菜横截面（带薄厚透光效果！） ----------
  function drawVeggieCross(ctx, x, y, vegId, rad, alpha = 1, isThin = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;

    if (vegId === 'cucumber') {
      // 脆绿外皮 + 清透淡绿果肉 + 晶莹三室白籽心 + 辐射状水光筋络
      ctx.fillStyle = '#1B5E20';
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();
      const fg = ctx.createRadialGradient(-rad * 0.15, -rad * 0.15, 2, 0, 0, rad * 0.90);
      fg.addColorStop(0, '#D7F7C8'); fg.addColorStop(0.62, '#E9FBE0'); fg.addColorStop(1, '#BCE8AF');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(0, 0, rad * 0.89, 0, Math.PI * 2); ctx.fill();
      // 水润内瓤三角囊室
      const cg = ctx.createRadialGradient(0, 0, 1, 0, 0, rad * 0.58);
      cg.addColorStop(0, 'rgba(176, 234, 152, 0.92)');
      cg.addColorStop(1, 'rgba(218, 248, 204, 0.55)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(0, 0, rad * 0.56, 0, Math.PI * 2); ctx.fill();
      // 三瓣晶莹白嫩黄瓜籽
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 - Math.PI * 0.5;
        ctx.strokeStyle = 'rgba(134, 198, 118, 0.42)'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * rad * 0.52, Math.sin(a) * rad * 0.52); ctx.stroke();
        for (let s = -1; s <= 1; s += 2) {
          ctx.save();
          ctx.rotate(a + s * 0.28);
          ctx.fillStyle = '#FFFDF4';
          ctx.beginPath(); ctx.ellipse(rad * 0.29, 0, rad * 0.15, rad * 0.068, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(176, 224, 156, 0.65)'; ctx.lineWidth = 0.7; ctx.stroke();
          ctx.restore();
        }
      }
    } else if (vegId === 'carrot') {
      // 橙红脆外皮 + 形成层星芒亮环 + 浅橘甜髓心
      ctx.fillStyle = '#C2410C';
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();
      const fg = ctx.createRadialGradient(-rad * 0.12, -rad * 0.12, 2, 0, 0, rad * 0.94);
      fg.addColorStop(0.00, '#FFEDD5');
      fg.addColorStop(0.38, '#FDBA74');
      fg.addColorStop(0.46, '#EA580C');
      fg.addColorStop(0.55, '#FB923C');
      fg.addColorStop(1.00, '#EA580C');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(0, 0, rad * 0.94, 0, Math.PI * 2); ctx.fill();
      // 细腻放射状胡萝卜纤维线
      ctx.strokeStyle = 'rgba(255, 245, 230, 0.34)'; ctx.lineWidth = 0.9;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rad * 0.44, Math.sin(a) * rad * 0.44);
        ctx.lineTo(Math.cos(a) * rad * 0.88, Math.sin(a) * rad * 0.88);
        ctx.stroke();
      }
    } else if (vegId === 'lotus') {
      // 九孔白嫩莲藕：浅棕脆皮 + 丝缎奶白藕肉 + 立体凹陷九孔梅花（蝉翼极薄时藕孔微透木板暖光！）
      ctx.fillStyle = '#B88D66';
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();
      const lg = ctx.createRadialGradient(-rad * 0.22, -rad * 0.22, 2, 0, 0, rad * 0.94);
      lg.addColorStop(0.00, '#FFFFFF');
      lg.addColorStop(0.65, '#FBF3E6');
      lg.addColorStop(0.92, '#E9D8C2');
      lg.addColorStop(1.00, '#D4BA9B');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(0, 0, rad * 0.94, 0, Math.PI * 2); ctx.fill();

      // 中心小孔
      ctx.fillStyle = isThin ? 'rgba(180, 140, 96, 0.55)' : '#94704D';
      ctx.beginPath(); ctx.arc(0, 0, rad * 0.085, 0, Math.PI * 2); ctx.fill();
      // 外圈 9 个水滴状对称梅花藕孔（带深孔壁立体渐变！）
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * Math.PI * 2 - 0.15;
        const hrX = rad * (k % 2 === 0 ? 0.145 : 0.125);
        const hrY = rad * (k % 2 === 0 ? 0.105 : 0.092);
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = '#C7A987';
        ctx.beginPath(); ctx.ellipse(rad * 0.50, 0, hrX * 1.12, hrY * 1.12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = isThin ? 'rgba(196, 156, 108, 0.72)' : '#6C4E34';
        ctx.beginPath(); ctx.ellipse(rad * 0.50 - 0.8, -0.4, hrX * 0.86, hrY * 0.84, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else {
      // 紫皮洋葱：清晰 6 层紫白水润同心脆环 + 鲜紫薄膜边
      for (let k = 6; k >= 1; k--) {
        const rr = rad * (k / 6);
        const ringG = ctx.createRadialGradient(-rr * 0.15, -rr * 0.15, rr * 0.1, 0, 0, rr);
        if (k === 6) {
          ringG.addColorStop(0, '#9D174D'); ringG.addColorStop(1, '#581C4F');
        } else if (k % 2 === 0) {
          ringG.addColorStop(0, '#FFFFFF'); ringG.addColorStop(1, '#F5E6FA');
        } else {
          ringG.addColorStop(0, '#F0ABFC'); ringG.addColorStop(1, '#A21CAF');
        }
        ctx.fillStyle = ringG;
        ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(112, 26, 117, 0.42)';
        ctx.lineWidth = isThin ? 1.1 : 1.7;
        ctx.stroke();
      }
    }

    // 切面水润高光弧（薄片透光更柔和！）
    ctx.fillStyle = isThin ? 'rgba(255, 255, 255, 0.34)' : 'rgba(255, 255, 255, 0.26)';
    ctx.beginPath();
    ctx.ellipse(-rad * 0.26, -rad * 0.28, rad * 0.30, rad * 0.13, -0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---------- 真实 3D 圆柱侧壁切片渲染器（厚块 22px 圆柱块 vs 中片 11px vs 薄片 4.2px vs 蝉翼 1.3px 透光薄片！） ----------
  function drawVeggieSlice3D(ctx, s, sv) {
    const dist = Math.abs(s.ratio - 0.5) * 2;
    const cr = sv.ry * (sv.id === 'onion'
      ? Math.sqrt(Math.max(0.32, 1 - dist * dist * 0.72))
      : (sv.id === 'carrot' ? (0.62 + (1 - s.ratio) * 0.34) : 0.92));

    const faceSx = 0.44;
    const rxFace = cr * faceSx;
    const ryFace = cr * 0.88;
    const dPx = s.thickPx; // 真正决定视觉厚薄的 3D 挤出侧壁深度！
    const isWafer = s.tierIdx === 3;
    const isThin = s.tierIdx >= 2;

    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.rot);

    // 1. 落地柔和阴影（厚度越厚，影子越宽实；蝉翼薄片几乎贴板轻影！）
    ctx.fillStyle = isWafer ? 'rgba(64, 40, 20, 0.08)' : 'rgba(56, 34, 16, 0.20)';
    ctx.beginPath();
    ctx.ellipse(-dPx * 0.45 + 2, ryFace + 2.5, rxFace + dPx * 0.58, isWafer ? 4.2 : 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. 真实 3D 挤出外皮圆柱侧壁（从背面 -dPx 延伸到正面 0，一眼看出 8mm 厚块 vs 4mm 中片 vs 2mm 薄片！）
    if (dPx > 1.8) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, s.alpha + 0.06);
      const sideG = ctx.createLinearGradient(0, -ryFace, 0, ryFace);
      sideG.addColorStop(0.00, sv.skinTop);
      sideG.addColorStop(0.32, sv.skinMid);
      sideG.addColorStop(0.80, sv.skinBot);
      sideG.addColorStop(1.00, sv.skinDeep);
      ctx.fillStyle = sideG;

      // 圆柱侧面轮廓（左半椭圆后缘 + 上下母线 + 右半椭圆前缘）
      ctx.beginPath();
      ctx.ellipse(-dPx, 0, rxFace, ryFace, 0, Math.PI * 0.5, Math.PI * 1.5);
      ctx.lineTo(0, -ryFace);
      ctx.ellipse(0, 0, rxFace, ryFace, 0, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();

      // 侧壁真实表皮质感细节（厚块与中片清晰可见外皮斑点/棱纹！）
      if (dPx >= 7) {
        if (sv.id === 'cucumber') {
          ctx.fillStyle = 'rgba(220, 252, 231, 0.42)';
          ctx.beginPath(); ctx.arc(-dPx * 0.5, -ryFace * 0.35, 1.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(-dPx * 0.35, ryFace * 0.25, 1.3, 0, Math.PI * 2); ctx.fill();
        } else if (sv.id === 'lotus') {
          ctx.fillStyle = 'rgba(128, 86, 52, 0.24)';
          ctx.beginPath(); ctx.ellipse(-dPx * 0.48, -ryFace * 0.2, 2.4, 1.1, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(-dPx * 0.62, ryFace * 0.3, 2.0, 1.0, 0, 0, Math.PI * 2); ctx.fill();
        } else if (sv.id === 'carrot') {
          ctx.strokeStyle = 'rgba(146, 50, 14, 0.32)'; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(-dPx * 0.5, -ryFace * 0.55); ctx.lineTo(-dPx * 0.5, ryFace * 0.55); ctx.stroke();
        }
        // 厚块顶面柔和外皮反光带
        ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
        ctx.fillRect(-dPx, -ryFace * 0.72, dPx, ryFace * 0.28);
      }

      // 切口边缘柔和受光倒角线
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(-dPx, 0, rxFace, ryFace, 0, Math.PI * 0.55, Math.PI * 1.45);
      ctx.stroke();
      ctx.restore();
    }

    // 3. 正面写实蔬菜切面（蝉翼极薄加入自然微卷波形 + 透光轻盈质感！）
    ctx.save();
    if (isWafer) {
      // 蝉翼极薄：极轻柔的薄片微卷斜切变形，透出底下木板与前一片的影子！
      ctx.transform(1, Math.sin(s.seed) * 0.08, -0.10, 1, 0, 0);
    }
    ctx.scale(faceSx, 0.88);
    drawVeggieCross(ctx, 0, 0, sv.id, cr, s.alpha, isThin);
    // 蝉翼透光薄边亮环
    if (isWafer) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, cr - 1, -2.2, 0.4); ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  // ---------- 辅助绘制：切菜桧木大砧板、青瓷小碗与日式锻打黑打菜切包丁 ----------
  function drawChopScene(ctx) {
    const v = V(), th = TH();
    const cx = W * 0.5, cy = H * 0.48;

    drawKitchenBackdrop(ctx);

    // 1. 顶部清晰刀工薄厚状态药丸（下移至 y=134，绝不与顶部 Toast 重叠）
    ctx.save();
    const pillTxt = `${v.full} · ${th.label} · 已切 ${cutCount} 片`;
    ctx.font = '700 11.5px -apple-system, "PingFang SC", sans-serif';
    const tw = ctx.measureText(pillTxt).width + 28;
    ctx.fillStyle = 'rgba(255, 252, 246, 0.92)';
    ctx.beginPath(); ctx.roundRect(cx - tw * 0.5, 134, tw, 26, 13); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#44403C'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(pillTxt, cx, 147);
    ctx.restore();

    // 2. 写实厚重日式桧木拼板砧板（深木切面厚边 + 多条拼接天然木色 + 凹刻导汁槽 + 晶莹水珠！）
    const bw = Math.min(W - 22, 364), bh = 232;
    const bx = cx - bw * 0.5, by = cy - 72;
    ctx.save();
    // 砧板落地柔和厚影
    ctx.fillStyle = 'rgba(58, 36, 18, 0.22)';
    ctx.beginPath(); ctx.roundRect(bx + 3, by + 18, bw, bh, 22); ctx.fill();
    // 砧板 13px 厚实底切边（带深浅端木纹）
    const edgeG = ctx.createLinearGradient(bx, by + bh - 6, bx, by + bh + 14);
    edgeG.addColorStop(0, '#AD7A46'); edgeG.addColorStop(0.55, '#8A5C30'); edgeG.addColorStop(1, '#68421E');
    ctx.fillStyle = edgeG;
    ctx.beginPath(); ctx.roundRect(bx, by + 11, bw, bh, 20); ctx.fill();

    // 砧板主体木面
    const boardG = ctx.createLinearGradient(bx, by, bx + bw * 0.2, by + bh);
    boardG.addColorStop(0.00, '#F5DEC0');
    boardG.addColorStop(0.48, '#E4C090');
    boardG.addColorStop(1.00, '#CCA06C');
    ctx.fillStyle = boardG;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 20); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 20); ctx.clip();
    // 天然拼板条明暗色差（5 条拼接实木板，告别单调纯色矩形！）
    const stripCols = ['rgba(255,244,224,0.16)', 'rgba(138,88,42,0.06)', 'rgba(255,248,234,0.12)', 'rgba(120,74,32,0.07)', 'rgba(255,242,218,0.10)'];
    const stripH = bh / 5;
    for (let s = 0; s < 5; s++) {
      ctx.fillStyle = stripCols[s];
      ctx.fillRect(bx, by + s * stripH, bw, stripH);
      ctx.strokeStyle = 'rgba(116, 72, 34, 0.14)'; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(bx, by + s * stripH); ctx.lineTo(bx + bw, by + s * stripH); ctx.stroke();
    }
    // 有机细木纹年轮线条
    ctx.strokeStyle = 'rgba(128, 82, 38, 0.12)'; ctx.lineWidth = 1.25;
    for (let i = 0; i < 18; i++) {
      const gy = by + 8 + i * 13;
      ctx.beginPath();
      ctx.moveTo(bx, gy);
      ctx.bezierCurveTo(bx + bw * 0.32, gy + Math.sin(i * 1.3) * 6, bx + bw * 0.68, gy - Math.cos(i * 1.1) * 6, bx + bw, gy);
      ctx.stroke();
    }
    // 凹刻导汁槽（左上深暗内壁 + 右下受光木沿，立体感拉满！）
    ctx.strokeStyle = 'rgba(104, 62, 26, 0.30)'; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.roundRect(bx + 12, by + 12, bw - 24, bh - 24, 13); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 246, 230, 0.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(bx + 13.5, by + 13.5, bw - 24, bh - 24, 13); ctx.stroke();
    // 砧板中央淡淡的厨师切菜岁月刀痕
    ctx.strokeStyle = 'rgba(112, 70, 34, 0.10)'; ctx.lineWidth = 0.9;
    for (let k = -4; k <= 4; k++) {
      ctx.beginPath();
      ctx.moveTo(cx + 16 + k * 7, cy - 38 + Math.abs(k) * 3);
      ctx.lineTo(cx + 22 + k * 7, cy + 52 - Math.abs(k) * 2);
      ctx.stroke();
    }
    // 砧板边角点缀几颗晶莹水珠
    for (const dp of BOARD_DROPS) {
      const dx = cx + dp.ux * bw, dy = cy + dp.uy * bh + 38;
      ctx.fillStyle = 'rgba(100, 68, 36, 0.14)';
      ctx.beginPath(); ctx.arc(dx + 0.8, dy + 1.2, dp.r, 0, Math.PI * 2); ctx.fill();
      const dg = ctx.createRadialGradient(dx - dp.r * 0.35, dy - dp.r * 0.35, 0.3, dx, dy, dp.r);
      dg.addColorStop(0, 'rgba(255,255,255,0.92)'); dg.addColorStop(0.6, 'rgba(230,248,255,0.45)'); dg.addColorStop(1, 'rgba(140,180,195,0.22)');
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.arc(dx, dy, dp.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // 砧板顶沿亮高光
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.72)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(bx + 1, by + 1, bw - 2, bh - 2, 19); ctx.stroke();
    ctx.restore();

    // 4. 待切 3D 写实蔬菜本体（刀口略偏左，为右侧切落蔬菜片留出宽敞自然的散落空间！）
    const cutX = cx - 8;
    const eatenRatio = 1 - remFrac;
    const vegW = v.rx * 2;
    const vegBodyCx = cutX - v.rx + eatenRatio * vegW;
    const vegCy = cy + 12;

    if (remFrac > 0.015) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, cutX, H); ctx.clip();

      // 落地柔和暖影
      ctx.fillStyle = 'rgba(54, 32, 14, 0.26)';
      ctx.beginPath(); ctx.ellipse(vegBodyCx, vegCy + v.ry + 4, v.rx * 0.96, 12, 0, 0, Math.PI * 2); ctx.fill();

      // 立体受光渐变表皮
      const vg = ctx.createLinearGradient(0, vegCy - v.ry, 0, vegCy + v.ry);
      vg.addColorStop(0.00, v.skinTop);
      vg.addColorStop(0.30, v.skinMid);
      vg.addColorStop(0.78, v.skinBot);
      vg.addColorStop(1.00, v.skinDeep);
      ctx.fillStyle = vg;

      if (v.id === 'onion') {
        // 写实饱满紫洋葱球 + 左侧金色根蒂须根 + 丝绸纵纹
        ctx.beginPath(); ctx.ellipse(vegBodyCx, vegCy, v.rx, v.ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 224, 248, 0.28)'; ctx.lineWidth = 1.3;
        for (let k = -4; k <= 4; k++) {
          ctx.beginPath();
          ctx.moveTo(vegBodyCx - v.rx, vegCy);
          ctx.quadraticCurveTo(vegBodyCx, vegCy + k * 18, vegBodyCx + v.rx, vegCy);
          ctx.stroke();
        }
        // 洋葱左侧浅棕须根簇
        ctx.strokeStyle = '#C4A47C'; ctx.lineWidth = 1.2;
        for (let r = -3; r <= 3; r++) {
          ctx.beginPath();
          ctx.moveTo(vegBodyCx - v.rx + 2, vegCy + r * 3);
          ctx.quadraticCurveTo(vegBodyCx - v.rx - 10, vegCy + r * 6, vegBodyCx - v.rx - 17, vegCy + r * 8 + (r % 2) * 3);
          ctx.stroke();
        }
      } else if (v.id === 'carrot') {
        // 渐细胡萝卜 + 清晰横环根纹 + 丰茂羽状翠绿胡萝卜缨
        ctx.beginPath();
        ctx.moveTo(vegBodyCx - v.rx, vegCy - v.ry * 0.96);
        ctx.quadraticCurveTo(vegBodyCx, vegCy - v.ry, vegBodyCx + v.rx, vegCy - v.ry * 0.40);
        ctx.arc(vegBodyCx + v.rx, vegCy, v.ry * 0.40, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.quadraticCurveTo(vegBodyCx, vegCy + v.ry, vegBodyCx - v.rx, vegCy + v.ry * 0.96);
        ctx.arc(vegBodyCx - v.rx, vegCy, v.ry * 0.96, Math.PI * 0.5, -Math.PI * 0.5);
        ctx.closePath(); ctx.fill();
        // 胡萝卜表面深浅自然横沟纹
        ctx.strokeStyle = 'rgba(130, 42, 12, 0.36)'; ctx.lineWidth = 1.3;
        for (let hx = vegBodyCx - v.rx + 14; hx < vegBodyCx + v.rx - 10; hx += 15) {
          const halfH = 12 + Math.sin(hx * 0.25) * 6;
          ctx.beginPath(); ctx.moveTo(hx, vegCy - halfH); ctx.quadraticCurveTo(hx + 2, vegCy, hx, vegCy + halfH); ctx.stroke();
        }
        // 丰茂羽状胡萝卜绿叶簇
        ctx.strokeStyle = '#15803D'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
        [-14, -5, 4, 13].forEach((oy, idx) => {
          ctx.beginPath();
          ctx.moveTo(vegBodyCx - v.rx, vegCy + oy * 0.45);
          ctx.quadraticCurveTo(vegBodyCx - v.rx - 20, vegCy + oy * 1.3, vegBodyCx - v.rx - 36 - (idx % 2) * 6, vegCy + oy * 1.8);
          ctx.stroke();
          ctx.fillStyle = '#22C55E';
          ctx.beginPath(); ctx.ellipse(vegBodyCx - v.rx - 30, vegCy + oy * 1.5, 7, 3.2, oy * 0.04, 0, Math.PI * 2); ctx.fill();
        });
      } else if (v.id === 'cucumber') {
        // 写实青黄瓜：自然微弧长柱 + 纵棱 + 立体微凸黄瓜刺瘤 + 左侧翠绿瓜蒂
        ctx.beginPath(); ctx.roundRect(vegBodyCx - v.rx, vegCy - v.ry, vegW, v.ry * 2, v.ry * 0.92); ctx.fill();
        // 柔和纵棱光带
        ctx.strokeStyle = 'rgba(187, 247, 208, 0.24)'; ctx.lineWidth = 2.4;
        for (let ry = -18; ry <= 18; ry += 12) {
          ctx.beginPath(); ctx.moveTo(vegBodyCx - v.rx + 14, vegCy + ry); ctx.lineTo(vegBodyCx + v.rx - 14, vegCy + ry); ctx.stroke();
        }
        // 立体带微影的黄瓜刺瘤
        for (let k = 0; k < 28; k++) {
          const px = vegBodyCx - v.rx + 16 + (k * 17) % (vegW - 32);
          const py = vegCy - v.ry * 0.66 + ((k * 23) % Math.round(v.ry * 1.32));
          ctx.fillStyle = 'rgba(12, 46, 18, 0.45)';
          ctx.beginPath(); ctx.arc(px + 1, py + 1.2, 2.0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#86EFAC';
          ctx.beginPath(); ctx.arc(px, py, 1.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFDF5';
          ctx.beginPath(); ctx.arc(px - 0.4, py - 0.5, 0.65, 0, Math.PI * 2); ctx.fill();
        }
        // 左侧短瓜蒂
        ctx.strokeStyle = '#3F6212'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(vegBodyCx - v.rx + 2, vegCy); ctx.quadraticCurveTo(vegBodyCx - v.rx - 10, vegCy - 4, vegBodyCx - v.rx - 16, vegCy - 10); ctx.stroke();
      } else {
        // 写实九孔白嫩莲藕：饱满纺锤藕节 + 左侧收口木质藕节环 + 真实自然浅褐斑纹与细毛孔！
        ctx.beginPath();
        ctx.moveTo(vegBodyCx - v.rx + 10, vegCy - v.ry * 0.62);
        ctx.bezierCurveTo(vegBodyCx - v.rx * 0.45, vegCy - v.ry * 1.06, vegBodyCx + v.rx * 0.55, vegCy - v.ry * 1.04, vegBodyCx + v.rx, vegCy - v.ry * 0.86);
        ctx.lineTo(vegBodyCx + v.rx, vegCy + v.ry * 0.86);
        ctx.bezierCurveTo(vegBodyCx + v.rx * 0.55, vegCy + v.ry * 1.04, vegBodyCx - v.rx * 0.45, vegCy + v.ry * 1.06, vegBodyCx - v.rx + 10, vegCy + v.ry * 0.62);
        ctx.quadraticCurveTo(vegBodyCx - v.rx - 6, vegCy, vegBodyCx - v.rx + 10, vegCy - v.ry * 0.62);
        ctx.closePath();
        ctx.fill();
        // 左侧自然收口深褐藕节纹
        ctx.strokeStyle = 'rgba(110, 74, 44, 0.55)'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(vegBodyCx - v.rx + 9, vegCy - v.ry * 0.56); ctx.quadraticCurveTo(vegBodyCx - v.rx + 15, vegCy, vegBodyCx - v.rx + 9, vegCy + v.ry * 0.56); ctx.stroke();
        // 细腻藕皮自然微斑与淡棕纵纹
        ctx.fillStyle = 'rgba(128, 86, 52, 0.22)';
        for (let k = 0; k < 24; k++) {
          const px = vegBodyCx - v.rx + 22 + (k * 19) % (vegW - 34);
          const py = vegCy - v.ry * 0.62 + ((k * 17) % Math.round(v.ry * 1.24));
          ctx.beginPath(); ctx.ellipse(px, py, 3.4, 1.3, 0.12, 0, Math.PI * 2); ctx.fill();
        }
      }

      // 顶部柔和自然受光高光带
      ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
      ctx.beginPath(); ctx.ellipse(vegBodyCx, vegCy - v.ry * 0.52, v.rx * 0.78, v.ry * 0.18, 0, 0, Math.PI * 2); ctx.fill();

      // 真实刀距参考刻线（按当前所选厚度 stepFrac 实时加密/放宽，一眼看出下一刀厚薄！）
      const stepPx = vegW * th.stepFrac;
      const previewN = Math.min(Math.ceil(remFrac / th.stepFrac), thinIdx >= 2 ? 12 : 7);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.lineWidth = thinIdx >= 3 ? 0.8 : 1.15;
      ctx.setLineDash([3, 3]);
      for (let k = 1; k <= previewN; k++) {
        const gx = cutX - k * stepPx;
        if (gx < vegBodyCx - v.rx + 6) break;
        ctx.beginPath(); ctx.moveTo(gx, vegCy - v.ry + 4); ctx.lineTo(gx, vegCy + v.ry - 4); ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();

      // 暴露在刀口左侧的新鲜 3D 蔬菜横截面
      if (cutCount > 0) {
        const dist = Math.abs(eatenRatio - 0.5) * 2;
        const cr = v.ry * (v.id === 'onion'
          ? Math.sqrt(Math.max(0.28, 1 - dist * dist * 0.74))
          : (v.id === 'carrot' ? (0.62 + remFrac * 0.34) : 0.94));
        ctx.save();
        ctx.translate(cutX, vegCy);
        ctx.scale(0.44, 0.90);
        drawVeggieCross(ctx, 0, 0, v.id, cr, 1, false);
        ctx.restore();
      }
    }

    // 5. 切下后按真实 3D 厚度排布在砧板右侧的蔬菜片！（从左往右/从后往前绘制，立体叠压超真实！）
    for (let i = slices.length - 1; i >= 0; i--) {
      const s = slices[i];
      const sv = VEGGIES.find(x => x.id === s.vegId) || v;
      drawVeggieSlice3D(ctx, s, sv);
    }

    // 6. 清脆汁水飞溅微珠
    for (const d of droplets) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, d.life);
      ctx.fillStyle = d.col;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 7. 经典高颜值「日式三德/主厨菜刀」（斜握横向拉丝钢刃 + 优雅大马士革水波纹 + 右侧胡桃木双铆钉握柄，彻底告别奇怪的铲刀感！）
    const bladeY = vegCy - 72 + knifeProg * 92;
    const knifeTilt = -0.16 + knifeProg * 0.14; // 切下时自然前压贴平砧板！
    ctx.save();
    // 菜刀投射在砧板上的柔和斜长影
    ctx.fillStyle = 'rgba(48, 28, 14, 0.15)';
    ctx.beginPath();
    ctx.ellipse(cutX + 26, vegCy + v.ry + 10, 44, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cutX, bladeY);
    ctx.rotate(knifeTilt);

    // 宽阔修长三德主厨刀身（从刀尖 -34 延伸至刀跟 +64，刀背微弯羊蹄尖，锋利镜面开刃！）
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-30, 14); // 刀尖锋口
    ctx.quadraticCurveTo(-24, -18, 6, -24); // 三德标志性羊蹄圆弧刀背
    ctx.lineTo(66, -24);
    ctx.lineTo(64, 16); // 刀跟
    ctx.quadraticCurveTo(18, 20, -30, 14); // 微弧利刃底线
    ctx.closePath();

    const steelG = ctx.createLinearGradient(0, -25, 0, 20);
    steelG.addColorStop(0.00, '#94A3B8');
    steelG.addColorStop(0.18, '#E2E8F0');
    steelG.addColorStop(0.45, '#CBD5E1');
    steelG.addColorStop(0.76, '#94A3B8');
    steelG.addColorStop(0.88, '#F8FAFC'); // 镜面磨锋刃带
    steelG.addColorStop(1.00, '#FFFFFF');
    ctx.fillStyle = steelG;
    ctx.fill();
    ctx.clip();

    // 细腻优雅的大马士革流动水波钢纹
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.22)'; ctx.lineWidth = 1.1;
    for (let w = 0; w < 5; w++) {
      const wy = -16 + w * 6.5;
      ctx.beginPath();
      ctx.moveTo(-32, wy);
      ctx.bezierCurveTo(-6, wy + (w % 2 ? 4 : -4), 28, wy - (w % 2 ? 4 : -4), 68, wy + 1);
      ctx.stroke();
    }
    // 刀身斜向柔和金属扫光
    const sheenG = ctx.createLinearGradient(-10, -26, 40, 22);
    sheenG.addColorStop(0, 'rgba(255,255,255,0)');
    sheenG.addColorStop(0.5, 'rgba(255,255,255,0.42)');
    sheenG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheenG;
    ctx.fillRect(-32, -26, 100, 48);
    ctx.restore();

    // 锋利高光刃口与金属轮廓
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-29, 14); ctx.quadraticCurveTo(18, 20, 63, 16); ctx.stroke();
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.34)'; ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-30, 14); ctx.quadraticCurveTo(-24, -18, 6, -24); ctx.lineTo(66, -24); ctx.lineTo(64, 16); ctx.quadraticCurveTo(18, 20, -30, 14);
    ctx.stroke();

    // 拉丝黄铜锻造口轮（刀颈衔接处）
    const bolG = ctx.createLinearGradient(64, -24, 64, -4);
    bolG.addColorStop(0, '#FEF08A'); bolG.addColorStop(0.45, '#CA8A04'); bolG.addColorStop(1, '#713F12');
    ctx.fillStyle = bolG;
    ctx.beginPath(); ctx.roundRect(64, -24, 14, 21, 3); ctx.fill();

    // 右侧自然延伸的深胡桃木主厨握柄（带两颗精致黄铜铆钉！）
    const hG = ctx.createLinearGradient(76, -25, 76, -3);
    hG.addColorStop(0.00, '#5A3118');
    hG.addColorStop(0.32, '#9A5F34');
    hG.addColorStop(0.72, '#5C3116');
    hG.addColorStop(1.00, '#2D1508');
    ctx.fillStyle = hG;
    ctx.beginPath();
    ctx.moveTo(77, -23);
    ctx.lineTo(136, -25);
    ctx.quadraticCurveTo(146, -24, 145, -13);
    ctx.quadraticCurveTo(145, -3, 134, -3);
    ctx.lineTo(77, -5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 232, 200, 0.25)'; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.moveTo(80, -20); ctx.lineTo(136, -21); ctx.stroke();
    // 两颗拉丝黄铜柄铆钉
    [98, 122].forEach(rx => {
      ctx.fillStyle = '#FDE047';
      ctx.beginPath(); ctx.arc(rx, -14, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(72, 42, 16, 0.55)'; ctx.lineWidth = 0.8; ctx.stroke();
    });
    ctx.restore();

    // 刀口旁清晰的毫米刀距卡尺小标（8.0mm / 4.0mm / 2.0mm / 0.8mm）
    ctx.save();
    const gx = cutX - 36, gy = vegCy - v.ry - 20;
    ctx.fillStyle = 'rgba(44, 34, 24, 0.76)';
    ctx.beginPath(); ctx.roundRect(gx - 22, gy - 9, 44, 18, 9); ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    ctx.font = '700 10px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(th.mm, gx, gy);
    ctx.restore();
  }

  // ---------- 辅助绘制：写实单根弯曲四季豆（带自然豆粒鼓包、弯钩蒂头、老豆筋与剖面！） ----------
  function drawRealisticBeanPod(ctx, cx, cy, segsLeft, showTopStr, showBotStr, scale = 1, alpha = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    const fullLen = 212;
    const curLen = fullLen * (segsLeft / 4);
    const x0 = -curLen * 0.5;
    const x1 = curLen * 0.5;
    const bendY = -12; // 自然温和弓背弧度，彻底告别死板直胶囊！

    // 构造上下柔和起伏（每个豆粒位置微微鼓起）的有机豆荚轮廓
    const samples = 24;
    const topPts = [];
    const botPts = [];
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const px = x0 + u * curLen;
      const arc = Math.sin(u * Math.PI) * bendY;
      // 沿豆荚长度的天然豆粒微鼓
      const seedWave = Math.sin(u * segsLeft * Math.PI) * 2.4;
      // 左右两端自然收尖（右端若已掰断则呈平直断口！）
      const leftTaper = Math.min(1, u * 5.2);
      const rightTaper = segsLeft === 4 ? Math.min(1, (1 - u) * 5.2) : 1;
      const halfH = (11.5 + Math.abs(seedWave)) * (0.45 + 0.55 * leftTaper * rightTaper);
      topPts.push([px, arc - halfH]);
      botPts.push([px, arc + halfH]);
    }

    // 1. 柔和落地影
    ctx.save();
    ctx.shadowColor = 'rgba(42, 56, 22, 0.28)';
    ctx.shadowBlur = 12; ctx.shadowOffsetY = 7;

    ctx.beginPath();
    ctx.moveTo(topPts[0][0], topPts[0][1]);
    for (let i = 1; i <= samples; i++) ctx.lineTo(topPts[i][0], topPts[i][1]);
    for (let i = samples; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1]);
    ctx.closePath();

    const podG = ctx.createLinearGradient(0, -24, 0, 18);
    podG.addColorStop(0.00, '#9AD96B');
    podG.addColorStop(0.28, '#4CA83A');
    podG.addColorStop(0.76, '#267226');
    podG.addColorStop(1.00, '#16461A');
    ctx.fillStyle = podG;
    ctx.fill();
    ctx.restore();

    // 2. 豆荚表面哑光蜡质反光与豆粒立体微鼓高光
    for (let s = 0; s < segsLeft; s++) {
      const u = (s + 0.5) / segsLeft;
      const sx = x0 + u * curLen;
      const sy = Math.sin(u * Math.PI) * bendY;
      const bumpG = ctx.createRadialGradient(sx - 3, sy - 6, 1, sx, sy - 2, 16);
      bumpG.addColorStop(0, 'rgba(220, 252, 200, 0.44)');
      bumpG.addColorStop(1, 'rgba(220, 252, 200, 0)');
      ctx.fillStyle = bumpG;
      ctx.beginPath(); ctx.ellipse(sx, sy - 2, 16, 7.5, -0.05, 0, Math.PI * 2); ctx.fill();
    }

    // 3. 左侧自然弯曲花萼与短豆蒂（四季豆最真实的植物辨识特征！）
    ctx.strokeStyle = '#3F6212'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0 + 2, 0);
    ctx.quadraticCurveTo(x0 - 11, -3, x0 - 16, -11);
    ctx.stroke();
    ctx.fillStyle = '#65A30D';
    ctx.beginPath(); ctx.ellipse(x0 + 2, -1, 4.5, 6.2, 0.2, 0, Math.PI * 2); ctx.fill();

    // 右端：未掰断时画微翘小豆尖；已掰断时画清脆新鲜浅绿剖面与小白嫩豆粒！
    if (segsLeft === 4) {
      ctx.strokeStyle = '#3F7D20'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x1 - 1, 0);
      ctx.quadraticCurveTo(x1 + 8, 2, x1 + 12, 7);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#D9F99D';
      ctx.beginPath(); ctx.ellipse(x1, 0, 4.5, 11.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2E7D32'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#FFFDF2';
      ctx.beginPath(); ctx.ellipse(x1, 0, 2.2, 5.2, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 4. 贴合弧边的淡嫩绿老豆筋（未撕时边缘微微翘起一个易懂的撕拉线头！）
    if (showTopStr) {
      ctx.strokeStyle = '#ECFCCB'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(topPts[1][0] - 8, topPts[1][1] - 5); // 翘起小线头
      for (let i = 1; i < samples; i++) ctx.lineTo(topPts[i][0], topPts[i][1] - 0.8);
      ctx.stroke();
    }
    if (showBotStr) {
      ctx.strokeStyle = '#E4F5B2'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 1; i < samples; i++) ctx.lineTo(botPts[i][0], botPts[i][1] + 0.8);
      ctx.lineTo(botPts[samples - 1][0] + 8, botPts[samples - 1][1] + 5);
      ctx.stroke();
    }

    // 撕净两侧老筋后，显示克制柔和的掰断节点提示
    if (!showTopStr && !showBotStr && segsLeft > 1 && scale >= 0.9) {
      ctx.strokeStyle = 'rgba(255, 255, 240, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([2.5, 3]);
      for (let i = 1; i < segsLeft; i++) {
        const u = i / segsLeft;
        const idx = Math.round(u * samples);
        ctx.beginPath();
        ctx.moveTo(topPts[idx][0], topPts[idx][1] + 2);
        ctx.lineTo(botPts[idx][0], botPts[idx][1] - 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // ---------- 辅助绘制：写实单段已掰嫩四季豆（带两端新鲜浅绿切面！） ----------
  function drawSnappedBeanSeg(ctx, x, y, rot, len) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = 'rgba(42, 54, 22, 0.20)';
    ctx.beginPath(); ctx.ellipse(1, 5, len * 0.5, 7, 0, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createLinearGradient(0, -8, 0, 8);
    g.addColorStop(0, '#86D962'); g.addColorStop(0.5, '#3A9432'); g.addColorStop(1, '#1A521E');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(-len * 0.5, -7, len, 14, 5); ctx.fill();
    // 两端清脆新鲜断口
    ctx.fillStyle = '#DCFCE7';
    ctx.beginPath(); ctx.ellipse(-len * 0.5 + 1, 0, 2.8, 6.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(len * 0.5 - 1, 0, 2.8, 6.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ---------- 辅助绘制：写实单片上海青叶（玉白肥厚勺帮 + 褶皱翠绿脉叶 + 露珠！） ----------
  function drawBokChoyLeaf(ctx, len, w, hasDew = true) {
    ctx.save();
    ctx.shadowColor = 'rgba(20, 56, 26, 0.24)'; ctx.shadowBlur = 9; ctx.shadowOffsetY = 4;
    // 褶皱暗翠绿勺形叶片
    const lg = ctx.createRadialGradient(-w * 0.22, -len * 0.72, 4, 0, -len * 0.65, w * 1.6);
    lg.addColorStop(0.00, '#4ADE80');
    lg.addColorStop(0.45, '#1B8A3C');
    lg.addColorStop(0.85, '#135E2B');
    lg.addColorStop(1.00, '#0D401E');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.bezierCurveTo(-w * 1.18, -len * 0.44, -w * 1.14, -len * 0.94, -w * 0.25, -len * 1.04);
    ctx.quadraticCurveTo(0, -len * 1.09, w * 0.25, -len * 1.04);
    ctx.bezierCurveTo(w * 1.14, -len * 0.94, w * 1.18, -len * 0.44, 10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;

    // 肥厚温润玉白菜帮（光泽象牙白→浅翡翠渐入叶心）
    const stG = ctx.createLinearGradient(-11, 0, 11, -len * 0.68);
    stG.addColorStop(0.00, '#FFFFFF');
    stG.addColorStop(0.55, '#ECF9E2');
    stG.addColorStop(0.85, '#BBF7D0');
    stG.addColorStop(1.00, 'rgba(134, 239, 172, 0.15)');
    ctx.fillStyle = stG;
    ctx.beginPath();
    ctx.moveTo(-11, 4);
    ctx.quadraticCurveTo(-9, -len * 0.44, 0, -len * 0.78);
    ctx.quadraticCurveTo(9, -len * 0.44, 11, 4);
    ctx.closePath();
    ctx.fill();

    // 清晰分叉半透明天然叶脉
    ctx.strokeStyle = 'rgba(220, 252, 231, 0.48)'; ctx.lineWidth = 1.15;
    for (let v = 1; v <= 4; v++) {
      const vy = -len * (0.36 + v * 0.13);
      const sp = w * (0.58 + (v === 2 ? 0.14 : 0));
      ctx.beginPath();
      ctx.moveTo(0, vy); ctx.quadraticCurveTo(-sp * 0.55, vy - 5, -sp, vy - 13);
      ctx.moveTo(0, vy); ctx.quadraticCurveTo(sp * 0.55, vy - 5, sp, vy - 13);
      ctx.stroke();
    }
    // 晶莹露珠
    if (hasDew) {
      const dx = -w * 0.36, dy = -len * 0.78;
      ctx.fillStyle = 'rgba(10, 42, 20, 0.24)';
      ctx.beginPath(); ctx.arc(dx + 0.8, dy + 1.2, 3.0, 0, Math.PI * 2); ctx.fill();
      const dwG = ctx.createRadialGradient(dx - 1, dy - 1, 0.4, dx, dy, 3.0);
      dwG.addColorStop(0, '#FFFFFF'); dwG.addColorStop(0.65, 'rgba(230,255,240,0.65)'); dwG.addColorStop(1, 'rgba(110,200,150,0.3)');
      ctx.fillStyle = dwG;
      ctx.beginPath(); ctx.arc(dx, dy, 3.0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ---------- 辅助绘制：写实手工经纬编织竹筐与择菜场景 ----------
  function drawPrepScene(ctx) {
    const pr = PR();
    const cx = W * 0.5, cy = H * 0.48;

    drawKitchenBackdrop(ctx);

    // 顶部进度胶囊（下移至 y=134，绝不与顶部 Toast 重叠）
    ctx.save();
    let statusTxt = '';
    if (pr.id === 'beans') {
      const sCnt = (beanStrings[0] ? 1 : 0) + (beanStrings[1] ? 1 : 0);
      const bCnt = beanSnapMask.filter(Boolean).length;
      statusTxt = sCnt < 2 ? `四季豆 · 撕老豆筋 (${sCnt}/2)` : `四季豆 · 掰嫩豆段 (${bCnt}/3)`;
    } else if (pr.id === 'bokchoy') {
      const rem = bokLeaves.filter(l => !l.plucked).length;
      statusTxt = `鲜嫩圆青菜 · 剩 ${rem} 片外叶`;
    } else {
      const rem = sprouts.filter(s => !s.trimmed).length;
      statusTxt = `掐翡翠银芽 · 已择净 ${10 - rem}/10 根`;
    }
    ctx.font = '700 11.5px -apple-system, "PingFang SC", sans-serif';
    const tw = ctx.measureText(statusTxt).width + 28;
    ctx.fillStyle = 'rgba(255, 252, 246, 0.92)';
    ctx.beginPath(); ctx.roundRect(cx - tw * 0.5, 134, tw, 26, 13); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#44403C'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(statusTxt, cx, 147);
    ctx.restore();

    // 2. 浅米麦秆色细腻编织草篓（柔和浅条纹低对比度，清新高级，让鲜绿蔬菜更立体突出！）
    const bR = Math.min(162, W * 0.43);
    ctx.save();
    ctx.shadowColor = 'rgba(104, 78, 46, 0.20)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#DFCCA8';
    ctx.beginPath(); ctx.arc(cx, cy, bR, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;

    // 细腻浅色调经纬编织麦秆草篓底面
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, bR - 8, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#EFE3CA';
    ctx.fillRect(cx - bR, cy - bR, bR * 2, bR * 2);

    const step = 16;
    const stripW = 13.5;
    for (let gy = -bR; gy <= bR; gy += step) {
      const rowI = Math.round(gy / step);
      for (let gx = -bR; gx <= bR; gx += step) {
        const colI = Math.round(gx / step);
        const isHorizTop = (rowI + colI) % 2 === 0;
        const x = cx + gx, y = cy + gy;

        if (isHorizTop) {
          ctx.fillStyle = '#E5D5B6';
          ctx.fillRect(x - stripW * 0.5, y - step * 0.5, stripW, step);
          const hg = ctx.createLinearGradient(x, y - stripW * 0.5, x, y + stripW * 0.5);
          hg.addColorStop(0.00, '#E3D2B2');
          hg.addColorStop(0.32, '#FAF3E4');
          hg.addColorStop(0.72, '#F1E5CC');
          hg.addColorStop(1.00, '#D9C5A0');
          ctx.fillStyle = hg;
          ctx.fillRect(x - step * 0.5, y - stripW * 0.5, step, stripW);
          ctx.fillStyle = 'rgba(148, 118, 80, 0.11)';
          ctx.fillRect(x - step * 0.5, y - stripW * 0.5, 1.8, stripW);
          ctx.fillRect(x + step * 0.5 - 1.8, y - stripW * 0.5, 1.8, stripW);
        } else {
          ctx.fillStyle = '#E1D0AF';
          ctx.fillRect(x - step * 0.5, y - stripW * 0.5, step, stripW);
          const vg = ctx.createLinearGradient(x - stripW * 0.5, y, x + stripW * 0.5, y);
          vg.addColorStop(0.00, '#E1CFAF');
          vg.addColorStop(0.32, '#FBF4E6');
          vg.addColorStop(0.72, '#EFE2C8');
          vg.addColorStop(1.00, '#D7C39D');
          ctx.fillStyle = vg;
          ctx.fillRect(x - stripW * 0.5, y - step * 0.5, stripW, step);
          ctx.fillStyle = 'rgba(148, 118, 80, 0.11)';
          ctx.fillRect(x - stripW * 0.5, y - step * 0.5, stripW, 1.8);
          ctx.fillRect(x - stripW * 0.5, y + step * 0.5 - 1.8, stripW, 1.8);
        }
      }
    }
    // 浅草篓温润微凹内壁柔和阴影
    const bowlShade = ctx.createRadialGradient(cx + 12, cy + 14, bR * 0.28, cx, cy, bR - 4);
    bowlShade.addColorStop(0.00, 'rgba(255, 253, 248, 0.16)');
    bowlShade.addColorStop(0.72, 'rgba(156, 126, 86, 0.05)');
    bowlShade.addColorStop(1.00, 'rgba(128, 96, 58, 0.26)');
    ctx.fillStyle = bowlShade;
    ctx.beginPath(); ctx.arc(cx, cy, bR - 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 柔和浅蜂蜜草编包边筐沿 + 淡淡浅藤条绕扎纹
    const rimG = ctx.createLinearGradient(cx - bR, cy - bR, cx + bR, cy + bR);
    rimG.addColorStop(0, '#EEDEC0'); rimG.addColorStop(0.48, '#D7BE94'); rimG.addColorStop(1, '#B89B6E');
    ctx.strokeStyle = rimG; ctx.lineWidth = 10.5;
    ctx.beginPath(); ctx.arc(cx, cy, bR - 3, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 252, 244, 0.72)'; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(cx, cy, bR - 6, -Math.PI * 0.85, -Math.PI * 0.12); ctx.stroke();
    ctx.strokeStyle = 'rgba(148, 116, 76, 0.30)'; ctx.lineWidth = 2.2;
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2;
      const x1 = cx + Math.cos(a) * (bR - 8), y1 = cy + Math.sin(a) * (bR - 8);
      const x2 = cx + Math.cos(a + 0.06) * (bR + 2), y2 = cy + Math.sin(a + 0.06) * (bR + 2);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.restore();

    // 3. 写实植物择菜主体（含竹筐待择堆与已择净成果堆！）
    if (pr.id === 'beans') {
      // 上方左侧躺着 3 根待择的新鲜微弯四季豆（饱满丰富，告别单根孤零零！）
      ctx.save();
      ctx.translate(cx - 28, cy - 64); ctx.rotate(-0.18);
      drawRealisticBeanPod(ctx, 0, 0, 4, false, false, 0.62, 0.86);
      ctx.restore();
      ctx.save();
      ctx.translate(cx + 14, cy - 76); ctx.rotate(0.14);
      drawRealisticBeanPod(ctx, 0, 0, 4, false, false, 0.58, 0.82);
      ctx.restore();
      ctx.save();
      ctx.translate(cx - 6, cy - 48); ctx.rotate(-0.06);
      drawRealisticBeanPod(ctx, 0, 0, 4, false, false, 0.60, 0.88);
      ctx.restore();

      // 下方逐渐堆起的已掰 3D 嫩豆段
      for (const seg of snappedPile) {
        drawSnappedBeanSeg(ctx, cx + seg.ux, cy + seg.uy, seg.rot, seg.len);
      }

      // 中央主角：自然弯曲带豆粒鼓包的大四季豆
      const snappedCnt = beanSnapMask.filter(Boolean).length;
      const segsLeft = Math.max(1, 4 - snappedCnt);
      drawRealisticBeanPod(ctx, cx, cy - 4, segsLeft, !beanStrings[0], !beanStrings[1], 1.0, 1.0);
    } else if (pr.id === 'bokchoy') {
      // 筐边先画已剥落的翠绿外叶（自然散落在浅草篓边缘）
      for (const pl of pluckedLeafPile) {
        ctx.save();
        ctx.translate(cx + pl.ux, cy + pl.uy);
        ctx.rotate(pl.rot);
        ctx.scale(pl.scale, pl.scale);
        drawBokChoyLeaf(ctx, 68, 28, false);
        ctx.restore();
      }

      // 中央主角：360° 圆状饱满包心鲜青菜（俯视莲座花球造型：外圈 6 片大圆勺叶 + 内圈 4 片紧抱中叶 + 嫩黄翡翠圆菜心！）
      ctx.save();
      ctx.translate(cx, cy);
      // 整体柔和草篓落影
      const remOuter = bokLeaves.filter(l => l.layer === 0 && !l.plucked).length;
      const remInner = bokLeaves.filter(l => l.layer === 1 && !l.plucked).length;
      const headRad = remOuter > 0 ? 78 : (remInner > 0 ? 54 : 30);
      ctx.fillStyle = 'rgba(20, 54, 24, 0.18)';
      ctx.beginPath(); ctx.arc(3, 8, headRad, 0, Math.PI * 2); ctx.fill();

      // 1) 外圈 6 片圆润厚实勺形抱心大菜叶（按 360° 圆形紧密环抱！）
      for (const lf of bokLeaves) {
        if (lf.layer !== 0 || lf.plucked) continue;
        ctx.save();
        ctx.rotate(lf.ang);
        ctx.translate(0, -14);
        drawBokChoyLeaf(ctx, 68, 36, lf.idx % 2 === 0);
        ctx.restore();
      }
      // 2) 内圈 4 片更鲜嫩紧抱的圆润中层菜叶
      for (const lf of bokLeaves) {
        if (lf.layer !== 1 || lf.plucked) continue;
        ctx.save();
        ctx.rotate(lf.ang);
        ctx.translate(0, -6);
        drawBokChoyLeaf(ctx, 48, 28, lf.idx % 2 === 1);
        ctx.restore();
      }
      // 3) 正中央水灵紧实的圆形翡翠金黄嫩菜心花蕾！
      const heartG = ctx.createRadialGradient(-5, -5, 3, 0, 0, 28);
      heartG.addColorStop(0.00, '#FEF9C3');
      heartG.addColorStop(0.42, '#BEF264');
      heartG.addColorStop(0.78, '#4ADE80');
      heartG.addColorStop(1.00, '#16A34A');
      ctx.fillStyle = heartG;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
      // 菜心紧卷的 3 片嫩芽弧线
      ctx.strokeStyle = 'rgba(255, 253, 232, 0.72)'; ctx.lineWidth = 1.6;
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + 0.4;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 5, Math.sin(a) * 5, 13, a - 0.8, a + 1.4); ctx.stroke();
      }
      ctx.restore();
    } else {
      // 10 根写实晶莹绿豆芽（立体落影 + 透亮玉白曲茎 + 饱满鹅黄双瓣豆头 + 待掐弯曲浅褐须根！）
      for (const sp of sprouts) {
        ctx.save();
        ctx.translate(cx + sp.ux, cy + sp.uy);
        ctx.rotate(sp.rot);

        // 芽身柔和竹筐落影
        ctx.strokeStyle = 'rgba(68, 44, 18, 0.20)'; ctx.lineWidth = 6.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(2, -21); ctx.quadraticCurveTo(sp.bend + 2, 4, 2, 28); ctx.stroke();

        // 透亮晶莹玉白脆芽身
        ctx.strokeStyle = sp.trimmed ? '#FFFDF8' : '#F4F7F0'; ctx.lineWidth = 6.4;
        ctx.beginPath(); ctx.moveTo(0, -24); ctx.quadraticCurveTo(sp.bend, 2, 0, 26); ctx.stroke();
        // 芽茎侧边水润高光
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(-1.4, -22); ctx.quadraticCurveTo(sp.bend - 1.4, 2, -1.4, 24); ctx.stroke();

        // 顶部鹅黄双瓣豆头 + 微绿萌芽尖
        const hdG = ctx.createRadialGradient(-2, -29, 1, 0, -26, 8);
        hdG.addColorStop(0, '#FEF9C3'); hdG.addColorStop(0.55, '#FACC15'); hdG.addColorStop(1, '#A16207');
        ctx.fillStyle = hdG;
        ctx.beginPath(); ctx.ellipse(-3.2, -27, 5.4, 4.2, -0.35, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(3.2, -26, 5.0, 4.0, 0.35, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath(); ctx.arc(-4.2, -28.5, 1.4, 0, Math.PI * 2); ctx.fill();

        if (!sp.trimmed) {
          // 弯曲自然褐须根
          ctx.strokeStyle = '#9C724C'; ctx.lineWidth = 1.9;
          ctx.beginPath();
          ctx.moveTo(0, 26);
          ctx.bezierCurveTo(-sp.bend * 0.45, 34, sp.bend * 0.55, 41, -3, 47);
          ctx.stroke();
          // 柔和淡红轻触圆圈提示掐断位
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.38)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(0, 35, 7.5, 0, Math.PI * 2); ctx.stroke();
        } else {
          // 掐净后的翡翠晶莹银芽尾尖
          ctx.fillStyle = '#86EFAC';
          ctx.beginPath(); ctx.arc(0, 26, 2.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }

    // 4. 择落飞散的嫩豆段 / 青菜叶 / 须根
    for (const b of flyingBits) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.translate(b.x, b.y); ctx.rotate(b.rot);
      if (b.kind === 'string') {
        ctx.strokeStyle = b.col; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(0, -10, 26, 2); ctx.stroke();
      } else if (b.kind === 'beanSeg') {
        drawSnappedBeanSeg(ctx, 0, 0, 0, 36);
      } else if (b.kind === 'leaf') {
        ctx.scale(0.45, 0.45);
        drawBokChoyLeaf(ctx, 74, 24, false);
      } else {
        ctx.strokeStyle = '#9C724C'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(-6, -6); ctx.quadraticCurveTo(4, 0, -4, 8); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function draw(ctx) {
    if (M().id === 'chop') drawChopScene(ctx);
    else drawPrepScene(ctx);
  }

  function renderUI() {
    const modeTabs = `<div class="seg-tabs">
      ${MODES.map((m, i) => `<button class="seg-tab ${i === modeIdx ? 'on' : ''}" data-act="mode" data-v="${i}">${m.name}</button>`).join('')}
    </div>`;

    if (M().id === 'chop') {
      const v = V(), th = TH();
      const finished = remFrac <= 0.015;
      const vegRow = `<div class="sub-pills" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding-bottom:0;">
        ${VEGGIES.map((it, i) => `<button class="pill ${i === vegIdx ? 'on' : ''}" style="padding:6px 2px;font-size:11.5px;text-align:center;" data-act="veg" data-v="${i}">${it.name}</button>`).join('')}
      </div>`;
      const thinRow = `<div class="color-pills" style="grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;">
        ${THICKNESS.map((t, i) => `<button class="color-chip ${i === thinIdx ? 'on' : ''}" style="--chip-ring:${t.ring};--chip-bg:rgba(22,163,74,0.10);padding:6px 2px;font-size:10.5px;" data-act="thin" data-v="${i}">${t.short}</button>`).join('')}
      </div>`;
      const remPct = Math.round(remFrac * 100);
      return `${modeTabs}${vegRow}${thinRow}
        <div class="sub-stat-bar">
          <span class="mini-stat">已切 <b>${cutCount}</b> 片 · 当前 <b>${th.label}</b></span>
          <span class="stat-hint">余量 ${remPct}%</span>
        </div>
        <div class="sub-actions wide-grid cols-2">
          <button class="act-btn" data-act="reset">🔄 换新菜</button>
          <button class="act-btn primary-press" data-hold="chop" data-act="chop">${finished ? '✨ 再切一根' : '🔪 按住连切'}</button>
        </div>`;
    }

    const pr = PR();
    const prepRow = `<div class="tool-seg-row" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;">
      ${PREP_ITEMS.map((it, i) => `<button class="pill ${i === prepIdx ? 'on' : ''}" style="width:100%;justify-content:center;padding:7px 4px;font-size:11.5px;" data-act="prepItem" data-v="${i}">${it.name}</button>`).join('')}
    </div>`;
    const mainLabel = prepIdx === 0 ? '🫛 撕筋/掰段' : (prepIdx === 1 ? '🥬 剥下一片' : '🌱 按住掐芽');
    return `${modeTabs}${prepRow}
      <div class="sub-stat-bar">
        <span class="mini-stat">${pr.desc}</span>
        <span class="stat-hint">已择净 <b>${basketDone}</b></span>
      </div>
      <div class="sub-actions wide-grid cols-2">
        <button class="act-btn" data-act="reset">🔄 换一筐</button>
        <button class="act-btn primary-press" data-hold="prep" data-act="prepStep">${mainLabel}</button>
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'mode') {
      modeIdx = +val || 0;
      ASMR.ratchetTick(modeIdx, 0);
      host && host.setHint && host.setHint(M().hint);
      host && host.refreshUI();
    } else if (act === 'veg') {
      vegIdx = +val || 0;
      resetChop();
      ASMR.ratchetTick(vegIdx, 0);
      host && host.refreshUI();
    } else if (act === 'thin') {
      thinIdx = Math.max(0, Math.min(THICKNESS.length - 1, +val || 0));
      // 保留已切菜片与剩余蔬菜！让玩家同案板直观看清「厚块 8mm vs 薄片 2mm vs 蝉翼 0.8mm」真实厚度差异！
      if (remFrac <= 0.015) resetChop();
      ASMR.ratchetTick(thinIdx, 0);
      host && host.toast(`已切刀距「${TH().label}」，下一刀立即变厚薄！`);
      host && host.refreshUI();
    } else if (act === 'prepItem') {
      prepIdx = +val || 0;
      resetPrep(false);
      ASMR.ratchetTick(prepIdx, 0);
      host && host.refreshUI();
    } else if (act === 'chop') {
      triggerChop();
    } else if (act === 'prepStep') {
      doOnePrepStep();
    } else if (act === 'reset') {
      if (M().id === 'chop') resetChop();
      else resetPrep(false);
      ASMR.glazePour(0);
      host && host.refreshUI();
    }
  }

  return {
    id: 'veggie_prep',
    name: '田园切菜&择菜',
    dark: false,
    get hint() { return M().hint; },
    init, onExit, resize, onDown, onMove, onUp, onHold, update, draw, renderUI, onAction,
  };
})();
