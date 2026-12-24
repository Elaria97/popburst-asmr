/* 玩法 10 · 超仿真鲜花摘瓣 & 白玉研钵捣汁 ASMR V3（真实花瓣轮廓裁切 × 告别披萨直线切块 × 先摘花瓣再石杵捣碎！）
 * - 每一片摘下的花瓣都是按花卉品种定制的「真实植物花瓣造型」（玫瑰心形宽瓣 / 向日葵细长尖瓣 / 牡丹波浪皱边重瓣 / 绣球四瓣小花），
 *   裁取实拍鲜花真丝纹理并附带花脉暗影、卷边微光；
 * - 整花外围采用自然花瓣叠层，逐瓣摘下绝不出现生硬直线三角形缺口，摘光后露出天然花蕊花托！
 * - 阶段 1「👆 摘花瓣」：真实纤维轻脆折断 + 丝滑抽瓣摩挲声；
 * - 阶段 2「🪨 捣碎」：轻点白玉石杵「咚！」重捣 + 画圈研磨榨出天然水彩花汁与碎瓣花泥！
 */
const ToyFlower = (() => {
  const FLOWERS = [
    {
      id: 'rose', imgId: 'fl_rose', name: '🌹 红丝绒玫瑰', shape: 'rose',
      colA: '#B8142C', colB: '#E63956', colLight: '#FF8FA3', colDark: '#6B0A1A', colPollen: '#FFD6A5', coreCol: '#7A1624',
      shadowCol: 'rgba(110, 12, 32, 0.22)', aoCol: 'rgba(128, 12, 34, 0.18)',
      stainRgba: 'rgba(185, 22, 48, 0.24)', rimRgba: 'rgba(128, 8, 28, 0.34)',
      juiceA: 'rgba(204, 18, 46, 0.56)', juiceB: 'rgba(118, 6, 26, 0.72)',
      hint: '一瓣瓣摘下真实心形红玫瑰花瓣，再点「🪨 捣碎」用石杵捣出玫瑰红汁！',
    },
    {
      id: 'sunflower', imgId: 'fl_sunflower', name: '🌻 灿烂向日葵', shape: 'sunflower',
      colA: '#D98200', colB: '#FFC300', colLight: '#FFF08A', colDark: '#8A4E08', colPollen: '#5A3210', coreCol: '#4A2B11',
      shadowCol: 'rgba(168, 96, 12, 0.20)', aoCol: 'rgba(182, 108, 10, 0.16)',
      stainRgba: 'rgba(224, 146, 12, 0.22)', rimRgba: 'rgba(168, 92, 6, 0.32)',
      juiceA: 'rgba(235, 162, 16, 0.52)', juiceB: 'rgba(166, 90, 8, 0.68)',
      hint: '一片片摘下金黄向日葵尖花瓣，换石杵「咚咚」捣出阳光金粉与花蜜！',
    },
    {
      id: 'peony', imgId: 'fl_peony', name: '🪷 粉白重瓣牡丹', shape: 'peony',
      colA: '#E57EA0', colB: '#FBC2D4', colLight: '#FFF0F5', colDark: '#B84D72', colPollen: '#FFE082', coreCol: '#EAB308',
      shadowCol: 'rgba(196, 98, 132, 0.18)', aoCol: 'rgba(212, 108, 144, 0.15)',
      stainRgba: 'rgba(232, 132, 168, 0.20)', rimRgba: 'rgba(194, 88, 128, 0.28)',
      juiceA: 'rgba(240, 142, 178, 0.48)', juiceB: 'rgba(202, 92, 134, 0.62)',
      hint: '摘下层层波浪边牡丹花瓣，再用石杵捣出粉香花露！',
    },
    {
      id: 'hydrangea', imgId: 'fl_hydrangea', name: '💠 蓝紫无尽夏绣球', shape: 'hydrangea',
      colA: '#5568E0', colB: '#95A2FF', colLight: '#DCE2FF', colDark: '#3A3E9E', colPollen: '#E0E7FF', coreCol: '#64748B',
      shadowCol: 'rgba(72, 68, 168, 0.18)', aoCol: 'rgba(84, 76, 182, 0.14)',
      stainRgba: 'rgba(92, 108, 232, 0.22)', rimRgba: 'rgba(62, 58, 178, 0.32)',
      juiceA: 'rgba(104, 116, 240, 0.52)', juiceB: 'rgba(64, 52, 176, 0.68)',
      hint: '一朵朵摘下蓝紫绣球四瓣小花，用白玉石杵捣碎爆出星空蓝紫花汁！',
    },
  ];

  let W = 390, H = 680, cx = 195, cy = 335, mortarR = 152, flowerR = 114;
  let flowerIdx = 0;
  let tool = 'hand'; // 'hand' 摘花瓣 | 'pestle' 石杵捣碎
  let imgs = {};
  let petals = [];     // 24 片真实花瓣造型的独立花瓣（外圈 + 中圈 + 内圈）
  let stains = [];     // 底层植物水彩色素晕染
  let juices = [];     // 通透液态花汁池
  let splatters = [];  // 研钵内壁飞溅汁点
  let pulpBits = [];   // 捣碎的弯折碎花瓣残片与花粉
  let coreDmg = 0;     // 向日葵中心花盘受捣碎程度 0..1
  let coreCrushed = false;
  let coreCracks = []; // 向日葵花盘被石杵砸出的裂纹
  let press = null;
  let pestle = { x: 255, y: 240, angle: 0.42, poundAnim: 0 };
  let host = null;

  const F = () => FLOWERS[flowerIdx];

  function loadImg(id) {
    if (imgs[id]) return imgs[id];
    const meta = (typeof SQUISHY_META !== 'undefined' && SQUISHY_META[id]) || { src: `assets/${id}.webp` };
    const im = new Image();
    im.src = meta.src;
    imgs[id] = im;
    return im;
  }

  // 绘制品种专属的「真实植物花瓣轮廓」（以花瓣基部 (0,0) 为根，沿 +X 轴向外伸展长度 L、宽度 W！）
  function traceBotanicalPetal(ctx, shape, L, Wp, seed = 0) {
    ctx.beginPath();
    if (shape === 'sunflower') {
      // 向日葵：优雅细长船形尖瓣
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(L * 0.22, -Wp * 0.56, L * 0.72, -Wp * 0.52, L, 0);
      ctx.bezierCurveTo(L * 0.72, Wp * 0.52, L * 0.22, Wp * 0.56, 0, 0);
    } else if (shape === 'peony') {
      // 牡丹：宽大波浪荷叶皱边重瓣
      const w1 = Math.sin(seed * 3.1) * 0.06;
      const w2 = Math.cos(seed * 2.3) * 0.06;
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(L * 0.25, -Wp * 0.58, L * 0.70, -Wp * 0.74, L * (0.94 + w1), -Wp * 0.34);
      ctx.quadraticCurveTo(L * 1.05, -Wp * 0.14, L * (0.96 - w2), 0);
      ctx.quadraticCurveTo(L * 1.05, Wp * 0.16, L * (0.94 - w1), Wp * 0.34);
      ctx.bezierCurveTo(L * 0.70, Wp * 0.74, L * 0.25, Wp * 0.58, 0, 0);
    } else if (shape === 'hydrangea') {
      // 绣球：灵动小巧四瓣星形花朵（围绕瓣心 L*0.52 绽放 4 片圆润小瓣！）
      const mx = L * 0.52, pr = Wp * 0.44;
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + seed * 0.3;
        const bx = mx + Math.cos(a) * pr * 0.72;
        const by = Math.sin(a) * pr * 0.72;
        ctx.moveTo(mx, 0);
        ctx.ellipse(bx, by, pr * 0.72, pr * 0.54, a, 0, Math.PI * 2);
      }
      return;
    } else {
      // 玫瑰：饱满倒卵心形卷边丝绒花瓣（顶缘带极微妙自然心形微凹！）
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(L * 0.26, -Wp * 0.62, L * 0.78, -Wp * 0.72, L * 0.96, -Wp * 0.26);
      ctx.quadraticCurveTo(L * 1.03, -Wp * 0.07, L * 0.93, 0);
      ctx.quadraticCurveTo(L * 1.03, Wp * 0.07, L * 0.96, Wp * 0.26);
      ctx.bezierCurveTo(L * 0.78, Wp * 0.72, L * 0.26, Wp * 0.62, 0, 0);
    }
    ctx.closePath();
  }

  let burstTimers = [];
  function addBurstTimer(fn, ms) {
    const id = setTimeout(() => {
      const idx = burstTimers.indexOf(id);
      if (idx >= 0) burstTimers.splice(idx, 1);
      fn();
    }, ms);
    burstTimers.push(id);
    return id;
  }
  function clearBurstTimers() {
    for (let i = 0; i < burstTimers.length; i++) clearTimeout(burstTimers[i]);
    burstTimers.length = 0;
  }

  function buildFlower() {
    clearBurstTimers();
    loadImg(F().imgId);
    petals = []; stains = []; juices = []; splatters = []; pulpBits = [];
    coreDmg = 0; coreCrushed = false; coreCracks = [];
    const sh = F().shape;
    // 按实拍原图外径 (texR = flowerR * 1.16) 精确对齐外圈花瓣外延，确保摘第 1 瓣时花朵绝不缩小一圈！
    const rings = sh === 'sunflower'
      ? [
          { ring: 0, count: 16, baseR: flowerR * 0.44, len: flowerR * 0.74, wid: flowerR * 0.38, off: 0 },
          { ring: 1, count: 14, baseR: flowerR * 0.42, len: flowerR * 0.72, wid: flowerR * 0.35, off: Math.PI / 14 },
        ]
      : sh === 'hydrangea'
      ? [
          { ring: 0, count: 12, baseR: flowerR * 0.46, len: flowerR * 0.68, wid: flowerR * 0.64, off: 0 },
          { ring: 1, count: 9,  baseR: flowerR * 0.22, len: flowerR * 0.62, wid: flowerR * 0.58, off: 0.35 },
          { ring: 2, count: 6,  baseR: flowerR * 0.02, len: flowerR * 0.50, wid: flowerR * 0.52, off: 0.15 },
        ]
      : [
          { ring: 0, count: 10, baseR: flowerR * 0.26, len: flowerR * 0.92, wid: flowerR * 0.76, off: 0 },
          { ring: 1, count: 8,  baseR: flowerR * 0.14, len: flowerR * 0.66, wid: flowerR * 0.60, off: 0.34 },
          { ring: 2, count: 6,  baseR: 0,              len: flowerR * 0.46, wid: flowerR * 0.50, off: 0.18 },
        ];

    for (const rg of rings) {
      const step = (Math.PI * 2) / rg.count;
      for (let i = 0; i < rg.count; i++) {
        const ang = i * step + rg.off + (Math.random() - 0.5) * 0.08;
        petals.push({
          ring: rg.ring,
          ang,
          baseR: rg.baseR,
          len: rg.len * (0.94 + Math.random() * 0.12),
          wid: rg.wid * (0.94 + Math.random() * 0.12),
          ox: 0, oy: 0, rot: 0, vx: 0, vy: 0, vr: 0,
          seed: Math.random() * 10,
          state: 'attached', // 'attached' | 'loose' | 'crushed'
          dmg: 0,
        });
      }
    }
    pestle = { x: cx + 76, y: cy - 64, angle: 0.44, poundAnim: 0 };
  }

  function petalCenter(p) {
    const a = p.ang + p.rot;
    const dist = p.baseR + p.len * 0.56;
    return [cx + p.ox + Math.cos(a) * dist, cy + p.oy + Math.sin(a) * dist];
  }

  function spawnJuice(x, y, big = false) {
    const f = F();
    stains.push({
      x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 14,
      r: big ? 24 : 14, targetR: (big ? 58 : 34) + Math.random() * 24,
      rxScale: 0.72 + Math.random() * 0.56, rot: Math.random() * Math.PI,
      seed: Math.random() * 20, col: f.stainRgba, rim: f.rimRgba,
    });
    if (stains.length > 56) stains.shift();

    juices.push({
      x, y, r: big ? 14 : 8, targetR: (big ? 36 : 20) + Math.random() * 18,
      rxScale: 0.76 + Math.random() * 0.48, rot: Math.random() * Math.PI,
      colA: f.juiceA, colB: f.juiceB, seed: Math.random() * 18,
      bubbles: Array.from({ length: big ? 4 : 2 }, () => ({
        ang: Math.random() * Math.PI * 2, dist: 0.2 + Math.random() * 0.52, sz: 1.4 + Math.random() * 2.4,
      })),
    });
    if (juices.length > 54) juices.shift();

    const spN = big ? 7 : 3;
    for (let s = 0; s < spN; s++) {
      const a = Math.random() * Math.PI * 2, dist = (big ? 28 : 16) + Math.random() * 64;
      const sx = x + Math.cos(a) * dist, sy = y + Math.sin(a) * dist;
      if (Math.hypot(sx - cx, sy - cy) < mortarR - 10) {
        splatters.push({
          x: sx, y: sy,
          rx: (1.5 + Math.random() * 3.8) * (1.2 + Math.random() * 0.7),
          ry: 1.2 + Math.random() * 2.4, rot: a,
          col: s % 3 === 0 ? f.juiceB : f.juiceA, alpha: 0.35 + Math.random() * 0.4,
        });
      }
    }
    if (splatters.length > 180) splatters.splice(0, splatters.length - 180);
  }

  function crushPetal(p, vx, vy, isPound = false) {
    const f = F();
    const [px, py] = petalCenter(p);
    const pan = Math.max(-0.7, Math.min(0.7, (px - cx) / (W * 0.45)));
    p.state = 'crushed'; p.dmg = 1;
    spawnJuice(px, py, true);

    // 捣碎后的真实「弯折碎花瓣残片」（每片都像撕烂卷曲的小花瓣，而非乱多边形！）
    for (let k = 0; k < 10; k++) {
      const a = Math.random() * Math.PI * 2, spd = 0.8 + Math.random() * 3.2;
      const isSpeck = k >= 7;
      pulpBits.push({
        x: px + (Math.random() - 0.5) * 24, y: py + (Math.random() - 0.5) * 24,
        vx: Math.cos(a) * spd + vx * 0.14, vy: Math.sin(a) * spd + vy * 0.14,
        len: isSpeck ? 2.4 + Math.random() * 2.0 : 9 + Math.random() * 11,
        wid: isSpeck ? 2.0 + Math.random() * 1.6 : 5 + Math.random() * 7,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.18,
        col: isSpeck ? f.colPollen : (k % 3 === 0 ? f.colDark : k % 2 === 0 ? f.colA : f.colB),
        hi: f.colLight,
        alpha: isSpeck ? 0.85 : (0.72 + Math.random() * 0.24),
        isSpeck, seed: Math.random() * 10,
      });
    }
    if (pulpBits.length > 340) pulpBits.splice(0, pulpBits.length - 340);
    if (isPound) ASMR.flowerPound(pan);
    else ASMR.flowerCrush(1.0, pan);
    host.burst(px, py, f.colB, 7, { wet: true });
    host.addScore(4, px, py - 16, '捣碎出汁!', f.colA);
    host.shake(isPound ? 3.2 : 1.8);
    host.refreshUI();
  }

  // 捣碎向日葵中心立体葵花籽花盘（石杵砸 3~4 下或大力揉碾即可彻底震裂，爆出满钵葵花籽与金黄花蜜！）
  function hitSunflowerCore(x, y, vx, vy, isDown, isPestle) {
    if (F().shape !== 'sunflower' || coreCrushed) return false;
    const f = F();
    const pan = Math.max(-0.7, Math.min(0.7, (x - cx) / (W * 0.45)));
    coreDmg = Math.min(1, coreDmg + (isPestle ? (isDown ? 0.36 : 0.16) : (isDown ? 0.28 : 0.12)));

    // 砸出放射花盘裂纹
    if (coreCracks.length < 14) {
      const a = Math.random() * Math.PI * 2;
      const len = flowerR * (0.28 + Math.random() * 0.24);
      coreCracks.push({
        x0: (x - cx) * 0.35, y0: (y - cy) * 0.35,
        x1: Math.cos(a) * len, y1: Math.sin(a) * len,
      });
    }

    // 震出颗颗写实深棕条纹葵花籽与金黄花粉
    const burstN = coreDmg >= 1 ? 34 : 9;
    for (let k = 0; k < burstN; k++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (coreDmg >= 1 ? 1.8 : 1.0) + Math.random() * 4.2;
      const isSeed = k % 3 !== 0;
      pulpBits.push({
        x: cx + (Math.random() - 0.5) * flowerR * 0.65,
        y: cy + (Math.random() - 0.5) * flowerR * 0.65,
        vx: Math.cos(a) * spd + vx * 0.16,
        vy: Math.sin(a) * spd + vy * 0.16,
        len: isSeed ? (4.6 + Math.random() * 2.8) : (2.4 + Math.random() * 2.2),
        wid: isSeed ? (2.3 + Math.random() * 1.2) : (2.2 + Math.random() * 1.8),
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.22,
        col: isSeed ? (k % 2 === 0 ? '#3E2510' : '#5C3818') : '#FACC15',
        hi: isSeed ? '#A17C58' : '#FEF08A',
        alpha: 0.92,
        isSpeck: true,
        seed: Math.random() * 10,
      });
    }
    if (pulpBits.length > 360) pulpBits.splice(0, pulpBits.length - 360);
    spawnJuice(x, y, coreDmg >= 1 || isDown);

    if (coreDmg >= 1) {
      coreCrushed = true;
      ASMR.flowerPound(pan);
      ASMR.chime(0);
      host.burst(cx, cy, '#FACC15', 22, { wet: true });
      host.addScore(12, cx, cy - 26, '葵花盘捣碎爆金粉! 🌻', '#D97706');
      host.shake(4.2);
    } else {
      if (isDown || isPestle) ASMR.flowerPound(pan);
      else ASMR.flowerCrush(0.95, pan);
      host.addScore(4, x, y - 16, '咚! 捣裂花盘', '#B45309');
      host.shake(isDown ? 3.0 : 1.6);
    }
    host.refreshUI();
    return true;
  }

  function interactAt(x, y, vx, vy, isDown) {
    const pan = Math.max(-0.7, Math.min(0.7, (x - cx) / (W * 0.45)));
    const isPestle = tool === 'pestle';
    const hitR = isPestle ? 52 : (isDown ? 42 : 34);
    let touched = false;

    if (isPestle && isDown) {
      // 白玉石杵轻点即触发「咚！」重捣动画与声效！
      pestle.poundAnim = 1;
      ASMR.flowerPound(pan);
      host.shake(2.6);
    }

    // 摘花瓣优先从最外层 (ring 0) 往里摘，符合真实一瓣瓣摘花手感！
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      if (p.state === 'crushed') continue;
      const [px, py] = petalCenter(p);
      if (Math.hypot(px - x, py - y) > hitR + 12) continue;

      touched = true;
      if (isPestle) {
        p.dmg += isDown ? 0.72 : 0.46;
        if (p.state === 'attached') {
          p.state = 'loose';
          p.ox += Math.cos(p.ang) * 14; p.oy += Math.sin(p.ang) * 14;
        }
        p.vx += vx * 0.28 + (Math.random() - 0.5) * 2.4;
        p.vy += vy * 0.28 + (Math.random() - 0.5) * 2.4;
        p.vr += (Math.random() - 0.5) * 0.14;
        if (p.dmg >= 1) crushPetal(p, vx, vy, isDown);
        else { spawnJuice(px, py, false); if (!isDown) ASMR.flowerCrush(0.85, pan); }
      } else {
        if (p.state === 'attached') {
          p.state = 'loose';
          // 摘下一瓣自然向外轻轻滑飘落在研钵中
          const outSpd = 3.2 + Math.random() * 2.4;
          p.vx = vx * 0.36 + Math.cos(p.ang) * outSpd;
          p.vy = vy * 0.36 + Math.sin(p.ang) * outSpd;
          p.vr = (Math.random() - 0.5) * 0.16;
          ASMR.flowerPluck(0.92 + Math.random() * 0.22, pan);
          host.addScore(2, px, py - 14, '摘下一瓣 🌸', F().colA);
          host.refreshUI();
          break;
        } else {
          // 已经摘下的花瓣用手指揉搓也会轻微揉皱出汁，提示换石杵更爽！
          p.dmg += isDown ? 0.55 : 0.32;
          p.vx += vx * 0.34; p.vy += vy * 0.34; p.vr += (Math.random() - 0.5) * 0.08;
          if (p.dmg >= 1) crushPetal(p, vx, vy, false);
          else { spawnJuice(px, py, false); ASMR.flowerCrush(0.75, pan); }
        }
      }
    }

    // 向日葵中心花盘：石杵直接砸/磨，或点击花心时均可捣裂直至彻底捣碎！
    if (F().shape === 'sunflower' && !coreCrushed && Math.hypot(x - cx, y - cy) < flowerR * 0.62) {
      const canHitCore = isPestle || petals.filter(p => p.state === 'attached').length < petals.length || !touched;
      if (canHitCore && (isDown || Math.hypot(vx, vy) > 5)) {
        if (isPestle) {
          pestle.poundAnim = Math.max(pestle.poundAnim, isDown ? 1 : 0.45);
        }
        hitSunflowerCore(x, y, vx, vy, isDown, isPestle);
        touched = true;
      }
    }

    if (!touched && pulpBits.length > 4 && (isDown || Math.hypot(vx, vy) > 4)) {
      for (const b of pulpBits) {
        if (Math.hypot(b.x - x, b.y - y) < 52) { b.vx += vx * 0.28 + (Math.random() - 0.5) * 2; b.vy += vy * 0.28 + (Math.random() - 0.5) * 2; }
      }
      if (Math.random() < 0.36) spawnJuice(x, y, isDown);
      if (!isDown) ASMR.flowerCrush(0.70, pan);
    }
  }

  // 一键先摘瓣再节奏捣碎（完整还原「摘花瓣 → 咚咚捣汁」两段 ASMR，向日葵同步连砸碎花盘！）
  function crushAllBurst() {
    const attached = petals.filter(p => p.state === 'attached');
    const loose = petals.filter(p => p.state === 'loose');
    const needCore = F().shape === 'sunflower' && !coreCrushed;
    if (!attached.length && !loose.length && !needCore) {
      buildFlower(); ASMR.glazePour(0); host.toast(`已放上新鲜带露「${F().name}」 🌸`); host.refreshUI(); return;
    }
    // 1. 先快速摘下剩余花瓣（听清脆摘花瓣声）
    clearBurstTimers();
    attached.forEach((p, idx) => {
      addBurstTimer(() => {
        if (p.state === 'attached') {
          p.state = 'loose';
          p.vx = Math.cos(p.ang) * 3.8; p.vy = Math.sin(p.ang) * 3.8;
          p.vr = (Math.random() - 0.5) * 0.2;
          if (idx % 2 === 0) ASMR.flowerPluck(0.95 + Math.random() * 0.2, (Math.random() - 0.5) * 0.5);
        }
      }, idx * 24);
    });
    // 2. 切石杵连续重捣榨汁！（向日葵最后再重砸 3 下把中心葵花盘彻底砸碎！）
    const startPoundMs = Math.min(480, attached.length * 24 + 90);
    addBurstTimer(() => {
      tool = 'pestle'; host.refreshUI();
      const targets = petals.filter(p => p.state !== 'crushed');
      targets.forEach((p, idx) => {
        addBurstTimer(() => {
          if (p.state !== 'crushed') {
            const [px, py] = petalCenter(p);
            pestle.x = px; pestle.y = py; pestle.poundAnim = 1;
            crushPetal(p, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, idx % 3 === 0);
          }
        }, idx * 32);
      });
      if (F().shape === 'sunflower' && !coreCrushed) {
        const coreDelay = targets.length * 32 + 60;
        for (let c = 0; c < 3; c++) {
          addBurstTimer(() => {
            if (F().shape === 'sunflower' && !coreCrushed) {
              pestle.x = cx + (c - 1) * 14; pestle.y = cy + (c % 2 ? -8 : 8); pestle.poundAnim = 1;
              hitSunflowerCore(pestle.x, pestle.y, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, true, true);
            }
          }, coreDelay + c * 110);
        }
      }
    }, startPoundMs);
    host.toast('先摘瓣再咚咚捣碎，爆出浓郁天然花汁！🌸');
  }

  function renderUI() {
    const crushed = petals.filter(p => p.state === 'crushed').length;
    const attached = petals.filter(p => p.state === 'attached').length;
    const isSun = F().shape === 'sunflower';
    const totalUnits = petals.length + (isSun ? 4 : 0);
    const doneUnits = crushed + (isSun ? (coreCrushed ? 4 : Math.floor(coreDmg * 4)) : 0);
    const pct = Math.min(100, Math.round((doneUnits / (totalUnits || 1)) * 100));
    const tip = tool === 'pestle'
      ? (isSun && !coreCrushed && crushed === petals.length ? '🪨 重捣中心葵花盘爆金粉！' : '🪨 石杵捣碎研磨模式')
      : (attached > 0 ? `👆 还剩 ${attached} 片鲜花瓣` : '🌸 已摘完 · 换石杵捣汁');
    return `
      <div class="sub-pills">
        ${FLOWERS.map((fl, i) => `<button class="pill ${i === flowerIdx ? 'on' : ''}" data-act="flower" data-v="${i}">${fl.name}</button>`).join('')}
      </div>
      <div class="sub-stat-bar">
        <span>天然出汁 <b>${pct}%</b></span>
        <span class="stat-hint">${tip}</span>
      </div>
      <div class="sub-actions wide-grid">
        <button class="act-btn ${tool === 'hand' ? 'on' : ''}" data-act="setTool" data-v="hand">👆 摘瓣</button>
        <button class="act-btn ${tool === 'pestle' ? 'on' : ''}" data-act="setTool" data-v="pestle">🪨 捣碎</button>
        <button class="act-btn" data-act="crushAll">💥 捣汁</button>
        <button class="act-btn primary-press" data-act="new">✨ 换花</button>
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'flower') {
      flowerIdx = +val; tool = 'hand'; buildFlower(); ASMR.flowerPluck(1.05, 0);
      host.setHint && host.setHint(F().hint); host.refreshUI();
    } else if (act === 'setTool') {
      tool = val;
      if (tool === 'pestle') { ASMR.flowerPound(0); host.toast('🪨 白玉石杵已就位 · 点击重捣或画圈研磨！'); }
      else { ASMR.flowerPluck(1.05, 0); host.toast('👆 摘花瓣模式 · 一片片摘下真花瓣！'); }
      host.refreshUI();
    } else if (act === 'crushAll') {
      crushAllBurst();
    } else if (act === 'new') {
      tool = 'hand'; buildFlower(); ASMR.glazePour(0); host.toast(`已放上新鲜「${F().name}」 ✨`); host.refreshUI();
    }
  }

  function setModel(id) {
    const idx = FLOWERS.findIndex(f => f.id === id);
    if (idx >= 0) { flowerIdx = idx; tool = 'hand'; buildFlower(); }
  }
  function resize(w, h) {
    W = w; H = h; cx = w / 2; cy = h * 0.49;
    mortarR = Math.max(24, Math.min(w * 0.42, h * 0.30, 152));
    flowerR = mortarR * 0.78;
    buildFlower();
  }

  function onDown(x, y) {
    press = { x, y, px: x, py: y };
    if (tool === 'pestle') { pestle.x = x; pestle.y = y; }
    interactAt(x, y, 0, 0, true);
  }
  function onMove(x, y) {
    if (!press) return;
    const vx = x - press.px, vy = y - press.py;
    press.px = x; press.py = y; press.x = x; press.y = y;
    if (tool === 'pestle') {
      pestle.x = x; pestle.y = y;
      pestle.angle = 0.35 + Math.max(-0.4, Math.min(0.4, vx * 0.025));
    }
    if (Math.hypot(vx, vy) > 2) interactAt(x, y, vx, vy, false);
  }
  function onUp() { press = null; }

  function update(dt) {
    const limR = mortarR - 42;
    if (pestle.poundAnim > 0) pestle.poundAnim = Math.max(0, pestle.poundAnim - dt * 6.5);
    for (const p of petals) {
      if (p.state === 'loose') {
        p.ox += p.vx; p.oy += p.vy; p.rot += p.vr;
        p.vx *= 0.88; p.vy *= 0.88; p.vr *= 0.88;
        const [px, py] = petalCenter(p);
        const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy);
        if (d > limR && d > 1) {
          const pull = (d - limR) * 0.35;
          p.ox -= (dx / d) * pull; p.oy -= (dy / d) * pull;
          p.vx *= -0.35; p.vy *= -0.35;
        }
      }
    }
    for (const b of pulpBits) {
      b.x += b.vx; b.y += b.vy; b.rot += b.vr;
      b.vx *= 0.88; b.vy *= 0.88; b.vr *= 0.88;
      const d = Math.hypot(b.x - cx, b.y - cy);
      if (d > mortarR - 18) { b.x = cx + ((b.x - cx) / d) * (mortarR - 18); b.y = cy + ((b.y - cy) / d) * (mortarR - 18); }
    }
    for (const s of stains) s.r += (s.targetR - s.r) * Math.min(1, dt * 4.5);
    for (const j of juices) j.r += (j.targetR - j.r) * Math.min(1, dt * 6);
  }

  // 绘制单片立体纯净无脏色「真实自然花瓣」（纯洁原色实拍贴图 + 暖色同类系柔和阴影，彻底去除发青黑影与漏底亮粉边！）
  function drawBotanicalPhotoPetal(ctx, im, p) {
    const f = F();
    const a = p.ang + p.rot;
    const isLoose = p.state === 'loose';
    const rootX = cx + p.ox + Math.cos(a) * p.baseR;
    const rootY = cy + p.oy + Math.sin(a) * p.baseR;

    ctx.save();
    ctx.translate(rootX, rootY);
    ctx.rotate(a);
    if (p.dmg > 0) {
      const s = 1 - p.dmg * 0.20;
      ctx.scale(s, s);
    }

    // 1. 直接基于实拍花瓣真实透明通道绘制柔和同类暖色投影（绝不再画纯色底块，彻底消除外缘漏出亮粉块与发灰脏影！）
    ctx.save();
    traceBotanicalPetal(ctx, f.shape, p.len, p.wid, p.seed);
    ctx.clip();
    if (isLoose || p.ring > 0) {
      ctx.shadowColor = f.shadowCol;
      ctx.shadowBlur = isLoose ? 10 : (4 + p.ring * 1.8);
      ctx.shadowOffsetX = isLoose ? 2.0 : 1.0;
      ctx.shadowOffsetY = isLoose ? 4.2 : (1.6 + p.ring * 0.6);
    }
    ctx.rotate(-p.ang);
    ctx.translate(-Math.cos(p.ang) * p.baseR, -Math.sin(p.ang) * p.baseR);
    if (im && im.complete && im.naturalWidth > 0) {
      const texR = flowerR * 1.16;
      ctx.drawImage(im, -texR, -texR, texR * 2, texR * 2);
    }
    ctx.restore();

    // 2. 极轻柔同类色立体叠层过渡（仅用纯净暖色，绝不用纯黑 rgba(0,0,0) 污染粉白花瓣！）
    ctx.save();
    traceBotanicalPetal(ctx, f.shape, p.len, p.wid, p.seed);
    ctx.clip();

    if (f.shape !== 'hydrangea') {
      if (isLoose) {
        const clawG = ctx.createRadialGradient(0, 0, 1, 0, 0, p.len * 0.32);
        clawG.addColorStop(0, f.colLight);
        clawG.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = 0.36;
        ctx.fillStyle = clawG;
        ctx.fillRect(-6, -p.wid, p.len * 0.42, p.wid * 2);
      } else if (p.ring > 0) {
        // 极淡同类暖色根部景深，零黑灰脏色！
        const aoG = ctx.createRadialGradient(0, 0, 1, 0, 0, p.len * 0.38);
        aoG.addColorStop(0, f.aoCol);
        aoG.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = aoG;
        ctx.fillRect(-6, -p.wid, p.len * 0.45, p.wid * 2);
      }

      // 柔和自然天光（纯白提亮，无任何发黑暗边！）
      const domeG = ctx.createRadialGradient(p.len * 0.62, -p.wid * 0.08, p.wid * 0.04, p.len * 0.60, 0, p.len * 0.50);
      domeG.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      domeG.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = domeG;
      ctx.fillRect(-6, -p.wid, p.len + 14, p.wid * 2);
    }

    if (p.dmg > 0.08) {
      ctx.globalAlpha = p.dmg * 0.36;
      ctx.fillStyle = f.colA;
      ctx.fillRect(-10, -p.wid, p.len + 20, p.wid * 2);
    }
    ctx.restore();
    ctx.restore();
  }

  function draw(ctx) {
    const f = F();
    const im = loadImg(f.imgId);

    // 1. 洁白温润的大理石白玉研钵
    ctx.save();
    ctx.fillStyle = 'rgba(90, 74, 62, 0.16)';
    ctx.beginPath(); ctx.ellipse(cx + 4, cy + 16, mortarR + 12, mortarR + 8, 0, 0, Math.PI * 2); ctx.fill();
    const rimG = ctx.createLinearGradient(cx - mortarR, cy - mortarR, cx + mortarR, cy + mortarR);
    rimG.addColorStop(0, '#FFFFFF'); rimG.addColorStop(0.55, '#EFE7DF'); rimG.addColorStop(1, '#D5C7B8');
    ctx.fillStyle = rimG; ctx.beginPath(); ctx.arc(cx, cy, mortarR + 10, 0, Math.PI * 2); ctx.fill();
    const inG = ctx.createRadialGradient(cx + 24, cy + 26, 10, cx, cy, mortarR);
    inG.addColorStop(0, '#FFFDF9'); inG.addColorStop(0.72, '#F4ECE3'); inG.addColorStop(1, '#D8C9BA');
    ctx.fillStyle = inG; ctx.beginPath(); ctx.arc(cx, cy, mortarR - 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, mortarR - 5, 0, Math.PI * 2); ctx.clip();

    // 2A. 底层水彩植物色素浸润晕染
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    for (const s of stains) {
      ctx.save();
      ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.scale(s.rxScale, 1);
      const sg = ctx.createRadialGradient(0, 0, s.r * 0.12, 0, 0, s.r);
      sg.addColorStop(0, s.col); sg.addColorStop(0.72, s.rim); sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg; ctx.beginPath();
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        const rr = s.r * (0.76 + Math.sin(ang * 3 + s.seed) * 0.16 + Math.cos(ang * 5 - s.seed) * 0.08);
        if (a === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr); else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.restore();

    // 2B. 碗壁四溅汁点 + 通透液态花汁池
    for (const sp of splatters) {
      ctx.save(); ctx.globalAlpha = sp.alpha; ctx.translate(sp.x, sp.y); ctx.rotate(sp.rot);
      ctx.fillStyle = sp.col; ctx.beginPath(); ctx.ellipse(0, 0, sp.rx, sp.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    for (const j of juices) {
      ctx.save(); ctx.translate(j.x, j.y); ctx.rotate(j.rot); ctx.scale(j.rxScale, 1);
      const pts = [], N = 14;
      for (let a = 0; a < N; a++) {
        const ang = (a / N) * Math.PI * 2;
        const rr = j.r * (0.74 + Math.sin(ang * 3 + j.seed) * 0.17 + Math.cos(ang * 5 + j.seed * 1.7) * 0.09);
        pts.push([Math.cos(ang) * rr, Math.sin(ang) * rr]);
      }
      ctx.beginPath();
      for (let a = 0; a < N; a++) {
        const cur = pts[a], nxt = pts[(a + 1) % N];
        const mx = (cur[0] + nxt[0]) * 0.5, my = (cur[1] + nxt[1]) * 0.5;
        if (a === 0) { const prv = pts[N - 1]; ctx.moveTo((prv[0] + cur[0]) * 0.5, (prv[1] + cur[1]) * 0.5); }
        ctx.quadraticCurveTo(cur[0], cur[1], mx, my);
      }
      ctx.closePath();
      const jg = ctx.createRadialGradient(-j.r * 0.18, -j.r * 0.18, j.r * 0.06, 0, 0, j.r * 1.05);
      jg.addColorStop(0, j.colA); jg.addColorStop(0.68, j.colB); jg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = jg; ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-j.r * 0.08, -j.r * 0.08, j.r * 0.52, -Math.PI * 0.85, -Math.PI * 0.38); ctx.stroke();
      for (const bb of j.bubbles) {
        const bx = Math.cos(bb.ang) * j.r * bb.dist, by = Math.sin(bb.ang) * j.r * bb.dist;
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(bx, by, bb.sz, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    // 3. 捣碎后的真实弯折「碎花瓣片」与花粉微粒
    for (const b of pulpBits) {
      ctx.save(); ctx.globalAlpha = b.alpha; ctx.translate(b.x, b.y); ctx.rotate(b.rot);
      if (b.isSpeck) {
        ctx.fillStyle = b.col;
        ctx.beginPath(); ctx.ellipse(0, 0, b.len, b.wid, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        // 微型卷曲残缺花瓣造型！
        const pg = ctx.createLinearGradient(-b.len * 0.5, 0, b.len * 0.5, 0);
        pg.addColorStop(0, b.hi); pg.addColorStop(0.55, b.col); pg.addColorStop(1, b.col);
        ctx.fillStyle = pg;
        traceBotanicalPetal(ctx, f.shape === 'hydrangea' ? 'rose' : f.shape, b.len, b.wid, b.seed);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 0.7; ctx.stroke();
      }
      ctx.restore();
    }

    // 4. 花托与中心花蕊（向日葵直接使用高清实拍花盘，其它花在摘掉内瓣后露出天然花蕊！）
    const attachedCount = petals.filter(p => p.state === 'attached').length;
    const attachedInner = petals.filter(p => p.state === 'attached' && p.ring >= 1).length;
    if (attachedCount > 0 && f.shape !== 'sunflower' && attachedInner < 10) {
      ctx.save();
      const coreR = flowerR * 0.19;
      const cg = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, coreR);
      cg.addColorStop(0, f.colPollen); cg.addColorStop(0.65, f.coreCol); cg.addColorStop(1, f.colDark);
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(cx, cy, coreR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = f.colPollen;
      for (let i = 0; i < 18; i++) {
        const a = i * 2.39996, rr = Math.sqrt(i / 18) * (coreR * 0.82);
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 5. 逐瓣绘制真实「花瓣造型」实拍鲜花（未摘瓣时保留纯净完整真花轮廓，摘瓣后等大逐瓣自然分离！）
    if (im && im.complete && im.naturalWidth > 0) {
      const texR = flowerR * 1.16;
      if (attachedCount === petals.length && coreDmg === 0) {
        ctx.save();
        ctx.shadowColor = f.shadowCol;
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 5;
        ctx.drawImage(im, cx - texR, cy - texR, texR * 2, texR * 2);
        ctx.restore();
      } else {
        for (let r = 0; r <= 2; r++) {
          for (const p of petals) { if (p.state === 'attached' && p.ring === r) drawBotanicalPhotoPetal(ctx, im, p); }
        }
        // 向日葵中心高清葵花籽花盘：可被石杵重捣开裂、压缩形变直至彻底捣碎散成满钵葵花籽！
        if (f.shape === 'sunflower' && !coreCrushed) {
          ctx.save();
          const shrink = 1 - coreDmg * 0.24;
          const coreR = flowerR * 0.56 * shrink;
          ctx.translate(cx, cy);
          ctx.beginPath();
          const N = 18;
          for (let i = 0; i <= N; i++) {
            const a = (i / N) * Math.PI * 2;
            const jag = coreDmg > 0 ? (1 - Math.abs(Math.sin(a * 5 + 1.2)) * coreDmg * 0.16) : 1;
            const px = Math.cos(a) * coreR * jag;
            const py = Math.sin(a) * coreR * jag;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(im, -texR * shrink, -texR * shrink, texR * 2 * shrink, texR * 2 * shrink);
          // 花盘受重捣时浮现深色碎裂缝隙与金黄花蜜浸润
          if (coreCracks.length) {
            ctx.strokeStyle = 'rgba(255, 226, 128, 0.72)';
            ctx.lineWidth = 2.0;
            ctx.lineCap = 'round';
            for (const cr of coreCracks) {
              ctx.beginPath(); ctx.moveTo(cr.x0, cr.y0); ctx.lineTo(cr.x1, cr.y1); ctx.stroke();
            }
          }
          ctx.restore();
        }
      }
      for (const p of petals) { if (p.state === 'loose') drawBotanicalPhotoPetal(ctx, im, p); }
    }
    ctx.restore();

    // 6. 白玉石杵（支持重捣回弹纵深动画 + 沾染天然花汁！）
    if (tool === 'pestle') {
      const poundY = Math.sin(pestle.poundAnim * Math.PI) * 14;
      const poundScale = 1 - Math.sin(pestle.poundAnim * Math.PI) * 0.08;
      ctx.save(); ctx.translate(pestle.x, pestle.y + poundY); ctx.rotate(pestle.angle); ctx.scale(poundScale, poundScale);
      ctx.fillStyle = 'rgba(40, 28, 20, 0.24)'; ctx.beginPath(); ctx.ellipse(4, 12 - poundY * 0.4, 24, 14, 0, 0, Math.PI * 2); ctx.fill();
      const pg = ctx.createLinearGradient(-22, 0, 22, 0);
      pg.addColorStop(0, '#D8CFC6'); pg.addColorStop(0.35, '#FFFFFF'); pg.addColorStop(0.75, '#EAE2D8'); pg.addColorStop(1, '#B8ADA1');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.moveTo(-22, 4); ctx.quadraticCurveTo(-24, -18, -14, -108); ctx.arc(0, -108, 14, Math.PI, 0); ctx.quadraticCurveTo(24, -18, 22, 4); ctx.arc(0, 4, 22, 0, Math.PI); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.5; ctx.stroke();
      if (juices.length > 0) { ctx.fillStyle = f.juiceA; ctx.beginPath(); ctx.ellipse(0, 12, 18, 9, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
  }

  function onExit() {
    clearBurstTimers();
    press = null;
  }

  return {
    id: 'flower', name: '鲜花碾碎', FLOWERS,
    get hint() { return F().hint; },
    init(h) { host = h; FLOWERS.forEach(fl => loadImg(fl.imgId)); buildFlower(); },
    onExit,
    setModel, resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
  };
})();
