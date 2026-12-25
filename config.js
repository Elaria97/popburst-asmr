/* 爽感爆爆屋 / PopBurst ASMR · 微信小游戏 V1.2.0（V9.0 玩法 + 方案 A+ 国内微信高转化 IAA + 官方真广告）正式配置文件
 * 严格遵循《微信小游戏审核规范》与《微信小游戏流量主激励视频/插屏广告设计规范》：
 * 1. 新人保护：每日首 3 局 0 积分免费畅玩；第 4 局起轻扣积分（普通 10💎 / 闯关 15💎；助眠馆与已解锁限定永久 0💎）；
 * 2. 王牌激励：支持「看 1 次视频开启 15 分钟全场免票畅玩卡」「看 1 次视频立领 +60💎」「看 1 次视频永久解锁限定玩具（终身免票）」「4 款炫酷特效看视频试用 15 分钟」与「闯关馆复活/道具」；
 * 3. 插屏防打扰：本次冷启动玩满 2 局 + 单局停留 ≥15 秒 + 120 秒冷却 + 刚看完激励视频 45 秒内绝不连弹 + 助眠馆永不弹；
 * 4. 已正式接入微信流量主官方激励视频广告位与退局插屏广告位（allowMockAd: false 严禁模拟广告）。
 */
window.POP_CONFIG = {
  appName: '爽感爆爆屋',
  appNameEn: 'PopBurst ASMR',
  version: '1.2.1',

  // 1. 微信小游戏多形态官方广告配置（已正式接入流量主真实广告位）
  ads: {
    wxRewardUnitId: 'adunit-33301d74a0bf153e',        // 激励视频广告位（爽感爆爆屋激励视频 · 30秒高eCPM）
    wxInterstitialUnitId: 'adunit-4956157a88174818',  // 插屏广告位（爽感爆爆屋退局插屏 · 非助眠馆退出大厅按冷却触发）
    wxBannerUnitId: '',                                // 保持大厅底部洁净高留存，不放低eCPM遮挡Banner
    allowMockAd: false,        // 正式提审/上线版严格禁用模拟广告！
    adRewardCoins: 60,         // 完整观看 1 次激励视频奖励积分（够玩 6 局或攒换特效/限定）
    freePassMinutes: 15,       // 完整观看 1 次激励视频开启「15 分钟全场免票畅玩卡」
    propTrialMinutes: 15,      // 完整观看 1 次激励视频免费试用炫酷特效 15 分钟
    dailyFreePlays: 3,         // 每日首 3 局无门槛 0 积分畅玩，保护新人留存与 CPS 转化
    dailyRewardAdMax: 15,      // 激励视频每日防刷上限（规避异常高频拉取触发流量主风控）
    interstitialCooldownSec: 120,           // 插屏防打扰冷却（2 分钟内最多 1 次）
    interstitialMinSessionPlays: 2,         // 本次冷启动至少玩满 2 局后才允许弹插屏（绝不在进门第 1 局退出时弹！）
    interstitialMinStaySec: 15,             // 单局至少游玩 15 秒，防误触秒退弹插屏
    interstitialAfterRewardCooldownSec: 45, // 刚看完激励视频 45 秒内不紧跟弹插屏，保护体验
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


