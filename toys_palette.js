/* 玩法 25 · 治愈调色盘（ToyPalette / paint_palette）
 * 3 种真实美术材质 × 实时光学混色与高精 3D 画具手感：
 * - 💧 透明水彩：手工白瓷 6 格梅花/椭圆调色盘 + 貂毛水彩笔，沾色后在瓷盘中央自由晕染水彩花纹、滴水扩散与渐变调色！
 * - 🎨 奶油油画膏：温润胡桃木椭圆调色板 + 6 坨 3D 厚实立体奶油膏体 + 不锈钢斜角油画刮刀，推抹拉出立体厚涂大理石纹与丝滑混色！
 * - ✨ 矿石色粉：哑光岩灰手作研粉石板 + 6 座丝绒锥形天然矿石色粉山 + 水晶玻璃研磨杵，碾压推开绵密粉雾、云母细闪与干粉融合！
 */
const ToyPalette = (() => {
  const MEDIUMS = [
    {
      id: 'watercolor',
      name: '💧 透明水彩',
      toolName: '貂毛水彩笔',
      desc: '白瓷盘湿画晕染 · 轻触色格沾色，指尖画圈调出通透渐变色',
      hint: '点上方色格挤/沾水彩，在白瓷盘中央画圈晕染混色！',
      swatches: [
        { name: '樱桃红', hex: '#E63956', rgb: [230, 57, 86] },
        { name: '藤黄暖阳', hex: '#F5B82E', rgb: [245, 184, 46] },
        { name: '蔚海钴蓝', hex: '#1D8FE1', rgb: [29, 143, 225] },
        { name: '翡翠松绿', hex: '#10B981', rgb: [16, 185, 129] },
        { name: '鸢尾紫罗', hex: '#8B5CF6', rgb: [139, 92, 246] },
        { name: '焦糖蜜橘', hex: '#F97316', rgb: [249, 115, 22] },
      ],
    },
    {
      id: 'paste',
      name: '🎨 奶油油画膏',
      toolName: '不锈钢刮刀',
      desc: '厚实奶油膏体 · 挤入双色膏体，用刮刀来回推抹拉出大理石奶油纹',
      hint: '点上方奶油膏体挤色，用不锈钢刮刀来回推抹拉丝混匀！',
      swatches: [
        { name: '钛白奶霜', hex: '#FFFBF2', rgb: [255, 251, 242] },
        { name: '珊瑚玫瑰', hex: '#FF5E84', rgb: [255, 94, 132] },
        { name: '黄油柠檬', hex: '#FFD24C', rgb: [255, 210, 76] },
        { name: '克莱因蓝', hex: '#2F6DF6', rgb: [47, 109, 246] },
        { name: '鼠尾薄荷', hex: '#48C78E', rgb: [72, 199, 142] },
        { name: '香芋丁香', hex: '#A86BFF', rgb: [168, 107, 255] },
      ],
    },
    {
      id: 'powder',
      name: '✨ 矿石色粉',
      toolName: '水晶研磨杵',
      desc: '天然矿石细粉 · 舀入矿粉堆，用水晶杵碾压推抹出丝绒细闪色粉',
      hint: '点上方矿石粉堆撒粉，用水晶研磨杵打圈压碎融合出丝绒新色！',
      swatches: [
        { name: '朱砂矿红', hex: '#E11D48', rgb: [225, 29, 72] },
        { name: '雄黄暖金', hex: '#F59E0B', rgb: [245, 158, 11] },
        { name: '群青矿蓝', hex: '#2563EB', rgb: [37, 99, 235] },
        { name: '孔雀石绿', hex: '#059669', rgb: [5, 150, 105] },
        { name: '紫晶矿粉', hex: '#9333EA', rgb: [147, 51, 234] },
        { name: '珍珠云母', hex: '#F8FAFC', rgb: [248, 250, 252] },
      ],
    },
  ];

  // 高雅诗意调色命名引擎（根据真实混合后的 HSL 实时匹配浪漫中文色名！）
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return [h * 360, s * 100, l * 100];
  }

  function nameMixedColor(rgb) {
    const [h, s, l] = rgbToHsl(rgb[0], rgb[1], rgb[2]);
    if (l > 88) return '奶霜云母白';
    if (l < 22) return '曜石暗墨黑';
    if (s < 14) return l > 62 ? '烟雾珍珠灰' : '莫兰迪暖灰';
    if (h < 15 || h >= 342) return l > 68 ? '微醺蜜桃粉' : (s > 55 ? '丝绒莓果红' : '干枯玫瑰棕');
    if (h < 38) return l > 68 ? '奶油杏子橘' : '日落焦糖橙';
    if (h < 64) return l > 70 ? '海盐黄油奶' : '向日葵暖金';
    if (h < 142) return l > 66 ? '初夏嫩芽绿' : '森林抹茶青';
    if (h < 185) return l > 64 ? '海盐薄荷蓝' : '孔雀松石青';
    if (h < 228) return l > 65 ? '晴空冰川蓝' : '莫奈深海蓝';
    if (h < 276) return l > 66 ? '薰衣草雾紫' : '星夜鸢尾蓝';
    if (h < 316) return l > 66 ? '香芋奶昔紫' : '微醺桑葚紫';
    return l > 66 ? '樱花奶霜粉' : '树莓玫瑰红';
  }

  function rgbStr(rgb, a = 1) {
    return a >= 1
      ? `rgb(${Math.round(rgb[0])},${Math.round(rgb[1])},${Math.round(rgb[2])})`
      : `rgba(${Math.round(rgb[0])},${Math.round(rgb[1])},${Math.round(rgb[2])},${a.toFixed(3)})`;
  }

  function mixRgb(a, b, t) {
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
    ];
  }

  let host = null;
  let W = 390, H = 560;
  let medIdx = 0; // 0 watercolor, 1 paste, 2 powder
  let activeSwatch = 0;
  let clock = 0;

  // 离屏高清混色画布（持久记录水彩晕染 / 奶油刮刀拉丝 / 矿石粉雾笔触！）
  const MIX_SIZE = 320;
  const mixCanvas = document.createElement('canvas');
  mixCanvas.width = MIX_SIZE;
  mixCanvas.height = MIX_SIZE;
  const mixCtx = mixCanvas.getContext('2d');

  // 当前调色盘混色状态
  let blobs = [];            // 已挤入/滴入盘中的原始色团 { x, y, r, rgb, weight, spread }
  let mixedRgb = [245, 166, 184];
  let hasPaint = false;
  let blendProgress = 0;     // 0..1 混匀度
  let mixedCount = 0;
  let sparkles = [];         // 矿石云母闪粒 / 水彩微珠 / 奶油反光碎屑

  // 实时手势与 3D 工具位置
  let pointerDown = false;
  let holdMix = false;
  let toolX = 195, toolY = 270;
  let lastX = 195, lastY = 270;
  let toolAng = -0.45;
  let toolPress = 0;
  let lastSfxTs = 0;
  let lastFloatTs = 0;
  let strokeCount = 0;

  const M = () => MEDIUMS[medIdx];

  // 确定性手工粗陶铁点与亚麻纹理（零帧间闪烁，复刻实拍粗陶釉面高级质感！）
  const CERAMIC_SPECKS = Array.from({ length: 92 }, (_, i) => {
    const a = i * 2.39996;
    const rad = Math.sqrt((i + 0.5) / 92);
    return { ux: Math.cos(a) * rad, uy: Math.sin(a) * rad, r: 0.65 + (i % 3) * 0.45, alpha: 0.14 + (i % 4) * 0.06 };
  });

  function getGeo() {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const palRx = Math.max(40, Math.min(172, W * 0.45));
    const palRy = Math.max(40, Math.min(160, H * 0.29));
    const mixCx = cx;
    const mixCy = cy + 32;
    const mixRx = palRx * 0.69;
    const mixRy = palRy * 0.60;
    // 6 个下沉式色格沿调色盘上方弧形排布，方便直接点选挤色/沾色！
    const wells = M().swatches.map((sw, i) => {
      const ang = Math.PI * (1.13 + (i / 5) * 0.74); // 上半弧 -156° .. -24°
      const wx = cx + Math.cos(ang) * (palRx * 0.77);
      const wy = cy - 6 + Math.sin(ang) * (palRy * 0.79);
      return { ...sw, idx: i, x: wx, y: wy, r: 22 };
    });
    return { cx, cy, palRx, palRy, mixCx, mixCy, mixRx, mixRy, wells };
  }

  function toMixCoords(x, y, g) {
    const u = (x - g.mixCx) / (g.mixRx * 1.12);
    const v = (y - g.mixCy) / (g.mixRy * 1.12);
    return {
      mx: MIX_SIZE * 0.5 + u * (MIX_SIZE * 0.46),
      my: MIX_SIZE * 0.5 + v * (MIX_SIZE * 0.46),
    };
  }

  function recomputeTargetMix() {
    if (!blobs.length) {
      hasPaint = false;
      return;
    }
    hasPaint = true;
    let r = 0, g = 0, b = 0, tot = 0;
    for (const bl of blobs) {
      r += bl.rgb[0] * bl.weight;
      g += bl.rgb[1] * bl.weight;
      b += bl.rgb[2] * bl.weight;
      tot += bl.weight;
    }
    if (tot > 0) mixedRgb = [r / tot, g / tot, b / tot];
  }

  // 绘制丝滑无棱角的有机流体曲线团（彻底告别尖角多边形！）
  function traceSmoothBlob(c, mx, my, rx, ry, seed, lobes = 12, wobble = 0.14) {
    const pts = [];
    for (let i = 0; i < lobes; i++) {
      const th = (i / lobes) * Math.PI * 2;
      const rr = 1 + Math.sin(th * 3 + seed) * wobble + Math.cos(th * 2 - seed * 1.3) * (wobble * 0.55);
      pts.push([mx + Math.cos(th) * rx * rr, my + Math.sin(th) * ry * rr]);
    }
    c.beginPath();
    const last = pts[lobes - 1];
    c.moveTo((last[0] + pts[0][0]) * 0.5, (last[1] + pts[0][1]) * 0.5);
    for (let i = 0; i < lobes; i++) {
      const cur = pts[i], nxt = pts[(i + 1) % lobes];
      c.quadraticCurveTo(cur[0], cur[1], (cur[0] + nxt[0]) * 0.5, (cur[1] + nxt[1]) * 0.5);
    }
    c.closePath();
  }

  function drawInitialBlobOnMix(bl) {
    const m = M();
    const { mx, my, mr, rgb } = bl;
    mixCtx.save();
    if (m.id === 'watercolor') {
      // 透明水彩：双层丝滑圆润流体晕染水泊 + 湿润水彩颜料沉积细晕边 + 柔和亮水光！
      traceSmoothBlob(mixCtx, mx, my, mr * 1.18, mr * 1.06, bl.seed, 12, 0.14);
      const wg = mixCtx.createRadialGradient(mx - mr * 0.18, my - mr * 0.18, mr * 0.08, mx, my, mr * 1.34);
      wg.addColorStop(0.00, rgbStr(mixRgb(rgb, [255, 255, 255], 0.25), 0.52));
      wg.addColorStop(0.55, rgbStr(rgb, 0.42));
      wg.addColorStop(0.84, rgbStr(rgb, 0.56)); // 经典水彩外缘微聚色环
      wg.addColorStop(1.00, rgbStr(rgb, 0.04));
      mixCtx.fillStyle = wg;
      mixCtx.fill();
      // 中心叠一层更浓郁的二次水晕
      traceSmoothBlob(mixCtx, mx + mr * 0.08, my + mr * 0.05, mr * 0.72, mr * 0.66, bl.seed + 2.1, 10, 0.12);
      mixCtx.fillStyle = rgbStr(rgb, 0.26);
      mixCtx.fill();
      // 湿润水彩表面晶莹反光小弧
      mixCtx.strokeStyle = 'rgba(255, 255, 255, 0.48)'; mixCtx.lineWidth = 2.4; ctxLineCap(mixCtx);
      mixCtx.beginPath(); mixCtx.arc(mx - mr * 0.12, my - mr * 0.12, mr * 0.56, -2.5, -1.1); mixCtx.stroke();
    } else if (m.id === 'paste') {
      // 奶油油画膏：多圈立体裱花奶油螺旋坨（底影 + 厚实乳霜体 + 螺旋褶皱脊线与亮高光！）
      mixCtx.fillStyle = 'rgba(54, 34, 20, 0.18)';
      traceSmoothBlob(mixCtx, mx + 4, my + 7, mr * 1.05, mr * 0.90, bl.seed, 12, 0.08);
      mixCtx.fill();
      const hi = mixRgb(rgb, [255, 255, 255], 0.42);
      const lo = mixRgb(rgb, [48, 30, 22], 0.24);
      const pg = mixCtx.createRadialGradient(mx - mr * 0.28, my - mr * 0.30, mr * 0.06, mx, my, mr * 1.08);
      pg.addColorStop(0.00, rgbStr(hi, 1));
      pg.addColorStop(0.52, rgbStr(rgb, 1));
      pg.addColorStop(1.00, rgbStr(lo, 1));
      mixCtx.fillStyle = pg;
      traceSmoothBlob(mixCtx, mx, my, mr * 1.02, mr * 0.88, bl.seed, 12, 0.08);
      mixCtx.fill();
      // 奶油螺旋阿基米德立体奶油脊（一眼看成丰盈奶油膏！）
      ctxLineCap(mixCtx);
      mixCtx.strokeStyle = rgbStr(lo, 0.32); mixCtx.lineWidth = 3.2;
      mixCtx.beginPath();
      for (let i = 0; i <= 26; i++) {
        const u = i / 26, th = u * Math.PI * 3.4 + bl.seed;
        const rr = (1 - u) * mr * 0.68;
        const sx = mx + Math.cos(th) * rr, sy = my + Math.sin(th) * rr * 0.84;
        if (i === 0) mixCtx.moveTo(sx, sy); else mixCtx.lineTo(sx, sy);
      }
      mixCtx.stroke();
      mixCtx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; mixCtx.lineWidth = 2.4;
      mixCtx.beginPath();
      for (let i = 2; i <= 24; i++) {
        const u = i / 26, th = u * Math.PI * 3.4 + bl.seed;
        const rr = (1 - u) * mr * 0.65;
        const sx = mx + Math.cos(th) * rr - 1.5, sy = my + Math.sin(th) * rr * 0.84 - 1.8;
        if (i === 2) mixCtx.moveTo(sx, sy); else mixCtx.lineTo(sx, sy);
      }
      mixCtx.stroke();
    } else {
      // 矿石色粉：立体绒面锥形干粉堆 + 密集天然矿石颗粒与细闪云母粉尘！
      const fg = mixCtx.createRadialGradient(mx - mr * 0.18, my - mr * 0.18, mr * 0.06, mx, my, mr * 1.25);
      fg.addColorStop(0.00, rgbStr(mixRgb(rgb, [255, 255, 255], 0.28), 0.96));
      fg.addColorStop(0.48, rgbStr(rgb, 0.92));
      fg.addColorStop(0.82, rgbStr(rgb, 0.38));
      fg.addColorStop(1.00, rgbStr(rgb, 0));
      mixCtx.fillStyle = fg;
      mixCtx.beginPath(); mixCtx.arc(mx, my, mr * 1.25, 0, Math.PI * 2); mixCtx.fill();
      for (let k = 0; k < 72; k++) {
        const a = Math.random() * Math.PI * 2;
        const dist = Math.pow(Math.random(), 0.68) * mr * 1.38;
        const grainCol = k % 9 === 0 ? 'rgba(255,252,240,0.82)' : (k % 3 === 0 ? rgbStr(mixRgb(rgb, [255, 255, 255], 0.25), 0.75) : rgbStr(rgb, 0.65));
        mixCtx.fillStyle = grainCol;
        mixCtx.beginPath();
        mixCtx.arc(mx + Math.cos(a) * dist, my + Math.sin(a) * dist, 0.9 + Math.random() * 2.1, 0, Math.PI * 2);
        mixCtx.fill();
      }
    }
    mixCtx.restore();
  }

  function ctxLineCap(c) { c.lineCap = 'round'; c.lineJoin = 'round'; }

  function addPigmentDollop(swatchIdx, jitterAngle = null, silent = false) {
    const sw = M().swatches[swatchIdx % M().swatches.length];
    activeSwatch = swatchIdx % M().swatches.length;
    const ang = jitterAngle !== null ? jitterAngle : (blobs.length * 2.25 + (Math.random() - 0.5) * 0.5);
    const dist = blobs.length === 0 ? 18 : (26 + (blobs.length % 3) * 18);
    const mx = MIX_SIZE * 0.5 + Math.cos(ang) * dist;
    const my = MIX_SIZE * 0.5 + Math.sin(ang) * dist * 0.85;
    const mr = M().id === 'watercolor' ? 44 : (M().id === 'paste' ? 36 : 38);
    const bl = { mx, my, mr, rgb: [...sw.rgb], weight: 1, seed: Math.random() * 10 };
    blobs.push(bl);
    if (blobs.length > 10) blobs.shift();
    recomputeTargetMix();
    // 新加颜料后把混匀度回落一点，让玩家可以继续享受重新揉匀的过程！
    blendProgress = Math.max(0, blendProgress * 0.42);
    drawInitialBlobOnMix(bl);

    const g = getGeo();
    if (!silent) {
      const pan = (activeSwatch / 5) * 0.8 - 0.4;
      ASMR.paletteDip(M().id, pan);
      spawnParticles(g.mixCx + (mx - MIX_SIZE * 0.5) * 0.6, g.mixCy + (my - MIX_SIZE * 0.5) * 0.5, sw.rgb, 10);
      if (host) {
        const verb = M().id === 'watercolor' ? '沾入水彩' : (M().id === 'paste' ? '挤入膏体' : '舀入矿粉');
        host.addScore(4, g.mixCx, g.mixCy - 72, `${verb} · ${sw.name}`, sw.hex);
        host.refreshUI();
      }
    }
  }

  function clearPalette(seedTwo = true) {
    mixCtx.clearRect(0, 0, MIX_SIZE, MIX_SIZE);
    blobs = [];
    sparkles = [];
    blendProgress = 0;
    strokeCount = 0;
    hasPaint = false;
    const g = getGeo();
    toolX = g.mixCx + 42;
    toolY = g.mixCy + 24;
    if (seedTwo) {
      // 进场自动放 2 抹超治愈互补配色，玩家一划立刻体验丝滑混色！（静默预置，避免进场双浮字重叠）
      const pairs = [[0, 1], [1, 2], [0, 4], [2, 3], [0, 2], [4, 1]];
      const [a, b] = pairs[Math.floor(Math.random() * pairs.length)];
      addPigmentDollop(a, -2.5, true);
      addPigmentDollop(b, 0.55, true);
      blendProgress = 0;
    }
  }

  function spawnParticles(x, y, rgb, n = 6) {
    const m = M();
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (m.id === 'powder' ? 28 : 18) + Math.random() * 34;
      sparkles.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 16,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 8,
        r: m.id === 'powder' ? (1.2 + Math.random() * 2.2) : (1.8 + Math.random() * 2.4),
        col: i % 3 === 0 && m.id === 'powder' ? '#FFFDF5' : rgbStr(rgb, 0.85),
        life: 1,
      });
    }
    if (sparkles.length > 75) sparkles.splice(0, sparkles.length - 75);
  }

  // 核心实时混色笔触（随拖动把多种颜料拉出大理石丝绸纹 -> 逐渐融合成均匀新色！）
  function applyMixStroke(x0, y0, x1, y1, speed = 1) {
    if (!hasPaint) {
      addPigmentDollop(activeSwatch, 0);
    }
    const g = getGeo();
    const m = M();
    const p0 = toMixCoords(x0, y0, g);
    const p1 = toMixCoords(x1, y1, g);
    const dx = p1.mx - p0.mx, dy = p1.my - p0.my;
    const dist = Math.hypot(dx, dy);
    if (dist < 1.2) return;

    const prevBlend = blendProgress;
    blendProgress = Math.min(1, blendProgress + Math.min(0.016, dist * 0.00048));
    strokeCount++;

    // 当前笔触颜色：初期带有明显双色大理石纹，随着混匀度提升越融越纯！
    const pickBlob = blobs[strokeCount % blobs.length] || { rgb: mixedRgb };
    const streakRgb = mixRgb(pickBlob.rgb, mixedRgb, 0.28 + blendProgress * 0.72);
    const secondRgb = mixRgb(blobs[(strokeCount + 1) % blobs.length]?.rgb || mixedRgb, mixedRgb, 0.42 + blendProgress * 0.58);

    mixCtx.save();
    ctxLineCap(mixCtx);
    // 裁切在调色盆圆内，绝不溢出脏画布
    mixCtx.beginPath();
    mixCtx.arc(MIX_SIZE * 0.5, MIX_SIZE * 0.5, MIX_SIZE * 0.455, 0, Math.PI * 2);
    mixCtx.clip();

    if (m.id === 'watercolor') {
      // 1. 透明水彩：多层柔润半透明水洗笔触 + 边缘微亮水光晕染！
      mixCtx.strokeStyle = rgbStr(streakRgb, 0.22 + blendProgress * 0.14);
      mixCtx.lineWidth = 34 + Math.min(14, speed * 5);
      mixCtx.beginPath(); mixCtx.moveTo(p0.mx, p0.my); mixCtx.lineTo(p1.mx, p1.my); mixCtx.stroke();

      mixCtx.strokeStyle = rgbStr(mixedRgb, 0.18 + blendProgress * 0.16);
      mixCtx.lineWidth = 22;
      mixCtx.beginPath(); mixCtx.moveTo(p0.mx, p0.my); mixCtx.lineTo(p1.mx, p1.my); mixCtx.stroke();

      // 细水彩笔毫水痕
      mixCtx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      mixCtx.lineWidth = 4;
      mixCtx.beginPath(); mixCtx.moveTo(p0.mx - 4, p0.my - 4); mixCtx.lineTo(p1.mx - 4, p1.my - 4); mixCtx.stroke();
    } else if (m.id === 'paste') {
      // 2. 奶油油画膏：宽平刮刀带出 3 条并排立体大理石奶油丝带 + 亮白膏脊与暗沟立体厚涂感！
      const ang = Math.atan2(dy, dx);
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      // 底部厚涂微影
      mixCtx.strokeStyle = 'rgba(42, 26, 18, 0.12)';
      mixCtx.lineWidth = 34;
      mixCtx.beginPath(); mixCtx.moveTo(p0.mx + 2, p0.my + 3); mixCtx.lineTo(p1.mx + 2, p1.my + 3); mixCtx.stroke();
      // 主宽厚奶油膏带
      mixCtx.strokeStyle = rgbStr(mixedRgb, 0.72 + blendProgress * 0.22);
      mixCtx.lineWidth = 30;
      mixCtx.beginPath(); mixCtx.moveTo(p0.mx, p0.my); mixCtx.lineTo(p1.mx, p1.my); mixCtx.stroke();
      // 并行大理石纹色带（混匀前清晰拉丝，混匀后丝滑统一！）
      if (blendProgress < 0.92) {
        const marbleA = (1 - blendProgress * 0.85) * 0.82;
        mixCtx.strokeStyle = rgbStr(streakRgb, marbleA);
        mixCtx.lineWidth = 10;
        mixCtx.beginPath(); mixCtx.moveTo(p0.mx + nx * 7, p0.my + ny * 7); mixCtx.lineTo(p1.mx + nx * 7, p1.my + ny * 7); mixCtx.stroke();
        mixCtx.strokeStyle = rgbStr(secondRgb, marbleA * 0.85);
        mixCtx.lineWidth = 7;
        mixCtx.beginPath(); mixCtx.moveTo(p0.mx - nx * 7, p0.my - ny * 7); mixCtx.lineTo(p1.mx - nx * 7, p1.my - ny * 7); mixCtx.stroke();
      }
      // 刮刀边缘留下的光泽奶油脊高光
      mixCtx.strokeStyle = 'rgba(255, 255, 255, 0.44)';
      mixCtx.lineWidth = 2.6;
      mixCtx.beginPath(); mixCtx.moveTo(p0.mx + nx * 13, p0.my + ny * 13); mixCtx.lineTo(p1.mx + nx * 13, p1.my + ny * 13); mixCtx.stroke();
      mixCtx.strokeStyle = 'rgba(54, 34, 24, 0.16)';
      mixCtx.lineWidth = 1.6;
      mixCtx.beginPath(); mixCtx.moveTo(p0.mx - nx * 13, p0.my - ny * 13); mixCtx.lineTo(p1.mx - nx * 13, p1.my - ny * 13); mixCtx.stroke();
    } else {
      // 3. 矿石色粉：哑光天鹅绒粉雾拖抹 + 细腻矿石粉粒与晶莹云母细闪！
      mixCtx.strokeStyle = rgbStr(mixedRgb, 0.34 + blendProgress * 0.22);
      mixCtx.lineWidth = 36;
      mixCtx.beginPath(); mixCtx.moveTo(p0.mx, p0.my); mixCtx.lineTo(p1.mx, p1.my); mixCtx.stroke();

      for (let k = 0; k < 14; k++) {
        const u = Math.random();
        const px = p0.mx + dx * u + (Math.random() - 0.5) * 34;
        const py = p0.my + dy * u + (Math.random() - 0.5) * 34;
        mixCtx.fillStyle = k % 5 === 0 ? 'rgba(255, 253, 244, 0.72)' : rgbStr(k % 2 === 0 ? streakRgb : mixedRgb, 0.65);
        mixCtx.beginPath(); mixCtx.arc(px, py, 1.0 + Math.random() * 2.1, 0, Math.PI * 2); mixCtx.fill();
      }
    }
    mixCtx.restore();

    if (Math.random() < 0.42) spawnParticles(x1, y1, mixedRgb, m.id === 'powder' ? 4 : 2);

    const now = performance.now();
    if (now - lastSfxTs > 72) {
      lastSfxTs = now;
      const pan = Math.max(-0.65, Math.min(0.65, (x1 - g.cx) / (W * 0.45)));
      ASMR.paletteMix(m.id, speed, pan);
    }

    if (host && Math.floor(blendProgress * 100) !== Math.floor(prevBlend * 100)) {
      if (now - lastFloatTs > 780) {
        lastFloatTs = now;
        const msg = m.id === 'watercolor' ? '水彩晕染中…' : (m.id === 'paste' ? '奶油膏拉丝混匀!' : '矿石细粉融合!');
        host.addScore(2, x1, y1 - 32, msg, rgbStr(mixedRgb));
      }
      host.refreshUI();
    }

    if (blendProgress >= 1 && prevBlend < 1) {
      mixedCount++;
      ASMR.chime(0);
      const colName = nameMixedColor(mixedRgb);
      if (host) {
        host.addScore(18, g.mixCx, g.mixCy - 72, `调出「${colName}」✨`, rgbStr(mixedRgb));
        host.toast(`🎨 成功调出专属限定色「${colName}」！可继续加新色调配`);
        host.refreshUI();
      }
    }
  }

  function init(h) { host = h; clearPalette(true); }
  function resize(w, h) {
    W = w; H = h;
    if (!hasPaint && !blobs.length) clearPalette(true);
  }

  function onDown(x, y) {
    const g = getGeo();
    // 1. 先检查是否点中了上方 6 个颜料格/粉堆
    for (const wl of g.wells) {
      if (Math.hypot(x - wl.x, y - wl.y) <= wl.r + 10) {
        toolX = wl.x; toolY = wl.y;
        addPigmentDollop(wl.idx);
        return;
      }
    }
    // 2. 否则开始在调色盘中央拖动混色
    pointerDown = true;
    toolX = x; toolY = y;
    lastX = x; lastY = y;
    toolPress = 1;
    applyMixStroke(x - 3, y - 2, x + 3, y + 2, 0.7);
  }

  function onMove(x, y) {
    if (!pointerDown) return;
    const dx = x - lastX, dy = y - lastY;
    const spd = Math.hypot(dx, dy);
    if (spd > 1.2) {
      toolAng = Math.atan2(dy, dx) * 0.22 - 0.52;
      applyMixStroke(lastX, lastY, x, y, spd / 8);
      toolX = x; toolY = y;
      lastX = x; lastY = y;
    }
  }

  function onUp() {
    pointerDown = false;
    toolPress = 0;
  }

  function onHold(act, isDown) {
    if (act === 'mix') {
      holdMix = !!isDown;
      if (holdMix) {
        const g = getGeo();
        const rX = g.mixRx * (0.34 + Math.sin(clock * 1.9) * 0.22);
        const rY = g.mixRy * (0.34 + Math.cos(clock * 1.5) * 0.22);
        toolX = g.mixCx + Math.cos(clock * 4.4) * rX;
        toolY = g.mixCy + Math.sin(clock * 4.4) * rY;
      }
    }
  }

  function update(dt) {
    clock += dt;
    const g = getGeo();

    // 按住「🌀 按住混匀」：3D 画笔/刮刀/水晶杵优雅画 8 字与螺旋自动混匀！
    if (holdMix) {
      toolPress = 1;
      const rX = g.mixRx * (0.34 + Math.sin(clock * 1.9) * 0.22);
      const rY = g.mixRy * (0.34 + Math.cos(clock * 1.5) * 0.22);
      const nx = g.mixCx + Math.cos(clock * 4.4) * rX;
      const ny = g.mixCy + Math.sin(clock * 4.4) * rY;
      toolAng = -0.52 + Math.cos(clock * 4.4) * 0.24;
      applyMixStroke(toolX, toolY, nx, ny, 1.25);
      toolX = nx; toolY = ny;
    } else if (!pointerDown) {
      toolPress = Math.max(0, toolPress - dt * 5);
    }

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.vx *= 0.94; s.vy *= 0.94;
      s.life -= dt * 1.45;
      if (s.life <= 0) sparkles.splice(i, 1);
    }
  }

  // ---------- 绘制 3 种真实 3D 美术工具（貂毛水彩笔 / 不锈钢油画刮刀 / 水晶玻璃研磨杵！） ----------
  function drawArtistTool(ctx, x, y, ang) {
    const m = M();
    const lift = (1 - toolPress) * 6;
    ctx.save();
    ctx.translate(x, y - lift);
    ctx.rotate(ang);

    // 落地投影
    ctx.save();
    ctx.translate(8 + lift * 0.6, 12 + lift * 0.8);
    ctx.fillStyle = 'rgba(42, 26, 18, 0.22)';
    if (m.id === 'powder') {
      ctx.beginPath(); ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.roundRect(-8, -5, 118, 12, 6); ctx.fill();
    }
    ctx.restore();

    if (m.id === 'watercolor') {
      // 1. 专业貂毛水彩笔（沾满当前调色的湿润尖锋笔毛 + 镀镍银管笔箍 + 烤漆樱桃木笔杆！）
      const tipCol = hasPaint ? rgbStr(mixedRgb) : M().swatches[activeSwatch].hex;
      // 沾色湿润笔尖
      const brG = ctx.createLinearGradient(-16, 0, 12, 0);
      brG.addColorStop(0, tipCol); brG.addColorStop(0.55, '#5C3A22'); brG.addColorStop(1, '#3B2314');
      ctx.fillStyle = brG;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.bezierCurveTo(-8, -7.5, 4, -6.5, 14, -5);
      ctx.lineTo(14, 5);
      ctx.bezierCurveTo(4, 6.5, -8, 7.5, -16, 0);
      ctx.closePath(); ctx.fill();
      // 金属拉丝银色笔箍
      const ferG = ctx.createLinearGradient(14, -6, 14, 6);
      ferG.addColorStop(0, '#94A3B8'); ferG.addColorStop(0.35, '#FFFFFF'); ferG.addColorStop(0.75, '#CBD5E1'); ferG.addColorStop(1, '#64748B');
      ctx.fillStyle = ferG;
      ctx.beginPath(); ctx.roundRect(13, -5.5, 24, 11, 2); ctx.fill();
      // 温润实木烤漆笔杆
      const hdG = ctx.createLinearGradient(37, -6, 37, 6);
      hdG.addColorStop(0, '#7C3E24'); hdG.addColorStop(0.35, '#C88456'); hdG.addColorStop(0.75, '#8F4E2E'); hdG.addColorStop(1, '#4A2210');
      ctx.fillStyle = hdG;
      ctx.beginPath();
      ctx.moveTo(37, -5.2); ctx.lineTo(126, -3.2); ctx.arc(126, 0, 3.2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(37, 5.2);
      ctx.closePath(); ctx.fill();
    } else if (m.id === 'paste') {
      // 2. 镜面不锈钢斜角菱形油画刮刀（刀尖沾着饱满奶油颜料 + 折弯钢颈 + 酸枝木手柄！）
      const bladeG = ctx.createLinearGradient(-26, -12, 26, 12);
      bladeG.addColorStop(0, '#FFFFFF'); bladeG.addColorStop(0.42, '#CBD5E1'); bladeG.addColorStop(0.78, '#94A3B8'); bladeG.addColorStop(1, '#E2E8F0');
      ctx.fillStyle = bladeG;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(-4, -12.5);
      ctx.lineTo(26, -4.5);
      ctx.lineTo(26, 4.5);
      ctx.lineTo(-4, 12.5);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.1; ctx.stroke();
      // 刀尖沾染的立体奶油膏体！
      if (hasPaint) {
        ctx.fillStyle = rgbStr(mixedRgb, 0.96);
        ctx.beginPath();
        ctx.moveTo(-25, 0);
        ctx.quadraticCurveTo(-12, -9.5, 2, -6.5);
        ctx.quadraticCurveTo(-4, 0, 1, 7.5);
        ctx.quadraticCurveTo(-12, 9.5, -25, 0);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.ellipse(-11, -3, 5, 2.2, -0.3, 0, Math.PI * 2); ctx.fill();
      }
      // 钢颈 + 黄铜套环 + 车削深胡桃木柄
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(44, 0); ctx.stroke();
      ctx.fillStyle = '#E5B952'; ctx.beginPath(); ctx.roundRect(42, -5.5, 8, 11, 2); ctx.fill();
      const whG = ctx.createLinearGradient(50, -8, 50, 8);
      whG.addColorStop(0, '#4E2A14'); whG.addColorStop(0.35, '#9E623A'); whG.addColorStop(0.8, '#5C3218'); whG.addColorStop(1, '#2D1508');
      ctx.fillStyle = whG;
      ctx.beginPath(); ctx.roundRect(49, -7.5, 76, 15, 7.5); ctx.fill();
    } else {
      // 3. 高透手作水晶玻璃研磨杵（磨砂平底沾满丝绒矿粉 + 晶莹折射玻璃球手柄！）
      ctx.rotate(-ang); // 水晶研磨杵保持竖直手感更立体！
      // 底部透明玻璃磨盘（透过玻璃映出下方柔和矿粉颜色！）
      const baseG = ctx.createRadialGradient(-5, -4, 2, 0, 0, 22);
      baseG.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
      baseG.addColorStop(0.55, hasPaint ? rgbStr(mixedRgb, 0.42) : 'rgba(220, 234, 245, 0.42)');
      baseG.addColorStop(1, 'rgba(255, 255, 255, 0.85)');
      ctx.fillStyle = baseG;
      ctx.beginPath(); ctx.ellipse(0, 0, 21, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 1.6; ctx.stroke();
      // 晶莹玻璃柱颈 + 圆润水晶顶球
      const stemG = ctx.createLinearGradient(-11, -40, 11, -40);
      stemG.addColorStop(0, 'rgba(210, 232, 248, 0.65)');
      stemG.addColorStop(0.35, 'rgba(255, 255, 255, 0.92)');
      stemG.addColorStop(0.75, 'rgba(182, 212, 232, 0.58)');
      stemG.addColorStop(1, 'rgba(255, 255, 255, 0.82)');
      ctx.fillStyle = stemG;
      ctx.beginPath();
      ctx.moveTo(-12, -3); ctx.quadraticCurveTo(-8, -22, -13, -38);
      ctx.arc(0, -44, 15, Math.PI * 0.85, Math.PI * 0.15, false);
      ctx.quadraticCurveTo(8, -22, 12, -3);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 1.3; ctx.stroke();
      // 顶球明亮高光窗影
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath(); ctx.ellipse(-5, -49, 5.5, 3.2, -0.45, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  function draw(ctx) {
    const m = M();
    const g = getGeo();
    const { cx, cy, palRx, palRy, mixCx, mixCy, mixRx, mixRy, wells } = g;

    // 1. 专属手作画室日光亚麻桌面（含精细经纬亚麻织纹 + 斜射柔光晨曦光束！）
    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (m.id === 'watercolor') {
      bg.addColorStop(0, '#FBF6EE'); bg.addColorStop(0.55, '#EFE5D6'); bg.addColorStop(1, '#E0D2BE');
    } else if (m.id === 'paste') {
      bg.addColorStop(0, '#F7EFE3'); bg.addColorStop(0.55, '#E9DAC6'); bg.addColorStop(1, '#D8C3A8');
    } else {
      bg.addColorStop(0, '#F2EFEA'); bg.addColorStop(0.55, '#E4DFD6'); bg.addColorStop(1, '#D2CBBF');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, -24, W, H + 104);

    // 柔和天然亚麻布经纬细纹 + 左上斜射晨光暖束（复刻实拍画室光影氛围！）
    ctx.save();
    ctx.strokeStyle = 'rgba(130, 102, 72, 0.048)'; ctx.lineWidth = 1;
    for (let y = 76; y < H - 80; y += 9) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(130, 102, 72, 0.032)';
    for (let x = 12; x < W; x += 11) {
      ctx.beginPath(); ctx.moveTo(x, 76); ctx.lineTo(x, H - 80); ctx.stroke();
    }
    const sunBeam = ctx.createRadialGradient(W * 0.14, H * 0.14, 18, W * 0.22, H * 0.22, 320);
    sunBeam.addColorStop(0, 'rgba(255, 252, 240, 0.62)');
    sunBeam.addColorStop(0.5, 'rgba(255, 246, 224, 0.20)');
    sunBeam.addColorStop(1, 'rgba(255, 246, 224, 0)');
    ctx.fillStyle = sunBeam;
    ctx.fillRect(0, -24, W, H + 104);
    ctx.restore();

    // 水彩模式下右上角优雅探出一小角透明洗笔水杯（倒映当前调色淡彩，画室氛围瞬间拉满！）
    if (m.id === 'watercolor') {
      const cupX = W - 32, cupY = 172;
      ctx.save();
      ctx.shadowColor = 'rgba(92, 68, 44, 0.16)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath(); ctx.arc(cupX, cupY, 34, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
      const waterG = ctx.createRadialGradient(cupX - 6, cupY - 6, 4, cupX, cupY, 29);
      waterG.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      waterG.addColorStop(0.55, hasPaint ? rgbStr(mixedRgb, 0.26) : 'rgba(186, 230, 253, 0.35)');
      waterG.addColorStop(1, hasPaint ? rgbStr(mixedRgb, 0.44) : 'rgba(125, 211, 252, 0.50)');
      ctx.fillStyle = waterG;
      ctx.beginPath(); ctx.arc(cupX, cupY, 28, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(cupX, cupY, 33, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cupX, cupY, 22, -2.5, -1.2); ctx.stroke();
      ctx.restore();
    }

    // 顶部实时调色结果色卡药丸（显示精准混合色圆点 + 诗意色名 + 混匀百分比！）
    ctx.save();
    const colName = hasPaint ? nameMixedColor(mixedRgb) : '点色格挤色开始调色';
    const pct = Math.round(blendProgress * 100);
    const pillTxt = hasPaint ? `${colName} · 混匀 ${pct}%` : colName;
    ctx.font = '700 12px -apple-system, "PingFang SC", sans-serif';
    const tw = ctx.measureText(pillTxt).width + (hasPaint ? 44 : 28);
    const px = cx - tw * 0.5;
    ctx.fillStyle = 'rgba(255, 252, 248, 0.92)';
    ctx.beginPath(); ctx.roundRect(px, 94, tw, 30, 15); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.96)'; ctx.lineWidth = 1.4; ctx.stroke();
    if (hasPaint) {
      ctx.fillStyle = rgbStr(mixedRgb);
      ctx.beginPath(); ctx.arc(px + 17, 109, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.fillStyle = '#44403C'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(pillTxt, px + (hasPaint ? 31 : 14), 109);
    ctx.restore();

    // 2. 3D 手工调色盘主体（粗陶点彩釉面盘 / 温润胡桃木画板 / 天然青灰石研盘！）
    ctx.save();
    ctx.shadowColor = 'rgba(72, 50, 30, 0.24)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 14;
    if (m.id === 'watercolor') {
      // 手捏粗陶釉面调色盘：底部陶土厚唇 + 温润米白陶釉 + 92 颗自然铁点肌理！
      ctx.fillStyle = '#C9BBA8';
      ctx.beginPath(); ctx.ellipse(cx + 1, cy + 7, palRx, palRy, 0, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;

      const pG = ctx.createRadialGradient(cx - 46, cy - 52, 18, cx, cy, palRx + 18);
      pG.addColorStop(0.00, '#FFFDF9');
      pG.addColorStop(0.56, '#F5EFE5');
      pG.addColorStop(0.86, '#E4DACB');
      pG.addColorStop(1.00, '#C8BCA8');
      ctx.fillStyle = pG;
      ctx.beginPath(); ctx.ellipse(cx, cy, palRx, palRy, 0, 0, Math.PI * 2); ctx.fill();

      // 手工粗陶釉面细微铁斑与手工轮拉柔光
      ctx.save();
      ctx.beginPath(); ctx.ellipse(cx, cy, palRx - 2, palRy - 2, 0, 0, Math.PI * 2); ctx.clip();
      for (const sp of CERAMIC_SPECKS) {
        ctx.fillStyle = `rgba(110, 84, 58, ${sp.alpha.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(cx + sp.ux * palRx * 0.94, cy + sp.uy * palRy * 0.94, sp.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // 柔和立体厚瓷口高光唇
      ctx.strokeStyle = 'rgba(255, 254, 250, 0.92)'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(cx, cy, palRx - 1.5, palRy - 1.5, 0, -Math.PI * 0.92, Math.PI * 0.08); ctx.stroke();
      ctx.strokeStyle = 'rgba(138, 118, 96, 0.30)'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.ellipse(cx, cy, palRx - 1, palRy - 1, 0, 0.08, Math.PI * 1.08); ctx.stroke();

      // 中央深凹手拉釉面调色盆（左上内檐暗影 + 右下内檐受光，真正有陶瓷盆深度的立体感！）
      const basinG = ctx.createRadialGradient(mixCx + 18, mixCy + 20, 14, mixCx, mixCy, mixRx + 12);
      basinG.addColorStop(0.00, '#FFFDF9');
      basinG.addColorStop(0.72, '#F4EDE2');
      basinG.addColorStop(0.92, '#E2D7C6');
      basinG.addColorStop(1.00, '#CFC2AE');
      ctx.fillStyle = basinG;
      ctx.beginPath(); ctx.ellipse(mixCx, mixCy, mixRx, mixRy, 0, 0, Math.PI * 2); ctx.fill();
      // 内凹左上弧影 + 右下釉面亮唇
      ctx.strokeStyle = 'rgba(148, 128, 104, 0.42)'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(mixCx, mixCy, mixRx, mixRy, 0, Math.PI * 0.95, Math.PI * 2.02); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(mixCx, mixCy, mixRx, mixRy, 0, 0.04, Math.PI * 0.94); ctx.stroke();
    } else if (m.id === 'paste') {
      // 经典温润胡桃木椭圆画板（厚木切边 + 天然木年轮 + 拇指孔 + 奶油釉面调色区！）
      ctx.fillStyle = '#6B4220';
      ctx.beginPath(); ctx.ellipse(cx + 1, cy + 7, palRx, palRy, 0, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
      const wG = ctx.createRadialGradient(cx - 44, cy - 42, 16, cx, cy, palRx + 16);
      wG.addColorStop(0.00, '#ECCFA9');
      wG.addColorStop(0.55, '#CFA372');
      wG.addColorStop(0.88, '#A97848');
      wG.addColorStop(1.00, '#784E28');
      ctx.fillStyle = wG;
      ctx.beginPath(); ctx.ellipse(cx, cy, palRx, palRy, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.ellipse(cx, cy, palRx, palRy, 0, 0, Math.PI * 2); ctx.clip();
      ctx.strokeStyle = 'rgba(92, 54, 24, 0.14)'; ctx.lineWidth = 1.5;
      for (let k = -8; k <= 8; k++) {
        ctx.beginPath();
        ctx.moveTo(cx - palRx, cy + k * 18);
        ctx.bezierCurveTo(cx - 40, cy + k * 18 + 10, cx + 40, cy + k * 18 - 10, cx + palRx, cy + k * 18);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255, 242, 220, 0.58)'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.ellipse(cx, cy, palRx - 1, palRy - 1, 0, 0, Math.PI * 2); ctx.stroke();
      // 右下角经典画板拇指孔
      ctx.fillStyle = '#E6D6C0';
      ctx.beginPath(); ctx.ellipse(cx + palRx * 0.68, cy + palRy * 0.50, 15, 11, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(92, 54, 24, 0.45)'; ctx.lineWidth = 2.0; ctx.stroke();
      // 中央浅奶白粗陶釉调色垫区
      const padG = ctx.createRadialGradient(mixCx - 16, mixCy - 14, 10, mixCx, mixCy, mixRx + 8);
      padG.addColorStop(0, '#FFFDF9'); padG.addColorStop(0.8, '#F6EFE3'); padG.addColorStop(1, '#E2D4C0');
      ctx.fillStyle = padG;
      ctx.beginPath(); ctx.ellipse(mixCx, mixCy, mixRx, mixRy, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(130, 88, 48, 0.26)'; ctx.lineWidth = 1.8; ctx.stroke();
    } else {
      // 天然手工凿刻玄武青灰岩矿石研粉盘（立体石壁厚边 + 细粒矿石肌理 + 凹槽研粉盘！）
      ctx.fillStyle = '#141210';
      ctx.beginPath(); ctx.ellipse(cx + 1, cy + 8, palRx, palRy, 0, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
      const sG = ctx.createRadialGradient(cx - 42, cy - 42, 16, cx, cy, palRx + 16);
      sG.addColorStop(0.00, '#5E5953');
      sG.addColorStop(0.58, '#413E3A');
      sG.addColorStop(0.92, '#2B2826');
      sG.addColorStop(1.00, '#1A1816');
      ctx.fillStyle = sG;
      ctx.beginPath(); ctx.ellipse(cx, cy, palRx, palRy, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.ellipse(cx, cy, palRx - 2, palRy - 2, 0, 0, Math.PI * 2); ctx.clip();
      for (const sp of CERAMIC_SPECKS) {
        ctx.fillStyle = `rgba(255, 250, 240, ${(sp.alpha * 0.22).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(cx + sp.ux * palRx * 0.94, cy + sp.uy * palRy * 0.94, sp.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.ellipse(cx, cy, palRx - 1, palRy - 1, 0, 0, Math.PI * 2); ctx.stroke();
      // 磨砂下沉研粉盘面
      const innerSG = ctx.createRadialGradient(mixCx + 12, mixCy + 12, 14, mixCx, mixCy, mixRx + 8);
      innerSG.addColorStop(0, '#4E4A45'); innerSG.addColorStop(0.78, '#373431'); innerSG.addColorStop(1, '#242220');
      ctx.fillStyle = innerSG;
      ctx.beginPath(); ctx.ellipse(mixCx, mixCy, mixRx, mixRy, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.42)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(mixCx, mixCy, mixRx, mixRy, 0, Math.PI * 0.95, Math.PI * 2.02); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(mixCx, mixCy, mixRx, mixRy, 0, 0.04, Math.PI * 0.94); ctx.stroke();
    }
    ctx.restore();

    // 3. 贴合渲染离屏高精实时混色层（水彩柔晕 / 奶油刮刀大理石拉丝 / 矿石丝绒粉雾！）
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(mixCx, mixCy, mixRx - 2, mixRy - 2, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(mixCanvas, mixCx - mixRx * 1.12, mixCy - mixRy * 1.12, mixRx * 2.24, mixRy * 2.24);
    if (m.id === 'watercolor' && hasPaint) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(mixCx - 10, mixCy - 8, mixRx * 0.56, mixRy * 0.46, -0.2, Math.PI * 1.12, Math.PI * 1.62); ctx.stroke();
    }
    ctx.restore();

    // 4. 沿调色盘上方弧形排布的 6 个深度立体下沉式颜料碗（真实凹碗光影 + 液面/奶油花/矿粉堆！）
    for (const wl of wells) {
      const isAct = wl.idx === activeSwatch;
      ctx.save();
      ctx.translate(wl.x, wl.y);
      if (m.id === 'watercolor') {
        // 深度下沉式手工陶瓷小凹碗（外圈亮釉唇 + 内壁左上深影 + 碗底透亮水彩液面！）
        const bowlG = ctx.createRadialGradient(4, 4, 2, 0, 0, wl.r + 3);
        bowlG.addColorStop(0, '#FFFDF9'); bowlG.addColorStop(0.7, '#E8DFD1'); bowlG.addColorStop(1, '#CBBFA9');
        ctx.fillStyle = bowlG;
        ctx.beginPath(); ctx.arc(0, 0, wl.r + 2.5, 0, Math.PI * 2); ctx.fill();
        // 凹碗左上暗影 + 右下受光瓷唇
        ctx.strokeStyle = 'rgba(138, 118, 94, 0.48)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 0, wl.r + 1.5, Math.PI * 0.9, Math.PI * 2.05); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(0, 0, wl.r + 1.5, 0.06, Math.PI * 0.9); ctx.stroke();

        // 碗内半透明柔润水彩液泊（透出淡淡碗底瓷白 + 边缘微浓聚色 + 细弯曲水面反光弧！）
        const wg = ctx.createRadialGradient(-2, -2, 2, 0, 0, wl.r - 1.5);
        wg.addColorStop(0.00, rgbStr(mixRgb(wl.rgb, [255, 255, 255], 0.34), 0.78));
        wg.addColorStop(0.68, rgbStr(wl.rgb, 0.84));
        wg.addColorStop(0.92, rgbStr(mixRgb(wl.rgb, [36, 22, 18], 0.24), 0.92));
        wg.addColorStop(1.00, rgbStr(wl.rgb, 0.45));
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.arc(0, 0, wl.r - 2.2, 0, Math.PI * 2); ctx.fill();
        // 纤细柔和弯月水面高光（告别塑料球大白点！）
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, wl.r - 6.5, -2.55, -1.35); ctx.stroke();
      } else if (m.id === 'paste') {
        // 立体裱花螺旋奶油颜料坨（带螺旋褶皱与柔光膏尖！）
        ctx.fillStyle = 'rgba(54, 32, 16, 0.24)';
        ctx.beginPath(); ctx.ellipse(2, 4.5, wl.r * 0.98, wl.r * 0.84, 0, 0, Math.PI * 2); ctx.fill();
        const hi = mixRgb(wl.rgb, [255, 255, 255], 0.40);
        const lo = mixRgb(wl.rgb, [46, 28, 18], 0.26);
        const pg = ctx.createRadialGradient(-5, -6, 2, 0, 0, wl.r);
        pg.addColorStop(0, rgbStr(hi)); pg.addColorStop(0.58, wl.hex); pg.addColorStop(1, rgbStr(lo));
        ctx.fillStyle = pg;
        traceSmoothBlob(ctx, 0, 0, wl.r * 0.94, wl.r * 0.84, wl.idx * 1.7, 10, 0.08);
        ctx.fill();
        // 迷你螺旋膏脊
        ctx.strokeStyle = rgbStr(lo, 0.30); ctx.lineWidth = 2.0; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, wl.r * 0.48, -2.6, 0.8); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.arc(-1.2, -1.4, wl.r * 0.44, -2.5, -0.5); ctx.stroke();
      } else {
        // 下沉石凹槽 + 哑光颗粒感锥形矿石色粉山 + 细腻散粉云母粒！
        ctx.fillStyle = '#242220';
        ctx.beginPath(); ctx.arc(0, 0, wl.r + 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.2; ctx.stroke();
        const fg = ctx.createRadialGradient(-3, -4, 1.5, 0, 0, wl.r - 1);
        fg.addColorStop(0, rgbStr(mixRgb(wl.rgb, [255, 255, 255], 0.26)));
        fg.addColorStop(0.65, wl.hex);
        fg.addColorStop(1, rgbStr(wl.rgb, 0.12));
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(0, 0, wl.r - 1.5, 0, Math.PI * 2); ctx.fill();
        // 干粉堆表面细颗粒肌理与微闪云母点
        for (let k = 0; k < 14; k++) {
          const a = k * 2.4 + wl.idx;
          const dr = ((k * 7) % 13) * (wl.r * 0.068);
          ctx.fillStyle = k % 4 === 0 ? 'rgba(255,252,240,0.75)' : rgbStr(mixRgb(wl.rgb, [20, 14, 12], 0.25), 0.55);
          ctx.beginPath(); ctx.arc(Math.cos(a) * dr, Math.sin(a) * dr, 1.15, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (isAct) {
        ctx.strokeStyle = m.id === 'powder' ? 'rgba(253, 224, 71, 0.92)' : 'rgba(244, 63, 94, 0.85)';
        ctx.lineWidth = 2.0;
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.arc(0, 0, wl.r + 5, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    // 5. 飞散的矿粉闪粒 / 水彩微滴
    for (const s of sparkles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = s.col;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 6. 3D 美术画具（貂毛水彩笔 / 不锈钢油画刮刀 / 水晶研磨杵）
    drawArtistTool(ctx, toolX, toolY, toolAng);

    // 柔和底部交互引导（淡雅无生硬黄手图标）
    if (blendProgress < 0.04) {
      ctx.save();
      ctx.fillStyle = 'rgba(116, 94, 72, 0.56)';
      ctx.font = '600 11.5px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('点上方色碗沾色 · 在调色盆内画圈晕染混匀', cx, cy + palRy + 26);
      ctx.restore();
    }
  }

  function renderUI() {
    const m = M();
    const colName = hasPaint ? nameMixedColor(mixedRgb) : '待调色';
    const pct = Math.round(blendProgress * 100);
    return `
      <div class="seg-tabs" style="grid-template-columns:repeat(3,minmax(0,1fr));">
        ${MEDIUMS.map((md, i) => `<button class="seg-tab ${i === medIdx ? 'on' : ''}" style="padding:7px 4px;font-size:12px;" data-act="med" data-v="${i}">${md.name}</button>`).join('')}
      </div>
      <div class="sub-stat-bar">
        <span class="mini-stat"><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${rgbStr(mixedRgb)};border:1px solid rgba(0,0,0,0.15);margin-right:5px;vertical-align:middle"></i><b>${colName}</b></span>
        <span class="stat-hint">${m.toolName} · 混匀 <b>${pct}%</b></span>
      </div>
      <div class="sub-actions wide-grid cols-3">
        <button class="act-btn" data-act="clear">🧹 清盘</button>
        <button class="act-btn" data-act="random">🌈 挤新色</button>
        <button class="act-btn primary-press" data-hold="mix">🌀 按住混匀</button>
      </div>`;
  }

  function onAction(act, val) {
    if (act === 'med') {
      medIdx = Math.max(0, Math.min(MEDIUMS.length - 1, +val || 0));
      clearPalette(true);
      ASMR.ratchetTick(medIdx, 0);
      host && host.setHint && host.setHint(M().hint);
      host && host.refreshUI();
    } else if (act === 'clear') {
      clearPalette(false);
      ASMR.glazePour(0);
      host && host.toast('调色盘已擦净，点上方色格自由调色 🎨');
      host && host.refreshUI();
    } else if (act === 'random') {
      const n = M().swatches.length;
      const pick = Math.floor(Math.random() * n);
      addPigmentDollop(pick);
    }
  }

  function onExit() {
    holdMix = false;
    pointerDown = false;
    toolPress = 0;
  }

  return {
    id: 'paint_palette',
    name: '治愈调色盘',
    dark: false,
    get hint() { return M().hint; },
    init, onExit, resize, onDown, onMove, onUp, onHold, update, draw, renderUI, onAction,
  };
})();
