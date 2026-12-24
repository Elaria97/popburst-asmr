/* 爽感爆爆屋 / PopBurst ASMR · 微信小游戏 V1.1 正式提审与上线配置文件
 * 严格遵循《微信小游戏审核规范》与《微信小游戏流量主激励视频/插屏/Banner广告设计规范》：
 * 1. 当前正式提审版（无广告模式）：wxRewardUnitId / wxInterstitialUnitId / wxBannerUnitId 留空，且 allowMockAd: false，
 *    全量界面自动隐藏所有广告入口与“看广告/看视频”文案，积分与闯关道具均免费畅玩，绝无空壳/模拟广告风险；
 * 2. 后续开通微信流量主拿到正式广告位 ID 后：直接填入下方对应 adunit-xxxx，系统自动切换微信官方真广告（无需改业务代码）。
 */
window.POP_CONFIG = {
  appName: '爽感爆爆屋',
  appNameEn: 'PopBurst ASMR',
  version: '1.1.1',

  // 1. 微信小游戏多形态官方广告配置（当前正式提审版暂不接任何广告；开通流量主后填入 adunit 即自动启用）
  ads: {
    wxRewardUnitId: '',        // 激励视频广告位 ID（如 'adunit-xxxxxxxxxxxxxxxx'，填入即自动切微信真广告）
    wxInterstitialUnitId: '',  // 插屏广告位 ID（如 'adunit-xxxxxxxxxxxxxxxx'，仅非助眠馆退出大厅按冷却触发）
    wxBannerUnitId: '',        // Banner 广告位 ID（如 'adunit-xxxxxxxxxxxxxxxx'，大厅底部安全区展示）
    allowMockAd: false,        // 正式提审/上线版严格禁用模拟广告！
    adRewardCoins: 80,         // 完整观看 1 次激励视频奖励积分（开通流量主后生效）
    dailyRewardAdMax: 12,      // 激励视频每日防刷上限（规避异常高频拉取触发流量主风控）
    interstitialCooldownSec: 180, // 插屏防打扰冷却（3 分钟内最多 1 次）
    interstitialMinPlays: 3,   // 新用户至少体验 3 局后才触发插屏，保护首日留存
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


