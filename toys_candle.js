/* 玩法 24 · 划火柴 & 香薰烛火助眠馆 (ToyCandle / candle_asmr)
 * 沉浸式夜间治愈流程：划动复古火柴盒砂纸 -> 硫磺火柴滋啦起焰 -> 移近点燃香薰蜡烛 ->
 * 4 种不同器皿材质与烛芯（竹片琥珀杯 / 双棉粗陶杯 / 十字大理石 / 竖棱水晶杯），
 * 尤其是宽竹片/木片烛芯持续「噼里啪啦」爆起金色小火星，吹灭后更有袅袅白烟舒缓助眠！
 */
const ToyCandle = (() => {
  const CANDLES = [
    {
      id: 'amber_bamboo', name: '🎋 竹片琥珀杯', wick: 'bamboo',
      scent: '琥珀雪松 · 宽竹片芯噼里啪啦爆火星',
      vessel: 'amber', waxA: '#F6E8CF', waxB: '#DFC7A0', poolCol: 'rgba(255, 222, 165, 0.56)',
      glowRGB: '255, 166, 68', sparkRate: 2.8, flameW: 22, flameH: 52,
    },
    {
      id: 'ceramic_cotton', name: '🕯️ 双棉粗陶杯', wick: 'cotton',
      scent: '奶霜白桃 · 双股编织棉芯静谧柔光',
      vessel: 'ceramic', waxA: '#FFF9EE', waxB: '#EDE1CE', poolCol: 'rgba(255, 244, 220, 0.50)',
      glowRGB: '255, 198, 118', sparkRate: 0.15, flameW: 13, flameH: 38, twin: true,
    },
    {
      id: 'marble_wood', name: '🪵 十字大理石', wick: 'crosswood',
      scent: '乌木沉香 · 十字厚木芯暖炉级噼啪',
      vessel: 'marble', waxA: '#3A3236', waxB: '#221C1F', poolCol: 'rgba(130, 92, 64, 0.44)',
      glowRGB: '255, 138, 52', sparkRate: 2.1, flameW: 24, flameH: 54,
    },
    {
      id: 'crystal_cedar', name: '💎 竖棱水晶杯', wick: 'cedar',
      scent: '海盐鼠尾草 · 雪松竹片芯清脆火星',
      vessel: 'crystal', waxA: '#E9F2EE', waxB: '#C7DBD4', poolCol: 'rgba(230, 248, 242, 0.52)',
      glowRGB: '255, 192, 108', sparkRate: 2.4, flameW: 20, flameH: 48,
    },
  ];

  // 确定性点彩与大理石纹理（零帧间闪烁）
  const SPECKS = Array.from({ length: 36 }, (_, i) => ({
    u: ((i * 37 + 11) % 90) / 100 - 0.45,
    v: ((i * 53 + 7) % 88) / 100,
    r: 0.8 + (i % 3) * 0.5,
  }));

  let host = null;
  let W = 390, H = 560;
  let candleIdx = 0;
  let clock = 0;

  // 交互状态：火柴 & 烛火
  let matchState = 'idle';   // 'idle' | 'striking' | 'lit' | 'movingToWick' | 'spent'
  let matchX = 110, matchY = 390;
  let matchAnimT = 0;
  let matchBurn = 0;         // 火柴杆焦黑消耗 0..1
  let draggingMatch = false;
  let dragPrevX = 0, dragPrevY = 0;
  let strikeDragAccum = 0;

  let candleLit = false;
  let meltPool = 0;          // 0..1 晶莹融化蜡池随燃烧缓缓扩大
  let flameWind = 0;         // 轻划或吹风带来的柔和焰苗摇曳
  let lightGlow = 0;         // 0..1 室内暖光亮度缓动
  let sparkCount = 0;

  let sparks = [];           // 金色火星粒子
  let smokeWisps = [];       // 吹灭后袅袅升起的治愈银白香烟
  let bokehDots = Array.from({ length: 14 }, (_, i) => ({
    x: ((i * 71 + 19) % 94 + 3) / 100,
    y: ((i * 43 + 11) % 44 + 8) / 100,
    r: 10 + (i % 5) * 7,
    ph: i * 1.3,
  }));

  const C = () => CANDLES[candleIdx];

  function getGeo() {
    const cx = W * 0.54;
    const cy = H * 0.52;
    const jarW = 148;
    const jarH = 162;
    const jarTopY = cy - jarH * 0.5;
    const wickX = cx;
    const wickY = jarTopY - 4;
    const boxX = Math.max(68, W * 0.20);
    const boxY = cy + 74;
    return { cx, cy, jarW, jarH, jarTopY, wickX, wickY, boxX, boxY };
  }

  function resetMatch() {
    const g = getGeo();
    matchState = 'idle';
    matchX = g.boxX + 4;
    matchY = g.boxY - 26;
    matchBurn = 0;
    strikeDragAccum = 0;
    draggingMatch = false;
  }

  function spawnSparks(x, y, count = 4, bright = false) {
    for (let i = 0; i < count; i++) {
      sparks.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * (bright ? 64 : 38) + flameWind * 18,
        vy: -(38 + Math.random() * (bright ? 92 : 64)),
        r: (bright ? 1.8 : 1.2) + Math.random() * 1.5,
        life: 1,
        decay: 1.0 + Math.random() * 0.9,
      });
    }
    if (sparks.length > 56) sparks.splice(0, sparks.length - 56);
  }

  function spawnSmoke(x, y, count = 16) {
    for (let i = 0; i < count; i++) {
      smokeWisps.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y - i * 4,
        vx: (Math.random() - 0.5) * 8,
        vy: -(24 + Math.random() * 16),
        r: 4 + i * 0.65,
        ph: Math.random() * Math.PI * 2,
        life: 1,
        delay: i * 0.045,
      });
    }
  }

  function igniteMatch() {
    if (matchState === 'lit') return;
    const g = getGeo();
    matchState = 'lit';
    matchBurn = 0.04;
    matchX = g.boxX + 26;
    matchY = g.boxY - 38;
    ASMR.matchStrike(-0.25);
    spawnSparks(matchX + 26, matchY - 16, 12, true);
    if (host) {
      host.shake(1.1);
      host.addScore(4, matchX + 18, matchY - 36, '嚓——火柴点亮! 🔥', '#FF9F43');
      host.refreshUI();
    }
  }

  function igniteCandle() {
    if (candleLit) return;
    const c = C();
    const g = getGeo();
    candleLit = true;
    matchState = 'spent';
    ASMR.candleLight(c.wick, 0);
    ASMR.candleLoopStart(c.wick);
    if (c.wick !== 'cotton') spawnSparks(g.wickX, g.wickY - 8, 9, true);
    if (host) {
      host.addScore(10, g.wickX, g.wickY - 58, c.wick === 'cotton' ? '🕯️ 柔暖烛火已点亮' : '🎋 竹芯噼啪起火星!', '#FBBF24');
      host.toast(`已点燃「${c.name}」· ${c.scent}`);
      host.refreshUI();
    }
  }

  function blowOutCandle() {
    if (!candleLit) return;
    const g = getGeo();
    candleLit = false;
    ASMR.candleLoopStop();
    ASMR.candleBlow(0);
    flameWind = 2.4;
    spawnSmoke(g.wickX, g.wickY - 6, 22);
    resetMatch();
    if (host) {
      host.addScore(5, g.wickX, g.wickY - 52, '💨 吹灭烛火 · 袅袅香烟', '#CBD5E1');
      host.refreshUI();
    }
  }

  function init(h) {
    host = h;
    candleLit = false;
    meltPool = 0;
    lightGlow = 0;
    sparks = [];
    smokeWisps = [];
    resetMatch();
  }

  function resize(w, h) {
    W = w; H = h;
    if (matchState === 'idle') resetMatch();
  }

  function onEnter() {
    if (candleLit) ASMR.candleLoopStart(C().wick);
  }

  function onExit() {
    draggingMatch = false;
    ASMR.candleLoopStop();
  }

  function onDown(x, y) {
    dragPrevX = x; dragPrevY = y;
    const g = getGeo();
    if (!candleLit) {
      // 点击或按住火柴/火柴盒附近开始划火柴或拖动火柴
      if (matchState === 'idle' && Math.hypot(x - g.boxX, y - g.boxY) < 76) {
        draggingMatch = true;
        strikeDragAccum = 0;
        return;
      }
      if (matchState === 'lit') {
        draggingMatch = true;
        matchX = x - 18;
        matchY = y + 12;
        if (Math.hypot(x - g.wickX, y - g.wickY) < 52) igniteCandle();
        return;
      }
      // 直接点未点燃的烛芯：若火柴未亮则先自动划燃火柴并飞过去点燃！
      if (Math.hypot(x - g.wickX, y - g.wickY) < 72) {
        matchState = 'striking';
        matchAnimT = 0;
        return;
      }
    } else {
      // 烛火已点燃：点烛芯爆出一串治愈火星与竹片噼啪！
      if (Math.hypot(x - g.wickX, y - (g.wickY + 20)) < 85) {
        const c = C();
        sparkCount++;
        ASMR.candleSpark(c.wick, (x - g.wickX) / 140, 1.25);
        spawnSparks(g.wickX, g.wickY - 6, c.wick === 'cotton' ? 2 : 7, true);
        flameWind += (Math.random() - 0.5) * 1.4;
        if (host) {
          host.addScore(3, g.wickX, g.wickY - 56, c.wick === 'cotton' ? '🕯️ 柔焰摇曳~' : '✨ 噼啪火星!', '#FBBF24');
          host.refreshUI();
        }
      }
    }
  }

  function onMove(x, y) {
    const dx = x - dragPrevX, dy = y - dragPrevY;
    const spd = Math.hypot(dx, dy);
    dragPrevX = x; dragPrevY = y;
    const g = getGeo();

    if (draggingMatch && matchState === 'idle') {
      matchX = x; matchY = y;
      strikeDragAccum += spd;
      if (strikeDragAccum > 38) {
        igniteMatch();
      }
      return;
    }
    if (draggingMatch && matchState === 'lit') {
      matchX = x - 20;
      matchY = y + 14;
      const tipX = matchX + 32, tipY = matchY - 18;
      if (Math.hypot(tipX - g.wickX, tipY - g.wickY) < 42) {
        draggingMatch = false;
        igniteCandle();
      }
      return;
    }
    if (candleLit && spd > 2) {
      // 划过烛火轻风拂动火焰
      flameWind = Math.max(-2.6, Math.min(2.6, flameWind + dx * 0.045));
    }
  }

  function onUp() {
    if (draggingMatch && matchState === 'idle' && strikeDragAccum < 38) {
      // 轻点火柴盒也贴心自动划燃火柴！
      matchState = 'striking';
      matchAnimT = 0;
    }
    draggingMatch = false;
  }

  function update(dt) {
    clock += dt;
    const c = C();
    const g = getGeo();

    // 1. 一键划火柴动画 -> 点燃火柴
    if (matchState === 'striking') {
      matchAnimT += dt;
      const p = Math.min(1, matchAnimT / 0.34);
      matchX = g.boxX - 28 + p * 64;
      matchY = g.boxY - 22 - Math.sin(p * Math.PI) * 10;
      if (p >= 1) igniteMatch();
    } else if (matchState === 'movingToWick') {
      matchAnimT += dt;
      const p = Math.min(1, matchAnimT / 0.42);
      const ease = 1 - Math.pow(1 - p, 3);
      matchX += ((g.wickX - 30) - matchX) * Math.min(1, dt * 10 + ease * 0.25);
      matchY += ((g.wickY + 14) - matchY) * Math.min(1, dt * 10 + ease * 0.25);
      if (p >= 1) igniteCandle();
    }

    if (matchState === 'lit') {
      matchBurn = Math.min(1, matchBurn + dt * 0.045);
      if (Math.random() < dt * 3.5) spawnSparks(matchX + 32, matchY - 18, 1, false);
    }

    // 2. 烛火燃烧氛围：融化蜡池缓缓扩大 + 竹片/木芯自动爆起金色小火星！
    const targetGlow = candleLit ? 1 : (matchState === 'lit' || matchState === 'movingToWick' ? 0.48 : 0);
    lightGlow += (targetGlow - lightGlow) * Math.min(1, dt * 4.5);
    flameWind *= Math.pow(0.06, dt);

    if (candleLit) {
      meltPool = Math.min(1, meltPool + dt * 0.028);
      if (Math.random() < dt * c.sparkRate) {
        sparkCount++;
        spawnSparks(g.wickX + (Math.random() - 0.5) * 10, g.wickY - 4, 1 + (Math.random() < 0.35 ? 1 : 0), false);
      }
    }

    // 3. 火星与熄灭香烟粒子更新
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += (s.vx + Math.sin(clock * 8 + i) * 14) * dt;
      s.y += s.vy * dt;
      s.vy += 42 * dt;
      s.life -= dt * s.decay;
      if (s.life <= 0) sparks.splice(i, 1);
    }
    for (let i = smokeWisps.length - 1; i >= 0; i--) {
      const sm = smokeWisps[i];
      if (sm.delay > 0) { sm.delay -= dt; continue; }
      sm.x += (sm.vx + Math.sin(clock * 2.2 + sm.ph) * 18) * dt;
      sm.y += sm.vy * dt;
      sm.r += dt * 7.5;
      sm.life -= dt * 0.34;
      if (sm.life <= 0) smokeWisps.splice(i, 1);
    }
  }

  // ---------- 电影级多层次发光真实烛火焰苗（additive 光晕 + 蓝氧焰根 + 半透明橙金外焰 + 炽白焰芯！） ----------
  function drawFlame(ctx, x, y, w, h, sway, intensity = 1) {
    const fl = 0.94 + Math.sin(clock * 14 + x) * 0.045 + Math.sin(clock * 23 + y) * 0.025;
    const fw = w * fl * intensity;
    const fh = h * fl * intensity;
    const tipX = sway * 16 + Math.sin(clock * 7.2 + x) * 2.8 + Math.sin(clock * 13.5) * 1.1;

    ctx.save();
    ctx.translate(x, y);

    // 1. 电影级 Additive 空气热光辉（柔和双层呼吸漫射，真实照亮周围空气！）
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const bigGlow = ctx.createRadialGradient(tipX * 0.25, -fh * 0.45, 2, 0, -fh * 0.4, fh * 2.4);
    bigGlow.addColorStop(0.00, 'rgba(255, 186, 82, 0.34)');
    bigGlow.addColorStop(0.32, 'rgba(255, 128, 38, 0.14)');
    bigGlow.addColorStop(0.68, 'rgba(220, 82, 18, 0.04)');
    bigGlow.addColorStop(1.00, 'rgba(255, 100, 20, 0)');
    ctx.fillStyle = bigGlow;
    ctx.beginPath(); ctx.arc(0, -fh * 0.45, fh * 2.4, 0, Math.PI * 2); ctx.fill();

    // 紧贴焰体的高亮度炽金光晕
    const coreGlow = ctx.createRadialGradient(tipX * 0.2, -fh * 0.36, 1, 0, -fh * 0.36, fh * 0.92);
    coreGlow.addColorStop(0.00, 'rgba(255, 232, 160, 0.56)');
    coreGlow.addColorStop(0.50, 'rgba(255, 152, 48, 0.22)');
    coreGlow.addColorStop(1.00, 'rgba(255, 110, 20, 0)');
    ctx.fillStyle = coreGlow;
    ctx.beginPath(); ctx.arc(0, -fh * 0.36, fh * 0.92, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 2. 半透明琥珀金橙主外焰（自然拉长摇曳水滴轮廓）
    const outerG = ctx.createLinearGradient(0, 4, tipX, -fh * 1.06);
    outerG.addColorStop(0.00, 'rgba(72, 138, 255, 0.72)');
    outerG.addColorStop(0.14, 'rgba(255, 130, 32, 0.92)');
    outerG.addColorStop(0.48, 'rgba(255, 198, 72, 0.96)');
    outerG.addColorStop(0.84, 'rgba(255, 238, 170, 0.72)');
    outerG.addColorStop(1.00, 'rgba(255, 248, 215, 0.05)');
    ctx.fillStyle = outerG;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(-fw * 0.94, -fh * 0.14, -fw * 0.68, -fh * 0.68, tipX, -fh * 1.06);
    ctx.bezierCurveTo(fw * 0.68, -fh * 0.68, fw * 0.94, -fh * 0.14, 0, 4);
    ctx.closePath();
    ctx.fill();

    // 3. 中层亮金内焰 + 底部半透明幽蓝氧焰碗
    const midG = ctx.createLinearGradient(0, 1, tipX * 0.62, -fh * 0.80);
    midG.addColorStop(0.00, 'rgba(130, 198, 255, 0.52)');
    midG.addColorStop(0.22, 'rgba(255, 224, 128, 0.94)');
    midG.addColorStop(0.75, 'rgba(255, 248, 210, 0.92)');
    midG.addColorStop(1.00, 'rgba(255, 232, 140, 0)');
    ctx.fillStyle = midG;
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.bezierCurveTo(-fw * 0.56, -fh * 0.16, -fw * 0.40, -fh * 0.56, tipX * 0.62, -fh * 0.80);
    ctx.bezierCurveTo(fw * 0.40, -fh * 0.56, fw * 0.56, -fh * 0.16, 0, 1);
    ctx.closePath();
    ctx.fill();

    // 4. 炽白高光核心（真实烛火最耀眼处）
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const whiteG = ctx.createRadialGradient(tipX * 0.18, -fh * 0.30, 0.5, tipX * 0.2, -fh * 0.30, fw * 0.44);
    whiteG.addColorStop(0, 'rgba(255, 255, 252, 0.98)');
    whiteG.addColorStop(0.55, 'rgba(255, 244, 200, 0.65)');
    whiteG.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = whiteG;
    ctx.beginPath();
    ctx.ellipse(tipX * 0.22, -fh * 0.30, fw * 0.32, fh * 0.26, sway * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 5. 烛芯根部幽蓝微透明氧环（微距摄影灵魂！）
    ctx.strokeStyle = 'rgba(110, 184, 255, 0.55)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, -1, fw * 0.42, 0.22, Math.PI - 0.22);
    ctx.stroke();

    ctx.restore();
  }

  // ---------- 绘制精致 3D 复古牛皮纸火柴盒 + 白杨木火柴 ----------
  function drawMatchboxAndStick(ctx, g) {
    const bx = g.boxX, by = g.boxY;

    // 1. 立体复古英伦火柴盒（厚纸抽屉 + 4 根精致红头木火柴 + 粗粝红磷磨砂面 + 烫金复古花框！）
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-0.18);

    // 柔和落地投影（随烛光照亮带微暖边缘）
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.beginPath(); ctx.roundRect(-45, -15, 96, 54, 7); ctx.fill();

    // 拉开的复古米白牛皮内盒抽屉 + 4 根排布整齐的小红头火柴
    const trayG = ctx.createLinearGradient(24, -17, 48, 22);
    trayG.addColorStop(0, '#D4BA92'); trayG.addColorStop(0.5, '#EFE0C4'); trayG.addColorStop(1, '#B39468');
    ctx.fillStyle = trayG;
    ctx.beginPath(); ctx.roundRect(24, -16, 24, 38, 2); ctx.fill();
    ctx.strokeStyle = '#8C6E48'; ctx.lineWidth = 0.9; ctx.stroke();
    // 内盒凹影
    ctx.fillStyle = 'rgba(42, 24, 12, 0.35)';
    ctx.fillRect(26, -13, 19, 32);
    for (let i = 0; i < 4; i++) {
      const my = -9.5 + i * 7.8;
      ctx.fillStyle = '#E8CCA0'; ctx.fillRect(26, my - 1.5, 13, 3.0);
      const mhG = ctx.createRadialGradient(40, my - 0.8, 0.5, 40.5, my, 4.2);
      mhG.addColorStop(0, '#EF4444'); mhG.addColorStop(0.65, '#991B1B'); mhG.addColorStop(1, '#450A0A');
      ctx.fillStyle = mhG;
      ctx.beginPath(); ctx.ellipse(40.5, my, 4.2, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 顶部 3D 粗粝深赤褐红磷擦火砂纸侧边（带高光砂粒颗粒！）
    const strG = ctx.createLinearGradient(-46, -28, 30, -19);
    strG.addColorStop(0, '#541E18'); strG.addColorStop(0.5, '#7C2E24'); strG.addColorStop(1, '#481712');
    ctx.fillStyle = strG;
    ctx.beginPath();
    ctx.moveTo(-42, -27); ctx.lineTo(32, -27); ctx.lineTo(30, -19); ctx.lineTo(-46, -19); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 206, 180, 0.34)';
    for (let sx = -40; sx < 28; sx += 4.2) {
      ctx.fillRect(sx, -25.5 + ((sx * 3) % 3), 1.8, 1.6);
    }

    // 墨绿烫金复古牛皮纸盒盖（随烛光受光呈现立体明暗渐变！）
    const boxG = ctx.createLinearGradient(-46, -20, 32, 26);
    boxG.addColorStop(0.00, lightGlow > 0.2 ? '#455948' : '#313F34');
    boxG.addColorStop(0.45, '#253228');
    boxG.addColorStop(1.00, '#141C16');
    ctx.fillStyle = boxG;
    ctx.beginPath(); ctx.roundRect(-46, -19, 76, 44, 3); ctx.fill();
    // 盒盖右侧立体纸板折厚边
    ctx.fillStyle = '#0D130E';
    ctx.fillRect(28, -19, 2.5, 44);
    // 精致双层烫金装饰框 + 极简星星火苗徽记
    ctx.strokeStyle = `rgba(232, 198, 128, ${0.52 + lightGlow * 0.28})`; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.roundRect(-40, -13, 64, 32, 2); ctx.stroke();
    ctx.strokeStyle = `rgba(232, 198, 128, ${0.28 + lightGlow * 0.16})`; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.roundRect(-37, -10, 58, 26, 1.5); ctx.stroke();
    // 复古烫金小星芒图腾
    ctx.strokeStyle = `rgba(242, 210, 142, ${0.65 + lightGlow * 0.25})`; ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-8, -5); ctx.lineTo(-8, 11);
    ctx.moveTo(-16, 3); ctx.lineTo(0, 3);
    ctx.moveTo(-13, -2); ctx.lineTo(-3, 8);
    ctx.moveTo(-3, -2); ctx.lineTo(-13, 8);
    ctx.stroke();
    ctx.restore();

    // 2. 3D 细长白杨木火柴杆（未燃/燃着时绘制）
    if (matchState !== 'spent') {
      ctx.save();
      ctx.translate(matchX, matchY);
      ctx.rotate(-0.52);
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.fillRect(-44, 7, 82, 4.5);
      const stemG = ctx.createLinearGradient(0, -3, 0, 3);
      stemG.addColorStop(0, '#F8E6C6'); stemG.addColorStop(0.55, '#D8B682'); stemG.addColorStop(1, '#8E6A3A');
      ctx.fillStyle = stemG;
      ctx.fillRect(-48, -2.5, 80, 5.0);
      if (matchBurn > 0.02) {
        const burnL = 10 + matchBurn * 16;
        ctx.fillStyle = '#181210';
        ctx.fillRect(32 - burnL, -2.5, burnL, 5.0);
      }
      const hdG = ctx.createRadialGradient(34, -1.5, 0.8, 35, 0, 7);
      hdG.addColorStop(0, matchState === 'lit' ? '#FFB84D' : '#EF4444');
      hdG.addColorStop(0.55, matchState === 'lit' ? '#9A3412' : '#B91C1C');
      hdG.addColorStop(1, '#2B100A');
      ctx.fillStyle = hdG;
      ctx.beginPath(); ctx.ellipse(35, 0, 6.8, 4.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      if (matchState === 'lit' || matchState === 'movingToWick') {
        const fx = matchX + Math.cos(-0.52) * 35;
        const fy = matchY + Math.sin(-0.52) * 35 - 2;
        drawFlame(ctx, fx, fy, 11, 29, flameWind * 0.4, 0.95);
      }
    }
  }

  function draw(ctx) {
    const c = C();
    const g = getGeo();
    const { cx, cy, jarW, jarH, jarTopY, wickX, wickY } = g;
    const tableY = cy + jarH * 0.34;
    const jarBotY = jarTopY + jarH;

    // 1. 电影级深夜卧室氛围背景 + 漆面深胡桃木床头柜台面（带真实细腻木纹！）
    const wallG = ctx.createLinearGradient(0, 0, 0, tableY);
    wallG.addColorStop(0, '#0E0B0A');
    wallG.addColorStop(0.65, '#191310');
    wallG.addColorStop(1, '#241A15');
    ctx.fillStyle = wallG;
    ctx.fillRect(0, -24, W, tableY + 26);

    const deskG = ctx.createLinearGradient(0, tableY, 0, H);
    deskG.addColorStop(0.00, '#2C1E16');
    deskG.addColorStop(0.18, '#231711');
    deskG.addColorStop(0.62, '#170F0B');
    deskG.addColorStop(1.00, '#0D0907');
    ctx.fillStyle = deskG;
    ctx.fillRect(0, tableY, W, H + 84 - tableY);
    // 胡桃木桌面细腻水平木纹 + 桌沿微弱受光脊线
    ctx.strokeStyle = `rgba(${c.glowRGB}, ${(0.06 + lightGlow * 0.14).toFixed(3)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, tableY); ctx.lineTo(W, tableY); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 220, 180, 0.032)';
    ctx.lineWidth = 1;
    for (let wy = tableY + 12; wy < H; wy += 11) {
      ctx.beginPath();
      ctx.moveTo(0, wy);
      ctx.bezierCurveTo(W * 0.35, wy + Math.sin(wy) * 2.5, W * 0.7, wy - Math.cos(wy) * 2.5, W, wy);
      ctx.stroke();
    }

    // 远景柔焦渐变散景光斑（彻底告别生硬实心圆，呈现单反大光圈虚化散景！）
    for (const bk of bokehDots) {
      const al = (0.04 + lightGlow * 0.16) * (0.75 + Math.sin(clock * 1.2 + bk.ph) * 0.25);
      const bx = bk.x * W, by = bk.y * H;
      const bkg = ctx.createRadialGradient(bx, by, 1, bx, by, bk.r * 1.45);
      bkg.addColorStop(0, `rgba(${c.glowRGB}, ${(al * 0.9).toFixed(3)})`);
      bkg.addColorStop(0.55, `rgba(${c.glowRGB}, ${(al * 0.35).toFixed(3)})`);
      bkg.addColorStop(1, `rgba(${c.glowRGB}, 0)`);
      ctx.fillStyle = bkg;
      ctx.beginPath(); ctx.arc(bx, by, bk.r * 1.45, 0, Math.PI * 2); ctx.fill();
    }

    // 烛火照亮整片夜色墙面与木台的大范围柔和呼吸光场
    if (lightGlow > 0.01) {
      const pulse = 1 + Math.sin(clock * 9) * 0.024 + Math.sin(clock * 17) * 0.014;
      const roomG = ctx.createRadialGradient(wickX, wickY - 14, 10, wickX, wickY + 10, 310 * pulse);
      roomG.addColorStop(0.00, `rgba(${c.glowRGB}, ${(0.48 * lightGlow).toFixed(3)})`);
      roomG.addColorStop(0.36, `rgba(${c.glowRGB}, ${(0.20 * lightGlow).toFixed(3)})`);
      roomG.addColorStop(0.72, `rgba(${c.glowRGB}, ${(0.06 * lightGlow).toFixed(3)})`);
      roomG.addColorStop(1.00, `rgba(${c.glowRGB}, 0)`);
      ctx.fillStyle = roomG;
      ctx.fillRect(0, -24, W, H + 104);
    }

    // 顶部状态浮胶囊
    ctx.save();
    const statusTxt = candleLit
      ? `${c.name} · ${c.wick === 'cotton' ? '静谧助眠中' : `噼啪火星 ${sparkCount} 声`}`
      : (matchState === 'lit' ? '拖火柴点亮烛芯 🕯️' : '划燃火柴点燃香薰蜡烛');
    ctx.font = '700 11.5px -apple-system, "PingFang SC", sans-serif';
    const tw = ctx.measureText(statusTxt).width + 28;
    ctx.fillStyle = 'rgba(28, 20, 16, 0.78)';
    ctx.beginPath(); ctx.roundRect(W * 0.5 - tw * 0.5, 96, tw, 28, 14); ctx.fill();
    ctx.strokeStyle = `rgba(${c.glowRGB}, ${candleLit ? 0.58 : 0.25})`; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#F7EFE6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(statusTxt, W * 0.5, 110);
    ctx.restore();

    // 2. 精致立体拉丝黄铜 / 洞石烛托盘 + 胡桃木桌面光泽倒影！
    const coasterY = jarBotY - 2;
    // 桌面环境折射光斑（水晶杯/琥珀杯带精致星芒焦散！）
    if (lightGlow > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const tblG = ctx.createRadialGradient(cx, coasterY + 12, 12, cx, coasterY + 14, c.vessel === 'crystal' ? 175 : 138);
      tblG.addColorStop(0, `rgba(${c.glowRGB}, ${(0.26 * lightGlow).toFixed(3)})`);
      tblG.addColorStop(0.55, `rgba(${c.glowRGB}, ${(0.09 * lightGlow).toFixed(3)})`);
      tblG.addColorStop(1, `rgba(${c.glowRGB}, 0)`);
      ctx.fillStyle = tblG;
      ctx.beginPath(); ctx.ellipse(cx, coasterY + 14, 172, 46, 0, 0, Math.PI * 2); ctx.fill();
      if (c.vessel === 'crystal' || c.vessel === 'amber') {
        // 水晶/琥珀玻璃在桌面投射出的放射焦散光缕
        for (let r = 0; r < 10; r++) {
          const a = (r / 10) * Math.PI * 2 + clock * 0.08;
          ctx.strokeStyle = `rgba(${c.glowRGB}, ${(0.12 * lightGlow).toFixed(3)})`;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * 68, coasterY + 6 + Math.sin(a) * 16);
          ctx.lineTo(cx + Math.cos(a) * 142, coasterY + 10 + Math.sin(a) * 34);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 烛托盘接触影 + 立体金属拉丝黄铜托盘（瞬间提升高定仪式感！）
    ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
    ctx.beginPath(); ctx.ellipse(cx, coasterY + 12, jarW * 0.67, 24, 0, 0, Math.PI * 2); ctx.fill();
    // 托盘侧厚边
    const trayEdgeG = ctx.createLinearGradient(cx - jarW * 0.64, coasterY, cx + jarW * 0.64, coasterY);
    trayEdgeG.addColorStop(0, '#3D2A10'); trayEdgeG.addColorStop(0.32, '#B5893C'); trayEdgeG.addColorStop(0.65, '#7A5620'); trayEdgeG.addColorStop(1, '#2A1B08');
    ctx.fillStyle = trayEdgeG;
    ctx.beginPath(); ctx.ellipse(cx, coasterY + 7, jarW * 0.64, 22, 0, 0, Math.PI * 2); ctx.fill();
    // 托盘镜面顶盘
    const trayTopG = ctx.createRadialGradient(cx - 24, coasterY - 4, 6, cx, coasterY + 2, jarW * 0.66);
    trayTopG.addColorStop(0, lightGlow > 0.2 ? '#D9AF5E' : '#8A6A38');
    trayTopG.addColorStop(0.55, '#5E441F');
    trayTopG.addColorStop(1, '#2B1D0B');
    ctx.fillStyle = trayTopG;
    ctx.beginPath(); ctx.ellipse(cx, coasterY + 2, jarW * 0.64, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(255, 228, 162, ${(0.28 + lightGlow * 0.34).toFixed(3)})`; ctx.lineWidth = 1.2; ctx.stroke();
    // 烛杯落在托盘上的深邃接触影
    ctx.fillStyle = 'rgba(0, 0, 0, 0.54)';
    ctx.beginPath(); ctx.ellipse(cx, coasterY + 1, jarW * 0.52, 16, 0, 0, Math.PI * 2); ctx.fill();

    // 3. 真正 3D 圆柱形香薰蜡烛杯体（顶部完美圆弧杯口 + 底部立体椭圆弧底，彻底消除旧版平顶直角穿帮！）
    const jx = cx - jarW * 0.5, jy = jarTopY;
    const rimRy = 21;
    const botRy = 17;
    const cylTopY = jy + rimRy * 0.25;
    const cylBotY = jarBotY - botRy;

    const traceCylinderBody = () => {
      ctx.beginPath();
      ctx.moveTo(jx, cylTopY);
      ctx.ellipse(cx, cylTopY, jarW * 0.5, rimRy, 0, Math.PI, Math.PI * 2, false);
      ctx.lineTo(jx + jarW, cylBotY);
      ctx.ellipse(cx, cylBotY, jarW * 0.5, botRy, 0, 0, Math.PI, false);
      ctx.closePath();
    };

    ctx.save();
    traceCylinderBody();

    if (c.vessel === 'amber') {
      // 琥珀玻璃罐：点亮后由内而外透出蜂蜜琥珀暖光 + 厚底折射金环！
      const ag = ctx.createLinearGradient(jx, jy, jx + jarW, jy);
      ag.addColorStop(0.00, candleLit ? '#6E3208' : '#361906');
      ag.addColorStop(0.22, candleLit ? '#D8781E' : '#6A3612');
      ag.addColorStop(0.46, candleLit ? '#F4A238' : '#82461A');
      ag.addColorStop(0.76, candleLit ? '#9A460E' : '#4C240B');
      ag.addColorStop(1.00, '#240E04');
      ctx.fillStyle = ag; ctx.fill();
    } else if (c.vessel === 'ceramic') {
      // 磨砂粗陶杯：圆柱明暗受光 + 底部素烧赤陶露胎脚圈！
      const cg = ctx.createLinearGradient(jx, jy, jx + jarW, jy);
      cg.addColorStop(0.00, '#8A7B6A');
      cg.addColorStop(0.26, '#EFE6D8');
      cg.addColorStop(0.48, '#FAF5EC');
      cg.addColorStop(0.78, '#CFC1AE');
      cg.addColorStop(1.00, '#6B5E4E');
      ctx.fillStyle = cg; ctx.fill();
    } else if (c.vessel === 'marble') {
      // 奢华黑金根大理石：深邃玄黑石材柱体受光（带右侧冷环境反光 + 顶部烛火暖晕！）
      const mg = ctx.createLinearGradient(jx, jy, jx + jarW, jy);
      mg.addColorStop(0.00, '#141317');
      mg.addColorStop(0.22, '#2E2B33');
      mg.addColorStop(0.44, '#1F1D23');
      mg.addColorStop(0.78, '#121015');
      mg.addColorStop(1.00, '#242129');
      ctx.fillStyle = mg; ctx.fill();
    } else {
      // 透明竖棱水晶杯
      const crG = ctx.createLinearGradient(jx, jy, jx + jarW, jy);
      crG.addColorStop(0.00, 'rgba(155, 178, 192, 0.56)');
      crG.addColorStop(0.28, 'rgba(244, 252, 255, 0.78)');
      crG.addColorStop(0.68, 'rgba(186, 212, 222, 0.62)');
      crG.addColorStop(1.00, 'rgba(108, 132, 146, 0.56)');
      ctx.fillStyle = crG; ctx.fill();
    }

    ctx.save();
    ctx.clip();

    // 各材质写实微观纹理层
    if (c.vessel === 'amber') {
      // 内部透光暖心 + 厚实重底玻璃琥珀反光层！
      if (lightGlow > 0.04) {
        const innerGlow = ctx.createRadialGradient(cx, cylTopY + 34, 8, cx, cylTopY + 58, 108);
        innerGlow.addColorStop(0, `rgba(255, 228, 138, ${(0.82 * lightGlow).toFixed(3)})`);
        innerGlow.addColorStop(0.55, `rgba(255, 142, 34, ${(0.34 * lightGlow).toFixed(3)})`);
        innerGlow.addColorStop(1, 'rgba(255, 120, 20, 0)');
        ctx.fillStyle = innerGlow; ctx.fillRect(jx, jy, jarW, jarH);
      }
      // 玻璃厚底亮金折射带
      const baseG = ctx.createLinearGradient(jx, cylBotY - 16, jx, jarBotY + 4);
      baseG.addColorStop(0, 'rgba(40, 14, 4, 0)');
      baseG.addColorStop(0.5, `rgba(255, 190, 92, ${(0.18 + lightGlow * 0.34).toFixed(3)})`);
      baseG.addColorStop(1, 'rgba(25, 10, 2, 0.72)');
      ctx.fillStyle = baseG;
      ctx.fillRect(jx, cylBotY - 16, jarW, 38);
    } else if (c.vessel === 'ceramic') {
      // 细腻拉坯水平手工车纹 + 天然铁点斑 + 底部赤陶露胎底边
      ctx.strokeStyle = 'rgba(116, 96, 74, 0.09)'; ctx.lineWidth = 1.1;
      for (let ry = cylTopY + 18; ry < cylBotY; ry += 7) {
        ctx.beginPath(); ctx.moveTo(jx, ry); ctx.quadraticCurveTo(cx, ry + 5, jx + jarW, ry); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(92, 72, 54, 0.30)';
      for (const sp of SPECKS) {
        ctx.beginPath(); ctx.arc(cx + sp.u * jarW, cylTopY + sp.v * jarH, sp.r, 0, Math.PI * 2); ctx.fill();
      }
      // 底部自然未施釉赤陶脚圈
      const footG = ctx.createLinearGradient(jx, cylBotY - 8, jx + jarW, cylBotY - 8);
      footG.addColorStop(0, '#784E32'); footG.addColorStop(0.45, '#BA8660'); footG.addColorStop(1, '#58361E');
      ctx.fillStyle = footG;
      ctx.fillRect(jx, cylBotY - 6, jarW, 30);
    } else if (c.vessel === 'marble') {
      // 真实黑金根大理石：柔和云雾灰白矿云 + 多分支不规则断折自然金脉（彻底告别交叉两条直线！）
      const cloud1 = ctx.createRadialGradient(jx + 34, cylTopY + 56, 4, jx + 34, cylTopY + 56, 54);
      cloud1.addColorStop(0, 'rgba(160, 152, 168, 0.14)'); cloud1.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cloud1; ctx.fillRect(jx, jy, jarW, jarH);
      const cloud2 = ctx.createRadialGradient(jx + jarW - 28, cylTopY + 112, 4, jx + jarW - 28, cylTopY + 112, 48);
      cloud2.addColorStop(0, 'rgba(218, 176, 102, 0.12)'); cloud2.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cloud2; ctx.fillRect(jx, jy, jarW, jarH);

      // 主金脉与细腻分支（自然矿裂折曲）
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(232, 188, 104, 0.48)'; ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(jx + 6, cylTopY + 24);
      ctx.bezierCurveTo(jx + 38, cylTopY + 42, cx - 8, cylTopY + 66, cx + 18, cylTopY + 96);
      ctx.bezierCurveTo(cx + 38, cylTopY + 118, jx + jarW - 20, cylTopY + 126, jx + jarW + 2, cylTopY + 144);
      ctx.stroke();
      // 细白石英伴生脉 + 次级分叉金丝
      ctx.strokeStyle = 'rgba(246, 232, 206, 0.28)'; ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(jx + 42, cylTopY + 46);
      ctx.quadraticCurveTo(jx + 22, cylTopY + 86, jx + 12, cylTopY + 132);
      ctx.moveTo(cx + 12, cylTopY + 92);
      ctx.quadraticCurveTo(cx + 42, cylTopY + 72, jx + jarW - 4, cylTopY + 44);
      ctx.moveTo(jx + 18, cylBotY - 12);
      ctx.quadraticCurveTo(cx, cylBotY - 26, jx + jarW - 22, cylTopY + 112);
      ctx.stroke();
    } else if (c.vessel === 'crystal') {
      // 水晶杯内乳白香薰蜡体 + 12 道立体切面竖棱折光！
      const innerWaxG = ctx.createLinearGradient(jx + 10, jy, jx + jarW - 10, jy);
      innerWaxG.addColorStop(0, '#B5C8C0'); innerWaxG.addColorStop(0.45, '#F3FAF6'); innerWaxG.addColorStop(1, '#98AFA6');
      ctx.fillStyle = innerWaxG;
      ctx.fillRect(jx + 9, cylTopY + 16, jarW - 18, jarH - 42);
      if (lightGlow > 0.04) {
        const cg2 = ctx.createRadialGradient(cx, cylTopY + 28, 6, cx, cylTopY + 44, 78);
        cg2.addColorStop(0, `rgba(255, 224, 150, ${(0.58 * lightGlow).toFixed(3)})`);
        cg2.addColorStop(1, 'rgba(255, 210, 120, 0)');
        ctx.fillStyle = cg2; ctx.fillRect(jx, jy, jarW, jarH);
      }
      for (let rx = jx + 8; rx < jx + jarW - 6; rx += 12) {
        const fluteG = ctx.createLinearGradient(rx, 0, rx + 11, 0);
        fluteG.addColorStop(0.0, 'rgba(255, 255, 255, 0.36)');
        fluteG.addColorStop(0.35, 'rgba(255, 255, 255, 0.06)');
        fluteG.addColorStop(0.75, 'rgba(54, 78, 92, 0.24)');
        fluteG.addColorStop(1.0, 'rgba(255, 255, 255, 0.22)');
        ctx.fillStyle = fluteG;
        ctx.fillRect(rx, cylTopY, 11, jarH);
      }
    }

    // 顶部烛火投射在杯体上半身的真实暖色渐变溢光
    if (lightGlow > 0.05) {
      const topWarm = ctx.createLinearGradient(cx, cylTopY, cx, cylTopY + 76);
      topWarm.addColorStop(0, `rgba(${c.glowRGB}, ${(0.28 * lightGlow).toFixed(3)})`);
      topWarm.addColorStop(1, `rgba(${c.glowRGB}, 0)`);
      ctx.fillStyle = topWarm;
      ctx.fillRect(jx, cylTopY, jarW, 76);
    }

    // 高定沙龙无字烫金压纹贴标（带随圆柱弯曲的左右暗角受光！）
    if (c.vessel === 'amber' || c.vessel === 'marble') {
      const lw = 86, lh = 56, lx = cx - lw * 0.5, ly = cylTopY + 48;
      const lblG = ctx.createLinearGradient(lx, ly, lx + lw, ly);
      if (c.vessel === 'amber') {
        lblG.addColorStop(0, 'rgba(218, 206, 186, 0.90)');
        lblG.addColorStop(0.45, 'rgba(252, 246, 236, 0.95)');
        lblG.addColorStop(1, 'rgba(202, 188, 166, 0.88)');
      } else {
        lblG.addColorStop(0, 'rgba(16, 14, 18, 0.82)');
        lblG.addColorStop(0.45, 'rgba(34, 30, 38, 0.86)');
        lblG.addColorStop(1, 'rgba(12, 10, 14, 0.84)');
      }
      ctx.fillStyle = lblG;
      ctx.beginPath(); ctx.roundRect(lx, ly, lw, lh, 3); ctx.fill();
      ctx.strokeStyle = c.vessel === 'amber' ? 'rgba(124, 92, 58, 0.42)' : 'rgba(232, 192, 108, 0.65)';
      ctx.lineWidth = 0.95;
      ctx.beginPath(); ctx.roundRect(lx + 4, ly + 4, lw - 8, lh - 8, 1.5); ctx.stroke();
      // 精致极简法式香薰菱形植物纹章（干净克制、无乱码文字！）
      const ink = c.vessel === 'amber' ? '#6B4C30' : '#E6BF6A';
      ctx.strokeStyle = ink; ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx, ly + 15); ctx.lineTo(cx + 12, ly + 28); ctx.lineTo(cx, ly + 41); ctx.lineTo(cx - 12, ly + 28); ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(cx, ly + 28, 2.2, 0, Math.PI * 2); ctx.fill();
      // 两侧极细装饰短横线
      ctx.strokeStyle = c.vessel === 'amber' ? 'rgba(107, 76, 48, 0.45)' : 'rgba(230, 191, 106, 0.48)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(lx + 12, ly + 28); ctx.lineTo(cx - 17, ly + 28);
      ctx.moveTo(cx + 17, ly + 28); ctx.lineTo(lx + lw - 12, ly + 28);
      ctx.stroke();
    }

    // 真实玻璃/抛光石材柱面竖向高光反射条（覆盖贴标边缘更写实！）
    if (c.vessel !== 'ceramic') {
      const hiG = ctx.createLinearGradient(jx + 10, 0, jx + 28, 0);
      hiG.addColorStop(0, 'rgba(255, 255, 255, 0)');
      hiG.addColorStop(0.45, c.vessel === 'marble' ? 'rgba(255, 244, 224, 0.24)' : 'rgba(255, 255, 255, 0.30)');
      hiG.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = hiG;
      ctx.fillRect(jx + 10, cylTopY + 8, 18, jarH - 26);

      ctx.fillStyle = 'rgba(255, 245, 228, 0.14)';
      ctx.fillRect(jx + jarW - 18, cylTopY + 12, 5, jarH - 32);
    }
    ctx.restore(); // end clip

    // 4. 立体下沉式杯口内壁 + 柔滑香薰蜡面 + 映出烛火倒影的液态融蜡池！
    // 4a. 杯口内壁暗腔（展示厚实玻璃/大理石杯壁厚度！）
    const rimWallG = ctx.createLinearGradient(cx, cylTopY - rimRy, cx, cylTopY + rimRy);
    rimWallG.addColorStop(0, c.vessel === 'ceramic' ? '#D6C8B6' : (c.vessel === 'marble' ? '#2A252E' : '#583214'));
    rimWallG.addColorStop(1, c.vessel === 'ceramic' ? '#9C8C78' : '#120E10');
    ctx.fillStyle = rimWallG;
    ctx.beginPath(); ctx.ellipse(cx, cylTopY, jarW * 0.5, rimRy, 0, 0, Math.PI * 2); ctx.fill();

    // 4b. 下沉 5px 的真实蜡面（被烛火从中心照亮形成次表面暖光！）
    const waxRx = jarW * 0.445, waxRy = rimRy * 0.84;
    const waxY = cylTopY + 4;
    const waxG = ctx.createRadialGradient(cx, waxY - 2, 4, cx, waxY, waxRx);
    waxG.addColorStop(0, candleLit && c.vessel === 'marble' ? '#584644' : c.waxA);
    waxG.addColorStop(0.65, c.waxA);
    waxG.addColorStop(1, c.waxB);
    ctx.fillStyle = waxG;
    ctx.beginPath(); ctx.ellipse(cx, waxY, waxRx, waxRy, 0, 0, Math.PI * 2); ctx.fill();

    // 4c. 晶亮镜面融化液态蜡池（倒映跃动的温暖金橙烛光！）
    if (meltPool > 0.02 || candleLit) {
      const mpR = 18 + meltPool * (waxRx - 20);
      const mpRy = mpR * (waxRy / waxRx);
      const poolG = ctx.createRadialGradient(cx, waxY, 2, cx, waxY, mpR);
      poolG.addColorStop(0.00, candleLit ? `rgba(${c.glowRGB}, 0.65)` : c.poolCol);
      poolG.addColorStop(0.55, c.poolCol);
      poolG.addColorStop(1.00, 'rgba(0, 0, 0, 0.14)');
      ctx.fillStyle = poolG;
      ctx.beginPath(); ctx.ellipse(cx, waxY + 1, mpR, mpRy, 0, 0, Math.PI * 2); ctx.fill();
      if (candleLit) {
        // 液态蜡面微颤金色倒影高光弧
        const sh = Math.sin(clock * 8) * 1.5;
        ctx.strokeStyle = 'rgba(255, 246, 212, 0.65)'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.ellipse(cx + sh * 0.4, waxY + 1, mpR * 0.72, mpRy * 0.72, 0, 0.25, Math.PI - 0.25); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 232, 170, 0.35)'; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.ellipse(cx - sh * 0.3, waxY + 1, mpR * 0.42, mpRy * 0.42, 0, 0.4, Math.PI - 0.4); ctx.stroke();
      }
    }

    // 4d. 厚实光滑杯口椭圆唇边（前唇受烛光泛金亮边 + 细腻高光）
    const lipG = ctx.createLinearGradient(jx, cylTopY, jx + jarW, cylTopY);
    if (c.vessel === 'marble') {
      lipG.addColorStop(0, 'rgba(180, 142, 74, 0.55)');
      lipG.addColorStop(0.35, 'rgba(255, 230, 162, 0.92)');
      lipG.addColorStop(0.7, 'rgba(218, 174, 92, 0.72)');
      lipG.addColorStop(1, 'rgba(140, 108, 52, 0.45)');
    } else {
      lipG.addColorStop(0, 'rgba(255, 248, 236, 0.38)');
      lipG.addColorStop(0.35, 'rgba(255, 255, 250, 0.85)');
      lipG.addColorStop(0.75, 'rgba(255, 240, 218, 0.56)');
      lipG.addColorStop(1, 'rgba(255, 236, 210, 0.32)');
    }
    ctx.strokeStyle = lipG;
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.ellipse(cx, cylTopY, jarW * 0.5, rimRy, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // 5. 写实 3D 烛芯与炽红炭化发光火星脊（宽竹片 / 双棉芯 / 十字厚木芯 / 雪松竹芯！）
    const wBaseY = waxY + 2;
    if (c.twin) {
      [-22, 22].forEach(dx => {
        ctx.strokeStyle = candleLit ? '#261D18' : '#EFE6D8';
        ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx + dx, wBaseY); ctx.quadraticCurveTo(cx + dx + 2, wBaseY - 8, cx + dx, wBaseY - 15); ctx.stroke();
        if (candleLit) {
          ctx.fillStyle = '#FF6B1A';
          ctx.beginPath(); ctx.arc(cx + dx, wBaseY - 15, 2.6, 0, Math.PI * 2); ctx.fill();
          drawFlame(ctx, cx + dx, wBaseY - 15, c.flameW, c.flameH, flameWind, 1);
        }
      });
    } else if (c.wick === 'crosswood') {
      // 十字厚实核桃木片芯 + 炽红炭火脉冲发光刃！
      const emberP = 0.72 + Math.sin(clock * 11) * 0.28;
      ctx.fillStyle = '#3B2316';
      ctx.beginPath(); ctx.roundRect(cx - 13, wBaseY - 14, 26, 16, [2, 2, 1, 1]); ctx.fill();
      ctx.fillStyle = '#24140C';
      ctx.beginPath(); ctx.roundRect(cx - 4, wBaseY - 17, 8, 20, [2, 2, 1, 1]); ctx.fill();
      if (candleLit) {
        ctx.fillStyle = '#180E0A';
        ctx.fillRect(cx - 13, wBaseY - 14, 26, 5);
        ctx.save();
        ctx.shadowColor = '#FF5500'; ctx.shadowBlur = 10 * emberP;
        ctx.fillStyle = `rgba(255, 110, 28, ${emberP.toFixed(2)})`;
        ctx.fillRect(cx - 12.5, wBaseY - 14.5, 25, 2.8);
        ctx.restore();
        drawFlame(ctx, cx, wBaseY - 14, c.flameW, c.flameH, flameWind, 1);
      }
    } else {
      // 宽天然竹片芯（带竹纤维竖纹 + 炭黑顶部 + 脉冲炽红余烬火线！）
      const wkW = c.wick === 'bamboo' ? 25 : 21;
      const wg = ctx.createLinearGradient(cx - wkW * 0.5, wBaseY - 15, cx + wkW * 0.5, wBaseY + 2);
      wg.addColorStop(0, '#5E3D20'); wg.addColorStop(0.45, '#CFA370'); wg.addColorStop(1, '#4A2E16');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.roundRect(cx - wkW * 0.5, wBaseY - 15, wkW, 17, [3, 3, 1, 1]); ctx.fill();
      if (candleLit) {
        const emberP = 0.75 + Math.sin(clock * 12) * 0.25;
        ctx.fillStyle = '#1A110C';
        ctx.fillRect(cx - wkW * 0.5, wBaseY - 15, wkW, 5.5);
        ctx.save();
        ctx.shadowColor = '#FF6214'; ctx.shadowBlur = 10 * emberP;
        ctx.fillStyle = `rgba(255, 118, 34, ${emberP.toFixed(2)})`;
        ctx.fillRect(cx - wkW * 0.5 + 1, wBaseY - 15.5, wkW - 2, 2.5);
        ctx.restore();
        drawFlame(ctx, cx, wBaseY - 15, c.flameW, c.flameH, flameWind, 1);
      }
    }

    // 6. 拖尾闪烁的竹片金色小火星（带真实高速流星光尾，超治愈！）
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const s of sparks) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.strokeStyle = s.life > 0.5 ? '#FFF3B0' : '#FF7B29';
      ctx.lineWidth = Math.max(1.2, s.r * 0.9);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.045, s.y - s.vy * 0.045);
      ctx.stroke();
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.65, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 7. 吹灭后的治愈银白袅袅香烟
    for (const sm of smokeWisps) {
      if (sm.delay > 0) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, sm.life * 0.34);
      const sg = ctx.createRadialGradient(sm.x, sm.y, 1, sm.x, sm.y, sm.r);
      sg.addColorStop(0, 'rgba(235, 240, 248, 0.85)');
      sg.addColorStop(1, 'rgba(220, 226, 236, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 8. 复古火柴盒与 3D 木火柴
    drawMatchboxAndStick(ctx, g);
  }

  function renderUI() {
    const c = C();
    const rightBtn = candleLit
      ? `<button class="act-btn primary-press" data-act="blow">💨 轻吹熄灭</button>`
      : (matchState === 'lit'
        ? `<button class="act-btn primary-press" data-act="light">🕯️ 点燃烛芯</button>`
        : `<button class="act-btn primary-press" data-act="strike">🔥 划燃火柴</button>`);
    const leftBtn = candleLit
      ? `<button class="act-btn" data-act="spark">${c.wick === 'cotton' ? '🌬️ 轻拂微风' : '✨ 爆火星'}</button>`
      : `<button class="act-btn" data-act="quickLight">🕯️ 一键点燃</button>`;

    return `
      <div class="sub-pills">
        ${CANDLES.map((m, i) => `<button class="pill ${i === candleIdx ? 'on' : ''}" data-act="candle" data-v="${i}">${m.name}</button>`).join('')}
      </div>
      <div class="sub-stat-bar">
        <span>${c.scent}</span>
        <span class="stat-hint">${candleLit ? '🔥 治愈助眠中' : '划火柴点亮'}</span>
      </div>
      <div class="sub-actions wide-grid cols-2">
        ${leftBtn}
        ${rightBtn}
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'candle') {
      candleIdx = +val;
      meltPool = candleLit ? 0.2 : 0;
      if (candleLit) ASMR.candleLoopUpdate(C().wick);
      ASMR.ratchetTick(candleIdx, 0);
      host && host.refreshUI();
    } else if (act === 'strike') {
      matchState = 'striking';
      matchAnimT = 0;
    } else if (act === 'light') {
      matchState = 'movingToWick';
      matchAnimT = 0;
    } else if (act === 'quickLight') {
      if (matchState !== 'lit') igniteMatch();
      matchState = 'movingToWick';
      matchAnimT = 0;
    } else if (act === 'blow') {
      blowOutCandle();
    } else if (act === 'spark') {
      const c = C(), g = getGeo();
      ASMR.candleSpark(c.wick, (Math.random() - 0.5) * 0.4, 1.3);
      spawnSparks(g.wickX, g.wickY - 6, c.wick === 'cotton' ? 2 : 9, true);
      flameWind += (Math.random() < 0.5 ? -1 : 1) * 1.4;
      sparkCount++;
      host && host.addScore(3, g.wickX, g.wickY - 56, c.wick === 'cotton' ? '🌬️ 暖焰轻摆' : '✨ 噼里啪啦火星!', '#FBBF24');
      host && host.refreshUI();
    }
  }

  return {
    id: 'candle_asmr',
    name: '划火柴 & 香薰烛火',
    dark: true,
    hint: '划动火柴盒点燃不同材质香薰蜡烛，听竹片烛芯噼里啪啦火星助眠！',
    init, onEnter, resize, onExit, onDown, onMove, onUp, update, draw, renderUI, onAction,
  };
})();
