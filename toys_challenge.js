/* 爽感爆爆屋 · 烧脑闯关馆（5 款高难度高质感 3D 玩法 + 微信激励视频救命道具 · 精简专注底栏）
 * 1. bridge : 🌉 悬崖搭桥挑战（长按伸长金竹杆搭桥过悬崖，太短/过长都会坠崖，精准落红心暴击连击！）
 * 2. screw  : 🔩 拧螺丝救萌鸭（3D 毛绒小鸭精灵 + 磨砂立体厚亚克力锁板 + 同色工具箱三消 + 冰冻螺丝 + 6 关）
 * 3. clean  : 🧽 深度清洁修复（双层泥垢网格 + 跟随手指的 3D 刮泥铲/泡沫刷/高压水枪射流 + 45s 限时翻新）
 * 4. sort   : 🍬 糖果挑拣分类（3D 玻璃圆柱罐 + 柔光软糖珠 + 6 关递增 + 神秘 ? 盲层）
 * 5. merge  : 🍉 合成大西瓜（真实 2D 圆球物理碰撞 + 10 阶纹路立体萌果 + 警戒线 + 敲球续命）
 */
'use strict';

const ToyChallenge = (() => {
  const MODES = [
    { id: 'bridge', name: '🌉 悬崖搭桥',   hint: '长按伸长桥梁，松手搭向对面悬崖！太短或过长都会掉下去！' },
    { id: 'screw',  name: '🔩 拧螺丝救鸭', hint: '拔出彩色螺丝装入上方同色箱，拆掉所有立体锁板救小鸭！' },
    { id: 'clean',  name: '🧽 深度清洁',   hint: '先刮泥再打泡最后高压冲净，限时 55 秒冲 95% 洁净度！' },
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
    // 随分数递增提高难度：距离拉开、落脚悬崖变窄！
    const diff = Math.min(1, brScore / 18);
    const minGap = 48 + diff * 26;
    const maxGap = Math.min(W - 140, 155 + diff * 55);
    const gap = minGap + Math.random() * Math.max(25, maxGap - minGap);
    const minW = Math.max(30, 62 - diff * 26);
    const maxW = Math.max(46, 98 - diff * 34);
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
    const cloudCnt = Math.max(6, Math.ceil(W / 120));
    brClouds = Array.from({ length: cloudCnt }, (_, i) => ({
      x: i * (W / cloudCnt) + Math.random() * 40,
      y: (H < 440 ? 58 : 120) + (i % 3) * (H < 440 ? 30 : 58),
      w: 58 + Math.random() * 42,
      spd: 6 + Math.random() * 7,
    }));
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
      if (c.x < -c.w - 20) c.x = W + 40;
    }
    const gy = getBridgeGroundY();
    if (brPhase !== 'dropHero' && brPhase !== 'lose') brHero.y = gy;
    if (brPhase === 'grow') {
      brGrowT += dt;
      const growSpd = 215 + Math.min(95, brScore * 5);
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

    // 蓬松棉花糖白云
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    for (const c of brClouds) {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.w * 0.5, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x - c.w * 0.24, c.y + 4, c.w * 0.3, 10, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + c.w * 0.24, c.y + 4, c.w * 0.32, 10, 0, 0, Math.PI * 2);
      ctx.fill();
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
      // 伸长时顶端闪烁火花提示
      if (brPhase === 'grow') {
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath(); ctx.arc(0, -brPole.len, 6, 0, Math.PI * 2); ctx.fill();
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
    { id: 'rug',     name: '彩虹长毛地毯', baseA: '#FF8DA6', baseB: '#60A5FA', mudCol: '#5B3A1E', mudHi: '#7C5330', stainCol: '#4B3E34', style: 'rug' },
    { id: 'bear',    name: '流浪奶油小熊', baseA: '#FDE68A', baseB: '#D99B66', mudCol: '#533725', mudHi: '#74513A', stainCol: '#4B4540', style: 'bear' },
    { id: 'kettle',  name: '古董黄铜茶壶', baseA: '#FEF08A', baseB: '#D97706', mudCol: '#24523E', mudHi: '#3A785B', stainCol: '#2F4640', style: 'kettle' },
    { id: 'sneaker', name: '限量红白潮鞋', baseA: '#FFFFFF', baseB: '#E11D48', mudCol: '#543D2B', mudHi: '#73553D', stainCol: '#3F3C3A', style: 'sneaker' },
  ];
  const GRID_N = 30;
  const CL_TEX_SZ = 400; // 高清离屏画布分辨率 + 真实物件轮廓遮罩
  let clIdx = 0, clTool = 'scrape', clMud = null, clStain = null, clFoam = null, clMask = null;
  let clPct = 0, clTime = 55, clState = 'play', clTurbo = false, clDown = false, clRevived = false;
  let clPtr = { x: 195, y: 360 }, clPrevPtr = null, clSparkles = [], clLastSfx = 0;
  let clBaseCv = null, clStainCv = null, clMudCv = null, clFoamCv = null, clFloorCv = null, clFloorKey = '';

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
    // 微细湿石面颗粒与水光反光斑
    for (let i = 0; i < 900; i++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.28)' : 'rgba(90,120,150,0.08)';
      g.fillRect(rnd() * W, rnd() * totH, 1.5, 1.5);
    }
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

      // 4 层 26,000+ 根超密蓬松长毛绒簇（全幅柔波彩虹色带 + 边缘蓬松毛茸茸毛须，绝对零白斑！）
      for (let pass = 0; pass < 4; pass++) {
        const count = pass === 0 ? 5200 : (pass === 1 ? 8200 : (pass === 2 ? 7400 : 5200));
        for (let i = 0; i < count; i++) {
          const pad = pass >= 2 ? 4 : -2;
          const fx = rx0 - pad + rnd() * (rw + pad * 2);
          const fy = ry0 - pad + rnd() * (rh + pad * 2);
          // 圆角矩形柔和边界
          const dx = Math.max(0, Math.abs(fx - cx) - (rw * 0.5 - 24));
          const dy = Math.max(0, Math.abs(fy - cy) - (rh * 0.5 - 24));
          if (Math.hypot(dx, dy) > 24 + (pass >= 2 ? 5 : 1)) continue;

          // 柔和起伏波浪彩条（无中间白圆！）
          const waveY = fy + Math.sin((fx - rx0) * 0.032) * 14 + (furNoise(fx * 0.02, fy * 0.02) - 0.5) * 12;
          const bIdx = Math.max(0, Math.min(bands.length - 1, Math.floor(((waveY - ry0) / rh) * bands.length)));
          const band = bands[bIdx];
          const swirl = (furNoise(fx * 0.025, fy * 0.025) - 0.5) * 2.5 + (rnd() - 0.5) * 0.85;
          const len = pass === 0 ? (9 + rnd() * 7) : (pass === 1 ? (8 + rnd() * 6.5) : (pass === 2 ? (5.5 + rnd() * 5.5) : (3.2 + rnd() * 3.5)));
          const bend = (rnd() - 0.5) * 4.5;
          const x2 = fx + Math.cos(swirl) * len;
          const y2 = fy + Math.sin(swirl) * len;
          const mx = (fx + x2) * 0.5 - Math.sin(swirl) * bend;
          const my = (fy + y2) * 0.5 + Math.cos(swirl) * bend;

          if (pass === 0) { bg.strokeStyle = band.root; bg.globalAlpha = 0.56; bg.lineWidth = 3.2; }
          else if (pass === 1) { bg.strokeStyle = band.mid; bg.globalAlpha = 0.80; bg.lineWidth = 2.3; }
          else if (pass === 2) { bg.strokeStyle = band.hi; bg.globalAlpha = 0.76; bg.lineWidth = 1.5; }
          else { bg.strokeStyle = band.tip; bg.globalAlpha = 0.62; bg.lineWidth = 0.95; }
          bg.beginPath(); bg.moveTo(fx, fy); bg.quadraticCurveTo(mx, my, x2, y2); bg.stroke();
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
      // 14,000 根蓬松卷曲羊羔绒短毛（带自然超出轮廓的毛绒边缘！）
      bg.lineCap = 'round';
      for (const p of parts) {
        const nFur = Math.round((p.rx * p.ry) * 0.28);
        for (let i = 0; i < nFur; i++) {
          const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd());
          const lx = Math.cos(a) * p.rx * d * 1.03, ly = Math.sin(a) * p.ry * d * 1.03;
          const rot = p.rot || 0;
          const fx = p.x + lx * Math.cos(rot) - ly * Math.sin(rot);
          const fy = p.y + lx * Math.sin(rot) + ly * Math.cos(rot);
          const fl = rnd() * Math.PI * 2, rCurl = 2.4 + rnd() * 3.4;
          bg.strokeStyle = i % 3 === 0 ? 'rgba(138, 86, 36, 0.34)' : (i % 3 === 1 ? 'rgba(252, 224, 174, 0.74)' : 'rgba(255, 250, 238, 0.68)');
          bg.lineWidth = 1.65;
          bg.beginPath(); bg.arc(fx, fy, rCurl, fl, fl + 2.5); bg.stroke();
        }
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
    } else {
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
    }

    // 2. 读取真实物件 Alpha 轮廓遮罩 → 优先像素级精准贴合；若部分真机 Canvas 暂不支持 getImageData/putImageData 则无缝降级为纯 GPU source-in/source-atop 矢量污渍泥层！
    clMask = new Uint8Array(GRID_N * GRID_N);
    clStainCv = makeOffscreen(S, S);
    const sg = clStainCv.getContext('2d');
    clMudCv = makeOffscreen(S, S);
    const mg = clMudCv.getContext('2d');
    const isGreenMud = it.style === 'kettle';
    let pixelOk = false;
    try {
      const baseData = (typeof bg.getImageData === 'function') ? bg.getImageData(0, 0, S, S) : null;
      const baseImg = baseData && baseData.data;
      let nonZeroAlpha = 0;
      if (baseImg && baseImg.length >= S * S * 4) {
        for (let r = 0; r < GRID_N; r++) {
          for (let c = 0; c < GRID_N; c++) {
            const sx = Math.min(S - 1, Math.floor(((c + 0.5) / GRID_N) * S));
            const sy = Math.min(S - 1, Math.floor(((r + 0.5) / GRID_N) * S));
            if (baseImg[(sy * S + sx) * 4 + 3] > 36) { clMask[r * GRID_N + c] = 1; nonZeroAlpha++; }
          }
        }
      }
      if (nonZeroAlpha > 30 && typeof sg.putImageData === 'function' && typeof mg.putImageData === 'function') {
        const stImg = sg.createImageData(S, S), sd = stImg.data;
        const mudImg = mg.createImageData(S, S), md = mudImg.data;
        for (let y = 0; y < S; y++) {
          for (let x = 0; x < S; x++) {
            const idx = (y * S + x) * 4;
            const baseA = baseImg[idx + 3];
            if (baseA < 24) continue;
            const maskF = Math.min(1, baseA / 220);
            const n1 = fbm(x * 0.020, y * 0.020);
            const n2 = fbm(x * 0.062 + 11.4, y * 0.062 + 5.7);
            const grit = (rnd() - 0.5) * 24;

            const stAlpha = Math.max(0, Math.min(1, (0.52 + n1 * 0.34 + n2 * 0.14) * maskF));
            sd[idx]     = Math.max(0, Math.min(255, (isGreenMud ? 38 : 74) + grit * 0.5));
            sd[idx + 1] = Math.max(0, Math.min(255, (isGreenMud ? 72 : 58) + grit * 0.45));
            sd[idx + 2] = Math.max(0, Math.min(255, (isGreenMud ? 58 : 44) + grit * 0.4));
            sd[idx + 3] = Math.round(stAlpha * (isGreenMud ? 185 : 168));

            const mudField = n1 * 0.72 + n2 * 0.28 + Math.sin(x * 0.017 + y * 0.013) * 0.12;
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
        sg.putImageData(stImg, 0, 0);
        mg.putImageData(mudImg, 0, 0);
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

    // 湿泥表层质感：地毯/小熊叠加湿泥粘结毛绒丝，铜壶叠加粗糙铜绿结痂颗粒
    mg.save();
    mg.globalCompositeOperation = 'source-atop';
    mg.lineCap = 'round';
    const texCount = (it.style === 'rug' || it.style === 'bear') ? 3200 : 1200;
    for (let i = 0; i < texCount; i++) {
      const mx = rnd() * S, my = rnd() * S;
      const fl = (furNoise(mx * 0.03, my * 0.03) - 0.5) * 2.2 + (rnd() - 0.5) * 0.8;
      const ln = (it.style === 'rug' || it.style === 'bear') ? (5 + rnd() * 7) : (2 + rnd() * 3.5);
      mg.strokeStyle = isGreenMud
        ? (i % 3 === 0 ? 'rgba(134, 239, 172, 0.26)' : 'rgba(18, 46, 36, 0.42)')
        : (i % 4 === 0 ? 'rgba(210, 178, 142, 0.24)' : 'rgba(36, 20, 10, 0.42)');
      mg.lineWidth = 1.4 + rnd() * 1.4;
      mg.beginPath(); mg.moveTo(mx, my); mg.lineTo(mx + Math.cos(fl) * ln, my + Math.sin(fl) * ln); mg.stroke();
    }
    mg.restore();

    // 4. 绵密奶油白泡沫离屏层
    clFoamCv = makeOffscreen(S, S);
  }

  function initClean(idx = clIdx) {
    clIdx = (idx + CLEAN_ITEMS.length) % CLEAN_ITEMS.length;
    clRevived = false;
    clTool = 'scrape'; clTime = 55; clState = 'play'; clTurbo = false; clSparkles = []; clPrevPtr = null;
    buildCleanTextures(CLEAN_ITEMS[clIdx]);
    const total = GRID_N * GRID_N;
    clMud = new Float32Array(total); clStain = new Float32Array(total); clFoam = new Float32Array(total);
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        const i = r * GRID_N + c;
        if (clMask && clMask[i]) {
          clStain[i] = 0.90;
          const tx = ((c + 0.5) / GRID_N) * CL_TEX_SZ, ty = ((r + 0.5) / GRID_N) * CL_TEX_SZ;
          clMud[i] = (Math.sin(tx * 0.025 + ty * 0.020) >= -0.55) ? 0.94 : 0;
        }
      }
    }
    recalcCleanPct();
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

  function recalcCleanPct() {
    let dirtySum = 0, maxSum = 0, maskCnt = 0, mudSum = 0, stainSum = 0;
    for (let i = 0; i < GRID_N * GRID_N; i++) {
      if (clMask && clMask[i]) {
        maskCnt++;
        maxSum += 1.62;
        mudSum += clMud[i];
        stainSum += clStain[i];
        dirtySum += clMud[i] * 0.72 + clStain[i] * 0.72 + clFoam[i] * 0.18;
      }
    }
    clPct = Math.max(0, Math.min(100, Math.round((1 - dirtySum / Math.max(1, maxSum)) * 100)));
    if (clState === 'play' && !clTurbo && maskCnt > 0 && clPct < 95) {
      const _enCl = typeof PopI18n !== 'undefined' && PopI18n.isEn();
      if (clTool === 'scrape' && mudSum / maskCnt < 0.08) {
        clTool = 'foam';
        try { ASMR.chime(0); } catch (_) {}
        host && host.toast && host.toast(_enCl ? '✨ Mud cleared! Switched to Soap Brush — scrub the stain!' : '✨ 泥巴刮净啦！已自动切换泡沫刷去污渍 🫧', 2200);
        host && host.refreshUI && host.refreshUI();
      } else if (clTool === 'foam' && stainSum / maskCnt < 0.10) {
        clTool = 'rinse';
        try { ASMR.chime(0); } catch (_) {}
        host && host.toast && host.toast(_enCl ? '🫧 Stain lifted! Switched to Pressure Washer — rinse clean!' : '🫧 污渍瓦解啦！已自动切换高压水枪冲净 💦', 2200);
        host && host.refreshUI && host.refreshUI();
      }
    }
    if (clPct >= 95 && clState === 'play') {
      clState = 'win'; clMud.fill(0); clStain.fill(0); clFoam.fill(0); clPct = 100;
      if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.levelComplete) window.PopOverseasSDK.levelComplete('challenge_clean', String(clIdx + 1), { puzzle: true, score: 100, achievement: true });
      if (clMudCv) clMudCv.getContext('2d').clearRect(0, 0, CL_TEX_SZ, CL_TEX_SZ);
      if (clStainCv) clStainCv.getContext('2d').clearRect(0, 0, CL_TEX_SZ, CL_TEX_SZ);
      if (clFoamCv) clFoamCv.getContext('2d').clearRect(0, 0, CL_TEX_SZ, CL_TEX_SZ);
      ASMR.giftFanfare(0);
      const r = (typeof PopGrowth !== 'undefined' && PopGrowth.claimSurpriseCoins) ? PopGrowth.claimSurpriseCoins(20) : { granted: 0 };
      host && host.burst && host.burst(W * 0.5, H * 0.45, '#38BDF8', 32);
      host && host.addScore && host.addScore(90, W * 0.5, H * 0.34, '✨ 焕然一新 100% 完美修复!', '#0EA5E9');
      host && host.toast && host.toast(r.granted > 0 ? `✨ 完美修复「${CLEAN_ITEMS[clIdx].name}」！+${r.granted}💎` : `✨ 完美修复「${CLEAN_ITEMS[clIdx].name}」！+90 解压值`, 2400);
      host && host.refreshUI && host.refreshUI();
    }
  }

  function eraseSoftCircle(cv, tx, ty, rad, strength = 1) {
    if (!cv) return;
    const g = cv.getContext('2d');
    g.save();
    g.globalCompositeOperation = 'destination-out';
    const rg = g.createRadialGradient(tx, ty, rad * 0.25, tx, ty, rad);
    rg.addColorStop(0, `rgba(0,0,0,${Math.min(1, strength)})`);
    rg.addColorStop(0.7, `rgba(0,0,0,${Math.min(1, strength * 0.78)})`);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(tx, ty, rad, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  function paintFoamCluster(tx, ty, rad) {
    if (!clFoamCv) return;
    const g = clFoamCv.getContext('2d');
    g.save();
    // 柔白奶油泡沫底团
    const fg = g.createRadialGradient(tx - rad * 0.2, ty - rad * 0.2, 2, tx, ty, rad);
    fg.addColorStop(0, 'rgba(255,255,255,0.94)');
    fg.addColorStop(0.65, 'rgba(241,248,255,0.72)');
    fg.addColorStop(1, 'rgba(224,242,254,0)');
    g.fillStyle = fg;
    g.beginPath(); g.arc(tx, ty, rad, 0, Math.PI * 2); g.fill();
    // 立体气泡纹理微珠
    for (let k = 0; k < 5; k++) {
      const a = Math.random() * Math.PI * 2, d = Math.random() * rad * 0.65;
      const bx = tx + Math.cos(a) * d, by = ty + Math.sin(a) * d, br = 3 + Math.random() * 6.5;
      g.fillStyle = 'rgba(255,255,255,0.78)';
      g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(186,230,253,0.65)'; g.lineWidth = 1; g.stroke();
    }
    // 泡沫自然贴合在物件轮廓表面（不残留飘浮在空地板上的孤立泡沫团！）
    if (clBaseCv) {
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(clBaseCv, 0, 0);
    }
    g.restore();
  }

  function scrubCleanAt(px, py) {
    if (clState !== 'play') return;
    const prev = clPrevPtr || { x: px, y: py };
    clPrevPtr = { x: px, y: py };
    clPtr = { x: px, y: py };
    const box = getCleanBox();
    const segLen = Math.hypot(px - prev.x, py - prev.y);
    const steps = Math.max(1, Math.min(10, Math.ceil(segLen / 7)));
    const radGrid = clTurbo ? 3.6 : 1.95;
    const radTex = (radGrid / GRID_N) * CL_TEX_SZ * 1.12;
    let changed = false;

    for (let s = 1; s <= steps; s++) {
      const sx = prev.x + ((px - prev.x) * s) / steps;
      const sy = prev.y + ((py - prev.y) * s) / steps;
      const nx = (sx - box.x) / box.sz, ny = (sy - box.y) / box.sz;
      if (nx < -0.1 || nx > 1.1 || ny < -0.1 || ny > 1.1) continue;
      const tx = nx * CL_TEX_SZ, ty = ny * CL_TEX_SZ;
      const gx = nx * GRID_N, gy = ny * GRID_N;

      // 1. 高清离屏笔刷无锯齿柔滑擦除/铺泡（彻底告别马赛克！）
      if (clTurbo) {
        eraseSoftCircle(clMudCv, tx, ty, radTex * 1.1, 1);
        eraseSoftCircle(clStainCv, tx, ty, radTex * 1.1, 1);
        eraseSoftCircle(clFoamCv, tx, ty, radTex * 1.2, 1);
      } else if (clTool === 'scrape') {
        // 刮泥铲：平滑刮除厚泥浆，露出底下的毛绒纹理与浅水渍
        eraseSoftCircle(clMudCv, tx, ty, radTex * 0.95, 0.95);
        eraseSoftCircle(clStainCv, tx, ty, radTex * 0.72, 0.16);
      } else if (clTool === 'foam') {
        // 泡沫刷：瓦解深层水渍并堆积立体奶油白泡沫！
        eraseSoftCircle(clMudCv, tx, ty, radTex * 0.6, 0.25);
        eraseSoftCircle(clStainCv, tx, ty, radTex * 0.95, 0.75);
        paintFoamCluster(tx, ty, radTex * 0.92);
      } else if (clTool === 'rinse') {
        // 高压水枪：强力冲净绵密白泡沫 + 残余污渍，瞬现洁净毛绒彩虹地毯！
        eraseSoftCircle(clFoamCv, tx, ty, radTex * 1.12, 0.96);
        eraseSoftCircle(clStainCv, tx, ty, radTex * 0.96, 0.62);
        eraseSoftCircle(clMudCv, tx, ty, radTex * 0.65, 0.22);
      }

      // 2. 同步后台逻辑网格用于精准洁净度 % 计算
      for (let r = Math.max(0, Math.floor(gy - radGrid)); r <= Math.min(GRID_N - 1, Math.ceil(gy + radGrid)); r++) {
        for (let c = Math.max(0, Math.floor(gx - radGrid)); c <= Math.min(GRID_N - 1, Math.ceil(gx + radGrid)); c++) {
          const dist = Math.hypot(c + 0.5 - gx, r + 0.5 - gy);
          if (dist > radGrid) continue;
          const pwr = (1 - dist / radGrid) * (clTurbo ? 0.95 : 0.68);
          const i = r * GRID_N + c;
          if (clTurbo) {
            if (clMud[i] > 0 || clStain[i] > 0 || clFoam[i] > 0) changed = true;
            clMud[i] = Math.max(0, clMud[i] - pwr * 1.4); clStain[i] = Math.max(0, clStain[i] - pwr * 1.4); clFoam[i] = Math.max(0, clFoam[i] - pwr * 1.6);
          } else if (clTool === 'scrape') {
            if (clMud[i] > 0) { clMud[i] = Math.max(0, clMud[i] - pwr * 1.38); changed = true; }
            if (clStain[i] > 0) clStain[i] = Math.max(0, clStain[i] - pwr * 0.14);
          } else if (clTool === 'foam') {
            if (clStain[i] > 0 || clMud[i] > 0) {
              clMud[i] = Math.max(0, clMud[i] - pwr * 0.25);
              clStain[i] = Math.max(0, clStain[i] - pwr * 0.95);
              clFoam[i] = Math.min(1, clFoam[i] + pwr * 0.72);
              changed = true;
            }
          } else if (clTool === 'rinse') {
            if (clFoam[i] > 0 || clStain[i] > 0 || clMud[i] > 0) {
              clFoam[i] = Math.max(0, clFoam[i] - pwr * 1.55);
              clStain[i] = Math.max(0, clStain[i] - pwr * 0.68);
              clMud[i] = Math.max(0, clMud[i] - pwr * 0.24);
              changed = true;
            }
          }
        }
      }
    }
    if (changed) {
      recalcCleanPct();
      const now = performance.now();
      if (now - clLastSfx > 65) { clLastSfx = now; ASMR.cleanScrub(clTool === 'rinse' ? 1.0 : 0.65, (px / W) * 2 - 1); }
      if (Math.random() < 0.7) {
        clSparkles.push({
          x: px + (Math.random() - 0.5) * 28, y: py + (Math.random() - 0.5) * 28,
          vx: (Math.random() - 0.5) * 72, vy: -28 - Math.random() * 54,
          r: clTool === 'foam' ? (5 + Math.random() * 5.5) : (2.6 + Math.random() * 3.2),
          col: clTool === 'scrape' ? CLEAN_ITEMS[clIdx].mudCol : (clTool === 'foam' ? '#FFFFFF' : '#7DD3FC'),
          life: 0.78,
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
    host && host.toast && host.toast('🔨 魔法小锤敲碎 3 颗鲜果，空间大释放！', 2000);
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
            ? '🍉 溢出警戒线啦！看广告敲碎 3 颗鲜果可续命'
            : '🍉 溢出警戒线啦！点下方「敲碎3球续命」继续玩',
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
      if (clState === 'play') {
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
    ctx.strokeStyle = '#BAE6FD'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#0369A1'; ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`✨ ${it.name} · 洁净 ${clPct}%`, bx + 12, by + (H < 460 ? 11 : 13));
    ctx.textAlign = 'right'; ctx.fillStyle = clTime < 10 ? '#EF4444' : '#0284C7';
    ctx.fillText(`⏱ ${Math.ceil(clTime)}s${clTurbo ? ' ⚡涡轮' : ''}`, bx + barW - 12, by + (H < 460 ? 11 : 13));
    ctx.fillStyle = '#E0F2FE'; ctx.beginPath(); ctx.roundRect(bx + 12, by + (H < 460 ? 22 : 25), barW - 24, 7, 3.5); ctx.fill();
    ctx.fillStyle = clPct >= 95 ? '#10B981' : '#0EA5E9';
    ctx.beginPath(); ctx.roundRect(bx + 12, by + (H < 460 ? 22 : 25), Math.max(8, (barW - 24) * (clPct / 100)), 7, 3.5); ctx.fill();

    const box = getCleanBox(), cx = box.x + box.sz * 0.5, cy = box.y + box.sz * 0.5, R = box.sz * 0.45;
    // 2. 匹配各物件真实底部的柔和接地投影（避免上半身背后出现圆形暗盘！）
    ctx.save();
    if (it.style === 'sneaker') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.beginPath(); ctx.ellipse(cx, cy + box.sz * 0.27, box.sz * 0.43, 14, 0, 0, Math.PI * 2); ctx.fill();
    } else if (it.style === 'kettle') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.beginPath(); ctx.ellipse(cx, cy + box.sz * 0.34, box.sz * 0.26, 12, 0, 0, Math.PI * 2); ctx.fill();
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
    if (clFoamCv) ctx.drawImage(clFoamCv, box.x, box.y, box.sz, box.sz);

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

    // 4. 跟随手指的立体 3D 专业清洁工具（金属橡胶刮泥器 / 蓝柄泡沫刷 / 镀铬扇形高压水枪！）
    if (clDown && clState === 'play') {
      ctx.save(); ctx.translate(clPtr.x, clPtr.y);
      if (clTool === 'rinse' || clTurbo) {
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
        // 柔软毛刷 + 满载白泡沫
        ctx.fillStyle = '#0EA5E9'; ctx.beginPath(); ctx.roundRect(-22, -16, 44, 18, 9); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        [[-12, 6, 10], [0, 8, 12], [12, 6, 10]].forEach(([ox, oy, or]) => { ctx.beginPath(); ctx.arc(ox, oy, or, 0, Math.PI * 2); ctx.fill(); });
      }
      ctx.restore();
    }
    for (const p of clSparkles) {
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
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

    // 4. 立体原木框 + 透明高硼硅玻璃鲜果箱
    ctx.fillStyle = 'rgba(120, 53, 15, 0.16)';
    ctx.beginPath(); ctx.roundRect(jar.x + 4, jar.y + 8, jar.w, jar.h + 4, [10, 10, 24, 24]); ctx.fill();
    const boxBg = ctx.createLinearGradient(jar.x, jar.y, jar.x + jar.w, jar.y + jar.h);
    boxBg.addColorStop(0, 'rgba(255, 253, 248, 0.86)');
    boxBg.addColorStop(0.5, 'rgba(255, 249, 236, 0.72)');
    boxBg.addColorStop(1, 'rgba(253, 239, 212, 0.82)');
    ctx.fillStyle = boxBg; ctx.beginPath(); ctx.roundRect(jar.x, jar.y, jar.w, jar.h, [10, 10, 22, 22]); ctx.fill();

    // 警戒虚线
    ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = mgDangerT > 0.3 ? '#EF4444' : 'rgba(239,68,68,0.42)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(jar.x + 8, jar.dangerY); ctx.lineTo(jar.x + jar.w - 8, jar.dangerY); ctx.stroke(); ctx.restore();
    if (mgDangerT > 0.3) { ctx.fillStyle = '#EF4444'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`⚠️ 即将溢出 ${(2.5 - mgDangerT).toFixed(1)}s`, W * 0.5, jar.dangerY - 10); }

    // 顶部瞄准下落导引线 + 待下落实景鲜果
    if (mgState === 'play') {
      const cf = FRUITS[mgCurTier], cr = mergeFruitR(mgCurTier, jar), ax = Math.max(jar.x + cr + 5, Math.min(jar.x + jar.w - cr - 5, mgAimX));
      const dropY = jar.y + Math.max(14, cr * 0.65);
      ctx.save(); ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(180,83,9,0.34)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ax, dropY); ctx.lineTo(ax, jar.y + jar.h - 6); ctx.stroke(); ctx.restore();
      drawRealFruit(ctx, ax, dropY, cr, cf, 0, 0, true);
    }

    // 箱内实景鲜果物理堆叠
    ctx.save();
    ctx.beginPath(); ctx.roundRect(jar.x + 2, jar.y - 40, jar.w - 4, jar.h + 38, [10, 10, 20, 20]); ctx.clip();
    for (const b of mgBalls) drawRealFruit(ctx, b.x, b.y, b.r, FRUITS[b.tier], b.squash, b.rot || 0, false);
    // 爆汁水花飞溅与融合光环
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

    // 玻璃前盖柔光高光 + 敞口 U 形原木果箱边框（顶部敞口，鲜果自然投入箱内！）
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath(); ctx.roundRect(jar.x + 8, jar.y + 16, 7, jar.h - 40, 3.5); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(jar.x + 4, jar.y); ctx.lineTo(jar.x + jar.w - 4, jar.y); ctx.stroke();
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
      return `
        <div class="sub-pills">
          <button class="pill ${clTool === 'scrape' ? 'on' : ''}" data-act="clTool" data-v="scrape">🔪 刮泥铲</button>
          <button class="pill ${clTool === 'foam' ? 'on' : ''}" data-act="clTool" data-v="foam">✨ 泡沫刷</button>
          <button class="pill ${clTool === 'rinse' ? 'on' : ''}" data-act="clTool" data-v="rinse">💦 高压水枪</button>
        </div>
        <div class="sub-actions">
          <button class="act-btn${canBoost ? '' : ' primary-press'}" data-act="clNext">🔄 换下一件</button>
          ${canBoost ? `<button class="act-btn primary-press" data-act="clTurbo"${clRevived ? ' disabled style="opacity:0.55"' : ''}>${clRevived ? '⚡ 涡轮已启用' : (ad ? '🎬 看广告涡轮+20s' : '⚡ 涡轮大喷头+20s')}</button>` : ''}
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
        ${canBoost ? `<button class="act-btn primary-press" data-act="mgHammer"${mgRevUsed ? ' disabled style="opacity:0.55"' : ''}>${mgRevUsed ? '✅ 已续命(请重开)' : (ad ? '🎬 看广告敲3球' : '🔨 敲碎3球续命')}</button>` : ''}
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
    else if (act === 'clTool') { clTool = val || 'scrape'; ASMR.ratchetTick(1, 0); host && host.refreshUI && host.refreshUI(); }
    else if (act === 'clNext') { initClean(clIdx + 1); ASMR.glazePour(0); }
    else if (act === 'clTurbo') {
      if (clRevived) {
        host && host.toast && host.toast('本关已启用过涡轮大喷头 +20s 啦 ⚡', 1800);
        return;
      }
      triggerAdBooster('涡轮大喷头道具', '双倍大刷头 + 延长 20 秒', () => {
        clRevived = true; clTurbo = true; clTime = Math.min(60, clTime + 20); clState = 'play';
        host && host.toast && host.toast('⚡ 涡轮大喷头已激活！+20 秒双层瞬清！', 2000);
        host && host.refreshUI && host.refreshUI();
      });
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
      triggerAdBooster('魔法小锤续命', '敲碎 3 颗挡路小球', mergeHammerBooster);
    }
  }

  return {
    id: 'challenge', name: '烧脑闯关馆',
    get dark() { return false; },
    get hint() { return M().hint; },
    init, setMode, resize, onDown, onMove, onUp, update, draw, renderUI, onAction,
    onExit() { clDown = false; mgDragging = false; if (brPhase === 'grow') brPhase = 'idle'; },
  };
})();
