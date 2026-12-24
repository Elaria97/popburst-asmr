/* 玩法 12 · 刮碎彩妆盘 & 奢华大理石丝滑切口红 ASMR V2（6 色珠光眼影盘刮铁皮 / 4 色号金管丝绒口红实时刀切细节） */
const ToyMakeup = (() => {
  const MODES = [
    { id: 'palette', name: '🎨 刮碎眼影盘', hint: '用金属小刮刀直接划过眼影粉饼，刮出满盘珠光彩妆细粉！' },
    { id: 'lipstick', name: '💄 丝滑切口红', hint: '左右划过口红膏体或点「切一片」，看银刀丝滑切片与大理石蹭痕！' },
  ];
  const PANS = [
    { name: '玫瑰金', col: '#E88D9A', dark: '#B85A68', glitter: '#FFD6E0' },
    { name: '落日橘', col: '#F29559', dark: '#C4632D', glitter: '#FFE5B4' },
    { name: '香槟闪', col: '#E6C79C', dark: '#B89566', glitter: '#FFF8DC' },
    { name: '葡萄紫', col: '#A78BFA', dark: '#7253C9', glitter: '#E9D5FF' },
    { name: '人鱼蓝', col: '#67E8F9', dark: '#28A8BC', glitter: '#ECFEFF' },
    { name: '焦糖棕', col: '#A47148', dark: '#734828', glitter: '#E6CCB2' },
  ];
  const LIP_COLS = [
    { name: '正宫丝绒红', code: '#999', body: '#C81122', mid: '#E32638', hi: '#FF6B7A', shade: '#6E0510', cutTop: '#F03A4B', smear: 'rgba(200, 17, 34, 0.24)' },
    { name: '干枯玫瑰豆沙',   code: '#420', body: '#B5525C', mid: '#CF6C76', hi: '#F2A0A8', shade: '#6B242C', cutTop: '#DA7B85', smear: 'rgba(181, 82, 92, 0.24)' },
    { name: '蜜桃乌龙裸粉',   code: '#214', body: '#D96B63', mid: '#EE867E', hi: '#FFB7B0', shade: '#8C352E', cutTop: '#F3948C', smear: 'rgba(217, 107, 99, 0.23)' },
    { name: '丝绒浆果酒红',   code: '#708', body: '#86194F', mid: '#A82666', hi: '#E06BA4', shade: '#450725', cutTop: '#BA3677', smear: 'rgba(134, 25, 79, 0.24)' },
  ];
  const MAX_CUTS = 10;

  let W = 390, H = 560, cx = 195, cy = 285;
  let modeIdx = 0, lipIdx = 0;
  let panRects = [];
  let scrapeCanvas = null, scrapeCtx = null;
  let powderBits = [];
  let scrapedPx = 0;

  // 奢华切口红状态（含实时刀切动画、3D 切片、大理石膏体蹭痕、卷曲膏屑）
  let lipCuts = 0;
  let lipSlices = [];   // 切落在大理石盘上的 3D 厚度口红片
  let lipSmears = [];   // 膏片落地滑动时在大理石上留下的丝绒蹭痕
  let lipCurls = [];    // 刀刃刮落的微小卷曲膏屑
  let cutAnim = null;   // { prog: 0..1, dir: 1|-1, cutY, sliceIdx, dropped }
  let dragSwipe = null; // 用户手指横划刀切状态
  let knifeX = 275, knifeY = 230, knifeRestX = 278, knifeRestY = 218;
  let press = null, spatula = { x: 240, y: 260 };
  let host = null;

  // 预生成的大理石天然浅灰金丝纹理（不闪烁）
  const MARBLE_VEINS = [
    [[0.06, 0.35], [0.28, 0.48], [0.54, 0.38], [0.84, 0.62]],
    [[0.18, 0.78], [0.42, 0.66], [0.70, 0.74], [0.94, 0.56]],
    [[0.12, 0.20], [0.38, 0.28], [0.64, 0.16], [0.88, 0.30]],
    [[0.46, 0.42], [0.62, 0.54], [0.76, 0.48]],
  ];

  const M = () => MODES[modeIdx];

  function getBulletGeo() {
    const bx = cx - 64;              // 口红立于大理石盘偏左黄金位，右侧留大片展示 3D 切落膏片与蹭痕！
    const tubeTopY = cy + 36;        // 金管顶沿
    const fullH = 166;               // 完整膏体高度
    const sliceH = 14.5;             // 每片厚度
    const bw = 62;                   // 饱满膏体直径
    const remH = Math.max(18, fullH - lipCuts * sliceH);
    const topY = tubeTopY - remH;
    return { bx, tubeTopY, fullH, sliceH, bw, remH, topY };
  }

  let lastScrapedCol = '#E88D9A';

  function getPaletteGeo() {
    const pw = 314, ph = 228;
    const x0 = cx - pw / 2;
    // 盘底放在中下方，上方留给优雅翻开的玫瑰金镜面盒盖！
    const y0 = Math.max(252, cy - 34);
    const lidH = Math.min(138, Math.max(106, y0 - 114));
    return { pw, ph, x0, y0, lidH };
  }

  function rebuildPalette() {
    powderBits = []; scrapedPx = 0; lastScrapedCol = PANS[0].col;
    const { pw, ph, x0, y0 } = getPaletteGeo();
    panRects = [];
    const cw = 84, ch = 80, gx = 12, gy = 22;
    const sx = x0 + (pw - (cw * 3 + gx * 2)) / 2;
    const sy = y0 + 18;
    PANS.forEach((p, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      panRects.push({ ...p, x: sx + col * (cw + gx), y: sy + row * (ch + gy), w: cw, h: ch });
    });

    const targetW = Math.max(390, Math.round(W));
    const targetH = Math.max(680, Math.round(H));
    if (!scrapeCanvas) scrapeCanvas = document.createElement('canvas');
    if (scrapeCanvas.width !== targetW || scrapeCanvas.height !== targetH) {
      scrapeCanvas.width = targetW;
      scrapeCanvas.height = targetH;
      scrapeCtx = scrapeCanvas.getContext('2d');
    } else {
      if (!scrapeCtx) scrapeCtx = scrapeCanvas.getContext('2d');
      scrapeCtx.clearRect(0, 0, targetW, targetH);
    }
    for (const p of panRects) {
      scrapeCtx.save();
      scrapeCtx.beginPath(); scrapeCtx.roundRect(p.x, p.y, p.w, p.h, 10); scrapeCtx.clip();
      // 立体饱满压盘渐变（中间微微鼓起的丝绒烤粉质感）
      const g = scrapeCtx.createRadialGradient(p.x + p.w * 0.34, p.y + p.h * 0.28, 4, p.x + p.w / 2, p.y + p.h / 2, p.w * 0.78);
      g.addColorStop(0, p.glitter); g.addColorStop(0.42, p.col); g.addColorStop(0.88, p.dark); g.addColorStop(1, 'rgba(35,16,20,0.72)');
      scrapeCtx.fillStyle = g;
      scrapeCtx.fillRect(p.x, p.y, p.w, p.h);

      // 高定立体浮雕格纹压花（亮暗双线形成真实凹凸感！）
      for (let k = -p.w; k < p.w * 2; k += 15) {
        scrapeCtx.strokeStyle = 'rgba(255,255,255,0.22)'; scrapeCtx.lineWidth = 1;
        scrapeCtx.beginPath(); scrapeCtx.moveTo(p.x + k, p.y); scrapeCtx.lineTo(p.x + k - 28, p.y + p.h); scrapeCtx.stroke();
        scrapeCtx.strokeStyle = 'rgba(40,15,20,0.16)'; scrapeCtx.lineWidth = 1;
        scrapeCtx.beginPath(); scrapeCtx.moveTo(p.x + k + 1.5, p.y); scrapeCtx.lineTo(p.x + k - 26.5, p.y + p.h); scrapeCtx.stroke();
      }
      // 粉饼中央高定菱星压印
      const pcx = p.x + p.w / 2, pcy = p.y + p.h / 2;
      scrapeCtx.strokeStyle = 'rgba(255,255,255,0.28)'; scrapeCtx.lineWidth = 1.1;
      scrapeCtx.beginPath();
      scrapeCtx.moveTo(pcx, pcy - 14); scrapeCtx.quadraticCurveTo(pcx + 3, pcy - 3, pcx + 14, pcy);
      scrapeCtx.quadraticCurveTo(pcx + 3, pcy + 3, pcx, pcy + 14);
      scrapeCtx.quadraticCurveTo(pcx - 3, pcy + 3, pcx - 14, pcy);
      scrapeCtx.quadraticCurveTo(pcx - 3, pcy - 3, pcx, pcy - 14);
      scrapeCtx.stroke();

      // 细腻珠光云母微粒 + 丝绒矿粉点阵
      for (let s = 0; s < 52; s++) {
        const sx0 = p.x + 4 + ((s * 31 + 7) % (p.w - 8));
        const sy0 = p.y + 4 + ((s * 47 + 11) % (p.h - 8));
        scrapeCtx.fillStyle = s % 4 === 0 ? 'rgba(255,255,255,0.88)' : s % 3 === 0 ? p.glitter : 'rgba(50,20,25,0.14)';
        scrapeCtx.beginPath(); scrapeCtx.arc(sx0, sy0, s % 4 === 0 ? 1.1 : 0.75, 0, Math.PI * 2); scrapeCtx.fill();
      }
      // 粉块四周倒角柔光与内凹影
      scrapeCtx.strokeStyle = 'rgba(255,255,255,0.34)'; scrapeCtx.lineWidth = 2;
      scrapeCtx.beginPath(); scrapeCtx.roundRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2, 9); scrapeCtx.stroke();
      scrapeCtx.restore();
    }
  }

  function resetLipstick() {
    lipCuts = 0;
    lipSlices = [];
    lipSmears = [];
    lipCurls = [];
    cutAnim = null;
    dragSwipe = null;
    const g = getBulletGeo();
    knifeRestX = g.bx + 92;
    knifeRestY = g.topY + 28;
    knifeX = knifeRestX;
    knifeY = knifeRestY;
  }

  function scrapeAt(x, y, vx, vy) {
    if (!scrapeCtx) return;
    let hitPan = null;
    for (const p of panRects) {
      if (x >= p.x - 4 && x <= p.x + p.w + 4 && y >= p.y - 4 && y <= p.y + p.h + 4) { hitPan = p; break; }
    }
    if (!hitPan) return;
    scrapeCtx.save();
    scrapeCtx.globalCompositeOperation = 'destination-out';
    scrapeCtx.beginPath(); scrapeCtx.arc(x, y, 13, 0, Math.PI * 2); scrapeCtx.fill();
    scrapeCtx.restore();

    scrapedPx++;
    lastScrapedCol = hitPan.col;
    for (let k = 0; k < 5; k++) {
      powderBits.push({
        x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 14,
        vx: vx * 0.25 + (Math.random() - 0.5) * 2.6, vy: vy * 0.25 - Math.random() * 1.8,
        sz: 2.0 + Math.random() * 4.2,
        rot: Math.random() * Math.PI,
        col: k === 0 ? hitPan.glitter : k === 4 ? hitPan.dark : hitPan.col,
        sparkle: k === 0,
      });
    }
    if (powderBits.length > 260) powderBits.splice(0, powderBits.length - 260);
    const pan = Math.max(-0.7, Math.min(0.7, (x - cx) / (W * 0.45)));
    ASMR.powderScrape(Math.hypot(vx, vy), pan);
    if (scrapedPx % 10 === 1) {
      host.addScore(3, x, y - 20, `刮碎${hitPan.name}!`, hitPan.col);
      host.refreshUI();
    }
  }

  function startLipstickSlice(dir = 1) {
    if (cutAnim) return;
    if (lipCuts >= MAX_CUTS) {
      lipIdx = (lipIdx + 1) % LIP_COLS.length;
      resetLipstick();
      ASMR.glazePour(0);
      host.toast(`已换上全新一支「${LIP_COLS[lipIdx].name}」💄`);
      host.refreshUI();
      return;
    }
    const g = getBulletGeo();
    const cutY = g.topY + g.sliceH + (lipCuts === 0 ? 12 : 0);
    cutAnim = {
      prog: 0,
      dir, // 1=从左往右切，-1=从右往左切
      cutY,
      isTip: lipCuts === 0,
      dropped: false,
    };
    ASMR.lipstickSlice(dir * 0.25);
  }

  function spawnSeveredSlice(cutY, isTip, dir) {
    const g = getBulletGeo();
    const lc = LIP_COLS[lipIdx];
    lipCuts++;
    // 落点自然错落铺排在右侧洁白大理石托盘上（前排与后排错开，不挤成一团！）
    const slot = lipSlices.length;
    const colIdx = slot % 3;
    const rowIdx = Math.floor(slot / 3);
    const targetX = cx + 14 + colIdx * 40 + (rowIdx % 2) * 14 + (Math.random() - 0.5) * 10;
    const targetY = cy + 62 + rowIdx * 20 + (Math.random() - 0.5) * 8;
    lipSlices.push({
      x: g.bx + dir * 10,
      y: cutY - 6,
      vx: (targetX - (g.bx + dir * 10)) / 24,
      vy: -3.2 - Math.random() * 1.4,
      rot: isTip ? -0.22 : (Math.random() - 0.5) * 0.24,
      vr: dir * (0.04 + Math.random() * 0.04),
      targetY: Math.min(cy + 124, targetY),
      rest: false,
      isTip,
      thick: isTip ? 14 : 11,
      col: lc.body, mid: lc.mid, hi: lc.hi, shade: lc.shade, cutTop: lc.cutTop, smear: lc.smear,
      smeared: false,
    });
    // 飞出 5 枚精致的卷曲丝绒膏屑
    for (let k = 0; k < 5; k++) {
      lipCurls.push({
        x: g.bx + (Math.random() - 0.5) * g.bw * 0.7,
        y: cutY,
        vx: dir * (1.8 + Math.random() * 3.4),
        vy: -2.0 - Math.random() * 2.5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        r: 2.5 + Math.random() * 2.6,
        col: k % 2 === 0 ? lc.hi : lc.body,
        life: 1,
      });
    }
    host.addScore(6, g.bx + 26, cutY - 18, isTip ? '斜尖丝滑切下! 💄' : `丝滑厚切 ${lipCuts}/${MAX_CUTS}`, lc.body);
    host.shake(1.4);
    if (lipCuts >= MAX_CUTS) {
      ASMR.chime(0);
      host.toast(`整支「${lc.name}」丝滑切完啦！点「切一片」或「换色号」换新支 ✨`);
    }
    host.refreshUI();
  }

  function renderUI() {
    const m = M();
    const pills = `<div class="sub-pills">${MODES.map((it, i) => `<button class="pill ${i === modeIdx ? 'on' : ''}" data-act="mode" data-v="${i}">${it.name}</button>`).join('')}</div>`;
    if (m.id === 'palette') {
      const pct = Math.min(100, Math.round((scrapedPx / 180) * 100));
      return `${pills}
        <div class="sub-stat-bar">
          <span class="mini-stat">铁皮进度 <b>${pct}%</b></span>
          <span class="stat-hint">用小刮铲横竖刮碎压粉</span>
        </div>
        <div class="sub-actions"><button class="act-btn primary-press" data-act="reset">✨ 换全新彩妆盘</button></div>`;
    }
    const lc = LIP_COLS[lipIdx];
    return `${pills}
      <div class="sub-stat-bar">
        <span class="mini-stat"><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${lc.body};margin-right:4px;vertical-align:middle"></i>${lc.code} · 已切 <b>${lipCuts}/${MAX_CUTS}</b></span>
        <span class="stat-hint">左右划过膏体丝滑切片</span>
      </div>
      <div class="sub-actions wide-grid cols-2">
        <button class="act-btn" data-act="color">💄 换色号</button>
        <button class="act-btn primary-press" data-act="slice">${lipCuts >= MAX_CUTS ? '✨ 换新支' : '🔪 切一片'}</button>
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'mode') { modeIdx = +val; rebuildPalette(); resetLipstick(); host.setHint && host.setHint(M().hint); host.refreshUI(); }
    else if (act === 'reset') { rebuildPalette(); resetLipstick(); ASMR.glazePour(0); host.toast('已换上全新完整彩妆 ✨'); host.refreshUI(); }
    else if (act === 'color') { lipIdx = (lipIdx + 1) % LIP_COLS.length; resetLipstick(); ASMR.ratchetTick(lipIdx, 0); host.toast(`已切换色号：${LIP_COLS[lipIdx].name} 💄`); host.refreshUI(); }
    else if (act === 'slice') { startLipstickSlice(1); }
  }

  function resize(w, h) {
    W = w; H = h; cx = w / 2; cy = h * 0.49;
    rebuildPalette();
    resetLipstick();
  }

  function onDown(x, y) {
    press = { x, y, px: x, py: y };
    spatula = { x, y };
    if (M().id === 'palette') {
      scrapeAt(x, y, 0, 0);
    } else {
      dragSwipe = { sx: x, sy: y, moved: 0, triggered: false };
      knifeX = x; knifeY = y;
    }
  }

  function onMove(x, y) {
    if (!press) return;
    const vx = x - press.px, vy = y - press.py;
    press.px = x; press.py = y; spatula = { x, y };
    if (M().id === 'palette') {
      if (Math.hypot(vx, vy) > 2) scrapeAt(x, y, vx, vy);
    } else if (dragSwipe) {
      knifeX = x; knifeY = y;
      dragSwipe.moved += Math.hypot(vx, vy);
      const g = getBulletGeo();
      // 当刀刃横向划过口红膏体区域时立即触发丝滑切片！
      if (!dragSwipe.triggered && dragSwipe.moved > 24 && Math.abs(x - g.bx) < g.bw * 0.95 && y > g.topY - 24 && y < g.tubeTopY + 10) {
        dragSwipe.triggered = true;
        startLipstickSlice(vx >= 0 ? 1 : -1);
      }
    }
  }

  function onUp() {
    if (M().id === 'lipstick' && dragSwipe && !dragSwipe.triggered && dragSwipe.moved < 18) {
      // 轻点任意处也能直接丝滑切一片！
      startLipstickSlice(1);
    }
    press = null;
    dragSwipe = null;
  }

  function update(dt) {
    for (const b of powderBits) { b.x += b.vx; b.y += b.vy; b.vx *= 0.85; b.vy *= 0.85; }

    if (M().id === 'lipstick') {
      const g = getBulletGeo();
      knifeRestX = g.bx + 94;
      knifeRestY = Math.min(g.tubeTopY - 12, g.topY + 20);

      if (cutAnim) {
        cutAnim.prog += dt * 3.7;
        const p = Math.min(1, cutAnim.prog);
        // 银刀平滑切穿口红膏体的真实路径！
        const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const startX = g.bx - cutAnim.dir * 66;
        const endX = g.bx + cutAnim.dir * 72;
        knifeX = startX + (endX - startX) * ease;
        knifeY = cutAnim.cutY;
        if (!cutAnim.dropped && p >= 0.72) {
          cutAnim.dropped = true;
          spawnSeveredSlice(cutAnim.cutY, cutAnim.isTip, cutAnim.dir);
        }
        if (cutAnim.prog >= 1.08) cutAnim = null;
      } else if (!press) {
        knifeX += (knifeRestX - knifeX) * Math.min(1, dt * 8);
        knifeY += (knifeRestY - knifeY) * Math.min(1, dt * 8);
      }

      for (const s of lipSlices) {
        if (!s.rest) {
          s.x += s.vx; s.y += s.vy; s.vy += 0.42; s.rot += s.vr;
          if (s.y >= s.targetY) {
            s.y = s.targetY;
            if (!s.smeared) {
              s.smeared = true;
              // 膏片落到白色大理石托盘时顺滑拖出丝绒红痕！
              lipSmears.push({ x: s.x - 10, y: s.y + 4, len: 26 + Math.random() * 18, w: 9 + Math.random() * 5, ang: (Math.random() - 0.5) * 0.25, col: s.smear });
              if (lipSmears.length > 16) lipSmears.shift();
            }
            s.vy *= -0.14; s.vx *= 0.48; s.vr *= 0.35;
            if (Math.abs(s.vy) < 0.35) { s.rest = true; s.vy = 0; s.vx = 0; }
          }
        }
      }
      for (let i = lipCurls.length - 1; i >= 0; i--) {
        const c = lipCurls[i];
        c.x += c.vx; c.y += c.vy; c.vy += 0.32; c.rot += c.vr; c.life -= dt * 1.15;
        if (c.life <= 0) lipCurls.splice(i, 1);
      }
    }
  }

  function drawLipstickScene(ctx) {
    const lc = LIP_COLS[lipIdx];
    const g = getBulletGeo();
    ctx.save();

    // 1. 奢华柔光梳妆台背景（香槟暖米渐变 + 顶部环形补光柔晕）
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#F7EFEA');
    bg.addColorStop(0.55, '#EFE3DB');
    bg.addColorStop(1, '#E2D0C4');
    ctx.fillStyle = bg;
    ctx.fillRect(0, -24, W, H + 104);

    const glow = ctx.createRadialGradient(cx, cy - 80, 18, cx, cy - 40, 240);
    glow.addColorStop(0, 'rgba(255, 252, 248, 0.72)');
    glow.addColorStop(1, 'rgba(255, 252, 248, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, -24, W, H + 104);

    // 顶部奢华色号微标牌（位于顶部提示栏下方，绝不遮挡！）
    ctx.save();
    const badgeTxt = `${lc.code} ${lc.name} · 已切 ${lipCuts}/${MAX_CUTS} 片`;
    ctx.font = '700 11.5px system-ui, -apple-system, sans-serif';
    const btw = ctx.measureText(badgeTxt).width + 36;
    ctx.fillStyle = 'rgba(255, 252, 249, 0.88)';
    ctx.beginPath(); ctx.roundRect(cx - btw * 0.5, 102, btw, 26, 999); ctx.fill();
    ctx.strokeStyle = 'rgba(217, 119, 6, 0.25)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = lc.body;
    ctx.beginPath(); ctx.arc(cx - btw * 0.5 + 14, 115, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3B2F2A'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(badgeTxt, cx - btw * 0.5 + 25, 115.5);
    ctx.restore();

    // 2. 白色天然卡拉拉大理石金边托盘（带真实淡灰脉纹 + 黄铜描边 + 倒影！）
    const tx = cx - 166, ty = cy + 32, tw = 332, th = 128;
    // 托盘底阴影
    ctx.fillStyle = 'rgba(72, 52, 42, 0.16)';
    ctx.beginPath(); ctx.roundRect(tx + 4, ty + 14, tw, th, 24); ctx.fill();
    // 托盘厚边（香槟黄铜倒角底座）
    const brassG = ctx.createLinearGradient(tx, ty, tx + tw, ty + th);
    brassG.addColorStop(0, '#D4AF37'); brassG.addColorStop(0.5, '#F9E79F'); brassG.addColorStop(1, '#9A7D0A');
    ctx.fillStyle = brassG;
    ctx.beginPath(); ctx.roundRect(tx, ty + 5, tw, th, 22); ctx.fill();

    // 大理石盘面
    ctx.save();
    ctx.beginPath(); ctx.roundRect(tx + 2, ty, tw - 4, th - 4, 20); ctx.clip();
    const marbG = ctx.createLinearGradient(tx, ty, tx + tw, ty + th);
    marbG.addColorStop(0, '#FFFFFF'); marbG.addColorStop(0.5, '#FAF8F5'); marbG.addColorStop(1, '#EDE8E1');
    ctx.fillStyle = marbG;
    ctx.fillRect(tx, ty, tw, th);

    // 天然大理石云雾灰脉纹与细金丝
    ctx.lineCap = 'round';
    MARBLE_VEINS.forEach((pts, idx) => {
      ctx.strokeStyle = idx === 3 ? 'rgba(212, 175, 55, 0.24)' : 'rgba(155, 148, 140, 0.22)';
      ctx.lineWidth = idx === 0 ? 2.4 : 1.3;
      ctx.beginPath();
      pts.forEach(([u, v], i) => {
        const vx = tx + u * tw, vy = ty + v * th;
        if (i === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
      });
      ctx.stroke();
    });

    // 大理石表面被切落口红蹭出来的细腻丝绒红痕！
    for (const sm of lipSmears) {
      ctx.save();
      ctx.translate(sm.x, sm.y); ctx.rotate(sm.ang);
      const sg = ctx.createLinearGradient(-sm.len * 0.5, 0, sm.len * 0.5, 0);
      sg.addColorStop(0, sm.col); sg.addColorStop(0.7, sm.col); sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.roundRect(-sm.len * 0.5, -sm.w * 0.5, sm.len, sm.w, 6); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 托盘高光细边框
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(tx + 2, ty, tw - 4, th - 4, 20); ctx.stroke();

    // 3. 奢华 3D 黑漆 + 18K 拉丝金管底座
    const bx = g.bx, bw = g.bw, tubeTopY = g.tubeTopY;
    // 口红座在大理石上的柔影
    ctx.fillStyle = 'rgba(42, 24, 18, 0.22)';
    ctx.beginPath(); ctx.ellipse(bx + 6, tubeTopY + 92, 42, 11, 0, 0, Math.PI * 2); ctx.fill();

    // 黑钢琴漆奢华方底管 + 金腰线
    const blkG = ctx.createLinearGradient(bx - 36, 0, bx + 36, 0);
    blkG.addColorStop(0, '#0F131A'); blkG.addColorStop(0.28, '#3B4252'); blkG.addColorStop(0.45, '#1D232E'); blkG.addColorStop(0.78, '#2B313F'); blkG.addColorStop(1, '#090C10');
    ctx.fillStyle = blkG;
    ctx.beginPath(); ctx.roundRect(bx - 36, tubeTopY + 46, 72, 48, [3, 3, 10, 10]); ctx.fill();
    // 顶部镶金环
    ctx.fillStyle = '#F5D061';
    ctx.fillRect(bx - 36, tubeTopY + 46, 72, 3.5);

    // 18K 拉丝金内旋管（带精致纵纹浮雕光影！）
    const goldG = ctx.createLinearGradient(bx - 33, 0, bx + 33, 0);
    goldG.addColorStop(0, '#8A5A10'); goldG.addColorStop(0.22, '#F7DC6F'); goldG.addColorStop(0.42, '#FFF5C2');
    goldG.addColorStop(0.66, '#D4941C'); goldG.addColorStop(0.88, '#F0C75E'); goldG.addColorStop(1, '#6E4508');
    ctx.fillStyle = goldG;
    ctx.beginPath(); ctx.roundRect(bx - 33, tubeTopY, 66, 50, [6, 6, 2, 2]); ctx.fill();
    // 金管竖向凹槽拉丝纹理
    ctx.strokeStyle = 'rgba(110, 68, 8, 0.22)'; ctx.lineWidth = 1;
    for (let gx = bx - 25; gx <= bx + 25; gx += 6) {
      ctx.beginPath(); ctx.moveTo(gx, tubeTopY + 5); ctx.lineTo(gx, tubeTopY + 46); ctx.stroke();
    }
    // 金管顶口金属环凹槽
    ctx.fillStyle = '#4A2B06';
    ctx.beginPath(); ctx.ellipse(bx, tubeTopY + 1, 32, 6, 0, 0, Math.PI * 2); ctx.fill();

    // 4. 饱满丝绒 3D 口红膏体（含斜切经典唇膏尖 / 正在被切离错位的顶片 / 新鲜刀痕光泽切面！）
    const cutPush = (cutAnim && !cutAnim.dropped) ? Math.max(0, (cutAnim.prog - 0.15) / 0.57) : 0;
    const baseRemH = cutAnim && !cutAnim.dropped ? Math.max(18, g.remH - g.sliceH - (cutAnim.isTip ? 12 : 0)) : g.remH;
    const drawBulletSegment = (segBx, segTopY, segBotY, isClassicTip, isFreshCutTop) => {
      const lg = ctx.createLinearGradient(segBx - bw * 0.5, 0, segBx + bw * 0.5, 0);
      lg.addColorStop(0, lc.shade);
      lg.addColorStop(0.24, lc.mid);
      lg.addColorStop(0.40, lc.hi);
      lg.addColorStop(0.68, lc.body);
      lg.addColorStop(0.90, lc.shade);
      lg.addColorStop(1, '#3D040B');

      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(segBx - bw * 0.5, segBotY);
      if (isClassicTip) {
        // 经典奢华斜切泪滴唇膏造型
        ctx.lineTo(segBx - bw * 0.5, segTopY + 28);
        ctx.bezierCurveTo(segBx - bw * 0.48, segTopY + 4, segBx + bw * 0.12, segTopY - 8, segBx + bw * 0.5, segTopY + 2);
      } else {
        ctx.lineTo(segBx - bw * 0.5, segTopY);
        ctx.lineTo(segBx + bw * 0.5, segTopY);
      }
      ctx.lineTo(segBx + bw * 0.5, segBotY);
      ctx.quadraticCurveTo(segBx, segBotY + 6, segBx - bw * 0.5, segBotY);
      ctx.closePath();
      ctx.fill();

      // 膏体表面奢华丝绒缎光纵反射条 + 精致菱星浮雕印记
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.beginPath();
      ctx.roundRect(segBx - bw * 0.24, segTopY + (isClassicTip ? 24 : 5), 8, Math.max(0, segBotY - segTopY - (isClassicTip ? 30 : 10)), 4);
      ctx.fill();
      if (!isClassicTip && segBotY - segTopY > 44) {
        ctx.fillStyle = 'rgba(255, 235, 240, 0.22)';
        ctx.font = 'bold 16px serif'; ctx.textAlign = 'center';
        ctx.fillText('✦', segBx + 2, (segTopY + segBotY) * 0.5 + 4);
      }

      // 顶面：经典斜切水滴光泽面 vs 刚切开的新鲜奶油切面（带横向刀锋丝滑划纹！）
      if (isClassicTip) {
        const tipG = ctx.createLinearGradient(segBx - 24, segTopY + 26, segBx + 26, segTopY);
        tipG.addColorStop(0, lc.body); tipG.addColorStop(0.45, lc.hi); tipG.addColorStop(1, lc.cutTop);
        ctx.fillStyle = tipG;
        ctx.beginPath();
        ctx.ellipse(segBx + 1, segTopY + 14, bw * 0.48, 12.5, -0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 240, 244, 0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
      } else {
        const cutG = ctx.createLinearGradient(segBx - bw * 0.5, segTopY, segBx + bw * 0.5, segTopY);
        cutG.addColorStop(0, lc.mid); cutG.addColorStop(0.38, lc.hi); cutG.addColorStop(0.75, lc.cutTop); cutG.addColorStop(1, lc.body);
        ctx.fillStyle = cutG;
        ctx.beginPath(); ctx.ellipse(segBx, segTopY, bw * 0.5, 8.5, 0, 0, Math.PI * 2); ctx.fill();
        // 刀锋滑过留下的逼真丝滑微纹与亮泽切边！
        if (isFreshCutTop) {
          ctx.strokeStyle = 'rgba(255, 248, 250, 0.52)'; ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(segBx - bw * 0.36, segTopY - 2); ctx.lineTo(segBx + bw * 0.36, segTopY - 2);
          ctx.moveTo(segBx - bw * 0.40, segTopY + 2.5); ctx.lineTo(segBx + bw * 0.38, segTopY + 2.5);
          ctx.stroke();
        }
      }
    };

    // 绘制下半保留膏体
    const baseTopY = tubeTopY - baseRemH;
    drawBulletSegment(bx, baseTopY, tubeTopY + 1, lipCuts === 0 && !cutAnim, lipCuts > 0 || !!cutAnim);

    // 正在被刀切开、沿刀刃慢慢错位滑出的那一片膏体（实时切片细节！）
    if (cutAnim && !cutAnim.dropped) {
      const slideDx = cutAnim.dir * cutPush * 26;
      const slideTilt = cutAnim.dir * cutPush * 0.16;
      ctx.save();
      ctx.translate(bx + slideDx, cutAnim.cutY);
      ctx.rotate(slideTilt);
      drawBulletSegment(0, g.topY - cutAnim.cutY, 0, cutAnim.isTip, false);
      ctx.restore();
    }

    // 5. 切落在大理石盘上的 3D 厚度口红圆片（立体侧壁 + 丝绒顶面 + 投影！）
    for (const s of lipSlices) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      // 膏片落盘投影
      ctx.fillStyle = 'rgba(72, 32, 36, 0.20)';
      ctx.beginPath(); ctx.ellipse(2, s.thick * 0.65 + 4, 24, 9.5, 0, 0, Math.PI * 2); ctx.fill();
      // 3D 立体膏片侧壁（厚实有体积感！）
      const sideG = ctx.createLinearGradient(-23, 0, 23, 0);
      sideG.addColorStop(0, s.shade); sideG.addColorStop(0.35, s.mid); sideG.addColorStop(0.75, s.col); sideG.addColorStop(1, s.shade);
      ctx.fillStyle = sideG;
      ctx.beginPath();
      ctx.ellipse(0, s.thick * 0.5, 22, 8.5, 0, 0, Math.PI);
      ctx.lineTo(-22, -s.thick * 0.35);
      ctx.ellipse(0, -s.thick * 0.35, 22, 8.5, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fill();
      // 膏片丝滑光泽顶切面
      const topG = ctx.createLinearGradient(-20, -s.thick * 0.35, 20, -s.thick * 0.35);
      topG.addColorStop(0, s.mid); topG.addColorStop(0.35, s.hi); topG.addColorStop(0.8, s.cutTop); topG.addColorStop(1, s.col);
      ctx.fillStyle = topG;
      ctx.beginPath(); ctx.ellipse(0, -s.thick * 0.35, 22, 8.5, 0, 0, Math.PI * 2); ctx.fill();
      // 膏片刀纹微反光
      ctx.strokeStyle = 'rgba(255, 245, 248, 0.52)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(-4, -s.thick * 0.35 - 1, 11, 3.2, -0.15, Math.PI * 1.1, Math.PI * 1.85); ctx.stroke();
      ctx.restore();
    }

    // 6. 刀刃刮落的卷曲微小膏屑
    for (const c of lipCurls) {
      ctx.save(); ctx.globalAlpha = Math.max(0, c.life);
      ctx.translate(c.x, c.y); ctx.rotate(c.rot);
      ctx.strokeStyle = c.col; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 1.35); ctx.stroke();
      ctx.restore();
    }

    // 7. 精致镜面不锈钢美容切刀 + 玫瑰金手柄（刀尖粘着丝滑口红微痕！）
    drawBeautyKnife(ctx, knifeX, knifeY, lc, cutAnim ? cutAnim.dir : 1, cutPush);

    ctx.restore();
  }

  function drawBeautyKnife(ctx, x, y, lc, dir, cutPush) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(cutPush > 0 ? -0.05 * dir : -0.18);

    // 刀身柔和投影
    ctx.fillStyle = 'rgba(50, 35, 30, 0.14)';
    ctx.beginPath();
    ctx.moveTo(-48, 12); ctx.lineTo(18, 12); ctx.lineTo(18, 22); ctx.quadraticCurveTo(-22, 26, -48, 12);
    ctx.closePath(); ctx.fill();

    // 镜面不锈钢薄刃刀片
    const bladeG = ctx.createLinearGradient(-52, -8, 20, 12);
    bladeG.addColorStop(0, '#E2E8F0');
    bladeG.addColorStop(0.35, '#FFFFFF');
    bladeG.addColorStop(0.68, '#CBD5E1');
    bladeG.addColorStop(1, '#94A3B8');
    ctx.fillStyle = bladeG;
    ctx.beginPath();
    ctx.moveTo(-54, 0);
    ctx.lineTo(22, -7);
    ctx.lineTo(22, 7);
    ctx.quadraticCurveTo(-24, 12, -54, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)'; ctx.lineWidth = 1; ctx.stroke();

    // 锋利开刃白银高亮线
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-52, 1); ctx.quadraticCurveTo(-22, 9.5, 20, 5.5); ctx.stroke();

    // 切膏瞬间刀刃前沿沾染的柔滑口红膏脂反光！
    if (cutPush > 0.05 || lipCuts > 0) {
      ctx.fillStyle = lc.mid;
      ctx.globalAlpha = cutPush > 0.05 ? 0.92 : 0.45;
      ctx.beginPath();
      ctx.ellipse(-22, 5.5, 16, 2.8, 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 玫瑰金金属握柄
    const handleG = ctx.createLinearGradient(20, -9, 20, 9);
    handleG.addColorStop(0, '#FBE2D8');
    handleG.addColorStop(0.4, '#E2A695');
    handleG.addColorStop(0.85, '#B27262');
    handleG.addColorStop(1, '#8A5143');
    ctx.fillStyle = handleG;
    ctx.beginPath(); ctx.roundRect(20, -8, 68, 16, [3, 8, 8, 3]); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(26, -4.5); ctx.lineTo(80, -4.5); ctx.stroke();

    ctx.restore();
  }

  function drawPaletteScene(ctx) {
    const { pw, ph, x0, y0, lidH } = getPaletteGeo();
    ctx.save();

    // 1. 与切口红统一的奢华香槟柔光梳妆台 + 卡拉拉大理石桌面背景
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#F7EFEA'); bg.addColorStop(0.55, '#EFE3DB'); bg.addColorStop(1, '#E2D0C4');
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);
    const glow = ctx.createRadialGradient(cx, cy - 60, 20, cx, cy - 20, 250);
    glow.addColorStop(0, 'rgba(255, 253, 250, 0.72)'); glow.addColorStop(1, 'rgba(255, 253, 250, 0)');
    ctx.fillStyle = glow; ctx.fillRect(0, -24, W, H + 104);
    // 桌面隐约天然大理石柔脉
    ctx.lineCap = 'round';
    MARBLE_VEINS.forEach((pts, idx) => {
      ctx.strokeStyle = idx === 3 ? 'rgba(212, 175, 55, 0.16)' : 'rgba(155, 142, 134, 0.14)';
      ctx.lineWidth = idx === 0 ? 2.2 : 1.2;
      ctx.beginPath();
      pts.forEach(([u, v], i) => {
        const vx = u * W, vy = 100 + v * (H - 210);
        if (i === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
      });
      ctx.stroke();
    });

    // 2. 翻开的奢华玫瑰金镜面盒盖（透视微倾 + 真实斜纹反光镜面 + 双金属合页！）
    const lidY = y0 - lidH - 6;
    const inset = 12;
    // 盒盖柔和投影
    ctx.fillStyle = 'rgba(72, 46, 52, 0.12)';
    ctx.beginPath();
    ctx.moveTo(x0 + inset + 6, lidY + 6); ctx.lineTo(x0 + pw - inset + 6, lidY + 6);
    ctx.lineTo(x0 + pw + 6, y0 + 2); ctx.lineTo(x0 + 6, y0 + 2);
    ctx.closePath(); ctx.fill();

    // 玫瑰金翻盖外壳
    const lidG = ctx.createLinearGradient(x0, lidY, x0 + pw, y0);
    lidG.addColorStop(0, '#F7DCD3'); lidG.addColorStop(0.45, '#DBA495'); lidG.addColorStop(1, '#A86E5F');
    ctx.fillStyle = lidG;
    ctx.beginPath();
    ctx.moveTo(x0 + inset + 12, lidY);
    ctx.lineTo(x0 + pw - inset - 12, lidY);
    ctx.quadraticCurveTo(x0 + pw - inset, lidY, x0 + pw - inset + 2, lidY + 12);
    ctx.lineTo(x0 + pw, y0 - 8);
    ctx.quadraticCurveTo(x0 + pw, y0, x0 + pw - 10, y0);
    ctx.lineTo(x0 + 10, y0);
    ctx.quadraticCurveTo(x0, y0, x0, y0 - 8);
    ctx.lineTo(x0 + inset - 2, lidY + 12);
    ctx.quadraticCurveTo(x0 + inset, lidY, x0 + inset + 12, lidY);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 245, 240, 0.72)'; ctx.lineWidth = 1.4; ctx.stroke();

    // 内嵌高清高清斜切梳妆镜面
    ctx.save();
    const mPad = 11;
    ctx.beginPath();
    ctx.moveTo(x0 + inset + mPad, lidY + 10);
    ctx.lineTo(x0 + pw - inset - mPad, lidY + 10);
    ctx.lineTo(x0 + pw - mPad - 2, y0 - 11);
    ctx.lineTo(x0 + mPad + 2, y0 - 11);
    ctx.closePath();
    const mirG = ctx.createLinearGradient(x0, lidY, x0 + pw, y0);
    mirG.addColorStop(0, '#E9EEF5'); mirG.addColorStop(0.28, '#FFFFFF'); mirG.addColorStop(0.56, '#DCE4EE');
    mirG.addColorStop(0.80, '#F8FAFC'); mirG.addColorStop(1, '#CBD5E1');
    ctx.fillStyle = mirG; ctx.fill();
    ctx.clip();
    // 镜面折射出的斜向柔光带 + 微弱彩盘倒影晕染
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath(); ctx.moveTo(x0 + 42, lidY); ctx.lineTo(x0 + 96, lidY); ctx.lineTo(x0 + 48, y0); ctx.lineTo(x0 - 4, y0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    ctx.beginPath(); ctx.moveTo(x0 + 114, lidY); ctx.lineTo(x0 + 132, lidY); ctx.lineTo(x0 + 84, y0); ctx.lineTo(x0 + 66, y0); ctx.closePath(); ctx.fill();
    // 镜底倒映柔和眼影色晕
    PANS.slice(0, 3).forEach((p, idx) => {
      const rg = ctx.createRadialGradient(x0 + 68 + idx * 88, y0 - 12, 4, x0 + 68 + idx * 88, y0 - 12, 46);
      rg.addColorStop(0, p.col); rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 0.16; ctx.fillStyle = rg; ctx.fillRect(x0, lidY, pw, lidH);
    });
    ctx.globalAlpha = 1;
    // 镜面左上角高定细金印字
    ctx.fillStyle = 'rgba(164, 118, 92, 0.52)';
    ctx.font = '700 10px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('LUMIÈRE · ATELIER 06', cx, lidY + 26);
    ctx.restore();

    // 双枚香槟金金属合页转轴
    [x0 + 64, x0 + pw - 96].forEach(hx => {
      const hg = ctx.createLinearGradient(hx, y0 - 5, hx, y0 + 5);
      hg.addColorStop(0, '#9A684C'); hg.addColorStop(0.45, '#FFF2E6'); hg.addColorStop(1, '#784A32');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.roundRect(hx, y0 - 4.5, 32, 9, 3); ctx.fill();
    });

    // 3. 厚实玫瑰金压铸眼影盘底座（带 3D 厚度底边 + 金属前扣 + 缎面内托）
    ctx.fillStyle = 'rgba(65, 38, 42, 0.22)';
    ctx.beginPath(); ctx.roundRect(x0 + 4, y0 + 16, pw, ph + 4, 22); ctx.fill();
    // 3D 底座厚边
    const sideG = ctx.createLinearGradient(x0, y0, x0 + pw, y0 + ph);
    sideG.addColorStop(0, '#BA7F6E'); sideG.addColorStop(0.5, '#8F5A4A'); sideG.addColorStop(1, '#683E32');
    ctx.fillStyle = sideG;
    ctx.beginPath(); ctx.roundRect(x0, y0 + 6, pw, ph + 4, 20); ctx.fill();
    // 玫瑰金拉丝主盘面
    const caseG = ctx.createLinearGradient(x0, y0, x0 + pw, y0 + ph);
    caseG.addColorStop(0, '#FBE4DC'); caseG.addColorStop(0.32, '#E6B4A5'); caseG.addColorStop(0.75, '#C98F7E'); caseG.addColorStop(1, '#A66C5B');
    ctx.fillStyle = caseG;
    ctx.beginPath(); ctx.roundRect(x0, y0, pw, ph, 19); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 248, 244, 0.78)'; ctx.lineWidth = 1.6; ctx.stroke();

    // 内嵌深暖香槟绒面托框
    const innerG = ctx.createLinearGradient(x0 + 8, y0 + 8, x0 + pw - 8, y0 + ph - 8);
    innerG.addColorStop(0, '#362324'); innerG.addColorStop(0.5, '#27181A'); innerG.addColorStop(1, '#1E1113');
    ctx.fillStyle = innerG;
    ctx.beginPath(); ctx.roundRect(x0 + 9, y0 + 9, pw - 18, ph - 18, 13); ctx.fill();
    ctx.strokeStyle = 'rgba(246, 212, 196, 0.35)'; ctx.lineWidth = 1; ctx.stroke();

    // 前缘按压金扣槽
    ctx.fillStyle = '#F7DFC8';
    ctx.beginPath(); ctx.roundRect(cx - 22, y0 + ph - 2, 44, 6, 3); ctx.fill();

    // 4. 6 个深嵌拉丝铝铁皮盘底 + 色号烫金小字
    for (const p of panRects) {
      // 凹槽金属盘边
      ctx.fillStyle = '#120A0C';
      ctx.beginPath(); ctx.roundRect(p.x - 2, p.y - 2, p.w + 4, p.h + 4, 11); ctx.fill();
      // 真实拉丝金属「铁皮底」（刮空粉饼后露出的细腻旋纹银盘！）
      const tg = ctx.createLinearGradient(p.x, p.y, p.x + p.w, p.y + p.h);
      tg.addColorStop(0, '#CBD5E1'); tg.addColorStop(0.35, '#F8FAFC'); tg.addColorStop(0.65, '#94A3B8'); tg.addColorStop(1, '#E2E8F0');
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 10); ctx.fill();
      // 铁皮底细密同心车削纹
      ctx.save();
      ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 10); ctx.clip();
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.16)'; ctx.lineWidth = 0.8;
      for (let r = 8; r < 56; r += 6) {
        ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + p.h / 2, r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      // 盘下烫金色号铭文
      ctx.fillStyle = 'rgba(245, 222, 206, 0.78)';
      ctx.font = '600 9.5px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.name, p.x + p.w / 2, p.y + p.h + 13);
    }

    // 5. 覆盖可实时刮除的立体压花眼影粉层
    if (scrapeCanvas) ctx.drawImage(scrapeCanvas, 0, 0);

    // 6. 刮碎散落的立体粉块与珠光闪片
    for (const b of powderBits) {
      ctx.save();
      ctx.translate(b.x, b.y); ctx.rotate(b.rot || 0);
      ctx.fillStyle = 'rgba(30, 12, 16, 0.18)';
      ctx.beginPath(); ctx.ellipse(1, 1.5, b.sz * 0.72, b.sz * 0.48, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = b.col;
      ctx.beginPath(); ctx.ellipse(0, 0, b.sz * 0.72, b.sz * 0.48, 0, 0, Math.PI * 2); ctx.fill();
      if (b.sparkle) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.beginPath(); ctx.arc(-b.sz * 0.2, -b.sz * 0.15, 0.9, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 7. 高定不锈钢玫瑰金柄美妆刮刀（带柔和投影与刀尖沾粉！）
    ctx.save();
    ctx.translate(spatula.x, spatula.y);
    ctx.rotate(-0.58);
    // 刮刀投影
    ctx.fillStyle = 'rgba(42, 24, 22, 0.18)';
    ctx.beginPath(); ctx.roundRect(-4, -92, 11, 108, 5); ctx.fill();
    // 玫瑰金拉丝金属圆柱手柄
    const hG = ctx.createLinearGradient(-6, 0, 6, 0);
    hG.addColorStop(0, '#9E6254'); hG.addColorStop(0.35, '#FDE7DF'); hG.addColorStop(0.75, '#C98A7A'); hG.addColorStop(1, '#7D483C');
    ctx.fillStyle = hG;
    ctx.beginPath(); ctx.roundRect(-5.5, -108, 11, 66, [5.5, 5.5, 2, 2]); ctx.fill();
    // 金属防滑箍环
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(-6, -44, 12, 5);
    // 不锈钢扁平抛光刮刃
    const bG = ctx.createLinearGradient(-7, 0, 7, 0);
    bG.addColorStop(0, '#94A3B8'); bG.addColorStop(0.4, '#FFFFFF'); bG.addColorStop(0.78, '#CBD5E1'); bG.addColorStop(1, '#64748B');
    ctx.fillStyle = bG;
    ctx.beginPath();
    ctx.moveTo(-4, -39); ctx.lineTo(4, -39);
    ctx.lineTo(7.5, -4); ctx.quadraticCurveTo(6.5, 10, 0, 12);
    ctx.quadraticCurveTo(-6.5, 10, -7.5, -4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(100,116,139,0.38)'; ctx.lineWidth = 0.8; ctx.stroke();
    // 刀尖沾染的闪粉彩妆余粉
    if (scrapedPx > 0) {
      ctx.fillStyle = lastScrapedCol;
      ctx.globalAlpha = 0.88;
      ctx.beginPath(); ctx.ellipse(0, 7, 5.2, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    ctx.restore();
  }

  function draw(ctx) {
    if (M().id === 'palette') {
      drawPaletteScene(ctx);
    } else {
      drawLipstickScene(ctx);
    }
  }

  function onExit() {
    press = null;
    dragSwipe = null;
  }

  return {
    id: 'makeup', name: '刮彩妆盘', MODES,
    get hint() { return M().hint; },
    init(h) { host = h; rebuildPalette(); resetLipstick(); },
    onExit,
    setMode(id) { const idx = MODES.findIndex(m => m.id === id); if (idx >= 0) { modeIdx = idx; rebuildPalette(); resetLipstick(); } },
    resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
  };
})();
