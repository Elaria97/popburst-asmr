/* 玩法 7 · 超拟真无限泡泡纸 V2（真实快递透明泡泡膜 / 粉透爱心大泡泡 / 哑光硅胶彩虹按盘）
 * - 🫧 快递透明泡泡纸：温润牛皮纸快递底垫透出清透 PE 塑料膜，真实蜂窝错排、热封压边、透光空气泡焦散高光，
 *   按爆后呈现真实不规则 Y/星形塑料褶皱暗纹与亮白折痕反光！支持双手多指狂捏 &「🌀 拧麻花连爆」！
 * - 💖 粉透爱心大泡泡：高颜值粉色透明爱心防震气泡膜，大号饱满立体心形气囊，声音更低沉响亮！
 * - 🌈 彩虹硅胶按盘：磨砂软硅胶厚边模具 + 独立凹槽底座，按下瞬间呈现强烈 3D 反转凹坑错觉！
 */
const ToyBubble = (() => {
  const MODES = [
    { id: 'wrap',  name: '🫧 透明泡泡纸', cols: 7, rows: 9, hint: '指尖划过连串啪啪按爆（支持双手），或点「拧麻花」狂爆一排！' },
    { id: 'heart', name: '💖 粉透爱心泡', cols: 5, rows: 7, hint: '大号粉色爱心防震气泡膜，每颗按爆都超厚实响亮！' },
    { id: 'popit', name: '🌈 彩虹硅胶按盘', cols: 6, rows: 6, hint: '真实哑光软硅胶按按乐！一排排按凹超解压，按满自动翻面' },
  ];
  const RAINBOW = [
    { base: '#FF5C77', hi: '#FF9EAA', dark: '#B82542' },
    { base: '#FF9447', hi: '#FFC494', dark: '#BD5713' },
    { base: '#FFD046', hi: '#FFE999', dark: '#BA8B0E' },
    { base: '#46C97B', hi: '#92E8B5', dark: '#1F8046' },
    { base: '#45A8FF', hi: '#9ED2FF', dark: '#1964B3' },
    { base: '#9B6BFF', hi: '#CBB2FF', dark: '#5A32B8' },
  ];

  let W = 390, H = 700, modeIdx = 0;
  let sheet = { x: 20, y: 92, w: 350, h: 480 };
  let bubbles = [], pointers = new Map(), wringTimer = 0, wringTwist = 0, wringDir = 1, wringClock = 0;
  let host = null;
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

  const M = () => MODES[modeIdx];

  function build() {
    clearTimers();
    const m = M();
    bubbles = [];
    wringTimer = 0; wringTwist = 0; wringClock = 0;

    const topSafe = 96, botSafe = 122;
    const availW = Math.max(120, Math.min(W - 34, 356));
    const availH = Math.max(320, Math.min(H - topSafe - botSafe, 505));
    const isHex = m.id !== 'popit';

    const colSpan = isHex ? m.cols + 0.36 : m.cols;
    const rowStepRatio = isHex ? 0.88 : 1.0;
    const cell = Math.min((availW - 22) / colSpan, (availH - 24) / ((m.rows - 1) * rowStepRatio + 1));
    const r = cell * (m.id === 'heart' ? 0.44 : m.id === 'wrap' ? 0.435 : 0.415);

    const gridW = colSpan * cell;
    const gridH = ((m.rows - 1) * rowStepRatio + 1) * cell;
    sheet = {
      x: (W - gridW) / 2 - 14,
      y: topSafe + Math.max(4, (availH - gridH) * 0.46) - 14,
      w: gridW + 28,
      h: gridH + 28,
    };

    const startX = sheet.x + 14 + cell * 0.5;
    const startY = sheet.y + 14 + cell * 0.5;

    for (let row = 0; row < m.rows; row++) {
      const hexOff = isHex && (row % 2 === 1) ? cell * 0.42 : 0;
      const colsInRow = isHex && (row % 2 === 1) ? m.cols - 1 : m.cols;
      const rowExtra = isHex && (row % 2 === 1) ? cell * 0.08 : 0;
      for (let col = 0; col < colsInRow; col++) {
        // 每颗泡泡独立的真实塑料捏瘪折痕随机种子（3~4 条自然星形/Y形折皱）
        const creaseN = 3 + (row + col) % 2;
        const creases = [];
        const baseA = Math.random() * Math.PI * 2;
        for (let k = 0; k < creaseN; k++) {
          const a = baseA + (k / creaseN) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
          creases.push({ a, len: 0.46 + Math.random() * 0.34, bend: (Math.random() - 0.5) * 0.35 });
        }
        bubbles.push({
          row, col,
          x: startX + col * cell + hexOff + rowExtra,
          y: startY + row * cell * rowStepRatio,
          r, popped: false, anim: 0,
          crinkleRot: Math.random() * Math.PI,
          creases,
          pal: RAINBOW[row % RAINBOW.length],
        });
      }
    }
  }

  // 计算拧麻花时的三维绞扭变形坐标（上下反向扭转 + 中腰收束成真实麻花辫！）
  function getTwistAmount() {
    if (wringTimer <= 0) return 0;
    const p = 1 - wringTimer; // 0 -> 1
    if (p < 0.28) {
      // 快速用力拧紧
      const t = p / 0.28;
      return 1 - Math.pow(1 - t, 3);
    }
    if (p < 0.72) {
      // 拧紧蓄力连爆阶段（带微颤张力）
      return 1 + Math.sin((p - 0.28) * Math.PI * 10) * 0.06;
    }
    // 松手后弹性回弹摊平
    const t = (p - 0.72) / 0.28;
    return Math.max(0, (1 - t) * (1 - t) * Math.cos(t * Math.PI * 0.45));
  }

  function mapTwistPoint(px, py, tw) {
    if (tw <= 0.002) return { x: px, y: py, sx: 1, rot: 0 };
    const midX = sheet.x + sheet.w * 0.5;
    const midY = sheet.y + sheet.h * 0.5;
    const u = Math.max(0, Math.min(1, (py - sheet.y) / Math.max(1, sheet.h)));
    const du = u - 0.5; // -0.5 .. +0.5
    // 中腰强收束成麻花细腰（最窄收到 30% 宽！），上下两端微展形成 S 形螺旋绞绕
    const waist = 1 - tw * 0.68 * Math.exp(-Math.pow(du * 3.1, 2));
    const shiftX = Math.sin(du * Math.PI * 2.1) * tw * 44 * wringDir;
    const relX = px - midX;
    // 顶部和底部反向错位剪切，视觉上像两只手上下反向拧成麻花！
    const shearX = du * tw * 48 * wringDir * Math.cos(du * Math.PI);
    const nx = midX + shiftX + shearX + relX * waist;
    const ny = midY + du * sheet.h * (1 - tw * 0.12) + (relX / (sheet.w * 0.5)) * tw * 16 * wringDir * Math.sin(du * Math.PI);
    const rot = (du * 0.75 + Math.cos(du * Math.PI) * 0.28) * tw * wringDir;
    return { x: nx, y: ny, sx: Math.max(0.36, waist), rot };
  }

  function popBubble(b, overridePos = null) {
    if (b.popped) return false;
    b.popped = true; b.anim = 1;
    const m = M();
    const px = overridePos ? overridePos.x : b.x;
    const py = overridePos ? overridePos.y : b.y;
    const pan = Math.max(-0.75, Math.min(0.75, (px / W) * 2 - 1));
    const pitch = m.id === 'popit'
      ? 0.84 + b.row * 0.08
      : m.id === 'heart'
        ? 0.78 + (Math.random() - 0.5) * 0.14
        : 0.96 + (Math.random() - 0.5) * 0.22;
    ASMR.bubblePop(pitch, pan);
    const fxCol = m.id === 'popit' ? b.pal.base : m.id === 'heart' ? '#FF9EBB' : '#FFFFFF';
    host.burst(px, py, fxCol, 5);
    host.addScore(3, px, py - 8, '啪!', m.id === 'popit' ? b.pal.base : m.id === 'heart' ? '#FF4D7B' : '#3B82F6');
    return true;
  }

  function popAt(x, y) {
    let hit = 0;
    for (const b of bubbles) {
      if (b.popped) continue;
      if (Math.hypot(b.x - x, b.y - y) < b.r * 1.06) {
        if (popBubble(b)) hit++;
      }
    }
    if (hit) {
      host.shake(Math.min(3.0, 1.2 + hit * 0.5));
      host.refreshUI();
      checkAllPopped();
    }
  }

  function checkAllPopped() {
    if (bubbles.length && bubbles.every(b => b.popped)) {
      ASMR.chime(0);
      host.toast(M().id === 'popit' ? '整板按凹啦！正在翻面复原 ✨' : '整张泡泡纸全按爆啦！换上全新一张 ✨');
      addTimer(() => { build(); host.refreshUI(); }, 750);
    }
  }

  // 双手拧麻花连爆：整张泡泡纸真实拧成三维螺旋麻花状，再从中腰绞紧处由内向外狂爆一连串！
  function triggerWringBurst() {
    const alive = bubbles.filter(b => !b.popped);
    if (!alive.length) { build(); host.refreshUI(); return; }
    wringDir = -wringDir;
    wringTimer = 1;
    wringTwist = 1;
    ASMR.bagCrinkle(1.22, 0);
    addTimer(() => ASMR.bagCrinkle(0.95, wringDir * 0.3), 210);
    const midX = sheet.x + sheet.w * 0.5;
    const midY = sheet.y + sheet.h * 0.5;
    // 优先挑离中腰绞紧处最近的泡泡先爆，像真拧麻花一样从中间往外爆开！
    alive.sort((a, b) => (Math.hypot(a.x - midX, (a.y - midY) * 1.4) + Math.random() * 68) - (Math.hypot(b.x - midX, (b.y - midY) * 1.4) + Math.random() * 68));
    const batch = Math.min(alive.length, 13 + Math.floor(Math.random() * 5));
    const picked = alive.slice(0, batch);
    picked.forEach((b, i) => {
      addTimer(() => {
        const tw = getTwistAmount();
        const pos = mapTwistPoint(b.x, b.y, tw);
        if (popBubble(b, pos)) {
          host.shake(1.8);
          if (i === picked.length - 1) { host.refreshUI(); checkAllPopped(); }
        }
      }, 150 + i * 38);
    });
  }

  function renderUI() {
    const left = bubbles.filter(b => !b.popped).length;
    const isPopit = M().id === 'popit';
    return `
      <div class="sub-pills">
        ${MODES.map((m, i) => `<button class="pill ${i === modeIdx ? 'on' : ''}" data-act="mode" data-v="${i}">${m.name}</button>`).join('')}
      </div>
      <div class="sub-stat-bar">
        <span class="mini-stat">剩余 <b>${left}/${bubbles.length}</b> 颗</span>
        <span class="stat-hint">${isPopit ? '按满整板自动翻面' : '支持多指狂按 · 点拧麻花绞爆'}</span>
      </div>
      <div class="sub-actions ${isPopit ? '' : 'wide-grid cols-2'}">
        ${isPopit
          ? '<button class="act-btn primary-press" data-act="reset">🔄 翻面复原</button>'
          : '<button class="act-btn" data-act="reset">✨ 换新一张</button><button class="act-btn primary-press" data-act="wring">🌀 拧麻花爆</button>'}
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'mode') {
      modeIdx = +val; build(); ASMR.ratchetTick(modeIdx, 0);
      host.setHint && host.setHint(M().hint); host.refreshUI();
    } else if (act === 'wring') {
      triggerWringBurst();
    } else if (act === 'reset') {
      build(); ASMR.bagCrinkle(0.9, 0); host.refreshUI();
    }
  }

  function resize(w, h) { W = w; H = h; build(); }
  function onMultiDown(id, x, y) { pointers.set(id, { x, y }); popAt(x, y); }
  function onMultiMove(id, x, y) { if (!pointers.has(id)) return; pointers.set(id, { x, y }); popAt(x, y); }
  function onMultiUp(id) { pointers.delete(id); }
  function onDown(x, y) { onMultiDown(0, x, y); }
  function onMove(x, y) { onMultiMove(0, x, y); }
  function onUp() { onMultiUp(0); }

  function update(dt) {
    wringClock += dt;
    for (const b of bubbles) if (b.anim > 0) b.anim = Math.max(0, b.anim - dt * 5.2);
    if (wringTimer > 0) {
      wringTimer = Math.max(0, wringTimer - dt * 0.88); // ~1.14 秒完整拧紧->绞爆->弹平过程
      wringTwist = getTwistAmount();
    } else {
      wringTwist = 0;
    }
  }

  function traceHeart(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.88);
    ctx.bezierCurveTo(x - r * 1.18, y + r * 0.25, x - r * 1.05, y - r * 0.88, x, y - r * 0.28);
    ctx.bezierCurveTo(x + r * 1.05, y - r * 0.88, x + r * 1.18, y + r * 0.25, x, y + r * 0.88);
    ctx.closePath();
  }

  function traceTwistedFilmPath(ctx, tw, pad = 4, offX = 0, offY = 0) {
    const { x: sx, y: sy, w: sw, h: sh } = sheet;
    const steps = 22;
    const leftPts = [], rightPts = [];
    for (let i = 0; i <= steps; i++) {
      const py = sy - pad + ((sh + pad * 2) * i) / steps;
      const lp = mapTwistPoint(sx - pad, py, tw);
      const rp = mapTwistPoint(sx + sw + pad, py, tw);
      leftPts.push([lp.x + offX, lp.y + offY]);
      rightPts.push([rp.x + offX, rp.y + offY]);
    }
    ctx.beginPath();
    ctx.moveTo(leftPts[0][0], leftPts[0][1]);
    for (let i = 1; i <= steps; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
    for (let i = steps; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
    ctx.closePath();
  }

  function draw(ctx) {
    const m = M();
    const { x: sx, y: sy, w: sw, h: sh } = sheet;
    const tw = m.id === 'popit' ? 0 : wringTwist;

    ctx.save();

    if (m.id === 'wrap' || m.id === 'heart') {
      const isPink = m.id === 'heart';
      // 1. 底部温润牛皮纸快递盒衬底（稳住不动，衬托上方透明气泡膜被真实提起来拧成麻花！）
      ctx.save();
      ctx.fillStyle = 'rgba(85, 62, 42, 0.14)';
      ctx.beginPath(); ctx.roundRect(sx + 5, sy + 11, sw, sh, 16); ctx.fill();
      const boxG = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
      if (isPink) {
        boxG.addColorStop(0, '#FDE8EE'); boxG.addColorStop(0.5, '#F9D6E0'); boxG.addColorStop(1, '#F2C0CF');
      } else {
        boxG.addColorStop(0, '#E7D1B7'); boxG.addColorStop(0.55, '#DAC0A2'); boxG.addColorStop(1, '#CBAE8E');
      }
      ctx.fillStyle = boxG;
      ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 14); ctx.fill();
      // 细微牛皮纸纤维暗纹
      ctx.strokeStyle = isPink ? 'rgba(205, 110, 140, 0.08)' : 'rgba(110, 74, 42, 0.09)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 18; i++) {
        const py = sy + 16 + i * ((sh - 32) / 18);
        ctx.beginPath(); ctx.moveTo(sx + 6, py); ctx.lineTo(sx + sw - 6, py + (i % 2 ? 2 : -2)); ctx.stroke();
      }
      ctx.restore();

      // 2. 铺在快递盒上的高透明 LDPE 塑料薄膜底层（拧麻花时离盒扭成三维沙漏螺旋状！）
      ctx.save();
      if (tw > 0.01) {
        // 拧起离面后的立体悬浮投影
        ctx.fillStyle = `rgba(74, 52, 34, ${0.22 * tw})`;
        traceTwistedFilmPath(ctx, tw, 4, 8 * tw, 18 * tw);
        ctx.fill();
      }
      const filmG = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
      if (isPink) {
        filmG.addColorStop(0, 'rgba(255, 224, 236, 0.62)');
        filmG.addColorStop(0.45, 'rgba(255, 184, 208, 0.38)');
        filmG.addColorStop(1, 'rgba(255, 232, 240, 0.60)');
      } else {
        filmG.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
        filmG.addColorStop(0.48, 'rgba(232, 244, 252, 0.32)');
        filmG.addColorStop(1, 'rgba(255, 255, 255, 0.54)');
      }
      ctx.fillStyle = filmG;
      if (tw > 0.01) {
        traceTwistedFilmPath(ctx, tw, 4, 0, 0);
      } else {
        ctx.beginPath(); ctx.roundRect(sx - 4, sy - 4, sw + 8, sh + 8, 12);
      }
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();

      // 3. 逐颗渲染超拟真鼓胀透明气囊 / 真实星形褶皱捏瘪膜（随拧麻花实时跟随绞扭挤压变形！）
      for (const b of bubbles) {
        const r = b.r;
        const tp = tw > 0.01 ? mapTwistPoint(b.x, b.y, tw) : { x: b.x, y: b.y, sx: 1, rot: 0 };
        ctx.save();
        ctx.translate(tp.x, tp.y);
        if (tw > 0.01) {
          ctx.rotate(tp.rot);
          ctx.scale(tp.sx, 1);
        }
        ctx.translate(-b.x, -b.y);
        if (b.popped) {
          // 捏爆后的真实扁塌塑料皮：微皱外圈 + 多向不规则 Y/星形折痕暗线与亮白反光脊！
          if (b.anim > 0) {
            ctx.strokeStyle = isPink ? `rgba(255, 118, 158, ${b.anim * 0.75})` : `rgba(255, 255, 255, ${b.anim * 0.9})`;
            ctx.lineWidth = 2.2 * b.anim;
            ctx.beginPath(); ctx.arc(b.x, b.y, r * (1.0 + (1 - b.anim) * 0.55), 0, Math.PI * 2); ctx.stroke();
          }
          // 轻微发白扁平塑料压痕底
          ctx.fillStyle = isPink ? 'rgba(255, 210, 226, 0.26)' : 'rgba(255, 255, 255, 0.20)';
          if (isPink) { traceHeart(ctx, b.x, b.y, r * 0.92); ctx.fill(); }
          else { ctx.beginPath(); ctx.ellipse(b.x, b.y, r * 0.94, r * 0.86, b.crinkleRot, 0, Math.PI * 2); ctx.fill(); }
          // 微皱热封压边
          ctx.strokeStyle = isPink ? 'rgba(218, 130, 160, 0.34)' : 'rgba(130, 125, 118, 0.28)';
          ctx.lineWidth = 1.0;
          ctx.stroke();

          // 多条真实塑料捏皱折痕（每条由细暗折沟 + 紧挨着的亮白塑料反光脊组成！）
          ctx.lineCap = 'round';
          for (const cr of b.creases) {
            const len = r * cr.len;
            const mx = b.x + Math.cos(cr.a + cr.bend) * len * 0.55;
            const my = b.y + Math.sin(cr.a + cr.bend) * len * 0.55;
            const ex = b.x + Math.cos(cr.a) * len;
            const ey = b.y + Math.sin(cr.a) * len;
            ctx.strokeStyle = isPink ? 'rgba(170, 92, 118, 0.36)' : 'rgba(95, 92, 88, 0.34)';
            ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
            ctx.lineWidth = 0.95;
            ctx.beginPath(); ctx.moveTo(b.x - 1, b.y - 1); ctx.quadraticCurveTo(mx - 1, my - 1, ex - 1, ey - 1); ctx.stroke();
          }
          // 皱褶中心极细白亮折点
          ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.beginPath(); ctx.arc(b.x - 1, b.y - 1, 1.8, 0, Math.PI * 2); ctx.fill();
        } else {
          // 鼓胀空气泡：热封外法兰 + 柔和立体投影 + 中央清透折射 + 菲涅耳亮边 + 双镜面反光！
          // a. 投射在牛皮纸上的柔和鼓包阴影
          ctx.fillStyle = isPink ? 'rgba(170, 68, 102, 0.18)' : 'rgba(84, 62, 42, 0.20)';
          if (isPink) { traceHeart(ctx, b.x + 2, b.y + 3.5, r * 0.98); ctx.fill(); }
          else { ctx.beginPath(); ctx.arc(b.x + 2.2, b.y + 3.6, r * 0.98, 0, Math.PI * 2); ctx.fill(); }

          // b. 透明充气薄膜球体（中心极透，边缘因塑料双层折射发白发亮！）
          const bg = ctx.createRadialGradient(b.x - r * 0.22, b.y - r * 0.24, r * 0.08, b.x, b.y, r * 1.02);
          if (isPink) {
            bg.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
            bg.addColorStop(0.42, 'rgba(255, 168, 200, 0.26)');
            bg.addColorStop(0.80, 'rgba(255, 132, 174, 0.50)');
            bg.addColorStop(1, 'rgba(255, 245, 250, 0.92)');
          } else {
            bg.addColorStop(0, 'rgba(255, 255, 255, 0.62)');
            bg.addColorStop(0.46, 'rgba(255, 255, 255, 0.14)');
            bg.addColorStop(0.80, 'rgba(220, 234, 246, 0.42)');
            bg.addColorStop(1, 'rgba(255, 255, 255, 0.92)');
          }
          ctx.fillStyle = bg;
          if (isPink) { traceHeart(ctx, b.x, b.y, r); ctx.fill(); }
          else { ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.fill(); }

          // c. 底部透光折射微亮弧（空气泡把光线折射到底部内壁！）
          ctx.strokeStyle = isPink ? 'rgba(255, 232, 242, 0.75)' : 'rgba(255, 255, 255, 0.78)';
          ctx.lineWidth = 1.6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.78, 0.28, 1.32); ctx.stroke();

          // d. 热封边缘微细双圈
          ctx.strokeStyle = isPink ? 'rgba(255, 170, 200, 0.75)' : 'rgba(255, 255, 255, 0.85)';
          ctx.lineWidth = 1.25;
          if (isPink) { traceHeart(ctx, b.x, b.y, r); ctx.stroke(); }
          else { ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.stroke(); }

          // e. 锐利左上影棚弧形主高光 + 极细星点反光
          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.beginPath(); ctx.ellipse(b.x - r * 0.34, b.y - r * 0.34, r * 0.30, r * 0.15, -0.62, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
          ctx.beginPath(); ctx.arc(b.x - r * 0.10, b.y - r * 0.56, r * 0.08, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // 4. 贯通整张塑料膜的斜向柔和反光光泽带 + 拧麻花时的三维螺旋张力皱褶！
      ctx.save();
      if (tw > 0.01) {
        traceTwistedFilmPath(ctx, tw, 4, 0, 0);
      } else {
        ctx.beginPath(); ctx.roundRect(sx - 4, sy - 4, sw + 8, sh + 8, 12);
      }
      ctx.clip();
      const sheen = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
      sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
      sheen.addColorStop(0.28, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.46, 'rgba(255,255,255,0.16)');
      sheen.addColorStop(0.56, 'rgba(255,255,255,0)');
      sheen.addColorStop(1, 'rgba(255,255,255,0.18)');
      ctx.fillStyle = sheen; ctx.fillRect(sx - 60, sy - 20, sw + 120, sh + 40);

      if (tw > 0.03) {
        const midX = sx + sw * 0.5, midY = sy + sh * 0.5;
        // 中腰绞紧处立体塑料暗谷 + 十字交错多股麻花螺旋皱折高光！
        const neckG = ctx.createRadialGradient(midX, midY, 8, midX, midY, sw * 0.42);
        neckG.addColorStop(0, `rgba(255, 255, 255, ${0.42 * tw})`);
        neckG.addColorStop(0.45, isPink ? `rgba(210, 96, 138, ${0.22 * tw})` : `rgba(116, 98, 82, ${0.22 * tw})`);
        neckG.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = neckG;
        ctx.fillRect(sx - 40, sy - 10, sw + 80, sh + 20);

        ctx.lineCap = 'round';
        for (let k = -3; k <= 3; k++) {
          const pTop = mapTwistPoint(sx + sw * (0.5 + k * 0.14), sy + 8, tw);
          const pMid = mapTwistPoint(sx + sw * (0.5 - k * 0.09), midY + k * 9, tw);
          const pBot = mapTwistPoint(sx + sw * (0.5 - k * 0.14), sy + sh - 8, tw);
          // 暗色拧皱折沟
          ctx.strokeStyle = isPink ? `rgba(176, 82, 118, ${0.34 * tw})` : `rgba(88, 74, 62, ${0.32 * tw})`;
          ctx.lineWidth = (3.4 - Math.abs(k) * 0.35) * tw;
          ctx.beginPath();
          ctx.moveTo(pTop.x, pTop.y);
          ctx.quadraticCurveTo(pMid.x + wringDir * 14 * tw, pMid.y, pBot.x, pBot.y);
          ctx.stroke();
          // 紧邻的亮白塑料绷紧高光脊（真塑料袋拧麻花最明显的视觉特征！）
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.86 * tw})`;
          ctx.lineWidth = (1.9 - Math.abs(k) * 0.18) * tw;
          ctx.beginPath();
          ctx.moveTo(pTop.x - 2, pTop.y);
          ctx.quadraticCurveTo(pMid.x + wringDir * 14 * tw - 2.5, pMid.y - 1.5, pBot.x - 2, pBot.y);
          ctx.stroke();
        }
      }
      ctx.restore();

      // 5. 拧麻花时上下两端的柔和双旋回转张力弧线（一眼看懂「正在上下反向拧成麻花」！）
      if (tw > 0.08) {
        const midX = sx + sw * 0.5;
        ctx.save();
        ctx.globalAlpha = Math.min(0.85, tw * 0.9);
        ctx.strokeStyle = isPink ? '#F43F5E' : '#FFFFFF';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        // 上端顺/逆时针旋弧
        const topY = sy + 24 + tw * 16;
        ctx.beginPath();
        ctx.arc(midX + wringDir * 18 * tw, topY, 34, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        // 下端反向旋弧
        const botY = sy + sh - 24 - tw * 16;
        ctx.beginPath();
        ctx.arc(midX - wringDir * 18 * tw, botY, 34, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // 3. 真实哑光厚硅胶彩虹按盘
      ctx.save();
      ctx.fillStyle = 'rgba(72, 54, 88, 0.18)';
      ctx.beginPath(); ctx.roundRect(sx + 4, sy + 12, sw, sh, 28); ctx.fill();
      ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 28); ctx.clip();
      const rowH = sh / m.rows;
      for (let i = 0; i < m.rows; i++) {
        const pal = RAINBOW[i % RAINBOW.length];
        const rg = ctx.createLinearGradient(sx, sy + i * rowH, sx, sy + (i + 1) * rowH);
        rg.addColorStop(0, pal.hi); rg.addColorStop(0.22, pal.base); rg.addColorStop(1, pal.base);
        ctx.fillStyle = rg;
        ctx.fillRect(sx, sy + i * rowH, sw, rowH + 1);
      }
      ctx.restore();
      // 模压加厚圆润硅胶外框边（内发光 + 立体倒角）
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.roundRect(sx + 1, sy + 1, sw - 2, sh - 2, 28); ctx.stroke();
      ctx.strokeStyle = 'rgba(40, 20, 50, 0.16)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 28); ctx.stroke();

      for (const b of bubbles) {
        const r = b.r, pal = b.pal;
        ctx.save();
        // 每个硅胶泡外圈的模压底座凹槽环
        ctx.fillStyle = 'rgba(28, 14, 40, 0.18)';
        ctx.beginPath(); ctx.arc(b.x, b.y, r * 1.04, 0, Math.PI * 2); ctx.fill();

        if (b.popped) {
          // 强烈 3D 反转凹坑（左上深暗投影 + 右下内壁受光，一眼看成真实按凹下去！）
          const ig = ctx.createRadialGradient(b.x + r * 0.34, b.y + r * 0.36, r * 0.1, b.x, b.y, r * 0.96);
          ig.addColorStop(0, pal.hi);
          ig.addColorStop(0.45, pal.base);
          ig.addColorStop(1, pal.dark);
          ctx.fillStyle = ig;
          ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.94, 0, Math.PI * 2); ctx.fill();
          // 左上内檐深弯月暗影
          ctx.strokeStyle = 'rgba(20, 10, 32, 0.42)'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.86, Math.PI * 0.85, Math.PI * 1.85); ctx.stroke();
          // 右下内檐微亮受光边
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.46)'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.88, -0.05, Math.PI * 0.65); ctx.stroke();
        } else {
          // 饱满鼓起哑光软硅胶半球
          ctx.fillStyle = 'rgba(28, 14, 40, 0.24)';
          ctx.beginPath(); ctx.arc(b.x + 2, b.y + 3.5, r * 0.95, 0, Math.PI * 2); ctx.fill();
          const og = ctx.createRadialGradient(b.x - r * 0.32, b.y - r * 0.34, r * 0.08, b.x, b.y, r * 0.98);
          og.addColorStop(0, '#FFFFFF');
          og.addColorStop(0.24, pal.hi);
          og.addColorStop(0.68, pal.base);
          og.addColorStop(1, pal.dark);
          ctx.fillStyle = og;
          ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.94, 0, Math.PI * 2); ctx.fill();
          // 柔和哑光硅胶柔光高光
          ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
          ctx.beginPath(); ctx.ellipse(b.x - r * 0.30, b.y - r * 0.32, r * 0.28, r * 0.16, -0.58, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function onExit() {
    clearTimers();
    pointers.clear();
  }

  return {
    id: 'bubble', name: '无限泡泡纸',
    get hint() { return M().hint; },
    init(h) { host = h; build(); },
    onExit,
    resize, onDown, onMove, onUp, onMultiDown, onMultiMove, onMultiUp, update, draw, renderUI, onAction,
  };
})();
