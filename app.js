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
    { id: 'sq_yolk', cat: 'squishy', toy: 'squishy', sub: 'sq_yolk', name: '流心蛋黄酥', desc: '芝麻脆皮 · 金沙流心', tag: '王牌', bg: 'linear-gradient(145deg,#FFF3DA,#FFE0A8)', img: 'assets/sq_yolk.webp' },
    { id: 'sq_hawthorn', cat: 'squishy', toy: 'squishy', sub: 'sq_hawthorn', name: '冰糖雪球', desc: '糖霜晶粒 · 冰糖脆响', tag: '清脆', bg: 'linear-gradient(145deg,#FFE6EC,#FFC8D6)', img: 'assets/sq_hawthorn.webp' },
    { id: 'sq_orange', cat: 'squishy', toy: 'squishy', sub: 'sq_orange', name: '脆皮砂糖橘', desc: '软瓣多汁 · 酸甜爆汁橘肉', tag: '爆汁', bg: 'linear-gradient(145deg,#FFF1DB,#FFCC8A)', img: 'assets/sq_orange.webp' },
    { id: 'sq_corn', cat: 'squishy', toy: 'squishy', sub: 'sq_corn', name: '爆浆糯玉米', desc: '玉米奶浆爆裂 · 满袋嫩玉米粒', tag: '限定', bg: 'linear-gradient(145deg,#FFF8D6,#FFE799)', img: 'assets/sq_corn.webp', adLock: true, unlockCost: 120, playCost: 15 },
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
    { id: 'sl_soap', cat: 'slice', toy: 'slice', sub: 'soap', name: '彩虹刨肥皂', desc: '千层手工皂 · 3D 螺旋肥皂卷', tag: '肥皂卷', bg: 'linear-gradient(145deg,#FFE4EE,#D9F7EE)', img: 'assets/cv_soap.webp', cover: true },
    { id: 'sl_glass_fruit', cat: 'slice', toy: 'slice', sub: 'glass_fruit', name: '水晶玻璃果', desc: '3D 冰晶棱镜 · 叮咔劈裂', tag: '限定', bg: 'linear-gradient(145deg,#121A32,#272052)', img: 'assets/fr_crystal.webp', dark: true, adLock: true, unlockCost: 140, playCost: 20 },
    { id: 'ex_eraser', cat: 'slice', toy: 'extra', sub: 'eraser', name: '丝滑切橡皮', desc: '真实橡胶阻尼慢切 · 彩虹夹心卷片', tag: '阻尼切', bg: 'linear-gradient(145deg,#F1F5F9,#FCE7F3)', img: 'assets/cv_ex_eraser.webp', cover: true, isNew: true, playCost: 10 },
    { id: 'sl_moon', cat: 'slice', toy: 'slice', sub: 'moon', name: '砍月球月核', desc: '立体地质切面 · 月壳直切月核', tag: '限定', bg: 'linear-gradient(145deg,#1F2937,#0F172A)', img: 'assets/cv_moon.webp', cover: true, dark: true, adLock: true, unlockCost: 150, playCost: 20 },
    { id: 'sl_animal', cat: 'slice', toy: 'slice', sub: 'animal', name: '软陶猜动物', desc: '越切越清晰 · 6 款图鉴', tag: '猜谜', bg: 'linear-gradient(145deg,#FFE8F0,#FFF3D6)', img: 'assets/cv_clay_animal.webp', cover: true },
    { id: 'sl_coconut', cat: 'slice', toy: 'slice', sub: 'coconut', name: '完美鲜椰子', desc: '硬壳白肉 · 椰汁飞溅', tag: '清脆', bg: 'linear-gradient(145deg,#F4E6D4,#E0C7A8)', img: 'assets/cv_coconut.webp', cover: true },
    { id: 'sl_glass', cat: 'slice', toy: 'slice', sub: 'glass', name: '琉璃玻璃块', desc: '折射棱镜 · 叮咔脆响', tag: '玻璃', bg: 'linear-gradient(145deg,#273142,#1B2230)', img: 'assets/cv_glass_block.webp', cover: true, dark: true },
    { id: 'sl_fruits', cat: 'slice', toy: 'slice', sub: 'watermelon', name: '3D 鲜果自由切', desc: '9 款鲜果二级分类 · 爆汁/拉丝/水晶', tag: '9款鲜果', bg: 'linear-gradient(145deg,#FFE4E9,#C8F5D4)', img: 'assets/fr_watermelon.webp', playCost: 15 },

    // --- ⚡ 烧脑闯关 & 清洁合成馆（海外 V9.0.6 优化：深度清洁免费#1 -> 合成大西瓜#2 -> 悬崖搭桥#3 -> 拧螺丝#4 -> 糖果分类#5）---
    { id: 'ch_clean',  cat: 'challenge', toy: 'challenge', sub: 'clean',  name: '深度清洁修复', desc: '刮泥/刷泡/高压水枪 · 4件写实好物翻新', tag: '王牌', bg: 'linear-gradient(145deg,#E0F2FE,#BAE6FD)', img: 'assets/cv_ch_clean.webp',  cover: true, isNew: true, playCost: 15 },
    { id: 'ch_merge',  cat: 'challenge', toy: 'challenge', sub: 'merge',  name: '合成大西瓜',   desc: '写实爆汁鲜果滚落 · 10 阶连合大瓜', tag: '上头',   bg: 'linear-gradient(145deg,#FEF9C3,#FDE68A)', img: 'assets/cv_ch_merge.webp',  cover: true, isNew: true, playCost: 10 },
    { id: 'ch_bridge', cat: 'challenge', toy: 'challenge', sub: 'bridge', name: '悬崖搭桥挑战', desc: '长按伸杆搭竹桥 · 侧视萌鸭无尽闯关', tag: '热门',   bg: 'linear-gradient(145deg,#E0F2FE,#FEF08A)', img: 'assets/cv_ch_bridge.webp', cover: true, isNew: true, playCost: 15 },
    { id: 'ch_screw',  cat: 'challenge', toy: 'challenge', sub: 'screw',  name: '拧螺丝救萌鸭', desc: '3D 亚克力多层锁板 · 6 关烧脑救援', tag: '烧脑',   bg: 'linear-gradient(145deg,#FFF3DC,#FDE0A6)', img: 'assets/cv_ch_screw.webp',  cover: true, isNew: true, playCost: 15 },
    { id: 'ch_sort',   cat: 'challenge', toy: 'challenge', sub: 'sort',   name: '糖果挑拣分类', desc: '法式玻璃罐手作糖 · 6关盲层挑战',   tag: '益智',   bg: 'linear-gradient(145deg,#FCE7F3,#E9D5FF)', img: 'assets/cv_ch_sort.webp',   cover: true, isNew: true, playCost: 10 },

    // --- 💥 液压 · 泡泡 · 弹弓（10 款 · 限定100T液压机第3位、巨型气球第5位、弹弓第7位高曝光！）---
    { id: 'bubble', cat: 'press', toy: 'bubble', name: '无限泡泡纸', desc: '透明泡泡膜 & 彩虹按按乐', tag: '啪啪', bg: 'linear-gradient(145deg,#E6F4FF,#FCE7F3)', img: 'assets/cv_bubble.webp', cover: true, playCost: 10 },
    { id: 'balloon_water', cat: 'press', toy: 'balloon', sub: 'waterball', name: '扎爆大水球', desc: '水波荡漾 · 扎破炸满屏清凉水花', tag: '炸水球', bg: 'linear-gradient(145deg,#D8F3FF,#9BE4FF)', img: 'assets/cv_balloon_water.webp', cover: true, playCost: 15 },
    { id: 'press', cat: 'press', toy: 'press', name: '100T 液压机', desc: '汽水罐/水晶球/口红/粉笔/花泥', tag: '限定', bg: 'linear-gradient(145deg,#E4F3E7,#D9C2A7)', img: 'assets/cv_press.webp', cover: true, adLock: true, unlockCost: 150, playCost: 20 },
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

    // --- 🔥 篝火 · 烛火 · 自然（8 款 · 限定多巴胺键盘第3位即见，熔金锻银烧璃置本系列末尾）---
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
    challenge: { title: '⚡ 烧脑闯关 & 清洁合成馆', sub: '深度清洁 · 合成大西瓜 · 悬崖搭桥 · 拧螺丝 · 糖果分类', accent: '#8B5CF6' },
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

  const TOYS = {
    challenge: ToyChallenge,
    extra: ToyExtra,
    squishy: ToySquishy,
    ocd: ToyOcd,
    craft: ToyCraft,
    food: ToyFood,
    flower: ToyFlower,
    slime: ToySlime,
    grapes: ToyGrapes,
    slice: ToySlice,
    ice: ToyIce,
    makeup: ToyMakeup,
    balloon: ToyBalloon,
    slingshot: ToySlingshot,
    press: ToyPress,
    bubble: ToyBubble,
    cyber: ToyCyber,
    muyu: ToyMuyu,
    fire: ToyFire,
    kitchen: ToyKitchen,
    sensory: ToySensory,
    snap_sticks: ToySnap,
    grinder_lab: ToyGrind,
    candle_asmr: ToyCandle,
    paint_palette: ToyPalette,
    veggie_prep: ToyVeggie,
    nature_env: ToyNature,
  };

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
      const _prevToyDur = (Date.now() - (window._sdkToyOpenTs || Date.now())) / 1000;
      if (activeCard && !window._sdkToyEnded && typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.toySessionEnd) { window._sdkToyEnded = true; window.PopOverseasSDK.toySessionEnd(activeCard.id, activeCard.cat, _prevToyDur, 'switch', activeCard.toy === 'challenge'); }
      activeCard = found;
      window._sdkToyOpenTs = Date.now();
      window._sdkToyEnded = false;
      if (typeof window.PopOverseasSDK !== 'undefined') {
        window.PopOverseasSDK.setScene && window.PopOverseasSDK.setScene('play:' + found.id);
        if (found.toy !== 'challenge' && window.PopOverseasSDK.levelStart) window.PopOverseasSDK.levelStart(found.cat || 'toy', found.id);
        if (_prevToyDur >= 15 && window.PopOverseasSDK.maybeShowInterstitial) window.PopOverseasSDK.maybeShowInterstitial('toy_switch');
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
    const costBadge = unlocked
      ? (cost > 0 ? `<span class="card-cost">💎${cost}</span>` : '')
      : `<span class="card-cost is-lock">🔒${c.unlockCost || 120}</span>`;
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

  function openCard(cardId) {
    releaseAllInput();
    if (typeof PopAnalytics !== 'undefined') PopAnalytics.endToySession('switch');
    if (curScreen === 'play' && activeCard && !window._sdkToyEnded && typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.toySessionEnd) { window._sdkToyEnded = true; window.PopOverseasSDK.toySessionEnd(activeCard.id, activeCard.cat, (Date.now() - (window._sdkToyOpenTs || Date.now())) / 1000, 'switch', activeCard.toy === 'challenge'); }
    if (active && active.onExit) active.onExit();
    const card = CATALOG_BY_ID.get(cardId) || CATALOG[0];
    const toy = card && TOYS[card.toy];
    if (!toy) return;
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
    if (typeof window.PopOverseasSDK !== 'undefined') {
      if (card.toy !== 'challenge' && window.PopOverseasSDK.levelStart) window.PopOverseasSDK.levelStart(card.cat || 'toy', card.id);
    }
    requestAnimationFrame(() => { fit(); refreshUI(true); });
  }

  function backToLobby() {
    ASMR.ratchetTick(0, 0);
    if (typeof window.PopOverseasSDK !== 'undefined') {
      if (activeCard && !window._sdkToyEnded && window.PopOverseasSDK.toySessionEnd) { window._sdkToyEnded = true; window.PopOverseasSDK.toySessionEnd(activeCard.id, activeCard.cat, (Date.now() - (window._sdkToyOpenTs || Date.now())) / 1000, 'back', activeCard.toy === 'challenge'); }
      window.PopOverseasSDK.setScene && window.PopOverseasSDK.setScene('lobby');
      window.PopOverseasSDK.gameplayStop && window.PopOverseasSDK.gameplayStop(false);
      window.PopOverseasSDK.maybeShowInterstitial && window.PopOverseasSDK.maybeShowInterstitial('back_to_lobby');
    }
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
    if (/^(brReset|mgReset|clReset|soReset|scReset|brNext|clNext|soNext|scNext)$/.test(b.dataset.act || '') && typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.maybeShowInterstitial) {
      window.PopOverseasSDK.maybeShowInterstitial(/Next$/.test(b.dataset.act || '') ? 'puzzle_complete' : 'toy_restart');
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
      ASMR.resumeFromBg();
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
      if (curScreen === 'lobby') renderShelf();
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
    ASMR.resumeFromBg();
  });
  window.addEventListener('blur', releaseAllInput);
  window.addEventListener('focus', () => { ASMR.resumeFromBg(); });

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
      renderShelf();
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
  PopGrowth.claimDailyBonus(toast, false);
  syncScore(false);
  syncAudioBtns();
  renderShelf();
  if (typeof window.PopOverseasSDK !== 'undefined' && window.PopOverseasSDK.lobbyReady) window.PopOverseasSDK.lobbyReady(CATALOG.length);
  const qs = new URLSearchParams(location.search);
  const qToy = qs.get('toy');
  if (qToy) openCard(qToy);
  if (qs.get('admin') === '1' && typeof PopAnalytics !== 'undefined') {
    setTimeout(() => PopAnalytics.openAdmin(toast), 280);
  }
  startLoop();
})();
