/* 玩法 4 · 气球爆裂三重奏 V2（巨型黄气球爆裂 / 满水爆裂大水球 / 气球水宝宝）
 * - 🎈 巨型气球 (`giant`)：亮黄巨型乳胶气球（可切换 5 色），狂打气膨胀至极限或一针扎爆，冲击波白闪 + 乳胶撕裂 + 满屏彩带亮片！
 * - 💧 满水大水球 (`waterball`)：沉甸甸水滴状水球，手指揉晃可见真实水波晃荡，一针扎破炸出 360° 透明水花皇冠、满屏飞溅水珠与涟漪！
 * - 🫧 气球水宝宝 (`beads`)：68 颗透亮水宝宝装满气球，打气绷紧扎爆后全屏弹跳、逐颗捏爆！
 */
const ToyBalloon = (() => {
  const MODES = [
    { id: 'giant', name: '🎈 巨型黄气球', hint: '先疯狂打气吹到超大，再一针扎爆炸出漫天彩带！' },
    { id: 'waterball', name: '💧 满水大水球', hint: '先揉晃看水波荡漾，再一针扎破炸满屏清凉水花！' },
    { id: 'beads', name: '🫧 气球水宝宝', hint: '选颜色点击「加珠」往气球里自由加满混色水宝宝，再一针扎爆！' },
  ];

  // 5 套截然不同、高辨识度宝石果冻水宝宝专属色系（彻底告别换色雷同！）
  const RAINBOW_BEADS = [
    { hi: '#FF9EC4', mid: '#FF2E7E', deep: '#B80B52', glow: '#FFB8D6' }, // 玫红宝石
    { hi: '#FFC46B', mid: '#FF6B00', deep: '#BD3F00', glow: '#FFE0A3' }, // 鲜亮柑橘
    { hi: '#FFF38A', mid: '#FFD000', deep: '#C78D00', glow: '#FFF9B8' }, // 阳光柠檬
    { hi: '#8CFFB8', mid: '#00DC72', deep: '#008F48', glow: '#C4FFE0' }, // 翡翠薄荷
    { hi: '#8CEBFF', mid: '#00C2FF', deep: '#0073BA', glow: '#C8F6FF' }, // 电光冰蓝
    { hi: '#D4A5FF', mid: '#9B4DFF', deep: '#5B18BD', glow: '#EAD4FF' }, // 梦幻葡萄
    { hi: '#FF8FA3', mid: '#FF3B5C', deep: '#B30F32', glow: '#FFC2CE' }, // 鲜草莓红
    { hi: '#8CFCE8', mid: '#00E5C3', deep: '#008F7A', glow: '#C4FFF5' }, // 晶透青提
  ];
  const PINK_BEADS = [
    { hi: '#FFD1E6', mid: '#FF4D94', deep: '#B80F56', glow: '#FFE3F0' }, // 草莓蜜粉
    { hi: '#FFE0EC', mid: '#FF85B3', deep: '#D13470', glow: '#FFF0F6' }, // 樱花奶冻
    { hi: '#FFC2C7', mid: '#FF2E54', deep: '#A80A2B', glow: '#FFDCE0' }, // 覆盆子红
    { hi: '#FFE4D1', mid: '#FF9E80', deep: '#C95434', glow: '#FFF2E8' }, // 蜜桃香槟
    { hi: '#FFF5F8', mid: '#FFC4DC', deep: '#D97BA2', glow: '#FFFFFF' }, // 珍珠白粉
  ];
  const BLUE_BEADS = [
    { hi: '#D4F7FF', mid: '#00C2FF', deep: '#006BB8', glow: '#EBFCFF' }, // 极地冰蓝
    { hi: '#B8E8FF', mid: '#0284C7', deep: '#03447A', glow: '#DCF4FF' }, // 深海蓝宝石
    { hi: '#C4FFF7', mid: '#06D6D6', deep: '#047B85', glow: '#E6FFFC' }, // 冰川青晶
    { hi: '#E6F5FF', mid: '#7DD3FC', deep: '#2884BA', glow: '#FFFFFF' }, // 透明霜冰
    { hi: '#C7D2FE', mid: '#3B82F6', deep: '#1D4ED8', glow: '#E0E7FF' }, // 钴蓝琉璃
  ];
  const GREEN_BEADS = [
    { hi: '#DCFFCC', mid: '#22C55E', deep: '#127A38', glow: '#F0FFE8' }, // 晴王青提
    { hi: '#B8FFE0', mid: '#10B981', deep: '#046E4B', glow: '#E0FFF2' }, // 翡翠祖母绿
    { hi: '#ECFFB8', mid: '#84CC16', deep: '#4D7C0F', glow: '#F7FFE0' }, // 青柠气泡
    { hi: '#C4FFF2', mid: '#14B8A6', deep: '#0D7368', glow: '#E6FFFA' }, // 薄荷晶露
    { hi: '#F2FFE6', mid: '#A3E635', deep: '#5C8F12', glow: '#FFFFFF' }, // 玉露浅青
  ];
  const PURPLE_BEADS = [
    { hi: '#F0D6FF', mid: '#A855F7', deep: '#631BB0', glow: '#F8EBFF' }, // 极光紫晶
    { hi: '#E2C4FF', mid: '#7C3AED', deep: '#431496', glow: '#F2E6FF' }, // 星空深紫
    { hi: '#FFD1F6', mid: '#EC4899', deep: '#9D175B', glow: '#FFE8FA' }, // 霓虹电光玫
    { hi: '#DCD6FF', mid: '#6366F1', deep: '#312E81', glow: '#EEF0FF' }, // 幻彩靛蓝
    { hi: '#F7E8FF', mid: '#D8B4FE', deep: '#8B5CF6', glow: '#FFFFFF' }, // 星尘浅紫
  ];

  const COLORS = [
    { name: '炫彩', swatch: 'linear-gradient(135deg,#FF2E7E,#FFD000,#00C2FF)',
      stageA: '#FFFDF8', stageB: '#F5EDE4',
      bodyA: '#FFF380', bodyB: '#FFD000', rim: '#D99600', knot: '#E09D00',
      waterTop: 'rgba(130, 232, 255, 0.56)', waterMid: 'rgba(26, 184, 245, 0.72)', waterDeep: 'rgba(8, 122, 212, 0.84)',
      caustic: 'rgba(255, 198, 70, 0.44)', latex: 'rgba(255, 255, 255, 0.14)', latexRim: 'rgba(255, 230, 140, 0.72)',
      pinCol: '#FF3B6B', accent: '#FF6B00', deco: 'rainbow', beads: RAINBOW_BEADS },
    { name: '莓果粉', swatch: '#FF4D94',
      stageA: '#FFF5F9', stageB: '#FCE2EC',
      bodyA: '#FFC2DC', bodyB: '#FF4D94', rim: '#C81D63', knot: '#DB2777',
      waterTop: 'rgba(255, 190, 222, 0.54)', waterMid: 'rgba(255, 92, 162, 0.72)', waterDeep: 'rgba(208, 32, 108, 0.84)',
      caustic: 'rgba(255, 105, 175, 0.48)', latex: 'rgba(255, 175, 214, 0.24)', latexRim: 'rgba(255, 105, 170, 0.82)',
      pinCol: '#E11D48', accent: '#EC4899', deco: 'heart', beads: PINK_BEADS },
    { name: '冰川蓝', swatch: '#0EA5E9',
      stageA: '#F2FAFF', stageB: '#D9F0FC',
      bodyA: '#A8ECFF', bodyB: '#0EA5E9', rim: '#0369A1', knot: '#0284C7',
      waterTop: 'rgba(156, 240, 255, 0.56)', waterMid: 'rgba(20, 192, 250, 0.72)', waterDeep: 'rgba(6, 124, 210, 0.86)',
      caustic: 'rgba(56, 212, 255, 0.52)', latex: 'rgba(165, 232, 255, 0.24)', latexRim: 'rgba(56, 196, 252, 0.82)',
      pinCol: '#0284C7', accent: '#0EA5E9', deco: 'frost', beads: BLUE_BEADS },
    { name: '青提绿', swatch: '#10B981',
      stageA: '#F3FDF7', stageB: '#D9F7E6',
      bodyA: '#A8F8C6', bodyB: '#10B981', rim: '#047857', knot: '#059669',
      waterTop: 'rgba(152, 252, 214, 0.54)', waterMid: 'rgba(20, 214, 152, 0.72)', waterDeep: 'rgba(5, 138, 96, 0.84)',
      caustic: 'rgba(42, 224, 148, 0.48)', latex: 'rgba(170, 250, 210, 0.24)', latexRim: 'rgba(34, 197, 134, 0.82)',
      pinCol: '#059669', accent: '#10B981', deco: 'dew', beads: GREEN_BEADS },
    { name: '极光紫', swatch: '#9333EA',
      stageA: '#F7F2FF', stageB: '#E7D8FC',
      bodyA: '#E0C0FF', bodyB: '#9333EA', rim: '#6B21A8', knot: '#7E22CE',
      waterTop: 'rgba(214, 184, 255, 0.54)', waterMid: 'rgba(158, 92, 252, 0.72)', waterDeep: 'rgba(98, 36, 206, 0.86)',
      caustic: 'rgba(178, 108, 255, 0.50)', latex: 'rgba(206, 168, 255, 0.26)', latexRim: 'rgba(168, 85, 247, 0.84)',
      pinCol: '#7E22CE', accent: '#9333EA', deco: 'star', beads: PURPLE_BEADS },
  ];

  // 水球内部漂浮微气泡（增强真实清透水感）
  const WATER_BUBBLES = Array.from({ length: 14 }, (_, i) => ({
    ux: ((i * 37) % 100) / 100 - 0.5,
    uy: ((i * 53) % 100) / 100,
    r: 2.2 + (i % 4) * 1.45,
    spd: 0.16 + (i % 5) * 0.05,
    ph: i * 1.3,
  }));

  let W = 390, H = 540, cx = 195, cy = 256, baseR = 116;
  let modeIdx = 0; // 0=giant, 1=waterball, 2=beads
  let colorIdx = 0;
  let tool = 'needle'; // 'squish' | 'needle'
  let intact = true, inflate = 1.0, popCount = 0;
  let wobX = 0, wobY = 0, wobVx = 0, wobVy = 0, scaleY = 1, scaleVy = 0;
  let sloshPhase = 0, sloshAmp = 0.25;
  let flashAnim = 0, shockR = 0, shockLife = 0, pourAnim = 0;
  const MAX_BEADS = 160;
  let beads = [], shreds = [], confetti = [], waterDrops = [], waterPools = [], ripples = [];
  let pointer = null;
  let host = null;

  const M = () => MODES[modeIdx];
  const C = () => COLORS[colorIdx];

  function spawnBalloon() {
    intact = true;
    inflate = M().id === 'giant' ? 1.12 : 1.0;
    wobX = 0; wobY = 0; wobVx = 0; wobVy = 0;
    scaleY = M().id === 'waterball' ? 1.02 : 1.0;
    scaleVy = 0; sloshAmp = 0.3;
    flashAnim = 0; shockLife = 0;
    shreds = []; confetti = []; waterDrops = []; waterPools = []; ripples = [];
    beads = [];

    if (M().id === 'beads') {
      const cols = C().beads;
      for (let i = 0; i < 48; i++) {
        const a = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.random()) * (baseR * 0.72);
        const r = 8.6 + Math.random() * 4.6;
        const pal = cols[i % cols.length];
        beads.push({
          x: cx + Math.cos(a) * rr, y: cy + baseR * 0.14 + Math.sin(a) * rr * 0.8,
          vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4,
          r, pal, col: pal.mid, popped: false, popAnim: 0,
        });
      }
    }
  }

  function addMoreBeads(count = 16) {
    if (!intact || M().id !== 'beads') return;
    const cols = C().beads;
    const R = baseR * inflate;
    const room = MAX_BEADS - beads.length;
    if (room <= 0) {
      host.toast('水宝宝塞得满满当当撑爆啦!! 💥');
      popBalloon(cx, cy);
      return;
    }
    const n = Math.min(count, room);
    for (let i = 0; i < n; i++) {
      const pal = cols[i % cols.length];
      const r = 8.4 + Math.random() * 4.4;
      beads.push({
        x: cx + wobX + (Math.random() - 0.5) * (R * 0.42),
        y: cy + wobY - R * 0.78 - Math.random() * 18,
        vx: (Math.random() - 0.5) * 2.8,
        vy: 1.8 + Math.random() * 3.2,
        r, pal, col: pal.mid, popped: false, popAnim: 0,
      });
    }
    // 随装入水宝宝增多，气球饱满膨胀、微晃并响起清脆连串落珠声！
    inflate = Math.min(1.38, 1.0 + Math.max(0, (beads.length - 48) / (MAX_BEADS - 48)) * 0.36);
    scaleVy += 0.14;
    pourAnim = 1;
    for (let k = 0; k < 4; k++) {
      addTimer(() => ASMR.beadBounce(0.95 + Math.random() * 0.4, (Math.random() - 0.5) * 0.35), k * 42);
    }
    host.addScore(4, cx, cy - R - 10, `+${n} 颗${C().name}水宝宝! 🫧`, C().accent);
    host.toast(`倒入 +${n} 颗「${C().name}」水宝宝（共 ${beads.length}/${MAX_BEADS} 颗）`);
    if (beads.length >= MAX_BEADS) {
      host.toast(`塞满 ${MAX_BEADS} 颗啦！再加就要撑爆了，快扎针吧 📍`);
    }
    host.refreshUI();
  }

  function popBalloon(px, py) {
    if (!intact) return;
    intact = false;
    popCount++;
    const pan = Math.max(-0.7, Math.min(0.7, (px / W) * 2 - 1));
    const m = M(), c = C();
    const R = baseR * inflate;

    flashAnim = 1;
    shockR = R * 0.35;
    shockLife = 1;

    // 乳胶碎片四溅（巨型气球碎片更大更夸张！）
    const shredN = m.id === 'giant' ? 28 : 18;
    for (let i = 0; i < shredN; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (m.id === 'giant' ? 5.5 : 4.2) + Math.random() * 9.0;
      shreds.push({
        x: cx + Math.cos(a) * R * 0.65, y: cy + Math.sin(a) * R * 0.65,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 3.2,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35,
        w: (m.id === 'giant' ? 18 : 13) + Math.random() * 16,
        h: 6 + Math.random() * 7,
        col: i % 3 === 0 ? c.bodyA : c.bodyB,
        life: 1,
      });
    }

    if (m.id === 'giant') {
      ASMR.balloonPop(pan);
      host.shake(9.5);
      host.addScore(22, px, py - 26, '巨球 BOOM!! 🎈', c.rim);
      // 95 片缤纷彩带 + 闪亮彩珠喷涌满屏！
      const pal = ['#FF4D7B', '#FFD000', '#00D4FF', '#34D399', '#A855F7', '#FF7A00', '#FFFFFF'];
      for (let i = 0; i < 95; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 3.5 + Math.random() * 11.5;
        confetti.push({
          x: cx + (Math.random() - 0.5) * R * 0.7,
          y: cy + (Math.random() - 0.5) * R * 0.7,
          vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 4.2,
          rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.28,
          w: 7 + Math.random() * 9, h: 4 + Math.random() * 5,
          round: i % 4 === 0,
          col: pal[i % pal.length],
          life: 1.6 + Math.random() * 0.7,
        });
      }
      host.toast('💥 巨型气球炸裂！点「下一个巨球」继续连扎！');
    } else if (m.id === 'waterball') {
      ASMR.waterBalloonPop(pan);
      host.shake(7.2);
      host.addScore(20, px, py - 26, '哗啦炸水花! 💧', '#0EA5E9');
      // 360° 爆发 85 颗清透水珠 + 多层同心水波涟漪 + 湿润水渍池！
      for (let i = 0; i < 85; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 3.0 + Math.random() * 10.5;
        waterDrops.push({
          x: cx + Math.cos(a) * (Math.random() * R * 0.6),
          y: cy + Math.sin(a) * (Math.random() * R * 0.6),
          vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 3.6,
          r: 3.5 + Math.random() * 7.5,
          col: i % 3 === 0 ? 'rgba(224, 248, 255, 0.90)' : c.waterMid,
          life: 1.5 + Math.random() * 0.6,
        });
      }
      for (let r = 0; r < 5; r++) {
        ripples.push({ x: cx + (Math.random() - 0.5) * 60, y: cy + (Math.random() - 0.5) * 60, r: 16 + r * 24, maxR: 150 + r * 35, life: 1 });
      }
      for (let p = 0; p < 12; p++) {
        const a = (p / 12) * Math.PI * 2;
        const d = 18 + Math.random() * 95;
        waterPools.push({
          x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d,
          r: 14, targetR: 28 + Math.random() * 34,
          sx: 0.78 + Math.random() * 0.5, rot: Math.random() * Math.PI,
          seed: Math.random() * 12,
          col: p % 2 === 0 ? c.waterTop : c.waterMid,
        });
      }
      host.toast('💧 水球炸裂！清凉水花四溅，点「再来一水球」再扎一颗！');
    } else {
      ASMR.balloonPop(pan);
      host.shake(7);
      host.addScore(15, px, py - 24, 'BOOM! 🫧', c.knot);
      for (const b of beads) {
        const dx = b.x - px, dy = b.y - py;
        const d = Math.hypot(dx, dy) || 1;
        const spd = 4.5 + Math.random() * 8.5;
        b.vx = (dx / d) * spd + (Math.random() - 0.5) * 3;
        b.vy = (dy / d) * spd - 3.5;
      }
      host.toast('气球爆啦！滑动戳爆满屏水宝宝 ✨');
    }
    host.refreshUI();
  }

  function popBeadNear(x, y, rad = 24) {
    let n = 0;
    for (const b of beads) {
      if (b.popped) continue;
      if (Math.hypot(b.x - x, b.y - y) < b.r + rad) {
        b.popped = true; b.popAnim = 1; n++;
        ASMR.pop(b.r / 12, (b.x / W) * 2 - 1, true);
        host.burst(b.x, b.y, b.col, 8, { wet: true });
        host.addScore(3, b.x, b.y - 6, 'pop!', b.col);
        if (n >= 3) break;
      }
    }
    if (n) { host.shake(2); host.refreshUI(); }
  }

  function renderUI() {
    const m = M();
    const alive = beads.filter(b => !b.popped).length;
    const modeRow = `<div class="sub-pills">
      ${MODES.map((it, i) => `<button class="pill ${i === modeIdx ? 'on' : ''}" data-act="mode" data-v="${i}" style="flex:1;padding:6px 4px;text-align:center;font-size:11.5px">${it.name}</button>`).join('')}
    </div>`;
    const colorRow = `<div class="color-pills">
      ${COLORS.map((col, i) => `<button class="color-chip ${i === colorIdx ? 'on' : ''}" data-act="color" data-v="${i}" style="--chip-ring:${col.rim};--chip-bg:${col.stageB}"><i style="background:${col.swatch}"></i>${col.name}</button>`).join('')}
    </div>`;
    const pills = `${modeRow}${colorRow}`;
    if (intact) {
      if (m.id === 'beads') {
        return `${pills}
          <div class="sub-stat-bar">
            <span class="mini-stat">水宝宝 <b>${beads.length}/${MAX_BEADS}</b> 颗</span>
            <span class="stat-hint">${tool === 'needle' ? '轻戳气球瞬间爆裂' : '揉晃听晶珠碰撞声'}</span>
          </div>
          <div class="sub-actions wide-grid cols-3">
            <button class="act-btn ${tool === 'squish' ? 'on' : ''}" data-act="tool" data-v="squish">✋ 揉晃</button>
            <button class="act-btn" data-act="addBeads">➕ 加珠</button>
            <button class="act-btn ${tool === 'needle' ? 'primary-press' : ''}" data-act="tool" data-v="needle">📍 扎爆</button>
          </div>`;
      }
      const pct = Math.round(inflate * 100);
      return `${pills}
        <div class="sub-stat-bar">
          <span class="mini-stat">膨胀进度 <b>${pct}%</b></span>
          <span class="stat-hint">${tool === 'needle' ? '轻戳气球瞬间爆裂' : '打满气再一针扎爆'}</span>
        </div>
        <div class="sub-actions wide-grid cols-3">
          <button class="act-btn ${tool === 'squish' ? 'on' : ''}" data-act="tool" data-v="squish">✋ 揉晃</button>
          <button class="act-btn" data-act="pump">💨 ${m.id === 'waterball' ? '灌水' : '打气'}</button>
          <button class="act-btn ${tool === 'needle' ? 'primary-press' : ''}" data-act="tool" data-v="needle">📍 扎爆</button>
        </div>`;
    }
    if (m.id === 'beads') {
      return `${pills}
        <div class="sub-stat-bar">
          <span class="mini-stat">散落水宝宝 <b>${alive}/${beads.length}</b> 颗</span>
          <span class="stat-hint">可逐颗按爆满地水宝宝</span>
        </div>
        <div class="sub-actions"><button class="act-btn primary-press" data-act="new">🎈 换下一只</button></div>`;
    }
    return `${pills}
      <div class="sub-stat-bar">
        <span class="mini-stat">已扎爆 <b>${popCount}</b> 只</span>
        <span class="stat-hint">清脆一声爆开超解压</span>
      </div>
      <div class="sub-actions"><button class="act-btn primary-press" data-act="new">${m.id === 'waterball' ? '💧 再来一水球' : '🎈 下一个巨球'}</button></div>`;
  }

  function onAction(act, val) {
    if (act === 'mode') {
      modeIdx = +val;
      if (modeIdx === 0 || modeIdx === 2) colorIdx = 0; // 巨型气球亮黄 & 水宝宝炫彩全彩虹！
      else if (modeIdx === 1) colorIdx = 2; // 满水大水球默认清透冰川蓝！
      spawnBalloon();
      ASMR.balloonPump(0.45, 0);
      host.setHint && host.setHint(M().hint);
      host.refreshUI();
    } else if (act === 'color') {
      colorIdx = +val;
      if (M().id === 'beads' && intact) {
        // 选好新颜色直接往当前气球里叠倒 +14 颗该色水宝宝（可自由混色 DIY！）
        addMoreBeads(14);
      } else {
        spawnBalloon();
        ASMR.balloonPump(0.4, 0);
        host.refreshUI();
      }
    } else if (act === 'addBeads') {
      addMoreBeads(18);
    } else if (act === 'tool') {
      tool = val;
      if (tool === 'needle' && intact && M().id !== 'beads') {
        // 已经选定扎爆再点一次直接快速扎爆爽玩
      }
      host.refreshUI();
    } else if (act === 'pump') {
      if (!intact) { spawnBalloon(); host.refreshUI(); return; }
      inflate += M().id === 'giant' ? 0.13 : 0.10;
      scaleVy += 0.16; sloshAmp = Math.min(1, sloshAmp + 0.35);
      if (M().id === 'waterball') ASMR.waterSlosh(1.0, 0);
      else ASMR.balloonPump((inflate - 1) * 1.8, 0);
      const limit = M().id === 'giant' ? 1.56 : 1.40;
      if (inflate >= limit) popBalloon(cx, cy);
      else { host.toast(`${M().id === 'waterball' ? '灌水' : '膨胀'} ${Math.round(inflate * 100)}% · 越绷紧爆得越爽！`); host.refreshUI(); }
    } else if (act === 'new') {
      if (M().id === 'giant') colorIdx = (colorIdx + 1) % COLORS.length;
      spawnBalloon();
      ASMR.balloonPump(0.5, 0);
      host.refreshUI();
    }
  }

  function setMode(id) {
    const idx = MODES.findIndex(m => m.id === id);
    if (idx >= 0) {
      modeIdx = idx;
      if (idx === 0 || idx === 2) colorIdx = 0;
      else if (idx === 1) colorIdx = 2;
      spawnBalloon();
    }
  }

  function getStageBottom() {
    if (typeof GameGlobal !== 'undefined' && Number.isFinite(GameGlobal.__PLAY_DOCK_TOP_LOCAL)) {
      return Math.max(260, Math.min(H - 106, GameGlobal.__PLAY_DOCK_TOP_LOCAL - 10));
    }
    if (typeof document !== 'undefined' && document.getElementById) {
      const ctrl = document.getElementById('controls');
      if (ctrl && ctrl.getBoundingClientRect) {
        const r = ctrl.getBoundingClientRect();
        if (r && r.top > 240) return Math.max(260, Math.min(H - 106, r.top - 28));
      }
    }
    return Math.max(260, H - 178);
  }

  function resize(w, h) {
    W = w; H = h; cx = w / 2;
    const stageBot = getStageBottom();
    cy = 70 + (stageBot - 70) * 0.47;
    baseR = Math.min(w * 0.32, (stageBot - 70) * 0.34, 122);
    spawnBalloon();
  }

  function onDown(x, y) {
    pointer = { x, y, px: x, py: y };
    if (!intact) {
      if (M().id === 'beads') popBeadNear(x, y, 22);
      else {
        // 炸完之后轻点水面产生涟漪或直接换新球
        if (M().id === 'waterball') {
          ripples.push({ x, y, r: 8, maxR: 88, life: 0.9 });
          ASMR.pop(1.3, (x / W) * 2 - 1, true);
        }
      }
      return;
    }
    const R = baseR * inflate;
    if (Math.hypot(x - (cx + wobX), y - (cy + wobY)) < R * 1.12) {
      if (tool === 'needle') {
        popBalloon(x, y);
      } else {
        scaleVy -= 0.20;
        wobVx += (x - cx) * 0.14; wobVy += (y - cy) * 0.14;
        sloshAmp = Math.min(1.2, sloshAmp + 0.45);
        if (M().id === 'waterball') ASMR.waterSlosh(1.0, (x / W) * 2 - 1);
        else ASMR.squish(0.85, (x / W) * 2 - 1);
        for (const b of beads) {
          const d = Math.hypot(b.x - x, b.y - y) || 1;
          if (d < 85) { b.vx += ((b.x - x) / d) * 4.2; b.vy += ((b.y - y) / d) * 4.2; }
        }
      }
    }
  }

  function onMove(x, y) {
    if (!pointer) return;
    const vx = x - pointer.px, vy = y - pointer.py;
    pointer.px = x; pointer.py = y; pointer.x = x; pointer.y = y;
    if (!intact) { if (M().id === 'beads') popBeadNear(x, y, 22); return; }
    const R = baseR * inflate;
    if (tool === 'squish') {
      if (Math.hypot(x - (cx + wobX), y - (cy + wobY)) < R * 1.25) {
        wobVx += vx * 0.24; wobVy += vy * 0.24;
        scaleVy += (Math.abs(vy) - Math.abs(vx)) * 0.0045;
        sloshAmp = Math.min(1.3, sloshAmp + Math.hypot(vx, vy) * 0.015);
        if (M().id === 'waterball') { if (Math.hypot(vx, vy) > 6) ASMR.waterSlosh(0.8, (x / W) * 2 - 1); }
        else ASMR.squish(0.65, (x / W) * 2 - 1);
      }
    } else if (tool === 'needle') {
      if (Math.hypot(x - (cx + wobX), y - (cy + wobY)) < R * 0.98) popBalloon(x, y);
    }
  }
  function onUp() { pointer = null; }

  function update(dt) {
    sloshPhase += dt * (4.2 + sloshAmp * 4.0);
    sloshAmp = Math.max(0.16, sloshAmp * Math.pow(0.45, dt));
    if (flashAnim > 0) flashAnim = Math.max(0, flashAnim - dt * 5.2);
    if (pourAnim > 0) pourAnim = Math.max(0, pourAnim - dt * 2.2);
    if (shockLife > 0) { shockR += dt * 620; shockLife = Math.max(0, shockLife - dt * 2.8); }

    const restScale = M().id === 'waterball' ? 1.02 : 1.0;
    wobVx += -wobX * 0.14; wobVy += -wobY * 0.14;
    wobVx *= 0.84; wobVy *= 0.84;
    wobX += wobVx; wobY += wobVy;
    scaleVy += (restScale - scaleY) * 0.18;
    scaleVy *= 0.82;
    scaleY = Math.max(0.76, Math.min(1.32, scaleY + scaleVy));

    const R = baseR * inflate;
    const bx = cx + wobX, by = cy + wobY;
    const pad = 16;
    const floorY = getStageBottom() - 6;

    for (const b of beads) {
      if (b.popped) { if (b.popAnim > 0) b.popAnim = Math.max(0, b.popAnim - dt * 4); continue; }
      b.vy += intact ? 0.18 : 0.36;
      b.x += b.vx; b.y += b.vy;
      if (intact) {
        b.vx *= 0.96; b.vy *= 0.96;
        const dx = b.x - bx, dy = b.y - by, maxR = R - b.r - 4, d = Math.hypot(dx, dy);
        if (d > maxR && d > 0.01) {
          const nx = dx / d, ny = dy / d;
          b.x = bx + nx * maxR; b.y = by + ny * maxR;
          const vn = b.vx * nx + b.vy * ny;
          if (vn > 0) { b.vx -= 1.5 * vn * nx; b.vy -= 1.5 * vn * ny; if (vn > 2.2) ASMR.beadBounce(vn * 0.6, (b.x / W) * 2 - 1); }
        }
      } else {
        b.vx *= 0.985; b.vy *= 0.985;
        if (b.x < pad + b.r) { b.x = pad + b.r; b.vx = Math.abs(b.vx) * 0.68; }
        if (b.x > W - pad - b.r) { b.x = W - pad - b.r; b.vx = -Math.abs(b.vx) * 0.68; }
        if (b.y < 76 + b.r) { b.y = 76 + b.r; b.vy = Math.abs(b.vy) * 0.65; }
        if (b.y > floorY - b.r) {
          b.y = floorY - b.r; const spd = Math.abs(b.vy);
          b.vy = -spd * 0.52; b.vx *= 0.92;
          if (spd > 2.4) ASMR.beadBounce(spd, (b.x / W) * 2 - 1);
        }
      }
    }
    for (let i = 0; i < beads.length; i++) {
      const a = beads[i]; if (a.popped) continue;
      for (let j = i + 1; j < beads.length; j++) {
        const b = beads[j]; if (b.popped) continue;
        const dx = b.x - a.x, dy = b.y - a.y, minD = a.r + b.r, d2 = dx * dx + dy * dy;
        if (d2 < minD * minD && d2 > 0.01) {
          const d = Math.sqrt(d2), ov = (minD - d) * 0.42, nx = dx / d, ny = dy / d;
          a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
        }
      }
      if (!intact) {
        if (a.x < pad + a.r) a.x = pad + a.r;
        if (a.x > W - pad - a.r) a.x = W - pad - a.r;
        if (a.y < 76 + a.r) a.y = 76 + a.r;
        if (a.y > floorY - a.r) a.y = floorY - a.r;
      }
    }

    for (let i = shreds.length - 1; i >= 0; i--) {
      const s = shreds[i]; s.x += s.vx; s.y += s.vy; s.vy += 0.26; s.rot += s.vr; s.life -= dt * 1.1;
      if (s.life <= 0) shreds.splice(i, 1);
    }
    for (let i = confetti.length - 1; i >= 0; i--) {
      const cf = confetti[i];
      cf.x += cf.vx + Math.sin(sloshPhase + i) * 0.6;
      cf.y += cf.vy; cf.vy += 0.14; cf.vx *= 0.96; cf.vy *= 0.97; cf.rot += cf.vr; cf.life -= dt * 0.45;
      if (cf.life <= 0) confetti.splice(i, 1);
    }
    for (let i = waterDrops.length - 1; i >= 0; i--) {
      const wd = waterDrops[i];
      wd.x += wd.vx; wd.y += wd.vy; wd.vy += 0.28; wd.vx *= 0.97; wd.life -= dt * 0.72;
      if (wd.life <= 0) waterDrops.splice(i, 1);
    }
    for (const wp of waterPools) wp.r += (wp.targetR - wp.r) * Math.min(1, dt * 6);
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i]; rp.r += dt * 155; rp.life -= dt * 1.3;
      if (rp.life <= 0) ripples.splice(i, 1);
    }
  }

  // 超逼真晶莹高饱和水宝宝（真实凝胶透光折射：宝石本色渐变 + 底部透射焦散月牙光 + 双镜面窗光！）
  function drawBead(ctx, b) {
    if (b.popped) {
      if (b.popAnim > 0) {
        ctx.save();
        ctx.strokeStyle = b.col; ctx.globalAlpha = b.popAnim; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (1 + (1 - b.popAnim) * 1.55), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      return;
    }
    const r = b.r;
    const p = b.pal || { hi: '#FFFFFF', mid: b.col, deep: b.col, glow: '#FFFFFF' };
    ctx.save();
    // 1. 柔和彩色透光接触影（告别脏黑影！）
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = p.deep;
    ctx.beginPath(); ctx.ellipse(b.x + r * 0.14, b.y + r * 0.86, r * 0.78, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();

    // 2. 高饱和透亮水凝胶球体（纯正宝石色，零发灰暗边）
    ctx.globalAlpha = 0.94;
    const g = ctx.createRadialGradient(b.x - r * 0.28, b.y - r * 0.30, r * 0.08, b.x, b.y, r);
    g.addColorStop(0, p.hi);
    g.addColorStop(0.42, p.mid);
    g.addColorStop(0.86, p.deep);
    g.addColorStop(1, p.mid);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.fill();

    // 3. 标志性透光水宝宝底部焦散折光月牙（光线穿透水珠聚焦在右下内壁！）
    ctx.globalAlpha = 0.72;
    const cg = ctx.createRadialGradient(b.x + r * 0.28, b.y + r * 0.36, r * 0.04, b.x + r * 0.24, b.y + r * 0.32, r * 0.62);
    cg.addColorStop(0, '#FFFFFF');
    cg.addColorStop(0.45, p.glow);
    cg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.92, 0, Math.PI * 2); ctx.fill();

    // 4. 锐利玻璃水珠镜面高光 + 细微反光星点
    ctx.globalAlpha = 0.96;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.ellipse(b.x - r * 0.33, b.y - r * 0.35, r * 0.30, r * 0.17, -0.58, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.arc(b.x - r * 0.10, b.y - r * 0.56, r * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function draw(ctx) {
    const m = M(), c = C();
    const stageBot = getStageBottom();
    // 随主题色实时变化的影棚柔光托盘底面（五色主题一眼区分，严格落于底部控制栏上方！）
    ctx.save();
    const stG = ctx.createLinearGradient(0, 68, 0, stageBot);
    stG.addColorStop(0, c.stageA);
    stG.addColorStop(1, c.stageB);
    ctx.fillStyle = stG;
    ctx.beginPath(); ctx.roundRect(12, 70, W - 24, Math.max(180, stageBot - 70), 26); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();

    // 0. 满水大水球炸破后的水渍与涟漪
    for (const wp of waterPools) {
      ctx.save(); ctx.translate(wp.x, wp.y); ctx.rotate(wp.rot); ctx.scale(wp.sx, 1);
      const wg = ctx.createRadialGradient(-wp.r * 0.2, -wp.r * 0.2, wp.r * 0.1, 0, 0, wp.r);
      wg.addColorStop(0, 'rgba(255,255,255,0.55)'); wg.addColorStop(0.65, wp.col); wg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wg; ctx.beginPath();
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2, rr = wp.r * (0.78 + Math.sin(ang * 3 + wp.seed) * 0.18);
        if (a === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr); else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    for (const rp of ripples) {
      ctx.save(); ctx.globalAlpha = Math.max(0, rp.life * 0.72);
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }

    const R = baseR * inflate;
    const bx = cx + wobX, by = cy + wobY;
    const rx = R / Math.sqrt(scaleY), ry = R * scaleY;

    if (intact) {
      ctx.save();
      if (m.id === 'waterball' || m.id === 'beads') {
        // 真实底面「透光彩色焦散影」：随 5 种颜色主题透射对应宝石光斑！
        const sg = ctx.createRadialGradient(bx, by + ry + 18, rx * 0.12, bx, by + ry + 18, rx * 0.90);
        sg.addColorStop(0, c.caustic);
        sg.addColorStop(0.50, 'rgba(60, 80, 100, 0.15)');
        sg.addColorStop(1, 'rgba(60, 80, 100, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.ellipse(bx, by + ry + 18, rx * 0.90, 22, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        const sg = ctx.createRadialGradient(bx, by + ry + 18, rx * 0.1, bx, by + ry + 18, rx * 0.80);
        sg.addColorStop(0, 'rgba(40, 30, 35, 0.24)');
        sg.addColorStop(0.55, c.caustic);
        sg.addColorStop(1, 'rgba(60, 60, 60, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.ellipse(bx, by + ry + 18, rx * 0.80, 16, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 1. 水宝宝（未扎破时严格裁切在气球内壁之中，绝不穿出气球边缘！）
    if (intact && m.id === 'beads') {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(bx, by, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2); ctx.clip();
      for (const b of beads) drawBead(ctx, b);
      ctx.restore();
    } else {
      for (const b of beads) drawBead(ctx, b);
    }

    // 2. 气球本体（巨型高光亮面乳胶球 / 圆润饱满超仿真透明大水球 / 晶莹水宝宝气球）
    if (intact) {
      ctx.save();
      ctx.translate(bx, by);
      // 精致立体气球打结（带柔和颈圈）
      ctx.save();
      ctx.fillStyle = m.id === 'waterball' ? c.waterDeep : c.knot;
      ctx.beginPath();
      if (m.id === 'waterball') {
        ctx.moveTo(-6, -ry + 2); ctx.quadraticCurveTo(0, -ry - 4, 6, -ry + 2);
        ctx.lineTo(13, -ry - 14); ctx.quadraticCurveTo(0, -ry - 19, -13, -ry - 14);
      } else {
        ctx.moveTo(-7, ry - 2); ctx.lineTo(7, ry - 2);
        ctx.lineTo(12, ry + 13); ctx.quadraticCurveTo(0, ry + 17, -12, ry + 13);
      }
      ctx.closePath(); ctx.fill();
      // 结口橡皮筋束环
      ctx.fillStyle = m.id === 'waterball' ? 'rgba(255,255,255,0.65)' : c.rim;
      ctx.beginPath();
      ctx.roundRect(-8, m.id === 'waterball' ? -ry - 3 : ry - 2, 16, 5, 2.5);
      ctx.fill();
      ctx.restore();

      const traceBalloon = () => {
        ctx.beginPath();
        if (m.id === 'waterball') {
          // 饱满圆润的真实满水大水球（近正圆带自然丰满下弧，彻底告别尖头洋葱形状！）
          ctx.moveTo(0, -ry);
          ctx.bezierCurveTo(rx * 0.62, -ry, rx * 1.03, -ry * 0.54, rx * 1.02, ry * 0.04);
          ctx.bezierCurveTo(rx * 1.01, ry * 0.64, rx * 0.58, ry, 0, ry);
          ctx.bezierCurveTo(-rx * 0.58, ry, -rx * 1.01, ry * 0.64, -rx * 1.02, ry * 0.04);
          ctx.bezierCurveTo(-rx * 1.03, -ry * 0.54, -rx * 0.62, -ry, 0, -ry);
          ctx.closePath();
        } else {
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        }
      };

      if (m.id === 'giant') {
        // 巨型亮面饱和乳胶球（超强立体球面镜光！）
        const gg = ctx.createRadialGradient(-rx * 0.34, -ry * 0.36, rx * 0.08, 0, 0, Math.max(rx, ry) * 1.05);
        gg.addColorStop(0, '#FFFFFF');
        gg.addColorStop(0.18, c.bodyA);
        gg.addColorStop(0.72, c.bodyB);
        gg.addColorStop(1, c.rim);
        traceBalloon(); ctx.fillStyle = gg; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.stroke();
        if (inflate > 1.32) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; ctx.lineWidth = 3; ctx.stroke();
        }
      } else if (m.id === 'waterball') {
        // 超仿真圆润满水大水球：多层折射球体 + 双层荡漾水波 + 上浮微气泡 + 弯曲影棚高光 + 外壁水珠！
        ctx.save(); traceBalloon(); ctx.clip();
        // 1. 球内通透空气顶室 + 柔和菲涅耳球面反光
        const dome = ctx.createRadialGradient(-rx * 0.32, -ry * 0.36, rx * 0.08, 0, 0, Math.max(rx, ry) * 1.06);
        dome.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        dome.addColorStop(0.45, 'rgba(232, 250, 255, 0.52)');
        dome.addColorStop(0.84, c.waterTop);
        dome.addColorStop(1, c.waterMid);
        ctx.fillStyle = dome; ctx.fillRect(-rx * 1.2, -ry * 1.2, rx * 2.4, ry * 2.4);

        // 2. 满水双层晃动水位面（灌得更满至上方 78% 处，后层波 + 前层深度渐变水体！）
        const waterY = -ry * 0.42;
        ctx.fillStyle = c.waterTop;
        ctx.beginPath();
        ctx.moveTo(-rx * 1.25, ry * 1.2);
        for (let x = -rx * 1.25; x <= rx * 1.25; x += 10) {
          const wy = waterY - 4 + Math.sin(x * 0.036 - sloshPhase * 0.85 + 1.4) * (9 * sloshAmp) - (wobVx * x * 0.010);
          ctx.lineTo(x, wy);
        }
        ctx.lineTo(rx * 1.25, ry * 1.2); ctx.closePath(); ctx.fill();

        const wg = ctx.createRadialGradient(-rx * 0.15, ry * 0.15, rx * 0.12, 0, ry * 0.1, Math.max(rx, ry) * 1.15);
        wg.addColorStop(0, c.waterTop);
        wg.addColorStop(0.55, c.waterMid);
        wg.addColorStop(1, c.waterDeep);
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(-rx * 1.25, ry * 1.2);
        for (let x = -rx * 1.25; x <= rx * 1.25; x += 10) {
          const wy = waterY + Math.sin(x * 0.042 + sloshPhase) * (10 * sloshAmp) + (wobVx * x * 0.014);
          ctx.lineTo(x, wy);
        }
        ctx.lineTo(rx * 1.25, ry * 1.2); ctx.closePath(); ctx.fill();

        // 3. 球底透光折射焦散亮弧（让水球看起来沉甸甸又晶莹透亮！）
        const botGlow = ctx.createRadialGradient(rx * 0.18, ry * 0.52, rx * 0.05, rx * 0.12, ry * 0.48, rx * 0.72);
        botGlow.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
        botGlow.addColorStop(0.45, c.caustic);
        botGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = botGlow;
        ctx.beginPath(); ctx.ellipse(rx * 0.14, ry * 0.56, rx * 0.62, ry * 0.30, -0.18, 0, Math.PI * 2); ctx.fill();

        // 4. 水中缓慢上浮的细密晶莹微气泡
        for (const wb of WATER_BUBBLES) {
          const prog = (wb.uy + sloshPhase * wb.spd * 0.04) % 1;
          const by0 = ry * 0.85 - prog * (ry * 1.18);
          if (by0 < waterY + 8) continue;
          const bx0 = wb.ux * rx * 1.35 + Math.sin(sloshPhase * 0.7 + wb.ph) * 6;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)'; ctx.lineWidth = 1.1;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.beginPath(); ctx.arc(bx0, by0, wb.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // 5. 水面细亮弯月张力高光带
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath();
        for (let x = -rx * 0.96; x <= rx * 0.96; x += 10) {
          const wy = waterY + Math.sin(x * 0.042 + sloshPhase) * (10 * sloshAmp) + (wobVx * x * 0.014);
          if (x === -rx * 0.96) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
        }
        ctx.stroke();

        // 6. 球面内侧边缘微暗折光 + 柔和镜面菲涅耳边缘光（告别僵硬实色粗边框！）
        const rimG = ctx.createRadialGradient(0, 0, Math.min(rx, ry) * 0.72, 0, 0, Math.max(rx, ry) * 1.03);
        rimG.addColorStop(0, 'rgba(255,255,255,0)');
        rimG.addColorStop(0.82, 'rgba(255,255,255,0.22)');
        rimG.addColorStop(1, 'rgba(255,255,255,0.75)');
        ctx.fillStyle = rimG; ctx.fillRect(-rx * 1.2, -ry * 1.2, rx * 2.4, ry * 2.4);
        ctx.restore();

        // 极细清透膜边缘
        traceBalloon();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)'; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.strokeStyle = c.waterMid; ctx.globalAlpha = 0.45; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.globalAlpha = 1;

        // 7. 贴合球面弧度的弯曲摄影棚主高光 + 外壁 3 颗晶莹小凝水珠
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)'; ctx.lineWidth = rx * 0.13; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, rx * 0.74, -Math.PI * 0.84, -Math.PI * 0.62); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'; ctx.lineWidth = rx * 0.045;
        ctx.beginPath(); ctx.arc(0, 0, rx * 0.80, -Math.PI * 0.54, -Math.PI * 0.46); ctx.stroke();
        // 外壁凝水珠
        [[-0.58, 0.22, 4.2], [0.54, -0.18, 3.6], [0.42, 0.44, 3.2]].forEach(([dx, dy, dr]) => {
          const wx = dx * rx, wy = dy * ry;
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath(); ctx.arc(wx, wy, dr, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(wx - dr * 0.32, wy - dr * 0.32, dr * 0.38, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      } else {
        // 高拟真「主题色微透乳胶膜」：清晰彩色菲涅耳折光边缘 + 专属主题漂浮闪饰（粉心/冰霜/露珠/星尘）+ 弯曲双窗柔光反射！
        ctx.save(); traceBalloon(); ctx.clip();
        const lg = ctx.createRadialGradient(-rx * 0.30, -ry * 0.32, rx * 0.10, 0, 0, Math.max(rx, ry) * 1.04);
        lg.addColorStop(0, 'rgba(255,255,255,0.42)');
        lg.addColorStop(0.48, c.latex);
        lg.addColorStop(0.84, c.latexRim);
        lg.addColorStop(1, 'rgba(255,255,255,0.78)');
        ctx.fillStyle = lg; ctx.fillRect(-rx * 1.2, -ry * 1.2, rx * 2.4, ry * 2.4);

        // 5 款主题的专属悬浮细节（星尘/冰晶/露珠/爱心微闪），让每个颜色不只是换色更是不同系列！
        const decoPts = [[-0.45, -0.35], [0.42, -0.38], [-0.52, 0.08], [0.54, 0.04], [0.12, -0.55], [-0.15, -0.22]];
        decoPts.forEach(([du, dv], idx) => {
          const dx = du * rx, dy = dv * ry + Math.sin(sloshPhase * 0.8 + idx) * 3;
          ctx.fillStyle = 'rgba(255,255,255,0.72)';
          if (c.deco === 'star' || c.deco === 'frost') {
            ctx.beginPath();
            for (let k = 0; k < 8; k++) {
              const a = (k / 8) * Math.PI * 2;
              const rr = k % 2 === 0 ? 5.2 : 1.4;
              if (k === 0) ctx.moveTo(dx + Math.cos(a) * rr, dy + Math.sin(a) * rr);
              else ctx.lineTo(dx + Math.cos(a) * rr, dy + Math.sin(a) * rr);
            }
            ctx.closePath(); ctx.fill();
          } else if (c.deco === 'heart') {
            ctx.fillStyle = 'rgba(255, 220, 238, 0.78)';
            ctx.beginPath(); ctx.arc(dx - 2.2, dy, 2.6, 0, Math.PI * 2); ctx.arc(dx + 2.2, dy, 2.6, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(dx - 4.6, dy + 1); ctx.lineTo(dx, dy + 6.2); ctx.lineTo(dx + 4.6, dy + 1); ctx.closePath(); ctx.fill();
          } else {
            ctx.beginPath(); ctx.arc(dx, dy, 2.6 + (idx % 2) * 1.4, 0, Math.PI * 2); ctx.fill();
          }
        });
        ctx.restore();

        // 清晰有色乳胶折光外沿 + 弯曲柔光双弧影棚高光！
        traceBalloon();
        ctx.strokeStyle = c.latexRim; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.86)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)'; ctx.lineWidth = rx * 0.11; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, rx * 0.76, -Math.PI * 0.82, -Math.PI * 0.62); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.50)'; ctx.lineWidth = rx * 0.04;
        ctx.beginPath(); ctx.arc(0, 0, rx * 0.80, -Math.PI * 0.53, -Math.PI * 0.45); ctx.stroke();
        ctx.restore();
      }

      // 巨型乳胶气球弯曲影棚窗光高光
      if (m.id === 'giant') {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.84)'; ctx.lineWidth = rx * 0.14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, rx * 0.72, -Math.PI * 0.84, -Math.PI * 0.60); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        ctx.beginPath(); ctx.arc(-rx * 0.42, -ry * 0.08, rx * 0.055, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // 倒水宝宝瞬间：球顶浮现精致透明漏斗光环动效
      if (pourAnim > 0 && m.id === 'beads') {
        ctx.save();
        ctx.globalAlpha = pourAnim * 0.85;
        ctx.translate(bx, by - ry - 6);
        const fg = ctx.createLinearGradient(0, -30, 0, 8);
        fg.addColorStop(0, 'rgba(255,255,255,0.22)'); fg.addColorStop(1, 'rgba(255,255,255,0.88)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(-26, -28); ctx.lineTo(26, -28); ctx.lineTo(9, 2); ctx.lineTo(9, 10);
        ctx.lineTo(-9, 10); ctx.lineTo(-9, 2); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = c.latexRim; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.restore();
      }

      // 写实珍珠头不锈钢大头针（锥形镜面钢针 + 主题色立体珍珠针头 + 投影！）
      if (tool === 'needle') {
        const nx = pointer ? pointer.x : bx + rx * 0.96;
        const ny = pointer ? pointer.y : by - ry * 0.68;
        ctx.save(); ctx.translate(nx, ny); ctx.rotate(-0.62);
        // 投影
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.18)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(2, 6); ctx.lineTo(38, 6); ctx.stroke();
        // 锥形抛光不锈钢针身
        const ng = ctx.createLinearGradient(0, -2, 0, 2);
        ng.addColorStop(0, '#FFFFFF'); ng.addColorStop(0.5, '#94A3B8'); ng.addColorStop(1, '#334155');
        ctx.fillStyle = ng;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(36, -2.2); ctx.lineTo(36, 2.2); ctx.closePath(); ctx.fill();
        // 3D 光泽主题色珍珠针头
        const pg = ctx.createRadialGradient(41, -3.5, 1.5, 44, 0, 10.5);
        pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.32, c.bodyA); pg.addColorStop(0.75, c.pinCol); pg.addColorStop(1, c.rim);
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(44, 0, 9.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.beginPath(); ctx.ellipse(41, -3.5, 3.2, 1.8, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    // 3. 爆裂冲击波环 + 乳胶碎片 + 漫天彩带 + 飞溅水珠
    if (shockLife > 0) {
      ctx.save(); ctx.globalAlpha = shockLife * 0.85;
      ctx.strokeStyle = m.id === 'waterball' ? '#7DD3FC' : '#FFFFFF';
      ctx.lineWidth = 6 * shockLife;
      ctx.beginPath(); ctx.arc(cx, cy, shockR, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    for (const s of shreds) {
      ctx.save(); ctx.globalAlpha = Math.max(0, s.life); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
      ctx.fillStyle = s.col;
      ctx.beginPath(); ctx.moveTo(-s.w * 0.5, -s.h * 0.3); ctx.lineTo(s.w * 0.5, -s.h * 0.5); ctx.lineTo(s.w * 0.35, s.h * 0.5); ctx.lineTo(-s.w * 0.4, s.h * 0.4); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    for (const cf of confetti) {
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, cf.life)); ctx.translate(cf.x, cf.y); ctx.rotate(cf.rot);
      ctx.fillStyle = cf.col;
      if (cf.round) { ctx.beginPath(); ctx.arc(0, 0, cf.h * 0.8, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-cf.w * 0.5, -cf.h * 0.5, cf.w, cf.h);
      ctx.restore();
    }
    for (const wd of waterDrops) {
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, wd.life));
      ctx.fillStyle = wd.col; ctx.beginPath(); ctx.arc(wd.x, wd.y, wd.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(wd.x - wd.r * 0.3, wd.y - wd.r * 0.3, wd.r * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (flashAnim > 0) {
      ctx.save(); ctx.fillStyle = `rgba(255, 255, 255, ${flashAnim * 0.38})`;
      ctx.fillRect(0, -24, W, H + 104); ctx.restore();
    }
  }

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
  function onExit() {
    clearTimers();
    pointer = null;
  }

  return {
    id: 'balloon', name: '气球爆裂', MODES,
    get hint() { return M().hint; },
    init(h) { host = h; spawnBalloon(); },
    onExit,
    setMode, resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
  };
})();
