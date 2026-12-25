/* 爽感爆爆屋 / PopBurst ASMR · 中英双语自动切换引擎（i18n.js）
 * - 默认优先级：URL ?lang=en|zh > localStorage 偏好 > 浏览器系统语言（中文环境显示中文，海外自动切地道英文）
 * - 覆盖：品牌标题、7 大展馆分类、全部 62 款玩具名称/简介/角标、顶部/底部文案、积分商店、解锁弹窗、海报与许愿箱
 */
const PopI18n = (() => {
  const LANG_KEY = 'popasmr_lang_v2';

  function detectLang() {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q === 'en' || q === 'zh') {
        localStorage.setItem(LANG_KEY, q);
        return q;
      }
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch (_) {}
    return 'en'; // Overseas release defaults to pure English (one-tap switch to Chinese)
  }

  let lang = detectLang();
  const listeners = new Set();

  const UI_EN = {
    pageTitle: 'PopBurst ASMR · Satisfying Fidget Toy Box',
    brandTitle: 'PopBurst',
    brandSub: '3D ASMR Toy Box',
    foldAllOpen: 'Swipe View ▴',
    foldAllClosed: 'Expand All ▾',
    secExpand: 'Grid ▾',
    secCollapse: 'Hide ▴',
    secFootCollapse: 'Back to Swipe View ▴',
    itemsCount: '{n} toys',
    backToLobby: '‹ Toys',
    audioTip: '🎧 Tap anywhere for 3D stereo ASMR sound',
    adBannerText: '🎁 Daily Check-in · Free +30💎',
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
    wishSub: 'Vote +5💎 (2/day) · Post wish +10💎 — top ideas get built next!',
    wishHot: '🔥 Hot New Toy Poll',
    wishWrite: '✍️ Drop a Note',
    wishMood1: '💡 New Toy',
    wishMood2: '🔧 Suggest',
    wishMood3: '😍 Love It',
    wishPlaceholder: 'Suggest a toy or idea…',
    wishSend: 'Send +10💎',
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
    challenge: { title: '⚡ Brain Puzzles & Makeover', sub: 'Watermelon Merge · Deep Clean · Cliff Bridge · Candy Sort · Screw Rescue' },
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
        document.documentElement.lang = isEn() ? 'en' : 'zh-CN';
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
    setTxt('.ad-banner-l b', isEn() ? '🎁 Free Gems · Unlock 16 Exclusive Toys' : '🎁 免费领积分 · 解锁 16 款限定玩具');
    setTxt('#openEarnBtn', isEn() ? 'Free Gems' : '免费领');
    setTxt('#langToggleBtn', isEn() ? '🌐 EN ⇄' : '🌐 中 ⇄ EN');
    const lbtn = document.getElementById('langToggleBtn');
    if (lbtn) {
      lbtn.title = isEn() ? 'Switch Language (EN / ZH)' : '切换语言 · Switch to English';
      lbtn.setAttribute('data-lang', isEn() ? 'en' : 'zh');
    }
    setTxt('#pmLangLabel', isEn() ? 'Language' : '切换语言');
    setTxt('#playLangState', isEn() ? 'EN ⇄' : '中 ⇄ EN');
    setTxt('.ctab[data-cat="challenge"]', isEn() ? '⚡ Puzzles' : '⚡ 烧脑闯关');
    setTxt('.ctab[data-cat="fav"]', isEn() ? '❤️ Favs' : '❤️ 收藏');
    setTxt('#foldAllBtn', isEn() ? 'Expand All ▾' : '全部平铺 ▾');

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
        ? 'Vote +5💎 (2/day) · Post wish <b>+20💎</b> — top ideas get built next!'
        : '投票 +5💎（每日限 2 次）· 写心愿立得 <b>+20💎</b>，呼声最高优先上新';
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
    t,
    cardText,
    secText,
    applyStaticDOM,
    UI_EN,
  };
})();
