/* 玩法 9 · 超写实冰淇淋厚膏史莱姆工坊 Gelato Slime Atelier
 * - 全系 5 款 100% 不透明厚实意式冰淇淋膏状质感（香草奶油 / 草莓奶霜 / 宇治抹茶 / 香芋脆珠 / 海盐蓝莓）
 * - 真实哑光丝绒微颗粒 + 厚重 3D 冰淇淋裱花脊线 + 深挖抹痕软沟槽 + 全羽化零边指印
 * - 核心解压机制「捏出珠子」：膏体内埋藏数十颗半透隐约鼓包的彩色糖珠/珍珠，按压揉捏时一颗颗从冰淇淋膏体里「啵！」地挤出来滚落到表面和陶瓷盘里，点「🫧 加珠子」或「🌀 揉进膏体」可无限循环再挤！
 */
const ToySlime = (() => {
  const TYPES = [
    {
      id: 'butter', name: '🍦 香草冰淇淋膏',
      hint: '哑光香草冰淇淋膏！搓揉留指印，点下方自由加珠子亮粉',
      colHi: '#FFFBF0', colMid: '#F8E3B5', colDeep: '#DAB068', colEdge: '#FFFDF7',
      swirlHi: '#FFFFFF', swirlMid: '#FDECC7', swirlShadow: 'rgba(164, 114, 42, 0.28)',
      dimpleDark: 'rgba(146, 94, 28, 0.36)', dimpleRim: 'rgba(255, 253, 244, 0.80)',
      smearGroove: 'rgba(160, 108, 38, 0.24)', smearRidge: 'rgba(255, 253, 245, 0.78)',
      veilCol: 'rgba(250, 232, 194, 0.72)',
      gloss: 0.16, velvet: 0.42, bounceK: 0.028, damp: 0.79, dimpleDecay: 0.085,
      initBeads: 34,
      beadPalette: ['#FF85A1', '#FFD166', '#72DDF7', '#B388EB', '#FFFDF5', '#F9A8D4'],
      glitterPalette: ['#FFF6C4', '#FFD166', '#FFE4F0', '#FFFFFF', '#A5F3FC', '#F4C430'],
      beadLabel: '彩虹珍珠糖珠',
      pokeWord: '丝滑冰淇淋膏!', pokeCol: '#C87D1E',
    },
    {
      id: 'strawberry', name: '🍓 草莓奶霜膏',
      hint: '浓郁草莓冰淇淋膏！绵密搓揉，点下方自由加草莓珠与亮粉',
      colHi: '#FFF0F5', colMid: '#FFB6CD', colDeep: '#DB6E95', colEdge: '#FFF8FA',
      swirlHi: '#FFFFFF', swirlMid: '#FFDCE8', swirlShadow: 'rgba(176, 58, 98, 0.26)',
      dimpleDark: 'rgba(162, 48, 88, 0.34)', dimpleRim: 'rgba(255, 248, 251, 0.82)',
      smearGroove: 'rgba(172, 56, 96, 0.22)', smearRidge: 'rgba(255, 250, 252, 0.76)',
      veilCol: 'rgba(255, 192, 212, 0.72)',
      gloss: 0.22, velvet: 0.34, bounceK: 0.032, damp: 0.80, dimpleDecay: 0.10,
      initBeads: 36,
      beadPalette: ['#E11D48', '#FF6B9A', '#FFFFFF', '#FFE4EE', '#FDE047'],
      glitterPalette: ['#FFFFFF', '#FF99C8', '#FFD166', '#FFE4F3', '#FF5C8A', '#FDE68A'],
      beadLabel: '草莓爆珠与奶珍珠',
      pokeWord: '浓郁草莓膏!', pokeCol: '#E04676',
    },
    {
      id: 'matcha', name: '🍵 宇治抹茶膏',
      hint: '厚润抹茶芝士冰淇淋膏！点下方可加白巧翡翠珠与金闪亮粉',
      colHi: '#E8F2D6', colMid: '#9EC278', colDeep: '#5E883E', colEdge: '#F5FAEC',
      swirlHi: '#FFFDF7', swirlMid: '#ECF4DE', swirlShadow: 'rgba(58, 92, 34, 0.28)',
      dimpleDark: 'rgba(48, 78, 26, 0.36)', dimpleRim: 'rgba(248, 253, 240, 0.78)',
      smearGroove: 'rgba(56, 88, 32, 0.24)', smearRidge: 'rgba(255, 253, 246, 0.74)',
      veilCol: 'rgba(166, 200, 128, 0.72)',
      gloss: 0.18, velvet: 0.40, bounceK: 0.030, damp: 0.80, dimpleDecay: 0.09,
      initBeads: 34,
      beadPalette: ['#FFFDF6', '#F4E5C2', '#3F6B24', '#86C254', '#F5C445'],
      glitterPalette: ['#FFE57F', '#F5C445', '#FFFFFF', '#D9F99D', '#FEF3C7'],
      beadLabel: '白巧豆与抹茶珠',
      pokeWord: '厚润抹茶膏!', pokeCol: '#4F7A2E',
    },
    {
      id: 'crunch', name: '💜 香芋脆珠膏',
      hint: '香芋牛奶雪花冰淇淋膏！点「🫧 加珠子」倒入马卡龙脆珠',
      colHi: '#FBF7FF', colMid: '#D8C8F6', colDeep: '#A388DC', colEdge: '#FFFFFF',
      swirlHi: '#FFFFFF', swirlMid: '#EEE5FF', swirlShadow: 'rgba(104, 74, 166, 0.26)',
      dimpleDark: 'rgba(92, 62, 156, 0.34)', dimpleRim: 'rgba(255, 253, 255, 0.80)',
      smearGroove: 'rgba(102, 72, 164, 0.20)', smearRidge: 'rgba(255, 255, 255, 0.74)',
      veilCol: 'rgba(218, 202, 248, 0.72)',
      gloss: 0.20, velvet: 0.36, bounceK: 0.035, damp: 0.82, dimpleDecay: 0.11,
      initBeads: 56,
      beadPalette: ['#FFFFFF', '#FF9EC4', '#9AE6FF', '#FFE680', '#C4A7FF'],
      glitterPalette: ['#FFFFFF', '#E9D5FF', '#93C5FD', '#FBCFE8', '#FDE68A', '#C4B5FD'],
      beadLabel: '马卡龙脆雪珠',
      pokeWord: '咔嚓挤脆珠!', pokeCol: '#7C4DFF',
    },
    {
      id: 'clear', name: '🫐 海盐蓝莓膏',
      hint: '厚实海盐蓝莓乳酪膏！绵密抹压，点下方自由加珍珠与亮粉',
      colHi: '#EFF9FF', colMid: '#A6D8F8', colDeep: '#5C9ED4', colEdge: '#F8FDFF',
      swirlHi: '#FFFFFF', swirlMid: '#D8EEFD', swirlShadow: 'rgba(42, 98, 156, 0.26)',
      dimpleDark: 'rgba(34, 86, 144, 0.34)', dimpleRim: 'rgba(248, 253, 255, 0.82)',
      smearGroove: 'rgba(40, 96, 152, 0.22)', smearRidge: 'rgba(255, 255, 255, 0.78)',
      veilCol: 'rgba(174, 218, 248, 0.72)',
      gloss: 0.24, velvet: 0.32, bounceK: 0.033, damp: 0.81, dimpleDecay: 0.10,
      initBeads: 38,
      beadPalette: ['#3B82F6', '#93C5FD', '#FFFFFF', '#E0F2FE', '#A78BFA'],
      glitterPalette: ['#FFFFFF', '#7DD3FC', '#BAE6FD', '#DDD6FE', '#FEF08A', '#60A5FA'],
      beadLabel: '海盐蓝莓珍珠',
      pokeWord: '绵密海盐膏!', pokeCol: '#2563EB',
    },
  ];

  const N = 40;

  let W = 390, H = 540, cx = 195, cy = 282, baseR = 124;
  let typeIdx = 0; // 默认：香草冰淇淋膏
  let pts = [];
  let dimples = [];
  let beads = [];      // state: 'inside' (埋在膏内隐约鼓包) | 'surface' (半露在表面) | 'popped' (挤出滚落到盘中！)
  let glitters = [];   // 撒入冰淇淋膏体的极光细闪亮粉 & 六角闪片 & 微星芒！
  let smears = [];
  let swirls = [];
  let foldPleats = [];
  let popRipples = []; // 珠子从膏体里「啵」挤出来时的小奶油口涟漪！
  let tSec = 0;
  let press = null;
  let foldAnim = 0;
  let pokeCount = 0;
  let poppedTotal = 0;
  let host = null;
  let grainCanvas = null;

  const T = () => TYPES[typeIdx];

  function ensureGrainPattern() {
    if (grainCanvas) return grainCanvas;
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const img = g.createImageData(64, 64);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() > 0.5 ? 255 : 162;
      img.data[i] = v;
      img.data[i + 1] = v - 4;
      img.data[i + 2] = v - 10;
      img.data[i + 3] = Math.floor(Math.random() * 34);
    }
    g.putImageData(img, 0, 0);
    grainCanvas = c;
    return grainCanvas;
  }

  // 生成厚实立体的冰淇淋裱花旋涡（立体奶油脊 + 柔和融边）
  function makeInitialSwirls(t) {
    const out = [];
    const arms = 3;
    const baseRot = Math.random() * Math.PI * 2;
    for (let s = 0; s < arms; s++) {
      const startAng = baseRot + (s / arms) * Math.PI * 2;
      const pList = [];
      const steps = 18;
      const rStart = baseR * 0.05;
      const rEnd = baseR * 0.78;
      const turns = 2.35;
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const ang = startAng + u * turns;
        const rr = rStart + (rEnd - rStart) * Math.pow(u, 0.88);
        pList.push({ rx: Math.cos(ang) * rr, ry: Math.sin(ang) * rr * 0.90 });
      }
      out.push({
        pts: pList,
        maxW: 25,
        alpha: 0.74,
      });
    }
    return out;
  }

  function makeBead(t, idx, startSurface = false) {
    const a = Math.random() * Math.PI * 2;
    const rr = Math.sqrt(Math.random()) * baseR * 0.76;
    const pal = t.beadPalette;
    const col = pal[idx % pal.length];
    return {
      rx: Math.cos(a) * rr,
      ry: Math.sin(a) * rr * 0.86,
      r: 5.0 + Math.random() * 3.4,
      col,
      // depth: 0.0 (深埋膏内) -> 0.55 (半露顶出) -> 1.0 (完全挤出滚落盘中!)
      depth: startSurface ? (0.45 + Math.random() * 0.25) : (0.08 + Math.random() * 0.42),
      state: startSurface ? 'surface' : 'inside',
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 1.2,
      vz: 0,
      z: 0,
    };
  }

  function rebuild() {
    const t = T();
    pts = [];
    for (let i = 0; i < N; i++) {
      const ang = (i / N) * Math.PI * 2;
      const wobble = 1 + Math.sin(ang * 3 + 0.6) * 0.032 + Math.cos(ang * 5 - 0.4) * 0.020;
      pts.push({
        ang,
        rx: cx + Math.cos(ang) * baseR * wobble,
        ry: cy + Math.sin(ang) * baseR * 0.91 * wobble,
        dx: 0, dy: 0, vx: 0, vy: 0,
      });
    }
    dimples = [];
    smears = [];
    foldPleats = [];
    popRipples = [];
    swirls = makeInitialSwirls(t);

    // 默认纯厚实冰淇淋膏不加珠子与亮粉，点击下方「🫧 加珠子 / ✨ 撒亮粉」后再自由加入
    beads = [];
    glitters = [];
  }

  function addGlitter() {
    const t = T();
    const pal = t.glitterPalette || ['#FFFFFF', '#FFD166', '#FF99C8', '#7DD3FC'];
    for (let i = 0; i < 64; i++) {
      const a = Math.random() * Math.PI * 2;
      const rr = Math.sqrt(Math.random()) * baseR * 0.86;
      const roll = i % 10;
      const shape = roll === 0 ? 'star' : (roll <= 3 ? 'hex' : 'dust');
      glitters.push({
        rx: Math.cos(a) * rr,
        ry: Math.sin(a) * rr * 0.88,
        r: shape === 'star' ? (3.2 + Math.random() * 2.2) : (shape === 'hex' ? (2.0 + Math.random() * 1.9) : (0.95 + Math.random() * 1.35)),
        col: pal[i % pal.length],
        shape,
        rot: Math.random() * Math.PI * 2,
        ph: Math.random() * Math.PI * 2,
        sp: 2.6 + Math.random() * 3.8,
        buried: 0, // 0=表层闪耀，揉进膏体后部分呈微埋珠光细闪
        vx: (Math.random() - 0.5) * 1.6,
        vy: (Math.random() - 0.5) * 1.6,
        z: 10 + Math.random() * 22,
        vz: -1.2 - Math.random() * 1.2,
      });
    }
    if (glitters.length > 260) glitters.splice(0, glitters.length - 260);
    ASMR.chime(0);
    host && host.burst(cx, cy, '#FFE58F', 18);
    host && host.toast('✨ 已撒满极光细闪亮粉！揉一揉自带微光流沙质感');
    host && host.refreshUI();
  }

  function addMoreBeads() {
    const t = T();
    const addCount = 24;
    for (let i = 0; i < addCount; i++) {
      const b = makeBead(t, beads.length + i, i % 3 !== 0);
      b.z = 12 + Math.random() * 14;
      b.vz = -1.5;
      beads.push(b);
    }
    if (beads.length > 130) beads.splice(0, beads.length - 130);
    ASMR.chime(0);
    host && host.burst(cx, cy, t.pokeCol, 14);
    host && host.toast(`已加入 ${addCount} 颗「${t.beadLabel}」，快把它们揉捏挤出来 ✨`);
    host && host.refreshUI();
  }

  function foldSlime() {
    const t = T();
    foldAnim = 1;
    for (const p of pts) {
      p.vx += (cx - (p.rx + p.dx)) * 0.16;
      p.vy += (cy - (p.ry + p.dy)) * 0.16;
    }
    dimples = [];
    smears = [];
    // 把所有挤出到盘子里的珠子重新揉裹回冰淇淋膏体内部，方便再次爽挤！
    for (const b of beads) {
      const a = Math.atan2(b.ry, b.rx) + (Math.random() - 0.5) * 0.8;
      const targetR = Math.sqrt(Math.random()) * baseR * 0.74;
      b.rx = Math.cos(a) * targetR;
      b.ry = Math.sin(a) * targetR * 0.86;
      b.vx = -b.rx * 0.08 + (Math.random() - 0.5) * 2.2;
      b.vy = -b.ry * 0.08 + (Math.random() - 0.5) * 2.2;
      b.z = 0; b.vz = 0;
      b.depth = 0.08 + Math.random() * 0.38;
      b.state = 'inside';
    }
    for (const gl of glitters) {
      const a = Math.atan2(gl.ry, gl.rx) + (Math.random() - 0.5) * 1.1;
      const targetR = Math.sqrt(Math.random()) * baseR * 0.84;
      gl.rx = Math.cos(a) * targetR;
      gl.ry = Math.sin(a) * targetR * 0.88;
      gl.buried = Math.random() < 0.45 ? 0.52 : 0.0;
      gl.rot += (Math.random() - 0.5) * 2.4;
    }
    foldPleats = [];
    const baseAng = (Math.random() - 0.5) * 0.9;
    for (let i = -1; i <= 1; i++) {
      foldPleats.push({
        ang: baseAng + i * 0.18,
        offset: i * 32,
        wave: (i % 2 === 0 ? 1 : -1) * (18 + Math.random() * 14),
        life: 1,
      });
    }
    swirls = makeInitialSwirls(t);

    ASMR.slimeFold(t.id, 0);
    const foldMsg = beads.length > 0
      ? '珠子全揉回膏体啦!'
      : (glitters.length > 0 ? '亮粉揉匀自带微光!' : '厚膏揉匀翻折啦!');
    host && host.addScore(8, cx, cy - 30, foldMsg, t.pokeCol);
    host && host.shake(2.4);
    host && host.refreshUI();
  }

  function resetSlime() {
    const t = T();
    rebuild();
    ASMR.slimePoke(t.id, 0);
    host && host.toast(`换了一盘全新的「${t.name}」 🍨`);
    host && host.refreshUI();
  }

  function renderUI() {
    const t = T();
    const poppedNow = beads.filter(b => b.state === 'popped').length;
    const insideNow = beads.length - poppedNow;
    const parts = [];
    if (beads.length > 0) parts.push(`已捏出 <b>${poppedNow}</b> 珠 · 膏内 <b>${insideNow}</b>`);
    if (glitters.length > 0) parts.push(`亮粉 <b>${glitters.length}</b>`);
    const leftStat = parts.length > 0 ? parts.join(' · ') : '纯净冰淇淋膏 · 点下方加珠子/亮粉';
    return `
      <div class="sub-pills">
        ${TYPES.map((item, i) => `<button class="pill ${i === typeIdx ? 'on' : ''}" data-act="type" data-v="${i}">${item.name}</button>`).join('')}
      </div>
      <div class="sub-stat-bar">
        <span class="mini-stat">${leftStat}</span>
        <span class="mini-stat">厚实冰淇淋膏质地</span>
      </div>
      <div class="sub-actions wide-grid">
        <button class="act-btn" data-act="sprinkle">🫧 加珠子</button>
        <button class="act-btn" data-act="glitter">✨ 撒亮粉</button>
        <button class="act-btn primary-press" data-act="fold">🌀 揉匀</button>
        <button class="act-btn" data-act="reset">🔄 换新</button>
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'type') {
      typeIdx = +val;
      rebuild();
      ASMR.slimePoke(T().id, 0);
      host && host.setHint(T().hint);
      host && host.refreshUI();
    } else if (act === 'sprinkle') {
      addMoreBeads();
    } else if (act === 'glitter') {
      addGlitter();
    } else if (act === 'fold') {
      foldSlime();
    } else if (act === 'reset') {
      resetSlime();
    }
  }

  function resize(w, h) {
    W = w; H = h; cx = w / 2; cy = h * 0.48;
    baseR = Math.min(w * 0.34, h * 0.245, 132);
    rebuild();
  }

  function popBeadOut(b, x, y, pan) {
    b.state = 'popped';
    b.depth = 1;
    const bx = cx + b.rx, by = cy + b.ry;
    const ang = Math.atan2(by - cy + (by - y) * 0.4, bx - cx + (bx - x) * 0.4) + (Math.random() - 0.5) * 0.45;
    const spd = 4.6 + Math.random() * 3.8;
    b.vx = Math.cos(ang) * spd;
    b.vy = Math.sin(ang) * spd;
    b.z = 5;
    b.vz = 3.8 + Math.random() * 2.2; // 真实向上弹跳一下再滚落到陶瓷盘！
    poppedTotal++;
    popRipples.push({ rx: b.rx, ry: b.ry, r: b.r * 1.1, life: 1 });
    if (popRipples.length > 18) popRipples.shift();
    ASMR.bubblePop(1.15 + Math.random() * 0.38, pan);
    host && host.burst(bx, by, b.col, 4);
  }

  function deformAt(x, y, vx, vy, isPoke) {
    const t = T();
    const pan = Math.max(-0.7, Math.min(0.7, (x - cx) / (W * 0.45)));
    for (const p of pts) {
      const px = p.rx + p.dx, py = p.ry + p.dy;
      const dist = Math.hypot(px - x, py - y);
      const R = isPoke ? 128 : 148;
      if (dist < R) {
        const f = Math.pow(1 - dist / R, 1.45);
        if (isPoke) {
          const ang = Math.atan2(py - y, px - x);
          p.vx += Math.cos(ang) * f * 5.0;
          p.vy += Math.sin(ang) * f * 5.0;
        } else {
          p.vx += vx * f * 0.68;
          p.vy += vy * f * 0.68;
        }
      }
    }
    for (const sw of swirls) {
      for (const sp of sw.pts) {
        const sx = cx + sp.rx, sy = cy + sp.ry;
        const d = Math.hypot(sx - x, sy - y);
        if (d < 64 && d > 0.5) {
          const f = (1 - d / 64) * (isPoke ? 0.14 : 0.24);
          sp.rx += isPoke ? ((sx - x) / d) * f * 16 : vx * f;
          sp.ry += isPoke ? ((sy - y) / d) * f * 16 : vy * f;
          const dist = Math.hypot(sp.rx, sp.ry / 0.88);
          if (dist > baseR * 0.84) {
            const sc = (baseR * 0.84) / dist;
            sp.rx *= sc; sp.ry *= sc;
          }
        }
      }
    }

    // 核心解压机制：按压/搓揉把埋在冰淇淋厚膏里的珠子逐步挤上表面，直至「啵！」地弹跳挤出！
    let poppedThisCall = 0;
    const maxPopPerCall = isPoke ? 3 : 1;
    for (const b of beads) {
      const bx = cx + b.rx, by = cy + b.ry;
      const d = Math.hypot(bx - x, by - y);
      if (b.state === 'popped') {
        // 已经滚到盘子里的珠子也能被手指轻推滚来滚去！
        if (d < 42 && d > 0.5) {
          const f = (1 - d / 42) * (isPoke ? 3.5 : 2.2);
          b.vx += ((bx - x) / d) * f + vx * 0.22;
          b.vy += ((by - y) / d) * f + vy * 0.22;
        }
        continue;
      }
      if (d < 68 && d > 0.5) {
        const f = 1 - d / 68;
        b.vx += ((bx - x) / d) * f * (isPoke ? 3.6 : 1.8) + vx * 0.16;
        b.vy += ((by - y) / d) * f * (isPoke ? 3.6 : 1.8) + vy * 0.16;
        // 越靠近按压点，珠子越快被挤出冰淇淋膏体！
        b.depth = Math.min(1.05, b.depth + (isPoke ? 0.52 : 0.24) * f);
        if (b.depth >= 0.48 && b.state === 'inside') {
          b.state = 'surface';
        }
        if (b.depth >= 0.92 && poppedThisCall < maxPopPerCall) {
          popBeadOut(b, x, y, pan);
          poppedThisCall++;
        }
      }
    }
    // 手指抹动或按压时，闪亮亮粉顺着冰淇淋奶油纹理丝滑流转闪烁！
    for (const gl of glitters) {
      const gx = cx + gl.rx, gy = cy + gl.ry;
      const d = Math.hypot(gx - x, gy - y);
      if (d < 62 && d > 0.5) {
        const f = 1 - d / 62;
        gl.vx += (isPoke ? ((gx - x) / d) * f * 2.2 : vx * f * 0.28);
        gl.vy += (isPoke ? ((gy - y) / d) * f * 2.2 : vy * f * 0.28);
        gl.rot += f * 0.35;
        if (gl.buried > 0 && Math.random() < 0.25) gl.buried = Math.max(0, gl.buried - 0.18);
      }
    }
    if (poppedThisCall > 0 && host) {
      host.addScore(4 * poppedThisCall, x, y - 24, poppedThisCall > 1 ? `啵啵! 挤出 ${poppedThisCall} 颗珠子!` : '啵! 挤出珠子!', t.pokeCol);
      host.refreshUI();
    }
  }

  function onDown(x, y) {
    const d = Math.hypot(x - cx, y - cy);
    if (d > baseR * 1.44) return;
    const t = T();
    press = { x, y, px: x, py: y, startX: x, startY: y, stretchDist: 0 };
    const pan = Math.max(-0.7, Math.min(0.7, (x - cx) / (W * 0.45)));
    pokeCount++;
    if (d < baseR * 1.15) {
      dimples.push({ rx: x - cx, ry: y - cy, r: 20 + Math.random() * 6, rot: (Math.random() - 0.5) * 0.5, life: 1 });
      if (dimples.length > 18) dimples.shift();
    }
    deformAt(x, y, 0, 0, true);
    ASMR.slimePoke(t.id, pan);
    host && host.addScore(2, x, y - 14, t.pokeWord, t.pokeCol);
    host && host.shake(1.3);
    host && host.refreshUI();
  }

  function onMove(x, y) {
    if (!press) return;
    const t = T();
    const vx = x - press.px, vy = y - press.py;
    const spd = Math.hypot(vx, vy);
    const ox = press.px, oy = press.py;
    press.px = x; press.py = y; press.x = x; press.y = y;
    press.stretchDist = Math.hypot(x - press.startX, y - press.startY);
    if (spd < 1.2) return;
    const pan = Math.max(-0.7, Math.min(0.7, (x - cx) / (W * 0.45)));
    deformAt(x, y, vx, vy, false);
    if (Math.hypot(x - cx, y - cy) < baseR * 1.18) {
      smears.push({
        rx1: ox - cx, ry1: oy - cy,
        rx2: x - cx, ry2: y - cy,
        w: 24,
        life: 1,
      });
      if (smears.length > 52) smears.shift();
    }
    ASMR.slimeStretch(t.id, spd, pan);
  }

  function onUp() {
    const t = T();
    if (press && press.stretchDist > 52) {
      ASMR.slimePoke(t.id, 0);
      host && host.addScore(4, press.x, press.y - 10, '厚膏丝滑回弹!', t.pokeCol);
    }
    press = null;
  }

  function update(dt) {
    tSec += dt;
    const t = T();
    if (foldAnim > 0) foldAnim = Math.max(0, foldAnim - dt * 2.4);
    const k = t.bounceK, nbK = 0.14, damp = t.damp;
    for (let i = 0; i < N; i++) {
      const p = pts[i];
      const prev = pts[(i - 1 + N) % N];
      const next = pts[(i + 1) % N];
      const ax = -p.dx * k + ((prev.dx + next.dx) * 0.5 - p.dx) * nbK;
      const ay = -p.dy * k + ((prev.dy + next.dy) * 0.5 - p.dy) * nbK;
      p.vx = (p.vx + ax) * damp;
      p.vy = (p.vy + ay) * damp;
      p.dx = Math.max(-96, Math.min(96, p.dx + p.vx));
      p.dy = Math.max(-96, Math.min(96, p.dy + p.vy));
    }
    for (let i = dimples.length - 1; i >= 0; i--) {
      dimples[i].life -= dt * t.dimpleDecay;
      if (dimples[i].life <= 0) dimples.splice(i, 1);
    }
    for (let i = smears.length - 1; i >= 0; i--) {
      smears[i].life -= dt * 0.095;
      if (smears[i].life <= 0) smears.splice(i, 1);
    }
    for (let i = foldPleats.length - 1; i >= 0; i--) {
      foldPleats[i].life -= dt * 0.15;
      if (foldPleats[i].life <= 0) foldPleats.splice(i, 1);
    }
    for (let i = popRipples.length - 1; i >= 0; i--) {
      popRipples[i].r += dt * 18;
      popRipples[i].life -= dt * 1.9;
      if (popRipples[i].life <= 0) popRipples.splice(i, 1);
    }

    const dishWellRx = baseR * 1.22;
    const dishWellRy = baseR * 1.07;
    for (const b of beads) {
      b.rx += b.vx;
      b.ry += b.vy;
      if (b.z > 0 || b.vz !== 0) {
        b.z += b.vz;
        b.vz -= 20 * dt;
        if (b.z <= 0) {
          b.z = 0;
          b.vz = Math.abs(b.vz) > 1.2 ? -b.vz * 0.35 : 0;
        }
      }
      if (b.state === 'popped') {
        b.vx *= 0.90;
        b.vy *= 0.90;
        // 挤出的珠子可以自由滚出冰淇淋边缘，但稳稳留在陶瓷盘槽内！
        const dNorm = Math.hypot(b.rx / dishWellRx, (b.ry - 6) / dishWellRy);
        if (dNorm > 0.95) {
          const sc = 0.95 / dNorm;
          b.rx *= sc;
          b.ry = 6 + (b.ry - 6) * sc;
          b.vx *= -0.45;
          b.vy *= -0.45;
        }
      } else {
        b.vx *= 0.85;
        b.vy *= 0.85;
        const dist = Math.hypot(b.rx, b.ry / 0.88);
        const maxR = baseR * 0.82;
        if (dist > maxR) {
          const s = maxR / dist;
          b.rx *= s; b.ry *= s;
        }
      }
    }
    // 挤出到盘里的珠子互相轻弹避免重叠
    for (let i = 0; i < beads.length; i++) {
      if (beads[i].state !== 'popped') continue;
      for (let j = i + 1; j < beads.length; j++) {
        if (beads[j].state !== 'popped') continue;
        const a = beads[i], b = beads[j];
        const dx = b.rx - a.rx, dy = b.ry - a.ry;
        const d = Math.hypot(dx, dy) || 0.1;
        const minD = a.r + b.r + 1.5;
        if (d < minD) {
          const push = (minD - d) * 0.38;
          const nx = dx / d, ny = dy / d;
          a.rx -= nx * push; a.ry -= ny * push;
          b.rx += nx * push; b.ry += ny * push;
        }
      }
    }
    for (const gl of glitters) {
      gl.rx += gl.vx; gl.ry += gl.vy;
      gl.vx *= 0.86; gl.vy *= 0.86;
      if (gl.z > 0) {
        gl.z = Math.max(0, gl.z + gl.vz);
        gl.vz -= 16 * dt;
      }
      const dist = Math.hypot(gl.rx, gl.ry / 0.88);
      const maxR = baseR * 0.88;
      if (dist > maxR) {
        const s = maxR / dist;
        gl.rx *= s; gl.ry *= s;
      }
    }
  }

  function traceSlimePath(ctx) {
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const cur = pts[i], nxt = pts[(i + 1) % N];
      const x1 = cur.rx + cur.dx, y1 = cur.ry + cur.dy;
      const x2 = nxt.rx + nxt.dx, y2 = nxt.ry + nxt.dy;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      if (i === 0) {
        const prev = pts[N - 1];
        ctx.moveTo((prev.rx + prev.dx + x1) / 2, (prev.ry + prev.dy + y1) / 2);
      }
      ctx.quadraticCurveTo(x1, y1, mx, my);
    }
    ctx.closePath();
  }

  function drawStudioDeskAndDish(ctx) {
    // 1. 暖阳奶油水磨石桌面
    const bgG = ctx.createLinearGradient(0, 0, W, H);
    bgG.addColorStop(0, '#FBF6EE');
    bgG.addColorStop(0.55, '#F3E9DC');
    bgG.addColorStop(1, '#E9DBCA');
    ctx.fillStyle = bgG;
    ctx.fillRect(0, -24, W, H + 104);

    const sunG = ctx.createRadialGradient(W * 0.16, H * 0.12, 10, W * 0.22, H * 0.18, W * 0.85);
    sunG.addColorStop(0, 'rgba(255, 252, 245, 0.72)');
    sunG.addColorStop(0.55, 'rgba(255, 248, 236, 0.16)');
    sunG.addColorStop(1, 'rgba(255, 248, 236, 0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(0, -24, W, H + 104);

    ctx.save();
    ctx.fillStyle = 'rgba(176, 152, 128, 0.13)';
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 97 + 23) % 100) / 100 * W;
      const sy = ((i * 61 + 17) % 100) / 100 * H;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 1.6 + (i % 3) * 0.9, 1.1 + (i % 2) * 0.7, i * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. 厚釉手作陶瓷浅盘
    const dishRx = baseR * 1.40;
    const dishRy = baseR * 1.24;
    const dishY = cy + 8;

    ctx.save();
    ctx.fillStyle = 'rgba(104, 78, 56, 0.15)';
    ctx.beginPath();
    ctx.ellipse(cx + 8, dishY + 18, dishRx * 1.03, dishRy * 1.01, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(104, 78, 56, 0.08)';
    ctx.beginPath();
    ctx.ellipse(cx + 3, dishY + 10, dishRx * 1.01, dishRy * 1.00, 0, 0, Math.PI * 2);
    ctx.fill();

    const rimG = ctx.createLinearGradient(cx - dishRx, dishY - dishRy, cx + dishRx, dishY + dishRy);
    rimG.addColorStop(0, '#FFFFFF');
    rimG.addColorStop(0.42, '#FAF5EE');
    rimG.addColorStop(0.82, '#EDE3D5');
    rimG.addColorStop(1, '#DFD2C0');
    ctx.fillStyle = rimG;
    ctx.beginPath();
    ctx.ellipse(cx, dishY, dishRx, dishRy, 0, 0, Math.PI * 2);
    ctx.fill();

    const wellRx = dishRx * 0.89;
    const wellRy = dishRy * 0.88;
    const wellG = ctx.createRadialGradient(cx + 12, dishY + 14, wellRx * 0.15, cx, dishY, wellRx * 1.05);
    wellG.addColorStop(0, '#FCF9F4');
    wellG.addColorStop(0.76, '#F5EFE6');
    wellG.addColorStop(1, '#E7DDD0');
    ctx.fillStyle = wellG;
    ctx.beginPath();
    ctx.ellipse(cx, dishY + 1, wellRx, wellRy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(170, 148, 125, 0.24)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, dishY + 1, wellRx, wellRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(cx, dishY, dishRx - 3, dishRy - 3, 0, Math.PI * 1.05, Math.PI * 1.72);
    ctx.stroke();
    ctx.restore();
  }

  function drawSpatulaOnRim(ctx, t) {
    const dishRx = baseR * 1.40;
    const dishRy = baseR * 1.24;
    const dishY = cy + 8;
    ctx.save();
    ctx.translate(cx + dishRx * 0.84, dishY + dishRy * 0.82);
    ctx.rotate(-0.68);
    ctx.fillStyle = 'rgba(104, 78, 56, 0.16)';
    ctx.beginPath();
    ctx.roundRect(-8, -32, 20, 84, 8);
    ctx.fill();
    const woodG = ctx.createLinearGradient(-5, 0, 7, 0);
    woodG.addColorStop(0, '#EBD0AB');
    woodG.addColorStop(0.5, '#D4A876');
    woodG.addColorStop(1, '#B38252');
    ctx.fillStyle = woodG;
    ctx.beginPath();
    ctx.roundRect(-5, -1, 11, 50, 5.5);
    ctx.fill();
    ctx.fillStyle = '#F2E7D8';
    ctx.beginPath();
    ctx.arc(0.5, 41, 2.2, 0, Math.PI * 2);
    ctx.fill();
    const headG = ctx.createLinearGradient(-11, -36, 12, -1);
    headG.addColorStop(0, t.colHi);
    headG.addColorStop(0.55, t.colMid);
    headG.addColorStop(1, t.colDeep);
    ctx.fillStyle = headG;
    ctx.beginPath();
    ctx.roundRect(-11, -36, 22, 37, [10, 10, 4, 4]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  }

  // 绘制厚实立体冰淇淋裱花涡旋（柔焦厚脊 + 柔和下影）
  function drawSoftSwirl(ctx, sw, t) {
    const p = sw.pts;
    if (p.length < 4) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const segs = [
      { a: 0, b: Math.floor(p.length * 0.55), wMul: 1.0, alphaMul: 0.78 },
      { a: Math.floor(p.length * 0.22), b: Math.floor(p.length * 0.84), wMul: 0.74, alphaMul: 0.86 },
      { a: Math.floor(p.length * 0.52), b: p.length - 1, wMul: 0.44, alphaMul: 0.90 },
    ];
    function traceSeg(a, b, ox, oy) {
      ctx.beginPath();
      ctx.moveTo(cx + p[a].rx + ox, cy + p[a].ry + oy);
      for (let i = a + 1; i < b; i++) {
        const mx = (p[i].rx + p[i + 1].rx) * 0.5;
        const my = (p[i].ry + p[i + 1].ry) * 0.5;
        ctx.quadraticCurveTo(cx + p[i].rx + ox, cy + p[i].ry + oy, cx + mx + ox, cy + my + oy);
      }
      ctx.lineTo(cx + p[b].rx + ox, cy + p[b].ry + oy);
    }
    ctx.filter = 'blur(5.2px)';
    ctx.strokeStyle = t.swirlShadow;
    for (const s of segs) {
      ctx.globalAlpha = sw.alpha * s.alphaMul * 0.82;
      ctx.lineWidth = sw.maxW * s.wMul * 1.18;
      traceSeg(s.a, s.b, 5, 6);
      ctx.stroke();
    }
    ctx.filter = 'blur(3.8px)';
    ctx.strokeStyle = t.swirlMid;
    for (const s of segs) {
      ctx.globalAlpha = sw.alpha * s.alphaMul * 0.94;
      ctx.lineWidth = sw.maxW * s.wMul;
      traceSeg(s.a, s.b, 0, 0);
      ctx.stroke();
    }
    ctx.filter = 'blur(2.4px)';
    ctx.strokeStyle = t.swirlHi;
    for (const s of segs) {
      ctx.globalAlpha = sw.alpha * s.alphaMul * 0.88;
      ctx.lineWidth = sw.maxW * s.wMul * 0.50;
      traceSeg(s.a, s.b, -2.5, -2.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 绘制 3D 立体珠子：区分「埋在冰淇淋膏体里隐约鼓包」「半露顶出」「完全挤出滚落盘中」3 种超逼真质感！
  function drawPearlBead(ctx, b, t) {
    const bx = cx + b.rx;
    const by = cy + b.ry - (b.z || 0);
    const r = b.r;
    ctx.save();

    if (b.state === 'inside') {
      // 深埋在厚冰淇淋膏内：呈现冰淇淋表面被顶起的柔和隆起鼓包 + 隐约透出的柔雾珠影！
      const vis = 0.25 + b.depth * 0.95;
      // 鼓包右下柔影
      const bumpSh = ctx.createRadialGradient(bx + 2.5, by + 3.2, 1, bx + 2.5, by + 3.2, r * 1.55);
      bumpSh.addColorStop(0, t.swirlShadow);
      bumpSh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bumpSh;
      ctx.beginPath(); ctx.arc(bx + 2.5, by + 3.2, r * 1.55, 0, Math.PI * 2); ctx.fill();

      // 隐约透色的内埋珠影
      ctx.globalAlpha = 0.34 + b.depth * 0.42;
      ctx.fillStyle = b.col;
      ctx.beginPath(); ctx.arc(bx, by, r * 0.92, 0, Math.PI * 2); ctx.fill();

      // 盖在珠子上的薄层冰淇淋膏面柔纱 + 顶部受光鼓包亮光
      ctx.globalAlpha = Math.max(0.18, 0.72 - b.depth * 0.75);
      ctx.fillStyle = t.veilCol;
      ctx.beginPath(); ctx.arc(bx, by, r * 1.05, 0, Math.PI * 2); ctx.fill();

      ctx.globalAlpha = 0.48 * vis;
      ctx.fillStyle = t.swirlHi;
      ctx.beginPath(); ctx.ellipse(bx - r * 0.26, by - r * 0.28, r * 0.46, r * 0.30, -0.4, 0, Math.PI * 2); ctx.fill();
    } else {
      // 半露顶出 ('surface') 或 完全挤出弹落盘中 ('popped')：立体高亮 3D 珍珠/糖珠！
      const isPopped = b.state === 'popped';
      const shOff = isPopped ? (2.2 + (b.z || 0) * 0.35) : 1.8;
      // 柔和接地影 / 嵌膏凹影
      ctx.fillStyle = isPopped ? 'rgba(82, 58, 38, 0.24)' : t.dimpleDark;
      ctx.beginPath();
      ctx.ellipse(bx + shOff * 0.7, by + shOff + (b.z || 0) * 0.65, r * 1.05, r * 0.86, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3D 球体珠光渐变
      const pg = ctx.createRadialGradient(bx - r * 0.34, by - r * 0.36, r * 0.08, bx, by, r * 1.04);
      pg.addColorStop(0, '#FFFFFF');
      pg.addColorStop(0.26, b.col);
      pg.addColorStop(0.84, b.col);
      pg.addColorStop(1, 'rgba(65, 45, 58, 0.55)');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();

      // 锐利珍珠镜面高光点 + 下缘环境反光
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath(); ctx.ellipse(bx - r * 0.30, by - r * 0.32, r * 0.28, r * 0.17, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.beginPath(); ctx.arc(bx + r * 0.26, by + r * 0.28, r * 0.14, 0, Math.PI * 2); ctx.fill();

      // 若是刚冒头的半露珠，底部沾一点温柔奶油膏裙边！
      if (!isPopped) {
        ctx.strokeStyle = t.colHi;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.arc(bx, by, r * 0.96, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function draw(ctx) {
    const t = T();

    // 1. 暖光石纹桌面 + 手作厚釉陶瓷盘
    drawStudioDeskAndDish(ctx);

    // 2. 厚重冰淇淋膏体落地双层柔和接触影（呈现 3cm 厚实立体堆高感！）
    ctx.save();
    ctx.translate(6, 15);
    traceSlimePath(ctx);
    ctx.fillStyle = 'rgba(92, 66, 46, 0.24)';
    ctx.fill();
    ctx.restore();

    // 3. 拖拽拉伸厚实冰淇淋膏带
    if (press && press.stretchDist > 20) {
      const ang = Math.atan2(press.y - cy, press.x - cx);
      const ax = cx + Math.cos(ang) * baseR * 0.56;
      const ay = cy + Math.sin(ang) * baseR * 0.52;
      const perp = ang + Math.PI / 2;
      const mx = (ax + press.x) * 0.5, my = (ay + press.y) * 0.5 + 10;
      const wBase = Math.max(28, 56 - press.stretchDist * 0.13);
      const wNeck = Math.max(12, 28 - press.stretchDist * 0.08);
      const wTip = 18;

      ctx.save();
      ctx.save();
      ctx.translate(4, 10);
      ctx.fillStyle = 'rgba(95, 72, 54, 0.15)';
      ctx.beginPath();
      ctx.moveTo(ax + Math.cos(perp) * wBase, ay + Math.sin(perp) * wBase);
      ctx.quadraticCurveTo(mx + Math.cos(perp) * wNeck, my + Math.sin(perp) * wNeck, press.x + Math.cos(perp) * wTip, press.y + Math.sin(perp) * wTip);
      ctx.arc(press.x, press.y, wTip, perp, perp + Math.PI, true);
      ctx.quadraticCurveTo(mx - Math.cos(perp) * wNeck, my - Math.sin(perp) * wNeck, ax - Math.cos(perp) * wBase, ay - Math.sin(perp) * wBase);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      const sg = ctx.createLinearGradient(ax, ay, press.x, press.y);
      sg.addColorStop(0, t.colMid);
      sg.addColorStop(0.48, t.colHi);
      sg.addColorStop(1, t.colDeep);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(ax + Math.cos(perp) * wBase, ay + Math.sin(perp) * wBase);
      ctx.quadraticCurveTo(mx + Math.cos(perp) * wNeck, my + Math.sin(perp) * wNeck, press.x + Math.cos(perp) * wTip, press.y + Math.sin(perp) * wTip);
      ctx.arc(press.x, press.y, wTip, perp, perp + Math.PI, true);
      ctx.quadraticCurveTo(mx - Math.cos(perp) * wNeck, my - Math.sin(perp) * wNeck, ax - Math.cos(perp) * wBase, ay - Math.sin(perp) * wBase);
      ctx.closePath();
      ctx.fill();

      ctx.lineCap = 'round';
      for (let k = -1.5; k <= 1.5; k += 1) {
        ctx.strokeStyle = k % 1 === 0 ? t.swirlShadow : t.smearRidge;
        ctx.lineWidth = Math.abs(k) < 1 ? 3.2 : 1.8;
        ctx.beginPath();
        ctx.moveTo(ax + Math.cos(perp) * k * 14, ay + Math.sin(perp) * k * 14);
        ctx.quadraticCurveTo(mx + Math.cos(perp) * k * 5.2, my + Math.sin(perp) * k * 5.2, press.x + Math.cos(perp) * k * 5.5, press.y + Math.sin(perp) * k * 5.5);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. 100% 不透明厚实意式冰淇淋膏体主体着色与立体层次裁切
    ctx.save();
    traceSlimePath(ctx);
    const bodyG = ctx.createRadialGradient(
      cx - baseR * 0.28, cy - baseR * 0.30, baseR * 0.06,
      cx + baseR * 0.06, cy + baseR * 0.08, baseR * 1.14
    );
    bodyG.addColorStop(0, t.colHi);
    bodyG.addColorStop(0.46, t.colMid);
    bodyG.addColorStop(1, t.colDeep);
    ctx.fillStyle = bodyG;
    ctx.fill();
    ctx.clip();

    // 4a. 冰淇淋球立体底部厚重包裹暗影
    const thickG = ctx.createRadialGradient(cx - baseR * 0.08, cy - baseR * 0.12, baseR * 0.52, cx, cy, baseR * 1.08);
    thickG.addColorStop(0, 'rgba(0,0,0,0)');
    thickG.addColorStop(0.72, 'rgba(0,0,0,0)');
    thickG.addColorStop(1, t.swirlShadow);
    ctx.fillStyle = thickG;
    ctx.fillRect(cx - baseR * 1.6, cy - baseR * 1.6, baseR * 3.2, baseR * 3.2);

    // 4b. 立体裱花/冰淇淋勺挖涡旋
    for (const sw of swirls) {
      drawSoftSwirl(ctx, sw, t);
    }

    // 4c. 折叠揉入后的饱满奶油软褶
    for (const pl of foldPleats) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(pl.ang);
      ctx.globalAlpha = pl.life * 0.68;
      ctx.lineCap = 'round';
      ctx.filter = 'blur(3.6px)';
      ctx.strokeStyle = t.dimpleDark;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(-baseR * 0.68, pl.offset + 5);
      ctx.bezierCurveTo(-baseR * 0.25, pl.offset + pl.wave + 5, baseR * 0.25, pl.offset - pl.wave + 5, baseR * 0.68, pl.offset + 5);
      ctx.stroke();
      ctx.strokeStyle = t.swirlHi;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(-baseR * 0.66, pl.offset - 3);
      ctx.bezierCurveTo(-baseR * 0.25, pl.offset + pl.wave - 3, baseR * 0.25, pl.offset - pl.wave - 3, baseR * 0.66, pl.offset - 3);
      ctx.stroke();
      ctx.restore();
    }

    // 4d. 柔焦厚膏刮抹沟槽（双侧卷起冰淇淋奶油脊 + 深凹槽；复用离屏画布合并单次 blur，消除百次逐笔高斯模糊卡顿）
    if (smears.length > 0) {
      const box = Math.max(120, Math.ceil(baseR * 3.2));
      const half = box * 0.5;
      if (!draw._smearCv) draw._smearCv = document.createElement('canvas');
      if (draw._smearCv.width !== box || draw._smearCv.height !== box) {
        draw._smearCv.width = box;
        draw._smearCv.height = box;
      }
      const sctx = draw._smearCv.getContext('2d');
      sctx.clearRect(0, 0, box, box);
      sctx.lineCap = 'round';
      for (const sm of smears) {
        const x1 = half + sm.rx1, y1 = half + sm.ry1;
        const x2 = half + sm.rx2, y2 = half + sm.ry2;
        const dx = x2 - x1, dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        if (len < 0.5) continue;
        const nx = -dy / len, ny = dx / len;
        const halfW = sm.w * 0.48;
        sctx.globalAlpha = sm.life * 0.88;
        sctx.strokeStyle = t.smearRidge;
        sctx.lineWidth = 7.5;
        sctx.beginPath();
        sctx.moveTo(x1 + nx * halfW, y1 + ny * halfW);
        sctx.lineTo(x2 + nx * halfW, y2 + ny * halfW);
        sctx.stroke();
        sctx.strokeStyle = t.swirlShadow;
        sctx.lineWidth = 5.5;
        sctx.beginPath();
        sctx.moveTo(x1 - nx * halfW, y1 - ny * halfW);
        sctx.lineTo(x2 - nx * halfW, y2 - ny * halfW);
        sctx.stroke();
        sctx.strokeStyle = t.smearGroove;
        sctx.lineWidth = sm.w * 0.72;
        sctx.beginPath();
        sctx.moveTo(x1, y1);
        sctx.lineTo(x2, y2);
        sctx.stroke();
      }
      sctx.globalAlpha = 1;
      ctx.save();
      ctx.filter = 'blur(2.5px)';
      ctx.drawImage(draw._smearCv, cx - half, cy - half, box, box);
      ctx.restore();
    }

    // 4e. 真实意式冰淇淋哑光绵密微颗粒肌理（缓存 CanvasPattern，零每帧 GPU 重复创建！）
    ctx.save();
    if (!draw._grainPat || draw._grainCtx !== ctx) {
      draw._grainPat = ctx.createPattern(ensureGrainPattern(), 'repeat');
      draw._grainCtx = ctx;
    }
    const pat = draw._grainPat;
    if (pat) {
      ctx.globalAlpha = t.velvet;
      ctx.fillStyle = pat;
      ctx.fillRect(cx - baseR * 1.5, cy - baseR * 1.5, baseR * 3, baseR * 3);
    }
    ctx.restore();

    // 4f. 埋在冰淇淋膏体里的珠子（隐约鼓包）与刚挤冒头的半露珠子
    for (const b of beads) {
      if (b.state === 'inside') drawPearlBead(ctx, b, t);
    }
    for (const b of beads) {
      if (b.state === 'surface') drawPearlBead(ctx, b, t);
    }

    // 4f2. 极光细闪亮粉 & 六角闪片 & 呼吸星芒（随角度与时间动态闪耀流光！）
    if (glitters.length > 0) {
      for (const gl of glitters) {
        const gx = cx + gl.rx;
        const gy = cy + gl.ry - (gl.z || 0);
        const tw = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(tSec * gl.sp + gl.ph), 2);
        const alpha = (1 - gl.buried * 0.55) * (0.48 + tw * 0.52);
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(gl.rot + Math.sin(tSec * 0.8 + gl.ph) * 0.15);
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.fillStyle = tw > 0.86 ? '#FFFFFF' : gl.col;
        if (gl.shape === 'star') {
          const s = gl.r * (0.85 + tw * 0.40);
          ctx.beginPath();
          ctx.moveTo(0, -s); ctx.lineTo(s * 0.24, -s * 0.24); ctx.lineTo(s, 0);
          ctx.lineTo(s * 0.24, s * 0.24); ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.24, s * 0.24); ctx.lineTo(-s, 0); ctx.lineTo(-s * 0.24, -s * 0.24);
          ctx.closePath(); ctx.fill();
        } else if (gl.shape === 'hex') {
          const s = gl.r;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            const hx = Math.cos(a) * s, hy = Math.sin(a) * s * 0.82;
            if (k === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
          }
          ctx.closePath(); ctx.fill();
          if (tw > 0.72) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.lineWidth = 0.65;
            ctx.stroke();
          }
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, gl.r * (0.85 + tw * 0.35), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 4g. 珠子「啵！」地挤出膏体瞬间留下的柔白小奶油口涟漪
    for (const rp of popRipples) {
      ctx.save();
      ctx.globalAlpha = rp.life * 0.72;
      ctx.strokeStyle = t.dimpleRim;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx + rp.rx, cy + rp.ry, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4h. 全羽化零边界立体指印深凹坑
    for (const dm of dimples) {
      const dx = cx + dm.rx, dy = cy + dm.ry;
      const r = dm.r * (0.62 + dm.life * 0.38);
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(dm.rot || 0);
      ctx.scale(1, 0.84);
      ctx.globalAlpha = dm.life;
      const dg = ctx.createRadialGradient(-r * 0.22, -r * 0.24, r * 0.05, 0, 0, r * 1.15);
      dg.addColorStop(0, t.dimpleDark);
      dg.addColorStop(0.54, t.swirlShadow);
      dg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2); ctx.fill();

      const rimG = ctx.createRadialGradient(r * 0.34, r * 0.36, 1, r * 0.34, r * 0.36, r * 0.75);
      rimG.addColorStop(0, t.dimpleRim);
      rimG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rimG;
      ctx.beginPath(); ctx.arc(r * 0.34, r * 0.36, r * 0.78, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 4i. 柔和丝绒冰淇淋顶面漫反射微光
    ctx.save();
    const sheenG = ctx.createRadialGradient(
      cx - baseR * 0.32, cy - baseR * 0.34, baseR * 0.04,
      cx - baseR * 0.28, cy - baseR * 0.30, baseR * 0.56
    );
    sheenG.addColorStop(0, `rgba(255, 255, 255, ${t.gloss * 0.90})`);
    sheenG.addColorStop(0.55, `rgba(255, 255, 255, ${t.gloss * 0.26})`);
    sheenG.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheenG;
    ctx.beginPath();
    ctx.ellipse(cx - baseR * 0.28, cy - baseR * 0.30, baseR * 0.56, baseR * 0.40, -0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore(); // end clip

    // 5. 柔和冰淇淋厚膏边缘轮廓光
    ctx.save();
    traceSlimePath(ctx);
    const edgeG = ctx.createLinearGradient(cx - baseR, cy - baseR, cx + baseR, cy + baseR);
    edgeG.addColorStop(0, t.colEdge);
    edgeG.addColorStop(0.55, 'rgba(255,255,255,0.46)');
    edgeG.addColorStop(1, t.swirlShadow);
    ctx.strokeStyle = edgeG;
    ctx.lineWidth = 2.0;
    ctx.stroke();
    ctx.restore();

    // 6. 已经从冰淇淋膏体里「啵！」地挤出来滚落在表面和陶瓷盘里的 3D 立体珠子（画在史莱姆外层，不受膏体裁切！）
    for (const b of beads) {
      if (b.state === 'popped') drawPearlBead(ctx, b, t);
    }

    // 7. 山毛榉木奶油硅胶小抹刀
    drawSpatulaOnRim(ctx, t);
  }

  function onExit() { press = null; }

  return {
    id: 'slime', name: '拟真史莱姆',
    get hint() { return T().hint; },
    init(h) { host = h; rebuild(); },
    onExit,
    resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
  };
})();
