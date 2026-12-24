/* 玩法 8 · 写实禅意手作木鱼（6 大真实材质 + 6 种独立空腔声学 + 锦缎蒲团底座 + 实木裹绒敲槌 + 统一暖白桌景审美） */
const ToyMuyu = (() => {
  const PHRASES = ['功德 +1', '烦恼 -1', '暴富 +1', '好运 +1', '焦虑 -1', '心安 +1'];
  const TEMPOS = [
    { name: '舒缓', interval: 0.78 },
    { name: '禅定', interval: 0.54 },
    { name: '疾敲', interval: 0.34 },
  ];

  // 6 款高写实器物材质（全部统一在柔和暖光禅意手作桌景体系内，审美高度一致）
  const SKINS = [
    {
      id: 'sandalwood', name: '🪵 老山檀木', desc: '温润木腔共振 · 经典浑厚',
      bgTop: '#F9F3EA', bgBot: '#EDE1D0', halo: 'rgba(218, 165, 100, 0.24)',
      bodyHi: '#C88450', bodyMid: '#8C4B24', bodyLo: '#4A220E', bodyRim: '#E4AE72',
      cavity: '#240E05', innerLip: '#6B3416', relief: 'rgba(56, 22, 8, 0.34)',
      accent: '#C97B36', glow: '#D98A3C', floatCol: '#9C551F',
      padTop: '#A63A32', padSide: '#6F1E1A', padTrim: '#E2B86B',
      stickWood: '#7A3E1D', stickWoodHi: '#B86E3E', stickHead: '#EFE6D8', stickHeadLo: '#CBBAA3',
      texture: 'wood', pitch: 1.0,
    },
    {
      id: 'celadon', name: '🪷 冰裂青瓷', desc: '宋韵开片釉面 · 清润瓷鸣',
      bgTop: '#F3F7F4', bgBot: '#E2ECE6', halo: 'rgba(130, 185, 165, 0.24)',
      bodyHi: '#E8F3EE', bodyMid: '#A5C7BA', bodyLo: '#648B7E', bodyRim: '#F4FBF8',
      cavity: '#2B423B', innerLip: '#84A89B', relief: 'rgba(72, 108, 96, 0.26)',
      accent: '#548C79', glow: '#65A892', floatCol: '#3A7260',
      padTop: '#D9CBB8', padSide: '#A9967D', padTrim: '#8BB2A4',
      stickWood: '#B59B78', stickWoodHi: '#D8C3A3', stickHead: '#F7F4EE', stickHeadLo: '#D6CEC0',
      texture: 'crackle', pitch: 1.0,
    },
    {
      id: 'jade', name: '💚 冰种翡翠', desc: '通透莹润玉质 · 玉磐清音',
      bgTop: '#F1F8F3', bgBot: '#DFF0E5', halo: 'rgba(74, 196, 130, 0.24)',
      bodyHi: '#DCFAEA', bodyMid: '#58C48B', bodyLo: '#1F6D48', bodyRim: '#C2F7DC',
      cavity: '#0E3A25', innerLip: '#3CA46E', relief: 'rgba(16, 78, 48, 0.28)',
      accent: '#2D9A64', glow: '#3BC17E', floatCol: '#1E7A4C',
      padTop: '#315445', padSide: '#1C352B', padTrim: '#DEC27D',
      stickWood: '#6E5038', stickWoodHi: '#A88262', stickHead: '#F5EFE4', stickHeadLo: '#CFC4B0',
      texture: 'jade', pitch: 1.0,
    },
    {
      id: 'bronze', name: '🔔 鎏金古铜', desc: '手工锤纹金铜 · 颂钵余韵',
      bgTop: '#FAF5EA', bgBot: '#ECE0C9', halo: 'rgba(226, 174, 72, 0.28)',
      bodyHi: '#FCE5A6', bodyMid: '#C9903C', bodyLo: '#6B4412', bodyRim: '#FFF0C2',
      cavity: '#2E1B06', innerLip: '#9E6C24', relief: 'rgba(78, 45, 8, 0.32)',
      accent: '#B87C22', glow: '#D99E36', floatCol: '#8C5B12',
      padTop: '#7E2A2A', padSide: '#4E1616', padTrim: '#E6BE6C',
      stickWood: '#5E3018', stickWoodHi: '#995734', stickHead: '#E8D9C0', stickHeadLo: '#BFA782',
      texture: 'hammer', pitch: 1.0,
    },
    {
      id: 'crystal', name: '💎 剔透水晶', desc: '高透光学石英 · 灵动水晶音',
      bgTop: '#F4F7FC', bgBot: '#E3ECF7', halo: 'rgba(130, 184, 245, 0.26)',
      bodyHi: '#FFFFFF', bodyMid: '#D8ECFF', bodyLo: '#8DB8E0', bodyRim: '#FFFFFF',
      cavity: '#466A8E', innerLip: '#BFE0FA', relief: 'rgba(84, 128, 172, 0.22)',
      accent: '#4F89C8', glow: '#6AA7E8', floatCol: '#386FA8',
      padTop: '#E5E8F0', padSide: '#B9C1D4', padTrim: '#8FB7E4',
      stickWood: '#C9D3E0', stickWoodHi: '#F0F5FC', stickHead: '#FFFFFF', stickHeadLo: '#CFDCEB',
      texture: 'crystal', pitch: 1.0,
    },
    {
      id: 'obsidian', name: '🪨 黑曜粗陶', desc: '金缮哑光禅石 · 低沉助眠',
      bgTop: '#F4F1EC', bgBot: '#E5DFD6', halo: 'rgba(186, 152, 98, 0.22)',
      bodyHi: '#6E6862', bodyMid: '#3B3734', bodyLo: '#1A1817', bodyRim: '#D8B26E',
      cavity: '#0D0C0B', innerLip: '#575049', relief: 'rgba(216, 178, 110, 0.34)',
      accent: '#9C7B42', glow: '#C9A15A', floatCol: '#4B433B',
      padTop: '#BFA98D', padSide: '#8C765B', padTrim: '#D8B26E',
      stickWood: '#3A342F', stickWoodHi: '#6E645C', stickHead: '#EAE2D6', stickHeadLo: '#C4B7A4',
      texture: 'obsidian', pitch: 1.0,
    },
  ];

  // 预生成确定性细节纹理点（木纹/冰裂/锤纹/矿点/漂浮尘光），零闪烁高帧率
  const CRACKLE_LINES = [
    [[-64, -22], [-34, -38], [-6, -24], [26, -42], [58, -20]],
    [[-42, -52], [-22, -26], [-48, -4]],
    [[14, -56], [4, -28], [32, -12], [68, -24]],
    [[-16, -26], [6, -6], [-18, 34]],
    [[34, -12], [54, 18], [26, 44]],
    [[-56, 18], [-26, 38], [8, 48]],
  ];
  const HAMMER_DIMPLES = Array.from({ length: 28 }, (_, i) => {
    const a = i * 2.39996;
    const rad = Math.sqrt((i + 0.5) / 28);
    return { x: Math.cos(a) * rad * 82, y: Math.sin(a) * rad * 54 - 6, r: 6 + (i % 4) * 2.2 };
  });
  const MINERAL_SPECKS = Array.from({ length: 48 }, (_, i) => {
    const a = i * 1.91;
    const rad = Math.sqrt((i + 0.4) / 48);
    return { x: Math.cos(a) * rad * 88, y: Math.sin(a) * rad * 62, r: 0.8 + (i % 3) * 0.55, a: 0.14 + (i % 4) * 0.06 };
  });
  const MOTES = Array.from({ length: 16 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 100) / 100,
    r: 1.2 + (i % 3) * 0.9,
    sp: 0.025 + (i % 5) * 0.008,
    ph: i * 1.3,
  }));

  let W = 390, H = 560, cx = 195, cy = 310;
  let skinIdx = 0, phraseIdx = 0, tempoIdx = 1, auto = false, autoT = 0;
  let count = (() => {
    try {
      const n = Number(localStorage.getItem('popasmr_merit') || 0);
      return Number.isFinite(n) && n >= 0 ? n : 0;
    } catch (_) { return 0; }
  })();
  let squash = 0, stickAnim = 0, glowPulse = 0, tSec = 0;
  let ripples = [], smokeTexts = [];
  let host = null;

  const SK = () => SKINS[skinIdx];

  function knock(x = cx, y = cy) {
    count++;
    try { localStorage.setItem('popasmr_merit', String(count)); } catch (_) {}
    squash = 1;
    stickAnim = 1;
    glowPulse = 1;
    const sk = SK();
    ASMR.woodenFish(sk.pitch, Math.max(-0.35, Math.min(0.35, (x - cx) / W)), sk.id);
    ripples.push({ r: 78, a: 0.85, w: 2.6 });
    ripples.push({ r: 62, a: 0.48, w: 1.4 });
    if (ripples.length > 28) ripples.splice(0, ripples.length - 28);
    smokeTexts.push({
      x: cx + (Math.random() - 0.5) * 34,
      y: cy - 86,
      vx: (Math.random() - 0.5) * 14,
      vy: -54 - Math.random() * 14,
      text: PHRASES[phraseIdx],
      life: 1,
      col: sk.floatCol,
    });
    if (smokeTexts.length > 10) smokeTexts.shift();
    host.addScore(2, cx, cy - 110, '', sk.glow);
    host.shake(1.4);
    host.refreshUI();
  }

  function renderUI() {
    const sk = SK();
    const tp = TEMPOS[tempoIdx];
    return `
      <div class="sub-pills">
        ${SKINS.map((s, i) => `<button class="pill ${i === skinIdx ? 'on' : ''}" data-act="skin" data-v="${i}">${s.name}</button>`).join('')}
      </div>
      <div class="sub-stat-bar">
        <span>${sk.desc}</span>
        <span class="stat-hint">累计功德 <b>${count}</b></span>
      </div>
      <div class="sub-actions wide-grid cols-3">
        <button class="act-btn" data-act="phrase">✨ ${PHRASES[phraseIdx]}</button>
        <button class="act-btn" data-act="tempo">🎵 节拍·${tp.name}</button>
        <button class="act-btn ${auto ? 'on' : 'primary-press'}" data-act="auto">${auto ? '⏸ 停止连敲' : '▶ 自动连敲'}</button>
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'skin') {
      skinIdx = +val;
      document.body.classList.remove('dark');
      knock(cx, cy);
      host.toast(`已切换材质：${SK().name} · ${SK().desc}`);
      host.refreshUI();
    } else if (act === 'phrase') {
      phraseIdx = (phraseIdx + 1) % PHRASES.length;
      ASMR.ratchetTick(phraseIdx, 0);
      host.toast(`功德禅语已切换为「${PHRASES[phraseIdx]}」`);
      host.refreshUI();
    } else if (act === 'tempo') {
      tempoIdx = (tempoIdx + 1) % TEMPOS.length;
      ASMR.ratchetTick(tempoIdx + 3, 0);
      host.toast(`自动连敲节拍：${TEMPOS[tempoIdx].name}`);
      host.refreshUI();
    } else if (act === 'auto') {
      auto = !auto;
      autoT = 0;
      if (auto) knock(cx, cy);
      host.refreshUI();
    }
  }

  function resize(w, h) { W = w; H = h; cx = w / 2; cy = h * 0.50; }
  function onDown(x, y) { knock(x, y); }
  function onMove() {}
  function onUp() {}

  function update(dt) {
    tSec += dt;
    if (squash > 0) squash = Math.max(0, squash - dt * 6.2);
    if (stickAnim > 0) stickAnim = Math.max(0, stickAnim - dt * 5.0);
    if (glowPulse > 0) glowPulse = Math.max(0, glowPulse - dt * 2.6);
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].r += dt * 135;
      ripples[i].a -= dt * 1.18;
      if (ripples[i].a <= 0) ripples.splice(i, 1);
    }
    for (let i = smokeTexts.length - 1; i >= 0; i--) {
      const s = smokeTexts[i];
      s.x += s.vx * dt + Math.sin(tSec * 3.5 + i) * 6 * dt;
      s.y += s.vy * dt;
      s.life -= dt * 0.92;
      if (s.life <= 0) smokeTexts.splice(i, 1);
    }
    if (auto) {
      autoT += dt;
      if (autoT >= TEMPOS[tempoIdx].interval) {
        autoT = 0;
        knock(cx, cy);
      }
    }
  }

  function traceBodyPath(ctx) {
    // 传统手作木鱼饱满器型：略宽下颌 + 饱满穹顶 + 左侧微收双鱼尾扣弧度
    ctx.beginPath();
    ctx.moveTo(0, -76);
    ctx.bezierCurveTo(64, -76, 108, -36, 106, 10);
    ctx.bezierCurveTo(104, 52, 62, 74, 0, 74);
    ctx.bezierCurveTo(-64, 74, -108, 52, -108, 12);
    ctx.bezierCurveTo(-108, -34, -64, -76, 0, -76);
    ctx.closePath();
  }

  function drawCushion(ctx, sk) {
    const py = cy + 68;
    ctx.save();
    // 桌面柔和投影
    const sh = ctx.createRadialGradient(cx, py + 24, 16, cx, py + 24, 132);
    sh.addColorStop(0, 'rgba(65, 45, 28, 0.26)');
    sh.addColorStop(0.6, 'rgba(65, 45, 28, 0.10)');
    sh.addColorStop(1, 'rgba(65, 45, 28, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath(); ctx.ellipse(cx, py + 24, 132, 34, 0, 0, Math.PI * 2); ctx.fill();

    // 锦缎蒲团侧围厚度
    const sideG = ctx.createLinearGradient(cx - 114, py, cx + 114, py + 32);
    sideG.addColorStop(0, sk.padSide);
    sideG.addColorStop(0.5, sk.padTop);
    sideG.addColorStop(1, sk.padSide);
    ctx.fillStyle = sideG;
    ctx.beginPath();
    ctx.ellipse(cx, py + 12, 112, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // 蒲团顶面（微凹承托面）
    const topG = ctx.createRadialGradient(cx - 24, py - 8, 8, cx, py + 2, 112);
    topG.addColorStop(0, sk.padTop);
    topG.addColorStop(1, sk.padSide);
    ctx.fillStyle = topG;
    ctx.beginPath();
    ctx.ellipse(cx, py, 108, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // 金丝绣边滚绳
    ctx.strokeStyle = sk.padTrim;
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.ellipse(cx, py + 1, 106, 25, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([4, 5]);
    ctx.lineWidth = 1.1;
    ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.ellipse(cx, py + 1, 96, 20, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    // 两侧小流苏装饰
    [-108, 108].forEach(dx => {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = sk.padTrim;
      ctx.beginPath(); ctx.arc(cx + dx, py + 12, 4.5, 0, Math.PI * 2); ctx.fill();
    });

    // 木鱼压在蒲团上的贴合暗影
    ctx.globalAlpha = 1;
    const contact = ctx.createRadialGradient(cx, py - 2, 10, cx, py - 2, 86);
    contact.addColorStop(0, 'rgba(20, 12, 6, 0.44)');
    contact.addColorStop(0.72, 'rgba(20, 12, 6, 0.16)');
    contact.addColorStop(1, 'rgba(20, 12, 6, 0)');
    ctx.fillStyle = contact;
    ctx.beginPath(); ctx.ellipse(cx, py - 1, 86, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawMaterialTexture(ctx, sk) {
    ctx.save();
    if (sk.texture === 'wood') {
      // 老山檀木：顺曲面流动的细腻年轮木纹
      ctx.strokeStyle = 'rgba(42, 16, 4, 0.20)';
      for (let i = -5; i <= 5; i++) {
        ctx.lineWidth = i % 2 === 0 ? 1.5 : 0.9;
        ctx.beginPath();
        const yy = i * 13;
        ctx.moveTo(-112, yy + 6);
        ctx.bezierCurveTo(-45, yy - 12 - i * 1.4, 45, yy + 10 - i * 0.8, 112, yy - 4);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 224, 178, 0.12)';
      ctx.lineWidth = 1;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-98, i * 18 - 4);
        ctx.bezierCurveTo(-20, i * 18 - 18, 40, i * 18 + 6, 98, i * 18 - 6);
        ctx.stroke();
      }
    } else if (sk.texture === 'crackle') {
      // 冰裂青瓷：金丝铁线开片裂纹
      ctx.lineCap = 'round';
      for (const poly of CRACKLE_LINES) {
        ctx.strokeStyle = 'rgba(130, 104, 72, 0.34)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        poly.forEach(([px, py], idx) => idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py));
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        poly.forEach(([px, py], idx) => idx === 0 ? ctx.moveTo(px + 0.8, py + 0.8) : ctx.lineTo(px + 0.8, py + 0.8));
        ctx.stroke();
      }
    } else if (sk.texture === 'jade') {
      // 冰种翡翠：内部通透阳绿莹光 + 柔和棉絮雾纹
      const inner = ctx.createRadialGradient(20, 22, 8, 10, 14, 78);
      inner.addColorStop(0, 'rgba(170, 255, 210, 0.34)');
      inner.addColorStop(0.6, 'rgba(62, 206, 134, 0.14)');
      inner.addColorStop(1, 'rgba(20, 110, 68, 0)');
      ctx.fillStyle = inner;
      ctx.fillRect(-115, -80, 230, 160);
      ctx.fillStyle = 'rgba(235, 255, 245, 0.18)';
      [[-36, -24, 28, 10, -0.3], [28, -32, 22, 8, 0.25], [-18, 36, 30, 9, 0.15]].forEach(([x, y, rx, ry, r]) => {
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, r, 0, Math.PI * 2); ctx.fill();
      });
    } else if (sk.texture === 'hammer') {
      // 古法鎏金铜：手工锤揲微凹反光面
      for (const dm of HAMMER_DIMPLES) {
        const dg = ctx.createRadialGradient(dm.x - 2, dm.y - 2, 0.5, dm.x, dm.y, dm.r);
        dg.addColorStop(0, 'rgba(255, 248, 214, 0.24)');
        dg.addColorStop(0.7, 'rgba(120, 74, 16, 0.08)');
        dg.addColorStop(1, 'rgba(120, 74, 16, 0)');
        ctx.fillStyle = dg;
        ctx.beginPath(); ctx.arc(dm.x, dm.y, dm.r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (sk.texture === 'crystal') {
      // 剔透水晶：内部折射光带 + 彩虹色散棱光
      const prism = ctx.createLinearGradient(-85, -55, 80, 60);
      prism.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
      prism.addColorStop(0.32, 'rgba(186, 230, 255, 0.22)');
      prism.addColorStop(0.58, 'rgba(236, 200, 255, 0.22)');
      prism.addColorStop(0.82, 'rgba(185, 250, 238, 0.24)');
      prism.addColorStop(1, 'rgba(255, 255, 255, 0.45)');
      ctx.fillStyle = prism;
      ctx.fillRect(-115, -80, 230, 160);
      // 透视可见的内腔虚影
      ctx.strokeStyle = 'rgba(110, 155, 200, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 6, 72, 34, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (sk.texture === 'obsidian') {
      // 黑曜粗陶：矿物颗粒质感 + 雅致金缮描痕
      for (const sp of MINERAL_SPECKS) {
        ctx.fillStyle = `rgba(225, 212, 192, ${sp.a})`;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill();
      }
      // 金缮修复金线（高级东方美学点睛）
      ctx.strokeStyle = '#E0B96C';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = 'rgba(224, 185, 108, 0.45)';
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.moveTo(-48, -68);
      ctx.quadraticCurveTo(-30, -34, -38, -8);
      ctx.quadraticCurveTo(-42, 2, -32, 10);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  function drawWoodenFish(ctx, sk) {
    ctx.save();
    ctx.translate(cx, cy);
    const sx = 1 + squash * 0.065;
    const sy = 1 - squash * 0.075;
    const dy = squash * 5;
    ctx.translate(0, dy);
    ctx.scale(sx, sy);

    // 1. 顶部双鱼尾雕塑把手（传统手作木鱼标志性灵魂轮廓）
    ctx.save();
    const finG = ctx.createLinearGradient(-44, -84, 30, -56);
    finG.addColorStop(0, sk.bodyHi);
    finG.addColorStop(0.55, sk.bodyMid);
    finG.addColorStop(1, sk.bodyLo);
    ctx.fillStyle = finG;
    ctx.beginPath();
    ctx.moveTo(-44, -66);
    ctx.bezierCurveTo(-34, -92, -6, -94, 10, -82);
    ctx.bezierCurveTo(22, -74, 16, -64, 2, -66);
    ctx.bezierCurveTo(-14, -68, -28, -60, -44, -66);
    ctx.fill();
    ctx.strokeStyle = sk.relief;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();

    // 2. 主体器型球面立体渐变
    ctx.save();
    traceBodyPath(ctx);
    const bodyG = ctx.createRadialGradient(-34, -38, 12, 4, 8, 122);
    bodyG.addColorStop(0, sk.bodyHi);
    bodyG.addColorStop(0.52, sk.bodyMid);
    bodyG.addColorStop(0.92, sk.bodyLo);
    bodyG.addColorStop(1, sk.bodyLo);
    ctx.fillStyle = bodyG;
    ctx.fill();

    // 裁剪内部绘制材质纹理 + 雕刻鳞纹 + 立体高光
    ctx.clip();
    drawMaterialTexture(ctx, sk);

    // 传统手作浅浮雕鱼鳞弧纹（右侧腹部柔和立体雕花）
    ctx.save();
    ctx.strokeStyle = sk.relief;
    ctx.lineWidth = 1.6;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const rx = -52 + col * 24 + row * 11;
        const ry = -28 - row * 14;
        ctx.beginPath();
        ctx.arc(rx, ry, 13, 0.25 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(rx, ry - 1.2, 13, 0.28 * Math.PI, 0.82 * Math.PI);
        ctx.stroke();
        ctx.strokeStyle = sk.relief;
        ctx.lineWidth = 1.6;
      }
    }
    ctx.restore();

    // 底部柔和环境反光（来自锦缎蒲团的暖色漫反射）
    const bounceG = ctx.createRadialGradient(0, 74, 10, 0, 72, 92);
    bounceG.addColorStop(0, 'rgba(255, 232, 198, 0.24)');
    bounceG.addColorStop(1, 'rgba(255, 232, 198, 0)');
    ctx.fillStyle = bounceG;
    ctx.fillRect(-115, 24, 230, 60);

    // 顶部主影棚柔光高光带（青瓷/水晶/翡翠更亮透，粗陶/檀木温润丝绒光）
    const glossAlpha = (sk.id === 'crystal' || sk.id === 'celadon' || sk.id === 'jade') ? 0.56 : sk.id === 'bronze' ? 0.44 : 0.24;
    const specG = ctx.createLinearGradient(-56, -64, -14, -22);
    specG.addColorStop(0, `rgba(255, 255, 255, ${glossAlpha})`);
    specG.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = specG;
    ctx.beginPath();
    ctx.ellipse(-34, -44, 46, 17, -0.28, 0, Math.PI * 2);
    ctx.fill();

    // 清晰高光点（点睛立体感）
    if (sk.id !== 'obsidian') {
      ctx.fillStyle = `rgba(255, 255, 255, ${glossAlpha * 0.85})`;
      ctx.beginPath(); ctx.ellipse(-52, -48, 12, 5, -0.45, 0, Math.PI * 2); ctx.fill();
    }

    // 敲击瞬间温润金光流转
    if (glowPulse > 0.02) {
      ctx.strokeStyle = sk.glow;
      ctx.globalAlpha = glowPulse * 0.45;
      ctx.lineWidth = 6;
      traceBodyPath(ctx);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // 外轮廓柔和边缘高光
    ctx.save();
    traceBodyPath(ctx);
    ctx.strokeStyle = sk.bodyRim;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // 3. 写实深雕中空音槽与圆孔（带倒角壁厚与内腔阴影，绝非扁平黑线！）
    ctx.save();
    // 音槽外倒角亮边
    ctx.strokeStyle = sk.innerLip;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-88, 14);
    ctx.quadraticCurveTo(-22, 19, 44, 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(54, 13, 17.5, 0, Math.PI * 2);
    ctx.stroke();

    // 音槽深邃内腔
    ctx.strokeStyle = sk.cavity;
    ctx.lineWidth = 13.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-86, 13);
    ctx.quadraticCurveTo(-22, 18, 44, 13);
    ctx.stroke();

    // 圆孔深邃内腔（内部渐暗径向阴影）
    const holeG = ctx.createRadialGradient(50, 9, 2, 54, 13, 17);
    holeG.addColorStop(0, sk.cavity);
    holeG.addColorStop(0.75, '#090706');
    holeG.addColorStop(1, sk.innerLip);
    ctx.fillStyle = holeG;
    ctx.beginPath(); ctx.arc(54, 13, 16, 0, Math.PI * 2); ctx.fill();

    // 音槽下缘微弱受光反边（增强雕刻厚度！）
    ctx.strokeStyle = 'rgba(255, 245, 228, 0.28)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-82, 20.5);
    ctx.quadraticCurveTo(-20, 25.5, 42, 20.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(54, 13, 16.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawMallet(ctx, sk) {
    // 实木车削手柄 + 黄铜箍环 + 柔软裹绒敲槌头（悬停于木鱼右上方，自上而下利落敲击木鱼顶部肩弧共鸣面！）
    let strike = 0;
    if (stickAnim > 0) {
      const u = 1 - stickAnim; // 0 -> 1
      strike = u < 0.22
        ? Math.sin((u / 0.22) * Math.PI * 0.5)
        : Math.cos(((u - 0.22) / 0.78) * Math.PI * 0.5);
    }
    const pivotX = cx + 146;
    const pivotY = cy - 68;
    // 局部槌头在左侧 (-117, 0)：正角抬高悬停在木鱼顶上方，减小角度自上而下扎实敲中木鱼右肩穹顶共鸣面！
    const ang = 0.44 - strike * 0.56;

    // 槌头落在木鱼顶弧上的动态接触柔影（敲下时收紧变实，抬起时柔淡）
    const headX = pivotX - 117 * Math.cos(ang);
    ctx.save();
    ctx.fillStyle = `rgba(38, 22, 10, ${(0.06 + strike * 0.24).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(headX - 2, cy - 48 + squash * 4, 24 - strike * 6, 7.5 - strike * 2, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(ang);

    // 车削实木锥形手柄（从握柄端向槌头端微细）
    const handleG = ctx.createLinearGradient(0, -12, 0, 12);
    handleG.addColorStop(0, sk.stickWoodHi);
    handleG.addColorStop(0.55, sk.stickWood);
    handleG.addColorStop(1, '#2D170B');
    ctx.fillStyle = handleG;
    ctx.beginPath();
    ctx.moveTo(22, -6.5);
    ctx.lineTo(-102, -3.4);
    ctx.lineTo(-102, 3.4);
    ctx.lineTo(22, 6.5);
    ctx.closePath();
    ctx.fill();

    // 手柄尾端圆润倒角
    ctx.beginPath(); ctx.arc(22, 0, 6.5, -Math.PI / 2, Math.PI / 2); ctx.fill();

    // 颈部黄铜细箍环
    ctx.fillStyle = '#E0B96C';
    ctx.fillRect(-100, -4.4, 7, 8.8);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(-100, -4.4, 7, 2.4);

    // 饱满棉绒包裹槌头（带丝绒质感立体渐变）
    const headG = ctx.createRadialGradient(-122, -6, 3, -116, 0, 21);
    headG.addColorStop(0, '#FFFFFF');
    headG.addColorStop(0.35, sk.stickHead);
    headG.addColorStop(1, sk.stickHeadLo);
    ctx.fillStyle = headG;
    ctx.beginPath();
    ctx.ellipse(-117, 0, 20, 16.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(130, 105, 80, 0.25)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // 槌头棉线捆扎细纹
    ctx.strokeStyle = 'rgba(120, 95, 72, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-101, -9); ctx.quadraticCurveTo(-97, 0, -101, 9);
    ctx.stroke();

    ctx.restore();
  }

  function draw(ctx) {
    const sk = SK();

    // 1. 统一暖调禅意手作影棚桌景背景（根据材质微调柔和色调，视觉高级统一）
    const bg = ctx.createLinearGradient(0, -24, 0, H + 80);
    bg.addColorStop(0, sk.bgTop);
    bg.addColorStop(0.68, sk.bgBot);
    bg.addColorStop(1, sk.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, -24, W, H + 140);

    // 桌面远景柔和分界线 + 温暖顶光漫射光晕
    const deskY = cy + 32;
    const deskG = ctx.createLinearGradient(0, deskY, 0, H + 40);
    deskG.addColorStop(0, 'rgba(120, 92, 66, 0.055)');
    deskG.addColorStop(0.18, 'rgba(120, 92, 66, 0.025)');
    deskG.addColorStop(1, 'rgba(120, 92, 66, 0.08)');
    ctx.fillStyle = deskG;
    ctx.fillRect(0, deskY, W, H - deskY + 80);

    const halo = ctx.createRadialGradient(cx, cy - 10, 24, cx, cy - 10, 210);
    halo.addColorStop(0, sk.halo);
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(cx, cy - 10, 210, 0, Math.PI * 2); ctx.fill();

    // 2. 细腻漂浮檀香暖尘光点
    ctx.save();
    for (const m of MOTES) {
      const mx = (m.x + Math.sin(tSec * 0.5 + m.ph) * 0.025) * W;
      const my = ((m.y - tSec * m.sp) % 1 + 1) % 1 * (H * 0.78) + 40;
      const al = 0.22 + 0.18 * Math.sin(tSec * 1.4 + m.ph);
      ctx.fillStyle = sk.glow;
      ctx.globalAlpha = al;
      ctx.beginPath(); ctx.arc(mx, my, m.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 3. 顶部雅致静心铭牌（下移避开顶部 Toast 浮窗，与整个 App 暖白圆角美学高度统一）
    ctx.save();
    const cardW = 166, cardH = 44, cardX = cx - cardW / 2, cardY = 132;
    ctx.fillStyle = 'rgba(255, 253, 249, 0.76)';
    ctx.beginPath(); ctx.roundRect(cardX, cardY, cardW, cardH, 22); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#8C7A6B';
    ctx.font = '600 10.5px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`今日静心 · ${sk.name.replace(/^[^\s]+\s*/, '')}`, cx, cardY + 14);
    ctx.fillStyle = '#2B2523';
    ctx.font = '800 14.5px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`累计功德 ${count}`, cx, cardY + 31);
    ctx.restore();

    // 4. 敲击声波涟漪（优雅双环禅波）
    for (const rp of ripples) {
      ctx.save();
      ctx.strokeStyle = sk.glow;
      ctx.globalAlpha = Math.max(0, rp.a * 0.65);
      ctx.lineWidth = rp.w;
      ctx.beginPath(); ctx.arc(cx, cy, rp.r, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // 5. 锦缎蒲团底座 + 写实手作木鱼 + 实木裹绒敲槌
    drawCushion(ctx, sk);
    drawWoodenFish(ctx, sk);
    drawMallet(ctx, sk);

    // 6. 袅袅飘升的禅语文字（柔和淡出）
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const s of smokeTexts) {
      ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 1.25));
      ctx.font = `800 ${Math.round(16 + (1 - s.life) * 3)}px -apple-system, "PingFang SC", sans-serif`;
      ctx.fillStyle = 'rgba(255, 253, 249, 0.85)';
      ctx.fillText(s.text, s.x + 1, s.y + 1.5);
      ctx.fillStyle = s.col;
      ctx.fillText(s.text, s.x, s.y);
    }
    ctx.restore();
  }

  return {
    id: 'muyu',
    name: '禅意手作木鱼',
    dark: false,
    hint: '轻点木鱼静心听音，切换 6 种真实手作材质或开启自动助眠连敲',
    init(h) { host = h; },
    resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
  };
})();
