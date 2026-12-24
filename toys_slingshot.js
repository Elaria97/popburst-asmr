/* 玩法 13 · 弹弓打瓶子 ASMR（玻璃弹珠 / 重型钢珠 × 6 大材质与填充物：彩沙罐 / 水宝宝罐 / 果汁瓶 / 空玻璃瓶 / 金属锡罐 / 陶罐灯泡！）
 * - 支持「向下拉弹弓瞄准松手发射」与「直接点击瓶罐秒射」双模式操控；
 * - 🔮 玻璃弹珠（猫眼琉璃彩珠，清脆碎瓶与玻璃弹跳）vs ⚙️ 重型钢珠（镜面轴承钢珠，强穿透击飞锡罐与厚陶罐！）；
 * - 6 种截然不同的物理破碎与 Foley 音效：空玻璃高音爆裂、彩沙瀑布倾泻堆积、水宝宝满屏弹跳、果汁四溅、金属锡罐凹坑哐当击飞、陶瓷干脆碎裂、灯泡真空内爆！
 */
const ToySlingshot = (() => {
  const MODES = [
    { id: 'mix',    name: '🎯 混合精选', hint: '下拉弹弓瞄准松手，或直接轻点瓶罐秒射碎爆！' },
    { id: 'filled', name: '🌈 填充玻璃罐', hint: '打碎彩沙罐、水宝宝罐与蓝莓汽水瓶，看不同填充物倾泻四溅！' },
    { id: 'empty',  name: '🍾 空玻璃瓶', hint: '翠绿汽水瓶、琥珀瓶与透明梅森空罐，听最清脆响亮的碎玻璃瀑布！' },
    { id: 'tin',    name: '🥫 金属锡罐', hint: '打中锡罐发出清脆金属「哐当！」凹坑弹飞，换重钢珠击飞更远！' },
    { id: 'ceramic', name: '🏺 陶罐瓷器', hint: '红陶花瓶、青瓷茶杯与白瓷奶壶，体验干脆厚实的陶瓷爆裂声！' },
    { id: 'bulb',   name: '💡 灯泡冰瓶', hint: '复古钨丝灯泡真空内爆「噗砰！」闪火花 + 冰雕玻璃瓶炸裂！' },
  ];

  const AMMO = [
    { id: 'marble', name: '🔮 玻璃弹珠', power: 1.0, r: 12 },
    { id: 'steel',  name: '⚙️ 重钢珠',   power: 1.55, r: 11.5 },
  ];

  const MARBLE_SWIRLS = [
    ['#00D4FF', '#0077B6', '#C8F6FF'],
    ['#FF4D8D', '#9D174D', '#FFD1E3'],
    ['#34D399', '#047857', '#D1FAE5'],
    ['#FFB703', '#B45309', '#FEF3C7'],
    ['#A855F7', '#5B21B6', '#F3E8FF'],
  ];
  const SAND_COLS = ['#FF5C85', '#FFA94D', '#FFE066', '#4CD97B', '#38BDF8', '#A78BFA'];
  const BEAD_COLS = ['#FF2E7E', '#FF6B00', '#FFD000', '#00DC72', '#00C2FF', '#9B4DFF'];

  let W = 390, H = 700, cx = 195;
  let modeIdx = 0, ammoIdx = 0;
  let targets = [], projectiles = [], shards = [], sandParticles = [], beads = [], splashes = [], dust = [], hitRings = [];
  let settledSand = [], puddles = [];
  let pulling = false, pullX = 195, pullY = 540, aimTarget = null;
  let bandRecoil = 0, flashAnim = 0, marbleColorIdx = 0, smashedTotal = 0;
  let autoReloadT = null;
  let host = null;

  const M = () => MODES[modeIdx];
  const A = () => AMMO[ammoIdx];

  function getStageBottom() {
    if (typeof GameGlobal !== 'undefined' && Number.isFinite(GameGlobal.__PLAY_DOCK_TOP_LOCAL)) {
      return Math.max(360, Math.min(H - 96, GameGlobal.__PLAY_DOCK_TOP_LOCAL - 8));
    }
    if (typeof document !== 'undefined' && document.getElementById) {
      const ctrl = document.getElementById('controls');
      if (ctrl && ctrl.getBoundingClientRect) {
        const r = ctrl.getBoundingClientRect();
        if (r && r.top > 300) return Math.max(360, Math.min(H - 96, r.top - 26));
      }
    }
    return Math.max(360, H - 186);
  }
  function shelfY() { return Math.max(206, Math.min(getStageBottom() * 0.42, 256)); }
  function forkPos() {
    const bot = getStageBottom();
    const sy = shelfY();
    // 弹弓整体上移，确保下拉满弦（+105px）时皮筋、皮兜与弹珠仍 100% 清晰露在底栏上方！
    return { x: W * 0.5, y: Math.max(sy + 148, Math.min(bot - 128, sy + 196)) };
  }

  function makeTarget(spec, slotX, sy) {
    return {
      ...spec,
      x: slotX, y: sy - spec.h / 2,
      baseX: slotX, baseY: sy - spec.h / 2,
      vx: 0, vy: 0, rot: 0, vr: 0,
      intact: true, launched: false,
      dentX: 0, dentY: 0, dented: false,
      hp: spec.hp || 1,
      seed: Math.random() * 100,
    };
  }

  function spawnShelf() {
    clearTimeout(autoReloadT);
    targets = []; projectiles = []; shards = []; sandParticles = []; beads = []; splashes = []; dust = []; hitRings = [];
    settledSand = []; puddles = [];
    const sy = shelfY();
    const span = Math.min(W * 0.30, 112);
    const xs = [cx - span, cx, cx + span];
    const mid = M().id;

    let specs;
    if (mid === 'mix') {
      specs = [
        { kind: 'jar_sand',    mat: 'filled_sand',   w: 58, h: 86, col: '#D8F5FF', rim: '#7DD3FC', label: '彩沙罐' },
        { kind: 'bottle_green', mat: 'empty_glass',  w: 44, h: 112, col: '#22C55E', rim: '#86EFAC', label: '空玻璃瓶' },
        { kind: 'tin_red',     mat: 'tin_can',       w: 54, h: 82, col: '#E11D48', rim: '#FDA4AF', label: '红锡罐' },
      ];
    } else if (mid === 'filled') {
      specs = [
        { kind: 'jar_sand',    mat: 'filled_sand',   w: 58, h: 88, col: '#D8F5FF', rim: '#7DD3FC', label: '彩虹彩沙罐' },
        { kind: 'jar_beads',   mat: 'filled_beads',  w: 60, h: 86, col: '#FFF0F6', rim: '#F9A8D4', label: '水宝宝满罐' },
        { kind: 'bottle_juice', mat: 'filled_liquid', w: 48, h: 106, col: '#7C3AED', rim: '#C4B5FD', label: '蓝莓汽水瓶' },
      ];
    } else if (mid === 'empty') {
      specs = [
        { kind: 'bottle_green', mat: 'empty_glass',  w: 44, h: 112, col: '#16A34A', rim: '#86EFAC', label: '翠绿汽水瓶' },
        { kind: 'jar_empty',   mat: 'empty_glass',   w: 60, h: 88, col: '#E0F7FF', rim: '#BAE6FD', label: '透明空玻璃罐' },
        { kind: 'bottle_amber', mat: 'empty_glass',  w: 46, h: 104, col: '#D97706', rim: '#FCD34D', label: '琥珀玻璃瓶' },
      ];
    } else if (mid === 'tin') {
      specs = [
        { kind: 'tin_red',     mat: 'tin_can',       w: 54, h: 84, col: '#DC2626', rim: '#FCA5A5', label: '冰汽水罐' },
        { kind: 'tin_silver',  mat: 'tin_can',       w: 58, h: 78, col: '#94A3B8', rim: '#F1F5F9', label: '复古白铁罐' },
        { kind: 'tin_blue',    mat: 'tin_can',       w: 54, h: 84, col: '#0284C7', rim: '#7DD3FC', label: '苏打锡罐' },
      ];
    } else if (mid === 'ceramic') {
      specs = [
        { kind: 'vase_terra',  mat: 'ceramic',       w: 56, h: 96, col: '#C25934', rim: '#F4A261', label: '红陶花瓶' },
        { kind: 'cup_celadon', mat: 'ceramic',       w: 54, h: 66, col: '#7FB3A8', rim: '#D4EAE4', label: '青瓷茶杯' },
        { kind: 'jug_white',   mat: 'ceramic',       w: 56, h: 88, col: '#F5EFE6', rim: '#FFFFFF', label: '白瓷奶壶' },
      ];
    } else {
      specs = [
        { kind: 'bulb_warm',   mat: 'bulb',          w: 50, h: 84, col: '#FEF08A', rim: '#FFFFFF', label: '钨丝灯泡' },
        { kind: 'ice_bottle',  mat: 'empty_glass',   w: 50, h: 104, col: '#7DD3FC', rim: '#E0F7FF', label: '冰雕玻璃瓶' },
        { kind: 'bulb_neon',   mat: 'bulb',          w: 50, h: 84, col: '#E879F9', rim: '#F5D0FE', label: '霓虹灯泡' },
      ];
    }
    targets = specs.map((sp, i) => makeTarget(sp, xs[i], sy));
  }

  function smashTarget(tg, proj) {
    const pan = Math.max(-0.75, Math.min(0.75, (tg.x / W) * 2 - 1));
    const sy = shelfY();
    const isSteel = proj.ammo === 'steel';
    const power = isSteel ? 1.45 : 1.0;

    ASMR.slingshotHit(tg.mat, pan, proj.ammo, tg.kind);
    hitRings.push({ x: proj.x, y: proj.y, r: 8, maxR: isSteel ? 66 : 52, life: 1, col: tg.rim });
    smashedTotal++;

    if (tg.mat === 'tin_can') {
      // 金属锡罐不碎成玻璃，而是出现真实子弹凹坑并高速旋转击飞！
      tg.dented = true;
      tg.dentX = Math.max(-tg.w * 0.3, Math.min(tg.w * 0.3, proj.x - tg.x));
      tg.dentY = Math.max(-tg.h * 0.3, Math.min(tg.h * 0.3, proj.y - tg.y));
      tg.launched = true;
      tg.intact = false;
      tg.vx = (proj.vx * 0.28 + (tg.x - proj.x) * 0.16) * power;
      tg.vy = -(7.5 + Math.random() * 4.0) * power;
      tg.vr = (tg.vx >= 0 ? 1 : -1) * (0.28 + Math.random() * 0.18) * power;
      // 金属火星 + 碳酸汽水白沫喷射
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2, spd = 2.5 + Math.random() * 6.5;
        splashes.push({
          x: proj.x, y: proj.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 2.4,
          r: 2.2 + Math.random() * 3.4, col: i % 3 === 0 ? '#FFE066' : '#FFF8EB', life: 1.1,
        });
      }
      host.shake(isSteel ? 6.5 : 4.2);
      host.addScore(14, tg.x, tg.y - 36, isSteel ? '钢珠击飞! 🥫' : '哐当凹坑! 🥫', '#F59E0B');
    } else {
      tg.intact = false;
      const isCeramic = tg.mat === 'ceramic';
      const isBulb = tg.mat === 'bulb';
      if (isBulb) flashAnim = 0.85;

      // 1. 瓶身材质碎片爆发（玻璃/陶瓷/冰晶/灯泡极细碎晶）
      const shardN = isBulb ? 36 : isCeramic ? 28 : 42;
      for (let i = 0; i < shardN; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (2.4 + Math.random() * 8.2) * (isSteel ? 1.25 : 1.0);
        shards.push({
          x: tg.x + (Math.random() - 0.5) * tg.w * 0.7,
          y: tg.y + (Math.random() - 0.5) * tg.h * 0.75,
          vx: Math.cos(a) * spd + proj.vx * 0.08,
          vy: Math.sin(a) * spd - 3.2,
          sz: (isBulb ? 3.2 : isCeramic ? 6.5 : 4.5) + Math.random() * (isCeramic ? 8 : 7.5),
          rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.36,
          col: i % 3 === 0 ? tg.rim : tg.col,
          ceramic: isCeramic,
          floorY: sy + (Math.random() < 0.55 ? -2 : 90 + Math.random() * 140),
          life: 1.8 + Math.random() * 0.8,
        });
      }
      if (shards.length > 160) shards.splice(0, shards.length - 160);

      // 2. 填充物专属物理爆发！
      if (tg.mat === 'filled_sand') {
        for (let i = 0; i < 85; i++) {
          const a = Math.random() * Math.PI * 2, spd = 1.2 + Math.random() * 5.2;
          sandParticles.push({
            x: tg.x + (Math.random() - 0.5) * tg.w * 0.7,
            y: tg.y + (Math.random() - 0.5) * tg.h * 0.65,
            vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 2.0,
            sz: 2.2 + Math.random() * 2.8,
            col: SAND_COLS[i % SAND_COLS.length],
            floorY: sy - 1 - Math.random() * 5,
          });
        }
        if (sandParticles.length > 180) sandParticles.splice(0, sandParticles.length - 180);
        host.addScore(16, tg.x, tg.y - 38, '彩沙倾泻! 🌈', '#FF5C85');
      } else if (tg.mat === 'filled_beads') {
        for (let i = 0; i < 34; i++) {
          const a = Math.random() * Math.PI * 2, spd = 2.6 + Math.random() * 6.4;
          beads.push({
            x: tg.x + (Math.random() - 0.5) * tg.w * 0.6,
            y: tg.y + (Math.random() - 0.5) * tg.h * 0.6,
            vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 3.4,
            r: 5.5 + Math.random() * 3.0,
            col: BEAD_COLS[i % BEAD_COLS.length],
            floorY: Math.random() < 0.45 ? sy - 4 : getStageBottom() - 12,
            life: 3.5,
          });
        }
        if (beads.length > 140) beads.splice(0, beads.length - 140);
        host.addScore(16, tg.x, tg.y - 38, '水宝宝漫飞! 🫧', '#00C2FF');
      } else if (tg.mat === 'filled_liquid') {
        for (let i = 0; i < 42; i++) {
          const a = Math.random() * Math.PI * 2, spd = 2.2 + Math.random() * 7.8;
          splashes.push({
            x: tg.x + (Math.random() - 0.5) * 24, y: tg.y + (Math.random() - 0.5) * 40,
            vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 3.0,
            r: 2.8 + Math.random() * 4.8,
            col: i % 3 === 0 ? '#E9D5FF' : tg.col, life: 1.3 + Math.random() * 0.5,
          });
        }
        if (splashes.length > 140) splashes.splice(0, splashes.length - 140);
        puddles.push({ x: tg.x, y: sy + 1, w: 18, targetW: 78 + Math.random() * 28, col: tg.col });
        host.addScore(16, tg.x, tg.y - 38, '爆瓶泼汁! 🍇', '#9333EA');
      } else if (isCeramic) {
        for (let i = 0; i < 12; i++) {
          dust.push({
            x: tg.x + (Math.random() - 0.5) * 34, y: tg.y + (Math.random() - 0.5) * 34,
            vx: (Math.random() - 0.5) * 2.2, vy: -(0.6 + Math.random() * 1.4),
            r: 12 + Math.random() * 16, col: tg.col, life: 1,
          });
        }
        host.addScore(15, tg.x, tg.y - 38, '陶瓷炸裂! 🏺', '#D97706');
      } else if (isBulb) {
        for (let i = 0; i < 18; i++) {
          const a = Math.random() * Math.PI * 2, spd = 3.5 + Math.random() * 7.5;
          splashes.push({ x: tg.x, y: tg.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 2.2 + Math.random() * 2, col: '#FFFBEB', life: 0.7 });
        }
        host.addScore(18, tg.x, tg.y - 38, '灯泡内爆! ⚡', '#F59E0B');
      } else {
        host.addScore(14, tg.x, tg.y - 38, '哗啦碎瓶! 🍾', '#10B981');
      }
      host.shake(isSteel ? 7.2 : 5.0);
    }

    // 检查是否全部击碎/击飞 → 自动上新靶台！
    if (targets.every(t => !t.intact)) {
      ASMR.chime(0);
      host.toast('🎯 整排全清！正在装填新靶台 ✨');
      autoReloadT = setTimeout(() => { spawnShelf(); host.refreshUI(); }, 1150);
    }
    host.refreshUI();
  }

  function fireProjectile(vx, vy, fromX, fromY) {
    const ammo = A();
    const isSteel = ammo.id === 'steel';
    const swirl = MARBLE_SWIRLS[marbleColorIdx++ % MARBLE_SWIRLS.length];
    projectiles.push({
      x: fromX, y: fromY, vx, vy,
      ammo: ammo.id, r: ammo.r, swirl,
      trail: [[fromX, fromY]],
      active: true, life: 2.2,
    });
    bandRecoil = 1;
    ASMR.slingshotRelease(isSteel, Math.max(-0.5, Math.min(0.5, (fromX - cx) / 140)));
  }

  function shootAtTarget(tg) {
    const fp = forkPos();
    const dx = tg.x - fp.x, dy = tg.y - (fp.y - 16);
    const dist = Math.hypot(dx, dy) || 1;
    const spd = A().id === 'steel' ? 23 : 20.5;
    // 补偿飞行期间极轻微重力，确保轻点必中靶心！
    const frames = dist / spd;
    const vx = (dx / dist) * spd;
    const vy = (dy / dist) * spd - 0.14 * frames * 0.5;
    fireProjectile(vx, vy, fp.x, fp.y - 16);
  }

  function renderUI() {
    const pills = MODES.map((m, i) => `<button class="pill ${i === modeIdx ? 'on' : ''}" data-act="mode" data-v="${i}">${m.name}</button>`).join('');
    const left = targets.filter(t => t.intact).length;
    return `
      <div class="sub-pills">${pills}</div>
      <div class="sub-stat-bar">
        <span class="mini-stat">剩余目标 <b>${left}/${targets.length}</b></span>
        <span class="stat-hint">切换弹珠/钢珠听差异化清脆碎爆</span>
      </div>
      <div class="sub-actions wide-grid cols-3">
        <button class="act-btn ${ammoIdx === 0 ? 'on' : ''}" data-act="ammo" data-v="0">🔮 弹珠</button>
        <button class="act-btn ${ammoIdx === 1 ? 'on' : ''}" data-act="ammo" data-v="1">⚙️ 钢珠</button>
        <button class="act-btn primary-press" data-act="reload">🔄 换靶</button>
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'mode') {
      modeIdx = +val; spawnShelf(); ASMR.ratchetTick(modeIdx, 0);
      host.setHint && host.setHint(M().hint); host.refreshUI();
    } else if (act === 'ammo') {
      ammoIdx = +val;
      ASMR.glassClink(ammoIdx === 1 ? 0.72 : 1.35, 0);
      host.toast(ammoIdx === 1 ? '⚙️ 已装填 8mm 镜面重钢珠 · 穿透力 MAX!' : '🔮 已装填琉璃猫眼玻璃弹珠 · 清脆碎瓶!');
      host.refreshUI();
    } else if (act === 'reload') {
      spawnShelf(); ASMR.glazePour(0); host.refreshUI();
    }
  }

  function resize(w, h) {
    W = w; H = h; cx = w / 2;
    const fp = forkPos();
    pullX = fp.x; pullY = fp.y;
    spawnShelf();
  }

  function onDown(x, y) {
    const fp = forkPos();
    // 1. 直接轻点某个完好目标 → 自动拉弓瞬发精准击碎（超级顺手！）
    for (const tg of targets) {
      if (!tg.intact) continue;
      if (Math.abs(x - tg.x) <= tg.w * 0.65 && Math.abs(y - tg.y) <= tg.h * 0.60) {
        shootAtTarget(tg);
        return;
      }
    }
    // 2. 下半屏任意处下拉 → 拉弹弓瞄准！
    pulling = true;
    const dx = x - fp.x, dy = y - (fp.y - 10);
    const maxPull = 102;
    const d = Math.hypot(dx, dy);
    if (d > maxPull) { pullX = fp.x + (dx / d) * maxPull; pullY = fp.y - 10 + (dy / d) * maxPull; }
    else { pullX = x; pullY = Math.max(fp.y - 10, y); }
    pullY = Math.min(getStageBottom() - 16, pullY);
    ASMR.slingshotStretch(Math.min(1, d / maxPull), 0);
  }

  function onMove(x, y) {
    if (!pulling) return;
    const fp = forkPos();
    const dx = x - fp.x, dy = y - (fp.y - 10);
    const maxPull = 104;
    const d = Math.hypot(dx, dy);
    if (d > maxPull) { pullX = fp.x + (dx / d) * maxPull; pullY = fp.y - 10 + (dy / d) * maxPull; }
    else { pullX = x; pullY = y; }
    pullY = Math.min(getStageBottom() - 16, pullY);
    if (d > 14) ASMR.slingshotStretch(Math.min(1, d / maxPull), (pullX - fp.x) / 140);
  }

  function onUp() {
    if (!pulling) return;
    pulling = false;
    const fp = forkPos();
    const dx = fp.x - pullX, dy = (fp.y - 10) - pullY;
    const pullDist = Math.hypot(dx, dy);
    if (pullDist > 16) {
      const gain = A().id === 'steel' ? 0.255 : 0.235;
      fireProjectile(dx * gain, dy * gain, pullX, pullY);
    }
    pullX = fp.x; pullY = fp.y - 10;
  }

  function update(dt) {
    const sy = shelfY();
    if (bandRecoil > 0) bandRecoil = Math.max(0, bandRecoil - dt * 6.5);
    if (flashAnim > 0) flashAnim = Math.max(0, flashAnim - dt * 5.0);

    // 弹丸飞行与碰撞判定
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.14;
      p.trail.push([p.x, p.y]); if (p.trail.length > 9) p.trail.shift();
      p.life -= dt;
      if (p.active) {
        for (const tg of targets) {
          if (!tg.intact) continue;
          if (Math.abs(p.x - tg.x) <= tg.w * 0.56 + p.r && Math.abs(p.y - tg.y) <= tg.h * 0.54 + p.r) {
            smashTarget(tg, p);
            if (p.ammo === 'steel') {
              p.vx *= 0.55; p.vy *= 0.45; // 钢珠强力穿透微减速继续弹飞！
              p.active = false;
            } else {
              p.vx = -p.vx * 0.35 + (Math.random() - 0.5) * 4;
              p.vy = -Math.abs(p.vy) * 0.35 - 2;
              p.active = false;
            }
            break;
          }
        }
      }
      if (p.life <= 0 || p.x < -60 || p.x > W + 60 || p.y < -80 || p.y > H + 80) projectiles.splice(i, 1);
    }

    // 被击飞的金属锡罐旋转物理
    for (const tg of targets) {
      if (!tg.launched) continue;
      tg.x += tg.vx; tg.y += tg.vy; tg.vy += 0.38; tg.rot += tg.vr;
      if (tg.x < 28) { tg.x = 28; tg.vx = Math.abs(tg.vx) * 0.65; }
      if (tg.x > W - 28) { tg.x = W - 28; tg.vx = -Math.abs(tg.vx) * 0.65; }
      const floorLimit = getStageBottom() - 14;
      if (tg.y > floorLimit) { tg.y = floorLimit; tg.vy *= -0.45; tg.vx *= 0.78; tg.vr *= 0.75; }
    }

    // 碎片、彩沙、水宝宝、飞溅液珠物理
    for (let i = shards.length - 1; i >= 0; i--) {
      const s = shards[i];
      s.x += s.vx; s.y += s.vy; s.vy += 0.30; s.rot += s.vr;
      if (s.y > s.floorY) { s.y = s.floorY; s.vy *= -0.25; s.vx *= 0.65; s.vr *= 0.5; }
      s.life -= dt * 0.55;
      if (s.life <= 0) shards.splice(i, 1);
    }
    for (let i = sandParticles.length - 1; i >= 0; i--) {
      const sp = sandParticles[i];
      sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.28; sp.vx *= 0.96;
      if (sp.y >= sp.floorY) {
        if (settledSand.length < 220) settledSand.push({ x: sp.x, y: sp.floorY, sz: sp.sz, col: sp.col });
        sandParticles.splice(i, 1);
      }
    }
    for (let i = beads.length - 1; i >= 0; i--) {
      const b = beads[i];
      b.x += b.vx; b.y += b.vy; b.vy += 0.34; b.vx *= 0.99;
      if (b.x < 18) { b.x = 18; b.vx = Math.abs(b.vx) * 0.7; }
      if (b.x > W - 18) { b.x = W - 18; b.vx = -Math.abs(b.vx) * 0.7; }
      if (b.y > b.floorY) { b.y = b.floorY; b.vy *= -0.58; b.vx *= 0.88; }
      b.life -= dt * 0.4;
      if (b.life <= 0) beads.splice(i, 1);
    }
    for (let i = splashes.length - 1; i >= 0; i--) {
      const sp = splashes[i]; sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.26; sp.life -= dt * 1.1;
      if (sp.life <= 0) splashes.splice(i, 1);
    }
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i]; d.x += d.vx; d.y += d.vy; d.r += dt * 18; d.life -= dt * 0.9;
      if (d.life <= 0) dust.splice(i, 1);
    }
    for (let i = hitRings.length - 1; i >= 0; i--) {
      const hr = hitRings[i]; hr.r += (hr.maxR - hr.r) * Math.min(1, dt * 14); hr.life -= dt * 3.4;
      if (hr.life <= 0) hitRings.splice(i, 1);
    }
    for (const pd of puddles) pd.w += (pd.targetW - pd.w) * Math.min(1, dt * 6);
  }

  function drawTarget(ctx, tg) {
    if (!tg.intact && !tg.launched) return;
    ctx.save();
    ctx.translate(tg.x, tg.y);
    ctx.rotate(tg.rot);
    const hw = tg.w / 2, hh = tg.h / 2;

    if (tg.intact) {
      // 真实接触暗影 + 柔散投影
      const csh = ctx.createRadialGradient(2, hh + 2, 4, 2, hh + 2, hw * 1.15);
      csh.addColorStop(0, 'rgba(42, 24, 10, 0.42)');
      csh.addColorStop(0.65, 'rgba(42, 24, 10, 0.16)');
      csh.addColorStop(1, 'rgba(42, 24, 10, 0)');
      ctx.fillStyle = csh;
      ctx.beginPath(); ctx.ellipse(2, hh + 2, hw * 1.08, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    if (tg.kind.startsWith('jar_')) {
      // 高写实厚壁梅森玻璃罐（彩沙层理 / 3D水宝宝 / 晶透空罐 + 螺纹拉丝锡盖）
      const bodyTop = -hh + 15;
      const bodyH = tg.h - 15;
      // 透射焦散底光
      if (tg.intact) {
        ctx.fillStyle = tg.kind === 'jar_sand' ? 'rgba(255, 190, 120, 0.18)' : 'rgba(180, 235, 255, 0.22)';
        ctx.beginPath(); ctx.ellipse(0, hh + 3, hw * 0.72, 4, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save();
      ctx.beginPath(); ctx.roundRect(-hw, bodyTop, tg.w, bodyH, [12, 12, 14, 14]); ctx.clip();
      if (tg.kind === 'jar_sand') {
        const lh = (bodyH - 10) / SAND_COLS.length;
        SAND_COLS.forEach((col, i) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          const y0 = bodyTop + 10 + i * lh;
          ctx.moveTo(-hw - 2, y0 + Math.sin(i * 1.6) * 3.5);
          ctx.quadraticCurveTo(0, y0 + (i % 2 ? 5.5 : -4.5), hw + 2, y0 - Math.sin(i) * 3.5);
          ctx.lineTo(hw + 2, hh + 4); ctx.lineTo(-hw - 2, hh + 4); ctx.closePath(); ctx.fill();
        });
        // 细沙颗粒质感点
        for (let k = 0; k < 28; k++) {
          ctx.fillStyle = k % 2 ? 'rgba(255,255,255,0.22)' : 'rgba(60,30,10,0.12)';
          ctx.fillRect(-hw + 4 + ((k * 17) % (tg.w - 8)), bodyTop + 12 + ((k * 23) % (bodyH - 16)), 1.6, 1.6);
        }
      } else if (tg.kind === 'jar_beads') {
        ctx.fillStyle = 'rgba(255, 250, 253, 0.38)'; ctx.fillRect(-hw, bodyTop, tg.w, bodyH);
        for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) {
          const bx = -hw + 10 + c * 13.5 + (r % 2) * 3, by = hh - 9 - r * 12.2;
          const col = BEAD_COLS[(r * 3 + c) % BEAD_COLS.length];
          const bg = ctx.createRadialGradient(bx - 2, by - 2, 0.8, bx, by, 6.6);
          bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(0.32, col); bg.addColorStop(1, 'rgba(30,10,40,0.55)');
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, 6.4, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        const g = ctx.createLinearGradient(-hw, 0, hw, 0);
        g.addColorStop(0, 'rgba(170,224,248,0.52)'); g.addColorStop(0.28, 'rgba(255,255,255,0.18)');
        g.addColorStop(0.75, 'rgba(215,244,255,0.14)'); g.addColorStop(1, 'rgba(130,200,232,0.54)');
        ctx.fillStyle = g; ctx.fillRect(-hw, bodyTop, tg.w, bodyH);
      }
      // 圆柱玻璃立体边缘暗折射 + 双柔光灯箱反光
      const cyl = ctx.createLinearGradient(-hw, 0, hw, 0);
      cyl.addColorStop(0, 'rgba(20, 45, 70, 0.24)'); cyl.addColorStop(0.16, 'rgba(255,255,255,0)');
      cyl.addColorStop(0.84, 'rgba(255,255,255,0)'); cyl.addColorStop(1, 'rgba(20, 45, 70, 0.28)');
      ctx.fillStyle = cyl; ctx.fillRect(-hw, bodyTop, tg.w, bodyH);
      ctx.fillStyle = 'rgba(255,255,255,0.58)'; ctx.beginPath(); ctx.roundRect(-hw + 6, bodyTop + 6, 7.5, bodyH - 16, 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.roundRect(hw - 10, bodyTop + 8, 3.5, bodyH - 20, 2); ctx.fill();
      // 厚玻璃底壁折光
      ctx.fillStyle = 'rgba(255,255,255,0.34)'; ctx.fillRect(-hw + 4, hh - 7, tg.w - 8, 5);
      ctx.restore();

      ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-hw, bodyTop, tg.w, bodyH, [12, 12, 14, 14]); ctx.stroke();
      // 金属螺纹拉丝梅森罐盖（带竖向防滑压纹）
      const lidW = tg.w * 0.76;
      const lidG = ctx.createLinearGradient(-lidW / 2, 0, lidW / 2, 0);
      lidG.addColorStop(0, '#64748B'); lidG.addColorStop(0.28, '#F8FAFC'); lidG.addColorStop(0.55, '#CBD5E1'); lidG.addColorStop(0.85, '#94A3B8'); lidG.addColorStop(1, '#475569');
      ctx.fillStyle = lidG; ctx.beginPath(); ctx.roundRect(-lidW / 2, -hh, lidW, 15, [4, 4, 2, 2]); ctx.fill();
      ctx.strokeStyle = 'rgba(30,41,59,0.22)'; ctx.lineWidth = 1;
      for (let rx = -lidW / 2 + 5; rx <= lidW / 2 - 5; rx += 4.5) {
        ctx.beginPath(); ctx.moveTo(rx, -hh + 3); ctx.lineTo(rx, -hh + 13); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-lidW / 2 + 3, -hh + 1.5, lidW - 6, 2);

    } else if (tg.kind.startsWith('bottle_') || tg.kind === 'ice_bottle') {
      // 高写实修长玻璃汽水瓶 / 冰雕瓶（带玻璃颈环、弯月液面、气泡与双柔光窗反光）
      const traceBottle = () => {
        ctx.beginPath();
        ctx.moveTo(-8.5, -hh + 2); ctx.lineTo(8.5, -hh + 2);
        ctx.lineTo(9.5, -hh + 29);
        ctx.bezierCurveTo(10.5, -hh + 44, hw, -hh + 45, hw, -hh + 60);
        ctx.lineTo(hw, hh - 7); ctx.quadraticCurveTo(hw, hh, hw - 8, hh);
        ctx.lineTo(-hw + 8, hh); ctx.quadraticCurveTo(-hw, hh, -hw, hh - 7);
        ctx.lineTo(-hw, -hh + 60);
        ctx.bezierCurveTo(-hw, -hh + 45, -10.5, -hh + 44, -9.5, -hh + 29);
        ctx.closePath();
      };
      ctx.save(); traceBottle(); ctx.clip();
      const bg = ctx.createLinearGradient(-hw, 0, hw, 0);
      bg.addColorStop(0, 'rgba(10,20,25,0.52)'); bg.addColorStop(0.18, tg.col);
      bg.addColorStop(0.38, tg.rim); bg.addColorStop(0.70, tg.col); bg.addColorStop(1, 'rgba(8,16,24,0.62)');
      ctx.globalAlpha = tg.kind === 'bottle_juice' ? 0.86 : 0.74;
      ctx.fillStyle = bg; ctx.fillRect(-hw, -hh, tg.w, tg.h);
      ctx.globalAlpha = 1;
      if (tg.kind === 'bottle_juice') {
        // 蓝莓汽水液面弯月形高光 + 微气泡
        const lg = ctx.createLinearGradient(0, -hh + 44, 0, hh);
        lg.addColorStop(0, 'rgba(139, 92, 246, 0.85)'); lg.addColorStop(1, 'rgba(76, 29, 149, 0.92)');
        ctx.fillStyle = lg; ctx.fillRect(-hw, -hh + 46, tg.w, tg.h - 46);
        ctx.fillStyle = 'rgba(233, 213, 255, 0.78)';
        ctx.beginPath(); ctx.ellipse(0, -hh + 46, hw - 2, 3.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        [[-8, 6], [6, 18], [-4, 28], [9, 34]].forEach(([bx, by]) => {
          ctx.beginPath(); ctx.arc(bx, -hh + 48 + by, 1.8, 0, Math.PI * 2); ctx.fill();
        });
      }
      if (tg.kind === 'ice_bottle') {
        // 冰雕瓶内部晶体折射刻面
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-hw + 4, -4); ctx.lineTo(0, 14); ctx.lineTo(hw - 4, -2); ctx.moveTo(0, 14); ctx.lineTo(-8, hh - 8); ctx.stroke();
      }
      // 瓶肩曲线柔光高光带 + 厚底玻璃折光
      ctx.fillStyle = 'rgba(255,255,255,0.58)';
      ctx.beginPath(); ctx.roundRect(-hw + 5.5, -hh + 56, 6, tg.h - 68, 3); ctx.fill();
      ctx.fillRect(-5, -hh + 7, 3.2, 22);
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(hw - 8.5, -hh + 60, 2.5, tg.h - 74);
      ctx.fillStyle = 'rgba(255,255,255,0.36)'; ctx.fillRect(-hw + 4, hh - 6, tg.w - 8, 4);
      ctx.restore();
      traceBottle(); ctx.strokeStyle = 'rgba(255,255,255,0.82)'; ctx.lineWidth = 1.4; ctx.stroke();
      // 皇冠锯齿金属瓶盖
      const capG = ctx.createLinearGradient(-11, 0, 11, 0);
      capG.addColorStop(0, '#64748B'); capG.addColorStop(0.35, '#F8FAFC'); capG.addColorStop(1, '#475569');
      ctx.fillStyle = capG; ctx.beginPath(); ctx.roundRect(-10.5, -hh - 3, 21, 7.5, 2.5); ctx.fill();

    } else if (tg.kind.startsWith('tin_')) {
      // 超写实 3D 冰镇易拉罐 / 复古拉丝白铁罐（收口锥肩 + 卷边银盖 + 拉环 + 冰露水珠 + 加强压纹 + 真实凹坑！）
      const isSilver = tg.kind === 'tin_silver';
      const topRimY = -hh + 5;
      const shoulderY = -hh + 13;
      const botRimY = hh - 4;

      // 1. 罐身主体（收口梯形肩部 + 圆柱罐壁 + 底部收边）
      const traceCan = () => {
        ctx.beginPath();
        ctx.moveTo(-hw + 4, topRimY);
        ctx.lineTo(hw - 4, topRimY);
        ctx.lineTo(hw, shoulderY);
        ctx.lineTo(hw, botRimY - 4);
        ctx.lineTo(hw - 4, botRimY);
        ctx.lineTo(-hw + 4, botRimY);
        ctx.lineTo(-hw, botRimY - 4);
        ctx.lineTo(-hw, shoulderY);
        ctx.closePath();
      };
      ctx.save();
      traceCan();
      ctx.clip();

      // 真实金属各向异性多段柱面渐变（左暗反射 + 宽亮面 + 主漆面 + 暗影 + 右侧环境反光）
      const cg = ctx.createLinearGradient(-hw, 0, hw, 0);
      if (isSilver) {
        cg.addColorStop(0, '#475569'); cg.addColorStop(0.14, '#CBD5E1'); cg.addColorStop(0.28, '#FFFFFF');
        cg.addColorStop(0.46, '#94A3B8'); cg.addColorStop(0.76, '#64748B'); cg.addColorStop(0.90, '#CBD5E1'); cg.addColorStop(1, '#334155');
      } else if (tg.kind === 'tin_red') {
        cg.addColorStop(0, '#6A0F1A'); cg.addColorStop(0.14, '#DC2626'); cg.addColorStop(0.29, '#FF8B94');
        cg.addColorStop(0.44, '#D91C2E'); cg.addColorStop(0.78, '#991120'); cg.addColorStop(0.92, '#E04856'); cg.addColorStop(1, '#4C0810');
      } else {
        cg.addColorStop(0, '#0C3654'); cg.addColorStop(0.14, '#0284C7'); cg.addColorStop(0.29, '#7DD3FC');
        cg.addColorStop(0.44, '#0369A1'); cg.addColorStop(0.78, '#074870'); cg.addColorStop(0.92, '#38BDF8'); cg.addColorStop(1, '#08263D');
      }
      ctx.fillStyle = cg;
      ctx.fillRect(-hw - 2, topRimY - 2, tg.w + 4, tg.h + 4);

      // 顶部银色拉丝铝肩斜面
      const shG = ctx.createLinearGradient(-hw, topRimY, hw, shoulderY);
      shG.addColorStop(0, '#64748B'); shG.addColorStop(0.28, '#F8FAFC'); shG.addColorStop(0.65, '#CBD5E1'); shG.addColorStop(1, '#475569');
      ctx.fillStyle = shG;
      ctx.fillRect(-hw, topRimY, tg.w, shoulderY - topRimY);

      // 罐身精致原创视觉细节（绝不含任何第三方品牌名）
      if (isSilver) {
        // 复古白铁罐：5 道精致凹凸加强筋环纹
        for (let r = 0; r < 5; r++) {
          const ry = -20 + r * 11;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.24)'; ctx.fillRect(-hw, ry, tg.w, 2.2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'; ctx.fillRect(-hw, ry + 2.2, tg.w, 1.8);
        }
      } else {
        // 冰镇汽水铝罐：斜向动感银色飘带 + 气泡几何徽章
        ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
        ctx.beginPath();
        ctx.moveTo(-hw, -2); ctx.bezierCurveTo(-hw * 0.3, -14, hw * 0.3, 12, hw, -4);
        ctx.lineTo(hw, 6); ctx.bezierCurveTo(hw * 0.3, 22, -hw * 0.3, -4, -hw, 8);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.beginPath();
        ctx.moveTo(-hw, 11); ctx.bezierCurveTo(-hw * 0.3, -1, hw * 0.3, 25, hw, 9);
        ctx.lineTo(hw, 13); ctx.bezierCurveTo(hw * 0.3, 29, -hw * 0.3, 3, -hw, 15);
        ctx.closePath(); ctx.fill();
        // 冰镇冷露微水珠（带底阴影与白高光点，超逼真！）
        const drops = [[-14, -18, 2.1], [11, -12, 1.8], [-8, 18, 2.3], [14, 14, 1.9], [2, -22, 1.5], [-16, 4, 1.6], [8, 24, 2.0]];
        for (const [dx, dy, dr] of drops) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.26)'; ctx.beginPath(); ctx.arc(dx + 0.7, dy + 1.1, dr, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'; ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(dx - dr * 0.3, dy - dr * 0.3, dr * 0.42, 0, Math.PI * 2); ctx.fill();
        }
      }

      // 纵贯全罐的影棚柔和主高光条
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.fillRect(-hw + 11, shoulderY, 7, botRimY - shoulderY - 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fillRect(hw - 7, shoulderY, 3, botRimY - shoulderY - 3);
      ctx.restore();

      // 2. 顶部 3D 卷边银盖 + 真实金属拉环！
      const rimG = ctx.createLinearGradient(-hw, topRimY, hw, topRimY);
      rimG.addColorStop(0, '#94A3B8'); rimG.addColorStop(0.35, '#FFFFFF'); rimG.addColorStop(0.75, '#CBD5E1'); rimG.addColorStop(1, '#64748B');
      ctx.fillStyle = rimG;
      ctx.beginPath(); ctx.ellipse(0, topRimY, hw - 4, 5.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.48)'; ctx.lineWidth = 1.2; ctx.stroke();
      // 内凹铝盖盘与拉环扣
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath(); ctx.ellipse(0, topRimY + 0.5, hw - 8, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(3, topRimY + 0.2, 5.5, 2.0, 0, 0, Math.PI * 2); ctx.stroke();

      // 底部亮银收边环
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath(); ctx.roundRect(-hw + 3, botRimY - 2.5, tg.w - 6, 3.2, 1.5); ctx.fill();

      if (tg.dented) {
        // 钢珠/弹珠砸出的 3D 金属凹坑 + 周围折光皱痕！
        const dg = ctx.createRadialGradient(tg.dentX + 2.5, tg.dentY + 2.5, 1.5, tg.dentX, tg.dentY, 14);
        dg.addColorStop(0, 'rgba(10, 16, 28, 0.80)'); dg.addColorStop(0.62, 'rgba(15, 23, 42, 0.38)');
        dg.addColorStop(0.86, 'rgba(255,255,255,0.72)'); dg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(tg.dentX, tg.dentY, 14, 0, Math.PI * 2); ctx.fill();
      }

    } else if (tg.mat === 'ceramic') {
      // 写实手作陶罐 / 宋韵青瓷茶杯 / 白瓷手绘奶壶（含壶耳、釉面高光与胎足！）
      if (tg.kind === 'jug_white') {
        // 白瓷奶壶侧把手
        ctx.strokeStyle = '#E7DDD0'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(hw * 0.72, -4, 15, -Math.PI * 0.45, Math.PI * 0.48); ctx.stroke();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(hw * 0.72, -4, 15, -Math.PI * 0.42, Math.PI * 0.2); ctx.stroke();
      }
      ctx.save();
      ctx.beginPath();
      if (tg.kind === 'cup_celadon') {
        ctx.moveTo(-hw, -hh + 3); ctx.lineTo(hw, -hh + 3);
        ctx.quadraticCurveTo(hw * 0.94, hh - 4, hw * 0.62, hh);
        ctx.lineTo(-hw * 0.62, hh); ctx.quadraticCurveTo(-hw * 0.94, hh - 4, -hw, -hh + 3);
      } else {
        ctx.moveTo(-14, -hh + 2); ctx.lineTo(14, -hh + 2);
        ctx.bezierCurveTo(14, -hh + 20, hw * 1.15, -hh + 28, hw * 0.95, 6);
        ctx.quadraticCurveTo(hw * 0.85, hh, hw * 0.55, hh);
        ctx.lineTo(-hw * 0.55, hh); ctx.quadraticCurveTo(-hw * 0.85, hh, -hw * 0.95, 6);
        ctx.bezierCurveTo(-hw * 1.15, -hh + 28, -14, -hh + 20, -14, -hh + 2);
      }
      ctx.closePath();
      const cg = ctx.createLinearGradient(-hw, 0, hw, 0);
      cg.addColorStop(0, 'rgba(35,20,12,0.45)'); cg.addColorStop(0.15, tg.col); cg.addColorStop(0.34, tg.rim);
      cg.addColorStop(0.76, tg.col); cg.addColorStop(1, 'rgba(30, 18, 10, 0.60)');
      ctx.fillStyle = cg; ctx.fill();
      ctx.clip();
      if (tg.kind === 'vase_terra') {
        // 红陶手工拉坯细弦纹与素白几何带
        ctx.fillStyle = 'rgba(255, 240, 220, 0.48)'; ctx.fillRect(-hw, -8, tg.w, 6);
        ctx.fillStyle = 'rgba(80, 28, 12, 0.32)'; ctx.fillRect(-hw, 2, tg.w, 3);
      } else {
        // 瓷器温润垂直釉面窗光
        ctx.fillStyle = 'rgba(255,255,255,0.48)';
        ctx.beginPath(); ctx.ellipse(-hw * 0.34, 0, 5.5, hh * 0.58, -0.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // 器口卷边
      ctx.fillStyle = tg.rim;
      ctx.beginPath(); ctx.ellipse(0, -hh + 3, tg.kind === 'cup_celadon' ? hw : 14.5, 3.6, 0, 0, Math.PI * 2); ctx.fill();

    } else if (tg.mat === 'bulb') {
      // 写实爱迪生复古钨丝灯泡（梨形玻璃泡 + 发光灯丝暖晕 + 黄铜 E27 螺旋灯口！）
      const isNeon = tg.kind === 'bulb_neon';
      // 柔和辉光
      const aura = ctx.createRadialGradient(0, -16, 4, 0, -16, hw * 1.4);
      aura.addColorStop(0, isNeon ? 'rgba(232,121,249,0.42)' : 'rgba(254,240,138,0.52)');
      aura.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, -16, hw * 1.4, 0, Math.PI * 2); ctx.fill();

      // 梨形玻壳轮廓
      const traceBulb = () => {
        ctx.beginPath();
        ctx.arc(0, -16, hw * 0.92, Math.PI * 0.80, Math.PI * 0.20, false);
        ctx.quadraticCurveTo(15, 6, 12, 14);
        ctx.lineTo(-12, 14);
        ctx.quadraticCurveTo(-15, 6, -hw * 0.92 * Math.cos(Math.PI * 0.20), -16 + hw * 0.92 * Math.sin(Math.PI * 0.20));
        ctx.closePath();
      };
      const bg = ctx.createRadialGradient(-9, -22, 3, 0, -14, hw * 1.15);
      bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(0.42, tg.col); bg.addColorStop(0.88, 'rgba(255,255,255,0.68)'); bg.addColorStop(1, 'rgba(180,195,215,0.55)');
      ctx.fillStyle = bg; ctx.globalAlpha = 0.88; traceBulb(); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 1.5; traceBulb(); ctx.stroke();
      // 内部玻璃芯柱与发光螺旋钨丝
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -6); ctx.stroke();
      ctx.strokeStyle = isNeon ? '#D946EF' : '#F59E0B'; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(-6, -15); ctx.quadraticCurveTo(-3, -24, 0, -17); ctx.quadraticCurveTo(3, -24, 6, -15); ctx.lineTo(6, 8); ctx.stroke();
      // 弯曲窗光反光
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.ellipse(-10, -24, 5, 9, 0.45, 0, Math.PI * 2); ctx.fill();
      // 黄铜 E27 螺纹金属灯口 + 黑色绝缘底触点
      const sg = ctx.createLinearGradient(-12, 0, 12, 0);
      sg.addColorStop(0, '#854D0E'); sg.addColorStop(0.35, '#FDE047'); sg.addColorStop(0.7, '#CA8A04'); sg.addColorStop(1, '#713F12');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.roundRect(-12, 13, 24, 20, [2, 2, 5, 5]); ctx.fill();
      ctx.strokeStyle = 'rgba(66,32,6,0.42)'; ctx.lineWidth = 1.3;
      [18, 23, 28].forEach(ry => { ctx.beginPath(); ctx.moveTo(-11.5, ry); ctx.lineTo(11.5, ry + 1.5); ctx.stroke(); });
      ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.ellipse(0, 34, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawAmmoBall(ctx, x, y, r, ammoId, swirl) {
    ctx.save();
    if (ammoId === 'steel') {
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 1.5, x, y, r);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.25, '#E2E8F0'); g.addColorStop(0.60, '#64748B'); g.addColorStop(0.88, '#1E293B'); g.addColorStop(1, '#94A3B8');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    } else {
      const sw = swirl || MARBLE_SWIRLS[0];
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1.5, x, y, r);
      g.addColorStop(0, sw[2]); g.addColorStop(0.45, sw[0]); g.addColorStop(1, sw[1]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      // 猫眼玻璃弹珠内部彩带旋纹
      ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - r * 0.55, y + r * 0.25); ctx.quadraticCurveTo(x, y - r * 0.3, x + r * 0.55, y - r * 0.15); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.32, y - r * 0.34, r * 0.28, r * 0.16, -0.55, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function draw(ctx) {
    const sy = shelfY();
    const fp = forkPos();

    // 0. 柔和暖光靶场墙面背景（与全馆暖米影棚美学高度统一，告别单调白底）
    ctx.save();
    const wallG = ctx.createLinearGradient(0, 0, 0, H);
    wallG.addColorStop(0, '#FAF4EB'); wallG.addColorStop(0.52, '#F3E9DA'); wallG.addColorStop(1, '#E9DAC6');
    ctx.fillStyle = wallG; ctx.fillRect(0, -24, W, H + 104);
    const sunG = ctx.createRadialGradient(cx, sy - 60, 18, cx, sy - 40, 230);
    sunG.addColorStop(0, 'rgba(255, 252, 245, 0.72)'); sunG.addColorStop(1, 'rgba(255, 252, 245, 0)');
    ctx.fillStyle = sunG; ctx.fillRect(0, -24, W, H + 104);
    // 背景隐约护墙板纵线
    ctx.strokeStyle = 'rgba(165, 136, 106, 0.08)'; ctx.lineWidth = 1;
    for (let wx = 32; wx < W; wx += 48) { ctx.beginPath(); ctx.moveTo(wx, 0); ctx.lineTo(wx, H); ctx.stroke(); }
    ctx.restore();

    // 1. 3D 立体厚实橡木靶台 + 两侧锻铁角撑托架（带真实台面透视与天然木纹！）
    ctx.save();
    // 两侧黑色锻铁 L 型托架
    [54, W - 54].forEach(bx => {
      ctx.fillStyle = 'rgba(55, 36, 20, 0.16)';
      ctx.beginPath(); ctx.roundRect(bx - 5, sy + 20, 14, 42, 4); ctx.fill();
      const ironG = ctx.createLinearGradient(bx - 7, 0, bx + 7, 0);
      ironG.addColorStop(0, '#1E293B'); ironG.addColorStop(0.45, '#475569'); ironG.addColorStop(1, '#0F172A');
      ctx.fillStyle = ironG;
      ctx.beginPath(); ctx.roundRect(bx - 7, sy + 16, 14, 42, 4); ctx.fill();
      // 斜撑杆 + 黄铜螺钉
      ctx.fillStyle = '#EAB308';
      ctx.beginPath(); ctx.arc(bx, sy + 30, 2.3, 0, Math.PI * 2); ctx.arc(bx, sy + 48, 2.3, 0, Math.PI * 2); ctx.fill();
    });

    // 靶台墙面下投影
    const sSh = ctx.createLinearGradient(0, sy + 20, 0, sy + 48);
    sSh.addColorStop(0, 'rgba(65, 42, 22, 0.24)'); sSh.addColorStop(1, 'rgba(65, 42, 22, 0)');
    ctx.fillStyle = sSh;
    ctx.beginPath(); ctx.roundRect(22, sy + 18, W - 44, 28, 8); ctx.fill();

    // 3D 透视上台面（承托瓶罐底面）
    const topDeckG = ctx.createLinearGradient(0, sy - 14, 0, sy + 4);
    topDeckG.addColorStop(0, '#CE9E6C'); topDeckG.addColorStop(1, '#E8C49A');
    ctx.fillStyle = topDeckG;
    ctx.beginPath();
    ctx.moveTo(28, sy - 12); ctx.lineTo(W - 28, sy - 12);
    ctx.lineTo(W - 16, sy + 3); ctx.lineTo(16, sy + 3);
    ctx.closePath(); ctx.fill();

    // 前立面厚橡木板（带自然木纹线与倒角高光）
    const sg = ctx.createLinearGradient(0, sy + 2, 0, sy + 25);
    sg.addColorStop(0, '#D4A16D'); sg.addColorStop(0.25, '#B77F4B'); sg.addColorStop(0.85, '#8A572C'); sg.addColorStop(1, '#663D1C');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.roundRect(16, sy + 2, W - 32, 22, [3, 3, 7, 7]); ctx.fill();
    ctx.strokeStyle = 'rgba(72, 40, 14, 0.22)'; ctx.lineWidth = 1;
    [sy + 8, sy + 14, sy + 19].forEach((ly, idx) => {
      ctx.beginPath(); ctx.moveTo(24, ly); ctx.quadraticCurveTo(cx + (idx - 1) * 40, ly + (idx % 2 ? 2 : -2), W - 24, ly); ctx.stroke();
    });
    ctx.fillStyle = 'rgba(255, 248, 232, 0.55)'; ctx.fillRect(18, sy + 2, W - 36, 2);
    ctx.restore();

    // 2. 落定在靶台上的彩沙堆与果汁水渍
    for (const pd of puddles) {
      ctx.save(); ctx.globalAlpha = 0.52; ctx.fillStyle = pd.col;
      ctx.beginPath(); ctx.ellipse(pd.x, pd.y, pd.w * 0.5, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    for (const s of settledSand) {
      ctx.fillStyle = s.col; ctx.beginPath(); ctx.arc(s.x, s.y, s.sz * 0.65, 0, Math.PI * 2); ctx.fill();
    }

    // 3. 靶台上的 3 个目标（含被击飞旋转的锡罐）
    for (const tg of targets) drawTarget(ctx, tg);

    // 4. 陶土粉尘、飞散彩沙、弹性水宝宝、飞溅汁液、玻璃/陶瓷碎片
    for (const d of dust) {
      ctx.save(); ctx.globalAlpha = Math.max(0, d.life * 0.38);
      const dg = ctx.createRadialGradient(d.x, d.y, 2, d.x, d.y, d.r);
      dg.addColorStop(0, d.col); dg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    for (const sp of sandParticles) {
      ctx.fillStyle = sp.col; ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.sz * 0.65, 0, Math.PI * 2); ctx.fill();
    }
    for (const b of beads) {
      ctx.save(); ctx.globalAlpha = Math.min(1, b.life);
      const g = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 1, b.x, b.y, b.r);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.38, b.col); g.addColorStop(1, b.col);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    for (const sp of splashes) {
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, sp.life));
      ctx.fillStyle = sp.col; ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    for (const s of shards) {
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, s.life));
      ctx.translate(s.x, s.y); ctx.rotate(s.rot);
      ctx.fillStyle = s.col;
      ctx.beginPath(); ctx.moveTo(0, -s.sz); ctx.lineTo(s.sz * 0.72, -s.sz * 0.1); ctx.lineTo(s.sz * 0.35, s.sz * 0.8); ctx.lineTo(-s.sz * 0.65, s.sz * 0.25); ctx.closePath(); ctx.fill();
      if (!s.ceramic) { ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 0.9; ctx.stroke(); }
      ctx.restore();
    }
    for (const hr of hitRings) {
      ctx.save(); ctx.globalAlpha = Math.max(0, hr.life * 0.8);
      ctx.strokeStyle = hr.col; ctx.lineWidth = 3 * hr.life;
      ctx.beginPath(); ctx.arc(hr.x, hr.y, hr.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }

    // 5. 飞行中的弹珠/钢珠 + 运动拖尾
    for (const p of projectiles) {
      if (p.trail.length > 1) {
        ctx.save(); ctx.strokeStyle = p.ammo === 'steel' ? 'rgba(148,163,184,0.45)' : 'rgba(56,189,248,0.45)';
        ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); p.trail.forEach(([tx, ty], i) => i === 0 ? ctx.moveTo(tx, ty) : ctx.lineTo(tx, ty)); ctx.stroke(); ctx.restore();
      }
      drawAmmoBall(ctx, p.x, p.y, p.r, p.ammo, p.swirl);
    }

    // 6. 拉弓虚线抛物线瞄准轨道！
    const leftFork = { x: fp.x - 42, y: fp.y - 34 };
    const rightFork = { x: fp.x + 42, y: fp.y - 34 };
    const pouchX = pulling ? pullX : fp.x;
    const pouchY = pulling ? pullY : fp.y - 14 - Math.sin(bandRecoil * Math.PI) * 18;
    const stretch = Math.min(1, Math.hypot(pouchX - fp.x, pouchY - (fp.y - 14)) / 108);
    const bandW = 7.2 - stretch * 2.4;

    if (pulling) {
      const dx = fp.x - pullX, dy = (fp.y - 10) - pullY;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        const gain = A().id === 'steel' ? 0.255 : 0.235;
        let simX = pullX, simY = pullY, simVx = dx * gain, simVy = dy * gain;
        ctx.save();
        for (let step = 0; step < 18; step++) {
          simX += simVx; simY += simVy; simVy += 0.14;
          if (step % 2 === 0) {
            ctx.fillStyle = `rgba(255, 77, 123, ${0.88 - step * 0.04})`;
            ctx.beginPath(); ctx.arc(simX, simY, Math.max(2, 4.6 - step * 0.14), 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.restore();
      }
    }

    // 7. 精雕人体工学胡桃木弹弓 + 黄铜精密夹片 + 双股高弹扁皮筋 + 明线缝制真皮弹兜！
    ctx.save();
    // 弹弓整体桌面落地柔影
    ctx.fillStyle = 'rgba(65, 42, 22, 0.15)';
    ctx.beginPath(); ctx.ellipse(fp.x + 6, fp.y + 62, 34, 9, 0, 0, Math.PI * 2); ctx.fill();

    // 7A. 左侧后皮筋（拉紧时变细泛半透金光）
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#B45309'; ctx.lineWidth = bandW + 1.4;
    ctx.beginPath(); ctx.moveTo(leftFork.x, leftFork.y); ctx.lineTo(pouchX - 11, pouchY + 2); ctx.stroke();
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = bandW;
    ctx.beginPath(); ctx.moveTo(leftFork.x, leftFork.y); ctx.lineTo(pouchX - 11, pouchY + 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(254, 249, 195, 0.72)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(leftFork.x, leftFork.y - 1.5); ctx.lineTo(pouchX - 11, pouchY); ctx.stroke();

    // 7B. 装填在弹兜里的玻璃弹珠 / 镜面钢珠
    drawAmmoBall(ctx, pouchX, pouchY, A().r, A().id, MARBLE_SWIRLS[marbleColorIdx % MARBLE_SWIRLS.length]);

    // 7C. 缝线植鞣真皮弹兜（两侧打孔绑结 + 米白马鞍明线）
    ctx.save();
    ctx.translate(pouchX, pouchY + 5);
    const pG = ctx.createLinearGradient(-18, -8, 18, 10);
    pG.addColorStop(0, '#8A522C'); pG.addColorStop(0.5, '#5C3317'); pG.addColorStop(1, '#3A1E0C');
    ctx.fillStyle = pG;
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#A87043'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 236, 204, 0.62)'; ctx.lineWidth = 1; ctx.setLineDash([2.5, 2.5]);
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 6.2, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 7D. 右侧前皮筋
    ctx.strokeStyle = '#92400E'; ctx.lineWidth = bandW + 1.4;
    ctx.beginPath(); ctx.moveTo(rightFork.x, rightFork.y); ctx.lineTo(pouchX + 11, pouchY + 2); ctx.stroke();
    ctx.strokeStyle = '#D97706'; ctx.lineWidth = bandW;
    ctx.beginPath(); ctx.moveTo(rightFork.x, rightFork.y); ctx.lineTo(pouchX + 11, pouchY + 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(rightFork.x, rightFork.y - 1.5); ctx.lineTo(pouchX + 11, pouchY); ctx.stroke();

    // 7E. 3D 精雕人体工学胡桃木弹弓身（饱满叉臂 + 掌托指槽 + 缠皮握把 + 真实木纹！）
    const traceSlingshot = () => {
      ctx.beginPath();
      // 从底部握柄中点逆时针勾勒立体轮廓
      ctx.moveTo(fp.x - 11, fp.y + 58);
      ctx.bezierCurveTo(fp.x - 15, fp.y + 42, fp.x - 12, fp.y + 24, fp.x - 16, fp.y + 12);
      ctx.bezierCurveTo(fp.x - 24, fp.y - 4, leftFork.x - 10, leftFork.y + 14, leftFork.x - 9, leftFork.y - 4);
      ctx.quadraticCurveTo(leftFork.x, leftFork.y - 11, leftFork.x + 9, leftFork.y - 4);
      ctx.bezierCurveTo(leftFork.x + 12, leftFork.y + 12, fp.x - 14, fp.y + 2, fp.x, fp.y + 2);
      ctx.bezierCurveTo(fp.x + 14, fp.y + 2, rightFork.x - 12, rightFork.y + 12, rightFork.x - 9, rightFork.y - 4);
      ctx.quadraticCurveTo(rightFork.x, rightFork.y - 11, rightFork.x + 9, rightFork.y - 4);
      ctx.bezierCurveTo(rightFork.x + 10, rightFork.y + 14, fp.x + 24, fp.y - 4, fp.x + 16, fp.y + 12);
      ctx.bezierCurveTo(fp.x + 12, fp.y + 24, fp.x + 15, fp.y + 42, fp.x + 11, fp.y + 58);
      ctx.quadraticCurveTo(fp.x, fp.y + 65, fp.x - 11, fp.y + 58);
      ctx.closePath();
    };
    ctx.save();
    ctx.shadowColor = 'rgba(42, 22, 10, 0.28)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
    const wg = ctx.createLinearGradient(fp.x - 46, fp.y - 36, fp.x + 46, fp.y + 56);
    wg.addColorStop(0, '#B87846'); wg.addColorStop(0.28, '#8E5329'); wg.addColorStop(0.55, '#6B3A18'); wg.addColorStop(0.85, '#4A260E'); wg.addColorStop(1, '#2E1607');
    ctx.fillStyle = wg;
    traceSlingshot();
    ctx.fill();
    ctx.shadowBlur = 0;

    // 裁剪内部绘制胡桃木木纹、高光脊线、防滑真皮缠绳与金属装饰钉
    ctx.clip();
    ctx.strokeStyle = 'rgba(35, 14, 4, 0.26)'; ctx.lineWidth = 1.2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(fp.x + i * 4, fp.y + 64);
      ctx.bezierCurveTo(fp.x + i * 5, fp.y + 20, fp.x + i * 10, fp.y - 4, fp.x + i * 15, fp.y - 42);
      ctx.stroke();
    }
    // 左侧立体受光木脊高光
    ctx.strokeStyle = 'rgba(255, 228, 190, 0.34)'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(fp.x - 8, fp.y + 54);
    ctx.bezierCurveTo(fp.x - 12, fp.y + 18, leftFork.x - 6, leftFork.y + 14, leftFork.x - 4, leftFork.y - 2);
    ctx.stroke();
    // 握柄中段手工缠绕防滑棕皮带
    for (let wy = fp.y + 20; wy <= fp.y + 46; wy += 6.5) {
      ctx.fillStyle = 'rgba(38, 20, 10, 0.52)';
      ctx.fillRect(fp.x - 16, wy, 32, 4.2);
      ctx.fillStyle = 'rgba(210, 152, 98, 0.28)';
      ctx.fillRect(fp.x - 16, wy, 32, 1.3);
    }
    ctx.restore();

    // 弹弓外缘柔和轮廓光
    ctx.strokeStyle = 'rgba(42, 20, 8, 0.35)'; ctx.lineWidth = 1.2;
    traceSlingshot(); ctx.stroke();

    // 弓叉中心黄铜徽章铆钉
    ctx.fillStyle = '#F5D061';
    ctx.beginPath(); ctx.arc(fp.x, fp.y + 10, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#92400E'; ctx.lineWidth = 1; ctx.stroke();

    // 双弓尖精密 CNC 拉丝黄铜皮筋压片 + 六角螺丝！
    [leftFork, rightFork].forEach(fk => {
      const clampG = ctx.createLinearGradient(fk.x - 10, fk.y - 6, fk.x + 10, fk.y + 6);
      clampG.addColorStop(0, '#92400E'); clampG.addColorStop(0.35, '#FEF08A'); clampG.addColorStop(0.65, '#D97706'); clampG.addColorStop(1, '#78350F');
      ctx.fillStyle = clampG;
      ctx.beginPath(); ctx.roundRect(fk.x - 10, fk.y - 5.5, 20, 10, 3.5); ctx.fill();
      ctx.strokeStyle = 'rgba(66, 32, 6, 0.45)'; ctx.lineWidth = 1; ctx.stroke();
      // 中央钢色内六角紧固螺钉
      ctx.fillStyle = '#E2E8F0'; ctx.beginPath(); ctx.arc(fk.x, fk.y - 0.5, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.arc(fk.x, fk.y - 0.5, 1.0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    if (flashAnim > 0) {
      ctx.save(); ctx.fillStyle = `rgba(255, 252, 230, ${flashAnim * 0.45})`; ctx.fillRect(0, -24, W, H + 104); ctx.restore();
    }
  }

  function onExit() {
    clearTimeout(autoReloadT);
    autoReloadT = null;
    pulling = false;
  }

  return {
    id: 'slingshot', name: '弹弓打瓶子', MODES,
    get hint() { return M().hint; },
    init(h) { host = h; spawnShelf(); },
    onExit,
    setMode(id) { const idx = MODES.findIndex(m => m.id === id); if (idx >= 0) { modeIdx = idx; spawnShelf(); } },
    resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
  };
})();
