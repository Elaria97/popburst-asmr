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
