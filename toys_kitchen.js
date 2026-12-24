/* 玩法 17 · 厨房写实解压工坊（削果皮/蔬菜 · 破壁榨汁机 · 碗沿敲鸡蛋）
 * 1. peel    (削果皮/蔬菜)：4 款写实果蔬（红富士苹果 / 脆甜胡萝卜 / 现挖黄土豆 / 带刺青黄瓜），顺手向下滑动操纵 3D 不锈钢 Y 型刨刀，一刀到底削出连续卷曲长果皮！
 * 2. blender (破壁榨汁机)：自由往透明玻璃破壁杯投入草莓/芒果/牛油果/蓝莓/冰块，长按高速旋涡绞碎冰块、混出真实水果色奶昔，一键倾倒满杯享用！
 * 3. egg     (碗沿敲鸡蛋)：土鸡蛋 / 白壳蛋 / 双黄大蛋，磕裂蛋壳滑出 Q 弹晃动完整金黄蛋黄，连敲满碗后再切「打蛋器」丝滑搅成金黄蛋液！
 */
const ToyKitchen = (() => {
  const MODES = [
    { id: 'peel',    name: '🔪 削果皮',   hint: '顺着果蔬向下滑动，用 3D 不锈钢刨刀削出超长卷皮！' },
    { id: 'blender', name: '🥤 榨汁机',   hint: '点下方投水果和冰块进玻璃杯，长按「按住榨汁」高速破壁！' },
    { id: 'egg',     name: '🥚 敲鸡蛋',   hint: '连点蛋壳往碗沿咔嗒磕裂，滑出 Q 弹饱满金黄蛋黄！' },
  ];

  // ---------- 1. 削果皮 / 蔬菜 ----------
  const PRODUCE = [
    { id: 'carrot',   name: '🥕 胡萝卜', shape: 'carrot',   skinA: '#FB7128', skinB: '#D9480F', fleshA: '#FFBC6E', fleshB: '#F59F45', peelCol: '#EA580C', peelIn: '#FFD8A8', topLeaf: true,  strips: 9 },
    { id: 'apple',    name: '🍎 红苹果', shape: 'apple',    skinA: '#E03131', skinB: '#9C1C1C', fleshA: '#FFF9DB', fleshB: '#F6E6B4', peelCol: '#D62828', peelIn: '#FFF3BF', topLeaf: false, strips: 10 },
    { id: 'potato',   name: '🥔 黄土豆', shape: 'potato',   skinA: '#C69C6D', skinB: '#8F6A42', fleshA: '#FFF3C4', fleshB: '#ECD594', peelCol: '#A87E51', peelIn: '#FBEBC2', topLeaf: false, strips: 9 },
    { id: 'cucumber', name: '🥒 青黄瓜', shape: 'cucumber', skinA: '#2F9E44', skinB: '#1B6E2D', fleshA: '#D8F5A2', fleshB: '#A9E34B', peelCol: '#2B8A3E', peelIn: '#EBFBEE', topLeaf: false, strips: 9 },
  ];

  // ---------- 2. 榨汁机原料 ----------
  const FRUITS = [
    { id: 'strawberry', name: '🍓 草莓', r: 235, g: 58,  b: 92,  rad: 17, ice: false },
    { id: 'mango',      name: '🥭 芒果', r: 252, g: 186, b: 36,  rad: 17, ice: false },
    { id: 'avocado',    name: '🥑 牛油果', r: 122, g: 186, b: 74, rad: 18, ice: false },
    { id: 'blueberry',  name: '🫐 蓝莓', r: 108, g: 82,  b: 206, rad: 13, ice: false },
    { id: 'ice',        name: '🧊 冰块', r: 224, g: 244, b: 255, rad: 16, ice: true  },
  ];

  // ---------- 3. 鸡蛋种类 ----------
  const EGG_KINDS = [
    { id: 'brown',  name: '🤎 土鸡蛋', shellHi: '#F0C79E', shellMid: '#D49A6A', shellLo: '#9E663B', yolkHi: '#FF922B', yolkLo: '#E8590C', twins: false },
    { id: 'white',  name: '🤍 白壳蛋', shellHi: '#FFFFFF', shellMid: '#F3EEE6', shellLo: '#D6CEC2', yolkHi: '#FFD43B', yolkLo: '#F08C00', twins: false },
    { id: 'double', name: '🥚 双黄蛋', shellHi: '#F3D2B3', shellMid: '#D8A276', shellLo: '#A36B42', yolkHi: '#FF841F', yolkLo: '#D9480F', twins: true  },
  ];

  let W = 390, H = 560, cx = 195, cy = 285;
  let modeIdx = 0;
  let host = null;
  let tSec = 0;
  let down = null;

  // Peel state
  let prodIdx = 0;
  let strips = [];       // each: { u (-1..1), prog (0..1), done }
  let activeStrip = -1;
  let peelRibbons = [];  // fallen curling peel ribbons
  let peelerPos = { x: 195, y: 180, active: false };
  let peeledCount = 0;

  // Blender state
  let jarItems = [];     // { id, r,g,b, rad, ice, x, y, vx, vy, rot, life (1->0 while blending) }
  let liquidLevel = 0.08; // 0..0.82
  let liquidCol = { r: 255, g: 244, b: 230 };
  let blendSpin = 0;
  let blendPower = 0;
  let holdingBlend = false;
  let blendBubbles = [];
  let pourPhase = 0;     // 0 = idle, 0..1 = realistic lift -> tilt -> viscous pour -> return
  let pourStartLevel = 0.5;
  let cupVisible = 0;    // 0..1 smooth slide-in of fluted glass cup
  let cupFill = 0;       // 0..1 rising smoothie level in glass cup
  let cupCol = { r: 242, g: 132, b: 146 };
  let cupShowTimer = 0;  // lingers after pour so user admires finished smoothie cup
  let pourDrops = [];    // splashing droplets on cup surface
  let cupsServed = 0;

  // Egg state
  let eggKindIdx = 0;
  let eggPhase = 'ready'; // 'ready' | 'cracking' | 'splitting'
  let eggCracks = 0;
  let eggKnockAnim = 0;
  let eggSplitAnim = 0;
  let yolks = [];        // yolks resting in stoneware bowl { ox, oy, vx, vy, r, hi, lo, squish, mix, dropY, spread, albR, albSeed }
  let plateYolks = 0;    // 当前盘内累计打入的蛋黄总数（满 10 颗后继续累加，不受视觉上限截断！）
  let whiskMode = false;
  let whiskMix = 0;      // 0..1 beaten egg progress
  let whiskDone = false;
  let holdingWhisk = false;
  let whiskSpin = 0;
  let whiskPos = { x: 195, y: 310 };
  let eggsCracked = 0;
  let shellFrags = [];

  const M = () => MODES[modeIdx];

  // ---------- 初始化各子模式 ----------
  function initPeel() {
    const p = PRODUCE[prodIdx];
    strips = [];
    for (let i = 0; i < p.strips; i++) {
      const u = (i / (p.strips - 1)) * 2 - 1;
      strips.push({ u, prog: 0, done: false });
    }
    activeStrip = -1;
    peelRibbons = [];
    peelerPos = { x: cx, y: cy - 110, active: false };
  }

  function initBlender() {
    jarItems = [];
    liquidLevel = 0.10;
    liquidCol = { r: 255, g: 244, b: 230 };
    blendPower = 0;
    holdingBlend = false;
    blendBubbles = [];
    pourPhase = 0;
    cupVisible = 0;
    cupFill = 0;
    cupShowTimer = 0;
    pourDrops = [];
    ASMR.blenderMotorStop();
    // 预投 3 颗新鲜水果 + 2 颗冰块让界面一进来就超有食欲
    addFruitToJar(0, true);
    addFruitToJar(1, true);
    addFruitToJar(0, true);
    addFruitToJar(4, true);
    addFruitToJar(4, true);
  }

  function addFruitToJar(fIdx, silent = false) {
    const f = FRUITS[fIdx] || FRUITS[0];
    if (!silent && jarItems.length >= 26) {
      host && host.toast('杯子装满果块啦，按住「按住榨汁」开榨吧 ⚡');
      return;
    }
    if (jarItems.length > 26) jarItems.shift();
    jarItems.push({
      ...f,
      x: (Math.random() - 0.5) * 90,
      y: silent ? (35 - Math.random() * 65) : -150,
      vx: (Math.random() - 0.5) * 28,
      vy: silent ? 0 : 80,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 3,
      life: 1,
    });
    if (!silent) {
      ASMR.blenderDrop(f.ice, (Math.random() - 0.5) * 0.3);
      host && host.addScore(2, cx, cy - 85, `投入 ${f.name}!`, f.ice ? '#38BDF8' : '#FF5C85');
      host && host.refreshUI();
    }
  }

  function initEgg() {
    eggPhase = 'ready';
    eggCracks = 0;
    eggKnockAnim = 0;
    eggSplitAnim = 0;
    yolks = [];
    plateYolks = 0;
    whiskMode = false;
    whiskMix = 0;
    whiskDone = false;
    holdingWhisk = false;
    shellFrags = [];
  }

  function setMode(val) {
    ASMR.blenderMotorStop();
    holdingBlend = false;
    const idx = typeof val === 'string' && isNaN(+val)
      ? Math.max(0, MODES.findIndex(x => x.id === val))
      : Math.max(0, Math.min(MODES.length - 1, +val || 0));
    modeIdx = idx;
    if (idx === 0) initPeel();
    else if (idx === 1) initBlender();
    else initEgg();
    host && host.refreshUI();
  }

  function onExit() {
    holdingBlend = false;
    holdingWhisk = false;
    down = null;
    activeStrip = -1;
    if (peelerPos) peelerPos.active = false;
    ASMR.blenderMotorStop();
  }

  function resize(w, h) {
    W = w; H = h;
    cx = w * 0.5;
    cy = h * 0.49;
  }

  // ---------- 削果皮辅助 ----------
  function produceBounds(p) {
    if (p.shape === 'carrot')   return { rx: 48, ry: 126, topY: cy - 115, botY: cy + 128 };
    if (p.shape === 'cucumber') return { rx: 40, ry: 132, topY: cy - 125, botY: cy + 125 };
    if (p.shape === 'potato')   return { rx: 68, ry: 102, topY: cy - 98,  botY: cy + 98 };
    return { rx: 86, ry: 88, topY: cy - 84, botY: cy + 88 }; // apple
  }

  function peelOneFullStrip() {
    const p = PRODUCE[prodIdx];
    const b = produceBounds(p);
    const target = strips.find(s => !s.done);
    if (!target) {
      initPeel();
      ASMR.chime(0);
      host && host.toast(`换了一个全新的「${p.name}」 ✨`);
      host && host.refreshUI();
      return;
    }
    target.prog = 1;
    target.done = true;
    peeledCount++;
    const sx = cx + target.u * b.rx * 0.80;
    peelRibbons.push({
      x: sx, y: b.botY - 12,
      vx: (Math.random() - 0.5) * 48 + target.u * 26,
      vy: 35 + Math.random() * 25,
      rot: (Math.random() - 0.5) * 1.4,
      vr: (Math.random() - 0.5) * 3.5,
      len: 74 + Math.random() * 34,
      col: p.peelCol, inner: p.peelIn,
      settledY: cy + 135 + Math.random() * 32,
    });
    ASMR.peelStroke(p.id, 14, target.u * 0.5);
    ASMR.peelStripSnap(target.u * 0.5);
    host && host.addScore(5, sx, cy, '沙沙一刀到底!', p.peelCol);
    if (strips.every(s => s.done)) {
      ASMR.chime(0);
      host && host.toast(`🎉 「${p.name}」整颗削得光溜溜！超治愈！`);
    }
    host && host.refreshUI();
  }

  // ---------- 敲鸡蛋辅助 ----------
  function knockEgg() {
    if (whiskMode) return;
    if (eggPhase === 'splitting') return;
    const ek = EGG_KINDS[eggKindIdx];
    eggCracks++;
    eggKnockAnim = 1;
    const pan = (Math.random() - 0.5) * 0.25;
    if (eggCracks < 3) {
      eggPhase = 'cracking';
      ASMR.eggTap(eggCracks, pan);
      for (let i = 0; i < 4; i++) {
        shellFrags.push({
          x: cx + 72, y: cy + 6,
          vx: (Math.random() - 0.5) * 85, vy: -50 - Math.random() * 55,
          r: 2.5 + Math.random() * 2.5, col: ek.shellHi, life: 1,
        });
      }
      host && host.addScore(2, cx + 48, cy - 55, eggCracks === 1 ? '咔嗒! 裂开一道缝!' : '咔嚓! 再敲一下掰开!', ek.yolkLo);
      host && host.shake(1.6);
    } else {
      // 正式掰开蛋壳，滑落饱满蛋黄 + 独立流动舒展的晶亮透明蛋白！
      eggPhase = 'splitting';
      eggSplitAnim = 0.01;
      ASMR.eggSplitDrop(0);
      eggsCracked++;
      // 若盘内之前已打散过蛋液，新磕入的生蛋会轻微稀释打散度并允许继续搅打，且新蛋黄完整可见！
      if (whiskMix > 0.08) {
        whiskMix = Math.max(0.22, whiskMix * 0.84);
        whiskDone = false;
      }
      const spawnYolk = (dx, dy) => {
        plateYolks++;
        // 按盘内已有蛋黄自动螺旋分散落点，绝不重叠堆成一团！
        const slotIdx = plateYolks - 1;
        const slotAng = slotIdx * 2.39996 + (Math.random() - 0.5) * 0.35;
        const slotDist = slotIdx === 0 ? 8 : Math.min(82, 26 + Math.sqrt(slotIdx) * 18);
        yolks.push({
          ox: dx + Math.cos(slotAng) * slotDist,
          oy: dy + Math.sin(slotAng) * slotDist * 0.56,
          vx: (Math.random() - 0.5) * 24,
          vy: (Math.random() - 0.5) * 14,
          dropY: -128,
          r: ek.twins ? 18.5 : 22,
          hi: ek.yolkHi, lo: ek.yolkLo,
          squish: 1,
          mix: 0,                          // 每颗蛋黄独立打散度：新磕入必为 0（清晰饱满滑落！）
          spread: 0.14,                    // 落地后蛋白在瓷盘里缓缓摊开 0.14 -> 1.0！
          albR: ek.twins ? 46 : 56 + Math.random() * 10,
          albSeed: Math.random() * 10,
        });
        if (yolks.length > 24) yolks.shift();
      };
      if (ek.twins) { spawnYolk(-18, -4); spawnYolk(18, 5); }
      else spawnYolk(0, 0);
      host && host.addScore(6, cx, cy - 35, ek.twins ? '噗通! 双黄摊满瓷盘!' : '噗通! 蛋白丝滑摊开!', ek.yolkHi);
      host && host.shake(2.0);
    }
    host && host.refreshUI();
  }

  // ---------- 输入交互 ----------
  function onDown(x, y) {
    down = { x, y, px: x, py: y };
    const m = M().id;
    if (m === 'peel') {
      const p = PRODUCE[prodIdx];
      const b = produceBounds(p);
      // 找最近未削完的条带
      let best = -1, bestD = 999;
      strips.forEach((s, i) => {
        if (s.done) return;
        const sx = cx + s.u * b.rx * 0.80;
        const d = Math.abs(x - sx);
        if (d < bestD && d < 46) { bestD = d; best = i; }
      });
      activeStrip = best;
      peelerPos = { x, y, active: best >= 0 };
      if (best >= 0) ASMR.peelStroke(p.id, 8, strips[best].u * 0.5);
    } else if (m === 'blender') {
      // 按住玻璃杯区域直接启动高速榨汁！
      if (Math.hypot(x - cx, y - (cy - 10)) < 115) {
        holdingBlend = true;
        ASMR.blenderMotorStart(jarItems.filter(it => it.ice).length);
      }
    } else if (m === 'egg') {
      if (whiskMode) {
        whiskPos = { x, y };
        ASMR.eggWhisk(10, (x - cx) / 140, whiskMix);
      } else {
        knockEgg();
      }
    }
  }

  function onMove(x, y) {
    if (!down) return;
    const vx = x - down.px, vy = y - down.py;
    const spd = Math.hypot(vx, vy);
    down.px = x; down.py = y; down.x = x; down.y = y;
    const m = M().id;
    if (m === 'peel' && activeStrip >= 0) {
      const p = PRODUCE[prodIdx];
      const b = produceBounds(p);
      const s = strips[activeStrip];
      peelerPos = { x: cx + s.u * b.rx * 0.80, y: Math.max(b.topY, Math.min(b.botY, y)), active: true };
      const np = Math.max(0, Math.min(1, (y - b.topY) / (b.botY - b.topY)));
      if (np > s.prog + 0.015) {
        s.prog = np;
        ASMR.peelStroke(p.id, spd, s.u * 0.5);
        if (s.prog >= 0.94 && !s.done) {
          s.prog = 1; s.done = true; peeledCount++;
          const sx = cx + s.u * b.rx * 0.80;
          peelRibbons.push({
            x: sx, y: b.botY - 10,
            vx: (Math.random() - 0.5) * 44 + s.u * 28,
            vy: 30 + Math.random() * 20,
            rot: (Math.random() - 0.5) * 1.2,
            vr: (Math.random() - 0.5) * 3.2,
            len: 76 + Math.random() * 30,
            col: p.peelCol, inner: p.peelIn,
            settledY: cy + 135 + Math.random() * 30,
          });
          ASMR.peelStripSnap(s.u * 0.5);
          host && host.addScore(5, sx, b.botY - 20, '滋啦! 一条削完!', p.peelCol);
          if (strips.every(st => st.done)) {
            ASMR.chime(0);
            host && host.toast(`🎉 「${p.name}」全削干净啦！太解压了！`);
          }
          activeStrip = -1;
          host && host.refreshUI();
        }
      }
    } else if (m === 'egg' && whiskMode && spd > 2) {
      whiskPos = { x, y };
      if (yolks.length > 0 && Math.hypot(x - cx, y - (cy + 46)) < 145) {
        const prevB = Math.floor(whiskMix * 20);
        const mixDelta = spd * 0.00055;
        whiskMix = Math.min(1, whiskMix + mixDelta);
        whiskSpin += spd * 0.08;
        for (const yk of yolks) {
          const a = Math.atan2(yk.oy, yk.ox) + 0.11;
          const r = Math.hypot(yk.ox, yk.oy) * 0.992;
          yk.ox = Math.cos(a) * r; yk.oy = Math.sin(a) * r;
          yk.squish = 0.72;
          yk.mix = Math.min(1, (yk.mix || 0) + mixDelta * 1.15);
        }
        ASMR.eggWhisk(spd, (x - cx) / 140, whiskMix);
        if (Math.floor(whiskMix * 20) !== prevB) host && host.refreshUI();
        if (whiskMix >= 0.99 && !whiskDone && yolks.length > 0) {
          whiskDone = true;
          host && host.addScore(12, cx, cy, '绵密金黄蛋液打好啦! 🥢✨', '#F59F00');
          ASMR.chime(0);
          host && host.refreshUI();
        }
      }
    }
  }

  function onUp() {
    down = null;
    activeStrip = -1;
    peelerPos.active = false;
    holdingWhisk = false;
    if (holdingBlend) {
      holdingBlend = false;
      ASMR.blenderMotorStop();
    }
  }

  function onHold(key, isDown) {
    if (M().id === 'blender' && key === 'blend') {
      holdingBlend = !!isDown;
      if (isDown) ASMR.blenderMotorStart(jarItems.filter(it => it.ice).length);
      else ASMR.blenderMotorStop();
    } else if (M().id === 'egg' && key === 'whisk') {
      holdingWhisk = !!isDown;
    }
  }

  function onAction(act, val) {
    if (act === 'mode') { setMode(val); return; }
    if (act === 'prod') { prodIdx = +val || 0; initPeel(); host && host.refreshUI(); return; }
    if (act === 'peelOne') { peelOneFullStrip(); return; }
    if (act === 'peelReset') { initPeel(); host && host.refreshUI(); return; }

    if (act === 'addFruit') {
      if (pourPhase > 0) return;
      cupShowTimer = 0;
      addFruitToJar(+val || 0, false);
      return;
    }
    if (act === 'pour') {
      if (pourPhase > 0) return;
      if (liquidLevel < 0.16 && jarItems.length === 0) {
        host && host.toast('先往玻璃杯投几颗水果按住榨汁再倒杯吧 🍓');
        return;
      }
      if (liquidLevel < 0.16 && jarItems.length > 0) {
        // 如果还没榨就把水果直接快速预混成鲜榨果汁颜色
        for (const it of jarItems) {
          const w = it.ice ? 0.10 : 0.30;
          liquidCol.r = Math.round(liquidCol.r * (1 - w) + it.r * w);
          liquidCol.g = Math.round(liquidCol.g * (1 - w) + it.g * w);
          liquidCol.b = Math.round(liquidCol.b * (1 - w) + it.b * w);
        }
        liquidLevel = Math.min(0.75, liquidLevel + jarItems.length * 0.10);
        jarItems = [];
      }
      pourPhase = 0.001;
      pourStartLevel = Math.max(0.28, liquidLevel);
      cupCol = { ...liquidCol };
      cupFill = 0;
      cupShowTimer = 0;
      pourDrops = [];
      cupsServed++;
      ASMR.blenderPour(0);
      host && host.addScore(10, cx, cy - 60, `咕噜咕噜! 鲜榨第 ${cupsServed} 杯!`, `rgb(${cupCol.r},${cupCol.g},${cupCol.b})`);
      host && host.refreshUI();
      return;
    }

    if (act === 'eggKind') { eggKindIdx = +val || 0; eggCracks = 0; eggPhase = 'ready'; host && host.refreshUI(); return; }
    if (act === 'eggKnock') { whiskMode = false; knockEgg(); return; }
    if (act === 'eggWhisk') {
      if (yolks.length === 0) { host && host.toast('先往盘里敲几颗鸡蛋再拿筷子打蛋液 🥚'); return; }
      whiskMode = !whiskMode;
      holdingWhisk = false;
      whiskPos = { x: cx + 22, y: cy + 44 };
      host && host.toast(whiskMode ? '🥢 在盘里画圈或按住右下角，听筷子哒哒打蛋液！' : '🥚 已切回盘沿敲鸡蛋');
      host && host.refreshUI();
      return;
    }
    if (act === 'eggClear') { initEgg(); host && host.refreshUI(); return; }
  }

  function renderUI() {
    const m = M().id;
    const modeBar = `<div class="sub-pills">${MODES.map((it, i) => `<button class="pill ${i === modeIdx ? 'on' : ''}" data-act="mode" data-v="${i}">${it.name}</button>`).join('')}</div>`;
    if (m === 'peel') {
      const doneCnt = strips.filter(s => s.done).length;
      const pct = Math.round((doneCnt / Math.max(1, strips.length)) * 100);
      return `${modeBar}
        <div class="sub-pills">${PRODUCE.map((p, i) => `<button class="pill ${i === prodIdx ? 'on' : ''}" data-act="prod" data-v="${i}">${p.name}</button>`).join('')}</div>
        <div class="sub-stat-bar">
          <span class="mini-stat">已削净 <b>${pct}%</b>（${doneCnt}/${strips.length}条）</span>
          <span class="mini-stat">3D 不锈钢 Y 型刨刀</span>
        </div>
        <div class="sub-actions wide-grid cols-2">
          <button class="act-btn" data-act="peelReset">🔄 换新果蔬</button>
          <button class="act-btn primary-press" data-act="peelOne">🔪 顺滑削一条</button>
        </div>`;
    }
    if (m === 'blender') {
      return `${modeBar}
        <div class="sub-pills">${FRUITS.map((f, i) => `<button class="pill" data-act="addFruit" data-v="${i}">+${f.name}</button>`).join('')}</div>
        <div class="sub-stat-bar">
          <span class="mini-stat">杯内果块 <b>${jarItems.length}</b> · 奶昔 <b>${Math.round(liquidLevel * 100)}%</b></span>
          <span class="mini-stat">已鲜榨 <b>${cupsServed}</b> 杯</span>
        </div>
        <div class="sub-actions wide-grid cols-2">
          <button class="act-btn" data-act="pour">🥛 倒杯享用</button>
          <button class="act-btn primary-press" data-hold="blend">⚡ 按住榨汁</button>
        </div>`;
    }
    return `${modeBar}
      <div class="sub-pills">${EGG_KINDS.map((e, i) => `<button class="pill ${i === eggKindIdx ? 'on' : ''}" data-act="eggKind" data-v="${i}">${e.name}</button>`).join('')}</div>
      <div class="sub-stat-bar">
        <span class="mini-stat">盘内金蛋黄 <b>${plateYolks}</b> 颗${whiskMix > 0.05 ? ` · 打散 <b>${Math.round(whiskMix * 100)}%</b>` : ''}</span>
        <span class="mini-stat">累计磕蛋 <b>${eggsCracked}</b></span>
      </div>
      <div class="sub-actions wide-grid cols-3">
        <button class="act-btn" data-act="eggClear">🔄 换新盘</button>
        ${whiskMode
          ? `<button class="act-btn" data-act="eggWhisk">🥚 返回敲蛋</button>
             <button class="act-btn primary-press" data-hold="whisk">🥢 ${whiskMix >= 0.99 ? '已打匀' : '按住打蛋'}</button>`
          : `<button class="act-btn" data-act="eggWhisk">🥢 筷子打蛋</button>
             <button class="act-btn primary-press" data-act="eggKnock">🥚 敲一颗</button>`}
      </div>`;
  }

  // ---------- 物理更新 ----------
  function update(dt) {
    tSec += dt;
    const m = M().id;

    if (m === 'peel') {
      for (const rb of peelRibbons) {
        if (rb.y < rb.settledY) {
          rb.vy += 420 * dt;
          rb.x += rb.vx * dt;
          rb.y += rb.vy * dt;
          rb.rot += rb.vr * dt;
          if (rb.y >= rb.settledY) { rb.y = rb.settledY; rb.vx = 0; rb.vy = 0; rb.vr = 0; }
        }
      }
      if (peelRibbons.length > 14) peelRibbons.shift();
      return;
    }

    if (m === 'blender') {
      // 写实三段式倒杯物理：0..0.18 抬杯进场+倾斜 -> 0.18..0.80 丝滑水流注满冰饮杯、破壁杯同步排空 -> 0.80..1.0 回位插吸管！
      if (pourPhase > 0) {
        pourPhase += dt * 0.44; // ~2.25 秒沉浸式倒杯全过程
        cupVisible = Math.min(1, cupVisible + dt * 5.2);
        if (pourPhase > 0.18 && pourPhase < 0.80) {
          const streamP = (pourPhase - 0.18) / 0.62;
          cupFill = Math.min(0.92, streamP * 0.94);
          liquidLevel = Math.max(0.05, pourStartLevel * (1 - streamP * 0.92));
          if (Math.random() < dt * 22) {
            pourDrops.push({
              x: (Math.random() - 0.5) * 34,
              y: 0,
              vx: (Math.random() - 0.5) * 58,
              vy: -36 - Math.random() * 48,
              r: 2.0 + Math.random() * 2.8,
              life: 1,
            });
            if (pourDrops.length > 48) pourDrops.splice(0, pourDrops.length - 48);
          }
        }
        if (pourPhase >= 1) {
          pourPhase = 0;
          jarItems = [];
          liquidLevel = 0;
          cupFill = 0.92;
          cupShowTimer = 3.2; // 满杯鲜榨冰饮留场展示 3.2 秒！
          ASMR.chime(0);
          host && host.refreshUI();
        }
      } else if (cupShowTimer > 0) {
        cupShowTimer = Math.max(0, cupShowTimer - dt);
        cupVisible = Math.min(1, cupVisible + dt * 4);
      } else {
        cupVisible = Math.max(0, cupVisible - dt * 3.5);
      }
      for (let i = pourDrops.length - 1; i >= 0; i--) {
        const pd = pourDrops[i];
        pd.vy += 260 * dt; pd.x += pd.vx * dt; pd.y += pd.vy * dt; pd.life -= dt * 2.2;
        if (pd.life <= 0) pourDrops.splice(i, 1);
      }
      const targetP = holdingBlend && pourPhase === 0 ? 1 : 0;
      blendPower += (targetP - blendPower) * Math.min(1, dt * 8);
      blendSpin += (1.2 + blendPower * 36) * dt;

      if (holdingBlend) {
        const iceLeft = jarItems.filter(it => it.ice).length;
        if (Math.random() < dt * 8) ASMR.blenderMotorUpdate(iceLeft);
        if (Math.random() < dt * 18) {
          blendBubbles.push({
            x: (Math.random() - 0.5) * 116,
            y: 65 - Math.random() * Math.max(25, liquidLevel * 150),
            r: 2.5 + Math.random() * 5,
            vy: -(40 + Math.random() * 60),
            life: 1,
          });
          if (blendBubbles.length > 64) blendBubbles.splice(0, blendBubbles.length - 64);
        }
        host && host.shake(1.1 + iceLeft * 0.25);
      }

      for (let i = jarItems.length - 1; i >= 0; i--) {
        const it = jarItems[i];
        if (blendPower > 0.25) {
          // 旋涡高速搅拌并融合果色到奶昔！
          const ang = Math.atan2(it.y - 25, it.x) + blendPower * 9 * dt;
          const dist = Math.max(12, Math.hypot(it.x, it.y - 25) * (1 - dt * 0.45));
          it.x = Math.cos(ang) * dist + (Math.random() - 0.5) * 14;
          it.y = 25 + Math.sin(ang) * dist * 0.65 - blendPower * 18 * dt;
          it.rot += 16 * dt;
          it.life -= dt * (it.ice ? 0.52 : 0.60);
          if (it.life <= 0) {
            const w = it.ice ? 0.12 : 0.34;
            liquidCol.r = Math.round(liquidCol.r * (1 - w) + it.r * w);
            liquidCol.g = Math.round(liquidCol.g * (1 - w) + it.g * w);
            liquidCol.b = Math.round(liquidCol.b * (1 - w) + it.b * w);
            liquidLevel = Math.min(1.0, liquidLevel + 0.12);
            host && host.addScore(3, cx + it.x, cy + it.y, it.ice ? '咔啦碎冰!' : '榨出浓汁!', `rgb(${it.r},${it.g},${it.b})`);
            jarItems.splice(i, 1);
            host && host.refreshUI();
            continue;
          }
        } else {
          // 自然重力堆在玻璃杯底
          it.vy += 580 * dt;
          it.x += it.vx * dt;
          it.y += it.vy * dt;
          it.rot += it.vr * dt;
          const floorY = 66 - (i % 5) * 9;
          if (it.y > floorY) { it.y = floorY; it.vy *= -0.22; it.vx *= 0.72; it.vr *= 0.65; }
          if (it.x < -58) { it.x = -58; it.vx *= -0.5; }
          if (it.x > 58)  { it.x = 58;  it.vx *= -0.5; }
        }
      }
      for (let i = blendBubbles.length - 1; i >= 0; i--) {
        const b = blendBubbles[i];
        b.y += b.vy * dt; b.life -= dt * 1.5;
        if (b.life <= 0) blendBubbles.splice(i, 1);
      }
      return;
    }

    // Egg physics + 长按筷子快速哒哒搅打蛋液（完整约 12 秒沉浸体验！）
    if (whiskMode && holdingWhisk && yolks.length > 0) {
      whiskSpin += dt * 13.5;
      const bowlY = cy + 46;
      whiskPos.x = cx + Math.cos(whiskSpin) * 62;
      whiskPos.y = bowlY + Math.sin(whiskSpin) * 30;
      const prevB = Math.floor(whiskMix * 20);
      const holdDelta = dt * 0.085;
      whiskMix = Math.min(1, whiskMix + holdDelta);
      for (const yk of yolks) {
        const a = Math.atan2(yk.oy, yk.ox) + dt * 5.2;
        const r = Math.hypot(yk.ox, yk.oy) * Math.pow(0.86, dt);
        yk.ox = Math.cos(a) * r; yk.oy = Math.sin(a) * r;
        yk.squish = 0.78 + Math.sin(whiskSpin * 2) * 0.12;
        yk.mix = Math.min(1, (yk.mix || 0) + holdDelta * 1.15);
      }
      ASMR.eggWhisk(15, Math.cos(whiskSpin) * 0.48, whiskMix);
      if (Math.floor(whiskMix * 20) !== prevB) host && host.refreshUI();
      if (whiskMix >= 0.99 && !whiskDone) {
        whiskDone = true;
        host && host.addScore(12, cx, cy, '绵密金黄蛋液打好啦! 🥢✨', '#F59F00');
        ASMR.chime(0);
        host && host.refreshUI();
      }
    }
    if (eggKnockAnim > 0) eggKnockAnim = Math.max(0, eggKnockAnim - dt * 4.5);
    if (eggPhase === 'splitting') {
      eggSplitAnim += dt * 2.2;
      if (eggSplitAnim >= 1) {
        eggPhase = 'ready';
        eggCracks = 0;
        eggSplitAnim = 0;
      }
    }
    for (const yk of yolks) {
      if (yk.dropY < 0) {
        yk.dropY = Math.min(0, yk.dropY + 460 * dt);
        if (yk.dropY === 0) yk.squish = 1.32;
      } else {
        // 落地后透明蛋白在宽口浅瓷盘中自然向四周流动摊开！
        yk.spread = Math.min(1, (yk.spread || 0.2) + dt * (1.25 - (yk.spread || 0.2) * 0.65));
      }
      yk.squish += (1 - yk.squish) * Math.min(1, dt * 10);
      yk.ox += yk.vx * dt; yk.oy += yk.vy * dt;
      yk.vx *= Math.pow(0.08, dt); yk.vy *= Math.pow(0.08, dt);
      const d = Math.hypot(yk.ox / 108, yk.oy / 54);
      if (d > 1) { yk.ox /= d; yk.oy /= d; }
    }
    // 蛋黄之间温柔流体排斥，绝不堆叠成一坨，自然舒展在盘子里！
    for (let i = 0; i < yolks.length; i++) {
      for (let j = i + 1; j < yolks.length; j++) {
        const a = yolks[i], b = yolks[j];
        if (a.dropY < -10 || b.dropY < -10) continue;
        const dx = b.ox - a.ox, dy = (b.oy - a.oy) * 1.35;
        const dist = Math.hypot(dx, dy) || 0.5;
        const minD = yolks.length > 12 ? (a.r + b.r - 2) : (a.r + b.r + 8);
        if (dist < minD) {
          const push = (minD - dist) * 0.14;
          const nx = dx / dist, ny = dy / dist;
          a.ox -= nx * push; a.oy -= (ny / 1.35) * push;
          b.ox += nx * push; b.oy += (ny / 1.35) * push;
        }
      }
    }
    for (let i = shellFrags.length - 1; i >= 0; i--) {
      const sf = shellFrags[i];
      sf.vy += 420 * dt; sf.x += sf.vx * dt; sf.y += sf.vy * dt; sf.life -= dt * 1.6;
      if (sf.life <= 0) shellFrags.splice(i, 1);
    }
  }

  // ---------- 绘制：1. 削果皮/蔬菜（高拟真 3D 枫木砧板 + 质感果蔬 + 拉丝不锈钢 Y 型刨刀） ----------
  function drawPeelScene(ctx) {
    const p = PRODUCE[prodIdx];
    const b = produceBounds(p);

    // 1. 暖白桌面底 + 立体带圆角导槽北美枫木砧板（向上铺满状态栏零断层！）
    const bg = ctx.createLinearGradient(0, -96, 0, H);
    bg.addColorStop(0, '#FBF5EC'); bg.addColorStop(1, '#EFE3D4');
    ctx.fillStyle = bg; ctx.fillRect(-8, -96, W + 16, H + 200);

    // 砧板投影与 3D 厚度侧边
    const bdX = 24, bdY = 66, bdW = W - 48, bdH = H - 150;
    ctx.save();
    ctx.shadowColor = 'rgba(104, 68, 36, 0.18)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#B88B5B';
    ctx.beginPath(); ctx.roundRect(bdX, bdY + 8, bdW, bdH, 26); ctx.fill();
    ctx.restore();

    const woodG = ctx.createLinearGradient(bdX, bdY, bdX + bdW, bdY + bdH);
    woodG.addColorStop(0, '#F0DEC5'); woodG.addColorStop(0.5, '#E5CCA9'); woodG.addColorStop(1, '#D6B78D');
    ctx.save();
    ctx.beginPath(); ctx.roundRect(bdX, bdY, bdW, bdH, 26); ctx.clip();
    ctx.fillStyle = woodG; ctx.fillRect(bdX, bdY, bdW, bdH);
    // 真实枫木年轮纹理
    for (let y = bdY + 8; y < bdY + bdH; y += 11) {
      ctx.strokeStyle = y % 22 === 0 ? 'rgba(138, 92, 46, 0.11)' : 'rgba(255, 245, 228, 0.16)';
      ctx.lineWidth = y % 33 === 0 ? 2.2 : 1.0;
      ctx.beginPath();
      ctx.moveTo(bdX, y);
      ctx.bezierCurveTo(bdX + bdW * 0.32, y + Math.sin(y * 0.08) * 6, bdX + bdW * 0.68, y - Math.cos(y * 0.07) * 6, bdX + bdW, y + 2);
      ctx.stroke();
    }
    // 砧板内凹接汁槽线 + 顶部挂孔
    ctx.strokeStyle = 'rgba(148, 102, 54, 0.22)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(bdX + 12, bdY + 12, bdW - 24, bdH - 24, 18); ctx.stroke();
    ctx.fillStyle = '#E8D9C5';
    ctx.beginPath(); ctx.ellipse(cx, bdY + 26, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120, 78, 38, 0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();

    // 2. 果蔬接触投影（柔和双层环境光遮蔽）
    ctx.save();
    ctx.fillStyle = 'rgba(84, 50, 22, 0.22)';
    ctx.beginPath(); ctx.ellipse(cx + 12, cy + 16, b.rx * 0.94, b.ry * 0.92, 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(84, 50, 22, 0.12)';
    ctx.beginPath(); ctx.ellipse(cx + 20, cy + 24, b.rx * 1.04, b.ry * 0.98, 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 3. 胡萝卜嫩绿羽状叶茎
    if (p.topLeaf) {
      ctx.save();
      for (let k = -2; k <= 2; k++) {
        const lg = ctx.createLinearGradient(cx, b.topY, cx + k * 20, b.topY - 46);
        lg.addColorStop(0, '#2D6A4F'); lg.addColorStop(1, '#74C69D');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.ellipse(cx + k * 10, b.topY - 16 + Math.abs(k) * 3, 6.5, 24 - Math.abs(k) * 3, k * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. 定义高写实有机 3D 果蔬外形路径（告别生硬几何椭圆！）
    const traceProduce = () => {
      ctx.beginPath();
      if (p.shape === 'carrot') {
        ctx.moveTo(cx - 46, b.topY + 12);
        ctx.quadraticCurveTo(cx, b.topY - 10, cx + 46, b.topY + 12);
        ctx.bezierCurveTo(cx + 50, cy - 10, cx + 32, cy + 56, cx + 14, b.botY - 12);
        ctx.quadraticCurveTo(cx, b.botY + 5, cx - 14, b.botY - 12);
        ctx.bezierCurveTo(cx - 32, cy + 56, cx - 50, cy - 10, cx - 46, b.topY + 12);
      } else if (p.shape === 'cucumber') {
        // 微微自然弯曲的带刺鲜黄瓜轮廓
        ctx.moveTo(cx - 38, b.topY + 34);
        ctx.quadraticCurveTo(cx - 32, b.topY - 4, cx + 4, b.topY + 2);
        ctx.quadraticCurveTo(cx + 42, b.topY + 8, cx + 42, b.topY + 42);
        ctx.bezierCurveTo(cx + 48, cy - 12, cx + 44, cy + 54, cx + 34, b.botY - 28);
        ctx.quadraticCurveTo(cx + 22, b.botY + 6, cx - 4, b.botY + 2);
        ctx.quadraticCurveTo(cx - 36, b.botY - 2, cx - 40, b.botY - 36);
        ctx.bezierCurveTo(cx - 46, cy + 36, cx - 44, cy - 28, cx - 38, b.topY + 34);
      } else if (p.shape === 'potato') {
        // 自然凹凸不对称的真实农家黄土豆轮廓
        ctx.moveTo(cx - 8, b.topY + 4);
        ctx.bezierCurveTo(cx + 46, b.topY - 2, cx + 74, cy - 38, cx + 68, cy + 12);
        ctx.bezierCurveTo(cx + 64, cy + 68, cx + 32, b.botY + 4, cx - 8, b.botY - 2);
        ctx.bezierCurveTo(cx - 56, b.botY - 8, cx - 76, cy + 44, cx - 68, cy - 14);
        ctx.bezierCurveTo(cx - 62, cy - 64, cx - 48, b.topY + 8, cx - 8, b.topY + 4);
      } else {
        // 饱满红富士苹果双肩轮廓
        ctx.moveTo(cx, b.topY + 16);
        ctx.bezierCurveTo(cx + 58, b.topY - 14, cx + 98, cy - 12, cx + 78, cy + 54);
        ctx.bezierCurveTo(cx + 56, b.botY + 8, cx + 16, b.botY - 2, cx, b.botY - 10);
        ctx.bezierCurveTo(cx - 16, b.botY - 2, cx - 56, b.botY + 8, cx - 78, cy + 54);
        ctx.bezierCurveTo(cx - 98, cy - 12, cx - 58, b.topY - 14, cx, b.topY + 16);
      }
      ctx.closePath();
    };

    ctx.save();
    traceProduce(); ctx.clip();

    // 4a. 底层水润鲜切果肉（三维球柱受光 + 水分反光细纹）
    const fg = ctx.createRadialGradient(cx - b.rx * 0.36, cy - b.ry * 0.34, 8, cx + b.rx * 0.12, cy + b.ry * 0.1, b.ry * 1.28);
    fg.addColorStop(0, '#FFFFFF');
    fg.addColorStop(0.24, p.fleshA);
    fg.addColorStop(0.76, p.fleshB);
    fg.addColorStop(1, 'rgba(128, 86, 40, 0.58)');
    ctx.fillStyle = fg; ctx.fillRect(cx - 118, b.topY - 24, 236, (b.botY - b.topY) + 48);
    // 鲜切水润肉质细纤维光泽
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)'; ctx.lineWidth = 1.2;
    for (let v = -4; v <= 4; v++) {
      ctx.beginPath();
      ctx.moveTo(cx + v * 16, b.topY);
      ctx.quadraticCurveTo(cx + v * 19, cy, cx + v * 12, b.botY);
      ctx.stroke();
    }

    // 4b. 未削外皮：整颗绘制一块无缝 3D 实拍果皮（零竖条、零左右露肉！最左/最右与顶部完全包满边缘！）
    const sw = (b.rx * 1.96) / strips.length;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < strips.length; i++) {
      const s = strips[i];
      if (s.done) continue;
      const sx = cx + s.u * b.rx * 0.84;
      const leftX = i === 0 ? (cx - b.rx - 44) : (sx - sw * 0.56);
      const rightX = i === strips.length - 1 ? (cx + b.rx + 44) : (sx + sw * 0.56);
      const peelY = s.prog <= 0.005 ? (b.topY - 32) : (b.topY + s.prog * (b.botY - b.topY));
      ctx.rect(leftX, peelY, rightX - leftX, b.botY - peelY + 36);
    }
    ctx.clip();

    // 整颗无缝立体果皮着色
    const skinG = ctx.createRadialGradient(cx - b.rx * 0.35, cy - b.ry * 0.32, 8, cx + b.rx * 0.14, cy + b.ry * 0.12, b.ry * 1.32);
    if (p.shape === 'apple') {
      skinG.addColorStop(0.00, '#FF8066');
      skinG.addColorStop(0.22, '#E63935');
      skinG.addColorStop(0.65, '#B81D24');
      skinG.addColorStop(1.00, '#6A0E16');
    } else if (p.shape === 'carrot') {
      skinG.addColorStop(0.00, '#FFA347');
      skinG.addColorStop(0.32, '#F76707');
      skinG.addColorStop(0.75, '#D9480F');
      skinG.addColorStop(1.00, '#8A2B06');
    } else if (p.shape === 'cucumber') {
      skinG.addColorStop(0.00, '#51CF66');
      skinG.addColorStop(0.28, '#2F9E44');
      skinG.addColorStop(0.76, '#1B6E2D');
      skinG.addColorStop(1.00, '#0E3F1A');
    } else {
      skinG.addColorStop(0.00, '#DFBE94');
      skinG.addColorStop(0.35, '#C49A6C');
      skinG.addColorStop(0.80, '#966F45');
      skinG.addColorStop(1.00, '#5E4224');
    }
    ctx.fillStyle = skinG;
    ctx.fillRect(cx - 118, b.topY - 24, 236, (b.botY - b.topY) + 48);

    // 整颗果皮的有机写实微纹理（无拼接竖线！）
    if (p.shape === 'apple') {
      // 柔和自然红富士肩部金黄晕染 + 微弱斑驳皮孔
      const blushG = ctx.createRadialGradient(cx, b.topY + 26, 4, cx, b.topY + 26, 56);
      blushG.addColorStop(0, 'rgba(255, 224, 130, 0.42)'); blushG.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = blushG; ctx.fillRect(cx - 118, b.topY - 12, 236, 96);
      ctx.fillStyle = 'rgba(255, 240, 195, 0.34)';
      for (let k = 0; k < 44; k++) {
        const ax = cx + Math.sin(k * 7.3) * b.rx * 0.78;
        const ay = b.topY + 22 + ((k * 31) % 136);
        ctx.beginPath(); ctx.arc(ax, ay, 0.9 + (k % 2) * 0.45, 0, Math.PI * 2); ctx.fill();
      }
    } else if (p.shape === 'carrot') {
      for (let yy = b.topY + 18; yy < b.botY - 8; yy += 15) {
        const wSpan = b.rx * (1 - ((yy - b.topY) / (b.botY - b.topY)) * 0.65);
        ctx.strokeStyle = 'rgba(130, 38, 4, 0.38)'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(cx - wSpan * 0.72, yy); ctx.quadraticCurveTo(cx, yy + 3.5, cx + wSpan * 0.72, yy); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 210, 150, 0.24)'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(cx - wSpan * 0.68, yy + 2); ctx.quadraticCurveTo(cx, yy + 5, cx + wSpan * 0.68, yy + 2); ctx.stroke();
      }
    } else if (p.shape === 'potato') {
      for (let k = 0; k < 14; k++) {
        const ex0 = cx + Math.sin(k * 5.7) * 46;
        const ey0 = b.topY + 28 + ((k * 43) % 144);
        ctx.fillStyle = 'rgba(72, 46, 20, 0.46)';
        ctx.beginPath(); ctx.ellipse(ex0, ey0, 4.4, 2.2, 0.18, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(246, 224, 188, 0.38)'; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.arc(ex0, ey0 + 1.2, 3.6, 0.2, Math.PI - 0.2); ctx.stroke();
      }
    } else if (p.shape === 'cucumber') {
      for (let k = 0; k < 24; k++) {
        const wx = cx + Math.sin(k * 4.9) * 28;
        const wy = b.topY + 24 + ((k * 37) % 208);
        ctx.fillStyle = 'rgba(16, 62, 24, 0.48)';
        ctx.beginPath(); ctx.ellipse(wx + 1, wy + 1.2, 3.4, 2.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#40C057';
        ctx.beginPath(); ctx.ellipse(wx, wy, 2.6, 2.0, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(235, 255, 225, 0.85)';
        ctx.beginPath(); ctx.arc(wx - 0.5, wy - 0.6, 0.85, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    // 绘制正在削进中的实时削口微影 & 双面卷翘果皮
    for (let i = 0; i < strips.length; i++) {
      const s = strips[i];
      if (s.done || s.prog <= 0.03) continue;
      const sx = cx + s.u * b.rx * 0.80;
      const peelY = b.topY + s.prog * (b.botY - b.topY);
      ctx.fillStyle = 'rgba(78, 38, 12, 0.22)';
      ctx.fillRect(sx - sw * 0.54, peelY - 2, sw * 1.08, 7);
      const curlR = 7 + s.prog * 12;
      ctx.save();
      ctx.translate(sx, peelY + 2);
      ctx.fillStyle = p.peelCol;
      ctx.beginPath(); ctx.ellipse(0, 4, sw * 0.54, curlR, 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.peelIn;
      ctx.beginPath(); ctx.ellipse(0, 1, sw * 0.46, curlR * 0.64, 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 4c. 影棚级 3D 体积光影 + 底部桌面暖反光 + 双柔光箱镜面高光！
    const volG = ctx.createRadialGradient(cx - b.rx * 0.44, cy - b.ry * 0.36, 4, cx + b.rx * 0.16, cy + b.ry * 0.14, b.ry * 1.32);
    volG.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
    volG.addColorStop(0.26, 'rgba(255, 255, 255, 0.10)');
    volG.addColorStop(0.68, 'rgba(32, 14, 6, 0.05)');
    volG.addColorStop(0.92, 'rgba(28, 10, 4, 0.42)');
    volG.addColorStop(1, 'rgba(230, 195, 145, 0.26)'); // 底部砧板暖色漫反射轮廓光！
    ctx.fillStyle = volG; ctx.fillRect(cx - 118, b.topY - 24, 236, (b.botY - b.topY) + 48);

    // 清晰柔光箱主高光 + 侧边微光带
    ctx.fillStyle = p.shape === 'potato' ? 'rgba(255, 248, 235, 0.18)' : 'rgba(255, 255, 255, 0.46)';
    ctx.beginPath(); ctx.ellipse(cx - b.rx * 0.36, cy - b.ry * 0.34, b.rx * 0.24, b.ry * 0.15, -0.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath(); ctx.ellipse(cx - b.rx * 0.44, cy - b.ry * 0.10, b.rx * 0.09, b.ry * 0.18, -0.18, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 苹果深邃果洼凹影 + 木质弯蒂 + 鲜翠叶脉绿叶
    if (p.shape === 'apple') {
      const dimp = ctx.createRadialGradient(cx, b.topY + 18, 2, cx, b.topY + 18, 26);
      dimp.addColorStop(0, 'rgba(72, 28, 10, 0.56)'); dimp.addColorStop(0.6, 'rgba(130, 68, 24, 0.22)'); dimp.addColorStop(1, 'rgba(92, 42, 18, 0)');
      ctx.fillStyle = dimp; ctx.beginPath(); ctx.ellipse(cx, b.topY + 18, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5C3A21'; ctx.lineWidth = 5.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, b.topY + 18); ctx.quadraticCurveTo(cx + 5, b.topY - 8, cx + 14, b.topY - 16); ctx.stroke();
      // 带叶脉的翠绿鲜叶
      ctx.save();
      ctx.translate(cx + 8, b.topY - 4);
      ctx.rotate(-0.42);
      const lfG = ctx.createLinearGradient(0, 0, 34, -8);
      lfG.addColorStop(0, '#2B8A3E'); lfG.addColorStop(0.6, '#51CF66'); lfG.addColorStop(1, '#2F9E44');
      ctx.fillStyle = lfG;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(16, -15, 34, -2); ctx.quadraticCurveTo(16, 12, 0, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(235, 255, 225, 0.65)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(29, -2); ctx.stroke();
      ctx.restore();
    }

    // 5. 落满砧板的 3D 双面螺旋长卷果皮（带柔和投影）
    for (const rb of peelRibbons) {
      ctx.save();
      ctx.translate(rb.x, rb.y); ctx.rotate(rb.rot);
      ctx.shadowColor = 'rgba(84, 50, 22, 0.24)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
      ctx.strokeStyle = rb.col; ctx.lineWidth = 10.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-rb.len * 0.45, 2);
      ctx.bezierCurveTo(-rb.len * 0.16, -18, rb.len * 0.14, 18, rb.len * 0.44, -6);
      ctx.stroke();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
      ctx.strokeStyle = rb.inner; ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-rb.len * 0.40, 0);
      ctx.bezierCurveTo(-rb.len * 0.14, -15, rb.len * 0.12, 15, rb.len * 0.40, -7);
      ctx.stroke();
      ctx.restore();
    }

    // 6. 3D 精工拉丝不锈钢 Y 型刨刀（含投影、铆钉转轴、双层钢刃、人体工学金属手柄）
    const px = peelerPos.active ? peelerPos.x : (cx + 82);
    const py = peelerPos.active ? peelerPos.y : (cy - 32);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(peelerPos.active ? 0.04 : -0.38);
    ctx.shadowColor = 'rgba(30, 41, 59, 0.26)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 7;

    // 金属 Y 叉外框
    const forkG = ctx.createLinearGradient(-26, -12, 26, 30);
    forkG.addColorStop(0, '#E2E8F0'); forkG.addColorStop(0.5, '#94A3B8'); forkG.addColorStop(1, '#475569');
    ctx.strokeStyle = forkG; ctx.lineWidth = 5.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, -8); ctx.lineTo(-22, 12); ctx.quadraticCurveTo(-12, 24, 0, 28);
    ctx.quadraticCurveTo(12, 24, 22, 12); ctx.lineTo(26, -8);
    ctx.stroke();

    // 中央浮雕薄不锈钢刃片 + 切口狭缝
    const bladeG = ctx.createLinearGradient(-24, -11, -24, -3);
    bladeG.addColorStop(0, '#FFFFFF'); bladeG.addColorStop(0.5, '#CBD5E1'); bladeG.addColorStop(1, '#64748B');
    ctx.fillStyle = bladeG;
    ctx.beginPath(); ctx.roundRect(-24, -12, 48, 8, 2); ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-18, -8); ctx.lineTo(18, -8); ctx.stroke();
    // 两侧不锈钢转轴铆钉
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.arc(-25, -8, 2.8, 0, Math.PI * 2); ctx.arc(25, -8, 2.8, 0, Math.PI * 2); ctx.fill();

    // 立体曲面拉丝不锈钢手柄
    const hG = ctx.createLinearGradient(-11, 26, 11, 26);
    hG.addColorStop(0, '#64748B'); hG.addColorStop(0.28, '#F8FAFC'); hG.addColorStop(0.62, '#CBD5E1'); hG.addColorStop(1, '#475569');
    ctx.fillStyle = hG;
    ctx.beginPath();
    ctx.moveTo(-6.5, 25);
    ctx.bezierCurveTo(-10, 48, -11.5, 84, -8.5, 102);
    ctx.quadraticCurveTo(0, 110, 8.5, 102);
    ctx.bezierCurveTo(11.5, 84, 10, 48, 6.5, 25);
    ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-3.5, 32); ctx.lineTo(-4.5, 98); ctx.stroke();
    ctx.restore();
  }

  // ---------- 绘制：2. 破壁榨汁机（3D 高硼硅玻璃杯 + 立体扰流筋 + 写实果块冰块 + 拉丝金属底座） ----------
  function drawBlenderScene(ctx) {
    // 1. 晨光奶油厨房台面背景（向上延伸覆盖刘海安全区，零顶部断层！）
    const bg = ctx.createLinearGradient(0, -96, 0, H);
    bg.addColorStop(0, '#FBF6EF'); bg.addColorStop(0.66, '#F4ECE1'); bg.addColorStop(0.665, '#ECE1D3'); bg.addColorStop(1, '#E2D3C0');
    ctx.fillStyle = bg; ctx.fillRect(-8, -96, W + 16, H + 200);
    // 柔和斜射窗光（向上延伸覆盖刘海安全区，零顶部断层！）
    const sunG = ctx.createLinearGradient(0, -96, W * 0.7, H * 0.55);
    sunG.addColorStop(0, 'rgba(255, 252, 240, 0.55)'); sunG.addColorStop(1, 'rgba(255, 252, 240, 0)');
    ctx.fillStyle = sunG; ctx.fillRect(-8, -96, W + 16, H * 0.66 + 96);

    // 底座接触阴影 + 防滑脚垫
    ctx.fillStyle = 'rgba(88, 62, 42, 0.20)';
    ctx.beginPath(); ctx.ellipse(cx + 4, cy + 168, 94, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4A3F38';
    ctx.beginPath(); ctx.roundRect(cx - 58, cy + 158, 16, 8, 4); ctx.roundRect(cx + 42, cy + 158, 16, 8, 4); ctx.fill();

    // 2. 立体哑光奶油白极简主机底座
    const baseG = ctx.createLinearGradient(cx - 76, cy + 84, cx + 76, cy + 84);
    baseG.addColorStop(0, '#DDD0C0'); baseG.addColorStop(0.26, '#FAF4EC'); baseG.addColorStop(0.68, '#EAE0D2'); baseG.addColorStop(1, '#BEAE9A');
    ctx.fillStyle = baseG;
    ctx.beginPath(); ctx.roundRect(cx - 74, cy + 84, 148, 78, [14, 14, 24, 24]); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; ctx.lineWidth = 1.6; ctx.stroke();

    // 顶部拉丝不锈钢承杯圈（质感金属环）
    const collarG = ctx.createLinearGradient(cx - 68, cy + 78, cx + 68, cy + 78);
    collarG.addColorStop(0, '#64748B'); collarG.addColorStop(0.28, '#F8FAFC'); collarG.addColorStop(0.65, '#CBD5E1'); collarG.addColorStop(1, '#475569');
    ctx.fillStyle = collarG;
    ctx.beginPath(); ctx.roundRect(cx - 68, cy + 76, 136, 12, 6); ctx.fill();

    // 立体车削金属无极调速旋钮
    ctx.save();
    ctx.shadowColor = 'rgba(72, 50, 32, 0.25)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    const ringG = ctx.createLinearGradient(cx - 24, cy + 100, cx + 24, cy + 148);
    ringG.addColorStop(0, '#FFFFFF'); ringG.addColorStop(1, '#94A3B8');
    ctx.fillStyle = ringG;
    ctx.beginPath(); ctx.arc(cx, cy + 124, 23, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    const dialG = ctx.createRadialGradient(cx - 6, cy + 118, 2, cx, cy + 124, 20);
    dialG.addColorStop(0, '#FFFFFF'); dialG.addColorStop(0.55, '#D8DEE6'); dialG.addColorStop(1, '#8A96A6');
    ctx.fillStyle = dialG;
    ctx.beginPath(); ctx.arc(cx, cy + 124, 19, 0, Math.PI * 2); ctx.fill();
    // 旋钮刻度灯（榨汁时亮珊瑚粉灯环）
    ctx.strokeStyle = holdingBlend ? '#FF4D7B' : '#64748B'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    const dAng = -Math.PI * 0.5 + blendPower * 1.35;
    ctx.moveTo(cx + Math.cos(dAng) * 7, cy + 124 + Math.sin(dAng) * 7);
    ctx.lineTo(cx + Math.cos(dAng) * 15, cy + 124 + Math.sin(dAng) * 15);
    ctx.stroke();
    if (holdingBlend) {
      ctx.strokeStyle = 'rgba(255, 77, 123, 0.65)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy + 124, 24.5, 0, Math.PI * 2); ctx.stroke();
    }

    // 3. 透明厚壁高硼硅玻璃破壁杯（真实抬杯 -> 移向冰饮杯 -> 左倾倒流 -> 回位动画！）
    let tiltAmt = 0;
    if (pourPhase > 0) {
      if (pourPhase < 0.18) tiltAmt = Math.sin((pourPhase / 0.18) * Math.PI * 0.5);
      else if (pourPhase < 0.80) tiltAmt = 1;
      else tiltAmt = Math.cos(((pourPhase - 0.80) / 0.20) * Math.PI * 0.5);
    }
    const jarShiftX = tiltAmt * 52;
    const jarLiftY = -tiltAmt * 42;
    const jarRot = -tiltAmt * 0.72; // 向左倾斜，让左侧鹰嘴倒流口精准对准左侧透明冰饮杯！
    const cupX = cx - 96 + (1 - cupVisible) * -70;
    const cupY = cy + 92;

    // 3.0 若处于倒杯/留杯展示期，先绘左侧冰饮杯后壁与吸管
    const isStreaming = pourPhase > 0.18 && pourPhase < 0.80;

    ctx.save();
    ctx.translate(cx + jarShiftX, cy + 78 + jarLiftY);
    ctx.rotate(jarRot);
    ctx.translate(-cx, -(cy + 78));

    // 厚实玻璃一体弯曲把手（双层折光描边）
    ctx.strokeStyle = 'rgba(148, 168, 186, 0.48)'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 80, cy - 96);
    ctx.quadraticCurveTo(cx + 128, cy - 92, cx + 122, cy - 22);
    ctx.quadraticCurveTo(cx + 118, cy + 44, cx + 70, cy + 48);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)'; ctx.lineWidth = 5;
    ctx.stroke();

    const traceJar = () => {
      ctx.beginPath();
      ctx.moveTo(cx - 94, cy - 118); // 左侧鹰嘴倒流口
      ctx.quadraticCurveTo(cx - 86, cy - 122, cx - 82, cy - 120);
      ctx.lineTo(cx + 84, cy - 120);
      ctx.lineTo(cx + 66, cy + 78);
      ctx.quadraticCurveTo(cx, cy + 86, cx - 66, cy + 78);
      ctx.lineTo(cx - 84, cy - 106);
      ctx.closePath();
    };

    // 玻璃后壁微泛青透光底
    ctx.save();
    traceJar();
    const glassBg = ctx.createLinearGradient(cx - 88, cy, cx + 88, cy);
    glassBg.addColorStop(0, 'rgba(220, 232, 242, 0.45)');
    glassBg.addColorStop(0.5, 'rgba(255, 255, 255, 0.25)');
    glassBg.addColorStop(1, 'rgba(205, 220, 234, 0.48)');
    ctx.fillStyle = glassBg; ctx.fill();
    ctx.clip();

    // 3a. 鲜果奶昔漩涡液体层（倒杯倾斜时遵循真实重力涌向左侧鹰嘴倒流口，100% 满杯对齐 600mL 刻度！）
    const liqH = liquidLevel > 0.01 ? Math.max(18, liquidLevel * 162) : 0;
    const liqTop = cy + 80 - liqH;
    if (liqH > 0) {
    const lg = ctx.createLinearGradient(cx - 75, liqTop, cx + 75, cy + 84);
    lg.addColorStop(0, `rgb(${Math.min(255, liquidCol.r + 28)}, ${Math.min(255, liquidCol.g + 24)}, ${Math.min(255, liquidCol.b + 24)})`);
    lg.addColorStop(0.55, `rgb(${liquidCol.r}, ${liquidCol.g}, ${liquidCol.b})`);
    lg.addColorStop(1, `rgb(${Math.max(0, liquidCol.r - 28)}, ${Math.max(0, liquidCol.g - 24)}, ${Math.max(0, liquidCol.b - 24)})`);
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(cx - 102, cy + 94);
    ctx.lineTo(cx - 102, liqTop - tiltAmt * 98);
    for (let x = -95; x <= 95; x += 10) {
      // 重力水平面补偿：倾斜倒汁时左高右低，顺势流到鹰嘴口！
      const tiltSlope = (x / 95) * (tiltAmt * 92);
      const wave = Math.sin(x * 0.08 + blendSpin * 1.45) * (2.5 + blendPower * 15);
      ctx.lineTo(cx + x, liqTop + tiltSlope + wave - tiltAmt * 22);
    }
    ctx.lineTo(cx + 102, cy + 94);
    ctx.closePath(); ctx.fill();
    }

    // 奶昔旋涡双色大理石纹
    if (liquidLevel > 0.16) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 56, liqTop + 18);
      ctx.bezierCurveTo(cx - 12, liqTop + 36 + Math.sin(blendSpin) * 8, cx + 22, liqTop + 6, cx + 56, liqTop + 26);
      ctx.stroke();
    }

    // 3b. 立体写实水果块 & 透明晶冰块（草莓带绿萼和金籽 / 芒果方块 / 蓝莓果粉 / 透冰折光！）
    for (const it of jarItems) {
      ctx.save();
      ctx.translate(cx + it.x, cy + it.y);
      ctx.rotate(it.rot);
      const sc = 0.45 + it.life * 0.65;
      ctx.scale(sc, sc);
      if (it.ice) {
        const ig = ctx.createLinearGradient(-it.rad, -it.rad, it.rad, it.rad);
        ig.addColorStop(0, 'rgba(255, 255, 255, 0.90)');
        ig.addColorStop(0.5, 'rgba(196, 236, 255, 0.65)');
        ig.addColorStop(1, 'rgba(130, 200, 240, 0.55)');
        ctx.fillStyle = ig;
        ctx.beginPath(); ctx.roundRect(-it.rad * 0.9, -it.rad * 0.9, it.rad * 1.8, it.rad * 1.8, 5); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath(); ctx.arc(-4, -3, 2.2, 0, Math.PI * 2); ctx.arc(3, 4, 1.4, 0, Math.PI * 2); ctx.fill();
      } else if (it.id === 'strawberry') {
        const sg = ctx.createRadialGradient(-5, -6, 1.5, 0, 0, it.rad * 1.18);
        sg.addColorStop(0, '#FF8AA2'); sg.addColorStop(0.28, '#F43F5E'); sg.addColorStop(0.76, '#BE123C'); sg.addColorStop(1, '#7F0A28');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(0, it.rad * 1.15);
        ctx.bezierCurveTo(it.rad * 1.15, it.rad * 0.2, it.rad * 0.95, -it.rad * 0.95, 0, -it.rad * 0.85);
        ctx.bezierCurveTo(-it.rad * 0.95, -it.rad * 0.95, -it.rad * 1.15, it.rad * 0.2, 0, it.rad * 1.15);
        ctx.fill();
        // 凹坑立体金籽（暗窝 + 亮籽）+ 立体绿花萼 + 水光反射
        [[-5.5, -2.5], [4.5, -1.5], [0, 5.5], [-4.5, 6.5], [5.5, 5.5], [0, -5], [-8, 1], [7.5, 1]].forEach(([sx, sy]) => {
          ctx.fillStyle = 'rgba(110, 8, 28, 0.55)';
          ctx.beginPath(); ctx.ellipse(sx + 0.5, sy + 0.6, 1.5, 1.1, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FDE047';
          ctx.beginPath(); ctx.ellipse(sx, sy, 1.1, 0.75, 0.2, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = 'rgba(255,255,255,0.46)';
        ctx.beginPath(); ctx.ellipse(-5, -6, 4.2, 2.2, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2B8A3E';
        ctx.beginPath();
        ctx.ellipse(-6, -it.rad * 0.82, 6.5, 2.8, -0.38, 0, Math.PI * 2);
        ctx.ellipse(6, -it.rad * 0.82, 6.5, 2.8, 0.38, 0, Math.PI * 2);
        ctx.ellipse(0, -it.rad * 0.88, 4.2, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (it.id === 'mango') {
        const mg = ctx.createRadialGradient(-5, -5, 2, 0, 0, it.rad * 1.2);
        mg.addColorStop(0, '#FFF0A0'); mg.addColorStop(0.45, '#FAB005'); mg.addColorStop(0.88, '#E67700'); mg.addColorStop(1, '#B45309');
        ctx.fillStyle = mg;
        ctx.beginPath(); ctx.roundRect(-it.rad * 0.88, -it.rad * 0.82, it.rad * 1.76, it.rad * 1.64, 5.5); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 250, 220, 0.38)'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(-it.rad * 0.6, -it.rad * 0.3); ctx.lineTo(it.rad * 0.6, -it.rad * 0.15); ctx.moveTo(-it.rad * 0.5, it.rad * 0.25); ctx.lineTo(it.rad * 0.55, it.rad * 0.35); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.beginPath(); ctx.ellipse(-it.rad * 0.35, -it.rad * 0.42, it.rad * 0.32, it.rad * 0.16, -0.4, 0, Math.PI * 2); ctx.fill();
      } else if (it.id === 'avocado') {
        ctx.fillStyle = '#2B5112';
        ctx.beginPath(); ctx.ellipse(0, 0, it.rad * 1.08, it.rad * 0.82, 0, 0, Math.PI * 2); ctx.fill();
        const avG = ctx.createRadialGradient(-3, -3, 2, 0, 0, it.rad * 0.9);
        avG.addColorStop(0, '#FFF5B8'); avG.addColorStop(0.55, '#C0EB75'); avG.addColorStop(1, '#5C940D');
        ctx.fillStyle = avG;
        ctx.beginPath(); ctx.ellipse(0, 0, it.rad * 0.90, it.rad * 0.66, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        ctx.beginPath(); ctx.ellipse(-4, -3, 5, 2.2, -0.3, 0, Math.PI * 2); ctx.fill();
      } else {
        // 带着天然浅蓝果粉与星形花萼的 3D 蓝莓
        const bg3 = ctx.createRadialGradient(-4, -4, 1, 0, 0, it.rad);
        bg3.addColorStop(0, '#C7D2FE'); bg3.addColorStop(0.45, '#4F46E5'); bg3.addColorStop(0.85, '#312E81'); bg3.addColorStop(1, '#1E1B4B');
        ctx.fillStyle = bg3;
        ctx.beginPath(); ctx.arc(0, 0, it.rad, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1E1B4B';
        ctx.beginPath(); ctx.arc(0, -it.rad * 0.55, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.ellipse(-4, -3, 3.2, 1.8, -0.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 搅拌气泡与杯壁奶昔飞溅点
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    for (const bb of blendBubbles) {
      ctx.globalAlpha = bb.life;
      ctx.beginPath(); ctx.arc(cx + bb.x, cy + bb.y, bb.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3c. 底部 6 叶精钢破壁刀头组
    ctx.save();
    ctx.translate(cx, cy + 66);
    ctx.scale(1, 0.36);
    ctx.rotate(blendSpin);
    for (let k = 0; k < 6; k++) {
      ctx.rotate(Math.PI / 3);
      const bG = ctx.createLinearGradient(0, -5, 42, 5);
      bG.addColorStop(0, '#E2E8F0'); bG.addColorStop(0.6, '#94A3B8'); bG.addColorStop(1, '#475569');
      ctx.fillStyle = bG;
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(42, -2); ctx.lineTo(35, 6); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();

    // 3d. 杯身内部立体玻璃扰流筋 & 刻度线
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 46, cy - 102); ctx.lineTo(cx - 38, cy + 68);
    ctx.moveTo(cx + 46, cy - 102); ctx.lineTo(cx + 38, cy + 68);
    ctx.stroke();

    ctx.restore(); // end jar clip

    // 3e. 玻璃外壁双层折光高光 + mL 刻度丝印
    ctx.save();
    traceJar();
    ctx.strokeStyle = 'rgba(164, 180, 196, 0.82)'; ctx.lineWidth = 3.2; ctx.stroke();
    // 左侧宽反光带 + 右侧窄反光丝
    const refG = ctx.createLinearGradient(cx - 76, cy - 110, cx - 54, cy - 110);
    refG.addColorStop(0, 'rgba(255,255,255,0.58)'); refG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = refG;
    ctx.beginPath(); ctx.roundRect(cx - 76, cy - 110, 20, 178, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath(); ctx.roundRect(cx + 56, cy - 104, 6, 168, 3); ctx.fill();
    // 刻度线
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)'; ctx.lineWidth = 1.3;
    ctx.fillStyle = 'rgba(100, 116, 139, 0.50)'; ctx.font = '700 9px -apple-system, sans-serif';
    [600, 400, 200].forEach((ml, i) => {
      const y = cy - 72 + i * 48;
      ctx.beginPath(); ctx.moveTo(cx - 22, y); ctx.lineTo(cx - 8, y); ctx.stroke();
      ctx.fillText(String(ml), cx - 4, y + 3);
    });
    // 玻璃杯口厚椭圆环
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.ellipse(cx, cy - 119, 84, 12, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(cx, cy - 119, 82, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    ctx.restore(); // end pour tilt

    // 4. 超写实透明竖棱冰饮杯 + 丝滑浓稠果汁水流 + 飞溅液珠 + 绵密奶泡 + 条纹吸管！
    if (cupVisible > 0.01) {
      const cw = 84, ch = 128;
      const cupTopY = cupY - ch * 0.5;
      const cupBotY = cupY + ch * 0.5;
      const fillH = cupFill * (ch - 14);
      const surfY = cupBotY - 6 - fillH;

      // 计算旋转后破壁杯左侧鹰嘴倒流口 (-94, -196 相对旋转中心) 的真实世界坐标！
      const pivX = cx + jarShiftX, pivY = cy + 78 + jarLiftY;
      const lx = -92, ly = -196;
      const spoutX = pivX + lx * Math.cos(jarRot) - ly * Math.sin(jarRot);
      const spoutY = pivY + lx * Math.sin(jarRot) + ly * Math.cos(jarRot);

      // 4a. 倾倒中的浓稠丝滑弧形果汁流（带中心高光带与随杯内液面动态衔接！）
      if (isStreaming) {
        const streamW = 10 + Math.sin(tSec * 22) * 1.4;
        ctx.save();
        ctx.strokeStyle = `rgb(${cupCol.r}, ${cupCol.g}, ${cupCol.b})`;
        ctx.lineWidth = streamW;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(spoutX, spoutY);
        ctx.quadraticCurveTo(cupX + 8, (spoutY + surfY) * 0.45, cupX, surfY + 4);
        ctx.stroke();
        // 水流丝滑液面亮高光丝
        ctx.strokeStyle = `rgba(255, 255, 255, 0.55)`;
        ctx.lineWidth = streamW * 0.30;
        ctx.beginPath();
        ctx.moveTo(spoutX - 2, spoutY + 2);
        ctx.quadraticCurveTo(cupX + 5, (spoutY + surfY) * 0.45, cupX - 2, surfY + 2);
        ctx.stroke();
        ctx.restore();
      }

      // 4b. 透明竖棱冰饮杯落地投影 + 杯身
      ctx.save();
      ctx.globalAlpha = cupVisible;
      ctx.fillStyle = 'rgba(72, 48, 28, 0.22)';
      ctx.beginPath(); ctx.ellipse(cupX + 4, cupBotY + 8, 42, 11, 0, 0, Math.PI * 2); ctx.fill();

      // 满杯后斜插进来的红白条纹吸管（先画杯内段）
      if (cupFill > 0.72) {
        const strawPop = Math.min(1, (cupFill - 0.72) / 0.18);
        ctx.save();
        ctx.translate(cupX + 14, cupTopY - 34 + (1 - strawPop) * 32);
        ctx.rotate(0.24);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.roundRect(-4.5, 0, 9, 134, 4); ctx.fill();
        ctx.fillStyle = '#FF5C85';
        for (let sy = 8; sy < 126; sy += 16) {
          ctx.beginPath(); ctx.moveTo(-4.5, sy); ctx.lineTo(4.5, sy - 5); ctx.lineTo(4.5, sy + 2); ctx.lineTo(-4.5, sy + 7); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }

      const traceCup = () => {
        ctx.beginPath();
        ctx.moveTo(cupX - cw * 0.5, cupTopY);
        ctx.lineTo(cupX + cw * 0.5, cupTopY);
        ctx.lineTo(cupX + cw * 0.38, cupBotY);
        ctx.quadraticCurveTo(cupX, cupBotY + 8, cupX - cw * 0.38, cupBotY);
        ctx.closePath();
      };

      ctx.save();
      traceCup();
      ctx.fillStyle = 'rgba(240, 248, 255, 0.38)';
      ctx.fill();
      ctx.clip();

      // 逐渐注满的浓稠鲜果奶昔 + 顶部奶油白泡沫环
      if (cupFill > 0.01) {
        const cg = ctx.createLinearGradient(cupX - 42, surfY, cupX + 42, cupBotY);
        cg.addColorStop(0, `rgb(${Math.min(255, cupCol.r + 32)}, ${Math.min(255, cupCol.g + 26)}, ${Math.min(255, cupCol.b + 26)})`);
        cg.addColorStop(0.55, `rgb(${cupCol.r}, ${cupCol.g}, ${cupCol.b})`);
        cg.addColorStop(1, `rgb(${Math.max(0, cupCol.r - 32)}, ${Math.max(0, cupCol.g - 26)}, ${Math.max(0, cupCol.b - 26)})`);
        ctx.fillStyle = cg;
        ctx.fillRect(cupX - 46, surfY, 92, cupBotY - surfY + 12);
        // 顶层绵密奶昔柔泡
        ctx.fillStyle = 'rgba(255, 252, 248, 0.72)';
        ctx.beginPath(); ctx.ellipse(cupX, surfY, 38, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      }

      // 玻璃竖棱折光纹 + 冰杯水珠
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'; ctx.lineWidth = 2.4;
      for (let fx = -24; fx <= 24; fx += 12) {
        ctx.beginPath(); ctx.moveTo(cupX + fx, cupTopY + 6); ctx.lineTo(cupX + fx * 0.80, cupBotY - 4); ctx.stroke();
      }
      ctx.restore();

      // 飞溅出的鲜果汁小液滴
      for (const pd of pourDrops) {
        ctx.fillStyle = `rgba(${cupCol.r}, ${cupCol.g}, ${cupCol.b}, ${pd.life})`;
        ctx.beginPath(); ctx.arc(cupX + pd.x, surfY + pd.y, pd.r, 0, Math.PI * 2); ctx.fill();
      }

      // 玻璃杯外壁描边 & 椭圆杯口高光
      traceCup();
      ctx.strokeStyle = 'rgba(180, 198, 214, 0.85)'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(cupX, cupTopY, cw * 0.5, 8.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  // ---------- 绘制：3. 盘沿敲鸡蛋（宽口点彩浅瓷盘 + 独立流动摊开的透明双层蛋白 + 窗光金蛋黄！） ----------
  function drawEggScene(ctx) {
    const ek = EGG_KINDS[eggKindIdx];
    const bowlY = cy + 46;

    // 1. 暖米色石材桌面 + 顶部亚麻餐布折纹（向上延展覆盖刘海状态栏，100% 铺满零断层！）
    const bg = ctx.createLinearGradient(0, -96, 0, H);
    bg.addColorStop(0, '#F7EFE5'); bg.addColorStop(1, '#E9DDD0');
    ctx.fillStyle = bg; ctx.fillRect(-8, -96, W + 16, H + 200);
    ctx.fillStyle = 'rgba(218, 204, 188, 0.45)';
    ctx.beginPath(); ctx.moveTo(-8, -96); ctx.lineTo(W + 8, -96); ctx.lineTo(W + 8, 68); ctx.quadraticCurveTo(cx, 88, -8, 62); ctx.closePath(); ctx.fill();

    // 2. 宽口日式点彩浅瓷盘（更开阔的 3/4 俯视盘面，清晰展现每一颗鸡蛋透明蛋白摊满盘底！）
    const pRx = 148, pRy = 82;
    ctx.fillStyle = 'rgba(84, 60, 40, 0.19)';
    ctx.beginPath(); ctx.ellipse(cx + 6, bowlY + 26, pRx + 4, pRy * 0.96, 0, 0, Math.PI * 2); ctx.fill();

    // 瓷盘外厚壁底座
    const bwG = ctx.createLinearGradient(cx - pRx, bowlY - 20, cx + pRx, bowlY + 86);
    bwG.addColorStop(0, '#DCD0C2'); bwG.addColorStop(0.35, '#F7F1E9'); bwG.addColorStop(0.75, '#E2D6C6'); bwG.addColorStop(1, '#B6A592');
    ctx.fillStyle = bwG;
    ctx.beginPath(); ctx.ellipse(cx, bowlY + 12, pRx, pRy * 0.96, 0, 0, Math.PI * 2); ctx.fill();

    // 宽阔瓷盘内釉面
    const biG = ctx.createRadialGradient(cx - 28, bowlY - 18, 12, cx, bowlY + 4, pRx);
    biG.addColorStop(0, '#FAF5EE'); biG.addColorStop(0.68, '#EAE0D2'); biG.addColorStop(1, '#C9BAA6');
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, bowlY, pRx - 8, pRy - 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = biG; ctx.fill();
    ctx.clip();
    // 粗陶细腻铁砂点彩（让透明蛋白的湿润折射一眼可见！）
    ctx.fillStyle = 'rgba(96, 70, 48, 0.22)';
    for (let i = 0; i < 42; i++) {
      const a = i * 2.39996;
      const rr = Math.sqrt((i + 0.5) / 42);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * rr * (pRx - 16), bowlY + Math.sin(a) * rr * (pRy - 14), i % 3 === 0 ? 1.5 : 1.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2b. 每一颗鸡蛋独立向四周流动摊开的「双层晶亮蛋白」（稀蛋白宽薄水膜 + 浓蛋白柔厚圈 + 白色系带！）
    const drawSingleYolk = (yk, yx, yy, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(yx, yy);
      ctx.scale(yk.squish, 1 / Math.max(0.7, yk.squish));
      ctx.fillStyle = 'rgba(180, 96, 12, 0.22)';
      ctx.beginPath(); ctx.ellipse(2, 5, yk.r * 1.04, yk.r * 0.84, 0, 0, Math.PI * 2); ctx.fill();
      const yg = ctx.createRadialGradient(-yk.r * 0.30, -yk.r * 0.34, 2, 0, 0, yk.r * 1.05);
      yg.addColorStop(0, '#FFF6CC');
      yg.addColorStop(0.24, yk.hi);
      yg.addColorStop(0.82, yk.lo);
      yg.addColorStop(1, '#B44406');
      ctx.fillStyle = yg;
      ctx.beginPath(); ctx.ellipse(0, 0, yk.r, yk.r * 0.86, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
      ctx.beginPath(); ctx.ellipse(-yk.r * 0.34, -yk.r * 0.28, yk.r * 0.26, yk.r * 0.14, -0.52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath(); ctx.arc(yk.r * 0.32, yk.r * 0.22, yk.r * 0.11, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };

    if (yolks.length > 0) {
      if (whiskMix > 0.08) {
        const albG = ctx.createRadialGradient(cx, bowlY + 4, 14, cx, bowlY + 6, pRx - 12);
        albG.addColorStop(0, `rgba(255, 212, 59, ${0.42 + whiskMix * 0.54})`);
        albG.addColorStop(0.7, `rgba(245, 158, 11, ${0.34 + whiskMix * 0.58})`);
        albG.addColorStop(1, `rgba(217, 119, 6, ${0.26 + whiskMix * 0.52})`);
        ctx.fillStyle = albG;
        ctx.beginPath(); ctx.ellipse(cx, bowlY + 4, pRx - 14, pRy - 12, 0, 0, Math.PI * 2); ctx.fill();
      }
      // 未打散的新鲜蛋蛋白水膜（即便盘底已有搅拌蛋液，新磕入的生蛋蛋白也会自然摊开在表面！）
      for (const yk of yolks) {
        if (yk.dropY < -18) continue;
        const yMix = yk.mix || 0;
        const albAlpha = Math.max(0, 1 - yMix * 1.45);
        if (albAlpha <= 0.04) continue;
        const sp = yk.spread || 0.25;
        const yx = cx + yk.ox, yy = bowlY + yk.oy;
        const outerRx = (yk.albR || 56) * (0.42 + sp * 0.92);
        const outerRy = outerRx * 0.62;
        const seed = yk.albSeed || 1;

        const traceOrganicPuddle = (rx, ry, wobble) => {
          const pts = [];
          const N = 24;
          for (let i = 0; i < N; i++) {
            const a = (i / N) * Math.PI * 2;
            const k = 1 + Math.sin(a * 3 + seed) * wobble + Math.cos(a * 5 - seed * 1.4) * (wobble * 0.45);
            pts.push({ x: yx + Math.cos(a) * rx * k, y: yy + Math.sin(a) * ry * k });
          }
          ctx.beginPath();
          const firstMidX = (pts[N - 1].x + pts[0].x) * 0.5;
          const firstMidY = (pts[N - 1].y + pts[0].y) * 0.5;
          ctx.moveTo(firstMidX, firstMidY);
          for (let i = 0; i < N; i++) {
            const p1 = pts[i], p2 = pts[(i + 1) % N];
            ctx.quadraticCurveTo(p1.x, p1.y, (p1.x + p2.x) * 0.5, (p1.y + p2.y) * 0.5);
          }
          ctx.closePath();
        };

        ctx.save();
        ctx.globalAlpha = albAlpha * (whiskMix > 0.08 ? 0.65 : 1);
        traceOrganicPuddle(outerRx, outerRy, 0.095);
        const thinG = ctx.createRadialGradient(yx - outerRx * 0.25, yy - outerRy * 0.25, 4, yx, yy, outerRx * 1.1);
        thinG.addColorStop(0, 'rgba(255, 254, 245, 0.72)');
        thinG.addColorStop(0.68, 'rgba(252, 247, 232, 0.48)');
        thinG.addColorStop(0.92, 'rgba(235, 224, 198, 0.34)');
        thinG.addColorStop(1, 'rgba(186, 168, 138, 0.22)');
        ctx.fillStyle = thinG;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.44)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        traceOrganicPuddle(outerRx * 0.56, outerRy * 0.58, 0.07);
        const thickG = ctx.createRadialGradient(yx - 8, yy - 6, 4, yx, yy, outerRx * 0.62);
        thickG.addColorStop(0, 'rgba(255, 253, 242, 0.88)');
        thickG.addColorStop(0.75, 'rgba(255, 249, 230, 0.64)');
        thickG.addColorStop(1, 'rgba(244, 232, 200, 0.22)');
        ctx.fillStyle = thickG;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.84)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.ellipse(yx - outerRx * 0.14, yy - outerRy * 0.14, outerRx * 0.34, outerRy * 0.26, -0.25, -2.5, -0.7); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 252, 0.72)'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(yx + yk.r * 0.85, yy - 2); ctx.quadraticCurveTo(yx + yk.r * 1.25, yy - 5, yx + yk.r * 1.45, yy + 3); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
        ctx.beginPath();
        ctx.arc(yx - outerRx * 0.45, yy + outerRy * 0.25, 2.2, 0, Math.PI * 2);
        ctx.arc(yx + outerRx * 0.38, yy - outerRy * 0.30, 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (whiskMix > 0.12) {
        // 大理石蛋黄蛋白拉丝旋涡 + 绵密打蛋细泡环！
        ctx.strokeStyle = `rgba(255, 244, 200, ${Math.min(0.75, whiskMix * 0.72)})`; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.ellipse(cx, bowlY + 4, 92, 42, whiskSpin * 0.35 + tSec * 1.4, 0, Math.PI * 1.45);
        ctx.stroke();
        ctx.strokeStyle = `rgba(245, 158, 11, ${Math.min(0.65, (1 - whiskMix * 0.4) * whiskMix * 1.2)})`; ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(cx, bowlY + 4, 64, 28, -whiskSpin * 0.45, 0.4, Math.PI * 1.65);
        ctx.stroke();
        if (whiskMix > 0.35) {
          ctx.fillStyle = `rgba(255, 253, 240, ${Math.min(0.85, (whiskMix - 0.3) * 1.15)})`;
          for (let b = 0; b < 22; b++) {
            const ba = (b / 22) * Math.PI * 2 + whiskSpin * 0.15;
            const br = 0.70 + (b % 3) * 0.08;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(ba) * (pRx - 22) * br, bowlY + 4 + Math.sin(ba) * (pRy - 18) * br, 1.5 + (b % 3) * 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 已落盘的饱满 Q 弹 3D 金黄蛋黄（每颗独立按自身 mix 控制透明度，搅拌后新磕的蛋黄 100% 清晰可见！）
      for (const yk of yolks) {
        if (yk.dropY < -8) continue;
        const ya = Math.max(0, 1 - (yk.mix || 0) * 1.15);
        if (ya <= 0.02) continue;
        drawSingleYolk(yk, cx + yk.ox, bowlY + yk.oy + yk.dropY, ya);
      }
    }
    ctx.restore();

    // 粗陶浅盘口厚润深褐芝麻边釉面
    ctx.strokeStyle = '#A89480'; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.ellipse(cx, bowlY, pRx - 5, pRy - 4, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#FFFDF9'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(cx, bowlY - 0.8, pRx - 7, pRy - 5.5, 0, 0, Math.PI * 2); ctx.stroke();

    // 正在从掰开蛋壳中滑落的饱满蛋黄与拉丝透明蛋白（在瓷盘裁剪区外绘制，清晰可见下落全过程！）
    for (const yk of yolks) {
      if (yk.dropY >= -8) continue;
      const yx = cx + yk.ox * 0.35, yy = bowlY + yk.oy * 0.35 + yk.dropY;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 240, 0.72)';
      ctx.beginPath();
      ctx.ellipse(yx, yy - 14, yk.r * 0.62, yk.r * 1.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawSingleYolk(yk, yx, yy, 1);
    }

    // 3. 顶部 3D 斑点鸡蛋（磕裂 & 双半壳内衬白膜分离动画！）
    if (!whiskMode) {
      const knockDrop = Math.sin(eggKnockAnim * Math.PI) * 44;
      const ex = cx + (eggKnockAnim > 0 ? 58 * Math.sin(eggKnockAnim * Math.PI) : 0);
      const ey = cy - 94 + knockDrop;
      const splitGap = eggPhase === 'splitting' ? Math.sin(eggSplitAnim * Math.PI) * 38 : 0;
      const splitRot = eggPhase === 'splitting' ? Math.sin(eggSplitAnim * Math.PI) * 0.58 : 0;

      const drawEggHalf = (side, ox, rot) => {
        ctx.save();
        ctx.translate(ex + ox, ey); ctx.rotate(rot);
        ctx.shadowColor = 'rgba(92, 58, 32, 0.22)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
        const eg = ctx.createRadialGradient(-16, -22, 5, 4, 4, 58);
        eg.addColorStop(0, ek.shellHi); eg.addColorStop(0.58, ek.shellMid); eg.addColorStop(1, ek.shellLo);
        ctx.fillStyle = eg;
        ctx.beginPath();
        if (side === 0) {
          // 真实鸡蛋上尖下圆卵形曲线
          ctx.moveTo(0, -52);
          ctx.bezierCurveTo(34, -50, 44, -6, 39, 26);
          ctx.bezierCurveTo(35, 50, 14, 56, 0, 56);
          ctx.bezierCurveTo(-14, 56, -35, 50, -39, 26);
          ctx.bezierCurveTo(-44, -6, -34, -50, 0, -52);
        } else if (side < 0) {
          ctx.ellipse(0, 0, 40, 52, 0, Math.PI * 0.5, Math.PI * 1.5);
          ctx.lineTo(8, -22); ctx.lineTo(-4, -6); ctx.lineTo(9, 10); ctx.lineTo(-3, 28); ctx.closePath();
        } else {
          ctx.ellipse(0, 0, 40, 52, 0, -Math.PI * 0.5, Math.PI * 0.5);
          ctx.lineTo(-8, 28); ctx.lineTo(4, 10); ctx.lineTo(-9, -6); ctx.lineTo(3, -22); ctx.closePath();
        }
        ctx.fill();
        ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
        // 掰开时露出的乳白蛋壳内壁凹面
        if (side !== 0) {
          ctx.fillStyle = '#FDF7F0';
          ctx.beginPath();
          ctx.ellipse(side < 0 ? 2 : -2, 2, 10, 38, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // 蛋壳微气孔斑点
        ctx.fillStyle = 'rgba(110, 68, 36, 0.14)';
        for (let k = 0; k < 14; k++) {
          const px = -22 + ((k * 19) % 44);
          const py = -32 + ((k * 23) % 64);
          if (side < 0 && px > 0) continue;
          if (side > 0 && px < 0) continue;
          ctx.beginPath(); ctx.arc(px, py, 1.1, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      };

      if (splitGap > 2) {
        drawEggHalf(-1, -splitGap, -splitRot);
        drawEggHalf(1, splitGap, splitRot);
      } else {
        drawEggHalf(0, 0, eggKnockAnim * 0.16);
        // 有机蛛网状蛋壳发丝裂纹（含白色内壳膜微露）
        if (eggCracks > 0) {
          ctx.save();
          ctx.translate(ex, ey);
          ctx.strokeStyle = 'rgba(255, 250, 240, 0.85)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-16, 4); ctx.lineTo(-4, -6); ctx.lineTo(8, 5);
          if (eggCracks >= 2) { ctx.lineTo(22, -4); ctx.moveTo(-4, -6); ctx.lineTo(2, -22); ctx.moveTo(8, 5); ctx.lineTo(14, 22); }
          ctx.stroke();
          ctx.strokeStyle = '#52341F'; ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.restore();
        }
      }
    } else {
      // 4. 一双写实温润天然竹木筷子（V 字夹角探入瓷盘，高速画圈搅打蛋液！）
      ctx.save();
      ctx.translate(whiskPos.x, whiskPos.y);
      const jitterAng = (holdingWhisk || down) ? Math.sin(whiskSpin * 2.2) * 0.08 : Math.sin(tSec * 2.2) * 0.02;
      ctx.rotate(0.42 + jitterAng);
      // 双筷落影
      ctx.strokeStyle = 'rgba(72, 46, 20, 0.16)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(6, 12); ctx.lineTo(14, -142); ctx.stroke();
      // 绘一左一右两根微张 V 形的车削原木筷
      [
        { tipX: -7, topX: -12, tilt: -0.04, colA: '#F3D6A4', colB: '#B88246', colC: '#6B421E' },
        { tipX: 7,  topX: 16,  tilt: 0.05,  colA: '#E8C58E', colB: '#A46E36', colC: '#5A3616' },
      ].forEach(ch => {
        ctx.save();
        const cg = ctx.createLinearGradient(ch.tipX - 5, 0, ch.tipX + 5, 0);
        cg.addColorStop(0, ch.colC); cg.addColorStop(0.35, ch.colA); cg.addColorStop(0.75, ch.colB); cg.addColorStop(1, ch.colC);
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(ch.tipX - 2.3, 4);
        ctx.lineTo(ch.topX - 4.8, -168);
        ctx.quadraticCurveTo(ch.topX, -173, ch.topX + 4.8, -168);
        ctx.lineTo(ch.tipX + 2.3, 4);
        ctx.quadraticCurveTo(ch.tipX, 8, ch.tipX - 2.3, 4);
        ctx.closePath();
        ctx.fill();
        // 筷尾深棕缠线防滑纹
        ctx.strokeStyle = 'rgba(92, 52, 22, 0.55)'; ctx.lineWidth = 1.4;
        for (let r = -152; r <= -138; r += 4.5) {
          ctx.beginPath(); ctx.moveTo(ch.topX - 4.2, r); ctx.lineTo(ch.topX + 4.2, r); ctx.stroke();
        }
        // 筷尖沾满晶亮金黄蛋液光泽
        if (whiskMix > 0.04) {
          ctx.fillStyle = 'rgba(255, 206, 56, 0.78)';
          ctx.beginPath(); ctx.ellipse(ch.tipX, 0, 2.8, 12, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });
      ctx.restore();
    }

    for (const sf of shellFrags) {
      ctx.save(); ctx.globalAlpha = sf.life; ctx.fillStyle = sf.col;
      ctx.beginPath(); ctx.moveTo(sf.x, sf.y - sf.r); ctx.lineTo(sf.x + sf.r, sf.y + sf.r * 0.6); ctx.lineTo(sf.x - sf.r, sf.y + sf.r * 0.4); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  function draw(ctx) {
    const m = M().id;
    if (m === 'peel') drawPeelScene(ctx);
    else if (m === 'blender') drawBlenderScene(ctx);
    else drawEggScene(ctx);
  }

  return {
    id: 'kitchen',
    name: '厨房写实解压',
    MODES,
    get hint() { return M().hint; },
    init(h) { host = h; initPeel(); },
    setMode,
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
