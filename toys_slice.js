/* 玩法 3 · 自由切切乐 V4（想怎么切就怎么切：横切 / 竖切 / 斜切 / 井字分块切 + 4 款多汁鲜果 + 肥皂逐片剥落堆积）
 * - 自由任意角度切割模式（free: true）：切月球🌕 / 切地球🌍 / 冰镇西瓜🍉 / 爆汁草莓🍓 / 翡翠猕猴桃🥝 / 冰爽柠檬🍋
 *   在画面上任意方向划过即沿划痕真实劈裂成独立 3D 块（含立体截面厚度、岩浆核/果肉切面、可反复切分与拖拽）！
 * - 逐片切落堆积模式：彩虹脆皮肥皂🧼（每一格脆块逐片卷落堆积）/ 琉璃玻璃💎 / 完美椰子🥥 / 盲盒软陶猜动物🐾
 * - 兼容商城高级刀具：标准拉丝三德刀 / 🔥 1000°C 灼热红刀 / ⚡ 赛博激光光刃
 */
const ToySlice = (() => {
  const MODES = [
    { id: 'earth', name: '切地球🌍', free: false, planet: true, space: true, maxSlices: 10, hint: '可选 10~100 刀精细度！向下划或按住「连切」，看不同薄厚地球横截面与地核！' },
    { id: 'moon', name: '切月球🌕', free: false, planet: true, space: true, maxSlices: 10, hint: '可选 10~100 刀精细度！逐层切开斜长岩月壳、玄武岩月幔与熔融内月核！' },
    { id: 'watermelon', name: '冰镇西瓜🍉', imgId: 'fr_watermelon', fx: 'splash', juice: 'rgba(224, 42, 64, 0.28)', juiceRim: 'rgba(176, 18, 42, 0.36)', pulpCol: '#E63946', free: true, maxSlices: 24, hint: '横切、竖切、井字切大西瓜！沙沙脆裂瓜瓤 + 清透红汁与黑籽' },
    { id: 'grape', name: '爆汁巨峰葡萄🍇', imgId: 'fr_grape', fx: 'grape_burst', juice: 'rgba(138, 46, 196, 0.34)', juiceRim: 'rgba(84, 22, 134, 0.44)', pulpCol: '#B672F0', free: true, maxSlices: 24, hint: '划破紧绷紫葡萄皮「啵噗」爆汁！漫天晶莹紫葡萄汁珠与果肉粒' },
    { id: 'glass_fruit', name: '水晶玻璃果🔮', imgId: 'fr_crystal', fx: 'crystal_shatter', juice: 'rgba(138, 224, 255, 0.26)', pulpCol: '#C8F4FF', free: true, space: true, maxSlices: 24, hint: '2026 爆火 3D 水晶玻璃果！任意角度劈裂冰晶脉络，飞溅彩虹钻片' },
    { id: 'dragonfruit', name: '红心火龙果', imgId: 'fr_dragonfruit', fx: 'pulp_seeds', juice: 'rgba(196, 18, 88, 0.34)', juiceRim: 'rgba(136, 8, 58, 0.44)', pulpCol: '#D81B60', free: true, maxSlices: 20, hint: '切开艳红火龙果，满板浓稠玫红果泥碎渣与密密麻麻黑籽！' },
    { id: 'avocado', name: '奶油牛油果🥑', imgId: 'fr_avocado', fx: 'creamy_crumbs', juice: 'rgba(154, 198, 76, 0.46)', pulpCol: '#B6D96A', free: true, maxSlices: 20, hint: '绵密奶油牛油果：不出稀水，切出丝滑奶绿果泥抹痕与软碎块！' },
    { id: 'peach', name: '水晶蜜桃🍑', imgId: 'fr_peach', fx: 'sticky_strand', juice: 'rgba(255, 146, 168, 0.28)', juiceRim: 'rgba(228, 92, 124, 0.36)', strandCol: 'rgba(255, 194, 208, 0.86)', pulpCol: '#FFB3C1', free: true, maxSlices: 20, hint: '切开水嫩蜜桃，刀缝间拉出粘稠晶莹蜜糖桃汁丝！' },
    { id: 'strawberry', name: '爆汁草莓🍓', imgId: 'fr_strawberry', fx: 'berry_jam', juice: 'rgba(214, 22, 58, 0.32)', juiceRim: 'rgba(154, 10, 38, 0.42)', pulpCol: '#E63946', free: true, maxSlices: 20, hint: '爆汁大草莓：浓郁草莓红酱飞溅 + 细小金黄草莓籽与果肉碎！' },
    { id: 'kiwi', name: '翡翠猕猴桃🥝', imgId: 'fr_kiwi', fx: 'kiwi_mucus', juice: 'rgba(110, 192, 58, 0.30)', juiceRim: 'rgba(66, 142, 32, 0.38)', strandCol: 'rgba(182, 240, 128, 0.86)', pulpCol: '#80C846', free: true, maxSlices: 20, hint: '切开翡翠猕猴桃，拉出粘稠果胶拉丝 + 黑籽放射飞散！' },
    { id: 'lemon', name: '冰爽柠檬🍋', imgId: 'fr_lemon', fx: 'citrus_mist', juice: 'rgba(246, 204, 24, 0.28)', juiceRim: 'rgba(214, 162, 12, 0.36)', pulpCol: '#FFE047', free: true, maxSlices: 20, hint: '一刀劈开鲜柠檬：高压柑橘汁雾喷射 + 晶莹果粒囊泡碎！' },
    { id: 'soap', name: '彩虹肥皂🧼', free: false, maxSlices: 18, hint: '向右推刀或点「铲一卷」，看肥皂被一层层铲出立体螺旋肥皂卷堆积木板！' },
    { id: 'glass', name: '琉璃玻璃💎', free: false, maxSlices: 10, hint: '切割七彩琉璃水晶块，听清脆玻璃叮当落地声' },
    { id: 'coconut', name: '完美椰子🥥', free: false, maxSlices: 9, hint: '一刀劈开硬壳椰子，清脆白肉与清甜椰汁四溅' },
    { id: 'animal', name: '盲盒动物🐾', free: false, maxSlices: 8, hint: '一片片切开彩泥软陶，猜猜里面藏着哪只像素小动物！' },
  ];

  // NASA 高清 3D 行星实拍球体贴图（彻底告别模糊渐变假球！）
  const earthTex = new Image();
  let earthTexReady = false;
  earthTex.onload = () => { earthTexReady = true; };
  earthTex.src = 'assets/tex_earth_sphere.webp?v=59';

  const moonTex = new Image();
  let moonTexReady = false;
  moonTex.onload = () => { moonTexReady = true; };
  moonTex.src = 'assets/tex_moon_sphere.webp?v=59';

  const PAL = {
    '.': null, 'W': '#FFFBF2', 'K': '#232024', 'P': '#FF9EB5',
    'O': '#F29F3D', 'L': '#FAD38C', 'B': '#8B5A2B', 'D': '#5A3820',
    'G': '#4A5568', 'Y': '#F6C945', 'C': '#E67E22', 'R': '#E0534A',
    'S': '#C5A072', 'T': '#9E7347', 'E': '#3A2A1E',
  };
  const ANIMALS = [
    { id: 'shiba', name: '柴犬', bg: '#FFE8B6', grid: ['..O......O..','.OOO....OOO.','.OLOOOOOOLO.','.OOOOOOOOOO.','.OOWOOOOOWO.','.OWKWOOWKWO.','.OWWWKKWWWO.','.OWWWWWWWWO.','..WWPWWPWW..','..WWWKWWWW..','...WWWWWW...','....WWWW....'] },
    { id: 'cat', name: '橘猫', bg: '#DCF3FF', grid: ['.O........O.','.OO......OO.','.OPOOOOOOPO.','.OOCOOOOCCO.','.OOOOOOOOOO.','.OOKOOOOOKO.','.OOOOPPOOOO.','.LLOOOOOOLL.','.OOWWWWWWO..','..OOOOOOOO..','...OOOOOO...','............'] },
    { id: 'panda', name: '熊猫', bg: '#DFF5DF', grid: ['.KK......KK.','KKKK....KKKK','.KKWWWWWWKK.','..WWWWWWWW..','.WWKKWWKKWW.','.WWKWWWWKWW.','.WWKKWWKKWW.','.WWWWKKWWWW.','..WWPWWPWW..','.WWWWWWWWWW.','...WWWWWW...','............'] },
    { id: 'fox', name: '小狐狸', bg: '#E8E3FF', grid: ['.C........C.','.CC......CC.','.CKCCCCCCKC.','.CCCCCCCCCC.','.CCCCCCCCCC.','.CWKCCCCKWC.','.CWWCCCCWWC.','..WWCCCCWW..','...WWKKWW...','....WWWW....','.....WW.....','............'] },
    { id: 'penguin', name: '小企鹅', bg: '#D6F0FF', grid: ['....GGGG....','..GGGGGGGG..','.GGGGGGGGGG.','.GGWWGGWWGG.','.GGWKGGKWGG.','.GGWWYYWWGG.','.GGWYYYYWGG.','.GGWWWWWWGG.','.GGWWWWWWGG.','..GWWWWWWG..','...YY..YY...','............'] },
    { id: 'capy', name: '卡皮巴拉', bg: '#FCEAD2', grid: ['............','..TT....TT..','.TTTTTTTTTT.','.TTTTTTTTTT.','.TTKTTTTKTT.','.TTTTTTTTTT.','.TTSSSSSSTT.','.TTSSKKSSST.','.TTSSSSSSTT.','..TTTTTTTT..','...TTTTTT...','............'] },
  ];

  const STARS = Array.from({ length: 36 }, (_, i) => ({ x: (i * 73 % 100) / 100, y: (i * 41 % 100) / 100, r: 0.8 + (i % 3) * 0.65, ph: i * 1.1 }));

  let W = 390, H = 540, cx = 195, cy = 278;
  let modeIdx = 0;
  let cutCount = 0;

  // 自由切模式（free）状态：任意多边形切块 + 实拍水果高清图 + 8种差异化果汁/碎渣/拉丝/冰晶特效！
  let freeR = 114;
  let freePieces = [];   // { poly: [[x,y],...], ox, oy, rot, vx, vy, vr }
  let juicePools = [];   // 多瓣不规则水彩果汁浸润池 / 牛油果奶油抹痕
  let fruitBits = [];    // 差异化飞散粒子：黑籽 / 金籽 / 果肉碎渣 / 柑橘囊泡 / 冰晶钻片
  let fruitStrands = []; // 蜜桃/猕猴桃切缝间的粘稠果胶拉丝！
  let slashLine = null;
  let swipeDrag = null;
  let texCache = {};
  let fruitImgs = {};

  function loadFruitImg(imgId) {
    if (!imgId) return null;
    if (fruitImgs[imgId]) return fruitImgs[imgId];
    const im = new Image();
    im.src = `assets/${imgId}.webp?v=21`;
    fruitImgs[imgId] = im;
    return im;
  }

  // 逐片模式（glass / coconut / animal）状态
  let fallen = [];      // 已切落并堆积在木板上的真实切片
  let shavings = [];    // 卷花 / 火星 / 光弧
  let knifeProg = 0, autoChopping = false, dragStart = null;
  let holdingChop = false, holdChopTimer = 0, lastPlanetFloat = 0;

  // 星球精细刀度挡位（地球/月球专属：10 / 20 / 30 / 50 / 100 刀，刀刃宽窄、真实球体等比切片厚与连切速度同步变化！）
  const PLANET_FINENESS = [
    { cuts: 10,  label: '10刀',  tier: '厚切',     bladeScaleX: 1.18, sliceScaleX: 0.25, chopSpeed: 6.4,  holdCd: 0.19, ring: '#38BDF8' },
    { cuts: 20,  label: '20刀',  tier: '中切',     bladeScaleX: 0.94, sliceScaleX: 0.24, chopSpeed: 7.8,  holdCd: 0.14, ring: '#60A5FA' },
    { cuts: 30,  label: '30刀',  tier: '细切',     bladeScaleX: 0.74, sliceScaleX: 0.23, chopSpeed: 9.6,  holdCd: 0.10, ring: '#A78BFA' },
    { cuts: 50,  label: '50刀',  tier: '超薄',     bladeScaleX: 0.56, sliceScaleX: 0.21, chopSpeed: 12.6, holdCd: 0.068, ring: '#F472B6' },
    { cuts: 100, label: '100刀', tier: '蝉翼极细', bladeScaleX: 0.40, sliceScaleX: 0.19, chopSpeed: 17.5, holdCd: 0.038, ring: '#2DD4BF' },
  ];
  let planetFineIdx = 0; // 默认 10 刀，可随时切换 10/20/30/50/100 刀
  const F = () => PLANET_FINENESS[planetFineIdx];
  const getTargetSlices = (m = M()) => (m.planet ? F().cuts : m.maxSlices);
  function getStageBottom() {
    if (typeof GameGlobal !== 'undefined' && Number.isFinite(GameGlobal.__PLAY_DOCK_TOP_LOCAL)) {
      return Math.max(360, Math.min(H, GameGlobal.__PLAY_DOCK_TOP_LOCAL - 8));
    }
    if (typeof document !== 'undefined' && document.getElementById) {
      const ctrl = document.getElementById('controls');
      if (ctrl && ctrl.getBoundingClientRect) {
        const rect = ctrl.getBoundingClientRect();
        if (rect && rect.top > 300) return Math.max(360, Math.min(H, rect.top - 10));
      }
    }
    return Math.max(360, H - 150);
  }
  function getPlanetLayout(kind) {
    const stageBot = getStageBottom();
    const hudBot = 154;
    const knifeHeadroom = 108;
    const gapBetween = 16;
    const botPad = 14;
    const availForBoth = Math.max(196, stageBot - hudBot - knifeHeadroom - gapBetween - botPad);
    // 主星球与下方切落重组的圆球保持 ~95% 近 1:1 比例，杜绝「大切面落下去突然缩成小块」
    const r = Math.min(kind === 'moon' ? 84 : 86, Math.max(52, Math.floor(availForBoth / 3.90)));
    const fallenR = Math.round(r * 0.95);
    const bodyCy = Math.round(hudBot + knifeHeadroom + r);
    const shelfY = Math.round(stageBot - botPad - fallenR);
    return { r, fallenR, bodyCy, shelfY, stageBot };
  }

  // 专属 3D 手工香皂刨卷引擎状态（立体斜角香皂建模 + 实时卷起螺旋肥皂卷 + 双铲法 + 3款冷制手工皂）
  const SOAP_STYLES = [
    {
      id: 'rainbow', name: '🌈 彩虹千层皂',
      stamp: 'SAVON · PURE',
      layers: [
        { top: '#FFB6CE', mid: '#FF8FB3', deep: '#DC678E', inner: '#FFE4EE' },
        { top: '#FFE08A', mid: '#FFC857', deep: '#DDA132', inner: '#FFF4CC' },
        { top: '#9EF0BD', mid: '#6ADFA0', deep: '#46B87A', inner: '#DFFAE9' },
        { top: '#9BE4F5', mid: '#5ECBE4', deep: '#35A2BC', inner: '#E0F8FE' },
        { top: '#D2BBFA', mid: '#B08FF0', deep: '#8864CE', inner: '#EFE6FF' },
      ],
    },
    {
      id: 'matcha', name: '🌿 抹茶奶霜皂',
      stamp: 'UJI · HERB',
      layers: [
        { top: '#FAF6EB', mid: '#EFE6D2', deep: '#CFC1A5', inner: '#FFFDF8' },
        { top: '#C7E2A4', mid: '#9AC46E', deep: '#719A49', inner: '#EAF5DA' },
        { top: '#FFFDF5', mid: '#F4ECDA', deep: '#D4C7AE', inner: '#FFFFFF' },
        { top: '#9BC171', mid: '#739D4B', deep: '#50742F', inner: '#DDF0C6' },
        { top: '#C8DFAB', mid: '#97BF6B', deep: '#6C9445', inner: '#EBF6DD' },
      ],
    },
    {
      id: 'rose', name: '🌸 玫瑰云石皂',
      stamp: 'ROSE · SILK',
      layers: [
        { top: '#FFE8F0', mid: '#F8BDD1', deep: '#D78AA5', inner: '#FFF7FA' },
        { top: '#FFFBF7', mid: '#F4EAE0', deep: '#D8C8B8', inner: '#FFFFFF' },
        { top: '#F7B4C9', mid: '#E485A5', deep: '#BC5A7C', inner: '#FFE6EF' },
        { top: '#FFEBF1', mid: '#F5C6D6', deep: '#CF93A8', inner: '#FFF8FA' },
        { top: '#E89AB4', mid: '#CE6F90', deep: '#A34869', inner: '#FCE0EA' },
      ],
    },
  ];
  let soapStyleIdx = 0;
  let soapTool = 'curl'; // 'curl' (刨丝滑长卷) | 'grid' (格纹脆铲卷)
  let soapShave = null;  // { prog: 0..1, auto: bool, laneIdx: 0..2, layerIdx: 0..4, sfxPlayed: bool }
  let soapGrooves = [];  // 已在香皂顶面刨出的真实凹槽通道 { lane, depthFrac, col, inner }
  let soapCurls = [];    // 铲落堆积在木板上的高细节 3D 螺旋肥皂卷
  let soapFlakes = [];   // 细小半透明蜡质香皂碎屑
  let soapDrag = null;   // { x0, y0, prog, moved }
  let animalIdx = 0, guessed = false, guessChoices = [], unlocked = new Set();
  let earthInfo = { layer: '地表海洋与陆地', depth: 0, temp: 15, col: '#7DD3FC' };
  let moonInfo = { layer: '月表风化层与月海', depth: 0, temp: -20, col: '#E2E8F0' };
  let chopAngleIdx = 0;
  const CHOP_ANGLES = [{ name: '竖切', rad: 0 }, { name: '斜切', rad: -0.42 }, { name: '横切', rad: -Math.PI / 2 }];
  let moonTime = 0;
  let host = null;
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

  const M = () => MODES[modeIdx];
  const activeKnife = () => (typeof PopGrowth !== 'undefined' && PopGrowth.getEquipped('knife')) || 'steel';

  function loadUnlocked() { try { JSON.parse(localStorage.getItem('popasmr_animals') || '[]').forEach(id => unlocked.add(id)); } catch (_) {} }
  function saveUnlocked() { try { localStorage.setItem('popasmr_animals', JSON.stringify([...unlocked])); } catch (_) {} }

  function pickAnimal(next = false) {
    animalIdx = next ? (animalIdx + 1) % ANIMALS.length : Math.floor(Math.random() * ANIMALS.length);
    guessed = false;
    const correct = ANIMALS[animalIdx];
    const others = ANIMALS.filter(a => a.id !== correct.id).sort(() => Math.random() - 0.5).slice(0, 3);
    guessChoices = [correct, ...others].sort(() => Math.random() - 0.5);
  }

  // ---------- 离屏生成超仿真星球/水果高清纹理（用于自由多边形精准贴图切割！）----------
  function getFreeTexture(id) {
    if (texCache[id]) return texCache[id];
    const S = 320, r = 148, c = S / 2;
    const off = document.createElement('canvas');
    off.width = S; off.height = S;
    const g = off.getContext('2d');

    if (id === 'moon') {
      const mg = g.createRadialGradient(c - 42, c - 44, 14, c, c, r);
      mg.addColorStop(0, '#F8FAFC'); mg.addColorStop(0.5, '#CBD5E1'); mg.addColorStop(0.84, '#7E8A9A'); mg.addColorStop(1, '#334155');
      g.fillStyle = mg; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
      // 月海暗斑
      g.fillStyle = 'rgba(51, 65, 85, 0.24)';
      g.beginPath(); g.ellipse(c - 34, c - 18, 56, 38, -0.3, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(c + 30, c + 44, 48, 32, 0.4, 0, Math.PI * 2); g.fill();
      // 立体环形山
      [[-45,-35,28],[48,-24,22],[-18,52,25],[32,26,16],[-68,20,19],[10,-64,18],[64,40,14],[-12,-6,13],[56,-56,12]].forEach(([ox,oy,cr]) => {
        const cg = g.createRadialGradient(c + ox + cr * 0.25, c + oy + cr * 0.25, 2, c + ox, c + oy, cr);
        cg.addColorStop(0, 'rgba(148,163,184,0.2)'); cg.addColorStop(0.75, 'rgba(30,41,59,0.34)'); cg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = cg; g.beginPath(); g.arc(c + ox, c + oy, cr, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 1.6;
        g.beginPath(); g.arc(c + ox, c + oy, cr * 0.92, 0.4, Math.PI * 1.15); g.stroke();
      });
    } else if (id === 'earth') {
      const eg = g.createRadialGradient(c - 44, c - 44, 16, c, c, r);
      eg.addColorStop(0, '#56CFE1'); eg.addColorStop(0.55, '#1D6FA5'); eg.addColorStop(1, '#0B2545');
      g.fillStyle = eg; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
      // 绿色大陆
      g.fillStyle = '#52B788';
      g.beginPath(); g.ellipse(c - 44, c - 26, 48, 34, 0.35, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(c + 42, c - 14, 42, 54, -0.2, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(c - 18, c + 56, 36, 26, -0.3, 0, Math.PI * 2); g.fill();
      // 柔和白云带
      g.fillStyle = 'rgba(255,255,255,0.45)';
      g.beginPath(); g.ellipse(c - 22, c + 6, 68, 12, 0.18, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(c + 26, c - 52, 52, 10, -0.15, 0, Math.PI * 2); g.fill();
    } else if (id === 'watermelon') {
      // 深绿花纹瓜皮 + 乳白瓜瓤边 + 晶莹红沙西瓜肉 + 黑瓜籽
      g.fillStyle = '#1B5E20'; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#4CAF50'; g.lineWidth = 9;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        g.beginPath(); g.arc(c, c, r - 5, a, a + 0.25); g.stroke();
      }
      g.fillStyle = '#E8F5E9'; g.beginPath(); g.arc(c, c, r - 12, 0, Math.PI * 2); g.fill();
      const wg = g.createRadialGradient(c - 20, c - 20, 10, c, c, r - 20);
      wg.addColorStop(0, '#FF4D6D'); wg.addColorStop(0.65, '#E63946'); wg.addColorStop(1, '#C1121F');
      g.fillStyle = wg; g.beginPath(); g.arc(c, c, r - 19, 0, Math.PI * 2); g.fill();
      // 黑西瓜籽（双环放射排布）
      g.fillStyle = '#1F1815';
      for (let ring = 0; ring < 2; ring++) {
        const rr = ring === 0 ? 54 : 88, cnt = ring === 0 ? 10 : 16;
        for (let k = 0; k < cnt; k++) {
          const a = (k / cnt) * Math.PI * 2 + ring * 0.2;
          g.save(); g.translate(c + Math.cos(a) * rr, c + Math.sin(a) * rr); g.rotate(a);
          g.beginPath(); g.ellipse(0, 0, 7, 3.6, 0, 0, Math.PI * 2); g.fill(); g.restore();
        }
      }
      g.fillStyle = 'rgba(255,255,255,0.22)';
      g.beginPath(); g.ellipse(c - 38, c - 44, 48, 22, -0.5, 0, Math.PI * 2); g.fill();
    } else if (id === 'strawberry') {
      // 诱人红心草莓横切面 + 外红皮 + 浅粉白心 + 细金籽
      const sg = g.createRadialGradient(c, c, 12, c, c, r);
      sg.addColorStop(0, '#FFF0F3'); sg.addColorStop(0.28, '#FF8FA3'); sg.addColorStop(0.65, '#E51A4B'); sg.addColorStop(1, '#A4133C');
      g.fillStyle = sg; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
      // 中心星芒白纹
      g.strokeStyle = 'rgba(255,245,248,0.55)'; g.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * 66, c + Math.sin(a) * 66); g.stroke();
      }
      g.fillStyle = '#FFE066';
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2, rr = 112 + (i % 2) * 14;
        g.beginPath(); g.ellipse(c + Math.cos(a) * rr, c + Math.sin(a) * rr, 4, 2.2, a, 0, Math.PI * 2); g.fill();
      }
    } else if (id === 'kiwi') {
      // 棕色绒毛外皮 + 翡翠鲜绿果肉 + 放射亮白芯 + 黑籽圈
      g.fillStyle = '#8D6E63'; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
      const kg = g.createRadialGradient(c, c, 18, c, c, r - 9);
      kg.addColorStop(0, '#F1FCE2'); kg.addColorStop(0.26, '#C8F582'); kg.addColorStop(0.62, '#7AC74F'); kg.addColorStop(1, '#4C9A2A');
      g.fillStyle = kg; g.beginPath(); g.arc(c, c, r - 9, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.42)'; g.lineWidth = 2.4;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        g.beginPath(); g.moveTo(c + Math.cos(a) * 26, c + Math.sin(a) * 26); g.lineTo(c + Math.cos(a) * 96, c + Math.sin(a) * 96); g.stroke();
      }
      g.fillStyle = '#1B1B1B';
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 + 0.08, rr = 58 + (i % 2) * 10;
        g.beginPath(); g.ellipse(c + Math.cos(a) * rr, c + Math.sin(a) * rr, 4.2, 2.2, a, 0, Math.PI * 2); g.fill();
      }
    } else if (id === 'glass_fruit') {
      // 2026 全网最火 AI 水晶玻璃果：通透棱镜渐变 + 内部流光液态星心 + 镜面反射
      const gg = g.createRadialGradient(c - 45, c - 48, 12, c, c, r);
      gg.addColorStop(0, 'rgba(255,255,255,0.95)');
      gg.addColorStop(0.25, 'rgba(148,238,255,0.88)');
      gg.addColorStop(0.60, 'rgba(218,168,255,0.84)');
      gg.addColorStop(1, 'rgba(255,112,178,0.90)');
      g.fillStyle = gg; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
      // 水晶多面体棱光折射线条
      g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 2.4;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); g.stroke();
      }
      g.fillStyle = 'rgba(255,255,255,0.55)';
      g.beginPath(); g.ellipse(c - 44, c - 52, 46, 22, -0.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 4;
      g.beginPath(); g.arc(c, c, r - 2, 0, Math.PI * 2); g.stroke();
    } else if (id === 'dragonfruit') {
      g.fillStyle = '#AD1457'; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#F06292'; g.beginPath(); g.arc(c, c, r - 9, 0, Math.PI * 2); g.fill();
      const dg = g.createRadialGradient(c - 20, c - 20, 10, c, c, r - 14);
      dg.addColorStop(0, '#EC407A'); dg.addColorStop(0.65, '#C2185B'); dg.addColorStop(1, '#880E4F');
      g.fillStyle = dg; g.beginPath(); g.arc(c, c, r - 14, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1E1B18';
      for (let i = 0; i < 65; i++) {
        const a = i * 2.39996, rr = Math.sqrt(i / 65) * (r - 24);
        g.beginPath(); g.arc(c + Math.cos(a) * rr, c + Math.sin(a) * rr, 2.8, 0, Math.PI * 2); g.fill();
      }
    } else if (id === 'avocado') {
      g.fillStyle = '#2E4A24'; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
      const ag = g.createRadialGradient(c, c, 44, c, c, r - 10);
      ag.addColorStop(0, '#FFF8C4'); ag.addColorStop(0.45, '#D9ED82'); ag.addColorStop(0.85, '#8AB847'); ag.addColorStop(1, '#558B2F');
      g.fillStyle = ag; g.beginPath(); g.arc(c, c, r - 10, 0, Math.PI * 2); g.fill();
      const pg = g.createRadialGradient(c - 14, c - 14, 6, c, c, 46);
      pg.addColorStop(0, '#A97142'); pg.addColorStop(0.6, '#6F4518'); pg.addColorStop(1, '#3D220B');
      g.fillStyle = pg; g.beginPath(); g.arc(c, c, 44, 0, Math.PI * 2); g.fill();
    } else if (id === 'peach') {
      const pg = g.createRadialGradient(c, c, 12, c, c, r);
      pg.addColorStop(0, '#FF4D6D'); pg.addColorStop(0.28, '#FFC2D1'); pg.addColorStop(0.75, '#FFE5D9'); pg.addColorStop(1, '#FF8FA3');
      g.fillStyle = pg; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.34)';
      g.beginPath(); g.ellipse(c - 42, c - 44, 44, 22, -0.5, 0, Math.PI * 2); g.fill();
    } else if (id === 'lemon') {
      // 鲜亮柠檬黄外皮 + 白络 + 10 瓣晶莹多汁果肉
      g.fillStyle = '#F5C400'; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#FFFDE7'; g.beginPath(); g.arc(c, c, r - 11, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 10; i++) {
        const a0 = (i / 10) * Math.PI * 2 + 0.05, a1 = ((i + 1) / 10) * Math.PI * 2 - 0.05;
        const lg = g.createRadialGradient(c, c, 10, c, c, r - 20);
        lg.addColorStop(0, '#FFF59D'); lg.addColorStop(0.6, '#FFE033'); lg.addColorStop(1, '#F9B900');
        g.fillStyle = lg;
        g.beginPath(); g.moveTo(c, c); g.arc(c, c, r - 18, a0, a1); g.closePath(); g.fill();
      }
      g.fillStyle = '#FFFDE7'; g.beginPath(); g.arc(c, c, 12, 0, Math.PI * 2); g.fill();
    }
    texCache[id] = off;
    return off;
  }

  function resetBlock(nextAnimal = false) {
    cutCount = 0;
    fallen = []; shavings = []; juicePools = []; fruitBits = []; fruitStrands = [];
    knifeProg = 0; autoChopping = false; holdingChop = false; holdChopTimer = 0;
    slashLine = null; swipeDrag = null;
    earthInfo = { layer: '地表海洋与陆地', depth: 0, temp: 15, col: '#7DD3FC' };
    moonInfo = { layer: '月表风化层与月海', depth: 0, temp: -20, col: '#E2E8F0' };
    if (M().id === 'animal') pickAnimal(nextAnimal);
    if (M().id === 'soap') {
      if (nextAnimal) soapStyleIdx = (soapStyleIdx + 1) % SOAP_STYLES.length;
      soapShave = null;
      soapGrooves = [];
      soapCurls = [];
      soapFlakes = [];
      soapDrag = null;
    }
    if (M().imgId) loadFruitImg(M().imgId);

    // 自由切模式初始化 28 边完整圆形多边形（实拍鲜果贴图自带真实不规则轮廓 Alpha，正方形包围盒保证零裁切叶子/鳞片！）
    const poly = [];
    const rr = M().imgId ? freeR * 1.18 : freeR;
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      poly.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    freePieces = [{ poly, ox: 0, oy: 0, rot: 0, vx: 0, vy: 0, vr: 0 }];
  }

  // ---------- 自由切多边形劈裂算法（横切 / 竖切 / 斜切 / 任意角度一刀劈开所有被划过的块！）----------
  function polyArea(poly) {
    let a = 0;
    for (let i = 0; i < poly.length; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length]; a += x1 * y2 - x2 * y1; }
    return Math.abs(a) * 0.5;
  }
  function splitPolyByLine(poly, lx, ly, nx, ny) {
    const pos = [], neg = [];
    for (let i = 0; i < poly.length; i++) {
      const A = poly[i], B = poly[(i + 1) % poly.length];
      const da = (A[0] - lx) * nx + (A[1] - ly) * ny;
      const db = (B[0] - lx) * nx + (B[1] - ly) * ny;
      if (da >= 0) pos.push(A); else neg.push(A);
      if ((da >= 0 && db < 0) || (da < 0 && db >= 0)) {
        const t = da / (da - db);
        const pt = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
        pos.push(pt); neg.push(pt);
      }
    }
    return [pos, neg];
  }

  function executeFreeSlash(x0, y0, x1, y1) {
    const m = M();
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 18) return;
    const nx = -dy / len, ny = dx / len;
    const midX = (x0 + x1) * 0.5, midY = (y0 + y1) * 0.5;

    const nextPieces = [];
    let splits = 0;
    for (const p of freePieces) {
      if (freePieces.length + splits >= 36 || polyArea(p.poly) < 380) {
        nextPieces.push(p); continue;
      }
      // 将切割直线转换到该碎片的局部坐标系（减去 ox, oy）
      const lx = midX - (cx + p.ox), ly = midY - (cy + p.oy);
      const [pos, neg] = splitPolyByLine(p.poly, lx, ly, nx, ny);
      if (pos.length >= 3 && neg.length >= 3 && polyArea(pos) > 140 && polyArea(neg) > 140) {
        splits++;
        const kick = 2.4 + Math.random() * 1.4;
        nextPieces.push(
          { poly: pos, ox: p.ox + nx * 4.5, oy: p.oy + ny * 4.5, rot: p.rot, vx: nx * kick, vy: ny * kick, vr: (Math.random() - 0.5) * 0.025 },
          { poly: neg, ox: p.ox - nx * 4.5, oy: p.oy - ny * 4.5, rot: p.rot, vx: -nx * kick, vy: -ny * kick, vr: (Math.random() - 0.5) * 0.025 }
        );
      } else {
        nextPieces.push(p);
      }
    }

    slashLine = { x0, y0, x1, y1, life: 1 };
    if (splits > 0) {
      freePieces = nextPieces;
      cutCount++;
      const pan = Math.max(-0.6, Math.min(0.6, (midX - cx) / (W * 0.45)));
      const knife = activeKnife();
      // 刀具火花
      if (knife === 'fire') host.burst(midX, midY, '#FF5400', 14, { shard: true });
      else if (knife === 'laser') host.burst(midX, midY, '#00F5D4', 16, { shard: true });

      if (m.id === 'moon' || m.id === 'earth') {
        ASMR.earthSlice(Math.min(1, cutCount / 16), pan);
        const col = m.id === 'moon' ? '#F59E0B' : '#FF7B00';
        host.burst(midX, midY, col, 12, { shard: true });
        const label = m.id === 'moon' ? `${moonInfo.layer} · 第 ${cutCount} 刀` : `已劈成 ${freePieces.length} 块地壳!`;
        host.addScore(7, midX, midY - 26, label, '#D97706');
      } else {
        // 8 种水果完全差异化的声效 + 裂开/爆汁/碎渣/粘稠拉丝/冰晶视觉特效！
        ASMR.fruitSliceSound(m.id, pan);
        const fx = m.fx || 'splash';
        const ux = dx / (len || 1), uy = dy / (len || 1);

        if (fx === 'crystal_shatter') {
          // 水晶玻璃果：零果汁，满屏棱镜钻石冰晶碎屑 + 发光冰裂纹
          for (let k = 0; k < 18; k++) {
            const t = (Math.random() - 0.5) * 140;
            const bx = cx + ux * t + (Math.random() - 0.5) * 20;
            const by = cy + uy * t + (Math.random() - 0.5) * 20;
            const spd = 1.8 + Math.random() * 4.8, ang = Math.random() * Math.PI * 2;
            fruitBits.push({ x: bx, y: by, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, sz: 4 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.25, kind: 'crystal', col: k % 3 === 0 ? '#FFFFFF' : k % 2 === 0 ? '#A8F0FF' : '#FFB8DE' });
          }
          host.burst(midX, midY, '#A8F0FF', 16, { shard: true });
          host.addScore(8, midX, midY - 24, `冰晶劈裂 · ${freePieces.length} 块!`, '#38BDF8');
        } else if (fx === 'creamy_crumbs') {
          // 奶油牛油果：哑光奶油果泥抹痕 + 细腻软碎块（完全不出稀水！）
          for (let j = 0; j < 3; j++) {
            const t = (j - 1) * 34 + (Math.random() - 0.5) * 18;
            juicePools.push({ x: cx + ux * t, y: cy + uy * t, r: 16 + Math.random() * 14, sx: 1.8 + Math.random() * 0.8, rot: Math.atan2(uy, ux), col: m.juice, rim: m.juice, seed: Math.random() * 10, matte: true });
          }
          for (let k = 0; k < 14; k++) {
            const t = (Math.random() - 0.5) * 130;
            fruitBits.push({ x: cx + ux * t, y: cy + uy * t, vx: (Math.random() - 0.5) * 3.5 + nx * (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 3.5 + ny * (Math.random() - 0.5) * 4, sz: 3.5 + Math.random() * 5.2, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.14, kind: 'crumb', col: k % 3 === 0 ? '#E8F49C' : '#96C24A' });
          }
          host.burst(midX, midY, '#A8D458', 10, { wet: false });
          host.addScore(6, midX, midY - 24, `绵密奶油果泥 · ${freePieces.length} 块`, '#6E9B2E');
        } else {
          // 真实不规则水彩果汁池（多瓣流体渗进木砧板，告别假圆圈！）
          const poolN = fx === 'citrus_mist' ? 1 : 2;
          for (let j = 0; j < poolN; j++) {
            const t = (Math.random() - 0.5) * 100;
            juicePools.push({
              x: cx + ux * t + nx * (Math.random() - 0.5) * 24,
              y: cy + uy * t + ny * (Math.random() - 0.5) * 24,
              r: (fx === 'pulp_seeds' ? 26 : 20) + Math.random() * 24,
              sx: 0.72 + Math.random() * 0.65,
              rot: Math.random() * Math.PI,
              col: m.juice, rim: m.juiceRim || m.juice,
              seed: Math.random() * 18,
              matte: false,
            });
          }
          // 差异化果籽 / 果肉碎渣 / 柑橘雾珠 / 粘稠拉丝！
          if (fx === 'sticky_strand' || fx === 'kiwi_mucus') {
            // 蜜桃 / 猕猴桃：刀口两边拉出粘稠拉丝纤维！
            for (let s = 0; s < 5; s++) {
              const t = (s - 2) * 26 + (Math.random() - 0.5) * 12;
              const bx = cx + ux * t, by = cy + uy * t;
              fruitStrands.push({
                ax: bx + nx * 10, ay: by + ny * 10,
                bx: bx - nx * 10, by: by - ny * 10,
                vx: nx * 1.6, vy: ny * 1.6,
                w: 3.6 + Math.random() * 2.8,
                col: m.strandCol || 'rgba(255,220,230,0.86)',
                life: 1,
              });
            }
          }
          if (fx === 'citrus_mist') {
            // 柠檬：高压细密柑橘汁雾珠 + 透明果粒囊泡！
            for (let k = 0; k < 22; k++) {
              const side = k % 2 === 0 ? 1 : -1;
              const t = (Math.random() - 0.5) * 130;
              const spd = 2.6 + Math.random() * 5.6;
              fruitBits.push({ x: cx + ux * t, y: cy + uy * t, vx: nx * side * spd + (Math.random() - 0.5) * 2, vy: ny * side * spd + (Math.random() - 0.5) * 2, sz: k % 4 === 0 ? 4.2 : 1.8 + Math.random() * 2.0, rot: Math.random() * 6, vr: 0.08, kind: k % 4 === 0 ? 'vesicle' : 'droplet', col: k % 4 === 0 ? 'rgba(255,228,84,0.88)' : 'rgba(255,240,142,0.78)' });
            }
          } else if (fx === 'grape_burst') {
            // 巨峰紫葡萄：高压爆汁紫浆珠 + 晶莹果冻肉粒四溅！
            for (let k = 0; k < 24; k++) {
              const side = k % 2 === 0 ? 1 : -1;
              const t = (Math.random() - 0.5) * 125;
              const spd = 2.4 + Math.random() * 6.0;
              fruitBits.push({
                x: cx + ux * t, y: cy + uy * t,
                vx: nx * side * spd + (Math.random() - 0.5) * 2.4,
                vy: ny * side * spd + (Math.random() - 0.5) * 2.4,
                sz: k % 3 === 0 ? (4.0 + Math.random() * 3.0) : (2.2 + Math.random() * 2.6),
                rot: Math.random() * 6, vr: 0.1,
                kind: 'droplet',
                col: k % 3 === 0 ? 'rgba(204, 244, 186, 0.85)' : 'rgba(136, 44, 198, 0.86)',
              });
            }
          } else {
            // 西瓜黑籽 / 火龙果漫天黑芝麻籽+红渣 / 草莓金籽+酱渣 / 猕猴桃黑籽+绿渣
            const cnt = fx === 'pulp_seeds' ? 20 : 12;
            for (let k = 0; k < cnt; k++) {
              const t = (Math.random() - 0.5) * 130;
              const spd = 1.4 + Math.random() * 4.4, ang = Math.random() * Math.PI * 2;
              const isSeed = (fx === 'pulp_seeds' || fx === 'kiwi_mucus' || fx === 'splash') ? (k % 2 === 0) : (fx === 'berry_jam' && k % 3 === 0);
              fruitBits.push({
                x: cx + ux * t + (Math.random() - 0.5) * 18,
                y: cy + uy * t + (Math.random() - 0.5) * 18,
                vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
                sz: isSeed ? (fx === 'splash' ? 4.6 : 2.6) : (3.4 + Math.random() * 4.6),
                rot: ang, vr: (Math.random() - 0.5) * 0.16,
                kind: isSeed ? 'seed' : 'pulp',
                col: isSeed ? (fx === 'berry_jam' ? '#F5C445' : '#1E1815') : m.pulpCol,
              });
            }
          }
          if (juicePools.length > 26) juicePools.splice(0, juicePools.length - 26);
          if (fruitBits.length > 140) fruitBits.splice(0, fruitBits.length - 140);
          if (fruitStrands.length > 24) fruitStrands.splice(0, fruitStrands.length - 24);
          host.burst(midX, midY, m.pulpCol || '#FF5C77', 14, { wet: true });
          const msgMap = { splash: '沙沙脆爆!', grape_burst: '啵噗爆汁!', pulp_seeds: '红浆黑籽!', sticky_strand: '蜜汁拉丝!', berry_jam: '草莓爆酱!', kiwi_mucus: '果胶拉丝!', citrus_mist: '柑橘喷雾!' };
          host.addScore(6, midX, midY - 24, `${msgMap[fx] || '切出爆汁'} ${freePieces.length}块`, m.pulpCol || '#FF5C77');
        }
      }
      host.shake(3.4);
      host.refreshUI();
    }
  }

  // ---------- 专属 3D 手工香皂刨卷交互与物理 ----------
  function getSoapGeo() {
    const bw = Math.min(208, W * 0.56);
    const bh = 104;
    const depthX = 32, depthY = -22;
    const remFrac = Math.max(0.24, 1 - (cutCount / M().maxSlices) * 0.72);
    const curH = bh * remFrac;
    const baseBotY = cy + 44;
    const topY = baseBotY - curH;
    const leftX = cx - bw * 0.54;
    return { bw, bh, curH, remFrac, leftX, topY, baseBotY, depthX, depthY };
  }

  function currentSoapLayer(offset = 0) {
    const st = SOAP_STYLES[soapStyleIdx];
    const progress = (cutCount + offset) / Math.max(1, M().maxSlices);
    const idx = Math.min(st.layers.length - 1, Math.floor(progress * st.layers.length));
    return { idx, layer: st.layers[idx], nextLayer: st.layers[Math.min(st.layers.length - 1, idx + 1)] };
  }

  function startSoapShave(auto = true, laneHint = null) {
    if (cutCount >= M().maxSlices) {
      resetBlock(true);
      ASMR.glazePour(0);
      host && host.toast(`换上一块全新的「${SOAP_STYLES[soapStyleIdx].name}」🧼`);
      host && host.refreshUI();
      return;
    }
    const { idx } = currentSoapLayer();
    const laneIdx = laneHint !== null ? laneHint : (cutCount % 3);
    soapShave = { prog: auto ? 0.04 : 0.02, auto, laneIdx, layerIdx: idx, sfxPlayed: false };
    if (auto) {
      ASMR.soapSlice((laneIdx - 1) * 0.16, soapTool);
      soapShave.sfxPlayed = true;
    }
  }

  function finishSoapShave() {
    if (!soapShave) return;
    const geo = getSoapGeo();
    const st = SOAP_STYLES[soapStyleIdx];
    const layer = st.layers[soapShave.layerIdx] || st.layers[0];
    const nextLayer = st.layers[Math.min(st.layers.length - 1, soapShave.layerIdx + 1)];
    const lane = soapShave.laneIdx;
    cutCount++;

    // 记录香皂顶面刨出的新光滑凹槽
    soapGrooves.push({ lane, col: nextLayer.top, inner: layer.inner, cutIdx: cutCount });
    if (soapGrooves.length > 9) soapGrooves.shift();

    // 产出真实立体卷曲的 3D 螺旋肥皂卷！
    const spawnX = geo.leftX + geo.bw + 8 + lane * 6;
    const spawnY = geo.topY - 6 - lane * 6;
    if (soapTool === 'curl') {
      // 刨长卷模式：1~2 个饱满厚实的多圈螺旋大肥皂卷弹落堆积！
      soapCurls.push({
        x: spawnX, y: spawnY,
        vx: 1.5 + Math.random() * 2.2,
        vy: -2.2 - Math.random() * 1.4,
        rot: (Math.random() - 0.5) * 0.55,
        vr: (Math.random() - 0.5) * 0.12,
        radius: 13.5 + Math.random() * 3.5,
        width: 26 + Math.random() * 6,
        turns: 2.3 + Math.random() * 0.7,
        col: layer.mid, colHi: layer.top, colDeep: layer.deep, inner: layer.inner,
        floorY: geo.baseBotY + 26 + (Math.random() - 0.5) * 32,
        targetX: cx - 88 + ((soapCurls.length * 41 + Math.random() * 22) % 190),
        rest: false,
      });
    } else {
      // 格纹脆铲卷：一连串 4 个迷你紧卷小肥皂卷 + 卷边蜡块哗啦弹落！
      for (let k = 0; k < 4; k++) {
        const lay = st.layers[(soapShave.layerIdx + (k % 2)) % st.layers.length];
        soapCurls.push({
          x: geo.leftX + geo.bw * (0.45 + k * 0.16),
          y: geo.topY - 4 - lane * 5,
          vx: 1.4 + k * 0.65 + Math.random() * 1.4,
          vy: -2.4 - Math.random() * 1.8,
          rot: (Math.random() - 0.5) * 0.9,
          vr: (Math.random() - 0.5) * 0.18,
          radius: 8.2 + Math.random() * 2.6,
          width: 15 + Math.random() * 4,
          turns: 1.9 + Math.random() * 0.6,
          col: lay.mid, colHi: lay.top, colDeep: lay.deep, inner: lay.inner,
          floorY: geo.baseBotY + 22 + (Math.random() - 0.5) * 38,
          targetX: cx - 102 + ((soapCurls.length * 31 + k * 27 + Math.random() * 18) % 210),
          rest: false,
        });
      }
    }
    if (soapCurls.length > 34) soapCurls.splice(0, soapCurls.length - 34);

    // 同步飞散细碎蜡质香皂薄片屑
    for (let i = 0; i < 9; i++) {
      soapFlakes.push({
        x: spawnX - 18 + (Math.random() - 0.5) * 36,
        y: spawnY + (Math.random() - 0.5) * 14,
        vx: 0.8 + Math.random() * 3.4,
        vy: -1.8 - Math.random() * 2.4,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.24,
        w: 4.5 + Math.random() * 4.5,
        h: 2.2 + Math.random() * 2.4,
        col: i % 2 === 0 ? layer.inner : layer.top,
        floorY: geo.baseBotY + 28 + (Math.random() - 0.5) * 34,
        rest: false,
      });
    }
    if (soapFlakes.length > 75) soapFlakes.splice(0, soapFlakes.length - 75);

    soapShave = null;
    host.shake(1.8);
    host.addScore(
      6,
      cx + 18,
      geo.topY - 46,
      cutCount >= M().maxSlices ? '🧼 整块刨空啦!' : (soapTool === 'curl' ? '沙沙卷出大皂卷!' : '咔嚓脆铲小卷!'),
      layer.deep
    );
    if (cutCount >= M().maxSlices) ASMR.chime(0);
    host.refreshUI();
  }

  // 绘制高细节 3D 立体螺旋肥皂卷（外层丝滑柱体 + 两侧阿基米德多圈螺旋切面 + 内层浅蜡色对比 + 卷尾翘边！）
  function draw3DSoapCurl(ctx, x, y, radius, width, turns, colHi, colMid, colDeep, innerCol, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    const hw = width * 0.5;
    // 1. 柔和接触落影
    ctx.fillStyle = 'rgba(78, 52, 32, 0.17)';
    ctx.beginPath();
    ctx.ellipse(2, radius * 0.88, hw + radius * 0.55, radius * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. 卷筒侧面实体（立体圆柱渐变：顶面亮蜡光 -> 中间主色 -> 底部柔影）
    const cylG = ctx.createLinearGradient(0, -radius, 0, radius);
    cylG.addColorStop(0, colHi);
    cylG.addColorStop(0.28, innerCol);
    cylG.addColorStop(0.60, colMid);
    cylG.addColorStop(1, colDeep);
    ctx.fillStyle = cylG;
    ctx.beginPath();
    ctx.moveTo(-hw, -radius);
    ctx.lineTo(hw, -radius);
    ctx.arc(hw, 0, radius, -Math.PI / 2, Math.PI / 2, false);
    ctx.lineTo(-hw, radius);
    ctx.arc(-hw, 0, radius, Math.PI / 2, -Math.PI / 2, false);
    ctx.closePath();
    ctx.fill();

    // 卷筒表面的顺向刀刨微细拉丝纹（逼真蜡质手工刨感！）
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 0.95;
    for (let sy = -radius * 0.56; sy <= radius * 0.44; sy += radius * 0.34) {
      ctx.beginPath();
      ctx.moveTo(-hw - radius * 0.35, sy);
      ctx.lineTo(hw - radius * 0.86, sy);
      ctx.stroke();
    }
    // 顶部丝绸镜面反光条
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.beginPath();
    ctx.roundRect(-hw - radius * 0.28, -radius * 0.78, width - radius * 0.52, radius * 0.28, 2);
    ctx.fill();

    // 3. 右侧暴露的精细多圈阿基米德螺旋端面（一圈一圈卷起来的视觉灵魂！）
    ctx.save();
    ctx.translate(hw, 0);
    // 端面底盘
    const endG = ctx.createRadialGradient(-radius * 0.2, -radius * 0.2, 1, 0, 0, radius);
    endG.addColorStop(0, innerCol);
    endG.addColorStop(0.65, colHi);
    endG.addColorStop(1, colMid);
    ctx.fillStyle = endG;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 0.86, radius, 0, 0, Math.PI * 2);
    ctx.fill();

    // 螺旋缝隙立体暗线（从圆心旋转 2.3~3 圈向外展开！）
    const steps = 38;
    const maxTheta = Math.PI * 2 * turns;
    ctx.strokeStyle = colDeep;
    ctx.lineWidth = Math.max(1.25, radius * 0.13);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const th = u * maxTheta;
      const rr = u * radius * 0.92;
      const sx = Math.cos(th) * rr * 0.84;
      const sy = Math.sin(th) * rr;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    // 螺旋内壁亮边高光（紧贴暗线偏移 0.8px，立现薄片厚度的 3D 层次！）
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = Math.max(0.85, radius * 0.08);
    ctx.beginPath();
    for (let i = 4; i <= steps; i++) {
      const u = i / steps;
      const th = u * maxTheta;
      const rr = u * radius * 0.85;
      const sx = Math.cos(th) * rr * 0.84 - 0.7;
      const sy = Math.sin(th) * rr - 0.7;
      if (i === 4) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.restore();

    // 4. 卷片外缘自然微微翘起的薄尾巴（生动不呆板）
    ctx.fillStyle = colHi;
    ctx.beginPath();
    ctx.moveTo(-hw + 1, radius * 0.78);
    ctx.lineTo(hw - 1, radius * 0.78);
    ctx.lineTo(hw + radius * 0.42, radius * 1.06);
    ctx.lineTo(-hw + radius * 0.24, radius * 1.06);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 0.85;
    ctx.stroke();

    ctx.restore();
  }

  // 绘制斜角刨皂专用 3D 不锈钢雕刻刀（支持钢刀 / 1000°C 红刀 / 激光刀！）
  function drawSoapKnife(ctx, x, y, tilt) {
    const knife = activeKnife();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);

    // 刀身柔和落影
    ctx.save();
    ctx.translate(5, 11);
    ctx.fillStyle = 'rgba(62, 42, 24, 0.16)';
    ctx.beginPath();
    ctx.roundRect(-22, -9, 136, 19, 7);
    ctx.fill();
    ctx.restore();

    if (knife === 'laser') {
      ctx.shadowColor = '#00F5D4'; ctx.shadowBlur = 18;
      ctx.fillStyle = '#00F5D4';
      ctx.beginPath(); ctx.moveTo(-28, 6); ctx.lineTo(-8, -7); ctx.lineTo(26, -7); ctx.lineTo(26, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-16, -2, 40, 4);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#1E2538';
      ctx.beginPath(); ctx.roundRect(24, -10, 86, 20, [4, 10, 10, 4]); ctx.fill();
    } else if (knife === 'fire') {
      ctx.shadowColor = '#FF4D00'; ctx.shadowBlur = 20;
      const fg = ctx.createLinearGradient(-28, 6, 26, -7);
      fg.addColorStop(0, '#FFFBEB'); fg.addColorStop(0.32, '#FFBA08'); fg.addColorStop(0.7, '#FF4D00'); fg.addColorStop(1, '#7F1D1D');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.moveTo(-28, 6); ctx.lineTo(-8, -7); ctx.lineTo(26, -7); ctx.lineTo(26, 6); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#2B1F1E';
      ctx.beginPath(); ctx.roundRect(24, -10, 86, 20, [4, 10, 10, 4]); ctx.fill();
    } else {
      // 镜面抛光不锈钢刨皂刀片
      const bg = ctx.createLinearGradient(-28, -8, 24, 8);
      bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(0.45, '#DCE5EF'); bg.addColorStop(0.82, '#94A3B8'); bg.addColorStop(1, '#CBD5E1');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.moveTo(-28, 6.5); ctx.lineTo(-8, -7.5); ctx.lineTo(26, -7.5); ctx.lineTo(26, 6.5); ctx.closePath(); ctx.fill();
      // 锋利刃口镜面亮线
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(-28, 6.5); ctx.lineTo(-18, 3.6); ctx.lineTo(26, 3.6); ctx.lineTo(26, 6.5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.50)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-28, 6.5); ctx.lineTo(-8, -7.5); ctx.lineTo(26, -7.5); ctx.lineTo(26, 6.5); ctx.closePath(); ctx.stroke();

      // 黄铜护手 + 原木胡桃刀柄 + 双铆钉
      const bolG = ctx.createLinearGradient(24, -9, 24, 9);
      bolG.addColorStop(0, '#FDE68A'); bolG.addColorStop(0.5, '#D99B38'); bolG.addColorStop(1, '#854D0E');
      ctx.fillStyle = bolG;
      ctx.beginPath(); ctx.roundRect(24, -9, 10, 18, 2.5); ctx.fill();

      const hg = ctx.createLinearGradient(34, -10, 34, 10);
      hg.addColorStop(0, '#D49E68'); hg.addColorStop(0.4, '#9E6636'); hg.addColorStop(1, '#5A3214');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.roundRect(33, -9.5, 78, 19, [3, 10, 10, 3]); ctx.fill();
      ctx.fillStyle = 'rgba(255, 240, 220, 0.28)';
      ctx.beginPath(); ctx.roundRect(36, -7.2, 68, 4, 2); ctx.fill();
      // 精致双黄铜铆钉
      ctx.fillStyle = '#FCD34D';
      ctx.beginPath(); ctx.arc(54, 0, 2.3, 0, Math.PI * 2); ctx.arc(82, 0, 2.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawSoapScene(ctx) {
    drawBoard(ctx, false);
    const geo = getSoapGeo();
    const { bw, curH, leftX, topY, baseBotY, depthX, depthY } = geo;
    const rightX = leftX + bw;
    const st = SOAP_STYLES[soapStyleIdx];
    const { idx: topLayerIdx, layer: topLayer } = currentSoapLayer();
    const layers = st.layers;
    const visibleLayers = layers.slice(topLayerIdx);

    // 顶部精致提示状态微胶囊
    ctx.save();
    ctx.font = '700 11.5px system-ui, -apple-system, sans-serif';
    const badgeTxt = `${st.name} · 已刨 ${cutCount}/${M().maxSlices} 卷`;
    const bwPill = ctx.measureText(badgeTxt).width + 24;
    ctx.fillStyle = 'rgba(255, 252, 246, 0.90)';
    ctx.beginPath(); ctx.roundRect(cx - bwPill * 0.5, 104, bwPill, 24, 999); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.06)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = topLayer.deep; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(badgeTxt, cx, 116.5);
    ctx.restore();

    // 1. 3D 立体手工皂落地柔和投影（按 3/4 平行四边形轮廓）
    ctx.save();
    ctx.fillStyle = 'rgba(72, 46, 22, 0.20)';
    ctx.beginPath();
    ctx.moveTo(leftX + 4, baseBotY + 8);
    ctx.lineTo(rightX + 8, baseBotY + 10);
    ctx.lineTo(rightX + depthX + 10, baseBotY + depthY + 8);
    ctx.lineTo(leftX + depthX + 4, baseBotY + depthY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(72, 46, 22, 0.08)';
    ctx.beginPath();
    ctx.ellipse(cx + 8, baseBotY + 4, bw * 0.62, 18, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. 3D 手工香皂右侧纵深斜壁（每层丝滑千层色带 + 蜡质圆润倒角！）
    const lh = curH / visibleLayers.length;
    ctx.save();
    visibleLayers.forEach((lay, i) => {
      const y0 = topY + i * lh;
      const y1 = topY + (i + 1) * lh + 0.8;
      const sg = ctx.createLinearGradient(rightX, y0, rightX + depthX, y1 + depthY);
      sg.addColorStop(0, lay.mid);
      sg.addColorStop(1, lay.deep);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(rightX, y0);
      ctx.lineTo(rightX + depthX, y0 + depthY);
      ctx.lineTo(rightX + depthX, y1 + depthY);
      ctx.lineTo(rightX, y1);
      ctx.closePath();
      ctx.fill();
    });
    // 右侧壁外棱柔和包边
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(rightX, topY);
    ctx.lineTo(rightX + depthX, topY + depthY);
    ctx.lineTo(rightX + depthX, baseBotY + depthY);
    ctx.lineTo(rightX, baseBotY);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // 3. 3D 手工香皂正面千层厚壁（带圆润倒角、蜡质次表面柔光与柔和层间融合！）
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(leftX, topY, bw, curH, [7, 6, 8, 8]);
    ctx.clip();
    visibleLayers.forEach((lay, i) => {
      const y0 = topY + i * lh;
      const fg = ctx.createLinearGradient(leftX, y0, leftX, y0 + lh);
      fg.addColorStop(0, lay.top);
      fg.addColorStop(0.5, lay.mid);
      fg.addColorStop(1, lay.deep);
      ctx.fillStyle = fg;
      ctx.fillRect(leftX, y0 - 0.5, bw, lh + 1.5);
      // 柔和的奶霜层间过渡亮线
      if (i > 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.fillRect(leftX, y0 - 0.8, bw, 2.0);
      }
    });
    // 正面整体蜡质柔光渐变（左上亮、右下微暗）
    const waxF = ctx.createLinearGradient(leftX, topY, rightX, baseBotY);
    waxF.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    waxF.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
    waxF.addColorStop(1, 'rgba(85, 50, 70, 0.14)');
    ctx.fillStyle = waxF;
    ctx.fillRect(leftX, topY, bw, curH);

    // 格纹脆铲模式下，正面也带精细预切竖纹刻槽
    if (soapTool === 'grid') {
      for (let gx = leftX + 24; gx < rightX - 6; gx += 24) {
        ctx.strokeStyle = 'rgba(72, 36, 56, 0.20)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(gx, topY); ctx.lineTo(gx, baseBotY); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(gx + 1.1, topY); ctx.lineTo(gx + 1.1, baseBotY); ctx.stroke();
      }
    }
    ctx.restore();

    // 正面外轮廓柔和反光倒角边
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(leftX, topY, bw, curH, [7, 6, 8, 8]); ctx.stroke();

    // 4. 3D 手工香皂顶面（承接暖日光 + 复古手工压印 + 格纹刻痕 + 实时刨削出的光滑凹槽通道！）
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leftX + 3, topY + 1);
    ctx.lineTo(leftX + depthX + 2, topY + depthY + 1);
    ctx.lineTo(rightX + depthX - 2, topY + depthY + 1);
    ctx.lineTo(rightX - 2, topY + 1);
    ctx.closePath();
    const topG = ctx.createLinearGradient(leftX, topY + depthY, rightX + depthX, topY);
    topG.addColorStop(0, topLayer.inner);
    topG.addColorStop(0.45, topLayer.top);
    topG.addColorStop(1, topLayer.mid);
    ctx.fillStyle = topG;
    ctx.fill();
    ctx.clip();

    // 4a. 已刨出来的 3 条横向光滑凹槽通道（显出刚刨完的清新亮面与下层透色！）
    for (const gr of soapGrooves) {
      const f0 = gr.lane / 3;
      const f1 = (gr.lane + 1) / 3;
      const gx0 = leftX + depthX * f0, gy0 = topY + depthY * f0;
      const gx1 = leftX + depthX * f1, gy1 = topY + depthY * f1;
      const gg = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
      gg.addColorStop(0, 'rgba(255,255,255,0.42)');
      gg.addColorStop(0.5, gr.col);
      gg.addColorStop(1, 'rgba(90, 50, 70, 0.14)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.moveTo(gx0, gy0);
      ctx.lineTo(gx0 + bw, gy0);
      ctx.lineTo(gx1 + bw, gy1);
      ctx.lineTo(gx1, gy1);
      ctx.closePath();
      ctx.fill();
    }

    // 4b. 正在刨削中的实时鲜亮剥离沟槽（紧跟刀锋后方展开！）
    if (soapShave) {
      const f0 = soapShave.laneIdx / 3;
      const f1 = (soapShave.laneIdx + 1) / 3;
      const gx0 = leftX + depthX * f0, gy0 = topY + depthY * f0;
      const gx1 = leftX + depthX * f1, gy1 = topY + depthY * f1;
      const cutW = bw * soapShave.prog;
      ctx.fillStyle = topLayer.inner;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.moveTo(gx0, gy0);
      ctx.lineTo(gx0 + cutW, gy0);
      ctx.lineTo(gx1 + cutW, gy1);
      ctx.lineTo(gx1, gy1);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 4c. 格纹脆铲模式的顶面十字预切棋盘刻槽
    if (soapTool === 'grid') {
      for (let gx = leftX + 24; gx < rightX - 4; gx += 24) {
        ctx.strokeStyle = 'rgba(72, 36, 56, 0.22)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(gx, topY); ctx.lineTo(gx + depthX, topY + depthY); ctx.stroke();
      }
      for (let r = 1; r < 3; r++) {
        const rf = r / 3;
        ctx.strokeStyle = 'rgba(72, 36, 56, 0.22)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(leftX + depthX * rf, topY + depthY * rf); ctx.lineTo(rightX + depthX * rf, topY + depthY * rf); ctx.stroke();
      }
    } else if (cutCount === 0) {
      // 未刨动的新手工皂顶面精致复古凹雕印章（高级感瞬间拉满！）
      ctx.save();
      ctx.translate(cx + depthX * 0.25, topY + depthY * 0.48);
      ctx.transform(1, 0, -0.45, 0.65, 0, 0);
      ctx.strokeStyle = 'rgba(110, 62, 82, 0.22)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(-52, -11, 104, 22, 6); ctx.stroke();
      ctx.fillStyle = 'rgba(110, 62, 82, 0.30)';
      ctx.font = '800 10px ui-serif, Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(st.stamp, 0, 0.5);
      ctx.restore();
    }
    ctx.restore();

    // 顶面外沿锐利柔和蜡质高光边
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(leftX + 3, topY + 1);
    ctx.lineTo(leftX + depthX + 2, topY + depthY + 1);
    ctx.lineTo(rightX + depthX - 2, topY + depthY + 1);
    ctx.lineTo(rightX - 2, topY + 1);
    ctx.closePath();
    ctx.stroke();

    // 5. 已铲落堆积在木板上的高细节 3D 螺旋肥皂卷与蜡质碎屑！
    for (const fl of soapFlakes) {
      ctx.save();
      ctx.translate(fl.x, fl.y);
      ctx.rotate(fl.rot);
      ctx.fillStyle = fl.col;
      ctx.beginPath();
      ctx.roundRect(-fl.w * 0.5, -fl.h * 0.5, fl.w, fl.h, 1.2);
      ctx.fill();
      ctx.restore();
    }
    for (const c of soapCurls) {
      draw3DSoapCurl(ctx, c.x, c.y, c.radius, c.width, c.turns, c.colHi, c.col, c.colDeep, c.inner, c.rot);
    }

    // 6. 刀锋前方正在「实时一圈一圈越卷越大」的 3D 螺旋肥皂卷 + 立体斜角刨刀！
    let knifeX = leftX + 26;
    let knifeY = topY - 22;
    let knifeTilt = -0.34;
    if (soapShave) {
      const p = soapShave.prog;
      const laneF = (soapShave.laneIdx + 0.5) / 3;
      const laneX = leftX + depthX * laneF;
      const laneY = topY + depthY * laneF;
      const cutPosX = laneX + bw * p;
      knifeX = cutPosX + 24;
      knifeY = laneY - 7;
      knifeTilt = -0.26;

      // 实时成长的螺旋大肥皂卷（随刀片推进从 0.35 圈一路卷大到 2.8 圈！）
      const lay = st.layers[soapShave.layerIdx] || topLayer;
      if (p > 0.06) {
        const liveR = (soapTool === 'curl' ? 5.5 : 4.2) + p * (soapTool === 'curl' ? 11.5 : 6.8);
        const liveW = soapTool === 'curl' ? 28 : 18;
        const liveTurns = 0.5 + p * 2.3;
        draw3DSoapCurl(ctx, cutPosX + 2, laneY - liveR * 0.92, liveR, liveW, liveTurns, lay.top, lay.mid, lay.deep, lay.inner, -0.18 - p * 0.25);
        if (soapTool === 'grid' && p > 0.35) {
          draw3DSoapCurl(ctx, cutPosX - 18, laneY - liveR * 0.72, liveR * 0.76, 15, liveTurns * 0.85, lay.top, lay.mid, lay.deep, lay.inner, 0.22);
        }
      }
    } else {
      knifeY += Math.sin(moonTime * 2.4) * 3.2;
    }
    drawSoapKnife(ctx, knifeX, knifeY, knifeTilt);

    if (cutCount === 0 && !soapShave) {
      ctx.save();
      ctx.fillStyle = 'rgba(116, 78, 44, 0.62)';
      ctx.font = '700 11.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('→ 向右顺推或点下方「铲一卷」，削出饱满螺旋肥皂卷', cx, baseBotY + 58);
      ctx.restore();
    }
  }

  // ---------- 逐片模式（星球 / 玻璃 / 椰子 / 动物）----------
  function completeSequentialCut() {
    const m = M();
    const total = getTargetSlices(m);
    if (cutCount >= total) { holdingChop = false; resetBlock(true); host.refreshUI(); return; }
    cutCount++;
    const pan = -0.15 + (cutCount / total) * 0.30;
    const ratio = cutCount / total;
    const knife = activeKnife();
    const fine = F();

    if (knife === 'fire') host.burst(cx + 42, cy, '#FF5400', m.planet && total >= 50 ? 6 : 12, { shard: true });
    else if (knife === 'laser') {
      host.burst(cx + 42, cy, '#00F5D4', m.planet && total >= 50 ? 7 : 14, { shard: true });
      shavings.push({ kind: 'slash', x: cx + 44, y: cy, vx: 0, vy: 0, r: 1, col: '#00F5D4', life: 1 });
    }

    if (m.id === 'earth') {
      const d = Math.min(1, Math.abs(ratio - 0.5) * 2);
      const depth = Math.round((1 - d) * 6371);
      earthInfo = ratio >= 1
        ? { layer: `全部 ${total} 刀切完！`, depth: 0, temp: 15, col: '#FFE066' }
        : d < 0.24 ? { layer: '固态铁镍内核', depth, temp: 5500, col: '#FFE066' }
        : d < 0.56 ? { layer: '液态熔铁外核', depth, temp: 4200, col: '#FFB703' }
        : d < 0.88 ? { layer: '高温岩石地幔', depth, temp: 2200, col: '#FF7A59' }
        : { layer: '地壳与海洋', depth, temp: 180, col: '#7DD3FC' };
      ASMR.earthSlice(1 - d, pan);
      const pl = getPlanetLayout('earth');
      host.burst(cx + 30, pl.bodyCy, earthInfo.col, total >= 50 ? 7 : 14, { shard: true });
      // 按真实球体几何定位每块横向坐标（总宽 = 2R * 1.15），所有切块整齐拼回一个饱满圆球！
      const normCenter = ((cutCount - 0.5) / total) * 2 - 1;
      const targetX = cx + normCenter * (pl.fallenR * 1.15);
      fallen.push({
        kind: 'earth', ratio, prevRatio: (cutCount - 1) / total,
        cutIdx: cutCount, totalCuts: total,
        fallenR: pl.fallenR, sliceScaleX: fine.sliceScaleX,
        x: cx + 44, y: pl.bodyCy, targetX,
        vx: (targetX - (cx + 44)) * 0.08, vy: -1.8,
        rot: 0, vr: (Math.random() - 0.5) * 0.006, restRot: 0,
        floorY: pl.shelfY,
        rest: false,
      });
      const nowF = performance.now();
      const label = ratio >= 1 ? `🌍 ${total} 刀全切完!` : `${earthInfo.layer} · ${cutCount}/${total}`;
      if (ratio >= 1 || nowF - lastPlanetFloat > 240) {
        lastPlanetFloat = nowF;
        host.addScore(total >= 50 ? 4 : 8, cx - 24, cy - 102, label, earthInfo.col);
      } else {
        host.addScore(total >= 50 ? 4 : 8, -999, -999, '', earthInfo.col);
      }
      if (ratio >= 1) { holdingChop = false; ASMR.chime(0); }
    } else if (m.id === 'moon') {
      const d = Math.min(1, Math.abs(ratio - 0.5) * 2);
      const depth = Math.round((1 - d) * 1737);
      moonInfo = ratio >= 1
        ? { layer: `全部 ${total} 刀切完！`, depth: 0, temp: -20, col: '#FDE047' }
        : d < 0.20 ? { layer: '固态铁镍内月核', depth, temp: 1650, col: '#FEF08A' }
        : d < 0.38 ? { layer: '液态熔铁外月核', depth, temp: 1420, col: '#FBBF24' }
        : d < 0.58 ? { layer: '部分熔融下月幔', depth, temp: 1180, col: '#FB923C' }
        : d < 0.88 ? { layer: '玄武岩岩石月幔', depth, temp: 820, col: '#CBD5E1' }
        : { layer: '斜长岩月壳', depth, temp: 240, col: '#E2E8F0' };
      ASMR.earthSlice(1 - d, pan);
      const pl = getPlanetLayout('moon');
      host.burst(cx + 30, pl.bodyCy, moonInfo.col, total >= 50 ? 7 : 14, { shard: true });
      const normCenter = ((cutCount - 0.5) / total) * 2 - 1;
      const targetX = cx + normCenter * (pl.fallenR * 1.15);
      fallen.push({
        kind: 'moon', ratio, prevRatio: (cutCount - 1) / total,
        cutIdx: cutCount, totalCuts: total,
        fallenR: pl.fallenR, sliceScaleX: fine.sliceScaleX,
        x: cx + 44, y: pl.bodyCy, targetX,
        vx: (targetX - (cx + 44)) * 0.08, vy: -1.8,
        rot: 0, vr: (Math.random() - 0.5) * 0.006, restRot: 0,
        floorY: pl.shelfY,
        rest: false,
      });
      const nowF = performance.now();
      const label = ratio >= 1 ? `🌕 ${total} 刀全切完!` : `${moonInfo.layer} · ${cutCount}/${total}`;
      if (ratio >= 1 || nowF - lastPlanetFloat > 240) {
        lastPlanetFloat = nowF;
        host.addScore(total >= 50 ? 4 : 8, cx - 24, cy - 102, label, moonInfo.col);
      } else {
        host.addScore(total >= 50 ? 4 : 8, -999, -999, '', moonInfo.col);
      }
      if (ratio >= 1) { holdingChop = false; ASMR.chime(0); }
    } else if (m.id === 'soap') {
      ASMR.soapSlice(pan);
      const soapCols = ['#FF8FB3', '#FFC857', '#6EE798', '#56CFE1', '#B392F0'];
      // 一整列 5 块彩色肥皂小方格一片一片散开滚落并真实堆叠在砧板上！
      for (let k = 0; k < 5; k++) {
        fallen.push({
          kind: 'soapCube', col: soapCols[k],
          x: cx + 44 + (Math.random() - 0.5) * 6,
          y: cy - 42 + k * 24,
          vx: 1.8 + Math.random() * 2.6, vy: -1.6 - Math.random() * 1.8,
          rot: (Math.random() - 0.5) * 0.4, vr: (Math.random() - 0.5) * 0.22,
          floorY: cy + 62 + Math.random() * 24,
          rest: false,
        });
        shavings.push({ kind: 'curl', x: cx + 46, y: cy - 38 + k * 19, vx: 2.2 + Math.random() * 2.5, vy: -2.4 - Math.random() * 1.8, rot: Math.random() * 6, vr: 0.18, r: 7 + Math.random() * 4, col: soapCols[k], life: 1 });
      }
      if (fallen.length > 45) fallen.splice(0, fallen.length - 45);
      host.addScore(6, cx, cy - 55, '沙沙落块!', '#FF85A1');
    } else if (m.id === 'glass') {
      ASMR.glassSlice(pan);
      addTimer(() => ASMR.glassClink(0.95 + Math.random() * 0.25, pan - 0.25), 140);
      host.burst(cx + 35, cy, '#B8F2FF', 16, { shard: true });
      fallen.push({ kind: 'glass', ratio, cutIdx: cutCount, x: cx + 50, y: cy + 6, vx: 3.2 + Math.random(), vy: -2.0, rot: 0, vr: 0.1, floorY: cy + 88, rest: false });
      host.addScore(6, cx, cy - 55, '叮咔琉璃!', '#38BDF8');
    } else if (m.id === 'coconut') {
      ASMR.coconutSlice(pan);
      host.burst(cx + 25, cy, '#FFFFFF', 14, { wet: true });
      host.burst(cx + 25, cy + 8, '#D8F6FF', 10, { wet: true });
      fallen.push({ kind: 'coconut', ratio, cutIdx: cutCount, x: cx + 50, y: cy + 6, vx: 3.2 + Math.random(), vy: -2.0, rot: 0, vr: 0.1, floorY: cy + 88, rest: false });
      host.addScore(6, cx, cy - 55, '咔嚓椰汁!', '#8B5A2B');
    } else if (m.id === 'animal') {
      ASMR.claySlice(pan);
      host.burst(cx + 25, cy, ANIMALS[animalIdx].bg, 10);
      fallen.push({ kind: 'animal', ratio, cutIdx: cutCount, x: cx + 50, y: cy + 6, vx: 3.0, vy: -1.8, rot: 0, vr: 0.08, floorY: cy + 88, rest: false });
      host.addScore(5, cx, cy - 55, `第 ${cutCount} 刀`, '#FF85A1');
    }
    const maxKeep = m.planet ? Math.max(45, total) : 45;
    if (fallen.length > maxKeep) fallen.shift();
    host.shake(m.planet ? Math.max(0.85, 3.0 * fine.bladeScaleX) : 3.2);
    host.refreshUI();
  }

  function triggerChop() {
    if (autoChopping) return;
    if (cutCount >= getTargetSlices()) {
      holdingChop = false;
      resetBlock(true);
      const mId = M().id;
      host.toast(mId === 'animal' ? '已换上新一只软陶盲盒 🐾' : (mId === 'coconut' ? '已换上全新鲜椰子 🥥' : '已换上全新材质块 ✨'));
      host.refreshUI();
      return;
    }
    autoChopping = true;
    knifeProg = Math.max(knifeProg, 0.06);
  }

  function onHold(act, isDown) {
    if (act === 'chop') {
      holdingChop = !!isDown;
      if (isDown) {
        holdChopTimer = 0;
        triggerChop();
      }
    }
  }

  // 3D 鲜果二级分类（3 大手感想效分类 × 每组 3 款鲜果，告别 15 项横向滚动！）
  const FRUIT_GROUPS = [
    { id: 'juicy', name: '💦 爆汁脆果', items: ['watermelon', 'grape', 'strawberry'] },
    { id: 'silky', name: '🍯 拉丝软果', items: ['peach', 'kiwi', 'avocado'] },
    { id: 'zesty', name: '✨ 籽果&水晶', items: ['dragonfruit', 'lemon', 'glass_fruit'] },
  ];
  const FRUIT_SHORT = {
    watermelon: '🍉 西瓜', grape: '🍇 葡萄', strawberry: '🍓 草莓',
    peach: '🍑 蜜桃', kiwi: '🥝 猕猴桃', avocado: '🥑 牛油果',
    dragonfruit: '🐉 火龙果', lemon: '🍋 柠檬', glass_fruit: '🔮 水晶果',
  };
  // 非鲜果模式顶栏的精简一级入口（把 9 款鲜果折叠为 1 个「🍉 3D鲜果」入口！）
  const TOP_TABS = [
    { id: 'earth', name: '🌍 切地球' },
    { id: 'moon', name: '🌕 切月球' },
    { id: 'watermelon', name: '🍉 3D鲜果', isFruitEntry: true },
    { id: 'soap', name: '🧼 彩虹肥皂' },
    { id: 'glass', name: '💎 琉璃玻璃' },
    { id: 'coconut', name: '🥥 完美椰子' },
    { id: 'animal', name: '🐾 盲盒动物' },
  ];

  function getFruitGroupIdx(id) {
    const idx = FRUIT_GROUPS.findIndex(g => g.items.includes(id));
    return idx >= 0 ? idx : 0;
  }

  function renderUI() {
    const m = M();
    if (m.free) {
      const gIdx = getFruitGroupIdx(m.id);
      const curGroup = FRUIT_GROUPS[gIdx];
      // 一级分类（3 大口感分类）+ 二级分类（该组下 3 款鲜果），整齐无截断！
      const groupTabs = `<div class="seg-tabs" style="grid-template-columns:repeat(3,minmax(0,1fr));">
        ${FRUIT_GROUPS.map((g, idx) => `<button class="seg-tab ${idx === gIdx ? 'on' : ''}" style="padding:7px 4px;font-size:12px;" data-act="fruitGroup" data-v="${idx}">${g.name}</button>`).join('')}
      </div>`;
      const fruitRow = `<div class="tool-seg-row" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:6px;">
        ${curGroup.items.map(fid => {
          const mIdx = MODES.findIndex(x => x.id === fid);
          return `<button class="pill ${m.id === fid ? 'on' : ''}" style="width:100%;justify-content:center;padding:7px 4px;font-size:12px;" data-act="mode" data-v="${mIdx}">${FRUIT_SHORT[fid] || fid}</button>`;
        }).join('')}
      </div>`;
      return `${groupTabs}${fruitRow}
        <div class="sub-stat-bar"><span>已切 <b>${cutCount}</b> 刀 · 碎成 <b>${freePieces.length}</b> 块</span><span class="stat-hint">任意方向自由划线切块</span></div>
        <div class="sub-actions wide-grid">
          <button class="act-btn" data-act="cutH">━ 横切</button>
          <button class="act-btn" data-act="cutV">┃ 竖切</button>
          <button class="act-btn" data-act="reset">🔄 重切</button>
          <button class="act-btn primary-press" data-act="cutX">✖ 井字</button>
        </div>`;
    }
    const tabs = `<div class="sub-pills">${TOP_TABS.map(t => {
      const mIdx = MODES.findIndex(x => x.id === t.id);
      const isOn = t.isFruitEntry ? m.free : (m.id === t.id);
      return `<button class="pill ${isOn ? 'on' : ''}" data-act="mode" data-v="${mIdx}">${t.name}</button>`;
    }).join('')}</div>`;
    if (m.id === 'earth' || m.id === 'moon') {
      const fine = F();
      const total = fine.cuts;
      const kmPerSlice = Math.round((m.id === 'earth' ? 12742 : 3474) / total);
      const fineRow = `<div class="color-pills">
        ${PLANET_FINENESS.map((f, idx) => `<button class="color-chip ${idx === planetFineIdx ? 'on' : ''}" style="--chip-ring:${f.ring};--chip-bg:rgba(56,189,248,0.16)" data-act="fine" data-v="${idx}">${f.label}</button>`).join('')}
      </div>`;
      return `${tabs}${fineRow}
        <div class="sub-stat-bar">
          <span class="mini-stat">已切 <b>${cutCount}/${total}</b> 刀 · <b>${fine.tier}</b></span>
          <span class="mini-stat">${total <= 20 ? '每块厚约' : '每片约'} <b>${kmPerSlice} km</b></span>
        </div>
        <div class="sub-actions">
          <button class="act-btn" data-act="angle">🔄 ${CHOP_ANGLES[chopAngleIdx].name}</button>
          <button class="act-btn primary-press" data-hold="chop" data-act="chop">${cutCount >= total ? '✨ 再来一颗' : (total >= 30 ? '🔪 按住连切' : '🔪 砍/连切')}</button>
          <button class="act-btn" data-act="reset">🔄 重切</button>
        </div>`;
    }
    if (m.id === 'soap') {
      const segs = `<div class="seg-tabs">
        <button class="seg-tab ${soapTool === 'curl' ? 'on' : ''}" data-act="soapTool" data-v="curl">🌀 刨丝滑长卷</button>
        <button class="seg-tab ${soapTool === 'grid' ? 'on' : ''}" data-act="soapTool" data-v="grid">🧊 格纹脆铲卷</button>
      </div>`;
      return `${tabs}${segs}
        <div class="sub-stat-bar">
          <span class="mini-stat">已铲 <b>${cutCount}/${m.maxSlices}</b> 卷 · 堆积 <b>${soapCurls.length}</b> 卷</span>
          <span class="mini-stat">${SOAP_STYLES[soapStyleIdx].name}</span>
        </div>
        <div class="sub-actions">
          <button class="act-btn primary-press" data-act="chop">🔪 铲一卷</button>
          <button class="act-btn" data-act="reset">🧼 换香皂</button>
        </div>`;
    }
    if (m.id === 'animal') {
      const chips = guessChoices.map(a => {
        const isWin = guessed && a.id === ANIMALS[animalIdx].id;
        return `<button class="guess-btn ${isWin ? 'win' : ''}" data-act="guess" data-v="${a.id}">${isWin ? '✓ ' : ''}${a.name}</button>`;
      }).join('');
      const actRow = guessed
        ? `<div class="sub-actions"><button class="act-btn primary-press" data-act="reset">🐾 换下一只盲盒</button></div>`
        : `<div class="sub-actions"><button class="act-btn" data-act="reset">🔄 换一只</button><button class="act-btn primary-press" data-act="chop">🔪 切一刀</button></div>`;
      return `${tabs}<div class="guess-row"><span class="mini-stat">已切 <b>${cutCount}</b> 刀 · 图鉴 <b>${unlocked.size}/${ANIMALS.length}</b></span><div class="guess-chips">${chips}</div></div>${actRow}`;
    }
    return `${tabs}
      <div class="sub-stat-bar">
        <span class="mini-stat">已切 <b>${cutCount}/${m.maxSlices}</b> 片</span>
        <span class="stat-hint">向下划动或点切一刀</span>
      </div>
      <div class="sub-actions wide-grid cols-2">
        <button class="act-btn" data-act="reset">${m.id === 'coconut' ? '🥥 换椰子' : '🔄 换新块'}</button>
        <button class="act-btn primary-press" data-act="chop">🔪 切一刀</button>
      </div>`;
  }

  function syncTheme() {
    const isDark = !!(M().space || M().id === 'glass');
    if (typeof GameGlobal !== 'undefined' && typeof GameGlobal.__setDarkTheme === 'function') {
      GameGlobal.__setDarkTheme(isDark);
    }
    const playEl = document.getElementById('play');
    if (!playEl || !playEl.classList.contains('active')) return;
    document.body.classList.toggle('dark', isDark);
  }

  function onAction(act, val) {
    if (act === 'mode') {
      modeIdx = +val; resetBlock(false); syncTheme();
      ASMR.ratchetTick(modeIdx % 4, 0);
      host.setHint && host.setHint(M().hint); host.refreshUI();
    } else if (act === 'fruitGroup') {
      const g = FRUIT_GROUPS[Math.max(0, Math.min(FRUIT_GROUPS.length - 1, +val || 0))];
      const firstId = g && g.items[0];
      const mIdx = MODES.findIndex(x => x.id === firstId);
      if (mIdx >= 0) {
        modeIdx = mIdx; resetBlock(false); syncTheme();
        ASMR.ratchetTick(+val || 0, 0);
        host.setHint && host.setHint(M().hint); host.refreshUI();
      }
    } else if (act === 'reset') {
      resetBlock(true); ASMR.glazePour(0); host.refreshUI();
    } else if (act === 'soapTool') {
      soapTool = val === 'grid' ? 'grid' : 'curl';
      ASMR.ratchetTick(soapTool === 'grid' ? 2 : 0, 0);
      host.setHint && host.setHint(
        soapTool === 'grid'
          ? '格纹预切香皂：向右推刀或点「铲一卷」，哗啦铲落一连串迷你螺旋小皂卷！'
          : '向右推刀或点「铲一卷」，看肥皂被一层层铲出立体螺旋肥皂卷堆积木板！'
      );
      host.refreshUI();
    } else if (act === 'fine') {
      planetFineIdx = Math.max(0, Math.min(PLANET_FINENESS.length - 1, +val || 0));
      resetBlock(false);
      const fine = F();
      const km = Math.round((M().id === 'earth' ? 12742 : 3474) / fine.cuts);
      ASMR.ratchetTick(planetFineIdx, 0);
      host.toast(`已切换「${fine.tier} · ${fine.label}」（每片约 ${km} km · 可按住连切）`);
      host.refreshUI();
    } else if (act === 'chop') {
      if (M().id === 'soap') startSoapShave(true);
      else triggerChop();
    } else if (act === 'angle') {
      chopAngleIdx = (chopAngleIdx + 1) % CHOP_ANGLES.length;
      ASMR.ratchetTick(chopAngleIdx, 0);
      host.toast(`已切换为「${CHOP_ANGLES[chopAngleIdx].name}」砍看立体横截面`);
      host.refreshUI();
    } else if (act === 'cutH') {
      const oy = (Math.random() - 0.5) * freeR * 0.7;
      executeFreeSlash(cx - freeR - 30, cy + oy, cx + freeR + 30, cy + oy);
    } else if (act === 'cutV') {
      const ox = (Math.random() - 0.5) * freeR * 0.7;
      executeFreeSlash(cx + ox, cy - freeR - 30, cx + ox, cy + freeR + 30);
    } else if (act === 'cutX') {
      const o = (Math.random() - 0.5) * 26;
      executeFreeSlash(cx - freeR - 30, cy + o, cx + freeR + 30, cy + o);
      addTimer(() => executeFreeSlash(cx - o, cy - freeR - 30, cx - o, cy + freeR + 30), 110);
    } else if (act === 'guess') {
      if (guessed) { resetBlock(true); host.refreshUI(); return; }
      const target = ANIMALS[animalIdx];
      if (val === target.id) {
        guessed = true; unlocked.add(target.id); saveUnlocked(); cutCount = Math.max(cutCount, 5);
        ASMR.chime(0); host.burst(cx, cy - 20, '#FFD166', 22);
        host.toast(`猜中啦！是「${target.name}」（用了 ${cutCount} 刀）🎉`);
        host.addScore(30, cx, cy - 70, `猜中 ${target.name}!`, '#FF9F1C'); host.refreshUI();
      } else { ASMR.squish(0.8, 0); host.toast('不对哦，再切一刀仔细看看 👀'); }
    }
  }

  function resize(w, h) { W = w; H = h; cx = w / 2; cy = h * 0.49; freeR = Math.min(w * 0.31, h * 0.23, 118); if (!freePieces.length) resetBlock(false); }

  function onDown(x, y) {
    if (M().free) { swipeDrag = { x0: x, y0: y, x1: x, y1: y }; return; }
    if (M().id === 'soap') {
      if (soapShave && soapShave.auto) return;
      const geo = getSoapGeo();
      const relY = (y - (geo.topY + geo.depthY)) / Math.max(24, -geo.depthY + 18);
      const laneHint = Math.max(0, Math.min(2, Math.floor((1 - relY) * 3)));
      soapDrag = { x0: x, y0: y, moved: false, laneHint };
      startSoapShave(false, laneHint);
      return;
    }
    dragStart = { x, y, y0: y, moved: false };
    if (!autoChopping) knifeProg = 0.06;
  }
  function onMove(x, y) {
    if (M().free) { if (swipeDrag) { swipeDrag.x1 = x; swipeDrag.y1 = y; } return; }
    if (M().id === 'soap') {
      if (!soapDrag || !soapShave || soapShave.auto) return;
      const dx = x - soapDrag.x0;
      const dy = y - soapDrag.y0;
      if (Math.hypot(dx, dy) > 8) soapDrag.moved = true;
      // 支持向右推铲或向下划铲！
      const pushDist = Math.max(dx, dy * 0.9);
      if (pushDist > 4) {
        if (!soapShave.sfxPlayed && pushDist > 16) {
          soapShave.sfxPlayed = true;
          ASMR.soapSlice((soapShave.laneIdx - 1) * 0.16, soapTool);
        }
        soapShave.prog = Math.min(1, 0.04 + pushDist / 168);
        if (soapShave.prog >= 0.92) {
          soapShave.auto = true;
          soapDrag = null;
        }
      }
      return;
    }
    if (!dragStart || autoChopping) return;
    const dy = y - dragStart.y0;
    if (Math.abs(dy) > 10) dragStart.moved = true;
    if (dy > 0) { knifeProg = Math.min(1, 0.06 + dy / 160); if (knifeProg >= 0.86) { autoChopping = true; dragStart = null; } }
  }
  function onUp() {
    if (M().free && swipeDrag) {
      const { x0, y0, x1, y1 } = swipeDrag;
      swipeDrag = null;
      if (Math.hypot(x1 - x0, y1 - y0) > 22) executeFreeSlash(x0, y0, x1, y1);
      else {
        // 轻点也能快捷斜切一刀！
        const a = Math.random() * Math.PI;
        executeFreeSlash(cx - Math.cos(a) * (freeR + 24), cy - Math.sin(a) * (freeR + 24), cx + Math.cos(a) * (freeR + 24), cy + Math.sin(a) * (freeR + 24));
      }
      return;
    }
    if (M().id === 'soap') {
      if (soapDrag) {
        if (!soapDrag.moved || (soapShave && soapShave.prog > 0.22)) {
          if (soapShave) {
            if (!soapShave.sfxPlayed) {
              soapShave.sfxPlayed = true;
              ASMR.soapSlice((soapShave.laneIdx - 1) * 0.16, soapTool);
            }
            soapShave.auto = true;
          } else {
            startSoapShave(true, soapDrag.laneHint);
          }
        } else {
          soapShave = null;
        }
        soapDrag = null;
      }
      return;
    }
    if (dragStart) {
      if (!dragStart.moved || knifeProg > 0.30) triggerChop();
      else knifeProg = 0;
      dragStart = null;
    }
  }

  function update(dt) {
    moonTime += dt;
    if (slashLine) { slashLine.life -= dt * 3.0; if (slashLine.life <= 0) slashLine = null; }
    if (M().free) {
      for (const p of freePieces) {
        p.ox += p.vx; p.oy += p.vy; p.rot += p.vr;
        p.vx *= 0.89; p.vy *= 0.89; p.vr *= 0.89;
        p.ox = Math.max(-W * 0.34, Math.min(W * 0.34, p.ox));
        p.oy = Math.max(-H * 0.22, Math.min(H * 0.22, p.oy));
      }
      for (const b of fruitBits) {
        b.x += b.vx; b.y += b.vy; b.rot += b.vr;
        b.vx *= 0.88; b.vy *= 0.88; b.vr *= 0.88;
      }
      for (let i = fruitStrands.length - 1; i >= 0; i--) {
        const st = fruitStrands[i];
        st.ax += st.vx; st.ay += st.vy; st.bx -= st.vx; st.by -= st.vy;
        st.vx *= 0.88; st.vy *= 0.88;
        st.life -= dt * 0.42;
        if (st.life <= 0) fruitStrands.splice(i, 1);
      }
      return;
    }
    if (M().id === 'soap') {
      if (soapShave && soapShave.auto) {
        soapShave.prog += dt * 3.1;
        if (soapShave.prog >= 1) {
          soapShave.prog = 1;
          finishSoapShave();
        }
      }
      for (const c of soapCurls) {
        if (!c.rest) {
          c.x += (c.targetX - c.x) * Math.min(1, dt * 3.8) + c.vx * 0.35;
          c.y += c.vy;
          c.vy += 0.30;
          c.rot += c.vr;
          if (c.y >= c.floorY) {
            c.y = c.floorY;
            c.vy *= -0.18;
            c.vx *= 0.45;
            c.vr *= 0.4;
            if (Math.abs(c.vy) < 0.45) c.rest = true;
          }
        }
      }
      for (const fl of soapFlakes) {
        if (!fl.rest) {
          fl.x += fl.vx;
          fl.y += fl.vy;
          fl.vy += 0.28;
          fl.rot += fl.vr;
          if (fl.y >= fl.floorY) {
            fl.y = fl.floorY;
            fl.rest = true;
          }
        }
      }
      return;
    }
    if (autoChopping) {
      const spd = M().planet ? F().chopSpeed : 6.2;
      knifeProg += dt * spd;
      if (knifeProg >= 1) {
        knifeProg = 1; autoChopping = false; completeSequentialCut();
        const resetDelay = M().planet && holdingChop ? 18 : 85;
        addTimer(() => { if (!dragStart && !autoChopping) knifeProg = 0; }, resetDelay);
      }
    } else if (holdingChop && M().planet && cutCount < getTargetSlices()) {
      holdChopTimer += dt;
      if (holdChopTimer >= F().holdCd) {
        holdChopTimer = 0;
        triggerChop();
      }
    } else if (!dragStart && knifeProg > 0) knifeProg = Math.max(0, knifeProg - dt * 5);

    for (const f of fallen) {
      if (!f.rest) {
        if (typeof f.targetX === 'number') {
          f.x += (f.targetX - f.x) * Math.min(1, dt * 6);
        } else {
          f.x += f.vx;
        }
        f.y += f.vy; f.vy += 0.36;
        if (f.kind === 'earth' || f.kind === 'moon') {
          f.rot = (f.rot + f.vr) * 0.90;
        } else {
          f.rot += f.vr;
        }
        if (f.y > f.floorY) {
          f.y = f.floorY; f.vy *= -0.22; f.vx *= 0.65; f.vr *= 0.35;
          if (f.kind === 'earth' || f.kind === 'moon') f.rot *= 0.45;
          if (Math.abs(f.vy) < 0.5) { f.rest = true; f.vy = 0; if (f.kind === 'earth' || f.kind === 'moon') f.rot = 0; }
        }
      } else {
        if (typeof f.targetX === 'number') f.x += (f.targetX - f.x) * Math.min(1, dt * 10);
        else { f.vx *= 0.86; f.x += f.vx; }
        if (f.kind === 'earth' || f.kind === 'moon') {
          f.rot += ((f.restRot || 0) - f.rot) * Math.min(1, dt * 16);
        }
      }
      f.x = Math.max(36, Math.min(W - 36, f.x));
    }
    for (let i = shavings.length - 1; i >= 0; i--) {
      const s = shavings[i];
      if (s.kind === 'slash') s.life -= dt * 3.5;
      else { s.x += s.vx; s.y += s.vy; s.vy += 0.25; s.rot += s.vr; s.life -= dt * 1.0; }
      if (s.life <= 0) shavings.splice(i, 1);
    }
  }

  function drawAnimalFace(ctx, x, y, w, h, animal, clarity) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.clip();
    ctx.fillStyle = animal.bg; ctx.fillRect(x, y, w, h);
    const grid = animal.grid, N = grid.length, cw = w / N, ch = h / N, step = clarity < 0.3 ? 3 : clarity < 0.6 ? 2 : 1;
    for (let r = 0; r < N; r += step) for (let c = 0; c < N; c += step) {
      const col = PAL[grid[r][c]]; if (!col) continue;
      ctx.fillStyle = col; ctx.globalAlpha = Math.min(1, 0.42 + clarity * 0.68);
      // 圆角软陶泥块拼接质感，告别锯齿硬像素！
      ctx.beginPath();
      ctx.roundRect(x + c * cw + 0.3, y + r * ch + 0.3, cw * step - 0.2, ch * step - 0.2, Math.min(3.5, cw * 0.35));
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // 软陶切面微哑光手温反光
    const claySheen = ctx.createLinearGradient(x, y, x + w, y + h);
    claySheen.addColorStop(0, 'rgba(255,255,255,0.22)');
    claySheen.addColorStop(0.5, 'rgba(255,255,255,0)');
    claySheen.addColorStop(1, 'rgba(92,54,68,0.10)');
    ctx.fillStyle = claySheen; ctx.fillRect(x, y, w, h);
    if (clarity < 0.95) { ctx.fillStyle = `rgba(255, 245, 240, ${(1 - clarity) * 0.52})`; ctx.fillRect(x, y, w, h); }
    ctx.restore();
  }

  function drawBoard(ctx, isDark) {
    if (isDark) {
      // 全屏无缝深空星海舞台（彻底去掉外圈深色圆角矩形边框，切片/果叶自由飞散无遮挡！）
      const fullH = H + 90;
      ctx.save();
      const bg = ctx.createRadialGradient(cx, cy - 12, 24, cx, cy, Math.max(W, fullH) * 0.78);
      bg.addColorStop(0, '#1D2744');
      bg.addColorStop(0.48, '#111629');
      bg.addColorStop(1, '#090C16');
      ctx.fillStyle = bg;
      ctx.fillRect(0, -24, W, fullH + 48);

      // 柔和棱镜氛围微光（无任何边框线）
      if (M().id === 'glass_fruit' || M().id === 'glass') {
        const aura = ctx.createRadialGradient(cx, cy, 12, cx, cy, freeR * 1.65);
        aura.addColorStop(0, 'rgba(130, 232, 255, 0.14)');
        aura.addColorStop(0.55, 'rgba(178, 138, 255, 0.06)');
        aura.addColorStop(1, 'rgba(13, 16, 30, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath(); ctx.arc(cx, cy, freeR * 1.65, 0, Math.PI * 2); ctx.fill();
      }

      for (const st of STARS) {
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(moonTime * 1.6 + st.ph));
        ctx.fillStyle = `rgba(226, 238, 255, ${tw * 0.78})`;
        ctx.beginPath(); ctx.arc(st.x * W, st.y * fullH, st.r, 0, Math.PI * 2); ctx.fill();
      }

      if (M().id === 'earth') {
        const total = getTargetSlices();
        const fine = F();
        const pw = Math.min(W - 40, 336), px = cx - pw / 2, py = 104;
        const pct = Math.min(1, cutCount / total);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.beginPath(); ctx.roundRect(px, py, pw, 48, 14); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = earthInfo.col || '#7DD3FC';
        ctx.font = '800 12.5px -apple-system, "PingFang SC", sans-serif';
        ctx.fillText(`🌍 ${earthInfo.layer}`, px + 14, py + 20);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#F8FAFC';
        ctx.font = '700 11.5px -apple-system, "PingFang SC", sans-serif';
        ctx.fillText(cutCount >= total ? `${total}刀 全部切完 🎉` : `${fine.tier} ${cutCount}/${total}刀 · ${earthInfo.temp}°C`, px + pw - 14, py + 20);
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.roundRect(px + 14, py + 31, pw - 28, 7, 4); ctx.fill();
        const pg = ctx.createLinearGradient(px + 14, 0, px + pw - 14, 0);
        pg.addColorStop(0, '#38BDF8'); pg.addColorStop(0.5, '#FF7A59'); pg.addColorStop(1, '#FFE066');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.roundRect(px + 14, py + 31, Math.max(8, (pw - 28) * pct), 7, 4); ctx.fill();
      } else if (M().id === 'moon') {
        const total = getTargetSlices();
        const fine = F();
        const pw = Math.min(W - 40, 336), px = cx - pw / 2, py = 104;
        const pct = Math.min(1, cutCount / total);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.beginPath(); ctx.roundRect(px, py, pw, 48, 14); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = moonInfo.col || '#E2E8F0';
        ctx.font = '800 12.5px -apple-system, "PingFang SC", sans-serif';
        ctx.fillText(`🌕 ${moonInfo.layer}`, px + 14, py + 20);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#F8FAFC';
        ctx.font = '700 11.5px -apple-system, "PingFang SC", sans-serif';
        ctx.fillText(cutCount >= total ? `${total}刀 全部切完 🎉` : `${fine.tier} ${cutCount}/${total}刀 · ${moonInfo.temp}°C`, px + pw - 14, py + 20);
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.roundRect(px + 14, py + 31, pw - 28, 7, 4); ctx.fill();
        const pg = ctx.createLinearGradient(px + 14, 0, px + pw - 14, 0);
        pg.addColorStop(0, '#CBD5E1'); pg.addColorStop(0.45, '#94A3B8'); pg.addColorStop(0.75, '#FB923C'); pg.addColorStop(1, '#FEF08A');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.roundRect(px + 14, py + 31, Math.max(8, (pw - 28) * pct), 7, 4); ctx.fill();
      }
      ctx.restore();
      return;
    }

    const isFreeFruit = M().free;
    const bw = Math.min(W - 22, 362), bh = isFreeFruit ? 304 : 216;
    const bx = cx - bw / 2, by = isFreeFruit ? cy - 152 : cy - 50;
    ctx.save();
    ctx.fillStyle = 'rgba(72, 50, 32, 0.16)'; ctx.beginPath(); ctx.roundRect(bx + 4, by + 16, bw, bh, 24); ctx.fill();
    ctx.fillStyle = '#B88958'; ctx.beginPath(); ctx.roundRect(bx, by + 9, bw, bh, 22); ctx.fill();
    const bg = ctx.createLinearGradient(bx, by, bx, by + bh);
    bg.addColorStop(0, '#F1D7B5'); bg.addColorStop(0.5, '#E2BE8E'); bg.addColorStop(1, '#CFA36E');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 22); ctx.fill();

    ctx.save(); ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 22); ctx.clip();
    ctx.strokeStyle = 'rgba(128, 82, 42, 0.14)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 18; i++) {
      const gy = by + 12 + i * 16;
      ctx.beginPath(); ctx.moveTo(bx, gy);
      ctx.bezierCurveTo(bx + bw * 0.35, gy + Math.sin(i * 0.9) * 8, bx + bw * 0.7, gy - Math.cos(i * 0.7) * 8, bx + bw, gy); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(120, 74, 34, 0.22)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(bx + 12, by + 12, bw - 24, bh - 24, 14); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 22); ctx.stroke();
    ctx.restore();
  }

  function drawFreeMode(ctx) {
    const m = M();
    drawBoard(ctx, !!m.space);
    const realIm = m.imgId ? loadFruitImg(m.imgId) : null;
    const useReal = realIm && realIm.complete && realIm.naturalWidth > 0;
    const tex = useReal ? realIm : getFreeTexture(m.id);
    const drawR = useReal ? freeR * 1.15 : freeR * 1.08;

    // 1. 真实多瓣不规则水彩果汁浸润池（multiply 融进木砧板，告别假圆圈！）或牛油果哑光果泥抹痕
    if (juicePools.length) {
      for (const jp of juicePools) {
        ctx.save();
        if (!jp.matte && !m.space) ctx.globalCompositeOperation = 'multiply';
        ctx.translate(jp.x, jp.y); ctx.rotate(jp.rot); ctx.scale(jp.sx, 1);
        const pts = [], N = 12;
        for (let a = 0; a < N; a++) {
          const ang = (a / N) * Math.PI * 2;
          const rr = jp.r * (0.72 + Math.sin(ang * 3 + (jp.seed || 0)) * 0.19 + Math.cos(ang * 5 - (jp.seed || 0)) * 0.09);
          pts.push([Math.cos(ang) * rr, Math.sin(ang) * rr]);
        }
        ctx.beginPath();
        for (let a = 0; a < N; a++) {
          const cur = pts[a], nxt = pts[(a + 1) % N];
          const mx = (cur[0] + nxt[0]) * 0.5, my = (cur[1] + nxt[1]) * 0.5;
          if (a === 0) { const prv = pts[N - 1]; ctx.moveTo((prv[0] + cur[0]) * 0.5, (prv[1] + cur[1]) * 0.5); }
          ctx.quadraticCurveTo(cur[0], cur[1], mx, my);
        }
        ctx.closePath();
        const jg = ctx.createRadialGradient(0, 0, jp.r * 0.08, 0, 0, jp.r * 1.05);
        jg.addColorStop(0, jp.col); jg.addColorStop(0.74, jp.rim || jp.col); jg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = jg; ctx.fill();
        // 水润弧线高光（非哑光果泥才画微水光）
        if (!jp.matte) {
          ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = 'rgba(255,255,255,0.34)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(-jp.r * 0.1, -jp.r * 0.1, jp.r * 0.44, -2.5, -1.2); ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 2. 切开后的实拍水果切块（水晶玻璃果附冰晶棱光描边！）
    for (const p of freePieces) {
      ctx.save();
      ctx.translate(cx + p.ox, cy + p.oy);
      ctx.rotate(p.rot);
      const buildP = () => {
        ctx.beginPath();
        p.poly.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
        ctx.closePath();
      };
      ctx.save();
      buildP();
      ctx.clip();
      ctx.shadowColor = m.space ? 'rgba(0, 220, 255, 0.34)' : 'rgba(52, 28, 12, 0.28)';
      ctx.shadowBlur = 14; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 9;
      ctx.drawImage(tex, -drawR, -drawR, drawR * 2, drawR * 2);
      ctx.restore();
      ctx.restore();
    }

    // 3. 蜜桃/猕猴桃切缝间的粘稠果胶拉丝（细长高光丝跨越两半切片！）
    for (const st of fruitStrands) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, st.life));
      const mx = (st.ax + st.bx) * 0.5, my = (st.ay + st.by) * 0.5 + 5;
      ctx.strokeStyle = st.col; ctx.lineWidth = Math.max(1.2, st.w * st.life); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(st.ax, st.ay); ctx.quadraticCurveTo(mx, my, st.bx, st.by); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = Math.max(0.7, st.w * 0.28 * st.life);
      ctx.beginPath(); ctx.moveTo(st.ax, st.ay - 0.6); ctx.quadraticCurveTo(mx, my - 0.6, st.bx, st.by - 0.6); ctx.stroke();
      ctx.restore();
    }

    // 4. 差异化飞散粒子（黑瓜籽/火龙果籽/草莓金籽/牛油果碎块/柠檬果粒喷雾/彩虹水晶钻片！）
    for (const b of fruitBits) {
      ctx.save();
      ctx.translate(b.x, b.y); ctx.rotate(b.rot);
      if (b.kind === 'crystal') {
        ctx.fillStyle = b.col;
        ctx.beginPath(); ctx.moveTo(0, -b.sz); ctx.lineTo(b.sz * 0.8, 0); ctx.lineTo(0, b.sz * 0.85); ctx.lineTo(-b.sz * 0.7, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.9; ctx.stroke();
      } else if (b.kind === 'seed') {
        ctx.fillStyle = b.col;
        ctx.beginPath(); ctx.ellipse(0, 0, b.sz, b.sz * 0.52, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.38)';
        ctx.beginPath(); ctx.ellipse(-b.sz * 0.25, -b.sz * 0.15, b.sz * 0.28, b.sz * 0.14, 0, 0, Math.PI * 2); ctx.fill();
      } else if (b.kind === 'droplet' || b.kind === 'vesicle') {
        ctx.fillStyle = b.col;
        ctx.beginPath(); ctx.ellipse(0, 0, b.sz * 1.25, b.sz * 0.75, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath(); ctx.arc(-b.sz * 0.3, -b.sz * 0.2, b.sz * 0.25, 0, Math.PI * 2); ctx.fill();
      } else {
        // 不规则牛油果奶油块 / 果肉湿碎渣
        ctx.fillStyle = b.col;
        ctx.beginPath();
        ctx.moveTo(-b.sz, -b.sz * 0.4); ctx.lineTo(b.sz * 0.7, -b.sz * 0.75);
        ctx.lineTo(b.sz, b.sz * 0.35); ctx.lineTo(-b.sz * 0.4, b.sz * 0.8);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    // 实时手指划切引导线（红刀发光橙红 / 激光刀发光青蓝 / 钢刀银白刀芒！）
    const knife = activeKnife();
    const kCol = knife === 'fire' ? '#FF5400' : knife === 'laser' ? '#00F5D4' : '#FFFFFF';
    if (swipeDrag) {
      ctx.save(); ctx.strokeStyle = kCol; ctx.shadowColor = kCol; ctx.shadowBlur = 12;
      ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(swipeDrag.x0, swipeDrag.y0); ctx.lineTo(swipeDrag.x1, swipeDrag.y1); ctx.stroke();
      ctx.restore();
    }
    if (slashLine) {
      ctx.save(); ctx.globalAlpha = Math.max(0, slashLine.life);
      ctx.strokeStyle = kCol; ctx.shadowColor = kCol; ctx.shadowBlur = 20;
      ctx.lineWidth = 6 * slashLine.life; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(slashLine.x0, slashLine.y0); ctx.lineTo(slashLine.x1, slashLine.y1); ctx.stroke();
      ctx.restore();
    }
  }

  function planetCrossRad(kind, rad, ratio) {
    const dist = Math.abs(ratio - 0.5) * 2;
    // 严格遵循真实球体弦长公式 r * sqrt(1 - dist^2)，确保第 1 刀及任意刀切面与虚线范围 100% 严丝合缝！
    return rad * Math.sqrt(Math.max(0.012, 1 - dist * dist));
  }

  function drawEarthCross(ctx, x, y, rad, ratio) {
    const dist = Math.abs(ratio - 0.5) * 2;
    const r = planetCrossRad('earth', rad, ratio);
    const strokeW = Math.max(1.1, Math.min(2.0, r * 0.04));
    // 1. 海洋地壳 + 深灰玄武岩岩石圈薄壳外边
    ctx.fillStyle = '#0B3B66'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3B2822'; ctx.beginPath(); ctx.arc(x, y, r * 0.94, 0, Math.PI * 2); ctx.fill();
    // 2. 炽热熔岩上下地幔（带清晰放射状岩浆对流纹理！）
    if (dist < 0.92) {
      const rm = rad * Math.sqrt(Math.max(0, 0.92 * 0.92 - dist * dist));
      const mg = ctx.createRadialGradient(x, y, rm * 0.15, x, y, rm);
      mg.addColorStop(0, '#FF9E00'); mg.addColorStop(0.52, '#E84A1A'); mg.addColorStop(0.84, '#9E1B1B'); mg.addColorStop(1, '#581212');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(x, y, rm, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, rm, 0, Math.PI * 2); ctx.clip();
      ctx.strokeStyle = 'rgba(255, 210, 90, 0.35)'; ctx.lineWidth = 1.6;
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2 + ratio * 1.8;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * rm * 0.35, y + Math.sin(a) * rm * 0.35);
        ctx.quadraticCurveTo(x + Math.cos(a + 0.18) * rm * 0.68, y + Math.sin(a + 0.18) * rm * 0.68, x + Math.cos(a - 0.08) * rm * 0.96, y + Math.sin(a - 0.08) * rm * 0.96);
        ctx.stroke();
      }
      ctx.restore();
    }
    // 3. 液态铁镍外核（炽亮琥珀金对流圈）
    if (dist < 0.58) {
      const ro = rad * Math.sqrt(Math.max(0, 0.58 * 0.58 - dist * dist));
      const og = ctx.createRadialGradient(x, y, ro * 0.12, x, y, ro);
      og.addColorStop(0, '#FFFBEB'); og.addColorStop(0.45, '#FACC15'); og.addColorStop(0.85, '#F97316'); og.addColorStop(1, '#C2410C');
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(x, y, ro, 0, Math.PI * 2); ctx.fill();
    }
    // 4. 5500°C 固态白金铁内核（锐利耀眼中心）
    if (dist < 0.30) {
      const ri = rad * Math.sqrt(Math.max(0, 0.30 * 0.30 - dist * dist));
      const ig = ctx.createRadialGradient(x - ri * 0.15, y - ri * 0.15, 1, x, y, ri);
      ig.addColorStop(0, '#FFFFFF'); ig.addColorStop(0.65, '#FEF08A'); ig.addColorStop(1, '#F59E0B');
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(x, y, ri, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.78)'; ctx.lineWidth = strokeW;
    ctx.beginPath(); ctx.arc(x, y, Math.max(1, r - strokeW * 0.5), 0, Math.PI * 2); ctx.stroke();
  }

  function drawMoonCross(ctx, x, y, rad, ratio) {
    const dist = Math.abs(ratio - 0.5) * 2;
    const r = planetCrossRad('moon', rad, ratio);
    const strokeW = Math.max(1.1, Math.min(1.9, r * 0.04));
    // 1. 斜长岩月壳银灰岩层
    ctx.fillStyle = '#E2E8F0'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#CBD5E1'; ctx.beginPath(); ctx.arc(x, y, r * 0.94, 0, Math.PI * 2); ctx.fill();
    // 2. 玄武岩岩石月幔（带精细橄榄石裂隙岩纹）
    if (dist < 0.90) {
      const rm = rad * Math.sqrt(Math.max(0, 0.90 * 0.90 - dist * dist));
      const mg = ctx.createRadialGradient(x, y, rm * 0.18, x, y, rm);
      mg.addColorStop(0, '#94A3B8'); mg.addColorStop(0.58, '#64748B'); mg.addColorStop(1, '#334155');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(x, y, rm, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, rm, 0, Math.PI * 2); ctx.clip();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.34)'; ctx.lineWidth = 1.25;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + 0.3;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * rm * 0.36, y + Math.sin(a) * rm * 0.36);
        ctx.quadraticCurveTo(x + Math.cos(a + 0.14) * rm * 0.68, y + Math.sin(a + 0.14) * rm * 0.68, x + Math.cos(a + 0.06) * rm * 0.96, y + Math.sin(a + 0.06) * rm * 0.96);
        ctx.stroke();
      }
      ctx.restore();
    }
    // 3. 部分熔融下月幔（暗红炽热熔融边界带）
    if (dist < 0.58) {
      const rp = rad * Math.sqrt(Math.max(0, 0.58 * 0.58 - dist * dist));
      const pg = ctx.createRadialGradient(x, y, rp * 0.2, x, y, rp);
      pg.addColorStop(0, '#F97316'); pg.addColorStop(0.55, '#C2410C'); pg.addColorStop(1, '#5C1916');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(x, y, rp, 0, Math.PI * 2); ctx.fill();
    }
    // 4. 液态熔铁外月核（流光琥珀金熔核）
    if (dist < 0.38) {
      const ro = rad * Math.sqrt(Math.max(0, 0.38 * 0.38 - dist * dist));
      const og = ctx.createRadialGradient(x, y, ro * 0.15, x, y, ro);
      og.addColorStop(0, '#FEF08A'); og.addColorStop(0.55, '#F59E0B'); og.addColorStop(1, '#DC2626');
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(x, y, ro, 0, Math.PI * 2); ctx.fill();
    }
    // 5. 1650°C 固态铁镍内月核（耀眼白金核心）
    if (dist < 0.20) {
      const ri = rad * Math.sqrt(Math.max(0, 0.20 * 0.20 - dist * dist));
      const ig = ctx.createRadialGradient(x - ri * 0.15, y - ri * 0.15, 1, x, y, ri);
      ig.addColorStop(0, '#FFFFFF'); ig.addColorStop(0.62, '#FEF9C3'); ig.addColorStop(1, '#FBBF24');
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(x, y, ri, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.84)'; ctx.lineWidth = strokeW;
    ctx.beginPath(); ctx.arc(x, y, Math.max(1, r - strokeW * 0.5), 0, Math.PI * 2); ctx.stroke();
  }

  // 真实 1:1 球体等比 3D 厚切块渲染器（每块厚度严格等于 2R/总刀数，拼在一起自然还原成一个饱满圆球而非长条！）
  function drawPlanetSlab(ctx, f) {
    const isMoon = f.kind === 'moon';
    const R = f.fallenR || getPlanetLayout(f.kind).fallenR;
    const total = Math.max(1, f.totalCuts || 10);
    const cutIdx = Math.max(1, Math.min(total, f.cutIdx || 1));
    const uCur = Math.max(0, Math.min(1, f.ratio));
    const uPrev = Math.max(0, Math.min(1, typeof f.prevRatio === 'number' ? f.prevRatio : Math.max(0, uCur - 1 / total)));
    // 严格遵守真实球体几何厚度 2R / total（10刀=厚块，20/30/50/100刀逐级变薄）
    const slabW = Math.max(1.6, (2 * R) / total);
    const perspX = f.sliceScaleX || 0.25;
    const isFirstCap = cutIdx === 1;
    const isLastCap = cutIdx === total;

    const xFront = slabW * 0.5;
    const xBack = -slabW * 0.5;
    const rFront = isLastCap ? 0 : planetCrossRad(f.kind, R, uCur);
    const rBack = isFirstCap ? 0 : planetCrossRad(f.kind, R, uPrev);
    const rMid = planetCrossRad(f.kind, R, (uPrev + uCur) * 0.5);
    const rxFront = rFront * perspX;
    const rxBack = rBack * perspX;

    // 左端第 1 块为左半球冠，右端最后 1 块为右半球冠，严格镜像对称拼出完整圆形球体！
    const domeLeftX = xFront - Math.max(slabW, rxFront + slabW * 0.42);
    const domeRightX = xBack + Math.max(slabW, rxBack + slabW * 0.42);
    const maxR = Math.max(rFront, rBack, rMid);
    const leftBound = isFirstCap ? domeLeftX : (xBack - rxBack);
    const rightBound = isLastCap ? domeRightX : (xFront + rxFront);

    // 1. 柔和空间底部接触投影（固定落在统一球底平面 R+5，整体圆球投影浑然一体）
    ctx.fillStyle = 'rgba(0, 4, 16, 0.28)';
    ctx.beginPath();
    ctx.ellipse((leftBound + rightBound) * 0.5, R + 6, Math.max(6, (rightBound - leftBound) * 0.46), Math.max(4, 4.5 + slabW * 0.12), 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. 构建 3D 球带/球冠曲面外壳轮廓路径
    const buildShellPath = () => {
      ctx.beginPath();
      if (isFirstCap) {
        // 左侧圆弧球冠（左极点 -> 右侧第 1 刀发光切面）
        ctx.moveTo(xFront, -rFront);
        ctx.bezierCurveTo(xFront - slabW * 0.48, -rFront * 1.02, domeLeftX, -rFront * 0.56, domeLeftX, 0);
        ctx.bezierCurveTo(domeLeftX, rFront * 0.56, xFront - slabW * 0.48, rFront * 1.02, xFront, rFront);
        ctx.ellipse(xFront, 0, rxFront, rFront, 0, Math.PI / 2, -Math.PI / 2, true);
      } else if (isLastCap) {
        // 右侧圆弧球冠（左侧最后 1 刀切口 -> 右极点收圆，把整颗圆球严丝合缝闭合成正圆！）
        ctx.ellipse(xBack, 0, rxBack, rBack, 0, -Math.PI / 2, Math.PI / 2, true);
        ctx.bezierCurveTo(xBack + slabW * 0.48, rBack * 1.02, domeRightX, rBack * 0.56, domeRightX, 0);
        ctx.bezierCurveTo(domeRightX, -rBack * 0.56, xBack + slabW * 0.48, -rBack * 1.02, xBack, -rBack);
      } else {
        // 中间球带厚块：上下弧线按真实球面曲率外凸连接 (xBack, ±rBack) 与 (xFront, ±rFront)
        const ctrlR = Math.min(R * 1.03, Math.max(rFront, rBack) + Math.max(0.4, rMid - (rFront + rBack) * 0.5) * 1.6);
        ctx.moveTo(xFront, -rFront);
        ctx.quadraticCurveTo(0, -ctrlR, xBack, -rBack);
        ctx.ellipse(xBack, 0, rxBack, rBack, 0, -Math.PI / 2, Math.PI / 2, true);
        ctx.quadraticCurveTo(0, ctrlR, xFront, rFront);
        ctx.ellipse(xFront, 0, rxFront, rFront, 0, Math.PI / 2, -Math.PI / 2, true);
      }
      ctx.closePath();
    };

    // 3. 填充 3D 星球外壳底色 + NASA 实拍球体贴图条带 + 立体球面光影
    ctx.save();
    buildShellPath();
    const baseG = ctx.createLinearGradient(0, -maxR, 0, maxR);
    if (isMoon) {
      baseG.addColorStop(0.00, '#F1F5F9');
      baseG.addColorStop(0.32, '#CBD5E1');
      baseG.addColorStop(0.72, '#64748B');
      baseG.addColorStop(1.00, '#1E293B');
    } else {
      baseG.addColorStop(0.00, '#38BDF8');
      baseG.addColorStop(0.28, '#1D6FA5');
      baseG.addColorStop(0.72, '#0F3B66');
      baseG.addColorStop(1.00, '#061529');
    }
    ctx.fillStyle = baseG;
    ctx.fill();
    ctx.clip();

    // 贴上对应经度位置的真实 NASA 地球海洋陆地云层 / 月球环形山纹理条带！
    const tex = isMoon
      ? (moonTexReady && moonTex.naturalWidth > 0 ? moonTex : null)
      : (earthTexReady && earthTex.naturalWidth > 0 ? earthTex : null);
    if (tex) {
      const tw = tex.naturalWidth || tex.width;
      const th = tex.naturalHeight || tex.height;
      const uMid = (uPrev + uCur) * 0.5;
      const stripFrac = Math.max(0.08, Math.min(0.28, (slabW / R) * 0.72));
      const sw = Math.max(12, tw * stripFrac);
      const sx = Math.max(tw * 0.14, Math.min(tw * 0.86 - sw, tw * (0.14 + uMid * (0.72 - stripFrac))));
      const sy = th * 0.14;
      const sh = th * 0.72;
      const dstW = Math.max(4, rightBound - leftBound + 4);
      ctx.drawImage(tex, sx, sy, sw, sh, leftBound - 2, -maxR - 2, dstW, maxR * 2 + 4);
    }

    // 上亮下暗的 3D 球面圆柱体光照渐变
    const shadeY = ctx.createLinearGradient(0, -maxR, 0, maxR);
    shadeY.addColorStop(0.00, 'rgba(255, 255, 255, 0.26)');
    shadeY.addColorStop(0.22, 'rgba(255, 255, 255, 0.04)');
    shadeY.addColorStop(0.58, 'rgba(0, 0, 0, 0.04)');
    shadeY.addColorStop(0.84, 'rgba(4, 10, 26, 0.42)');
    shadeY.addColorStop(1.00, 'rgba(2, 6, 18, 0.68)');
    ctx.fillStyle = shadeY;
    ctx.fillRect(leftBound - 4, -maxR - 4, (rightBound - leftBound) + 8, maxR * 2 + 8);

    // 横向景深过渡
    const shadeX = ctx.createLinearGradient(leftBound, 0, rightBound, 0);
    shadeX.addColorStop(0.00, isMoon ? 'rgba(241, 245, 249, 0.26)' : 'rgba(125, 211, 252, 0.36)');
    shadeX.addColorStop(0.32, 'rgba(0, 0, 0, 0)');
    shadeX.addColorStop(0.84, 'rgba(0, 0, 0, 0.16)');
    shadeX.addColorStop(1.00, isLastCap ? 'rgba(2, 6, 18, 0.45)' : 'rgba(0, 0, 0, 0.32)');
    ctx.fillStyle = shadeX;
    ctx.fillRect(leftBound - 4, -maxR - 4, (rightBound - leftBound) + 8, maxR * 2 + 8);
    ctx.restore();

    // 4. 纤细外轮廓星辉描边
    ctx.save();
    buildShellPath();
    ctx.strokeStyle = isMoon ? 'rgba(226, 232, 240, 0.46)' : 'rgba(125, 211, 252, 0.54)';
    ctx.lineWidth = slabW >= 10 ? 1.15 : 0.85;
    ctx.stroke();
    ctx.restore();

    // 5. 前置立体地质横截面（除最右收口球冠外，每块右侧均为真实发光地质剖面！）
    if (!isLastCap) {
      ctx.save();
      ctx.translate(xFront, 0);
      ctx.scale(perspX, 1);
      if (isMoon) drawMoonCross(ctx, 0, 0, R, uCur);
      else drawEarthCross(ctx, 0, 0, R, uCur);
      ctx.restore();
    } else {
      // 最右球冠左侧切缝补一缕纤细亮边，令第 9/10 刀切缝依然层次分明
      ctx.save();
      ctx.strokeStyle = isMoon ? 'rgba(241, 245, 249, 0.72)' : 'rgba(125, 211, 252, 0.72)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(xBack, 0, rxBack, rBack, 0, -Math.PI / 2, Math.PI / 2, true);
      ctx.stroke();
      ctx.restore();
    }
  }

  function draw(ctx) {
    const m = M();
    if (m.free) { drawFreeMode(ctx); return; }
    if (m.id === 'soap') { drawSoapScene(ctx); return; }

    drawBoard(ctx, m.id === 'glass' || !!m.space);
    const totalSlices = getTargetSlices(m);
    const fine = F();
    const rem = Math.max(0.10, 1 - cutCount / totalSlices);
    const barW = 192 * rem, barH = 128, cutX = cx + 44, leftX = cutX - barW, topY = cy - barH / 2 + 10;
    const pLay = m.planet ? getPlanetLayout(m.id) : null;

    ctx.save();
    if (m.planet && chopAngleIdx !== 0) {
      ctx.translate(cx, pLay.bodyCy);
      ctx.rotate(CHOP_ANGLES[chopAngleIdx].rad);
      ctx.translate(-cx, -pLay.bodyCy);
    }

    if (!m.planet) {
      ctx.save();
      ctx.fillStyle = 'rgba(20, 14, 10, 0.22)';
      ctx.beginPath(); ctx.ellipse(leftX + barW * 0.52, topY + barH + 5, Math.max(46, barW * 0.54), 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.save();
    if (m.id === 'earth') {
      const r = pLay.r, ratio = cutCount / totalSlices;
      // 随每一刀完整向右推进：NASA 超清卫星地球贴图，从 0% 完整地球 → 50% 巨大白金地核 → 100% 全切完！
      if (cutCount < totalSlices) {
        const bodyCx = cutX - r + ratio * (2 * r), bodyCy = pLay.bodyCy;
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, cutX, H); ctx.clip();
        // 纤细锐利的蔚蓝大气层外光晕（不糊不虚！）
        const halo = ctx.createRadialGradient(bodyCx, bodyCy, r * 0.92, bodyCx, bodyCy, r * 1.14);
        halo.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
        halo.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
        halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(bodyCx, bodyCy, r * 1.14, 0, Math.PI * 2); ctx.fill();

        if (earthTexReady && earthTex.naturalWidth > 0) {
          const rImg = r * 1.016; // 补偿贴图约 1.6% 外围柔边，令球体实体外缘与半径 r / 虚线精准齐平
          ctx.drawImage(earthTex, bodyCx - rImg, bodyCy - rImg, rImg * 2, rImg * 2);
        } else {
          const eg = ctx.createRadialGradient(bodyCx - 28, bodyCy - 26, 10, bodyCx, bodyCy, r);
          eg.addColorStop(0, '#56CFE1'); eg.addColorStop(0.55, '#1D6FA5'); eg.addColorStop(1, '#0B2545');
          ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(bodyCx, bodyCy, r, 0, Math.PI * 2); ctx.fill();
        }
        // 在球面上绘制精细刀距微光引导刻度线（直观感受 10刀厚切 vs 100刀蝉翼细切！）
        ctx.save();
        ctx.beginPath(); ctx.arc(bodyCx, bodyCy, r, 0, Math.PI * 2); ctx.clip();
        const stepPx = (2 * r) / totalSlices;
        const maxPreview = Math.min(totalSlices - cutCount, totalSlices >= 50 ? 6 : 8);
        ctx.strokeStyle = totalSlices >= 50 ? 'rgba(125, 211, 252, 0.24)' : 'rgba(125, 211, 252, 0.40)';
        ctx.lineWidth = totalSlices >= 50 ? 0.7 : 1.05;
        ctx.setLineDash([3, 4]);
        for (let k = 1; k <= maxPreview; k++) {
          const gx = cutX - k * stepPx;
          if (gx < bodyCx - r + 2) break;
          ctx.beginPath(); ctx.moveTo(gx, bodyCy - r); ctx.lineTo(gx, bodyCy + r); ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();
        ctx.restore();
        if (cutCount > 0) {
          const rCross = planetCrossRad('earth', r, ratio);
          const remLeft = (1 - ratio) * 2 * r;
          const crossScaleX = Math.max(0.20, Math.min(0.44, (remLeft * 0.88) / Math.max(1, rCross)));
          ctx.save(); ctx.translate(cutX, bodyCy); ctx.scale(crossScaleX, 1);
          drawEarthCross(ctx, 0, 0, r, ratio);
          ctx.restore();
        }
      }
    } else if (m.id === 'moon') {
      const r = pLay.r, ratio = cutCount / totalSlices;
      if (cutCount < totalSlices) {
        const bodyCx = cutX - r + ratio * (2 * r), bodyCy = pLay.bodyCy;
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, cutX, H); ctx.clip();
        const halo = ctx.createRadialGradient(bodyCx, bodyCy, r * 0.94, bodyCx, bodyCy, r * 1.12);
        halo.addColorStop(0, 'rgba(226, 232, 240, 0.28)');
        halo.addColorStop(1, 'rgba(226, 232, 240, 0)');
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(bodyCx, bodyCy, r * 1.12, 0, Math.PI * 2); ctx.fill();

        if (moonTexReady && moonTex.naturalWidth > 0) {
          const rImg = r * 1.015; // 补偿贴图约 1.5% 外围柔边，令月表实体外缘与半径 r / 虚线精准齐平
          ctx.drawImage(moonTex, bodyCx - rImg, bodyCy - rImg, rImg * 2, rImg * 2);
        } else {
          const mg = ctx.createRadialGradient(bodyCx - 28, bodyCy - 26, 10, bodyCx, bodyCy, r);
          mg.addColorStop(0, '#F8FAFC'); mg.addColorStop(0.5, '#CBD5E1'); mg.addColorStop(1, '#334155');
          ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(bodyCx, bodyCy, r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.save();
        ctx.beginPath(); ctx.arc(bodyCx, bodyCy, r, 0, Math.PI * 2); ctx.clip();
        const stepPx = (2 * r) / totalSlices;
        const maxPreview = Math.min(totalSlices - cutCount, totalSlices >= 50 ? 6 : 8);
        ctx.strokeStyle = totalSlices >= 50 ? 'rgba(253, 224, 71, 0.22)' : 'rgba(253, 224, 71, 0.36)';
        ctx.lineWidth = totalSlices >= 50 ? 0.7 : 1.05;
        ctx.setLineDash([3, 4]);
        for (let k = 1; k <= maxPreview; k++) {
          const gx = cutX - k * stepPx;
          if (gx < bodyCx - r + 2) break;
          ctx.beginPath(); ctx.moveTo(gx, bodyCy - r); ctx.lineTo(gx, bodyCy + r); ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();
        ctx.restore();
        if (cutCount > 0) {
          const rCross = planetCrossRad('moon', r, ratio);
          const remLeft = (1 - ratio) * 2 * r;
          const crossScaleX = Math.max(0.20, Math.min(0.44, (remLeft * 0.88) / Math.max(1, rCross)));
          ctx.save(); ctx.translate(cutX, bodyCy); ctx.scale(crossScaleX, 1);
          drawMoonCross(ctx, 0, 0, r, ratio);
          ctx.restore();
        }
      }
    } else if (m.id === 'soap') {
      const cols = ['#FF8FB3', '#FFC857', '#6EE798', '#56CFE1', '#B392F0'];
      const darks = ['#E06B92', '#DDA435', '#4CC276', '#33AEBF', '#8F6AD1'];
      const depth = 24, lh = barH / cols.length;
      const topG = ctx.createLinearGradient(leftX, topY - depth, cutX + depth, topY);
      topG.addColorStop(0, '#FFC4D8'); topG.addColorStop(1, '#FF8FB3');
      ctx.fillStyle = topG;
      ctx.beginPath(); ctx.moveTo(leftX, topY); ctx.lineTo(leftX + depth, topY - depth); ctx.lineTo(cutX + depth, topY - depth); ctx.lineTo(cutX, topY); ctx.closePath(); ctx.fill();
      cols.forEach((col, i) => {
        const lg = ctx.createLinearGradient(leftX, topY + i * lh, leftX, topY + (i + 1) * lh);
        lg.addColorStop(0, col); lg.addColorStop(1, darks[i]);
        ctx.fillStyle = lg; ctx.fillRect(leftX, topY + i * lh, barW, lh + 0.8);
      });
      for (let gx = leftX + 20; gx < cutX - 2; gx += 20) {
        ctx.strokeStyle = 'rgba(70, 30, 50, 0.22)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(gx, topY); ctx.lineTo(gx, topY + barH); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'; ctx.lineWidth = 1.0; ctx.beginPath(); ctx.moveTo(gx + 1.4, topY); ctx.lineTo(gx + 1.4, topY + barH); ctx.stroke();
      }
      for (let gy = topY + 25; gy < topY + barH - 2; gy += 25.6) {
        ctx.strokeStyle = 'rgba(70, 30, 50, 0.18)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(leftX, gy); ctx.lineTo(cutX, gy); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'; ctx.lineWidth = 1.0; ctx.beginPath(); ctx.moveTo(leftX, gy + 1.2); ctx.lineTo(cutX, gy + 1.2); ctx.stroke();
      }
      cols.forEach((col, i) => {
        ctx.fillStyle = darks[i];
        ctx.beginPath(); ctx.moveTo(cutX, topY + i * lh); ctx.lineTo(cutX + depth, topY + i * lh - depth);
        ctx.lineTo(cutX + depth, topY + (i + 1) * lh - depth); ctx.lineTo(cutX, topY + (i + 1) * lh); ctx.closePath(); ctx.fill();
      });
    } else if (m.id === 'glass') {
      // 超逼真 3D 光学折射琉璃冰晶块（透视内棱线 + 冰晶微气泡列 + 棱镜彩虹折射光束 + 底部青紫焦散光！）
      const depth = 28;
      // 底部透光折射焦散光斑
      const cg = ctx.createRadialGradient(leftX + barW * 0.55, topY + barH + 10, 12, leftX + barW * 0.55, topY + barH + 10, Math.max(70, barW * 0.72));
      cg.addColorStop(0, 'rgba(130, 238, 255, 0.42)');
      cg.addColorStop(0.55, 'rgba(186, 148, 255, 0.22)');
      cg.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.ellipse(leftX + barW * 0.55, topY + barH + 12, Math.max(68, barW * 0.68), 22, 0, 0, Math.PI * 2); ctx.fill();

      // 1. 透视内部背棱线（透过水晶看见内部三维结构！）
      ctx.save();
      ctx.strokeStyle = 'rgba(200, 245, 255, 0.28)'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(leftX + depth, topY - depth); ctx.lineTo(leftX + depth, topY + barH - depth);
      ctx.lineTo(cutX + depth, topY + barH - depth);
      ctx.moveTo(leftX, topY + barH); ctx.lineTo(leftX + depth, topY + barH - depth);
      ctx.stroke();
      ctx.restore();

      // 2. 顶部倒角折射切面（霓虹青紫冰蓝渐变 + 斜向玻璃镜光）
      const tg = ctx.createLinearGradient(leftX, topY - depth, cutX + depth, topY);
      tg.addColorStop(0, 'rgba(230, 252, 255, 0.88)');
      tg.addColorStop(0.42, 'rgba(136, 234, 255, 0.64)');
      tg.addColorStop(0.78, 'rgba(204, 174, 255, 0.66)');
      tg.addColorStop(1, 'rgba(255, 255, 255, 0.86)');
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.moveTo(leftX, topY); ctx.lineTo(leftX + depth, topY - depth); ctx.lineTo(cutX + depth, topY - depth); ctx.lineTo(cutX, topY); ctx.closePath(); ctx.fill();

      // 3. 正面透明晶块本体（含内部彩虹色散光带 + 冰晶微气泡列 + 微细冰纹！）
      ctx.save();
      ctx.beginPath(); ctx.rect(leftX, topY, barW, barH); ctx.clip();
      const fg = ctx.createLinearGradient(leftX, topY, cutX, topY + barH);
      fg.addColorStop(0, 'rgba(192, 246, 255, 0.58)');
      fg.addColorStop(0.32, 'rgba(116, 214, 248, 0.34)');
      fg.addColorStop(0.65, 'rgba(186, 152, 242, 0.42)');
      fg.addColorStop(1, 'rgba(92, 218, 246, 0.68)');
      ctx.fillStyle = fg; ctx.fillRect(leftX, topY, barW, barH);

      // 内部棱镜色散光束（青 / 紫 / 玫瑰粉折射斜带）
      const prism = ctx.createLinearGradient(leftX, topY + barH, cutX, topY);
      prism.addColorStop(0, 'rgba(255,255,255,0)');
      prism.addColorStop(0.34, 'rgba(0, 245, 212, 0.24)');
      prism.addColorStop(0.46, 'rgba(255, 255, 255, 0.32)');
      prism.addColorStop(0.58, 'rgba(244, 114, 182, 0.22)');
      prism.addColorStop(0.75, 'rgba(167, 139, 250, 0.20)');
      prism.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = prism; ctx.fillRect(leftX, topY, barW, barH);

      // 内部冰封微气泡列与细微结晶冰霜纹（让冰/琉璃块拥有真实厚度细节！）
      for (let i = 0; i < 26; i++) {
        const bx = leftX + ((i * 37 + 14) % Math.max(18, barW - 14)) + 7;
        const by = topY + ((i * 29 + 12) % (barH - 18)) + 9;
        const br = 1.2 + (i % 4) * 0.9;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
        if (i % 5 === 0) {
          ctx.strokeStyle = 'rgba(220, 250, 255, 0.36)'; ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.moveTo(bx - 10, by - 6); ctx.lineTo(bx + 12, by + 8); ctx.stroke();
        }
      }
      // 左侧垂直玻璃镜面反光带
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(leftX + 8, topY + 6, Math.min(14, barW * 0.16), barH - 12);
      ctx.restore();

      // 4. 右侧新鲜切面（更亮更通透的水晶玻璃切口，带斜向切面折射反光！）
      const sideG = ctx.createLinearGradient(cutX, topY, cutX + depth, topY + barH - depth);
      sideG.addColorStop(0, 'rgba(240, 253, 255, 0.90)');
      sideG.addColorStop(0.45, 'rgba(130, 232, 255, 0.68)');
      sideG.addColorStop(1, 'rgba(168, 138, 255, 0.78)');
      ctx.fillStyle = sideG;
      ctx.beginPath();
      ctx.moveTo(cutX, topY); ctx.lineTo(cutX + depth, topY - depth);
      ctx.lineTo(cutX + depth, topY + barH - depth); ctx.lineTo(cutX, topY + barH);
      ctx.closePath(); ctx.fill();

      // 5. 锐利水晶棱角高光描边 + 顶点折射星芒
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 1.7;
      ctx.strokeRect(leftX, topY, barW, barH);
      ctx.beginPath();
      ctx.moveTo(leftX, topY); ctx.lineTo(leftX + depth, topY - depth); ctx.lineTo(cutX + depth, topY - depth); ctx.lineTo(cutX, topY);
      ctx.moveTo(cutX + depth, topY - depth); ctx.lineTo(cutX + depth, topY + barH - depth); ctx.lineTo(cutX, topY + barH);
      ctx.stroke();
      // 顶点十字星芒闪光
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cutX - 9, topY); ctx.lineTo(cutX + 9, topY);
      ctx.moveTo(cutX, topY - 9); ctx.lineTo(cutX, topY + 9);
      ctx.stroke();
    } else if (m.id === 'coconut') {
      // 超拟真 3D 立体热带毛绒鲜椰子（0 刀时展示完整三眼圆椰子，切开后露出厚实雪白椰肉与清澈波光椰汁！）
      const rx = 86, ry = 78;
      const ratio = cutCount / totalSlices;
      const bodyCx = cutCount === 0 ? cx - 6 : (cutX - rx * 0.82 + ratio * (rx * 1.48));
      const bodyCy = cy + 12;

      ctx.save();
      if (cutCount > 0) {
        ctx.beginPath(); ctx.rect(0, 0, cutX, H); ctx.clip();
      }
      // 1. 椰壳外缘自然毛绒棕色短纤维绒须
      ctx.strokeStyle = 'rgba(72, 38, 14, 0.45)'; ctx.lineWidth = 1.25; ctx.lineCap = 'round';
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        const sx = bodyCx + Math.cos(a) * (rx - 2), sy = bodyCy + Math.sin(a) * (ry - 2);
        const len = 3.5 + (i % 3) * 2.2;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a + 0.18) * len, sy + Math.sin(a + 0.18) * len); ctx.stroke();
      }

      // 2. 饱满 3D 烤栗棕椰壳主体球面
      const cg = ctx.createRadialGradient(bodyCx - 28, bodyCy - 26, 8, bodyCx, bodyCy, rx + 8);
      cg.addColorStop(0.00, '#BA8052');
      cg.addColorStop(0.32, '#8F562B');
      cg.addColorStop(0.72, '#5A3112');
      cg.addColorStop(1.00, '#2B1406');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.ellipse(bodyCx, bodyCy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();

      // 3. 多层交错粗糙椰壳棕丝纵纹（深棕沟 + 浅焦糖亮丝，彻底告别平淡放射线！）
      ctx.save();
      ctx.beginPath(); ctx.ellipse(bodyCx, bodyCy, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
      for (let i = 0; i < 42; i++) {
        const yFrac = (i / 41) * 2 - 1;
        const yOff = yFrac * ry * 0.94;
        const arch = yFrac * 24;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(214, 158, 102, 0.24)' : 'rgba(38, 18, 6, 0.32)';
        ctx.lineWidth = i % 4 === 0 ? 1.8 : 1.05;
        ctx.beginPath();
        ctx.moveTo(bodyCx - rx - 8, bodyCy + yOff * 0.45);
        ctx.bezierCurveTo(bodyCx - rx * 0.35, bodyCy + yOff + arch * 0.3, bodyCx + rx * 0.35, bodyCy + yOff - arch * 0.2, bodyCx + rx + 8, bodyCy + yOff * 0.5);
        ctx.stroke();
      }
      // 经典椰子三眼萌孔（左侧冠部三颗立体凹陷深咖椰眼！）
      const eyeBaseX = bodyCx - rx * 0.46, eyeBaseY = bodyCy - 8;
      [[-10, -14, 9.5, 7.5, -0.3], [7, -20, 8.5, 6.8, 0.25], [2, 2, 10.5, 8.2, 0.1]].forEach(([ex, ey, erx, ery, erot]) => {
        const eg = ctx.createRadialGradient(eyeBaseX + ex + 2, eyeBaseY + ey + 2, 1, eyeBaseX + ex, eyeBaseY + ey, erx);
        eg.addColorStop(0, '#1A0B03'); eg.addColorStop(0.75, '#3A1C0A'); eg.addColorStop(1, '#7A4620');
        ctx.fillStyle = eg;
        ctx.beginPath(); ctx.ellipse(eyeBaseX + ex, eyeBaseY + ey, erx, ery, erot, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(218, 162, 108, 0.35)'; ctx.lineWidth = 1.1; ctx.stroke();
      });
      // 左上柔和柔光高光
      ctx.fillStyle = 'rgba(255, 224, 188, 0.14)';
      ctx.beginPath(); ctx.ellipse(bodyCx - 24, bodyCy - 32, 34, 18, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.restore();

      // 4. 切开后露出的超诱人 3D 椰子横截面（深棕硬壳 -> 焦糖内皮 -> 厚实雪白脆椰肉 -> 晶莹微晃清甜椰汁腔！）
      if (cutCount > 0) {
        const dist = Math.abs(ratio - 0.5) * 2;
        const cr = ry * Math.sqrt(Math.max(0.28, 1 - dist * dist * 0.72));
        const cxW = Math.max(18, cr * 0.38);
        // 外硬壳切环
        ctx.fillStyle = '#3E1E08';
        ctx.beginPath(); ctx.ellipse(cutX, bodyCy, cxW, cr, 0, 0, Math.PI * 2); ctx.fill();
        // 内层红褐薄衣
        ctx.fillStyle = '#8C5226';
        ctx.beginPath(); ctx.ellipse(cutX, bodyCy, cxW * 0.89, cr * 0.91, 0, 0, Math.PI * 2); ctx.fill();
        // 厚实雪白脆嫩椰肉
        const meatG = ctx.createRadialGradient(cutX - cxW * 0.2, bodyCy - cr * 0.25, 2, cutX, bodyCy, cr * 0.88);
        meatG.addColorStop(0, '#FFFFFF'); meatG.addColorStop(0.72, '#F7F3EC'); meatG.addColorStop(1, '#E2D8C8');
        ctx.fillStyle = meatG;
        ctx.beginPath(); ctx.ellipse(cutX, bodyCy, cxW * 0.83, cr * 0.85, 0, 0, Math.PI * 2); ctx.fill();
        // 中央清透中空椰腔 + 底部微微晃动的清甜椰汁池！
        if (cr > 30) {
          const cavW = cxW * 0.52, cavH = cr * 0.58;
          const cavG = ctx.createRadialGradient(cutX + cavW * 0.2, bodyCy - cavH * 0.15, 2, cutX, bodyCy, cavH);
          cavG.addColorStop(0, '#E8F7FD'); cavG.addColorStop(0.55, '#C8E6F2'); cavG.addColorStop(1, '#8CBFD6');
          ctx.fillStyle = cavG;
          ctx.beginPath(); ctx.ellipse(cutX, bodyCy, cavW, cavH, 0, 0, Math.PI * 2); ctx.fill();
          // 下半部清澈椰汁反光水面
          ctx.save();
          ctx.beginPath(); ctx.ellipse(cutX, bodyCy, cavW, cavH, 0, 0, Math.PI * 2); ctx.clip();
          const poolG = ctx.createLinearGradient(cutX, bodyCy, cutX, bodyCy + cavH);
          poolG.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
          poolG.addColorStop(0.45, 'rgba(186, 236, 252, 0.72)');
          poolG.addColorStop(1, 'rgba(116, 206, 236, 0.82)');
          ctx.fillStyle = poolG;
          ctx.fillRect(cutX - cavW - 4, bodyCy + cavH * 0.12, cavW * 2 + 8, cavH);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.ellipse(cutX, bodyCy + cavH * 0.12, cavW * 0.92, 3.2, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        ctx.strokeStyle = 'rgba(255, 252, 245, 0.72)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(cutX, bodyCy, cxW * 0.83, cr * 0.85, 0, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (m.id === 'animal') {
      // 超精致手作马卡龙软陶切花棒（丝滑圆柱/圆角方柱立体软陶条 + 完美贴合无缝端面动物花纹！）
      const logH = 122;
      const logY = cy - logH * 0.5 + 10;
      const logLeft = Math.max(46, cutX - Math.max(58, barW * 0.92));
      const logW = cutX - logLeft;
      const capW = 86; // 右侧立体斜切软陶端面宽

      // 1. 立体柔软落影
      ctx.fillStyle = 'rgba(84, 52, 62, 0.18)';
      ctx.beginPath();
      ctx.ellipse(logLeft + (logW + capW * 0.6) * 0.5, logY + logH + 7, (logW + capW) * 0.52, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. 软陶条立体圆柱外身（草莓奶霜粉哑光软陶渐变 + 细腻双色糖果斜条纹，彻底告别错位梯形！）
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(logLeft + 24, logY);
      ctx.lineTo(cutX, logY);
      ctx.lineTo(cutX, logY + logH);
      ctx.lineTo(logLeft + 24, logY + logH);
      ctx.bezierCurveTo(logLeft - 4, logY + logH, logLeft - 4, logY, logLeft + 24, logY);
      ctx.closePath();
      const bodyG = ctx.createLinearGradient(logLeft, logY, logLeft, logY + logH);
      bodyG.addColorStop(0.00, '#FFF2F6');
      bodyG.addColorStop(0.18, '#FFD6E5');
      bodyG.addColorStop(0.55, '#F9B8CE');
      bodyG.addColorStop(0.86, '#DF8AA8');
      bodyG.addColorStop(1.00, '#C77290');
      ctx.fillStyle = bodyG;
      ctx.fill();

      // 软陶外壁柔和奶油斜纹装饰带（像真手工卷出来的马卡龙软陶棒！）
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)'; ctx.lineWidth = 10;
      for (let sx = logLeft - 20; sx < cutX + 40; sx += 30) {
        ctx.beginPath(); ctx.moveTo(sx, logY - 10); ctx.lineTo(sx - 24, logY + logH + 10); ctx.stroke();
      }
      // 顶部丝绸柔光高光带
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath(); ctx.roundRect(logLeft + 14, logY + 8, Math.max(10, logW - 18), 16, 8); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(184, 102, 130, 0.25)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();

      // 3. 严丝合缝贴合右端面的 3D 软陶切面（外圈粉泥包边 + 内嵌清晰可爱动物软陶切花！）
      const faceX = cutX - 8;
      ctx.save();
      // 外圈粉红软陶包皮厚边（无缝衔接到陶棒外身！）
      const rimG = ctx.createLinearGradient(faceX, logY, faceX + capW, logY + logH);
      rimG.addColorStop(0, '#FFE4EE'); rimG.addColorStop(0.5, '#F5A6C1'); rimG.addColorStop(1, '#CC7492');
      ctx.fillStyle = rimG;
      ctx.beginPath(); ctx.roundRect(faceX, logY, capW, logH, 24); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 1.8; ctx.stroke();

      // 内层白泥衬边 + 动物软陶花纹端面
      const pad = 8;
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath(); ctx.roundRect(faceX + pad - 2, logY + pad - 2, capW - (pad - 2) * 2, logH - (pad - 2) * 2, 18); ctx.fill();
      drawAnimalFace(ctx, faceX + pad, logY + pad, capW - pad * 2, logH - pad * 2, ANIMALS[animalIdx], guessed ? 1 : Math.min(1, cutCount / 5));

      if (cutCount === 0) {
        // 未切开前的手作压印盲盒徽章
        ctx.fillStyle = 'rgba(255, 248, 250, 0.82)';
        ctx.beginPath(); ctx.arc(faceX + capW * 0.5, logY + logH * 0.5, 22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#E89AB4'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#B85D7A'; ctx.font = '900 24px -apple-system, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('?', faceX + capW * 0.5, logY + logH * 0.5 + 1);
      }
      ctx.restore();
    }
    ctx.restore();

    // 切落并真实堆积在砧板上的切片/肥皂方格
    for (const f of fallen) {
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
      if (f.kind === 'soapCube') {
        ctx.fillStyle = f.col; ctx.beginPath(); ctx.roundRect(-10, -10, 20, 20, 4); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
      } else if (f.kind === 'glass') {
        const g = ctx.createLinearGradient(-11, -48, 11, 48);
        g.addColorStop(0, 'rgba(232, 253, 255, 0.88)'); g.addColorStop(0.5, 'rgba(136, 224, 252, 0.62)'); g.addColorStop(1, 'rgba(196, 168, 255, 0.74)');
        ctx.fillStyle = g; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(-11, -48, 22, 96, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.48)'; ctx.fillRect(-7, -42, 4, 84);
      } else if (f.kind === 'coconut') {
        ctx.fillStyle = '#4A240A'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 48, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8C5226'; ctx.beginPath(); ctx.ellipse(0, 0, 12, 43, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFDF9'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 39, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#C8EAF6'; ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 24, 0, 0, Math.PI * 2); ctx.fill();
      } else if (f.kind === 'earth' || f.kind === 'moon') {
        drawPlanetSlab(ctx, f);
      } else if (f.kind === 'animal') {
        ctx.fillStyle = '#F5A6C1'; ctx.beginPath(); ctx.roundRect(-27, -34, 54, 68, 14); ctx.fill();
        drawAnimalFace(ctx, -22, -29, 44, 58, ANIMALS[animalIdx], Math.min(1, f.cutIdx / 5));
      }
      ctx.restore();
    }
    for (const s of shavings) {
      ctx.save(); ctx.globalAlpha = Math.max(0, s.life);
      if (s.kind === 'curl') { ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.strokeStyle = s.col; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, s.r, 0, Math.PI * 1.45); ctx.stroke(); }
      else if (s.kind === 'slash') { ctx.strokeStyle = '#00F5D4'; ctx.shadowColor = '#00F5D4'; ctx.shadowBlur = 18; ctx.lineWidth = 6 * s.life; ctx.beginPath(); ctx.moveTo(s.x, topY - 30); ctx.lineTo(s.x, topY + barH + 26); ctx.stroke(); }
      ctx.restore();
    }

    // 砍刀渲染（竖直重型斩切砍刀：无缝一体刀颈口轮衔接 + 钢砍刀 / 1000°C 红砍刀 / 赛博激光斩刃！）
    const bladeY = pLay
      ? (pLay.bodyCy - pLay.r - 26 + knifeProg * (pLay.r * 2 + 14))
      : (topY - 58 + knifeProg * (barH + 58));
    const knife = activeKnife();
    const bladeWScale = m.planet ? (0.62 + fine.bladeScaleX * 0.38) : 1.0;
    ctx.save();
    ctx.translate(cutX + 2, bladeY);

    if (knife === 'laser') {
      // 赛博激光斩刃：精密钛合金发射柄无缝衔接垂直青蓝能量光刃！
      const bw = Math.max(7, 13 * bladeWScale);
      ctx.save();
      ctx.shadowColor = '#00F5D4'; ctx.shadowBlur = 22;
      ctx.fillStyle = '#00F5D4';
      ctx.beginPath();
      ctx.roundRect(-bw * 0.5, -26, bw, 60, bw * 0.45);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(-bw * 0.26, -24, bw * 0.52, 54, bw * 0.25);
      ctx.fill();
      ctx.restore();
      // 发射口金属法兰（严密包住光刃顶部，零缝隙！）
      const emitG = ctx.createLinearGradient(-10, 0, 10, 0);
      emitG.addColorStop(0, '#334155'); emitG.addColorStop(0.45, '#94A3B8'); emitG.addColorStop(1, '#1E293B');
      ctx.fillStyle = emitG;
      ctx.beginPath(); ctx.roundRect(-10, -34, 20, 10, 3); ctx.fill();
      // 钛黑握柄
      const hiltG = ctx.createLinearGradient(-8, 0, 8, 0);
      hiltG.addColorStop(0, '#0F172A'); hiltG.addColorStop(0.42, '#475569'); hiltG.addColorStop(1, '#0F172A');
      ctx.fillStyle = hiltG;
      ctx.beginPath(); ctx.roundRect(-7.5, -72, 15, 40, 4); ctx.fill();
      ctx.strokeStyle = '#00F5D4'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-7.5, -36); ctx.lineTo(7.5, -36); ctx.moveTo(-7.5, -45); ctx.lineTo(7.5, -45); ctx.stroke();
    } else if (knife === 'fire') {
      // 1000°C 灼热重型砍刀：宽幅红橙熔铁斩刃 + 一体锻造刀颈护手无缝衔接防烫柄！
      const bw = 28 * bladeWScale;
      const lx = -6, rx = lx + bw;
      ctx.save();
      ctx.shadowColor = '#FF4D00'; ctx.shadowBlur = 22;
      const fg = ctx.createLinearGradient(lx, -30, rx, 28);
      fg.addColorStop(0.00, '#581010');
      fg.addColorStop(0.38, '#DC2626');
      fg.addColorStop(0.72, '#FF5E00');
      fg.addColorStop(0.92, '#FDE047');
      fg.addColorStop(1.00, '#FFFBEB');
      ctx.fillStyle = fg;
      // 顶部齐平 + 右肩圆润弧角 + 底部微弧锋利斩刃（与刀颈完全重合零断层！）
      ctx.beginPath();
      ctx.moveTo(lx, -30);
      ctx.lineTo(rx - 3, -30);
      ctx.quadraticCurveTo(rx, -30, rx, -25);
      ctx.lineTo(rx, 24);
      ctx.quadraticCurveTo(lx + bw * 0.45, 30, lx, 27);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FFFBEB'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(lx, 27); ctx.quadraticCurveTo(lx + bw * 0.45, 30, rx, 24); ctx.stroke();
      ctx.restore();
      // 锻造金属护手口轮（紧密压合在刀背 -30 处，严丝合缝！）
      const colG = ctx.createLinearGradient(-8, 0, 12, 0);
      colG.addColorStop(0, '#334155'); colG.addColorStop(0.45, '#94A3B8'); colG.addColorStop(1, '#1E293B');
      ctx.fillStyle = colG;
      ctx.beginPath(); ctx.roundRect(-7.5, -36, 17, 9, 2.5); ctx.fill();
      // 炭黑防烫圆润刀柄
      const fhG = ctx.createLinearGradient(-6, 0, 8, 0);
      fhG.addColorStop(0, '#18181B'); fhG.addColorStop(0.4, '#52525B'); fhG.addColorStop(1, '#09090B');
      ctx.fillStyle = fhG;
      ctx.beginPath(); ctx.roundRect(-6.5, -72, 15, 38, [5, 5, 2, 2]); ctx.fill();
    } else {
      // 经典重型中式/日式锻打钢砍刀：平直刀背无缝接入黄铜口轮与胡桃木柄 + 标志性砍刀圆挂孔 + 镜面开刃！
      const bw = 28 * bladeWScale;
      const lx = -6, rx = lx + bw;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(lx, -30);
      ctx.lineTo(rx - 3, -30);
      ctx.quadraticCurveTo(rx, -30, rx, -25);
      ctx.lineTo(rx, 24);
      ctx.quadraticCurveTo(lx + bw * 0.46, 30, lx, 27);
      ctx.closePath();

      const kg = ctx.createLinearGradient(lx, -30, rx, 26);
      kg.addColorStop(0.00, '#64748B');
      kg.addColorStop(0.24, '#E2E8F0');
      kg.addColorStop(0.54, '#CBD5E1');
      kg.addColorStop(0.82, '#94A3B8');
      kg.addColorStop(0.94, '#F8FAFC');
      kg.addColorStop(1.00, '#FFFFFF');
      ctx.fillStyle = kg;
      ctx.fill();
      ctx.save();
      ctx.clip();
      // 上半微锻造暗钢背 + 斜向金属高光带
      ctx.fillStyle = 'rgba(30, 41, 59, 0.20)';
      ctx.fillRect(lx, -30, bw, 11);
      const swG = ctx.createLinearGradient(lx - 4, -22, rx + 4, 22);
      swG.addColorStop(0, 'rgba(255,255,255,0)');
      swG.addColorStop(0.5, 'rgba(255,255,255,0.38)');
      swG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = swG; ctx.fillRect(lx, -30, bw, 60);
      ctx.restore();

      // 砍刀右上角经典小挂孔（辨识度瞬间拉满！）
      if (bw >= 20) {
        ctx.fillStyle = m.dark ? '#111827' : '#D6C7B2';
        ctx.beginPath(); ctx.arc(rx - 5.5, -23.5, 2.3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.8; ctx.stroke();
      }

      // 锋利镜面底部斩切刃口
      ctx.save();
      if (m.dark) { ctx.shadowColor = 'rgba(186, 230, 253, 0.72)'; ctx.shadowBlur = 7; }
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(lx, 27); ctx.quadraticCurveTo(lx + bw * 0.46, 30, rx, 24); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = m.dark ? 'rgba(226,232,240,0.36)' : 'rgba(51,65,85,0.28)'; ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(lx, -30); ctx.lineTo(rx - 3, -30); ctx.quadraticCurveTo(rx, -30, rx, -25); ctx.lineTo(rx, 24);
      ctx.quadraticCurveTo(lx + bw * 0.46, 30, lx, 27); ctx.closePath(); ctx.stroke();
      ctx.restore();

      // 一体无缝锻钢刀颈 + 拉丝黄铜口轮（完全包合在平直刀背 y=-30 上，零错位零缝隙！）
      const neckG = ctx.createLinearGradient(-7, 0, 9, 0);
      neckG.addColorStop(0, '#475569'); neckG.addColorStop(0.45, '#E2E8F0'); neckG.addColorStop(1, '#334155');
      ctx.fillStyle = neckG;
      ctx.fillRect(-6, -34, 14, 6);

      const brassG = ctx.createLinearGradient(-7.5, 0, 9.5, 0);
      brassG.addColorStop(0, '#854D0E'); brassG.addColorStop(0.4, '#FEF08A'); brassG.addColorStop(0.75, '#CA8A04'); brassG.addColorStop(1, '#713F12');
      ctx.fillStyle = brassG;
      ctx.beginPath(); ctx.roundRect(-7.5, -39, 17, 6.5, 2); ctx.fill();

      // 深胡桃木握柄（紧密坐落在黄铜口轮上，带柔和木纹高光与黄铜铆钉！）
      const hG = ctx.createLinearGradient(-6.5, 0, 8.5, 0);
      hG.addColorStop(0.00, '#3B1E0D');
      hG.addColorStop(0.36, '#92582E');
      hG.addColorStop(0.72, '#582F14');
      hG.addColorStop(1.00, '#261106');
      ctx.fillStyle = hG;
      ctx.beginPath(); ctx.roundRect(-6.5, -74, 15, 36.5, [5, 5, 1.5, 1.5]); ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.beginPath(); ctx.arc(1, -56, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  function onExit() {
    clearTimers();
    holdingChop = false;
    autoChopping = false;
    dragStart = null;
    swipeDrag = null;
    soapDrag = null;
  }

  return {
    id: 'slice', name: '切切乐', MODES,
    get dark() { return !!(M().space || M().id === 'glass'); },
    get hint() { return M().hint; },
    init(h) { host = h; loadUnlocked(); MODES.forEach(m => { if (m.imgId) loadFruitImg(m.imgId); }); resetBlock(false); },
    onExit,
    setMode(id) { clearTimers(); const idx = MODES.findIndex(m => m.id === id); if (idx >= 0) { modeIdx = idx; resetBlock(false); syncTheme(); } },
    resize, onDown, onMove, onUp, onHold, update, draw, renderUI, onAction,
  };
})();
