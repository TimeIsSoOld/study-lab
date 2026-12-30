/**
 * 星光卡包 · 26 张 SSR 独立专属特效注册表 (window.LabSSRRegistry)
 * 每张 SSR 拥有完全独立的材质配色、专属矢量 SVG 蚀刻/星阵/光效图层与爆裂揭晓描述。
 * 零外部依赖、零外链，支持任意尺寸卡片与同卡多实例无冲突渲染。
 */
(function () {
  'use strict';

  let _uid = 0;

  const ALL_SSR_IDS = [
    'lab_01', 'lab_05',
    'tnp_01', 'tnp_02', 'tnp_06', 'tnp_10',
    'paw_01', 'paw_07', 'paw_09',
    'dis_01', 'dis_02', 'dis_04', 'dis_07',
    'san_01', 'san_06', 'san_07',
    'mlp_01', 'mlp_03', 'mlp_08',
    'pep_01', 'pep_02',
    'blu_01', 'blu_02',
    'swg_01', 'swg_02',
    'ult_01',
  ];

  const SSR_META = {
    lab_01: {
      id: 'lab_01',
      fxName: '正义探照金盾',
      foilStyle: 'Golden Police Shield Foil',
      primary: '#FACC15',
      secondary: '#2563EB',
      tertiary: '#FFF7AD',
      burstDesc: '双探照金光锁定 · 正义盾徽降临',
    },
    lab_05: {
      id: 'lab_05',
      fxName: '蔚蓝泡泡棱镜',
      foilStyle: 'Aqua Bubble Prism Holo',
      primary: '#06B6D4',
      secondary: '#FDE047',
      tertiary: '#38BDF8',
      burstDesc: '棱镜泡泡漫天升腾 · 蔚蓝水光折射',
    },
    tnp_01: {
      id: 'tnp_01',
      fxName: '红宝石甜心万花筒',
      foilStyle: 'Ruby Heart Mosaic Holo',
      primary: '#F43F5E',
      secondary: '#F9A8D4',
      tertiary: '#FBBF24',
      burstDesc: '红宝石甜心共振 · 霓虹心环绽放',
    },
    tnp_02: {
      id: 'tnp_02',
      fxName: '皇家玫瑰金冠冕',
      foilStyle: 'Royal Rose-Gold Filigree',
      primary: '#E879F9',
      secondary: '#F59E0B',
      tertiary: '#FDE68A',
      burstDesc: '皇家玫瑰金冕加身 · 耀阳圣辉绽放',
    },
    tnp_06: {
      id: 'tnp_06',
      fxName: '蓝宝石智慧星阵',
      foilStyle: 'Sapphire Blueprint Holo',
      primary: '#3B82F6',
      secondary: '#38BDF8',
      tertiary: '#E0F2FE',
      burstDesc: '智慧星阵全频解锁 · 蓝宝石激光扫描',
    },
    tnp_10: {
      id: 'tnp_10',
      fxName: '七彩极光幸福环',
      foilStyle: '7-Color Rainbow Halo',
      primary: '#EC4899',
      secondary: '#38BDF8',
      tertiary: '#FACC15',
      burstDesc: '七彩光湖极光环绕 · 天使羽翼降临',
    },
    paw_01: {
      id: 'paw_01',
      fxName: '特工雷达霓虹光',
      foilStyle: 'Tactical Cyber-Cobalt Foil',
      primary: '#2563EB',
      secondary: '#EF4444',
      tertiary: '#38BDF8',
      burstDesc: '特工雷达全城锁定 · 红蓝警灯爆闪',
    },
    paw_07: {
      id: 'paw_07',
      fxName: '极地碎冰棱镜',
      foilStyle: 'Glacier Cracked-Ice Holo',
      primary: '#2DD4BF',
      secondary: '#67E8F9',
      tertiary: '#E0F2FE',
      burstDesc: '极地冰川棱镜碎裂 · 寒霜极光席卷',
    },
    paw_09: {
      id: 'paw_09',
      fxName: '总指挥三色超能流光',
      foilStyle: 'Tri-Color Commander Foil',
      primary: '#EF4444',
      secondary: '#FACC15',
      tertiary: '#2563EB',
      burstDesc: '总指挥三色超能加速 · 汪汪平板锁定',
    },
    dis_01: {
      id: 'dis_01',
      fxName: '冰雪极光六芒星',
      foilStyle: 'Fractal Ice Aurora Holo',
      primary: '#38BDF8',
      secondary: '#A855F7',
      tertiary: '#E0F2FE',
      burstDesc: '六芒冰晶碎裂 · 冰雪极光降临',
    },
    dis_02: {
      id: 'dis_02',
      fxName: '阿伦戴尔暖阳繁花',
      foilStyle: 'Autumn Rose-Gold Sparkle',
      primary: '#F59E0B',
      secondary: '#EC4899',
      tertiary: '#FDE68A',
      burstDesc: '阿伦戴尔暖阳盛放 · 秋叶繁花起舞',
    },
    dis_04: {
      id: 'dis_04',
      fxName: '动物城霓虹星徽',
      foilStyle: 'ZPD Neon Metropolis Grid',
      primary: '#06B6D4',
      secondary: '#F59E0B',
      tertiary: '#38BDF8',
      burstDesc: '动物城霓虹电网启动 · ZPD金星闪耀',
    },
    dis_07: {
      id: 'dis_07',
      fxName: '午夜水晶星尘螺旋',
      foilStyle: 'Midnight Glass Starlight',
      primary: '#60A5FA',
      secondary: '#E0F2FE',
      tertiary: '#C4B5FD',
      burstDesc: '午夜十二点魔力觉醒 · 水晶星尘螺旋',
    },
    san_01: {
      id: 'san_01',
      fxName: '云端珍珠母贝幻彩',
      foilStyle: 'Cloud Pearl Opalescent',
      primary: '#7DD3FC',
      secondary: '#FBCFE8',
      tertiary: '#DDD6FE',
      burstDesc: '云端珍珠母贝流转 · 梦境星云苏醒',
    },
    san_06: {
      id: 'san_06',
      fxName: '元气翠绿疾风耀斑',
      foilStyle: 'Emerald Speed-Streak Holo',
      primary: '#10B981',
      secondary: '#FACC15',
      tertiary: '#86EFAC',
      burstDesc: '翠绿疾风破空冲刺 · 耀斑元气爆发',
    },
    san_07: {
      id: 'san_07',
      fxName: '双子弯月银河星云',
      foilStyle: 'Twin-Moon Cosmic Galaxy',
      primary: '#F472B6',
      secondary: '#38BDF8',
      tertiary: '#FDE047',
      burstDesc: '双子弯月银河交汇 · 梦幻彗星巡游',
    },
    mlp_01: {
      id: 'mlp_01',
      fxName: '紫晶六芒和谐魔阵',
      foilStyle: 'Arcane Amethyst 6-Star',
      primary: '#A855F7',
      secondary: '#EC4899',
      tertiary: '#E9D5FF',
      burstDesc: '紫晶六芒魔阵展开 · 和谐元素共鸣',
    },
    mlp_03: {
      id: 'mlp_03',
      fxName: '彩虹音爆超音速',
      foilStyle: 'Sonic Rainboom Prism',
      primary: '#06B6D4',
      secondary: '#EF4444',
      tertiary: '#FACC15',
      burstDesc: '音爆云墙瞬间突破 · 彩虹闪电炸裂',
    },
    mlp_08: {
      id: 'mlp_08',
      fxName: '圣光日冕神圣金箔',
      foilStyle: 'Solar Eclipse Radiant Gold',
      primary: '#F59E0B',
      secondary: '#FEF08A',
      tertiary: '#F472B6',
      burstDesc: '神圣日冕破晓降临 · 圣光普照万物',
    },
    pep_01: {
      id: 'pep_01',
      fxName: '晴日彩虹跃动金箔',
      foilStyle: 'Sunny Rainbow Splash Foil',
      primary: '#FB7185',
      secondary: '#FACC15',
      tertiary: '#38BDF8',
      burstDesc: '晴日双彩虹跃动 · 金色水花四溅',
    },
    pep_02: {
      id: 'pep_02',
      fxName: '恐龙星陨裂纹镭射',
      foilStyle: 'Dino-Cosmic Meteor Foil',
      primary: '#14B8A6',
      secondary: '#F59E0B',
      tertiary: '#38BDF8',
      burstDesc: '远古星陨裂纹觉醒 · 震波流星齐发',
    },
    blu_01: {
      id: 'blu_01',
      fxName: '天空气球棱镜',
      foilStyle: 'Sky Balloon Holo',
      primary: '#38BDF8',
      secondary: '#FB7185',
      tertiary: '#FDE047',
      burstDesc: '红气球腾空跃动 · 布里斯班阳光彩虹绽放',
    },
    blu_02: {
      id: 'blu_02',
      fxName: '暖橙星辰轨道',
      foilStyle: 'Solar Orbit Foil',
      primary: '#FB923C',
      secondary: '#FDE047',
      tertiary: '#A855F7',
      burstDesc: '暖橙行星轨道苏醒 · 梦境星尘温柔环绕',
    },
    swg_01: {
      id: 'swg_01',
      fxName: '环球超音速音爆',
      foilStyle: 'Supersonic Foil',
      primary: '#EF4444',
      secondary: '#38BDF8',
      tertiary: '#FEF08A',
      burstDesc: '每时每刻准时送达 · 超音速赤红音爆冲刺',
    },
    swg_02: {
      id: 'swg_02',
      fxName: '粉色救援星光',
      foilStyle: 'Sakura Rescue Holo',
      primary: '#F472B6',
      secondary: '#7DD3FC',
      tertiary: '#FEF08A',
      burstDesc: '粉色旋翼光环升空 · 守护星光爱心降临',
    },
    ult_01: {
      id: 'ult_01',
      fxName: '哉佩利敖光辉',
      foilStyle: 'Zeperion Prism',
      primary: '#A855F7',
      secondary: '#EF4444',
      tertiary: '#FACC15',
      burstDesc: '紫红金三色光辉觉醒 · 哉佩利敖光束破晓降临',
    },
  };

  /* 通用小型 4 角星 SVG 路径辅助 */
  function star4(cx, cy, r, fill, opacity, cls) {
    const ir = +(r * 0.28).toFixed(2);
    const d = `M${cx},${cy - r} L${cx + ir},${cy - ir} L${cx + r},${cy} L${cx + ir},${cy + ir} L${cx},${cy + r} L${cx - ir},${cy + ir} L${cx - r},${cy} L${cx - ir},${cy - ir} Z`;
    return `<path class="${cls || 'ssr-spark'}" d="${d}" fill="${fill}" opacity="${opacity}"/>`;
  }

  /* ============================================================================
   * 26 张 SSR 独立定制图层构建器
   * ========================================================================== */
  const BUILDERS = {
    /* 1. lab_01 啦咘啦哆警长 — 正义探照金盾 */
    lab_01(u) {
      return `
        <div class="ssr-el lab01-beam-l"></div>
        <div class="ssr-el lab01-beam-r"></div>
        <div class="ssr-el lab01-strobe-l"></div>
        <div class="ssr-el lab01-strobe-r"></div>
        <svg class="ssr-svg lab01-shield-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-lab01-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.95"/>
              <stop offset="45%" stop-color="#FACC15" stop-opacity="0.72"/>
              <stop offset="100%" stop-color="#D97706" stop-opacity="0.85"/>
            </linearGradient>
          </defs>
          <g class="lab01-crest" fill="none" stroke="url(#g-lab01-${u})">
            <path d="M130 42 L202 68 L194 166 C189 218 162 254 130 274 C98 254 71 218 66 166 L58 68 Z" stroke-width="2.2" opacity="0.58"/>
            <path d="M130 56 L188 78 L182 162 C178 206 156 237 130 254 C104 237 82 206 78 162 L72 78 Z" stroke-width="1.2" stroke-dasharray="6 4" opacity="0.46"/>
            <polygon points="130,86 141,116 173,116 147,135 157,165 130,147 103,165 113,135 87,116 119,116" stroke-width="1.8" fill="rgba(250,204,21,0.10)" opacity="0.62"/>
            <circle cx="130" cy="130" r="56" stroke-width="1" stroke-dasharray="3 6" opacity="0.42"/>
          </g>
          <g stroke="#FDE047" stroke-width="1.6" fill="none" opacity="0.72">
            <path d="M14 40 L14 14 L40 14 M220 14 L246 14 L246 40"/>
            <path d="M14 280 L14 306 L40 306 M220 306 L246 306 L246 280"/>
          </g>
          ${star4(38, 62, 7, '#FEF08A', 0.9, 'ssr-twinkle-a')}
          ${star4(222, 76, 6, '#93C5FD', 0.88, 'ssr-twinkle-b')}
          ${star4(216, 236, 7.5, '#FACC15', 0.86, 'ssr-twinkle-c')}
        </svg>
      `;
    },

    /* 2. lab_05 奇奇小熊猫 — 蔚蓝泡泡棱镜 */
    lab_05(u) {
      return `
        <div class="ssr-el lab05-caustics"></div>
        <svg class="ssr-svg lab05-caustic-svg" viewBox="0 0 260 320" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-lab05-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#67E8F9" stop-opacity="0.7"/>
              <stop offset="50%" stop-color="#FEF08A" stop-opacity="0.5"/>
              <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.75"/>
            </linearGradient>
          </defs>
          <g class="lab05-wave-mesh" fill="none" stroke="url(#g-lab05-${u})" stroke-width="1.5" opacity="0.48">
            <path d="M-20 70 Q45 40 110 70 T240 70 T300 70"/>
            <path d="M-20 138 Q55 108 130 138 T280 138"/>
            <path d="M-20 210 Q60 182 140 210 T300 210"/>
            <path d="M-20 272 Q50 248 125 272 T290 272"/>
          </g>
        </svg>
        <div class="ssr-el lab05-bubbles">
          <span class="lab05-bub b1"></span>
          <span class="lab05-bub b2"></span>
          <span class="lab05-bub b3"></span>
          <span class="lab05-bub b4"></span>
          <span class="lab05-bub b5"></span>
          <span class="lab05-bub b6"></span>
          <span class="lab05-bub b7"></span>
          <span class="lab05-bub b8"></span>
        </div>
      `;
    },

    /* 3. tnp_01 爱心萌可 — 红宝石甜心万花筒 */
    tnp_01(u) {
      const heartPath = 'M130 228 C126 225 46 168 46 112 C46 78 72 54 102 54 C118 54 126 64 130 74 C134 64 142 54 158 54 C188 54 214 78 214 112 C214 168 134 225 130 228 Z';
      return `
        <div class="ssr-el tnp01-mosaic"></div>
        <svg class="ssr-svg tnp01-heart-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-tnp01-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFF1F2"/>
              <stop offset="45%" stop-color="#FB7185"/>
              <stop offset="100%" stop-color="#FBBF24"/>
            </linearGradient>
          </defs>
          <g transform="translate(0, 12)" fill="none">
            <path class="tnp01-halo h1" d="${heartPath}" stroke="url(#g-tnp01-${u})" stroke-width="2.4"/>
            <path class="tnp01-halo h2" d="${heartPath}" stroke="#F9A8D4" stroke-width="1.6"/>
            <path class="tnp01-halo h3" d="${heartPath}" stroke="#FDE68A" stroke-width="1.2" stroke-dasharray="5 5"/>
          </g>
          <g fill="none" stroke="#FDA4AF" stroke-width="1" opacity="0.34">
            <polygon points="130,18 242,160 130,302 18,160"/>
            <polygon points="130,44 218,160 130,276 42,160"/>
          </g>
          ${star4(42, 64, 9, '#FFF1F2', 0.95, 'ssr-twinkle-a')}
          ${star4(218, 72, 7.5, '#FDE68A', 0.92, 'ssr-twinkle-b')}
          ${star4(52, 246, 7, '#F9A8D4', 0.9, 'ssr-twinkle-c')}
          ${star4(212, 232, 8.5, '#FFF1F2', 0.94, 'ssr-twinkle-a')}
        </svg>
      `;
    },

    /* 4. tnp_02 乐美公主 — 皇家玫瑰金冠冕 */
    tnp_02(u) {
      return `
        <div class="ssr-el tnp02-sunburst"></div>
        <div class="ssr-el tnp02-dust"></div>
        <svg class="ssr-svg tnp02-royal-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-tnp02-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FEF3C7"/>
              <stop offset="48%" stop-color="#F472B6"/>
              <stop offset="100%" stop-color="#F59E0B"/>
            </linearGradient>
          </defs>
          <!-- 顶部皇冠纹章 -->
          <g class="tnp02-crown" fill="none" stroke="url(#g-tnp02-${u})" stroke-width="2">
            <path d="M88 50 L96 22 L116 37 L130 14 L144 37 L164 22 L172 50 Z" fill="rgba(253,230,138,0.16)"/>
            <line x1="86" y1="56" x2="174" y2="56" stroke-width="2.2"/>
            <circle cx="130" cy="12" r="3" fill="#FEF08A"/>
            <circle cx="96" cy="20" r="2.2" fill="#F9A8D4"/>
            <circle cx="164" cy="20" r="2.2" fill="#F9A8D4"/>
          </g>
          <!-- 四角洛可可金丝卷草 -->
          <g fill="none" stroke="url(#g-tnp02-${u})" stroke-width="1.6" opacity="0.82">
            <path d="M12 68 C12 28 28 12 68 12 M22 50 C22 30 30 22 50 22 M16 16 Q32 16 32 32"/>
            <path d="M248 68 C248 28 232 12 192 12 M238 50 C238 30 230 22 210 22 M244 16 Q228 16 228 32"/>
            <path d="M12 252 C12 292 28 308 68 308 M22 270 C22 290 30 298 50 298"/>
            <path d="M248 252 C248 292 232 308 192 308 M238 270 C238 290 230 298 210 298"/>
          </g>
          ${star4(64, 72, 7.5, '#FEF08A', 0.92, 'ssr-twinkle-a')}
          ${star4(198, 74, 7.5, '#F5D0FE', 0.92, 'ssr-twinkle-b')}
          ${star4(38, 198, 6, '#FDE68A', 0.85, 'ssr-twinkle-c')}
          ${star4(222, 192, 6.5, '#F9A8D4', 0.88, 'ssr-twinkle-a')}
        </svg>
      `;
    },

    /* 5. tnp_06 正正萌可 — 蓝宝石智慧星阵 */
    tnp_06(u) {
      let ticks = '';
      for (let i = 0; i < 24; i++) {
        const a = (i * 15 * Math.PI) / 180;
        const r1 = i % 3 === 0 ? 92 : 97;
        const r2 = 104;
        const x1 = (130 + Math.cos(a) * r1).toFixed(1);
        const y1 = (156 + Math.sin(a) * r1).toFixed(1);
        const x2 = (130 + Math.cos(a) * r2).toFixed(1);
        const y2 = (156 + Math.sin(a) * r2).toFixed(1);
        ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      }
      return `
        <div class="ssr-el tnp06-hexgrid"></div>
        <div class="ssr-el tnp06-laser"></div>
        <svg class="ssr-svg tnp06-blueprint-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-tnp06-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#E0F2FE"/>
              <stop offset="50%" stop-color="#38BDF8"/>
              <stop offset="100%" stop-color="#2563EB"/>
            </linearGradient>
          </defs>
          <g class="tnp06-ring-cw" fill="none" stroke="url(#g-tnp06-${u})" stroke-width="1.3">
            <circle cx="130" cy="156" r="104" stroke-dasharray="14 6 4 6" opacity="0.72"/>
            <g opacity="0.75">${ticks}</g>
            <polygon points="130,62 211,109 211,203 130,250 49,203 49,109" stroke-width="1.5" opacity="0.58"/>
          </g>
          <g class="tnp06-ring-ccw" fill="none" stroke="#BAE6FD" stroke-width="1.2">
            <circle cx="130" cy="156" r="76" stroke-dasharray="3 5" opacity="0.65"/>
            <polygon points="130,86 191,191 69,191" opacity="0.45"/>
            <polygon points="130,226 191,121 69,121" opacity="0.45"/>
          </g>
          <g stroke="#38BDF8" stroke-width="1.2" opacity="0.62">
            <line x1="12" y1="156" x2="36" y2="156"/>
            <line x1="224" y1="156" x2="248" y2="156"/>
            <line x1="130" y1="22" x2="130" y2="44"/>
            <line x1="130" y1="268" x2="130" y2="294"/>
          </g>
        </svg>
      `;
    },

    /* 6. tnp_10 幸福萌可 — 七彩极光幸福环 */
    tnp_10(u) {
      return `
        <div class="ssr-el tnp10-rainbow-halo"></div>
        <div class="ssr-el tnp10-bokeh">
          <span class="tnp10-orb o1"></span>
          <span class="tnp10-orb o2"></span>
          <span class="tnp10-orb o3"></span>
          <span class="tnp10-orb o4"></span>
          <span class="tnp10-orb o5"></span>
          <span class="tnp10-orb o6"></span>
        </div>
        <svg class="ssr-svg tnp10-wing-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-tnp10-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FDE047"/>
              <stop offset="35%" stop-color="#F472B6"/>
              <stop offset="70%" stop-color="#38BDF8"/>
              <stop offset="100%" stop-color="#A78BFA"/>
            </linearGradient>
          </defs>
          <g class="tnp10-wings" fill="none" stroke="url(#g-tnp10-${u})" stroke-width="2" stroke-linecap="round">
            <path d="M56 178 C20 144 12 96 34 62 C36 96 48 122 72 142" opacity="0.72"/>
            <path d="M48 196 C14 170 10 128 24 98 C30 128 42 150 66 168" opacity="0.56"/>
            <path d="M204 178 C240 144 248 96 226 62 C224 96 212 122 188 142" opacity="0.72"/>
            <path d="M212 196 C246 170 250 128 236 98 C230 128 218 150 194 168" opacity="0.56"/>
          </g>
          ${star4(58, 56, 8, '#FEF08A', 0.95, 'ssr-twinkle-a')}
          ${star4(202, 56, 8, '#F9A8D4', 0.95, 'ssr-twinkle-b')}
          ${star4(130, 32, 9.5, '#FFFFFF', 0.96, 'ssr-twinkle-c')}
          ${star4(34, 244, 6.5, '#7DD3FC', 0.9, 'ssr-twinkle-b')}
          ${star4(226, 244, 6.5, '#C4B5FD', 0.9, 'ssr-twinkle-a')}
        </svg>
      `;
    },

    /* 7. paw_01 阿奇 — 特工雷达霓虹光 */
    paw_01(u) {
      return `
        <div class="ssr-el paw01-beacon-l"></div>
        <div class="ssr-el paw01-beacon-r"></div>
        <div class="ssr-el paw01-radar-sweep"></div>
        <svg class="ssr-svg paw01-hud-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-paw01-${u}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#38BDF8"/>
              <stop offset="50%" stop-color="#60A5FA"/>
              <stop offset="100%" stop-color="#F87171"/>
            </linearGradient>
          </defs>
          <g fill="none" stroke="#38BDF8" stroke-width="1.2" opacity="0.56">
            <circle cx="130" cy="156" r="102" stroke-dasharray="8 6"/>
            <circle cx="130" cy="156" r="68" opacity="0.45"/>
            <circle cx="130" cy="156" r="34" stroke-dasharray="3 4" opacity="0.38"/>
            <line x1="20" y1="156" x2="240" y2="156" opacity="0.32"/>
            <line x1="130" y1="46" x2="130" y2="266" opacity="0.32"/>
          </g>
          <!-- 四角特工 HUD 瞄准括号 -->
          <g fill="none" stroke="url(#g-paw01-${u})" stroke-width="2.4" stroke-linecap="square">
            <path d="M14 48 L14 14 L48 14"/>
            <path d="M212 14 L246 14 L246 48"/>
            <path d="M14 272 L14 306 L48 306"/>
            <path d="M212 306 L246 306 L246 272"/>
          </g>
          <circle class="paw01-blip b1" cx="184" cy="108" r="4" fill="#38BDF8"/>
          <circle class="paw01-blip b2" cx="76" cy="204" r="3.5" fill="#F87171"/>
        </svg>
      `;
    },

    /* 8. paw_07 珠珠 — 极地碎冰棱镜 */
    paw_07(u) {
      return `
        <div class="ssr-el paw07-aurora"></div>
        <svg class="ssr-svg paw07-ice-svg" viewBox="0 0 260 320" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-paw07-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.9"/>
              <stop offset="50%" stop-color="#67E8F9" stop-opacity="0.58"/>
              <stop offset="100%" stop-color="#2DD4BF" stop-opacity="0.72"/>
            </linearGradient>
          </defs>
          <!-- 极地碎冰多边形折光网络 -->
          <g class="paw07-facets" fill="none" stroke="url(#g-paw07-${u})" stroke-width="1.3">
            <polygon points="0,0 88,0 56,56 0,44" fill="rgba(165,243,252,0.14)"/>
            <polygon points="260,0 176,0 208,64 260,48" fill="rgba(45,212,191,0.14)"/>
            <polygon points="0,320 76,320 48,254 0,272" fill="rgba(103,232,249,0.16)"/>
            <polygon points="260,320 184,320 214,256 260,268" fill="rgba(165,243,252,0.16)"/>
            <polyline points="88,0 112,38 56,56 26,112 0,136" opacity="0.75"/>
            <polyline points="176,0 156,42 208,64 236,120 260,148" opacity="0.75"/>
            <polyline points="0,210 38,228 48,254 96,294 76,320" opacity="0.7"/>
            <polyline points="260,206 226,226 214,256 168,292 184,320" opacity="0.7"/>
          </g>
          ${star4(44, 52, 7.5, '#FFFFFF', 0.95, 'ssr-twinkle-a')}
          ${star4(214, 58, 7, '#A5F3FC', 0.92, 'ssr-twinkle-b')}
          ${star4(32, 248, 6.5, '#99F6E4', 0.9, 'ssr-twinkle-c')}
          ${star4(226, 252, 7.5, '#FFFFFF', 0.94, 'ssr-twinkle-a')}
        </svg>
        <div class="ssr-el paw07-snow">
          <span class="paw07-flake f1"></span>
          <span class="paw07-flake f2"></span>
          <span class="paw07-flake f3"></span>
          <span class="paw07-flake f4"></span>
          <span class="paw07-flake f5"></span>
          <span class="paw07-flake f6"></span>
        </div>
      `;
    },

    /* 9. paw_09 莱德队长 — 总指挥三色超能流光 */
    paw_09(u) {
      return `
        <div class="ssr-el paw09-scanbeam"></div>
        <div class="ssr-el paw09-flare"></div>
        <svg class="ssr-svg paw09-chevron-svg" viewBox="0 0 260 320" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-paw09-r-${u}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#EF4444" stop-opacity="0"/>
              <stop offset="50%" stop-color="#EF4444" stop-opacity="0.9"/>
              <stop offset="100%" stop-color="#EF4444" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="g-paw09-y-${u}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#FACC15" stop-opacity="0"/>
              <stop offset="50%" stop-color="#FDE047" stop-opacity="0.95"/>
              <stop offset="100%" stop-color="#FACC15" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="g-paw09-b-${u}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#2563EB" stop-opacity="0"/>
              <stop offset="50%" stop-color="#38BDF8" stop-opacity="0.92"/>
              <stop offset="100%" stop-color="#2563EB" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <g class="paw09-chevrons" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="28,288 130,236 232,288" stroke="url(#g-paw09-b-${u})"/>
            <polyline points="28,256 130,204 232,256" stroke="url(#g-paw09-y-${u})"/>
            <polyline points="28,224 130,172 232,224" stroke="url(#g-paw09-r-${u})"/>
            <polyline points="42,102 130,58 218,102" stroke="url(#g-paw09-y-${u})" stroke-width="2" opacity="0.72"/>
            <polyline points="42,74 130,30 218,74" stroke="url(#g-paw09-b-${u})" stroke-width="2" opacity="0.65"/>
          </g>
        </svg>
      `;
    },

    /* 10. dis_01 艾莎女王 — 冰雪极光六芒星 */
    dis_01(u) {
      let arms = '';
      for (let i = 0; i < 6; i++) {
        arms += `
          <g transform="rotate(${i * 60} 130 154)">
            <line x1="130" y1="154" x2="130" y2="52" stroke-width="2"/>
            <polyline points="116,86 130,72 144,86" stroke-width="1.6"/>
            <polyline points="112,110 130,94 148,110" stroke-width="1.4"/>
            <polygon points="130,44 135,54 130,64 125,54" fill="rgba(224,242,254,0.45)" stroke-width="1.2"/>
          </g>
        `;
      }
      return `
        <div class="ssr-el dis01-aurora"></div>
        <svg class="ssr-svg dis01-mandala-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-dis01-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="48%" stop-color="#38BDF8"/>
              <stop offset="100%" stop-color="#C084FC"/>
            </linearGradient>
          </defs>
          <g class="dis01-crystal-outer" fill="none" stroke="url(#g-dis01-${u})">
            ${arms}
            <circle cx="130" cy="154" r="98" stroke-width="1.2" stroke-dasharray="6 5" opacity="0.62"/>
          </g>
          <g class="dis01-crystal-inner" fill="none" stroke="#E0F2FE" stroke-width="1.3" opacity="0.72">
            <polygon points="130,96 180,183 80,183"/>
            <polygon points="130,212 180,125 80,125"/>
            <circle cx="130" cy="154" r="32" stroke-dasharray="3 4"/>
          </g>
          ${star4(36, 48, 8, '#FFFFFF', 0.96, 'ssr-twinkle-a')}
          ${star4(224, 54, 7.5, '#C4B5FD', 0.92, 'ssr-twinkle-b')}
          ${star4(42, 260, 7, '#7DD3FC', 0.9, 'ssr-twinkle-c')}
          ${star4(220, 256, 8, '#FFFFFF', 0.95, 'ssr-twinkle-a')}
        </svg>
      `;
    },

    /* 11. dis_02 安娜公主 — 阿伦戴尔暖阳繁花 */
    dis_02(u) {
      return `
        <div class="ssr-el dis02-warmglow"></div>
        <svg class="ssr-svg dis02-floral-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-dis02-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FDE68A"/>
              <stop offset="50%" stop-color="#F59E0B"/>
              <stop offset="100%" stop-color="#EC4899"/>
            </linearGradient>
          </defs>
          <!-- 阿伦戴尔番红花金纹顶饰与底饰 -->
          <g fill="none" stroke="url(#g-dis02-${u})" stroke-width="1.7" opacity="0.82">
            <path d="M130 16 C122 30 122 44 130 54 C138 44 138 30 130 16 Z" fill="rgba(253,230,138,0.2)"/>
            <path d="M130 54 C112 46 102 34 106 22 C116 28 124 38 130 54 Z"/>
            <path d="M130 54 C148 46 158 34 154 22 C144 28 136 38 130 54 Z"/>
            <path d="M18 46 Q56 18 102 36 M242 46 Q204 18 158 36"/>
            <path d="M20 278 Q72 306 130 292 Q188 306 240 278"/>
          </g>
          <!-- 飘舞秋叶花瓣光带 -->
          <g class="dis02-ribbons" fill="none" stroke="url(#g-dis02-${u})" stroke-width="1.6" stroke-linecap="round">
            <path d="M-10 218 C48 168 96 196 152 146 C198 106 232 98 274 72" opacity="0.62"/>
            <path d="M-10 248 C58 214 114 232 174 176 C214 140 242 132 274 108" stroke-dasharray="10 6" opacity="0.48"/>
          </g>
          <!-- 飘落花瓣 -->
          <g class="dis02-petals" fill="url(#g-dis02-${u})">
            <ellipse class="dis02-p p1" cx="46" cy="94" rx="7" ry="3.6" transform="rotate(-28 46 94)"/>
            <ellipse class="dis02-p p2" cx="212" cy="116" rx="6.5" ry="3.2" transform="rotate(24 212 116)"/>
            <ellipse class="dis02-p p3" cx="62" cy="214" rx="6" ry="3" transform="rotate(-18 62 214)"/>
            <ellipse class="dis02-p p4" cx="204" cy="228" rx="7" ry="3.4" transform="rotate(32 204 228)"/>
          </g>
          ${star4(52, 68, 7, '#FEF08A', 0.92, 'ssr-twinkle-a')}
          ${star4(212, 74, 7.5, '#F9A8D4', 0.9, 'ssr-twinkle-b')}
        </svg>
      `;
    },

    /* 12. dis_04 朱迪警官 — 动物城霓虹星徽 */
    dis_04(u) {
      return `
        <div class="ssr-el dis04-streak-a"></div>
        <div class="ssr-el dis04-streak-b"></div>
        <svg class="ssr-svg dis04-zpd-svg" viewBox="0 0 260 320" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-dis04-c-${u}" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#06B6D4" stop-opacity="0.1"/>
              <stop offset="100%" stop-color="#22D3EE" stop-opacity="0.88"/>
            </linearGradient>
            <linearGradient id="g-dis04-g-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FEF08A"/>
              <stop offset="100%" stop-color="#F59E0B"/>
            </linearGradient>
          </defs>
          <!-- 透视霓虹都市网格 -->
          <g class="dis04-grid" stroke="url(#g-dis04-c-${u})" stroke-width="1.15" fill="none" opacity="0.65">
            <line x1="0" y1="224" x2="260" y2="224"/>
            <line x1="0" y1="242" x2="260" y2="242"/>
            <line x1="0" y1="264" x2="260" y2="264"/>
            <line x1="0" y1="290" x2="260" y2="290"/>
            <line x1="130" y1="210" x2="130" y2="320"/>
            <line x1="130" y1="210" x2="66" y2="320"/>
            <line x1="130" y1="210" x2="194" y2="320"/>
            <line x1="130" y1="210" x2="4" y2="320"/>
            <line x1="130" y1="210" x2="256" y2="320"/>
          </g>
          <!-- 旋转 ZPD 金星徽章光环 -->
          <g class="dis04-star-crest" fill="none" stroke="url(#g-dis04-g-${u})">
            <circle cx="130" cy="118" r="72" stroke-width="1.3" stroke-dasharray="10 6" opacity="0.6"/>
            <polygon points="130,52 146,98 194,98 155,126 170,172 130,144 90,172 105,126 66,98 114,98" stroke-width="1.8" fill="rgba(250,204,21,0.08)" opacity="0.7"/>
          </g>
          ${star4(38, 52, 7, '#67E8F9', 0.94, 'ssr-twinkle-a')}
          ${star4(224, 62, 7.5, '#FDE047', 0.94, 'ssr-twinkle-b')}
        </svg>
      `;
    },

    /* 13. dis_07 灰姑娘 — 午夜水晶星尘螺旋 */
    dis_07(u) {
      let dial = '';
      for (let i = 0; i < 12; i++) {
        const a = ((i * 30 - 90) * Math.PI) / 180;
        const x1 = (130 + Math.cos(a) * 86).toFixed(1);
        const y1 = (154 + Math.sin(a) * 86).toFixed(1);
        const x2 = (130 + Math.cos(a) * 98).toFixed(1);
        const y2 = (154 + Math.sin(a) * 98).toFixed(1);
        dial += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${i === 0 ? 2.6 : 1.5}"/>`;
      }
      return `
        <div class="ssr-el dis07-prism"></div>
        <svg class="ssr-svg dis07-clock-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-dis07-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="45%" stop-color="#93C5FD"/>
              <stop offset="100%" stop-color="#C4B5FD"/>
            </linearGradient>
          </defs>
          <!-- 午夜十二点时钟光轮 -->
          <g class="dis07-dial" fill="none" stroke="url(#g-dis07-${u})">
            <circle cx="130" cy="154" r="102" stroke-width="1.4" opacity="0.62"/>
            <circle cx="130" cy="154" r="82" stroke-width="1" stroke-dasharray="4 5" opacity="0.48"/>
            <g opacity="0.72">${dial}</g>
            <!-- 指向午夜 12 点的双指针 -->
            <line x1="130" y1="154" x2="130" y2="74" stroke-width="2" opacity="0.68"/>
            <line x1="130" y1="154" x2="122" y2="96" stroke-width="1.6" opacity="0.56"/>
          </g>
          <!-- 双螺旋仙尘光带 -->
          <g class="dis07-helix" fill="none" stroke="url(#g-dis07-${u})" stroke-linecap="round">
            <path d="M22 292 C98 242 204 226 226 174 C244 130 140 120 76 82 C42 62 74 28 130 18" stroke-width="2.2" opacity="0.74"/>
            <path d="M238 292 C162 242 56 226 34 174 C16 130 120 120 184 82 C218 62 186 28 130 18" stroke-width="1.6" stroke-dasharray="6 5" opacity="0.66"/>
          </g>
          ${star4(130, 26, 9, '#FFFFFF', 0.98, 'ssr-twinkle-a')}
          ${star4(42, 168, 7, '#BAE6FD', 0.92, 'ssr-twinkle-b')}
          ${star4(218, 172, 7.5, '#DDD6FE', 0.92, 'ssr-twinkle-c')}
          ${star4(66, 268, 6.5, '#FFFFFF', 0.9, 'ssr-twinkle-a')}
        </svg>
      `;
    },

    /* 14. san_01 玉桂狗 — 云端珍珠母贝幻彩 */
    san_01(u) {
      return `
        <div class="ssr-el san01-opal"></div>
        <svg class="ssr-svg san01-cloud-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-san01-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#E0F2FE"/>
              <stop offset="50%" stop-color="#FBCFE8"/>
              <stop offset="100%" stop-color="#DDD6FE"/>
            </linearGradient>
          </defs>
          <!-- 漂浮云环光晕 -->
          <g class="san01-cloud-a" fill="rgba(255,255,255,0.14)" stroke="url(#g-san01-${u})" stroke-width="1.8">
            <path d="M22 82 C22 68 34 58 48 60 C54 46 74 44 84 56 C96 54 106 64 106 76 C106 86 96 92 84 92 L36 92 C26 92 22 88 22 82 Z"/>
          </g>
          <g class="san01-cloud-b" fill="rgba(255,255,255,0.14)" stroke="url(#g-san01-${u})" stroke-width="1.8">
            <path d="M156 248 C156 236 168 228 180 230 C186 218 206 216 216 228 C228 226 238 234 238 246 C238 256 228 262 216 262 L170 262 C160 262 156 256 156 248 Z"/>
          </g>
          <ellipse class="san01-halo" cx="130" cy="154" rx="108" ry="86" fill="none" stroke="url(#g-san01-${u})" stroke-width="1.5" stroke-dasharray="10 6" opacity="0.62"/>
          ${star4(204, 64, 8.5, '#FFFFFF', 0.96, 'ssr-twinkle-a')}
          ${star4(48, 224, 8, '#FBCFE8', 0.94, 'ssr-twinkle-b')}
          ${star4(188, 128, 6.5, '#BAE6FD', 0.92, 'ssr-twinkle-c')}
          ${star4(72, 134, 6, '#DDD6FE', 0.92, 'ssr-twinkle-a')}
          ${star4(130, 38, 7.5, '#FFFBEB', 0.95, 'ssr-twinkle-b')}
        </svg>
      `;
    },

    /* 15. san_06 帕恰狗 — 元气翠绿疾风耀斑 */
    san_06(u) {
      return `
        <div class="ssr-el san06-halftone"></div>
        <div class="ssr-el san06-sunflare"></div>
        <svg class="ssr-svg san06-speed-svg" viewBox="0 0 260 320" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-san06-${u}" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#10B981" stop-opacity="0"/>
              <stop offset="45%" stop-color="#86EFAC" stop-opacity="0.92"/>
              <stop offset="80%" stop-color="#FACC15" stop-opacity="0.95"/>
              <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <g class="san06-lines" stroke="url(#g-san06-${u})" stroke-linecap="round">
            <line x1="-20" y1="240" x2="160" y2="20" stroke-width="3.2"/>
            <line x1="12" y1="290" x2="210" y2="42" stroke-width="2.2"/>
            <line x1="58" y1="320" x2="256" y2="68" stroke-width="3.6"/>
            <line x1="116" y1="330" x2="284" y2="120" stroke-width="2"/>
            <line x1="-18" y1="156" x2="108" y2="0" stroke-width="2.4"/>
          </g>
          ${star4(218, 48, 10, '#FEF08A', 0.98, 'ssr-twinkle-a')}
          ${star4(44, 248, 7.5, '#6EE7B7', 0.94, 'ssr-twinkle-b')}
          ${star4(198, 224, 7, '#FDE047', 0.92, 'ssr-twinkle-c')}
        </svg>
      `;
    },

    /* 16. san_07 双子星 — 双子弯月银河星云 */
    san_07(u) {
      return `
        <div class="ssr-el san07-nebula"></div>
        <svg class="ssr-svg san07-galaxy-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-san07-m-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FEF08A"/>
              <stop offset="100%" stop-color="#F59E0B"/>
            </linearGradient>
            <linearGradient id="g-san07-p-${u}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#F472B6" stop-opacity="0"/>
              <stop offset="70%" stop-color="#F9A8D4" stop-opacity="0.9"/>
              <stop offset="100%" stop-color="#FFFFFF" stop-opacity="1"/>
            </linearGradient>
            <linearGradient id="g-san07-b-${u}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#38BDF8" stop-opacity="0"/>
              <stop offset="70%" stop-color="#7DD3FC" stop-opacity="0.9"/>
              <stop offset="100%" stop-color="#FFFFFF" stop-opacity="1"/>
            </linearGradient>
          </defs>
          <!-- 金色弯月 -->
          <path class="san07-moon" d="M204 34 A26 26 0 1 0 228 74 A20 20 0 1 1 204 34 Z" fill="url(#g-san07-m-${u})" opacity="0.88"/>
          <!-- 双子星椭圆轨道与双色彗星 -->
          <g class="san07-orbit-a" fill="none">
            <ellipse cx="130" cy="156" rx="108" ry="52" transform="rotate(-24 130 156)" stroke="url(#g-san07-p-${u})" stroke-width="2.2"/>
            <circle cx="228" cy="112" r="5" fill="#F9A8D4"/>
          </g>
          <g class="san07-orbit-b" fill="none">
            <ellipse cx="130" cy="156" rx="108" ry="52" transform="rotate(24 130 156)" stroke="url(#g-san07-b-${u})" stroke-width="2.2"/>
            <circle cx="32" cy="112" r="5" fill="#7DD3FC"/>
          </g>
          ${star4(42, 54, 8, '#F9A8D4', 0.96, 'ssr-twinkle-a')}
          ${star4(216, 252, 8.5, '#7DD3FC', 0.96, 'ssr-twinkle-b')}
          ${star4(58, 258, 6.5, '#FEF08A', 0.92, 'ssr-twinkle-c')}
          ${star4(130, 34, 6, '#FFFFFF', 0.95, 'ssr-twinkle-a')}
          ${star4(228, 174, 5.5, '#FDE047', 0.9, 'ssr-twinkle-b')}
        </svg>
      `;
    },

    /* 17. mlp_01 紫悦 — 紫晶六芒和谐魔阵 */
    mlp_01(u) {
      let runes = '';
      for (let i = 0; i < 12; i++) {
        const a = (i * 30 * Math.PI) / 180;
        const cx = (130 + Math.cos(a) * 98).toFixed(1);
        const cy = (156 + Math.sin(a) * 98).toFixed(1);
        runes += `<circle cx="${cx}" cy="${cy}" r="2.4" fill="#E9D5FF"/>`;
      }
      return `
        <div class="ssr-el mlp01-beams"></div>
        <svg class="ssr-svg mlp01-arcane-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-mlp01-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#F5D0FE"/>
              <stop offset="48%" stop-color="#C084FC"/>
              <stop offset="100%" stop-color="#EC4899"/>
            </linearGradient>
          </defs>
          <!-- 外圈符文光阵 -->
          <g class="mlp01-rune-outer" fill="none" stroke="url(#g-mlp01-${u})">
            <circle cx="130" cy="156" r="106" stroke-width="1.8" opacity="0.78"/>
            <circle cx="130" cy="156" r="90" stroke-width="1.2" stroke-dasharray="8 5" opacity="0.65"/>
            ${runes}
          </g>
          <!-- 内圈六芒星和谐魔阵 -->
          <g class="mlp01-hexagram" fill="none" stroke="url(#g-mlp01-${u})" stroke-width="2">
            <polygon points="130,68 206,200 54,200" fill="rgba(168,85,247,0.08)"/>
            <polygon points="130,244 206,112 54,112" fill="rgba(236,72,153,0.07)"/>
            <circle cx="130" cy="156" r="44" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.7"/>
          </g>
          ${star4(130, 36, 9, '#F5D0FE', 0.98, 'ssr-twinkle-a')}
          ${star4(36, 92, 7, '#EC4899', 0.92, 'ssr-twinkle-b')}
          ${star4(224, 92, 7, '#C084FC', 0.92, 'ssr-twinkle-c')}
          ${star4(42, 248, 7.5, '#E9D5FF', 0.94, 'ssr-twinkle-a')}
          ${star4(218, 248, 7.5, '#F472B6', 0.94, 'ssr-twinkle-b')}
        </svg>
      `;
    },

    /* 18. mlp_03 云宝 — 彩虹音爆超音速 */
    mlp_03(u) {
      return `
        <div class="ssr-el mlp03-mach m1"></div>
        <div class="ssr-el mlp03-mach m2"></div>
        <div class="ssr-el mlp03-mach m3"></div>
        <svg class="ssr-svg mlp03-bolt-svg" viewBox="0 0 260 320" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-mlp03-a-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="45%" stop-color="#22D3EE"/>
              <stop offset="100%" stop-color="#FACC15"/>
            </linearGradient>
            <linearGradient id="g-mlp03-b-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FEF08A"/>
              <stop offset="50%" stop-color="#FB7185"/>
              <stop offset="100%" stop-color="#38BDF8"/>
            </linearGradient>
          </defs>
          <!-- 左侧爆裂彩虹闪电 -->
          <polyline class="mlp03-bolt b1" points="28,16 58,76 30,94 64,162 24,188 52,258" fill="none" stroke="url(#g-mlp03-a-${u})" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- 右侧爆裂彩虹闪电 -->
          <polyline class="mlp03-bolt b2" points="232,24 200,88 228,108 194,174 234,196 206,274" fill="none" stroke="url(#g-mlp03-b-${u})" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- 顶部冲刺激波尖弧 -->
          <path class="mlp03-shock" d="M22 128 Q130 20 238 128" fill="none" stroke="url(#g-mlp03-a-${u})" stroke-width="2.4" opacity="0.72"/>
          ${star4(58, 76, 8, '#FFFFFF', 0.98, 'ssr-twinkle-a')}
          ${star4(200, 88, 8.5, '#FEF08A', 0.98, 'ssr-twinkle-b')}
        </svg>
      `;
    },

    /* 19. mlp_08 宇宙公主 — 圣光日冕神圣金箔 */
    mlp_08(u) {
      let rays = '';
      for (let i = 0; i < 24; i++) {
        const deg = i * 15;
        const len = i % 2 === 0 ? 128 : 96;
        const w = i % 2 === 0 ? 2.2 : 1.1;
        rays += `<line x1="130" y1="138" x2="130" y2="${138 - len}" stroke-width="${w}" transform="rotate(${deg} 130 138)"/>`;
      }
      return `
        <div class="ssr-el mlp08-aurora"></div>
        <div class="ssr-el mlp08-corona"></div>
        <svg class="ssr-svg mlp08-solar-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-mlp08-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="45%" stop-color="#FEF08A"/>
              <stop offset="100%" stop-color="#F59E0B"/>
            </linearGradient>
          </defs>
          <!-- 24 道旋转神圣日冕圣光 -->
          <g class="mlp08-rays" stroke="url(#g-mlp08-${u})" stroke-linecap="round" opacity="0.72">
            ${rays}
          </g>
          <!-- 日食圣环 -->
          <circle class="mlp08-eclipse" cx="130" cy="138" r="56" fill="none" stroke="url(#g-mlp08-${u})" stroke-width="3" opacity="0.86"/>
          <circle cx="130" cy="138" r="68" fill="none" stroke="#FEF08A" stroke-width="1.2" stroke-dasharray="6 6" opacity="0.62"/>
          <!-- 熔金太阳四角纹章 -->
          <g fill="none" stroke="#FDE047" stroke-width="1.8" opacity="0.82">
            <path d="M14 54 L14 14 L54 14 M22 22 L40 40"/>
            <path d="M206 14 L246 14 L246 54 M238 22 L220 40"/>
            <path d="M14 266 L14 306 L54 306 M22 298 L40 280"/>
            <path d="M206 306 L246 306 L246 266 M238 298 L220 280"/>
          </g>
          ${star4(130, 30, 10, '#FFFFFF', 0.98, 'ssr-twinkle-a')}
          ${star4(44, 138, 7.5, '#FEF08A', 0.94, 'ssr-twinkle-b')}
          ${star4(216, 138, 7.5, '#FBCFE8', 0.94, 'ssr-twinkle-c')}
        </svg>
      `;
    },

    /* 20. pep_01 小猪佩奇 — 晴日彩虹跃动金箔 */
    pep_01(u) {
      return `
        <div class="ssr-el pep01-confetti"></div>
        <svg class="ssr-svg pep01-rainbow-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-pep01-s-${u}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#FDE047" stop-opacity="0.1"/>
              <stop offset="50%" stop-color="#FEF08A" stop-opacity="0.95"/>
              <stop offset="100%" stop-color="#FB7185" stop-opacity="0.1"/>
            </linearGradient>
          </defs>
          <!-- 晴日彩虹穹拱 -->
          <g class="pep01-arch" fill="none" stroke-linecap="round" opacity="0.68">
            <path d="M14 144 A116 116 0 0 1 246 144" stroke="#FB7185" stroke-width="5"/>
            <path d="M22 144 A108 108 0 0 1 238 144" stroke="#FBBF24" stroke-width="4.5"/>
            <path d="M30 144 A100 100 0 0 1 230 144" stroke="#34D399" stroke-width="4"/>
            <path d="M38 144 A92 92 0 0 1 222 144" stroke="#38BDF8" stroke-width="3.5"/>
            <path d="M46 144 A84 84 0 0 1 214 144" stroke="#C084FC" stroke-width="3"/>
          </g>
          <!-- 底部金色水花跃动波纹 -->
          <g class="pep01-ripples" fill="none" stroke="url(#g-pep01-s-${u})">
            <ellipse class="pep01-rip r1" cx="130" cy="272" rx="76" ry="18" stroke-width="2.2"/>
            <ellipse class="pep01-rip r2" cx="130" cy="272" rx="104" ry="25" stroke-width="1.5"/>
          </g>
          ${star4(42, 62, 8, '#FEF08A', 0.96, 'ssr-twinkle-a')}
          ${star4(218, 66, 8, '#FDA4AF', 0.96, 'ssr-twinkle-b')}
          ${star4(130, 26, 9, '#FFFFFF', 0.96, 'ssr-twinkle-c')}
          ${star4(48, 248, 7, '#FACC15', 0.92, 'ssr-twinkle-b')}
          ${star4(214, 244, 7, '#7DD3FC', 0.92, 'ssr-twinkle-a')}
        </svg>
      `;
    },

    /* 21. pep_02 乔治 — 恐龙星陨裂纹镭射 */
    pep_02(u) {
      return `
        <div class="ssr-el pep02-seismic s1"></div>
        <div class="ssr-el pep02-seismic s2"></div>
        <div class="ssr-el pep02-meteor m1"></div>
        <div class="ssr-el pep02-meteor m2"></div>
        <div class="ssr-el pep02-meteor m3"></div>
        <svg class="ssr-svg pep02-crackle-svg" viewBox="0 0 260 320" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-pep02-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FDE047"/>
              <stop offset="50%" stop-color="#14B8A6"/>
              <stop offset="100%" stop-color="#38BDF8"/>
            </linearGradient>
          </defs>
          <!-- 远古琥珀星陨裂纹蚀刻 -->
          <g class="pep02-veins" fill="none" stroke="url(#g-pep02-${u})" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="0,78 44,98 76,66 112,92" stroke-width="2" opacity="0.78"/>
            <polyline points="44,98 60,144 26,178 0,192" stroke-width="1.6" opacity="0.68"/>
            <polyline points="260,64 214,88 186,58 158,82" stroke-width="2" opacity="0.78"/>
            <polyline points="214,88 202,140 238,184 260,204" stroke-width="1.6" opacity="0.68"/>
            <polyline points="12,286 58,256 96,274 134,244 176,272 222,250 256,282" stroke-width="2.2" opacity="0.8"/>
          </g>
          ${star4(76, 66, 7.5, '#FDE047', 0.95, 'ssr-twinkle-a')}
          ${star4(214, 88, 7.5, '#5EEAD4', 0.95, 'ssr-twinkle-b')}
          ${star4(134, 244, 8, '#38BDF8', 0.94, 'ssr-twinkle-c')}
        </svg>
      `;
    },

    /* 22. blu_01 布鲁伊 — 布里斯班天空气球棱镜 */
    blu_01(u) {
      return `
        <div class="ssr-el blu01-sunburst"></div>
        <svg class="ssr-svg blu01-balloon-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-blu01-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#7DD3FC"/>
              <stop offset="50%" stop-color="#FDE047"/>
              <stop offset="100%" stop-color="#FB7185"/>
            </linearGradient>
          </defs>
          <circle class="blu01-ring" cx="130" cy="138" r="78" fill="none" stroke="url(#g-blu01-${u})" stroke-width="2.2" stroke-dasharray="10 7" opacity="0.72"/>
          <g class="blu01-balloon" opacity="0.78">
            <ellipse cx="46" cy="74" rx="16" ry="20" fill="rgba(251,113,133,0.42)" stroke="#FDA4AF" stroke-width="1.8"/>
            <path d="M46 94 C42 110 52 122 46 138" fill="none" stroke="#BAE6FD" stroke-width="1.4" stroke-linecap="round"/>
            <ellipse cx="216" cy="88" rx="14" ry="18" fill="rgba(56,189,248,0.38)" stroke="#7DD3FC" stroke-width="1.8"/>
            <path d="M216 106 C220 120 210 132 216 146" fill="none" stroke="#FEF08A" stroke-width="1.4" stroke-linecap="round"/>
          </g>
          ${star4(130, 32, 9.5, '#FEF08A', 0.96, 'ssr-twinkle-a')}
          ${star4(42, 232, 7.5, '#7DD3FC', 0.94, 'ssr-twinkle-b')}
          ${star4(218, 224, 8, '#FDA4AF', 0.95, 'ssr-twinkle-c')}
        </svg>
      `;
    },

    /* 23. blu_02 宾果 — 暖橙太阳系星辰梦境 */
    blu_02(u) {
      return `
        <div class="ssr-el blu02-nebula"></div>
        <svg class="ssr-svg blu02-orbit-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-blu02-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FEF08A"/>
              <stop offset="50%" stop-color="#FB923C"/>
              <stop offset="100%" stop-color="#C084FC"/>
            </linearGradient>
          </defs>
          <g class="blu02-orbits" fill="none" stroke="url(#g-blu02-${u})">
            <ellipse cx="130" cy="146" rx="98" ry="42" transform="rotate(-18 130 146)" stroke-width="2" opacity="0.72"/>
            <ellipse cx="130" cy="146" rx="74" ry="30" transform="rotate(22 130 146)" stroke-width="1.6" stroke-dasharray="6 5" opacity="0.65"/>
          </g>
          <circle cx="212" cy="116" r="9" fill="rgba(251,146,60,0.65)" stroke="#FEF08A" stroke-width="1.6"/>
          <circle cx="52" cy="176" r="6.5" fill="rgba(192,132,252,0.65)" stroke="#E9D5FF" stroke-width="1.4"/>
          ${star4(130, 34, 9, '#FEF08A', 0.96, 'ssr-twinkle-a')}
          ${star4(46, 76, 7, '#FDBA74', 0.94, 'ssr-twinkle-b')}
          ${star4(212, 232, 7.5, '#E9D5FF', 0.94, 'ssr-twinkle-c')}
        </svg>
      `;
    },

    /* 24. swg_01 乐迪 — 环球超音速赤红音爆 */
    swg_01(u) {
      return `
        <div class="ssr-el swg01-mach m1"></div>
        <div class="ssr-el swg01-mach m2"></div>
        <svg class="ssr-svg swg01-jet-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-swg01-${u}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#EF4444" stop-opacity="0.1"/>
              <stop offset="50%" stop-color="#FEF08A" stop-opacity="0.95"/>
              <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.9"/>
            </linearGradient>
          </defs>
          <g class="swg01-streaks" fill="none" stroke="url(#g-swg01-${u})" stroke-linecap="round">
            <path d="M12 84 L118 46" stroke-width="3.2" opacity="0.78"/>
            <path d="M142 46 L248 84" stroke-width="3.2" opacity="0.78"/>
            <path d="M18 242 L242 242" stroke-width="2" stroke-dasharray="14 8" opacity="0.62"/>
          </g>
          <circle class="swg01-globe" cx="130" cy="144" r="76" fill="none" stroke="rgba(125,211,252,0.58)" stroke-width="1.8" stroke-dasharray="8 6"/>
          ${star4(130, 32, 10, '#FEF08A', 0.98, 'ssr-twinkle-a')}
          ${star4(42, 144, 7.5, '#FCA5A5', 0.95, 'ssr-twinkle-b')}
          ${star4(218, 144, 7.5, '#7DD3FC', 0.95, 'ssr-twinkle-c')}
        </svg>
      `;
    },

    /* 25. swg_02 小爱 — 粉色救援螺旋星光 */
    swg_02(u) {
      return `
        <div class="ssr-el swg02-rotor"></div>
        <svg class="ssr-svg swg02-rescue-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-swg02-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FBCFE8"/>
              <stop offset="50%" stop-color="#F472B6"/>
              <stop offset="100%" stop-color="#7DD3FC"/>
            </linearGradient>
          </defs>
          <circle class="swg02-halo" cx="130" cy="142" r="78" fill="none" stroke="url(#g-swg02-${u})" stroke-width="2.4" opacity="0.78"/>
          <circle cx="130" cy="142" r="62" fill="none" stroke="#FDE047" stroke-width="1.2" stroke-dasharray="5 6" opacity="0.62"/>
          <path d="M130 56 C130 56 112 43 112 31 C112 24 118 20 124 20 C127 20 129 22 130 25 C131 22 133 20 136 20 C142 20 148 24 148 31 C148 43 130 56 130 56 Z" fill="rgba(244,114,182,0.58)" stroke="#FEF08A" stroke-width="1.6"/>
          ${star4(46, 76, 8, '#FBCFE8', 0.96, 'ssr-twinkle-a')}
          ${star4(214, 76, 8, '#7DD3FC', 0.96, 'ssr-twinkle-b')}
          ${star4(130, 266, 8.5, '#FEF08A', 0.95, 'ssr-twinkle-c')}
        </svg>
      `;
    },

    /* 26. ult_01 迪迦奥特曼 — 哉佩利敖光之巨人圣辉 */
    ult_01(u) {
      let rays = '';
      for (let i = 0; i < 16; i += 1) {
        const ang = (i * 22.5 * Math.PI) / 180;
        const r1 = i % 2 === 0 ? 50 : 62;
        const r2 = i % 2 === 0 ? 116 : 94;
        const x1 = (130 + Math.cos(ang) * r1).toFixed(1);
        const y1 = (140 + Math.sin(ang) * r1).toFixed(1);
        const x2 = (130 + Math.cos(ang) * r2).toFixed(1);
        const y2 = (140 + Math.sin(ang) * r2).toFixed(1);
        rays += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${i % 2 === 0 ? 2.4 : 1.3}"/>`;
      }
      return `
        <div class="ssr-el ult01-zeperion"></div>
        <div class="ssr-el ult01-pulse p1"></div>
        <div class="ssr-el ult01-pulse p2"></div>
        <svg class="ssr-svg ult01-tiga-svg" viewBox="0 0 260 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="g-ult01-${u}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#C084FC"/>
              <stop offset="38%" stop-color="#FDE047"/>
              <stop offset="72%" stop-color="#EF4444"/>
              <stop offset="100%" stop-color="#38BDF8"/>
            </linearGradient>
          </defs>
          <g class="ult01-rays" stroke="url(#g-ult01-${u})" stroke-linecap="round" opacity="0.78">
            ${rays}
          </g>
          <!-- 迪迦胸甲金翼与光之菱形彩色计时器星阵 -->
          <polygon class="ult01-timer" points="130,86 164,140 130,194 96,140" fill="rgba(56,189,248,0.14)" stroke="#FDE047" stroke-width="2.4"/>
          <polygon points="130,104 150,140 130,176 110,140" fill="none" stroke="#7DD3FC" stroke-width="1.5" opacity="0.82"/>
          <path d="M22 66 L74 44 M238 66 L186 44 M22 254 L74 276 M238 254 L186 276" stroke="#FACC15" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
          ${star4(130, 28, 11, '#FFFFFF', 0.98, 'ssr-twinkle-a')}
          ${star4(38, 140, 8.5, '#C084FC', 0.96, 'ssr-twinkle-b')}
          ${star4(222, 140, 8.5, '#38BDF8', 0.96, 'ssr-twinkle-c')}
          ${star4(130, 272, 9, '#FDE047', 0.96, 'ssr-twinkle-a')}
        </svg>
      `;
    },
  };

  function getMeta(cardId) {
    return (cardId && SSR_META[cardId]) || null;
  }

  function buildSSRLayerHTML(cardId) {
    const fn = cardId && BUILDERS[cardId];
    if (!fn) return '';
    _uid += 1;
    return fn(_uid);
  }

  window.LabSSRRegistry = {
    ALL_SSR_IDS,
    SSR_META,
    getMeta,
    buildSSRLayerHTML,
  };
})();
