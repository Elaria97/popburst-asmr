/* 玩法 1 · 超仿真脆皮捏捏 V6（实拍热封磨砂 OPP 袋 + 局部酥皮破壳流沙 + 真实变宽粘稠拉丝 + 一键撕袋直捏 + 微震动反馈）
 * 核心仿真突破：
 * 1. 电影级实拍热封 OPP 磨砂包装袋：锯齿热封压纹边 + 易撕口 + 四角微褶皱反光 + 袋面透印复古字体 + 手指实时拉扯皱褶与撕袋动画！
 * 2. 局部破壳爆沙引擎（Localized Fracture & Molten Ooze）：保留完整金黄酥皮反差，指尖按压处精准裂出层次感酥皮破口并涌出起沙流心/黑糖珍珠/果胶！
 * 3. 10×10 软体物理网格 + 真·双指对称挤捏（体积守恒鼓胀爆沙）+ 真实变宽悬链线粘稠拉丝 + 手机微震动触觉反馈！
 * 4. 揉碎混合、拆袋撕膜直捏、面包深凹慢回弹（4.5s）+ 曲奇/贝果 24 边不均匀锯齿掰断立体断口！
 */
const ToySquishy = (() => {
  const MODELS = [
    // --- 王牌热玩前置（与首页大厅一致：流油咸鸭蛋#1 / 黑糖珍珠捏#2 / 爆浆糯玉米#3 / 流心蛋黄酥#4 / 冰糖雪球#5）---
    { id: 'sq_duckegg', name: '流油咸鸭蛋', phys: 'burst', mashStyle: 'shatter', shellFx: 'wax', fillFx: 'oil', tag: '红心流油',
      shard: '#FF9E44', jamA: 'rgba(244, 108, 18, 0.90)', jamB: 'rgba(196, 44, 6, 0.94)',
      strandA: 'rgba(255, 146, 36, 0.88)', strandB: 'rgba(255, 224, 150, 0.92)',
      crustEdge: '#C2B39C', lavaCore: '#F5640C', lavaHi: '#FFBE42', lavaDeep: '#A62804',
      jamName: '咸蛋流油!', bagLabel: '手作流油咸鸭蛋', bagStamp: '咸鸭蛋', bagStampEn: 'SALTED EGG',
      hint: '手作凹凸蜡壳咸鸭蛋！捏碎蜡皮爆出浓稠红心咸蛋油并可拉丝！' },
    { id: 'sq_boba', name: '黑糖珍珠捏', phys: 'burst', mashStyle: 'stretch', shellFx: 'soft', fillFx: 'boba', tag: 'Q弹珍珠',
      shard: '#8D5524', jamA: 'rgba(164, 92, 34, 0.88)', jamB: 'rgba(72, 34, 12, 0.94)',
      strandA: 'rgba(168, 96, 36, 0.88)', strandB: 'rgba(248, 224, 188, 0.95)',
      crustEdge: '#B88450', lavaCore: '#7A3E12', lavaHi: '#E2A45B', lavaDeep: '#331606',
      jamName: '珍珠啵噗!', bagLabel: '黑糖珍珠捏', bagStamp: '黑糖珍珠', bagStampEn: 'BOBA MOCHI',
      hint: 'Q 弹软糯黑糖麻薯：一捏滚出满袋油亮黑糖珍珠，按住拖曳拉出浓稠焦糖拉丝！' },
    { id: 'sq_corn', name: '爆浆糯玉米', phys: 'burst', mashStyle: 'juicy', shellFx: 'soft', fillFx: 'cream', tag: '爆粒奶浆',
      shard: '#FFE066', jamA: 'rgba(255, 224, 96, 0.92)', jamB: 'rgba(238, 172, 28, 0.95)',
      strandA: 'rgba(255, 236, 142, 0.92)', strandB: 'rgba(255, 252, 228, 0.96)',
      crustEdge: '#CFA024', lavaCore: '#FFE164', lavaHi: '#FFFBE0', lavaDeep: '#CC8B10',
      jamName: '玉米奶浆!', bagLabel: '爆浆糯玉米软捏', bagStamp: '糯玉米', bagStampEn: 'SWEET CORN',
      hint: '一捏崩出饱满甜玉米粒与浓稠玉米奶浆，拖曳拉出香甜玉米奶丝！' },
    { id: 'sq_yolk', name: '流心蛋黄酥', phys: 'burst', mashStyle: 'shatter', shellFx: 'wax', fillFx: 'oil', tag: '金沙流心',
      shard: '#F5B041', jamA: 'rgba(255, 174, 18, 0.94)', jamB: 'rgba(226, 98, 6, 0.96)',
      strandA: 'rgba(255, 192, 48, 0.90)', strandB: 'rgba(255, 240, 185, 0.94)',
      crustEdge: '#9E5412', lavaCore: '#FF9A10', lavaHi: '#FFE066', lavaDeep: '#C44A04',
      jamName: '金沙流心!', bagLabel: '流心脆皮蛋黄酥', bagStamp: '蛋黄酥', bagStampEn: 'YOLK PASTRY',
      hint: '按碎芝麻脆皮爆出滚烫金沙流心，双指一起挤爆浆更解压！' },
    { id: 'sq_hawthorn', name: '冰糖雪球', phys: 'burst', mashStyle: 'shatter', shellFx: 'ice', fillFx: 'jelly', tag: '冰糖咔嚓',
      shard: '#FFE0E6', jamA: 'rgba(238, 42, 74, 0.84)', jamB: 'rgba(168, 14, 42, 0.92)',
      strandA: 'rgba(244, 72, 102, 0.88)', strandB: 'rgba(255, 214, 222, 0.94)',
      crustEdge: '#C22640', lavaCore: '#EC2E50', lavaHi: '#FFB8C6', lavaDeep: '#8E0A22',
      jamName: '冰糖咔嚓!', bagLabel: '冰糖雪球脆捏', bagStamp: '冰糖雪球', bagStampEn: 'TANGHULU',
      hint: '捏碎冰糖雪霜脆壳飞溅冰晶碎屑，拉出浓稠酸甜红山楂糖丝！' },
    { id: 'sq_orange', name: '爆汁砂糖橘', phys: 'burst', mashStyle: 'juicy', shellFx: 'soft', fillFx: 'juice', tag: '软瓣爆汁',
      shard: '#FFA93A', jamA: 'rgba(255, 148, 24, 0.84)', jamB: 'rgba(224, 86, 10, 0.90)',
      strandA: 'rgba(255, 172, 64, 0.82)', strandB: 'rgba(255, 236, 188, 0.90)',
      crustEdge: '#D17014', lavaCore: '#FF9118', lavaHi: '#FFD97A', lavaDeep: '#C84E06',
      jamName: '橘汁四溅!', bagLabel: '爆汁鲜嫩砂糖橘', bagStamp: '砂糖橘', bagStampEn: 'TANGERINE',
      hint: '饱满多汁鲜橘瓣！软压挤爆清透酸甜橘汁与晶莹果粒，绝不碎成硬渣！' },
    { id: 'sq_flower', name: '冰晶山茶花', phys: 'burst', mashStyle: 'shatter', shellFx: 'ice', fillFx: 'jelly', tag: '冰晶捏花',
      shard: '#FFD6E6', jamA: 'rgba(255, 168, 200, 0.78)', jamB: 'rgba(226, 92, 142, 0.88)',
      strandA: 'rgba(255, 184, 212, 0.86)', strandB: 'rgba(255, 242, 248, 0.96)',
      crustEdge: '#D880A2', lavaCore: '#FF9EC2', lavaHi: '#FFF2F7', lavaDeep: '#C24676',
      jamName: '冰晶花蜜!', bagLabel: '冰晶霜糖山茶花', bagStamp: '山茶花', bagStampEn: 'CAMELLIA',
      hint: '裹满霜白冰糖结晶的手作山茶花！捏碎冰晶壳爆出晶莹玫瑰花蜜！' },
    { id: 'sq_bagel', name: '巧克力脆贝果', phys: 'cookie', tag: '多层掰块',
      crumbA: '#5A321F', crumbB: '#EED4B7', edgeCol: '#3D1D10', innerCol: '#D4A574', innerDark: '#8A5630',
      bagLabel: '脆皮巧克力贝果', bagStamp: '脆贝果', bagStampEn: 'CHOCO BAGEL',
      hint: '外脆巧克力壳 + 蓬松气孔贝果芯！划过掰出不均匀层次断口，掉满脆屑！' },
    { id: 'sq_grape', name: '爆汁青提', phys: 'burst', mashStyle: 'juicy', shellFx: 'soft', fillFx: 'juice', tag: 'Q弹爆汁',
      shard: '#8BE872', jamA: 'rgba(138, 232, 102, 0.84)', jamB: 'rgba(54, 168, 48, 0.90)',
      strandA: 'rgba(146, 236, 118, 0.84)', strandB: 'rgba(236, 255, 226, 0.92)',
      crustEdge: '#58A642', lavaCore: '#96EB6E', lavaHi: '#E8FFD8', lavaDeep: '#2C8A28',
      jamName: '青提爆汁!', bagLabel: 'Q弹爆汁鲜青提', bagStamp: '青提', bagStampEn: 'GREEN GRAPE',
      hint: '薄皮多汁鲜青提！软弹捏爆 8 颗青提，翠绿果汁果胶满袋爆流拉丝！' },
    { id: 'sq_icegem', name: '冰晶琥珀糖', phys: 'burst', mashStyle: 'shatter', shellFx: 'ice', fillFx: 'jelly', tag: '冰晶碎裂',
      shard: '#C8F4FF', jamA: 'rgba(130, 232, 255, 0.72)', jamB: 'rgba(218, 160, 255, 0.80)',
      strandA: 'rgba(182, 240, 255, 0.84)', strandB: 'rgba(255, 255, 255, 0.96)',
      crustEdge: '#7AC4DB', lavaCore: '#8EEBFF', lavaHi: '#FFFFFF', lavaDeep: '#9B72CF',
      jamName: '冰晶碎裂!', bagLabel: '冰晶琥珀糖脆壳', bagStamp: '琥珀糖', bagStampEn: 'KOHAKUTO',
      hint: '捏碎霜白糖晶外壳触发冰晶裂纹与钻石星芒，拉出清透晶冻拉丝！' },
    { id: 'sq_friedegg', name: '流心荷包蛋', phys: 'burst', mashStyle: 'juicy', shellFx: 'soft', fillFx: 'oil', tag: '软弹流心',
      shard: '#FFD447', jamA: 'rgba(255, 188, 22, 0.90)', jamB: 'rgba(226, 118, 10, 0.94)',
      strandA: 'rgba(255, 206, 56, 0.88)', strandB: 'rgba(255, 246, 200, 0.94)',
      crustEdge: '#C48A3B', lavaCore: '#FFB414', lavaHi: '#FFF08A', lavaDeep: '#CC6806',
      jamName: '蛋黄流心!', bagLabel: '软弹流心荷包蛋', bagStamp: '荷包蛋', bagStampEn: 'SUNNY EGG',
      hint: 'Q 弹嫩蛋白 + 溏心太阳蛋黄！轻戳挤破蛋黄膜，金黄流心顺着蛋白满袋漫流！' },
    { id: 'sq_blueberry', name: '爆浆蓝莓', phys: 'burst', mashStyle: 'juicy', shellFx: 'soft', fillFx: 'juice', tag: '紫浆爆棚',
      shard: '#9A88F2', jamA: 'rgba(128, 48, 184, 0.88)', jamB: 'rgba(64, 16, 108, 0.94)',
      strandA: 'rgba(142, 72, 204, 0.88)', strandB: 'rgba(232, 202, 255, 0.92)',
      crustEdge: '#543C8E', lavaCore: '#8834C8', lavaHi: '#DEC0FF', lavaDeep: '#3A0A68',
      jamName: '爆浆啦!', bagLabel: '爆浆多汁蓝莓', bagStamp: '蓝莓', bagStampEn: 'BLUEBERRY',
      hint: '软弹薄皮鲜蓝莓！揉挤爆出满袋浓郁紫蓝莓果酱，往外拉出果酱拉丝！' },
    { id: 'sq_cookie', name: '酥脆曲奇饼干', phys: 'cookie', tag: '咔嚓掰断',
      crumbA: '#D4944E', crumbB: '#5B341D', edgeCol: '#C98A46', innerCol: '#E8BC7C', innerDark: '#7C4A22',
      bagLabel: '黄油巧克力曲奇', bagStamp: '曲奇', bagStampEn: 'COOKIE',
      hint: '轻点或划过饼干「咔嚓」掰出不均匀锯齿断口！可反复掰碎并拖拽每块饼干！' },
    { id: 'sq_macaron', name: '冰晶马卡龙', phys: 'burst', mashStyle: 'shatter', shellFx: 'ice', fillFx: 'cream', tag: '硬脆霜壳',
      shard: '#FFE3EC', jamA: 'rgba(255, 212, 224, 0.92)', jamB: 'rgba(244, 178, 198, 0.94)',
      strandA: 'rgba(255, 238, 244, 0.92)', strandB: 'rgba(255, 255, 255, 0.96)',
      crustEdge: '#D88AA5', lavaCore: '#FFC4D8', lavaHi: '#FFF5F8', lavaDeep: '#D97B9C',
      jamName: '冰壳咔嚓!', bagLabel: '冰晶马卡龙脆片', bagStamp: '马卡龙', bagStampEn: 'MACARON',
      hint: '硬脆冰晶霜壳代表：响亮咔嚓碎壳，内馅绵实奶油不稀烂！' },
    { id: 'sq_guava', name: '奶油芭乐', phys: 'mochi', tag: '软糯拉丝',
      shard: '#DB2777', strandA: 'rgba(255, 214, 228, 0.94)', strandB: 'rgba(255, 252, 254, 0.98)',
      strandShadow: 'rgba(222, 152, 178, 0.28)',
      bagLabel: '奶油芭乐拉丝捏', bagStamp: '奶油芭乐', bagStampEn: 'CREAM GUAVA',
      hint: '粉嫩奶油软糯拉丝：按住拉出绵密奶霜拉丝，或揉搓成 Q 弹立体软团！' },
    { id: 'sq_bread', name: '蜂蜜小面包', phys: 'bread', tag: '凹陷回弹',
      shard: '#E6B26A', dentCol: 'rgba(122, 66, 20, 0.45)',
      bagLabel: '蜂蜜黄油小面包', bagStamp: '蜂蜜面包', bagStampEn: 'HONEY BUN',
      hint: '手指用力按压留下深深凹陷指印，看松软面包慢慢鼓起回弹！' },
    { id: 'sq_taro', name: '芋泥奶酪球', phys: 'burst', mashStyle: 'stretch', shellFx: 'soft', fillFx: 'paste', tag: '绵密拉丝',
      shard: '#D8B4E2', jamA: 'rgba(202, 168, 220, 0.94)', jamB: 'rgba(154, 114, 178, 0.95)',
      strandA: 'rgba(242, 228, 252, 0.95)', strandB: 'rgba(255, 252, 255, 0.98)',
      crustEdge: '#A982C2', lavaCore: '#C9A5DF', lavaHi: '#F4E8FC', lavaDeep: '#7C5199',
      jamName: '绵密拉丝!', bagLabel: '手作芋泥奶酪软球', bagStamp: '芋泥球', bagStampEn: 'TARO BALL',
      hint: '软绵芋泥夹心拉丝奶酪！用力揉扁涌出绵密紫芋泥，按住外拉出超长奶酪拉丝！' },
    { id: 'sq_mochi', name: '芝士烤年糕', phys: 'mochi', tag: '超长拉丝',
      shard: '#D97706', strandA: 'rgba(255, 249, 234, 0.96)', strandB: 'rgba(255, 255, 255, 0.99)',
      strandShadow: 'rgba(218, 194, 154, 0.36)',
      bagLabel: '拉丝芝士烤年糕', bagStamp: '烤年糕', bagStampEn: 'CHEESE MOCHI',
      hint: '按住往两边斜拉！两半焦香烤年糕弹力拉开，中间拉出超长芝士瀑布拉丝！' },
  ];

  const G = 10; // 10x10 高密软体网格（200 纹理三角形 + 实时 3D 折叠光影！）
  let W = 390, H = 540, cx = 195, cy = 270;
  let modelIdx = 0;
  let bagged = true;
  let imgs = {};
  let mesh = [], boxW = 240, boxH = 240, cellRestArea = 1;

  let nodes = [], cracks = [], jams = [], bagSmears = [], shards = [];
  let burstPits = []; // V6 局部破壳深坑 + 酥皮翻边 + 高饱和流沙/爆浆涌出口！
  let coreStreams = [], coreGrains = [], bagBobas = []; // 中心内馅漫流 + 袋内堆积可揉动黑糖珍珠！
  let cellDmg = [], mashChunks = [], mixSwirls = [], mashLevel = 0; // 真实揉碎分离实拍碎块 + 内馅外皮混合漩涡！
  let dents = [];
  let strands = [];   // 真实变宽悬链线拉丝 { ax, ay, tx, ty, wRoot, wMid, wTip, sag, seed, alpha, snapped }
  let snapDrops = []; // 拉丝崩断后弹回飞溅的小奶滴/糖浆珠
  let mochiSplit = 0, mochiSplitTarget = 0, mochiSplitVel = 0, mochiPullY = 0, mochiPullYTarget = 0, mochiMilestone = 0; // 芝士烤年糕全方向 2D 超长弹性拉丝 + 回弹震荡！
  let crumpled = false, crumpleLevel = 0, stretchAmt = 0;
  let bagRipAnim = 0; // 拆袋撕膜动效 1->0
  let vibOn = true;   // 手机高频微震动触觉反馈开关
  let bagSeed = 3.14; // 每换一款保持稳定写实折痕种子

  let pieces = [], crumbs = [], dragPiece = null, swipePts = [];
  let glazeAnim = 0, press = null;
  let touches = new Map();     // 多指/双手同步触控表 id -> { id, x, y, px, py, sx, sy, moved, dragPiece, swipePts }
  let touchRipples = [];       // 双手/多指触控软光波纹反馈
  let prevTwoDist = 0, twoHandPullAcc = 0, twoHandCd = 0;
  let autoTwoHand = null;      // 桌面/单手玩家点「👐双手」按钮时的对称双手挤捏动画！
  let mirrorTwoHand = false;   // 开启后鼠标/单指点击也自动镜像出左右双手对称捏点击！
  let host = null;

  const M = () => MODELS[modelIdx];
  const isEnLang = () => (typeof PopI18n !== 'undefined' && PopI18n.getLang && PopI18n.getLang() === 'en');

  function vibrateTap(level = 'light') {
    if (!vibOn) return;
    try {
      if (typeof wx !== 'undefined' && wx.vibrateShort) {
        wx.vibrateShort({ type: level });
      } else if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(level === 'heavy' ? 26 : level === 'medium' ? 16 : 9);
      }
    } catch (_) {}
  }

  function spawnBurstPit(u, v, stage = 1) {
    const existing = burstPits.find(p => Math.hypot(p.u - u, p.v - v) < 0.13);
    if (existing) {
      existing.stage = Math.max(existing.stage, stage);
      existing.targetR = Math.min(48, existing.targetR + (stage >= 2 ? 13 : 6));
      existing.ooze = Math.min(1, existing.ooze + (stage >= 2 ? 0.55 : 0.25));
      return existing;
    }
    const seed = Math.random() * 40;
    const lobes = [];
    const N = 18;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      // 高频锯齿不规则裂口（拒绝平滑圆球/四叶草贴纸轮廓！）
      lobes.push(0.64 + Math.sin(a * 3 + seed) * 0.20 + Math.cos(a * 5 - seed * 1.3) * 0.14 + Math.sin(a * 9 + seed * 2.1) * 0.10);
    }
    const flakes = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      flakes.push({ a, w: 0.34 + Math.random() * 0.22, h: 0.26 + Math.random() * 0.24, tilt: (Math.random() - 0.5) * 0.5 });
    }
    const grains = [];
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = Math.random() * 0.82;
      grains.push({ x: Math.cos(a) * dist, y: Math.sin(a) * dist, sz: 1.1 + Math.random() * 2.1, bright: Math.random() < 0.5 });
    }
    const pit = {
      u, v, stage, seed, lobes, flakes, grains,
      r: stage >= 2 ? 12 : 7,
      targetR: stage >= 2 ? (28 + Math.random() * 10) : (15 + Math.random() * 5),
      ooze: stage >= 2 ? 0.85 : 0.32,
      oozeAng: Math.PI * 0.5 + (Math.random() - 0.5) * 1.4,
      oozeLen: stage >= 2 ? (18 + Math.random() * 18) : 6,
      rot: Math.random() * Math.PI * 2,
    };
    burstPits.push(pit);
    if (burstPits.length > 14) burstPits.shift();
    return pit;
  }

  let bagBackImg = null, bagFrontImg = null;
  let lavaTexCanvas = null, lavaTexModelId = '', lavaWorkCanvas = null;

  function makeOffscreenCanvas(w, h) {
    let cv = null;
    if (typeof document !== 'undefined' && document.createElement) {
      cv = document.createElement('canvas');
    } else if (typeof wx !== 'undefined' && wx.createCanvas) {
      cv = wx.createCanvas();
    }
    if (!cv) return null;
    cv.width = w; cv.height = h;
    return cv;
  }

  // ---------- V7.1 实拍级无缝内馅材质烘焙器（零拼缝、细腻微沙颗粒、自然流动光影！）----------
  function ensureLavaTexture(m) {
    if (lavaTexCanvas && lavaTexModelId === m.id) return lavaTexCanvas;
    const S = 256;
    if (!lavaTexCanvas) lavaTexCanvas = makeOffscreenCanvas(S, S);
    if (!lavaTexCanvas) return null;
    lavaTexModelId = m.id;
    const c = lavaTexCanvas.getContext('2d');
    const fill = m.fillFx || 'juice';
    const core = m.lavaCore || '#FF9A10';
    const deep = m.lavaDeep || '#C44A04';
    const hi = m.lavaHi || '#FFE066';

    // 1. 均匀柔润底色（不用径向中心渐变做底，彻底杜绝平铺拼缝十字线！）
    c.fillStyle = core;
    c.fillRect(0, 0, S, S);

    let s = (modelIdx + 1) * 9301 + 49297;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };

    // 2. 无缝环绕柔和云纹（模拟浓稠流沙/红油/焦糖自然厚薄色差，画在环绕坐标上零拼缝！）
    const drawWrapBlob = (rx, ry, rad, col, al) => {
      c.globalAlpha = al;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
        const bx = rx + ox, by = ry + oy;
        if (bx + rad < 0 || bx - rad > S || by + rad < 0 || by - rad > S) continue;
        const g = c.createRadialGradient(bx, by, 1, bx, by, rad);
        g.addColorStop(0, col);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.beginPath(); c.arc(bx, by, rad, 0, Math.PI * 2); c.fill();
      }
    };
    for (let i = 0; i < 36; i++) {
      const col = i % 3 === 0 ? hi : deep;
      drawWrapBlob(rnd() * S, rnd() * S, 22 + rnd() * 52, col, fill === 'oil' ? 0.24 : 0.22);
    }

    // 3. 超精细微米级真实起沙/丝滑质地（告别显眼大白圆点！）
    if (fill === 'oil') {
      // 2400 颗极细微起沙咸蛋黄微粒（0.45~1.05px，同色系深橙+暖金，真·咸蛋黄起沙油润感！）
      for (let i = 0; i < 2400; i++) {
        const gx = rnd() * S, gy = rnd() * S;
        const r = 0.45 + rnd() * 0.75;
        const roll = rnd();
        c.globalAlpha = 0.18 + rnd() * 0.26;
        c.fillStyle = roll < 0.48 ? deep : (roll < 0.88 ? hi : '#FFF3C4');
        c.beginPath(); c.arc(gx, gy, r, 0, Math.PI * 2); c.fill();
      }
    } else if (fill === 'boba') {
      // 柔和黑糖虎纹焦糖晕流
      for (let i = 0; i < 26; i++) {
        drawWrapBlob(rnd() * S, rnd() * S, 16 + rnd() * 34, i % 2 === 0 ? '#2B1105' : '#C9833C', 0.34);
      }
    } else if (fill === 'paste' || fill === 'cream') {
      for (let i = 0; i < 1600; i++) {
        c.globalAlpha = 0.14 + rnd() * 0.20;
        c.fillStyle = rnd() < 0.5 ? hi : deep;
        c.beginPath(); c.arc(rnd() * S, rnd() * S, 0.45 + rnd() * 0.70, 0, Math.PI * 2); c.fill();
      }
    } else {
      for (let i = 0; i < 600; i++) {
        c.globalAlpha = 0.12 + rnd() * 0.18;
        c.fillStyle = rnd() < 0.5 ? '#FFFFFF' : deep;
        c.beginPath(); c.arc(rnd() * S, rnd() * S, 0.5 + rnd() * 0.9, 0, Math.PI * 2); c.fill();
      }
    }
    c.globalAlpha = 1;
    return lavaTexCanvas;
  }

  function loadBagImgs() {
    if (!bagBackImg) {
      bagBackImg = new Image();
      bagBackImg.src = 'assets/opp_bag_back.webp?v=7';
    }
    if (!bagFrontImg) {
      bagFrontImg = new Image();
      bagFrontImg.src = 'assets/opp_bag_front.webp?v=7';
    }
  }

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
    crumpled = false; crumpleLevel = 0; stretchAmt = 0; bagRipAnim = 0;
    bagSeed = 1.7 + (modelIdx + 1) * 2.37;
    cracks = []; jams = []; bagSmears = []; shards = []; burstPits = [];
    coreStreams = []; coreGrains = []; bagBobas = [];
    mashChunks = []; mixSwirls = []; mashLevel = 0;
    cellDmg = Array.from({ length: G }, () => new Float32Array(G));
    dents = []; strands = []; snapDrops = []; crumbs = [];
    mochiSplit = 0; mochiSplitTarget = 0; mochiSplitVel = 0; mochiPullY = 0; mochiPullYTarget = 0; mochiMilestone = 0;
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

  function getControlPanelFloorY() {
    let floorY = H - 212;
    try {
      if (typeof GameGlobal !== 'undefined' && typeof GameGlobal.__PLAY_DOCK_TOP_LOCAL === 'number' && GameGlobal.__PLAY_DOCK_TOP_LOCAL > 120) {
        floorY = GameGlobal.__PLAY_DOCK_TOP_LOCAL - 4;
      } else if (typeof document !== 'undefined') {
        const ctrl = document.getElementById('controls');
        const stg = document.getElementById('stage');
        if (ctrl && stg) {
          const cr = ctrl.getBoundingClientRect();
          const sr = stg.getBoundingClientRect();
          if (cr.height > 20 && cr.top > sr.top + 120) {
            floorY = cr.top - sr.top - 4;
          }
        }
      }
    } catch (_) {}
    return Math.max(cy + boxH * 0.45, Math.min(H - 16, floorY));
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

  // ---------- V7.7 电影级 3D 分离纤维拉丝引擎（错落融根 + 细腰收颈 + 独立立体圆柱光影 + 蛛网细丝，彻底告别扁平胶带纸条！）----------
  function updateViscousStrands(anchorX, anchorY, tipX, tipY, count = 4) {
    const m = M();
    const isElastic = m.phys === 'mochi' || m.mashStyle === 'stretch';
    const dist = Math.hypot(tipX - anchorX, tipY - anchorY);
    if (dist < (isElastic ? 14 : 34)) { strands = []; return; }
    const ang = Math.atan2(tipY - anchorY, tipX - anchorX);
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const perpX = -sinA, perpY = cosA;
    const tension = Math.min(1, dist / (isElastic ? 185 : 195));
    // 拉丝由 2~3 根饱满主纤维 + 6~8 根粗细错落的细丝组成，丝与丝之间留出真实透底空隙！
    const nStrands = isElastic ? 10 : Math.min(6, Math.max(4, count + 1));
    const next = [];
    for (let k = 0; k < nStrands; k++) {
      // 稳定伪随机种子（保证拖动过程中每根细丝连贯不闪烁！）
      const h1 = Math.sin(k * 12.9898 + 1.7) * 43758.5453;
      const r1 = h1 - Math.floor(h1); // 0..1
      const h2 = Math.sin(k * 78.233 + 3.1) * 43758.5453;
      const r2 = h2 - Math.floor(h2); // 0..1
      const h3 = Math.sin(k * 39.425 + 5.3) * 43758.5453;
      const r3 = h3 - Math.floor(h3); // 0..1

      const f = nStrands === 1 ? 0 : (k / (nStrands - 1)) - 0.5; // -0.5 .. +0.5
      // 外侧最细的蛛网丝在拉得很长时会自然绷断消失，更有真实拉丝张力！
      const isMain = k === 3 || k === 5 || (isElastic && k === 6);
      const isMed = !isMain && (k % 2 === 0);
      if (!isMain && !isMed && tension > 0.72 + r3 * 0.25) continue;

      const spreadRoot = (isElastic ? 56 : 36) * (0.85 + r1 * 0.30);
      const spreadTip = (isElastic ? 26 : 16) * (0.80 + r2 * 0.35);
      // 关键：每根丝的起止点沿拉伸方向大幅错落（彻底消灭“整齐竖直切口胶带感”！）
      const alongRoot = (r1 - 0.5) * (isElastic ? 28 : 16) - Math.abs(f) * 14;
      const alongTip = (r2 - 0.5) * (isElastic ? 16 : 10) - Math.abs(f) * 8;
      const perpOffRoot = (f + (r3 - 0.5) * 0.14) * spreadRoot;
      const perpOffTip = (f * 0.85 + (r1 - 0.5) * 0.16) * spreadTip;

      const ax = anchorX + perpX * perpOffRoot + cosA * alongRoot;
      const ay = anchorY + perpY * perpOffRoot + sinA * alongRoot;
      const tx = tipX + perpX * perpOffTip + cosA * alongTip;
      const ty = tipY + perpY * perpOffTip + sinA * alongTip;

      // 强烈真实沙漏收腰（粗根融进年糕 -> 中段骤然收细成圆柱丝线 -> 丝间清晰透底！）
      const neck = Math.max(0.22, 1 - tension * (isElastic ? 0.62 : 0.76));
      const baseW = isElastic
        ? (isMain ? (4.4 + r1 * 1.8) : isMed ? (2.1 + r2 * 1.1) : (0.85 + r3 * 0.75))
        : (isMain ? (2.6 + r1 * 1.1) : (0.85 + r2 * 0.8));

      next.push({
        ax, ay, tx, ty,
        wRoot: baseW * (isMain ? 2.55 : 2.1) * (0.85 + r2 * 0.3),
        wMid: Math.max(0.55, baseW * neck * (isMain ? 0.86 : 0.62)),
        wTip: baseW * (isMain ? 1.85 : 1.55) * (0.8 + r1 * 0.3),
        sag: (4 + tension * 14) * (0.65 + r3 * 0.85) + (f * 10),
        sway: (r2 - 0.5) * (isElastic ? 14 : 8) * (0.5 + tension * 0.6),
        alpha: isElastic
          ? (isMain ? 0.96 : isMed ? 0.86 : 0.68)
          : (isMain ? 0.78 : 0.52),
        isMain,
        isHair: !isMain && !isMed,
        beadT: 0.26 + r1 * 0.48,
        hasBead: isMed || (!isMain && r3 > 0.45),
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
          r: 1.8 + Math.random() * 2.0, life: 1,
        });
      }
    }
  }

  // ---------- V7.8 3D 丝滑融化纤维拉丝渲染（零发灰发褐污条、两端羽化无缝融进食物表皮！）----------
  function drawViscousStrand(ctx, s, colBody, colSpec, colShadow) {
    const ang = Math.atan2(s.ty - s.ay, s.tx - s.ax);
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    const mx = (s.ax + s.tx) * 0.5 + nx * (s.sway || 0);
    const my = (s.ay + s.ty) * 0.5 + s.sag + ny * (s.sway || 0) * 0.4;

    ctx.save();
    ctx.globalAlpha = s.alpha;

    // 极细蛛网丝：柔润丝滑单弧 + 极淡本色阴影（零生硬黑线！）
    if (s.isHair) {
      ctx.lineCap = 'round';
      const lgH = ctx.createLinearGradient(s.ax, s.ay, s.tx, s.ty);
      lgH.addColorStop(0, 'rgba(255,252,245,0)');
      lgH.addColorStop(0.18, colBody);
      lgH.addColorStop(0.82, colBody);
      lgH.addColorStop(1, 'rgba(255,252,245,0)');
      ctx.strokeStyle = lgH;
      ctx.lineWidth = Math.max(0.85, s.wMid * 1.15);
      ctx.beginPath();
      ctx.moveTo(s.ax, s.ay);
      ctx.quadraticCurveTo(mx, my, s.tx, s.ty);
      ctx.stroke();

      if (s.hasBead) {
        const t = s.beadT || 0.48;
        const bx = (1 - t) * (1 - t) * s.ax + 2 * (1 - t) * t * mx + t * t * s.tx;
        const by = (1 - t) * (1 - t) * s.ay + 2 * (1 - t) * t * my + t * t * s.ty;
        ctx.fillStyle = colBody;
        ctx.beginPath(); ctx.ellipse(bx, by, s.wMid * 1.6 + 0.8, s.wMid * 0.95 + 0.45, ang, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.78)';
        ctx.beginPath(); ctx.arc(bx - 0.35, by - 0.35, Math.max(0.55, s.wMid * 0.42), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }

    // 主丝 & 中丝：细腰悬链线 + 两端渐隐无缝融入（彻底杜绝大圆头与脏棕色阴影！）
    const p1x = s.ax * 0.72 + mx * 0.28, p1y = s.ay * 0.72 + my * 0.28;
    const p2x = s.tx * 0.72 + mx * 0.28, p2y = s.ty * 0.72 + my * 0.28;
    const traceFilament = (ox, oy, scale = 1) => {
      const wr = s.wRoot * 0.72 * scale, wm = s.wMid * 0.85 * scale, wt = s.wTip * 0.72 * scale;
      ctx.beginPath();
      ctx.moveTo(s.ax + nx * wr + ox, s.ay + ny * wr + oy);
      ctx.bezierCurveTo(
        p1x + nx * wm * 1.1 + ox, p1y + ny * wm * 1.1 + oy,
        p2x + nx * wm * 1.1 + ox, p2y + ny * wm * 1.1 + oy,
        s.tx + nx * wt + ox, s.ty + ny * wt + oy
      );
      ctx.lineTo(s.tx - nx * wt + ox, s.ty - ny * wt + oy);
      ctx.bezierCurveTo(
        p2x - nx * wm * 1.1 + ox, p2y - ny * wm * 1.1 + oy,
        p1x - nx * wm * 1.1 + ox, p1y - ny * wm * 1.1 + oy,
        s.ax - nx * wr + ox, s.ay - ny * wr + oy
      );
      ctx.closePath();
    };

    // 1. 极轻柔同色暖影（淡雅透明，绝不发黑发棕！）
    traceFilament(1.0, 2.8, 1.03);
    ctx.fillStyle = colShadow || 'rgba(186, 148, 108, 0.14)';
    ctx.globalAlpha = s.alpha * 0.42;
    ctx.fill();

    // 2. 丝滑两端渐隐本色纤维体（从两端柔润溶出，绝无贴片硬切边！）
    ctx.globalAlpha = s.alpha;
    traceFilament(0, 0, 1);
    const bodyG = ctx.createLinearGradient(s.ax, s.ay, s.tx, s.ty);
    bodyG.addColorStop(0, 'rgba(255,252,246,0)');
    bodyG.addColorStop(0.16, colBody);
    bodyG.addColorStop(0.50, colSpec || colBody);
    bodyG.addColorStop(0.84, colBody);
    bodyG.addColorStop(1, 'rgba(255,252,246,0)');
    ctx.fillStyle = bodyG;
    ctx.fill();

    // 3. 极细水润柔光丝脊
    ctx.strokeStyle = 'rgba(255, 255, 254, 0.56)';
    ctx.lineWidth = Math.max(0.55, s.wMid * 0.28);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s.ax + nx * s.wRoot * 0.22, s.ay + ny * s.wRoot * 0.22);
    ctx.bezierCurveTo(
      p1x + nx * s.wMid * 0.30, p1y + ny * s.wMid * 0.30,
      p2x + nx * s.wMid * 0.30, p2y + ny * s.wMid * 0.30,
      s.tx + nx * s.wTip * 0.22, s.ty + ny * s.wTip * 0.22
    );
    ctx.stroke();

    ctx.restore();
  }

  // ---------- V7.9 芝士烤年糕专属「真实两半拉裂 · 有机交错马苏里拉芝士瀑布拉丝」----------
  // 直接绑定左右两半实拍年糕内缝实时坐标并深嵌 28px（绝不断开留缝！），粗细交错 + 真实透底扯孔 + 柔润奶白 3D 体积感！
  function drawMochiSplitCheeseBridge(ctx, splitPx, leftInnerX, rightInnerX, pullY = 0) {
    if (splitPx <= 1.5) return;
    const t = Math.min(1, splitPx / 170);
    // 深入左右两半实拍烤年糕内侧 28px，并随上下 2D 拖拽同步斜向牵拉，无论拉多长两头永远严丝合缝！
    const xL = leftInnerX - 28;
    const xR = rightInnerX + 28;
    const cyL = cy - pullY * 0.35;
    const cyR = cy + pullY * 0.65;
    const cyM = (cyL + cyR) * 0.5;
    const midX = (xL + xR) * 0.5;
    const span = Math.max(10, xR - xL);
    const halfH = boxH * (0.37 - t * 0.055);
    const waistH = halfH * Math.max(0.24, 0.76 - t * 0.50);
    const sagAll = 3 + t * 18;

    ctx.save();
    // 1. 夹心芝士下方极柔和的暖桌影
    const shG = ctx.createRadialGradient(midX, cyM + waistH + 16, 8, midX, cyM + waistH + 16, span * 0.52);
    shG.addColorStop(0, `rgba(148, 108, 66, ${0.14 * t})`);
    shG.addColorStop(1, 'rgba(148, 108, 66, 0)');
    ctx.fillStyle = shG;
    ctx.beginPath(); ctx.ellipse(midX, cyM + waistH + 16, span * 0.48, 13, 0, 0, Math.PI * 2); ctx.fill();

    // 2. 4 条粗细不均、有真实沙漏收腰与有机波浪的「主熔化马苏里拉厚奶带」
    const bands = [
      { yL: -0.64, yR: -0.52, yM: -0.46, wRoot: 24, wMid: 8.5,  sag: 0.45, tint: 0 },
      { yL: -0.14, yR: -0.26, yM: -0.10, wRoot: 30, wMid: 12.5, sag: 0.72, tint: 1 },
      { yL:  0.26, yR:  0.14, yM:  0.22, wRoot: 28, wMid: 11.0, sag: 0.92, tint: 0 },
      { yL:  0.66, yR:  0.56, yM:  0.58, wRoot: 22, wMid: 7.5,  sag: 1.12, tint: 1 },
    ];
    for (const b of bands) {
      const y0 = cyL + b.yL * halfH;
      const y1 = cyR + b.yR * halfH;
      const ym = cyM + b.yM * waistH + sagAll * b.sag;
      const wr = b.wRoot * (1 - t * 0.16);
      const wm = Math.max(2.2, b.wMid * (1 - t * 0.56));

      const traceBand = (oy = 0, scale = 1) => {
        ctx.beginPath();
        ctx.moveTo(xL, y0 - wr * scale + oy);
        ctx.bezierCurveTo(
          xL + span * 0.28, ym - wm * 1.15 * scale + oy,
          xR - span * 0.28, ym - wm * 1.15 * scale + oy,
          xR, y1 - wr * scale + oy
        );
        ctx.lineTo(xR, y1 + wr * scale + oy);
        ctx.bezierCurveTo(
          xR - span * 0.28, ym + wm * 1.15 * scale + oy,
          xL + span * 0.28, ym + wm * 1.15 * scale + oy,
          xL, y0 + wr * scale + oy
        );
        ctx.closePath();
      };

      traceBand(2.2, 1.04);
      ctx.fillStyle = 'rgba(218, 184, 134, 0.26)';
      ctx.fill();

      traceBand(0, 1);
      const bg = ctx.createLinearGradient(midX, ym - wr, midX, ym + wr);
      bg.addColorStop(0, '#FFFFFF');
      bg.addColorStop(0.28, b.tint ? '#FFFBF0' : '#FFF7E2');
      bg.addColorStop(0.76, b.tint ? '#FBECC8' : '#F8E4B4');
      bg.addColorStop(1, '#E8C98F');
      ctx.fillStyle = bg;
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = Math.max(1.0, wm * 0.34);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(xL, y0 - wr * 0.42);
      ctx.bezierCurveTo(
        xL + span * 0.28, ym - wm * 0.46,
        xR - span * 0.28, ym - wm * 0.46,
        xR, y1 - wr * 0.42
      );
      ctx.stroke();
    }

    const crossStrands = [
      [-0.78, -0.34, -0.52, 2.2, 0.55],
      [-0.42, -0.02, -0.24, 1.4, 0.68],
      [-0.22, -0.62, -0.36, 1.2, 0.42],
      [-0.04,  0.34,  0.14, 2.5, 0.85],
      [ 0.10, -0.18, -0.02, 1.3, 0.72],
      [ 0.38,  0.04,  0.22, 1.8, 0.90],
      [ 0.52,  0.76,  0.64, 1.5, 1.08],
      [ 0.78,  0.36,  0.54, 1.1, 1.02],
      [-0.56,  0.12, -0.18, 1.0, 0.62],
    ];
    ctx.lineCap = 'round';
    for (let i = 0; i < crossStrands.length; i++) {
      const [yLf, yRf, yMf, w0, sagM] = crossStrands[i];
      if (w0 < 1.35 && t > 0.80 + (i % 3) * 0.08) continue;
      const y0 = cyL + yLf * halfH;
      const y1 = cyR + yRf * halfH;
      const ym = cyM + yMf * waistH + sagAll * sagM;
      const w = Math.max(0.75, w0 * (1 - t * 0.42));

      ctx.strokeStyle = 'rgba(226, 194, 142, 0.34)';
      ctx.lineWidth = w + 1.2;
      ctx.beginPath(); ctx.moveTo(xL, y0 + 1.2); ctx.quadraticCurveTo(midX, ym + 1.4, xR, y1 + 1.2); ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 252, 244, 0.94)';
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(xL, y0); ctx.quadraticCurveTo(midX, ym, xR, y1); ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.86)';
      ctx.lineWidth = Math.max(0.45, w * 0.38);
      ctx.beginPath(); ctx.moveTo(xL, y0 - w * 0.22); ctx.quadraticCurveTo(midX, ym - w * 0.22, xR, y1 - w * 0.22); ctx.stroke();
    }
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
    // V7.5 按食物真实材质物理区分：只有真正的酥皮/冰晶脆壳（shatter）才会裂成碎块！
    // 软糯拉丝（芋泥球/黑糖珍珠）与多汁软嫩（荷包蛋/砂糖橘/青提/蓝莓/糯玉米）绝不切多边形碎片，而是走软压爆汁/弹糯拉丝！
    if (m.phys !== 'burst' || m.mashStyle !== 'shatter' || !mesh.length || !cellDmg.length) return 0;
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
    crumpleLevel = Math.min(1, crumpleLevel + 0.48);
    mochiSplitTarget = 0; mochiSplit *= 0.25; mochiPullYTarget = 0; mochiPullY *= 0.25;
    const isMochiPhys = m.phys === 'mochi';
    const isSoftBurst = m.phys === 'burst' && (m.mashStyle === 'stretch' || m.mashStyle === 'juicy');
    const twist = (Math.random() < 0.5 ? 1 : -1) * (isSoftBurst ? 0.24 : isMochiPhys ? (0.64 + crumpleLevel * 0.46) : (0.72 + crumpleLevel * 0.45));
    const lobePhase = Math.random() * Math.PI * 2;
    for (let r = 0; r <= G; r++) {
      for (let c = 0; c <= G; c++) {
        const p = mesh[r][c];
        const ox = p.rx - cx, oy = p.ry - cy;
        const dist = Math.hypot(ox, oy);
        const normD = dist / (Math.max(boxW, boxH) * 0.5 + 1);
        const ang = Math.atan2(oy, ox) + twist * (1.15 - normD * 0.65);
        // 烤年糕/芭乐揉团：真实掌心拧揉成饱满深褶皱软团并保持定型！软弹爆汁款柔和压扁微扩；酥皮款掌指拧团揉碎！
        const pinchWave = isSoftBurst
          ? (0.86 + Math.sin(ang * 3 + lobePhase) * 0.08 + Math.cos(normD * 4 + r) * 0.04)
          : isMochiPhys
            ? (0.50 + Math.sin(ang * 3 + lobePhase) * 0.16 + Math.cos(normD * 5 + r * 0.8) * 0.08)
            : (0.42 + Math.sin(ang * 4 + lobePhase) * 0.13 + Math.cos(normD * 6 + r) * 0.06);
        const targetDist = dist * Math.max(isSoftBurst ? 0.64 : isMochiPhys ? 0.34 : 0.24, pinchWave);
        const tx = Math.cos(ang) * targetDist;
        const ty = Math.sin(ang) * targetDist;
        p.restDx = tx - ox;
        p.restDy = ty - oy;
        p.vx += (p.restDx - p.dx) * (isMochiPhys ? 0.48 : 0.36);
        p.vy += (p.restDy - p.dy) * (isMochiPhys ? 0.48 : 0.36);
      }
    }

    if (m.phys === 'burst') {
      const style = m.mashStyle || 'shatter';
      for (const n of nodes) {
        if (!n.cracked) {
          n.cracked = true;
          if (style === 'shatter') {
            const ang = Math.random() * Math.PI * 2, len = 0.14;
            cracks.push({ u0: n.u, v0: n.v, u1: n.u + Math.cos(ang) * len * 0.5, v1: n.v + Math.sin(ang) * len * 0.5, u2: n.u + Math.cos(ang + 0.3) * len, v2: n.v + Math.sin(ang + 0.3) * len, ice: m.shellFx === 'ice', node: n, alpha: 1 });
          }
        }
        n.burst = true;
      }
      if (style === 'shatter') {
        // 仅酥皮/冰晶脆壳款（蛋黄酥/咸鸭蛋/马卡龙/琥珀糖/山茶花/冰糖雪球）揉碎成实拍碎块！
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
        mashLevel = Math.min(1, Math.max(mashLevel + 0.45, 0.72));
      } else {
        // 软糯拉丝（芋泥球/黑糖珍珠）与多汁软嫩（荷包蛋/砂糖橘/青提/蓝莓/糯玉米）：整体压扁爆汁/出泥拉丝，绝不切成碎片！
        for (let i = 0; i < 4; i++) {
          const pu = m.id === 'sq_friedegg' ? (0.42 + Math.random() * 0.24) : (0.28 + Math.random() * 0.44);
          const pv = m.id === 'sq_friedegg' ? (0.36 + Math.random() * 0.28) : (0.28 + Math.random() * 0.44);
          spawnBurstPit(pu, pv, 2);
        }
        mashLevel = Math.min(0.68, Math.max(mashLevel + 0.28, 0.48));
      }
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        spawnMixSwirl(cx + Math.cos(a) * (16 + Math.random() * 54), cy + Math.sin(a) * (16 + Math.random() * 54), -Math.sin(a) * 5, Math.cos(a) * 5, true);
      }
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        spawnJamBlob(cx + Math.cos(a) * (24 + Math.random() * 52), cy + Math.sin(a) * (24 + Math.random() * 56), Math.cos(a) * 5.2, Math.sin(a) * 5.2, true);
      }
      if (m.fillFx === 'boba') {
        spawnBagBobas(cx, cy, 16, bagged ? 0 : 8);
      } else if (m.id === 'sq_corn') {
        spawnBagBobas(cx, cy, 12, 0);
      }
      // 揉扁/挤爆后拉出丝滑粘稠拉丝（拉丝类更饱满长丝！）
      const a0 = Math.random() * Math.PI * 2;
      updateViscousStrands(cx, cy, cx + Math.cos(a0) * (style === 'stretch' ? 112 : 92), cy + Math.sin(a0) * (style === 'stretch' ? 96 : 80), style === 'stretch' ? 6 : 4);
      ASMR.squishySound(m.id, 'burst', 0);
      ASMR.squishyKnead(m.id, 16, 0);
      if (bagged) ASMR.bagCrinkle(1.2, 0);
      if (!bagged) host.burst(cx, cy, m.shard, 14, { wet: m.fillFx !== 'paste' && m.fillFx !== 'cream' });
      const label = style === 'stretch' ? '揉扁拉丝爆浆!' : style === 'juicy' ? '整颗挤爆多汁!' : '揉碎混合爆浆!';
      host.addScore(18, cx, cy - 30, label, m.shard);
      host.triggerSurprise && host.triggerSurprise('squishy', cx, cy - 26, { chance: 0.22 });
      host.shake(style === 'shatter' ? 4.8 : 3.4);
    } else if (m.phys === 'mochi') {
      const a0 = Math.random() * Math.PI * 2;
      updateViscousStrands(cx - Math.cos(a0) * 34, cy - Math.sin(a0) * 28, cx + Math.cos(a0) * 46, cy + Math.sin(a0) * 36, 4);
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
    const isStretchBurst = m.phys === 'burst' && m.mashStyle === 'stretch';
    const isJuicyBurst = m.phys === 'burst' && m.mashStyle === 'juicy';
    const radius = isMochi ? 192 : isStretchBurst ? 166 : isJuicyBurst ? 150 : 136;
    const pullGain = isMochi ? 1.95 : isStretchBurst ? 1.48 : isJuicyBurst ? 1.18 : 0.92;
    const plasticGain = isMochi ? 0.64 : isStretchBurst ? 0.42 : isJuicyBurst ? 0.30 : 0.24;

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
      if (activeT && touches.size < 2) {
        const dragD = Math.hypot(px - activeT.sx, py - activeT.sy);
        if (isStretchBurst && dragD > 20) {
          // 芋泥奶酪球 & 黑糖珍珠捏：低阈值直接拉出丰盈弹性拉丝！
          updateViscousStrands(activeT.sx, activeT.sy, px, py, 5);
          if (spd > 2.2) ASMR.mochiStretch(spd, pan);
        } else if (dragD > 46) {
          updateViscousStrands(activeT.sx, activeT.sy, px, py, 3);
        }
      }
      if (spd > 5) ASMR.jamSlosh(Math.min(1, spd / 16), pan);
    }

    // 烤年糕 / 芭乐：烤年糕走「真实两半分离 + 中缝奶白芝士瀑布拉丝」；奶油芭乐走平滑弹性拉长！
    if (isMochi && activeT) {
      if (touches.size < 2) {
        const pullDx = px - activeT.sx, pullDy = py - activeT.sy;
        const pullDist = Math.hypot(pullDx, pullDy);
        const maxSplit = bagged ? Math.min(92, W * 0.24) : Math.min(144, W * 0.38);
        const nextStretch = Math.min(100, Math.round((pullDist / (maxSplit * 0.95)) * 100));
        if (Math.abs(nextStretch - stretchAmt) >= 3) { stretchAmt = nextStretch; host.refreshUI(); }
        if (m.id === 'sq_mochi') {
          // 烤年糕 V8.4 超大行程 2D 全向弹力拉丝：默认裸手直接畅快大行程拉开（绝不被袋子卡住），套袋时严格留在袋腔内不破袋！
          const mochiMax = bagged ? Math.min(72, W * 0.19) : Math.min(164, W * 0.42);
          const pctStretch = Math.min(100, Math.round((pullDist / (mochiMax * 0.88)) * 100));
          if (Math.abs(pctStretch - stretchAmt) >= 3) { stretchAmt = pctStretch; host.refreshUI(); }
          if (pullDist > 8) {
            crumpled = false; crumpleLevel = Math.max(0, crumpleLevel - 0.10);
            mochiSplitTarget = Math.min(mochiMax, pullDist * 1.25);
            mochiPullYTarget = Math.max(-48, Math.min(48, pullDy * 0.52));
            strands = [];
            if (spd > 1.8) ASMR.mochiStretch(spd, pan);
            if (pctStretch >= 55 && mochiMilestone < 1) {
              mochiMilestone = 1; vibrateTap('light');
              host.addScore(6, cx, cy - 34, '超长拉丝!', '#D97706');
            } else if (pctStretch >= 92 && mochiMilestone < 2) {
              mochiMilestone = 2; vibrateTap('medium'); host.shake(2.2);
              host.addScore(12, cx, cy - 38, '芝士瀑布!', '#C2410C');
            }
          }
        } else if (pullDist > 16) {
          // 奶油芭乐：平滑 S 型渐变权重柔弹拉伸 + 柔润粉色奶霜拉丝！
          const ux = pullDx / pullDist, uy = pullDy / pullDist;
          const perpX = -uy, perpY = ux;
          const elong = Math.min(1, pullDist / (boxW * 0.58));
          for (let r = 0; r <= G; r++) for (let c = 0; c <= G; c++) {
            const p = mesh[r][c];
            const ox = p.rx - cx, oy = p.ry - cy;
            const along = ox * ux + oy * uy;
            const across = ox * perpX + oy * perpY;
            const wSmooth = 1 / (1 + Math.exp(-(along + boxW * 0.05) / (boxW * 0.22)));
            const targetDx = (ux * (along * 0.38 + 20) * elong - perpX * across * 0.22 * elong) * wSmooth;
            const targetDy = (uy * (along * 0.38 + 20) * elong - perpY * across * 0.22 * elong) * wSmooth;
            p.restDx = p.restDx * 0.82 + Math.max(-138, Math.min(138, targetDx)) * 0.18;
            p.restDy = p.restDy * 0.82 + Math.max(-138, Math.min(138, targetDy)) * 0.18;
          }
          updateViscousStrands(activeT.sx * 0.45 + cx * 0.55, activeT.sy * 0.45 + cy * 0.55, px, py, 5);
          if (spd > 2) ASMR.mochiStretch(spd, pan);
        }
      }
      if (isDown) host.addScore(3, px, py - 18, '糯叽叽拉丝!', m.id === 'sq_guava' ? '#BE185D' : '#C2410C');
    }

    if (bagged && spd > 5) ASMR.bagCrinkle(Math.min(1, spd / 22), pan);
    if (spd > 5 && m.phys === 'burst') ASMR.squish(Math.min(0.85, spd / 22), pan);
  }

  function interactBurstAt(px, py, vx, vy, isDown) {
    const m = M();
    if (m.phys !== 'burst') return;
    const style = m.mashStyle || 'shatter';
    const isShatter = style === 'shatter';
    const pan = Math.max(-0.7, Math.min(0.7, (px - cx) / (W * 0.45)));
    let cracked = 0, bursted = 0;
    for (const n of nodes) {
      const [nx, ny] = uvToScreen(n.u, n.v);
      if (Math.hypot(nx - px, ny - py) > (isDown ? 56 : 44)) continue;
      if (!n.cracked) {
        n.cracked = true; cracked++;
        const isIce = m.shellFx === 'ice';
        // 仅酥皮/冰晶脆壳款（shatter）画硬壳裂纹和硬碎片；软弹爆汁/拉丝款改走晶莹果液珠 + 柔弹破口！
        if (isShatter) {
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
          const shCnt = isIce ? 6 : 4;
          for (let k = 0; k < shCnt; k++) {
            const a = Math.random() * Math.PI * 2, spd = (bagged ? 1.1 : 2.2) + Math.random() * (bagged ? 2.4 : 4.2);
            shards.push({
              x: nx, y: ny, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - (bagged ? 0.9 : 2.0),
              rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.22,
              sz: (isIce ? 3.2 : 2.6) + Math.random() * 3.0,
              col: isIce ? (k % 2 === 0 ? 'rgba(235, 252, 255, 0.88)' : m.shard) : (k % 2 === 0 ? (m.crustEdge || '#A45A18') : '#E4B06C'),
              kind: isIce ? 'ice' : 'wax',
              life: 1,
            });
          }
        } else {
          // 软弹爆汁/拉丝款：冒出晶莹小液滴/果粒珠，零干硬碎壳片！
          for (let k = 0; k < 4; k++) {
            const a = Math.random() * Math.PI * 2, spd = (bagged ? 1.0 : 2.0) + Math.random() * 2.4;
            shards.push({
              x: nx, y: ny, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 0.8,
              rot: 0, vr: 0,
              sz: 2.2 + Math.random() * 2.4,
              col: k % 2 === 0 ? (m.lavaCore || m.shard) : (m.lavaHi || '#FFF6D8'),
              kind: 'drop',
              life: 0.95,
            });
          }
        }
        // 流心荷包蛋把流心破口收拢在中心太阳蛋黄区，不让蛋白边缘凭空裂出黑洞！
        const pitU = m.id === 'sq_friedegg' ? (0.52 + (n.u - 0.52) * 0.42) : n.u;
        const pitV = m.id === 'sq_friedegg' ? (0.48 + (n.v - 0.48) * 0.42) : n.v;
        spawnBurstPit(pitU, pitV, isShatter ? 1 : 2);
        if (m.fillFx === 'boba') spawnBagBobas(nx, ny, 4, bagged ? 0 : 1);
        else if (m.id === 'sq_corn') spawnBagBobas(nx, ny, 3, 0);
        // 真实局部弹性冲击微震波（软弹/拉丝款弹性波动更柔和Q弹！）
        for (let r = 0; r <= G; r++) for (let c = 0; c <= G; c++) {
          const mp = mesh[r][c], mx0 = mp.rx + mp.dx, my0 = mp.ry + mp.dy;
          const dd = Math.hypot(mx0 - nx, my0 - ny);
          if (dd < 84 && dd > 1) {
            const ff = (1 - dd / 84) * (isShatter ? 3.4 : 4.6);
            mp.vx += ((mx0 - nx) / dd) * ff;
            mp.vy += ((my0 - ny) / dd) * ff;
          }
        }
      } else if (!n.burst) {
        n.burst = true; bursted++;
        const fillFx = m.fillFx || 'juice';
        const pitU = m.id === 'sq_friedegg' ? (0.52 + (n.u - 0.52) * 0.46) : n.u;
        const pitV = m.id === 'sq_friedegg' ? (0.48 + (n.v - 0.48) * 0.46) : n.v;
        spawnBurstPit(pitU, pitV, 2);
        if (fillFx === 'cream') {
          spawnJamBlob(nx, ny, vx * 0.35, vy * 0.35, false);
        } else if (fillFx === 'paste') {
          spawnJamBlob(nx, ny, vx * 0.30, vy * 0.30, true);
        } else {
          spawnJamBlob(nx, ny, vx * 0.45, vy * 0.45, true);
        }
        if (fillFx === 'boba') {
          spawnBagBobas(nx, ny, 7, bagged ? 0 : 4);
        } else if (m.id === 'sq_corn') {
          spawnBagBobas(nx, ny, 5, 0);
        }
        // 爆开瞬间给软体网格施加真实弹性鼓胀回弹波！
        for (let r = 0; r <= G; r++) for (let c = 0; c <= G; c++) {
          const mp = mesh[r][c], mx0 = mp.rx + mp.dx, my0 = mp.ry + mp.dy;
          const dd = Math.hypot(mx0 - nx, my0 - ny);
          if (dd < 98 && dd > 1) {
            const ff = (1 - dd / 98) * (isShatter ? 5.2 : 6.4);
            mp.vx += ((mx0 - nx) / dd) * ff;
            mp.vy += ((my0 - ny) / dd) * ff;
          }
        }
        // 仅酥皮/冰晶款超过 50% 切入揉碎碎块；软弹爆汁/拉丝款改为漫溢漩涡混合与滚珠，绝不切碎！
        const burstRatio = nodes.filter(nd => nd.burst).length / (nodes.length || 1);
        if (isShatter && burstRatio >= 0.50) {
          mashAt(nx, ny, vx, vy, 0.85);
        } else if (!isShatter) {
          spawnMixSwirl(nx, ny, vx, vy, false);
          mashLevel = Math.min(0.62, Math.max(mashLevel, burstRatio * 0.55));
        }
        ASMR.squishySound(m.id, 'burst', pan);
        vibrateTap('medium');
        if (!bagged) host.burst(nx, ny, m.shard, 8, { wet: fillFx !== 'cream' && fillFx !== 'paste' });
      }
    }
    if (cracked === 0 && bursted === 0 && (isDown || Math.hypot(vx, vy) > 6)) {
      const burstRatio = nodes.filter(n => n.burst).length / (nodes.length || 1);
      if (burstRatio >= 0.45) {
        const broke = isShatter ? mashAt(px, py, vx, vy, isDown ? 1.05 : 0.65) : 0;
        if (broke > 0 || Math.random() < (isDown ? 0.78 : 0.36)) {
          spawnMixSwirl(px, py, vx, vy, isDown);
          if (Math.random() < 0.38) spawnJamBlob(px, py, vx * 0.4, vy * 0.4, isDown);
          ASMR.squishyKnead(m.id, Math.hypot(vx, vy) + (isDown ? 8 : 0), pan);
          if (broke > 0) {
            vibrateTap('light');
            host.addScore(4, cx, cy - boxH * 0.62, mashLevel > 0.65 ? '揉匀出沙!' : '揉碎出馅!', m.shard);
            host.refreshUI();
          }
        }
      }
    }
    if (cracked > 0) {
      ASMR.squishySound(m.id, isShatter ? 'crack' : 'burst', pan);
      vibrateTap('light');
      const crackWord = isShatter ? '咔嚓!' : (style === 'stretch' ? '软糯Q弹!' : '啵叽爆汁!');
      host.addScore(cracked * 3, cx + (px - cx) * 0.35, cy - boxH * 0.56, crackWord, m.shard);
      host.triggerSurprise && host.triggerSurprise('squishy', px, py - 20, { chance: 0.12 });
      host.shake(Math.min(3.2, 1.2 + cracked * 0.7));
      host.refreshUI();
    }
    if (bursted > 0) {
      host.addScore(bursted * 6, cx + (px - cx) * 0.3, cy - boxH * 0.62, m.jamName, m.shard);
      host.triggerSurprise && host.triggerSurprise('squishy', px, py - 24, { chance: 0.18 });
      host.shake(2.6);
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
            const [mu, mv] = screenToUv(mx, my);
            spawnBurstPit(mu, mv, 2);
            spawnCoreSpill(mx, my, px * 6, py * 6, true);
            if (m.fillFx === 'boba') spawnBagBobas(mx, my, 4, 2);
            else if (m.id === 'sq_corn') spawnBagBobas(mx, my, 4, 0);
            ASMR.squishySound(m.id, 'crack', -0.45);
            ASMR.squishySound(m.id, 'burst', 0.45);
            vibrateTap('heavy');
          } else {
            ASMR.mochiStretch(10, -0.35);
            vibrateTap('light');
          }
          if (bagged) ASMR.bagCrinkle(1.05, 0);
          host.shake(3.8);
          host.addScore(6, mx, my - 26, '双手挤爆!', m.shard || '#FF5C85');
        }
        touchRipples.push({ x: mx, y: my, r: 10, maxR: 56, life: 1, dual: true });
      } else if (isStretch) {
        // 双手向外扯开：烤年糕直接拉开两半呈现夹心芝士瀑布；其他款式拉出食物本色细丝！
        if (dist > 52 && (m.phys === 'mochi' || m.phys === 'burst')) {
          if (m.id === 'sq_mochi') {
            const maxSplit = bagged ? Math.min(96, W * 0.25) : Math.min(148, W * 0.39);
            mochiSplitTarget = Math.min(maxSplit, Math.max(mochiSplitTarget, (dist - 36) * 0.88));
            strands = [];
            const nextStretch = Math.min(100, Math.round((mochiSplitTarget / maxSplit) * 100));
            if (Math.abs(nextStretch - stretchAmt) >= 4) { stretchAmt = nextStretch; host.refreshUI(); }
          } else {
            updateViscousStrands(x1, y1, x2, y2, 4);
            if (m.phys === 'mochi') {
              const nextStretch = Math.min(100, Math.round(((dist - 40) / (boxW * 0.85)) * 100));
              if (Math.abs(nextStretch - stretchAmt) >= 4) { stretchAmt = nextStretch; host.refreshUI(); }
            }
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
    const style = m.mashStyle || 'shatter';
    const burstPct = Math.round((nodes.filter(n => n.burst).length / (nodes.length || 1)) * 100);
    const statHtml = style === 'shatter'
      ? (pct > 15 ? `<span>脆皮完整 <b>${pct}%</b></span>` : `<span>揉碎混合 <b>${Math.round(mashLevel * 100)}%</b></span>`)
      : style === 'stretch'
        ? `<span>爆浆拉丝 <b>${burstPct}%</b></span>`
        : `<span>爆汁饱满 <b>${burstPct}%</b></span>`;
    const mashBtnTxt = style === 'shatter' ? '✊ 揉碎' : (style === 'stretch' ? '✊ 揉拉' : '✊ 挤爆');
    const resetBtnTxt = style === 'shatter' ? '✨ 重裹' : '✨ 复原';
    return `${pills}<div class="sub-stat-bar">${statHtml}<span class="stat-hint">${modeTag}</span></div><div class="sub-actions wide-grid"><button class="${thCls}" data-act="twohand">👐 双手</button><button class="act-btn" data-act="crumple">${mashBtnTxt}</button><button class="act-btn" data-act="bag">${bagged ? '🛍️ 拆袋' : '🛍️ 套袋'}</button><button class="act-btn primary-press" data-act="redip">${resetBtnTxt}</button></div>`;
  }

  function onAction(act, val) {
    if (act === 'model') {
      modelIdx = +val; bagged = M().phys !== 'cookie' && M().id !== 'sq_mochi'; buildMesh(); glazeAnim = 1; ASMR.glazePour(0);
      host.setHint && host.setHint(M().hint); host.refreshUI();
    } else if (act === 'redip') {
      buildMesh(); glazeAnim = 1; ASMR.glazePour(0);
      host.toast(M().phys === 'cookie' ? `已换上全新完整「${M().name}」 🍪` : `已复原「${M().name}」并重裹脆皮 ✨`);
      host.refreshUI();
    } else if (act === 'bag') {
      bagged = !bagged;
      if (!bagged) {
        bagRipAnim = 1;
        if (ASMR.peelStripSnap) ASMR.peelStripSnap(0);
        ASMR.bagCrinkle(1.35, 0);
        vibrateTap('medium');
      } else {
        bagRipAnim = 0;
        ASMR.bagCrinkle(1.15, 0);
        vibrateTap('light');
      }
      host.toast(bagged ? '套上磨砂热封捏捏袋 · 沙沙脆响' : '✂️ 撕开包装袋 · 支持双指爆挤与超长拉丝！');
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
    if (idx >= 0) { modelIdx = idx; bagged = M().phys !== 'cookie' && M().id !== 'sq_mochi'; buildMesh(); }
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
    if (bagRipAnim > 0) bagRipAnim = Math.max(0, bagRipAnim - dt * 2.6);
    if (twoHandCd > 0) twoHandCd = Math.max(0, twoHandCd - dt);
    for (const pit of burstPits) {
      pit.r += (pit.targetR - pit.r) * Math.min(1, dt * 8.5);
      pit.ooze = Math.min(1, pit.ooze + dt * (pit.stage >= 2 ? 0.55 : 0.15));
    }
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
    const restDecay = m.phys === 'bread'
      ? Math.pow(0.55, dt)
      : (crumpled ? 0.9994 : (m.phys === 'mochi' ? Math.pow(0.955, dt) : Math.pow(0.88, dt)));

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

    // 套袋时严格留在袋内留白区；拆袋后允许果汁/流心自然向外溢出摊开至功能框上方桌面！
    const ctrlFloorY = getControlPanelFloorY();
    const limX = bagged ? (boxW * 0.54) : Math.max(boxW * 0.88, W * 0.46);
    const limYTop = bagged ? (cy - boxH * 0.52) : Math.max(92, cy - H * 0.36);
    const limYBot = bagged ? (cy + boxH * 0.52) : (ctrlFloorY - 18);
    for (const j of jams) {
      j.r += (j.targetR - j.r) * Math.min(1, dt * 6.5);
      j.x += j.vx; j.y += j.vy; j.vx *= 0.85; j.vy *= 0.85;
      if (j.x < cx - limX) { j.x = cx - limX; j.vx *= -0.35; }
      if (j.x > cx + limX) { j.x = cx + limX; j.vx *= -0.35; }
      if (j.y < limYTop) { j.y = limYTop; j.vy *= -0.35; }
      if (j.y > limYBot) { j.y = limYBot; j.vy *= -0.35; }
    }
    // 揉碎实拍碎块与漩涡混合内馅物理（袋内聚拢防散飞，拆袋后自由摊揉在功能框上方！）
    for (const ch of mashChunks) {
      ch.x += ch.vx; ch.y += ch.vy; ch.rot += ch.vr;
      ch.vx *= 0.86; ch.vy *= 0.86; ch.vr *= 0.88;
      ch.squash += (1 - ch.squash) * Math.min(1, dt * 6);
      if (ch.x < cx - limX) { ch.x = cx - limX; ch.vx *= -0.4; }
      if (ch.x > cx + limX) { ch.x = cx + limX; ch.vx *= -0.4; }
      if (ch.y < limYTop) { ch.y = limYTop; ch.vy *= -0.4; }
      if (ch.y > limYBot) { ch.y = limYBot; ch.vy *= -0.4; }
    }
    for (const sw of mixSwirls) {
      sw.x += sw.vx; sw.y += sw.vy; sw.rot += sw.vr;
      sw.vx *= 0.84; sw.vy *= 0.84; sw.vr *= 0.86;
      if (sw.x < cx - limX) { sw.x = cx - limX; sw.vx *= -0.3; }
      if (sw.x > cx + limX) { sw.x = cx + limX; sw.vx *= -0.3; }
      if (sw.y < limYTop) { sw.y = limYTop; sw.vy *= -0.3; }
      if (sw.y > limYBot) { sw.y = limYBot; sw.vy *= -0.3; }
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
        cg.y = Math.max(limYTop, Math.min(limYBot, cg.y));
      } else if (cg.y > ctrlFloorY - 4) {
        cg.y = ctrlFloorY - 4; cg.vy = 0;
      }
    }
    // 袋内/拆袋持久化黑糖珍珠 & 糯玉米粒物理：拆袋后精准落停并自然堆叠在底部功能框正上方（绝不掉进功能框后面！）
    if (bagBobas.length) {
      const bMinX = bagged ? (cx - limX + 6) : 16;
      const bMaxX = bagged ? (cx + limX - 6) : (W - 16);
      const bMinY = bagged ? (limYTop + 6) : 88;
      const bMaxY = bagged ? (limYBot - 6) : (ctrlFloorY - 8);
      for (const bp of bagBobas) {
        bp.vy += 0.28;
        bp.x += bp.vx; bp.y += bp.vy;
        bp.vx *= 0.96; bp.vy *= 0.96;
        if (bp.x < bMinX + bp.r) { bp.x = bMinX + bp.r; bp.vx = Math.abs(bp.vx) * 0.55; }
        if (bp.x > bMaxX - bp.r) { bp.x = bMaxX - bp.r; bp.vx = -Math.abs(bp.vx) * 0.55; }
        if (bp.y < bMinY + bp.r) { bp.y = bMinY + bp.r; bp.vy = Math.abs(bp.vy) * 0.45; }
        if (bp.y > bMaxY - bp.r) {
          bp.y = bMaxY - bp.r;
          bp.vy = Math.abs(bp.vy) > 1.2 ? -Math.abs(bp.vy) * 0.36 : 0;
          bp.vx *= 0.90;
        }
      }
      for (let iter = 0; iter < 2; iter++) {
        for (let i = 0; i < bagBobas.length; i++) {
          const a = bagBobas[i];
          for (let j = i + 1; j < bagBobas.length; j++) {
            const b = bagBobas[j];
            const dx = b.x - a.x, dy = b.y - a.y, minD = a.r + b.r;
            const d2 = dx * dx + dy * dy;
            if (d2 < minD * minD && d2 > 0.01) {
              const d = Math.sqrt(d2), ov = (minD - d) * 0.48;
              const ux = dx / d, uy = dy / d;
              a.x -= ux * ov; a.y -= uy * ov; b.x += ux * ov; b.y += uy * ov;
            }
          }
          if (a.x < bMinX + a.r) a.x = bMinX + a.r;
          if (a.x > bMaxX - a.r) a.x = bMaxX - a.r;
          if (a.y > bMaxY - a.r) a.y = bMaxY - a.r;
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

    if (m.id === 'sq_mochi') {
      // 真实弹性阻尼弹簧回弹（松手后 Q 弹微微回震，拉得越长回弹手感越爽！）
      if (!press) {
        if (mochiSplitTarget > 20) {
          mochiMilestone = 0;
        }
        mochiSplitTarget = 0;
        mochiPullYTarget = 0;
        const springF = (mochiSplitTarget - mochiSplit) * 28;
        mochiSplitVel = (mochiSplitVel + springF * dt) * Math.pow(0.06, dt);
        mochiSplit += mochiSplitVel * dt;
        if (mochiSplit < 0) { mochiSplit = 0; mochiSplitVel *= -0.35; }
        mochiPullY += (0 - mochiPullY) * Math.min(1, dt * 6);
      } else {
        mochiSplitVel = 0;
        mochiSplit += (mochiSplitTarget - mochiSplit) * Math.min(1, dt * 15);
        mochiPullY += (mochiPullYTarget - mochiPullY) * Math.min(1, dt * 12);
      }
      if (mochiSplit < 0.4 && !press) mochiSplit = 0;
    }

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

  // ---------- V6.2 真实棚拍皱褶磨砂 OPP 塑料袋引擎（实拍双层透明贴图 + 4×4 随手实时软体形变 + 无字纯净袋面！）----------
  function getBagMetrics() {
    const shrink = crumpleLevel * 18;
    const pinchPull = touches.size >= 2 ? 9 : (press ? 3 : 0);
    // 实拍贴图本身含锯齿封口边与四周柔影（约占 15% 留白），因此外框按美食宽高的 1.48 倍包裹，内部可视袋腔刚好宽裕包住捏捏！
    const padX = Math.max(boxW * 0.44, 72);
    const padY = Math.max(boxH * 0.44, 78);
    // 烤年糕套袋拉丝时袋身横向自然撑宽，严格包住两半不穿模！
    const mochiBagExpand = (M().id === 'sq_mochi' && mochiSplit > 2) ? Math.min(W * 0.24, mochiSplit * 0.95) : 0;
    const texW = Math.min(W * 0.99, boxW + padX * 2 - shrink - pinchPull + mochiBagExpand);
    const texH = Math.min(H * 0.80, boxH + padY * 2 - shrink + pinchPull * 0.4);
    const texX = cx - texW / 2;
    const texY = cy - texH / 2;
    // 内腔裁剪区（对应实拍袋内透明区域，保证爆浆和珍珠严严实实封在袋内、不溢出锯齿封边）
    const bw = texW * 0.72;
    const bh = texH * 0.68;
    const bx = cx - bw / 2;
    const by = cy - bh / 2;
    const flangeH = texH * 0.12;
    return { bx, by, bw, bh, flangeH, texX, texY, texW, texH };
  }

  function drawDeformedBagTexture(ctx, img, texX, texY, texW, texH, alpha = 1) {
    if (!img || !img.complete || !img.naturalWidth) return false;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const activePts = touches.size ? [...touches.values()] : [];
    const hasDeform = activePts.length > 0 || crumpleLevel > 0.04;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!hasDeform) {
      ctx.drawImage(img, texX, texY, texW, texH);
      ctx.restore();
      return true;
    }
    // 4×4 轻量化软体网格实时弯折真实塑料袋贴图（手指捏到哪、塑料袋真实皱褶就往哪收缩起皱！）
    const BG = 4;
    const pts = [];
    for (let r = 0; r <= BG; r++) {
      const row = [];
      for (let c = 0; c <= BG; c++) {
        const u = c / BG, v = r / BG;
        let x = texX + u * texW;
        let y = texY + v * texH;
        // 揉团时袋身自然向中心收束起波浪
        if (crumpleLevel > 0.02) {
          const ox = x - cx, oy = y - cy;
          const ang = Math.atan2(oy, ox);
          const pull = crumpleLevel * (0.11 + Math.sin(ang * 4 + bagSeed) * 0.045);
          x -= ox * pull;
          y -= oy * pull;
        }
        // 手指按压/双指挤捏时，附近塑料膜随指尖真实拉扯微凹
        for (const tp of activePts) {
          const dx = x - tp.x, dy = y - tp.y;
          const d = Math.hypot(dx, dy);
          const rad = Math.max(texW, texH) * 0.44;
          if (d < rad && d > 1) {
            const f = Math.pow(1 - d / rad, 1.8) * 14;
            x -= (dx / d) * f;
            y -= (dy / d) * f;
          }
        }
        row.push({ x, y, u: u * iw, v: v * ih });
      }
      pts.push(row);
    }
    for (let r = 0; r < BG; r++) {
      for (let c = 0; c < BG; c++) {
        const p00 = pts[r][c], p10 = pts[r][c + 1], p01 = pts[r + 1][c], p11 = pts[r + 1][c + 1];
        drawTexturedTri(ctx, img, p00.x, p00.y, p10.x, p10.y, p11.x, p11.y, p00.u, p00.v, p10.u, p10.v, p11.u, p11.v);
        drawTexturedTri(ctx, img, p00.x, p00.y, p11.x, p11.y, p01.x, p01.y, p00.u, p00.v, p11.u, p11.v, p01.u, p01.v);
      }
    }
    ctx.restore();
    return true;
  }

  function traceBagPouchPath(ctx, bx, by, bw, bh, inset = 0) {
    const x0 = bx + inset, y0 = by + inset, w = bw - inset * 2, h = bh - inset * 2;
    ctx.beginPath();
    ctx.roundRect(x0, y0, Math.max(4, w), Math.max(4, h), 14);
  }

  function drawPhotorealBagBack(ctx, mObj, alpha = 1) {
    loadBagImgs();
    if (drawDeformedBagTexture(ctx, bagBackImg, mObj.texX, mObj.texY, mObj.texW, mObj.texH, alpha)) return;
    // 首帧贴图尚未加载完时的轻量兜底
    ctx.save();
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillStyle = '#FFFFFF';
    traceBagPouchPath(ctx, mObj.bx, mObj.by, mObj.bw, mObj.bh, 0);
    ctx.fill();
    ctx.restore();
  }

  function drawBagCornerLabel(ctx, m, mObj, alpha = 1) {
    // 日式精品烘焙美学：极简印字落在高透明袋子左上角（热封边下方内侧，完全不遮挡食物主体！）
    const en = isEnLang();
    const title = en ? (m.bagStampEn || m.name) : (m.bagStamp || m.name);
    const sub = m.phys === 'bread'
      ? (en ? 'HANDMADE · SOFT' : '手作 · 松软')
      : (m.phys === 'mochi' || m.mashStyle === 'stretch')
        ? (en ? 'HANDMADE · GOOEY' : '手作 · 拉丝')
        : m.mashStyle === 'juicy'
          ? (en ? 'HANDMADE · JUICY' : '手作 · 爆汁')
          : (en ? 'HANDMADE · CRISP' : '手作 · 脆皮');
    const lx = mObj.bx + 14;
    const ly = mObj.by + 16;
    ctx.save();
    ctx.globalAlpha = alpha;
    // 极细暖焦糖色竖向装饰线
    ctx.fillStyle = 'rgba(148, 86, 44, 0.52)';
    ctx.fillRect(lx, ly - 1, 2.2, 26);
    // 主名（清雅宋体/衬线，微透油墨丝印感）
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = en
      ? '700 11.5px Georgia, "Times New Roman", serif'
      : '700 14.5px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif';
    ctx.fillStyle = 'rgba(56, 34, 20, 0.72)';
    ctx.fillText(title, lx + 7, ly - 2);
    // 副标小字
    ctx.font = '600 8.5px -apple-system, "PingFang SC", sans-serif';
    ctx.fillStyle = 'rgba(116, 78, 52, 0.56)';
    ctx.fillText(sub, lx + 7, ly + 15);
    ctx.restore();
  }

  function drawPhotorealBagFront(ctx, m, mObj, alpha = 1) {
    loadBagImgs();
    // 1. 左上角极简烘焙袋印字（压在塑料膜反光层下方，真实丝印质感且零遮挡！）
    drawBagCornerLabel(ctx, m, mObj, alpha);
    // 2. 100% 实拍高透明清透 OPP 塑料膜表层反光与折痕
    drawDeformedBagTexture(ctx, bagFrontImg, mObj.texX, mObj.texY, mObj.texW, mObj.texH, alpha);
    // 3. 手指滑动时的柔和镜面扫光
    if (press && bagFrontImg && bagFrontImg.complete) {
      ctx.save();
      ctx.globalAlpha = alpha * 0.18;
      traceBagPouchPath(ctx, mObj.bx, mObj.by, mObj.bw, mObj.bh, 0);
      ctx.clip();
      const shiftX = (press.x - cx) * 0.28;
      const gl = ctx.createLinearGradient(mObj.bx + shiftX, mObj.by, mObj.bx + mObj.bw + shiftX, mObj.by + mObj.bh);
      gl.addColorStop(0, 'rgba(255,255,255,0)');
      gl.addColorStop(0.44, 'rgba(255,255,255,0.44)');
      gl.addColorStop(0.56, 'rgba(255,255,255,0)');
      ctx.fillStyle = gl;
      ctx.fillRect(mObj.bx, mObj.by, mObj.bw, mObj.bh);
      ctx.restore();
    }
  }

  // ---------- V7.6 电影级羽化浸润无缝流沙融合器（拆袋全画幅自由溢出零矩形裁切 + 圆润有机液滴曲线！）----------
  function drawUnifiedLavaLayer(ctx, m, bx, by, bw, bh) {
    if (m.phys !== 'burst' || (!burstPits.length && !jams.length)) return;
    const tex = ensureLavaTexture(m);
    const pad = 68;
    // 拆袋裸捏时离屏画布扩展至整个舞台全画幅 (W × H)，彻底消灭左右/上下隐形矩形切边，让果汁自然自由溢出！
    const ox0 = bagged ? (bx - pad) : 0;
    const oy0 = bagged ? (by - pad) : 0;
    const lw = bagged ? Math.max(64, Math.ceil(bw + pad * 2)) : Math.max(64, Math.ceil(W));
    const lh = bagged ? Math.max(64, Math.ceil(bh + pad * 2)) : Math.max(64, Math.ceil(H));
    if (!lavaWorkCanvas) lavaWorkCanvas = makeOffscreenCanvas(lw, lh);
    if (!lavaWorkCanvas || !tex) return;
    if (lavaWorkCanvas.width !== lw || lavaWorkCanvas.height !== lh) {
      lavaWorkCanvas.width = lw; lavaWorkCanvas.height = lh;
    }

    const wc = lavaWorkCanvas.getContext('2d');
    const isMatte = m.fillFx === 'paste' || m.fillFx === 'cream';
    const isOil = m.fillFx === 'oil';
    const isSoftFluid = (m.mashStyle || 'shatter') !== 'shatter';

    // Helper: 软羽化有机液滴/流沙蒙版（平滑二次贝塞尔有机曲线 + 100% 羽化渐隐，绝无矩形切边与尖角多边形！）
    const paintFeatheredMask = (scaleMul = 1, edgeSoft = 0.55) => {
      for (const pit of burstPits) {
        const [px, py] = uvToScreen(pit.u, pit.v);
        const R = pit.r * scaleMul;
        if (R < 2) continue;
        const lx = px - ox0, ly = py - oy0;
        const maxR = R * (pit.stage >= 2 ? 1.32 : 1.05);
        wc.save();
        wc.beginPath();
        const N = pit.lobes.length;
        const pts = [];
        for (let i = 0; i < N; i++) {
          const a = (i / N) * Math.PI * 2 + pit.rot;
          // 爆汁/拉丝液滴轮廓更圆润自然，告别锯齿星形角
          const lobeVal = isSoftFluid ? (0.82 + (pit.lobes[i] - 0.64) * 0.45) : pit.lobes[i];
          const rr = maxR * lobeVal;
          pts.push([lx + Math.cos(a) * rr, ly + Math.sin(a) * rr * 0.90]);
        }
        for (let i = 0; i < N; i++) {
          const cur = pts[i], nxt = pts[(i + 1) % N];
          const mx = (cur[0] + nxt[0]) * 0.5, my = (cur[1] + nxt[1]) * 0.5;
          if (i === 0) {
            const prv = pts[N - 1];
            wc.moveTo((prv[0] + cur[0]) * 0.5, (prv[1] + cur[1]) * 0.5);
          }
          wc.quadraticCurveTo(cur[0], cur[1], mx, my);
        }
        wc.closePath();
        const mg = wc.createRadialGradient(lx, ly, maxR * 0.14, lx, ly, maxR * 1.08);
        mg.addColorStop(0, 'rgba(0,0,0,1)');
        mg.addColorStop(edgeSoft, 'rgba(0,0,0,0.86)');
        mg.addColorStop(0.84, 'rgba(0,0,0,0.30)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        wc.fillStyle = mg;
        wc.fill();
        wc.restore();

        // 阶段 2 向外漫溢的细长自然流沙舌（全羽化渐隐融入）
        if (pit.stage >= 2) {
          const len = pit.oozeLen * pit.ooze;
          const ex = lx + Math.cos(pit.oozeAng) * len * 0.65;
          const ey = ly + Math.sin(pit.oozeAng) * len * 0.65;
          const rr = R * 0.86 + len * 0.24;
          const tg = wc.createRadialGradient(ex, ey, rr * 0.12, ex, ey, rr);
          tg.addColorStop(0, 'rgba(0,0,0,0.92)');
          tg.addColorStop(0.58, 'rgba(0,0,0,0.52)');
          tg.addColorStop(1, 'rgba(0,0,0,0)');
          wc.fillStyle = tg;
          wc.beginPath();
          wc.ellipse(ex, ey, rr, rr * 0.72, pit.oozeAng, 0, Math.PI * 2);
          wc.fill();
        }
      }
      // 揉推扩散的内馅同步羽化融进同一片流沙池（杜绝四叶草硬圆边！）
      for (const j of jams) {
        const lx = j.x - ox0, ly = j.y - oy0;
        const rr = j.r * 0.86 * scaleMul;
        const jg = wc.createRadialGradient(lx, ly, rr * 0.14, lx, ly, rr);
        jg.addColorStop(0, 'rgba(0,0,0,0.82)');
        jg.addColorStop(0.55, 'rgba(0,0,0,0.44)');
        jg.addColorStop(1, 'rgba(0,0,0,0)');
        wc.fillStyle = jg;
        wc.beginPath();
        wc.ellipse(lx, ly, Math.max(4, rr * (j.ax || 1)), Math.max(4, rr * (j.ay || 1)), j.rot || 0, 0, Math.PI * 2);
        wc.fill();
      }
    };

    ctx.save();
    if (bagged) { traceBagPouchPath(ctx, bx + 4, by + 4, bw - 8, bh - 8, 0); ctx.clip(); }

    // 1. 底层柔润「油脂浸润渗透晕」（仿佛滚烫咸蛋油先润湿了周围酥皮！）
    if (isOil || m.fillFx === 'boba' || m.fillFx === 'juice') {
      wc.clearRect(0, 0, lw, lh);
      wc.globalCompositeOperation = 'source-over';
      paintFeatheredMask(1.24, 0.35);
      wc.globalCompositeOperation = 'source-in';
      wc.fillStyle = m.lavaDeep || m.jamB;
      wc.fillRect(0, 0, lw, lh);
      wc.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = isOil ? 0.30 : 0.22;
      ctx.drawImage(lavaWorkCanvas, ox0, oy0);
      ctx.globalAlpha = 1;
    }

    // 2. 主层无缝流沙（羽化有机蒙版 × 无拼缝 256×256 实拍起沙/黑糖/奶霜贴图 + 贴袋湿亮柔光！）
    wc.clearRect(0, 0, lw, lh);
    wc.globalCompositeOperation = 'source-over';
    paintFeatheredMask(1.0, isMatte ? 0.66 : 0.56);

    wc.globalCompositeOperation = 'source-in';
    const flowShiftX = Math.round(press ? (press.x - cx) * 0.14 : 0);
    const flowShiftY = Math.round(press ? (press.y - cy) * 0.14 : 0);
    const pat = wc.createPattern(tex, 'repeat');
    if (pat) {
      wc.save();
      wc.translate(flowShiftX, flowShiftY);
      wc.fillStyle = pat;
      wc.fillRect(-flowShiftX, -flowShiftY, lw, lh);
      wc.restore();
    } else {
      wc.drawImage(tex, 0, 0, lw, lh);
    }

    // 3. 给统一流沙层加自然柔和的湿润立体受光（左上温润油光、右下微深厚度感）
    wc.globalCompositeOperation = 'source-atop';
    const sheenG = wc.createLinearGradient(0, 0, lw * 0.85, lh * 0.9);
    sheenG.addColorStop(0, isMatte ? 'rgba(255,252,245,0.12)' : 'rgba(255,250,232,0.28)');
    sheenG.addColorStop(0.42, 'rgba(255,255,255,0)');
    sheenG.addColorStop(1, 'rgba(84,32,6,0.18)');
    wc.fillStyle = sheenG;
    wc.fillRect(0, 0, lw, lh);

    // 点缀少量温润湿亮高光弧斑在破口核心上方（真实滚烫流油感！）
    if (!isMatte) {
      for (const pit of burstPits) {
        const [px, py] = uvToScreen(pit.u, pit.v);
        if (pit.r < 10) continue;
        const lx = px - ox0 - pit.r * 0.18, ly = py - oy0 - pit.r * 0.16;
        const hg = wc.createRadialGradient(lx, ly, 1, lx, ly, pit.r * 0.42);
        hg.addColorStop(0, 'rgba(255, 252, 236, 0.42)');
        hg.addColorStop(1, 'rgba(255, 252, 236, 0)');
        wc.fillStyle = hg;
        wc.beginPath(); wc.arc(lx, ly, pit.r * 0.42, 0, Math.PI * 2); wc.fill();
      }
    }

    wc.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = (m.fillFx === 'juice' || m.fillFx === 'jelly') ? 0.82 : 0.94;
    ctx.drawImage(lavaWorkCanvas, ox0, oy0);
    ctx.globalAlpha = 1;

    // 4. 破口边缘极细酥皮焦香碎渣（仅酥皮/冰晶 shatter 款显示，软弹/爆汁/拉丝款绝不画干碎渣！）
    if ((m.mashStyle || 'shatter') === 'shatter') {
      const isIce = m.shellFx === 'ice';
      const crustCol = m.crustEdge || m.shard || '#A85C16';
      for (const pit of burstPits) {
        const [px, py] = uvToScreen(pit.u, pit.v);
        const R = pit.r;
        if (R < 7) continue;
        for (const fl of pit.flakes) {
          const a = fl.a + pit.rot;
          const fx = px + Math.cos(a) * R * 0.88, fy = py + Math.sin(a) * R * 0.78;
          const sz = Math.max(1.2, R * 0.075 * (0.7 + fl.w));
          ctx.fillStyle = isIce ? 'rgba(235, 252, 255, 0.74)' : crustCol;
          ctx.globalAlpha = 0.56;
          ctx.beginPath();
          ctx.ellipse(fx, fy, sz * 1.2, sz * 0.62, a + fl.tilt, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // ---------- V7 手指实时按压 3D 凹陷柔影（按下去瞬间看得见指腹把酥皮压凹下去的物理立体感！）----------
  function drawFingerDent(ctx, bx, by, bw, bh) {
    if (!touches.size || M().phys === 'cookie') return;
    ctx.save();
    if (bagged) { traceBagPouchPath(ctx, bx + 4, by + 4, bw - 8, bh - 8, 0); ctx.clip(); }
    for (const t of touches.values()) {
      const d = Math.hypot(t.x - cx, t.y - cy);
      if (d > Math.max(boxW, boxH) * 0.58) continue;
      const g = ctx.createRadialGradient(t.x - 4, t.y - 5, 3, t.x, t.y, 38);
      g.addColorStop(0, 'rgba(62, 30, 10, 0.24)');
      g.addColorStop(0.55, 'rgba(78, 42, 16, 0.10)');
      g.addColorStop(1, 'rgba(78, 42, 16, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(t.x, t.y, 38, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ---------- V6.1 局部破壳流沙漫溢层（全羽化无圆球硬边 + 起沙细腻微粒 + 酥皮碎渣，彻底告别塑料圆球与描边三角！）----------
  function drawBurstPits(ctx, m, bx, by, bw, bh) {
    if (m.phys !== 'burst' || !burstPits.length) return;
    ctx.save();
    if (bagged) { traceBagPouchPath(ctx, bx + 4, by + 4, bw - 8, bh - 8, 0); ctx.clip(); }
    const isOil = m.fillFx === 'oil';
    const isIce = m.shellFx === 'ice';
    const isPaste = m.fillFx === 'paste' || m.fillFx === 'cream';
    const crustCol = m.crustEdge || m.shard || '#B86B22';
    const lavaCore = m.lavaCore || m.jamA;
    const lavaDeep = m.lavaDeep || m.jamB;
    const lavaHi = m.lavaHi || '#FFF6D8';

    for (const pit of burstPits) {
      const [px, py] = uvToScreen(pit.u, pit.v);
      const R = pit.r;
      if (R < 3) continue;

      ctx.save();
      ctx.translate(px, py);

      // 1. 柔边不规则破壳暗凹影（全羽化过渡进原酥皮，建立真实破口深度！）
      const recessG = ctx.createRadialGradient(0, 1.5, R * 0.15, 0, 1.5, R * 1.42);
      recessG.addColorStop(0, isIce ? 'rgba(90, 165, 205, 0.34)' : 'rgba(74, 34, 10, 0.42)');
      recessG.addColorStop(0.58, isIce ? 'rgba(110, 185, 220, 0.16)' : 'rgba(98, 48, 14, 0.18)');
      recessG.addColorStop(1, 'rgba(98, 48, 14, 0)');
      ctx.fillStyle = recessG;
      ctx.beginPath(); ctx.ellipse(0, 1.5, R * 1.48, R * 1.24, pit.rot * 0.3, 0, Math.PI * 2); ctx.fill();

      // 2. 不规则有机羽化流沙/流心漫溢池（相邻破口完全融成一整片滚烫流沙，绝不出现硬边椭圆球！）
      const buildOrganicBlob = (scale, ox = 0, oy = 0) => {
        const pts = [];
        const N = pit.lobes.length;
        for (let i = 0; i < N; i++) {
          const a = (i / N) * Math.PI * 2 + pit.rot;
          const rr = R * pit.lobes[i] * scale;
          pts.push([Math.cos(a) * rr + ox, Math.sin(a) * rr * 0.84 + oy]);
        }
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          const cur = pts[i], nxt = pts[(i + 1) % N];
          const mx = (cur[0] + nxt[0]) * 0.5, my = (cur[1] + nxt[1]) * 0.5;
          if (i === 0) { const prv = pts[N - 1]; ctx.moveTo((prv[0] + cur[0]) * 0.5, (prv[1] + cur[1]) * 0.5); }
          ctx.quadraticCurveTo(cur[0], cur[1], mx, my);
        }
        ctx.closePath();
      };

      buildOrganicBlob(pit.stage >= 2 ? 1.26 : 0.96, 0, 0);
      const cg = ctx.createRadialGradient(-R * 0.12, -R * 0.12, R * 0.08, 0, 0, R * 1.28);
      cg.addColorStop(0, lavaCore);
      cg.addColorStop(0.52, m.jamA);
      cg.addColorStop(0.84, m.jamB);
      cg.addColorStop(1, 'rgba(255, 180, 40, 0)');
      ctx.globalAlpha = isPaste ? 0.92 : 0.84;
      ctx.fillStyle = cg;
      ctx.fill();

      // 阶段 2（二按 / 双指挤爆）：向袋底与旁侧自然漫流出的浓稠流沙舌（边缘完全羽化融入！）
      if (pit.stage >= 2) {
        const len = pit.oozeLen * pit.ooze;
        const ox = Math.cos(pit.oozeAng) * len;
        const oy = Math.sin(pit.oozeAng) * len;
        const lg = ctx.createRadialGradient(ox * 0.50, oy * 0.50, R * 0.10, ox * 0.60, oy * 0.60, R * 1.05 + len * 0.45);
        lg.addColorStop(0, lavaCore);
        lg.addColorStop(0.48, m.jamA);
        lg.addColorStop(0.82, 'rgba(235, 118, 12, 0.22)');
        lg.addColorStop(1, 'rgba(235, 118, 12, 0)');
        ctx.globalAlpha = 0.78;
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.ellipse(ox * 0.58, oy * 0.58, R * 0.92 + len * 0.36, R * 0.66 + len * 0.22, pit.oozeAng, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. 破口边缘不规则掉渣酥皮微屑（细碎哑光实拍感，彻底取消大号白边三角形！）
      ctx.globalAlpha = 0.78;
      for (const fl of pit.flakes) {
        const a = fl.a + pit.rot;
        const fx = Math.cos(a) * R * 0.86, fy = Math.sin(a) * R * 0.74;
        const sz = Math.max(1.8, R * 0.13 * (0.7 + fl.w));
        ctx.fillStyle = isIce ? 'rgba(235, 252, 255, 0.82)' : crustCol;
        ctx.beginPath();
        ctx.ellipse(fx, fy, sz * 1.3, sz * 0.72, a + fl.tilt, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. 咸蛋黄/蛋黄酥专属「沙沙起沙颗粒质感」（密布细碎金黄沙粒，极度逼真！）
      if (isOil || isPaste) {
        for (const gr of pit.grains) {
          ctx.fillStyle = gr.bright ? lavaHi : lavaDeep;
          ctx.globalAlpha = gr.bright ? 0.58 : 0.42;
          ctx.beginPath();
          ctx.arc(gr.x * R * 0.88, gr.y * R * 0.76, gr.sz * 0.82, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. 极其克制的一丝紧贴袋壁的湿亮油光（不做亮晶晶塑料珠反光！）
      if (!isPaste) {
        ctx.globalAlpha = 0.24;
        ctx.fillStyle = '#FFFDF4';
        ctx.beginPath();
        ctx.ellipse(-R * 0.20, -R * 0.18, Math.max(2.0, R * 0.18), Math.max(1.0, R * 0.08), -0.38, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- V6.1 画面内极简轻引导提示（按每款食物真实内馅动态匹配文案，零出戏框！）----------
  function drawMicroPrompt(ctx, m, by, bh, fh) {
    if (m.phys === 'cookie') return;
    const en = isEnLang();
    const fillWord = m.id === 'sq_hawthorn' ? (en ? 'tart hawthorn syrup' : '酸甜山楂糖浆')
      : m.id === 'sq_corn' ? (en ? 'sweet corn & milk' : '玉米奶浆与嫩粒')
      : m.fillFx === 'boba' ? (en ? 'boba pearls' : '黑糖珍珠')
      : m.fillFx === 'oil' ? (en ? 'salted yolk lava' : '金沙流油')
      : m.fillFx === 'paste' ? (en ? 'taro paste' : '绵密芋泥')
      : m.fillFx === 'cream' ? (en ? 'rich cream' : '浓稠奶浆')
      : m.fillFx === 'jelly' ? (en ? 'crystal nectar' : '晶莹花蜜')
      : (en ? 'juicy jam' : '饱满果浆');
    let txt = '';
    if (m.phys === 'burst') {
      const style = m.mashStyle || 'shatter';
      const crackedN = nodes.filter(n => n.cracked).length;
      const burstN = nodes.filter(n => n.burst).length;
      if (crackedN === 0) {
        txt = style === 'shatter'
          ? (en ? 'Tap the crisp crust to crack 👆' : '试试轻按脆皮 👆')
          : style === 'stretch'
            ? (en ? 'Press & drag for gooey stretch ✨' : '按住挤捏拖曳 · 拉出绵密长丝 ✨')
            : (en ? `Press soft skin to burst ${fillWord} 👆` : `轻按捏爆多汁${fillWord} 👆`);
      } else if (burstN === 0) txt = en ? `Press nearby · squeeze ${fillWord}` : `试试捏旁边那块 · 挤出${fillWord}`;
      else if (bagged && burstN < 6) txt = en ? `Pinch with 2 fingers · burst ${fillWord}!` : `双指一起挤 · 爆出${fillWord}！`;
      else if (bagged) txt = en ? 'Tap Unbag to rip & stretch strands ✨' : '点「拆袋」撕膜直捏拉丝 ✨';
      else txt = en ? 'Drag to pull glossy strands ✨' : '按住拖曳 · 拉出超长拉丝 ✨';
    } else if (m.phys === 'mochi') {
      txt = en ? 'Hold & stretch for endless cheese pull ✨' : '按住往外拉 · 感受超长软糯拉丝 ✨';
    } else if (m.phys === 'bread') {
      txt = en ? 'Press deep & watch slow rebound 🥐' : '用力按压 · 看松软面包慢慢回弹 🥐';
    }
    if (!txt) return;
    const floorCap = getControlPanelFloorY();
    const py = Math.min(floorCap - (bagged ? 16 : 36), by + bh + fh + 22);
    ctx.save();
    ctx.font = '600 12.5px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(116, 82, 58, 0.78)';
    ctx.fillText(txt, cx, py);
    ctx.restore();
  }

  function draw(ctx) {
    const m = M(), im = loadImg(m.id);
    if (m.phys === 'cookie') { drawCookieMode(ctx, m, im); return; }

    const bagM = getBagMetrics();
    const { bx, by, bw, bh, flangeH } = bagM;

    // 1. 底部自然投影（拆袋时柔和桌面影，袋装时整只真实棚拍皱褶磨砂 OPP 塑料袋背膜与压纹封边）
    if (bagged) {
      drawPhotorealBagBack(ctx, bagM, 1);
    } else {
      ctx.save();
      const tbG = ctx.createRadialGradient(cx, cy + boxH * 0.44, 14, cx, cy + boxH * 0.44, boxW * 0.68);
      tbG.addColorStop(0, 'rgba(112, 82, 58, 0.20)');
      tbG.addColorStop(1, 'rgba(112, 82, 58, 0)');
      ctx.fillStyle = tbG;
      ctx.beginPath(); ctx.ellipse(cx, cy + boxH * 0.44, boxW * (0.64 - crumpleLevel * 0.12), boxH * 0.18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (bagRipAnim > 0.02) {
        ctx.save();
        ctx.translate(0, -(1 - bagRipAnim) * 46);
        drawPhotorealBagBack(ctx, bagM, bagRipAnim * 0.85);
        ctx.restore();
      }
    }

    // 3. 袋内底层极柔和羽化果汁/内馅漫晕（彻底取消旧版生硬椭圆贴片与粗胶囊线条，一切流心走电影级羽化 drawUnifiedLavaLayer！）
    if (m.phys === 'burst' && (bagSmears.length || mashLevel > 0.15)) {
      ctx.save();
      if (bagged) { traceBagPouchPath(ctx, bx + 4, by + 4, bw - 8, bh - 8, 0); ctx.clip(); }
      if (mashLevel > 0.15) {
        const mixR = Math.max(boxW, boxH) * (0.34 + mashLevel * 0.16);
        const mg = ctx.createRadialGradient(cx, cy, 8, cx, cy, mixR);
        mg.addColorStop(0, m.jamA);
        mg.addColorStop(0.55, m.jamA);
        mg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = Math.min(0.32, mashLevel * 0.36);
        ctx.fillStyle = mg;
        ctx.beginPath(); ctx.ellipse(cx, cy, mixR * 1.05, mixR * 0.92, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 4. 10×10 软体无缝实拍贴图网格（烤年糕拉丝时自动切换为「底层夹心芝士瀑布 + 左右两半焦香年糕自然盖边」！）
    if (im && im.complete && im.naturalWidth > 0) {
      const iw = im.naturalWidth, ih = im.naturalHeight;
      if (m.id === 'sq_mochi' && mochiSplit > 1.5) {
        const halfSplit = mochiSplit * 0.5;
        const tilt = Math.max(-0.14, Math.min(0.14, (mochiPullY / 110) * 0.12)) + Math.min(0.08, (mochiSplit / 170) * 0.07);
        const midCol = Math.floor(G / 2);
        const seamNode = mesh[Math.floor(G / 2)][midCol];
        const seamShift = (seamNode ? seamNode.dx * 0.16 : 0);
        const leftInnerX = cx - halfSplit + seamShift;
        const rightInnerX = cx + halfSplit + seamShift;

        // (1) 先画两半中缝间的有机交错 3D 马苏里拉芝士拉丝瀑布（支持全向 2D 斜拉！）
        ctx.save();
        drawMochiSplitCheeseBridge(ctx, mochiSplit, leftInnerX, rightInnerX, mochiPullY);
        ctx.restore();

        // (2) 左右两半实拍焦香烤年糕分别向两侧+上下自由拉开，松手后 Q 弹震荡回缩！
        const drawMochiHalf = (cStart, cEnd, shiftX, shiftY, angRot) => {
          ctx.save();
          ctx.translate(cx + shiftX, cy + shiftY);
          ctx.rotate(angRot);
          ctx.translate(-cx, -cy);
          for (let r = 0; r < G; r++) {
            for (let c = cStart; c < cEnd; c++) {
              const p00 = mesh[r][c], p10 = mesh[r][c + 1], p01 = mesh[r + 1][c], p11 = mesh[r + 1][c + 1];
              const x00 = p00.rx + p00.dx * 0.16, y00 = p00.ry + p00.dy * 0.16;
              const x10 = p10.rx + p10.dx * 0.16, y10 = p10.ry + p10.dy * 0.16;
              const x01 = p01.rx + p01.dx * 0.16, y01 = p01.ry + p01.dy * 0.16;
              const x11 = p11.rx + p11.dx * 0.16, y11 = p11.ry + p11.dy * 0.16;
              drawTexturedTri(ctx, im, x00, y00, x10, y10, x11, y11, p00.u * iw, p00.v * ih, p10.u * iw, p10.v * ih, p11.u * iw, p11.v * ih);
              drawTexturedTri(ctx, im, x00, y00, x11, y11, x01, y01, p00.u * iw, p00.v * ih, p11.u * iw, p11.v * ih, p01.u * iw, p01.v * ih);
            }
          }
          ctx.restore();
        };
        drawMochiHalf(0, midCol, -halfSplit, -mochiPullY * 0.35, -tilt);
        drawMochiHalf(midCol, G, halfSplit, mochiPullY * 0.65, tilt);
      } else {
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
      }

      // 4a-1. V7 电影级无缝融合实拍流沙/爆浆层 + 手指按压立体凹陷阴影
      drawUnifiedLavaLayer(ctx, m, bx, by, bw, bh);
      drawFingerDent(ctx, bx, by, bw, bh);

      // 4a-2. 揉碎分离出的真实实拍碎块（裹满流心内馅，可随手指在袋内揉搓滚动混合！）
      if (m.phys === 'burst' && mashChunks.length) {
        ctx.save();
        if (bagged) { traceBagPouchPath(ctx, bx + 3, by + 3, bw - 6, bh - 6, 0); ctx.clip(); }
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

    // 4d. 袋内堆积可揉动的立体颗粒（黑糖珍珠捏 -> Q 弹焦糖黑珍珠；爆浆糯玉米 -> 饱满黄白糯玉米粒！）
    if (bagBobas.length) {
      ctx.save();
      if (bagged) { traceBagPouchPath(ctx, bx + 4, by + 4, bw - 8, bh - 8, 0); ctx.clip(); }
      const isCornKernels = m.id === 'sq_corn';
      for (let bi = 0; bi < bagBobas.length; bi++) {
        const bp = bagBobas[bi];
        if (isCornKernels) {
          const isWhite = bi % 3 === 0;
          ctx.save();
          ctx.translate(bp.x, bp.y);
          ctx.rotate((bi * 1.17) % 6.28);
          // 柔和奶浆底影
          ctx.fillStyle = 'rgba(186, 134, 24, 0.24)';
          ctx.beginPath(); ctx.ellipse(1, 2, bp.r * 1.05, bp.r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
          // 饱满牙状糯玉米粒（黄白相间 + 乳白嫩胚芽 + 水润反光！）
          const kg = ctx.createRadialGradient(-bp.r * 0.28, -bp.r * 0.28, 1, 0, 0, bp.r * 1.15);
          if (isWhite) {
            kg.addColorStop(0, '#FFFFFF'); kg.addColorStop(0.55, '#F6ECD8'); kg.addColorStop(1, '#CCB998');
          } else {
            kg.addColorStop(0, '#FFF9C8'); kg.addColorStop(0.52, '#FFD54F'); kg.addColorStop(1, '#D89614');
          }
          ctx.fillStyle = kg;
          ctx.beginPath(); ctx.roundRect(-bp.r * 0.86, -bp.r * 0.72, bp.r * 1.72, bp.r * 1.44, bp.r * 0.56); ctx.fill();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.76)';
          ctx.beginPath(); ctx.ellipse(-bp.r * 0.28, -bp.r * 0.26, bp.r * 0.30, bp.r * 0.16, -0.4, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else {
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

    // 6. 写实微裂纹（薄蜡暗缝微裂 / 冰晶细折射纹，随破壳自动淡出）
    if (cracks.length) {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const cr of cracks) {
        const a = cr.alpha ?? 1;
        if (a <= 0.02) continue;
        const [x0, y0] = uvToScreen(cr.u0, cr.v0), [x1, y1] = uvToScreen(cr.u1, cr.v1), [x2, y2] = uvToScreen(cr.u2, cr.v2);
        ctx.globalAlpha = a;
        if (cr.ice) {
          // 冰糖/冰晶碎裂：根据食物暖冷色自适应（冰糖雪球呈细腻冰糖霜白裂纹，而非生硬冷青蓝线！）
          const isWarmSugar = m.id === 'sq_hawthorn' || m.id === 'sq_flower' || m.id === 'sq_macaron';
          ctx.strokeStyle = isWarmSugar ? 'rgba(255, 240, 244, 0.42)' : 'rgba(155, 232, 255, 0.34)';
          ctx.lineWidth = 1.45;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; ctx.lineWidth = 0.65;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(82, 48, 26, 0.36)'; ctx.lineWidth = 1.15;
          ctx.beginPath(); ctx.moveTo(x0 + 0.5, y0 + 0.6); ctx.lineTo(x1 + 0.5, y1 + 0.6); ctx.lineTo(x2 + 0.5, y2 + 0.6); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 246, 232, 0.34)'; ctx.lineWidth = 0.65;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 6b. 酥皮/冰晶碎屑（套袋时严格密封在塑料袋内，自然薄脆屑质感，零白边大三角！）
    if (shards.length) {
      ctx.save();
      if (bagged) { traceBagPouchPath(ctx, bx + 4, by + 4, bw - 8, bh - 8, 0); ctx.clip(); }
      for (const s of shards) {
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.globalAlpha = Math.max(0, Math.min(0.88, s.life));
        if (s.kind === 'boba') {
          ctx.fillStyle = '#24120A';
          ctx.beginPath(); ctx.arc(0, 0, s.sz, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255, 232, 200, 0.65)';
          ctx.beginPath(); ctx.arc(-s.sz * 0.32, -s.sz * 0.32, s.sz * 0.26, 0, Math.PI * 2); ctx.fill();
        } else if (s.kind === 'drop') {
          // 晶莹清透爆汁液滴（荷包蛋/砂糖橘/青提/蓝莓/芋泥专属，零硬碎屑感！）
          ctx.fillStyle = s.col;
          ctx.beginPath(); ctx.arc(0, 0, s.sz, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.beginPath(); ctx.arc(-s.sz * 0.30, -s.sz * 0.30, s.sz * 0.32, 0, Math.PI * 2); ctx.fill();
        } else if (s.kind === 'ice') {
          ctx.fillStyle = s.col;
          ctx.beginPath(); ctx.moveTo(0, -s.sz); ctx.lineTo(s.sz * 0.85, 0); ctx.lineTo(0, s.sz * 0.9); ctx.lineTo(-s.sz * 0.75, 0.1 * s.sz); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)'; ctx.lineWidth = 0.7; ctx.stroke();
        } else {
          // 细腻自然酥皮小碎渣（无粗白描边！）
          ctx.fillStyle = s.col;
          ctx.beginPath(); ctx.ellipse(0, 0, s.sz * 1.1, s.sz * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // 7. V7 高透明清透 OPP 塑料袋表层膜 + 左上角极简烘焙印字
    if (bagged) {
      drawPhotorealBagFront(ctx, m, bagM, 1);
    } else if (bagRipAnim > 0.02) {
      ctx.save();
      ctx.translate(0, -(1 - bagRipAnim) * 46);
      drawPhotorealBagFront(ctx, m, bagM, bagRipAnim * 0.85);
      ctx.restore();
    }

    drawMicroPrompt(ctx, m, by, bh, flangeH);

    if (glazeAnim > 0) {
      ctx.save();
      const gy = cy - boxH / 2 + (1 - glazeAnim) * boxH;
      const gg = ctx.createLinearGradient(0, gy - 26, 0, gy + 12);
      gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gg; ctx.fillRect(cx - boxW / 2, gy - 26, boxW, 38); ctx.restore();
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
    init(h) { host = h; loadBagImgs(); MODELS.forEach(m => loadImg(m.id)); buildMesh(); },
    onExit,
    setModel, resize, onDown, onMove, onUp, onMultiDown, onMultiMove, onMultiUp, update, draw, renderUI, onAction,
  };
})();
