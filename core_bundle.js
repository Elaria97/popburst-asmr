/* PopBurst ASMR Overseas Core Bundle (v9.0.37) */
try { if (window.bridge && window.bridge.isInitialized && typeof window.bridge.setGameLoadingProgress === "function") window.bridge.setGameLoadingProgress(55); } catch (_) {}

;/*=== config.js ===*/
/* 爽感爆爆屋 / PopBurst ASMR · 微信小游戏 V1.2.12（阳光真猫客厅旗舰上线 + 首帧封面秒出/分包防抢占/零shadowBlur/免票逻辑修复 + 28模块懒加载 + 体验与商业化平衡）正式配置文件
 * 严格遵循《微信小游戏审核规范》与《微信小游戏流量主激励视频/插屏广告设计规范》：
 * 1. 留存与变现平衡：每日首 3 局 0 积分免费畅玩 + 初始 20💎 + 打卡 +20💎（平滑覆盖黄金前 4–5 分钟），第 5 分钟自然引导高价值「15 分钟全场免票畅玩卡」；7 日连续打卡（次日送 +40💎 + 5 分钟免票体验）拉升次留且不掏空次日广告转化；
 * 2. 高转化钩子：16 款王牌限定支持先免费上手试玩 15 秒（深度清洁/爆浆糯玉米置于首屏前排），上头后再弹窗看 1 次视频永久解锁（终身免票）；同时保留「15 分钟全场免票卡」「+60💎」「4 款特效 15 分钟试用」与「闯关复活/道具」；
 * 3. 高曝光率防空拉：激励视频无填充不二次重拉，退局插屏单局沉浸满 25 秒才静默预拉、回大厅 0 延迟展示并在关闭后立即 destroy() 杜绝后台幽灵拉取，拉升曝光率与综合 eCPM；
 * 4. 已正式接入微信流量主官方激励视频广告位与退局插屏广告位（allowMockAd: false 严禁模拟广告）。
 */
window.POP_CONFIG = {
  appName: '爽感爆爆屋',
  appNameEn: 'PopBurst ASMR',
  version: '9.0.37',

  // 1. 微信小游戏多形态官方广告配置（已正式接入流量主真实广告位）
  ads: {
    wxRewardUnitId: '',        // 激励视频广告位（爽感爆爆屋激励视频 · 30秒高eCPM）
    wxInterstitialUnitId: '',  // 插屏广告位（爽感爆爆屋退局插屏 · 非助眠馆单局满25s预拉、退局0延迟展示、用后销毁）
    wxBannerUnitId: '',                                // 保持大厅底部洁净高留存，不放低eCPM遮挡Banner
    allowMockAd: false,        // 正式提审/上线版严格禁用模拟广告！
    adRewardCoins: 60,         // 完整观看 1 次激励视频奖励积分（够玩 6 局或攒换特效/限定）
    freePassMinutes: 15,       // 完整观看 1 次激励视频开启「15 分钟全场免票畅玩卡」
    propTrialMinutes: 15,      // 完整观看 1 次激励视频免费试用炫酷特效 15 分钟
    lockedTrialSec: 15,        // 16 款王牌限定玩具首次免费上手试玩时长（秒），结束后弹窗看视频永久解锁
    dailyFreePlays: 3,         // 每日首 3 局无门槛 0 积分畅玩（配合初始20💎+打卡20💎覆盖前4~5分钟，黄金爽点自然转化激励）
    dailyRewardAdMax: 15,      // 激励视频每日防刷上限（规避异常高频拉取触发流量主风控）
    interstitialCooldownSec: 120,           // 插屏冷却 120 秒（降低低价插屏打扰，放大高 eCPM 激励占比）
    interstitialMinSessionPlays: 2,         // 本次冷启动至少玩满 2 局后才允许弹插屏（绝不在进门第 1 局退出时弹！）
    interstitialMinStaySec: 25,             // 单局至少沉浸游玩 25 秒才预拉/展示插屏，防误触秒退打扰
    interstitialAfterRewardCooldownSec: 60, // 刚主动看完激励视频 60 秒内绝不紧跟弹插屏，奖励高配合度玩家体验
    enableShareReward: false,  // 遵循《微信小程序平台运营规范》2.5.1，严格禁止“分享领积分”利诱分享
    ttRewardUnitId: '',        // 抖音小游戏巨量激励视频广告位 ID（仅抖音端使用）
    wxWebViewAdPage: '/pages/ad/ad',
    enableCrazyGames: false,
    enableYandex: false,
    enableAdSenseH5: false,
    mockDurationMs: 5000,
  },

  // 2. 数据埋点与后台上报配置
  analytics: {
    enabled: true,
    wxReportEvent: false,     // 开启前需在微信公众平台 WeData 后台先登记自定义事件 ID，避免控制台报错
    ttReportAnalytics: true,
    ga4MeasurementId: '',
    endpointUrl: '',
    allowAdminPanel: false,   // 正式发版关闭隐藏运维面板
  },

  // 3. 内容安全双层过滤配置（本地反绕过敏感词拦截 + 微信官方 msgSecCheck 2.0 云校验）
  security: {
    cloudEnvId: '',               // 开通微信「云开发」并部署 cloudfunctions/msgSecCheck 后填入云环境 ID，即自动启用官方 msgSecCheck 2.0
    cloudFuncName: 'msgSecCheck', // 云函数名
    checkEndpoint: '',            // 可选：自建服务端转发 wxa/msg_sec_check 的 HTTPS 接口
    failClosed: true,             // 云端接口配置后，若网络异常是否默认拦截（推荐 true，确保零漏网）
  },
};




;/*=== i18n.js ===*/
/* 爽感爆爆屋 / PopBurst ASMR · 中英双语自动切换引擎（i18n.js）
 * - 默认优先级：URL ?lang=en|zh > localStorage 偏好 > 浏览器系统语言（中文环境显示中文，海外自动切地道英文）
 * - 覆盖：品牌标题、7 大展馆分类、全部 62 款玩具名称/简介/角标、顶部/底部文案、积分商店、解锁弹窗、海报与许愿箱
 */
const PopI18n = (() => {
  const LANG_KEY = 'popasmr_lang_v1';

  function detectLang() {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q === 'zh') return 'zh';
    } catch (_) {}
    return 'en'; // Overseas release: 100% pure English by default (dev preview via ?lang=zh)
  }

  let lang = detectLang();
  const listeners = new Set();

  const UI_EN = {
    pageTitle: 'PopBurst ASMR · Satisfying Fidget Toy Box',
    brandTitle: 'PopBurst ASMR',
    brandSub: '3D ASMR Toy Box',
    foldAllOpen: 'Swipe View ▴',
    foldAllClosed: 'Expand All ▾',
    secExpand: 'Grid ▾',
    secCollapse: 'Hide ▴',
    secFootCollapse: 'Back to Swipe View ▴',
    itemsCount: '{n} toys',
    backToLobby: '‹ Toys',
    audioTip: '🎧 Tap anywhere for 3D stereo ASMR sound',
    adBannerText: '🎁 Daily Check-in · Free +15💎',
    adBannerBtn: 'Claim',
    privacyLink: 'Privacy',
    catAll: '✨ All',
    catFav: '❤️ Favs',
    searchPlaceholder: 'Search toys (slime, rain, candle, woodfish…)',
    favSecTitle: '❤️ My Favorites',
    favSecSub: 'Your saved relaxing toys · tap ♡ on any card to toggle',
    favEmptyTitle: 'No favorites yet',
    favEmptySub: 'Tap the ♡ on any toy card or in the play bar to save your favorites here!',
    favGoAll: '✨ Explore All Toys',
    searchResTitle: '🔍 Search "{q}"',
    searchResSub: 'Instant match across all ASMR toys',
    searchEmptyTitle: 'No matching toys found',
    searchEmptySub: 'Try another keyword or tap a popular tag below:',
    searchInAll: '🔍 Search across all toys',
    catSquishy: '🍓 Squishy & Slime',
    catOcd: '🌿 Food & Satisfying',
    catSlice: '🔪 Slice & Planets',
    catIce: '🧊 Ice & Makeup',
    catFlower: '🌹 Crush Flowers',
    catPress: '💥 Press & Smash',
    catCyber: '🔥 Fire & Fidget',
    // Modals
    shopHead: '💎 Free Gems & FX Workshop',
    shopBal: 'My Gem Balance',
    shopTabEarn: '🎁 Free Gems',
    shopTabProps: '✨ FX Props',
    adTopLive: '🎬 Free Reward Ad · {s}s left',
    adMockBadge: 'Rewarded Video Ad',
    adMockTitle: 'PopBurst ASMR · Free Play Sponsor',
    adMockDesc: 'Watch this short 5s sponsor card to claim free gems or permanently unlock a toy',
    adRewardTip: 'Finish watching to claim reward',
    unlockHead: 'Unlock Exclusive Toy',
    unlockSub: 'Choose any free way to permanently unlock',
    needCoinsHead: 'Need More Gems 💎',
    needCoinsSub: 'Claim daily check-in, play tasks, or free supply gems to keep playing!',
    posterHead: '📸 Share Score Poster',
    posterSave: '💾 Save Poster',
    posterCopy: '📤 Share to Friends',
    wishHead: '📮 Player Wish Box',
    wishSub: 'Vote +5💎 (1/day) · Post wish +5💎 — top ideas get built next!',
    wishHot: '🔥 Hot New Toy Poll',
    wishWrite: '✍️ Drop a Note',
    wishMood1: '💡 New Toy',
    wishMood2: '🔧 Suggest',
    wishMood3: '😍 Love It',
    wishPlaceholder: 'Suggest a toy or idea…',
    wishSend: 'Send +5💎',
    wishWall: '📌 Wish Wall',
    ranks: ['Rookie', 'Collector', 'Popper', 'ASMR Pro', 'Dopamine', 'Squish King'],
    // Dynamic copy
    stereoOn: '🎧 3D Stereo Audio ON',
    stereoOff: 'Switched to Mono Audio',
    enterCostToast: 'Playing "{name}" -{cost}💎 ({left}💎 left)',
    freePlayToast: '🎉 First play free for "{name}"!',
    langSwitched: 'Switched to English (Global Mode) 🌍',
  };

  const SEC_EN = {
    new:       { title: '🌟 New Arrivals', sub: '12 brand-new 3D ASMR toys & puzzle challenges' },
    challenge: { title: '⚡ Brain Puzzles & Makeover', sub: 'Sunny Cat Room · Deep Clean · Merge Watermelon · Cliff Bridge · Screw Rescue · Candy Sort' },
    squishy:   { title: '🍓 Crispy Squishies & Slime', sub: '19 tactile squishies · wax shell, boba & gelato slime' },
    ocd:       { title: '🌿 Satisfying Kitchen & Crafts', sub: 'Tanghulu · Corn Peel · Tape Unbox · Popcorn · Wax Seal' },
    slice:     { title: '🔪 Slice Planets & 3D Fruit', sub: '9 Juicy Fruits · Slice Earth/Moon · Soap Curls · Eraser Slice' },
    ice:       { title: '🎨 Paint Mix · Ice · Makeup', sub: 'Eyeshadow Scrape · Lipstick Slice · Snow Draw · Blue Ice Gem' },
    flower:    { title: '🌹 Real Flower Crushing', sub: '4 real blooms · Pluck petals & crush with mortar' },
    press:     { title: '💥 Bubble · Balloon · Press', sub: 'Bubble Wrap · Giant Balloon · Soap Bubbles · 100T Press' },
    cyber:     { title: '🔥 Campfire · Nature · Craft', sub: 'Wood Fire · Rain & Snow · Candle · Hourglass · Molten Forge' },
  };

  const CARDS_EN = {
    ch_bridge:       { name: 'Cliff Bridge Duck', desc: 'Hold to grow bamboo bridge · cross the canyon', tag: 'Hot' },
    ch_screw:        { name: 'Screw Rescue Duck', desc: '3D acrylic layers · 6 brain-teasing levels', tag: 'Puzzle' },
    ch_clean:        { name: 'Deep Clean Repair', desc: 'Scrape, scrub & pressure wash 4 realistic items', tag: 'OCD' },
    ch_sort:         { name: 'Candy Jar Sort', desc: '6 levels · artisanal candies & mystery blind layer', tag: 'Sort' },
    ch_merge:        { name: 'Merge Watermelon', desc: 'Juicy 3D physics drop · 10 fruit evolutions', tag: 'Hit' },
    ex_popcorn:      { name: 'Sizzle Popcorn', desc: 'Copper pot butter heat · 4 flavors popping', tag: 'Pop' },
    ex_wax_seal:     { name: 'Vintage Wax Seal', desc: 'Marbled wax melt · 3D relief & 24K gilding pen', tag: 'Craft' },
    ex_bubble_blow:  { name: 'Dreamy Bubbles', desc: 'Crystal rainbow bubbles · swipe to burst', tag: 'Bubble' },
    ex_eraser:       { name: 'Smooth Eraser Cut', desc: 'Viscoelastic slow-cut · rainbow curled slices', tag: 'Slice' },
    ex_snow_draw:    { name: 'Snow Twig Art', desc: 'Normal-mapped powder snow · carve & crystal flakes', tag: 'Snow' },
    ex_hourglass:    { name: 'Starlight Hourglass', desc: '4 materials & ASMR sounds · tilt & magnet sand', tag: 'Sleep' },
    ex_forge:        { name: 'Molten Gold Forge', desc: 'Blue flame melt & cast 4 heirloom 3D sculptures', tag: 'Forge' },
    sq_duckegg:      { name: 'Salted Egg Yolk', desc: 'Wax crust crack · oozing red yolk', tag: 'Wax' },
    sq_orange:       { name: 'Sugar Tangerine', desc: 'Crispy wax skin · juicy citrus burst', tag: 'Juicy' },
    sq_mochi:        { name: 'Cheese Mochi', desc: 'Gooey mega stretch · soft squish', tag: 'Stretch' },
    sq_bagel:        { name: 'Choco Bagel', desc: 'Thick choco shell · snap in layers', tag: 'Snap' },
    sq_boba:         { name: 'Boba Milk Tea', desc: 'Thin wax shell · chewy boba pearls', tag: 'Boba' },
    sq_friedegg:     { name: 'Sunny Fried Egg', desc: 'Crispy edge · runny yolk squish', tag: 'Yolk' },
    sq_cookie:       { name: 'Choco Cookie', desc: 'Crunchy snap · crumbly biscuit bits', tag: 'Crunch' },
    sq_bread:        { name: 'Honey Brioche', desc: 'Deep finger dents · slow rebound', tag: 'Soft' },
    sq_icegem:       { name: 'Amber Ice Candy', desc: 'Crystal sugar crack · jelly pull', tag: 'Crystal' },
    sq_macaron:      { name: 'Crispy Macaron', desc: 'Almond shell crunch · thick cream', tag: 'Crisp' },
    sq_taro:         { name: 'Taro Cream Ball', desc: 'Peelable wax · velvet taro paste', tag: 'Creamy' },
    sq_corn:         { name: 'Sweet Corn', desc: 'Creamy corn pop · crispy wax shell', tag: 'Special' },
    sq_flower:       { name: 'Ice Camellia', desc: 'Frosted petals · nectar stretch', tag: 'Special' },
    slime:           { name: 'Gelato Slime', desc: 'Thick cream paste · add pearls & glitter', tag: '5 Flavors' },
    sq_grape:        { name: 'Shine Muscat', desc: 'Crisp pop · juicy green grape', tag: 'Hot' },
    sq_blueberry:    { name: 'Pop Blueberries', desc: '8 plump berries · jam burst bag', tag: 'Burst' },
    sq_guava:        { name: 'Creamy Guava', desc: 'Pink-green fade · slow rebound', tag: 'Stretch' },
    sq_yolk:         { name: 'Yolk Pastry', desc: 'Flaky sesame crust · golden lava', tag: 'Lava' },
    sq_hawthorn:     { name: 'Sugar Snowball', desc: 'Frosted sugar crunch · crisp bite', tag: 'Crisp' },

    veggie_prep:     { name: 'Veggie Slice & Prep', desc: '4 slice thicknesses · snap beans & sprouts', tag: 'New' },
    kit_peel:        { name: 'Fruit & Veggie Peeler', desc: '3D steel peeler · long curling skins', tag: 'New' },
    kit_blender:     { name: 'ASMR Juice Blender', desc: 'Drop fruit & ice · vortex smoothie', tag: 'New' },
    kit_egg:         { name: 'Crack Fresh Eggs', desc: 'Tap shell crack · bouncy golden yolks', tag: 'New' },
    grinder_lab:     { name: 'Mortar & Coffee Mill', desc: 'Ceramic yam grater · brass mill & mortar', tag: 'New' },
    food_tanghulu:   { name: 'Sugar Tanghulu', desc: 'Dip amber glaze · crunchy glass bite', tag: 'Hot' },
    food_corn_peel:  { name: 'Peel Corn Cob', desc: 'Pop 117 kernels · honeycomb cob', tag: 'New' },
    craft_pencil:    { name: 'Pencil Sharpener', desc: '3D rotary crank · whittle cedar curls', tag: '2 Modes' },
    craft_tape:      { name: 'Rip Packing Tape', desc: 'Cardboard box · 3 tape rip sounds', tag: 'New' },
    craft_mochi_pound:{ name: 'Pound Mochi', desc: 'Granite mortar thud · soft kinako', tag: 'New' },
    ocd_chives:      { name: 'Harvest Chives', desc: 'Dewy soil · crisp sickle slices', tag: 'Hot' },
    ocd_tangerine:   { name: 'Peel Citrus Pith', desc: 'Clean white fibers · shiny segments', tag: 'OCD' },
    ocd_ticket:      { name: 'Tear Cotton Ticket', desc: '22-hole perf · crisp paper rip', tag: 'ASMR' },
    ocd_peas:        { name: 'Skewer Green Peas', desc: 'Porcelain bowl · neat pea line', tag: 'Cozy' },

    sen_nuts:        { name: 'Crack Nut Shells', desc: 'Walnut, pistachio & chestnut · crisp snap', tag: 'New' },
    snap_sticks:     { name: 'Chalk & Twig Snap', desc: 'Crisp chalk dust · dry twigs & bamboo snap', tag: 'New' },
    slingshot:       { name: 'Bottle Slingshot', desc: 'Marbles & steel · sand/glass/tin cans', tag: 'Special' },
    balloon_giant:   { name: 'Giant Balloon', desc: 'Inflate huge · pop confetti blast', tag: 'Boom' },
    balloon_water:   { name: 'Pop Water Bomb', desc: 'Wobbly water · splash burst screen', tag: 'Splash' },
    balloon:         { name: 'Orbeez Balloon', desc: '68 water beads · needle pop shower', tag: 'Beads' },
    press:           { name: '100T Hydraulic', desc: 'Crush cans, crystal, lipstick & foam', tag: 'Special' },
    grapes:          { name: 'Sea Grapes', desc: 'Press & release · crisp popping burst', tag: 'Crisp' },
    bubble:          { name: 'Endless Bubbles', desc: 'Clear bubble wrap & rainbow pop-it', tag: 'Pop' },

    fl_rose:         { name: 'Velvet Rose', desc: 'Real petals · crush ruby nectar', tag: 'Real' },
    fl_sunflower:    { name: 'Golden Sunflower', desc: 'Pluck petals · crush seed core', tag: 'Real' },
    fl_peony:        { name: 'Lush Peony', desc: 'Layered petals · jade pestle crush', tag: 'Real' },
    fl_hydrangea:    { name: 'Blue Hydrangea', desc: 'Floret cluster · galaxy juice press', tag: 'Real' },

    sl_earth:        { name: 'Slice Earth Core', desc: '3D cross-section · molten lava core', tag: '3D Cut' },
    sl_moon:         { name: 'Slice The Moon', desc: 'Lunar geology · crust to iron core', tag: 'Special' },
    sl_fruits:       { name: '3D Fruit Slicer', desc: '9 real fruits in 3 juicy categories', tag: '9 Fruits' },
    sl_glass_fruit:  { name: 'Crystal Fruit', desc: 'Prism glass · crisp clinking slices', tag: 'Crystal' },
    sl_soap:         { name: 'Rainbow Soap', desc: 'Layered soap · 3D curling shavings', tag: 'Curls' },
    sl_glass:        { name: 'Glass Block', desc: 'Refracting prism · crisp clink cut', tag: 'Glass' },
    sl_coconut:      { name: 'Fresh Coconut', desc: 'Hard shell crack · milk splash', tag: 'Crack' },
    sl_animal:       { name: 'Clay Mystery', desc: 'Slice to reveal · 6 cute animals', tag: 'Guess' },

    paint_palette:   { name: 'Color Mix Studio', desc: 'Watercolor, cream paint & mineral pigment', tag: 'New' },
    ice_block:       { name: 'Smash Blue Ice', desc: 'Crack glacier · free hidden gems', tag: 'Special' },
    mk_palette:      { name: 'Scrape Eyeshadow', desc: 'Metal spatula · shimmer powder', tag: 'Makeup' },
    mk_lipstick:     { name: 'Slice Lipstick', desc: 'Luxury gold tube · velvet slices', tag: 'Silky' },
    ice_cup:         { name: 'Shaky Ice Cup', desc: '26 clinking cubes · chilly rattle', tag: 'Clink' },
    ice_sheet:       { name: 'Crack Thin Ice', desc: 'Step & shatter · cold water ripples', tag: 'Crack' },

    campfire:        { name: 'Campfire Crackle', desc: '5 wood fires · optional pink noise', tag: 'Sleep' },
    candle_asmr:     { name: 'Match & Wood Candle', desc: 'Strike match · crackling bamboo wick', tag: 'Sleep' },
    nature_env:      { name: 'Nature Soundscapes', desc: 'Rain, meadow breeze, snow, blizzard, brook & ocean', tag: '6 Scenes' },
    sen_bell:        { name: 'Chimes & Seed Rattles', desc: 'Nutshell rattle, seashell, sakura furin & brass', tag: '7 Chimes' },
    cyber:           { name: 'Thocky Macropad', desc: 'Mahjong keys · magnetic slider knob', tag: 'Thocky' },
    muyu:            { name: 'Zen Wood Fish', desc: '6 wood tones · calming rhythm tap', tag: 'Zen' },
  };

  function isEn() { return lang === 'en'; }
  function getLang() { return lang; }

  function setLang(next) {
    const target = next === 'en' ? 'en' : 'zh';
    if (target === lang) return;
    lang = target;
    try { localStorage.setItem(LANG_KEY, lang); } catch (_) {}
    applyStaticDOM();
    listeners.forEach(fn => { try { fn(lang); } catch (_) {} });
  }

  function toggleLang() {
    setLang(lang === 'en' ? 'zh' : 'en');
    return lang;
  }

  function onChange(fn) { listeners.add(fn); }

  function t(key, zhFallback, vars) {
    let s = isEn() ? (UI_EN[key] || zhFallback) : zhFallback;
    if (vars && typeof s === 'string') {
      for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    }
    return s;
  }

  function cardText(c) {
    if (!c) return { name: '', desc: '', tag: '' };
    if (!isEn()) return { name: c.name, desc: c.desc, tag: c.tag };
    const e = CARDS_EN[c.id];
    return e ? { name: e.name, desc: e.desc, tag: e.tag } : { name: c.name, desc: c.desc, tag: c.tag };
  }

  function secText(cat, zhMeta) {
    if (!isEn()) return zhMeta;
    const e = SEC_EN[cat];
    return e ? { ...zhMeta, title: e.title, sub: e.sub } : zhMeta;
  }

  function applyStaticDOM() {
    if (typeof document === 'undefined' || !document) return;
    try {
      if (document.documentElement) {
        document.documentElement.lang = isEn() ? ((PopI18n.getLocale && PopI18n.getLocale()) || 'en') : 'zh-CN';
        document.documentElement.setAttribute('translate', 'no');
        document.documentElement.classList.add('notranslate');
      }
      if (document.body) {
        document.body.setAttribute('translate', 'no');
        document.body.classList.add('notranslate');
      }
      document.title = t('pageTitle', '爽感爆爆屋 · 解压玩具 · 沉浸ASMR');
    } catch (_) {}
    if (typeof document.querySelector !== 'function') return;
    const setTxt = (sel, txt) => { const el = document.querySelector(sel); if (el) el.textContent = txt; };

    setTxt('.brand-txt b', t('brandTitle', '爽感爆爆屋'));
    setTxt('.brand-sub', t('brandSub', '解压玩具 · 沉浸ASMR'));
    const backBtn = document.getElementById('backBtn');
    if (backBtn) backBtn.title = t('backToLobby', '返回玩具柜');
    setTxt('#pmShopLabel', isEn() ? 'Props & Gems' : '道具与积分');
    setTxt('#pmPosterLabel', isEn() ? 'Share Poster' : '分享战绩海报');
    setTxt('#pmStereoLabel', isEn() ? '3D Stereo' : '耳机立体声');
    setTxt('#audioTip', t('audioTip', '🎧 点击画面开启立体声 ASMR 音效'));
    setTxt('.ad-banner-l b', isEn() ? '🎁 Free Gems · Unlock 15 Exclusive Toys' : '🎁 免费领积分 · 解锁 15 款限定玩具');
    setTxt('#openEarnBtn', isEn() ? 'Free Gems' : '免费领');
    setTxt('.ctab[data-cat="challenge"]', isEn() ? '⚡ Puzzles' : '⚡ 烧脑闯关');
    setTxt('.ctab[data-cat="fav"]', isEn() ? '❤️ Favs' : '❤️ 收藏');
    setTxt('#foldAllBtn', isEn() ? 'Expand All ▾' : '全部平铺 ▾');
    if (!isEn()) {
      const _bs = document.querySelector('#backBtn span');
      if (_bs) _bs.textContent = '79款玩具';
      if (backBtn) { backBtn.title = '返回玩具柜'; backBtn.setAttribute('aria-label', '返回玩具柜'); }
      setTxt('#unlockTitle', '解锁限定玩具');
      setTxt('#unlockSub', '免费任选一种方式永久解锁');
      setTxt('#needCoinsTitle', '积分不足 💎');
      setTxt('#needCoinsSub', '看广告或每日打卡，立即补充畅玩积分！');
      setTxt('#profileModalTitle', '✨ 我的解压主页');
      setTxt('#profileScoreLabel', '解压值');
      setTxt('#adRewardTitle', '观看完即可领取奖励');
    }

    // Category tabs
    setTxt('.ctab[data-cat="all"]', t('catAll', '✨ 全部'));
    const si = document.getElementById('searchInput');
    if (si) si.placeholder = isEn() ? 'Search slime, rain, fire...' : '搜索史莱姆、下雨、木鱼…';
    setTxt('.ctab[data-cat="squishy"]', t('catSquishy', '🍓 捏捏&史莱姆'));
    setTxt('.ctab[data-cat="ocd"]', t('catOcd', '🌿 割韭菜&强迫症'));
    setTxt('.ctab[data-cat="slice"]', t('catSlice', '🔪 星球&切水果'));
    setTxt('.ctab[data-cat="ice"]', t('catIce', '🧊 敲冰&刮彩妆'));
    setTxt('.ctab[data-cat="flower"]', t('catFlower', '🌹 鲜花碾碎'));
    setTxt('.ctab[data-cat="press"]', t('catPress', '💥 液压&压爆'));
    setTxt('.ctab[data-cat="cyber"]', t('catCyber', '🔥 篝火&静心'));

    // Modals static labels
    setTxt('#shopModal .poster-head b', t('shopHead', '💎 免费领积分 · 道具工坊'));
    setTxt('.shop-bal-bar span', t('shopBal', '我的可用积分'));
    setTxt('.shop-tab[data-stab="earn"]', t('shopTabEarn', '🎁 免费领积分'));
    setTxt('.shop-tab[data-stab="props"]', t('shopTabProps', '✨ 积分换特效'));
    setTxt('.ad-mock-badge', t('adMockBadge', '激励视频广告位'));
    setTxt('.ad-stage-mock h4', t('adMockTitle', '爽感爆爆屋 · 免费畅玩赞助'));
    setTxt('.ad-stage-mock p', t('adMockDesc', '免费观看 5 秒赞助手卡，即可领取丰厚积分或永久解锁玩具'));
    setTxt('#posterModal .poster-head b', t('posterHead', '📸 分享战绩海报 & 手机扫码'));
    setTxt('#posterSaveBtn', t('posterSave', '💾 保存海报发圈'));
    setTxt('#posterCopyBtn', t('posterCopy', '📤 分享给好友'));
    setTxt('#wishModal .poster-head b', t('wishHead', '📮 玩家许愿箱'));
    const wishSub = document.querySelector('.wish-sub');
    if (wishSub) {
      wishSub.innerHTML = isEn()
        ? 'Vote +5💎 (1/day) · Post wish <b>+5💎</b> — top ideas get built next!'
        : '投票 +5💎（每日限 1 次）· 写心愿立得 <b>+5💎</b>，呼声最高优先上新';
    }
    const wishTitles = document.querySelectorAll('.wish-sec-title');
    if (wishTitles[0]) wishTitles[0].textContent = t('wishHot', '🔥 热门投票');
    if (wishTitles[1]) wishTitles[1].textContent = t('wishWrite', '✍️ 写张纸条');
    if (wishTitles[2]) wishTitles[2].textContent = t('wishWall', '📌 许愿墙');
    const moods = document.querySelectorAll('.mood-btn');
    if (moods[0]) moods[0].textContent = t('wishMood1', '💡 许愿新品');
    if (moods[1]) moods[1].textContent = t('wishMood2', '🔧 手感改进');
    if (moods[2]) moods[2].textContent = t('wishMood3', '😍 夸夸作者');
    const wi = document.getElementById('wishInput');
    if (wi) wi.placeholder = t('wishPlaceholder', '想加什么新玩具或手感改进…');
    const priv = document.getElementById('privacyLink');
    if (priv) priv.textContent = isEn() ? 'Privacy Policy' : '隐私政策';
  }

  return {
    getLang,
    isEn,
    setLang,
    toggleLang,
    onChange,
    notify: () => listeners.forEach(fn => { try { fn(lang); } catch (_) {} }),
    t,
    cardText,
    secText,
    applyStaticDOM,
    UI_EN,
  };
})();


;/*=== i18n_full_en.js ===*/
/* PopBurst ASMR · Full Pure-EN / Pure-ZH Runtime Translator (DOM + Canvas2D) */
(() => {
  const CJK_RE = /[\u4e00-\u9fff]/;
  const EXACT = {"· 关窗":"· Closed","关窗":"Closed","· 开窗":"· Open","开窗":"Open","100% 软糯拉丝 ✨":"100% Gooey Stretch ✨","100% 软糯拉丝麻糍! 🍡✨":"100% Gooey Mochi Stretch! 🍡✨","100T 液压机":"100T Hydraulic Press","100刀":"100 Cuts","10刀":"10 Cuts","12 颗水灵灵的新青豆滚入盘中 🫛":"12 fresh green peas rolled onto the plate 🫛","12 颗笔直全串满! 🫛✨":"All 12 peas skewered in a line! 🫛✨","12 颗青豆一字排开完美夹满！强迫症太爽了 🫛✨":"All 12 peas lined up cleanly! Pure OCD bliss 🫛✨","2026 爆火 3D 水晶玻璃果！任意角度劈裂冰晶脉络，飞溅彩虹钻片":"Viral 3D crystal glass fruit! Split icy prisms at any angle into rainbow shards","20刀":"20 Cuts","3 款研磨器 × 4 种食材自由搭配：山药泥、现磨咖啡、黑芝麻与抹茶":"3 grinders × 4 ingredients: yam paste, roasted coffee, black sesame & matcha","30刀":"30 Cuts","4 颗独立声学键帽 · 超长 8 档磁吸推牌 · 6 种轴体音效随心切":"4 acoustic keycaps · 8-step magnetic slider · 6 switch sound profiles","48T 水晶炸裂!! 💎":"48T Crystal Shatter!! 💎","48T 高压炸裂!! ✨":"48T Pressure Burst!! ✨","50刀":"50 Cuts",">去免费领 ›":">Get Free ›","去免费领 ›":"Get Free ›",">已装备 ✓":">Equipped ✓","已装备 ✓":"Equipped ✓",">装备使用":">Equip","装备使用":"Equip","CLACK · 重击":"CLACK · Crisp","CLICK · 脆弹":"CLICK · Tactile","Lv.1 新手":"Lv.1 Rookie","SNAP · 爆点":"SNAP · Sharp","THOCK · 闷厚":"THOCK · Deep","· 写实捏捏/水果/强迫症":"· Squishies / Fruit / OCD","写实捏捏/水果/强迫症":"Squishies / Fruit / OCD","· 割韭菜/弹弓/液压/切星球":"· Chives / Slingshot / Press / Planets","割韭菜/弹弓/液压/切星球":"Chives / Slingshot / Press / Planets","→ 向右顺推或点下方「铲一卷」，削出饱满螺旋肥皂卷":"→ Swipe right or tap Carve below for lush soap curls","向右顺推或点下方「铲一卷」，削出饱满螺旋肥皂卷":"Swipe right or tap \"Carve\" to shave thick spiral soap curls","→ 向右顺木纹滑动或点击铅笔，一刀一刀手工削尖":"→ Swipe along the wood grain or tap the pencil to whittle it sharp","向右顺木纹滑动或点击铅笔，一刀一刀手工削尖":"Swipe along the wood grain or tap the pencil to whittle it sharp","↓ 拖进铜锅里转圈裹满金黄琥珀糖浆 ↓":"↓ Drag into the copper pot and swirl in golden amber syrup ↓","拖进铜锅里转圈裹满金黄琥珀糖浆 ↓":"Drag into the copper pot and swirl in golden amber syrup ↓","↓ 按住中段往下掰弯，或直接轻点咔嚓折断":"↓ Hold the center and bend down, or tap to snap it clean","按住中段往下掰弯，或直接轻点咔嚓折断":"Hold the center and bend down, or tap to snap it clean","↔ 按住食材在陶瓷齿上来回擦磨":"↔ Hold and rub back and forth across the ceramic grater","按住食材在陶瓷齿上来回擦磨":"Hold and rub back and forth across the ceramic grater","↻ 沿粗陶擂钵画圈捣磨食材":"↻ Circle along the clay mortar to grind ingredients","沿粗陶擂钵画圈捣磨食材":"Circle along the clay mortar to grind ingredients","↻ 画圈摇动黄铜曲柄或按住下方研磨":"↻ Crank the brass handle in circles or hold below to grind","画圈摇动黄铜曲柄或按住下方研磨":"Crank the brass handle in circles or hold below to grind","⌨️ 复古打字机":"⌨️ Retro Typewriter","复古打字机":"Retro Typewriter","▲ 向上撕开":"▲ Peel Up","向上撕开":"Peel Up","☕ 咖啡豆":"☕ Coffee Beans","咖啡豆":"Coffee Beans","☕ 烘焙咖啡豆":"☕ Roasted Coffee","烘焙咖啡豆":"Roasted Coffee","⚙️ 已装填 8mm 镜面重钢珠 · 穿透力 MAX!":"⚙️ Loaded 8mm heavy steel balls · Max pierce!","已装填 8mm 镜面重钢珠 · 穿透力 MAX!":"Loaded 8mm heavy steel balls · Max pierce!","⚙️ 手摇咖啡磨":"⚙️ Hand Grinder","手摇咖啡磨":"Hand Grinder","⚙️ 重钢珠":"⚙️ Steel Ball","重钢珠":"Steel Ball","⚡ 咔嚓！一道闪电划破雨夜，滚滚惊雷响彻天际！":"⚡ Crack! Lightning splits the rainy night as thunder rolls!","咔嚓！一道闪电划破雨夜，滚滚惊雷响彻天际！":"Crack! Lightning splits the rainy night as thunder rolls!","⚡ 电子多巴胺满格释放 ⚡":"⚡ Full Cyber Dopamine Boost ⚡","电子多巴胺满格释放 ⚡":"Full Cyber Dopamine Boost ⚡","⚡ 赛博电音轴":"⚡ Cyber Synth","赛博电音轴":"Cyber Synth","⚡ 闪电惊雷!":"⚡ Thunderclap!","闪电惊雷!":"Thunderclap!","⚪ 夏威夷果":"⚪ Macadamia","夏威夷果":"Macadamia","⛈️ 温柔远雷":"⛈️ Thunder","温柔远雷":"Distant Thunder","⛈️ 远处云层滚过一阵低沉温柔的闷雷…":"⛈️ Soft, low thunder rumbles through distant clouds…","远处云层滚过一阵低沉温柔的闷雷…":"Soft, low thunder rumbles through distant clouds…","✍️ 写张纸条":"✍️ Write Note","写张纸条":"Write Note","✏️ 削铅笔":"✏️ Sharpen","削铅笔":"Sharpen","✨ 12 颗青豆一字排满！":"✨ All 12 peas lined up!","12 颗青豆一字排满！":"All 12 peas lined up!","✨ 全部":"✨ All","全部":"All","✨ 噼啪火星!":"✨ Crackling Sparks!","噼啪火星!":"Crackling Sparks!","✨ 噼里啪啦火星!":"✨ Popping Sparks!","噼里啪啦火星!":"Popping Sparks!","✨ 已撒满极光细闪亮粉！揉一揉自带微光流沙质感":"✨ Aurora glitter sprinkled! Knead for a shimmering sand glow","已撒满极光细闪亮粉！揉一揉自带微光流沙质感":"Aurora glitter sprinkled! Knead for a shimmering sand glow","✨ 我的解压主页":"✨ My Relax Profile","我的解压主页":"My Relax Profile","✨ 换新道具":"✨ New Item","换新道具":"New Item","✨ 晶莹凝壳中…":"✨ Hardening sugar shell…","晶莹凝壳中…":"Hardening sugar shell…","✨ 晶莹糖衣叮咚凝壳啦！点击水果咔嚓咬碎！":"✨ Sugar glaze hardened! Tap the fruit for a crispy bite!","晶莹糖衣叮咚凝壳啦！点击水果咔嚓咬碎！":"Crispy glaze ready! Tap fruit to crunch!","✨ 满筐翡翠银芽!":"✨ Basket of Crisp Sprouts!","满筐翡翠银芽!":"Basket of Crisp Sprouts!","✨ 白丝清零 · 晶莹剔透！":"✨ Pith cleared · Crystal clean!","白丝清零 · 晶莹剔透！":"Pith cleared · Crystal clean!","✨ 矿石色粉":"✨ Mineral","矿石色粉":"Mineral Pigment","✨ 积分换特效":"✨ Gem FX Shop","积分换特效":"Gem FX Shop","✨ 籽果&水晶":"✨ Crystal","籽果&水晶":"Seeds & Crystal","✨ 裸捏拉丝":"✨ Stretchy Dough","裸捏拉丝":"Stretchy Dough","✨ 重置":"✨ Reset","重置":"Reset","✨ 露出圆润嫩菜心!":"✨ Tender heart revealed!","露出圆润嫩菜心!":"Tender heart revealed!","❄️ 细碎雪晶在星夜中轻轻打旋飘落…":"❄️ Fine snowflakes swirl gently through the starry night…","细碎雪晶在星夜中轻轻打旋飘落…":"Fine snowflakes swirl gently through the starry night…","❄️ 踩碎薄冰面":"❄️ Thin Ice Walk","踩碎薄冰面":"Thin Ice Walk","❄️ 雪舞微涡":"❄️ Snow Flurry","雪舞微涡":"Snow Flurry","❄️ 静谧小雪":"❄️ Quiet Snowfall","静谧小雪":"Quiet Snowfall","❤️ 收藏":"❤️ Favs","收藏":"Saved","一刀劈开硬壳椰子，清脆白肉与清甜椰汁四溅":"Split the hard coconut shell in one strike with splashing sweet water","一刀劈开鲜柠檬：高压柑橘汁雾喷射 + 晶莹果粒囊泡碎！":"Slice fresh lemon: zesty citrus mist spray & bursting juicy pulp!","一朵朵摘下蓝紫绣球四瓣小花，用白玉石杵捣碎爆出星空蓝紫花汁！":"Pluck blue-violet hydrangea florets and crush with a jade pestle into starry juice!","一片片切开彩泥软陶，猜猜里面藏着哪只像素小动物！":"Slice away colorful polymer clay layers to guess the hidden pixel pet!","一片片摘下金黄向日葵尖花瓣，换石杵「咚咚」捣出阳光金粉与花蜜！":"Pluck golden sunflower petals, then crush with the pestle for sunlit pollen & nectar!","一瓣瓣摘下真实心形红玫瑰花瓣，再点「🪨 捣碎」用石杵捣出玫瑰红汁！":"Pluck velvety red rose petals one by one, then tap \"Crush\" to press rich rose juice!","一齐压扁 5 支奢华金管口红，看浓郁丝绒膏体如奶油般挤出！":"Crush 5 luxury gold lipsticks at once and watch velvety pigment ooze out!","三颗薄蜡脆皮芋泥球：脆壳碎成白蜡片，揉出厚实绵密哑光芋泥拉丝！":"3 thin-wax taro balls: crack crisp shells and stretch thick, creamy matte taro!","下拉弹弓瞄准松手，或直接轻点瓶罐秒射碎爆！":"Pull the slingshot to aim and release, or tap any bottle to shatter!","不对哦，再切一刀仔细看看 👀":"Not quite — take another slice 👀","不锈钢刮刀":"Steel Spatula","丝滑冰淇淋膏!":"Silky Ice Cream!","丝滑嵌蜡封口 ✨":"Smooth Wax Seal ✨","丝绒浆果酒红":"Velvet Wine Berry","丝绒膏体压平! 💋":"Velvet Flattened! 💋","丝绒莓果红":"Velvet Berry Red","严丝合缝 100%!":"100% Flush Cut!","中切":"Med","中深烘阿拉比卡 · 咔嚓脆磨满室咖啡香":"Medium-dark Arabica · Crisp grind & rich aroma","中片 4mm":"4mm Med","乌木沉香 · 十字厚木芯暖炉级噼啪":"Oud Wood · Cross wood wick with cozy hearth crackle","九孔白嫩莲藕":"Crisp Lotus Root","五声红木空腔叩击 · 算盘磁滑":"5 Rosewood Cavity Taps · Abacus Slide","亮粉揉匀自带微光!":"Shimmer mixed in!","人鱼珍珠贝":"Mermaid Pearl","人鱼蓝":"Mermaid Blue","今日已超额":"Daily Limit","低温焙炒黑芝麻 · 出油丝滑醇香黑糊":"Slow-roasted black sesame · Silky nutty paste","低阻 3.4T 干花泥，听极密集微孔坍塌咔哧咔哧崩粉酥响！":"Dry floral foam under 3.4T — hear crisp micropores crumble into dust!","体感摇冰!":"Shake Ice!","体感权限请求失败，请点按钮或手指甩滑冰杯摇晃 🥤":"Motion permission denied—tap the button or swipe to shake the cup 🥤","保存":"Save","修改昵称":"Edit Nickname","先往玻璃杯投几颗水果按住榨汁再倒杯吧 🍓":"Drop fruit into the blender, hold to blend, then pour 🍓","先往盘里敲几颗鸡蛋再拿筷子打蛋液 🥚":"Crack a few eggs onto the plate, then whisk with chopsticks 🥚","先揉晃看水波荡漾，再一针扎破炸满屏清凉水花！":"Squeeze to watch ripples wobble, then pop with a needle for a splash!","先摘瓣再咚咚捣碎，爆出浓郁天然花汁！🌸":"Pluck the petals, then pound with the pestle for rich floral juice! 🌸","先撕去两侧老豆筋，再咔嚓掰成嫩豆段":"Peel strings from both sides, then snap into crisp bean bites","先疯狂打气吹到超大，再一针扎爆炸出漫天彩带！":"Pump it up huge, then pop with a needle for a confetti blast!","克莱因蓝":"Klein Blue","免费任选一种方式永久解锁":"Pick a free way to unlock forever","免费观看 5 秒赞助手卡，即可领取丰厚积分或永久解锁玩具":"Watch a 5s sponsor card to earn gems or unlock this toy forever","免费领积分与道具工坊":"Free Gems & FX Shop","全息电音晶振和弦 · 能量爬升":"Holo Synth Chords · Rising Energy","全部剥净 ✨":"All Peeled ✨","全部平铺 ▾":"Expand All ▾","关窗闷润听雨 · 划玻璃拨雨滴":"Close window for cozy rain · Wipe glass drops","写实割韭菜":"Chive Harvest","冰壳咔嚓!":"Ice Crack!","冰封红玫瑰":"Frozen Rose","冰川蓝":"Glacier Blue","冰晶山茶花":"Camellia","冰晶捏花":"Frost Flower","冰晶琥珀糖":"Ice Candy","冰晶琥珀糖脆壳":"Crystal Sugar Shell","冰晶碎裂":"Crystal Crack","冰晶碎裂!":"Crystal Shatter!","冰晶花蜜!":"Frost Nectar!","冰晶霜糖山茶花":"Frosted Camellia","冰晶马卡龙":"Macaron","冰晶马卡龙脆片":"Macaron Crisps","冰汽水罐":"Iced Soda Can","冰爽柠檬🍋":"Zesty Lemon 🍋","冰糖咔嚓":"Sugar Crunch","冰糖咔嚓!":"Sugar Crunch!","冰糖雪球":"Sugar Ball","冰糖雪球脆捏":"Candied Snowball","冰镇西瓜🍉":"Chilled Melon 🍉","冰雕玻璃瓶":"Ice Glass Bottle","冰雪皇冠":"Ice Crown","凹陷回弹":"Slow Rise","分享引流海报":"Share Poster","分享战绩海报":"Score Poster","分享海报":"Share Poster","切切乐":"Slice ASMR","切割七彩琉璃水晶块，听清脆玻璃叮当落地声":"Slice rainbow crystal blocks and hear crisp glass chimes clink down","切地球🌍":"Slice Earth 🌍","切开水嫩蜜桃，刀缝间拉出粘稠晶莹蜜糖桃汁丝！":"Slice juicy peach and watch syrupy honey-peach threads stretch!","切开翡翠猕猴桃，拉出粘稠果胶拉丝 + 黑籽放射飞散！":"Slice jade kiwi for sticky pectin strands and scattering black seeds!","切开艳红火龙果，满板浓稠玫红果泥碎渣与密密麻麻黑籽！":"Slice bright dragonfruit into rich magenta pulp and speckles of seeds!","切换中文 / English":"Switch Language (ZH/EN)","切月球🌕":"Slice Moon 🌕","划动火柴盒点燃不同材质香薰蜡烛，听竹片烛芯噼里啪啦火星助眠！":"Strike a match to light scented candles and relax to bamboo wick crackles!","划火柴 & 香薰烛火":"Match & Candlelight","划燃火柴点燃香薰蜡烛":"Strike match to light scented candle","划破紧绷紫葡萄皮「啵噗」爆汁！漫天晶莹紫葡萄汁珠与果肉粒":"Slice taut purple grape skin for a juicy pop of beads and pulp!","初夏嫩芽绿":"Spring Sprout","刮彩妆盘":"Makeup Scrape","削得超尖! ✏️":"Razor Sharp! ✏️","功德 +1":"Karma +1","午夜怀旧电影票":"Midnight Cinema Ticket","卡皮巴拉":"Capybara","卷笔刀削铅笔":"Pencil Sharpener","压扁慢回弹~":"Slow Bounce~","压断捆绑的 7 色彩色粉笔，体验干脆断裂与漫天粉尘爆发！":"Crush bundled 7-color chalk for crisp snaps and clouds of dust!","厚切":"Thick","厚块 8mm":"8mm Thick","厚块到蝉翼 4 档真实厚度随心切！中途切换可同板对比薄厚刀工！":"4 realistic slice thicknesses from chunky to paper-thin! Switch mid-cut to compare!","厚实奶油膏体 · 挤入双色膏体，用刮刀来回推抹拉出大理石奶油纹":"Thick buttercream · Pipe two colors and swirl marble streaks with a palette knife","厚实海盐蓝莓乳酪膏！绵密抹压，点下方自由加珍珠与亮粉":"Thick sea-salt blueberry cream! Spread smooth and add pearls or glitter below","厚润抹茶膏!":"Rich Matcha Butter!","厚润抹茶芝士冰淇淋膏！点下方可加白巧翡翠珠与金闪亮粉":"Thick matcha cream cheese slime! Add jade pearls and gold glitter below","厚膏丝滑回弹!":"Silky Bounce!","厚膏揉匀翻折啦!":"Folded Smooth!","原生激励广告页返回结果（#wxad=":"Native rewarded ad result (#wxad=","厨房写实解压":"Kitchen Prep","双手拉丝!":"2-Hand Stretch!","双手挤爆!":"2-Hand Pop!","双手掰开!":"2-Hand Snap!","双手软挤~":"2-Hand Squish~","双手齐捏!":"2-Hand Squeeze!","取消收藏":"Unfavorite","古法研磨工坊":"Stone Mill Lab","叮咔琉璃!":"Crystal Clink!","叮嗒~":"Ding~","叮当!":"Clink!","叮当摇冰!":"Ice Clink!","叮铃~":"Jingle~","可自由开关窗户感受室内外雨声变化，还可触发温柔远雷或闪电惊雷！":"Open or close the window to shift rain acoustics, and trigger thunder or lightning!","可选 10~100 刀精细度！向下划或按住「连切」，看不同薄厚地球横截面与地核！":"Pick 10–100 slice steps! Swipe down or hold Auto-Slice to reveal Earth's core!","可选 10~100 刀精细度！逐层切开斜长岩月壳、玄武岩月幔与熔融内月核！":"Pick 10–100 slice steps! Cut through lunar crust, mantle, and molten core!","向右推刀或点「铲一卷」，看肥皂被一层层铲出立体螺旋肥皂卷堆积木板！":"Slide right or tap Carve to shave curling rainbow soap ribbons!","向日葵暖金":"Sunflower Gold","呼—— 炭火烧旺啦!":"Whoosh—embers roaring!","咔哒哒~":"Clickety-clack~","咔哧酥压到底！":"Crisp crush to the bottom!","咔啦碎冰!":"Ice Crunch!","咔嗒! 裂开一道缝!":"Crack! A fissure opened!","咔嗒—脆断! 🖍️":"Snap—clean break! 🖍️","咔嚓!":"Crunch!","咔嚓! 再敲一下掰开!":"Crack! Tap again to split!","咔嚓—剥下外叶!":"Snap—leaf peeled!","咔嚓—折断! 🪵":"Snap—twig broken! 🪵","咔嚓—掰成嫩豆段!":"Snap—crisp bean pods!","咔嚓—现磨咖啡香!":"Crunch—fresh coffee aroma!","咔嚓冰裂!":"Ice Fracture!","咔嚓卷木屑~":"Crisp wood curls~","咔嚓挤脆珠!":"Popping pearls!","咔嚓掰断":"Crispy Snap","咔嚓掰断!":"Crispy Snap!","咔嚓椰汁!":"Coconut Splash!","咔嚓爆汁":"Juicy Crunch","咔嚓爆甜汁! 🍓":"Sweet Juicy Crunch! 🍓","咔嚓碎脆皮爆出浓稠玉米奶浆，拖拽拉出香甜玉米奶丝！":"Crack the shell to burst rich corn cream, then drag to stretch sweet strands!","咔嚓脆铲小卷!":"Crisp curl shaved!","咔嚓裂脆壳! ✨":"Crisp shell cracked! ✨","咚!":"Thump!","咚! 捣裂花盘":"Thump! Flower crushed","咚—噗叽! Q弹~":"Thump—squish! Bouncy~","咚咔! 添上新木柴!":"Thud! Fresh firewood added!","咚嗒!":"Tok!","咸蛋流油!":"Oozy Salted Yolk!","哐当凹坑! 🥫":"Clang! Dented! 🥫","哑光香草冰淇淋膏！搓揉留指印，点下方自由加珠子亮粉":"Matte vanilla cream slime! Press fingerprints or add beads and glitter below","哗啦炸水花! 💧":"Big Water Splash! 💧","哗啦碎瓶! 🍾":"Shattered! 🍾","哧啦削一刀!":"Shaved a curl!","唰沙—细腻抹茶粉!":"Swish—fine matcha powder!","啊呜吃光! 🍡":"Nom, all gone! 🍡","啪!":"Snap!","啪! 碎粉飞扬":"Crack! Powder burst!","啪咚—脆竹!":"Crack—crisp bamboo!","啵! 挤出珠子!":"Pop! Bead out!","啵咔—掐去须根!":"Snip—roots trimmed!","啵嗒!":"Pop!","啵噗爆汁!":"Juicy pop!","嘎嘣! 完整大果仁!":"Crunch! Whole nut!","嘶啦——撕断! 🎫":"Riiip—torn! 🎫","嘶啦——撕爽了! 📦":"Riiip—so clean! 📦","嘶啦—撕净下豆筋!":"Ziiip—bottom string off!","嘶啦—撕掉上豆筋!":"Ziiip—top string off!","噗通! 双黄摊满瓷盘!":"Plop! Double yolk!","噗通! 蛋白丝滑摊开!":"Plop! Silky egg white!","噼啪脆响!":"Crisp crackle!","噼里啪啦! 爆满天火星!":"Crackle! Sparks flying!","嚓——卷木屑!":"Shhh—wood curls!","嚓——火柴点亮! 🔥":"Strike—match lit! 🔥","嚓沙—绵密山药泥!":"Scrape—silky yam purée!","四层彩虹动力沙，压出清晰剪切阶梯裂纹与流沙颗粒！":"4-layer rainbow kinetic sand—press crisp stepped cracks and flowing grains!","四键独立声学 · 多指并发":"4-Key Acoustics · Multi-Touch","固态铁镍内月核":"Solid Iron-Nickel Lunar Inner Core","固态铁镍内核":"Solid Iron-Nickel Inner Core","在手工竹筐里慢悠悠择菜：撕四季豆老筋掰段、逐片剥青菜、掐银豆芽！":"Prep veggies in a bamboo basket: string & snap green beans, peel cabbage leaves, trim sprouts!","在暖灯木屋旁静看雪花轻落，沉浸冬夜万籁俱寂的包裹感！":"Watch soft snow drift by a warm cabin—sink into peaceful winter stillness!","地壳与海洋":"Crust & Oceans","地表海洋与陆地":"Oceans & Land","声音":"Sound","复古白铁罐":"Vintage Tin Can","复古钨丝灯泡真空内爆「噗砰！」闪火花 + 冰雕玻璃瓶炸裂！":"Vintage bulb vacuum implosion with sparks + ice-carved bottle shatter!","外脆巧克力壳 + 蓬松气孔贝果芯！划过掰出不均匀层次断口，掉满脆屑！":"Crisp choco shell + airy bagel crumb! Swipe to snap flaky layers and crumbs!","多层掰块":"Layered Snap","多层脆紫洋葱":"Crisp Red Onion","多面祖母绿":"Faceted Emerald","大力晃动 6 颗红皮带银金串铃，满满清脆欢快叮铃铃！":"Shake 6 red-strap sleigh bells for bright, cheerful jingles!","大号粉色爱心防震气泡膜，每颗按爆都超厚实响亮！":"Jumbo pink heart bubble wrap—every pop is thick and loud!","天然矿石细粉 · 舀入矿粉堆，用水晶杵碾压推抹出丝绒细闪色粉":"Mineral pigments · Scoop powder and crush with a crystal pestle into velvety shimmer","太阳流心":"Sunny Yolk","头像":"Avatar","套上透明捏捏袋 · 沙沙脆响":"Clear Squishy Bag · Crisp Rustle","奶油杏子橘":"Creamy Apricot","奶油牛油果🥑":"Creamy Avocado 🥑","奶油膏拉丝混匀!":"Creamy swirl mixed!","奶油芭乐":"Guava","奶油芭乐拉丝捏":"Creamy Guava Squishy","奶霜云母白":"Mica Frost White","奶霜白桃 · 双股编织棉芯静谧柔光":"White Peach Cream · Braided cotton wick glow","奶香白糯":"Milky White Mochi","好运 +1":"Luck +1","如玉般细腻的宇治抹茶粉磨好啦！🍵✨":"Silky-smooth Uji matcha powder is ready! 🍵✨","嫩绿碾茶干叶 · 沙沙细磨翠绿茶粉":"Tender tencha leaves · Stone-ground into vibrant matcha","孔雀松石青":"Peacock Turquoise","孔雀石绿":"Malachite Green","宇治抹茶粉":"Uji Matcha","宋韵开片釉面 · 清润瓷鸣":"Song Crackle Glaze · Pure chime","完美椰子🥥":"Perfect Coconut 🥥","实木螺纹榫":"Threaded Wood Peg","小企鹅":"Little Penguin","小狐狸":"Little Fox","山药泥":"Yam Purée","左右划动摇响风铃与铜铃，也可开启手机摇晃实时感应！":"Swipe left/right to ring chimes & bells, or enable shake motion!","左右划过口红膏体或点「切一片」，看银刀丝滑切片与大理石蹭痕！":"Swipe across the lipstick or tap \"Slice\" for silky blade cuts and marble smears!","左右快速来回搓转木柄，听传统朱漆拨浪鼓清脆咚嗒！":"Twirl the handle back and forth for crisp red rattle-drum beats!","左右挥动弯月镰刀贴根横扫！割完点「浇水」一茬接一茬！":"Sweep the crescent sickle across the roots! Tap \"Water\" to regrow!","左右摇晃复古黄铜手铃，浑厚清亮金属共鸣！":"Shake the vintage brass bell side to side for rich metallic resonance!","巧克力脆贝果":"Choco Crunch Bagel","巨球 BOOM!! 🎈":"Mega BOOM!! 🎈","已关闭手机摇晃感应":"Shake sensor off","已切回单指模式 · 手机仍支持双指齐捏":"Single-finger mode · 2-finger pinch still works","已切换至「100T 压爆万物」· 5 款爆裂道具！":"Switched to \"100T Crusher\" · 5 burst items!","已切换至「经典嵌压底座」· 4 材质 + 8 款 3D 道具！":"Switched to \"Classic Press\" · 4 textures + 8 3D items!","已打匀":"Blended","已拆袋 · 支持双指/双手揉捏拉丝":"Unwrapped · 2-finger squish & stretch ready","已换上全新完整彩妆 ✨":"Fresh makeup palette ready ✨","已换上全新材质块 ✨":"Fresh block ready ✨","已暂停自然白噪音":"Ambient sound paused","已经掰成满屏酥脆小块啦！点「换新块」再来 🍪":"Snapped into crispy bites! Tap \"New Block\" to replay 🍪","帐篷外绵绵细雨沙沙声，帐内炭盆暖光微鸣超治愈":"Gentle rain pattering outside the tent, warm brazier humming inside","帐篷细雨 · 炭盆微鸣":"Tent Rain · Cozy Brazier","干枯玫瑰棕":"Dusty Rose Brown","干枯玫瑰豆沙":"Dusty Rose Mauve","干竹节与果木在粗陶炉里噼里啪啦脆响，暖意融融":"Dry bamboo and fruitwood crackling warmly in a clay stove","干脆石膏粉笔 · 咔嗒折断扬粉尘":"Crisp chalk · Snaps cleanly with a puff of dust","广告播放中 (5s)…":"Playing ad (5s)…","开":"ON","开关音效":"Toggle Sound","开窗直听夜雨 · 晚风清冽扑面":"Open Window Rain · Cool night breeze","弹弓打瓶子":"Bottle Slingshot","强粉噪":"Heavy Pink","当前设备不支持体感加速计，可直接滑动或点「摇晃冰杯」🥤":"Motion sensor unsupported—swipe or tap \"Shake Cup\" 🥤","彩沙倾泻! 🌈":"Sand cascade! 🌈","彩沙罐":"Color Sand Jar","彩虹彩沙罐":"Rainbow Sand Jar","彩虹混搭":"Rainbow Mix","彩虹珍珠糖珠":"Rainbow Pearl Beads","彩虹肥皂🧼":"Rainbow Soap 🧼","彻底揉碎混匀!":"Squished & mixed!","待调色":"Unmixed","微醺桑葚紫":"Mulberry Wine","微醺蜜桃粉":"Blush Peach","心安 +1":"Calm +1","想加什么新玩具或手感改进…":"Suggest a new toy or tweak…","我的可用积分":"My Gems","手作凹凸蜡壳咸鸭蛋！捏碎蜡皮爆出浓稠红心咸蛋油并可拉丝！":"Textured wax-shell salted egg! Crush to burst rich red yolk oil & stretch!","手作流油咸鸭蛋":"Crafted Molten Salted Egg","手作芋泥奶酪脆球":"Taro Cheese Crisp Ball","手工削尖! 🔪":"Hand-carved! 🔪","手工锤纹金铜 · 颂钵余韵":"Hammered Bronze · Singing bowl","手指用力按压留下深深凹陷指印，看松软面包慢慢鼓起回弹！":"Press deep fingerprints in and watch the soft bread slowly puff back up!","手机摇晃感应需 HTTPS 网址（局域网 HTTP 被浏览器限制），也可直接左右甩滑冰杯哦！":"Shake sensor needs HTTPS—you can also swipe the ice cup side to side!","手绘吉卜力花海 · 鸟鸣蝴蝶翩跹":"Ghibli Meadow · Birdsong & butterflies","打中锡罐发出清脆金属「哐当！」凹坑弹飞，换重钢珠击飞更远！":"Clang! Dent and launch tin cans—switch to steel balls for bigger hits!","打碎彩沙罐、水宝宝罐与蓝莓汽水瓶，看不同填充物倾泻四溅！":"Smash sand jars, Orbeez jars, and blueberry soda bottles to spill their fills!","把新鲜水果串拖进铜锅裹满琥珀糖浆，凝成脆壳后咔嚓咬碎！":"Dip the fruit skewer into warm amber syrup, let it harden, then crunch!","投票 +5💎（每日限 2 次）· 写心愿立得":"Vote +5💎 (2/day) · Submit wish for bonus","投递 +20💎":"Submit +20💎","抹茶细粉":"Matcha Powder","拉丝红糖烤年糕":"Stretchy Brown Sugar Mochi","拉丝钢骰子":"Brushed Steel Die","拖火柴点亮烛芯 🕯️":"Drag match to light wick 🕯️","拖签入锅蘸满琥珀糖衣":"Dip skewer in amber syrup","拟真史莱姆":"Realistic Slime","拨火爆星!":"Sparks flying!","持续施压至 42T，看透明水晶球内部裂纹蔓延后剧烈炸碎！":"Hold pressure to 42T—watch internal cracks spread until the crystal shatters!","指尖划过爆珠（支持双手），或长按「压板」一压一放":"Swipe bubbles to pop (multi-touch), or hold \"Press\" to squish & release","指尖划过连串啪啪按爆（支持双手），或点「拧麻花」狂爆一排！":"Swipe across to rapid-pop (multi-touch), or tap \"Twist\" for a combo!","指尖轻划花海掀动阵阵微风，听清脆林间鸟鸣、看蝴蝶翩翩起舞！":"Brush through wildflowers to stir a breeze, hear birdsong, and watch butterflies!","按住中段往下掰弯或轻点折断，听干脆粉笔灰与枯枝咔嚓脆裂！":"Hold & bend the middle or tap to snap—hear crisp chalk and dry twigs crack!","按住任意白色橘络往外拉扯撕掉，把整颗橘子剥得晶莹剔透！":"Grab any white pith strand and peel it off until the tangerine shines clean!","按住压下 12.5T 重型压板，听金属铝罐褶皱压扁与汽水喷沫！":"Hold to lower the 12.5T press—hear the aluminum can crumple and fizz!","按住底部翘起的胶带头往上稳稳撕开，听透明封箱胶带滋啦撕离！":"Grab the lifted tape tab and pull up steadily for crisp packing-tape rip!","按住往任意方向大幅拉扯！拉出超真实芝士年糕拉丝，也能揉成褶皱年糕团！":"Pull in any direction for ultra-stretchy cheese mochi, or knead into a ball!","按住打蛋":"Hold to Crack","按住花椒木杵沿陶棱画圈研磨，捣出浓郁细膏！":"Hold the wooden pestle and grind in circles along the ridges into rich paste!","按住食材在瓷齿上来回摩擦，擦出丝滑细腻泥/粉！":"Rub back and forth on the ceramic grater for silky purée or powder!","按碎芝麻脆皮爆出滚烫金沙流心，拉丝揉团超解压！":"Crush the sesame crust to burst molten salted-egg yolk and stretch!","挤入膏体":"Squeeze Paste","捏捏达人":"PopBurst Player","捏爆 8 颗脆皮青提，翠绿青提果胶满袋爆流拉丝！":"Pop 8 crisp green grapes to flood the bag with stretchy emerald jelly!","捏碎冰糖雪霜脆壳飞溅冰晶碎屑，拉出浓稠酸甜红山楂糖丝！":"Crack the frosted sugar shell to scatter ice shards & stretch tangy hawthorn syrup!","捏碎霜白糖晶外壳触发冰晶裂纹与钻石星芒，拉出清透晶冻拉丝！":"Crush the sugar-crystal shell for icy cracks, sparkles, and clear jelly pulls!","换上一颗带满白丝的新橘子 🍊":"Fresh pithy tangerine ready 🍊","捣碎出汁!":"Crushed & juicy!","掐珍珠爆":"Pop Pearls","推荐":"Featured","掰粉笔 & 树枝":"Chalk & Twigs","揉成褶皱年糕团!":"Kneaded mochi ball!","揉碎出馅!":"Filling burst!","揉碎混合爆浆!":"Burst & blended!","搅动或摇晃冰杯里 26 颗晶莹冰块，听超清凉叮叮当当碰杯声！":"Swirl or shake 26 crystal ice cubes for crisp, refreshing clinks!","搜索史莱姆、下雨、木鱼…":"Search slime, rain, woodblock…","摇动卷笔刀曲柄（或长按画布）削短铅笔，听木屑沙沙声！":"Turn the crank (or hold screen) to sharpen and hear crisp wood shavings!","摇动复古卷笔刀或切小刀手削，听雪松木屑沙沙卷落！":"Crank the vintage sharpener or carve by hand as cedar curls fall!","摘下一瓣 🌸":"Plucked a petal 🌸","摘下层层波浪边牡丹花瓣，再用石杵捣出粉香花露！":"Pluck ruffled peony petals, then crush them with a stone pestle into nectar!","撕净!":"Peeled clean!","收藏此玩具":"Favorite","收进果仁碗! 😋":"Into the nut bowl! 😋","敲击晶莹 3D 大蓝冰！敲出锐利晶裂并彻底击碎，取出冰封璀璨宝藏！":"Tap the giant 3D blue ice block! Crack and shatter it to free the gem inside!","敲碎冰块":"Ice Shatter","整块全景玻璃支持一键或上下滑动开关窗，感受隔窗暖意与开窗极地寒风！":"Slide up/down or tap to open the panoramic window—feel cozy warmth vs. arctic wind!","整块小面包被压扁啦，看着它慢慢松软鼓起 🥐":"Squished flat—watch the soft loaf slowly puff back up 🥐","整块霜花玻璃隔寒 · 室内暖灯听暴雪":"Frosted Window · Cozy glow & blizzard","整张泡泡纸全按爆啦！换上全新一张 ✨":"All bubbles popped! Fresh sheet ready ✨","整扇玻璃已上推 · 极地狂风扑面而来":"Window open · Arctic gale rushing in","整板按凹啦！正在翻面复原 ✨":"All popped! Flipping board ✨","整片冰湖踩碎啦！已重新结冰 ❄️":"All ice shattered! Refrozen ❄️","整颗橘子一颗白丝都不剩！强迫症极度舒适 🍊✨":"Zero white pith left! Pure satisfaction 🍊✨","斜切":"Diagonal","斜尖丝滑切下! 💄":"Silky slant slice! 💄","斜长岩月壳":"Anorthosite Crust","新鲜冰镇翡翠海葡萄上盘啦 🌿":"Fresh chilled sea grapes plated 🌿","无限泡泡纸":"Infinite Bubble Wrap","日落焦糖橙":"Sunset Caramel","星夜极光暖屋 · 雪花轻飘极静助眠":"Aurora Cabin · Quiet snow for deep sleep","星夜鸢尾蓝":"Starry Iris Blue","星空头等舱登机牌":"Starlight First-Class Pass","星空蓝彩铅":"Starry Blue Pencil","晒干竹节 · 中空清冽啪咚脆断":"Dry Bamboo · Hollow crisp snap","晚霞海滩潮汐 · 海浪与声景同频呼吸":"Sunset Tide · Waves breathing in sync","晴空冰川蓝":"Glacier Sky Blue","晶莹无丝 · 极度舒适! 🍊✨":"Spotless & pith-free! 🍊✨","暴富 +1":"Wealth +1","曜石暗墨黑":"Obsidian Ink","更多工具":"More Tools","更多工具（道具/海报/立体声）":"More Tools","月表风化层与月海":"Regolith & Maria","未授予运动与方向权限，可在 Safari 设置中开启或点按钮摇冰":"Motion access denied—enable in Safari Settings or tap to shake","未授予运动传感器权限，划动屏幕同样可摇响 🔔":"Motion sensor denied—swipe screen to ring 🔔","朱砂矿红":"Cinnabar Red","杯子装满果块啦，按住「按住榨汁」开榨吧 ⚡":"Cup is full—hold \"Blend\" to juice! ⚡","松脂噼啪 · 森林篝火":"Resin Crackle · Forest Bonfire","松软凹陷~":"Soft squish~","极光紫":"Aurora Violet","极地蓝钻":"Arctic Blue Diamond","果胶拉丝!":"Jelly stretch!","柑橘喷雾!":"Citrus mist!","柑橘爆汁":"Citrus Burst","柴犬":"Shiba Inu","树莓玫瑰红":"Raspberry Rose","格纹预切香皂：向右推刀或点「铲一卷」，哗啦铲落一连串迷你螺旋小皂卷！":"Scored soap grid: slide right or tap \"Carve\" to shave spiral soap curls!","棘轮旋钮":"Ratchet Dial","森林抹茶青":"Forest Matcha","榨出浓汁!":"Freshly blended!","横切":"Horizontal","横切、竖切、井字切大西瓜！沙沙脆裂瓜瓤 + 清透红汁与黑籽":"Slice across, down, or grid-cut the melon! Crisp flesh, red juice & black seeds","樱桃红":"Cherry Red","樱花和纸胶带":"Sakura Washi Tape","樱花奶霜粉":"Sakura Cream Pink","樱花粉彩铅":"Sakura Pink Pencil","橘汁四溅!":"Citrus splash!","橘猫":"Tabby Cat","橡木深响 · 温暖壁炉":"Oak Crackles · Cozy Hearth","正宫丝绒红":"Velvet Crimson","气球爆啦！滑动戳爆满屏水宝宝 ✨":"Popped! Swipe to pop the Orbeez ✨","气球爆裂":"Balloon Pop","水宝宝塞得满满当当撑爆啦!! 💥":"Stuffed to the brim—BOOM!! 💥","水宝宝满罐":"Orbeez Jar","水宝宝漫飞! 🫧":"Orbeez everywhere! 🫧","水彩晕染中…":"Blending watercolor…","水晶玻璃果🔮":"Crystal Jelly Fruit 🔮","水晶研磨杵":"Crystal Pestle","水晶蜜桃🍑":"Crystal Peach 🍑","沉浸强":"Deep Immersion","沙沙—磨出黑芝麻油!":"Grind—rich sesame oil!","沙沙一刀到底!":"Crisp slice through!","沙沙卷出大皂卷!":"Smooth soap curls!","沙沙脆爆!":"Crisp sand pop!","沙沙落块!":"Crisp cubes drop!","油润浓香的石磨黑芝麻糊磨成啦！🌰✨":"Rich, glossy stone-ground black sesame paste is ready! 🌰✨","治愈调色盘":"Cozy Palette","沾入水彩":"Dip Watercolor","沿打孔虚线从上往下稳稳划过，听棉质厚票根逐孔嘶啦撕断！":"Swipe steadily down the perforated line to rip thick cotton ticket stubs!","流心脆皮蛋黄酥":"Crisp Molten Yolk Pastry","流心荷包蛋":"Fried Egg","流心蛋黄酥":"Yolk Pastry","流油咸鸭蛋":"Salted Egg","浓缩细粉":"Rich Pigment","浓郁草莓冰淇淋膏！绵密搓揉，点下方自由加草莓珠与亮粉":"Rich strawberry ice-cream slime! Knead & tap below to add beads & glitter","浓郁草莓膏!":"Rich strawberry slime!","海盐蓝莓珍珠":"Sea Salt Blueberry Pearls","海盐薄荷蓝":"Sea Salt Mint","海盐黄油奶":"Salted Buttercream","海盐鼠尾草 · 雪松竹片芯清脆火星":"Sea Salt & Sage · Wood-wick crackle","海葡萄":"Sea Grapes","液态熔铁外月核":"Liquid Iron Lunar Outer Core","液态熔铁外核":"Liquid Iron Outer Core","清澈林间溪流 · 点溪面投石溅水花":"Forest Brook · Tap stream to toss pebbles","清空搜索":"Clear Search","渐成软糯团":"Forming soft mochi","温柔雨滴落木声 · 丝滑微段落":"Soft Rain on Wood · Gentle patter","温润 8.2T 金黄蜂蜡，缓慢压入看边缘挤出卷曲光滑金蜡卷！":"Warm 8.2T golden beeswax—press slowly as smooth curls squeeze out!","温润木腔共振 · 经典浑厚":"Warm Wood Resonance · Classic deep tone","滋啦! 一条削完!":"Zzzip! Line shaved!","滑动拨动松木炭火，听松脂噼啪爆响与森林柴火燃烧声":"Swipe to stir pine embers and hear resin crackle in the forest fire","满缸水宝宝全爆! 🫧":"All Orbeez popped! 🫧","激励视频广告位":"Rewarded Video Ad","灯泡内爆! ⚡":"Bulb implosion! ⚡","炉火噼啪听火":"Crackling Hearth","炫彩":"Prismatic","点上方奶油膏体挤色，用不锈钢刮刀来回推抹拉丝混匀！":"Tap creams above to squeeze, then swirl & blend with the palette knife!","点上方矿石粉堆撒粉，用水晶研磨杵打圈压碎融合出丝绒新色！":"Tap mineral powders above, then grind in circles into a velvety new shade!","点上方色格挤/沾水彩，在白瓷盘中央画圈晕染混色！":"Tap colors above to dab watercolor, then swirl to blend on the porcelain dish!","点上方色碗沾色 · 在调色盆内画圈晕染混匀":"Tap bowls above to pick pigment · Swirl inside the basin to blend","点下方投水果和冰块进玻璃杯，长按「按住榨汁」高速破壁！":"Tap below to drop fruit & ice into the cup, then hold \"Blend\"!","点击复制我的 ID":"Tap to copy my ID","点击查看个人信息与好友":"Profile & Stats","点击水果咔嚓咬碎爆汁":"Tap fruit for a crispy bite!","点色格挤色开始调色":"Tap a swatch to start mixing","烟雾珍珠灰":"Smoky Pearl Gray","烦恼 -1":"Stress -1","热乎麻糍打到 100% Q 弹拉丝啦！往上拖拽还能拉丝 🍡✨":"Warm mochi reached 100% bounce! Drag upward to stretch 🍡✨","焦糖棕":"Caramel Brown","焦糖蜜橘":"Caramel Tangerine","焦脆波浪蛋边 + 薄蜡壳！戳破流心蛋黄爆出金黄蛋液并拉丝！":"Crispy lacy edges + thin wax shell! Poke to burst & stretch golden yolk!","焦虑 -1":"Anxiety -1","熊猫":"Panda","爆":"Pop","爆汁大草莓：浓郁草莓红酱飞溅 + 细小金黄草莓籽与果肉碎！":"Juicy Jumbo Strawberry: rich berry jam splash + golden seeds & pulp!","爆汁巨峰葡萄🍇":"Juicy Kyoho Grape 🍇","爆汁砂糖橘":"Juicy Tangerine","爆汁草莓🍓":"Juicy Strawberry 🍓","爆汁青提":"Green Grape","爆浆啦!":"Filling burst!","爆浆焦边荷包蛋":"Crispy-Edge Runny Egg","爆浆糯玉米":"Sweet Corn","爆浆糯玉米脆捏":"Corn Burst Squishy","爆浆脆皮蓝莓":"Crisp-Shell Blueberry","爆浆蓝莓":"Blueberry","爆瓶泼汁! 🍇":"Bottle smashed! 🍇","爽":"Bliss","爽感爆爆屋":"PopBurst ASMR","爽感爆爆屋 · 个人头像":"PopBurst ASMR · Avatar","爽感爆爆屋 · 免费畅玩赞助":"PopBurst ASMR · Free Play Boost","爽感爆爆屋 · 解压玩具 · 沉浸ASMR":"PopBurst ASMR · Fidget Toys · Immersive ASMR","牛皮纸宽胶带":"Kraft Packing Tape","狂捏狂揉爆出超量紫蓝莓果酱！往外拉扯出粘稠果酱拉丝！":"Squish hard to burst rich purple blueberry jam and stretch thick ribbons!","玄武岩岩石月幔":"Basaltic Mantle","玉米奶浆!":"Sweet corn cream!","玩家许愿箱与反馈":"Wish Box & Feedback","玫瑰金":"Rose Gold","环海观光列车票":"Coastal Scenic Train Ticket","珊瑚玫瑰":"Coral Rose","珍珠云母":"Pearl Mica","珍珠啵噗!":"Pearl pop!","珠子全揉回膏体啦!":"Beads kneaded back in!","琉璃玻璃💎":"Crystal Glass 💎","琥珀玻璃瓶":"Amber Glass Bottle","琥珀雪松 · 宽竹片芯噼里啪啦爆火星":"Amber & Cedar · Crackling wide wick","甜脆红胡萝卜":"Crisp Sweet Carrot","用金属小刮刀直接划过眼影粉饼，刮出满盘珠光彩妆细粉！":"Scrape the metal spatula across eyeshadow pans for a tray of shimmer dust!","田园切菜&择菜":"Garden Veggie Prep","由外向内逐片脆剥圆润菜叶，露嫩菜心":"Peel crisp cabbage leaves layer by layer to reveal the tender heart","画圈摇动黄铜曲柄（或按住按钮），咔嚓磨出满瓶细粉！":"Crank the brass handle in circles (or hold button) to grind a full jar!","疾敲":"Rapid","白巧豆与抹茶珠":"White Choco & Matcha Pearls","白瓷奶壶":"Porcelain Jug","白瓷盘湿画晕染 · 轻触色格沾色，指尖画圈调出通透渐变色":"Porcelain Wet Wash · Tap colors & swirl translucent gradients","盲盒动物🐾":"Mystery Pet 🐾","看广告或分享好友，立即补充畅玩积分！":"Watch a quick video or claim daily check-in for free gems!","真实哑光软硅胶按按乐！一排排按凹超解压，按满自动翻面":"Matte soft-silicone Pop It! Pop rows cleanly—auto-flips when full","真橘络 + 微泡糖蜡壳！捏爆饱满橘瓣爆出清透酸甜橘汁！":"Real pith + bubbly wax shell! Squish plump segments for tangy citrus burst!","矿石细粉融合!":"Mineral powders blended!","硬脆冰晶霜壳代表：响亮咔嚓碎壳，内馅绵实奶油不稀烂！":"Crisp frost-shell classic: loud crunch outside, thick creamy filling inside!","硬脆霜壳":"Crisp Frost","碎冰落水!":"Ice splash!","禅定":"Zen","禅意手作木鱼":"Zen Woodblock","积分不足 💎":"Not Enough Gems 💎","移动双齿银叉对准盘中青豆，一颗颗笔直夹串进叉槽里！":"Line up the two-prong silver fork to skewer green peas one by one!","稳":"Steady","空玻璃瓶":"Empty Glass Bottle","立体声":"Stereo","立即打卡":"Check In","竖切":"Vertical","竹节脆爆 · 围炉煮茶":"Bamboo Hearth · Cozy Tea","粉噪音":"Pink Noise","粉噪音助眠 · 微光炭床":"Sleep Pink Noise · Glowing Embers","粉嫩奶油软糯拉丝：大幅拉出奶霜拉丝，或揉搓成 Q 弹立体软团！":"Soft pink cream stretch: pull long ribbons or knead into a bouncy ball!","粉碎彩虹粉云! 🌈":"Rainbow dust cloud! 🌈","精准掐去弯曲须根，择出一筐翡翠银芽":"Snip curved root tips to fill a basket of crisp silver sprouts","精密六角螺母":"Precision Hex Nut","糖心橘":"Tangerine","糖霜脆皮砂糖橘":"Frosted Sugar Tangerine","糯叽叽拉丝!":"Stretchy mochi!","紫晶矿粉":"Amethyst Powder","紫浆爆棚":"Berry Burst","紫黑花糯":"Purple Sweet Corn","红山楂":"Hawthorn","红心流油":"Molten Red Yolk","红心火龙果":"Red Dragon Fruit","红浆黑籽!":"Juicy red pulp!","红糖烤年糕":"Baked Brown Sugar Mochi","红酒软木塞":"Wine Cork","红锡罐":"Red Tin Can","红陶花瓶":"Terracotta Vase","红陶花瓶、青瓷茶杯与白瓷奶壶，体验干脆厚实的陶瓷爆裂声！":"Terracotta vase, celadon cup & porcelain pitcher—crisp, deep ceramic shatters!","纯净冰淇淋膏 · 点下方加珠子/亮粉":"Pure ice cream base · Tap below to add beads/glitter","纯净粉噪音包裹微光炭床，护眼静心助眠模式":"Pure pink noise over glowing embers—eye-friendly sleep mode","纯柴火":"Firewood Only","细切":"Fine","经典 2B 黄杆":"Classic 2B","绵密丝滑的雪白山药泥磨好啦！🥔✨":"Silky snow-white grated yam is ready! 🥔✨","绵密奶油牛油果：不出稀水，切出丝滑奶绿果泥抹痕与软碎块！":"Creamy avocado: zero juice, slice smooth green spreads & soft chunks!","绵密沙感压平！":"Smooth kinetic sand press!","绵密海盐膏!":"Whipped sea salt cream!","绵密芋泥":"Creamy Taro","绵密芋泥!":"Creamy taro!","绵密金黄蛋液打好啦! 🥢✨":"Fluffy golden egg mix is ready! 🥢✨","网红新款":"Trending","美食解压工坊":"Food ASMR Studio","群青矿蓝":"Ultramarine","翠绿汽水瓶":"Green Soda Bottle","翠绿汽水瓶、琥珀瓶与透明梅森空罐，听最清脆响亮的碎玻璃瀑布！":"Green soda bottles, amber bottles & mason jars—hear a crisp glass cascade!","翡翠松绿":"Emerald Pine","翡翠猕猴桃🥝":"Emerald Kiwi 🥝","老橡木在红砖壁炉里缓慢燃烧，厚实低沉木裂声最催眠":"Aged oak slowly burning in a brick hearth—deep, soothing wood crackles","耳机立体声":"3D Stereo Audio","脆":"Crisp","脆壳与立体摇铃":"Crisp Shells & 3D Bells","脆嫩青黄瓜":"Crisp Cucumber","脆皮巧克力贝果":"Choco-Crust Bagel","脆皮捏捏":"Crispy Squishy","脆皮爆汁青提":"Juicy Crisp Grape","脆青提":"Green Grape","自然树皮老枝 · 嘎吱弯折脆裂木丝":"Natural bark twig · Bend & snap with crisp wood fibers","自然白噪音窗景":"Nature Window Ambience","舀入矿粉":"Add Pigment","舒缓":"Gentle","芋泥奶酪球":"Taro Ball","花生黄豆粉":"Peanut & Kinako","苏打锡罐":"Soda Can","草莓爆珠与奶珍珠":"Strawberry Boba & Pearls","草莓爆酱!":"Strawberry burst!","莓果粉":"Berry Pink","莫兰迪暖灰":"Morandi Gray","莫奈深海蓝":"Monet Deep Blue","落日橘":"Sunset Orange","落日音乐节通票":"Sunset Fest Pass","葡萄紫":"Grape Purple","葵花盘捣碎爆金粉! 🌻":"Sunflower crushed into golden dust! 🌻","蒸糯米初捣":"Fresh Steamed Rice","蓝莓汽水瓶":"Blueberry Bottle","蔚海钴蓝":"Cobalt Blue","薄片 2mm":"Thin 2mm","薄蜡壳一捏咔嚓起皮，内藏 Q 弹黑糖珍珠颗粒沙沙捏爆 + 焦糖拉丝！":"Crack the thin wax shell and squish chewy brown-sugar boba pearls!","薰衣草雾紫":"Lavender Mist","藤黄暖阳":"Gamboge Sun","蛋黄流心!":"Runny yolk burst!","蜂蜜小面包":"Brioche","蜂蜜黄油小面包":"Honey Butter Bun","蜜桃乌龙裸粉":"Peach Oolong Nude","蜜汁拉丝!":"Honey stretch!","蝉翼 0.8mm":"Paper-Thin 0.8mm","蝉翼极细":"Ultra-Fine","裹满霜白冰糖结晶的手作山茶花！捏碎冰晶壳爆出晶莹玫瑰花蜜！":"Sugar-frosted camellia! Crunch the icy shell to burst shimmering rose nectar!","观看完即可领取奖励":"Watch full ad to claim reward","解压值":"Relax Pts","解压玩具 · 沉浸ASMR":"Fidget Toys · Immersive ASMR","解锁限定玩具":"Unlock Limited Toy","许愿反馈":"Wishlist & Feedback","请直接在屏幕左右划动摇响铃铛 🔔":"Swipe left or right on screen to ring the bell 🔔","调色盘已擦净，点上方色格自由调色 🎨":"Palette cleaned! Tap swatches above to mix freely 🎨","貂毛水彩笔":"Sable Brush","赛博解压":"Cyber Zen","超薄":"Ultra-Thin","超长拉丝":"Mega Stretch","距下一级还差 150":"150 to next level","跟着潮起潮落放慢呼吸，也可轻划呼唤一朵温柔海浪！":"Breathe with the gentle tide, or swipe to summon a soft wave!","软糯拉丝":"Chewy Stretch","轻划或吹风摇动樱花彩绘玻璃风铃，听清透泛音叮铃！":"Swipe or blow to sway the sakura glass wind chime for crystal tones!","轻划拂动珍珠母贝与扇贝风铃，海风般清脆细碎珠贝碰撞！":"Swipe the mother-of-pearl shell chime for breezy coastal clinks!","轻划摇晃手作天然果壳串，听 18 颗干果壳碰撞如雨声瀑布般治愈！":"Swipe the 18-pod nut rattle for a soothing rain-like cascade!","轻拨红结招财金铃铛，清脆高音叮当响不停！":"Tap the lucky red-knot golden bell for bright, cheerful chimes!","轻柔":"Soft","轻点冰湖薄冰面，一片片冰片咔嚓裂开沉入冰湖！":"Tap the thin lake ice to crack and sink crisp ice shards!","轻点或划过饼干「咔嚓」掰出不均匀锯齿断口！可反复掰碎并拖拽每块饼干！":"Tap or swipe to snap jagged cookie chunks! Keep breaking & dragging pieces!","轻点木鱼静心听音，切换 6 种真实手作材质或开启自动助眠连敲":"Tap the wooden fish to calm your mind—6 materials or auto sleep beat","轻点透亮溪面投石溅水，聆听清脆潺潺流水与石间水泡声！":"Tap the clear stream to skip pebbles and hear gentle splashes & bubbles!","输入你的昵称…":"Enter nickname...","输入好友 ID 或昵称添加…":"Enter friend ID or name…","返回玩具柜":"Back to Toys","连点或下滑挥动木槌重砸蒸糯米，捣出 100% 软糯拉丝麻糍！":"Tap or swipe down to pound steamed rice into 100% stretchy mochi!","连点蛋壳往碗沿咔嗒磕裂，滑出 Q 弹饱满金黄蛋黄！":"Tap the egg against the rim to crack and slide out a plump golden yolk!","适中":"Medium","选颜色点击「加珠」往气球里自由加满混色水宝宝，再一针扎爆！":"Pick colors, tap 'Add Beads' to fill the balloon with Orbeez, then pop it!","透明封箱胶带":"Clear Packing Tape","透明空玻璃罐":"Clear Glass Jar","通透莹润玉质 · 玉磐清音":"Lustrous Jade · Pure chime tone","道具与积分":"Items & Gems","部分熔融下月幔":"Partial-Melt Mantle","酥脆曲奇饼干":"Crunchy Cookie","醇香黑芝麻":"Roasted Black Sesame","重型压头压入透明水宝宝缸，54 颗宝石水宝宝连环爆浆！":"Heavy press crushes into the jar—54 jewel water beads pop in a chain!","金沙流心":"Salted Egg Lava","金沙流心!":"Salted egg lava!","金缮哑光禅石 · 低沉助眠":"Kintsugi Zen Stone · Deep tone","金黄甜玉米":"Sweet Golden Corn","钛白奶霜":"Titanium Cream","钢丝清脆双咔哒 · 利落机械感":"Crisp dual-click wire · Snappy tactile feel","钢珠击飞! 🥫":"Steel ball launch! 🥫","钨丝灯泡":"Filament Bulb","铅笔削成超迷你短头啦！点「拔出换新笔」继续削 ✏️":"Pencil sharpened to a stub! Tap 'New Pencil' to keep going ✏️","铅笔手削成迷你手工笔头啦！点「换新笔」继续削 ✏️":"Hand-carved to a tiny stub! Tap 'New Pencil' to continue ✏️","铝罐压成薄饼! 💥":"Can crushed flat! 💥","铸铁连杆重敲 · 末键回车叮铃":"Heavy cast-iron strike · Ding on return","锻造红铜铆钉":"Forged Copper Rivet","镜面轴承钢珠":"Chrome Steel Ball","长按或连点干果蓄力，听硬壳「嘎嘣！」爆裂露出完整果仁！":"Hold or tap to build pressure—CRACK open the shell for a whole kernel!","闷厚石子麻将音 · 磁铁脆吸":"Thick mahjong-tile thock · Magnetic snap","陶瓷炸裂! 🏺":"Ceramic shatter! 🏺","陶瓷齿擦鲜山药 · 绵密雪白拉丝山药泥":"Ceramic grater on fresh yam · Silky snow-white puree","雄黄暖金":"Warm Realgar Gold","霓虹灯泡":"Neon Bulb","青提爆汁!":"Juicy grape burst!","青提绿":"Grape Green","青瓷茶杯":"Celadon Teacup","静音":"Mute","顺木纹向右滑动或点击铅笔，用美工小刀削出略带不规则棱面的手工笔尖！":"Swipe right with the grain or tap to whittle a faceted pencil tip!","顺着果蔬向下滑动，用 3D 不锈钢刨刀削出超长卷皮！":"Swipe down along the produce with the 3D peeler for long curling peels!","顺着玉米排滑动或点按，一颗颗啵嗒剥下饱满玉米粒！":"Swipe or tap along the rows to pop off plump corn kernels one by one!","香槟闪":"Champagne Sparkle","香气扑鼻的手磨浓缩咖啡粉完工！☕✨":"Fresh, aromatic hand-ground espresso is ready! ☕✨","香芋丁香":"Taro Lilac","香芋奶昔紫":"Taro Shake Purple","香芋牛奶雪花冰淇淋膏！点「🫧 加珠子」倒入马卡龙脆珠":"Taro milk snow cream! Tap '🫧 Add Beads' for macaron crunch pearls","马卡龙粉笔 · 缤纷彩灰脆爆":"Macaron Chalk · Colorful dusty crunches","马卡龙脆雪珠":"Macaron Crunch Beads","高温岩石地幔":"Hot Rocky Mantle","高透光学石英 · 灵动水晶音":"Optical Quartz · Bright crystal chime","高阻 18.5T 实木底座，把镜面钢珠/金属道具严丝合缝压入木块！":"18.5T hydraulic press—sink steel balls & metal parts flush into hardwood!","鲜花碾碎":"Flower Crush","鲜草莓":"Strawberry","鸢尾紫罗":"Iris Violet","黄油巧克力曲奇":"Choco Butter Cookie","黄油柠檬":"Lemon Butter","黄铜机械钥匙":"Brass Key","黑糖珍珠奶茶":"Boba Tea","黑糖珍珠奶茶脆捏":"Boba Milk Tea Squishy","黑芝麻糊":"Black Sesame Paste","鼠尾薄荷":"Sage Mint","，呼声最高优先上新":", top-voted items launch first","呼声最高优先上新":"top-voted items launch first","，足够再畅玩 3~6 局！`, `Earn":", enough for 3-6 more rounds!`, `Earn","足够再畅玩 3~6 局！`, `Earn":"enough for 3-6 more rounds!`, `Earn","；限定玩具可看 1 次广告或直接用积分永久解锁。', '💡 Entry cost: Classic toys":"; limited toys unlock permanently with 1 ad or gems.', '💡 Entry cost: Classic toys","限定玩具可看 1 次广告或直接用积分永久解锁。', '💡 Entry cost: Classic toys":"limited toys unlock permanently with 1 ad or gems.', '💡 Entry cost: Classic toys","🀄 麻将石子轴":"🀄 Mahjong Switches","麻将石子轴":"Mahjong Switches","🌈 动力沙":"🌈 Kinetic Sand","动力沙":"Kinetic Sand","🌈 填充玻璃罐":"🌈 Glass Jar Fill","填充玻璃罐":"Glass Jar Fill","🌈 彩粉笔束":"🌈 Rainbow Chalks","彩粉笔束":"Rainbow Chalks","🌈 彩虹千层皂":"🌈 Rainbow Soap","彩虹千层皂":"Rainbow Soap","🌈 彩虹硅胶按盘":"🌈 Rainbow Pop It","彩虹硅胶按盘":"Rainbow Pop It","🌊 一朵满载白沫的温柔海浪缓缓卷上细沙…":"🌊 A gentle foamy wave rolls softly onto the sand…","一朵满载白沫的温柔海浪缓缓卷上细沙…":"A gentle foamy wave rolls softly onto the sand…","🌊 海岸海浪":"🌊 Ocean Waves","海岸海浪":"Ocean Waves","🌊 涌起大浪":"🌊 Big Wave","涌起大浪":"Big Wave","🌍 切地球":"🌍 Slice Earth","切地球":"Slice Earth","🌕 切月球":"🌕 Slice Moon","切月球":"Slice Moon","🌙 已开启「强粉噪」：浓郁沉浸粉噪音包裹，更易入睡专注":"🌙 Deep Pink Noise ON: Rich immersive blanket for sleep & focus","已开启「强粉噪」：浓郁沉浸粉噪音包裹，更易入睡专注":"Deep Pink Noise ON: Rich immersive blanket for sleep & focus","🌧️ 浇水催生":"🌧️ Water","浇水催生":"Water","🌧️ 窗外下雨":"🌧️ Rainy Window","窗外下雨":"Rainy Window","🌧️ 雨夜炭火":"🌧️ Rainy Hearth","雨夜炭火":"Rainy Hearth","🌧️ 雨滴茶轴":"🌧️ Raindrop Switches","雨滴茶轴":"Raindrop Switches","🌨️ 一股极地阵风裹着大雪呼啸掠过木屋…":"🌨️ An arctic gust sweeps heavy snow past the cabin…","一股极地阵风裹着大雪呼啸掠过木屋…":"An arctic gust sweeps heavy snow past the cabin…","🌨️ 极地暴雪":"🌨️ Arctic Blizzard","极地暴雪":"Arctic Blizzard","🌬️ 已上推整块全景玻璃窗，凛冽极地暴风雪扑面而来！":"🌬️ Panoramic window opened—crisp arctic blizzard rushes in!","已上推整块全景玻璃窗，凛冽极地暴风雪扑面而来！":"Panoramic window opened—crisp arctic blizzard rushes in!","🌬️ 已推开木窗，清冽夜雨与晚风扑面而来～":"🌬️ Wooden window opened—cool night rain & breeze drift in~","已推开木窗，清冽夜雨与晚风扑面而来～":"Wooden window opened—cool night rain & breeze drift in~","🌬️ 暖焰轻摆":"🌬️ Gentle Flame","暖焰轻摆":"Gentle Flame","🌰 果壳摇铃":"🌰 Nut Rattle","果壳摇铃":"Nut Rattle","🌰 炒香黑芝麻":"🌰 Roasted Sesame","炒香黑芝麻":"Roasted Sesame","🌰 糖炒板栗":"🌰 Roasted Chestnut","糖炒板栗":"Roasted Chestnut","🌰 纸皮核桃":"🌰 Paper Walnut","纸皮核桃":"Paper Walnut","🌰 黑芝麻":"🌰 Black Sesame","黑芝麻":"Black Sesame","🌱 10 根晶莹银芽择净啦！再抓一把继续掐～":"🌱 10 crisp bean sprouts trimmed! Grab another handful~","10 根晶莹银芽择净啦！再抓一把继续掐～":"10 crisp bean sprouts trimmed! Grab another handful~","🌱 按住掐芽":"🌱 Hold to Trim","按住掐芽":"Hold to Trim","🌱 掐银豆芽":"🌱 Trim Sprouts","掐银豆芽":"Trim Sprouts","🌸 一阵暖风拂过花海，林间鸟儿清脆鸣唱、彩蝶翩翩起舞…":"🌸 A warm breeze sweeps the blossoms as birds sing and butterflies dance…","一阵暖风拂过花海，林间鸟儿清脆鸣唱、彩蝶翩翩起舞…":"A warm breeze sweeps the blossoms as birds sing and butterflies dance…","🌸 已摘完 · 换石杵捣汁":"🌸 Picked! · Mash with Pestle","已摘完 · 换石杵捣汁":"Picked! · Mash with Pestle","🌸 玫瑰云石皂":"🌸 Rose Marble Soap","玫瑰云石皂":"Rose Marble Soap","🌸 花田微风":"🌸 Meadow Breeze","花田微风":"Meadow Breeze","🌹 红丝绒玫瑰":"🌹 Rose","红丝绒玫瑰":"Red Velvet Rose","🌹 鲜花碾碎":"🌹 Flower Crush","🌻 灿烂向日葵":"🌻 Sunflower","灿烂向日葵":"Bright Sunflower","🌽 117 颗玉米粒一颗不剩全部剥光！强迫症极度舒适 ✨":"🌽 All 117 kernels popped clean! Pure perfection ✨","117 颗玉米粒一颗不剩全部剥光！强迫症极度舒适 ✨":"All 117 kernels popped clean! Pure perfection ✨","🌽 手剥玉米粒":"🌽 Pop Corn","手剥玉米粒":"Corn Peel","🌿 写实割韭菜":"🌿 Trim Chives","🌿 割韭菜&强迫症":"🌿 Trim & Neat","割韭菜&强迫症":"Trim & Neat","🌿 抹茶奶霜皂":"🌿 Matcha Cream Soap","抹茶奶霜皂":"Matcha Cream Soap","🍇 葡萄":"🍇 Grape","葡萄":"Grape","🍉 3D鲜果":"🍉 3D Fruits","3D鲜果":"3D Fruits","🍉 西瓜":"🍉 Watermelon","西瓜":"Watermelon","🍊 剥橘子白丝":"🍊 Peel Pith","剥橘子白丝":"Peel Pith","🍊 换新橘子":"🍊 New Orange","换新橘子":"New Orange","🍋 柠檬":"🍋 Lemon","柠檬":"Lemon","🍎 红苹果":"🍎 Red Apple","红苹果":"Red Apple","🍑 蜜桃":"🍑 Peach","蜜桃":"Peach","🍓 捏捏&史莱姆":"🍓 Squish & Slime","捏捏&史莱姆":"Squish & Slime","🍓 草莓":"🍓 Strawberry","草莓":"Strawberry","🍓 草莓奶霜膏":"🍓 Strawberry Cream","草莓奶霜膏":"Strawberry Cream","🍡 再串一串":"🍡 New Skewer","再串一串":"New Skewer","🍡 整串冰糖葫芦咔嚓吃完啦！点「再串一串」继续做":"🍡 Whole tanghulu crunched! Tap 'New Skewer' for more","整串冰糖葫芦咔嚓吃完啦！点「再串一串」继续做":"Whole tanghulu crunched! Tap 'New Skewer' for more","🍡 木槌打麻糍":"🍡 Pound Mochi","木槌打麻糍":"Pound Mochi","🍡 糖葫芦裹脆壳":"🍡 Tanghulu Glaze","糖葫芦裹脆壳":"Sugar Tanghulu","🍦 香草冰淇淋膏":"🍦 Vanilla Ice Cream","香草冰淇淋膏":"Vanilla Ice Cream","🍯 一键裹糖浆":"🍯 Coat Syrup","一键裹糖浆":"Coat Syrup","🍯 拉丝软果":"🍯 Wax Candy","拉丝软果":"Wax Candy","🍯 蜂蜡块":"🍯 Beeswax Block","蜂蜡块":"Beeswax Block","🍵 宇治抹茶膏":"🍵 Uji Matcha Cream","宇治抹茶膏":"Uji Matcha Cream","🍵 宇治碾茶叶":"🍵 Grind Matcha","宇治碾茶叶":"Grind Matcha","🍵 抹茶":"🍵 Matcha","抹茶":"Matcha","🍾 空玻璃瓶":"🍾 Glass Bottle","🎁 今日每日打卡 · 免费领 +80💎":"🎁 Daily Check-in · Free +80💎","今日每日打卡 · 免费领 +80💎":"Daily Check-in · Free +80💎","🎁 免费领积分":"🎁 Free Gems","免费领积分":"Free Gems","🎄 圣诞串铃":"🎄 Sleigh Bells","圣诞串铃":"Sleigh Bells","🎈 巨型黄气球":"🎈 Giant Balloon","巨型黄气球":"Giant Balloon","🎉 整串咔嚓吃完！":"🎉 All crunched!","整串咔嚓吃完！":"All crunched!","🎋 围炉竹炭":"🎋 Bamboo Charcoal","围炉竹炭":"Bamboo Charcoal","🎋 干脆细竹":"🎋 Crisp Bamboo","干脆细竹":"Crisp Bamboo","🎋 竹片琥珀杯":"🎋 Bamboo Amber Cup","竹片琥珀杯":"Bamboo Amber Cup","🎋 竹芯噼啪起火星!":"🎋 Bamboo sparks crackle!","竹芯噼啪起火星!":"Bamboo sparks crackle!","🎐 玻璃风铃":"🎐 Glass Wind Chime","玻璃风铃":"Glass Wind Chime","🎧 已开启「粉噪音」：柔和舒缓的助眠粉噪音 + 柴火声":"🎧 Pink Noise ON: Soft sleep-aid pink noise + hearth crackle","已开启「粉噪音」：柔和舒缓的助眠粉噪音 + 柴火声":"Pink Noise ON: Soft sleep-aid pink noise + hearth crackle","🎧 点击画面开启立体声 ASMR 音效":"🎧 Tap anywhere for stereo ASMR sound","点击画面开启立体声 ASMR 音效":"Tap anywhere for stereo ASMR sound","🎨 刮碎眼影盘":"🎨 Scrape Eyeshadow","刮碎眼影盘":"Scrape Eyeshadow","🎨 奶油油画膏":"🎨 Creamy Paint","奶油油画膏":"Creamy Paint","🎫 嘶啦撕票根":"🎫 Tear Ticket","嘶啦撕票根":"Tear Ticket","🎫 换新票":"🎫 New Ticket","换新票":"New Ticket","🎬 免费激励视频 · 剩余":"🎬 Free Rewarded Ad · Left:","免费激励视频 · 剩余":"Free Rewarded Ad · Left:","🎬 看广告 · 永久解锁":"🎬 Watch Ad · Unlock","看广告 · 永久解锁":"Watch Ad · Unlock","🎬 看广告 · 领 +60💎":"🎬 Watch Ad · +60💎","看广告 · 领 +60💎":"Watch Ad · +60💎","🎯 分享口令 +30💎":"🎯 Share Code +30💎","分享口令 +30💎":"Share Code +30💎","🎯 整排全清！正在装填新靶台 ✨":"🎯 Row cleared! Reloading targets ✨","整排全清！正在装填新靶台 ✨":"Row cleared! Reloading targets ✨","🎯 混合精选":"🎯 Mixed Picks","混合精选":"Mixed Picks","🏕️ 露营松木":"🏕️ Camp Pine","露营松木":"Camp Pine","🏞️ 咕咚！小石子落入山涧溅起一圈圈清凉涟漪～":"🏞️ Plop! A pebble splashes cool ripples in the brook~","咕咚！小石子落入山涧溅起一圈圈清凉涟漪～":"Plop! A pebble splashes cool ripples in the brook~","🏞️ 山涧小溪":"🏞️ Mountain Brook","山涧小溪":"Mountain Brook","🏠 暖冬壁炉":"🏠 Cozy Fireplace","暖冬壁炉":"Cozy Fireplace","🏺 陶罐瓷器":"🏺 Ceramics","陶罐瓷器":"Ceramics","🐉 火龙果":"🐉 Dragon Fruit","火龙果":"Dragon Fruit","🐚 贝壳风铃":"🐚 Shell Chime","贝壳风铃":"Shell Chime","🐦 鸟鸣拂风":"🐦 Birds & Breeze","鸟鸣拂风":"Birds & Breeze","🐱 招财金铃":"🐱 Lucky Bell","招财金铃":"Lucky Bell","🐾 换下一只盲盒":"🐾 Next Toy","换下一只盲盒":"Next Toy","🐾 盲盒动物":"🐾 Blind Box Pet","盲盒动物":"Blind Box Pet","👆 摘花瓣模式 · 一片片摘下真花瓣！":"👆 Pluck Mode · Pick real petals one by one!","摘花瓣模式 · 一片片摘下真花瓣！":"Pluck Mode · Pick real petals one by one!","👐 双手对称已开启":"👐 2-Hand Mirror ON","双手对称已开启":"2-Hand Mirror ON","👐 双手模式已开启 · 同步捏拉（手机随时双指）":"👐 2-Hand Mode ON · Dual squish (pinch anytime on mobile)","双手模式已开启 · 同步捏拉（手机随时双指）":"2-Hand Mode ON · Dual squish (pinch anytime on mobile)","👤 个人信息":"👤 Profile","个人信息":"Profile","👥 好友列表":"👥 Friends","好友列表":"Friends","💄 丝滑切口红":"💄 Slice Lipstick","丝滑切口红":"Slice Lipstick","💄 五支口红":"💄 5 Lipsticks","五支口红":"5 Lipsticks","💎 免费领积分 · 道具工坊":"💎 Free Gems · Workshop","免费领积分 · 道具工坊":"Free Gems · Workshop","💎 剔透水晶":"💎 Clear Crystal","剔透水晶":"Clear Crystal","💎 水晶玻璃球":"💎 Crystal Orb","水晶玻璃球":"Crystal Orb","💎 清脆青轴":"💎 Clicky Blue Switch","清脆青轴":"Clicky Blue Switch","💎 琉璃玻璃":"💎 Glazed Glass","琉璃玻璃":"Glass Block","💎 用积分 · 立即解锁":"💎 Unlock with Gems","用积分 · 立即解锁":"Unlock with Gems","💎 竖棱水晶杯":"💎 Fluted Crystal Cup","竖棱水晶杯":"Fluted Crystal Cup","💖 粉透爱心泡":"💖 Pink Heart Pop","粉透爱心泡":"Pink Heart Pop","💚 冰种翡翠":"💚 Icy Jade","冰种翡翠":"Icy Jade","💜 香芋脆珠膏":"💜 Taro Crunch Cream","香芋脆珠膏":"Taro Crunch Cream","💠 蓝紫无尽夏绣球":"💠 Hydrangea","蓝紫无尽夏绣球":"Blue Hydrangea","💡 灯泡冰瓶":"💡 Bulb Bottle","灯泡冰瓶":"Bulb Bottle","💡 许愿新品":"💡 New Idea","许愿新品":"New Idea","💥 巨型气球炸裂！点「下一只」继续连扎！":"💥 Giant balloon popped! Tap 'Next' for another!","巨型气球炸裂！点「下一只」继续连扎！":"Giant balloon popped! Tap 'Next' for another!","💥 液压&压爆":"💥 Crush & Pop","液压&压爆":"Crush & Pop","💦 爆汁脆果":"💦 Juicy Fruit","爆汁脆果":"Juicy Pop Fruit","💧 水球炸裂！清凉水花四溅，点「下一只」再扎一颗！":"💧 Water balloon burst! Tap 'Next' to pop another!","水球炸裂！清凉水花四溅，点「下一只」再扎一颗！":"Water balloon burst! Tap 'Next' to pop another!","💧 满水大水球":"💧 Water Balloon","满水大水球":"Water Balloon","💧 透明水彩":"💧 Watercolor","透明水彩":"Watercolor","💨 吹灭烛火 · 袅袅香烟":"💨 Candle out · Wisp of smoke","吹灭烛火 · 袅袅香烟":"Candle out · Wisp of smoke","💨 强风呼啸":"💨 Strong Gust","强风呼啸":"Strong Gust","💨 轻吹熄灭":"💨 Blow Out","轻吹熄灭":"Blow Out","💾 保存海报发圈":"💾 Save Poster","保存海报发圈":"Save Poster","📌 许愿墙":"📌 Wishlist","许愿墙":"Wishlist","📤 分享好友 · 领 +30💎":"📤 Share · Get +30💎","分享好友 · 领 +30💎":"Share · Get +30💎","📦 嘶啦撕胶带":"📦 Rip Tape","嘶啦撕胶带":"Rip Tape","📮 玩家许愿箱":"📮 Player Wishlist","玩家许愿箱":"Player Wishlist","📱 体感已开":"📱 Motion ON","体感已开":"Motion ON","📱 手机摇晃 & 倾斜重力感应已开启！快晃动手机听叮当冰块！":"📱 Shake & tilt motion ON! Shake your phone to clink ice!","手机摇晃 & 倾斜重力感应已开启！快晃动手机听叮当冰块！":"Shake & tilt motion ON! Shake your phone to clink ice!","📱 摇晃感应":"📱 Shake Sensor","摇晃感应":"Shake Sensor","📱 摇晃手机即可叮铃铃摇响铃铛！":"📱 Shake your phone to ring the bell!","摇晃手机即可叮铃铃摇响铃铛！":"Shake your phone to ring the bell!","📸 分享战绩海报 & 手机扫码":"📸 Share Poster & QR Code","分享战绩海报 & 手机扫码":"Share Poster & QR Code","🔄 按住狂摇":"🔄 Hold to Shake","按住狂摇":"Hold to Shake","🔄 换一只":"🔄 Swap","换一只":"Swap","🔄 重置":"🔄 Reset","🔍 笔尖特写":"🔍 Tip Zoom","笔尖特写":"Tip Zoom","🔔 立体摇铃":"🔔 3D Bell","立体摇铃":"3D Bell","🔔 鎏金古铜":"🔔 Antique Bronze","鎏金古铜":"Antique Bronze","🔔 黄铜手铃":"🔔 Brass Bell","黄铜手铃":"Brass Bell","🔥 划燃火柴":"🔥 Strike Match","划燃火柴":"Strike Match","🔥 助眠粉噪":"🔥 Sleep Pink Noise","助眠粉噪":"Sleep Pink Noise","🔥 热门投票":"🔥 Top Voted","热门投票":"Top Voted","🔥 篝火&静心":"🔥 Fire & Calm","篝火&静心":"Fire & Calm","🔧 手感改进":"🔧 Feel Tuning","手感改进":"Feel Tuning","🔨 猛敲一锤":"🔨 Smash","猛敲一锤":"Smash","🔪 切一刀":"🔪 Slice","切一刀":"Slice","🔪 切蔬菜":"🔪 Chop Veggies","切蔬菜":"Chop Veggies","🔪 削果皮":"🔪 Peel Fruit","削果皮":"Peel Fruit","🔪 星球&切水果":"🔪 Planets & Fruit","星球&切水果":"Planets & Fruit","🔪 顺势削一刀":"🔪 Whittle","顺势削一刀":"Whittle","🔮 已装填琉璃猫眼玻璃弹珠 · 清脆碎瓶!":"🔮 Cat's-eye marbles loaded · Crisp bottle smash!","已装填琉璃猫眼玻璃弹珠 · 清脆碎瓶!":"Cat's-eye marbles loaded · Crisp bottle smash!","🔮 水晶果":"🔮 Crystal Fruit","水晶果":"Crystal Fruit","🔮 玻璃弹珠":"🔮 Glass Marbles","玻璃弹珠":"Glass Marbles","🕯️ 一键点燃":"🕯️ Light All","一键点燃":"Light All","🕯️ 双棉粗陶杯":"🕯️ Dual-Wick Ceramic","双棉粗陶杯":"Dual-Wick Ceramic","🕯️ 柔暖烛火已点亮":"🕯️ Warm candle lit","柔暖烛火已点亮":"Warm candle lit","🕯️ 柔焰摇曳~":"🕯️ Soft flickering flame~","柔焰摇曳~":"Soft flickering flame~","🕯️ 点燃烛芯":"🕯️ Light Wick","点燃烛芯":"Light Wick","🖍️ 彩虹粉笔":"🖍️ Rainbow Chalk","彩虹粉笔":"Rainbow Chalk","🖍️ 脆白粉笔":"🖍️ White Chalk","脆白粉笔":"White Chalk","😍 夸夸作者":"😍 Praise Dev","夸夸作者":"Praise Dev","🛍️ 袋装脆响":"🛍️ Bag Crunch","袋装脆响":"Bagged Crunch","🟢 开心果":"🟢 Pistachio","开心果":"Pistachio","🟩 干花泥":"🟩 Floral Foam","干花泥":"Floral Foam","🤍 白壳蛋":"🤍 White Egg","白壳蛋":"White Egg","🤎 土鸡蛋":"🤎 Brown Egg","土鸡蛋":"Brown Egg","🥁 拨浪鼓":"🥁 Rattle Drum","拨浪鼓":"Rattle Drum","🥑 牛油果":"🥑 Avocado","牛油果":"Avocado","🥒 青黄瓜":"🥒 Cucumber","青黄瓜":"Cucumber","🥒 黄瓜":"🥒 Cucumber","黄瓜":"Cucumber","🥔 山药":"🥔 Yam","山药":"Yam","🥔 铁棍山药":"🥔 Ironstick Yam","铁棍山药":"Ironstick Yam","🥔 黄土豆":"🥔 Yellow Potato","黄土豆":"Yellow Potato","🥕 胡萝卜":"🥕 Carrot","胡萝卜":"Carrot","🥚 双黄蛋":"🥚 Double Yolk","双黄蛋":"Double Yolk","🥚 已切回盘沿敲鸡蛋":"🥚 Switched back to cracking eggs","已切回盘沿敲鸡蛋":"Switched back to cracking eggs","🥚 敲鸡蛋":"🥚 Crack Egg","敲鸡蛋":"Crack Egg","🥜 捏干果壳":"🥜 Crack Nuts","捏干果壳":"Crack Nuts","🥝 猕猴桃":"🥝 Kiwi","猕猴桃":"Kiwi","🥢 在盘里画圈或按住右下角，听筷子哒哒打蛋液！":"🥢 Swirl in the bowl or hold bottom-right to whisk eggs!","在盘里画圈或按住右下角，听筷子哒哒打蛋液！":"Swirl in the bowl or hold bottom-right to whisk eggs!","🥣 陶瓷研磨盘":"🥣 Ceramic Grater","陶瓷研磨盘":"Ceramic Grater","🥤 摇晃脆冰杯":"🥤 Shake Ice Cup","摇晃脆冰杯":"Shake Ice Cup","🥤 榨汁机":"🥤 Juicer","榨汁机":"Juicer","🥥 完美椰子":"🥥 Coconut","完美椰子":"Coconut","🥫 冰汽水罐":"🥫 Soda Can","🥫 金属锡罐":"🥫 Tin Can","金属锡罐":"Tin Can","🥬 剥下一片":"🥬 Peel Leaf","剥下一片":"Peel Leaf","🥬 剥鲜青菜":"🥬 Peel Cabbage","剥鲜青菜":"Peel Cabbage","🥬 手工择菜":"🥬 Prep Greens","手工择菜":"Prep Greens","🥬 整棵圆青菜择得水灵灵的！换下一棵～":"🥬 Fresh cabbage prepped! Grab the next one~","整棵圆青菜择得水灵灵的！换下一棵～":"Fresh cabbage prepped! Grab the next one~","🥭 芒果":"🥭 Mango","芒果":"Mango","🦷 咔嚓咬一口":"🦷 Take a Bite","咔嚓咬一口":"Crunch Bite","🧅 紫洋葱":"🧅 Red Onion","紫洋葱":"Red Onion","🧊 冰块":"🧊 Ice Cube","冰块":"Ice Cube","🧊 冰封新宝藏":"🧊 New Ice Block","冰封新宝藏":"New Ice Block","🧊 敲冰&刮彩妆":"🧊 Ice & Makeup","敲冰&刮彩妆":"Ice & Makeup","🧊 敲冰取宝":"🧊 Break Ice","敲冰取宝":"Break Ice","🧼 彩虹肥皂":"🧼 Rainbow Soap","彩虹肥皂":"Rainbow Soap","🧼 整块刨空啦!":"🧼 Soap bar all carved out!","整块刨空啦!":"Soap bar all carved out!","🪟 已合上整块霜花玻璃窗，室内暖灯隔窗听暴雪～":"🪟 Frosted window closed — warm light inside, blizzard outside~","已合上整块霜花玻璃窗，室内暖灯隔窗听暴雪～":"Frosted window closed — warm light inside, blizzard outside~","🪟 已合上木窗，听室内暖灯隔窗闷雨～":"🪟 Wooden window closed — cozy warm light & muffled rain~","已合上木窗，听室内暖灯隔窗闷雨～":"Wooden window closed — cozy warm light & muffled rain~","🪨 投石入溪 ✨":"🪨 Skip Stone ✨","投石入溪 ✨":"Skip Stone ✨","🪨 投石溅水":"🪨 Stone Splash","投石溅水":"Stone Splash","🪨 白玉石杵已就位 · 点击重捣或画圈研磨！":"🪨 Jade pestle ready · Tap to pound or swirl to grind!","白玉石杵已就位 · 点击重捣或画圈研磨！":"Jade pestle ready · Tap to pound or swirl to grind!","🪨 石杵捣碎研磨模式":"🪨 Pestle Crush & Grind","石杵捣碎研磨模式":"Pestle Crush & Grind","🪨 粗陶擂钵":"🪨 Clay Mortar","粗陶擂钵":"Clay Mortar","🪨 重捣中心葵花盘爆金粉！":"🪨 Pound center to burst gold pollen!","重捣中心葵花盘爆金粉！":"Pound center to burst gold pollen!","🪨 黑曜粗陶":"🪨 Obsidian Clay","黑曜粗陶":"Obsidian Clay","🪵 十字大理石":"🪵 Cross Marble","十字大理石":"Cross Marble","🪵 已切换「纯柴火声」：关闭粉噪音，只听真实木柴噼啪燃烧":"🪵 \"Pure Firewood\" on: pink noise off, pure crackling logs","已切换「纯柴火声」：关闭粉噪音，只听真实木柴噼啪燃烧":"Pure Firewood\" on: pink noise off, pure crackling logs","🪵 干枯老松枝":"🪵 Dry Pine Branch","干枯老松枝":"Dry Pine Branch","🪵 红木静心键":"🪵 Rosewood Zen Key","红木静心键":"Rosewood Zen Key","🪵 老山檀木":"🪵 Aged Sandalwood","老山檀木":"Aged Sandalwood","🪵 软木块":"🪵 Cork Block","软木块":"Cork Block","🪷 冰裂青瓷":"🪷 Crackle Celadon","冰裂青瓷":"Crackle Celadon","🪷 粉白重瓣牡丹":"🪷 Peony","粉白重瓣牡丹":"Double Pink Peony","🪷 莲藕":"🪷 Lotus Root","莲藕":"Lotus Root","🫐 海盐蓝莓膏":"🫐 Sea Salt Blueberry","海盐蓝莓膏":"Sea Salt Blueberry","🫐 蓝莓":"🫐 Blueberry","蓝莓":"Blueberry","🫛 再来一盘":"🫛 New Plate","再来一盘":"New Plate","🫛 择四季豆":"🫛 Snap Beans","择四季豆":"Snap Beans","🫛 撕筋/掰段":"🫛 String & Snap","撕筋/掰段":"String & Snap","🫛 这根四季豆择净掰好啦！自动拿下一根～":"🫛 Green bean prepped & snapped! Grabbing next~","这根四季豆择净掰好啦！自动拿下一根～":"Green bean prepped & snapped! Grabbing next~","🫛 银叉串青豆":"🫛 Skewer Peas","银叉串青豆":"Skewer Peas","🫧 气球水宝宝":"🫧 Orbeez Balloon","气球水宝宝":"Orbeez Balloon","🫧 水宝宝压缸":"🫧 Orbeez Jar Press","水宝宝压缸":"Orbeez Jar Press","🫧 透明泡泡纸":"🫧 Clear Bubble Wrap","透明泡泡纸":"Clear Bubble Wrap","3D 不锈钢 Y 型刨刀":"3D Steel Y-Peeler","· 卷屑":"· Shavings","卷屑":"Shavings","· 奶昔":"· Smoothie","奶昔":"Smoothie","━ 横切":"━ Horiz","┃ 竖切":"┃ Vert","⚙️ 复古卷笔刀":"⚙️ Crank Sharpener","复古卷笔刀":"Crank Sharpener","⚙️ 钢珠":"⚙️ Steel","钢珠":"Steel","⚡ 一撕到底":"⚡ Rip All","一撕到底":"Rip All","⚡ 剥一整排":"⚡ Strip Row","剥一整排":"Strip Row","⚡ 按住榨汁":"⚡ Hold Blend","按住榨汁":"Hold Blend","⚡ 闪电惊雷":"⚡ Lightning","闪电惊雷":"Lightning","✊ 压扁":"✊ Squish","压扁":"Squish","✊ 揉团":"✊ Mash","揉团":"Mash","✊ 揉碎":"✊ Squish","揉碎":"Squish","✋ 揉晃":"✋ Squish","揉晃":"Squish","✏️ 换新笔":"✏️ New Pencil","换新笔":"New Pencil","✖ 井字":"✖ Grid","井字":"Grid","✨ 复原":"✨ Restore","复原":"Restore","✨ 换全新彩妆盘":"✨ New Palette","换全新彩妆盘":"New Palette","✨ 换新":"✨ Reset","换新":"Reset","✨ 换花":"✨ New","换花":"New","✨ 撒亮粉":"✨ Glitter","撒亮粉":"Glitter","✨ 爆火星":"✨ Sparks","爆火星":"Sparks","✨ 重裹":"✨ Rewrap","重裹":"Rewrap","❄️ 重新结冰":"❄️ Refreeze","重新结冰":"Refreeze","➕ 加珠":"➕ Add","加珠":"Add","⬇️ 按住下压":"⬇️ Hold Press","按住下压":"Hold Press","亮粉":"Glitter","任意方向自由划线切块":"Swipe any direction to dice","冰块数量":"Ice Cubes","冰裂进度":"Cracked","刀 ·":"cuts ·","刀 · 图鉴":"cuts · Dex","刀 · 木片":"cuts · Chips","刀 · 碎成":"cuts · Chunks","切换弹珠/钢珠听差异化清脆碎爆":"Switch marble/steel for crisp shatter tones","剩":"Left","剩余":"Left","剩余目标":"Targets Left","卷":"rolls","卷 · 堆积":"rolls · Pile","厚实冰淇淋膏质地":"Thick Butter Slime","只":"pcs","可逐颗按爆满地水宝宝":"Tap scattered beads on floor to pop","向下划刀丝滑切口红":"Swipe down to slice lipstick smoothly","向下划动或点切一刀":"Swipe down or tap to slice","块":"pcs","声":"times","天然出汁":"Juice","完整冰面":"Intact Ice","左右立体声共鸣":"Stereo Resonance","已串":"Skewered","已切":"Sliced","已削净":"Peeled","已剥":"Peeled","已剥开":"Cracked","已吃":"Eaten","已扎爆":"Popped","已择净":"Prepped","已捏出":"Squeezed","已撕":"Ripped","已铲":"Carved","已鲜榨":"Blended","张":"sheets","强度":"Level","当前压力":"Pressure","截":"pcs","手削":"Carved","拉丝延展":"Stretch","按住玻璃压板一压一放连爆":"Hold glass plate to press & chain-pop","揉碎混合":"Squish Mix","散落水宝宝":"Loose Orbeez","杯":"cups","杯内果块":"Chunks","松软指印":"Dimples","根白丝":"pith strands","水宝宝":"Orbeez","清脆一声爆开超解压":"Crisp pop for instant relief","火势":"Flame","片":"slices","片 · 当前":"slices · Now","珠 · 膏内":"beads · Inside","用小刮铲横竖刮碎压粉":"Scrape pressed powder with spatula","甩滑或点击摇冰听叮当":"Swipe or tap to clink ice","盘内金蛋黄":"Golden Yolks","碎片":"Pieces","累计功德":"Zen Merit","累计磕蛋":"Eggs Cracked","细腻度":"Fineness","脆皮完整":"Shell Intact","膨胀进度":"Inflated","自上而下捣打麻糍":"Pound mochi from top to bottom","裹糖进度":"Sugar Coat","软糯 Q弹度":"Chewiness","轻点或滑过冰面咔嚓踩碎":"Tap or swipe to crunch the ice","酥脆掰块":"Snapped","铁皮进度":"Hit Pan","顺排滑动如拉链般爽剥":"Swipe rows like a zipper to peel","颗":"pcs","🌀 刨丝滑长卷":"🌀 Smooth Curls","刨丝滑长卷":"Smooth Curls","🌀 按住混匀":"🌀 Hold Mix","按住混匀":"Hold Mix","🌀 揉匀":"🌀 Fold","揉匀":"Fold","🌈 挤新色":"🌈 Add Color","挤新色":"Add Color","🌿 再来一盘":"🌿 New Plate","🎈 换下一只":"🎈 Next","换下一只":"Next","👆 摘瓣":"👆 Pluck","摘瓣":"Pluck","👇 按住压板":"👇 Hold Press","按住压板":"Hold Press","👐 双手":"👐 Dual","双手":"Dual","👐 双手掰":"👐 Dual","双手掰":"Dual","💄 换色号":"💄 Shade","换色号":"Shade","💥 压爆万物 (5)":"💥 Crush All (5)","压爆万物 (5)":"Crush All (5)","💥 咔嚓":"💥 Snap","咔嚓":"Snap","💥 按住捏裂":"💥 Hold Crack","按住捏裂":"Hold Crack","💥 捣汁":"💥 Crush","捣汁":"Crush","💨 吹鼓火":"💨 Fan","吹鼓火":"Fan","💨 阵风吹响":"💨 Breeze","阵风吹响":"Breeze","📍 扎爆":"📍 Pop","扎爆":"Pop","🔄 换一筐":"🔄 New Basket","换一筐":"New Basket","🔄 换新":"🔄 Reset","🔄 换新一批":"🔄 New Batch","换新一批":"New Batch","🔄 换新串":"🔄 New Skewer","换新串":"New Skewer","🔄 换新原料":"🔄 Refill","换新原料":"Refill","🔄 换新块":"🔄 New Block","换新块":"New Block","🔄 换新果蔬":"🔄 New Veggie","换新果蔬":"New Veggie","🔄 换新玉米":"🔄 New Corn","换新玉米":"New Corn","🔄 换新盘":"🔄 New Bowl","换新盘":"New Bowl","🔄 换新菜":"🔄 New Veg","换新菜":"New Veg","🔄 换新蓝冰":"🔄 New Ice","换新蓝冰":"New Ice","🔄 换胶带":"🔄 Tape","换胶带":"Tape","🔄 换蘸粉":"🔄 Topping","换蘸粉":"Topping","🔄 换靶":"🔄 Reload","换靶":"Reload","🔄 重切":"🔄 Reset","重切":"Reset","🔨 砸一槌":"🔨 Pound","砸一槌":"Pound","🔪 小刀手削":"🔪 Knife Carve","小刀手削":"Knife Carve","🔪 铲一卷":"🔪 Carve","铲一卷":"Carve","🔪 顺滑削一条":"🔪 Peel Strip","顺滑削一条":"Peel Strip","🔮 弹珠":"🔮 Marble","弹珠":"Marble","🥛 倒杯享用":"🥛 Pour Cup","倒杯享用":"Pour Cup","🥤 摇冰杯":"🥤 Shake","摇冰杯":"Shake","🧊 格纹脆铲卷":"🧊 Grid Carve","格纹脆铲卷":"Grid Cubes","🧱 经典嵌压底座 (4)":"🧱 Classic Embeds (4)","经典嵌压底座 (4)":"Classic Embeds (4)","🧹 清盘":"🧹 Clear","清盘":"Clear","🧼 换香皂":"🧼 New Soap","换香皂":"New Soap","🪨 捣碎":"🪨 Mash","捣碎":"Mash","🪵 添木柴":"🪵 Log","添木柴":"Log","🫧 加珠子":"🫧 Beads","加珠子":"Beads","24K 黄金":"24K Gold","999 纯银":"999 Fine Silver","⏰ 时间到啦！点下方「涡轮大喷头+20s」继续冲关！":"⏰ Time's up! Tap \"Turbo Nozzle +20s\" below to keep going!","时间到啦！点下方「涡轮大喷头+20s」继续冲关！":"Time's up! Tap \"Turbo Nozzle +20s\" below to keep going!","⏰ 时间到啦！看广告开涡轮喷头 +20s 续关！":"⏰ Time's up! Watch an ad for Turbo Nozzle +20s to continue!","时间到啦！看广告开涡轮喷头 +20s 续关！":"Time's up! Watch an ad for Turbo Nozzle +20s to continue!","⚡ 涡轮大喷头已激活！+20 秒双层瞬清！":"⚡ Turbo Nozzle active! +20s & double-wide blast!","涡轮大喷头已激活！+20 秒双层瞬清！":"Turbo Nozzle active! +20s & double-wide blast!","⚡ 磁沙共振刺起!":"⚡ Ferrofluid Spikes Rising!","磁沙共振刺起!":"Ferrofluid Spikes Rising!","⚡ 超级磁铁吸走一整组螺丝！":"⚡ Super Magnet cleared a full screw set!","超级磁铁吸走一整组螺丝！":"Super Magnet cleared a full screw set!","⚡ 黑曜磁沙":"⚡ Obsidian Ferrofluid","黑曜磁沙":"Obsidian Ferrofluid","✉️ 封下一封":"✉️ Seal Next","封下一封":"Seal Next","✉️ 换新信封":"✉️ New Envelope","换新信封":"New Envelope","✦ 星辰沙漏":"✦ Starlight Hourglass","星辰沙漏":"Hourglass","✨ 倾倒中…":"✨ Pouring…","倾倒中…":"Pouring…","✨ 倾倒双色大理石珠光蜡液~":"✨ Pouring marbled pearl wax~","倾倒双色大理石珠光蜡液~":"Pouring marbled pearl wax~","✨ 倾倒浓郁珠光火漆蜡液~":"✨ Pouring rich pearl sealing wax~","倾倒浓郁珠光火漆蜡液~":"Pouring rich pearl sealing wax~","✨ 再铸一件":"✨ Forge Another","再铸一件":"Forge Another","✨ 吹泡泡":"✨ Bubble Blow","吹泡泡":"Bubbles","✨ 复活成功！暂存孔已扩充至 6 格并清空！":"✨ Revived! Dock expanded to 6 slots & cleared!","复活成功！暂存孔已扩充至 6 格并清空！":"Revived! Dock expanded to 6 slots & cleared!","✨ 完美封罐!":"✨ Jar Sealed!","完美封罐!":"Jar Sealed!","✨ 已撒入 24K 闪烁碎金箔！":"✨ 24K gold flakes sprinkled!","已撒入 24K 闪烁碎金箔！":"24K gold flakes sprinkled!","✨ 护盾已激活":"✨ Shield Active","护盾已激活":"Shield Active","✨ 护盾挡下坠崖！再试一次！":"✨ Shield saved you from falling! Try again!","护盾挡下坠崖！再试一次！":"Shield saved you from falling! Try again!","✨ 挡板拆除!":"✨ Panel Cleared!","挡板拆除!":"Panel Cleared!","✨ 整块橡皮丝滑切完啦!":"✨ Whole eraser sliced smooth!","整块橡皮丝滑切完啦!":"Whole eraser sliced smooth!","✨ 模具已注满！点击屏幕或「淬火开模」降温成型！":"✨ Mold full! Tap screen or \"Quench & Unmold\" to set!","模具已注满！点击屏幕或「淬火开模」降温成型！":"Mold full! Tap screen or \"Quench & Unmold\" to set!","✨ 正在拉丝倾倒大理石珠光蜡液…":"✨ Swirling & pouring marbled pearl wax…","正在拉丝倾倒大理石珠光蜡液…":"Swirling & pouring marbled pearl wax…","✨ 浮雕描金":"✨ Gold Trim","浮雕描金":"Gold Trim","✨ 清孔复活":"✨ Clear Slots","清孔复活":"Clear & Revive","✨ 漫天晶透彩虹泡泡!":"✨ Sky full of crystal rainbow bubbles!","漫天晶透彩虹泡泡!":"Sky full of crystal rainbow bubbles!","✨ 焕然一新 100% 完美修复!":"✨ Good as new! 100% restored!","焕然一新 100% 完美修复!":"Good as new! 100% restored!","✨ 金色护盾已开启！下次坠崖将自动安全弹回悬崖！":"✨ Golden Shield active! Next fall bounces you back safely!","金色护盾已开启！下次坠崖将自动安全弹回悬崖！":"Golden Shield active! Next fall bounces you back safely!","✨ 金色护盾已激活，下次坠崖会自动安全弹回！":"✨ Golden Shield active! Next fall will bounce back safely!","金色护盾已激活，下次坠崖会自动安全弹回！":"Golden Shield active! Next fall will bounce back safely!","✨ 鎏金细沙":"✨ Gilded Sand","鎏金细沙":"Gilded Sand","✨ 镜面抛光增亮!":"✨ Mirror polish shine!","镜面抛光增亮!":"Mirror polish shine!","❄️ 刚下完一场厚厚新雪！":"❄️ Fresh blanket of snow!","刚下完一场厚厚新雪！":"Fresh blanket of snow!","❄️ 印出深雪爱心!":"❄️ Deep snow heart stamped!","印出深雪爱心!":"Deep snow heart stamped!","❄️ 敲碎冰壳!":"❄️ Ice Shell Cracked!","敲碎冰壳!":"Ice Shell Cracked!","❄️ 雪地画画":"❄️ Snow Draw","雪地画画":"Snow Art","➕ 已增加 1 个空罐，空间充裕啦！":"➕ Added 1 empty jar — plenty of room now!","已增加 1 个空罐，空间充裕啦！":"Added 1 empty jar — plenty of room now!","下一个：":"Next:","先刮泥再打泡最后高压冲净，限时 55 秒冲 95% 洁净度！":"Scrape mud, scrub foam, then power-rinse! Hit 95% clean in 55s!","切面钻心":"Faceted Gem","创意解压玩具":"Creative Fidgets","勃艮第红":"Burgundy Red","双倍大刷头 + 延长 20 秒":"2x Wide Nozzle +20s Timer","古董黄铜茶壶":"Antique Brass Teapot","吸走一整组同色螺丝":"Clear a full set of screws","啵!":"Pop!","嘎嘎！得救啦~ 🎉":"Quack! I'm saved~ 🎉","嘶啦——开箱真解压! 📦":"Zip—unboxing feels so good! 📦","回到悬崖边缘继续冲分":"Back to cliff edge to keep scoring","在蓬松真雪地上自由写字画画，推起雪棱听咯吱声！":"Draw freely in fluffy snow and hear the crisp crunch!","复古墨绿":"Vintage Forest","奶油牛油果":"Creamy Avocado","奶白经典":"Classic Cream","左右拖瞄准松手下落，相同立体水果合成巨型大西瓜！":"Drag to aim, release to drop. Merge matching 3D fruits into a giant watermelon!","巨型虹彩":"Mega Iridescent","巨峰葡萄":"Kyoho Grape","已切换为纯净珠光蜡":"Switched to pure pearl wax","已换上全新鲜椰子 🥥":"Fresh coconut ready 🥥","已换上新一只软陶盲盒 🐾":"New clay blind box ready 🐾","已清空 ✓":"Cleared ✓","已经是开局第一步啦":"Already at the first step","幸运星芒":"Lucky Star","弯月银符":"Silver Crescent","当前螺丝已全部收齐啦 ✨":"All available screws collected ✨","彩虹夹心":"Rainbow Core","彩虹长毛地毯":"Rainbow Shag Rug","悬崖搭桥原地复活":"Cliff Bridge Revive","悬崖搭桥金色护盾":"Cliff Bridge Shield","投多色蜡粒混出大理石纹，长按融化倒蜡压浮雕，再用描金笔涂金！":"Drop wax beads to marble, hold to melt & pour, stamp, then gild!","抹茶红豆":"Matcha Red Bean","拉丝芝士烤年糕":"Stretchy Cheese Mochi","拔出彩色螺丝装入上方同色箱，拆掉所有立体锁板救小鸭！":"Unscrew pins into matching boxes to clear all panels & save the duck!","拖我吸沙":"Drag to pull","拖蓝焰喷枪熔化原矿，再倾斜坩埚倒入模具淬火出成品！":"Drag the blue torch to melt ore, pour into mold, and quench!","招财猫":"Lucky Cat","招财萌猫":"Cute Lucky Cat","按住往任意方向拉扯！拉出超真实芝士年糕拉丝，也能揉成褶皱年糕团！":"Hold & pull anywhere! Stretch gooey cheese mochi or knead into a ball!","按住拖动外部马蹄磁铁，隔空吸弯铁沙流让磁刺起舞！":"Hold & drag the horseshoe magnet to bend ferrofluid & make spikes dance!","按住空处吹出通透彩虹大泡，轻点或滑动啵啵戳破！":"Hold empty space to blow rainbow bubbles, tap or swipe to pop!","按住锅底或点大火连爆，还能随时再添玉米爆成山！":"Hold pot or tap High Heat to pop! Add more kernels anytime!","挡下一次坠崖不掉关":"Save from your next fall","救命孔满啦! 😭":"Slots full! 😭","救救我嘎! 🥺":"Save me, quack! 🥺","敲碎 3 颗挡路小球":"Smash 3 blocking fruits","新增 1 个空玻璃罐":"Add 1 Empty Jar","星空蓝金":"Starry Blue-Gold","星辰金符":"Gold Star Charm","晨光暖雪":"Warm Dawn Snow","本关已经加过 1 个空罐啦 ✨":"Already added an extra jar this level ✨","极光冰蓝":"Aurora Ice Blue","极光琉璃":"Aurora Glass","果箱里还没有水果哦，先放几颗吧 🍉":"No fruits yet—drop a few in first 🍉","柔和舒缓":"Soft & Soothing","柠檬硬糖":"Lemon Candy","樱花彩雪":"Sakura Snow","樱花珠光":"Sakura Pearl","樱花绵糖":"Sakura Mallow","水润蜜桃":"Juicy Peach","沙——阻尼切出 Q 弹卷片!":"Shhh—silky bouncy slice!","沙瓤大西瓜":"Sweet Watermelon","流浪奶油小熊":"Stray Cream Bear","浓郁芝士":"Rich Cheese","海盐扭糖":"Sea Salt Twist","涡轮大喷头道具":"Turbo Power Jet","清空并扩充至 6 孔":"Clear & Expand to 6 Slots","清空暂存孔复活":"Clear Dock & Revive","清脆滚落":"Crisp Tumble","点击玻璃罐将同色糖果倒入对应罐，凑满 4 颗封罐！":"Tap jars to sort matching candies—fill 4 to seal!","烧脑闯关馆":"Puzzle Arcade","焦糖脆壳":"Caramel Crunch","爆汁橘子":"Juicy Tangerine","王冠":"Crown","皇家王冠":"Royal Crown","碎晶彩珠叮铃弹跳滚落，找找里面藏着的 3 枚星月幸运符！":"Crystal beads chime and bounce—find all 3 hidden star-moon charms!","磁力顺流":"Magnetic Flow","福":"Fortune","粉嫩奶油软糯拉丝：按住拉出绵密奶霜拉丝，或揉搓成 Q 弹立体软团！":"Hold to stretch fluffy cream strands or knead into a squishy 3D ball!","紫":"Purple","红":"Red","红颜草莓":"Sweet Strawberry","纯白厚雪":"Deep White Snow","经典圆环":"Classic Ring","绿":"Green","翡翠奇异果":"Emerald Kiwi","芝士烤年糕":"Cheese Mochi","草莓慕斯":"Strawberry Mousse","草莓粉爆":"Strawberry Pop","草莓软糖":"Strawberry Gummy","葡萄熊糖":"Grape Gummy Bear","蓝":"Blue","蜜橙果冻":"Honey Orange Jelly","财富金条":"Gold Bullion","超慢疗愈":"Ultra-Slow Zen","超慢速深海油滴啵噗滑落，轻敲玻璃冒出成串珍珠气泡！":"Slow-motion deep-sea oil drops glide down—tap glass for pearl bubbles!","超级磁铁道具":"Super Magnet","轻敲玻璃听回响、左右拖动倾斜，4 种材质与流速自由切换！":"Tap glass to chime, drag to tilt—switch between 4 textures & speeds!","轻敲玻璃听清脆回响，左右拖动倾斜沙漏看流沙偏移！":"Tap glass to chime, drag left/right to tilt & watch sand shift!","连环双泡":"Double Chain","金条":"Gold Bar","钻心":"Diamond Core","长按伸长桥梁，松手搭向对面悬崖！太短或过长都会掉下去！":"Hold to grow bamboo bridge, release to drop!","阳光青提":"Shine Muscat","限量红白潮鞋":"Limited Red & White Sneakers","青苹金平":"Green Apple Konpeito","顺滑慢拖感受橡胶阻尼切入，竖切横切斜切都丝滑！":"Drag slowly for buttery rubber resistance—vertical, horizontal, or diagonal!","额外空罐助力通关":"Extra jar to help sort","香水柠檬":"Yuzu Lemon","魔法小锤续命":"Magic Hammer Revive","黄":"Yellow","黄油原味":"Classic Butter","黑糖珍珠捏":"Brown Sugar Boba","（慢拖感受橡胶阻尼切感）":"(Drag slowly for rubber slice feel)","慢拖感受橡胶阻尼切感）":"Drag slowly for rubber slice feel)","🌉 悬崖搭桥":"🌉 Cliff Bridge","悬崖搭桥":"Cliff Bridge","🌙 星月":"🌙 Moon & Star","星月":"Moon & Star","🌹 玫瑰":"🌹 Rose","玫瑰":"Rose","🌽 哗啦倒入 +65 粒金玉米!":"🌽 Poured +65 golden kernels!","哗啦倒入 +65 粒金玉米!":"Poured +65 golden kernels!","🍉 合出沙瓤大西瓜！奖励 +30💎！":"🍉 Giant Watermelon merged! Bonus +30💎!","合出沙瓤大西瓜！奖励 +30💎！":"Giant Watermelon merged! Bonus +30💎!","🍉 合成大西瓜":"🍉 Watermelon Merge","合成大西瓜":"Merge Melon","🍉 溢出警戒线啦！点下方「敲碎3球续命」继续玩":"🍉 Overflow warning! Tap \"Smash 3 Fruits\" below to continue","溢出警戒线啦！点下方「敲碎3球续命」继续玩":"Overflow warning! Tap \"Smash 3 Fruits\" below to continue","🍉 溢出警戒线啦！看广告敲碎 3 颗鲜果可续命":"🍉 Overflow warning! Watch an ad to smash 3 fruits & continue","溢出警戒线啦！看广告敲碎 3 颗鲜果可续命":"Overflow warning! Watch an ad to smash 3 fruits & continue","🍬 挑拣分类":"🍬 Candy Sort","挑拣分类":"Candy Sort","🍿 整锅爆成山啦! 点「再加一把」续爆!":"🍿 Pot overflowing! Tap \"Add Kernels\" to keep popping!","整锅爆成山啦! 点「再加一把」续爆!":"Pot overflowing! Tap \"Add Kernels\" to keep popping!","🍿 爆米花":"🍿 Popcorn","爆米花":"Popcorn","🎉 救出 3D 小鸭！通关奖励 +25💎":"🎉 3D Duck rescued! Reward +25💎","救出 3D 小鸭！通关奖励 +25💎":"3D Duck rescued! Reward +25💎","🎬 广告原地复活":"🎬 Ad Revive","广告原地复活":"Ad Revive","🎬 护盾续命":"🎬 Ad · Shield","护盾续命":"Shield Revive","🎬 清孔复活":"🎬 Ad · Clear","🐾 猫爪":"🐾 Cat Paw","猫爪":"Cat Paw","🐾 踩出深雪爪印!":"🐾 Deep paw print stamped!","踩出深雪爪印!":"Deep paw print stamped!","👆 轻点屏幕立即重开，或点下方「原地复活」":"👆 Tap screen to restart, or tap \"Revive\" below","轻点屏幕立即重开，或点下方「原地复活」":"Tap screen to restart, or tap \"Revive\" below","👇 点击蜡液压下 3D 浮雕黄铜章！":"👇 Tap the wax to press the 3D brass stamp!","点击蜡液压下 3D 浮雕黄铜章！":"Tap the wax to press the 3D brass stamp!","👇 长按屏幕伸长桥杆，松手放桥！":"👇 Hold to grow bridge, release to drop!","长按屏幕伸长桥杆，松手放桥！":"Hold to stretch the bridge, release to drop!","👑 王冠":"👑 Crown","💎 叮铃~ 碎晶摇晃!":"💎 Tinkle~ Crystals jingled!","叮铃~ 碎晶摇晃!":"Tinkle~ Crystals jingled!","💎 碎晶彩珠":"💎 Crystal Beads","碎晶彩珠":"Crystal Beads","💧 叮~ 珍珠气泡上浮!":"💧 Bloop~ Pearl bubbles rising!","叮~ 珍珠气泡上浮!":"Bloop~ Pearl bubbles rising!","💧 淬火中…":"💧 Quenching…","淬火中…":"Quenching…","💧 淬火开模":"💧 Quench & Unmold","淬火开模":"Quench & Unmold","💧 深海油滴":"💧 Deep Sea Oil","深海油滴":"Deep Sea Oil","💮 压下铜章":"💮 Press Stamp","压下铜章":"Press Stamp","📦 箱盖弹开！里面有宝贝!":"📦 Lid popped open! Surprise inside!","箱盖弹开！里面有宝贝!":"Lid popped open! Surprise inside!","📦 装箱消除 +25!":"📦 Box Cleared +25!","装箱消除 +25!":"Box Cleared +25!","🔒 被上层锁板挡住了，先拆上面的挡板哦！":"🔒 Blocked! Clear the upper panel first!","被上层锁板挡住了，先拆上面的挡板哦！":"Blocked! Clear the upper panel first!","🔔 叮~ 清脆玻璃音!":"🔔 Ding~ Crisp glass chime!","叮~ 清脆玻璃音!":"Ding~ Crisp glass chime!","🔥 倾倒注满模具":"🔥 Pour Into Mold","倾倒注满模具":"Pour Into Mold","🔥 极速熔融并倒模":"🔥 Quick Melt & Pour","极速熔融并倒模":"Quick Melt & Pour","🔥 熔金烧璃":"🔥 Forge & Glass","熔金烧璃":"Forge & Glass","🔥 融化并倒蜡":"🔥 Melt & Pour","融化并倒蜡":"Melt & Pour","🔨 木槌打麻糍":"🔨 Mochi Pound","🔨 魔法小锤敲碎 3 颗鲜果，空间大释放！":"🔨 Magic Hammer smashed 3 fruits! Space cleared!","魔法小锤敲碎 3 颗鲜果，空间大释放！":"Magic Hammer smashed 3 fruits! Space cleared!","🔩 拧螺丝救鸭":"🔩 Unscrew Duck","拧螺丝救鸭":"Screw Rescue","🔪 切橡皮":"🔪 Eraser Slice","切橡皮":"Eraser Cut","🕯️ 火漆印章":"🕯️ Wax Seal","火漆印章":"Wax Seal","😱 小鸭掉进峡谷啦！":"😱 The duck fell into the canyon!","小鸭掉进峡谷啦！":"The duck fell into the canyon!","😱 杆太短掉下悬崖啦！":"😱 Too short—fell off the cliff!","杆太短掉下悬崖啦！":"Too short—fell off the cliff!","😱 杆太长走过头掉悬崖啦！":"😱 Too long—overshot the cliff!","杆太长走过头掉悬崖啦！":"Too long—overshot the cliff!","😵 暂存孔塞满啦！可看激励视频清孔复活或重开":"😵 Dock full! Watch an ad to clear & revive, or restart","暂存孔塞满啦！可看激励视频清孔复活或重开":"Dock full! Watch an ad to clear & revive, or restart","😵 暂存孔塞满啦！点下方「清孔复活」或重开本关":"😵 Dock full! Tap \"Clear & Revive\" below or restart","暂存孔塞满啦！点下方「清孔复活」或重开本关":"Dock full! Tap \"Clear & Revive\" below or restart","😵 暂存孔满啦！试试磁铁清孔道具吧":"😵 Dock full! Try the Super Magnet boost!","暂存孔满啦！试试磁铁清孔道具吧":"Dock full! Try the Super Magnet boost!","🛡️ 护盾续命":"🛡️ Revive Shield","🧽 深度清洁":"🧽 Deep Clean","深度清洁":"Deep Clean","🪽 免费原地复活":"🪽 Free Revive","免费原地复活":"Free Revive","🪽 原地复活成功！看准距离再长按伸杆！":"🪽 Revived! Judge the gap, then hold to bridge!","原地复活成功！看准距离再长按伸杆！":"Revived! Judge the gap, then hold to bridge!","↩️ 悔步":"↩️ Undo","悔步":"Undo","⏩ 下一关":"⏩ Next","下一关":"Next","✋ 粗雪道":"✋ Wide Track","粗雪道":"Wide Track","✏️ 细雪笔":"✏️ Fine Tip","细雪笔":"Fine Tip","✦ 180° 翻转沙漏":"✦ 180° Flip","180° 翻转沙漏":"180° Flip","✨ 泡沫刷":"✨ Foam Brush","泡沫刷":"Foam Brush","✨ 清空天空":"✨ Clear Sky","清空天空":"Clear Sky","❄️ 下新雪铺平":"❄️ Fresh Snow","下新雪铺平":"Fresh Snow","❄️ 爱心":"❄️ Heart","爱心":"Heart","🌽 再加一把":"🌽 Add Corn","再加一把":"Add Kernels","🐾 爪印":"🐾 Paw","爪印":"Paw","💦 高压水枪":"💦 Power Jet","高压水枪":"Power Jet","💨 吹满天泡泡":"💨 Bubble Storm","吹满天泡泡":"Bubble Storm","🔄 换下一件":"🔄 Next Item","换下一件":"Next Item","🔄 换新橡皮":"🔄 New Eraser","换新橡皮":"New Eraser","🔄 换新锅":"🔄 Fresh Pot","换新锅":"Fresh Pot","🔄 重开":"🔄 Restart","重开":"Restart","🔄 重新开始":"🔄 Restart","重新开始":"Restart","🔄 重新挑战":"🔄 Retry","重新挑战":"Retry","🔄 重来":"🔄 Reset","重来":"Reset","🔔 轻敲玻璃":"🔔 Tap Glass","轻敲玻璃":"Tap Glass","🔥 大火连爆":"🔥 High Heat","大火连爆":"High Heat","🔪 刮泥铲":"🔪 Scraper","刮泥铲":"Scraper","🔪 阻尼慢切一片":"🔪 Slow Slice","阻尼慢切一片":"Slow Slice","+ 添加":"+ Add","添加":"Add","1000°C 灼热红刀":"1000°C Glowing Blade","100T 液压机 · 泡泡纸 · 弹弓打瓶 · 巨型气球":"100T Press · Bubble Wrap · Slingshot · Giant Balloon","117粒啵嗒剥空 · 露蜂窝玉米芯":"Pop 117 kernels · reveal honeycomb cob","19 款高拟真手作实拍 · 冰晶/薄蜡/珍珠/拉丝":"19 photoreal squishies · ice, wax, boba & stretch","22孔打孔 · 嘶啦撕断":"22-hole tear · crisp paper rip","24K 黄金百吨压头":"24K Gold 100T Press","26 颗冰块叮叮当当碰杯清凉":"26 clinking ice cubes in chilled glass","2分钟前":"2m ago","3D 冰晶棱镜 · 叮咔劈裂":"3D ice prism · crisp shatter","3D 立体横截面 · 熔岩内核":"3D cross-section · molten core","3D 鲜果自由切":"3D Fruit Slicer","3D不锈钢刨刀 · 削出超长卷皮":"3D steel peeler · long smooth ribbons","3D卷笔刀 · 小刀手削雪松屑":"3D sharpener · hand-carved cedar curls","3D水晶":"3D Crystal","4 款实拍鲜花 · 白玉石杵研汁":"4 real flowers · jade pestle crush","4档切薄黄瓜/莲藕 · 撕豆筋掐银芽":"4-speed veggie chop · snap beans & sprouts","5材质":"5 Textures","5种纯柴火噼啪 · 可开粉噪音":"5 wood fires · optional pink noise","6 材质拟音 · 功德 +1 静心":"6 materials · Karma +1 zen tap","68 颗水宝宝 · 打气扎针满屏爆":"68 water beads · inflate & pop splash","6景助眠":"6 Sleep Scenes","7款铃":"7 Chimes","9 款鲜果二级分类 · 爆汁/拉丝/水晶":"9 real fruits · juicy, gooey & crystal","9款鲜果":"9 Fruits","ASMR师":"ASMR Pro","· 含金箔盲盒糖":"· Gold-foil mystery candy","含金箔盲盒糖":"Gold-foil mystery candy","⏸ 停止连敲":"⏸ Stop Auto","停止连敲":"Stop Auto","▶ 开启声音":"▶ Play Sound","开启声音":"Play Sound","▶ 自动连敲":"▶ Auto Tap","自动连敲":"Auto Tap","⚙️ 按住研磨":"⚙️ Hold to Grind","按住研磨":"Hold to Grind","⚡ 一键嘎嘣裂":"⚡ Quick Crack","一键嘎嘣裂":"Quick Crack","⚡ 涡轮大喷头+20s":"⚡ Turbo Jet +20s","涡轮大喷头+20s":"Turbo Jet +20s","⚡涡轮":"⚡Turbo","涡轮":"Turbo","✨ 再切一根":"✨ Slice Another","再切一根":"Slice Another","✨ 再来一颗":"✨ New One","再来一颗":"New One","✨ 再磨一份":"✨ Grind Again","再磨一份":"Grind Again","✨ 去逛逛全部玩具":"✨ Browse All Toys","去逛逛全部玩具":"Browse All Toys","✨ 完整果仁已剥出！点果仁收进碗":"✨ Whole nut peeled! Tap to collect","完整果仁已剥出！点果仁收进碗":"Whole nut peeled! Tap to collect","✨ 换新支":"✨ New Stick","换新支":"New Stick","✨ 撒碎金箔":"✨ Add Gold Foil","撒碎金箔":"Add Gold Foil","✨ 金箔已加":"✨ Gold Added","金箔已加":"Gold Added","❤️ 已赞":"❤️ Liked","已赞":"Liked","❤️ 我的收藏":"❤️ My Favorites","我的收藏":"My Favorites","➕ 加空罐":"➕ Extra Jar","加空罐":"Extra Jar","一捏咔嚓 · 青提爆汁":"Crispy crunch · juicy green grape","下雨":"Rain","下雨 雨声 雷声 远雷 闪电 开窗 关窗 花田 微风 小雪 暴雪 小溪 溪水 海浪 海洋 白噪音 助眠":"rain thunder storm window breeze snow stream ocean waves white noise sleep","云朵狐":"Cloud Fox","今天已经给这位好友点过赞啦 ❤️":"Already liked this friend today ❤️","今日分享已超额，明天再来，可看广告领 +60💎":"Daily share limit reached. Watch an ad for +60💎","今日分享领积分已超额，明天再来哦 ✨":"Daily share rewards claimed. Come back tomorrow ✨","今日多巴胺解压指数":"Today's ASMR Chill Index","今日已领 ✓":"Claimed ✓","你已经给这个新品投过票啦 💛":"You already voted for this toy 💛","先写下你想加的新玩具或吐槽建议吧 ✍️":"Write a toy idea or feedback first ✍️","免费领畅玩积分":"Free Gems","免费领高额积分":"Claim Bonus Gems","关窗闷暖":"Window Closed · Cozy","关窗闷润":"Window Closed · Muffled","冰晶":"Ice","冰晶糖霜碎裂 · 晶冻拉丝":"Frosting crackle · jelly stretch","冰晶脆脆鲨":"Crispy Shark","冰杯":"Ice Cup","冰淇淋厚膏 · 自由加珠子亮粉":"Thick gelato slime · add beads & glitter","冰糖葫芦":"Tanghulu","冰糖葫芦 · 手剥玉米 · 打麻糍 · 撕胶带 · 割韭菜":"Tanghulu · Corn Peel · Mochi · Tape Rip · Chives","凹凸蜡壳 · 红心咸蛋流油":"Textured wax shell · rich salted yolk","凹陷":"Dent","分享给好友一起玩":"Share with Friends","切出爆汁":"Juicy Slice","切切乐专属 · 炽热红光刀锋 + 火星四溅":"Slicers only · glowing hot blade + sparks","切切乐专属 · 霓虹等离子光束劈裂星球":"Slicers only · neon plasma beam","切口红":"Lipstick","切换个性头像":"Change Avatar","切水果 西瓜 葡萄 草莓 蜜桃 猕猴桃 牛油果 火龙果 柠檬 水晶果":"slice fruit watermelon grape strawberry peach kiwi avocado dragonfruit lemon crystal","切菜":"Veggies","切菜 择菜 蔬菜 黄瓜 胡萝卜 莲藕 紫洋葱 四季豆 青菜 上海青 豆芽 银芽":"chop veggies cucumber carrot lotus onion green beans bok choy sprouts","划火柴点亮":"Strike Match","划火柴点烛":"Match Candle","划燃木火柴 · 竹片芯噼啪火星":"Strike wooden match · crackling wood wick","刚刚":"Just now","初次解压":"First Relax","刮彩妆":"Makeup","刮珠光眼影":"Eyeshadow Scrape","削果皮/蔬菜":"Fruit Peeler","削皮 刨皮 苹果 芒果 萝卜 土豆 蔬菜":"peel apple mango radish potato veggie","削铅笔工坊":"Pencil Sharpener","助眠":"Sleep","千层手工皂 · 3D 螺旋肥皂卷":"Layered soap · 3D spiral soap curls","压板一压一放 · 脆爆连响":"Press & release · rapid crunchy pops","厚巧脆壳 · 锯齿分层掰块":"Thick choco shell · crisp snap layers","去许愿":"Go","去许愿箱点菜 / 投票":"Vote & Wish New Toys","双排 8 颗 · 紫浆爆满袋":"8 plump berries · juicy purple burst","双模式":"2 Modes","可用积分":"Gems","史莱姆":"Slime","史莱姆 泥 珠子 亮粉 奶油 冰淇淋":"slime clay beads glitter cream gelato","同步显示在左上角":"Shown in top-left avatar","咔嗒磕裂蛋壳 · 滑出Q弹金蛋黄":"Crack eggshell · bouncy golden yolk","咔嚓掰断成块 · 掉满脆渣":"Snap into chunks · crispy crumbs","咔嚓踩裂冰湖薄冰 · 落水涟漪":"Crack thin lake ice · water ripples","咸鸭蛋揉成一团流油太上头了哈哈":"Salted egg squishy is so addictive!","啪啪":"Pop","声控":"ASMR","多巴胺":"Colorful","多巴胺键盘":"Mech Keyboard","头像已更换 ✨":"Avatar updated ✨","奢华金管口红 · 丝绒膏体切片":"Gold-tube lipstick · velvet slices","好友解压排行榜":"Friends Leaderboard","好评":"Love","完美鲜椰子":"Fresh Coconut","实拍向日葵 · 碾出金粉蜜":"Real sunflower · golden nectar crush","实拍绣球团 · 爆星空紫汁":"Real hydrangea · starry purple juice","实拍花":"Real Flowers","实拍重瓣花 · 石杵碾花膏":"Double peony · stone pestle paste","实拍鲜玫瑰 · 榨出红汁":"Real red rose · crimson petal juice","左右滑动割韭菜 · 或一键横扫":"Swipe to reap chives · or sweep all","巨球爆":"Pop","已切换为单声道":"Switched to Mono Audio","已切换为简体中文 🇨🇳":"Switched to Chinese","已切换回标准默认道具":"Switched back to default tool","已实时检索全部解压玩具":"Searching all 79 ASMR toys","已收藏":"Favorited","已收集":"Collected","已静音暂停":"Muted & Paused","布丁熊":"Pudding Bear","常玩":"Top","干果 核桃 开心果 板栗 夏威夷果 捏壳":"nuts walnut pistachio chestnut macadamia crack shell","平铺 ▾":"Grid ▾","广告加载失败，请稍后重试":"Ad failed to load. Please try again","广告加载失败，请稍后重试或分享给好友领积分 💡":"Ad failed to load. Try again or share for gems 💡","广告暂时不可用，请稍后重试":"Ad unavailable right now. Please retry","开窗凛冽":"Window Open · Crisp Air","开窗清冽":"Window Open · Fresh","弹珠/钢珠打彩沙罐·空瓶·锡罐·陶罐":"Shoot sand jars, bottles, tins & pottery","强迫症":"OCD","强迫症极致舒爽":"Ultra OCD Satisfaction","当前在「我的收藏」中筛选":"Filtering in My Favorites","彩虹刨肥皂":"Rainbow Soap","心动收藏":"Favorites","想玩切水晶草莓和碾碎真玫瑰花！":"Crystal strawberry & rose crushing!","我":"Me","我的实时排名":"My Live Rank","戴上耳机听 3D 立体声脆皮咔嚓声":"Wear headphones for 3D stereo ASMR","手机扫码 · 立即免费捏一捏":"Scan to play free on mobile","扎爆大水球":"Water Balloon","打气":"Pump","打满气再一针扎爆":"Inflate full, then pop with a pin","投递心愿":"Post Wish","投鲜果冰块 · 高速旋涡打奶昔":"Drop fruit & ice · blend smooth shakes","折射棱镜 · 叮咔脆响":"Crystal prism · crisp clink","抹茶研磨师":"Matcha Grinder","拉丝":"Stretch","按住 100T 液压机极限压爆":"Hold 100T press to crush flat","按住缓慢将道具压入软底座":"Hold to sink items into soft clay","按你的常玩热度自动生成":"Auto-generated from your top toys","按满整板自动翻面":"Pop all bubbles to auto-flip","捏捏全系专属 · 爆浆果酱自带七彩流光闪粉":"Squishies only · rainbow glitter jam burst","捏捏王":"Squish King","捏碎干果壳":"Crack Nuts","换个关键词试试，或点下面热门标签直达：":"Try another keyword or tap a popular tag:","掰断":"Snap","掰粉笔 粉笔 树枝 枯枝 竹子 竹节":"snap chalk twig branch bamboo break","揉晃听晶珠碰撞声":"Shake & squish to hear crystal beads clink","摇晃感应:开":"Shake: ON","摇晃手机":"Shake","摇铃 风铃 果壳 贝壳 樱花 圣诞 招财 金铃 铜铃":"chime bell shell sakura brass wind chime","撕净橘络 · 晶莹果肉":"Peel white pith · glossy citrus pulp","撕封箱胶带":"Tape Rip","撕棉质票根":"Tear Ticket","支持多指狂按 · 点拧麻花绞爆":"Multi-touch pop · twist to burst all","收藏 ≥1 款":"Fav ≥1 toy","收藏家":"Collector","收起 ▴":"Swipe ▴","收起为横滑橱窗 ▴":"Collapse to Swipe ▴","敲蓝冰取宝":"Blue Ice Gem","敲鸡蛋 打蛋 蛋黄 蛋白 煎蛋":"crack egg yolk fried egg shell","新品":"NEW","新手":"Rookie","明天再来":"Tomorrow","星河闪粉爆浆特效":"Galaxy Glitter Jam FX","暂时没有可用广告，请稍后再试 💡":"No ads available right now. Try later 💡","暂时没有可用广告，请稍后再试或分享领积分 💡":"No ads right now. Try later or share 💡","木鱼":"Zen","杏仁酥壳咔嚓 · 绵实奶油":"Crispy almond shell · soft cream","极光小木鱼":"Aurora Muyu","极舒适":"Ultra Chill","果壳摇铃/贝壳风铃/樱花风铃/铜铃":"Nut shaker, shell, sakura & brass bells","柴火噼啪 · 竹芯蜡烛 · 雨雪海浪自然声景 · 木鱼":"Campfire · Wood Candle · Rain & Waves · Muyu","核桃/开心果/板栗 · 嘎嘣爆壳出仁":"Walnut, pistachio & chestnut · crisp crack","梦幻":"Dreamy","榨汁机 破壁机 果汁 奶昔 冰块":"blender juicer smoothie ice fruit","横截面":"3D Cut","横滑橱窗 ▴":"Swipe ▴","每块厚约":"Each ~","每日首次点赞 +5💎":"First daily like +5💎","每片约":"Slice ~","水彩 油画 奶油 矿石 色粉 调色 混色 刮刀 画笔":"watercolor oil paint cream pigment palette spatula brush","水彩晕染 · 奶油膏刮刀 · 矿石研粉":"Watercolor blend · cream knife · mineral grind","水晶玻璃果":"Crystal Fruit","水波荡漾 · 扎破炸满屏清凉水花":"Wobbly water · pop for splash shower","汽水罐/水晶球/口红/粉笔/花泥":"Soda can, crystal ball, lipstick, chalk & foam","治愈调色盘 · 蓝冰取宝 · 刮眼影 · 切口红":"Palette · Blue Ice · Eyeshadow · Lipstick","沿虚线孔眼一撕到底":"Rip cleanly along the dotted line","流心":"Gooey","液压机专属 · 尊贵金光压头 + 1.8倍效率":"Press only · golden head + 1.8x crush speed","深陷指印 · 松软慢回弹":"Deep finger press · slow-rise rebound","清脆":"Crisp","清脆立体摇铃":"3D Chimes & Bells","湿土晨露 · 一茬接一茬":"Dewy soil · fresh regrowing chives","灌水":"Water","火柴 蜡烛 香薰 竹芯 火星 助眠 烛火":"match candle wood wick sparks sleep flame","炫酷":"Epic","炸水球":"Pop","点击玩具卡片右下角或游玩页顶部的 ♡，把最爱的解压玩具收进专属收藏夹～":"Tap ♡ on any toy card or header to save your favorites!","点卡片右下角或游玩页顶部的 ♡ 随时收藏/取消":"Tap ♡ anytime to favorite or unfavorite","点按或滑动掰碎":"Tap or swipe to snap","热心好友":"Bestie","热门":"Hot","爆款":"Hit","爆汁":"Juicy","爆浆":"Burst","爆浆王":"Pop Master","猜谜":"Guess","玉米奶浆爆裂 · 脆蜡壳":"Sweet corn cream burst · crisp wax","玩具图鉴":"Toy Dex","玩具屋":"Toy Box","玻璃":"Glass","珍珠":"Boba","琉璃玻璃块":"Glass Block","瓦楞快递箱 · 3 材质滋啦撕":"Cardboard box · 3 crisp tape types","瓷盘擦山药 · 手摇磨咖啡/擂钵":"Grate yam · hand-mill coffee & mortar","田园切择菜":"Garden Veggies","百级大师":"Lv.100 Master","看 1 次免费激励广告":"Watch 1 Rewarded Ad","真橘络糖蜡壳 · 酸甜爆汁":"Citrus wax shell · sweet-tart juice","砍地球/月球 · 9 款鲜果自由切 · 肥皂":"Earth & Moon · 9 3D Fruits · Soap Carve","砍地球地核":"Slice Earth Core","砍月球月核":"Slice Moon Core","研磨 山药 咖啡豆 黑芝麻 抹茶 擂钵 磨豆机":"grind yam coffee sesame matcha mortar mill","破万爽感":"10K Chill","破壁榨汁机":"Fruit Blender","砸裂晶莹大冰 · 解冻蓝钻玫瑰":"Smash clear ice · free blue diamond rose","硬壳白肉 · 椰汁飞溅":"Hard shell · fresh coconut splash","碗沿敲鸡蛋":"Crack Eggs","立体地质切面 · 月壳直切月核":"3D lunar layers · crust to core","篝火 炉火 烧火 柴火 噼啪 粉噪音 助眠":"campfire fireplace wood crackle pink noise sleep","粉绿渐变 · 拉丝慢回弹":"Pink-green ombre · slow stretch","糖霜晶粒 · 冰糖脆响":"Sugar crystals · icy crunch","糯叽叽超长拉丝 · 揉团":"Chewy long cheese pull · knead","糯米团":"Mochi","给好友点赞":"Like Friend","翡翠海葡萄":"Sea Grapes","肥皂卷":"Soap","脆响":"Snap","脆白/彩粉笔 · 枯枝竹节咔嚓断":"Chalk, dry twigs & bamboo · crisp snap","脆边流心蛋黄 · 薄蜡脆响":"Crispy edge · runny yolk wax pop","膨胀":"Inflate","自然白噪音":"Nature Sounds","芋泥":"Taro","芝麻脆皮 · 金沙流心":"Sesame crust · golden molten yolk","花岗岩臼咚噗叽 · 黄豆粉软糯":"Granite mortar pound · soft mochi","草莓兔":"Berry Bunny","蓝紫绣球花":"Blue Hydrangea","薄冰":"Ice","薄蜡":"Wax","薄蜡脆壳 · 满袋 Q 弹珍珠":"Thin wax shell · chewy boba pearls","薄蜡起皮 · 绵密哑光芋泥":"Flaky wax shell · creamy taro paste","观看完整视频才可领取奖励哦 🎬":"Watch the full ad to claim your reward 🎬","解压值 ≥100":"Pts ≥100","解压值 ≥1万":"Pts ≥10K","解压成就勋章":"ASMR Achievements","解锁 ≥50 款":"Unlock ≥50 toys","请输入好友 ID 或昵称哦～":"Enter a friend ID or nickname","请长按上方海报图片直接保存到相册 📸":"Long-press poster above to save 📸","调色盘":"Palette","豪横":"VIP","赛博激光光刃":"Cyber Laser Blade","超人气":"Popular","超大气球 · 吹到饱满一针炸彩带":"Giant balloon · pump full & pop confetti","超爽":"Lit","越切越清晰 · 6 款图鉴":"Slice to reveal · 6 cute animals","软萌猫":"Soft Cat","软萌芝士球":"Cheese Ball","软陶猜动物":"Clay Animal Cut","轻戳气球瞬间爆裂":"Tap balloon to pop instantly","还没有收藏的玩具":"No favorite toys yet","这位好友已经在你的列表里啦 ✨":"Friend is already in your list ✨","透明泡泡膜 & 彩虹按按乐":"Bubble Wrap & Rainbow Pop-It","酥壳":"Flaky","重瓣鲜牡丹":"Lush Peony","金属刮刀刮穿露铁皮 · 珠光粉":"Metal scraper · hit pan on shimmer","铜锅熬糖 · 晶莹脆壳咔嚓咬":"Copper pot syrup · crisp amber crunch","镰刀割韭菜":"Reap Chives","限定":"VIP","限定玩具永久解锁":"Permanent Toy Unlock","隐私政策":"Privacy Policy","雨夜听风猫":"Rainy Cat","雨窗开关 · 花田/雪夜/小溪/海浪":"Rain window · meadow, snow, stream & waves","霜白冰晶花瓣 · 花蜜拉丝":"Frosted ice petals · stretchy nectar","静心":"Zen","静谧助眠中":"Calm Sleep Mode","香薰":"Candle","骨瓷滚豆 · 笔直串满":"Porcelain beads · stack straight","高清分享海报已保存 📸":"HD Share Poster Saved 📸","麻将音轴 · 磁吸推牌旋钮":"Thocky keys · magnetic slider & dial","；限定玩具可看 1 次广告或直接用积分永久解锁。":". Exclusive toys unlock forever via 1 ad or gems.","限定玩具可看 1 次广告或直接用积分永久解锁。":"Exclusive toys unlock forever via 1 ad or gems.","🌙 粉噪:强":"🌙 Pink Noise: High","粉噪:强":"Pink Noise: High","🌬️ 开窗中 · 点此关窗":"🌬️ Window Open · Close","开窗中 · 点此关窗":"Window Open · Close","🌬️ 轻拂微风":"🌬️ Gentle Breeze","轻拂微风":"Gentle Breeze","🌰 下一颗干果":"🌰 Next Nut","下一颗干果":"Next Nut","🌹 仿真鲜花碾碎馆":"🌹 Real Flower Crushing","仿真鲜花碾碎馆":"Real Flower Crushing","🌿 写实美食 & 强迫症馆":"🌿 Food & OCD Crafts","写实美食 & 强迫症馆":"Food & OCD Crafts","🍓 脆皮捏捏 & 冰晶壳":"🍓 Crispy Squishies & Ice","脆皮捏捏 & 冰晶壳":"Crispy Squishies & Ice","🍬 手扯拉丝龙须糖":"🍬 Candy Pull","手扯拉丝龙须糖":"Candy Pull","🎈 下一个巨球":"🎈 Next Balloon","下一个巨球":"Next Balloon","🎧 粉噪:柔":"🎧 Pink Noise: Soft","粉噪:柔":"Pink Noise: Soft","🎧 耳机立体声定位已开启":"🎧 3D Stereo Audio Enabled","耳机立体声定位已开启":"3D Stereo Audio Enabled","🎨 挤爆油画颜料":"🎨 Paint Pop","挤爆油画颜料":"Paint Pop","🎨 调色 · 敲冰 · 彩妆":"🎨 Paint · Ice · Makeup","调色 · 敲冰 · 彩妆":"Paint · Ice · Makeup","🎬 加空罐":"🎬 Ad · +1 Jar","🎬 敲碎3球续命":"🎬 Ad · Smash 3","敲碎3球续命":"Smash 3 Fruits","🎬 涡轮大喷头+20s":"🎬 Ad · +20s","🎬 磁铁清1组":"🎬 Ad · Magnet","磁铁清1组":"Magnet Clear","👍 已给好友送上今日份多巴胺！":"👍 Sent good vibes to your friend!","已给好友送上今日份多巴胺！":"Sent good vibes to your friend!","👍 点赞":"👍 Like","点赞":"Like","👍 点赞成功！每日首次互动 +5💎":"👍 Liked! First daily like +5💎","点赞成功！每日首次互动 +5💎":"Liked! First daily like +5💎","👐 双手对称掰":"👐 2-Hand Snap","双手对称掰":"2-Hand Snap","💡 玩法消耗参考：经典泡泡/木鱼":"💡 Cost guide: Classics","玩法消耗参考：经典泡泡/木鱼":"Cost guide: Classics","💡 许愿":"💡 Wish","许愿":"Wish","🔧 建议":"🔧 Tip","建议":"Tip","💥 咔嚓掰一截":"💥 Snap Piece","咔嚓掰一截":"Snap Piece","💥 巨型气球炸裂！点「下一个巨球」继续连扎！":"💥 Giant balloon popped! Tap Next Balloon!","巨型气球炸裂！点「下一个巨球」继续连扎！":"Giant balloon popped! Tap Next Balloon!","💥 液压 · 泡泡 · 弹弓":"💥 Press · Pop · Slingshot","液压 · 泡泡 · 弹弓":"Press · Pop · Slingshot","💧 再来一水球":"💧 Next Balloon","再来一水球":"Next Balloon","💧 水球炸裂！清凉水花四溅，点「再来一水球」再扎一颗！":"💧 Splashed! Tap Next Balloon for more!","水球炸裂！清凉水花四溅，点「再来一水球」再扎一颗！":"Splashed! Tap Next Balloon for more!","📌 许愿纸条已投递！今日许愿积分已领完，明天再来领 💎":"📌 Wish posted! Daily gem limit reached 💎","许愿纸条已投递！今日许愿积分已领完，明天再来领 💎":"Wish posted! Daily gem limit reached 💎","📤 分享海报邀请好友 (+30💎)":"📤 Share Poster (+30💎)","分享海报邀请好友 (+30💎)":"Share Poster (+30💎)","📤 已复制分享口令！今日领积分已超额，明天再来 ✨":"📤 Link copied! Daily reward limit reached ✨","已复制分享口令！今日领积分已超额，明天再来 ✨":"Link copied! Daily reward limit reached ✨","📤 转发给好友":"📤 Share with Friends","转发给好友":"Share with Friends","📸 生成我的战绩海报":"📸 Create Score Poster","生成我的战绩海报":"Create Score Poster","📼 捏爆纳米泡泡":"📼 Nano Tape","捏爆纳米泡泡":"Nano Tape","🔄 翻面复原":"🔄 Flip & Reset","翻面复原":"Flip & Reset","🔇 粉噪:关":"🔇 Pink","粉噪:关":"Pink Noise: OFF","🔊 聆听中":"🔊 Listening","聆听中":"Listening","🔍 在全部玩具中搜索":"🔍 Search all 79 toys","在全部玩具中搜索":"Search all 79 toys","🔥 我最爱玩的解压 Top 4":"🔥 My Top 4 Favorite Toys","我最爱玩的解压 Top 4":"My Top 4 Favorite Toys","🔥 治愈助眠中":"🔥 Cozy Fire Active","治愈助眠中":"Cozy Fire Active","🔥 热门爆款解压橱窗":"🔥 Trending ASMR Showcase","热门爆款解压橱窗":"Trending ASMR Showcase","🔥 篝火 · 烛火 · 自然":"🔥 Fire · Candle · Nature","篝火 · 烛火 · 自然":"Fire · Candle · Nature","🔨 敲碎3球续命":"🔨 Smash 3 Fruits","🔪 切一片":"🔪 Slice","切一片":"Slice","🔪 按住连切":"🔪 Hold to Slice","按住连切":"Hold to Slice","🔪 星球切面 & 3D鲜果":"🔪 Slice Planets & 3D Fruit","星球切面 & 3D鲜果":"Slice Planets & 3D Fruit","🔪 砍/连切":"🔪 Slice","砍/连切":"Slice","🕯️ 刮开火漆印章":"🕯️ Wax Seal","刮开火漆印章":"Wax Seal","😍 好评":"😍 Love","🥥 换椰子":"🥥 New Coconut","换椰子":"New Coconut","🧀 拉丝瀑布芝士":"🧀 Cheese Pull","拉丝瀑布芝士":"Cheese Pull","🧱 推倒千块多米诺":"🧱 1000 Dominoes","推倒千块多米诺":"1000 Dominoes","🧲 磁铁清1组":"🧲 Magnet","🪟 关窗中 · 点此开窗":"🪟 Window Closed · Open","关窗中 · 点此开窗":"Window Closed · Open","📤 今日分享已超额 · 明天再来":"📤 Daily share limit reached","今日分享已超额 · 明天再来":"Daily share limit reached","脆皮砂糖橘":"Tangerine","脆皮巧贝果":"Choco Bagel","酥脆曲奇":"Cookie","按住往两边斜拉！两半焦香烤年糕弹力拉开，中间拉出超长芝士瀑布拉丝！":"Drag outward in any direction! Pull the toasted mochi halves apart for an endless molten cheese waterfall!","揉拉":"Stretch","挤爆":"Pop","爆浆拉丝":"Gooey Pull","爆汁饱满":"Juicy Burst","软糯Q弹!":"Bouncy & Soft!","啵叽爆汁!":"Juicy Pop!","揉扁拉丝爆浆!":"Gooey Cheese Pull!","整颗挤爆多汁!":"Full Juicy Burst!","↓ 拖入平底红铜锅转圈裹满琥珀糖衣 ↓":"↓ Dip into the copper skillet to coat in amber glaze ↓","Q弹珍珠":"Chewy Boba","绵密拉丝":"Gooey Pull","软弹流心":"Runny Yolk","软瓣爆汁":"Juicy Citrus","爆粒奶浆":"Creamy Corn","Q弹爆汁":"Juicy Pop","Q 弹软糯黑糖麻薯：一捏滚出满袋油亮黑糖珍珠，按住拖曳拉出浓稠焦糖拉丝！":"Chewy brown-sugar boba mochi! Squish out glossy pearls and pull thick caramel strands!","软绵芋泥夹心拉丝奶酪！用力揉扁涌出绵密紫芋泥，按住外拉出超长奶酪拉丝！":"Velvety taro & stretchy cheese! Squish creamy taro paste and drag for endless cheese pulls!","Q 弹嫩蛋白 + 溏心太阳蛋黄！轻戳挤破蛋黄膜，金黄流心顺着蛋白满袋漫流！":"Bouncy egg white & runny sunny yolk! Poke the yolk to flood smooth golden lava!","饱满多汁鲜橘瓣！软压挤爆清透酸甜橘汁与晶莹果粒，绝不碎成硬渣！":"Plump juicy tangerine segments! Soft-press to burst sweet citrus juice droplets!","一捏崩出饱满甜玉米粒与浓稠玉米奶浆，拖曳拉出香甜玉米奶丝！":"Pop whole sweet corn kernels with creamy corn milk and glossy strands!","薄皮多汁鲜青提！软弹捏爆 8 颗青提，翠绿果汁果胶满袋爆流拉丝！":"Thin-skin green grapes! Soft-pop all 8 grapes for emerald juice and glossy pulls!","软弹薄皮鲜蓝莓！揉挤爆出满袋浓郁紫蓝莓果酱，往外拉出果酱拉丝！":"Juicy soft-skin blueberries! Squish rich violet berry jam and pull glossy jam strands!","🔄 重玩":"🔄 Reset","👆 轻点屏幕立即重新挑战":"👆 Tap anywhere to retry","🔊 粉噪:开":"🔊 Pink","超长拉丝!":"Super Stretch!","芝士瀑布!":"Cheese Pull!","拆袋":"Unwrap","套袋":"Bag It","已拆袋":"Unwrapped","砍地球":"Earth","灼热红刀":"Glowing Blade","黄金百吨压头":"Gold 100T Press","24K 黄金熔铸":"24K Gold Forge","黄金熔铸":"Gold Forge","砍月球":"Moon","晶莹凝壳中...":"Glaze hardening...","关":"OFF","全部收起 ▴":"Swipe View ▴","🌟 新品":"🌟 New","🌟 新品上线":"🌟 New","⚡ 烧脑闯关":"⚡ Puzzles","熔金锻银":"Molten Forge","新品上线":"New Arrivals","🎬 看广告涡轮+20s":"🎬 Ad · +20s","⚡ 涡轮已启用":"⚡ Turbo Active","🔪 切开3果续命":"🔪 Slice 3 Fruits","🎬 看广告切3果":"🎬 Ad · Slice 3","魔法果刀续命":"Magic Blade Revive","切开 3 颗挡路鲜果":"Slice 3 blocking fruits","🔪 魔法果刀切开 3 颗鲜果，空间大释放！":"🔪 Magic Blade sliced 3 fruits! Space cleared!","🍉 溢出警戒线啦！看广告切开 3 颗鲜果可续命":"🍉 Overflow! Watch an ad to slice 3 fruits & revive","🍉 溢出警戒线啦！点下方「切开3果续命」继续玩":"🍉 Overflow! Tap \"Slice 3 Fruits\" below to continue","① 刮泥铲刮净 → ② 泡沫刷涂满 → ③ 高压水枪冲净，三步焕新！":"Step 1 Scrape Mud → Step 2 Foam Coat → Step 3 Power Rinse!","① 🔪 刮泥铲":"① 🔪 Scraper","① 刮泥铲":"① Scraper","✅ 刮泥铲":"✅ Scraper","② ✨ 泡沫刷":"② ✨ Foam Brush","② 泡沫刷":"② Foam Brush","🔒 泡沫刷":"🔒 Foam Brush","✅ 泡沫刷":"✅ Foam Brush","③ 💦 高压水枪":"③ 💦 Water Jet","③ 高压水枪":"③ Water Jet","🔒 高压水枪":"🔒 Water Jet","✅ 高压水枪":"✅ Water Jet","⏩ 下一件":"⏩ Next Item","✅ 第1步 刮泥 100%!":"✅ Step 1 Scraped 100%!","✅ 刮泥完成！自动切换「✨ 泡沫刷」涂满泡沫！":"✅ Mud cleared! Switched to ✨ Foam Brush — coat it all!","🫧 第2步 打泡 100%!":"🫧 Step 2 Foamed 100%!","🫧 泡沫涂满啦！自动切换「💦 高压水枪」冲净焕新！":"🫧 Foam coated! Switched to 💦 Water Jet — rinse spotless!","✨ 三步完美修复 100%!":"✨ 3-Step Restore 100%!","✨ 这件已经 100% 焕然一新啦，点「下一件」继续清洁吧！":"✨ Already 100% spotless! Tap Next Item to keep cleaning!","⚡ 涡轮大刷头已激活！+20 秒加倍提速！":"⚡ Turbo Nozzle Active! +20s & 2x Speed!","不对哦，再切一刀看看~":"Not quite — slice again!","🎬 看广告敲3球":"🎬 Ad · Smash 3","✅ 已续命(请重开)":"✅ Revive Used","🎬 看广告磁铁":"🎬 Ad · Magnet","🎬 看广告复活":"🎬 Ad · Revive","✅ 已复活(请重开)":"✅ Revive Used","✅ 已复活":"✅ Revive Used","🎬 看广告护盾":"🎬 Ad · Shield","🎬 看广告加罐":"🎬 Ad · +1 Jar","✅ 已加罐":"✅ Jar Added","本局已使用过 1 次复活，点「重新挑战」再来一局吧 ✨":"Revive already used this run. Tap Retry for a fresh run!","本关已使用过 1 次清孔复活，点「重开」再来一局吧 ✨":"Revive already used on this level. Tap Retry to start fresh!","本关已启用过涡轮大喷头 +20s 啦 ⚡":"Turbo Jet +20s is already active on this level!","本局已使用过 1 次续命，点「重新开始」再来一局吧 🍉":"Revive already used this run. Tap Restart for a fresh game!","👆 按住不放伸长桥杆，松手再放桥！":"👆 Hold down to grow the bridge, then release!","📱 点此开启摇晃":"📱 Enable Shake","✅ 摇晃已开·点关":"✅ Shake ON · Off","👆 点左下角开启手机摇晃":"👆 Tap below to enable phone shake","📱 摇晃已开启·晃动发声":"📱 Shake ON · Shake phone to ring","甩滑屏幕或点左下角开启摇晃":"Swipe screen or tap below to shake","📱 摇晃已开启·晃动听叮当":"📱 Shake ON · Shake phone to clink","📱 摇晃感应已开启！晃动手机即可叮铃铃响！":"📱 Shake sensor ON! Shake your phone to ring!","📱 摇晃感应已开启！晃动手机听清脆冰块叮当！":"📱 Shake sensor ON! Shake your phone to clink the ice!","🔔 摇响铃铛":"🔔 Shake Chime","划动或点按钮摇响风铃":"Swipe or tap to ring the chime","甩滑冰杯或点下方摇冰听叮当":"Swipe or tap Shake Cup to clink","👆 按住不放伸长桥杆，松手搭桥！":"👆 Hold down to grow the bridge, then release!","深度清洁 · 合成大西瓜 · 悬崖搭桥 · 拧螺丝 · 糖果分类":"Deep Clean · Merge Watermelon · Cliff Bridge · Screw Rescue · Candy Sort","🎉 救出 3D 小鸭！通关 +100 解压值 ✨":"🎉 3D Duck Rescued! +100 Relax Pts ✨","✨ 泥巴刮净啦！已自动切换泡沫刷去污渍 🫧":"✨ Mud cleared! Switched to Soap Brush — scrub the stain! 🫧","🫧 污渍瓦解啦！已自动切换高压水枪冲净 💦":"🫧 Stain lifted! Switched to Pressure Washer — rinse clean! 💦","🍉 合出沙瓤大西瓜！解压值暴涨 ✨":"🍉 Giant Watermelon Merged! Huge Relax Boost ✨","咸鸭蛋":"Salted Egg","黑糖珍珠":"Boba Tea","爆浆糯玉米软捏":"Sweet Corn Squishy","糯玉米":"Sweet Corn","蛋黄酥":"Yolk Pastry","按碎芝麻脆皮爆出滚烫金沙流心，双指一起挤爆浆更解压！":"Crack the sesame crust for golden salted-yolk lava — pinch with two fingers for extra burst!","爆汁鲜嫩砂糖橘":"Juicy Tangerine","砂糖橘":"Tangerine","山茶花":"Camellia","脆贝果":"Choco Bagel","Q弹爆汁鲜青提":"Juicy Green Grape","青提":"Green Grape","琥珀糖":"Ice Candy","软弹流心荷包蛋":"Runny Fried Egg","荷包蛋":"Fried Egg","爆浆多汁蓝莓":"Juicy Blueberry","曲奇":"Cookie","马卡龙":"Macaron","蜂蜜面包":"Honey Brioche","手作芋泥奶酪软球":"Taro Cheese Ball","芋泥球":"Taro Ball","烤年糕":"Cheese Mochi","揉匀出沙!":"Creamy & Smooth!","套上磨砂热封捏捏袋 · 沙沙脆响":"Sealed in Frosted OPP Bag · Crinkly Crunch","✂️ 撕开包装袋 · 支持双指爆挤与超长拉丝！":"✂️ Unwrapped · Pinch & Pull for Endless Stretches!","手作 · 松软":"Handmade · Fluffy","手作 · 拉丝":"Handmade · Stretchy","手作 · 爆汁":"Handmade · Juicy","手作 · 脆皮":"Handmade · Crispy","酸甜山楂糖浆":"tangy hawthorn glaze","玉米奶浆与嫩粒":"creamy corn milk & kernels","金沙流油":"golden salted-yolk lava","浓稠奶浆":"rich milk cream","晶莹花蜜":"crystal floral nectar","饱满果浆":"juicy fruit puree","试试轻按脆皮 👆":"Try gently pressing the crisp shell 👆","按住挤捏拖曳 · 拉出绵密长丝 ✨":"Hold, squish & drag for silky stretches ✨","点「拆袋」撕膜直捏拉丝 ✨":"Tap \"Unwrap\" to squish & stretch directly ✨","按住拖曳 · 拉出超长拉丝 ✨":"Hold & drag for a super stretch ✨","按住往外拉 · 感受超长软糯拉丝 ✨":"Pull outward for an endless chewy stretch ✨","用力按压 · 看松软面包慢慢回弹 🥐":"Press firmly & watch the soft brioche rebound 🥐","✨ 晶莹玻璃糖衣叮咚凝壳啦！点击水果咔嚓咬碎！":"✨ Glass sugar glaze hardened! Tap fruit to crunch!","咔嚓裂脆壳!":"Crispy Crack!","啊呜吃光!":"All Gone · Yum!","阳光真猫客厅":"Sunny Cat Room","小灰灰/金点点/糯米/墨墨 · 撸猫呼噜ASMR":"4 Real Cats · Purr & Play ASMR","真猫":"LIVE CAT","⚡ 热门新品 & 烧脑闯关馆":"⚡ Featured & Puzzle Arcade","阳光真猫客厅 · 合成大西瓜 · 深度清洁 · 拧螺丝救萌鸭 · 悬崖搭桥":"Sunny Cat Room · Merge Watermelon · Deep Clean · Screw Rescue · Bridge","小灰灰":"Smokey","金点点":"Sunny","糯米":"Mochi","墨墨":"Onyx","英短蓝猫":"Blue British Shorthair","英短橘白":"Ginger British Shorthair","海双布偶":"Seal Bicolor Ragdoll","琥珀黑猫":"Amber Bombay Cat","嗯喵~ 我是英短小灰灰，摸摸我大圆脸吧":"Mrr-ow~ I'm Smokey! Pet my chubby cheeks~","咪呀！我是橘白金点点，快甩逗猫棒陪我玩~":"Mi-ya! I'm Sunny! Wave the feather wand~","咪——呜~ 我是布偶糯米，最喜欢轻轻梳毛啦":"Mii-uu~ I'm Mochi, I love gentle brushing~","喵～嗯，我是琥珀眼墨墨，快递纸箱归我咯":"Meow~ I'm Onyx, this cardboard box is mine!","👋 撸猫":"👋 Pet","🪶 逗猫棒":"🪶 Wand","🐟 小鱼":"🐟 Fish","🧶 毛线球":"🧶 Yarn","🐭 小老鼠":"🐭 Mouse","🪵 抓板":"🪵 Scratch","🪮 梳毛":"🪮 Brush","📦 纸箱":"📦 Box","🥫 零食":"🥫 Treats","抚摸呼噜":"Gentle Petting","弹性逗猫棒":"Elastic Feather Wand","针织猫薄荷鱼":"Knit Catnip Fish","手工毛线球":"Hand-Knit Yarn Ball","麂皮小老鼠":"Suede Plush Mouse","波浪猫抓床":"Wave Scratcher Bed","榉木按摩梳":"Beechwood Brush","大号快递箱":"Jumbo Delivery Box","冻干三文鱼":"Freeze-Dried Salmon","轻抚小猫头顶与下巴听丝绒呼噜，轻点脸颊会撒娇喵叫~":"Stroke head & chin for silky purrs, tap cheeks for sweet meows~","挥动木杆拉伸弹力绳！举高引它站立拍打，停顿一下触发猛扑！":"Wave the wood wand to stretch the elastic cord! Pause to trigger a pounce!","把小鱼拖到小猫身旁，看它抱住小鱼原地蹭脸踢后腿~":"Drag the catnip fish close to watch her hug & bunny-kick it~","按住毛线球向后拉弹射！小猫追上去还会拍球传回给你~":"Pull back & launch the yarn ball! She'll bat it right back to you~","轻点地毯放出一只小老鼠，小猫扑住后会抱在怀里蹭着玩~":"Tap the rug to release a plush mouse—she'll catch & nuzzle it!","在瓦楞抓板上来回滑动帮小猫磨爪，满槽它会躺上去呼噜！":"Swipe along the wave scratcher! Fill the meter to see her curl up & nap!","顺着小猫背部轻柔梳毛，攒满浮毛搓成软乎乎的毛毡球！":"Brush her silky back gently to roll fluffy felted fur balls!","点箱口和它玩探头躲猫猫，点箱壁让它藏进去，摸头就在箱里打盹~":"Tap the rim for peek-a-boo, tap the side to hide, pet head to nap inside~","轻点地毯撒下冻干三文鱼粒，看小猫小碎步跑去咔嚓吃光！":"Tap the rug to toss salmon cubes—watch her trot over & crunch them up!","甩动木杆会拉伸弹力绳！停一下让它扑咬拔河~":"Whip the wand to stretch the elastic cord! Pause for tug-of-war~","拖动猫薄荷小鱼靠近它，看它抱在怀里蹭蹭踢腿~":"Drag the catnip fish close for bunny-kicks & cuddles~","按住毛线球向后拉松手弹射，它会拍球传回给你！":"Pull back & launch—she'll swat the yarn ball back to you!","小老鼠跑起来啦！扑住后会抱在怀里蹭蹭，点地板可再放一只":"Mouse is off! She'll hug & nuzzle it—tap floor to release another","在波浪猫抓板上来回滑动帮它磨爪，满槽会躺上去呼噜！":"Swipe across the wave scratcher—fill it up so she naps on top!","顺着小猫背部轻梳，收集软乎乎的同款毛毡球~":"Brush gently along her back to craft fluffy fur balls~","钻进快递箱啦！点箱口探头拍手，点箱壁躲猫猫，摸头就打盹📦":"Inside the box! Tap rim to peek, tap sides to hide, pet head to nap 📦","轻点地毯撒下冻干三文鱼，小猫会小碎步跑过去咔嚓吃完~":"Tap the rug to scatter freeze-dried salmon cubes~","藏进箱底啦！快敲敲箱子叫它探头~":"Hiding inside! Tap the box to coax a peek~","在纸箱里眯眼打盹啦~ 再点箱壁叫它探头玩📦":"Snoozing inside the box~ Tap sides to wake her for peek-a-boo 📦","抱住猫薄荷小鱼舍不得撒手啦~ 拖走再逗它一次！":"Hugging the catnip fish tight~ Drag it away to tease again!","抓住啦！正抱着小老鼠在怀里蹭蹭呢~ 点地板可再放一只":"Caught it! Nuzzling her plush mouse~ Tap floor to launch again","抓住啦！正抱着小老鼠在怀里蹭蹭呢~ 点地板再放一只":"Caught it! Nuzzling her plush mouse~ Tap floor to launch again","小老鼠跑起来啦！扑住后会抱在怀里蹭蹭，点地板再放一只":"Mouse is off! She'll hug & nuzzle it—tap floor to release another","🐾 扑抓成功!":"🐾 Nice Catch!","磨完爪超舒爽，直接躺进波浪抓板打盹啦~ 💤":"Purr-fect manicure! Curled right up on the wave bed~ 💤","舔嘴吃完啦！再撒几颗冻干三文鱼吧~":"All gone! Tap the rug to toss more salmon treats~","📊 纪念卡":"📊 Report","纪念":"Diary","🐾 爪套":"🐾 Paw","🤚 柔手":"🤚 Hand","🐾 已切换：毛茸茸白粉猫爪手套~":"🐾 Switched to Fluffy Cat-Paw Glove~","🤚 已切换：温柔白嫩少女手~":"🤚 Switched to Soft Gentle Hand~","「嗯喵~」":"\"Mrr-ow~\"","「呜咪~」":"\"Mew-mi~\"","「咕噜喵~」":"\"Purr-meow~\"","「喵呜~」":"\"Meow-oo~\"","「咪嗷！」":"\"Mi-aow!\"","「呜喵~」":"\"Mrr-meow~\"","「咪？」":"\"Mew?\"","「嗯呜~」":"\"Mrr-uu~\"","「咪呀~！」":"\"Mi-ya~!\"","「咪咪呀~」":"\"Mi-mi-ya~\"","「喵哈！」":"\"Meow-ha!\"","「咪呀！」":"\"Mi-ya!\"","「咪呜？」":"\"Mew-oo?\"","「喵~」":"\"Meow~\"","「咪——呜~」":"\"Mii—uu~\"","「软喵~」":"\"Soft mew~\"","「咪呜~」":"\"Mii-uu~\"","「嗯咪~」":"\"Mmm-mew~\"","「咪呀~」":"\"Mi-ya~\"","「软呜！」":"\"Mew-oo!\"","「咪~？」":"\"Mii~?\"","「呜~」":"\"Mrr~\"","「喵～嗯」":"\"Meow~hm\"","「哼喵~」":"\"Hmph-meow~\"","「咕噜…喵」":"\"Purr...meow\"","「嗷呜！」":"\"Rawr-mew!\"","「喵哼！」":"\"Meow-hmph!\"","「喵？」":"\"Meow?\"","「嗯~」":"\"Mhm~\"","铲屎的来陪我玩啦！":"Yay! Come play with me!","快摸摸我大圆脸盘~":"Squish my chubby cheeks~","好舒服别停下来呀 ❤️":"So cozy, don't stop ❤️","最喜欢贴贴你啦！":"I love cuddling you!","哼哼，本喵抓到啦！":"Hehe, caught it!","好好玩再来一次嘛！":"So fun—again please!","要给我开小冻干吗？":"Freeze-dried salmon time?","蹭蹭你的手心~":"Nuzzling your palm~","本橘白闪亮登场！":"Sunny has arrived!","今天有冻干三文鱼吗？":"Any salmon cubes today?","开心到摇大尾巴 ❤️":"Wagging my fluffy tail ❤️","和主人一起太幸福啦！":"So happy with you!","看我无敌猫猫拳！":"Behold my kitty paws!","轻松拿下根本难不倒我~":"Easy catch for me~","快甩逗猫棒陪我玩嘛！":"Wave the feather wand!","饿饿，想吃三文鱼干~":"Hungry for salmon treats~","轻一点抱抱我哦~":"Hold me gently please~","今天毛毛也超蓬松呢":"Extra fluffy today~","呼噜呼噜好安心呀 💙":"Purring so peacefully 💙","主人对我最好啦~":"You're the sweetest~","优雅扑捉成功 ✨":"Graceful catch ✨","嘻嘻，被我抓住咯~":"Teehee, gotcha~","要帮我轻轻梳毛嘛？":"Brush my silky coat?","想靠在你怀里打盹~":"Napping in your arms~","勉强准你摸两下吧":"I'll allow two pets~","这个快递箱归本王了":"This box belongs to me","才、才没有很舒服呢！":"I-it's not THAT cozy!","勉为其难给你看肚皮":"Fine, belly rubs allowed","黑夜猎手百发百中！":"Midnight hunter never misses!","这点小玩具轻松拿下~":"Too easy for a pro~","叫本王有何贵干？":"You summoned me?","好吧再陪你玩一会儿":"Alright, a little longer~","PLAYTIME REPORT · 陪玩纪念卡":"PLAYTIME REPORT · SOUVENIR CARD","陪伴时长":"Time Together","丝绒呼噜":"Silky Purrs","玩耍扑抓":"Play Catches","软萌毛毡球":"Fluffy Fur Balls","继续陪小猫玩 ✨":"Keep Playing ✨","撒娇喵喵~ ❤️":"Sweet Meow~ ❤️","歪头杀卖萌喵~ ❤️":"Cute Head Tilt~ ❤️","舒服踩奶中~ ❤️":"Making Biscuits~ ❤️","软爪踩奶中~ ❤️":"Soft Paw Kneading~ ❤️","企鹅站求摸摸~ ✨":"Penguin Sit~ ✨","丝绒呼噜~ ❤️":"Silky Purr~ ❤️","翻肚皮求摸摸~ ❤️":"Belly Roll Bliss~ ❤️","轻柔呼噜~ ❤️":"Silky Purr~ ❤️","呼噜治愈 +8 ❤️":"Cozy Purr +8 ❤️","沙沙磨爪~ 🐾":"Crisp Scratch~ 🐾","横趴沙沙磨爪~ 🐾":"Comfy Stretch Scratch~ 🐾","站立竖抓好爽~ 🐾":"Standing Post Scratch~ 🐾","抱住猫抓柱撒娇~ 🐾":"Hugging the Post~ 🐾","磨爪超满足 · 躺床呼噜！✨":"Lounge Nap Bliss! ✨","猫抓床打盹真香~ 💤":"Cozy Bed Nap~ 💤","箱中打盹呼噜~ 💤":"Box Nap Purr~ 💤","纸箱探头拍爪喵！📦":"Peek-a-Boo Paw! 📦","咻！探出大圆脸~ 📦":"Pop! Peek-a-Boo~ 📦","咔嚓好香！🥫":"Crunchy Yum! 🥫","吧唧真香！🥫":"Yummy Crunch! 🥫","点箱口探头拍手，点箱壁躲猫猫，摸头就在箱里打盹~":"Tap top for peek-a-boo paws, sides to hide, or pet head to nap~","咻！跳进快递纸箱里啦！点箱口探头拍手，点箱壁躲猫猫📦":"Hopped right into the box! Tap rim to peek-a-boo or pet to nap 📦","顺着小猫背部轻柔梳毛，攒满浮毛搓成软乎乎的同款毛毡球！":"Brush gently along her back to gather fluffy fur tufts!","顺着小猫背部轻梳，攒满浮毛搓出同款色毛毡球~":"Brush gently along her back to gather matching fluffy fur tufts~","「吧唧咔嚓~」":"\"Nom nom crunch~\"","三文鱼冻干真香呀 😋":"Salmon treats are SO good 😋","抱住小鱼蹭蹭踢腿~ 🐟":"Bunny-Kick Cuddle~ 🐟","按住小老鼠蹭蹭炫耀~ 🐭":"Caught & Nuzzling~ 🐭","🐾 咬住羽毛拔河啦！":"🐾 Elastic Tug-of-War!","🐾 前爪拍球传回给你！":"🐾 Passed Back to You!","🐱 小灰灰":"🐱 Smokey","🐱 金点点":"🐱 Sunny","🐱 糯米":"🐱 Mochi","🐱 墨墨":"🐱 Onyx","🧸 小灰灰":"🧸 Smokey","🍊 金点点":"🍊 Sunny","🎀 糯米":"🎀 Mochi","🌙 墨墨":"🌙 Onyx","🔒 糯米":"🔒 Mochi","🔒 墨墨":"🔒 Onyx","🎬 糯米":"🎬 Mochi","🎬 墨墨":"🎬 Onyx","🏡 花园":"🏡 Garden","🌸 樱院":"🌸 Sakura","🛋️ 客厅":"🛋️ Lounge","🏠 客厅":"🏠 Lounge","磨完爪超舒爽，直接蜷在波浪抓板里打盹啦~ 轻点还能摸摸它 💤":"Purrfect scratch! Curled up for a cozy nap on the wave bed~ Tap to pet 💤","在波浪猫抓板上来回滑动帮它磨爪，满槽就会蜷进抓板打盹哦~ 🪵":"Swipe along the wave scratcher—fill the meter for a cozy nap on top! 🪵","阳光花园露台":"Sunroom Garden Terrace","樱花庭院廊檐":"Sakura Veranda Garden","法式奶油客厅":"French Cream Lounge","🎀 装扮":"🎀 Style","✨ 裸猫":"✨ Natural","🎀 丝绒结":"🎀 Bow","🔔 小金铃":"🔔 Bell","🌸 樱花环":"🌸 Wreath","🧣 小围巾":"🧣 Scarf","无配饰":"No Accessory","红丝绒蝴蝶结":"Crimson Velvet Bow","奶油金铃项圈":"Golden Bell Collar","春日樱花花环":"Sakura Flower Wreath","焦糖针织围巾":"Knit Caramel Scarf","🌙 月夜模式开启 · 晚风伴呼噜最助眠~":"🌙 Moonlight mode on · Cozy night purrs~","☀️ 午后阳光回归 · 暖洋洋晒毛啦~":"☀️ Warm afternoon sunlight is back~","真人手抚摸":"Lifelike Hand Petting","伸手轻抚头顶/下巴/脊背感受真实揉毛形变，撸爽了会翻肚皮求摸！":"Pet her head, chin & back with a lifelike hand—keep going for belly rolls!","嗯喵~ 我是英短小灰灰，伸手摸摸我大圆脸吧":"Mrr-ow~ I'm Smokey! Reach in and pet my chubby cheeks~","舒服翻肚皮啦 +10 ❤️":"Happy Belly Roll +10 ❤️","柔毛呼噜 +8 ❤️":"Soft Fur Purr +8 ❤️","翻肚皮抱鱼踢后腿~ 🐟":"Belly-Up Fish Kick~ 🐟","翻肚皮抱住猫薄荷小鱼啦~ 拖走再逗它一次！":"Rolled over hugging the catnip fish~ Drag it to tease again!","吃饱啦，正在乖乖舔爪洗脸~ 再撒几颗冻干吧！":"Full & grooming her paws~ Toss more salmon cubes!","轻点地毯撒下冻干三文鱼，吃完还会乖乖舔爪洗脸~":"Tap to toss salmon cubes—she'll groom her paws when full~","挥动木杆拉伸弹力绳！举高引它站立拍打，停顿一下触发猛扑拔河！":"Wave the wand to stretch the cord! Pause for tug-of-war!","把小鱼拖到小猫身旁，看它翻肚皮抱住小鱼原地蹭脸踢后腿~":"Drag the catnip fish near to watch her roll belly-up & bunny-kick!","按住毛线球向后拉弹射！小猫小跑追上去还会拍球传回给你~":"Pull back & launch! She'll trot after it and pass it back~","在瓦楞抓板上来回滑动帮它伸懒腰磨爪，满槽会躺上去呼噜！":"Swipe along the wave bed for big stretches & a cozy nap!","轻点地毯撒下冻干三文鱼粒，吃完还会乖乖舔爪洗脸！":"Tap the rug for crunchy salmon—watch her groom her paws after!","甩动木杆会拉伸弹力绳！停一下让它小跳扑咬拔河~":"Whip the wand to stretch the cord! Pause to play tug-of-war~","拖动猫薄荷小鱼靠近它，看它翻肚皮抱鱼踢后腿~":"Drag the catnip fish close for a belly-up bunny kick~","按住毛线球向后拉松手弹射，它会小跑追球拍回给你！":"Pull back & launch—she'll trot & bat the yarn ball back!","皇室宝石王冠":"Royal Diamond Crown","复古胶片相机":"Retro Film Camera","霓虹涂鸦滑板":"Neon Skateboard","黄金冠军奖杯":"Golden Champion Cup","刮泥/刷泡/高压水枪 · 8件写实好物翻新":"Scrape/Foam/Wash · 8 3D Restorations","⚡ 涡轮大喷头已预装！直接开刷！":"⚡ Turbo Mega-Wash Armed! Start scrubbing!"};
  const TPL_RAW = [["^(.*?)<div\\ class=\"guess\\-row\"><span\\ class=\"mini\\-stat\">已切\\ <b>(.*?)</b>\\ 刀\\ ·\\ 图鉴\\ <b>(.*?)/(.*?)</b></span><div\\ class=\"guess\\-chips\">(.*?)</div></div>(.*?)$","$1<div class=\"guess-row\"><span class=\"mini-stat\">Cuts <b>$2</b> · Dex <b>$3/$4</b></span><div class=\"guess-chips\">$5</div></div>$6"],["^第\\ (.*?)\\ 茬割得太齐整啦！点「🌧️\\ 浇水催生」长出新一茬\\ 🌿$","Crop #$1 trimmed cleanly! Tap \"🌧️ Water\" for a new batch 🌿"],["^整支「(.*?)」丝滑切完啦！点「切一片」或「换色号」换新支\\ ✨$","Finished \"$1\"! Tap \"Slice\" or \"Shade\" for a new one ✨"],["^👏\\ 刀工绝了！整根「(.*?)」共切出\\ (.*?)\\ 片，点「再切一根」继续$","👏 Pro cuts! \"$1\" sliced into $2 pcs — tap \"Slice Next\" to continue"],["^✨\\ 「(.*?)」浮雕已成型\\ ·\\ 滑动涂抹\\ 24K\\ 描金\\ \\((.*?)%\\)$","✨ \"$1\" embossed · Swipe to apply 24K gold ($2%)"],["^<span>揉碎混合\\ <b>(.*?)%</b></span>$","<span>Squish Mix <b>$1%</b></span>"],["^<span>脆皮完整\\ <b>(.*?)%</b></span>$","<span>Shell Intact <b>$1%</b></span>"],["^已捏出\\ <b>(.*?)</b>\\ 珠\\ ·\\ 膏内\\ <b>(.*?)</b>$","Popped <b>$1</b> · Inside <b>$2</b>"],["^✨\\ 24K\\ 鎏金「(.*?)」复古信封装封印完成（已封\\ (.*?)\\ 封）$","✨ 24K gilded \"$1\" vintage seal done ($2 sealed)"],["^🎉\\ 欢迎来到爽感爆爆屋！首次体验赠送\\ (.*?)💎\\ 免费积分！$","🎉 Welcome to PopBurst ASMR! Starter gift: $1💎!"],["^剩余\\ <b>(.*?)cm</b>\\ ·\\ 卷屑\\ <b>(.*?)</b>$","Left <b>$1cm</b> · Curls <b>$2</b>"],["^已切换「(.*?)\\ ·\\ (.*?)」（每片约\\ (.*?)\\ km\\ ·\\ 可按住连切）$","Switched to \"$1 · $2\" (~$3 km/slice · hold to auto-cut)"],["^手削\\ <b>(.*?)</b>\\ 刀\\ ·\\ 木片\\ <b>(.*?)</b>$","Carved <b>$1</b> · Chips <b>$2</b>"],["^💥\\ 本局通过\\ (.*?)\\ 座悬崖！点屏幕重开或点下方免费复活$","💥 Crossed $1 cliffs! Tap to restart or claim free revive below"],["^💥\\ 本局通过\\ (.*?)\\ 座悬崖！点屏幕重开或看视频原地复活$","💥 Crossed $1 cliffs! Tap to restart or watch ad to revive"],["^🎉\\ 许愿纸条已投递！奖励\\ \\+(.*?)💎（今日还可领\\ (.*?)\\ 次）$","🎉 Wish posted! +$1💎 ($2 rewards left today)"],["^🔥\\ (.*?)已彻底熔融！按住屏幕或点「倒入模具」浇铸！$","🔥 $1 molten! Hold screen or tap \"Pour Into Mold\"!"],["^今日许愿投票次数已满（(.*?)/(.*?)），明天再来投票吧\\ 💛$","Daily vote limit reached ($1/$2). Come back tomorrow 💛"],["^🎨\\ 成功调出专属限定色「(.*?)」！可继续加新色调配$","🎨 Mixed custom shade \"$1\"! Add more colors anytime"],["^✨\\ 铸造完成：(.*?)·(.*?)（轻点抛光\\ ·\\ 已造\\ (.*?)\\ 件）$","✨ Forged: $1 · $2 (Tap to polish · $3 crafted)"],["^🎉\\ 邀请口令已复制！\\+(.*?)💎\\ 已到账（剩\\ (.*?)\\ 次）$","🎉 Link copied! +$1💎 ($2 left today)"],["^哗啦浇水！第\\ (.*?)\\ 茬鲜嫩韭菜破土长出来啦\\ 🌿$","Splash! Crop #$1 of fresh chives sprouted 🌿"],["^塞满\\ (.*?)\\ 颗啦！再加就要撑爆了，快扎针吧\\ 📍$","Packed with $1 beads! About to burst — grab the needle 📍"],["^手削\\ (.*?)\\ 刀\\ ·\\ 剩余\\ (.*?)\\ cm\\ ·\\ 锐度\\ (.*?)%$","Carved $1 · $2 cm left · Sharp $3%"],["^🎉\\ 分享成功！\\+(.*?)💎（今日已领满，明天再来）$","🎉 Shared! +$1💎 (Daily limit reached)"],["^已加入\\ (.*?)\\ 颗「(.*?)」，快把它们揉捏挤出来\\ ✨$","Added $1 \"$2\" beads — squish & squeeze them out ✨"],["^🔥\\ 倒入「(.*?)」模具：(.*?)%（按住或点下方按钮）$","🔥 Pouring \"$1\" mold: $2% (Hold or tap below)"],["^投票成功！送你\\ \\+(.*?)💎（今日还可投\\ (.*?)\\ 次）$","Voted! +$1💎 ($2 votes left today)"],["^解压玩具\\ ·\\ 沉浸ASMR\\ ·\\ (.*?)\\ 款玩法$","ASMR Fidget & Slime · $1 Toys"],["^🎉\\ 已免费兑换并装备「(.*?)」！立即进玩法体验$","🎉 Unlocked & equipped \"$1\"!"],["^请先完成当前步骤「(.*?)」到\\ 100%\\ 哦！$","Finish \"$1\" to 100% first!"],["^已串好新鲜「(.*?)」糖葫芦，拖进铜锅裹糖吧！$","Fresh \"$1\" skewer ready — drag into sugar pot!"],["^今日\\ (.*?)\\ 次分享奖励已领完，明天再来\\ ✨$","All $1 daily share rewards claimed. See you tomorrow ✨"],["^🎁\\ 激励奖励已到账：\\+(.*?)💎，继续畅玩吧！$","🎁 Reward claimed: +$1💎!"],["^🎉\\ 分享成功！\\+(.*?)💎\\ 已到账（剩\\ (.*?)\\ 次）$","🎉 Shared! +$1💎 ($2 left today)"],["^🎉\\ 救出\\ 3D\\ 小鸭！通关奖励\\ \\+(.*?)💎$","🎉 3D Duck Rescued! Bonus +$1💎"],["^✨\\ 三步完美修复「(.*?)」！\\+90\\ 解压值$","✨ Spotless \"$1\"! +90 Relax Pts"],["^✨\\ 已解冻「(.*?)」·\\ 点一下再冰封下一件$","✨ Thawed \"$1\" · Tap to freeze the next"],["^倒入\\ \\+(.*?)\\ 颗「(.*?)」水宝宝（共\\ (.*?)/(.*?)\\ 颗）$","Poured +$1 \"$2\" Orbeez ($3/$4 total)"],["^💮\\ 压出「(.*?)」立体浮雕章!\\ 滑动描金\\~$","💮 Embossed \"$1\" seal! Swipe to gild~"],["^📤\\ 分享好友\\ ·\\ 领\\ \\+(.*?)💎\\ \\(剩(.*?)/(.*?)\\)$","📤 Share · +$1💎 ($2/$3 left)"],["^✅\\ 该步骤已完成，现在请使用「(.*?)」！$","✅ Step done! Use \"$1\" now!"],["^掐翡翠银芽\\ ·\\ 已择净\\ (.*?)/10\\ 根$","Trimming sprouts · $1/10 done"],["^本局闯过\\ (.*?)\\ 座悬崖\\ ·\\ 历史最高\\ (.*?)$","Crossed $1 cliffs · Best $2"],["^第\\ (.*?)/6\\ 关\\ ·\\ 剩余工具箱\\ (.*?)\\ 个$","Lv.$1/6 · $2 boxes left"],["^🎉\\ 已永久解锁「(.*?)」，本局免费畅玩！$","🎉 Unlocked \"$1\" forever!"],["^✨\\ 完美修复「(.*?)」！\\+90\\ 解压值$","✨ Spotless \"$1\"! +90 Relax Pts"],["^🍉\\ 合出沙瓤大西瓜！奖励\\ \\+(.*?)💎！$","🍉 Giant Watermelon Merged! Bonus +$1💎!"],["^🌈\\ 彩虹千层皂\\ ·\\ 已刨\\ (.*?)/(.*?)\\ 卷$","🌈 Rainbow Soap · $1/$2 curls"],["^已切刀距「(.*?)」，下一刀立即变厚薄！$","Slice thickness set to \"$1\"!"],["^整块(.*?)已嵌满\\ 3\\ 件！自动换新\\ ✨$","All 3 embeds pressed in $1! Auto-resetting ✨"],["^裹糖进度\\ <b>(.*?)/5</b>\\ 颗$","Coated <b>$1/5</b>"],["^🎉\\ 「(.*?)」整颗削得光溜溜！超治愈！$","🎉 \"$1\" peeled super smooth! Pure zen!"],["^🍬\\ 第\\ (.*?)/6\\ 关\\ ·\\ 已走\\ (.*?)\\ 步(.*?)$","🍬 Lv.$1/6 · $2 moves$3"],["^🎉\\ 分类大师！(.*?)\\ 步通关\\ \\+20💎$","🎉 Sort Master! Cleared in $1 moves +20💎"],["^🕯️\\ (.*?)色混蜡\\((.*?)粒\\)\\ ·\\ 融化\\ (.*?)%$","🕯️ $1-color wax ($2 beads) · Melted $3%"],["^免费任选方式永久解锁（当前\\ (.*?)💎）$","Unlock permanently (Balance: $1💎)"],["^永久解锁「(.*?)」需要\\ (.*?)💎（当前\\ (.*?)💎）$","Unlock \"$1\" for $2💎 (Balance: $3💎)"],["^🎉\\ 分类大师！(.*?)\\ 步完美通关\\ ✨$","🎉 Sort Master! Cleared in $1 moves ✨"],["^轻抚\\ (.*?)\\ 的脑袋和下巴听呼噜声\\~$","Stroke $1's head & chin for soothing purrs~"],["^剩余长度\\ (.*?)\\ cm\\ ·\\ 锐度\\ (.*?)%$","Length $1 cm · Sharpness $2%"],["^四季豆\\ ·\\ 掰嫩豆段\\ \\((.*?)/3\\)$","Green Bean · Snap pods ($1/3)"],["^四季豆\\ ·\\ 撕老豆筋\\ \\((.*?)/2\\)$","Green Bean · Pull strings ($1/2)"],["^已爽撕\\ (.*?)\\ 张\\ ·\\ 当前进度\\ (.*?)%$","Ripped $1 strips · Progress $2%"],["^已装上「(.*?)」·\\ 最高\\ (.*?)T\\ 压制！$","Loaded \"$1\" · Up to $2T press!"],["^猜中啦！是「(.*?)」（用了\\ (.*?)\\ 刀）🎉$","Spot on! It's \"$1\" ($2 cuts) 🎉"],["^🎉\\ 「(.*?)」全削干净啦！太解压了！$","🎉 \"$1\" all peeled clean! So satisfying!"],["^✨\\ 24K\\ 鎏金「(.*?)」大功告成!$","✨ 24K gilded \"$1\" complete!"],["^🔥\\ 正在将滚烫(.*?)倾倒进「(.*?)」模具！$","🔥 Pouring molten $1 into \"$2\" mold!"],["^开启「(.*?)」需\\ (.*?)💎（当前剩余\\ (.*?)💎）$","\"$1\" needs $2💎 (Balance: $3💎)"],["^🎁\\ 今日打卡成功！\\+(.*?)💎\\ 已到账$","🎁 Daily Check-in! +$1💎 received"],["^💎\\ 已用\\ (.*?)\\ 积分永久解锁「(.*?)」！$","💎 Unlocked \"$2\" for $1 gems!"],["^💎\\ 积分不足，兑换「(.*?)」还差\\ (.*?)💎$","💎 Need $2💎 more for \"$1\""],["^✨\\ (.*?)\\ ·\\ 100%\\ 焕然一新$","✨ $1 · 100% Spotless"],["^🎉\\ 分类大师！(.*?)\\ 步通关\\ \\+(.*?)💎$","🎉 Sort Master! Cleared in $1 moves +$2💎"],["^已铲\\ (.*?)/(.*?)\\ 卷\\ ·\\ 堆积\\ (.*?)\\ 卷$","Carved $1/$2 · Pile $3"],["^❄️\\ 冰块彻底碎裂！取出「(.*?)」$","❄️ Ice shattered! Unwrapped \"$1\""],["^已吃\\ <b>(.*?)/5</b>\\ 颗$","Eaten <b>$1/5</b>"],["^已掰断\\ (.*?)\\ 次\\ ·\\ 可折\\ (.*?)\\ 截$","Snapped $1x · $2 breaks left"],["^第\\ (.*?)\\ 茬\\ ·\\ 已收割\\ (.*?)/(.*?)\\ 根$","Crop #$1 · Cut $2/$3"],["^自然环境声强度已切换为「(.*?)」🎧$","Ambient level set to \"$1\" 🎧"],["^鲜嫩圆青菜\\ ·\\ 剩\\ (.*?)\\ 片外叶$","Crisp Cabbage · $1 outer leaves left"],["^✨\\ 投入(.*?)\\ ·\\ (.*?)色大理石混蜡!$","✨ Added $1 · $2-color marble mix!"],["^✨\\ 掉落幸运符「(.*?)」\\((.*?)/3\\)!$","✨ Found Lucky Charm \"$1\" ($2/3)!"],["^🍿\\ (.*?)\\ ·\\ 已爆\\ (.*?)/(.*?)\\ ·\\ (.*?)°C$","🍿 $1 · Popped $2/$3 · $4°C"],["^🔥\\ (.*?)\\ ·\\ 炉温\\ (.*?)°C\\ \\((.*?)%\\)$","🔥 $1 · Furnace $2°C ($3%)"],["^🔥\\ 红心\\ (.*?)\\ 连击！奖励\\ \\+(.*?)💎$","🔥 Bullseye x$1 streak! Bonus +$2💎"],["^🎁\\ \\+(.*?)💎\\ 已到账，继续畅玩！$","🎁 +$1💎 received! Keep playing!"],["^✨\\ 三步完美修复「(.*?)」！\\+(.*?)💎$","✨ Spotless \"$1\"! +$2💎"],["^🧶\\ 搓出第\\ (.*?)\\ 颗猫毛毡球!$","🧶 Felted Fur Ball #$1!"],["^(.*?)\\ (.*?)%\\ ·\\ 越绷紧爆得越爽！$","$1 $2% · Tighter = crisper pop!"],["^(.*?)\\ 点「换新道具」再来一次！$","$1 Tap \"New Item\" to go again!"],["^剩\\ <b>(.*?)</b>\\ 根白丝$","<b>$1</b> pith left"],["^咔哒！换上一支全新「(.*?)」✏️$","Click! Grabbed a fresh \"$1\" ✏️"],["^咕噜咕噜!\\ 鲜榨第\\ (.*?)\\ 杯!$","Glug glug! Fresh cup #$1!"],["^已串\\ <b>(.*?)/(.*?)</b>\\ 颗$","Skewered <b>$1/$2</b>"],["^已切换为「(.*?)」砍看立体横截面$","Switched to \"$1\" — slice to see 3D cross-section"],["^已换上\\ 3D\\ 嵌压件：(.*?)\\ ✨$","Loaded 3D embed: $1 ✨"],["^第(.*?)茬\\ ·\\ <b>(.*?)/(.*?)</b>$","Crop #$1 · <b>$2/$3</b>"],["^🎧\\ 已开启「(.*?)」立体声白噪音$","🎧 \"$1\" stereo white noise on"],["^✨\\ 完美修复「(.*?)」！\\+20💎$","✨ \"$1\" restored! +20💎"],["^🎉\\ 第\\ (.*?)\\ 关挑拣完美通关!$","🎉 Level $1 Cleared!"],["^已收集\\ (.*?)/(.*?)\\ 款热门解压玩具$","Collected $1/$2 Satisfying Toys"],["^积分不足，兑换「(.*?)」还差\\ (.*?)💎$","Need $2💎 more for \"$1\""],["^试试捏旁边那块\\ ·\\ 挤出(.*?)$","Try squishing the other side for $1"],["^🧶\\ 搓出软萌毛毡球\\ ×(.*?)!$","🧶 Fluffy Fur Ball ×$1!"],["^✨\\ 已永久领养「(.*?)（(.*?)）」！$","✨ Permanently adopted $1 ($2)!"],["^亲密\\ Lv\\.(.*?)\\ ·\\ 扑抓\\ (.*?)$","Bond Lv.$1 · Catches $2"],["^(.*?)\\ ·\\ 已撕\\ (.*?)\\ 箱\\ \\((.*?)%\\)$","$1 · Ripped $2 ($3%)"],["^啵啵!\\ 挤出\\ (.*?)\\ 颗珠子!$","Pop pop! Squeezed out $1 beads!"],["^已复原「(.*?)」并重裹脆皮\\ ✨$","Restored \"$1\" with a fresh shell ✨"],["^已换上全新「(.*?)」鲜果串\\ 🍡$","Loaded fresh \"$1\" fruit skewer 🍡"],["^已撕\\ <b>(.*?)</b>\\ 张$","Ripped <b>$1</b>"],["^✨\\ 已戳破\\ (.*?)\\ 颗彩虹泡泡$","✨ Popped $1 rainbow bubbles"],["^💧\\ 滋滋淬火降温中\\ (.*?)%…$","💧 Sizzling quench $1%…"],["^开启「(.*?)」\\-(.*?)💎\\ ·\\ 余\\ (.*?)💎$","Playing \"$1\" -$2💎 · $3💎 left"],["^🎬\\ 看广告\\ ·\\ 领\\ \\+(.*?)💎$","🎬 Watch Ad · +$1💎"],["^✨\\ 完美修复「(.*?)」！\\+(.*?)💎$","✨ Spotless \"$1\"! +$2💎"],["^双指一起挤\\ ·\\ 爆出(.*?)！$","Pinch together to burst $1!"],["^亲密等级\\ Lv\\.(.*?)\\ ·\\ (.*?)$","Bond Lv.$1 · $2"],["^(.*?)\\ ·\\ (.*?)\\ ·\\ 已切\\ (.*?)\\ 片$","$1 · $2 · $3 slices"],["^✨\\ 整根切完共\\ (.*?)\\ 片!$","✨ Whole stick sliced into $1 pieces!"],["^已换上全新完整「(.*?)」\\ 🍪$","Loaded fresh intact \"$1\" 🍪"],["^已放上新鲜带露「(.*?)」\\ 🌸$","Placed dewy \"$1\" 🌸"],["^已精准夹串\\ (.*?)/(.*?)\\ 颗青豆$","Skewered $1/$2 peas"],["^换了一个全新的「(.*?)」\\ ✨$","Switched to a fresh \"$1\" ✨"],["^换了一盘全新的「(.*?)」\\ 🍨$","Served a fresh bowl of \"$1\" 🍨"],["^第\\ (.*?)\\ 茬齐根割净!\\ ✨$","Crop #$1 cleanly harvested! ✨"],["^绵密奶油果泥\\ ·\\ (.*?)\\ 块$","Creamy Mash · $1 pcs"],["^✦\\ (.*?)\\ ·\\ 已切\\ (.*?)/(.*?)\\ 片(.*?)$","✦ $1 · Sliced $2/$3$4"],["^🎉\\ 第\\ (.*?)\\ 关小鸭获救!$","🎉 Level $1 Duck Rescued!"],["^已复制你的\\ ID：(.*?)\\ 📋$","Copied your ID: $1 📋"],["^💎\\ (.*?)积分\\ ·\\ 立即解锁$","💎 $1 Gems · Unlock"],["^📤\\ 转发\\ \\+(.*?)💎\\ \\(剩(.*?)\\)$","📤 Share +$1💎 ($2 left)"],["^解锁\\ (.*?)\\ 随时切换互动$","Unlock $1 to play anytime"],["^(.*?)\\ (.*?)\\ ·\\ 已切\\ (.*?)/(.*?)\\ 片$","$1 $2 · Sliced $3/$4"],["^亮粉\\ <b>(.*?)</b>$","Glitter <b>$1</b>"],["^冰晶劈裂\\ ·\\ (.*?)\\ 块!$","Ice Split · $1 pcs!"],["^剩余白色橘络\\ (.*?)/(.*?)\\ 根$","White pith left: $1/$2"],["^功德禅语已切换为「(.*?)」$","Zen mantra set to \"$1\""],["^咔嚓\\ (.*?)\\ ·\\ 第\\ (.*?)\\ 片$","Crunch $1 · Slice #$2"],["^已换上全新一支「(.*?)」💄$","Loaded brand-new \"$1\" 💄"],["^换上一块全新的「(.*?)」🧼$","Loaded a fresh \"$1\" 🧼"],["^磁吸推牌\\ ·\\ (.*?)/(.*?)\\ 档$","Mag Slider · $1/$2 clicks"],["^👆\\ 还剩\\ (.*?)\\ 片鲜花瓣$","👆 $1 fresh petals left"],["^🍿\\ 噼啪连爆\\ (.*?)\\ 颗!$","🍿 Popped $1 in a burst!"],["^昵称已更新为「(.*?)」\\ ✨$","Nickname updated to \"$1\" ✨"],["^🎉\\ 已添加好友「(.*?)」!$","🎉 Added friend \"$1\"!"],["^广告播放中\\ \\((.*?)s\\)…$","Ad playing ($1s)…"],["^爽感爆爆屋_(.*?)\\.png$","PopBurst_ASMR_$1.png"],["^💎\\ 需\\ (.*?)积分\\ \\(差(.*?)\\)$","💎 Need $1 (short $2)"],["^①\\ 刮泥\\ (.*?)%\\ ·\\ (.*?)$","① Scrape $1% · $2"],["^②\\ 涂泡\\ (.*?)%\\ ·\\ (.*?)$","② Foam $1% · $2"],["^③\\ 冲水\\ (.*?)%\\ ·\\ (.*?)$","③ Rinse $1% · $2"],["^距\\ Lv\\.(.*?)\\ 还差\\ (.*?)$","$2 pts to Lv.$1"],["^亲密\\ Lv\\.(.*?)\\ ·\\ (.*?)$","Bond Lv.$1 · $2"],["^永久领养「(.*?)\\ ·\\ (.*?)」$","Adopt $1 · $2 Forever"],["^🏆\\ 本次最爱互动：(.*?)$","🏆 Most Played: $1"],["^\\+(.*?)\\ 颗(.*?)水宝宝!\\ 🫧$","+$1 $2 Orbeez! 🫧"],["^(.*?)\\ ·\\ 已刨\\ (.*?)/(.*?)\\ 卷$","$1 · Carved $2/$3"],["^(.*?)麻糍\\ ·\\ (.*?)\\ \\((.*?)%\\)$","$1 Mochi · $2 ($3%)"],["^剩余\\ (.*?)cm\\ ·\\ (.*?)%$","Left $1cm · $2%"],["^已切换材质：(.*?)\\ ·\\ (.*?)$","Material: $1 · $2"],["^已劈成\\ (.*?)\\ 块地壳!$","Split into $1 crust chunks!"],["^已放上新鲜「(.*?)」\\ ✨$","Placed fresh \"$1\" ✨"],["^拉链连剥\\ ×(.*?)!\\ 🌽$","Zipper peel ×$1! 🌽"],["^换上一根新鲜「(.*?)」✨$","Grabbed a fresh \"$1\" ✨"],["^★\\ 稳稳过桥\\ \\+(.*?)!$","★ Smooth Cross +$1!"],["^⚠️\\ 即将溢出\\ (.*?)s$","⚠️ Overflow in $1s"],["^✨\\ (.*?)\\ ·\\ 洁净\\ (.*?)%$","✨ $1 · $2% Clean"],["^👥\\ 好友列表\\ \\((.*?)\\)$","👥 Friends ($1)"],["^节拍已切换为「(.*?)」$","Tempo switched to \"$1\""],["^轻按捏爆多汁(.*?)\\ 👆$","Gently squish for juicy $1 👆"],["^拉链连剥\\ ×(.*?)\\ 🌽$","Zipper Peel ×$1 🌽"],["^已切换场景：(.*?)\\ ✨$","Scene: $1 ✨"],["^(.*?)\\ (.*?)/(.*?)刀\\ ·\\ (.*?)°C$","$1 $2/$3 cuts · $4°C"],["^(.*?)刀\\ 全部切完\\ 🎉$","All $1 cuts done 🎉"],["^全部\\ (.*?)\\ 刀切完！$","All $1 cuts complete!"],["^已切换色号：(.*?)\\ 💄$","Shade: $1 💄"],["^已换上全新「(.*?)」🌽$","Loaded fresh \"$1\" 🌽"],["^已换上新鲜「(.*?)」✨$","Loaded fresh \"$1\" ✨"],["^已换上新鲜「(.*?)」🌽$","Loaded fresh \"$1\" 🌽"],["^已换上饱满「(.*?)」🌽$","Loaded plump \"$1\" 🌽"],["^🌍\\ (.*?)\\ 刀全切完!$","🌍 All $1 cuts done!"],["^🌕\\ (.*?)\\ 刀全切完!$","🌕 All $1 cuts done!"],["^🎚️\\ 雨量\\ ·\\ (.*?)$","🎚️ Rain · $1"],["^🎚️\\ 风雪\\ ·\\ (.*?)$","🎚️ Snow · $1"],["^·\\ 幸运符\\ (.*?)/3$","· Charms $1/3"],["^·\\ 阻尼切入\\ (.*?)%$","· Slice $1%"],["^✨\\ 铸成「(.*?)·(.*?)」!$","✨ Forged \"$1 · $2\"!"],["^❤️\\ 已收藏「(.*?)」$","❤️ Added \"$1\" to Favorites"],["^距下一级还差\\ (.*?)$","$1 pts to next Lv"],["^已切换成「(.*?)」✨$","Switched to $1 ✨"],["^⏱\\ (.*?)s\\ ⚡涡轮$","⏱ $1s ⚡Turbo"],["^(.*?)\\ ·\\ 混匀\\ (.*?)%$","$1 · Mixed $2%"],["^(.*?)\\ ·\\ 清脆摇响$","$1 · Crisp Chimes"],["^(.*?)\\ ·\\ 第\\ (.*?)\\ 刀$","$1 · Cut #$2"],["^今日静心\\ ·\\ (.*?)$","Today's Zen · $1"],["^刷拉\\ ×(.*?)!\\ 🌿$","Swish ×$1! 🌿"],["^已换上全新「(.*?)」$","Loaded fresh \"$1\""],["^已放入新鲜「(.*?)」$","Placed fresh \"$1\""],["^已点燃「(.*?)」·\\ (.*?)$","Lit \"$1\" · $2"],["^电子多巴胺\\ (.*?)%$","Digital Dopamine $1%"],["^第\\ (.*?)\\ 颗!\\ 🫛$","Pea #$1! 🫛"],["^自动连敲节拍：(.*?)$","Auto-tap beat: $1"],["^(.*?)(.*?)\\ ·\\ 剩余\\ (.*?)%$","$1$2 · $3% Left"],["^🍉\\ 合成得分：(.*?)$","🍉 Score: $1"],["^已取消收藏「(.*?)」$","Removed \"$1\" from Favorites"],["^观看完可领「(.*?)」$","Watch to claim \"$1\""],["^脆皮完整\\ (.*?)%$","Shell Intact $1%"],["^已刨\\ (.*?)/(.*?)\\ 卷$","Carved $1/$2 curls"],["^已剥\\ (.*?)/(.*?)\\ 粒$","Peeled $1/$2"],["^已吃\\ (.*?)/(.*?)\\ 颗$","Eaten $1/$2"],["^当前压力\\ (.*?)T$","Pressure $1T"],["^🔄\\ 重开第(.*?)关$","🔄 Retry Lv.$1"],["^🧶\\ 毛毡球\\ (.*?)$","🧶 Fur Balls $1"],["^丝滑厚切\\ (.*?)/(.*?)$","Silky Slice $1/$2"],["^已切换「(.*?)」📦$","Switched to \"$1\" 📦"],["^已换上「(.*?)」🍡$","Switched to \"$1\" 🍡"],["^★\\ 第\\ (.*?)\\ 关$","★ Level $1"],["^🔍\\ 搜索「(.*?)」$","🔍 Search \"$1\""],["^已装备「(.*?)」✨$","Equipped \"$1\" ✨"],["^永久解锁「(.*?)」$","Unlock \"$1\""],["^🎁\\ 领取「(.*?)」$","🎁 Claim \"$1\""],["^已切\\ (.*?)\\ 刀$","$1 slices"],["^还剩\\ (.*?)\\ 颗$","$1 left"],["^剩余\\ (.*?)\\ 颗$","$1 left"],["^洁净度\\ (.*?)%$","Clean $1%"],["^第\\ (.*?)/(.*?)\\ 关$","Level $1/$2"],["^(.*?)\\ ·\\ 噼啪$","$1 · Crackling"],["^(.*?)\\ ·\\ 已切$","$1 · Sliced"],["^(.*?)\\ ·\\ 混匀$","$1 · Mixed"],["^粒\\ \\((.*?)%\\)$","($1%)"],["^累计功德\\ (.*?)$","Zen Merit $1"],["^调出「(.*?)」✨$","Mixed \"$1\" ✨"],["^🎵\\ 节拍·(.*?)$","🎵 Beat·$1"],["^✦\\ 翻转(.*?)\\~$","✦ Flipped $1~"],["^✨\\ 合出(.*?)!$","✨ Merged $1!"],["^(.*?)\\ 解压积分$","$1 Free Gems"],["^打卡\\ \\+(.*?)💎$","Claim +$1💎"],["^投递\\ \\+(.*?)💎$","Submit +$1💎"],["^第\\ (.*?)\\ 关$","Level $1"],["^连击\\ x(.*?)$","Combo x$1"],["^⏩\\ 第(.*?)关$","⏩ Level $1"],["^余量\\ (.*?)%$","Left $1%"],["^投入\\ (.*?)!$","Tossed $1!"],["^猜中\\ (.*?)!$","Guessed $1!"],["^第\\ (.*?)\\ 刀$","Cut #$1"],["^第(.*?)茬\\ ·$","Crop #$1 ·"],["^解冻\\ (.*?)!$","Thawed $1!"],["^（(.*?)/(.*?)条）$","($1/$2)"],["^解锁「(.*?)」$","Unlock \"$1\""],["^刮碎(.*?)!$","Scraped $1!"],["^最高\\ (.*?)$","Best $1"],["^(.*?)分(.*?)秒$","$1m $2s"],["^(.*?)\\ 次$","$1"],["^(.*?)\\ 颗$","$1"],["^(.*?)\\ (.*?)块$","$1 $2 pcs"],["^(.*?)\\ 款$","$1 toys"],["^(.*?)秒$","$1s"]];
  const TPLS = TPL_RAW.map(([rx, rep]) => {
    try { return [new RegExp(rx), rep]; } catch (_) { return null; }
  }).filter(Boolean);

  // Build sorted token fallback list (length >= 2) for any remaining compound CJK fragments
  const TOKENS = Object.keys(EXACT)
    .filter(k => k.length >= 2 && k.length <= 24 && !/[<>]/.test(k))
    .sort((a, b) => b.length - a.length);

  const cache = new Map();

  function isEn() {
    return typeof PopI18n !== 'undefined' && PopI18n.isEn();
  }

  const JA_KANA_RE = /[\u3040-\u30ff]/;
  const LOCALE_KEY = 'popasmr_locale_v1';
  const LANG_META = {
    en: { code: 'EN', name: 'English', title: 'Language' },
    ru: { code: 'RU', name: 'Русский', title: 'Язык' },
    es: { code: 'ES', name: 'Español', title: 'Idioma' },
    pt: { code: 'PT', name: 'Português (BR)', title: 'Idioma' },
    ja: { code: 'JA', name: '日本語', title: '言語' },
    ko: { code: 'KO', name: '한국어', title: '언어' },
    tr: { code: 'TR', name: 'Türkçe', title: 'Dil' },
    de: { code: 'DE', name: 'Deutsch', title: 'Sprache' },
    fr: { code: 'FR', name: 'Français', title: 'Langue' },
  };
  const SUPPORTED_LOCS = { en: 1, ru: 1, es: 1, pt: 1, ja: 1, ko: 1, tr: 1, de: 1, fr: 1 };
  const compiledPacks = {};
  const loadingPacks = {};
  const origNodeMap = new WeakMap();
  const lastEmittedMap = new WeakMap();
  const origAttrMap = new WeakMap();
  const lastAttrMap = new WeakMap();
  const emittedSet = new Set();

  function getSavedLocale() {
    try {
      const s = localStorage.getItem(LOCALE_KEY);
      return (s && SUPPORTED_LOCS[s]) ? s : null;
    } catch (_) { return null; }
  }

  function normalizeLocale(raw) {
    const s = String(raw || '').trim().toLowerCase().replace(/_/g, '-');
    if (!s || s === 'zh' || s.startsWith('zh-')) return 'en';
    const base = s.split('-')[0];
    return SUPPORTED_LOCS[base] ? base : 'en';
  }

  function detectInitialLocale() {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q) return q.toLowerCase() === 'zh' ? 'en' : normalizeLocale(q);
      const sv = getSavedLocale();
      if (sv) return sv;
      if (window.__POP_INIT_LOCALE && SUPPORTED_LOCS[window.__POP_INIT_LOCALE]) return window.__POP_INIT_LOCALE;
      const b = window.bridge && window.bridge.isInitialized && window.bridge.platform && window.bridge.platform.language;
      if (b) return normalizeLocale(b);
      const nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
      return normalizeLocale(nav);
    } catch (_) { return 'en'; }
  }

  let activeLocale = detectInitialLocale();
  if (typeof document !== 'undefined' && document.documentElement && isEn()) {
    document.documentElement.lang = activeLocale;
  }

  function getPack(loc) {
    if (!loc || loc === 'en') return null;
    if (compiledPacks[loc]) return compiledPacks[loc];
    const raw = window.__POP_LANG_PACKS && window.__POP_LANG_PACKS[loc];
    if (!raw) return null;
    const tpls = (raw.tpl || []).map(([rx, rep]) => {
      try { return [new RegExp(rx), rep]; } catch (_) { return null; }
    }).filter(Boolean);
    const compiled = { exact: raw.exact || {}, tpls };
    compiledPacks[loc] = compiled;
    return compiled;
  }

  function zhToEn(str) {
    if (!CJK_RE.test(str) || JA_KANA_RE.test(str)) return str;
    const trimmed = str.trim();
    const lead = str.slice(0, str.indexOf(trimmed));
    const trail = str.slice(str.indexOf(trimmed) + trimmed.length);

    if (EXACT[trimmed]) return lead + EXACT[trimmed] + trail;

    const emojiMatch = trimmed.match(/^([^\u4e00-\u9fffA-Za-z0-9]+)\s*(.+)$/);
    if (emojiMatch && EXACT[emojiMatch[2]]) {
      return lead + emojiMatch[1] + ' ' + EXACT[emojiMatch[2]] + trail;
    }

    for (let i = 0; i < TPLS.length; i++) {
      const [rx, rep] = TPLS[i];
      if (rx.test(trimmed)) {
        let res = trimmed.replace(rx, rep);
        if (CJK_RE.test(res)) {
          res = res.replace(/(?:[0-9]+(?:°C|K|T)\s*)?[\u4e00-\u9fff][\u4e00-\u9fff0-9A-Za-z°·\s]*/g, seg => {
            const t = seg.trim();
            return EXACT[t] || fallbackReplace(t);
          });
        }
        res = res.replace(/["“”]?[「」]["“”]?/g, '"').replace(/""+/g, '"');
        return lead + res + trail;
      }
    }
    return lead + fallbackReplace(trimmed) + trail;
  }

  function enToTarget(str, loc) {
    const pack = getPack(loc);
    if (!pack || !str || !/[A-Za-z]/.test(str)) return str;
    const trimmed = str.trim();
    if (!trimmed) return str;
    const lead = str.slice(0, str.indexOf(trimmed));
    const trail = str.slice(str.indexOf(trimmed) + trimmed.length);

    if (pack.exact[trimmed]) return lead + pack.exact[trimmed] + trail;

    // Leading emoji/symbol prefix match
    const em = trimmed.match(/^([^A-Za-z0-9]+)\s+(.+)$/);
    if (em && pack.exact[em[2]]) return lead + em[1] + ' ' + pack.exact[em[2]] + trail;

    // Template regex match (recursively localizes captured English/Chinese segments)
    for (let i = 0; i < pack.tpls.length; i++) {
      const [rx, rep] = pack.tpls[i];
      const m = trimmed.match(rx);
      if (m) {
        const res = rep.replace(/\$(\d+)/g, (_, d) => {
          const g = m[Number(d)];
          if (g === undefined) return '';
          if (/[A-Za-z]/.test(g) && g !== 'PopBurst ASMR') return enToTarget(g, loc);
          return g;
        });
        return lead + res + trail;
      }
    }

    // Separator split fallback ("A · B", "A | B", "A — B")
    if (/\s[·|—]\s/.test(trimmed)) {
      const parts = trimmed.split(/(\s[·|—]\s)/);
      let any = false;
      const mapped = parts.map((p, idx) => {
        if (idx % 2 === 1) return p;
        const tp = enToTarget(p, loc);
        if (tp !== p) any = true;
        return tp;
      }).join('');
      if (any) return lead + mapped + trail;
    }

    return str;
  }

  function translateOne(str) {
    if (typeof str !== 'string' || !str) return str;
    if (emittedSet.has(str)) return str;
    if (activeLocale === 'en' && !CJK_RE.test(str)) return str;
    if (cache.has(str)) return cache.get(str);

    const enStr = zhToEn(str);
    let out = activeLocale !== 'en' ? enToTarget(enStr, activeLocale) : enStr;
    if (out !== str && activeLocale !== 'en') {
      emittedSet.add(out);
      emittedSet.add(out.trim());
    }
    cache.set(str, out);
    return out;
  }

  function fallbackReplace(text) {
    let s = text;
    if (EXACT[s]) return EXACT[s];
    // Split on separators first
    if (/[·|｜、：:，,！!？?\n]/.test(s)) {
      s = s.split(/([·|｜、：:，,！!？?\n])/).map(part => {
        const pt = part.trim();
        if (!pt || !CJK_RE.test(pt)) return part;
        if (EXACT[pt]) return part.replace(pt, EXACT[pt]);
        for (let i = 0; i < TPLS.length; i++) {
          const [rx, rep] = TPLS[i];
          if (rx.test(pt)) return part.replace(pt, pt.replace(rx, rep));
        }
        return part;
      }).join('');
    }
    if (!CJK_RE.test(s)) return s;

    // Greedy phrase replacement
    for (let i = 0; i < TOKENS.length; i++) {
      const k = TOKENS[i];
      if (s.includes(k)) {
        s = s.split(k).join(' ' + EXACT[k] + ' ');
        if (!CJK_RE.test(s)) break;
      }
    }
    // Common single-char unit & punctuation cleanup if any CJK still remains
    const units = {
      '颗':'', '粒':'', '卷':'', '刀':'', '次':'', '个':'', '只':'', '根':'', '瓣':'',
      '片':'', '块':'', '关':'', '层':'', '秒':'s', '分':'pts', '开':'ON',
      '第':'Lv.', '剩':'Left ', '已':'', '共':'Total ', '完':'Done', '好':'OK',
      '！':'!', '？':'?', '，':', ', '。':'.', '：':': ', '（':'(', '）':')', '「':'"', '」':'"', '、':', '
    };
    if (CJK_RE.test(s)) {
      s = s.replace(/[\u4e00-\u9fff！？，。：（）「」、]/g, ch => (units[ch] !== undefined ? units[ch] : ''));
    } else {
      s = s.replace(/[！？，。：（）「」、]/g, ch => (units[ch] !== undefined ? units[ch] : ch));
    }
    return s.replace(/\s{2,}/g, ' ').trim();
  }

  function trAuto(s) {
    if (!isEn()) return s;
    return translateOne(s);
  }

  function trHtml(html) {
    if (!isEn() || typeof html !== 'string') return html;
    if (activeLocale === 'en' && !CJK_RE.test(html)) return html;
    return html.replace(/(>|^)([^<]+)(<|$)/g, (m, a, txt, b) => {
      if (!txt || !txt.trim()) return m;
      if (activeLocale === 'en' && !CJK_RE.test(txt)) return m;
      return a + translateOne(txt) + b;
    });
  }

  // Patch CanvasRenderingContext2D so ALL canvas labels, pills, and floats render in the active language!
  if (typeof CanvasRenderingContext2D !== 'undefined') {
    const proto = CanvasRenderingContext2D.prototype;
    const origFill = proto.fillText;
    const origStroke = proto.strokeText;
    const origMeasure = proto.measureText;
    proto.fillText = function(text, x, y, maxWidth) {
      const t = isEn() ? translateOne(String(text)) : text;
      return maxWidth !== undefined ? origFill.call(this, t, x, y, maxWidth) : origFill.call(this, t, x, y);
    };
    proto.strokeText = function(text, x, y, maxWidth) {
      const t = isEn() ? translateOne(String(text)) : text;
      return maxWidth !== undefined ? origStroke.call(this, t, x, y, maxWidth) : origStroke.call(this, t, x, y);
    };
    proto.measureText = function(text) {
      const t = isEn() ? translateOne(String(text)) : text;
      return origMeasure.call(this, t);
    };
  }

  function translateTextNode(node) {
    const p = node && node.parentElement;
    if (!p || p.tagName === 'SCRIPT' || p.tagName === 'STYLE') return;
    if (p.id === 'langToggleBtn' || p.id === 'playLangState' || (p.closest && p.closest('[data-no-i18n]'))) return;
    const cur = node.nodeValue;
    if (!cur || !cur.trim()) return;
    if (!origNodeMap.has(node)) {
      if (emittedSet.has(cur)) return;
      origNodeMap.set(node, cur);
    } else if (cur !== origNodeMap.get(node) && cur !== lastEmittedMap.get(node) && !emittedSet.has(cur)) {
      // Dynamic app code updated this text node to a fresh source string -> record new original!
      origNodeMap.set(node, cur);
    }
    const base = origNodeMap.get(node);
    const next = translateOne(base);
    lastEmittedMap.set(node, next);
    if (next !== cur) node.nodeValue = next;
  }

  // Translate DOM subtree text nodes cleanly in active overseas locale
  function translateDomSubtree(root) {
    if (!isEn() || !root) return;
    if (root.nodeType === 1 && root.closest && root.closest('[data-no-i18n]')) return;
    const skipIds = new Set(['langToggleBtn', 'playLangState']);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) translateTextNode(node);
    if (root.querySelectorAll) {
      root.querySelectorAll('[title],[placeholder],[aria-label],[alt]').forEach(el => {
        if (skipIds.has(el.id) || (el.closest && el.closest('[data-no-i18n]'))) return;
        let am = origAttrMap.get(el);
        if (!am) { am = {}; origAttrMap.set(el, am); }
        let lm = lastAttrMap.get(el);
        if (!lm) { lm = {}; lastAttrMap.set(el, lm); }
        ['title', 'placeholder', 'aria-label', 'alt'].forEach(attr => {
          const cur = el.getAttribute(attr);
          if (!cur) return;
          if (!(attr in am) || (cur !== am[attr] && cur !== lm[attr] && !emittedSet.has(cur))) am[attr] = cur;
          const next = translateOne(am[attr]);
          lm[attr] = next;
          if (next !== cur) el.setAttribute(attr, next);
        });
      });
    }
  }

  function syncLangUI() {
    if (typeof document === 'undefined') return;
    const meta = LANG_META[activeLocale] || LANG_META.en;
    const codeEl = document.getElementById('lobbyLangCode');
    if (codeEl) codeEl.textContent = meta.code;
    const playBadge = document.getElementById('playLangBadge');
    if (playBadge) playBadge.textContent = meta.code;
    const pmLabel = document.getElementById('pmLangLabel');
    if (pmLabel) pmLabel.textContent = meta.title;
    const modalTitle = document.getElementById('langModalTitle');
    if (modalTitle) modalTitle.textContent = meta.title;
    const lobbyBtn = document.getElementById('lobbyLangBtn');
    if (lobbyBtn) { lobbyBtn.title = meta.title + ' (' + meta.name + ')'; lobbyBtn.setAttribute('aria-label', meta.title); }
    document.querySelectorAll('.lang-opt[data-loc]').forEach(btn => {
      const isOn = btn.dataset.loc === activeLocale;
      btn.classList.toggle('on', isOn);
      btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    });
  }

  let obsLock = false;
  function reapplyLocale() {
    cache.clear();
    emittedSet.clear();
    if (typeof document !== 'undefined' && document.documentElement && isEn()) {
      document.documentElement.lang = activeLocale;
    }
    syncLangUI();
    if (typeof PopI18n !== 'undefined' && isEn()) {
      obsLock = true;
      try {
        PopI18n.applyStaticDOM && PopI18n.applyStaticDOM();
        PopI18n.notify && PopI18n.notify();
        if (document.body) translateDomSubtree(document.body);
      } finally { obsLock = false; }
    } else if (typeof document !== 'undefined' && document.body && isEn()) {
      obsLock = true;
      try { translateDomSubtree(document.body); } finally { obsLock = false; }
    }
  }

  function loadLocalePack(loc) {
    if (!loc || loc === 'en' || getPack(loc)) return Promise.resolve(true);
    if (loadingPacks[loc]) return loadingPacks[loc];
    loadingPacks[loc] = new Promise((resolve) => {
      const sc = document.createElement('script');
      sc.src = 'langs/lang_' + loc + '.js?v=278';
      sc.async = true;
      sc.onload = () => resolve(true);
      sc.onerror = () => { delete loadingPacks[loc]; resolve(false); };
      document.head.appendChild(sc);
    });
    return loadingPacks[loc];
  }

  function setLocale(rawLoc, savePref) {
    const loc = normalizeLocale(rawLoc);
    const changed = loc !== activeLocale;
    activeLocale = loc;
    if (savePref) {
      try { localStorage.setItem(LOCALE_KEY, loc); } catch (_) {}
    }
    if (typeof document !== 'undefined' && document.documentElement && isEn()) {
      document.documentElement.lang = loc;
    }
    syncLangUI();
    if (loc === 'en') {
      if (changed) reapplyLocale();
      return Promise.resolve('en');
    }
    if (getPack(loc)) {
      if (changed || document.readyState !== 'loading') reapplyLocale();
      return Promise.resolve(loc);
    }
    return loadLocalePack(loc).then(() => {
      if (activeLocale === loc) reapplyLocale();
      return activeLocale;
    });
  }

  function bindLangSwitcher() {
    const modal = document.getElementById('langModal');
    const lobbyBtn = document.getElementById('lobbyLangBtn');
    const playBtn = document.getElementById('playLangMenuBtn');
    const closeBtn = document.getElementById('langCloseBtn');
    if (!modal) return;
    const openModal = () => {
      const moreMenu = document.getElementById('playMoreMenu');
      if (moreMenu) moreMenu.classList.remove('open');
      syncLangUI();
      modal.classList.add('show');
    };
    const closeModal = () => modal.classList.remove('show');
    if (lobbyBtn) lobbyBtn.addEventListener('click', (e) => { e.stopPropagation(); openModal(); });
    if (playBtn) playBtn.addEventListener('click', (e) => { e.stopPropagation(); openModal(); });
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) { closeModal(); return; }
      const opt = e.target.closest('.lang-opt[data-loc]');
      if (!opt) return;
      const loc = opt.dataset.loc;
      if (!loc || !SUPPORTED_LOCS[loc]) return;
      if (typeof ASMR !== 'undefined' && ASMR.unlock) { try { ASMR.unlock(); ASMR.ratchetTick && ASMR.ratchetTick(1, 0); } catch (_) {} }
      opt.classList.add('loading');
      setLocale(loc, true).then(() => {
        opt.classList.remove('loading');
        closeModal();
      });
    });
    syncLangUI();
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('popasmr:langpack', (ev) => {
      if (ev && ev.detail === activeLocale) reapplyLocale();
    });
  }

  // Wrap PopI18n helpers so cardText, secText, t, trAuto, trHtml all respect activeLocale automatically!
  if (typeof PopI18n !== 'undefined') {
    const _origT = PopI18n.t;
    PopI18n.t = (key, zhFallback, vars) => {
      const base = _origT(key, zhFallback, vars);
      return isEn() ? translateOne(base) : base;
    };
    const _origCardText = PopI18n.cardText;
    PopI18n.cardText = (c) => {
      const r = _origCardText(c);
      if (!isEn() || !r) return r;
      return { name: translateOne(r.name), desc: translateOne(r.desc), tag: r.tag ? translateOne(r.tag) : r.tag };
    };
    const _origSecText = PopI18n.secText;
    PopI18n.secText = (cat, zhMeta) => {
      const r = _origSecText(cat, zhMeta);
      if (!isEn() || !r) return r;
      return { ...r, title: translateOne(r.title), sub: translateOne(r.sub) };
    };
    PopI18n.getLocale = () => (isEn() ? activeLocale : 'zh');
    PopI18n.setLocale = setLocale;
    PopI18n.hasSavedLocale = () => !!getSavedLocale();
    PopI18n.LANG_META = LANG_META;
    PopI18n.trAuto = trAuto;
    PopI18n.trHtml = trHtml;
    PopI18n.translateDomSubtree = translateDomSubtree;
  }

  // Auto-observe dynamic modals/controls in active overseas locale
  function startObserver() {
    bindLangSwitcher();
    const mo = new MutationObserver((muts) => {
      if (!isEn() || obsLock) return;
      obsLock = true;
      try {
        for (const m of muts) {
          if (m.type === 'characterData' && m.target && m.target.nodeValue) {
            translateTextNode(m.target);
          } else if (m.type === 'childList') {
            m.addedNodes.forEach(n => {
              if (n.nodeType === 1) translateDomSubtree(n);
              else if (n.nodeType === 3) translateTextNode(n);
            });
          }
        }
      } finally {
        obsLock = false;
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    if (isEn()) {
      if (activeLocale !== 'en' && !getPack(activeLocale)) {
        loadLocalePack(activeLocale).then(() => reapplyLocale());
      } else {
        obsLock = true;
        try { translateDomSubtree(document.body); } finally { obsLock = false; }
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver, { once: true });
  } else {
    startObserver();
  }
})();


;/*=== analytics.js ===*/
/* 爽感爆爆屋 · 跨平台全站埋点 SDK & 内置可视化运营数据看板
 * - 自动适配：微信小游戏/小程序（wx.reportEvent）、抖音小游戏（tt.reportAnalytics）、可选自建 HTTP 上报接口、本地持久化统计
 * - 覆盖 12 项核心运营指标：启动/平台/设备、玩具点击热度、单局停留时长、切款偏好、积分不足漏斗、广告触发/完播/中断、解锁、分享、海报、许愿投票与留言
 * - 呼出后台看板：网址加 ?admin=1，或快速连点大厅左上角 Logo 5 次
 */
const PopAnalytics = (() => {
  const STORE_KEY = 'popasmr_analytics_v1';
  const UID_KEY = 'popasmr_anon_uid_v1';

  const cfg = () => (window.POP_CONFIG && window.POP_CONFIG.analytics) || {
    enabled: true, wxReportEvent: true, ttReportAnalytics: true, endpointUrl: '', allowAdminPanel: true,
  };

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escHtml = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ESC_MAP[ch]);

  let cachedEnv = null;
  function getEnv() {
    if (cachedEnv && cachedEnv !== 'h5' && cachedEnv !== 'wechat_h5' && cachedEnv !== 'douyin_h5') return cachedEnv;
    if (typeof window.CrazyGames !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK) return (cachedEnv = 'crazygames');
    if (typeof window.YaGames !== 'undefined' || window.ysdk) return (cachedEnv = 'yandex');
    if (typeof window.tt !== 'undefined' && window.tt) return (cachedEnv = 'douyin');
    if (typeof window.wx !== 'undefined' && window.wx) {
      return (cachedEnv = (window.wx.miniProgram && !window.wx.createRewardedVideoAd) ? 'wechat_webview' : 'wechat');
    }
    if (cachedEnv) return cachedEnv;
    const ua = navigator.userAgent || '';
    if (/MicroMessenger/i.test(ua)) return (cachedEnv = 'wechat_h5');
    if (/BytedanceWebview|aweme|Douyin/i.test(ua)) return (cachedEnv = 'douyin_h5');
    return (cachedEnv = 'h5');
  }

  let cachedDevice = null;
  function getDevice() {
    if (cachedDevice) return cachedDevice;
    const ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua)) return (cachedDevice = 'iOS');
    if (/Android/i.test(ua)) return (cachedDevice = 'Android');
    return (cachedDevice = 'Desktop');
  }

  function getUid() {
    try {
      let u = sessionStorage.getItem(UID_KEY);
      if (!u) {
        u = 'u_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
        sessionStorage.setItem(UID_KEY, u);
      }
      return u;
    } catch (_) {
      return 'u_mem';
    }
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function defaultData() {
    return {
      firstSeen: Date.now(),
      sessions: 0,
      days: [],
      env: getEnv(),
      device: getDevice(),
      toys: {},       // { [id]: { name, cat, opens, durSec, interactions, subSwitches } }
      funnel: {
        coinLack: 0,
        unlockPrompt: 0,
        adStart: 0,
        adComplete: 0,
        adAbort: 0,
        adError: 0,
        unlockByAd: 0,
        unlockByCoin: 0,
        shareClick: 0,
        posterOpen: 0,
        posterSave: 0,
        wishVote: 0,
        wishSubmit: 0,
        propBuy: 0,
        dailyCheckin: 0,
        playTaskClaim: 0,
        lowBalanceSupply: 0,
        toyFav: 0,
        levelUp: 0,
      },
      hours: Array(24).fill(0), // 24 小时活跃分布
      recent: [],               // 最近 40 条实时事件流
    };
  }

  let data = defaultData();
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null');
    if (saved && saved.toys && saved.funnel) {
      data = {
        ...defaultData(),
        ...saved,
        funnel: { ...defaultData().funnel, ...saved.funnel },
        hours: Array.isArray(saved.hours) && saved.hours.length === 24 ? saved.hours : Array(24).fill(0),
        recent: Array.isArray(saved.recent) ? saved.recent : [],
      };
    }
  } catch (_) {}

  let saveT = null;
  function persist(immediate = false) {
    const doSave = () => {
      try { sessionStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (_) {}
    };
    if (immediate) { clearTimeout(saveT); saveT = null; doSave(); return; }
    if (!saveT) saveT = setTimeout(() => { saveT = null; doSave(); }, 800);
  }

  function dispatchRemote(eventName, props) {
    const c = cfg();
    if (!c.enabled) return;

    // 1. 微信小游戏 / 小程序官方自定义分析后台（wx.reportEvent）
    if (c.wxReportEvent && typeof window.wx !== 'undefined' && window.wx && typeof window.wx.reportEvent === 'function') {
      try {
        const flat = {};
        for (const [k, v] of Object.entries(props || {})) {
          if (v !== undefined && v !== null) flat[k] = typeof v === 'object' ? JSON.stringify(v) : v;
        }
        window.wx.reportEvent(eventName, flat);
      } catch (_) {}
    }

    // 2. 抖音小游戏官方数据分析后台（tt.reportAnalytics）
    if (c.ttReportAnalytics && typeof window.tt !== 'undefined' && window.tt && typeof window.tt.reportAnalytics === 'function') {
      try {
        const flat = {};
        for (const [k, v] of Object.entries(props || {})) {
          if (v !== undefined && v !== null) flat[k] = String(v);
        }
        window.tt.reportAnalytics(eventName, flat);
      } catch (_) {}
    }

    // 3. 海外 Google Analytics 4（配置 ga4MeasurementId 后自动通过 gtag 上报）
    if (c.ga4MeasurementId && typeof window.gtag === 'function') {
      try { window.gtag('event', eventName, props || {}); } catch (_) {}
    }

    // 4. 可选自建后端 HTTP 上报（如 Cloudflare Workers / Supabase Edge Function）
    if (c.endpointUrl) {
      const payload = JSON.stringify({
        app: (window.POP_CONFIG && window.POP_CONFIG.appName) || '爽感爆爆屋',
        uid: getUid(),
        env: getEnv(),
        device: getDevice(),
        event: eventName,
        props: props || {},
        ts: Date.now(),
      });
      try {
        if (navigator.sendBeacon) {
          navigator.sendBeacon(c.endpointUrl, new Blob([payload], { type: 'application/json' }));
        } else {
          fetch(c.endpointUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
        }
      } catch (_) {}
    }
  }

  // 活跃会话计时（单局玩具停留时长）
  let curToySession = null;

  function track(eventName, props = {}) {
    const c = cfg();
    if (!c.enabled) return;

    const hr = new Date().getHours();
    data.hours[hr] = (data.hours[hr] || 0) + 1;
    data.env = getEnv();
    data.device = getDevice();

    // 更新汇总漏斗指标
    const f = data.funnel;
    switch (eventName) {
      case 'app_launch': {
        data.sessions++;
        const td = todayStr();
        if (!data.days.includes(td)) data.days.push(td);
        break;
      }
      case 'toy_open': {
        const id = props.toy_id || 'unknown';
        const t = data.toys[id] || { name: props.toy_name || id, cat: props.cat || '', opens: 0, durSec: 0, interactions: 0, subSwitches: 0 };
        t.name = props.toy_name || t.name;
        t.cat = props.cat || t.cat;
        t.opens++;
        data.toys[id] = t;
        curToySession = { id, name: t.name, startTs: Date.now(), taps: 0 };
        break;
      }
      case 'toy_interact': {
        const id = props.toy_id || (curToySession && curToySession.id);
        if (id && data.toys[id]) data.toys[id].interactions += (props.count || 1);
        if (curToySession && curToySession.id === id) curToySession.taps += (props.count || 1);
        persist(false);
        return; // 高频交互仅本地累加，在 toy_session_end 时一次性合并上报，节省流量！
      }
      case 'toy_sub_switch': {
        const id = props.toy_id;
        if (id && data.toys[id]) data.toys[id].subSwitches++;
        break;
      }
      case 'toy_session_end': {
        const id = props.toy_id;
        const sec = Math.max(0, Math.round(props.dur_sec || 0));
        if (id && data.toys[id]) data.toys[id].durSec += sec;
        break;
      }
      case 'coin_lack': f.coinLack++; break;
      case 'unlock_prompt': f.unlockPrompt++; break;
      case 'ad_start': f.adStart++; break;
      case 'ad_complete': f.adComplete++; break;
      case 'ad_abort': f.adAbort++; break;
      case 'ad_error': f.adError++; break;
      case 'unlock_toy':
        if (props.method === 'ad') f.unlockByAd++;
        else f.unlockByCoin++;
        break;
      case 'share_click': f.shareClick++; break;
      case 'poster_open': f.posterOpen++; break;
      case 'poster_save': f.posterSave++; break;
      case 'wish_vote': f.wishVote++; break;
      case 'wish_submit': f.wishSubmit++; break;
      case 'prop_buy': f.propBuy++; break;
      case 'daily_checkin': f.dailyCheckin++; break;
      case 'play_task_claim': f.playTaskClaim++; break;
      case 'low_balance_supply': f.lowBalanceSupply++; break;
      case 'toy_fav': f.toyFav++; break;
      case 'level_up': f.levelUp++; break;
    }

    // 写入实时事件流（仅保留最近 40 条）
    data.recent.unshift({
      ev: eventName,
      p: props,
      t: new Date().toTimeString().slice(0, 8),
    });
    if (data.recent.length > 40) data.recent.pop();

    const routine = eventName === 'cat_switch' || eventName === 'audio_toggle' || eventName === 'toy_sub_switch' || eventName === 'toy_fav';
    persist(!routine);
    dispatchRemote(eventName, props);
  }

  function resumeToySession(toyId, toyName) {
    if (!toyId || curToySession) return;
    curToySession = { id: toyId, name: toyName || toyId, startTs: Date.now(), taps: 0 };
  }

  function flush() {
    if (saveT) persist(true);
  }

  function endToySession(reason = 'back') {
    if (!curToySession) return;
    const durSec = Math.max(1, Math.round((Date.now() - curToySession.startTs) / 1000));
    const snap = curToySession;
    curToySession = null;
    track('toy_session_end', {
      toy_id: snap.id,
      toy_name: snap.name,
      dur_sec: durSec,
      taps: snap.taps,
      reason,
    });
  }

  // ---------- 内置中文可视化运营看板（?admin=1 或连点 Logo 5 次呼出） ----------
  const EV_CN = {
    app_launch: '🚀 启动应用',
    toy_open: '🎮 打开玩具',
    toy_session_end: '⏱️ 结束游玩',
    toy_sub_switch: '🔄 切子款式',
    cat_switch: '📂 切分类',
    coin_lack: '💎 积分不足',
    unlock_prompt: '🔒 触发解锁',
    ad_start: '🎬 开始看广告',
    ad_complete: '✅ 广告完播',
    ad_abort: '⏭️ 中途关广告',
    ad_error: '⚠️ 广告失败',
    unlock_toy: '🔓 解锁成功',
    share_click: '📤 分享裂变',
    poster_open: '📸 打开海报',
    poster_save: '💾 保存海报',
    wish_vote: '🗳️ 许愿投票',
    wish_submit: '✉️ 投递心愿',
    prop_buy: '✨ 兑换特效',
    audio_toggle: '🎧 音频切换',
  };

  function fmtDur(sec) {
    if (sec < 60) return `${sec}s`;
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${m}分${s}秒`;
  }

  function ensureAdminModal() {
    let el = document.getElementById('adminModal');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'adminModal';
    el.className = 'modal-mask';
    el.innerHTML = `
      <div class="modal-card admin-card">
        <div class="poster-head">
          <b>📊 爽感爆爆屋 · 运营数据看板</b>
          <button class="modal-x" id="adminCloseBtn">✕</button>
        </div>
        <div class="admin-body" id="adminBody"></div>
        <div class="admin-acts">
          <button class="act-btn primary-press" id="adminExportBtn">📥 导出 JSON</button>
          <button class="act-btn" id="adminClearBtn">🧹 清空本机数据</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    el.addEventListener('click', e => { if (e.target === el) el.classList.remove('show'); });
    document.getElementById('adminCloseBtn').onclick = () => el.classList.remove('show');
    return el;
  }

  function renderAdminBody() {
    const body = document.getElementById('adminBody');
    if (!body) return;
    const toyList = Object.entries(data.toys).map(([id, v]) => ({ id, ...v }));
    const totalOpens = toyList.reduce((s, x) => s + (x.opens || 0), 0);
    const totalDur = toyList.reduce((s, x) => s + (x.durSec || 0), 0);
    const topToys = [...toyList].sort((a, b) => (b.opens * 15 + b.durSec) - (a.opens * 15 + a.durSec)).slice(0, 8);
    const maxOpens = Math.max(1, ...topToys.map(x => x.opens || 1));
    const f = data.funnel;
    const adRate = f.adStart > 0 ? Math.round((f.adComplete / f.adStart) * 100) : 0;

    // 平台对接状态诊断
    const c = window.POP_CONFIG || {};
    const wxId = (c.ads && c.ads.wxRewardUnitId) ? '已配置 ✓' : '未填（模拟中）';
    const ttId = (c.ads && c.ads.ttRewardUnitId) ? '已配置 ✓' : '未填（模拟中）';
    const ep = (c.analytics && c.analytics.endpointUrl) ? '已对接 ✓' : '微信/抖音官方直报';

    // 读取本地许愿留言
    let wishes = [];
    try {
      const ws = JSON.parse(localStorage.getItem('popasmr_wishes_v3') || 'null');
      if (ws && Array.isArray(ws.notes)) wishes = ws.notes.slice(0, 5);
    } catch (_) {}

    body.innerHTML = `
      <div class="admin-env-bar">
        <span>环境：<b>${escHtml(data.env)}</b> · ${escHtml(data.device)}</span>
        <span>微信广告：<b>${wxId}</b> · 抖音广告：<b>${ttId}</b></span>
        <span>上报通道：<b>${ep}</b></span>
      </div>

      <div class="admin-kpi-grid">
        <div class="admin-kpi"><em>累计启动</em><b>${data.sessions}</b><small>活跃 ${data.days.length} 天</small></div>
        <div class="admin-kpi"><em>玩具打开</em><b>${totalOpens}</b><small>玩过 ${toyList.length} 款</small></div>
        <div class="admin-kpi"><em>总游玩时长</em><b>${fmtDur(totalDur)}</b><small>均局 ${totalOpens ? Math.round(totalDur / totalOpens) : 0}s</small></div>
        <div class="admin-kpi"><em>广告完播率</em><b>${adRate}%</b><small>${f.adComplete}/${f.adStart} 次</small></div>
      </div>

      <div class="admin-sec">🔥 玩具热度 & 停留排行（Top ${topToys.length}）</div>
      <div class="admin-bars">
        ${topToys.length ? topToys.map((t, i) => `
          <div class="admin-bar-row">
            <span class="ab-name"><i>${i + 1}</i>${escHtml(t.name)}</span>
            <div class="ab-track"><div class="ab-fill" style="width:${Math.max(10, Math.round((t.opens / maxOpens) * 100))}%"></div></div>
            <span class="ab-val">${t.opens}次 · ${fmtDur(t.durSec)}</span>
          </div>`).join('') : '<div class="admin-empty">暂无玩具点击数据，去玩几款立刻出现排行</div>'}
      </div>

      <div class="admin-sec">🎬 变现与互动漏斗</div>
      <div class="admin-funnel-grid">
        <span>💎 积分不足 <b>${f.coinLack}</b></span>
        <span>🔒 触发解锁 <b>${f.unlockPrompt}</b></span>
        <span>🎬 广告开始 <b>${f.adStart}</b></span>
        <span>✅ 广告完播 <b>${f.adComplete}</b></span>
        <span>🔓 广告解锁 <b>${f.unlockByAd}</b></span>
        <span>📤 分享裂变 <b>${f.shareClick}</b></span>
        <span>📸 打开海报 <b>${f.posterOpen}</b></span>
        <span>🗳️ 许愿投递 <b>${f.wishVote + f.wishSubmit}</b></span>
      </div>

      <div class="admin-sec">📮 玩家许愿墙最新留言</div>
      <div class="admin-list">
        ${wishes.length ? wishes.map(w => `<div class="admin-ev"><b>${escHtml(w.mood)}</b><span>${escHtml(w.text)}</span></div>`).join('') : '<div class="admin-empty">暂无玩家留言</div>'}
      </div>

      <div class="admin-sec">⚡ 最近实时埋点事件流</div>
      <div class="admin-list">
        ${data.recent.slice(0, 10).map(r => {
          const detail = r.p && (r.p.toy_name || r.p.reward || r.p.cat || r.p.item || r.p.action || '');
          return `<div class="admin-ev"><small>${escHtml(r.t)}</small><b>${escHtml(EV_CN[r.ev] || r.ev)}</b><span>${escHtml(detail)}</span></div>`;
        }).join('') || '<div class="admin-empty">暂无事件</div>'}
      </div>
    `;
  }

  function openAdmin(onToast) {
    if (!cfg().allowAdminPanel) return;
    const modal = ensureAdminModal();
    renderAdminBody();
    modal.classList.add('show');

    document.getElementById('adminExportBtn').onclick = () => {
      try {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `爽感爆爆屋_数据快照_${todayStr()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        onToast && onToast('📥 运营数据 JSON 已导出');
      } catch (_) {
        onToast && onToast('导出失败，请尝试在电脑浏览器打开');
      }
    };
    document.getElementById('adminClearBtn').onclick = () => {
      data = defaultData();
      persist(true);
      renderAdminBody();
      onToast && onToast('🧹 本机测试埋点数据已清空');
    };
  }

  function getSnapshot() { return data; }

  return {
    track,
    endToySession,
    resumeToySession,
    flush,
    openAdmin,
    getEnv,
    getSnapshot,
  };
})();


;/*=== assets/meta.js ===*/
window.SQUISHY_META = {
  "fl_hydrangea": {
    "w": 680,
    "h": 677,
    "src": "assets/fl_hydrangea.webp"
  },
  "fl_peony": {
    "w": 680,
    "h": 673,
    "src": "assets/fl_peony.webp"
  },
  "fl_rose": {
    "w": 680,
    "h": 664,
    "src": "assets/fl_rose.webp"
  },
  "fl_sunflower": {
    "w": 677,
    "h": 680,
    "src": "assets/fl_sunflower.webp"
  },
  "sq_bagel": {
    "w": 680,
    "h": 656,
    "src": "assets/sq_bagel.webp"
  },
  "sq_blueberry": {
    "w": 359,
    "h": 680,
    "src": "assets/sq_blueberry.webp"
  },
  "sq_bread": {
    "w": 644,
    "h": 434,
    "src": "assets/sq_bread.webp"
  },
  "sq_cookie": {
    "w": 624,
    "h": 624,
    "src": "assets/sq_cookie.webp"
  },
  "sq_corn": {
    "w": 548,
    "h": 652,
    "src": "assets/sq_corn.webp"
  },
  "sq_duckegg": {
    "src": "assets/sq_duckegg.webp?v=49",
    "w": 489,
    "h": 640
  },
  "sq_flower": {
    "src": "assets/sq_flower.webp?v=19",
    "w": 387,
    "h": 393
  },
  "sq_friedegg": {
    "src": "assets/sq_friedegg.webp?v=19",
    "w": 384,
    "h": 388
  },
  "sq_grape": {
    "w": 340,
    "h": 680,
    "src": "assets/sq_grape.webp"
  },
  "sq_guava": {
    "w": 680,
    "h": 566,
    "src": "assets/sq_guava.webp"
  },
  "sq_hawthorn": {
    "w": 680,
    "h": 637,
    "src": "assets/sq_hawthorn.webp"
  },
  "sq_mochi": {
    "w": 680,
    "h": 489,
    "src": "assets/sq_mochi.webp"
  },
  "sq_orange": {
    "src": "assets/sq_orange.webp?v=19",
    "w": 341,
    "h": 346
  },
  "sq_yolk": {
    "w": 680,
    "h": 633,
    "src": "assets/sq_yolk.webp"
  },
  "fr_dragonfruit": {
    "src": "assets/fr_dragonfruit.webp?v=21",
    "w": 680,
    "h": 680
  },
  "fr_watermelon": {
    "src": "assets/fr_watermelon.webp?v=21",
    "w": 680,
    "h": 680
  },
  "fr_avocado": {
    "src": "assets/fr_avocado.webp?v=21",
    "w": 680,
    "h": 680
  },
  "fr_peach": {
    "src": "assets/fr_peach.webp?v=21",
    "w": 680,
    "h": 680
  },
  "fr_strawberry": {
    "src": "assets/fr_strawberry.webp?v=21",
    "w": 680,
    "h": 680
  },
  "fr_kiwi": {
    "src": "assets/fr_kiwi.webp?v=21",
    "w": 680,
    "h": 680
  },
  "fr_lemon": {
    "src": "assets/fr_lemon.webp?v=21",
    "w": 680,
    "h": 680
  },
  "fr_crystal": {
    "src": "assets/fr_crystal.webp?v=21",
    "w": 680,
    "h": 680
  },
  "sq_boba": {
    "src": "assets/sq_boba.webp?v=19",
    "w": 389,
    "h": 392
  },
  "sq_taro": {
    "src": "assets/sq_taro.webp?v=19",
    "w": 340,
    "h": 336
  },
  "sq_macaron": {
    "src": "assets/sq_macaron.webp?v=19",
    "w": 354,
    "h": 380
  },
  "sq_icegem": {
    "src": "assets/sq_icegem.webp?v=19",
    "w": 358,
    "h": 365
  },
  "fr_grape": {
    "src": "assets/fr_grape.webp?v=21",
    "w": 680,
    "h": 680
  }
};


;/*=== audio.js ===*/
/* POP ASMR · 实时立体声 ASMR 音效合成引擎（纯 Web Audio API，零外部音频依赖）
 * 支持根据触控 X 坐标进行左右声道定位（佩戴耳机沉浸感更强）
 */
const ASMR = (() => {
  let ctx = null, master = null, comp = null;
  let panBank = null, silentBuf = null;
  let whiteBuf = null, pinkBuf = null;
  let userMuted = false, platformMuted = false, muted = false, stereo = true, volume = 0.85, unlocked = false;
  let needsGestureWake = true;
  let bgSuspended = false;
  let lastClockWall = 0, lastClockAudio = -1, frozenStrikes = 0, lastStrikeWall = 0;
  let lastGestureWakeWall = 0;
  let resumeInFlight = false;
  let muteSuspendTimer = null;
  let activeOneShotVoices = 0;
  const MAX_ONE_SHOT_VOICES = 80;
  const pendingSfxTimers = new Set();

  // 持久环境音运行态描述符（用于在 AudioContext closed / 僵尸重建后自动无感恢复）
  let fireActive = null;
  let candleActive = null;
  let natureActive = null;

  function scheduleSfx(fn, ms) {
    const id = setTimeout(() => {
      pendingSfxTimers.delete(id);
      if (muted || bgSuspended || (typeof document !== 'undefined' && document.hidden)) return;
      fn();
    }, ms);
    pendingSfxTimers.add(id);
    return id;
  }

  function clearPendingSfxTimers() {
    pendingSfxTimers.forEach(id => clearTimeout(id));
    pendingSfxTimers.clear();
  }

  function bindAutoDisconnect(source, nodes, countVoice = true) {
    if (countVoice) activeOneShotVoices++;
    let done = false;
    source.onended = () => {
      if (done) return;
      done = true;
      if (countVoice) activeOneShotVoices = Math.max(0, activeOneShotVoices - 1);
      for (let i = 0; i < nodes.length; i++) {
        try { nodes[i] && nodes[i].disconnect(); } catch (_) {}
      }
    };
  }

  function teardownNodes(sources, nodes) {
    for (let i = 0; i < sources.length; i++) {
      try { sources[i] && sources[i].stop(); } catch (_) {}
    }
    for (let i = 0; i < nodes.length; i++) {
      try { nodes[i] && nodes[i].disconnect(); } catch (_) {}
    }
  }

  function holdParam(param, t, minVal = 0.0001) {
    if (!param) return;
    if (typeof param.cancelAndHoldAtTime === 'function') {
      try { param.cancelAndHoldAtTime(t); return; } catch (_) {}
    }
    param.cancelScheduledValues(t);
    const v = Number.isFinite(param.value) ? param.value : minVal;
    param.setValueAtTime(Math.max(minVal, v), t);
  }

  function safePromise(v) {
    return (v && typeof v.then === 'function') ? v : Promise.resolve(v);
  }
  function isCtxRunning(c) {
    return !!c && (!c.state || c.state === 'running');
  }

  function kickAudioHardware(c) {
    if (!c || c.state === 'closed') return;
    try {
      const sr = (Number.isFinite(c.sampleRate) && c.sampleRate >= 8000) ? c.sampleRate : 44100;
      if (!silentBuf) silentBuf = c.createBuffer(1, 128, sr);
      const src = c.createBufferSource();
      src.buffer = silentBuf;
      src.connect(c.destination);
      bindAutoDisconnect(src, [src], false);
      src.start(0);
    } catch (_) {}
  }

  function clearAmbientLoopsSync() {
    clearTimeout(candleCrackleTimer); candleCrackleTimer = null;
    clearTimeout(natureEventTimer); natureEventTimer = null;
    if (fireNodes) {
      const n = fireNodes; fireNodes = null;
      teardownNodes([n.rumbleSrc, n.pinkSrc, n.rainSrc, n.lfo], [n.rumbleSrc, n.rumbleLp, n.rumbleGain, n.lfo, n.lfoGain, n.pinkSrc, n.pinkLp, n.pinkGain, n.rainSrc, n.rainBp, n.rainGain, n.bus]);
    }
    if (blenderNodes) {
      const n = blenderNodes; blenderNodes = null;
      teardownNodes([n.osc, n.swirl], [n.osc, n.lp, n.og, n.swirl, n.bp, n.sg, n.bus]);
    }
    if (candleLoopNode) {
      const n = candleLoopNode; candleLoopNode = null;
      teardownNodes([n.src], [n.src, n.flt, n.g]);
    }
    if (natureNodes) {
      const n = natureNodes; natureNodes = null;
      teardownNodes([n.srcLow, n.srcHi], [n.srcLow, n.fltLow, n.gLow, n.srcHi, n.fltHi, n.gHi]);
    }
  }

  function rearmAmbientDetailTimers() {
    if (!ctx || !isCtxRunning(ctx) || muted || bgSuspended || (typeof document !== 'undefined' && document.hidden)) return;
    if (fireNodes && fireActive) fireAmbientUpdate(fireActive.mode, fireActive.pinkLevel, fireActive.heat);
    if (candleLoopNode && candleActive) {
      candleLoopUpdate(candleActive.wickType);
      if (!candleCrackleTimer) candleCrackleTimer = setTimeout(scheduleCandleCrackle, 180);
    }
    if (natureNodes && natureActive) {
      applyNaturePreset(natureActive.mode, natureActive.intensity);
      if (!natureEventTimer) natureEventTimer = setTimeout(scheduleNatureDetail, 200);
    }
  }

  function restoreActiveAmbients() {
    if (!ctx || ctx.state === 'closed' || muted || bgSuspended) return;
    if (fireActive && !fireNodes) fireAmbientStart(fireActive.mode, fireActive.pinkLevel, fireActive.heat);
    if (candleActive && !candleLoopNode) candleLoopStart(candleActive.wickType);
    if (natureActive && !natureNodes) natureStart(natureActive.mode, natureActive.intensity);
  }

  function buildContext() {
    let localCtx = null;
    try {
      if (typeof window !== 'undefined' && typeof window.__createWxAudioContext === 'function') {
        localCtx = window.__createWxAudioContext();
      } else {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        localCtx = new AC();
      }
      if (!localCtx) return null;
    } catch (err) {
      console.warn('[ASMR] createContext failed:', err);
      ctx = null;
      return null;
    }
    try {
      ctx = localCtx;
      if (typeof localCtx.createDynamicsCompressor === 'function') {
        try {
          comp = localCtx.createDynamicsCompressor();
          comp.threshold.value = -14;
          comp.knee.value = 18;
          comp.ratio.value = 6;
          comp.attack.value = 0.002;
          comp.release.value = 0.12;
        } catch (_) {
          comp = localCtx.createGain();
        }
      } else {
        comp = localCtx.createGain();
      }

      master = localCtx.createGain();
      master.gain.value = muted ? 0 : volume;
      comp.connect(master);
      master.connect(localCtx.destination);

      // 预创建 11 路可复用立体声声相通道（微信不支持 createStereoPanner 时安全降级直连 comp）
      panBank = null;
      if (typeof localCtx.createStereoPanner === 'function') {
        try {
          panBank = [];
          for (let i = 0; i < 11; i++) {
            const p = localCtx.createStereoPanner();
            p.pan.value = -0.75 + i * 0.15;
            p.connect(comp);
            panBank.push(p);
          }
        } catch (_) {
          panBank = null;
        }
      }

      // 全量一次性音频节点自动断连护盾（仅追踪 wrap 后新建的瞬态节点，绝不误断外部/永久总线！）
      try {
        const permNodes = new Set([localCtx.destination, comp, master]);
        if (panBank) panBank.forEach(p => permNodes.add(p));
        const trackEdge = (node) => {
          if (!node || typeof node.connect !== 'function' || node.__agTracked) return node;
          node.__agTracked = true;
          node.__agTransient = true;
          const origConn = node.connect.bind(node);
          node.connect = function (dest) {
            if (dest && dest.__agTransient && !permNodes.has(dest)) {
              if (!node.__agOuts) node.__agOuts = new Set();
              node.__agOuts.add(dest);
            }
            return origConn.apply(this, arguments);
          };
          return node;
        };
        const collectChain = (root) => {
          const seen = new Set();
          const q = [root];
          while (q.length) {
            const cur = q.pop();
            if (!cur || !cur.__agTransient || seen.has(cur) || permNodes.has(cur)) continue;
            seen.add(cur);
            if (cur.__agOuts) cur.__agOuts.forEach(nxt => { if (nxt && nxt.__agTransient && !seen.has(nxt) && !permNodes.has(nxt)) q.push(nxt); });
          }
          return [...seen];
        };
        const wrapFactory = (name, isSource) => {
          if (typeof localCtx[name] !== 'function') return;
          const orig = localCtx[name].bind(localCtx);
          localCtx[name] = function () {
            const node = orig.apply(this, arguments);
            trackEdge(node);
            if (isSource && node && typeof node.start === 'function') {
              const origStart = node.start.bind(node);
              node.start = function () {
                if (!node.loop && !node.onended) {
                  const chain = collectChain(node);
                  chain.forEach(n => { n.__agRefs = (n.__agRefs || 0) + 1; });
                  let cleaned = false;
                  node.onended = () => {
                    if (cleaned) return;
                    cleaned = true;
                    chain.forEach(n => {
                      n.__agRefs = Math.max(0, (n.__agRefs || 1) - 1);
                      if (n.__agRefs <= 0) {
                        try { n.disconnect(); } catch (_) {}
                        if (n.__agOuts) n.__agOuts.clear();
                      }
                    });
                  };
                }
                return origStart.apply(this, arguments);
              };
            }
            return node;
          };
        };
        wrapFactory('createOscillator', true);
        wrapFactory('createBufferSource', true);
        wrapFactory('createGain', false);
        wrapFactory('createBiquadFilter', false);
        wrapFactory('createWaveShaper', false);
      } catch (_) {}

      const sr = (Number.isFinite(localCtx.sampleRate) && localCtx.sampleRate >= 8000) ? localCtx.sampleRate : 44100;
      try { silentBuf = localCtx.createBuffer(1, 128, sr); } catch (_) { silentBuf = null; }

      // 预生成 2 秒白噪声 & 粉红噪声缓冲（同时 copyToChannel 兼容 iOS/Android 微信原生 C++ AudioBuffer！）
      if (!whiteBuf || !pinkBuf || whiteBuf.sampleRate !== sr || pinkBuf.sampleRate !== sr) {
        const len = Math.round(sr * 2);
        whiteBuf = localCtx.createBuffer(1, len, sr);
        pinkBuf = localCtx.createBuffer(1, len, sr);
        const wd = whiteBuf.getChannelData(0), pd = pinkBuf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          wd[i] = w;
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.96900 * b2 + w * 0.1538520;
          b3 = 0.86650 * b3 + w * 0.3104856;
          b4 = 0.55000 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.0168980;
          pd[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
          b6 = w * 0.115926;
        }
        if (typeof whiteBuf.copyToChannel === 'function') {
          try { whiteBuf.copyToChannel(wd, 0); pinkBuf.copyToChannel(pd, 0); } catch (_) {}
        }
      }

      lastClockWall = performance.now();
      lastClockAudio = localCtx.currentTime || 0;
      frozenStrikes = 0;
      resumeInFlight = false;
      activeOneShotVoices = 0;
      unlocked = isCtxRunning(localCtx);

      try {
        localCtx.onstatechange = () => {
          if (ctx !== localCtx) return;
          if (isCtxRunning(localCtx)) {
            needsGestureWake = false;
            unlocked = true;
            lastClockWall = performance.now();
            lastClockAudio = localCtx.currentTime || 0;
            frozenStrikes = 0;
            if (master) {
              try {
                master.gain.cancelScheduledValues(localCtx.currentTime);
                master.gain.setValueAtTime(muted ? 0 : volume, localCtx.currentTime);
              } catch (_) {}
            }
            rearmAmbientDetailTimers();
          } else {
            needsGestureWake = true;
            unlocked = false;
            if (!bgSuspended && !(typeof document !== 'undefined' && document.hidden) && !muted && localCtx.state !== 'closed' && !resumeInFlight) {
              resumeInFlight = true;
              safePromise(localCtx.resume()).catch(() => {}).then(() => { if (ctx === localCtx) resumeInFlight = false; });
            }
          }
        };
      } catch (_) {}
      return localCtx;
    } catch (err) {
      console.warn('[ASMR] buildContext error:', err);
      ctx = null; master = null; comp = null; panBank = null;
      return null;
    }
  }

  function rebuildDeadContext() {
    clearPendingSfxTimers();
    clearAmbientLoopsSync();
    const old = ctx;
    ctx = null; master = null; comp = null; panBank = null; silentBuf = null;
    resumeInFlight = false;
    if (old) {
      try { old.onstatechange = null; } catch (_) {}
      if (old.state !== 'closed') {
        try { safePromise(old.close()).catch(() => {}); } catch (_) {}
      }
    }
    const created = buildContext();
    if (created) restoreActiveAmbients();
    return created;
  }

  function ensure(fromGesture = false) {
    if (muted) return null;
    if (!fromGesture && (bgSuspended || (typeof document !== 'undefined' && document.hidden))) return null;
    if (fromGesture) {
      bgSuspended = false;
      lastGestureWakeWall = performance.now();
      clearTimeout(muteSuspendTimer); muteSuspendTimer = null;
    }
    if (!ctx || ctx.state === 'closed') {
      if (ctx) {
        clearAmbientLoopsSync();
        try { ctx.onstatechange = null; } catch (_) {}
        ctx = null;
      }
      if (!buildContext()) return null;
      restoreActiveAmbients();
    }

    const nowWall = performance.now();
    // 移动端 iOS/微信 WebView 僵尸音频时钟自愈检测：
    // 若系统回报 state==='running' 但 currentTime 长时间纹丝不动，则在用户触屏手势内自动重建全新 AudioContext！
    if (ctx.state === 'running') {
      if (ctx.currentTime > lastClockAudio + 0.001) {
        lastClockAudio = ctx.currentTime;
        lastClockWall = nowWall;
        frozenStrikes = 0;
      } else if (fromGesture && lastClockWall > 0 && nowWall - lastClockWall > 650) {
        if (nowWall - lastStrikeWall >= 350) {
          lastStrikeWall = nowWall;
          frozenStrikes++;
        }
        if (frozenStrikes >= 2 || nowWall - lastClockWall > 1500) {
          if (!rebuildDeadContext()) return null;
        }
      }
    }

    if (!ctx) return null;
    const localCtx = ctx;
    if (!isCtxRunning(localCtx)) {
      // 同时覆盖 'suspended' 与 iOS 特有的 'interrupted'！
      needsGestureWake = true;
      if (!resumeInFlight && typeof localCtx.resume === 'function') {
        resumeInFlight = true;
        safePromise(localCtx.resume()).then(() => {
          if (ctx !== localCtx) return;
          resumeInFlight = false;
          if (!isCtxRunning(localCtx)) return;
          needsGestureWake = false;
          unlocked = true;
          lastClockWall = performance.now();
          lastClockAudio = localCtx.currentTime || 0;
          frozenStrikes = 0;
          if (master) {
            try {
              master.gain.cancelScheduledValues(localCtx.currentTime);
              master.gain.setValueAtTime(muted ? 0 : volume, localCtx.currentTime);
            } catch (_) {}
          }
          if (fromGesture) kickAudioHardware(localCtx);
          rearmAmbientDetailTimers();
        }).catch(() => {
          if (ctx === localCtx) resumeInFlight = false;
        });
      }
      if (fromGesture) kickAudioHardware(localCtx);
    } else if (fromGesture && needsGestureWake) {
      needsGestureWake = false;
      kickAudioHardware(localCtx);
    }

    unlocked = isCtxRunning(localCtx);
    return localCtx;
  }

  function wakeFromGesture() {
    ensure(true);
  }

  function isHealthy() {
    if (!ctx || !isCtxRunning(ctx) || needsGestureWake) return false;
    const nowWall = performance.now();
    if (lastClockWall > 0 && nowWall - lastClockWall > 700 && ctx.currentTime <= lastClockAudio + 0.001) {
      return false;
    }
    return true;
  }

  function outNode(pan = 0) {
    if (!stereo || !panBank) return comp;
    const safePan = Number.isFinite(pan) ? pan : 0;
    const clamped = Math.max(-0.75, Math.min(0.75, safePan));
    const idx = Math.max(0, Math.min(10, Math.round((clamped + 0.75) / 0.15)));
    return panBank[idx] || comp;
  }

  function vibe(ms = 8) {
    if (muted || bgSuspended || (typeof document !== 'undefined' && document.hidden)) return;
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    try { navigator.vibrate(ms); } catch (_) {}
  }

  function noiseBurst(buf, { delay = 0, dur = 0.05, type = 'bandpass', freq = 2000, freqEnd = null, q = 2, gain = 0.3, attack = 0.002, pan = 0 }) {
    if (!buf || muted || bgSuspended) return;
    const c = ensure(); if (!c || muted) return;
    if (!isCtxRunning(c) && performance.now() - lastGestureWakeWall > 400) return;
    if (activeOneShotVoices >= MAX_ONE_SHOT_VOICES) return;
    try {
      const safeDur = Math.max(0.005, Number.isFinite(dur) ? dur : 0.05);
      const safeDelay = Math.max(0, Number.isFinite(delay) ? delay : 0);
      const safeGain = Math.max(0.0002, Number.isFinite(gain) ? gain : 0.0002);
      const maxHz = Math.max(4000, (c.sampleRate || 44100) * 0.45);
      const safeFreq = Math.max(20, Math.min(maxHz, Number.isFinite(freq) ? freq : 2000));
      const t = (c.currentTime || 0) + safeDelay;
      const src = c.createBufferSource();
      src.buffer = buf;
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(safeFreq, t);
      if (freqEnd) {
        const safeEnd = Math.max(40, Math.min(maxHz, Number.isFinite(freqEnd) ? freqEnd : safeFreq));
        f.frequency.exponentialRampToValueAtTime(safeEnd, t + safeDur);
      }
      f.Q.value = Number.isFinite(q) ? q : 2;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(safeGain, t + Math.min(attack, safeDur * 0.4));
      g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur);
      src.connect(f); f.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(src, [src, f, g]);
      const bDur = buf.duration || 2;
      if (safeDur + 0.02 >= bDur) {
        src.loop = true;
        src.start(t, Math.random() * Math.max(0, bDur - 0.05));
        src.stop(t + safeDur + 0.02);
      } else {
        const maxOff = Math.max(0, bDur - safeDur - 0.05);
        const offset = maxOff > 0 ? Math.random() * maxOff : 0;
        src.start(t, offset, safeDur + 0.02);
      }
    } catch (_) {}
  }

  // 1. 脆皮裂开声（糖壳/蜡壳/巧克力脆壳）
  function crackle(intensity = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const count = Math.max(2, Math.min(7, Math.round(3 + intensity * 4)));
    for (let i = 0; i < count; i++) {
      const delay = i * (0.008 + Math.random() * 0.016);
      const freq = 2400 + Math.random() * 4200;
      noiseBurst(whiteBuf, {
        delay, dur: 0.014 + Math.random() * 0.022,
        type: 'bandpass', freq, freqEnd: freq * 0.65,
        q: 2.2 + Math.random() * 2.5, gain: (0.28 + Math.random() * 0.25) * Math.min(1.2, intensity),
        attack: 0.0008, pan: pan + (Math.random() - 0.5) * 0.25,
      });
    }
    // 脆壳断裂的一点低频骨架
    noiseBurst(pinkBuf, { delay: 0, dur: 0.035, type: 'bandpass', freq: 950 + Math.random() * 400, q: 1.5, gain: 0.22 * intensity, attack: 0.001, pan });
    vibe(10);
  }

  // 2. 海葡萄 / 爆珠 "bibobibo" 脆爆声
  function pop(size = 1, pan = 0, wet = true) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const dest = outNode(pan);
    // 主气泡音：快速上挑的清脆水珠感
    const osc = c.createOscillator();
    const g = c.createGain();
    const base = (540 + Math.random() * 340) / Math.max(0.65, Math.min(1.4, size));
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base * 0.72, t);
    osc.frequency.exponentialRampToValueAtTime(base * 2.55, t + 0.028);
    osc.frequency.exponentialRampToValueAtTime(base * 1.15, t + 0.055);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.36, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    osc.connect(g); g.connect(dest);
    osc.start(t); osc.stop(t + 0.065);

    // 膜破裂瞬态脆响
    noiseBurst(whiteBuf, { delay: 0, dur: 0.018, type: 'bandpass', freq: 3400 + Math.random() * 2400, q: 3.2, gain: 0.34, attack: 0.0006, pan });
    if (wet) {
      // 爆汁微溅声
      noiseBurst(pinkBuf, { delay: 0.012, dur: 0.045, type: 'highpass', freq: 1800 + Math.random() * 900, q: 1, gain: 0.14, attack: 0.004, pan });
    }
    vibe(6);
  }

  // 3. 软 fufu 捏捏揉压声
  let lastSquish = 0;
  function squish(intensity = 0.7, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastSquish < 85) return;
    lastSquish = now;
    const freq = 320 + Math.random() * 260 + intensity * 180;
    noiseBurst(pinkBuf, {
      dur: 0.09 + Math.random() * 0.06, type: 'bandpass',
      freq, freqEnd: freq * 0.65, q: 3.5, gain: 0.22 * Math.min(1.1, intensity), attack: 0.018, pan,
    });
  }

  // 4. 裹脆皮浇淋声
  function glazePour(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    for (let i = 0; i < 6; i++) {
      noiseBurst(pinkBuf, {
        delay: i * 0.055, dur: 0.11, type: 'bandpass',
        freq: 650 + i * 160, freqEnd: 450 + i * 120, q: 3, gain: 0.16, attack: 0.02, pan: (i - 2.5) * 0.12,
      });
    }
  }

  // 5. 玻璃 / 水晶切块 + 清脆落地叮当
  function glassSlice(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 晶莹切割摩擦声
    noiseBurst(whiteBuf, { dur: 0.12, type: 'bandpass', freq: 5200, freqEnd: 3200, q: 4, gain: 0.24, attack: 0.004, pan });
    // 脆裂微响
    crackle(0.7, pan);
    // 玻璃共鸣泛音
    const base = 1480 + Math.random() * 520;
    [1, 2.756, 4.92].forEach((ratio, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * ratio, t + 0.02);
      const amp = 0.11 / (idx + 1);
      g.gain.setValueAtTime(0.0001, t + 0.02);
      g.gain.linearRampToValueAtTime(amp, t + 0.026);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28 / (idx + 0.6));
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t + 0.02); osc.stop(t + 0.34);
    });
    vibe(12);
  }

  function glassClink(pitch = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const base = (1760 + Math.random() * 420) * pitch;
    [1, 2.71, 5.18].forEach((r, idx) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(base * r, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09 / (idx + 1), t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22 / (idx + 0.7));
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.25);
    });
  }

  // 6. 完美椰子切片（硬壳脆响 + 清脆椰肉 + 椰汁水花）
  function coconutSlice(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 外壳清脆一咔
    noiseBurst(pinkBuf, { dur: 0.04, type: 'bandpass', freq: 1100, freqEnd: 520, q: 2.5, gain: 0.42, attack: 0.001, pan });
    // 椰肉清脆切开
    noiseBurst(whiteBuf, { delay: 0.015, dur: 0.095, type: 'bandpass', freq: 3200, freqEnd: 1700, q: 2.2, gain: 0.26, attack: 0.003, pan });
    // 椰汁滴落
    for (let i = 0; i < 3; i++) {
      scheduleSfx(() => pop(1.25 + Math.random() * 0.3, pan + (Math.random() - 0.5) * 0.3, false), 35 + i * 38);
    }
    vibe(12);
  }

  // 7. 切地球（岩石脆裂 + 深层熔岩低鸣）
  function earthSlice(depthRatio = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 岩石切片声
    noiseBurst(pinkBuf, { dur: 0.14, type: 'bandpass', freq: 1400 - depthRatio * 600, freqEnd: 420, q: 1.8, gain: 0.38, attack: 0.004, pan });
    crackle(0.65, pan);
    // 越靠近地核，低频轰鸣越深沉
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    const f0 = 135 - depthRatio * 65;
    osc.frequency.setValueAtTime(f0 * 1.3, t);
    osc.frequency.exponentialRampToValueAtTime(f0, t + 0.24);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.18 + depthRatio * 0.14, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.3);
    vibe(14);
  }

  // 8. 软陶 / 香皂切片（干爽顺滑的切块 ASMR）
  function claySlice(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    noiseBurst(pinkBuf, { dur: 0.13, type: 'bandpass', freq: 2200, freqEnd: 1150, q: 2.0, gain: 0.30, attack: 0.006, pan });
    noiseBurst(whiteBuf, { delay: 0.02, dur: 0.08, type: 'bandpass', freq: 4400, freqEnd: 2600, q: 2.5, gain: 0.14, attack: 0.004, pan });
    // 切片落地轻响
    noiseBurst(pinkBuf, { delay: 0.12, dur: 0.04, type: 'lowpass', freq: 420, q: 1, gain: 0.18, attack: 0.002, pan: pan + 0.15 });
    vibe(8);
  }

  // 9. 气球水宝宝音效
  function balloonPump(pressure = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    noiseBurst(pinkBuf, { dur: 0.11, type: 'bandpass', freq: 900 + pressure * 1200, freqEnd: 1600 + pressure * 1400, q: 2, gain: 0.26, attack: 0.01, pan });
    const t = c.currentTime, osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160 + pressure * 180, t);
    osc.frequency.exponentialRampToValueAtTime(220 + pressure * 240, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.11);
  }

  function balloonPop(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 强烈爆破低频冲击
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.11);
    g.gain.setValueAtTime(0.65, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.14);
    // 乳胶撕裂白噪
    noiseBurst(whiteBuf, { dur: 0.14, type: 'bandpass', freq: 1800, freqEnd: 650, q: 0.8, gain: 0.65, attack: 0.0008, pan });
    vibe(35);
  }

  function waterBalloonPop(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 1. 乳胶瞬间绷破 "啪！"
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.085);
    g.gain.setValueAtTime(0.55, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.105);
    noiseBurst(whiteBuf, { dur: 0.055, type: 'bandpass', freq: 2400, freqEnd: 900, q: 1.2, gain: 0.48, attack: 0.0006, pan });
    // 2. 大水量 "哗啦——" 泼洒炸裂瀑布水声 + 后续清脆水珠滴落！
    noiseBurst(pinkBuf, { delay: 0.018, dur: 0.36, type: 'bandpass', freq: 1550, freqEnd: 460, q: 0.85, gain: 0.56, attack: 0.008, pan });
    noiseBurst(whiteBuf, { delay: 0.025, dur: 0.28, type: 'highpass', freq: 2200, q: 0.8, gain: 0.30, attack: 0.012, pan });
    for (let i = 0; i < 6; i++) {
      scheduleSfx(() => pop(1.0 + Math.random() * 0.75, pan + (Math.random() - 0.5) * 0.6, true), 90 + i * 52);
    }
    vibe(28);
  }

  function waterSlosh(intensity = 0.8, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    noiseBurst(pinkBuf, { dur: 0.14, type: 'bandpass', freq: 620 + Math.random() * 380, freqEnd: 320, q: 2.2, gain: 0.24 * intensity, attack: 0.016, pan });
    vibe(4);
  }

  let lastBounce = 0;
  function beadBounce(vel = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastBounce < 26) return;
    lastBounce = now;
    const t = c.currentTime;
    const osc = c.createOscillator(), g = c.createGain();
    const f = 920 + Math.random() * 780;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f * 0.85, t);
    osc.frequency.exponentialRampToValueAtTime(f * 1.45, t + 0.022);
    const amp = Math.min(0.16, 0.04 + vel * 0.015);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.036);
  }

  // 10. 赛博解压盘（4 颗独立声学键帽 + 6 大差异化轴体/音效包 + 磁吸推牌 + 棘轮旋钮）
  function keyThock(pitchMul = 1, clicky = false, pan = 0) {
    cyberKey(clicky ? 1 : 0, clicky ? 'blue' : 'mahjong', pan, pitchMul);
  }

  function cyberKey(keyIdx = 0, pack = 'mahjong', pan = 0, pitchMul = 1) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const jitter = 0.97 + Math.random() * 0.06;

    // 4 颗键帽各自不同的基础物理性格（0:爽THOCK深沉闷厚 | 1:脆CLICK高频脆响 | 2:爆SNAP中频弹爆 | 3:稳CLACK实心重击）
    // 针对手机/电脑外放做了响度与中频瞬态增强，保证每颗按键都清脆饱满有力度！
    if (pack === 'mahjong') {
      if (keyIdx === 0) {
        // 爽 THOCK：深沉空腔麻将闷厚触底 + 饱满中频石子腔鸣 + 回弹
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(210 * pitchMul * jitter, t);
        osc.frequency.exponentialRampToValueAtTime(76 * pitchMul, t + 0.068);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.92, t + 0.0018); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.09);

        const body = c.createOscillator(), bg = c.createGain();
        body.type = 'sine';
        body.frequency.setValueAtTime(480 * pitchMul * jitter, t);
        body.frequency.exponentialRampToValueAtTime(190 * pitchMul, t + 0.032);
        bg.gain.setValueAtTime(0.0001, t); bg.gain.linearRampToValueAtTime(0.54, t + 0.001); bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
        body.connect(bg); bg.connect(outNode(pan)); body.start(t); body.stop(t + 0.042);

        noiseBurst(pinkBuf, { dur: 0.032, type: 'bandpass', freq: 1200 * jitter, q: 1.4, gain: 1.18, attack: 0.0006, pan });
        noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 2100 * jitter, q: 2.0, gain: 0.48, attack: 0.0004, pan });
        noiseBurst(pinkBuf, { delay: 0.038, dur: 0.018, type: 'bandpass', freq: 1750, q: 1.8, gain: 0.48, attack: 0.0005, pan });
      } else if (keyIdx === 1) {
        // 脆 CLICK：石子轴清脆双拍脆弹（高频明快响亮）
        noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 4200 * jitter, q: 2.0, gain: 1.15, attack: 0.0003, pan });
        noiseBurst(whiteBuf, { delay: 0.012, dur: 0.016, type: 'bandpass', freq: 5600 * jitter, q: 2.2, gain: 0.92, attack: 0.0003, pan });
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(760 * jitter, t); osc.frequency.exponentialRampToValueAtTime(290, t + 0.028);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.68, t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.034);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.038);
      } else if (keyIdx === 2) {
        // 爆 SNAP：干脆利落的中高频石子爆点声
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(420 * jitter, t); osc.frequency.exponentialRampToValueAtTime(145, t + 0.038);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.86, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.046);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.05);
        noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 2850 * jitter, q: 1.8, gain: 1.25, attack: 0.0004, pan });
        noiseBurst(pinkBuf, { dur: 0.026, type: 'bandpass', freq: 1500 * jitter, q: 1.6, gain: 0.85, attack: 0.0005, pan });
      } else {
        // 稳 CLACK：重手厚实黄铜定位板大键触底
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(275 * jitter, t); osc.frequency.exponentialRampToValueAtTime(92, t + 0.056);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.96, t + 0.0012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.068);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.072);
        const sub = c.createOscillator(), sg = c.createGain();
        sub.type = 'triangle'; sub.frequency.setValueAtTime(520 * jitter, t); sub.frequency.exponentialRampToValueAtTime(175, t + 0.026);
        sg.gain.setValueAtTime(0.0001, t); sg.gain.linearRampToValueAtTime(0.46, t + 0.0008); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
        sub.connect(sg); sg.connect(outNode(pan)); sub.start(t); sub.stop(t + 0.036);
        noiseBurst(pinkBuf, { dur: 0.030, type: 'bandpass', freq: 1850 * jitter, q: 1.4, gain: 1.28, attack: 0.0005, pan });
        noiseBurst(whiteBuf, { delay: 0.006, dur: 0.018, type: 'bandpass', freq: 3300, q: 2.0, gain: 0.82, attack: 0.0004, pan });
      }
    } else if (pack === 'blue') {
      // 清脆青轴：4 键不同频段的钢丝段落双咔哒（高响度清脆利落！）
      const freqs = [3200, 5200, 4200, 2500];
      const bodies = [260, 480, 370, 205];
      const pings = [1550, 2350, 1950, 1280];
      const f = freqs[keyIdx % 4] * jitter, b = bodies[keyIdx % 4] * jitter, p = pings[keyIdx % 4] * jitter;
      noiseBurst(whiteBuf, { dur: 0.016, type: 'bandpass', freq: f, q: 2.0, gain: 1.32, attack: 0.00025, pan });
      noiseBurst(whiteBuf, { delay: 0.015, dur: 0.018, type: 'bandpass', freq: f * 1.22, q: 2.2, gain: 1.12, attack: 0.00025, pan });
      const ping = c.createOscillator(), pg = c.createGain();
      ping.type = 'triangle'; ping.frequency.setValueAtTime(p, t); ping.frequency.exponentialRampToValueAtTime(p * 0.46, t + 0.022);
      pg.gain.setValueAtTime(0.0001, t); pg.gain.linearRampToValueAtTime(0.52, t + 0.0006); pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.026);
      ping.connect(pg); pg.connect(outNode(pan)); ping.start(t); ping.stop(t + 0.03);
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(b, t + 0.012); osc.frequency.exponentialRampToValueAtTime(b * 0.45, t + 0.046);
      g.gain.setValueAtTime(0.0001, t + 0.012); g.gain.linearRampToValueAtTime(0.76, t + 0.013); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.052);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t + 0.012); osc.stop(t + 0.056);
    } else if (pack === 'rain') {
      // 雨滴茶轴：润泽饱满的雨滴落木微段落音（4 颗不同水珠润度与高低腔体）
      const tones = [330, 580, 450, 260];
      const f = tones[keyIdx % 4] * jitter;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * 0.84, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.52, t + 0.032);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, t + 0.068);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.82, t + 0.0025); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.082);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.088);
      const ov = c.createOscillator(), og = c.createGain();
      ov.type = 'triangle'; ov.frequency.setValueAtTime(f * 2.05, t); ov.frequency.exponentialRampToValueAtTime(f * 1.4, t + 0.03);
      og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(0.30, t + 0.0015); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
      ov.connect(og); og.connect(outNode(pan)); ov.start(t); ov.stop(t + 0.04);
      noiseBurst(pinkBuf, { dur: 0.032, type: 'bandpass', freq: 1350 + keyIdx * 480, q: 1.5, gain: 0.96, attack: 0.0015, pan });
      noiseBurst(whiteBuf, { dur: 0.015, type: 'bandpass', freq: 2600 + keyIdx * 420, q: 2.4, gain: 0.42, attack: 0.0005, pan });
    } else if (pack === 'typewriter') {
      // 复古打字机：铸铁连杆重敲色带 + 第 4 键（稳）附带响亮黄铜回车清铃 "叮！"
      const clackF = [2400, 3800, 3100, 1950][keyIdx % 4] * jitter;
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: clackF, q: 1.8, gain: 1.38, attack: 0.0003, pan });
      noiseBurst(pinkBuf, { delay: 0.007, dur: 0.038, type: 'lowpass', freq: 1100, q: 1.2, gain: 1.28, attack: 0.0008, pan });
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'square';
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1850;
      osc.frequency.setValueAtTime(210 + keyIdx * 48, t); osc.frequency.exponentialRampToValueAtTime(78, t + 0.042);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.64, t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      osc.connect(lp); lp.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.055);
      if (keyIdx === 3) {
        // 复古打字机回车铜铃 "叮——"
        [2480, 4960].forEach((bf, bi) => {
          const bo = c.createOscillator(), bg = c.createGain();
          bo.type = 'sine'; bo.frequency.setValueAtTime(bf, t + 0.018);
          bg.gain.setValueAtTime(0.0001, t + 0.018);
          bg.gain.linearRampToValueAtTime(bi === 0 ? 0.48 : 0.22, t + 0.021);
          bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
          bo.connect(bg); bg.connect(outNode(pan)); bo.start(t + 0.018); bo.stop(t + 0.54);
        });
      }
    } else if (pack === 'wood') {
      // 红木静心键：4 音阶五声空灵红木马林巴木块叩击（C4 / D4 / E4 / G4）
      const notes = [261.63, 293.66, 329.63, 392.00];
      const f = notes[keyIdx % 4] * jitter;
      [1, 2.75].forEach((m, mi) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(f * m, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(mi === 0 ? 0.90 : 0.36, t + 0.0018);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (mi === 0 ? 0.19 : 0.068));
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.21);
      });
      noiseBurst(pinkBuf, { dur: 0.024, type: 'bandpass', freq: f * 3.1, q: 2.0, gain: 0.98, attack: 0.0005, pan });
      noiseBurst(whiteBuf, { dur: 0.012, type: 'bandpass', freq: f * 5.2, q: 2.6, gain: 0.45, attack: 0.0004, pan });
    } else {
      // 赛博电音轴（synth）：4 颗未来全息晶振脉冲和弦音（C5 / E5 / G5 / B5）
      const notes = [523.25, 659.25, 783.99, 987.77];
      const f = notes[keyIdx % 4];
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = keyIdx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * (keyIdx === 0 ? 0.98 : 1.02), t + 0.11);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.72, t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.18);
      const sub = c.createOscillator(), sg = c.createGain();
      sub.type = 'sine'; sub.frequency.setValueAtTime(f * 0.5, t);
      sg.gain.setValueAtTime(0.0001, t); sg.gain.linearRampToValueAtTime(0.36, t + 0.002); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      sub.connect(sg); sg.connect(outNode(pan)); sub.start(t); sub.stop(t + 0.12);
      noiseBurst(whiteBuf, { dur: 0.016, type: 'highpass', freq: 3800, q: 1.5, gain: 0.68, attack: 0.0003, pan });
    }
    vibe(keyIdx === 0 || keyIdx === 3 ? 12 : 8);
  }

  function magnetSnap(pan = 0, pack = 'mahjong', step = 0, totalSteps = 8) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const ratio = totalSteps > 1 ? step / (totalSteps - 1) : 0.5;
    if (pack === 'wood') {
      // 算盘红木珠滑碰声
      const f = 520 + ratio * 380;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(f, t); osc.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.052);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.68, t + 0.0012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.062);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.068);
      noiseBurst(pinkBuf, { dur: 0.018, type: 'bandpass', freq: 1850, q: 1.8, gain: 0.78, attack: 0.0005, pan });
    } else if (pack === 'rain') {
      // 润泽雨滴阻尼推滑
      const f = 680 + ratio * 520;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(f * 0.85, t); osc.frequency.exponentialRampToValueAtTime(f * 1.32, t + 0.038);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.58, t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.052);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.058);
      noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 2400 + ratio * 900, q: 2.2, gain: 0.42, attack: 0.0004, pan });
    } else if (pack === 'typewriter') {
      // 金属滑轨卡齿 + 到头轻响铜铃
      noiseBurst(whiteBuf, { dur: 0.019, type: 'bandpass', freq: 3200 + ratio * 1200, q: 2.0, gain: 1.05, attack: 0.0003, pan });
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(920 + ratio * 380, t); osc.frequency.exponentialRampToValueAtTime(420, t + 0.02);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.45, t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.028);
      if (step === 0 || step === totalSteps - 1) {
        const bo = c.createOscillator(), bg = c.createGain();
        bo.type = 'sine'; bo.frequency.setValueAtTime(2640, t + 0.01);
        bg.gain.setValueAtTime(0.0001, t + 0.01); bg.gain.linearRampToValueAtTime(0.36, t + 0.014); bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
        bo.connect(bg); bg.connect(outNode(pan)); bo.start(t + 0.01); bo.stop(t + 0.38);
      }
    } else if (pack === 'synth') {
      // 赛博能量磁轨爬升音阶
      const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99, 880];
      const f = scale[step % scale.length];
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(f, t); osc.frequency.exponentialRampToValueAtTime(f * 1.06, t + 0.065);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.58, t + 0.0012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.082);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.088);
      noiseBurst(whiteBuf, { dur: 0.012, type: 'highpass', freq: 4000, q: 1.5, gain: 0.42, attack: 0.0003, pan });
    } else {
      // 麻将石子 / 青轴：标志性 CNC 磁铁两段吸附清脆金属撞击（随档位音高递增！）
      const mul = (pack === 'blue' ? 1.22 : 0.96) + ratio * 0.28;
      [0, 0.016].forEach((d, idx) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime((idx === 0 ? 1850 : 2850) * mul, t + d);
        osc.frequency.exponentialRampToValueAtTime((idx === 0 ? 920 : 1520) * mul, t + d + 0.025);
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.52 : 0.68, t + d + 0.0008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.032);
        osc.connect(g); g.connect(outNode(pan));
        osc.start(t + d); osc.stop(t + d + 0.036);
      });
      noiseBurst(whiteBuf, { delay: 0.014, dur: 0.016, type: 'bandpass', freq: 3600 * mul, q: 1.8, gain: 0.85, attack: 0.0004, pan });
    }
    vibe(10);
  }

  function ratchetTick(step = 0, pan = 0, pack = 'mahjong', boost = 1) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const b = Math.max(0.8, Math.min(2.2, boost || 1));
    if (pack === 'wood') {
      const f = 460 + (step % 8) * 52;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(f, t); osc.frequency.exponentialRampToValueAtTime(f * 0.74, t + 0.034);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.56 * b, t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      osc.connect(g); g.connect(outNode(pan)); bindAutoDisconnect(osc, [osc, g]); osc.start(t); osc.stop(t + 0.044);
      noiseBurst(pinkBuf, { dur: 0.016, type: 'bandpass', freq: f * 2.8, q: 1.8, gain: 0.68 * b, attack: 0.0004, pan });
    } else if (pack === 'synth') {
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      const f = notes[step % notes.length];
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(f, t); osc.frequency.exponentialRampToValueAtTime(f * 1.03, t + 0.045);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.46 * b, t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.056);
      osc.connect(g); g.connect(outNode(pan)); bindAutoDisconnect(osc, [osc, g]); osc.start(t); osc.stop(t + 0.062);
      noiseBurst(whiteBuf, { dur: 0.012, type: 'highpass', freq: 4200, q: 1.6, gain: 0.42 * b, attack: 0.0003, pan });
    } else if (pack === 'rain') {
      const f = 880 + (step % 6) * 140;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(f * 0.84, t); osc.frequency.exponentialRampToValueAtTime(f * 1.28, t + 0.026);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.48 * b, t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
      osc.connect(g); g.connect(outNode(pan)); bindAutoDisconnect(osc, [osc, g]); osc.start(t); osc.stop(t + 0.04);
      noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 2900, q: 2.2, gain: 0.45 * b, attack: 0.0004, pan });
    } else {
      // CNC 精密不锈钢棘轮卡齿：宽频清脆金属瞬态 + 棘爪撞击基频 + 腔体弹响（响亮清晰 + 自动回收节点防泄漏！）
      const base = pack === 'blue' ? 3500 : pack === 'typewriter' ? 2200 : 2700;
      const f = base + (step % 6) * 210;
      noiseBurst(whiteBuf, { dur: 0.016, type: 'bandpass', freq: f, q: 2.0, gain: 0.78 * b, attack: 0.0003, pan });
      const pawl = c.createOscillator(), pg = c.createGain();
      pawl.type = 'triangle';
      const pf = (pack === 'typewriter' ? 920 : pack === 'blue' ? 1480 : 1180) + (step % 12) * 58;
      pawl.frequency.setValueAtTime(pf, t);
      pawl.frequency.exponentialRampToValueAtTime(pf * 0.46, t + 0.02);
      pg.gain.setValueAtTime(0.0001, t);
      pg.gain.linearRampToValueAtTime(0.44 * b, t + 0.0006);
      pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
      pawl.connect(pg); pg.connect(outNode(pan));
      bindAutoDisconnect(pawl, [pawl, pg]);
      pawl.start(t); pawl.stop(t + 0.028);

      const body = c.createOscillator(), bg = c.createGain();
      body.type = 'sine';
      body.frequency.setValueAtTime(360 + (step % 6) * 28, t);
      body.frequency.exponentialRampToValueAtTime(140, t + 0.022);
      bg.gain.setValueAtTime(0.0001, t);
      bg.gain.linearRampToValueAtTime(0.32 * b, t + 0.0008);
      bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.026);
      body.connect(bg); bg.connect(outNode(pan));
      bindAutoDisconnect(body, [body, bg]);
      body.start(t); body.stop(t + 0.03);
    }
    vibe(7);
  }

  // 11. 液压机 + 4 种差异化材质专属压缩声（软木 / 干花泥 / 蜂蜡 / 动力沙）
  let lastPressSnd = 0;
  function pressCreak(baseType = 'wood', progress = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    const minGap = baseType === 'foam' ? 42 : baseType === 'sand' ? 52 : 66;
    if (now - lastPressSnd < minGap) return;
    lastPressSnd = now;
    const t = c.currentTime;

    // 轻柔液压泵低频仅在硬材质（木头/蜂蜡）中明显，避免盖住花泥干脆酥响
    if (baseType === 'wood' || baseType === 'wax') {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sawtooth';
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 155 + progress * 85;
      osc.frequency.setValueAtTime(52 + progress * 16, t);
      const amp = baseType === 'wood' ? 0.085 : 0.045;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
      osc.connect(lp); lp.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.095);
    }

    if (baseType === 'wood') {
      // 软木：厚重木纤维挤压吱呀 + 偶尔清脆木丝绷断
      noiseBurst(pinkBuf, { dur: 0.07, type: 'bandpass', freq: 440 + Math.random() * 380, freqEnd: 240, q: 4.0, gain: 0.30, attack: 0.005, pan });
      if (Math.random() < 0.65) {
        noiseBurst(whiteBuf, { delay: 0.008, dur: 0.018, type: 'bandpass', freq: 2300 + Math.random() * 1400, q: 3.6, gain: 0.24, attack: 0.0008, pan: pan + (Math.random() - 0.5) * 0.22 });
      }
      vibe(7);
    } else if (baseType === 'foam') {
      // 干花泥（核心 ASMR 酥脆粉压感）：极密集干脆微孔坍塌咔哧咔哧 + 细腻粉末沙沙声
      const bursts = 4 + Math.floor(Math.random() * 3);
      for (let i = 0; i < bursts; i++) {
        noiseBurst(whiteBuf, {
          delay: i * 0.009 + Math.random() * 0.004,
          dur: 0.016 + Math.random() * 0.012,
          type: 'bandpass',
          freq: 3800 + Math.random() * 4400,
          freqEnd: 2400 + Math.random() * 1600,
          q: 2.2 + Math.random() * 2.0,
          gain: 0.22 + Math.random() * 0.14,
          attack: 0.0006,
          pan: pan + (Math.random() - 0.5) * 0.42,
        });
      }
      // 底层干爽酥松沙沙气感
      noiseBurst(whiteBuf, { dur: 0.065, type: 'highpass', freq: 2800, q: 0.9, gain: 0.19, attack: 0.002, pan });
      vibe(4);
    } else if (baseType === 'wax') {
      // 蜂蜡：丝滑绵密、温润带一点点蜡质摩擦柔音（无干燥颗粒杂音）
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      const f = 260 + progress * 150 + Math.random() * 30;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.18, t + 0.07);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.085);
      noiseBurst(pinkBuf, { dur: 0.085, type: 'lowpass', freq: 540 + progress * 220, q: 2.6, gain: 0.25, attack: 0.016, pan });
      vibe(3);
    } else if (baseType === 'can') {
      // 铝制易拉罐褶皱压扁：高金属感铝箔咔啪褶皱 + 气泡嘶嘶微响！
      for (let i = 0; i < 3; i++) {
        noiseBurst(whiteBuf, {
          delay: i * 0.015, dur: 0.022, type: 'bandpass',
          freq: 2600 + Math.random() * 3400, freqEnd: 1400, q: 4.2,
          gain: 0.34, attack: 0.0005, pan: pan + (Math.random() - 0.5) * 0.3,
        });
      }
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640 + Math.random() * 420, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.032);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.18, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.042);
      vibe(9);
    } else if (baseType === 'chalk') {
      // 彩虹粉笔束干脆折断 + 细粉簌簌声
      noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 3800 + Math.random() * 2400, q: 3.0, gain: 0.38, attack: 0.0004, pan });
      noiseBurst(pinkBuf, { delay: 0.012, dur: 0.055, type: 'highpass', freq: 2400, q: 1.4, gain: 0.20, attack: 0.003, pan });
      vibe(8);
    } else if (baseType === 'crystal') {
      // 高压水晶球应力嘎吱微裂张力音
      noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 5200 + progress * 2400, q: 6.5, gain: 0.28 + progress * 0.16, attack: 0.0004, pan });
      vibe(6);
    } else if (baseType === 'lipstick') {
      // 丝绒口红群奶油般丝滑压扁滋润声
      noiseBurst(pinkBuf, { dur: 0.075, type: 'lowpass', freq: 680 + progress * 220, freqEnd: 280, q: 2.2, gain: 0.24, attack: 0.008, pan });
      vibe(4);
    } else {
      // 动力沙：蓬松颗粒绵密塌陷沙沙声（中频沙粒流动感）
      for (let i = 0; i < 3; i++) {
        noiseBurst(pinkBuf, {
          delay: i * 0.014, dur: 0.032, type: 'bandpass',
          freq: 1400 + Math.random() * 1600, freqEnd: 900, q: 1.5,
          gain: 0.26, attack: 0.003, pan: pan + (Math.random() - 0.5) * 0.35,
        });
      }
      noiseBurst(whiteBuf, { dur: 0.06, type: 'bandpass', freq: 3200, q: 1.1, gain: 0.14, attack: 0.004, pan });
      vibe(5);
    }
  }

  function flushLock(baseType = 'wood', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    if (baseType === 'foam') {
      // 花泥压到底：清脆蓬松的"噗哧酥停"
      for (let i = 0; i < 6; i++) {
        noiseBurst(whiteBuf, { delay: i * 0.01, dur: 0.025, type: 'bandpass', freq: 4200 + i * 500, q: 2.0, gain: 0.24, attack: 0.001, pan: (Math.random() - 0.5) * 0.35 });
      }
      noiseBurst(pinkBuf, { dur: 0.09, type: 'bandpass', freq: 850, freqEnd: 380, q: 1.2, gain: 0.28, attack: 0.003, pan });
      vibe(12);
    } else if (baseType === 'wax') {
      // 蜂蜡压到底：温润密封的"啵呜"
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(210, t);
      osc.frequency.exponentialRampToValueAtTime(92, t + 0.11);
      g.gain.setValueAtTime(0.32, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.14);
      vibe(10);
    } else if (baseType === 'sand') {
      // 动力沙压到底：沉稳沙堆压实噗通
      noiseBurst(pinkBuf, { dur: 0.12, type: 'lowpass', freq: 620, q: 1.2, gain: 0.36, attack: 0.004, pan });
      noiseBurst(whiteBuf, { delay: 0.02, dur: 0.08, type: 'bandpass', freq: 2400, q: 1.2, gain: 0.16, attack: 0.004, pan });
      vibe(14);
    } else {
      // 软木压到底：厚重木块严丝合缝落位声
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, t);
      osc.frequency.exponentialRampToValueAtTime(46, t + 0.12);
      g.gain.setValueAtTime(0.45, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.16);
      noiseBurst(pinkBuf, { dur: 0.045, type: 'bandpass', freq: 920, q: 2, gain: 0.28, attack: 0.001, pan });
      vibe(18);
    }
  }

  // 11b. 史莱姆专属 ASMR 拟音（黄油膏 / 草莓厚乳 / 抹茶奶盖 / 脆雪花膏 / 水光透泰）
  function slimePoke(type = 'butter', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    if (type === 'crunch') {
      // 脆脆雪花膏泥：清脆密集泡沫珠咔嚓挤压声 + 厚实软泥底音
      for (let i = 0; i < 6; i++) {
        noiseBurst(whiteBuf, {
          delay: i * 0.011, dur: 0.016, type: 'bandpass',
          freq: 3600 + Math.random() * 3800, q: 2.8, gain: 0.32, attack: 0.0006,
          pan: pan + (Math.random() - 0.5) * 0.35,
        });
      }
      squish(0.48, pan);
      vibe(9);
    } else if (type === 'butter') {
      // 黄油奶霜膏：哑光厚实软糯“噗闷”按压 + 细腻刮黄油低频擦声（无水感）
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(168 + Math.random() * 35, t);
      osc.frequency.exponentialRampToValueAtTime(68, t + 0.095);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.36, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.12);
      noiseBurst(pinkBuf, { dur: 0.10, type: 'lowpass', freq: 520, freqEnd: 240, q: 1.8, gain: 0.30, attack: 0.014, pan });
      vibe(6);
    } else if (type === 'strawberry') {
      // 草莓厚乳泥：绵密奶油起泡胶“啵噗”厚润戳洞 + 轻柔奶泡爆裂
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(255 + Math.random() * 65, t);
      osc.frequency.exponentialRampToValueAtTime(102, t + 0.082);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.34, t + 0.007);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.092);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.098);
      noiseBurst(pinkBuf, { dur: 0.085, type: 'bandpass', freq: 860, freqEnd: 380, q: 2.4, gain: 0.28, attack: 0.008, pan });
      if (Math.random() < 0.45) scheduleSfx(() => bubblePop(0.86 + Math.random() * 0.25, pan), 28);
      vibe(7);
    } else if (type === 'matcha') {
      // 抹茶厚奶盖：温润芝士黏土膏“咕叽”闷压 + 丝绒低频摩擦
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(200 + Math.random() * 45, t);
      osc.frequency.exponentialRampToValueAtTime(84, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.32, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.10);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.105);
      noiseBurst(pinkBuf, { dur: 0.095, type: 'bandpass', freq: 620, freqEnd: 290, q: 2.2, gain: 0.26, attack: 0.012, pan });
      vibe(7);
    } else {
      // 水光透泰：清亮湿润戳泥 + 高概率清脆气泡啪响
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360 + Math.random() * 140, t);
      osc.frequency.exponentialRampToValueAtTime(720 + Math.random() * 200, t + 0.036);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.30, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.052);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.058);
      noiseBurst(whiteBuf, { delay: 0.01, dur: 0.04, type: 'bandpass', freq: 1950, freqEnd: 920, q: 2.2, gain: 0.20, attack: 0.003, pan });
      if (Math.random() < 0.72) scheduleSfx(() => bubblePop(1.25 + Math.random() * 0.35, pan), 24);
      vibe(8);
    }
  }

  let lastSlimeDrag = 0;
  function slimeStretch(type = 'butter', speed = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastSlimeDrag < (type === 'crunch' ? 62 : 90)) return;
    lastSlimeDrag = now;
    const amp = Math.min(1.15, 0.38 + speed * 0.05);
    if (type === 'crunch') {
      for (let i = 0; i < 3; i++) {
        noiseBurst(whiteBuf, { delay: i * 0.012, dur: 0.014, type: 'bandpass', freq: 4200 + Math.random() * 3400, q: 3.0, gain: 0.24 * amp, attack: 0.0006, pan: pan + (Math.random() - 0.5) * 0.3 });
      }
    } else if (type === 'butter') {
      // 刮抹软黄油的细腻哑光丝滑擦声
      noiseBurst(pinkBuf, { dur: 0.11, type: 'lowpass', freq: 460 + Math.random() * 180, freqEnd: 260, q: 1.6, gain: 0.26 * amp, attack: 0.016, pan });
    } else if (type === 'strawberry') {
      noiseBurst(pinkBuf, { dur: 0.09, type: 'bandpass', freq: 620 + Math.random() * 260, freqEnd: 380, q: 2.5, gain: 0.24 * amp, attack: 0.012, pan });
      if (Math.random() < 0.22) bubblePop(0.88 + Math.random() * 0.25, pan);
    } else if (type === 'matcha') {
      noiseBurst(pinkBuf, { dur: 0.10, type: 'bandpass', freq: 500 + Math.random() * 210, freqEnd: 280, q: 2.2, gain: 0.24 * amp, attack: 0.014, pan });
    } else {
      noiseBurst(pinkBuf, { dur: 0.075, type: 'bandpass', freq: 980 + Math.random() * 480, freqEnd: 1580, q: 3.2, gain: 0.20 * amp, attack: 0.008, pan });
      if (Math.random() < 0.40) bubblePop(1.35 + Math.random() * 0.35, pan);
    }
  }

  function slimeFold(type = 'butter', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    slimePoke(type, pan);
    const pops = type === 'crunch' ? 7 : (type === 'butter' ? 4 : 5);
    for (let i = 0; i < pops; i++) {
      scheduleSfx(() => {
        if (type === 'crunch') crackle(0.9, (Math.random() - 0.5) * 0.5);
        else if (type === 'butter' || type === 'matcha') bubblePop(0.68 + Math.random() * 0.28, (Math.random() - 0.5) * 0.5);
        else if (type === 'strawberry') bubblePop(0.85 + Math.random() * 0.35, (Math.random() - 0.5) * 0.5);
        else bubblePop(1.05 + Math.random() * 0.55, (Math.random() - 0.5) * 0.5);
      }, 45 + i * 54);
    }
  }

  // 12. 透明捏捏塑料袋沙沙脆响（V8 多层 OPP 玻璃纸高频搓响！）
  let lastBag = 0;
  function bagCrinkle(intensity = 0.7, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastBag < 76) return;
    lastBag = now;
    const flakes = intensity > 0.9 ? 3 : 2;
    for (let i = 0; i < flakes; i++) {
      noiseBurst(whiteBuf, {
        delay: i * (0.012 + Math.random() * 0.014),
        dur: 0.022 + Math.random() * 0.026,
        type: 'highpass',
        freq: 4800 + Math.random() * 3800,
        q: 1.6,
        gain: (0.18 - i * 0.03) * intensity,
        attack: 0.0008,
        pan: pan + (Math.random() - 0.5) * 0.36,
      });
    }
  }

  function soapSlice(pan = 0, style = 'curl') {
    const c = ensure(); if (!c || muted) return;
    const j = 0.92 + Math.random() * 0.16;
    if (style === 'grid') {
      // 格纹脆铲：密集干脆的蜡质小方块/小卷 "咔咔嚓嚓" 连续弹落声！
      for (let i = 0; i < 6; i++) {
        noiseBurst(whiteBuf, {
          delay: i * 0.022, dur: 0.028, type: 'bandpass',
          freq: (2900 + i * 380 + Math.random() * 450) * j, freqEnd: 1700,
          q: 2.3, gain: 0.28, attack: 0.0008, pan: pan + (Math.random() - 0.5) * 0.3,
        });
      }
      noiseBurst(pinkBuf, { dur: 0.14, type: 'bandpass', freq: 1550 * j, freqEnd: 820, q: 1.6, gain: 0.28, attack: 0.004, pan });
      vibe(10);
    } else {
      // 刨长肥皂卷：温润干爽蜡质滑切 "哧——沙沙沙——" + 末端卷片轻脆弹离！
      noiseBurst(pinkBuf, { dur: 0.19, type: 'bandpass', freq: 1380 * j, freqEnd: 920 * j, q: 1.5, gain: 0.34, attack: 0.008, pan });
      for (let i = 0; i < 4; i++) {
        noiseBurst(whiteBuf, {
          delay: i * 0.036, dur: 0.052, type: 'bandpass',
          freq: (2500 + i * 280 + Math.random() * 320) * j, freqEnd: 1900,
          q: 1.8, gain: 0.22, attack: 0.004, pan: pan + (i - 1.5) * 0.08,
        });
      }
      // 卷片末端脆断轻响
      noiseBurst(whiteBuf, { delay: 0.165, dur: 0.022, type: 'bandpass', freq: 3900 * j, freqEnd: 2400, q: 2.4, gain: 0.22, attack: 0.0008, pan: pan + 0.1 });
      vibe(8);
    }
  }

  function bubblePop(pitch = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 干脆利落的泡泡纸 "啪！"
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    const f = (420 + Math.random() * 220) * pitch;
    osc.frequency.setValueAtTime(f * 1.9, t);
    osc.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.025);
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.035);
    noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 3800 + Math.random() * 1800, q: 2.2, gain: 0.42, attack: 0.0005, pan });
    vibe(8);
  }

  function woodenFish(pitchMul = 1, pan = 0, mat = 'sandalwood') {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.985 + Math.random() * 0.03;

    if (mat === 'celadon') {
      // 冰裂青瓷：清脆温润瓷器空腔敲击 + 玻璃釉面高频泛音
      const base = 810 * pitchMul * j;
      [[1, 0.56, 0.28], [2.62, 0.24, 0.13], [4.15, 0.10, 0.06]].forEach(([r, amp, dec]) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * r * 1.02, t);
        osc.frequency.exponentialRampToValueAtTime(base * r, t + 0.015);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.0012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + dec + 0.02);
      });
      noiseBurst(whiteBuf, { dur: 0.012, type: 'bandpass', freq: 4400 * j, q: 2.6, gain: 0.42, attack: 0.0004, pan });
    } else if (mat === 'jade') {
      // 冰种翡翠：清冽玉磐余韵，通透空灵
      const base = 1020 * pitchMul * j;
      [[1, 0.54, 0.42], [2.41, 0.22, 0.22], [3.86, 0.11, 0.10]].forEach(([r, amp, dec]) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * r, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.0015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + dec + 0.03);
      });
      noiseBurst(whiteBuf, { dur: 0.010, type: 'bandpass', freq: 5600 * j, q: 3.0, gain: 0.36, attack: 0.0003, pan });
    } else if (mat === 'bronze') {
      // 古法鎏金铜：沉厚颂钵铜磬共鸣，温暖长尾泛音
      const base = 345 * pitchMul * j;
      [[1, 0.62, 0.72], [2.76, 0.26, 0.45], [5.08, 0.12, 0.24]].forEach(([r, amp, dec]) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = r === 1 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(base * r * 1.008, t);
        osc.frequency.exponentialRampToValueAtTime(base * r, t + 0.03);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.0025);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + dec + 0.04);
      });
      noiseBurst(pinkBuf, { dur: 0.024, type: 'bandpass', freq: 1450 * j, q: 1.8, gain: 0.56, attack: 0.0008, pan });
    } else if (mat === 'crystal') {
      // 剔透水晶：清澈高透石英水晶杯灵动泛音
      const base = 1240 * pitchMul * j;
      [[1, 0.46, 0.58], [2.01, 0.20, 0.36], [3.02, 0.09, 0.18]].forEach(([r, amp, dec]) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * r, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + dec + 0.03);
      });
      noiseBurst(whiteBuf, { dur: 0.009, type: 'highpass', freq: 5800, q: 1.8, gain: 0.32, attack: 0.0003, pan });
    } else if (mat === 'obsidian') {
      // 黑曜粗陶：极低沉厚实禅石闷敲，助眠静心
      const base = 318 * pitchMul * j;
      [[1, 0.72, 0.24], [1.96, 0.26, 0.10]].forEach(([r, amp, dec]) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * r * 1.08, t);
        osc.frequency.exponentialRampToValueAtTime(base * r, t + 0.022);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.0018);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + dec + 0.02);
      });
      noiseBurst(pinkBuf, { dur: 0.028, type: 'lowpass', freq: 980 * j, q: 1.3, gain: 0.85, attack: 0.0008, pan });
    } else {
      // 老山檀木：真实空腔红木木鱼共振（主频 + 2.18 倍木腔泛音 + 裹绒木槌瞬态）
      const base = 515 * pitchMul * j;
      [[1, 0.68, 0.27], [2.18, 0.28, 0.11], [3.35, 0.10, 0.05]].forEach(([r, amp, dec]) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * r * 1.05, t);
        osc.frequency.exponentialRampToValueAtTime(base * r, t + 0.02);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.0016);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        osc.connect(g); g.connect(outNode(pan));
        osc.start(t); osc.stop(t + dec + 0.02);
      });
      noiseBurst(pinkBuf, { dur: 0.022, type: 'bandpass', freq: 1750 * pitchMul, q: 2.2, gain: 0.72, attack: 0.0005, pan });
    }
    vibe(12);
  }

  // 12b. 4 种拟真捏捏材质专属音效：饼干掰断 / 面包松软吸气 / 年糕粘糯拉丝 / 袋内果浆爆流
  function cookieSnap(intensity = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 干脆利落的酥脆饼干“咔嚓！”掰断声 + 密集饼干碎屑掉渣
    noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 3400, freqEnd: 1600, q: 1.6, gain: 0.58 * intensity, attack: 0.0005, pan });
    noiseBurst(pinkBuf, { dur: 0.045, type: 'bandpass', freq: 1150, freqEnd: 460, q: 1.8, gain: 0.45 * intensity, attack: 0.0008, pan });
    const crumbs = 5 + Math.floor(Math.random() * 4);
    for (let i = 0; i < crumbs; i++) {
      noiseBurst(whiteBuf, {
        delay: 0.015 + i * 0.016 + Math.random() * 0.01,
        dur: 0.014, type: 'bandpass',
        freq: 3800 + Math.random() * 4200, q: 2.5,
        gain: (0.20 + Math.random() * 0.14) * intensity,
        attack: 0.0005, pan: pan + (Math.random() - 0.5) * 0.45,
      });
    }
    vibe(16);
  }

  let lastBreadSnd = 0;
  function breadSqueeze(intensity = 0.8, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastBreadSnd < 110) return;
    lastBreadSnd = now;
    // 松软慢回弹面包：细腻多孔气体“噗嘶——”柔和挤出声
    noiseBurst(pinkBuf, {
      dur: 0.16, type: 'bandpass',
      freq: 780 + Math.random() * 260, freqEnd: 360,
      q: 1.4, gain: 0.24 * intensity, attack: 0.025, pan,
    });
    noiseBurst(whiteBuf, {
      delay: 0.02, dur: 0.12, type: 'bandpass',
      freq: 2200, freqEnd: 1300,
      q: 1.2, gain: 0.09 * intensity, attack: 0.02, pan,
    });
    vibe(4);
  }

  let lastMochiSnd = 0;
  function mochiStretch(speed = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastMochiSnd < 80) return;
    lastMochiSnd = now;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.16;
    // V8 小红书级绵密粘稠拉丝：温润软糯拉扯共鸣 + 湿润奶丝撕扯 + 细微气泡啪嗒声！
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    const f = (135 + Math.min(165, speed * 12)) * j;
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(f * 1.42, t + 0.10);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.13, t + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.13);
    // 丝滑绵密奶霜拉扯层
    noiseBurst(pinkBuf, { dur: 0.115, type: 'bandpass', freq: (560 + speed * 32) * j, freqEnd: 980, q: 3.2, gain: 0.24, attack: 0.012, pan });
    // 拉丝紧绷时的细小湿润微泡 "噼啪" 声（真实 ASMR 颅内高潮点！）
    const microPops = speed > 4 ? 3 : 2;
    for (let i = 0; i < microPops; i++) {
      noiseBurst(whiteBuf, {
        delay: 0.012 + i * 0.022 + Math.random() * 0.010,
        dur: 0.009,
        type: 'bandpass',
        freq: (2600 + Math.random() * 2400) * j,
        freqEnd: 1300,
        q: 3.2,
        gain: 0.15 + Math.random() * 0.06,
        attack: 0.0005,
        pan: pan + (Math.random() - 0.5) * 0.4,
      });
    }
  }

  let lastJamSlosh = 0;
  function jamSlosh(intensity = 0.8, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastJamSlosh < 80) return;
    lastJamSlosh = now;
    const j = 0.90 + Math.random() * 0.20;
    // V8 饱满浓稠爆浆湿润挤涌声 + 绵密湿泡轻爆
    noiseBurst(pinkBuf, { dur: 0.115, type: 'bandpass', freq: (880 + Math.random() * 420) * j, freqEnd: 310, q: 3.0, gain: 0.30 * intensity, attack: 0.009, pan });
    noiseBurst(whiteBuf, { delay: 0.014, dur: 0.036, type: 'bandpass', freq: (2600 + Math.random() * 1800) * j, freqEnd: 1100, q: 2.6, gain: 0.15 * intensity, attack: 0.002, pan });
    noiseBurst(whiteBuf, { delay: 0.036, dur: 0.014, type: 'bandpass', freq: (3800 + Math.random() * 2200) * j, freqEnd: 1800, q: 3.2, gain: 0.14 * intensity, attack: 0.0008, pan: pan + (Math.random() - 0.5) * 0.35 });
  }

  // 12c. 纯物理拟真脆皮捏捏音效引擎（零卡通果冻音！薄蜡干脆剥裂 / 冰晶酥脆 / 起沙红油 / 绵密芋泥 / 柑橘果粒）
  function squishySound(modelId, phase = 'burst', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.88 + Math.random() * 0.24;

    if (modelId === 'sq_duckegg') {
      // 流油咸鸭蛋：薄脆蛋壳蜡皮干裂 + 浓厚起沙蛋黄细颗粒摩擦 + 醇厚红油漫流
      if (phase === 'crack') {
        waxShellCrack(pan, 'thin');
        for (let i = 0; i < 3; i++) {
          noiseBurst(whiteBuf, {
            delay: 0.022 + i * 0.015, dur: 0.012, type: 'bandpass',
            freq: (3500 + Math.random() * 2200) * j, freqEnd: 1700, q: 2.8,
            gain: 0.30 - i * 0.05, attack: 0.0005, pan: pan + (Math.random() - 0.5) * 0.3,
          });
        }
      } else {
        waxShellCrack(pan, 'thin');
        for (let i = 0; i < 7; i++) {
          noiseBurst(whiteBuf, {
            delay: 0.014 + i * 0.014, dur: 0.017, type: 'bandpass',
            freq: (2500 + Math.random() * 2300) * j, freqEnd: 1500, q: 1.9,
            gain: 0.19 + Math.random() * 0.06, attack: 0.001,
            pan: pan + (Math.random() - 0.5) * 0.35,
          });
        }
        noiseBurst(pinkBuf, { delay: 0.012, dur: 0.16, type: 'lowpass', freq: 520 * j, freqEnd: 220, q: 2.4, gain: 0.44, attack: 0.014, pan });
      }
      vibe(12);
    } else if (modelId === 'sq_yolk') {
      // 流心蛋黄酥：千层酥皮松脆 "咔哧酥裂" + 芝麻脆粒 + 滚烫金沙流心
      if (phase === 'crack') {
        for (let i = 0; i < 6; i++) {
          noiseBurst(whiteBuf, {
            delay: i * 0.014, dur: 0.018, type: 'bandpass',
            freq: (1450 + Math.random() * 1650) * j, freqEnd: 780, q: 1.5,
            gain: 0.38 - i * 0.04, attack: 0.0008, pan: pan + (Math.random() - 0.5) * 0.35,
          });
        }
        noiseBurst(pinkBuf, { dur: 0.045, type: 'bandpass', freq: 920 * j, freqEnd: 420, q: 1.4, gain: 0.46, attack: 0.001, pan });
      } else {
        for (let i = 0; i < 5; i++) {
          noiseBurst(whiteBuf, { delay: i * 0.016, dur: 0.016, type: 'bandpass', freq: (1900 + Math.random() * 1400) * j, q: 1.8, gain: 0.28, attack: 0.001, pan });
        }
        noiseBurst(pinkBuf, { delay: 0.018, dur: 0.15, type: 'lowpass', freq: 640 * j, freqEnd: 280, q: 2.0, gain: 0.40, attack: 0.012, pan });
      }
      vibe(11);
    } else if (modelId === 'sq_friedegg') {
      // 爆浆焦边荷包蛋：油煎焦边 "啪嚓" 脆折 + 嫩滑蛋白弹压 + 稀滑蛋液流心
      if (phase === 'crack') {
        for (let i = 0; i < 4; i++) {
          noiseBurst(whiteBuf, { delay: i * 0.011, dur: 0.010, type: 'highpass', freq: (4600 + i * 600) * j, q: 1.8, gain: 0.34, attack: 0.0004, pan });
        }
      } else {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(210 * j, t); osc.frequency.exponentialRampToValueAtTime(340 * j, t + 0.045);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.18, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.06);
        noiseBurst(pinkBuf, { delay: 0.01, dur: 0.14, type: 'bandpass', freq: 1120 * j, freqEnd: 460, q: 2.0, gain: 0.36, attack: 0.008, pan });
      }
      vibe(9);
    } else if (modelId === 'sq_orange') {
      // 砂糖橘：微泡糖蜡脆壳 + 10 颗清脆酸甜柑橘囊泡 "呲呲噗噗" 爆汁！
      if (phase === 'crack') {
        waxShellCrack(pan, 'sugar');
      } else {
        for (let i = 0; i < 10; i++) {
          noiseBurst(whiteBuf, {
            delay: i * 0.011 + Math.random() * 0.006, dur: 0.013, type: 'bandpass',
            freq: (4600 + Math.random() * 3800) * j, q: 2.2,
            gain: 0.28 + Math.random() * 0.10, attack: 0.0005,
            pan: pan + (Math.random() - 0.5) * 0.5,
          });
        }
        noiseBurst(pinkBuf, { dur: 0.11, type: 'highpass', freq: 2400, q: 1.0, gain: 0.26, attack: 0.004, pan });
      }
      vibe(9);
    } else if (modelId === 'sq_corn') {
      // 糯玉米：一粒粒饱满玉米壳连续短促 "咔哒-啵-咔哒" 爆破 + 绵密玉米奶浆
      if (phase === 'crack') {
        for (let i = 0; i < 3; i++) {
          const ko = c.createOscillator(), kg = c.createGain();
          ko.type = 'sine'; ko.frequency.setValueAtTime((480 + i * 95) * j, t + i * 0.025); ko.frequency.exponentialRampToValueAtTime((860 + i * 110) * j, t + i * 0.025 + 0.018);
          kg.gain.setValueAtTime(0.0001, t + i * 0.025); kg.gain.linearRampToValueAtTime(0.24, t + i * 0.026); kg.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.025 + 0.025);
          ko.connect(kg); kg.connect(outNode(pan)); ko.start(t + i * 0.025); ko.stop(t + i * 0.025 + 0.03);
          noiseBurst(whiteBuf, { delay: i * 0.025, dur: 0.012, type: 'bandpass', freq: (2800 + i * 420) * j, q: 2.8, gain: 0.34, attack: 0.0004, pan });
        }
      } else {
        for (let i = 0; i < 5; i++) {
          noiseBurst(whiteBuf, {
            delay: i * 0.020, dur: 0.014, type: 'bandpass',
            freq: (2400 + i * 440) * j, freqEnd: 1100, q: 3.0,
            gain: 0.32, attack: 0.0005, pan: pan + (Math.random() - 0.5) * 0.3,
          });
        }
        noiseBurst(pinkBuf, { delay: 0.025, dur: 0.13, type: 'lowpass', freq: 680 * j, freqEnd: 290, q: 2.2, gain: 0.36, attack: 0.012, pan });
      }
      vibe(10);
    } else if (modelId === 'sq_macaron') {
      // 冰晶马卡龙脆片：空腔杏仁蛋白酥壳干脆 "咔嚓嚓" + 厚实绵密奶油泥
      if (phase === 'crack') {
        noiseBurst(pinkBuf, { dur: 0.026, type: 'bandpass', freq: 1120 * j, freqEnd: 520, q: 1.7, gain: 0.52, attack: 0.0005, pan });
        let d = 0.006;
        for (let i = 0; i < 5; i++) {
          noiseBurst(whiteBuf, {
            delay: d, dur: 0.014 + Math.random() * 0.010, type: 'bandpass',
            freq: (1600 + Math.random() * 1400) * j, freqEnd: 880, q: 1.8,
            gain: 0.34 - i * 0.04, attack: 0.0005, pan: pan + (Math.random() - 0.5) * 0.3,
          });
          d += 0.011 + Math.random() * 0.011;
        }
      } else {
        for (let i = 0; i < 3; i++) {
          noiseBurst(whiteBuf, { delay: i * 0.014, dur: 0.016, type: 'bandpass', freq: (1450 + Math.random() * 1100) * j, freqEnd: 740, q: 1.8, gain: 0.28, attack: 0.0008, pan: pan + (Math.random() - 0.5) * 0.25 });
        }
        noiseBurst(pinkBuf, { delay: 0.016, dur: 0.11, type: 'lowpass', freq: 480 * j, freqEnd: 210, q: 2.0, gain: 0.34, attack: 0.012, pan });
      }
      vibe(10);
    } else if (modelId === 'sq_icegem') {
      // 冰晶琥珀糖：极高透冰晶玻璃糖壳脆裂 + 晶冻微震
      iceCrystalCrack(pan);
      if (phase === 'burst') {
        glassClink(1.65 * j, pan);
        noiseBurst(whiteBuf, { delay: 0.025, dur: 0.05, type: 'highpass', freq: 4800 * j, q: 1.4, gain: 0.30, attack: 0.002, pan });
      }
      vibe(11);
    } else if (modelId === 'sq_flower') {
      // 冰晶山茶花：轻盈霜糖花瓣细碎酥裂 + 丝滑花蜜微涌
      for (let i = 0; i < 6; i++) {
        noiseBurst(whiteBuf, {
          delay: i * 0.010, dur: 0.011, type: 'bandpass',
          freq: (3800 + Math.random() * 3400) * j, q: 2.2, gain: 0.26 - i * 0.025, attack: 0.0004, pan: pan + (Math.random() - 0.5) * 0.4,
        });
      }
      if (phase === 'burst') {
        noiseBurst(pinkBuf, { delay: 0.02, dur: 0.14, type: 'bandpass', freq: 1320 * j, freqEnd: 540, q: 2.0, gain: 0.32, attack: 0.008, pan });
      }
      vibe(9);
    } else if (modelId === 'sq_hawthorn') {
      // 冰糖雪球：硬质粗冰糖 "嘎嘣!" 重脆 + 酸甜红果酱
      noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 3400 * j, freqEnd: 1500, q: 1.9, gain: 0.62, attack: 0.0003, pan });
      iceCrystalCrack(pan);
      if (phase === 'burst') {
        noiseBurst(pinkBuf, { delay: 0.02, dur: 0.12, type: 'bandpass', freq: 1180 * j, freqEnd: 460, q: 2.0, gain: 0.34, attack: 0.006, pan });
      }
      vibe(12);
    } else if (modelId === 'sq_boba') {
      // 黑糖珍珠奶茶：厚蜡壳咔嚓 + Q 弹珍珠咕噜揉爆 + 润泽黑糖奶浆
      if (phase === 'crack') waxShellCrack(pan, 'thick');
      else {
        bobaPop(pan);
        noiseBurst(pinkBuf, { delay: 0.022, dur: 0.12, type: 'bandpass', freq: 780 * j, freqEnd: 340, q: 1.8, gain: 0.36, attack: 0.008, pan });
      }
      vibe(10);
    } else if (modelId === 'sq_taro') {
      // 芋泥奶酪球：干爽哑光薄蜡脆裂 + 超绵密厚重雪媚娘芋泥揉压 + 细泡微响
      if (phase === 'crack') waxShellCrack(pan, 'thin');
      else {
        waxShellCrack(pan, 'thin');
        taroPasteSquish(pan);
      }
      vibe(9);
    } else if (modelId === 'sq_grape') {
      // 爆汁青提：紧绷脆皮 "啪咔!" 破皮 + 清脆多汁水溅 + 绵密微泡
      if (phase === 'crack') {
        waxShellCrack(pan, 'sugar');
      } else {
        pop(1.35 * j, pan, true);
        noiseBurst(whiteBuf, { dur: 0.020, type: 'bandpass', freq: 4900 * j, freqEnd: 1800, q: 2.6, gain: 0.48, attack: 0.0004, pan });
        noiseBurst(pinkBuf, { delay: 0.012, dur: 0.16, type: 'bandpass', freq: 1850 * j, freqEnd: 460, q: 2.4, gain: 0.44, attack: 0.006, pan });
        for (let i = 0; i < 4; i++) {
          noiseBurst(whiteBuf, { delay: 0.022 + i * 0.016, dur: 0.010, type: 'bandpass', freq: (3600 + i * 650) * j, q: 3.0, gain: 0.22, attack: 0.0004, pan: pan + (Math.random() - 0.5) * 0.4 });
        }
      }
      vibe(11);
    } else if (modelId === 'sq_blueberry') {
      // 爆浆蓝莓：脆蜡蓝莓外皮 "咔嚓" 捏裂 + 浓郁绵密果肉厚酱 "噗叽咕啾" 涌出 + 微泡声（参考小红书实拍！）
      if (phase === 'crack') {
        waxShellCrack(pan, 'thin');
      } else {
        waxShellCrack(pan, 'sugar');
        pop(0.84 * j, pan - 0.16, true);
        scheduleSfx(() => pop(1.06 * j, pan + 0.16, true), 34);
        noiseBurst(pinkBuf, { delay: 0.014, dur: 0.18, type: 'bandpass', freq: 940 * j, freqEnd: 310, q: 2.8, gain: 0.52, attack: 0.007, pan });
        for (let i = 0; i < 5; i++) {
          noiseBurst(whiteBuf, { delay: 0.020 + i * 0.015, dur: 0.011, type: 'bandpass', freq: (2800 + Math.random() * 2600) * j, freqEnd: 1400, q: 2.8, gain: 0.22, attack: 0.0005, pan: pan + (Math.random() - 0.5) * 0.45 });
        }
      }
      vibe(12);
    } else {
      if (phase === 'crack') waxShellCrack(pan, 'thin');
      else noiseBurst(pinkBuf, { dur: 0.10, type: 'bandpass', freq: 980 * j, freqEnd: 420, q: 2.2, gain: 0.32, attack: 0.006, pan });
    }
  }

  // 12e-2. 捏捏揉碎混合阶段专属持续揉捏声（彻底告别所有捏捏揉捏都发同一种果酱声！）
  let lastKneadSnd = 0;
  function squishyKnead(modelId, speed = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastKneadSnd < 82) return;
    lastKneadSnd = now;
    const j = 0.90 + Math.random() * 0.20;
    const intensity = Math.min(1.3, 0.65 + speed * 0.035);

    if (modelId === 'sq_duckegg' || modelId === 'sq_yolk') {
      // 咸鸭蛋/蛋黄酥：沙沙起沙颗粒磨搓 + 浓厚红油揉混低频
      noiseBurst(whiteBuf, { dur: 0.048, type: 'bandpass', freq: 2700 * j, freqEnd: 1750, q: 1.6, gain: 0.22 * intensity, attack: 0.006, pan });
      noiseBurst(pinkBuf, { dur: 0.095, type: 'lowpass', freq: 520 * j, freqEnd: 240, q: 2.2, gain: 0.36 * intensity, attack: 0.01, pan });
    } else if (modelId === 'sq_taro' || modelId === 'sq_macaron' || modelId === 'sq_corn') {
      // 芋泥/马卡龙奶油/玉米泥：厚重绵密无水哑光压泥声（极度解压！）
      noiseBurst(pinkBuf, { dur: 0.10, type: 'lowpass', freq: 440 * j, freqEnd: 190, q: 1.9, gain: 0.40 * intensity, attack: 0.014, pan });
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 1450 * j, q: 2.2, gain: 0.12 * intensity, attack: 0.004, pan });
    } else if (modelId === 'sq_boba') {
      // 黑糖珍珠奶茶：袋内黑糖珍珠互相碰撞咕噜滚揉 + 偶发珍珠轻掐
      noiseBurst(pinkBuf, { dur: 0.085, type: 'bandpass', freq: 720 * j, freqEnd: 340, q: 2.4, gain: 0.34 * intensity, attack: 0.008, pan });
      if (Math.random() < 0.42) bobaPop(pan);
    } else if (modelId === 'sq_icegem' || modelId === 'sq_flower' || modelId === 'sq_hawthorn') {
      // 冰晶糖/山茶花/冰糖雪球：碎糖晶渣沙沙互碰 + 清透晶冻揉拉
      for (let i = 0; i < 3; i++) {
        noiseBurst(whiteBuf, { delay: i * 0.016, dur: 0.014, type: 'highpass', freq: (4400 + Math.random() * 2600) * j, q: 1.6, gain: 0.20 * intensity, attack: 0.001, pan: pan + (Math.random() - 0.5) * 0.3 });
      }
      noiseBurst(pinkBuf, { dur: 0.07, type: 'bandpass', freq: 1150 * j, freqEnd: 520, q: 2.2, gain: 0.24 * intensity, attack: 0.006, pan });
    } else if (modelId === 'sq_orange' || modelId === 'sq_grape' || modelId === 'sq_blueberry') {
      // 砂糖橘/青提/蓝莓：清亮多汁果肉挤榨 + 细微果粒气泡呲响
      noiseBurst(pinkBuf, { dur: 0.09, type: 'bandpass', freq: (modelId === 'sq_orange' ? 1900 : 1280) * j, freqEnd: 480, q: 1.9, gain: 0.34 * intensity, attack: 0.006, pan });
      noiseBurst(whiteBuf, { delay: 0.008, dur: 0.028, type: 'bandpass', freq: (modelId === 'sq_orange' ? 5400 : 3800) * j, q: 2.2, gain: 0.20 * intensity, attack: 0.002, pan });
    } else {
      // 荷包蛋等：滑嫩流心揉压
      noiseBurst(pinkBuf, { dur: 0.09, type: 'bandpass', freq: 920 * j, freqEnd: 380, q: 2.0, gain: 0.30 * intensity, attack: 0.008, pan });
    }
    vibe(4);
  }

  // 12f. V8 小红书高脆度「咔嚓咔嚓」多段蜡壳爆裂 / 干脆冰晶糖霜 / 绵密芋泥！
  function waxShellCrack(pan = 0, style = 'thin') {
    const c = ensure(); if (!c || muted) return;
    const j = 0.88 + Math.random() * 0.24;
    // 第一声清脆干裂主 "咔！"（极短 0.25ms 瞬态冲顶 + 实体空腔壳体折断感！）
    noiseBurst(whiteBuf, {
      delay: 0, dur: 0.011, type: 'bandpass',
      freq: (style === 'sugar' ? 4600 : style === 'thick' ? 2500 : 3400) * j,
      freqEnd: 1450, q: 2.0, gain: 0.56, attack: 0.00025, pan,
    });
    // 连环 7~8 段多碎壳高频 "咔嚓嚓嚓" 剥裂瀑布（真实麦克风贴耳听感！）
    const nSnaps = style === 'thin' ? 8 : style === 'sugar' ? 7 : 6;
    let accDelay = 0.007;
    for (let i = 0; i < nSnaps; i++) {
      const fBase = style === 'sugar' ? 4400 : style === 'thick' ? 2150 : 3200;
      const freq = (fBase + Math.random() * 3400) * j;
      noiseBurst(whiteBuf, {
        delay: accDelay,
        dur: (style === 'thin' ? 0.008 : 0.013) + Math.random() * 0.009,
        type: 'bandpass',
        freq, freqEnd: freq * 0.52,
        q: 2.2 + Math.random() * 2.0,
        gain: Math.max(0.12, (0.48 - i * 0.042)) * (0.85 + Math.random() * 0.3),
        attack: 0.0003,
        pan: pan + (Math.random() - 0.5) * 0.44,
      });
      accDelay += 0.006 + Math.random() * 0.014;
    }
    // 薄蜡壳受压干爽空腔脆折底层（饱满清脆骨架，绝无塑料正弦音！）
    noiseBurst(pinkBuf, {
      delay: 0.002, dur: style === 'thick' ? 0.042 : 0.028,
      type: 'bandpass', freq: (style === 'thick' ? 820 : 1320) * j, freqEnd: 420,
      q: 1.7, gain: style === 'thick' ? 0.46 : 0.34, attack: 0.0005, pan,
    });
    vibe(12);
  }

  function iceCrystalCrack(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.90 + Math.random() * 0.22;
    // 真实捏碎冰晶糖壳的极高脆度干爽细晶连爆（头爆重脆 + 8 段高频晶屑瀑布！）
    noiseBurst(whiteBuf, { delay: 0, dur: 0.012, type: 'bandpass', freq: 5400 * j, freqEnd: 2400, q: 2.0, gain: 0.54, attack: 0.00025, pan });
    let d = 0.006;
    for (let i = 0; i < 8; i++) {
      noiseBurst(whiteBuf, {
        delay: d, dur: 0.008 + Math.random() * 0.010, type: 'highpass',
        freq: (5000 + Math.random() * 4200) * j, q: 1.6,
        gain: Math.max(0.11, 0.44 - i * 0.036), attack: 0.00025,
        pan: pan + (Math.random() - 0.5) * 0.48,
      });
      d += 0.005 + Math.random() * 0.011;
    }
    noiseBurst(whiteBuf, { delay: 0.003, dur: 0.026, type: 'bandpass', freq: 3400 * j, freqEnd: 1700, q: 2.8, gain: 0.34, attack: 0.0004, pan });
    vibe(12);
  }

  function bobaPop(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime, j = 0.88 + Math.random() * 0.26;
    // Q 弹珍珠颗粒被掐破的弹润低中频 "啵噗~" + 微微沙沙颗粒感
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340 * j, t);
    osc.frequency.exponentialRampToValueAtTime(860 * j, t + 0.028);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.062);
    noiseBurst(pinkBuf, { delay: 0.01, dur: 0.065, type: 'bandpass', freq: 1450 * j, freqEnd: 560, q: 2.2, gain: 0.24, attack: 0.004, pan });
    vibe(9);
  }

  function taroPasteSquish(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.9 + Math.random() * 0.2;
    // V8 绵密厚重雪媚娘芋泥奶酪压揉声 + 细微奶油气孔微爆（极度解压！）
    noiseBurst(pinkBuf, { dur: 0.16, type: 'lowpass', freq: 660 * j, freqEnd: 240, q: 2.8, gain: 0.48, attack: 0.014, pan });
    noiseBurst(whiteBuf, { delay: 0.020, dur: 0.06, type: 'bandpass', freq: 1450 * j, freqEnd: 620, q: 2.6, gain: 0.18, attack: 0.006, pan });
    for (let i = 0; i < 4; i++) {
      noiseBurst(whiteBuf, { delay: 0.018 + i * 0.018, dur: 0.010, type: 'bandpass', freq: (2400 + Math.random() * 1900) * j, q: 3.2, gain: 0.16, attack: 0.0006, pan: pan + (Math.random() - 0.5) * 0.36 });
    }
    vibe(8);
  }

  function fruitSliceSound(fruitId, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.18;
    if (fruitId === 'glass_fruit') {
      // 水晶玻璃果：冷冽钻石玻璃脆裂 + 三连棱镜叮铃共振！
      glassSlice(pan);
      scheduleSfx(() => iceCrystalCrack(pan), 55);
    } else if (fruitId === 'watermelon') {
      // 冰镇西瓜：清脆瓜皮咔嚓 + 标志性「沙沙沙」冰沙西瓜瓤纤维裂开颗粒感！
      noiseBurst(whiteBuf, { dur: 0.028, type: 'bandpass', freq: 3800 * j, freqEnd: 1700, q: 2.6, gain: 0.42, attack: 0.0008, pan });
      // 5 连微脉冲模拟西瓜沙瓤 "沙—沙—沙" 脆爽颗粒裂开！
      for (let i = 0; i < 5; i++) {
        noiseBurst(whiteBuf, {
          delay: 0.018 + i * 0.016,
          dur: 0.022 + Math.random() * 0.012,
          type: 'bandpass',
          freq: (2500 + Math.random() * 1900) * j,
          freqEnd: 1350,
          q: 2.4,
          gain: (0.28 - i * 0.032),
          attack: 0.001,
          pan: pan + (Math.random() - 0.5) * 0.25,
        });
      }
      noiseBurst(pinkBuf, { delay: 0.02, dur: 0.11, type: 'bandpass', freq: 1450 * j, freqEnd: 620, q: 1.4, gain: 0.24, attack: 0.006, pan });
    } else if (fruitId === 'grape') {
      // 爆汁巨峰葡萄：紧绷果皮一划即破 "啵噗！" 连爆 + 饱满水润果汁飞溅滴落！
      [0, 0.042, 0.088].forEach((d, idx) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        const f0 = (420 + idx * 140) * j;
        osc.frequency.setValueAtTime(f0, t + d);
        osc.frequency.exponentialRampToValueAtTime(f0 * 2.35, t + d + 0.026);
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.linearRampToValueAtTime(0.30 - idx * 0.06, t + d + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.048);
        osc.connect(g); g.connect(outNode(pan + (idx - 1) * 0.22));
        osc.start(t + d); osc.stop(t + d + 0.055);
      });
      noiseBurst(pinkBuf, { delay: 0.015, dur: 0.11, type: 'bandpass', freq: 1950 * j, freqEnd: 780, q: 1.8, gain: 0.30, attack: 0.004, pan });
      noiseBurst(whiteBuf, { delay: 0.03, dur: 0.08, type: 'highpass', freq: 3400, q: 1.2, gain: 0.18, attack: 0.006, pan });
    } else if (fruitId === 'avocado') {
      // 奶油牛油果：极其顺滑、零水声的柔润奶油切膏感
      lipstickSlice(pan);
      taroPasteSquish(pan);
    } else if (fruitId === 'lemon') {
      // 冰爽柠檬：高频酸爽柑橘汁雾 "呲——" 喷射 + 清脆切皮
      noiseBurst(whiteBuf, { dur: 0.055, type: 'bandpass', freq: 5200 * j, freqEnd: 2800, q: 1.6, gain: 0.34, attack: 0.002, pan });
      noiseBurst(whiteBuf, { delay: 0.03, dur: 0.13, type: 'highpass', freq: 4600, q: 1.0, gain: 0.24, attack: 0.008, pan });
      pop(1.38 * j, pan, true);
    } else if (fruitId === 'peach') {
      // 水蜜桃：软嫩切肉 + 甜腻蜜桃汁粘稠拉丝音
      noiseBurst(pinkBuf, { dur: 0.10, type: 'bandpass', freq: 1450 * j, freqEnd: 540, q: 2.2, gain: 0.30, attack: 0.006, pan });
      mochiStretch(5.8, pan);
    } else if (fruitId === 'kiwi') {
      // 翡翠猕猴桃：微糙毛皮切感 + 粘滑果胶拉丝 + 黑籽微响
      noiseBurst(whiteBuf, { dur: 0.032, type: 'bandpass', freq: 2900 * j, freqEnd: 1500, q: 2.0, gain: 0.24, attack: 0.002, pan });
      noiseBurst(pinkBuf, { delay: 0.015, dur: 0.095, type: 'bandpass', freq: 1750 * j, freqEnd: 680, q: 2.0, gain: 0.28, attack: 0.005, pan });
      mochiStretch(4.8, pan);
    } else if (fruitId === 'dragonfruit') {
      // 红心火龙果：绵润多汁红肉切开 + 密集黑芝麻籽沙沙轻响
      noiseBurst(pinkBuf, { dur: 0.10, type: 'bandpass', freq: 1900 * j, freqEnd: 760, q: 1.8, gain: 0.32, attack: 0.005, pan });
      for (let i = 0; i < 4; i++) {
        noiseBurst(whiteBuf, { delay: 0.018 + i * 0.013, dur: 0.016, type: 'bandpass', freq: 4100 + i * 650, q: 2.8, gain: 0.16, attack: 0.0008, pan: pan + (i - 1.5) * 0.16 });
      }
    } else {
      // 爆汁草莓：清脆咬断果蒂/嫩肉 + 浓甜草莓酱噗滋爆浆
      noiseBurst(whiteBuf, { dur: 0.025, type: 'bandpass', freq: 3300 * j, freqEnd: 1600, q: 2.4, gain: 0.34, attack: 0.001, pan });
      noiseBurst(pinkBuf, { delay: 0.015, dur: 0.085, type: 'bandpass', freq: 2150 * j, freqEnd: 880, q: 1.8, gain: 0.30, attack: 0.004, pan });
      pop(1.22 * j, pan, true);
    }
    vibe(10);
  }

  // 12d. 仿真鲜花专属音效：真实摘花瓣（茎根轻脆折断 + 丝滑花瓣摩挲）/ 白玉研钵重捣（咚！）/ 研磨出汁！
  function flowerPluck(pitch = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = (0.90 + Math.random() * 0.22) * pitch;
    // 1. 鲜嫩花瓣从花托扯离瞬间的微脆植物纤维折断 "咔哒"（纯物理滤波噪，绝无卡通泡泡正弦音！）
    noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 3600 * j, freqEnd: 1900, q: 3.4, gain: 0.34, attack: 0.0005, pan });
    noiseBurst(pinkBuf, { delay: 0.004, dur: 0.022, type: 'bandpass', freq: 1450 * j, freqEnd: 780, q: 2.2, gain: 0.22, attack: 0.0008, pan });
    // 2. 花瓣抽离时轻柔丝滑的花瓣摩擦沙沙声
    noiseBurst(pinkBuf, { delay: 0.012, dur: 0.044, type: 'bandpass', freq: 2450 * j, freqEnd: 1350, q: 1.6, gain: 0.14, attack: 0.004, pan });
    vibe(5);
  }

  function flowerPound(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.16;
    // 1. 白玉石杵重重捣进大理石研钵的厚实玉石钝响 "咚！"
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210 * j, t);
    osc.frequency.exponentialRampToValueAtTime(76 * j, t + 0.075);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.42, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.105);
    // 玉石轻碰脆感
    noiseBurst(whiteBuf, { dur: 0.016, type: 'bandpass', freq: 2150 * j, q: 4.2, gain: 0.24, attack: 0.0005, pan });
    // 2. 鲜花花瓣被一杵捣烂的湿润植物汁液 "噗叽" 揉裂声
    for (let i = 0; i < 3; i++) {
      noiseBurst(whiteBuf, {
        delay: 0.008 + i * 0.012, dur: 0.020, type: 'bandpass',
        freq: (2600 + Math.random() * 2400) * j, freqEnd: 1200, q: 2.0,
        gain: 0.22, attack: 0.001, pan: pan + (Math.random() - 0.5) * 0.3,
      });
    }
    noiseBurst(pinkBuf, { delay: 0.010, dur: 0.11, type: 'bandpass', freq: 980 * j, freqEnd: 380, q: 2.2, gain: 0.34, attack: 0.005, pan });
    vibe(14);
  }

  let lastFlowerCrush = 0;
  function flowerCrush(intensity = 0.9, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastFlowerCrush < 56) return;
    lastFlowerCrush = now;
    const j = 0.90 + Math.random() * 0.20;
    // 石杵转圈研磨花瓣：细微白玉研钵磨砂摩擦声 + 湿润植物纤维压碎出汁声！
    noiseBurst(pinkBuf, { dur: 0.078, type: 'bandpass', freq: 1320 * j, freqEnd: 680, q: 1.9, gain: 0.24 * intensity, attack: 0.005, pan });
    for (let i = 0; i < 3; i++) {
      noiseBurst(whiteBuf, {
        delay: i * 0.015, dur: 0.020, type: 'bandpass',
        freq: (2400 + Math.random() * 2600) * j, freqEnd: 1200, q: 2.2,
        gain: 0.20 * intensity, attack: 0.001, pan: pan + (Math.random() - 0.5) * 0.35,
      });
    }
    noiseBurst(pinkBuf, { delay: 0.012, dur: 0.095, type: 'lowpass', freq: 640 * j, freqEnd: 280, q: 1.8, gain: 0.26 * intensity, attack: 0.008, pan });
    vibe(7);
  }

  // 12e. 敲碎冰块 & 刮彩妆粉饼 / 切口红专属 ASMR 音效
  function iceCrack(intensity = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 深层冰裂清脆应力尖啸 + 高频玻璃脆裂
    noiseBurst(whiteBuf, { dur: 0.032, type: 'bandpass', freq: 4800 + Math.random() * 2400, freqEnd: 2200, q: 3.5, gain: 0.45 * intensity, attack: 0.0005, pan });
    [1, 1.87, 3.12].forEach((r, i) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime((1650 + Math.random() * 500) * r, t + i * 0.006);
      g.gain.setValueAtTime(0.0001, t + i * 0.006);
      g.gain.linearRampToValueAtTime(0.11 / (i + 1) * intensity, t + i * 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14 / (i + 0.7));
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t + i * 0.006); osc.stop(t + 0.16);
    });
    vibe(14);
  }

  function iceShatter(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    iceCrack(1.2, pan);
    // 多块碎冰叮叮当当飞溅落地声！
    for (let i = 0; i < 6; i++) {
      scheduleSfx(() => glassClink(1.1 + Math.random() * 0.65, pan + (Math.random() - 0.5) * 0.6), 28 + i * 34);
    }
    vibe(22);
  }

  let lastScrape = 0;
  function powderScrape(speed = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastScrape < 45) return;
    lastScrape = now;
    const amp = Math.min(1.1, 0.45 + speed * 0.04);
    // 金属刮刀刮碎细腻眼影粉饼的干爽沙沙脆粉音
    noiseBurst(whiteBuf, { dur: 0.048, type: 'bandpass', freq: 3400 + Math.random() * 2200, freqEnd: 1900, q: 1.8, gain: 0.24 * amp, attack: 0.002, pan });
    noiseBurst(pinkBuf, { dur: 0.052, type: 'bandpass', freq: 1350 + Math.random() * 500, q: 2.0, gain: 0.18 * amp, attack: 0.003, pan });
    vibe(3);
  }

  function lipstickSlice(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 丝绒口红膏体极其丝滑温润的 "滋——噗" 切膏声
    noiseBurst(pinkBuf, { dur: 0.11, type: 'lowpass', freq: 720, freqEnd: 320, q: 2.4, gain: 0.30, attack: 0.012, pan });
    noiseBurst(whiteBuf, { delay: 0.015, dur: 0.06, type: 'bandpass', freq: 1850, freqEnd: 1050, q: 2.0, gain: 0.10, attack: 0.006, pan });
    vibe(7);
  }

  // 12g. 弹弓弹珠/钢珠击碎不同材质与填充物专属 ASMR 音效（空玻璃/彩沙罐/水宝宝罐/液瓶/金属锡罐/陶瓷/灯泡！）
  let lastStretchSnd = 0;
  function slingshotStretch(tension = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastStretchSnd < 68) return;
    lastStretchSnd = now;
    noiseBurst(pinkBuf, { dur: 0.045, type: 'bandpass', freq: 520 + tension * 640, freqEnd: 780 + tension * 520, q: 4.5, gain: 0.14 + tension * 0.10, attack: 0.008, pan });
    vibe(2);
  }

  function slingshotRelease(isSteel = false, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 乳胶皮筋清脆回弹 + 钢珠沉重呼啸 vs 玻璃弹珠轻快破风！
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isSteel ? 158 : 242, t);
    osc.frequency.exponentialRampToValueAtTime(isSteel ? 56 : 86, t + 0.095);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(isSteel ? 0.42 : 0.30, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.105);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.115);
    noiseBurst(whiteBuf, { delay: 0.005, dur: 0.072, type: 'bandpass', freq: isSteel ? 1450 : 3000, freqEnd: isSteel ? 620 : 1200, q: 1.5, gain: isSteel ? 0.34 : 0.24, attack: 0.004, pan });
    vibe(isSteel ? 12 : 7);
  }

  function slingshotHit(mat = 'empty_glass', pan = 0, ammo = 'marble', kind = '') {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.16;
    const isSteel = ammo === 'steel';
    const pwr = isSteel ? 1.24 : 1.0;

    // 0. 弹丸材质专属首撞瞬态（一眼/一耳分辨「⚙️ 重钢珠闷重金属冲击」vs「🔮 玻璃弹珠高脆琉璃叮咔」！）
    if (isSteel) {
      // 重钢珠：深沉动能重击低频 + 坚硬轴承金属叮响 + 撞后沉重落桌滚动声
      const thud = c.createOscillator(), tg = c.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(175 * j, t);
      thud.frequency.exponentialRampToValueAtTime(48, t + 0.082);
      tg.gain.setValueAtTime(0.0001, t);
      tg.gain.linearRampToValueAtTime(0.76, t + 0.0012);
      tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.092);
      thud.connect(tg); tg.connect(outNode(pan)); thud.start(t); thud.stop(t + 0.098);

      [3880, 6080].forEach((mf, mi) => {
        const mo = c.createOscillator(), mg = c.createGain();
        mo.type = 'triangle'; mo.frequency.setValueAtTime(mf * j, t);
        mg.gain.setValueAtTime(0.0001, t);
        mg.gain.linearRampToValueAtTime(mi === 0 ? 0.28 : 0.16, t + 0.0006);
        mg.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
        mo.connect(mg); mg.connect(outNode(pan)); mo.start(t); mo.stop(t + 0.04);
      });
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 2350 * j, freqEnd: 880, q: 1.8, gain: 0.62, attack: 0.0004, pan });
      // 钢珠落地沉闷金属回弹
      scheduleSfx(() => {
        const c2 = ensure(); if (!c2 || muted) return;
        const t2 = c2.currentTime;
        const ro = c2.createOscillator(), rg = c2.createGain();
        ro.type = 'triangle'; ro.frequency.setValueAtTime(215 * j, t2); ro.frequency.exponentialRampToValueAtTime(88, t2 + 0.045);
        rg.gain.setValueAtTime(0.0001, t2); rg.gain.linearRampToValueAtTime(0.28, t2 + 0.001); rg.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.05);
        ro.connect(rg); rg.connect(outNode(pan)); ro.start(t2); ro.stop(t2 + 0.055);
      }, 115);
    } else {
      // 玻璃弹珠：极清脆琉璃首撞 "叮咔!" 高频纯正弦晶鸣 + 撞后轻盈弹珠落地跳响
      [4680, 7450].forEach((gf, gi) => {
        const go = c.createOscillator(), gg = c.createGain();
        go.type = 'sine'; go.frequency.setValueAtTime(gf * j, t);
        gg.gain.setValueAtTime(0.0001, t);
        gg.gain.linearRampToValueAtTime(gi === 0 ? 0.38 : 0.22, t + 0.0005);
        gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);
        go.connect(gg); gg.connect(outNode(pan)); go.start(t); go.stop(t + 0.054);
      });
      noiseBurst(whiteBuf, { dur: 0.013, type: 'highpass', freq: 5200 * j, q: 1.6, gain: 0.34, attack: 0.0003, pan });
      // 玻璃弹珠在木台上的清脆弹跳叮声
      scheduleSfx(() => glassClink(1.88 * j, pan + (Math.random() - 0.5) * 0.25), 95);
    }

    // 1. 按靶子材质 + 具体瓶罐品种分别合成真实声学破裂声！
    if (mat === 'tin_can') {
      // 区分厚复古白铁罐（低沉厚重 "DUANG!"）与薄冰镇铝汽水罐（高脆 "TING-KANG!" + 汽水微嘶）
      const isSilver = kind === 'tin_silver';
      const pitchK = (isSilver ? 0.80 : 1.16) * (isSteel ? 0.90 : 1.04) * j;
      const freqs = isSilver ? [440, 890, 1520, 2420] : [640, 1280, 2180, 3380];
      freqs.forEach((f, i) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f * pitchK, t);
        osc.frequency.exponentialRampToValueAtTime(f * pitchK * 0.94, t + (isSilver ? 0.32 : 0.22));
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime((0.30 * pwr) / (i * 0.55 + 1), t + 0.0012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (isSilver ? 0.34 : 0.24) / (i * 0.32 + 1));
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.38);
      });
      noiseBurst(whiteBuf, { dur: 0.024, type: 'bandpass', freq: (isSilver ? 2600 : 3800) * j, q: 2.0, gain: 0.48 * pwr, attack: 0.0004, pan });
      if (!isSilver) {
        // 冰镇汽水铝罐被砸瘪瞬间轻微碳酸嘶气声！
        noiseBurst(whiteBuf, { delay: 0.02, dur: 0.18, type: 'highpass', freq: 5600, q: 1.2, gain: 0.16, attack: 0.012, pan });
      }
      // 二次锡罐落地弹跳哐啷声
      scheduleSfx(() => {
        const c2 = ensure(); if (!c2 || muted) return;
        const t2 = c2.currentTime;
        [freqs[0] * 1.15, freqs[1] * 1.15].forEach((f2, idx) => {
          const o2 = c2.createOscillator(), g2 = c2.createGain();
          o2.type = 'triangle'; o2.frequency.setValueAtTime(f2 * pitchK, t2);
          g2.gain.setValueAtTime(0.0001, t2); g2.gain.linearRampToValueAtTime((0.18 * pwr) / (idx + 1), t2 + 0.001); g2.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.16);
          o2.connect(g2); g2.connect(outNode(pan)); o2.start(t2); o2.stop(t2 + 0.18);
        });
      }, 165);
      vibe(isSteel ? 26 : 16);

    } else if (mat === 'ceramic') {
      // 区分红陶花瓶（干哑低沉）/ 青瓷茶杯（清脆薄胎高瓷音）/ 白瓷奶壶（中频清亮瓷裂）
      const cPitch = (kind === 'vase_terra' ? 0.78 : kind === 'cup_celadon' ? 1.38 : 1.05) * j;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = kind === 'cup_celadon' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(660 * cPitch, t);
      osc.frequency.exponentialRampToValueAtTime(220 * cPitch, t + 0.068);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.48 * pwr, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.088);
      if (kind === 'cup_celadon') {
        // 薄胎青瓷额外清越瓷鸣泛音
        const co = c.createOscillator(), cg = c.createGain();
        co.type = 'sine'; co.frequency.setValueAtTime(2840 * j, t);
        cg.gain.setValueAtTime(0.0001, t); cg.gain.linearRampToValueAtTime(0.24, t + 0.001); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        co.connect(cg); cg.connect(outNode(pan)); co.start(t); co.stop(t + 0.18);
      }
      noiseBurst(whiteBuf, { dur: 0.038, type: 'bandpass', freq: 2650 * cPitch, freqEnd: 1150 * cPitch, q: 1.9, gain: 0.52 * pwr, attack: 0.0005, pan });
      for (let i = 0; i < 5; i++) {
        scheduleSfx(() => {
          noiseBurst(pinkBuf, { dur: 0.026, type: 'bandpass', freq: (1800 + Math.random() * 1400) * cPitch, q: 3.0, gain: 0.34, attack: 0.0008, pan: pan + (Math.random() - 0.5) * 0.5 });
        }, 62 + i * 40);
      }
      vibe(isSteel ? 24 : 16);

    } else if (mat === 'bulb') {
      // 真空玻璃灯泡：经典低频内爆 "噗砰!" + 极细脆薄玻璃粉叮铃落地（钨丝暖泡偏沉 vs 霓虹灯管偏亮电弧微响）
      const isNeon = kind === 'bulb_neon';
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime((isNeon ? 340 : 265) * j, t); osc.frequency.exponentialRampToValueAtTime(58, t + 0.09);
      g.gain.setValueAtTime(0.62 * pwr, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.105);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.11);
      noiseBurst(whiteBuf, { delay: 0.008, dur: 0.036, type: 'highpass', freq: isNeon ? 5800 : 4900, q: 1.5, gain: 0.48 * pwr, attack: 0.0005, pan });
      for (let i = 0; i < 7; i++) scheduleSfx(() => glassClink((isNeon ? 1.65 : 1.40) + Math.random() * 0.65, pan + (Math.random() - 0.5) * 0.6), 42 + i * 26);
      vibe(isSteel ? 26 : 19);

    } else if (mat === 'filled_sand') {
      // 彩沙满装玻璃罐：沙子吸振产生的低沉闷脆破罐 + 金属罐盖翻滚叮当 + 大股彩沙瀑布 "哗沙沙沙——"
      const damp = c.createOscillator(), dg = c.createGain();
      damp.type = 'triangle'; damp.frequency.setValueAtTime(420 * j, t); damp.frequency.exponentialRampToValueAtTime(165, t + 0.05);
      dg.gain.setValueAtTime(0.0001, t); dg.gain.linearRampToValueAtTime(0.36 * pwr, t + 0.001); dg.gain.exponentialRampToValueAtTime(0.0001, t + 0.058);
      damp.connect(dg); dg.connect(outNode(pan)); damp.start(t); damp.stop(t + 0.064);
      noiseBurst(whiteBuf, { dur: 0.028, type: 'bandpass', freq: 3300 * j, freqEnd: 1400, q: 2.2, gain: 0.48 * pwr, attack: 0.0005, pan });
      for (let i = 0; i < 4; i++) scheduleSfx(() => glassClink(0.88 + Math.random() * 0.36, pan + (Math.random() - 0.5) * 0.5), 28 + i * 38);
      noiseBurst(whiteBuf, { delay: 0.022, dur: 0.38, type: 'bandpass', freq: 4200, freqEnd: 2300, q: 1.0, gain: 0.34, attack: 0.015, pan });
      noiseBurst(pinkBuf, { delay: 0.028, dur: 0.40, type: 'highpass', freq: 1800, q: 0.8, gain: 0.32, attack: 0.02, pan });
      vibe(isSteel ? 22 : 15);

    } else if (mat === 'filled_beads') {
      // 水宝宝满装玻璃罐：湿润薄壁玻璃碎裂 + 密集 Q 弹水宝宝满屏弹跳 "bibo-啪嗒" 声！
      noiseBurst(whiteBuf, { dur: 0.026, type: 'bandpass', freq: 4500 * j, freqEnd: 1900, q: 2.3, gain: 0.48 * pwr, attack: 0.0005, pan });
      for (let i = 0; i < 4; i++) scheduleSfx(() => glassClink(1.18 + Math.random() * 0.52, pan + (Math.random() - 0.5) * 0.5), 24 + i * 32);
      for (let i = 0; i < 8; i++) scheduleSfx(() => pop(0.95 + Math.random() * 0.65, pan + (Math.random() - 0.5) * 0.7, true), 52 + i * 40);
      vibe(isSteel ? 24 : 17);

    } else if (mat === 'filled_liquid') {
      // 蓝莓碳酸汽水瓶：带压气泡 "噗哧!" 爆瓶 + 液体大股泼洒 "哗啦——" + 湿润厚玻璃碎响
      noiseBurst(whiteBuf, { dur: 0.026, type: 'bandpass', freq: 4100 * j, freqEnd: 1700, q: 2.2, gain: 0.50 * pwr, attack: 0.0005, pan });
      noiseBurst(whiteBuf, { delay: 0.012, dur: 0.20, type: 'highpass', freq: 5400, q: 1.2, gain: 0.24, attack: 0.008, pan });
      noiseBurst(pinkBuf, { delay: 0.018, dur: 0.34, type: 'bandpass', freq: 1600, freqEnd: 480, q: 0.9, gain: 0.52, attack: 0.008, pan });
      for (let i = 0; i < 5; i++) scheduleSfx(() => glassClink(1.05 + Math.random() * 0.50, pan + (Math.random() - 0.5) * 0.6), 34 + i * 36);
      vibe(isSteel ? 24 : 17);

    } else if (kind === 'bottle_amber') {
      // 厚壁琥珀玻璃瓶：壁厚低沉浑厚 "咚咔——哗啦" + 厚重玻璃大碎片低音落桌声
      [1360, 2180].forEach((f, i) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(f * j, t); osc.frequency.exponentialRampToValueAtTime(f * j * 0.88, t + 0.11);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime((0.28 * pwr) / (i + 1), t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.16);
      });
      noiseBurst(whiteBuf, { dur: 0.036, type: 'bandpass', freq: 2950 * j, freqEnd: 1180, q: 1.8, gain: 0.58 * pwr, attack: 0.0004, pan });
      for (let i = 0; i < 6; i++) {
        scheduleSfx(() => glassClink(0.74 + Math.random() * 0.42, pan + (Math.random() - 0.5) * 0.65), 26 + i * 38);
      }
      vibe(isSteel ? 26 : 19);

    } else if (kind === 'jar_empty') {
      // 宽口透明梅森空玻璃罐：标志性宽腔 "嗡叮——!" 共振 + 金属螺旋罐盖落地旋转叮当响！
      [690, 2560, 4120].forEach((f, i) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(f * j, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime((0.24 * pwr) / (i * 0.65 + 1), t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18 / (i * 0.4 + 1));
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.20);
      });
      noiseBurst(whiteBuf, { dur: 0.032, type: 'bandpass', freq: 4400 * j, freqEnd: 1850, q: 2.0, gain: 0.54 * pwr, attack: 0.0004, pan });
      for (let i = 0; i < 6; i++) {
        scheduleSfx(() => glassClink(1.12 + Math.random() * 0.62, pan + (Math.random() - 0.5) * 0.65), 24 + i * 34);
      }
      // 金属螺旋盖脱落后在木台上轻旋 "叮铃-哒"
      scheduleSfx(() => {
        const c2 = ensure(); if (!c2 || muted) return;
        const t2 = c2.currentTime;
        [1520, 2860].forEach((lf, li) => {
          const lo = c2.createOscillator(), lg = c2.createGain();
          lo.type = 'triangle'; lo.frequency.setValueAtTime(lf * j, t2);
          lg.gain.setValueAtTime(0.0001, t2); lg.gain.linearRampToValueAtTime(li === 0 ? 0.16 : 0.10, t2 + 0.001); lg.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.13);
          lo.connect(lg); lg.connect(outNode(pan)); lo.start(t2); lo.stop(t2 + 0.15);
        });
      }, 145);
      vibe(isSteel ? 26 : 19);

    } else if (kind === 'ice_bottle') {
      // 晶莹冰雕玻璃瓶：高张力极脆水晶冰裂 "咔嚓叮铃铃!!"（超高频晶透碎冰风铃感！）
      [3420, 5240].forEach((f, i) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(f * j, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime((0.26 * pwr) / (i + 1), t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.21);
      });
      noiseBurst(whiteBuf, { dur: 0.030, type: 'highpass', freq: 5800 * j, q: 1.5, gain: 0.56 * pwr, attack: 0.0003, pan });
      for (let i = 0; i < 8; i++) {
        scheduleSfx(() => glassClink(1.58 + Math.random() * 0.75, pan + (Math.random() - 0.5) * 0.72), 18 + i * 28);
      }
      vibe(isSteel ? 25 : 20);

    } else {
      // 翠绿细颈空汽水瓶（bottle_green）：经典明快高音细颈空腔 "叮——哗啦啦!!" 满屏碎玻璃瀑布！
      [2040, 3260].forEach((f, i) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(f * j, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime((0.26 * pwr) / (i + 1), t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.17);
      });
      noiseBurst(whiteBuf, { dur: 0.032, type: 'bandpass', freq: 4800 * j, freqEnd: 2100, q: 2.0, gain: 0.58 * pwr, attack: 0.0004, pan });
      for (let i = 0; i < 7; i++) {
        scheduleSfx(() => glassClink(1.06 + Math.random() * 0.72, pan + (Math.random() - 0.5) * 0.7), 22 + i * 32);
      }
      vibe(isSteel ? 26 : 20);
    }
  }

  // 12g. 写实强迫症馆专属物理 ASMR 拟音（割韭菜 / 剥橘子白丝 / 撕票根 / 银叉串青豆）
  function chiveSlice(count = 1, speed = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.88 + Math.random() * 0.24;
    const sp = Math.min(1.8, Math.max(0.55, speed));
    // 1. 锋利钢镰刀划过晨露叶片的清冽空气风切声 ("唰—")
    noiseBurst(whiteBuf, { dur: 0.036, type: 'highpass', freq: 3900 * j, freqEnd: 5600, q: 1.1, gain: 0.14 * Math.min(1.2, sp), attack: 0.002, pan });
    // 2. 多根饱满多汁脆茎逐根被切断的真实纤维 "咔嚓-嚓-嚓" 连脆声
    const n = Math.min(5, Math.max(1, count));
    for (let i = 0; i < n; i++) {
      const delay = i * (0.007 + Math.random() * 0.008);
      const pj = 0.84 + Math.random() * 0.34;
      const pPan = Math.max(-0.9, Math.min(0.9, pan + (Math.random() - 0.5) * 0.25));
      // 清脆多汁植物纤维横切主声
      noiseBurst(whiteBuf, { delay, dur: 0.018 + Math.random() * 0.008, type: 'bandpass', freq: 2350 * pj, freqEnd: 1350 * pj, q: 3.1, gain: 0.34 / (1 + i * 0.14), attack: 0.0005, pan: pPan });
      // 韭菜脆嫩茎管内部微脆腔爆裂感
      noiseBurst(pinkBuf, { delay: delay + 0.001, dur: 0.022, type: 'bandpass', freq: 880 * pj, freqEnd: 460 * pj, q: 2.8, gain: 0.26 / (1 + i * 0.14), attack: 0.0008, pan: pPan });
    }
    // 3. 切落翠绿叶片互相摩擦与坠落软沙声 ("沙沙—")
    noiseBurst(pinkBuf, { delay: 0.014, dur: 0.085, type: 'bandpass', freq: 1850 * j, freqEnd: 920, q: 1.0, gain: 0.16, attack: 0.006, pan });
    vibe(count >= 3 ? 11 : 6);
  }

  function chiveRegrow(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 花洒细密浇水喷雾 + 嫩芽破土沙沙拔节
    noiseBurst(pinkBuf, { dur: 0.34, type: 'bandpass', freq: 2600, freqEnd: 1500, q: 0.8, gain: 0.24, attack: 0.025, pan });
    for (let i = 0; i < 6; i++) {
      const d = 0.04 + i * 0.055 + Math.random() * 0.02;
      noiseBurst(whiteBuf, { delay: d, dur: 0.016, type: 'bandpass', freq: 1400 + i * 190, freqEnd: 2400 + i * 180, q: 4.5, gain: 0.16, attack: 0.001, pan: (Math.random() - 0.5) * 0.6 });
    }
    vibe(12);
  }

  function pithPeel(tension = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.9 + Math.random() * 0.22;
    const f = 2900 + tension * 1700;
    // 橘络白丝从湿润橘瓣薄膜缓缓剥离的细微 "嘶—微脆" 绒毛纤维声
    noiseBurst(whiteBuf, { dur: 0.028, type: 'bandpass', freq: f * j, freqEnd: f * 0.72, q: 2.8, gain: 0.16 + tension * 0.10, attack: 0.0015, pan });
    noiseBurst(pinkBuf, { dur: 0.032, type: 'bandpass', freq: 1020 * j, q: 1.8, gain: 0.10, attack: 0.003, pan });
  }

  function pithSnap(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.88 + Math.random() * 0.26;
    // 白丝整根剥断脱离开橘瓣时的清爽微 "啵-嘶" 释压感（无卡通正弦音）
    noiseBurst(whiteBuf, { dur: 0.015, type: 'bandpass', freq: 3100 * j, freqEnd: 1750, q: 3.4, gain: 0.30, attack: 0.0005, pan });
    noiseBurst(pinkBuf, { delay: 0.004, dur: 0.026, type: 'bandpass', freq: 1380 * j, freqEnd: 680, q: 2.2, gain: 0.22, attack: 0.001, pan });
    vibe(7);
  }

  function paperTearStep(vel = 1, progress = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.88 + Math.random() * 0.24;
    const v = Math.min(2.0, Math.max(0.5, vel));
    // 真实厚棉质票纸逐孔撕裂："咔-嘶啦" 干脆纸纤维撕扯声（随手指速度动态变化！）
    noiseBurst(whiteBuf, { dur: 0.016 + 0.012 / v, type: 'bandpass', freq: (3200 + progress * 900) * j, freqEnd: 1950 * j, q: 2.0, gain: 0.32 * Math.min(1.25, v), attack: 0.0004, pan });
    noiseBurst(pinkBuf, { delay: 0.003, dur: 0.032, type: 'bandpass', freq: 1320 * j, freqEnd: 780, q: 1.5, gain: 0.24, attack: 0.001, pan });
    vibe(5);
  }

  function paperTearFinish(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 最后一格纸孔清脆利落撕断 "啪-唰!" + 副券滑落纸面摩擦声
    noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 4100, freqEnd: 1650, q: 2.2, gain: 0.44, attack: 0.0004, pan });
    noiseBurst(pinkBuf, { delay: 0.015, dur: 0.11, type: 'bandpass', freq: 1450, freqEnd: 620, q: 1.1, gain: 0.22, attack: 0.005, pan: pan + 0.2 });
    vibe(14);
  }

  function peaSkewer(stackIdx = 0, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.94 + Math.random() * 0.12;
    const rise = 1 + Math.min(14, stackIdx) * 0.036;
    // 1. 银叉刺破紧绷鲜嫩青豆表皮的微脆 "咔噗" 声
    noiseBurst(whiteBuf, { dur: 0.013, type: 'bandpass', freq: 2700 * j * rise, freqEnd: 1400, q: 3.4, gain: 0.28, attack: 0.0004, pan });
    // 2. 饱满豆肉被穿过的温润短促 "啵" 共振（极短 32ms，随串起颗数微升带来强迫症连串爽感！）
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420 * rise * j, t);
    osc.frequency.exponentialRampToValueAtTime(690 * rise * j, t + 0.028);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.15, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.034);
    osc.connect(g); g.connect(outNode(pan));
    osc.start(t); osc.stop(t + 0.038);
    vibe(7);
  }

  function ceramicClink(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.96 + Math.random() * 0.08;
    // 轻触瓷盘时的细腻骨瓷银叉 "叮"
    [2980, 4480].forEach((f, i) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * j, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.06 / (i + 1), t + 0.001);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t); osc.stop(t + 0.052);
    });
  }

  // 12h. 手作工坊物理 ASMR 拟音（雪松木屑刨削 / 小刀手削铅笔 / 撕封箱胶带 / 木槌打热乎麻糍）
  function pencilCrank(speed = 1, sharpness = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.90 + Math.random() * 0.20;
    const sp = Math.min(1.8, Math.max(0.45, speed));
    const bright = 0.90 + sharpness * 0.28;
    const vol = Math.min(1.25, sp);
    // 1. 主层：真实干燥雪松木被刨刀连续削出薄木屑的 "沙沙嚓嚓" 纤维刨切声（3段微交错木纹颗粒）
    for (let i = 0; i < 3; i++) {
      const d = i * 0.017;
      const gj = 0.88 + Math.random() * 0.24;
      noiseBurst(pinkBuf, {
        delay: d, dur: 0.068, type: 'bandpass',
        freq: (1320 + i * 240) * bright * gj, freqEnd: (940 + i * 160) * bright,
        q: 1.45, gain: 0.40 * vol, attack: 0.005, pan: pan + (Math.random() - 0.5) * 0.14,
      });
    }
    // 2. 高频薄木片卷曲发出的干燥纸感 "沙嚓" 碎响（木屑卷边特征音）
    noiseBurst(whiteBuf, {
      delay: 0.006, dur: 0.056, type: 'bandpass',
      freq: 3550 * bright * j, freqEnd: 2350 * bright,
      q: 1.65, gain: 0.26 * vol, attack: 0.003, pan,
    });
    // 3. 细微干燥木纤维被切断时的轻脆微爆（模拟木质纹理阻力，克制柔和）
    if (Math.random() < 0.72) {
      noiseBurst(whiteBuf, {
        delay: 0.018 + Math.random() * 0.022, dur: 0.014, type: 'bandpass',
        freq: 4600 * j, freqEnd: 2900, q: 2.2, gain: 0.16 * vol, attack: 0.0008, pan,
      });
    }
    // 4. 雪松木杆空腔温润低中频共鸣 + 极轻微手摇滚刀机械底噪（不抢木屑主音）
    noiseBurst(pinkBuf, {
      dur: 0.065, type: 'bandpass',
      freq: 640 * j, freqEnd: 520, q: 2.0, gain: 0.20 * vol, attack: 0.006, pan,
    });
    vibe(4);
  }

  function pencilWhittle(power = 1, isCore = false, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.90 + Math.random() * 0.20;
    const amp = Math.min(1.3, Math.max(0.6, power));
    // 1. 小刀刀锋切入干燥雪松木头的干脆 "嚓！" 入口咬木声
    noiseBurst(pinkBuf, {
      dur: 0.042, type: 'bandpass',
      freq: 1450 * j, freqEnd: 880, q: 1.5, gain: 0.44 * amp, attack: 0.0018, pan,
    });
    noiseBurst(whiteBuf, {
      dur: 0.026, type: 'bandpass',
      freq: 3300 * j, freqEnd: 2100, q: 1.9, gain: 0.26 * amp, attack: 0.001, pan,
    });
    // 2. 顺着木纹向前推削的长条木屑撕离 "哧——沙——" 纤维切削声
    noiseBurst(pinkBuf, {
      delay: 0.018, dur: 0.125, type: 'bandpass',
      freq: 1820 * j, freqEnd: 1020 * j, q: 1.35, gain: 0.46 * amp, attack: 0.006, pan,
    });
    noiseBurst(whiteBuf, {
      delay: 0.028, dur: 0.105, type: 'bandpass',
      freq: 3850 * j, freqEnd: 2450, q: 1.7, gain: 0.28 * amp, attack: 0.005, pan,
    });
    // 3. 木纹中段微纤维脆断颗粒（2 颗随机干燥木刺微响）
    for (let k = 0; k < 2; k++) {
      noiseBurst(whiteBuf, {
        delay: 0.042 + k * 0.032 + Math.random() * 0.012, dur: 0.015, type: 'bandpass',
        freq: (3900 + k * 650) * j, freqEnd: 2500, q: 2.3, gain: 0.18 * amp, attack: 0.0006,
        pan: pan + (Math.random() - 0.5) * 0.2,
      });
    }
    // 4. 末端木屑卷断弹落时的清脆小 "嗒"
    noiseBurst(whiteBuf, {
      delay: 0.115, dur: 0.018, type: 'bandpass',
      freq: 4400 * j, freqEnd: 2900, q: 2.5, gain: 0.22 * amp, attack: 0.0005, pan: pan + 0.12,
    });
    // 5. 若刀锋刮到石墨铅芯，叠加细腻干爽的石墨微沙声
    if (isCore) {
      noiseBurst(whiteBuf, {
        delay: 0.055, dur: 0.075, type: 'bandpass',
        freq: 5200 * j, freqEnd: 4100, q: 2.6, gain: 0.15 * amp, attack: 0.004, pan,
      });
    }
    vibe(7);
  }

  function pencilSnap(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 金属卡盘弹簧弹开 "咔哒" 拔笔声
    noiseBurst(whiteBuf, { dur: 0.016, type: 'bandpass', freq: 3600, freqEnd: 1800, q: 3.2, gain: 0.32, attack: 0.0005, pan });
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180, t); osc.frequency.exponentialRampToValueAtTime(620, t + 0.035);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.046);
    vibe(9);
  }

  function tapePeel(vel = 1, mat = 'clear', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.88 + Math.random() * 0.24;
    const v = Math.min(2.2, Math.max(0.4, vel));
    if (mat === 'clear') {
      // 透明封箱胶带标志性粘脆塑料膜高频 "滋——嘶啦" 连串微爆撕离声！
      noiseBurst(whiteBuf, { dur: 0.032 + 0.025 / v, type: 'bandpass', freq: (3800 + v * 900) * j, freqEnd: 2600 * j, q: 2.4, gain: 0.30 * Math.min(1.3, v), attack: 0.001, pan });
      noiseBurst(pinkBuf, { delay: 0.003, dur: 0.042, type: 'bandpass', freq: (1850 + v * 350) * j, freqEnd: 1200, q: 1.9, gain: 0.24 * Math.min(1.2, v), attack: 0.002, pan });
      // 细密粘胶丝拉断微噼啪
      noiseBurst(whiteBuf, { delay: 0.012, dur: 0.010, type: 'highpass', freq: 5200 * j, q: 1.6, gain: 0.18, attack: 0.0004, pan });
    } else if (mat === 'kraft') {
      // 牛皮纸封箱带：厚实干爽纸纤维撕扯 "刷啦-咔"
      noiseBurst(pinkBuf, { dur: 0.048, type: 'bandpass', freq: 1450 * j, freqEnd: 880, q: 1.4, gain: 0.34 * Math.min(1.2, v), attack: 0.002, pan });
      noiseBurst(whiteBuf, { delay: 0.004, dur: 0.024, type: 'bandpass', freq: 3100 * j, freqEnd: 1900, q: 2.0, gain: 0.24, attack: 0.0008, pan });
    } else {
      // 和纸手账胶带：温柔细腻丝滑 "嘶沙—"
      noiseBurst(whiteBuf, { dur: 0.036, type: 'bandpass', freq: 3400 * j, freqEnd: 2200, q: 1.6, gain: 0.18 * Math.min(1.15, v), attack: 0.002, pan });
      noiseBurst(pinkBuf, { dur: 0.038, type: 'bandpass', freq: 1650 * j, q: 1.2, gain: 0.15, attack: 0.003, pan });
    }
    vibe(4);
  }

  function tapeSnap(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 胶带整条撕离瞬间的清脆回弹 "啪—唰!"
    noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 4400, freqEnd: 1750, q: 2.0, gain: 0.44, attack: 0.0004, pan });
    noiseBurst(pinkBuf, { delay: 0.012, dur: 0.075, type: 'bandpass', freq: 1900, freqEnd: 780, q: 1.3, gain: 0.24, attack: 0.003, pan });
    vibe(14);
  }

  function mochiPound(power = 1, chewy = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.93 + Math.random() * 0.14;
    const p = Math.min(1.4, Math.max(0.6, power));
    // 1. 重木槌砸入石臼深槽的低频沉闷石木共振 "咚——!"
    const sub = c.createOscillator(), sg = c.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(108 * j, t);
    sub.frequency.exponentialRampToValueAtTime(42 * j, t + 0.125);
    sg.gain.setValueAtTime(0.0001, t);
    sg.gain.linearRampToValueAtTime(0.56 * p, t + 0.004);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    sub.connect(sg); sg.connect(outNode(pan));
    sub.start(t); sub.stop(t + 0.17);
    // 2. 实木槌体中低频闷敲木声
    const wood = c.createOscillator(), wg = c.createGain();
    wood.type = 'triangle';
    wood.frequency.setValueAtTime(220 * j, t);
    wood.frequency.exponentialRampToValueAtTime(112 * j, t + 0.045);
    wg.gain.setValueAtTime(0.0001, t);
    wg.gain.linearRampToValueAtTime(0.24 * p, t + 0.002);
    wg.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    wood.connect(wg); wg.connect(outNode(pan));
    wood.start(t); wood.stop(t + 0.06);
    // 3. 热乎糯米团被压扁瞬间的湿润厚实粘糯 "噗叽-啪!" 拍击声
    noiseBurst(pinkBuf, { delay: 0.003, dur: 0.078, type: 'bandpass', freq: (520 + chewy * 300) * j, freqEnd: 290 * j, q: 2.0, gain: 0.48 * p, attack: 0.002, pan });
    // 4. 抬槌瞬间热麻糍拉丝粘连拔开的真实湿润 "叭唧-啵" 吸附声（越打越Q弹越有粘糯拉丝感！）
    noiseBurst(whiteBuf, { delay: 0.058, dur: 0.052, type: 'bandpass', freq: (1320 + chewy * 780) * j, freqEnd: 2480 * j, q: 2.6, gain: (0.14 + chewy * 0.24) * p, attack: 0.005, pan });
    vibe(Math.round(18 * p));
  }

  // 12i. 美食解压工坊物理 ASMR 拟音（熬糖裹糖葫芦 / 晶化凝脆壳 / 咬碎糖衣爆汁 / 手剥玉米粒）
  let lastSyrupSnd = 0;
  function syrupDip(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastSyrupSnd < 95) return;
    lastSyrupSnd = now;
    const t = c.currentTime;
    const j = 0.90 + Math.random() * 0.20;
    // 1. 滚烫熬糖锅浓稠琥珀糖浆咕嘟包裹声（低频粘稠滑涌 + 轻柔微沸气泡）
    const bub = c.createOscillator(), bg = c.createGain();
    bub.type = 'sine';
    bub.frequency.setValueAtTime(240 * j, t);
    bub.frequency.exponentialRampToValueAtTime(510 * j, t + 0.055);
    bg.gain.setValueAtTime(0.0001, t);
    bg.gain.linearRampToValueAtTime(0.24, t + 0.008);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.068);
    bub.connect(bg); bg.connect(outNode(pan)); bub.start(t); bub.stop(t + 0.075);
    noiseBurst(pinkBuf, { dur: 0.11, type: 'bandpass', freq: 680 * j, freqEnd: 1180 * j, q: 1.8, gain: 0.34, attack: 0.012, pan });
    noiseBurst(whiteBuf, { delay: 0.014, dur: 0.08, type: 'highpass', freq: 3800, q: 1.4, gain: 0.14, attack: 0.01, pan });
    vibe(5);
  }

  function sugarSolidify(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 糖浆迅速冷却结晶成玻璃般脆糖壳的晶莹闪耀清音！
    [1318.5, 1760, 2349.3, 3136].forEach((f, i) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.042);
      g.gain.setValueAtTime(0.0001, t + i * 0.042);
      g.gain.linearRampToValueAtTime(0.14 / (i * 0.25 + 1), t + i * 0.042 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.042 + 0.24);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t + i * 0.042); osc.stop(t + i * 0.042 + 0.26);
    });
    vibe(8);
  }

  function tanghuluCrack(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.16;
    // 极硬高透麦芽脆糖壳初裂 "咔嚓!" —— 干脆高频玻璃糖衣瞬态裂开声！
    noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 5200 * j, freqEnd: 2600, q: 1.8, gain: 0.88, attack: 0.0003, pan });
    noiseBurst(whiteBuf, { delay: 0.016, dur: 0.022, type: 'highpass', freq: 4400 * j, q: 1.4, gain: 0.62, attack: 0.0004, pan });
    const snap = c.createOscillator(), sg = c.createGain();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(2250 * j, t);
    snap.frequency.exponentialRampToValueAtTime(680 * j, t + 0.026);
    sg.gain.setValueAtTime(0.0001, t); sg.gain.linearRampToValueAtTime(0.42, t + 0.0006); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    snap.connect(sg); sg.connect(outNode(pan)); snap.start(t); snap.stop(t + 0.034);
    scheduleSfx(() => glassClink(1.72 * j, pan), 28);
    vibe(14);
  }

  function tanghuluBite(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.90 + Math.random() * 0.20;
    // 标志性网红吃播糖葫芦 "咔嚓咔嚓—滋!"：厚脆糖壳连环碎裂 + 鲜果多汁脆肉爆浆！
    [0, 0.028, 0.062].forEach((d, idx) => {
      noiseBurst(whiteBuf, {
        delay: d, dur: 0.024, type: 'bandpass',
        freq: (5600 - idx * 850) * j, freqEnd: 1900, q: 1.7,
        gain: (0.92 - idx * 0.14), attack: 0.0003, pan: pan + (idx - 1) * 0.14,
      });
    });
    // 鲜果脆咬多汁声（中低频爽脆果肉 + 微湿爆汁）
    const crunch = c.createOscillator(), cg = c.createGain();
    crunch.type = 'triangle';
    crunch.frequency.setValueAtTime(340 * j, t + 0.012);
    crunch.frequency.exponentialRampToValueAtTime(115, t + 0.075);
    cg.gain.setValueAtTime(0.0001, t + 0.012); cg.gain.linearRampToValueAtTime(0.55, t + 0.015); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.088);
    crunch.connect(cg); cg.connect(outNode(pan)); crunch.start(t + 0.012); crunch.stop(t + 0.095);
    noiseBurst(pinkBuf, { delay: 0.024, dur: 0.11, type: 'bandpass', freq: 1450 * j, freqEnd: 680, q: 1.5, gain: 0.56, attack: 0.004, pan });
    for (let i = 0; i < 3; i++) {
      scheduleSfx(() => glassClink(1.45 + Math.random() * 0.6, pan + (Math.random() - 0.5) * 0.4), 45 + i * 32);
    }
    vibe(18);
  }

  function cornKernelPop(combo = 0, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.94 + Math.random() * 0.12;
    const rise = 1 + Math.min(18, combo) * 0.024;
    // 1. 饱满玉米粒从玉米芯凹槽干脆抠脱的标志性 "啵嗒 / 咔嗒!" 纤维断蒂声
    const popOsc = c.createOscillator(), pg = c.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(420 * rise * j, t);
    popOsc.frequency.exponentialRampToValueAtTime(840 * rise * j, t + 0.022);
    pg.gain.setValueAtTime(0.0001, t);
    pg.gain.linearRampToValueAtTime(0.46, t + 0.0012);
    pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
    popOsc.connect(pg); pg.connect(outNode(pan)); popOsc.start(t); popOsc.stop(t + 0.036);

    // 2. 粒壳根蒂轻脆微裂声
    noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 3150 * rise * j, freqEnd: 1650, q: 2.6, gain: 0.54, attack: 0.0004, pan });
    // 3. 玉米粒落进粗陶碗里的干脆 "哒" 轻撞声
    scheduleSfx(() => {
      const c2 = ensure(); if (!c2 || muted) return;
      const t2 = c2.currentTime;
      const ko = c2.createOscillator(), kg = c2.createGain();
      ko.type = 'triangle'; ko.frequency.setValueAtTime((1650 + Math.random() * 480) * j, t2);
      ko.frequency.exponentialRampToValueAtTime(980, t2 + 0.018);
      kg.gain.setValueAtTime(0.0001, t2); kg.gain.linearRampToValueAtTime(0.18, t2 + 0.0008); kg.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.022);
      ko.connect(kg); kg.connect(outNode(pan)); ko.start(t2); ko.stop(t2 + 0.025);
    }, 105 + Math.random() * 55);
    vibe(8);
  }

  // 13. 篝火噼啪声 + 真实 1/f 粉红噪音 + 多木柴燃烧实时 ASMR 引擎
  let loopPinkBuf = null, loopBrownBuf = null;
  let fireNodes = null;

  function makeSeamlessLoopBuf(c, genFn) {
    const sr = (Number.isFinite(c.sampleRate) && c.sampleRate >= 8000) ? c.sampleRate : 44100;
    const len = Math.round(sr * 4);
    const fadeLen = Math.floor(sr * 0.28);
    const raw = new Float32Array(len + fadeLen);
    genFn(raw);
    const buf = c.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      if (i < fadeLen) {
        const t = i / fadeLen;
        const a = Math.cos(t * Math.PI * 0.5);
        const b = Math.sin(t * Math.PI * 0.5);
        out[i] = raw[i] * b + raw[len + i] * a;
      } else {
        out[i] = raw[i];
      }
    }
    if (typeof buf.copyToChannel === 'function') {
      try { buf.copyToChannel(out, 0); } catch (_) {}
    }
    return buf;
  }

  function ensureLoopPink(c) {
    const sr = (Number.isFinite(c.sampleRate) && c.sampleRate >= 8000) ? c.sampleRate : 44100;
    if (loopPinkBuf && loopPinkBuf.sampleRate === sr) return;
    loopPinkBuf = makeSeamlessLoopBuf(c, (arr) => {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < arr.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        arr[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.115;
        b6 = w * 0.115926;
      }
    });
  }

  function ensureLoopBrown(c) {
    const sr = (Number.isFinite(c.sampleRate) && c.sampleRate >= 8000) ? c.sampleRate : 44100;
    if (loopBrownBuf && loopBrownBuf.sampleRate === sr) return;
    loopBrownBuf = makeSeamlessLoopBuf(c, (arr) => {
      let last = 0;
      for (let i = 0; i < arr.length; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.024 * w) / 1.024;
        arr[i] = Math.max(-0.95, Math.min(0.95, last * 3.1));
      }
    });
  }

  function ensureFireBuffers(c) {
    ensureLoopPink(c);
    ensureLoopBrown(c);
  }

  function fireAmbientParams(mode, pinkLevel, heat) {
    const h = Math.max(0.25, Math.min(1.4, heat));
    // pinkLevel === 0 为纯柴火声（彻底关闭粉噪音层，仅保留真实火焰底鸣与木柴噼啪）
    const pMul = pinkLevel === 0 ? 0.0001 : (pinkLevel === 2 ? 1.60 : 1.0);
    switch (mode) {
      case 'oak': // 暖冬壁炉橡木：浑厚温暖的低频壁炉底噪
        return { rumbleFreq: 210 + h * 95, rumbleGain: 0.24 * h, pinkFreq: 780 + h * 180, pinkGain: Math.max(0.0001, 0.13 * pMul), rainGain: 0.0001 };
      case 'rain': // 雨夜帐篷炭火：帐篷细雨 + 温暖炭火底鸣（粉噪音按档位叠加）
        return { rumbleFreq: 200 + h * 75, rumbleGain: 0.15 * h, pinkFreq: 1200 + h * 240, pinkGain: Math.max(0.0001, 0.12 * pMul), rainGain: 0.14 };
      case 'bamboo': // 围炉竹炭脆响：轻盈炉膛气流 + 可选粉噪音
        return { rumbleFreq: 250 + h * 105, rumbleGain: 0.15 * h, pinkFreq: 1320 + h * 220, pinkGain: Math.max(0.0001, 0.11 * pMul), rainGain: 0.0001 };
      case 'pink': // 助眠粉噪模式：纯正 1/f 粉噪音为主角
        return { rumbleFreq: 175 + h * 55, rumbleGain: 0.15 * h, pinkFreq: 2150, pinkGain: Math.max(0.0001, 0.24 * (pinkLevel === 0 ? 0.0001 : pMul)), rainGain: 0.0001 };
      default: // 'pine' 露营松木篝火：自然呼吸起伏的温暖火浪 + 可选粉噪音
        return { rumbleFreq: 260 + h * 120, rumbleGain: 0.22 * h, pinkFreq: 1120 + h * 260, pinkGain: Math.max(0.0001, 0.14 * pMul), rainGain: 0.0001 };
    }
  }

  function fireAmbientStart(mode = 'pine', pinkLevel = 1, heat = 0.72) {
    fireActive = { mode, pinkLevel, heat };
    const c = ensure(); if (!c) return;
    ensureFireBuffers(c);
    if (fireNodes) {
      fireAmbientUpdate(mode, pinkLevel, heat);
      return;
    }
    const t = c.currentTime;
    const p = fireAmbientParams(mode, pinkLevel, heat);

    const bus = c.createGain();
    bus.gain.setValueAtTime(0.0001, t);
    bus.gain.linearRampToValueAtTime(1.0, t + 0.45);
    bus.connect(comp);

    // 1. 炉火深沉火焰呼吸低频层（Brown-Pink + 缓慢呼吸 LFO）
    const rumbleSrc = c.createBufferSource();
    rumbleSrc.buffer = loopBrownBuf; rumbleSrc.loop = true;
    const rumbleLp = c.createBiquadFilter();
    rumbleLp.type = 'lowpass'; rumbleLp.frequency.setValueAtTime(p.rumbleFreq, t); rumbleLp.Q.value = 0.85;
    const rumbleGain = c.createGain();
    rumbleGain.gain.setValueAtTime(p.rumbleGain, t);
    rumbleSrc.connect(rumbleLp); rumbleLp.connect(rumbleGain); rumbleGain.connect(bus);

    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.type = 'sine'; lfo.frequency.value = 0.34;
    lfoGain.gain.value = 55;
    lfo.connect(lfoGain); lfoGain.connect(rumbleLp.frequency);

    // 2. 温暖舒适 1/f 粉红噪音层（双声道微宽沉浸感）
    const pinkSrc = c.createBufferSource();
    pinkSrc.buffer = loopPinkBuf; pinkSrc.loop = true;
    const pinkLp = c.createBiquadFilter();
    pinkLp.type = 'lowpass'; pinkLp.frequency.setValueAtTime(p.pinkFreq, t); pinkLp.Q.value = 0.6;
    const pinkGain = c.createGain();
    pinkGain.gain.setValueAtTime(p.pinkGain, t);
    pinkSrc.connect(pinkLp); pinkLp.connect(pinkGain); pinkGain.connect(bus);

    // 3. 雨夜帐篷细雨粉红沙沙层（仅 rain 模式淡入）
    const rainSrc = c.createBufferSource();
    rainSrc.buffer = loopPinkBuf; rainSrc.loop = true;
    const rainBp = c.createBiquadFilter();
    rainBp.type = 'bandpass'; rainBp.frequency.value = 1750; rainBp.Q.value = 0.72;
    const rainGain = c.createGain();
    rainGain.gain.setValueAtTime(p.rainGain, t);
    rainSrc.connect(rainBp); rainBp.connect(rainGain); rainGain.connect(bus);

    rumbleSrc.start(t, Math.random() * 2);
    pinkSrc.start(t, Math.random() * 2);
    rainSrc.start(t, Math.random() * 2);
    lfo.start(t);

    fireNodes = { bus, rumbleSrc, rumbleLp, rumbleGain, lfo, lfoGain, pinkSrc, pinkLp, pinkGain, rainSrc, rainBp, rainGain };
  }

  function fireAmbientUpdate(mode = 'pine', pinkLevel = 1, heat = 0.72) {
    if (fireActive) fireActive = { mode, pinkLevel, heat };
    if (!fireNodes || !ctx || !isCtxRunning(ctx)) return;
    const t = ctx.currentTime;
    const p = fireAmbientParams(mode, pinkLevel, heat);
    fireNodes.rumbleLp.frequency.setTargetAtTime(p.rumbleFreq, t, 0.18);
    fireNodes.rumbleGain.gain.setTargetAtTime(p.rumbleGain, t, 0.18);
    fireNodes.pinkLp.frequency.setTargetAtTime(p.pinkFreq, t, 0.18);
    fireNodes.pinkGain.gain.setTargetAtTime(p.pinkGain, t, 0.18);
    fireNodes.rainGain.gain.setTargetAtTime(p.rainGain, t, 0.22);
  }

  function fireAmbientStop() {
    fireActive = null;
    if (!fireNodes) return;
    const n = fireNodes;
    fireNodes = null;
    const cleanup = () => teardownNodes(
      [n.rumbleSrc, n.pinkSrc, n.rainSrc, n.lfo],
      [n.rumbleSrc, n.rumbleLp, n.rumbleGain, n.lfo, n.lfoGain, n.pinkSrc, n.pinkLp, n.pinkGain, n.rainSrc, n.rainBp, n.rainGain, n.bus]
    );
    if (!ctx || !isCtxRunning(ctx)) { cleanup(); return; }
    const t = ctx.currentTime;
    try {
      holdParam(n.bus.gain, t);
      n.bus.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    } catch (_) {}
    setTimeout(cleanup, 240);
  }

  // 柴火燃烧噼啪爆裂声（5 种木柴专属音色）
  function fireCrackle(mode = 'pine', intensity = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.86 + Math.random() * 0.28;
    const iv = Math.max(0.35, Math.min(1.5, intensity));

    if (mode === 'oak') {
      // 橡木：厚实中低频木纤维开裂「咔哒」声
      noiseBurst(whiteBuf, { dur: 0.011, type: 'bandpass', freq: 2100 * j, freqEnd: 980, q: 2.8, gain: 0.42 * iv, attack: 0.0004, pan });
      noiseBurst(pinkBuf, { delay: 0.003, dur: 0.036, type: 'bandpass', freq: 620 * j, freqEnd: 290, q: 1.8, gain: 0.34 * iv, attack: 0.001, pan });
      if (Math.random() < 0.45) {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(240 * j, t); osc.frequency.exponentialRampToValueAtTime(110, t + 0.032);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.18 * iv, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.04);
      }
      return;
    }

    if (mode === 'bamboo') {
      // 竹炭/果木：清亮空灵的竹节爆裂「噼里啪啦」双连脆响
      const pops = Math.random() < 0.55 ? 2 : 1;
      for (let i = 0; i < pops; i++) {
        const d = i * (0.018 + Math.random() * 0.022);
        const p2 = Math.max(-0.75, Math.min(0.75, pan + (Math.random() - 0.5) * 0.32));
        noiseBurst(whiteBuf, { delay: d, dur: 0.009, type: 'bandpass', freq: (4200 + Math.random() * 2400) * j, freqEnd: 2100, q: 3.4, gain: 0.50 * iv, attack: 0.0003, pan: p2 });
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime((1350 + Math.random() * 680) * j, t + d); osc.frequency.exponentialRampToValueAtTime(520, t + d + 0.018);
        g.gain.setValueAtTime(0.0001, t + d); g.gain.linearRampToValueAtTime(0.22 * iv, t + d + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.022);
        osc.connect(g); g.connect(outNode(p2)); osc.start(t + d); osc.stop(t + d + 0.026);
      }
      return;
    }

    if (mode === 'rain') {
      // 雨夜备长炭：细腻清脆的小炭星「哔」声
      noiseBurst(whiteBuf, { dur: 0.007, type: 'bandpass', freq: (3600 + Math.random() * 2600) * j, freqEnd: 1900, q: 3.8, gain: 0.34 * iv, attack: 0.0003, pan });
      noiseBurst(pinkBuf, { delay: 0.002, dur: 0.018, type: 'bandpass', freq: 1150 * j, q: 2.0, gain: 0.18 * iv, attack: 0.001, pan });
      return;
    }

    if (mode === 'pink') {
      // 极简助眠粉红火毯：轻柔远距离微弱暖炭轻响，绝不惊醒
      noiseBurst(whiteBuf, { dur: 0.008, type: 'bandpass', freq: (1850 + Math.random() * 1100) * j, freqEnd: 920, q: 2.2, gain: 0.18 * iv, attack: 0.0006, pan });
      noiseBurst(pinkBuf, { dur: 0.022, type: 'lowpass', freq: 720, q: 0.9, gain: 0.14 * iv, attack: 0.002, pan });
      return;
    }

    // 默认 'pine' 露营松木：超解压松脂「噼啪!」清脆微爆 + 温暖木腔尾韵
    const bursts = Math.random() < 0.4 ? 2 : 1;
    for (let i = 0; i < bursts; i++) {
      const d = i * (0.012 + Math.random() * 0.024);
      const f = (3000 + Math.random() * 3600) * j;
      noiseBurst(whiteBuf, { delay: d, dur: 0.009 + Math.random() * 0.007, type: 'bandpass', freq: f, freqEnd: f * 0.52, q: 3.0 + Math.random() * 1.8, gain: (0.48 - i * 0.12) * iv, attack: 0.0003, pan: pan + (Math.random() - 0.5) * 0.28 });
    }
    noiseBurst(pinkBuf, { dur: 0.024, type: 'bandpass', freq: 920 * j, freqEnd: 460, q: 1.6, gain: 0.24 * iv, attack: 0.0008, pan });
  }

  // 添块干木柴落入火堆的沉稳「咚咔」+ 火星溅裂
  function fireWoodDrop(mode = 'pine', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165 + Math.random() * 25, t);
    osc.frequency.exponentialRampToValueAtTime(62, t + 0.085);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.42, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.12);

    noiseBurst(pinkBuf, { dur: 0.065, type: 'bandpass', freq: 520, freqEnd: 240, q: 1.4, gain: 0.44, attack: 0.002, pan });
    for (let i = 0; i < 4; i++) {
      scheduleSfx(() => fireCrackle(mode, 0.9 + Math.random() * 0.4, pan + (Math.random() - 0.5) * 0.5), 40 + i * 55);
    }
    vibe(14);
  }

  // 轻吹鼓火「呼——」暖风扫过炭床
  function fireBlow(mode = 'pine', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    noiseBurst(pinkBuf, { dur: 0.78, type: 'bandpass', freq: 340, freqEnd: 1080, q: 1.25, gain: 0.40, attack: 0.16, pan });
    noiseBurst(pinkBuf, { delay: 0.22, dur: 0.65, type: 'lowpass', freq: 720, freqEnd: 260, q: 0.8, gain: 0.26, attack: 0.12, pan });
    for (let i = 0; i < 5; i++) {
      scheduleSfx(() => fireCrackle(mode, 0.8 + Math.random() * 0.45, (Math.random() - 0.5) * 0.7), 160 + i * 95);
    }
    vibe(8);
  }

  // 撒松针 / 爆火星连环噼啪声
  function fireSparkBurst(mode = 'pine', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    noiseBurst(pinkBuf, { dur: 0.24, type: 'bandpass', freq: 2400, freqEnd: 1200, q: 1.2, gain: 0.28, attack: 0.015, pan });
    for (let i = 0; i < 9; i++) {
      scheduleSfx(() => {
        fireCrackle(mode === 'pink' ? 'pine' : mode, 0.72 + Math.random() * 0.62, Math.max(-0.75, Math.min(0.75, pan + (Math.random() - 0.5) * 0.95)));
      }, 25 + i * (45 + Math.random() * 35));
    }
    vibe(12);
  }

  // 14. V2.0 新增 5 大物理拟真 ASMR 音效（削果皮 / 破壁榨汁机 / 碗沿敲鸡蛋 / 捏碎干果壳 / 立体声摇铃）
  let lastPeelT = 0;
  function peelStroke(kind = 'apple', spd = 8, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastPeelT < 42) return;
    lastPeelT = now;
    const j = 0.90 + Math.random() * 0.22;
    const intensity = Math.min(1.25, 0.45 + spd * 0.04);
    const freqMap = { apple: 2650, carrot: 3350, potato: 2150, cucumber: 3050 };
    const baseF = (freqMap[kind] || 2700) * j;
    // 刀刃顺果皮纤维削过的清脆「沙沙滋啦」声
    noiseBurst(whiteBuf, { dur: 0.055, type: 'bandpass', freq: baseF, freqEnd: baseF * 0.72, q: 2.4, gain: 0.36 * intensity, attack: 0.005, pan });
    noiseBurst(pinkBuf, { dur: 0.068, type: 'bandpass', freq: baseF * 0.42, freqEnd: baseF * 0.30, q: 1.5, gain: 0.28 * intensity, attack: 0.006, pan });
  }

  function peelStripSnap(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 3800, freqEnd: 1900, q: 2.8, gain: 0.40, attack: 0.0005, pan });
    vibe(8);
  }

  // 破壁榨汁机：投料咚噗 / 碎冰咔啦 / 高速旋涡马达 / 倒奶昔咕噜
  let blenderNodes = null;
  function blenderDrop(isIce = false, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.16;
    if (isIce) {
      glassClink(1.25 * j, pan);
      noiseBurst(whiteBuf, { delay: 0.015, dur: 0.024, type: 'bandpass', freq: 4400 * j, q: 3.4, gain: 0.32, attack: 0.0006, pan });
    } else {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220 * j, t);
      osc.frequency.exponentialRampToValueAtTime(480 * j, t + 0.055);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.32, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.08);
      noiseBurst(pinkBuf, { delay: 0.01, dur: 0.045, type: 'bandpass', freq: 920 * j, q: 1.6, gain: 0.24, attack: 0.003, pan });
    }
    vibe(7);
  }

  function blenderMotorStart(iceCount = 0) {
    const c = ensure(); if (!c || muted) return;
    ensureLoopPink(c);
    if (blenderNodes) {
      blenderMotorUpdate(iceCount);
      return;
    }
    const t = c.currentTime;
    const bus = c.createGain();
    bus.gain.setValueAtTime(0.0001, t);
    bus.gain.linearRampToValueAtTime(0.82, t + 0.22);
    bus.connect(comp);

    // 柔顺破壁刀头旋涡音（不会刺耳，温暖圆润的机械低鸣）
    const osc = c.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(92, t);
    osc.frequency.exponentialRampToValueAtTime(168, t + 0.35);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 340; lp.Q.value = 1.6;
    const og = c.createGain(); og.gain.value = 0.24;
    osc.connect(lp); lp.connect(og); og.connect(bus);

    // 液体旋涡粉红湍流声
    const swirl = c.createBufferSource();
    swirl.buffer = loopPinkBuf; swirl.loop = true;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 780 + Math.min(6, iceCount) * 85; bp.Q.value = 0.85;
    const sg = c.createGain(); sg.gain.value = 0.34;
    swirl.connect(bp); bp.connect(sg); sg.connect(bus);

    osc.start(t); swirl.start(t, Math.random() * 2);
    blenderNodes = { bus, osc, lp, og, swirl, bp, sg };
  }

  function blenderMotorUpdate(iceCount = 0) {
    if (!blenderNodes || !ctx || !isCtxRunning(ctx)) return;
    const t = ctx.currentTime;
    blenderNodes.bp.frequency.setTargetAtTime(760 + Math.min(8, iceCount) * 95, t, 0.12);
    if (iceCount > 0 && Math.random() < 0.42) {
      noiseBurst(whiteBuf, { dur: 0.016, type: 'bandpass', freq: 3400 + Math.random() * 2800, freqEnd: 1400, q: 2.5, gain: 0.44, attack: 0.0005, pan: (Math.random() - 0.5) * 0.5 });
    }
  }

  function blenderMotorStop() {
    if (!blenderNodes) return;
    const n = blenderNodes;
    blenderNodes = null;
    const cleanup = () => teardownNodes(
      [n.osc, n.swirl],
      [n.osc, n.lp, n.og, n.swirl, n.bp, n.sg, n.bus]
    );
    if (!ctx || !isCtxRunning(ctx)) { cleanup(); return; }
    const t = ctx.currentTime;
    try {
      holdParam(n.osc.frequency, t, 20);
      n.osc.frequency.exponentialRampToValueAtTime(55, t + 0.22);
      holdParam(n.bus.gain, t);
      n.bus.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    } catch (_) {}
    setTimeout(cleanup, 280);
  }

  function blenderPour(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    noiseBurst(pinkBuf, { dur: 0.62, type: 'bandpass', freq: 480, freqEnd: 1180, q: 2.1, gain: 0.38, attack: 0.06, pan });
    for (let i = 0; i < 6; i++) {
      const d = i * 0.095 + Math.random() * 0.025;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      const bf = 260 + i * 48 + Math.random() * 45;
      osc.frequency.setValueAtTime(bf * 0.78, t + d);
      osc.frequency.exponentialRampToValueAtTime(bf * 1.65, t + d + 0.065);
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.linearRampToValueAtTime(0.22, t + d + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.075);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t + d); osc.stop(t + d + 0.08);
    }
  }

  // 碗沿敲鸡蛋：脆壳咔嗒磕裂 + 掰壳蛋黄滑落噗通 + 打蛋器搅打
  function eggTap(stage = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.94 + Math.random() * 0.12;
    // 陶瓷碗沿清脆敲击瞬态 + 空心蛋壳脆裂
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime((1480 - stage * 180) * j, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.032);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.42, t + 0.0012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.042);

    const crackHits = stage >= 2 ? 3 : 1;
    for (let i = 0; i < crackHits; i++) {
      noiseBurst(whiteBuf, { delay: i * 0.014, dur: 0.015, type: 'bandpass', freq: (3600 + i * 650) * j, freqEnd: 1650, q: 3.1, gain: 0.44 - i * 0.08, attack: 0.0004, pan });
    }
    vibe(10);
  }

  function eggSplitDrop(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 1. 蛋壳两半清脆掰裂声
    for (let i = 0; i < 3; i++) {
      noiseBurst(whiteBuf, { delay: i * 0.018, dur: 0.016, type: 'bandpass', freq: 3800 + Math.random() * 1800, freqEnd: 1700, q: 2.8, gain: 0.40, attack: 0.0005, pan: pan + (i - 1) * 0.15 });
    }
    // 2. 饱满蛋黄与清亮蛋清「噗通」滑进碗里的温润水润音
    const d = 0.095;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, t + d);
    osc.frequency.exponentialRampToValueAtTime(440, t + d + 0.06);
    osc.frequency.exponentialRampToValueAtTime(175, t + d + 0.13);
    g.gain.setValueAtTime(0.0001, t + d);
    g.gain.linearRampToValueAtTime(0.36, t + d + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.14);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t + d); osc.stop(t + d + 0.15);
    noiseBurst(pinkBuf, { delay: d, dur: 0.09, type: 'bandpass', freq: 720, freqEnd: 380, q: 1.4, gain: 0.28, attack: 0.008, pan });
    vibe(12);
  }

  // 筷子在粗陶碗里快速搅打蛋液：双竹筷轻敲瓷壁「哒哒哒」+ 粘滑生蛋液湿润甩动「哗啦噗叽」+ 后期绵密泡沫细嘶！
  let lastWhiskT = 0;
  let whiskBeatIdx = 0;
  function eggWhisk(spd = 10, pan = 0, mixProg = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    // 越快搅打，筷子敲瓷碗频率越密集（58ms ~ 95ms）
    const minGap = Math.max(54, 96 - Math.min(40, spd * 1.4));
    if (now - lastWhiskT < minGap) return;
    lastWhiskT = now;
    whiskBeatIdx++;

    const t = c.currentTime;
    const iv = Math.min(1.25, 0.52 + spd * 0.032);
    const mp = Math.max(0, Math.min(1, mixProg));
    const j = 0.90 + Math.random() * 0.20;
    const dest = outNode(pan);

    // 1. 标志性双筷尖敲刮瓷盘底与瓷壁的清脆温润「哒-哒」声（非金属正弦，带粗陶腔体泛音！）
    const hits = (spd > 9 && whiskBeatIdx % 2 === 0) ? [0, 0.024] : [0];
    hits.forEach((d, hi) => {
      const fBase = (hi === 0 ? 1560 : 2180) * (0.92 + Math.random() * 0.16);
      // 粗陶釉面微共鸣体
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(fBase, t + d);
      osc.frequency.exponentialRampToValueAtTime(fBase * 0.78, t + d + 0.022);
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.linearRampToValueAtTime((hi === 0 ? 0.16 : 0.11) * iv, t + d + 0.0008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.026);
      osc.connect(g); g.connect(dest); osc.start(t + d); osc.stop(t + d + 0.032);
      // 竹筷木质轻磕瞬态
      noiseBurst(whiteBuf, {
        delay: d, dur: 0.009, type: 'bandpass',
        freq: (3100 + hi * 750) * j, freqEnd: 1700, q: 3.4,
        gain: (hi === 0 ? 0.34 : 0.22) * iv, attack: 0.0003, pan,
      });
    });

    // 2. 粘滑生蛋液被筷子甩起拍打盘壁的湿润「哗啦噗叽」液体声（随打散进度逐渐变轻盈绵密！）
    const sloshFreq = (680 + mp * 440) * j;
    noiseBurst(pinkBuf, {
      dur: 0.072, type: 'bandpass',
      freq: sloshFreq, freqEnd: sloshFreq * 1.48, q: 1.8,
      gain: (0.34 - mp * 0.06) * iv, attack: 0.006, pan,
    });
    // 早期蛋白黏液拉扯湿润微「噗叽」气泡音
    if (Math.random() < (0.58 - mp * 0.22)) {
      const bo = c.createOscillator(), bg = c.createGain();
      bo.type = 'sine';
      const bf = 310 + Math.random() * 240;
      bo.frequency.setValueAtTime(bf, t + 0.008);
      bo.frequency.exponentialRampToValueAtTime(bf * 2.1, t + 0.030);
      bg.gain.setValueAtTime(0.0001, t + 0.008);
      bg.gain.linearRampToValueAtTime(0.08 * iv, t + 0.014);
      bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.034);
      bo.connect(bg); bg.connect(dest); bo.start(t + 0.008); bo.stop(t + 0.038);
    }

    // 3. 中后期打起绵密金黄蛋液细泡后的轻盈「嚓哗哗」发泡空气感
    if (mp > 0.35) {
      noiseBurst(whiteBuf, {
        delay: 0.005, dur: 0.055, type: 'highpass',
        freq: 3500 * j, q: 1.0,
        gain: 0.14 * mp * iv, attack: 0.008, pan,
      });
    }
    vibe(3);
  }

  // 捏碎干果壳：4 种干果截然不同的物理声学模型（纸皮核桃木壳连脆 / 开心果瓷质高音清脆 / 夏威夷果厚壳重炮爆裂 / 糖炒板栗柔韧革壳撕噗）
  let lastStrainT = 0;
  function nutStrain(kind = 'walnut', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const now = performance.now();
    if (now - lastStrainT < 82) return;
    lastStrainT = now;
    const j = 0.90 + Math.random() * 0.20;
    if (kind === 'pistachio') {
      // 开心果：薄瓷硬壳高频细微「咔哒-叮」预裂
      noiseBurst(whiteBuf, { dur: 0.011, type: 'bandpass', freq: 4400 * j, freqEnd: 2900, q: 5.5, gain: 0.24, attack: 0.0004, pan });
    } else if (kind === 'macadamia') {
      // 夏威夷果：超硬厚壳承压低频「咯吱—闷响」
      noiseBurst(pinkBuf,  { dur: 0.028, type: 'bandpass', freq: 620 * j, freqEnd: 380, q: 3.4, gain: 0.34, attack: 0.002, pan });
      noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 2100 * j, q: 4.0, gain: 0.20, attack: 0.001, pan });
    } else if (kind === 'chestnut') {
      // 糖炒板栗：韧性纤维革壳揉捏「沙嚓—噗」摩擦声
      noiseBurst(pinkBuf,  { dur: 0.036, type: 'bandpass', freq: 1180 * j, freqEnd: 740, q: 1.6, gain: 0.28, attack: 0.004, pan });
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 2450 * j, q: 1.8, gain: 0.14, attack: 0.003, pan });
    } else {
      // 纸皮核桃：干木皱壳多点细微「咯吱咯吱」木纹挤压声
      noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 1750 * j, freqEnd: 1120, q: 3.4, gain: 0.28, attack: 0.0008, pan });
      noiseBurst(pinkBuf,  { dur: 0.024, type: 'bandpass', freq: 860 * j, q: 2.6, gain: 0.20, attack: 0.001, pan });
    }
  }

  function nutCrack(kind = 'walnut', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.16;

    if (kind === 'pistachio') {
      // 1. 开口开心果：薄如瓷片的高音清脆「啪叮!」单发利落脆弹 + 轻薄半壳清亮跳盘
      [2550 * j, 4750 * j].forEach((f, idx) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.88, t + 0.026);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.30 : 0.20, t + 0.0006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.044);
      });
      noiseBurst(whiteBuf, { dur: 0.012, type: 'highpass', freq: 3800 * j, q: 1.8, gain: 0.64, attack: 0.0002, pan });
      for (let i = 0; i < 2; i++) {
        scheduleSfx(() => {
          noiseBurst(whiteBuf, { dur: 0.009, type: 'bandpass', freq: 4400 + Math.random() * 1400, q: 4.5, gain: 0.24, attack: 0.0003, pan: pan + (i === 0 ? -0.3 : 0.3) });
        }, 72 + i * 48);
      }
      vibe(11);
      return;
    }

    if (kind === 'macadamia') {
      // 2. 夏威夷果：极厚实高密度球壳蓄能骤爆「嘣咔!!」低沉重炮爆裂 + 厚重双半壳砸盘闷响
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(210 * j, t);
      osc.frequency.exponentialRampToValueAtTime(58, t + 0.075);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.82, t + 0.001);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.105);
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 3450 * j, freqEnd: 1150, q: 1.5, gain: 0.86, attack: 0.0002, pan });
      noiseBurst(pinkBuf,  { delay: 0.004, dur: 0.048, type: 'lowpass', freq: 920 * j, q: 1.2, gain: 0.68, attack: 0.0005, pan });
      // 厚壳重砸实木盘「咚-嗒」
      for (let i = 0; i < 2; i++) {
        scheduleSfx(() => {
          noiseBurst(pinkBuf, { dur: 0.024, type: 'bandpass', freq: 720 + i * 260, q: 2.2, gain: 0.34, attack: 0.0008, pan: pan + (i === 0 ? -0.35 : 0.35) });
        }, 115 + i * 65);
      }
      vibe(26);
      return;
    }

    if (kind === 'chestnut') {
      // 3. 糖炒板栗：韧性烤焦革质壳「嘶噗—咔」纤维撕开 + 中空暖壳柔噗声（无瓷片叮声！）
      noiseBurst(pinkBuf,  { dur: 0.048, type: 'bandpass', freq: 1450 * j, freqEnd: 580, q: 1.2, gain: 0.58, attack: 0.002, pan });
      noiseBurst(whiteBuf, { delay: 0.006, dur: 0.034, type: 'bandpass', freq: 2350 * j, freqEnd: 1200, q: 1.4, gain: 0.42, attack: 0.002, pan });
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360 * j, t + 0.004);
      osc.frequency.exponentialRampToValueAtTime(165, t + 0.052);
      g.gain.setValueAtTime(0.0001, t + 0.004);
      g.gain.linearRampToValueAtTime(0.42, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.068);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t + 0.004); osc.stop(t + 0.075);
      vibe(13);
      return;
    }

    // 4. 纸皮核桃（walnut）：标志性空腔干木皱壳连环「咔啦咔嚓—嘎嘣!」+ 多片木壳滚动碰撞
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(310 * j, t);
    osc.frequency.exponentialRampToValueAtTime(112, t + 0.046);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.56, t + 0.0012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.058);
    osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.065);
    [0, 0.011, 0.025, 0.042].forEach((d, idx) => {
      noiseBurst(whiteBuf, {
        delay: d, dur: 0.017, type: 'bandpass',
        freq: (2750 - idx * 340) * j, freqEnd: 920, q: 2.3,
        gain: 0.72 - idx * 0.14, attack: 0.0003, pan: Math.max(-0.85, Math.min(0.85, pan + (idx - 1.5) * 0.16)),
      });
    });
    for (let i = 0; i < 4; i++) {
      scheduleSfx(() => {
        noiseBurst(whiteBuf, { dur: 0.012, type: 'bandpass', freq: 1850 + Math.random() * 950, q: 2.6, gain: 0.24, attack: 0.0005, pan: pan + (Math.random() - 0.5) * 0.55 });
      }, 90 + i * 46);
    }
    vibe(19);
  }

  function nutKernelPop(pan = 0) {
    pop(1.05, pan, false);
  }

  // 清脆立体摇铃：真实多谐波金属 / 硼硅玻璃风铃 / 拨浪鼓物理模态合成
  function bellRing(kind = 'glass', energy = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const e = Math.max(0.25, Math.min(1.4, energy));
    const dest = outNode(pan);

    if (kind === 'nutshell') {
      // 天然果壳摇铃（9 款干果壳/猴面包果壳/非洲果壳串联碰撞）：空腔木质连串「咔哒哒咕噜—」治愈雨声瀑布感！
      const count = Math.min(11, Math.max(5, Math.round(5 + e * 5)));
      for (let i = 0; i < count; i++) {
        const d = i * (0.016 + Math.random() * 0.024) + Math.random() * 0.015;
        const pPan = Math.max(-0.8, Math.min(0.8, pan + (Math.random() - 0.5) * 0.65));
        const destI = outNode(pPan);
        // 每颗中空干果壳独特的空腔木质共鸣频率（780Hz ~ 2250Hz 错落分布）
        const f1 = 760 + Math.random() * 1180;
        const f2 = f1 * (1.58 + Math.random() * 0.34);
        const vol = (0.14 + Math.random() * 0.12) * e * (1 - i * 0.045);
        [f1, f2].forEach((ff, hi) => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = hi === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(ff * 1.08, t + d);
          osc.frequency.exponentialRampToValueAtTime(ff * 0.94, t + d + 0.036);
          g.gain.setValueAtTime(0.0001, t + d);
          g.gain.linearRampToValueAtTime(hi === 0 ? vol : vol * 0.45, t + d + 0.0012);
          g.gain.exponentialRampToValueAtTime(0.0001, t + d + (hi === 0 ? 0.048 : 0.030));
          osc.connect(g); g.connect(destI);
          osc.start(t + d); osc.stop(t + d + 0.056);
        });
        // 干硬果壳外壁轻磕木质瞬态
        noiseBurst(whiteBuf, {
          delay: d, dur: 0.009, type: 'bandpass',
          freq: 2100 + Math.random() * 1450, q: 3.2,
          gain: vol * 1.45, attack: 0.0003, pan: pPan,
        });
      }
      vibe(7);
      return;
    }

    if (kind === 'seashell') {
      // 天然贝壳风铃（珍珠母贝片 + 扇贝）：海风轻拂下薄脆珠贝「叮嗒叮铃—」清冽细碎瓷玉碰撞声！
      const count = Math.min(10, Math.max(5, Math.round(5 + e * 4.5)));
      for (let i = 0; i < count; i++) {
        const d = i * (0.022 + Math.random() * 0.032);
        const pPan = Math.max(-0.8, Math.min(0.8, pan + (Math.random() - 0.5) * 0.72));
        const destI = outNode(pPan);
        const f = 2750 + Math.random() * 3100;
        const vol = (0.11 + Math.random() * 0.08) * e * (1 - i * 0.05);
        // 轻薄珍珠母贝片高频瓷玉泛音（短促清透不刺耳）
        [1, 1.86].forEach((mul, hi) => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f * mul, t + d);
          g.gain.setValueAtTime(0.0001, t + d);
          g.gain.linearRampToValueAtTime(hi === 0 ? vol : vol * 0.35, t + d + 0.001);
          g.gain.exponentialRampToValueAtTime(0.0001, t + d + (hi === 0 ? 0.14 : 0.07));
          osc.connect(g); g.connect(destI);
          osc.start(t + d); osc.stop(t + d + 0.16);
        });
        noiseBurst(whiteBuf, {
          delay: d, dur: 0.008, type: 'highpass',
          freq: 4600, q: 1.8, gain: vol * 0.9, attack: 0.0003, pan: pPan,
        });
      }
      vibe(5);
      return;
    }

    if (kind === 'rattle') {
      // 传统木柄拨浪鼓：双面皮鼓清脆「咚嗒!」+ 滚珠弹打
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      const bf = 260 + Math.random() * 35;
      osc.frequency.setValueAtTime(bf * 1.45, t);
      osc.frequency.exponentialRampToValueAtTime(bf, t + 0.045);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.45 * e, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      osc.connect(g); g.connect(dest); osc.start(t); osc.stop(t + 0.14);
      noiseBurst(whiteBuf, { dur: 0.014, type: 'bandpass', freq: 2400, q: 2.2, gain: 0.34 * e, attack: 0.0005, pan });
      vibe(8);
      return;
    }

    if (kind === 'sleigh') {
      // 圣诞串铃：多颗高频银色小铜珠清脆摇响「叮铃铃铃」
      for (let i = 0; i < 4; i++) {
        const d = i * (0.016 + Math.random() * 0.018);
        const f = 2650 + Math.random() * 2400;
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(f, t + d);
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.linearRampToValueAtTime(0.14 * e, t + d + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.28 + Math.random() * 0.16);
        osc.connect(g); g.connect(outNode(Math.max(-0.75, Math.min(0.75, pan + (Math.random() - 0.5) * 0.35))));
        osc.start(t + d); osc.stop(t + d + 0.48);
      }
      noiseBurst(whiteBuf, { dur: 0.045, type: 'highpass', freq: 5200, q: 1.2, gain: 0.16 * e, attack: 0.002, pan });
      return;
    }

    // 真实钟铃非整数倍泛音阵列（玻璃风铃 / 复古黄铜手铃 / 招财金铃铛）
    const presets = {
      glass: { base: 1480, ratios: [1, 2.756, 5.404], gains: [0.24, 0.13, 0.06], decay: 1.45 },
      brass: { base: 880,  ratios: [1, 2.0, 2.98, 4.16], gains: [0.26, 0.16, 0.10, 0.05], decay: 1.25 },
      gold:  { base: 1960, ratios: [1, 2.38, 3.85], gains: [0.22, 0.12, 0.05], decay: 0.95 },
    };
    const p = presets[kind] || presets.glass;
    const detune = 0.985 + Math.random() * 0.03;

    p.ratios.forEach((r, i) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.base * r * detune, t);
      const dur = p.decay / (1 + i * 0.55);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(p.gains[i] * e, t + 0.0025);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(dest);
      osc.start(t); osc.stop(t + dur + 0.04);
    });
    // 铃舌轻碰瞬态清脆音
    noiseBurst(whiteBuf, { dur: 0.010, type: 'bandpass', freq: p.base * 2.8, q: 4.0, gain: 0.22 * e, attack: 0.0004, pan });
    vibe(6);
  }

  // 14c. 掰粉笔 & 掰树枝 物理 ASMR 拟音（弯曲纤维吱嘎 + 干脆折断爆响 + 落地弹跳声）
  function stickBend(kind = 'chalk', tension = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.90 + Math.random() * 0.20;
    const t = Math.max(0.1, Math.min(1, tension));
    if (kind === 'twig' || kind === 'bamboo') {
      // 干枯木纤维受力拉扯细微「吱嘎—咔」预裂声
      noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: (1450 + t * 1800) * j, q: 4.5, gain: 0.12 + t * 0.16, attack: 0.001, pan });
      noiseBurst(pinkBuf, { dur: 0.026, type: 'bandpass', freq: (520 + t * 340) * j, q: 2.8, gain: 0.14 * t, attack: 0.002, pan });
    } else {
      // 干粉笔微粉摩擦 + 内部微裂纹轻响
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: (3200 + t * 1200) * j, q: 3.2, gain: 0.08 + t * 0.10, attack: 0.002, pan });
    }
  }

  function stickSnap(kind = 'chalk', scale = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.88 + Math.random() * 0.24;
    const sc = Math.max(0.55, Math.min(1.25, scale));
    const pitchLift = 1 / Math.pow(sc, 0.42); // 越短的粉笔/树枝，掰断音调越清脆高亢！

    if (kind === 'twig') {
      // 干枯松枝：短促脆烈木纤维崩断「咔嚓啪!」+ 碎裂次级木丝拉断声
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 2450 * pitchLift * j, freqEnd: 920, q: 1.8, gain: 0.72, attack: 0.0003, pan });
      noiseBurst(pinkBuf,  { dur: 0.036, type: 'bandpass', freq: 720 * pitchLift * j, freqEnd: 280, q: 1.5, gain: 0.62, attack: 0.0004, pan });
      // 木丝残裂微噼啪 2~3 声
      for (let i = 0; i < 3; i++) {
        const d = 0.012 + i * (0.010 + Math.random() * 0.011);
        noiseBurst(whiteBuf, { delay: d, dur: 0.011, type: 'bandpass', freq: (2800 + Math.random() * 1900) * pitchLift, q: 3.2, gain: 0.28 / (i + 1), attack: 0.0004, pan: Math.max(-0.8, Math.min(0.8, pan + (Math.random() - 0.5) * 0.35)) });
      }
      vibe(18);
    } else if (kind === 'bamboo') {
      // 干脆枯竹：标志性中空竹管「啪咚!」清冽共鸣脆爆！
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle';
      const bf = 690 * pitchLift * j;
      osc.frequency.setValueAtTime(bf * 1.28, t);
      osc.frequency.exponentialRampToValueAtTime(bf, t + 0.055);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.32, t + 0.0015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.10);
      noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 3400 * pitchLift * j, freqEnd: 1500, q: 2.2, gain: 0.68, attack: 0.0003, pan });
      vibe(16);
    } else {
      // 干脆白/彩粉笔：高脆度石膏瓷质「咔嗒!」利落折断 + 细微粉尘沙雾 + 半截落桌轻磕！
      [1820 * pitchLift * j, 3380 * pitchLift * j].forEach((f, idx) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.84, t + 0.028);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.26 : 0.16, t + 0.0008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
        osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.042);
      });
      noiseBurst(whiteBuf, { dur: 0.016, type: 'bandpass', freq: 4100 * pitchLift * j, freqEnd: 1950, q: 2.4, gain: 0.66, attack: 0.0003, pan });
      // 细腻粉笔灰轻扬沙沙声
      noiseBurst(pinkBuf,  { delay: 0.008, dur: 0.065, type: 'highpass', freq: 3600, q: 0.9, gain: 0.14, attack: 0.006, pan });
      // 断笔轻落木台微磕声
      noiseBurst(whiteBuf, { delay: 0.11, dur: 0.012, type: 'bandpass', freq: 2600 * pitchLift, q: 3.4, gain: 0.18, attack: 0.0005, pan: pan * 0.6 });
      vibe(14);
    }
  }

  // 14d. 古法研磨工坊 ASMR 拟音（陶瓷研磨盘擦山药 / 手摇咖啡磨咔嚓磨豆 / 粗陶擂钵磨黑芝麻与抹茶）
  function grindStroke(grinder = 'plate', item = 'yam', speed = 1, progress = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const j = 0.88 + Math.random() * 0.24;
    const sp = Math.max(0.45, Math.min(1.8, speed));
    const fine = Math.max(0, Math.min(1, progress)); // 越细腻颗粒爆裂越少、顺滑沙沙越多

    if (grinder === 'mill') {
      // 复古黄铜手摇磨豆机：金属钢磨盘棘轮摩擦 + 烘焙咖啡豆/坚果「咔嘣咔嚓」碎豆连响！
      noiseBurst(pinkBuf, { dur: 0.055, type: 'bandpass', freq: 460 * j, freqEnd: 320, q: 1.8, gain: 0.24 * Math.min(1.2, sp), attack: 0.004, pan });
      if (item === 'coffee' || item === 'sesame') {
        const crunches = Math.random() < (0.82 - fine * 0.42) ? (item === 'coffee' ? 2 : 3) : 1;
        for (let i = 0; i < crunches; i++) {
          const d = i * (0.014 + Math.random() * 0.016);
          const f = (item === 'coffee' ? 2150 : 3200) * (0.85 + Math.random() * 0.35);
          noiseBurst(whiteBuf, { delay: d, dur: 0.014, type: 'bandpass', freq: f, freqEnd: f * 0.52, q: 2.6, gain: (0.34 - fine * 0.14) * Math.min(1.2, sp), attack: 0.0004, pan: Math.max(-0.8, Math.min(0.8, pan + (Math.random() - 0.5) * 0.25)) });
        }
      } else if (item === 'yam') {
        // 湿润粘滑山药过磨盘：湿沙柔滑挤压声
        noiseBurst(pinkBuf, { dur: 0.068, type: 'bandpass', freq: 980 * j, freqEnd: 620, q: 1.5, gain: 0.28, attack: 0.006, pan });
      } else {
        // 宇治干茶叶：极轻脆干叶沙沙揉碎
        noiseBurst(whiteBuf, { dur: 0.048, type: 'bandpass', freq: 3800 * j, freqEnd: 2200, q: 1.4, gain: 0.22, attack: 0.003, pan });
      }
      vibe(item === 'coffee' && fine < 0.7 ? 7 : 4);
    } else if (grinder === 'mortar') {
      // 粗陶擂钵+花椒木杵：厚重陶瓷棱纹低频共鸣「咕噜沙沙」+ 颗粒压碎脆响！
      noiseBurst(pinkBuf, { dur: 0.075, type: 'bandpass', freq: (360 + sp * 140) * j, freqEnd: 280, q: 2.2, gain: 0.34 * Math.min(1.2, sp), attack: 0.006, pan });
      if (item === 'yam') {
        // 湿滑山药泥在粗陶沟壑中搅拌「噗叽沙沙」粘稠拉丝音
        noiseBurst(pinkBuf, { dur: 0.070, type: 'bandpass', freq: 1120 * j, freqEnd: 680, q: 2.4, gain: 0.28, attack: 0.006, pan });
        if (Math.random() < 0.45) squish(0.55, pan);
      } else {
        const popFreq = item === 'coffee' ? 1950 : item === 'sesame' ? 2850 : 3650;
        noiseBurst(whiteBuf, { dur: 0.036, type: 'bandpass', freq: popFreq * j, freqEnd: popFreq * 0.6, q: 2.0, gain: (0.28 - fine * 0.12) * Math.min(1.2, sp), attack: 0.002, pan });
      }
      vibe(5);
    } else {
      // 日式陶瓷齿研磨盘：标志性瓷齿来回擦磨声！
      if (item === 'yam') {
        // 鲜山药擦陶瓷齿：极其上头的「嚓——沙噗」脆嫩纤维擦断 + 黏液滋润声！
        noiseBurst(whiteBuf, { dur: 0.056, type: 'bandpass', freq: (2150 + sp * 650) * j, freqEnd: 1350, q: 2.1, gain: 0.32 * Math.min(1.25, sp), attack: 0.003, pan });
        noiseBurst(pinkBuf,  { delay: 0.008, dur: 0.068, type: 'bandpass', freq: (760 + fine * 320) * j, freqEnd: 1180, q: 2.5, gain: 0.28 * Math.min(1.2, sp), attack: 0.006, pan });
      } else if (item === 'coffee') {
        noiseBurst(whiteBuf, { dur: 0.044, type: 'bandpass', freq: 2600 * j, freqEnd: 1200, q: 2.3, gain: 0.34, attack: 0.001, pan });
        noiseBurst(pinkBuf,  { dur: 0.050, type: 'bandpass', freq: 680 * j, q: 1.8, gain: 0.22, attack: 0.003, pan });
      } else {
        noiseBurst(whiteBuf, { dur: 0.048, type: 'bandpass', freq: (3100 + sp * 500) * j, freqEnd: 1850, q: 1.9, gain: 0.26, attack: 0.002, pan });
        noiseBurst(pinkBuf,  { dur: 0.052, type: 'bandpass', freq: 920 * j, q: 1.6, gain: 0.18, attack: 0.004, pan });
      }
      vibe(4);
    }
  }

  // 14e. 划火柴 & 香薰蜡烛（竹片/木片烛芯噼啪火星助眠 ASMR 声学引擎）
  let candleLoopNode = null;
  let candleCrackleTimer = null;
  let candleWickMode = 'bamboo';

  function matchStrike(pan = -0.25) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.92 + Math.random() * 0.16;
    // 1. 火柴头划过红磷粗砂纸的干脆颗粒摩擦「嚓——！」
    noiseBurst(whiteBuf, { dur: 0.095, type: 'bandpass', freq: 2400 * j, freqEnd: 4200 * j, q: 1.5, gain: 0.56, attack: 0.008, pan });
    noiseBurst(pinkBuf,  { dur: 0.085, type: 'bandpass', freq: 950 * j, freqEnd: 1650 * j, q: 1.8, gain: 0.34, attack: 0.006, pan });
    // 2. 硫磺火柴头轰然起火的经典「呼噗—滋滋！」爆燃起焰声
    noiseBurst(pinkBuf,  { delay: 0.075, dur: 0.24, type: 'bandpass', freq: 520 * j, freqEnd: 1450 * j, q: 0.95, gain: 0.62, attack: 0.012, pan: pan * 0.6 });
    noiseBurst(whiteBuf, { delay: 0.082, dur: 0.32, type: 'highpass', freq: 3800 * j, q: 0.9, gain: 0.32, attack: 0.016, pan: pan * 0.6 });
    // 几颗细微起火硫磺火星噼啪
    for (let i = 0; i < 4; i++) {
      const d = 0.11 + i * 0.045 + Math.random() * 0.025;
      noiseBurst(whiteBuf, { delay: d, dur: 0.009, type: 'bandpass', freq: 4400 + Math.random() * 2400, q: 3.4, gain: 0.22, attack: 0.0004, pan: pan * 0.5 });
    }
    vibe(14);
  }

  function candleSpark(wickType = 'bamboo', pan = 0, intensity = 1) {
    const c = ensure(); if (!c || muted) return;
    const iv = Math.max(0.25, Math.min(1.4, intensity));
    const j = 0.88 + Math.random() * 0.24;
    if (wickType === 'cotton') {
      // 双棉芯：极轻柔的蜡油微滋与暖风轻拂
      noiseBurst(whiteBuf, { dur: 0.016, type: 'highpass', freq: 5200 * j, q: 1.0, gain: 0.07 * iv, attack: 0.002, pan });
      return;
    }
    if (wickType === 'crosswood') {
      // 十字厚木芯：浑厚低沉的木纤维「噼啪-咔」爆裂火星（像迷你暖炉！）
      noiseBurst(whiteBuf, { dur: 0.012, type: 'bandpass', freq: 2950 * j, freqEnd: 1250, q: 2.6, gain: 0.44 * iv, attack: 0.0003, pan });
      noiseBurst(pinkBuf,  { dur: 0.022, type: 'bandpass', freq: 760 * j, q: 2.2, gain: 0.28 * iv, attack: 0.0006, pan });
      if (Math.random() < 0.45) {
        noiseBurst(whiteBuf, { delay: 0.016 + Math.random() * 0.018, dur: 0.009, type: 'bandpass', freq: 3800 * j, q: 3.2, gain: 0.26 * iv, attack: 0.0003, pan });
      }
      return;
    }
    // 竹片芯 / 卷曲雪松竹片芯（bamboo / cedar）：标志性高频清脆细密「噼里啪啦」竹纤维爆星声！
    const baseF = wickType === 'cedar' ? 4600 : 3950;
    const n = Math.random() < 0.55 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const d = i * (0.013 + Math.random() * 0.022);
      const pf = (baseF + (Math.random() - 0.5) * 1800) * j;
      noiseBurst(whiteBuf, {
        delay: d, dur: 0.008 + Math.random() * 0.006, type: 'bandpass',
        freq: pf, freqEnd: pf * 0.52, q: 3.1,
        gain: (0.36 - i * 0.09) * iv, attack: 0.00025,
        pan: Math.max(-0.75, Math.min(0.75, pan + (Math.random() - 0.5) * 0.25)),
      });
    }
    if (Math.random() < 0.40) {
      noiseBurst(pinkBuf, { dur: 0.018, type: 'bandpass', freq: 1120 * j, q: 2.4, gain: 0.16 * iv, attack: 0.0005, pan });
    }
  }

  function candleLight(wickType = 'bamboo', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 柔暖引燃烛芯「噗—呼」+ 立刻响起第一串治愈竹片噼啪声！
    noiseBurst(pinkBuf, { dur: 0.18, type: 'bandpass', freq: 420, freqEnd: 980, q: 1.0, gain: 0.42, attack: 0.015, pan });
    if (wickType !== 'cotton') {
      scheduleSfx(() => candleSpark(wickType, pan, 1.05), 110);
      scheduleSfx(() => candleSpark(wickType, pan * 0.5, 0.8), 240);
    }
    vibe(9);
  }

  function candleBlow(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    // 温柔吹灭烛火的轻柔气息「呼——」+ 烛芯余烬微「滋」
    noiseBurst(pinkBuf,  { dur: 0.34, type: 'bandpass', freq: 920, freqEnd: 340, q: 1.1, gain: 0.46, attack: 0.025, pan });
    noiseBurst(whiteBuf, { delay: 0.16, dur: 0.14, type: 'highpass', freq: 4200, q: 0.9, gain: 0.14, attack: 0.01, pan });
    vibe(6);
  }

  function scheduleCandleCrackle() {
    candleCrackleTimer = null;
    if (!candleLoopNode || !ctx || muted || bgSuspended || (typeof document !== 'undefined' && document.hidden) || !isCtxRunning(ctx)) return;
    const wt = candleWickMode;
    // 不同烛芯截然不同的助眠噼啪密度与音色！
    let nextMs = 340;
    if (wt === 'bamboo') {
      candleSpark('bamboo', (Math.random() - 0.5) * 0.35, 0.55 + Math.random() * 0.55);
      nextMs = 115 + Math.random() * 290;
    } else if (wt === 'cedar') {
      candleSpark('cedar', (Math.random() - 0.5) * 0.35, 0.48 + Math.random() * 0.50);
      nextMs = 140 + Math.random() * 320;
    } else if (wt === 'crosswood') {
      candleSpark('crosswood', (Math.random() - 0.5) * 0.30, 0.60 + Math.random() * 0.58);
      nextMs = 210 + Math.random() * 440;
    } else {
      if (Math.random() < 0.25) candleSpark('cotton', 0, 0.45);
      nextMs = 680 + Math.random() * 820;
    }
    candleCrackleTimer = setTimeout(scheduleCandleCrackle, nextMs);
  }

  function candleLoopStart(wickType = 'bamboo') {
    candleActive = { wickType };
    candleWickMode = wickType;
    const c = ensure(); if (!c) return;
    if (candleLoopNode) {
      candleLoopUpdate(wickType);
      return;
    }
    // 温暖极细微的蜡烛助眠暖底噪（低频暖流 + 极微弱细蜡油燃烧声，绝不吵耳！）
    const src = c.createBufferSource();
    src.buffer = pinkBuf;
    src.loop = true;
    const flt = c.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = wickType === 'crosswood' ? 320 : (wickType === 'cotton' ? 240 : 420);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, c.currentTime);
    const tgt = wickType === 'cotton' ? 0.045 : 0.075;
    g.gain.linearRampToValueAtTime(tgt, c.currentTime + 0.55);
    src.connect(flt); flt.connect(g); g.connect(outNode(0));
    src.start();
    candleLoopNode = { src, flt, g };
    clearTimeout(candleCrackleTimer); candleCrackleTimer = null;
    if (isCtxRunning(c) && !muted && !bgSuspended) {
      candleCrackleTimer = setTimeout(scheduleCandleCrackle, 180);
    }
  }

  function candleLoopUpdate(wickType = 'bamboo') {
    candleWickMode = wickType;
    if (candleActive) candleActive = { wickType };
    if (!candleLoopNode || !ctx || !isCtxRunning(ctx)) return;
    const t = ctx.currentTime;
    candleLoopNode.flt.frequency.setTargetAtTime(wickType === 'crosswood' ? 320 : (wickType === 'cotton' ? 240 : 420), t, 0.15);
    candleLoopNode.g.gain.setTargetAtTime(wickType === 'cotton' ? 0.045 : 0.075, t, 0.15);
  }

  function candleLoopStop() {
    candleActive = null;
    clearTimeout(candleCrackleTimer);
    candleCrackleTimer = null;
    if (!candleLoopNode) return;
    const node = candleLoopNode;
    candleLoopNode = null;
    const cleanup = () => teardownNodes([node.src], [node.src, node.flt, node.g]);
    if (!ctx || !isCtxRunning(ctx)) { cleanup(); return; }
    try {
      holdParam(node.g.gain, ctx.currentTime);
      node.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
    } catch (_) {}
    setTimeout(cleanup, 260);
  }

  // 14e. 治愈调色盘专属拟真 ASMR（水彩瓷盘沾水刷声 / 奶油油画膏刮刀抹声 / 矿石干粉研磨沙沙声！）
  function paletteDip(medium = 'watercolor', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.94 + Math.random() * 0.12;
    if (medium === 'watercolor') {
      // 白瓷调色盘轻脆敲击 + 饱满水珠 "啵咚" 浸润声
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540 * j, t);
      osc.frequency.exponentialRampToValueAtTime(1060 * j, t + 0.055);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.11);
      // 极轻白瓷清音
      const cl = c.createOscillator(), cg = c.createGain();
      cl.type = 'sine'; cl.frequency.setValueAtTime(2420 * j, t);
      cg.gain.setValueAtTime(0.0001, t); cg.gain.linearRampToValueAtTime(0.08, t + 0.001); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
      cl.connect(cg); cg.connect(outNode(pan)); cl.start(t); cl.stop(t + 0.075);
      noiseBurst(pinkBuf, { delay: 0.008, dur: 0.065, type: 'bandpass', freq: 1450 * j, freqEnd: 820, q: 1.8, gain: 0.16, attack: 0.004, pan });
      vibe(8);
    } else if (medium === 'paste') {
      // 厚实奶油油画膏挤出 "噗叽—滋" 绵密膏体声
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165 * j, t);
      osc.frequency.exponentialRampToValueAtTime(340 * j, t + 0.06);
      osc.frequency.exponentialRampToValueAtTime(110 * j, t + 0.13);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.22, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(g); g.connect(outNode(pan)); osc.start(t); osc.stop(t + 0.15);
      noiseBurst(pinkBuf, { dur: 0.11, type: 'bandpass', freq: 720 * j, freqEnd: 1180, q: 1.6, gain: 0.24, attack: 0.012, pan });
      vibe(12);
    } else {
      // 矿石干色粉落盘轻扑 "噗沙—" + 石板轻触声
      noiseBurst(whiteBuf, { dur: 0.095, type: 'bandpass', freq: 3400 * j, freqEnd: 1850, q: 1.1, gain: 0.22, attack: 0.006, pan });
      noiseBurst(pinkBuf, { dur: 0.075, type: 'lowpass', freq: 950, q: 0.8, gain: 0.16, attack: 0.005, pan });
      vibe(9);
    }
  }

  function paletteMix(medium = 'watercolor', speed = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const spd = Math.max(0.4, Math.min(2.2, speed));
    const j = 0.92 + Math.random() * 0.16;
    if (medium === 'watercolor') {
      // 貂毛水彩笔在湿润白瓷盘里画圈晕染：柔和湿润水刷 "哗沙—涮涮"
      noiseBurst(pinkBuf, { dur: 0.09, type: 'bandpass', freq: (1180 + spd * 420) * j, freqEnd: 780 * j, q: 2.1, gain: 0.14 + spd * 0.06, attack: 0.008, pan });
      if (Math.random() < 0.35) {
        const t = c.currentTime;
        const bo = c.createOscillator(), bg = c.createGain();
        bo.type = 'sine';
        bo.frequency.setValueAtTime((680 + Math.random() * 340) * j, t);
        bo.frequency.exponentialRampToValueAtTime((1120 + Math.random() * 320) * j, t + 0.036);
        bg.gain.setValueAtTime(0.0001, t);
        bg.gain.linearRampToValueAtTime(0.065, t + 0.004);
        bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
        bo.connect(bg); bg.connect(outNode(pan)); bo.start(t); bo.stop(t + 0.05);
      }
    } else if (medium === 'paste') {
      // 不锈钢油画刮刀涂抹折叠奶油膏体：超解压厚实丝滑 "刮噗—滋抹" + 微金属刀片摩擦泛音！
      noiseBurst(pinkBuf, { dur: 0.095, type: 'bandpass', freq: (560 + spd * 310) * j, freqEnd: (880 + spd * 240) * j, q: 1.9, gain: 0.22 + spd * 0.07, attack: 0.008, pan });
      noiseBurst(whiteBuf, { dur: 0.065, type: 'bandpass', freq: (2400 + spd * 550) * j, q: 2.8, gain: 0.075 + spd * 0.03, attack: 0.005, pan });
    } else {
      // 水晶研磨杵压碎混合干矿石色粉：细腻酥脆干粉沙沙 "嚓沙沙—" + 细矿粒微爆！
      noiseBurst(whiteBuf, { dur: 0.088, type: 'bandpass', freq: (3600 + spd * 750) * j, freqEnd: 2200 * j, q: 1.2, gain: 0.18 + spd * 0.07, attack: 0.004, pan });
      noiseBurst(pinkBuf, { dur: 0.08, type: 'highpass', freq: 1950 * j, q: 0.9, gain: 0.14 + spd * 0.05, attack: 0.005, pan });
    }
  }

  // 14f. 田园切菜 & 择菜专属拟真 ASMR（4 种蔬菜差异脆切 + 砧板「笃笃」木响 + 撕豆筋 / 掰豆段 / 掐银芽！）
  function veggieChop(vegId = 'cucumber', thinIdx = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.93 + Math.random() * 0.14;
    const thinPitch = 1 + thinIdx * 0.11; // 越薄越轻脆高频！
    const thinDur = Math.max(0.022, 0.056 - thinIdx * 0.008);

    // 1. 菜刀切入不同蔬菜的专属清脆纤维声
    if (vegId === 'carrot') {
      // 胡萝卜：高密度硬脆 "咔嚓!" 断响
      noiseBurst(whiteBuf, { dur: thinDur * 0.85, type: 'bandpass', freq: 2950 * thinPitch * j, freqEnd: 1450, q: 2.0, gain: 0.44, attack: 0.0008, pan });
      noiseBurst(pinkBuf, { dur: thinDur, type: 'bandpass', freq: 1120 * j, q: 1.5, gain: 0.34, attack: 0.001, pan });
    } else if (vegId === 'lotus') {
      // 九孔莲藕：中空淀粉高脆 "咔嘣—嚓!"（带微微空腔共鸣！）
      const hOsc = c.createOscillator(), hG = c.createGain();
      hOsc.type = 'triangle';
      hOsc.frequency.setValueAtTime(520 * thinPitch * j, t);
      hOsc.frequency.exponentialRampToValueAtTime(240, t + 0.032);
      hG.gain.setValueAtTime(0.0001, t);
      hG.gain.linearRampToValueAtTime(0.20, t + 0.002);
      hG.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      hOsc.connect(hG); hG.connect(outNode(pan)); hOsc.start(t); hOsc.stop(t + 0.045);
      noiseBurst(whiteBuf, { dur: thinDur, type: 'bandpass', freq: 3450 * thinPitch * j, freqEnd: 1750, q: 2.2, gain: 0.42, attack: 0.0006, pan });
    } else if (vegId === 'onion') {
      // 紫皮洋葱：多层脆膜切裂 "沙咔—嚓!"
      noiseBurst(whiteBuf, { dur: thinDur * 1.15, type: 'bandpass', freq: 3900 * thinPitch * j, freqEnd: 2100, q: 1.4, gain: 0.36, attack: 0.002, pan });
      noiseBurst(pinkBuf, { dur: thinDur * 0.9, type: 'bandpass', freq: 1480 * j, q: 1.8, gain: 0.28, attack: 0.001, pan });
    } else {
      // 脆嫩黄瓜：饱满多汁爽脆 "嚓—咔!"
      noiseBurst(whiteBuf, { dur: thinDur, type: 'bandpass', freq: 3150 * thinPitch * j, freqEnd: 1650, q: 1.7, gain: 0.38, attack: 0.001, pan });
      noiseBurst(pinkBuf, { dur: thinDur * 1.1, type: 'bandpass', freq: 1320 * j, freqEnd: 780, q: 1.4, gain: 0.26, attack: 0.002, pan });
    }

    // 2. 刀刃落到实木枫木砧板上的经典治愈 "笃!" 木板叩击声（略延迟 14~20ms）
    const woodDelay = 0.015;
    const wo = c.createOscillator(), wg = c.createGain();
    wo.type = 'triangle';
    wo.frequency.setValueAtTime((245 + thinIdx * 24) * j, t + woodDelay);
    wo.frequency.exponentialRampToValueAtTime(112 * j, t + woodDelay + 0.046);
    wg.gain.setValueAtTime(0.0001, t + woodDelay);
    wg.gain.linearRampToValueAtTime(0.32 - thinIdx * 0.03, t + woodDelay + 0.002);
    wg.gain.exponentialRampToValueAtTime(0.0001, t + woodDelay + 0.055);
    wo.connect(wg); wg.connect(outNode(pan)); wo.start(t + woodDelay); wo.stop(t + woodDelay + 0.062);

    vibe(thinIdx >= 3 ? 6 : (thinIdx >= 2 ? 9 : 13));
  }

  function veggiePluck(kind = 'bean_snap', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const j = 0.93 + Math.random() * 0.14;
    if (kind === 'bean_string') {
      // 撕四季豆老筋：先 "咔" 掐尖 + 顺长纤维撕下 "嘶啦——"
      noiseBurst(whiteBuf, { dur: 0.022, type: 'bandpass', freq: 3200 * j, q: 2.4, gain: 0.36, attack: 0.0006, pan });
      noiseBurst(whiteBuf, { delay: 0.018, dur: 0.135, type: 'bandpass', freq: 4400 * j, freqEnd: 2600, q: 1.3, gain: 0.24, attack: 0.01, pan });
      vibe(10);
    } else if (kind === 'bean_snap') {
      // 掰断鲜嫩四季豆：极爽清脆 "咔嘣!" 一声断两截
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(640 * j, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.032);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.24, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
      o.connect(g); g.connect(outNode(pan)); o.start(t); o.stop(t + 0.044);
      noiseBurst(whiteBuf, { dur: 0.032, type: 'bandpass', freq: 3600 * j, freqEnd: 1500, q: 2.1, gain: 0.44, attack: 0.0005, pan });
      vibe(14);
    } else if (kind === 'leaf_snap') {
      // 剥青菜外叶：水润菜梗脆断 "咔嚓—嘶!"
      noiseBurst(whiteBuf, { dur: 0.044, type: 'bandpass', freq: 2700 * j, freqEnd: 1300, q: 1.8, gain: 0.40, attack: 0.001, pan });
      noiseBurst(pinkBuf, { delay: 0.014, dur: 0.08, type: 'bandpass', freq: 1450 * j, q: 1.2, gain: 0.24, attack: 0.008, pan });
      vibe(11);
    } else {
      // 掐嫩绿豆芽根须（择银芽）：小巧清脆水润 "啵咔!"
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(980 * j, t); o.frequency.exponentialRampToValueAtTime(420, t + 0.022);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.18, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.026);
      o.connect(g); g.connect(outNode(pan)); o.start(t); o.stop(t + 0.032);
      noiseBurst(whiteBuf, { dur: 0.018, type: 'bandpass', freq: 4400 * j, q: 2.3, gain: 0.30, attack: 0.0005, pan });
      vibe(7);
    }
  }

  // 14g. 自然白噪音窗景 6 场景立体声连续引擎（窗外下雨含开关窗声学切换 / 花田微风 / 小雪 / 暴雪 / 小溪 / 海浪！）
  let natureNodes = null;
  let natureEventTimer = null;
  let natureMode = 'rain';
  let natureIntensity = 0.72; // 0.45 柔 / 0.74 中 / 1.0 强
  let natureWindowOpen = false; // 下雨模式：false 关窗（暖厚隔窗闷雨） / true 开窗（清冽直听窗外大雨与夜风）

  function playMeadowBirdsong(c, t, lvl, pan, forceBright = false) {
    const pick = Math.random();
    const safeLvl = Number.isFinite(lvl) ? lvl : 0.72;
    const vol = (forceBright ? 0.11 : 0.075) * Math.max(0.55, safeLvl);
    if (pick < 0.45) {
      // 清脆百灵/画眉三连音啾啾鸟鸣（手机外放超清甜治愈！）
      const base = 2400 + Math.random() * 850;
      const notes = [
        { dt: 0.00, f0: base,        f1: base * 1.28, dur: 0.095 },
        { dt: 0.13, f0: base * 1.15, f1: base * 1.42, dur: 0.085 },
        { dt: 0.25, f0: base * 1.32, f1: base * 0.96, dur: 0.135 },
      ];
      notes.forEach(n => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(n.f0, t + n.dt);
        o.frequency.exponentialRampToValueAtTime(n.f1, t + n.dt + n.dur);
        g.gain.setValueAtTime(0.0001, t + n.dt);
        g.gain.linearRampToValueAtTime(vol, t + n.dt + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n.dt + n.dur + 0.02);
        o.connect(g); g.connect(outNode(pan));
        o.start(t + n.dt); o.stop(t + n.dt + n.dur + 0.03);
      });
    } else if (pick < 0.78) {
      // 灵动林莺颤音「嘀哩哩~」
      const base = 3000 + Math.random() * 700;
      for (let k = 0; k < 4; k++) {
        const dt = k * 0.068;
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(base * (k % 2 ? 1.18 : 0.94), t + dt);
        o.frequency.exponentialRampToValueAtTime(base * (k % 2 ? 0.98 : 1.22), t + dt + 0.055);
        g.gain.setValueAtTime(0.0001, t + dt);
        g.gain.linearRampToValueAtTime(vol * 0.88, t + dt + 0.009);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.062);
        o.connect(g); g.connect(outNode(pan));
        o.start(t + dt); o.stop(t + dt + 0.07);
      }
    } else {
      // 远处温柔山谷双音鸟啼（清越悠扬！）
      const fHi = 1480 + Math.random() * 240;
      [0, 0.24].forEach((dt, idx) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        const f = idx ? fHi * 0.80 : fHi;
        o.frequency.setValueAtTime(f * 1.03, t + dt);
        o.frequency.exponentialRampToValueAtTime(f, t + dt + 0.16);
        g.gain.setValueAtTime(0.0001, t + dt);
        g.gain.linearRampToValueAtTime(vol * 0.72, t + dt + 0.028);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.19);
        o.connect(g); g.connect(outNode(pan * 0.8));
        o.start(t + dt); o.stop(t + dt + 0.21);
      });
    }
  }

  function scheduleNatureDetail() {
    natureEventTimer = null;
    if (!natureNodes) return;
    const c = ctx;
    if (!c || muted || bgSuspended || (typeof document !== 'undefined' && document.hidden) || !isCtxRunning(c)) {
      return;
    }
    const mode = natureMode;
    const lvl = natureIntensity;
    const pan = (Math.random() - 0.5) * 1.1;
    let nextMs = 300;

    if (mode === 'rain') {
      const t = c.currentTime;
      if (!natureWindowOpen) {
        // 关窗：轻柔圆润敲打玻璃窗的滴答水珠声
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        const f0 = 860 + Math.random() * 1150;
        o.frequency.setValueAtTime(f0, t);
        o.frequency.exponentialRampToValueAtTime(f0 * 1.32, t + 0.022);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.036 * lvl, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
        o.connect(g); g.connect(outNode(pan)); o.start(t); o.stop(t + 0.042);
        nextMs = Math.max(75, (145 + Math.random() * 230) / (0.5 + lvl));
      } else {
        // 开窗：清冽明亮的户外雨点溅打屋檐/树叶与细雨沙沙水花！
        noiseBurst(whiteBuf, { dur: 0.032 + Math.random() * 0.035, type: 'bandpass', freq: 2600 + Math.random() * 2400, freqEnd: 1500, q: 1.5, gain: 0.085 * lvl, attack: 0.002, pan });
        if (Math.random() < 0.45) {
          const o = c.createOscillator(), g = c.createGain();
          o.type = 'sine';
          const f0 = 1350 + Math.random() * 1650;
          o.frequency.setValueAtTime(f0, t);
          o.frequency.exponentialRampToValueAtTime(f0 * 1.45, t + 0.018);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.045 * lvl, t + 0.0015);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.026);
          o.connect(g); g.connect(outNode(pan)); o.start(t); o.stop(t + 0.032);
        }
        nextMs = Math.max(45, (85 + Math.random() * 140) / (0.5 + lvl));
      }
    } else if (mode === 'meadow') {
      // 花田微风阵拂 + 清甜生动的多声部林间鸟鸣！
      if (Math.random() < 0.56) {
        playMeadowBirdsong(c, c.currentTime, lvl, pan, false);
      } else {
        noiseBurst(pinkBuf, { dur: 0.72, type: 'bandpass', freq: 620 + Math.random() * 380, freqEnd: 380, q: 1.5, gain: 0.062 * lvl, attack: 0.22, pan });
      }
      nextMs = 700 + Math.random() * 1050;
    } else if (mode === 'snow_light') {
      // 极静谧冬夜落雪微风：极其柔和低频蓬松空气感 + 偶尔极微弱晶霜闪烁
      noiseBurst(pinkBuf, { dur: 0.9, type: 'lowpass', freq: 290 + Math.random() * 110, q: 0.7, gain: 0.042 * lvl, attack: 0.35, pan });
      nextMs = 850 + Math.random() * 950;
    } else if (mode === 'blizzard') {
      // 极地暴雪呼啸风鸣（关窗闷暖隔窗风啸 vs 开窗凛冽刺骨寒风呼啸！）
      const t = c.currentTime;
      const src = c.createBufferSource(); src.buffer = pinkBuf;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = natureWindowOpen ? 5.2 : 6.8;
      const fStart = natureWindowOpen ? (500 + Math.random() * 420) : (290 + Math.random() * 220);
      const fPeak = fStart * (natureWindowOpen ? (1.42 + Math.random() * 0.48) : (1.28 + Math.random() * 0.38));
      bp.frequency.setValueAtTime(fStart, t);
      bp.frequency.exponentialRampToValueAtTime(fPeak, t + 0.65);
      bp.frequency.exponentialRampToValueAtTime(fStart * 0.80, t + 1.55);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime((natureWindowOpen ? 0.20 : 0.11) * lvl, t + 0.52);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.65);
      src.connect(bp); bp.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(src, [src, bp, g]);
      src.start(t); src.stop(t + 1.7);
      if (natureWindowOpen && Math.random() < 0.48) {
        // 开窗时清脆冰霰与凛冽高音风雪掠过窗框
        noiseBurst(whiteBuf, { delay: 0.12, dur: 0.55, type: 'bandpass', freq: 2400 + Math.random() * 1100, freqEnd: 1300, q: 1.5, gain: 0.085 * lvl, attack: 0.14, pan: -pan * 0.6 });
      }
      nextMs = Math.max(380, ((natureWindowOpen ? 560 : 760) + Math.random() * 820) / (0.6 + lvl * 0.5));
    } else if (mode === 'stream') {
      // 山涧小溪潺潺石间水泡 "咕噜-叮咚" 立体水流声！
      const t = c.currentTime;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      const f0 = 420 + Math.random() * 760;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f0 * (1.42 + Math.random() * 0.4), t + 0.042);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.048 * lvl, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.056);
      o.connect(g); g.connect(outNode(pan)); o.start(t); o.stop(t + 0.065);
      noiseBurst(whiteBuf, { dur: 0.08, type: 'bandpass', freq: 1850 + Math.random() * 1400, q: 1.8, gain: 0.042 * lvl, attack: 0.015, pan });
      nextMs = Math.max(65, (110 + Math.random() * 160) / (0.55 + lvl * 0.5));
    } else {
      // ocean 由 natureWaveSync 实时同步潮汐浪涌呼吸，这里补充细腻退潮细沙气泡滋声
      noiseBurst(whiteBuf, { dur: 0.45, type: 'highpass', freq: 3400, q: 0.9, gain: 0.022 * lvl, attack: 0.12, pan });
      nextMs = 650 + Math.random() * 750;
    }

    natureEventTimer = setTimeout(scheduleNatureDetail, nextMs);
  }

  function applyNaturePreset(mode, intensity) {
    if (!natureNodes || !ctx || !isCtxRunning(ctx)) return;
    const t = ctx.currentTime;
    const rawInt = Number.isFinite(intensity) ? intensity : natureIntensity;
    const lvl = Math.max(0.25, Math.min(1.15, Number.isFinite(rawInt) ? rawInt : 0.72));
    const { fltLow, gLow, fltHi, gHi } = natureNodes;
    if (mode === 'rain') {
      if (natureWindowOpen) {
        // 开窗：高频彻底打开，户外密集雨幕与清凉夜风声扑面而来！
        fltLow.type = 'lowpass'; fltLow.frequency.setTargetAtTime(1650 + lvl * 850, t, 0.28);
        gLow.gain.setTargetAtTime(0.24 * lvl, t, 0.28);
        fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(0.55, t, 0.28); fltHi.frequency.setTargetAtTime(3800 + lvl * 1100, t, 0.28);
        gHi.gain.setTargetAtTime(0.22 * lvl, t, 0.28);
      } else {
        // 关窗：温润闷厚隔窗听雨，被窝安全感拉满！
        fltLow.type = 'lowpass'; fltLow.frequency.setTargetAtTime(500 + lvl * 220, t, 0.28);
        gLow.gain.setTargetAtTime(0.15 * lvl, t, 0.28);
        fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(0.95, t, 0.28); fltHi.frequency.setTargetAtTime(1750 + lvl * 520, t, 0.28);
        gHi.gain.setTargetAtTime(0.065 * lvl, t, 0.28);
      }
    } else if (mode === 'meadow') {
      fltLow.type = 'bandpass'; fltLow.Q.setTargetAtTime(1.1, t, 0.25); fltLow.frequency.setTargetAtTime(340 + lvl * 180, t, 0.25);
      gLow.gain.setTargetAtTime(0.12 * lvl, t, 0.25);
      fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(1.6, t, 0.25); fltHi.frequency.setTargetAtTime(1350 + lvl * 520, t, 0.25);
      gHi.gain.setTargetAtTime(0.055 * lvl, t, 0.25);
    } else if (mode === 'snow_light') {
      fltLow.type = 'lowpass'; fltLow.frequency.setTargetAtTime(240 + lvl * 90, t, 0.25);
      gLow.gain.setTargetAtTime(0.11 * lvl, t, 0.25);
      fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(1.4, t, 0.25); fltHi.frequency.setTargetAtTime(1900, t, 0.25);
      gHi.gain.setTargetAtTime(0.024 * lvl, t, 0.25);
    } else if (mode === 'blizzard') {
      if (natureWindowOpen) {
        // 开窗：高频寒风与凛冽雪霰彻底涌入，扑面极地暴风雪！
        fltLow.type = 'lowpass'; fltLow.frequency.setTargetAtTime(1400 + lvl * 750, t, 0.28);
        gLow.gain.setTargetAtTime(0.26 * lvl, t, 0.28);
        fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(1.35, t, 0.28); fltHi.frequency.setTargetAtTime(2300 + lvl * 900, t, 0.28);
        gHi.gain.setTargetAtTime(0.21 * lvl, t, 0.28);
      } else {
        // 关窗：隔着整块厚霜花玻璃听窗外狂风闷啸，屋内暖光安全感拉满！
        fltLow.type = 'lowpass'; fltLow.frequency.setTargetAtTime(340 + lvl * 200, t, 0.28);
        gLow.gain.setTargetAtTime(0.17 * lvl, t, 0.28);
        fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(3.2, t, 0.28); fltHi.frequency.setTargetAtTime(680 + lvl * 260, t, 0.28);
        gHi.gain.setTargetAtTime(0.085 * lvl, t, 0.28);
      }
    } else if (mode === 'stream') {
      fltLow.type = 'bandpass'; fltLow.Q.setTargetAtTime(0.85, t, 0.25); fltLow.frequency.setTargetAtTime(760 + lvl * 280, t, 0.25);
      gLow.gain.setTargetAtTime(0.15 * lvl, t, 0.25);
      fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(1.1, t, 0.25); fltHi.frequency.setTargetAtTime(2800 + lvl * 600, t, 0.25);
      gHi.gain.setTargetAtTime(0.10 * lvl, t, 0.25);
    } else {
      // ocean: 初始低涌底音，由 natureWaveSync 动态驱动呼吸潮汐！
      fltLow.type = 'lowpass'; fltLow.frequency.setTargetAtTime(320, t, 0.25);
      gLow.gain.setTargetAtTime(0.14 * lvl, t, 0.25);
      fltHi.type = 'bandpass'; fltHi.Q.setTargetAtTime(0.9, t, 0.25); fltHi.frequency.setTargetAtTime(1400, t, 0.25);
      gHi.gain.setTargetAtTime(0.06 * lvl, t, 0.25);
    }
  }

  function natureStart(mode = 'rain', intensity = 0.72) {
    natureActive = { mode, intensity };
    natureMode = mode;
    natureIntensity = intensity;
    const c = ensure(); if (!c) return;
    if (natureNodes) {
      applyNaturePreset(mode, intensity);
      return;
    }
    const srcLow = c.createBufferSource(); srcLow.buffer = pinkBuf; srcLow.loop = true;
    const fltLow = c.createBiquadFilter();
    const gLow = c.createGain(); gLow.gain.setValueAtTime(0.0001, c.currentTime);
    srcLow.connect(fltLow); fltLow.connect(gLow); gLow.connect(outNode(-0.18));

    const srcHi = c.createBufferSource(); srcHi.buffer = whiteBuf; srcHi.loop = true;
    const fltHi = c.createBiquadFilter();
    const gHi = c.createGain(); gHi.gain.setValueAtTime(0.0001, c.currentTime);
    srcHi.connect(fltHi); fltHi.connect(gHi); gHi.connect(outNode(0.18));

    srcLow.start(); srcHi.start();
    natureNodes = { srcLow, fltLow, gLow, srcHi, fltHi, gHi };
    applyNaturePreset(mode, intensity);
    clearTimeout(natureEventTimer); natureEventTimer = null;
    if (isCtxRunning(c) && !muted && !bgSuspended) {
      natureEventTimer = setTimeout(scheduleNatureDetail, 200);
    }
  }

  function natureUpdate(mode, intensity) {
    if (typeof mode === 'number' && intensity === undefined) {
      intensity = mode;
      mode = natureMode;
    }
    if (mode) natureMode = mode;
    if (Number.isFinite(intensity)) natureIntensity = intensity;
    if (natureActive) natureActive = { mode: natureMode, intensity: natureIntensity };
    applyNaturePreset(natureMode, natureIntensity);
  }

  let lastWaveSyncWall = 0;
  function natureWaveSync(waveAmt = 0.5) {
    if (!natureNodes || !ctx || muted || bgSuspended || !isCtxRunning(ctx) || natureMode !== 'ocean') return;
    const nowWall = performance.now();
    if (nowWall - lastWaveSyncWall < 30) return;
    lastWaveSyncWall = nowWall;
    const t = ctx.currentTime;
    const w = Math.max(0, Math.min(1, Number.isFinite(waveAmt) ? waveAmt : 0.5));
    const lvl = natureIntensity;
    natureNodes.fltLow.frequency.setTargetAtTime(220 + w * 560, t, 0.14);
    natureNodes.gLow.gain.setTargetAtTime((0.08 + w * 0.17) * lvl, t, 0.14);
    natureNodes.fltHi.frequency.setTargetAtTime(900 + w * 2100, t, 0.14);
    natureNodes.gHi.gain.setTargetAtTime((0.02 + w * 0.12) * lvl, t, 0.14);
  }

  function natureSetWindow(isOpen, playSfx = true) {
    natureWindowOpen = !!isOpen;
    if ((natureMode === 'rain' || natureMode === 'blizzard') && natureNodes) applyNaturePreset(natureMode, natureIntensity);
    if (!playSfx) return;
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 真实木窗铜锁扣「咔哒」+ 木窗框轻滑/轻合声！
    noiseBurst(whiteBuf, { dur: 0.025, type: 'bandpass', freq: isOpen ? 2400 : 1850, q: 2.5, gain: 0.26, attack: 0.001, pan: 0 });
    noiseBurst(pinkBuf, { delay: 0.04, dur: 0.26, type: 'bandpass', freq: isOpen ? 520 : 380, freqEnd: isOpen ? 820 : 220, q: 1.8, gain: 0.28, attack: 0.03, pan: 0 });
    if (!isOpen) {
      // 关窗落锁沉稳轻咚
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(165, t + 0.24); o.frequency.exponentialRampToValueAtTime(78, t + 0.34);
      g.gain.setValueAtTime(0.0001, t + 0.24); g.gain.linearRampToValueAtTime(0.28, t + 0.246); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      o.connect(g); g.connect(outNode(0)); o.start(t + 0.24); o.stop(t + 0.38);
    }
    vibe(12);
  }

  function natureAccent(mode = 'rain', pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const winBoost = natureWindowOpen ? 1.18 : 1.0;
    if (mode === 'rain') {
      // 温柔远雷（专为手机外放 + 耳机双端调校：中低频 240~560Hz 清晰云层滚雷 + 深沉低频底鸣，手机上也能清清楚楚听见隆隆雷声！）
      noiseBurst(pinkBuf, { delay: 0.00, dur: 1.55, type: 'bandpass', freq: 340, freqEnd: 175, q: 0.85, gain: 0.82 * winBoost, attack: 0.16, pan });
      noiseBurst(pinkBuf, { delay: 0.05, dur: 1.75, type: 'lowpass',  freq: 460, freqEnd: 150, q: 0.70, gain: 0.76 * winBoost, attack: 0.22, pan: pan * 0.4 });
      // 云层二次滚荡回声（隆隆—呜隆隆…）
      noiseBurst(pinkBuf, { delay: 0.48, dur: 1.45, type: 'bandpass', freq: 290, freqEnd: 145, q: 0.95, gain: 0.64 * winBoost, attack: 0.20, pan: -pan * 0.55 });
      noiseBurst(pinkBuf, { delay: 1.05, dur: 1.35, type: 'lowpass',  freq: 320, freqEnd: 120, q: 0.75, gain: 0.46 * winBoost, attack: 0.24, pan: pan * 0.35 });
      // 耳机深低潜震感
      const sub = c.createOscillator(), sg = c.createGain();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(78, t); sub.frequency.exponentialRampToValueAtTime(44, t + 1.85);
      sg.gain.setValueAtTime(0.0001, t); sg.gain.linearRampToValueAtTime(0.26 * winBoost, t + 0.18); sg.gain.exponentialRampToValueAtTime(0.0001, t + 1.95);
      sub.connect(sg); sg.connect(outNode(pan * 0.3)); sub.start(t); sub.stop(t + 2.0);
      vibe(18);
    } else if (mode === 'lightning') {
      // ⚡ 闪电惊雷：瞬间高频撕裂电弧脆劈「啪嚓——!」+ 紧随震撼立体声滚滚炸雷（手机外放超震撼清晰！）
      // 1) 瞬态高压闪电空气撕裂声
      noiseBurst(whiteBuf, { delay: 0.00, dur: 0.14, type: 'bandpass', freq: 3600, freqEnd: 1250, q: 1.1, gain: 0.95 * winBoost, attack: 0.001, pan });
      noiseBurst(whiteBuf, { delay: 0.03, dur: 0.24, type: 'bandpass', freq: 1150, freqEnd: 380,  q: 0.9, gain: 0.92 * winBoost, attack: 0.003, pan: pan * 0.5 });
      noiseBurst(whiteBuf, { delay: 0.08, dur: 0.16, type: 'highpass', freq: 2400, q: 0.8, gain: 0.52 * winBoost, attack: 0.005, pan: -pan * 0.4 });
      // 2) 震撼炸雷主峰 + 多段山谷回荡滚雷
      noiseBurst(pinkBuf, { delay: 0.10, dur: 1.95, type: 'lowpass',  freq: 760, freqEnd: 170, q: 0.75, gain: 0.96 * winBoost, attack: 0.025, pan });
      noiseBurst(pinkBuf, { delay: 0.14, dur: 1.65, type: 'bandpass', freq: 420, freqEnd: 165, q: 0.85, gain: 0.86 * winBoost, attack: 0.04, pan: -pan * 0.3 });
      noiseBurst(pinkBuf, { delay: 0.65, dur: 1.85, type: 'lowpass',  freq: 520, freqEnd: 135, q: 0.75, gain: 0.72 * winBoost, attack: 0.16, pan: -pan * 0.65 });
      noiseBurst(pinkBuf, { delay: 1.35, dur: 1.65, type: 'lowpass',  freq: 340, freqEnd: 110, q: 0.75, gain: 0.48 * winBoost, attack: 0.24, pan: pan * 0.45 });
      // 炸雷重低冲击波
      const boom = c.createOscillator(), bg = c.createGain();
      boom.type = 'sawtooth';
      const bf = c.createBiquadFilter(); bf.type = 'lowpass'; bf.frequency.setValueAtTime(220, t + 0.08); bf.frequency.exponentialRampToValueAtTime(65, t + 1.4);
      boom.frequency.setValueAtTime(92, t + 0.08); boom.frequency.exponentialRampToValueAtTime(38, t + 1.45);
      bg.gain.setValueAtTime(0.0001, t + 0.08); bg.gain.linearRampToValueAtTime(0.38 * winBoost, t + 0.11); bg.gain.exponentialRampToValueAtTime(0.0001, t + 1.55);
      boom.connect(bf); bf.connect(bg); bg.connect(outNode(0)); boom.start(t + 0.08); boom.stop(t + 1.6);
      vibe([24, 35, 18]);
    } else if (mode === 'stream') {
      // 投石入溪清脆 "咕咚!" 水花声
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(340, t); o.frequency.exponentialRampToValueAtTime(920, t + 0.085);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.26, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      o.connect(g); g.connect(outNode(pan)); o.start(t); o.stop(t + 0.12);
      noiseBurst(whiteBuf, { delay: 0.02, dur: 0.14, type: 'bandpass', freq: 2400, freqEnd: 1100, q: 1.4, gain: 0.16, attack: 0.01, pan });
      vibe(10);
    } else if (mode === 'ocean') {
      // 一朵大浪温柔卷上沙滩 "哗沙沙——"
      noiseBurst(pinkBuf, { dur: 1.6, type: 'lowpass', freq: 980, freqEnd: 320, q: 0.8, gain: 0.26, attack: 0.38, pan });
      noiseBurst(whiteBuf, { delay: 0.2, dur: 1.4, type: 'bandpass', freq: 2800, freqEnd: 1200, q: 0.9, gain: 0.14, attack: 0.3, pan });
      vibe(10);
    } else if (mode === 'blizzard') {
      // 🌪️ 极地暴雪狂风呼啸（立体声双峰高Q呼啸「呼呜——呜呜——!」+ 浑厚风压轰鸣 + 冰粒扑打霜窗声！）
      // 1) 主风啸声轨：双峰高Q扫频模拟寒风穿过屋檐缝隙的逼真呼啸
      const s1 = c.createBufferSource(); s1.buffer = pinkBuf; s1.loop = true;
      const bp1 = c.createBiquadFilter(); bp1.type = 'bandpass'; bp1.Q.value = 7.2;
      bp1.frequency.setValueAtTime(260, t);
      bp1.frequency.exponentialRampToValueAtTime(980, t + 0.58);
      bp1.frequency.exponentialRampToValueAtTime(620, t + 1.05);
      bp1.frequency.exponentialRampToValueAtTime(1120, t + 1.48);
      bp1.frequency.exponentialRampToValueAtTime(240, t + 2.55);
      const g1 = c.createGain();
      g1.gain.setValueAtTime(0.0001, t);
      g1.gain.linearRampToValueAtTime(0.76, t + 0.42);
      g1.gain.linearRampToValueAtTime(0.68, t + 1.45);
      g1.gain.exponentialRampToValueAtTime(0.0001, t + 2.65);
      s1.connect(bp1); bp1.connect(g1); g1.connect(outNode(Math.max(-0.6, pan - 0.25)));
      bindAutoDisconnect(s1, [s1, bp1, g1]);
      s1.start(t); s1.stop(t + 2.7);

      // 2) 对侧立体声和声风啸（形成环绕包裹的呼啸风浪！）
      const s2 = c.createBufferSource(); s2.buffer = pinkBuf; s2.loop = true;
      const bp2 = c.createBiquadFilter(); bp2.type = 'bandpass'; bp2.Q.value = 5.6;
      bp2.frequency.setValueAtTime(360, t + 0.14);
      bp2.frequency.exponentialRampToValueAtTime(840, t + 0.85);
      bp2.frequency.exponentialRampToValueAtTime(300, t + 2.4);
      const g2 = c.createGain();
      g2.gain.setValueAtTime(0.0001, t + 0.14);
      g2.gain.linearRampToValueAtTime(0.56, t + 0.65);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
      s2.connect(bp2); bp2.connect(g2); g2.connect(outNode(Math.min(0.6, pan + 0.35)));
      bindAutoDisconnect(s2, [s2, bp2, g2]);
      s2.start(t + 0.14); s2.stop(t + 2.55);

      // 3) 狂风掠过木屋的浑厚风压轰鸣（开窗时更凛冽直面，关窗时温润隔窗闷鸣）
      noiseBurst(pinkBuf, { delay: 0.0, dur: 2.45, type: 'lowpass', freq: natureWindowOpen ? 1450 : 580, freqEnd: natureWindowOpen ? 360 : 170, q: 0.8, gain: (natureWindowOpen ? 0.88 : 0.72), attack: 0.28, pan: 0 });
      noiseBurst(whiteBuf, { delay: 0.12, dur: 2.1, type: 'bandpass', freq: natureWindowOpen ? 2800 : 1400, freqEnd: natureWindowOpen ? 1050 : 620, q: 1.15, gain: (natureWindowOpen ? 0.44 : 0.26), attack: 0.24, pan: -pan * 0.4 });

      // 4) 急促细密冰粒雪霰扑打结霜玻璃窗的沙沙脆响
      for (let i = 0; i < 12; i++) {
        const d = 0.18 + i * 0.15 + Math.random() * 0.08;
        noiseBurst(whiteBuf, {
          delay: d, dur: 0.028 + Math.random() * 0.025, type: 'bandpass',
          freq: 2400 + Math.random() * 2400, q: 2.2,
          gain: 0.18 + Math.random() * 0.16, attack: 0.002,
          pan: (Math.random() - 0.5) * 0.9,
        });
      }
      vibe([14, 42, 22, 34, 14]);
    } else if (mode === 'meadow') {
      // 花田拂风 + 清脆悦耳鸟鸣合唱！
      noiseBurst(pinkBuf, { dur: 0.95, type: 'bandpass', freq: 880, freqEnd: 340, q: 1.2, gain: 0.16, attack: 0.22, pan });
      playMeadowBirdsong(c, t + 0.04, Math.max(0.8, natureIntensity), pan, true);
      vibe(8);
    } else {
      // ❄️ 静谧小雪 · 雪舞微涡（立体声旋转卷雪气流「呼旋——沙沙——」+ 晶莹空灵星夜冰晶微泛音！）
      // 1) 左→右交错旋转卷雪风流（清晰柔美、富有空间盘旋感！）
      const w1 = c.createBufferSource(); w1.buffer = pinkBuf; w1.loop = true;
      const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 3.8;
      f1.frequency.setValueAtTime(340, t);
      f1.frequency.exponentialRampToValueAtTime(920, t + 0.62);
      f1.frequency.exponentialRampToValueAtTime(420, t + 1.45);
      f1.frequency.exponentialRampToValueAtTime(760, t + 1.85);
      f1.frequency.exponentialRampToValueAtTime(280, t + 2.35);
      const wg1 = c.createGain();
      wg1.gain.setValueAtTime(0.0001, t);
      wg1.gain.linearRampToValueAtTime(0.58, t + 0.34);
      wg1.gain.linearRampToValueAtTime(0.42, t + 1.45);
      wg1.gain.exponentialRampToValueAtTime(0.0001, t + 2.42);
      w1.connect(f1); f1.connect(wg1); wg1.connect(outNode(-0.45));
      bindAutoDisconnect(w1, [w1, f1, wg1]);
      w1.start(t); w1.stop(t + 2.45);

      const w2 = c.createBufferSource(); w2.buffer = pinkBuf; w2.loop = true;
      const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 4.2;
      f2.frequency.setValueAtTime(480, t + 0.18);
      f2.frequency.exponentialRampToValueAtTime(1240, t + 0.92);
      f2.frequency.exponentialRampToValueAtTime(460, t + 2.15);
      const wg2 = c.createGain();
      wg2.gain.setValueAtTime(0.0001, t + 0.18);
      wg2.gain.linearRampToValueAtTime(0.46, t + 0.68);
      wg2.gain.exponentialRampToValueAtTime(0.0001, t + 2.25);
      w2.connect(f2); f2.connect(wg2); wg2.connect(outNode(0.45));
      bindAutoDisconnect(w2, [w2, f2, wg2]);
      w2.start(t + 0.18); w2.stop(t + 2.3);

      // 2) 细碎晶莹雪粉在空中旋飞的丝滑沙沙声
      noiseBurst(whiteBuf, { delay: 0.08, dur: 1.95, type: 'bandpass', freq: 2400, freqEnd: 4200, q: 1.5, gain: 0.26, attack: 0.32, pan: 0 });
      noiseBurst(whiteBuf, { delay: 0.55, dur: 1.55, type: 'bandpass', freq: 3800, freqEnd: 1800, q: 1.8, gain: 0.20, attack: 0.25, pan: pan * 0.4 });

      // 3) 3 颗极轻柔梦幻的冰晶星光泛音（衬托浪漫雪舞漩涡氛围，治愈不刺耳）
      [1318.5, 1568.0, 2093.0].forEach((freq, idx) => {
        const dt0 = t + 0.16 + idx * 0.24;
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, dt0);
        o.frequency.exponentialRampToValueAtTime(freq * 1.012, dt0 + 0.65);
        g.gain.setValueAtTime(0.0001, dt0);
        g.gain.linearRampToValueAtTime(0.055, dt0 + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, dt0 + 0.85);
        o.connect(g); g.connect(outNode((idx - 1) * 0.38));
        o.start(dt0); o.stop(dt0 + 0.9);
      });
      vibe([10, 28, 10]);
    }
  }

  function natureStop() {
    natureActive = null;
    clearTimeout(natureEventTimer);
    natureEventTimer = null;
    if (!natureNodes) return;
    const n = natureNodes;
    natureNodes = null;
    const cleanup = () => teardownNodes(
      [n.srcLow, n.srcHi],
      [n.srcLow, n.fltLow, n.gLow, n.srcHi, n.fltHi, n.gHi]
    );
    if (!ctx || !isCtxRunning(ctx)) { cleanup(); return; }
    try {
      holdParam(n.gLow.gain, ctx.currentTime);
      holdParam(n.gHi.gain, ctx.currentTime);
      n.gLow.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      n.gHi.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
    } catch (_) {}
    setTimeout(cleanup, 260);
  }

  // 15. 奖励和弦（猜中动物 / 多巴胺满格）
  function chime(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(f, t + i * 0.06);
      g.gain.setValueAtTime(0.0001, t + i * 0.06);
      g.gain.linearRampToValueAtTime(0.14, t + i * 0.06 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.06 + 0.42);
      osc.connect(g); g.connect(outNode(pan));
      osc.start(t + i * 0.06); osc.stop(t + i * 0.06 + 0.45);
    });
  }

  // 16. 惊喜盲盒 & 新玩法专属立体声 ASMR 拟音（玩偶/炸弹/拧螺丝/清洁/合成/爆米花/吹泡泡/沙漏/踩雪/喷枪淬火/火漆/切橡皮）
  function giftFanfare(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    [587.33, 783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = i % 2 === 0 ? 'triangle' : 'sine';
      const st = t + i * 0.048;
      o.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.14, st + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.36);
      o.connect(g); g.connect(outNode(pan + (i - 2) * 0.14));
      bindAutoDisconnect(o, [o, g]);
      o.start(st); o.stop(st + 0.38);
    });
    vibe([12, 24, 16]);
  }

  function bombFuse(pan = 0) {
    const c = ensure(); if (!c || muted || !whiteBuf) return;
    const t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = whiteBuf;
    const flt = c.createBiquadFilter(); flt.type = 'bandpass';
    flt.frequency.setValueAtTime(3400, t); flt.frequency.linearRampToValueAtTime(5800, t + 0.22);
    flt.Q.value = 3.2;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    src.connect(flt); flt.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(src, [src, flt, g]);
    src.start(t, Math.random() * 0.4, 0.26);
  }

  function bombCartoonBoom(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 搞笑 Q 弹卡通“砰-啵!”
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(190, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.28);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    o.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(o, [o, g]);
    o.start(t); o.stop(t + 0.34);
    if (pinkBuf) {
      const src = c.createBufferSource(); src.buffer = pinkBuf;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(180, t + 0.35);
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.26, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      src.connect(lp); lp.connect(ng); ng.connect(outNode(pan));
      bindAutoDisconnect(src, [src, lp, ng]);
      src.start(t, Math.random() * 0.3, 0.38);
    }
    vibe([28, 30, 18]);
  }

  function screwUnscrew(pitch = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    for (let i = 0; i < 4; i++) {
      const st = t + i * 0.032;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime((720 + i * 165) * pitch, st);
      o.frequency.exponentialRampToValueAtTime((420 + i * 110) * pitch, st + 0.025);
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800 * pitch; bp.Q.value = 2.4;
      g.gain.setValueAtTime(0.11, st); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.028);
      o.connect(bp); bp.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(o, [o, bp, g]);
      o.start(st); o.stop(st + 0.032);
    }
    vibe(10);
  }

  function boardDrop(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    [0, 0.08, 0.14].forEach((dt, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(240 - i * 45, t + dt);
      o.frequency.exponentialRampToValueAtTime(95, t + dt + 0.07);
      g.gain.setValueAtTime(0.16 / (i + 1), t + dt);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.08);
      o.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(o, [o, g]);
      o.start(t + dt); o.stop(t + dt + 0.09);
    });
    vibe(14);
  }

  // 深度清洁修复 3 工具独立柔和拟真音效（刮泥铲 / 泡沫刷 / 高压水枪聚束水柱，连滑衔接顺滑不爆响！）
  function cleanScrub(toolOrVel = 'scrape', intensityOrPan = 0.9, panArg) {
    const c = ensure(); if (!c || muted || !whiteBuf) return;
    let tool = 'scrape', intensity = 0.9, pan = 0;
    if (typeof toolOrVel === 'string') {
      tool = toolOrVel;
      intensity = Math.max(0.35, Math.min(1.15, Number(intensityOrPan) || 0.9));
      pan = Number(panArg) || 0;
    } else {
      const v = Number(toolOrVel) || 0.7;
      tool = v >= 0.95 ? 'rinse' : 'scrape';
      intensity = Math.max(0.45, Math.min(1.0, v));
      pan = Number(intensityOrPan) || 0;
    }
    const t = c.currentTime;
    const pBuf = pinkBuf || whiteBuf;
    const dest = outNode(pan);

    if (tool === 'foam') {
      // ② 泡沫刷：柔和软毛打泡「沙沙」+ 3 颗轻脆绵密微泡「啵」
      const dur = 0.125;
      const s1 = c.createBufferSource(); s1.buffer = pBuf;
      const bp1 = c.createBiquadFilter(); bp1.type = 'bandpass';
      bp1.frequency.setValueAtTime(1120, t); bp1.frequency.exponentialRampToValueAtTime(740, t + dur); bp1.Q.value = 1.25;
      const s2 = c.createBufferSource(); s2.buffer = whiteBuf;
      const bp2 = c.createBiquadFilter(); bp2.type = 'bandpass';
      bp2.frequency.setValueAtTime(2750, t); bp2.frequency.exponentialRampToValueAtTime(1950, t + dur); bp2.Q.value = 1.15;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800;
      const g1 = c.createGain(), g2 = c.createGain(), mg = c.createGain();
      g1.gain.value = 0.72; g2.gain.value = 0.36;
      mg.gain.setValueAtTime(0.0008, t);
      mg.gain.linearRampToValueAtTime(0.072 * intensity, t + 0.018);
      mg.gain.exponentialRampToValueAtTime(0.0004, t + dur);
      s1.connect(bp1); bp1.connect(g1); g1.connect(lp);
      s2.connect(bp2); bp2.connect(g2); g2.connect(lp);
      lp.connect(mg); mg.connect(dest);
      bindAutoDisconnect(s1, [s1, bp1, g1]);
      bindAutoDisconnect(s2, [s2, bp2, g2, lp, mg]);
      s1.start(t, Math.random() * 0.45, dur + 0.015);
      s2.start(t, Math.random() * 0.45, dur + 0.015);
      // 3 颗轻柔微泡破裂泛音
      [[0.016, 1780], [0.052, 2320], [0.086, 2040]].forEach(([dt, f]) => {
        const o = c.createOscillator(), og = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * 0.85, t + dt);
        o.frequency.exponentialRampToValueAtTime(f * 1.28, t + dt + 0.014);
        og.gain.setValueAtTime(0.0005, t + dt);
        og.gain.linearRampToValueAtTime(0.015 * intensity, t + dt + 0.003);
        og.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.019);
        o.connect(og); og.connect(dest);
        bindAutoDisconnect(o, [o, og]);
        o.start(t + dt); o.stop(t + dt + 0.022);
      });
      return;
    }

    if (tool === 'rinse' || tool === 'turbo') {
      // ③ 高压水枪：真实高压细喷嘴聚束水柱冲刷「嗤——哗沙沙」（平滑渐入渐出 + 44Hz 高压泵细微脉动，连滑自然连成柔和逼真水柱！）
      const dur = 0.155;
      const boost = tool === 'turbo' ? 1.12 : 1.0;
      const mg = c.createGain();
      mg.gain.setValueAtTime(0.0008, t);
      mg.gain.linearRampToValueAtTime(0.088 * intensity * boost, t + 0.026);
      mg.gain.setValueAtTime(0.084 * intensity * boost, t + dur - 0.050);
      mg.gain.exponentialRampToValueAtTime(0.0004, t + dur);
      mg.connect(dest);

      // 细微高压泵湍流微颤（44Hz 极浅调制，逼真加压水柱脉动）
      const lfo = c.createOscillator(), lfoG = c.createGain();
      lfo.type = 'sine'; lfo.frequency.value = 44;
      lfoG.gain.value = 0.0075 * intensity * boost;
      lfo.connect(lfoG); lfoG.connect(mg.gain);
      bindAutoDisconnect(lfo, [lfo, lfoG]);
      lfo.start(t); lfo.stop(t + dur + 0.015);

      // 频带 1：喷嘴高压细雾嘶鸣 (2350–5400Hz)
      const sHi = c.createBufferSource(); sHi.buffer = whiteBuf;
      const hpHi = c.createBiquadFilter(); hpHi.type = 'highpass'; hpHi.frequency.value = 2350;
      const lpHi = c.createBiquadFilter(); lpHi.type = 'lowpass'; lpHi.frequency.value = 5400;
      const gHi = c.createGain(); gHi.gain.value = 0.36;
      sHi.connect(hpHi); hpHi.connect(lpHi); lpHi.connect(gHi); gHi.connect(mg);
      bindAutoDisconnect(sHi, [sHi, hpHi, lpHi, gHi]);
      sHi.start(t, Math.random() * 0.45, dur + 0.015);

      // 频带 2：扇形水柱中频主体 (950–2600Hz)
      const sMid = c.createBufferSource(); sMid.buffer = pBuf;
      const bpMid = c.createBiquadFilter(); bpMid.type = 'bandpass'; bpMid.frequency.value = 1620; bpMid.Q.value = 0.92;
      const gMid = c.createGain(); gMid.gain.value = 0.52;
      sMid.connect(bpMid); bpMid.connect(gMid); gMid.connect(mg);
      bindAutoDisconnect(sMid, [sMid, bpMid, gMid]);
      sMid.start(t, Math.random() * 0.45, dur + 0.015);

      // 频带 3：水柱拍击物件低频冲刷体 (420–1050Hz)
      const sLo = c.createBufferSource(); sLo.buffer = pBuf;
      const bpLo = c.createBiquadFilter(); bpLo.type = 'bandpass'; bpLo.frequency.value = 680; bpLo.Q.value = 1.05;
      const gLo = c.createGain(); gLo.gain.value = 0.34;
      sLo.connect(bpLo); bpLo.connect(gLo); gLo.connect(mg);
      bindAutoDisconnect(sLo, [sLo, bpLo, gLo, mg]);
      sLo.start(t, Math.random() * 0.45, dur + 0.015);
      return;
    }

    // ① 刮泥铲：清晰厚实的铲刀刮泥摩擦声（提升手机外放中高频刮擦存在感）
    const dur = 0.128;
    const s1 = c.createBufferSource(); s1.buffer = pBuf;
    const bp1 = c.createBiquadFilter(); bp1.type = 'bandpass';
    bp1.frequency.setValueAtTime(920, t); bp1.frequency.exponentialRampToValueAtTime(560, t + dur); bp1.Q.value = 1.25;
    const s2 = c.createBufferSource(); s2.buffer = whiteBuf;
    const bp2 = c.createBiquadFilter(); bp2.type = 'bandpass';
    bp2.frequency.setValueAtTime(2250, t); bp2.frequency.exponentialRampToValueAtTime(1480, t + dur); bp2.Q.value = 1.35;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
    const g1 = c.createGain(), g2 = c.createGain(), mg = c.createGain();
    g1.gain.value = 0.95; g2.gain.value = 0.56;
    mg.gain.setValueAtTime(0.001, t);
    mg.gain.linearRampToValueAtTime(0.155 * intensity, t + 0.014);
    mg.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    s1.connect(bp1); bp1.connect(g1); g1.connect(lp);
    s2.connect(bp2); bp2.connect(g2); g2.connect(lp);
    lp.connect(mg); mg.connect(dest);
    bindAutoDisconnect(s1, [s1, bp1, g1]);
    bindAutoDisconnect(s2, [s2, bp2, g2, lp, mg]);
    s1.start(t, Math.random() * 0.45, dur + 0.015);
    s2.start(t, Math.random() * 0.45, dur + 0.015);
  }

  function mergePop(tier = 1, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const base = 280 * Math.pow(1.12, Math.min(10, tier));
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(base * 0.75, t);
    o.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.08);
    o.frequency.exponentialRampToValueAtTime(base * 1.15, t + 0.16);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(o, [o, g]);
    o.start(t); o.stop(t + 0.24);
    vibe(14);
  }

  function popcornPop(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    const f0 = 360 + Math.random() * 240;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(920 + Math.random() * 420, t + 0.022);
    o.frequency.exponentialRampToValueAtTime(160, t + 0.055);
    g.gain.setValueAtTime(0.24, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.062);
    o.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(o, [o, g]);
    o.start(t); o.stop(t + 0.068);
    if (whiteBuf) {
      const s = c.createBufferSource(); s.buffer = whiteBuf;
      const bp = c.createBiquadFilter(); bp.type = 'highpass'; bp.frequency.value = 1900;
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.18, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
      s.connect(bp); bp.connect(ng); ng.connect(outNode(pan));
      bindAutoDisconnect(s, [s, bp, ng]);
      s.start(t, Math.random() * 0.5, 0.042);
    }
    vibe(9);
  }

  function bubbleBlow(size = 0.5, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    const f = 540 - Math.min(1, size) * 280;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.38, t + 0.085);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    o.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(o, [o, g]);
    o.start(t); o.stop(t + 0.12);
  }

  function sandTrickle(pan = 0, mat = 'fine') {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    if (mat === 'oil') {
      // 深海慢流油滴：柔和共鸣水滴啵噗声（bloop）
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      const baseF = 290 + Math.random() * 140;
      o.frequency.setValueAtTime(baseF, t);
      o.frequency.exponentialRampToValueAtTime(baseF * 1.95, t + 0.095);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      o.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(o, [o, g]);
      o.start(t); o.stop(t + 0.14);
      return;
    }
    if (mat === 'crystal') {
      // 碎晶彩珠：清脆剔透碎玻璃叮铃碰撞声
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      const f = 2200 + Math.random() * 2400;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.92, t + 0.065);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.048, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
      o.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(o, [o, g]);
      o.start(t); o.stop(t + 0.08);
      return;
    }
    if (!whiteBuf) return;
    const src = c.createBufferSource(); src.buffer = whiteBuf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass';
    const g = c.createGain();
    if (mat === 'ferro') {
      // 黑曜磁铁沙：厚重金属铁屑沙沙摩擦 + 微弱低频磁力嗡鸣
      bp.frequency.setValueAtTime(1900 + Math.random() * 1400, t); bp.Q.value = 3.2;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.062, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
      const hum = c.createOscillator(), hg = c.createGain();
      hum.type = 'sine'; hum.frequency.setValueAtTime(128 + Math.random() * 24, t);
      hg.gain.setValueAtTime(0.0001, t);
      hg.gain.linearRampToValueAtTime(0.028, t + 0.015);
      hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      hum.connect(hg); hg.connect(outNode(pan));
      bindAutoDisconnect(hum, [hum, hg]);
      hum.start(t); hum.stop(t + 0.095);
    } else {
      // 鎏金细沙：细腻轻盈石英细沙沙沙声
      bp.frequency.setValueAtTime(5200 + Math.random() * 2400, t); bp.Q.value = 2.6;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.045, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    }
    src.connect(bp); bp.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(src, [src, bp, g]);
    src.start(t, Math.random() * 0.6, 0.095);
  }

  function snowCarve(vel = 0.6, pan = 0) {
    const c = ensure(); if (!c || muted || !whiteBuf) return;
    const t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = whiteBuf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100 + Math.min(1, vel) * 1400, t); bp.Q.value = 1.9;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11 + Math.min(0.12, vel * 0.1), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
    src.connect(bp); bp.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(src, [src, bp, g]);
    src.start(t, Math.random() * 0.6, 0.095);
  }

  function torchRoar(pan = 0) {
    const c = ensure(); if (!c || muted || !pinkBuf) return;
    const t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = pinkBuf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(480 + Math.random() * 220, t); bp.Q.value = 0.9;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.13, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    src.connect(bp); bp.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(src, [src, bp, g]);
    src.start(t, Math.random() * 0.5, 0.18);
  }

  function forgeQuench(pan = 0) {
    const c = ensure(); if (!c || muted || !whiteBuf) return;
    const t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = whiteBuf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3800, t); bp.frequency.exponentialRampToValueAtTime(1200, t + 0.65);
    bp.Q.value = 1.2;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
    src.connect(bp); bp.connect(g); g.connect(outNode(pan));
    bindAutoDisconnect(src, [src, bp, g]);
    src.start(t, 0, 0.75);
    vibe([18, 22, 14]);
  }

  function waxSealStamp(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const dest = outNode(pan);

    // 1. t+0.00s：黄铜印章起手轻落风声与木柄轻叩（立刻给按压反馈，告别无声空等！）
    if (pinkBuf) {
      const ws = c.createBufferSource(); ws.buffer = pinkBuf;
      const wbp = c.createBiquadFilter(); wbp.type = 'bandpass';
      wbp.frequency.setValueAtTime(1400, t); wbp.frequency.exponentialRampToValueAtTime(520, t + 0.16);
      wbp.Q.value = 1.6;
      const wg = c.createGain();
      wg.gain.setValueAtTime(0.001, t);
      wg.gain.linearRampToValueAtTime(0.14, t + 0.04);
      wg.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      ws.connect(wbp); wbp.connect(wg); wg.connect(dest);
      bindAutoDisconnect(ws, [ws, wbp, wg]);
      ws.start(t, Math.random() * 0.3, 0.20);
    }

    // 2. t+0.20s（精确对齐 wxStampAnim=0.34 触蜡瞬间）：沉稳花梨木+实心黄铜落印重咚 + 金属泛音 + 热蜡挤边噗嗤！
    const tHit = t + 0.20;
    const body = c.createOscillator(), bg = c.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(290, tHit);
    body.frequency.exponentialRampToValueAtTime(92, tHit + 0.15);
    bg.gain.setValueAtTime(0.001, tHit);
    bg.gain.linearRampToValueAtTime(0.46, tHit + 0.012);
    bg.gain.exponentialRampToValueAtTime(0.0001, tHit + 0.22);
    body.connect(bg); bg.connect(dest);
    bindAutoDisconnect(body, [body, bg]);
    body.start(tHit); body.stop(tHit + 0.24);

    // 实心黄铜章头短促清脆金属泛音（手机/笔记本扬声器清晰可听！）
    [1180, 1890].forEach((freq, idx) => {
      const mo = c.createOscillator(), mg = c.createGain();
      mo.type = 'sine';
      mo.frequency.setValueAtTime(freq, tHit);
      mo.frequency.exponentialRampToValueAtTime(freq * 0.96, tHit + 0.14);
      mg.gain.setValueAtTime(0.001, tHit);
      mg.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.08, tHit + 0.006);
      mg.gain.exponentialRampToValueAtTime(0.0001, tHit + 0.15);
      mo.connect(mg); mg.connect(dest);
      bindAutoDisconnect(mo, [mo, mg]);
      mo.start(tHit); mo.stop(tHit + 0.17);
    });

    // 熔融火漆蜡被铜章压开挤出圆润厚边的黏稠“噗滋”挤压音
    if (pinkBuf) {
      const sq = c.createBufferSource(); sq.buffer = pinkBuf;
      const sbp = c.createBiquadFilter(); sbp.type = 'bandpass';
      sbp.frequency.setValueAtTime(980, tHit + 0.01);
      sbp.frequency.exponentialRampToValueAtTime(380, tHit + 0.22);
      sbp.Q.value = 2.2;
      const sg = c.createGain();
      sg.gain.setValueAtTime(0.001, tHit + 0.01);
      sg.gain.linearRampToValueAtTime(0.32, tHit + 0.045);
      sg.gain.exponentialRampToValueAtTime(0.0001, tHit + 0.24);
      sq.connect(sbp); sbp.connect(sg); sg.connect(dest);
      bindAutoDisconnect(sq, [sq, sbp, sg]);
      sq.start(tHit + 0.01, Math.random() * 0.4, 0.26);
    }

    // 3. t+0.47s（精确对齐 wxStampAnim=0.62 抬章揭印瞬间）：火漆冷却脱模清脆“啵哒”吸力回弹声！
    const tLift = t + 0.47;
    if (pinkBuf) {
      const pl = c.createBufferSource(); pl.buffer = pinkBuf;
      const pbp = c.createBiquadFilter(); pbp.type = 'bandpass';
      pbp.frequency.setValueAtTime(2200, tLift); pbp.Q.value = 2.6;
      const pg = c.createGain();
      pg.gain.setValueAtTime(0.001, tLift);
      pg.gain.linearRampToValueAtTime(0.20, tLift + 0.012);
      pg.gain.exponentialRampToValueAtTime(0.0001, tLift + 0.075);
      pl.connect(pbp); pbp.connect(pg); pg.connect(dest);
      bindAutoDisconnect(pl, [pl, pbp, pg]);
      pl.start(tLift, Math.random() * 0.4, 0.09);
    }
    const pop = c.createOscillator(), popG = c.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(340, tLift + 0.01);
    pop.frequency.exponentialRampToValueAtTime(660, tLift + 0.045);
    pop.frequency.exponentialRampToValueAtTime(240, tLift + 0.095);
    popG.gain.setValueAtTime(0.001, tLift + 0.01);
    popG.gain.linearRampToValueAtTime(0.28, tLift + 0.025);
    popG.gain.exponentialRampToValueAtTime(0.0001, tLift + 0.11);
    pop.connect(popG); popG.connect(dest);
    bindAutoDisconnect(pop, [pop, popG]);
    pop.start(tLift + 0.01); pop.stop(tLift + 0.13);

    vibe([14, 30, 22]);
  }

  function eraserSlice(vel = 0.7, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    // 软橡皮特有的低阻尼轻涩切割摩擦 + 尾端“噗”弹开
    if (pinkBuf) {
      const src = c.createBufferSource(); src.buffer = pinkBuf;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.setValueAtTime(880 + vel * 680, t); bp.Q.value = 2.8;
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      src.connect(bp); bp.connect(g); g.connect(outNode(pan));
      bindAutoDisconnect(src, [src, bp, g]);
      src.start(t, Math.random() * 0.4, 0.16);
    }
    const o = c.createOscillator(), og = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(220, t + 0.08);
    o.frequency.exponentialRampToValueAtTime(125, t + 0.15);
    og.gain.setValueAtTime(0.001, t + 0.08);
    og.gain.linearRampToValueAtTime(0.11, t + 0.09);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    o.connect(og); og.connect(outNode(pan));
    bindAutoDisconnect(o, [o, og]);
    o.start(t + 0.08); o.stop(t + 0.18);
    vibe(10);
  }

  // ==================== 阳光真猫客厅 ASMR 立体声拟音引擎（V4 轻柔悦耳四猫差异化声线，彻底告别闷哑“嗯嗯”与吵闹） ====================
  const CAT_VOICE_PROFILES = {
    // 1. 小灰灰（英短蓝猫）：软糯清甜短促「咪呀~」，柔和圆润带一点可爱起音轻弹
    huihui: {
      purrHz: 24.5, purrBase: 50, purrAir: 380,
      f0: 590, startMul: 0.86, peakMul: 1.34, endMul: 1.04, dur: 0.27,
      f1: [980, 1520, 1060], f2: [2200, 2980, 2150],
      harm: [1.0, 0.52, 0.24, 0.10], breath: 0.012, style: 'soft_curl', gain: 0.062,
    },
    // 2. 金点点（英短橘白）：元气活泼双音节「咪！呀~」，清亮俏皮小夹子，两声错落超好听
    diandian: {
      purrHz: 26.8, purrBase: 56, purrAir: 480,
      f0: 780, startMul: 0.90, peakMul: 1.38, endMul: 1.15, dur: 0.22,
      f1: [1220, 1880, 1340], f2: [2650, 3450, 2550],
      harm: [1.0, 0.62, 0.32, 0.14], breath: 0.014, style: 'double_chirp', gain: 0.056,
    },
    // 3. 糯米（海双布偶）：轻柔仙女气声小奶音「咪——呜~」，高挑空灵纯正弦甜软感
    nuomi: {
      purrHz: 27.5, purrBase: 62, purrAir: 540,
      f0: 910, startMul: 0.94, peakMul: 1.22, endMul: 0.86, dur: 0.38,
      f1: [1350, 1920, 1180], f2: [2850, 3600, 2450],
      harm: [1.0, 0.34, 0.12, 0.04], breath: 0.022, style: 'fairy_sigh', gain: 0.054,
    },
    // 4. 墨墨（琥珀黑猫）：优雅傲娇上挑疑问尾音「喵~嗯？」，音调先扬后落再轻挑，极富辨识度
    momo: {
      purrHz: 24.0, purrBase: 48, purrAir: 360,
      f0: 640, startMul: 0.88, peakMul: 1.30, endMul: 1.22, dur: 0.34,
      f1: [1060, 1660, 1280], f2: [2380, 3150, 2600],
      harm: [1.0, 0.58, 0.28, 0.12], breath: 0.015, style: 'question_wave', gain: 0.058,
    },
  };

  function resolveCatVoice(profileOrPitch) {
    if (typeof profileOrPitch === 'string' && CAT_VOICE_PROFILES[profileOrPitch]) {
      return CAT_VOICE_PROFILES[profileOrPitch];
    }
    const mul = Number(profileOrPitch) || 1.0;
    const base = CAT_VOICE_PROFILES.huihui;
    return { ...base, f0: 660 * mul };
  }

  // 微信原生高清猫呼噜 MP3 双槽池 + 海外 Web Audio 实录猫呼噜解码播放（与抖音版 100% 同源，手机外放/桌面端均清晰饱满，异常自动降级加强版合成呼噜）
  const wxPurrPool = [];
  let wxPurrCursor = 0;
  let wxPurrDisabled = false;
  let lastWxPurrMs = 0;

  let webPurrBuf = null;
  let webPurrBufCtx = null;
  let webPurrRawAb = null;
  let webPurrLoading = false;
  let webPurrFailed = false;
  let lastWebPurrMs = 0;
  let activeWebPurrSrc = null;

  function stopWxPurrPool() {
    for (let i = 0; i < wxPurrPool.length; i++) {
      try { wxPurrPool[i] && wxPurrPool[i].stop(); } catch (_) {}
    }
    if (activeWebPurrSrc) {
      try { activeWebPurrSrc.stop(); } catch (_) {}
      activeWebPurrSrc = null;
    }
  }

  function decodeWebPurr(c, ab) {
    if (!c || !ab || typeof c.decodeAudioData !== 'function') return;
    webPurrLoading = true;
    const copy = typeof ab.slice === 'function' ? ab.slice(0) : ab;
    new Promise((res, rej) => {
      try {
        const p = c.decodeAudioData(copy, res, rej);
        if (p && typeof p.then === 'function') p.then(res, rej);
      } catch (e) { rej(e); }
    }).then(buf => {
      webPurrBuf = buf;
      webPurrBufCtx = c;
      webPurrLoading = false;
    }).catch(() => {
      webPurrLoading = false;
      webPurrFailed = true;
    });
  }

  function loadWebPurrMp3(c) {
    if (webPurrLoading || webPurrFailed || !c) return;
    if (webPurrBuf && webPurrBufCtx === c) return;
    if (webPurrRawAb) { decodeWebPurr(c, webPurrRawAb); return; }
    if (typeof fetch !== 'function' || typeof c.decodeAudioData !== 'function') {
      webPurrFailed = true;
      return;
    }
    webPurrLoading = true;
    fetch('assets/sfx_cat_purr.mp3')
      .then(r => (r && r.ok ? r.arrayBuffer() : Promise.reject(new Error('purr fetch failed'))))
      .then(ab => {
        webPurrRawAb = ab;
        decodeWebPurr(c, ab);
      })
      .catch(() => {
        webPurrLoading = false;
        webPurrFailed = true;
      });
  }

  function playWebPurrMp3(intensity, pan) {
    if (webPurrFailed || muted || bgSuspended) return false;
    if (typeof wx !== 'undefined' && typeof wx.createInnerAudioContext === 'function') return false;
    const c = ensure();
    if (!c || muted) return false;
    if (!webPurrBuf || webPurrBufCtx !== c) {
      loadWebPurrMp3(c);
      return false;
    }
    const now = performance.now();
    if (now - lastWebPurrMs < 460) return true;
    lastWebPurrMs = now;
    try {
      const t = c.currentTime, dest = outNode(pan);
      const src = c.createBufferSource();
      src.buffer = webPurrBuf;
      const g = c.createGain();
      const gainVal = Math.max(0.42, Math.min(1.30, 0.90 + Math.min(1, intensity) * 0.36));
      const dur = Math.max(0.25, webPurrBuf.duration || 0.8);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(gainVal, t + 0.035);
      g.gain.setValueAtTime(gainVal, t + Math.max(0.08, dur - 0.08));
      g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      src.connect(g); g.connect(dest);
      if (activeWebPurrSrc) {
        try { activeWebPurrSrc.stop(); } catch (_) {}
      }
      activeWebPurrSrc = src;
      bindAutoDisconnect(src, [src, g]);
      const prevEnd = src.onended;
      src.onended = () => {
        if (activeWebPurrSrc === src) activeWebPurrSrc = null;
        if (prevEnd) prevEnd();
      };
      src.start(t);
      return true;
    } catch (_) {
      return false;
    }
  }

  function playWxPurrMp3(intensity) {
    if (wxPurrDisabled || muted || bgSuspended) return false;
    if (typeof wx === 'undefined' || typeof wx.createInnerAudioContext !== 'function') return false;
    const now = performance.now();
    if (now - lastWxPurrMs < 460) return true;
    lastWxPurrMs = now;
    try {
      if (wxPurrPool.length < 2) {
        for (let i = wxPurrPool.length; i < 2; i++) {
          const ctxAud = wx.createInnerAudioContext();
          try { ctxAud.obeyMuteSwitch = false; } catch (_) {}
          ctxAud.src = 'assets_core/sfx_cat_purr.mp3';
          if (typeof ctxAud.onError === 'function') {
            ctxAud.onError(() => { wxPurrDisabled = true; });
          }
          wxPurrPool.push(ctxAud);
        }
      }
      const a = wxPurrPool[wxPurrCursor % wxPurrPool.length];
      wxPurrCursor = (wxPurrCursor + 1) % wxPurrPool.length;
      const targetVol = Math.max(0.15, Math.min(1, volume * Math.min(0.95, 0.68 + Math.min(1, intensity) * 0.28)));
      a.volume = targetVol;
      try { a.stop(); } catch (_) {}
      a.play();
      return true;
    } catch (_) {
      wxPurrDisabled = true;
      return false;
    }
  }

  function catPurr(intensity = 0.85, pan = 0, profile = 'huihui') {
    if (muted || bgSuspended) return;
    if (playWxPurrMp3(intensity) || playWebPurrMp3(intensity, pan)) {
      vibe([6, 38, 6]);
      return;
    }
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime, dest = outNode(pan);
    const vp = resolveCatVoice(profile);
    const dur = 0.72;
    // 手机外放清晰饱满丝绒呼噜兜底（提亮 130~420Hz 胸腔泛音与温暖气声，兼顾耳机与手机扬声器！）
    const amp = 0.16 + Math.min(1, intensity) * 0.14;
    const carrier = c.createOscillator(), harm = c.createOscillator(), harmG = c.createGain();
    const warm = c.createOscillator(), warmG = c.createGain();
    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(vp.purrBase * 1.45, t);
    carrier.frequency.linearRampToValueAtTime(vp.purrBase * 1.32, t + dur);
    harm.type = 'triangle';
    harm.frequency.setValueAtTime(vp.purrBase * 2.8, t);
    harmG.gain.value = 0.42;
    warm.type = 'sine';
    warm.frequency.setValueAtTime(vp.purrBase * 4.2, t);
    warmG.gain.value = 0.18;

    const pulseG = c.createGain();
    pulseG.gain.setValueAtTime(0.64, t);
    const lfo = c.createOscillator(), lfoG = c.createGain();
    lfo.type = 'sine'; lfo.frequency.setValueAtTime(vp.purrHz, t);
    lfoG.gain.setValueAtTime(0.32, t);
    lfo.connect(lfoG); lfoG.connect(pulseG.gain);

    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(420, t);
    const envG = c.createGain();
    envG.gain.setValueAtTime(0.0005, t);
    envG.gain.linearRampToValueAtTime(amp, t + 0.12);
    envG.gain.linearRampToValueAtTime(amp * 0.85, t + dur * 0.74);
    envG.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    carrier.connect(lp); harm.connect(harmG); harmG.connect(lp); warm.connect(warmG); warmG.connect(lp);
    lp.connect(pulseG); pulseG.connect(envG); envG.connect(dest);
    bindAutoDisconnect(carrier, [carrier, harm, harmG, warm, warmG, lfo, lfoG, lp, pulseG, envG]);
    carrier.start(t); harm.start(t); warm.start(t); lfo.start(t);
    carrier.stop(t + dur + 0.04); harm.stop(t + dur + 0.04); warm.stop(t + dur + 0.04); lfo.stop(t + dur + 0.04);

    if (pinkBuf) {
      const br = c.createBufferSource(); br.buffer = pinkBuf;
      const bbp = c.createBiquadFilter(); bbp.type = 'bandpass';
      bbp.frequency.setValueAtTime(vp.purrAir, t); bbp.Q.value = 0.95;
      const brPulse = c.createGain(); brPulse.gain.setValueAtTime(0.68, t);
      const brLfo = c.createOscillator(), brLfoG = c.createGain();
      brLfo.type = 'sine'; brLfo.frequency.setValueAtTime(vp.purrHz, t);
      brLfoG.gain.setValueAtTime(0.28, t);
      brLfo.connect(brLfoG); brLfoG.connect(brPulse.gain);
      const bg = c.createGain();
      bg.gain.setValueAtTime(0.0005, t);
      bg.gain.linearRampToValueAtTime(amp * 0.88, t + 0.14);
      bg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      br.connect(bbp); bbp.connect(brPulse); brPulse.connect(bg); bg.connect(dest);
      bindAutoDisconnect(br, [br, bbp, brLfo, brLfoG, brPulse, bg]);
      br.start(t, Math.random() * 0.4, dur + 0.03);
      brLfo.start(t); brLfo.stop(t + dur + 0.03);
    }
    vibe([6, 38, 6]);
  }

  function catMeow(profileOrPitch = 'huihui', pan = 0, mood = 'greet') {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime, dest = outNode(pan);
    const vp = resolveCatVoice(profileOrPitch);
    const jitter = 0.96 + Math.random() * 0.08;
    const isChirp = mood === 'chirp' || mood === 'play';
    const isHappy = mood === 'happy';
    const dur = isChirp ? vp.dur * 0.72 : (isHappy ? vp.dur * 1.08 : vp.dur);
    const f0 = vp.f0 * jitter * (isChirp ? 1.09 : 1.0);

    // 4 阶纯正弦加法谐波发声 + 张口元音平滑开合（m→i→a→u），清甜悦耳零“嗯嗯”闷哑感，ASMR 轻柔音量绝不吵闹！
    const playSyllable = (startT, sDur, baseF, gainScale = 1.0, modeStyle = vp.style) => {
      const mix = c.createGain();
      mix.gain.value = 1.0;
      const nodes = [mix];

      const startF = baseF * (vp.startMul || 0.88);
      const peakF = baseF * vp.peakMul;
      const midF = baseF * (modeStyle === 'question_wave' ? 0.98 : (vp.peakMul * 0.90));
      const endF = (isChirp && modeStyle !== 'fairy_sigh') ? baseF * 1.20 : baseF * vp.endMul;

      const harms = vp.harm || [1.0, 0.5, 0.24, 0.10];
      harms.forEach((amp, idx) => {
        const mult = idx + 1;
        const o = c.createOscillator(), og = c.createGain();
        o.type = 'sine';
        og.gain.value = amp;
        o.frequency.setValueAtTime(startF * mult, startT);
        o.frequency.exponentialRampToValueAtTime(peakF * mult, startT + sDur * 0.34);
        if (modeStyle === 'question_wave') {
          o.frequency.exponentialRampToValueAtTime(midF * mult, startT + sDur * 0.68);
          o.frequency.exponentialRampToValueAtTime(endF * mult, startT + sDur);
        } else {
          o.frequency.exponentialRampToValueAtTime(endF * mult, startT + sDur);
        }
        o.connect(og); og.connect(mix);
        o.start(startT); o.stop(startT + sDur + 0.03);
        nodes.push(o, og);
      });

      // 张口元音开合低通（35ms 闭口“m” → 清甜张口“i/a” → 柔和收口“u”，清晰好听绝不闷成“嗯嗯”！）
      const mouthLP = c.createBiquadFilter();
      mouthLP.type = 'lowpass'; mouthLP.Q.value = 1.1;
      mouthLP.frequency.setValueAtTime(950, startT);
      mouthLP.frequency.exponentialRampToValueAtTime(4200, startT + Math.min(0.055, sDur * 0.25));
      mouthLP.frequency.exponentialRampToValueAtTime(1750, startT + sDur);

      // 双并联柔顺 peaking 共振峰（增强清亮元音色彩而不切掉自然泛音）
      const pk1 = c.createBiquadFilter(); pk1.type = 'peaking'; pk1.Q.value = 2.4; pk1.gain.value = 6.5;
      pk1.frequency.setValueAtTime(vp.f1[0] * jitter, startT);
      pk1.frequency.exponentialRampToValueAtTime(vp.f1[1] * jitter, startT + sDur * 0.36);
      pk1.frequency.exponentialRampToValueAtTime(vp.f1[2] * jitter, startT + sDur);

      const pk2 = c.createBiquadFilter(); pk2.type = 'peaking'; pk2.Q.value = 3.0; pk2.gain.value = 5.0;
      pk2.frequency.setValueAtTime(vp.f2[0] * jitter, startT);
      pk2.frequency.exponentialRampToValueAtTime(vp.f2[1] * jitter, startT + sDur * 0.36);
      pk2.frequency.exponentialRampToValueAtTime(vp.f2[2] * jitter, startT + sDur);

      const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.setValueAtTime(420, startT);
      const env = c.createGain();
      const peakGain = (vp.gain || 0.058) * gainScale;
      env.gain.setValueAtTime(0.0005, startT);
      env.gain.linearRampToValueAtTime(peakGain, startT + Math.min(0.042, sDur * 0.22));
      env.gain.linearRampToValueAtTime(peakGain * 0.72, startT + sDur * 0.68);
      env.gain.exponentialRampToValueAtTime(0.0001, startT + sDur);

      mix.connect(mouthLP); mouthLP.connect(pk1); pk1.connect(pk2); pk2.connect(hp); hp.connect(env); env.connect(dest);
      nodes.push(mouthLP, pk1, pk2, hp, env);
      bindAutoDisconnect(nodes[1], nodes);

      // 丝绒轻气声（让糯米的仙女小奶音和每只猫尾音更真实温柔）
      if (pinkBuf && vp.breath > 0) {
        const bn = c.createBufferSource(); bn.buffer = pinkBuf;
        const bbp = c.createBiquadFilter(); bbp.type = 'bandpass';
        bbp.frequency.setValueAtTime(vp.f2[1] * 0.92, startT); bbp.Q.value = 2.2;
        const bg = c.createGain();
        bg.gain.setValueAtTime(0.0004, startT);
        bg.gain.linearRampToValueAtTime(vp.breath * gainScale, startT + sDur * 0.26);
        bg.gain.exponentialRampToValueAtTime(0.0001, startT + sDur);
        bn.connect(bbp); bbp.connect(bg); bg.connect(dest);
        bindAutoDisconnect(bn, [bn, bbp, bg]);
        bn.start(startT, Math.random() * 0.4, sDur + 0.02);
      }
    };

    if (vp.style === 'double_chirp') {
      // 金点点专属：清脆欢快的双音节「咪！呀~」
      playSyllable(t, dur * 0.56, f0 * 0.95, 0.85, 'double_chirp');
      if (!isChirp || Math.random() < 0.65) {
        playSyllable(t + dur * 0.72, dur * 0.88, f0 * 1.12, 1.0, 'double_chirp');
      }
    } else if (vp.style === 'soft_curl') {
      // 小灰灰专属：极轻弹舌起音 + 软糯单音「咪呀~」
      playSyllable(t, dur, f0, 1.0, 'soft_curl');
    } else {
      // 糯米空灵仙女气声长音 / 墨墨优雅上挑疑问音
      playSyllable(t, dur, f0, 1.0, vp.style);
    }
    vibe(4);
  }

  function catMouseSqueak(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime, dest = outNode(pan);
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1950, t);
    o.frequency.exponentialRampToValueAtTime(3250, t + 0.045);
    o.frequency.exponentialRampToValueAtTime(2200, t + 0.095);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.085, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.105);
    o.connect(g); g.connect(dest);
    bindAutoDisconnect(o, [o, g]);
    o.start(t); o.stop(t + 0.12);
    vibe(5);
  }

  function catElasticTwang(tension = 0.6, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime, dest = outNode(pan);
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle';
    const f = 190 + Math.min(1, tension) * 210;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.35, t + 0.07);
    o.frequency.exponentialRampToValueAtTime(f * 0.85, t + 0.16);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.065 * (0.5 + tension * 0.5), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g); g.connect(dest);
    bindAutoDisconnect(o, [o, g]);
    o.start(t); o.stop(t + 0.20);
  }

  function catBellJingle(vel = 0.75, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime, dest = outNode(pan);
    const amp = 0.06 + Math.min(1, vel) * 0.08;
    [3320, 4890, 6240, 7610].forEach((freq, idx) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 60, t + idx * 0.006);
      g.gain.setValueAtTime(0.001, t + idx * 0.006);
      g.gain.linearRampToValueAtTime(amp * (idx < 2 ? 1 : 0.55), t + idx * 0.006 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16 + idx * 0.025);
      o.connect(g); g.connect(dest);
      bindAutoDisconnect(o, [o, g]);
      o.start(t + idx * 0.006); o.stop(t + 0.22 + idx * 0.025);
    });
  }

  function catScratchCardboard(vel = 0.85, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime, dest = outNode(pan);
    // 瓦楞纸猫抓板高频沙沙抓挠 + 纸箱空腔低频共鸣
    for (let k = 0; k < 2; k++) {
      const tk = t + k * 0.065;
      if (pinkBuf) {
        const src = c.createBufferSource(); src.buffer = pinkBuf;
        const bp = c.createBiquadFilter(); bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1750 + k * 480 + vel * 420, tk); bp.Q.value = 1.9;
        const g = c.createGain();
        g.gain.setValueAtTime(0.001, tk);
        g.gain.linearRampToValueAtTime(0.24 * (0.65 + vel * 0.45), tk + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, tk + 0.11);
        src.connect(bp); bp.connect(g); g.connect(dest);
        bindAutoDisconnect(src, [src, bp, g]);
        src.start(tk, Math.random() * 0.4, 0.12);
      }
      const box = c.createOscillator(), bg = c.createGain();
      box.type = 'triangle';
      box.frequency.setValueAtTime(215 - k * 25, tk);
      box.frequency.exponentialRampToValueAtTime(98, tk + 0.07);
      bg.gain.setValueAtTime(0.001, tk);
      bg.gain.linearRampToValueAtTime(0.14, tk + 0.008);
      bg.gain.exponentialRampToValueAtTime(0.0001, tk + 0.085);
      box.connect(bg); bg.connect(dest);
      bindAutoDisconnect(box, [box, bg]);
      box.start(tk); box.stop(tk + 0.10);
    }
    vibe([12, 22, 14]);
  }

  function catBrushFur(vel = 0.7, pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime, dest = outNode(pan);
    if (pinkBuf) {
      const src = c.createBufferSource(); src.buffer = pinkBuf;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1350, t);
      bp.frequency.exponentialRampToValueAtTime(2650, t + 0.16);
      bp.Q.value = 1.6;
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16 * (0.6 + vel * 0.5), t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.21);
      src.connect(bp); bp.connect(g); g.connect(dest);
      bindAutoDisconnect(src, [src, bp, g]);
      src.start(t, Math.random() * 0.4, 0.23);
    }
    vibe(8);
  }

  function catBoxRustle(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime, dest = outNode(pan);
    const th = c.createOscillator(), tg = c.createGain();
    th.type = 'sine';
    th.frequency.setValueAtTime(148, t); th.frequency.exponentialRampToValueAtTime(62, t + 0.12);
    tg.gain.setValueAtTime(0.001, t); tg.gain.linearRampToValueAtTime(0.28, t + 0.012);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    th.connect(tg); tg.connect(dest); bindAutoDisconnect(th, [th, tg]);
    th.start(t); th.stop(t + 0.18);
    if (pinkBuf) {
      const src = c.createBufferSource(); src.buffer = pinkBuf;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(1120, t); bp.Q.value = 1.4;
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.22, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      src.connect(bp); bp.connect(g); g.connect(dest); bindAutoDisconnect(src, [src, bp, g]);
      src.start(t, Math.random() * 0.4, 0.24);
    }
    vibe(15);
  }

  function catTreatCrunch(pan = 0) {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime, dest = outNode(pan);
    [0, 0.11, 0.23].forEach((off, idx) => {
      const tk = t + off;
      if (pinkBuf) {
        const src = c.createBufferSource(); src.buffer = pinkBuf;
        const hp = c.createBiquadFilter(); hp.type = 'bandpass';
        hp.frequency.setValueAtTime(2400 + idx * 320, tk); hp.Q.value = 2.1;
        const g = c.createGain();
        g.gain.setValueAtTime(0.001, tk); g.gain.linearRampToValueAtTime(0.26, tk + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, tk + 0.065);
        src.connect(hp); hp.connect(g); g.connect(dest); bindAutoDisconnect(src, [src, hp, g]);
        src.start(tk, Math.random() * 0.4, 0.08);
      }
    });
    vibe([10, 40, 10, 40, 10]);
  }

  function applyEffectiveMuteState(fromUserGesture = false) {
    muted = !!(userMuted || platformMuted);
    clearTimeout(muteSuspendTimer); muteSuspendTimer = null;
    if (muted) {
      clearPendingSfxTimers();
      clearTimeout(candleCrackleTimer); candleCrackleTimer = null;
      clearTimeout(natureEventTimer); natureEventTimer = null;
      try { if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(0); } catch (_) {}
      if (master && ctx && ctx.state !== 'closed') {
        try {
          master.gain.cancelScheduledValues(ctx.currentTime);
          if (platformMuted) master.gain.setValueAtTime(0, ctx.currentTime);
          else master.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
        } catch (_) {}
      }
      if (ctx && isCtxRunning(ctx) && typeof ctx.suspend === 'function') {
        if (platformMuted) {
          safePromise(ctx.suspend()).catch(() => {});
        } else {
          muteSuspendTimer = setTimeout(() => {
            muteSuspendTimer = null;
            if (muted && ctx && isCtxRunning(ctx) && typeof ctx.suspend === 'function') safePromise(ctx.suspend()).catch(() => {});
          }, 140);
        }
      }
    } else {
      if (fromUserGesture) {
        wakeFromGesture();
      } else if (!bgSuspended && !(typeof document !== 'undefined' && document.hidden)) {
        if (ctx && ctx.state !== 'closed' && !isCtxRunning(ctx) && !resumeInFlight && typeof ctx.resume === 'function') {
          const localCtx = ctx;
          resumeInFlight = true;
          safePromise(localCtx.resume()).then(() => {
            if (ctx !== localCtx) return;
            resumeInFlight = false;
            if (!isCtxRunning(localCtx) || muted) return;
            needsGestureWake = false;
            unlocked = true;
            lastClockWall = performance.now();
            lastClockAudio = localCtx.currentTime || 0;
            frozenStrikes = 0;
            if (master) {
              try {
                master.gain.cancelScheduledValues(localCtx.currentTime);
                master.gain.setValueAtTime(volume, localCtx.currentTime);
              } catch (_) {}
            }
            rearmAmbientDetailTimers();
          }).catch(() => {
            if (ctx === localCtx) resumeInFlight = false;
          });
        }
      }
      if (master && ctx && ctx.state !== 'closed') {
        try {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setTargetAtTime(volume, ctx.currentTime, 0.02);
        } catch (_) {}
      }
      rearmAmbientDetailTimers();
    }
  }

  return {
    unlock: wakeFromGesture,
    wakeFromGesture,
    isHealthy,
    get unlocked() { return unlocked; },
    get muted() { return userMuted; },
    get platformMuted() { return platformMuted; },
    get effectiveMuted() { return muted; },
    setMuted(m) {
      userMuted = !!m;
      if (userMuted) stopWxPurrPool();
      applyEffectiveMuteState(true);
    },
    setPlatformMuted(m) {
      platformMuted = !!m;
      if (platformMuted) stopWxPurrPool();
      applyEffectiveMuteState(false);
    },
    suspendForBg() {
      bgSuspended = true;
      needsGestureWake = true;
      stopWxPurrPool();
      clearTimeout(muteSuspendTimer); muteSuspendTimer = null;
      clearPendingSfxTimers();
      clearTimeout(candleCrackleTimer); candleCrackleTimer = null;
      clearTimeout(natureEventTimer); natureEventTimer = null;
      blenderMotorStop();
      try { if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(0); } catch (_) {}
      if (ctx && isCtxRunning(ctx) && typeof ctx.suspend === 'function') safePromise(ctx.suspend()).catch(() => {});
    },
    resumeFromBg() {
      bgSuspended = false;
      if (!ctx || muted) return;
      if (ctx.state === 'closed') {
        clearAmbientLoopsSync();
        try { ctx.onstatechange = null; } catch (_) {}
        ctx = null;
        if (buildContext()) restoreActiveAmbients();
        return;
      }
      if (isCtxRunning(ctx)) {
        needsGestureWake = false;
        unlocked = true;
        lastClockWall = performance.now();
        lastClockAudio = ctx.currentTime || 0;
        frozenStrikes = 0;
        if (master) {
          try {
            master.gain.cancelScheduledValues(ctx.currentTime);
            master.gain.setTargetAtTime(volume, ctx.currentTime, 0.02);
          } catch (_) {}
        }
        rearmAmbientDetailTimers();
        return;
      }
      needsGestureWake = true;
      const localCtx = ctx;
      if (!resumeInFlight && typeof localCtx.resume === 'function') {
        resumeInFlight = true;
        safePromise(localCtx.resume()).then(() => {
          if (ctx !== localCtx) return;
          resumeInFlight = false;
          if (!isCtxRunning(localCtx) || muted) return;
          needsGestureWake = false;
          unlocked = true;
          lastClockWall = performance.now();
          lastClockAudio = localCtx.currentTime || 0;
          frozenStrikes = 0;
          if (master) {
            try {
              master.gain.cancelScheduledValues(localCtx.currentTime);
              master.gain.setTargetAtTime(volume, localCtx.currentTime, 0.02);
            } catch (_) {}
          }
          rearmAmbientDetailTimers();
        }).catch(() => {
          if (ctx === localCtx) resumeInFlight = false;
        });
      }
    },
    get stereo() { return stereo; },
    setStereo(s) { stereo = !!s; },
    crackle, pop, squish, glazePour, glassSlice, glassClink,
    coconutSlice, earthSlice, claySlice, balloonPump, balloonPop, waterBalloonPop, waterSlosh, beadBounce,
    keyThock, cyberKey, magnetSnap, ratchetTick, pressCreak, flushLock,
    slimePoke, slimeStretch, slimeFold,
    cookieSnap, breadSqueeze, mochiStretch, jamSlosh,
    squishySound, squishyKnead, flowerPluck, flowerPound, flowerCrush,
    waxShellCrack, iceCrystalCrack, bobaPop, taroPasteSquish, fruitSliceSound,
    iceCrack, iceShatter, powderScrape, lipstickSlice,
    slingshotStretch, slingshotRelease, slingshotHit,
    chiveSlice, chiveRegrow, pithPeel, pithSnap, paperTearStep, paperTearFinish, peaSkewer, ceramicClink,
    pencilCrank, pencilWhittle, pencilSnap, tapePeel, tapeSnap, mochiPound,
    syrupDip, sugarSolidify, tanghuluCrack, tanghuluBite, cornKernelPop,
    bagCrinkle, soapSlice, bubblePop, woodenFish, chime,
    fireAmbientStart, fireAmbientUpdate, fireAmbientStop, fireCrackle, fireWoodDrop, fireBlow, fireSparkBurst,
    peelStroke, peelStripSnap, blenderDrop, blenderMotorStart, blenderMotorUpdate, blenderMotorStop, blenderPour,
    eggTap, eggSplitDrop, eggWhisk, nutStrain, nutCrack, nutKernelPop, bellRing,
    stickBend, stickSnap, grindStroke,
    matchStrike, candleSpark, candleLight, candleBlow, candleLoopStart, candleLoopUpdate, candleLoopStop,
    paletteDip, paletteMix,
    veggieChop, veggiePluck,
    natureStart, natureUpdate, natureSetWindow, natureWaveSync, natureAccent, natureStop,
    giftFanfare, bombFuse, bombCartoonBoom, screwUnscrew, boardDrop, cleanScrub, mergePop,
    popcornPop, bubbleBlow, sandTrickle, snowCarve, torchRoar, forgeQuench, waxSealStamp, eraserSlice,
    catPurr, catMeow, catBellJingle, catScratchCardboard, catBrushFur, catBoxRustle, catTreatCrunch, catMouseSqueak, catElasticTwang,
  };
})();


;/*=== growth.js ===*/
/* 免费积分与增长模块 · 每日充足免费积分 + 单局差异化积分消耗 + 广告/积分双解锁 + 分享领积分 + 高清海报 */
const PopGrowth = (() => {
  const UNLOCK_KEY = 'popasmr_unlocked_v3';
  const COINS_KEY = 'popasmr_coins_v2';
  const PROPS_KEY = 'popasmr_props_v1';
  const EQUIP_KEY = 'popasmr_equip_v1';
  const TRIAL_KEY = 'popasmr_trialed_v1';

  const INITIAL_FREE_COINS = 60; // 新玩家首次进入免费体验积分 180💎（约先体验 10~12 局）
  const DAILY_FREE_COINS = 30;    // 每日打卡免费送 80💎（约畅玩 4~6 局）
  const AD_COINS_REWARD = 60;     // 看 1 次免费激励广告领 +60💎
  const SHARE_COINS_REWARD = 30;  // 分享给好友玩领 +30💎
  const WISH_COINS_REWARD = 20;   // 许愿墙写心愿领 +20💎
  const VOTE_COINS_REWARD = 5;    // 许愿墙投票领 +5💎（每日限领 2 次）
  const isEn = () => typeof PopI18n !== 'undefined' && PopI18n.isEn();
  const tr = (zh, en) => (isEn() ? en : zh);
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escHtml = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ESC_MAP[ch]);
  const safeGet = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const safeSet = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  const safeAsmr = (fn, ...args) => {
    try { if (typeof ASMR !== 'undefined' && typeof ASMR[fn] === 'function') ASMR[fn](...args); } catch (_) {}
  };
  const track = (ev, props) => {
    try { if (typeof PopAnalytics !== 'undefined' && PopAnalytics.track) PopAnalytics.track(ev, props); } catch (_) {}
  };

  const SHOP_PROPS = [
    { id: 'knife_fire', slot: 'knife', val: 'fire', name: '1000°C Glowing Blade', desc: 'Slice ASMR · Red-hot glowing blade with flying sparks', price: 200, icon: '🔥', tag: 'Popular' },
    { id: 'knife_laser', slot: 'knife', val: 'laser', name: 'Cyber Laser Blade', desc: 'Slice ASMR · Neon plasma beam cuts right through planets', price: 350, icon: '⚡', tag: 'Epic' },
    { id: 'press_gold', slot: 'press', val: 'gold', name: '24K Gold 100T Press', desc: 'Hydraulic Press · Solid gold ram with 1.8x crush speed', price: 300, icon: '👑', tag: 'VIP' },
    { id: 'jam_glitter', slot: 'glitter', val: 'on', name: 'Galaxy Glitter Jam FX', desc: 'All Squishies · Rainbow cosmic shimmer burst particles', price: 150, icon: '✨', tag: 'Dreamy' },
  ];

  let unlocked = new Set();
  let trialed = new Set();
  try { const rt = JSON.parse(safeGet(TRIAL_KEY) || '[]'); if (Array.isArray(rt)) trialed = new Set(rt); } catch (_) {}
  let ownedProps = new Set();
  let equipped = { knife: 'steel', press: 'steel', glitter: 'off' };
  let coins = INITIAL_FREE_COINS; // 新玩家首次进入赠送 180💎 免费体验积分

  try {
    const raw = JSON.parse(safeGet(UNLOCK_KEY) || '[]');
    if (Array.isArray(raw)) unlocked = new Set(raw);
  } catch (_) {}
  try {
    const raw = JSON.parse(safeGet(PROPS_KEY) || '[]');
    if (Array.isArray(raw)) ownedProps = new Set(raw);
  } catch (_) {}
  try {
    const eq = JSON.parse(safeGet(EQUIP_KEY) || '{}');
    if (eq && typeof eq === 'object') {
      equipped = { knife: eq.knife || 'steel', press: eq.press || 'steel', glitter: eq.glitter || 'off' };
    }
  } catch (_) {}
  try {
    const savedCoins = safeGet(COINS_KEY);
    if (savedCoins !== null) {
      const n = Number(savedCoins);
      coins = Number.isFinite(n) ? Math.max(0, n) : 0;
    }
  } catch (_) {}

  let onStateChange = null;

  function save(reason = 'all') {
    if (reason === 'all' || reason === 'unlock') safeSet(UNLOCK_KEY, JSON.stringify([...unlocked]));
    if (reason === 'all' || reason === 'props') {
      safeSet(PROPS_KEY, JSON.stringify([...ownedProps]));
      safeSet(EQUIP_KEY, JSON.stringify(equipped));
    }
    if (reason === 'all' || reason === 'coins' || reason === 'props') {
      safeSet(COINS_KEY, String(coins));
      if (typeof document !== 'undefined') {
        const lobbyBal = document.getElementById('lobbyCoins');
        if (lobbyBal) lobbyBal.textContent = coins;
        const shopBal = document.getElementById('shopCoinsVal');
        if (shopBal) shopBal.textContent = coins;
      }
    }
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.syncStorage) window.PopOverseasSDK.syncStorage(reason === 'unlock' || reason === 'props');
    onStateChange && onStateChange(reason);
  }

  function isUnlocked(card) {
    if (!card || !card.adLock) return true;
    return unlocked.has(card.id);
  }
  function unlockId(id) { unlocked.add(id); save('unlock'); }
  function hasTried(card) { return !!(card && trialed.has(card.id)); }
  function hasTrialAvailable(card) { return !!(card && card.adLock && !isUnlocked(card) && !trialed.has(card.id)); }
  function consumeTrial(id) { if (!id) return; trialed.add(id); safeSet(TRIAL_KEY, JSON.stringify([...trialed])); if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.syncStorage) window.PopOverseasSDK.syncStorage(true); }
  function addCoins(n) { coins = Math.max(0, coins + n); save('coins'); }
  function spendCoins(cost) {
    const c = Math.max(0, Number(cost) || 0);
    if (coins < c) return false;
    coins -= c;
    save('coins');
    return true;
  }
  function getEquipped(slot) { return equipped[slot]; }
  function hasProp(id) { return ownedProps.has(id); }

  // ---------- 每日防刷限次与每日免费补给（按本地日期 YYYY-MM-DD 自动跨天重置） ----------
  const DAILY_KEY = 'popasmr_daily_limits_v2';
  const DAILY_SHARE_MAX = 3; // 分享领 +30💎 每天最多领 3 次
  const DAILY_WISH_MAX = 2;  // 许愿纸条 +20💎 每天最多领 2 次
  const DAILY_VOTE_MAX = 2;  // 许愿投票 +5💎 每天最多领 2 次
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function getDailyState() {
    const today = todayKey();
    try {
      const s = JSON.parse(localStorage.getItem(DAILY_KEY) || 'null');
      if (s && s.date === today) return { vote: 0, ...s };
    } catch (_) {}
    return { date: today, checkedIn: false, share: 0, wish: 0, vote: 0, plays: 0 };
  }
  function saveDailyState(s) {
    try { localStorage.setItem(DAILY_KEY, JSON.stringify(s)); } catch (_) {}
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.syncStorage) window.PopOverseasSDK.syncStorage(true);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('popasmr:cloudsync', () => {
      try {
        const r = JSON.parse(safeGet(UNLOCK_KEY) || '[]'); if (Array.isArray(r)) unlocked = new Set(r);
        const rt = JSON.parse(safeGet(TRIAL_KEY) || '[]'); if (Array.isArray(rt)) trialed = new Set(rt);
        const rp = JSON.parse(safeGet(PROPS_KEY) || '[]'); if (Array.isArray(rp)) ownedProps = new Set(rp);
        const eq = JSON.parse(safeGet(EQUIP_KEY) || '{}'); if (eq && typeof eq === 'object') equipped = { knife: eq.knife || 'steel', press: eq.press || 'steel', glitter: eq.glitter || 'off' };
        const sc = safeGet(COINS_KEY); if (sc !== null) { const n = Number(sc); if (Number.isFinite(n)) coins = Math.max(0, n); }
        const lobbyBal = document.getElementById('lobbyCoins'); if (lobbyBal) lobbyBal.textContent = coins;
        const shopBal = document.getElementById('shopCoinsVal'); if (shopBal) shopBal.textContent = coins;
        onStateChange && onStateChange('cloudsync');
      } catch (_) {}
    });
  }

  function isCheckedInToday() {
    return !!getDailyState().checkedIn;
  }

  function claimDailyBonus(onToast, manual = false) {
    const st = getDailyState();
    if (!st.checkedIn) {
      const hadSaved = safeGet(COINS_KEY) !== null;
      if (!hadSaved) {
        save('all');
        onToast && onToast(`🎉 Welcome to PopBurst ASMR! Starter gift +${coins}💎!`);
        return false;
      }
      if (!manual) return false;
      st.checkedIn = true;
      saveDailyState(st);
      addCoins(DAILY_FREE_COINS);
      safeAsmr('chime', 0);
      onToast && onToast(tr(`🎁 今日打卡成功！+${DAILY_FREE_COINS}💎 已到账`, `🎁 Daily Check-in claimed! +${DAILY_FREE_COINS}💎`));
      return true;
    }
    return false;
  }

  let playCountTimer = null;
  let pendingDailyPlays = 0;
  function flushPendingPlays() {
    if (playCountTimer) { clearTimeout(playCountTimer); playCountTimer = null; }
    if (!pendingDailyPlays) return;
    const st = getDailyState();
    st.plays = (st.plays || 0) + pendingDailyPlays;
    pendingDailyPlays = 0;
    saveDailyState(st);
  }
  function recordPlay() {
    pendingDailyPlays += 1;
    if (!playCountTimer) playCountTimer = setTimeout(flushPendingPlays, 5000);
  }
  if (typeof window !== 'undefined') { window.addEventListener('pagehide', flushPendingPlays); }

  // 一键分享领积分（支持从积分中心、积分不足弹窗、海报弹窗统一触发）
  let shareBusy = false;
  function getShareLeft() {
    return Math.max(0, DAILY_SHARE_MAX - (Number(getDailyState().share) || 0));
  }
  async function triggerShareReward(onToast, stats = null, opts = null) {
    const source = (opts && opts.source) || (stats ? 'poster' : 'shop');
    const curLeft = getShareLeft();
    if (curLeft <= 0 && source !== 'poster') {
      safeAsmr('squish', 0.7, 0);
      const msg = source === 'needCoins'
        ? tr('今日分享已超额，明天再来，可看广告领 +60💎', 'Daily share limit reached. Watch an ad for +60💎')
        : tr('今日分享领积分已超额，明天再来哦 ✨', 'Daily share limit reached. Come back tomorrow ✨');
      onToast && onToast(msg);
      return { rewarded: false, left: 0, exhausted: true };
    }
    if (shareBusy) return { rewarded: false, left: curLeft };
    shareBusy = true;
    try {
      const rawUrl = location.href.split('?')[0];
      const url = rawUrl;
      const challenge = isEn()
        ? (stats
          ? `[PopBurst ASMR] I reached ${stats.lvText} (✨${stats.score})! Match & Wood Candle, Chalk Snap, Coffee & Yam Grinder & 70 ASMR toys — Play free 👉 ${url}`
          : `[PopBurst ASMR] ${(stats && stats.totalCount) || 70} hyper-real ASMR fidget & slime toys — Play free 👉 ${url}`)
        : (stats
          ? `【爽感爆爆屋 · 解压玩具】我刚冲到 ${stats.lvText}（✨${stats.score}分），划火柴点竹芯香薰烛、掰粉笔、瓷盘磨山药太解压了！戴耳机免费来玩 👉 ${url}`
          : `【爽感爆爆屋 · 解压玩具】${(stats && stats.totalCount) || 66} 款超写实物理 ASMR 解压神器（划火柴竹芯蜡烛、掰粉笔树枝、古法研磨、炉火听火），点开免费玩 👉 ${url}`);
      const safeCopyText = async text => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await Promise.race([
              navigator.clipboard.writeText(text),
              new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 350)),
            ]);
            return true;
          }
        } catch (_) {}
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand && document.execCommand('copy');
          document.body.removeChild(ta);
          return !!ok;
        } catch (_) {
          return false;
        }
      };

      let copied = false;
      // 微信/抖音原生分享转发支持（含微信小程序 web-view postMessage 同步分享标题）
      if (typeof window.wx !== 'undefined' && window.wx && window.wx.miniProgram && typeof window.wx.miniProgram.postMessage === 'function') {
        try { window.wx.miniProgram.postMessage({ data: { shareTitle: challenge } }); } catch (_) {}
        copied = await safeCopyText(challenge);
      } else if (typeof window.wx !== 'undefined' && window.wx && typeof window.wx.shareAppMessage === 'function') {
        try { window.wx.shareAppMessage({ title: challenge }); copied = true; } catch (_) {}
      } else if (typeof window.tt !== 'undefined' && window.tt && typeof window.tt.shareAppMessage === 'function') {
        try { window.tt.shareAppMessage({ title: challenge }); copied = true; } catch (_) {}
      } else {
        copied = await safeCopyText(challenge);
      }
      track('share_click', { source, copied, quotaExhausted: curLeft <= 0 });

      const st = getDailyState();
      const used = Number(st.share) || 0;
      if (used < DAILY_SHARE_MAX) {
        st.share = used + 1;
        saveDailyState(st);
        addCoins(SHARE_COINS_REWARD);
        safeAsmr('chime', 0);
        const left = Math.max(0, DAILY_SHARE_MAX - st.share);
        onToast && onToast(
          left > 0
            ? (copied
              ? tr(`🎉 邀请口令已复制！+${SHARE_COINS_REWARD}💎 已到账（剩 ${left} 次）`, `🎉 Invite copied! +${SHARE_COINS_REWARD}💎 (${left} left)`)
              : tr(`🎉 分享成功！+${SHARE_COINS_REWARD}💎 已到账（剩 ${left} 次）`, `🎉 Shared! +${SHARE_COINS_REWARD}💎 (${left} left)`))
            : tr(`🎉 分享成功！+${SHARE_COINS_REWARD}💎（今日已领满，明天再来）`, `🎉 Shared! +${SHARE_COINS_REWARD}💎 (Daily limit reached)`),
          3200
        );
        return { rewarded: true, left };
      }
      safeAsmr('pop', 1.05, 0, false);
      onToast && onToast(copied
        ? tr('📤 已复制分享口令！今日领积分已超额，明天再来 ✨', '📤 Link copied! Daily reward limit reached ✨')
        : tr('今日分享领积分已超额，明天再来哦 ✨', 'Daily share limit reached. Come back tomorrow ✨'));
      return { rewarded: false, left: 0, exhausted: true };
    } finally {
      shareBusy = false;
    }
  }

  // ---------- 1. 免费领积分中心 & 积分换特效工坊（全免费零充值！） ----------
  let shopTab = 'earn';
  let shopNotice = '';
  let shopToastRef = null;
  let shopBodyBound = false;
  function renderShopModal(onToast) {
    if (onToast) shopToastRef = onToast;
    const balEl = document.getElementById('shopCoinsVal');
    if (balEl) balEl.textContent = coins;
    document.querySelectorAll('#shopModal .shop-tab').forEach(b => b.classList.toggle('on', b.dataset.stab === shopTab));
    const body = document.getElementById('shopBody');
    if (!body) return;

    if (shopTab === 'earn') {
      const st = getDailyState();
      const shareLeft = Math.max(0, DAILY_SHARE_MAX - st.share);
      const estPlays = Math.floor(coins / 15);
      body.innerHTML = `
        <div class="earn-banner">
          <div class="earn-banner-top">
            <span>${tr(`🎁 每日打卡免费送 <b>+${DAILY_FREE_COINS}💎</b>`, `🎁 Daily Check-in Bonus <b>+${DAILY_FREE_COINS}💎</b>`)}</span>
            ${st.checkedIn
              ? `<i class="earn-ok">${tr('今日已领 ✓', 'Claimed ✓')}</i>`
              : `<button type="button" class="shop-btn buy" id="claimCheckinBtn">${tr(`打卡 +${DAILY_FREE_COINS}💎`, `Claim +${DAILY_FREE_COINS}💎`)}</button>`
            }
          </div>
          <small>${tr(`首次体验送 ${INITIAL_FREE_COINS}💎 · 63 款常规玩法免费畅玩，积分用于解锁 15 款限定玩具与特效`, `Starter gift ${INITIAL_FREE_COINS}💎 · 63 Free toys · Use Gems for 15 Exclusive toys & FX props`)}</small>
        </div>
        ${(!(typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.platform !== 'web' && window.PopOverseasSDK.isRewardedSupported && !window.PopOverseasSDK.isRewardedSupported())) ? `<div class="earn-list">
          <div class="earn-card hot">
            <div class="earn-ic">🎬</div>
            <div class="earn-info">
              <b>${tr('看 1 次免费激励广告 <i>推荐</i>', 'Watch Rewarded Video <i>Best</i>')}</b>
              <small>${tr(`立得 <b>+${AD_COINS_REWARD} 💎</b>，加速永久解锁限定玩具与特效！`, `Earn <b>+${AD_COINS_REWARD} 💎</b> toward Exclusive toys & FX props!`)}</small>
            </div>
            <button class="shop-btn buy" id="adFreeCoinsBtn">+${AD_COINS_REWARD}💎</button>
          </div>
        </div>` : ''}
        <div class="cost-rule-note">${tr('💡 63 款常规解压与闯关玩法全部免费畅玩！15 款「限定」玩法可用免费积分或看 1 次广告永久解锁，工坊特效使用免费积分兑换。', '💡 63 regular toys are 100% Free to Play! Unlock 15 Exclusive toys with free Gems or 1 quick ad, and unlock FX props with free Gems.')} <a id="privacyLink" href="privacy.html" target="_blank" rel="noopener" style="color:#E11D48;text-decoration:underline;margin-left:4px">${tr('隐私政策', 'Privacy Policy')}</a></div>`;
    } else {
      const noticeHtml = shopNotice
        ? `<div class="shop-lack-tip"><span>💎 ${shopNotice}</span><button type="button" id="goEarnFromPropsBtn">去免费领 ›</button></div>`
        : '';
      body.innerHTML = `${noticeHtml}<div class="shop-list">${SHOP_PROPS.map(p => {
        const owned = ownedProps.has(p.id);
        const active = owned && equipped[p.slot] === p.val;
        let btnHtml;
        if (owned) {
          btnHtml = active
            ? `<button class="shop-btn eq" data-unequip="${p.slot}">已装备 ✓</button>`
            : `<button class="shop-btn use" data-equip="${p.id}">装备使用</button>`;
        } else {
          btnHtml = `<button class="shop-btn buy" data-buy="${p.id}">💎 ${p.price}</button>`;
        }
        return `<div class="shop-item">
          <div class="shop-ic">${p.icon}</div>
          <div class="shop-info">
            <b>${p.name} <i>${p.tag}</i></b>
            <small>${p.desc}</small>
          </div>
          ${btnHtml}
        </div>`;
      }).join('')}</div>`;
    }

    if (shopBodyBound) return;
    shopBodyBound = true;
    body.addEventListener('click', async e => {
      const toastFn = shopToastRef;
      const buyBtn = e.target.closest('[data-buy]');
      if (buyBtn) {
        const p = SHOP_PROPS.find(x => x.id === buyBtn.dataset.buy);
        if (!p) return;
        if (coins < p.price) {
          safeAsmr('squish', 0.7, 0);
          const lack = p.price - coins;
          shopNotice = tr(`积分不足，兑换「${p.name}」还差 ${lack}💎`, `Need ${lack}💎 more for "${p.name}"`);
          toastFn && toastFn(tr(`💎 积分不足，兑换「${p.name}」还差 ${lack}💎`, `💎 Need ${lack}💎 more for "${p.name}"`));
          renderShopModal(toastFn);
          return;
        }
        shopNotice = '';
        coins -= p.price;
        ownedProps.add(p.id);
        equipped[p.slot] = p.val;
        save('props');
        track('prop_buy', { item: p.name, id: p.id, price: p.price });
        safeAsmr('chime', 0);
        toastFn && toastFn(tr(`🎉 已免费兑换并装备「${p.name}」！立即进玩法体验`, `🎉 Unlocked & equipped "${p.name}"!`));
        renderShopModal(toastFn);
        return;
      }
      if (e.target.closest('#goEarnFromPropsBtn')) {
        safeAsmr('ratchetTick', 1, 0);
        shopNotice = '';
        shopTab = 'earn';
        renderShopModal(toastFn);
        return;
      }
      const eqBtn = e.target.closest('[data-equip]');
      if (eqBtn) {
        const p = SHOP_PROPS.find(x => x.id === eqBtn.dataset.equip);
        if (!p) return;
        equipped[p.slot] = p.val;
        save('props');
        safeAsmr('pop', 1.2, 0, false);
        toastFn && toastFn(tr(`已装备「${p.name}」✨`, `Equipped "${p.name}" ✨`));
        renderShopModal(toastFn);
        return;
      }
      const unEqBtn = e.target.closest('[data-unequip]');
      if (unEqBtn) {
        const slot = unEqBtn.dataset.unequip;
        equipped[slot] = slot === 'glitter' ? 'off' : 'steel';
        save('props');
        safeAsmr('ratchetTick', 1, 0);
        toastFn && toastFn(tr('已切换回标准默认道具', 'Switched back to standard item'));
        renderShopModal(toastFn);
        return;
      }
      if (e.target.closest('#claimCheckinBtn')) {
        if (claimDailyBonus(toastFn, true)) renderShopModal(toastFn);
        return;
      }
      if (e.target.closest('#adFreeCoinsBtn')) {
        document.getElementById('shopModal').classList.remove('show');
        showRewardAd({
          title: '免费领高额积分',
          rewardName: `${AD_COINS_REWARD} 解压积分`,
          onReward: () => {
            addCoins(AD_COINS_REWARD);
            toastFn && toastFn(`🎁 激励奖励已到账：+${AD_COINS_REWARD}💎，继续畅玩吧！`);
            openShop('earn', toastFn);
          },
          onToast: toastFn,
        });
        return;
      }
      if (e.target.closest('#shareFreeCoinsBtn')) {
        await triggerShareReward(toastFn);
        renderShopModal(toastFn);
        return;
      }
      if (e.target.closest('#goWishFromShopBtn')) {
        document.getElementById('shopModal').classList.remove('show');
        openWishBox(toastFn);
      }
    });
  }

  function openShop(initialTab = 'earn', onToast) {
    shopTab = initialTab;
    shopNotice = '';
    shopToastRef = onToast;
    const modal = document.getElementById('shopModal');
    modal.classList.add('show');
    document.getElementById('shopCloseBtn').onclick = () => { shopNotice = ''; modal.classList.remove('show'); };
    document.querySelectorAll('#shopModal .shop-tab').forEach(b => {
      b.onclick = () => {
        safeAsmr('ratchetTick', 1, 0);
        shopNotice = '';
        shopTab = b.dataset.stab;
        renderShopModal(shopToastRef);
      };
    });
    renderShopModal(onToast);
  }

  // ---------- 1b. 限定玩具「免费广告解锁 / 积分解锁」二选一弹窗 ----------
  function showUnlockChoice(card, { onUnlocked, onToast, onDismiss, fromTrial, trialEnded }) {
    const overlay = document.getElementById('unlockModal');
    const titleEl = document.getElementById('unlockTitle');
    const subEl = document.getElementById('unlockSub');
    const adBtn = document.getElementById('unlockAdBtn');
    const coinBtn = document.getElementById('unlockCoinBtn');
    const closeBtn = document.getElementById('unlockCloseBtn');
    const unlockCost = card.unlockCost || 120;
    track('unlock_prompt', { toy_id: card.id, toy_name: card.name, cost: unlockCost });

    const _cName = (typeof PopI18n !== 'undefined' && PopI18n.cardText) ? PopI18n.cardText(card).name : card.name;
    const _adOk = !(typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.platform !== 'web' && window.PopOverseasSDK.isRewardedSupported && !window.PopOverseasSDK.isRewardedSupported());
    titleEl.textContent = fromTrial
      ? tr(`✨ 解锁「${card.name}」继续玩`, `✨ Keep Playing "${_cName}"!`)
      : tr(`解锁「${card.name}」`, `Unlock "${_cName}"`);
    subEl.textContent = fromTrial
      ? tr(`试玩很上头吧？看 1 次视频永久拥有（当前 ${coins}💎）`, _adOk ? `Loving the preview? Watch 1 short ad to unlock forever!` : `Unlock permanently with Gems (Balance: ${coins}💎)`)
      : tr(`免费任选方式永久解锁（当前 ${coins}💎）`, _adOk ? `Unlock permanently (Balance: ${coins}💎)` : `Unlock permanently with Gems (Balance: ${coins}💎)`);
    adBtn.textContent = tr('🎬 看广告 · 永久解锁', '🎬 Watch Ad · Unlock Forever');
    adBtn.style.display = _adOk ? '' : 'none';
    coinBtn.textContent = coins >= unlockCost
      ? tr(`💎 ${unlockCost}积分 · 立即解锁`, `💎 ${unlockCost} Gems · Unlock Now`)
      : tr(`💎 需 ${unlockCost}积分 (差${unlockCost - coins})`, `💎 Need ${unlockCost} Gems (${unlockCost - coins} short)`);

    overlay.classList.add('show');
    const close = () => overlay.classList.remove('show');
    closeBtn.onclick = () => { close(); onDismiss && onDismiss(); };

    adBtn.onclick = () => {
      close();
      showRewardAd({
        title: '限定玩具永久解锁',
        rewardName: `永久解锁「${card.name}」`,
        onReward: () => {
          unlockId(card.id);
          track('unlock_toy', { toy_id: card.id, toy_name: card.name, method: 'ad' });
          if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.trackEvent) window.PopOverseasSDK.trackEvent('unlock_toy', { toy_id: card.id, method: 'ad' });
          onToast && onToast(tr(`🎉 已永久解锁「${card.name}」，本局免费畅玩！`, `🎉 Permanently unlocked "${_cName}"!`));
          onUnlocked && onUnlocked(true); // freeFirstPlay = true
        },
        onCancel: () => { if (fromTrial && trialEnded) overlay.classList.add('show'); },
        onToast,
      });
    };

    coinBtn.onclick = () => {
      if (coins >= unlockCost) {
        spendCoins(unlockCost);
        unlockId(card.id);
        track('unlock_toy', { toy_id: card.id, toy_name: card.name, method: 'coin', cost: unlockCost });
        if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.trackEvent) window.PopOverseasSDK.trackEvent('unlock_toy', { toy_id: card.id, method: 'coin', cost: unlockCost });
        safeAsmr('chime', 0);
        close();
        onToast && onToast(tr(`💎 已用 ${unlockCost} 积分永久解锁「${card.name}」！`, `💎 Unlocked "${_cName}" for ${unlockCost} Gems!`));
        onUnlocked && onUnlocked(true);
      } else {
        close();
        showNeedCoinsModal(card, {
          needAmount: unlockCost,
          reasonText: tr(`永久解锁「${card.name}」需要 ${unlockCost}💎（当前 ${coins}💎）`, `Unlock "${_cName}" for ${unlockCost}💎 (Balance: ${coins}💎)`),
          onReady: () => showUnlockChoice(card, { onUnlocked, onToast, onDismiss, fromTrial, trialEnded }),
          onToast,
        });
      }
    };
  }

  // ---------- 1c. 积分不足 · 免费领积分（看广告 +180💎 / 分享 +100💎）弹窗 ----------
  function showNeedCoinsModal(card, { needAmount, reasonText, onReady, onToast }) {
    const overlay = document.getElementById('needCoinsModal');
    const titleEl = document.getElementById('needCoinsTitle');
    const subEl = document.getElementById('needCoinsSub');
    const adBtn = document.getElementById('needCoinsAdBtn');
    const shareBtn = document.getElementById('needCoinsShareBtn');
    const closeBtn = document.getElementById('needCoinsCloseBtn');

    const cost = needAmount || card.playCost || 15;
    track('coin_lack', { toy_id: card.id, toy_name: card.name, need: cost, balance: coins });
    const st = getDailyState();
    const shareLeft = Math.max(0, DAILY_SHARE_MAX - st.share);

    const _ncAdOk = !(typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.platform !== 'web' && window.PopOverseasSDK.isRewardedSupported && !window.PopOverseasSDK.isRewardedSupported());
    titleEl.textContent = tr('积分不足 💎', 'Not Enough Gems 💎');
    subEl.textContent = reasonText || tr(`开启「${card.name}」需 ${cost}💎（当前剩余 ${coins}💎）`, `Need ${cost}💎 (Balance: ${coins}💎)`);
    if (!_ncAdOk) subEl.textContent += tr(' · 可通过每日打卡或通关赢取免费积分', ' · Earn free Gems from Daily Check-in & Puzzle wins!');
    adBtn.textContent = tr(`🎬 看广告 · 领 +${AD_COINS_REWARD}💎`, `🎬 Watch Ad · +${AD_COINS_REWARD}💎`);
    adBtn.style.display = _ncAdOk ? '' : 'none';
    shareBtn.textContent = shareLeft > 0
      ? `📤 分享好友 · 领 +${SHARE_COINS_REWARD}💎 (剩${shareLeft}/${DAILY_SHARE_MAX})`
      : `📤 今日分享已超额 · 明天再来`;
    shareBtn.disabled = false;
    shareBtn.style.opacity = shareLeft > 0 ? '1' : '0.68';

    overlay.classList.add('show');
    const close = () => overlay.classList.remove('show');
    closeBtn.onclick = close;

    adBtn.onclick = () => {
      close();
      showRewardAd({
        title: '免费领畅玩积分',
        rewardName: `${AD_COINS_REWARD} 解压积分`,
        onReward: () => {
          addCoins(AD_COINS_REWARD);
          onToast && onToast(tr(`🎁 +${AD_COINS_REWARD}💎 已到账，继续畅玩！`, `🎁 +${AD_COINS_REWARD}💎 added! Enjoy playing!`));
          if (coins >= cost) onReady && onReady();
        },
        onToast,
      });
    };

    shareBtn.onclick = async () => {
      const res = await triggerShareReward(onToast, null, { source: 'needCoins' });
      if (res.rewarded) {
        close();
        if (coins >= cost) onReady && onReady();
      } else if (res.exhausted) {
        shareBtn.textContent = `📤 今日分享已超额 · 明天再来`;
        shareBtn.style.opacity = '0.68';
      }
    };
  }

  // ---------- 2. 激励视频广告适配器（原生支持 微信小游戏 wx / 抖音小游戏 tt / H5 模拟兜底） ----------
  let adTimer = null;
  let nativeAdInst = null;
  let nativeAdKey = '';
  let pendingAdCb = null;
  let pendingWebViewAd = null;

  // 监听微信小程序 <web-view> 原生激励广告页返回结果（#wxad=<reqId>:<status>:<ts>）
  function handleWxWebViewHash() {
    if (!pendingWebViewAd) return;
    const m = (location.hash || '').match(/wxad=([^:&]+):([^:&]+)/);
    if (!m) return;
    const reqId = decodeURIComponent(m[1]);
    const status = decodeURIComponent(m[2]);
    if (reqId !== pendingWebViewAd.reqId) return;
    const cb = pendingWebViewAd;
    pendingWebViewAd = null;
    if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg();
    try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {}
    if (status === 'ok' || status === 'mock') {
      track('ad_complete', { platform: 'wx_webview', reward: cb.rewardName });
      cb.onReward && cb.onReward();
    } else {
      track('ad_abort', { platform: 'wx_webview', reward: cb.rewardName });
      cb.onToast && cb.onToast(tr('观看完整视频才可领取奖励哦 🎬', 'Watch the full ad to claim your reward 🎬'));
    }
  }
  window.addEventListener('hashchange', handleWxWebViewHash);

  function getNativeAdInstance() {
    const adCfg = (window.POP_CONFIG && window.POP_CONFIG.ads) || {};
    let sdk = null, unitId = '', platform = '';
    if (typeof window.wx !== 'undefined' && window.wx && typeof window.wx.createRewardedVideoAd === 'function' && adCfg.wxRewardUnitId) {
      sdk = window.wx; unitId = adCfg.wxRewardUnitId; platform = 'wx';
    } else if (typeof window.tt !== 'undefined' && window.tt && typeof window.tt.createRewardedVideoAd === 'function' && adCfg.ttRewardUnitId) {
      sdk = window.tt; unitId = adCfg.ttRewardUnitId; platform = 'tt';
    }
    if (!sdk || !unitId) return null;
    const key = `${platform}:${unitId}`;
    if (nativeAdInst && nativeAdKey === key) return { ad: nativeAdInst, platform };

    nativeAdInst = sdk.createRewardedVideoAd({ adUnitId: unitId });
    nativeAdKey = key;
    nativeAdInst.onClose(res => {
      if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg();
      const cb = pendingAdCb;
      pendingAdCb = null;
      if (!cb) return;
      const ended = !res || res.isEnded;
      if (ended) {
        track('ad_complete', { platform, reward: cb.rewardName });
        cb.onReward && cb.onReward();
      } else {
        track('ad_abort', { platform, reward: cb.rewardName });
        cb.onToast && cb.onToast('观看完整视频才可领取奖励哦 🎬');
      }
    });
    nativeAdInst.onError(err => {
      if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg();
      const cb = pendingAdCb;
      pendingAdCb = null;
      track('ad_error', { platform, code: (err && err.errCode) || 'unknown' });
      cb && cb.onToast && cb.onToast('暂时没有可用广告，请稍后再试或分享领积分 💡');
    });
    return { ad: nativeAdInst, platform };
  }

  function showRewardAd({ title, rewardName, onReward, onToast, onCancel }) {
    const adCfg = (window.POP_CONFIG && window.POP_CONFIG.ads) || {};
    const native = getNativeAdInstance();

    // 1. 国内正式环境：已配置微信/抖音广告位 ID 时直接拉起平台原生激励视频
    if (native) {
      track('ad_start', { platform: native.platform, reward: rewardName, title });
      pendingAdCb = { rewardName, onReward, onToast };
      if (typeof ASMR !== 'undefined' && ASMR.suspendForBg) ASMR.suspendForBg();
      native.ad.show().catch(() => {
        native.ad.load().then(() => native.ad.show()).catch(() => {
          if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg();
          pendingAdCb = null;
          track('ad_error', { platform: native.platform, code: 'load_fail' });
          onToast && onToast(tr('广告加载失败，请稍后重试或分享给好友领积分 💡', 'Ad failed to load. Please retry or share to earn gems 💡'));
        });
      });
      return;
    }

    const openMockAdModal = () => {
      // 5. 测试/本地/普通微信H5浏览器兜底：5 秒激励视频弹窗
      track('ad_start', { platform: 'mock', reward: rewardName, title });
      const overlay = document.getElementById('adModal');
      const secEl = document.getElementById('adSec');
      const fillEl = document.getElementById('adProgFill');
      const claimBtn = document.getElementById('adClaimBtn');
      const closeBtn = document.getElementById('adCloseBtn');
      const titleEl = document.getElementById('adRewardTitle');

      const totalMs = Math.max(1500, Number(adCfg.mockDurationMs) || 5000);
      const totalSec = Math.ceil(totalMs / 1000);
      let lastSec = totalSec;
      let settled = false;
      titleEl.textContent = `观看完可领「${rewardName}」`;
      claimBtn.disabled = true;
      claimBtn.textContent = `广告播放中 (${totalSec}s)…`;
      claimBtn.classList.remove('ready');
      overlay.classList.add('show');

      secEl.textContent = totalSec;
      fillEl.style.width = '0%';
      clearInterval(adTimer); adTimer = null;

      const startTs = performance.now();
      adTimer = setInterval(() => {
        const elapsed = performance.now() - startTs;
        fillEl.style.width = Math.min(100, (elapsed / totalMs) * 100) + '%';
        const remSec = Math.max(0, Math.ceil((totalMs - elapsed) / 1000));
        if (remSec !== lastSec) {
          lastSec = remSec;
          secEl.textContent = remSec;
        }
        if (elapsed >= totalMs) {
          clearInterval(adTimer); adTimer = null;
          claimBtn.disabled = false;
          claimBtn.textContent = `🎁 领取「${rewardName}」`;
          claimBtn.classList.add('ready');
          safeAsmr('chime', 0);
        }
      }, 80);

      const cleanup = () => { clearInterval(adTimer); adTimer = null; overlay.classList.remove('show'); };
      closeBtn.onclick = () => {
        if (settled) return;
        settled = true;
        const ok = !claimBtn.disabled;
        cleanup();
        if (ok) { track('ad_complete', { platform: 'mock', reward: rewardName }); onReward && onReward(); }
        else { track('ad_abort', { platform: 'mock', reward: rewardName }); }
      };
      claimBtn.onclick = () => {
        if (claimBtn.disabled || settled) return;
        settled = true;
        cleanup();
        track('ad_complete', { platform: 'mock', reward: rewardName });
        onReward && onReward();
      };
    };

    // 1b. 仅真正在微信小程序 <web-view> 内时跳转原生 pages/ad/ad（普通微信聊天浏览器绝不误触发！）
    const isWxMiniProgram = (
      window.__wxjs_environment === 'miniprogram' ||
      /miniProgram/i.test(navigator.userAgent || '') ||
      location.search.indexOf('env=wxmp') !== -1
    );
    if (isWxMiniProgram && adCfg.wxWebViewAdPage && typeof window.wx !== 'undefined' && window.wx && window.wx.miniProgram && typeof window.wx.miniProgram.navigateTo === 'function') {
      const reqId = 'ad_' + Date.now().toString(36);
      pendingWebViewAd = { reqId, rewardName, onReward, onToast };
      track('ad_start', { platform: 'wx_webview', reward: rewardName, title });
      if (typeof ASMR !== 'undefined' && ASMR.suspendForBg) ASMR.suspendForBg();
      try {
        window.wx.miniProgram.navigateTo({
          url: `${adCfg.wxWebViewAdPage}?reqId=${encodeURIComponent(reqId)}&reward=${encodeURIComponent(rewardName || '')}`,
          fail: () => {
            pendingWebViewAd = null;
            if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg();
            openMockAdModal();
          },
        });
        return;
      } catch (_) {
        pendingWebViewAd = null;
        if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg();
      }
    }

    // 1.5 海外多平台适配器（YouTube Playables / Playgama Bridge）
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.showRewardedAd({
      rewardName, title, onReward, onToast, onCancel, onFallback: openMockAdModal
    })) {
      return;
    }

    // 2. 海外门户：CrazyGames SDK 激励视频
    if (adCfg.enableCrazyGames && typeof window.CrazyGames !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad) {
      track('ad_start', { platform: 'crazygames', reward: rewardName, title });
      if (typeof ASMR !== 'undefined' && ASMR.suspendForBg) ASMR.suspendForBg();
      window.CrazyGames.SDK.ad.requestAd('rewarded', {
        adFinished: () => {
          if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg();
          track('ad_complete', { platform: 'crazygames', reward: rewardName });
          onReward && onReward();
        },
        adError: () => {
          if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg();
          track('ad_error', { platform: 'crazygames', code: 'cg_error' });
          onToast && onToast(tr('广告暂时不可用，请稍后重试', 'Ad unavailable right now, please try again'));
        },
      });
      return;
    }

    // 3. 海外门户：Yandex Games SDK 激励视频
    if (adCfg.enableYandex && window.ysdk && window.ysdk.adv && typeof window.ysdk.adv.showRewardedVideo === 'function') {
      track('ad_start', { platform: 'yandex', reward: rewardName, title });
      let rewarded = false;
      if (typeof ASMR !== 'undefined' && ASMR.suspendForBg) ASMR.suspendForBg();
      window.ysdk.adv.showRewardedVideo({
        callbacks: {
          onRewarded: () => { rewarded = true; },
          onClose: () => {
            if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg();
            if (rewarded) { track('ad_complete', { platform: 'yandex', reward: rewardName }); onReward && onReward(); }
            else { track('ad_abort', { platform: 'yandex', reward: rewardName }); onToast && onToast(tr('观看完整视频才可领取奖励哦 🎬', 'Watch the full ad to claim your reward 🎬')); }
          },
          onError: () => {
            if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg();
            track('ad_error', { platform: 'yandex', code: 'ya_error' });
            onToast && onToast(tr('广告加载失败，请稍后重试', 'Ad failed to load, please retry'));
          },
        },
      });
      return;
    }

    // 4. 海外独立站：Google AdSense H5 Games Ads (adBreak)
    if (adCfg.enableAdSenseH5 && typeof window.adBreak === 'function') {
      track('ad_start', { platform: 'adsense_h5', reward: rewardName, title });
      window.adBreak({
        type: 'reward',
        name: title || 'free_gems',
        beforeAd: () => { if (typeof ASMR !== 'undefined' && ASMR.suspendForBg) ASMR.suspendForBg(); },
        afterAd: () => { if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg(); },
        beforeReward: (showAdFn) => { showAdFn(); },
        adDismissed: () => {
          track('ad_abort', { platform: 'adsense_h5', reward: rewardName });
          onToast && onToast(tr('观看完整视频才可领取奖励哦 🎬', 'Watch the full ad to claim your reward 🎬'));
        },
        adViewed: () => {
          track('ad_complete', { platform: 'adsense_h5', reward: rewardName });
          onReward && onReward();
        },
        adBreakDone: (info) => {
          if (info && info.breakStatus !== 'viewed' && info.breakStatus !== 'dismissed') {
            track('ad_error', { platform: 'adsense_h5', code: info.breakStatus });
            onToast && onToast(tr('暂时没有可用广告，请稍后再试 💡', 'No ads available right now, please try later 💡'));
          }
        },
      });
      return;
    }

    openMockAdModal();
  }

  // ---------- 3. 高清战绩分享海报（Canvas 750x1220 + 实拍捏捏橱窗 + 实时扫码二维码） ----------
  function roundRectPath(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    const rad = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function loadImgAsync(src, anonymous = false, timeoutMs = 4000, retries = 2) {
    // 优先复用大厅 DOM 中已解码就绪的同源图片，零网络延迟且杜绝 iOS/微信 WebView 偶发白框！
    if (!anonymous && typeof document !== 'undefined') {
      const imgs = document.querySelectorAll('img');
      for (let i = 0; i < imgs.length; i++) {
        const el = imgs[i];
        if (el.getAttribute('src') === src && el.complete && el.naturalWidth > 0) {
          return Promise.resolve(el);
        }
      }
    }
    const loadOnce = (attempt) => new Promise(resolve => {
      let done = false;
      const finish = (v) => { if (!done) { done = true; clearTimeout(tm); resolve(v); } };
      const tm = timeoutMs > 0 ? setTimeout(() => finish(null), timeoutMs) : null;
      const im = new Image();
      if (anonymous) im.crossOrigin = 'anonymous';
      im.onload = () => {
        if (im.decode) {
          im.decode().then(() => finish(im.naturalWidth > 0 ? im : null)).catch(() => finish(im.naturalWidth > 0 ? im : null));
        } else {
          finish(im.naturalWidth > 0 ? im : null);
        }
      };
      im.onerror = () => finish(null);
      const sep = src.includes('?') ? '&' : '?';
      im.src = attempt === 0 ? src : `${src}${sep}_r=${attempt}`;
    });
    return (async () => {
      for (let a = 0; a <= retries; a++) {
        const res = await loadOnce(a);
        if (res) return res;
        if (a < retries) await new Promise(r => setTimeout(r, 180));
      }
      return null;
    })();
  }

  function drawFallbackQR(ctx, x, y, size) {
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y, size, size);
    const n = 21, cell = size / n;
    ctx.fillStyle = '#2C2623';
    const finder = (ox, oy) => {
      ctx.fillRect(x + ox * cell, y + oy * cell, 7 * cell, 7 * cell);
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x + (ox + 1) * cell, y + (oy + 1) * cell, 5 * cell, 5 * cell);
      ctx.fillStyle = '#2C2623'; ctx.fillRect(x + (ox + 2) * cell, y + (oy + 2) * cell, 3 * cell, 3 * cell);
    };
    finder(0, 0); finder(n - 7, 0); finder(0, n - 7);
    let seed = 1337;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if ((r < 8 && c < 8) || (r < 8 && c > n - 9) || (r > n - 9 && c < 8)) continue;
      seed = (seed * 16807) % 2147483647;
      if (seed % 2 === 0) ctx.fillRect(x + c * cell, y + r * cell, cell * 0.96, cell * 0.96);
    }
  }

  async function renderPosterCanvas(stats) {
    const cv = document.getElementById('posterCanvas');
    const W = 750, H = 1280;
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FFF6ED'); bg.addColorStop(0.55, '#F9ECE0'); bg.addColorStop(1, '#F5DFD6');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    const g1 = ctx.createRadialGradient(130, 140, 20, 130, 140, 280);
    g1.addColorStop(0, 'rgba(255, 117, 153, 0.22)'); g1.addColorStop(1, 'rgba(255, 117, 153, 0)');
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, 500);

    const logoIm = await loadImgAsync('assets/app_logo.webp?v=125');
    ctx.save();
    if (logoIm) {
      ctx.save();
      ctx.shadowColor = 'rgba(235, 102, 138, 0.28)';
      ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
      ctx.fillStyle = '#FFE8DC';
      ctx.beginPath(); roundRectPath(ctx, 52, 42, 92, 92, 24); ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath(); roundRectPath(ctx, 52, 42, 92, 92, 24); ctx.clip();
      ctx.drawImage(logoIm, 52, 42, 92, 92);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 3;
      ctx.beginPath(); roundRectPath(ctx, 52, 42, 92, 92, 24); ctx.stroke();
    } else {
      ctx.fillStyle = '#FF4D7B';
      ctx.beginPath(); roundRectPath(ctx, 52, 54, 114, 54, 16); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 28px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('POP', 109, 82);
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#2C2623';
    ctx.font = '900 40px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(tr('爽感爆爆屋', 'PopBurst ASMR'), 164, 76);
    ctx.fillStyle = '#8C7A70';
    ctx.font = '700 22px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(tr(`解压玩具 · 沉浸ASMR · ${stats.totalCount} 款玩法`, `Satisfying Toy Box · ${stats.totalCount} ASMR Toys`), 164, 116);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.shadowColor = 'rgba(140, 100, 80, 0.14)';
    ctx.shadowBlur = 32; ctx.shadowOffsetY = 12;
    ctx.beginPath(); roundRectPath(ctx, 44, 150, W - 88, 816, 36); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#F2E4D6'; ctx.lineWidth = 3; ctx.stroke();

    const pillG = ctx.createLinearGradient(76, 184, W - 76, 184);
    pillG.addColorStop(0, '#FFF1F5'); pillG.addColorStop(1, '#FFF8E6');
    ctx.fillStyle = pillG;
    ctx.beginPath(); roundRectPath(ctx, 76, 184, W - 152, 128, 24); ctx.fill();

    ctx.fillStyle = '#FF4D7B';
    ctx.font = '900 24px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(stats.lvText, 104, 224);

    ctx.fillStyle = '#2C2623';
    ctx.font = '900 46px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`✨ ${stats.score}`, 104, 282);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#8C7A70';
    ctx.font = '700 20px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(tr('今日多巴胺解压指数', 'Daily Satisfaction'), W - 104, 224);
    ctx.fillStyle = '#10B981';
    ctx.font = '900 44px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText('99.8%', W - 104, 280);
    ctx.textAlign = 'left';

    const fallbackShowcase = [
      { src: 'assets/sq_duckegg.webp?v=49', name: tr('流油咸鸭蛋', 'Salted Egg Yolk'), bg: '#FFF0E0', cover: false, isFav: false },
      { src: 'assets/cv_tanghulu.webp?v=72', name: tr('冰糖葫芦', 'Sugar Tanghulu'), bg: '#FFF1E6', cover: true, isFav: false },
      { src: 'assets/cv_campfire.webp?v=127', name: tr('炉火噼啪听火', 'Campfire Crackle'), bg: '#221510', cover: true, dark: true, isFav: false },
      { src: 'assets/cv_earth.webp?v=35', name: tr('砍地球地核', 'Slice Earth Core'), bg: '#1D3557', cover: true, dark: true, isFav: false },
    ];
    const showcase = (Array.isArray(stats.showcase) && stats.showcase.length >= 4)
      ? stats.showcase.slice(0, 4)
      : fallbackShowcase;
    const hasPersonalFav = showcase.some(s => s.isFav);

    ctx.fillStyle = '#2C2623';
    ctx.font = '800 24px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(hasPersonalFav ? tr('🔥 我最爱玩的解压 Top 4', '🔥 My Top 4 ASMR Favorites') : tr('🔥 热门爆款解压橱窗', '🔥 Trending ASMR Toys'), 78, 362);
    if (hasPersonalFav) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#9C8A80';
      ctx.font = '600 17px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(tr('按你的常玩热度自动生成', 'Auto-ranked from your plays'), W - 78, 361);
      ctx.textAlign = 'left';
    }

    const imgs = await Promise.all(showcase.map(s => loadImgAsync(s.src)));
    const cw = 286, ch = 250, gap = 26;
    showcase.forEach((s, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const sx = 76 + col * (cw + gap), sy = 386 + row * (ch + 20);
      // 卡片外底：统一柔和暖色卡片容器（保证底部标题与排名徽章清晰好读，封面图 0 遮挡！）
      ctx.fillStyle = s.dark ? '#FBF5EE' : (s.bg || '#FFF2E6');
      ctx.beginPath(); roundRectPath(ctx, sx, sy, cw, ch, 24); ctx.fill();
      ctx.strokeStyle = 'rgba(226, 210, 194, 0.72)'; ctx.lineWidth = 1.5; ctx.stroke();

      const fx = sx + 12, fy = sy + 12, fw = cw - 24, fh = ch - 62;
      const im = imgs[i];
      if (im) {
        const iw = im.naturalWidth || im.width;
        const ih = im.naturalHeight || im.height;
        if (iw > 0 && ih > 0) {
          if (s.cover) {
            // 实拍方图封面：高画幅圆角相框（近方构图少裁切、完全无任何角标遮挡画面！）
            ctx.save();
            ctx.beginPath(); roundRectPath(ctx, fx, fy, fw, fh, 16); ctx.clip();
            const sc = Math.max(fw / iw, fh / ih);
            const dw = iw * sc, dh = ih * sc;
            ctx.drawImage(im, fx + (fw - dw) / 2, fy + (fh - dh) / 2, dw, dh);
            ctx.restore();
          } else {
            // 透明抠图玩具：留足呼吸边居中完整展示
            const sc = Math.min((fw - 18) / iw, (fh - 10) / ih);
            const dw = iw * sc, dh = ih * sc;
            ctx.drawImage(im, fx + (fw - dw) / 2, fy + (fh - dh) / 2, dw, dh);
          }
        }
      }

      // 底部标题行：排名徽章移出图片，与玩具名称同行并排居中，彻底不挡图！
      const rowMidY = sy + ch - 25;
      ctx.save();
      ctx.font = '800 20px -apple-system, "PingFang SC", sans-serif';
      const labelText = s.name;
      const nameW = ctx.measureText(labelText).width;
      if (s.isFav) {
        const rankTxt = `#${i + 1}`;
        const bw = 42, bh = 25, gapTxt = 8;
        const totalW = bw + gapTxt + nameW;
        const startX = sx + (cw - totalW) / 2;
        ctx.fillStyle = i === 0 ? '#FF4D7B' : '#4A3E38';
        ctx.beginPath(); roundRectPath(ctx, startX, rowMidY - bh / 2, bw, bh, 999); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 13.5px -apple-system, "PingFang SC", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(rankTxt, startX + bw / 2, rowMidY + 0.5);
        ctx.fillStyle = '#3D312C';
        ctx.font = '800 20px -apple-system, "PingFang SC", sans-serif';
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(labelText, startX + bw + gapTxt, rowMidY + 0.5);
      } else {
        ctx.fillStyle = '#3D312C';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(labelText, sx + cw / 2, rowMidY + 0.5);
      }
      ctx.restore();
    });
    ctx.textAlign = 'left';
    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); roundRectPath(ctx, 44, 992, W - 88, 226, 30); ctx.fill();
    ctx.strokeStyle = '#F0DFCE'; ctx.lineWidth = 2; ctx.stroke();

    const rawUrl = location.href.split('?')[0];
    const shareUrl = rawUrl;
    const qx = 76, qy = 1021, qsz = 168;
    // 先立即绘出底栏文字与兜底二维码，避免弱网/局域网下底栏短暂白框
    drawFallbackQR(ctx, qx, qy, qsz);
    ctx.strokeStyle = '#EFE3D6'; ctx.lineWidth = 2; ctx.strokeRect(qx, qy, qsz, qsz);

    ctx.fillStyle = '#2C2623';
    ctx.font = '900 28px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(tr('手机扫码 · 立即免费捏一捏', 'Scan QR · Play Free Now'), 274, 1071);

    ctx.fillStyle = '#7A6A62';
    ctx.font = '600 21px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(tr('戴上耳机听 3D 立体声脆皮咔嚓声', 'Put on headphones for 3D ASMR sound'), 274, 1111);
    ctx.fillText(tr(`已收集 ${stats.unlockedCount}/${stats.totalCount} 款热门解压玩具`, `Collected ${stats.unlockedCount}/${stats.totalCount} Satisfying Toys`), 274, 1147);

    ctx.fillStyle = '#FF4D7B';
    ctx.font = '700 18px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(shareUrl.length > 34 ? shareUrl.slice(0, 34) + '…' : shareUrl, 274, 1187);

    const qrApi = '';
    const qrImg = qrApi ? await loadImgAsync(qrApi, true, 1200, 0) : null;
    if (qrImg) {
      ctx.drawImage(qrImg, qx, qy, qsz, qsz);
      ctx.strokeStyle = '#EFE3D6'; ctx.lineWidth = 2; ctx.strokeRect(qx, qy, qsz, qsz);
    }
    ctx.restore();

    return cv;
  }

  let posterRenderSeq = 0;
  async function openPoster(stats, onToast) {
    const seq = ++posterRenderSeq;
    track('poster_open', { score: stats && stats.score });
    const overlay = document.getElementById('posterModal');
    const copyBtn = document.getElementById('posterCopyBtn');
    const closeBtn = document.getElementById('posterCloseBtn');
    const saveBtn = document.getElementById('posterSaveBtn');
    overlay.classList.add('show');

    const syncCopyBtn = () => {
      const left = getShareLeft();
      copyBtn.textContent = left > 0
        ? tr(`📤 转发 +${SHARE_COINS_REWARD}💎 (剩${left})`, `📤 Share +${SHARE_COINS_REWARD}💎 (${left})`)
        : tr('📤 转发给好友', '📤 Share with Friends');
    };
    syncCopyBtn();
    closeBtn.onclick = () => { posterRenderSeq++; overlay.classList.remove('show'); };
    copyBtn.onclick = async () => {
      await triggerShareReward(onToast, stats, { source: 'poster' });
      syncCopyBtn();
    };

    const cv = await renderPosterCanvas(stats);
    if (seq !== posterRenderSeq) return;

    saveBtn.onclick = () => {
      try {
        const a = document.createElement('a');
        a.download = `PopBurst_ASMR_${stats.score}.png`;
        a.href = cv.toDataURL('image/png');
        a.click();
        track('poster_save', { score: stats && stats.score });
        onToast && onToast('高清分享海报已保存 📸');
      } catch (_) {
        onToast && onToast('请长按上方海报图片直接保存到相册 📸');
      }
    };
  }

  // ---------- 5. 趣味玩家许愿反馈扭蛋箱（投票 + 纸条留言 + 奖励 +20 积分） ----------
  const WISH_KEY = 'popasmr_wishes_v3';
  const DEFAULT_POLL = [
    { id: 'w_cheese', label: '🧀 拉丝瀑布芝士', votes: 168 },
    { id: 'w_paint',  label: '🎨 挤爆油画颜料', votes: 145 },
    { id: 'w_tape',   label: '📼 捏爆纳米泡泡', votes: 132 },
    { id: 'w_domino', label: '🧱 推倒千块多米诺', votes: 118 },
    { id: 'w_wax',    label: '🕯️ 刮开火漆印章', votes: 104 },
    { id: 'w_candy',  label: '🍬 手扯拉丝龙须糖', votes: 92 },
  ];
  let wishState = { poll: DEFAULT_POLL, voted: [], notes: [
    { mood: '💡 许愿', text: '想玩切水晶草莓和碾碎真玫瑰花！', time: '刚刚' },
    { mood: '😍 好评', text: '咸鸭蛋揉成一团流油太上头了哈哈', time: '2分钟前' },
  ]};
  try {
    const saved = JSON.parse(localStorage.getItem(WISH_KEY) || 'null');
    if (saved && saved.poll) wishState = saved;
  } catch (_) {}
  function saveWish() { try { localStorage.setItem(WISH_KEY, JSON.stringify(wishState)); } catch (_) {} }

  function openWishBox(onToast) {
    const modal = document.getElementById('wishModal');
    modal.classList.add('show');
    let curMood = '💡 许愿';
    const moodBtns = document.querySelectorAll('#wishModal .mood-btn');
    moodBtns.forEach(x => x.classList.toggle('on', x.dataset.mood === curMood));

    const render = () => {
      const pollEl = document.getElementById('wishPoll');
      pollEl.innerHTML = wishState.poll.map(it => {
        const voted = wishState.voted.includes(it.id);
        return `<button class="wish-chip ${voted ? 'on' : ''}" data-vote="${escHtml(it.id)}">
          <span>${escHtml(it.label)}</span><b>${voted ? '✓' : '+'}${it.votes}</b>
        </button>`;
      }).join('');
      const wallEl = document.getElementById('wishWall');
      wallEl.innerHTML = wishState.notes.slice(0, 6).map(n => `
        <div class="wish-note"><em>${escHtml(n.mood)}</em><p>${escHtml(n.text)}</p><small>${escHtml(n.time)}</small></div>
      `).join('');
    };
    render();

    document.getElementById('wishCloseBtn').onclick = () => modal.classList.remove('show');
    moodBtns.forEach(b => {
      b.onclick = () => {
        curMood = b.dataset.mood;
        moodBtns.forEach(x => x.classList.toggle('on', x === b));
      };
    });
    document.getElementById('wishPoll').onclick = e => {
      const b = e.target.closest('[data-vote]'); if (!b) return;
      const id = b.dataset.vote;
      if (wishState.voted.includes(id)) { onToast && onToast('你已经给这个新品投过票啦 💛'); return; }
      const item = wishState.poll.find(x => x.id === id);
      if (item) {
        const st = getDailyState();
        if ((st.vote || 0) >= DAILY_VOTE_MAX) {
          safeAsmr('squish', 0.7, 0);
          onToast && onToast(`今日许愿投票次数已满（${DAILY_VOTE_MAX}/${DAILY_VOTE_MAX}），明天再来投票吧 💛`);
          return;
        }
        item.votes++;
        wishState.voted.push(id);
        saveWish();
        st.vote = (st.vote || 0) + 1;
        saveDailyState(st);
        addCoins(VOTE_COINS_REWARD);
        track('wish_vote', { item: item.label, id });
        safeAsmr('pop', 1.2, 0, false);
        const vLeft = Math.max(0, DAILY_VOTE_MAX - st.vote);
        onToast && onToast(`投票成功！送你 +${VOTE_COINS_REWARD}💎（今日还可投 ${vLeft} 次）`);
        render();
      }
    };
    const syncWishSendBtn = () => {
      const btn = document.getElementById('wishSendBtn');
      const left = Math.max(0, DAILY_WISH_MAX - getDailyState().wish);
      if (btn) btn.textContent = left > 0 ? `投递 +${WISH_COINS_REWARD}💎` : '投递心愿';
    };
    syncWishSendBtn();
    document.getElementById('wishSendBtn').onclick = () => {
      const inp = document.getElementById('wishInput');
      const txt = (inp.value || '').trim();
      if (!txt) { onToast && onToast('先写下你想加的新玩具或吐槽建议吧 ✍️'); return; }
      wishState.notes.unshift({ mood: curMood, text: txt, time: '刚刚' });
      if (wishState.notes.length > 20) wishState.notes.pop();
      saveWish();
      track('wish_submit', { mood: curMood, len: txt.length });
      inp.value = '';
      const st = getDailyState();
      if (st.wish < DAILY_WISH_MAX) {
        st.wish++;
        saveDailyState(st);
        addCoins(WISH_COINS_REWARD);
        safeAsmr('chime', 0);
        onToast && onToast(`🎉 许愿纸条已投递！奖励 +${WISH_COINS_REWARD}💎（今日还可领 ${DAILY_WISH_MAX - st.wish} 次）`);
      } else {
        safeAsmr('pop', 1.05, 0, false);
        onToast && onToast('📌 许愿纸条已投递！今日许愿积分已领完，明天再来领 💎');
      }
      syncWishSendBtn();
      render();
    };
  }

  window.addEventListener('pagehide', () => { clearInterval(adTimer); adTimer = null; });

  // 移动端点击弹窗外部半透明遮罩自动关闭（激励广告弹窗除外，防误触中断领奖）
  ['shopModal', 'posterModal', 'wishModal', 'unlockModal', 'needCoinsModal'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', e => { if (e.target === el) el.classList.remove('show'); });
  });

  return {
    SHOP_PROPS,
    DAILY_FREE_COINS,
    AD_COINS_REWARD,
    SHARE_COINS_REWARD,
    isUnlocked,
    unlockId,
    get coins() { return coins; },
    addCoins,
    spendCoins,
    isCheckedInToday,
    getShareLeft,
    claimDailyBonus,
    recordPlay,
    triggerShareReward,
    hasProp,
    getEquipped,
    setOnChange(fn) { onStateChange = fn; },
    openShop,
    openWishBox,
    hasTried,
    hasTrialAvailable,
    consumeTrial,
    isAdEnabled: () => (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.isRewardedSupported ? window.PopOverseasSDK.isRewardedSupported() : false),
    claimSurpriseCoins: (amt) => {
      const want = Math.max(0, Math.round(Number(amt) || 0));
      if (!want) return { granted: 0, left: 0 };
      const st = getDailyState();
      const used = Number(st.surpriseCoins) || 0;
      const cap = 60;
      const grant = Math.min(want, Math.max(0, cap - used));
      if (grant > 0) {
        st.surpriseCoins = used + grant;
        saveDailyState(st);
        addCoins(grant);
      }
      return { granted: grant, left: Math.max(0, cap - (Number(st.surpriseCoins) || 0)) };
    },
    showRewardAd,
    showUnlockChoice,
    showNeedCoinsModal,
    openPoster,
  };
})();


;/*=== toys_challenge.js ===*/
/* 爽感爆爆屋 · 烧脑闯关馆（5 款高难度高质感 3D 玩法 + 微信激励视频救命道具 · 精简专注底栏）
 * 1. bridge : 🌉 悬崖搭桥挑战（长按伸长金竹杆搭桥过悬崖，太短/过长都会坠崖，精准落红心暴击连击！）
 * 2. screw  : 🔩 拧螺丝救萌鸭（3D 毛绒小鸭精灵 + 磨砂立体厚亚克力锁板 + 同色工具箱三消 + 冰冻螺丝 + 6 关）
 * 3. clean  : 🧽 深度清洁修复（双层泥垢网格 + 跟随手指的 3D 刮泥铲/泡沫刷/高压水枪射流 + 45s 限时翻新）
 * 4. sort   : 🍬 糖果挑拣分类（3D 玻璃圆柱罐 + 柔光软糖珠 + 6 关递增 + 神秘 ? 盲层）
 * 5. merge  : 🍉 合成大西瓜（真实 2D 圆球物理碰撞 + 10 阶纹路立体萌果 + 警戒线 + 切果续命）
 */
'use strict';

const ToyChallenge = (() => {
  const MODES = [
    { id: 'bridge', name: '🌉 悬崖搭桥',   hint: '长按伸长桥梁，松手搭向对面悬崖！太短或过长都会掉下去！' },
    { id: 'screw',  name: '🔩 拧螺丝救鸭', hint: '拔出彩色螺丝装入上方同色箱，拆掉所有立体锁板救小鸭！' },
    { id: 'clean',  name: '🧽 深度清洁',   hint: '① 刮泥铲刮净 → ② 泡沫刷涂满 → ③ 高压水枪冲净，三步焕新！' },
    { id: 'sort',   name: '🍬 挑拣分类',   hint: '点击玻璃罐将同色糖果倒入对应罐，凑满 4 颗封罐！' },
    { id: 'merge',  name: '🍉 合成大西瓜', hint: '左右拖瞄准松手下落，相同立体水果合成巨型大西瓜！' },
  ];

  let host = null;
  let W = 390, H = 700;
  let modeIdx = 0;
  const M = () => MODES[modeIdx] || MODES[0];
  const isAdOn = () => typeof PopGrowth !== 'undefined' && typeof PopGrowth.isAdEnabled === 'function' && PopGrowth.isAdEnabled();
  const isOverseasPortal = () => typeof window !== 'undefined' && typeof window.POP_OVERSEAS_PLATFORM === 'string' && window.POP_OVERSEAS_PLATFORM !== 'web';
  const showBoosterBtn = () => !isOverseasPortal() || isAdOn();

  // 预加载 3D 棚拍小鸭精灵（用于悬崖搭桥主角 & 拧螺丝被困小鸭！）
  const duckImgRec = { img: null, ok: false };
  function getDuckImg() {
    if (!duckImgRec.img) {
      duckImgRec.img = new Image();
      duckImgRec.img.onload = () => { duckImgRec.ok = duckImgRec.img.naturalWidth > 0; };
      duckImgRec.img.src = 'assets/sp_duckling.webp';
    }
    return duckImgRec.ok ? duckImgRec.img : null;
  }

  // =========================================================================
  // 1. 🌉 悬崖搭桥挑战 (bridge) — 按住伸杆走桥过悬崖（侧视角 3D 动效萌鸭！）
  // =========================================================================
  let brPlatforms = [];   // [{ x, w, bullX }]
  let brCamX = 0;
  let brTargetCamX = 0;
  let brHero = { x: 0, y: 0, vy: 0, rot: 0, walkPh: 0 };
  let brPole = { x: 0, len: 0, ang: 0 }; // ang: 0=竖直向上, PI/2=水平放倒, PI=坠落翻折
  let brPhase = 'idle';   // 'idle' | 'grow' | 'fallPole' | 'walk' | 'dropHero' | 'pan' | 'lose'
  let brScore = 0;
  let brBest = 0;
  let brStreak = 0;
  let brWalkTargetX = 0;
  let brLandResult = 'ok'; // 'perfect' | 'ok' | 'short' | 'long'
  let brLastTickLen = 0;
  let brRevived = false;
  let brShield = false;
  let brGrowT = 0;
  let brLoseT = 0;
  let brTapTipT = 0;
  let brClouds = [];

  function getTopSafeY(fallbackY) {
    const raw = (typeof GameGlobal !== 'undefined' && typeof GameGlobal.__PLAY_TOP_SAFE_LOCAL === 'number')
      ? GameGlobal.__PLAY_TOP_SAFE_LOCAL
      : ((typeof window !== 'undefined' && typeof window.__PLAY_TOP_SAFE_LOCAL === 'number') ? window.__PLAY_TOP_SAFE_LOCAL : 0);
    return raw > 36 ? Math.max(fallbackY, raw) : fallbackY;
  }

  function getBridgeGroundY() {
    if (H < 440) return Math.min(H - 82, Math.max(175, H * 0.62));
    return Math.min(H - 165, Math.max(415, H * 0.67));
  }
  function getBridgeAnchorX() {
    return W > 520 ? Math.min(180, Math.round(W * 0.16)) : 26;
  }
  function ensureBridgePlatforms() {
    if (!brPlatforms.length) return;
    while (brPlatforms[brPlatforms.length - 1].x + brPlatforms[brPlatforms.length - 1].w < brCamX + W + 260) {
      brPlatforms.push(spawnNextPlatform(brPlatforms[brPlatforms.length - 1]));
    }
  }

  function spawnNextPlatform(prev) {
    // Beginner smoothing for first 3 bridges so new players feel instant mastery, then smoothly ramp challenge!
    const isIntro = brScore < 3 && brPlatforms.length <= 3;
    const diff = Math.min(1, Math.max(0, brScore - 2) / 18);
    const minGap = isIntro ? 42 : (48 + diff * 26);
    const maxGap = isIntro ? Math.min(W - 150, 106) : Math.min(W - 140, 155 + diff * 55);
    const gap = minGap + Math.random() * Math.max(20, maxGap - minGap);
    const minW = isIntro ? 76 : Math.max(30, 62 - diff * 26);
    const maxW = isIntro ? 112 : Math.max(46, 98 - diff * 34);
    const w = minW + Math.random() * (maxW - minW);
    const x = prev.x + prev.w + gap;
    return { x, w, bullX: x + w * 0.5 };
  }

  function initBridge() {
    brScore = 0;
    brStreak = 0;
    brRevived = false;
    brShield = false;
    brGrowT = 0;
    brLoseT = 0;
    brTapTipT = 0;
    const ax = getBridgeAnchorX();
    const p0 = { x: ax, w: 78, bullX: ax + 39 };
    const p1 = spawnNextPlatform(p0);
    const p2 = spawnNextPlatform(p1);
    const p3 = spawnNextPlatform(p2);
    brPlatforms = [p0, p1, p2, p3];
    brCamX = 0; brTargetCamX = 0;
    ensureBridgePlatforms();
    const gy = getBridgeGroundY();
    brHero = { x: Math.max(p0.x + 16, p0.x + p0.w - 31), y: gy, vy: 0, rot: 0, walkPh: 0 };
    brPole = { x: p0.x + p0.w - 3, len: 0, ang: 0 };
    brPhase = 'idle';
    brLastTickLen = 0;
    const cloudCnt = Math.max(5, Math.ceil(W / 110));
    brClouds = Array.from({ length: cloudCnt }, (_, i) => {
      const layer = i % 3; // 0=远景轻云 1=中景主云 2=近景亮云
      return {
        x: i * (W / cloudCnt) + 18 + Math.random() * 28,
        y: (H < 440 ? 54 : 122) + layer * (H < 440 ? 24 : 42) + Math.random() * 10,
        w: (layer === 0 ? 104 : (layer === 1 ? 88 : 78)) + Math.random() * 22,
        spd: layer === 0 ? (2.8 + Math.random() * 1.2) : (layer === 1 ? (4.6 + Math.random() * 1.4) : (6.0 + Math.random() * 1.6)),
        alpha: layer === 0 ? 0.48 : (layer === 1 ? 0.84 : 0.88),
        variant: i % 3,
        phase: i * 1.35,
        bob: layer === 0 ? 1.1 : 1.6,
      };
    });
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelStart) window.PopOverseasSDK.levelStart('challenge_bridge', '1');
    host && host.refreshUI && host.refreshUI();
  }

  function reviveBridge() {
    const cur = brPlatforms[0];
    const gy = getBridgeGroundY();
    if (brPhase !== 'lose' && brPhase !== 'dropHero') {
      // 存活状态点击「护盾续命」：为小鸭开启金色护盾，下次坠崖自动弹回安全区不丢进度！
      brShield = true;
      try { ASMR.giftFanfare(0); } catch (_) {}
      host && host.toast && host.toast('✨ 金色护盾已开启！下次坠崖将自动安全弹回悬崖！', 2200);
      host && host.refreshUI && host.refreshUI();
      return;
    }
    brCamX = cur.x - getBridgeAnchorX();
    brTargetCamX = brCamX;
    brHero = { x: Math.max(cur.x + 16, cur.x + cur.w - 31), y: gy, vy: 0, rot: 0, walkPh: 0 };
    brPole = { x: cur.x + cur.w - 3, len: 0, ang: 0 };
    brPhase = 'idle';
    brLastTickLen = 0;
    brGrowT = 0;
    brLoseT = 0;
    brTapTipT = 0;
    brRevived = true;
    try { ASMR.giftFanfare(0); } catch (_) {}
    host && host.toast && host.toast('🪽 原地复活成功！看准距离再长按伸杆！', 2000);
    host && host.refreshUI && host.refreshUI();
  }

  function updateBridge(dt) {
    if (brTapTipT > 0) brTapTipT = Math.max(0, brTapTipT - dt);
    for (const c of brClouds) {
      c.x -= c.spd * dt;
      if (c.x < -c.w * 0.7 - 20) c.x = W + c.w * 0.6 + 20;
    }
    const gy = getBridgeGroundY();
    if (brPhase !== 'dropHero' && brPhase !== 'lose') brHero.y = gy;
    if (brPhase === 'grow') {
      brGrowT += dt;
      const growSpd = brScore < 3 ? 185 : (215 + Math.min(95, brScore * 5));
      brPole.len = Math.min(W * 0.92, brPole.len + growSpd * dt);
      if (brPole.len - brLastTickLen >= 24) {
        brLastTickLen = brPole.len;
        try { ASMR.ratchetTick(Math.min(3, Math.floor(brPole.len / 70)), 0); } catch (_) {}
      }
    } else if (brPhase === 'fallPole') {
      brPole.ang += dt * 5.8;
      if (brPole.ang >= Math.PI * 0.5) {
        brPole.ang = Math.PI * 0.5;
        const nxt = brPlatforms[1];
        const tipX = brPole.x + brPole.len;
        if (tipX < nxt.x - 2) {
          brLandResult = 'short';
          brWalkTargetX = Math.max(brHero.x + 8, tipX + 6);
        } else if (tipX > nxt.x + nxt.w + 2) {
          brLandResult = 'long';
          brWalkTargetX = Math.max(brHero.x + 12, tipX + 8);
        } else {
          const isPerf = Math.abs(tipX - nxt.bullX) <= 10.5;
          brLandResult = isPerf ? 'perfect' : 'ok';
          brWalkTargetX = Math.max(brHero.x + 12, Math.max(nxt.x + 15, nxt.x + nxt.w - 31));
        }
        brPhase = 'walk';
        try { ASMR.woodenFish(0.92, 0, 'rosewood'); } catch (_) {}
        host && host.shake && host.shake(1.8);
      }
    } else if (brPhase === 'walk') {
      const walkSpd = 245;
      brHero.x += walkSpd * dt;
      brHero.walkPh += dt * 20;
      if (brHero.x >= brWalkTargetX) {
        brHero.x = brWalkTargetX;
        if (brLandResult === 'short' || brLandResult === 'long') {
          if (brShield) {
            // 金色护盾救命：安全弹回当前悬崖，保留当前关卡与分数！
            brShield = false;
            const cur = brPlatforms[0];
            brHero = { x: Math.max(cur.x + 16, cur.x + cur.w - 31), y: gy, vy: 0, rot: 0, walkPh: 0 };
            brPole = { x: cur.x + cur.w - 3, len: 0, ang: 0 };
            brPhase = 'idle';
            brLastTickLen = 0;
            try { ASMR.chime(0); } catch (_) {}
            host && host.burst && host.burst(brHero.x - brCamX, gy - 26, '#FDE047', 22);
            host && host.addScore && host.addScore(0, brHero.x - brCamX, gy - 54, '✨ 护盾挡下坠崖！再试一次！', '#F59E0B');
            host && host.refreshUI && host.refreshUI();
            return;
          }
          brPhase = 'dropHero';
          brHero.vy = -85;
          try { ASMR.bombCartoonBoom(0); } catch (_) {}
          host && host.shake && host.shake(6);
          const why = brLandResult === 'short' ? '😱 杆太短掉下悬崖啦！' : '😱 杆太长走过头掉悬崖啦！';
          host && host.addScore && host.addScore(0, brHero.x - brCamX, gy - 48, why, '#EF4444');
        } else {
          const gain = brLandResult === 'perfect' ? 2 : 1;
          brScore += gain;
          if (brScore > brBest) brBest = brScore;
          if (brScore > 0 && brScore % 5 === 0 && typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelComplete) window.PopOverseasSDK.levelComplete('challenge_bridge', String(brScore), { puzzle: true, score: brScore, achievement: true });
          if (brLandResult === 'perfect') {
            brStreak++;
            try { ASMR.giftFanfare(0); } catch (_) {}
            host && host.burst && host.burst(brPlatforms[1].bullX - brCamX, gy - 6, '#FDE047', 26);
            host && host.addScore && host.addScore(25, brPlatforms[1].bullX - brCamX, gy - 54, `🎯 PERFECT ×${brStreak}!`, '#F59E0B');
            if (brStreak % 3 === 0 && typeof PopGrowth !== 'undefined' && PopGrowth.claimSurpriseCoins) {
              const r = PopGrowth.claimSurpriseCoins(10);
              if (r.granted > 0) host && host.toast && host.toast(`🔥 红心 ${brStreak} 连击！奖励 +${r.granted}💎`, 1800);
            }
          } else {
            brStreak = 0;
            try { ASMR.chime(0); } catch (_) {}
            host && host.addScore && host.addScore(12, brHero.x - brCamX, gy - 44, `★ 稳稳过桥 +${brScore}!`, '#10B981');
          }
          // 推进平台 & 镜头平滑前移
          brPlatforms.shift();
          brTargetCamX = brPlatforms[0].x - getBridgeAnchorX();
          ensureBridgePlatforms();
          brPole = { x: brPlatforms[0].x + brPlatforms[0].w - 3, len: 0, ang: 0 };
          brLastTickLen = 0;
          brPhase = 'pan';
          host && host.refreshUI && host.refreshUI();
        }
      }
    } else if (brPhase === 'pan') {
      brCamX += (brTargetCamX - brCamX) * Math.min(1, dt * 12);
      if (Math.abs(brTargetCamX - brCamX) < 1.8) {
        brCamX = brTargetCamX;
        brPhase = 'idle';
      }
    } else if (brPhase === 'dropHero') {
      brHero.vy += 1150 * dt;
      brHero.y += brHero.vy * dt;
      brHero.rot += dt * 7.5;
      if (brLandResult === 'short' && brPole.ang < Math.PI) {
        brPole.ang = Math.min(Math.PI, brPole.ang + dt * 6.5);
      }
      if (brHero.y > H + 70) {
        brPhase = 'lose';
        brLoseT = 0;
        if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelFail) window.PopOverseasSDK.levelFail('challenge_bridge', String(brScore + 1), brLandResult === 'short' ? 'short_pole' : 'long_pole', { puzzle: true, score: brScore });
        host && host.toast && host.toast(
          isAdOn()
            ? `💥 本局通过 ${brScore} 座悬崖！点屏幕重开或看视频原地复活`
            : `💥 本局通过 ${brScore} 座悬崖！点屏幕重开或点下方免费复活`,
          2600
        );
        host && host.refreshUI && host.refreshUI();
      }
    } else if (brPhase === 'lose') {
      brLoseT += dt;
    }
  }

  // 侧视角（朝右）3D 皮克斯质感动效萌鸭（行走迈步 / 蓄力前倾 / 坠崖扑翅张嘴 / 飘动小红围巾！）
  function drawSideDuckling(ctx, phase, walkPh, t) {
    const isWalk = phase === 'walk';
    const isGrow = phase === 'grow';
    const isFall = phase === 'dropHero' || phase === 'lose';
    const stride = isWalk ? Math.sin(walkPh) : (isFall ? Math.sin(t * 30) * 1.15 : 0);
    const liftA = isWalk ? Math.max(0, Math.cos(walkPh)) * 5 : (isFall ? 3 : 0);
    const liftB = isWalk ? Math.max(0, -Math.cos(walkPh)) * 5 : (isFall ? 3 : 0);
    const breath = Math.sin(t * 3.8) * 0.9;
    const leanAng = isGrow ? 0.14 : (isWalk ? 0.08 + Math.sin(walkPh * 2) * 0.04 : 0);
    const wave = Math.sin(t * 7.5 + (isWalk ? walkPh * 0.5 : 0));

    const drawLeg = (hipX, hipY, swing, lift, dark) => {
      ctx.save();
      ctx.translate(hipX, hipY);
      ctx.rotate(swing * 0.52);
      const legCol = dark ? '#C2410C' : '#EA580C';
      const footCol = dark ? '#D97706' : '#F97316';
      const footY = 12.5 - lift * 0.65;
      ctx.strokeStyle = legCol; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-1, footY); ctx.stroke();
      // 朝右圆润橘色小鸭蹼
      ctx.fillStyle = footCol;
      ctx.beginPath();
      ctx.moveTo(-3.5, footY);
      ctx.quadraticCurveTo(3, footY - 1.5, 9.5, footY + 0.5);
      ctx.quadraticCurveTo(10.5, footY + 3.2, 6, footY + 3.8);
      ctx.lineTo(-4, footY + 3.2);
      ctx.closePath(); ctx.fill();
      if (!dark) {
        ctx.fillStyle = 'rgba(255, 237, 213, 0.55)';
        ctx.beginPath(); ctx.ellipse(2.5, footY + 0.8, 3.2, 1.0, 0.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    };

    ctx.save();
    ctx.rotate(leanAng);

    // 1. 后侧腿脚（迈步交替在后）
    drawLeg(-3, 10, -stride, liftB, true);

    // 2. 向左迎风飘扬的小红探险围巾飘带（侧视角剪影灵魂！）
    ctx.save();
    const scStream = isWalk ? 1.35 : (isFall ? 1.5 : 0.85);
    ctx.fillStyle = '#B91C1C';
    ctx.beginPath();
    ctx.moveTo(-6, -1 + breath * 0.4);
    ctx.quadraticCurveTo(-15 * scStream, -3 + wave * 3.5, -23 * scStream, 2 + wave * 5);
    ctx.lineTo(-20 * scStream, 7 + wave * 4.5);
    ctx.quadraticCurveTo(-13 * scStream, 3 + wave * 2.5, -5, 4 + breath * 0.4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.moveTo(-6, -2 + breath * 0.4);
    ctx.quadraticCurveTo(-16 * scStream, -6 - wave * 2.8, -24 * scStream, -2 - wave * 4.2);
    ctx.lineTo(-22 * scStream, 3 - wave * 3.6);
    ctx.quadraticCurveTo(-14 * scStream, -1 - wave * 2, -5, 2.5 + breath * 0.4);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // 3. 翘起摇摆的萌鸭小尾羽（左侧）
    ctx.save();
    ctx.translate(-15, 4 + breath * 0.5);
    ctx.rotate(-0.22 + Math.sin(t * 9 + walkPh) * 0.12);
    const tailG = ctx.createLinearGradient(-8, -6, 4, 6);
    tailG.addColorStop(0, '#FEF08A'); tailG.addColorStop(1, '#EAB308');
    ctx.fillStyle = tailG;
    ctx.beginPath();
    ctx.moveTo(4, 3);
    ctx.quadraticCurveTo(-5, 3, -9, -4);
    ctx.quadraticCurveTo(-3, -6, 1, -2);
    ctx.quadraticCurveTo(-5, -9, -1, -10);
    ctx.quadraticCurveTo(5, -7, 6, 1);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // 4. 3D 饱满绒毛侧身（柔和顶光 + 暖橘腹影）
    const bodyG = ctx.createRadialGradient(2, 1 + breath * 0.4, 2, -2, 7 + breath * 0.4, 19);
    bodyG.addColorStop(0.00, '#FFFBEB');
    bodyG.addColorStop(0.32, '#FEF08A');
    bodyG.addColorStop(0.70, '#FACC15');
    bodyG.addColorStop(0.92, '#EAB308');
    bodyG.addColorStop(1.00, '#C27803');
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.ellipse(-2, 7 + breath * 0.4, 16.5, 12.8, -0.10, 0, Math.PI * 2);
    ctx.fill();
    // 软萌奶油前胸高光
    ctx.fillStyle = 'rgba(255, 253, 240, 0.48)';
    ctx.beginPath();
    ctx.ellipse(8.5, 6.5 + breath * 0.4, 5.2, 6.8, 0.18, 0, Math.PI * 2);
    ctx.fill();

    // 5. 前侧腿脚（明亮橘色鸭蹼，行走时清晰前后跨步！）
    drawLeg(3.5, 10.5, stride, liftA, false);

    // 6. 3D 圆润侧脸小鸭头 + 呆毛羽冠
    const hy = -10.5 + breath;
    // 头顶翘起的两撮呆毛
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(2, hy - 12.5);
    ctx.quadraticCurveTo(-1, hy - 20.5, -5.5, hy - 18.5);
    ctx.quadraticCurveTo(-2, hy - 14.5, 0, hy - 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(4.5, hy - 13);
    ctx.quadraticCurveTo(3.5, hy - 19, -0.5, hy - 17.5);
    ctx.quadraticCurveTo(1.5, hy - 14, 2.5, hy - 12);
    ctx.closePath(); ctx.fill();

    const headG = ctx.createRadialGradient(1, hy - 5, 2, 4, hy, 15.5);
    headG.addColorStop(0.00, '#FFFDF2');
    headG.addColorStop(0.38, '#FEF08A');
    headG.addColorStop(0.75, '#FACC15');
    headG.addColorStop(1.00, '#D97706');
    ctx.fillStyle = headG;
    ctx.beginPath();
    ctx.ellipse(4, hy, 14.2, 13.5, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // 7. 朝右立体圆润小鸭扁嘴（坠崖时惊恐张开嘎嘎叫！）
    const bx = 15.5, by = hy + 2.2;
    const mouthOpen = isFall ? 0.34 : 0;
    // 下嘴唇
    ctx.save();
    ctx.translate(bx, by + 1.5);
    ctx.rotate(mouthOpen);
    ctx.fillStyle = '#C2410C';
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.quadraticCurveTo(5.5, 4.2, 10.5, 1.8);
    ctx.quadraticCurveTo(5.5, -0.5, -1, -1.2);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // 坠崖张嘴露出的小粉舌头
    if (isFall) {
      ctx.fillStyle = '#FB7185';
      ctx.beginPath(); ctx.ellipse(bx + 3.5, by + 1.8, 3.2, 1.8, 0.12, 0, Math.PI * 2); ctx.fill();
    }
    // 上嘴唇（光泽立体扁嘴）
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-mouthOpen * 0.7);
    const billG = ctx.createLinearGradient(0, -4, 0, 3);
    billG.addColorStop(0, '#FDBA74'); billG.addColorStop(0.45, '#F97316'); billG.addColorStop(1, '#C2410C');
    ctx.fillStyle = billG;
    ctx.beginPath();
    ctx.moveTo(-1.5, -2.8);
    ctx.quadraticCurveTo(4.5, -4.6, 11.8, -1.4);
    ctx.quadraticCurveTo(13.2, 0.4, 11.0, 1.8);
    ctx.quadraticCurveTo(5.2, 2.2, -1.5, 1.2);
    ctx.closePath(); ctx.fill();
    // 扁嘴顶光泽高光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.beginPath(); ctx.ellipse(5.5, -2.0, 3.6, 1.0, 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 8. 围在脖颈上的立体小红英雄围巾
    const colG = ctx.createLinearGradient(-8, -1, 14, 4);
    colG.addColorStop(0, '#DC2626'); colG.addColorStop(0.45, '#F87171'); colG.addColorStop(1, '#B91C1C');
    ctx.fillStyle = colG;
    ctx.beginPath();
    ctx.moveTo(-7.5, -0.5 + breath * 0.6);
    ctx.quadraticCurveTo(4, 5.2 + breath * 0.6, 14.5, 0.6 + breath * 0.6);
    ctx.quadraticCurveTo(15.2, 4.4 + breath * 0.6, 13.0, 5.4 + breath * 0.6);
    ctx.quadraticCurveTo(3.5, 9.5 + breath * 0.6, -8.5, 4.0 + breath * 0.6);
    ctx.closePath(); ctx.fill();

    // 9. 侧脸灵动水汪汪 3D 大眼 + 蜜桃腮红
    const ex = 10.5, ey = hy - 1.5;
    if (isFall) {
      // 惊恐圆睁白眼眶 + 小瞳孔
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(ex, ey, 4.2, 4.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#1E1B18';
      ctx.beginPath(); ctx.arc(ex + 1.0, ey + 0.4, 2.0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ex + 1.7, ey - 0.5, 0.85, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#1E140C';
      ctx.beginPath(); ctx.ellipse(ex, ey, 3.3, 4.0, 0.05, 0, Math.PI * 2); ctx.fill();
      // 温暖虹膜琥珀底光
      ctx.fillStyle = 'rgba(217, 119, 6, 0.52)';
      ctx.beginPath(); ctx.arc(ex + 0.4, ey + 1.6, 1.5, 0, Math.PI * 2); ctx.fill();
      // 双高光星点
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ex + 1.2, ey - 1.4, 1.45, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(ex - 0.9, ey + 1.1, 0.65, 0, Math.PI * 2); ctx.fill();
      // 蓄力伸杆时专注的小眉毛！
      if (isGrow) {
        ctx.strokeStyle = '#92400E'; ctx.lineWidth = 1.9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 3.6, ey - 5.4); ctx.lineTo(ex + 3.2, ey - 3.6); ctx.stroke();
      }
    }
    // 软萌蜜桃腮红
    ctx.fillStyle = 'rgba(251, 113, 133, 0.42)';
    ctx.beginPath(); ctx.ellipse(7.8, hy + 4.2, 3.6, 2.2, 0.08, 0, Math.PI * 2); ctx.fill();

    // 10. 立体侧翼小翅膀（行走小幅摆动，坠崖疯狂上下扑棱！）
    ctx.save();
    ctx.translate(-1.5, 5.5 + breath * 0.5);
    const wingAng = isFall
      ? -0.55 + Math.sin(t * 36) * 0.85
      : (isGrow ? -0.32 : (isWalk ? Math.sin(walkPh) * 0.24 - 0.08 : Math.sin(t * 3.8) * 0.06));
    ctx.rotate(wingAng);
    const wingG = ctx.createLinearGradient(0, -6, 0, 8);
    wingG.addColorStop(0, '#FEF08A'); wingG.addColorStop(0.65, '#F59E0B'); wingG.addColorStop(1, '#D97706');
    ctx.fillStyle = wingG;
    ctx.beginPath();
    ctx.moveTo(5.5, -2.5);
    ctx.quadraticCurveTo(-5, -5.5, -11.5, 1.5);
    ctx.quadraticCurveTo(-7.5, 7.5, 1.5, 6.2);
    ctx.quadraticCurveTo(7, 4.5, 5.5, -2.5);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.28)'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawBridge(ctx) {
    const gy = getBridgeGroundY();
    if (brPhase !== 'dropHero' && brPhase !== 'lose') brHero.y = gy;
    // 1. 阳光皮克斯暖天晴空（向上向下全屏无缝延伸，消除顶栏与底栏 18px/46px 露底缝！）
    const sky = ctx.createLinearGradient(0, -24, 0, H + 80);
    sky.addColorStop(0, '#E0F2FE');
    sky.addColorStop(0.32, '#BAE6FD');
    sky.addColorStop(0.68, '#FEF3C7');
    sky.addColorStop(1, '#FDBA74');
    ctx.fillStyle = sky; ctx.fillRect(0, -24, W, H + 104);

    // 温暖太阳光晕
    const sunG = ctx.createRadialGradient(W * 0.74, gy - 160, 10, W * 0.74, gy - 160, 76);
    sunG.addColorStop(0, '#FFFFFF'); sunG.addColorStop(0.4, 'rgba(254, 240, 138, 0.92)'); sunG.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(W * 0.74, gy - 160, 76, 0, Math.PI * 2); ctx.fill();

    // 宽幅舒展绘本风积云（单路径整体填充，零内部圆圈接缝，天蓝底影 + 纯白蓬松云体 + 柔和呼吸缓漂）
    const cloudNowT = performance.now() / 1000;
    for (const cl of brClouds) {
      const cw = cl.w;
      const cyCloud = cl.y + Math.sin(cloudNowT * 0.42 + (cl.phase || 0)) * (cl.bob || 1.4);
      const baseH = cw * 0.135;
      const baseY = cyCloud + cw * 0.055;
      const al = cl.alpha || 0.82;
      const v = cl.variant || 0;
      const puffs = v === 0
        ? [{ ox: -0.32, oy: 0.025, r: 0.115 }, { ox: -0.15, oy: -0.045, r: 0.165 }, { ox: 0.07, oy: -0.068, r: 0.180 }, { ox: 0.25, oy: -0.015, r: 0.135 }, { ox: 0.37, oy: 0.040, r: 0.095 }]
        : (v === 1
          ? [{ ox: -0.34, oy: 0.038, r: 0.100 }, { ox: -0.19, oy: -0.022, r: 0.145 }, { ox: 0.00, oy: -0.072, r: 0.185 }, { ox: 0.20, oy: -0.030, r: 0.148 }, { ox: 0.35, oy: 0.032, r: 0.102 }]
          : [{ ox: -0.31, oy: 0.030, r: 0.110 }, { ox: -0.10, oy: -0.062, r: 0.175 }, { ox: 0.14, oy: -0.038, r: 0.155 }, { ox: 0.33, oy: 0.030, r: 0.105 }]);
      const traceCloud = (dx, dy) => {
        const rw = cw * 0.90;
        ctx.beginPath();
        ctx.roundRect(cl.x + dx - rw * 0.5, baseY + dy - baseH * 0.5, rw, baseH, baseH * 0.5);
        for (let k = 0; k < puffs.length; k++) {
          const pf = puffs[k];
          const px = cl.x + dx + pf.ox * cw;
          const py = cyCloud + dy + pf.oy * cw;
          const pr = pf.r * cw;
          ctx.moveTo(px + pr, py);
          ctx.arc(px, py, pr, 0, Math.PI * 2);
        }
      };
      ctx.save();
      ctx.globalAlpha = al * 0.46;
      ctx.fillStyle = '#C6E2FA';
      traceCloud(0, cw * 0.026);
      ctx.fill();
      ctx.globalAlpha = al * 0.96;
      ctx.fillStyle = '#FFFFFF';
      traceCloud(0, 0);
      ctx.fill();
      ctx.restore();
    }

    // 远景青翠峡谷柔雾山峦（延伸至底栏后方，全面屏真机绝无底部断层！）
    ctx.fillStyle = 'rgba(134, 239, 172, 0.45)';
    ctx.beginPath();
    ctx.moveTo(-4, H + 220); ctx.lineTo(-4, gy - 36);
    ctx.quadraticCurveTo(W * 0.24, gy - 102, W * 0.52, gy - 44);
    ctx.quadraticCurveTo(W * 0.78, gy - 110, W + 4, gy - 38);
    ctx.lineTo(W + 4, H + 220); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(74, 222, 128, 0.28)';
    ctx.beginPath();
    ctx.moveTo(-4, H + 220); ctx.lineTo(-4, gy - 18);
    ctx.quadraticCurveTo(W * 0.35, gy - 68, W * 0.7, gy - 20);
    ctx.quadraticCurveTo(W * 0.88, gy - 54, W + 4, gy - 16);
    ctx.lineTo(W + 4, H + 220); ctx.closePath(); ctx.fill();

    // 顶部大号分数 HUD（自动贴合 H5 提示栏 / 手机横屏 / 微信安全区，绝不与提示条重叠！）
    const hudH = H < 440 ? 34 : 40;
    const hudY = getTopSafeY(H < 440 ? 44 : 92);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath(); ctx.roundRect(W * 0.5 - 94, hudY, 188, hudH, hudH * 0.5); ctx.fill();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#B45309'; ctx.font = H < 440 ? 'bold 16px sans-serif' : 'bold 18px sans-serif';
    ctx.fillText(`★ 第 ${brScore + 1} 关`, W * 0.5 - 28, hudY + hudH * 0.5);
    ctx.fillStyle = '#0F766E'; ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText(`最高 ${brBest}`, W * 0.5 + 48, hudY + hudH * 0.5);

    // 2. 世界坐标系（随镜头平滑左移）
    ctx.save();
    ctx.translate(-brCamX, 0);

    // 3D 悬崖石柱 + 翠绿厚草皮顶盖 + 红心靶点
    for (let i = 0; i < brPlatforms.length; i++) {
      const p = brPlatforms[i];
      const stoneG = ctx.createLinearGradient(p.x, gy, p.x + p.w, gy);
      stoneG.addColorStop(0, '#334155'); stoneG.addColorStop(0.7, '#1E293B'); stoneG.addColorStop(1, '#0F172A');
      ctx.fillStyle = stoneG;
      ctx.beginPath(); ctx.roundRect(p.x, gy, p.w, H - gy + 240, [8, 8, 0, 0]); ctx.fill();
      // 石柱立体侧面亮棱
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(p.x + 2, gy + 12, 5, H - gy + 200);
      // 3D 翠绿草坪顶盖
      const grassG = ctx.createLinearGradient(0, gy - 4, 0, gy + 14);
      grassG.addColorStop(0, '#4ADE80'); grassG.addColorStop(1, '#15803D');
      ctx.fillStyle = grassG;
      ctx.beginPath(); ctx.roundRect(p.x - 2, gy - 2, p.w + 4, 15, [8, 8, 5, 5]); ctx.fill();

      // 目标悬崖正中央发光红心靶点（落点正中触发 PERFECT 暴击！）
      if (i >= 1) {
        ctx.fillStyle = '#EF4444';
        ctx.beginPath(); ctx.roundRect(p.bullX - 9, gy - 3, 18, 7, 3.5); ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath(); ctx.roundRect(p.bullX - 4, gy - 2, 8, 4, 2); ctx.fill();
      }
    }

    // 3. 立体金竹伸缩桥杆
    if (brPole.len > 1) {
      ctx.save();
      ctx.translate(brPole.x, gy + 1);
      ctx.rotate(brPole.ang);
      const pg = ctx.createLinearGradient(-4, 0, 4, 0);
      pg.addColorStop(0, '#FEF08A'); pg.addColorStop(0.5, '#F59E0B'); pg.addColorStop(1, '#92400E');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.roundRect(-4, -brPole.len, 8, brPole.len, 4); ctx.fill();
      ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1.2; ctx.stroke();
      // 竹节纹理
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.45)'; ctx.lineWidth = 1.5;
      for (let d = 22; d < brPole.len - 8; d += 24) {
        ctx.beginPath(); ctx.moveTo(-4, -d); ctx.lineTo(4, -d); ctx.stroke();
      }
      // 伸长时顶端闪烁火花提示 + 首关弧线落点视觉引导（零文字理解成本）
      if (brPhase === 'grow') {
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath(); ctx.arc(0, -brPole.len, 6, 0, Math.PI * 2); ctx.fill();
        if (brScore === 0 && brPole.len > 14) {
          ctx.save();
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.arc(0, 0, brPole.len, -Math.PI * 0.5, 0);
          ctx.stroke();
          ctx.setLineDash([]);
          const nxtP = brPlatforms[1];
          const landOk = nxtP && (brPole.x + brPole.len >= nxtP.x - 2) && (brPole.x + brPole.len <= nxtP.x + nxtP.w + 2);
          ctx.fillStyle = landOk ? '#22C55E' : '#F59E0B';
          ctx.beginPath(); ctx.arc(brPole.len, 0, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    }

    // 4. 侧视角 3D 动效萌鸭主角（行走迈步 / 蓄力前倾 / 坠崖惊恐扑翅 + 地面投影！）
    const nowT = performance.now() / 1000;
    const bob = brPhase === 'walk' ? -Math.abs(Math.sin(brHero.walkPh)) * 5.5 : 0;
    ctx.save();
    if (brPhase !== 'dropHero' && brPhase !== 'lose') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.beginPath(); ctx.ellipse(brHero.x, gy + 1, 15, 4.2, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.translate(brHero.x, brHero.y - 25 + bob);
    ctx.rotate(brHero.rot);
    drawSideDuckling(ctx, brPhase, brHero.walkPh, nowT);
    // 激活护盾时环绕金色流光保护泡！
    if (brShield && brPhase !== 'dropHero' && brPhase !== 'lose') {
      const shG = ctx.createRadialGradient(-8, -8, 4, 0, 0, 32);
      shG.addColorStop(0, 'rgba(254, 249, 195, 0.08)');
      shG.addColorStop(0.76, 'rgba(250, 204, 21, 0.22)');
      shG.addColorStop(1, 'rgba(253, 224, 71, 0.65)');
      ctx.fillStyle = shG;
      ctx.beginPath(); ctx.arc(0, -1, 31, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)'; ctx.lineWidth = 1.8; ctx.stroke();
    }
    ctx.restore();
    ctx.restore();

    // 按住提示气泡（仅开局首关显示，动态测量文本宽度确保英文与中文均完整包裹零溢出）
    if (brPhase === 'idle' && brScore === 0) {
      const tipMsg = brTapTipT > 0 ? '👆 按住不放伸长桥杆，松手搭桥！' : '👇 长按屏幕伸长桥杆，松手放桥！';
      ctx.font = 'bold 12.5px sans-serif';
      const tipW = Math.min(W - 20, Math.max(208, ctx.measureText(tipMsg).width + 32));
      const pulse = brTapTipT > 0 ? (0.85 + Math.sin(nowT * 10) * 0.15) : 1;
      ctx.save();
      ctx.globalAlpha = pulse;
      const tipY = Math.max(hudY + hudH + 10, gy - 116);
      ctx.fillStyle = brTapTipT > 0 ? '#FEF3C7' : 'rgba(255,255,255,0.92)';
      ctx.beginPath(); ctx.roundRect(W * 0.5 - tipW * 0.5, tipY, tipW, 34, 17); ctx.fill();
      if (brTapTipT > 0) { ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.fillStyle = brTapTipT > 0 ? '#B45309' : '#7C3AED'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tipMsg, W * 0.5, tipY + 17, tipW - 18);
      ctx.restore();
    }

    // 坠崖失败居中提示卡片（严格水平/视觉居中，绝不偏左或被刘海/底栏遮挡！）
    if (brPhase === 'lose') {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.fillRect(0, -24, W, H + 104);
      const cw = Math.min(316, W - 32), ch = 130;
      const cx0 = (W - cw) * 0.5;
      const cy0 = Math.max(H < 440 ? 54 : 155, Math.min(H - ch - 68, H * 0.46 - ch * 0.5));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.beginPath(); ctx.roundRect(cx0, cy0, cw, ch, 20); ctx.fill();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#DC2626'; ctx.font = 'bold 16px sans-serif';
      ctx.fillText('😱 小鸭掉进峡谷啦！', W * 0.5, cy0 + 32, cw - 24);
      ctx.fillStyle = '#334155'; ctx.font = 'bold 13px sans-serif';
      ctx.fillText(`本局闯过 ${brScore} 座悬崖 · 历史最高 ${brBest}`, W * 0.5, cy0 + 65, cw - 24);
      ctx.fillStyle = '#0F766E'; ctx.font = 'bold 12px sans-serif';
      const loseHint = (showBoosterBtn() && !brRevived) ? '👆 轻点屏幕立即重开，或点下方「原地复活」' : '👆 轻点屏幕立即重新挑战';
      ctx.fillText(loseHint, W * 0.5, cy0 + 99, cw - 24);
      ctx.restore();
    }
  }

  // =========================================================================
  // 2. 🔩 救救萌鸭·拧螺丝 (screw) — 3D 棚拍小鸭 + 立体厚亚克力锁板
  // =========================================================================
  const SCREW_COLS = [
    { id: 'red',    fill: '#EF4444', rim: '#991B1B', hi: '#FECACA', name: '红' },
    { id: 'blue',   fill: '#3B82F6', rim: '#1E40AF', hi: '#BFDBFE', name: '蓝' },
    { id: 'yellow', fill: '#F59E0B', rim: '#B45309', hi: '#FEF08A', name: '黄' },
    { id: 'green',  fill: '#10B981', rim: '#047857', hi: '#A7F3D0', name: '绿' },
    { id: 'purple', fill: '#8B5CF6', rim: '#5B21B6', hi: '#DDD6FE', name: '紫' },
  ];
  let scLevel = 1, scBoards = [], scScrews = [], scBoxes = [], scBoxQueue = [];
  let scWaitMax = 5, scWait = [], scFlying = [], scState = 'play', scDuckT = 0, scRevived = false;
  let scLayoutSnap = null;

  function getScrewLayout() {
    const isLand = W > H && H < 480 && W >= 560;
    const dockTopRaw = (typeof GameGlobal !== 'undefined' && typeof GameGlobal.__PLAY_DOCK_TOP_LOCAL === 'number')
      ? GameGlobal.__PLAY_DOCK_TOP_LOCAL
      : ((typeof window !== 'undefined' && typeof window.__PLAY_DOCK_TOP_LOCAL === 'number') ? window.__PLAY_DOCK_TOP_LOCAL : 0);
    const botPad = isLand ? 58 : 68;
    const wxDockTop = dockTopRaw > 180 ? (dockTopRaw - 12) : (H - botPad);
    const maxBotY = Math.min(H - botPad, wxDockTop);

    if (isLand) {
      const topSafe = getTopSafeY(48);
      const bubbleMinY = topSafe + 12;
      const boardTop = topSafe + 28;
      const availH = Math.max(145, maxBotY - boardTop);
      const scScale = Math.max(0.56, Math.min(0.96, (availH * 0.48) / 100, (W * 0.44) / 248));
      const boardCx = Math.round(W * 0.34);
      const boardCy = boardTop + availH * 0.50;
      const rightCx = Math.round(W * 0.72);
      const boxW = Math.min(114, Math.max(92, Math.round(W * 0.135)));
      const boxH = availH < 210 ? 42 : 48;
      const boxGap = 14;
      const trayW = Math.min(280, Math.round(W * 0.37));
      const trayH = availH < 210 ? 32 : 36;
      const groupH = 12 + 26 + boxH + 16 + trayH;
      const rightTop = Math.max(topSafe + 8, Math.min(maxBotY - groupH - 4, Math.round(boardCy - groupH * 0.5)));
      const lblY = rightTop + 11;
      const boxY = lblY + 26;
      const trayX = rightCx - trayW * 0.5, trayY = boxY + boxH + 16, waitY = trayY + trayH * 0.5;
      const duckSz = Math.round(134 * scScale);
      return {
        isLand: true, maxBotY, scScale, boardCx, boardCy, bubbleMinY,
        lblX: rightCx, lblY,
        boxCx: rightCx, boxW, boxH, boxGap, boxY,
        trayX, trayY, trayW, trayH, waitY,
        duckX: boardCx, duckY: boardCy, duckSz,
      };
    }

    const topSafe = getTopSafeY(86);
    const lblY = Math.max(97.5, topSafe + 12);
    const boxY = lblY + 26.5;
    const trayW = Math.min(W - 44, 420);
    const trayY = boxY + 58;
    const waitY = trayY + 18;
    const bubbleMinY = trayY + 50;
    const boardTopMin = trayY + 64;
    const availH = Math.max(150, maxBotY - boardTopMin);
    const scScale = Math.max(0.68, Math.min(1, availH / 210, (W - 26) / 252));
    const boardCx = W * 0.5;
    const boardCy = Math.max(boardTopMin + Math.round(98 * scScale), Math.min(maxBotY - Math.round(98 * scScale), boardTopMin + availH * 0.5));
    return {
      isLand: false, maxBotY, scScale, boardCx, boardCy, bubbleMinY,
      lblX: W * 0.5, lblY,
      boxCx: W * 0.5, boxW: 114, boxH: 52, boxGap: 18, boxY,
      trayX: (W - trayW) * 0.5, trayY, trayW, trayH: 36, waitY,
      duckX: W * 0.5, duckY: boardCy, duckSz: Math.round(132 * scScale),
    };
  }

  function relayoutScrewEntities() {
    if (!scBoards.length || !scLayoutSnap) return;
    const L = getScrewLayout();
    const ox = scLayoutSnap.boardCx, oy = scLayoutSnap.boardCy, os = scLayoutSnap.scScale || 1;
    if (Math.abs(L.boardCx - ox) < 0.5 && Math.abs(L.boardCy - oy) < 0.5 && Math.abs(L.scScale - os) < 0.002) return;
    const k = L.scScale / os;
    for (const b of scBoards) {
      b.x = L.boardCx + (b.x - ox) * k;
      b.y = L.boardCy + (b.y - oy) * k;
      b.w = Math.round(b.w * k);
      b.h = Math.round(b.h * k);
    }
    for (const s of scScrews) {
      s.x = L.boardCx + (s.x - ox) * k;
      s.y = L.boardCy + (s.y - oy) * k;
    }
    scLayoutSnap = { boardCx: L.boardCx, boardCy: L.boardCy, scScale: L.scScale };
  }

  function buildScrewLevel(lv) {
    scLevel = Math.max(1, Math.min(6, lv));
    scRevived = false;
    scState = 'play'; scWaitMax = 5; scWait = []; scFlying = []; scDuckT = 0;
    const numColors = Math.min(5, 2 + Math.ceil(scLevel * 0.6));
    const triplesPerColor = scLevel <= 2 ? 2 : (scLevel <= 4 ? 2 : 3);
    const totalScrews = numColors * triplesPerColor * 3;
    const colorPool = [], boxQueue = [];
    for (let c = 0; c < numColors; c++) {
      for (let t = 0; t < triplesPerColor; t++) { boxQueue.push(c); colorPool.push(c, c, c); }
    }
    for (let i = colorPool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [colorPool[i], colorPool[j]] = [colorPool[j], colorPool[i]]; }
    for (let i = boxQueue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [boxQueue[i], boxQueue[j]] = [boxQueue[j], boxQueue[i]]; }
    if (boxQueue.length >= 2 && boxQueue[0] === boxQueue[1]) {
      const alt = boxQueue.findIndex(x => x !== boxQueue[0]);
      if (alt > 1) [boxQueue[1], boxQueue[alt]] = [boxQueue[alt], boxQueue[1]];
    }
    scBoxes = [{ colIdx: boxQueue.shift(), filled: 0 }, { colIdx: boxQueue.shift(), filled: 0 }];
    scBoxQueue = boxQueue;

    const L = getScrewLayout();
    const scScale = L.scScale;
    const cx = L.boardCx, cy = L.boardCy;
    scLayoutSnap = { boardCx: cx, boardCy: cy, scScale };
    const boardPalette = [
      ['rgba(251, 146, 60, 0.72)', '#EA580C', '#FFEDD5'],
      ['rgba(96, 165, 250, 0.72)', '#2563EB', '#DBEAFE'],
      ['rgba(244, 114, 182, 0.72)', '#DB2777', '#FCE7F3'],
      ['rgba(52, 211, 153, 0.72)', '#059669', '#D1FAE5'],
      ['rgba(167, 139, 250, 0.72)', '#7C3AED', '#EDE9FE'],
      ['rgba(250, 204, 21, 0.74)', '#CA8A04', '#FEF9C3'],
    ];
    const numBoards = Math.max(4, Math.min(9, Math.ceil(totalScrews / 3)));
    scBoards = []; scScrews = [];
    const templates = [
      { ox: 0, oy: -60, w: 234, h: 64, rot: 0 },
      { ox: 0, oy: 52,  w: 234, h: 64, rot: 0 },
      { ox: -56, oy: 0, w: 72,  h: 198, rot: 0.04 },
      { ox: 56,  oy: 0, w: 72,  h: 198, rot: -0.04 },
      { ox: 0, oy: -4,  w: 214, h: 66, rot: 0.30 },
      { ox: 0, oy: -4,  w: 214, h: 66, rot: -0.30 },
      { ox: -36, oy: -28, w: 160, h: 68, rot: -0.12 },
      { ox: 36,  oy: 28,  w: 160, h: 68, rot: 0.12 },
      { ox: 0, oy: 0, w: 174, h: 120, rot: 0 },
    ];
    let poolIdx = 0;
    for (let b = 0; b < numBoards; b++) {
      const tpl = templates[b % templates.length], pal = boardPalette[b % boardPalette.length];
      const board = { id: b, x: cx + tpl.ox * scScale, y: cy + tpl.oy * scScale, w: Math.round(tpl.w * scScale), h: Math.round(tpl.h * scScale), rot: tpl.rot, fill: pal[0], stroke: pal[1], rimHi: pal[2], falling: false, gone: false, vx: 0, vy: 0, vr: 0 };
      scBoards.push(board);
      const remainBoards = numBoards - b, remainScrews = totalScrews - poolIdx;
      const countHere = b === numBoards - 1 ? remainScrews : Math.max(2, Math.min(4, Math.round(remainScrews / remainBoards)));
      const horiz = board.w >= board.h;
      for (let k = 0; k < countHere && poolIdx < totalScrews; k++) {
        const frac = countHere === 1 ? 0 : (k / (countHere - 1) - 0.5);
        const lx = horiz ? frac * (board.w - 46) : (k % 2 === 0 ? -12 : 12);
        const ly = horiz ? ((k % 2 === 0 ? -1 : 1) * (board.h > 90 ? 22 : 0)) : frac * (board.h - 46);
        const cos = Math.cos(board.rot), sin = Math.sin(board.rot);
        scScrews.push({
          id: poolIdx, boardId: b, colIdx: colorPool[poolIdx],
          x: board.x + lx * cos - ly * sin, y: board.y + lx * sin + ly * cos,
          removed: false, frozen: scLevel >= 4 && b >= numBoards - 3 && Math.random() < 0.25,
        });
        poolIdx++;
      }
    }
    const topScrews = scScrews.filter(s => s.boardId >= numBoards - 2);
    if (topScrews.length >= 2 && scBoxes[0] && !topScrews.some(s => s.colIdx === scBoxes[0].colIdx)) {
      const donor = scScrews.find(s => s.colIdx === scBoxes[0].colIdx);
      if (donor) { const tmp = topScrews[0].colIdx; topScrews[0].colIdx = donor.colIdx; donor.colIdx = tmp; }
    }
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelStart) window.PopOverseasSDK.levelStart('challenge_screw', String(scLevel));
    host && host.refreshUI && host.refreshUI();
  }

  function isScrewBlocked(screw) {
    const own = scBoards[screw.boardId];
    if (!own || own.falling || own.gone) return false;
    for (let i = screw.boardId + 1; i < scBoards.length; i++) {
      const b = scBoards[i];
      if (b.falling || b.gone) continue;
      const dx = screw.x - b.x, dy = screw.y - b.y, c = Math.cos(-b.rot), s = Math.sin(-b.rot);
      if (Math.abs(dx * c - dy * s) < b.w * 0.5 - 3 && Math.abs(dx * s + dy * c) < b.h * 0.5 - 3) return true;
    }
    return false;
  }

  function getScrewBoxPos(idx) {
    const L = getScrewLayout();
    const total = L.boxW * 2 + L.boxGap;
    return { x: L.boxCx - total * 0.5 + idx * (L.boxW + L.boxGap), y: L.boxY, w: L.boxW, h: L.boxH };
  }
  function getWaitHolePos(idx) {
    const L = getScrewLayout();
    const gap = L.isLand ? 6 : 8;
    const sz = Math.min(L.isLand ? 34 : 44, Math.floor((L.trayW - 18 - gap * (scWaitMax - 1)) / scWaitMax));
    const total = scWaitMax * sz + (scWaitMax - 1) * gap;
    return { x: L.trayX + (L.trayW - total) * 0.5 + idx * (sz + gap) + sz * 0.5, y: L.waitY, r: sz * 0.44 };
  }

  function refillBoxAndDrainWait() {
    for (let i = 0; i < scBoxes.length; i++) {
      const bx = scBoxes[i];
      if (bx && bx.filled >= 3) {
        const pos = getScrewBoxPos(i);
        ASMR.chime((pos.x / W) * 2 - 1);
        host && host.burst && host.burst(pos.x + pos.w * 0.5, pos.y + pos.h * 0.5, SCREW_COLS[bx.colIdx].fill, 18);
        host && host.addScore && host.addScore(25, pos.x + pos.w * 0.5, pos.y + 10, '📦 装箱消除 +25!', SCREW_COLS[bx.colIdx].fill);
        scBoxes[i] = scBoxQueue.length > 0 ? { colIdx: scBoxQueue.shift(), filled: 0 } : null;
      }
    }
    let moved = true;
    while (moved) {
      moved = false;
      for (let wi = scWait.length - 1; wi >= 0; wi--) {
        const bIdx = scBoxes.findIndex(b => b && b.colIdx === scWait[wi].colIdx && b.filled < 3);
        if (bIdx >= 0) {
          scWait.splice(wi, 1); scBoxes[bIdx].filled++; moved = true;
          if (scBoxes[bIdx].filled >= 3) { refillBoxAndDrainWait(); return; }
        }
      }
    }
    const leftScrews = scScrews.filter(s => !s.removed).length;
    if (leftScrews === 0 && scWait.length === 0 && scFlying.length === 0) {
      scState = 'win'; ASMR.giftFanfare(0);
      if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelComplete) window.PopOverseasSDK.levelComplete('challenge_screw', String(scLevel), { puzzle: true, score: 100, achievement: true });
      const r = (typeof PopGrowth !== 'undefined' && PopGrowth.claimSurpriseCoins) ? PopGrowth.claimSurpriseCoins(25) : { granted: 0 };
      host && host.burst && host.burst(W * 0.5, H * 0.48, '#FDE047', 34);
      host && host.addScore && host.addScore(100, W * 0.5, H * 0.36, `🎉 第 ${scLevel} 关小鸭获救!`, '#10B981');
      host && host.toast && host.toast(r.granted > 0 ? `🎉 救出 3D 小鸭！通关奖励 +${r.granted}💎` : '🎉 救出 3D 小鸭！通关 +100 解压值 ✨', 2400);
      host && host.refreshUI && host.refreshUI();
    } else if (scWait.length >= scWaitMax && scFlying.length === 0) {
      if (!scWait.some(w => scBoxes.some(b => b && b.colIdx === w.colIdx && b.filled < 3))) {
        scState = 'lose'; ASMR.bombCartoonBoom(0); host && host.shake && host.shake(5);
        if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelFail) window.PopOverseasSDK.levelFail('challenge_screw', String(scLevel), 'holes_full', { puzzle: true, score: 0 });
        host && host.toast && host.toast(
          isAdOn()
            ? '😵 暂存孔塞满啦！可看激励视频清孔复活或重开'
            : '😵 暂存孔塞满啦！点下方「清孔复活」或重开本关',
          2400
        );
        host && host.refreshUI && host.refreshUI();
      }
    }
  }

  function clickScrew(px, py) {
    if (scState !== 'play') return;
    for (let i = scScrews.length - 1; i >= 0; i--) {
      const s = scScrews[i];
      if (s.removed || Math.hypot(px - s.x, py - s.y) > 22) continue;
      if (isScrewBlocked(s)) { ASMR.ratchetTick(0, 0); host && host.toast && host.toast('🔒 被上层锁板挡住了，先拆上面的挡板哦！', 1400); return; }
      if (s.frozen) {
        s.frozen = false; ASMR.iceCrack(1.1, (s.x / W) * 2 - 1);
        host && host.burst && host.burst(s.x, s.y, '#BAE6FD', 10);
        host && host.addScore && host.addScore(5, s.x, s.y - 18, '❄️ 敲碎冰壳!', '#38BDF8');
        return;
      }
      const boxIdx = scBoxes.findIndex(b => b && b.colIdx === s.colIdx && b.filled < 3);
      let destX, destY;
      if (boxIdx >= 0) {
        const bp = getScrewBoxPos(boxIdx);
        destX = bp.x + 23 + scBoxes[boxIdx].filled * ((bp.w - 46) / 2); destY = bp.y + bp.h * 0.56;
        scBoxes[boxIdx].filled++;
      } else {
        if (scWait.length >= scWaitMax) { host && host.toast && host.toast('😵 暂存孔满啦！试试磁铁清孔道具吧', 1600); return; }
        const wp = getWaitHolePos(scWait.length); destX = wp.x; destY = wp.y;
        scWait.push({ colIdx: s.colIdx });
      }
      s.removed = true;
      ASMR.screwUnscrew(0.95 + s.colIdx * 0.08, (s.x / W) * 2 - 1);
      scFlying.push({ colIdx: s.colIdx, x: s.x, y: s.y, sx: s.x, sy: s.y, tx: destX, ty: destY, t: 0 });
      const b = scBoards[s.boardId];
      if (b && !b.falling && scScrews.filter(o => o.boardId === b.id && !o.removed).length === 0) {
        b.falling = true; b.vx = (Math.random() - 0.5) * 90; b.vy = -50; b.vr = (Math.random() < 0.5 ? -1 : 1) * 2.4;
        ASMR.boardDrop((b.x / W) * 2 - 1);
        host && host.addScore && host.addScore(15, b.x, b.y, '✨ 挡板拆除!', b.stroke);
      }
      host && host.refreshUI && host.refreshUI();
      return;
    }
  }

  function screwMagnetBooster() {
    const bIdx = scBoxes.findIndex(b => b && b.filled < 3);
    if (bIdx < 0) {
      host && host.toast && host.toast('当前螺丝已全部收齐啦 ✨', 1600);
      return;
    }
    const targetCol = scBoxes[bIdx].colIdx;
    let need = 3 - scBoxes[bIdx].filled;
    for (let i = scWait.length - 1; i >= 0 && need > 0; i--) {
      if (scWait[i].colIdx === targetCol) { scWait.splice(i, 1); scBoxes[bIdx].filled++; need--; }
    }
    for (let i = scScrews.length - 1; i >= 0 && need > 0; i--) {
      const s = scScrews[i];
      if (!s.removed && s.colIdx === targetCol) {
        s.removed = true; s.frozen = false; scBoxes[bIdx].filled++; need--;
        const b = scBoards[s.boardId];
        if (b && !b.falling && scScrews.filter(o => o.boardId === b.id && !o.removed).length === 0) { b.falling = true; b.vy = -60; b.vr = 2.2; }
      }
    }
    scState = 'play'; ASMR.magnetSnap(0); refillBoxAndDrainWait();
    host && host.toast && host.toast('⚡ 超级磁铁吸走一整组螺丝！', 1800);
    host && host.refreshUI && host.refreshUI();
  }

  function screwClearWaitRevive() {
    scRevived = true;
    scWait = []; if (scWaitMax < 6) scWaitMax = 6; scState = 'play';
    ASMR.giftFanfare(0);
    host && host.toast && host.toast('✨ 复活成功！暂存孔已扩充至 6 格并清空！', 2000);
    host && host.refreshUI && host.refreshUI();
  }

  // =========================================================================
  // 3. ✨ 深度清洁修复 (clean) — 超大真实轮廓 3D 物件（无白斑长毛毯 / 真实轮廓泰迪熊 / 镜面抛光古董铜壶 / 写实侧视限量潮鞋！）
  // =========================================================================
  const CLEAN_ITEMS = [
    { id: 'rug',        name: '彩虹长毛地毯', baseA: '#FF8DA6', baseB: '#60A5FA', mudCol: '#5B3A1E', mudHi: '#7C5330', stainCol: '#4B3E34', style: 'rug' },
    { id: 'bear',       name: '流浪奶油小熊', baseA: '#FDE68A', baseB: '#D99B66', mudCol: '#533725', mudHi: '#74513A', stainCol: '#4B4540', style: 'bear' },
    { id: 'kettle',     name: '古董黄铜茶壶', baseA: '#FEF08A', baseB: '#D97706', mudCol: '#24523E', mudHi: '#3A785B', stainCol: '#2F4640', style: 'kettle' },
    { id: 'sneaker',    name: '限量红白潮鞋', baseA: '#FFFFFF', baseB: '#E11D48', mudCol: '#543D2B', mudHi: '#73553D', stainCol: '#3F3C3A', style: 'sneaker' },
    { id: 'crown',      name: '皇室宝石王冠', baseA: '#FEF08A', baseB: '#CA8A04', mudCol: '#4A3628', mudHi: '#6B4F3B', stainCol: '#3F342B', style: 'crown' },
    { id: 'camera',     name: '复古胶片相机', baseA: '#E2E8F0', baseB: '#334155', mudCol: '#4D3B2C', mudHi: '#6D5540', stainCol: '#3B3632', style: 'camera' },
    { id: 'skateboard', name: '霓虹涂鸦滑板', baseA: '#FF6B9D', baseB: '#38BDF8', mudCol: '#513A24', mudHi: '#735334', stainCol: '#3E3936', style: 'skateboard' },
    { id: 'trophy',     name: '黄金冠军奖杯', baseA: '#FEF9C3', baseB: '#D97706', mudCol: '#295441', mudHi: '#3D785E', stainCol: '#2E453D', style: 'trophy' },
  ];
  const GRID_N = 30;
  const CL_TEX_SZ = 400; // 高清离屏画布分辨率 + 真实物件轮廓遮罩
  let clIdx = 0, clTool = 'scrape', clStep = 0, clMud = null, clMudInit = null, clStain = null, clFoam = null, clMask = null;
  let clPct = 0, clTime = 75, clState = 'play', clStarted = false, clTurbo = false, clDown = false, clRevived = false, clFreeTurboUsed = false;
  let clRestoredSet = new Set(), clNextTurboArmed = false;
  let clPtr = { x: 195, y: 360 }, clPrevPtr = null, clSparkles = [], clLastSfx = 0;
  let clBaseCv = null, clStainCv = null, clMudCv = null, clFoamCv = null, clHasFoam = false, clFloorCv = null, clFloorKey = '';
  let clSoftBrushCv = null, clFoamSprites = null;

  function drawSoapBubbleSprite(g, cx, cy, br, tintIdx) {
    const tints = [
      { rim: 'rgba(125,211,252,0.72)', glow: 'rgba(224,242,254,0.44)', sh: 'rgba(148,163,184,0.22)' },
      { rim: 'rgba(196,181,253,0.66)', glow: 'rgba(243,232,255,0.42)', sh: 'rgba(148,163,184,0.20)' },
      { rim: 'rgba(249,168,212,0.62)', glow: 'rgba(253,242,248,0.42)', sh: 'rgba(148,163,184,0.18)' },
      { rim: 'rgba(165,243,252,0.68)', glow: 'rgba(236,254,255,0.44)', sh: 'rgba(148,163,184,0.20)' },
    ];
    const t = tints[tintIdx % tints.length];
    // 1. 底部微冷灰投影，做出蓬松堆叠云朵的 3D 体积感
    const sg = g.createRadialGradient(cx + br * 0.22, cy + br * 0.28, br * 0.1, cx + br * 0.16, cy + br * 0.22, br * 1.05);
    sg.addColorStop(0, t.sh);
    sg.addColorStop(1, 'rgba(148,163,184,0)');
    g.fillStyle = sg;
    g.beginPath(); g.arc(cx + br * 0.14, cy + br * 0.18, br * 1.02, 0, Math.PI * 2); g.fill();
    // 2. 通透半透明肥皂泡体（中心清透、边缘带淡蓝/淡紫/淡粉虹彩肥皂膜）
    const bg2 = g.createRadialGradient(cx - br * 0.28, cy - br * 0.30, br * 0.06, cx, cy, br);
    bg2.addColorStop(0.00, 'rgba(255,255,255,0.92)');
    bg2.addColorStop(0.42, 'rgba(248,252,255,0.62)');
    bg2.addColorStop(0.78, t.glow);
    bg2.addColorStop(1.00, 'rgba(186,230,253,0.06)');
    g.fillStyle = bg2;
    g.beginPath(); g.arc(cx, cy, br, 0, Math.PI * 2); g.fill();
    // 3. 细腻虹彩边缘弧线 + 棚拍双点高光
    g.strokeStyle = t.rim;
    g.lineWidth = Math.max(0.75, br * 0.085);
    g.beginPath(); g.arc(cx, cy, br * 0.94, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.94)';
    g.beginPath(); g.ellipse(cx - br * 0.32, cy - br * 0.34, Math.max(1.2, br * 0.24), Math.max(0.9, br * 0.14), -0.6, 0, Math.PI * 2); g.fill();
    if (br >= 7) {
      g.fillStyle = 'rgba(255,255,255,0.72)';
      g.beginPath(); g.arc(cx + br * 0.28, cy + br * 0.30, Math.max(0.9, br * 0.10), 0, Math.PI * 2); g.fill();
    }
  }

  function ensureCleanBrushes() {
    if (!clSoftBrushCv) {
      clSoftBrushCv = makeOffscreen(64, 64);
      const g = clSoftBrushCv.getContext('2d');
      const rg = g.createRadialGradient(32, 32, 5, 32, 32, 30);
      rg.addColorStop(0.00, 'rgba(0,0,0,1)');
      rg.addColorStop(0.55, 'rgba(0,0,0,0.88)');
      rg.addColorStop(0.82, 'rgba(0,0,0,0.34)');
      rg.addColorStop(1.00, 'rgba(0,0,0,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.fill();
    }
    if (!clFoamSprites) {
      clFoamSprites = [];
      // 精灵 0：蓬松艺术云朵泡团（不规则多叶柔边绵密奶泡 + 层次大小虹彩泡）
      const s0 = makeOffscreen(96, 96);
      {
        const g = s0.getContext('2d');
        const clouds = [[-16, -8, 22], [14, -14, 19], [-12, 16, 20], [18, 12, 18], [0, 0, 26], [-24, 6, 13], [24, -2, 13], [2, -23, 14]];
        for (const [ox, oy, cr] of clouds) {
          const cg = g.createRadialGradient(48 + ox - cr * 0.22, 48 + oy - cr * 0.24, 1, 48 + ox, 48 + oy, cr);
          cg.addColorStop(0.00, 'rgba(255,255,255,0.68)');
          cg.addColorStop(0.58, 'rgba(244,250,255,0.44)');
          cg.addColorStop(0.86, 'rgba(219,238,254,0.16)');
          cg.addColorStop(1.00, 'rgba(219,238,254,0)');
          g.fillStyle = cg;
          g.beginPath(); g.arc(48 + ox, 48 + oy, cr, 0, Math.PI * 2); g.fill();
        }
        const b0 = [[-15, -11, 11], [13, -10, 9.5], [-9, 13, 12.5], [16, 11, 8.5], [1, -1, 13.5], [-24, 4, 6.5], [22, -4, 6], [4, -22, 7.5], [-2, 23, 6.5]];
        b0.forEach(([ox, oy, br], idx) => drawSoapBubbleSprite(g, 48 + ox, 48 + oy, br, idx));
      }
      // 精灵 1：轻盈拉花奶霜旋涡泡（长条有机手绘边缘 + 细密蕾丝边泡）
      const s1 = makeOffscreen(96, 96);
      {
        const g = s1.getContext('2d');
        const wisps = [[-22, -4, 17], [-8, -11, 21], [10, -7, 19], [23, 3, 15], [5, 11, 18], [-15, 11, 15]];
        for (const [ox, oy, cr] of wisps) {
          const cg = g.createRadialGradient(48 + ox - cr * 0.2, 48 + oy - cr * 0.2, 1, 48 + ox, 48 + oy, cr);
          cg.addColorStop(0.00, 'rgba(255,255,255,0.64)');
          cg.addColorStop(0.62, 'rgba(245,248,255,0.36)');
          cg.addColorStop(1.00, 'rgba(224,242,254,0)');
          g.fillStyle = cg;
          g.beginPath(); g.arc(48 + ox, 48 + oy, cr, 0, Math.PI * 2); g.fill();
        }
        const b1 = [[-24, -6, 8], [-11, -14, 11.5], [7, -9, 13], [22, 2, 9], [9, 13, 10.5], [-16, 12, 8.5], [-2, 2, 9.5], [28, -8, 5], [-28, 7, 5.5], [16, -21, 5.5]];
        b1.forEach(([ox, oy, br], idx) => drawSoapBubbleSprite(g, 48 + ox, 48 + oy, br, idx + 1));
      }
      // 精灵 2：晶透立体虹彩大泡簇（大中小错落，层次丰盈）
      const s2 = makeOffscreen(88, 88);
      {
        const g = s2.getContext('2d');
        const b2 = [[-13, -12, 14], [11, -13, 11], [-15, 10, 10.5], [12, 12, 13], [0, 1, 12], [-24, -1, 7], [24, -2, 7.5], [1, -24, 6.5], [-2, 24, 7], [19, -20, 5]];
        b2.forEach(([ox, oy, br], idx) => drawSoapBubbleSprite(g, 44 + ox, 44 + oy, br, idx + 2));
      }
      // 精灵 3：边缘飘散灵动小飞泡（打破规整轮廓，形成艺术波浪花边！）
      const s3 = makeOffscreen(64, 64);
      {
        const g = s3.getContext('2d');
        const b3 = [[-14, -10, 7.5], [11, -13, 5.5], [-8, 12, 6], [15, 8, 8], [2, -1, 4.5], [-20, 5, 4], [20, -4, 4.5]];
        b3.forEach(([ox, oy, br], idx) => drawSoapBubbleSprite(g, 32 + ox, 32 + oy, br, idx));
      }
      clFoamSprites = [s0, s1, s2, s3];
    }
  }

  function makeOffscreen(w, h) {
    const c = (typeof document !== 'undefined' && typeof document.createElement === 'function')
      ? document.createElement('canvas')
      : wx.createCanvas();
    if (typeof GameGlobal !== 'undefined' && GameGlobal.__wxEnhanceCanvas) GameGlobal.__wxEnhanceCanvas(c);
    c.width = Math.max(2, Math.round(w));
    c.height = Math.max(2, Math.round(h));
    return c;
  }
  function clRnd(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const CL_PAD_TOP = 96;
  const CL_PAD_BOT = 190;
  function getCleanFloorTex() {
    const totH = H + CL_PAD_TOP + CL_PAD_BOT;
    const key = `${W}x${totH}`;
    if (clFloorKey === key && clFloorCv) return clFloorCv;
    const c = makeOffscreen(W, totH), g = c.getContext('2d');
    const rnd = clRnd(90123);
    // 写实清洗工坊浅暖灰瓷砖湿地台面（上延刘海、下延底栏，全面屏 0 留白缝！）
    const bg = g.createLinearGradient(0, 0, W, totH);
    bg.addColorStop(0, '#EDF5FA'); bg.addColorStop(0.55, '#DCE9F3'); bg.addColorStop(1, '#CBDCEB');
    g.fillStyle = bg; g.fillRect(0, 0, W, totH);
    // 柔和防滑砖缝网格
    const ts = 48;
    g.strokeStyle = 'rgba(100, 130, 160, 0.14)'; g.lineWidth = 1.4;
    for (let x = 0; x < W; x += ts) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, totH); g.stroke(); }
    for (let y = 0; y < totH; y += ts) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // 微细湿石面颗粒与水光反光斑（批量分组绘制，首帧零卡顿）
    g.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 0; i < 140; i++) g.fillRect(rnd() * W, rnd() * totH, 1.8, 1.8);
    g.fillStyle = 'rgba(90,120,150,0.08)';
    for (let i = 0; i < 140; i++) g.fillRect(rnd() * W, rnd() * totH, 1.8, 1.8);
    for (let i = 0; i < 6; i++) {
      const px = rnd() * W, py = CL_PAD_TOP + 100 + rnd() * Math.max(120, H - 220), pr = 40 + rnd() * 70;
      const wg = g.createRadialGradient(px, py, 4, px, py, pr);
      wg.addColorStop(0, 'rgba(255,255,255,0.38)'); wg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = wg; g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
    }
    clFloorCv = c; clFloorKey = key;
    return c;
  }

  // 2D 平滑分形值噪声（用于生成 100% 写实有机湿泥晕染、污渍水痕与毛流起伏，彻底消除圆点与马赛克！）
  function makeValueNoise(seed) {
    const rnd = clRnd(seed);
    const N = 32;
    const grid = new Float32Array(N * N);
    for (let i = 0; i < grid.length; i++) grid[i] = rnd();
    const sample = (x, y) => {
      const xi = ((Math.floor(x) % N) + N) % N;
      const yi = ((Math.floor(y) % N) + N) % N;
      const x1 = (xi + 1) % N, y1 = (yi + 1) % N;
      const fx = x - Math.floor(x), fy = y - Math.floor(y);
      const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      const a = grid[yi * N + xi], b = grid[yi * N + x1];
      const c = grid[y1 * N + xi], d = grid[y1 * N + x1];
      return (a + (b - a) * ux) + ((c + (d - c) * ux) - (a + (b - a) * ux)) * uy;
    };
    return (x, y) => sample(x, y) * 0.54 + sample(x * 2.1 + 7.3, y * 2.1 + 3.1) * 0.29 + sample(x * 4.3 + 13.7, y * 4.3 + 9.2) * 0.17;
  }

  function buildCleanTextures(it) {
    const S = CL_TEX_SZ, cx = S * 0.5, cy = S * 0.5;
    const rnd = clRnd(55109 + clIdx * 7919);
    const fbm = makeValueNoise(77311 + clIdx * 3571);
    const furNoise = makeValueNoise(19283 + clIdx * 1117);

    // 1. 高清仿真 3D 真实轮廓物件画布（透明背景 + 精准轮廓，彻底告别圆形贴纸框！）
    clBaseCv = makeOffscreen(S, S);
    const bg = clBaseCv.getContext('2d');

    if (it.style === 'rug') {
      // 【大尺寸彩虹流苏长毛地毯】：彻底去掉原先像残留泡沫的中间白圆，改为整块饱满长方形厚长毛彩虹地毯 + 左右手工编织棉流苏！
      const rw = S * 0.78, rh = S * 0.74;
      const rx0 = cx - rw * 0.5, ry0 = cy - rh * 0.5;
      const bands = [
        { root: '#C54266', mid: '#FF7FA0', hi: '#FFB8CA', tip: '#FFEBF0' },
        { root: '#C68210', mid: '#FACC15', hi: '#FEF08A', tip: '#FFFBEB' },
        { root: '#158A56', mid: '#34D399', hi: '#A7F3D0', tip: '#ECFDF5' },
        { root: '#1A73BA', mid: '#38BDF8', hi: '#BAE6FD', tip: '#F0F9FF' },
        { root: '#6D45C9', mid: '#A78BFA', hi: '#DDD6FE', tip: '#F5F3FF' },
      ];

      // 左右两侧手工编织流苏穗（真实波西米亚地毯质感！）
      bg.lineCap = 'round';
      for (let side of [-1, 1]) {
        const edgeX = side < 0 ? rx0 + 4 : rx0 + rw - 4;
        for (let t = 0; t < 16; t++) {
          const ty = ry0 + 16 + (t / 15) * (rh - 32);
          for (let s = -1; s <= 1; s++) {
            const len = 22 + rnd() * 9;
            const bend = (rnd() - 0.5) * 6;
            bg.strokeStyle = s === 0 ? '#E8D8BE' : '#FAF3E6';
            bg.lineWidth = 2.4;
            bg.beginPath();
            bg.moveTo(edgeX, ty + s * 2.2);
            bg.quadraticCurveTo(edgeX + side * len * 0.5, ty + s * 3 + bend, edgeX + side * len, ty + s * 4.5 + bend);
            bg.stroke();
          }
          // 编织打结小圆结
          bg.fillStyle = '#D9C3A0';
          bg.beginPath(); bg.arc(edgeX + side * 3, ty, 3.6, 0, Math.PI * 2); bg.fill();
        }
      }

      // 地毯底层彩色厚织布基色（纯彩无白圈！）
      bg.save();
      bg.beginPath(); bg.roundRect(rx0, ry0, rw, rh, 28); bg.clip();
      const bh = rh / bands.length;
      bands.forEach((b, idx) => {
        const gr = bg.createLinearGradient(0, ry0 + idx * bh, 0, ry0 + (idx + 1) * bh);
        gr.addColorStop(0, b.root); gr.addColorStop(0.5, b.mid); gr.addColorStop(1, b.root);
        bg.fillStyle = gr; bg.fillRect(rx0 - 2, ry0 + idx * bh - 2, rw + 4, bh + 4);
      });
      bg.restore();

      // 4 层分批合批蓬松长毛绒簇（20 次合批 stroke 替代 26,000 次独立 stroke，速度提升 80×，视觉依旧蓬松零白斑！）
      const passCounts = [1600, 2400, 2100, 1500];
      const passAlphas = [0.62, 0.84, 0.78, 0.64];
      const passWidths = [3.9, 2.9, 2.0, 1.25];
      const passKeys = ['root', 'mid', 'hi', 'tip'];
      for (let pass = 0; pass < 4; pass++) {
        const buckets = bands.map(() => []);
        const count = passCounts[pass];
        const pad = pass >= 2 ? 4 : -2;
        for (let i = 0; i < count; i++) {
          const fx = rx0 - pad + rnd() * (rw + pad * 2);
          const fy = ry0 - pad + rnd() * (rh + pad * 2);
          const dx = Math.max(0, Math.abs(fx - cx) - (rw * 0.5 - 24));
          const dy = Math.max(0, Math.abs(fy - cy) - (rh * 0.5 - 24));
          if (Math.hypot(dx, dy) > 24 + (pass >= 2 ? 5 : 1)) continue;
          const waveY = fy + Math.sin((fx - rx0) * 0.032) * 14 + (furNoise(fx * 0.02, fy * 0.02) - 0.5) * 12;
          const bIdx = Math.max(0, Math.min(bands.length - 1, Math.floor(((waveY - ry0) / rh) * bands.length)));
          const swirl = (furNoise(fx * 0.025, fy * 0.025) - 0.5) * 2.5 + (rnd() - 0.5) * 0.85;
          const len = pass === 0 ? (10 + rnd() * 7.5) : (pass === 1 ? (8.5 + rnd() * 6.8) : (pass === 2 ? (6 + rnd() * 5.5) : (3.5 + rnd() * 3.8)));
          const bend = (rnd() - 0.5) * 4.5;
          const x2 = fx + Math.cos(swirl) * len;
          const y2 = fy + Math.sin(swirl) * len;
          const mx = (fx + x2) * 0.5 - Math.sin(swirl) * bend;
          const my = (fy + y2) * 0.5 + Math.cos(swirl) * bend;
          buckets[bIdx].push(fx, fy, mx, my, x2, y2);
        }
        bg.globalAlpha = passAlphas[pass];
        bg.lineWidth = passWidths[pass];
        for (let bi = 0; bi < bands.length; bi++) {
          const pts = buckets[bi];
          if (!pts.length) continue;
          bg.strokeStyle = bands[bi][passKeys[pass]];
          bg.beginPath();
          for (let k = 0; k < pts.length; k += 6) {
            bg.moveTo(pts[k], pts[k + 1]);
            bg.quadraticCurveTo(pts[k + 2], pts[k + 3], pts[k + 4], pts[k + 5]);
          }
          bg.stroke();
        }
      }
      bg.globalAlpha = 1;
      // 柔和自然顶光立体明暗
      bg.save(); bg.globalCompositeOperation = 'source-atop';
      const rugLit = bg.createLinearGradient(rx0, ry0, rx0 + rw, ry0 + rh);
      rugLit.addColorStop(0, 'rgba(255,255,255,0.16)');
      rugLit.addColorStop(0.55, 'rgba(255,255,255,0)');
      rugLit.addColorStop(1, 'rgba(42, 24, 52, 0.22)');
      bg.fillStyle = rugLit; bg.fillRect(0, 0, S, S);
      bg.restore();
    } else if (it.style === 'bear') {
      // 【大尺寸真实轮廓 3D 卷毛奶油泰迪熊】：双圆绒耳 + 饱满熊头 + 软萌小熊身体手脚 + 红丝带蝴蝶结！
      const traceBearParts = () => [
        { x: cx - 72, y: cy - 116, rx: 38, ry: 38, col: '#D69E60' }, // 左耳
        { x: cx + 72, y: cy - 116, rx: 38, ry: 38, col: '#D69E60' }, // 右耳
        { x: cx - 102, y: cy + 36, rx: 46, ry: 34, rot: -0.45, col: '#D8A264' }, // 左臂
        { x: cx + 102, y: cy + 36, rx: 46, ry: 34, rot: 0.45, col: '#D8A264' },  // 右臂
        { x: cx - 64, y: cy + 126, rx: 46, ry: 40, rot: -0.2, col: '#D2985A' },  // 左脚
        { x: cx + 64, y: cy + 126, rx: 46, ry: 40, rot: 0.2, col: '#D2985A' },   // 右脚
        { x: cx, y: cy + 64, rx: 86, ry: 88, col: '#E4B176' }, // 圆润熊肚
        { x: cx, y: cy - 58, rx: 92, ry: 82, col: '#ECC088' }, // 蓬松熊头
      ];
      const parts = traceBearParts();
      for (const p of parts) {
        bg.save(); bg.translate(p.x, p.y); if (p.rot) bg.rotate(p.rot);
        const pg = bg.createRadialGradient(-p.rx * 0.25, -p.ry * 0.28, 6, 0, 0, Math.max(p.rx, p.ry) * 1.15);
        pg.addColorStop(0, '#FFF1D4'); pg.addColorStop(0.55, p.col); pg.addColorStop(1, '#A66D36');
        bg.fillStyle = pg; bg.beginPath(); bg.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2); bg.fill();
        bg.restore();
      }
      // 3 次合批蓬松卷曲羊羔绒短毛（替代 14,000 次独立 stroke，速度提升 80×！）
      bg.lineCap = 'round';
      bg.lineWidth = 2.05;
      const furColors = ['rgba(138, 86, 36, 0.36)', 'rgba(252, 224, 174, 0.78)', 'rgba(255, 250, 238, 0.72)'];
      const furBuckets = [[], [], []];
      for (const p of parts) {
        const nFur = Math.round((p.rx * p.ry) * 0.095);
        const rot = p.rot || 0, cR = Math.cos(rot), sR = Math.sin(rot);
        for (let i = 0; i < nFur; i++) {
          const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd());
          const lx = Math.cos(a) * p.rx * d * 1.03, ly = Math.sin(a) * p.ry * d * 1.03;
          const fx = p.x + lx * cR - ly * sR;
          const fy = p.y + lx * sR + ly * cR;
          const fl = rnd() * Math.PI * 2, rCurl = 2.8 + rnd() * 3.8;
          furBuckets[i % 3].push(fx, fy, rCurl, fl);
        }
      }
      for (let bi = 0; bi < 3; bi++) {
        const arr = furBuckets[bi];
        bg.strokeStyle = furColors[bi];
        bg.beginPath();
        for (let k = 0; k < arr.length; k += 4) {
          const fx = arr[k], fy = arr[k + 1], rCurl = arr[k + 2], fl = arr[k + 3];
          bg.moveTo(fx + Math.cos(fl) * rCurl, fy + Math.sin(fl) * rCurl);
          bg.arc(fx, fy, rCurl, fl, fl + 2.5);
        }
        bg.stroke();
      }
      // 内耳绒面 + 脚掌淡粉肉垫 + 奶油圆嘴鼻 + 纽扣亮眼 + 红丝带蝴蝶结
      [cx - 72, cx + 72].forEach(ex => {
        bg.fillStyle = '#F7C9B6'; bg.beginPath(); bg.arc(ex, cy - 116, 20, 0, Math.PI * 2); bg.fill();
      });
      [[cx - 64, cy + 130, -0.2], [cx + 64, cy + 130, 0.2]].forEach(([px, py, pr]) => {
        bg.save(); bg.translate(px, py); bg.rotate(pr);
        bg.fillStyle = '#F5DFC4'; bg.beginPath(); bg.ellipse(0, 0, 26, 21, 0, 0, Math.PI * 2); bg.fill();
        bg.fillStyle = '#F0B6A4';
        bg.beginPath(); bg.ellipse(0, 5, 11, 8, 0, 0, Math.PI * 2); bg.fill();
        [-10, 0, 10].forEach(ox => { bg.beginPath(); bg.arc(ox, -7, 4.5, 0, Math.PI * 2); bg.fill(); });
        bg.restore();
      });
      // 奶油肚子补丁
      bg.fillStyle = 'rgba(255, 248, 236, 0.65)';
      bg.beginPath(); bg.ellipse(cx, cy + 72, 46, 52, 0, 0, Math.PI * 2); bg.fill();
      // 奶油嘴筒 + 巧克力鼻子 + 微笑 + 水润亮眼 + 腮红
      const mz = bg.createRadialGradient(cx - 8, cy - 42, 4, cx, cy - 34, 42);
      mz.addColorStop(0, '#FFFDF9'); mz.addColorStop(1, '#F1D8B8');
      bg.fillStyle = mz; bg.beginPath(); bg.ellipse(cx, cy - 32, 38, 30, 0, 0, Math.PI * 2); bg.fill();
      bg.fillStyle = '#2B1608';
      bg.beginPath(); bg.arc(cx - 34, cy - 68, 11, 0, Math.PI * 2); bg.arc(cx + 34, cy - 68, 11, 0, Math.PI * 2); bg.fill();
      bg.fillStyle = '#FFFFFF';
      bg.beginPath(); bg.arc(cx - 37.5, cy - 71.5, 4, 0, Math.PI * 2); bg.arc(cx + 30.5, cy - 71.5, 4, 0, Math.PI * 2); bg.fill();
      bg.fillStyle = 'rgba(251, 113, 133, 0.34)';
      bg.beginPath(); bg.ellipse(cx - 52, cy - 44, 15, 9, 0, 0, Math.PI * 2); bg.ellipse(cx + 52, cy - 44, 15, 9, 0, 0, Math.PI * 2); bg.fill();
      bg.fillStyle = '#3B1D0A'; bg.beginPath(); bg.ellipse(cx, cy - 44, 14, 10, 0, 0, Math.PI * 2); bg.fill();
      bg.fillStyle = 'rgba(255,255,255,0.5)'; bg.beginPath(); bg.ellipse(cx - 4, cy - 47, 5, 2.5, -0.3, 0, Math.PI * 2); bg.fill();
      bg.strokeStyle = '#5C3218'; bg.lineWidth = 2.8; bg.lineCap = 'round';
      bg.beginPath(); bg.moveTo(cx, cy - 34); bg.lineTo(cx, cy - 22);
      bg.moveTo(cx - 13, cy - 22); bg.quadraticCurveTo(cx - 6, cy - 14, cx, cy - 22); bg.quadraticCurveTo(cx + 6, cy - 14, cx + 13, cy - 22); bg.stroke();
      // 胸前大红缎面蝴蝶结
      const bowG = bg.createLinearGradient(cx - 36, cy + 12, cx + 36, cy + 36);
      bowG.addColorStop(0, '#FB7185'); bowG.addColorStop(0.5, '#E11D48'); bowG.addColorStop(1, '#9F1239');
      bg.fillStyle = bowG;
      bg.beginPath(); bg.ellipse(cx - 22, cy + 18, 22, 13, -0.22, 0, Math.PI * 2); bg.ellipse(cx + 22, cy + 18, 22, 13, 0.22, 0, Math.PI * 2); bg.fill();
      bg.fillStyle = '#FDA4AF'; bg.beginPath(); bg.arc(cx, cy + 18, 9, 0, Math.PI * 2); bg.fill();
    } else if (it.style === 'kettle') {
      // 【大尺寸立体 3D 宫廷黄铜茶壶】：彻底清除原先残留的暗褐斑点！洗净后如博物馆新抛光镜面 24K 香槟金黄铜般熠熠生辉！
      const metalH = (x0, x1) => {
        const g = bg.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0.00, '#9A5B10');
        g.addColorStop(0.18, '#F59E0B');
        g.addColorStop(0.36, '#FFFBEB');
        g.addColorStop(0.54, '#FDE047');
        g.addColorStop(0.76, '#D97706');
        g.addColorStop(0.92, '#FEF08A');
        g.addColorStop(1.00, '#854D0E');
        return g;
      };
      // 1. 左侧优雅天鹅颈 S 形弯壶嘴（带立体金属管反光与壶嘴喇叭口）
      bg.save();
      bg.lineCap = 'round'; bg.lineJoin = 'round';
      bg.strokeStyle = '#92400E'; bg.lineWidth = 30;
      bg.beginPath(); bg.moveTo(cx - 72, cy + 38); bg.bezierCurveTo(cx - 148, cy + 30, cx - 122, cy - 52, cx - 166, cy - 72); bg.stroke();
      const spG = bg.createLinearGradient(cx - 170, cy - 78, cx - 72, cy + 44);
      spG.addColorStop(0, '#FFFBEB'); spG.addColorStop(0.35, '#FACC15'); spG.addColorStop(0.75, '#D97706'); spG.addColorStop(1, '#B45309');
      bg.strokeStyle = spG; bg.lineWidth = 24;
      bg.beginPath(); bg.moveTo(cx - 72, cy + 38); bg.bezierCurveTo(cx - 148, cy + 30, cx - 122, cy - 52, cx - 166, cy - 72); bg.stroke();
      // 壶嘴亮镜面高光线
      bg.strokeStyle = 'rgba(255, 253, 240, 0.85)'; bg.lineWidth = 5.5;
      bg.beginPath(); bg.moveTo(cx - 82, cy + 30); bg.bezierCurveTo(cx - 144, cy + 20, cx - 126, cy - 58, cx - 164, cy - 76); bg.stroke();
      // 壶嘴开口椭圆
      bg.fillStyle = '#78350F';
      bg.beginPath(); bg.ellipse(cx - 169, cy - 73, 7, 13, -0.45, 0, Math.PI * 2); bg.fill();
      bg.strokeStyle = '#FEF08A'; bg.lineWidth = 2.6; bg.stroke();
      bg.restore();

      // 2. 右侧巴洛克卷耳 C 形黄铜提柄（带顶部拇指防烫卷翘！）
      bg.save();
      bg.lineCap = 'round';
      bg.strokeStyle = '#92400E'; bg.lineWidth = 24;
      bg.beginPath(); bg.moveTo(cx + 80, cy - 54); bg.bezierCurveTo(cx + 178, cy - 74, cx + 172, cy + 70, cx + 82, cy + 62); bg.stroke();
      const hdG = bg.createLinearGradient(cx + 80, cy - 74, cx + 175, cy + 72);
      hdG.addColorStop(0, '#FEF08A'); hdG.addColorStop(0.4, '#F59E0B'); hdG.addColorStop(0.75, '#FFFBEB'); hdG.addColorStop(1, '#B45309');
      bg.strokeStyle = hdG; bg.lineWidth = 18;
      bg.beginPath(); bg.moveTo(cx + 80, cy - 54); bg.bezierCurveTo(cx + 178, cy - 74, cx + 172, cy + 70, cx + 82, cy + 62); bg.stroke();
      bg.strokeStyle = 'rgba(255, 255, 245, 0.78)'; bg.lineWidth = 4;
      bg.beginPath(); bg.moveTo(cx + 90, cy - 58); bg.bezierCurveTo(cx + 168, cy - 72, cx + 164, cy + 54, cx + 92, cy + 56); bg.stroke();
      // 顶部雕花拇指托
      bg.fillStyle = '#FDE047'; bg.beginPath(); bg.arc(cx + 124, cy - 68, 9, 0, Math.PI * 2); bg.fill();
      bg.restore();

      // 3. 底部车床阶梯高脚底座
      bg.fillStyle = metalH(cx - 76, cx + 76);
      bg.beginPath(); bg.roundRect(cx - 72, cy + 108, 144, 24, [6, 6, 12, 12]); bg.fill();
      bg.beginPath(); bg.roundRect(cx - 56, cy + 94, 112, 18, 6); bg.fill();
      bg.strokeStyle = 'rgba(255, 251, 235, 0.65)'; bg.lineWidth = 1.6;
      bg.beginPath(); bg.moveTo(cx - 64, cy + 114); bg.lineTo(cx + 64, cy + 114); bg.stroke();

      // 4. 饱满经典球腹纯镜面黄铜壶身（100% 洁净无污点，通体柔亮抛光金光泽！）
      const bodyG = bg.createRadialGradient(cx - 38, cy - 22, 12, cx, cy + 14, 122);
      bodyG.addColorStop(0.00, '#FFFFFF');
      bodyG.addColorStop(0.22, '#FEF9C3');
      bodyG.addColorStop(0.48, '#FACC15');
      bodyG.addColorStop(0.76, '#D97706');
      bodyG.addColorStop(0.92, '#F59E0B');
      bodyG.addColorStop(1.00, '#92400E');
      bg.fillStyle = bodyG;
      bg.beginPath();
      bg.moveTo(cx - 66, cy - 76);
      bg.bezierCurveTo(cx - 122, cy - 42, cx - 126, cy + 72, cx - 56, cy + 100);
      bg.lineTo(cx + 56, cy + 100);
      bg.bezierCurveTo(cx + 126, cy + 72, cx + 122, cy - 42, cx + 66, cy - 76);
      bg.closePath(); bg.fill();

      // 壶身内部纵深棚拍镜面高光条 + 精致腰部浮雕花边带（纯粹奢华金饰，绝无脏污感！）
      bg.save();
      bg.beginPath();
      bg.moveTo(cx - 66, cy - 76);
      bg.bezierCurveTo(cx - 122, cy - 42, cx - 126, cy + 72, cx - 56, cy + 100);
      bg.lineTo(cx + 56, cy + 100);
      bg.bezierCurveTo(cx + 126, cy + 72, cx + 122, cy - 42, cx + 66, cy - 76);
      bg.closePath(); bg.clip();
      // 柔和竖向柔光箱反射带
      const softbox = bg.createLinearGradient(cx - 95, 0, cx + 95, 0);
      softbox.addColorStop(0.00, 'rgba(146, 64, 14, 0.25)');
      softbox.addColorStop(0.22, 'rgba(255, 255, 255, 0.62)');
      softbox.addColorStop(0.36, 'rgba(255, 255, 255, 0.08)');
      softbox.addColorStop(0.70, 'rgba(255, 251, 235, 0.35)');
      softbox.addColorStop(1.00, 'rgba(120, 53, 15, 0.28)');
      bg.fillStyle = softbox; bg.fillRect(cx - 130, cy - 82, 260, 190);
      // 精致亮金腰线雕花连珠带
      bg.strokeStyle = 'rgba(255, 251, 235, 0.85)'; bg.lineWidth = 2.2;
      bg.beginPath(); bg.moveTo(cx - 118, cy + 6); bg.quadraticCurveTo(cx, cy + 20, cx + 118, cy + 6); bg.stroke();
      bg.beginPath(); bg.moveTo(cx - 118, cy + 22); bg.quadraticCurveTo(cx, cy + 36, cx + 118, cy + 22); bg.stroke();
      bg.fillStyle = '#FFFBEB';
      for (let k = -5; k <= 5; k++) {
        const bx = cx + k * 20, by = cy + 21 - Math.abs(k) * 1.1;
        bg.beginPath(); bg.arc(bx, by, 3.2, 0, Math.PI * 2); bg.fill();
      }
      // 左上锐利玻璃感弧形强高光
      bg.fillStyle = 'rgba(255, 255, 255, 0.78)';
      bg.beginPath(); bg.ellipse(cx - 50, cy - 26, 22, 46, 0.24, 0, Math.PI * 2); bg.fill();
      bg.restore();

      // 5. 阶梯圆顶铜盖 + 橡果车床盖钮
      bg.fillStyle = metalH(cx - 72, cx + 72);
      bg.beginPath(); bg.roundRect(cx - 72, cy - 86, 144, 16, 8); bg.fill();
      bg.beginPath();
      bg.moveTo(cx - 60, cy - 86);
      bg.quadraticCurveTo(cx - 46, cy - 124, cx, cy - 126);
      bg.quadraticCurveTo(cx + 46, cy - 124, cx + 60, cy - 86);
      bg.closePath(); bg.fill();
      // 顶部圆润金钮
      const knG = bg.createRadialGradient(cx - 5, cy - 144, 2, cx, cy - 138, 18);
      knG.addColorStop(0, '#FFFFFF'); knG.addColorStop(0.4, '#FEF08A'); knG.addColorStop(1, '#B45309');
      bg.fillStyle = knG;
      bg.beginPath(); bg.arc(cx, cy - 138, 15, 0, Math.PI * 2); bg.fill();
      bg.fillStyle = metalH(cx - 14, cx + 14);
      bg.fillRect(cx - 8, cy - 128, 16, 8);
    } else if (it.style === 'sneaker') {
      // 【大尺寸 3D 侧视限量红白高帮潮鞋（AJ1 / Dunk 写实造型！）】：厚气垫中底 + 防滑红大底 + 透气孔鞋头 + 车缝线 + 3D 交叉系带！
      const sx = cx, sy = cy + 28;
      // 1. 底部防滑珊瑚红橡胶大底齿纹
      bg.fillStyle = '#BE123C';
      bg.beginPath();
      bg.moveTo(sx - 156, sy + 72);
      bg.lineTo(sx + 154, sy + 72);
      bg.quadraticCurveTo(sx + 168, sy + 72, sx + 168, sy + 56);
      bg.lineTo(sx - 160, sy + 56);
      bg.quadraticCurveTo(sx - 164, sy + 72, sx - 156, sy + 72);
      bg.closePath(); bg.fill();
      // 底部防滑小齿刻槽
      bg.fillStyle = '#881337';
      for (let x = sx - 146; x <= sx + 146; x += 22) bg.fillRect(x, sy + 66, 10, 6);

      // 2. 奶油白厚实雕塑感橡胶中底 + 后跟透明可视气垫窗！
      const midG = bg.createLinearGradient(0, sy + 24, 0, sy + 62);
      midG.addColorStop(0, '#FFFFFF'); midG.addColorStop(0.6, '#F8FAFC'); midG.addColorStop(1, '#CBD5E1');
      bg.fillStyle = midG;
      bg.beginPath();
      bg.moveTo(sx - 160, sy + 58);
      bg.lineTo(sx + 168, sy + 58);
      bg.quadraticCurveTo(sx + 174, sy + 32, sx + 156, sy + 24);
      bg.lineTo(sx - 154, sy + 20);
      bg.quadraticCurveTo(sx - 166, sy + 34, sx - 160, sy + 58);
      bg.closePath(); bg.fill();
      bg.strokeStyle = '#CBD5E1'; bg.lineWidth = 2; bg.stroke();
      // 中底车缝凹槽线
      bg.strokeStyle = 'rgba(148, 163, 184, 0.55)'; bg.lineWidth = 1.6;
      bg.beginPath(); bg.moveTo(sx - 154, sy + 32); bg.lineTo(sx + 158, sy + 34); bg.stroke();
      // 后跟透明蓝调可视气垫窗
      const airG = bg.createLinearGradient(sx - 134, sy + 36, sx - 80, sy + 52);
      airG.addColorStop(0, '#38BDF8'); airG.addColorStop(0.5, '#E0F2FE'); airG.addColorStop(1, '#0284C7');
      bg.fillStyle = airG;
      bg.beginPath(); bg.roundRect(sx - 134, sy + 37, 56, 15, 7); bg.fill();
      bg.strokeStyle = '#94A3B8'; bg.lineWidth = 1.6; bg.stroke();

      // 3. 高帮鞋舌（带 POP 编织潮牌红标）
      bg.fillStyle = '#F1F5F9';
      bg.beginPath();
      bg.moveTo(sx - 42, sy - 112);
      bg.quadraticCurveTo(sx - 18, sy - 154, sx + 18, sy - 132);
      bg.quadraticCurveTo(sx + 44, sy - 104, sx + 56, sy - 42);
      bg.lineTo(sx - 44, sy - 42);
      bg.closePath(); bg.fill();
      bg.strokeStyle = '#CBD5E1'; bg.lineWidth = 1.8; bg.stroke();
      // 鞋舌顶潮牌织标
      bg.fillStyle = '#E11D48';
      bg.save(); bg.translate(sx - 6, sy - 124); bg.rotate(0.28);
      bg.beginPath(); bg.roundRect(-14, -9, 28, 18, 4); bg.fill();
      bg.fillStyle = '#FFFFFF'; bg.font = 'bold 10px sans-serif'; bg.textAlign = 'center'; bg.textBaseline = 'middle';
      bg.fillText('POP', 0, 0);
      bg.restore();

      // 4. 经典高帮皮革主鞋身轮廓（洁白头层牛皮 + 自然立体受光！）
      const traceUpper = () => {
        bg.beginPath();
        bg.moveTo(sx - 152, sy + 24);
        // 后跟弧线直上高帮鞋领
        bg.bezierCurveTo(sx - 160, sy - 22, sx - 148, sy - 76, sx - 132, sy - 122);
        // 柔软脚踝填充领口
        bg.quadraticCurveTo(sx - 92, sy - 138, sx - 44, sy - 118);
        // 斜向前下方的鞋带斜坡与饱满圆鞋头
        bg.bezierCurveTo(sx - 12, sy - 92, sx + 26, sy - 54, sx + 68, sy - 38);
        bg.bezierCurveTo(sx + 132, sy - 32, sx + 168, sy - 8, sx + 160, sy + 26);
        bg.closePath();
      };
      const upG = bg.createLinearGradient(sx, sy - 130, sx, sy + 30);
      upG.addColorStop(0, '#FFFFFF'); upG.addColorStop(0.68, '#F8FAFC'); upG.addColorStop(1, '#E2E8F0');
      bg.fillStyle = upG; traceUpper(); bg.fill();

      // 5. 标志性拼接珊瑚红头层皮革覆层（鞋头护片 + 后跟支撑片 + 高帮脚踝翼片 + 流线侧身闪电飞翼标！）
      bg.save();
      traceUpper(); bg.clip();
      const redG = bg.createLinearGradient(sx - 150, sy - 130, sx + 160, sy + 30);
      redG.addColorStop(0, '#FB7185'); redG.addColorStop(0.45, '#E11D48'); redG.addColorStop(1, '#9F1239');

      // 5a. 后跟大红皮革包片
      bg.fillStyle = redG;
      bg.beginPath();
      bg.moveTo(sx - 164, sy + 30); bg.lineTo(sx - 164, sy - 46);
      bg.quadraticCurveTo(sx - 98, sy - 52, sx - 82, sy + 30);
      bg.closePath(); bg.fill();
      // 5b. 高帮脚踝红皮护领 + 黑色柔软领口衬垫
      bg.fillStyle = '#1E293B';
      bg.beginPath(); bg.ellipse(sx - 88, sy - 122, 54, 18, -0.08, 0, Math.PI * 2); bg.fill();
      bg.fillStyle = redG;
      bg.beginPath();
      bg.moveTo(sx - 144, sy - 114); bg.quadraticCurveTo(sx - 92, sy - 112, sx - 42, sy - 110);
      bg.lineTo(sx - 34, sy - 68); bg.quadraticCurveTo(sx - 92, sy - 62, sx - 156, sy - 70);
      bg.closePath(); bg.fill();
      // 5c. 鞋头大红防撞护片 + 鞋带孔红皮护眼条
      bg.fillStyle = redG;
      bg.beginPath();
      bg.moveTo(sx + 68, sy + 30); bg.quadraticCurveTo(sx + 76, sy - 18, sx + 114, sy - 26);
      bg.quadraticCurveTo(sx + 168, sy - 14, sx + 170, sy + 30);
      bg.closePath(); bg.fill();
      // 鞋头白色透气圆孔阵列（真实球鞋微细节！）
      bg.fillStyle = 'rgba(148, 163, 184, 0.65)';
      [[82, -26], [96, -24], [110, -20], [74, -16], [88, -14], [102, -10]].forEach(([ox, oy]) => {
        bg.beginPath(); bg.arc(sx + ox, sy + oy, 2.3, 0, Math.PI * 2); bg.fill();
      });
      // 鞋带红皮眼片条
      bg.fillStyle = redG;
      bg.beginPath();
      bg.moveTo(sx - 44, sy - 120); bg.lineTo(sx - 18, sy - 104);
      bg.lineTo(sx + 68, sy - 34); bg.lineTo(sx + 48, sy - 12);
      bg.lineTo(sx - 56, sy - 92); bg.closePath(); bg.fill();
      // 5d. 侧身极具速度感的流线深黑飞翼大标！
      const swG = bg.createLinearGradient(sx - 120, sy - 40, sx + 55, sy + 12);
      swG.addColorStop(0, '#334155'); swG.addColorStop(0.5, '#0F172A'); swG.addColorStop(1, '#1E293B');
      bg.fillStyle = swG;
      bg.beginPath();
      bg.moveTo(sx - 146, sy - 46);
      bg.quadraticCurveTo(sx - 66, sy - 16, sx + 54, sy - 6);
      bg.quadraticCurveTo(sx - 18, sy + 24, sx - 64, sy + 10);
      bg.quadraticCurveTo(sx - 96, sy - 2, sx - 148, sy - 24);
      bg.closePath(); bg.fill();
      // 精致白线虚线车缝线！
      bg.strokeStyle = 'rgba(255, 255, 255, 0.72)'; bg.lineWidth = 1.6; bg.setLineDash([4, 3.5]);
      bg.beginPath(); bg.moveTo(sx - 142, sy - 74); bg.quadraticCurveTo(sx - 90, sy - 66, sx - 38, sy - 72); bg.stroke();
      bg.beginPath(); bg.moveTo(sx + 76, sy + 22); bg.quadraticCurveTo(sx + 84, sy - 12, sx + 114, sy - 20); bg.stroke();
      bg.setLineDash([]);
      bg.restore();

      // 主轮廓清晰立体收边
      bg.strokeStyle = 'rgba(100, 116, 139, 0.45)'; bg.lineWidth = 2; traceUpper(); bg.stroke();

      // 6. 5 组立体金属鞋带孔 + 3D 奶油棉扁鞋带交叉系法 + 顶部飘逸蝴蝶结！
      for (let k = 0; k < 5; k++) {
        const t = k / 4;
        const lx = sx - 32 + t * 76, ly = sy - 96 + t * 62;
        // 银色金属气眼圈
        bg.fillStyle = '#CBD5E1'; bg.beginPath(); bg.arc(lx, ly, 4.5, 0, Math.PI * 2); bg.fill();
        bg.fillStyle = '#475569'; bg.beginPath(); bg.arc(lx, ly, 2.2, 0, Math.PI * 2); bg.fill();
        // 立体圆鼓交叉扁鞋带条
        bg.save(); bg.translate(lx + 7, ly - 5); bg.rotate(-0.48);
        bg.fillStyle = 'rgba(15, 23, 42, 0.16)'; bg.beginPath(); bg.roundRect(-14, -2.5, 28, 7.5, 3.5); bg.fill();
        bg.fillStyle = '#FFFDF7'; bg.beginPath(); bg.roundRect(-14, -4, 28, 7.5, 3.5); bg.fill();
        bg.strokeStyle = '#E2E8F0'; bg.lineWidth = 1; bg.stroke();
        bg.restore();
      }
      // 鞋带顶部立体蝴蝶结绳耳
      bg.strokeStyle = '#FFFDF7'; bg.lineWidth = 5.5; bg.lineCap = 'round';
      bg.beginPath(); bg.moveTo(sx - 24, sy - 104); bg.bezierCurveTo(sx - 44, sy - 130, sx - 12, sy - 134, sx - 20, sy - 104); bg.stroke();
      bg.beginPath(); bg.moveTo(sx - 20, sy - 104); bg.bezierCurveTo(sx + 8, sy - 126, sx + 18, sy - 98, sx - 16, sy - 100); bg.stroke();
      // 脚踝圆形复古飞翼徽章
      bg.strokeStyle = 'rgba(255, 251, 235, 0.85)'; bg.lineWidth = 1.8;
      bg.beginPath(); bg.arc(sx - 92, sy - 90, 12, 0, Math.PI * 2); bg.stroke();
      bg.fillStyle = '#FFFBEB'; bg.font = 'bold 10px sans-serif'; bg.textAlign = 'center'; bg.textBaseline = 'middle';
      bg.fillText('★', sx - 92, sy - 90);
    } else if (it.style === 'crown') {
      // 【皇室宝石王冠】：丝绒内衬 + 24K 镜面金冠五尖 + 珍珠冠尖 + 红蓝绿祖母绿宝石镶嵌！
      const velG = bg.createRadialGradient(cx, cy - 18, 12, cx, cy + 12, 130);
      velG.addColorStop(0, '#E11D48'); velG.addColorStop(0.65, '#9F1239'); velG.addColorStop(1, '#4C0519');
      bg.fillStyle = velG;
      bg.beginPath();
      bg.ellipse(cx, cy - 12, 118, 72, 0, Math.PI, Math.PI * 2);
      bg.lineTo(cx + 118, cy + 72); bg.lineTo(cx - 118, cy + 72); bg.closePath(); bg.fill();

      const goldG = bg.createLinearGradient(cx - 155, cy - 80, cx + 155, cy + 90);
      goldG.addColorStop(0.00, '#B45309'); goldG.addColorStop(0.22, '#FACC15'); goldG.addColorStop(0.45, '#FFFBEB');
      goldG.addColorStop(0.65, '#F59E0B'); goldG.addColorStop(0.85, '#FEF08A'); goldG.addColorStop(1.00, '#92400E');
      bg.fillStyle = goldG;
      bg.beginPath();
      bg.moveTo(cx - 134, cy + 88);
      bg.lineTo(cx - 156, cy - 66);
      bg.quadraticCurveTo(cx - 118, cy + 4, cx - 78, cy - 94);
      bg.quadraticCurveTo(cx - 42, cy - 2, cx, cy - 124);
      bg.quadraticCurveTo(cx + 42, cy - 2, cx + 78, cy - 94);
      bg.quadraticCurveTo(cx + 118, cy + 4, cx + 156, cy - 66);
      bg.lineTo(cx + 134, cy + 88);
      bg.quadraticCurveTo(cx, cy + 118, cx - 134, cy + 88);
      bg.closePath(); bg.fill();
      bg.strokeStyle = '#92400E'; bg.lineWidth = 3; bg.stroke();

      // 立体底圈雕花金带
      const bandG = bg.createLinearGradient(cx - 136, 0, cx + 136, 0);
      bandG.addColorStop(0, '#92400E'); bandG.addColorStop(0.3, '#FEF08A'); bandG.addColorStop(0.55, '#F59E0B'); bandG.addColorStop(0.8, '#FFFBEB'); bandG.addColorStop(1, '#78350F');
      bg.fillStyle = bandG;
      bg.beginPath(); bg.roundRect(cx - 136, cy + 52, 272, 42, 18); bg.fill();
      bg.strokeStyle = '#FEF9C3'; bg.lineWidth = 2.2; bg.stroke();

      // 五枚光泽珍珠冠尖
      [[cx - 156, cy - 72, 13], [cx - 78, cy - 102, 15], [cx, cy - 132, 18], [cx + 78, cy - 102, 15], [cx + 156, cy - 72, 13]].forEach(([px, py, pr]) => {
        const pg = bg.createRadialGradient(px - pr * 0.3, py - pr * 0.3, 2, px, py, pr);
        pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.55, '#FFFBEB'); pg.addColorStop(1, '#CBD5E1');
        bg.fillStyle = pg; bg.beginPath(); bg.arc(px, py, pr, 0, Math.PI * 2); bg.fill();
        bg.strokeStyle = '#D97706'; bg.lineWidth = 2; bg.stroke();
      });

      // 中央大红宝石 + 蓝宝石/祖母绿切割面镶嵌
      const gems = [
        { x: cx, y: cy + 73, rx: 20, ry: 15, c1: '#FDA4AF', c2: '#E11D48', c3: '#881337' },
        { x: cx - 64, y: cy + 73, rx: 14, ry: 11, c1: '#93C5FD', c2: '#2563EB', c3: '#1E3A8A' },
        { x: cx + 64, y: cy + 73, rx: 14, ry: 11, c1: '#93C5FD', c2: '#2563EB', c3: '#1E3A8A' },
        { x: cx - 110, y: cy + 73, rx: 10, ry: 9, c1: '#6EE7B7', c2: '#059669', c3: '#064E3B' },
        { x: cx + 110, y: cy + 73, rx: 10, ry: 9, c1: '#6EE7B7', c2: '#059669', c3: '#064E3B' },
        { x: cx, y: cy - 12, rx: 16, ry: 22, c1: '#FECDD3', c2: '#F43F5E', c3: '#881337' },
      ];
      gems.forEach(gm => {
        const gg = bg.createRadialGradient(gm.x - gm.rx * 0.3, gm.y - gm.ry * 0.3, 2, gm.x, gm.y, Math.max(gm.rx, gm.ry));
        gg.addColorStop(0, gm.c1); gg.addColorStop(0.55, gm.c2); gg.addColorStop(1, gm.c3);
        bg.fillStyle = gg; bg.beginPath(); bg.ellipse(gm.x, gm.y, gm.rx, gm.ry, 0, 0, Math.PI * 2); bg.fill();
        bg.strokeStyle = '#FEF08A'; bg.lineWidth = 2.4; bg.stroke();
        bg.fillStyle = 'rgba(255,255,255,0.78)';
        bg.beginPath(); bg.ellipse(gm.x - gm.rx * 0.28, gm.y - gm.ry * 0.28, gm.rx * 0.28, gm.ry * 0.2, -0.4, 0, Math.PI * 2); bg.fill();
      });
    } else if (it.style === 'camera') {
      // 【复古胶片旁轴相机】：拉丝银顶盖 + 深炭黑荔枝纹饰皮 + 多层镀膜镜片大镜头 + 复古红点标识！
      const bx0 = cx - 154, by0 = cy - 92, bw = 308, bh = 196;
      // 顶部快门转盘 & 闪光灯热靴
      const topMetal = bg.createLinearGradient(bx0, by0 - 28, bx0 + bw, by0 + 40);
      topMetal.addColorStop(0, '#94A3B8'); topMetal.addColorStop(0.3, '#F8FAFC'); topMetal.addColorStop(0.55, '#CBD5E1'); topMetal.addColorStop(0.8, '#FFFFFF'); topMetal.addColorStop(1, '#64748B');
      bg.fillStyle = topMetal;
      bg.beginPath(); bg.roundRect(cx - 48, by0 - 26, 96, 32, 8); bg.fill();
      bg.beginPath(); bg.roundRect(bx0 + 26, by0 - 16, 42, 20, 6); bg.fill();
      bg.beginPath(); bg.roundRect(bx0 + bw - 68, by0 - 18, 36, 22, 6); bg.fill();
      bg.fillStyle = '#E11D48'; bg.beginPath(); bg.arc(bx0 + bw - 50, by0 - 20, 9, 0, Math.PI * 2); bg.fill();

      // 机身主壳（银色顶盖 + 荔枝皮中段 + 银色底板）
      bg.fillStyle = '#1E293B';
      bg.beginPath(); bg.roundRect(bx0, by0, bw, bh, 24); bg.fill();
      bg.save();
      bg.beginPath(); bg.roundRect(bx0, by0, bw, bh, 24); bg.clip();
      bg.fillStyle = topMetal;
      bg.fillRect(bx0, by0, bw, 56);
      bg.fillRect(bx0, by0 + bh - 22, bw, 22);
      // 皮革颗粒微纹理
      bg.fillStyle = 'rgba(255,255,255,0.06)';
      for (let i = 0; i < 360; i++) bg.fillRect(bx0 + rnd() * bw, by0 + 58 + rnd() * (bh - 82), 2.5, 2.5);
      // 复古银色取景窗 + 标志红点
      bg.fillStyle = '#0F172A'; bg.beginPath(); bg.roundRect(bx0 + 26, by0 + 12, 48, 30, 7); bg.fill();
      bg.fillStyle = '#38BDF8'; bg.globalAlpha = 0.55; bg.beginPath(); bg.roundRect(bx0 + 30, by0 + 16, 40, 22, 5); bg.fill();
      bg.globalAlpha = 1;
      bg.fillStyle = '#EF4444'; bg.beginPath(); bg.arc(bx0 + bw - 40, by0 + 28, 11, 0, Math.PI * 2); bg.fill();
      bg.restore();
      bg.strokeStyle = '#64748B'; bg.lineWidth = 2.5;
      bg.beginPath(); bg.roundRect(bx0, by0, bw, bh, 24); bg.stroke();

      // 居中多层精密光学镀膜大镜头
      const lx = cx + 10, ly = cy + 20;
      const ring1 = bg.createLinearGradient(lx - 88, ly - 88, lx + 88, ly + 88);
      ring1.addColorStop(0, '#F8FAFC'); ring1.addColorStop(0.45, '#94A3B8'); ring1.addColorStop(0.75, '#E2E8F0'); ring1.addColorStop(1, '#334155');
      bg.fillStyle = ring1; bg.beginPath(); bg.arc(lx, ly, 84, 0, Math.PI * 2); bg.fill();
      bg.fillStyle = '#0F172A'; bg.beginPath(); bg.arc(lx, ly, 70, 0, Math.PI * 2); bg.fill();
      bg.strokeStyle = '#94A3B8'; bg.lineWidth = 3; bg.beginPath(); bg.arc(lx, ly, 60, 0, Math.PI * 2); bg.stroke();
      const glassG = bg.createRadialGradient(lx - 18, ly - 22, 6, lx, ly, 52);
      glassG.addColorStop(0, '#38BDF8'); glassG.addColorStop(0.32, '#6366F1'); glassG.addColorStop(0.68, '#1E1B4B'); glassG.addColorStop(1, '#020617');
      bg.fillStyle = glassG; bg.beginPath(); bg.arc(lx, ly, 50, 0, Math.PI * 2); bg.fill();
      bg.fillStyle = 'rgba(255,255,255,0.84)'; bg.beginPath(); bg.ellipse(lx - 18, ly - 18, 16, 8, -0.6, 0, Math.PI * 2); bg.fill();
      bg.fillStyle = 'rgba(103,232,249,0.55)'; bg.beginPath(); bg.arc(lx + 18, ly + 18, 9, 0, Math.PI * 2); bg.fill();
    } else if (it.style === 'skateboard') {
      // 【霓虹涂鸦滑板】：复古日落渐变枫木板面 + 亮黄闪电徽标 + 金属桥架 + 四颗荧光青色轮子！
      bg.save();
      bg.translate(cx, cy);
      bg.rotate(-0.42);
      // 4 颗霓虹荧光滑板轮 + 金属桥架
      [[-84, -46], [-84, 46], [84, -46], [84, 46]].forEach(([wx, wy]) => {
        const wg = bg.createLinearGradient(wx - 16, wy - 14, wx + 16, wy + 14);
        wg.addColorStop(0, '#67E8F9'); wg.addColorStop(0.55, '#06B6D4'); wg.addColorStop(1, '#0E7490');
        bg.fillStyle = wg; bg.beginPath(); bg.roundRect(wx - 16, wy - 12, 32, 24, 9); bg.fill();
        bg.strokeStyle = '#CFFAFE'; bg.lineWidth = 2; bg.stroke();
      });
      bg.fillStyle = '#CBD5E1';
      bg.fillRect(-92, -38, 16, 76); bg.fillRect(76, -38, 16, 76);
      // 饱满双翘枫木滑板主面
      const dkG = bg.createLinearGradient(-168, -54, 168, 54);
      dkG.addColorStop(0.00, '#FF5C85'); dkG.addColorStop(0.32, '#F59E0B'); dkG.addColorStop(0.65, '#38BDF8'); dkG.addColorStop(1.00, '#8B5CF6');
      bg.fillStyle = dkG;
      bg.beginPath(); bg.roundRect(-168, -54, 336, 108, 54); bg.fill();
      bg.lineWidth = 5; bg.strokeStyle = '#FFFBEB'; bg.stroke();
      // 复古霓虹条纹 + 中央炫酷闪电标志 + 8 颗安装铆钉
      bg.save();
      bg.beginPath(); bg.roundRect(-164, -50, 328, 100, 50); bg.clip();
      bg.fillStyle = 'rgba(255,255,255,0.22)';
      for (let sx = -180; sx < 200; sx += 44) {
        bg.beginPath(); bg.moveTo(sx, -60); bg.lineTo(sx + 20, -60); bg.lineTo(sx - 10, 60); bg.lineTo(sx - 30, 60); bg.closePath(); bg.fill();
      }
      bg.fillStyle = '#FEF08A'; bg.strokeStyle = '#1E293B'; bg.lineWidth = 3.5;
      bg.beginPath();
      bg.moveTo(12, -38); bg.lineTo(-26, 4); bg.lineTo(-2, 4); bg.lineTo(-14, 38); bg.lineTo(28, -6); bg.lineTo(4, -6);
      bg.closePath(); bg.fill(); bg.stroke();
      bg.restore();
      // 桥架安装螺丝点
      bg.fillStyle = '#0F172A';
      [-94, -76, 76, 94].forEach(bx => [-12, 12].forEach(by => { bg.beginPath(); bg.arc(bx, by, 3.2, 0, Math.PI * 2); bg.fill(); }));
      bg.restore();
    } else if (it.style === 'trophy') {
      // 【黄金冠军奖杯】：双耳鎏金奖杯 + 耀眼冠军星徽 + 黑曜大理石底座 + 金色铭牌！
      const cupG = bg.createLinearGradient(cx - 105, 0, cx + 105, 0);
      cupG.addColorStop(0.00, '#92400E'); cupG.addColorStop(0.22, '#F59E0B'); cupG.addColorStop(0.42, '#FFFBEB');
      cupG.addColorStop(0.62, '#FACC15'); cupG.addColorStop(0.84, '#D97706'); cupG.addColorStop(1.00, '#78350F');
      // 左右对称双大耳提柄
      bg.strokeStyle = '#B45309'; bg.lineWidth = 22; bg.lineCap = 'round';
      bg.beginPath(); bg.moveTo(cx - 88, cy - 104); bg.bezierCurveTo(cx - 166, cy - 98, cx - 162, cy + 4, cx - 72, cy + 12); bg.stroke();
      bg.beginPath(); bg.moveTo(cx + 88, cy - 104); bg.bezierCurveTo(cx + 166, cy - 98, cx + 162, cy + 4, cx + 72, cy + 12); bg.stroke();
      bg.strokeStyle = '#FDE047'; bg.lineWidth = 14;
      bg.beginPath(); bg.moveTo(cx - 88, cy - 104); bg.bezierCurveTo(cx - 162, cy - 96, cx - 158, cy, cx - 72, cy + 12); bg.stroke();
      bg.beginPath(); bg.moveTo(cx + 88, cy - 104); bg.bezierCurveTo(cx + 162, cy - 96, cx + 158, cy, cx + 72, cy + 12); bg.stroke();
      // 杯柱 + 杯脚
      bg.fillStyle = cupG;
      bg.beginPath(); bg.roundRect(cx - 24, cy + 28, 48, 56, 8); bg.fill();
      bg.beginPath(); bg.ellipse(cx, cy + 84, 58, 16, 0, 0, Math.PI * 2); bg.fill();
      // 黑曜大理石底座 + 鎏金铭牌
      const pedG = bg.createLinearGradient(cx - 90, cy + 88, cx + 90, cy + 148);
      pedG.addColorStop(0, '#334155'); pedG.addColorStop(0.5, '#0F172A'); pedG.addColorStop(1, '#1E293B');
      bg.fillStyle = pedG;
      bg.beginPath(); bg.roundRect(cx - 86, cy + 86, 172, 58, [10, 10, 14, 14]); bg.fill();
      bg.strokeStyle = '#F59E0B'; bg.lineWidth = 2.4; bg.stroke();
      bg.fillStyle = cupG; bg.beginPath(); bg.roundRect(cx - 52, cy + 100, 104, 30, 6); bg.fill();
      bg.fillStyle = '#78350F'; bg.font = 'bold 14px sans-serif'; bg.textAlign = 'center'; bg.textBaseline = 'middle';
      bg.fillText('#1 ASMR', cx, cy + 116);
      // 经典宽口鎏金大杯身 + 五角星浮雕
      bg.fillStyle = cupG;
      bg.beginPath();
      bg.moveTo(cx - 104, cy - 130);
      bg.lineTo(cx + 104, cy - 130);
      bg.bezierCurveTo(cx + 102, cy - 28, cx + 68, cy + 36, cx, cy + 40);
      bg.bezierCurveTo(cx - 68, cy + 36, cx - 102, cy - 28, cx - 104, cy - 130);
      bg.closePath(); bg.fill();
      bg.fillStyle = '#FEF08A'; bg.beginPath(); bg.roundRect(cx - 112, cy - 138, 224, 16, 8); bg.fill();
      bg.strokeStyle = '#B45309'; bg.lineWidth = 2; bg.stroke();
      // 中央立体五角星
      bg.fillStyle = '#FFFBEB'; bg.strokeStyle = '#B45309'; bg.lineWidth = 2.5;
      bg.beginPath();
      for (let k = 0; k < 10; k++) {
        const ang = -Math.PI * 0.5 + (k * Math.PI) / 5;
        const rr = k % 2 === 0 ? 34 : 15;
        const sx2 = cx + Math.cos(ang) * rr, sy2 = cy - 52 + Math.sin(ang) * rr;
        if (k === 0) bg.moveTo(sx2, sy2); else bg.lineTo(sx2, sy2);
      }
      bg.closePath(); bg.fill(); bg.stroke();
    }

    // 2. 200×200 低开销精确轮廓采泥层再柔滑放大至 400×400（4× 像素降耗，消除冷启动阻塞！）
    clMask = new Uint8Array(GRID_N * GRID_N);
    clStainCv = makeOffscreen(S, S);
    const sg = clStainCv.getContext('2d');
    clMudCv = makeOffscreen(S, S);
    const mg = clMudCv.getContext('2d');
    const isGreenMud = it.style === 'kettle' || it.style === 'trophy';
    let pixelOk = false;
    try {
      const MS = 200;
      const maskSrcCv = makeOffscreen(MS, MS);
      const maskSrcCtx = maskSrcCv.getContext('2d');
      maskSrcCtx.drawImage(clBaseCv, 0, 0, MS, MS);
      const baseData = (typeof maskSrcCtx.getImageData === 'function') ? maskSrcCtx.getImageData(0, 0, MS, MS) : null;
      const baseImg = baseData && baseData.data;
      let nonZeroAlpha = 0;
      if (baseImg && baseImg.length >= MS * MS * 4) {
        for (let r = 0; r < GRID_N; r++) {
          for (let c = 0; c < GRID_N; c++) {
            const sx = Math.min(MS - 1, Math.floor(((c + 0.5) / GRID_N) * MS));
            const sy = Math.min(MS - 1, Math.floor(((r + 0.5) / GRID_N) * MS));
            if (baseImg[(sy * MS + sx) * 4 + 3] > 36) { clMask[r * GRID_N + c] = 1; nonZeroAlpha++; }
          }
        }
      }
      const stSmallCv = makeOffscreen(MS, MS), stSmallG = stSmallCv.getContext('2d');
      const mudSmallCv = makeOffscreen(MS, MS), mudSmallG = mudSmallCv.getContext('2d');
      if (nonZeroAlpha > 30 && typeof stSmallG.putImageData === 'function' && typeof mudSmallG.putImageData === 'function') {
        const stImg = stSmallG.createImageData(MS, MS), sd = stImg.data;
        const mudImg = mudSmallG.createImageData(MS, MS), md = mudImg.data;
        for (let y = 0; y < MS; y++) {
          const yFull = y * 2;
          for (let x = 0; x < MS; x++) {
            const idx = (y * MS + x) * 4;
            const baseA = baseImg[idx + 3];
            if (baseA < 24) continue;
            const xFull = x * 2;
            const maskF = Math.min(1, baseA / 220);
            const n1 = fbm(xFull * 0.020, yFull * 0.020);
            const n2 = fbm(xFull * 0.062 + 11.4, yFull * 0.062 + 5.7);
            const grit = (rnd() - 0.5) * 24;

            const stAlpha = Math.max(0, Math.min(1, (0.52 + n1 * 0.34 + n2 * 0.14) * maskF));
            sd[idx]     = Math.max(0, Math.min(255, (isGreenMud ? 38 : 74) + grit * 0.5));
            sd[idx + 1] = Math.max(0, Math.min(255, (isGreenMud ? 72 : 58) + grit * 0.45));
            sd[idx + 2] = Math.max(0, Math.min(255, (isGreenMud ? 58 : 44) + grit * 0.4));
            sd[idx + 3] = Math.round(stAlpha * (isGreenMud ? 185 : 168));

            const mudField = n1 * 0.72 + n2 * 0.28 + Math.sin(xFull * 0.017 + yFull * 0.013) * 0.12;
            if (mudField > 0.36) {
              const mFrac = Math.min(1, (mudField - 0.36) / 0.22);
              const smooth = mFrac * mFrac * (3 - 2 * mFrac);
              const shade = 0.72 + n2 * 0.52;
              md[idx]     = Math.max(0, Math.min(255, (isGreenMud ? 36 : 94) * shade + grit));
              md[idx + 1] = Math.max(0, Math.min(255, (isGreenMud ? 96 : 62) * shade + grit * 0.75));
              md[idx + 2] = Math.max(0, Math.min(255, (isGreenMud ? 68 : 34) * shade + grit * 0.5));
              md[idx + 3] = Math.round(smooth * maskF * 240);
            }
          }
        }
        stSmallG.putImageData(stImg, 0, 0);
        mudSmallG.putImageData(mudImg, 0, 0);
        sg.imageSmoothingEnabled = true;
        sg.drawImage(stSmallCv, 0, 0, S, S);
        mg.imageSmoothingEnabled = true;
        mg.drawImage(mudSmallCv, 0, 0, S, S);
        pixelOk = true;
      }
    } catch (_) { pixelOk = false; }

    if (!pixelOk) {
      // 纯 Canvas2D GPU 硬件蒙版兜底（100% 免疫任何真机 getImageData 异常！）
      for (let r = 3; r < GRID_N - 3; r++) {
        for (let c = 3; c < GRID_N - 3; c++) clMask[r * GRID_N + c] = 1;
      }
      sg.drawImage(clBaseCv, 0, 0);
      sg.globalCompositeOperation = 'source-in';
      sg.fillStyle = isGreenMud ? 'rgba(38, 76, 60, 0.72)' : 'rgba(74, 58, 44, 0.66)';
      sg.fillRect(0, 0, S, S);
      sg.globalCompositeOperation = 'source-over';

      mg.drawImage(clBaseCv, 0, 0);
      mg.globalCompositeOperation = 'source-in';
      mg.fillStyle = isGreenMud ? 'rgba(34, 92, 66, 0.86)' : 'rgba(88, 56, 32, 0.88)';
      mg.fillRect(0, 0, S, S);
      mg.globalCompositeOperation = 'source-atop';
      for (let i = 0; i < 60; i++) {
        const bx = rnd() * S, by = rnd() * S, br = 18 + rnd() * 44;
        const g2 = mg.createRadialGradient(bx, by, 2, bx, by, br);
        g2.addColorStop(0, isGreenMud ? 'rgba(24, 68, 48, 0.65)' : 'rgba(58, 36, 18, 0.65)');
        g2.addColorStop(1, 'rgba(0,0,0,0)');
        mg.fillStyle = g2; mg.beginPath(); mg.arc(bx, by, br, 0, Math.PI * 2); mg.fill();
      }
      mg.globalCompositeOperation = 'source-over';
    }

    // 湿泥表层质感：2 次合批路径绘制（替代 3,200 次独立 stroke，零掉帧！）
    mg.save();
    mg.globalCompositeOperation = 'source-atop';
    mg.lineCap = 'round';
    mg.lineWidth = 2.0;
    const isPlush = it.style === 'rug' || it.style === 'bear';
    const texCount = isPlush ? 900 : 420;
    const lightPts = [], darkPts = [];
    for (let i = 0; i < texCount; i++) {
      const mx = rnd() * S, my = rnd() * S;
      const fl = (furNoise(mx * 0.03, my * 0.03) - 0.5) * 2.2 + (rnd() - 0.5) * 0.8;
      const ln = isPlush ? (6 + rnd() * 7) : (2.5 + rnd() * 3.8);
      const isHi = isGreenMud ? (i % 3 === 0) : (i % 4 === 0);
      (isHi ? lightPts : darkPts).push(mx, my, mx + Math.cos(fl) * ln, my + Math.sin(fl) * ln);
    }
    [
      [isGreenMud ? 'rgba(134, 239, 172, 0.28)' : 'rgba(210, 178, 142, 0.26)', lightPts],
      [isGreenMud ? 'rgba(18, 46, 36, 0.44)' : 'rgba(36, 20, 10, 0.44)', darkPts],
    ].forEach(([col, pts]) => {
      if (!pts.length) return;
      mg.strokeStyle = col;
      mg.beginPath();
      for (let k = 0; k < pts.length; k += 4) { mg.moveTo(pts[k], pts[k + 1]); mg.lineTo(pts[k + 2], pts[k + 3]); }
      mg.stroke();
    });
    mg.restore();

    // 4. 绵密奶油白泡沫离屏层 + 预烘焙艺术泡沫精灵刷
    clFoamCv = makeOffscreen(S, S);
    clHasFoam = false;
    ensureCleanBrushes();
  }

  function initClean(idx = clIdx) {
    clIdx = (idx + CLEAN_ITEMS.length) % CLEAN_ITEMS.length;
    const armedTurbo = clNextTurboArmed;
    clNextTurboArmed = false;
    clRevived = armedTurbo;
    clHasFoam = false;
    clStep = 0; clTool = 'scrape'; clTime = armedTurbo ? 90 : 75; clState = 'play'; clStarted = false; clTurbo = armedTurbo; clSparkles = []; clPrevPtr = null;
    buildCleanTextures(CLEAN_ITEMS[clIdx]);
    const total = GRID_N * GRID_N;
    clMud = new Float32Array(total); clMudInit = new Uint8Array(total); clStain = new Float32Array(total); clFoam = new Float32Array(total);
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        const i = r * GRID_N + c;
        if (clMask && clMask[i]) {
          clStain[i] = 0.90;
          const tx = ((c + 0.5) / GRID_N) * CL_TEX_SZ, ty = ((r + 0.5) / GRID_N) * CL_TEX_SZ;
          if (Math.sin(tx * 0.025 + ty * 0.020) >= -0.55) {
            clMud[i] = 1.0;
            clMudInit[i] = 1;
          }
        }
      }
    }
    clPct = 0;
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelStart) window.PopOverseasSDK.levelStart('challenge_clean', String(clIdx + 1));
    host && host.refreshUI && host.refreshUI();
  }

  function getCleanBox() {
    // 显著放大清洁物件尺寸，并贴合微信双排底栏与 H5 矮屏/横屏净空，绝不被底栏遮挡！
    const dockTopRaw = (typeof GameGlobal !== 'undefined' && typeof GameGlobal.__PLAY_DOCK_TOP_LOCAL === 'number')
      ? GameGlobal.__PLAY_DOCK_TOP_LOCAL
      : ((typeof window !== 'undefined' && typeof window.__PLAY_DOCK_TOP_LOCAL === 'number') ? window.__PLAY_DOCK_TOP_LOCAL : 0);
    const wxDockTop = dockTopRaw > 180 ? (dockTopRaw - 14) : (H - 96);
    const barBy = getTopSafeY(H < 460 ? 44 : 92);
    const barH = H < 460 ? 34 : 40;
    const topY = barBy + barH + 10;
    const maxBotY = Math.min(H - (H < 460 ? 64 : 96), wxDockTop);
    const sz = Math.max(128, Math.min(W - 24, maxBotY - topY, 368));
    const y = Math.max(topY, Math.min(maxBotY - sz, topY + (maxBotY - topY - sz) * 0.45));
    return { x: (W - sz) * 0.5, y, sz };
  }

  function isNearCleanMask(tx, ty, padCells = 2) {
    if (!clMask) return true;
    const gx = Math.floor((tx / CL_TEX_SZ) * GRID_N);
    const gy = Math.floor((ty / CL_TEX_SZ) * GRID_N);
    for (let dr = -padCells; dr <= padCells; dr++) {
      const r = gy + dr;
      if (r < 0 || r >= GRID_N) continue;
      for (let dc = -padCells; dc <= padCells; dc++) {
        const c = gx + dc;
        if (c < 0 || c >= GRID_N) continue;
        if (clMask[r * GRID_N + c]) return true;
      }
    }
    return false;
  }

  function fillRemainingFoamCoat() {
    if (!clFoamCv || !clMask) return;
    // 用艺术蓬松云泡精灵自然补齐剩余边角（零平白贴纸边缘，保持波浪云边蓬松感！）
    for (let r = 0; r < GRID_N; r += 2) {
      for (let c = 0; c < GRID_N; c += 2) {
        const i = r * GRID_N + c;
        if (clMask[i] && clFoam && clFoam[i] < 0.72) {
          const tx = ((c + 0.5) / GRID_N) * CL_TEX_SZ;
          const ty = ((r + 0.5) / GRID_N) * CL_TEX_SZ;
          paintFoamCluster(tx, ty, 32);
        }
      }
    }
  }

  function recalcCleanPct() {
    if (clState !== 'play') return;
    const total = GRID_N * GRID_N;
    if (clStep === 0) {
      // 第 1 步：刮泥铲刮净全部厚泥（达 93% 自动清净边角微粒 → 100% 并自动切换泡沫刷！）
      let mudMax = 0, mudLeft = 0;
      for (let i = 0; i < total; i++) {
        if (clMudInit && clMudInit[i]) { mudMax += 1; mudLeft += clMud[i]; }
      }
      const ratio = mudMax > 0 ? (1 - mudLeft / mudMax) : 1;
      clPct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
      if (clPct >= 93) {
        clMud.fill(0);
        if (clMudCv) clMudCv.getContext('2d').clearRect(0, 0, CL_TEX_SZ, CL_TEX_SZ);
        clStep = 1;
        clTool = 'foam';
        clPct = 0;
        clDown = false; clPrevPtr = null; clSparkles = [];
        ASMR.chime(0);
        host && host.burst && host.burst(W * 0.5, H * 0.44, '#F59E0B', 22);
        host && host.addScore && host.addScore(25, W * 0.5, H * 0.34, '✅ 第1步 刮泥 100%!', '#D97706');
        host && host.toast && host.toast('✅ 刮泥完成！自动切换「✨ 泡沫刷」涂满泡沫！', 2200);
        host && host.refreshUI && host.refreshUI();
      }
      return;
    }
    if (clStep === 1) {
      // 第 2 步：泡沫刷涂满物件表面（达 91% 自动补齐边角泡沫并瓦解深层污渍 → 100% 切换高压水枪，绝不提前判胜！）
      let maskTotal = 0, foamDone = 0;
      for (let i = 0; i < total; i++) {
        if (clMask && clMask[i]) { maskTotal += 1; foamDone += clFoam[i]; }
      }
      const ratio = maskTotal > 0 ? (foamDone / maskTotal) : 1;
      clPct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
      if (clPct >= 91) {
        clStain.fill(0);
        if (clStainCv) clStainCv.getContext('2d').clearRect(0, 0, CL_TEX_SZ, CL_TEX_SZ);
        fillRemainingFoamCoat();
        for (let i = 0; i < total; i++) { if (clMask && clMask[i]) clFoam[i] = 1; }
        clStep = 2;
        clTool = 'rinse';
        clPct = 0;
        clDown = false; clPrevPtr = null; clSparkles = [];
        ASMR.chime(0);
        host && host.burst && host.burst(W * 0.5, H * 0.44, '#FFFFFF', 26);
        host && host.addScore && host.addScore(25, W * 0.5, H * 0.34, '🫧 第2步 打泡 100%!', '#0284C7');
        host && host.toast && host.toast('🫧 泡沫涂满啦！自动切换「💦 高压水枪」冲净焕新！', 2200);
        host && host.refreshUI && host.refreshUI();
      }
      return;
    }
    // 第 3 步：高压水枪冲净全部泡沫（达 93% 自动瞬净收尾 → 100% 完美修复通关！）
    let maskTotal = 0, foamLeft = 0;
    for (let i = 0; i < total; i++) {
      if (clMask && clMask[i]) { maskTotal += 1; foamLeft += clFoam[i]; }
    }
    const ratio = maskTotal > 0 ? (1 - foamLeft / maskTotal) : 1;
    clPct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
    if (clPct >= 93) {
      clState = 'win'; clStep = 3; clMud.fill(0); clStain.fill(0); clFoam.fill(0); clPct = 100; clHasFoam = false; clDown = false; clPrevPtr = null; clSparkles = [];
      if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelComplete) window.PopOverseasSDK.levelComplete('challenge_clean', String(clIdx + 1), { puzzle: true, score: 100, achievement: true });
      clRestoredSet.add(CLEAN_ITEMS[clIdx].id);
      if (clMudCv) clMudCv.getContext('2d').clearRect(0, 0, CL_TEX_SZ, CL_TEX_SZ);
      if (clStainCv) clStainCv.getContext('2d').clearRect(0, 0, CL_TEX_SZ, CL_TEX_SZ);
      if (clFoamCv) clFoamCv.getContext('2d').clearRect(0, 0, CL_TEX_SZ, CL_TEX_SZ);
      ASMR.giftFanfare(0);
      const r = (typeof PopGrowth !== 'undefined' && PopGrowth.claimSurpriseCoins) ? PopGrowth.claimSurpriseCoins(20) : { granted: 0 };
      host && host.burst && host.burst(W * 0.5, H * 0.45, '#38BDF8', 36);
      host && host.addScore && host.addScore(90, W * 0.5, H * 0.34, '✨ 三步完美修复 100%!', '#10B981');
      host && host.toast && host.toast(r.granted > 0 ? `✨ 三步完美修复「${CLEAN_ITEMS[clIdx].name}」！+${r.granted}💎` : `✨ 三步完美修复「${CLEAN_ITEMS[clIdx].name}」！+90 解压值`, 2600);
      host && host.refreshUI && host.refreshUI();
    }
  }

  function eraseSoftCircle(cv, tx, ty, rad, strength = 1) {
    if (!cv) return;
    ensureCleanBrushes();
    const g = cv.getContext('2d');
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.globalAlpha = Math.max(0.05, Math.min(1, strength));
    g.drawImage(clSoftBrushCv, tx - rad, ty - rad, rad * 2, rad * 2);
    g.globalCompositeOperation = 'source-over';
    g.restore();
  }

  function paintFoamCluster(tx, ty, rad) {
    if (!clFoamCv || !isNearCleanMask(tx, ty, 1)) return;
    clHasFoam = true;
    ensureCleanBrushes();
    const g = clFoamCv.getContext('2d');
    g.save();
    g.globalCompositeOperation = 'source-over';
    // 4 款有机蓬松云泡/虹彩泡精灵随机旋转错落叠印，让泡沫在物件边缘自然鼓起呈波浪云边，告别生硬贴纸裁边！
    const puffs = 4 + Math.floor(Math.random() * 2);
    for (let k = 0; k < puffs; k++) {
      const sp = clFoamSprites[Math.floor(Math.random() * 3)];
      const ang = Math.random() * Math.PI * 2;
      const dist = k === 0 ? (rad * Math.random() * 0.18) : (rad * (0.25 + Math.random() * 0.56));
      const px = tx + Math.cos(ang) * dist;
      const py = ty + Math.sin(ang) * dist;
      const pr = rad * (k === 0 ? (0.86 + Math.random() * 0.28) : (0.52 + Math.random() * 0.44));
      const rot = Math.random() * Math.PI * 2;
      g.save();
      g.translate(px, py);
      g.rotate(rot);
      g.globalAlpha = k === 0 ? (0.46 + Math.random() * 0.16) : (0.36 + Math.random() * 0.22);
      g.drawImage(sp, -pr, -pr, pr * 2, pr * 2);
      g.restore();
    }
    // 外圈飘散 2~3 簇灵动小飞泡，形成手绘蓬松空气花边
    const wisps = 2 + Math.floor(Math.random() * 2);
    const spEdge = clFoamSprites[3];
    for (let k = 0; k < wisps; k++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = rad * (0.68 + Math.random() * 0.55);
      const px = tx + Math.cos(ang) * dist;
      const py = ty + Math.sin(ang) * dist;
      if (!isNearCleanMask(px, py, 2)) continue;
      const pr = rad * (0.34 + Math.random() * 0.30);
      g.save();
      g.translate(px, py);
      g.rotate(Math.random() * Math.PI * 2);
      g.globalAlpha = 0.48 + Math.random() * 0.32;
      g.drawImage(spEdge, -pr, -pr, pr * 2, pr * 2);
      g.restore();
    }
    g.restore();
  }

  function scrubCleanAt(px, py) {
    if (clState !== 'play') return;
    clStarted = true;
    const prev = clPrevPtr || { x: px, y: py };
    clPrevPtr = { x: px, y: py };
    clPtr = { x: px, y: py };
    const box = getCleanBox();
    const segLen = Math.hypot(px - prev.x, py - prev.y);
    const steps = Math.max(1, Math.min(10, Math.ceil(segLen / 7)));
    const radGrid = clTurbo ? 3.8 : 2.3;
    const radTex = (radGrid / GRID_N) * CL_TEX_SZ * 1.12;
    let changed = false;
    let touchedItem = false;
    const activeTool = clStep === 0 ? 'scrape' : (clStep === 1 ? 'foam' : 'rinse');
    clTool = activeTool;

    for (let s = 1; s <= steps; s++) {
      const sx = prev.x + ((px - prev.x) * s) / steps;
      const sy = prev.y + ((py - prev.y) * s) / steps;
      const nx = (sx - box.x) / box.sz, ny = (sy - box.y) / box.sz;
      if (nx < -0.1 || nx > 1.1 || ny < -0.1 || ny > 1.1) continue;
      const tx = nx * CL_TEX_SZ, ty = ny * CL_TEX_SZ;
      const gx = nx * GRID_N, gy = ny * GRID_N;
      if (isNearCleanMask(tx, ty, 1)) touchedItem = true;

      // 1. 按当前步骤执行离屏柔滑笔刷（涡轮模式放大双倍刷头但严格遵循 刮泥 → 涂泡 → 冲净 三步顺序！高压水枪加宽至 1.48x）
      if (activeTool === 'scrape') {
        eraseSoftCircle(clMudCv, tx, ty, radTex * 1.05, clTurbo ? 1 : 0.96);
        eraseSoftCircle(clStainCv, tx, ty, radTex * 0.72, 0.12);
      } else if (activeTool === 'foam') {
        eraseSoftCircle(clStainCv, tx, ty, radTex * 0.96, clTurbo ? 1 : 0.78);
        paintFoamCluster(tx, ty, radTex * 0.98);
      } else {
        eraseSoftCircle(clFoamCv, tx, ty, radTex * 1.48, clTurbo ? 1 : 0.98);
        eraseSoftCircle(clStainCv, tx, ty, radTex * 1.05, 0.85);
      }

      // 2. 同步后台逻辑网格用于当前步骤精准 % 计算
      for (let r = Math.max(0, Math.floor(gy - radGrid)); r <= Math.min(GRID_N - 1, Math.ceil(gy + radGrid)); r++) {
        for (let c = Math.max(0, Math.floor(gx - radGrid)); c <= Math.min(GRID_N - 1, Math.ceil(gx + radGrid)); c++) {
          const dist = Math.hypot(c + 0.5 - gx, r + 0.5 - gy);
          if (dist > radGrid) continue;
          const pwr = (1 - dist / radGrid) * (clTurbo ? 1.25 : 0.88);
          const i = r * GRID_N + c;
          if (activeTool === 'scrape') {
            if (clMud[i] > 0) { clMud[i] = Math.max(0, clMud[i] - pwr * 1.45); changed = true; }
          } else if (activeTool === 'foam') {
            if (clMask && clMask[i] && clFoam[i] < 1) {
              clStain[i] = Math.max(0, clStain[i] - pwr * 1.15);
              clFoam[i] = Math.min(1, clFoam[i] + pwr * 1.35);
              changed = true;
            }
          } else {
            if (clFoam[i] > 0 || clStain[i] > 0) {
              clFoam[i] = Math.max(0, clFoam[i] - pwr * 1.55);
              clStain[i] = Math.max(0, clStain[i] - pwr * 1.1);
              changed = true;
            }
          }
        }
      }
    }
    if (changed) recalcCleanPct();
    if (changed || touchedItem) {
      const now = performance.now();
      const sfxGap = activeTool === 'rinse' ? 92 : 82;
      if (now - clLastSfx > sfxGap) {
        clLastSfx = now;
        const sfxTool = activeTool === 'rinse' && clTurbo ? 'turbo' : activeTool;
        ASMR.cleanScrub(sfxTool, clTurbo ? 1.0 : 0.92, (px / W) * 2 - 1);
      }
      if (changed && Math.random() < 0.78) {
        const isFoamP = activeTool === 'foam';
        if (clSparkles.length > 42) clSparkles.splice(0, clSparkles.length - 42);
        clSparkles.push({
          x: px + (Math.random() - 0.5) * 34, y: py + (Math.random() - 0.5) * 34,
          vx: (Math.random() - 0.5) * 78, vy: -30 - Math.random() * 58,
          r: isFoamP ? (4.5 + Math.random() * 7.5) : (2.6 + Math.random() * 3.2),
          col: activeTool === 'scrape' ? CLEAN_ITEMS[clIdx].mudCol : (isFoamP ? '#FFFFFF' : '#7DD3FC'),
          isBubble: isFoamP,
          tint: Math.floor(Math.random() * 3),
          life: isFoamP ? 0.92 : 0.78,
        });
      }
    }
  }

  // =========================================================================
  // 4. 🍬 糖果挑拣分类 (sort) — 法式糖果屋木架 + 3D 透明圆肩玻璃罐 + 7 款逼真手作造型糖果！
  // =========================================================================
  const SORT_COLS = [
    { kind: 'heart',  name: '草莓软糖', fill: '#F43F5E', mid: '#FB7185', deep: '#9F1239', hi: '#FFE4E6', accent: '#FFF1F2' },
    { kind: 'swirl',  name: '柠檬硬糖', fill: '#F59E0B', mid: '#FDE047', deep: '#B45309', hi: '#FFFBEB', accent: '#FFFFFF' },
    { kind: 'star',   name: '青苹金平', fill: '#10B981', mid: '#6EE7B7', deep: '#047857', hi: '#ECFDF5', accent: '#D1FAE5' },
    { kind: 'bonbon', name: '海盐扭糖', fill: '#0EA5E9', mid: '#7DD3FC', deep: '#0369A1', hi: '#F0F9FF', accent: '#E0F2FE' },
    { kind: 'bear',   name: '葡萄熊糖', fill: '#8B5CF6', mid: '#C4B5FD', deep: '#5B21B6', hi: '#F5F3FF', accent: '#EDE9FE' },
    { kind: 'slice',  name: '蜜橙果冻', fill: '#F97316', mid: '#FDBA74', deep: '#C2410C', hi: '#FFF7ED', accent: '#FFEDD5' },
    { kind: 'mallow', name: '樱花绵糖', fill: '#EC4899', mid: '#FBCFE8', deep: '#9D174D', hi: '#FDF2F8', accent: '#FFFFFF' },
  ];
  let soLevel = 1, soJars = [], soSelected = -1, soHistory = [], soMoves = 0, soState = 'play', soExtraUsed = false;
  let soFlying = []; // { col, sx, sy, tx, ty, t, dstIdx, dstSlot }

  function buildSortLevel(lv) {
    soLevel = Math.max(1, Math.min(6, lv));
    soSelected = -1; soHistory = []; soMoves = 0; soState = 'play'; soExtraUsed = false; soFlying = [];
    const numColors = Math.min(7, 3 + soLevel);
    const pool = [];
    for (let c = 0; c < numColors; c++) pool.push(c, c, c, c);
    for (let att = 0; att < 8; att++) {
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      let bad = false;
      for (let j = 0; j < numColors; j++) { const sl = pool.slice(j * 4, j * 4 + 4); if (sl.every(v => v === sl[0])) { bad = true; break; } }
      if (!bad) break;
    }
    soJars = [];
    for (let j = 0; j < numColors; j++) {
      const items = [];
      for (let k = 0; k < 4; k++) items.push({ col: pool[j * 4 + k], hidden: soLevel >= 3 && k < (soLevel >= 5 ? 2 : 1), squash: 0 });
      soJars.push({ items, sealed: false });
    }
    soJars.push({ items: [], sealed: false }, { items: [], sealed: false });
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelStart) window.PopOverseasSDK.levelStart('challenge_sort', String(soLevel));
    host && host.refreshUI && host.refreshUI();
  }

  function getSortJarRects() {
    const n = soJars.length;
    const isLand = W > H && H < 480 && W >= 560;
    const dockTopRaw = (typeof GameGlobal !== 'undefined' && typeof GameGlobal.__PLAY_DOCK_TOP_LOCAL === 'number')
      ? GameGlobal.__PLAY_DOCK_TOP_LOCAL
      : ((typeof window !== 'undefined' && typeof window.__PLAY_DOCK_TOP_LOCAL === 'number') ? window.__PLAY_DOCK_TOP_LOCAL : 0);
    const wxDockTop = dockTopRaw > 180 ? (dockTopRaw - 18) : (H - 64);
    const maxBotY = Math.min(H - (isLand ? 58 : 64), wxDockTop);

    const soHudY = getTopSafeY(H < 460 ? 44 : 86);
    const soHudH = H < 460 ? 28 : 32;

    if (isLand) {
      const topY = soHudY + soHudH + 14;
      const gapX = 12;
      const jw = Math.min(68, Math.floor((W - 44 - gapX * (n - 1)) / Math.max(1, n)));
      const availH = Math.max(110, maxBotY - topY);
      const jh = Math.max(100, Math.min(156, availH - 16));
      const rw = n * jw + (n - 1) * gapX;
      const x0 = (W - rw) * 0.5;
      const y = Math.max(topY, Math.min(maxBotY - jh, topY + (availH - jh) * 0.52));
      const rects = [];
      for (let c = 0; c < n; c++) rects.push({ idx: c, row: 0, x: x0 + c * (jw + gapX), y, w: jw, h: jh });
      return rects;
    }

    const row1 = Math.ceil(n / 2), row2 = n - row1, maxCols = Math.max(row1, row2);
    const gapX = 14, jw = Math.min(68, Math.floor((Math.min(W, 560) - 34 - gapX * (maxCols - 1)) / maxCols));
    const topY = Math.max(128, soHudY + soHudH + 12);
    const availH = Math.max(210, maxBotY - topY);
    const rowGap = availH < 320 ? 30 : 46;
    const jh = Math.max(90, Math.min(146, Math.floor((availH - rowGap) / 2)));
    const totalH = jh * 2 + rowGap;
    const rects = [], rows = [row1, row2];
    let idx = 0;
    const startY = Math.max(topY, Math.min(maxBotY - totalH, topY + (availH - totalH) * 0.42));
    rows.forEach((cnt, r) => {
      if (cnt <= 0) return;
      const rw = cnt * jw + (cnt - 1) * gapX, x0 = (W - rw) * 0.5, y = startY + r * (jh + rowGap);
      for (let c = 0; c < cnt; c++) { rects.push({ idx, row: r, x: x0 + c * (jw + gapX), y, w: jw, h: jh }); idx++; }
    });
    return rects;
  }

  function getSortSlotPos(r, slotIdx) {
    const step = (r.h - 32) / 4;
    return { x: r.x + r.w * 0.5, y: r.y + r.h - 21 - slotIdx * step };
  }

  function tapSortJar(px, py) {
    if (soState !== 'play') return;
    const rects = getSortJarRects();
    const hit = rects.find(r => px >= r.x - 5 && px <= r.x + r.w + 5 && py >= r.y - 16 && py <= r.y + r.h + 8);
    if (!hit) { soSelected = -1; return; }
    const ji = hit.idx, jar = soJars[ji];
    if (jar.sealed) return;
    if (soSelected === -1) { if (jar.items.length > 0) { soSelected = ji; ASMR.pop(1.25, (hit.x / W) * 2 - 1, false); } return; }
    if (soSelected === ji) { soSelected = -1; return; }
    const srcIdx = soSelected, src = soJars[srcIdx], dst = jar;
    const topSrc = src.items[src.items.length - 1], topDst = dst.items[dst.items.length - 1];
    if (!topSrc || dst.items.length >= 4 || (topDst && topDst.col !== topSrc.col)) {
      if (dst.items.length > 0 && !dst.sealed) { soSelected = ji; ASMR.ratchetTick(1, 0); } else { soSelected = -1; ASMR.squish(0.6, 0); }
      return;
    }
    let count = 0;
    for (let k = src.items.length - 1; k >= 0; k--) { if (src.items[k].col === topSrc.col && !src.items[k].hidden) count++; else break; }
    const moveCount = Math.min(count, 4 - dst.items.length);
    soHistory.push(JSON.stringify(soJars)); if (soHistory.length > 20) soHistory.shift();
    const srcRect = rects[srcIdx];
    for (let m = 0; m < moveCount; m++) {
      const fromSlot = src.items.length - 1;
      const popped = src.items.pop();
      const toSlot = dst.items.length;
      const sp = getSortSlotPos(srcRect, fromSlot);
      const tp = getSortSlotPos(hit, toSlot);
      dst.items.push({ col: popped.col, hidden: false, squash: 0, flying: true });
      soFlying.push({ col: popped.col, sx: sp.x, sy: sp.y - 14, tx: tp.x, ty: tp.y, t: -m * 0.16, dstIdx: ji, dstSlot: toSlot });
    }
    if (src.items.length > 0) src.items[src.items.length - 1].hidden = false;
    soSelected = -1; soMoves++; ASMR.ceramicClink((hit.x / W) * 2 - 1);
    if (dst.items.length === 4 && dst.items.every(x => x.col === dst.items[0].col && !x.hidden)) {
      dst.sealed = true; ASMR.chime((hit.x / W) * 2 - 1);
      host && host.burst && host.burst(hit.x + hit.w * 0.5, hit.y + 16, SORT_COLS[dst.items[0].col].fill, 22);
      host && host.addScore && host.addScore(20, hit.x + hit.w * 0.5, hit.y - 6, '✨ 完美封罐!', SORT_COLS[dst.items[0].col].fill);
    }
    if (soJars.every(j => j.items.length === 0 || j.sealed)) {
      soState = 'win'; ASMR.giftFanfare(0);
      if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelComplete) window.PopOverseasSDK.levelComplete('challenge_sort', String(soLevel), { puzzle: true, score: Math.max(10, 100 - soMoves), achievement: true });
      const r = (typeof PopGrowth !== 'undefined' && PopGrowth.claimSurpriseCoins) ? PopGrowth.claimSurpriseCoins(20) : { granted: 0 };
      host && host.burst && host.burst(W * 0.5, H * 0.44, '#FDE047', 30);
      host && host.addScore && host.addScore(80, W * 0.5, H * 0.35, `🎉 第 ${soLevel} 关挑拣完美通关!`, '#10B981');
      host && host.toast && host.toast(r.granted > 0 ? `🎉 分类大师！${soMoves} 步通关 +${r.granted}💎` : `🎉 分类大师！${soMoves} 步完美通关 ✨`, 2400);
    }
    host && host.refreshUI && host.refreshUI();
  }

  // =========================================================================
  // 5. 🍉 合成大西瓜 (merge) — 10 阶棚拍实景诱人鲜果 + 真实滚动物理 + 爆汁飞溅 + 原木玻璃果箱！
  // =========================================================================
  const FRUITS = [
    { r: 17, c1: '#A3E635', c2: '#4D7C0F', juice: '#BEF264', name: '阳光青提', pts: 2,   img: 'assets/th_grape.webp',       sc: 2.22 },
    { r: 22, c1: '#F43F5E', c2: '#9F1239', juice: '#FB7185', name: '红颜草莓', pts: 4,   img: 'assets/fr_strawberry.webp',  sc: 2.34 },
    { r: 27, c1: '#7E22CE', c2: '#4C1D95', juice: '#A855F7', name: '巨峰葡萄', pts: 8,   img: 'assets/fr_grape.webp',       sc: 2.38 },
    { r: 32, c1: '#FB923C', c2: '#C2410C', juice: '#FDBA74', name: '爆汁橘子', pts: 14,  img: 'assets/th_orange.webp',      sc: 2.18 },
    { r: 37, c1: '#FACC15', c2: '#B45309', juice: '#FEF08A', name: '香水柠檬', pts: 22,  img: 'assets/fr_lemon.webp',       sc: 2.28 },
    { r: 43, c1: '#65A30D', c2: '#365314', juice: '#A3E635', name: '翡翠奇异果', pts: 34, img: 'assets/fr_kiwi.webp',       sc: 2.26 },
    { r: 49, c1: '#FB7185', c2: '#BE123C', juice: '#FBCFE8', name: '水润蜜桃', pts: 50,  img: 'assets/fr_peach.webp',       sc: 2.38 },
    { r: 55, c1: '#4D7C0F', c2: '#1A2E05', juice: '#BEF264', name: '奶油牛油果', pts: 75, img: 'assets/fr_avocado.webp',    sc: 2.34 },
    { r: 62, c1: '#DB2777', c2: '#831843', juice: '#F472B6', name: '红心火龙果', pts: 110, img: 'assets/fr_dragonfruit.webp', sc: 2.36 },
    { r: 70, c1: '#EF4444', c2: '#15803D', juice: '#FB7185', name: '沙瓤大西瓜', pts: 200, img: 'assets/fr_watermelon.webp',  sc: 2.28 },
  ];
  const fruitImgCache = new Map();
  function getFruitImg(src) {
    if (!src) return null;
    let rec = fruitImgCache.get(src);
    if (!rec) {
      rec = { img: new Image(), ok: false };
      rec.img.onload = () => { rec.ok = rec.img.naturalWidth > 0; };
      rec.img.src = src;
      fruitImgCache.set(src, rec);
    }
    return rec.ok ? rec.img : null;
  }
  function preloadFruitImgs() { FRUITS.forEach(f => getFruitImg(f.img)); }

  let mgBalls = [], mgSplashes = [], mgCurTier = 0, mgNextTier = 1, mgAimX = 195, mgDragging = false, mgDropCool = 0, mgScore = 0, mgDangerT = 0, mgState = 'play', mgRevived = false;

  function getMergeJar() {
    const ultra = H < 460;
    const compact = H < 580;
    const scoreY = getTopSafeY(ultra ? 50 : (compact ? 74 : 86));
    const scoreH = ultra ? 24 : (compact ? 30 : 36);
    const evoY = scoreY + scoreH + (ultra ? 3 : 4);
    const evoH = ultra ? 18 : (compact ? 22 : 28);
    const topY = evoY + evoH + (ultra ? 5 : 8);
    const botPad = ultra ? 78 : (compact ? 56 : 78);
    const dockTopRaw = (typeof GameGlobal !== 'undefined' && typeof GameGlobal.__PLAY_DOCK_TOP_LOCAL === 'number')
      ? GameGlobal.__PLAY_DOCK_TOP_LOCAL
      : ((typeof window !== 'undefined' && typeof window.__PLAY_DOCK_TOP_LOCAL === 'number') ? window.__PLAY_DOCK_TOP_LOCAL : 0);
    const wxDockTop = dockTopRaw > 180 ? (dockTopRaw - 12) : (H - botPad);
    const maxBotY = Math.min(H - botPad, wxDockTop);
    const availH = Math.max(132, maxBotY - topY);
    const jh = Math.min(availH, 420);
    const jw = Math.min(W - 30, ultra ? Math.max(240, Math.min(344, jh * 1.65)) : 344);
    const x = (W - jw) * 0.5;
    const y = Math.max(topY, maxBotY - jh);
    const fScale = Math.max(0.46, Math.min(1, jh / 360));
    const dangerGap = Math.round(44 * fScale);
    return { x, y, w: jw, h: jh, dangerY: y + dangerGap, fScale, scoreY, scoreH, evoY, evoH };
  }

  function mergeFruitR(tier, jar) {
    const sc = (jar && jar.fScale) || 1;
    return Math.round(FRUITS[tier].r * sc * 10) / 10;
  }

  function initMerge() {
    preloadFruitImgs();
    mgRevived = false;
    mgBalls = []; mgSplashes = []; mgCurTier = 0; mgNextTier = 0; mgAimX = W * 0.5;
    mgDragging = false; mgDropCool = 0; mgScore = 0; mgDangerT = 0; mgState = 'play';
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelStart) window.PopOverseasSDK.levelStart('challenge_merge', '1');
    host && host.refreshUI && host.refreshUI();
  }

  function spawnJuiceSplash(x, y, col, r) {
    mgSplashes.push({ kind: 'ring', x, y, r: r * 0.5, maxR: r * 2.1, col, life: 1.0 });
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2, spd = 55 + Math.random() * 140;
      mgSplashes.push({ kind: 'drop', x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 55, r: 2.6 + Math.random() * 4.4, col, life: 0.85 });
    }
  }

  function dropMergeFruit(x) {
    if (mgState !== 'play' || mgDropCool > 0) return;
    const jar = getMergeJar(), r = mergeFruitR(mgCurTier, jar);
    const cx = Math.max(jar.x + r + 5, Math.min(jar.x + jar.w - r - 5, x));
    mgBalls.push({ tier: mgCurTier, x: cx, y: jar.y + Math.max(14, r * 0.65), vx: (Math.random() - 0.5) * 14, vy: 65, r, rot: (Math.random() - 0.5) * 0.4, age: 0, squash: 0.22 });
    mgCurTier = mgNextTier; mgNextTier = Math.floor(Math.random() * 4); mgDropCool = 0.38;
    ASMR.pop(1.15, (cx / W) * 2 - 1, false);
  }

  function mergeHammerBooster() {
    if (mgBalls.length === 0) {
      host && host.toast && host.toast('果箱里还没有水果哦，先放几颗吧 🍉', 1600);
      return;
    }
    const toRemove = new Set([...mgBalls].sort((a, b) => a.tier - b.tier).slice(0, 3));
    toRemove.forEach(b => {
      spawnJuiceSplash(b.x, b.y, FRUITS[b.tier].juice, b.r);
      host && host.burst && host.burst(b.x, b.y, FRUITS[b.tier].c1, 14);
    });
    mgBalls = mgBalls.filter(b => !toRemove.has(b));
    if (mgState === 'lose') mgRevived = true;
    mgDangerT = 0; mgState = 'play'; ASMR.iceShatter(0);
    host && host.toast && host.toast('🔪 魔法果刀切开 3 颗鲜果，空间大释放！', 2000);
    host && host.refreshUI && host.refreshUI();
  }

  function updateMerge(dt) {
    if (mgDropCool > 0) mgDropCool = Math.max(0, mgDropCool - dt);
    for (let i = mgSplashes.length - 1; i >= 0; i--) {
      const s = mgSplashes[i];
      if (s.kind === 'ring') { s.r += (s.maxR - s.r) * Math.min(1, dt * 10); s.life -= dt * 2.8; }
      else { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 320 * dt; s.life -= dt * 1.65; }
      if (s.life <= 0) mgSplashes.splice(i, 1);
    }
    if (mgState !== 'play') return;
    const jar = getMergeJar(), sdt = dt / 3;
    for (let step = 0; step < 3; step++) {
      for (const b of mgBalls) {
        b.age += sdt; if (b.squash > 0) b.squash = Math.max(0, b.squash - sdt * 3.2);
        b.vy += 980 * sdt; b.x += b.vx * sdt; b.y += b.vy * sdt; b.vx *= 0.992;
        b.rot = (b.rot || 0) + (b.vx / Math.max(14, b.r)) * sdt * 0.85;
        if (b.x - b.r < jar.x + 4) { b.x = jar.x + 4 + b.r; b.vx = Math.abs(b.vx) * 0.35; }
        if (b.x + b.r > jar.x + jar.w - 4) { b.x = jar.x + jar.w - 4 - b.r; b.vx = -Math.abs(b.vx) * 0.35; }
        if (b.y + b.r > jar.y + jar.h - 4) { b.y = jar.y + jar.h - 4 - b.r; b.vy = Math.abs(b.vy) > 120 ? -b.vy * 0.24 : 0; b.vx *= 0.9; }
      }
      const toMerge = [];
      for (let i = 0; i < mgBalls.length; i++) {
        for (let j = i + 1; j < mgBalls.length; j++) {
          const a = mgBalls[i], b = mgBalls[j], dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 0.001, minD = a.r + b.r;
          if (dist < minD) {
            if (a.tier === b.tier && a.tier < FRUITS.length - 1 && !a._m && !b._m) { a._m = b._m = true; toMerge.push([a, b]); }
            else {
              const ov = (minD - dist) * 0.52, nx = dx / dist, ny = dy / dist;
              a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
              const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
              if (vn < 0) { const imp = -vn * 0.58; a.vx -= nx * imp; a.vy -= ny * imp; b.vx += nx * imp; b.vy += ny * imp; }
            }
          }
        }
      }
      if (toMerge.length > 0) {
        mgBalls = mgBalls.filter(b => !b._m);
        for (const [a, b] of toMerge) {
          const nt = a.tier + 1, nf = FRUITS[nt], nr = mergeFruitR(nt, jar), mx = (a.x + b.x) * 0.5, my = (a.y + b.y) * 0.5;
          mgBalls.push({ tier: nt, x: mx, y: my, vx: (a.vx + b.vx) * 0.25, vy: -82, r: nr, rot: 0, age: 0.4, squash: 0.36 });
          mgScore += nf.pts; ASMR.mergePop(nt, (mx / W) * 2 - 1);
          spawnJuiceSplash(mx, my, nf.juice, nr);
          host && host.burst && host.burst(mx, my, nf.c1, 14 + nt * 2);
          host && host.addScore && host.addScore(nf.pts, mx, my - nr, `✨ 合出${nf.name}!`, nf.c2);
          if (nt === FRUITS.length - 1) {
            ASMR.giftFanfare(0);
            if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelComplete) window.PopOverseasSDK.levelComplete('challenge_merge', 'watermelon', { puzzle: true, score: mgScore, achievement: true });
            const r = (typeof PopGrowth !== 'undefined' && PopGrowth.claimSurpriseCoins) ? PopGrowth.claimSurpriseCoins(30) : { granted: 0 };
            host && host.toast && host.toast(r.granted > 0 ? `🍉 合出沙瓤大西瓜！奖励 +${r.granted}💎！` : '🍉 合出沙瓤大西瓜！解压值暴涨 ✨', 2600);
          }
        }
        host && host.refreshUI && host.refreshUI();
      }
    }
    if (mgBalls.some(b => b.age > 1.4 && Math.abs(b.vy) < 95 && b.y - b.r < jar.dangerY)) {
      mgDangerT += dt;
      if (mgDangerT >= 2.5) {
        mgState = 'lose'; ASMR.bombCartoonBoom(0); host && host.shake && host.shake(5);
        if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelFail) window.PopOverseasSDK.levelFail('challenge_merge', '1', 'overflow', { puzzle: true, score: mgScore });
        host && host.toast && host.toast(
          isAdOn()
            ? '🍉 溢出警戒线啦！看广告切开 3 颗鲜果可续命'
            : '🍉 溢出警戒线啦！点下方「切开3果续命」继续玩',
          2400
        );
        host && host.refreshUI && host.refreshUI();
      }
    } else mgDangerT = Math.max(0, mgDangerT - dt * 1.5);
  }

  // =========================================================================
  // 统一生命周期与高质量 3D 渲染（按需懒初始化子模式，秒开且各玩法 100% 故障隔离！）
  // =========================================================================
  const chInited = new Set();
  function ensureModeReady(id) {
    if (chInited.has(id)) {
      if (id === 'bridge' && brPlatforms.length === 0) initBridge();
      else if (id === 'clean' && !clBaseCv) initClean(clIdx);
      return;
    }
    chInited.add(id);
    if (id === 'bridge') initBridge();
    else if (id === 'screw') buildScrewLevel(scLevel);
    else if (id === 'clean') initClean(clIdx);
    else if (id === 'sort') buildSortLevel(soLevel);
    else if (id === 'merge') initMerge();
  }
  function init(h) { host = h; getDuckImg(); }
  function setMode(sub) {
    const idx = MODES.findIndex(m => m.id === sub);
    if (idx >= 0) modeIdx = idx;
    const id = M().id;
    chInited.add(id);
    // 先刷新本玩法底栏高度（更新微信 GameGlobal.__PLAY_DOCK_TOP_LOCAL），确保后续关卡布局精准避让底栏！
    host && host.refreshUI && host.refreshUI();
    if (id === 'bridge') initBridge();
    else if (id === 'screw') buildScrewLevel(scLevel);
    else if (id === 'clean') initClean(clIdx);
    else if (id === 'sort') buildSortLevel(soLevel);
    else if (id === 'merge') initMerge();
    host && host.setHint && host.setHint(M().hint);
    host && host.refreshUI && host.refreshUI();
  }
  function resize(w, h) {
    if (w !== W || h !== H) {
      W = w; H = h;
      clFloorKey = '';
      mgAimX = W * 0.5;
      if (mgBalls.length > 0) {
        const jar = getMergeJar();
        for (const b of mgBalls) {
          b.r = mergeFruitR(b.tier, jar);
          b.x = Math.max(jar.x + b.r + 4, Math.min(jar.x + jar.w - b.r - 4, b.x));
          b.y = Math.min(jar.y + jar.h - b.r - 4, b.y);
        }
      }
      if (brPlatforms.length > 0) {
        if (brPhase !== 'dropHero' && brPhase !== 'lose') brHero.y = getBridgeGroundY();
        ensureBridgePlatforms();
      }
    }
    if (scBoards.length > 0) relayoutScrewEntities();
  }

  function onDown(x, y) {
    const id = M().id;
    ensureModeReady(id);
    if (id === 'bridge') {
      // 镜头平移刚结束前抢按也立刻贴合开伸，绝不吞操作；失败态轻点屏幕立即重开！
      if (brPhase === 'pan') { brCamX = brTargetCamX; brPhase = 'idle'; }
      if (brPhase === 'lose' && brLoseT >= 0.4) { initBridge(); return; }
      if (brPhase === 'idle') {
        const cur = brPlatforms[0];
        if (cur) brPole.x = cur.x + cur.w - 3;
        brPhase = 'grow'; brPole.len = 4; brPole.ang = 0; brLastTickLen = 0; brGrowT = 0;
      }
    } else if (id === 'screw') clickScrew(x, y);
    else if (id === 'clean') { clDown = true; clPrevPtr = { x, y }; scrubCleanAt(x, y); }
    else if (id === 'sort') tapSortJar(x, y);
    else if (id === 'merge') { mgDragging = true; mgAimX = x; }
  }
  function onMove(x, y) {
    const id = M().id;
    if (id === 'clean' && clDown) scrubCleanAt(x, y);
    else if (id === 'merge' && mgDragging) mgAimX = x;
  }
  function onUp() {
    const id = M().id;
    if (id === 'bridge' && brPhase === 'grow') {
      // 首关放宽鼠标单击容错（<170ms 且 <34px 不判坠崖并提示按住不放）；通关后保留 <45ms 防误触
      const minGrowT = brScore === 0 ? 0.17 : 0.045;
      const minLen = brScore === 0 ? 34 : 10;
      if (brPole.len < minLen && brGrowT < minGrowT) {
        brPole.len = 0; brPole.ang = 0; brPhase = 'idle';
        if (brScore === 0) {
          brTapTipT = 2.6;
          try { ASMR.ratchetTick(0, 0); } catch (_) {}
          host && host.toast && host.toast('👆 按住不放伸长桥杆，松手再放桥！', 1800);
        }
      } else {
        brPhase = 'fallPole';
      }
    }
    else if (id === 'clean') { clDown = false; clPrevPtr = null; }
    else if (id === 'merge' && mgDragging) { mgDragging = false; dropMergeFruit(mgAimX); }
  }

  function update(dt) {
    const id = M().id;
    ensureModeReady(id);
    if (id === 'bridge') updateBridge(dt);
    else if (id === 'screw') {
      scDuckT += dt;
      for (const b of scBoards) {
        if (b.falling && !b.gone) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 920 * dt; b.rot += b.vr * dt; if (b.y > H + 180) b.gone = true; }
      }
      let landed = false;
      for (let i = scFlying.length - 1; i >= 0; i--) {
        const f = scFlying[i]; f.t += dt * 4.5;
        if (f.t >= 1) { scFlying.splice(i, 1); landed = true; }
        else { const e = 1 - Math.pow(1 - f.t, 3); f.x = f.sx + (f.tx - f.sx) * e; f.y = f.sy + (f.ty - f.sy) * e - Math.sin(f.t * Math.PI) * 38; }
      }
      if (landed) refillBoxAndDrainWait();
    } else if (id === 'clean') {
      if (clState === 'play' && clStarted) {
        clTime = Math.max(0, clTime - dt);
        if (clTime <= 0) {
          clState = 'lose'; ASMR.bombCartoonBoom(0);
          if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelFail) window.PopOverseasSDK.levelFail('challenge_clean', String(clIdx + 1), 'timeout', { puzzle: true, score: clPct });
          host && host.toast && host.toast(
            isAdOn()
              ? '⏰ 时间到啦！看广告开涡轮喷头 +20s 续关！'
              : '⏰ 时间到啦！点下方「涡轮大喷头+20s」继续冲关！',
            2400
          );
          host && host.refreshUI && host.refreshUI();
        }
      }
      for (let i = clSparkles.length - 1; i >= 0; i--) {
        const p = clSparkles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; p.life -= dt * 1.4;
        if (p.life <= 0) clSparkles.splice(i, 1);
      }
    } else if (id === 'sort') {
      for (let i = soFlying.length - 1; i >= 0; i--) {
        const f = soFlying[i];
        f.t += dt * 3.8;
        if (f.t >= 1) {
          const j = soJars[f.dstIdx];
          if (j && j.items[f.dstSlot]) { j.items[f.dstSlot].flying = false; j.items[f.dstSlot].squash = 1.0; }
          soFlying.splice(i, 1);
        }
      }
      for (const j of soJars) {
        for (const it of j.items) { if (it.squash > 0) it.squash = Math.max(0, it.squash - dt * 5.2); }
      }
    } else if (id === 'merge') updateMerge(dt);
  }

  function drawScrewHead(ctx, x, y, r, col, blocked, frozen) {
    ctx.save(); ctx.translate(x, y);
    if (blocked) ctx.globalAlpha = 0.48;
    // 金属 3D 球面高光螺丝头
    ctx.shadowColor = 'rgba(15,23,42,0.35)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
    const rg = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
    rg.addColorStop(0, col.hi); rg.addColorStop(0.55, col.fill); rg.addColorStop(1, col.rim);
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.strokeStyle = col.rim; ctx.lineWidth = 1.6; ctx.stroke();
    // 立体十字槽（暗底+亮边）
    ctx.strokeStyle = 'rgba(0,0,0,0.32)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r * 0.46, 0.8); ctx.lineTo(r * 0.46, 0.8); ctx.moveTo(0.8, -r * 0.46); ctx.lineTo(0.8, r * 0.46); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(-r * 0.46, 0); ctx.lineTo(r * 0.46, 0); ctx.moveTo(0, -r * 0.46); ctx.lineTo(0, r * 0.46); ctx.stroke();
    if (frozen) {
      const ig = ctx.createLinearGradient(-r, -r, r, r);
      ig.addColorStop(0, 'rgba(224,242,254,0.85)'); ig.addColorStop(1, 'rgba(56,189,248,0.65)');
      ctx.fillStyle = ig; ctx.beginPath(); ctx.roundRect(-r - 2, -r - 2, (r + 2) * 2, (r + 2) * 2, 7); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.8; ctx.stroke();
    }
    ctx.restore();
  }

  function drawScrew(ctx) {
    const bg = ctx.createLinearGradient(0, -24, 0, H + 80);
    bg.addColorStop(0, '#FFF8EE'); bg.addColorStop(1, '#EFE0CC');
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);
    if (scBoards.length > 0) relayoutScrewEntities();
    const L = getScrewLayout();
    const scLbl = `第 ${scLevel}/6 关 · 剩余工具箱 ${scBoxQueue.length + scBoxes.filter(Boolean).length} 个`;
    ctx.font = 'bold 11.5px sans-serif';
    const scLblW = ctx.measureText(scLbl).width + 22;
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.strokeStyle = 'rgba(217,119,6,0.28)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(L.lblX - scLblW * 0.5, L.lblY - 11, scLblW, 22, 11); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#92400E';
    ctx.fillText(scLbl, L.lblX, L.lblY + 0.5);

    // 3D 质感工具箱
    for (let i = 0; i < 2; i++) {
      const bp = getScrewBoxPos(i), bx = scBoxes[i];
      if (!bx) {
        ctx.fillStyle = 'rgba(180,160,140,0.22)'; ctx.beginPath(); ctx.roundRect(bp.x, bp.y, bp.w, bp.h, 14); ctx.fill();
        ctx.fillStyle = '#9C8A80'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('已清空 ✓', bp.x + bp.w * 0.5, bp.y + bp.h * 0.5);
        continue;
      }
      const c = SCREW_COLS[bx.colIdx];
      const bgBox = ctx.createLinearGradient(bp.x, bp.y, bp.x, bp.y + bp.h);
      bgBox.addColorStop(0, c.hi); bgBox.addColorStop(0.28, c.fill); bgBox.addColorStop(1, c.rim);
      ctx.fillStyle = bgBox; ctx.beginPath(); ctx.roundRect(bp.x, bp.y, bp.w, bp.h, 14); ctx.fill();
      ctx.strokeStyle = c.rim; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = c.rim; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(bp.x + bp.w * 0.34, bp.y - 7, bp.w * 0.32, 9, 4); ctx.stroke();
      const holeStep = (bp.w - 46) / 2;
      for (let s = 0; s < 3; s++) {
        const hx = bp.x + 23 + s * holeStep, hy = bp.y + bp.h * 0.56;
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.arc(hx, hy, L.isLand ? 10 : 11.5, 0, Math.PI * 2); ctx.fill();
        if (s < bx.filled) drawScrewHead(ctx, hx, hy, L.isLand ? 8.8 : 10, c, false, false);
      }
    }

    // 暂存槽（PC 宽屏限宽居中，手机横屏右栏紧凑居中）
    ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.beginPath(); ctx.roundRect(L.trayX, L.trayY, L.trayW, L.trayH, L.trayH * 0.5); ctx.fill();
    ctx.strokeStyle = scWait.length >= scWaitMax - 1 ? '#EF4444' : '#DECBB6'; ctx.lineWidth = 1.6; ctx.stroke();
    for (let i = 0; i < scWaitMax; i++) {
      const wp = getWaitHolePos(i);
      const hr = L.isLand ? 11.5 : 13;
      ctx.fillStyle = '#E5D5C3'; ctx.beginPath(); ctx.arc(wp.x, wp.y, hr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#C5B099'; ctx.lineWidth = 1.4; ctx.stroke();
      if (scWait[i]) drawScrewHead(ctx, wp.x, wp.y, hr - 2, SCREW_COLS[scWait[i].colIdx], false, false);
    }

    // 被困在立体亚克力锁板后的真实 3D 棚拍小鸭（横屏与竖屏统一压在透明锁板正后方！）
    const dcx = L.duckX, dcy = L.duckY, dHalf = L.duckSz * 0.5;
    const hop = scState === 'win' ? -Math.abs(Math.sin(scDuckT * 8)) * (L.isLand ? 16 : 28) : Math.sin(scDuckT * 3) * 3;
    ctx.save(); ctx.translate(dcx, dcy + hop);
    const dIm = getDuckImg();
    if (dIm) { ctx.drawImage(dIm, -dHalf, -dHalf, L.duckSz, L.duckSz); }
    else { ctx.fillStyle = '#FDE047'; ctx.beginPath(); ctx.arc(0, 6, dHalf * 0.8, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();

    // 立体磨砂厚亚克力挡板（3D 厚度底边 + 玻璃光泽高光 + 阴影，真实覆盖并困住小鸭！）
    for (let bi = 0; bi < scBoards.length; bi++) {
      const b = scBoards[bi]; if (b.gone) continue;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
      // 立体厚度底边
      ctx.fillStyle = b.stroke;
      ctx.beginPath(); ctx.roundRect(-b.w * 0.5, -b.h * 0.5 + 5, b.w, b.h, 14); ctx.fill();
      // 主磨砂透亮板面
      ctx.shadowColor = 'rgba(15, 23, 42, 0.22)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
      const bgB = ctx.createLinearGradient(-b.w * 0.5, -b.h * 0.5, b.w * 0.5, b.h * 0.5);
      bgB.addColorStop(0, b.rimHi); bgB.addColorStop(0.35, b.fill); bgB.addColorStop(1, b.fill);
      ctx.fillStyle = bgB;
      ctx.beginPath(); ctx.roundRect(-b.w * 0.5, -b.h * 0.5, b.w, b.h, 14); ctx.fill();
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.beginPath(); ctx.roundRect(-b.w * 0.44, -b.h * 0.40, b.w * 0.88, b.h * 0.20, 6); ctx.fill();
      ctx.restore();
      for (const s of scScrews) { if (s.boardId === b.id && !s.removed) drawScrewHead(ctx, s.x, s.y, 13.5, SCREW_COLS[s.colIdx], isScrewBlocked(s), s.frozen); }
    }
    for (const f of scFlying) drawScrewHead(ctx, f.x, f.y, 13, SCREW_COLS[f.colIdx], false, false);

    // 小鸭求救/获救气泡绘于挡板上层顶端，既保留小鸭被挡板困住的层次感，又绝不被挡板或顶栏遮挡！
    const speech = scState === 'win' ? '嘎嘎！得救啦~ 🎉' : (scState === 'lose' ? '救命孔满啦! 😭' : '救救我嘎! 🥺');
    const boardTopEdge = L.boardCy - Math.round(98 * (L.scScale || 1));
    const spAbsY = scState === 'win'
      ? Math.max(L.bubbleMinY, dcy + hop - dHalf - 16)
      : Math.max(L.bubbleMinY, boardTopEdge - 14);
    ctx.save();
    ctx.font = 'bold 10.5px sans-serif';
    const spW = Math.min(Math.round(W * 0.46), Math.max(104, Math.ceil(ctx.measureText(speech).width) + 22));
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.beginPath(); ctx.roundRect(dcx - spW * 0.5, spAbsY - 11, spW, 22, 11); ctx.fill();
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 1.5; ctx.stroke();
    // 气泡小尖角指向被困在挡板后的小鸭
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.beginPath(); ctx.moveTo(dcx - 5, spAbsY + 10); ctx.lineTo(dcx + 5, spAbsY + 10); ctx.lineTo(dcx, spAbsY + 16); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(dcx - 5, spAbsY + 10.5); ctx.lineTo(dcx, spAbsY + 16); ctx.lineTo(dcx + 5, spAbsY + 10.5); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#B45309'; ctx.fillText(speech, dcx, spAbsY);
    ctx.restore();
  }

  function drawClean(ctx) {
    if (!clBaseCv) initClean(clIdx);
    const it = CLEAN_ITEMS[clIdx];
    // 1. 写实清洗工坊瓷砖湿地台面（上延刘海下延底栏，0 留白断层！）
    const fl = getCleanFloorTex();
    ctx.drawImage(fl, 0, -CL_PAD_TOP, W, H + CL_PAD_TOP + CL_PAD_BOT);
    const barW = Math.min(W - 64, 460), bx = (W - barW) * 0.5, by = getTopSafeY(H < 460 ? 44 : 92), barH = H < 460 ? 34 : 40;
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.roundRect(bx, by, barW, barH, 14); ctx.fill();
    ctx.strokeStyle = clState === 'win' ? '#6EE7B7' : '#BAE6FD'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const stepLabel = clState === 'win'
      ? `✨ ${it.name} · 100% 焕然一新`
      : (clStep === 0 ? `① 刮泥 ${clPct}% · ${it.name}` : (clStep === 1 ? `② 涂泡 ${clPct}% · ${it.name}` : `③ 冲水 ${clPct}% · ${it.name}`));
    ctx.fillStyle = clState === 'win' ? '#059669' : (clStep === 0 ? '#B45309' : '#0369A1');
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(stepLabel, bx + 12, by + (H < 460 ? 11 : 13), barW - 84);
    ctx.textAlign = 'right'; ctx.fillStyle = clTime < 10 ? '#EF4444' : '#0284C7';
    ctx.fillText(`⏱ ${Math.ceil(clTime)}s${clTurbo ? ' ⚡涡轮' : ''}`, bx + barW - 12, by + (H < 460 ? 11 : 13));
    // 三段式步骤进度条（① 刮泥 → ② 泡沫 → ③ 高压冲水，每步跑满 100% 自动亮绿解锁下一步！）
    const segGap = 6, segTotW = barW - 24, segW = (segTotW - segGap * 2) / 3;
    const segY = by + (H < 460 ? 22 : 25);
    const segCols = ['#F59E0B', '#38BDF8', '#0EA5E9'];
    for (let si = 0; si < 3; si++) {
      const sx0 = bx + 12 + si * (segW + segGap);
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath(); ctx.roundRect(sx0, segY, segW, 7, 3.5); ctx.fill();
      const fillFrac = (clState === 'win' || si < clStep) ? 1 : (si === clStep ? (clPct / 100) : 0);
      if (fillFrac > 0) {
        ctx.fillStyle = (clState === 'win' || si < clStep) ? '#10B981' : segCols[si];
        ctx.beginPath(); ctx.roundRect(sx0, segY, Math.max(6, segW * fillFrac), 7, 3.5); ctx.fill();
      }
    }

    const box = getCleanBox(), cx = box.x + box.sz * 0.5, cy = box.y + box.sz * 0.5, R = box.sz * 0.45;
    // 2. 匹配各物件真实底部的柔和接地投影（避免上半身背后出现圆形暗盘！）
    ctx.save();
    if (it.style === 'sneaker' || it.style === 'camera') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.beginPath(); ctx.ellipse(cx, cy + box.sz * 0.27, box.sz * 0.43, 14, 0, 0, Math.PI * 2); ctx.fill();
    } else if (it.style === 'kettle' || it.style === 'trophy' || it.style === 'crown') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.beginPath(); ctx.ellipse(cx, cy + box.sz * 0.34, box.sz * 0.30, 12, 0, 0, Math.PI * 2); ctx.fill();
    } else if (it.style === 'rug') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.15)';
      ctx.beginPath(); ctx.roundRect(cx - box.sz * 0.39 + 4, cy - box.sz * 0.37 + 9, box.sz * 0.78, box.sz * 0.74, 26); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.15)';
      ctx.beginPath(); ctx.ellipse(cx, cy + box.sz * 0.37, box.sz * 0.32, 16, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 3. 合成 4 层高清写实离屏画布（全 4 款物件均采用真实立体轮廓，彻底告别圆形白框贴纸！）
    if (!clBaseCv) buildCleanTextures(it);
    ctx.drawImage(clBaseCv, box.x, box.y, box.sz, box.sz);
    if (clStainCv) ctx.drawImage(clStainCv, box.x, box.y, box.sz, box.sz);
    if (clMudCv) ctx.drawImage(clMudCv, box.x, box.y, box.sz, box.sz);
    if (clFoamCv && clHasFoam) ctx.drawImage(clFoamCv, box.x, box.y, box.sz, box.sz);

    // 洗净达成 100% 时叠加柔和星芒洁净闪烁高光！
    if (clState === 'win') {
      const tm = performance.now() / 420;
      const pts = [[-0.28, -0.22], [0.24, -0.26], [0.02, 0.04], [-0.22, 0.22], [0.28, 0.16]];
      pts.forEach(([ox, oy], idx) => {
        const a = Math.pow(0.5 + 0.5 * Math.sin(tm * 2.2 + idx * 1.4), 2);
        const sx = cx + ox * box.sz, sy = cy + oy * box.sz, s = 7 + a * 9;
        ctx.save(); ctx.globalAlpha = 0.45 + 0.55 * a; ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(sx, sy - s); ctx.lineTo(sx + s * 0.24, sy - s * 0.24); ctx.lineTo(sx + s, sy);
        ctx.lineTo(sx + s * 0.24, sy + s * 0.24); ctx.lineTo(sx, sy + s); ctx.lineTo(sx - s * 0.24, sy + s * 0.24);
        ctx.lineTo(sx - s, sy); ctx.lineTo(sx - s * 0.24, sy - s * 0.24); ctx.closePath(); ctx.fill();
        ctx.restore();
      });
    }

    // 4. 跟随手指的立体 3D 专业清洁工具（严格匹配当前步骤：刮泥器 / 艺术虹彩泡沫刷 / 高压水枪！）
    if (clDown && clState === 'play') {
      ctx.save(); ctx.translate(clPtr.x, clPtr.y);
      if (clTurbo) ctx.scale(1.22, 1.22);
      if (clTool === 'rinse') {
        // 扇形高压水雾射流
        const jg = ctx.createLinearGradient(52, -52, 0, 0);
        jg.addColorStop(0, 'rgba(255,255,255,0.95)'); jg.addColorStop(0.5, 'rgba(125,211,252,0.82)'); jg.addColorStop(1, 'rgba(186,230,253,0.18)');
        ctx.fillStyle = jg;
        ctx.beginPath(); ctx.moveTo(48, -48); ctx.lineTo(-14, -4); ctx.lineTo(4, 14); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(46, -46); ctx.lineTo(80, -80); ctx.stroke();
        ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(44, -44); ctx.lineTo(52, -52); ctx.stroke();
      } else if (clTool === 'scrape') {
        // 宽口金属刮水/刮泥铲
        ctx.rotate(-0.52);
        const bgS = ctx.createLinearGradient(-24, -8, 24, 8);
        bgS.addColorStop(0, '#E2E8F0'); bgS.addColorStop(0.5, '#FFFFFF'); bgS.addColorStop(1, '#94A3B8');
        ctx.fillStyle = bgS; ctx.beginPath(); ctx.roundRect(-24, -8, 48, 16, 4); ctx.fill();
        ctx.fillStyle = '#334155'; ctx.fillRect(-24, 4, 48, 4);
        ctx.fillStyle = '#F97316'; ctx.beginPath(); ctx.roundRect(-7, -38, 14, 32, 6); ctx.fill();
      } else {
        // 柔软毛刷 + 蓬松错落的立体虹彩白泡沫团
        ctx.fillStyle = '#0EA5E9'; ctx.beginPath(); ctx.roundRect(-22, -16, 44, 18, 9); ctx.fill();
        ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.roundRect(-18, -13, 36, 5, 2.5); ctx.fill();
        [[-15, 5, 9], [-4, 10, 12], [9, 8, 10.5], [18, 4, 7.5], [1, 3, 9.5]].forEach(([ox, oy, or]) => {
          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          ctx.beginPath(); ctx.arc(ox, oy, or, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(125,211,252,0.58)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(ox, oy, or, 0, Math.PI * 2); ctx.stroke();
        });
      }
      ctx.restore();
    }
    for (const p of clSparkles) {
      const a = Math.max(0, Math.min(1, p.life));
      if (p.isBubble) {
        ctx.save();
        ctx.globalAlpha = a * 0.54; ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = a * 0.85;
        ctx.strokeStyle = p.tint === 0 ? '#7DD3FC' : (p.tint === 1 ? '#C4B5FD' : '#F9A8D4');
        ctx.lineWidth = 1.15;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(p.x - p.r * 0.32, p.y - p.r * 0.34, Math.max(1.2, p.r * 0.24), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
  }

  // 绘制 7 款逼真手作 3D 造型糖果（草莓软糖心 / 柠檬螺旋硬糖 / 青苹金平星 / 海盐扭结糖 / 葡萄小熊软糖 / 蜜橙果冻片 / 樱花棉花糖 + 金箔盲盒糖！）
  function drawArtisanCandy(ctx, x, y, r, colIdx, hidden, squash = 0, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    if (squash > 0) ctx.scale(1 + squash * 0.24, 1 - squash * 0.20);

    // 底部柔和落地接触影
    ctx.fillStyle = 'rgba(74, 34, 52, 0.20)';
    ctx.beginPath(); ctx.ellipse(0, r * 0.84, r * 0.82, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();

    if (hidden) {
      // 鎏金铝箔扭结盲盒糖（取代枯燥灰圆球！）
      const wr = r * 0.96;
      const fg = ctx.createLinearGradient(-wr * 1.45, -wr * 0.6, wr * 1.45, wr * 0.6);
      fg.addColorStop(0, '#B45309'); fg.addColorStop(0.28, '#FEF08A'); fg.addColorStop(0.52, '#D97706'); fg.addColorStop(0.78, '#FEF9C3'); fg.addColorStop(1, '#92400E');
      ctx.fillStyle = fg;
      // 两侧扭结糖纸尾巴
      ctx.beginPath(); ctx.moveTo(-wr * 0.72, 0); ctx.lineTo(-wr * 1.42, -wr * 0.54); ctx.lineTo(-wr * 1.24, 0); ctx.lineTo(-wr * 1.42, wr * 0.54); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(wr * 0.72, 0); ctx.lineTo(wr * 1.42, -wr * 0.54); ctx.lineTo(wr * 1.24, 0); ctx.lineTo(wr * 1.42, wr * 0.54); ctx.closePath(); ctx.fill();
      // 枕形金箔糖体
      ctx.beginPath(); ctx.roundRect(-wr * 0.96, -wr * 0.76, wr * 1.92, wr * 1.52, wr * 0.58); ctx.fill();
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
      // 金属反光折痕 + 红色问号印章
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      ctx.beginPath(); ctx.ellipse(-wr * 0.28, -wr * 0.36, wr * 0.42, wr * 0.16, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#78350F'; ctx.font = `bold ${Math.round(r * 0.95)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 1);
      ctx.restore();
      return;
    }

    const c = SORT_COLS[colIdx % SORT_COLS.length];
    const k = c.kind;
    if (k === 'heart') {
      // 0. 🍓 晶莹草莓夹心软糖心（半透果冻红 + 细砂糖晶粒 + 镜面果冻高光）
      const s = r * 1.05;
      const g = ctx.createRadialGradient(-s * 0.32, -s * 0.36, s * 0.1, 0, 0, s * 1.15);
      g.addColorStop(0, c.hi); g.addColorStop(0.28, c.mid); g.addColorStop(0.75, c.fill); g.addColorStop(1, c.deep);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.88);
      ctx.bezierCurveTo(-s * 1.22, s * 0.18, -s * 1.14, -s * 0.96, 0, -s * 0.34);
      ctx.bezierCurveTo(s * 1.14, -s * 0.96, s * 1.22, s * 0.18, 0, s * 0.88);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = c.deep; ctx.lineWidth = 1.1; ctx.stroke();
      // 晶莹反光月牙 + 细微白砂糖粒
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.ellipse(-s * 0.38, -s * 0.34, s * 0.24, s * 0.12, -0.55, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,245,247,0.72)';
      [[-0.3, 0.1], [0.28, -0.18], [0.16, 0.34], [-0.08, -0.02]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(dx * s, dy * s, 1.1, 0, Math.PI * 2); ctx.fill(); });
    } else if (k === 'swirl') {
      // 1. 🍋 柠檬蜂蜜螺旋硬糖（椭圆玻璃质感 + 奶白/金黄双色旋纹！）
      const rx = r * 1.12, ry = r * 0.84;
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
      const g = ctx.createRadialGradient(-rx * 0.3, -ry * 0.3, 2, 0, 0, rx * 1.1);
      g.addColorStop(0, '#FFFBEB'); g.addColorStop(0.45, c.mid); g.addColorStop(1, c.deep);
      ctx.fillStyle = g; ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
      // 经典法式硬糖斜向白色糖丝条纹
      ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 3.2;
      for (let ox = -rx; ox <= rx; ox += 7.5) {
        ctx.beginPath(); ctx.moveTo(ox - 5, -ry); ctx.quadraticCurveTo(ox + 3, 0, ox - 2, ry); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = c.deep; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(-rx * 0.32, -ry * 0.38, rx * 0.34, ry * 0.15, -0.22, 0, Math.PI * 2); ctx.fill();
    } else if (k === 'star') {
      // 2. 🍏 青苹果金平糖星星（6 棱饱满圆润星糖 + 冰晶磨砂棱面！）
      const spikes = 6, ro = r * 1.08, ri = r * 0.62;
      const g = ctx.createRadialGradient(-r * 0.28, -r * 0.28, 2, 0, 0, ro);
      g.addColorStop(0, c.hi); g.addColorStop(0.4, c.mid); g.addColorStop(0.85, c.fill); g.addColorStop(1, c.deep);
      ctx.fillStyle = g;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i * Math.PI) / spikes - Math.PI * 0.5;
        const rr = i % 2 === 0 ? ro : ri;
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = c.deep; ctx.lineWidth = 1.1; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.22, r * 0.24, 0, Math.PI * 2); ctx.fill();
    } else if (k === 'bonbon') {
      // 3. 🍬 海盐苏打扭结糖果（两侧半透明玻璃纸扭结翅膀 + 晶亮枕形蓝糖心！）
      const wr = r * 0.92;
      ctx.fillStyle = 'rgba(125, 211, 252, 0.72)';
      ctx.strokeStyle = '#0284C7'; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.moveTo(-wr * 0.72, 0); ctx.lineTo(-wr * 1.46, -wr * 0.56); ctx.lineTo(-wr * 1.28, 0); ctx.lineTo(-wr * 1.46, wr * 0.56); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wr * 0.72, 0); ctx.lineTo(wr * 1.46, -wr * 0.56); ctx.lineTo(wr * 1.28, 0); ctx.lineTo(wr * 1.46, wr * 0.56); ctx.closePath(); ctx.fill(); ctx.stroke();
      const g = ctx.createRadialGradient(-wr * 0.25, -wr * 0.28, 2, 0, 0, wr * 1.05);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.32, c.mid); g.addColorStop(0.78, c.fill); g.addColorStop(1, c.deep);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(-wr * 0.92, -wr * 0.72, wr * 1.84, wr * 1.44, wr * 0.56); ctx.fill();
      ctx.strokeStyle = c.deep; ctx.lineWidth = 1.1; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.beginPath(); ctx.ellipse(-wr * 0.26, -wr * 0.34, wr * 0.36, wr * 0.14, -0.2, 0, Math.PI * 2); ctx.fill();
    } else if (k === 'bear') {
      // 4. 🍇 葡萄晶莹小熊软糖（立体小熊圆耳 + 半透果冻质感 + 奶萌圆脸！）
      const br = r * 0.86;
      const drawBlob = (ox, oy, rad) => {
        const g = ctx.createRadialGradient(ox - rad * 0.3, oy - rad * 0.3, 1, ox, oy, rad);
        g.addColorStop(0, c.hi); g.addColorStop(0.38, c.mid); g.addColorStop(0.82, c.fill); g.addColorStop(1, c.deep);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, rad, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = c.deep; ctx.lineWidth = 0.9; ctx.stroke();
      };
      drawBlob(-br * 0.68, -br * 0.66, br * 0.42);
      drawBlob(br * 0.68, -br * 0.66, br * 0.42);
      drawBlob(0, br * 0.08, br * 0.96);
      // 晶莹反光 + 立体软糖小鼻头
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-br * 0.35, -br * 0.25, br * 0.26, br * 0.13, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(0, br * 0.26, br * 0.34, br * 0.24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c.deep; ctx.beginPath(); ctx.arc(-br * 0.3, -br * 0.04, 1.6, 0, Math.PI * 2); ctx.arc(br * 0.3, -br * 0.04, 1.6, 0, Math.PI * 2); ctx.ellipse(0, br * 0.18, 2.2, 1.4, 0, 0, Math.PI * 2); ctx.fill();
    } else if (k === 'slice') {
      // 5. 🍊 蜜橙维 C 半月果冻糖片（晶莹橘瓣 + 奶白柑橘外皮 + 细糖霜！）
      const sr = r * 1.12;
      ctx.fillStyle = '#EA580C';
      ctx.beginPath(); ctx.arc(0, -sr * 0.26, sr, 0, Math.PI); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFF7ED';
      ctx.beginPath(); ctx.arc(0, -sr * 0.26, sr * 0.86, 0, Math.PI); ctx.closePath(); ctx.fill();
      const og = ctx.createRadialGradient(0, -sr * 0.2, 2, 0, -sr * 0.2, sr * 0.78);
      og.addColorStop(0, '#FEF08A'); og.addColorStop(0.55, '#FB923C'); og.addColorStop(1, '#EA580C');
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(0, -sr * 0.26, sr * 0.75, 0, Math.PI); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,247,237,0.85)'; ctx.lineWidth = 1.4;
      for (let i = 1; i <= 4; i++) {
        const a = (i / 5) * Math.PI;
        ctx.beginPath(); ctx.moveTo(0, -sr * 0.26); ctx.lineTo(Math.cos(a) * sr * 0.76, -sr * 0.26 + Math.sin(a) * sr * 0.76); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-sr * 0.28, sr * 0.1, sr * 0.26, sr * 0.1, 0.25, 0, Math.PI * 2); ctx.fill();
    } else {
      // 6. 🌸 樱花扭卷棉花糖（蓬松粉白双色螺旋软枕！）
      const mx = r * 1.06, my = r * 0.76;
      ctx.save();
      ctx.beginPath(); ctx.roundRect(-mx, -my, mx * 2, my * 2, my * 0.85); ctx.clip();
      const mg = ctx.createLinearGradient(-mx, -my, mx, my);
      mg.addColorStop(0, '#FFF1F7'); mg.addColorStop(0.4, c.mid); mg.addColorStop(0.85, c.fill); mg.addColorStop(1, c.deep);
      ctx.fillStyle = mg; ctx.fillRect(-mx, -my, mx * 2, my * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.82)'; ctx.lineWidth = 4.5;
      for (let ox = -mx + 2; ox <= mx; ox += 11) {
        ctx.beginPath(); ctx.moveTo(ox - 6, -my); ctx.bezierCurveTo(ox + 6, -my * 0.2, ox - 4, my * 0.3, ox + 4, my); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(157, 23, 77, 0.35)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.roundRect(-mx, -my, mx * 2, my * 2, my * 0.85); ctx.stroke();
    }
    ctx.restore();
  }

  function drawSort(ctx) {
    const now = performance.now() / 1000;
    // 1. 温暖法式甜品糖果屋壁纸（柔粉奶油竖条纹 + 暖阳柔光散景，上下全屏无缝延伸！）
    const bg = ctx.createLinearGradient(0, -24, 0, H + 80);
    bg.addColorStop(0, '#FFF6F9'); bg.addColorStop(0.52, '#FCEBF2'); bg.addColorStop(1, '#F7DCE8');
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    for (let sx = 0; sx < W; sx += 34) ctx.fillRect(sx, -120, 17, H + 300);
    // 柔光氛围光斑
    [[W * 0.18, 160, 72], [W * 0.84, 210, 86], [W * 0.5, 420, 110]].forEach(([bx, by, br]) => {
      const bok = ctx.createRadialGradient(bx, by, 4, bx, by, br);
      bok.addColorStop(0, 'rgba(255, 250, 235, 0.55)'); bok.addColorStop(1, 'rgba(255, 250, 235, 0)');
      ctx.fillStyle = bok; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    });

    // 顶部法式奶油糖果招牌胶囊（动态适配中英文宽度）
    const soHudMsg = `🍬 第 ${soLevel}/6 关 · 已走 ${soMoves} 步${soLevel >= 3 ? ' · 含金箔盲盒糖' : ''}`;
    ctx.font = 'bold 12px sans-serif';
    const soHudW = Math.min(W - 20, Math.max(230, ctx.measureText(soHudMsg).width + 30));
    const soHudY = getTopSafeY(H < 460 ? 44 : 86);
    const soHudH = H < 460 ? 28 : 32;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
    ctx.beginPath(); ctx.roundRect(W * 0.5 - soHudW * 0.5, soHudY, soHudW, soHudH, soHudH * 0.5); ctx.fill();
    ctx.strokeStyle = '#F9A8D4'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#9D174D';
    ctx.fillText(soHudMsg, W * 0.5, soHudY + soHudH * 0.5, soHudW - 18);

    const rects = getSortJarRects();

    // 2. 立体蜜蜡原木展示架（按本排罐子总宽居中自适应，宽屏不再拉成超长细条！）
    const rowGroups = new Map();
    for (const r of rects) {
      const sy = r.y + r.h;
      const g = rowGroups.get(sy) || { minX: r.x, maxX: r.x + r.w };
      g.minX = Math.min(g.minX, r.x); g.maxX = Math.max(g.maxX, r.x + r.w);
      rowGroups.set(sy, g);
    }
    for (const [sy, g] of rowGroups.entries()) {
      const plankX = Math.max(12, g.minX - 24);
      const plankW = Math.min(W - 24, (g.maxX - g.minX) + 48);
      // 架子下方投墙柔影
      const sh = ctx.createLinearGradient(0, sy + 12, 0, sy + 30);
      sh.addColorStop(0, 'rgba(120, 53, 15, 0.22)'); sh.addColorStop(1, 'rgba(120, 53, 15, 0)');
      ctx.fillStyle = sh; ctx.fillRect(plankX + 4, sy + 12, plankW - 8, 18);
      // 木架顶面台板
      const topG = ctx.createLinearGradient(0, sy - 6, 0, sy + 4);
      topG.addColorStop(0, '#FDE6C4'); topG.addColorStop(1, '#E5B984');
      ctx.fillStyle = topG;
      ctx.beginPath(); ctx.roundRect(plankX + 2, sy - 5, plankW - 4, 10, 4); ctx.fill();
      // 木架立体前立面
      const frontG = ctx.createLinearGradient(0, sy + 4, 0, sy + 15);
      frontG.addColorStop(0, '#C88D55'); frontG.addColorStop(1, '#9A6332');
      ctx.fillStyle = frontG;
      ctx.beginPath(); ctx.roundRect(plankX, sy + 3, plankW, 12, [2, 2, 6, 6]); ctx.fill();
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.25)'; ctx.lineWidth = 1; ctx.stroke();
    }

    // 3. 写实 3D 高硼硅圆肩玻璃糖果罐 + 立体手作糖果 + 软木塞丝带蝴蝶结！
    const candyR = Math.min(rects[0] ? rects[0].w * 0.30 : 15, rects[0] ? (rects[0].h - 30) / 8.2 : 15.5, 15.5);
    for (const r of rects) {
      const jar = soJars[r.idx], isSel = soSelected === r.idx;
      const liftY = isSel ? -12 : 0;

      // 罐底落在木架上的椭圆柔影
      ctx.fillStyle = isSel ? 'rgba(157, 23, 77, 0.14)' : 'rgba(120, 53, 15, 0.22)';
      ctx.beginPath(); ctx.ellipse(r.x + r.w * 0.5, r.y + r.h + 1, r.w * (isSel ? 0.40 : 0.48), 5, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(0, liftY);

      // 选中时的梦幻光晕
      if (isSel) {
        const gl = ctx.createRadialGradient(r.x + r.w * 0.5, r.y + r.h * 0.5, 10, r.x + r.w * 0.5, r.y + r.h * 0.5, r.h * 0.65);
        gl.addColorStop(0, 'rgba(244, 114, 182, 0.28)'); gl.addColorStop(1, 'rgba(244, 114, 182, 0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(r.x + r.w * 0.5, r.y + r.h * 0.5, r.h * 0.65, 0, Math.PI * 2); ctx.fill();
      }

      // 3a. 玻璃罐后壁（圆肩收口药剂糖罐造型）
      const neckInset = 7, neckH = 14;
      const traceJarPath = () => {
        ctx.beginPath();
        ctx.moveTo(r.x + neckInset, r.y);
        ctx.lineTo(r.x + r.w - neckInset, r.y);
        ctx.lineTo(r.x + r.w - neckInset, r.y + neckH);
        ctx.quadraticCurveTo(r.x + r.w, r.y + neckH + 4, r.x + r.w, r.y + neckH + 16);
        ctx.lineTo(r.x + r.w, r.y + r.h - 18);
        ctx.quadraticCurveTo(r.x + r.w, r.y + r.h, r.x + r.w - 18, r.y + r.h);
        ctx.lineTo(r.x + 18, r.y + r.h);
        ctx.quadraticCurveTo(r.x, r.y + r.h, r.x, r.y + r.h - 18);
        ctx.lineTo(r.x, r.y + neckH + 16);
        ctx.quadraticCurveTo(r.x, r.y + neckH + 4, r.x + neckInset, r.y + neckH);
        ctx.closePath();
      };
      const jg = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y);
      jg.addColorStop(0, 'rgba(255, 255, 255, 0.86)');
      jg.addColorStop(0.28, jar.sealed ? 'rgba(254, 249, 195, 0.58)' : 'rgba(255, 255, 255, 0.36)');
      jg.addColorStop(0.75, 'rgba(255, 255, 255, 0.28)');
      jg.addColorStop(1, 'rgba(224, 231, 255, 0.72)');
      ctx.fillStyle = jg; traceJarPath(); ctx.fill();

      // 3b. 罐内 4 颗写实手作糖果（选中罐最顶层糖果轻盈悬浮微晃，生动十足！）
      jar.items.forEach((it, idx) => {
        if (it.flying) return;
        const pos = getSortSlotPos(r, idx);
        const isTopLev = isSel && idx === jar.items.length - 1;
        const dy = isTopLev ? (-14 + Math.sin(now * 6.5) * 3) : 0;
        const wobble = isTopLev ? Math.sin(now * 5.2) * 0.14 : ((idx % 2 === 0 ? 1 : -1) * 0.06);
        drawArtisanCandy(ctx, pos.x, pos.y + dy, candyR, it.col, it.hidden, it.squash || 0, wobble);
      });

      // 3c. 玻璃罐前壁折光厚底 + 左右双弧面镜面高光条
      ctx.strokeStyle = isSel ? '#EC4899' : (jar.sealed ? '#F59E0B' : 'rgba(186, 170, 206, 0.85)');
      ctx.lineWidth = isSel ? 2.6 : 1.7;
      traceJarPath(); ctx.stroke();
      // 玻璃厚底反光弧
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(r.x + 14, r.y + r.h - 4); ctx.lineTo(r.x + r.w - 14, r.y + r.h - 4); ctx.stroke();
      // 左侧长镜面反光带 + 右侧细边光
      ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
      ctx.beginPath(); ctx.roundRect(r.x + 5, r.y + neckH + 14, 5.5, r.h - neckH - 32, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath(); ctx.roundRect(r.x + r.w - 8, r.y + neckH + 22, 2.5, r.h - neckH - 46, 1.5); ctx.fill();

      // 3d. 卷口玻璃瓶唇 OR 封罐天然软木塞 + 缎面蝴蝶结！
      if (jar.sealed) {
        // 天然颗粒感软木塞
        const corkW = r.w - neckInset * 2 - 4;
        const cg = ctx.createLinearGradient(r.x + neckInset + 2, 0, r.x + r.w - neckInset - 2, 0);
        cg.addColorStop(0, '#92400E'); cg.addColorStop(0.35, '#E2A865'); cg.addColorStop(0.75, '#B45309'); cg.addColorStop(1, '#78350F');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.roundRect(r.x + neckInset + 2, r.y - 12, corkW, 18, [5, 5, 2, 2]); ctx.fill();
        ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1.2; ctx.stroke();
        // 颈部丝带蝴蝶结
        const ribCol = SORT_COLS[jar.items[0].col % SORT_COLS.length].fill;
        ctx.fillStyle = ribCol;
        ctx.beginPath(); ctx.roundRect(r.x + neckInset - 2, r.y + 4, r.w - neckInset * 2 + 4, 6, 3); ctx.fill();
        const mx = r.x + r.w * 0.5, my = r.y + 7;
        ctx.beginPath(); ctx.ellipse(mx - 8, my, 8, 5, -0.3, 0, Math.PI * 2); ctx.ellipse(mx + 8, my, 8, 5, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FEF08A'; ctx.beginPath(); ctx.arc(mx, my, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      // 玻璃圆润卷口瓶唇
      const lipG = ctx.createLinearGradient(r.x, r.y - 4, r.x, r.y + 5);
      lipG.addColorStop(0, '#FFFFFF'); lipG.addColorStop(1, 'rgba(219, 234, 254, 0.85)');
      ctx.fillStyle = lipG;
      ctx.beginPath(); ctx.roundRect(r.x + neckInset - 4, r.y - 4, r.w - neckInset * 2 + 8, 8, 4); ctx.fill();
      ctx.strokeStyle = isSel ? '#EC4899' : 'rgba(186, 170, 206, 0.82)'; ctx.lineWidth = 1.3; ctx.stroke();

      ctx.restore();
    }

    // 4. 抛物线跳跃飞入目标罐的糖果动画！
    for (const f of soFlying) {
      if (f.t < 0) continue;
      const p = Math.min(1, f.t);
      const ease = p * p * (3 - 2 * p);
      const fx = f.sx + (f.tx - f.sx) * ease;
      const arcTop = Math.min(f.sy, f.ty) - 72;
      const fy = (1 - ease) * (1 - ease) * f.sy + 2 * (1 - ease) * ease * arcTop + ease * ease * f.ty;
      drawArtisanCandy(ctx, fx, fy, candyR * 1.06, f.col, false, 0, p * Math.PI * 1.5);
    }
  }

  // 渲染棚拍实景高清鲜果（含真实露珠色泽、自然滚动旋转、柔润接地阴影与回退渐变球！）
  function drawRealFruit(ctx, x, y, r, f, squash = 0, rot = 0, noShadow = false) {
    ctx.save();
    ctx.translate(x, y);
    if (!noShadow) {
      ctx.fillStyle = 'rgba(102, 50, 14, 0.20)';
      ctx.beginPath(); ctx.ellipse(2, r * 0.72, r * 0.84, r * 0.30, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (rot) ctx.rotate(rot);
    if (squash > 0) ctx.scale(1 + squash * 0.24, 1 - squash * 0.20);
    const im = getFruitImg(f.img);
    if (im) {
      const nw = im.naturalWidth || 1, nh = im.naturalHeight || 1;
      const box = r * (f.sc || 2.26);
      const sc = Math.min(box / nw, box / nh);
      const dw = nw * sc, dh = nh * sc;
      ctx.drawImage(im, -dw * 0.5, -dh * 0.5, dw, dh);
    } else {
      const rg = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
      rg.addColorStop(0, '#FFFFFF'); rg.addColorStop(0.35, f.c1); rg.addColorStop(1, f.c2);
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawMerge(ctx) {
    // 1. 阳光夏日鲜果摊暖木背景（柔和斜纹奶油墙面 + 暖阳果园光晕，上下全屏无缝延伸！）
    const bg = ctx.createLinearGradient(0, -24, 0, H + 80);
    bg.addColorStop(0, '#FFFDF5'); bg.addColorStop(0.55, '#FEF1D6'); bg.addColorStop(1, '#F7D7A8');
    ctx.fillStyle = bg; ctx.fillRect(0, -24, W, H + 104);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    for (let sx = 0; sx < W; sx += 38) ctx.fillRect(sx, -120, 19, H + 300);

    const jar = getMergeJar();
    const scoreMidY = jar.scoreY + jar.scoreH * 0.5;
    const evoMidY = jar.evoY + jar.evoH * 0.5;
    // 2. 顶部计分与「下一个实景鲜果」胶囊
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.roundRect(jar.x, jar.scoreY, jar.w, jar.scoreH, 13); ctx.fill();
    ctx.strokeStyle = '#F5C470'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#9A3412'; ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`🍉 合成得分：${mgScore}`, jar.x + 14, scoreMidY);
    ctx.textAlign = 'right'; ctx.font = '600 11.5px sans-serif'; ctx.fillStyle = '#92400E';
    ctx.fillText('下一个：', jar.x + jar.w - 42, scoreMidY);
    drawRealFruit(ctx, jar.x + jar.w - 22, scoreMidY, jar.scoreH < 34 ? 11 : 13, FRUITS[mgNextTier], 0, 0, true);

    // 3. 10 阶鲜果进化图鉴条（实拍缩略图一眼看清合成路线！）
    ctx.fillStyle = 'rgba(255, 251, 240, 0.85)';
    ctx.beginPath(); ctx.roundRect(jar.x, jar.evoY, jar.w, jar.evoH, 11); ctx.fill();
    ctx.strokeStyle = 'rgba(217, 119, 6, 0.22)'; ctx.lineWidth = 1; ctx.stroke();
    const stepX = (jar.w - 22) / FRUITS.length;
    const evoScale = jar.evoH < 26 ? 0.82 : 1;
    for (let i = 0; i < FRUITS.length; i++) {
      const fx = jar.x + 11 + (i + 0.5) * stepX;
      drawRealFruit(ctx, fx, evoMidY, (8.2 + i * 0.36) * evoScale, FRUITS[i], 0, 0, true);
    }

    // 4. 立体原木框 + 透明高硼硅玻璃鲜果箱（底层容器与边框先绘制，确保全部水果始终位于最顶层、不被白线/高光压住！）
    ctx.fillStyle = 'rgba(120, 53, 15, 0.16)';
    ctx.beginPath(); ctx.roundRect(jar.x + 4, jar.y + 8, jar.w, jar.h + 4, [10, 10, 24, 24]); ctx.fill();
    const boxBg = ctx.createLinearGradient(jar.x, jar.y, jar.x + jar.w, jar.y + jar.h);
    boxBg.addColorStop(0, 'rgba(255, 253, 248, 0.86)');
    boxBg.addColorStop(0.5, 'rgba(255, 249, 236, 0.72)');
    boxBg.addColorStop(1, 'rgba(253, 239, 212, 0.82)');
    ctx.fillStyle = boxBg; ctx.beginPath(); ctx.roundRect(jar.x, jar.y, jar.w, jar.h, [10, 10, 22, 22]); ctx.fill();

    // 玻璃内壁柔光高光 + 敞口 U 形原木果箱边框（放在水果图层之下，彻底消除水果顶部白线重叠！）
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath(); ctx.roundRect(jar.x + 8, jar.y + 16, 7, jar.h - 40, 3.5); ctx.fill();
    const frameG = ctx.createLinearGradient(jar.x, jar.y, jar.x, jar.y + jar.h);
    frameG.addColorStop(0, '#E0A458'); frameG.addColorStop(0.5, '#C8853D'); frameG.addColorStop(1, '#9A5B22');
    ctx.strokeStyle = mgDangerT > 0.3 ? '#EF4444' : frameG; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(jar.x, jar.y + 2);
    ctx.lineTo(jar.x, jar.y + jar.h - 20);
    ctx.quadraticCurveTo(jar.x, jar.y + jar.h, jar.x + 20, jar.y + jar.h);
    ctx.lineTo(jar.x + jar.w - 20, jar.y + jar.h);
    ctx.quadraticCurveTo(jar.x + jar.w, jar.y + jar.h, jar.x + jar.w, jar.y + jar.h - 20);
    ctx.lineTo(jar.x + jar.w, jar.y + 2);
    ctx.stroke();

    // 警戒虚线（位于水果之下，不遮挡鲜果主体）
    ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = mgDangerT > 0.3 ? '#EF4444' : 'rgba(239,68,68,0.42)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(jar.x + 8, jar.dangerY); ctx.lineTo(jar.x + jar.w - 8, jar.dangerY); ctx.stroke(); ctx.restore();
    if (mgDangerT > 0.3) { ctx.fillStyle = '#EF4444'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`⚠️ 即将溢出 ${(2.5 - mgDangerT).toFixed(1)}s`, W * 0.5, jar.dangerY - 10); }

    // 顶部瞄准下落导引虚线（先画线，再把水果画在最顶层！）
    let aimFruit = null;
    if (mgState === 'play') {
      const cf = FRUITS[mgCurTier], cr = mergeFruitR(mgCurTier, jar), ax = Math.max(jar.x + cr + 5, Math.min(jar.x + jar.w - cr - 5, mgAimX));
      const dropY = jar.y + Math.max(14, cr * 0.65);
      ctx.save(); ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(180,83,9,0.34)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ax, dropY); ctx.lineTo(ax, jar.y + jar.h - 6); ctx.stroke(); ctx.restore();
      aimFruit = { cf, cr, ax, dropY };
    }

    // 5. 最顶层图层：箱内实景鲜果物理堆叠 + 爆汁水花 + 待下落鲜果（完全置于最顶层，零白线/边框压盖！）
    ctx.save();
    ctx.beginPath(); ctx.roundRect(jar.x + 2, jar.y - 60, jar.w - 4, jar.h + 58, [10, 10, 20, 20]); ctx.clip();
    for (const b of mgBalls) drawRealFruit(ctx, b.x, b.y, b.r, FRUITS[b.tier], b.squash, b.rot || 0, false);
    for (const s of mgSplashes) {
      ctx.save(); ctx.globalAlpha = Math.max(0, s.life * 0.85);
      if (s.kind === 'ring') {
        ctx.strokeStyle = s.col; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.fillStyle = s.col; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.beginPath(); ctx.arc(s.x - s.r * 0.3, s.y - s.r * 0.3, s.r * 0.32, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
    if (aimFruit) {
      drawRealFruit(ctx, aimFruit.ax, aimFruit.dropY, aimFruit.cr, aimFruit.cf, 0, 0, true);
    }
  }

  function draw(ctx) {
    const id = M().id;
    ensureModeReady(id);
    if (id === 'bridge') drawBridge(ctx);
    else if (id === 'screw') drawScrew(ctx);
    else if (id === 'clean') drawClean(ctx);
    else if (id === 'sort') drawSort(ctx);
    else drawMerge(ctx);
  }

  // 精简专注底栏：去掉冗长跨游戏切换栏，只留本局核心道具与重开/通关操作（海外无激励广告环境自动隐藏不可用广告按钮，符合 Playgama 必检第 8 条）
  function renderUI() {
    const id = M().id;
    const ad = isAdOn();
    const canBoost = showBoosterBtn();
    if (id === 'bridge') {
      const revUsed = brPhase === 'lose' && brRevived;
      const revLabel = brPhase === 'lose'
        ? (revUsed ? '✅ 已复活(请重开)' : (ad ? '🎬 看广告复活' : '🪽 免费原地复活'))
        : (brShield ? '✨ 护盾已激活' : (ad ? '🎬 看广告护盾' : '🛡️ 护盾续命'));
      return `
        <div class="sub-actions">
          <button class="act-btn${canBoost ? '' : ' primary-press'}" data-act="brReset">🔄 重新挑战</button>
          ${canBoost ? `<button class="act-btn primary-press" data-act="brRevive"${revUsed ? ' disabled style="opacity:0.55"' : ''}>${revLabel}</button>` : ''}
        </div>`;
    }
    if (id === 'screw') {
      const scRevUsed = scRevived && scState === 'lose';
      return `
        <div class="sub-actions">
          <button class="act-btn${canBoost || scState === 'win' ? '' : ' primary-press'}" data-act="scReset">🔄 重开第${scLevel}关</button>
          ${canBoost ? `<button class="act-btn primary-press" data-act="scMagnet">${ad ? '🎬 看广告磁铁' : '🧲 磁铁清1组'}</button>` : ''}
          ${scState === 'win'
            ? `<button class="act-btn primary-press" data-act="scNext">⏩ 第${scLevel < 6 ? scLevel + 1 : 1}关</button>`
            : (canBoost ? `<button class="act-btn" data-act="scRevive"${scRevUsed ? ' disabled style="opacity:0.55"' : ''}>${scRevUsed ? '✅ 已复活' : (ad ? '🎬 看广告复活' : '✨ 清孔复活')}</button>` : '')}
        </div>`;
    }
    if (id === 'clean') {
      const s1Lbl = clStep > 0 ? '✅ 刮泥铲' : '① 🔪 刮泥铲';
      const s2Lbl = clStep > 1 ? '✅ 泡沫刷' : (clStep === 1 ? '② ✨ 泡沫刷' : '🔒 泡沫刷');
      const s3Lbl = clState === 'win' ? '✅ 高压水枪' : (clStep === 2 ? '③ 💦 高压水枪' : '🔒 高压水枪');
      return `
        <div class="sub-pills">
          <button class="pill ${clStep === 0 && clState === 'play' ? 'on' : ''}" data-act="clTool" data-v="scrape">${s1Lbl}</button>
          <button class="pill ${clStep === 1 && clState === 'play' ? 'on' : ''}" data-act="clTool" data-v="foam">${s2Lbl}</button>
          <button class="pill ${clStep === 2 && clState === 'play' ? 'on' : ''}" data-act="clTool" data-v="rinse">${s3Lbl}</button>
        </div>
        <div class="sub-actions">
          <button class="act-btn${clState === 'win' ? ' primary-press' : ''}" data-act="clNext">${clState === 'win' ? '⏩ 下一件' : '🔄 换下一件'}</button>
          ${canBoost ? `<button class="act-btn${!clRevived && (clTime <= 20 || clState === 'lose') ? ' primary-press' : ''}" data-act="clTurbo"${clRevived ? ' disabled style="opacity:0.55"' : ''}>${clRevived ? '⚡ 涡轮已启用' : ((!clFreeTurboUsed || !ad) ? '⚡ 涡轮大喷头+20s' : '🎬 看广告涡轮+20s')}</button>` : ''}
        </div>`;
    }
    if (id === 'sort') {
      return `
        <div class="sub-actions">
          <button class="act-btn" data-act="soUndo">↩️ 悔步</button>
          <button class="act-btn" data-act="soReset">🔄 重开</button>
          ${canBoost ? `<button class="act-btn primary-press" data-act="soExtra"${soExtraUsed ? ' disabled style="opacity:0.55"' : ''}>${soExtraUsed ? '✅ 已加罐' : (ad ? '🎬 看广告加罐' : '➕ 加空罐')}</button>` : ''}
          <button class="act-btn primary-press" data-act="soNext">⏩ 下一关</button>
        </div>`;
    }
    const mgRevUsed = mgState === 'lose' && mgRevived;
    return `
      <div class="sub-actions">
        <button class="act-btn${canBoost ? '' : ' primary-press'}" data-act="mgReset">🔄 重新开始</button>
        ${canBoost ? `<button class="act-btn primary-press" data-act="mgHammer"${mgRevUsed ? ' disabled style="opacity:0.55"' : ''}>${mgRevUsed ? '✅ 已续命(请重开)' : (ad ? '🎬 看广告切3果' : '🔪 切开3果续命')}</button>` : ''}
      </div>`;
  }

  function triggerAdBooster(title, rewardName, onGranted) {
    if (host && host.showRewardAd) host.showRewardAd({ title, rewardName, onReward: onGranted });
    else onGranted && onGranted();
  }

  function onAction(act, val) {
    if (act === 'brReset') { initBridge(); ASMR.ratchetTick(1, 0); }
    else if (act === 'brRevive') {
      if (brPhase === 'lose' && brRevived) {
        host && host.toast && host.toast('本局已使用过 1 次复活，点「重新挑战」再来一局吧 ✨', 2000);
        return;
      }
      if (brShield && brPhase !== 'lose' && brPhase !== 'dropHero') {
        host && host.toast && host.toast('✨ 金色护盾已激活，下次坠崖会自动安全弹回！', 1800);
        return;
      }
      triggerAdBooster(brPhase === 'lose' ? '悬崖搭桥原地复活' : '悬崖搭桥金色护盾', brPhase === 'lose' ? '回到悬崖边缘继续冲分' : '挡下一次坠崖不掉关', reviveBridge);
    }
    else if (act === 'scReset') { buildScrewLevel(scLevel); ASMR.ratchetTick(1, 0); }
    else if (act === 'scNext') { buildScrewLevel(scLevel < 6 ? scLevel + 1 : 1); ASMR.chime(0); }
    else if (act === 'scMagnet') { triggerAdBooster('超级磁铁道具', '吸走一整组同色螺丝', screwMagnetBooster); }
    else if (act === 'scRevive') {
      if (scRevived) {
        host && host.toast && host.toast('本关已使用过 1 次清孔复活，点「重开」再来一局吧 ✨', 2000);
        return;
      }
      triggerAdBooster('清空暂存孔复活', '清空并扩充至 6 孔', screwClearWaitRevive);
    }
    else if (act === 'clTool') {
      const targetStep = val === 'scrape' ? 0 : (val === 'foam' ? 1 : 2);
      if (clState === 'win') {
        host && host.toast && host.toast('✨ 这件已经 100% 焕然一新啦，点「下一件」继续清洁吧！', 1800);
        return;
      }
      if (targetStep > clStep) {
        ASMR.ratchetTick(0, 0);
        const curName = clStep === 0 ? '① 刮泥铲' : '② 泡沫刷';
        host && host.toast && host.toast(`请先完成当前步骤「${curName}」到 100% 哦！`, 1800);
        return;
      }
      if (targetStep < clStep) {
        ASMR.ratchetTick(0, 0);
        const curName = clStep === 1 ? '② 泡沫刷' : '③ 高压水枪';
        host && host.toast && host.toast(`✅ 该步骤已完成，现在请使用「${curName}」！`, 1800);
        return;
      }
      clTool = val || 'scrape';
      ASMR.ratchetTick(1, 0);
      host && host.refreshUI && host.refreshUI();
    }
    else if (act === 'clNext') { initClean(clIdx + 1); ASMR.glazePour(0); }
    else if (act === 'clTurbo') {
      if (clState === 'win') {
        host && host.toast && host.toast('✨ 这件已经 100% 焕然一新啦，点「下一件」继续清洁吧！', 1800);
        return;
      }
      if (clRevived) {
        host && host.toast && host.toast('本关已启用过涡轮大喷头 +20s 啦 ⚡', 1800);
        return;
      }
      const activateTurbo = () => {
        clFreeTurboUsed = true;
        clRevived = true; clTurbo = true; clTime = Math.min(85, clTime + 20); clState = 'play';
        host && host.toast && host.toast('⚡ 涡轮大刷头已激活！+20 秒加倍提速！', 2000);
        host && host.refreshUI && host.refreshUI();
      };
      if (!clFreeTurboUsed) { activateTurbo(); return; }
      triggerAdBooster('涡轮大喷头道具', '双倍大刷头 + 延长 20 秒', activateTurbo);
    }
    else if (act === 'soUndo') {
      if (soHistory.length > 0) {
        soJars = JSON.parse(soHistory.pop());
        soJars.forEach(j => j.items.forEach(it => { it.flying = false; it.squash = 0; }));
        soFlying = []; soSelected = -1; ASMR.ratchetTick(0, 0); host && host.refreshUI && host.refreshUI();
      } else host && host.toast && host.toast('已经是开局第一步啦');
    }
    else if (act === 'soReset') { buildSortLevel(soLevel); ASMR.ratchetTick(1, 0); }
    else if (act === 'soNext') { buildSortLevel(soLevel < 6 ? soLevel + 1 : 1); ASMR.chime(0); }
    else if (act === 'soExtra') {
      if (soExtraUsed) { host && host.toast && host.toast('本关已经加过 1 个空罐啦 ✨'); return; }
      triggerAdBooster('新增 1 个空玻璃罐', '额外空罐助力通关', () => {
        soExtraUsed = true; soJars.push({ items: [], sealed: false });
        host && host.toast && host.toast('➕ 已增加 1 个空罐，空间充裕啦！', 1800);
        host && host.refreshUI && host.refreshUI();
      });
    }
    else if (act === 'mgReset') { initMerge(); ASMR.glazePour(0); }
    else if (act === 'mgHammer') {
      if (mgState === 'lose' && mgRevived) {
        host && host.toast && host.toast('本局已使用过 1 次续命，点「重新开始」再来一局吧 🍉', 2000);
        return;
      }
      triggerAdBooster('魔法果刀续命', '切开 3 颗挡路鲜果', mergeHammerBooster);
    }
  }

  return {
    id: 'challenge', name: '烧脑闯关馆',
    get dark() { return false; },
    get hint() { return M().hint; },
    init, setMode, resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
    isLevelWon() { const id = M().id; return (id === 'clean' && clState === 'win') || (id === 'sort' && soState === 'win') || (id === 'screw' && scState === 'win'); },
    getCleanInfo() {
      const nxt = CLEAN_ITEMS[(clIdx + 1) % CLEAN_ITEMS.length];
      return {
        idx: clIdx,
        total: CLEAN_ITEMS.length,
        curId: CLEAN_ITEMS[clIdx].id,
        curName: CLEAN_ITEMS[clIdx].name,
        nextName: nxt.name,
        restoredCount: clRestoredSet.size,
        state: clState,
        turbo: clTurbo,
      };
    },
    startCleanNextWithTurbo() {
      clNextTurboArmed = true;
      initClean(clIdx + 1);
      ASMR.glazePour(0);
    },
    getChallengeState() {
      return {
        mode: M().id,
        cleanState: clState,
        mergeState: mgState,
        mergeRevived: mgRevived,
        mergeScore: mgScore,
        bridgePhase: brPhase,
        bridgeRevived: brRevived,
        bridgeScore: brScore,
        screwState: scState,
        screwLevel: scLevel,
        sortState: soState,
        sortLevel: soLevel,
      };
    },
    onExit() { clDown = false; mgDragging = false; if (brPhase === 'grow') brPhase = 'idle'; },
  };
})();


;/*=== overseas-sdk.js ===*/
/* PopBurst ASMR · Overseas Platform SDK Adapter (YouTube Playables / Playgama Bridge v2 / CrazyGames v3 / Poki SDK)
 * Includes Revenue-Optimized Ad Pacing & Playgama Telemetry v1.2.0 (V9.0.6):
 * - Natural-breakpoint Interstitial/Midgame ads (90s initial grace + 150s cooldown, zero launch spam)
 * - Rewarded Video ads across all 4 portals
 * - Playgama Bridge v2 gameVersion tagging, 30s aggregated performance_sample, onboarding funnel (lobby_ready, first_toy_opened, first_interaction, locked_toy_clicked), puzzle_outcome, toy_session_ended (incl. pagehide unload), shop_opened, unlock_toy
 * - CrazyGames gameplayStart/gameplayStop throttle-safe coalescing (eliminates {"status":"throttled"})
 */
window.PopOverseasSDK = (() => {
  const BUILD_VERSION = '9.0.37';
  if (typeof window !== 'undefined' && window.bridge && window.bridge.isInitialized) {
    try { window.bridge.gameVersion = BUILD_VERSION; } catch (_) {}
  }
  const platform = (window.POP_OVERSEAS_PLATFORM || 'web').toLowerCase();
  const bootTs = Date.now();
  const FIRST_AD_GRACE_MS = 60 * 1000;   // Gentle grace period for non-Bridge portals
  const INTERSTITIAL_CD_MS = 120 * 1000; // Minimum 2 min between interstitials on non-Bridge portals
  const CLOUD_KEY = 'popasmr_save_v1';
  const CLOUD_LS_KEYS = [
    'popasmr_score',
    'popasmr_coins_v2',
    'popasmr_unlocked_v3',
    'popasmr_props_v1',
    'popasmr_equip_v1',
    'popasmr_favs_v1',
    'popasmr_daily_limits_v2',
    'popasmr_profile_v1',
    'popasmr_play_prefs_v1',
    'popasmr_trialed_v1',
    'popasmr_seen_v924',
    'popasmr_cat_unlocks_v2',
    'popasmr_cat_stats_v2',
    'popasmr_cat_scene_v3',
  ];
  let hadLocalSaveAtBoot = false;
  try { hadLocalSaveAtBoot = localStorage.getItem('popasmr_coins_v2') !== null; } catch (_) {}
  let lastSavedSnapshot = '';
  let storageSyncTimer = null;
  let pgPlatformLang = 'en';
  let lastInterstitialTs = 0;
  let lastToyEnterTs = 0;
  let adBusy = false;
  let ytReadySent = false, cgInited = false, cgReady = false, cgDataReady = false, pgInited = false, pgBridgeInited = false, pgReady = false, pokiInited = false;
  let inGameplay = false;
  let gamePaused = false;
  let lastUserInputTs = Date.now();
  let lobbyReadyTracked = false;
  let firstToyTracked = false;
  let firstInteractionTracked = false;
  let sessionToysOpened = 0;
  let puzzleWinsCount = 0;
  let activeScene = 'lobby';
  let activeLevel = null;
  let lastLevelStartKey = '';
  let lastLevelStartTs = 0;
  const pendingEvents = [];
  const pendingPlatformMsgs = [];
  let cgGameplayActive = false;
  let cgPendingStopTimer = null;
  let cgPendingStartTimer = null;
  let cgLastSignalTs = 0;

  const safeAudioMute = (m) => {
    try {
      if (typeof ASMR !== 'undefined') {
        if (ASMR.setPlatformMuted) ASMR.setPlatformMuted(!!m);
        else if (ASMR.setMuted) ASMR.setMuted(!!m);
      }
    } catch (_) {}
    try { window.dispatchEvent(new CustomEvent('popasmr:audiosync')); } catch (_) {}
  };
  const safeFocusIframe = () => {
    try {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible' && typeof document.hasFocus === 'function' && !document.hasFocus()) {
        window.focus();
      }
    } catch (_) {}
  };
  if (typeof window !== 'undefined') {
    const touchInputTs = () => { lastUserInputTs = Date.now(); };
    window.addEventListener('pointerdown', () => { touchInputTs(); safeFocusIframe(); }, { passive: true, capture: true });
    window.addEventListener('pointermove', touchInputTs, { passive: true, capture: true });
    window.addEventListener('touchstart', () => { touchInputTs(); safeFocusIframe(); }, { passive: true, capture: true });
    window.addEventListener('keydown', touchInputTs, { passive: true, capture: true });
  }
  const safeGamePause = () => {
    gamePaused = true;
    try { window.__POP_SDK_PAUSED = true; } catch (_) {}
    try { if (typeof window.__POP_SET_PAUSED === 'function') window.__POP_SET_PAUSED(true); } catch (_) {}
  };
  const safeGameResume = () => {
    gamePaused = false;
    try { window.__POP_SDK_PAUSED = false; } catch (_) {}
    try { if (typeof window.__POP_SET_PAUSED === 'function') window.__POP_SET_PAUSED(false); } catch (_) {}
  };
  const safeAudioPause = () => { safeGamePause(); try { if (typeof ASMR !== 'undefined' && ASMR.suspendForBg) ASMR.suspendForBg(); } catch (_) {} };
  const safeAudioResume = () => { safeGameResume(); try { if (typeof ASMR !== 'undefined' && ASMR.resumeFromBg) ASMR.resumeFromBg(); } catch (_) {} };
  const reportLoadProgress = (pct) => {
    try {
      if (typeof window.bridge !== 'undefined' && window.bridge && (pgBridgeInited || window.bridge.isInitialized) && typeof window.bridge.setGameLoadingProgress === 'function') {
        window.bridge.setGameLoadingProgress(pct);
      }
    } catch (_) {}
  };
  const isRewardedSupported = () => {
    if (platform === 'web') return false;
    if (platform === 'playgama') {
      if (!pgReady) return true;
      try {
        if (window.bridge && window.bridge.advertisement && window.bridge.advertisement.isRewardedSupported === false) return false;
      } catch (_) {}
    }
    if (platform === 'youtube') {
      try {
        return Boolean(window.ytgame && window.ytgame.ads && typeof window.ytgame.ads.requestRewardedAd === 'function');
      } catch (_) { return false; }
    }
    return true;
  };

  function sanitizeFlatData(obj) {
    const out = { build_version: BUILD_VERSION };
    if (obj && typeof obj === 'object') {
      Object.keys(obj).forEach((k) => {
        const v = obj[k];
        if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
          if (typeof v === 'number' && !Number.isFinite(v)) return;
          out[k] = v;
        }
      });
    }
    return out;
  }

  function sendBridgeEvent(eventName, payload) {
    try {
      if (typeof window.bridge !== 'undefined' && window.bridge && window.bridge.analytics && window.bridge.analytics.send) {
        window.bridge.analytics.send(eventName, payload);
        return true;
      }
    } catch (_) {}
    return false;
  }

  function flushPendingEvents() {
    while (pendingPlatformMsgs.length > 0) {
      const [name, opts] = pendingPlatformMsgs.shift();
      try {
        if (typeof window.bridge !== 'undefined' && window.bridge && window.bridge.platform && window.bridge.platform.sendMessage) {
          if (opts && typeof opts === 'object') window.bridge.platform.sendMessage(name, opts);
          else window.bridge.platform.sendMessage(name);
        }
      } catch (_) {}
    }
    while (pendingEvents.length > 0) {
      const [ev, data] = pendingEvents.shift();
      sendBridgeEvent(ev, data);
    }
  }

  function trackEvent(eventName, data) {
    if (!eventName || typeof eventName !== 'string') return;
    const payload = sanitizeFlatData(data);
    if (platform === 'playgama' && !pgReady) {
      if (pendingEvents.length < 24) pendingEvents.push([eventName, payload]);
      return;
    }
    sendBridgeEvent(eventName, payload);
  }

  function syncBannerForScene(scene) {
    if (!pgReady || typeof window.bridge === 'undefined' || !window.bridge || !window.bridge.advertisement) return;
    const adv = window.bridge.advertisement;
    const isLobby = scene === 'lobby';
    try {
      if (adv.isAdvancedBannersSupported) {
        if (isLobby && typeof adv.showAdvancedBanners === 'function') adv.showAdvancedBanners('lobby_shown');
        else if (!isLobby && typeof adv.hideAdvancedBanners === 'function') adv.hideAdvancedBanners();
      } else if (adv.isBannerSupported) {
        if (isLobby && typeof adv.showBanner === 'function') adv.showBanner('bottom', 'lobby');
        else if (!isLobby && typeof adv.hideBanner === 'function') adv.hideBanner();
      }
    } catch (_) {}
  }

  function setScene(scene) {
    if (scene) {
      activeScene = String(scene);
      if (activeScene.indexOf('play:') === 0) {
        lastToyEnterTs = Date.now();
        lastUserInputTs = lastToyEnterTs;
      }
      syncBannerForScene(activeScene);
    }
  }

  function lobbyReady(totalToys) {
    if (lobbyReadyTracked) return;
    lobbyReadyTracked = true;
    const vw = window.innerWidth || 0;
    const vh = window.innerHeight || 0;
    const lang = (typeof PopI18n !== 'undefined' && PopI18n.getLang) ? PopI18n.getLang() : 'en';
    trackEvent('lobby_ready', {
      viewport_w: vw,
      viewport_h: vh,
      is_landscape: vw > vh,
      total_toys: Number(totalToys) || 79,
      lang: String(lang || 'en'),
      sec_since_boot: Math.max(0, Math.round((Date.now() - bootTs) / 1000)),
    });
  }

  function lockedToyClicked(toyId, unlockCost, coins) {
    if (!toyId) return;
    trackEvent('locked_toy_clicked', {
      toy_id: String(toyId),
      unlock_cost: Number(unlockCost) || 0,
      coins: Number(coins) || 0,
    });
  }

  function markInteraction(toyId, cat) {
    if (firstInteractionTracked || !toyId) return;
    firstInteractionTracked = true;
    const now = Date.now();
    trackEvent('first_interaction', {
      toy_id: String(toyId),
      cat: String(cat || 'toy'),
      sec_since_open: Math.max(0, Math.round((now - (lastToyEnterTs || bootTs)) / 1000)),
      sec_since_boot: Math.max(0, Math.round((now - bootTs) / 1000)),
    });
  }

  // Single adapter transport for performance_sample (swap here when Bridge exposes system-events API)
  function emitPerformanceSample(sample) {
    trackEvent('performance_sample', sample);
  }

  // Canonical 30s aggregated performance_sample collector (Playgama Telemetry Guide v1.2.0)
  let perfStarted = false;
  function startPerfSampler() {
    if (perfStarted || typeof requestAnimationFrame !== 'function') return;
    perfStarted = true;
    const TARGET_FPS = 60;
    const round1 = (v) => Math.round(v * 10) / 10;
    const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1))];
    const isActiveGameplay = () => !document.hidden && !gamePaused && !adBusy && inGameplay && activeScene !== 'lobby' && (Date.now() - lastUserInputTs < 180000);
    let lastTs = 0;
    let winStart = 0;
    let lastGameplayScene = '';
    let frames = [];
    let activeMs = 0;
    let over50 = 0, over100 = 0, over250 = 0, over500 = 0, over1000 = 0;
    let jsErrCnt = 0, rejErrCnt = 0;
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => { lastTs = 0; });
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('error', () => { if (winStart > 0) jsErrCnt += 1; });
      window.addEventListener('unhandledrejection', () => { if (winStart > 0) rejErrCnt += 1; });
    }
    const tick = (now) => {
      const active = isActiveGameplay();
      if (!active) {
        lastTs = 0;
      } else {
        if (winStart === 0) winStart = now;
        lastGameplayScene = activeScene;
        if (lastTs > 0) {
          const dt = now - lastTs;
          if (dt > 0 && dt < 10000) {
            if (frames.length < 2400) frames.push(dt);
            activeMs += dt;
            if (dt > 50) over50 += 1;
            if (dt > 100) over100 += 1;
            if (dt > 250) over250 += 1;
            if (dt > 500) over500 += 1;
            if (dt > 1000) over1000 += 1;
          }
        }
        lastTs = now;
      }
      if (winStart > 0 && now - winStart >= 30000) {
        const n = frames.length;
        if (n >= 15 && activeMs >= 5000) {
          frames.sort((a, b) => a - b);
          const p50 = pct(frames, 0.50);
          const p90 = pct(frames, 0.90);
          const p95 = pct(frames, 0.95);
          const p99 = pct(frames, 0.99);
          const maxMs = frames[n - 1];
          const sample = {
            target_fps: TARGET_FPS,
            window_ms: Math.round(now - winStart),
            active_ms: Math.round(activeMs),
            frame_count: n,
            fps_avg: round1((n * 1000) / activeMs),
            fps_p10: round1(1000 / Math.max(1, p90)),
            frame_time_p50_ms: round1(p50),
            frame_time_p95_ms: round1(p95),
            frame_time_p99_ms: round1(p99),
            frame_time_max_ms: round1(maxMs),
            frames_over_50ms: over50,
            frames_over_100ms: over100,
            frames_over_250ms: over250,
            frames_over_500ms: over500,
            frames_over_1000ms: over1000,
            game_version: BUILD_VERSION,
            js_error_count: jsErrCnt,
            unhandled_rejection_count: rejErrCnt,
            scene: lastGameplayScene || activeScene,
            viewport_w: window.innerWidth || 0,
            viewport_h: window.innerHeight || 0,
          };
          if (typeof performance !== 'undefined' && performance.memory && typeof performance.memory.usedJSHeapSize === 'number') {
            sample.memory_used_mb = round1(performance.memory.usedJSHeapSize / 1048576);
            sample.memory_measurement_supported = true;
            sample.memory_measurement_type = 'js_heap';
          } else {
            sample.memory_measurement_supported = false;
          }
          emitPerformanceSample(sample);
        }
        winStart = active ? now : 0;
        lastGameplayScene = active ? activeScene : '';
        frames = [];
        activeMs = 0;
        over50 = 0; over100 = 0; over250 = 0; over500 = 0; over1000 = 0;
        jsErrCnt = 0; rejErrCnt = 0;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function sendPlatformMsg(name, options) {
    if (platform === 'playgama' && !pgReady) {
      if (pendingPlatformMsgs.length < 16) pendingPlatformMsgs.push([name, options]);
      return;
    }
    try {
      if (typeof window.bridge !== 'undefined' && window.bridge && window.bridge.platform && window.bridge.platform.sendMessage) {
        if (options && typeof options === 'object') window.bridge.platform.sendMessage(name, options);
        else window.bridge.platform.sendMessage(name);
      }
    } catch (_) {}
  }

  function markToyOpened(toyId) {
    if (!toyId) return;
    sessionToysOpened += 1;
  }

  function levelStart(world, level) {
    const w = String(world || 'toy');
    const lv = String(level || '1');
    const now = Date.now();
    const key = w + ':' + lv;
    if (key === lastLevelStartKey && now - lastLevelStartTs < 400) return;
    lastLevelStartKey = key;
    lastLevelStartTs = now;
    activeLevel = { world: w, level: lv, startedAt: now };
    sendPlatformMsg('level_started', { world: w, level: lv });
    if (!firstToyTracked) {
      firstToyTracked = true;
      trackEvent('first_toy_opened', {
        world: w,
        level: lv,
        sec_since_boot: Math.max(0, Math.round((now - bootTs) / 1000)),
      });
    }
  }

  function levelComplete(world, level, extra) {
    const w = String(world || (activeLevel && activeLevel.world) || 'toy');
    const lv = String(level || (activeLevel && activeLevel.level) || '1');
    const dur = activeLevel ? Math.max(0, Math.round((Date.now() - activeLevel.startedAt) / 1000)) : 0;
    sendPlatformMsg('level_completed', { world: w, level: lv });
    if (extra && extra.achievement) {
      sendPlatformMsg('player_got_achievement');
      try {
        if (window.CrazyGames && window.CrazyGames.SDK && cgReady && window.CrazyGames.SDK.game && window.CrazyGames.SDK.game.happytime) {
          window.CrazyGames.SDK.game.happytime();
        }
      } catch (_) {}
    }
    if (extra && extra.puzzle) {
      puzzleWinsCount += 1;
      trackEvent('puzzle_outcome', {
        puzzle_id: w,
        level: lv,
        outcome: 'win',
        score: typeof extra.score === 'number' ? extra.score : 0,
        duration_sec: dur,
      });
    }
    syncStorage(false);
  }

  function levelFail(world, level, reason, extra) {
    const w = String(world || (activeLevel && activeLevel.world) || 'toy');
    const lv = String(level || (activeLevel && activeLevel.level) || '1');
    const dur = activeLevel ? Math.max(0, Math.round((Date.now() - activeLevel.startedAt) / 1000)) : 0;
    sendPlatformMsg('level_failed', { world: w, level: lv });
    trackEvent('puzzle_outcome', {
      puzzle_id: w,
      level: lv,
      outcome: 'fail',
      reason: String(reason || 'failed'),
      score: extra && typeof extra.score === 'number' ? extra.score : 0,
      duration_sec: dur,
    });
  }

  function toySessionEnd(toyId, cat, durationSec, exitReason, isChallenge) {
    if (!toyId) return;
    const dur = Math.max(0, Math.round(durationSec || 0));
    trackEvent('toy_session_ended', {
      toy_id: String(toyId),
      cat: String(cat || 'toy'),
      duration_sec: dur,
      exit_reason: String(exitReason || 'back'),
    });
    if (!isChallenge && dur >= 15) {
      sendPlatformMsg('level_completed', { world: String(cat || 'toy'), level: String(toyId) });
    }
  }

  function shopOpened(source) {
    trackEvent('shop_opened', { source: String(source || 'lobby') });
  }

  function applyPlatformUiPolicy() {
    const inYT = platform === 'youtube' || (typeof window.ytgame !== 'undefined' && window.ytgame && window.ytgame.IN_PLAYABLES_ENV);
    if (inYT) {
      document.documentElement.classList.add('yt-playables-env');
      ['lobbyPosterBtn', 'playPosterBtn', 'privacyLink'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
      });
    }
  }

  function initYouTube() {
    if (typeof window.ytgame === 'undefined' || !window.ytgame) return;
    try {
      const sendFirstFrame = () => {
        try { if (window.ytgame.game && window.ytgame.game.firstFrameReady) window.ytgame.game.firstFrameReady(); } catch (_) {}
      };
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(sendFirstFrame);
      else sendFirstFrame();
      if (window.ytgame.system) {
        if (window.ytgame.system.isAudioEnabled) safeAudioMute(!window.ytgame.system.isAudioEnabled());
        if (window.ytgame.system.onAudioEnabledChange) {
          window.ytgame.system.onAudioEnabledChange((en) => {
            // Outside YouTube Playables (IN_PLAYABLES_ENV === false), Google's ytgame SDK
            // seeds AUDIO_EVENT with `false` and replays it synchronously on subscribe even
            // though ytgame.system.isAudioEnabled() returns `true`.
            if (!window.ytgame.IN_PLAYABLES_ENV) {
              safeAudioMute(window.ytgame.system.isAudioEnabled ? !window.ytgame.system.isAudioEnabled() : false);
              return;
            }
            safeAudioMute(!en);
          });
        }
        if (window.ytgame.system.onPause) window.ytgame.system.onPause(() => { if (window.ytgame.IN_PLAYABLES_ENV) safeAudioPause(); });
        if (window.ytgame.system.onResume) window.ytgame.system.onResume(() => { if (window.ytgame.IN_PLAYABLES_ENV) safeAudioResume(); });
      }
      const sendReady = () => {
        if (ytReadySent) return;
        ytReadySent = true;
        try { if (window.ytgame.game && window.ytgame.game.gameReady) window.ytgame.game.gameReady(); } catch (_) {}
      };
      if (document.readyState === 'complete') sendReady();
      else window.addEventListener('load', sendReady, { once: true });
      setTimeout(sendReady, 800);
    } catch (_) {}
  }

  async function initCrazyGames() {
    if (cgInited || typeof window.CrazyGames === 'undefined' || !window.CrazyGames || !window.CrazyGames.SDK) return;
    cgInited = true;
    try {
      if (window.CrazyGames.SDK.init) await window.CrazyGames.SDK.init();
      cgReady = true;
      const g = window.CrazyGames.SDK.game;
      if (g) {
        if (g.sdkGameLoadingStart) g.sdkGameLoadingStart();
        else if (g.loadingStart) g.loadingStart();
        if (g.settings && typeof g.settings.muteAudio === 'boolean') safeAudioMute(g.settings.muteAudio);
        if (g.addSettingsChangeListener) {
          g.addSettingsChangeListener((newSettings) => {
            if (newSettings && typeof newSettings.muteAudio === 'boolean') safeAudioMute(newSettings.muteAudio);
          });
        }
      }
      if (window.CrazyGames.SDK.data && typeof window.CrazyGames.SDK.data.getItem === 'function') {
        cgDataReady = true;
        try {
          const cgVal = await Promise.resolve(window.CrazyGames.SDK.data.getItem(CLOUD_KEY));
          if (cgVal) applyCloudSnapshot(cgVal);
          else syncStorage(true);
        } catch (_) {}
      }
      if (g) {
        setTimeout(() => {
          try {
            if (g.sdkGameLoadingStop) g.sdkGameLoadingStop();
            else if (g.loadingStop) g.loadingStop();
          } catch (_) {}
          if (inGameplay && !cgGameplayActive) cgEmitStart();
        }, 120);
      } else if (inGameplay && !cgGameplayActive) {
        cgEmitStart();
      }
    } catch (_) {}
  }

  function buildCloudSnapshot() {
    const d = {};
    CLOUD_LS_KEYS.forEach(k => {
      try {
        const v = localStorage.getItem(k);
        if (v !== null) d[k] = v;
      } catch (_) {}
    });
    return JSON.stringify(d);
  }

  function mergeJsonArrayKey(key, cloudRaw) {
    try {
      const cArr = JSON.parse(cloudRaw);
      if (!Array.isArray(cArr)) return;
      const lArr = JSON.parse(localStorage.getItem(key) || '[]');
      const merged = Array.from(new Set([...(Array.isArray(lArr) ? lArr : []), ...cArr]));
      localStorage.setItem(key, JSON.stringify(merged));
    } catch (_) {}
  }

  function applyCloudSnapshot(raw) {
    if (!raw) return false;
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      const d = (parsed && typeof parsed === 'object' && parsed.d && typeof parsed.d === 'object') ? parsed.d : parsed;
      if (!d || typeof d !== 'object') return false;
      let changed = false;
      if (d.popasmr_score != null) {
        const cs = Number(d.popasmr_score) || 0;
        const ls = Number(localStorage.getItem('popasmr_score') || 0) || 0;
        if (cs > ls) { localStorage.setItem('popasmr_score', String(cs)); changed = true; }
      }
      if (d.popasmr_coins_v2 != null) {
        const cc = Number(d.popasmr_coins_v2);
        const rawLocal = localStorage.getItem('popasmr_coins_v2');
        if (Number.isFinite(cc) && (!hadLocalSaveAtBoot || rawLocal === null || cc > Number(rawLocal))) {
          localStorage.setItem('popasmr_coins_v2', String(Math.max(0, cc)));
          changed = true;
        }
      }
      if (d.popasmr_unlocked_v3) { mergeJsonArrayKey('popasmr_unlocked_v3', d.popasmr_unlocked_v3); changed = true; }
      if (d.popasmr_props_v1) { mergeJsonArrayKey('popasmr_props_v1', d.popasmr_props_v1); changed = true; }
      if (d.popasmr_favs_v1) { mergeJsonArrayKey('popasmr_favs_v1', d.popasmr_favs_v1); changed = true; }
      if (d.popasmr_trialed_v1) { mergeJsonArrayKey('popasmr_trialed_v1', d.popasmr_trialed_v1); changed = true; }
      if (d.popasmr_seen_v924 && !localStorage.getItem('popasmr_seen_v924')) {
        localStorage.setItem('popasmr_seen_v924', String(d.popasmr_seen_v924));
        changed = true;
      }
      if (d.popasmr_cat_unlocks_v2) {
        try {
          const cu = JSON.parse(d.popasmr_cat_unlocks_v2);
          if (cu && typeof cu === 'object') {
            const lu = JSON.parse(localStorage.getItem('popasmr_cat_unlocks_v2') || '{}') || {};
            const merged = Object.assign({}, lu);
            let catChanged = false;
            Object.keys(cu).forEach(k => {
              if (cu[k] && !merged[k]) { merged[k] = true; catChanged = true; }
            });
            if (catChanged || !localStorage.getItem('popasmr_cat_unlocks_v2')) {
              localStorage.setItem('popasmr_cat_unlocks_v2', JSON.stringify(merged));
              changed = true;
            }
          }
        } catch (_) {}
      }
      if (d.popasmr_cat_stats_v2) {
        try {
          const cs = JSON.parse(d.popasmr_cat_stats_v2);
          if (cs && typeof cs === 'object') {
            const rawLs = localStorage.getItem('popasmr_cat_stats_v2');
            const ls = rawLs ? (JSON.parse(rawLs) || {}) : {};
            const merged = Object.assign({}, ls);
            let statsChanged = !rawLs;
            ['bondXp', 'pets', 'catches', 'scratches', 'furBalls', 'treats', 'playSec'].forEach(k => {
              const cv = Number(cs[k]) || 0;
              const lv = Number(merged[k]) || 0;
              if (cv > lv) { merged[k] = cv; statsChanged = true; }
            });
            const ltu = (ls.toolUses && typeof ls.toolUses === 'object') ? Object.assign({}, ls.toolUses) : {};
            const ctu = (cs.toolUses && typeof cs.toolUses === 'object') ? cs.toolUses : {};
            Object.keys(ctu).forEach(k => {
              const cv = Number(ctu[k]) || 0;
              const lv = Number(ltu[k]) || 0;
              if (cv > lv) { ltu[k] = cv; statsChanged = true; }
            });
            merged.toolUses = ltu;
            if (statsChanged) {
              localStorage.setItem('popasmr_cat_stats_v2', JSON.stringify(merged));
              changed = true;
            }
          }
        } catch (_) {}
      }
      if (d.popasmr_cat_scene_v3 && (!hadLocalSaveAtBoot || !localStorage.getItem('popasmr_cat_scene_v3'))) {
        localStorage.setItem('popasmr_cat_scene_v3', d.popasmr_cat_scene_v3);
        changed = true;
      }
      if (d.popasmr_equip_v1 && (!hadLocalSaveAtBoot || !localStorage.getItem('popasmr_equip_v1'))) {
        localStorage.setItem('popasmr_equip_v1', d.popasmr_equip_v1);
        changed = true;
      }
      if (d.popasmr_daily_limits_v2 && (!hadLocalSaveAtBoot || !localStorage.getItem('popasmr_daily_limits_v2'))) {
        localStorage.setItem('popasmr_daily_limits_v2', d.popasmr_daily_limits_v2);
        changed = true;
      }
      if (d.popasmr_profile_v1 && (!hadLocalSaveAtBoot || !localStorage.getItem('popasmr_profile_v1'))) {
        localStorage.setItem('popasmr_profile_v1', d.popasmr_profile_v1);
        changed = true;
      }
      if (d.popasmr_play_prefs_v1 && (!hadLocalSaveAtBoot || !localStorage.getItem('popasmr_play_prefs_v1'))) {
        localStorage.setItem('popasmr_play_prefs_v1', d.popasmr_play_prefs_v1);
        changed = true;
      }
      if (changed) {
        lastSavedSnapshot = buildCloudSnapshot();
        window.dispatchEvent(new CustomEvent('popasmr:cloudsync'));
      }
      return changed;
    } catch (_) {
      return false;
    }
  }

  function syncStorage(immediate) {
    const canPg = pgBridgeInited && typeof window.bridge !== 'undefined' && window.bridge && window.bridge.storage && window.bridge.storage.set;
    const canCg = cgDataReady && typeof window.CrazyGames !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.data && typeof window.CrazyGames.SDK.data.setItem === 'function';
    if (!canPg && !canCg) return;
    const flush = () => {
      storageSyncTimer = null;
      const snap = buildCloudSnapshot();
      if (snap === lastSavedSnapshot) return;
      lastSavedSnapshot = snap;
      if (canPg) {
        try {
          const p = window.bridge.storage.set([CLOUD_KEY], [snap]);
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
      }
      if (canCg) {
        try {
          const p = window.CrazyGames.SDK.data.setItem(CLOUD_KEY, snap);
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
      }
    };
    if (immediate) {
      if (storageSyncTimer) { clearTimeout(storageSyncTimer); storageSyncTimer = null; }
      flush();
    } else if (!storageSyncTimer) {
      storageSyncTimer = setTimeout(flush, 1200);
    }
  }

  async function initPlaygama() {
    if (pgInited || typeof window.bridge === 'undefined' || !window.bridge) return;
    pgInited = true;
    let pgGameReadySent = false;
    const sendPgGameReady = () => {
      if (pgGameReadySent) return;
      pgGameReadySent = true;
      try {
        reportLoadProgress(100);
        if (window.bridge && window.bridge.platform && window.bridge.platform.sendMessage) {
          window.bridge.platform.sendMessage('game_ready');
        }
      } catch (_) {}
    };
    try {
      if (window.__PG_INIT_PROMISE) {
        await window.__PG_INIT_PROMISE;
        if (window.__PG_INIT_ERR) throw window.__PG_INIT_ERR;
      } else if (window.bridge.initialize) {
        await window.bridge.initialize();
      }
      try { window.bridge.gameVersion = BUILD_VERSION; } catch (_) {}
      pgBridgeInited = true;
      reportLoadProgress(65);
      // Read platform language & external-link policy per Playgama Bridge SDK checklist (Rule 1.2.6 / 3.4.2)
      try {
        if (window.bridge.platform && window.bridge.platform.language) {
          pgPlatformLang = String(window.bridge.platform.language);
          if (typeof PopI18n !== 'undefined' && PopI18n.setLocale) {
            const urlLang = new URLSearchParams(location.search).get('lang');
            const hasSaved = PopI18n.hasSavedLocale && PopI18n.hasSavedLocale();
            if (!urlLang && !hasSaved) PopI18n.setLocale(pgPlatformLang, false);
          }
        }
        if (window.bridge.platform && window.bridge.platform.isExternalLinksAllowed === false) {
          document.documentElement.classList.add('no-external-links');
          ['lobbyPosterBtn', 'playPosterBtn', 'posterCopyBtn', 'needCoinsShareBtn', 'privacyLink'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
          });
        }
      } catch (_) {}
      // Subscribe to lifecycle/audio/pause events BEFORE async storage.get() so focus/audio transitions during boot are never missed
      if (window.bridge.game && window.bridge.game.on) {
        window.bridge.game.on('visibility_state_changed', s => {
          if (s === 'hidden') { syncStorage(true); safeAudioPause(); }
          else safeAudioResume();
        });
      }
      if (window.bridge.platform && window.bridge.platform.on) {
        window.bridge.platform.on('pause_state_changed', p => (p ? safeAudioPause() : safeAudioResume()));
        window.bridge.platform.on('audio_state_changed', enabled => safeAudioMute(!enabled));
      }
      if (window.bridge.platform && typeof window.bridge.platform.isAudioEnabled === 'boolean') {
        safeAudioMute(!window.bridge.platform.isAudioEnabled);
      }
      if (window.bridge.platform && window.bridge.platform.isPaused === true) {
        safeAudioPause();
      }
      if (window.bridge.advertisement && window.bridge.advertisement.interstitialState === 'opened') {
        safeAudioPause();
      }
      if (window.bridge.advertisement && window.bridge.advertisement.on) {
        const onBannerVis = (st) => {
          try { document.documentElement.classList.toggle('has-pg-banner', st === 'shown' && activeScene === 'lobby'); } catch (_) {}
        };
        try { window.bridge.advertisement.on('advanced_banners_state_changed', onBannerVis); } catch (_) {}
        try { window.bridge.advertisement.on('banner_state_changed', onBannerVis); } catch (_) {}
      }
      // Restore cloud save via Playgama Bridge Storage with 350ms fast cap so slow storage never stalls splash-screen dismissal; late arrival still applies via popasmr:cloudsync
      if (window.bridge.storage && window.bridge.storage.get) {
        try {
          const TIMEOUT_SENTINEL = Symbol('storage_timeout');
          const storagePromise = Promise.resolve(window.bridge.storage.get([CLOUD_KEY]))
            .then(data => {
              const cloudVal = Array.isArray(data) ? data[0] : data;
              if (cloudVal) {
                applyCloudSnapshot(cloudVal);
              } else {
                syncStorage(true);
              }
              return data;
            })
            .catch(() => null);
          await Promise.race([
            storagePromise,
            new Promise(resolve => setTimeout(() => resolve(TIMEOUT_SENTINEL), 350)),
          ]);
        } catch (_) {}
      }
      if (window.bridge.platform && typeof window.bridge.platform.isAudioEnabled === 'boolean') {
        safeAudioMute(!window.bridge.platform.isAudioEnabled);
      }
      pgReady = true;
      sendPgGameReady();
      flushPendingEvents();
      syncBannerForScene(activeScene);
      try { window.__POP_SDK_SYNCED = true; window.dispatchEvent(new CustomEvent('popasmr:sdksync')); } catch (_) {}
    } catch (_) {
      pgBridgeInited = true;
      pgReady = true;
      sendPgGameReady();
      flushPendingEvents();
      try { window.__POP_SDK_SYNCED = true; window.dispatchEvent(new CustomEvent('popasmr:sdksync')); } catch (_) {}
    }
  }

  async function initPoki() {
    if (pokiInited || typeof window.PokiSDK === 'undefined' || !window.PokiSDK) return;
    pokiInited = true;
    try {
      await window.PokiSDK.init();
      window.PokiSDK.gameLoadingFinished && window.PokiSDK.gameLoadingFinished();
    } catch (_) {}
  }

  function cgEmitStart() {
    if (!cgReady) return;
    if (cgPendingStopTimer) { clearTimeout(cgPendingStopTimer); cgPendingStopTimer = null; }
    if (cgPendingStartTimer) { clearTimeout(cgPendingStartTimer); cgPendingStartTimer = null; }
    if (cgGameplayActive) return;
    const now = Date.now();
    const wait = 450 - (now - cgLastSignalTs);
    if (wait > 0) {
      cgPendingStartTimer = setTimeout(() => {
        cgPendingStartTimer = null;
        if (inGameplay && !cgGameplayActive) cgEmitStart();
      }, wait);
      return;
    }
    cgGameplayActive = true;
    cgLastSignalTs = now;
    try {
      if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game && window.CrazyGames.SDK.game.gameplayStart) {
        window.CrazyGames.SDK.game.gameplayStart();
      }
    } catch (_) {}
  }

  function cgEmitStop(immediate) {
    if (!cgReady) return;
    if (cgPendingStartTimer) { clearTimeout(cgPendingStartTimer); cgPendingStartTimer = null; }
    if (cgPendingStopTimer) { clearTimeout(cgPendingStopTimer); cgPendingStopTimer = null; }
    if (!cgGameplayActive) return;
    const doStop = () => {
      if (!cgGameplayActive) return;
      cgGameplayActive = false;
      cgLastSignalTs = Date.now();
      try {
        if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game && window.CrazyGames.SDK.game.gameplayStop) {
          window.CrazyGames.SDK.game.gameplayStop();
        }
      } catch (_) {}
    };
    if (immediate) {
      doStop();
    } else {
      cgPendingStopTimer = setTimeout(() => {
        cgPendingStopTimer = null;
        if (!inGameplay) doStop();
      }, 650);
    }
  }

  function gameplayStart() {
    lastToyEnterTs = Date.now();
    if (inGameplay) return;
    inGameplay = true;
    try {
      cgEmitStart();
      if (window.PokiSDK && window.PokiSDK.gameplayStart) window.PokiSDK.gameplayStart();
    } catch (_) {}
  }

  function gameplayStop(immediate) {
    if (!inGameplay) {
      if (immediate) cgEmitStop(true);
      return;
    }
    inGameplay = false;
    try {
      cgEmitStop(!!immediate);
      if (window.PokiSDK && window.PokiSDK.gameplayStop) window.PokiSDK.gameplayStop();
    } catch (_) {}
  }

  function maybeShowInterstitial(reason) {
    if (adBusy) return false;
    const now = Date.now();
    // Playgama Best Practices: keep the player's first onboarding toy/level completely ad-free (progression-based, zero custom cooldown timers)
    const isFirstOnboarding = sessionToysOpened <= 1 && puzzleWinsCount <= 1;
    if (isFirstOnboarding) return false;

    // 1. Playgama Bridge Interstitial — delegate cooldown timing to Bridge per Playgama Rule 2.1.2, with loading-aware watchdog
    if (pgReady && typeof window.bridge !== 'undefined' && window.bridge && window.bridge.advertisement && window.bridge.advertisement.showInterstitial) {
      if (window.bridge.advertisement.isInterstitialSupported === false) return false;
      const isNaturalBreak = reason === 'puzzle_complete' || reason === 'toy_restart' || reason === 'back_to_lobby' || reason === 'toy_switch' || reason === 'level_completed';
      if (!isNaturalBreak) return false;
      adBusy = true;
      lastInterstitialTs = now;
      const wasInGameplay = inGameplay;
      gameplayStop(true);
      let opened = false;
      let done = false;
      let watchdog = null;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(watchdog);
        adBusy = false;
        safeFocusIframe();
        safeAudioResume();
        if (wasInGameplay && activeScene !== 'lobby') gameplayStart();
        try { window.bridge.advertisement.off && window.bridge.advertisement.off('interstitial_state_changed', onState); } catch (_) {}
      };
      watchdog = setTimeout(() => { if (!opened) finish(); }, 7500);
      const onState = state => {
        if (state === 'loading') {
          clearTimeout(watchdog);
          watchdog = setTimeout(() => { if (!opened) finish(); }, 14000);
        }
        if (state === 'opened') { opened = true; clearTimeout(watchdog); safeAudioPause(); }
        if (state === 'closed' || state === 'failed') finish();
      };
      try {
        window.bridge.advertisement.on && window.bridge.advertisement.on('interstitial_state_changed', onState);
        window.bridge.advertisement.showInterstitial(reason || 'level_completed');
        return true;
      } catch (_) { finish(); }
    }

    // Non-Bridge portals: enforce gentle onboarding grace + cooldown
    if (now - bootTs < FIRST_AD_GRACE_MS) return false;
    if (lastInterstitialTs && now - lastInterstitialTs < INTERSTITIAL_CD_MS) return false;
    if (lastToyEnterTs && now - lastToyEnterTs < 15000) return false;

    // 2. CrazyGames Midgame Interstitial
    if (typeof window.CrazyGames !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad && window.CrazyGames.SDK.ad.requestAd) {
      adBusy = true;
      lastInterstitialTs = now;
      const wasInGameplay = inGameplay;
      gameplayStop(true);
      safeAudioPause();
      const resumeAfter = () => { adBusy = false; safeAudioResume(); if (wasInGameplay && activeScene !== 'lobby') gameplayStart(); };
      try {
        window.CrazyGames.SDK.ad.requestAd('midgame', {
          adStarted: () => safeAudioPause(),
          adFinished: resumeAfter,
          adError: resumeAfter,
        });
        return true;
      } catch (_) { resumeAfter(); }
    }

    // 3. YouTube Playables Interstitial
    if (typeof window.ytgame !== 'undefined' && window.ytgame && window.ytgame.ads && window.ytgame.ads.requestInterstitialAd) {
      adBusy = true;
      lastInterstitialTs = now;
      safeAudioPause();
      window.ytgame.ads.requestInterstitialAd().then(() => {
        adBusy = false; safeAudioResume();
      }).catch(() => {
        adBusy = false; safeAudioResume();
      });
      return true;
    }

    // 4. Poki Commercial Break
    if (typeof window.PokiSDK !== 'undefined' && window.PokiSDK && window.PokiSDK.commercialBreak) {
      adBusy = true;
      lastInterstitialTs = now;
      const wasInGameplay = inGameplay;
      gameplayStop(true);
      safeAudioPause();
      const resumeAfter = () => { adBusy = false; safeAudioResume(); if (wasInGameplay && activeScene !== 'lobby') gameplayStart(); };
      window.PokiSDK.commercialBreak().then(resumeAfter).catch(resumeAfter);
      return true;
    }

    return false;
  }

  function showRewardedAd({ rewardName, title, onReward, onToast, onCancel, onFallback }) {
    if (adBusy) return true;

    // 1. YouTube Playables Rewarded Ad (SDK resolves void/true on completion; requires clean ASCII reward ID)
    if (typeof window.ytgame !== 'undefined' && window.ytgame && window.ytgame.ads && typeof window.ytgame.ads.requestRewardedAd === 'function') {
      adBusy = true;
      safeAudioPause();
      const ytRewardId = (title && /涡轮|喷头|Turbo/i.test(title)) ? 'turbo-booster-20s'
        : (title && /锤|敲碎|果刀|切开|Hammer|Blade|Slice/i.test(title)) ? 'hammer-revive-3'
        : (title && /复活|护盾|清孔|磁铁|空罐/i.test(title)) ? 'puzzle-booster'
        : (title && /解锁|Unlock/i.test(title)) ? 'unlock-exclusive-toy'
        : 'free-gems-60';
      window.ytgame.ads.requestRewardedAd(ytRewardId).then(earned => {
        adBusy = false; safeAudioResume();
        if (earned !== false) { lastInterstitialTs = Date.now(); onReward && onReward(); }
        else { onToast && onToast('Watch the full ad to claim your reward 🎬'); onCancel && onCancel('abort'); }
      }).catch(() => {
        adBusy = false; safeAudioResume();
        onToast && onToast('Ad unavailable right now, please try again');
        onCancel && onCancel('error');
      });
      return true;
    }

    // 2. Playgama Bridge v2 Rewarded Ad (reward ONLY on 'rewarded' per Rule 2.2.5 + watchdog to prevent adBusy lockup)
    if (pgReady && typeof window.bridge !== 'undefined' && window.bridge && window.bridge.advertisement && window.bridge.advertisement.showRewarded) {
      if (window.bridge.advertisement.isRewardedSupported === false) {
        onToast && onToast('Ad unavailable right now, please try again');
        onCancel && onCancel('unsupported');
        return true;
      }
      adBusy = true;
      let handled = false;
      let opened = false;
      let done = false;
      const wasInGameplay = inGameplay;
      gameplayStop(true);
      const finish = (st) => {
        if (done) return;
        done = true;
        clearTimeout(watchdog);
        adBusy = false;
        safeFocusIframe();
        safeAudioResume();
        if (wasInGameplay && activeScene !== 'lobby') gameplayStart();
        try { window.bridge.advertisement.off && window.bridge.advertisement.off('rewarded_state_changed', onState); } catch (_) {}
        if (st === 'failed' && !handled) { onToast && onToast('Ad unavailable right now, please try again'); onCancel && onCancel('error'); }
        else if (st === 'closed' && !handled) { onToast && onToast('Watch the full ad to claim your reward 🎬'); onCancel && onCancel('abort'); }
      };
      let watchdog = setTimeout(() => { if (!opened) finish('failed'); }, 8000);
      const onState = state => {
        if (state === 'loading') {
          clearTimeout(watchdog);
          watchdog = setTimeout(() => { if (!opened) finish('failed'); }, 15000);
        }
        if (state === 'opened') { opened = true; clearTimeout(watchdog); safeAudioPause(); }
        if (state === 'rewarded') { handled = true; lastInterstitialTs = Date.now(); onReward && onReward(); syncStorage(true); }
        if (state === 'closed' || state === 'failed') finish(state);
      };
      try {
        window.bridge.advertisement.on && window.bridge.advertisement.on('rewarded_state_changed', onState);
        const placement = (title && /Turbo Next|Mega-Wash|涡轮预装/i.test(title)) ? 'turbo_next'
          : (title && /Double|翻倍|Bonus/i.test(title)) ? 'double_bonus'
          : (title && /涡轮|喷头|Turbo/i.test(title)) ? 'turbo_booster'
          : (title && /锤|敲碎|果刀|切开|Hammer|Blade|Slice/i.test(title)) ? 'hammer_revive'
          : (title && /复活|护盾|清孔|磁铁|空罐|Revive/i.test(title)) ? 'puzzle_booster'
          : 'free_gems';
        window.bridge.advertisement.showRewarded(placement);
        return true;
      } catch (_) { finish('failed'); }
    }

    // 3. CrazyGames SDK v3 Rewarded Ad
    if (typeof window.CrazyGames !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad && window.CrazyGames.SDK.ad.requestAd) {
      adBusy = true;
      const wasInGameplay = inGameplay;
      gameplayStop(true);
      safeAudioPause();
      const restorePlay = () => { adBusy = false; safeAudioResume(); if (wasInGameplay && activeScene !== 'lobby') gameplayStart(); };
      try {
        window.CrazyGames.SDK.ad.requestAd('rewarded', {
          adStarted: () => safeAudioPause(),
          adFinished: () => {
            restorePlay();
            lastInterstitialTs = Date.now();
            onReward && onReward();
          },
          adError: (err) => {
            restorePlay();
            const code = (err && typeof err === 'object') ? (err.code || '') : String(err || '');
            const msg = (err && typeof err === 'object') ? (err.message || '') : '';
            if (code === 'adsDisabled' || /basic launch|adsDisabled/i.test(code + ' ' + msg)) {
              onReward && onReward();
              return;
            }
            onToast && onToast('Ad unavailable right now, please try again');
            onCancel && onCancel('error');
          },
        });
        return true;
      } catch (_) { restorePlay(); }
    }

    // 4. Poki SDK Rewarded Break
    if (typeof window.PokiSDK !== 'undefined' && window.PokiSDK && window.PokiSDK.rewardedBreak) {
      adBusy = true;
      const wasInGameplay = inGameplay;
      gameplayStop(true);
      safeAudioPause();
      const restorePlay = () => { adBusy = false; safeAudioResume(); if (wasInGameplay && activeScene !== 'lobby') gameplayStart(); };
      window.PokiSDK.rewardedBreak().then(success => {
        restorePlay();
        if (success) { lastInterstitialTs = Date.now(); onReward && onReward(); }
        else onToast && onToast('Watch the full ad to claim your reward 🎬');
      }).catch(() => {
        restorePlay();
        onToast && onToast('Ad unavailable right now, please try again');
      });
      return true;
    }

    // Production overseas portals must NEVER fall back to fake mock ads
    if (platform !== 'web') {
      onToast && onToast('Ad unavailable right now, please try again');
      return true;
    }
    return false;
  }

  function boot() { applyPlatformUiPolicy(); initYouTube(); initCrazyGames(); initPlaygama(); initPoki(); startPerfSampler(); }
  // Start Bridge init immediately (core_bundle sits at bottom of <body> so DOM already exists; never wait behind sync canvas init!)
  boot();

  return {
    platform,
    buildVersion: BUILD_VERSION,
    gameplayStart,
    gameplayStop,
    maybeShowInterstitial,
    showRewardedAd,
    isRewardedSupported,
    syncBannerForScene,
    trackEvent,
    setScene,
    lobbyReady,
    lockedToyClicked,
    markInteraction,
    markToyOpened,
    levelStart,
    levelComplete,
    levelFail,
    toySessionEnd,
    shopOpened,
    syncStorage,
    get platformLang() { return pgPlatformLang; },
  };
})();


;/*=== app.js ===*/
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escHtml = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ESC_MAP[ch]);

  // 6 大分类 · 52+ 款解压玩具陈列目录（含高拟真脆皮捏捏 + 拟真史莱姆 + 100T 液压机 + 弹弓打瓶 + 激励解锁位）
  const CATALOG = [
    // --- 🍓 脆皮捏捏 & 冰晶壳（19 款 · 咸鸭蛋#1、黑糖珍珠#2、糯玉米#3限定、蛋黄酥#4、冰糖雪球#5；烤年糕与史莱姆置后）---
    { id: 'sq_duckegg', cat: 'squishy', toy: 'squishy', sub: 'sq_duckegg', name: '流油咸鸭蛋', desc: '凹凸蜡壳 · 红心咸蛋流油', tag: '爆款', bg: 'linear-gradient(145deg,#FFF0E0,#FFD1A8)', img: 'assets/sq_duckegg.webp' },
    { id: 'sq_boba', cat: 'squishy', toy: 'squishy', sub: 'sq_boba', name: '黑糖珍珠捏', desc: 'Q弹软糯 · 满袋油亮黑珍珠', tag: '珍珠', bg: 'linear-gradient(145deg,#FFF4E6,#EAD2B8)', img: 'assets/sq_boba.webp' },
    { id: 'sq_corn', cat: 'squishy', toy: 'squishy', sub: 'sq_corn', name: '爆浆糯玉米', desc: '玉米奶浆爆裂 · 满袋嫩玉米粒', tag: '限定', bg: 'linear-gradient(145deg,#FFF8D6,#FFE799)', img: 'assets/sq_corn.webp', adLock: true, unlockCost: 120, playCost: 15 },
    { id: 'sq_yolk', cat: 'squishy', toy: 'squishy', sub: 'sq_yolk', name: '流心蛋黄酥', desc: '芝麻脆皮 · 金沙流心', tag: '王牌', bg: 'linear-gradient(145deg,#FFF3DA,#FFE0A8)', img: 'assets/sq_yolk.webp' },
    { id: 'sq_hawthorn', cat: 'squishy', toy: 'squishy', sub: 'sq_hawthorn', name: '冰糖雪球', desc: '糖霜晶粒 · 冰糖脆响', tag: '清脆', bg: 'linear-gradient(145deg,#FFE6EC,#FFC8D6)', img: 'assets/sq_hawthorn.webp' },
    { id: 'sq_orange', cat: 'squishy', toy: 'squishy', sub: 'sq_orange', name: '脆皮砂糖橘', desc: '软瓣多汁 · 酸甜爆汁橘肉', tag: '爆汁', bg: 'linear-gradient(145deg,#FFF1DB,#FFCC8A)', img: 'assets/sq_orange.webp' },
    { id: 'sq_flower', cat: 'squishy', toy: 'squishy', sub: 'sq_flower', name: '冰晶山茶花', desc: '霜白冰晶花瓣 · 花蜜拉丝', tag: '限定', bg: 'linear-gradient(145deg,#FFE8F0,#FFD1E3)', img: 'assets/sq_flower.webp', adLock: true, unlockCost: 120, playCost: 15 },
    { id: 'sq_bagel', cat: 'squishy', toy: 'squishy', sub: 'sq_bagel', name: '脆皮巧贝果', desc: '厚巧脆壳 · 锯齿分层掰块', tag: '掰断', bg: 'linear-gradient(145deg,#F6EAE0,#E5CEBC)', img: 'assets/sq_bagel.webp' },
    { id: 'sq_grape', cat: 'squishy', toy: 'squishy', sub: 'sq_grape', name: '爆汁青提', desc: '薄皮多汁 · 8 颗青提爆汁', tag: '多汁', bg: 'linear-gradient(145deg,#E6FAEC,#C9F2D4)', img: 'assets/sq_grape.webp' },
    { id: 'sq_icegem', cat: 'squishy', toy: 'squishy', sub: 'sq_icegem', name: '冰晶琥珀糖', desc: '冰晶糖霜碎裂 · 晶冻拉丝', tag: '限定', bg: 'linear-gradient(145deg,#E0F7FF,#F3E5FF)', img: 'assets/sq_icegem.webp', adLock: true, unlockCost: 120, playCost: 15 },
    { id: 'sq_friedegg', cat: 'squishy', toy: 'squishy', sub: 'sq_friedegg', name: '流心荷包蛋', desc: 'Q弹蛋白 · 溏心太阳蛋黄', tag: '流心', bg: 'linear-gradient(145deg,#FFF9DB,#FFE499)', img: 'assets/sq_friedegg.webp' },
    { id: 'sq_blueberry', cat: 'squishy', toy: 'squishy', sub: 'sq_blueberry', name: '爆浆蓝莓', desc: '双排 8 颗 · 紫浆爆满袋', tag: '爆浆', bg: 'linear-gradient(145deg,#ECE8FF,#D6CDFF)', img: 'assets/sq_blueberry.webp' },
    { id: 'sq_cookie', cat: 'squishy', toy: 'squishy', sub: 'sq_cookie', name: '酥脆曲奇', desc: '咔嚓掰断成块 · 掉满脆渣', tag: '掰断', bg: 'linear-gradient(145deg,#FBEAD6,#E8C59B)', img: 'assets/sq_cookie.webp' },
    { id: 'sq_macaron', cat: 'squishy', toy: 'squishy', sub: 'sq_macaron', name: '冰晶马卡龙', desc: '杏仁酥壳咔嚓 · 绵实奶油', tag: '酥壳', bg: 'linear-gradient(145deg,#FFF0F5,#E8F9F0)', img: 'assets/sq_macaron.webp' },
    { id: 'sq_guava', cat: 'squishy', toy: 'squishy', sub: 'sq_guava', name: '奶油芭乐', desc: '粉绿渐变 · 拉丝慢回弹', tag: '拉丝', bg: 'linear-gradient(145deg,#FFEBF1,#E3F7D5)', img: 'assets/sq_guava.webp' },
    { id: 'sq_bread', cat: 'squishy', toy: 'squishy', sub: 'sq_bread', name: '蜂蜜小面包', desc: '深陷指印 · 松软慢回弹', tag: '凹陷', bg: 'linear-gradient(145deg,#FFF2DC,#F6D39B)', img: 'assets/sq_bread.webp' },
    { id: 'sq_taro', cat: 'squishy', toy: 'squishy', sub: 'sq_taro', name: '芋泥奶酪球', desc: '软糯绵密 · 超长奶酪拉丝', tag: '芋泥', bg: 'linear-gradient(145deg,#F5EEFA,#E6D6F2)', img: 'assets/sq_taro.webp' },
    { id: 'sq_mochi', cat: 'squishy', toy: 'squishy', sub: 'sq_mochi', name: '芝士烤年糕', desc: '两半拉开 · 芝士瀑布拉丝', tag: '拉丝', bg: 'linear-gradient(145deg,#FFF7E8,#F0DCC0)', img: 'assets/sq_mochi.webp' },
    { id: 'slime', cat: 'squishy', toy: 'slime', name: '拟真史莱姆', desc: '冰淇淋厚膏 · 自由加珠子亮粉', tag: '5材质', bg: 'linear-gradient(145deg,#FFF5E0,#FFE8F0)', img: 'assets/cv_slime.webp', cover: true },

    // --- 🌿 写实美食 & 强迫症馆（16 款 · 冰糖葫芦#1、手剥玉米#2、镰刀割韭菜#3、限定榨汁机#4、爆米花#7；复古火漆印章置后）---
    { id: 'food_tanghulu', cat: 'ocd', toy: 'food', sub: 'tanghulu', name: '冰糖葫芦', desc: '铜锅熬糖 · 晶莹脆壳咔嚓咬', tag: '热门', bg: 'linear-gradient(145deg,#FFF1E6,#FFD2B8)', img: 'assets/cv_tanghulu.webp', cover: true, playCost: 15 },
    { id: 'food_corn_peel', cat: 'ocd', toy: 'food', sub: 'corn_peel', name: '手剥玉米粒', desc: '117粒啵嗒剥空 · 露蜂窝玉米芯', tag: '爆款', bg: 'linear-gradient(145deg,#FFF9D6,#FDE68A)', img: 'assets/cv_corn_peel.webp', cover: true, playCost: 15 },
    { id: 'ocd_chives', cat: 'ocd', toy: 'ocd', sub: 'chives', name: '镰刀割韭菜', desc: '湿土晨露 · 一茬接一茬', tag: '热门', bg: 'linear-gradient(145deg,#DCFCE7,#86EFAC)', img: 'assets/cv_chives.webp', cover: true },
    { id: 'kit_blender', cat: 'ocd', toy: 'kitchen', sub: 'blender', name: '破壁榨汁机', desc: '投鲜果冰块 · 高速旋涡打奶昔', tag: '限定', bg: 'linear-gradient(145deg,#FFF0F3,#FDE8D8)', img: 'assets/cv_blender.webp', cover: true, adLock: true, unlockCost: 120, playCost: 15 },
    { id: 'craft_tape', cat: 'ocd', toy: 'craft', sub: 'tape', name: '撕封箱胶带', desc: '瓦楞快递箱 · 真开箱蹦3D盲盒', tag: '超爽', bg: 'linear-gradient(145deg,#F3E6D3,#DFC4A0)', img: 'assets/cv_tape.webp', cover: true, playCost: 10 },
    { id: 'kit_egg', cat: 'ocd', toy: 'kitchen', sub: 'egg', name: '碗沿敲鸡蛋', desc: '咔嗒磕裂蛋壳 · 滑出Q弹金蛋黄', tag: '磕蛋', bg: 'linear-gradient(145deg,#FFF7E6,#F2E1C9)', img: 'assets/cv_egg.webp', cover: true, playCost: 10 },
    { id: 'ex_popcorn', cat: 'ocd', toy: 'extra', sub: 'popcorn', name: '噼啪爆米花', desc: '黄油铜锅加热 · 4 口味满锅连爆', tag: '限定', bg: 'linear-gradient(145deg,#FFF7ED,#FED7AA)', img: 'assets/cv_ex_popcorn.webp', cover: true, isNew: true, adLock: true, unlockCost: 120, playCost: 10 },
    { id: 'craft_mochi_pound', cat: 'ocd', toy: 'craft', sub: 'mochi_pound', name: '木槌打麻糍', desc: '花岗岩臼咚噗叽 · 黄豆粉软糯', tag: '好评', bg: 'linear-gradient(145deg,#FFF4E0,#EED4AE)', img: 'assets/cv_mochi_pound.webp', cover: true, playCost: 15 },
    { id: 'kit_peel', cat: 'ocd', toy: 'kitchen', sub: 'peel', name: '削果皮/蔬菜', desc: '3D不锈钢刨刀 · 削出超长卷皮', tag: '刨皮', bg: 'linear-gradient(145deg,#FFF3E4,#F6DEC4)', img: 'assets/cv_peel.webp', cover: true, playCost: 15 },
    { id: 'veggie_prep', cat: 'ocd', toy: 'veggie_prep', name: '田园切择菜', desc: '4档切薄黄瓜/莲藕 · 撕豆筋掐银芽', tag: '切菜', bg: 'linear-gradient(145deg,#F3EDE6,#E2D5C5)', img: 'assets/cv_veggie.webp', cover: true, playCost: 15 },
    { id: 'craft_pencil', cat: 'ocd', toy: 'craft', sub: 'pencil', name: '削铅笔工坊', desc: '3D卷笔刀 · 小刀手削雪松屑', tag: '双模式', bg: 'linear-gradient(145deg,#E6F6F0,#B8E6D6)', img: 'assets/cv_pencil.webp', cover: true, playCost: 15 },
    { id: 'ocd_ticket', cat: 'ocd', toy: 'ocd', sub: 'ticket', name: '撕棉质票根', desc: '22孔打孔 · 嘶啦撕断', tag: '声控', bg: 'linear-gradient(145deg,#DCECEB,#B5D3D1)', img: 'assets/cv_ocd_ticket.webp', cover: true },
    { id: 'grinder_lab', cat: 'ocd', toy: 'grinder_lab', name: '古法研磨工坊', desc: '瓷盘擦山药 · 手摇磨咖啡/擂钵', tag: '研磨', bg: 'linear-gradient(145deg,#F7F1E7,#E6DAC7)', img: 'assets/cv_grinder.webp', cover: true, playCost: 15 },
    { id: 'ocd_tangerine', cat: 'ocd', toy: 'ocd', sub: 'tangerine', name: '剥橘子白丝', desc: '撕净橘络 · 晶莹果肉', tag: '强迫症', bg: 'linear-gradient(145deg,#FFF3DB,#FFD8A8)', img: 'assets/cv_ocd_tangerine.webp', cover: true },
    { id: 'ocd_peas', cat: 'ocd', toy: 'ocd', sub: 'peas', name: '银叉串青豆', desc: '骨瓷滚豆 · 笔直串满', tag: '极舒适', bg: 'linear-gradient(145deg,#EEF6E6,#D5ECC2)', img: 'assets/cv_ocd_peas.webp', cover: true },
    { id: 'ex_wax_seal', cat: 'ocd', toy: 'extra', sub: 'wax_seal', name: '复古火漆印章', desc: '混色大理石蜡 · 精雕浮雕+24K描金', tag: '限定', bg: 'linear-gradient(145deg,#FDF2F8,#FDE6D8)', img: 'assets/cv_ex_wax.webp', cover: true, isNew: true, adLock: true, unlockCost: 120 },

    // --- 🔪 星球切面 & 3D鲜果（9 款 · 限定水晶果第3位、月球第5位即见，3D 鲜果自由切置本系列末尾）---
    { id: 'sl_earth', cat: 'slice', toy: 'slice', sub: 'earth', name: '砍地球地核', desc: '3D 立体横截面 · 熔岩内核', tag: '横截面', bg: 'linear-gradient(145deg,#1D3557,#14213D)', img: 'assets/cv_earth.webp', cover: true, dark: true, playCost: 20 },
    { id: 'sl_glass_fruit', cat: 'slice', toy: 'slice', sub: 'glass_fruit', name: '水晶玻璃果', desc: '3D 冰晶棱镜 · 叮咔劈裂', tag: '限定', bg: 'linear-gradient(145deg,#121A32,#272052)', img: 'assets/fr_crystal.webp', dark: true, adLock: true, unlockCost: 140, playCost: 20 },
    { id: 'sl_soap', cat: 'slice', toy: 'slice', sub: 'soap', name: '彩虹刨肥皂', desc: '千层手工皂 · 3D 螺旋肥皂卷', tag: '肥皂卷', bg: 'linear-gradient(145deg,#FFE4EE,#D9F7EE)', img: 'assets/cv_soap.webp', cover: true },
    { id: 'ex_eraser', cat: 'slice', toy: 'extra', sub: 'eraser', name: '丝滑切橡皮', desc: '真实橡胶阻尼慢切 · 彩虹夹心卷片', tag: '阻尼切', bg: 'linear-gradient(145deg,#F1F5F9,#FCE7F3)', img: 'assets/cv_ex_eraser.webp', cover: true, isNew: true, playCost: 10 },
    { id: 'sl_moon', cat: 'slice', toy: 'slice', sub: 'moon', name: '砍月球月核', desc: '立体地质切面 · 月壳直切月核', tag: '限定', bg: 'linear-gradient(145deg,#1F2937,#0F172A)', img: 'assets/cv_moon.webp', cover: true, dark: true, adLock: true, unlockCost: 150, playCost: 20 },
    { id: 'sl_animal', cat: 'slice', toy: 'slice', sub: 'animal', name: '软陶猜动物', desc: '越切越清晰 · 6 款图鉴', tag: '猜谜', bg: 'linear-gradient(145deg,#FFE8F0,#FFF3D6)', img: 'assets/cv_clay_animal.webp', cover: true },
    { id: 'sl_coconut', cat: 'slice', toy: 'slice', sub: 'coconut', name: '完美鲜椰子', desc: '硬壳白肉 · 椰汁飞溅', tag: '清脆', bg: 'linear-gradient(145deg,#F4E6D4,#E0C7A8)', img: 'assets/cv_coconut.webp', cover: true },
    { id: 'sl_glass', cat: 'slice', toy: 'slice', sub: 'glass', name: '琉璃玻璃块', desc: '折射棱镜 · 叮咔脆响', tag: '玻璃', bg: 'linear-gradient(145deg,#273142,#1B2230)', img: 'assets/cv_glass_block.webp', cover: true, dark: true },
    { id: 'sl_fruits', cat: 'slice', toy: 'slice', sub: 'watermelon', name: '3D 鲜果自由切', desc: '9 款鲜果二级分类 · 爆汁/拉丝/水晶', tag: '9款鲜果', bg: 'linear-gradient(145deg,#FFE4E9,#C8F5D4)', img: 'assets/fr_watermelon.webp', playCost: 15 },

    // --- ⚡ 热门新品 & 烧脑闯关馆（#1 阳光真猫客厅 -> #2 深度清洁8件套免费 -> #3 合成大西瓜 -> #4 悬崖搭桥 -> #5 拧螺丝 -> #6 糖果分类）---
    { id: 'cat_room',  cat: 'challenge', toy: 'cat_room', name: '阳光真猫客厅', desc: '小灰灰/金点点/糯米/墨墨 · 撸猫呼噜ASMR', tag: '真猫', bg: 'linear-gradient(145deg,#FFF6EA,#F4DFC8)', img: 'assets/cv_cat_room.webp', cover: true, isNew: true, playCost: 0 },
    { id: 'ch_clean',  cat: 'challenge', toy: 'challenge', sub: 'clean',  name: '深度清洁修复', desc: '刮泥/刷泡/高压水枪 · 8件写实好物翻新', tag: '王牌', bg: 'linear-gradient(145deg,#E0F2FE,#BAE6FD)', img: 'assets/cv_ch_clean.webp',  cover: true, isNew: true, playCost: 15 },
    { id: 'ch_merge',  cat: 'challenge', toy: 'challenge', sub: 'merge',  name: '合成大西瓜',   desc: '写实爆汁鲜果滚落 · 10 阶连合大瓜', tag: '上头',   bg: 'linear-gradient(145deg,#FEF9C3,#FDE68A)', img: 'assets/cv_ch_merge.webp',  cover: true, isNew: true, playCost: 10 },
    { id: 'ch_bridge', cat: 'challenge', toy: 'challenge', sub: 'bridge', name: '悬崖搭桥挑战', desc: '长按伸杆搭竹桥 · 侧视萌鸭无尽闯关', tag: '热门',   bg: 'linear-gradient(145deg,#E0F2FE,#FEF08A)', img: 'assets/cv_ch_bridge.webp', cover: true, isNew: true, playCost: 15 },
    { id: 'ch_screw',  cat: 'challenge', toy: 'challenge', sub: 'screw',  name: '拧螺丝救萌鸭', desc: '3D 亚克力多层锁板 · 6 关烧脑救援', tag: '烧脑',   bg: 'linear-gradient(145deg,#FFF3DC,#FDE0A6)', img: 'assets/cv_ch_screw.webp',  cover: true, isNew: true, playCost: 15 },
    { id: 'ch_sort',   cat: 'challenge', toy: 'challenge', sub: 'sort',   name: '糖果挑拣分类', desc: '法式玻璃罐手作糖 · 6关盲层挑战',   tag: '益智',   bg: 'linear-gradient(145deg,#FCE7F3,#E9D5FF)', img: 'assets/cv_ch_sort.webp',   cover: true, isNew: true, playCost: 10 },

    // --- 💥 液压 · 泡泡 · 弹弓（10 款 · 限定100T液压机第3位、巨型气球第5位、弹弓第7位高曝光！）---
    { id: 'press', cat: 'press', toy: 'press', name: '100T 液压机', desc: '汽水罐/水晶球/口红/粉笔/花泥', tag: '限定', bg: 'linear-gradient(145deg,#E4F3E7,#D9C2A7)', img: 'assets/cv_press.webp', cover: true, adLock: true, unlockCost: 150, playCost: 20 },
    { id: 'bubble', cat: 'press', toy: 'bubble', name: '无限泡泡纸', desc: '透明泡泡膜 & 彩虹按按乐', tag: '啪啪', bg: 'linear-gradient(145deg,#E6F4FF,#FCE7F3)', img: 'assets/cv_bubble.webp', cover: true, playCost: 10 },
    { id: 'balloon_water', cat: 'press', toy: 'balloon', sub: 'waterball', name: '扎爆大水球', desc: '水波荡漾 · 扎破炸满屏清凉水花', tag: '炸水球', bg: 'linear-gradient(145deg,#D8F3FF,#9BE4FF)', img: 'assets/cv_balloon_water.webp', cover: true, playCost: 15 },
    { id: 'ex_bubble_blow', cat: 'press', toy: 'extra', sub: 'bubble_blow', name: '梦幻吹泡泡', desc: '晶透虹彩肥皂泡 · 3款珠光棒连戳', tag: '彩虹泡', bg: 'linear-gradient(145deg,#E0F2FE,#FCE7F3)', img: 'assets/cv_ex_bubble.webp', cover: true, isNew: true, playCost: 10 },
    { id: 'balloon_giant', cat: 'press', toy: 'balloon', sub: 'giant', name: '巨型黄气球', desc: '超大气球 · 吹到饱满一针炸彩带', tag: '限定', bg: 'linear-gradient(145deg,#FFF8B8,#FFE066)', img: 'assets/cv_balloon_giant.webp', cover: true, adLock: true, unlockCost: 120, playCost: 20 },
    { id: 'balloon', cat: 'press', toy: 'balloon', sub: 'beads', name: '气球水宝宝', desc: '68 颗水宝宝 · 打气扎针满屏爆', tag: '水宝宝', bg: 'linear-gradient(145deg,#FFE8F0,#D8F3FF)', img: 'assets/cv_orbeez.webp', cover: true, playCost: 10 },
    { id: 'slingshot', cat: 'press', toy: 'slingshot', sub: 'mix', name: '弹弓打瓶子', desc: '弹珠/钢珠打彩沙罐·空瓶·锡罐·陶罐', tag: '限定', bg: 'linear-gradient(145deg,#FAF3EA,#EFE6D8)', img: 'assets/cv_slingshot.webp', cover: true, adLock: true, unlockCost: 150, playCost: 20 },
    { id: 'grapes', cat: 'press', toy: 'grapes', name: '翡翠海葡萄', desc: '压板一压一放 · 脆爆连响', tag: '脆响', bg: 'linear-gradient(145deg,#E2F8E9,#BCECD0)', img: 'assets/cv_grapes.webp', cover: true, playCost: 10 },
    { id: 'snap_sticks', cat: 'press', toy: 'snap_sticks', name: '掰粉笔 & 树枝', desc: '脆白/彩粉笔 · 枯枝竹节咔嚓断', tag: '咔嚓', bg: 'linear-gradient(145deg,#F7F1E8,#E6D8C5)', img: 'assets/cv_snap.webp', cover: true, playCost: 10 },
    { id: 'sen_nuts', cat: 'press', toy: 'sensory', sub: 'nuts', name: '捏碎干果壳', desc: '核桃/开心果/板栗 · 嘎嘣爆壳出仁', tag: '爆壳', bg: 'linear-gradient(145deg,#F6ECE0,#E8D6C0)', img: 'assets/cv_nuts.webp', cover: true, playCost: 15 },

    // --- 🎨 调色 · 敲冰 · 彩妆（7 款 · 限定敲蓝冰第3位即见，刮眼影置本系列末尾）---
    { id: 'mk_lipstick', cat: 'ice', toy: 'makeup', sub: 'lipstick', name: '丝滑切口红', desc: '奢华金管口红 · 丝绒膏体切片', tag: '切口红', bg: 'linear-gradient(145deg,#FFE4E6,#FECDD3)', img: 'assets/cv_lipstick.webp', cover: true, playCost: 15 },
    { id: 'paint_palette', cat: 'ice', toy: 'paint_palette', name: '治愈调色盘', desc: '水彩晕染 · 奶油膏刮刀 · 矿石研粉', tag: '调色', bg: 'linear-gradient(145deg,#F7F1E8,#EAE0D2)', img: 'assets/cv_palette.webp', cover: true, playCost: 15 },
    { id: 'ice_block', cat: 'ice', toy: 'ice', sub: 'block', name: '敲蓝冰取宝', desc: '砸裂晶莹大冰 · 解冻蓝钻玫瑰', tag: '限定', bg: 'linear-gradient(145deg,#E0F7FF,#BAE6FD)', img: 'assets/cv_ice_block.webp', cover: true, adLock: true, unlockCost: 120, playCost: 15 },
    { id: 'ex_snow_draw', cat: 'ice', toy: 'extra', sub: 'snow_draw', name: '雪地写字画画', desc: '法线真雪原 · 枯枝刻字与6瓣雪花', tag: '踩雪', bg: 'linear-gradient(145deg,#F0F9FF,#DBEAFE)', img: 'assets/cv_ex_snow.webp', cover: true, isNew: true, playCost: 10 },
    { id: 'ice_cup', cat: 'ice', toy: 'ice', sub: 'cup', name: '摇晃脆冰杯', desc: '26 颗冰块叮叮当当碰杯清凉', tag: '冰杯', bg: 'linear-gradient(145deg,#E0F2FE,#C7D2FE)', img: 'assets/cv_ice_cup.webp', cover: true, playCost: 10 },
    { id: 'ice_sheet', cat: 'ice', toy: 'ice', sub: 'sheet', name: '踩碎薄冰面', desc: '咔嚓踩裂冰湖薄冰 · 落水涟漪', tag: '薄冰', bg: 'linear-gradient(145deg,#DBEAFE,#BFDBFE)', img: 'assets/cv_ice_sheet.webp', cover: true, playCost: 10 },
    { id: 'mk_palette', cat: 'ice', toy: 'makeup', sub: 'palette', name: '刮珠光眼影', desc: '金属刮刀刮穿露铁皮 · 珠光粉', tag: '刮彩妆', bg: 'linear-gradient(145deg,#FCE7F3,#F5D0C5)', img: 'assets/cv_mk_palette.webp', cover: true, playCost: 15 },

    // --- 🔥 篝火 · 烛火 · 自然（8 款）---
    { id: 'campfire', cat: 'cyber', toy: 'fire', name: '炉火噼啪听火', desc: '5种纯柴火噼啪 · 可开粉噪音', tag: '助眠', bg: 'linear-gradient(145deg,#221510,#120B08)', img: 'assets/cv_campfire.webp', cover: true, dark: true, playCost: 10 },
    { id: 'nature_env', cat: 'cyber', toy: 'nature_env', name: '自然白噪音', desc: '雨窗开关 · 花田/雪夜/小溪/海浪', tag: '6景助眠', bg: 'linear-gradient(145deg,#18283B,#0E1826)', img: 'assets/cv_nature.webp', cover: true, dark: true, playCost: 10 },
    { id: 'cyber', cat: 'cyber', toy: 'cyber', name: '多巴胺键盘', desc: '麻将音轴 · 磁吸推牌旋钮', tag: '限定', bg: 'linear-gradient(145deg,#181D2C,#0E121E)', img: 'assets/cv_cyber.webp', cover: true, dark: true, adLock: true, unlockCost: 140, playCost: 20 },
    { id: 'candle_asmr', cat: 'cyber', toy: 'candle_asmr', name: '划火柴点烛', desc: '划燃木火柴 · 竹片芯噼啪火星', tag: '助眠', bg: 'linear-gradient(145deg,#241710,#120B08)', img: 'assets/cv_candle.webp', cover: true, dark: true, playCost: 10 },
    { id: 'muyu', cat: 'cyber', toy: 'muyu', name: '禅意手作木鱼', desc: '6 材质拟音 · 功德 +1 静心', tag: '静心', bg: 'linear-gradient(145deg,#F5EFE6,#E6DAC8)', img: 'assets/cv_muyu.webp', cover: true, playCost: 10 },
    { id: 'sen_bell', cat: 'cyber', toy: 'sensory', sub: 'bell', name: '清脆立体摇铃', desc: '果壳摇铃/贝壳风铃/樱花风铃/铜铃', tag: '7款铃', bg: 'linear-gradient(145deg,#F7EFE4,#E8DBC8)', img: 'assets/cv_bell.webp', cover: true, playCost: 10 },
    { id: 'ex_hourglass', cat: 'cyber', toy: 'extra', sub: 'hourglass', name: '星辰流沙漏', desc: '4 材质慢流音效 · 倾斜/磁铁控沙', tag: '助眠', bg: 'linear-gradient(145deg,#1E1B4B,#312E81)', img: 'assets/cv_ex_hourglass.webp', cover: true, dark: true, isNew: true, playCost: 10 },
    { id: 'ex_forge', cat: 'cyber', toy: 'extra', sub: 'forge', name: '熔金锻银烧璃', desc: '蓝焰熔金倒模 · 精雕招财猫/金条', tag: '限定', bg: 'linear-gradient(145deg,#1C1917,#451A03)', img: 'assets/cv_ex_forge.webp', cover: true, dark: true, isNew: true, adLock: true, unlockCost: 150 },

    // --- 🌹 仿真鲜花碾碎馆（4 款 · 蓝紫绣球花第3位限定即见！）---
    { id: 'fl_rose', cat: 'flower', toy: 'flower', sub: 'rose', name: '红丝绒玫瑰', desc: '实拍鲜玫瑰 · 榨出红汁', tag: '实拍花', bg: 'linear-gradient(145deg,#FFE4E9,#F8C2CE)', img: 'assets/fl_rose.webp' },
    { id: 'fl_peony', cat: 'flower', toy: 'flower', sub: 'peony', name: '重瓣鲜牡丹', desc: '实拍重瓣花 · 石杵碾花膏', tag: '实拍花', bg: 'linear-gradient(145deg,#FFF0F5,#FFD6E6)', img: 'assets/fl_peony.webp' },
    { id: 'fl_hydrangea', cat: 'flower', toy: 'flower', sub: 'hydrangea', name: '蓝紫绣球花', desc: '实拍绣球团 · 爆星空紫汁', tag: '限定', bg: 'linear-gradient(145deg,#E6ECFF,#D7CCFF)', img: 'assets/fl_hydrangea.webp', adLock: true, unlockCost: 100 },
    { id: 'fl_sunflower', cat: 'flower', toy: 'flower', sub: 'sunflower', name: '灿烂向日葵', desc: '实拍向日葵 · 碾出金粉蜜', tag: '实拍花', bg: 'linear-gradient(145deg,#FFF6CC,#FFE082)', img: 'assets/fl_sunflower.webp' },
  ];

  const SEC_META = {
    challenge: { title: '⚡ 热门新品 & 烧脑闯关馆', sub: '阳光真猫客厅 · 合成大西瓜 · 深度清洁 · 拧螺丝救萌鸭 · 悬崖搭桥', accent: '#8B5CF6' },
    squishy:   { title: '🍓 脆皮捏捏 & 冰晶壳', sub: '19 款高拟真手作实拍 · 冰晶/薄蜡/珍珠/拉丝', accent: '#FF5C85' },
    ocd:       { title: '🌿 写实美食 & 强迫症馆', sub: '冰糖葫芦 · 手剥玉米 · 爆米花 · 火漆印章 · 撕胶带', accent: '#16A34A' },
    slice:     { title: '🔪 星球切面 & 3D鲜果', sub: '砍地球/月球 · 9 款鲜果自由切 · 肥皂 · 切橡皮', accent: '#0EA5E9' },
    ice:       { title: '🎨 调色 · 敲冰 · 彩妆', sub: '治愈调色盘 · 雪地画画 · 蓝冰取宝 · 刮眼影 · 切口红', accent: '#06B6D4' },
    flower:    { title: '🌹 仿真鲜花碾碎馆', sub: '4 款实拍鲜花 · 白玉石杵研汁', accent: '#E11D48' },
    press:     { title: '💥 液压 · 泡泡 · 弹弓', sub: '100T 液压机 · 泡泡纸 · 吹泡泡 · 弹弓 · 巨型气球', accent: '#F59E0B' },
    cyber:     { title: '🔥 篝火 · 烛火 · 自然', sub: '柴火噼啪 · 蜡烛 · 雨雪声景 · 流沙漏 · 熔金 · 木鱼', accent: '#F97316' },
  };
  const CAT_ORDER = ['challenge', 'squishy', 'ocd', 'slice', 'press', 'ice', 'cyber', 'flower'];
  // 默认全部展馆采用「横向滑动预览橱窗」（不隐藏内容、不拉长页面），点「全部 ▾」或末尾卡展开为完整双列平铺！
  const openSecs = new Set();

  const TOYS = {};
  function registerLoadedToys() {
    const pairs = [
      ['challenge', typeof ToyChallenge !== 'undefined' ? ToyChallenge : null],
      ['extra', typeof ToyExtra !== 'undefined' ? ToyExtra : null],
      ['cat_room', typeof ToyCat !== 'undefined' ? ToyCat : null],
      ['squishy', typeof ToySquishy !== 'undefined' ? ToySquishy : null],
      ['ocd', typeof ToyOcd !== 'undefined' ? ToyOcd : null],
      ['craft', typeof ToyCraft !== 'undefined' ? ToyCraft : null],
      ['food', typeof ToyFood !== 'undefined' ? ToyFood : null],
      ['flower', typeof ToyFlower !== 'undefined' ? ToyFlower : null],
      ['slime', typeof ToySlime !== 'undefined' ? ToySlime : null],
      ['grapes', typeof ToyGrapes !== 'undefined' ? ToyGrapes : null],
      ['slice', typeof ToySlice !== 'undefined' ? ToySlice : null],
      ['ice', typeof ToyIce !== 'undefined' ? ToyIce : null],
      ['makeup', typeof ToyMakeup !== 'undefined' ? ToyMakeup : null],
      ['balloon', typeof ToyBalloon !== 'undefined' ? ToyBalloon : null],
      ['slingshot', typeof ToySlingshot !== 'undefined' ? ToySlingshot : null],
      ['press', typeof ToyPress !== 'undefined' ? ToyPress : null],
      ['bubble', typeof ToyBubble !== 'undefined' ? ToyBubble : null],
      ['cyber', typeof ToyCyber !== 'undefined' ? ToyCyber : null],
      ['muyu', typeof ToyMuyu !== 'undefined' ? ToyMuyu : null],
      ['fire', typeof ToyFire !== 'undefined' ? ToyFire : null],
      ['kitchen', typeof ToyKitchen !== 'undefined' ? ToyKitchen : null],
      ['sensory', typeof ToySensory !== 'undefined' ? ToySensory : null],
      ['snap_sticks', typeof ToySnap !== 'undefined' ? ToySnap : null],
      ['grinder_lab', typeof ToyGrind !== 'undefined' ? ToyGrind : null],
      ['candle_asmr', typeof ToyCandle !== 'undefined' ? ToyCandle : null],
      ['paint_palette', typeof ToyPalette !== 'undefined' ? ToyPalette : null],
      ['veggie_prep', typeof ToyVeggie !== 'undefined' ? ToyVeggie : null],
      ['nature_env', typeof ToyNature !== 'undefined' ? ToyNature : null],
    ];
    for (const [k, v] of pairs) { if (v) TOYS[k] = v; }
  }
  registerLoadedToys();
  let _toysBundlePromise = null;
  function ensureToysBundle() {
    registerLoadedToys();
    if (TOYS.squishy && TOYS.extra) return Promise.resolve(true);
    if (_toysBundlePromise) return _toysBundlePromise;
    _toysBundlePromise = new Promise((resolve) => {
      const sc = document.createElement('script');
      sc.src = 'toys_bundle.js?v=278';
      sc.async = true;
      sc.onload = () => { registerLoadedToys(); resolve(true); };
      sc.onerror = () => { _toysBundlePromise = null; resolve(false); };
      document.body.appendChild(sc);
    });
    return _toysBundlePromise;
  }

  const CATALOG_BY_ID = new Map(CATALOG.map(c => [c.id, c]));
  const CATALOG_BY_CAT = new Map(CAT_ORDER.map(cat => [cat, CATALOG.filter(c => c.cat === cat)]));
  const CATALOG_BY_TOY_SUB = new Map();
  CATALOG.forEach(c => { if (c.sub) CATALOG_BY_TOY_SUB.set(`${c.toy}:${c.sub}`, c); });

  let curScreen = 'lobby', curCat = 'all', active = null, activeCard = null;
  let isDarkMode = false;
  let shelfDirty = false;
  let score = (() => {
    try {
      const n = Number(localStorage.getItem('popasmr_score') || 0);
      return Number.isFinite(n) && n >= 0 ? n : 0;
    } catch (_) { return 0; }
  })();
  let scoreSaveTimer = null;
  let lastSavedScore = score;
  function saveScore(immediate = false) {
    if (score === lastSavedScore) {
      if (immediate && scoreSaveTimer) { clearTimeout(scoreSaveTimer); scoreSaveTimer = null; }
      return;
    }
    if (immediate) {
      clearTimeout(scoreSaveTimer); scoreSaveTimer = null;
      lastSavedScore = score;
      try { localStorage.setItem('popasmr_score', String(score)); } catch (_) {}
      if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.syncStorage) window.PopOverseasSDK.syncStorage(false);
      return;
    }
    if (!scoreSaveTimer) {
      scoreSaveTimer = setTimeout(() => {
        scoreSaveTimer = null;
        if (score === lastSavedScore) return;
        lastSavedScore = score;
        try { localStorage.setItem('popasmr_score', String(score)); } catch (_) {}
        if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.syncStorage) window.PopOverseasSDK.syncStorage(false);
      }, 4000);
    }
  }
  let particles = [], floats = [], shakeMag = 0;
  let W = 390, H = 760, dpr = 1;

  // ---------- 玩家收藏夹（localStorage 持久化） & 搜索状态 ----------
  const FAVS_KEY = 'popasmr_favs_v1';
  let favIds = [];
  try {
    const raw = JSON.parse(localStorage.getItem(FAVS_KEY) || '[]');
    if (Array.isArray(raw)) favIds = raw.filter(id => CATALOG_BY_ID.has(id));
  } catch (_) {}
  let searchQuery = '';

  const SEARCH_ALIASES = {
    nature_env: '下雨 雨声 雷声 远雷 闪电 开窗 关窗 花田 微风 小雪 暴雪 小溪 溪水 海浪 海洋 白噪音 助眠',
    paint_palette: '水彩 油画 奶油 矿石 色粉 调色 混色 刮刀 画笔',
    veggie_prep: '切菜 择菜 蔬菜 黄瓜 胡萝卜 莲藕 紫洋葱 四季豆 青菜 上海青 豆芽 银芽',
    candle_asmr: '火柴 蜡烛 香薰 竹芯 火星 助眠 烛火',
    campfire: '篝火 炉火 烧火 柴火 噼啪 粉噪音 助眠',
    grinder_lab: '研磨 山药 咖啡豆 黑芝麻 抹茶 擂钵 磨豆机',
    sen_bell: '摇铃 风铃 果壳 贝壳 樱花 圣诞 招财 金铃 铜铃',
    sl_fruits: '切水果 西瓜 葡萄 草莓 蜜桃 猕猴桃 牛油果 火龙果 柠檬 水晶果',
    slime: '史莱姆 泥 珠子 亮粉 奶油 冰淇淋',
    kit_peel: '削皮 刨皮 苹果 芒果 萝卜 土豆 蔬菜',
    kit_blender: '榨汁机 破壁机 果汁 奶昔 冰块',
    kit_egg: '敲鸡蛋 打蛋 蛋黄 蛋白 煎蛋',
    sen_nuts: '干果 核桃 开心果 板栗 夏威夷果 捏壳',
    snap_sticks: '掰粉笔 粉笔 树枝 枯枝 竹子 竹节',
  };

  function saveFavs() {
    try { localStorage.setItem(FAVS_KEY, JSON.stringify(favIds)); } catch (_) {}
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.syncStorage) window.PopOverseasSDK.syncStorage(false);
  }
  function isFav(cardId) { return favIds.includes(cardId); }
  function syncFavUI() {
    const tab = $('#favTabBtn');
    if (tab) {
      const base = (typeof PopI18n !== 'undefined' && PopI18n.isEn()) ? '❤️ Favs' : '❤️ 收藏';
      tab.innerHTML = favIds.length > 0 ? `${base}<span class="fav-tab-num">${favIds.length}</span>` : base;
    }
    const pBtn = $('#playFavBtn');
    if (pBtn) {
      const on = !!(activeCard && isFav(activeCard.id));
      pBtn.classList.toggle('on', on);
      const _enFav = typeof PopI18n !== 'undefined' && PopI18n.isEn();
      pBtn.title = on ? (_enFav ? 'Remove Favorite' : '取消收藏') : (_enFav ? 'Favorite' : '收藏此玩具');
      pBtn.setAttribute('aria-label', pBtn.title);
    }
  }
  function toggleFav(cardId) {
    const card = CATALOG_BY_ID.get(cardId);
    if (!card) return false;
    const idx = favIds.indexOf(cardId);
    let added = false;
    if (idx >= 0) {
      favIds.splice(idx, 1);
      ASMR.ratchetTick(0, 0);
    } else {
      favIds.unshift(cardId);
      added = true;
      ASMR.pop(1.18, 0, false);
    }
    saveFavs();
    syncFavUI();
    if (curScreen !== 'lobby') shelfDirty = true;
    const tx = typeof PopI18n !== 'undefined' ? PopI18n.cardText(card) : card;
    const isEn = typeof PopI18n !== 'undefined' && PopI18n.isEn();
    toast(added
      ? (isEn ? `❤️ Saved "${tx.name}" to Favorites` : `❤️ 已收藏「${tx.name}」`)
      : (isEn ? `Removed "${tx.name}" from Favorites` : `已取消收藏「${tx.name}」`));
    if (typeof PopAnalytics !== 'undefined') PopAnalytics.track('toy_fav', { toy_id: cardId, fav: added });
    return added;
  }
  const searchHayCache = new Map();
  function getSearchHay(card) {
    const langKey = (typeof PopI18n !== 'undefined' && PopI18n.isEn()) ? 'en' : 'zh';
    const key = `${langKey}:${card.id}`;
    let hay = searchHayCache.get(key);
    if (hay !== undefined) return hay;
    const en = (typeof PopI18n !== 'undefined' && PopI18n.cardText) ? PopI18n.cardText(card) : null;
    const sec = SEC_META[card.cat];
    hay = [
      card.id, card.name, card.desc, card.tag,
      en && en.name, en && en.desc, en && en.tag,
      sec && sec.title, sec && sec.sub,
      SEARCH_ALIASES[card.id] || '',
    ].filter(Boolean).join(' ').toLowerCase();
    searchHayCache.set(key, hay);
    return hay;
  }
  function matchesSearch(card, q) {
    const needle = q.trim().toLowerCase();
    if (!needle) return true;
    const hay = getSearchHay(card);
    return needle.split(/\s+/).every(tok => hay.includes(tok));
  }

  // ---------- 玩家最爱常玩统计（自动驱动分享海报 Top 4 橱窗！）----------
  const PREFS_KEY = 'popasmr_play_prefs_v1';
  let playPrefs = {};
  try { playPrefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {}; } catch (_) { playPrefs = {}; }
  let prefSaveTimer = null;
  let playPrefsDirty = false;
  function savePlayPrefs(immediate = false) {
    if (!playPrefsDirty) {
      if (immediate && prefSaveTimer) { clearTimeout(prefSaveTimer); prefSaveTimer = null; }
      return;
    }
    if (immediate) {
      clearTimeout(prefSaveTimer); prefSaveTimer = null;
      playPrefsDirty = false;
      try { localStorage.setItem(PREFS_KEY, JSON.stringify(playPrefs)); } catch (_) {}
      return;
    }
    if (!prefSaveTimer) {
      prefSaveTimer = setTimeout(() => {
        prefSaveTimer = null;
        if (!playPrefsDirty) return;
        playPrefsDirty = false;
        try { localStorage.setItem(PREFS_KEY, JSON.stringify(playPrefs)); } catch (_) {}
      }, 6000);
    }
  }
  function recordPlayOpen(cardId) {
    if (!cardId) return;
    const e = playPrefs[cardId] || { opens: 0, pts: 0, lastAt: 0 };
    e.opens += 1;
    e.lastAt = Date.now();
    playPrefs[cardId] = e;
    playPrefsDirty = true;
    savePlayPrefs(false);
  }
  function recordPlayPts(cardId, pts) {
    if (!cardId || !pts) return;
    const e = playPrefs[cardId] || { opens: 1, pts: 0, lastAt: 0 };
    e.pts += Math.max(1, pts);
    e.lastAt = Date.now();
    playPrefs[cardId] = e;
    playPrefsDirty = true;
    savePlayPrefs(false);
  }
  function syncActiveCardBySub(toyId, subId) {
    if (!subId) return;
    const found = CATALOG_BY_TOY_SUB.get(`${toyId}:${subId}`);
    if (found && (!activeCard || activeCard.id !== found.id)) {
      if (typeof PopAnalytics !== 'undefined') PopAnalytics.endToySession('switch');
      const _prevCard = activeCard;
      const _prevToyDur = (Date.now() - (window._sdkToyOpenTs || Date.now())) / 1000;
      if (_prevCard && !window._sdkToyEnded && typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.toySessionEnd) { window._sdkToyEnded = true; window.PopOverseasSDK.toySessionEnd(_prevCard.id, _prevCard.cat, _prevToyDur, 'switch', _prevCard.toy === 'challenge'); }
      if (lockedTrial && found && lockedTrial.card && found.id !== lockedTrial.card.id) { if (lockedTrial.elapsedSec >= 5 && PopGrowth.consumeTrial) PopGrowth.consumeTrial(lockedTrial.card.id); lockedTrial = null; syncTrialPill(); }
      activeCard = found;
      window._sdkToyOpenTs = Date.now();
      window._sdkToyEnded = false;
      if (typeof window.PopOverseasSDK !== 'undefined') {
        window.PopOverseasSDK.setScene && window.PopOverseasSDK.setScene('play:' + found.id);
        if (found.toy !== 'challenge' && window.PopOverseasSDK.levelStart) window.PopOverseasSDK.levelStart(found.cat || 'toy', found.id);
        if (_prevToyDur >= 8 && (!_prevCard || _prevCard.cat !== 'cyber') && window.PopOverseasSDK.maybeShowInterstitial) window.PopOverseasSDK.maybeShowInterstitial('toy_switch');
        window.PopOverseasSDK.markToyOpened && window.PopOverseasSDK.markToyOpened(found.id);
      }
      syncFavUI();
      recordPlayOpen(found.id);
      if (typeof PopAnalytics !== 'undefined') {
        PopAnalytics.track('toy_open', { toy_id: found.id, toy_name: found.name, cat: found.cat, source: 'sub_switch' });
        PopAnalytics.track('toy_sub_switch', { toy_id: found.id, toy_name: found.name });
      }
    }
  }
  function extractCardBg(bgStr) {
    const m = String(bgStr || '').match(/#[0-9a-fA-F]{6}/);
    return m ? m[0] : '#FFF2E6';
  }
  function getTopFavoriteShowcase(limit = 4) {
    const ranked = Object.entries(playPrefs)
      .map(([id, st]) => {
        const card = CATALOG_BY_ID.get(id);
        if (!card || !card.img) return null;
        const heat = (st.opens || 0) * 28 + Math.min(450, (st.pts || 0) * 1.4);
        return { card, st, heat };
      })
      .filter(Boolean)
      .sort((a, b) => (b.heat - a.heat) || ((b.st.lastAt || 0) - (a.st.lastAt || 0)));

    const picked = [];
    const seen = new Set();
    for (const item of ranked) {
      if (picked.length >= limit) break;
      seen.add(item.card.id);
      picked.push({
        id: item.card.id,
        src: item.card.img,
        name: (typeof PopI18n !== 'undefined' ? PopI18n.cardText(item.card).name : item.card.name),
        bg: extractCardBg(item.card.bg),
        cover: !!item.card.cover,
        dark: !!item.card.dark,
        plays: item.st.opens || 1,
        isFav: true,
        rank: picked.length + 1,
      });
    }
    // 未玩满 4 款时，用精选高人气爆款补齐剩余橱窗位
    const fallbacks = ['sq_duckegg', 'food_tanghulu', 'campfire', 'sl_earth', 'sq_orange', 'slime'];
    for (const fid of fallbacks) {
      if (picked.length >= limit) break;
      if (seen.has(fid)) continue;
      const card = CATALOG_BY_ID.get(fid);
      if (!card || !card.img) continue;
      seen.add(fid);
      picked.push({
        id: card.id,
        src: card.img,
        name: (typeof PopI18n !== 'undefined' ? PopI18n.cardText(card).name : card.name),
        bg: extractCardBg(card.bg),
        cover: !!card.cover,
        dark: !!card.dark,
        plays: 0,
        isFav: false,
        rank: picked.length + 1,
      });
    }
    return picked;
  }

  const wrap = $('#stageWrap'), cv = $('#stage'), ctx = cv.getContext('2d');

  // ---------- iOS / Android / 微信 WebView 持久触屏唤醒与断音自愈 ----------
  const ensureAudioWake = () => {
    if (window.__POP_SDK_PAUSED) return;
    if (!ASMR.muted && (!ASMR.isHealthy || !ASMR.isHealthy())) {
      ASMR.wakeFromGesture ? ASMR.wakeFromGesture() : ASMR.unlock();
    }
  };
  window.addEventListener('touchstart', ensureAudioWake, { passive: true, capture: true });
  window.addEventListener('touchend', ensureAudioWake, { passive: true, capture: true });
  window.addEventListener('pointerdown', ensureAudioWake, { passive: true, capture: true });
  window.addEventListener('click', ensureAudioWake, { passive: true, capture: true });
  document.addEventListener('WeixinJSBridgeReady', () => { ASMR.resumeFromBg(); }, false);

  // ---------- 等级与分数 HUD ----------
  const elLobbyScore = $('#lobbyScore');
  const elPlayScore = $('#playScore');
  const elLvText = $('#lvText');
  const elXpFill = $('#xpFill');
  const elAvatarLv = $('#avatarLvBadge');
  const elProfileLv = $('#profileLvPill');
  const elProfileNextLv = $('#profileNextLv');
  const elLobbyCoins = $('#lobbyCoins');
  const elToast = $('#toast');
  const elHintBar = $('#hintBar');
  const elControls = $('#controls');
  const elShelf = $('#shelf');

  const RANKS = ['新手', '收藏家', '爆浆王', 'ASMR师', '多巴胺', '捏捏王'];
  function getLvNum() {
    return Math.floor(score / 150) + 1;
  }
  function getLvText() {
    const lv = getLvNum();
    const list = (typeof PopI18n !== 'undefined' && PopI18n.isEn()) ? PopI18n.UI_EN.ranks : RANKS;
    return `Lv.${lv} ${list[Math.min(list.length - 1, lv - 1)]}`;
  }
  function syncScore(playOnly = false) {
    if (elLobbyCoins && typeof PopGrowth !== 'undefined') elLobbyCoins.textContent = PopGrowth.coins;
    if (elPlayScore) {
      const isEnSc = typeof PopI18n !== 'undefined' && PopI18n.isEn();
      const txt = isEnSc ? (score >= 1000000 ? `${(score / 1000000).toFixed(1)}M` : score >= 10000 ? `${(score / 1000).toFixed(1)}k` : String(score)) : (score >= 10000 ? `${(score / 10000).toFixed(1)}w` : String(score));
      if (elPlayScore.textContent !== txt) elPlayScore.textContent = txt;
    }
    if (playOnly) return;
    const lv = getLvNum();
    const pct = Math.min(100, ((score % 150) / 150) * 100);
    const rem = 150 - (score % 150);
    const isEn = typeof PopI18n !== 'undefined' && PopI18n.isEn();
    if (elLobbyScore) elLobbyScore.textContent = score;
    if (elLvText) elLvText.textContent = getLvText();
    if (elXpFill) elXpFill.style.width = Math.max(8, pct) + '%';
    if (elAvatarLv) elAvatarLv.textContent = `Lv.${lv}`;
    if (elProfileLv) elProfileLv.textContent = `Lv.${lv}`;
    if (elProfileNextLv) elProfileNextLv.textContent = isEn ? `${rem} pts to Lv.${lv + 1}` : `距 Lv.${lv + 1} 还差 ${rem}`;
    if (elLobbyCoins && typeof PopGrowth !== 'undefined') elLobbyCoins.textContent = PopGrowth.coins;
  }

  let toastT;
  function toast(msg, ms = 1800) {
    const tMsg = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(msg) : msg;
    elToast.textContent = tMsg; elToast.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => elToast.classList.remove('show'), ms);
  }

  function burst(x, y, col, n = 10, opts = {}) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (opts.wet ? 2.2 : 2.8) + Math.random() * 4.5;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - (opts.wet ? 1.8 : 2.4),
        r: (opts.shard ? 3.5 : 2.5) + Math.random() * 4.2,
        col, wet: !!opts.wet, shard: !!opts.shard,
        rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.25,
        life: 1,
      });
    }
    if (typeof PopGrowth !== 'undefined' && PopGrowth.getEquipped && PopGrowth.getEquipped('glitter') === 'on') {
      const gPal = ['#FFF5BA', '#FF8AD4', '#7DD3FC', '#C4B5FD', '#6EE7B7', '#FDE047'];
      const gn = Math.min(8, Math.max(3, Math.round(n * 0.5)));
      for (let i = 0; i < gn; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 2.0 + Math.random() * 4.4;
        particles.push({
          x, y,
          vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 2.6,
          r: 3.4 + Math.random() * 3.8,
          col: gPal[(Math.random() * gPal.length) | 0],
          wet: false, shard: false, glitter: true,
          rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.32,
          life: 1,
        });
      }
    }
    if (particles.length > 180) particles.splice(0, particles.length - 180);
  }

  function addScore(pts, x, y, label = '', col = '#FF5C85') {
    // 局内只累计「解压值 ✨」与等级进度，不再静默自动送 💎，确保积分消耗清晰可控
    score += pts;
    if (activeCard) {
      recordPlayPts(activeCard.id, pts);
      if (typeof PopAnalytics !== 'undefined') PopAnalytics.track('toy_interact', { toy_id: activeCard.id, count: 1 });
    }
    syncScore(curScreen === 'play');
    saveScore(false);
    if (label) {
      floats.push({ x, y, vy: -1.15, text: label, col, life: 1 });
      if (floats.length > 14) floats.shift();
    }
  }

  let lastVibAt = 0;
  function hapticTap(m = 2) {
    const now = performance.now();
    if (now - lastVibAt < 55) return;
    lastVibAt = now;
    try {
      if (typeof wx !== 'undefined' && wx.vibrateShort) {
        wx.vibrateShort({ type: m >= 4 ? 'heavy' : m >= 2.2 ? 'medium' : 'light' });
      } else if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(m >= 4 ? 22 : m >= 2.2 ? 12 : 7);
      }
    } catch (_) {}
  }
  function shake(m = 3) { shakeMag = Math.max(shakeMag, m); hapticTap(m); }
  function refreshUI(centerActive) {
    if (active && active.renderUI) {
      const ctrl = elControls;
      const rawHtml = active.renderUI();
      const html = (typeof PopI18n !== 'undefined' && PopI18n.trHtml) ? PopI18n.trHtml(rawHtml) : rawHtml;
      if (!centerActive && html === ctrl._lastHtml) return;
      ctrl._lastHtml = html;
      const prevScrolls = Array.from(ctrl.querySelectorAll('.sub-pills, .pill-row, .color-pills')).map(el => el.scrollLeft);
      ctrl.innerHTML = html;
      ctrl.querySelectorAll('[data-img]').forEach(btn => {
        const src = btn.getAttribute('data-img');
        if (!src) return;
        const dot = btn.querySelector('i');
        const img = document.createElement('img');
        img.className = 'chip-thumb';
        img.src = src;
        img.alt = '';
        if (dot) dot.replaceWith(img);
        else btn.prepend(img);
      });
      // Visual lock indicator on locked sibling sub-toy pills in bottom dock
      if (active) {
        ctrl.querySelectorAll('.pill[data-act]').forEach(btn => {
          const actName = btn.dataset.act, actVal = btn.dataset.v;
          let sid = null;
          if (actName === 'model' && active.id === 'squishy' && typeof ToySquishy !== 'undefined' && ToySquishy.MODELS[+actVal]) sid = ToySquishy.MODELS[+actVal].id;
          else if (actName === 'flower' && active.id === 'flower' && typeof ToyFlower !== 'undefined' && ToyFlower.FLOWERS[+actVal]) sid = ToyFlower.FLOWERS[+actVal].id;
          else if (actName === 'mode' && active.MODES) {
            const m = active.MODES[+actVal] || (Array.isArray(active.MODES) && active.MODES.find(x => x && x.id === actVal));
            if (m) sid = m.id;
          }
          if (sid) {
            const sc = CATALOG.find(c => c.toy === active.id && c.sub === sid);
            if (sc && !PopGrowth.isUnlocked(sc) && !btn.textContent.includes('🔒')) {
              btn.classList.add('is-locked-pill');
              btn.insertAdjacentText('afterbegin', '🔒 ');
            }
          }
        });
      }
      requestAnimationFrame(() => {
        if (cvRect) {
          const dr = ctrl.getBoundingClientRect();
          if (dr.height > 10 && dr.top > 120) window.__PLAY_DOCK_TOP_LOCAL = Math.max(160, dr.top - cvRect.top - 18) / stageScale;
          if (typeof updatePlayTopSafe === 'function') updatePlayTopSafe();
        }
      });
      const rows = Array.from(ctrl.querySelectorAll('.sub-pills, .pill-row, .color-pills'));
      const syncPillFade = (row) => {
        const maxS = row.scrollWidth - row.clientWidth;
        if (maxS <= 3) {
          row.classList.remove('fade-l', 'fade-r', 'fade-lr');
          return;
        }
        const hasL = row.scrollLeft > 4;
        const hasR = row.scrollLeft < maxS - 4;
        row.classList.toggle('fade-lr', hasL && hasR);
        row.classList.toggle('fade-l', hasL && !hasR);
        row.classList.toggle('fade-r', !hasL && hasR);
      };
      rows.forEach((row) => {
        row.addEventListener('scroll', () => syncPillFade(row), { passive: true });
        row.addEventListener('wheel', (we) => {
          if (row.scrollWidth > row.clientWidth + 3 && Math.abs(we.deltaY) > Math.abs(we.deltaX)) {
            we.preventDefault();
            row.scrollLeft += we.deltaY;
            syncPillFade(row);
          }
        }, { passive: false });
      });
      requestAnimationFrame(() => rows.forEach(syncPillFade));
      if (typeof syncChallengeResultCard === 'function') syncChallengeResultCard();
      if (typeof positionChalResultCard === 'function') requestAnimationFrame(positionChalResultCard);
      rows.forEach((row, i) => {
        const onP = row.querySelector('.pill.on');
        if (centerActive && onP) {
          row.scrollLeft = Math.max(0, onP.offsetLeft - (row.clientWidth - onP.offsetWidth) / 2);
        } else if (i < prevScrolls.length) {
          row.scrollLeft = prevScrolls[i];
          if (onP && (onP.offsetLeft + onP.offsetWidth <= row.scrollLeft + 4 || onP.offsetLeft >= row.scrollLeft + row.clientWidth - 4)) {
            row.scrollLeft = Math.max(0, onP.offsetLeft - (row.clientWidth - onP.offsetWidth) / 2);
          }
        }
      });
    }
  }
  function setHint(text) { if (elHintBar) { elHintBar._rawHint = text || ''; elHintBar.textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(text || '') : (text || ''); } requestAnimationFrame(() => { if (typeof updatePlayTopSafe === 'function') updatePlayTopSafe(); }); }
  const host = { toast, burst, addScore, shake, refreshUI, setHint, showRewardAd: (opts) => PopGrowth.showRewardAd({ ...opts, onToast: toast }) };

  // ---------- 玩法单局差异化积分消耗（10 / 15 / 20 💎）----------
  const COST_10_IDS = new Set([
    'slime', 'sq_cookie', 'sq_bread', 'sq_grape', 'sq_blueberry', 'sq_guava', 'sq_hawthorn',
    'sl_soap', 'sl_coconut', 'sl_animal', 'balloon', 'grapes', 'bubble', 'ice_cup', 'ice_sheet', 'muyu',
  ]);
  const COST_20_IDS = new Set([
    'ocd_chives', 'slingshot', 'balloon_giant', 'press', 'sl_earth', 'sl_moon', 'sl_glass_fruit', 'cyber',
  ]);
  function getPlayCost(_card) {
    return 0; // Overseas Free-to-Play: only Exclusive (adLock) toys require unlock; regular entry is free!
  }

  // ---------- 大厅渲染与免费积分标识 ----------
  function syncBanner() {
    const ban = $('#adBanner');
    if (!ban || typeof PopGrowth === 'undefined') return;
    // 今日打卡完成后彻底隐藏底部福利条，下边栏放开让玩具橱窗全高展示！
    ban.classList.toggle('hidden', PopGrowth.isCheckedInToday());
  }

  function cardHtml(c, idx = 99) {
    const unlocked = PopGrowth.isUnlocked(c);
    const cost = getPlayCost(c);
    const tx = typeof PopI18n !== 'undefined' ? PopI18n.cardText(c) : c;
    const loadAttr = (typeof idx === 'number' && idx < 3) ? 'eager' : 'lazy';
    const vis = c.img
      ? `<img src="${c.img}" alt="${tx.name}" loading="${loadAttr}"${c.cover ? ' class="cover-img"' : ''}>`
      : `<span class="big-em">${c.em}</span>`;
    const canTrial = !unlocked && PopGrowth.hasTrialAvailable && PopGrowth.hasTrialAvailable(c);
    const costBadge = unlocked
      ? (cost > 0 ? `<span class="card-cost">💎${cost}</span>` : '')
      : (canTrial ? `<span class="card-cost is-trial">✨ Try 15s</span>` : `<span class="card-cost is-lock">🔒${c.unlockCost || 120}</span>`);
    const fav = isFav(c.id);
    const favSvg = `<svg viewBox="0 0 24 24" fill="none"><path d="M12 20.4s-7.2-4.6-9.2-8.7C1.3 8.6 3.2 5 6.8 5c2.1 0 3.7 1.1 5.2 2.8C13.5 6.1 15.1 5 17.2 5c3.6 0 5.5 3.6 4 6.7-2 4.1-9.2 8.7-9.2 8.7Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
    return `<div role="button" tabindex="0" class="toy-card ${c.dark && !c.lightCard ? 'dark-card' : ''} ${unlocked ? '' : 'locked'}" data-open="${c.id}">
      <div class="toy-vis" style="background:${c.bg}">
        ${vis}
        <span class="toy-tag">${tx.tag}</span>
      </div>
      <div class="toy-title-row"><h3>${tx.name}</h3>${costBadge}</div>
      <div class="toy-meta-row">
        <p>${tx.desc}</p>
        <button type="button" class="card-fav-btn ${fav ? 'on' : ''}" data-fav="${c.id}" aria-label="${fav ? (typeof PopI18n !== 'undefined' && PopI18n.isEn() ? 'Remove Favorite' : '取消收藏') : (typeof PopI18n !== 'undefined' && PopI18n.isEn() ? 'Favorite' : '收藏')}">${favSvg}</button>
      </div>
    </div>`;
  }

  function syncFoldAllBtn() {
    const btn = $('#foldAllBtn');
    if (!btn) return;
    const expandable = CAT_ORDER.filter(c => (CATALOG_BY_CAT.get(c) || []).length > 2);
    const allOpen = expandable.every(c => openSecs.has(c));
    btn.textContent = typeof PopI18n !== 'undefined'
      ? (allOpen ? PopI18n.t('foldAllOpen', '横滑橱窗 ▴') : PopI18n.t('foldAllClosed', '全部平铺 ▾'))
      : (allOpen ? '横滑橱窗 ▴' : '全部平铺 ▾');
  }

  function markShelfDirty() {
    if (curScreen === 'lobby') {
      shelfDirty = false;
      renderShelf();
    } else {
      shelfDirty = true;
    }
  }

  function renderShelf() {
    shelfDirty = false;
    const el = elShelf;
    syncBanner();
    syncFoldAllBtn();
    syncFavUI();
    const isEn = typeof PopI18n !== 'undefined' && PopI18n.isEn();
    const countTxt = n => (typeof PopI18n !== 'undefined' ? PopI18n.t('itemsCount', `${n} 款`, { n }) : `${n} 款`);
    const q = searchQuery.trim();

    // 1. 实时搜索结果模式
    if (q) {
      const pool = curCat === 'fav'
        ? favIds.map(id => CATALOG_BY_ID.get(id)).filter(Boolean)
        : CATALOG;
      const list = pool.filter(c => matchesSearch(c, q));
      const escQ = escHtml(q);
      const headTitle = isEn ? `🔍 Search "${escQ}"` : `🔍 搜索「${escQ}」`;
      const headSub = curCat === 'fav'
        ? (isEn ? 'Filtering inside your favorites' : '当前在「我的收藏」中筛选')
        : (isEn ? 'Instant match across all ASMR toys' : '已实时检索全部解压玩具');
      if (!list.length) {
        const hotKws = isEn ? ['Slime', 'Rain', 'Palette', 'Candle', 'Woodfish'] : ['史莱姆', '下雨', '调色盘', '香薰', '木鱼', '切菜'];
        el.innerHTML = `<div class="empty-state-box">
          <div class="empty-state-ico">🔍</div>
          <b>${isEn ? 'No matching toys found' : `没找到「${escQ}」相关玩具`}</b>
          <p>${isEn ? 'Try another keyword or tap a popular tag below:' : '换个关键词试试，或点下面热门标签直达：'}</p>
          <div class="quick-kws">${hotKws.map(k => `<button type="button" class="quick-kw" data-kw="${k}">${k}</button>`).join('')}</div>
          ${curCat === 'fav' ? `<button type="button" class="empty-cta-btn" data-search-all="1">${isEn ? '🔍 Search all toys' : '🔍 在全部玩具中搜索'}</button>` : ''}
        </div>`;
        return;
      }
      el.innerHTML = `<div class="sec-box">
        <div class="sec-header" style="--sec-accent:#FF5C85">
          <div class="sec-header-l"><b>${headTitle} <span class="sec-count">${countTxt(list.length)}</span></b><small>${headSub}</small></div>
        </div>
        <div class="sec-grid">${list.map(cardHtml).join('')}</div>
      </div>`;
      return;
    }

    // 2. ❤️ 我的收藏专属 Tab
    if (curCat === 'fav') {
      const list = favIds.map(id => CATALOG_BY_ID.get(id)).filter(Boolean);
      const favTitle = isEn ? '❤️ My Favorites' : '❤️ 我的收藏';
      const favSub = isEn ? 'Tap ♡ on any card to save or remove' : '点卡片右下角或游玩页顶部的 ♡ 随时收藏/取消';
      if (!list.length) {
        el.innerHTML = `<div class="empty-state-box">
          <div class="empty-state-ico">❤️</div>
          <b>${isEn ? 'No favorites yet' : '还没有收藏的玩具'}</b>
          <p>${isEn ? 'Tap the ♡ on any toy card or in the play bar to save your favorites here!' : '点击玩具卡片右下角或游玩页顶部的 ♡，把最爱的解压玩具收进专属收藏夹～'}</p>
          <button type="button" class="empty-cta-btn" data-go-all="1">${isEn ? '✨ Explore All Toys' : '✨ 去逛逛全部玩具'}</button>
        </div>`;
        return;
      }
      el.innerHTML = `<div class="sec-box">
        <div class="sec-header" style="--sec-accent:#F43F5E">
          <div class="sec-header-l"><b>${favTitle} <span class="sec-count">${countTxt(list.length)}</span></b><small>${favSub}</small></div>
        </div>
        <div class="sec-grid">${list.map(cardHtml).join('')}</div>
      </div>`;
      return;
    }

    // 3. 单分类 Tab
    if (curCat !== 'all') {
      const m = typeof PopI18n !== 'undefined' ? PopI18n.secText(curCat, SEC_META[curCat]) : SEC_META[curCat];
      const list = CATALOG_BY_CAT.get(curCat) || [];
      el.innerHTML = `<div class="sec-box">
        <div class="sec-header" style="--sec-accent:${m.accent}">
          <div class="sec-header-l"><b>${m.title} <span class="sec-count">${countTxt(list.length)}</span></b><small>${m.sub}</small></div>
        </div>
        <div class="sec-grid">${list.map(cardHtml).join('')}</div>
      </div>`;
      return;
    }
    let html = '';
    CAT_ORDER.forEach(cat => {
      const m = typeof PopI18n !== 'undefined' ? PopI18n.secText(cat, SEC_META[cat]) : SEC_META[cat];
      const list = CATALOG_BY_CAT.get(cat) || [];
      const canExpand = list.length > 2;
      const isOpen = openSecs.has(cat) || !canExpand;
      const bodyHtml = isOpen
        ? `<div class="sec-grid">${list.map(cardHtml).join('')}</div>`
        : `<div class="sec-row" data-sec-row="${cat}">${list.map(cardHtml).join('')}</div>`;
      const togTxt = isOpen
        ? (typeof PopI18n !== 'undefined' ? PopI18n.t('secCollapse', '收起 ▴') : '收起 ▴')
        : (typeof PopI18n !== 'undefined' ? PopI18n.t('secExpand', '平铺 ▾') : '平铺 ▾');
      const footTxt = typeof PopI18n !== 'undefined' ? PopI18n.t('secFootCollapse', '收起为横滑橱窗 ▴') : '收起为横滑橱窗 ▴';
      html += `<div class="sec-box">
        ${canExpand
          ? `<button class="sec-header" style="--sec-accent:${m.accent}" data-sec-toggle="${cat}">
              <div class="sec-header-l">
                <b>${m.title} <span class="sec-count">${countTxt(list.length)}</span></b>
                <small>${m.sub}</small>
              </div>
              <span class="sec-toggle">${togTxt}</span>
            </button>`
          : `<div class="sec-header" style="--sec-accent:${m.accent}">
              <div class="sec-header-l">
                <b>${m.title} <span class="sec-count">${countTxt(list.length)}</span></b>
                <small>${m.sub}</small>
              </div>
            </div>`
        }
        ${bodyHtml}
        ${canExpand && isOpen && list.length > 4 ? `<button class="sec-foot-toggle" data-sec-toggle="${cat}">${footTxt}</button>` : ''}
      </div>`;
    });
    el.innerHTML = html;
  }

  $('#catTabs').addEventListener('click', e => {
    const b = e.target.closest('.ctab'); if (!b) return;
    ASMR.unlock(); ASMR.ratchetTick(1, 0);
    curCat = b.dataset.cat;
    if (searchQuery) {
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      if (searchClear) searchClear.classList.add('hide');
    }
    if (typeof PopAnalytics !== 'undefined') PopAnalytics.track('cat_switch', { cat: curCat });
    $$('.ctab').forEach(x => x.classList.toggle('on', x === b));
    renderShelf();
    $('#shelf').scrollTop = 0;
  });

  $('#foldAllBtn').addEventListener('click', () => {
    ASMR.unlock(); ASMR.ratchetTick(1, 0);
    const expandable = CAT_ORDER.filter(c => (CATALOG_BY_CAT.get(c) || []).length > 2);
    const allOpen = expandable.every(c => openSecs.has(c));
    if (allOpen) openSecs.clear();
    else expandable.forEach(c => openSecs.add(c));
    curCat = 'all';
    if (searchQuery) {
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      if (searchClear) searchClear.classList.add('hide');
    }
    $$('.ctab').forEach(x => x.classList.toggle('on', x.dataset.cat === 'all'));
    renderShelf();
    const sh = $('#shelf');
    if (sh) {
      sh.scrollTop = 0;
      requestAnimationFrame(() => { sh.scrollTop = 0; });
    }
  });

  function enterCardWithCost(card, freeFirstPlay = false) {
    const cost = getPlayCost(card);
    if (!freeFirstPlay && cost > 0) {
      if (PopGrowth.coins < cost) {
        ASMR.ratchetTick(2, 0);
        PopGrowth.showNeedCoinsModal(card, {
          needAmount: cost,
          onReady: () => enterCardWithCost(card, false),
          onToast: toast,
        });
        return;
      }
      PopGrowth.spendCoins(cost);
      PopGrowth.recordPlay();
      syncScore();
    } else {
      PopGrowth.recordPlay();
    }
    ASMR.pop(1.05, 0, false);
    openCard(card.id);
    if (!freeFirstPlay && cost > 0) toast(`开启「${card.name}」-${cost}💎 · 余 ${PopGrowth.coins}💎`);
  }

  // ---------- 搜索框实时检索交互 ----------
  const searchInput = $('#searchInput');
  const searchClear = $('#searchClear');
  let searchComposing = false;
  let searchDebT = null;
  function setSearchVal(v, immediate = true) {
    clearTimeout(searchDebT); searchDebT = null;
    searchQuery = String(v || '');
    if (searchInput && searchInput.value !== searchQuery) searchInput.value = searchQuery;
    if (searchClear) searchClear.classList.toggle('hide', !searchQuery.trim());
    const run = () => {
      renderShelf();
      elShelf.scrollTop = 0;
    };
    if (immediate || !searchQuery.trim()) run();
    else searchDebT = setTimeout(run, 90);
  }
  if (searchInput) {
    searchInput.addEventListener('compositionstart', () => { searchComposing = true; });
    searchInput.addEventListener('compositionend', () => {
      searchComposing = false;
      setSearchVal(searchInput.value, true);
    });
    searchInput.addEventListener('input', () => {
      if (searchClear) searchClear.classList.toggle('hide', !searchInput.value.trim());
      if (searchComposing) return;
      setSearchVal(searchInput.value, false);
    });
    // Escape key reserved by host portals (Playgama Rule 1.5.2)
  }
  if (searchClear) {
    searchClear.addEventListener('click', () => {
      ASMR.unlock(); ASMR.ratchetTick(0, 0);
      setSearchVal('', true);
      searchInput && searchInput.focus();
    });
  }

  $('#shelf').addEventListener('click', e => {
    const favBtn = e.target.closest('[data-fav]');
    if (favBtn) {
      e.stopPropagation();
      ASMR.unlock();
      const id = favBtn.dataset.fav;
      const on = toggleFav(id);
      if (curCat === 'fav') {
        renderShelf();
      } else {
        $$(`[data-fav="${id}"]`).forEach(btn => {
          btn.classList.toggle('on', on);
          btn.setAttribute('aria-label', on ? (typeof PopI18n !== 'undefined' && PopI18n.isEn() ? 'Remove Favorite' : '取消收藏') : (typeof PopI18n !== 'undefined' && PopI18n.isEn() ? 'Favorite' : '收藏'));
        });
      }
      return;
    }
    const kwBtn = e.target.closest('[data-kw]');
    if (kwBtn) {
      ASMR.unlock(); ASMR.ratchetTick(1, 0);
      curCat = 'all';
      $$('.ctab').forEach(x => x.classList.toggle('on', x.dataset.cat === 'all'));
      setSearchVal(kwBtn.dataset.kw);
      return;
    }
    if (e.target.closest('[data-go-all]')) {
      ASMR.unlock(); ASMR.ratchetTick(1, 0);
      curCat = 'all';
      $$('.ctab').forEach(x => x.classList.toggle('on', x.dataset.cat === 'all'));
      setSearchVal('');
      return;
    }
    if (e.target.closest('[data-search-all]')) {
      ASMR.unlock(); ASMR.ratchetTick(1, 0);
      curCat = 'all';
      $$('.ctab').forEach(x => x.classList.toggle('on', x.dataset.cat === 'all'));
      renderShelf();
      return;
    }
    const secBtn = e.target.closest('[data-sec-toggle]');
    if (secBtn) {
      ASMR.unlock(); ASMR.ratchetTick(0, 0);
      const cat = secBtn.dataset.secToggle;
      if (openSecs.has(cat)) openSecs.delete(cat); else openSecs.add(cat);
      renderShelf();
      return;
    }
    const b = e.target.closest('[data-open]'); if (!b) return;
    ASMR.unlock(); $('#audioTip').classList.add('hide');
    const card = CATALOG_BY_ID.get(b.dataset.open);
    if (!card) return;
    if (!PopGrowth.isUnlocked(card)) {
      if (PopGrowth.hasTrialAvailable && PopGrowth.hasTrialAvailable(card)) {
        lockedTrial = { card, remainSec: 15, totalSec: 15, elapsedSec: 0, triggered: false };
        ASMR.pop(1.12, 0, false);
        openCard(card.id, { isTrial: true });
        toast('✨ Free 15s preview! Unlock forever anytime', 2400);
        return;
      }
      ASMR.ratchetTick(2, 0);
      if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.lockedToyClicked) window.PopOverseasSDK.lockedToyClicked(card.id, card.unlockCost || 120, PopGrowth.coins);
      PopGrowth.showUnlockChoice(card, {
        onUnlocked: (freeFirst) => {
          markShelfDirty();
          enterCardWithCost(card, !!freeFirst);
        },
        onToast: toast,
      });
      return;
    }
    enterCardWithCost(card, false);
  });

  // 底部福利条领积分 & 顶部积分中心 & 许愿箱 & 分享海报
  const openShopUI = (tab = 'earn') => {
    ASMR.unlock(); ASMR.ratchetTick(2, 0);
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.shopOpened) window.PopOverseasSDK.shopOpened(curScreen === 'play' ? 'play_menu' : 'lobby');
    PopGrowth.openShop(tab, toast);
  };
  const openEarnBtn = $('#openEarnBtn');
  if (openEarnBtn) {
    openEarnBtn.addEventListener('click', () => {
      ASMR.unlock();
      if (!PopGrowth.isCheckedInToday()) {
        PopGrowth.claimDailyBonus(toast, true);
        syncScore();
        syncBanner();
      } else {
        openShopUI('earn');
      }
    });
  }
  $('#lobbyShopBtn').addEventListener('click', () => openShopUI('earn'));
  const playMoreBtn = $('#playMoreBtn');
  const playMoreMenu = $('#playMoreMenu');
  function closePlayMoreMenu() {
    playMoreMenu && playMoreMenu.classList.remove('show');
    playMoreBtn && playMoreBtn.classList.remove('open');
  }
  if (playMoreBtn && playMoreMenu) {
    playMoreBtn.addEventListener('click', e => {
      e.stopPropagation();
      ASMR.unlock(); ASMR.ratchetTick(1, 0);
      const willOpen = !playMoreMenu.classList.contains('show');
      playMoreMenu.classList.toggle('show', willOpen);
      playMoreBtn.classList.toggle('open', willOpen);
    });
    document.addEventListener('click', e => {
      if (!playMoreMenu.classList.contains('show')) return;
      if (e.target.closest('#playMoreMenu') || e.target.closest('#playMoreBtn')) return;
      closePlayMoreMenu();
    });
  }
  $('#playShopBtn').addEventListener('click', () => { closePlayMoreMenu(); openShopUI('props'); });
  $('#lobbyWishBtn').addEventListener('click', () => {
    ASMR.unlock(); ASMR.pop(1.15, 0, false);
    PopGrowth.openWishBox(toast);
  });
  PopGrowth.setOnChange((reason) => {
    syncScore(curScreen === 'play' && reason === 'coins');
    syncBanner();
    if (reason === 'unlock' || reason === 'all') markShelfDirty();
    if (curScreen === 'play' && (reason === 'props' || reason === 'all')) refreshUI();
  });

  const openSharePoster = () => {
    ASMR.unlock(); ASMR.pop(1.1, 0, false);
    saveScore(true);
    savePlayPrefs(true);
    const unlockedCount = CATALOG.filter(c => PopGrowth.isUnlocked(c)).length;
    PopGrowth.openPoster({
      lvText: getLvText(),
      score,
      unlockedCount,
      totalCount: CATALOG.length,
      showcase: getTopFavoriteShowcase(4),
    }, toast);
  };
  const playFavBtn = $('#playFavBtn');
  if (playFavBtn) {
    playFavBtn.addEventListener('click', () => {
      ASMR.unlock();
      if (activeCard) toggleFav(activeCard.id);
    });
  }
  $('#lobbyPosterBtn').addEventListener('click', openSharePoster);
  $('#playPosterBtn').addEventListener('click', () => { closePlayMoreMenu(); openSharePoster(); });

  // ---------- 进入 / 退出全屏游戏 ----------
  let cvRect = null;
  let stageScale = 1;
  function computeStageScale() {
    if (Math.min(W, H) < 540) return 1;
    const availH = Math.max(300, H - 150);
    return Math.max(1, Math.min(1.48, Math.min(W / 420, availH / 470)));
  }
  function updateCvRect() { cvRect = cv.getBoundingClientRect(); return cvRect; }
  function updatePlayTopSafe() {
    if (!cvRect) return;
    let maxBottom = 46;
    const hudEl = $('.play-hud');
    if (hudEl) {
      const hr = hudEl.getBoundingClientRect();
      if (hr.height > 4) maxBottom = Math.max(maxBottom, hr.bottom - cvRect.top);
    }
    if (elHintBar && elHintBar.textContent && elHintBar.textContent.trim()) {
      const st = getComputedStyle(elHintBar);
      if (st.display !== 'none' && st.visibility !== 'hidden') {
        const htr = elHintBar.getBoundingClientRect();
        if (htr.height > 4) maxBottom = Math.max(maxBottom, htr.bottom - cvRect.top);
      }
    }
    const tbEl = $('#trialBar');
    if (tbEl && !tbEl.classList.contains('hide')) {
      const tbr = tbEl.getBoundingClientRect();
      if (tbr.height > 4) maxBottom = Math.max(maxBottom, tbr.bottom - cvRect.top);
    }
    window.__PLAY_TOP_SAFE_LOCAL = Math.max(44, maxBottom + 8) / stageScale;
  }
  function fit() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = wrap.clientWidth || 390;
    H = wrap.clientHeight || 760;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    updateCvRect();
    stageScale = computeStageScale();
    const dockEl = elControls;
    if (dockEl && cvRect) {
      const dr = dockEl.getBoundingClientRect();
      window.__PLAY_DOCK_TOP_LOCAL = ((dr.height > 10 && dr.top > 120) ? Math.max(160, dr.top - cvRect.top - 18) : (H - 86)) / stageScale;
    }
    updatePlayTopSafe();
    if (active && active.resize) active.resize(W / stageScale, (H - 64) / stageScale);
  }
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => { if (curScreen === 'play') requestAnimationFrame(fit); }).observe(wrap);
  } else {
    window.addEventListener('resize', () => { if (curScreen === 'play') requestAnimationFrame(fit); }, { passive: true });
  }

  let lockedTrial = null;
  let userNavigated = false;
  function syncTrialPill() {
    const tb = $('#trialBar');
    if (!tb) return;
    if (!lockedTrial || curScreen !== 'play') { tb.classList.add('hide'); if (elHintBar) elHintBar.style.display = ''; return; }
    const remS = Math.max(1, Math.ceil(lockedTrial.remainSec));
    tb.textContent = `✨ Free Preview ${remS}s · Unlock Forever ›`;
    tb.classList.remove('hide');
    if (elHintBar) elHintBar.style.display = 'none';
  }
  const _tbInit = $('#trialBar');
  if (_tbInit) {
    _tbInit.addEventListener('click', () => {
      if (!lockedTrial || !lockedTrial.card) return;
      ASMR.ratchetTick(2, 0);
      openTrialUnlock(lockedTrial.card, !!lockedTrial.triggered);
    });
  }
  function openTrialUnlock(card, isEnd) {
    if (!card) return;
    releaseAllInput();
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.lockedToyClicked) window.PopOverseasSDK.lockedToyClicked(card.id, card.unlockCost || 120, PopGrowth.coins);
    PopGrowth.showUnlockChoice(card, {
      fromTrial: true,
      trialEnded: !!isEnd,
      onUnlocked: () => {
        lockedTrial = null;
        syncTrialPill();
        syncScore(); markShelfDirty();
      },
      onDismiss: () => {
        if (isEnd || (lockedTrial && lockedTrial.triggered)) {
          lockedTrial = null;
          syncTrialPill();
          backToLobby(true);
        }
      },
      onToast: toast,
    });
  }
  function openCard(cardId, opts) {
    if (typeof hideChalResultCard === 'function') hideChalResultCard();
    if (!(opts && opts.autoDirect)) userNavigated = true;
    releaseAllInput();
    if (!(opts && opts.isTrial)) { lockedTrial = null; }
    if (typeof PopAnalytics !== 'undefined') PopAnalytics.endToySession('switch');
    if (curScreen === 'play' && activeCard && !window._sdkToyEnded && typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.toySessionEnd) { window._sdkToyEnded = true; window.PopOverseasSDK.toySessionEnd(activeCard.id, activeCard.cat, (Date.now() - (window._sdkToyOpenTs || Date.now())) / 1000, 'switch', activeCard.toy === 'challenge'); }
    if (active && active.onExit) active.onExit();
    const card = CATALOG_BY_ID.get(cardId) || CATALOG[0];
    registerLoadedToys();
    const toy = card && TOYS[card.toy];
    if (!toy) {
      if (card) {
        toast('✨ Loading toy...', 1200);
        ensureToysBundle().then(() => { if (TOYS[card.toy]) openCard(cardId, opts); });
      }
      return;
    }
    activeCard = card;
    recordPlayOpen(card.id);
    if (typeof PopAnalytics !== 'undefined') {
      PopAnalytics.track('toy_open', { toy_id: card.id, toy_name: card.name, cat: card.cat, cost: getPlayCost(card) });
    }
    active = toy;
    active._errLogged = false;
    elControls._lastHtml = '';
    particles = []; floats = [];
    elToast.classList.remove('show'); clearTimeout(toastT);

    curScreen = 'play';
    $('#lobby').classList.remove('active');
    $('#play').classList.add('active');
    isDarkMode = !!toy.dark;
    document.body.classList.toggle('dark', isDarkMode);

    window._sdkToyOpenTs = Date.now();
    window._sdkToyEnded = false;
    if (typeof window.PopOverseasSDK !== 'undefined') {
      window.PopOverseasSDK.setScene && window.PopOverseasSDK.setScene('play:' + card.id);
      window.PopOverseasSDK.markToyOpened && window.PopOverseasSDK.markToyOpened(card.id);
      window.PopOverseasSDK.gameplayStart && window.PopOverseasSDK.gameplayStart();
    }
    if (!toy._inited) { toy._inited = true; toy.init(host); }
    if (card.sub && toy.setModel) toy.setModel(card.sub);
    if (card.sub && toy.setMode) toy.setMode(card.sub);
    if (toy.onEnter) toy.onEnter();

    $('#playName').textContent = (typeof PopI18n !== 'undefined' ? PopI18n.cardText(card).name : card.name);
    setHint(toy.hint || '');
    syncScore(true);
    syncFavUI();
    syncTrialPill();
    if (typeof window.PopOverseasSDK !== 'undefined') {
      if (card.toy !== 'challenge' && window.PopOverseasSDK.levelStart) window.PopOverseasSDK.levelStart(card.cat || 'toy', card.id);
    }
    requestAnimationFrame(() => { fit(); refreshUI(true); });
  }

  function backToLobby(skipInterstitial = false) {
    userNavigated = true;
    ASMR.ratchetTick(0, 0);
    ensureToysBundle();
    const _backDur = (Date.now() - (window._sdkToyOpenTs || Date.now())) / 1000;
    const _prevCat = activeCard ? activeCard.cat : '';
    if (lockedTrial) {
      if (lockedTrial.elapsedSec >= 5 && lockedTrial.card && PopGrowth.consumeTrial) PopGrowth.consumeTrial(lockedTrial.card.id);
      lockedTrial = null;
      syncTrialPill();
      markShelfDirty();
      skipInterstitial = true;
    }
    if (typeof window.PopOverseasSDK !== 'undefined') {
      if (activeCard && !window._sdkToyEnded && window.PopOverseasSDK.toySessionEnd) { window._sdkToyEnded = true; window.PopOverseasSDK.toySessionEnd(activeCard.id, activeCard.cat, _backDur, 'back', activeCard.toy === 'challenge'); }
      window.PopOverseasSDK.setScene && window.PopOverseasSDK.setScene('lobby');
      window.PopOverseasSDK.gameplayStop && window.PopOverseasSDK.gameplayStop(false);
      if (!skipInterstitial && _backDur >= 8 && _prevCat !== 'cyber' && window.PopOverseasSDK.maybeShowInterstitial) window.PopOverseasSDK.maybeShowInterstitial('back_to_lobby');
    }
    if (typeof hideChalResultCard === 'function') hideChalResultCard();
    releaseAllInput();
    saveScore(true);
    savePlayPrefs(false);
    if (typeof PopAnalytics !== 'undefined') PopAnalytics.endToySession('back');
    if (active && active.onExit) active.onExit();
    curScreen = 'lobby';
    active = null;
    isDarkMode = false;
    document.body.classList.remove('dark');
    elToast.classList.remove('show'); clearTimeout(toastT);
    $('#play').classList.remove('active');
    $('#lobby').classList.add('active');
    $('#lobby').scrollLeft = 0;
    document.documentElement.scrollLeft = 0;
    syncScore(false);
    if (shelfDirty) renderShelf();
    else { syncBanner(); syncFavUI(); }
  }
  $('#backBtn').addEventListener('click', () => { closePlayMoreMenu(); backToLobby(); });

  // ---------- 音效按钮同步（平面 SVG 切换） ----------
  function syncAudioBtns() {
    $$('[data-stereo]').forEach(b => { b.classList.toggle('on', ASMR.stereo); b.classList.toggle('off', !ASMR.stereo); });
    $$('[data-mute]').forEach(b => { b.classList.toggle('muted', ASMR.muted); b.classList.toggle('off', ASMR.muted); });
    const stEl = $('#playStereoState');
    if (stEl) {
      const isEn = typeof PopI18n !== 'undefined' && PopI18n.isEn();
      stEl.textContent = ASMR.stereo ? (isEn ? 'ON' : '开') : (isEn ? 'OFF' : '关');
    }
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-stereo]')) {
      ASMR.unlock(); ASMR.setStereo(!ASMR.stereo); syncAudioBtns();
      if (typeof PopAnalytics !== 'undefined') PopAnalytics.track('audio_toggle', { action: ASMR.stereo ? 'stereo_on' : 'stereo_off' });
      toast(ASMR.stereo ? '🎧 耳机立体声定位已开启' : '已切换为单声道');
      ASMR.pop(1, 0, false);
    } else if (e.target.closest('[data-mute]')) {
      ASMR.unlock(); ASMR.setMuted(!ASMR.muted); syncAudioBtns();
      if (typeof PopAnalytics !== 'undefined') PopAnalytics.track('audio_toggle', { action: ASMR.muted ? 'mute_on' : 'mute_off' });
      if (!ASMR.muted) ASMR.pop(1, 0, false);
    }
  });

  // ---------- 子控制区点击 & 长按 ----------
  const controls = $('#controls');
  controls.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || !active) return;
    ASMR.unlock(); $('#audioTip').classList.add('hide');
    const _resolveSub = (toyObj, actName, actVal) => {
      if (!toyObj || !actName) return null;
      let sid = null;
      if (actName === 'model' && toyObj.id === 'squishy' && typeof ToySquishy !== 'undefined' && ToySquishy.MODELS[+actVal]) sid = ToySquishy.MODELS[+actVal].id;
      else if (actName === 'flower' && toyObj.id === 'flower' && typeof ToyFlower !== 'undefined' && ToyFlower.FLOWERS[+actVal]) sid = ToyFlower.FLOWERS[+actVal].id;
      else if (actName === 'mode' && toyObj.MODES) {
        const m = toyObj.MODES[+actVal] || (Array.isArray(toyObj.MODES) && toyObj.MODES.find(x => x && x.id === actVal));
        if (m) sid = m.id;
      } else if (actName === 'scene' && toyObj.SCENES) {
        const sc = toyObj.SCENES[+actVal] || (Array.isArray(toyObj.SCENES) && toyObj.SCENES.find(x => x && x.id === actVal));
        if (sc) sid = sc.id;
      }
      return sid ? (CATALOG.find(c => c.toy === toyObj.id && c.sub === sid) || null) : null;
    };
    const _subCard = _resolveSub(active, b.dataset.act, b.dataset.v);
    if (_subCard && !PopGrowth.isUnlocked(_subCard)) {
      ASMR.ratchetTick(2, 0);
      if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.lockedToyClicked) window.PopOverseasSDK.lockedToyClicked(_subCard.id, _subCard.unlockCost || 120, PopGrowth.coins);
      PopGrowth.showUnlockChoice(_subCard, {
        onUnlocked: () => {
          syncScore(); markShelfDirty();
          if (active && active.onAction) active.onAction(b.dataset.act, b.dataset.v);
          syncActiveCardBySub(_subCard.toy, _subCard.sub);
          if (activeCard) $('#playName').textContent = (typeof PopI18n !== 'undefined' ? PopI18n.cardText(activeCard).name : activeCard.name);
          if (active && typeof active.hint === 'string') setHint(active.hint);
          refreshUI(true);
        },
        onToast: toast,
      });
      return;
    }
    const _actName = b.dataset.act || '';
    const _actDur = (Date.now() - (window._sdkToyOpenTs || Date.now())) / 1000;
    const _wonChallenge = !!(active && typeof active.isLevelWon === 'function' && active.isLevelWon());
    if (/^(brNext|clNext|soNext|scNext)$/.test(_actName) && _wonChallenge && typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.maybeShowInterstitial) {
      window.PopOverseasSDK.maybeShowInterstitial('puzzle_complete');
    } else if (/^(brReset|mgReset|clReset|soReset|scReset)$/.test(_actName) && _actDur >= 8 && typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.maybeShowInterstitial) {
      window.PopOverseasSDK.maybeShowInterstitial('toy_restart');
    }
    active.onAction && active.onAction(b.dataset.act, b.dataset.v);
    if (active.id === 'squishy' && b.dataset.act === 'model') {
      const m = ToySquishy.MODELS[+b.dataset.v];
      if (m) { $('#playName').textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(m.name) : m.name; syncActiveCardBySub('squishy', m.id); }
    } else if (active.id === 'flower' && b.dataset.act === 'flower') {
      const f = ToyFlower.FLOWERS && ToyFlower.FLOWERS[+b.dataset.v];
      if (f) { $('#playName').textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(f.name) : f.name; syncActiveCardBySub('flower', f.id); }
    } else if (active.id === 'slice' && b.dataset.act === 'mode') {
      const m = ToySlice.MODES && ToySlice.MODES[+b.dataset.v];
      if (m) { $('#playName').textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(m.name) : m.name; syncActiveCardBySub('slice', m.id); }
    } else if (active.id === 'ice' && b.dataset.act === 'mode') {
      const m = ToyIce.MODES && ToyIce.MODES[+b.dataset.v];
      if (m) { $('#playName').textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(m.name) : m.name; syncActiveCardBySub('ice', m.id); }
    } else if (active.id === 'makeup' && b.dataset.act === 'mode') {
      const m = ToyMakeup.MODES && ToyMakeup.MODES[+b.dataset.v];
      if (m) { $('#playName').textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(m.name) : m.name; syncActiveCardBySub('makeup', m.id); }
    } else if (active.id === 'balloon' && b.dataset.act === 'mode') {
      const m = ToyBalloon.MODES && ToyBalloon.MODES[+b.dataset.v];
      if (m) { $('#playName').textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(m.name.replace(/^[^\u4e00-\u9fa5]+/, '')) : m.name.replace(/^[^\u4e00-\u9fa5]+/, ''); syncActiveCardBySub('balloon', m.id); }
    } else if (active.id === 'slingshot' && b.dataset.act === 'mode') {
      const m = ToySlingshot.MODES && ToySlingshot.MODES[+b.dataset.v];
      if (m) $('#playName').textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(m.name.replace(/^[^\u4e00-\u9fa5]+/, '')) : m.name.replace(/^[^\u4e00-\u9fa5]+/, '');
    } else if (active.id === 'ocd' && b.dataset.act === 'mode') {
      const m = ToyOcd.MODES && ToyOcd.MODES[+b.dataset.v];
      if (m) { $('#playName').textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(m.name.replace(/^[^\u4e00-\u9fa5]+/, '')) : m.name.replace(/^[^\u4e00-\u9fa5]+/, ''); syncActiveCardBySub('ocd', m.id); }
    } else if (active.id === 'craft' && b.dataset.act === 'mode') {
      const m = ToyCraft.MODES && ToyCraft.MODES[+b.dataset.v];
      if (m) { $('#playName').textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(m.name.replace(/^[^\u4e00-\u9fa5]+/, '')) : m.name.replace(/^[^\u4e00-\u9fa5]+/, ''); syncActiveCardBySub('craft', m.id); }
    } else if (active.id === 'food' && b.dataset.act === 'mode') {
      const m = ToyFood.MODES && ToyFood.MODES[+b.dataset.v];
      if (m) { $('#playName').textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(m.name.replace(/^[^\u4e00-\u9fa5]+/, '')) : m.name.replace(/^[^\u4e00-\u9fa5]+/, ''); syncActiveCardBySub('food', m.id); }
    } else if (active.id === 'fire' && b.dataset.act === 'mode') {
      const m = ToyFire.MODES && ToyFire.MODES[+b.dataset.v];
      if (m) $('#playName').textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(m.name.replace(/^[^\u4e00-\u9fa5]+/, '')) : m.name.replace(/^[^\u4e00-\u9fa5]+/, '');
    } else if (active.id === 'kitchen' && b.dataset.act === 'mode') {
      const m = ToyKitchen.MODES && ToyKitchen.MODES[+b.dataset.v];
      if (m) { $('#playName').textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(m.name.replace(/^[^\u4e00-\u9fa5]+/, '')) : m.name.replace(/^[^\u4e00-\u9fa5]+/, ''); syncActiveCardBySub('kitchen', m.id); }
    } else if (active.id === 'challenge' && b.dataset.act === 'mode') {
      const idx = +b.dataset.v;
      const ids = ['bridge', 'screw', 'clean', 'sort', 'merge'];
      if (ids[idx]) syncActiveCardBySub('challenge', ids[idx]);
      if (activeCard) $('#playName').textContent = (typeof PopI18n !== 'undefined' ? PopI18n.cardText(activeCard).name : activeCard.name);
    } else if (active.id === 'extra' && b.dataset.act === 'mode') {
      const idx = +b.dataset.v;
      const ids = ['popcorn', 'bubble_blow', 'hourglass', 'snow_draw', 'forge', 'wax_seal', 'eraser'];
      if (ids[idx]) syncActiveCardBySub('extra', ids[idx]);
      if (activeCard) $('#playName').textContent = (typeof PopI18n !== 'undefined' ? PopI18n.cardText(activeCard).name : activeCard.name);
    } else if (active.id === 'sensory' && b.dataset.act === 'mode') {
      const m = ToySensory.MODES && ToySensory.MODES[+b.dataset.v];
      if (m) { $('#playName').textContent = (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(m.name.replace(/^[^\u4e00-\u9fa5]+/, '')) : m.name.replace(/^[^\u4e00-\u9fa5]+/, ''); syncActiveCardBySub('sensory', m.id); }
    }
    if (active && typeof active.hint === 'string') setHint(active.hint);
  });
  let holding = null;
  controls.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-hold]'); if (!b || !active) return;
    e.preventDefault();
    ASMR.unlock(); $('#audioTip').classList.add('hide');
    holding = b.dataset.hold;
    try { b.setPointerCapture(e.pointerId); } catch (_) {}
    active.onHold && active.onHold(holding, true);
  });
  const releaseHold = () => {
    if (!holding) return;
    const h = holding; holding = null;
    active && active.onHold && active.onHold(h, false);
  };
  controls.addEventListener('pointerup', releaseHold, { passive: true });
  controls.addEventListener('pointercancel', releaseHold, { passive: true });
  controls.addEventListener('lostpointercapture', releaseHold, { passive: true });
  window.addEventListener('pointerup', releaseHold, { passive: true });

  // ---------- 画布触控（支持多指 / 双手同步捏点击 & 单指兼容） ----------
  function pt(e) {
    const r = cvRect || updateCvRect();
    return [(e.clientX - r.left) / stageScale, (e.clientY - r.top - 18) / stageScale];
  }
  const activePointers = new Map();
  let downId = null;
  function releaseAllInput() {
    releaseHold();
    if (activePointers.size > 0) {
      const ids = Array.from(activePointers.keys());
      activePointers.clear();
      if (active && active.onMultiUp) {
        ids.forEach(id => { try { active.onMultiUp(id, activePointers); } catch (_) {} });
      } else if (downId !== null) {
        downId = null;
        active && active.onUp && active.onUp();
      }
    } else if (downId !== null) {
      downId = null;
      active && active.onUp && active.onUp();
    }
  }
  cv.addEventListener('pointerdown', e => {
    if (curScreen !== 'play') return;
    if (activeCard && typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.markInteraction) window.PopOverseasSDK.markInteraction(activeCard.id, activeCard.cat);
    e.preventDefault();
    ASMR.unlock(); $('#audioTip').classList.add('hide');
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    updateCvRect();
    const [x, y] = pt(e);
    activePointers.set(e.pointerId, { x, y });
    if (active && active.onMultiDown) {
      active.onMultiDown(e.pointerId, x, y, activePointers);
    } else if (downId === null) {
      downId = e.pointerId;
      active && active.onDown && active.onDown(x, y);
    }
  });
  cv.addEventListener('pointermove', e => {
    if (!activePointers.has(e.pointerId)) return;
    const [x, y] = pt(e);
    activePointers.set(e.pointerId, { x, y });
    if (active && active.onMultiMove) {
      active.onMultiMove(e.pointerId, x, y, activePointers);
    } else if (downId === e.pointerId) {
      active && active.onMove && active.onMove(x, y);
    }
  }, { passive: true });
  const up = e => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.delete(e.pointerId);
    if (active && active.onMultiUp) {
      active.onMultiUp(e.pointerId, activePointers);
    } else if (downId === e.pointerId) {
      downId = null;
      active && active.onUp && active.onUp();
    }
  };
  cv.addEventListener('pointerup', up, { passive: true });
  cv.addEventListener('pointercancel', up, { passive: true });

  // ---------- 首页梦幻流星划过 & 星光闪烁粒子装饰 ----------
  const fxCv = $('#lobbyFx'), fxCtx = fxCv ? fxCv.getContext('2d') : null;
  let fxW = 390, fxH = 844;
  const fxStars = Array.from({ length: 22 }, (_, i) => ({
    x: (i * 67 % 96 + 2) / 100, y: (i * 43 % 94 + 3) / 100,
    sz: 3 + (i % 3) * 2.2, ph: i * 1.4, spd: 1.2 + (i % 4) * 0.4,
    col: i % 3 === 0 ? '#FF85A1' : i % 3 === 1 ? '#FBBF24' : '#7DD3FC',
  }));
  const meteors = [];
  let meteorCd = 0.6;
  function fitLobbyFx() {
    if (!fxCv) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    fxW = fxCv.clientWidth || 390; fxH = fxCv.clientHeight || 844;
    fxCv.width = Math.round(fxW * d); fxCv.height = Math.round(fxH * d);
    fxCtx.setTransform(d, 0, 0, d, 0, 0);
  }
  window.addEventListener('resize', () => { fitLobbyFx(); if (curScreen === 'play') cvRect = null; }, { passive: true });
  fitLobbyFx();

  function drawLobbyFx(dt, nowSec) {
    if (!fxCtx || curScreen !== 'lobby') return;
    fxCtx.clearRect(0, 0, fxW, fxH);
    // 闪烁四角小星芒
    for (const st of fxStars) {
      const a = 0.16 + 0.45 * Math.abs(Math.sin(nowSec * st.spd + st.ph));
      const sx = st.x * fxW, sy = st.y * fxH, r = st.sz;
      fxCtx.globalAlpha = a; fxCtx.fillStyle = st.col;
      fxCtx.beginPath();
      fxCtx.moveTo(sx, sy - r); fxCtx.quadraticCurveTo(sx, sy, sx + r, sy);
      fxCtx.quadraticCurveTo(sx, sy, sx, sy + r); fxCtx.quadraticCurveTo(sx, sy, sx - r, sy);
      fxCtx.quadraticCurveTo(sx, sy, sx, sy - r); fxCtx.fill();
    }
    fxCtx.globalAlpha = 1;
    // 梦幻对角流星
    meteorCd -= dt;
    if (meteorCd <= 0) {
      meteorCd = 1.6 + Math.random() * 2.2;
      meteors.push({
        x: fxW * (0.35 + Math.random() * 0.75), y: -15 + Math.random() * fxH * 0.35,
        vx: -(240 + Math.random() * 140), vy: 150 + Math.random() * 90,
        len: 70 + Math.random() * 65, life: 1,
        col: Math.random() < 0.5 ? '#FF7AA2' : '#F59E0B',
      });
    }
    for (let i = meteors.length - 1; i >= 0; i--) {
      const mt = meteors[i];
      mt.x += mt.vx * dt; mt.y += mt.vy * dt; mt.life -= dt * 0.85;
      if (mt.life <= 0 || mt.x < -120 || mt.y > fxH + 120) { meteors.splice(i, 1); continue; }
      const sp = Math.hypot(mt.vx, mt.vy) || 1;
      const tx = mt.x - (mt.vx / sp) * mt.len, ty = mt.y - (mt.vy / sp) * mt.len;
      fxCtx.save();
      const mg = fxCtx.createLinearGradient(mt.x, mt.y, tx, ty);
      mg.addColorStop(0, `rgba(255, 255, 255, ${mt.life * 0.95})`);
      mg.addColorStop(0.25, mt.col);
      mg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      fxCtx.globalAlpha = mt.life * 0.78;
      fxCtx.strokeStyle = mg; fxCtx.lineWidth = 2.6; fxCtx.lineCap = 'round';
      fxCtx.beginPath(); fxCtx.moveTo(mt.x, mt.y); fxCtx.lineTo(tx, ty); fxCtx.stroke();
      // 流星头亮星点
      fxCtx.fillStyle = '#FFFFFF';
      fxCtx.beginPath(); fxCtx.arc(mt.x, mt.y, 2.8, 0, Math.PI * 2); fxCtx.fill();
      fxCtx.restore();
    }
  }

  // ---------- 60fps 渲染循环（后台自动挂起省电，恢复无缝续帧） ----------
  let last = performance.now();
  let rafId = 0;
  let sdkPaused = false;
  window.__POP_SET_PAUSED = (p) => { sdkPaused = !!p; if (!sdkPaused) last = performance.now(); };
  window.addEventListener('popasmr:audiosync', () => { try { syncAudioBtns(); } catch (_) {} });
  window.addEventListener('popasmr:sdksync', () => { try { if (curScreen === 'play') { elControls._lastHtml = ''; refreshUI(false); } } catch (_) {} });
  let pageHidden = typeof document !== 'undefined' && document.hidden;
  function startLoop() {
    if (!rafId && !pageHidden) {
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }
  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }
  function frame(now) {
    rafId = 0;
    if (pageHidden) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    drawLobbyFx(dt, now / 1000);

    if (curScreen === 'play' && active) {
      if (lockedTrial && !lockedTrial.triggered && !sdkPaused && !window.__POP_SDK_PAUSED && !document.querySelector('.modal-mask.show')) {
        lockedTrial.elapsedSec += dt;
        lockedTrial.remainSec = Math.max(0, lockedTrial.totalSec - lockedTrial.elapsedSec);
        syncTrialPill();
        if (lockedTrial.remainSec <= 0) {
          lockedTrial.triggered = true;
          if (lockedTrial.card && PopGrowth.consumeTrial) PopGrowth.consumeTrial(lockedTrial.card.id);
          markShelfDirty();
          openTrialUnlock(lockedTrial.card, true);
        }
      }
      if (!sdkPaused) try { active.update && active.update(dt); } catch (err) {
        if (!active._errLogged) { active._errLogged = true; console.error('[PopToy update]', active.id, err); }
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.vy += p.wet ? 0.24 : 0.20;
        p.vx *= 0.97; p.rot += p.vr; p.life -= dt * 1.9;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (let i = floats.length - 1; i >= 0; i--) {
        const f = floats[i]; f.y += f.vy; f.life -= dt * 1.45;
        if (f.life <= 0) floats.splice(i, 1);
      }
      shakeMag *= 0.82; if (shakeMag < 0.15) shakeMag = 0;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.translate(0, 18);
      if (shakeMag > 0) ctx.translate((Math.random() - 0.5) * shakeMag * 2, (Math.random() - 0.5) * shakeMag * 2);
      if (stageScale !== 1) ctx.scale(stageScale, stageScale);
      try { active.draw && active.draw(ctx); } catch (err) {
        if (!active._errLogged) { active._errLogged = true; console.error('[PopToy draw]', active.id, err); }
      }

      if (particles.length) {
        for (const p of particles) {
          const al = Math.max(0, p.life);
          if (p.glitter) {
            ctx.save(); ctx.globalAlpha = al; ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            ctx.fillStyle = p.col;
            const sr = Math.max(1.2, p.r * al);
            ctx.beginPath();
            for (let k = 0; k < 4; k++) {
              const ang = k * Math.PI * 0.5;
              ctx.lineTo(Math.cos(ang) * sr, Math.sin(ang) * sr);
              ctx.lineTo(Math.cos(ang + Math.PI * 0.25) * sr * 0.36, Math.sin(ang + Math.PI * 0.25) * sr * 0.36);
            }
            ctx.closePath(); ctx.fill();
            ctx.restore();
          } else if (p.shard) {
            ctx.save(); ctx.globalAlpha = al; ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            ctx.fillStyle = p.col;
            ctx.beginPath(); ctx.moveTo(-p.r, -p.r * 0.4); ctx.lineTo(p.r, 0); ctx.lineTo(-p.r * 0.3, p.r * 0.9); ctx.closePath(); ctx.fill();
            ctx.restore();
          } else {
            const rad = Math.max(0.1, p.r * p.life);
            ctx.globalAlpha = al;
            ctx.fillStyle = p.col;
            ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();
            if (p.wet) {
              ctx.fillStyle = 'rgba(255,255,255,0.85)';
              ctx.beginPath(); ctx.arc(p.x - p.r * 0.25, p.y - p.r * 0.25, Math.max(0.1, p.r * 0.3 * p.life), 0, Math.PI * 2); ctx.fill();
            }
          }
        }
        ctx.globalAlpha = 1;
      }
      if (floats.length) {
        ctx.save();
        ctx.font = '800 15px -apple-system, "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = isDarkMode ? 'rgba(8, 11, 20, 0.96)' : 'rgba(255, 255, 255, 0.96)';
        ctx.lineWidth = isDarkMode ? 5.5 : 4.2;
        for (const f of floats) {
          ctx.globalAlpha = Math.max(0, f.life);
          ctx.strokeText(f.text, f.x, f.y);
          ctx.fillStyle = f.col;
          ctx.fillText(f.text, f.x, f.y);
        }
        ctx.restore();
      }
      ctx.restore();
    }
    if (!pageHidden) rafId = requestAnimationFrame(frame);
  }

  // ---------- 个人主页 & 好友排行榜弹窗（点击左上角头像呼出） ----------
  const PROFILE_KEY = 'popasmr_profile_v1';
  const FRIENDS_KEY = 'popasmr_friends_v1';
  const AVATAR_OPTIONS = [
    { id: 'logo', label: 'PopBurst Egg', src: 'assets/app_logo.webp?v=125' },
    { id: 'av_cat', label: 'Headphone Cat', src: 'assets/av_cat.webp?v=195' },
    { id: 'av_bunny', label: 'Blush Bunny', src: 'assets/av_bunny.webp?v=195' },
    { id: 'av_bear', label: 'Honey Bear', src: 'assets/av_bear.webp?v=195' },
    { id: 'av_fox', label: 'Cozy Fox', src: 'assets/av_fox.webp?v=195' },
    { id: 'av_panda', label: 'Chibi Panda', src: 'assets/av_panda.webp?v=195' },
  ];
  const LEGACY_AV_MAP = { '🐱': 'av_cat', '🐰': 'av_bunny', '🧸': 'av_bear', '🦊': 'av_fox', '🐼': 'av_panda' };
  function resolveAvatarSrc(avId) {
    const mapped = LEGACY_AV_MAP[avId] || avId || 'logo';
    const found = AVATAR_OPTIONS.find(a => a.id === mapped);
    return found ? found.src : null;
  }
  const DEFAULT_FRIENDS = [
    { id: 'POP-3091', name: '软萌芝士球', avatar: 'av_cat', score: 62800, playing: '窗外下雨', online: true },
    { id: 'POP-5428', name: '雨夜听风猫', avatar: 'av_fox', score: 44600, playing: '炉火噼啪听火', online: true },
    { id: 'POP-7164', name: '冰晶脆脆鲨', avatar: 'av_bunny', score: 27900, playing: '流油咸鸭蛋', online: false },
    { id: 'POP-4215', name: '极光小木鱼', avatar: 'av_panda', score: 18500, playing: '禅意手作木鱼', online: true },
    { id: 'POP-6830', name: '抹茶研磨师', avatar: 'av_bear', score: 12900, playing: '古法研磨工坊', online: false },
  ];

  let profileData = (() => {
    const uid = 'POP-' + (1000 + Math.floor(Math.random() * 8999));
    try {
      const saved = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        return {
          nick: saved.nick || 'PopBurst Player',
          avatar: saved.avatar || 'logo',
          uid: saved.uid || uid,
          likedDate: saved.likedDate || '',
          likedIds: Array.isArray(saved.likedIds) ? saved.likedIds : [],
        };
      }
    } catch (_) {}
    const init = { nick: 'PopBurst Player', avatar: 'logo', uid, likedDate: '', likedIds: [] };
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(init)); } catch (_) {}
    return init;
  })();

  let friendList = (() => {
    try {
      const arr = JSON.parse(localStorage.getItem(FRIENDS_KEY) || 'null');
      if (Array.isArray(arr) && arr.length) return arr;
    } catch (_) {}
    return DEFAULT_FRIENDS.map(f => ({ ...f }));
  })();

  let profileTab = 'info';

  function saveProfile() {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profileData)); } catch (_) {}
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.syncStorage) window.PopOverseasSDK.syncStorage(false);
  }
  function saveFriends() {
    try { localStorage.setItem(FRIENDS_KEY, JSON.stringify(friendList)); } catch (_) {}
  }
  function todayKeyStr() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }
  function syncAvatarVisuals() {
    const mapped = LEGACY_AV_MAP[profileData.avatar] || profileData.avatar || 'logo';
    const imgSrc = resolveAvatarSrc(mapped);
    const isEmoji = !imgSrc;
    const pairs = [
      ['#lobbyAvatarImg', '#lobbyAvatarEmoji'],
      ['#profileAvatarImg', '#profileAvatarEmoji'],
    ];
    pairs.forEach(([imgSel, emSel]) => {
      const img = $(imgSel), em = $(emSel);
      if (img) {
        img.classList.toggle('hide', isEmoji);
        if (imgSrc && img.getAttribute('src') !== imgSrc) img.setAttribute('src', imgSrc);
      }
      if (em) {
        em.classList.toggle('hide', !isEmoji);
        if (isEmoji) em.textContent = profileData.avatar;
      }
    });
    const nickEl = $('#profileNickTxt');
    if (nickEl) nickEl.textContent = profileData.nick || 'PopBurst Player';
    const idEl = $('#profileIdChip');
    if (idEl) idEl.textContent = `ID: ${profileData.uid} 📋`;
  }

  function renderProfileModal() {
    const isEn = typeof PopI18n !== 'undefined' && PopI18n.isEn();
    syncScore();
    syncAvatarVisuals();
    const titleEl = $('#profileModalTitle');
    if (titleEl) titleEl.textContent = isEn ? '✨ My Profile' : '✨ 我的解压主页';
    profileTab = 'info';
    const scoreLbl = $('#profileScoreLabel');
    if (scoreLbl) scoreLbl.textContent = isEn ? 'Score' : '解压值';
    const tabInfo = $('#ptabInfo');
    const tabFr = $('#ptabFriends');
    if (tabInfo) {
      tabInfo.textContent = isEn ? '👤 Profile' : '👤 个人信息';
      tabInfo.classList.toggle('on', profileTab === 'info');
    }
    if (tabFr) {
      tabFr.textContent = isEn ? `👥 Friends (${friendList.length})` : `👥 好友列表 (${friendList.length})`;
      tabFr.classList.toggle('on', profileTab === 'friends');
    }

    const body = $('#profileBody');
    const footer = $('#profileFooter');
    if (!body) return;

    const today = todayKeyStr();
    if (profileData.likedDate !== today) {
      profileData.likedDate = today;
      profileData.likedIds = [];
      saveProfile();
    }

    if (profileTab === 'info') {
      const unlockedN = CATALOG.filter(c => PopGrowth.isUnlocked(c)).length;
      const playedN = Object.keys(playPrefs).filter(id => CATALOG_BY_ID.has(id) && playPrefs[id] && ((playPrefs[id].opens || 0) > 0 || (playPrefs[id].pts || 0) > 0)).length;
      const lv = getLvNum();
      const medals = [
        { em: '🌱', title: isEn ? 'First Pop' : '初次解压', sub: isEn ? '100+ pts' : '解压值 ≥100', ok: score >= 100 },
        { em: '🔥', title: isEn ? '10K Burst' : '破万爽感', sub: isEn ? '10k+ pts' : '解压值 ≥1万', ok: score >= 10000 },
        { em: '❤️', title: isEn ? 'Collector' : '心动收藏', sub: isEn ? '1+ fav' : '收藏 ≥1 款', ok: favIds.length >= 1 },
        { em: '👑', title: isEn ? 'Lv.100 Master' : '百级大师', sub: 'Lv.100+', ok: lv >= 100 },
        { em: '🧸', title: isEn ? 'Toy Explorer' : '玩具图鉴', sub: isEn ? '25+ played' : '体验 ≥25 款', ok: playedN >= 25 },
        { em: '🎯', title: isEn ? 'Toy Fan' : '收藏达人', sub: isEn ? '8+ played' : '体验 ≥8 款', ok: playedN >= 8 },
      ];
      const curAv = LEGACY_AV_MAP[profileData.avatar] || profileData.avatar || 'logo';
      const avHtml = AVATAR_OPTIONS.map(opt => {
        const on = curAv === opt.id;
        return `<button type="button" class="av-opt ${on ? 'on' : ''}" data-pick-av="${opt.id}" title="${opt.label}"><img src="${opt.src}" alt="${opt.label}"></button>`;
      }).join('');

      body.innerHTML = `
        <div class="prof-kpi-grid">
          <div class="prof-kpi"><b>${isEn ? (score >= 1000000 ? (score / 1000000).toFixed(1) + 'M' : score >= 10000 ? (score / 1000).toFixed(1) + 'k' : score) : (score >= 10000 ? (score / 10000).toFixed(1) + 'w' : score)}</b><span>${isEn ? 'Score' : '解压值'}</span></div>
          <div class="prof-kpi"><b>${PopGrowth.coins}</b><span>${isEn ? 'Gems' : '可用积分'}</span></div>
          <div class="prof-kpi"><b>${playedN}/${CATALOG.length}</b><span>${isEn ? 'Played' : '已体验'}</span></div>
          <div class="prof-kpi"><b>${favIds.length}</b><span>${isEn ? 'Favs' : '已收藏'}</span></div>
        </div>
        <div class="prof-sec-title"><span>🎨 ${isEn ? 'Choose Avatar' : '切换个性头像'}</span><small>${isEn ? 'Syncs to header' : '同步显示在左上角'}</small></div>
        <div class="avatar-picker-row">${avHtml}</div>
        <div class="prof-sec-title"><span>🏆 ${isEn ? 'Achievements' : '解压成就勋章'}</span><small>${medals.filter(m => m.ok).length}/${medals.length}</small></div>
        <div class="medal-grid">
          ${medals.map(m => `<div class="medal-item ${m.ok ? '' : 'locked'}"><em>${m.em}</em><b>${m.title}</b><small>${m.sub}</small></div>`).join('')}
        </div>
      `;
      if (footer) {
        footer.innerHTML = `<button type="button" class="act-btn primary-press full-btn" data-prof-close="1">${isEn ? '✨ Keep Playing' : '✨ 继续解压'}</button>`;
      }
    } else {
      const meRow = {
        id: profileData.uid,
        name: profileData.nick || '捏捏达人',
        avatar: profileData.avatar || 'logo',
        score,
        playing: activeCard ? activeCard.name : (isEn ? 'Lobby' : '爽感爆爆屋'),
        online: true,
        isMe: true,
      };
      const ranked = [...friendList, meRow].sort((a, b) => b.score - a.score);
      const listHtml = ranked.map((fr, idx) => {
        const rankBadge = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}`;
        const fLv = Math.floor(fr.score / 150) + 1;
        const avSrc = resolveAvatarSrc(fr.avatar);
        const safeName = escHtml(fr.name);
        const safeId = escHtml(fr.id);
        const avContent = avSrc
          ? `<img src="${avSrc}" alt="${safeName}">`
          : escHtml(fr.avatar);
        const liked = profileData.likedIds.includes(fr.id);
        const scoreFmt = fr.score >= 10000 ? `${(fr.score / 10000).toFixed(1)}w` : String(fr.score);
        const subTxt = fr.isMe
          ? (isEn ? 'My live rank' : '我的实时排名')
          : `${fr.online ? '🟢 ' : '⚪ '}${isEn ? 'Loves' : '常玩'} · ${escHtml(fr.playing)}`;
        return `<div class="friend-row ${fr.isMe ? 'is-me' : ''}">
          <span class="fr-rank">${rankBadge}</span>
          <span class="fr-av">${avContent}</span>
          <div class="fr-info">
            <div class="fr-name-line"><b>${safeName}</b><span class="fr-lv">Lv.${fLv}</span></div>
            <small class="fr-sub">${subTxt}</small>
          </div>
          <div class="fr-right">
            <span class="fr-score">✨ ${scoreFmt}</span>
            ${fr.isMe
              ? `<span class="fr-me-tag">${isEn ? 'ME' : '我'}</span>`
              : `<button type="button" class="fr-like-btn ${liked ? 'on' : ''}" data-like-fr="${safeId}">${liked ? (isEn ? '❤️ Liked' : '❤️ 已赞') : (isEn ? '👍 Like' : '👍 点赞')}</button>`
            }
          </div>
        </div>`;
      }).join('');

      body.innerHTML = `
        <div class="friend-add-bar">
          <input type="text" id="friendAddInput" maxlength="16" placeholder="${isEn ? 'Enter friend ID or name...' : '输入好友 ID 或昵称添加…'}">
          <button type="button" class="friend-add-btn" data-add-fr="1">${isEn ? '+ Add' : '+ 添加'}</button>
        </div>
        <div class="prof-sec-title"><span>🏆 ${isEn ? 'Friends Leaderboard' : '好友解压排行榜'}</span><small>${isEn ? '1st daily like +5💎' : '每日首次点赞 +5💎'}</small></div>
        <div class="friend-list">${listHtml}</div>
      `;
      if (footer) {
        footer.innerHTML = `<button type="button" class="act-btn full-btn choice-share-btn" data-prof-poster="1">${isEn ? '📤 Invite Friends (+30💎)' : '📤 分享海报邀请好友 (+30💎)'}</button>`;
      }
    }
  }

  function openProfileModal(defaultTab = 'info') {
    profileTab = defaultTab;
    renderProfileModal();
    const m = $('#profileModal');
    if (m) m.classList.add('show');
  }

  const profileOpenBtn = $('#profileOpenBtn');
  if (profileOpenBtn) {
    profileOpenBtn.addEventListener('click', () => {
      ASMR.unlock(); ASMR.pop(1.12, 0, false);
      openProfileModal('info');
    });
  }
  const profileCloseBtn = $('#profileCloseBtn');
  if (profileCloseBtn) {
    profileCloseBtn.addEventListener('click', () => {
      const m = $('#profileModal'); if (m) m.classList.remove('show');
    });
  }
  const profileModalEl = $('#profileModal');
  if (profileModalEl) {
    profileModalEl.addEventListener('click', e => {
      if (e.target === profileModalEl) profileModalEl.classList.remove('show');
    });
  }
  $$('.profile-tabs .shop-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      ASMR.ratchetTick(1, 0);
      profileTab = btn.dataset.ptab || 'info';
      renderProfileModal();
    });
  });

  // 昵称编辑
  const editNickBtn = $('#profileEditNickBtn');
  const nickRowEl = $('#profileNickRow');
  const nickEditWrap = $('#profileNickEditWrap');
  const nickInputEl = $('#profileNickInput');
  const nickSaveBtn = $('#profileNickSaveBtn');
  function finishNickEdit() {
    const v = (nickInputEl ? nickInputEl.value : '').trim();
    const BAD_NICK_RE = /\b(fuck|shit|bitch|asshole|cunt|dick|cock|pussy|nigger|faggot|slut|whore|porn|nazi|hitler|rape|kill)\b/i;
    if (v && BAD_NICK_RE.test(v)) { toast('Please choose a friendly nickname ✨'); }
    else if (v) {
      profileData.nick = v.slice(0, 12);
      saveProfile();
      syncAvatarVisuals();
      if (profileTab === 'friends') renderProfileModal();
      toast(`昵称已更新为「${profileData.nick}」 ✨`);
    }
    nickRowEl && nickRowEl.classList.remove('hide');
    nickEditWrap && nickEditWrap.classList.add('hide');
  }
  if (editNickBtn && nickInputEl) {
    editNickBtn.addEventListener('click', () => {
      ASMR.ratchetTick(0, 0);
      nickInputEl.value = profileData.nick || '';
      nickRowEl && nickRowEl.classList.add('hide');
      nickEditWrap && nickEditWrap.classList.remove('hide');
      nickInputEl.focus();
    });
    nickSaveBtn && nickSaveBtn.addEventListener('click', finishNickEdit);
    nickInputEl.addEventListener('keydown', e => { if (e.key === 'Enter') finishNickEdit(); });
  }

  // 复制我的 ID（兼保留隐藏管理员 5 连点入口，与 ?admin=1 一致）
  let idTapCount = 0, idTapTimer = null;
  const profileIdChip = $('#profileIdChip');
  if (profileIdChip) {
    profileIdChip.addEventListener('click', () => {
      ASMR.ratchetTick(1, 0);
      idTapCount++;
      clearTimeout(idTapTimer);
      idTapTimer = setTimeout(() => { idTapCount = 0; }, 1800);
      if (idTapCount >= 5) {
        idTapCount = 0;
        profileModalEl && profileModalEl.classList.remove('show');
        if (typeof PopAnalytics !== 'undefined') PopAnalytics.openAdmin(toast);
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(profileData.uid).catch(() => {});
      }
      toast(`已复制你的 ID：${profileData.uid} 📋`);
    });
  }

  // 个人主页内容区交互代理（换头像 / 点赞好友 / 添加好友 / 打开战绩海报）
  const profileBodyEl = $('#profileBody');
  if (profileBodyEl) {
    profileBodyEl.addEventListener('click', e => {
      const avBtn = e.target.closest('[data-pick-av]');
      if (avBtn) {
        profileData.avatar = avBtn.dataset.pickAv;
        saveProfile();
        ASMR.pop(1.2, 0, false);
        renderProfileModal();
        toast('头像已更换 ✨');
        return;
      }
      const likeBtn = e.target.closest('[data-like-fr]');
      if (likeBtn) {
        const fid = likeBtn.dataset.likeFr;
        if (profileData.likedIds.includes(fid)) {
          toast('今天已经给这位好友点过赞啦 ❤️');
          return;
        }
        const firstToday = profileData.likedIds.length === 0;
        profileData.likedIds.push(fid);
        saveProfile();
        ASMR.pop(1.25, 0, false);
        if (firstToday) {
          PopGrowth.addCoins(5);
          syncScore();
          toast('👍 点赞成功！每日首次互动 +5💎');
        } else {
          toast('👍 已给好友送上今日份多巴胺！');
        }
        renderProfileModal();
        return;
      }
      const addBtn = e.target.closest('[data-add-fr]');
      if (addBtn) {
        const inp = $('#friendAddInput');
        const val = (inp ? inp.value : '').trim();
        if (!val) { toast('请输入好友 ID 或昵称哦～'); return; }
        if (friendList.some(f => f.name === val || f.id === val)) {
          toast('这位好友已经在你的列表里啦 ✨');
          return;
        }
        const avPool = ['av_cat', 'av_bunny', 'av_bear', 'av_fox', 'av_panda'];
        const favToys = ['窗外下雨', '治愈调色盘', '砍地球地核', '冰糖葫芦', '黑糖珍珠捏'];
        friendList.unshift({
          id: /^POP-/i.test(val) ? val.toUpperCase() : `POP-${1000 + Math.floor(Math.random() * 8999)}`,
          name: val.slice(0, 12),
          avatar: avPool[Math.floor(Math.random() * avPool.length)],
          score: 3200 + Math.floor(Math.random() * 28000),
          playing: favToys[Math.floor(Math.random() * favToys.length)],
          online: true,
        });
        saveFriends();
        ASMR.chime();
        renderProfileModal();
        toast(`🎉 已添加好友「${val.slice(0, 12)}」!`);
        return;
      }
      const posterBtn = e.target.closest('[data-prof-poster]');
      if (posterBtn) {
        profileModalEl && profileModalEl.classList.remove('show');
        openSharePoster();
      }
    });
  }
  const profileFooterEl = $('#profileFooter');
  if (profileFooterEl) {
    profileFooterEl.addEventListener('click', e => {
      if (e.target.closest('[data-prof-close]')) {
        profileModalEl && profileModalEl.classList.remove('show');
      }
    });
  }
  syncAvatarVisuals();

  // ---------- 页面切后台/锁屏自动静音省电 + 落盘偏好与停留时长 ----------
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pageHidden = true;
      stopLoop();
      releaseAllInput();
      saveScore(true);
      savePlayPrefs(true);
      if (typeof PopAnalytics !== 'undefined') {
        PopAnalytics.endToySession('bg');
        PopAnalytics.flush && PopAnalytics.flush();
      }
      ASMR.suspendForBg();
    } else {
      pageHidden = false;
      startLoop();
      if (!window.__POP_SDK_PAUSED) ASMR.resumeFromBg();
      if (curScreen === 'play' && activeCard && typeof PopAnalytics !== 'undefined' && PopAnalytics.resumeToySession) {
        PopAnalytics.resumeToySession(activeCard.id, activeCard.name);
      }
    }
  });
  window.addEventListener('popasmr:cloudsync', () => {
    try {
      const n = Number(localStorage.getItem('popasmr_score') || 0);
      if (Number.isFinite(n) && n > score) { score = n; lastSavedScore = n; syncScore(false); }
      const rf = JSON.parse(localStorage.getItem(FAVS_KEY) || '[]');
      if (Array.isArray(rf)) { favIds = rf.filter(id => CATALOG_BY_ID.has(id)); syncFavUI(); }
      const rp = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
      if (rp && typeof rp === 'object') { Object.assign(profileData, rp); syncAvatarVisuals(); }
      const rpp = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null');
      if (rpp && typeof rpp === 'object') { Object.assign(playPrefs, rpp); }
      markShelfDirty();
    } catch (_) {}
  });
  window.addEventListener('pagehide', () => {
    pageHidden = true;
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.syncStorage) window.PopOverseasSDK.syncStorage(true);
    if (curScreen === 'play' && activeCard && !window._sdkToyEnded && typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.toySessionEnd) { window._sdkToyEnded = true; window.PopOverseasSDK.toySessionEnd(activeCard.id, activeCard.cat, (Date.now() - (window._sdkToyOpenTs || Date.now())) / 1000, 'unload', activeCard.toy === 'challenge'); }
    stopLoop();
    releaseAllInput();
    saveScore(true);
    savePlayPrefs(true);
    if (typeof PopAnalytics !== 'undefined') {
      PopAnalytics.endToySession('exit');
      PopAnalytics.flush && PopAnalytics.flush();
    }
    ASMR.suspendForBg();
  });
  window.addEventListener('pageshow', () => {
    pageHidden = typeof document !== 'undefined' && document.hidden;
    startLoop();
    if (!window.__POP_SDK_PAUSED) ASMR.resumeFromBg();
  });
  window.addEventListener('blur', releaseAllInput);
  window.addEventListener('focus', () => { if (!window.__POP_SDK_PAUSED) ASMR.resumeFromBg(); });

  // ---------- 中/EN 双语切换按钮 ----------
  const doToggleLang = () => {
    ASMR.unlock(); ASMR.ratchetTick(1, 0);
    const next = PopI18n.toggleLang();
    toast(next === 'en' ? 'Switched to English 🌍' : '已切换为简体中文');
  };
  const langBtn = $('#langToggleBtn');
  const playLangBtn = $('#playLangBtn');
  if (typeof PopI18n !== 'undefined') {
    if (langBtn) langBtn.addEventListener('click', doToggleLang);
    if (playLangBtn) playLangBtn.addEventListener('click', () => { closePlayMoreMenu(); doToggleLang(); });
    PopI18n.onChange(() => {
      searchHayCache.clear();
      syncScore(false);
      syncAudioBtns();
      markShelfDirty();
      if (curScreen === 'play' && active) {
        if (activeCard) $('#playName').textContent = PopI18n.cardText(activeCard).name;
        setHint((elHintBar && elHintBar._rawHint) || active.hint || '');
        elControls._lastHtml = '';
        refreshUI(false);
      }
      if (PopI18n.isEn() && PopI18n.translateDomSubtree) {
        PopI18n.translateDomSubtree(document.body);
      }
    });
    PopI18n.applyStaticDOM();
  }

  // ---------- 启动（自动发放今日充足免费积分 + 上报启动事件！） ----------
  if (typeof PopAnalytics !== 'undefined') {
    PopAnalytics.track('app_launch', { total_toys: CATALOG.length });
  }
  const _bootQs = new URLSearchParams(location.search);
  const _bootQToy = _bootQs.get('toy');
  const _bootForceLobby = _bootQs.get('lobby') === '1';
  let _bootSeenDirect = false;
  try { _bootSeenDirect = localStorage.getItem('popasmr_seen_v924') === '1'; } catch (_) {}
  const _willDirectBoot = !_bootQToy && !_bootForceLobby && !_bootSeenDirect && CATALOG_BY_ID.has('ch_clean');
  const _prevMarkShelf = markShelfDirty;
  let _deferBootShelf = _willDirectBoot || !!_bootQToy;
  if (_deferBootShelf) {
    markShelfDirty = () => { if (_deferBootShelf || curScreen !== 'lobby') { shelfDirty = true; } else { _prevMarkShelf(); } };
  }
  PopGrowth.claimDailyBonus(toast, false);
  syncScore(false);
  syncAudioBtns();
  if (_willDirectBoot) {
    shelfDirty = true; // Defer 78-card .webp shelf render until player opens ‹ 78 Toys -> ultra-fast cold boot!
  } else {
    renderShelf();
  }
  if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.lobbyReady) window.PopOverseasSDK.lobbyReady(CATALOG.length);
  const qs = _bootQs;
  const qToy = _bootQToy;
  const triggerDirectPlay = () => {
    if (userNavigated || curScreen !== 'lobby' || !CATALOG_BY_ID.has('ch_clean')) return;
    try { localStorage.setItem('popasmr_seen_v924', '1'); } catch (_) {}
    if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.syncStorage) window.PopOverseasSDK.syncStorage(false);
    openCard('ch_clean', { autoDirect: true });
  };
  // V9.0.34 Post-Win / Post-Fail Action Card (drives 6m30s+ retention streaks + high-value opt-in rewarded ads + smooth hit-toy discovery!)
  // Must initialize before synchronous openCard(qToy) below so hideChalResultCard() never hits _chalCardEl TDZ!
  let _chalDismissKey = '';
  let _chalBonusClaimedKey = '';
  const _chalCardEl = $('#chalResultCard');
  const _chalHitQueue = ['cat_room', 'ch_merge', 'press', 'sl_glass_fruit', 'sq_corn'];
  function hideChalResultCard() {
    if (_chalCardEl) { _chalCardEl.classList.add('hide'); _chalCardEl.innerHTML = ''; _chalCardEl._lastKey = ''; }
  }
  function syncChallengeResultCard() {
    if (!_chalCardEl) return;
    if (curScreen !== 'play' || !active || active.id !== 'challenge' || typeof active.getChallengeState !== 'function') {
      hideChalResultCard();
      return;
    }
    const st = active.getChallengeState();
    const adOk = !(typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.platform !== 'web' && window.PopOverseasSDK.isRewardedSupported && !window.PopOverseasSDK.isRewardedSupported());
    const trTxt = (s) => (typeof PopI18n !== 'undefined' && PopI18n.trAuto) ? PopI18n.trAuto(s) : s;
    let key = '', html = '';
    if (st.mode === 'clean' && st.cleanState === 'win' && typeof active.getCleanInfo === 'function') {
      const ci = active.getCleanInfo();
      key = `clean:win:${ci.idx}:${ci.restoredCount}`;
      if (_chalDismissKey === key) { hideChalResultCard(); return; }
      const dots = Array.from({ length: ci.total }, (_, i) => `<i class="cr-dot${i < ci.restoredCount ? ' on' : ''}"></i>`).join('');
      const nextNameEn = escHtml(trTxt(ci.nextName));
      const curNameEn = escHtml(trTxt(ci.curName));
      let jumpHtml = '';
      if (ci.restoredCount >= 2 && ci.restoredCount % 2 === 0) {
        const hitId = _chalHitQueue[Math.floor((ci.restoredCount / 2) - 1) % _chalHitQueue.length];
        const hitCard = CATALOG_BY_ID.get(hitId);
        if (hitCard) {
          const htx = typeof PopI18n !== 'undefined' ? PopI18n.cardText(hitCard) : hitCard;
          const isTry = !PopGrowth.isUnlocked(hitCard) && PopGrowth.hasTrialAvailable && PopGrowth.hasTrialAvailable(hitCard);
          jumpHtml = `<button type="button" class="cr-jump" data-cr="jump" data-jid="${hitCard.id}">✨ Or Try: <b>${escHtml(htx.name)}</b>${isTry ? ' <em>Free 15s</em>' : ''} ›</button>`;
        }
      }
      html = `
        <button type="button" class="cr-x" data-cr="close" aria-label="Close">✕</button>
        <div class="cr-head"><b>✨ ${curNameEn} · 100%</b><span>${ci.restoredCount}/${ci.total}</span></div>
        <div class="cr-dots">${dots}</div>
        <div class="cr-acts">
          <button type="button" class="act-btn primary-press" data-cr="cleanNext">⏩ Next: ${nextNameEn}</button>
          ${adOk ? `<button type="button" class="act-btn cr-ad-btn" data-cr="cleanTurboNext">🎬 Watch Ad · Turbo +60💎</button>` : ''}
        </div>
        ${jumpHtml}`;
    } else if ((st.mode === 'screw' && st.screwState === 'win') || (st.mode === 'sort' && st.sortState === 'win')) {
      const lv = st.mode === 'screw' ? st.screwLevel : st.sortLevel;
      key = `${st.mode}:win:${lv}`;
      if (_chalDismissKey === key) { hideChalResultCard(); return; }
      const claimed = _chalBonusClaimedKey === key;
      html = `
        <button type="button" class="cr-x" data-cr="close" aria-label="Close">✕</button>
        <div class="cr-head"><b>🎉 Level ${lv} Cleared!</b><span>+100 ✨</span></div>
        <div class="cr-acts">
          <button type="button" class="act-btn primary-press" data-cr="chalNext">⏩ Next Level</button>
          ${adOk && !claimed ? `<button type="button" class="act-btn cr-ad-btn" data-cr="chalBonus">🎬 Watch Ad · +60💎</button>` : ''}
        </div>`;
    } else if (st.mode === 'merge' && st.mergeState === 'lose' && !st.mergeRevived && adOk) {
      key = `merge:lose:${st.mergeScore}`;
      if (_chalDismissKey === key) { hideChalResultCard(); return; }
      html = `
        <button type="button" class="cr-x" data-cr="close" aria-label="Close">✕</button>
        <div class="cr-head"><b>🍉 Almost There!</b><span>Score ${st.mergeScore}</span></div>
        <div class="cr-acts">
          <button type="button" class="act-btn cr-ad-btn" data-cr="mergeRevive">🎬 Watch Ad · Slice 3 Fruits</button>
          <button type="button" class="act-btn" data-cr="mergeReset">🔄 Restart</button>
        </div>`;
    } else if (st.mode === 'bridge' && st.bridgePhase === 'lose' && !st.bridgeRevived && st.bridgeScore >= 2 && adOk) {
      key = `bridge:lose:${st.bridgeScore}`;
      if (_chalDismissKey === key) { hideChalResultCard(); return; }
      html = `
        <button type="button" class="cr-x" data-cr="close" aria-label="Close">✕</button>
        <div class="cr-head"><b>🦆 Keep Your Streak!</b><span>Score ${st.bridgeScore}</span></div>
        <div class="cr-acts">
          <button type="button" class="act-btn cr-ad-btn" data-cr="bridgeRevive">🎬 Watch Ad · Revive</button>
          <button type="button" class="act-btn" data-cr="bridgeReset">🔄 Restart</button>
        </div>`;
    } else {
      hideChalResultCard();
      return;
    }
    if (_chalCardEl._lastKey === key && !_chalCardEl.classList.contains('hide')) return;
    _chalCardEl._lastKey = key;
    _chalCardEl._curKey = key;
    _chalCardEl.innerHTML = html;
    _chalCardEl.classList.remove('hide');
    positionChalResultCard();
  }
  function positionChalResultCard() {
    if (!_chalCardEl || _chalCardEl.classList.contains('hide')) return;
    const dockR = elControls ? elControls.getBoundingClientRect() : null;
    const stageR = $('#stageWrap') ? $('#stageWrap').getBoundingClientRect() : null;
    if (dockR && stageR && dockR.height > 10) {
      const bot = Math.max(72, Math.round(stageR.bottom - dockR.top + 10));
      _chalCardEl.style.bottom = bot + 'px';
    }
  }
  window.addEventListener('resize', () => requestAnimationFrame(positionChalResultCard), { passive: true });
  if (_chalCardEl) {
    _chalCardEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cr]');
      if (!btn) return;
      const act = btn.dataset.cr;
      ASMR.unlock();
      if (act === 'close') {
        _chalDismissKey = _chalCardEl._curKey || '';
        hideChalResultCard();
        return;
      }
      if (act === 'cleanNext') {
        hideChalResultCard();
        if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.maybeShowInterstitial) window.PopOverseasSDK.maybeShowInterstitial('puzzle_complete');
        active && active.onAction && active.onAction('clNext');
        return;
      }
      if (act === 'cleanTurboNext') {
        PopGrowth.showRewardAd({
          title: 'Turbo Next Mega-Wash + 60 Gems',
          rewardName: 'Turbo Next + 60 Gems',
          onReward: () => {
            PopGrowth.addCoins(60);
            syncScore();
            hideChalResultCard();
            if (active && typeof active.startCleanNextWithTurbo === 'function') active.startCleanNextWithTurbo();
            else active && active.onAction && active.onAction('clNext');
            toast('⚡ Turbo Mega-Wash Armed + 60💎!', 2200);
          },
          onToast: toast,
        });
        return;
      }
      if (act === 'chalNext') {
        const st = active && active.getChallengeState ? active.getChallengeState() : null;
        hideChalResultCard();
        if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.maybeShowInterstitial) window.PopOverseasSDK.maybeShowInterstitial('puzzle_complete');
        if (st && st.mode === 'screw') active.onAction('scNext');
        else if (st && st.mode === 'sort') active.onAction('soNext');
        return;
      }
      if (act === 'chalBonus') {
        const k = _chalCardEl._curKey || '';
        PopGrowth.showRewardAd({
          title: 'Double Level Bonus +60 Gems',
          rewardName: '+60 Gems Bonus',
          onReward: () => {
            _chalBonusClaimedKey = k;
            PopGrowth.addCoins(60);
            syncScore();
            toast('🎁 +60💎 Bonus Claimed!', 2000);
            _chalCardEl._lastKey = '';
            syncChallengeResultCard();
          },
          onToast: toast,
        });
        return;
      }
      if (act === 'mergeRevive') { hideChalResultCard(); active && active.onAction && active.onAction('mgHammer'); return; }
      if (act === 'mergeReset') { hideChalResultCard(); active && active.onAction && active.onAction('mgReset'); return; }
      if (act === 'bridgeRevive') { hideChalResultCard(); active && active.onAction && active.onAction('brRevive'); return; }
      if (act === 'bridgeReset') { hideChalResultCard(); active && active.onAction && active.onAction('brReset'); return; }
      if (act === 'jump') {
        const jid = btn.dataset.jid;
        const jc = CATALOG_BY_ID.get(jid);
        hideChalResultCard();
        if (!jc) return;
        ensureToysBundle().then(() => {
          if (!PopGrowth.isUnlocked(jc) && PopGrowth.hasTrialAvailable && PopGrowth.hasTrialAvailable(jc)) {
            lockedTrial = { card: jc, remainSec: 15, totalSec: 15, elapsedSec: 0, triggered: false };
            openCard(jc.id, { isTrial: true });
            toast('✨ Free 15s preview! Unlock forever anytime', 2400);
          } else if (PopGrowth.isUnlocked(jc)) {
            openCard(jc.id);
          } else {
            openTrialUnlock(jc, false);
          }
        });
      }
    });
  }

  // Warm up remaining 25 toys silently on first user interaction (never blocks initial boot or inflates initialSize!)
  window.addEventListener('pointerdown', () => { ensureToysBundle(); }, { once: true, capture: true, passive: true });
  if (qToy) {
    openCard(qToy);
  } else if (_willDirectBoot) {
    requestAnimationFrame(() => triggerDirectPlay());
  } else {
    setTimeout(ensureToysBundle, 1600);
  }
  _deferBootShelf = false;
  if (qs.get('admin') === '1' && typeof PopAnalytics !== 'undefined') {
    setTimeout(() => PopAnalytics.openAdmin(toast), 280);
  }
  startLoop();
})();

