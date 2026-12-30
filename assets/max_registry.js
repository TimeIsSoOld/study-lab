/**
 * 互动思维实验室 · 100 张全角色 MAX 至臻觉醒注册表 (window.LabMaxRegistry)
 * 覆盖 10 大主题 × 10 张卡片 = 100 张完全独立的 MAX 称号、终极技、全息箔面、觉醒台词、专属色板、
 * 主题徽章变体 SVG 图层与 3D 展示台/圣物建模参数。
 * 零外部依赖、零外链、零个人隐私数据，支持同卡多实例独立渐变 ID 无冲突渲染。
 */
(function () {
  'use strict';

  let _uid = 0;

  const MAX_META = {
    /* ==================== 1. 安全警长啦咘啦哆 (labrador) ==================== */
    lab_01: {
      id: 'lab_01',
      packId: 'labrador',
      maxTitle: '天穹金盾 · 终极警长 MAX',
      maxFxName: '圣盾天穹破晓裁决',
      maxFoilStyle: 'Obsidian Diamond Shield',
      maxLine: '至臻金盾终极觉醒！我是啦咘啦哆警长，与你并肩守护勇敢与智慧！',
      burstDesc: '星冕金盾破界降临 · 终极正义光柱锁定',
      palette: ['#F59E0B', '#1D4ED8', '#38BDF8', '#FEF08A'],
      emblemType: 'shield-crown',
      emblemVariant: 0,
      model3d: {
        pedestalType: 'shield-bastion',
        relicType: 'golden-shield',
        orbitCount: 6,
        metalHue: '#F5D061',
        crystalColor: '#38BDF8',
        energyColor: '#FACC15',
        accentColor: '#1D4ED8',
        ringTilt: 0.24,
        crownStyle: 'imperial',
        spinSpeed: 0.85,
      },
    },
    lab_02: {
      id: 'lab_02',
      packId: 'labrador',
      maxTitle: '雷霆武魂 · 战神杜兵 MAX',
      maxFxName: '苍穹电光连环武阵',
      maxFoilStyle: 'Cobalt Thunder Prism',
      maxLine: '雷霆功夫全面觉醒！杜兵警员全力出击，为最勇敢的小英雄喝彩！',
      burstDesc: '苍蓝电弧突破极限 · 热血武魂烈风冲锋',
      palette: ['#38BDF8', '#1E40AF', '#FACC15', '#E0F2FE'],
      emblemType: 'shield-crown',
      emblemVariant: 1,
      model3d: {
        pedestalType: 'octagonal-vault',
        relicType: 'thunder-gauntlet',
        orbitCount: 5,
        metalHue: '#93C5FD',
        crystalColor: '#2563EB',
        energyColor: '#38BDF8',
        accentColor: '#FACC15',
        ringTilt: 0.42,
        crownStyle: 'nova',
        spinSpeed: 1.18,
      },
    },
    lab_03: {
      id: 'lab_03',
      packId: 'labrador',
      maxTitle: '星翼智脑 · 幻蝶特工 MAX',
      maxFxName: '霓虹蝶翼星网扫描',
      maxFoilStyle: 'Cyber Rose Butterfly Holo',
      maxLine: '星光无人机全频觉醒！小蝶警员为你锁定满分答案，闪耀全场！',
      burstDesc: '星翼霓虹矩阵展开 · 智慧蝶影极速巡航',
      palette: ['#F472B6', '#7C3AED', '#38BDF8', '#FCE7F3'],
      emblemType: 'shield-crown',
      emblemVariant: 2,
      model3d: {
        pedestalType: 'hex-radar',
        relicType: 'holo-butterfly',
        orbitCount: 7,
        metalHue: '#F9A8D4',
        crystalColor: '#C084FC',
        energyColor: '#F472B6',
        accentColor: '#38BDF8',
        ringTilt: 0.56,
        crownStyle: 'prism',
        spinSpeed: 1.05,
      },
    },
    lab_04: {
      id: 'lab_04',
      packId: 'labrador',
      maxTitle: '星核智者 · 创世博士 MAX',
      maxFxName: '紫晶量子奇思共振',
      maxFoilStyle: 'Amethyst Quantum Lattice',
      maxLine: '超级发明能量满格！羚羚羊博士为你点亮灵感星灯，越学越奇妙！',
      burstDesc: '紫晶智核高速运转 · 奇思妙想星图绽放',
      palette: ['#A855F7', '#4338CA', '#2DD4BF', '#F3E8FF'],
      emblemType: 'shield-crown',
      emblemVariant: 3,
      model3d: {
        pedestalType: 'prism-dais',
        relicType: 'quantum-lens',
        orbitCount: 6,
        metalHue: '#DDD6FE',
        crystalColor: '#A855F7',
        energyColor: '#2DD4BF',
        accentColor: '#4338CA',
        ringTilt: 0.36,
        crownStyle: 'celestial',
        spinSpeed: 0.78,
      },
    },
    lab_05: {
      id: 'lab_05',
      packId: 'labrador',
      maxTitle: '沧澜星舰 · 巴士队长 MAX',
      maxFxName: '碧海星泡疾风巡礼',
      maxFoilStyle: 'Sapphire Bubble Crown',
      maxLine: '星际快乐巴士满星启航！奇奇小熊猫陪你一路闯关，发现大世界！',
      burstDesc: '蔚蓝星舰踏浪升空 · 彩虹泡泡璀璨环绕',
      palette: ['#0EA5E9', '#FACC15', '#34D399', '#E0F2FE'],
      emblemType: 'shield-crown',
      emblemVariant: 4,
      model3d: {
        pedestalType: 'shield-bastion',
        relicType: 'panda-beacon',
        orbitCount: 5,
        metalHue: '#BAE6FD',
        crystalColor: '#0EA5E9',
        energyColor: '#FACC15',
        accentColor: '#34D399',
        ringTilt: 0.28,
        crownStyle: 'royal',
        spinSpeed: 0.96,
      },
    },
    lab_06: {
      id: 'lab_06',
      packId: 'labrador',
      maxTitle: '绯樱星愿 · 甜心妙妙 MAX',
      maxFxName: '粉钻星糖璀璨绽放',
      maxFoilStyle: 'Rose Quartz Berry Foil',
      maxLine: '闪亮粉星愿望成真啦！妙妙小熊猫把最灿烂的荣耀奖章献给你！',
      burstDesc: '绯红粉钻心光流转 · 甜心星芒漫天飞舞',
      palette: ['#EC4899', '#FB7185', '#FDE047', '#FFE4E6'],
      emblemType: 'shield-crown',
      emblemVariant: 5,
      model3d: {
        pedestalType: 'royal-lotus',
        relicType: 'rose-star',
        orbitCount: 4,
        metalHue: '#FBCFE8',
        crystalColor: '#EC4899',
        energyColor: '#FDE047',
        accentColor: '#FB7185',
        ringTilt: 0.48,
        crownStyle: 'royal',
        spinSpeed: 0.88,
      },
    },
    lab_07: {
      id: 'lab_07',
      packId: 'labrador',
      maxTitle: '烈阳新星 · 勇气杜杜 MAX',
      maxFxName: '晨曦罗盘破雾远征',
      maxFoilStyle: 'Sunburst Compass Gold',
      maxLine: '小小侦探迎来高光时刻！杜杜举起勇气罗盘，和你一起冲向胜利！',
      burstDesc: '烈阳金光指引前路 · 少年勇敢徽章觉醒',
      palette: ['#FB923C', '#F59E0B', '#38BDF8', '#FEF3C7'],
      emblemType: 'shield-crown',
      emblemVariant: 6,
      model3d: {
        pedestalType: 'star-podium',
        relicType: 'compass-star',
        orbitCount: 4,
        metalHue: '#FCD34D',
        crystalColor: '#FB923C',
        energyColor: '#FEF08A',
        accentColor: '#38BDF8',
        ringTilt: 0.32,
        crownStyle: 'nova',
        spinSpeed: 1.12,
      },
    },
    lab_08: {
      id: 'lab_08',
      packId: 'labrador',
      maxTitle: '碧波战将 · 冠军汉克 MAX',
      maxFxName: '极浪涡轮全能冲刺',
      maxFoilStyle: 'Tidal Wave Titanium',
      maxLine: '冠军力量全面爆发！汉克小河马和你一起动脑又强壮，所向披靡！',
      burstDesc: '碧蓝浪涛化作星翼 · 全能运动奖杯降临',
      palette: ['#06B6D4', '#2563EB', '#A3E635', '#CFFAFE'],
      emblemType: 'shield-crown',
      emblemVariant: 7,
      model3d: {
        pedestalType: 'octagonal-vault',
        relicType: 'hydro-trophy',
        orbitCount: 5,
        metalHue: '#67E8F9',
        crystalColor: '#06B6D4',
        energyColor: '#A3E635',
        accentColor: '#2563EB',
        ringTilt: 0.52,
        crownStyle: 'imperial',
        spinSpeed: 1.02,
      },
    },
    lab_09: {
      id: 'lab_09',
      packId: 'labrador',
      maxTitle: '翠野疾风 · 灵跃莫莫 MAX',
      maxFxName: '翡翠星跃幸运光环',
      maxFoilStyle: 'Emerald Meadow Spark',
      maxLine: '元气疾风满星起跳！莫莫小兔子为你送上金胡萝卜荣耀大勋章！',
      burstDesc: '翠绿星风踏草而来 · 灵动幸运光羽飞扬',
      palette: ['#22C55E', '#FB923C', '#FDE047', '#DCFCE7'],
      emblemType: 'shield-crown',
      emblemVariant: 8,
      model3d: {
        pedestalType: 'meadow-mound',
        relicType: 'emerald-carrot',
        orbitCount: 3,
        metalHue: '#BBF7D0',
        crystalColor: '#22C55E',
        energyColor: '#FB923C',
        accentColor: '#FDE047',
        ringTilt: 0.61,
        crownStyle: 'prism',
        spinSpeed: 1.24,
      },
    },
    lab_10: {
      id: 'lab_10',
      packId: 'labrador',
      maxTitle: '金瞳星影 · 妙探咪咪 MAX',
      maxFxName: '琥珀星泡洞察之瞳',
      maxFoilStyle: 'Golden Amber Cat-Eye',
      maxLine: '喵呜，星光侦探模式开启！咪咪小猫为你解锁隐藏的智慧大宝藏！',
      burstDesc: '鎏金星泡轻盈升腾 · 细心洞察光环开启',
      palette: ['#EAB308', '#F472B6', '#A855F7', '#FEF9C3'],
      emblemType: 'shield-crown',
      emblemVariant: 9,
      model3d: {
        pedestalType: 'crystal-plinth',
        relicType: 'amber-bell',
        orbitCount: 4,
        metalHue: '#FDE047',
        crystalColor: '#F472B6',
        energyColor: '#EAB308',
        accentColor: '#A855F7',
        ringTilt: 0.44,
        crownStyle: 'celestial',
        spinSpeed: 0.92,
      },
    },

    /* ==================== 2. 爱心萌可 (teenieping) ==================== */
    tnp_01: {
      id: 'tnp_01',
      packId: 'teenieping',
      maxTitle: '绯红圣心 · 女皇萌可 MAX',
      maxFxName: '炽爱红钻星翼圣典',
      maxFoilStyle: 'Imperial Ruby Heart Foil',
      maxLine: '至臻爱心魔法全面闪耀！爱心萌可用满天粉红星光守护你的微笑！',
      burstDesc: '红钻圣心羽翼展开 · 皇家甜心极光绽放',
      palette: ['#F43F5E', '#FF85C0', '#FACC15', '#FFF1F2'],
      emblemType: 'heart-wings',
      emblemVariant: 0,
      model3d: {
        pedestalType: 'royal-lotus',
        relicType: 'heart-scepter',
        orbitCount: 7,
        metalHue: '#FDA4AF',
        crystalColor: '#F43F5E',
        energyColor: '#FF85C0',
        accentColor: '#FACC15',
        ringTilt: 0.26,
        crownStyle: 'royal',
        spinSpeed: 0.86,
      },
    },
    tnp_02: {
      id: 'tnp_02',
      packId: 'teenieping',
      maxTitle: '玫瑰皇冕 · 圣辉乐美 MAX',
      maxFxName: '情感星冠万花天幕',
      maxFoilStyle: 'Royal Rose-Diamond Crown',
      maxLine: '情感王国皇冠光芒万丈！乐美公主为你加冕，你是闪耀的小小智者！',
      burstDesc: '玫瑰金冕垂落星纱 · 情感圣殿辉光加身',
      palette: ['#EC4899', '#F59E0B', '#C084FC', '#FEF08A'],
      emblemType: 'heart-wings',
      emblemVariant: 1,
      model3d: {
        pedestalType: 'diamond-throne',
        relicType: 'royal-tiara',
        orbitCount: 6,
        metalHue: '#FDE68A',
        crystalColor: '#EC4899',
        energyColor: '#F59E0B',
        accentColor: '#C084FC',
        ringTilt: 0.22,
        crownStyle: 'imperial',
        spinSpeed: 0.72,
      },
    },
    tnp_03: {
      id: 'tnp_03',
      packId: 'teenieping',
      maxTitle: '粉樱旋梦 · 天鹅芭蕾 MAX',
      maxFxName: '星纱圆舞流光华尔兹',
      maxFoilStyle: 'Silken Sakura Pirouette',
      maxLine: '星光舞台华丽开启！芭蕾萌可为你跳起奇迹圆舞，每一步都优雅！',
      burstDesc: '樱粉绸带凌空旋转 · 晶莹星尘织成梦境',
      palette: ['#F472B6', '#E879F9', '#FDE68A', '#FDF2F8'],
      emblemType: 'heart-wings',
      emblemVariant: 2,
      model3d: {
        pedestalType: 'royal-lotus',
        relicType: 'swan-ribbon',
        orbitCount: 5,
        metalHue: '#FBCFE8',
        crystalColor: '#E879F9',
        energyColor: '#F472B6',
        accentColor: '#FDE68A',
        ringTilt: 0.58,
        crownStyle: 'celestial',
        spinSpeed: 1.15,
      },
    },
    tnp_04: {
      id: 'tnp_04',
      packId: 'teenieping',
      maxTitle: '七彩蜜晶 · 虹糖萌可 MAX',
      maxFxName: '彩虹晶糖星雨风暴',
      maxFoilStyle: 'Prismatic Sugar Crystal',
      maxLine: '超级彩虹糖魔法爆发啦！糖果萌可把最甜蜜的胜利星星送给你！',
      burstDesc: '七彩晶糖漫天倾泻 · 甜蜜虹桥跨越云端',
      palette: ['#FB923C', '#F43F5E', '#2DD4BF', '#FEF08A'],
      emblemType: 'heart-wings',
      emblemVariant: 3,
      model3d: {
        pedestalType: 'prism-dais',
        relicType: 'rainbow-lollipop',
        orbitCount: 6,
        metalHue: '#FED7AA',
        crystalColor: '#FB923C',
        energyColor: '#2DD4BF',
        accentColor: '#F43F5E',
        ringTilt: 0.46,
        crownStyle: 'prism',
        spinSpeed: 1.22,
      },
    },
    tnp_05: {
      id: 'tnp_05',
      packId: 'teenieping',
      maxTitle: '银河星辉 · 耀阳闪亮 MAX',
      maxFxName: '璀璨银河流星穹顶',
      maxFoilStyle: 'Celestial Starlight Gold',
      maxLine: '满天星辰为你同时点亮！闪亮萌可把银河最亮的冠军星冠送给你！',
      burstDesc: '金色流星划破天幕 · 璀璨星环无限共振',
      palette: ['#F59E0B', '#6366F1', '#38BDF8', '#FEF9C3'],
      emblemType: 'heart-wings',
      emblemVariant: 4,
      model3d: {
        pedestalType: 'nebula-ring',
        relicType: 'star-wand',
        orbitCount: 7,
        metalHue: '#FDE047',
        crystalColor: '#6366F1',
        energyColor: '#F59E0B',
        accentColor: '#38BDF8',
        ringTilt: 0.34,
        crownStyle: 'celestial',
        spinSpeed: 0.94,
      },
    },
    tnp_06: {
      id: 'tnp_06',
      packId: 'teenieping',
      maxTitle: '苍穹星典 · 智圣正正 MAX',
      maxFxName: '蓝钻法典真理星轨',
      maxFoilStyle: 'Sapphire Codex Lattice',
      maxLine: '智慧星阵全数满分通关！正正萌可为你颁发最高等级荣耀大师章！',
      burstDesc: '蓝钻法典凌空开启 · 严谨星轨精准锁定',
      palette: ['#2563EB', '#38BDF8', '#FACC15', '#DBEAFE'],
      emblemType: 'heart-wings',
      emblemVariant: 5,
      model3d: {
        pedestalType: 'crystal-plinth',
        relicType: 'sapphire-tome',
        orbitCount: 5,
        metalHue: '#93C5FD',
        crystalColor: '#2563EB',
        energyColor: '#38BDF8',
        accentColor: '#FACC15',
        ringTilt: 0.20,
        crownStyle: 'imperial',
        spinSpeed: 0.68,
      },
    },
    tnp_07: {
      id: 'tnp_07',
      packId: 'teenieping',
      maxTitle: '赤焰圣骑 · 无畏勇勇 MAX',
      maxFxName: '烈火雄心破阵圣枪',
      maxFoilStyle: 'Crimson Valor Flame',
      maxLine: '勇气火焰熊熊燃烧！勇勇萌可与你冲破所有难题，向冠军全速进发！',
      burstDesc: '炽红勇火化作披风 · 无畏骑士耀光冲锋',
      palette: ['#EF4444', '#F59E0B', '#FDE047', '#FEE2E2'],
      emblemType: 'heart-wings',
      emblemVariant: 6,
      model3d: {
        pedestalType: 'shield-bastion',
        relicType: 'valor-crest',
        orbitCount: 5,
        metalHue: '#FCA5A5',
        crystalColor: '#EF4444',
        energyColor: '#F59E0B',
        accentColor: '#FDE047',
        ringTilt: 0.39,
        crownStyle: 'nova',
        spinSpeed: 1.16,
      },
    },
    tnp_08: {
      id: 'tnp_08',
      packId: 'teenieping',
      maxTitle: '晨露花神 · 圣光希望 MAX',
      maxFxName: '翡翠花雨生命礼赞',
      maxFoilStyle: 'Emerald Blossom Dew',
      maxLine: '希望之花在阳光下盛开啦！希望萌可陪伴快乐成长的你每天闪耀！',
      burstDesc: '暖阳晨露洒满花海 · 翠绿生机光环绽放',
      palette: ['#22C55E', '#FACC15', '#86EFAC', '#FEFCE8'],
      emblemType: 'heart-wings',
      emblemVariant: 7,
      model3d: {
        pedestalType: 'meadow-mound',
        relicType: 'bloom-chalice',
        orbitCount: 4,
        metalHue: '#FEF08A',
        crystalColor: '#22C55E',
        energyColor: '#FACC15',
        accentColor: '#86EFAC',
        ringTilt: 0.50,
        crownStyle: 'royal',
        spinSpeed: 0.80,
      },
    },
    tnp_09: {
      id: 'tnp_09',
      packId: 'teenieping',
      maxTitle: '紫晶天籁 · 歌神乐乐 MAX',
      maxFxName: '梦幻音符星河交响',
      maxFoilStyle: 'Amethyst Concert Prism',
      maxLine: '欢快的胜利交响曲奏响啦！乐乐萌可放声高歌，庆祝你成为大赢家！',
      burstDesc: '紫晶音浪席卷星穹 · 霓虹舞台欢歌雷动',
      palette: ['#A855F7', '#EC4899', '#38BDF8', '#F5D0FE'],
      emblemType: 'heart-wings',
      emblemVariant: 8,
      model3d: {
        pedestalType: 'star-podium',
        relicType: 'crystal-mic',
        orbitCount: 6,
        metalHue: '#E9D5FF',
        crystalColor: '#A855F7',
        energyColor: '#EC4899',
        accentColor: '#38BDF8',
        ringTilt: 0.62,
        crownStyle: 'prism',
        spinSpeed: 1.08,
      },
    },
    tnp_10: {
      id: 'tnp_10',
      packId: 'teenieping',
      maxTitle: '极光圣羽 · 虹光幸福 MAX',
      maxFxName: '七彩光湖奇迹降临',
      maxFoilStyle: 'Aurora Angelic Opal',
      maxLine: '七彩幸福极光环绕身边！幸福萌可祝你永远好奇、永远闪闪发光！',
      burstDesc: '七彩光湖圣羽凌空 · 永恒幸福极光降世',
      palette: ['#38BDF8', '#F472B6', '#FDE047', '#E0F2FE'],
      emblemType: 'heart-wings',
      emblemVariant: 9,
      model3d: {
        pedestalType: 'nebula-ring',
        relicType: 'aurora-harp',
        orbitCount: 7,
        metalHue: '#BAE6FD',
        crystalColor: '#38BDF8',
        energyColor: '#F472B6',
        accentColor: '#FDE047',
        ringTilt: 0.30,
        crownStyle: 'celestial',
        spinSpeed: 0.90,
      },
    },

    /* ==================== 3. 汪汪队 (pawpatrol) ==================== */
    paw_01: {
      id: 'paw_01',
      packId: 'pawpatrol',
      maxTitle: '天眼警王 · 极速阿奇 MAX',
      maxFxName: '超维雷达蓝电锁链',
      maxFoilStyle: 'Tactical Sapphire Radar',
      maxLine: '终极特工模式全速启动！阿奇随时待命，和你一起完成超级大任务！',
      burstDesc: '特工天眼全城扫描 · 湛蓝电光徽章升空',
      palette: ['#2563EB', '#FACC15', '#38BDF8', '#DBEAFE'],
      emblemType: 'paw-radar',
      emblemVariant: 0,
      model3d: {
        pedestalType: 'lookout-tower',
        relicType: 'spy-badge',
        orbitCount: 6,
        metalHue: '#93C5FD',
        crystalColor: '#2563EB',
        energyColor: '#FACC15',
        accentColor: '#38BDF8',
        ringTilt: 0.25,
        crownStyle: 'imperial',
        spinSpeed: 0.98,
      },
    },
    paw_02: {
      id: 'paw_02',
      packId: 'pawpatrol',
      maxTitle: '烈焰救星 · 炽热毛毛 MAX',
      maxFxName: '赤焰水炮极光守护',
      maxFoilStyle: 'Inferno Ruby Rescue',
      maxLine: '我火力全开升级啦！毛毛带着最强救援能量，为你欢呼喝彩不停歇！',
      burstDesc: '炽红烈焰环绕星徽 · 超级消防光翼展开',
      palette: ['#DC2626', '#FB923C', '#FDE047', '#FEE2E2'],
      emblemType: 'paw-radar',
      emblemVariant: 1,
      model3d: {
        pedestalType: 'hex-radar',
        relicType: 'flame-emblem',
        orbitCount: 5,
        metalHue: '#FCA5A5',
        crystalColor: '#DC2626',
        energyColor: '#FB923C',
        accentColor: '#FDE047',
        ringTilt: 0.41,
        crownStyle: 'nova',
        spinSpeed: 1.14,
      },
    },
    paw_03: {
      id: 'paw_03',
      packId: 'pawpatrol',
      maxTitle: '云霄飞凰 · 星翼天天 MAX',
      maxFxName: '粉霞音爆凌云螺旋',
      maxFoilStyle: 'Sakura Supersonic Wing',
      maxLine: '冲上九霄云端飞翔吧！天天展开粉色光翼，和你一起摘下最高星星！',
      burstDesc: '粉霞云海光翼翱翔 · 高空星芒华丽绽放',
      palette: ['#EC4899', '#F9A8D4', '#38BDF8', '#FEF08A'],
      emblemType: 'paw-radar',
      emblemVariant: 2,
      model3d: {
        pedestalType: 'orbital-pad',
        relicType: 'sky-propeller',
        orbitCount: 6,
        metalHue: '#FBCFE8',
        crystalColor: '#EC4899',
        energyColor: '#38BDF8',
        accentColor: '#FEF08A',
        ringTilt: 0.55,
        crownStyle: 'celestial',
        spinSpeed: 1.26,
      },
    },
    paw_04: {
      id: 'paw_04',
      packId: 'pawpatrol',
      maxTitle: '泰坦金铲 · 巨力小砾 MAX',
      maxFxName: '黄金机甲星岩破阵',
      maxFoilStyle: 'Titan Forged Goldplate',
      maxLine: '黄金工程力量满级觉醒！小砾把所有拦路难题统统推平，真厉害！',
      burstDesc: '鎏金齿轮轰鸣运转 · 巨力星辉震动大地',
      palette: ['#EAB308', '#EA580C', '#FDE047', '#FEF9C3'],
      emblemType: 'paw-radar',
      emblemVariant: 3,
      model3d: {
        pedestalType: 'octagonal-vault',
        relicType: 'golden-rig',
        orbitCount: 4,
        metalHue: '#FDE047',
        crystalColor: '#EA580C',
        energyColor: '#EAB308',
        accentColor: '#FEF9C3',
        ringTilt: 0.28,
        crownStyle: 'imperial',
        spinSpeed: 0.82,
      },
    },
    paw_05: {
      id: 'paw_05',
      packId: 'pawpatrol',
      maxTitle: '翡翠智匠 · 创绿灰灰 MAX',
      maxFxName: '生态星轮万象重塑',
      maxFoilStyle: 'Emerald Tech Circuit',
      maxLine: '绿色代表终极出发！灰灰用无穷创意点亮奇迹，爱思考的你最棒！',
      burstDesc: '翡翠星轮流光运转 · 智慧发明能量爆发',
      palette: ['#16A34A', '#84CC16', '#38BDF8', '#DCFCE7'],
      emblemType: 'paw-radar',
      emblemVariant: 4,
      model3d: {
        pedestalType: 'hex-radar',
        relicType: 'eco-wrench',
        orbitCount: 5,
        metalHue: '#86EFAC',
        crystalColor: '#16A34A',
        energyColor: '#84CC16',
        accentColor: '#38BDF8',
        ringTilt: 0.49,
        crownStyle: 'prism',
        spinSpeed: 0.95,
      },
    },
    paw_06: {
      id: 'paw_06',
      packId: 'pawpatrol',
      maxTitle: '沧海踏浪 · 蛟龙路马 MAX',
      maxFxName: '碧涛疾风跃海星澜',
      maxFoilStyle: 'Sunset Ocean Hydro-Foil',
      maxLine: '乘风破浪全速前进！路马驾驭金色海浪为你鼓掌，小冠军太酷啦！',
      burstDesc: '蔚蓝浪涛冲天而起 · 落日橙辉闪耀海湾',
      palette: ['#F97316', '#0EA5E9', '#38BDF8', '#FFEDD5'],
      emblemType: 'paw-radar',
      emblemVariant: 5,
      model3d: {
        pedestalType: 'coral-terrace',
        relicType: 'wave-fin',
        orbitCount: 5,
        metalHue: '#FDBA74',
        crystalColor: '#0EA5E9',
        energyColor: '#F97316',
        accentColor: '#38BDF8',
        ringTilt: 0.54,
        crownStyle: 'nova',
        spinSpeed: 1.19,
      },
    },
    paw_07: {
      id: 'paw_07',
      packId: 'pawpatrol',
      maxTitle: '极地雪凰 · 冰晶珠珠 MAX',
      maxFxName: '寒穹极光冰棱风暴',
      maxFoilStyle: 'Glacier Diamond Prism',
      maxLine: '极地雪山极光为你闪耀！珠珠踏雪飞驰而来，为你送上璀璨冰晶章！',
      burstDesc: '极地冰晶折射极光 · 雪山守护星阵苏醒',
      palette: ['#14B8A6', '#38BDF8', '#C084FC', '#CCFBF1'],
      emblemType: 'paw-radar',
      emblemVariant: 6,
      model3d: {
        pedestalType: 'crystal-plinth',
        relicType: 'glacier-crystal',
        orbitCount: 6,
        metalHue: '#99F6E4',
        crystalColor: '#14B8A6',
        energyColor: '#38BDF8',
        accentColor: '#C084FC',
        ringTilt: 0.33,
        crownStyle: 'prism',
        spinSpeed: 0.89,
      },
    },
    paw_08: {
      id: 'paw_08',
      packId: 'pawpatrol',
      maxTitle: '秘林灵耳 · 探险小克 MAX',
      maxFxName: '翠影声波丛林秘阵',
      maxFoilStyle: 'Jungle Emerald Acoustic',
      maxLine: '丛林奇迹回响在耳边！小克听见你的智慧脚步声，满分表现太赞了！',
      burstDesc: '秘林翠影声波扩散 · 黄金探险星徽觉醒',
      palette: ['#65A30D', '#F59E0B', '#4ADE80', '#ECFCCB'],
      emblemType: 'paw-radar',
      emblemVariant: 7,
      model3d: {
        pedestalType: 'meadow-mound',
        relicType: 'jungle-compass',
        orbitCount: 4,
        metalHue: '#D9F99D',
        crystalColor: '#65A30D',
        energyColor: '#F59E0B',
        accentColor: '#4ADE80',
        ringTilt: 0.45,
        crownStyle: 'celestial',
        spinSpeed: 1.04,
      },
    },
    paw_09: {
      id: 'paw_09',
      packId: 'pawpatrol',
      maxTitle: '星徽统帅 · 终极莱德 MAX',
      maxFxName: '三色极光总指挥结界',
      maxFoilStyle: 'Commander Tri-Beam Holo',
      maxLine: '汪汪队全员终极集结！莱德队长向你致敬，没有困难能难倒勇敢的你！',
      burstDesc: '红蓝金三色光柱冲霄 · 总部统帅星徽降临',
      palette: ['#EF4444', '#2563EB', '#FACC15', '#F8FAFC'],
      emblemType: 'paw-radar',
      emblemVariant: 8,
      model3d: {
        pedestalType: 'lookout-tower',
        relicType: 'commander-pad',
        orbitCount: 7,
        metalHue: '#F8FAFC',
        crystalColor: '#EF4444',
        energyColor: '#2563EB',
        accentColor: '#FACC15',
        ringTilt: 0.21,
        crownStyle: 'imperial',
        spinSpeed: 0.91,
      },
    },
    paw_10: {
      id: 'paw_10',
      packId: 'pawpatrol',
      maxTitle: '霓虹疾影 · 都市贝贝 MAX',
      maxFxName: '幻彩街区极速流虹',
      maxFoilStyle: 'Neon City Magenta Drift',
      maxLine: '冒险城霓虹星道为你点亮！贝贝骑着超级飞车赶来，欢呼你夺冠啦！',
      burstDesc: '霓虹粉青流光疾驰 · 都市荣耀星轨绽放',
      palette: ['#DB2777', '#22D3EE', '#A855F7', '#FCE7F3'],
      emblemType: 'paw-radar',
      emblemVariant: 9,
      model3d: {
        pedestalType: 'star-podium',
        relicType: 'neon-wheel',
        orbitCount: 5,
        metalHue: '#F9A8D4',
        crystalColor: '#DB2777',
        energyColor: '#22D3EE',
        accentColor: '#A855F7',
        ringTilt: 0.64,
        crownStyle: 'nova',
        spinSpeed: 1.29,
      },
    },

    /* ==================== 4. 迪士尼角色 (disney) ==================== */
    dis_01: {
      id: 'dis_01',
      packId: 'disney',
      maxTitle: '霜穹女皇 · 极光艾莎 MAX',
      maxFxName: '冰晶圣殿永恒雪冕',
      maxFoilStyle: 'Eternal Frost Diamond',
      maxLine: '冰雪极光化作璀璨星冕！艾莎女王祝福你怀抱勇气，照亮整个世界！',
      burstDesc: '霜蓝雪晶无限折射 · 冰雪女皇极光加冕',
      palette: ['#38BDF8', '#818CF8', '#E0F2FE', '#FFFFFF'],
      emblemType: 'castle-crystal',
      emblemVariant: 0,
      model3d: {
        pedestalType: 'crystal-plinth',
        relicType: 'ice-snowflake',
        orbitCount: 7,
        metalHue: '#E0F2FE',
        crystalColor: '#38BDF8',
        energyColor: '#818CF8',
        accentColor: '#FFFFFF',
        ringTilt: 0.24,
        crownStyle: 'celestial',
        spinSpeed: 0.74,
      },
    },
    dis_02: {
      id: 'dis_02',
      packId: 'disney',
      maxTitle: '暖阳花冕 · 挚爱安娜 MAX',
      maxFxName: '阿伦戴尔金秋芳华',
      maxFoilStyle: 'Arendelle Autumn Gold',
      maxLine: '温暖春光融化一切冰雪！安娜公主牵着你的手，一起开启勇敢新冒险！',
      burstDesc: '金秋繁花漫天盛放 · 玫瑰金光温暖闪耀',
      palette: ['#EC4899', '#F59E0B', '#14B8A6', '#FEF3C7'],
      emblemType: 'castle-crystal',
      emblemVariant: 1,
      model3d: {
        pedestalType: 'royal-lotus',
        relicType: 'crocus-brooch',
        orbitCount: 5,
        metalHue: '#FDE68A',
        crystalColor: '#EC4899',
        energyColor: '#F59E0B',
        accentColor: '#14B8A6',
        ringTilt: 0.37,
        crownStyle: 'royal',
        spinSpeed: 0.88,
      },
    },
    dis_03: {
      id: 'dis_03',
      packId: 'disney',
      maxTitle: '晴雪精灵 · 暖抱雪宝 MAX',
      maxFxName: '冬阳雪舞欢笑礼花',
      maxFoilStyle: 'Sunlit Snowcrystal Opal',
      maxLine: '温暖大抱抱升级成超级阳光！雪宝跳着欢快舞步，庆祝你答得太妙啦！',
      burstDesc: '晶莹雪花沐浴暖阳 · 欢乐礼花点亮雪林',
      palette: ['#7DD3FC', '#FDE047', '#FB923C', '#F0F9FF'],
      emblemType: 'castle-crystal',
      emblemVariant: 2,
      model3d: {
        pedestalType: 'cloud-pedestal',
        relicType: 'flurry-cloud',
        orbitCount: 4,
        metalHue: '#E0F2FE',
        crystalColor: '#7DD3FC',
        energyColor: '#FDE047',
        accentColor: '#FB923C',
        ringTilt: 0.53,
        crownStyle: 'prism',
        spinSpeed: 1.15,
      },
    },
    dis_04: {
      id: 'dis_04',
      packId: 'disney',
      maxTitle: '星城督察 · 逐梦朱迪 MAX',
      maxFxName: '霓虹穹顶星徽破晓',
      maxFoilStyle: 'Metropolis Sapphire Star',
      maxLine: '梦想没有极限，努力就能闪光！朱迪警官为你授勋，小冠军冲呀！',
      burstDesc: '动物城星徽凌空升起 · 湛蓝光网照耀全城',
      palette: ['#3B82F6', '#FACC15', '#6366F1', '#DBEAFE'],
      emblemType: 'castle-crystal',
      emblemVariant: 3,
      model3d: {
        pedestalType: 'shield-bastion',
        relicType: 'star-badge',
        orbitCount: 6,
        metalHue: '#BFDBFE',
        crystalColor: '#3B82F6',
        energyColor: '#FACC15',
        accentColor: '#6366F1',
        ringTilt: 0.31,
        crownStyle: 'imperial',
        spinSpeed: 1.08,
      },
    },
    dis_05: {
      id: 'dis_05',
      packId: 'disney',
      maxTitle: '赤霞智侠 · 妙策尼克 MAX',
      maxFxName: '翡翠落日机智星阵',
      maxFoilStyle: 'Sahara Amber Emerald',
      maxLine: '哇哦，连我都佩服你的神机妙算！尼克狐狸为你送上黄金智慧徽章！',
      burstDesc: '赤橙夕照交织翡翠 · 机智星阵炫酷解锁',
      palette: ['#F97316', '#10B981', '#FBBF24', '#FFEDD5'],
      emblemType: 'castle-crystal',
      emblemVariant: 4,
      model3d: {
        pedestalType: 'octagonal-vault',
        relicType: 'amber-visor',
        orbitCount: 5,
        metalHue: '#FDBA74',
        crystalColor: '#10B981',
        energyColor: '#F97316',
        accentColor: '#FBBF24',
        ringTilt: 0.44,
        crownStyle: 'nova',
        spinSpeed: 1.01,
      },
    },
    dis_06: {
      id: 'dis_06',
      packId: 'disney',
      maxTitle: '森辉红玉 · 晨曦白雪 MAX',
      maxFxName: '童话林歌红玉圣光',
      maxFoilStyle: 'Enchanted Ruby Filigree',
      maxLine: '森林百鸟为你奏响赞歌！白雪公主把纯净的智慧红宝石送给善良的你！',
      burstDesc: '童话森光柔金流淌 · 红玉星辉唤醒奇迹',
      palette: ['#EF4444', '#FACC15', '#2563EB', '#FEF9C3'],
      emblemType: 'castle-crystal',
      emblemVariant: 5,
      model3d: {
        pedestalType: 'diamond-throne',
        relicType: 'ruby-apple',
        orbitCount: 5,
        metalHue: '#FDE047',
        crystalColor: '#EF4444',
        energyColor: '#FACC15',
        accentColor: '#2563EB',
        ringTilt: 0.27,
        crownStyle: 'royal',
        spinSpeed: 0.76,
      },
    },
    dis_07: {
      id: 'dis_07',
      packId: 'disney',
      maxTitle: '星夜琉璃 · 晶履仙蒂 MAX',
      maxFxName: '午夜水晶星辰华舞',
      maxFoilStyle: 'Midnight Glass Slipper',
      maxLine: '午夜魔法星光永不消散！灰姑娘为你点亮水晶银河，梦想终将开花！',
      burstDesc: '水晶星尘螺旋升腾 · 童话皇家城堡闪耀',
      palette: ['#60A5FA', '#C4B5FD', '#E0F2FE', '#FFFFFF'],
      emblemType: 'castle-crystal',
      emblemVariant: 6,
      model3d: {
        pedestalType: 'crystal-plinth',
        relicType: 'glass-slipper',
        orbitCount: 7,
        metalHue: '#DBEAFE',
        crystalColor: '#60A5FA',
        energyColor: '#C4B5FD',
        accentColor: '#FFFFFF',
        ringTilt: 0.35,
        crownStyle: 'celestial',
        spinSpeed: 0.81,
      },
    },
    dis_08: {
      id: 'dis_08',
      packId: 'disney',
      maxTitle: '沧海珠歌 · 人鱼爱丽儿 MAX',
      maxFxName: '深蓝海韵珍珠潮汐',
      maxFoilStyle: 'Atlantica Mother-of-Pearl',
      maxLine: '深海珍珠为你绽放七彩光华！爱丽儿公主唱响海洋奇迹之歌赞美你！',
      burstDesc: '碧海珊瑚光浪翻涌 · 珍珠星泡映照王宫',
      palette: ['#14B8A6', '#F43F5E', '#38BDF8', '#CCFBF1'],
      emblemType: 'castle-crystal',
      emblemVariant: 7,
      model3d: {
        pedestalType: 'coral-terrace',
        relicType: 'pearl-shell',
        orbitCount: 6,
        metalHue: '#99F6E4',
        crystalColor: '#14B8A6',
        energyColor: '#38BDF8',
        accentColor: '#F43F5E',
        ringTilt: 0.48,
        crownStyle: 'prism',
        spinSpeed: 0.93,
      },
    },
    dis_09: {
      id: 'dis_09',
      packId: 'disney',
      maxTitle: '金卷玫影 · 书韵贝儿 MAX',
      maxFxName: '鎏金玫瑰星典舞会',
      maxFoilStyle: 'Gilded Rose Library Foil',
      maxLine: '金色魔法玫瑰为你永恒绽放！贝儿公主称赞爱读书爱思考的你最迷人！',
      burstDesc: '鎏金书页伴随花瓣 · 魔法玫瑰璀璨盛开',
      palette: ['#F59E0B', '#F43F5E', '#FDE047', '#FEF9C3'],
      emblemType: 'castle-crystal',
      emblemVariant: 8,
      model3d: {
        pedestalType: 'diamond-throne',
        relicType: 'enchanted-rose',
        orbitCount: 6,
        metalHue: '#FDE68A',
        crystalColor: '#F43F5E',
        energyColor: '#F59E0B',
        accentColor: '#FEF08A',
        ringTilt: 0.29,
        crownStyle: 'royal',
        spinSpeed: 0.72,
      },
    },
    dis_10: {
      id: 'dis_10',
      packId: 'disney',
      maxTitle: '长夜星灯 · 金发乐佩 MAX',
      maxFxName: '科罗纳万灯星河祈愿',
      maxFoilStyle: 'Corona Lantern Violet',
      maxLine: '成千上万盏金色天灯为你升空！乐佩公主陪你永远保持闪亮好奇心！',
      burstDesc: '万盏星灯点亮紫穹 · 金色发丝化作流光',
      palette: ['#A855F7', '#FACC15', '#F472B6', '#FEF08A'],
      emblemType: 'castle-crystal',
      emblemVariant: 9,
      model3d: {
        pedestalType: 'nebula-ring',
        relicType: 'sun-lantern',
        orbitCount: 7,
        metalHue: '#FDE047',
        crystalColor: '#A855F7',
        energyColor: '#FACC15',
        accentColor: '#F472B6',
        ringTilt: 0.43,
        crownStyle: 'celestial',
        spinSpeed: 0.87,
      },
    },

    /* ==================== 5. 三丽鸥角色 (sanrio) ==================== */
    san_01: {
      id: 'san_01',
      packId: 'sanrio',
      maxTitle: '天云圣羽 · 梦境玉桂 MAX',
      maxFxName: '软云虹光星翼巡游',
      maxFoilStyle: 'Cloud Opal Iridescent',
      maxLine: '乘着七彩软云飞向星光城堡！玉桂狗摇摇大耳朵，祝你开心又聪明！',
      burstDesc: '天蓝云朵化作虹桥 · 珍珠星尘温柔环绕',
      palette: ['#38BDF8', '#C4B5FD', '#F9A8D4', '#F0F9FF'],
      emblemType: 'cloud-ribbon',
      emblemVariant: 0,
      model3d: {
        pedestalType: 'cloud-pedestal',
        relicType: 'cloud-teacup',
        orbitCount: 6,
        metalHue: '#E0F2FE',
        crystalColor: '#38BDF8',
        energyColor: '#C4B5FD',
        accentColor: '#F9A8D4',
        ringTilt: 0.28,
        crownStyle: 'celestial',
        spinSpeed: 0.79,
      },
    },
    san_02: {
      id: 'san_02',
      packId: 'sanrio',
      maxTitle: '星夜幻魅 · 酷炫库洛米 MAX',
      maxFxName: '暗紫星钻甜酷风暴',
      maxFoilStyle: 'Midnight Amethyst Punk',
      maxLine: '哼哼，终极酷甜王座降临啦！库洛米宣布你是最机灵的星光大赢家！',
      burstDesc: '暗紫星钻绚丽绽放 · 粉黑霓虹月夜加冕',
      palette: ['#9333EA', '#F472B6', '#FACC15', '#F3E8FF'],
      emblemType: 'cloud-ribbon',
      emblemVariant: 1,
      model3d: {
        pedestalType: 'octagonal-vault',
        relicType: 'jester-crown',
        orbitCount: 5,
        metalHue: '#E9D5FF',
        crystalColor: '#9333EA',
        energyColor: '#F472B6',
        accentColor: '#FACC15',
        ringTilt: 0.51,
        crownStyle: 'nova',
        spinSpeed: 1.12,
      },
    },
    san_03: {
      id: 'san_03',
      packId: 'sanrio',
      maxTitle: '莓樱花仙 · 柔梦美乐蒂 MAX',
      maxFxName: '粉樱甜花星露礼赞',
      maxFoilStyle: 'Strawberry Blossom Satin',
      maxLine: '粉色花瓣带着祝福飘落啦！美乐蒂为你编织星光花环，你真的好棒！',
      burstDesc: '草莓花瓣轻柔旋转 · 樱粉绸带编织星光',
      palette: ['#F472B6', '#FDA4AF', '#FEF08A', '#FFF1F2'],
      emblemType: 'cloud-ribbon',
      emblemVariant: 2,
      model3d: {
        pedestalType: 'royal-lotus',
        relicType: 'sakura-hood',
        orbitCount: 5,
        metalHue: '#FCE7F3',
        crystalColor: '#F472B6',
        energyColor: '#FDA4AF',
        accentColor: '#FEF08A',
        ringTilt: 0.34,
        crownStyle: 'royal',
        spinSpeed: 0.84,
      },
    },
    san_04: {
      id: 'san_04',
      packId: 'sanrio',
      maxTitle: '绯结星徽 · 荣耀凯蒂 MAX',
      maxFxName: '红玉丝带星辰庆典',
      maxFoilStyle: 'Ruby Bow Pearl Enamel',
      maxLine: '红蝴蝶结闪耀璀璨星光！凯蒂猫为你送上满满友谊和超级智慧奖杯！',
      burstDesc: '绯红丝带绽放金芒 · 梦幻珍珠星环降临',
      palette: ['#EF4444', '#F472B6', '#FDE047', '#FFF5F5'],
      emblemType: 'cloud-ribbon',
      emblemVariant: 3,
      model3d: {
        pedestalType: 'diamond-throne',
        relicType: 'ruby-bow',
        orbitCount: 6,
        metalHue: '#FEE2E2',
        crystalColor: '#EF4444',
        energyColor: '#F472B6',
        accentColor: '#FDE047',
        ringTilt: 0.24,
        crownStyle: 'royal',
        spinSpeed: 0.90,
      },
    },
    san_05: {
      id: 'san_05',
      packId: 'sanrio',
      maxTitle: '焦糖金冕 · 暖心布丁 MAX',
      maxFxName: '蜜糖星云甜梦礼炮',
      maxFoilStyle: 'Caramel Honey Gold Foil',
      maxLine: '暖呼呼的焦糖星光照耀你！布丁狗开心地转圈圈，为你送上大红花！',
      burstDesc: '琥珀金光温柔溢彩 · 甜梦云海星糖飘落',
      palette: ['#FACC15', '#D97706', '#FDBA74', '#FEFCE8'],
      emblemType: 'cloud-ribbon',
      emblemVariant: 4,
      model3d: {
        pedestalType: 'cloud-pedestal',
        relicType: 'caramel-beret',
        orbitCount: 4,
        metalHue: '#FEF08A',
        crystalColor: '#D97706',
        energyColor: '#FACC15',
        accentColor: '#FDBA74',
        ringTilt: 0.39,
        crownStyle: 'prism',
        spinSpeed: 0.77,
      },
    },
    san_06: {
      id: 'san_06',
      packId: 'sanrio',
      maxTitle: '青风冠军 · 疾驰帕恰 MAX',
      maxFxName: '翠茵流星旋风射门',
      maxFoilStyle: 'Clover Sprint Emerald',
      maxLine: '阳光绿茵场欢呼声响起啦！帕恰狗为你举起冠军奖杯，冲向新高度！',
      burstDesc: '翠绿疾风划过晴空 · 活力星芒全速爆发',
      palette: ['#22C55E', '#38BDF8', '#F87171', '#DCFCE7'],
      emblemType: 'cloud-ribbon',
      emblemVariant: 5,
      model3d: {
        pedestalType: 'star-podium',
        relicType: 'clover-ball',
        orbitCount: 5,
        metalHue: '#BBF7D0',
        crystalColor: '#22C55E',
        energyColor: '#38BDF8',
        accentColor: '#F87171',
        ringTilt: 0.57,
        crownStyle: 'nova',
        spinSpeed: 1.21,
      },
    },
    san_07: {
      id: 'san_07',
      packId: 'sanrio',
      maxTitle: '银月双辉 · 穹宇双子 MAX',
      maxFxName: '星月双杖银河织梦',
      maxFoilStyle: 'Twin Starlight Pastel',
      maxLine: '星光魔杖一起画下璀璨银河！双子星守护你的奇妙梦想，永远闪亮！',
      burstDesc: '粉蓝星河交汇成环 · 弯月圣光洒落云端',
      palette: ['#93C5FD', '#F9A8D4', '#C4B5FD', '#FEF9C3'],
      emblemType: 'cloud-ribbon',
      emblemVariant: 6,
      model3d: {
        pedestalType: 'nebula-ring',
        relicType: 'crescent-wands',
        orbitCount: 7,
        metalHue: '#FEF9C3',
        crystalColor: '#93C5FD',
        energyColor: '#F9A8D4',
        accentColor: '#C4B5FD',
        ringTilt: 0.30,
        crownStyle: 'celestial',
        spinSpeed: 0.75,
      },
    },
    san_08: {
      id: 'san_08',
      packId: 'sanrio',
      maxTitle: '碧荷歌圣 · 翠跃大眼蛙 MAX',
      maxFxName: '翡翠水韵荷叶交响',
      maxFoilStyle: 'Jade Lotus Ripple Holo',
      maxLine: '呱呱，荷花池畔为你响起欢呼！大眼蛙高高跃起，称赞你聪明绝顶！',
      burstDesc: '碧绿荷叶托起星露 · 湖畔清风奏响凯歌',
      palette: ['#10B981', '#BEF264', '#14B8A6', '#ECFDF5'],
      emblemType: 'cloud-ribbon',
      emblemVariant: 7,
      model3d: {
        pedestalType: 'meadow-mound',
        relicType: 'lotus-chime',
        orbitCount: 4,
        metalHue: '#D9F99D',
        crystalColor: '#10B981',
        energyColor: '#BEF264',
        accentColor: '#14B8A6',
        ringTilt: 0.47,
        crownStyle: 'prism',
        spinSpeed: 1.07,
      },
    },
    san_09: {
      id: 'san_09',
      packId: 'sanrio',
      maxTitle: '极夜雷尊 · 炫酷企鹅 MAX',
      maxFxName: '暗金电弧星辰宣言',
      maxFoilStyle: 'Obsidian Volt Gold',
      maxLine: '哇，这波操作简直酷呆了！酷企鹅戴上星光皇冠，宣布你就是王者！',
      burstDesc: '极夜金电破空炸裂 · 炫酷星徽霸气登场',
      palette: ['#FACC15', '#3B82F6', '#334155', '#FEF08A'],
      emblemType: 'cloud-ribbon',
      emblemVariant: 8,
      model3d: {
        pedestalType: 'octagonal-vault',
        relicType: 'volt-crown',
        orbitCount: 5,
        metalHue: '#FDE047',
        crystalColor: '#3B82F6',
        energyColor: '#FACC15',
        accentColor: '#334155',
        ringTilt: 0.60,
        crownStyle: 'imperial',
        spinSpeed: 1.17,
      },
    },
    san_10: {
      id: 'san_10',
      packId: 'sanrio',
      maxTitle: '碧珊泡皇 · 奇趣汉顿 MAX',
      maxFxName: '深海珊瑚彩泡礼赞',
      maxFoilStyle: 'Aqua Coral Bubble Prism',
      maxLine: '咕噜咕噜，满天七彩泡泡升起来啦！汉顿和小章鱼为你鼓掌喝彩！',
      burstDesc: '蔚蓝珊瑚折射虹彩 · 晶莹泡泡漫天欢舞',
      palette: ['#06B6D4', '#FB7185', '#67E8F9', '#ECFEFF'],
      emblemType: 'cloud-ribbon',
      emblemVariant: 9,
      model3d: {
        pedestalType: 'coral-terrace',
        relicType: 'coral-bubble',
        orbitCount: 6,
        metalHue: '#A5F3FC',
        crystalColor: '#06B6D4',
        energyColor: '#FB7185',
        accentColor: '#67E8F9',
        ringTilt: 0.42,
        crownStyle: 'prism',
        spinSpeed: 0.96,
      },
    },

    /* ==================== 6. 小马宝莉 (mylittlepony) ==================== */
    mlp_01: {
      id: 'mlp_01',
      packId: 'mylittlepony',
      maxTitle: '紫微圣主 · 友谊紫悦 MAX',
      maxFxName: '和谐六星紫晶圣辉',
      maxFoilStyle: 'Harmony Amethyst Crown',
      maxLine: '友谊与智慧的终极魔法觉醒啦！紫悦为你展开星辰翅膀，闪耀小马谷！',
      burstDesc: '六芒紫星绽放圣辉 · 友谊魔法极光环绕',
      palette: ['#A855F7', '#EC4899', '#38BDF8', '#F3E8FF'],
      emblemType: 'harmony-prism',
      emblemVariant: 0,
      model3d: {
        pedestalType: 'prism-dais',
        relicType: 'harmony-crown',
        orbitCount: 7,
        metalHue: '#E9D5FF',
        crystalColor: '#A855F7',
        energyColor: '#EC4899',
        accentColor: '#38BDF8',
        ringTilt: 0.25,
        crownStyle: 'imperial',
        spinSpeed: 0.84,
      },
    },
    mlp_02: {
      id: 'mlp_02',
      packId: 'mylittlepony',
      maxTitle: '虹庆星使 · 欢腾碧琪 MAX',
      maxFxName: '狂欢星炮万彩礼雨',
      maxFoilStyle: 'Confetti Party Prism',
      maxLine: '砰砰砰，史上最盛大的胜利派对开始啦！碧琪把漫天彩虹彩带送给你！',
      burstDesc: '粉金彩带漫天飞舞 · 气球星阵欢庆荣耀',
      palette: ['#EC4899', '#FDE047', '#38BDF8', '#FCE7F3'],
      emblemType: 'harmony-prism',
      emblemVariant: 1,
      model3d: {
        pedestalType: 'star-podium',
        relicType: 'party-cannon',
        orbitCount: 6,
        metalHue: '#FBCFE8',
        crystalColor: '#EC4899',
        energyColor: '#FDE047',
        accentColor: '#38BDF8',
        ringTilt: 0.59,
        crownStyle: 'prism',
        spinSpeed: 1.32,
      },
    },
    mlp_03: {
      id: 'mlp_03',
      packId: 'mylittlepony',
      maxTitle: '天虹疾皇 · 音爆云宝 MAX',
      maxFxName: '七彩音爆破穹天幕',
      maxFoilStyle: 'Sonic Rainboom Spectrum',
      maxLine: '超级彩虹音爆冲破云霄！云宝为你喝彩，你的智慧比闪电还要酷毙！',
      burstDesc: '七彩音爆撕裂云层 · 雷电光翼耀世降临',
      palette: ['#0EA5E9', '#FACC15', '#F43F5E', '#E0F2FE'],
      emblemType: 'harmony-prism',
      emblemVariant: 2,
      model3d: {
        pedestalType: 'orbital-pad',
        relicType: 'rainboom-bolt',
        orbitCount: 7,
        metalHue: '#BAE6FD',
        crystalColor: '#0EA5E9',
        energyColor: '#FACC15',
        accentColor: '#F43F5E',
        ringTilt: 0.65,
        crownStyle: 'nova',
        spinSpeed: 1.34,
      },
    },
    mlp_04: {
      id: 'mlp_04',
      packId: 'mylittlepony',
      maxTitle: '彩蝶花灵 · 慈光柔柔 MAX',
      maxFxName: '千蝶花雨温柔圣域',
      maxFoilStyle: 'Buttercup Wing Pastel',
      maxLine: '满山彩蝶轻柔飞舞为你祝福！柔柔轻轻微笑，夸你温柔细心又勇敢！',
      burstDesc: '粉黄彩蝶环绕晴空 · 温柔花光治愈万物',
      palette: ['#FDE047', '#F472B6', '#4ADE80', '#FEFCE8'],
      emblemType: 'harmony-prism',
      emblemVariant: 3,
      model3d: {
        pedestalType: 'meadow-mound',
        relicType: 'butterfly-medallion',
        orbitCount: 4,
        metalHue: '#FEF08A',
        crystalColor: '#F472B6',
        energyColor: '#4ADE80',
        accentColor: '#FDE047',
        ringTilt: 0.36,
        crownStyle: 'celestial',
        spinSpeed: 0.66,
      },
    },
    mlp_05: {
      id: 'mlp_05',
      packId: 'mylittlepony',
      maxTitle: '星钻女爵 · 华彩珍奇 MAX',
      maxFxName: '蓝钻霓裳流光华典',
      maxFoilStyle: 'Couture Diamond Facet',
      maxLine: '哇，真是优雅到闪闪发光的完美答案！珍奇为你镶嵌最璀璨的蓝宝石！',
      burstDesc: '三枚蓝钻凌空折射 · 紫银霓裳流光溢彩',
      palette: ['#8B5CF6', '#38BDF8', '#C4B5FD', '#FFFFFF'],
      emblemType: 'harmony-prism',
      emblemVariant: 4,
      model3d: {
        pedestalType: 'diamond-throne',
        relicType: 'tri-diamond',
        orbitCount: 6,
        metalHue: '#E0E7FF',
        crystalColor: '#38BDF8',
        energyColor: '#8B5CF6',
        accentColor: '#FFFFFF',
        ringTilt: 0.28,
        crownStyle: 'royal',
        spinSpeed: 0.78,
      },
    },
    mlp_06: {
      id: 'mlp_06',
      packId: 'mylittlepony',
      maxTitle: '金果战骑 · 诚心嘉儿 MAX',
      maxFxName: '丰收金阳果园圣盾',
      maxFoilStyle: 'Harvest Amber Sunburst',
      maxLine: '踏实努力就会收获最甜的大果实！苹果嘉儿为你自豪，你真是好样的！',
      burstDesc: '金秋丰收阳光倾泻 · 红玉果徽闪耀大地',
      palette: ['#F97316', '#EF4444', '#FACC15', '#FFEDD5'],
      emblemType: 'harmony-prism',
      emblemVariant: 5,
      model3d: {
        pedestalType: 'shield-bastion',
        relicType: 'golden-apple',
        orbitCount: 4,
        metalHue: '#FCD34D',
        crystalColor: '#EF4444',
        energyColor: '#F97316',
        accentColor: '#FACC15',
        ringTilt: 0.40,
        crownStyle: 'imperial',
        spinSpeed: 0.91,
      },
    },
    mlp_07: {
      id: 'mlp_07',
      packId: 'mylittlepony',
      maxTitle: '翠焰星使 · 忠勇穗龙 MAX',
      maxFxName: '翡翠龙息星卷传讯',
      maxFoilStyle: 'Emerald Dragonscale Foil',
      maxLine: '翡翠魔法火焰写下你的荣耀捷报！穗龙把你的聪明才智传遍整个王国！',
      burstDesc: '翡翠龙焰化作星卷 · 紫鳞星光守护伙伴',
      palette: ['#22C55E', '#9333EA', '#FDE047', '#DCFCE7'],
      emblemType: 'harmony-prism',
      emblemVariant: 6,
      model3d: {
        pedestalType: 'prism-dais',
        relicType: 'emerald-scroll',
        orbitCount: 5,
        metalHue: '#BBF7D0',
        crystalColor: '#22C55E',
        energyColor: '#9333EA',
        accentColor: '#FDE047',
        ringTilt: 0.52,
        crownStyle: 'nova',
        spinSpeed: 1.09,
      },
    },
    mlp_08: {
      id: 'mlp_08',
      packId: 'mylittlepony',
      maxTitle: '晨曦神皇 · 曜阳宇宙 MAX',
      maxFxName: '永恒晨曦金阳神殿',
      maxFoilStyle: 'Solar Sovereign Gold',
      maxLine: '万丈晨光为你照亮星辰大道！宇宙公主赐予你无尽的智慧与光辉！',
      burstDesc: '烈日金轮照耀苍穹 · 虹彩天翼神圣降临',
      palette: ['#F59E0B', '#F9A8D4', '#67E8F9', '#FEF9C3'],
      emblemType: 'harmony-prism',
      emblemVariant: 7,
      model3d: {
        pedestalType: 'diamond-throne',
        relicType: 'solar-diadem',
        orbitCount: 7,
        metalHue: '#FEF08A',
        crystalColor: '#F59E0B',
        energyColor: '#67E8F9',
        accentColor: '#F9A8D4',
        ringTilt: 0.19,
        crownStyle: 'imperial',
        spinSpeed: 0.64,
      },
    },
    mlp_09: {
      id: 'mlp_09',
      packId: 'mylittlepony',
      maxTitle: '星夜神后 · 极光月亮 MAX',
      maxFxName: '深蓝新月极夜银河',
      maxFoilStyle: 'Lunar Eclipse Nebula',
      maxLine: '浩瀚星空因你的专注而更加璀璨！月亮公主用极光为你织就梦境王冠！',
      burstDesc: '银月极光倾泻夜空 · 星河羽翼静谧闪耀',
      palette: ['#6366F1', '#1E3A8A', '#93C5FD', '#E0E7FF'],
      emblemType: 'harmony-prism',
      emblemVariant: 8,
      model3d: {
        pedestalType: 'nebula-ring',
        relicType: 'lunar-crescent',
        orbitCount: 6,
        metalHue: '#C7D2FE',
        crystalColor: '#6366F1',
        energyColor: '#93C5FD',
        accentColor: '#1E3A8A',
        ringTilt: 0.33,
        crownStyle: 'celestial',
        spinSpeed: 0.70,
      },
    },
    mlp_10: {
      id: 'mlp_10',
      packId: 'mylittlepony',
      maxTitle: '晶心圣后 · 爱辉音韵 MAX',
      maxFxName: '水晶帝国炽爱光幕',
      maxFoilStyle: 'Crystal Empire Heart',
      maxLine: '水晶爱心的力量传遍四方！音韵公主祝福快乐探索的你拥有无边魔力！',
      burstDesc: '水晶圣心七彩折射 · 皇家柔光拥抱苍穹',
      palette: ['#F472B6', '#C084FC', '#FDE68A', '#FDF2F8'],
      emblemType: 'harmony-prism',
      emblemVariant: 9,
      model3d: {
        pedestalType: 'crystal-plinth',
        relicType: 'crystal-heart',
        orbitCount: 6,
        metalHue: '#FDE68A',
        crystalColor: '#F472B6',
        energyColor: '#C084FC',
        accentColor: '#FDF2F8',
        ringTilt: 0.27,
        crownStyle: 'royal',
        spinSpeed: 0.83,
      },
    },

    /* ==================== 7. 小猪佩奇 (peppapig) ==================== */
    pep_01: {
      id: 'pep_01',
      packId: 'peppapig',
      maxTitle: '晴虹甜星 · 阳光佩奇 MAX',
      maxFxName: '七彩泥坑彩虹跃动',
      maxFoilStyle: 'Rainbow Puddle Gleam',
      maxLine: '穿上闪亮黄金小雨靴，我们一起跳出最绚丽的七彩水花吧，太棒啦！',
      burstDesc: '晴空彩虹凌空架起 · 金色水花欢快飞溅',
      palette: ['#FB7185', '#FDE047', '#4ADE80', '#FFF1F2'],
      emblemType: 'sunny-rainbow',
      emblemVariant: 0,
      model3d: {
        pedestalType: 'meadow-mound',
        relicType: 'golden-boots',
        orbitCount: 5,
        metalHue: '#FEF08A',
        crystalColor: '#FB7185',
        energyColor: '#FDE047',
        accentColor: '#4ADE80',
        ringTilt: 0.34,
        crownStyle: 'royal',
        spinSpeed: 1.06,
      },
    },
    pep_02: {
      id: 'pep_02',
      packId: 'peppapig',
      maxTitle: '星龙勇士 · 霸王乔治 MAX',
      maxFxName: '远古恐龙流星咆哮',
      maxFoilStyle: 'Mesozoic Star Dino Foil',
      maxLine: '恐龙大冒险满星开启，吼呜！乔治和超级恐龙一起为聪明的你欢呼！',
      burstDesc: '远古星龙踏云而来 · 蔚蓝琥珀星光闪耀',
      palette: ['#38BDF8', '#4ADE80', '#FDE047', '#E0F2FE'],
      emblemType: 'sunny-rainbow',
      emblemVariant: 1,
      model3d: {
        pedestalType: 'octagonal-vault',
        relicType: 'star-dinosaur',
        orbitCount: 6,
        metalHue: '#BAE6FD',
        crystalColor: '#4ADE80',
        energyColor: '#38BDF8',
        accentColor: '#FDE047',
        ringTilt: 0.48,
        crownStyle: 'nova',
        spinSpeed: 1.18,
      },
    },
    pep_03: {
      id: 'pep_03',
      packId: 'peppapig',
      maxTitle: '暖晖芳华 · 慧心猪妈 MAX',
      maxFxName: '晴日暖橙温馨光环',
      maxFoilStyle: 'Warm Apricot Sunbeam',
      maxLine: '温柔的阳光洒满快乐小屋！猪妈妈为你点赞，爱思考的孩子最了不起！',
      burstDesc: '暖橙晨曦温柔绽放 · 幸福花朵点缀晴空',
      palette: ['#FB923C', '#F472B6', '#FEF08A', '#FFF7ED'],
      emblemType: 'sunny-rainbow',
      emblemVariant: 2,
      model3d: {
        pedestalType: 'royal-lotus',
        relicType: 'sun-blossom',
        orbitCount: 4,
        metalHue: '#FED7AA',
        crystalColor: '#FB923C',
        energyColor: '#F472B6',
        accentColor: '#FEF08A',
        ringTilt: 0.26,
        crownStyle: 'celestial',
        spinSpeed: 0.78,
      },
    },
    pep_04: {
      id: 'pep_04',
      packId: 'peppapig',
      maxTitle: '风堡智尊 · 专家猪爸 MAX',
      maxFxName: '碧风城堡欢笑星云',
      maxFoilStyle: 'Windy Castle Mint Foil',
      maxLine: '哈哈，这方面你已经是小小大专家啦！猪爸爸带你登顶风吹大城堡！',
      burstDesc: '青翠清风拂过山巅 · 欢笑星芒闪耀城堡',
      palette: ['#14B8A6', '#38BDF8', '#FDE047', '#CCFBF1'],
      emblemType: 'sunny-rainbow',
      emblemVariant: 3,
      model3d: {
        pedestalType: 'shield-bastion',
        relicType: 'expert-specs',
        orbitCount: 4,
        metalHue: '#99F6E4',
        crystalColor: '#14B8A6',
        energyColor: '#38BDF8',
        accentColor: '#FDE047',
        ringTilt: 0.31,
        crownStyle: 'imperial',
        spinSpeed: 0.85,
      },
    },
    pep_05: {
      id: 'pep_05',
      packId: 'peppapig',
      maxTitle: '云棉星语 · 挚友苏西 MAX',
      maxFxName: '粉云绒星挚友星章',
      maxFoilStyle: 'Fluffy Cotton Rose Holo',
      maxLine: '咩咩，好朋友的最高荣誉送给你！小羊苏西为你贴满闪亮冠军小星星！',
      burstDesc: '软绵粉云环绕晴空 · 友谊缎带星光闪耀',
      palette: ['#EC4899', '#C084FC', '#93C5FD', '#FCE7F3'],
      emblemType: 'sunny-rainbow',
      emblemVariant: 4,
      model3d: {
        pedestalType: 'cloud-pedestal',
        relicType: 'ribbon-sticker',
        orbitCount: 5,
        metalHue: '#FBCFE8',
        crystalColor: '#EC4899',
        energyColor: '#C084FC',
        accentColor: '#93C5FD',
        ringTilt: 0.43,
        crownStyle: 'prism',
        spinSpeed: 0.97,
      },
    },
    pep_06: {
      id: 'pep_06',
      packId: 'peppapig',
      maxTitle: '碧坡灵跃 · 彩兔瑞贝卡 MAX',
      maxFxName: '翠谷胡萝卜星跃阵',
      maxFoilStyle: 'Meadow Turquoise Bounce',
      maxLine: '长耳朵听见你的正确答案啦！瑞贝卡开心蹦高高，为你送上翠绿星章！',
      burstDesc: '蔚蓝晴空缀满翠叶 · 灵动星光环绕山坡',
      palette: ['#06B6D4', '#FB923C', '#4ADE80', '#CFFAFE'],
      emblemType: 'sunny-rainbow',
      emblemVariant: 5,
      model3d: {
        pedestalType: 'meadow-mound',
        relicType: 'crystal-carrot',
        orbitCount: 3,
        metalHue: '#A5F3FC',
        crystalColor: '#06B6D4',
        energyColor: '#4ADE80',
        accentColor: '#FB923C',
        ringTilt: 0.55,
        crownStyle: 'prism',
        spinSpeed: 1.16,
      },
    },
    pep_07: {
      id: 'pep_07',
      packId: 'peppapig',
      maxTitle: '星海船长 · 寻宝丹尼 MAX',
      maxFxName: '碧海星舵宝藏罗盘',
      maxFoilStyle: 'Starlight Pirate Compass',
      maxLine: '汪汪，大船长发现满船智慧宝藏啦！丹尼扬起星光风帆带你乘风起航！',
      burstDesc: '紫金海舵指引航向 · 璀璨星浪扬帆远航',
      palette: ['#8B5CF6', '#38BDF8', '#FCD34D', '#EDE9FE'],
      emblemType: 'sunny-rainbow',
      emblemVariant: 6,
      model3d: {
        pedestalType: 'coral-terrace',
        relicType: 'star-anchor',
        orbitCount: 5,
        metalHue: '#FDE68A',
        crystalColor: '#8B5CF6',
        energyColor: '#38BDF8',
        accentColor: '#FCD34D',
        ringTilt: 0.38,
        crownStyle: 'imperial',
        spinSpeed: 0.99,
      },
    },
    pep_08: {
      id: 'pep_08',
      packId: 'peppapig',
      maxTitle: '金号乐使 · 欢鸣艾米丽 MAX',
      maxFxName: '明黄号角星音盛典',
      maxFoilStyle: 'Golden Trumpet Chime',
      maxLine: '嘟嘟，金色长鼻号角吹响凯旋曲！艾米丽为你奏出最响亮的赞美乐章！',
      burstDesc: '金色音波扩散晴空 · 蓝紫星韵齐声欢鸣',
      palette: ['#EAB308', '#93C5FD', '#A5B4FC', '#FEFCE8'],
      emblemType: 'sunny-rainbow',
      emblemVariant: 7,
      model3d: {
        pedestalType: 'star-podium',
        relicType: 'golden-horn',
        orbitCount: 5,
        metalHue: '#FEF08A',
        crystalColor: '#EAB308',
        energyColor: '#93C5FD',
        accentColor: '#A5B4FC',
        ringTilt: 0.46,
        crownStyle: 'royal',
        spinSpeed: 0.92,
      },
    },
    pep_09: {
      id: 'pep_09',
      packId: 'peppapig',
      maxTitle: '超能星侠 · 疾风佩德罗 MAX',
      maxFxName: '金阳披风超能冲锋',
      maxFoilStyle: 'Super Cape Amber Spark',
      maxLine: '超人披风迎风飞扬！佩德罗推推眼镜大声欢呼，聪明的你战无不胜！',
      burstDesc: '耀眼金芒化作披风 · 彩虹超能光环觉醒',
      palette: ['#F59E0B', '#F97316', '#4ADE80', '#FEF3C7'],
      emblemType: 'sunny-rainbow',
      emblemVariant: 8,
      model3d: {
        pedestalType: 'hex-radar',
        relicType: 'hero-cape',
        orbitCount: 4,
        metalHue: '#FCD34D',
        crystalColor: '#F59E0B',
        energyColor: '#F97316',
        accentColor: '#4ADE80',
        ringTilt: 0.61,
        crownStyle: 'nova',
        spinSpeed: 1.23,
      },
    },
    pep_10: {
      id: 'pep_10',
      packId: 'peppapig',
      maxTitle: '花穹船长 · 翠园猪爷 MAX',
      maxFxName: '向阳花海星帆礼赞',
      maxFoilStyle: 'Sunlit Greenhouse Opal',
      maxLine: '阳光花园里的向日葵全为你绽放！猪爷爷夸你每天都在茁壮成长！',
      burstDesc: '繁花温室溢满金光 · 紫翠星帆乘风启航',
      palette: ['#7C3AED', '#22C55E', '#FACC15', '#F3E8FF'],
      emblemType: 'sunny-rainbow',
      emblemVariant: 9,
      model3d: {
        pedestalType: 'meadow-mound',
        relicType: 'sunflower-helm',
        orbitCount: 5,
        metalHue: '#DDD6FE',
        crystalColor: '#22C55E',
        energyColor: '#7C3AED',
        accentColor: '#FACC15',
        ringTilt: 0.29,
        crownStyle: 'celestial',
        spinSpeed: 0.73,
      },
    },

    /* ==================== 8. 布鲁伊 (bluey) ==================== */
    blu_01: {
      id: 'blu_01',
      packId: 'bluey',
      maxTitle: '晴空彩球 · 奇想布鲁伊 MAX',
      maxFxName: '星虹气球无界奇想',
      maxFoilStyle: 'Brisbane Azure Balloon',
      maxLine: '最神奇的大冒险开始啦！布鲁伊举起七彩星光气球，和你玩转智慧世界！',
      burstDesc: '晴空彩球凌空飞舞 · 湛蓝星芒点燃奇想',
      palette: ['#3B82F6', '#FDE047', '#FB7185', '#DBEAFE'],
      emblemType: 'balloon-star',
      emblemVariant: 0,
      model3d: {
        pedestalType: 'star-podium',
        relicType: 'keepy-balloon',
        orbitCount: 6,
        metalHue: '#BFDBFE',
        crystalColor: '#3B82F6',
        energyColor: '#FDE047',
        accentColor: '#FB7185',
        ringTilt: 0.35,
        crownStyle: 'prism',
        spinSpeed: 1.09,
      },
    },
    blu_02: {
      id: 'blu_02',
      packId: 'bluey',
      maxTitle: '星梦暖阳 · 银河宾果 MAX',
      maxFxName: '蜜橙星系温柔漫游',
      maxFoilStyle: 'Honey Solar Nebula Foil',
      maxLine: '哇哦，整个太阳系都在对你眨眼睛！宾果用暖暖星光为你鼓掌加油！',
      burstDesc: '暖橙行星环绕轨道 · 梦幻星云柔光闪耀',
      palette: ['#F97316', '#FEF08A', '#C084FC', '#FFEDD5'],
      emblemType: 'balloon-star',
      emblemVariant: 1,
      model3d: {
        pedestalType: 'nebula-ring',
        relicType: 'solar-orrery',
        orbitCount: 7,
        metalHue: '#FDBA74',
        crystalColor: '#F97316',
        energyColor: '#C084FC',
        accentColor: '#FEF08A',
        ringTilt: 0.27,
        crownStyle: 'celestial',
        spinSpeed: 0.80,
      },
    },
    blu_03: {
      id: 'blu_03',
      packId: 'bluey',
      maxTitle: '摇滚树荫 · 创意班底特 MAX',
      maxFxName: '凤凰木庭欢乐律动',
      maxFoilStyle: 'Backyard Cobalt Groove',
      maxLine: '太神气啦小家伙！班底特爸爸弹起星光吉他，为你跳出最帅庆祝舞！',
      burstDesc: '湛蓝电光律动节拍 · 金星音浪席卷后院',
      palette: ['#1E40AF', '#38BDF8', '#FBBF24', '#DBEAFE'],
      emblemType: 'balloon-star',
      emblemVariant: 2,
      model3d: {
        pedestalType: 'octagonal-vault',
        relicType: 'star-guitar',
        orbitCount: 5,
        metalHue: '#93C5FD',
        crystalColor: '#1E40AF',
        energyColor: '#38BDF8',
        accentColor: '#FBBF24',
        ringTilt: 0.44,
        crownStyle: 'imperial',
        spinSpeed: 0.96,
      },
    },
    blu_04: {
      id: 'blu_04',
      packId: 'bluey',
      maxTitle: '琥珀朝晖 · 暖心奇莉 MAX',
      maxFxName: '向阳露台金辉守护',
      maxFoilStyle: 'Veranda Amber Silk',
      maxLine: '一步一步稳稳向前，妈妈为你感到无比骄傲！奇莉送上最温暖的拥抱！',
      burstDesc: '琥珀暖阳铺满露台 · 金葵光辉温柔绽放',
      palette: ['#D97706', '#FBBF24', '#FB7185', '#FEF3C7'],
      emblemType: 'balloon-star',
      emblemVariant: 3,
      model3d: {
        pedestalType: 'royal-lotus',
        relicType: 'sun-wreath',
        orbitCount: 5,
        metalHue: '#FDE68A',
        crystalColor: '#D97706',
        energyColor: '#FBBF24',
        accentColor: '#FB7185',
        ringTilt: 0.23,
        crownStyle: 'royal',
        spinSpeed: 0.74,
      },
    },
    blu_05: {
      id: 'blu_05',
      packId: 'bluey',
      maxTitle: '绯鹤女皇 · 闪耀玛芬 MAX',
      maxFxName: '火烈鸟冠霓虹狂欢',
      maxFoilStyle: 'Flamingo Queen Magenta',
      maxLine: '火烈鸟女皇大声宣布，今天的超级冠军非你莫属！玛芬为你欢呼！',
      burstDesc: '霓虹粉紫皇冠加冕 · 欢乐星花四射绽放',
      palette: ['#D946EF', '#F472B6', '#FDE047', '#FAE8FF'],
      emblemType: 'balloon-star',
      emblemVariant: 4,
      model3d: {
        pedestalType: 'diamond-throne',
        relicType: 'flamingo-crown',
        orbitCount: 6,
        metalHue: '#F5D0FE',
        crystalColor: '#D946EF',
        energyColor: '#F472B6',
        accentColor: '#FDE047',
        ringTilt: 0.56,
        crownStyle: 'royal',
        spinSpeed: 1.25,
      },
    },
    blu_06: {
      id: 'blu_06',
      packId: 'bluey',
      maxTitle: '星云萌宝 · 奇趣袜子 MAX',
      maxFxName: '紫蓝星枕欢跃光环',
      maxFoilStyle: 'Periwinkle Starlight Plush',
      maxLine: '汪呜，小袜子摇着发光小尾巴跑来啦！为你送上最软萌的满分大赞！',
      burstDesc: '柔蓝星云轻轻浮动 · 萌趣光点闪耀童房',
      palette: ['#6366F1', '#A5B4FC', '#F9A8D4', '#EEF2FF'],
      emblemType: 'balloon-star',
      emblemVariant: 5,
      model3d: {
        pedestalType: 'cloud-pedestal',
        relicType: 'plush-star',
        orbitCount: 4,
        metalHue: '#C7D2FE',
        crystalColor: '#6366F1',
        energyColor: '#A5B4FC',
        accentColor: '#F9A8D4',
        ringTilt: 0.49,
        crownStyle: 'celestial',
        spinSpeed: 1.03,
      },
    },
    blu_07: {
      id: 'blu_07',
      packId: 'bluey',
      maxTitle: '翠林智星 · 巧思克洛伊 MAX',
      maxFxName: '玻璃花房灵感星阵',
      maxFoilStyle: 'Glasshouse Emerald Mist',
      maxLine: '你的妙点子就像星星一样闪亮！克洛伊最喜欢和你一起解开大谜题！',
      burstDesc: '翡翠绿叶映照星灯 · 巧思妙想清泉涌动',
      palette: ['#10B981', '#6EE7B7', '#FEF08A', '#ECFDF5'],
      emblemType: 'balloon-star',
      emblemVariant: 6,
      model3d: {
        pedestalType: 'crystal-plinth',
        relicType: 'crystal-octopus',
        orbitCount: 5,
        metalHue: '#A7F3D0',
        crystalColor: '#10B981',
        energyColor: '#6EE7B7',
        accentColor: '#FEF08A',
        ringTilt: 0.37,
        crownStyle: 'prism',
        spinSpeed: 0.87,
      },
    },
    blu_08: {
      id: 'blu_08',
      packId: 'bluey',
      maxTitle: '星溪勇者 · 疾影麦肯齐 MAX',
      maxFxName: '夜空溪谷青光驰骋',
      maxFoilStyle: 'Starlit Creek Teal Foil',
      maxLine: '穿越星空溪谷全速奔跑！麦肯齐为你点赞，勇敢又敏捷的你最耀眼！',
      burstDesc: '青翠星河流光飞驰 · 星空罗盘照亮冒险',
      palette: ['#14B8A6', '#2DD4BF', '#E2E8F0', '#CCFBF1'],
      emblemType: 'balloon-star',
      emblemVariant: 7,
      model3d: {
        pedestalType: 'prism-dais',
        relicType: 'creek-compass',
        orbitCount: 5,
        metalHue: '#99F6E4',
        crystalColor: '#14B8A6',
        energyColor: '#2DD4BF',
        accentColor: '#E2E8F0',
        ringTilt: 0.53,
        crownStyle: 'nova',
        spinSpeed: 1.14,
      },
    },
    blu_09: {
      id: 'blu_09',
      packId: 'bluey',
      maxTitle: '赤原名将 · 勋章罗斯蒂 MAX',
      maxFxName: '骄阳球棒金星全垒',
      maxFoilStyle: 'Outback Terracotta Gold',
      maxLine: '漂亮的一记满分全垒打！罗斯蒂郑重向你敬礼，小小勇敢家真了不起！',
      burstDesc: '赤橙夕阳化作星盾 · 荣耀勋章璀璨加身',
      palette: ['#EA580C', '#F97316', '#FDE047', '#FFEDD5'],
      emblemType: 'balloon-star',
      emblemVariant: 8,
      model3d: {
        pedestalType: 'shield-bastion',
        relicType: 'cricket-medal',
        orbitCount: 4,
        metalHue: '#FDBA74',
        crystalColor: '#EA580C',
        energyColor: '#FDE047',
        accentColor: '#F97316',
        ringTilt: 0.30,
        crownStyle: 'imperial',
        spinSpeed: 0.94,
      },
    },
    blu_10: {
      id: 'blu_10',
      packId: 'bluey',
      maxTitle: '珊粉星姬 · 优雅可可 MAX',
      maxFxName: '粉卷贝壳彩虹旋舞',
      maxFoilStyle: 'Coral Poodle Shimmer',
      maxLine: '转个漂亮的魔法圈圈为你喝彩！可可觉得认真又细心的你超级厉害！',
      burstDesc: '珊瑚粉光轻盈旋舞 · 珍珠星环映照笑颜',
      palette: ['#EC4899', '#38BDF8', '#F9A8D4', '#FCE7F3'],
      emblemType: 'balloon-star',
      emblemVariant: 9,
      model3d: {
        pedestalType: 'coral-terrace',
        relicType: 'coral-ribbon',
        orbitCount: 5,
        metalHue: '#FBCFE8',
        crystalColor: '#EC4899',
        energyColor: '#38BDF8',
        accentColor: '#F9A8D4',
        ringTilt: 0.42,
        crownStyle: 'royal',
        spinSpeed: 0.91,
      },
    },

    /* ==================== 9. 超级飞侠 (superwings) ==================== */
    swg_01: {
      id: 'swg_01',
      packId: 'superwings',
      maxTitle: '超音赤翼 · 环球乐迪 MAX',
      maxFxName: '赤红马赫环宇星轨',
      maxFoilStyle: 'Mach Crimson Aero-Foil',
      maxLine: '超音速翼全面觉醒！我是乐迪，把最闪耀的环球冠军奖章准时送达！',
      burstDesc: '赤红音爆环绕地球 · 超音速星翼突破苍穹',
      palette: ['#EF4444', '#FACC15', '#38BDF8', '#FEE2E2'],
      emblemType: 'jet-globe',
      emblemVariant: 0,
      model3d: {
        pedestalType: 'orbital-pad',
        relicType: 'mach-wing',
        orbitCount: 7,
        metalHue: '#FCA5A5',
        crystalColor: '#EF4444',
        energyColor: '#FACC15',
        accentColor: '#38BDF8',
        ringTilt: 0.32,
        crownStyle: 'nova',
        spinSpeed: 1.30,
      },
    },
    swg_02: {
      id: 'swg_02',
      packId: 'superwings',
      maxTitle: '粉霞圣翼 · 守护小爱 MAX',
      maxFxName: '天际旋翼爱心光盾',
      maxFoilStyle: 'Rose Rotor Halo Prism',
      maxLine: '粉色救援旋翼星光全开！小爱飞跃云海而来，把温暖胜利欢呼送给你！',
      burstDesc: '粉霞旋翼划破晴空 · 守护星环温柔降临',
      palette: ['#EC4899', '#7DD3FC', '#FEF08A', '#FDF2F8'],
      emblemType: 'jet-globe',
      emblemVariant: 1,
      model3d: {
        pedestalType: 'orbital-pad',
        relicType: 'rescue-rotor',
        orbitCount: 6,
        metalHue: '#FBCFE8',
        crystalColor: '#EC4899',
        energyColor: '#7DD3FC',
        accentColor: '#FEF08A',
        ringTilt: 0.44,
        crownStyle: 'royal',
        spinSpeed: 1.06,
      },
    },
    swg_03: {
      id: 'swg_03',
      packId: 'superwings',
      maxTitle: '金枢匠神 · 机巧多多 MAX',
      maxFxName: '黄金天工星核重造',
      maxFoilStyle: 'Golden Gear Dynamo',
      maxLine: '终极黄金工具箱光芒万丈！多多为你点赞，任何难题都能巧手解开！',
      burstDesc: '鎏金齿轮共振星核 · 超级发明耀眼启动',
      palette: ['#EAB308', '#3B82F6', '#FDE047', '#FEFCE8'],
      emblemType: 'jet-globe',
      emblemVariant: 2,
      model3d: {
        pedestalType: 'hex-radar',
        relicType: 'dynamo-toolbox',
        orbitCount: 5,
        metalHue: '#FDE047',
        crystalColor: '#EAB308',
        energyColor: '#3B82F6',
        accentColor: '#FEFCE8',
        ringTilt: 0.27,
        crownStyle: 'imperial',
        spinSpeed: 0.92,
      },
    },
    swg_04: {
      id: 'swg_04',
      packId: 'superwings',
      maxTitle: '苍穹舞神 · 雷翼酷飞 MAX',
      maxFxName: '蔚蓝云霄星轨特技',
      maxFoilStyle: 'Aerobatic Cobalt Sonic',
      maxLine: '闪耀天空的特技时间到啦！酷飞在云端划出金色星星，庆祝你通关！',
      burstDesc: '湛蓝机翼划出流星 · 空中特技电光闪耀',
      palette: ['#2563EB', '#38BDF8', '#FACC15', '#DBEAFE'],
      emblemType: 'jet-globe',
      emblemVariant: 3,
      model3d: {
        pedestalType: 'star-podium',
        relicType: 'stunt-turbine',
        orbitCount: 6,
        metalHue: '#93C5FD',
        crystalColor: '#2563EB',
        energyColor: '#38BDF8',
        accentColor: '#FACC15',
        ringTilt: 0.62,
        crownStyle: 'nova',
        spinSpeed: 1.33,
      },
    },
    swg_05: {
      id: 'swg_05',
      packId: 'superwings',
      maxTitle: '天盾巡翼 · 正义包警长 MAX',
      maxFxName: '蓝白星律荣耀巡航',
      maxFoilStyle: 'Patrol Platinum Shield',
      maxLine: '超级巡逻光翼庄严展开！包警长嘉奖守规则又爱动脑的荣耀小明星！',
      burstDesc: '银蓝光盾守护航线 · 金星警徽璀璨升腾',
      palette: ['#1D4ED8', '#F59E0B', '#E2E8F0', '#DBEAFE'],
      emblemType: 'jet-globe',
      emblemVariant: 4,
      model3d: {
        pedestalType: 'shield-bastion',
        relicType: 'patrol-crest',
        orbitCount: 5,
        metalHue: '#E2E8F0',
        crystalColor: '#1D4ED8',
        energyColor: '#F59E0B',
        accentColor: '#DBEAFE',
        ringTilt: 0.22,
        crownStyle: 'imperial',
        spinSpeed: 0.86,
      },
    },
    swg_06: {
      id: 'swg_06',
      packId: 'superwings',
      maxTitle: '碧渊潜龙 · 沧溟小青 MAX',
      maxFxName: '深海翠波星潜巡礼',
      maxFoilStyle: 'Abyssal Emerald Hydro',
      maxLine: '深海星光隧道全速开启！小青乘着碧蓝洋流为你欢呼，思维好灵动！',
      burstDesc: '碧绿浪涌映照珊瑚 · 深海潜翼流光穿梭',
      palette: ['#10B981', '#22D3EE', '#4ADE80', '#D1FAE5'],
      emblemType: 'jet-globe',
      emblemVariant: 5,
      model3d: {
        pedestalType: 'coral-terrace',
        relicType: 'aqua-jet',
        orbitCount: 5,
        metalHue: '#6EE7B7',
        crystalColor: '#10B981',
        energyColor: '#22D3EE',
        accentColor: '#4ADE80',
        ringTilt: 0.47,
        crownStyle: 'prism',
        spinSpeed: 1.01,
      },
    },
    swg_07: {
      id: 'swg_07',
      packId: 'superwings',
      maxTitle: '原野翼灵 · 万兽卡文 MAX',
      maxFxName: '草原金风生灵共鸣',
      maxFoilStyle: 'Savanna Amber Wing',
      maxLine: '草原上的动物伙伴一起欢呼起来！卡文最佩服你敏锐又温暖的观察力！',
      burstDesc: '金色原野微风扬起 · 自然星纹与羽翼共鸣',
      palette: ['#B45309', '#84CC16', '#F59E0B', '#FEF3C7'],
      emblemType: 'jet-globe',
      emblemVariant: 6,
      model3d: {
        pedestalType: 'meadow-mound',
        relicType: 'safari-prop',
        orbitCount: 4,
        metalHue: '#FCD34D',
        crystalColor: '#84CC16',
        energyColor: '#F59E0B',
        accentColor: '#B45309',
        ringTilt: 0.39,
        crownStyle: 'celestial',
        spinSpeed: 0.95,
      },
    },
    swg_08: {
      id: 'swg_08',
      packId: 'superwings',
      maxTitle: '云舟智尊 · 传奇胡须 MAX',
      maxFxName: '环球星图双翼远航',
      maxFoilStyle: 'Vintage Sky-Atlas Gold',
      maxLine: '哈哈，传奇双翼带你环游星空世界！胡须爷爷称赞你智慧与勇气满载！',
      burstDesc: '鎏金星图铺展云端 · 经典双翼闪耀霞光',
      palette: ['#EA580C', '#FDE047', '#38BDF8', '#FFEDD5'],
      emblemType: 'jet-globe',
      emblemVariant: 7,
      model3d: {
        pedestalType: 'cloud-pedestal',
        relicType: 'biplane-atlas',
        orbitCount: 5,
        metalHue: '#FED7AA',
        crystalColor: '#EA580C',
        energyColor: '#FDE047',
        accentColor: '#38BDF8',
        ringTilt: 0.25,
        crownStyle: 'royal',
        spinSpeed: 0.71,
      },
    },
    swg_09: {
      id: 'swg_09',
      packId: 'superwings',
      maxTitle: '星河领航 · 穹宇米莉 MAX',
      maxFxName: '银河跃迁星环超频',
      maxFoilStyle: 'Galactic Starport Holo',
      maxLine: '星际航道全频点亮啦！米莉带你看满天星辰，你的思考比银河更耀眼！',
      burstDesc: '银河星环超速运转 · 深空极光点亮太空站',
      palette: ['#6366F1', '#38BDF8', '#C084FC', '#E0F2FE'],
      emblemType: 'jet-globe',
      emblemVariant: 8,
      model3d: {
        pedestalType: 'nebula-ring',
        relicType: 'orbital-sat',
        orbitCount: 7,
        metalHue: '#C7D2FE',
        crystalColor: '#6366F1',
        energyColor: '#38BDF8',
        accentColor: '#C084FC',
        ringTilt: 0.58,
        crownStyle: 'celestial',
        spinSpeed: 1.11,
      },
    },
    swg_10: {
      id: 'swg_10',
      packId: 'superwings',
      maxTitle: '晶岩破界 · 钻星淘淘 MAX',
      maxFxName: '琥珀星钻破岩寻宝',
      maxFoilStyle: 'Highland Amber Drill',
      maxLine: '钻破层层岩石找到最亮的智慧宝石！淘淘向你竖起黄金大拇指喝彩！',
      burstDesc: '琥珀晶钻旋转破界 · 秘境宝藏星光迸发',
      palette: ['#D97706', '#FACC15', '#38BDF8', '#FEF3C7'],
      emblemType: 'jet-globe',
      emblemVariant: 9,
      model3d: {
        pedestalType: 'octagonal-vault',
        relicType: 'amber-drill',
        orbitCount: 4,
        metalHue: '#FDE68A',
        crystalColor: '#D97706',
        energyColor: '#FACC15',
        accentColor: '#38BDF8',
        ringTilt: 0.50,
        crownStyle: 'nova',
        spinSpeed: 1.22,
      },
    },

    /* ==================== 10. 奥特曼 (ultraman) ==================== */
    ult_01: {
      id: 'ult_01',
      packId: 'ultraman',
      maxTitle: '闪耀圣光 · 究极迪迦 MAX',
      maxFxName: '闪耀哉佩利敖光辉',
      maxFoilStyle: 'Glitter Tiga Radiance',
      maxLine: '希望之光汇聚成永恒闪耀！迪迦奥特曼与你同行，你也能变成光！',
      burstDesc: '紫红金三辉交织冲霄 · 闪耀巨人降临圣地',
      palette: ['#F59E0B', '#7C3AED', '#DC2626', '#FEF08A'],
      emblemType: 'tiga-timer',
      emblemVariant: 0,
      model3d: {
        pedestalType: 'light-pyramid',
        relicType: 'spark-lence',
        orbitCount: 7,
        metalHue: '#FDE047',
        crystalColor: '#7C3AED',
        energyColor: '#F59E0B',
        accentColor: '#DC2626',
        ringTilt: 0.22,
        crownStyle: 'imperial',
        spinSpeed: 0.88,
      },
    },
    ult_02: {
      id: 'ult_02',
      packId: 'ultraman',
      maxTitle: '光辉究极 · 战神赛罗 MAX',
      maxFxName: '究极赛罗星辰之刃',
      maxFoilStyle: 'Shining Zero Plasma',
      maxLine: '突破极限闪耀全宇宙！赛罗奥特曼高举双刃为你喝彩，这题答得超帅！',
      burstDesc: '蓝红等离子光刃破空 · 宇宙最强战士觉醒',
      palette: ['#3B82F6', '#DC2626', '#38BDF8', '#FDE047'],
      emblemType: 'tiga-timer',
      emblemVariant: 1,
      model3d: {
        pedestalType: 'light-pyramid',
        relicType: 'zero-slugger',
        orbitCount: 6,
        metalHue: '#BAE6FD',
        crystalColor: '#3B82F6',
        energyColor: '#DC2626',
        accentColor: '#FDE047',
        ringTilt: 0.45,
        crownStyle: 'nova',
        spinSpeed: 1.24,
      },
    },
    ult_03: {
      id: 'ult_03',
      packId: 'ultraman',
      maxTitle: '奇迹闪星 · 苍穹戴拿 MAX',
      maxFxName: '索尔捷特奇迹星爆',
      maxFoilStyle: 'Miracle Flash Sapphire',
      maxLine: '永不放弃就能创造璀璨奇迹！戴拿奥特曼向勇敢前行的你致敬加油！',
      burstDesc: '蓝红金奇迹光环爆发 · 闪亮星辰照亮海天',
      palette: ['#2563EB', '#E11D48', '#FACC15', '#E0F2FE'],
      emblemType: 'tiga-timer',
      emblemVariant: 2,
      model3d: {
        pedestalType: 'nebula-ring',
        relicType: 'reflasher-core',
        orbitCount: 6,
        metalHue: '#93C5FD',
        crystalColor: '#2563EB',
        energyColor: '#FACC15',
        accentColor: '#E11D48',
        ringTilt: 0.36,
        crownStyle: 'celestial',
        spinSpeed: 1.04,
      },
    },
    ult_04: {
      id: 'ult_04',
      packId: 'ultraman',
      maxTitle: '至高大地 · 圣红盖亚 MAX',
      maxFxName: '光子流线大地神光',
      maxFoilStyle: 'Supreme Gaia Photon',
      maxLine: '整颗星球的光芒都在为你加油！盖亚奥特曼称赞沉着勇敢的小小英雄！',
      burstDesc: '赤金光子流线贯通天地 · 大地至高圣辉降临',
      palette: ['#DC2626', '#F59E0B', '#38BDF8', '#FEF3C7'],
      emblemType: 'tiga-timer',
      emblemVariant: 3,
      model3d: {
        pedestalType: 'shield-bastion',
        relicType: 'esplender-orb',
        orbitCount: 5,
        metalHue: '#FCD34D',
        crystalColor: '#DC2626',
        energyColor: '#F59E0B',
        accentColor: '#38BDF8',
        ringTilt: 0.28,
        crownStyle: 'imperial',
        spinSpeed: 0.90,
      },
    },
    ult_05: {
      id: 'ult_05',
      packId: 'ultraman',
      maxTitle: '德尔塔星 · 极光泽塔 MAX',
      maxFxName: '泽斯蒂姆星穹光线',
      maxFoilStyle: 'Delta Rise Cyber-Cyan',
      maxLine: '宇宙级的热血力量全开啦！泽塔奥特曼为你欢呼，你真是超级大明星！',
      burstDesc: '极光天蓝星环高速旋转 · 热血英雄光柱觉醒',
      palette: ['#0EA5E9', '#38BDF8', '#FACC15', '#E0F2FE'],
      emblemType: 'tiga-timer',
      emblemVariant: 4,
      model3d: {
        pedestalType: 'orbital-pad',
        relicType: 'z-riser-medal',
        orbitCount: 7,
        metalHue: '#7DD3FC',
        crystalColor: '#0EA5E9',
        energyColor: '#38BDF8',
        accentColor: '#FACC15',
        ringTilt: 0.54,
        crownStyle: 'prism',
        spinSpeed: 1.28,
      },
    },
    ult_06: {
      id: 'ult_06',
      packId: 'ultraman',
      maxTitle: '银红始源 · 传奇初代 MAX',
      maxFxName: '斯派修姆星云圣光',
      maxFoilStyle: 'M78 Silver-Ruby Legend',
      maxLine: '来自光之国的荣耀光芒照耀着你！初代奥特曼为你点亮不灭勇气灯塔！',
      burstDesc: '银红始源光波划破星河 · 光之国传奇圣辉闪耀',
      palette: ['#EF4444', '#10B981', '#E2E8F0', '#FEF08A'],
      emblemType: 'tiga-timer',
      emblemVariant: 5,
      model3d: {
        pedestalType: 'light-pyramid',
        relicType: 'beta-capsule',
        orbitCount: 5,
        metalHue: '#E2E8F0',
        crystalColor: '#EF4444',
        energyColor: '#10B981',
        accentColor: '#FEF08A',
        ringTilt: 0.20,
        crownStyle: 'imperial',
        spinSpeed: 0.76,
      },
    },
    ult_07: {
      id: 'ult_07',
      packId: 'ultraman',
      maxTitle: '冰斧炽星 · 智勇赛文 MAX',
      maxFxName: '艾梅利姆翠光星刃',
      maxFoilStyle: 'Slugger Crimson Emerald',
      maxLine: '冷静观察与坚定勇气缺一不可！赛文奥特曼为你颁发璀璨星光勋章！',
      burstDesc: '红银星刃伴随翠绿光束 · 等离子火花璀璨盛放',
      palette: ['#B91C1C', '#22C55E', '#CBD5E1', '#DCFCE7'],
      emblemType: 'tiga-timer',
      emblemVariant: 6,
      model3d: {
        pedestalType: 'octagonal-vault',
        relicType: 'eye-slugger',
        orbitCount: 5,
        metalHue: '#CBD5E1',
        crystalColor: '#B91C1C',
        energyColor: '#22C55E',
        accentColor: '#DCFCE7',
        ringTilt: 0.40,
        crownStyle: 'royal',
        spinSpeed: 0.94,
      },
    },
    ult_08: {
      id: 'ult_08',
      packId: 'ultraman',
      maxTitle: '凤凰炽勇 · 牵绊梦比 MAX',
      maxFxName: '凤凰梦比姆炽焰光环',
      maxFoilStyle: 'Phoenix Brave Flame',
      maxLine: '伙伴的牵绊化作无限燃烧的奇迹！梦比优斯与你一起守护绚烂未来！',
      burstDesc: '金红凤凰光翼振翅凌空 · 炽热牵绊火花绽放',
      palette: ['#F97316', '#DC2626', '#FDE047', '#FFEDD5'],
      emblemType: 'tiga-timer',
      emblemVariant: 7,
      model3d: {
        pedestalType: 'prism-dais',
        relicType: 'mebius-brace',
        orbitCount: 6,
        metalHue: '#FDBA74',
        crystalColor: '#F97316',
        energyColor: '#DC2626',
        accentColor: '#FDE047',
        ringTilt: 0.49,
        crownStyle: 'nova',
        spinSpeed: 1.13,
      },
    },
    ult_09: {
      id: 'ult_09',
      packId: 'ultraman',
      maxTitle: '原生圣剑 · 银河欧布 MAX',
      maxFxName: '圣剑四象星辉合鸣',
      maxFoilStyle: 'Orb Origin Chromatic',
      maxLine: '风火水土四重光芒为你闪耀！欧布奥特曼吹响星河凯歌赞美聪明的你！',
      burstDesc: '星辰圆环四象流光共鸣 · 银河圣剑破空绽放',
      palette: ['#E11D48', '#38BDF8', '#FACC15', '#F1F5F9'],
      emblemType: 'tiga-timer',
      emblemVariant: 8,
      model3d: {
        pedestalType: 'nebula-ring',
        relicType: 'orb-caliber',
        orbitCount: 6,
        metalHue: '#F1F5F9',
        crystalColor: '#E11D48',
        energyColor: '#38BDF8',
        accentColor: '#FACC15',
        ringTilt: 0.34,
        crownStyle: 'prism',
        spinSpeed: 1.00,
      },
    },
    ult_10: {
      id: 'ult_10',
      packId: 'ultraman',
      maxTitle: '尊皇光脉 · 破命捷德 MAX',
      maxFxName: '毁灭爆裂希望星辉',
      maxFoilStyle: 'Royal Mega-Master Crimson',
      maxLine: '勇敢前行就能亲手创造光明的未来！捷德奥特曼为你喝彩，小英雄真棒！',
      burstDesc: '绯红星芒冲破命运苍穹 · 尊皇光柱巍然降临',
      palette: ['#F43F5E', '#38BDF8', '#FACC15', '#FFE4E6'],
      emblemType: 'tiga-timer',
      emblemVariant: 9,
      model3d: {
        pedestalType: 'light-pyramid',
        relicType: 'king-scepter',
        orbitCount: 7,
        metalHue: '#FDE047',
        crystalColor: '#F43F5E',
        energyColor: '#38BDF8',
        accentColor: '#FACC15',
        ringTilt: 0.58,
        crownStyle: 'imperial',
        spinSpeed: 1.19,
      },
    },
  };

  const ALL_MAX_IDS = Object.keys(MAX_META);

  const FALLBACK_META = {
    id: 'max_default',
    packId: 'labrador',
    maxTitle: '星穹至臻 · 闪耀觉醒 MAX',
    maxFxName: '星辰万象至臻圣辉',
    maxFoilStyle: 'Prismatic Diamond Crown',
    maxLine: '至臻星光全面觉醒！勇敢爱动脑的小小英雄，今天也闪耀全场！',
    burstDesc: '至臻星冕破界降临 · 璀璨极光环绕加身',
    palette: ['#FACC15', '#38BDF8', '#C084FC', '#FEF9C3'],
    emblemType: 'shield-crown',
    emblemVariant: 0,
    model3d: {
      pedestalType: 'prism-dais',
      relicType: 'golden-shield',
      orbitCount: 5,
      metalHue: '#FDE047',
      crystalColor: '#38BDF8',
      energyColor: '#FACC15',
      accentColor: '#C084FC',
      ringTilt: 0.30,
      crownStyle: 'imperial',
      spinSpeed: 0.90,
    },
  };

  function hexToRgba(hex, alpha) {
    const clean = String(hex || '#FACC15').replace('#', '').trim();
    const full = clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean.padEnd(6, '0').slice(0, 6);
    const r = parseInt(full.slice(0, 2), 16) || 0;
    const g = parseInt(full.slice(2, 4), 16) || 0;
    const b = parseInt(full.slice(4, 6), 16) || 0;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function getMeta(cardId) {
    if (cardId && Object.prototype.hasOwnProperty.call(MAX_META, cardId)) {
      return MAX_META[cardId];
    }
    return FALLBACK_META;
  }

  function getAll() {
    return ALL_MAX_IDS.map((id) => MAX_META[id]);
  }

  function getMaxStyleVars(cardId) {
    const meta = getMeta(cardId);
    const [p1, p2, p3, p4] = meta.palette;
    const borderGrad = `linear-gradient(135deg, ${p4} 0%, ${p1} 26%, ${p2} 54%, ${p3} 78%, ${p4} 100%)`;
    const glow = hexToRgba(p1, 0.72);
    const aura = hexToRgba(p2, 0.48);
    return (
      `--max-p1:${p1};` +
      `--max-p2:${p2};` +
      `--max-p3:${p3};` +
      `--max-p4:${p4};` +
      `--max-border-grad:${borderGrad};` +
      `--max-glow:${glow};` +
      `--max-aura:${aura};`
    );
  }

  /* ==================== 轻量级零外链 MAX 矢量 SVG 图层生成器 ==================== */
  function star4(cx, cy, r, fill, opacity, cls) {
    const inner = +(r * 0.28).toFixed(2);
    const pts = [
      `${cx},${+(cy - r).toFixed(1)}`,
      `${+(cx + inner).toFixed(1)},${+(cy - inner).toFixed(1)}`,
      `${+(cx + r).toFixed(1)},${cy}`,
      `${+(cx + inner).toFixed(1)},${+(cy + inner).toFixed(1)}`,
      `${cx},${+(cy + r).toFixed(1)}`,
      `${+(cx - inner).toFixed(1)},${+(cy + inner).toFixed(1)}`,
      `${+(cx - r).toFixed(1)},${cy}`,
      `${+(cx - inner).toFixed(1)},${+(cy - inner).toFixed(1)}`,
    ].join(' ');
    return `<polygon class="max-star ${cls || ''}" points="${pts}" fill="${fill}" opacity="${opacity}"/>`;
  }

  function regularPolygonPoints(cx, cy, r, sides, offsetDeg) {
    const pts = [];
    for (let i = 0; i < sides; i += 1) {
      const ang = ((offsetDeg + (i * 360) / sides) * Math.PI) / 180;
      pts.push(`${(cx + Math.cos(ang) * r).toFixed(1)},${(cy + Math.sin(ang) * r).toFixed(1)}`);
    }
    return pts.join(' ');
  }

  function buildCrownRays(variant, rayGradId) {
    const cx = 130;
    const cy = 122 + (variant % 3) * 6;
    const count = 12 + (variant % 4) * 2;
    const startDeg = variant * 7;
    let out = '';
    for (let i = 0; i < count; i += 1) {
      const ang = ((startDeg + (i * 360) / count) * Math.PI) / 180;
      const major = i % 2 === 0;
      const r1 = major ? 44 : 56;
      const r2 = major ? 116 : 92;
      const x1 = (cx + Math.cos(ang) * r1).toFixed(1);
      const y1 = (cy + Math.sin(ang) * r1).toFixed(1);
      const x2 = (cx + Math.cos(ang) * r2).toFixed(1);
      const y2 = (cy + Math.sin(ang) * r2).toFixed(1);
      out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${major ? 1.9 : 1.0}"/>`;
    }
    return `<g class="max-ray-fan" stroke="url(#${rayGradId})" stroke-linecap="round" opacity="0.34">${out}</g>`;
  }

  function buildVariantHalo(variant, gradId, p1, p2, p3, p4) {
    const cx = 130;
    const cy = 132;
    const gUrl = `url(#${gradId})`;
    switch (variant % 10) {
      case 0:
        return `
          <g class="max-orbit-ring" fill="none" stroke="${gUrl}">
            <circle cx="${cx}" cy="${cy}" r="88" stroke-width="2.1" opacity="0.72"/>
            <circle cx="${cx}" cy="${cy}" r="76" stroke-width="1.2" stroke-dasharray="9 6" opacity="0.58"/>
            <polygon points="${regularPolygonPoints(cx, cy, 94, 8, 22.5)}" stroke-width="1.1" opacity="0.42"/>
          </g>`;
      case 1:
        return `
          <g class="max-orbit-ring" fill="none" stroke="${gUrl}">
            <circle cx="${cx}" cy="${cy}" r="84" stroke-width="1.8" stroke-dasharray="14 6" opacity="0.68"/>
            <ellipse cx="${cx}" cy="${cy}" rx="98" ry="44" transform="rotate(-20 ${cx} ${cy})" stroke-width="1.6" opacity="0.62"/>
            <ellipse cx="${cx}" cy="${cy}" rx="98" ry="44" transform="rotate(20 ${cx} ${cy})" stroke-width="1.2" stroke-dasharray="5 6" opacity="0.48"/>
          </g>`;
      case 2:
        return `
          <g class="max-orbit-ring" fill="none" stroke="${gUrl}">
            <polygon points="${regularPolygonPoints(cx, cy, 90, 8, 0)}" stroke-width="2.0" opacity="0.72"/>
            <polygon points="${regularPolygonPoints(cx, cy, 78, 8, 22.5)}" stroke-width="1.2" opacity="0.54"/>
            <circle cx="${cx}" cy="${cy}" r="66" stroke-width="1.1" stroke-dasharray="4 6" opacity="0.52"/>
          </g>`;
      case 3:
        return `
          <g class="max-orbit-ring" fill="none" stroke="${gUrl}">
            <polygon points="${regularPolygonPoints(cx, cy, 92, 6, -30)}" stroke-width="2.0" opacity="0.70"/>
            <polygon points="${regularPolygonPoints(cx, cy, 92, 6, 0)}" stroke-width="1.3" opacity="0.50"/>
            <circle cx="${cx}" cy="${cy}" r="74" stroke-width="1.4" stroke-dasharray="10 5" opacity="0.58"/>
          </g>`;
      case 4:
        return `
          <g class="max-orbit-ring" fill="none" stroke="${gUrl}">
            <ellipse cx="${cx}" cy="${cy}" rx="94" ry="52" transform="rotate(-28 ${cx} ${cy})" stroke-width="1.8" opacity="0.68"/>
            <ellipse cx="${cx}" cy="${cy}" rx="94" ry="52" transform="rotate(28 ${cx} ${cy})" stroke-width="1.8" opacity="0.68"/>
            <circle cx="${cx}" cy="${cy}" r="82" stroke-width="1.1" stroke-dasharray="3 7" opacity="0.54"/>
          </g>`;
      case 5: {
        let ticks = '';
        for (let i = 0; i < 12; i += 1) {
          const ang = (i * 30 * Math.PI) / 180;
          const x1 = (cx + Math.cos(ang) * 78).toFixed(1);
          const y1 = (cy + Math.sin(ang) * 78).toFixed(1);
          const x2 = (cx + Math.cos(ang) * 90).toFixed(1);
          const y2 = (cy + Math.sin(ang) * 90).toFixed(1);
          ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${i % 3 === 0 ? 2.2 : 1.2}"/>`;
        }
        return `
          <g class="max-orbit-ring" fill="none" stroke="${gUrl}">
            <circle cx="${cx}" cy="${cy}" r="84" stroke-width="1.8" opacity="0.68"/>
            <circle cx="${cx}" cy="${cy}" r="72" stroke-width="1.1" opacity="0.52"/>
            <g opacity="0.72">${ticks}</g>
          </g>`;
      }
      case 6: {
        let beads = '';
        for (let i = 0; i < 12; i += 1) {
          const ang = (i * 30 * Math.PI) / 180;
          const bx = (cx + Math.cos(ang) * 86).toFixed(1);
          const by = (cy + Math.sin(ang) * 86).toFixed(1);
          beads += `<circle cx="${bx}" cy="${by}" r="${i % 2 === 0 ? 2.8 : 1.7}" fill="${i % 2 === 0 ? p4 : p3}" stroke="none" opacity="0.82"/>`;
        }
        return `
          <g class="max-orbit-ring" fill="none" stroke="${gUrl}">
            <circle cx="${cx}" cy="${cy}" r="86" stroke-width="1.5" stroke-dasharray="12 6" opacity="0.64"/>
            <circle cx="${cx}" cy="${cy}" r="74" stroke-width="1.8" opacity="0.62"/>
            ${beads}
          </g>`;
      }
      case 7:
        return `
          <g class="max-orbit-ring" fill="none" stroke="${gUrl}">
            <polygon points="${cx},${cy - 94} ${cx + 90},${cy} ${cx},${cy + 94} ${cx - 90},${cy}" stroke-width="1.9" opacity="0.66"/>
            <circle cx="${cx}" cy="${cy}" r="82" stroke-width="1.5" stroke-dasharray="8 8" opacity="0.60"/>
            <circle cx="${cx}" cy="${cy}" r="68" stroke-width="1.1" opacity="0.46"/>
          </g>`;
      case 8:
        return `
          <g class="max-orbit-ring" fill="none" stroke="${gUrl}">
            <polygon points="${regularPolygonPoints(cx, cy, 92, 5, -90)}" stroke-width="1.8" opacity="0.64"/>
            <polygon points="${regularPolygonPoints(cx, cy, 92, 5, 90)}" stroke-width="1.3" opacity="0.48"/>
            <circle cx="${cx}" cy="${cy}" r="80" stroke-width="1.6" stroke-dasharray="16 6" opacity="0.62"/>
          </g>`;
      default:
        return `
          <g class="max-orbit-ring" fill="none" stroke="${gUrl}">
            <path d="M52 94 A86 86 0 0 1 208 94" stroke-width="2.2" opacity="0.76"/>
            <path d="M208 170 A86 86 0 0 1 52 170" stroke-width="2.2" opacity="0.76"/>
            <circle cx="${cx}" cy="${cy}" r="74" stroke-width="1.3" stroke-dasharray="6 5" opacity="0.58"/>
            <circle cx="${cx}" cy="${cy}" r="94" stroke-width="1.0" stroke-dasharray="2 8" opacity="0.50"/>
          </g>`;
    }
  }

  function buildThemeSigil(emblemType, variant, gradId, radGradId, p1, p2, p3, p4) {
    const gUrl = `url(#${gradId})`;
    const rUrl = `url(#${radGradId})`;
    const rot = ((variant - 4.5) * 2.2).toFixed(1);
    const sc = (0.94 + (variant % 3) * 0.04).toFixed(2);
    const transform = `translate(130 132) rotate(${rot}) scale(${sc}) translate(-130 -132)`;

    let body = '';
    switch (emblemType) {
      case 'shield-crown':
        body = `
          <path d="M130 78 L174 94 L168 144 C165 168 149 184 130 194 C111 184 95 168 92 144 L86 94 Z" fill="${rUrl}" stroke="${gUrl}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M130 92 L162 104 L158 141 C155 159 144 171 130 179 C116 171 105 159 102 141 L98 104 Z" fill="none" stroke="${p4}" stroke-width="1.2" opacity="0.68"/>
          <path d="M104 74 L114 54 L130 66 L146 54 L156 74 Z" fill="${hexToRgba(p1, 0.24)}" stroke="${p4}" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M112 132 L130 148 L148 132" fill="none" stroke="${p4}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>`;
        break;
      case 'heart-wings':
        body = `
          <path d="M90 124 C66 108 52 96 46 80 C62 84 78 90 92 104 C74 98 58 98 44 106 C58 118 74 128 92 136" fill="${hexToRgba(p2, 0.18)}" stroke="${gUrl}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M170 124 C194 108 208 96 214 80 C198 84 182 90 168 104 C186 98 202 98 216 106 C202 118 186 128 168 136" fill="${hexToRgba(p2, 0.18)}" stroke="${gUrl}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M130 184 C130 184 88 154 88 120 C88 101 102 88 117 88 C124 88 128 92 130 98 C132 92 136 88 143 88 C158 88 172 101 172 120 C172 154 130 184 130 184 Z" fill="${rUrl}" stroke="${gUrl}" stroke-width="2.4" stroke-linejoin="round"/>
          <polygon points="130,112 144,132 130,152 116,132" fill="none" stroke="${p4}" stroke-width="1.5" opacity="0.82"/>`;
        break;
      case 'paw-radar':
        body = `
          <circle cx="130" cy="134" r="56" fill="${rUrl}" stroke="${gUrl}" stroke-width="2.0" stroke-dasharray="14 6"/>
          <line x1="130" y1="68" x2="130" y2="200" stroke="${p3}" stroke-width="1.1" opacity="0.52"/>
          <line x1="64" y1="134" x2="196" y2="134" stroke="${p3}" stroke-width="1.1" opacity="0.52"/>
          <ellipse cx="102" cy="112" rx="9" ry="12" transform="rotate(-18 102 112)" fill="${hexToRgba(p1, 0.24)}" stroke="${gUrl}" stroke-width="1.8"/>
          <ellipse cx="121" cy="100" rx="9" ry="13" transform="rotate(-6 121 100)" fill="${hexToRgba(p1, 0.24)}" stroke="${gUrl}" stroke-width="1.8"/>
          <ellipse cx="139" cy="100" rx="9" ry="13" transform="rotate(6 139 100)" fill="${hexToRgba(p1, 0.24)}" stroke="${gUrl}" stroke-width="1.8"/>
          <ellipse cx="158" cy="112" rx="9" ry="12" transform="rotate(18 158 112)" fill="${hexToRgba(p1, 0.24)}" stroke="${gUrl}" stroke-width="1.8"/>
          <path d="M104 146 C104 130 116 124 130 124 C144 124 156 130 156 146 C156 160 144 168 130 164 C116 168 104 160 104 146 Z" fill="${hexToRgba(p2, 0.22)}" stroke="${p4}" stroke-width="2.0"/>`;
        break;
      case 'castle-crystal':
        body = `
          <polygon points="130,66 184,132 130,198 76,132" fill="${rUrl}" stroke="${gUrl}" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M98 168 L98 124 L106 112 L114 124 L114 136 L122 136 L122 102 L130 82 L138 102 L138 136 L146 136 L146 124 L154 112 L162 124 L162 168 Z" fill="${hexToRgba(p1, 0.20)}" stroke="${p4}" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M122 168 L122 150 A8 8 0 0 1 138 150 L138 168" fill="none" stroke="${gUrl}" stroke-width="1.5"/>`;
        break;
      case 'cloud-ribbon':
        body = `
          <path d="M84 158 C68 158 58 146 62 132 C64 120 75 114 86 116 C92 100 108 92 126 96 C138 86 158 90 166 104 C180 102 194 112 196 126 C200 144 188 158 172 158 Z" fill="${rUrl}" stroke="${gUrl}" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M130 86 C118 72 96 72 96 86 C96 98 116 96 130 86 Z" fill="${hexToRgba(p2, 0.28)}" stroke="${p4}" stroke-width="1.8"/>
          <path d="M130 86 C142 72 164 72 164 86 C164 98 144 96 130 86 Z" fill="${hexToRgba(p2, 0.28)}" stroke="${p4}" stroke-width="1.8"/>
          <circle cx="130" cy="86" r="6" fill="${p4}" opacity="0.82"/>`;
        break;
      case 'harmony-prism':
        body = `
          <polygon points="${regularPolygonPoints(130, 132, 60, 6, -90)}" fill="${rUrl}" stroke="${gUrl}" stroke-width="2.0" stroke-linejoin="round"/>
          <polygon points="${regularPolygonPoints(130, 132, 60, 6, 90)}" fill="none" stroke="${p4}" stroke-width="1.5" opacity="0.72"/>
          <path d="M72 122 C54 108 50 92 60 80 C66 96 76 106 88 112" fill="none" stroke="${gUrl}" stroke-width="2.0" stroke-linecap="round"/>
          <path d="M188 122 C206 108 210 92 200 80 C194 96 184 106 172 112" fill="none" stroke="${gUrl}" stroke-width="2.0" stroke-linecap="round"/>
          <polygon points="130,104 148,132 130,160 112,132" fill="${hexToRgba(p1, 0.24)}" stroke="${p4}" stroke-width="1.8"/>`;
        break;
      case 'sunny-rainbow':
        body = `
          <path d="M68 158 A62 62 0 0 1 192 158" fill="none" stroke="${p1}" stroke-width="4.5" stroke-linecap="round" opacity="0.62"/>
          <path d="M80 158 A50 50 0 0 1 180 158" fill="none" stroke="${p2}" stroke-width="4.0" stroke-linecap="round" opacity="0.62"/>
          <path d="M92 158 A38 38 0 0 1 168 158" fill="none" stroke="${p3}" stroke-width="3.5" stroke-linecap="round" opacity="0.62"/>
          <circle cx="130" cy="144" r="22" fill="${rUrl}" stroke="${p4}" stroke-width="2.0"/>
          <path d="M56 164 C52 154 62 146 72 150 C78 142 90 146 92 156 C98 158 96 168 88 168 L60 168 Z" fill="${hexToRgba(p4, 0.26)}" stroke="${gUrl}" stroke-width="1.4"/>
          <path d="M168 168 C162 168 160 158 166 156 C168 146 180 142 186 150 C196 146 206 154 202 164 L198 168 Z" fill="${hexToRgba(p4, 0.26)}" stroke="${gUrl}" stroke-width="1.4"/>`;
        break;
      case 'balloon-star':
        body = `
          <polygon points="${regularPolygonPoints(130, 134, 54, 5, -90)}" fill="${rUrl}" stroke="${gUrl}" stroke-width="2.2" stroke-linejoin="round"/>
          <ellipse cx="86" cy="108" rx="18" ry="23" fill="${hexToRgba(p1, 0.24)}" stroke="${p4}" stroke-width="1.8"/>
          <path d="M86 131 C82 148 92 162 84 178" fill="none" stroke="${p4}" stroke-width="1.4" stroke-linecap="round" opacity="0.72"/>
          <ellipse cx="174" cy="108" rx="18" ry="23" fill="${hexToRgba(p2, 0.24)}" stroke="${p4}" stroke-width="1.8"/>
          <path d="M174 131 C178 148 168 162 176 178" fill="none" stroke="${p4}" stroke-width="1.4" stroke-linecap="round" opacity="0.72"/>`;
        break;
      case 'jet-globe':
        body = `
          <circle cx="130" cy="134" r="54" fill="${rUrl}" stroke="${gUrl}" stroke-width="2.0"/>
          <ellipse cx="130" cy="134" rx="26" ry="54" fill="none" stroke="${p3}" stroke-width="1.3" opacity="0.62"/>
          <ellipse cx="130" cy="134" rx="54" ry="20" fill="none" stroke="${p3}" stroke-width="1.3" opacity="0.62"/>
          <path d="M130 74 L144 126 L186 144 L142 146 L130 176 L118 146 L74 144 L116 126 Z" fill="${hexToRgba(p1, 0.26)}" stroke="${p4}" stroke-width="2.0" stroke-linejoin="round"/>`;
        break;
      case 'tiga-timer':
      default:
        body = `
          <path d="M56 106 L108 124 L130 156 L152 124 L204 106 L168 146 L130 184 L92 146 Z" fill="${hexToRgba(p2, 0.22)}" stroke="${gUrl}" stroke-width="2.2" stroke-linejoin="round"/>
          <polygon points="130,84 162,132 130,180 98,132" fill="${rUrl}" stroke="${p4}" stroke-width="2.4" stroke-linejoin="round"/>
          <polygon points="130,100 148,132 130,164 112,132" fill="${hexToRgba(p1, 0.28)}" stroke="${p3}" stroke-width="1.6"/>
          <circle cx="130" cy="132" r="10" fill="${hexToRgba(p4, 0.55)}" stroke="${p4}" stroke-width="1.5"/>`;
        break;
    }

    return `<g class="max-sigil-group" transform="${transform}" opacity="0.86">${body}</g>`;
  }

  function buildCornerFiligree(variant, gradId, p4) {
    const gUrl = `url(#${gradId})`;
    const inset = 12 + (variant % 2) * 2;
    const arm = 30 + (variant % 3) * 4;
    const diag = inset + 12;
    const x2 = 260 - inset;
    const y2 = 320 - inset;
    return `
      <g class="max-filigree" fill="none" stroke="${gUrl}" stroke-linecap="round" stroke-linejoin="round" opacity="0.78">
        <path d="M${inset} ${inset + arm} L${inset} ${inset} L${inset + arm} ${inset}" stroke-width="2.2"/>
        <path d="M${x2 - arm} ${inset} L${x2} ${inset} L${x2} ${inset + arm}" stroke-width="2.2"/>
        <path d="M${inset} ${y2 - arm} L${inset} ${y2} L${inset + arm} ${y2}" stroke-width="2.2"/>
        <path d="M${x2 - arm} ${y2} L${x2} ${y2} L${x2} ${y2 - arm}" stroke-width="2.2"/>
        <polygon points="${diag},${diag - 4} ${diag + 4},${diag} ${diag},${diag + 4} ${diag - 4},${diag}" fill="${p4}" stroke="none" opacity="0.85"/>
        <polygon points="${260 - diag},${diag - 4} ${264 - diag},${diag} ${260 - diag},${diag + 4} ${256 - diag},${diag}" fill="${p4}" stroke="none" opacity="0.85"/>
        <polygon points="${diag},${320 - diag - 4} ${diag + 4},${320 - diag} ${diag},${320 - diag + 4} ${diag - 4},${320 - diag}" fill="${p4}" stroke="none" opacity="0.85"/>
        <polygon points="${260 - diag},${320 - diag - 4} ${264 - diag},${320 - diag} ${260 - diag},${320 - diag + 4} ${256 - diag},${320 - diag}" fill="${p4}" stroke="none" opacity="0.85"/>
      </g>`;
  }

  function buildDiamondStars(variant, p1, p2, p3, p4) {
    const dy = (variant % 3) * 5;
    const dx = (variant % 4) * 3;
    return [
      star4(130, 26 + (variant % 2) * 3, 10.5, p4, 0.96, 'max-twinkle-a'),
      star4(36 + dx, 68 + dy, 7.5, p1, 0.92, 'max-twinkle-b'),
      star4(224 - dx, 68 + dy, 7.5, p3, 0.92, 'max-twinkle-c'),
      star4(28 + dx, 186 - dy, 6.8, p2, 0.88, 'max-twinkle-c'),
      star4(232 - dx, 186 - dy, 6.8, p4, 0.88, 'max-twinkle-a'),
      star4(130, 286 - (variant % 2) * 4, 8.0, p3, 0.90, 'max-twinkle-b'),
    ].join('');
  }

  function buildMaxLayerHTML(cardId) {
    const meta = getMeta(cardId);
    const [p1, p2, p3, p4] = meta.palette;
    const safeId = String(meta.id || cardId || 'max').replace(/[^a-zA-Z0-9_-]/g, '');
    const u = _uid++;
    const gradId = `g-max-${safeId}-${u}`;
    const radId = `g-max-rad-${safeId}-${u}`;
    const rayId = `g-max-ray-${safeId}-${u}`;
    const v = Number.isInteger(meta.emblemVariant) ? meta.emblemVariant : 0;
    const gx1 = v % 2 === 0 ? '0%' : '100%';
    const gx2 = v % 2 === 0 ? '100%' : '0%';

    return (
      `<div class="max-el max-aura-glow" style="background:radial-gradient(circle at 50% 40%, ${hexToRgba(p1, 0.34)} 0%, ${hexToRgba(p2, 0.16)} 48%, transparent 74%);"></div>` +
      `<div class="max-el max-crown-sheen"></div>` +
      `<svg class="max-svg max-emblem-${meta.emblemType} max-var-${v}" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">` +
      `<defs>` +
      `<linearGradient id="${gradId}" x1="${gx1}" y1="0%" x2="${gx2}" y2="100%">` +
      `<stop offset="0%" stop-color="${p4}"/>` +
      `<stop offset="34%" stop-color="${p1}"/>` +
      `<stop offset="70%" stop-color="${p2}"/>` +
      `<stop offset="100%" stop-color="${p3}"/>` +
      `</linearGradient>` +
      `<radialGradient id="${radId}" cx="50%" cy="46%" r="54%">` +
      `<stop offset="0%" stop-color="${p4}" stop-opacity="0.30"/>` +
      `<stop offset="55%" stop-color="${p1}" stop-opacity="0.14"/>` +
      `<stop offset="100%" stop-color="${p2}" stop-opacity="0.02"/>` +
      `</radialGradient>` +
      `<linearGradient id="${rayId}" x1="50%" y1="0%" x2="50%" y2="100%">` +
      `<stop offset="0%" stop-color="${p4}" stop-opacity="0.88"/>` +
      `<stop offset="55%" stop-color="${p1}" stop-opacity="0.45"/>` +
      `<stop offset="100%" stop-color="${p2}" stop-opacity="0.08"/>` +
      `</linearGradient>` +
      `</defs>` +
      buildCrownRays(v, rayId) +
      buildVariantHalo(v, gradId, p1, p2, p3, p4) +
      buildThemeSigil(meta.emblemType, v, gradId, radId, p1, p2, p3, p4) +
      buildCornerFiligree(v, gradId, p4) +
      buildDiamondStars(v, p1, p2, p3, p4) +
      `</svg>`
    );
  }

  window.LabMaxRegistry = {
    ALL_MAX_IDS,
    MAX_META,
    getMeta,
    getAll,
    getMaxStyleVars,
    buildMaxLayerHTML,
  };
})();
