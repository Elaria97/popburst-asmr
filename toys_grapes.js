/* 玩法 2 · 翡翠海葡萄 ASMR V2（精准居盘 + 逼真翡翠海水折射穗状海葡萄 + 冰晶瓷碟 + 透明亚克力压板一压一放 + 双手齐爆！） */
const ToyGrapes = (() => {
  const _hsl = (h, s, l, a) => (typeof GameGlobal !== 'undefined' && GameGlobal.__hslToRgba) ? GameGlobal.__hslToRgba(h, s, l, a) : (a === undefined ? `hsl(${Math.round(h)},${Math.round(s)}%,${Math.round(l)}%)` : `hsla(${Math.round(h)},${Math.round(s)}%,${Math.round(l)}%,${a})`);
  let W = 390, H = 700, cx = 195, cy = 340, dishR = 156;
  // 所有坐标均以盘心 (cx, cy) 为相对坐标 (ox, oy) 存储，无论首次打开或任意缩放都 100% 稳居瓷盘正中！
  let stems = [], pearls = [], puddles = [], iceChips = [], splashes = [];
  let plateDown = false, plateY = 0, platePress = 0;
  let pointers = new Map();
  let host = null;
  let dishCache = null, dishCacheKey = '', dishCacheBox = 0;

  function calcMetrics(w, h) {
    W = w; H = h;
    cx = w * 0.5;
    // 顶部 HUD + hint 占 ~94px，底部操作条占 ~74px，瓷盘视觉正中偏微上
    cy = Math.max(210, Math.min(h * 0.47, (94 + (h - 74)) * 0.5));
    dishR = Math.max(40, Math.min(w * 0.43, (h - 190) * 0.44, 166));
  }

  function ensureDishCache() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const box = Math.ceil(dishR * 2.45 + 48);
    const key = `${dishR.toFixed(1)}:${dpr}:${iceChips.length}`;
    if (dishCache && dishCacheKey === key) return;
    if (!dishCache) dishCache = document.createElement('canvas');
    const pxW = Math.round(box * dpr);
    if (dishCache.width !== pxW || dishCache.height !== pxW) {
      dishCache.width = pxW;
      dishCache.height = pxW;
    }
    const g = dishCache.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, box, box);
    const m = box * 0.5;
    // 1. 日式手作青白瓷浅碟（柔和立体阴影 + 釉面微光 + 内圈弧影）
    g.save();
    g.fillStyle = 'rgba(56, 72, 62, 0.14)';
    g.beginPath(); g.ellipse(m + 3, m + dishR * 0.14 + 12, dishR * 1.01, dishR * 0.98, 0, 0, Math.PI * 2); g.fill();
    const rimG = g.createRadialGradient(m - dishR * 0.35, m - dishR * 0.35, dishR * 0.1, m, m, dishR);
    rimG.addColorStop(0, '#FFFFFF');
    rimG.addColorStop(0.76, '#F4F7F3');
    rimG.addColorStop(0.92, '#E2EAE3');
    rimG.addColorStop(1, '#CED9CF');
    g.fillStyle = rimG;
    g.beginPath(); g.arc(m, m, dishR, 0, Math.PI * 2); g.fill();
    const wellG = g.createRadialGradient(m + dishR * 0.18, m + dishR * 0.18, dishR * 0.08, m, m, dishR * 0.85);
    wellG.addColorStop(0, '#FFFFFF');
    wellG.addColorStop(0.78, '#F6F9F5');
    wellG.addColorStop(1, '#DFE8E0');
    g.fillStyle = wellG;
    g.beginPath(); g.arc(m, m, dishR * 0.84, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255, 255, 255, 0.92)'; g.lineWidth = 2.2;
    g.beginPath(); g.arc(m, m, dishR * 0.84, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(130, 158, 138, 0.25)'; g.lineWidth = 1.4;
    g.beginPath(); g.arc(m, m, dishR - 1.5, 0, Math.PI * 2); g.stroke();
    g.restore();
    // 2. 盘底晶莹碎冰块
    g.save();
    for (const ic of iceChips) {
      g.save();
      g.translate(m + ic.ox, m + ic.oy);
      g.rotate(ic.rot);
      g.fillStyle = 'rgba(218, 244, 252, 0.42)';
      g.beginPath(); g.roundRect(-ic.w / 2, -ic.h / 2, ic.w, ic.h, 4); g.fill();
      g.strokeStyle = 'rgba(255, 255, 255, 0.72)'; g.lineWidth = 1.1; g.stroke();
      g.restore();
    }
    g.restore();
    dishCacheKey = key;
    dishCacheBox = box;
  }

  function spawnBunch() {
    stems = []; pearls = []; puddles = []; splashes = [];
    const R = dishR * 0.74;

    // 底部几枚晶莹碎冰衬垫（冰镇鲜脆海葡萄质感！）
    iceChips = Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * Math.PI * 2 + (i % 2) * 0.25;
      const d = R * (0.28 + (i % 3) * 0.28);
      return {
        ox: Math.cos(a) * d,
        oy: Math.sin(a) * d,
        w: 16 + (i % 4) * 6,
        h: 13 + ((i + 1) % 3) * 6,
        rot: (i * 0.7) % Math.PI,
      };
    });

    // 6 串饱满弯曲的放射穗状海葡萄枝条（自然重叠形成立体鲜嫩翠玉山丘，完全落在盘内！）
    const configs = [
      { ax: -0.78, ay: -0.34, qx: -0.18, qy: -0.44, bx: 0.46,  by: -0.10, n: 32, layer: 0 },
      { ax: -0.58, ay:  0.50, qx: -0.10, qy:  0.14, bx: 0.56,  by:  0.34, n: 30, layer: 0 },
      { ax:  0.66, ay: -0.46, qx:  0.16, qy: -0.14, bx: -0.36, by:  0.46, n: 30, layer: 1 },
      { ax: -0.16, ay: -0.76, qx:  0.04, qy: -0.16, bx: 0.14,  by:  0.66, n: 32, layer: 1 },
      { ax: -0.66, ay:  0.08, qx: -0.08, qy: -0.12, bx: 0.62,  by: -0.18, n: 28, layer: 2 },
      { ax:  0.22, ay: -0.56, qx:  0.26, qy:  0.04, bx: -0.14, by:  0.54, n: 24, layer: 2 },
    ];

    configs.forEach(cfg => {
      const st = {
        x0: cfg.ax * R, y0: cfg.ay * R,
        cx: cfg.qx * R, cy: cfg.qy * R,
        x1: cfg.bx * R, y1: cfg.by * R,
        layer: cfg.layer,
      };
      stems.push(st);

      // 沿二次贝塞尔曲线两侧紧密簇生晶莹「绿鱼子酱」海葡萄穗珠！
      for (let i = 0; i < cfg.n; i++) {
        const t = 0.06 + (i / (cfg.n - 1)) * 0.88;
        const mt = 1 - t;
        const bx = mt * mt * st.x0 + 2 * mt * t * st.cx + t * t * st.x1;
        const by = mt * mt * st.y0 + 2 * mt * t * st.cy + t * t * st.y1;
        // 切线与法线方向，使葡萄粒紧密簇拥在茎条两侧形成真实「海葡萄穗」
        const tx = 2 * mt * (st.cx - st.x0) + 2 * t * (st.x1 - st.cx);
        const ty = 2 * mt * (st.cy - st.y0) + 2 * t * (st.y1 - st.cy);
        const tl = Math.hypot(tx, ty) || 1;
        const nx = -ty / tl, ny = tx / tl;

        const side = i % 2 === 0 ? 1 : -1;
        const taper = 0.45 + Math.sin(t * Math.PI) * 0.65;
        const offN = side * (3.5 + Math.random() * 14.5 * taper);
        const offT = (Math.random() - 0.5) * 8;
        let ox = bx + nx * offN + (tx / tl) * offT;
        let oy = by + ny * offN + (ty / tl) * offT;

        // 严格约束在瓷盘内圈里，绝对不越界
        const maxD = dishR * 0.77;
        const d = Math.hypot(ox, oy);
        if (d > maxD) { ox = (ox / d) * maxD; oy = (oy / d) * maxD; }

        const r = (4.8 + Math.random() * 2.8) * (0.88 + taper * 0.22);
        // 真实海葡萄色域：温润橄榄翡翠绿 ~ 透亮海水青绿（hue 88..116，告别假荧光绿！）
        const hue = 90 + Math.random() * 26;
        const depth = cfg.layer * 0.34 + Math.random() * 0.32;
        pearls.push({
          ox, oy,
          sx: bx, sy: by, // 微小果柄连接点
          r, hue,
          sat: 54 + Math.random() * 20,
          lit: 30 + depth * 18 + Math.random() * 6,
          depth,
          popped: false,
          squish: 0,
          popAnim: 0,
          seed: Math.random() * 6.28,
        });
      }
    });
    // 按层深由底到顶排序，呈现饱满的 3D 堆叠簇拥质感！
    pearls.sort((a, b) => a.depth - b.depth);
    dishCacheKey = '';
  }

  function popPearl(p) {
    if (p.popped) return false;
    p.popped = true;
    p.popAnim = 1;
    const px = cx + p.ox, py = cy + p.oy;
    const pan = Math.max(-0.75, Math.min(0.75, (px / W) * 2 - 1));
    ASMR.pop(0.85 + (p.r / 10), pan, true);
    host.burst(px, py, _hsl(p.hue, 66, 56), 5, { wet: true });

    // 清爽海水微珠飞溅 + 盘面湿润海汁薄晕
    for (let k = 0; k < 3; k++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 3.4;
      splashes.push({
        ox: p.ox, oy: p.oy,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 0.8,
        r: 1.5 + Math.random() * 1.8, life: 1,
      });
    }
    if (splashes.length > 90) splashes.splice(0, splashes.length - 90);

    puddles.push({ ox: p.ox, oy: p.oy, r: p.r * 1.5, a: 0.24, seed: p.seed });
    if (puddles.length > 75) puddles.shift();
    host.addScore(2, px, py - 6, 'bibo', '#2F9E5B');
    return true;
  }

  function popNear(x, y, rad = 22) {
    const rx = x - cx, ry = y - cy;
    let count = 0;
    for (let i = pearls.length - 1; i >= 0; i--) {
      const p = pearls[i];
      if (p.popped) continue;
      if (Math.hypot(p.ox - rx, p.oy - ry) < p.r + rad) {
        if (popPearl(p)) count++;
        if (count >= 4) break;
      }
    }
    if (count) {
      host.shake(Math.min(3.5, 0.8 + count * 0.65));
      host.refreshUI();
    }
  }

  // 亚克力压板：按下时分波次连续按爆成片海葡萄（超爽 bibobibo 连锁脆响！）
  let pressCooldown = 0;
  function pressWave(dt) {
    if (!plateDown) return;
    pressCooldown -= dt;
    if (pressCooldown > 0) return;
    pressCooldown = 0.036;
    const alive = pearls.filter(p => !p.popped);
    if (!alive.length) return;
    const batch = Math.min(alive.length, 4 + Math.floor(Math.random() * 5));
    for (let i = 0; i < batch; i++) {
      const idx = Math.floor(Math.random() * alive.length);
      const p = alive.splice(idx, 1)[0];
      if (p) popPearl(p);
    }
    host.shake(2.4);
    host.refreshUI();
  }

  function renderUI() {
    const left = pearls.filter(p => !p.popped).length;
    return `
      <div class="sub-stat-bar">
        <span class="mini-stat">海葡萄 <b>${left}/${pearls.length}</b> 颗</span>
        <span class="stat-hint">按住玻璃压板一压一放连爆</span>
      </div>
      <div class="sub-actions wide-grid cols-2">
        <button class="act-btn" data-act="fresh">🌿 再来一盘</button>
        <button class="act-btn primary-press ${plateDown ? 'on' : ''}" data-hold="plate">👇 按住压板</button>
      </div>`;
  }

  function onAction(act) {
    if (act === 'fresh') {
      spawnBunch();
      ASMR.glazePour(0);
      host.toast('新鲜冰镇翡翠海葡萄上盘啦 🌿');
      host.refreshUI();
    }
  }
  function onHold(name, down) {
    if (name === 'plate') {
      plateDown = down;
      if (down) ASMR.squish(0.55, 0);
      host.refreshUI();
    }
  }

  function resize(w, h) {
    const prevR = dishR;
    calcMetrics(w, h);
    if (!pearls.length || Math.abs(dishR - prevR) > 10) {
      spawnBunch();
      if (host && host.refreshUI) host.refreshUI();
    }
  }

  function onMultiDown(id, x, y) { pointers.set(id, { x, y }); popNear(x, y, 22); }
  function onMultiMove(id, x, y) { if (!pointers.has(id)) return; pointers.set(id, { x, y }); popNear(x, y, 20); }
  function onMultiUp(id) { pointers.delete(id); }
  function onDown(x, y) { onMultiDown(0, x, y); }
  function onMove(x, y) { onMultiMove(0, x, y); }
  function onUp() { onMultiUp(0); }

  function update(dt) {
    const target = plateDown ? 1 : 0;
    platePress += (target - platePress) * Math.min(1, dt * 14);
    plateY = platePress;
    if (platePress > 0.52) pressWave(dt);
    for (const p of pearls) {
      if (p.popAnim > 0) p.popAnim = Math.max(0, p.popAnim - dt * 4.2);
      p.squish = platePress * 0.38;
    }
    for (const pd of puddles) pd.a = Math.max(0.10, pd.a - dt * 0.03);
    for (let i = splashes.length - 1; i >= 0; i--) {
      const sp = splashes[i];
      sp.ox += sp.vx; sp.oy += sp.vy; sp.vy += 0.14; sp.vx *= 0.94; sp.life -= dt * 2.2;
      if (sp.life <= 0) splashes.splice(i, 1);
    }
  }

  function draw(ctx) {
    // 1-2. 缓存的日式手作青白瓷浅碟 + 盘底晶莹碎冰块
    ensureDishCache();
    ctx.drawImage(dishCache, cx - dishCacheBox * 0.5, cy - dishCacheBox * 0.5, dishCacheBox, dishCacheBox);

    // 3. 爆出的清透海水汁痕（柔和有机水晕）
    for (const pd of puddles) {
      const px = cx + pd.ox, py = cy + pd.oy;
      const pg = ctx.createRadialGradient(px, py, 1, px, py, pd.r);
      pg.addColorStop(0, `rgba(116, 198, 118, ${pd.a})`);
      pg.addColorStop(0.68, `rgba(156, 224, 152, ${pd.a * 0.55})`);
      pg.addColorStop(1, 'rgba(156, 224, 152, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(px, py, pd.r, 0, Math.PI * 2); ctx.fill();
    }

    // 4. 整串海葡萄落在瓷盘上的柔和群聚投影
    ctx.save();
    ctx.fillStyle = 'rgba(24, 68, 34, 0.12)';
    ctx.beginPath(); ctx.ellipse(cx + 5, cy + 9, dishR * 0.68, dishR * 0.64, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 5. 半透明嫩翠弯曲主茎（自然曲线 + 细微茎光）
    ctx.save();
    ctx.lineCap = 'round';
    for (const s of stems) {
      ctx.strokeStyle = 'rgba(42, 92, 38, 0.48)';
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(cx + s.x0, cy + s.y0); ctx.quadraticCurveTo(cx + s.cx, cy + s.cy, cx + s.x1, cy + s.y1); ctx.stroke();
      ctx.strokeStyle = 'rgba(176, 226, 134, 0.52)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cx + s.x0 - 0.8, cy + s.y0 - 0.8); ctx.quadraticCurveTo(cx + s.cx - 0.8, cy + s.cy - 0.8, cx + s.x1 - 0.8, cy + s.y1 - 0.8); ctx.stroke();
    }
    ctx.restore();

    // 6. 176 颗超逼真翡翠透光海葡萄珠（细果柄 + 深绿暗影 + 橄榄翡翠球体 + 底部透射焦散光 + 湿润水珠高光！）
    for (const p of pearls) {
      const px = cx + p.ox, py = cy + p.oy;
      if (p.popped) {
        // 爆裂后留下极细微的扁塌翠绿外皮残痕 + 扩散水环
        ctx.save();
        ctx.fillStyle = _hsl(p.hue, 42, 34, 0.28);
        ctx.beginPath(); ctx.ellipse(px, py, p.r * 0.72, p.r * 0.42, p.seed, 0, Math.PI * 2); ctx.fill();
        if (p.popAnim > 0) {
          ctx.strokeStyle = _hsl(p.hue, 72, 52, p.popAnim * 0.85);
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(px, py, p.r * (1 + (1 - p.popAnim) * 1.6), 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
        continue;
      }

      const rx = p.r * (1 + p.squish * 0.55);
      const ry = p.r * (1 - p.squish * 0.34);

      // 细微连接果柄（让海葡萄真正「长」在茎上，而不是浮空圆点！）
      ctx.strokeStyle = 'rgba(56, 110, 44, 0.42)';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(cx + p.sx, cy + p.sy); ctx.lineTo(px, py); ctx.stroke();

      // 柔和接触暗影
      ctx.fillStyle = 'rgba(16, 48, 22, 0.26)';
      ctx.beginPath(); ctx.ellipse(px + 1.4, py + 2.2, rx * 0.96, ry * 0.92, 0, 0, Math.PI * 2); ctx.fill();

      // 透亮橄榄翡翠海葡萄主体（温润拟真绿色，带清透感）
      const g = ctx.createRadialGradient(px - rx * 0.30, py - ry * 0.32, rx * 0.08, px, py, rx * 1.02);
      g.addColorStop(0, _hsl(p.hue - 4, p.sat + 16, Math.min(82, p.lit + 34)));
      g.addColorStop(0.45, _hsl(p.hue, p.sat + 8, p.lit + 8));
      g.addColorStop(0.86, _hsl(p.hue + 4, p.sat + 4, Math.max(16, p.lit - 14)));
      g.addColorStop(1, _hsl(p.hue - 2, p.sat + 10, p.lit + 2));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.fill();

      // 真实海葡萄「海水透射底光」（光线穿过透明藻球在右下方透出晶莹嫩黄绿焦散光！）
      const inner = ctx.createRadialGradient(px + rx * 0.28, py + ry * 0.34, rx * 0.04, px + rx * 0.22, py + ry * 0.28, rx * 0.62);
      inner.addColorStop(0, _hsl(p.hue - 14, 92, 78, 0.72));
      inner.addColorStop(1, 'rgba(210, 255, 160, 0)');
      ctx.fillStyle = inner;
      ctx.beginPath(); ctx.ellipse(px, py, rx * 0.90, ry * 0.90, 0, 0, Math.PI * 2); ctx.fill();

      // 极细清透表皮反光点（湿润露水感）
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath(); ctx.ellipse(px - rx * 0.32, py - ry * 0.34, rx * 0.26, ry * 0.15, -0.55, 0, Math.PI * 2); ctx.fill();
    }

    // 7. 飞溅的清凉海水微珠
    for (const sp of splashes) {
      ctx.save(); ctx.globalAlpha = Math.max(0, sp.life * 0.85);
      ctx.fillStyle = '#E6FFF4';
      ctx.beginPath(); ctx.arc(cx + sp.ox, cy + sp.oy, sp.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 8. 透明亚克力压板（一压一放视觉）
    if (plateY > 0.01) {
      ctx.save();
      const scale = 1.18 - plateY * 0.18;
      const pw = dishR * 1.92 * scale, ph = dishR * 1.62 * scale;
      const px = cx - pw / 2, py = cy - ph / 2 - (1 - plateY) * 60;
      ctx.globalAlpha = 0.24 + plateY * 0.56;
      ctx.fillStyle = 'rgba(28, 48, 38, 0.14)';
      ctx.beginPath(); ctx.roundRect(px + 8, py + 12 + (1 - plateY) * 20, pw, ph, 24); ctx.fill();
      const ag = ctx.createLinearGradient(px, py, px + pw, py + ph);
      ag.addColorStop(0, 'rgba(255,255,255,0.62)');
      ag.addColorStop(0.45, 'rgba(235,252,245,0.20)');
      ag.addColorStop(1, 'rgba(255,255,255,0.52)');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 24); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.96)'; ctx.lineWidth = 2.8; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.36)';
      ctx.beginPath();
      ctx.moveTo(px + 30, py + 8); ctx.lineTo(px + 92, py + 8);
      ctx.lineTo(px + 34, py + ph - 8); ctx.lineTo(px + 8, py + ph - 8);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  function onExit() { plateDown = false; pointers.clear(); }

  return {
    id: 'grapes', name: '海葡萄', hint: '指尖划过爆珠（支持双手），或长按「压板」一压一放',
    init(h) { host = h; calcMetrics(W, H); spawnBunch(); },
    onExit,
    resize, onDown, onMove, onUp, onMultiDown, onMultiMove, onMultiUp, update, draw, renderUI, onAction, onHold,
  };
})();
