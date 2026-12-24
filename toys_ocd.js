/* 玩法 14 · 写实强迫症日常解压馆（4 款偏写实高质感 ASMR 玩具）
 * 1. 🌿 写实割韭菜 (chives)    ：湿润腐殖土菜畦 + 96 根带晨露翠绿韭菜 + 锻打钢弯月镰刀横扫收割 + 留茬截面 + 浇水催生下一茬！
 * 2. 🍊 剥光橘子白丝 (tangerine)：青瓷盘上的晶莹实感剥皮砂糖橘 + 26 根立体白色橘络纤维逐根撕扯剥离，直至通透无瑕！
 * 3. 🎫 嘶啦撕票根 (ticket)    ：厚棉质烫金复古票据 + 22 个细腻打孔虚线，手指沿缝划过逐孔嘶啦撕裂并滑走副券！
 * 4. 🫛 银叉夹串青豆 (peas)    ：骨瓷餐盘 + 14 颗挂露翠绿青豆滚动物理 + 拉丝不锈钢双齿银叉逐颗精准夹串成笔直一列！
 */
const ToyOcd = (() => {
  const _hsl = (h, s, l, a) => (typeof GameGlobal !== 'undefined' && GameGlobal.__hslToRgba) ? GameGlobal.__hslToRgba(h, s, l, a) : (a === undefined ? `hsl(${Math.round(h)},${Math.round(s)}%,${Math.round(l)}%)` : `hsla(${Math.round(h)},${Math.round(s)}%,${Math.round(l)}%,${a})`);
  const MODES = [
    { id: 'chives',    name: '🌿 写实割韭菜',   hint: '左右挥动弯月镰刀贴根横扫！割完点「浇水」一茬接一茬！' },
    { id: 'tangerine', name: '🍊 剥橘子白丝',   hint: '按住任意白色橘络往外拉扯撕掉，把整颗橘子剥得晶莹剔透！' },
    { id: 'ticket',    name: '🎫 嘶啦撕票根',   hint: '沿打孔虚线从上往下稳稳划过，听棉质厚票根逐孔嘶啦撕断！' },
    { id: 'peas',      name: '🫛 银叉串青豆',   hint: '移动双齿银叉对准盘中青豆，一颗颗笔直夹串进叉槽里！' },
  ];

  let host = null;
  let modeIdx = 0;
  let W = 390, H = 640;
  let clock = 0;
  let pointerDown = false;
  let px = 0, py = 0, lastPx = 0, lastPy = 0;

  // ---------- 1. 写实割韭菜状态 ----------
  let chiveCropNum = 1;
  let chives = [];         // { x, baseY, len, w, lean, depth, cut, cutRatio, swayPh, hue, hasDew, dewPos, regrow }
  let cutBlades = [];      // { x, y, vx, vy, ang, vang, len, w, col, alpha, rested }
  let chiveDrops = [];     // { x, y, vx, vy, r, col, life }
  let rainDrops = [];      // 浇水催生水珠动画
  let sickleTrail = [];    // 镰刀刀锋流光轨迹
  let sickleX = 280, sickleY = 360, sickleAng = -0.25, sickleSwing = 0;
  let lastChiveSfx = 0;
  let lastChiveFloat = 0;
  let chiveCleanDone = false;

  // 土壤颗粒预生成（避免每帧重算抖动）
  let soilPebbles = [];

  // ---------- 2. 剥橘子白丝状态 ----------
  const tangImg = new Image();
  let tangImgReady = false;
  tangImg.onload = () => { tangImgReady = true; };
  tangImg.src = 'assets/sq_orange.webp?v=19';
  let piths = [];          // { segIdx, pts, peeled, pull, pullX, pullY, width, side }
  let peeledPiths = [];    // 剥落飘散的白丝
  let activePith = null;
  let tangDone = false;
  let tangSparkle = 0;
  let lastPeelSfx = 0;

  // ---------- 3. 嘶啦撕票根状态 ----------
  const TICKET_THEMES = [
    { name: '星空头等舱登机牌', code: 'FLIGHT 209 · SEAT 01A', sub: 'CLOUD EXPRESS', accent: '#1D4ED8', accent2: '#93C5FD', foil: '#D97706', icon: 'plane', desk: ['#789A98', '#5E807F'] },
    { name: '午夜怀旧电影票',   code: 'HALL 04 · ROW 06 SEAT 08', sub: 'CINEMA NOIR', accent: '#9F1239', accent2: '#FDA4AF', foil: '#CA8A04', icon: 'film',  desk: ['#8B7E74', '#6E6259'] },
    { name: '落日音乐节通票',   code: 'STAGE A · VIP PASS',    sub: 'SUNSET LIVE', accent: '#047857', accent2: '#6EE7B7', foil: '#D97706', icon: 'music', desk: ['#7C9082', '#617467'] },
    { name: '环海观光列车票',   code: 'CAR 02 · WINDOW 12F',   sub: 'COASTAL RAIL', accent: '#6D28D9', accent2: '#C4B5FD', foil: '#B45309', icon: 'train', desk: ['#7B8599', '#606B80'] },
  ];
  let ticketThemeIdx = 0;
  let ticketCount = 0;
  let tearProg = 0;        // 0..1 已撕开比例
  let tearDir = 1;         // 1=从上往下, -1=从下往上
  let tearHoles = 22;
  let tornHoles = [];      // boolean[22]
  let stubDetach = 0;      // 撕完后副券滑飞动画 0..1
  let ticketEnter = 0;     // 新票滑入动画 0..1
  let paperFuzz = [];      // 撕裂飞出的微纸屑
  let lastTearHole = -1;

  // ---------- 4. 银叉串青豆状态 ----------
  let peas = [];           // { x, y, vx, vy, r, skewered, slotIdx, rot, dewAng, hue }
  let skeweredPeas = [];   // 按顺序夹在叉槽里的青豆索引
  let forkX = 195, forkY = 230, forkTargetX = 195, forkTargetY = 230;
  let peasDone = false;
  let peaSparks = [];
  let lastClinkTime = 0;

  const M = () => MODES[modeIdx];

  // =========================================================================
  // 初始化各玩法场景
  // =========================================================================
  function initChives(regrowAnim = false) {
    chives = [];
    cutBlades = [];
    chiveDrops = [];
    sickleTrail = [];
    chiveCleanDone = false;
    const soilTop = H * 0.67;
    if (!soilPebbles.length) {
      for (let i = 0; i < 160; i++) {
        soilPebbles.push({
          rx: Math.random(), ry: Math.random(),
          r: 1.2 + Math.random() * 4.2,
          tone: Math.random(),
          ang: Math.random() * Math.PI
        });
      }
    }
    // 3 排纵深韭菜畦（共 96 根，紧密成簇写实感！）
    const rows = [
      { count: 30, yOff: -12, scale: 0.88, depth: 0 },
      { count: 33, yOff: 12,  scale: 0.96, depth: 1 },
      { count: 33, yOff: 38,  scale: 1.06, depth: 2 },
    ];
    rows.forEach((row) => {
      const margin = 30;
      const span = W - margin * 2;
      for (let i = 0; i < row.count; i++) {
        const t = (i + 0.5) / row.count;
        const clusterJitter = Math.sin(i * 1.9 + row.depth * 2.3) * 4.5 + (Math.random() - 0.5) * 6;
        const bx = margin + t * span + clusterJitter;
        const by = soilTop + row.yOff + (Math.random() - 0.5) * 10;
        chives.push({
          x: bx,
          baseY: by,
          len: (155 + Math.random() * 82) * row.scale,
          w: (4.4 + Math.random() * 2.5) * row.scale,
          lean: (Math.random() - 0.5) * 34 + (t - 0.5) * 14,
          depth: row.depth,
          cut: false,
          stubbleH: 20 + Math.random() * 8,
          swayPh: Math.random() * Math.PI * 2,
          hue: 92 + Math.random() * 26, // 真实韭菜鲜绿到翡翠深绿
          light: 32 + row.depth * 5 + Math.random() * 8,
          hasDew: Math.random() < 0.42,
          dewPos: 0.35 + Math.random() * 0.48,
          grow: regrowAnim ? 0.08 : 1.0,
        });
      }
    });
    sickleX = W * 0.82;
    sickleY = soilTop - 42;
    sickleAng = -0.22;
    if (regrowAnim) {
      rainDrops = [];
      for (let i = 0; i < 42; i++) {
        rainDrops.push({
          x: 28 + Math.random() * (W - 56),
          y: -20 - Math.random() * 220,
          vy: 420 + Math.random() * 260,
          len: 10 + Math.random() * 10,
          alpha: 0.65 + Math.random() * 0.35,
        });
      }
    }
  }

  function initTangerine() {
    piths = [];
    peeledPiths = [];
    activePith = null;
    tangDone = false;
    tangSparkle = 0;
    const cx = W * 0.5, cy = H * 0.47;
    const R = Math.min(W, H) * 0.31;
    // 11 瓣橘子间歇性覆盖 26 条真实走向的白色橘络纤维（含主脉与细分支）
    const segs = 11;
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((s + 1) / segs) * Math.PI * 2 - Math.PI / 2;
      const midA = (a0 + a1) * 0.5;
      // 每瓣 2~3 条主橘络（沿瓣缝 + 横跨橘背）
      const count = s % 3 === 0 ? 3 : 2;
      for (let k = 0; k < count; k++) {
        const isSeam = k === 0;
        const a = isSeam ? a0 + (Math.random() - 0.5) * 0.06 : midA + (k === 1 ? -0.10 : 0.10) + (Math.random() - 0.5) * 0.08;
        const rStart = R * (isSeam ? 0.14 : 0.24 + Math.random() * 0.12);
        const rEnd = R * (isSeam ? 0.94 : 0.86 + Math.random() * 0.08);
        const pts = [];
        const steps = 6;
        for (let j = 0; j <= steps; j++) {
          const u = j / steps;
          const rr = rStart + (rEnd - rStart) * u;
          const wiggle = Math.sin(u * Math.PI * 2.5 + s * 1.7 + k) * (isSeam ? 3.5 : 7.5) * Math.sin(u * Math.PI);
          const ang = a + wiggle / Math.max(24, rr);
          pts.push({ x: cx + Math.cos(ang) * rr, y: cy + Math.sin(ang) * rr });
        }
        piths.push({
          pts,
          peeled: false,
          pull: 0,
          pullX: pts[pts.length - 1].x,
          pullY: pts[pts.length - 1].y,
          width: isSeam ? (2.6 + Math.random() * 1.4) : (1.7 + Math.random() * 1.1),
          branch: Math.random() < 0.72,
          branchU: 0.35 + Math.random() * 0.35,
          branchSide: Math.random() < 0.5 ? 1 : -1,
        });
      }
    }
  }

  function initTicket(nextTheme = false) {
    if (nextTheme) ticketThemeIdx = (ticketThemeIdx + 1) % TICKET_THEMES.length;
    tearProg = 0;
    stubDetach = 0;
    ticketEnter = 0.01;
    tornHoles = new Array(tearHoles).fill(false);
    paperFuzz = [];
    lastTearHole = -1;
  }

  function initPeas() {
    peas = [];
    skeweredPeas = [];
    peasDone = false;
    peaSparks = [];
    const cx = W * 0.5, cy = H * 0.52;
    const plateR = Math.min(W * 0.41, H * 0.31);
    const total = 12;
    for (let i = 0; i < total; i++) {
      let x, y, tries = 0;
      const r = 13.5 + (Math.random() - 0.5) * 1.6;
      do {
        const ang = Math.random() * Math.PI * 2;
        const dist = 24 + Math.random() * (plateR - 42);
        x = cx + Math.cos(ang) * dist;
        y = cy + Math.sin(ang) * dist;
        tries++;
      } while (tries < 40 && peas.some(p => Math.hypot(p.x - x, p.y - y) < r * 2.45));
      peas.push({
        x, y, vx: 0, vy: 0, r,
        skewered: false,
        slotIdx: -1,
        rot: Math.random() * Math.PI * 2,
        dewAng: -0.7 + (Math.random() - 0.5) * 0.5,
        hue: 92 + (Math.random() - 0.5) * 12,
      });
    }
    forkX = forkTargetX = W * 0.5;
    forkY = forkTargetY = cy - plateR - 22;
  }

  function initCurrentMode() {
    const id = M().id;
    if (id === 'chives') initChives(false);
    else if (id === 'tangerine') initTangerine();
    else if (id === 'ticket') initTicket(false);
    else if (id === 'peas') initPeas();
  }

  // =========================================================================
  // 交互逻辑
  // =========================================================================
  function getTicketRect() {
    const tw = Math.min(W * 0.84, 336);
    const th = 194;
    const tx = (W - tw) * 0.5;
    const ty = H * 0.45 - th * 0.5;
    const seamX = tx + tw * 0.68;
    return { tx, ty, tw, th, seamX };
  }

  function sliceChivesSegment(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const segLen = Math.hypot(dx, dy);
    if (segLen < 2) return;
    let cutNow = 0;
    const soilTop = H * 0.67;
    for (let i = 0; i < chives.length; i++) {
      const c = chives[i];
      if (c.cut || c.grow < 0.72) continue;
      // 韭菜从 (c.x, c.baseY) 向上长到 tip
      const sway = Math.sin(clock * 1.9 + c.swayPh) * 5;
      const tipX = c.x + c.lean + sway;
      const tipY = c.baseY - c.len * c.grow;
      const cutLineY = c.baseY - c.stubbleH;

      // 检查刀锋线段是否穿过该根韭菜有效收割区（根部留茬以上到叶尖）
      const minX = Math.min(x0, x1) - 18, maxX = Math.max(x0, x1) + 18;
      const minY = Math.min(y0, y1) - 24, maxY = Math.max(y0, y1) + 24;
      const midX = (c.x + tipX) * 0.5;
      if (maxX < Math.min(c.x, tipX) - 12 || minX > Math.max(c.x, tipX) + 12) continue;
      if (maxY < tipY - 8 || minY > c.baseY + 8) continue;

      // 判定横穿位置
      const bladeX = (x0 + x1) * 0.5;
      const bladeY = (y0 + y1) * 0.5;
      const frac = Math.max(0.08, Math.min(0.85, (c.baseY - bladeY) / Math.max(20, c.len)));
      const stalkXAtY = c.x + (c.lean + sway) * frac;
      const segCross = (x0 - stalkXAtY) * (x1 - stalkXAtY) <= 220;
      if (segCross && Math.abs(bladeX - stalkXAtY) < Math.max(26, segLen * 0.75)) {
        c.cut = true;
        // 切口贴近留茬，显得齐整极度解压！
        c.stubbleH = Math.max(16, Math.min(34, c.baseY - Math.min(cutLineY, Math.max(soilTop - 36, bladeY))));
        cutNow++;
        // 生成飞旋掉落的翠绿韭菜段（拆成 2 段更有脆感！）
        const cutY = c.baseY - c.stubbleH;
        const cutX = c.x + (c.lean + sway) * (c.stubbleH / c.len);
        const dirSign = dx >= 0 ? 1 : -1;
        for (let p = 0; p < 2; p++) {
          const segL = (c.len - c.stubbleH) * (p === 0 ? 0.54 : 0.46);
          cutBlades.push({
            x: cutX + (p === 1 ? (c.lean * 0.45) : 0),
            y: cutY - segL * (p === 0 ? 0.45 : 1.05),
            vx: dirSign * (55 + Math.random() * 115) + (Math.random() - 0.5) * 40,
            vy: -95 - Math.random() * 135 - p * 35,
            ang: (c.lean / c.len) + (Math.random() - 0.5) * 0.25,
            vang: dirSign * (3.5 + Math.random() * 7.5),
            len: segL,
            w: c.w * (p === 0 ? 1.0 : 0.78),
            col: _hsl(c.hue, 64, c.light + 6),
            hi: _hsl(c.hue + 6, 76, c.light + 22),
            alpha: 1,
            rested: false,
            restY: soilTop + 28 + Math.random() * (H - soilTop - 75),
          });
        }
        // 翠绿汁液与晨露飞溅
        for (let d = 0; d < 3; d++) {
          chiveDrops.push({
            x: cutX, y: cutY,
            vx: dirSign * (40 + Math.random() * 110) + (Math.random() - 0.5) * 60,
            vy: -70 - Math.random() * 120,
            r: d === 0 ? 2.8 : 1.6 + Math.random() * 1.4,
            col: d === 0 ? 'rgba(220,255,235,0.92)' : _hsl(c.hue + 10, 78, 54, 0.85),
            life: 1,
          });
        }
      }
    }
    if (cutNow > 0) {
      const now = performance.now();
      if (now - lastChiveSfx > 28) {
        lastChiveSfx = now;
        const speed = Math.min(1.8, segLen / 18);
        ASMR.chiveSlice(cutNow, speed, (x1 / W) * 2 - 1);
      }
      if (now - lastChiveFloat > 210) {
        lastChiveFloat = now;
        host.addScore(cutNow * 3, x1, y1 - 28, cutNow >= 4 ? `刷拉 ×${cutNow}! 🌿` : '咔嚓!', '#16A34A');
      } else {
        host.addScore(cutNow * 3, -999, -999, '', '#16A34A');
      }
      const rem = chives.filter(c => !c.cut).length;
      if (rem === 0 && !chiveCleanDone) {
        chiveCleanDone = true;
        ASMR.chime(0);
        host.addScore(35, W * 0.5, H * 0.36, `第 ${chiveCropNum} 茬齐根割净! ✨`, '#15803D');
        host.toast(`第 ${chiveCropNum} 茬割得太齐整啦！点「🌧️ 浇水催生」长出新一茬 🌿`);
      }
      host.refreshUI();
    }
  }

  function findNearestPith(x, y) {
    let best = null, bestD = 34;
    for (const p of piths) {
      if (p.peeled) continue;
      for (const pt of p.pts) {
        const d = Math.hypot(pt.x - x, pt.y - y);
        if (d < bestD) { bestD = d; best = p; }
      }
    }
    return best;
  }

  function finishPeelPith(p, vx, vy) {
    if (!p || p.peeled) return;
    p.peeled = true;
    const pan = (p.pullX / W) * 2 - 1;
    ASMR.pithSnap(pan);
    peeledPiths.push({
      pts: p.pts.map(pt => ({ x: pt.x, y: pt.y })),
      x: 0, y: 0,
      vx: vx * 0.35 + (Math.random() - 0.5) * 90,
      vy: vy * 0.35 - 70 - Math.random() * 60,
      rot: 0, vrot: (Math.random() - 0.5) * 6,
      width: p.width,
      life: 1,
    });
    host.addScore(5, p.pullX, p.pullY - 12, '撕净!', '#EA580C');
    const rem = piths.filter(it => !it.peeled).length;
    if (rem === 0 && !tangDone) {
      tangDone = true;
      tangSparkle = 1;
      ASMR.chime(0);
      host.addScore(40, W * 0.5, H * 0.32, '晶莹无丝 · 极度舒适! 🍊✨', '#EA580C');
      host.toast('整颗橘子一颗白丝都不剩！强迫症极度舒适 🍊✨');
    }
    host.refreshUI();
  }

  function handleTicketSwipe(x, y, vel) {
    if (stubDetach > 0) return;
    const { ty, th, seamX } = getTicketRect();
    if (Math.abs(x - seamX) > 46) return;
    const u = Math.max(0, Math.min(1, (y - ty) / th));
    const idx = Math.min(tearHoles - 1, Math.floor(u * tearHoles));
    // 支持顺滑连续划撕：自动补齐手指划过区间的所有孔
    const prevU = Math.max(0, Math.min(1, (lastPy - ty) / th));
    const prevIdx = Math.min(tearHoles - 1, Math.floor(prevU * tearHoles));
    const i0 = Math.min(idx, prevIdx), i1 = Math.max(idx, prevIdx);
    let newlyTorn = 0;
    for (let k = i0; k <= i1; k++) {
      if (!tornHoles[k]) {
        tornHoles[k] = true;
        newlyTorn++;
        // 微纸屑飞散
        const hy = ty + ((k + 0.5) / tearHoles) * th;
        for (let f = 0; f < 2; f++) {
          paperFuzz.push({
            x: seamX + (Math.random() - 0.5) * 6,
            y: hy,
            vx: (Math.random() - 0.5) * 75,
            vy: -25 + Math.random() * 55,
            r: 1.3 + Math.random() * 1.8,
            life: 1,
          });
        }
      }
    }
    if (newlyTorn > 0) {
      const tornCnt = tornHoles.filter(Boolean).length;
      tearProg = tornCnt / tearHoles;
      if (idx !== lastTearHole) {
        lastTearHole = idx;
        ASMR.paperTearStep(Math.max(0.6, vel / 14), tearProg, (seamX / W) * 2 - 1);
      }
      if (tornCnt >= tearHoles - 1) {
        // 自动撕完最后一颗孔，清脆滑走！
        tornHoles.fill(true);
        tearProg = 1;
        stubDetach = 0.01;
        ticketCount++;
        ASMR.paperTearFinish(0.25);
        host.addScore(25, seamX, ty + th * 0.5, '嘶啦——撕断! 🎫', '#0F766E');
        host.refreshUI();
      }
    }
  }

  function updatePeasSkewer() {
    if (peasDone) return;
    // 银叉两齿之间的抓捕口位于 (forkX, forkY + 10) 附近
    const tipX = forkX;
    const tipY = forkY + 18;
    for (let i = 0; i < peas.length; i++) {
      const p = peas[i];
      if (p.skewered) continue;
      const d = Math.hypot(p.x - tipX, p.y - tipY);
      if (d < p.r + 14) {
        p.skewered = true;
        p.slotIdx = skeweredPeas.length;
        skeweredPeas.push(i);
        ASMR.peaSkewer(p.slotIdx, (forkX / W) * 2 - 1);
        host.addScore(6, p.x, p.y - 16, `第 ${skeweredPeas.length} 颗! 🫛`, '#15803D');
        for (let k = 0; k < 5; k++) {
          const a = Math.random() * Math.PI * 2;
          peaSparks.push({ x: p.x, y: p.y, vx: Math.cos(a) * 55, vy: Math.sin(a) * 55, r: 2.2, life: 1 });
        }
        if (skeweredPeas.length >= peas.length) {
          peasDone = true;
          ASMR.chime(0);
          host.addScore(45, W * 0.5, H * 0.30, '12 颗笔直全串满! 🫛✨', '#15803D');
          host.toast('12 颗青豆一字排开完美夹满！强迫症太爽了 🫛✨');
        }
        host.refreshUI();
        break;
      } else if (d < p.r + 34 && pointerDown) {
        // 微微磁吸微滚，手感顺滑不难抓
        const ang = Math.atan2(tipY - p.y, tipX - p.x);
        p.vx += Math.cos(ang) * 140 * 0.016;
        p.vy += Math.sin(ang) * 140 * 0.016;
      }
    }
  }

  // =========================================================================
  // 生命周期 & 指针事件（完全对接 app.js 标准玩具接口）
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
    px = lastPx = x;
    py = lastPy = y;
    const id = M().id;
    if (id === 'chives') {
      sickleX = x; sickleY = y;
      sickleTrail = [{ x, y, life: 1 }];
      sliceChivesSegment(x - 16, y, x + 16, y);
    } else if (id === 'tangerine') {
      activePith = findNearestPith(x, y);
      if (activePith) {
        activePith.pull = 0.25;
        activePith.pullX = x;
        activePith.pullY = y;
        ASMR.pithPeel(0.4, (x / W) * 2 - 1);
      }
    } else if (id === 'ticket') {
      handleTicketSwipe(x, y, 16);
    } else if (id === 'peas') {
      forkTargetX = x;
      forkTargetY = Math.max(92, y - 36);
      const now = performance.now();
      if (now - lastClinkTime > 260) {
        lastClinkTime = now;
        ASMR.ceramicClink((x / W) * 2 - 1);
      }
    }
  }

  function onMove(x, y) {
    if (!pointerDown) return;
    const vx = x - lastPx, vy = y - lastPy;
    const vel = Math.hypot(vx, vy);
    const id = M().id;
    if (id === 'chives') {
      sickleX += (x - sickleX) * 0.65;
      sickleY += (y - sickleY) * 0.65;
      if (vel > 1.5) {
        const targetAng = Math.max(-0.95, Math.min(0.65, Math.atan2(vy, vx) * 0.35 - 0.15));
        sickleAng += (targetAng - sickleAng) * 0.32;
        sickleSwing = Math.min(1, vel / 22);
      }
      sickleTrail.push({ x: sickleX - 38, y: sickleY + 6, life: 1 });
      if (sickleTrail.length > 14) sickleTrail.shift();
      sliceChivesSegment(lastPx, lastPy, x, y);
    } else if (id === 'tangerine') {
      if (!activePith) activePith = findNearestPith(x, y);
      if (activePith && !activePith.peeled) {
        const anchor = activePith.pts[0];
        const pullDist = Math.hypot(x - anchor.x, y - anchor.y);
        const origLen = Math.hypot(activePith.pts[activePith.pts.length - 1].x - anchor.x, activePith.pts[activePith.pts.length - 1].y - anchor.y);
        activePith.pull = Math.min(1.4, Math.max(0.2, (pullDist - origLen * 0.5) / 52));
        activePith.pullX = x;
        activePith.pullY = y;
        const now = performance.now();
        if (vel > 4 && now - lastPeelSfx > 65) {
          lastPeelSfx = now;
          ASMR.pithPeel(Math.min(1, activePith.pull), (x / W) * 2 - 1);
        }
        if (pullDist > origLen + 34 || vel > 26) {
          finishPeelPith(activePith, vx * 12, vy * 12);
          activePith = null;
        }
      }
    } else if (id === 'ticket') {
      handleTicketSwipe(x, y, vel);
    } else if (id === 'peas') {
      forkTargetX = x;
      forkTargetY = Math.max(92, y - 36);
    }
    lastPx = px = x;
    lastPy = py = y;
  }

  function onUp() {
    pointerDown = false;
    if (M().id === 'tangerine' && activePith && !activePith.peeled) {
      if (activePith.pull > 0.65) finishPeelPith(activePith, 0, -140);
      else activePith.pull = 0;
      activePith = null;
    }
  }

  // =========================================================================
  // 物理更新
  // =========================================================================
  function update(dt) {
    clock += dt;
    const id = M().id;
    if (id === 'chives') {
      // 浇水催生水珠与新芽破土拔节
      for (let i = rainDrops.length - 1; i >= 0; i--) {
        const d = rainDrops[i];
        d.y += d.vy * dt;
        if (d.y > H * 0.72) rainDrops.splice(i, 1);
      }
      for (const c of chives) {
        if (c.grow < 1) c.grow = Math.min(1, c.grow + dt * 1.45);
      }
      // 割下的韭菜叶片重力抛落
      for (let i = cutBlades.length - 1; i >= 0; i--) {
        const b = cutBlades[i];
        if (!b.rested) {
          b.vy += 680 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.ang += b.vang * dt;
          if (b.y >= b.restY) {
            b.y = b.restY;
            b.vx *= 0.25; b.vy = 0; b.vang = 0;
            b.rested = true;
            // 落土平躺
            b.ang = Math.PI * 0.5 + (Math.random() - 0.5) * 0.55;
          }
        } else {
          b.alpha -= dt * 0.14;
          if (b.alpha <= 0.02) cutBlades.splice(i, 1);
        }
      }
      for (let i = chiveDrops.length - 1; i >= 0; i--) {
        const d = chiveDrops[i];
        d.vy += 520 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt * 1.7;
        if (d.life <= 0) chiveDrops.splice(i, 1);
      }
      for (let i = sickleTrail.length - 1; i >= 0; i--) {
        sickleTrail[i].life -= dt * 5.2;
        if (sickleTrail[i].life <= 0) sickleTrail.splice(i, 1);
      }
      sickleSwing *= Math.pow(0.05, dt);
    } else if (id === 'tangerine') {
      for (let i = peeledPiths.length - 1; i >= 0; i--) {
        const p = peeledPiths[i];
        p.vy += 260 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        p.life -= dt * 1.15;
        if (p.life <= 0) peeledPiths.splice(i, 1);
      }
      if (tangSparkle > 0) tangSparkle = Math.max(0, tangSparkle - dt * 0.65);
    } else if (id === 'ticket') {
      if (ticketEnter < 1) ticketEnter = Math.min(1, ticketEnter + dt * 3.6);
      if (stubDetach > 0) {
        stubDetach += dt * 1.65;
        if (stubDetach >= 1.25) {
          initTicket(true);
          host.refreshUI();
        }
      }
      for (let i = paperFuzz.length - 1; i >= 0; i--) {
        const f = paperFuzz[i];
        f.vy += 220 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt * 1.6;
        if (f.life <= 0) paperFuzz.splice(i, 1);
      }
    } else if (id === 'peas') {
      forkX += (forkTargetX - forkX) * Math.min(1, dt * 18);
      forkY += (forkTargetY - forkY) * Math.min(1, dt * 18);
      const cx = W * 0.5, cy = H * 0.52;
      const plateR = Math.min(W * 0.41, H * 0.31) - 18;
      for (const p of peas) {
        if (p.skewered) continue;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.vx *= Math.pow(0.18, dt); p.vy *= Math.pow(0.18, dt);
        const dx = p.x - cx, dy = p.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > plateR - p.r) {
          const nx = dx / dist, ny = dy / dist;
          p.x = cx + nx * (plateR - p.r);
          p.y = cy + ny * (plateR - p.r);
          p.vx *= -0.5; p.vy *= -0.5;
        }
      }
      // 豆子间弹性轻碰
      for (let i = 0; i < peas.length; i++) {
        if (peas[i].skewered) continue;
        for (let j = i + 1; j < peas.length; j++) {
          if (peas[j].skewered) continue;
          const dx = peas[j].x - peas[i].x, dy = peas[j].y - peas[i].y;
          const d = Math.hypot(dx, dy);
          const minD = peas[i].r + peas[j].r + 1;
          if (d > 0.1 && d < minD) {
            const ov = (minD - d) * 0.5;
            const nx = dx / d, ny = dy / d;
            peas[i].x -= nx * ov; peas[i].y -= ny * ov;
            peas[j].x += nx * ov; peas[j].y += ny * ov;
          }
        }
      }
      updatePeasSkewer();
      for (let i = peaSparks.length - 1; i >= 0; i--) {
        const s = peaSparks[i];
        s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 2.8;
        if (s.life <= 0) peaSparks.splice(i, 1);
      }
    }
  }

  // =========================================================================
  // 渲染：1. 写实割韭菜（晨光菜园 + 湿润腐殖土 + 96 根挂露韭菜 + 锻打钢镰刀）
  // =========================================================================
  function drawChives(ctx) {
    const soilTop = H * 0.67;
    // 1. 温暖晨光田园虚化背景
    const skyG = ctx.createLinearGradient(0, 0, 0, soilTop);
    skyG.addColorStop(0, '#F6F4E8');
    skyG.addColorStop(0.55, '#E9F2DC');
    skyG.addColorStop(1, '#CFE3BE');
    ctx.fillStyle = skyG;
    ctx.fillRect(0, -24, W, soilTop + 44);

    // 温暖清晨柔光斑（模拟微距浅景深虚化 bokeh！）
    const sunG = ctx.createRadialGradient(W * 0.22, H * 0.18, 10, W * 0.22, H * 0.18, 175);
    sunG.addColorStop(0, 'rgba(255, 250, 210, 0.78)');
    sunG.addColorStop(0.55, 'rgba(246, 240, 190, 0.28)');
    sunG.addColorStop(1, 'rgba(255, 250, 210, 0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(0, -24, W, soilTop + 24);

    // 远景柔和虚化菜畦绿意
    ctx.fillStyle = 'rgba(110, 155, 82, 0.18)';
    for (let i = 0; i < 9; i++) {
      const bx = (i / 8) * W;
      ctx.beginPath();
      ctx.ellipse(bx, soilTop - 20, 48 + (i % 3) * 18, 65 + (i % 2) * 25, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    // 2. 湿润深褐腐殖土菜畦（分层质感 + 土壤颗粒）
    const soilG = ctx.createLinearGradient(0, soilTop - 16, 0, H);
    soilG.addColorStop(0, '#5A3E2A');
    soilG.addColorStop(0.18, '#462F20');
    soilG.addColorStop(0.58, '#362317');
    soilG.addColorStop(1, '#26170E');
    ctx.fillStyle = soilG;
    ctx.beginPath();
    ctx.moveTo(0, soilTop - 10);
    ctx.quadraticCurveTo(W * 0.3, soilTop - 22, W * 0.55, soilTop - 12);
    ctx.quadraticCurveTo(W * 0.8, soilTop - 4, W, soilTop - 14);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fill();

    // 土壤颗粒微距纹理
    for (const p of soilPebbles) {
      const sx = p.rx * W;
      const sy = soilTop - 8 + p.ry * (H - soilTop + 8);
      ctx.fillStyle = p.tone > 0.65 ? 'rgba(138, 102, 72, 0.42)' : (p.tone > 0.3 ? 'rgba(30, 16, 8, 0.45)' : 'rgba(98, 72, 48, 0.36)');
      ctx.beginPath();
      ctx.ellipse(sx, sy, p.r, p.r * 0.68, p.ang, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. 分 3 层纵深绘制 96 根立体写实韭菜
    for (let depth = 0; depth <= 2; depth++) {
      // 每层根部土壤压痕暗影
      for (const c of chives) {
        if (c.depth !== depth) continue;
        ctx.fillStyle = 'rgba(18, 10, 5, 0.36)';
        ctx.beginPath();
        ctx.ellipse(c.x, c.baseY + 2, c.w * 1.15, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();

        const sway = Math.sin(clock * 1.9 + c.swayPh) * (c.cut ? 0.6 : 6.5);
        const effLen = c.cut ? c.stubbleH : c.len * c.grow;
        const arch = c.cut ? 0 : (c.lean * 1.35 + sway * 1.45);
        const tipX = c.x + arch * (effLen / c.len);
        const tipY = c.baseY - effLen;
        const cpX = c.x + (c.lean * 0.28 + sway * 0.35) * (effLen / c.len);
        const cpY = c.baseY - effLen * 0.56;

        // 韭菜白根渐变到嫩翡翠绿叶
        const sg = ctx.createLinearGradient(c.x, c.baseY, tipX, tipY);
        sg.addColorStop(0, '#EEF5DC'); // 贴土乳白脆根
        sg.addColorStop(0.14, _hsl(c.hue - 4, 58, c.light + 16));
        sg.addColorStop(0.55, _hsl(c.hue, 66, c.light + 6));
        sg.addColorStop(1, _hsl(c.hue + 8, 64, c.light - 4));

        if (c.cut) {
          // 齐整留茬短茎 + 莹绿横截面！
          ctx.lineCap = 'butt';
          ctx.strokeStyle = _hsl(c.hue + 4, 58, Math.max(14, c.light - 14));
          ctx.lineWidth = c.w + 1.3;
          ctx.beginPath(); ctx.moveTo(c.x, c.baseY); ctx.quadraticCurveTo(cpX, cpY, tipX, tipY); ctx.stroke();
          ctx.strokeStyle = sg;
          ctx.lineWidth = c.w;
          ctx.beginPath(); ctx.moveTo(c.x, c.baseY); ctx.quadraticCurveTo(cpX, cpY, tipX, tipY); ctx.stroke();
          ctx.fillStyle = '#D9F99D';
          ctx.beginPath();
          ctx.ellipse(tipX, tipY, c.w * 0.54, 2.2, 0.08, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#4D7C0F'; ctx.lineWidth = 0.9; ctx.stroke();
        } else {
          // 写实自然收尖扁平韭菜叶（根宽叶尖自然变细弧垂，绝不僵硬！）
          const hw = c.w * 0.54;
          const mhw = c.w * 0.44;
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.moveTo(c.x - hw, c.baseY);
          ctx.quadraticCurveTo(cpX - mhw, cpY, tipX, tipY);
          ctx.quadraticCurveTo(cpX + mhw, cpY, c.x + hw, c.baseY);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = _hsl(c.hue + 6, 62, Math.max(14, c.light - 15), 0.72);
          ctx.lineWidth = 0.9;
          ctx.stroke();

          // 中央叶脉晨光高光细线
          ctx.strokeStyle = 'rgba(235, 255, 210, 0.45)';
          ctx.lineWidth = Math.max(0.8, c.w * 0.22);
          ctx.beginPath(); ctx.moveTo(c.x - 0.5, c.baseY - 4); ctx.quadraticCurveTo(cpX - 0.5, cpY, tipX, tipY + 4); ctx.stroke();

          if (c.hasDew && c.grow > 0.85) {
            const du = c.dewPos;
            const dx = (1 - du) * (1 - du) * c.x + 2 * (1 - du) * du * cpX + du * du * tipX;
            const dy = (1 - du) * (1 - du) * c.baseY + 2 * (1 - du) * du * cpY + du * du * tipY;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
            ctx.beginPath(); ctx.arc(dx + 0.6, dy, 1.9, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }

    // 4. 割落飞旋的韭菜叶片段
    for (const b of cutBlades) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.alpha);
      ctx.translate(b.x, b.y);
      ctx.rotate(b.ang);
      ctx.fillStyle = b.col;
      ctx.beginPath();
      ctx.roundRect(-b.w * 0.5, -b.len * 0.5, b.w, b.len, 2);
      ctx.fill();
      ctx.fillStyle = b.hi;
      ctx.fillRect(-b.w * 0.18, -b.len * 0.48, b.w * 0.28, b.len * 0.96);
      // 切口亮绿截面
      ctx.fillStyle = '#ECFCCB';
      ctx.fillRect(-b.w * 0.45, b.len * 0.5 - 2, b.w * 0.9, 2.2);
      ctx.restore();
    }

    // 5. 翠绿汁液微滴 & 浇水细雨
    for (const d of chiveDrops) {
      ctx.globalAlpha = Math.max(0, d.life);
      ctx.fillStyle = d.col;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (rainDrops.length) {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.lineWidth = 1.8;
      for (const r of rainDrops) {
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 2, r.y + r.len); ctx.stroke();
      }
    }

    // 6. 镰刀划过空气的清冽银白弧光
    if (sickleTrail.length > 1) {
      ctx.save();
      for (let i = 1; i < sickleTrail.length; i++) {
        const a = sickleTrail[i - 1], b = sickleTrail[i];
        ctx.strokeStyle = `rgba(255, 255, 255, ${b.life * 0.55})`;
        ctx.lineWidth = b.life * 7;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.restore();
    }

    // 7. 写实锻打黑钢弯月镰刀 + 胡桃木手柄
    drawSickle(ctx, sickleX, sickleY, sickleAng);

    // 顶部收割进度微卡片（置于顶部提示栏下方，绝不遮挡顶部 HUD！）
    const cutCnt = chives.filter(c => c.cut).length;
    drawMiniPill(ctx, W * 0.5, 114, `第 ${chiveCropNum} 茬 · 已收割 ${cutCnt}/${chives.length} 根`, cutCnt === chives.length ? '#15803D' : '#3F6212');
  }

  function drawSickle(ctx, x, y, ang) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);

    // 镰刀落地柔和投影
    ctx.save();
    ctx.translate(4, 14);
    ctx.fillStyle = 'rgba(20, 30, 15, 0.18)';
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(-56, -24, -92, 26);
    ctx.quadraticCurveTo(-48, -2, 0, 8);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // 锻打暗灰锤纹弯月刀背
    const bladeG = ctx.createLinearGradient(-90, -10, 0, 16);
    bladeG.addColorStop(0, '#334155');
    bladeG.addColorStop(0.5, '#475569');
    bladeG.addColorStop(1, '#1E293B');
    ctx.fillStyle = bladeG;
    ctx.beginPath();
    ctx.moveTo(2, -8);
    ctx.quadraticCurveTo(-58, -32, -96, 28);
    ctx.quadraticCurveTo(-52, -4, 2, 10);
    ctx.closePath();
    ctx.fill();

    // 锋利镜面开刃银白刀锋（内弧闪光！）
    const edgeG = ctx.createLinearGradient(-94, 26, 0, 8);
    edgeG.addColorStop(0, '#F8FAFC');
    edgeG.addColorStop(0.45, '#CBD5E1');
    edgeG.addColorStop(0.75, '#FFFFFF');
    edgeG.addColorStop(1, '#94A3B8');
    ctx.fillStyle = edgeG;
    ctx.beginPath();
    ctx.moveTo(2, 2);
    ctx.quadraticCurveTo(-52, -16, -96, 28);
    ctx.quadraticCurveTo(-50, -3, 2, 10);
    ctx.closePath();
    ctx.fill();

    // 铁箍套环
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.roundRect(-2, -10, 14, 21, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(0, -8, 10, 4);

    // 温润胡桃木车削手柄
    const woodG = ctx.createLinearGradient(10, -12, 10, 14);
    woodG.addColorStop(0, '#A16236');
    woodG.addColorStop(0.35, '#854D27');
    woodG.addColorStop(0.75, '#5C3317');
    woodG.addColorStop(1, '#3D200E');
    ctx.fillStyle = woodG;
    ctx.beginPath();
    ctx.roundRect(10, -11, 76, 23, [4, 11, 11, 4]);
    ctx.fill();
    // 木纹细线
    ctx.strokeStyle = 'rgba(30, 14, 5, 0.25)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(16, -4); ctx.bezierCurveTo(36, -7, 56, -1, 78, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, 4); ctx.bezierCurveTo(40, 1, 60, 7, 78, 3); ctx.stroke();

    ctx.restore();
  }

  // =========================================================================
  // 渲染：2. 写实剥橘子白丝（青瓷盘 + 晶莹果肉囊泡 + 26 根立体可拉伸橘络）
  // =========================================================================
  function drawTangerine(ctx) {
    // 1. 柔和灰绿青瓷餐盘桌面
    const bg = ctx.createRadialGradient(W * 0.45, H * 0.42, 30, W * 0.5, H * 0.48, H * 0.65);
    bg.addColorStop(0, '#CEDAD0');
    bg.addColorStop(0.65, '#B7C7BB');
    bg.addColorStop(1, '#9EB2A4');
    ctx.fillStyle = bg;
    ctx.fillRect(0, -24, W, H + 104);

    const cx = W * 0.5, cy = H * 0.47;
    const plateR = Math.min(W * 0.45, H * 0.34);
    const R = Math.min(W, H) * 0.31;

    // 陶瓷盘浅凹边缘高光
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, plateR, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(40, 58, 48, 0.14)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, plateR + 4, 0, Math.PI * 2); ctx.stroke();

    // 橘子盘底自然柔和投影
    ctx.fillStyle = 'rgba(46, 56, 44, 0.24)';
    ctx.beginPath(); ctx.ellipse(cx + 6, cy + 12, R * 1.03, R * 0.96, 0, 0, Math.PI * 2); ctx.fill();

    // 2. 真实微距实拍饱满砂糖橘底座（剥除白丝后露出晶莹多汁的真实橘瓣！）
    if (tangImgReady && tangImg.naturalWidth > 0) {
      ctx.save();
      const sz = R * 2.18;
      ctx.drawImage(tangImg, cx - sz * 0.5, cy - sz * 0.5, sz, sz);
      // 剥得越干净，果肉越显晶莹透亮光泽！
      const cleanRatio = 1 - piths.filter(p => !p.peeled).length / Math.max(1, piths.length);
      if (cleanRatio > 0.1) {
        const gloss = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.30, 8, cx, cy, R);
        gloss.addColorStop(0, `rgba(255, 250, 220, ${0.14 + cleanRatio * 0.18})`);
        gloss.addColorStop(0.55, `rgba(255, 190, 60, ${cleanRatio * 0.08})`);
        gloss.addColorStop(1, 'rgba(255, 160, 40, 0)');
        ctx.fillStyle = gloss;
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.96, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else {
      const og = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.25, 12, cx, cy, R);
      og.addColorStop(0, '#FFB830'); og.addColorStop(0.6, '#F97316'); og.addColorStop(1, '#C2410C');
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    }

    // 3. 立体白色橘络纤维（未剥除的紧贴橘瓣，正在拉扯的真实弹性弯曲翘起！）
    for (const p of piths) {
      if (p.peeled) continue;
      ctx.save();
      const pts = p.pts;
      const last = pts[pts.length - 1];
      const pull = p.pull || 0;
      const tx = pull > 0 ? p.pullX : last.x;
      const ty = pull > 0 ? p.pullY : last.y;

      // 柔和绒毛半透明外晕（模拟真实蓬松半透明白色橘络薄膜，不再是硬白塑料线！）
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255, 246, 224, 0.30)';
      ctx.lineWidth = p.width + 2.8;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const u = i / (pts.length - 1);
        const lx = pts[i].x + (tx - last.x) * u * u * pull * 0.7;
        const ly = pts[i].y + (ty - last.y) * u * u * pull * 0.7;
        ctx.lineTo(lx, ly);
      }
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // 橘络底下极浅暖影
      ctx.strokeStyle = 'rgba(145, 58, 12, 0.16)';
      ctx.lineWidth = p.width + 0.8;
      ctx.beginPath();
      ctx.moveTo(pts[0].x + 0.7, pts[0].y + 1.0);
      for (let i = 1; i < pts.length - 1; i++) {
        const u = i / (pts.length - 1);
        const lx = pts[i].x + (tx - last.x) * u * u * pull * 0.7;
        const ly = pts[i].y + (ty - last.y) * u * u * pull * 0.7;
        ctx.lineTo(lx + 0.7, ly + 1.0);
      }
      ctx.lineTo(tx + 0.7, ty + 1.0);
      ctx.stroke();

      // 自然半透明象牙白绒丝芯（柔和通透，有真实植物纤维肌理）
      ctx.strokeStyle = pull > 0 ? 'rgba(255, 250, 236, 0.88)' : 'rgba(255, 247, 226, 0.76)';
      ctx.lineWidth = Math.max(1.1, p.width * 0.76);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const u = i / (pts.length - 1);
        const lx = pts[i].x + (tx - last.x) * u * u * pull * 0.7;
        const ly = pts[i].y + (ty - last.y) * u * u * pull * 0.7;
        ctx.lineTo(lx, ly);
      }
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // 细绒分支白丝
      if (p.branch) {
        const bi = Math.floor(p.branchU * (pts.length - 2));
        const bp = pts[bi], bn = pts[bi + 1];
        const ang = Math.atan2(bn.y - bp.y, bn.x - bp.x) + p.branchSide * 0.75;
        ctx.lineWidth = Math.max(1.0, p.width * 0.58);
        ctx.beginPath();
        ctx.moveTo(bp.x, bp.y);
        ctx.quadraticCurveTo(bp.x + Math.cos(ang) * 9, bp.y + Math.sin(ang) * 9, bp.x + Math.cos(ang + 0.3 * p.branchSide) * 16, bp.y + Math.sin(ang + 0.3 * p.branchSide) * 16);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. 剥落飘散的白丝
    for (const f of peeledPiths) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.translate(f.x, f.y);
      ctx.strokeStyle = '#FFFDF5';
      ctx.lineWidth = f.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(f.pts[0].x, f.pts[0].y);
      for (let i = 1; i < f.pts.length; i++) ctx.lineTo(f.pts[i].x, f.pts[i].y);
      ctx.stroke();
      ctx.restore();
    }

    // 5. 全部剥光时的晶莹星芒扫光！
    if (tangDone) {
      const pulse = 0.5 + 0.5 * Math.sin(clock * 4);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.45 + pulse * 0.45})`;
      [[cx - R * 0.42, cy - R * 0.36, 9], [cx + R * 0.46, cy - R * 0.22, 7], [cx + R * 0.2, cy + R * 0.44, 8]].forEach(([sx, sy, sr]) => {
        drawStar4(ctx, sx, sy, sr);
      });
    }

    const rem = piths.filter(p => !p.peeled).length;
    drawMiniPill(ctx, W * 0.5, 114, rem === 0 ? '✨ 白丝清零 · 晶莹剔透！' : `剩余白色橘络 ${rem}/${piths.length} 根`, rem === 0 ? '#EA580C' : '#9A3412');
  }

  // =========================================================================
  // 渲染：3. 写实嘶啦撕票根（厚棉纸纹 + 烫金徽章 + 22 孔打孔缝实时撕裂）
  // =========================================================================
  function drawTicket(ctx) {
    const theme = TICKET_THEMES[ticketThemeIdx];
    // 1. 莫兰迪哑光桌面背景
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, theme.desk[0]);
    bg.addColorStop(1, theme.desk[1]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, -24, W, H + 104);

    const { tx, ty, tw, th, seamX } = getTicketRect();
    const enterEase = 1 - Math.pow(1 - ticketEnter, 3);
    const enterY = (1 - enterEase) * 65;

    ctx.save();
    ctx.translate(0, enterY);

    // 左侧主券
    const mainW = seamX - tx;
    const stubW = tw - mainW;

    // 票据主券投影
    ctx.fillStyle = 'rgba(15, 23, 28, 0.24)';
    ctx.beginPath(); ctx.roundRect(tx + 4, ty + 10, mainW - 1, th, [12, 0, 0, 12]); ctx.fill();

    // 主券厚棉纸底色
    const paperG = ctx.createLinearGradient(tx, ty, tx, ty + th);
    paperG.addColorStop(0, '#FAF6EC');
    paperG.addColorStop(1, '#EFE7D4');
    ctx.fillStyle = paperG;
    ctx.beginPath(); ctx.roundRect(tx, ty, mainW, th, [12, 0, 0, 12]); ctx.fill();

    // 顶部与底部双色复古装饰条
    ctx.fillStyle = theme.accent;
    ctx.fillRect(tx + 16, ty + 16, mainW - 30, 5);
    ctx.fillRect(tx + 16, ty + 24, mainW - 30, 2);
    ctx.fillRect(tx + 16, ty + th - 22, mainW - 30, 5);

    // 烫金复古图标与票面排版
    ctx.fillStyle = theme.foil;
    ctx.font = 'bold 26px system-ui, sans-serif';
    const ic = theme.icon === 'plane' ? '✈' : theme.icon === 'film' ? '🎬' : theme.icon === 'music' ? '♪' : '🚆';
    ctx.fillText(ic, tx + 20, ty + 62);

    ctx.fillStyle = '#1E293B';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(theme.name, tx + 54, ty + 54);
    ctx.fillStyle = theme.accent;
    ctx.font = '700 10.5px ui-monospace, monospace';
    ctx.fillText(theme.sub, tx + 54, ty + 72);

    ctx.fillStyle = '#475569';
    ctx.font = '600 11.5px ui-monospace, monospace';
    ctx.fillText(theme.code, tx + 20, ty + 108);

    // 复古条形码装饰
    for (let i = 0; i < 24; i++) {
      const bw = (i * 7) % 3 === 0 ? 3 : 1.5;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.78)';
      ctx.fillRect(tx + 20 + i * 6.4, ty + 124, bw, 32);
    }

    // 右侧副券（随撕裂进度轻微错位张开，撕断后潇洒滑飞！）
    const detachEase = Math.min(1, stubDetach);
    const openGap = tearProg * 5 + detachEase * 95;
    const openTilt = tearProg * 0.055 + detachEase * 0.28;
    const openDrop = detachEase * 48;

    ctx.save();
    ctx.translate(seamX + openGap, ty + th * 0.5 + openDrop);
    ctx.rotate(openTilt);
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, stubDetach - 0.55) * 1.6);

    // 副券投影
    ctx.fillStyle = 'rgba(15, 23, 28, 0.22)';
    ctx.beginPath(); ctx.roundRect(4, -th * 0.5 + 10, stubW, th, [0, 12, 12, 0]); ctx.fill();

    // 副券棉纸本体
    ctx.fillStyle = paperG;
    ctx.beginPath(); ctx.roundRect(0, -th * 0.5, stubW, th, [0, 12, 12, 0]); ctx.fill();

    // 副券装饰框与印章
    ctx.strokeStyle = theme.accent; ctx.lineWidth = 2;
    ctx.strokeRect(12, -th * 0.5 + 16, stubW - 24, th - 32);
    ctx.fillStyle = theme.foil;
    ctx.font = '800 12px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ADMIT', stubW * 0.5, -14);
    ctx.fillText('ONE', stubW * 0.5, 4);
    ctx.fillStyle = theme.accent;
    ctx.font = '700 10px ui-monospace, monospace';
    ctx.fillText(`NO.${String(ticketCount + 1).padStart(3, '0')}`, stubW * 0.5, 34);
    ctx.textAlign = 'left';

    // 已撕开部分的锯齿毛边纸纤维
    for (let k = 0; k < tearHoles; k++) {
      const hy = -th * 0.5 + ((k + 0.5) / tearHoles) * th;
      if (tornHoles[k]) {
        ctx.fillStyle = '#EFE7D4';
        ctx.beginPath();
        ctx.moveTo(0, hy - 3); ctx.lineTo(-3.5, hy); ctx.lineTo(0, hy + 3);
        ctx.fill();
      }
    }
    ctx.restore();

    // 22 颗精密打孔虚线（未撕为深色冲孔，已撕为张开暗缝 + 亮白纸纤维毛边）
    if (stubDetach === 0) {
      for (let k = 0; k < tearHoles; k++) {
        const hy = ty + ((k + 0.5) / tearHoles) * th;
        if (tornHoles[k]) {
          ctx.fillStyle = theme.desk[1];
          ctx.fillRect(seamX - 1.5, hy - 4.5, 4.5, 9);
          ctx.fillStyle = '#FFFDF7';
          ctx.fillRect(seamX - 2.5, hy - 1.5, 2, 3);
        } else {
          ctx.fillStyle = theme.desk[1];
          ctx.beginPath(); ctx.arc(seamX, hy, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      // 柔和的向下划动引导虚线光点（未开撕时提醒）
      if (tearProg < 0.05) {
        const gy = ty + 14 + ((clock * 85) % (th - 28));
        ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.beginPath(); ctx.arc(seamX, gy, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = theme.accent; ctx.lineWidth = 2; ctx.stroke();
      }
    }

    // 撕裂飞出的微纸屑
    for (const f of paperFuzz) {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = '#FAF6EC';
      ctx.fillRect(f.x, f.y, f.r, f.r * 1.4);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    drawMiniPill(ctx, W * 0.5, 114, `已爽撕 ${ticketCount} 张 · 当前进度 ${Math.round(tearProg * 100)}%`, theme.accent);
  }

  // =========================================================================
  // 渲染：4. 写实银叉串青豆（骨瓷圆盘 + 挂露翠绿青豆 + 双齿拉丝不锈钢银叉）
  // =========================================================================
  function drawPeas(ctx) {
    // 1. 温柔奶灰石材桌面
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#F1ECE4');
    bg.addColorStop(1, '#E2D9CC');
    ctx.fillStyle = bg;
    ctx.fillRect(0, -24, W, H + 104);

    const cx = W * 0.5, cy = H * 0.52;
    const plateR = Math.min(W * 0.43, H * 0.33);

    // 骨瓷大圆盘投影 + 盘沿 + 内凹釉面
    ctx.fillStyle = 'rgba(65, 55, 42, 0.16)';
    ctx.beginPath(); ctx.ellipse(cx + 4, cy + 12, plateR * 1.02, plateR * 0.99, 0, 0, Math.PI * 2); ctx.fill();

    const rimG = ctx.createRadialGradient(cx - plateR * 0.25, cy - plateR * 0.25, plateR * 0.2, cx, cy, plateR);
    rimG.addColorStop(0, '#FCF9F2');
    rimG.addColorStop(0.82, '#F2ECE0');
    rimG.addColorStop(0.95, '#E4DAC8');
    rimG.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = rimG;
    ctx.beginPath(); ctx.arc(cx, cy, plateR, 0, Math.PI * 2); ctx.fill();

    // 盘内浅凹光圈
    ctx.strokeStyle = 'rgba(180, 168, 148, 0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, plateR * 0.78, 0, Math.PI * 2); ctx.stroke();

    // 2. 盘中散落的翠绿青豆
    for (const p of peas) {
      if (p.skewered) continue;
      drawSinglePea(ctx, p.x, p.y, p.r, p.hue, true);
    }

    // 3. 拉丝不锈钢双齿银叉（与夹在叉槽里的整齐翠绿青豆列！）
    drawSilverFork(ctx, forkX, forkY);

    // 夹入叉槽瞬间的星光微粒
    for (const s of peaSparks) {
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = '#BBF7D0';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    drawMiniPill(ctx, W * 0.5, 114, skeweredPeas.length >= peas.length ? '✨ 12 颗青豆一字排满！' : `已精准夹串 ${skeweredPeas.length}/${peas.length} 颗青豆`, '#15803D');
  }

  function drawSinglePea(ctx, x, y, r, hue, withShadow) {
    if (withShadow) {
      ctx.fillStyle = 'rgba(40, 56, 26, 0.22)';
      ctx.beginPath(); ctx.ellipse(x + 2.5, y + 4.5, r * 0.96, r * 0.76, 0, 0, Math.PI * 2); ctx.fill();
    }
    const pg = ctx.createRadialGradient(x - r * 0.34, y - r * 0.34, r * 0.1, x, y, r * 1.05);
    pg.addColorStop(0, _hsl(hue + 8, 78, 70));
    pg.addColorStop(0.42, _hsl(hue, 66, 46));
    pg.addColorStop(0.84, _hsl(hue - 4, 64, 30));
    pg.addColorStop(1, _hsl(hue - 8, 60, 20));
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();

    // 嫩绿豆脐小凹点
    ctx.fillStyle = 'rgba(220, 255, 195, 0.38)';
    ctx.beginPath(); ctx.ellipse(x + r * 0.25, y + r * 0.2, r * 0.22, r * 0.12, 0.5, 0, Math.PI * 2); ctx.fill();
    // 晶莹露珠镜面高光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.32, y - r * 0.32, r * 0.28, r * 0.18, -0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath(); ctx.arc(x + r * 0.14, y - r * 0.44, r * 0.11, 0, Math.PI * 2); ctx.fill();
  }

  function drawSilverFork(ctx, fx, fy) {
    // 叉槽高度随串满数量足够容纳 12 颗紧密对齐的青豆
    const slotH = 228;
    const slotHalfW = 14.5;
    const prongW = 7.5;
    const topShoulderY = fy - slotH + 16;

    ctx.save();
    // 银叉柔和投影
    ctx.fillStyle = 'rgba(30, 41, 59, 0.16)';
    ctx.beginPath();
    ctx.roundRect(fx - slotHalfW - prongW + 5, topShoulderY + 12, (slotHalfW + prongW) * 2, slotH + 8, 8);
    ctx.fill();

    // 不锈钢拉丝质感渐变
    const steelG = ctx.createLinearGradient(fx - 26, 0, fx + 26, 0);
    steelG.addColorStop(0, '#64748B');
    steelG.addColorStop(0.24, '#F1F5F9');
    steelG.addColorStop(0.48, '#CBD5E1');
    steelG.addColorStop(0.76, '#F8FAFC');
    steelG.addColorStop(1, '#475569');

    // 手柄（向上延伸出顶部）
    ctx.fillStyle = steelG;
    ctx.beginPath();
    ctx.moveTo(fx - 10, topShoulderY - 140);
    ctx.lineTo(fx + 10, topShoulderY - 140);
    ctx.lineTo(fx + 7.5, topShoulderY - 22);
    ctx.quadraticCurveTo(fx + 8, topShoulderY, fx + slotHalfW + prongW, topShoulderY + 18);
    ctx.lineTo(fx + slotHalfW + prongW, fy + 26);
    ctx.lineTo(fx + slotHalfW + prongW * 0.45, fy + 38);
    ctx.lineTo(fx + slotHalfW, fy + 24);
    ctx.lineTo(fx + slotHalfW, topShoulderY + 26);
    ctx.quadraticCurveTo(fx, topShoulderY + 12, fx - slotHalfW, topShoulderY + 26);
    ctx.lineTo(fx - slotHalfW, fy + 24);
    ctx.lineTo(fx - slotHalfW - prongW * 0.45, fy + 38);
    ctx.lineTo(fx - slotHalfW - prongW, fy + 26);
    ctx.lineTo(fx - slotHalfW - prongW, topShoulderY + 18);
    ctx.quadraticCurveTo(fx - 8, topShoulderY, fx - 7.5, topShoulderY - 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 已经稳稳夹在叉槽里、笔直一字排开的青豆列！
    const stepY = 17.5;
    for (let k = 0; k < skeweredPeas.length; k++) {
      const pea = peas[skeweredPeas[k]];
      const pySlot = topShoulderY + 36 + k * stepY;
      drawSinglePea(ctx, fx, pySlot, 12.6, pea.hue, false);
    }
    ctx.restore();
  }

  function drawMiniPill(ctx, cx, y, text, color) {
    ctx.save();
    ctx.font = '700 11.5px system-ui, -apple-system, sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + 22, ph = 24;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
    ctx.beginPath(); ctx.roundRect(cx - pw * 0.5, y - ph * 0.5, pw, ph, 999); ctx.fill();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = color;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, y + 0.5);
    ctx.restore();
  }

  function drawStar4(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rad = i % 2 === 0 ? r : r * 0.25;
      if (i === 0) ctx.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
      else ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill();
  }

  function draw(ctx) {
    const id = M().id;
    if (id === 'chives') drawChives(ctx);
    else if (id === 'tangerine') drawTangerine(ctx);
    else if (id === 'ticket') drawTicket(ctx);
    else if (id === 'peas') drawPeas(ctx);
  }

  // =========================================================================
  // 底部操作区 UI（严格对齐 app.js renderUI / onAction 标准接口）
  // =========================================================================
  function renderUI() {
    const id = M().id;
    let stat = '';
    let actLabel = '✨ 重置';
    if (id === 'chives') {
      const cutCnt = chives.filter(c => c.cut).length;
      stat = `第${chiveCropNum}茬 · <b>${cutCnt}/${chives.length}</b>`;
      actLabel = '🌧️ 浇水催生';
    } else if (id === 'tangerine') {
      const rem = piths.filter(p => !p.peeled).length;
      stat = rem === 0 ? '全部剥净 ✨' : `剩 <b>${rem}</b> 根白丝`;
      actLabel = '🍊 换新橘子';
    } else if (id === 'ticket') {
      stat = `已撕 <b>${ticketCount}</b> 张`;
      actLabel = '🎫 换新票';
    } else if (id === 'peas') {
      stat = `已串 <b>${skeweredPeas.length}/${peas.length}</b> 颗`;
      actLabel = '🫛 再来一盘';
    }
    return `
      <div class="sub-pills">
        ${MODES.map((m, i) => `<button class="pill ${i === modeIdx ? 'on' : ''}" data-act="mode" data-v="${i}">${m.name}</button>`).join('')}
      </div>
      <div class="sub-stat-bar">
        <span class="mini-stat">${stat}</span>
        <span class="stat-hint">${id === 'chives' ? '左右滑动割韭菜 · 或一键横扫' : (id === 'ticket' ? '沿虚线孔眼一撕到底' : '强迫症极致舒爽')}</span>
      </div>
      <div class="sub-actions ${id === 'chives' ? 'wide-grid cols-2' : ''}">
        ${id === 'chives'
          ? `<button class="act-btn" data-act="reset">${actLabel}</button><button class="act-btn primary-press" data-act="sweep">⚡ 一键横扫</button>`
          : `<button class="act-btn primary-press" data-act="reset">${actLabel}</button>`}
      </div>`;
  }

  function onAction(act, val) {
    const id = M().id;
    if (act === 'mode') {
      modeIdx = Number(val) || 0;
      initCurrentMode();
      ASMR.ratchetTick(1, 0);
      host && host.refreshUI();
    } else if (act === 'sweep' && id === 'chives') {
      const y = H * 0.67 - 24;
      sickleX = W * 0.15; sickleY = y;
      sickleTrail = [{ x: 24, y, life: 1 }, { x: W * 0.5, y, life: 1 }, { x: W - 24, y, life: 1 }];
      sliceChivesSegment(16, y, W - 16, y);
      sickleX = W * 0.84;
    } else if (act === 'reset') {
      if (id === 'chives') {
        chiveCropNum++;
        initChives(true);
        ASMR.chiveRegrow(0);
        host && host.toast(`哗啦浇水！第 ${chiveCropNum} 茬鲜嫩韭菜破土长出来啦 🌿`);
      } else if (id === 'tangerine') {
        initTangerine();
        ASMR.pithSnap(0);
        host && host.toast('换上一颗带满白丝的新橘子 🍊');
      } else if (id === 'ticket') {
        initTicket(true);
        ASMR.paperTearFinish(0);
      } else if (id === 'peas') {
        initPeas();
        ASMR.ceramicClink(0);
        host && host.toast('12 颗水灵灵的新青豆滚入盘中 🫛');
      }
      host && host.refreshUI();
    }
  }

  function onExit() {
    pointerDown = false;
    activePith = null;
  }

  return {
    id: 'ocd',
    name: '写实割韭菜',
    MODES,
    get hint() { return M().hint; },
    init, onExit, setMode, resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
  };
})();
