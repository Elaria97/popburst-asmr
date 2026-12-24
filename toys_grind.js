/* 玩法 22 & 23 · 写实强迫症折断 & 古法研磨工坊（2 款高拟真 3D ASMR 玩具）
 * 1. 🖍️ 掰粉笔 & 掰树枝 (ToySnap / snap_sticks)：
 *    4 种极致材质（干脆白粉笔 / 马卡龙彩粉笔束 / 干枯老松枝 / 干脆细竹节），
 *    支持按住往下掰弯听木纤维吱嘎/粉笔裂响，咔嚓折断后可继续递归掰短、漫天粉笔灰与木刺飞溅！
 * 2. 🥣 古法研磨工坊 (ToyGrind / grinder_lab)：
 *    3 种专业 3D 研磨器（日式陶瓷齿研磨盘 / 复古黄铜手摇咖啡磨 / 粗陶棱纹擂钵木杵）
 *    × 4 种拟真原料（鲜嫩铁棍山药 / 深度烘焙咖啡豆 / 炒香黑芝麻 / 宇治碾茶叶）= 12 种自由搭配！
 */

const ToySnap = (() => {
  const KINDS = [
    {
      id: 'white_chalk', sfx: 'chalk', name: '🖍️ 脆白粉笔',
      desc: '干脆石膏粉笔 · 咔嗒折断扬粉尘',
      bgTop: '#F7F1E8', bgBot: '#E8DDCE',
      colors: [{ base: '#F7F5F0', hi: '#FFFFFF', mid: '#EBE7DF', lo: '#CBC5BA', core: '#FFFFFF', dust: 'rgba(255,254,250,0.88)', wrap: '#475569' }],
      count: 2, rad: 15.5, len: 218,
    },
    {
      id: 'pastel_chalk', sfx: 'chalk', name: '🌈 彩粉笔束',
      desc: '马卡龙粉笔 · 缤纷彩灰脆爆',
      bgTop: '#FAF3EE', bgBot: '#ECE1D6',
      colors: [
        { base: '#F5B5C7', hi: '#FCE4EC', mid: '#EE9CB4', lo: '#C7728C', core: '#F9CEDB', dust: 'rgba(248,186,204,0.88)', wrap: '#9D174D' },
        { base: '#A9DEC8', hi: '#E1F7EE', mid: '#8BCFB4', lo: '#5DA389', core: '#C8EFE0', dust: 'rgba(176,232,208,0.88)', wrap: '#0F766E' },
        { base: '#F8DF95', hi: '#FEF5D4', mid: '#EFCB6E', lo: '#C49D42', core: '#FCECB8', dust: 'rgba(250,224,148,0.88)', wrap: '#B45309' },
      ],
      count: 3, rad: 13.5, len: 204,
    },
    {
      id: 'pine_twig', sfx: 'twig', name: '🪵 干枯老松枝',
      desc: '自然树皮老枝 · 嘎吱弯折脆裂木丝',
      bgTop: '#F3ECE2', bgBot: '#DFD2BF',
      colors: [{ base: '#6E4F37', hi: '#9C7858', mid: '#5D402B', lo: '#352215', core: '#E6CDA4', dust: 'rgba(176,136,88,0.82)', wrap: null }],
      count: 2, rad: 12.8, len: 236,
    },
    {
      id: 'bamboo', sfx: 'bamboo', name: '🎋 干脆细竹',
      desc: '晒干竹节 · 中空清冽啪咚脆断',
      bgTop: '#F4F2E8', bgBot: '#E2DFCE',
      colors: [{ base: '#D8BA7C', hi: '#F3E1B4', mid: '#C5A25F', lo: '#846632', core: '#F1E2BA', dust: 'rgba(218,188,126,0.78)', wrap: null }],
      count: 2, rad: 13.0, len: 232,
    },
  ];

  // 确定性表面细微斑点（粉笔气孔 / 树皮苔藓点，零闪烁）
  const SPECKS = Array.from({ length: 44 }, (_, i) => ({
    u: ((i * 37 + 11) % 92) / 100 - 0.46,
    v: ((i * 53 + 7) % 160) / 100 - 0.80,
    r: 0.7 + (i % 4) * 0.55,
    dark: i % 3 !== 0,
    len: 4 + (i % 5) * 3.5,
  }));

  let host = null;
  let W = 390, H = 560;
  let kindIdx = 0;
  let sticks = [];
  let dustClouds = [];
  let crumbs = [];
  let snapCount = 0;
  let clock = 0;

  // 触控弯曲状态
  let activeStick = null;
  let dragStartY = 0;
  let dragStartX = 0;
  let lastBendSfx = 0;
  let pointerMoved = false;

  const K = () => KINDS[kindIdx];

  function makeStick(x, y, len, rad, angle, pal, kindId, snapLevel, leftJagged, rightJagged) {
    return {
      x, y, len, rad, angle, pal, kindId, snapLevel,
      vx: 0, vy: 0, vrot: 0,
      bend: 0, bendDir: 1,
      leftJagged: !!leftJagged,
      rightJagged: !!rightJagged,
      seed: Math.random() * 100,
      hasWrap: (kindId === 'white_chalk' || kindId === 'pastel_chalk') && snapLevel === 0,
      subTwig: kindId === 'pine_twig' && snapLevel === 0 ? (Math.random() < 0.5 ? -1 : 1) : 0,
      nodes: kindId === 'bamboo' ? [-0.28, 0.24] : [],
      flash: 0,
    };
  }

  function initBatch() {
    const k = K();
    sticks = [];
    dustClouds = [];
    crumbs = [];
    activeStick = null;
    const cy = H * 0.47;
    const gap = k.count === 3 ? 52 : 66;
    const startY = cy - ((k.count - 1) * gap) * 0.5;
    for (let i = 0; i < k.count; i++) {
      const pal = k.colors[i % k.colors.length];
      const ang = (i - (k.count - 1) * 0.5) * 0.045 + (Math.random() - 0.5) * 0.03;
      const len = Math.min(W * 0.68, k.len) * (0.95 + (i % 2) * 0.05);
      sticks.push(makeStick(W * 0.5, startY + i * gap, len, k.rad, ang, pal, k.id, 0, false, false));
    }
  }

  function snapStick(st, splitRatio = 0.5) {
    const idx = sticks.indexOf(st);
    if (idx < 0 || st.len < 44) return false;
    const k = K();
    const r = Math.max(0.36, Math.min(0.64, splitRatio));
    const lenL = st.len * r - 2;
    const lenR = st.len * (1 - r) - 2;
    const cos = Math.cos(st.angle), sin = Math.sin(st.angle);
    // 断口世界坐标
    const splitOffset = (r - 0.5) * st.len;
    const bx = st.x + cos * splitOffset;
    const by = st.y + sin * splitOffset + st.bend * 12 * st.bendDir;

    const cxL = bx - cos * (lenL * 0.5 + 5);
    const cyL = by - sin * (lenL * 0.5 + 5);
    const cxR = bx + cos * (lenR * 0.5 + 5);
    const cyR = by + sin * (lenR * 0.5 + 5);

    const pL = makeStick(cxL, cyL, lenL, st.rad, st.angle - 0.14 * st.bendDir, st.pal, st.kindId, st.snapLevel + 1, st.leftJagged, true);
    const pR = makeStick(cxR, cyR, lenR, st.rad, st.angle + 0.14 * st.bendDir, st.pal, st.kindId, st.snapLevel + 1, true, st.rightJagged);
    pL.vx = -cos * (56 + Math.random() * 28) - sin * (18 * st.bendDir);
    pL.vy = -sin * (56 + Math.random() * 28) + cos * (24 * st.bendDir) - 18;
    pL.vrot = (-1.6 - Math.random() * 1.4) * st.bendDir;
    pL.flash = 1;

    pR.vx = cos * (56 + Math.random() * 28) - sin * (18 * st.bendDir);
    pR.vy = sin * (56 + Math.random() * 28) + cos * (24 * st.bendDir) - 18;
    pR.vrot = (1.6 + Math.random() * 1.4) * st.bendDir;
    pR.flash = 1;

    sticks.splice(idx, 1, pL, pR);
    if (sticks.length > 14) {
      // 保留最长可掰的片段，移除最旧超短碎节
      const shortIdx = sticks.findIndex(s => s.len < 46);
      if (shortIdx >= 0) sticks.splice(shortIdx, 1);
    }

    // 1. 漫天粉笔灰雾气团 / 木屑烟尘
    const isChalk = k.sfx === 'chalk';
    const cloudN = isChalk ? 12 : 5;
    for (let i = 0; i < cloudN; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 16 + Math.random() * (isChalk ? 62 : 34);
      dustClouds.push({
        x: bx + (Math.random() - 0.5) * 14,
        y: by + (Math.random() - 0.5) * 14,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 14,
        r: (isChalk ? 10 : 6) + Math.random() * (isChalk ? 16 : 8),
        col: st.pal.dust,
        life: 1,
      });
    }

    // 2. 飞溅粉笔碎渣 / 尖锐木刺与树皮碎屑（落在桌面上持久可见！）
    const crumbN = isChalk ? 20 : 14;
    for (let i = 0; i < crumbN; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 48 + Math.random() * 145;
      crumbs.push({
        x: bx + (Math.random() - 0.5) * 10,
        y: by + (Math.random() - 0.5) * 10,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        w: isChalk ? (2.2 + Math.random() * 3.8) : (4.5 + Math.random() * 8.5),
        h: isChalk ? (1.8 + Math.random() * 3.0) : (1.3 + Math.random() * 2.2),
        col: i % 3 === 0 ? st.pal.core : (i % 2 === 0 ? st.pal.base : st.pal.hi),
        restY: Math.min(H - 135, by + 18 + Math.random() * 76),
        settled: false,
      });
    }
    if (crumbs.length > 96) crumbs.splice(0, crumbs.length - 96);

    snapCount++;
    const scale = st.len / 210;
    ASMR.stickSnap(k.sfx, scale, Math.max(-0.7, Math.min(0.7, (bx - W * 0.5) / (W * 0.5))));
    if (host) {
      host.shake(isChalk ? 1.8 : 2.6);
      const word = isChalk ? (st.snapLevel === 0 ? '咔嗒—脆断! 🖍️' : '啪! 碎粉飞扬') : (k.sfx === 'bamboo' ? '啪咚—脆竹!' : '咔嚓—折断! 🪵');
      host.addScore(6, bx, by - 26, word, isChalk ? '#64748B' : '#78350F');
      host.refreshUI();
    }
    return true;
  }

  function hitStick(x, y) {
    let best = null, bestD = 999;
    for (let i = sticks.length - 1; i >= 0; i--) {
      const s = sticks[i];
      if (s.len < 44) continue;
      const dx = x - s.x, dy = y - s.y;
      const lx = dx * Math.cos(-s.angle) - dy * Math.sin(-s.angle);
      const ly = dx * Math.sin(-s.angle) + dy * Math.cos(-s.angle);
      if (Math.abs(lx) <= s.len * 0.56 && Math.abs(ly) <= s.rad + 22) {
        const d = Math.abs(ly);
        if (d < bestD) { bestD = d; best = s; }
      }
    }
    return best;
  }

  function init(h) { host = h; initBatch(); }
  function resize(w, h) { W = w; H = h; initBatch(); }

  function onDown(x, y) {
    dragStartX = x; dragStartY = y; pointerMoved = false;
    activeStick = hitStick(x, y);
    if (!activeStick) {
      // 轻点空白处时自动选中最长可掰的一根，容错极佳
      const cand = sticks.filter(s => s.len >= 44).sort((a, b) => b.len - a.len)[0];
      if (cand) activeStick = cand;
    }
    if (activeStick) {
      activeStick.bend = 0.16;
      ASMR.stickBend(K().sfx, 0.25, (activeStick.x - W * 0.5) / (W * 0.5));
    }
  }

  function onMove(x, y) {
    if (!activeStick) return;
    const dy = y - dragStartY;
    const dist = Math.hypot(x - dragStartX, dy);
    if (dist > 7) pointerMoved = true;
    activeStick.bendDir = dy >= 0 ? 1 : -1;
    const targetBend = Math.min(1.05, Math.abs(dy) / 54 + dist / 150);
    activeStick.bend = Math.max(activeStick.bend, targetBend);
    const now = performance.now();
    if (activeStick.bend > 0.22 && now - lastBendSfx > 75) {
      lastBendSfx = now;
      ASMR.stickBend(K().sfx, activeStick.bend, (activeStick.x - W * 0.5) / (W * 0.5));
    }
    if (activeStick.bend >= 0.96) {
      const st = activeStick;
      activeStick = null;
      snapStick(st, 0.48 + (Math.random() - 0.5) * 0.14);
    }
  }

  function onUp() {
    if (!activeStick) return;
    const st = activeStick;
    activeStick = null;
    if (!pointerMoved || st.bend > 0.42) {
      // 干脆轻点一下直接折断！
      st.bend = 0.85;
      snapStick(st, 0.48 + (Math.random() - 0.5) * 0.14);
    }
  }

  function update(dt) {
    clock += dt;
    const padX = 36, minY = 128, maxY = H - 148;
    for (const s of sticks) {
      if (s !== activeStick && s.bend > 0) s.bend = Math.max(0, s.bend - dt * 5.2);
      if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 4.5);
      if (Math.abs(s.vx) > 0.4 || Math.abs(s.vy) > 0.4 || Math.abs(s.vrot) > 0.01) {
        s.x += s.vx * dt; s.y += s.vy * dt; s.angle += s.vrot * dt;
        const damp = Math.pow(0.018, dt);
        s.vx *= damp; s.vy *= damp; s.vrot *= damp;
        if (s.x < padX + s.len * 0.28) { s.x = padX + s.len * 0.28; s.vx = Math.abs(s.vx) * 0.3; }
        if (s.x > W - padX - s.len * 0.28) { s.x = W - padX - s.len * 0.28; s.vx = -Math.abs(s.vx) * 0.3; }
        if (s.y < minY) { s.y = minY; s.vy = Math.abs(s.vy) * 0.3; }
        if (s.y > maxY) { s.y = maxY; s.vy = -Math.abs(s.vy) * 0.3; }
      }
    }
    // 轻微防重叠推开，让折断的短截整齐散落不堆死
    for (let i = 0; i < sticks.length; i++) {
      for (let j = i + 1; j < sticks.length; j++) {
        const a = sticks[i], b = sticks[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const minD = (a.rad + b.rad) * 1.55;
        if (d < minD) {
          const push = (minD - d) * 0.08;
          const nx = dx / d, ny = dy / d;
          a.x -= nx * push; a.y -= ny * push;
          b.x += nx * push; b.y += ny * push;
        }
      }
    }
    for (let i = dustClouds.length - 1; i >= 0; i--) {
      const c = dustClouds[i];
      c.x += c.vx * dt; c.y += c.vy * dt;
      c.vx *= Math.pow(0.18, dt); c.vy *= Math.pow(0.24, dt);
      c.r += dt * 16;
      c.life -= dt * 1.05;
      if (c.life <= 0) dustClouds.splice(i, 1);
    }
    for (const cr of crumbs) {
      if (!cr.settled) {
        cr.vy += 380 * dt;
        cr.x += cr.vx * dt; cr.y += cr.vy * dt; cr.rot += cr.vrot * dt;
        if (cr.y >= cr.restY) {
          cr.y = cr.restY; cr.vx = 0; cr.vy = 0; cr.vrot = 0; cr.settled = true;
        }
      }
    }
  }

  function drawOneStick(ctx, s) {
    const halfL = s.len * 0.5;
    const r = s.rad;
    const bendPx = s.bend * 14 * s.bendDir;
    const isChalk = s.kindId === 'white_chalk' || s.kindId === 'pastel_chalk';
    const isTwig = s.kindId === 'pine_twig';
    const isBamboo = s.kindId === 'bamboo';

    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);

    // 1. 桌面柔和接触投影
    ctx.save();
    ctx.fillStyle = 'rgba(62, 42, 22, 0.16)';
    ctx.beginPath();
    ctx.moveTo(-halfL + 3, 12);
    ctx.quadraticCurveTo(0, 12 + bendPx * 0.55, halfL - 3, 12);
    ctx.lineWidth = r * 1.65;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(62, 42, 22, 0.14)';
    ctx.stroke();
    ctx.restore();

    // 2. 老松枝天然小侧芽枝
    if (isTwig && s.subTwig) {
      ctx.save();
      ctx.strokeStyle = s.pal.lo;
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(halfL * 0.22, s.subTwig * (r * 0.4));
      ctx.quadraticCurveTo(halfL * 0.34, s.subTwig * (r + 14), halfL * 0.46, s.subTwig * (r + 22));
      ctx.stroke();
      ctx.strokeStyle = s.pal.hi;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(halfL * 0.23, s.subTwig * (r * 0.4) - 1);
      ctx.quadraticCurveTo(halfL * 0.34, s.subTwig * (r + 13), halfL * 0.45, s.subTwig * (r + 21));
      ctx.stroke();
      ctx.restore();
    }

    // 3. 构造弯曲后的 3D 圆柱轮廓路径（含真实折断锯齿横断面！）
    function traceStickPath() {
      ctx.beginPath();
      // 上缘弧线（弯曲时中间凸起）
      ctx.moveTo(-halfL, -r);
      ctx.quadraticCurveTo(0, -r + bendPx, halfL, -r);
      // 右端（断口锯齿 或 平滑圆柱端面）
      if (s.rightJagged) {
        ctx.lineTo(halfL + (isTwig ? 8 : 3.5), -r * 0.48);
        ctx.lineTo(halfL - (isTwig ? 3 : 2.2), 0);
        ctx.lineTo(halfL + (isTwig ? 7 : 3.0), r * 0.52);
        ctx.lineTo(halfL, r);
      } else {
        ctx.quadraticCurveTo(halfL + 4.5, 0, halfL, r);
      }
      // 下缘弧线
      ctx.quadraticCurveTo(0, r + bendPx, -halfL, r);
      // 左端
      if (s.leftJagged) {
        ctx.lineTo(-halfL - (isTwig ? 8 : 3.5), r * 0.46);
        ctx.lineTo(-halfL + (isTwig ? 3 : 2.2), 0);
        ctx.lineTo(-halfL - (isTwig ? 7 : 3.0), -r * 0.50);
        ctx.lineTo(-halfL, -r);
      } else {
        ctx.quadraticCurveTo(-halfL - 4.5, 0, -halfL, -r);
      }
      ctx.closePath();
    }

    ctx.save();
    traceStickPath();
    // 3D 圆柱受光渐变
    const cylG = ctx.createLinearGradient(0, -r + bendPx * 0.3, 0, r + bendPx * 0.3);
    cylG.addColorStop(0.00, s.pal.base);
    cylG.addColorStop(0.24, s.pal.hi);
    cylG.addColorStop(0.58, s.pal.mid);
    cylG.addColorStop(0.88, s.pal.lo);
    cylG.addColorStop(1.00, s.pal.mid);
    ctx.fillStyle = cylG;
    ctx.fill();
    ctx.clip();

    // 材质精细表皮纹理
    if (isChalk) {
      // 哑光微孔石膏颗粒感
      for (const sp of SPECKS) {
        ctx.fillStyle = sp.dark ? 'rgba(110, 102, 92, 0.11)' : 'rgba(255, 255, 255, 0.42)';
        ctx.beginPath();
        ctx.arc(sp.u * s.len, sp.v * r + bendPx * 0.45, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
      // 中段极简牛皮/深色防脏握持纸圈（未断新粉笔专属细节！）
      if (s.hasWrap) {
        ctx.fillStyle = s.pal.wrap;
        ctx.globalAlpha = 0.22;
        ctx.fillRect(-16, -r - 4, 32, r * 2 + 18);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(-16, -r); ctx.lineTo(-16, r + bendPx); ctx.moveTo(16, -r); ctx.lineTo(16, r + bendPx); ctx.stroke();
      }
    } else if (isTwig) {
      // 粗粝干树皮纵向沟裂与老树结
      ctx.strokeStyle = 'rgba(34, 18, 8, 0.42)';
      for (let i = -3; i <= 3; i++) {
        ctx.lineWidth = i % 2 === 0 ? 1.5 : 0.9;
        ctx.beginPath();
        ctx.moveTo(-halfL, i * (r * 0.28));
        ctx.quadraticCurveTo(0, i * (r * 0.28) + bendPx + Math.sin(i * 2.1 + s.seed) * 2.4, halfL, i * (r * 0.28));
        ctx.stroke();
      }
      // 树皮亮棱与淡灰地衣斑点
      for (const sp of SPECKS.slice(0, 18)) {
        ctx.fillStyle = sp.dark ? 'rgba(42, 24, 12, 0.34)' : 'rgba(182, 174, 148, 0.26)';
        ctx.fillRect(sp.u * s.len, sp.v * r * 0.8 + bendPx * 0.4, sp.len, 1.3);
      }
      // 天然木节小疤
      ctx.fillStyle = 'rgba(42, 24, 12, 0.55)';
      ctx.beginPath(); ctx.ellipse(-halfL * 0.3, -r * 0.12 + bendPx * 0.4, 5.5, 3.2, 0.2, 0, Math.PI * 2); ctx.fill();
    } else if (isBamboo) {
      // 细竹纵向光泽纤维 + 标志性凸起竹节环
      ctx.strokeStyle = 'rgba(255, 250, 224, 0.38)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-halfL, -r * 0.36); ctx.quadraticCurveTo(0, -r * 0.36 + bendPx, halfL, -r * 0.36); ctx.stroke();
      for (const nf of s.nodes) {
        const nx = nf * s.len;
        ctx.strokeStyle = 'rgba(92, 66, 26, 0.58)';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(nx, -r - 2); ctx.quadraticCurveTo(nx + 2.5, bendPx * 0.6, nx, r + 4); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 248, 214, 0.65)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(nx + 2.5, -r - 2); ctx.quadraticCurveTo(nx + 4.5, bendPx * 0.6, nx + 2.5, r + 4); ctx.stroke();
      }
    }

    // 弯曲受力时的中段应力裂纹预告（逼近折断瞬间视觉张力拉满！）
    if (s.bend > 0.28) {
      ctx.strokeStyle = isChalk ? 'rgba(96, 86, 78, 0.65)' : 'rgba(248, 226, 184, 0.85)';
      ctx.lineWidth = 1.2 + s.bend * 1.4;
      ctx.beginPath();
      const topSign = -s.bendDir;
      ctx.moveTo(0, topSign * r + bendPx);
      ctx.lineTo(3, topSign * r * 0.45 + bendPx);
      ctx.lineTo(-2.5, bendPx * 0.9);
      ctx.stroke();
    }
    ctx.restore();

    // 4. 立体折断截面（树枝露出浅白纤维木芯，粉笔露出颗粒石膏截面！）
    if (s.rightJagged) {
      ctx.fillStyle = s.pal.core;
      ctx.beginPath();
      ctx.ellipse(halfL + 0.5, 0, isTwig ? 4.8 : 3.6, r * 0.86, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(96, 74, 52, 0.25)'; ctx.lineWidth = 0.9; ctx.stroke();
    }
    if (s.leftJagged) {
      ctx.fillStyle = s.pal.core;
      ctx.beginPath();
      ctx.ellipse(-halfL - 0.5, 0, isTwig ? 4.8 : 3.6, r * 0.86, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(96, 74, 52, 0.25)'; ctx.lineWidth = 0.9; ctx.stroke();
    }

    // 外轮廓极细微柔边
    traceStickPath();
    ctx.strokeStyle = isChalk ? 'rgba(130, 120, 108, 0.26)' : 'rgba(52, 34, 18, 0.34)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();
  }

  function draw(ctx) {
    const k = K();
    // 1. 暖米影棚手作桌面（带柔和窗光斜影）
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, k.bgTop);
    bg.addColorStop(1, k.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, -24, W, H + 104);

    // 柔和日光窗格光影
    ctx.save();
    const sunG = ctx.createLinearGradient(0, 60, W * 0.72, H * 0.78);
    sunG.addColorStop(0, 'rgba(255, 253, 248, 0.55)');
    sunG.addColorStop(0.55, 'rgba(255, 253, 248, 0.14)');
    sunG.addColorStop(1, 'rgba(120, 96, 72, 0.06)');
    ctx.fillStyle = sunG;
    ctx.fillRect(0, -24, W, H + 104);
    ctx.restore();

    // 顶部状态浮胶囊
    const canSnapCount = sticks.filter(s => s.len >= 44).length;
    ctx.save();
    const txt = `已掰断 ${snapCount} 次 · 可折 ${canSnapCount} 截`;
    ctx.font = '700 11.5px -apple-system, "PingFang SC", sans-serif';
    const tw = ctx.measureText(txt).width + 28;
    ctx.fillStyle = 'rgba(255, 252, 246, 0.84)';
    ctx.beginPath(); ctx.roundRect(W * 0.5 - tw * 0.5, 96, tw, 28, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#57534E'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, W * 0.5, 110);
    ctx.restore();

    // 2. 落在桌面上的碎粉笔渣 / 木刺碎屑
    for (const cr of crumbs) {
      ctx.save();
      ctx.translate(cr.x, cr.y);
      ctx.rotate(cr.rot);
      ctx.fillStyle = cr.col;
      ctx.fillRect(-cr.w * 0.5, -cr.h * 0.5, cr.w, cr.h);
      ctx.restore();
    }

    // 3. 逐根渲染 3D 粉笔 / 树枝 / 竹节
    for (const s of sticks) drawOneStick(ctx, s);

    // 4. 漂浮细腻粉笔灰云雾
    for (const c of dustClouds) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, c.life * 0.72);
      const dg = ctx.createRadialGradient(c.x, c.y, 1, c.x, c.y, c.r);
      dg.addColorStop(0, c.col);
      dg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 极简引导（首次未掰时显示）
    if (snapCount === 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(110, 88, 66, 0.56)';
      ctx.font = '700 11.5px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('↓ 按住中段往下掰弯，或直接轻点咔嚓折断', W * 0.5, H * 0.71);
      ctx.restore();
    }
  }

  function renderUI() {
    const k = K();
    const canSnap = sticks.some(s => s.len >= 44);
    return `
      <div class="sub-pills">
        ${KINDS.map((m, i) => `<button class="pill ${i === kindIdx ? 'on' : ''}" data-act="kind" data-v="${i}">${m.name}</button>`).join('')}
      </div>
      <div class="sub-stat-bar">
        <span>${k.desc}</span>
        <span class="stat-hint">碎片 <b>${sticks.length}</b> 截</span>
      </div>
      <div class="sub-actions wide-grid cols-2">
        <button class="act-btn" data-act="reset">🔄 换新一批</button>
        <button class="act-btn primary-press" data-act="snap">${canSnap ? '💥 咔嚓掰一截' : '✨ 换新一批'}</button>
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'kind') {
      kindIdx = +val;
      initBatch();
      ASMR.ratchetTick(kindIdx, 0);
      host && host.refreshUI();
    } else if (act === 'snap') {
      const longest = sticks.filter(s => s.len >= 44).sort((a, b) => b.len - a.len)[0];
      if (longest) {
        longest.bend = 0.85;
        snapStick(longest, 0.48 + (Math.random() - 0.5) * 0.14);
      } else {
        initBatch();
        ASMR.ratchetTick(2, 0);
        host && host.refreshUI();
      }
    } else if (act === 'reset') {
      initBatch();
      ASMR.ratchetTick(1, 0);
      host && host.toast(`已换上全新「${K().name}」`);
      host && host.refreshUI();
    }
  }

  function onExit() { activeStick = null; }

  return {
    id: 'snap_sticks',
    name: '掰粉笔 & 树枝',
    dark: false,
    hint: '按住中段往下掰弯或轻点折断，听干脆粉笔灰与枯枝咔嚓脆裂！',
    init, onExit, resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
  };
})();


/* ============================================================================
 * 玩法 23 · 古法研磨工坊 (ToyGrind / grinder_lab)
 * 3 种专业 3D 研磨器（陶瓷研磨盘 / 手摇咖啡磨 / 粗陶擂钵）× 4 种精选食材（山药 / 咖啡豆 / 黑芝麻 / 抹茶）
 * ============================================================================ */
const ToyGrind = (() => {
  const GRINDERS = [
    { id: 'plate',  name: '🥣 陶瓷研磨盘', hint: '按住食材在瓷齿上来回摩擦，擦出丝滑细腻泥/粉！' },
    { id: 'mill',   name: '⚙️ 手摇咖啡磨', hint: '画圈摇动黄铜曲柄（或按住按钮），咔嚓磨出满瓶细粉！' },
    { id: 'mortar', name: '🪨 粗陶擂钵',   hint: '按住花椒木杵沿陶棱画圈研磨，捣出浓郁细膏！' },
  ];

  const ITEMS = [
    {
      id: 'yam', name: '🥔 铁棍山药', tab: '🥔 山药', short: '山药泥',
      desc: '陶瓷齿擦鲜山药 · 绵密雪白拉丝山药泥',
      solidHi: '#FFFDF7', solidMid: '#F2E7D3', solidLo: '#D4C0A0', skin: '#9E7A56',
      pasteHi: '#FFFFFF', pasteMid: '#FBF6EC', pasteLo: '#E9DFCE',
      wet: true, aroma: 'rgba(255,255,255,0.45)',
      toast: '绵密丝滑的雪白山药泥磨好啦！🥔✨',
    },
    {
      id: 'coffee', name: '☕ 烘焙咖啡豆', tab: '☕ 咖啡豆', short: '浓缩细粉',
      desc: '中深烘阿拉比卡 · 咔嚓脆磨满室咖啡香',
      solidHi: '#7C4B2A', solidMid: '#4A2814', solidLo: '#261308', skin: '#3B1E0D',
      pasteHi: '#7A4C2C', pasteMid: '#52301A', pasteLo: '#2C180B',
      wet: false, aroma: 'rgba(186,142,98,0.34)',
      toast: '香气扑鼻的手磨浓缩咖啡粉完工！☕✨',
    },
    {
      id: 'sesame', name: '🌰 炒香黑芝麻', tab: '🌰 黑芝麻', short: '黑芝麻糊',
      desc: '低温焙炒黑芝麻 · 出油丝滑醇香黑糊',
      solidHi: '#524D58', solidMid: '#26232B', solidLo: '#0F0D12', skin: '#1A171E',
      pasteHi: '#4A454F', pasteMid: '#28252D', pasteLo: '#121016',
      wet: true, aroma: 'rgba(120,108,100,0.28)',
      toast: '油润浓香的石磨黑芝麻糊磨成啦！🌰✨',
    },
    {
      id: 'matcha', name: '🍵 宇治碾茶叶', tab: '🍵 抹茶', short: '抹茶细粉',
      desc: '嫩绿碾茶干叶 · 沙沙细磨翠绿茶粉',
      solidHi: '#7BB652', solidMid: '#4A7C2E', solidLo: '#2A4E18', skin: '#365E20',
      pasteHi: '#9EE068', pasteMid: '#68B43C', pasteLo: '#3E7A22',
      wet: false, aroma: 'rgba(142,216,104,0.32)',
      toast: '如玉般细腻的宇治抹茶粉磨好啦！🍵✨',
    },
  ];

  // 预生成陶瓷铁斑、食材颗粒位置、研磨细粒（零帧间闪烁）
  const CERAMIC_SPECKS = Array.from({ length: 42 }, (_, i) => {
    const a = i * 2.39996;
    const rad = 0.35 + Math.sqrt((i + 0.5) / 42) * 0.63;
    return { ux: Math.cos(a) * rad, uy: Math.sin(a) * rad, r: 0.7 + (i % 3) * 0.45 };
  });
  const SEED_SEEDS = Array.from({ length: 34 }, (_, i) => {
    const a = i * 2.39996;
    const rad = Math.sqrt((i + 0.4) / 34);
    return { a, rad, rot: (i * 1.13) % Math.PI, sz: 0.85 + (i % 4) * 0.12 };
  });
  const YAM_DOTS = Array.from({ length: 30 }, (_, i) => ({
    u: ((i * 29 + 7) % 90) / 100,
    v: ((i * 47 + 13) % 76) / 100 - 0.38,
    r: 0.65 + (i % 3) * 0.32,
  }));
  const PASTE_PUFFS = Array.from({ length: 28 }, (_, i) => {
    const a = i * 2.39996;
    const rad = Math.sqrt((i + 0.5) / 28);
    return { a, rad, sz: 0.14 + (i % 4) * 0.045, ph: i * 1.7 };
  });

  let host = null;
  let W = 390, H = 560;
  let grinderIdx = 0; // 0 plate, 1 mill, 2 mortar
  let itemIdx = 0;    // 0 yam, 1 coffee, 2 sesame, 3 matcha
  let progress = 0;   // 0..1 研磨进度
  let finished = false;
  let clock = 0;
  let pointerDown = false;
  let holdGrind = false;
  let lastPx = 0, lastPy = 0;
  let lastAng = null;
  let lastSfx = 0;
  let lastFloat = 0;
  let lastMoveTs = 0;

  // 3 种研磨器各自实时动作状态
  let plateX = 0, plateY = 0, plateVx = 0; // 食材在研磨盘上的实时摩擦位移
  let millAng = 0;                         // 手摇咖啡磨曲柄旋转角
  let pestleAng = 0.6;                     // 粗陶擂钵木杵绕钵旋转角
  let particles = [];                      // 飞溅细粉 / 山药泡沫 / 香气缕
  let aromaWisps = [];

  const G = () => GRINDERS[grinderIdx];
  const IT = () => ITEMS[itemIdx];

  function resetGrind() {
    progress = 0;
    finished = false;
    plateX = 0; plateY = 0; plateVx = 0;
    particles = [];
    aromaWisps = [];
    for (let i = 0; i < 5; i++) {
      aromaWisps.push({ x: (i - 2) * 24, y: -Math.random() * 60, ph: i * 1.4, r: 14 + Math.random() * 10 });
    }
  }

  function advanceGrind(amount, speed = 1, pan = 0) {
    if (progress >= 1) return;
    const prev = progress;
    progress = Math.min(1, progress + amount);
    const it = IT();
    const g = G();
    const cx = W * 0.5, cy = H * 0.47;

    // 产生与原料匹配的研磨细粒 / 泡沫飞溅
    if (Math.random() < 0.72) {
      const px = g.id === 'plate' ? (cx + plateX * 0.7) : (g.id === 'mortar' ? cx + Math.cos(pestleAng) * 44 : cx + (Math.random() - 0.5) * 42);
      const py = g.id === 'plate' ? (cy + plateY * 0.55) : (g.id === 'mortar' ? cy + Math.sin(pestleAng) * 32 : cy + 48);
      for (let k = 0; k < 2; k++) {
        particles.push({
          x: px + (Math.random() - 0.5) * 16,
          y: py + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 48,
          vy: (g.id === 'mill' ? 24 : -26) + (Math.random() - 0.5) * 28,
          r: (it.wet ? 2.4 : 1.5) + Math.random() * 2.1,
          col: k === 0 ? it.pasteHi : it.pasteMid,
          life: 1,
        });
      }
      if (particles.length > 65) particles.splice(0, particles.length - 65);
    }

    const now = performance.now();
    if (now - lastSfx > 62) {
      lastSfx = now;
      ASMR.grindStroke(g.id, it.id, speed, progress, pan);
    }

    if (host && Math.floor(progress * 28) !== Math.floor(prev * 28)) {
      if (now - lastFloat > 750) {
        lastFloat = now;
        const label = it.id === 'yam' ? '嚓沙—绵密山药泥!' : (it.id === 'coffee' ? '咔嚓—现磨咖啡香!' : (it.id === 'sesame' ? '沙沙—磨出黑芝麻油!' : '唰沙—细腻抹茶粉!'));
        host.addScore(3, cx, cy - 92, label, it.pasteLo);
      } else {
        host.addScore(1, -999, -999, '', it.pasteLo);
      }
    }
    if (host && Math.floor(progress * 100) !== Math.floor(prev * 100)) {
      host.refreshUI();
    }

    if (progress >= 1 && !finished) {
      finished = true;
      holdGrind = false;
      ASMR.chime(0);
      if (host) {
        // 飘字放在器皿上方偏中位置，绝不与顶部 Toast 提示栏重叠！
        host.addScore(25, cx, cy - 36, `✨ 100% ${it.short}!`, it.pasteLo);
        host.toast(it.toast);
        host.refreshUI();
      }
    }
  }

  function init(h) { host = h; resetGrind(); }
  function resize(w, h) { W = w; H = h; }

  function onDown(x, y) {
    pointerDown = true;
    lastPx = x; lastPy = y;
    lastMoveTs = performance.now();
    const cx = W * 0.5, cy = H * 0.49;
    lastAng = Math.atan2(y - cy, x - cx);
    if (G().id === 'plate') {
      plateX = Math.max(-58, Math.min(58, x - cx));
      plateY = Math.max(-44, Math.min(44, y - cy));
    }
    advanceGrind(0.004, 0.9, (x - cx) / (W * 0.5));
  }

  function onMove(x, y) {
    if (!pointerDown) return;
    const now = performance.now();
    const dtMove = Math.min(0.05, Math.max(0.004, (now - lastMoveTs) / 1000));
    lastMoveTs = now;
    const dx = x - lastPx, dy = y - lastPy;
    const vel = Math.hypot(dx, dy);
    const cx = W * 0.5, cy = H * 0.49;
    const g = G();

    if (g.id === 'plate') {
      plateX = Math.max(-58, Math.min(58, x - cx));
      plateY = Math.max(-44, Math.min(44, y - cy));
      plateVx = dx;
      if (vel > 1.5) {
        // 黄金手感速度：手动来回擦磨约 12~15 秒顺滑磨满，既治愈又不拖沓！
        const gain = Math.min(vel * 0.00024, dtMove * 0.082);
        advanceGrind(gain, vel / 8, plateX / 80);
      }
    } else {
      const ang = Math.atan2(y - cy, x - cx);
      let d = lastAng !== null ? (ang - lastAng) : 0;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      lastAng = ang;
      const absD = Math.abs(d);
      if (absD > 0.008) {
        if (g.id === 'mill') millAng += d * 1.25;
        else pestleAng += d * 1.12;
        const gain = Math.min(absD * 0.0085, dtMove * 0.086);
        advanceGrind(gain, absD * 7.5, Math.cos(ang) * 0.45);
      } else if (vel > 3) {
        if (g.id === 'mill') millAng += vel * 0.036;
        else pestleAng += vel * 0.030;
        const gain = Math.min(vel * 0.00024, dtMove * 0.080);
        advanceGrind(gain, vel / 9, 0);
      }
    }
    lastPx = x; lastPy = y;
  }

  function onUp() { pointerDown = false; lastAng = null; }
  function onHold(act, isDown) {
    if (act === 'grind') {
      if (isDown && progress >= 1) {
        resetGrind();
        ASMR.ratchetTick(1, 0);
        host && host.refreshUI();
      }
      holdGrind = !!isDown;
    }
  }

  function update(dt) {
    clock += dt;
    if ((holdGrind || (pointerDown && progress < 1)) && progress < 1) {
      const g = G();
      if (holdGrind) {
        if (g.id === 'plate') {
          plateX = Math.sin(clock * 8.4) * 44;
          plateY = Math.cos(clock * 4.2) * 15;
          advanceGrind(dt * 0.072, 1.05, plateX / 80);
        } else if (g.id === 'mill') {
          millAng += dt * 5.6;
          advanceGrind(dt * 0.075, 1.05, Math.cos(millAng) * 0.4);
        } else {
          pestleAng += dt * 4.8;
          advanceGrind(dt * 0.075, 1.05, Math.cos(pestleAng) * 0.4);
        }
      }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += 120 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.life -= dt * 1.65;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (const w of aromaWisps) {
      w.y -= dt * 18;
      if (w.y < -95) w.y = 0;
    }
  }

  // ---------- 辅助绘制：单颗逼真食材（自然斜切山药块 / 烘焙咖啡豆 / 炒香黑芝麻 / 抹茶干叶） ----------
  function drawBean(ctx, x, y, r, rot, it) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    // 食材贴底微落影（立刻产生立体悬浮实感！）
    ctx.fillStyle = 'rgba(48, 30, 14, 0.22)';
    ctx.beginPath(); ctx.ellipse(1.2, 2.2, r * 1.02, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();

    if (it.id === 'coffee') {
      const bg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r * 1.2);
      bg.addColorStop(0, it.solidHi); bg.addColorStop(0.6, it.solidMid); bg.addColorStop(1, it.solidLo);
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.16, r * 0.84, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#180A03'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-r * 0.92, -r * 0.08); ctx.bezierCurveTo(-r * 0.3, -r * 0.28, r * 0.3, r * 0.28, r * 0.92, r * 0.08); ctx.stroke();
      ctx.fillStyle = 'rgba(255,238,218,0.32)';
      ctx.beginPath(); ctx.ellipse(-r * 0.28, -r * 0.34, r * 0.44, r * 0.18, -0.2, 0, Math.PI * 2); ctx.fill();
    } else if (it.id === 'sesame') {
      const sg = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 0.5, 0, 0, r);
      sg.addColorStop(0, it.solidHi); sg.addColorStop(0.55, it.solidMid); sg.addColorStop(1, it.solidLo);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(r * 0.95, 0);
      ctx.quadraticCurveTo(0, -r * 0.72, -r * 0.75, 0);
      ctx.quadraticCurveTo(0, r * 0.72, r * 0.95, 0);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath(); ctx.arc(-r * 0.08, -r * 0.18, r * 0.22, 0, Math.PI * 2); ctx.fill();
    } else if (it.id === 'matcha') {
      const lg = ctx.createLinearGradient(-r, -r * 0.5, r, r * 0.5);
      lg.addColorStop(0, it.solidHi); lg.addColorStop(0.55, it.solidMid); lg.addColorStop(1, it.solidLo);
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(-r * 1.15, 0);
      ctx.quadraticCurveTo(0, -r * 0.88, r * 1.15, -r * 0.1);
      ctx.quadraticCurveTo(0, r * 0.80, -r * 1.15, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(220,255,190,0.48)'; ctx.lineWidth = 0.85;
      ctx.beginPath(); ctx.moveTo(-r * 0.82, 0); ctx.lineTo(r * 0.82, -r * 0.06); ctx.stroke();
    } else {
      // 自然不规则斜切山药块（3D 厚切白肉 + 一侧微淡褐弧皮边 + 湿润高光，告别呆板“小眼睛”圆点！）
      const yg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r * 1.35);
      yg.addColorStop(0, '#FFFFFF'); yg.addColorStop(0.55, '#F6ECD8'); yg.addColorStop(1, '#D8C4A4');
      ctx.fillStyle = yg;
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, -r * 0.35);
      ctx.quadraticCurveTo(-r * 0.1, -r * 0.98, r * 0.95, -r * 0.55);
      ctx.quadraticCurveTo(r * 1.12, r * 0.15, r * 0.65, r * 0.82);
      ctx.quadraticCurveTo(-r * 0.35, r * 0.95, -r * 0.98, r * 0.38);
      ctx.closePath();
      ctx.fill();
      // 一侧淡褐薄山药皮弧边与微润切面高光
      ctx.strokeStyle = 'rgba(154, 114, 74, 0.52)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(r * 0.92, -r * 0.52); ctx.quadraticCurveTo(r * 1.10, r * 0.14, r * 0.65, r * 0.80); ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.25, r * 0.38, r * 0.18, -0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ---------- 辅助绘制：立体绵密泥/粉云团质感（彻底告别平白纯色圆！） ----------
  function drawPureeTexture(ctx, pcx, pcy, rx, ry, it, rotAng) {
    // 1. 柔润蓬松起伏泥峰（山药泥像云朵般立体微凸 / 芝麻糊油润波浪 / 咖啡抹茶细腻颗粒）
    if (it.wet) {
      for (const pf of PASTE_PUFFS) {
        const px = pcx + Math.cos(pf.a + rotAng * 0.25) * pf.rad * rx * 0.78;
        const py = pcy + Math.sin(pf.a + rotAng * 0.25) * pf.rad * ry * 0.78;
        const pr = rx * pf.sz;
        // 微微暗影底座 + 亮白顶峰，立刻显出绵密浓稠立体质感！
        const puffG = ctx.createRadialGradient(px - pr * 0.28, py - pr * 0.28, pr * 0.1, px, py, pr);
        if (it.id === 'yam') {
          puffG.addColorStop(0, '#FFFFFF');
          puffG.addColorStop(0.55, '#F6EFE0');
          puffG.addColorStop(1, 'rgba(210, 194, 168, 0.35)');
        } else {
          puffG.addColorStop(0, 'rgba(120, 114, 128, 0.42)');
          puffG.addColorStop(0.55, 'rgba(42, 38, 48, 0.35)');
          puffG.addColorStop(1, 'rgba(12, 10, 16, 0.25)');
        }
        ctx.fillStyle = puffG;
        ctx.beginPath(); ctx.ellipse(px, py, pr * 1.15, pr * 0.78, pf.ph, 0, Math.PI * 2); ctx.fill();
      }
      // 湿润反光细弧 + 微气泡
      ctx.fillStyle = it.id === 'yam' ? 'rgba(255, 255, 255, 0.85)' : 'rgba(220, 214, 228, 0.32)';
      for (let b = 0; b < 12; b++) {
        const ba = b * 1.72 + rotAng * 0.2;
        const br = (0.18 + (b % 4) * 0.19) * rx * 0.72;
        ctx.beginPath();
        ctx.ellipse(pcx + Math.cos(ba) * br, pcy + Math.sin(ba) * br * (ry / rx), 4.5 + (b % 3) * 2.2, 1.9, -0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      for (let b = 0; b < 52; b++) {
        const ba = b * 2.39996 + rotAng * 0.15;
        const br = Math.sqrt(b / 52) * rx * 0.84;
        ctx.fillStyle = b % 3 === 0 ? it.pasteHi : (b % 2 === 0 ? it.pasteMid : it.pasteLo);
        ctx.beginPath();
        ctx.arc(pcx + Math.cos(ba) * br, pcy + Math.sin(ba) * br * (ry / rx), 1.0 + (b % 3) * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ---------- 研磨器 1：日式陶瓷齿研磨盘 (plate) ----------
  function drawCeramicPlateScene(ctx, cx, cy, it) {
    const R = 118;
    // 落地双层环境柔影
    ctx.save();
    const sh = ctx.createRadialGradient(cx + 8, cy + 22, 26, cx + 8, cy + 22, R + 28);
    sh.addColorStop(0, 'rgba(64, 44, 24, 0.28)');
    sh.addColorStop(0.72, 'rgba(64, 44, 24, 0.10)');
    sh.addColorStop(1, 'rgba(64, 44, 24, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath(); ctx.ellipse(cx + 8, cy + 22, R + 26, R * 0.96, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 1. 手拉坯手作粗陶宽边研磨盘外壁 + 窑变铁锈釉口 + 右侧鹰嘴倒口
    ctx.save();
    const outerG = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    outerG.addColorStop(0, '#FDFBF6');
    outerG.addColorStop(0.45, '#EFE5D6');
    outerG.addColorStop(0.85, '#D4C5AF');
    outerG.addColorStop(1, '#B8A68E');
    ctx.fillStyle = outerG;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    // 右侧圆润鹰嘴倒泥口
    ctx.beginPath();
    ctx.moveTo(cx + R - 14, cy - 22);
    ctx.quadraticCurveTo(cx + R + 20, cy - 6, cx + R + 17, cy + 7);
    ctx.quadraticCurveTo(cx + R + 12, cy + 24, cx + R - 16, cy + 24);
    ctx.closePath();
    ctx.fill();
    // 窑变暖褐细口沿
    ctx.strokeStyle = 'rgba(136, 108, 78, 0.38)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, R - 1, 0, Math.PI * 2); ctx.stroke();

    // 盘内凹腔深度渐变 + 环形接汁沟槽阴影
    const innerR = R - 14;
    const bowlG = ctx.createRadialGradient(cx - 26, cy - 26, 12, cx, cy, innerR);
    bowlG.addColorStop(0, '#F7F1E7');
    bowlG.addColorStop(0.68, '#E6D9C5');
    bowlG.addColorStop(0.92, '#CEBEA6');
    bowlG.addColorStop(1, '#BDA98E');
    ctx.fillStyle = bowlG;
    ctx.beginPath(); ctx.arc(cx, cy, innerR, 0, Math.PI * 2); ctx.fill();

    // 陶瓷天然铁砂小斑点
    ctx.fillStyle = 'rgba(110, 86, 62, 0.28)';
    for (const sp of CERAMIC_SPECKS) {
      ctx.beginPath(); ctx.arc(cx + sp.ux * R * 0.94, cy + sp.uy * R * 0.94, sp.r, 0, Math.PI * 2); ctx.fill();
    }

    // 2. 高密度 6 扇区「日式立体三角锯齿研磨阵」（完全还原真瓷盘立体锯齿密阵！）
    ctx.save();
    const bedR = innerR - 13;
    ctx.beginPath(); ctx.arc(cx, cy, bedR, 0, Math.PI * 2); ctx.clip();
    for (let s = 0; s < 6; s++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((s / 6) * Math.PI * 2);
      // 每个 60° 扇区内部密集排布 9 排立体锯齿棱（左暗右亮浮雕感）
      for (let row = 10; row < bedR - 2; row += 8.6) {
        const halfW = row * 0.48;
        // 齿底暗影
        ctx.strokeStyle = 'rgba(128, 102, 74, 0.56)';
        ctx.lineWidth = 3.0;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-halfW, row + 0.9); ctx.lineTo(halfW, row + 0.9); ctx.stroke();
        // 齿脊受光白釉高光
        ctx.strokeStyle = 'rgba(255, 253, 248, 0.95)';
        ctx.lineWidth = 1.45;
        ctx.beginPath(); ctx.moveTo(-halfW, row - 0.8); ctx.lineTo(halfW, row - 0.8); ctx.stroke();
        // 锯齿尖端细颗粒锯牙刻痕
        ctx.fillStyle = 'rgba(116, 90, 64, 0.42)';
        for (let tx = -halfW + 3; tx <= halfW - 3; tx += 6.5) {
          ctx.beginPath(); ctx.arc(tx, row + 0.4, 0.95, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }
    ctx.restore();
    // 锯齿盘外圈一圈微凹接泥沟槽光影
    ctx.strokeStyle = 'rgba(130, 104, 76, 0.24)'; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(cx, cy, bedR + 1, 0, Math.PI * 2); ctx.stroke();

    // 3. 随研磨进度不断汇集增厚的立体蓬松「雪白山药泥 / 现磨细粉」堆！
    if (progress > 0.015) {
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, innerR - 3, 0, Math.PI * 2); ctx.clip();
      const poolR = 24 + progress * 82;
      const poolCx = cx + 16, poolCy = cy + 30 - progress * 16;
      const pg = ctx.createRadialGradient(poolCx - 16, poolCy - 16, 4, poolCx, poolCy, poolR * 1.05);
      pg.addColorStop(0, it.pasteHi);
      pg.addColorStop(0.62, it.pasteMid);
      pg.addColorStop(1, it.pasteLo);
      ctx.fillStyle = pg;
      const N = 28;
      const pts = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        const wob = 1 + Math.sin(a * 3 + 0.8) * 0.11 + Math.cos(a * 5) * 0.055;
        pts.push({ x: poolCx + Math.cos(a) * poolR * wob, y: poolCy + Math.sin(a) * poolR * 0.84 * wob });
      }
      ctx.beginPath();
      ctx.moveTo((pts[N - 1].x + pts[0].x) * 0.5, (pts[N - 1].y + pts[0].y) * 0.5);
      for (let i = 0; i < N; i++) {
        const p1 = pts[i], p2 = pts[(i + 1) % N];
        ctx.quadraticCurveTo(p1.x, p1.y, (p1.x + p2.x) * 0.5, (p1.y + p2.y) * 0.5);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = it.id === 'yam' ? 'rgba(202, 186, 160, 0.45)' : 'rgba(40, 26, 16, 0.25)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      drawPureeTexture(ctx, poolCx, poolCy, poolR, poolR * 0.84, it, clock * 0.1);
      ctx.restore();
    }

    // 盘口亮釉高光描边
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(cx, cy, R - 2.5, -2.5, -0.3); ctx.stroke();
    ctx.restore();

    // 4. 手持在瓷齿上来回摩擦的长根实体食材（铁棍山药大幅拉长至 172px，逐毫米慢慢磨短！）
    if (progress < 0.995) {
      const sx = cx + plateX;
      const sy = cy + plateY;
      const rem = Math.max(0.06, 1 - progress * 0.94);
      ctx.save();
      ctx.translate(sx, sy);

      if (it.id === 'yam') {
        // 长根去皮铁棍山药（172px 长有机微弯根茎 + 尾部毛须棕皮握把 + 前端湿润雪白磨面！）
        ctx.rotate(-0.46);
        const yLen = 26 + rem * 148;
        const yRad = 15.5;
        const skinLen = Math.min(44, yLen * 0.34);

        const traceYamBody = (padY = 0) => {
          ctx.beginPath();
          ctx.moveTo(-6, -yRad + padY);
          ctx.bezierCurveTo(yLen * 0.30, -yRad - 2.2 + padY, yLen * 0.68, -yRad + 2.4 + padY, yLen - 10, -yRad + 0.6 + padY);
          ctx.quadraticCurveTo(yLen + 4, padY, yLen - 10, yRad - 0.6 + padY);
          ctx.bezierCurveTo(yLen * 0.68, yRad + 2.2 + padY, yLen * 0.30, yRad - 2.0 + padY, -6, yRad + padY);
          ctx.quadraticCurveTo(-13, padY, -6, -yRad + padY);
          ctx.closePath();
        };

        // 真实柔和落地投影
        ctx.save();
        ctx.translate(4, 12);
        traceYamBody(0);
        ctx.fillStyle = 'rgba(68, 46, 22, 0.19)';
        ctx.fill();
        ctx.restore();

        // 去皮鲜嫩象牙白山药肉身（3D 圆柱受光 + 微湿光泽）
        ctx.save();
        traceYamBody(0);
        const yg = ctx.createLinearGradient(0, -yRad, 0, yRad);
        yg.addColorStop(0.00, '#F7F1E5');
        yg.addColorStop(0.24, '#FFFFFF');
        yg.addColorStop(0.58, '#EFE3CC');
        yg.addColorStop(0.88, '#CEBA9B');
        yg.addColorStop(1.00, '#DFCEB2');
        ctx.fillStyle = yg;
        ctx.fill();
        ctx.clip();

        // 纵向水润拉丝纤维高光条
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-4, -yRad * 0.42); ctx.quadraticCurveTo(yLen * 0.5, -yRad * 0.48, yLen - skinLen, -yRad * 0.38); ctx.stroke();

        // 山药去皮后的天然浅褐暗点
        ctx.fillStyle = 'rgba(136, 102, 68, 0.38)';
        for (const d of YAM_DOTS) {
          const dx = 10 + d.u * Math.max(8, yLen - skinLen - 12);
          ctx.beginPath(); ctx.arc(dx, d.v * yRad * 1.45, d.r, 0, Math.PI * 2); ctx.fill();
        }

        // 尾部未削的粗糙带须铁棍山药棕皮握把（波浪不规则削皮交界线！）
        const skinStart = yLen - skinLen;
        const skinG = ctx.createLinearGradient(0, -yRad, 0, yRad);
        skinG.addColorStop(0.0, '#A88159');
        skinG.addColorStop(0.32, '#C7A074');
        skinG.addColorStop(0.70, '#7D5836');
        skinG.addColorStop(1.0, '#4E341C');
        ctx.fillStyle = skinG;
        ctx.beginPath();
        ctx.moveTo(skinStart, -yRad - 4);
        ctx.lineTo(yLen + 8, -yRad - 4);
        ctx.lineTo(yLen + 8, yRad + 4);
        ctx.lineTo(skinStart + 2, yRad + 4);
        ctx.quadraticCurveTo(skinStart - 5, yRad * 0.45, skinStart + 3, 0);
        ctx.quadraticCurveTo(skinStart - 4, -yRad * 0.45, skinStart, -yRad - 4);
        ctx.closePath();
        ctx.fill();
        // 铁棍山药皮上的天然深褐根瘤斑点与细须根
        ctx.fillStyle = 'rgba(54, 32, 14, 0.48)';
        for (let k = 0; k < 14; k++) {
          ctx.beginPath();
          ctx.arc(skinStart + 5 + ((k * 13) % Math.max(8, skinLen - 8)), (((k * 23) % 100) / 100 - 0.5) * yRad * 1.5, 1.0 + (k % 2) * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 尾部几根自然俏皮的小山药毛须（一眼神还原真实铁棍山药！）
        ctx.strokeStyle = 'rgba(92, 62, 34, 0.65)'; ctx.lineWidth = 0.95; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(yLen - 14, -yRad + 1); ctx.quadraticCurveTo(yLen - 10, -yRad - 7, yLen - 4, -yRad - 9);
        ctx.moveTo(yLen - 22, yRad - 1); ctx.quadraticCurveTo(yLen - 18, yRad + 7, yLen - 12, yRad + 8);
        ctx.stroke();

        // 前端紧贴瓷齿的湿润雪白拉丝磨平断面
        const tipG = ctx.createRadialGradient(-7, -3, 1, -6, 0, yRad);
        tipG.addColorStop(0, '#FFFFFF'); tipG.addColorStop(0.75, '#F5EFE2'); tipG.addColorStop(1, '#D8C8AE');
        ctx.fillStyle = tipG;
        ctx.beginPath(); ctx.ellipse(-6, 0, 5.2, yRad * 0.94, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(182, 160, 130, 0.45)'; ctx.lineWidth = 0.85; ctx.stroke();
      } else {
        // 咖啡豆 / 黑芝麻 / 抹茶干叶：一簇随摩擦不断变少的精选原料！
        const visibleN = Math.max(1, Math.round(18 * rem));
        for (let i = 0; i < visibleN; i++) {
          const sd = SEED_SEEDS[i];
          const rSpread = 30 * Math.sqrt(rem);
          drawBean(ctx, Math.cos(sd.a) * sd.rad * rSpread, Math.sin(sd.a) * sd.rad * rSpread * 0.85, it.id === 'coffee' ? 9.5 : (it.id === 'matcha' ? 8.5 : 5.2), sd.rot, it);
        }
      }
      ctx.restore();
    }
  }

  // ---------- 研磨器 2：复古黄铜胡桃木手摇咖啡磨 (mill) ----------
  function drawCoffeeMillScene(ctx, cx, cy, it) {
    // 上半部：3D 复古黄铜锥形进料斗 + 内部旋转精钢磨芯 + 正在翻滚碎裂的豆/原料
    // 下半部：胡桃木圆柱机身 + 透明玻璃接粉视窗（实时装满现磨粉/泥！）
    const millTopY = cy - 42;
    const baseW = 128, baseH = 112;

    // 1. 落地柔影
    ctx.save();
    const sh = ctx.createRadialGradient(cx + 6, millTopY + baseH + 46, 16, cx + 6, millTopY + baseH + 46, 94);
    sh.addColorStop(0, 'rgba(54, 34, 16, 0.28)'); sh.addColorStop(1, 'rgba(54, 34, 16, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath(); ctx.ellipse(cx + 6, millTopY + baseH + 46, 94, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 2. 下部胡桃木磨粉桶机身（3D 圆柱立体光影 + 真实深胡桃木纵纹）
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cx - baseW * 0.5, millTopY + 34, baseW, baseH, [10, 10, 22, 22]);
    const woodG = ctx.createLinearGradient(cx - baseW * 0.5, 0, cx + baseW * 0.5, 0);
    woodG.addColorStop(0.00, '#4E2A12');
    woodG.addColorStop(0.24, '#92582E');
    woodG.addColorStop(0.45, '#B27242');
    woodG.addColorStop(0.76, '#6A3B1B');
    woodG.addColorStop(1.00, '#361B09');
    ctx.fillStyle = woodG;
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(34, 16, 4, 0.24)'; ctx.lineWidth = 1.1;
    for (let x = cx - baseW * 0.44; x < cx + baseW * 0.46; x += 8) {
      ctx.beginPath(); ctx.moveTo(x, millTopY + 34); ctx.bezierCurveTo(x + 2, millTopY + 76, x - 2, millTopY + 114, x + 1, millTopY + 148); ctx.stroke();
    }
    ctx.restore();

    // 机身腰部古法拉丝黄铜装饰环 + 底部黄铜包边
    const bandG = ctx.createLinearGradient(cx - baseW * 0.5, 0, cx + baseW * 0.5, 0);
    bandG.addColorStop(0, '#6E4B14'); bandG.addColorStop(0.26, '#FCE5A2'); bandG.addColorStop(0.55, '#C4923A'); bandG.addColorStop(0.84, '#E8C56E'); bandG.addColorStop(1, '#52360C');
    ctx.fillStyle = bandG;
    ctx.fillRect(cx - baseW * 0.5, millTopY + 30, baseW, 13);
    ctx.fillRect(cx - baseW * 0.42, millTopY + baseH + 26, baseW * 0.84, 6);

    // 3. 机身前部透明玻璃接粉视窗（带 4 颗黄铜铆钉 + 颗粒质感现磨细粉小山！）
    const winX = cx - 42, winY = millTopY + 56, winW = 84, winH = 74;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(winX, winY, winW, winH, 12); ctx.clip();
    ctx.fillStyle = '#20150F';
    ctx.fillRect(winX, winY, winW, winH);
    // 正在下落的细腻粉末瀑布流
    if (pointerDown || holdGrind) {
      ctx.fillStyle = it.pasteHi;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(cx - 2.5, winY, 5, winH);
      ctx.globalAlpha = 1;
    }
    // 逐渐升高的小山堆粉层 + 细粒肌理
    if (progress > 0.01) {
      const pileH = 8 + progress * (winH - 12);
      const pg = ctx.createLinearGradient(0, winY + winH - pileH, 0, winY + winH);
      pg.addColorStop(0, it.pasteHi); pg.addColorStop(0.55, it.pasteMid); pg.addColorStop(1, it.pasteLo);
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(winX - 2, winY + winH + 2);
      ctx.lineTo(winX - 2, winY + winH - pileH * 0.76);
      ctx.quadraticCurveTo(cx, winY + winH - pileH * 1.18, winX + winW + 2, winY + winH - pileH * 0.76);
      ctx.lineTo(winX + winW + 2, winY + winH + 2);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.clip();
      drawPureeTexture(ctx, cx, winY + winH - pileH * 0.45, 42, pileH * 0.55, it, 0);
      ctx.restore();
    }
    // 玻璃弧面高光
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.roundRect(winX + 6, winY + 4, 14, winH - 8, 6); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#C99B44'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(winX, winY, winW, winH, 12); ctx.stroke();
    ctx.fillStyle = '#FCE5A2';
    [[winX + 5, winY + 5], [winX + winW - 5, winY + 5], [winX + 5, winY + winH - 5], [winX + winW - 5, winY + winH - 5]].forEach(([rx, ry]) => {
      ctx.beginPath(); ctx.arc(rx, ry, 1.8, 0, Math.PI * 2); ctx.fill();
    });

    // 4. 上部宽口复古黄铜料斗（俯视可见内部豆子被精钢磨芯卷入磨碎！）
    const hopRx = 72, hopRy = 42;
    const hopG = ctx.createLinearGradient(cx - hopRx, millTopY - 26, cx + hopRx, millTopY + 36);
    hopG.addColorStop(0, '#F7DD93'); hopG.addColorStop(0.42, '#C8963E'); hopG.addColorStop(0.85, '#7A551A'); hopG.addColorStop(1, '#4C330E');
    ctx.fillStyle = hopG;
    ctx.beginPath();
    ctx.moveTo(cx - hopRx, millTopY - 4);
    ctx.lineTo(cx - baseW * 0.5, millTopY + 32);
    ctx.lineTo(cx + baseW * 0.5, millTopY + 32);
    ctx.lineTo(cx + hopRx, millTopY - 4);
    ctx.closePath();
    ctx.fill();

    // 料斗碗口内腔
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, millTopY - 4, hopRx, hopRy, 0, 0, Math.PI * 2);
    const cavG = ctx.createRadialGradient(cx, millTopY + 4, 8, cx, millTopY - 4, hopRx);
    cavG.addColorStop(0, '#2B1F16'); cavG.addColorStop(0.7, '#64461B'); cavG.addColorStop(1, '#B38434');
    ctx.fillStyle = cavG; ctx.fill();
    ctx.clip();

    // 内部旋转精钢磨芯齿轮
    ctx.save();
    ctx.translate(cx, millTopY + 4);
    ctx.rotate(millAng);
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19); ctx.stroke();
    }
    ctx.restore();

    // 料斗里随进度逐渐减少翻滚的原料（整颗咖啡豆 / 山药块 / 黑芝麻 / 抹茶叶）
    const remainN = Math.max(0, Math.round(24 * (1 - progress)));
    for (let i = 0; i < remainN; i++) {
      const sd = SEED_SEEDS[i];
      const ang = sd.a + millAng * 0.45;
      const dist = 16 + sd.rad * 46;
      drawBean(ctx, cx + Math.cos(ang) * dist, millTopY - 4 + Math.sin(ang) * dist * 0.54, it.id === 'coffee' ? 8.5 : (it.id === 'sesame' ? 4.8 : 7.5), sd.rot + millAng, it);
    }
    ctx.restore();
    // 黄铜料斗亮口沿
    ctx.strokeStyle = '#FCE8AA'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(cx, millTopY - 4, hopRx, hopRy, 0, 0, Math.PI * 2); ctx.stroke();

    // 5. 顶置 3D 复古黄铜曲柄 + 车削胡桃木圆球摇把（360° 顺滑画圈摇动！）
    const crankRx = 86, crankRy = 48;
    const kx = cx + Math.cos(millAng) * crankRx;
    const ky = millTopY - 12 + Math.sin(millAng) * crankRy;

    // 中心精雕黄铜锁紧螺母
    const nutG = ctx.createRadialGradient(cx - 3, millTopY - 14, 1, cx, millTopY - 10, 13);
    nutG.addColorStop(0, '#FFF3C4'); nutG.addColorStop(0.55, '#C89236'); nutG.addColorStop(1, '#5D3E10');
    ctx.fillStyle = nutG;
    ctx.beginPath(); ctx.arc(cx, millTopY - 10, 12, 0, Math.PI * 2); ctx.fill();

    // 曲柄 S 形黄铜臂
    ctx.strokeStyle = '#6B4814'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, millTopY - 10); ctx.lineTo(kx, ky); ctx.stroke();
    ctx.strokeStyle = '#F7DA8A'; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(cx, millTopY - 11.5); ctx.lineTo(kx, ky - 1.5); ctx.stroke();

    // 胡桃木圆润手柄球
    const knG = ctx.createRadialGradient(kx - 5, ky - 15, 2, kx, ky - 10, 18);
    knG.addColorStop(0, '#D49862'); knG.addColorStop(0.55, '#7A4620'); knG.addColorStop(1, '#341908');
    ctx.fillStyle = knG;
    ctx.beginPath(); ctx.arc(kx, ky - 10, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,218,0.42)'; ctx.lineWidth = 1.2; ctx.stroke();
  }

  // ---------- 研磨器 3：日式粗陶棱纹擂钵 + 花椒木杵 (mortar) ----------
  function drawMortarScene(ctx, cx, cy, it) {
    const R = 112;
    // 落地投影
    ctx.save();
    const sh = ctx.createRadialGradient(cx + 8, cy + 26, 20, cx + 8, cy + 26, R + 24);
    sh.addColorStop(0, 'rgba(56, 36, 18, 0.28)'); sh.addColorStop(1, 'rgba(56, 36, 18, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath(); ctx.ellipse(cx + 8, cy + 26, R + 22, R * 0.88, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 1. 粗陶备前烧赤褐外壁 + 手工鹰嘴倒口 + 窑变厚釉边
    const extG = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    extG.addColorStop(0.00, '#B97A52');
    extG.addColorStop(0.38, '#7E4728');
    extG.addColorStop(0.78, '#4E2714');
    extG.addColorStop(1.00, '#2C1408');
    ctx.fillStyle = extG;
    ctx.beginPath(); ctx.ellipse(cx, cy + 9, R + 2, R * 0.91, 0, 0, Math.PI * 2); ctx.fill();
    // 擂钵左上侧经典手捏导流倒嘴（Suribachi 标志工艺细节！）
    ctx.beginPath();
    ctx.moveTo(cx - R * 0.82, cy - R * 0.42);
    ctx.quadraticCurveTo(cx - R * 1.10, cy - R * 0.48, cx - R * 1.06, cy - R * 0.24);
    ctx.quadraticCurveTo(cx - R * 0.98, cy - R * 0.04, cx - R * 0.80, cy - R * 0.06);
    ctx.closePath();
    ctx.fill();

    // 擂钵内部深凹暖陶壁 + 84 道立体凹凸放射梳齿棱纹
    const inR = R - 14;
    ctx.save();
    const inG = ctx.createRadialGradient(cx + 16, cy + 16, 10, cx, cy + 4, inR);
    inG.addColorStop(0.00, '#F0E2CC');
    inG.addColorStop(0.58, '#D7BE9C');
    inG.addColorStop(0.88, '#AE8F6A');
    inG.addColorStop(1.00, '#7F6244');
    ctx.fillStyle = inG;
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, inR, inR * 0.86, 0, 0, Math.PI * 2); ctx.fill();
    ctx.clip();

    // 84 道双色 3D 凹凸粗陶梳纹（暗沟 + 亮棱）
    for (let i = 0; i < 84; i++) {
      const a = (i / 84) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(92, 62, 34, 0.40)';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 16, cy + 4 + Math.sin(a) * 14);
      ctx.lineTo(cx + Math.cos(a) * inR, cy + 4 + Math.sin(a) * inR * 0.86);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 249, 236, 0.34)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a + 0.022) * 18, cy + 4 + Math.sin(a + 0.022) * 15);
      ctx.lineTo(cx + Math.cos(a + 0.022) * inR, cy + 4 + Math.sin(a + 0.022) * inR * 0.86);
      ctx.stroke();
    }
    // 内壁左上深凹环影（让碗腔瞬间深下去！）
    ctx.strokeStyle = 'rgba(54, 30, 12, 0.36)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, inR - 2, inR * 0.86 - 2, 0, Math.PI * 0.92, Math.PI * 2.02); ctx.stroke();

    // 粗陶手工铁砂微斑
    ctx.fillStyle = 'rgba(90, 58, 32, 0.24)';
    for (const sp of CERAMIC_SPECKS.slice(0, 26)) {
      ctx.beginPath(); ctx.arc(cx + sp.ux * inR * 0.88, cy + 4 + sp.uy * inR * 0.76, sp.r * 0.8, 0, Math.PI * 2); ctx.fill();
    }

    // 钵底随研磨逐渐扩张并呈现丰富 3D 绵密泥峰 + 立体旋涡沟壑的细膏 / 细粉池！
    if (progress > 0.015) {
      const pR = 24 + progress * 66;
      const pg = ctx.createRadialGradient(cx - 12, cy - 6, 4, cx, cy + 4, pR);
      pg.addColorStop(0, it.pasteHi); pg.addColorStop(0.62, it.pasteMid); pg.addColorStop(1, it.pasteLo);
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.ellipse(cx, cy + 4, pR, pR * 0.82, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.beginPath(); ctx.ellipse(cx, cy + 4, pR, pR * 0.82, 0, 0, Math.PI * 2); ctx.clip();
      drawPureeTexture(ctx, cx, cy + 4, pR, pR * 0.82, it, pestleAng);

      // 立体双层旋涡研痕（阴影凹沟 + 奶油亮脊，让 100% 满钵山药泥/黑芝麻糊超有层次！）
      ctx.strokeStyle = it.id === 'yam' ? 'rgba(196, 178, 150, 0.52)' : 'rgba(18, 12, 8, 0.36)';
      ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let t = 0; t < 4.2; t += 0.14) {
        const rr = t * (pR * 0.21);
        const sx = cx + Math.cos(pestleAng + t * 2.2) * rr;
        const sy = cy + 5.5 + Math.sin(pestleAng + t * 2.2) * rr * 0.82;
        if (t === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.strokeStyle = it.wet ? 'rgba(255,255,255,0.68)' : 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let t = 0; t < 4.2; t += 0.14) {
        const rr = t * (pR * 0.21);
        const sx = cx + Math.cos(pestleAng + t * 2.2) * rr;
        const sy = cy + 3.5 + Math.sin(pestleAng + t * 2.2) * rr * 0.82;
        if (t === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 尚未完全磨碎的整粒食材（95% 以后彻底融净，绝不残留孤零零小方块！）
    const remainN = progress >= 0.95 ? 0 : Math.max(0, Math.round(26 * (1 - progress / 0.95)));
    for (let i = 0; i < remainN; i++) {
      const sd = SEED_SEEDS[i];
      const ang = sd.a + pestleAng * 0.35;
      const rr = 12 + sd.rad * 50;
      drawBean(ctx, cx + Math.cos(ang) * rr, cy + 4 + Math.sin(ang) * rr * 0.78, it.id === 'coffee' ? 8.2 : (it.id === 'sesame' ? 4.6 : 7.5), sd.rot + pestleAng, it);
    }
    ctx.restore();

    // 钵口厚润釉面高光边
    ctx.strokeStyle = 'rgba(255, 244, 224, 0.65)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, inR + 7, (inR + 7) * 0.88, 0, -2.5, -0.4); ctx.stroke();

    // 2. 3D 天然车削花椒木擂杵（带真实木纹纤维、天然树皮小节疤与湿润沾泥杵头！）
    const tipX = cx + Math.cos(pestleAng) * 44;
    const tipY = cy + 6 + Math.sin(pestleAng) * 34;
    const topX = tipX + 44 + Math.cos(pestleAng) * 16;
    const topY = tipY - 122 + Math.sin(pestleAng) * 10;

    // 杵影
    ctx.strokeStyle = 'rgba(42, 24, 10, 0.22)'; ctx.lineWidth = 24; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tipX + 6, tipY + 10); ctx.lineTo(topX + 12, topY + 26); ctx.stroke();

    const angle = Math.atan2(topY - tipY, topX - tipX);
    const pLen = Math.hypot(topX - tipX, topY - tipY);
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(pLen, -19);
    ctx.arc(pLen, 0, 19, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.lineTo(0, 13);
    ctx.arc(0, 0, 13, Math.PI * 0.5, -Math.PI * 0.5);
    ctx.closePath();
    const pgWood = ctx.createLinearGradient(0, -19, 0, 19);
    pgWood.addColorStop(0.00, '#DFBE8C');
    pgWood.addColorStop(0.28, '#F6E0B8');
    pgWood.addColorStop(0.62, '#C29258');
    pgWood.addColorStop(0.90, '#7D5126');
    pgWood.addColorStop(1.00, '#966838');
    ctx.fillStyle = pgWood;
    ctx.fill();
    ctx.save();
    ctx.clip();
    // 纵向细腻花椒木年轮纹 + 握柄末端天然山椒原木树皮节圈（告别生硬黑椭圆点！）
    ctx.strokeStyle = 'rgba(116, 74, 34, 0.24)'; ctx.lineWidth = 1.05;
    for (let y = -15; y <= 15; y += 4.5) {
      ctx.beginPath(); ctx.moveTo(6, y * 0.72); ctx.quadraticCurveTo(pLen * 0.5, y + Math.sin(y * 0.8) * 1.6, pLen, y); ctx.stroke();
    }
    // 顶部保留一小段山椒木自然带皮手感尾环
    const barkG = ctx.createLinearGradient(pLen - 26, -19, pLen - 26, 19);
    barkG.addColorStop(0, '#785032'); barkG.addColorStop(0.35, '#9A6C48'); barkG.addColorStop(0.75, '#5C3A20'); barkG.addColorStop(1, '#3D2412');
    ctx.fillStyle = barkG;
    ctx.fillRect(pLen - 22, -20, 44, 40);
    ctx.strokeStyle = 'rgba(255, 236, 206, 0.22)'; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.moveTo(pLen - 22, -19); ctx.quadraticCurveTo(pLen - 18, 0, pLen - 22, 19); ctx.stroke();
    // 杵身柔和圆柱高光条
    ctx.fillStyle = 'rgba(255, 250, 235, 0.24)';
    ctx.fillRect(6, -11, pLen - 28, 4.5);
    // 杵头沾染的厚实泥/粉层
    if (progress > 0.04) {
      ctx.fillStyle = it.pasteMid;
      ctx.beginPath(); ctx.arc(0, 0, 14.5, Math.PI * 0.45, Math.PI * 1.55); ctx.fill();
      ctx.fillStyle = it.pasteHi;
      ctx.beginPath(); ctx.arc(-4, -3, 6.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(88, 56, 26, 0.28)'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.restore();
  }

  function draw(ctx) {
    const g = G();
    const it = IT();
    const cx = W * 0.5, cy = H * 0.49;

    // 1. 温暖阳光原木茶席 + 手工缝边亚麻垫（写实手作工坊摄影氛围！）
    const bg = ctx.createLinearGradient(0, 0, W * 0.7, H);
    bg.addColorStop(0.00, '#FAF4E8');
    bg.addColorStop(0.48, '#EFE3D0');
    bg.addColorStop(1.00, '#DBC7AA');
    ctx.fillStyle = bg;
    ctx.fillRect(0, -24, W, H + 104);

    // 天然白橡木台面拼接与细腻横木纹
    ctx.save();
    for (let px = 0; px < W; px += 98) {
      ctx.strokeStyle = 'rgba(134, 98, 64, 0.075)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(130, 98, 66, 0.05)'; ctx.lineWidth = 1.0;
    for (let y = 16; y < H; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(W * 0.35, y + Math.sin(y * 0.05) * 4, W * 0.7, y - Math.cos(y * 0.04) * 4, W, y + 2);
      ctx.stroke();
    }
    // 晨间斜射柔光束
    const sunG = ctx.createRadialGradient(W * 0.16, H * 0.12, 10, W * 0.24, H * 0.20, W * 0.86);
    sunG.addColorStop(0, 'rgba(255, 252, 240, 0.56)');
    sunG.addColorStop(0.55, 'rgba(255, 248, 232, 0.14)');
    sunG.addColorStop(1, 'rgba(255, 244, 224, 0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(0, -24, W, H + 104);
    ctx.restore();

    // 器皿下方手工圆角亚麻茶布垫（带细腻经纬布纹与手工锁边针脚，立刻提升画面精致度！）
    ctx.save();
    const matW = Math.min(W - 36, 320), matH = 264;
    const mx = cx - matW * 0.5, my = cy - matH * 0.5 + 8;
    ctx.shadowColor = 'rgba(84, 58, 32, 0.11)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    const matG = ctx.createLinearGradient(mx, my, mx + matW, my + matH);
    matG.addColorStop(0, '#F7F1E5'); matG.addColorStop(1, '#E6DAC6');
    ctx.fillStyle = matG;
    ctx.beginPath(); ctx.roundRect(mx, my, matW, matH, 24); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(mx, my, matW, matH, 24); ctx.clip();
    ctx.strokeStyle = 'rgba(136, 110, 80, 0.075)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = mx; x < mx + matW; x += 8) { ctx.moveTo(x, my); ctx.lineTo(x, my + matH); }
    for (let y = my; y < my + matH; y += 8) { ctx.moveTo(mx, y); ctx.lineTo(mx + matW, y); }
    ctx.stroke();
    ctx.restore();
    // 亚麻垫手工走线装饰边
    ctx.strokeStyle = 'rgba(148, 120, 88, 0.28)'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.roundRect(mx + 9, my + 9, matW - 18, matH - 18, 17); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 右上角粗陶小碟（盛放几颗待磨备用原料，画面更有工坊氛围！）
    ctx.save();
    const dX = W - 44, dY = 172;
    ctx.shadowColor = 'rgba(68, 46, 24, 0.18)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6;
    const dishG = ctx.createRadialGradient(dX - 8, dY - 8, 4, dX, dY, 30);
    dishG.addColorStop(0, '#FFFDF9'); dishG.addColorStop(0.72, '#E5D8C5'); dishG.addColorStop(1, '#BFA98E');
    ctx.fillStyle = dishG;
    ctx.beginPath(); ctx.arc(dX, dY, 30, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(130, 102, 74, 0.25)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(dX, dY, 22, 0, Math.PI * 2); ctx.stroke();
    drawBean(ctx, dX - 7, dY - 4, it.id === 'sesame' ? 4.2 : 6.4, -0.4, it);
    drawBean(ctx, dX + 7, dY - 2, it.id === 'sesame' ? 4.2 : 6.2, 0.6, it);
    drawBean(ctx, dX, dY + 7, it.id === 'sesame' ? 4.2 : 6.0, 1.3, it);
    ctx.restore();

    // 顶部进度药丸下移至 y=136（与 y=88..123 的顶部 Toast 保留清晰间距，绝不重叠遮挡！）
    ctx.save();
    const pct = Math.round(progress * 100);
    const extra = it.id === 'yam' && g.id === 'plate' ? `剩余 ${(16 * (1 - progress)).toFixed(1)}cm · ${pct}%` : `${pct}%`;
    const txt = `${g.name.replace(/^[^\s]+\s*/, '')} · ${it.name.replace(/^[^\s]+\s*/, '')} ${extra}`;
    ctx.font = '700 11.5px -apple-system, "PingFang SC", sans-serif';
    const tw = ctx.measureText(txt).width + 28;
    ctx.fillStyle = 'rgba(255, 252, 246, 0.90)';
    ctx.beginPath(); ctx.roundRect(cx - tw * 0.5, 136, tw, 26, 13); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#57534E'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, cx, 149);
    ctx.restore();

    // 2. 绘制当前选中的 3D 研磨器与食材
    if (g.id === 'plate') drawCeramicPlateScene(ctx, cx, cy, it);
    else if (g.id === 'mill') drawCoffeeMillScene(ctx, cx, cy, it);
    else drawMortarScene(ctx, cx, cy, it);

    // 3. 研磨飞溅细粒 + 袅袅香气缕
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (progress > 0.25) {
      for (const w of aromaWisps) {
        const a = Math.sin(((w.y + 95) / 95) * Math.PI) * 0.36 * progress;
        ctx.save();
        ctx.globalAlpha = Math.max(0, a);
        ctx.fillStyle = it.aroma;
        ctx.beginPath();
        ctx.arc(cx + w.x + Math.sin(clock * 1.6 + w.ph) * 8, cy - 30 + w.y, w.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (progress < 0.05) {
      ctx.save();
      ctx.fillStyle = 'rgba(116, 90, 62, 0.58)';
      ctx.font = '700 11.5px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      const tip = g.id === 'plate' ? '↔ 按住食材在陶瓷齿上来回擦磨' : (g.id === 'mill' ? '↻ 画圈摇动黄铜曲柄或按住下方研磨' : '↻ 沿粗陶擂钵画圈捣磨食材');
      ctx.fillText(tip, cx, cy + 154);
      ctx.restore();
    }
  }

  function renderUI() {
    const it = IT();
    const pct = Math.round(progress * 100);
    return `
      <div class="sub-pills" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding-bottom:0;">
        ${ITEMS.map((m, i) => `<button class="pill ${i === itemIdx ? 'on' : ''}" style="padding:6px 2px;font-size:11.5px;text-align:center;" data-act="item" data-v="${i}">${m.tab || m.name}</button>`).join('')}
      </div>
      <div class="tool-seg-row" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;">
        ${GRINDERS.map((g, i) => `<button class="pill ${i === grinderIdx ? 'on' : ''}" style="width:100%;justify-content:center;padding:7px 4px;font-size:11.5px;" data-act="grinder" data-v="${i}">${g.name}</button>`).join('')}
      </div>
      <div class="sub-stat-bar">
        <span>${it.desc}</span>
        <span class="stat-hint">细腻度 <b>${pct}%</b></span>
      </div>
      <div class="sub-actions wide-grid cols-2">
        <button class="act-btn" data-act="reset">🔄 换新原料</button>
        <button class="act-btn primary-press" data-hold="grind">${pct >= 100 ? '✨ 再磨一份' : '⚙️ 按住研磨'}</button>
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'item') {
      itemIdx = +val;
      // 切换食材时自动匹配最经典研磨器，也可随时点下方第二排自由混搭任意研磨器！
      const itId = ITEMS[itemIdx].id;
      if (itId === 'coffee') grinderIdx = 1;
      else if (itId === 'yam') grinderIdx = 0;
      else if (itId === 'sesame' || itId === 'matcha') grinderIdx = 2;
      resetGrind();
      ASMR.ratchetTick(itemIdx, 0);
      host && host.refreshUI();
    } else if (act === 'grinder') {
      grinderIdx = +val;
      resetGrind();
      ASMR.ratchetTick(grinderIdx + 3, 0);
      host && host.refreshUI();
    } else if (act === 'reset') {
      resetGrind();
      ASMR.ratchetTick(1, 0);
      host && host.toast(`已放入新鲜「${IT().name}」`);
      host && host.refreshUI();
    }
  }

  function onExit() {
    holdGrind = false;
    pointerDown = false;
    lastAng = null;
  }

  return {
    id: 'grinder_lab',
    name: '古法研磨工坊',
    dark: false,
    hint: '3 款研磨器 × 4 种食材自由搭配：山药泥、现磨咖啡、黑芝麻与抹茶',
    init, onExit, resize, onDown, onMove, onUp, onHold, update, draw, renderUI, onAction,
  };
})();
