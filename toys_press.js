/* 玩法 6 · 重型工业液压机 V2（5 款爆火「100 吨压万物」高拟真压爆道具 + 4 款多材质精准嵌压底座！）
 * - 🥫 压扁冰可乐罐：金属铝罐随压力褶皱压成铝饼 + 碳酸白沫嘶嘶喷出！
 * - 💎 压爆水晶球：0→48T 内部应力蛛网裂纹蔓延，临界瞬间剧烈炸裂漫天钻片！
 * - 💄 压碎五支口红：5 支金管丝绒口红一齐压扁铺开丝滑亮泽彩膏带！
 * - 🖍️ 压碎彩虹粉笔：7 支彩色粉笔咔嚓绷断成碎块 + 蓬松彩虹粉尘云爆发！
 * - 🫧 压爆水宝宝缸：透明缸内 54 颗高饱和水宝宝高压齐爆汁！
 * - 🪵 软木块 / 🟩 干花泥 / 🍯 蜂蜡块 / 🌈 动力沙：保留 4 大经典精准嵌压底座 + 全面写实重绘 8 款 3D 金属/宝石嵌压道具！
 */
const ToyPress = (() => {
  const MODES = [
    { id: 'can',      kind: 'crush', name: '🥫 冰汽水罐', maxTon: 12.5, speed: 0.62, lockText: '铝罐压成薄饼! 💥', hint: '按住压下 12.5T 重型压板，听金属铝罐褶皱压扁与汽水喷沫！' },
    { id: 'crystal',  kind: 'crush', name: '💎 水晶玻璃球', maxTon: 48.0, speed: 0.46, lockText: '48T 高压炸裂!! ✨', hint: '持续施压至 42T，看透明水晶球内部裂纹蔓延后剧烈炸碎！' },
    { id: 'lipstick', kind: 'crush', name: '💄 五支口红', maxTon: 4.2,  speed: 0.72, lockText: '丝绒膏体压平! 💋', hint: '一齐压扁 5 支奢华金管口红，看浓郁丝绒膏体如奶油般挤出！' },
    { id: 'chalk',    kind: 'crush', name: '🖍️ 彩虹粉笔', maxTon: 9.6,  speed: 0.66, lockText: '粉碎彩虹粉云! 🌈', hint: '压断捆绑的 7 色彩色粉笔，体验干脆断裂与漫天粉尘爆发！' },
    { id: 'orbeez',   kind: 'crush', name: '🫧 水宝宝压缸', maxTon: 2.8, speed: 0.76, lockText: '满缸水宝宝全爆! 🫧', hint: '重型压头压入透明水宝宝缸，54 颗宝石水宝宝连环爆浆！' },
    {
      id: 'wood', kind: 'embed', name: '🪵 软木块', maxTon: 18.5, speed: 0.56,
      topA: '#E8CFAF', topB: '#D4B086', frontA: '#C79F72', frontB: '#A67C52',
      grain: 'rgba(110, 72, 38, 0.16)', crater: '#6D4827', chip: '#D8B58A',
      lockText: '严丝合缝 100%!', hint: '高阻 18.5T 实木底座，把镜面钢珠/金属道具严丝合缝压入木块！',
    },
    {
      id: 'foam', kind: 'embed', name: '🟩 干花泥', maxTon: 3.4, speed: 0.92,
      topA: '#4E9E5D', topB: '#3B8249', frontA: '#2F703C', frontB: '#21542C',
      grain: 'rgba(12, 42, 18, 0.24)', crater: '#163D1F', chip: '#75C982', powder: '#A7E8B0',
      lockText: '咔哧酥压到底！', hint: '低阻 3.4T 干花泥，听极密集微孔坍塌咔哧咔哧崩粉酥响！',
    },
    {
      id: 'wax', kind: 'embed', name: '🍯 蜂蜡块', maxTon: 8.2, speed: 0.68,
      topA: '#FFE38A', topB: '#F2BF49', frontA: '#E2A62E', frontB: '#BD8116',
      grain: 'rgba(255, 248, 220, 0.26)', crater: '#9E660B', chip: '#FFE07A', curl: '#FFD15C',
      lockText: '丝滑嵌蜡封口 ✨', hint: '温润 8.2T 金黄蜂蜡，缓慢压入看边缘挤出卷曲光滑金蜡卷！',
    },
    {
      id: 'sand', kind: 'embed', name: '🌈 动力沙', maxTon: 5.0, speed: 0.82,
      topA: '#FFADBC', topB: '#F88BA3', frontA: '#F59CB0', frontB: '#D97B93',
      layers: ['#FF9FB2', '#FFD180', '#8CE9D4', '#B5A8FF'],
      grain: 'rgba(140, 60, 80, 0.18)', crater: '#9C485C', chip: '#FFADBC',
      lockText: '绵密沙感压平！', hint: '四层彩虹动力沙，压出清晰剪切阶梯裂纹与流沙颗粒！',
    },
  ];

  // 8 款全面 3/4 透视写实重绘的 3D 金属/宝石/木作嵌压道具
  const ITEMS = [
    { id: 'ball',  name: '镜面轴承钢珠', w: 58, h: 58, col: '#CBD5E1', spin: false },
    { id: 'dice',  name: '拉丝钢骰子',   w: 54, h: 54, col: '#CBD5E1', spin: false },
    { id: 'gem',   name: '多面祖母绿',   w: 54, h: 58, col: '#10B981', spin: false },
    { id: 'nut',   name: '精密六角螺母', w: 60, h: 42, col: '#94A3B8', spin: false },
    { id: 'key',   name: '黄铜机械钥匙', w: 42, h: 72, col: '#F59E0B', spin: true },
    { id: 'spike', name: '锻造红铜铆钉', w: 44, h: 70, col: '#D97706', spin: false },
    { id: 'dowel', name: '实木螺纹榫',   w: 40, h: 64, col: '#C48B54', spin: false },
    { id: 'cork',  name: '红酒软木塞',   w: 46, h: 58, col: '#D4A56A', spin: false },
  ];

  const LIP_COLS = [
    { main: '#D90429', hi: '#FF6B81', dark: '#8D0801' },
    { main: '#EF476F', hi: '#FF9EBB', dark: '#A4133C' },
    { main: '#E85D04', hi: '#FFB703', dark: '#9D0208' },
    { main: '#C9184A', hi: '#FF758F', dark: '#590D22' },
    { main: '#9D4EDD', hi: '#E0AAFF', dark: '#5A189A' },
  ];
  const CHALK_COLS = ['#FF6B9D', '#FF9F43', '#FFE066', '#4CD97B', '#48CAE4', '#A78BFA', '#FF758F'];
  const ORBEEZ_COLS = ['#FF2E7E', '#FF6B00', '#FFD000', '#00DC72', '#00C2FF', '#9B4DFF', '#FF3B5C', '#00E5C3'];

  let W = 390, H = 680, cx = 195, cy = 380;
  let modeIdx = 0, itemIdx = 0;
  let slotIdx = 0;
  let slots = [], debris = [], settledPiles = [];
  let crushParticles = [], crushDust = [], crystalCracks = [], orbeez = [];
  let shattered = false, shatterFlash = 0, crushDone = false;
  let progress = 0, pistonY = 0;
  let holding = false, dragging = false, dragY0 = 0, prog0 = 0;
  let retracting = false, lockedFlash = 0;
  let blockOffset = 0, targetBlockOffset = 0;
  let woodSeed = 1;
  let host = null;

  const M = () => MODES[modeIdx];
  const IT = () => ITEMS[itemIdx];
  const SLOT_OFFSETS = [-56, 0, 56];

  function initOrbeez() {
    orbeez = [];
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 9; col++) {
        const ox = -62 + col * 15.5 + (row % 2) * 5 + (Math.random() - 0.5) * 3;
        const oy = -10 - row * 14.5 + (Math.random() - 0.5) * 2;
        orbeez.push({
          ox, oy,
          r: 7.4 + Math.random() * 1.4,
          col: ORBEEZ_COLS[(row * 3 + col) % ORBEEZ_COLS.length],
          popped: false,
          popAt: 0.14 + (1 - row / 6) * 0.72 + Math.random() * 0.10,
        });
      }
    }
  }

  function initCrystalCracks() {
    crystalCracks = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      crystalCracks.push({
        a,
        midA: a + (Math.random() - 0.5) * 0.35,
        startAt: 0.16 + (i / 16) * 0.64,
        len: 0.52 + Math.random() * 0.42,
      });
    }
  }

  let embedResetTimer = null;
  function clearEmbedResetTimer() { if (embedResetTimer) { clearTimeout(embedResetTimer); embedResetTimer = null; } }

  function resetAll() {
    clearEmbedResetTimer();
    slots = []; debris = []; settledPiles = [];
    crushParticles = []; crushDust = [];
    shattered = false; shatterFlash = 0; crushDone = false;
    slotIdx = 0; progress = 0; pistonY = 0;
    retracting = false; holding = false; dragging = false;
    blockOffset = M().kind === 'embed' ? -SLOT_OFFSETS[0] : 0;
    targetBlockOffset = blockOffset;
    woodSeed = Math.floor(Math.random() * 1000) + 1;
    if (M().id === 'orbeez') initOrbeez();
    if (M().id === 'crystal') initCrystalCracks();
  }

  function anvilY() {
    return Math.min(H - 118, Math.max(380, H * 0.68));
  }

  function spawnCrushFX(p) {
    const m = M(), ay = anvilY();
    if (m.id === 'can' && p > 0.32 && Math.random() < 0.75) {
      // 可乐罐压扁时两侧喷出碳酸白沫与棕红汽水珠！
      for (let i = 0; i < 4; i++) {
        const side = Math.random() < 0.5 ? -1 : 1;
        crushParticles.push({
          kind: i % 2 === 0 ? 'foam' : 'drop',
          x: cx + side * (42 + p * 18),
          y: ay - 14 - Math.random() * (90 * (1 - p * 0.8)),
          vx: side * (2.6 + Math.random() * 5.2),
          vy: -(1.2 + Math.random() * 3.8),
          r: 2.5 + Math.random() * 3.8,
          col: i % 2 === 0 ? '#FFF8EB' : '#6B240C',
          rot: 0, vr: 0, life: 1,
        });
      }
    } else if (m.id === 'chalk' && p > 0.20) {
      // 彩虹粉笔粉碎：彩色粉块飞溅 + 柔和彩色粉尘云雾！
      for (let i = 0; i < 4; i++) {
        const side = Math.random() < 0.5 ? -1 : 1;
        const col = CHALK_COLS[Math.floor(Math.random() * CHALK_COLS.length)];
        crushParticles.push({
          kind: 'chunk',
          x: cx + (Math.random() - 0.5) * 90,
          y: ay - 10 - Math.random() * (60 * (1 - p * 0.75)),
          vx: side * (1.8 + Math.random() * 4.8),
          vy: -(1.5 + Math.random() * 3.8),
          r: 3 + Math.random() * 4.5,
          col, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 1.2,
        });
      }
      if (Math.random() < 0.65) {
        const col = CHALK_COLS[Math.floor(Math.random() * CHALK_COLS.length)];
        crushDust.push({
          x: cx + (Math.random() - 0.5) * 110,
          y: ay - 14 - Math.random() * 24,
          vx: (Math.random() - 0.5) * 2.2,
          vy: -(0.6 + Math.random() * 1.4),
          r: 14 + Math.random() * 18,
          col, life: 1,
        });
      }
    } else if (m.id === 'orbeez') {
      // 水宝宝逐层爆裂！
      let poppedNow = 0;
      for (const ob of orbeez) {
        if (!ob.popped && p >= ob.popAt) {
          ob.popped = true; poppedNow++;
          for (let k = 0; k < 3; k++) {
            const side = ob.ox >= 0 ? 1 : -1;
            crushParticles.push({
              kind: 'drop',
              x: cx + ob.ox, y: ay + ob.oy,
              vx: side * (2.2 + Math.random() * 5.2),
              vy: -(1.8 + Math.random() * 4.2),
              r: 2.8 + Math.random() * 3.4,
              col: ob.col, rot: 0, vr: 0, life: 1.1,
            });
          }
        }
      }
      if (poppedNow > 0) {
        ASMR.pop(1.0 + Math.random() * 0.35, (Math.random() - 0.5) * 0.6, true);
        host.addScore(poppedNow * 2, cx + (Math.random() - 0.5) * 70, ay - 70, 'bibo!', ORBEEZ_COLS[poppedNow % ORBEEZ_COLS.length]);
      }
    }
    if (crushParticles.length > 160) crushParticles.splice(0, crushParticles.length - 160);
    if (crushDust.length > 48) crushDust.splice(0, crushDust.length - 48);
  }

  function triggerCrystalExplosion() {
    if (shattered) return;
    shattered = true; shatterFlash = 1;
    const ay = anvilY();
    ASMR.iceShatter(0);
    host.shake(10);
    host.addScore(30, cx, ay - 105, '48T 水晶炸裂!! 💎', '#38BDF8');
    const cols = ['#E0F7FF', '#BAE6FD', '#FFFFFF', '#A5F3FC', '#C4B5FD', '#FBCFE8'];
    for (let i = 0; i < 72; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 4.2 + Math.random() * 12.5;
      crushParticles.push({
        kind: 'shard',
        x: cx + (Math.random() - 0.5) * 44,
        y: ay - 56 + (Math.random() - 0.5) * 44,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 3.6,
        r: 4.5 + Math.random() * 7.5,
        col: cols[i % cols.length],
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.42, life: 1.6 + Math.random() * 0.5,
      });
    }
  }

  function spawnMaterialDebris(x, surfaceY, itemW) {
    const b = M();
    if (b.id === 'foam') {
      for (let i = 0; i < 5; i++) {
        const side = Math.random() < 0.5 ? -1 : 1;
        const isChunk = Math.random() < 0.35;
        debris.push({
          kind: isChunk ? 'foamChunk' : 'foamDust',
          x: x + side * (itemW * 0.42 + Math.random() * 10),
          y: surfaceY - 2 - Math.random() * 5,
          vx: side * (0.8 + Math.random() * 2.4), vy: -(1.2 + Math.random() * 2.6),
          sz: isChunk ? 3.5 + Math.random() * 4.5 : 1.5 + Math.random() * 2.2,
          col: isChunk ? (Math.random() < 0.5 ? '#58AE68' : '#3C854A') : '#9BE3A6',
          rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.2,
          floorY: surfaceY + (Math.random() < 0.65 ? 3 + Math.random() * 12 : 108 + Math.random() * 16),
        });
      }
    } else if (b.id === 'sand') {
      for (let i = 0; i < 6; i++) {
        const side = Math.random() < 0.5 ? -1 : 1;
        debris.push({
          kind: 'sandGrain',
          x: x + side * (itemW * 0.44 + Math.random() * 14),
          y: surfaceY + Math.random() * 6,
          vx: side * (0.5 + Math.random() * 1.5), vy: -(0.3 + Math.random() * 1.1),
          sz: 1.8 + Math.random() * 2.4,
          col: b.layers[Math.floor(Math.random() * b.layers.length)],
          rot: 0, vr: 0,
          floorY: surfaceY + (Math.random() < 0.4 ? 6 + Math.random() * 14 : 110 + Math.random() * 14),
        });
      }
    } else if (b.id === 'wood' && Math.random() < 0.6) {
      const side = Math.random() < 0.5 ? -1 : 1;
      debris.push({
        kind: 'woodChip',
        x: x + side * itemW * 0.45, y: surfaceY - 2,
        vx: side * (1.8 + Math.random() * 2.8), vy: -(2.0 + Math.random() * 2.8),
        sz: 3 + Math.random() * 4, col: b.chip,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, floorY: surfaceY + 112,
      });
    }
  }

  function advanceEmbedSlot() {
    slots.push({ item: IT(), offsetX: SLOT_OFFSETS[slotIdx], angle: IT().spin ? 0.55 : 0, seed: Math.random() * 100 });
    slotIdx++;
    itemIdx = (itemIdx + 1) % ITEMS.length;
    progress = 0; retracting = true;
    if (slotIdx >= SLOT_OFFSETS.length) {
      host.toast(`整块${M().name}已嵌满 3 件！自动换新 ✨`);
      clearEmbedResetTimer();
      embedResetTimer = setTimeout(() => { embedResetTimer = null; if (M().kind === 'embed' && slotIdx >= SLOT_OFFSETS.length) { resetAll(); ASMR.glazePour(0); host.refreshUI(); } }, 950);
    } else {
      targetBlockOffset = -SLOT_OFFSETS[slotIdx];
    }
    host.refreshUI();
  }

  function stepPress(delta) {
    const m = M();
    if (retracting) return;
    if (m.kind === 'crush') {
      if (crushDone) return;
      const prev = progress;
      progress = Math.min(1, progress + delta);
      if (progress > prev) {
        if (m.id !== 'orbeez') ASMR.pressCreak(m.id, progress, 0);
        spawnCrushFX(progress);
        host.shake(m.id === 'crystal' ? 1.0 + progress * 2.8 : m.id === 'can' ? 1.8 : 0.9);
      }
      if (m.id === 'crystal' && progress >= 0.86 && !shattered) {
        triggerCrystalExplosion();
      }
      if (progress >= 1) {
        crushDone = true;
        retracting = true;
        lockedFlash = 1;
        if (m.id !== 'crystal') {
          ASMR.flushLock(m.id === 'can' ? 'wood' : 'foam', 0);
          host.addScore(22, cx, anvilY() - 95, m.lockText, '#FF5C85');
          host.shake(4.5);
        }
        host.toast(`${m.lockText} 点「换新道具」再来一次！`);
        host.refreshUI();
      }
      return;
    }

    if (slotIdx >= SLOT_OFFSETS.length) return;
    const prev = progress;
    progress = Math.min(1, progress + delta);
    if (progress > prev) {
      ASMR.pressCreak(m.id, progress, 0);
      spawnMaterialDebris(cx, anvilY() - 122, IT().w);
      const shk = m.id === 'wood' ? 1.4 + progress * 1.4 : m.id === 'foam' ? 0.8 + progress * 0.7 : m.id === 'sand' ? 0.6 : 0.25;
      host.shake(shk);
    }
    if (progress >= 1) {
      ASMR.flushLock(m.id, 0);
      if (m.id === 'foam') { for (let k = 0; k < 4; k++) spawnMaterialDebris(cx, anvilY() - 122, IT().w); }
      else if (m.id === 'wood' || m.id === 'sand') host.burst(cx, anvilY() - 118, m.chip, 12, { shard: m.id === 'wood' });
      host.addScore(15, cx, anvilY() - 170, m.lockText, m.id === 'foam' ? '#2F9E44' : '#E07A5F');
      host.shake(m.id === 'wood' ? 4.2 : 2.2);
      lockedFlash = 1;
      advanceEmbedSlot();
    }
  }

  function renderUI() {
    const m = M();
    const isEmbed = m.kind === 'embed';
    const ton = (shattered ? 0 : progress * m.maxTon + (holding || dragging ? m.maxTon * 0.06 : 0)).toFixed(1);
    const groupTabs = `
      <div class="seg-tabs">
        <button class="seg-tab ${!isEmbed ? 'on' : ''}" data-act="group" data-v="crush">💥 压爆万物 (5)</button>
        <button class="seg-tab ${isEmbed ? 'on' : ''}" data-act="group" data-v="embed">🧱 经典嵌压底座 (4)</button>
      </div>`;
    const curList = MODES.map((it, i) => ({ it, i })).filter(x => x.it.kind === m.kind);
    const pills = curList.map(({ it, i }) => `<button class="pill ${i === modeIdx ? 'on' : ''}" data-act="mode" data-v="${i}" style="${isEmbed ? 'flex:1;padding:6px 4px;text-align:center;font-size:11.5px' : ''}">${it.name}</button>`).join('');
    const actBtn = crushDone
      ? `<button class="act-btn primary-press" data-act="reset">✨ 换新道具</button>`
      : `<button class="act-btn primary-press ${holding ? 'on' : ''}" data-hold="press">⬇️ 按住下压</button>`;
    const rightBtn = isEmbed
      ? `<button class="act-btn" data-act="nextItem">🔄 ${IT().name}</button>`
      : `<button class="act-btn" data-act="reset">🔄 重置</button>`;
    return `
      ${groupTabs}
      <div class="sub-pills">${pills}</div>
      <div class="sub-stat-bar">
        <span class="mini-stat">当前压力 <b>${ton}T</b> · <b>${Math.round(progress * 100)}%</b></span>
        <span class="stat-hint">${isEmbed ? '按住缓慢将道具压入软底座' : '按住 100T 液压机极限压爆'}</span>
      </div>
      <div class="sub-actions wide-grid cols-2">
        ${rightBtn}
        ${actBtn}
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'group') {
      const targetKind = val === 'embed' ? 'embed' : 'crush';
      const firstIdx = MODES.findIndex(x => x.kind === targetKind);
      if (firstIdx >= 0 && M().kind !== targetKind) {
        modeIdx = firstIdx;
        resetAll();
        ASMR.ratchetTick(targetKind === 'embed' ? 2 : 1, 0);
        host.setHint && host.setHint(M().hint);
        host.toast(targetKind === 'embed' ? `已切换至「经典嵌压底座」· 4 材质 + 8 款 3D 道具！` : `已切换至「100T 压爆万物」· 5 款爆裂道具！`);
        host.refreshUI();
      }
    } else if (act === 'mode') {
      modeIdx = +val;
      resetAll();
      ASMR.glazePour(0);
      host.setHint && host.setHint(M().hint);
      host.toast(`已装上「${M().name}」· 最高 ${M().maxTon}T 压制！`);
      host.refreshUI();
    } else if (act === 'nextItem') {
      itemIdx = (itemIdx + 1) % ITEMS.length;
      progress = 0;
      ASMR.ratchetTick(itemIdx, 0);
      host.toast(`已换上 3D 嵌压件：${IT().name} ✨`);
      host.refreshUI();
    } else if (act === 'reset') {
      resetAll();
      ASMR.glazePour(0);
      host.toast(`已换上全新「${M().name}」`);
      host.refreshUI();
    }
  }

  function onHold(name, down) {
    if (name === 'press') {
      if (down && crushDone) { resetAll(); }
      holding = down;
      if (down && retracting && pistonY < 0.25) retracting = false;
      host.refreshUI();
    }
  }

  function resize(w, h) { W = w; H = h; cx = w / 2; cy = anvilY() - 110; }

  function onDown(x, y) {
    if (M().kind === 'crush' && crushDone) { resetAll(); host.refreshUI(); return; }
    if (M().kind === 'embed' && slotIdx >= SLOT_OFFSETS.length) { resetAll(); host.refreshUI(); return; }
    dragging = true; retracting = false; dragY0 = y; prog0 = progress; holding = true;
  }
  function onMove(x, y) {
    if (!dragging || retracting) return;
    const dy = y - dragY0;
    if (dy > 6) {
      const target = Math.min(1, prog0 + dy / 150);
      if (target > progress) stepPress(target - progress);
    }
  }
  function onUp() { dragging = false; holding = false; host.refreshUI(); }

  function update(dt) {
    blockOffset += (targetBlockOffset - blockOffset) * Math.min(1, dt * 8);
    if (lockedFlash > 0) lockedFlash = Math.max(0, lockedFlash - dt * 2.4);
    if (shatterFlash > 0) shatterFlash = Math.max(0, shatterFlash - dt * 4.5);

    const ay = anvilY();
    for (let i = crushParticles.length - 1; i >= 0; i--) {
      const p = crushParticles[i];
      p.x += p.vx; p.y += p.vy;
      p.vy += p.kind === 'foam' ? 0.14 : 0.30;
      p.vx *= 0.98; p.rot += p.vr;
      if (p.y > ay) { p.y = ay; p.vy *= -0.32; p.vx *= 0.72; }
      p.life -= dt * (p.kind === 'shard' ? 0.55 : 0.85);
      if (p.life <= 0) crushParticles.splice(i, 1);
    }
    for (let i = crushDust.length - 1; i >= 0; i--) {
      const d = crushDust[i];
      d.x += d.vx; d.y += d.vy; d.r += dt * 16; d.life -= dt * 0.75;
      if (d.life <= 0) crushDust.splice(i, 1);
    }

    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i];
      d.x += d.vx; d.y += d.vy;
      d.vy += d.kind === 'foamDust' ? 0.14 : 0.24;
      d.vx *= 0.985; d.rot += d.vr;
      if (d.y >= d.floorY) {
        if (settledPiles.length < 180) {
          settledPiles.push({ relX: d.x - (cx + blockOffset), y: d.floorY, sz: d.sz, col: d.col, onTable: d.floorY > ay - 14 });
        }
        debris.splice(i, 1);
      }
    }

    if (retracting) {
      pistonY = Math.max(0, pistonY - dt * 2.6);
      if (pistonY <= 0.01) { pistonY = 0; retracting = false; }
      return;
    }
    if (holding) {
      const goldMul = (typeof PopGrowth !== 'undefined' && PopGrowth.getEquipped('press') === 'gold') ? 1.65 : 1;
      if (pistonY < 0.30) {
        pistonY = Math.min(0.30, pistonY + dt * 2.6 * goldMul);
      } else {
        stepPress(dt * M().speed * goldMul);
        pistonY = 0.30 + progress * 0.70;
      }
      host.refreshUI();
    } else if (!dragging) {
      const restY = progress > 0 && !crushDone ? Math.max(0.14, progress * 0.30) : 0;
      pistonY += (restY - pistonY) * Math.min(1, dt * 5);
    }
  }

  // ---------- 绘制 5 款高拟真「100 吨压万物」爆款道具 ----------
  function drawCrushProp(ctx, ay) {
    const m = M(), p = progress;
    ctx.save();
    if (m.id === 'can') {
      // 1. 高拟真 3D 冰镇红白铝制可乐罐（随压力产生真实手风琴金属褶皱！）
      const fullH = 126, curH = Math.max(15, fullH * (1 - p * 0.88));
      const baseW = 74, curW = baseW + p * 30;
      const topY = ay - curH;
      // 罐底投影
      ctx.fillStyle = 'rgba(15, 20, 28, 0.36)';
      ctx.beginPath(); ctx.ellipse(cx, ay + 2, curW * 0.56, 8, 0, 0, Math.PI * 2); ctx.fill();

      // 金属拉丝褶皱罐身（随 p 增加呈现多道波浪折叠边！）
      const folds = 6;
      ctx.beginPath();
      ctx.moveTo(cx - curW * 0.48, topY + 6);
      for (let i = 1; i < folds; i++) {
        const t = i / folds;
        const bulge = p * Math.sin(t * Math.PI * 3.5) * 14 * Math.sin(t * Math.PI);
        ctx.lineTo(cx - curW * 0.5 - bulge, topY + 6 + t * (curH - 12));
      }
      ctx.lineTo(cx - curW * 0.46, ay - 2);
      ctx.quadraticCurveTo(cx, ay + 4, cx + curW * 0.46, ay - 2);
      for (let i = folds - 1; i >= 1; i--) {
        const t = i / folds;
        const bulge = p * Math.sin(t * Math.PI * 3.5 + 0.6) * 14 * Math.sin(t * Math.PI);
        ctx.lineTo(cx + curW * 0.5 + bulge, topY + 6 + t * (curH - 12));
      }
      ctx.lineTo(cx + curW * 0.48, topY + 6);
      ctx.closePath();

      const cg = ctx.createLinearGradient(cx - curW * 0.55, 0, cx + curW * 0.55, 0);
      cg.addColorStop(0, '#7A0914'); cg.addColorStop(0.24, '#F52236'); cg.addColorStop(0.42, '#FF7A85');
      cg.addColorStop(0.60, '#D90429'); cg.addColorStop(0.86, '#9B0A18'); cg.addColorStop(1, '#59040C');
      ctx.fillStyle = cg; ctx.fill();

      // 白色飘带反光装饰 + 褶皱高光折痕
      ctx.save(); ctx.clip();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)'; ctx.lineWidth = Math.max(2.5, 9 * (1 - p * 0.6));
      ctx.beginPath();
      ctx.moveTo(cx - curW * 0.6, topY + curH * 0.62);
      ctx.bezierCurveTo(cx - curW * 0.15, topY + curH * 0.30, cx + curW * 0.15, topY + curH * 0.78, cx + curW * 0.6, topY + curH * 0.42);
      ctx.stroke();
      if (p > 0.12) {
        // 金属压皱暗折痕与亮银折线
        for (let i = 1; i <= 4; i++) {
          const fy = topY + (i / 5) * curH;
          ctx.strokeStyle = `rgba(30, 0, 5, ${0.35 * p})`; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(cx - curW * 0.55, fy); ctx.lineTo(cx + curW * 0.55, fy + (i % 2 ? 3 : -3)); ctx.stroke();
          ctx.strokeStyle = `rgba(255, 230, 235, ${0.42 * p})`; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(cx - curW * 0.52, fy - 1.5); ctx.lineTo(cx + curW * 0.52, fy + (i % 2 ? 1.5 : -4.5)); ctx.stroke();
        }
      }
      // 冰镇罐壁凝水珠
      if (p < 0.7) {
        ctx.fillStyle = 'rgba(255,255,255,0.58)';
        [[-22, 0.25], [14, 0.35], [-10, 0.68], [24, 0.72], [4, 0.48]].forEach(([dx, ty]) => {
          ctx.beginPath(); ctx.arc(cx + dx, topY + curH * ty, 2.2, 0, Math.PI * 2); ctx.fill();
        });
      }
      ctx.restore();

      // 顶部银色拉丝铝盖 + 拉环
      const lidG = ctx.createLinearGradient(cx - curW * 0.46, 0, cx + curW * 0.46, 0);
      lidG.addColorStop(0, '#94A3B8'); lidG.addColorStop(0.38, '#F8FAFC'); lidG.addColorStop(0.75, '#CBD5E1'); lidG.addColorStop(1, '#64748B');
      ctx.fillStyle = lidG;
      ctx.beginPath(); ctx.ellipse(cx, topY + 6, curW * 0.46, Math.max(4, 9 * (1 - p * 0.35)), 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(cx + 4, topY + 6, 10, 3.5, 0, 0, Math.PI * 2); ctx.stroke();

    } else if (m.id === 'crystal') {
      // 2. 高压光学水晶球（置于黑色防滑橡胶环上，内部应力裂纹随压力疯狂蔓延直至 48T 炸碎！）
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.ellipse(cx, ay - 2, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.2; ctx.stroke();

      if (!shattered) {
        const R = 56;
        const squ = p * 0.08;
        const rx = R * (1 + squ), ry = R * (1 - squ);
        const by = ay - ry - 2;
        // 球底透光焦散光斑
        const cg = ctx.createRadialGradient(cx, ay, 4, cx, ay, 48);
        cg.addColorStop(0, 'rgba(186, 242, 255, 0.72)'); cg.addColorStop(1, 'rgba(120, 210, 255, 0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(cx, ay, 48, 12, 0, 0, Math.PI * 2); ctx.fill();

        // 水晶球本体
        const g = ctx.createRadialGradient(cx - rx * 0.32, by - ry * 0.32, 6, cx, by, rx * 1.05);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
        g.addColorStop(0.28, 'rgba(196, 244, 255, 0.74)');
        g.addColorStop(0.68, 'rgba(130, 198, 255, 0.56)');
        g.addColorStop(0.92, 'rgba(168, 130, 255, 0.62)');
        g.addColorStop(1, 'rgba(255, 255, 255, 0.92)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(cx, by, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)'; ctx.lineWidth = 1.8; ctx.stroke();

        // 内部压力蛛网裂纹（随压力增加从上下受压接触点向球心炸裂扩散！）
        ctx.save();
        ctx.beginPath(); ctx.ellipse(cx, by, rx - 1, ry - 1, 0, 0, Math.PI * 2); ctx.clip();
        for (const cr of crystalCracks) {
          if (p < cr.startAt) continue;
          const growth = Math.min(1, (p - cr.startAt) / 0.25);
          const L = rx * cr.len * growth;
          const ox = cx, oy = by;
          const mx = ox + Math.cos(cr.midA) * L * 0.52, my = oy + Math.sin(cr.midA) * L * 0.52;
          const ex = ox + Math.cos(cr.a) * L, ey = oy + Math.sin(cr.a) * L;
          ctx.strokeStyle = 'rgba(140, 232, 255, 0.65)'; ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(mx, my); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(mx, my); ctx.lineTo(ex, ey); ctx.stroke();
        }
        // 上下压板接触点高应力白光晕（体现 40T 高压死死顶住刚性玻璃球！）
        if (p > 0.08) {
          const stG = ctx.createRadialGradient(cx, by - ry + 2, 1, cx, by - ry + 2, 18 + p * 16);
          stG.addColorStop(0, `rgba(255, 255, 255, ${(0.55 + p * 0.42).toFixed(2)})`);
          stG.addColorStop(0.5, `rgba(186, 230, 253, ${(0.28 + p * 0.32).toFixed(2)})`);
          stG.addColorStop(1, 'rgba(186, 230, 253, 0)');
          ctx.fillStyle = stG;
          ctx.beginPath(); ctx.arc(cx, by - ry + 2, 18 + p * 16, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();

        // 弯曲影棚窗光高光
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(cx, by, rx * 0.72, -Math.PI * 0.84, -Math.PI * 0.58); ctx.stroke();
      } else {
        // 炸碎后留在铁砧上的晶莹水晶碎渣底堆
        for (let i = 0; i < 24; i++) {
          const sx = cx + ((i * 37) % 130) - 65;
          const sy = ay - 2 - (i % 4) * 2.2;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(224,248,255,0.85)' : 'rgba(186,230,253,0.75)';
          ctx.beginPath(); ctx.moveTo(sx - 4, sy); ctx.lineTo(sx + 1, sy - 5); ctx.lineTo(sx + 5, sy + 1); ctx.closePath(); ctx.fill();
        }
      }

    } else if (m.id === 'lipstick') {
      // 3. 五支奢华金管丝绒口红并排齐压（压出饱满光滑丝绒彩膏铺满铁砧！）
      const baseH = 44, bulletFullH = 54;
      const curBulletH = Math.max(4, bulletFullH * (1 - p * 0.92));
      const spread = p * 22;

      // 先画压挤后向四周铺开的浓郁丝绒口红膏带！
      if (p > 0.08) {
        LIP_COLS.forEach((lc, i) => {
          const lx = cx + (i - 2) * 34;
          const sg = ctx.createRadialGradient(lx - 4, ay - baseH - 2, 2, lx, ay - baseH, 16 + spread * 1.45);
          sg.addColorStop(0, lc.hi); sg.addColorStop(0.55, lc.main); sg.addColorStop(1, lc.dark);
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.ellipse(lx, ay - baseH + p * 8, 12 + spread * 1.35, 5 + p * 12, 0, 0, Math.PI * 2);
          ctx.fill();
          // 丝绒高光弧
          ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(lx, ay - baseH + p * 8, 8 + spread * 0.7, -2.4, -0.8); ctx.stroke();
        });
      }

      LIP_COLS.forEach((lc, i) => {
        const lx = cx + (i - 2) * 34;
        const tubeH = Math.max(16, baseH * (1 - Math.max(0, p - 0.72) * 1.4));
        const tubeTop = ay - tubeH;
        // 丝绒膏体（斜切唇膏头随压力压扁加宽！）
        if (curBulletH > 5) {
          const bw = 18 + p * 16;
          const bg = ctx.createLinearGradient(lx - bw / 2, 0, lx + bw / 2, 0);
          bg.addColorStop(0, lc.dark); bg.addColorStop(0.35, lc.hi); bg.addColorStop(0.7, lc.main); bg.addColorStop(1, lc.dark);
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.moveTo(lx - bw / 2, tubeTop);
          ctx.lineTo(lx - bw / 2, tubeTop - curBulletH + (1 - p) * 10);
          ctx.lineTo(lx + bw / 2, tubeTop - curBulletH);
          ctx.lineTo(lx + bw / 2, tubeTop);
          ctx.closePath(); ctx.fill();
        }
        // 拉丝金管底座
        const gg = ctx.createLinearGradient(lx - 13, 0, lx + 13, 0);
        gg.addColorStop(0, '#854D0E'); gg.addColorStop(0.35, '#FEF08A'); gg.addColorStop(0.68, '#D97706'); gg.addColorStop(1, '#713F12');
        ctx.fillStyle = gg;
        ctx.beginPath(); ctx.roundRect(lx - 13, tubeTop, 26, tubeH, [3, 3, 2, 2]); ctx.fill();
        ctx.fillStyle = '#1E242B';
        ctx.fillRect(lx - 13, tubeTop + tubeH * 0.62, 26, tubeH * 0.38);
      });

    } else if (m.id === 'chalk') {
      // 4. 7 支彩虹粉笔束（压裂崩断成散落粉笔段 + 蓬松彩粉堆！）
      const fullH = 104, curH = Math.max(14, fullH * (1 - p * 0.86));
      if (p > 0.15) {
        // 压碎散落在铁砧上的彩虹粉笔末堆
        CHALK_COLS.forEach((col, i) => {
          const px = cx + (i - 3) * 24;
          ctx.fillStyle = col; ctx.globalAlpha = 0.72;
          ctx.beginPath(); ctx.ellipse(px, ay - 2, 16 + p * 18, 5 + p * 8, 0, Math.PI, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
      }
      CHALK_COLS.forEach((col, i) => {
        const tilt = p * (i - 3) * 0.24;
        const spreadX = (i - 3) * (16 + p * 11);
        ctx.save();
        ctx.translate(cx + spreadX, ay - curH * 0.5);
        ctx.rotate(tilt);
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.roundRect(-7, -curH * 0.5, 14, curH, 3); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        ctx.fillRect(-5, -curH * 0.5, 4, curH);
        ctx.restore();
      });
      if (p < 0.45) {
        // 黑色橡胶捆扎圈（压到 45% 绷断消失！）
        ctx.fillStyle = '#1E293B';
        ctx.beginPath(); ctx.roundRect(cx - 60, ay - curH * 0.52, 120, 6, 3); ctx.fill();
      }

    } else if (m.id === 'orbeez') {
      // 5. 透明亚克力水宝宝压缸（54 颗高饱和宝石水宝宝逐层爆汁！）
      const cw = 152, ch = 108;
      // 压缸后壁
      ctx.fillStyle = 'rgba(220, 245, 255, 0.22)';
      ctx.beginPath(); ctx.roundRect(cx - cw / 2, ay - ch, cw, ch, [6, 6, 4, 4]); ctx.fill();
      // 水宝宝珠
      const topLimit = ay - ch * (1 - p * 0.85);
      for (const ob of orbeez) {
        if (ob.popped) continue;
        const ox = cx + ob.ox, oy = Math.max(topLimit + ob.r, ay + ob.oy);
        const r = ob.r;
        const g = ctx.createRadialGradient(ox - r * 0.3, oy - r * 0.3, 1, ox, oy, r);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.38, ob.col); g.addColorStop(1, ob.col);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.beginPath(); ctx.arc(ox - r * 0.32, oy - r * 0.32, r * 0.22, 0, Math.PI * 2); ctx.fill();
      }
      // 透明亚克力前壁反光
      const gl = ctx.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0);
      gl.addColorStop(0, 'rgba(255,255,255,0.45)'); gl.addColorStop(0.22, 'rgba(255,255,255,0.05)');
      gl.addColorStop(0.82, 'rgba(255,255,255,0.06)'); gl.addColorStop(1, 'rgba(255,255,255,0.42)');
      ctx.fillStyle = gl;
      ctx.beginPath(); ctx.roundRect(cx - cw / 2, ay - ch, cw, ch, [6, 6, 4, 4]); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- 保留并美化 4 种嵌压底座的压痕与 8 款高拟真金属/宝石道具 ----------
  function drawMaterialRim(ctx, item, x, surfaceY, depthRatio, seed) {
    if (depthRatio <= 0.03) return;
    const b = M(), hw = item.w * 0.56;
    ctx.save();
    if (b.id === 'foam') {
      ctx.fillStyle = b.crater;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const j = 0.92 + Math.sin(a * 5 + seed) * 0.14;
        const px = x + Math.cos(a) * hw * 1.12 * j, py = surfaceY + 1 + Math.sin(a) * (6.8 + depthRatio * 3.5) * j;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      for (const side of [-1, 1]) {
        const px = x + side * (hw + 4 + depthRatio * 6);
        ctx.fillStyle = '#6AC478';
        ctx.beginPath(); ctx.ellipse(px, surfaceY + 2, 10 + depthRatio * 10, 3 + depthRatio * 6, 0, Math.PI, Math.PI * 2); ctx.fill();
      }
    } else if (b.id === 'wax') {
      ctx.fillStyle = b.crater;
      ctx.beginPath(); ctx.ellipse(x, surfaceY + 1, hw * 1.04, 6, 0, 0, Math.PI * 2); ctx.fill();
      const curlR = 4 + depthRatio * 10;
      for (const side of [-1, 1]) {
        const cxWax = x + side * (hw + curlR * 0.35), cyWax = surfaceY - curlR * 0.45;
        const wg = ctx.createRadialGradient(cxWax - 2, cyWax - 3, 1, cxWax, cyWax, curlR * 1.2);
        wg.addColorStop(0, '#FFF5C2'); wg.addColorStop(0.55, '#FFD054'); wg.addColorStop(1, '#D6941A');
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.ellipse(cxWax, cyWax, curlR * 1.15, curlR * 0.85, side * 0.35, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#FFE89A'; ctx.lineWidth = 2.6 + depthRatio * 2.4;
      ctx.beginPath(); ctx.ellipse(x, surfaceY + 2, hw * 1.08, 6.5, 0, 0.15, Math.PI - 0.15); ctx.stroke();
    } else if (b.id === 'sand') {
      ctx.fillStyle = b.crater;
      ctx.beginPath(); ctx.ellipse(x, surfaceY + 1, hw * 1.08, 6.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120, 46, 66, 0.45)'; ctx.lineWidth = 1.6;
      const crackLen = 10 + depthRatio * 22;
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(x + side * hw, surfaceY + 2);
        ctx.lineTo(x + side * (hw + crackLen * 0.55), surfaceY + 7);
        ctx.lineTo(x + side * (hw + crackLen), surfaceY + 15 + depthRatio * 10); ctx.stroke();
      }
    } else {
      ctx.fillStyle = b.crater;
      ctx.beginPath(); ctx.ellipse(x, surfaceY + 1, hw, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (depthRatio >= 0.99) {
      ctx.fillStyle = item.col;
      ctx.beginPath(); ctx.ellipse(x, surfaceY + 1, item.w * 0.44, 3.8, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawEmbedItem(ctx, item, x, surfaceY, depthRatio, spinAngle = 0, seed = 1) {
    const m = M();
    const sink = depthRatio * (item.h - 2);
    const topY = surfaceY - item.h + sink;

    // 落地接触环境遮蔽软影（让 3D 道具真正“坐”在底座表面，随压入收紧！）
    if (depthRatio < 0.92) {
      ctx.save();
      const sAlpha = (1 - depthRatio) * 0.34;
      ctx.fillStyle = `rgba(18, 22, 26, ${sAlpha})`;
      ctx.beginPath();
      ctx.ellipse(x + 3, surfaceY + 2, item.w * (0.48 - depthRatio * 0.08), 6.2 - depthRatio * 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.beginPath(); ctx.rect(x - item.w * 1.4, 0, item.w * 2.8, surfaceY + 3); ctx.clip();
    ctx.translate(x, topY + item.h / 2);
    if (item.spin && spinAngle) ctx.scale(Math.cos(spinAngle * 0.7), 1);

    const hw = item.w / 2, hh = item.h / 2;

    if (item.id === 'ball') {
      // 1. HDRI 镜面镀铬轴承钢珠（弯弧工作室天光 + 金属暗带 + 底座材质环境漫反射 + 双窗高光！）
      const r = hw - 1;
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
      const baseG = ctx.createRadialGradient(-r * 0.32, -r * 0.38, r * 0.06, 0, 0, r * 1.08);
      baseG.addColorStop(0, '#FFFFFF');
      baseG.addColorStop(0.24, '#E2E8F0');
      baseG.addColorStop(0.52, '#64748B');
      baseG.addColorStop(0.76, '#1E293B');
      baseG.addColorStop(1, '#475569');
      ctx.fillStyle = baseG;
      ctx.fillRect(-r, -r, r * 2, r * 2);

      // 弯曲工作室地平线深色反射弧带（金属真镜面质感灵魂！）
      const horG = ctx.createLinearGradient(0, -r * 0.15, 0, r * 0.45);
      horG.addColorStop(0, 'rgba(15, 23, 42, 0)');
      horG.addColorStop(0.45, 'rgba(15, 23, 42, 0.58)');
      horG.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = horG;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.12, r * 1.15, r * 0.32, -0.08, 0, Math.PI * 2);
      ctx.fill();

      // 底部承接当前底座颜色的环境反射光（干花泥绿 / 蜂蜡金 / 软木暖棕 / 动力沙粉！）
      const bounceCol = m.topA || '#CBD5E1';
      const bnG = ctx.createRadialGradient(r * 0.12, r * 0.85, 2, 0, r * 0.72, r * 0.88);
      bnG.addColorStop(0, bounceCol);
      bnG.addColorStop(0.55, 'rgba(226, 232, 240, 0.32)');
      bnG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = bnG;
      ctx.fillRect(-r, 0, r * 2, r);
      ctx.globalAlpha = 1;

      // 工作室柔光箱弯曲高光窗 + 锐利次级亮点
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.38, r * 0.32, r * 0.17, -0.62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.70)';
      ctx.beginPath(); ctx.ellipse(r * 0.42, -r * 0.22, r * 0.11, r * 0.06, 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // 精致边缘反光环
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();

    } else if (item.id === 'dice') {
      // 2. 3/4 立体拉丝精钢骰子（顶面2点 + 正面6点凹铣孔 + 右侧面3点 + 倒角金属棱光！）
      const fw = 36, fh = 36, dx = 13, dy = -11;
      const fx0 = -24, fy0 = -12;

      // 顶面（最亮拉丝钢受光面 + 透视2点）
      const topG = ctx.createLinearGradient(fx0, fy0 + dy, fx0 + fw + dx, fy0);
      topG.addColorStop(0, '#FFFFFF'); topG.addColorStop(0.55, '#E2E8F0'); topG.addColorStop(1, '#CBD5E1');
      ctx.fillStyle = topG;
      ctx.beginPath();
      ctx.moveTo(fx0 + 4, fy0); ctx.lineTo(fx0 + dx + 4, fy0 + dy);
      ctx.lineTo(fx0 + fw + dx - 3, fy0 + dy); ctx.lineTo(fx0 + fw, fy0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1; ctx.stroke();
      // 顶面 2 颗透视椭圆凹点
      [0.32, 0.70].forEach((u, k) => {
        const px = fx0 + fw * u + dx * (k === 0 ? 0.35 : 0.68);
        const py = fy0 + dy * (k === 0 ? 0.35 : 0.68);
        ctx.fillStyle = '#1E293B';
        ctx.beginPath(); ctx.ellipse(px, py, 3.6, 1.8, -0.15, 0, Math.PI * 2); ctx.fill();
      });

      // 右侧面（纵深暗面 + 透视3点）
      const sideG = ctx.createLinearGradient(fx0 + fw, fy0, fx0 + fw + dx, fy0 + fh + dy);
      sideG.addColorStop(0, '#94A3B8'); sideG.addColorStop(0.6, '#64748B'); sideG.addColorStop(1, '#334155');
      ctx.fillStyle = sideG;
      ctx.beginPath();
      ctx.moveTo(fx0 + fw, fy0); ctx.lineTo(fx0 + fw + dx, fy0 + dy);
      ctx.lineTo(fx0 + fw + dx, fy0 + fh + dy - 3); ctx.lineTo(fx0 + fw, fy0 + fh);
      ctx.closePath(); ctx.fill();
      [0.24, 0.50, 0.76].forEach(u => {
        const px = fx0 + fw + dx * u;
        const py = fy0 + dy * u + fh * u;
        ctx.fillStyle = '#0F172A';
        ctx.beginPath(); ctx.ellipse(px, py, 1.7, 3.1, 0.35, 0, Math.PI * 2); ctx.fill();
      });

      // 正面（拉丝钢主面 + 6 颗立体凹铣点：内暗外亮唇！）
      const frontG = ctx.createLinearGradient(fx0, fy0, fx0 + fw, fy0 + fh);
      frontG.addColorStop(0, '#F8FAFC'); frontG.addColorStop(0.42, '#CBD5E1'); frontG.addColorStop(1, '#64748B');
      ctx.fillStyle = frontG;
      ctx.beginPath(); ctx.roundRect(fx0, fy0, fw, fh, 5); ctx.fill();
      // 细微水平金属拉丝纹
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 0.7;
      for (let sy = fy0 + 4; sy < fy0 + fh - 3; sy += 4) {
        ctx.beginPath(); ctx.moveTo(fx0 + 2, sy); ctx.lineTo(fx0 + fw - 2, sy); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.82)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(fx0, fy0, fw, fh, 5); ctx.stroke();

      [[-9, -9], [9, -9], [-9, 0], [9, 0], [-9, 9], [9, 9]].forEach(([ox, oy]) => {
        const px = fx0 + fw * 0.5 + ox, py = fy0 + fh * 0.5 + oy;
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        ctx.beginPath(); ctx.arc(px + 0.7, py + 0.9, 3.0, 0, Math.PI * 2); ctx.fill();
        const pg = ctx.createRadialGradient(px - 0.8, py - 0.8, 0.4, px, py, 3.0);
        pg.addColorStop(0, '#020617'); pg.addColorStop(0.75, '#1E293B'); pg.addColorStop(1, '#475569');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.arc(px, py, 2.9, 0, Math.PI * 2); ctx.fill();
      });

    } else if (item.id === 'gem') {
      // 3. 奢华多面体祖母绿宝石（顶台面 + 6 块独立明暗冠部切面 + 亭部内折射火彩 + 棱角星芒！）
      const outer = [
        [0, -hh], [hw * 0.92, -hh * 0.34], [hw * 0.78, hh * 0.56],
        [0, hh], [-hw * 0.78, hh * 0.56], [-hw * 0.92, -hh * 0.34],
      ];
      const inner = [
        [0, -hh * 0.48], [hw * 0.48, -hh * 0.16], [hw * 0.40, hh * 0.30],
        [0, hh * 0.52], [-hw * 0.40, hh * 0.30], [-hw * 0.48, -hh * 0.16],
      ];
      const facetCols = ['#A7F3D0', '#34D399', '#059669', '#047857', '#065F46', '#6EE7B7'];
      // 6 块环绕立体冠部/亭部切面
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        ctx.fillStyle = facetCols[i];
        ctx.beginPath();
        ctx.moveTo(outer[i][0], outer[i][1]);
        ctx.lineTo(outer[j][0], outer[j][1]);
        ctx.lineTo(inner[j][0], inner[j][1]);
        ctx.lineTo(inner[i][0], inner[i][1]);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(236, 253, 245, 0.55)'; ctx.lineWidth = 0.85; ctx.stroke();
      }
      // 中央八角顶台面（通透翡翠内火渐变）
      const tblG = ctx.createLinearGradient(-hw * 0.4, -hh * 0.45, hw * 0.4, hh * 0.5);
      tblG.addColorStop(0, '#ECFDF5'); tblG.addColorStop(0.32, '#34D399'); tblG.addColorStop(0.75, '#059669'); tblG.addColorStop(1, '#022C22');
      ctx.fillStyle = tblG;
      ctx.beginPath();
      inner.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 1.2; ctx.stroke();

      // 内部交叉折光亮点 + 顶点十字星芒
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.moveTo(inner[0][0], inner[0][1]); ctx.lineTo(inner[1][0], inner[1][1]); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.2;
      const sx = -hw * 0.44, sy = -hh * 0.22;
      ctx.beginPath(); ctx.moveTo(sx - 5, sy); ctx.lineTo(sx + 5, sy); ctx.moveTo(sx, sy - 5); ctx.lineTo(sx, sy + 5); ctx.stroke();

    } else if (item.id === 'nut') {
      // 4. 3/4 透视 CNC 精密不锈钢六角螺母（顶面六角倒角 + 内螺纹深孔 + 3 个立体扳手侧面！）
      const rX = 27, rY = 10, wallH = 18, topY0 = -6;
      const hexTop = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        hexTop.push([Math.cos(a) * rX, topY0 + Math.sin(a) * rY]);
      }
      // 前方可见 3 个立体六角扳手侧面（左亮面、中镜面、右暗面）
      const sideSpecs = [
        { a: 2, b: 1, c0: '#E2E8F0', c1: '#94A3B8' },
        { a: 1, b: 0, c0: '#FFFFFF', c1: '#CBD5E1' },
        { a: 0, b: 5, c0: '#64748B', c1: '#334155' },
      ];
      for (const s of sideSpecs) {
        const p1 = hexTop[s.a], p2 = hexTop[s.b];
        const fg = ctx.createLinearGradient(p1[0], p1[1], p2[0], p2[1] + wallH);
        fg.addColorStop(0, s.c0); fg.addColorStop(1, s.c1);
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
        ctx.lineTo(p2[0], p2[1] + wallH); ctx.lineTo(p1[0], p1[1] + wallH);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.32)'; ctx.lineWidth = 0.9; ctx.stroke();
      }
      // 顶面六角亮面 + 倒角圆环
      const nTopG = ctx.createLinearGradient(-rX, topY0 - rY, rX, topY0 + rY);
      nTopG.addColorStop(0, '#FFFFFF'); nTopG.addColorStop(0.5, '#CBD5E1'); nTopG.addColorStop(1, '#94A3B8');
      ctx.fillStyle = nTopG;
      ctx.beginPath();
      hexTop.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.1; ctx.stroke();

      // 中心深孔内螺纹（多层亮暗螺牙环，机械逼真度爆棚！）
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, topY0, 12.5, 4.8, 0, 0, Math.PI * 2); ctx.clip();
      const holeG = ctx.createLinearGradient(-12, topY0, 12, topY0);
      holeG.addColorStop(0, '#0F172A'); holeG.addColorStop(0.55, '#475569'); holeG.addColorStop(1, '#1E293B');
      ctx.fillStyle = holeG; ctx.fillRect(-14, topY0 - 6, 28, 12);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)'; ctx.lineWidth = 0.8;
      for (let ty = topY0 - 1; ty <= topY0 + 4; ty += 2.1) {
        ctx.beginPath(); ctx.ellipse(0, ty, 11.5, 3.8, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(0, topY0, 12.5, 4.8, 0, 0, Math.PI * 2); ctx.stroke();

    } else if (item.id === 'key') {
      // 5. 3D 立体精铸黄铜机械钥匙（挤出暗边厚度 + 倒角钥匙头浮雕 + 中心铣槽 + 斜切精密牙花！）
      const drawKeyShape = (ox, oy, fill) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(ox, oy - hh + 16, 15.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(ox - 5, oy - hh + 28, 10, item.h - 29, [2, 2, 3, 3]);
        ctx.fill();
        // 精密斜切齿牙
        ctx.beginPath();
        ctx.moveTo(ox + 4, oy + hh - 26);
        ctx.lineTo(ox + 13, oy + hh - 24); ctx.lineTo(ox + 13, oy + hh - 19);
        ctx.lineTo(ox + 8, oy + hh - 17);  ctx.lineTo(ox + 14, oy + hh - 13);
        ctx.lineTo(ox + 14, oy + hh - 7);  ctx.lineTo(ox + 9, oy + hh - 5);
        ctx.lineTo(ox + 4, oy + hh - 4);
        ctx.closePath(); ctx.fill();
      };
      // 右侧 3D 挤出暗金厚度层
      drawKeyShape(3.2, 1.5, '#78350F');
      // 主面抛光黄铜渐变
      const kg = ctx.createLinearGradient(-16, -hh, 16, hh);
      kg.addColorStop(0, '#FEF9C3'); kg.addColorStop(0.28, '#FBBF24'); kg.addColorStop(0.7, '#D97706'); kg.addColorStop(1, '#92400E');
      drawKeyShape(0, 0, kg);
      // 钥匙头内圈浮雕边框 + 立体穿孔
      ctx.strokeStyle = 'rgba(255, 251, 235, 0.72)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, -hh + 16, 12.2, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#451A03';
      ctx.beginPath(); ctx.arc(0.8, -hh + 12.5, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = m.topA || '#E2E8F0';
      ctx.beginPath(); ctx.arc(-0.5, -hh + 12, 3.8, 0, Math.PI * 2); ctx.fill();
      // 钥匙颈部车削装饰环 + 杆身中心铣槽高光
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-6.5, -hh + 29, 13, 3.5);
      ctx.fillStyle = 'rgba(120, 53, 15, 0.45)';
      ctx.fillRect(-1.8, -hh + 34, 2.2, item.h - 38);
      ctx.fillStyle = 'rgba(255, 251, 235, 0.72)';
      ctx.fillRect(0.5, -hh + 34, 1.5, item.h - 38);

    } else if (item.id === 'spike') {
      // 6. 3D 锻造红铜半球铆钉（立体弧面铜帽 + 阶梯颈环 + 锥形立体金属钉身！）
      // 下方锥形红铜钉身（圆柱明暗过渡 + 棱面反光）
      const shG = ctx.createLinearGradient(-10, 0, 10, 0);
      shG.addColorStop(0, '#5C220D'); shG.addColorStop(0.32, '#FDBA74'); shG.addColorStop(0.58, '#C2410C'); shG.addColorStop(1, '#431407');
      ctx.fillStyle = shG;
      ctx.beginPath();
      ctx.moveTo(-8.5, -hh + 17); ctx.lineTo(8.5, -hh + 17);
      ctx.lineTo(4.2, hh - 4); ctx.lineTo(0, hh); ctx.lineTo(-4.2, hh - 4);
      ctx.closePath(); ctx.fill();
      // 钉帽底缘暗影托盘
      ctx.fillStyle = '#431407';
      ctx.beginPath(); ctx.ellipse(0, -hh + 17, 18.5, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      // 立体穹顶红铜蘑菇帽
      const capG = ctx.createRadialGradient(-6, -hh + 6, 2, 0, -hh + 14, 20);
      capG.addColorStop(0, '#FFEDD5'); capG.addColorStop(0.30, '#FB923C'); capG.addColorStop(0.72, '#B45309'); capG.addColorStop(1, '#5C220D');
      ctx.fillStyle = capG;
      ctx.beginPath();
      ctx.ellipse(0, -hh + 15, 19, 6.2, 0, 0, Math.PI);
      ctx.arc(0, -hh + 15, 19, Math.PI, 0, false);
      ctx.closePath(); ctx.fill();
      // 铜帽弧顶镜面高光
      ctx.fillStyle = 'rgba(255, 247, 237, 0.72)';
      ctx.beginPath(); ctx.ellipse(-6.5, -hh + 6, 6.5, 3.0, -0.35, 0, Math.PI * 2); ctx.fill();

    } else if (item.id === 'dowel') {
      // 7. 3D 实木直纹螺纹榫（顶面椭圆年轮端面 + 倒角肩部 + 7 道立体凹槽木楞！）
      const rX = 16, rY = 5.5, topY0 = -hh + 7;
      // 圆柱木身主体
      const dg = ctx.createLinearGradient(-rX, 0, rX, 0);
      dg.addColorStop(0, '#7C4B26'); dg.addColorStop(0.32, '#EBC396'); dg.addColorStop(0.65, '#C48C54'); dg.addColorStop(1, '#5C3416');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.moveTo(-rX, topY0); ctx.lineTo(rX, topY0);
      ctx.lineTo(rX, hh - 4); ctx.ellipse(0, hh - 4, rX, 4.5, 0, 0, Math.PI);
      ctx.closePath(); ctx.fill();
      // 7 道立体压纹木楞凹槽（深槽 + 亮脊配对！）
      [-11, -7, -3, 1, 5, 9, 13].forEach(ox => {
        ctx.strokeStyle = 'rgba(68, 36, 14, 0.42)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(ox, topY0 + 3); ctx.lineTo(ox, hh - 3); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 238, 214, 0.34)'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(ox + 1.3, topY0 + 3); ctx.lineTo(ox + 1.3, hh - 3); ctx.stroke();
      });
      // 顶部倒角椭圆端面 + 木质年轮
      const capG = ctx.createRadialGradient(-4, topY0 - 1, 1, 0, topY0, rX);
      capG.addColorStop(0, '#F7DFC0'); capG.addColorStop(0.75, '#D7A572'); capG.addColorStop(1, '#9E6838');
      ctx.fillStyle = capG;
      ctx.beginPath(); ctx.ellipse(0, topY0, rX, rY, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120, 68, 28, 0.36)'; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.ellipse(0, topY0, rX * 0.62, rY * 0.58, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, topY0, rX * 0.28, rY * 0.28, 0, 0, Math.PI * 2); ctx.stroke();

    } else {
      // 8. 3D 天然红酒软木塞（顶面倒角椭圆 + 立体微锥圆柱 + 自然软木气孔纹理 + 复古酒庄印记！）
      const rTop = 19, rBot = 15.5, rY = 5.8, topY0 = -hh + 7;
      const cg = ctx.createLinearGradient(-rTop, 0, rTop, 0);
      cg.addColorStop(0, '#966838'); cg.addColorStop(0.32, '#E9C68D'); cg.addColorStop(0.68, '#C89858'); cg.addColorStop(1, '#754C24');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(-rTop, topY0); ctx.lineTo(rTop, topY0);
      ctx.lineTo(rBot, hh - 4); ctx.ellipse(0, hh - 4, rBot, 4.5, 0, 0, Math.PI);
      ctx.closePath(); ctx.fill();

      // 确定性天然软木气孔暗斑（不闪烁！）
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-rTop, topY0); ctx.lineTo(rTop, topY0);
      ctx.lineTo(rBot, hh - 4); ctx.ellipse(0, hh - 4, rBot, 4.5, 0, 0, Math.PI);
      ctx.closePath(); ctx.clip();
      for (let i = 0; i < 28; i++) {
        const px = (((i * 37 + seed * 13) % 34) - 17);
        const py = topY0 + 6 + ((i * 23 + seed * 7) % (item.h - 14));
        ctx.fillStyle = i % 3 === 0 ? 'rgba(92, 52, 20, 0.36)' : 'rgba(255, 240, 210, 0.22)';
        ctx.beginPath(); ctx.ellipse(px, py, 1.4 + (i % 3) * 0.8, 0.9 + (i % 2) * 0.5, (i % 5) * 0.4, 0, Math.PI * 2); ctx.fill();
      }
      // 复古波尔多红酒庄烙印装饰
      ctx.fillStyle = 'rgba(110, 38, 32, 0.42)';
      ctx.font = '800 7.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('CHÂTEAU', 0, 3);
      ctx.font = '700 6.5px ui-monospace, monospace';
      ctx.fillText('· 1998 ·', 0, 12);
      ctx.restore();

      // 顶部倒角椭圆盖面
      const cTopG = ctx.createRadialGradient(-4, topY0 - 1, 1, 0, topY0, rTop);
      cTopG.addColorStop(0, '#F5DCB0'); cTopG.addColorStop(0.7, '#D8AD6C'); cTopG.addColorStop(1, '#A4753C');
      ctx.fillStyle = cTopG;
      ctx.beginPath(); ctx.ellipse(0, topY0, rTop, rY, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 245, 224, 0.55)'; ctx.lineWidth = 1; ctx.stroke();
    }

    ctx.restore();
    drawMaterialRim(ctx, item, x, surfaceY, depthRatio, seed);
  }

  function draw(ctx) {
    const m = M();
    const ay = anvilY();
    const mountY = 82;

    // 1. 重型工业机架：双铬镀导柱 + 加强筋角铁 + 宽大精加工钢砧工作台
    ctx.save();
    for (const side of [-1, 1]) {
      const px = cx + side * 134;
      // 拉丝镀铬钢柱
      const pg = ctx.createLinearGradient(px - 10, 0, px + 10, 0);
      pg.addColorStop(0, '#334155'); pg.addColorStop(0.28, '#E2E8F0'); pg.addColorStop(0.58, '#64748B'); pg.addColorStop(1, '#1E293B');
      ctx.fillStyle = pg; ctx.fillRect(px - 10, mountY + 14, 20, ay - mountY + 4);
      // 底座法兰与六角螺栓
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.roundRect(px - 16, ay - 10, 32, 16, 4); ctx.fill();
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath(); ctx.arc(px - 9, ay - 2, 2.5, 0, Math.PI * 2); ctx.arc(px + 9, ay - 2, 2.5, 0, Math.PI * 2); ctx.fill();
    }

    // 宽厚精加工钢砧块（压万物直接置于钢砧面上！）
    const anvilG = ctx.createLinearGradient(0, ay, 0, ay + 30);
    anvilG.addColorStop(0, '#64748B'); anvilG.addColorStop(0.18, '#94A3B8'); anvilG.addColorStop(0.32, '#475569'); anvilG.addColorStop(1, '#1E293B');
    ctx.fillStyle = anvilG;
    ctx.beginPath(); ctx.roundRect(cx - 154, ay, 308, 30, [6, 6, 4, 4]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.fillRect(cx - 150, ay + 1, 300, 2);

    // 工业机床深灰底座台面
    const tblG = ctx.createLinearGradient(0, ay + 28, 0, H + 80);
    tblG.addColorStop(0, '#333A46'); tblG.addColorStop(1, '#1B2029');
    ctx.fillStyle = tblG; ctx.fillRect(0, ay + 28, W, H + 100);
    ctx.restore();

    // 2. 物品渲染（压爆模式直接置于钢砧；嵌压模式置于 3D 底座）
    let contactY, bottomY, headW, crushLiveTopY = null;
    if (m.kind === 'crush') {
      drawCrushProp(ctx, ay);
      const p = progress;
      const propH = m.id === 'can' ? 126 : m.id === 'crystal' ? 114 : m.id === 'lipstick' ? 98 : m.id === 'chalk' ? 104 : 108;
      contactY = ay - propH;
      bottomY = ay - (m.id === 'can' ? 15 : m.id === 'lipstick' ? 16 : 12);
      headW = m.id === 'orbeez' ? 136 : 176;
      // 精确贴合物体实时顶面坐标（彻底杜绝刚性水晶球/口红/粉笔/汽水罐穿模！）
      if (m.id === 'crystal') {
        if (!shattered) {
          const ry = 56 * (1 - p * 0.08);
          crushLiveTopY = ay - ry * 2 - 2; // 压板死死贴紧水晶球顶点，绝不穿透球体！
        } else {
          const slam = Math.min(1, Math.max(0, (p - 0.86) / 0.14));
          crushLiveTopY = (ay - 104) + ((ay - 12) - (ay - 104)) * slam; // 炸碎瞬间重锤直落铁砧！
        }
      } else if (m.id === 'lipstick') {
        const tubeH = Math.max(16, 44 * (1 - Math.max(0, p - 0.72) * 1.4));
        const curBulletH = Math.max(4, 54 * (1 - p * 0.92));
        crushLiveTopY = ay - tubeH - curBulletH + 1;
      } else if (m.id === 'can') {
        crushLiveTopY = ay - Math.max(15, 126 * (1 - p * 0.88)) + 2;
      } else if (m.id === 'chalk') {
        crushLiveTopY = ay - Math.max(14, 104 * (1 - p * 0.86));
      } else {
        crushLiveTopY = ay - 108 * (1 - p * 0.85);
      }
    } else {
      const surfaceY = ay - 110;
      const blockW = 208, blockH = 110, topDepth = 34;
      const bx = cx + blockOffset - blockW / 2;
      ctx.save();
      const tg = ctx.createLinearGradient(bx, surfaceY - topDepth, bx, surfaceY);
      tg.addColorStop(0, m.topA); tg.addColorStop(1, m.topB);
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(bx + 16, surfaceY - topDepth); ctx.lineTo(bx + blockW - 16, surfaceY - topDepth);
      ctx.lineTo(bx + blockW, surfaceY + 8); ctx.lineTo(bx, surfaceY + 8); ctx.closePath(); ctx.fill();

      if (m.id === 'sand') {
        const lh = (blockH - 8) / m.layers.length;
        m.layers.forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(bx, surfaceY + 8 + i * lh, blockW, lh + 1); });
      } else {
        const fg = ctx.createLinearGradient(bx, surfaceY + 8, bx, surfaceY + blockH);
        fg.addColorStop(0, m.frontA); fg.addColorStop(1, m.frontB);
        ctx.fillStyle = fg; ctx.fillRect(bx, surfaceY + 8, blockW, blockH - 8);
        if (m.id === 'wood') {
          ctx.strokeStyle = m.grain; ctx.lineWidth = 1.4;
          for (let i = 0; i < 9; i++) {
            const gy = surfaceY + 18 + i * 10;
            ctx.beginPath(); ctx.moveTo(bx + 6, gy);
            ctx.bezierCurveTo(bx + blockW * 0.33, gy + Math.sin(i + woodSeed) * 4, bx + blockW * 0.66, gy - Math.cos(i) * 4, bx + blockW - 6, gy); ctx.stroke();
          }
        } else if (m.id === 'foam') {
          for (let i = 0; i < 120; i++) {
            const px = bx + ((i * 43 + woodSeed * 19) % (blockW - 10)) + 5;
            const py = surfaceY - 22 + ((i * 29 + woodSeed * 11) % (blockH + 20));
            ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(10,36,15,0.22)';
            ctx.beginPath(); ctx.arc(px, py, 1.3 + (i % 2) * 0.6, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(bx, surfaceY + 8); ctx.lineTo(bx + blockW, surfaceY + 8); ctx.stroke();
      ctx.restore();

      for (const p of settledPiles) {
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.onTable ? cx + p.relX : cx + blockOffset + p.relX, p.y, p.sz * 0.72, 0, Math.PI * 2); ctx.fill();
      }
      const objSurfaceY = surfaceY - 12;
      for (const s of slots) drawEmbedItem(ctx, s.item, cx + blockOffset + s.offsetX, objSurfaceY, 1, s.angle, s.seed);
      if (slotIdx < SLOT_OFFSETS.length) {
        drawEmbedItem(ctx, IT(), cx + blockOffset + SLOT_OFFSETS[slotIdx], objSurfaceY, progress, IT().spin ? progress * 1.1 : 0, woodSeed + slotIdx * 7);
      }
      const curItemH = slotIdx < SLOT_OFFSETS.length ? IT().h : 46;
      contactY = objSurfaceY - curItemH;
      bottomY = objSurfaceY - 1;
      headW = 92;
    }

    // 3. 彩色粉尘云 & 飞溅碎渣/玻璃片/可乐白沫
    for (const d of crushDust) {
      ctx.save(); ctx.globalAlpha = Math.max(0, d.life * 0.42);
      const dg = ctx.createRadialGradient(d.x, d.y, 2, d.x, d.y, d.r);
      dg.addColorStop(0, d.col); dg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (const p of crushParticles) {
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.col;
      if (p.kind === 'shard') {
        ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.lineTo(p.r * 0.75, 0); ctx.lineTo(0, p.r * 0.85); ctx.lineTo(-p.r * 0.65, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.9; ctx.stroke();
      } else if (p.kind === 'chunk') {
        ctx.fillRect(-p.r * 0.6, -p.r * 0.4, p.r * 1.2, p.r * 0.8);
      } else {
        ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    for (const d of debris) {
      ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot); ctx.fillStyle = d.col;
      ctx.fillRect(-d.sz * 0.5, -d.sz * 0.4, d.sz, d.sz * 0.8); ctx.restore();
    }

    // 4. 重型工业液压横梁 + 大尺寸吨位仪表盘 + 镀铬液压缸杆 + 宽幅钢制压板
    const topRestY = Math.max(mountY + 92, contactY - 62);
    let headBottomY;
    if (pistonY <= 0.30) {
      const targetContact = crushLiveTopY !== null ? Math.min(contactY, crushLiveTopY) : contactY;
      headBottomY = topRestY + (targetContact - topRestY) * (pistonY / 0.30);
    } else if (crushLiveTopY !== null) {
      headBottomY = crushLiveTopY;
    } else {
      headBottomY = contactY + (bottomY - contactY) * ((pistonY - 0.30) / 0.70);
    }

    ctx.save();
    // 顶部重型横梁 + 铆钉
    const beamG = ctx.createLinearGradient(0, mountY, 0, mountY + 34);
    beamG.addColorStop(0, '#475569'); beamG.addColorStop(0.5, '#27303F'); beamG.addColorStop(1, '#151A23');
    ctx.fillStyle = beamG;
    ctx.beginPath(); ctx.roundRect(cx - 152, mountY, 304, 34, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.4; ctx.stroke();

    // 左侧高清模拟压力表盘 + 右侧 LED 实时吨位屏
    const gx = cx - 106, gy = mountY + 17;
    ctx.fillStyle = '#F8FAFC'; ctx.beginPath(); ctx.arc(gx, gy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2; ctx.stroke();
    const gAng = -Math.PI * 0.82 + (shattered ? 0 : progress) * Math.PI * 1.62;
    ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(gAng) * 9.5, gy + Math.sin(gAng) * 9.5); ctx.stroke();
    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(gx, gy, 2.2, 0, Math.PI * 2); ctx.fill();

    // 右侧工业数码 LED 吨位窗
    const ledTon = (shattered ? 0 : progress * m.maxTon).toFixed(1);
    ctx.fillStyle = '#0B111C'; ctx.beginPath(); ctx.roundRect(cx + 66, mountY + 6, 70, 22, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = progress > 0.72 ? '#FF4D6D' : '#38BDF8';
    ctx.font = '800 11.5px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${ledTon} T`, cx + 101, mountY + 17.5);

    // 液压油缸套筒
    ctx.fillStyle = '#1E2532';
    ctx.beginPath(); ctx.roundRect(cx - 46, mountY + 30, 92, 22, [0, 0, 8, 8]); ctx.fill();

    // 精加工镀铬活塞杆（支持黄金压头皮肤！）
    const isGold = typeof PopGrowth !== 'undefined' && PopGrowth.getEquipped('press') === 'gold';
    const rodW = 54, rodTop = mountY + 48;
    const rg = ctx.createLinearGradient(cx - rodW / 2, 0, cx + rodW / 2, 0);
    if (isGold) {
      rg.addColorStop(0, '#9A6B16'); rg.addColorStop(0.28, '#FFF3B0'); rg.addColorStop(0.55, '#EAB308'); rg.addColorStop(1, '#713F12');
    } else {
      rg.addColorStop(0, '#334155'); rg.addColorStop(0.26, '#F1F5F9'); rg.addColorStop(0.55, '#64748B'); rg.addColorStop(1, '#1E293B');
    }
    ctx.fillStyle = rg;
    ctx.fillRect(cx - rodW / 2, rodTop, rodW, Math.max(0, headBottomY - 38 - rodTop));

    // 重型倒角钢压板（带黄黑工业安全警示条纹！）
    const headH = 38;
    const hg = ctx.createLinearGradient(cx - headW / 2, 0, cx + headW / 2, 0);
    if (isGold) {
      hg.addColorStop(0, '#854D0E'); hg.addColorStop(0.32, '#FEF08A'); hg.addColorStop(0.68, '#CA8A04'); hg.addColorStop(1, '#713F12');
    } else {
      hg.addColorStop(0, '#1E2530'); hg.addColorStop(0.30, '#64748B'); hg.addColorStop(0.68, '#334155'); hg.addColorStop(1, '#0F172A');
    }
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.roundRect(cx - headW / 2, headBottomY - headH, headW, headH, [5, 5, 4, 4]); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.5; ctx.stroke();

    // 工业黄黑斜纹警示条
    ctx.save();
    ctx.beginPath(); ctx.roundRect(cx - headW / 2 + 8, headBottomY - headH + 6, headW - 16, 7, 2); ctx.clip();
    ctx.fillStyle = '#F59E0B'; ctx.fillRect(cx - headW / 2 + 8, headBottomY - headH + 6, headW - 16, 7);
    ctx.fillStyle = '#1E242B';
    for (let sx = cx - headW / 2; sx < cx + headW / 2 + 12; sx += 14) {
      ctx.beginPath(); ctx.moveTo(sx, headBottomY - headH + 13); ctx.lineTo(sx + 6, headBottomY - headH + 6);
      ctx.lineTo(sx + 11, headBottomY - headH + 6); ctx.lineTo(sx + 5, headBottomY - headH + 13); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // 底面抛光高亮钢刃
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(cx - headW / 2 + 4, headBottomY - 3, headW - 8, 2);
    ctx.restore();

    if (shatterFlash > 0) {
      ctx.save(); ctx.fillStyle = `rgba(224, 248, 255, ${shatterFlash * 0.55})`; ctx.fillRect(0, -24, W, H + 104); ctx.restore();
    }
    if (lockedFlash > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(245, 158, 11, ${lockedFlash})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, bottomY, 44 + (1 - lockedFlash) * 42, 9 + (1 - lockedFlash) * 9, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  function onExit() {
    clearEmbedResetTimer();
    holding = false;
    dragging = false;
  }

  return {
    id: 'press', name: '100T 液压机',
    get hint() { return M().hint; },
    init(h) { host = h; resetAll(); },
    onExit,
    resize, onDown, onMove, onUp, update, draw, renderUI, onAction, onHold,
  };
})();
