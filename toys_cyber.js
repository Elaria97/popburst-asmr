/* 玩法 5 · 赛博电子多巴胺 V2（4 颗独立声学机械键帽 + 超大行程 8 档磁吸推牌 + 棘轮旋钮 + 6 大差异化轴体音效包 + 多指并发！） */
const ToyCyber = (() => {
  const KEYS = [
    { label: '爽', sub: 'THOCK · 闷厚', short: 'THOCK', col: '#00F5D4' },
    { label: '脆', sub: 'CLICK · 脆弹', short: 'CLICK', col: '#00BBF9' },
    { label: '爆', sub: 'SNAP · 爆点', short: 'SNAP', col: '#9B5DE5' },
    { label: '稳', sub: 'CLACK · 重击', short: 'CLACK', col: '#F15BB5' },
  ];

  const PACKS = [
    { id: 'mahjong',    name: '🀄 麻将石子轴', accent: '#00F5D4', desc: '闷厚石子麻将音 · 磁铁脆吸' },
    { id: 'blue',       name: '💎 清脆青轴',   accent: '#38BDF8', desc: '钢丝清脆双咔哒 · 利落机械感' },
    { id: 'rain',       name: '🌧️ 雨滴茶轴',  accent: '#60A5FA', desc: '温柔雨滴落木声 · 丝滑微段落' },
    { id: 'typewriter', name: '⌨️ 复古打字机', accent: '#F59E0B', desc: '铸铁连杆重敲 · 末键回车叮铃' },
    { id: 'wood',       name: '🪵 红木静心键', accent: '#FB923C', desc: '五声红木空腔叩击 · 算盘磁滑' },
    { id: 'synth',      name: '⚡ 赛博电音轴', accent: '#C084FC', desc: '全息电音晶振和弦 · 能量爬升' },
  ];

  const SLIDER_STEPS = 8; // 8 个细腻磁吸档位（0..7），上下大行程超爽滑！

  let W = 390, H = 720;
  let packId = 'mahjong';
  let keyAnim = [0, 0, 0, 0], keyGlow = [0, 0, 0, 0];
  let sliderPos = 3, sliderTarget = 3, sliderStep = 3;
  let sliderGlow = 0;
  let dialAngle = 0, dialStep = 0, dialGlow = 0;
  let dopamine = 18, overdrive = 0;
  let host = null;

  // 多指并发操控表（可左手滑磁吸推牌 + 右手敲键帽或转棘轮！）
  const ptrRoles = new Map(); // pointerId -> { type: 'slider'|'dial'|'key', lastAng }

  const P = () => PACKS.find(p => p.id === packId) || PACKS[0];

  function layout() {
    const pad = 20, innerW = W - pad * 2;
    const bar = { x: pad, y: 74, w: innerW, h: 34 };
    // 4 颗独立声学机械键帽（2x2）
    const kw = (innerW - 12) / 2, kh = 76;
    const keys = KEYS.map((k, i) => ({
      ...k, i,
      x: pad + (i % 2) * (kw + 12),
      y: 120 + Math.floor(i / 2) * (kh + 12),
      w: kw, h: kh,
    }));
    // 下半区动态撑满剩余高度（超长垂直滑动区域！）
    const lowerTop = 298;
    const lowerBottom = Math.max(lowerTop + 218, H - 56);
    const lowerH = Math.min(315, lowerBottom - lowerTop);
    const slW = Math.round(innerW * 0.52) - 6;
    const slider = { x: pad, y: lowerTop, w: slW, h: lowerH };

    const rightX = pad + slW + 14;
    const rightW = Math.max(40, innerW - slW - 14);
    const dialR = Math.max(16, Math.min(76, rightW * 0.45, lowerH * 0.36));
    const dial = { cx: rightX + rightW / 2, cy: lowerTop + lowerH * 0.44, r: dialR };
    return { bar, keys, slider, dial };
  }

  function boost(amount, x, y, txt, col) {
    dopamine += amount;
    host.addScore(Math.round(amount), x, y, txt, col);
    if (dopamine >= 100) {
      dopamine = 0;
      overdrive = 1;
      ASMR.chime(0);
      host.burst(W / 2, 92, P().accent, 18);
      host.burst(W / 2, 92, '#F15BB5', 18);
      host.shake(4.5);
    }
  }

  function renderUI() {
    const pills = PACKS.map(p =>
      `<button class="pill ${p.id === packId ? 'on' : ''}" data-act="sw" data-v="${p.id}">${p.name}</button>`
    ).join('');
    return `<div class="sub-pills dark">${pills}</div>`;
  }

  let swTimer = null;
  function onAction(act, val) {
    if (act === 'sw') {
      packId = val;
      const pk = P();
      ASMR.cyberKey(0, packId, -0.35);
      clearTimeout(swTimer);
      swTimer = setTimeout(() => { swTimer = null; ASMR.cyberKey(1, packId, 0.35); }, 95);
      host.toast(`${pk.name} · ${pk.desc}`);
      host.refreshUI();
    }
  }

  function resize(w, h) { W = w; H = h; }

  function updateSlider(y, sl) {
    const padY = 34;
    const t = Math.max(0, Math.min(1, (y - (sl.y + padY)) / (sl.h - padY * 2)));
    const st = Math.round(t * (SLIDER_STEPS - 1));
    sliderTarget = st;
    if (st !== sliderStep) {
      const dir = st > sliderStep ? '↓' : '↑';
      sliderStep = st;
      sliderGlow = 1;
      ASMR.magnetSnap(-0.35, packId, st, SLIDER_STEPS);
      host.shake(1.5);
      const sy = sl.y + padY + (st / (SLIDER_STEPS - 1)) * (sl.h - padY * 2);
      host.burst(sl.x + sl.w / 2, sy, P().accent, 6);
      boost(4, sl.x + sl.w / 2, sy, `${dir} ${st + 1}/${SLIDER_STEPS}`, P().accent);
    }
  }

  function onMultiDown(id, x, y) {
    const L = layout();
    const pan = Math.max(-0.75, Math.min(0.75, (x / W) * 2 - 1));
    // 1. 4 颗独立声学机械键帽（支持双手多键齐敲！）
    for (const k of L.keys) {
      if (x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h) {
        keyAnim[k.i] = 1; keyGlow[k.i] = 1;
        ptrRoles.set(id, { type: 'key', idx: k.i });
        ASMR.cyberKey(k.i, packId, pan);
        host.burst(k.x + k.w / 2, k.y + k.h / 2, k.col, 9);
        host.shake(k.i === 0 || k.i === 3 ? 2.2 : 1.5);
        boost(8, k.x + k.w / 2, k.y, k.short, k.col);
        return;
      }
    }
    // 2. 超大行程磁吸推牌（左侧，放宽边缘热区 8px 更跟手）
    const sl = L.slider;
    if (x >= sl.x - 8 && x <= sl.x + sl.w + 8 && y >= sl.y - 8 && y <= sl.y + sl.h + 10) {
      ptrRoles.set(id, { type: 'slider' });
      updateSlider(y, sl);
      return;
    }
    // 3. 棘轮旋钮（右侧，支持旋转连响 + 单点拨齿即响！）
    const d = L.dial;
    if (Math.hypot(x - d.cx, y - d.cy) <= d.r + 22) {
      ptrRoles.set(id, { type: 'dial', lastAng: Math.atan2(y - d.cy, x - d.cx), moved: false });
    }
  }

  function onMultiMove(id, x, y) {
    const role = ptrRoles.get(id);
    if (!role) return;
    const L = layout();
    if (role.type === 'slider') {
      updateSlider(y, L.slider);
    } else if (role.type === 'dial') {
      const d = L.dial;
      const ang = Math.atan2(y - d.cy, x - d.cx);
      let delta = ang - role.lastAng;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      role.lastAng = ang;
      dialAngle += delta;
      const step = Math.round(dialAngle / (Math.PI / 8));
      if (step !== dialStep) {
        role.moved = true;
        dialStep = step;
        dialGlow = 1;
        ASMR.ratchetTick(Math.abs(step), 0.35, packId, 1.7);
        host.shake(1.1);
        boost(3, d.cx, d.cy - d.r, 'TICK', '#F15BB5');
      }
    }
  }

  function onMultiUp(id) {
    const role = ptrRoles.get(id);
    if (role && role.type === 'dial' && !role.moved) {
      const d = layout().dial;
      dialAngle += Math.PI / 8;
      dialStep = Math.round(dialAngle / (Math.PI / 8));
      dialGlow = 1;
      ASMR.ratchetTick(Math.abs(dialStep), 0.35, packId, 1.7);
      host.shake(1.1);
      boost(3, d.cx, d.cy - d.r, 'TICK', '#F15BB5');
    }
    ptrRoles.delete(id);
  }
  function onDown(x, y) { onMultiDown(0, x, y); }
  function onMove(x, y) { onMultiMove(0, x, y); }
  function onUp() { onMultiUp(0); }

  function update(dt) {
    for (let i = 0; i < 4; i++) {
      keyAnim[i] = Math.max(0, keyAnim[i] - dt * 7.2);
      keyGlow[i] = Math.max(0, keyGlow[i] - dt * 2.2);
    }
    sliderPos += (sliderTarget - sliderPos) * Math.min(1, dt * 20);
    sliderGlow = Math.max(0, sliderGlow - dt * 2.8);
    dialGlow = Math.max(0, dialGlow - dt * 2.8);
    if (overdrive > 0) overdrive = Math.max(0, overdrive - dt * 1.1);
  }

  function draw(ctx) {
    const L = layout();
    const accent = P().accent;

    // 赛博深空网格底板
    ctx.fillStyle = '#0D0F18';
    ctx.fillRect(0, -24, W, H + 120);
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.055)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < W; x += 28) { ctx.moveTo(x, -24); ctx.lineTo(x, H + 120); }
    for (let y = -24; y < H + 120; y += 28) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();

    // 1. 电子多巴胺充能条
    const b = L.bar;
    ctx.save();
    ctx.fillStyle = '#171B2A';
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = overdrive > 0 ? accent : 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.5; ctx.stroke();
    const fillW = Math.max(8, (b.w - 8) * (overdrive > 0 ? 1 : dopamine / 100));
    const dg = ctx.createLinearGradient(b.x, 0, b.x + b.w, 0);
    dg.addColorStop(0, accent); dg.addColorStop(0.55, '#9B5DE5'); dg.addColorStop(1, '#F15BB5');
    ctx.fillStyle = dg;
    ctx.beginPath(); ctx.roundRect(b.x + 4, b.y + 4, fillW, b.h - 8, 8); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '700 12px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(overdrive > 0 ? '⚡ 电子多巴胺满格释放 ⚡' : `电子多巴胺 ${Math.round(dopamine)}%`, b.x + b.w / 2, b.y + b.h / 2);
    ctx.restore();

    // 2. 4 颗独立声学 CNC 机械键帽（每颗独特音色 + 触底光晕）
    for (const k of L.keys) {
      const press = keyAnim[k.i], glow = keyGlow[k.i];
      const drop = press * 7;
      ctx.save();
      ctx.fillStyle = '#121521';
      ctx.beginPath(); ctx.roundRect(k.x, k.y + 6, k.w, k.h, 16); ctx.fill();
      ctx.strokeStyle = glow > 0.05 ? k.col : 'rgba(255,255,255,0.10)';
      ctx.lineWidth = 1.5 + glow * 1.5; ctx.stroke();
      if (glow > 0.02) { ctx.shadowColor = k.col; ctx.shadowBlur = 22 * glow; }
      const kg = ctx.createLinearGradient(k.x, k.y + drop, k.x, k.y + k.h + drop);
      kg.addColorStop(0, '#272D42'); kg.addColorStop(1, '#191D2C');
      ctx.fillStyle = kg;
      ctx.beginPath(); ctx.roundRect(k.x + 2, k.y + drop, k.w - 4, k.h - 6, 14); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = glow > 0.05 ? k.col : 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = glow > 0.1 ? k.col : '#EDF2F7';
      ctx.font = '700 23px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(k.label, k.x + k.w / 2, k.y + k.h * 0.39 + drop);
      ctx.fillStyle = k.col; ctx.globalAlpha = 0.82;
      ctx.font = '600 10px -apple-system, monospace';
      ctx.fillText(k.sub, k.x + k.w / 2, k.y + k.h * 0.72 + drop);
      ctx.restore();
    }

    // 3. 超大行程 8 档磁吸推牌（左侧，大幅加长上下滑动轨道！）
    const sl = L.slider;
    const padY = 34;
    const trackH = sl.h - padY * 2;
    const thumbY = sl.y + padY + (sliderPos / (SLIDER_STEPS - 1)) * trackH;
    ctx.save();
    ctx.fillStyle = '#151927';
    ctx.beginPath(); ctx.roundRect(sl.x, sl.y, sl.w, sl.h, 20); ctx.fill();
    ctx.strokeStyle = sliderGlow > 0.1 ? accent : 'rgba(255,255,255,0.13)';
    ctx.lineWidth = 1.5 + sliderGlow * 0.8; ctx.stroke();

    // 中央发光磁吸滑槽能量轨
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath(); ctx.roundRect(sl.x + sl.w / 2 - 4, sl.y + padY - 6, 8, trackH + 12, 4); ctx.fill();
    const railG = ctx.createLinearGradient(0, sl.y + padY, 0, thumbY);
    railG.addColorStop(0, accent); railG.addColorStop(1, '#9B5DE5');
    ctx.fillStyle = railG;
    ctx.globalAlpha = 0.45 + sliderGlow * 0.4;
    ctx.beginPath(); ctx.roundRect(sl.x + sl.w / 2 - 3, sl.y + padY, 6, Math.max(6, thumbY - (sl.y + padY)), 3); ctx.fill();
    ctx.globalAlpha = 1;

    // 8 档对称磁吸定位点
    for (let i = 0; i < SLIDER_STEPS; i++) {
      const sy = sl.y + padY + (i / (SLIDER_STEPS - 1)) * trackH;
      const isCur = i === sliderStep;
      ctx.fillStyle = isCur ? accent : 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.arc(sl.x + 16, sy, isCur ? 4.2 : 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(sl.x + sl.w - 16, sy, isCur ? 4.2 : 2.8, 0, Math.PI * 2); ctx.fill();
    }

    // 宽大跟手 CNC 金属推牌块（56px 高）
    if (sliderGlow > 0.05) { ctx.shadowColor = accent; ctx.shadowBlur = 16 * sliderGlow; }
    const tg = ctx.createLinearGradient(sl.x + 24, thumbY - 28, sl.x + sl.w - 24, thumbY + 28);
    tg.addColorStop(0, '#36405D'); tg.addColorStop(1, '#1E2438');
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.roundRect(sl.x + 26, thumbY - 28, sl.w - 52, 56, 14); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = accent; ctx.lineWidth = 1.8; ctx.stroke();
    // 4 道 CNC 防滑霓虹刻纹
    ctx.strokeStyle = accent; ctx.globalAlpha = 0.68; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    [-11, -3.5, 3.5, 11].forEach(dy => {
      ctx.beginPath(); ctx.moveTo(sl.x + 40, thumbY + dy); ctx.lineTo(sl.x + sl.w - 40, thumbY + dy); ctx.stroke();
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(226,232,240,0.58)'; ctx.font = '600 10.5px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'center'; ctx.fillText(`磁吸推牌 · ${sliderStep + 1}/${SLIDER_STEPS} 档`, sl.x + sl.w / 2, sl.y + sl.h + 15);
    ctx.restore();

    // 4. 赛博棘轮旋钮（右侧，加大盘面更顺手）
    const d = L.dial;
    ctx.save();
    ctx.translate(d.cx, d.cy);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const active = ((dialStep % 16) + 16) % 16 === i;
      ctx.strokeStyle = active ? '#F15BB5' : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = active ? 3.2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (d.r + 3), Math.sin(a) * (d.r + 3));
      ctx.lineTo(Math.cos(a) * (d.r + 11), Math.sin(a) * (d.r + 11));
      ctx.stroke();
    }
    ctx.rotate(dialAngle);
    if (dialGlow > 0.05) { ctx.shadowColor = '#F15BB5'; ctx.shadowBlur = 18 * dialGlow; }
    const rg = ctx.createRadialGradient(-14, -14, 6, 0, 0, d.r);
    rg.addColorStop(0, '#363E5B'); rg.addColorStop(1, '#161A29');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(0, 0, d.r - 4, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#F15BB5'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#F15BB5';
    ctx.beginPath(); ctx.arc(d.r * 0.56, 0, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, 0, d.r * 0.34, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = 'rgba(226,232,240,0.58)'; ctx.font = '600 10.5px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('棘轮旋钮', d.cx, d.cy + d.r + 24);
    // 右下方当前音效包徽章提示（填补右下视觉留白）
    const bx = d.cx - 64, by = d.cy + d.r + 40;
    if (by + 44 < L.slider.y + L.slider.h + 10) {
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.beginPath(); ctx.roundRect(bx, by, 128, 42, 12); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = accent; ctx.font = '700 11px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(P().name, d.cx, by + 16);
      ctx.fillStyle = 'rgba(148,163,184,0.85)'; ctx.font = '500 9.5px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText('四键独立声学 · 多指并发', d.cx, by + 32);
    }
    ctx.restore();
  }

  function onExit() {
    clearTimeout(swTimer); swTimer = null;
    ptrRoles.clear();
  }

  return {
    id: 'cyber', name: '赛博解压', dark: true, hint: '4 颗独立声学键帽 · 超长 8 档磁吸推牌 · 6 种轴体音效随心切',
    init(h) { host = h; },
    onExit,
    resize, onDown, onMove, onUp, onMultiDown, onMultiMove, onMultiUp, update, draw, renderUI, onAction,
  };
})();
