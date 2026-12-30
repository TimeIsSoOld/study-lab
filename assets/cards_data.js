/**
 * 虞云书 · 10 大主题互动收藏卡包数据、5 阶成长（N → R → SR → SSR → MAX）与集星升阶引擎
 * 10 × 10 = 100 张专属动画实景 + 5 层立体 Live 镭射卡 + 10 主题独立配音元数据
 * 主题：1.安全警长啦咘啦哆(10)  2.爱心萌可(10)  3.汪汪队(10)  4.迪士尼角色(10)  5.三丽鸥角色(10)  6.小马宝莉(10)  7.小猪佩奇(10)  8.布鲁伊(10)  9.超级飞侠(10)  10.奥特曼(10)
 */
(function () {
  const STORAGE_KEY = 'lab_card_collection_v1';
  const PROGRESSION_KEY = 'lab_card_progression_v1';

  const TIER_ORDER = ['N', 'R', 'SR', 'SSR', 'MAX'];

  const TIER_META = {
    N: { code: 'N', cn: '普通卡', label: 'NORMAL', short: '普通', pips: '◇', foilType: 'normal', starReward: 1 },
    R: { code: 'R', cn: 'R 级闪卡', label: 'HOLO RARE', short: 'R', pips: '✦', foilType: 'holo', starReward: 1 },
    SR: { code: 'SR', cn: 'SR 闪耀', label: 'ULTRA RARE', short: 'SR', pips: '✦✦', foilType: 'reverse-holo', starReward: 1 },
    SSR: { code: 'SSR', cn: 'SSR 传说', label: 'SECRET RARE', short: 'SSR', pips: '✦✦✦', foilType: 'etched', starReward: 2 },
    MAX: { code: 'MAX', cn: 'MAX 至臻', label: 'MAX SUPREME', short: 'MAX', pips: '👑 MAX', foilType: 'max-prism', starReward: 3 },
  };

  const DUP_UPGRADE_REQUIRED = 3;
  const DUP_UPGRADE_CONSUME = 2;
  const STAR_UPGRADE_COSTS = { N: 3, R: 5, SR: 8, SSR: 12 };

  const DRAW_WEIGHTS = {
    MAX: 0,
    SSR: 14,
    SR: 22,
    R: 30,
    N: 34,
  };

  const PACK_VOICE_ACTORS = {
  "labrador": {
    "name": "警长沉稳守护声",
    "badge": "🎙️ 警长原声",
    "style": "沉稳正义 · 森林警长"
  },
  "teenieping": {
    "name": "甜心魔法萌音声",
    "badge": "🎙️ 萌可甜声",
    "style": "清脆软甜 · 甜心魔法"
  },
  "pawpatrol": {
    "name": "冒险湾热血少年声",
    "badge": "🎙️ 汪汪队长声",
    "style": "阳光热血 · 救援队长"
  },
  "disney": {
    "name": "星梦童话温润声",
    "badge": "🎙️ 童话星梦声",
    "style": "优雅温润 · 童话公主"
  },
  "sanrio": {
    "name": "云朵软萌治愈声",
    "badge": "🎙️ 云朵治愈声",
    "style": "软糯甜萌 · 治愈家族"
  },
  "mylittlepony": {
    "name": "友谊彩虹灵动声",
    "badge": "🎙️ 彩虹魔法声",
    "style": "清亮灵动 · 友谊魔法"
  },
  "peppapig": {
    "name": "晴日泥坑奶萌童声",
    "badge": "🎙️ 佩奇童声",
    "style": "天真奶萌 · 快乐泥坑"
  },
  "bluey": {
    "name": "布里斯班活力伙伴声",
    "badge": "🎙️ 布鲁伊声",
    "style": "爽朗顽皮 · 欢乐伙伴"
  },
  "superwings": {
    "name": "环球超音速飞侠声",
    "badge": "🎙️ 飞侠冲刺声",
    "style": "脆亮元气 · 环球速递"
  },
  "ultraman": {
    "name": "光之国巨人英雄声",
    "badge": "🎙️ 光之巨人声",
    "style": "浑厚燃情 · 光之战士"
  }
};

  const PACKS = [
  {
    "id": "labrador",
    "name": "安全警长啦咘啦哆",
    "subtitle": "宝宝巴士安全守护队",
    "accent": "#2563EB",
    "soft": "rgba(219, 234, 254, 0.88)",
    "glow": "rgba(37, 99, 235, 0.48)",
    "foilGrad": "linear-gradient(145deg, #3B82F6 0%, #1D4ED8 52%, #1E3A8A 100%)",
    "voiceActor": {
      "name": "警长沉稳守护声",
      "badge": "🎙️ 警长原声",
      "style": "沉稳正义 · 森林警长"
    },
    "cards": [
      {
        "id": "lab_01",
        "slug": "sheriff_labrador",
        "num": "01",
        "cardNo": "NO. 001/010",
        "name": "啦咘啦哆警长",
        "enName": "Sheriff Labrador",
        "title": "森林小镇警长",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/labrador/sheriff_labrador/renders/render.png",
        "render": "assets/characters/labrador/sheriff_labrador/renders/render.png",
        "scene": "assets/characters/labrador/sheriff_labrador/screenshots/scene.jpg",
        "sceneName": "安全警长巡逻警局",
        "line": "安全第一条，动脑又勇敢，森林小镇由我守护！",
        "voiceAudio": "audio/cards/labrador/lab_01.mp3",
        "maxVoiceAudio": "audio/cards/labrador/lab_01_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #0f1e42 0%, #1d3a78 38%, #f59e0b 74%, #fde68a 100%)",
          "accentColor": "#f59e0b",
          "accentGlow": "rgba(245, 158, 11, 0.55)",
          "sceneFilter": "saturate(1.08) contrast(1.04) brightness(0.95)",
          "scenePosition": "56% 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(15, 28, 63, 0.28) 0%, rgba(15, 28, 63, 0.08) 42%, rgba(15, 28, 63, 0.52) 78%, rgba(10, 19, 44, 0.86) 100%)",
          "holoHue": "badge-gold",
          "charScale": 0.9,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 14px 22px rgba(10, 22, 54, 0.62)) drop-shadow(0 0 14px rgba(245, 158, 11, 0.38))",
          "particles": [
            "⭐",
            "🛡️",
            "✨",
            "🔍"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": null
      },
      {
        "id": "lab_02",
        "slug": "officer_doberman",
        "num": "02",
        "cardNo": "NO. 002/010",
        "name": "杜兵警员",
        "enName": "Officer Doberman",
        "title": "热血功夫搭档",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/labrador/officer_doberman/renders/render.png",
        "render": "assets/characters/labrador/officer_doberman/renders/render.png",
        "scene": "assets/characters/labrador/officer_doberman/screenshots/scene.jpg",
        "sceneName": "水城警局巡逻前院",
        "line": "没有人能从我的手里逃跑！杜兵警员为你点赞！",
        "voiceAudio": "audio/cards/labrador/lab_02.mp3",
        "maxVoiceAudio": "audio/cards/labrador/lab_02_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #172554 0%, #1e40af 42%, #38bdf8 78%, #bae6fd 100%)",
          "accentColor": "#38bdf8",
          "accentGlow": "rgba(56, 189, 248, 0.52)",
          "sceneFilter": "saturate(1.10) contrast(1.06) brightness(0.92)",
          "scenePosition": "76% 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(15, 23, 58, 0.30) 0%, rgba(15, 23, 58, 0.10) 40%, rgba(15, 23, 58, 0.56) 78%, rgba(10, 16, 40, 0.88) 100%)",
          "holoHue": "royal-cobalt",
          "charScale": 0.92,
          "charBottomPct": 15,
          "charShadow": "drop-shadow(0 14px 22px rgba(10, 20, 52, 0.65)) drop-shadow(0 0 14px rgba(56, 189, 248, 0.36))",
          "particles": [
            "⚡",
            "🥋",
            "🛡️",
            "✨"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": null
      },
      {
        "id": "lab_03",
        "slug": "papillon",
        "num": "03",
        "cardNo": "NO. 003/010",
        "name": "小蝶警员",
        "enName": "Papillon",
        "title": "高科技蝴蝶犬",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/labrador/papillon/renders/render.png",
        "render": "assets/characters/labrador/papillon/renders/render.png",
        "scene": "assets/characters/labrador/papillon/screenshots/scene.jpg",
        "sceneName": "水城星光科技中心",
        "line": "小蝶警员出动无人机！这道题你解得又聪明又漂亮！",
        "voiceAudio": "audio/cards/labrador/lab_03.mp3",
        "maxVoiceAudio": "audio/cards/labrador/lab_03_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #4c1d95 0%, #be185d 44%, #f472b6 78%, #fbcfe8 100%)",
          "accentColor": "#f472b6",
          "accentGlow": "rgba(244, 114, 182, 0.55)",
          "sceneFilter": "saturate(1.12) contrast(1.05) brightness(0.95)",
          "scenePosition": "62% 38%",
          "sceneOverlay": "linear-gradient(180deg, rgba(45, 16, 68, 0.28) 0%, rgba(45, 16, 68, 0.08) 42%, rgba(45, 16, 68, 0.54) 78%, rgba(28, 10, 44, 0.86) 100%)",
          "holoHue": "pink-prism",
          "charScale": 0.9,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 14px 22px rgba(48, 12, 54, 0.60)) drop-shadow(0 0 14px rgba(244, 114, 182, 0.40))",
          "particles": [
            "🦋",
            "📡",
            "✨",
            "💖"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": null
      },
      {
        "id": "lab_04",
        "slug": "dr_antel",
        "num": "04",
        "cardNo": "NO. 004/010",
        "name": "羚羚羊博士",
        "enName": "Dr. Antel",
        "title": "警局智慧发明家",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/labrador/dr_antel/renders/render.png",
        "render": "assets/characters/labrador/dr_antel/renders/render.png",
        "scene": "assets/characters/labrador/dr_antel/screenshots/scene.jpg",
        "sceneName": "水城智慧发明馆",
        "line": "羚羚羊为你鼓掌！安全小卫士，越学越厉害！",
        "voiceAudio": "audio/cards/labrador/lab_04.mp3",
        "maxVoiceAudio": "audio/cards/labrador/lab_04_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #1e1b4b 0%, #4338ca 40%, #a855f7 74%, #e9d5ff 100%)",
          "accentColor": "#c084fc",
          "accentGlow": "rgba(192, 132, 252, 0.52)",
          "sceneFilter": "saturate(1.08) contrast(1.06) hue-rotate(-10deg) brightness(0.92)",
          "scenePosition": "42% 48%",
          "sceneOverlay": "linear-gradient(180deg, rgba(24, 18, 66, 0.30) 0%, rgba(24, 18, 66, 0.10) 42%, rgba(24, 18, 66, 0.56) 78%, rgba(16, 12, 46, 0.88) 100%)",
          "holoHue": "amethyst-magic",
          "charScale": 0.91,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 14px 22px rgba(24, 16, 68, 0.62)) drop-shadow(0 0 14px rgba(192, 132, 252, 0.40))",
          "particles": [
            "🔬",
            "💡",
            "🧪",
            "✨"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": {
          "uid": "565f1b83a9b74d1cb12b98973123497a",
          "title": "Dr. Antel [Safety Sheriff Labrador]",
          "author": "User 37564",
          "animationCount": 1,
          "embedUrl": "https://sketchfab.com/models/565f1b83a9b74d1cb12b98973123497a/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/dr-antel-safety-sheriff-labrador-565f1b83a9b74d1cb12b98973123497a"
        }
      },
      {
        "id": "lab_05",
        "slug": "kiki",
        "num": "05",
        "cardNo": "NO. 005/010",
        "name": "奇奇小熊猫",
        "enName": "Kiki",
        "title": "宝宝巴士小队长",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/labrador/kiki/renders/render.png",
        "render": "assets/characters/labrador/kiki/renders/render.png",
        "scene": "assets/characters/labrador/kiki/screenshots/scene.jpg",
        "sceneName": "宝宝巴士蔚蓝水城",
        "line": "奇奇来为你欢呼啦！爱动脑筋的小朋友最棒！",
        "voiceAudio": "audio/cards/labrador/lab_05.mp3",
        "maxVoiceAudio": "audio/cards/labrador/lab_05_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #0369a1 0%, #0284c7 38%, #38bdf8 72%, #fef08a 100%)",
          "accentColor": "#38bdf8",
          "accentGlow": "rgba(56, 189, 248, 0.56)",
          "sceneFilter": "saturate(1.12) contrast(1.04) brightness(0.96)",
          "scenePosition": "60% 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(7, 45, 78, 0.24) 0%, rgba(7, 45, 78, 0.06) 42%, rgba(7, 45, 78, 0.52) 78%, rgba(6, 30, 56, 0.86) 100%)",
          "holoHue": "pastel-sky",
          "charScale": 0.88,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 14px 22px rgba(7, 38, 70, 0.58)) drop-shadow(0 0 14px rgba(56, 189, 248, 0.42))",
          "particles": [
            "🐼",
            "⭐",
            "🚌",
            "✨"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": {
          "uid": "c8126925f6c74d21b7a41f3d349a8076",
          "title": "Kiki (Talking Kiki)",
          "author": "raresun2008",
          "animationCount": 15,
          "embedUrl": "https://sketchfab.com/models/c8126925f6c74d21b7a41f3d349a8076/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/kiki-talking-kiki-c8126925f6c74d21b7a41f3d349a8076"
        }
      },
      {
        "id": "lab_06",
        "slug": "miumiu",
        "num": "06",
        "cardNo": "NO. 006/010",
        "name": "妙妙小熊猫",
        "enName": "Miumiu",
        "title": "甜心探索伙伴",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/labrador/miumiu/renders/render.png",
        "render": "assets/characters/labrador/miumiu/renders/render.png",
        "scene": "assets/characters/labrador/miumiu/screenshots/scene.jpg",
        "sceneName": "阳光港湾甜心岛",
        "line": "妙妙送你一颗小红星！认真思考的样子闪闪发光！",
        "voiceAudio": "audio/cards/labrador/lab_06.mp3",
        "maxVoiceAudio": "audio/cards/labrador/lab_06_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #9d174d 0%, #ec4899 42%, #fda4af 76%, #fef3c7 100%)",
          "accentColor": "#f472b6",
          "accentGlow": "rgba(244, 114, 182, 0.54)",
          "sceneFilter": "saturate(1.12) contrast(1.04) brightness(0.96)",
          "scenePosition": "58% 46%",
          "sceneOverlay": "linear-gradient(180deg, rgba(76, 16, 46, 0.24) 0%, rgba(76, 16, 46, 0.06) 42%, rgba(76, 16, 46, 0.52) 78%, rgba(50, 10, 32, 0.86) 100%)",
          "holoHue": "rose-gold",
          "charScale": 0.88,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 14px 22px rgba(72, 14, 42, 0.56)) drop-shadow(0 0 14px rgba(244, 114, 182, 0.40))",
          "particles": [
            "🎀",
            "🍓",
            "✨",
            "💗"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": null
      },
      {
        "id": "lab_07",
        "slug": "dodo",
        "num": "07",
        "cardNo": "NO. 007/010",
        "name": "杜杜",
        "enName": "Dodo",
        "title": "警长勇敢小侄子",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/labrador/dodo/renders/render.png",
        "render": "assets/characters/labrador/dodo/renders/render.png",
        "scene": "assets/characters/labrador/dodo/screenshots/scene.jpg",
        "sceneName": "水城阳光海湾镇",
        "line": "舅舅说勇敢细心就能破案！我也向你学习！",
        "voiceAudio": "audio/cards/labrador/lab_07.mp3",
        "maxVoiceAudio": "audio/cards/labrador/lab_07_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #9a3412 0%, #ea580c 40%, #fbbf24 76%, #fef08a 100%)",
          "accentColor": "#fbbf24",
          "accentGlow": "rgba(251, 191, 36, 0.54)",
          "sceneFilter": "saturate(1.14) contrast(1.04) brightness(0.96)",
          "scenePosition": "76% 52%",
          "sceneOverlay": "linear-gradient(180deg, rgba(68, 28, 10, 0.24) 0%, rgba(68, 28, 10, 0.06) 42%, rgba(68, 28, 10, 0.52) 78%, rgba(44, 18, 6, 0.86) 100%)",
          "holoHue": "warm-apricot",
          "charScale": 0.89,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 14px 22px rgba(62, 24, 8, 0.58)) drop-shadow(0 0 14px rgba(251, 191, 36, 0.40))",
          "particles": [
            "🐾",
            "🌟",
            "🧭",
            "✨"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": null
      },
      {
        "id": "lab_08",
        "slug": "hank",
        "num": "08",
        "cardNo": "NO. 008/010",
        "name": "汉克小河马",
        "enName": "Hank",
        "title": "活力运动小伙伴",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/labrador/hank/renders/render.png",
        "render": "assets/characters/labrador/hank/renders/render.png",
        "scene": "assets/characters/labrador/hank/screenshots/scene.jpg",
        "sceneName": "水城泡泡运动场",
        "line": "太酷啦！动脑和运动一样，越练越强壮！",
        "voiceAudio": "audio/cards/labrador/lab_08.mp3",
        "maxVoiceAudio": "audio/cards/labrador/lab_08_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #0f766e 0%, #0284c7 44%, #60a5fa 78%, #dbeafe 100%)",
          "accentColor": "#60a5fa",
          "accentGlow": "rgba(96, 165, 250, 0.52)",
          "sceneFilter": "saturate(1.10) contrast(1.04) brightness(0.95)",
          "scenePosition": "54% 48%",
          "sceneOverlay": "linear-gradient(180deg, rgba(12, 42, 68, 0.24) 0%, rgba(12, 42, 68, 0.08) 42%, rgba(12, 42, 68, 0.54) 78%, rgba(8, 28, 48, 0.86) 100%)",
          "holoHue": "ocean-pearl",
          "charScale": 0.9,
          "charBottomPct": 15,
          "charShadow": "drop-shadow(0 14px 22px rgba(10, 36, 62, 0.56)) drop-shadow(0 0 14px rgba(96, 165, 250, 0.40))",
          "particles": [
            "💧",
            "⚽",
            "✨",
            "🏆"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": null
      },
      {
        "id": "lab_09",
        "slug": "momo",
        "num": "09",
        "cardNo": "NO. 009/010",
        "name": "莫莫小兔子",
        "enName": "Momo",
        "title": "机灵元气小兔",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/labrador/momo/renders/render.png",
        "render": "assets/characters/labrador/momo/renders/render.png",
        "scene": "assets/characters/labrador/momo/screenshots/scene.jpg",
        "sceneName": "蔚蓝海湾向阳坡",
        "line": "哇，答对啦！奖励你一根脆脆大胡萝卜！",
        "voiceAudio": "audio/cards/labrador/lab_09.mp3",
        "maxVoiceAudio": "audio/cards/labrador/lab_09_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #15803d 0%, #22c55e 42%, #fb923c 76%, #fed7aa 100%)",
          "accentColor": "#fb923c",
          "accentGlow": "rgba(251, 146, 60, 0.52)",
          "sceneFilter": "saturate(1.14) contrast(1.04) brightness(0.96)",
          "scenePosition": "38% 58%",
          "sceneOverlay": "linear-gradient(180deg, rgba(16, 56, 32, 0.24) 0%, rgba(16, 56, 32, 0.06) 42%, rgba(16, 56, 32, 0.52) 78%, rgba(10, 36, 22, 0.86) 100%)",
          "holoHue": "carrot-meadow",
          "charScale": 0.9,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 14px 22px rgba(14, 48, 28, 0.56)) drop-shadow(0 0 14px rgba(251, 146, 60, 0.40))",
          "particles": [
            "🥕",
            "🐰",
            "🍀",
            "✨"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": null
      },
      {
        "id": "lab_10",
        "slug": "mimi",
        "num": "10",
        "cardNo": "NO. 010/010",
        "name": "咪咪小猫",
        "enName": "Mimi",
        "title": "灵动好奇小猫",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/labrador/mimi/renders/render.png",
        "render": "assets/characters/labrador/mimi/renders/render.png",
        "scene": "assets/characters/labrador/mimi/screenshots/scene.jpg",
        "sceneName": "梦幻泡泡嘉年华",
        "line": "喵呜～你观察得好仔细，真是个细心小侦探！",
        "voiceAudio": "audio/cards/labrador/lab_10.mp3",
        "maxVoiceAudio": "audio/cards/labrador/lab_10_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #854d0e 0%, #eab308 42%, #f472b6 76%, #fef08a 100%)",
          "accentColor": "#facc15",
          "accentGlow": "rgba(250, 204, 21, 0.54)",
          "sceneFilter": "saturate(1.12) contrast(1.04) brightness(0.95)",
          "scenePosition": "72% 50%",
          "sceneOverlay": "linear-gradient(180deg, rgba(64, 34, 12, 0.24) 0%, rgba(64, 34, 12, 0.08) 42%, rgba(64, 34, 12, 0.54) 78%, rgba(40, 20, 8, 0.86) 100%)",
          "holoHue": "sunny-meadow",
          "charScale": 0.88,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 14px 22px rgba(58, 30, 10, 0.58)) drop-shadow(0 0 14px rgba(250, 204, 21, 0.40))",
          "particles": [
            "🐱",
            "🫧",
            "⭐",
            "✨"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": null
      }
    ]
  },
  {
    "id": "teenieping",
    "name": "爱心萌可",
    "subtitle": "奇妙萌可甜心魔法",
    "accent": "#EC4899",
    "soft": "rgba(252, 231, 243, 0.9)",
    "glow": "rgba(236, 72, 153, 0.48)",
    "foilGrad": "linear-gradient(145deg, #F472B6 0%, #EC4899 52%, #BE185D 100%)",
    "voiceActor": {
      "name": "甜心魔法萌音声",
      "badge": "🎙️ 萌可甜声",
      "style": "清脆软甜 · 甜心魔法"
    },
    "cards": [
      {
        "id": "tnp_01",
        "slug": "heartsping",
        "num": "01",
        "cardNo": "NO. 001/010",
        "name": "爱心萌可",
        "enName": "Heartsping",
        "title": "皇家甜心主将",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/teenieping/heartsping/renders/render.png",
        "render": "assets/characters/teenieping/heartsping/renders/render.png",
        "scene": "assets/characters/teenieping/heartsping/screenshots/scene.jpg",
        "sceneName": "爱心玫瑰甜品屋 · Heartrose Bakery",
        "line": "甜心魔法闪耀时刻，今天也要元气满满哟！",
        "voiceAudio": "audio/cards/teenieping/tnp_01.mp3",
        "maxVoiceAudio": "audio/cards/teenieping/tnp_01_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #ff7eb9 0%, #ff4d94 35%, #ffd166 68%, #ff85c0 100%)",
          "accentColor": "#ff4d94",
          "accentGlow": "rgba(255, 77, 148, 0.55)",
          "sceneFilter": "saturate(1.12) contrast(1.04) brightness(1.02)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(255, 224, 240, 0.10) 0%, rgba(255, 115, 175, 0.08) 48%, rgba(74, 14, 52, 0.68) 100%)",
          "holoHue": "pink-prism",
          "charScale": 0.9,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 10px 18px rgba(176, 28, 98, 0.42)) drop-shadow(0 0 14px rgba(255, 140, 195, 0.55))",
          "particles": [
            "💗",
            "✨",
            "🌸",
            "⭐"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": {
          "uid": "c8412a5aced44d298959e2e7aede0cfb",
          "title": "Heartsping Animtion Rig But Great",
          "author": "mux",
          "animationCount": 2,
          "embedUrl": "https://sketchfab.com/models/c8412a5aced44d298959e2e7aede0cfb/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/heartsping-animtion-rig-but-great-c8412a5aced44d298959e2e7aede0cfb"
        }
      },
      {
        "id": "tnp_02",
        "slug": "romi",
        "num": "02",
        "cardNo": "NO. 002/010",
        "name": "乐美公主",
        "enName": "Romi",
        "title": "情感王国公主",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/teenieping/romi/renders/render.png",
        "render": "assets/characters/teenieping/romi/renders/render.png",
        "scene": "assets/characters/teenieping/romi/screenshots/scene.jpg",
        "sceneName": "情感王国城堡 · Emotions Kingdom Castle",
        "line": "乐美公主为你鼓掌！勇敢思考的样子闪闪发光！",
        "voiceAudio": "audio/cards/teenieping/tnp_02.mp3",
        "maxVoiceAudio": "audio/cards/teenieping/tnp_02_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #ff7eb9 0%, #f43f8e 36%, #fde047 68%, #fb7185 100%)",
          "accentColor": "#f43f8e",
          "accentGlow": "rgba(244, 63, 142, 0.55)",
          "sceneFilter": "saturate(1.14) contrast(1.04) brightness(1.02)",
          "scenePosition": "center 38%",
          "sceneOverlay": "linear-gradient(180deg, rgba(255, 228, 242, 0.10) 0%, rgba(244, 63, 142, 0.10) 48%, rgba(88, 12, 56, 0.72) 100%)",
          "holoHue": "pink-prism",
          "charScale": 1.02,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 10px 18px rgba(157, 23, 77, 0.44)) drop-shadow(0 0 14px rgba(255, 160, 210, 0.58))",
          "particles": [
            "👑",
            "💖",
            "✨",
            "🌹"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": {
          "uid": "cc0105e1892d44d5a5b8fcf1e3491aca",
          "title": "Catch Ping AR - Romi",
          "author": "Ironside73",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/cc0105e1892d44d5a5b8fcf1e3491aca/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/catch-ping-ar-romi-cc0105e1892d44d5a5b8fcf1e3491aca"
        }
      },
      {
        "id": "tnp_03",
        "slug": "balletping",
        "num": "03",
        "cardNo": "NO. 003/010",
        "name": "芭蕾萌可",
        "enName": "Balletping",
        "title": "优雅旋转精灵",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "ULTRA RARE · 实景动态闪卡",
        "img": "assets/characters/teenieping/balletping/renders/render.png",
        "render": "assets/characters/teenieping/balletping/renders/render.png",
        "scene": "assets/characters/teenieping/balletping/screenshots/scene.jpg",
        "sceneName": "璀璨粉金宫殿 · Cake Palace",
        "line": "芭蕾萌可为你跳一支旋转舞，你的思路真优雅！",
        "voiceAudio": "audio/cards/teenieping/tnp_03.mp3",
        "maxVoiceAudio": "audio/cards/teenieping/tnp_03_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fbcfe8 0%, #f472b6 38%, #e879f9 72%, #fde68a 100%)",
          "accentColor": "#ec4899",
          "accentGlow": "rgba(236, 72, 153, 0.52)",
          "sceneFilter": "saturate(1.10) contrast(1.03) brightness(1.04)",
          "scenePosition": "center 35%",
          "sceneOverlay": "linear-gradient(180deg, rgba(252, 231, 243, 0.12) 0%, rgba(232, 121, 249, 0.08) 50%, rgba(86, 18, 72, 0.68) 100%)",
          "holoHue": "pastel-sky",
          "charScale": 0.9,
          "charBottomPct": 20,
          "charShadow": "drop-shadow(0 10px 18px rgba(157, 23, 77, 0.40)) drop-shadow(0 0 14px rgba(244, 114, 182, 0.52))",
          "particles": [
            "🩰",
            "🌸",
            "✨",
            "🎀"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": null
      },
      {
        "id": "tnp_04",
        "slug": "candyping",
        "num": "04",
        "cardNo": "NO. 004/010",
        "name": "糖果萌可",
        "enName": "Candyping",
        "title": "甜蜜彩虹糖果",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "HOLO RARE · 实景动态闪卡",
        "img": "assets/characters/teenieping/candyping/renders/render.png",
        "render": "assets/characters/teenieping/candyping/renders/render.png",
        "scene": "assets/characters/teenieping/candyping/screenshots/scene.jpg",
        "sceneName": "甜蜜甜品镇 · Dessert Town",
        "line": "送你一颗甜甜的彩虹糖果，答对题目心情美美哒！",
        "voiceAudio": "audio/cards/teenieping/tnp_04.mp3",
        "maxVoiceAudio": "audio/cards/teenieping/tnp_04_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #ff7eb9 0%, #fb923c 34%, #fde047 66%, #5eead4 100%)",
          "accentColor": "#f97316",
          "accentGlow": "rgba(249, 115, 22, 0.52)",
          "sceneFilter": "saturate(1.16) contrast(1.04) brightness(1.02)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(255, 241, 242, 0.08) 0%, rgba(251, 146, 60, 0.08) 48%, rgba(92, 24, 48, 0.68) 100%)",
          "holoHue": "sunny-meadow",
          "charScale": 0.9,
          "charBottomPct": 20,
          "charShadow": "drop-shadow(0 10px 18px rgba(154, 52, 18, 0.42)) drop-shadow(0 0 14px rgba(253, 186, 116, 0.56))",
          "particles": [
            "🍬",
            "🍭",
            "🌈",
            "✨"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": {
          "uid": "9d119d22154642b09fea1c56167b188b",
          "title": "Candyping",
          "author": "mitsumallow",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/9d119d22154642b09fea1c56167b188b/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/candyping-9d119d22154642b09fea1c56167b188b"
        }
      },
      {
        "id": "tnp_05",
        "slug": "twinkleping",
        "num": "05",
        "cardNo": "NO. 005/010",
        "name": "闪亮萌可",
        "enName": "Twinkleping",
        "title": "星辰闪耀精灵",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "ULTRA RARE · 实景动态闪卡",
        "img": "assets/characters/teenieping/twinkleping/renders/render.png",
        "render": "assets/characters/teenieping/twinkleping/renders/render.png",
        "scene": "assets/characters/teenieping/twinkleping/screenshots/scene.jpg",
        "sceneName": "星辰闪耀村 · Space Star Village",
        "line": "一闪一闪亮晶晶，闪亮萌可把最亮的星章送给你！",
        "voiceAudio": "audio/cards/teenieping/tnp_05.mp3",
        "maxVoiceAudio": "audio/cards/teenieping/tnp_05_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fde047 0%, #f59e0b 35%, #818cf8 70%, #fef08a 100%)",
          "accentColor": "#f59e0b",
          "accentGlow": "rgba(245, 158, 11, 0.56)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(1.02)",
          "scenePosition": "center 38%",
          "sceneOverlay": "linear-gradient(180deg, rgba(254, 249, 195, 0.08) 0%, rgba(99, 102, 241, 0.14) 50%, rgba(28, 20, 68, 0.74) 100%)",
          "holoHue": "badge-gold",
          "charScale": 0.92,
          "charBottomPct": 19,
          "charShadow": "drop-shadow(0 10px 18px rgba(49, 46, 129, 0.48)) drop-shadow(0 0 15px rgba(253, 224, 71, 0.62))",
          "particles": [
            "⭐",
            "🌟",
            "✨",
            "💫"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": null
      },
      {
        "id": "tnp_06",
        "slug": "dadaping",
        "num": "06",
        "cardNo": "NO. 006/010",
        "name": "正正萌可",
        "enName": "Dadaping",
        "title": "皇家严谨小老师",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/teenieping/dadaping/renders/render.png",
        "render": "assets/characters/teenieping/dadaping/renders/render.png",
        "scene": "assets/characters/teenieping/dadaping/screenshots/scene.jpg",
        "sceneName": "和谐小镇学院 · Harmony Town School",
        "line": "正正萌可检查完毕：步骤清晰完全正确，满分！",
        "voiceAudio": "audio/cards/teenieping/tnp_06.mp3",
        "maxVoiceAudio": "audio/cards/teenieping/tnp_06_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #60a5fa 0%, #2563eb 38%, #fde047 72%, #38bdf8 100%)",
          "accentColor": "#2563eb",
          "accentGlow": "rgba(37, 99, 235, 0.56)",
          "sceneFilter": "saturate(1.12) contrast(1.05) brightness(1.02)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(219, 234, 254, 0.10) 0%, rgba(37, 99, 235, 0.10) 48%, rgba(15, 23, 66, 0.72) 100%)",
          "holoHue": "royal-cobalt",
          "charScale": 0.88,
          "charBottomPct": 20,
          "charShadow": "drop-shadow(0 10px 18px rgba(30, 58, 138, 0.46)) drop-shadow(0 0 14px rgba(96, 165, 250, 0.58))",
          "particles": [
            "📘",
            "⭐",
            "✨",
            "💎"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": {
          "uid": "0e42417c6e0144cb8d01f9dfdf3b3d9b",
          "title": "Mobile - Catch Ping AR - Dadaping (1)",
          "author": "Ironside73",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/0e42417c6e0144cb8d01f9dfdf3b3d9b/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/mobile-catch-ping-ar-dadaping-1-0e42417c6e0144cb8d01f9dfdf3b3d9b"
        }
      },
      {
        "id": "tnp_07",
        "slug": "gogoping",
        "num": "07",
        "cardNo": "NO. 007/010",
        "name": "勇勇萌可",
        "enName": "Gogoping",
        "title": "皇家勇气骑士",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "HOLO RARE · 实景动态闪卡",
        "img": "assets/characters/teenieping/gogoping/renders/render.png",
        "render": "assets/characters/teenieping/gogoping/renders/render.png",
        "scene": "assets/characters/teenieping/gogoping/screenshots/scene.jpg",
        "sceneName": "和谐小镇广场 · Harmony Town",
        "line": "冲呀！勇勇萌可最佩服你遇到难题不退缩的样子！",
        "voiceAudio": "audio/cards/teenieping/tnp_07.mp3",
        "maxVoiceAudio": "audio/cards/teenieping/tnp_07_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fde047 0%, #f59e0b 36%, #ef4444 72%, #fb923c 100%)",
          "accentColor": "#f59e0b",
          "accentGlow": "rgba(245, 158, 11, 0.56)",
          "sceneFilter": "saturate(1.14) contrast(1.05) brightness(1.02)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(254, 226, 226, 0.08) 0%, rgba(239, 68, 68, 0.10) 48%, rgba(76, 16, 20, 0.72) 100%)",
          "holoHue": "badge-gold",
          "charScale": 0.88,
          "charBottomPct": 20,
          "charShadow": "drop-shadow(0 10px 18px rgba(153, 27, 27, 0.46)) drop-shadow(0 0 14px rgba(251, 146, 60, 0.58))",
          "particles": [
            "🔥",
            "⚡",
            "🛡️",
            "✨"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": {
          "uid": "f49ac6af8e944565aabb5d8345572eeb",
          "title": "Gogoping Animate Rig",
          "author": "mux",
          "animationCount": 3,
          "embedUrl": "https://sketchfab.com/models/f49ac6af8e944565aabb5d8345572eeb/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/gogoping-animate-rig-f49ac6af8e944565aabb5d8345572eeb"
        }
      },
      {
        "id": "tnp_08",
        "slug": "chachaping",
        "num": "08",
        "cardNo": "NO. 008/010",
        "name": "希望萌可",
        "enName": "Chachaping",
        "title": "皇家花田浇水灵",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/teenieping/chachaping/renders/render.png",
        "render": "assets/characters/teenieping/chachaping/renders/render.png",
        "scene": "assets/characters/teenieping/chachaping/screenshots/scene.jpg",
        "sceneName": "和谐小镇花房 · Harmony Town Flower Shop",
        "line": "希望萌可为你浇灌快乐小花，笑眯眯答对真棒！",
        "voiceAudio": "audio/cards/teenieping/tnp_08.mp3",
        "maxVoiceAudio": "audio/cards/teenieping/tnp_08_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fef08a 0%, #facc15 36%, #4ade80 70%, #86efac 100%)",
          "accentColor": "#22c55e",
          "accentGlow": "rgba(34, 197, 94, 0.52)",
          "sceneFilter": "saturate(1.14) contrast(1.04) brightness(1.03)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(254, 249, 195, 0.10) 0%, rgba(74, 222, 128, 0.08) 48%, rgba(20, 62, 34, 0.70) 100%)",
          "holoHue": "sunny-meadow",
          "charScale": 0.92,
          "charBottomPct": 19,
          "charShadow": "drop-shadow(0 10px 18px rgba(22, 101, 52, 0.42)) drop-shadow(0 0 14px rgba(250, 204, 21, 0.55))",
          "particles": [
            "🌼",
            "🌱",
            "💧",
            "✨"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": {
          "uid": "39a43fc235f7410aab085daa83add986",
          "title": "Chachaping (Winking - Happy)",
          "author": "mux",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/39a43fc235f7410aab085daa83add986/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/chachaping-winking-happy-39a43fc235f7410aab085daa83add986"
        }
      },
      {
        "id": "tnp_09",
        "slug": "lalaping",
        "num": "09",
        "cardNo": "NO. 009/010",
        "name": "乐乐萌可",
        "enName": "Lalaping",
        "title": "皇家元气歌唱家",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/teenieping/lalaping/renders/render.png",
        "render": "assets/characters/teenieping/lalaping/renders/render.png",
        "scene": "assets/characters/teenieping/lalaping/screenshots/scene.jpg",
        "sceneName": "星光梦幻舞台 · Jewel Star Stage",
        "line": "拉拉拉！乐乐萌可拿起麦克风，为你唱一首胜利之歌！",
        "voiceAudio": "audio/cards/teenieping/tnp_09.mp3",
        "maxVoiceAudio": "audio/cards/teenieping/tnp_09_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #d8b4fe 0%, #a855f7 38%, #ec4899 72%, #f0abfc 100%)",
          "accentColor": "#a855f7",
          "accentGlow": "rgba(168, 85, 247, 0.55)",
          "sceneFilter": "saturate(1.16) contrast(1.05) brightness(1.03)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(243, 232, 255, 0.10) 0%, rgba(168, 85, 247, 0.12) 48%, rgba(59, 13, 86, 0.72) 100%)",
          "holoHue": "amethyst-magic",
          "charScale": 0.88,
          "charBottomPct": 20,
          "charShadow": "drop-shadow(0 10px 18px rgba(88, 28, 135, 0.46)) drop-shadow(0 0 14px rgba(192, 132, 252, 0.58))",
          "particles": [
            "🎵",
            "🎤",
            "💜",
            "✨"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": null
      },
      {
        "id": "tnp_10",
        "slug": "happying",
        "num": "10",
        "cardNo": "NO. 010/010",
        "name": "幸福萌可",
        "enName": "Happying",
        "title": "皇家彩虹幸福星",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/teenieping/happying/renders/render.png",
        "render": "assets/characters/teenieping/happying/renders/render.png",
        "scene": "assets/characters/teenieping/happying/screenshots/scene.jpg",
        "sceneName": "光之梦幻湖 · Lake of Light",
        "line": "幸福魔法降临！幸福萌可说爱思考的孩子最开心！",
        "voiceAudio": "audio/cards/teenieping/tnp_10.mp3",
        "maxVoiceAudio": "audio/cards/teenieping/tnp_10_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #38bdf8 0%, #f472b6 36%, #fde047 70%, #a78bfa 100%)",
          "accentColor": "#38bdf8",
          "accentGlow": "rgba(56, 189, 248, 0.55)",
          "sceneFilter": "saturate(1.16) contrast(1.04) brightness(1.03)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(224, 242, 254, 0.10) 0%, rgba(167, 139, 250, 0.10) 48%, rgba(30, 27, 75, 0.72) 100%)",
          "holoHue": "aurora-ice",
          "charScale": 0.88,
          "charBottomPct": 20,
          "charShadow": "drop-shadow(0 10px 18px rgba(30, 58, 138, 0.44)) drop-shadow(0 0 15px rgba(125, 211, 252, 0.60))",
          "particles": [
            "🌈",
            "⭐",
            "💖",
            "✨"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": {
          "uid": "4785ab6696a640f9bc02a460abfdbeac",
          "title": "Mobile - Catch! Ping AR - Teeniepings - Happying",
          "author": "anjr0132",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/4785ab6696a640f9bc02a460abfdbeac/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/mobile-catch-ping-ar-teeniepings-happying-4785ab6696a640f9bc02a460abfdbeac"
        }
      }
    ]
  },
  {
    "id": "pawpatrol",
    "name": "汪汪队",
    "subtitle": "没有困难的工作",
    "accent": "#EA580C",
    "soft": "rgba(255, 237, 213, 0.9)",
    "glow": "rgba(234, 88, 12, 0.48)",
    "foilGrad": "linear-gradient(145deg, #FB923C 0%, #EA580C 52%, #9A3412 100%)",
    "voiceActor": {
      "name": "冒险湾热血少年声",
      "badge": "🎙️ 汪汪队长声",
      "style": "阳光热血 · 救援队长"
    },
    "cards": [
      {
        "id": "paw_01",
        "slug": "chase",
        "num": "01",
        "cardNo": "NO. 001/010",
        "name": "阿奇",
        "enName": "Chase",
        "title": "超级特工警犬",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "ULTRA RARE · 实景动态闪卡",
        "img": "assets/characters/pawpatrol/chase/renders/render.png",
        "render": "assets/characters/pawpatrol/chase/renders/render.png",
        "scene": "assets/characters/pawpatrol/chase/screenshots/scene.jpg",
        "sceneName": "冒险湾总部瞭望塔 · The Lookout",
        "line": "包在我身上！阿奇随时准备出发救援！",
        "voiceAudio": "audio/cards/pawpatrol/paw_01.mp3",
        "maxVoiceAudio": "audio/cards/pawpatrol/paw_01_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #0b193d 0%, #1d4ed8 32%, #3b82f6 52%, #facc15 68%, #1e40af 86%, #09132e 100%)",
          "accentColor": "#2563eb",
          "accentGlow": "rgba(37, 99, 235, 0.55)",
          "sceneFilter": "saturate(1.14) contrast(1.06) brightness(0.96)",
          "scenePosition": "center 35%",
          "sceneOverlay": "linear-gradient(180deg, rgba(15, 34, 82, 0.28) 0%, rgba(29, 78, 216, 0.08) 38%, rgba(11, 25, 61, 0.42) 72%, rgba(7, 16, 40, 0.88) 100%)",
          "holoHue": "royal-cobalt",
          "charScale": 0.9,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 26px rgba(7, 19, 54, 0.65)) drop-shadow(0 0 18px rgba(59, 130, 246, 0.45))",
          "particles": [
            "🛡️",
            "⚡",
            "✨",
            "⭐"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": {
          "uid": "6c29272daa83410db803fc22ce07f715",
          "title": "Chase Paw Patrol Movie (Animation)",
          "author": "Guilherme Navarro",
          "animationCount": 16,
          "embedUrl": "https://sketchfab.com/models/6c29272daa83410db803fc22ce07f715/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/chase-paw-patrol-movie-animation-6c29272daa83410db803fc22ce07f715"
        }
      },
      {
        "id": "paw_02",
        "slug": "marshall",
        "num": "02",
        "cardNo": "NO. 002/010",
        "name": "毛毛",
        "enName": "Marshall",
        "title": "消防急救达人",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/pawpatrol/marshall/renders/render.png",
        "render": "assets/characters/pawpatrol/marshall/renders/render.png",
        "scene": "assets/characters/pawpatrol/marshall/screenshots/scene.jpg",
        "sceneName": "冒险湾消防救援站 · Fire Rescue Station",
        "line": "我火力全开啦！毛毛为你送上最热情的消防掌声！",
        "voiceAudio": "audio/cards/pawpatrol/paw_02.mp3",
        "maxVoiceAudio": "audio/cards/pawpatrol/paw_02_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #450a0a 0%, #dc2626 32%, #f87171 52%, #fde047 68%, #b91c1c 86%, #2b0606 100%)",
          "accentColor": "#dc2626",
          "accentGlow": "rgba(220, 38, 38, 0.55)",
          "sceneFilter": "saturate(1.12) contrast(1.05) brightness(0.95)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(69, 10, 10, 0.28) 0%, rgba(220, 38, 38, 0.08) 38%, rgba(69, 10, 10, 0.40) 72%, rgba(36, 5, 5, 0.86) 100%)",
          "holoHue": "crimson-blaze",
          "charScale": 0.9,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 24px rgba(69, 10, 10, 0.65)) drop-shadow(0 0 18px rgba(248, 113, 113, 0.45))",
          "particles": [
            "🔥",
            "🚒",
            "✨",
            "⭐"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": {
          "uid": "b35263db7fff491a955a2072868495df",
          "title": "Marshall Paw Patrol Movie",
          "author": "Guilherme Navarro",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/b35263db7fff491a955a2072868495df/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/marshall-paw-patrol-movie-b35263db7fff491a955a2072868495df"
        }
      },
      {
        "id": "paw_03",
        "slug": "skye",
        "num": "03",
        "cardNo": "NO. 003/010",
        "name": "天天",
        "enName": "Skye",
        "title": "粉色云端飞行员",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/pawpatrol/skye/renders/render.png",
        "render": "assets/characters/pawpatrol/skye/renders/render.png",
        "scene": "assets/characters/pawpatrol/skye/screenshots/scene.jpg",
        "sceneName": "冒险湾云端机场 · Adventure Bay Airport",
        "line": "让我们飞上天空吧！天天觉得你答得又轻巧又漂亮！",
        "voiceAudio": "audio/cards/pawpatrol/paw_03.mp3",
        "maxVoiceAudio": "audio/cards/pawpatrol/paw_03_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #500724 0%, #ec4899 32%, #f9a8d4 52%, #fef08a 68%, #db2777 86%, #3b071e 100%)",
          "accentColor": "#ec4899",
          "accentGlow": "rgba(236, 72, 153, 0.55)",
          "sceneFilter": "saturate(1.14) contrast(1.04) brightness(0.98)",
          "scenePosition": "center 35%",
          "sceneOverlay": "linear-gradient(180deg, rgba(80, 7, 36, 0.22) 0%, rgba(236, 72, 153, 0.08) 38%, rgba(80, 7, 36, 0.38) 72%, rgba(45, 6, 28, 0.85) 100%)",
          "holoHue": "sakura-sky",
          "charScale": 0.9,
          "charBottomPct": 20,
          "charShadow": "drop-shadow(0 16px 24px rgba(80, 7, 36, 0.58)) drop-shadow(0 0 18px rgba(244, 114, 182, 0.50))",
          "particles": [
            "🩷",
            "🚁",
            "☁️",
            "✨"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": {
          "uid": "599187130fab4f579481dafba2b05c3a",
          "title": "Skye Paw Patrol Movie",
          "author": "Guilherme Navarro",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/599187130fab4f579481dafba2b05c3a/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/skye-paw-patrol-movie-599187130fab4f579481dafba2b05c3a"
        }
      },
      {
        "id": "paw_04",
        "slug": "rubble",
        "num": "04",
        "cardNo": "NO. 004/010",
        "name": "小砾",
        "enName": "Rubble",
        "title": "工程大力士",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/pawpatrol/rubble/renders/render.png",
        "render": "assets/characters/pawpatrol/rubble/renders/render.png",
        "scene": "assets/characters/pawpatrol/rubble/screenshots/scene.jpg",
        "sceneName": "冒险湾跨海大桥 · Adventure Bay Bridge",
        "line": "小砾已经准备好了！难题通通推平，你真棒！",
        "voiceAudio": "audio/cards/pawpatrol/paw_04.mp3",
        "maxVoiceAudio": "audio/cards/pawpatrol/paw_04_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #422006 0%, #eab308 32%, #fde047 52%, #fb923c 68%, #ca8a04 86%, #2e1504 100%)",
          "accentColor": "#eab308",
          "accentGlow": "rgba(234, 179, 8, 0.55)",
          "sceneFilter": "saturate(1.12) contrast(1.05) brightness(0.96)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(66, 32, 6, 0.24) 0%, rgba(234, 179, 8, 0.08) 38%, rgba(66, 32, 6, 0.40) 72%, rgba(36, 17, 4, 0.86) 100%)",
          "holoHue": "golden-builder",
          "charScale": 0.9,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 24px rgba(66, 32, 6, 0.62)) drop-shadow(0 0 18px rgba(250, 204, 21, 0.48))",
          "particles": [
            "🚧",
            "⚙️",
            "⭐",
            "✨"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": {
          "uid": "73e3994b46c64fa18422168013ed3d3e",
          "title": "Rubble Paw Patrol Movie",
          "author": "Guilherme Navarro",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/73e3994b46c64fa18422168013ed3d3e/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/rubble-paw-patrol-movie-73e3994b46c64fa18422168013ed3d3e"
        }
      },
      {
        "id": "paw_05",
        "slug": "rocky",
        "num": "05",
        "cardNo": "NO. 005/010",
        "name": "灰灰",
        "enName": "Rocky",
        "title": "环保智多星",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/pawpatrol/rocky/renders/render.png",
        "render": "assets/characters/pawpatrol/rocky/renders/render.png",
        "scene": "assets/characters/pawpatrol/rocky/screenshots/scene.jpg",
        "sceneName": "冒险湾市政公园 · Adventure Bay Park",
        "line": "绿色代表出发！灰灰最喜欢你爱动脑筋的样子！",
        "voiceAudio": "audio/cards/pawpatrol/paw_05.mp3",
        "maxVoiceAudio": "audio/cards/pawpatrol/paw_05_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #052e16 0%, #16a34a 32%, #4ade80 52%, #a3e635 68%, #15803d 86%, #031d0e 100%)",
          "accentColor": "#16a34a",
          "accentGlow": "rgba(22, 163, 74, 0.55)",
          "sceneFilter": "saturate(1.12) contrast(1.05) brightness(0.96)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(5, 46, 22, 0.25) 0%, rgba(22, 163, 74, 0.08) 38%, rgba(5, 46, 22, 0.40) 72%, rgba(3, 29, 14, 0.86) 100%)",
          "holoHue": "emerald-eco",
          "charScale": 0.9,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 24px rgba(5, 46, 22, 0.62)) drop-shadow(0 0 18px rgba(74, 222, 128, 0.45))",
          "particles": [
            "♻️",
            "🌿",
            "🔧",
            "✨"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": {
          "uid": "5166be58bc6748a493020cf5df2e6b7d",
          "title": "Rocky Paw Patrol Movie",
          "author": "Guilherme Navarro",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/5166be58bc6748a493020cf5df2e6b7d/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/rocky-paw-patrol-movie-5166be58bc6748a493020cf5df2e6b7d"
        }
      },
      {
        "id": "paw_06",
        "slug": "zuma",
        "num": "06",
        "cardNo": "NO. 006/010",
        "name": "路马",
        "enName": "Zuma",
        "title": "水上冲浪专家",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/pawpatrol/zuma/renders/render.png",
        "render": "assets/characters/pawpatrol/zuma/renders/render.png",
        "scene": "assets/characters/pawpatrol/zuma/screenshots/scene.jpg",
        "sceneName": "冒险湾阳光海滩 · Adventure Beach",
        "line": "让我们潜入水中吧！路马踏着浪花来为你欢呼！",
        "voiceAudio": "audio/cards/pawpatrol/paw_06.mp3",
        "maxVoiceAudio": "audio/cards/pawpatrol/paw_06_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #431407 0%, #ea580c 32%, #fb923c 52%, #38bdf8 68%, #c2410c 86%, #270c04 100%)",
          "accentColor": "#f97316",
          "accentGlow": "rgba(249, 115, 22, 0.55)",
          "sceneFilter": "saturate(1.16) contrast(1.05) brightness(0.96)",
          "scenePosition": "center 48%",
          "sceneOverlay": "linear-gradient(180deg, rgba(12, 74, 110, 0.24) 0%, rgba(249, 115, 22, 0.08) 38%, rgba(67, 20, 7, 0.40) 72%, rgba(28, 12, 6, 0.86) 100%)",
          "holoHue": "sunset-wave",
          "charScale": 0.9,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 24px rgba(67, 20, 7, 0.62)) drop-shadow(0 0 18px rgba(251, 146, 60, 0.48))",
          "particles": [
            "🌊",
            "🏄",
            "💧",
            "✨"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": {
          "uid": "30d9eedbf45d41358b67222b83096ce7",
          "title": "Zuma Paw Patrol Movie",
          "author": "Guilherme Navarro",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/30d9eedbf45d41358b67222b83096ce7/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/zuma-paw-patrol-movie-30d9eedbf45d41358b67222b83096ce7"
        }
      },
      {
        "id": "paw_07",
        "slug": "everest",
        "num": "07",
        "cardNo": "NO. 007/010",
        "name": "珠珠",
        "enName": "Everest",
        "title": "雪山救援英雄",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "ULTRA RARE · 实景动态闪卡",
        "img": "assets/characters/pawpatrol/everest/renders/render.png",
        "render": "assets/characters/pawpatrol/everest/renders/render.png",
        "scene": "assets/characters/pawpatrol/everest/screenshots/scene.jpg",
        "sceneName": "杰克雪山滑雪场 · Jake's Mountain",
        "line": "冰雪或雪地，我随时准备就绪！珠珠为你点大大的赞！",
        "voiceAudio": "audio/cards/pawpatrol/paw_07.mp3",
        "maxVoiceAudio": "audio/cards/pawpatrol/paw_07_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #042f2e 0%, #0d9488 30%, #2dd4bf 50%, #e0f2fe 68%, #0f766e 86%, #022c22 100%)",
          "accentColor": "#14b8a6",
          "accentGlow": "rgba(20, 184, 166, 0.58)",
          "sceneFilter": "saturate(1.12) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(4, 47, 46, 0.26) 0%, rgba(20, 184, 166, 0.08) 38%, rgba(4, 47, 46, 0.42) 72%, rgba(2, 34, 34, 0.88) 100%)",
          "holoHue": "glacier-teal",
          "charScale": 0.9,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 26px rgba(4, 47, 46, 0.65)) drop-shadow(0 0 18px rgba(45, 212, 191, 0.50))",
          "particles": [
            "❄️",
            "⛷️",
            "💎",
            "✨"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": {
          "uid": "4698129fdbd04eb7b5e5a75fdf0becf7",
          "title": "Everest (Paw Patrol) Rig",
          "author": "Guilherme Navarro",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/4698129fdbd04eb7b5e5a75fdf0becf7/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/everest-paw-patrol-rig-4698129fdbd04eb7b5e5a75fdf0becf7"
        }
      },
      {
        "id": "paw_08",
        "slug": "tracker",
        "num": "08",
        "cardNo": "NO. 008/010",
        "name": "小克",
        "enName": "Tracker",
        "title": "丛林顺风耳",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/pawpatrol/tracker/renders/render.png",
        "render": "assets/characters/pawpatrol/tracker/renders/render.png",
        "scene": "assets/characters/pawpatrol/tracker/screenshots/scene.jpg",
        "sceneName": "神秘热带丛林 · The Jungle Oasis",
        "line": "我的大耳朵听见啦，你这道题答得又准又响亮！",
        "voiceAudio": "audio/cards/pawpatrol/paw_08.mp3",
        "maxVoiceAudio": "audio/cards/pawpatrol/paw_08_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #1a2e05 0%, #65a30d 32%, #a3e635 52%, #fbbf24 68%, #4d7c0f 86%, #132104 100%)",
          "accentColor": "#65a30d",
          "accentGlow": "rgba(101, 163, 13, 0.55)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(26, 46, 5, 0.28) 0%, rgba(101, 163, 13, 0.08) 38%, rgba(26, 46, 5, 0.42) 72%, rgba(14, 26, 4, 0.88) 100%)",
          "holoHue": "jungle-olive",
          "charScale": 0.84,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 16px 24px rgba(26, 46, 5, 0.65)) drop-shadow(0 0 18px rgba(163, 230, 53, 0.45))",
          "particles": [
            "🌴",
            "🧭",
            "🍃",
            "✨"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": {
          "uid": "fc0021fcab7a42a6b626df33f5804aa0",
          "title": "Tracker (Paw Patrol)",
          "author": "Guilherme Navarro",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/fc0021fcab7a42a6b626df33f5804aa0/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/tracker-paw-patrol-fc0021fcab7a42a6b626df33f5804aa0"
        }
      },
      {
        "id": "paw_09",
        "slug": "ryder",
        "num": "09",
        "cardNo": "NO. 009/010",
        "name": "莱德队长",
        "enName": "Ryder",
        "title": "汪汪队总指挥",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "ULTRA RARE · 实景动态闪卡",
        "img": "assets/characters/pawpatrol/ryder/renders/render.png",
        "render": "assets/characters/pawpatrol/ryder/renders/render.png",
        "scene": "assets/characters/pawpatrol/ryder/screenshots/scene.jpg",
        "sceneName": "汪汪队总部瞭望塔 · Lookout HQ",
        "line": "没有困难的工作，只有勇敢的狗狗和聪明的你！任务完成！",
        "voiceAudio": "audio/cards/pawpatrol/paw_09.mp3",
        "maxVoiceAudio": "audio/cards/pawpatrol/paw_09_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #1e1b4b 0%, #dc2626 28%, #f8fafc 48%, #2563eb 68%, #facc15 84%, #0f172a 100%)",
          "accentColor": "#ef4444",
          "accentGlow": "rgba(239, 68, 68, 0.56)",
          "sceneFilter": "saturate(1.14) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 35%",
          "sceneOverlay": "linear-gradient(180deg, rgba(15, 23, 42, 0.28) 0%, rgba(37, 99, 235, 0.08) 38%, rgba(15, 23, 42, 0.44) 72%, rgba(10, 15, 32, 0.88) 100%)",
          "holoHue": "commander-tri",
          "charScale": 0.94,
          "charBottomPct": 14,
          "charShadow": "drop-shadow(0 16px 26px rgba(15, 23, 42, 0.68)) drop-shadow(0 0 18px rgba(250, 204, 21, 0.45))",
          "particles": [
            "🐾",
            "🏆",
            "⭐",
            "✨"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": {
          "uid": "58bf3334d150461183e972c79c5d5abe",
          "title": "Ryder (Paw Patrol Movie)",
          "author": "Guilherme Navarro",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/58bf3334d150461183e972c79c5d5abe/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/ryder-paw-patrol-movie-58bf3334d150461183e972c79c5d5abe"
        }
      },
      {
        "id": "paw_10",
        "slug": "liberty",
        "num": "10",
        "cardNo": "NO. 010/010",
        "name": "贝贝",
        "enName": "Liberty",
        "title": "大城市疾风向导",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/pawpatrol/liberty/renders/render.png",
        "render": "assets/characters/pawpatrol/liberty/renders/render.png",
        "scene": "assets/characters/pawpatrol/liberty/screenshots/scene.jpg",
        "sceneName": "冒险城霓虹天际线 · Adventure City",
        "line": "贝贝开着酷炫小摩托赶来啦，这座城市的聪明冠军就是你！",
        "voiceAudio": "audio/cards/pawpatrol/paw_10.mp3",
        "maxVoiceAudio": "audio/cards/pawpatrol/paw_10_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #4a044e 0%, #db2777 32%, #f472b6 52%, #22d3ee 68%, #9333ea 86%, #2e0233 100%)",
          "accentColor": "#db2777",
          "accentGlow": "rgba(219, 39, 119, 0.56)",
          "sceneFilter": "saturate(1.18) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(74, 4, 78, 0.28) 0%, rgba(219, 39, 119, 0.10) 38%, rgba(46, 2, 51, 0.44) 72%, rgba(28, 4, 38, 0.88) 100%)",
          "holoHue": "neon-coral",
          "charScale": 0.86,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 16px 24px rgba(74, 4, 78, 0.65)) drop-shadow(0 0 18px rgba(244, 114, 182, 0.50))",
          "particles": [
            "🛵",
            "🌆",
            "💖",
            "✨"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": {
          "uid": "bd6294c62829424da3cbe403738d546f",
          "title": "Liberty Paw Patrol Movie",
          "author": "Guilherme Navarro",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/bd6294c62829424da3cbe403738d546f/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/liberty-paw-patrol-movie-bd6294c62829424da3cbe403738d546f"
        }
      }
    ]
  },
  {
    "id": "disney",
    "name": "迪士尼角色",
    "subtitle": "冰雪奇缘 · 动物城 · 童话公主",
    "accent": "#6366F1",
    "soft": "rgba(224, 231, 255, 0.9)",
    "glow": "rgba(99, 102, 241, 0.48)",
    "foilGrad": "linear-gradient(145deg, #818CF8 0%, #6366F1 52%, #4338CA 100%)",
    "voiceActor": {
      "name": "星梦童话温润声",
      "badge": "🎙️ 童话星梦声",
      "style": "优雅温润 · 童话公主"
    },
    "cards": [
      {
        "id": "dis_01",
        "slug": "elsa",
        "num": "01",
        "cardNo": "NO. 001/010",
        "name": "艾莎女王",
        "enName": "Elsa",
        "title": "冰雪奇缘魔法女王",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/disney/elsa/renders/render_cutout.png",
        "render": "assets/characters/disney/elsa/renders/render_cutout.png",
        "scene": "assets/characters/disney/elsa/screenshots/scene.jpg",
        "sceneName": "北山冰雪宫殿 · Elsa's Ice Palace",
        "line": "冰雪魔法随心绽放，勇敢做闪耀的自己！",
        "voiceAudio": "audio/cards/disney/dis_01.mp3",
        "maxVoiceAudio": "audio/cards/disney/dis_01_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #e0f2fe 0%, #38bdf8 28%, #818cf8 60%, #bae6fd 82%, #0284c7 100%)",
          "accentColor": "#38bdf8",
          "accentGlow": "rgba(56, 189, 248, 0.58)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 30%",
          "sceneOverlay": "linear-gradient(180deg, rgba(15, 23, 56, 0.14) 0%, rgba(30, 58, 138, 0.08) 42%, rgba(8, 19, 44, 0.78) 100%)",
          "holoHue": "aurora-ice",
          "charScale": 0.94,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 16px 26px rgba(14, 165, 233, 0.45)) drop-shadow(0 0 18px rgba(186, 230, 253, 0.55))",
          "particles": [
            "❄️",
            "✨",
            "💎",
            "⭐"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": {
          "uid": "9ea3f3fcbf7d404d8f2306af6973077d",
          "title": "Elsa (Frozen Adventures)",
          "author": "Guilherme Navarro",
          "animationCount": 20,
          "embedUrl": "https://sketchfab.com/models/9ea3f3fcbf7d404d8f2306af6973077d/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/elsa-frozen-adventures-9ea3f3fcbf7d404d8f2306af6973077d"
        }
      },
      {
        "id": "dis_02",
        "slug": "anna",
        "num": "02",
        "cardNo": "NO. 002/010",
        "name": "安娜公主",
        "enName": "Anna",
        "title": "阿伦戴尔暖心公主",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/disney/anna/renders/render_cutout.png",
        "render": "assets/characters/disney/anna/renders/render_cutout.png",
        "scene": "assets/characters/disney/anna/screenshots/scene.jpg",
        "sceneName": "阿伦戴尔城堡峡湾 · Arendelle Castle",
        "line": "安娜公主给你一个温暖大拥抱！勇敢又善良的你太棒啦！",
        "voiceAudio": "audio/cards/disney/dis_02.mp3",
        "maxVoiceAudio": "audio/cards/disney/dis_02_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fce7f3 0%, #ec4899 28%, #f59e0b 58%, #14b8a6 82%, #9d174d 100%)",
          "accentColor": "#ec4899",
          "accentGlow": "rgba(236, 72, 153, 0.52)",
          "sceneFilter": "saturate(1.22) contrast(1.06) brightness(1.12)",
          "scenePosition": "50% 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(45, 16, 48, 0.08) 0%, rgba(131, 24, 67, 0.04) 48%, rgba(28, 12, 34, 0.66) 100%)",
          "holoHue": "rose-gold",
          "charScale": 0.94,
          "charBottomPct": 14,
          "charShadow": "drop-shadow(0 16px 24px rgba(157, 23, 77, 0.45)) drop-shadow(0 0 16px rgba(251, 207, 232, 0.55))",
          "particles": [
            "🌸",
            "✨",
            "💛",
            "❄️"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": {
          "uid": "9590ef898b364f408da7182cb18a7cd8",
          "title": "KH3 Anna (Frozen)",
          "author": "Guilherme Navarro",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/9590ef898b364f408da7182cb18a7cd8/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/kh3-anna-frozen-9590ef898b364f408da7182cb18a7cd8"
        }
      },
      {
        "id": "dis_03",
        "slug": "olaf",
        "num": "03",
        "cardNo": "NO. 003/010",
        "name": "雪宝",
        "enName": "Olaf",
        "title": "爱拥抱的小雪人",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/disney/olaf/renders/render_cutout.png",
        "render": "assets/characters/disney/olaf/renders/render_cutout.png",
        "scene": "assets/characters/disney/olaf/screenshots/scene.jpg",
        "sceneName": "北山冬日雪林 · North Mountain",
        "line": "你好我是雪宝，我喜欢温暖的抱抱！这道题答得太赞啦！",
        "voiceAudio": "audio/cards/disney/dis_03.mp3",
        "maxVoiceAudio": "audio/cards/disney/dis_03_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #f0f9ff 0%, #7dd3fc 30%, #fde047 62%, #fb923c 84%, #0284c7 100%)",
          "accentColor": "#38bdf8",
          "accentGlow": "rgba(56, 189, 248, 0.52)",
          "sceneFilter": "saturate(1.15) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(12, 32, 64, 0.14) 0%, rgba(14, 116, 144, 0.08) 44%, rgba(10, 24, 52, 0.78) 100%)",
          "holoHue": "frost-sun",
          "charScale": 0.92,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 16px 24px rgba(2, 132, 199, 0.44)) drop-shadow(0 0 18px rgba(224, 242, 254, 0.6))",
          "particles": [
            "❄️",
            "☃️",
            "☀️",
            "✨"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": {
          "uid": "1d59bf02df5044a88780e163fc90f7f8",
          "title": "Olaf (Disney's Frozen)",
          "author": "elvinguhl",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/1d59bf02df5044a88780e163fc90f7f8/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/olaf-disneys-frozen-1d59bf02df5044a88780e163fc90f7f8"
        }
      },
      {
        "id": "dis_04",
        "slug": "judy_hopps",
        "num": "04",
        "cardNo": "NO. 004/010",
        "name": "朱迪警官",
        "enName": "Judy Hopps",
        "title": "疯狂动物城兔警官",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/disney/judy_hopps/renders/render_cutout.png",
        "render": "assets/characters/disney/judy_hopps/renders/render_cutout.png",
        "scene": "assets/characters/disney/judy_hopps/screenshots/scene.jpg",
        "sceneName": "动物城中心广场 · Savanna Central",
        "line": "在这里任何人都能成就任何梦想！朱迪警官向勇敢的你敬礼！",
        "voiceAudio": "audio/cards/disney/dis_04.mp3",
        "maxVoiceAudio": "audio/cards/disney/dis_04_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #dbeafe 0%, #3b82f6 28%, #6366f1 56%, #facc15 82%, #1d4ed8 100%)",
          "accentColor": "#3b82f6",
          "accentGlow": "rgba(59, 130, 246, 0.56)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(0.96)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(15, 23, 56, 0.14) 0%, rgba(29, 78, 216, 0.08) 44%, rgba(10, 20, 48, 0.78) 100%)",
          "holoHue": "zpd-sapphire",
          "charScale": 0.94,
          "charBottomPct": 15,
          "charShadow": "drop-shadow(0 16px 24px rgba(29, 78, 216, 0.45)) drop-shadow(0 0 16px rgba(191, 219, 254, 0.55))",
          "particles": [
            "⭐",
            "🥕",
            "✨",
            "💙"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": {
          "uid": "8655d22f526a44b59db9f48917ab3635",
          "title": "Judy Hopps (Zootopia)",
          "author": "Guilherme Navarro",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/8655d22f526a44b59db9f48917ab3635/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/judy-hopps-zootopia-8655d22f526a44b59db9f48917ab3635"
        }
      },
      {
        "id": "dis_05",
        "slug": "nick_wilde",
        "num": "05",
        "cardNo": "NO. 005/010",
        "name": "尼克狐狸",
        "enName": "Nick Wilde",
        "title": "疯狂动物城机智拍档",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/disney/nick_wilde/renders/render_cutout.png",
        "render": "assets/characters/disney/nick_wilde/renders/render_cutout.png",
        "scene": "assets/characters/disney/nick_wilde/screenshots/scene.jpg",
        "sceneName": "撒哈拉广场阳光街区 · Sahara Square",
        "line": "嘿，小天才！尼克冲你眨眨眼：这题解得比我还机智！",
        "voiceAudio": "audio/cards/disney/dis_05.mp3",
        "maxVoiceAudio": "audio/cards/disney/dis_05_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #ffedd5 0%, #f97316 28%, #10b981 60%, #fbbf24 82%, #c2410c 100%)",
          "accentColor": "#f97316",
          "accentGlow": "rgba(249, 115, 22, 0.52)",
          "sceneFilter": "saturate(1.18) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(56, 24, 12, 0.14) 0%, rgba(194, 65, 12, 0.08) 44%, rgba(36, 16, 10, 0.78) 100%)",
          "holoHue": "sunset-emerald",
          "charScale": 0.94,
          "charBottomPct": 15,
          "charShadow": "drop-shadow(0 16px 24px rgba(194, 65, 12, 0.45)) drop-shadow(0 0 16px rgba(254, 215, 170, 0.55))",
          "particles": [
            "🦊",
            "🌴",
            "✨",
            "⭐"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": {
          "uid": "7ba78d917c67474eb863e54e04aeffcc",
          "title": "Nick Wilde (Zootopia)",
          "author": "Guilherme Navarro",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/7ba78d917c67474eb863e54e04aeffcc/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/nick-wilde-zootopia-7ba78d917c67474eb863e54e04aeffcc"
        }
      },
      {
        "id": "dis_06",
        "slug": "snow_white",
        "num": "06",
        "cardNo": "NO. 006/010",
        "name": "白雪公主",
        "enName": "Snow White",
        "title": "森林红苹果公主",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "HOLO RARE · 实景动态闪卡",
        "img": "assets/characters/disney/snow_white/renders/render_cutout.png",
        "render": "assets/characters/disney/snow_white/renders/render_cutout.png",
        "scene": "assets/characters/disney/snow_white/screenshots/scene.jpg",
        "sceneName": "七个小矮人森林木屋 · Dwarfs' Cottage",
        "line": "白雪公主和森林小鸟一起唱歌祝贺你答对啦！",
        "voiceAudio": "audio/cards/disney/dis_06.mp3",
        "maxVoiceAudio": "audio/cards/disney/dis_06_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fef08a 0%, #ef4444 30%, #2563eb 62%, #fde047 84%, #b91c1c 100%)",
          "accentColor": "#ef4444",
          "accentGlow": "rgba(239, 68, 68, 0.50)",
          "sceneFilter": "saturate(1.20) contrast(1.06) brightness(1.16)",
          "scenePosition": "50% 52%",
          "sceneOverlay": "linear-gradient(180deg, rgba(32, 24, 14, 0.06) 0%, rgba(127, 29, 29, 0.03) 48%, rgba(28, 16, 12, 0.64) 100%)",
          "holoHue": "fairy-crimson",
          "charScale": 0.92,
          "charBottomPct": 15,
          "charShadow": "drop-shadow(0 16px 24px rgba(185, 28, 28, 0.44)) drop-shadow(0 0 16px rgba(254, 240, 138, 0.55))",
          "particles": [
            "🍎",
            "🐦",
            "🌼",
            "✨"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": null
      },
      {
        "id": "dis_07",
        "slug": "cinderella",
        "num": "07",
        "cardNo": "NO. 007/010",
        "name": "灰姑娘",
        "enName": "Cinderella",
        "title": "水晶鞋星梦公主",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/disney/cinderella/renders/render_cutout.png",
        "render": "assets/characters/disney/cinderella/renders/render_cutout.png",
        "scene": "assets/characters/disney/cinderella/screenshots/scene.jpg",
        "sceneName": "童话皇家城堡 · The King's Castle",
        "line": "只要心怀梦想，魔法就会发生！灰姑娘为你点亮水晶星光！",
        "voiceAudio": "audio/cards/disney/dis_07.mp3",
        "maxVoiceAudio": "audio/cards/disney/dis_07_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #f0f9ff 0%, #93c5fd 28%, #c4b5fd 58%, #e0f2fe 82%, #2563eb 100%)",
          "accentColor": "#60a5fa",
          "accentGlow": "rgba(96, 165, 250, 0.58)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 38%",
          "sceneOverlay": "linear-gradient(180deg, rgba(15, 23, 56, 0.14) 0%, rgba(37, 99, 235, 0.08) 44%, rgba(12, 22, 54, 0.78) 100%)",
          "holoHue": "crystal-starlight",
          "charScale": 0.93,
          "charBottomPct": 15,
          "charShadow": "drop-shadow(0 16px 26px rgba(37, 99, 235, 0.45)) drop-shadow(0 0 18px rgba(224, 242, 254, 0.60))",
          "particles": [
            "💎",
            "✨",
            "🌟",
            "👑"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": null
      },
      {
        "id": "dis_08",
        "slug": "ariel",
        "num": "08",
        "cardNo": "NO. 008/010",
        "name": "爱丽儿公主",
        "enName": "Ariel",
        "title": "小美人鱼歌唱家",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "HOLO RARE · 实景动态闪卡",
        "img": "assets/characters/disney/ariel/renders/render_cutout.png",
        "render": "assets/characters/disney/ariel/renders/render_cutout.png",
        "scene": "assets/characters/disney/ariel/screenshots/scene.jpg",
        "sceneName": "亚特兰蒂卡海底王宫 · Atlantica Palace",
        "line": "爱丽儿公主唱起海洋之歌，夸你像珍珠一样闪亮！",
        "voiceAudio": "audio/cards/disney/dis_08.mp3",
        "maxVoiceAudio": "audio/cards/disney/dis_08_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #ccfbf1 0%, #14b8a6 28%, #38bdf8 58%, #f43f5e 84%, #0f766e 100%)",
          "accentColor": "#14b8a6",
          "accentGlow": "rgba(20, 184, 166, 0.54)",
          "sceneFilter": "saturate(1.24) contrast(1.08) brightness(1.16)",
          "scenePosition": "52% 48%",
          "sceneOverlay": "linear-gradient(180deg, rgba(8, 47, 73, 0.08) 0%, rgba(15, 118, 110, 0.04) 48%, rgba(6, 36, 52, 0.66) 100%)",
          "holoHue": "ocean-pearl",
          "charScale": 0.92,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 16px 24px rgba(15, 118, 110, 0.46)) drop-shadow(0 0 16px rgba(153, 246, 228, 0.58))",
          "particles": [
            "🫧",
            "🐚",
            "🌊",
            "✨"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": null
      },
      {
        "id": "dis_09",
        "slug": "belle",
        "num": "09",
        "cardNo": "NO. 009/010",
        "name": "贝儿公主",
        "enName": "Belle",
        "title": "玫瑰书香公主",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/disney/belle/renders/render_cutout.png",
        "render": "assets/characters/disney/belle/renders/render_cutout.png",
        "scene": "assets/characters/disney/belle/screenshots/scene.jpg",
        "sceneName": "野兽城堡金色舞厅 · The Grand Ballroom",
        "line": "爱读书爱思考最美啦！贝儿公主把魔法玫瑰送给你！",
        "voiceAudio": "audio/cards/disney/dis_09.mp3",
        "maxVoiceAudio": "audio/cards/disney/dis_09_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fef9c3 0%, #f59e0b 28%, #f43f5e 60%, #fde047 84%, #b45309 100%)",
          "accentColor": "#f59e0b",
          "accentGlow": "rgba(245, 158, 11, 0.55)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(48, 28, 10, 0.14) 0%, rgba(180, 83, 9, 0.08) 44%, rgba(36, 18, 8, 0.78) 100%)",
          "holoHue": "golden-rose",
          "charScale": 0.93,
          "charBottomPct": 15,
          "charShadow": "drop-shadow(0 16px 24px rgba(180, 83, 9, 0.46)) drop-shadow(0 0 16px rgba(254, 240, 138, 0.58))",
          "particles": [
            "🌹",
            "✨",
            "📖",
            "💛"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": null
      },
      {
        "id": "dis_10",
        "slug": "rapunzel",
        "num": "10",
        "cardNo": "NO. 010/010",
        "name": "乐佩公主",
        "enName": "Rapunzel",
        "title": "长发天灯梦想家",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/disney/rapunzel/renders/render_cutout.png",
        "render": "assets/characters/disney/rapunzel/renders/render_cutout.png",
        "scene": "assets/characters/disney/rapunzel/screenshots/scene.jpg",
        "sceneName": "科罗纳王国天灯夜空 · Corona Lanterns",
        "line": "满天金色天灯为你升起！乐佩公主夸你充满好奇心！",
        "voiceAudio": "audio/cards/disney/dis_10.mp3",
        "maxVoiceAudio": "audio/cards/disney/dis_10_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #f3e8ff 0%, #a855f7 28%, #facc15 60%, #f472b6 84%, #6d28d9 100%)",
          "accentColor": "#a855f7",
          "accentGlow": "rgba(168, 85, 247, 0.55)",
          "sceneFilter": "saturate(1.26) contrast(1.08) brightness(1.20)",
          "scenePosition": "36% 58%",
          "sceneOverlay": "linear-gradient(180deg, rgba(28, 14, 52, 0.08) 0%, rgba(109, 40, 217, 0.04) 48%, rgba(22, 10, 42, 0.66) 100%)",
          "holoHue": "lantern-violet",
          "charScale": 0.94,
          "charBottomPct": 15,
          "charShadow": "drop-shadow(0 16px 26px rgba(109, 40, 217, 0.46)) drop-shadow(0 0 18px rgba(254, 240, 138, 0.58))",
          "particles": [
            "🏮",
            "✨",
            "🌸",
            "🌟"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": null
      }
    ]
  },
  {
    "id": "sanrio",
    "name": "三丽鸥角色",
    "subtitle": "软萌云朵治愈家族",
    "accent": "#0EA5E9",
    "soft": "rgba(224, 242, 254, 0.9)",
    "glow": "rgba(14, 165, 233, 0.48)",
    "foilGrad": "linear-gradient(145deg, #38BDF8 0%, #0EA5E9 52%, #0369A1 100%)",
    "voiceActor": {
      "name": "云朵软萌治愈声",
      "badge": "🎙️ 云朵治愈声",
      "style": "软糯甜萌 · 治愈家族"
    },
    "cards": [
      {
        "id": "san_01",
        "slug": "cinnamoroll",
        "num": "01",
        "cardNo": "NO. 001/010",
        "name": "玉桂狗",
        "enName": "Cinnamoroll",
        "title": "云端飞翔大耳汪",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/sanrio/cinnamoroll/renders/render.png",
        "render": "assets/characters/sanrio/cinnamoroll/renders/render.png",
        "scene": "assets/characters/sanrio/cinnamoroll/screenshots/scene.jpg",
        "sceneName": "云端茶杯城堡王国 · Cinnamoroll's Cloud Kingdom",
        "line": "乘着软绵绵的云朵，飘向甜甜的桂皮卷小店！",
        "voiceAudio": "audio/cards/sanrio/san_01.mp3",
        "maxVoiceAudio": "audio/cards/sanrio/san_01_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #bae6fd 0%, #38bdf8 34%, #c4b5fd 68%, #f9a8d4 100%)",
          "accentColor": "#38bdf8",
          "accentGlow": "rgba(125, 211, 252, 0.55)",
          "sceneFilter": "saturate(1.08) brightness(1.03) contrast(1.04)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(186, 230, 253, 0.14) 0%, rgba(56, 189, 248, 0.08) 46%, rgba(30, 58, 138, 0.42) 82%, rgba(15, 23, 42, 0.70) 100%)",
          "holoHue": "pastel-sky",
          "charScale": 0.92,
          "charBottomPct": 22,
          "charShadow": "drop-shadow(0 12px 20px rgba(30, 64, 175, 0.36)) drop-shadow(0 0 16px rgba(125, 211, 252, 0.65))",
          "particles": [
            "☁️",
            "✨",
            "🫧",
            "⭐"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": {
          "uid": "b688fe0758d7477eade4bcafc61d0eb7",
          "title": "Cinnamoroll",
          "author": "jiayingc",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/b688fe0758d7477eade4bcafc61d0eb7/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.32",
          "modelUrl": "https://sketchfab.com/3d-models/cinnamoroll-b688fe0758d7477eade4bcafc61d0eb7"
        }
      },
      {
        "id": "san_02",
        "slug": "kuromi",
        "num": "02",
        "cardNo": "NO. 002/010",
        "name": "库洛米",
        "enName": "Kuromi",
        "title": "酷甜小恶魔帽",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "HOLO RARE · 实景动态闪卡",
        "img": "assets/characters/sanrio/kuromi/renders/render.png",
        "render": "assets/characters/sanrio/kuromi/renders/render.png",
        "scene": "assets/characters/sanrio/kuromi/screenshots/scene.jpg",
        "sceneName": "月夜星光城堡 · Moonlit Starry Castle",
        "line": "哼哼，库洛米宣布这道题你答得超酷，给你一张闪卡！",
        "voiceAudio": "audio/cards/sanrio/san_02.mp3",
        "maxVoiceAudio": "audio/cards/sanrio/san_02_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #2e1065 0%, #9333ea 35%, #f472b6 68%, #1e1b4b 100%)",
          "accentColor": "#a855f7",
          "accentGlow": "rgba(168, 85, 247, 0.56)",
          "sceneFilter": "saturate(1.15) brightness(1.04) contrast(1.05)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(88, 28, 135, 0.14) 0%, rgba(168, 85, 247, 0.08) 46%, rgba(46, 16, 101, 0.45) 82%, rgba(15, 23, 42, 0.78) 100%)",
          "holoHue": "amethyst-punk",
          "charScale": 0.9,
          "charBottomPct": 19,
          "charShadow": "drop-shadow(0 12px 20px rgba(46, 16, 101, 0.55)) drop-shadow(0 0 16px rgba(244, 114, 182, 0.55))",
          "particles": [
            "🖤",
            "✨",
            "🎀",
            "⭐"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": {
          "uid": "a9a4883cbc2a40e89722001aa6288ba8",
          "title": "Kuromi",
          "author": "jiayingc",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/a9a4883cbc2a40e89722001aa6288ba8/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.3",
          "modelUrl": "https://sketchfab.com/3d-models/kuromi-a9a4883cbc2a40e89722001aa6288ba8"
        }
      },
      {
        "id": "san_03",
        "slug": "my_melody",
        "num": "03",
        "cardNo": "NO. 003/010",
        "name": "美乐蒂",
        "enName": "My Melody",
        "title": "粉帽温柔小兔",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "HOLO RARE · 实景动态闪卡",
        "img": "assets/characters/sanrio/my_melody/renders/render.png",
        "render": "assets/characters/sanrio/my_melody/renders/render.png",
        "scene": "assets/characters/sanrio/my_melody/screenshots/scene.jpg",
        "sceneName": "草莓花林甜品屋 · Strawberry Blossom Cottage",
        "line": "美乐蒂为你折了一朵粉色小花，慢慢想就能答对哦！",
        "voiceAudio": "audio/cards/sanrio/san_03.mp3",
        "maxVoiceAudio": "audio/cards/sanrio/san_03_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fbcfe8 0%, #f472b6 34%, #fda4af 68%, #fef08a 100%)",
          "accentColor": "#f472b6",
          "accentGlow": "rgba(244, 114, 182, 0.54)",
          "sceneFilter": "saturate(1.12) brightness(1.04) contrast(1.03)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(251, 207, 232, 0.14) 0%, rgba(244, 114, 182, 0.08) 46%, rgba(131, 24, 67, 0.38) 82%, rgba(56, 12, 34, 0.68) 100%)",
          "holoHue": "sakura-rose",
          "charScale": 0.9,
          "charBottomPct": 20,
          "charShadow": "drop-shadow(0 12px 18px rgba(157, 23, 77, 0.38)) drop-shadow(0 0 16px rgba(251, 207, 232, 0.70))",
          "particles": [
            "🌸",
            "💗",
            "✨",
            "🎀"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": {
          "uid": "5da54a9f55e4460990585b37050a5624",
          "title": "Sanrio My Melody 3D Model 🌼",
          "author": "YukiTori",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/5da54a9f55e4460990585b37050a5624/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.3",
          "modelUrl": "https://sketchfab.com/3d-models/sanrio-my-melody-3d-model-5da54a9f55e4460990585b37050a5624"
        }
      },
      {
        "id": "san_04",
        "slug": "hello_kitty",
        "num": "04",
        "cardNo": "NO. 004/010",
        "name": "凯蒂猫",
        "enName": "Hello Kitty",
        "title": "红蝴蝶结萌友",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "SPARKLE RARE · 实景动态闪卡",
        "img": "assets/characters/sanrio/hello_kitty/renders/render.png",
        "render": "assets/characters/sanrio/hello_kitty/renders/render.png",
        "scene": "assets/characters/sanrio/hello_kitty/screenshots/scene.jpg",
        "sceneName": "凯蒂红蝴蝶结小屋 · Hello Kitty's Bow Cottage",
        "line": "凯蒂猫摇摇蝴蝶结，祝贺你又收获一颗智慧星星！",
        "voiceAudio": "audio/cards/sanrio/san_04.mp3",
        "maxVoiceAudio": "audio/cards/sanrio/san_04_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fecaca 0%, #ef4444 35%, #f472b6 70%, #fde047 100%)",
          "accentColor": "#ef4444",
          "accentGlow": "rgba(239, 68, 68, 0.50)",
          "sceneFilter": "saturate(1.10) brightness(1.03) contrast(1.04)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(254, 226, 226, 0.12) 0%, rgba(239, 68, 68, 0.06) 46%, rgba(127, 29, 29, 0.36) 82%, rgba(24, 24, 38, 0.68) 100%)",
          "holoHue": "ribbon-ruby",
          "charScale": 0.88,
          "charBottomPct": 19,
          "charShadow": "drop-shadow(0 12px 18px rgba(153, 27, 27, 0.38)) drop-shadow(0 0 14px rgba(252, 165, 165, 0.58))",
          "particles": [
            "🎀",
            "🍎",
            "✨",
            "⭐"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": {
          "uid": "206076bf9fc14bdc914a6560953ae3ec",
          "title": "Hello Kitty sanrio new version (3D Rigged)",
          "author": "RIK Cyprus 12",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/206076bf9fc14bdc914a6560953ae3ec/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.3",
          "modelUrl": "https://sketchfab.com/3d-models/hello-kitty-sanrio-new-version-3d-rigged-206076bf9fc14bdc914a6560953ae3ec"
        }
      },
      {
        "id": "san_05",
        "slug": "pompompurin",
        "num": "05",
        "cardNo": "NO. 005/010",
        "name": "布丁狗",
        "enName": "Pompompurin",
        "title": "焦糖贝雷帽萌犬",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "SPARKLE RARE · 实景动态闪卡",
        "img": "assets/characters/sanrio/pompompurin/renders/render.png",
        "render": "assets/characters/sanrio/pompompurin/renders/render.png",
        "scene": "assets/characters/sanrio/pompompurin/screenshots/scene.jpg",
        "sceneName": "甜点云朵王国 · Sweet Cupcake Kingdom",
        "line": "布丁狗摇着小尾巴为你开心，软萌又聪明的你最棒！",
        "voiceAudio": "audio/cards/sanrio/san_05.mp3",
        "maxVoiceAudio": "audio/cards/sanrio/san_05_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fef08a 0%, #facc15 36%, #d97706 72%, #fde68a 100%)",
          "accentColor": "#eab308",
          "accentGlow": "rgba(250, 204, 21, 0.54)",
          "sceneFilter": "saturate(1.10) brightness(1.02) contrast(1.04)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(254, 249, 195, 0.14) 0%, rgba(250, 204, 21, 0.08) 46%, rgba(120, 53, 15, 0.40) 82%, rgba(45, 24, 10, 0.72) 100%)",
          "holoHue": "caramel-gold",
          "charScale": 0.9,
          "charBottomPct": 19,
          "charShadow": "drop-shadow(0 12px 18px rgba(146, 64, 14, 0.40)) drop-shadow(0 0 16px rgba(253, 224, 71, 0.62))",
          "particles": [
            "🍮",
            "✨",
            "💛",
            "⭐"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": {
          "uid": "7bcb3db40d2b47ffb135509fa5b395de",
          "title": "Pom Pom Purin 3",
          "author": "MarisolPerez",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/7bcb3db40d2b47ffb135509fa5b395de/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.3",
          "modelUrl": "https://sketchfab.com/3d-models/pom-pom-purin-3-7bcb3db40d2b47ffb135509fa5b395de"
        }
      },
      {
        "id": "san_06",
        "slug": "pochacco",
        "num": "06",
        "cardNo": "NO. 006/010",
        "name": "帕恰狗",
        "enName": "Pochacco",
        "title": "元气运动白萌犬",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/sanrio/pochacco/renders/render.png",
        "render": "assets/characters/sanrio/pochacco/renders/render.png",
        "scene": "assets/characters/sanrio/pochacco/screenshots/scene.jpg",
        "sceneName": "樱桃镇阳光绿坡 · Cherry Town Sunny Hill",
        "line": "帕恰狗颠起小足球为你欢呼！你今天解题又快又稳！",
        "voiceAudio": "audio/cards/sanrio/san_06.mp3",
        "maxVoiceAudio": "audio/cards/sanrio/san_06_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #bbf7d0 0%, #22c55e 34%, #38bdf8 68%, #f87171 100%)",
          "accentColor": "#22c55e",
          "accentGlow": "rgba(34, 197, 94, 0.54)",
          "sceneFilter": "saturate(1.12) brightness(1.03) contrast(1.04)",
          "scenePosition": "center 44%",
          "sceneOverlay": "linear-gradient(180deg, rgba(186, 230, 253, 0.14) 0%, rgba(34, 197, 94, 0.06) 46%, rgba(20, 83, 45, 0.40) 82%, rgba(15, 23, 42, 0.72) 100%)",
          "holoHue": "sunny-sprint",
          "charScale": 0.9,
          "charBottomPct": 19,
          "charShadow": "drop-shadow(0 12px 20px rgba(21, 128, 61, 0.40)) drop-shadow(0 0 16px rgba(134, 239, 172, 0.62))",
          "particles": [
            "⚽",
            "✨",
            "🍀",
            "⭐"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": {
          "uid": "4739a4130ed742bfa9884f35db553d2f",
          "title": "Pochacco (Sanrio) 3D",
          "author": "kyriacougiorgos21",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/4739a4130ed742bfa9884f35db553d2f/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.3",
          "modelUrl": "https://sketchfab.com/3d-models/pochacco-sanrio-3d-4739a4130ed742bfa9884f35db553d2f"
        }
      },
      {
        "id": "san_07",
        "slug": "little_twin_stars",
        "num": "07",
        "cardNo": "NO. 007/010",
        "name": "双子星",
        "enName": "Little Twin Stars",
        "title": "弯月云端星兄妹",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/sanrio/little_twin_stars/renders/render.png",
        "render": "assets/characters/sanrio/little_twin_stars/renders/render.png",
        "scene": "assets/characters/sanrio/little_twin_stars/screenshots/scene.jpg",
        "sceneName": "云端星光童话城堡 · Starry Cloud Castle",
        "line": "双子星挥动星光魔杖，把夜空最亮的智慧星送给你！",
        "voiceAudio": "audio/cards/sanrio/san_07.mp3",
        "maxVoiceAudio": "audio/cards/sanrio/san_07_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fbcfe8 0%, #93c5fd 35%, #c4b5fd 68%, #fef08a 100%)",
          "accentColor": "#93c5fd",
          "accentGlow": "rgba(196, 181, 253, 0.58)",
          "sceneFilter": "saturate(1.12) brightness(1.04) contrast(1.04)",
          "scenePosition": "center 35%",
          "sceneOverlay": "linear-gradient(180deg, rgba(196, 181, 253, 0.14) 0%, rgba(147, 197, 253, 0.08) 46%, rgba(67, 56, 202, 0.38) 82%, rgba(30, 27, 75, 0.70) 100%)",
          "holoHue": "twinkle-pastel",
          "charScale": 0.94,
          "charBottomPct": 28,
          "charShadow": "drop-shadow(0 12px 20px rgba(67, 56, 202, 0.36)) drop-shadow(0 0 18px rgba(254, 240, 138, 0.72))",
          "particles": [
            "🌙",
            "⭐",
            "✨",
            "💫"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": null
      },
      {
        "id": "san_08",
        "slug": "keroppi",
        "num": "08",
        "cardNo": "NO. 008/010",
        "name": "大眼蛙",
        "enName": "Keroppi",
        "title": "荷叶欢唱小青蛙",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "HOLO RARE · 实景动态闪卡",
        "img": "assets/characters/sanrio/keroppi/renders/render.png",
        "render": "assets/characters/sanrio/keroppi/renders/render.png",
        "scene": "assets/characters/sanrio/keroppi/screenshots/scene.jpg",
        "sceneName": "翠绿湖畔花林 · Emerald Lakeside Meadow",
        "line": "呱呱！大眼蛙在荷叶上跳起胜利舞，夸你真机灵！",
        "voiceAudio": "audio/cards/sanrio/san_08.mp3",
        "maxVoiceAudio": "audio/cards/sanrio/san_08_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #bef264 0%, #22c55e 36%, #14b8a6 70%, #fef08a 100%)",
          "accentColor": "#22c55e",
          "accentGlow": "rgba(74, 222, 128, 0.54)",
          "sceneFilter": "saturate(1.16) brightness(1.04) contrast(1.04)",
          "scenePosition": "center 48%",
          "sceneOverlay": "linear-gradient(180deg, rgba(187, 247, 208, 0.12) 0%, rgba(34, 197, 94, 0.08) 46%, rgba(20, 83, 45, 0.42) 82%, rgba(15, 36, 26, 0.72) 100%)",
          "holoHue": "lily-emerald",
          "charScale": 0.88,
          "charBottomPct": 19,
          "charShadow": "drop-shadow(0 12px 18px rgba(20, 83, 45, 0.42)) drop-shadow(0 0 16px rgba(134, 239, 172, 0.60))",
          "particles": [
            "🐸",
            "🌿",
            "✨",
            "🎵"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": null
      },
      {
        "id": "san_09",
        "slug": "badtz_maru",
        "num": "09",
        "cardNo": "NO. 009/010",
        "name": "酷企鹅",
        "enName": "Badtz-Maru",
        "title": "星糖耍酷小企鹅",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/sanrio/badtz_maru/renders/render.png",
        "render": "assets/characters/sanrio/badtz_maru/renders/render.png",
        "scene": "assets/characters/sanrio/badtz_maru/screenshots/scene.jpg",
        "sceneName": "星夜恐龙广场 · Starry Night Dino Plaza",
        "line": "酷企鹅抱起胳膊点点头：不错嘛，这题答得相当帅气！",
        "voiceAudio": "audio/cards/sanrio/san_09.mp3",
        "maxVoiceAudio": "audio/cards/sanrio/san_09_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #1e293b 0%, #3b82f6 34%, #facc15 68%, #0f172a 100%)",
          "accentColor": "#facc15",
          "accentGlow": "rgba(250, 204, 21, 0.52)",
          "sceneFilter": "saturate(1.12) brightness(1.04) contrast(1.05)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(15, 23, 42, 0.16) 0%, rgba(30, 58, 138, 0.08) 46%, rgba(15, 23, 42, 0.48) 82%, rgba(2, 6, 23, 0.80) 100%)",
          "holoHue": "midnight-volt",
          "charScale": 0.9,
          "charBottomPct": 19,
          "charShadow": "drop-shadow(0 14px 22px rgba(2, 6, 23, 0.65)) drop-shadow(0 0 16px rgba(250, 204, 21, 0.52))",
          "particles": [
            "⚡",
            "⭐",
            "✨",
            "😎"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": null
      },
      {
        "id": "san_10",
        "slug": "hangyodon",
        "num": "10",
        "cardNo": "NO. 010/010",
        "name": "汉顿",
        "enName": "Hangyodon",
        "title": "珊瑚泡泡好伙伴",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/sanrio/hangyodon/renders/render.png",
        "render": "assets/characters/sanrio/hangyodon/renders/render.png",
        "scene": "assets/characters/sanrio/hangyodon/screenshots/scene.jpg",
        "sceneName": "珊瑚海滨棕榈屋 · Coral Seaside Villa",
        "line": "汉顿和头顶小章鱼一起冒泡祝贺你，越学越厉害啦！",
        "voiceAudio": "audio/cards/sanrio/san_10.mp3",
        "maxVoiceAudio": "audio/cards/sanrio/san_10_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #67e8f9 0%, #06b6d4 36%, #fb7185 70%, #0ea5e9 100%)",
          "accentColor": "#06b6d4",
          "accentGlow": "rgba(6, 182, 212, 0.56)",
          "sceneFilter": "saturate(1.14) brightness(1.03) contrast(1.04)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(103, 232, 249, 0.14) 0%, rgba(6, 182, 212, 0.08) 46%, rgba(14, 116, 144, 0.42) 82%, rgba(8, 47, 73, 0.74) 100%)",
          "holoHue": "coral-aqua",
          "charScale": 0.94,
          "charBottomPct": 28,
          "charShadow": "drop-shadow(0 12px 20px rgba(8, 51, 68, 0.46)) drop-shadow(0 0 16px rgba(103, 232, 249, 0.65))",
          "particles": [
            "🫧",
            "🐙",
            "✨",
            "🌊"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": null
      }
    ]
  },
  {
    "id": "mylittlepony",
    "name": "小马宝莉",
    "subtitle": "友谊就是魔法",
    "accent": "#A855F7",
    "soft": "rgba(243, 232, 255, 0.9)",
    "glow": "rgba(168, 85, 247, 0.48)",
    "foilGrad": "linear-gradient(145deg, #C084FC 0%, #9333EA 52%, #581C87 100%)",
    "voiceActor": {
      "name": "友谊彩虹灵动声",
      "badge": "🎙️ 彩虹魔法声",
      "style": "清亮灵动 · 友谊魔法"
    },
    "cards": [
      {
        "id": "mlp_01",
        "slug": "twilight_sparkle",
        "num": "01",
        "cardNo": "NO. 001/010",
        "name": "紫悦",
        "enName": "Twilight Sparkle",
        "title": "友谊魔法公主马",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/mylittlepony/twilight_sparkle/renders/render_cutout.png",
        "render": "assets/characters/mylittlepony/twilight_sparkle/renders/render_cutout.png",
        "scene": "assets/characters/mylittlepony/twilight_sparkle/screenshots/scene.jpg",
        "sceneName": "小马谷 · 友谊城堡",
        "line": "友谊就是最强大的魔法，一起去探索知识吧！",
        "voiceAudio": "audio/cards/mylittlepony/mlp_01.mp3",
        "maxVoiceAudio": "audio/cards/mylittlepony/mlp_01_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #2e1065 0%, #7c3aed 34%, #ec4899 68%, #c084fc 100%)",
          "accentColor": "#a855f7",
          "accentGlow": "rgba(168, 85, 247, 0.56)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(46, 16, 101, 0.22) 0%, rgba(124, 58, 237, 0.08) 42%, rgba(30, 11, 66, 0.72) 100%)",
          "holoHue": "amethyst-magic",
          "charScale": 0.9,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 14px 24px rgba(46, 16, 101, 0.52)) drop-shadow(0 0 18px rgba(168, 85, 247, 0.45))",
          "particles": [
            "✦",
            "✨",
            "💜",
            "⭐"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": {
          "uid": "5f56454bf21446939962cb5a3de55fc5",
          "title": "Twilight Sparkle",
          "author": "royalroyaltymodel112",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/5f56454bf21446939962cb5a3de55fc5/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.30",
          "modelUrl": "https://sketchfab.com/3d-models/twilight-sparkle-5f56454bf21446939962cb5a3de55fc5"
        }
      },
      {
        "id": "mlp_02",
        "slug": "pinkie_pie",
        "num": "02",
        "cardNo": "NO. 002/010",
        "name": "碧琪",
        "enName": "Pinkie Pie",
        "title": "派对气球开心果",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "ULTRA RARE · 实景动态闪卡",
        "img": "assets/characters/mylittlepony/pinkie_pie/renders/render_cutout.png",
        "render": "assets/characters/mylittlepony/pinkie_pie/renders/render_cutout.png",
        "scene": "assets/characters/mylittlepony/pinkie_pie/screenshots/scene.jpg",
        "sceneName": "小马谷 · 方糖角落甜品屋",
        "line": "砰砰彩带飞起来！碧琪要为你举办一场答对庆祝派对！",
        "voiceAudio": "audio/cards/mylittlepony/mlp_02.mp3",
        "maxVoiceAudio": "audio/cards/mylittlepony/mlp_02_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #be185d 0%, #f472b6 36%, #fde047 70%, #38bdf8 100%)",
          "accentColor": "#ec4899",
          "accentGlow": "rgba(236, 72, 153, 0.54)",
          "sceneFilter": "saturate(1.14) contrast(1.04) brightness(0.98)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(190, 24, 93, 0.16) 0%, rgba(244, 114, 182, 0.08) 44%, rgba(76, 5, 45, 0.72) 100%)",
          "holoHue": "pink-prism",
          "charScale": 0.88,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 14px 22px rgba(131, 24, 67, 0.48)) drop-shadow(0 0 16px rgba(244, 114, 182, 0.50))",
          "particles": [
            "🎈",
            "🎉",
            "🧁",
            "✨"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": {
          "uid": "04c68b7f14ca4ff0b6b3688c14ba52a0",
          "title": "Pinkie Pie",
          "author": "royalroyaltymodel112",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/04c68b7f14ca4ff0b6b3688c14ba52a0/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.30",
          "modelUrl": "https://sketchfab.com/3d-models/pinkie-pie-04c68b7f14ca4ff0b6b3688c14ba52a0"
        }
      },
      {
        "id": "mlp_03",
        "slug": "rainbow_dash",
        "num": "03",
        "cardNo": "NO. 003/010",
        "name": "云宝",
        "enName": "Rainbow Dash",
        "title": "彩虹音爆飞马",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/mylittlepony/rainbow_dash/renders/render_cutout.png",
        "render": "assets/characters/mylittlepony/rainbow_dash/renders/render_cutout.png",
        "scene": "assets/characters/mylittlepony/rainbow_dash/screenshots/scene.jpg",
        "sceneName": "云中城 · 天马彩虹之都",
        "line": "酷毙了！你解题的速度像云宝的彩虹音爆一样精彩！",
        "voiceAudio": "audio/cards/mylittlepony/mlp_03.mp3",
        "maxVoiceAudio": "audio/cards/mylittlepony/mlp_03_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #0369a1 0%, #38bdf8 30%, #facc15 62%, #f43f5e 100%)",
          "accentColor": "#0ea5e9",
          "accentGlow": "rgba(14, 165, 233, 0.56)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(0.97)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(3, 105, 161, 0.18) 0%, rgba(56, 189, 248, 0.08) 44%, rgba(12, 34, 74, 0.72) 100%)",
          "holoHue": "pastel-sky",
          "charScale": 0.92,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 14px 24px rgba(12, 74, 110, 0.52)) drop-shadow(0 0 18px rgba(56, 189, 248, 0.52))",
          "particles": [
            "🌈",
            "⚡",
            "☁️",
            "✨"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": {
          "uid": "ff9edb048bda425eb154fce4f30ed1e6",
          "title": "Rainbowdash",
          "author": "royalroyaltymodel112",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/ff9edb048bda425eb154fce4f30ed1e6/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.30",
          "modelUrl": "https://sketchfab.com/3d-models/rainbowdash-ff9edb048bda425eb154fce4f30ed1e6"
        }
      },
      {
        "id": "mlp_04",
        "slug": "fluttershy",
        "num": "04",
        "cardNo": "NO. 004/010",
        "name": "柔柔",
        "enName": "Fluttershy",
        "title": "蝴蝶草地温柔马",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "ULTRA RARE · 实景动态闪卡",
        "img": "assets/characters/mylittlepony/fluttershy/renders/render_cutout.png",
        "render": "assets/characters/mylittlepony/fluttershy/renders/render_cutout.png",
        "scene": "assets/characters/mylittlepony/fluttershy/screenshots/scene.jpg",
        "sceneName": "小马谷 · 柔柔林间小屋",
        "line": "柔柔和蝴蝶小伙伴们轻声说：你做得真的太好了！",
        "voiceAudio": "audio/cards/mylittlepony/mlp_04.mp3",
        "maxVoiceAudio": "audio/cards/mylittlepony/mlp_04_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #eab308 0%, #fde047 34%, #f9a8d4 68%, #4ade80 100%)",
          "accentColor": "#f472b6",
          "accentGlow": "rgba(244, 114, 182, 0.48)",
          "sceneFilter": "saturate(1.12) contrast(1.03) brightness(0.99)",
          "scenePosition": "center 44%",
          "sceneOverlay": "linear-gradient(180deg, rgba(254, 240, 138, 0.14) 0%, rgba(134, 239, 172, 0.08) 46%, rgba(20, 62, 38, 0.72) 100%)",
          "holoHue": "sunny-meadow",
          "charScale": 0.88,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 12px 20px rgba(20, 83, 45, 0.42)) drop-shadow(0 0 16px rgba(249, 168, 212, 0.50))",
          "particles": [
            "🦋",
            "🌸",
            "🌿",
            "✨"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": {
          "uid": "a8272dbdcfa44439a97e1885836545fd",
          "title": "Fluttershy",
          "author": "royalroyaltymodel112",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/a8272dbdcfa44439a97e1885836545fd/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.30",
          "modelUrl": "https://sketchfab.com/3d-models/fluttershy-a8272dbdcfa44439a97e1885836545fd"
        }
      },
      {
        "id": "mlp_05",
        "slug": "rarity",
        "num": "05",
        "cardNo": "NO. 005/010",
        "name": "珍奇",
        "enName": "Rarity",
        "title": "蓝钻时尚独角兽",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "ULTRA RARE · 实景动态闪卡",
        "img": "assets/characters/mylittlepony/rarity/renders/render_cutout.png",
        "render": "assets/characters/mylittlepony/rarity/renders/render_cutout.png",
        "scene": "assets/characters/mylittlepony/rarity/screenshots/scene.jpg",
        "sceneName": "小马谷 · 旋转木马精品屋",
        "line": "太优雅了亲爱的！珍奇把最闪耀的宝石奖章送给你！",
        "voiceAudio": "audio/cards/mylittlepony/mlp_05.mp3",
        "maxVoiceAudio": "audio/cards/mylittlepony/mlp_05_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #3b0764 0%, #7c3aed 36%, #38bdf8 72%, #e0e7ff 100%)",
          "accentColor": "#8b5cf6",
          "accentGlow": "rgba(139, 92, 246, 0.54)",
          "sceneFilter": "saturate(1.12) contrast(1.05) brightness(0.96)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(59, 7, 100, 0.18) 0%, rgba(124, 58, 237, 0.08) 44%, rgba(30, 14, 68, 0.74) 100%)",
          "holoHue": "aurora-ice",
          "charScale": 0.92,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 14px 22px rgba(59, 7, 100, 0.52)) drop-shadow(0 0 18px rgba(56, 189, 248, 0.45))",
          "particles": [
            "💎",
            "✨",
            "💜",
            "⭐"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": {
          "uid": "243600fe8ad04ff382162b54640a323b",
          "title": "Rarity",
          "author": "royalroyaltymodel112",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/243600fe8ad04ff382162b54640a323b/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.30",
          "modelUrl": "https://sketchfab.com/3d-models/rarity-243600fe8ad04ff382162b54640a323b"
        }
      },
      {
        "id": "mlp_06",
        "slug": "applejack",
        "num": "06",
        "cardNo": "NO. 006/010",
        "name": "苹果嘉儿",
        "enName": "Applejack",
        "title": "果园诚实牛仔马",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "HOLO RARE · 实景动态闪卡",
        "img": "assets/characters/mylittlepony/applejack/renders/render_cutout.png",
        "render": "assets/characters/mylittlepony/applejack/renders/render_cutout.png",
        "scene": "assets/characters/mylittlepony/applejack/screenshots/scene.jpg",
        "sceneName": "小马谷 · 甜苹果园",
        "line": "干得漂亮！苹果嘉儿摘了最甜的大红苹果奖励你！",
        "voiceAudio": "audio/cards/mylittlepony/mlp_06.mp3",
        "maxVoiceAudio": "audio/cards/mylittlepony/mlp_06_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #9a3412 0%, #f97316 36%, #ef4444 68%, #facc15 100%)",
          "accentColor": "#f97316",
          "accentGlow": "rgba(249, 115, 22, 0.52)",
          "sceneFilter": "saturate(1.14) contrast(1.04) brightness(0.98)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(154, 52, 18, 0.16) 0%, rgba(249, 115, 22, 0.08) 46%, rgba(67, 20, 7, 0.74) 100%)",
          "holoHue": "badge-gold",
          "charScale": 0.9,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 14px 22px rgba(124, 45, 18, 0.50)) drop-shadow(0 0 16px rgba(251, 146, 60, 0.46))",
          "particles": [
            "🍎",
            "🌾",
            "☀️",
            "⭐"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": {
          "uid": "9ca45b45ddd440bf8a7afbd6077d60b0",
          "title": "Applejack",
          "author": "royalroyaltymodel112",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/9ca45b45ddd440bf8a7afbd6077d60b0/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.30",
          "modelUrl": "https://sketchfab.com/3d-models/applejack-9ca45b45ddd440bf8a7afbd6077d60b0"
        }
      },
      {
        "id": "mlp_07",
        "slug": "spike",
        "num": "07",
        "cardNo": "NO. 007/010",
        "name": "穗龙",
        "enName": "Spike",
        "title": "紫鳞送信小火龙",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/mylittlepony/spike/renders/render_cutout.png",
        "render": "assets/characters/mylittlepony/spike/renders/render_cutout.png",
        "scene": "assets/characters/mylittlepony/spike/screenshots/scene.jpg",
        "sceneName": "小马谷 · 金橡树图书馆",
        "line": "穗龙喷出绿色魔法信件，把你的好成绩传遍小马谷！",
        "voiceAudio": "audio/cards/mylittlepony/mlp_07.mp3",
        "maxVoiceAudio": "audio/cards/mylittlepony/mlp_07_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #4c1d95 0%, #9333ea 38%, #22c55e 74%, #a855f7 100%)",
          "accentColor": "#22c55e",
          "accentGlow": "rgba(34, 197, 94, 0.50)",
          "sceneFilter": "saturate(1.14) contrast(1.05) brightness(0.96)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(76, 29, 149, 0.18) 0%, rgba(147, 51, 234, 0.08) 44%, rgba(28, 16, 62, 0.74) 100%)",
          "holoHue": "amethyst-magic",
          "charScale": 0.84,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 14px 22px rgba(59, 7, 100, 0.52)) drop-shadow(0 0 16px rgba(34, 197, 94, 0.45))",
          "particles": [
            "🔥",
            "💚",
            "📜",
            "✨"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": null
      },
      {
        "id": "mlp_08",
        "slug": "princess_celestia",
        "num": "08",
        "cardNo": "NO. 008/010",
        "name": "宇宙公主",
        "enName": "Princess Celestia",
        "title": "晨光圣洁天角兽",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/mylittlepony/princess_celestia/renders/render_cutout.png",
        "render": "assets/characters/mylittlepony/princess_celestia/renders/render_cutout.png",
        "scene": "assets/characters/mylittlepony/princess_celestia/screenshots/scene.jpg",
        "sceneName": "坎特洛特 · 晨光皇家城堡",
        "line": "阳光洒满大地！宇宙公主称赞你智慧与勇气并存！",
        "voiceAudio": "audio/cards/mylittlepony/mlp_08.mp3",
        "maxVoiceAudio": "audio/cards/mylittlepony/mlp_08_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #b45309 0%, #fbbf24 32%, #f9a8d4 66%, #67e8f9 100%)",
          "accentColor": "#f59e0b",
          "accentGlow": "rgba(245, 158, 11, 0.56)",
          "sceneFilter": "saturate(1.14) contrast(1.05) brightness(0.97)",
          "scenePosition": "center 38%",
          "sceneOverlay": "linear-gradient(180deg, rgba(180, 83, 9, 0.16) 0%, rgba(251, 191, 36, 0.08) 44%, rgba(69, 26, 3, 0.72) 100%)",
          "holoHue": "badge-gold",
          "charScale": 0.9,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 14px 24px rgba(146, 64, 14, 0.46)) drop-shadow(0 0 18px rgba(251, 191, 36, 0.55))",
          "particles": [
            "☀️",
            "👑",
            "✨",
            "🌟"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": null
      },
      {
        "id": "mlp_09",
        "slug": "princess_luna",
        "num": "09",
        "cardNo": "NO. 009/010",
        "name": "月亮公主",
        "enName": "Princess Luna",
        "title": "星夜极光守护者",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "ULTRA RARE · 实景动态闪卡",
        "img": "assets/characters/mylittlepony/princess_luna/renders/render_cutout.png",
        "render": "assets/characters/mylittlepony/princess_luna/renders/render_cutout.png",
        "scene": "assets/characters/mylittlepony/princess_luna/screenshots/scene.jpg",
        "sceneName": "坎特洛特 · 月夜星空城堡",
        "line": "夜空星辰为你闪耀！月亮公主嘉奖专注思考的你！",
        "voiceAudio": "audio/cards/mylittlepony/mlp_09.mp3",
        "maxVoiceAudio": "audio/cards/mylittlepony/mlp_09_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #0f172a 0%, #1e3a8a 34%, #6366f1 68%, #93c5fd 100%)",
          "accentColor": "#6366f1",
          "accentGlow": "rgba(99, 102, 241, 0.56)",
          "sceneFilter": "saturate(1.18) contrast(1.08) brightness(0.95)",
          "scenePosition": "center 36%",
          "sceneOverlay": "linear-gradient(180deg, rgba(15, 23, 42, 0.24) 0%, rgba(30, 58, 138, 0.12) 44%, rgba(9, 13, 36, 0.78) 100%)",
          "holoHue": "royal-cobalt",
          "charScale": 0.9,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 14px 24px rgba(15, 23, 42, 0.62)) drop-shadow(0 0 18px rgba(129, 140, 248, 0.52))",
          "particles": [
            "🌙",
            "⭐",
            "🌌",
            "✨"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": null
      },
      {
        "id": "mlp_10",
        "slug": "princess_cadance",
        "num": "10",
        "cardNo": "NO. 010/010",
        "name": "音韵公主",
        "enName": "Princess Cadance",
        "title": "水晶爱心公主马",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/mylittlepony/princess_cadance/renders/render_cutout.png",
        "render": "assets/characters/mylittlepony/princess_cadance/renders/render_cutout.png",
        "scene": "assets/characters/mylittlepony/princess_cadance/screenshots/scene.jpg",
        "sceneName": "水晶帝国 · 闪耀水晶城堡",
        "line": "音韵公主展开水晶爱心翅膀，祝福你越学越开心！",
        "voiceAudio": "audio/cards/mylittlepony/mlp_10.mp3",
        "maxVoiceAudio": "audio/cards/mylittlepony/mlp_10_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #9d174d 0%, #f472b6 36%, #c084fc 68%, #fde68a 100%)",
          "accentColor": "#f472b6",
          "accentGlow": "rgba(244, 114, 182, 0.52)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(0.97)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(157, 23, 77, 0.16) 0%, rgba(244, 114, 182, 0.08) 44%, rgba(62, 12, 46, 0.74) 100%)",
          "holoHue": "pink-prism",
          "charScale": 0.94,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 14px 22px rgba(131, 24, 67, 0.48)) drop-shadow(0 0 18px rgba(244, 114, 182, 0.50))",
          "particles": [
            "💖",
            "💎",
            "✨",
            "🌸"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": null
      }
    ]
  },
  {
    "id": "peppapig",
    "name": "小猪佩奇",
    "subtitle": "快乐泥坑一家人",
    "accent": "#F43F5E",
    "soft": "rgba(255, 228, 230, 0.9)",
    "glow": "rgba(244, 63, 94, 0.48)",
    "foilGrad": "linear-gradient(145deg, #FB7185 0%, #E11D48 52%, #881337 100%)",
    "voiceActor": {
      "name": "晴日泥坑奶萌童声",
      "badge": "🎙️ 佩奇童声",
      "style": "天真奶萌 · 快乐泥坑"
    },
    "cards": [
      {
        "id": "pep_01",
        "slug": "peppa_pig",
        "num": "01",
        "cardNo": "NO. 001/010",
        "name": "小猪佩奇",
        "enName": "Peppa Pig",
        "title": "爱跳泥坑小粉猪",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/peppapig/peppa_pig/renders/render.png",
        "render": "assets/characters/peppapig/peppa_pig/renders/render.png",
        "scene": "assets/characters/peppapig/peppa_pig/screenshots/scene.jpg",
        "sceneName": "山坡上的佩奇黄房子 · Peppa's House",
        "line": "穿上小雨靴，一起去快乐跳泥坑吧！",
        "voiceAudio": "audio/cards/peppapig/pep_01.mp3",
        "maxVoiceAudio": "audio/cards/peppapig/pep_01_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fda4af 0%, #fb7185 32%, #fde047 68%, #4ade80 100%)",
          "accentColor": "#fb7185",
          "accentGlow": "rgba(251, 113, 133, 0.52)",
          "sceneFilter": "saturate(1.12) brightness(1.03) contrast(1.03)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(125, 211, 252, 0.14) 0%, rgba(254, 240, 138, 0.08) 48%, rgba(22, 101, 52, 0.42) 82%, rgba(15, 23, 42, 0.72) 100%)",
          "holoHue": "sunny-meadow",
          "charScale": 0.86,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 12px 18px rgba(22, 101, 52, 0.34)) drop-shadow(0 0 14px rgba(251, 113, 133, 0.4))",
          "particles": [
            "☀️",
            "🌼",
            "✨",
            "🫧"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": {
          "uid": "f4a3f6c2763441d1ac874455f7a9f519",
          "title": "Peppa Pig model rigged mixamo for unity",
          "author": "Spongebobloversketchfab",
          "animationCount": 1,
          "embedUrl": "https://sketchfab.com/models/f4a3f6c2763441d1ac874455f7a9f519/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.28",
          "modelUrl": "https://sketchfab.com/3d-models/peppa-pig-model-rigged-mixamo-for-unity-f4a3f6c2763441d1ac874455f7a9f519"
        }
      },
      {
        "id": "pep_02",
        "slug": "george_pig",
        "num": "02",
        "cardNo": "NO. 002/010",
        "name": "乔治",
        "enName": "George Pig",
        "title": "恐龙迷小弟弟",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 实景动态闪卡",
        "img": "assets/characters/peppapig/george_pig/renders/render.png",
        "render": "assets/characters/peppapig/george_pig/renders/render.png",
        "scene": "assets/characters/peppapig/george_pig/screenshots/scene.jpg",
        "sceneName": "自然历史博物馆 · The Museum",
        "line": "恐龙！吼呜！乔治抱着小恐龙为你开心鼓掌！",
        "voiceAudio": "audio/cards/peppapig/pep_02.mp3",
        "maxVoiceAudio": "audio/cards/peppapig/pep_02_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #38bdf8 0%, #2563eb 36%, #4ade80 72%, #fde047 100%)",
          "accentColor": "#38bdf8",
          "accentGlow": "rgba(56, 189, 248, 0.55)",
          "sceneFilter": "saturate(1.12) brightness(1.03) contrast(1.04)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(56, 189, 248, 0.14) 0%, rgba(74, 222, 128, 0.08) 48%, rgba(21, 128, 61, 0.42) 82%, rgba(15, 23, 42, 0.74) 100%)",
          "holoHue": "dino-sky",
          "charScale": 0.82,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 12px 18px rgba(30, 58, 138, 0.36)) drop-shadow(0 0 14px rgba(56, 189, 248, 0.44))",
          "particles": [
            "🦕",
            "⭐",
            "✨",
            "🫧"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": {
          "uid": "70a70b38a2f74e08b926c4ef5c5f53ca",
          "title": "rig do george pig versao CGI",
          "author": "sapo estudio de animaçao",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/70a70b38a2f74e08b926c4ef5c5f53ca/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.28",
          "modelUrl": "https://sketchfab.com/3d-models/rig-do-george-pig-versao-cgi-70a70b38a2f74e08b926c4ef5c5f53ca"
        }
      },
      {
        "id": "pep_03",
        "slug": "mummy_pig",
        "num": "03",
        "cardNo": "NO. 003/010",
        "name": "猪妈妈",
        "enName": "Mummy Pig",
        "title": "温柔智慧好妈妈",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "HOLO RARE · 实景动态闪卡",
        "img": "assets/characters/peppapig/mummy_pig/renders/render.png",
        "render": "assets/characters/peppapig/mummy_pig/renders/render.png",
        "scene": "assets/characters/peppapig/mummy_pig/screenshots/scene.jpg",
        "sceneName": "佩奇小镇玻璃商城 · Peppatown Mall",
        "line": "猪妈妈笑眯眯地夸你：真是个爱动脑筋的好孩子！",
        "voiceAudio": "audio/cards/peppapig/pep_03.mp3",
        "maxVoiceAudio": "audio/cards/peppapig/pep_03_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fdba74 0%, #fb923c 38%, #f472b6 74%, #fef08a 100%)",
          "accentColor": "#fb923c",
          "accentGlow": "rgba(251, 146, 60, 0.52)",
          "sceneFilter": "saturate(1.12) brightness(1.03) contrast(1.03)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(125, 211, 252, 0.12) 0%, rgba(254, 215, 170, 0.10) 48%, rgba(154, 52, 18, 0.36) 82%, rgba(15, 23, 42, 0.72) 100%)",
          "holoHue": "warm-apricot",
          "charScale": 0.84,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 12px 18px rgba(124, 45, 18, 0.34)) drop-shadow(0 0 14px rgba(251, 146, 60, 0.42))",
          "particles": [
            "🌸",
            "☀️",
            "✨",
            "🦆"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": null
      },
      {
        "id": "pep_04",
        "slug": "daddy_pig",
        "num": "04",
        "cardNo": "NO. 004/010",
        "name": "猪爸爸",
        "enName": "Daddy Pig",
        "title": "幽默眼镜好爸爸",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "HOLO RARE · 实景动态闪卡",
        "img": "assets/characters/peppapig/daddy_pig/renders/render.png",
        "render": "assets/characters/peppapig/daddy_pig/renders/render.png",
        "scene": "assets/characters/peppapig/daddy_pig/screenshots/scene.jpg",
        "sceneName": "风吹城堡山顶 · Windy Castle",
        "line": "哈哈！猪爸爸说这方面你可真是小专家，完全答对啦！",
        "voiceAudio": "audio/cards/peppapig/pep_04.mp3",
        "maxVoiceAudio": "audio/cards/peppapig/pep_04_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #5eead4 0%, #0d9488 38%, #38bdf8 74%, #fde047 100%)",
          "accentColor": "#14b8a6",
          "accentGlow": "rgba(20, 184, 166, 0.52)",
          "sceneFilter": "saturate(1.12) brightness(1.03) contrast(1.04)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(56, 189, 248, 0.14) 0%, rgba(94, 234, 212, 0.08) 48%, rgba(17, 94, 89, 0.40) 82%, rgba(15, 23, 42, 0.72) 100%)",
          "holoHue": "mint-breeze",
          "charScale": 0.82,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 12px 18px rgba(17, 94, 89, 0.36)) drop-shadow(0 0 14px rgba(45, 212, 191, 0.42))",
          "particles": [
            "👓",
            "🏰",
            "✨",
            "🌤️"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": null
      },
      {
        "id": "pep_05",
        "slug": "suzy_sheep",
        "num": "05",
        "cardNo": "NO. 005/010",
        "name": "小羊苏西",
        "enName": "Suzy Sheep",
        "title": "佩奇最好闺蜜",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "HOLO RARE · 实景动态闪卡",
        "img": "assets/characters/peppapig/suzy_sheep/renders/render.png",
        "render": "assets/characters/peppapig/suzy_sheep/renders/render.png",
        "scene": "assets/characters/peppapig/suzy_sheep/screenshots/scene.jpg",
        "sceneName": "小羊苏西绿山坡 · Suzy's House",
        "line": "咩咩！小羊苏西为你贴上一枚闪亮小贴纸！",
        "voiceAudio": "audio/cards/peppapig/pep_05.mp3",
        "maxVoiceAudio": "audio/cards/peppapig/pep_05_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #f9a8d4 0%, #ec4899 36%, #e9d5ff 70%, #93c5fd 100%)",
          "accentColor": "#ec4899",
          "accentGlow": "rgba(236, 72, 153, 0.50)",
          "sceneFilter": "saturate(1.10) brightness(1.03) contrast(1.03)",
          "scenePosition": "center 46%",
          "sceneOverlay": "linear-gradient(180deg, rgba(244, 114, 182, 0.12) 0%, rgba(233, 213, 255, 0.08) 48%, rgba(131, 24, 67, 0.36) 82%, rgba(15, 23, 42, 0.72) 100%)",
          "holoHue": "cotton-candy",
          "charScale": 0.85,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 12px 18px rgba(131, 24, 67, 0.34)) drop-shadow(0 0 14px rgba(244, 114, 182, 0.42))",
          "particles": [
            "🐑",
            "🎀",
            "✨",
            "☁️"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": null
      },
      {
        "id": "pep_06",
        "slug": "rebecca_rabbit",
        "num": "06",
        "cardNo": "NO. 006/010",
        "name": "小兔瑞贝卡",
        "enName": "Rebecca Rabbit",
        "title": "爱吃胡萝卜萌兔",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/peppapig/rebecca_rabbit/renders/render.png",
        "render": "assets/characters/peppapig/rebecca_rabbit/renders/render.png",
        "scene": "assets/characters/peppapig/rebecca_rabbit/screenshots/scene.jpg",
        "sceneName": "山坡上的兔兔洞屋 · Rebecca Rabbit's House",
        "line": "瑞贝卡竖起长耳朵为你欢呼，你答得又快又准！",
        "voiceAudio": "audio/cards/peppapig/pep_06.mp3",
        "maxVoiceAudio": "audio/cards/peppapig/pep_06_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #67e8f9 0%, #06b6d4 38%, #fb923c 72%, #86efac 100%)",
          "accentColor": "#06b6d4",
          "accentGlow": "rgba(6, 182, 212, 0.48)",
          "sceneFilter": "saturate(1.12) brightness(1.03) contrast(1.03)",
          "scenePosition": "center 46%",
          "sceneOverlay": "linear-gradient(180deg, rgba(103, 232, 249, 0.12) 0%, rgba(134, 239, 172, 0.08) 48%, rgba(22, 101, 52, 0.40) 82%, rgba(15, 23, 42, 0.72) 100%)",
          "holoHue": "carrot-meadow",
          "charScale": 0.85,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 12px 18px rgba(22, 101, 52, 0.34)) drop-shadow(0 0 14px rgba(6, 182, 212, 0.40))",
          "particles": [
            "🥕",
            "🌼",
            "✨",
            "🌿"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": null
      },
      {
        "id": "pep_07",
        "slug": "danny_dog",
        "num": "07",
        "cardNo": "NO. 007/010",
        "name": "小狗丹尼",
        "enName": "Danny Dog",
        "title": "海盗船长小猎犬",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/peppapig/danny_dog/renders/render.png",
        "render": "assets/characters/peppapig/danny_dog/renders/render.png",
        "scene": "assets/characters/peppapig/danny_dog/screenshots/scene.jpg",
        "sceneName": "小狗丹尼海盗旗小屋 · Danny's House",
        "line": "汪汪！丹尼举起望远镜发现了一位答题小冠军！",
        "voiceAudio": "audio/cards/peppapig/pep_07.mp3",
        "maxVoiceAudio": "audio/cards/peppapig/pep_07_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #c4b5fd 0%, #8b5cf6 36%, #38bdf8 70%, #fcd34d 100%)",
          "accentColor": "#8b5cf6",
          "accentGlow": "rgba(139, 92, 246, 0.50)",
          "sceneFilter": "saturate(1.12) brightness(1.03) contrast(1.03)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(56, 189, 248, 0.14) 0%, rgba(252, 211, 77, 0.08) 48%, rgba(76, 29, 149, 0.36) 82%, rgba(15, 23, 42, 0.72) 100%)",
          "holoHue": "pirate-cove",
          "charScale": 0.83,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 12px 18px rgba(76, 29, 149, 0.34)) drop-shadow(0 0 14px rgba(139, 92, 246, 0.42))",
          "particles": [
            "⚓",
            "🐚",
            "✨",
            "🌊"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": null
      },
      {
        "id": "pep_08",
        "slug": "emily_elephant",
        "num": "08",
        "cardNo": "NO. 008/010",
        "name": "小象艾米丽",
        "enName": "Emily Elephant",
        "title": "长鼻喇叭好伙伴",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "HOLO RARE · 实景动态闪卡",
        "img": "assets/characters/peppapig/emily_elephant/renders/render.png",
        "render": "assets/characters/peppapig/emily_elephant/renders/render.png",
        "scene": "assets/characters/peppapig/emily_elephant/screenshots/scene.jpg",
        "sceneName": "佩奇小镇绿山坡 · Peppatown",
        "line": "嘟嘟！艾米丽吹响长鼻子小喇叭为你喝彩！",
        "voiceAudio": "audio/cards/peppapig/pep_08.mp3",
        "maxVoiceAudio": "audio/cards/peppapig/pep_08_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fef08a 0%, #facc15 36%, #93c5fd 72%, #a5b4fc 100%)",
          "accentColor": "#eab308",
          "accentGlow": "rgba(234, 179, 8, 0.50)",
          "sceneFilter": "saturate(1.12) brightness(1.03) contrast(1.03)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(147, 197, 253, 0.14) 0%, rgba(254, 240, 138, 0.08) 48%, rgba(113, 63, 18, 0.36) 82%, rgba(15, 23, 42, 0.72) 100%)",
          "holoHue": "lemon-chime",
          "charScale": 0.85,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 12px 18px rgba(113, 63, 18, 0.34)) drop-shadow(0 0 14px rgba(250, 204, 21, 0.42))",
          "particles": [
            "🎵",
            "🌟",
            "✨",
            "🌼"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": null
      },
      {
        "id": "pep_09",
        "slug": "pedro_pony",
        "num": "09",
        "cardNo": "NO. 009/010",
        "name": "小马佩德罗",
        "enName": "Pedro Pony",
        "title": "眼镜超人小伙伴",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/peppapig/pedro_pony/renders/render.png",
        "render": "assets/characters/peppapig/pedro_pony/renders/render.png",
        "scene": "assets/characters/peppapig/pedro_pony/screenshots/scene.jpg",
        "sceneName": "小马佩德罗的家 · Pedro's House",
        "line": "小马佩德罗推推眼镜说：这题可难不倒聪明的你！",
        "voiceAudio": "audio/cards/peppapig/pep_09.mp3",
        "maxVoiceAudio": "audio/cards/peppapig/pep_09_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #fde047 0%, #f59e0b 38%, #f97316 70%, #4ade80 100%)",
          "accentColor": "#f59e0b",
          "accentGlow": "rgba(245, 158, 11, 0.50)",
          "sceneFilter": "saturate(1.12) brightness(1.03) contrast(1.03)",
          "scenePosition": "center 46%",
          "sceneOverlay": "linear-gradient(180deg, rgba(253, 224, 71, 0.12) 0%, rgba(251, 146, 60, 0.08) 48%, rgba(124, 45, 18, 0.38) 82%, rgba(15, 23, 42, 0.72) 100%)",
          "holoHue": "super-pony",
          "charScale": 0.85,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 12px 18px rgba(124, 45, 18, 0.34)) drop-shadow(0 0 14px rgba(245, 158, 11, 0.42))",
          "particles": [
            "👓",
            "⚡",
            "✨",
            "🌈"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": null
      },
      {
        "id": "pep_10",
        "slug": "grandpa_pig",
        "num": "10",
        "cardNo": "NO. 010/010",
        "name": "猪爷爷",
        "enName": "Grandpa Pig",
        "title": "花园温室大船长",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/peppapig/grandpa_pig/renders/render.png",
        "render": "assets/characters/peppapig/grandpa_pig/renders/render.png",
        "scene": "assets/characters/peppapig/grandpa_pig/screenshots/scene.jpg",
        "sceneName": "猪爷爷花园山坡屋 · Grandpa Pig's House",
        "line": "猪爷爷在花园里为你点赞，你就像向日葵一样天天向上！",
        "voiceAudio": "audio/cards/peppapig/pep_10.mp3",
        "maxVoiceAudio": "audio/cards/peppapig/pep_10_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(135deg, #a78bfa 0%, #7c3aed 38%, #22c55e 72%, #facc15 100%)",
          "accentColor": "#7c3aed",
          "accentGlow": "rgba(124, 58, 237, 0.50)",
          "sceneFilter": "saturate(1.12) brightness(1.03) contrast(1.03)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(167, 139, 250, 0.14) 0%, rgba(134, 239, 172, 0.08) 48%, rgba(22, 101, 52, 0.42) 82%, rgba(15, 23, 42, 0.72) 100%)",
          "holoHue": "garden-captain",
          "charScale": 0.84,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 12px 18px rgba(76, 29, 149, 0.34)) drop-shadow(0 0 14px rgba(124, 58, 237, 0.42))",
          "particles": [
            "🌻",
            "⛵",
            "✨",
            "🌱"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": null
      }
    ]
  },
  {
    "id": "bluey",
    "name": "布鲁伊",
    "subtitle": "布里斯班快乐蓝犬一家",
    "accent": "#0284C7",
    "soft": "rgba(224, 242, 254, 0.9)",
    "glow": "rgba(2, 132, 199, 0.50)",
    "foilGrad": "linear-gradient(145deg, #38BDF8 0%, #0284C7 52%, #1E3A8A 100%)",
    "voiceActor": {
      "name": "布里斯班活力伙伴声",
      "badge": "🎙️ 布鲁伊声",
      "style": "爽朗顽皮 · 欢乐伙伴"
    },
    "cards": [
      {
        "id": "blu_01",
        "slug": "bluey",
        "num": "01",
        "cardNo": "NO. 001/010",
        "name": "布鲁伊",
        "enName": "Bluey Heeler",
        "title": "活力小蓝犬主角",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "ULTRA RARE · 实景动态闪卡",
        "img": "assets/characters/bluey/bluey/renders/render.png",
        "render": "assets/characters/bluey/bluey/renders/render.png",
        "scene": "assets/characters/bluey/bluey/screenshots/scene.jpg",
        "sceneName": "希勒家阳光小红屋 · Heeler House",
        "line": "太棒啦！布鲁伊要和你玩一局最开心的新游戏！",
        "voiceAudio": "audio/cards/bluey/blu_01.mp3",
        "maxVoiceAudio": "audio/cards/bluey/blu_01_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #0c234d 0%, #2563eb 30%, #60a5fa 50%, #fde047 68%, #1d4ed8 86%, #0a1936 100%)",
          "accentColor": "#3b82f6",
          "accentGlow": "rgba(59, 130, 246, 0.58)",
          "sceneFilter": "saturate(1.16) contrast(1.05) brightness(0.97)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(14, 42, 94, 0.24) 0%, rgba(59, 130, 246, 0.08) 38%, rgba(12, 35, 77, 0.38) 72%, rgba(8, 22, 52, 0.86) 100%)",
          "holoHue": "brisbane-azure",
          "charScale": 0.9,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 26px rgba(10, 25, 54, 0.62)) drop-shadow(0 0 18px rgba(96, 165, 250, 0.52))",
          "particles": [
            "🎈",
            "☀️",
            "💙",
            "✨"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": {
          "uid": "04656d2587dc405281eadd1a410ed90b",
          "title": "Bluey - Bluey",
          "author": "Jacob Quintana",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/04656d2587dc405281eadd1a410ed90b/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/bluey-bluey-04656d2587dc405281eadd1a410ed90b"
        }
      },
      {
        "id": "blu_02",
        "slug": "bingo",
        "num": "02",
        "cardNo": "NO. 002/010",
        "name": "宾果",
        "enName": "Bingo Heeler",
        "title": "温柔橙色小妹妹",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "ULTRA RARE · 实景动态闪卡",
        "img": "assets/characters/bluey/bingo/renders/render.png",
        "render": "assets/characters/bluey/bingo/renders/render.png",
        "scene": "assets/characters/bluey/bingo/screenshots/scene.jpg",
        "sceneName": "希勒家彩色游戏室 · Heeler Playroom",
        "line": "哇哦！宾果为你轻轻鼓掌，你思考的样子真认真！",
        "voiceAudio": "audio/cards/bluey/blu_02.mp3",
        "maxVoiceAudio": "audio/cards/bluey/blu_02_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #431407 0%, #ea580c 30%, #fb923c 50%, #fef08a 68%, #c2410c 86%, #2e0d05 100%)",
          "accentColor": "#f97316",
          "accentGlow": "rgba(249, 115, 22, 0.58)",
          "sceneFilter": "saturate(1.15) contrast(1.04) brightness(0.96)",
          "scenePosition": "center 48%",
          "sceneOverlay": "linear-gradient(180deg, rgba(67, 20, 7, 0.22) 0%, rgba(249, 115, 22, 0.08) 38%, rgba(67, 20, 7, 0.38) 72%, rgba(38, 12, 5, 0.86) 100%)",
          "holoHue": "honey-tangerine",
          "charScale": 0.88,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 26px rgba(67, 20, 7, 0.60)) drop-shadow(0 0 18px rgba(251, 146, 60, 0.52))",
          "particles": [
            "🧡",
            "🧸",
            "🌟",
            "✨"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": {
          "uid": "28d6c79f6d0643b39d80de8f9c8f9f0b",
          "title": "Bingo (bluey)",
          "author": "you407857",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/28d6c79f6d0643b39d80de8f9c8f9f0b/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/bingo-bluey-28d6c79f6d0643b39d80de8f9c8f9f0b"
        }
      },
      {
        "id": "blu_03",
        "slug": "bandit",
        "num": "03",
        "cardNo": "NO. 003/010",
        "name": "班底特",
        "enName": "Bandit Heeler",
        "title": "幽默创意好爸爸",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/bluey/bandit/renders/render.png",
        "render": "assets/characters/bluey/bandit/renders/render.png",
        "scene": "assets/characters/bluey/bandit/screenshots/scene.jpg",
        "sceneName": "希勒家凤凰木后院 · Heeler Backyard",
        "line": "干得漂亮小家伙！爸爸为你上演一段搞怪庆祝舞！",
        "voiceAudio": "audio/cards/bluey/blu_03.mp3",
        "maxVoiceAudio": "audio/cards/bluey/blu_03_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #0f172a 0%, #1e40af 32%, #38bdf8 52%, #fbbf24 68%, #1e3a8a 86%, #091124 100%)",
          "accentColor": "#2563eb",
          "accentGlow": "rgba(37, 99, 235, 0.54)",
          "sceneFilter": "saturate(1.16) contrast(1.05) brightness(0.95)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(15, 23, 42, 0.24) 0%, rgba(30, 64, 175, 0.08) 38%, rgba(15, 23, 42, 0.40) 72%, rgba(9, 17, 36, 0.86) 100%)",
          "holoHue": "cobalt-backyard",
          "charScale": 0.9,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 16px 26px rgba(15, 23, 42, 0.64)) drop-shadow(0 0 18px rgba(56, 189, 248, 0.44))",
          "particles": [
            "🎸",
            "🌳",
            "⭐",
            "✨"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": null
      },
      {
        "id": "blu_04",
        "slug": "chilli",
        "num": "04",
        "cardNo": "NO. 004/010",
        "name": "奇莉",
        "enName": "Chilli Heeler",
        "title": "温暖智慧好妈妈",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/bluey/chilli/renders/render.png",
        "render": "assets/characters/bluey/chilli/renders/render.png",
        "scene": "assets/characters/bluey/chilli/screenshots/scene.jpg",
        "sceneName": "布里斯班阳光露台 · Brisbane Veranda",
        "line": "妈妈为你骄傲！一步一步慢慢来，你做得太棒啦！",
        "voiceAudio": "audio/cards/bluey/blu_04.mp3",
        "maxVoiceAudio": "audio/cards/bluey/blu_04_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #451a03 0%, #d97706 32%, #fbbf24 52%, #fed7aa 68%, #b45309 86%, #2c1002 100%)",
          "accentColor": "#d97706",
          "accentGlow": "rgba(217, 119, 6, 0.55)",
          "sceneFilter": "saturate(1.14) contrast(1.04) brightness(0.96)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(69, 26, 3, 0.22) 0%, rgba(217, 119, 6, 0.08) 38%, rgba(69, 26, 3, 0.38) 72%, rgba(36, 14, 3, 0.86) 100%)",
          "holoHue": "amber-veranda",
          "charScale": 0.9,
          "charBottomPct": 17,
          "charShadow": "drop-shadow(0 16px 26px rgba(69, 26, 3, 0.60)) drop-shadow(0 0 18px rgba(251, 191, 36, 0.48))",
          "particles": [
            "🌻",
            "☀️",
            "💛",
            "✨"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": null
      },
      {
        "id": "blu_05",
        "slug": "muffin",
        "num": "05",
        "cardNo": "NO. 005/010",
        "name": "玛芬",
        "enName": "Muffin Heeler",
        "title": "元气可爱小表妹",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/bluey/muffin/renders/render.png",
        "render": "assets/characters/bluey/muffin/renders/render.png",
        "scene": "assets/characters/bluey/muffin/screenshots/scene.jpg",
        "sceneName": "玛芬家阳光小院 · Stripe's House",
        "line": "我是火烈鸟女王！玛芬宣布你今天答得超级厉害！",
        "voiceAudio": "audio/cards/bluey/blu_05.mp3",
        "maxVoiceAudio": "audio/cards/bluey/blu_05_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #3b0764 0%, #c026d3 32%, #f472b6 52%, #fde047 68%, #9333ea 86%, #240542 100%)",
          "accentColor": "#d946ef",
          "accentGlow": "rgba(217, 70, 239, 0.56)",
          "sceneFilter": "saturate(1.16) contrast(1.05) brightness(0.96)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(59, 7, 100, 0.24) 0%, rgba(217, 70, 239, 0.08) 38%, rgba(59, 7, 100, 0.40) 72%, rgba(30, 5, 56, 0.86) 100%)",
          "holoHue": "flamingo-pop",
          "charScale": 0.9,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 24px rgba(59, 7, 100, 0.60)) drop-shadow(0 0 18px rgba(244, 114, 182, 0.50))",
          "particles": [
            "🦩",
            "👑",
            "💖",
            "✨"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": null
      },
      {
        "id": "blu_06",
        "slug": "socks",
        "num": "06",
        "cardNo": "NO. 006/010",
        "name": "袜子",
        "enName": "Socks Heeler",
        "title": "软萌好奇小宝宝",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/bluey/socks/renders/render.png",
        "render": "assets/characters/bluey/socks/renders/render.png",
        "scene": "assets/characters/bluey/socks/screenshots/scene.jpg",
        "sceneName": "温暖奇趣儿童房 · Heeler Kids' Room",
        "line": "汪呜！小袜子摇着尾巴跑过来给你点个大大的赞！",
        "voiceAudio": "audio/cards/bluey/blu_06.mp3",
        "maxVoiceAudio": "audio/cards/bluey/blu_06_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #1e1b4b 0%, #6366f1 32%, #a5b4fc 52%, #f9a8d4 68%, #4f46e5 86%, #141236 100%)",
          "accentColor": "#6366f1",
          "accentGlow": "rgba(99, 102, 241, 0.54)",
          "sceneFilter": "saturate(1.12) contrast(1.04) brightness(0.96)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(30, 27, 75, 0.24) 0%, rgba(99, 102, 241, 0.08) 38%, rgba(30, 27, 75, 0.40) 72%, rgba(16, 14, 48, 0.86) 100%)",
          "holoHue": "periwinkle-cloud",
          "charScale": 0.86,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 24px rgba(30, 27, 75, 0.60)) drop-shadow(0 0 18px rgba(165, 180, 252, 0.48))",
          "particles": [
            "🐾",
            "🍼",
            "⭐",
            "✨"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": null
      },
      {
        "id": "blu_07",
        "slug": "chloe",
        "num": "07",
        "cardNo": "NO. 007/010",
        "name": "克洛伊",
        "enName": "Chloe",
        "title": "斑点狗好闺蜜",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/bluey/chloe/renders/render.png",
        "render": "assets/characters/bluey/chloe/renders/render.png",
        "scene": "assets/characters/bluey/chloe/screenshots/scene.jpg",
        "sceneName": "玻璃屋森林小学 · Glasshouse Primary School",
        "line": "克洛伊最喜欢和你一起动脑筋了，这题解得真巧妙！",
        "voiceAudio": "audio/cards/bluey/blu_07.mp3",
        "maxVoiceAudio": "audio/cards/bluey/blu_07_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #064e3b 0%, #10b981 32%, #6ee7b7 52%, #fef08a 68%, #059669 86%, #042f24 100%)",
          "accentColor": "#10b981",
          "accentGlow": "rgba(16, 185, 129, 0.54)",
          "sceneFilter": "saturate(1.14) contrast(1.05) brightness(0.95)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(6, 78, 59, 0.24) 0%, rgba(16, 185, 129, 0.08) 38%, rgba(6, 78, 59, 0.40) 72%, rgba(4, 42, 32, 0.86) 100%)",
          "holoHue": "mint-meadow",
          "charScale": 0.9,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 24px rgba(6, 78, 59, 0.62)) drop-shadow(0 0 18px rgba(110, 231, 183, 0.46))",
          "particles": [
            "🐙",
            "📚",
            "🌿",
            "✨"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": null
      },
      {
        "id": "blu_08",
        "slug": "mackenzie",
        "num": "08",
        "cardNo": "NO. 008/010",
        "name": "麦肯齐",
        "enName": "Mackenzie",
        "title": "帅气边牧冒险家",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/bluey/mackenzie/renders/render.png",
        "render": "assets/characters/bluey/mackenzie/renders/render.png",
        "scene": "assets/characters/bluey/mackenzie/screenshots/scene.jpg",
        "sceneName": "布里斯班星空山坡 · Brisbane Starry Night",
        "line": "边境牧羊犬冲呀！麦肯齐夸你思路清晰又勇敢！",
        "voiceAudio": "audio/cards/bluey/blu_08.mp3",
        "maxVoiceAudio": "audio/cards/bluey/blu_08_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #042f2e 0%, #0d9488 32%, #2dd4bf 52%, #e2e8f0 68%, #0f766e 86%, #021f1e 100%)",
          "accentColor": "#14b8a6",
          "accentGlow": "rgba(20, 184, 166, 0.56)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(4, 47, 46, 0.26) 0%, rgba(20, 184, 166, 0.08) 38%, rgba(4, 47, 46, 0.42) 72%, rgba(2, 28, 28, 0.88) 100%)",
          "holoHue": "creek-emerald",
          "charScale": 0.9,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 26px rgba(4, 47, 46, 0.66)) drop-shadow(0 0 18px rgba(45, 212, 191, 0.46))",
          "particles": [
            "🧭",
            "🌊",
            "🍃",
            "✨"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": null
      },
      {
        "id": "blu_09",
        "slug": "rusty",
        "num": "09",
        "cardNo": "NO. 009/010",
        "name": "罗斯蒂",
        "enName": "Rusty",
        "title": "勇敢红犬好伙伴",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/bluey/rusty/renders/render.png",
        "render": "assets/characters/bluey/rusty/renders/render.png",
        "scene": "assets/characters/bluey/rusty/screenshots/scene.jpg",
        "sceneName": "布里斯班欢乐大卖场 · Hammerbarn",
        "line": "好球！罗斯蒂向你敬礼，小小勇敢家表现满分！",
        "voiceAudio": "audio/cards/bluey/blu_09.mp3",
        "maxVoiceAudio": "audio/cards/bluey/blu_09_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #450a0a 0%, #c2410c 32%, #f97316 52%, #fde047 68%, #9a3412 86%, #2c0707 100%)",
          "accentColor": "#ea580c",
          "accentGlow": "rgba(234, 88, 12, 0.56)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(69, 10, 10, 0.24) 0%, rgba(234, 88, 12, 0.08) 38%, rgba(69, 10, 10, 0.40) 72%, rgba(36, 7, 7, 0.86) 100%)",
          "holoHue": "outback-terracotta",
          "charScale": 0.9,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 26px rgba(69, 10, 10, 0.64)) drop-shadow(0 0 18px rgba(249, 115, 22, 0.48))",
          "particles": [
            "🏏",
            "🏅",
            "⭐",
            "✨"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": null
      },
      {
        "id": "blu_10",
        "slug": "coco",
        "num": "10",
        "cardNo": "NO. 010/010",
        "name": "可可",
        "enName": "Coco",
        "title": "粉色卷毛贵宾犬",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/bluey/coco/renders/render.png",
        "render": "assets/characters/bluey/coco/renders/render.png",
        "scene": "assets/characters/bluey/coco/screenshots/scene.jpg",
        "sceneName": "希勒家温馨大客厅 · Heeler Living Room",
        "line": "可可转个圈为你欢呼！你真是又细心又聪明！",
        "voiceAudio": "audio/cards/bluey/blu_10.mp3",
        "maxVoiceAudio": "audio/cards/bluey/blu_10_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #500724 0%, #ec4899 32%, #f9a8d4 52%, #38bdf8 68%, #db2777 86%, #36051a 100%)",
          "accentColor": "#ec4899",
          "accentGlow": "rgba(236, 72, 153, 0.56)",
          "sceneFilter": "saturate(1.15) contrast(1.04) brightness(0.96)",
          "scenePosition": "center 46%",
          "sceneOverlay": "linear-gradient(180deg, rgba(80, 7, 36, 0.22) 0%, rgba(236, 72, 153, 0.08) 38%, rgba(80, 7, 36, 0.38) 72%, rgba(42, 5, 22, 0.86) 100%)",
          "holoHue": "coral-poodle",
          "charScale": 0.9,
          "charBottomPct": 18,
          "charShadow": "drop-shadow(0 16px 24px rgba(80, 7, 36, 0.58)) drop-shadow(0 0 18px rgba(244, 114, 182, 0.50))",
          "particles": [
            "🎀",
            "🐚",
            "💖",
            "✨"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": null
      }
    ]
  },
  {
    "id": "superwings",
    "name": "超级飞侠",
    "subtitle": "每时每刻准时送达",
    "accent": "#DC2626",
    "soft": "rgba(254, 226, 226, 0.9)",
    "glow": "rgba(220, 38, 38, 0.50)",
    "foilGrad": "linear-gradient(145deg, #F87171 0%, #DC2626 52%, #7F1D1D 100%)",
    "voiceActor": {
      "name": "环球超音速飞侠声",
      "badge": "🎙️ 飞侠冲刺声",
      "style": "脆亮元气 · 环球速递"
    },
    "cards": [
      {
        "id": "swg_01",
        "slug": "jett",
        "num": "01",
        "cardNo": "NO. 001/010",
        "name": "乐迪",
        "enName": "Jett",
        "title": "极速红色小飞机",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "ULTRA RARE · 实景动态闪卡",
        "img": "assets/characters/superwings/jett/renders/render.png",
        "render": "assets/characters/superwings/jett/renders/render.png",
        "scene": "assets/characters/superwings/jett/screenshots/scene.jpg",
        "sceneName": "世界机场总部 · World Airport",
        "line": "我是乐迪，每时每刻准时送达！你的聪明答案满分到达！",
        "voiceAudio": "audio/cards/superwings/swg_01.mp3",
        "maxVoiceAudio": "audio/cards/superwings/swg_01_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #450a0a 0%, #dc2626 30%, #f87171 48%, #f8fafc 64%, #38bdf8 80%, #7f1d1d 100%)",
          "accentColor": "#ef4444",
          "accentGlow": "rgba(239, 68, 68, 0.58)",
          "sceneFilter": "saturate(1.14) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(69, 10, 10, 0.22) 0%, rgba(239, 68, 68, 0.08) 38%, rgba(30, 41, 59, 0.42) 72%, rgba(24, 12, 16, 0.88) 100%)",
          "holoHue": "supersonic-red",
          "charScale": 0.92,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 16px 26px rgba(69, 10, 10, 0.65)) drop-shadow(0 0 18px rgba(248, 113, 113, 0.48))",
          "particles": [
            "✈️",
            "📦",
            "⚡",
            "✨"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": null
      },
      {
        "id": "swg_02",
        "slug": "dizzy",
        "num": "02",
        "cardNo": "NO. 002/010",
        "name": "小爱",
        "enName": "Dizzy",
        "title": "粉色救援直升机",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "ULTRA RARE · 实景动态闪卡",
        "img": "assets/characters/superwings/dizzy/renders/render.png",
        "render": "assets/characters/superwings/dizzy/renders/render.png",
        "scene": "assets/characters/superwings/dizzy/screenshots/scene.jpg",
        "sceneName": "小爱粉色救援基地 · Dizzy's Rescue Base",
        "line": "我是小爱，我就是救援飞侠！给你送上温暖的胜利欢呼！",
        "voiceAudio": "audio/cards/superwings/swg_02.mp3",
        "maxVoiceAudio": "audio/cards/superwings/swg_02_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #500724 0%, #ec4899 32%, #f9a8d4 52%, #fef08a 68%, #db2777 86%, #3b071e 100%)",
          "accentColor": "#ec4899",
          "accentGlow": "rgba(236, 72, 153, 0.58)",
          "sceneFilter": "saturate(1.14) contrast(1.05) brightness(0.96)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(80, 7, 36, 0.22) 0%, rgba(236, 72, 153, 0.08) 38%, rgba(80, 7, 36, 0.40) 72%, rgba(45, 6, 28, 0.86) 100%)",
          "holoHue": "sakura-rescue",
          "charScale": 0.94,
          "charBottomPct": 15,
          "charShadow": "drop-shadow(0 16px 26px rgba(80, 7, 36, 0.62)) drop-shadow(0 0 18px rgba(244, 114, 182, 0.52))",
          "particles": [
            "🚁",
            "🩷",
            "⛑️",
            "✨"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": null
      },
      {
        "id": "swg_03",
        "slug": "donnie",
        "num": "03",
        "cardNo": "NO. 003/010",
        "name": "多多",
        "enName": "Donnie",
        "title": "黄金工具发明家",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/superwings/donnie/renders/render.png",
        "render": "assets/characters/superwings/donnie/renders/render.png",
        "scene": "assets/characters/superwings/donnie/screenshots/scene.jpg",
        "sceneName": "多多黄金工程基地 · Donnie's Engineering Base",
        "line": "我是多多，没有什么修不好！你的解题工具箱太厉害啦！",
        "voiceAudio": "audio/cards/superwings/swg_03.mp3",
        "maxVoiceAudio": "audio/cards/superwings/swg_03_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #422006 0%, #eab308 32%, #fde047 52%, #3b82f6 70%, #ca8a04 86%, #2e1504 100%)",
          "accentColor": "#eab308",
          "accentGlow": "rgba(234, 179, 8, 0.56)",
          "sceneFilter": "saturate(1.12) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(66, 32, 6, 0.24) 0%, rgba(234, 179, 8, 0.08) 38%, rgba(30, 41, 59, 0.42) 72%, rgba(36, 17, 4, 0.88) 100%)",
          "holoHue": "golden-inventor",
          "charScale": 0.94,
          "charBottomPct": 14,
          "charShadow": "drop-shadow(0 16px 24px rgba(66, 32, 6, 0.64)) drop-shadow(0 0 18px rgba(250, 204, 21, 0.48))",
          "particles": [
            "🔧",
            "⚙️",
            "💡",
            "✨"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": null
      },
      {
        "id": "swg_04",
        "slug": "jerome",
        "num": "04",
        "cardNo": "NO. 004/010",
        "name": "酷飞",
        "enName": "Jerome",
        "title": "特技舞蹈战斗机",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/superwings/jerome/renders/render.png",
        "render": "assets/characters/superwings/jerome/renders/render.png",
        "scene": "assets/characters/superwings/jerome/screenshots/scene.jpg",
        "sceneName": "酷飞特技云端塔 · Jerome's Stunt Tower",
        "line": "酷飞时间到！跳一段空中特技舞庆祝你答对啦！",
        "voiceAudio": "audio/cards/superwings/swg_04.mp3",
        "maxVoiceAudio": "audio/cards/superwings/swg_04_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #0b193d 0%, #1d4ed8 32%, #38bdf8 52%, #facc15 68%, #2563eb 86%, #09132e 100%)",
          "accentColor": "#2563eb",
          "accentGlow": "rgba(37, 99, 235, 0.56)",
          "sceneFilter": "saturate(1.14) contrast(1.06) brightness(0.96)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(11, 25, 61, 0.24) 0%, rgba(56, 189, 248, 0.08) 38%, rgba(11, 25, 61, 0.42) 72%, rgba(7, 16, 40, 0.88) 100%)",
          "holoHue": "aerobatic-azure",
          "charScale": 1.04,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 16px 26px rgba(7, 19, 54, 0.65)) drop-shadow(0 0 18px rgba(56, 189, 248, 0.50))",
          "particles": [
            "⚡",
            "🎵",
            "✈️",
            "⭐"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": null
      },
      {
        "id": "swg_05",
        "slug": "paul",
        "num": "05",
        "cardNo": "NO. 005/010",
        "name": "包警长",
        "enName": "Paul",
        "title": "蓝白守护警车侠",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/superwings/paul/renders/render.png",
        "render": "assets/characters/superwings/paul/renders/render.png",
        "scene": "assets/characters/superwings/paul/screenshots/scene.jpg",
        "sceneName": "包警长守护警局 · Paul's Police Station",
        "line": "包警长来执勤啦！细致认真又守规则，给你颁发金星勋章！",
        "voiceAudio": "audio/cards/superwings/swg_05.mp3",
        "maxVoiceAudio": "audio/cards/superwings/swg_05_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #0f172a 0%, #1e3a8a 30%, #e2e8f0 50%, #3b82f6 68%, #f59e0b 84%, #0c1427 100%)",
          "accentColor": "#1d4ed8",
          "accentGlow": "rgba(29, 78, 216, 0.56)",
          "sceneFilter": "saturate(1.12) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(15, 23, 42, 0.26) 0%, rgba(30, 58, 138, 0.08) 38%, rgba(15, 23, 42, 0.44) 72%, rgba(9, 14, 28, 0.88) 100%)",
          "holoHue": "patrol-cobalt",
          "charScale": 0.94,
          "charBottomPct": 15,
          "charShadow": "drop-shadow(0 16px 26px rgba(15, 23, 42, 0.68)) drop-shadow(0 0 18px rgba(96, 165, 250, 0.48))",
          "particles": [
            "🛡️",
            "🚓",
            "🏅",
            "✨"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": null
      },
      {
        "id": "swg_06",
        "slug": "mira",
        "num": "06",
        "cardNo": "NO. 006/010",
        "name": "小青",
        "enName": "Mira",
        "title": "深海探险潜水艇",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/superwings/mira/renders/render.png",
        "render": "assets/characters/superwings/mira/renders/render.png",
        "scene": "assets/characters/superwings/mira/screenshots/scene.jpg",
        "sceneName": "小青深海珊瑚基地 · Mira's Underwater Base",
        "line": "我是小青，水下世界任我游！你的思考像海浪一样灵动！",
        "voiceAudio": "audio/cards/superwings/swg_06.mp3",
        "maxVoiceAudio": "audio/cards/superwings/swg_06_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #042f2e 0%, #16a34a 30%, #4ade80 50%, #22d3ee 68%, #0d9488 86%, #022c22 100%)",
          "accentColor": "#10b981",
          "accentGlow": "rgba(16, 185, 129, 0.56)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(0.96)",
          "scenePosition": "center 44%",
          "sceneOverlay": "linear-gradient(180deg, rgba(4, 47, 46, 0.24) 0%, rgba(16, 185, 129, 0.08) 38%, rgba(4, 47, 46, 0.42) 72%, rgba(2, 34, 34, 0.88) 100%)",
          "holoHue": "ocean-emerald",
          "charScale": 0.94,
          "charBottomPct": 15,
          "charShadow": "drop-shadow(0 16px 24px rgba(4, 47, 46, 0.65)) drop-shadow(0 0 18px rgba(74, 222, 128, 0.48))",
          "particles": [
            "🌊",
            "🫧",
            "🐠",
            "✨"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": null
      },
      {
        "id": "swg_07",
        "slug": "bello",
        "num": "07",
        "cardNo": "NO. 007/010",
        "name": "卡文",
        "enName": "Bello",
        "title": "丛林动物沟通侠",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/superwings/bello/renders/render.png",
        "render": "assets/characters/superwings/bello/renders/render.png",
        "scene": "assets/characters/superwings/bello/screenshots/scene.jpg",
        "sceneName": "肯尼亚草原自然村 · Kenya Safari Village",
        "line": "卡文和森林小动物一起为你鼓掌，你真是个观察小天才！",
        "voiceAudio": "audio/cards/superwings/swg_07.mp3",
        "maxVoiceAudio": "audio/cards/superwings/swg_07_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #271506 0%, #92400e 30%, #f59e0b 50%, #84cc16 68%, #65a30d 86%, #1a2e05 100%)",
          "accentColor": "#b45309",
          "accentGlow": "rgba(180, 83, 9, 0.56)",
          "sceneFilter": "saturate(1.14) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(39, 21, 6, 0.26) 0%, rgba(180, 83, 9, 0.08) 38%, rgba(26, 46, 5, 0.42) 72%, rgba(20, 14, 6, 0.88) 100%)",
          "holoHue": "safari-savanna",
          "charScale": 1.04,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 16px 24px rgba(39, 21, 6, 0.65)) drop-shadow(0 0 18px rgba(245, 158, 11, 0.46))",
          "particles": [
            "🦒",
            "🌿",
            "🧭",
            "✨"
          ],
          "liveMotion": "playful-hop"
        },
        "sketchfab": null
      },
      {
        "id": "swg_08",
        "slug": "grand_albert",
        "num": "08",
        "cardNo": "NO. 008/010",
        "name": "胡须爷爷",
        "enName": "Grand Albert",
        "title": "博学双翼老飞机",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/superwings/grand_albert/renders/render.png",
        "render": "assets/characters/superwings/grand_albert/renders/render.png",
        "scene": "assets/characters/superwings/grand_albert/screenshots/scene.jpg",
        "sceneName": "云端世界超级飞艇 · World Aircraft",
        "line": "哈哈，胡须爷爷走遍全世界，最佩服爱动脑筋的你！",
        "voiceAudio": "audio/cards/superwings/swg_08.mp3",
        "maxVoiceAudio": "audio/cards/superwings/swg_08_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #431407 0%, #ea580c 32%, #fb923c 52%, #fde047 68%, #c2410c 86%, #270c04 100%)",
          "accentColor": "#ea580c",
          "accentGlow": "rgba(234, 88, 12, 0.56)",
          "sceneFilter": "saturate(1.14) contrast(1.05) brightness(0.96)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(12, 74, 110, 0.22) 0%, rgba(234, 88, 12, 0.08) 38%, rgba(67, 20, 7, 0.40) 72%, rgba(28, 12, 6, 0.88) 100%)",
          "holoHue": "vintage-amber",
          "charScale": 0.96,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 16px 24px rgba(67, 20, 7, 0.64)) drop-shadow(0 0 18px rgba(251, 146, 60, 0.48))",
          "particles": [
            "🛩️",
            "🗺️",
            "☁️",
            "⭐"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": null
      },
      {
        "id": "swg_09",
        "slug": "astra",
        "num": "09",
        "cardNo": "NO. 009/010",
        "name": "米莉",
        "enName": "Astra",
        "title": "银河星际太空侠",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/superwings/astra/renders/render.png",
        "render": "assets/characters/superwings/astra/renders/render.png",
        "scene": "assets/characters/superwings/astra/screenshots/scene.jpg",
        "sceneName": "银河世界太空站 · World Spaceport",
        "line": "我是米莉，银河系都在为你闪烁，这一题回答太耀眼了！",
        "voiceAudio": "audio/cards/superwings/swg_09.mp3",
        "maxVoiceAudio": "audio/cards/superwings/swg_09_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #0f172a 0%, #4f46e5 30%, #38bdf8 50%, #e0f2fe 68%, #7c3aed 86%, #090d1f 100%)",
          "accentColor": "#6366f1",
          "accentGlow": "rgba(99, 102, 241, 0.58)",
          "sceneFilter": "saturate(1.18) contrast(1.08) brightness(0.96)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(15, 23, 42, 0.24) 0%, rgba(99, 102, 241, 0.10) 38%, rgba(15, 23, 42, 0.42) 72%, rgba(9, 13, 31, 0.88) 100%)",
          "holoHue": "cosmic-starlight",
          "charScale": 0.94,
          "charBottomPct": 15,
          "charShadow": "drop-shadow(0 16px 26px rgba(15, 23, 42, 0.72)) drop-shadow(0 0 20px rgba(56, 189, 248, 0.52))",
          "particles": [
            "🚀",
            "🪐",
            "🌟",
            "✨"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": null
      },
      {
        "id": "swg_10",
        "slug": "todd",
        "num": "10",
        "cardNo": "NO. 010/010",
        "name": "淘淘",
        "enName": "Todd",
        "title": "钻地冒险工程侠",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/superwings/todd/renders/render.png",
        "render": "assets/characters/superwings/todd/renders/render.png",
        "scene": "assets/characters/superwings/todd/screenshots/scene.jpg",
        "sceneName": "苏格兰岩石山谷 · Scottish Highlands",
        "line": "钻进难题深处挖出宝藏！淘淘为你送上超级大拇指！",
        "voiceAudio": "audio/cards/superwings/swg_10.mp3",
        "maxVoiceAudio": "audio/cards/superwings/swg_10_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #291408 0%, #b45309 32%, #f59e0b 52%, #fde047 68%, #9a3412 86%, #1c0d05 100%)",
          "accentColor": "#d97706",
          "accentGlow": "rgba(217, 119, 6, 0.56)",
          "sceneFilter": "saturate(1.14) contrast(1.06) brightness(0.95)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(41, 20, 8, 0.24) 0%, rgba(217, 119, 6, 0.08) 38%, rgba(41, 20, 8, 0.42) 72%, rgba(24, 12, 5, 0.88) 100%)",
          "holoHue": "canyon-amber",
          "charScale": 1.06,
          "charBottomPct": 16,
          "charShadow": "drop-shadow(0 16px 24px rgba(41, 20, 8, 0.65)) drop-shadow(0 0 18px rgba(245, 158, 11, 0.48))",
          "particles": [
            "⛏️",
            "💎",
            "🪨",
            "✨"
          ],
          "liveMotion": "float-bounce"
        },
        "sketchfab": null
      }
    ]
  },
  {
    "id": "ultraman",
    "name": "奥特曼",
    "subtitle": "光之国英雄 · 迪迦传奇",
    "accent": "#D97706",
    "soft": "rgba(254, 243, 199, 0.9)",
    "glow": "rgba(217, 119, 6, 0.54)",
    "foilGrad": "linear-gradient(145deg, #FDE047 0%, #D97706 48%, #4C1D95 100%)",
    "voiceActor": {
      "name": "光之国巨人英雄声",
      "badge": "🎙️ 光之巨人声",
      "style": "浑厚燃情 · 光之战士"
    },
    "cards": [
      {
        "id": "ult_01",
        "slug": "ultraman_tiga",
        "num": "01",
        "cardNo": "NO. 001/010",
        "name": "迪迦奥特曼",
        "enName": "Ultraman Tiga",
        "title": "光之巨人 · 复合型",
        "rarity": "SSR",
        "baseRarity": "SSR",
        "rarityLabel": "SECRET RARE · 光之巨人实景闪卡",
        "img": "assets/characters/ultraman/ultraman_tiga/renders/render.png",
        "render": "assets/characters/ultraman/ultraman_tiga/renders/render.png",
        "scene": "assets/characters/ultraman/ultraman_tiga/screenshots/scene.jpg",
        "sceneName": "迪迦金字塔圣地 · Tiga's Pyramid",
        "line": "你也可以变成光！迪迦奥特曼为你点亮最耀眼的希望之光！",
        "voiceAudio": "audio/cards/ultraman/ult_01.mp3",
        "maxVoiceAudio": "audio/cards/ultraman/ult_01_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #2e1065 0%, #4c1d95 22%, #dc2626 46%, #f59e0b 68%, #fde047 84%, #4c1d95 100%)",
          "accentColor": "#f59e0b",
          "accentGlow": "rgba(250, 204, 21, 0.75)",
          "sceneFilter": "saturate(1.18) contrast(1.08) brightness(0.92)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(46, 16, 101, 0.30) 0%, rgba(124, 58, 237, 0.10) 36%, rgba(127, 29, 29, 0.32) 70%, rgba(15, 7, 36, 0.88) 100%)",
          "holoHue": "tiga-light",
          "charScale": 0.96,
          "charBottomPct": 12,
          "charShadow": "drop-shadow(0 18px 28px rgba(15, 7, 36, 0.78)) drop-shadow(0 0 22px rgba(253, 224, 71, 0.65)) drop-shadow(0 0 12px rgba(167, 139, 250, 0.55))",
          "particles": [
            "✨",
            "⚡",
            "🌟",
            "💫"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": {
          "uid": "2d62138f99684ab783d1c212b6b6ad42",
          "title": "Ultraman Tiga",
          "author": "aquanort",
          "animationCount": 1,
          "embedUrl": "https://sketchfab.com/models/2d62138f99684ab783d1c212b6b6ad42/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/ultraman-tiga-2d62138f99684ab783d1c212b6b6ad42"
        }
      },
      {
        "id": "ult_02",
        "slug": "ultraman_zero",
        "num": "02",
        "cardNo": "NO. 002/010",
        "name": "赛罗奥特曼",
        "enName": "Ultraman Zero",
        "title": "光之国最强战士",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/ultraman/ultraman_zero/renders/render.png",
        "render": "assets/characters/ultraman/ultraman_zero/renders/render.png",
        "scene": "assets/characters/ultraman/ultraman_zero/screenshots/scene.jpg",
        "sceneName": "宇宙警备队总部 · Space Garrison HQ",
        "line": "你还早两万年呢！不过这道题你答得太帅了，赛罗给你点赞！",
        "voiceAudio": "audio/cards/ultraman/ult_02.mp3",
        "maxVoiceAudio": "audio/cards/ultraman/ult_02_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #0b193d 0%, #1d4ed8 30%, #dc2626 54%, #38bdf8 74%, #1e3a8a 90%, #09132e 100%)",
          "accentColor": "#3b82f6",
          "accentGlow": "rgba(59, 130, 246, 0.60)",
          "sceneFilter": "saturate(1.14) contrast(1.08) brightness(0.90)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(11, 25, 61, 0.30) 0%, rgba(37, 99, 235, 0.08) 38%, rgba(15, 23, 42, 0.44) 72%, rgba(7, 15, 38, 0.88) 100%)",
          "holoHue": "zero-plasma",
          "charScale": 0.94,
          "charBottomPct": 13,
          "charShadow": "drop-shadow(0 16px 26px rgba(7, 15, 38, 0.72)) drop-shadow(0 0 18px rgba(56, 189, 248, 0.52))",
          "particles": [
            "⚡",
            "💥",
            "✨",
            "🌟"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": {
          "uid": "946279d05b3c40c6b4492bee8596f588",
          "title": "Zero Shining",
          "author": "Ultraman Dyna",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/946279d05b3c40c6b4492bee8596f588/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/zero-shining-946279d05b3c40c6b4492bee8596f588"
        }
      },
      {
        "id": "ult_03",
        "slug": "ultraman_dyna",
        "num": "03",
        "cardNo": "NO. 003/010",
        "name": "戴拿奥特曼",
        "enName": "Ultraman Dyna",
        "title": "闪亮奇迹战士",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/ultraman/ultraman_dyna/renders/render.png",
        "render": "assets/characters/ultraman/ultraman_dyna/renders/render.png",
        "scene": "assets/characters/ultraman/ultraman_dyna/screenshots/scene.jpg",
        "sceneName": "TPC 海上基地 · TPC Dive Hangar",
        "line": "真正的战斗现在才开始！戴拿奥特曼为你闪耀勇敢之星！",
        "voiceAudio": "audio/cards/ultraman/ult_03.mp3",
        "maxVoiceAudio": "audio/cards/ultraman/ult_03_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #0c1b47 0%, #2563eb 28%, #e11d48 52%, #facc15 72%, #1d4ed8 88%, #0a1538 100%)",
          "accentColor": "#2563eb",
          "accentGlow": "rgba(37, 99, 235, 0.58)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(0.92)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(12, 27, 71, 0.26) 0%, rgba(37, 99, 235, 0.08) 38%, rgba(12, 27, 71, 0.42) 72%, rgba(8, 16, 44, 0.88) 100%)",
          "holoHue": "dyna-flash",
          "charScale": 0.95,
          "charBottomPct": 12,
          "charShadow": "drop-shadow(0 16px 26px rgba(8, 16, 44, 0.72)) drop-shadow(0 0 18px rgba(96, 165, 250, 0.52))",
          "particles": [
            "🌟",
            "⚡",
            "✨",
            "💫"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": {
          "uid": "dc0873dbe26244fa967e53c4267557ac",
          "title": "Ultraman Dyna",
          "author": "aquanort",
          "animationCount": 1,
          "embedUrl": "https://sketchfab.com/models/dc0873dbe26244fa967e53c4267557ac/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/ultraman-dyna-dc0873dbe26244fa967e53c4267557ac"
        }
      },
      {
        "id": "ult_04",
        "slug": "ultraman_gaia",
        "num": "04",
        "cardNo": "NO. 004/010",
        "name": "盖亚奥特曼",
        "enName": "Ultraman Gaia",
        "title": "大地红光守护者",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/ultraman/ultraman_gaia/renders/render.png",
        "render": "assets/characters/ultraman/ultraman_gaia/renders/render.png",
        "scene": "assets/characters/ultraman/ultraman_gaia/screenshots/scene.jpg",
        "sceneName": "大地蔚蓝行星 · Planet Earth (Gaia)",
        "line": "汇聚大地的力量！盖亚奥特曼称赞你沉着又聪明！",
        "voiceAudio": "audio/cards/ultraman/ult_04.mp3",
        "maxVoiceAudio": "audio/cards/ultraman/ult_04_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #3b0808 0%, #dc2626 30%, #f59e0b 54%, #18181b 72%, #b91c1c 88%, #270505 100%)",
          "accentColor": "#dc2626",
          "accentGlow": "rgba(220, 38, 38, 0.60)",
          "sceneFilter": "saturate(1.18) contrast(1.08) brightness(0.92)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(15, 23, 42, 0.28) 0%, rgba(220, 38, 38, 0.08) 38%, rgba(45, 10, 10, 0.42) 72%, rgba(24, 5, 5, 0.88) 100%)",
          "holoHue": "gaia-earth",
          "charScale": 0.95,
          "charBottomPct": 12,
          "charShadow": "drop-shadow(0 16px 26px rgba(38, 6, 6, 0.76)) drop-shadow(0 0 18px rgba(245, 158, 11, 0.54))",
          "particles": [
            "🔥",
            "⚡",
            "🌍",
            "✨"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": {
          "uid": "9300eb3ffa924c55a0d25c8311946ffd",
          "title": "Ultraman Gaia",
          "author": "aquanort",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/9300eb3ffa924c55a0d25c8311946ffd/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/ultraman-gaia-9300eb3ffa924c55a0d25c8311946ffd"
        }
      },
      {
        "id": "ult_05",
        "slug": "ultraman_z",
        "num": "05",
        "cardNo": "NO. 005/010",
        "name": "泽塔奥特曼",
        "enName": "Ultraman Z",
        "title": "热血超级战士",
        "rarity": "SR",
        "baseRarity": "SR",
        "rarityLabel": "SUPER RARE · 实景动态闪卡",
        "img": "assets/characters/ultraman/ultraman_z/renders/render.png",
        "render": "assets/characters/ultraman/ultraman_z/renders/render.png",
        "scene": "assets/characters/ultraman/ultraman_z/screenshots/scene.jpg",
        "sceneName": "璀璨地球轨道 · Earth Space Orbit",
        "line": "请大声喊出我的名字！泽塔奥特曼觉得你简直是超级学霸！",
        "voiceAudio": "audio/cards/ultraman/ult_05.mp3",
        "maxVoiceAudio": "audio/cards/ultraman/ult_05_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #082f49 0%, #0284c7 30%, #38bdf8 52%, #e0f2fe 68%, #0369a1 86%, #062135 100%)",
          "accentColor": "#0ea5e9",
          "accentGlow": "rgba(14, 165, 233, 0.62)",
          "sceneFilter": "saturate(1.16) contrast(1.08) brightness(0.92)",
          "scenePosition": "center 42%",
          "sceneOverlay": "linear-gradient(180deg, rgba(8, 47, 73, 0.26) 0%, rgba(14, 165, 233, 0.08) 38%, rgba(8, 47, 73, 0.42) 72%, rgba(5, 27, 46, 0.88) 100%)",
          "holoHue": "z-ultra",
          "charScale": 0.96,
          "charBottomPct": 12,
          "charShadow": "drop-shadow(0 16px 26px rgba(5, 27, 46, 0.78)) drop-shadow(0 0 20px rgba(56, 189, 248, 0.60))",
          "particles": [
            "⚡",
            "💠",
            "✨",
            "🌟"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": null
      },
      {
        "id": "ult_06",
        "slug": "ultraman",
        "num": "06",
        "cardNo": "NO. 006/010",
        "name": "初代奥特曼",
        "enName": "Ultraman",
        "title": "光之国初代英雄",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/ultraman/ultraman/renders/render.png",
        "render": "assets/characters/ultraman/ultraman/renders/render.png",
        "scene": "assets/characters/ultraman/ultraman/screenshots/scene.jpg",
        "sceneName": "M78 光之国水晶都市 · Land of Light",
        "line": "来自 M78 星云的赞美！初代奥特曼为你发射胜利光线！",
        "voiceAudio": "audio/cards/ultraman/ult_06.mp3",
        "maxVoiceAudio": "audio/cards/ultraman/ult_06_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #3f0a0a 0%, #dc2626 30%, #e2e8f0 52%, #10b981 70%, #b91c1c 88%, #260606 100%)",
          "accentColor": "#ef4444",
          "accentGlow": "rgba(239, 68, 68, 0.55)",
          "sceneFilter": "saturate(1.18) contrast(1.06) brightness(0.90)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(6, 78, 59, 0.28) 0%, rgba(16, 185, 129, 0.08) 38%, rgba(30, 27, 46, 0.42) 72%, rgba(15, 10, 24, 0.88) 100%)",
          "holoHue": "m78-classic",
          "charScale": 0.95,
          "charBottomPct": 12,
          "charShadow": "drop-shadow(0 16px 24px rgba(24, 8, 8, 0.74)) drop-shadow(0 0 18px rgba(248, 113, 113, 0.48))",
          "particles": [
            "✨",
            "⭐",
            "💫",
            "🌟"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": {
          "uid": "394da5473c9f414f8e71f599b90d5dc1",
          "title": "Ultraman (Override 2 Ultraman Deluxe Edition)",
          "author": "Zeztz777",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/394da5473c9f414f8e71f599b90d5dc1/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/ultraman-override-2-ultraman-deluxe-edition-394da5473c9f414f8e71f599b90d5dc1"
        }
      },
      {
        "id": "ult_07",
        "slug": "ultraseven",
        "num": "07",
        "cardNo": "NO. 007/010",
        "name": "赛文奥特曼",
        "enName": "Ultraseven",
        "title": "冰斧红族英雄",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/ultraman/ultraseven/renders/render.png",
        "render": "assets/characters/ultraman/ultraseven/renders/render.png",
        "scene": "assets/characters/ultraman/ultraseven/screenshots/scene.jpg",
        "sceneName": "等离子火花塔 · Plasma Spark Tower",
        "line": "冷静观察才能克敌制胜！赛文奥特曼为你送上满分肯定！",
        "voiceAudio": "audio/cards/ultraman/ult_07.mp3",
        "maxVoiceAudio": "audio/cards/ultraman/ult_07_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #450a0a 0%, #b91c1c 32%, #cbd5e1 52%, #22c55e 70%, #991b1b 88%, #2a0606 100%)",
          "accentColor": "#dc2626",
          "accentGlow": "rgba(220, 38, 38, 0.55)",
          "sceneFilter": "saturate(1.16) contrast(1.06) brightness(0.92)",
          "scenePosition": "center 38%",
          "sceneOverlay": "linear-gradient(180deg, rgba(5, 46, 22, 0.26) 0%, rgba(34, 197, 94, 0.08) 38%, rgba(55, 12, 12, 0.42) 72%, rgba(28, 6, 6, 0.88) 100%)",
          "holoHue": "seven-crimson",
          "charScale": 0.95,
          "charBottomPct": 12,
          "charShadow": "drop-shadow(0 16px 24px rgba(42, 6, 6, 0.72)) drop-shadow(0 0 16px rgba(74, 222, 128, 0.45))",
          "particles": [
            "⚡",
            "✨",
            "🌟",
            "💫"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": {
          "uid": "ebfaf719cdc14d78be0f2cbc7bf735a0",
          "title": "Ultraman seven",
          "author": "Craft Tama",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/ebfaf719cdc14d78be0f2cbc7bf735a0/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/ultraman-seven-ebfaf719cdc14d78be0f2cbc7bf735a0"
        }
      },
      {
        "id": "ult_08",
        "slug": "ultraman_mebius",
        "num": "08",
        "cardNo": "NO. 008/010",
        "name": "梦比优斯奥特曼",
        "enName": "Ultraman Mebius",
        "title": "宇宙警备队新星",
        "rarity": "R",
        "baseRarity": "R",
        "rarityLabel": "RARE · 实景动态闪卡",
        "img": "assets/characters/ultraman/ultraman_mebius/renders/render.png",
        "render": "assets/characters/ultraman/ultraman_mebius/renders/render.png",
        "scene": "assets/characters/ultraman/ultraman_mebius/screenshots/scene.jpg",
        "sceneName": "GUYS 凤凰巢基地 · Phoenix Nest",
        "line": "牵绊就是无限力量！梦比优斯为你点燃灿烂的勇气火花！",
        "voiceAudio": "audio/cards/ultraman/ult_08.mp3",
        "maxVoiceAudio": "audio/cards/ultraman/ult_08_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #431407 0%, #dc2626 30%, #f97316 52%, #fde047 70%, #b91c1c 88%, #2b0904 100%)",
          "accentColor": "#f97316",
          "accentGlow": "rgba(249, 115, 22, 0.56)",
          "sceneFilter": "saturate(1.14) contrast(1.06) brightness(0.92)",
          "scenePosition": "center 45%",
          "sceneOverlay": "linear-gradient(180deg, rgba(67, 20, 7, 0.26) 0%, rgba(249, 115, 22, 0.08) 38%, rgba(67, 20, 7, 0.42) 72%, rgba(32, 9, 4, 0.88) 100%)",
          "holoHue": "mebius-flame",
          "charScale": 0.95,
          "charBottomPct": 12,
          "charShadow": "drop-shadow(0 16px 24px rgba(45, 12, 4, 0.72)) drop-shadow(0 0 18px rgba(251, 146, 60, 0.52))",
          "particles": [
            "🔥",
            "✨",
            "🌟",
            "💫"
          ],
          "liveMotion": "magic-hover"
        },
        "sketchfab": {
          "uid": "eba229bcb1b74442bbf1578ec85d66fd",
          "title": "Ultraman Mebius Phoenix Brave",
          "author": "streak",
          "animationCount": 0,
          "embedUrl": "https://sketchfab.com/models/eba229bcb1b74442bbf1578ec85d66fd/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/ultraman-mebius-phoenix-brave-eba229bcb1b74442bbf1578ec85d66fd"
        }
      },
      {
        "id": "ult_09",
        "slug": "ultraman_orb",
        "num": "09",
        "cardNo": "NO. 009/010",
        "name": "欧布奥特曼",
        "enName": "Ultraman Orb",
        "title": "银河浪客光之英雄",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/ultraman/ultraman_orb/renders/render.png",
        "render": "assets/characters/ultraman/ultraman_orb/renders/render.png",
        "scene": "assets/characters/ultraman/ultraman_orb/screenshots/scene.jpg",
        "sceneName": "行星 O-50 战士之巅 · Planet O-50",
        "line": "借用智慧的光芒吧！欧布奥特曼为你吹响胜利的旋律！",
        "voiceAudio": "audio/cards/ultraman/ult_09.mp3",
        "maxVoiceAudio": "audio/cards/ultraman/ult_09_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #18181b 0%, #be123c 30%, #e2e8f0 52%, #38bdf8 70%, #881337 88%, #09090b 100%)",
          "accentColor": "#e11d48",
          "accentGlow": "rgba(225, 29, 72, 0.55)",
          "sceneFilter": "saturate(1.15) contrast(1.08) brightness(0.92)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(24, 24, 27, 0.30) 0%, rgba(56, 189, 248, 0.08) 38%, rgba(24, 24, 27, 0.44) 72%, rgba(9, 9, 11, 0.88) 100%)",
          "holoHue": "orb-origin",
          "charScale": 0.96,
          "charBottomPct": 12,
          "charShadow": "drop-shadow(0 16px 24px rgba(9, 9, 11, 0.74)) drop-shadow(0 0 18px rgba(56, 189, 248, 0.48))",
          "particles": [
            "💫",
            "⚡",
            "✨",
            "🌟"
          ],
          "liveMotion": "regal-glide"
        },
        "sketchfab": null
      },
      {
        "id": "ult_10",
        "slug": "ultraman_geed",
        "num": "10",
        "cardNo": "NO. 010/010",
        "name": "捷德奥特曼",
        "enName": "Ultraman Geed",
        "title": "改写命运光之子",
        "rarity": "N",
        "baseRarity": "N",
        "rarityLabel": "NORMAL · 实景典藏普通卡",
        "img": "assets/characters/ultraman/ultraman_geed/renders/render.png",
        "render": "assets/characters/ultraman/ultraman_geed/renders/render.png",
        "scene": "assets/characters/ultraman/ultraman_geed/screenshots/scene.jpg",
        "sceneName": "宇宙极光怪兽墓场 · Monster Graveyard",
        "line": "遇到困难绝不放弃！捷德奥特曼为你欢呼，你真是小英雄！",
        "voiceAudio": "audio/cards/ultraman/ult_10.mp3",
        "maxVoiceAudio": "audio/cards/ultraman/ult_10_max.mp3",
        "visual": {
          "frameGradient": "linear-gradient(145deg, #1f0510 0%, #9f1239 28%, #18181b 50%, #38bdf8 70%, #be123c 88%, #0f0308 100%)",
          "accentColor": "#f43f5e",
          "accentGlow": "rgba(244, 63, 94, 0.58)",
          "sceneFilter": "saturate(1.18) contrast(1.08) brightness(0.92)",
          "scenePosition": "center 40%",
          "sceneOverlay": "linear-gradient(180deg, rgba(12, 24, 38, 0.28) 0%, rgba(190, 18, 60, 0.08) 38%, rgba(24, 10, 20, 0.44) 72%, rgba(12, 4, 10, 0.88) 100%)",
          "holoHue": "geed-primitive",
          "charScale": 0.96,
          "charBottomPct": 12,
          "charShadow": "drop-shadow(0 16px 26px rgba(15, 3, 8, 0.78)) drop-shadow(0 0 18px rgba(244, 63, 94, 0.55))",
          "particles": [
            "⚡",
            "🔥",
            "✨",
            "⭐"
          ],
          "liveMotion": "hero-breath"
        },
        "sketchfab": {
          "uid": "af003083fc5f443c880cb3974a39a969",
          "title": "Ultraman Geed",
          "author": "See ya next time..",
          "animationCount": 1,
          "embedUrl": "https://sketchfab.com/models/af003083fc5f443c880cb3974a39a969/embed?autostart=1&transparent=1&ui_infos=0&ui_stop=0&ui_watermark=0&ui_hint=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_fullscreen=0&ui_annotations=0&autospin=0.25",
          "modelUrl": "https://sketchfab.com/3d-models/ultraman-geed-af003083fc5f443c880cb3974a39a969"
        }
      }
    ]
  }
];

  const ALL_CARDS = [];
  const CARD_MAP = {};
  const PACK_MAP = {};

  for (const pack of PACKS) {
    PACK_MAP[pack.id] = pack;
    for (const c of pack.cards) {
      const enriched = Object.assign({}, c, { packId: pack.id, packName: pack.name });
      ALL_CARDS.push(enriched);
      CARD_MAP[c.id] = enriched;
    }
  }

  function resolveImg(rel) {
    if (!rel) return '';
    const pathname = (typeof location !== 'undefined' && location && location.pathname) ? location.pathname : '';
    const inSubdir = /\/games\//.test(pathname);
    return (inSubdir ? '../' : '') + rel;
  }

  function resolveCard(cardOrId) {
    if (!cardOrId) return null;
    if (typeof cardOrId === 'string') return CARD_MAP[cardOrId] || null;
    if (typeof cardOrId === 'object') {
      if (cardOrId.id && CARD_MAP[cardOrId.id]) return CARD_MAP[cardOrId.id];
      return cardOrId;
    }
    return null;
  }

  function dispatchLabEvent(name, detail) {
    try {
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent(name, { detail }));
      }
    } catch (_) {}
  }

  function loadCollection() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveCollection(map) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map || {}));
    } catch (_) {}
  }

  function normalizeProgression(raw) {
    const obj = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const stars = Math.max(0, Math.floor(Number(obj.stars) || 0));
    const totalStarsEarned = Number.isFinite(Number(obj.totalStarsEarned))
      ? Math.max(0, Math.floor(Number(obj.totalStarsEarned)))
      : stars;
    const tiers = (obj.tiers && typeof obj.tiers === 'object' && !Array.isArray(obj.tiers)) ? Object.assign({}, obj.tiers) : {};
    const history = Array.isArray(obj.history) ? obj.history.slice(-80) : [];
    return { stars, totalStarsEarned, tiers, history };
  }

  function saveProgression(prog) {
    const clean = normalizeProgression(prog);
    try {
      localStorage.setItem(PROGRESSION_KEY, JSON.stringify(clean));
    } catch (_) {}
    return clean;
  }

  function loadProgression() {
    try {
      const raw = localStorage.getItem(PROGRESSION_KEY);
      if (raw == null) {
        const col = loadCollection();
        let totalPastDraws = 0;
        for (const c of ALL_CARDS) {
          const n = Math.max(0, Math.floor(Number(col[c.id] || 0)));
          if (n > 0) totalPastDraws += n;
        }
        const migrated = {
          stars: totalPastDraws,
          totalStarsEarned: totalPastDraws,
          tiers: {},
          history: [],
        };
        saveProgression(migrated);
        return migrated;
      }
      return normalizeProgression(JSON.parse(raw));
    } catch (_) {
      return { stars: 0, totalStarsEarned: 0, tiers: {}, history: [] };
    }
  }

  // 脚本初始化时执行一次幂等迁移，避免旧档案首次触发单卡写入时被重复计星
  if (typeof localStorage !== 'undefined') {
    loadProgression();
  }

  function getCount(cardId) {
    const col = loadCollection();
    return Math.max(0, Math.floor(Number(col[cardId] || 0)));
  }

  function rarityRank(r) {
    if (r === 'MAX') return 5;
    if (r === 'SSR') return 4;
    if (r === 'SR') return 3;
    if (r === 'R') return 2;
    if (r === 'N') return 1;
    return 1;
  }

  function getNextTier(tier) {
    const idx = TIER_ORDER.indexOf(tier);
    if (idx < 0 || idx >= TIER_ORDER.length - 1) return null;
    return TIER_ORDER[idx + 1];
  }

  function getBaseRarity(cardOrId) {
    const card = resolveCard(cardOrId);
    if (!card) return 'R';
    return card.baseRarity || card.rarity || 'R';
  }

  function getEffectiveRarity(cardOrId, progOverride) {
    const card = resolveCard(cardOrId);
    if (!card) return 'R';
    const base = card.baseRarity || card.rarity || 'R';
    const prog = progOverride || loadProgression();
    const upgraded = prog && prog.tiers ? prog.tiers[card.id] : null;
    if (upgraded && TIER_META[upgraded] && rarityRank(upgraded) > rarityRank(base)) {
      return upgraded;
    }
    return base;
  }

  function getFoilType(cardOrRarity) {
    let r = 'R';
    if (typeof cardOrRarity === 'string') {
      if (TIER_META[cardOrRarity]) {
        r = cardOrRarity;
      } else if (CARD_MAP[cardOrRarity]) {
        r = getEffectiveRarity(cardOrRarity);
      } else {
        r = cardOrRarity;
      }
    } else if (cardOrRarity && typeof cardOrRarity === 'object') {
      r = (cardOrRarity._rarityOverride && TIER_META[cardOrRarity._rarityOverride])
        ? cardOrRarity._rarityOverride
        : getEffectiveRarity(cardOrRarity);
    }
    return (TIER_META[r] && TIER_META[r].foilType) || 'holo';
  }

  function getStars() {
    return loadProgression().stars;
  }

  function addStars(delta, reason) {
    const d = Math.trunc(Number(delta) || 0);
    const prog = loadProgression();
    const nextStars = Math.max(0, prog.stars + d);
    prog.stars = nextStars;
    if (d > 0) {
      prog.totalStarsEarned = Math.max(0, prog.totalStarsEarned + d);
    }
    saveProgression(prog);
    dispatchLabEvent('lab-stars-changed', {
      stars: nextStars,
      delta: d,
      reason: reason || '',
    });
    return nextStars;
  }

  function recordCardDrawReward(cardId) {
    const card = resolveCard(cardId);
    const base = card ? (card.baseRarity || card.rarity || 'R') : 'R';
    const starsAdded = (TIER_META[base] && TIER_META[base].starReward) || 1;
    const totalStars = addStars(starsAdded, `draw:${card ? card.id : String(cardId || '')}`);
    return { starsAdded, totalStars };
  }

  function getUpgradeStatus(cardId, colOverride, progOverride) {
    const card = resolveCard(cardId);
    const id = card ? card.id : String(cardId || '');
    const col = colOverride || loadCollection();
    const prog = progOverride || loadProgression();
    const count = Math.max(0, Math.floor(Number(col[id] || 0)));
    const unlocked = count > 0;
    const baseTier = card ? (card.baseRarity || card.rarity || 'R') : 'R';
    const currentTier = card ? getEffectiveRarity(card, prog) : baseTier;
    const nextTier = getNextTier(currentTier);
    const isMax = !nextTier;
    const dupHave = count;
    const dupNeed = DUP_UPGRADE_REQUIRED;
    const dupConsume = DUP_UPGRADE_CONSUME;
    const starsHave = prog.stars;
    const starCost = nextTier ? Number(STAR_UPGRADE_COSTS[currentTier] || 0) : 0;
    const canUpgradeByDup = Boolean(card && unlocked && !isMax && dupHave >= dupNeed);
    const canUpgradeByStars = Boolean(card && unlocked && !isMax && starCost > 0 && starsHave >= starCost);
    const canUpgrade = canUpgradeByDup || canUpgradeByStars;
    const recommendedMethod = canUpgradeByDup
      ? 'dup'
      : (canUpgradeByStars ? 'stars' : null);

    return {
      cardId: id,
      unlocked,
      count,
      baseTier,
      currentTier,
      nextTier,
      isMax,
      dupHave,
      dupNeed,
      dupConsume,
      canUpgradeByDup,
      starsHave,
      starCost,
      canUpgradeByStars,
      canUpgrade,
      recommendedMethod,
    };
  }

  function upgradeCard(cardId, method) {
    const card = resolveCard(cardId);
    if (!card) return { ok: false, reason: 'invalid_card' };

    const col = loadCollection();
    const prog = loadProgression();
    const status = getUpgradeStatus(card.id, col, prog);

    if (!status.unlocked) return { ok: false, reason: 'not_unlocked' };
    if (status.isMax || !status.nextTier) return { ok: false, reason: 'already_max' };

    const reqMethod = method || 'auto';
    let chosenMethod = null;
    if (reqMethod === 'auto') {
      if (status.canUpgradeByDup) chosenMethod = 'dup';
      else if (status.canUpgradeByStars) chosenMethod = 'stars';
      else return { ok: false, reason: 'insufficient_resources' };
    } else if (reqMethod === 'dup') {
      if (!status.canUpgradeByDup) return { ok: false, reason: 'insufficient_duplicates' };
      chosenMethod = 'dup';
    } else if (reqMethod === 'stars') {
      if (!status.canUpgradeByStars) return { ok: false, reason: 'insufficient_stars' };
      chosenMethod = 'stars';
    } else {
      return { ok: false, reason: 'invalid_method' };
    }

    if (chosenMethod === 'dup') {
      col[card.id] = Math.max(1, status.count - DUP_UPGRADE_CONSUME);
    } else {
      prog.stars = Math.max(0, prog.stars - status.starCost);
    }

    prog.tiers[card.id] = status.nextTier;
    prog.history.push({
      at: Date.now(),
      cardId: card.id,
      fromTier: status.currentTier,
      toTier: status.nextTier,
      method: chosenMethod,
      cost: chosenMethod === 'dup' ? DUP_UPGRADE_CONSUME : status.starCost,
    });
    if (prog.history.length > 80) {
      prog.history = prog.history.slice(-80);
    }

    saveCollection(col);
    saveProgression(prog);

    if (chosenMethod === 'stars') {
      dispatchLabEvent('lab-stars-changed', {
        stars: prog.stars,
        delta: -status.starCost,
        reason: `upgrade:${card.id}:${status.nextTier}`,
      });
    }

    const detail = {
      card,
      pack: PACK_MAP[card.packId] || null,
      fromTier: status.currentTier,
      toTier: status.nextTier,
      method: chosenMethod,
      remainingCount: Math.max(0, Math.floor(Number(col[card.id] || 0))),
      remainingStars: prog.stars,
    };

    dispatchLabEvent('lab-card-upgraded', detail);

    return Object.assign({ ok: true }, detail);
  }

  function getCardVoiceAudio(cardOrId, tierOverride) {
    const card = resolveCard(cardOrId);
    if (!card) return '';
    const tier = tierOverride || getEffectiveRarity(card);
    const rel = (tier === 'MAX' && card.maxVoiceAudio) ? card.maxVoiceAudio : (card.voiceAudio || '');
    return resolveImg(rel);
  }

  function getCardSpokenLine(cardOrId, tierOverride) {
    const card = resolveCard(cardOrId);
    if (!card) return '';
    const tier = tierOverride || getEffectiveRarity(card);
    if (tier === 'MAX' && typeof window !== 'undefined' && window.LabMaxRegistry && typeof window.LabMaxRegistry.getMeta === 'function') {
      const meta = window.LabMaxRegistry.getMeta(card.id);
      if (meta && meta.maxLine) return meta.maxLine;
    }
    return card.line || '';
  }

  function getPackVoiceActor(packId) {
    const pack = packId && PACK_MAP[packId];
    return (pack && pack.voiceActor) || PACK_VOICE_ACTORS[packId] || null;
  }

  function getStats() {
    const col = loadCollection();
    const prog = loadProgression();
    let uniqueCount = 0;
    let totalDraws = 0;
    let maxCount = 0;
    let upgradableCount = 0;
    const byPack = {};
    const byTier = { N: 0, R: 0, SR: 0, SSR: 0, MAX: 0 };

    for (const pack of PACKS) {
      let packUnique = 0;
      let packMax = 0;
      let packUpgradable = 0;
      for (const c of pack.cards) {
        const n = Math.max(0, Math.floor(Number(col[c.id] || 0)));
        if (n > 0) {
          uniqueCount += 1;
          packUnique += 1;
          totalDraws += n;
          const eff = getEffectiveRarity(c.id, prog);
          if (Object.prototype.hasOwnProperty.call(byTier, eff)) {
            byTier[eff] += 1;
          }
          if (eff === 'MAX') {
            maxCount += 1;
            packMax += 1;
          }
          const st = getUpgradeStatus(c.id, col, prog);
          if (st.canUpgrade) {
            upgradableCount += 1;
            packUpgradable += 1;
          }
        }
      }
      byPack[pack.id] = {
        unique: packUnique,
        total: pack.cards.length,
        maxCount: packMax,
        upgradableCount: packUpgradable,
      };
    }

    return {
      uniqueCount,
      totalCards: ALL_CARDS.length,
      totalDraws,
      stars: prog.stars,
      totalStarsEarned: prog.totalStarsEarned,
      maxCount,
      upgradableCount,
      byPack,
      byTier,
      collection: col,
      tiers: Object.assign({}, prog.tiers),
    };
  }

  // 10 大主题专属特效卡背体系（零外网依赖、轻量化矢量金属浮雕，兼顾 2017 iPad Pro 满帧流畅）
  const PACK_BACK_THEMES = {
    labrador: {
      code: 'SAFETY GUARD · S01',
      badge: '森林警徽守护',
      bg: 'radial-gradient(circle at 50% 42%, #1D3E8A 0%, #0F2354 58%, #08122E 100%)',
      accent: '#60A5FA',
      accentSoft: 'rgba(96, 165, 250, 0.28)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <circle cx="90" cy="90" r="72" stroke="rgba(147,197,253,0.22)" stroke-width="1.2" stroke-dasharray="4 5"/>
        <circle cx="90" cy="90" r="54" stroke="rgba(250,204,21,0.34)" stroke-width="1.4"/>
        <path d="M90 28 L134 46 V88 C134 118 114 140 90 152 C66 140 46 118 46 88 V46 Z" fill="rgba(37,99,235,0.34)" stroke="#FACC15" stroke-width="2.2"/>
        <path d="M90 54 L99 76 L123 78 L104 93 L110 116 L90 103 L70 116 L76 93 L57 78 L81 76 Z" fill="#FDE047" fill-opacity="0.92"/>
        <line x1="20" y1="90" x2="40" y2="90" stroke="rgba(147,197,253,0.45)" stroke-width="1.5"/>
        <line x1="140" y1="90" x2="160" y2="90" stroke="rgba(147,197,253,0.45)" stroke-width="1.5"/>
      </svg>`,
    },
    teenieping: {
      code: 'HEART MAGIC · S02',
      badge: '甜心魔法星阵',
      bg: 'radial-gradient(circle at 50% 42%, #6B1D57 0%, #3B1036 58%, #1C081E 100%)',
      accent: '#F472B6',
      accentSoft: 'rgba(244, 114, 182, 0.34)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <circle cx="90" cy="90" r="70" stroke="rgba(249,168,212,0.26)" stroke-width="1.2" stroke-dasharray="3 5"/>
        <path d="M90 18 L104 76 L162 90 L104 104 L90 162 L76 104 L18 90 L76 76 Z" stroke="rgba(253,224,71,0.45)" stroke-width="1.3" fill="rgba(244,114,182,0.12)"/>
        <path d="M52 84 C36 66 26 78 34 94 C40 104 52 104 60 98" stroke="#FBCFE8" stroke-width="2" stroke-linecap="round"/>
        <path d="M128 84 C144 66 154 78 146 94 C140 104 128 104 120 98" stroke="#FBCFE8" stroke-width="2" stroke-linecap="round"/>
        <path d="M90 124 C90 124 54 101 54 77 C54 63 65 54 77 54 C84 54 88 58 90 63 C92 58 96 54 103 54 C115 54 126 63 126 77 C126 101 90 124 90 124 Z" fill="rgba(244,114,182,0.72)" stroke="#FEF08A" stroke-width="2.2"/>
        <circle cx="90" cy="84" r="9" fill="#FFF1F2" fill-opacity="0.88"/>
      </svg>`,
    },
    pawpatrol: {
      code: 'RESCUE TEAM · S03',
      badge: '汪汪救援盾徽',
      bg: 'radial-gradient(circle at 50% 42%, #8C2D0B 0%, #4A1809 58%, #220B05 100%)',
      accent: '#FB923C',
      accentSoft: 'rgba(251, 146, 60, 0.34)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <path d="M90 22 L144 44 L136 112 C132 134 112 150 90 158 C68 150 48 134 44 112 L36 44 Z" fill="rgba(234,88,12,0.34)" stroke="#FDBA74" stroke-width="2.4"/>
        <path d="M90 34 L132 51 L126 108 C123 125 107 139 90 146 C73 139 57 125 54 108 L48 51 Z" stroke="rgba(254,240,138,0.45)" stroke-width="1.2"/>
        <ellipse cx="90" cy="106" rx="22" ry="18" fill="#FEF08A" fill-opacity="0.92"/>
        <circle cx="65" cy="79" r="9.5" fill="#FEF08A" fill-opacity="0.92"/>
        <circle cx="82" cy="68" r="9.5" fill="#FEF08A" fill-opacity="0.92"/>
        <circle cx="98" cy="68" r="9.5" fill="#FEF08A" fill-opacity="0.92"/>
        <circle cx="115" cy="79" r="9.5" fill="#FEF08A" fill-opacity="0.92"/>
      </svg>`,
    },
    disney: {
      code: 'DREAM CASTLE · S04',
      badge: '星梦童话城堡',
      bg: 'radial-gradient(circle at 50% 40%, #2E3484 0%, #191C4D 58%, #0B0D28 100%)',
      accent: '#818CF8',
      accentSoft: 'rgba(129, 140, 248, 0.34)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <path d="M24 108 C42 48 124 34 156 64" stroke="#FDE68A" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/>
        <path d="M154 60 L158 68 L166 70 L158 73 L154 81 L151 73 L143 70 L151 68 Z" fill="#FEF08A"/>
        <path d="M52 138 V96 H64 V74 L70 58 L76 74 V96 H82 V64 L90 42 L98 64 V96 H104 V74 L110 58 L116 74 V96 H128 V138 Z" fill="rgba(165,180,252,0.34)" stroke="#E0E7FF" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M80 138 V116 C80 110 84 106 90 106 C96 106 100 110 100 116 V138 Z" fill="#1E1B4B" stroke="#FDE68A" stroke-width="1.4"/>
        <circle cx="44" cy="60" r="3" fill="#FEF08A"/>
        <circle cx="136" cy="48" r="2.5" fill="#C7D2FE"/>
      </svg>`,
    },
    sanrio: {
      code: 'CLOUD FAMILY · S05',
      badge: '云朵蝴蝶结家族',
      bg: 'radial-gradient(circle at 50% 42%, #0C5A8A 0%, #0D3558 58%, #071D33 100%)',
      accent: '#38BDF8',
      accentSoft: 'rgba(56, 189, 248, 0.32)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <circle cx="90" cy="90" r="68" stroke="rgba(186,230,253,0.26)" stroke-width="1.2" stroke-dasharray="3 5"/>
        <path d="M52 122 H128 C140 122 148 114 148 103 C148 93 140 85 130 85 C127 72 115 62 100 62 C87 62 76 70 72 81 C69 80 66 79 62 79 C49 79 38 89 38 102 C38 113 44 122 52 122 Z" fill="rgba(186,230,253,0.26)" stroke="#BAE6FD" stroke-width="2"/>
        <ellipse cx="72" cy="90" rx="16" ry="11" transform="rotate(-14 72 90)" fill="#F472B6" fill-opacity="0.82" stroke="#FCE7F3" stroke-width="1.6"/>
        <ellipse cx="108" cy="90" rx="16" ry="11" transform="rotate(14 108 90)" fill="#F472B6" fill-opacity="0.82" stroke="#FCE7F3" stroke-width="1.6"/>
        <circle cx="90" cy="90" r="8.5" fill="#FDE047" stroke="#FFF" stroke-width="1.6"/>
      </svg>`,
    },
    mylittlepony: {
      code: 'HARMONY MAGIC · S06',
      badge: '友谊彩虹魔法阵',
      bg: 'radial-gradient(circle at 50% 42%, #5B218A 0%, #311254 58%, #160729 100%)',
      accent: '#C084FC',
      accentSoft: 'rgba(192, 132, 252, 0.34)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <path d="M32 122 A58 58 0 0 1 148 122" stroke="#F472B6" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
        <path d="M42 122 A48 48 0 0 1 138 122" stroke="#FACC15" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
        <path d="M52 122 A38 38 0 0 1 128 122" stroke="#38BDF8" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
        <path d="M90 42 L99 78 L135 87 L99 96 L90 132 L81 96 L45 87 L81 78 Z" fill="#FDE047" fill-opacity="0.92" stroke="#FFF" stroke-width="1.5"/>
        <circle cx="54" cy="54" r="4" fill="#F472B6"/>
        <circle cx="126" cy="54" r="4" fill="#38BDF8"/>
      </svg>`,
    },
    peppapig: {
      code: 'SUNNY PUDDLE · S07',
      badge: '晴日泥坑彩虹',
      bg: 'radial-gradient(circle at 50% 42%, #8F1D48 0%, #52102B 58%, #260715 100%)',
      accent: '#FB7185',
      accentSoft: 'rgba(251, 113, 133, 0.34)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <circle cx="128" cy="54" r="15" fill="#FDE047" fill-opacity="0.9"/>
        <path d="M36 108 A54 54 0 0 1 144 108" stroke="#FB7185" stroke-width="6" stroke-linecap="round"/>
        <path d="M46 108 A44 44 0 0 1 134 108" stroke="#FACC15" stroke-width="6" stroke-linecap="round"/>
        <path d="M56 108 A34 34 0 0 1 124 108" stroke="#38BDF8" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="90" cy="132" rx="46" ry="13" fill="rgba(253,224,71,0.28)" stroke="#FDE68A" stroke-width="1.8"/>
        <circle cx="64" cy="126" r="3.5" fill="#FDE68A"/>
        <circle cx="116" cy="124" r="4" fill="#FBCFE8"/>
      </svg>`,
    },
    bluey: {
      code: 'HEELER PLAY · S08',
      badge: '布里斯班快乐气球',
      bg: 'radial-gradient(circle at 50% 42%, #0C5E9E 0%, #0A3764 58%, #051A36 100%)',
      accent: '#38BDF8',
      accentSoft: 'rgba(56, 189, 248, 0.34)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <circle cx="90" cy="90" r="70" stroke="rgba(125,211,252,0.26)" stroke-width="1.2" stroke-dasharray="4 5"/>
        <circle cx="132" cy="48" r="12" fill="#FDE047" fill-opacity="0.9"/>
        <ellipse cx="90" cy="78" rx="30" ry="36" fill="rgba(251,113,133,0.82)" stroke="#FEF08A" stroke-width="2.2"/>
        <ellipse cx="79" cy="64" rx="7" ry="12" transform="rotate(-18 79 64)" fill="rgba(255,255,255,0.42)"/>
        <path d="M84 114 L96 114 L90 122 Z" fill="#FDE047"/>
        <path d="M90 122 C84 134 98 142 88 156" stroke="#BAE6FD" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="48" cy="60" r="3.5" fill="#7DD3FC"/>
        <circle cx="134" cy="116" r="4" fill="#FDE68A"/>
      </svg>`,
    },
    superwings: {
      code: 'WORLD AIRPORT · S09',
      badge: '环球飞侠航线徽',
      bg: 'radial-gradient(circle at 50% 42%, #8F1722 0%, #520D17 58%, #25050B 100%)',
      accent: '#F87171',
      accentSoft: 'rgba(248, 113, 113, 0.34)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <circle cx="90" cy="90" r="66" stroke="rgba(252,165,165,0.28)" stroke-width="1.3" stroke-dasharray="4 4"/>
        <circle cx="90" cy="90" r="44" fill="rgba(56,189,248,0.18)" stroke="#7DD3FC" stroke-width="1.8"/>
        <ellipse cx="90" cy="90" rx="22" ry="44" stroke="rgba(186,230,253,0.45)" stroke-width="1.2"/>
        <line x1="46" y1="90" x2="134" y2="90" stroke="rgba(186,230,253,0.45)" stroke-width="1.2"/>
        <path d="M26 98 L78 82 L90 44 L102 82 L154 98 L104 104 L90 132 L76 104 Z" fill="rgba(239,68,68,0.85)" stroke="#FEF08A" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="90" cy="90" r="7" fill="#FEF08A"/>
      </svg>`,
    },
    ultraman: {
      code: 'LAND OF LIGHT · S10',
      badge: '光之巨人彩色计时器',
      bg: 'radial-gradient(circle at 50% 42%, #3B1B75 0%, #1F1147 56%, #0B061E 100%)',
      accent: '#FACC15',
      accentSoft: 'rgba(250, 204, 21, 0.36)',
      svg: `<svg class="gr-back-emblem-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <circle cx="90" cy="90" r="72" stroke="rgba(253,224,71,0.28)" stroke-width="1.2" stroke-dasharray="3 5"/>
        <path d="M90 16 L98 66 L160 52 L114 90 L160 128 L98 114 L90 164 L82 114 L20 128 L66 90 L20 52 L82 66 Z" fill="rgba(250,204,21,0.12)" stroke="rgba(253,224,71,0.42)" stroke-width="1.2"/>
        <path d="M40 58 L90 36 L140 58 L124 94 L90 144 L56 94 Z" fill="rgba(220,38,38,0.28)" stroke="#FACC15" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M90 54 L114 90 L90 126 L66 90 Z" fill="rgba(56,189,248,0.86)" stroke="#FEF08A" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M90 66 L103 90 L90 114 L77 90 Z" fill="#E0F2FE" fill-opacity="0.92"/>
      </svg>`,
    },
  };

  function getPackBackTheme(packId) {
    return PACK_BACK_THEMES[packId] || PACK_BACK_THEMES.disney;
  }

  const LIVE_PARTICLE_SLOTS = [
    { l: '11%', t: '17%', s: '15px', d: '3.0s', dl: '0s' },
    { l: '81%', t: '16%', s: '16px', d: '2.6s', dl: '0.45s' },
    { l: '82%', t: '68%', s: '14px', d: '3.3s', dl: '0.85s' },
    { l: '13%', t: '71%', s: '14px', d: '2.8s', dl: '1.2s' },
  ];

  let _ascFxUid = 0;

  function buildFallbackSSRLayerHTML(card) {
    _ascFxUid += 1;
    const u = _ascFxUid;
    const pack = (card && PACK_MAP[card.packId]) || null;
    const accent = (card && card.visual && card.visual.accentColor) || (pack && pack.accent) || '#38BDF8';
    return `<svg class="ssr-svg ssr-ascended-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="g-ssr-asc-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FDE047"/>
          <stop offset="50%" stop-color="${accent}"/>
          <stop offset="100%" stop-color="#FFFFFF"/>
        </linearGradient>
      </defs>
      <circle cx="130" cy="146" r="96" fill="none" stroke="url(#g-ssr-asc-${u})" stroke-width="1.6" stroke-dasharray="6 6" opacity="0.62"/>
      <polygon points="130,36 226,146 130,256 34,146" fill="none" stroke="url(#g-ssr-asc-${u})" stroke-width="1.5" opacity="0.54"/>
      <path d="M22 44 L54 44 L22 76 Z M238 44 L206 44 L238 76 Z M22 276 L54 276 L22 244 Z M238 276 L206 276 L238 244 Z" fill="url(#g-ssr-asc-${u})" opacity="0.45"/>
      <path class="ssr-twinkle-a" d="M130 22 L134 34 L146 38 L134 42 L130 54 L126 42 L114 38 L126 34 Z" fill="#FEF08A"/>
      <path class="ssr-twinkle-b" d="M40 132 L43 140 L51 143 L43 146 L40 154 L37 146 L29 143 L37 140 Z" fill="${accent}"/>
      <path class="ssr-twinkle-c" d="M220 132 L223 140 L231 143 L223 146 L220 154 L217 146 L209 143 L217 140 Z" fill="#FFFFFF"/>
    </svg>`;
  }

  // 构建统一的「专属动画实景 + 5 层立体 Live 镭射」画框样式变量（支持 opts.rarityOverride 与 MAX 至臻样式合并）
  function buildLiveVisualStyle(card, opts) {
    const o = opts || {};
    const v = (card && card.visual) || {};
    const bottomPx = Math.round((v.charBottomPct != null ? v.charBottomPct : 16) * 1.15);
    const parts = [
      `--frame-grad:${v.frameGradient || 'linear-gradient(135deg,#fde047,#f59e0b)'}`,
      `--card-glow:${v.accentGlow || 'rgba(250,204,21,0.45)'}`,
      `--scene-pos:${v.scenePosition || 'center 40%'}`,
      `--scene-filter:${v.sceneFilter || 'saturate(1.1) contrast(1.04)'}`,
      `--scene-overlay:${v.sceneOverlay || 'linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(15,23,42,0.68) 100%)'}`,
      `--char-scale:${v.charScale || 0.90}`,
      `--char-bottom:${bottomPx}px`,
      `--char-shadow:${v.charShadow || 'drop-shadow(0 12px 18px rgba(15,10,28,0.42))'}`,
    ];
    const effRarity = (o.rarityOverride && TIER_META[o.rarityOverride])
      ? o.rarityOverride
      : ((card && card._rarityOverride && TIER_META[card._rarityOverride])
        ? card._rarityOverride
        : getEffectiveRarity(card));
    if (effRarity === 'MAX' && card && typeof window !== 'undefined' && window.LabMaxRegistry && typeof window.LabMaxRegistry.getMaxStyleVars === 'function') {
      const extra = window.LabMaxRegistry.getMaxStyleVars(card.id);
      if (typeof extra === 'string' && extra.trim()) {
        parts.push(extra.trim().replace(/^;+|;+$/g, ''));
      } else if (extra && typeof extra === 'object') {
        for (const [k, val] of Object.entries(extra)) {
          if (val != null && val !== '') parts.push(`${k}:${val}`);
        }
      }
    }
    return parts.join(';');
  }

  // 构建统一的「专属动画实景 + 5 层立体 Live 镭射」画框内芯 HTML（供 cards.html / sound.js / live_card_demo.html 复用）
  function buildLiveLayersHTML(card, opts) {
    const o = opts || {};
    const v = (card && card.visual) || {};
    const effRarity = (o.rarityOverride && TIER_META[o.rarityOverride])
      ? o.rarityOverride
      : ((card && card._rarityOverride && TIER_META[card._rarityOverride])
        ? card._rarityOverride
        : getEffectiveRarity(card));
    const sceneUrl = resolveImg(card.scene);
    const renderUrl = resolveImg(card.render || card.img);
    const particlesHtml = (v.particles || ['✨', '⭐', '💫', '🌟']).slice(0, 4).map((ch, pi) => {
      const sl = LIVE_PARTICLE_SLOTS[pi];
      return `<span class="fg-p" style="--pl:${sl.l};--pt:${sl.t};--ps:${sl.s};--pd:${sl.d};--pdelay:${sl.dl};">${ch}</span>`;
    }).join('');
    const leftBadge = o.leftBadgeHtml !== undefined
      ? o.leftBadgeHtml
      : `<span class="live-pill-badge"><span class="live-pill-dot"></span>LIVE 实景</span>`;
    const defaultRightBadge = effRarity === 'MAX'
      ? `<span class="rarity-foil-pill MAX">👑 MAX 至臻</span>`
      : effRarity === 'N'
        ? `<span class="rarity-foil-pill N">普通卡</span>`
        : `<span class="rarity-foil-pill ${effRarity}">${effRarity} 闪卡</span>`;
    const rightBadge = o.rightBadgeHtml !== undefined
      ? o.rightBadgeHtml
      : defaultRightBadge;
    const showScenePill = o.showScenePill !== false;

    let tierFxLayerHtml = '';
    if (effRarity === 'MAX') {
      const maxInner = (typeof window !== 'undefined' && window.LabMaxRegistry && typeof window.LabMaxRegistry.buildMaxLayerHTML === 'function')
        ? (window.LabMaxRegistry.buildMaxLayerHTML(card.id) || '')
        : '';
      tierFxLayerHtml = `<div class="layer-max-fx" data-max-fx="${card.id}">${maxInner}</div>`;
    } else if (effRarity === 'SSR') {
      const regInner = (typeof window !== 'undefined' && window.LabSSRRegistry && typeof window.LabSSRRegistry.buildSSRLayerHTML === 'function')
        ? (window.LabSSRRegistry.buildSSRLayerHTML(card.id) || '')
        : '';
      const ssrInner = regInner || buildFallbackSSRLayerHTML(card);
      tierFxLayerHtml = `<div class="layer-ssr-fx" data-ssr-fx="${card.id}">${ssrInner}</div>`;
    }

    const maxCrownHtml = effRarity === 'MAX'
      ? `<span class="max-crown-crest" aria-hidden="true">👑</span>`
      : '';

    return `
      <div class="layer-scene">
        <img src="${sceneUrl}" alt="${card.sceneName || card.name}" loading="${o.eager ? 'eager' : 'lazy'}" />
        <div class="layer-scene-grade"></div>
        <div class="layer-scene-rays"></div>
      </div>
      <div class="layer-holo-foil"></div>
      <div class="layer-holo-etched"></div>
      <div class="layer-floor-shadow"></div>
      <div class="layer-subject">
        <img src="${renderUrl}" alt="${card.name}" loading="${o.eager ? 'eager' : 'lazy'}" />
      </div>
      ${tierFxLayerHtml}
      <div class="layer-fg-particles">${particlesHtml}</div>
      <div class="layer-glare"></div>
      ${leftBadge}
      ${maxCrownHtml}
      ${rightBadge}
      ${showScenePill ? `<span class="scene-bottom-pill">📍 ${card.sceneName || ''}</span>` : ''}
    `;
  }

  function pickWeightedCard(pool) {
    if (!pool || !pool.length) return ALL_CARDS[0];
    const weights = pool.map((c) => {
      const base = (c && (c.baseRarity || c.rarity)) || 'R';
      return Object.prototype.hasOwnProperty.call(DRAW_WEIGHTS, base) ? DRAW_WEIGHTS[base] : 30;
    });
    const sum = weights.reduce((a, b) => a + b, 0);
    if (sum <= 0) return pool[Math.floor(Math.random() * pool.length)];
    let r = Math.random() * sum;
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  // 随机抽取 1 张卡（N 34% / R 30% / SR 22% / SSR 14% / MAX 0%；options.save === false 时为试拆体验不入册）
  function drawOne(optionalPackId, options) {
    const shouldSave = !(options && options.save === false);
    const pool = optionalPackId && PACK_MAP[optionalPackId]
      ? PACK_MAP[optionalPackId].cards.map((c) => CARD_MAP[c.id])
      : ALL_CARDS;
    let picked = null;
    if (options && options.forceCardId && CARD_MAP[options.forceCardId]) {
      picked = CARD_MAP[options.forceCardId];
    } else if (options && options.guaranteeSSR) {
      const ssrPool = pool.filter((c) => (c.baseRarity || c.rarity) === 'SSR');
      const srcPool = ssrPool.length ? ssrPool : ALL_CARDS.filter((c) => (c.baseRarity || c.rarity) === 'SSR');
      picked = srcPool[Math.floor(Math.random() * srcPool.length)];
    } else {
      picked = pickWeightedCard(pool);
    }
    if (shouldSave) loadProgression();
    const col = loadCollection();
    const prev = Math.max(0, Math.floor(Number(col[picked.id] || 0)));
    let next = prev;
    let starsEarned = 0;
    if (shouldSave) {
      next = prev + 1;
      col[picked.id] = next;
      saveCollection(col);
      const base = picked.baseRarity || picked.rarity || 'R';
      starsEarned = (TIER_META[base] && TIER_META[base].starReward) || 1;
      addStars(starsEarned, `draw:${picked.id}`);
    }
    return {
      card: picked,
      pack: PACK_MAP[picked.packId],
      count: next,
      isNew: shouldSave ? prev === 0 : false,
      isPreview: !shouldSave,
      starsEarned,
      effectiveRarity: getEffectiveRarity(picked),
    };
  }

  // 3 连抽盲袋引擎：同包去重 + 稀有度升序排列（最稀有 / 指定卡永远压轴最后翻！）
  function drawPack(optionalPackId, options) {
    const opts = options || {};
    const count = Math.max(1, Math.min(5, Number(opts.count) || 3));
    const shouldSave = opts.save !== false;
    const forced = opts.forceCardId && CARD_MAP[opts.forceCardId] ? CARD_MAP[opts.forceCardId] : null;
    const resolvedPackId = (forced && forced.packId)
      || (optionalPackId && PACK_MAP[optionalPackId] ? optionalPackId : null)
      || PACKS[Math.floor(Math.random() * PACKS.length)].id;
    const pack = PACK_MAP[resolvedPackId] || PACKS[0];
    const pool = pack.cards.map((c) => CARD_MAP[c.id]);

    const chosen = [];
    const usedIds = new Set();

    // 预留压轴槽：forceCardId 或 guaranteeSSR
    let climaxCard = null;
    if (forced) {
      climaxCard = forced;
      usedIds.add(forced.id);
    } else if (opts.guaranteeSSR) {
      const ssrPool = pool.filter((c) => (c.baseRarity || c.rarity) === 'SSR');
      const src = ssrPool.length ? ssrPool : ALL_CARDS.filter((c) => (c.baseRarity || c.rarity) === 'SSR');
      climaxCard = src[Math.floor(Math.random() * src.length)];
      usedIds.add(climaxCard.id);
    }

    const neededBefore = climaxCard ? count - 1 : count;
    for (let i = 0; i < neededBefore; i++) {
      let candidates = pool.filter((c) => !usedIds.has(c.id));
      // 若已锁定压轴卡，前两张优先抽非 SSR 制造递进悬念
      if (climaxCard) {
        const nonSsr = candidates.filter((c) => (c.baseRarity || c.rarity) !== 'SSR');
        if (nonSsr.length) candidates = nonSsr;
      }
      if (!candidates.length) candidates = ALL_CARDS.filter((c) => !usedIds.has(c.id));
      const pick = pickWeightedCard(candidates);
      usedIds.add(pick.id);
      chosen.push(pick);
    }

    // 升序排序（N -> R -> SR -> SSR），若有指定/保底压轴卡则严格放在最后
    chosen.sort((a, b) => rarityRank(a.baseRarity || a.rarity) - rarityRank(b.baseRarity || b.rarity));
    if (climaxCard) {
      chosen.push(climaxCard);
    }

    if (shouldSave) loadProgression();
    const col = loadCollection();
    let totalStarsEarned = 0;
    const draws = chosen.map((c) => {
      const prev = Math.max(0, Math.floor(Number(col[c.id] || 0)));
      let next = prev;
      let starsEarned = 0;
      if (shouldSave) {
        next = prev + 1;
        col[c.id] = next;
        const base = c.baseRarity || c.rarity || 'R';
        starsEarned = (TIER_META[base] && TIER_META[base].starReward) || 1;
        totalStarsEarned += starsEarned;
      }
      return {
        card: c,
        pack: PACK_MAP[c.packId] || pack,
        count: next,
        isNew: shouldSave ? prev === 0 : false,
        isPreview: !shouldSave,
        starsEarned,
        effectiveRarity: getEffectiveRarity(c),
      };
    });
    if (shouldSave) {
      saveCollection(col);
      if (totalStarsEarned > 0) {
        addStars(totalStarsEarned, `drawPack:${pack.id}`);
      }
    }

    return {
      pack,
      draws,
      starsEarned: totalStarsEarned,
      isPreview: !shouldSave,
    };
  }

  window.LabCards = {
    STORAGE_KEY,
    PROGRESSION_KEY,
    TIER_ORDER,
    TIER_META,
    DUP_UPGRADE_REQUIRED,
    DUP_UPGRADE_CONSUME,
    STAR_UPGRADE_COSTS,
    PACK_VOICE_ACTORS,
    PACKS,
    ALL_CARDS,
    CARD_MAP,
    PACK_MAP,
    PACK_BACK_THEMES,
    getPackBackTheme,
    rarityRank,
    getNextTier,
    getBaseRarity,
    getEffectiveRarity,
    getFoilType,
    buildLiveVisualStyle,
    buildLiveLayersHTML,
    resolveImg,
    loadCollection,
    saveCollection,
    loadProgression,
    saveProgression,
    getCount,
    getStars,
    addStars,
    recordCardDrawReward,
    getUpgradeStatus,
    upgradeCard,
    getCardVoiceAudio,
    getCardSpokenLine,
    getPackVoiceActor,
    getStats,
    drawOne,
    drawPack,
  };
})();
