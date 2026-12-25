/* 玩法 18 · 感官脆壳与立体摇铃工坊（捏碎干果壳 · 清脆立体摇铃）
 * 1. nuts (捏碎干果壳)：纸皮核桃 / 开口开心果 / 夏威夷果 / 糖炒板栗，长按或连捏蓄力听硬壳咯吱声，瞬间「嘎嘣！」炸裂飞壳露出完整饱满果仁！
 * 2. bell (清脆立体摇铃)：日式玻璃风铃 / 复古黄铜手铃 / 招财金铃铛 / 圣诞串铃 / 传统拨浪鼓，真实阻尼钟摆物理 + 多谐波金属/玻璃模态合成 + 手机摇晃加速计感应！
 */
const ToySensory = (() => {
  const MODES = [
    { id: 'nuts', name: '🥜 捏干果壳', hint: '长按或连点干果蓄力，听硬壳「嘎嘣！」爆裂露出完整果仁！' },
    { id: 'bell', name: '🔔 立体摇铃', hint: '左右划动摇响风铃与铜铃，也可开启手机摇晃实时感应！' },
  ];

  // ---------- 1. 4 款写实干果 ----------
  const NUTS = [
    { id: 'walnut',    name: '🌰 纸皮核桃', shellA: '#C89B6B', shellB: '#7F5532', crackCol: '#3D2414', kernA: '#F3D098', kernB: '#B87B3B', rx: 64, ry: 74, ridge: true },
    { id: 'pistachio', name: '🟢 开心果',   shellA: '#F5E8D3', shellB: '#CBB692', crackCol: '#6B583B', kernA: '#8CD147', kernB: '#4F8A24', rx: 52, ry: 68, split: true },
    { id: 'macadamia', name: '⚪ 夏威夷果', shellA: '#7A4B2E', shellB: '#3D2212', crackCol: '#1E0F06', kernA: '#FFF9E6', kernB: '#E6CFA2', rx: 60, ry: 60, smooth: true },
    { id: 'chestnut',  name: '🌰 糖炒板栗', shellA: '#6E2B19', shellB: '#381209', crackCol: '#1D0904', kernA: '#FFE066', kernB: '#D99118', rx: 64, ry: 58, glossy: true },
  ];

  // ---------- 2. 7 款精致立体摇铃（新增天然果壳摇铃 & 珍珠贝壳风铃 + 全系精细 3D 升级！） ----------
  const BELLS = [
    { id: 'nutshell', name: '🌰 果壳摇铃', hint: '轻划摇晃手作天然果壳串，听 18 颗干果壳碰撞如雨声瀑布般治愈！', colA: '#C68B59', colB: '#5E381E', cord: '#B08968' },
    { id: 'seashell', name: '🐚 贝壳风铃', hint: '轻划拂动珍珠母贝与扇贝风铃，海风般清脆细碎珠贝碰撞！',         colA: '#FFF5F7', colB: '#BAE6FD', cord: '#E2D4C0' },
    { id: 'glass',    name: '🎐 玻璃风铃', hint: '轻划或吹风摇动樱花彩绘玻璃风铃，听清透泛音叮铃！',               colA: '#F8FBFF', colB: '#BAE6FD', cord: '#C92A2A' },
    { id: 'brass',    name: '🔔 黄铜手铃', hint: '左右摇晃复古黄铜手铃，浑厚清亮金属共鸣！',                       colA: '#FFE08A', colB: '#B78328', cord: '#8C5E3C' },
    { id: 'gold',     name: '🐱 招财金铃', hint: '轻拨红结招财金铃铛，清脆高音叮当响不停！',                       colA: '#FFF0A8', colB: '#D98A16', cord: '#C92A2A' },
    { id: 'sleigh',   name: '🎄 圣诞串铃', hint: '大力晃动 6 颗红皮带银金串铃，满满清脆欢快叮铃铃！',               colA: '#F1F5F9', colB: '#94A3B8', cord: '#C92A2A' },
    { id: 'rattle',   name: '🥁 拨浪鼓',   hint: '左右快速来回搓转木柄，听传统朱漆拨浪鼓清脆咚嗒！',               colA: '#FFE8CC', colB: '#E8590C', cord: '#A61E4D' },
  ];

  // 果壳摇铃：5 条错落麻绳串起 18 颗天然干果壳（确定性自然色调与弧度，零闪烁）
  const NUTSHELL_STRANDS = [
    { xOff: -34, len: 132, shells: [{ y: 42, sc: 0.92, rot: -0.35, cA: '#B57B4C', cB: '#5E3619' }, { y: 84, sc: 1.0, rot: 0.25, cA: '#9C6238', cB: '#4A2810' }, { y: 124, sc: 0.95, rot: -0.18, cA: '#C68F5E', cB: '#6B3F20' }] },
    { xOff: -17, len: 162, shells: [{ y: 34, sc: 0.88, rot: 0.22, cA: '#A66C3E', cB: '#522E14' }, { y: 74, sc: 1.06, rot: -0.28, cA: '#C89262', cB: '#6E4222' }, { y: 114, sc: 0.98, rot: 0.30, cA: '#8F562C', cB: '#3E200B' }, { y: 154, sc: 1.02, rot: -0.22, cA: '#BA804E', cB: '#5A3316' }] },
    { xOff: 0,   len: 176, shells: [{ y: 38, sc: 0.96, rot: -0.15, cA: '#C48C5C', cB: '#643A1C' }, { y: 78, sc: 1.08, rot: 0.26, cA: '#965E34', cB: '#47260F' }, { y: 120, sc: 1.04, rot: -0.24, cA: '#BD8452', cB: '#5D3518' }, { y: 162, sc: 1.06, rot: 0.14, cA: '#A86E40', cB: '#4D2B12' }] },
    { xOff: 17,  len: 158, shells: [{ y: 36, sc: 0.90, rot: -0.26, cA: '#9A6036', cB: '#48270F' }, { y: 76, sc: 1.02, rot: 0.24, cA: '#C68E5E', cB: '#693E1E' }, { y: 116, sc: 0.96, rot: -0.28, cA: '#AC7244', cB: '#542F15' }, { y: 152, sc: 0.98, rot: 0.20, cA: '#8D552C', cB: '#3D1F0A' }] },
    { xOff: 34,  len: 130, shells: [{ y: 44, sc: 0.90, rot: 0.32, cA: '#C28A5A', cB: '#63391B' }, { y: 86, sc: 0.98, rot: -0.22, cA: '#9C6238', cB: '#4B2911' }, { y: 122, sc: 0.94, rot: 0.20, cA: '#B87E4E', cB: '#5B3417' }] },
  ];

  // 贝壳风铃：5 条珍珠母贝圆片 + 底部放射扇贝垂链（彩虹珠光配色！）
  const SEASHELL_STRANDS = [
    { xOff: -52, discs: [{ y: 42, r: 15, tint: '#FFE4EE', tint2: '#F8C4D8' }, { y: 82, r: 14, tint: '#FFFDF8', tint2: '#E8DFD0' }, { y: 120, r: 13, tint: '#E0F7FA', tint2: '#B2EBF2' }], scallopY: 156, sc: 0.88 },
    { xOff: -26, discs: [{ y: 34, r: 15, tint: '#FFF8EC', tint2: '#F2DFC2' }, { y: 74, r: 16, tint: '#E6F4FE', tint2: '#BAE0FA' }, { y: 114, r: 14, tint: '#FFEBF2', tint2: '#F7C6D9' }, { y: 152, r: 13, tint: '#FFFDF9', tint2: '#EAE0D2' }], scallopY: 188, sc: 0.96 },
    { xOff: 0,   discs: [{ y: 38, r: 16, tint: '#FFFDF8', tint2: '#EFE2CE' }, { y: 80, r: 17, tint: '#FFE6F0', tint2: '#F6BED6' }, { y: 122, r: 16, tint: '#E4F8F4', tint2: '#B6EAE0' }, { y: 162, r: 14, tint: '#FFF6E8', tint2: '#EED6B4' }], scallopY: 202, sc: 1.06 },
    { xOff: 26,  discs: [{ y: 34, r: 15, tint: '#E6F5FC', tint2: '#BBE0F5' }, { y: 74, r: 16, tint: '#FFFDF8', tint2: '#EAE0D0' }, { y: 114, r: 14, tint: '#FFE8F0', tint2: '#F4C0D4' }, { y: 152, r: 13, tint: '#E6F8F2', tint2: '#BCE8DA' }], scallopY: 186, sc: 0.96 },
    { xOff: 52,  discs: [{ y: 44, r: 15, tint: '#FFF6EA', tint2: '#EED8BA' }, { y: 84, r: 14, tint: '#FFE6EE', tint2: '#F5C2D4' }, { y: 122, r: 13, tint: '#FFFDF8', tint2: '#E6DDD0' }], scallopY: 158, sc: 0.88 },
  ];

  let W = 390, H = 560, cx = 195, cy = 280;
  let modeIdx = 0;
  let host = null;
  let tSec = 0;
  let down = null;

  // Nuts state
  let nutIdx = 0;
  let nutState = 'whole'; // 'whole' | 'cracked'
  let nutStress = 0;      // 0..1 pressure buildup
  let holdingNut = false;
  let nutShards = [];
  let crackedTotal = 0;
  let kernelPopAnim = 0;

  // Bell state
  let bellIdx = 0;
  let bellAng = 0;        // pendulum angle (rad)
  let bellVel = 0;        // angular velocity
  let clapperAng = 0;
  let clapperVel = 0;
  let soundWaves = [];    // visual acoustic rings
  let bellRings = 0;
  let motionOn = false;
  let motionHandler = null;
  let motionPrevAcc = null;
  let lastRingT = 0;

  const M = () => MODES[modeIdx];

  function resetNut() {
    nutState = 'whole';
    nutStress = 0;
    holdingNut = false;
    nutShards = [];
    kernelPopAnim = 0;
  }

  function crackCurrentNut(pan = 0) {
    if (nutState === 'cracked') return;
    const n = NUTS[nutIdx];
    nutState = 'cracked';
    nutStress = 1;
    holdingNut = false;
    kernelPopAnim = 1;
    crackedTotal++;

    // 生成两片大主壳 + 10 片飞散干硬碎壳
    nutShards = [];
    for (let side = -1; side <= 1; side += 2) {
      nutShards.push({
        x: cx + side * 14, y: cy - 6,
        vx: side * (165 + Math.random() * 55),
        vy: -135 - Math.random() * 55,
        rot: side * 0.25, vr: side * (4 + Math.random() * 3),
        w: n.rx * 0.85, h: n.ry * 0.82, big: true,
        colA: n.shellA, colB: n.shellB, life: 1,
      });
    }
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 95 + Math.random() * 145;
      nutShards.push({
        x: cx + (Math.random() - 0.5) * 26, y: cy + (Math.random() - 0.5) * 26,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 90,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 10,
        w: 10 + Math.random() * 14, h: 7 + Math.random() * 10, big: false,
        colA: n.shellA, colB: n.shellB, life: 1,
      });
    }
    ASMR.nutCrack(n.id, pan);
    host && host.burst(cx, cy, n.shellA, 12, { shard: true });
    host && host.addScore(8, cx, cy - 55, '嘎嘣! 完整大果仁!', n.kernB);
    host && host.shake(3.4);
    host && host.refreshUI();
  }

  function canUsePhoneShake() {
    if (typeof GameGlobal !== 'undefined' && GameGlobal.__IS_WX_DEVTOOLS) return false;
    if (typeof wx !== 'undefined' && typeof wx.startAccelerometer === 'function') return true;
    if (typeof window !== 'undefined' && window.bridge && window.bridge.device && window.bridge.device.type) {
      const dt = String(window.bridge.device.type).toLowerCase();
      if (dt === 'mobile' || dt === 'tablet') return true;
      if (dt === 'desktop') return false;
    }
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
    if (/Mobi|Android|iPhone|iPad|iPod/i.test(ua)) return true;
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches && (navigator.maxTouchPoints || 0) > 1) return true;
    return false;
  }

  function getBellLayout(bellId) {
    const dockTop = (typeof window !== 'undefined' && typeof window.__PLAY_DOCK_TOP_LOCAL === 'number' && window.__PLAY_DOCK_TOP_LOCAL > 140)
      ? window.__PLAY_DOCK_TOP_LOCAL
      : (H - 130);
    const beamY = dockTop < 440 ? Math.max(52, Math.min(84, Math.round(dockTop * 0.21))) : 84;
    const pivotY = beamY + 16;
    const dropMap = { glass: 364, rattle: 334, seashell: 312, gold: 304, nutshell: 274, sleigh: 270, brass: 254 };
    const needDrop = dropMap[bellId] || 320;
    const bellScale = Math.max(0.45, Math.min(1, (dockTop - pivotY - 12) / needDrop));
    return { dockTop, beamY, pivotY, bellScale };
  }

  function triggerBellRing(energy, pan) {
    const now = performance.now();
    if (now - lastRingT < 75) return;
    lastRingT = now;
    const b = BELLS[bellIdx];
    const bl = getBellLayout(b.id);
    ASMR.bellRing(b.id, energy, pan);
    bellRings++;
    soundWaves.push({
      x: cx + Math.sin(bellAng) * 90 * bl.bellScale,
      y: bl.pivotY + 140 * bl.bellScale,
      r: 22 * bl.bellScale,
      life: 1,
      col: b.id === 'glass' ? '#7DD3FC' : (b.id === 'seashell' ? '#F472B6' : (b.id === 'nutshell' ? '#B87B48' : (b.id === 'sleigh' ? '#F87171' : '#FBBF24'))),
    });
    if (soundWaves.length > 10) soundWaves.shift();
    const popTxt = b.id === 'rattle' ? '咚嗒!' : (b.id === 'nutshell' ? '咔哒哒~' : (b.id === 'seashell' ? '叮嗒~' : '叮铃~'));
    const popCol = b.id === 'glass' ? '#0284C7' : (b.id === 'seashell' ? '#DB2777' : (b.id === 'nutshell' ? '#8C5124' : '#D97706'));
    host && host.addScore(2, cx + pan * 55, Math.max(88, bl.pivotY + 80 * bl.bellScale), popTxt, popCol);
  }

  let isActive = false;
  let breezeTimer = null;

  function toggleMotion() {
    if (motionOn) {
      motionOn = false;
      motionPrevAcc = null;
      if (motionHandler) window.removeEventListener('devicemotion', motionHandler);
      motionHandler = null;
      host && host.toast('已关闭手机摇晃感应');
      host && host.refreshUI();
      return;
    }
    const enable = () => {
      if (!isActive) return;
      if (motionHandler) window.removeEventListener('devicemotion', motionHandler);
      motionOn = true;
      motionPrevAcc = null;
      motionHandler = e => {
        if (!isActive || M().id !== 'bell') return;
        const acc = e.accelerationIncludingGravity || e.acceleration;
        if (!acc) return;
        const ax = acc.x || 0, ay = acc.y || 0, az = acc.z || 0;
        const mag = Math.hypot(ax, ay, az);
        let dMag = 0;
        if (motionPrevAcc) {
          dMag = Math.hypot(ax - motionPrevAcc.x, ay - motionPrevAcc.y, az - motionPrevAcc.z);
        }
        motionPrevAcc = { x: ax, y: ay, z: az };
        if (mag > 13.5 || dMag > 5.5) {
          ASMR.unlock();
          const strength = Math.max(mag - 11.5, dMag * 0.9);
          bellVel += Math.max(-9, Math.min(9, ax * 0.65));
          triggerBellRing(Math.min(1.25, Math.max(0.35, strength * 0.14)), Math.max(-0.7, Math.min(0.7, ax / 12)));
        }
      };
      window.addEventListener('devicemotion', motionHandler, { passive: true });
      host && host.toast('📱 摇晃感应已开启！晃动手机即可叮铃铃响！');
      host && host.refreshUI();
    };
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission().then(r => {
        if (r === 'granted') enable();
        else host && host.toast('未授予运动传感器权限，划动屏幕同样可摇响 🔔');
      }).catch(() => host && host.toast('请直接在屏幕左右划动摇响铃铛 🔔'));
    } else {
      enable();
    }
  }

  function setMode(val) {
    const idx = typeof val === 'string' && isNaN(+val)
      ? Math.max(0, MODES.findIndex(x => x.id === val))
      : Math.max(0, Math.min(MODES.length - 1, +val || 0));
    modeIdx = idx;
    if (idx === 0) resetNut();
    else { bellAng = 0.28; bellVel = -2.4; triggerBellRing(0.85, 0); }
    host && host.refreshUI();
  }

  function onEnter() {
    isActive = true;
  }

  function onExit() {
    isActive = false;
    holdingNut = false;
    down = null;
    if (breezeTimer) { clearTimeout(breezeTimer); breezeTimer = null; }
    if (motionOn && motionHandler) {
      window.removeEventListener('devicemotion', motionHandler);
      motionHandler = null;
      motionPrevAcc = null;
      motionOn = false;
    }
  }

  function resize(w, h) {
    W = w; H = h;
    cx = w * 0.5;
    cy = h * 0.48;
  }

  function onDown(x, y) {
    down = { x, y, px: x, py: y };
    if (M().id === 'nuts') {
      if (nutState === 'cracked') {
        ASMR.nutKernelPop((x - cx) / 140);
        host && host.addScore(4, cx, cy - 45, '收进果仁碗! 😋', '#D97706');
        resetNut();
        host && host.refreshUI();
      } else {
        holdingNut = true;
        nutStress = Math.min(1, nutStress + 0.34);
        ASMR.nutStrain(NUTS[nutIdx].id, (x - cx) / 140);
        host && host.shake(1.2);
        if (nutStress >= 0.96) crackCurrentNut((x - cx) / 140);
      }
    } else {
      const dir = x < cx ? -1 : 1;
      bellVel += dir * 4.2;
      triggerBellRing(0.95, Math.max(-0.7, Math.min(0.7, (x - cx) / 150)));
      host && host.refreshUI();
    }
  }

  function onMove(x, y) {
    if (!down) return;
    const vx = x - down.px;
    down.px = x; down.py = y; down.x = x; down.y = y;
    if (M().id === 'bell' && Math.abs(vx) > 2.2) {
      bellVel += Math.max(-3.5, Math.min(3.5, vx * 0.14));
      if (Math.abs(vx) > 7) {
        triggerBellRing(Math.min(1.25, 0.45 + Math.abs(vx) * 0.03), Math.max(-0.72, Math.min(0.72, (x - cx) / 150)));
      }
    }
  }

  function onUp() {
    down = null;
    holdingNut = false;
  }

  function onHold(key, isDown) {
    if (M().id === 'nuts' && key === 'squeeze') {
      holdingNut = !!isDown;
      if (isDown && nutState === 'cracked') resetNut();
    }
  }

  function onAction(act, val) {
    if (act === 'mode') { setMode(val); return; }
    if (act === 'nut') { nutIdx = +val || 0; resetNut(); host && host.refreshUI(); return; }
    if (act === 'nutNext') {
      if (nutState === 'whole') crackCurrentNut(0);
      else { resetNut(); host && host.refreshUI(); }
      return;
    }
    if (act === 'bell') {
      bellIdx = +val || 0;
      bellVel = 4.6;
      triggerBellRing(1.0, 0);
      host && host.refreshUI();
      return;
    }
    if (act === 'breeze') {
      bellVel += (Math.random() < 0.5 ? 1 : -1) * 5.8;
      triggerBellRing(1.1, (Math.random() - 0.5) * 0.5);
      if (breezeTimer) clearTimeout(breezeTimer);
      breezeTimer = setTimeout(() => { breezeTimer = null; if (isActive && M().id === 'bell') triggerBellRing(0.72, (Math.random() - 0.5) * 0.6); }, 240);
      host && host.refreshUI();
      return;
    }
    if (act === 'ring') {
      const dir = bellAng >= 0 ? -1 : 1;
      bellVel += dir * 6.2;
      triggerBellRing(1.05, dir * 0.45);
      host && host.refreshUI();
      return;
    }
    if (act === 'motion') { toggleMotion(); return; }
  }

  function renderUI() {
    const m = M().id;
    const modeBar = `<div class="sub-pills">${MODES.map((it, i) => `<button class="pill ${i === modeIdx ? 'on' : ''}" data-act="mode" data-v="${i}">${it.name}</button>`).join('')}</div>`;
    if (m === 'nuts') {
      const n = NUTS[nutIdx];
      return `${modeBar}
        <div class="sub-pills">${NUTS.map((it, i) => `<button class="pill ${i === nutIdx ? 'on' : ''}" data-act="nut" data-v="${i}">${it.name}</button>`).join('')}</div>
        <div class="sub-stat-bar">
          <span class="mini-stat">${nutState === 'cracked' ? '✨ 完整果仁已剥出！点果仁收进碗' : `蓄力压力 <b>${Math.round(nutStress * 100)}%</b>`}</span>
          <span class="mini-stat">已剥开 <b>${crackedTotal}</b> 颗</span>
        </div>
        <div class="sub-actions wide-grid cols-2">
          <button class="act-btn" data-act="nutNext">${nutState === 'cracked' ? '🌰 下一颗干果' : '⚡ 一键嘎嘣裂'}</button>
          <button class="act-btn primary-press" data-hold="squeeze">💥 按住捏裂</button>
        </div>`;
    }
    const showShake = canUsePhoneShake();
    const statRight = showShake
      ? (motionOn ? '📱 摇晃已开启·晃动发声' : '👆 点左下角开启手机摇晃')
      : '划动或点按钮摇响风铃';
    const leftBtn = showShake
      ? `<button class="act-btn ${motionOn ? 'on' : ''}" data-act="motion">${motionOn ? '✅ 摇晃已开·点关' : '📱 点此开启摇晃'}</button>`
      : `<button class="act-btn" data-act="ring">🔔 摇响铃铛</button>`;
    return `${modeBar}
      <div class="sub-pills">${BELLS.map((it, i) => `<button class="pill ${i === bellIdx ? 'on' : ''}" data-act="bell" data-v="${i}">${it.name}</button>`).join('')}</div>
      <div class="sub-stat-bar">
        <span class="mini-stat">${BELLS[bellIdx].name} · 清脆摇响 <b>${bellRings}</b> 声</span>
        <span class="mini-stat">${statRight}</span>
      </div>
      <div class="sub-actions wide-grid cols-2">
        ${leftBtn}
        <button class="act-btn primary-press" data-act="breeze">💨 阵风吹响</button>
      </div>`;
  }

  function update(dt) {
    tSec += dt;
    if (M().id === 'nuts') {
      if (holdingNut && nutState === 'whole') {
        nutStress = Math.min(1, nutStress + dt * 1.15);
        ASMR.nutStrain(NUTS[nutIdx].id, 0);
        host && host.shake(0.6 + nutStress * 1.6);
        if (nutStress >= 1) crackCurrentNut(0);
      } else if (nutState === 'whole' && nutStress > 0) {
        nutStress = Math.max(0, nutStress - dt * 0.55);
      }
      if (kernelPopAnim > 0) kernelPopAnim = Math.max(0, kernelPopAnim - dt * 3.5);
      for (const sh of nutShards) {
        sh.vy += 620 * dt;
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.rot += sh.vr * dt;
        const floor = cy + 128;
        if (sh.y > floor) { sh.y = floor; sh.vy *= -0.25; sh.vx *= 0.65; sh.vr *= 0.6; }
        sh.life = Math.max(0.2, sh.life - dt * 0.14);
      }
      return;
    }

    // Bell damped pendulum + inner clapper collision
    const k = 22.0, damp = 0.965;
    bellVel += (-k * Math.sin(bellAng)) * dt;
    bellVel *= Math.pow(damp, dt * 60);
    bellAng += bellVel * dt;
    bellAng = Math.max(-0.68, Math.min(0.68, bellAng));

    clapperVel += (-34 * Math.sin(clapperAng - bellAng * 0.72)) * dt;
    clapperVel *= Math.pow(0.94, dt * 60);
    clapperAng += clapperVel * dt;
    if (Math.abs(clapperAng - bellAng) > 0.24 && Math.abs(bellVel) > 1.2) {
      clapperVel = -clapperVel * 0.6 + bellVel * 0.5;
      clapperAng = bellAng + Math.sign(clapperAng - bellAng) * 0.22;
      triggerBellRing(Math.min(1.2, Math.abs(bellVel) * 0.24), Math.max(-0.72, Math.min(0.72, bellAng * 0.85)));
    }
    for (let i = soundWaves.length - 1; i >= 0; i--) {
      const sw = soundWaves[i];
      sw.r += 145 * dt;
      sw.life -= dt * 1.35;
      if (sw.life <= 0) soundWaves.splice(i, 1);
    }
  }

  // ---------- 绘制：1. 捏碎干果壳（胡桃木盘 + 高精 3D 核桃/开心果/夏威夷果/板栗 + 锯齿黄铜核桃夹） ----------
  function drawNutsScene(ctx) {
    const n = NUTS[nutIdx];
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#F8F2E9'); bg.addColorStop(1, '#E8DAC8');
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);

    const dockTop = (typeof window !== 'undefined' && typeof window.__PLAY_DOCK_TOP_LOCAL === 'number' && window.__PLAY_DOCK_TOP_LOCAL > 140)
      ? window.__PLAY_DOCK_TOP_LOCAL
      : (H - 130);
    const topSafe = dockTop < 440 ? 64 : 92;
    const availH = Math.max(140, dockTop - topSafe);
    const nutScale = Math.max(0.55, Math.min(1, availH / 268));
    const targetCy = topSafe + availH * 0.52;
    ctx.save();
    ctx.translate(cx, targetCy);
    ctx.scale(nutScale, nutScale);
    ctx.translate(-cx, -cy);

    // 1. 车削实木圆盘（多层立体阴影 + 胡桃木纹 + 倒角高光盘沿）
    ctx.save();
    ctx.shadowColor = 'rgba(78, 48, 24, 0.22)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#9C734B';
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, 140, 128, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, cy, 138, 126, 0, 0, Math.PI * 2); ctx.clip();
    const trayG = ctx.createRadialGradient(cx - 34, cy - 38, 16, cx, cy, 142);
    trayG.addColorStop(0, '#E9D3B8'); trayG.addColorStop(0.68, '#CAA780'); trayG.addColorStop(0.92, '#9E764E'); trayG.addColorStop(1, '#755333');
    ctx.fillStyle = trayG; ctx.fillRect(cx - 145, cy - 135, 290, 270);
    // 真实实木年轮纹
    ctx.strokeStyle = 'rgba(92, 56, 26, 0.11)'; ctx.lineWidth = 1.4;
    for (let y = cy - 120; y <= cy + 120; y += 14) {
      ctx.beginPath(); ctx.moveTo(cx - 140, y); ctx.bezierCurveTo(cx - 45, y + 6, cx + 45, y - 6, cx + 140, y + 2); ctx.stroke();
    }
    // 盘内凹阴影圈
    ctx.strokeStyle = 'rgba(72, 42, 18, 0.22)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(cx, cy, 124, 112, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    // 盘沿暖白反光环
    ctx.strokeStyle = 'rgba(255, 246, 234, 0.72)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(cx, cy, 137, 125, 0, 0, Math.PI * 2); ctx.stroke();

    // 2. 已剥开的饱满 3D 果仁（核桃双瓣脑仁纹理 / 翠绿开心果仁 / 奶白夏威夷果 / 金黄糖炒栗仁）
    if (nutState === 'cracked') {
      const popSc = 1 + Math.sin(kernelPopAnim * Math.PI) * 0.22;
      ctx.save();
      ctx.translate(cx, cy); ctx.scale(popSc, popSc);
      ctx.fillStyle = 'rgba(72, 42, 18, 0.24)';
      ctx.beginPath(); ctx.ellipse(4, 12, 52, 46, 0, 0, Math.PI * 2); ctx.fill();

      const kg = ctx.createRadialGradient(-16, -18, 4, 0, 0, 62);
      kg.addColorStop(0, '#FFF5DC'); kg.addColorStop(0.28, n.kernA); kg.addColorStop(1, n.kernB);
      ctx.fillStyle = kg;
      if (n.id === 'walnut') {
        // 写实双叶凹凸核桃仁（每侧 3 瓣脑回曲面 + 棕金脉络！）
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(s * 22, -16, 22, 24, s * 0.32, 0, Math.PI * 2);
          ctx.ellipse(s * 26, 6, 20, 22, -s * 0.12, 0, Math.PI * 2);
          ctx.ellipse(s * 16, 24, 18, 19, -s * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(110, 64, 20, 0.45)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, 38); ctx.stroke();
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(s * 6, -12); ctx.quadraticCurveTo(s * 22, -20, s * 32, -8);
          ctx.moveTo(s * 6, 8); ctx.quadraticCurveTo(s * 24, 4, s * 34, 14);
          ctx.moveTo(s * 5, 22); ctx.quadraticCurveTo(s * 16, 28, s * 24, 24);
          ctx.stroke();
        }
      } else if (n.id === 'pistachio') {
        ctx.beginPath(); ctx.ellipse(0, 0, 36, 48, 0.08, 0, Math.PI * 2); ctx.fill();
        // 开心果仁紫褐薄膜斑纹
        ctx.fillStyle = 'rgba(134, 62, 74, 0.36)';
        ctx.beginPath(); ctx.ellipse(12, -8, 14, 26, 0.2, 0, Math.PI * 2); ctx.fill();
      } else if (n.id === 'macadamia') {
        ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(196, 168, 120, 0.45)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, 0, 38, -0.8, 0.9); ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -44); ctx.bezierCurveTo(44, -18, 44, 34, 0, 40); ctx.bezierCurveTo(-44, 34, -44, -18, 0, -44);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath(); ctx.ellipse(-14, -18, 12, 6.5, -0.48, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {
      // 3. 完整 3D 干果 + 真实锯齿黄铜核桃夹
      const jitterX = (Math.random() - 0.5) * nutStress * 5;
      const jitterY = (Math.random() - 0.5) * nutStress * 5;
      const sqX = 1 - nutStress * 0.08, sqY = 1 + nutStress * 0.05;

      // 干果接触阴影
      ctx.fillStyle = 'rgba(66, 38, 16, 0.28)';
      ctx.beginPath(); ctx.ellipse(cx + 8, cy + 16, n.rx * 0.92, n.ry * 0.86, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(cx + jitterX, cy + jitterY);
      ctx.scale(sqX, sqY);

      const sg = ctx.createRadialGradient(-n.rx * 0.34, -n.ry * 0.36, 8, 4, 6, n.ry * 1.25);
      sg.addColorStop(0, '#F2D6B3');
      sg.addColorStop(0.24, n.shellA);
      sg.addColorStop(0.76, n.shellB);
      sg.addColorStop(1, '#2C170B');
      ctx.fillStyle = sg;
      ctx.beginPath();
      if (n.id === 'chestnut') {
        ctx.moveTo(0, -n.ry);
        ctx.bezierCurveTo(n.rx * 1.15, -n.ry * 0.25, n.rx * 0.98, n.ry * 0.95, 0, n.ry);
        ctx.bezierCurveTo(-n.rx * 0.98, n.ry * 0.95, -n.rx * 1.15, -n.ry * 0.25, 0, -n.ry);
      } else {
        ctx.ellipse(0, 0, n.rx, n.ry, 0, 0, Math.PI * 2);
      }
      ctx.fill();

      if (n.ridge) {
        // 核桃立体中缝凸脊 + 深邃麻坑褶皱
        ctx.strokeStyle = 'rgba(248, 224, 188, 0.45)'; ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.moveTo(-2, -n.ry + 6); ctx.lineTo(-2, n.ry - 6); ctx.stroke();
        ctx.strokeStyle = 'rgba(62, 34, 14, 0.52)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(1, -n.ry + 6); ctx.lineTo(1, n.ry - 6); ctx.stroke();
        for (let k = -3; k <= 3; k++) {
          const yy = k * 17;
          ctx.strokeStyle = 'rgba(62, 34, 14, 0.38)'; ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(-n.rx * 0.72, yy); ctx.bezierCurveTo(-n.rx * 0.42, yy - 8, -n.rx * 0.18, yy + 9, -5, yy);
          ctx.moveTo(n.rx * 0.72, yy); ctx.bezierCurveTo(n.rx * 0.42, yy + 8, n.rx * 0.18, yy - 9, 5, yy);
          ctx.stroke();
        }
      } else if (n.split) {
        // 开心果天然张口裂缝 + 紫皮翠绿仁
        ctx.fillStyle = '#3B2818';
        ctx.beginPath(); ctx.ellipse(0, -4, 18, 44, 0, 0, Math.PI * 2); ctx.fill();
        const pkG = ctx.createRadialGradient(-4, -12, 2, 0, -4, 34);
        pkG.addColorStop(0, '#B5E86A'); pkG.addColorStop(0.65, '#68A82C'); pkG.addColorStop(1, '#7A3E48');
        ctx.fillStyle = pkG;
        ctx.beginPath(); ctx.ellipse(0, -4, 13, 38, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFF9EE'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, -4, 18, 44, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (n.glossy) {
        // 板栗底部灰白绒毛脐斑 + 漆亮油光
        ctx.fillStyle = '#D2B79B';
        ctx.beginPath(); ctx.ellipse(0, n.ry * 0.72, n.rx * 0.58, n.ry * 0.24, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
        ctx.beginPath(); ctx.ellipse(-20, -16, 14, 28, -0.32, 0, Math.PI * 2); ctx.fill();
      } else if (n.smooth) {
        ctx.fillStyle = 'rgba(255, 240, 220, 0.26)';
        ctx.beginPath(); ctx.ellipse(-18, -20, 16, 10, -0.45, 0, Math.PI * 2); ctx.fill();
      }

      // 蓄力爆裂深裂缝
      if (nutStress > 0.10) {
        ctx.strokeStyle = n.crackCol; ctx.lineWidth = 2 + nutStress * 2.8; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -n.ry * 0.75 * nutStress);
        ctx.lineTo(-14 * nutStress, -10);
        ctx.lineTo(15 * nutStress, 12);
        ctx.lineTo(-8 * nutStress, n.ry * 0.75 * nutStress);
        if (nutStress > 0.45) {
          ctx.moveTo(-14 * nutStress, -10); ctx.lineTo(-34 * nutStress, -24 * nutStress);
          ctx.moveTo(15 * nutStress, 12); ctx.lineTo(36 * nutStress, 24 * nutStress);
        }
        ctx.stroke();
      }
      ctx.restore();

      // 精工铰链黄铜锯齿核桃夹钳臂（从顶部铰链轴自然包夹干果两侧，蓄力时精准夹紧！）
      const jawOpen = 0.24 - nutStress * 0.14;
      ctx.save();
      ctx.translate(cx, cy - 116);
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.rotate(s * jawOpen);
        ctx.shadowColor = 'rgba(62, 36, 14, 0.24)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
        const brassG = ctx.createLinearGradient(0, 0, s * 60, 195);
        brassG.addColorStop(0, '#FFF1B8'); brassG.addColorStop(0.45, '#D4A544'); brassG.addColorStop(1, '#8C621B');
        ctx.fillStyle = brassG;
        // 弧形铰链颈部 + 外侧钳臂（完美绕过干果两侧不遮挡壳面！）
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.quadraticCurveTo(s * 54, 18, s * 64, 72);
        ctx.lineTo(s * 68, 198);
        ctx.quadraticCurveTo(s * 58, 208, s * 48, 198);
        ctx.lineTo(s * 46, 78);
        ctx.quadraticCurveTo(s * 38, 34, 0, 22);
        ctx.closePath();
        ctx.fill();
        // 钳口内侧抓壳锯齿
        ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
        ctx.fillStyle = '#9E7124';
        for (let t = 0; t < 5; t++) {
          const ty = 86 + t * 14;
          ctx.beginPath();
          ctx.moveTo(s * 46, ty);
          ctx.lineTo(s * 39, ty + 5);
          ctx.lineTo(s * 46, ty + 10);
          ctx.closePath(); ctx.fill();
        }
        // 胡桃木镶嵌握柄贴片
        ctx.fillStyle = '#5C3822';
        ctx.beginPath(); ctx.roundRect(s > 0 ? 52 : -64, 148, 12, 42, 5); ctx.fill();
        ctx.restore();
      }
      // 顶部黄铜铆钉圆轴
      ctx.fillStyle = '#E5BE66';
      ctx.beginPath(); ctx.arc(0, 14, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8C621B'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.restore();
    }

    // 4. 飞裂曲壳（带内外双面质感）
    for (const sh of nutShards) {
      ctx.save();
      ctx.translate(sh.x, sh.y); ctx.rotate(sh.rot);
      ctx.globalAlpha = sh.life;
      ctx.shadowColor = 'rgba(62, 34, 14, 0.22)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
      const g = ctx.createLinearGradient(-sh.w * 0.5, -sh.h * 0.5, sh.w * 0.5, sh.h * 0.5);
      g.addColorStop(0, sh.colA); g.addColorStop(1, sh.colB);
      ctx.fillStyle = g;
      ctx.beginPath();
      if (sh.big) {
        ctx.ellipse(0, 0, sh.w * 0.56, sh.h * 0.56, 0, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.quadraticCurveTo(-sh.w * 0.14, 0, 0, -sh.h * 0.56);
      } else {
        ctx.moveTo(-sh.w * 0.5, -sh.h * 0.3); ctx.lineTo(sh.w * 0.5, 0); ctx.lineTo(0, sh.h * 0.5);
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- 绘制：2. 7 款精致立体摇铃（天然果壳摇铃 / 珍珠贝壳风铃 / 樱花玻璃风铃 / 复古黄铜手铃 / 招财金铃 / 圣诞串铃 / 朱漆拨浪鼓） ----------
  function drawScallopShell(ctx, x, y, sc, rot, palette = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(110, 84, 96, 0.22)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;

    // 3 种柔和天然海贝色系：樱粉母贝 / 香槟珍珠 / 浅海蓝白
    const pals = [
      { hi: '#FFFFFF', mid: '#FFE4EE', deep: '#E6B7C8', rib: 'rgba(168, 108, 128, 0.36)', ear: '#F9DCE6' },
      { hi: '#FFFDF9', mid: '#FBEBD6', deep: '#DFBE9C', rib: 'rgba(156, 118, 84, 0.34)', ear: '#F5E0C8' },
      { hi: '#FFFFFF', mid: '#E4F3FA', deep: '#B8D4E6', rib: 'rgba(104, 134, 158, 0.34)', ear: '#DCEEF8' },
    ];
    const pal = pals[palette % pals.length];

    // 真实波浪花边扇贝轮廓（7 瓣立体褶皱扇缘！）
    const sg = ctx.createRadialGradient(-4, 5, 2, 0, 14, 28);
    sg.addColorStop(0.00, pal.hi);
    sg.addColorStop(0.46, pal.mid);
    sg.addColorStop(0.84, pal.deep);
    sg.addColorStop(1.00, '#B89FA8');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(-4, 1);
    ctx.lineTo(-10, 4);
    ctx.quadraticCurveTo(-20, 10, -21, 19);
    // 底部 7 瓣精致扇贝波浪裙边
    const lobes = 7;
    for (let i = 0; i < lobes; i++) {
      const a0 = Math.PI * (0.94 - (i / lobes) * 0.88);
      const a1 = Math.PI * (0.94 - ((i + 1) / lobes) * 0.88);
      const am = (a0 + a1) * 0.5;
      const rx = 21.5, ry = 25.5;
      ctx.quadraticCurveTo(
        Math.cos(am) * (rx + 2.6), 7 + Math.sin(am) * (ry + 3.2),
        Math.cos(a1) * rx, 7 + Math.sin(a1) * ry
      );
    }
    ctx.quadraticCurveTo(20, 10, 10, 4);
    ctx.lineTo(4, 1);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;

    // 贝壳内部细密自然生长同心弧纹 + 7 道立体放射扇骨（暗沟 + 珍珠母贝亮脊！）
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'; ctx.lineWidth = 0.9;
    for (let gr = 10; gr <= 26; gr += 5.5) {
      ctx.beginPath(); ctx.arc(0, 4, gr, 0.25, Math.PI - 0.25); ctx.stroke();
    }
    for (let r = -3; r <= 3; r++) {
      const ang = Math.PI * 0.5 + r * 0.21;
      const ex = Math.cos(ang) * 24;
      const ey = 6 + Math.sin(ang) * 27;
      // 扇骨阴影槽
      ctx.strokeStyle = pal.rib; ctx.lineWidth = 1.65;
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(ex, ey); ctx.stroke();
      // 紧邻扇骨高光脊
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.86)'; ctx.lineWidth = 1.05;
      ctx.beginPath(); ctx.moveTo(1.1, 2); ctx.lineTo(ex + 1.2, ey); ctx.stroke();
    }
    // 左上珠光镜面漫射光斑
    ctx.fillStyle = 'rgba(255, 255, 255, 0.46)';
    ctx.beginPath(); ctx.ellipse(-6, 11, 5.5, 9.5, -0.32, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 精致细描边 + 顶部双扇耳 + 鎏金微钻小挂环
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = pal.ear;
    ctx.beginPath(); ctx.ellipse(-6.5, 3.2, 4.4, 2.3, -0.25, 0, Math.PI * 2); ctx.ellipse(6.5, 3.2, 4.4, 2.3, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#E0B45A'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, -1.5, 2.8, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawNutShellPod(ctx, x, y, sc, rot, cA, cB, kind = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(62, 34, 14, 0.24)'; ctx.shadowBlur = 9; ctx.shadowOffsetY = 5;

    // 3 种自然手作热带干果壳造型（0: 经典三角心形巴厘果壳 / 1: 杏仁榄核果壳 / 2: 莲蓬小铃果壳）
    const pg = ctx.createRadialGradient(-5, -2, 1.5, 0, 10, 24);
    pg.addColorStop(0.00, '#F0C89B');
    pg.addColorStop(0.26, cA);
    pg.addColorStop(0.76, cB);
    pg.addColorStop(1.00, '#361A08');
    ctx.fillStyle = pg;

    ctx.beginPath();
    if (kind === 0) {
      // 经典手作巴厘果壳（上尖下阔的温润三角形木质果壳，侧有微棱！）
      ctx.moveTo(0, -5);
      ctx.bezierCurveTo(10, 1, 18, 13, 12, 26);
      ctx.quadraticCurveTo(0, 31, -12, 26);
      ctx.bezierCurveTo(-18, 13, -10, 1, 0, -5);
    } else if (kind === 1) {
      // 修长核桃仁/榄核果壳（椭圆润泽弧面）
      ctx.moveTo(0, -6);
      ctx.bezierCurveTo(14, 0, 15, 19, 7, 29);
      ctx.quadraticCurveTo(0, 32, -7, 29);
      ctx.bezierCurveTo(-15, 19, -14, 0, 0, -6);
    } else {
      // 俏皮小橡果/风铃果壳（微收束腰线 + 圆润底部）
      ctx.moveTo(0, -4);
      ctx.bezierCurveTo(13, -1, 16, 12, 11, 24);
      ctx.quadraticCurveTo(0, 29, -11, 24);
      ctx.bezierCurveTo(-16, 12, -13, -1, 0, -4);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;

    // 果壳外壁立体纵脊 + 天然深棕木纤维细纹 + 柔和蜂蜡抛光高光
    ctx.save();
    ctx.clip();
    // 中央立体棱线（一侧暗影 + 一侧浅金受光，瞬间显出真实立体多面果壳！）
    ctx.strokeStyle = 'rgba(255, 232, 200, 0.34)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-1, -3); ctx.quadraticCurveTo(-2, 10, -1, 22); ctx.stroke();
    ctx.strokeStyle = 'rgba(42, 18, 6, 0.32)'; ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(1.5, -2); ctx.quadraticCurveTo(3, 10, 2, 22);
    ctx.moveTo(-6, 3); ctx.quadraticCurveTo(-9, 13, -7, 23);
    ctx.moveTo(6.5, 4); ctx.quadraticCurveTo(9, 14, 7, 23);
    ctx.stroke();
    // 左上温润蜂蜡反光月牙
    ctx.fillStyle = 'rgba(255, 242, 222, 0.32)';
    ctx.beginPath(); ctx.ellipse(-5.5, 8, 3.6, 8.2, 0.24, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 精细浅木色天然开口边（柔和微弧暗腔，取代生硬大黑椭圆！）
    ctx.fillStyle = '#3B1E0B';
    ctx.beginPath(); ctx.ellipse(0, 24.5, 7.2, 2.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#E5BE92'; ctx.lineWidth = 1.35;
    ctx.beginPath(); ctx.ellipse(0, 24.5, 7.8, 3.1, 0, 0.1, Math.PI - 0.1); ctx.stroke();

    // 顶部钻孔小木珠结（麻绳穿果壳的手作灵魂细节！）
    ctx.fillStyle = '#D9B382';
    ctx.beginPath(); ctx.arc(0, -4.5, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawBellScene(ctx) {
    const b = BELLS[bellIdx];
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    if (b.id === 'seashell') {
      // 柔和海边晨光母贝氛围背景（淡天青 -> 奶白微霞，烘托半透明卡皮兹贝片珠光！）
      bg.addColorStop(0, '#EEF7FC'); bg.addColorStop(0.52, '#F7F3F7'); bg.addColorStop(1, '#E6EFF5');
    } else if (b.id === 'nutshell') {
      bg.addColorStop(0, '#FBF6EE'); bg.addColorStop(0.68, '#F0E4D2'); bg.addColorStop(1, '#E2D0B8');
    } else {
      bg.addColorStop(0, '#FAF4EC'); bg.addColorStop(0.72, '#EFE4D6'); bg.addColorStop(1, '#E3D4C0');
    }
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);

    // 温暖斜射晨光与柔焦窗影光斑
    const sun = ctx.createRadialGradient(W * 0.22, H * 0.14, 16, W * 0.22, H * 0.14, 290);
    sun.addColorStop(0, b.id === 'seashell' ? 'rgba(255, 252, 248, 0.92)' : 'rgba(255, 250, 232, 0.80)');
    sun.addColorStop(1, 'rgba(255, 250, 232, 0)');
    ctx.fillStyle = sun; ctx.fillRect(0, -24, W, H + 104);

    if (b.id === 'seashell') {
      // 海滨柔焦阳光微尘光斑（精致梦幻感！）
      ctx.save();
      for (let i = 0; i < 8; i++) {
        const bx = W * (0.14 + (i * 0.115) % 0.78);
        const by = H * (0.18 + ((i * 0.17) % 0.56)) + Math.sin(tSec * 1.1 + i) * 6;
        const br = 12 + (i % 3) * 9;
        const bg2 = ctx.createRadialGradient(bx, by, 1, bx, by, br);
        bg2.addColorStop(0, i % 2 === 0 ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 224, 238, 0.36)');
        bg2.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = bg2;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 顶部精细原木横梁挂架（自适应缩放，确保在 PC 宽屏/横屏/小屏下 7 款风铃全部完整露出，不被底部操作栏遮挡！）
    const bl = getBellLayout(b.id);
    const beamY = bl.beamY;
    const beamG = ctx.createLinearGradient(0, beamY, 0, beamY + 18);
    beamG.addColorStop(0, '#D4B08C'); beamG.addColorStop(0.5, '#B0855B'); beamG.addColorStop(1, '#7D5736');
    ctx.fillStyle = beamG;
    ctx.fillRect(0, beamY, W, 16);
    ctx.fillStyle = 'rgba(255, 246, 230, 0.28)';
    ctx.fillRect(0, beamY + 1, W, 2.2);

    // 清脆立体声波光环
    for (const sw of soundWaves) {
      ctx.save();
      ctx.globalAlpha = sw.life * 0.55;
      ctx.strokeStyle = sw.col; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    const pivotY = bl.pivotY;
    ctx.save();
    ctx.translate(cx, pivotY);
    ctx.scale(bl.bellScale, bl.bellScale);
    ctx.rotate(bellAng);

    if (b.id === 'nutshell') {
      // 1. 小红书风自然手作果壳摇铃（手编麻绳环 + 胡桃木珠 + 松石绿陶珠点缀 + 多形态干果壳错落碰撞！）
      // 手工双股拧编亚麻挂绳
      ctx.strokeStyle = '#9C7853'; ctx.lineWidth = 5.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 48); ctx.stroke();
      ctx.strokeStyle = '#EAD2B2'; ctx.lineWidth = 1.7; ctx.setLineDash([4.5, 3.5]);
      ctx.beginPath(); ctx.moveTo(-0.8, 2); ctx.lineTo(-0.8, 46); ctx.stroke();
      ctx.setLineDash([]);

      // 顶部圆润原木珠 + 小巧松石青陶珠点睛（自然民族手作高级配色！）
      const beadG = ctx.createRadialGradient(-5, 50, 1.5, 0, 56, 15);
      beadG.addColorStop(0, '#F5DBB8'); beadG.addColorStop(0.5, '#B67F4E'); beadG.addColorStop(1, '#583214');
      ctx.fillStyle = beadG;
      ctx.beginPath(); ctx.arc(0, 56, 13.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,250,240,0.45)';
      ctx.beginPath(); ctx.ellipse(-4.5, 51, 3.5, 2.2, -0.5, 0, Math.PI * 2); ctx.fill();

      // 手工缠绕亚麻流苏束腰（带上下细绳编结 + 两侧点缀米白/青绿手捏陶珠）
      ctx.save();
      ctx.shadowColor = 'rgba(84, 54, 28, 0.18)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
      const wrapG = ctx.createLinearGradient(-25, 78, 25, 78);
      wrapG.addColorStop(0, '#7E5B38'); wrapG.addColorStop(0.35, '#EAD2B2'); wrapG.addColorStop(0.7, '#BA9266'); wrapG.addColorStop(1, '#684828');
      ctx.fillStyle = wrapG;
      ctx.beginPath(); ctx.roundRect(-25, 70, 50, 18, 9); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
      // 精致斜缠麻绳纹 + 中心编织青绿饰带
      ctx.strokeStyle = 'rgba(72, 46, 22, 0.36)'; ctx.lineWidth = 1.1;
      for (let wy = 73; wy <= 85; wy += 3.2) {
        ctx.beginPath(); ctx.moveTo(-22, wy); ctx.lineTo(22, wy); ctx.stroke();
      }
      ctx.fillStyle = '#4B8E8D';
      ctx.fillRect(-23, 77, 46, 4);
      ctx.fillStyle = '#F5E6D3';
      for (let bx = -16; bx <= 16; bx += 8) {
        ctx.beginPath(); ctx.arc(bx, 79, 1.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // 5 串自然多样果壳独立滞后摆动碰撞（配胡桃木小隔珠与温润松石/赤陶珠点缀！）
      const swayDiff = (clapperAng - bellAng);
      const accentBeads = ['#6AA8A2', '#D89668', '#F2E3CE', '#7FA886', '#C87D55'];
      NUTSHELL_STRANDS.forEach((st, si) => {
        ctx.save();
        ctx.translate(st.xOff * 0.45, 88);
        const strandAng = swayDiff * (0.65 + (si % 3) * 0.28) + Math.sin(tSec * 4.5 + si * 1.4) * Math.min(0.16, Math.abs(bellVel) * 0.035);
        ctx.rotate(strandAng);
        // 微弧柔性麻绳垂线
        ctx.strokeStyle = '#AD8A62'; ctx.lineWidth = 1.55;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(st.xOff * 0.22, st.len * 0.5, st.xOff * 0.55, st.len);
        ctx.stroke();

        // 绳头一颗温润手作小陶珠
        const abCol = accentBeads[si % accentBeads.length];
        const abG = ctx.createRadialGradient(-1, 11, 0.6, 0, 12, 4.8);
        abG.addColorStop(0, '#FFFDF9'); abG.addColorStop(0.45, abCol); abG.addColorStop(1, '#4A3628');
        ctx.fillStyle = abG;
        ctx.beginPath(); ctx.arc(st.xOff * 0.06, 12, 4.4, 0, Math.PI * 2); ctx.fill();

        // 串联多形态干果壳
        st.shells.forEach((sh, ki) => {
          const frac = sh.y / st.len;
          const sx = frac * st.xOff * 0.55;
          const localFlutter = Math.sin(tSec * 8 + si * 2 + ki) * Math.min(0.24, Math.abs(bellVel) * 0.055);
          drawNutShellPod(ctx, sx, sh.y, sh.sc * 1.04, sh.rot + localFlutter, sh.cA, sh.cB, (si + ki) % 3);
        });
        ctx.restore();
      });

    } else if (b.id === 'seashell') {
      // 2. 高定海边珍珠母贝 & 波浪扇贝风铃（原木手工藤编圆环 + 淡水珍珠珠串 + 虹彩透明卡皮兹贝片 + 7瓣精雕扇贝！）
      // 顶部丝滑米白棉绳四股悬吊 + 顶部光泽淡水母珠
      ctx.strokeStyle = '#DDD0BE'; ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-58, 72);
      ctx.moveTo(0, 0); ctx.lineTo(-22, 62);
      ctx.moveTo(0, 0); ctx.lineTo(22, 62);
      ctx.moveTo(0, 0); ctx.lineTo(58, 72);
      ctx.stroke();
      // 顶部圆润淡水大珍珠吊珠
      const topPearl = ctx.createRadialGradient(-2.5, 11, 1, 0, 14, 8);
      topPearl.addColorStop(0, '#FFFFFF'); topPearl.addColorStop(0.55, '#F9F0E6'); topPearl.addColorStop(1, '#CBBBA8');
      ctx.fillStyle = topPearl;
      ctx.beginPath(); ctx.arc(0, 14, 7.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#E0B45A'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, 6, 3.2, 0, Math.PI * 2); ctx.stroke();

      // 立体手编漂白海滩原木藤环（分层木质光影 + 藤丝缠绕纹理 + 金色小挂扣！）
      ctx.save();
      ctx.shadowColor = 'rgba(110, 86, 62, 0.22)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6;
      const hoopG = ctx.createLinearGradient(-64, 58, 64, 92);
      hoopG.addColorStop(0, '#B99268'); hoopG.addColorStop(0.35, '#ECD6B6'); hoopG.addColorStop(0.7, '#C49C72'); hoopG.addColorStop(1, '#8C6844');
      ctx.strokeStyle = hoopG; ctx.lineWidth = 8.5;
      ctx.beginPath(); ctx.ellipse(0, 75, 64, 17, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
      // 顶部受光藤纹亮脊 + 藤条斜缠暗线
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.78)'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.ellipse(0, 73, 64, 15.5, 0, Math.PI * 0.06, Math.PI * 0.94); ctx.stroke();
      ctx.strokeStyle = 'rgba(116, 82, 48, 0.28)'; ctx.lineWidth = 1.1;
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * Math.PI * 2;
        const rx = Math.cos(a) * 64, ry = 75 + Math.sin(a) * 17;
        ctx.beginPath(); ctx.moveTo(rx - 2, ry - 3); ctx.lineTo(rx + 2, ry + 3); ctx.stroke();
      }
      ctx.restore();

      // 5 串错落垂落的半透明虹彩卡皮兹母贝片 + 淡水小珍珠 + 7瓣立体波浪扇贝！
      const swayDiff = (clapperAng - bellAng);
      SEASHELL_STRANDS.forEach((st, si) => {
        ctx.save();
        const anchorY = 75 + Math.cos((st.xOff / 64) * Math.PI * 0.5) * 15;
        ctx.translate(st.xOff, anchorY);
        // 绳结处一颗精致米白小珍珠 + 金扣
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath(); ctx.arc(0, 1, 3.2, 0, Math.PI * 2); ctx.fill();

        const strandAng = swayDiff * (0.72 + (si % 3) * 0.25) + Math.sin(tSec * 3.8 + si * 1.6) * Math.min(0.14, Math.abs(bellVel) * 0.032);
        ctx.rotate(strandAng);

        // 纤细银白真丝线
        ctx.strokeStyle = 'rgba(216, 204, 190, 0.88)'; ctx.lineWidth = 1.15;
        ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, st.scallopY); ctx.stroke();

        // 半透明虹彩卡皮兹珍珠母贝圆片（真实薄贝透明感 + 同心贝纹 + 流光斜带 + 串联淡水小珍珠！）
        st.discs.forEach((dc, di) => {
          const spinPhase = tSec * 2.1 + si * 1.1 + di * 0.85 + bellAng * 2.6;
          const spinW = 0.68 + Math.abs(Math.cos(spinPhase)) * 0.32;
          const shimmer = 0.5 + 0.5 * Math.sin(spinPhase * 1.5);
          ctx.save();
          ctx.translate(0, dc.y);
          // 贝片上方点缀一颗柔亮小淡水珍珠 + 香槟金隔珠
          if (di > 0) {
            const pG = ctx.createRadialGradient(-1, -dc.r - 8, 0.4, 0, -dc.r - 7, 3.6);
            pG.addColorStop(0, '#FFFFFF'); pG.addColorStop(0.65, '#F8EFE4'); pG.addColorStop(1, '#CBB8A6');
            ctx.fillStyle = pG;
            ctx.beginPath(); ctx.arc(0, -dc.r - 7, 3.2, 0, Math.PI * 2); ctx.fill();
          }

          ctx.shadowColor = 'rgba(114, 96, 118, 0.16)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
          // 半透明双色虹彩母贝主体（中心透亮微白、四周淡彩珠光）
          const dg = ctx.createLinearGradient(-dc.r * spinW, -dc.r, dc.r * spinW, dc.r);
          dg.addColorStop(0.00, 'rgba(255, 255, 255, 0.94)');
          dg.addColorStop(0.34, dc.tint);
          dg.addColorStop(0.66, `rgba(255, 255, 255, ${0.55 + shimmer * 0.28})`);
          dg.addColorStop(1.00, dc.tint2);
          ctx.fillStyle = dg;
          ctx.beginPath(); ctx.ellipse(0, 0, dc.r * spinW, dc.r, 0, 0, Math.PI * 2); ctx.fill();
          ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;

          // 内部细微天然贝壳同心年轮纹 + 动态彩虹珠光反光带
          ctx.save();
          ctx.clip();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)'; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.ellipse(0, dc.r * 0.2, dc.r * 0.65 * spinW, dc.r * 0.65, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(0, dc.r * 0.2, dc.r * 0.36 * spinW, dc.r * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
          // 斜向斜切珍珠母贝幻彩扫光
          const sheenG = ctx.createLinearGradient(-dc.r, -dc.r, dc.r, dc.r);
          sheenG.addColorStop(0.0, 'rgba(255,255,255,0)');
          sheenG.addColorStop(0.38, `rgba(255, 255, 255, ${0.42 + shimmer * 0.38})`);
          sheenG.addColorStop(0.55, `rgba(255, 215, 236, ${0.24 + shimmer * 0.2})`);
          sheenG.addColorStop(1.0, 'rgba(255,255,255,0)');
          ctx.fillStyle = sheenG;
          ctx.fillRect(-dc.r * 1.2, -dc.r * 1.2, dc.r * 2.4, dc.r * 2.4);
          ctx.restore();

          // 纤细香槟珍珠包边（告别粗白贴纸感！）
          ctx.strokeStyle = 'rgba(255, 252, 246, 0.88)'; ctx.lineWidth = 1.05;
          ctx.beginPath(); ctx.ellipse(0, 0, dc.r * spinW, dc.r, 0, 0, Math.PI * 2); ctx.stroke();
          // 顶部极小镀金穿孔小环
          ctx.strokeStyle = '#DFB664'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(0, -dc.r + 0.5, 2.0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        });

        // 最底部升级版 7 瓣波浪立体扇贝壳（放大 1.15 倍，错落三色珍珠贝！）
        drawScallopShell(ctx, 0, st.scallopY, st.sc * 1.14, Math.sin(tSec * 3.5 + si) * 0.08, si);
        ctx.restore();
      });

    } else if (b.id === 'glass') {
      // 3. 樱花海浪手绘日式手工吹制玻璃风铃（红绳全段贯通 + 钟内樱花波浪彩绘 + 珊瑚渐变和纸风签！）
      const crownY = 78;
      ctx.strokeStyle = b.cord; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, crownY); ctx.stroke();
      ctx.fillStyle = '#B91C1C';
      ctx.beginPath(); ctx.arc(0, crownY - 6, 4.8, 0, Math.PI * 2); ctx.fill();

      // 内部红绳 + 玻璃铃舌 + 珊瑚渐变手抄和纸风签（严格以顶孔 (0, crownY) 滞后摆动，绝不断线！）
      ctx.save();
      ctx.translate(0, crownY);
      ctx.rotate((clapperAng - bellAng) * 0.92);
      ctx.strokeStyle = b.cord; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 166); ctx.stroke();
      // 透明吹制玻璃管铃舌 + 底部圆玻璃珠
      const clapG = ctx.createLinearGradient(-5, 82, 5, 114);
      clapG.addColorStop(0, '#FFFFFF'); clapG.addColorStop(0.5, 'rgba(204, 238, 255, 0.92)'); clapG.addColorStop(1, 'rgba(148, 205, 240, 0.88)');
      ctx.fillStyle = clapG;
      ctx.beginPath(); ctx.roundRect(-4.5, 82, 9, 32, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.96)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath(); ctx.arc(0, 118, 4.5, 0, Math.PI * 2); ctx.fill();
      // 手抄毛边和纸风签（上下浪漫珊瑚粉霞渐变！）
      ctx.shadowColor = 'rgba(104, 78, 56, 0.16)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6;
      const paperG = ctx.createLinearGradient(0, 158, 0, 278);
      paperG.addColorStop(0.00, '#F7B7A8');
      paperG.addColorStop(0.14, '#FFFDF8');
      paperG.addColorStop(0.86, '#F8F0E3');
      paperG.addColorStop(1.00, '#F4AC9B');
      ctx.fillStyle = paperG;
      ctx.beginPath(); ctx.roundRect(-25, 158, 50, 120, 3); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
      ctx.strokeStyle = '#E5D8C6'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#B91C1C';
      ctx.beginPath(); ctx.arc(0, 166, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 吹制透明玻璃钟体 + 精致手绘樱花与青绿夏浪彩绘
      ctx.save();
      ctx.translate(0, 144);
      const domeG = ctx.createRadialGradient(-26, -24, 6, 0, 0, 72);
      domeG.addColorStop(0, 'rgba(255, 255, 255, 0.86)');
      domeG.addColorStop(0.45, 'rgba(214, 238, 255, 0.30)');
      domeG.addColorStop(0.78, 'rgba(255, 210, 224, 0.28)');
      domeG.addColorStop(1, 'rgba(255, 236, 198, 0.38)');
      ctx.fillStyle = domeG;
      ctx.beginPath();
      ctx.arc(0, 0, 66, Math.PI * 0.84, Math.PI * 2.16);
      ctx.bezierCurveTo(60, 44, -60, 44, -58, 32);
      ctx.closePath(); ctx.fill();

      // 钟身手绘珊瑚粉樱花与青绿流水波纹（呼应封面图的精致工艺！）
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(56, 178, 172, 0.58)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-58, 14); ctx.bezierCurveTo(-24, 2, 12, 24, 58, 10);
      ctx.moveTo(-52, 22); ctx.bezierCurveTo(-18, 12, 18, 32, 54, 18);
      ctx.stroke();
      // 3 朵精致五瓣手绘珊瑚樱花
      [[-24, -10, 11], [22, -6, 10], [2, -28, 8]].forEach(([fx, fy, fr]) => {
        ctx.save();
        ctx.translate(fx, fy);
        for (let p = 0; p < 5; p++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.fillStyle = 'rgba(251, 113, 133, 0.72)';
          ctx.beginPath(); ctx.ellipse(0, -fr * 0.65, fr * 0.34, fr * 0.58, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#FDE047';
        ctx.beginPath(); ctx.arc(0, 0, fr * 0.22, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      ctx.restore();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.strokeStyle = 'rgba(186, 224, 252, 0.78)'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.ellipse(0, 32, 57, 11, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.80)';
      ctx.beginPath(); ctx.ellipse(-32, -22, 13, 25, 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath(); ctx.ellipse(28, -14, 7, 16, -0.35, 0, Math.PI * 2); ctx.fill();
      // 顶孔通透玻璃固定珠
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath(); ctx.arc(0, -66, 6.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(186, 224, 252, 0.85)'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();

    } else if (b.id === 'brass') {
      // 4. 精工车削复古黄铜手铃（酸枝木车床手柄 + 朱红中国结金铃流苏 + 镜面拉丝 S 曲线铜钟！）
      ctx.save();
      ctx.shadowColor = 'rgba(92, 62, 24, 0.24)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 10;

      // 车削深胡桃木流线手柄（带精致颈部车床凹环）
      const hg = ctx.createLinearGradient(-16, 26, 16, 26);
      hg.addColorStop(0, '#4E2B14'); hg.addColorStop(0.30, '#A86E42'); hg.addColorStop(0.65, '#764422'); hg.addColorStop(1, '#341A09');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.bezierCurveTo(18, 16, 20, 50, 14, 88);
      ctx.lineTo(10, 118); ctx.lineTo(-10, 118);
      ctx.lineTo(-14, 88);
      ctx.bezierCurveTo(-20, 50, -18, 16, 0, 16);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 224, 180, 0.35)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-12, 92); ctx.lineTo(12, 92); ctx.moveTo(-11, 98); ctx.lineTo(11, 98); ctx.stroke();

      // 黄铜连接套环
      const ferG = ctx.createLinearGradient(-18, 114, 18, 114);
      ferG.addColorStop(0, '#8A5E14'); ferG.addColorStop(0.32, '#FFF3BD'); ferG.addColorStop(0.7, '#D49E32'); ferG.addColorStop(1, '#6E480A');
      ctx.fillStyle = ferG;
      ctx.beginPath(); ctx.roundRect(-16, 114, 32, 16, 6); ctx.fill();

      // 经典 S 曲线外扩黄铜钟身（多段高光各向异性拉丝金属带）
      const bellG = ctx.createLinearGradient(-76, 175, 76, 175);
      bellG.addColorStop(0, '#6E480A');
      bellG.addColorStop(0.16, '#D9A73E');
      bellG.addColorStop(0.32, '#FFF8D0');
      bellG.addColorStop(0.48, '#C48D24');
      bellG.addColorStop(0.72, '#ECC464');
      bellG.addColorStop(0.90, '#8A5D14');
      bellG.addColorStop(1, '#583806');
      ctx.fillStyle = bellG;
      ctx.beginPath();
      ctx.moveTo(-22, 128);
      ctx.bezierCurveTo(-48, 134, -52, 188, -78, 224);
      ctx.quadraticCurveTo(0, 244, 78, 224);
      ctx.bezierCurveTo(52, 188, 48, 134, 22, 128);
      ctx.closePath(); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;

      // 双层车削装饰金环凸纹
      ctx.strokeStyle = 'rgba(255, 248, 212, 0.65)'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(-44, 164); ctx.quadraticCurveTo(0, 172, 44, 164); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-68, 212); ctx.quadraticCurveTo(0, 224, 68, 212); ctx.stroke();

      // 颈部系挂的朱红中国结 + 迷你小金铃 + 丝绒金流苏（与封面实拍完全一致的精致细节！）
      ctx.save();
      ctx.translate(16, 122);
      ctx.rotate((clapperAng - bellAng) * 0.55);
      ctx.strokeStyle = '#B91C1C'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(0, 4, 14, 12); ctx.stroke();
      // 小金铃
      const mbG = ctx.createRadialGradient(14, 10, 1, 16, 13, 8);
      mbG.addColorStop(0, '#FFF8CC'); mbG.addColorStop(0.6, '#E0A82E'); mbG.addColorStop(1, '#7A4E0A');
      ctx.fillStyle = mbG; ctx.beginPath(); ctx.arc(16, 13, 7.5, 0, Math.PI * 2); ctx.fill();
      // 朱红吉祥结 + 金丝流苏
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(24, 26, 5.5, 0, Math.PI * 2);
      ctx.arc(32, 32, 5.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#E5B952'; ctx.lineWidth = 1.6;
      for (let t = -3; t <= 3; t++) {
        ctx.beginPath(); ctx.moveTo(32, 38); ctx.lineTo(34 + t * 2.6, 68); ctx.stroke();
      }
      ctx.restore();

      // 钟口底部深邃立体钟腔 + 摆动抛光铜铃舌
      ctx.fillStyle = '#4A3006';
      ctx.beginPath(); ctx.ellipse(0, 226, 75, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#F5D680'; ctx.lineWidth = 2.8; ctx.stroke();
      const clapX = Math.sin(clapperAng - bellAng) * 38;
      const clG = ctx.createRadialGradient(clapX - 4, 228, 2, clapX, 232, 15);
      clG.addColorStop(0, '#FFF5C4'); clG.addColorStop(0.55, '#D49E32'); clG.addColorStop(1, '#6E480A');
      ctx.fillStyle = clG;
      ctx.beginPath(); ctx.arc(clapX, 232, 14, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

    } else if (b.id === 'gold') {
      // 5. 高定古法鎏金御守招财铃（编织朱红真丝绳 + 立体如意中国结 + 和田白玉珠 + 24K 环境光金铃 + 内藏晃动金珠 + 垂坠真丝红流苏！）
      // 1. 编织拧股朱红真丝挂绳（带明暗斜纹丝光）
      const cordG = ctx.createLinearGradient(-4, 0, 4, 0);
      cordG.addColorStop(0, '#7F1212'); cordG.addColorStop(0.45, '#DC2626'); cordG.addColorStop(1, '#680E0E');
      ctx.strokeStyle = cordG; ctx.lineWidth = 5.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 86); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 214, 170, 0.36)'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(-1, 4); ctx.lineTo(-1, 78); ctx.stroke();
      ctx.setLineDash([]);

      // 2. 立体双层如意同心结 + 鎏金束丝圈 + 温润白玉配珠
      ctx.save();
      ctx.shadowColor = 'rgba(110, 20, 20, 0.24)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
      // 结耳（左右双瓣饱满编织丝耳）
      ctx.strokeStyle = '#B91C1C'; ctx.lineWidth = 5.2;
      ctx.beginPath();
      ctx.ellipse(-15, 58, 12, 8.5, -0.35, 0, Math.PI * 2);
      ctx.ellipse(15, 58, 12, 8.5, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(-15, 57, 10, 6.5, -0.35, -2.5, -0.5);
      ctx.ellipse(15, 57, 10, 6.5, 0.35, -2.6, -0.6);
      ctx.stroke();
      // 中心菱形中国结芯 + 金丝缠绕领口
      ctx.fillStyle = '#B91C1C';
      ctx.beginPath(); ctx.moveTo(0, 46); ctx.lineTo(11, 58); ctx.lineTo(0, 70); ctx.lineTo(-11, 58); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#FCD34D'; ctx.lineWidth = 1.4; ctx.stroke();
      // 温润羊脂玉/珍珠隔珠（点睛的东方高级感！）
      const jadeG = ctx.createRadialGradient(-3, 73, 1, 0, 76, 8.5);
      jadeG.addColorStop(0, '#FFFFFF'); jadeG.addColorStop(0.5, '#E9F5EB'); jadeG.addColorStop(1, '#98B89E');
      ctx.fillStyle = jadeG;
      ctx.beginPath(); ctx.arc(0, 76, 7.6, 0, Math.PI * 2); ctx.fill();
      // 金丝束圈
      const colG = ctx.createLinearGradient(-7, 83, 7, 83);
      colG.addColorStop(0, '#8A5A0A'); colG.addColorStop(0.45, '#FFF2B2'); colG.addColorStop(1, '#784808');
      ctx.fillStyle = colG;
      ctx.beginPath(); ctx.roundRect(-6.5, 82, 13, 6.5, 3); ctx.fill();
      ctx.restore();

      // 3. 垂坠在铃后下方微摆的精致朱红金丝流苏（随铃铛摇晃自然滞后飘逸！）
      ctx.save();
      ctx.translate(0, 224);
      ctx.rotate((clapperAng - bellAng) * 0.72);
      // 底部金丝扣环 + 玉珠
      ctx.strokeStyle = '#D99B26'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 12); ctx.stroke();
      const capG = ctx.createLinearGradient(-8, 12, 8, 12);
      capG.addColorStop(0, '#8A5A0A'); capG.addColorStop(0.5, '#FFE894'); capG.addColorStop(1, '#6E4204');
      ctx.fillStyle = capG;
      ctx.beginPath(); ctx.roundRect(-8, 12, 16, 9, 4); ctx.fill();
      // 多股饱满丝滑朱红丝穗 + 金丝点缀
      for (let t = -6; t <= 6; t++) {
        ctx.strokeStyle = t % 3 === 0 ? '#EAB308' : (Math.abs(t) > 4 ? '#991B1B' : '#DC2626');
        ctx.lineWidth = t % 3 === 0 ? 1.2 : 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(t * 0.9, 21);
        ctx.quadraticCurveTo(t * 2.1, 48, t * 2.4 + Math.sin(tSec * 4 + t) * 1.5, 72 - Math.abs(t) * 1.4);
        ctx.stroke();
      }
      ctx.restore();

      // 4. 博物馆级 24K 抛光古法鎏金圆铃本体（真实金属环境反射 + 精致肩部云纹 + 立体倒角声口 + 内藏闪亮铜珠！）
      ctx.save();
      ctx.shadowColor = 'rgba(120, 74, 10, 0.28)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 12;
      // 立体铸金顶环
      const ringG = ctx.createLinearGradient(-12, 86, 12, 104);
      ringG.addColorStop(0, '#FFF5C0'); ringG.addColorStop(0.5, '#D4921A'); ringG.addColorStop(1, '#784806');
      ctx.strokeStyle = ringG; ctx.lineWidth = 5.2;
      ctx.beginPath(); ctx.arc(0, 96, 11.5, 0, Math.PI * 2); ctx.stroke();

      const bellR = 67, bellY = 166;
      // 多段金属环境反射渐变（亮金天光 -> 深铜地平线反射带 -> 底部暖金反光！）
      const gg = ctx.createRadialGradient(-26, bellY - 34, 6, 0, bellY, bellR + 12);
      gg.addColorStop(0.00, '#FFFDF2');
      gg.addColorStop(0.20, '#FFE885');
      gg.addColorStop(0.46, '#E4A82B');
      gg.addColorStop(0.72, '#9A5E0A');
      gg.addColorStop(0.88, '#C9891B');
      gg.addColorStop(1.00, '#5C3202');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(0, bellY, bellR, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;

      ctx.save();
      ctx.beginPath(); ctx.arc(0, bellY, bellR, 0, Math.PI * 2); ctx.clip();
      // 金属球体弧形环境窗影高光（高级抛光黄金质感灵魂！）
      ctx.fillStyle = 'rgba(255, 253, 240, 0.68)';
      ctx.beginPath(); ctx.ellipse(-28, bellY - 30, 22, 11, -0.58, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 248, 210, 0.32)';
      ctx.beginPath(); ctx.ellipse(26, bellY - 22, 10, 18, 0.42, 0, Math.PI * 2); ctx.fill();
      // 上半肩部细腻暗金雕花点珠装饰带
      ctx.fillStyle = 'rgba(130, 74, 8, 0.30)';
      for (let k = -5; k <= 5; k++) {
        const ax = k * 11.5;
        const ay = bellY - 12 + Math.cos((k / 5.5) * Math.PI * 0.5) * 8;
        ctx.beginPath(); ctx.arc(ax, ay, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      // 底部暖光环境反射弧
      ctx.strokeStyle = 'rgba(255, 232, 150, 0.42)'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(0, bellY, bellR - 4, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();
      ctx.restore();

      // 双层立体锻造中腰凸棱（暗影下沿 + 镜面金亮沿，立显金属厚重感！）
      ctx.strokeStyle = 'rgba(92, 50, 4, 0.52)'; ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.ellipse(0, bellY + 3, bellR, 12.5, 0, 0.04, Math.PI - 0.04); ctx.stroke();
      const rimG = ctx.createLinearGradient(-bellR, bellY, bellR, bellY);
      rimG.addColorStop(0, '#A86A0E'); rimG.addColorStop(0.28, '#FFF9D6'); rimG.addColorStop(0.6, '#E6AC2E'); rimG.addColorStop(1, '#8A5208');
      ctx.strokeStyle = rimG; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.ellipse(0, bellY, bellR + 0.5, 12.5, 0, 0.02, Math.PI - 0.02); ctx.stroke();

      // 立体倒角声口（亮金切边 + 深邃内腔 + 腔内随摇晃滚闪的抛光金铃丸！）
      ctx.strokeStyle = 'rgba(255, 234, 150, 0.65)'; ctx.lineWidth = 7.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-40, bellY + 29); ctx.quadraticCurveTo(0, bellY + 42, 40, bellY + 29); ctx.stroke();
      ctx.strokeStyle = '#3A1D02'; ctx.lineWidth = 5.2;
      ctx.beginPath(); ctx.moveTo(-40, bellY + 28); ctx.quadraticCurveTo(0, bellY + 41, 40, bellY + 28); ctx.stroke();
      // 左右圆形声孔（带金属倒角内壁）
      for (const sx of [-40, 40]) {
        ctx.fillStyle = '#F5C952'; ctx.beginPath(); ctx.arc(sx, bellY + 29, 9.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2A1402'; ctx.beginPath(); ctx.arc(sx, bellY + 28.5, 8.2, 0, Math.PI * 2); ctx.fill();
      }
      // 腔内微露反光的自由滚珠（随摆动轻轻左右滑动！）
      const ballX = Math.max(-24, Math.min(24, Math.sin(clapperAng - bellAng) * 34));
      const ballG = ctx.createRadialGradient(ballX - 2, bellY + 32, 0.8, ballX, bellY + 34, 5);
      ballG.addColorStop(0, '#FFF8CC'); ballG.addColorStop(0.6, '#D99B26'); ballG.addColorStop(1, '#583204');
      ctx.fillStyle = ballG;
      ctx.beginPath(); ctx.arc(ballX, bellY + 34, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

    } else if (b.id === 'sleigh') {
      // 6. 英伦手工植鞣马鞍皮圣诞串铃（铸铜 D 环 + 冬青红果饰结 + 压线收尾酒红皮带 + 铜铆钉皮扣实装 6 颗立体镂空星铃！）
      ctx.save();
      // 1. 立体铸造黄铜挂环
      const drG = ctx.createLinearGradient(-15, 4, 15, 28);
      drG.addColorStop(0, '#FFF3B0'); drG.addColorStop(0.45, '#DDA434'); drG.addColorStop(1, '#784E0A');
      ctx.strokeStyle = drG; ctx.lineWidth = 5.2;
      ctx.beginPath(); ctx.arc(0, 17, 13.5, 0, Math.PI * 2); ctx.stroke();

      // 2. 头层酒红植鞣马鞍皮带（顶部反折扣舌 + 底部圆润剑尾 + 压边暗油边 + 米黄蜡线斜车缝！）
      ctx.shadowColor = 'rgba(72, 22, 18, 0.28)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
      const strapG = ctx.createLinearGradient(-18, 26, 18, 26);
      strapG.addColorStop(0.00, '#4A0D0D');
      strapG.addColorStop(0.18, '#8E1B1B');
      strapG.addColorStop(0.42, '#C82828');
      strapG.addColorStop(0.75, '#7E1616');
      strapG.addColorStop(1.00, '#3D0A0A');
      ctx.fillStyle = strapG;
      ctx.beginPath();
      ctx.moveTo(-16, 36);
      ctx.quadraticCurveTo(-16, 25, 0, 25);
      ctx.quadraticCurveTo(16, 25, 16, 36);
      ctx.lineTo(16, 232);
      ctx.quadraticCurveTo(15, 252, 0, 262);
      ctx.quadraticCurveTo(-15, 252, -16, 232);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;

      // 皮带两侧暗咖油边 + 立体折光脊
      ctx.strokeStyle = '#380909'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 210, 190, 0.22)'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(-6, 34); ctx.lineTo(-6, 246); ctx.stroke();
      // 精致米黄蜡线双排车缝槽
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.85)'; ctx.lineWidth = 1.35; ctx.setLineDash([4.5, 3.8]);
      ctx.beginPath();
      ctx.moveTo(-11.2, 36); ctx.lineTo(-11.2, 232); ctx.quadraticCurveTo(-10, 246, 0, 254);
      ctx.quadraticCurveTo(10, 246, 11.2, 232); ctx.lineTo(11.2, 36);
      ctx.stroke();
      ctx.setLineDash([]);

      // 顶部反折皮舌 + 复古黄铜大铆钉 + 精致圣诞冬青叶与亮红浆果点缀！
      ctx.fillStyle = '#6E1212';
      ctx.beginPath(); ctx.roundRect(-16.5, 27, 33, 19, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.65)'; ctx.lineWidth = 1.1; ctx.stroke();
      // 左右冬青深绿叶片
      ctx.save();
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.translate(dir * 12, 37);
        ctx.rotate(dir * 0.42);
        const leafG = ctx.createLinearGradient(0, -8, dir * 20, 8);
        leafG.addColorStop(0, '#14532D'); leafG.addColorStop(0.55, '#15803D'); leafG.addColorStop(1, '#166534');
        ctx.fillStyle = leafG;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(dir * 9, -9, dir * 20, -2);
        ctx.quadraticCurveTo(dir * 11, 7, 0, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(187, 247, 208, 0.45)'; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(2 * dir, 0); ctx.lineTo(16 * dir, -1.5); ctx.stroke();
        ctx.restore();
      }
      // 3 颗晶莹亮红冬青浆果 + 顶部大铜钉
      [[-4, 38], [4, 38], [0, 33]].forEach(([bx, by]) => {
        const rg = ctx.createRadialGradient(bx - 1.5, by - 1.5, 0.5, bx, by, 4.5);
        rg.addColorStop(0, '#FCA5A5'); rg.addColorStop(0.45, '#DC2626'); rg.addColorStop(1, '#7F1D1D');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(bx, by, 3.8, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();

      // 3. 6 颗通过「实装黄铜铆钉 + 金属耳环」紧紧扣挂在皮带两侧的精致银金双色圣诞铃铛！
      for (let i = 0; i < 6; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const sy = 64 + i * 33;
        const jitter = Math.sin(tSec * 13 + i * 1.4) * Math.min(2.6, Math.abs(bellVel) * 1.2);
        const sx = side * 27 + jitter;
        const isGold = i % 2 === 1;

        // 紧固在皮带边缘的黄铜铆钉 + 挂耳连接环（告别浮空感！）
        ctx.strokeStyle = '#D49A2A'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(side * 10, sy); ctx.lineTo(sx - side * 12, sy); ctx.stroke();
        const studG = ctx.createRadialGradient(side * 6 - 1.5, sy - 1.5, 0.5, side * 6, sy, 5);
        studG.addColorStop(0, '#FFF5C4'); studG.addColorStop(0.6, '#D49A2A'); studG.addColorStop(1, '#6E4608');
        ctx.fillStyle = studG;
        ctx.beginPath(); ctx.arc(side * 6, sy, 4.2, 0, Math.PI * 2); ctx.fill();

        // 立体金属铃铛球体（柔和投影 + 真实环境反光 + 中腰锻造凸棱 + 经典四瓣钥匙孔镂空声口！）
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(side * -0.18 + jitter * 0.06);
        ctx.shadowColor = 'rgba(42, 24, 18, 0.24)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
        const br = 17.5;
        const sg = ctx.createRadialGradient(-6, -6, 1.5, 0, 0, br + 3);
        if (isGold) {
          sg.addColorStop(0.00, '#FFFDF0'); sg.addColorStop(0.24, '#FFE584');
          sg.addColorStop(0.56, '#D89A24'); sg.addColorStop(0.84, '#925B0A'); sg.addColorStop(1.00, '#5A3404');
        } else {
          sg.addColorStop(0.00, '#FFFFFF'); sg.addColorStop(0.26, '#F1F5F9');
          sg.addColorStop(0.56, '#B8C4D4'); sg.addColorStop(0.84, '#64748B'); sg.addColorStop(1.00, '#334155');
        }
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(0, 0, br, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;

        // 铃铛中腰立体压棱环
        ctx.strokeStyle = isGold ? 'rgba(255, 248, 200, 0.72)' : 'rgba(255, 255, 255, 0.78)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(0, -1, br - 0.5, 4.2, 0, 0.08, Math.PI - 0.08); ctx.stroke();
        ctx.strokeStyle = isGold ? 'rgba(92, 52, 4, 0.35)' : 'rgba(30, 41, 59, 0.32)'; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.ellipse(0, 0.5, br - 0.5, 4.2, 0, 0.08, Math.PI - 0.08); ctx.stroke();

        // 经典雪橇铃「四瓣圆孔十字星声口」（带深暗内腔 + 4 端圆冲孔 + 亮边倒角，彻底告别简陋十字线！）
        const cxS = 0, cyS = 5.5;
        ctx.strokeStyle = isGold ? '#422202' : '#1E293B'; ctx.lineWidth = 2.1; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cxS - 8.5, cyS); ctx.quadraticCurveTo(cxS, cyS + 1.5, cxS + 8.5, cyS);
        ctx.moveTo(cxS, cyS - 5.5); ctx.lineTo(cxS, cyS + 6.5);
        ctx.stroke();
        ctx.fillStyle = isGold ? '#381B02' : '#0F172A';
        [[-8.5, 0], [8.5, 0], [0, -5.5], [0, 6.5]].forEach(([hx, hy]) => {
          ctx.beginPath(); ctx.arc(cxS + hx, cyS + hy, 2.35, 0, Math.PI * 2); ctx.fill();
        });
        // 左上镜面小窗高光点
        ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
        ctx.beginPath(); ctx.ellipse(-6.5, -7, 4.5, 2.5, -0.55, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();

    } else {
      // 7. 传统朱漆铜钉羊皮拨浪鼓（酸枝木柄 + 铜泡钉鼓框 + 祥云彩绘羊皮鼓面 + 朱红丝穗！）
      ctx.save();
      ctx.shadowColor = 'rgba(92, 48, 22, 0.24)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
      // 车削酸枝木鼓柄 + 底部红流苏
      const stG = ctx.createLinearGradient(-8, 180, 8, 180);
      stG.addColorStop(0, '#5A3218'); stG.addColorStop(0.38, '#C89464'); stG.addColorStop(1, '#4A2610');
      ctx.fillStyle = stG;
      ctx.beginPath(); ctx.roundRect(-8, 184, 16, 112, 8); ctx.fill();
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 1.8;
      for (let t = -3; t <= 3; t++) {
        ctx.beginPath(); ctx.moveTo(0, 296); ctx.lineTo(t * 2.5, 326); ctx.stroke();
      }
      // 温润老羊皮鼓面 + 朱漆圆框
      const dg = ctx.createRadialGradient(-18, 122, 8, 0, 140, 64);
      dg.addColorStop(0, '#FFFDF5'); dg.addColorStop(0.68, '#F6DFB8'); dg.addColorStop(1, '#CFA668');
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.arc(0, 140, 60, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
      ctx.strokeStyle = '#A81C1C'; ctx.lineWidth = 10; ctx.stroke();
      // 鼓框 12 颗精致鎏金铜泡钉
      ctx.fillStyle = '#FCE5A2';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 60, 140 + Math.sin(a) * 60, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      // 鼓面朱红金边祥云回纹圈
      ctx.strokeStyle = 'rgba(185, 28, 28, 0.42)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 140, 45, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(217, 155, 42, 0.55)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, 140, 38, 0, Math.PI * 2); ctx.stroke();

      const swing = Math.sin(bellAng * 3.5) * 30;
      for (const s of [-1, 1]) {
        ctx.strokeStyle = '#7F1D1D'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(s * 64, 140); ctx.lineTo(s * 90, 152 + s * swing); ctx.stroke();
        const bg3 = ctx.createRadialGradient(s * 90 - 3, 149 + s * swing, 1, s * 90, 152 + s * swing, 11);
        bg3.addColorStop(0, '#FFE066'); bg3.addColorStop(0.55, '#DC2626'); bg3.addColorStop(1, '#7F1D1D');
        ctx.fillStyle = bg3;
        ctx.beginPath(); ctx.arc(s * 90, 152 + s * swing, 10.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function draw(ctx) {
    if (M().id === 'nuts') drawNutsScene(ctx);
    else drawBellScene(ctx);
  }

  return {
    id: 'sensory',
    name: '脆壳与立体摇铃',
    MODES,
    get hint() { return M().id === 'bell' ? BELLS[bellIdx].hint : M().hint; },
    init(h) { host = h; isActive = true; resetNut(); },
    setMode,
    onEnter,
    onExit,
    resize,
    onDown,
    onMove,
    onUp,
    onHold,
    update,
    draw,
    renderUI,
    onAction,
  };
})();
