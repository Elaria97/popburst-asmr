/* 玩法 1 · 超仿真脆皮捏捏 V5（14 款实拍图 × 12×12 立体褶皱物理 + 真实变宽粘稠拉丝 + 动态收缩 OPP 袋）
 * 核心仿真突破：
 * 1. 12×12 高密软体网格 + 实时单元格压缩比法线光影（揉成一团/捏褶处自动渲染真实 3D 暗槽折痕与饱满反光脊！）
 * 2. 真实粘稠拉丝（Tapered Viscous Strands）：根部宽阔平滑过渡、中段拉细悬链线、表层亮白反光线 + 蛛网细丝 + 拉断回弹小液珠
 *    —— 不仅烤年糕/芭乐能拉出超长奶白芝士丝，所有爆浆捏捏爆浆后拖拽也能拉出粘稠糖浆/蛋黄拉丝！
 * 3. 揉成一团时透明 OPP 包装袋同步产生斜向拉扯皱褶与贴合阴影，袋内果酱融合成厚重流动浆池！
 * 4. 面包深凹慢回弹（4.5s）+ 曲奇/贝果 24 边圆形轮廓真实掰断成 14 块可拖拽碎片！
 */
const ToySquishy = (() => {
  const MODELS = [
    // --- 高人气「冰晶脆壳」与「手作薄蜡脆壳」新品（4 款！）---
    { id: 'sq_icegem', name: '冰晶琥珀糖', phys: 'burst', shellFx: 'ice', fillFx: 'jelly', tag: '冰晶碎裂',
      shard: '#C8F4FF', jamA: 'rgba(130, 232, 255, 0.72)', jamB: 'rgba(218, 160, 255, 0.80)',
      strandA: 'rgba(182, 240, 255, 0.84)', strandB: 'rgba(255, 255, 255, 0.96)',
      jamName: '冰晶碎裂!', bagLabel: '冰晶琥珀糖脆壳',
      hint: '捏碎霜白糖晶外壳触发冰晶裂纹与钻石星芒，拉出清透晶冻拉丝！' },
    { id: 'sq_macaron', name: '冰晶马卡龙', phys: 'burst', shellFx: 'ice', fillFx: 'cream', tag: '硬脆霜壳',
      shard: '#FFE3EC', jamA: 'rgba(255, 212, 224, 0.92)', jamB: 'rgba(244, 178, 198, 0.94)',
      strandA: 'rgba(255, 238, 244, 0.92)', strandB: 'rgba(255, 255, 255, 0.96)',
      jamName: '冰壳咔嚓!', bagLabel: '冰晶马卡龙脆片',
      hint: '硬脆冰晶霜壳代表：响亮咔嚓碎壳，内馅绵实奶油不稀烂！' },
    { id: 'sq_boba', name: '黑糖珍珠捏', phys: 'burst', shellFx: 'wax', fillFx: 'boba', tag: '掐珍珠爆',
      shard: '#8D5524', jamA: 'rgba(164, 92, 34, 0.88)', jamB: 'rgba(72, 34, 12, 0.94)',
      strandA: 'rgba(148, 82, 28, 0.86)', strandB: 'rgba(244, 216, 178, 0.92)',
      jamName: '珍珠啵噗!', bagLabel: '黑糖珍珠捏',
      hint: '薄蜡壳一捏咔嚓起皮，内藏 Q 弹黑糖珍珠颗粒沙沙捏爆 + 焦糖拉丝！' },
    { id: 'sq_taro', name: '芋泥奶酪球', phys: 'burst', shellFx: 'wax', fillFx: 'paste', tag: '绵密芋泥',
      shard: '#D8B4E2', jamA: 'rgba(202, 168, 220, 0.94)', jamB: 'rgba(154, 114, 178, 0.95)',
      strandA: 'rgba(228, 206, 238, 0.94)', strandB: 'rgba(255, 250, 255, 0.96)',
      jamName: '绵密芋泥!', bagLabel: '手作芋泥奶酪脆球',
      hint: '三颗薄蜡脆皮芋泥球：脆壳碎成白蜡片，揉出厚实绵密哑光芋泥拉丝！' },

    // --- 实拍手作脆皮爆浆类 ---
    { id: 'sq_duckegg', name: '流油咸鸭蛋', phys: 'burst', shellFx: 'wax', fillFx: 'oil', tag: '红心流油',
      shard: '#FF9E44', jamA: 'rgba(244, 108, 18, 0.90)', jamB: 'rgba(196, 44, 6, 0.94)',
      strandA: 'rgba(255, 146, 36, 0.88)', strandB: 'rgba(255, 224, 150, 0.92)',
      jamName: '咸蛋流油!', bagLabel: '手作流油咸鸭蛋',
      hint: '手作凹凸蜡壳咸鸭蛋！捏碎蜡皮爆出浓稠红心咸蛋油并可拉丝！' },
    { id: 'sq_friedegg', name: '流心荷包蛋', phys: 'burst', shellFx: 'wax', fillFx: 'oil', tag: '太阳流心',
      shard: '#FFD447', jamA: 'rgba(255, 188, 22, 0.90)', jamB: 'rgba(226, 118, 10, 0.94)',
      strandA: 'rgba(255, 206, 56, 0.88)', strandB: 'rgba(255, 246, 200, 0.92)',
      jamName: '蛋黄流心!', bagLabel: '爆浆焦边荷包蛋',
      hint: '焦脆波浪蛋边 + 薄蜡壳！戳破流心蛋黄爆出金黄蛋液并拉丝！' },
    { id: 'sq_orange', name: '爆汁砂糖橘', phys: 'burst', shellFx: 'wax', fillFx: 'juice', tag: '柑橘爆汁',
      shard: '#FFA93A', jamA: 'rgba(255, 148, 24, 0.84)', jamB: 'rgba(224, 86, 10, 0.90)',
      strandA: 'rgba(255, 172, 64, 0.84)', strandB: 'rgba(255, 236, 188, 0.90)',
      jamName: '橘汁四溅!', bagLabel: '糖霜脆皮砂糖橘',
      hint: '真橘络 + 微泡糖蜡壳！捏爆饱满橘瓣爆出清透酸甜橘汁！' },
    { id: 'sq_corn', name: '爆浆糯玉米', phys: 'burst', shellFx: 'wax', fillFx: 'cream', tag: '网红新款',
      shard: '#FFE066', jamA: 'rgba(255, 224, 96, 0.92)', jamB: 'rgba(238, 172, 28, 0.95)',
      strandA: 'rgba(255, 232, 130, 0.90)', strandB: 'rgba(255, 252, 224, 0.95)',
      jamName: '玉米奶浆!', bagLabel: '爆浆糯玉米脆捏',
      hint: '咔嚓碎脆皮爆出浓稠玉米奶浆，拖拽拉出香甜玉米奶丝！' },
    { id: 'sq_flower', name: '冰晶山茶花', phys: 'burst', shellFx: 'ice', fillFx: 'jelly', tag: '冰晶捏花',
      shard: '#FFD6E6', jamA: 'rgba(255, 168, 200, 0.78)', jamB: 'rgba(226, 92, 142, 0.88)',
      strandA: 'rgba(255, 184, 212, 0.86)', strandB: 'rgba(255, 242, 248, 0.96)',
      jamName: '冰晶花蜜!', bagLabel: '冰晶霜糖山茶花',
      hint: '裹满霜白冰糖结晶的手作山茶花！捏碎冰晶壳爆出晶莹玫瑰花蜜！' },
    { id: 'sq_grape', name: '爆汁青提', phys: 'burst', shellFx: 'wax', fillFx: 'juice', tag: '咔嚓爆汁',
      shard: '#8BE872', jamA: 'rgba(138, 232, 102, 0.84)', jamB: 'rgba(54, 168, 48, 0.90)',
      strandA: 'rgba(146, 236, 118, 0.84)', strandB: 'rgba(236, 255, 226, 0.92)',
      jamName: '青提爆汁!', bagLabel: '脆皮爆汁青提',
      hint: '捏爆 8 颗脆皮青提，翠绿青提果胶满袋爆流拉丝！' },
    { id: 'sq_blueberry', name: '爆浆蓝莓', phys: 'burst', shellFx: 'wax', fillFx: 'juice', tag: '紫浆爆棚',
      shard: '#9A88F2', jamA: 'rgba(128, 48, 184, 0.88)', jamB: 'rgba(64, 16, 108, 0.94)',
      strandA: 'rgba(142, 72, 204, 0.88)', strandB: 'rgba(232, 202, 255, 0.90)',
      jamName: '爆浆啦!', bagLabel: '爆浆脆皮蓝莓',
      hint: '狂捏狂揉爆出超量紫蓝莓果酱！往外拉扯出粘稠果酱拉丝！' },
    { id: 'sq_yolk', name: '流心蛋黄酥', phys: 'burst', shellFx: 'wax', fillFx: 'oil', tag: '金沙流心',
      shard: '#F5B041', jamA: 'rgba(255, 180, 20, 0.92)', jamB: 'rgba(226, 104, 8, 0.95)',
      strandA: 'rgba(255, 192, 48, 0.90)', strandB: 'rgba(255, 240, 185, 0.94)',
      jamName: '金沙流心!', bagLabel: '流心脆皮蛋黄酥',
      hint: '按碎芝麻脆皮爆出滚烫金沙流心，拉丝揉团超解压！' },
    { id: 'sq_hawthorn', name: '冰糖雪球', phys: 'burst', shellFx: 'ice', fillFx: 'jelly', tag: '冰糖咔嚓',
      shard: '#FFE0E6', jamA: 'rgba(238, 42, 74, 0.84)', jamB: 'rgba(168, 14, 42, 0.92)',
      strandA: 'rgba(244, 72, 102, 0.88)', strandB: 'rgba(255, 214, 222, 0.94)',
      jamName: '冰糖咔嚓!', bagLabel: '冰糖雪球脆捏',
      hint: '捏碎冰糖雪霜脆壳飞溅冰晶碎屑，拉出浓稠酸甜红山楂糖丝！' },

    // --- 软糯拉丝类（2 款）---
    { id: 'sq_mochi', name: '芝士烤年糕', phys: 'mochi', tag: '超长拉丝',
      shard: '#D97706', strandA: 'rgba(255, 240, 200, 0.96)', strandB: 'rgba(255, 255, 255, 0.98)',
      strandShadow: 'rgba(150, 88, 24, 0.34)',
      bagLabel: '拉丝芝士烤年糕',
      hint: '按住往任意方向拉扯！拉出超真实芝士年糕拉丝，也能揉成褶皱年糕团！' },
    { id: 'sq_guava', name: '奶油芭乐', phys: 'mochi', tag: '软糯拉丝',
      shard: '#DB2777', strandA: 'rgba(255, 196, 216, 0.96)', strandB: 'rgba(255, 250, 252, 0.98)',
      strandShadow: 'rgba(168, 48, 92, 0.30)',
      bagLabel: '奶油芭乐拉丝捏',
      hint: '粉嫩奶油软糯拉丝：按住拉出绵密奶霜拉丝，或揉搓成 Q 弹立体软团！' },

    // --- 松软凹陷慢回弹类（1 款）---
    { id: 'sq_bread', name: '蜂蜜小面包', phys: 'bread', tag: '凹陷回弹',
      shard: '#E6B26A', dentCol: 'rgba(122, 66, 20, 0.45)',
      bagLabel: '蜂蜜黄油小面包',
      hint: '手指用力按压留下深深凹陷指印，看松软面包慢慢鼓起回弹！' },

    // --- 酥脆断开类（2 款，带锯齿不均匀真实断口与 3D 多层夹心/面包气孔截面）---
    { id: 'sq_cookie', name: '酥脆曲奇饼干', phys: 'cookie', tag: '咔嚓掰断',
      crumbA: '#D4944E', crumbB: '#5B341D', edgeCol: '#C98A46', innerCol: '#E8BC7C', innerDark: '#7C4A22',
      bagLabel: '黄油巧克力曲奇',
      hint: '轻点或划过饼干「咔嚓」掰出不均匀锯齿断口！可反复掰碎并拖拽每块饼干！' },
    { id: 'sq_bagel', name: '巧克力脆贝果', phys: 'cookie', tag: '多层掰块',
      crumbA: '#5A321F', crumbB: '#EED4B7', edgeCol: '#3D1D10', innerCol: '#D4A574', innerDark: '#8A5630',
      bagLabel: '脆皮巧克力贝果',
      hint: '外脆巧克力壳 + 蓬松气孔贝果芯！划过掰出不均匀层次断口，掉满脆屑！' },
  ];

  const G = 10; // 10x10 高密软体网格（200 纹理三角形 + 实时 3D 折叠光影！）
  let W = 390, H = 540, cx = 195, cy = 270;
  let modelIdx = 0;
  let bagged = true;
  let imgs = {};
  let mesh = [], boxW = 240, boxH = 240, cellRestArea = 1;

  let nodes = [], cracks = [], jams = [], bagSmears = [], shards = [];
  let coreStreams = [], coreGrains = [], bagBobas = []; // 中心内馅漫流 + 袋内堆积可揉动黑糖珍珠！
  let cellDmg = [], mashChunks = [], mixSwirls = [], mashLevel = 0; // 真实揉碎分离实拍碎块 + 内馅外皮混合漩涡！
  let dents = [];
  let strands = [];   // 真实变宽悬链线拉丝 { ax, ay, tx, ty, wRoot, wMid, wTip, sag, seed, alpha, snapped }
  let snapDrops = []; // 拉丝崩断后弹回飞溅的小奶滴/糖浆珠
  let crumpled = false, crumpleLevel = 0, stretchAmt = 0;

  let pieces = [], crumbs = [], dragPiece = null, swipePts = [];
  let glazeAnim = 0, press = null;
  let touches = new Map();     // 多指/双手同步触控表 id -> { id, x, y, px, py, sx, sy, moved, dragPiece, swipePts }
  let touchRipples = [];       // 双手/多指触控软光波纹反馈
  let prevTwoDist = 0, twoHandPullAcc = 0, twoHandCd = 0;
  let autoTwoHand = null;      // 桌面/单手玩家点「👐双手」按钮时的对称双手挤捏动画！
  let mirrorTwoHand = false;   // 开启后鼠标/单指点击也自动镜像出左右双手对称捏点击！
  let host = null;

  const M = () => MODELS[modelIdx];

  function loadImg(id) {
    if (imgs[id]) return imgs[id];
    const meta = (typeof SQUISHY_META !== 'undefined' && SQUISHY_META[id]) || null;
    if (!meta) return null;
    const im = new Image();
    im.src = meta.src;
    imgs[id] = im;
    return im;
  }

  function resetAllState() {
    crumpled = false; crumpleLevel = 0; stretchAmt = 0;
    cracks = []; jams = []; bagSmears = []; shards = [];
    coreStreams = []; coreGrains = []; bagBobas = [];
    mashChunks = []; mixSwirls = []; mashLevel = 0;
    cellDmg = Array.from({ length: G }, () => new Float32Array(G));
    dents = []; strands = []; snapDrops = []; crumbs = [];
    dragPiece = null; swipePts = [];
    touches.clear(); touchRipples = [];
    prevTwoDist = 0; twoHandPullAcc = 0; twoHandCd = 0; autoTwoHand = null; press = null;

    const m = M();
    nodes = [];
    if (m.phys === 'burst') {
      const cols = 4, rows = 6;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const u = 0.14 + (c / (cols - 1)) * 0.72 + (Math.random() - 0.5) * 0.04;
          const v = 0.12 + (r / (rows - 1)) * 0.76 + (Math.random() - 0.5) * 0.04;
          nodes.push({ u, v, cracked: false, burst: false });
        }
      }
    }

    const circPoly = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      circPoly.push([0.5 + Math.cos(a) * 0.485, 0.5 + Math.sin(a) * 0.485, false]);
    }
    pieces = [{ poly: circPoly, ox: 0, oy: 0, rot: 0, vx: 0, vy: 0, vr: 0, seed: Math.random() * 100 }];
  }

  function buildMesh() {
    loadImg(M().id);
    const meta = (typeof SQUISHY_META !== 'undefined' && SQUISHY_META[M().id]) || { w: 1, h: 1 };
    const ar = meta.h / meta.w;
    const maxW = Math.min(W * 0.70, 272);
    const maxH = Math.min(H * 0.57, 300);
    if (maxW * ar <= maxH) { boxW = maxW; boxH = maxW * ar; }
    else { boxH = maxH; boxW = maxH / ar; }
    cellRestArea = (boxW / G) * (boxH / G);

    mesh = [];
    for (let r = 0; r <= G; r++) {
      const row = [];
      for (let c = 0; c <= G; c++) {
        const u = c / G, v = r / G;
        row.push({
          u, v,
          rx: cx + (u - 0.5) * boxW,
          ry: cy + (v - 0.5) * boxH,
          dx: 0, dy: 0, restDx: 0, restDy: 0, vx: 0, vy: 0,
        });
      }
      mesh.push(row);
    }
    resetAllState();
  }

  function uvToScreen(u, v) {
    if (!mesh.length) return [cx, cy];
    const gx = Math.max(0, Math.min(G - 0.001, u * G));
    const gy = Math.max(0, Math.min(G - 0.001, v * G));
    const c = Math.floor(gx), r = Math.floor(gy);
    const tx = gx - c, ty = gy - r;
    const p00 = mesh[r][c], p10 = mesh[r][c + 1], p01 = mesh[r + 1][c], p11 = mesh[r + 1][c + 1];
    const x = (p00.rx + p00.dx) * (1 - tx) * (1 - ty) + (p10.rx + p10.dx) * tx * (1 - ty)
            + (p01.rx + p01.dx) * (1 - tx) * ty + (p11.rx + p11.dx) * tx * ty;
    const y = (p00.ry + p00.dy) * (1 - tx) * (1 - ty) + (p10.ry + p10.dy) * tx * (1 - ty)
            + (p01.ry + p01.dy) * (1 - tx) * ty + (p11.ry + p11.dy) * tx * ty;
    return [x, y];
  }

  function screenToUv(x, y) {
    return [
      Math.max(0.06, Math.min(0.94, (x - (cx - boxW / 2)) / boxW)),
      Math.max(0.06, Math.min(0.94, (y - (cy - boxH / 2)) / boxH)),
    ];
  }

  // ---------- 超自然半透明食物本色拉丝生成器（烤年糕/芭乐具备厚实弹性芝士奶霜拉丝桥！）----------
  function updateViscousStrands(anchorX, anchorY, tipX, tipY, count = 4) {
    const isMochi = M().phys === 'mochi';
    const dist = Math.hypot(tipX - anchorX, tipY - anchorY);
    if (dist < (isMochi ? 16 : 42)) { strands = []; return; }
    const ang = Math.atan2(tipY - anchorY, tipX - anchorX);
    const perp = ang + Math.PI / 2;
    const tension = Math.min(1, dist / (isMochi ? 170 : 195));
    const nStrands = Math.min(isMochi ? 6 : 4, Math.max(2, isMochi ? count + 2 : count));
    const next = [];
    for (let k = 0; k < nStrands; k++) {
      const f = nStrands === 1 ? 0 : (k / (nStrands - 1)) - 0.5;
      const spreadRoot = (isMochi ? 46 : 34) * (1 - tension * 0.20);
      const spreadTip = (isMochi ? 22 : 14) * (1 - tension * 0.30);
      const ax = anchorX + Math.cos(perp) * f * spreadRoot + Math.cos(ang) * 6;
      const ay = anchorY + Math.sin(perp) * f * spreadRoot + Math.sin(ang) * 6;
      const tx = tipX + Math.cos(perp) * f * spreadTip;
      const ty = tipY + Math.sin(perp) * f * spreadTip;
      const isMain = Math.abs(f) < 0.32;
      const thinFactor = Math.max(isMochi ? 0.34 : 0.18, 1 - tension * (isMochi ? 0.56 : 0.78));
      next.push({
        ax, ay, tx, ty,
        wRoot: (isMochi ? (isMain ? 20 : 11) : (isMain ? 10.5 : 5.5)) * (0.82 + 0.18 * (1 - Math.abs(f))),
        wMid: (isMochi ? (isMain ? 8.5 : 3.8) : (isMain ? 2.4 : 1.0)) * thinFactor,
        wTip: (isMochi ? (isMain ? 12 : 6.2) : (isMain ? 5.5 : 2.8)) * (0.75 + 0.25 * thinFactor),
        sag: (isMochi ? 6 : 8) + tension * 16 + Math.sin(k * 2.3) * 6,
        alpha: isMochi ? (isMain ? 0.92 : 0.74) : Math.max(0.24, (isMain ? 0.56 : 0.38) * (1 - tension * 0.25)),
        beadT: 0.32 + (k * 0.19) % 0.45,
      });
    }
    strands = next;

    if (dist > 155 && Math.random() < 0.14) {
      const mx = (anchorX + tipX) * 0.5 + (Math.random() - 0.5) * 20;
      const my = (anchorY + tipY) * 0.5 + (Math.random() - 0.5) * 20;
      for (let d = 0; d < 2; d++) {
        snapDrops.push({
          x: mx, y: my,
          vx: (Math.random() - 0.5) * 3.5, vy: -1.2 - Math.random() * 2.2,
          r: 2.0 + Math.random() * 2.4, life: 1,
        });
      }
    }
  }

  // ---------- 真实流体/拉丝渲染（无假白线、无生硬硬边：纯本色半透明流体桥 + 微弱侧缘高光）----------
  function drawViscousStrand(ctx, s, colBody, _colSpec, colShadow) {
    const mx = (s.ax + s.tx) * 0.5;
    const my = (s.ay + s.ty) * 0.5 + s.sag;
    const ang = Math.atan2(s.ty - s.ay, s.tx - s.ax);
    const nx = -Math.sin(ang), ny = Math.cos(ang);

    ctx.save();
    ctx.globalAlpha = s.alpha;

    const traceWeb = (ox, oy, scale = 1) => {
      ctx.beginPath();
      ctx.moveTo(s.ax + nx * s.wRoot * scale + ox, s.ay + ny * s.wRoot * scale + oy);
      ctx.quadraticCurveTo(mx + nx * s.wMid * scale + ox, my + ny * s.wMid * scale + oy, s.tx + nx * s.wTip * scale + ox, s.ty + ny * s.wTip * scale + oy);
      ctx.lineTo(s.tx - nx * s.wTip * scale + ox, s.ty - ny * s.wTip * scale + oy);
      ctx.quadraticCurveTo(mx - nx * s.wMid * scale + ox, my - ny * s.wMid * scale + oy, s.ax - nx * s.wRoot * scale + ox, s.ay - ny * s.wRoot * scale + oy);
      ctx.closePath();
    };

    // 1. 极淡暖色柔影（紧贴底面，拒绝生硬描边）
    traceWeb(1.2, 3.2, 1.04);
    ctx.fillStyle = colShadow || 'rgba(92, 48, 20, 0.09)';
    ctx.fill();

    // 2. 纯本色半透明粘稠流体丝（两头自然渐隐融入，中段微透不泛白！）
    traceWeb(0, 0, 1);
    const rg = ctx.createLinearGradient(s.ax, s.ay, s.tx, s.ty);
    rg.addColorStop(0, 'rgba(255,245,230,0)');
    rg.addColorStop(0.22, colBody);
    rg.addColorStop(0.50, colBody);
    rg.addColorStop(0.78, colBody);
    rg.addColorStop(1, 'rgba(255,245,230,0)');
    ctx.fillStyle = rg;
    ctx.fill();

    // 3. 仅在较粗主丝上缘加极细一层 0.55px 暖光反光，绝不画亮白线！
    if (s.wMid > 1.0) {
      ctx.strokeStyle = 'rgba(255, 250, 236, 0.26)';
      ctx.lineWidth = 0.65;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.ax + nx * s.wRoot * 0.35, s.ay + ny * s.wRoot * 0.35);
      ctx.quadraticCurveTo(mx + nx * s.wMid * 0.35, my + ny * s.wMid * 0.35, s.tx + nx * s.wTip * 0.35, s.ty + ny * s.wTip * 0.35);
      ctx.stroke();
    }

    // 4. 丝膜中段凝聚的一颗极小同色液珠（真实流体毛细收颈感）
    const t = s.beadT || 0.46;
    const bx = (1 - t) * (1 - t) * s.ax + 2 * (1 - t) * t * mx + t * t * s.tx;
    const by = (1 - t) * (1 - t) * s.ay + 2 * (1 - t) * t * my + t * t * s.ty;
    ctx.fillStyle = colBody;
    ctx.beginPath(); ctx.ellipse(bx, by, Math.max(1.5, s.wMid * 1.25), Math.max(1.0, s.wMid * 0.8), ang, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // ---------- 中心内馅裂开漫流引擎（咸鸭蛋黄流油散沙 / 荷包蛋流心 / 橘汁 / 黑糖 / 芋泥自然从中心散出！）----------
  function spawnCoreSpill(originX, originY, dirX = 0, dirY = 0, big = false) {
    const m = M();
    const fill = m.fillFx || 'juice';
    // 以食物真实核心（如咸鸭蛋/荷包蛋中心蛋黄）为源头向外蜿蜒漫流！
    const [coreX, coreY] = uvToScreen(m.id === 'sq_friedegg' ? 0.54 : 0.50, m.id === 'sq_duckegg' ? 0.46 : 0.50);
    const sx = (fill === 'oil' || m.id === 'sq_friedegg') ? (coreX * 0.65 + originX * 0.35) : originX;
    const sy = (fill === 'oil' || m.id === 'sq_friedegg') ? (coreY * 0.65 + originY * 0.35) : originY;

    const nStreams = big ? 4 : 2;
    const baseAng = (Math.hypot(dirX, dirY) > 2) ? Math.atan2(dirY, dirX) : Math.atan2(originY - coreY, originX - coreX);
    for (let i = 0; i < nStreams; i++) {
      const ang = baseAng + (i - (nStreams - 1) * 0.5) * 1.05 + (Math.random() - 0.5) * 0.75;
      const dist = (big ? 42 : 24) + Math.random() * 44;
      const ex = sx + Math.cos(ang) * dist;
      const ey = sy + Math.sin(ang) * dist + (fill === 'oil' ? 10 : 3);
      coreStreams.push({
        sx, sy, ex, ey,
        rx: (big ? 24 : 15) + Math.random() * 18,
        ry: (big ? 14 : 9) + Math.random() * 11,
        rot: ang,
        seed: Math.random() * 20,
        prog: 0.12,
        speed: fill === 'paste' || fill === 'cream' ? 1.1 : fill === 'oil' ? 1.6 : 2.2,
        colA: m.jamA, colB: m.jamB,
        matte: fill === 'paste' || fill === 'cream',
      });
    }
    if (coreStreams.length > 44) coreStreams.splice(0, coreStreams.length - 44);

    // 咸鸭蛋黄/蛋黄酥起沙碎蛋黄粒、砂糖橘果粒、芋泥颗粒随漫流自然散开！
    const grainN = fill === 'oil' ? (big ? 22 : 11) : (big ? 10 : 5);
    for (let k = 0; k < grainN; k++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * (big ? 3.8 : 2.2);
      let gCol = m.shard;
      if (m.id === 'sq_duckegg' || m.id === 'sq_yolk') gCol = k % 3 === 0 ? '#D44A06' : k % 2 === 0 ? '#F28B18' : '#FFB833';
      else if (m.id === 'sq_friedegg') gCol = k % 2 === 0 ? '#FFAE00' : '#FFE066';
      else if (m.id === 'sq_taro') gCol = k % 2 === 0 ? '#9D75B8' : '#EFE2F8';
      coreGrains.push({
        x: sx + (Math.random() - 0.5) * 24,
        y: sy + (Math.random() - 0.5) * 24,
        vx: Math.cos(a) * spd + dirX * 0.10,
        vy: Math.sin(a) * spd + dirY * 0.10,
        sz: (fill === 'oil' ? 1.8 : 2.0) + Math.random() * 3.0,
        rot: Math.random() * 6,
        col: gCol,
        alpha: 0.72 + Math.random() * 0.25,
      });
    }
    if (coreGrains.length > 260) coreGrains.splice(0, coreGrains.length - 260);
  }

  // ---------- 黑糖珍珠奶茶专属：袋内大量持久化黑糖珍珠 + 少量向外飞溅动效珍珠 ----------
  function spawnBagBobas(ox, oy, insideCnt = 6, flyCnt = 3) {
    for (let i = 0; i < insideCnt; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 4.4;
      bagBobas.push({
        x: ox + (Math.random() - 0.5) * 26,
        y: oy + (Math.random() - 0.5) * 26,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 1.2,
        r: 6.2 + Math.random() * 2.8,
        gloss: 0.72 + Math.random() * 0.25,
      });
    }
    if (bagBobas.length > 56) bagBobas.splice(0, bagBobas.length - 56);
    for (let k = 0; k < flyCnt; k++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 4.2 + Math.random() * 6.2;
      shards.push({
        x: ox, y: oy,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 3.0,
        rot: 0, vr: 0,
        sz: 5.5 + Math.random() * 2.5,
        col: '#24120A', kind: 'boba', life: 1.5,
      });
    }
  }

  function spawnJamBlob(x, y, vx = 0, vy = 0, big = false) {
    const bw = bagged ? boxW + 46 : boxW * 1.24;
    const bh = bagged ? boxH + 52 : boxH * 1.18;
    const clampedX = Math.max(cx - bw * 0.44, Math.min(cx + bw * 0.44, x));
    const clampedY = Math.max(cy - bh * 0.44, Math.min(cy + bh * 0.44, y));
    jams.push({
      x: clampedX, y: clampedY,
      vx: vx * 0.16 + (Math.random() - 0.5) * 2.2,
      vy: vy * 0.16 + (Math.random() - 0.5) * 2.2,
      r: big ? 24 : 15,
      targetR: (big ? 38 : 24) + Math.random() * 18,
      ax: 0.78 + Math.random() * 0.48,
      ay: 0.72 + Math.random() * 0.42,
      rot: Math.random() * Math.PI,
      seed: Math.random() * 18,
    });
    if (jams.length > 48) jams.shift();
    if (bagged && bagSmears.length < 36) {
      bagSmears.push({
        x: clampedX + (Math.random() - 0.5) * 28,
        y: clampedY + (Math.random() - 0.5) * 28,
        rx: 18 + Math.random() * 26,
        ry: 12 + Math.random() * 18,
        rot: Math.random() * Math.PI,
        alpha: 0.28 + Math.random() * 0.18,
      });
    }
  }

  // ---------- 真实立体「揉成一团」（多褶皱扭曲聚拢 + 3D 暗槽阴影 + 袋壁收紧）----------
  // ---------- 捏捏揉碎分离实拍碎块 + 内馅与外皮漩涡混合引擎 ----------
  function spawnMashChunkAtCell(r, c, vx, vy) {
    if (mashChunks.length >= 64) mashChunks.shift();
    const m = M();
    const p00 = mesh[r][c], p11 = mesh[r + 1][c + 1];
    const x = (p00.rx + p00.dx + p11.rx + p11.dx) * 0.5;
    const y = (p00.ry + p00.dy + p11.ry + p11.dy) * 0.5;
    const u = (c + 0.5) / G, v = (r + 0.5) / G;
    const rad = Math.max(13, (Math.max(boxW, boxH) / G) * (0.68 + Math.random() * 0.42));
    const verts = [];
    const N = 7;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
      const rr = rad * (0.68 + Math.random() * 0.44);
      verts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    const ang = Math.random() * Math.PI * 2;
    mashChunks.push({
      x, y,
      vx: vx * 0.34 + Math.cos(ang) * (1.2 + Math.random() * 2.6),
      vy: vy * 0.34 + Math.sin(ang) * (1.2 + Math.random() * 2.6),
      rot: (Math.random() - 0.5) * 0.5,
      vr: (Math.random() - 0.5) * 0.14,
      u, v, rad, verts,
      coated: 0.25 + Math.random() * 0.35, // 碎块被内馅包裹浸润的混合程度
      squash: 1,
      colTint: m.jamA,
    });
  }

  function spawnMixSwirl(x, y, vx, vy, big = false) {
    const m = M();
    const ang = Math.hypot(vx, vy) > 1.5 ? Math.atan2(vy, vx) : Math.random() * Math.PI * 2;
    mixSwirls.push({
      x: x + (Math.random() - 0.5) * 20,
      y: y + (Math.random() - 0.5) * 20,
      vx: vx * 0.28 + (Math.random() - 0.5) * 1.4,
      vy: vy * 0.28 + (Math.random() - 0.5) * 1.4,
      len: (big ? 44 : 26) + Math.random() * 30,
      wid: (big ? 16 : 9) + Math.random() * 10,
      rot: ang,
      vr: (Math.random() - 0.5) * 0.06,
      bend: (Math.random() - 0.5) * 28,
      colA: Math.random() < 0.55 ? m.jamA : m.jamB,
      colB: m.shard || m.jamA,
      alpha: 0.55 + Math.random() * 0.30,
    });
    if (mixSwirls.length > 52) mixSwirls.shift();
  }

  function mashAt(px, py, vx, vy, power = 1) {
    const m = M();
    if (m.phys !== 'burst' || !mesh.length || !cellDmg.length) return 0;
    const rad = 64 * power;
    let newlyBroken = 0;
    let brokenTotal = 0;
    for (let r = 0; r < G; r++) {
      for (let c = 0; c < G; c++) {
        // 仅破坏靠近捏捏实体中心椭圆内的网格，避免空白边角刷空碎块
        const nu = (c + 0.5) / G - 0.5, nv = (r + 0.5) / G - 0.5;
        if (nu * nu + nv * nv > 0.22) continue;
        if (cellDmg[r][c] >= 1) { brokenTotal++; continue; }
        const p00 = mesh[r][c], p11 = mesh[r + 1][c + 1];
        const mx = (p00.rx + p00.dx + p11.rx + p11.dx) * 0.5;
        const my = (p00.ry + p00.dy + p11.ry + p11.dy) * 0.5;
        const d = Math.hypot(mx - px, my - py);
        if (d < rad) {
          const add = (1 - d / rad) * (0.48 * power);
          cellDmg[r][c] = Math.min(1, cellDmg[r][c] + add);
          if (cellDmg[r][c] >= 1) {
            newlyBroken++;
            brokenTotal++;
            spawnMashChunkAtCell(r, c, vx, vy);
          }
        }
      }
    }
    if (newlyBroken > 0) {
      spawnMixSwirl(px, py, vx, vy, newlyBroken >= 2);
      // 顺带从碎块缝隙挤出更多起沙颗粒/果肉微粒
      spawnCoreSpill(px, py, vx, vy, newlyBroken >= 2);
    }
    mashLevel = Math.min(1, Math.max(mashLevel, brokenTotal / 48));
    return newlyBroken;
  }

  function crumpleIntoBall() {
    const m = M();
    if (m.phys === 'bread') {
      for (let r = 0; r <= G; r++) {
        for (let c = 0; c <= G; c++) {
          const p = mesh[r][c];
          const ox = p.rx - cx, oy = p.ry - cy;
          p.restDx = -ox * 0.26;
          p.restDy = -oy * 0.42;
          p.vx += (Math.random() - 0.5) * 3; p.vy += 5;
        }
      }
      for (let i = 0; i < 4; i++) {
        const ang = (Math.random() - 0.5) * 0.9;
        dents.push({
          u: 0.24 + Math.random() * 0.52,
          v: 0.26 + Math.random() * 0.48,
          rx: 26 + Math.random() * 10,
          ry: 20 + Math.random() * 8,
          rot: ang,
          seed: Math.random() * 20,
          depth: 1,
          hold: 2.1,
          life: 1,
        });
      }
      ASMR.breadSqueeze(1.25, 0);
      host.addScore(10, cx, cy - 28, '压扁慢回弹~', '#D98A3C');
      host.triggerSurprise && host.triggerSurprise('squishy', cx, cy - 24, { chance: 0.16 });
      host.toast('整块小面包被压扁啦，看着它慢慢松软鼓起 🥐');
      host.refreshUI();
      return;
    }

    crumpled = true;
    crumpleLevel = Math.min(1, crumpleLevel + 0.55);
    // 强力螺旋拧团 + 有机波浪褶皱，真正捏成一只紧皱的软团！
    const twist = (Math.random() < 0.5 ? 1 : -1) * (0.72 + crumpleLevel * 0.45);
    const lobePhase = Math.random() * Math.PI * 2;
    for (let r = 0; r <= G; r++) {
      for (let c = 0; c <= G; c++) {
        const p = mesh[r][c];
        const ox = p.rx - cx, oy = p.ry - cy;
        const dist = Math.hypot(ox, oy);
        const normD = dist / (Math.max(boxW, boxH) * 0.5 + 1);
        const ang = Math.atan2(oy, ox) + twist * (1.15 - normD * 0.65);
        // 3D 手掌抓握的 4-5 道掌指凹陷波浪
        const pinchWave = 0.42 + Math.sin(ang * 4 + lobePhase) * 0.13 + Math.cos(normD * 6 + r) * 0.06;
        const targetDist = dist * Math.max(0.24, pinchWave);
        const tx = Math.cos(ang) * targetDist;
        const ty = Math.sin(ang) * targetDist;
        p.restDx = tx - ox;
        p.restDy = ty - oy;
        p.vx += (p.restDx - p.dx) * 0.36;
        p.vy += (p.restDy - p.dy) * 0.36;
      }
    }

    if (m.phys === 'burst') {
      for (const n of nodes) {
        if (!n.cracked) {
          n.cracked = true;
          const ang = Math.random() * Math.PI * 2, len = 0.14;
          cracks.push({ u0: n.u, v0: n.v, u1: n.u + Math.cos(ang) * len * 0.5, v1: n.v + Math.sin(ang) * len * 0.5, u2: n.u + Math.cos(ang + 0.3) * len, v2: n.v + Math.sin(ang + 0.3) * len });
        }
        n.burst = true;
      }
      // 真正把捏捏揉碎：大量实拍网格碎裂分离 + 浓稠内馅漩涡充分混合！
      for (let r = 0; r < G; r++) {
        for (let c = 0; c < G; c++) {
          const nu = (c + 0.5) / G - 0.5, nv = (r + 0.5) / G - 0.5;
          if (nu * nu + nv * nv <= 0.21 && cellDmg[r][c] < 1 && Math.random() < 0.72) {
            cellDmg[r][c] = 1;
            const a = Math.atan2(nv, nu);
            spawnMashChunkAtCell(r, c, Math.cos(a) * 4.5, Math.sin(a) * 4.5);
          }
        }
      }
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        spawnMixSwirl(cx + Math.cos(a) * (16 + Math.random() * 54), cy + Math.sin(a) * (16 + Math.random() * 54), -Math.sin(a) * 5, Math.cos(a) * 5, true);
      }
      mashLevel = Math.min(1, Math.max(mashLevel + 0.45, 0.72));
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        spawnJamBlob(cx + Math.cos(a) * (24 + Math.random() * 52), cy + Math.sin(a) * (24 + Math.random() * 56), Math.cos(a) * 5.2, Math.sin(a) * 5.2, true);
      }
      if (m.fillFx === 'boba') {
        spawnBagBobas(cx, cy, 16, 8);
      }
      // 揉碎后在碎块与塑料袋内壁之间拉出几根黏连糖浆丝！
      const a0 = Math.random() * Math.PI * 2;
      updateViscousStrands(cx, cy, cx + Math.cos(a0) * 95, cy + Math.sin(a0) * 85, 5);
      ASMR.squishySound(m.id, 'burst', 0);
      ASMR.squishyKnead(m.id, 16, 0);
      if (bagged) ASMR.bagCrinkle(1.2, 0);
      host.burst(cx, cy, m.shard, 18, { wet: m.fillFx !== 'paste' && m.fillFx !== 'cream' });
      host.addScore(18, cx, cy - 30, '揉碎混合爆浆!', m.shard);
      host.triggerSurprise && host.triggerSurprise('squishy', cx, cy - 26, { chance: 0.22 });
      host.shake(4.8);
    } else if (m.phys === 'mochi') {
      ASMR.mochiStretch(6, 0); ASMR.squish(1.15, 0);
      if (bagged) ASMR.bagCrinkle(1.0, 0);
      host.addScore(12, cx, cy - 26, '揉成褶皱年糕团!', '#E07A5F');
      host.triggerSurprise && host.triggerSurprise('squishy', cx, cy - 24, { chance: 0.18 });
      host.shake(2.8);
    }
    host.refreshUI();
  }

  // ---------- 饼干/贝果不均匀锯齿层次劈裂算法（共享咬合锯齿断口 + 标记真实断裂边！）----------
  function polyArea(poly) {
    let a = 0;
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length];
      a += x1 * y2 - x2 * y1;
    }
    return Math.abs(a) * 0.5;
  }
  function polyCenter(poly) {
    let sx = 0, sy = 0;
    for (const [x, y] of poly) { sx += x; sy += y; }
    return [sx / poly.length, sy / poly.length];
  }
  function splitPolyJagged(poly, px, py, nx, ny) {
    const pos = [], neg = [];
    const hits = [];
    for (let i = 0; i < poly.length; i++) {
      const A = poly[i], B = poly[(i + 1) % poly.length];
      const da = (A[0] - px) * nx + (A[1] - py) * ny;
      const db = (B[0] - px) * nx + (B[1] - py) * ny;
      if (da >= 0) pos.push([A[0], A[1], !!A[2]]);
      else neg.push([A[0], A[1], !!A[2]]);
      if ((da >= 0 && db < 0) || (da < 0 && db >= 0)) {
        const t = da / (da - db);
        const ix = A[0] + (B[0] - A[0]) * t;
        const iy = A[1] + (B[1] - A[1]) * t;
        const entry = { x: ix, y: iy, dir: da >= 0 ? 'pos2neg' : 'neg2pos' };
        hits.push(entry);
        pos.push([ix, iy, da >= 0 ? true : !!A[2]]);
        neg.push([ix, iy, da < 0 ? true : !!A[2]]);
      }
    }
    if (hits.length !== 2) return [pos, neg];

    // 在两个交点之间生成不均匀锯齿有机断口（8-10 段不等距凹凸咬合，告别直线机器切割感！）
    const h0 = hits[0], h1 = hits[1];
    const segLen = Math.hypot(h1.x - h0.x, h1.y - h0.y);
    const steps = Math.max(5, Math.min(10, Math.round(segLen * 18)));
    const amp = Math.min(0.044, Math.max(0.014, segLen * 0.085));
    const phase = Math.random() * Math.PI * 2;
    const teeth = [];
    for (let k = 1; k < steps; k++) {
      const frac = k / steps;
      const envelope = Math.sin(frac * Math.PI);
      const jitter = (Math.sin(k * 2.7 + phase) * 0.55 + (Math.random() - 0.5) * 1.15) * amp * envelope;
      const along = frac + (Math.random() - 0.5) * (0.45 / steps);
      teeth.push([
        h0.x + (h1.x - h0.x) * along + nx * jitter,
        h0.y + (h1.y - h0.y) * along + ny * jitter,
        true,
      ]);
    }

    // 分别把锯齿序列（及其镜像反转）插入 pos 与 neg 两个多边形对应交点之间，确保两半严丝合缝互锁！
    const insertTeeth = (arr, startHit, seq) => {
      const idx = arr.findIndex(pt => Math.abs(pt[0] - startHit.x) < 1e-5 && Math.abs(pt[1] - startHit.y) < 1e-5);
      if (idx < 0) return arr;
      const out = arr.slice();
      out[idx] = [out[idx][0], out[idx][1], true];
      out.splice(idx + 1, 0, ...seq.map(p => [p[0], p[1], true]));
      return out;
    };
    const posOut = h0.dir === 'pos2neg'
      ? insertTeeth(pos, h0, teeth)
      : insertTeeth(pos, h1, teeth.slice().reverse());
    const negOut = h0.dir === 'neg2pos'
      ? insertTeeth(neg, h0, teeth)
      : insertTeeth(neg, h1, teeth.slice().reverse());
    return [posOut, negOut];
  }
  function snapCookiePiece(pieceIdx, screenX, screenY, angle = null) {
    if (pieces.length >= 14) {
      host.toast('已经掰成满屏酥脆小块啦！点「换新块」再来 🍪');
      ASMR.cookieSnap(0.8, 0);
      return;
    }
    const p = pieces[pieceIdx];
    if (!p || polyArea(p.poly) < 0.025) return;
    const [cu, cv] = polyCenter(p.poly);
    const a = angle !== null ? angle : (Math.random() * Math.PI);
    const nx = -Math.sin(a), ny = Math.cos(a);
    const [left, right] = splitPolyJagged(p.poly, cu, cv, nx, ny);
    if (left.length < 3 || right.length < 3 || polyArea(left) < 0.01 || polyArea(right) < 0.01) return;

    const kick = 3.4 + Math.random() * 2.2;
    pieces.splice(pieceIdx, 1,
      { poly: left, ox: p.ox + nx * 6, oy: p.oy + ny * 6, rot: p.rot, vx: nx * kick, vy: ny * kick - 0.6, vr: (Math.random() - 0.5) * 0.05, seed: Math.random() * 100 },
      { poly: right, ox: p.ox - nx * 6, oy: p.oy - ny * 6, rot: p.rot, vx: -nx * kick, vy: -ny * kick - 0.6, vr: (Math.random() - 0.5) * 0.05, seed: Math.random() * 100 }
    );
    const m = M();
    const sx = screenX || (cx + p.ox + (cu - 0.5) * boxW);
    const sy = screenY || (cy + p.oy + (cv - 0.5) * boxH);
    for (let k = 0; k < 18; k++) {
      const ca = Math.random() * Math.PI * 2, spd = 1.6 + Math.random() * 5.2;
      crumbs.push({ x: sx + (Math.random() - 0.5) * 32, y: sy + (Math.random() - 0.5) * 32, vx: Math.cos(ca) * spd, vy: Math.sin(ca) * spd - 2.2, sz: 2.5 + Math.random() * 5.5, col: k % 3 === 0 ? m.crumbB : m.crumbA, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 1 });
    }
    const pan = Math.max(-0.7, Math.min(0.7, (sx - cx) / (W * 0.45)));
    ASMR.cookieSnap(1.1, pan);
    host.addScore(8, sx, sy - 24, '咔嚓掰断!', m.crumbA);
    host.shake(3.8);
    host.refreshUI();
  }
  function findPieceAt(x, y) {
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      const [cu, cv] = polyCenter(p.poly);
      const px = cx + p.ox + (cu - 0.5) * boxW, py = cy + p.oy + (cv - 0.5) * boxH;
      const rad = Math.sqrt(polyArea(p.poly)) * Math.max(boxW, boxH) * 0.68;
      if (Math.hypot(x - px, y - py) <= Math.max(38, rad)) return i;
    }
    return -1;
  }

  // ---------- 软体网格施力 + 实时跟手粘稠拉丝（支持单指 & 双手同步施力） ----------
  function applyForce(px, py, vx, vy, isDown, refTouch = null) {
    const m = M();
    const pan = Math.max(-0.7, Math.min(0.7, (px - cx) / (W * 0.45)));
    const spd = Math.hypot(vx, vy);
    const activeT = refTouch || press;

    if (m.phys === 'bread') {
      const radius = 92;
      for (let r = 0; r <= G; r++) for (let c = 0; c <= G; c++) {
        const p = mesh[r][c], sx = p.rx + p.dx, sy = p.ry + p.dy;
        const d = Math.hypot(sx - px, sy - py);
        if (d < radius && d > 1) {
          // 更柔和真实的中心内收凹陷，带动真实面包表皮纹理向指腹聚拢起微褶
          const f = Math.pow(1 - d / radius, 1.65), pullIn = -f * 9.8;
          p.restDx += ((sx - px) / d) * pullIn * 0.26;
          p.restDy += ((sy - py) / d) * pullIn * 0.26;
          p.vx += ((sx - px) / d) * pullIn * 0.44;
          p.vy += ((sy - py) / d) * pullIn * 0.44;
        }
      }
      if (isDown || spd > 8) {
        const [rawU, rawV] = screenToUv(px, py);
        // 约束指印落在面包松软内域，不溢出到面包外沿空白处
        const u = Math.max(0.14, Math.min(0.86, rawU));
        const v = Math.max(0.18, Math.min(0.82, rawV));
        // 避免同一指尖连滑堆出过密黑斑：若与已有指印很近则加深复用而非重叠画多个圆
        const near = dents.find(dn => Math.hypot(dn.u - u, dn.v - v) < 0.085);
        if (near) {
          near.life = 1;
          near.hold = 1.85;
          near.rx = Math.min(34, (near.rx || 24) + 1.8);
          near.ry = Math.min(25, (near.ry || 18) + 1.4);
        } else {
          // 真实指腹椭圆形：随手指按压位置带一点自然倾斜角
          const baseRot = (u - 0.5) * 0.55 + (Math.random() - 0.5) * 0.35;
          const rx = 22 + Math.random() * 7;
          const ry = rx * (0.72 + Math.random() * 0.14);
          dents.push({ u, v, rx, ry, rot: baseRot, seed: Math.random() * 20, depth: 1, hold: 1.8, life: 1 });
          if (dents.length > 14) dents.shift();
        }
        ASMR.breadSqueeze(0.95, pan);
        if (isDown) host.addScore(3, px, py - 18, '松软凹陷~', '#D98A3C');
        host.refreshUI();
      }
      return;
    }

    const isMochi = m.phys === 'mochi';
    const radius = isMochi ? 192 : 136;
    const pullGain = isMochi ? 1.95 : 0.92;
    const plasticGain = isMochi ? 0.64 : 0.24;

    for (let r = 0; r <= G; r++) for (let c = 0; c <= G; c++) {
      const p = mesh[r][c], sx = p.rx + p.dx, sy = p.ry + p.dy;
      const d = Math.hypot(sx - px, sy - py);
      if (d < radius) {
        const f = Math.pow(1 - d / radius, isMochi ? 1.15 : 1.42);
        if (spd > (isMochi ? 0.5 : 1.2)) {
          p.vx += vx * f * pullGain; p.vy += vy * f * pullGain;
          p.restDx = Math.max(-148, Math.min(148, p.restDx + vx * f * plasticGain));
          p.restDy = Math.max(-148, Math.min(148, p.restDy + vy * f * plasticGain));
        } else {
          const ang = Math.atan2(sy - py, sx - px);
          p.vx += Math.cos(ang) * f * 8.5; p.vy += Math.sin(ang) * f * 8.5;
        }
      }
    }

    // 推动袋内爆浆、揉碎实拍碎块与漩涡混合内馅！
    if (m.phys === 'burst') {
      if (jams.length) {
        for (const j of jams) {
          const d = Math.hypot(j.x - px, j.y - py);
          if (d < 96) {
            const f = 1 - d / 96;
            j.vx += vx * f * 0.44 + (j.x - px) * 0.04 * f;
            j.vy += vy * f * 0.44 + (j.y - py) * 0.04 * f;
          }
        }
      }
      if (mashChunks.length) {
        for (const ch of mashChunks) {
          const d = Math.hypot(ch.x - px, ch.y - py);
          if (d < 92) {
            const f = 1 - d / 92;
            ch.vx += vx * f * 0.56 + (ch.x - px) * 0.03 * f;
            ch.vy += vy * f * 0.56 + (ch.y - py) * 0.03 * f;
            ch.vr += ((vx - vy) * 0.008) * f;
            ch.coated = Math.min(0.88, ch.coated + f * 0.045);
            ch.squash = Math.max(0.76, ch.squash - f * 0.14);
          }
        }
      }
      if (mixSwirls.length) {
        for (const sw of mixSwirls) {
          const d = Math.hypot(sw.x - px, sw.y - py);
          if (d < 104) {
            const f = 1 - d / 104;
            sw.vx += vx * f * 0.42;
            sw.vy += vy * f * 0.42;
            sw.vr += (vx * 0.004) * f;
            sw.bend = Math.max(-44, Math.min(44, sw.bend + (vx - vy) * 0.14 * f));
          }
        }
      }
      if (bagBobas.length) {
        for (const bp of bagBobas) {
          const d = Math.hypot(bp.x - px, bp.y - py);
          if (d < 84) {
            const f = 1 - d / 84;
            bp.vx += vx * f * 0.52 + (bp.x - px) * 0.08 * f;
            bp.vy += vy * f * 0.52 + (bp.y - py) * 0.08 * f;
          }
        }
      }
      if (activeT && touches.size < 2 && Math.hypot(px - activeT.sx, py - activeT.sy) > 58) {
        updateViscousStrands(activeT.sx, activeT.sy, px, py, 3);
      }
      if (spd > 5) ASMR.jamSlosh(Math.min(1, spd / 16), pan);
    }

    // 烤年糕 / 芭乐：低阈值跟手大幅拉长形变 + 清晰粘稠拉丝 + 高对比深色飘字！
    if (isMochi && activeT) {
      if (touches.size < 2) {
        const pullDx = px - activeT.sx, pullDy = py - activeT.sy;
        const pullDist = Math.hypot(pullDx, pullDy);
        const nextStretch = Math.min(100, Math.round((pullDist / (boxW * 0.52)) * 100));
        if (Math.abs(nextStretch - stretchAmt) >= 3) { stretchAmt = nextStretch; host.refreshUI(); }
        if (pullDist > 16) {
          // 沿拖拽方向施加真实弹性椭球拉长与垂直腰部微收窄（泊松比形变），视觉与延展百分比完全一致！
          const ux = pullDx / pullDist, uy = pullDy / pullDist;
          const perpX = -uy, perpY = ux;
          const elong = Math.min(1, pullDist / (boxW * 0.55));
          for (let r = 0; r <= G; r++) for (let c = 0; c <= G; c++) {
            const p = mesh[r][c];
            const ox = p.rx - cx, oy = p.ry - cy;
            const along = ox * ux + oy * uy;
            const across = ox * perpX + oy * perpY;
            if (along > -boxW * 0.15) {
              const targetDx = ux * (along * 0.42 + 24) * elong - perpX * across * 0.24 * elong;
              const targetDy = uy * (along * 0.42 + 24) * elong - perpY * across * 0.24 * elong;
              p.restDx = p.restDx * 0.82 + Math.max(-145, Math.min(145, targetDx)) * 0.18;
              p.restDy = p.restDy * 0.82 + Math.max(-145, Math.min(145, targetDy)) * 0.18;
            }
          }
          updateViscousStrands(cx + ux * 10, cy + uy * 10, px, py, 4);
          if (spd > 2) ASMR.mochiStretch(spd, pan);
        }
      }
      if (isDown) host.addScore(3, px, py - 18, '糯叽叽拉丝!', m.id === 'sq_guava' ? '#BE185D' : '#C2410C');
    }

    if (bagged && spd > 5) ASMR.bagCrinkle(Math.min(1, spd / 22), pan);
    if (spd > 5 && m.phys === 'burst') ASMR.squish(Math.min(0.85, spd / 22), pan);
  }

  function interactBurstAt(px, py, vx, vy, isDown) {
    if (M().phys !== 'burst') return;
    const pan = Math.max(-0.7, Math.min(0.7, (px - cx) / (W * 0.45)));
    let cracked = 0, bursted = 0;
    for (const n of nodes) {
      const [nx, ny] = uvToScreen(n.u, n.v);
      if (Math.hypot(nx - px, ny - py) > (isDown ? 56 : 44)) continue;
      if (!n.cracked) {
        n.cracked = true; cracked++;
        const isIce = M().shellFx === 'ice';
        const branches = isIce ? (3 + Math.floor(Math.random() * 2)) : (2 + Math.floor(Math.random() * 2));
        for (let b = 0; b < branches; b++) {
          const ang = (b / branches) * Math.PI * 2 + (Math.random() - 0.5) * 0.65;
          const len = (isIce ? 0.095 : 0.07) + Math.random() * 0.075;
          cracks.push({
            u0: n.u, v0: n.v,
            u1: n.u + Math.cos(ang + 0.22) * len * 0.52, v1: n.v + Math.sin(ang + 0.22) * len * 0.52,
            u2: n.u + Math.cos(ang) * len, v2: n.v + Math.sin(ang) * len,
            ice: isIce,
            node: n,
            alpha: 1,
          });
        }
        spawnCoreSpill(nx, ny, vx, vy, false); // 一裂开立刻有中心红油/流心/果汁顺着裂缝渗出！
        if (M().fillFx === 'boba') spawnBagBobas(nx, ny, 3, 1); // 珍珠奶茶一裂壳立刻滑出几颗珍珠！
        const shCnt = isIce ? 7 : 5;
        for (let k = 0; k < shCnt; k++) {
          const a = Math.random() * Math.PI * 2, spd = (isIce ? 3.0 : 2.2) + Math.random() * 5.0;
          shards.push({
            x: nx, y: ny, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 2.4,
            rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.28,
            sz: (isIce ? 4.5 : 5.0) + Math.random() * 5.5,
            col: isIce ? (k % 2 === 0 ? 'rgba(235, 252, 255, 0.92)' : M().shard) : 'rgba(255, 252, 246, 0.86)',
            kind: isIce ? 'ice' : 'wax',
            life: 1,
          });
        }
      } else if (!n.burst) {
        n.burst = true; bursted++;
        const fillFx = M().fillFx || 'juice';
        spawnCoreSpill(nx, ny, vx, vy, true); // 爆开瞬间中心蛋黄/流心/内馅大股蜿蜒漫流散出！
        if (fillFx === 'cream') {
          // 冰晶马卡龙/玉米：厚实奶油泥不稀水，加飞溅冰晶碎屑！
          spawnJamBlob(nx, ny, vx * 0.4, vy * 0.4, false);
        } else if (fillFx === 'paste') {
          // 芋泥奶酪球：绵密哑光厚重芋泥团
          spawnJamBlob(nx, ny, vx * 0.35, vy * 0.35, true);
        } else {
          spawnJamBlob(nx, ny, vx, vy, true);
          spawnJamBlob(nx + (Math.random() - 0.5) * 26, ny + (Math.random() - 0.5) * 26, vx, vy, false);
        }
        if (fillFx === 'boba') {
          // 黑糖珍珠奶茶：袋内涌出大量 Q 弹黑糖珍珠堆积翻滚 + 少量撒出袋外做爆裂动效！
          spawnBagBobas(nx, ny, 6, 4);
        }
        // 爆裂瞬间同步开始揉碎分离实拍碎块 + 流出混合内馅！
        mashAt(nx, ny, vx, vy, 0.85);
        ASMR.squishySound(M().id, 'burst', pan);
        host.burst(nx, ny, M().shard, 10, { wet: fillFx !== 'cream' && fillFx !== 'paste' });
      }
    }
    if (cracked === 0 && bursted === 0 && (isDown || Math.hypot(vx, vy) > 6)) {
      const crackedRatio = nodes.filter(n => n.cracked).length / (nodes.length || 1);
      if (crackedRatio >= 0.35) {
        const broke = mashAt(px, py, vx, vy, isDown ? 1.15 : 0.72);
        if (broke > 0 || Math.random() < (isDown ? 0.85 : 0.42)) {
          spawnMixSwirl(px, py, vx, vy, isDown);
          if (Math.random() < 0.45) spawnJamBlob(px, py, vx, vy, isDown);
          ASMR.squishyKnead(M().id, Math.hypot(vx, vy) + (isDown ? 8 : 0), pan);
          if (broke > 0) {
            host.addScore(4, px, py - 20, mashLevel > 0.65 ? '彻底揉碎混匀!' : '揉碎出馅!', M().shard);
            host.refreshUI();
          }
        }
      }
    }
    if (cracked > 0) {
      ASMR.squishySound(M().id, 'crack', pan);
      host.addScore(cracked * 3, px, py - 14, '咔嚓!', M().shard);
      host.triggerSurprise && host.triggerSurprise('squishy', px, py - 20, { chance: 0.12 });
      host.shake(Math.min(4.5, 1.5 + cracked));
      host.refreshUI();
    }
    if (bursted > 0) {
      host.addScore(bursted * 6, px, py - 24, M().jamName, M().shard);
      host.triggerSurprise && host.triggerSurprise('squishy', px, py - 24, { chance: 0.18 });
      host.shake(3.4);
      host.refreshUI();
    }
  }

  function drawTexturedTri(ctx, im, x0, y0, x1, y1, x2, y2, u0, v0, u1, v1, u2, v2) {
    const mx = (x0 + x1 + x2) / 3, my = (y0 + y1 + y2) / 3;
    const exp = (x, y) => { const d = Math.hypot(x - mx, y - my) || 1; return [x + ((x - mx) / d) * 1.15, y + ((y - my) / d) * 1.15]; };
    const [ex0, ey0] = exp(x0, y0), [ex1, ey1] = exp(x1, y1), [ex2, ey2] = exp(x2, y2);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(ex0, ey0); ctx.lineTo(ex1, ey1); ctx.lineTo(ex2, ey2); ctx.closePath(); ctx.clip();
    const du1 = u1 - u0, dv1 = v1 - v0, du2 = u2 - u0, dv2 = v2 - v0;
    const det = du1 * dv2 - du2 * dv1;
    if (Math.abs(det) > 0.0001) {
      const a = ((x1 - x0) * dv2 - (x2 - x0) * dv1) / det;
      const b = ((y1 - y0) * dv2 - (y2 - y0) * dv1) / det;
      const c = ((x2 - x0) * du1 - (x1 - x0) * du2) / det;
      const d = ((y2 - y0) * du1 - (y1 - y0) * du2) / det;
      const e = x0 - a * u0 - c * v0;
      const f = y0 - b * u0 - d * v0;
      ctx.transform(a, b, c, d, e, f);
      ctx.drawImage(im, 0, 0);
    }
    ctx.restore();
  }

  // ---------- 双手对称挤捏/拉扯物理引擎（真实 2+ 指同屏捏爆、对挤、对扯拉丝 + 快捷双手捏！）----------
  function applyTwoHandPinch(x1, y1, x2, y2, dDist) {
    const m = M();
    const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5;
    const dx = x2 - x1, dy = y2 - y1;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist, uy = dy / dist;   // 双手连线方向
    const px = -uy, py = ux;                // 垂直鼓胀方向（体积守恒）
    const isSqueeze = dDist < -1.1;
    const isStretch = dDist > 1.3;

    if (m.phys !== 'cookie' && mesh.length && (isSqueeze || isStretch)) {
      const strength = Math.min(16, Math.abs(dDist) * 0.68);
      const sign = isSqueeze ? -1 : 1; // -1 向中心挤瘪，+1 向两侧拉长
      for (let r = 0; r <= G; r++) {
        for (let c = 0; c <= G; c++) {
          const p = mesh[r][c];
          const sx = p.rx + p.dx, sy = p.ry + p.dy;
          const rx = sx - mx, ry = sy - my;
          const along = rx * ux + ry * uy;
          const perp = rx * px + ry * py;
          const norm = Math.hypot(rx, ry) / (Math.max(boxW, boxH) * 0.78 + 1);
          const w = Math.max(0, 1 - norm * 0.65);
          const ax = (ux * (along / (dist * 0.5 + 24)) * sign * strength - px * (perp / (dist * 0.5 + 34)) * sign * strength * 0.42) * w;
          const ay = (uy * (along / (dist * 0.5 + 24)) * sign * strength - py * (perp / (dist * 0.5 + 34)) * sign * strength * 0.42) * w;
          p.vx += ax * 0.95; p.vy += ay * 0.95;
          p.restDx = Math.max(-135, Math.min(135, p.restDx + ax * (m.phys === 'mochi' ? 0.36 : 0.24)));
          p.restDy = Math.max(-135, Math.min(135, p.restDy + ay * (m.phys === 'mochi' ? 0.36 : 0.24)));
        }
      }

      if (isSqueeze && twoHandCd <= 0) {
        twoHandCd = 0.14;
        if (m.phys === 'bread') {
          const [u, v] = screenToUv(mx, my);
          dents.push({ u, v, r: 34, depth: 1, hold: 1.8, life: 1 });
          if (dents.length > 18) dents.shift();
          ASMR.breadSqueeze(1.15, -0.35);
          ASMR.breadSqueeze(1.05, 0.35);
          host.addScore(5, mx, my - 24, '双手软挤~', '#D98A3C');
        } else {
          interactBurstAt(mx, my, -ux * 6, -uy * 6, true);
          if (m.phys === 'burst') {
            spawnCoreSpill(mx, my, px * 6, py * 6, false);
            if (m.fillFx === 'boba') spawnBagBobas(mx, my, 4, 2);
            ASMR.squishySound(m.id, 'crack', -0.45);
            ASMR.squishySound(m.id, 'burst', 0.45);
          } else {
            ASMR.mochiStretch(10, -0.35);
          }
          if (bagged) ASMR.bagCrinkle(1.05, 0);
          host.shake(3.8);
          host.addScore(6, mx, my - 26, '双手挤爆!', m.shard || '#FF5C85');
        }
        touchRipples.push({ x: mx, y: my, r: 10, maxR: 56, life: 1, dual: true });
      } else if (isStretch) {
        // 双手向外扯开：在左手与右手之间直接拉出超仿真食物本色柔韧拉丝！
        if (dist > 56 && (m.phys === 'mochi' || m.phys === 'burst')) {
          updateViscousStrands(x1, y1, x2, y2, 4);
          if (m.phys === 'mochi') {
            const nextStretch = Math.min(100, Math.round(((dist - 40) / (boxW * 0.85)) * 100));
            if (Math.abs(nextStretch - stretchAmt) >= 4) { stretchAmt = nextStretch; host.refreshUI(); }
          }
          if (twoHandCd <= 0) {
            twoHandCd = 0.22;
            ASMR.mochiStretch(Math.min(14, Math.abs(dDist) * 1.4), 0);
            host.addScore(4, mx, my - 22, '双手拉丝!', m.id === 'sq_guava' ? '#BE185D' : (m.id === 'sq_mochi' ? '#C2410C' : (m.shard || '#D97757')));
          }
        }
      }
    }
  }

  function triggerAutoTwoHand() {
    const m = M();
    if (m.phys === 'cookie') {
      let best = 0, bestA = -1;
      pieces.forEach((p, i) => { const a = polyArea(p.poly); if (a > bestA) { bestA = a; best = i; } });
      snapCookiePiece(best, cx, cy, 0);
      touchRipples.push({ x: cx - 52, y: cy, r: 8, maxR: 42, life: 1, dual: true });
      touchRipples.push({ x: cx + 52, y: cy, r: 8, maxR: 42, life: 1, dual: true });
      host.addScore(6, cx, cy - 30, '双手掰开!', m.shard);
      return;
    }
    autoTwoHand = { t: 0, dur: 0.42 };
    const lx = cx - boxW * 0.36, rx = cx + boxW * 0.36;
    touchRipples.push({ x: lx, y: cy, r: 8, maxR: 44, life: 1, dual: true });
    touchRipples.push({ x: rx, y: cy, r: 8, maxR: 44, life: 1, dual: true });
    applyForce(lx, cy, 14, 0, true);
    applyForce(rx, cy, -14, 0, true);
    interactBurstAt(lx, cy, 10, 0, true);
    interactBurstAt(rx, cy, -10, 0, true);
    applyTwoHandPinch(lx, cy, rx, cy, -18);
  }

  function renderUI() {
    const m = M();
    const pills = `<div class="sub-pills">${MODELS.map((x, i) => `<button class="pill ${i === modelIdx ? 'on' : ''}" data-act="model" data-v="${i}">${x.name}</button>`).join('')}</div>`;
    const thCls = mirrorTwoHand ? 'act-btn on' : 'act-btn';
    const modeTag = mirrorTwoHand ? '👐 双手对称已开启' : (bagged ? '🛍️ 袋装脆响' : '✨ 裸捏拉丝');
    if (m.phys === 'cookie') {
      return `${pills}<div class="sub-stat-bar"><span>酥脆掰块 <b>${pieces.length}</b> 块</span><span class="stat-hint">${mirrorTwoHand ? '👐 双手对称掰' : '点按或滑动掰碎'}</span></div><div class="sub-actions wide-grid cols-3"><button class="${thCls}" data-act="twohand">👐 双手掰</button><button class="act-btn" data-act="snap">💥 咔嚓</button><button class="act-btn primary-press" data-act="redip">✨ 换新</button></div>`;
    }
    if (m.phys === 'bread') {
      return `${pills}<div class="sub-stat-bar"><span>松软指印 <b>${dents.length}</b></span><span class="stat-hint">${modeTag}</span></div><div class="sub-actions wide-grid"><button class="${thCls}" data-act="twohand">👐 双手</button><button class="act-btn" data-act="crumple">✊ 压扁</button><button class="act-btn" data-act="bag">${bagged ? '🛍️ 拆袋' : '🛍️ 套袋'}</button><button class="act-btn primary-press" data-act="redip">✨ 复原</button></div>`;
    }
    if (m.phys === 'mochi') {
      return `${pills}<div class="sub-stat-bar"><span>拉丝延展 <b>${stretchAmt}%</b></span><span class="stat-hint">${modeTag}</span></div><div class="sub-actions wide-grid"><button class="${thCls}" data-act="twohand">👐 双手</button><button class="act-btn" data-act="crumple">✊ 揉团</button><button class="act-btn" data-act="bag">${bagged ? '🛍️ 拆袋' : '🛍️ 套袋'}</button><button class="act-btn primary-press" data-act="redip">✨ 复原</button></div>`;
    }
    const intact = nodes.filter(n => !n.cracked).length;
    const pct = Math.round((intact / (nodes.length || 1)) * 100);
    const statHtml = pct > 15
      ? `<span>脆皮完整 <b>${pct}%</b></span>`
      : `<span>揉碎混合 <b>${Math.round(mashLevel * 100)}%</b></span>`;
    return `${pills}<div class="sub-stat-bar">${statHtml}<span class="stat-hint">${modeTag}</span></div><div class="sub-actions wide-grid"><button class="${thCls}" data-act="twohand">👐 双手</button><button class="act-btn" data-act="crumple">✊ 揉碎</button><button class="act-btn" data-act="bag">${bagged ? '🛍️ 拆袋' : '🛍️ 套袋'}</button><button class="act-btn primary-press" data-act="redip">✨ 重裹</button></div>`;
  }

  function onAction(act, val) {
    if (act === 'model') {
      modelIdx = +val; bagged = M().phys !== 'cookie'; buildMesh(); glazeAnim = 1; ASMR.glazePour(0);
      host.setHint && host.setHint(M().hint); host.refreshUI();
    } else if (act === 'redip') {
      buildMesh(); glazeAnim = 1; ASMR.glazePour(0);
      host.toast(M().phys === 'cookie' ? `已换上全新完整「${M().name}」 🍪` : `已复原「${M().name}」并重裹脆皮 ✨`);
      host.refreshUI();
    } else if (act === 'bag') {
      bagged = !bagged; ASMR.bagCrinkle(1.2, 0);
      host.toast(bagged ? '套上透明捏捏袋 · 沙沙脆响' : '已拆袋 · 支持双指/双手揉捏拉丝');
      host.refreshUI();
    } else if (act === 'crumple') {
      crumpleIntoBall();
    } else if (act === 'twohand') {
      mirrorTwoHand = !mirrorTwoHand;
      if (mirrorTwoHand) {
        triggerAutoTwoHand();
        host.toast('👐 双手模式已开启 · 同步捏拉（手机随时双指）');
      } else {
        host.toast('已切回单指模式 · 手机仍支持双指齐捏');
      }
      host.refreshUI();
    } else if (act === 'snap') {
      let best = 0, bestA = -1;
      pieces.forEach((p, i) => { const a = polyArea(p.poly); if (a > bestA) { bestA = a; best = i; } });
      snapCookiePiece(best);
    }
  }

  function setModel(id) {
    const idx = MODELS.findIndex(m => m.id === id);
    if (idx >= 0) { modelIdx = idx; bagged = M().phys !== 'cookie'; buildMesh(); }
  }
  function resize(w, h) { W = w; H = h; cx = w / 2; cy = h * 0.49; buildMesh(); }

  function onMultiDown(id, x, y) {
    const isMirror = id === 'mirror';
    // 若真实第二根手指落下，自动清理之前的镜像虚拟手，交由真实双手独立操控
    if (!isMirror && touches.has('mirror')) { touches.delete('mirror'); }
    const m = M();
    const t = { id, x, y, px: x, py: y, sx: x, sy: y, moved: 0, dragPiece: null, swipePts: [[x, y]] };
    touches.set(id, t);
    press = t;
    touchRipples.push({ x, y, r: 8, maxR: touches.size >= 2 ? 46 : 36, life: 1, dual: touches.size >= 2 || mirrorTwoHand });

    if (!isMirror && mirrorTwoHand && touches.size === 1) {
      const mx = Math.max(24, Math.min(W - 24, 2 * cx - x));
      onMultiDown('mirror', mx, y);
    }

    if (m.phys === 'cookie') {
      const idx = findPieceAt(x, y);
      if (idx >= 0) t.dragPiece = { idx, ox0: pieces[idx].ox, oy0: pieces[idx].oy };
      if (touches.size === 2) {
        const [a, b] = [...touches.values()];
        prevTwoDist = Math.hypot(b.x - a.x, b.y - a.y);
        twoHandPullAcc = 0;
      }
      return;
    }

    if (Math.abs(x - cx) < boxW * 0.95 && Math.abs(y - cy) < boxH * 0.95) {
      applyForce(x, y, 0, 0, true, t);
      interactBurstAt(x, y, 0, 0, true);
    }

    // 双手/多指同时点按触发立体声双手齐捏爆破！
    if (touches.size >= 2) {
      const [a, b] = [...touches.values()];
      prevTwoDist = Math.hypot(b.x - a.x, b.y - a.y);
      twoHandPullAcc = 0;
      const mx = (a.x + b.x) * 0.5, my = (a.y + b.y) * 0.5;
      interactBurstAt(mx, my, 0, 0, true);
      applyTwoHandPinch(a.x, a.y, b.x, b.y, -10);
      host.addScore(5, mx, my - 30, '双手齐捏!', m.shard || '#FF5C85');
    }
  }

  function onMultiMove(id, x, y) {
    const isMirror = id === 'mirror';
    const t = touches.get(id);
    if (!t) return;
    if (!isMirror && touches.has('mirror')) {
      const mx = Math.max(24, Math.min(W - 24, 2 * cx - x));
      onMultiMove('mirror', mx, y);
    }
    const vx = x - t.px, vy = y - t.py;
    t.moved += Math.hypot(vx, vy);
    t.px = x; t.py = y; t.x = x; t.y = y;
    press = t;

    const m = M();
    if (m.phys === 'cookie') {
      t.swipePts.push([x, y]); if (t.swipePts.length > 14) t.swipePts.shift();
      if (touches.size >= 2) {
        const [a, b] = [...touches.values()];
        const curDist = Math.hypot(b.x - a.x, b.y - a.y);
        const dDist = curDist - prevTwoDist;
        prevTwoDist = curDist;
        if (dDist > 0) twoHandPullAcc += dDist;
        if (twoHandPullAcc > 36) {
          twoHandPullAcc = -999;
          const mx = (a.x + b.x) * 0.5, my = (a.y + b.y) * 0.5;
          const idx = findPieceAt(mx, my) >= 0 ? findPieceAt(mx, my) : (a.dragPiece ? a.dragPiece.idx : 0);
          if (pieces[idx]) {
            snapCookiePiece(idx, mx, my, Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2);
            touchRipples.push({ x: mx, y: my, r: 10, maxR: 54, life: 1, dual: true });
            if (touchRipples.length > 28) touchRipples.splice(0, touchRipples.length - 28);
            host.addScore(8, mx, my - 26, '双手掰开!', m.shard);
          }
          return;
        }
      }
      if (t.dragPiece && pieces.length > 1 && Math.hypot(vx, vy) < 18) {
        const p = pieces[t.dragPiece.idx];
        if (p) { p.ox += vx; p.oy += vy; p.vx = vx * 0.25; p.vy = vy * 0.25; }
      }
      return;
    }

    applyForce(x, y, vx, vy, false, t);
    if (Math.hypot(vx, vy) > 2.4) interactBurstAt(x, y, vx, vy, false);

    if (touches.size >= 2) {
      const [a, b] = [...touches.values()];
      const curDist = Math.hypot(b.x - a.x, b.y - a.y);
      if (prevTwoDist > 0) {
        const dDist = curDist - prevTwoDist;
        applyTwoHandPinch(a.x, a.y, b.x, b.y, dDist);
      }
      prevTwoDist = curDist;
    }
  }

  function onMultiUp(id) {
    const isMirror = id === 'mirror';
    if (!isMirror && touches.has('mirror')) { onMultiUp('mirror'); }
    const t = touches.get(id);
    if (t && M().phys === 'cookie') {
      const dx = t.x - t.sx, dy = t.y - t.sy, dist = Math.hypot(dx, dy);
      if (dist < 16) { const idx = findPieceAt(t.x, t.y); if (idx >= 0) snapCookiePiece(idx, t.x, t.y); }
      else if (dist > 34 && (pieces.length === 1 || !t.dragPiece)) {
        const mx = (t.sx + t.x) / 2, my = (t.sy + t.y) / 2, idx = findPieceAt(mx, my);
        if (idx >= 0) snapCookiePiece(idx, mx, my, Math.atan2(dy, dx));
      }
    }
    touches.delete(id);
    if (touches.size < 2) { prevTwoDist = 0; twoHandPullAcc = 0; }
    press = touches.size ? [...touches.values()][touches.size - 1] : null;
    if (!press && strands.length && M().phys === 'mochi') ASMR.mochiStretch(4, 0);
  }

  // 兼容旧单指调用入口
  function onDown(x, y) { onMultiDown(0, x, y); }
  function onMove(x, y) { onMultiMove(0, x, y); }
  function onUp() { onMultiUp(0); }

  function update(dt) {
    if (glazeAnim > 0) glazeAnim = Math.max(0, glazeAnim - dt * 2.0);
    if (twoHandCd > 0) twoHandCd = Math.max(0, twoHandCd - dt);
    for (let i = touchRipples.length - 1; i >= 0; i--) {
      const rp = touchRipples[i];
      rp.r += (rp.maxR - rp.r) * Math.min(1, dt * 11);
      rp.life -= dt * 2.4;
      if (rp.life <= 0) touchRipples.splice(i, 1);
    }
    if (autoTwoHand) {
      autoTwoHand.t += dt;
      const p = Math.min(1, autoTwoHand.t / autoTwoHand.dur);
      if (p < 0.55) {
        const span = boxW * (0.36 - p * 0.34);
        applyTwoHandPinch(cx - span, cy, cx + span, cy, -6.5);
      }
      if (p >= 1) autoTwoHand = null;
    }
    if (M().phys === 'cookie') {
      for (const p of pieces) {
        p.ox += p.vx; p.oy += p.vy; p.rot += p.vr;
        p.vx *= 0.88; p.vy *= 0.88; p.vr *= 0.88;
        p.ox = Math.max(-W * 0.38, Math.min(W * 0.38, p.ox));
        p.oy = Math.max(-H * 0.28, Math.min(H * 0.28, p.oy));
      }
      for (let i = crumbs.length - 1; i >= 0; i--) {
        const c = crumbs[i];
        c.x += c.vx; c.y += c.vy; c.vy += 0.24; c.vx *= 0.98; c.rot += c.vr; c.life -= dt * 0.9;
        if (c.life <= 0) crumbs.splice(i, 1);
      }
      return;
    }
    if (!mesh.length) return;
    const m = M();
    const k = m.phys === 'mochi' ? 0.032 : m.phys === 'bread' ? 0.032 : 0.048;
    const nbK = m.phys === 'mochi' ? 0.14 : 0.095;
    const damp = m.phys === 'bread' ? 0.86 : 0.82;
    const restDecay = m.phys === 'bread' ? Math.pow(0.55, dt) : (m.phys === 'mochi' ? Math.pow(0.955, dt) : (crumpled ? 0.9994 : Math.pow(0.88, dt)));

    for (let r = 0; r <= G; r++) for (let c = 0; c <= G; c++) {
      const p = mesh[r][c];
      p.restDx *= restDecay; p.restDy *= restDecay;
      let ax = -(p.dx - p.restDx) * k, ay = -(p.dy - p.restDy) * k;
      let cnt = 0, sx = 0, sy = 0;
      if (r > 0) { sx += mesh[r - 1][c].dx; sy += mesh[r - 1][c].dy; cnt++; }
      if (r < G) { sx += mesh[r + 1][c].dx; sy += mesh[r + 1][c].dy; cnt++; }
      if (c > 0) { sx += mesh[r][c - 1].dx; sy += mesh[r][c - 1].dy; cnt++; }
      if (c < G) { sx += mesh[r][c + 1].dx; sy += mesh[r][c + 1].dy; cnt++; }
      ax += (sx / cnt - p.dx) * nbK; ay += (sy / cnt - p.dy) * nbK;
      p.vx = (p.vx + ax) * damp; p.vy = (p.vy + ay) * damp;
      const cap = m.phys === 'mochi' ? 155 : 130;
      p.dx = Math.max(-cap, Math.min(cap, p.dx + p.vx));
      p.dy = Math.max(-cap, Math.min(cap, p.dy + p.vy));
    }

    const limX = bagged ? (boxW + 34) * 0.48 : boxW * 0.68;
    const limY = bagged ? (boxH + 40) * 0.48 : boxH * 0.62;
    for (const j of jams) {
      j.r += (j.targetR - j.r) * Math.min(1, dt * 6.5);
      j.x += j.vx; j.y += j.vy; j.vx *= 0.85; j.vy *= 0.85;
      if (j.x < cx - limX) { j.x = cx - limX; j.vx *= -0.35; }
      if (j.x > cx + limX) { j.x = cx + limX; j.vx *= -0.35; }
      if (j.y < cy - limY) { j.y = cy - limY; j.vy *= -0.35; }
      if (j.y > cy + limY) { j.y = cy + limY; j.vy *= -0.35; }
    }
    // 揉碎实拍碎块与漩涡混合内馅物理（袋内聚拢防散飞，拆袋后可自由摊揉！）
    for (const ch of mashChunks) {
      ch.x += ch.vx; ch.y += ch.vy; ch.rot += ch.vr;
      ch.vx *= 0.86; ch.vy *= 0.86; ch.vr *= 0.88;
      ch.squash += (1 - ch.squash) * Math.min(1, dt * 6);
      if (ch.x < cx - limX) { ch.x = cx - limX; ch.vx *= -0.4; }
      if (ch.x > cx + limX) { ch.x = cx + limX; ch.vx *= -0.4; }
      if (ch.y < cy - limY) { ch.y = cy - limY; ch.vy *= -0.4; }
      if (ch.y > cy + limY) { ch.y = cy + limY; ch.vy *= -0.4; }
    }
    for (const sw of mixSwirls) {
      sw.x += sw.vx; sw.y += sw.vy; sw.rot += sw.vr;
      sw.vx *= 0.84; sw.vy *= 0.84; sw.vr *= 0.86;
      if (sw.x < cx - limX) { sw.x = cx - limX; sw.vx *= -0.3; }
      if (sw.x > cx + limX) { sw.x = cx + limX; sw.vx *= -0.3; }
      if (sw.y < cy - limY) { sw.y = cy - limY; sw.vy *= -0.3; }
      if (sw.y > cy + limY) { sw.y = cy + limY; sw.vy *= -0.3; }
    }

    // 已爆开或揉成一团的部位，旧壳裂纹自然隐退剥落（绝不残留白蜘蛛网悬空！）
    for (let i = cracks.length - 1; i >= 0; i--) {
      const cr = cracks[i];
      const shouldFade = (cr.node && cr.node.burst) || crumpleLevel > 0.28;
      if (shouldFade) {
        cr.alpha = (cr.alpha ?? 1) - dt * 1.45;
        if (cr.alpha <= 0.02) cracks.splice(i, 1);
      }
    }

    for (const st of coreStreams) {
      if (st.prog < 1) st.prog = Math.min(1, st.prog + dt * st.speed);
    }
    for (const cg of coreGrains) {
      cg.x += cg.vx; cg.y += cg.vy; cg.vx *= 0.89; cg.vy *= 0.89;
      if (bagged) {
        cg.x = Math.max(cx - limX, Math.min(cx + limX, cg.x));
        cg.y = Math.max(cy - limY, Math.min(cy + limY, cg.y));
      }
    }
    // 袋内持久化黑糖珍珠物理：重力微沉、袋壁弹性碰撞、珍珠间互相挤开滚动（拆袋后自由撒满桌面！）
    if (bagBobas.length) {
      const bLimX = bagged ? limX - 6 : W * 0.46;
      const bLimY = bagged ? limY - 6 : H * 0.42;
      for (const bp of bagBobas) {
        bp.vy += 0.16;
        bp.x += bp.vx; bp.y += bp.vy;
        bp.vx *= 0.94; bp.vy *= 0.94;
        if (bp.x < cx - bLimX) { bp.x = cx - bLimX; bp.vx = Math.abs(bp.vx) * 0.55; }
        if (bp.x > cx + bLimX) { bp.x = cx + bLimX; bp.vx = -Math.abs(bp.vx) * 0.55; }
        if (bp.y < cy - bLimY) { bp.y = cy - bLimY; bp.vy = Math.abs(bp.vy) * 0.45; }
        if (bp.y > cy + bLimY) { bp.y = cy + bLimY; bp.vy = -Math.abs(bp.vy) * 0.42; bp.vx *= 0.92; }
      }
      for (let i = 0; i < bagBobas.length; i++) {
        const a = bagBobas[i];
        for (let j = i + 1; j < bagBobas.length; j++) {
          const b = bagBobas[j];
          const dx = b.x - a.x, dy = b.y - a.y, minD = a.r + b.r;
          const d2 = dx * dx + dy * dy;
          if (d2 < minD * minD && d2 > 0.01) {
            const d = Math.sqrt(d2), ov = (minD - d) * 0.42;
            const ux = dx / d, uy = dy / d;
            a.x -= ux * ov; a.y -= uy * ov; b.x += ux * ov; b.y += uy * ov;
          }
        }
      }
    }

    let dentRemoved = false;
    for (let i = dents.length - 1; i >= 0; i--) {
      const dn = dents[i];
      if (dn.hold > 0) dn.hold -= dt; else dn.life -= dt * 0.24;
      if (dn.life <= 0) { dents.splice(i, 1); dentRemoved = true; }
    }
    if (dentRemoved && m.phys === 'bread') host.refreshUI();

    if (!press && strands.length) {
      for (let i = strands.length - 1; i >= 0; i--) {
        const s = strands[i];
        s.tx += (s.ax - s.tx) * Math.min(1, dt * 2.6);
        s.ty += (s.ay - s.ty) * Math.min(1, dt * 2.6);
        s.alpha -= dt * (crumpled ? 0.35 : 1.15);
        if (s.alpha <= 0.02) strands.splice(i, 1);
      }
    }
    for (let i = snapDrops.length - 1; i >= 0; i--) {
      const d = snapDrops[i];
      d.x += d.vx; d.y += d.vy; d.vy += 0.22; d.life -= dt * 1.4;
      if (d.life <= 0) snapDrops.splice(i, 1);
    }
    for (let i = shards.length - 1; i >= 0; i--) {
      const s = shards[i];
      s.x += s.vx; s.y += s.vy; s.vy += 0.28; s.rot += s.vr; s.life -= dt * 1.3;
      if (s.life <= 0) shards.splice(i, 1);
    }
  }

  function drawCookieMode(ctx, m, im) {
    ctx.save();
    ctx.fillStyle = 'rgba(130, 95, 65, 0.12)';
    ctx.beginPath(); ctx.ellipse(cx, cy + 16, boxW * 0.72, boxH * 0.56, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath(); ctx.ellipse(cx, cy + 6, boxW * 0.68, boxH * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#EFE1D0'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();

    if (im && im.complete && im.naturalWidth > 0) {
      const isBagel = m.id === 'sq_bagel';
      const depth = isBagel ? 12 : 8;
      for (const p of pieces) {
        const [cu, cv] = polyCenter(p.poly);
        const px = cx + p.ox + (cu - 0.5) * boxW, py = cy + p.oy + (cv - 0.5) * boxH;
        const pts = p.poly.map(([u, v, frac]) => [(u - cu) * boxW, (v - cv) * boxH, !!frac]);
        ctx.save(); ctx.translate(px, py); ctx.rotate(p.rot);
        const buildPath = () => {
          ctx.beginPath();
          pts.forEach(([lx, ly], idx) => { if (idx === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly); });
          ctx.closePath();
        };

        // 1. 柔和盘面投影
        ctx.save(); ctx.translate(3, depth + 4); buildPath(); ctx.fillStyle = 'rgba(68, 38, 18, 0.22)'; ctx.fill(); ctx.restore();

        // 2. 真实 3D 分层断口截面墙（仅沿断裂锯齿边挤出：底层烘烤底壳 → 中层蓬松气孔面包/饼干芯 → 顶层浓厚巧克力脆壳！）
        if (pieces.length > 1) {
          for (let i = 0; i < pts.length; i++) {
            const A = pts[i], B = pts[(i + 1) % pts.length];
            if (!A[2]) continue; // 仅断裂边绘制立体分层剖面
            const segW = Math.hypot(B[0] - A[0], B[1] - A[1]);
            // (a) 底层深色底壳
            ctx.beginPath();
            ctx.moveTo(A[0], A[1] + depth * 0.65); ctx.lineTo(B[0], B[1] + depth * 0.65);
            ctx.lineTo(B[0], B[1] + depth); ctx.lineTo(A[0], A[1] + depth);
            ctx.closePath();
            ctx.fillStyle = m.edgeCol; ctx.fill();

            // (b) 中层蓬松多孔烘焙面包芯 / 曲奇芯（不均匀深浅明暗模拟手掰层次！）
            const lightFactor = 0.85 + Math.sin(i * 1.9 + (p.seed || 0)) * 0.15;
            ctx.beginPath();
            ctx.moveTo(A[0], A[1] + depth * 0.22); ctx.lineTo(B[0], B[1] + depth * 0.22);
            ctx.lineTo(B[0], B[1] + depth * 0.72); ctx.lineTo(A[0], A[1] + depth * 0.72);
            ctx.closePath();
            ctx.fillStyle = lightFactor > 0.86 ? (m.innerCol || '#DFB17B') : (m.innerDark || '#9E6838');
            ctx.fill();

            // (c) 面包气孔与碎巧克力夹心颗粒（断口立体微细节）
            const pores = Math.max(1, Math.floor(segW / 7));
            for (let k = 0; k < pores; k++) {
              const t = (k + 0.5) / pores;
              const mx = A[0] + (B[0] - A[0]) * t;
              const my = A[1] + (B[1] - A[1]) * t + depth * (0.38 + ((i + k) % 3) * 0.12);
              ctx.fillStyle = (i + k) % 3 === 0 ? 'rgba(65, 32, 14, 0.55)' : 'rgba(255, 240, 214, 0.45)';
              ctx.beginPath(); ctx.ellipse(mx, my, 1.8 + ((i + k) % 2), 1.1, 0, 0, Math.PI * 2); ctx.fill();
            }

            // (d) 顶部脆壳巧克力/糖霜折断面
            ctx.beginPath();
            ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]);
            ctx.lineTo(B[0], B[1] + depth * 0.28); ctx.lineTo(A[0], A[1] + depth * 0.28);
            ctx.closePath();
            ctx.fillStyle = isBagel ? '#3E1C0E' : '#B8783A'; ctx.fill();
          }
        }

        // 3. 顶面高清实拍贴图（裁切到锯齿不均匀轮廓内）
        ctx.save(); buildPath(); ctx.clip(); ctx.drawImage(im, -cu * boxW, -cv * boxH, boxW, boxH); ctx.restore();

        // 4. 锯齿断口顶沿的酥脆不规则高亮碎屑边（非均匀描边，更有手掰质感）
        if (pieces.length > 1) {
          ctx.lineCap = 'round';
          for (let i = 0; i < pts.length; i++) {
            const A = pts[i], B = pts[(i + 1) % pts.length];
            if (!A[2]) continue;
            ctx.strokeStyle = isBagel ? 'rgba(242, 206, 168, 0.78)' : 'rgba(255, 232, 195, 0.80)';
            ctx.lineWidth = 1.2 + (i % 3) * 0.55;
            ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
          }
        }
        ctx.restore();
      }
    }
    for (const c of crumbs) {
      ctx.save(); ctx.globalAlpha = Math.max(0, c.life); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
      ctx.fillStyle = c.col; ctx.fillRect(-c.sz * 0.5, -c.sz * 0.4, c.sz, c.sz * 0.8); ctx.restore();
    }
    for (const t of touches.values()) {
      if (t.swipePts && t.swipePts.length > 1) {
        ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); t.swipePts.forEach(([sx, sy], i) => i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy)); ctx.stroke(); ctx.restore();
      }
    }
    drawTouchOverlay(ctx);
  }

  function drawTouchOverlay(ctx) {
    for (const rp of touchRipples) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, rp.life * 0.72);
      ctx.strokeStyle = rp.dual ? '#FF5C85' : 'rgba(255, 138, 168, 0.85)';
      ctx.lineWidth = rp.dual ? 2.6 : 1.8;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if (touches.size) {
      for (const t of touches.values()) {
        ctx.save();
        const rg = ctx.createRadialGradient(t.x, t.y, 4, t.x, t.y, 26);
        rg.addColorStop(0, touches.size >= 2 ? 'rgba(255, 92, 133, 0.30)' : 'rgba(255, 255, 255, 0.36)');
        rg.addColorStop(1, 'rgba(255, 92, 133, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(t.x, t.y, 26, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = touches.size >= 2 ? 'rgba(255, 92, 133, 0.78)' : 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(t.x, t.y, 17, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
    if (autoTwoHand) {
      const p = Math.min(1, autoTwoHand.t / autoTwoHand.dur);
      const span = boxW * (0.36 - Math.sin(p * Math.PI) * 0.22);
      const alpha = Math.sin(p * Math.PI) * 0.85;
      [cx - span, cx + span].forEach(hx => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(255, 92, 133, 0.22)';
        ctx.beginPath(); ctx.arc(hx, cy, 22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FF5C85'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(hx, cy, 16, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      });
    }
  }

  function draw(ctx) {
    const m = M(), im = loadImg(m.id);
    if (m.phys === 'cookie') { drawCookieMode(ctx, m, im); return; }

    ctx.save();
    ctx.fillStyle = 'rgba(120, 96, 78, 0.14)';
    ctx.beginPath(); ctx.ellipse(cx, cy + boxH * 0.48, boxW * (0.56 - crumpleLevel * 0.12), boxH * 0.14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 2. OPP 透明袋（揉成一团时同步向中心轻微收缩起皱！）
    const shrink = crumpleLevel * 12;
    const bw = boxW + 52 - shrink, bh = boxH + 58 - shrink;
    const bx = cx - bw / 2, by = cy - bh / 2;
    if (bagged) {
      ctx.save();
      ctx.fillStyle = 'rgba(95, 80, 68, 0.10)';
      ctx.beginPath(); ctx.roundRect(bx + 5, by + 10, bw, bh, 18); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 18); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fillRect(bx + 12, by - 10, bw - 24, 12);
      ctx.fillRect(bx + 12, by + bh - 2, bw - 24, 12);
      ctx.strokeStyle = 'rgba(180, 170, 160, 0.32)'; ctx.lineWidth = 1;
      for (let x = bx + 18; x < bx + bw - 14; x += 7) {
        ctx.beginPath(); ctx.moveTo(x, by - 10); ctx.lineTo(x, by + 2); ctx.moveTo(x, by + bh - 2); ctx.lineTo(x, by + bh + 10); ctx.stroke();
      }
      ctx.restore();
    }

    // 3. 袋内底层融合果酱汁液池
    if (m.phys === 'burst' && bagSmears.length) {
      ctx.save();
      if (bagged) { ctx.beginPath(); ctx.roundRect(bx + 4, by + 4, bw - 8, bh - 8, 16); ctx.clip(); }
      for (const sm of bagSmears) {
        ctx.save(); ctx.globalAlpha = sm.alpha; ctx.translate(sm.x, sm.y); ctx.rotate(sm.rot);
        ctx.fillStyle = m.jamA; ctx.beginPath(); ctx.ellipse(0, 0, sm.rx, sm.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      ctx.restore();
    }

    // 3b. 内馅与外皮揉碎后的底层大理石漩涡混合泥（随揉碎进度渐显，仿佛真的在袋里揉匀！）
    if (m.phys === 'burst' && (mixSwirls.length || mashLevel > 0.15)) {
      ctx.save();
      if (bagged) { ctx.beginPath(); ctx.roundRect(bx + 4, by + 4, bw - 8, bh - 8, 16); ctx.clip(); }
      if (mashLevel > 0.15) {
        const mixR = Math.max(boxW, boxH) * (0.36 + mashLevel * 0.18);
        const mg = ctx.createRadialGradient(cx, cy, 8, cx, cy, mixR);
        mg.addColorStop(0, m.jamB);
        mg.addColorStop(0.55, m.jamA);
        mg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = Math.min(0.72, mashLevel * 0.78);
        ctx.fillStyle = mg;
        ctx.beginPath(); ctx.ellipse(cx, cy, mixR * 1.05, mixR * 0.92, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.lineCap = 'round';
      for (const sw of mixSwirls) {
        ctx.save();
        ctx.translate(sw.x, sw.y); ctx.rotate(sw.rot);
        ctx.globalAlpha = sw.alpha;
        ctx.strokeStyle = sw.colA; ctx.lineWidth = sw.wid;
        ctx.beginPath();
        ctx.moveTo(-sw.len * 0.5, 0);
        ctx.quadraticCurveTo(0, sw.bend, sw.len * 0.5, 0);
        ctx.stroke();
        // 内馅与外皮交织的拉花混合条纹
        ctx.globalAlpha = sw.alpha * 0.55;
        ctx.strokeStyle = sw.colB; ctx.lineWidth = sw.wid * 0.42;
        ctx.beginPath();
        ctx.moveTo(-sw.len * 0.42, sw.bend * 0.16);
        ctx.quadraticCurveTo(0, -sw.bend * 0.45, sw.len * 0.42, -sw.bend * 0.14);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // 4. 10×10 软体无缝实拍贴图网格（无任何暗膜与三角形格子线，已揉碎脱落的单元格真实缺口裂开！）
    if (im && im.complete && im.naturalWidth > 0) {
      const iw = im.naturalWidth, ih = im.naturalHeight;
      for (let r = 0; r < G; r++) {
        for (let c = 0; c < G; c++) {
          if (m.phys === 'burst' && (mashLevel >= 0.88 || (cellDmg[r] && cellDmg[r][c] >= 1))) continue;
          const p00 = mesh[r][c], p10 = mesh[r][c + 1], p01 = mesh[r + 1][c], p11 = mesh[r + 1][c + 1];
          const x00 = p00.rx + p00.dx, y00 = p00.ry + p00.dy;
          const x10 = p10.rx + p10.dx, y10 = p10.ry + p10.dy;
          const x01 = p01.rx + p01.dx, y01 = p01.ry + p01.dy;
          const x11 = p11.rx + p11.dx, y11 = p11.ry + p11.dy;
          drawTexturedTri(ctx, im, x00, y00, x10, y10, x11, y11, p00.u * iw, p00.v * ih, p10.u * iw, p10.v * ih, p11.u * iw, p11.v * ih);
          drawTexturedTri(ctx, im, x00, y00, x11, y11, x01, y01, p00.u * iw, p00.v * ih, p11.u * iw, p11.v * ih, p01.u * iw, p01.v * ih);
        }
      }

      // 4a-2. 揉碎分离出的真实实拍碎块（裹满流心内馅，可随手指在袋内揉搓滚动混合！）
      if (m.phys === 'burst' && mashChunks.length) {
        ctx.save();
        if (bagged) { ctx.beginPath(); ctx.roundRect(bx + 3, by + 3, bw - 6, bh - 6, 16); ctx.clip(); }
        for (const ch of mashChunks) {
          ctx.save();
          ctx.translate(ch.x, ch.y);
          ctx.rotate(ch.rot);
          ctx.scale(1 / ch.squash, ch.squash);
          // 碎块柔和立体投影
          ctx.shadowColor = 'rgba(48, 24, 12, 0.24)';
          ctx.shadowBlur = 6; ctx.shadowOffsetY = 2.5;
          ctx.beginPath();
          ch.verts.forEach(([vx0, vy0], idx) => idx === 0 ? ctx.moveTo(vx0, vy0) : ctx.lineTo(vx0, vy0));
          ctx.closePath();
          ctx.fillStyle = m.shard || '#F5E6D3';
          ctx.fill();
          ctx.shadowBlur = 0;

          // 裁剪填入对应原图实拍质地 + 内馅浸润裹浆层
          ctx.clip();
          const sw = (ch.rad * 2.2 / boxW) * iw;
          const sh = (ch.rad * 2.2 / boxH) * ih;
          const sx = Math.max(0, Math.min(iw - sw, ch.u * iw - sw * 0.5));
          const sy = Math.max(0, Math.min(ih - sh, ch.v * ih - sh * 0.5));
          ctx.drawImage(im, sx, sy, Math.max(8, sw), Math.max(8, sh), -ch.rad * 1.1, -ch.rad * 1.1, ch.rad * 2.2, ch.rad * 2.2);

          // 揉搓越多，内馅越充分裹满碎块边缘形成真实混合质感！
          const cg = ctx.createRadialGradient(0, 0, ch.rad * 0.15, 0, 0, ch.rad * 1.1);
          cg.addColorStop(0, 'rgba(255,255,255,0)');
          cg.addColorStop(0.65, ch.colTint);
          cg.addColorStop(1, m.jamB);
          ctx.globalAlpha = ch.coated * 0.72;
          ctx.fillStyle = cg;
          ctx.fillRect(-ch.rad * 1.2, -ch.rad * 1.2, ch.rad * 2.4, ch.rad * 2.4);
          ctx.restore();
        }
        ctx.restore();
      }
    }

    // 4b. 蜂蜜小面包超自然松软指印（全羽化零边界正片叠底凹坑 + 椭球等比渐变柔光 + 极淡表皮压褶，100% 融入真实烘焙表皮！）
    if (m.phys === 'bread' && dents.length) {
      for (const dn of dents) {
        const [dx, dy] = uvToScreen(dn.u, dn.v);
        const ease = Math.sin(Math.min(1, dn.life) * Math.PI * 0.5);
        const rx = (dn.rx || dn.r || 26) * (0.58 + ease * 0.42);
        const ry = (dn.ry || (dn.r ? dn.r * 0.78 : 20)) * (0.58 + ease * 0.42);
        const aspect = ry / Math.max(1, rx);
        const rot = dn.rot || 0;
        const seed = dn.seed || 1.7;

        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(rot);
        // 统一缩放到椭圆局部坐标系，确保所有径向渐变在 100% 衰减到 alpha=0 后才到边界，彻底杜绝任何圆环硬边！
        ctx.scale(1, aspect);

        // 1. 正片叠底（multiply）柔和自然焦糖凹坑阴影（左上背光深、向右下完全羽化融入面包烘焙色）
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        const dg = ctx.createRadialGradient(-rx * 0.22, -rx * 0.24, rx * 0.05, 0, 0, rx * 1.15);
        dg.addColorStop(0, `rgba(138, 68, 16, ${0.44 * ease})`);
        dg.addColorStop(0.42, `rgba(166, 92, 32, ${0.24 * ease})`);
        dg.addColorStop(0.76, `rgba(188, 118, 52, ${0.07 * ease})`);
        dg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(0, 0, rx * 1.18, 0, Math.PI * 2);
        ctx.fill();

        // 2. 3 道极轻柔的面包表皮受压微褶（短细柔化，零生硬线条）
        ctx.strokeStyle = `rgba(132, 62, 16, ${0.12 * ease})`;
        ctx.lineCap = 'round';
        ctx.lineWidth = 1.0;
        for (let k = 0; k < 3; k++) {
          const ca = seed + k * 2.05 + 0.4;
          const x1 = Math.cos(ca) * rx * 0.42, y1 = Math.sin(ca) * rx * 0.42;
          const x2 = Math.cos(ca + 0.06) * rx * 0.92, y2 = Math.sin(ca + 0.06) * rx * 0.92;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.quadraticCurveTo((x1 + x2) * 0.5 + 1.2, (y1 + y2) * 0.5 - 1.0, x2, y2);
          ctx.stroke();
        }
        ctx.restore();

        // 3. 右下方受光坡面极柔和暖黄油漫反射（完全羽化到 0，零边缘切痕！）
        const glossG = ctx.createRadialGradient(rx * 0.34, rx * 0.36, 1, rx * 0.34, rx * 0.36, rx * 0.72);
        glossG.addColorStop(0, `rgba(255, 245, 222, ${0.26 * ease})`);
        glossG.addColorStop(0.55, `rgba(255, 242, 212, ${0.10 * ease})`);
        glossG.addColorStop(1, 'rgba(255, 242, 212, 0)');
        ctx.fillStyle = glossG;
        ctx.beginPath();
        ctx.arc(rx * 0.34, rx * 0.36, rx * 0.75, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    // 4c. 中心内馅裂开后自然浸润漫散的柔边油晕/流心片 + 起沙咸蛋黄散粒！（零火柴棍圆点感）
    if (m.phys === 'burst' && (coreStreams.length || coreGrains.length)) {
      ctx.save();
      if (bagged) { ctx.beginPath(); ctx.roundRect(bx + 3, by + 3, bw - 6, bh - 6, 16); ctx.clip(); }
      for (const st of coreStreams) {
        const t = st.prog;
        const px = st.sx + (st.ex - st.sx) * t;
        const py = st.sy + (st.ey - st.sy) * t;
        const rx = st.rx * (0.45 + 0.55 * t);
        const ry = st.ry * (0.45 + 0.55 * t);
        ctx.save();
        if (!st.matte) ctx.globalCompositeOperation = 'multiply';
        ctx.translate(px, py); ctx.rotate(st.rot);
        // 有机波浪不规则漫流油晕（边缘羽化自然融进蛋白与裂缝）
        const pts = [], N = 12;
        for (let a = 0; a < N; a++) {
          const ang = (a / N) * Math.PI * 2;
          const wob = 0.72 + Math.sin(ang * 3 + st.seed) * 0.18 + Math.cos(ang * 5 - st.seed) * 0.10;
          pts.push([Math.cos(ang) * rx * wob, Math.sin(ang) * ry * wob]);
        }
        ctx.beginPath();
        for (let a = 0; a < N; a++) {
          const cur = pts[a], nxt = pts[(a + 1) % N];
          const mx = (cur[0] + nxt[0]) * 0.5, my = (cur[1] + nxt[1]) * 0.5;
          if (a === 0) { const prv = pts[N - 1]; ctx.moveTo((prv[0] + cur[0]) * 0.5, (prv[1] + cur[1]) * 0.5); }
          ctx.quadraticCurveTo(cur[0], cur[1], mx, my);
        }
        ctx.closePath();
        const og = ctx.createRadialGradient(-rx * 0.15, -ry * 0.15, Math.min(rx, ry) * 0.08, 0, 0, Math.max(rx, ry) * 1.1);
        og.addColorStop(0, st.colA);
        og.addColorStop(0.68, st.colB);
        og.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = st.matte ? 0.85 : 0.62;
        ctx.fillStyle = og;
        ctx.fill();
        ctx.restore();
      }
      // 咸蛋起沙黄粒 / 果肉碎粒随漫流油晕自然散开！
      for (const cg of coreGrains) {
        ctx.save(); ctx.globalAlpha = cg.alpha; ctx.translate(cg.x, cg.y); ctx.rotate(cg.rot);
        ctx.fillStyle = cg.col;
        ctx.beginPath();
        ctx.moveTo(-cg.sz, -cg.sz * 0.35); ctx.lineTo(cg.sz * 0.7, -cg.sz * 0.8);
        ctx.lineTo(cg.sz, cg.sz * 0.4); ctx.lineTo(-cg.sz * 0.45, cg.sz * 0.75);
        ctx.closePath(); ctx.fill(); ctx.restore();
      }
      ctx.restore();
    }

    // 4d. 袋内大量堆积可揉动的 Q 弹黑糖珍珠（带焦糖挂壁柔晕 + 湿亮黑糖高光！）
    if (bagBobas.length) {
      ctx.save();
      if (bagged) { ctx.beginPath(); ctx.roundRect(bx + 3, by + 3, bw - 6, bh - 6, 16); ctx.clip(); }
      for (const bp of bagBobas) {
        // 珍珠四周的焦糖黑糖挂浆柔边
        ctx.fillStyle = 'rgba(116, 56, 16, 0.36)';
        ctx.beginPath(); ctx.arc(bp.x + 1, bp.y + 2, bp.r * 1.24, 0, Math.PI * 2); ctx.fill();
        // 立体 Q 弹黑亮珍珠球体
        const bg = ctx.createRadialGradient(bp.x - bp.r * 0.32, bp.y - bp.r * 0.32, bp.r * 0.08, bp.x, bp.y, bp.r);
        bg.addColorStop(0, '#5A3118');
        bg.addColorStop(0.45, '#261209');
        bg.addColorStop(1, '#120804');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(bp.x, bp.y, bp.r, 0, Math.PI * 2); ctx.fill();
        // 湿润黑糖反光点
        ctx.fillStyle = `rgba(255, 236, 206, ${bp.gloss})`;
        ctx.beginPath(); ctx.ellipse(bp.x - bp.r * 0.32, bp.y - bp.r * 0.32, bp.r * 0.28, bp.r * 0.16, -0.55, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 5. 柔边自然融合爆浆池（彻底告别硬边橙色爱心贴纸感：羽化渐变油晕 + 真实点状湿润反光！）
    if (m.phys === 'burst' && jams.length) {
      ctx.save();
      if (bagged) { ctx.beginPath(); ctx.roundRect(bx + 3, by + 3, bw - 6, bh - 6, 16); ctx.clip(); }
      const isMatte = m.fillFx === 'paste' || m.fillFx === 'cream';
      const isOil = m.fillFx === 'oil';
      for (const j of jams) {
        const jx = j.x, jy = j.y;
        const ax = j.ax || 1, ay = j.ay || 1;
        ctx.save();
        ctx.translate(jx, jy);
        ctx.rotate(j.rot || 0);
        const pts = [], N = 16;
        for (let a = 0; a < N; a++) {
          const ang = (a / N) * Math.PI * 2;
          const wob = 0.84 + Math.sin(ang * 2 + j.seed) * 0.09 + Math.cos(ang * 4 - j.seed * 1.3) * 0.06;
          pts.push([Math.cos(ang) * j.r * ax * wob, Math.sin(ang) * j.r * ay * wob]);
        }
        ctx.beginPath();
        for (let a = 0; a < N; a++) {
          const cur = pts[a], nxt = pts[(a + 1) % N];
          const mx = (cur[0] + nxt[0]) * 0.5, my = (cur[1] + nxt[1]) * 0.5;
          if (a === 0) { const prev = pts[N - 1]; ctx.moveTo((prev[0] + cur[0]) * 0.5, (prev[1] + cur[1]) * 0.5); }
          ctx.quadraticCurveTo(cur[0], cur[1], mx, my);
        }
        ctx.closePath();
        const maxR = j.r * Math.max(ax, ay) * 1.05;
        const jg = ctx.createRadialGradient(-j.r * 0.16, -j.r * 0.16, j.r * 0.06, 0, 0, maxR);
        if (isMatte) {
          jg.addColorStop(0, m.jamA);
          jg.addColorStop(0.72, m.jamB);
          jg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = 0.84;
        } else if (isOil) {
          // 咸蛋黄/流心红油：通透羽化红油浸润感（无硬切外框！）
          jg.addColorStop(0, m.jamA);
          jg.addColorStop(0.54, m.jamB);
          jg.addColorStop(1, 'rgba(235, 110, 20, 0)');
          ctx.globalAlpha = 0.66;
        } else {
          // 果汁/糖浆：半透明柔和果酱漫流池
          jg.addColorStop(0, m.jamA);
          jg.addColorStop(0.62, m.jamB);
          jg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = 0.68;
        }
        ctx.fillStyle = jg;
        ctx.fill();

        if (!isMatte) {
          // 极其克制的微弱湿润油光点（彻底告别粗假白弧线！）
          ctx.globalAlpha = 0.28;
          ctx.fillStyle = '#FFFDF6';
          ctx.beginPath();
          ctx.ellipse(-j.r * 0.24 * ax, -j.r * 0.22 * ay, Math.max(2, j.r * 0.14), Math.max(1.2, j.r * 0.07), -0.45, 0, Math.PI * 2);
          ctx.fill();
        }
        if (typeof PopGrowth !== 'undefined' && PopGrowth.getEquipped('glitter') === 'on') {
          const spCols = ['#FFFFFF', '#FFE066', '#72EFDD', '#FF9EBB'];
          ctx.globalAlpha = 0.85;
          for (let g = 0; g < 3; g++) {
            const ga = j.seed * 3 + g * 2.1, gr = j.r * (0.22 + (g % 2) * 0.2);
            ctx.fillStyle = spCols[g % spCols.length];
            ctx.beginPath(); ctx.arc(Math.cos(ga) * gr, Math.sin(ga) * gr, 1.5 + (g % 2) * 0.9, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // 5b. 真实变宽悬链线粘稠拉丝（年糕芝士拉丝 + 爆浆糖浆拉丝！）
    if (strands.length) {
      const colBody = m.strandA || m.jamA || 'rgba(255,248,236,0.92)';
      const colSpec = m.strandB || 'rgba(255,255,255,0.94)';
      const colShadow = m.strandShadow || 'rgba(70, 38, 22, 0.16)';
      for (const s of strands) drawViscousStrand(ctx, s, colBody, colSpec, colShadow);
    }
    for (const d of snapDrops) {
      ctx.save(); ctx.globalAlpha = Math.max(0, d.life);
      ctx.fillStyle = m.strandA || m.jamA || '#FFFFFF';
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    // 6. 写实微裂纹（薄蜡暗缝微裂 / 冰晶细折射纹，随破壳自动淡出，彻底消灭悬空白色树枝蜘蛛网！）
    if (cracks.length) {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const cr of cracks) {
        const a = cr.alpha ?? 1;
        if (a <= 0.02) continue;
        const [x0, y0] = uvToScreen(cr.u0, cr.v0), [x1, y1] = uvToScreen(cr.u1, cr.v1), [x2, y2] = uvToScreen(cr.u2, cr.v2);
        ctx.globalAlpha = a;
        if (cr.ice) {
          // 冰晶脆壳：清透细冰裂折射暗纹 + 细腻冷青光边
          ctx.strokeStyle = 'rgba(130, 224, 250, 0.34)'; ctx.lineWidth = 1.9;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)'; ctx.lineWidth = 0.75;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        } else {
          // 薄蜡脆壳：细腻暖棕影裂痕 + 极淡蛋壳亮边（零刺眼白线、零尖白三角！）
          ctx.strokeStyle = 'rgba(82, 48, 26, 0.36)'; ctx.lineWidth = 1.15;
          ctx.beginPath(); ctx.moveTo(x0 + 0.5, y0 + 0.6); ctx.lineTo(x1 + 0.5, y1 + 0.6); ctx.lineTo(x2 + 0.5, y2 + 0.6); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 246, 232, 0.34)'; ctx.lineWidth = 0.65;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 7. OPP 透明捏捏袋表层高光、揉团拉扯皱褶与贴纸
    if (bagged) {
      ctx.save();
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 18); ctx.clip();
      const shift = press ? (press.x - cx) * 0.14 : 0;
      const gl = ctx.createLinearGradient(bx + shift, by, bx + bw + shift, by + bh);
      gl.addColorStop(0, 'rgba(255,255,255,0.34)'); gl.addColorStop(0.28, 'rgba(255,255,255,0.02)');
      gl.addColorStop(0.50, 'rgba(255,255,255,0.22)'); gl.addColorStop(0.62, 'rgba(255,255,255,0.0)');
      gl.addColorStop(1, 'rgba(255,255,255,0.28)');
      ctx.fillStyle = gl; ctx.fillRect(bx, by, bw, bh);
      // 揉成一团时袋面出现多道向中心聚拢的塑料袋张力皱褶反光！
      ctx.strokeStyle = 'rgba(255,255,255,0.56)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx + 14, by + 26); ctx.quadraticCurveTo(bx + 44 + shift * 0.4, by + 62, bx + 20, by + 112);
      ctx.moveTo(bx + bw - 18, by + bh - 110); ctx.quadraticCurveTo(bx + bw - 48 + shift * 0.4, by + bh - 55, bx + bw - 14, by + bh - 24);
      if (crumpleLevel > 0.1) {
        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = k * 1.57 + 0.42;
          ctx.moveTo(cx + Math.cos(a) * bw * 0.47, cy + Math.sin(a) * bh * 0.47);
          ctx.quadraticCurveTo(cx + Math.cos(a + 0.22) * bw * 0.36, cy + Math.sin(a + 0.22) * bh * 0.36, cx + Math.cos(a + 0.08) * bw * 0.28, cy + Math.sin(a + 0.08) * bh * 0.28);
        }
        ctx.stroke();
      }
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = 'rgba(255,255,255,0.86)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 18); ctx.stroke();

      ctx.save(); ctx.translate(bx + 56, by + 26); ctx.rotate(-0.08);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
      ctx.beginPath(); ctx.roundRect(-46, -13, 92, 26, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 92, 133, 0.35)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#4A3A35'; ctx.font = '700 10.5px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(m.bagLabel, 0, 0);
      ctx.restore();
    }

    if (glazeAnim > 0) {
      ctx.save();
      const gy = cy - boxH / 2 + (1 - glazeAnim) * boxH;
      const gg = ctx.createLinearGradient(0, gy - 26, 0, gy + 12);
      gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gg; ctx.fillRect(cx - boxW / 2, gy - 26, boxW, 38); ctx.restore();
    }
    for (const s of shards) {
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.globalAlpha = Math.max(0, Math.min(1, s.life));
      if (s.kind === 'boba') {
        // 黑亮 Q 弹珍珠颗粒 + 湿润高光点
        ctx.fillStyle = '#24120A';
        ctx.beginPath(); ctx.arc(0, 0, s.sz, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 232, 200, 0.65)';
        ctx.beginPath(); ctx.arc(-s.sz * 0.32, -s.sz * 0.32, s.sz * 0.26, 0, Math.PI * 2); ctx.fill();
      } else if (s.kind === 'ice') {
        // 棱镜钻石冰晶薄片（带青白折光描边）
        ctx.fillStyle = s.col;
        ctx.beginPath(); ctx.moveTo(0, -s.sz); ctx.lineTo(s.sz * 0.85, 0); ctx.lineTo(0, s.sz * 0.9); ctx.lineTo(-s.sz * 0.75, 0.1 * s.sz); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'; ctx.lineWidth = 1.1; ctx.stroke();
      } else {
        // 不规则薄蜡碎壳片
        ctx.fillStyle = s.col;
        ctx.beginPath(); ctx.moveTo(-s.sz, -s.sz * 0.4); ctx.lineTo(s.sz * 0.9, -s.sz * 0.6); ctx.lineTo(s.sz * 0.5, s.sz * 0.8); ctx.lineTo(-s.sz * 0.7, s.sz * 0.5); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 0.8; ctx.stroke();
      }
      ctx.restore();
    }
    drawTouchOverlay(ctx);
  }

  function onExit() {
    touches.clear();
    press = null;
    prevTwoDist = 0;
    twoHandPullAcc = 0;
  }

  return {
    id: 'squishy', name: '脆皮捏捏', MODELS,
    get hint() { return M().hint; },
    init(h) { host = h; MODELS.forEach(m => loadImg(m.id)); buildMesh(); },
    onExit,
    setModel, resize, onDown, onMove, onUp, onMultiDown, onMultiMove, onMultiUp, update, draw, renderUI, onAction,
  };
})();
