/* 免费积分与增长模块 · 每日充足免费积分 + 单局差异化积分消耗 + 广告/积分双解锁 + 分享领积分 + 高清海报 */
const PopGrowth = (() => {
  const UNLOCK_KEY = 'popasmr_unlocked_v3';
  const COINS_KEY = 'popasmr_coins_v2';
  const PROPS_KEY = 'popasmr_props_v1';
  const EQUIP_KEY = 'popasmr_equip_v1';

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
  function showUnlockChoice(card, { onUnlocked, onToast }) {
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
    titleEl.textContent = tr(`解锁「${card.name}」`, `Unlock "${_cName}"`);
    subEl.textContent = tr(`免费任选方式永久解锁（当前 ${coins}💎）`, _adOk ? `Unlock permanently (Balance: ${coins}💎)` : `Unlock permanently with Gems (Balance: ${coins}💎)`);
    adBtn.textContent = tr('🎬 看广告 · 永久解锁', '🎬 Watch Ad · Unlock Forever');
    adBtn.style.display = _adOk ? '' : 'none';
    coinBtn.textContent = coins >= unlockCost
      ? tr(`💎 ${unlockCost}积分 · 立即解锁`, `💎 ${unlockCost} Gems · Unlock Now`)
      : tr(`💎 需 ${unlockCost}积分 (差${unlockCost - coins})`, `💎 Need ${unlockCost} Gems (${unlockCost - coins} short)`);

    overlay.classList.add('show');
    const close = () => overlay.classList.remove('show');
    closeBtn.onclick = close;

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
          onReady: () => showUnlockChoice(card, { onUnlocked, onToast }),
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

  function showRewardAd({ title, rewardName, onReward, onToast }) {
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
      rewardName, title, onReward, onToast, onFallback: openMockAdModal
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
