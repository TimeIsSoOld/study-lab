/**
 * 星光思维实验室 · MAX 至尊 4 幕史诗觉醒 & 升阶融合 Canvas 2D 引擎 (max_fx_canvas.js)
 * 零外部依赖 · 60fps · 像素面积封顶 DPR 缩放 · 64x64 离屏粒子 Sprite 缓存 · 移动端 320 / 桌面端 680 实体上限
 * 自动读取 window.LabMaxRegistry.getMeta(cardId) 获取每张卡独一无二的 4 色板与专属图腾几何体！
 *
 * 暴露全局 API：window.LabMaxFx
 *   - triggerMaxReveal(cardId, cx, cy, opts)       // 4.6s 四幕 MAX 至尊觉醒编舞
 *   - triggerAscensionFx(fromTier, toTier, cx, cy, cardId, opts) // 三星/三卡螺旋融合升阶 (~2.4s，升 MAX 自动衔接 4 幕觉醒)
 *   - burstOnElement(el, cardId, opts)             // 定位卡片中心 + 挂载 .max-exploding (4600ms) + 触发觉醒
 *   - clear()                                      // 立即清空画布并停止 rAF 循环
 */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var IS_MOBILE_TOUCH = (function () {
    if (typeof window === 'undefined') return false;
    var ua = (typeof navigator !== 'undefined' && navigator && navigator.userAgent) || '';
    var maxTouch = (typeof navigator !== 'undefined' && navigator && navigator.maxTouchPoints) || 0;
    return (
      /iPad|iPhone|iPod|Android/i.test(ua) ||
      (/Macintosh/i.test(ua) && maxTouch > 1) ||
      Boolean(window.matchMedia && window.matchMedia('(any-pointer: coarse)').matches)
    );
  })();
  var MAX_ENTITIES = IS_MOBILE_TOUCH ? 320 : 680;
  var MAX_EXPLODE_CLASS_MS = 4600;

  var DEFAULT_PALETTE = ['#FDE047', '#F472B6', '#38BDF8', '#FFFFFF'];

  /* 10 大主题前缀默认配色与专属图腾（LabMaxRegistry 未提供或部分缺省时无缝兜底） */
  var PREFIX_FALLBACKS = {
    lab: { emblem: 'shield', palette: ['#FDE047', '#38BDF8', '#F59E0B', '#FFFFFF'] },
    tnp: { emblem: 'heart-wings', palette: ['#F43F5E', '#F472B6', '#FDE047', '#FFFFFF'] },
    paw: { emblem: 'paw-radar', palette: ['#38BDF8', '#EF4444', '#FDE047', '#FFFFFF'] },
    dis: { emblem: 'snowflake-castle', palette: ['#38BDF8', '#C084FC', '#BAE6FD', '#FFFFFF'] },
    san: { emblem: 'cloud-bow', palette: ['#7DD3FC', '#F472B6', '#C4B5FD', '#FFFFFF'] },
    mlp: { emblem: '6-star-prism', palette: ['#A855F7', '#EC4899', '#FDE047', '#38BDF8'] },
    pep: { emblem: 'double-rainbow', palette: ['#FB7185', '#FDE047', '#34D399', '#38BDF8'] },
    blu: { emblem: 'balloon-constellation', palette: ['#38BDF8', '#FB7185', '#FDE047', '#FB923C'] },
    swg: { emblem: 'globe-sonic-cone', palette: ['#EF4444', '#38BDF8', '#FDE047', '#FFFFFF'] },
    ult: { emblem: 'tiga-timer', palette: ['#A855F7', '#FDE047', '#EF4444', '#38BDF8'] },
  };

  /* 升阶阶位色系 */
  var TIER_PALETTES = {
    N: ['#E2E8F0', '#94A3B8', '#CBD5E1', '#FFFFFF'],
    R: ['#38BDF8', '#0284C7', '#BAE6FD', '#FFFFFF'],
    SR: ['#C084FC', '#FDE047', '#A855F7', '#F3E8FF'],
    SSR: ['#FDE047', '#F59E0B', '#FB923C', '#FFFFFF'],
    MAX: ['#FDE047', '#F472B6', '#38BDF8', '#FFFFFF'],
  };

  /* ==================== 数学、缓动与色彩工具 ==================== */
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function rand(min, max) {
    return min + Math.random() * (max - min);
  }
  function pick(arr) {
    return arr[(Math.random() * arr.length) | 0];
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }
  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }
  function easeOutExpo(t) {
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }
  function easeOutBack(t) {
    var c1 = 1.70158;
    var c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function easeInCubic(t) {
    return t * t * t;
  }
  function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function hexToRgb(hex) {
    if (!hex || typeof hex !== 'string') return [255, 255, 255];
    var h = hex.replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var num = parseInt(h, 16);
    if (isNaN(num)) return [255, 255, 255];
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function rgba(hex, alpha) {
    var rgb = hexToRgb(hex);
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + clamp(alpha, 0, 1).toFixed(3) + ')';
  }

  function prefersReducedMotion() {
    try {
      return Boolean(
        global.matchMedia &&
          global.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (_) {
      return false;
    }
  }

  /* ==================== 64x64 离屏粒子 Sprite LRU 缓存（上限 64） ==================== */
  var SPRITE_SIZE = 64;
  var SPRITE_CACHE_MAX = 64;
  var spriteCache = new Map();

  function getCachedSprite(key, painter) {
    if (spriteCache.has(key)) {
      var hit = spriteCache.get(key);
      spriteCache.delete(key);
      spriteCache.set(key, hit);
      return hit;
    }
    if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
    var off = document.createElement('canvas');
    off.width = SPRITE_SIZE;
    off.height = SPRITE_SIZE;
    var octx = off.getContext && off.getContext('2d');
    if (!octx) return null;
    painter(octx, SPRITE_SIZE);
    if (spriteCache.size >= SPRITE_CACHE_MAX) {
      var oldestKey = spriteCache.keys().next().value;
      var oldestCanvas = spriteCache.get(oldestKey);
      if (oldestCanvas) {
        oldestCanvas.width = 0;
        oldestCanvas.height = 0;
      }
      spriteCache.delete(oldestKey);
    }
    spriteCache.set(key, off);
    return off;
  }

  function getBokehSprite(color) {
    var col = color || '#FFFFFF';
    return getCachedSprite('bokeh:' + col, function (octx, size) {
      var half = size * 0.5;
      var r = half - 2;
      var bg = octx.createRadialGradient(half, half, 0, half, half, r);
      bg.addColorStop(0, rgba('#FFFFFF', 0.88));
      bg.addColorStop(0.42, rgba(col, 0.54));
      bg.addColorStop(1, rgba(col, 0));
      octx.fillStyle = bg;
      octx.beginPath();
      octx.arc(half, half, r, 0, TAU);
      octx.fill();
    });
  }

  function getEmberSprite(color) {
    var col = color || '#FDE047';
    return getCachedSprite('ember:' + col, function (octx, size) {
      var half = size * 0.5;
      var g = octx.createLinearGradient(4, half, size - 6, half);
      g.addColorStop(0, rgba(col, 0));
      g.addColorStop(0.62, rgba(col, 0.92));
      g.addColorStop(1, '#FFFFFF');
      octx.strokeStyle = g;
      octx.lineWidth = 10;
      octx.lineCap = 'round';
      octx.beginPath();
      octx.moveTo(8, half);
      octx.lineTo(size - 8, half);
      octx.stroke();

      var tg = octx.createRadialGradient(size - 8, half, 0, size - 8, half, 12);
      tg.addColorStop(0, 'rgba(255,255,255,0.95)');
      tg.addColorStop(0.45, rgba(col, 0.54));
      tg.addColorStop(1, rgba(col, 0));
      octx.fillStyle = tg;
      octx.beginPath();
      octx.arc(size - 8, half, 12, 0, TAU);
      octx.fill();
    });
  }

  function getGlowSprite(inner, mid, outer) {
    var cIn = inner || '#FFFFFF';
    var cMid = mid || '#FDE047';
    var cOut = outer || '#38BDF8';
    return getCachedSprite('glow:' + cIn + ':' + cMid + ':' + cOut, function (octx, size) {
      var half = size * 0.5;
      var r = half - 2;
      var g = octx.createRadialGradient(half, half, 0, half, half, r);
      g.addColorStop(0, rgba(cIn, 0.98));
      g.addColorStop(0.32, rgba(cMid, 0.68));
      g.addColorStop(0.70, rgba(cOut, 0.22));
      g.addColorStop(1, rgba(cOut, 0));
      octx.fillStyle = g;
      octx.beginPath();
      octx.arc(half, half, r, 0, TAU);
      octx.fill();
    });
  }

  var EXACT_EMBLEM_MAP = {
    'shield-crown': 'shield',
    'shield': 'shield',
    'heart-wings': 'heart-wings',
    'paw-radar': 'paw-radar',
    'castle-crystal': 'snowflake-castle',
    'snowflake-castle': 'snowflake-castle',
    'cloud-ribbon': 'cloud-bow',
    'cloud-bow': 'cloud-bow',
    'harmony-prism': '6-star-prism',
    '6-star-prism': '6-star-prism',
    'sunny-rainbow': 'double-rainbow',
    'double-rainbow': 'double-rainbow',
    'balloon-star': 'balloon-constellation',
    'balloon-constellation': 'balloon-constellation',
    'jet-globe': 'globe-sonic-cone',
    'globe-sonic-cone': 'globe-sonic-cone',
    'tiga-timer': 'tiga-timer',
  };

  function normalizeEmblemType(raw, cardId) {
    var s = String(raw || '').trim().toLowerCase().replace(/[_\s]+/g, '-');
    if (s && Object.prototype.hasOwnProperty.call(EXACT_EMBLEM_MAP, s)) {
      return EXACT_EMBLEM_MAP[s];
    }
    if (s.indexOf('shield') >= 0 || s.indexOf('badge') >= 0 || s.indexOf('police') >= 0) return 'shield';
    if (s.indexOf('heart') >= 0 || s.indexOf('wing') >= 0 || s.indexOf('royal') >= 0) return 'heart-wings';
    if (s.indexOf('paw') >= 0 || s.indexOf('radar') >= 0) return 'paw-radar';
    if (s.indexOf('snow') >= 0 || s.indexOf('castle') >= 0 || s.indexOf('ice') >= 0 || s.indexOf('frost') >= 0) return 'snowflake-castle';
    if (s.indexOf('cloud') >= 0 || s.indexOf('bow') >= 0 || s.indexOf('ribbon') >= 0) return 'cloud-bow';
    if (s.indexOf('6-star') >= 0 || s.indexOf('six-star') >= 0 || s.indexOf('hex') >= 0 || s.indexOf('harmony') >= 0 || s.indexOf('star6') >= 0 || s.indexOf('prism-star') >= 0) return '6-star-prism';
    if (s.indexOf('rainbow') >= 0 || s.indexOf('arch') >= 0) return 'double-rainbow';
    if (s.indexOf('balloon') >= 0 || s.indexOf('constellation') >= 0) return 'balloon-constellation';
    if (s.indexOf('globe') >= 0 || s.indexOf('sonic') >= 0 || s.indexOf('mach') >= 0 || s.indexOf('jet') >= 0) return 'globe-sonic-cone';
    if (s.indexOf('tiga') >= 0 || s.indexOf('timer') >= 0 || s.indexOf('plasma') >= 0 || s.indexOf('ultra') >= 0 || s.indexOf('zeperion') >= 0) return 'tiga-timer';

    var prefix = String(cardId || '').split('_')[0].toLowerCase();
    if (PREFIX_FALLBACKS[prefix]) return PREFIX_FALLBACKS[prefix].emblem;
    return '6-star-prism';
  }

  function extractPalette(meta, cardId) {
    var fallback = DEFAULT_PALETTE;
    var prefix = String(cardId || '').split('_')[0].toLowerCase();
    if (PREFIX_FALLBACKS[prefix]) fallback = PREFIX_FALLBACKS[prefix].palette;

    if (meta && meta.palette) {
      if (Array.isArray(meta.palette) && meta.palette.length >= 3) {
        return [
          meta.palette[0] || fallback[0],
          meta.palette[1] || fallback[1],
          meta.palette[2] || fallback[2],
          meta.palette[3] || '#FFFFFF',
        ];
      }
      if (typeof meta.palette === 'object') {
        var p = meta.palette;
        var arr = [
          p.p1 || p.primary || p[0] || fallback[0],
          p.p2 || p.secondary || p[1] || fallback[1],
          p.p3 || p.tertiary || p[2] || fallback[2],
          p.p4 || p.highlight || p.quaternary || p[3] || '#FFFFFF',
        ];
        return arr;
      }
    }
    if (meta && (meta.p1 || meta.primary)) {
      return [
        meta.p1 || meta.primary || fallback[0],
        meta.p2 || meta.secondary || fallback[1],
        meta.p3 || meta.tertiary || fallback[2],
        meta.p4 || meta.highlight || '#FFFFFF',
      ];
    }
    return fallback.slice();
  }

  function resolveMaxCardConfig(cardId) {
    var meta = null;
    try {
      if (global.LabMaxRegistry && typeof global.LabMaxRegistry.getMeta === 'function') {
        meta = global.LabMaxRegistry.getMeta(cardId) || null;
      }
    } catch (_) {
      meta = null;
    }
    var palette = extractPalette(meta, cardId);
    var emblemType = normalizeEmblemType(meta && (meta.emblemType || meta.emblem || meta.theme), cardId);
    return {
      cardId: cardId || '',
      palette: palette,
      emblemType: emblemType,
      meta: meta,
    };
  }

  /* ==================== 基础矢量路径绘制 ==================== */
  function traceDiamond(ctx, r, ratio) {
    var w = r * (ratio || 0.62);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-w, 0);
    ctx.closePath();
  }

  function traceSpark4(ctx, r, pinch) {
    var p = pinch || 0.22;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * p * 0.55, -r * p * 0.55, r, 0);
    ctx.quadraticCurveTo(r * p * 0.55, r * p * 0.55, 0, r);
    ctx.quadraticCurveTo(-r * p * 0.55, r * p * 0.55, -r, 0);
    ctx.quadraticCurveTo(-r * p * 0.55, -r * p * 0.55, 0, -r);
    ctx.closePath();
  }

  function traceStar(ctx, points, outerR, innerR) {
    ctx.beginPath();
    var step = Math.PI / points;
    for (var i = 0; i < points * 2; i++) {
      var r = i % 2 === 0 ? outerR : innerR;
      var a = i * step - Math.PI / 2;
      var x = Math.cos(a) * r;
      var y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function traceHeart(ctx, size) {
    var s = size / 16;
    ctx.beginPath();
    for (var i = 0; i <= 36; i++) {
      var t = (i / 36) * TAU;
      var x = 16 * Math.pow(Math.sin(t), 3) * s;
      var y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function traceShield(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.08);
    ctx.lineTo(r * 0.88, -r * 0.66);
    ctx.lineTo(r * 0.76, r * 0.24);
    ctx.quadraticCurveTo(r * 0.48, r * 0.84, 0, r * 1.14);
    ctx.quadraticCurveTo(-r * 0.48, r * 0.84, -r * 0.76, r * 0.24);
    ctx.lineTo(-r * 0.88, -r * 0.66);
    ctx.closePath();
  }

  function strokeGlow(ctx, color, width, alpha) {
    ctx.strokeStyle = rgba(color, (alpha || 0.9) * 0.42);
    ctx.lineWidth = width * 2.6;
    ctx.stroke();
    ctx.strokeStyle = rgba(color, alpha || 0.95);
    ctx.lineWidth = width;
    ctx.stroke();
  }

  /* ==================== 10 大主题专属 Mega Emblem Canvas 2D 几何绘制 ==================== */
  function drawMegaEmblemGeometry(ctx, emblemType, R, pal, p, age) {
    var c0 = pal[0];
    var c1 = pal[1];
    var c2 = pal[2];
    var c3 = pal[3] || '#FFFFFF';

    if (emblemType === 'shield') {
      // 1. 啦咘啦哆警长：正义金盾 + 交叉探照光束 + 中心五芒星
      ctx.save();
      var beamSpread = 0.22 + 0.08 * Math.sin(age * 4.5);
      for (var side = -1; side <= 1; side += 2) {
        var bx = side * R * 0.72;
        var by = R * 0.75;
        var grad = ctx.createLinearGradient(bx, by, -bx * 0.85, -R * 1.25);
        grad.addColorStop(0, rgba(c0, 0.55));
        grad.addColorStop(0.5, rgba(c1, 0.26));
        grad.addColorStop(1, rgba(c0, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(-bx * 1.05 - R * beamSpread, -R * 1.28);
        ctx.lineTo(-bx * 0.55 + R * beamSpread, -R * 1.28);
        ctx.closePath();
        ctx.fill();
      }
      traceShield(ctx, R * 0.92);
      var sg = ctx.createLinearGradient(-R, -R, R, R);
      sg.addColorStop(0, rgba(c0, 0.30));
      sg.addColorStop(0.5, rgba(c1, 0.22));
      sg.addColorStop(1, rgba(c2, 0.30));
      ctx.fillStyle = sg;
      ctx.fill();
      strokeGlow(ctx, c0, 3.6, 0.96);

      traceShield(ctx, R * 0.74);
      strokeGlow(ctx, c3, 1.8, 0.82);

      // 盾面 V 形警勋条纹
      ctx.beginPath();
      ctx.moveTo(-R * 0.52, -R * 0.26);
      ctx.lineTo(0, R * 0.14);
      ctx.lineTo(R * 0.52, -R * 0.26);
      ctx.moveTo(-R * 0.42, R * 0.12);
      ctx.lineTo(0, R * 0.46);
      ctx.lineTo(R * 0.42, R * 0.12);
      strokeGlow(ctx, c1, 2.4, 0.88);

      // 中心五芒星
      ctx.save();
      ctx.translate(0, -R * 0.12);
      traceStar(ctx, 5, R * 0.32, R * 0.14);
      ctx.fillStyle = rgba(c3, 0.85);
      ctx.fill();
      strokeGlow(ctx, c0, 2.2, 0.96);
      ctx.restore();
      ctx.restore();
      return;
    }

    if (emblemType === 'heart-wings') {
      // 2. 爱心萌可：璀璨钻心 + 双侧六羽天使光翼
      ctx.save();
      var flap = Math.sin(age * 5.2) * 0.10;
      for (var s = -1; s <= 1; s += 2) {
        ctx.save();
        ctx.scale(s, 1);
        ctx.rotate(flap);
        for (var f = 0; f < 5; f++) {
          var fy = -R * 0.42 + f * R * 0.21;
          var flen = R * (1.28 - f * 0.13);
          var fcurve = R * (0.36 - f * 0.04);
          ctx.beginPath();
          ctx.moveTo(R * 0.24, fy * 0.65);
          ctx.quadraticCurveTo(flen * 0.58, fy - fcurve, flen, fy - fcurve * 0.35);
          ctx.quadraticCurveTo(flen * 0.62, fy + R * 0.14, R * 0.24, fy * 0.65 + R * 0.10);
          ctx.closePath();
          ctx.fillStyle = rgba(f % 2 === 0 ? c1 : c2, 0.24);
          ctx.fill();
          strokeGlow(ctx, f === 0 ? c3 : c1, 2.0, 0.88);
        }
        ctx.restore();
      }
      // 中心切面红宝石爱心
      traceHeart(ctx, R * 0.62);
      var hg = ctx.createRadialGradient(-R * 0.16, -R * 0.18, R * 0.05, 0, 0, R * 0.72);
      hg.addColorStop(0, rgba(c3, 0.92));
      hg.addColorStop(0.45, rgba(c0, 0.46));
      hg.addColorStop(1, rgba(c1, 0.24));
      ctx.fillStyle = hg;
      ctx.fill();
      strokeGlow(ctx, c0, 3.4, 0.98);

      traceHeart(ctx, R * 0.36);
      strokeGlow(ctx, c3, 1.8, 0.9);
      ctx.restore();
      return;
    }

    if (emblemType === 'paw-radar') {
      // 3. 汪汪队：战术霓虹雷达圈 + 旋转扫描扇面 + 闪耀爪印徽章
      ctx.save();
      for (var ri = 1; ri <= 3; ri++) {
        ctx.beginPath();
        ctx.arc(0, 0, R * (0.34 * ri), 0, TAU);
        strokeGlow(ctx, ri === 3 ? c0 : c2, ri === 3 ? 2.6 : 1.5, 0.82);
      }
      // 十字准星
      ctx.beginPath();
      ctx.moveTo(-R * 1.12, 0);
      ctx.lineTo(R * 1.12, 0);
      ctx.moveTo(0, -R * 1.12);
      ctx.lineTo(0, R * 1.12);
      strokeGlow(ctx, c0, 1.5, 0.68);

      // 雷达扫描光扇
      var sweep = age * 3.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R * 1.02, sweep, sweep + 0.68);
      ctx.closePath();
      var rg = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.02);
      rg.addColorStop(0, rgba(c3, 0.55));
      rg.addColorStop(0.6, rgba(c0, 0.32));
      rg.addColorStop(1, rgba(c1, 0.08));
      ctx.fillStyle = rg;
      ctx.fill();

      // 中心立体爪印（主掌垫 + 4 趾）
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.08);
      ctx.bezierCurveTo(R * 0.32, -R * 0.08, R * 0.36, R * 0.34, R * 0.14, R * 0.38);
      ctx.quadraticCurveTo(0, R * 0.30, -R * 0.14, R * 0.38);
      ctx.bezierCurveTo(-R * 0.36, R * 0.34, -R * 0.32, -R * 0.08, 0, -R * 0.08);
      ctx.closePath();
      ctx.fillStyle = rgba(c2, 0.42);
      ctx.fill();
      strokeGlow(ctx, c2, 2.8, 0.96);

      var toes = [
        { x: -0.34, y: -0.18, rot: -0.45 },
        { x: -0.13, y: -0.38, rot: -0.16 },
        { x: 0.13, y: -0.38, rot: 0.16 },
        { x: 0.34, y: -0.18, rot: 0.45 },
      ];
      for (var ti = 0; ti < toes.length; ti++) {
        ctx.save();
        ctx.translate(toes[ti].x * R, toes[ti].y * R);
        ctx.rotate(toes[ti].rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, R * 0.10, R * 0.15, 0, 0, TAU);
        ctx.fillStyle = rgba(ti % 2 === 0 ? c0 : c1, 0.50);
        ctx.fill();
        strokeGlow(ctx, c3, 2.0, 0.94);
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (emblemType === 'snowflake-castle') {
      // 4. 迪士尼艾莎：巨型六瓣分形冰晶雪花 + 冰晶城堡尖塔剪影
      ctx.save();
      ctx.lineCap = 'round';
      ctx.save();
      ctx.rotate(age * 0.35);
      for (var a = 0; a < 6; a++) {
        ctx.save();
        ctx.rotate((a / 6) * TAU);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -R * 1.12);
        var b1 = R * 0.44;
        var b2 = R * 0.74;
        var b3 = R * 0.96;
        ctx.moveTo(0, -b1);
        ctx.lineTo(-R * 0.24, -b1 - R * 0.20);
        ctx.moveTo(0, -b1);
        ctx.lineTo(R * 0.24, -b1 - R * 0.20);
        ctx.moveTo(0, -b2);
        ctx.lineTo(-R * 0.20, -b2 - R * 0.17);
        ctx.moveTo(0, -b2);
        ctx.lineTo(R * 0.20, -b2 - R * 0.17);
        ctx.moveTo(0, -b3);
        ctx.lineTo(-R * 0.10, -b3 - R * 0.10);
        ctx.moveTo(0, -b3);
        ctx.lineTo(R * 0.10, -b3 - R * 0.10);
        strokeGlow(ctx, a % 2 === 0 ? c0 : c1, 2.6, 0.94);
        ctx.restore();
      }
      ctx.restore();

      // 冰晶城堡尖塔廓形
      ctx.beginPath();
      ctx.moveTo(-R * 0.56, R * 0.46);
      ctx.lineTo(-R * 0.56, R * 0.04);
      ctx.lineTo(-R * 0.44, -R * 0.32);
      ctx.lineTo(-R * 0.32, R * 0.04);
      ctx.lineTo(-R * 0.20, R * 0.04);
      ctx.lineTo(-R * 0.14, -R * 0.36);
      ctx.lineTo(0, -R * 0.74);
      ctx.lineTo(R * 0.14, -R * 0.36);
      ctx.lineTo(R * 0.20, R * 0.04);
      ctx.lineTo(R * 0.32, R * 0.04);
      ctx.lineTo(R * 0.44, -R * 0.32);
      ctx.lineTo(R * 0.56, R * 0.04);
      ctx.lineTo(R * 0.56, R * 0.46);
      ctx.closePath();
      ctx.fillStyle = rgba(c2, 0.24);
      ctx.fill();
      strokeGlow(ctx, c3, 2.4, 0.96);
      ctx.restore();
      return;
    }

    if (emblemType === 'cloud-bow') {
      // 5. 三丽鸥：梦幻珍珠祥云 + 双翼蝴蝶结 + 垂坠星辰
      ctx.save();
      // 云朵光弧
      ctx.beginPath();
      ctx.arc(-R * 0.48, R * 0.18, R * 0.32, Math.PI * 0.5, Math.PI * 1.65);
      ctx.arc(-R * 0.14, -R * 0.04, R * 0.38, Math.PI * 1.05, Math.PI * 1.92);
      ctx.arc(R * 0.24, -R * 0.02, R * 0.36, Math.PI * 1.15, Math.PI * 1.98);
      ctx.arc(R * 0.52, R * 0.18, R * 0.30, Math.PI * 1.35, Math.PI * 0.5);
      ctx.closePath();
      ctx.fillStyle = rgba(c0, 0.24);
      ctx.fill();
      strokeGlow(ctx, c3, 2.8, 0.94);

      // 顶部丝带蝴蝶结
      ctx.save();
      ctx.translate(0, -R * 0.46);
      for (var bs = -1; bs <= 1; bs += 2) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(bs * R * 0.38, -R * 0.36, bs * R * 0.62, -R * 0.08, bs * R * 0.46, R * 0.16);
        ctx.bezierCurveTo(bs * R * 0.30, R * 0.28, bs * R * 0.14, R * 0.12, 0, 0);
        ctx.closePath();
        ctx.fillStyle = rgba(c1, 0.42);
        ctx.fill();
        strokeGlow(ctx, c1, 2.6, 0.96);

        // 飘带尾
        ctx.beginPath();
        ctx.moveTo(bs * R * 0.08, R * 0.06);
        ctx.quadraticCurveTo(bs * R * 0.26, R * 0.32, bs * R * 0.36, R * 0.48);
        strokeGlow(ctx, c2, 2.2, 0.88);
      }
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.13, 0, TAU);
      ctx.fillStyle = rgba(c3, 0.95);
      ctx.fill();
      strokeGlow(ctx, c1, 2.0, 0.95);
      ctx.restore();
      ctx.restore();
      return;
    }

    if (emblemType === '6-star-prism') {
      // 6. 小马宝莉：六芒和谐棱镜星阵 + 6 颗环绕折射钻晶
      ctx.save();
      ctx.rotate(age * 0.42);
      // 外接魔阵圆环
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.02, 0, TAU);
      strokeGlow(ctx, c0, 2.6, 0.88);

      // 双正三角形叠合六芒星
      for (var t = 0; t < 2; t++) {
        ctx.save();
        ctx.rotate(t * Math.PI);
        ctx.beginPath();
        for (var k = 0; k < 3; k++) {
          var ang = (k / 3) * TAU - Math.PI / 2;
          var px = Math.cos(ang) * R * 0.94;
          var py = Math.sin(ang) * R * 0.94;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = rgba(t === 0 ? c0 : c1, 0.16);
        ctx.fill();
        strokeGlow(ctx, t === 0 ? c0 : c1, 2.8, 0.96);
        ctx.restore();
      }
      // 中心闪耀六芒和谐元素
      traceStar(ctx, 6, R * 0.44, R * 0.18);
      ctx.fillStyle = rgba(c3, 0.85);
      ctx.fill();
      strokeGlow(ctx, c2, 2.4, 0.98);

      // 6 颗环绕棱镜宝石
      for (var g = 0; g < 6; g++) {
        var ga = (g / 6) * TAU - Math.PI / 2;
        ctx.save();
        ctx.translate(Math.cos(ga) * R * 0.98, Math.sin(ga) * R * 0.98);
        ctx.rotate(ga + Math.PI / 2);
        traceDiamond(ctx, R * 0.14, 0.62);
        ctx.fillStyle = pal[g % pal.length];
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (emblemType === 'double-rainbow') {
      // 7. 小猪佩奇：双层晴日七色彩虹穹顶 + 金色云朵与星辉
      ctx.save();
      var rainbow = ['#FF3B7F', '#FF922B', '#FFE047', '#34D399', '#38BDF8', '#818CF8', '#E879F9'];
      var arcProg = easeOutCubic(clamp(p * 2.1, 0, 1));
      var a0 = Math.PI * 1.05;
      var a1 = lerp(a0, Math.PI * 1.95, arcProg);
      ctx.lineCap = 'round';
      // 主虹
      for (var i = 0; i < rainbow.length; i++) {
        var rr = R * 1.08 - i * (R * 0.068);
        ctx.beginPath();
        ctx.arc(0, R * 0.36, rr, a0, a1);
        strokeGlow(ctx, rainbow[i], Math.max(2.2, R * 0.044), 0.90);
      }
      // 副虹（外层柔光双彩虹）
      for (var j = 0; j < 4; j++) {
        var rr2 = R * 1.32 - j * (R * 0.055);
        ctx.beginPath();
        ctx.arc(0, R * 0.36, rr2, a0 + 0.08, Math.max(a0 + 0.09, a1 - 0.08));
        strokeGlow(ctx, rainbow[(rainbow.length - 1 - j * 2 + rainbow.length) % rainbow.length], Math.max(1.4, R * 0.025), 0.56);
      }
      // 两侧金色小太阳星芒
      ctx.save();
      ctx.translate(-R * 0.86, R * 0.28);
      traceSpark4(ctx, R * 0.22, 0.24);
      ctx.fillStyle = c1;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(R * 0.86, R * 0.28);
      traceSpark4(ctx, R * 0.22, 0.24);
      ctx.fillStyle = c3;
      ctx.fill();
      ctx.restore();
      ctx.restore();
      return;
    }

    if (emblemType === 'balloon-constellation') {
      // 8. 布鲁伊：三色梦幻气球 + 璀璨星宿连线星座
      ctx.save();
      var stars = [
        { x: -0.78, y: -0.32 },
        { x: -0.34, y: -0.66 },
        { x: 0.02, y: -0.22 },
        { x: 0.44, y: -0.62 },
        { x: 0.82, y: -0.18 },
        { x: 0.38, y: 0.42 },
        { x: -0.42, y: 0.46 },
      ];
      // 星座连线
      ctx.beginPath();
      for (var si = 0; si < stars.length; si++) {
        var sx = stars[si].x * R;
        var sy = stars[si].y * R;
        if (si === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.lineTo(stars[0].x * R, stars[0].y * R);
      strokeGlow(ctx, c2, 1.7, 0.78);

      for (var sj = 0; sj < stars.length; sj++) {
        ctx.save();
        ctx.translate(stars[sj].x * R, stars[sj].y * R);
        traceSpark4(ctx, R * 0.10, 0.24);
        ctx.fillStyle = c3;
        ctx.fill();
        ctx.restore();
      }

      // 三只升空气球
      var balloons = [
        { x: -0.36, y: -0.06, rx: 0.22, ry: 0.27, col: c1, rot: -0.14 },
        { x: 0.0, y: -0.26, rx: 0.26, ry: 0.32, col: c0, rot: 0.0 },
        { x: 0.38, y: -0.02, rx: 0.21, ry: 0.26, col: c2, rot: 0.16 },
      ];
      for (var bi = 0; bi < balloons.length; bi++) {
        var b = balloons[bi];
        var bob = Math.sin(age * 4 + bi * 1.4) * R * 0.04;
        ctx.save();
        ctx.translate(b.x * R, b.y * R + bob);
        ctx.rotate(b.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, b.rx * R, b.ry * R, 0, 0, TAU);
        ctx.fillStyle = rgba(b.col, 0.36);
        ctx.fill();
        strokeGlow(ctx, b.col, 2.6, 0.96);
        // 气球高光
        ctx.fillStyle = rgba('#FFFFFF', 0.65);
        ctx.beginPath();
        ctx.ellipse(-b.rx * R * 0.32, -b.ry * R * 0.30, b.rx * R * 0.18, b.ry * R * 0.28, -0.35, 0, TAU);
        ctx.fill();
        // 气球绳
        ctx.beginPath();
        ctx.moveTo(0, b.ry * R);
        ctx.quadraticCurveTo(R * 0.08, b.ry * R + R * 0.28, -R * 0.04, b.ry * R + R * 0.56);
        strokeGlow(ctx, c3, 1.5, 0.80);
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (emblemType === 'globe-sonic-cone') {
      // 9. 超级飞侠：经纬地球全息仪 + 双层超音速马赫锥 + 三角机翼冲刺光刃
      ctx.save();
      // 经纬地球仪
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.68, 0, TAU);
      ctx.fillStyle = rgba(c1, 0.18);
      ctx.fill();
      strokeGlow(ctx, c1, 2.8, 0.92);

      for (var m = -1; m <= 1; m++) {
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.max(R * 0.12, Math.abs(m) * R * 0.44 + R * 0.16), R * 0.68, 0, 0, TAU);
        strokeGlow(ctx, c1, 1.4, 0.62);
      }
      ctx.beginPath();
      ctx.moveTo(-R * 0.68, 0);
      ctx.lineTo(R * 0.68, 0);
      ctx.moveTo(-R * 0.58, -R * 0.34);
      ctx.lineTo(R * 0.58, -R * 0.34);
      ctx.moveTo(-R * 0.58, R * 0.34);
      ctx.lineTo(R * 0.58, R * 0.34);
      strokeGlow(ctx, c3, 1.3, 0.56);

      // 超音速双马赫锥（V 形音爆激波）
      var pulse = 1 + 0.07 * Math.sin(age * 7);
      for (var k2 = 0; k2 < 2; k2++) {
        var sc = (0.86 + k2 * 0.24) * pulse;
        ctx.beginPath();
        ctx.moveTo(-R * 1.18 * sc, R * 0.58 * sc);
        ctx.lineTo(0, -R * 1.06 * sc);
        ctx.lineTo(R * 1.18 * sc, R * 0.58 * sc);
        strokeGlow(ctx, k2 === 0 ? c0 : c2, k2 === 0 ? 3.8 : 2.4, 0.96);
      }

      // 中心喷气飞翼箭头
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.62);
      ctx.lineTo(R * 0.54, R * 0.26);
      ctx.lineTo(0, R * 0.06);
      ctx.lineTo(-R * 0.54, R * 0.26);
      ctx.closePath();
      ctx.fillStyle = rgba(c0, 0.42);
      ctx.fill();
      strokeGlow(ctx, c2, 2.6, 0.98);
      ctx.restore();
      return;
    }

    // 10. 迪迦奥特曼 (tiga-timer)：哉佩利敖光之钻石彩色计时器 + 黄金胸甲翼 + 等离子交叉光束
    ctx.save();
    // 十字哉佩利敖等离子光束
    var beamPulse = 0.85 + 0.22 * Math.sin(age * 10);
    for (var bAngle = 0; bAngle < 2; bAngle++) {
      ctx.save();
      ctx.rotate(bAngle * Math.PI * 0.5);
      var pg = ctx.createLinearGradient(-R * 1.45, 0, R * 1.45, 0);
      pg.addColorStop(0, rgba(c3, 0));
      pg.addColorStop(0.25, rgba(c0, 0.62));
      pg.addColorStop(0.5, rgba('#FFFFFF', 0.95));
      pg.addColorStop(0.75, rgba(c3, 0.62));
      pg.addColorStop(1, rgba(c0, 0));
      ctx.fillStyle = pg;
      ctx.fillRect(-R * 1.45, -R * 0.09 * beamPulse, R * 2.9, R * 0.18 * beamPulse);
      ctx.restore();
    }

    // 迪迦黄金胸甲展开双翼
    ctx.beginPath();
    ctx.moveTo(-R * 0.98, -R * 0.44);
    ctx.lineTo(0, -R * 0.86);
    ctx.lineTo(R * 0.98, -R * 0.44);
    ctx.lineTo(R * 0.72, R * 0.18);
    ctx.lineTo(0, R * 0.98);
    ctx.lineTo(-R * 0.72, R * 0.18);
    ctx.closePath();
    ctx.fillStyle = rgba(c2, 0.20);
    ctx.fill();
    strokeGlow(ctx, c1, 3.2, 0.95);

    // 核心棱镜钻石彩色计时器
    traceDiamond(ctx, R * 0.62, 0.64);
    var tg = ctx.createRadialGradient(0, 0, R * 0.06, 0, 0, R * 0.64);
    tg.addColorStop(0, '#FFFFFF');
    tg.addColorStop(0.45, rgba(c3, 0.88));
    tg.addColorStop(0.85, rgba(c0, 0.56));
    tg.addColorStop(1, rgba(c1, 0.35));
    ctx.fillStyle = tg;
    ctx.fill();
    strokeGlow(ctx, c1, 3.6, 0.98);

    traceDiamond(ctx, R * 0.36, 0.64);
    strokeGlow(ctx, '#FFFFFF', 2.0, 0.95);
    ctx.restore();
  }

  /* ==================== 高级实体渲染器 ==================== */
  function drawFlash(ctx, e, p, vw, vh) {
    var alpha = p < 0.14 ? p / 0.14 : Math.pow(1 - (p - 0.14) / 0.86, e.fadePow || 1.7);
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalCompositeOperation = e.additive !== false ? 'lighter' : 'source-over';
    ctx.globalAlpha = clamp(alpha * (e.alpha || 1), 0, 1);

    if (e.fullscreenWash) {
      var wg = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, Math.max(vw, vh) * 0.95);
      wg.addColorStop(0, rgba(e.colorInner || '#FFFFFF', 0.88));
      wg.addColorStop(0.28, rgba(e.colorMid || '#FDE047', 0.44));
      wg.addColorStop(0.62, rgba(e.colorOuter || '#F472B6', 0.18));
      wg.addColorStop(1, rgba(e.colorOuter || '#000000', 0));
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, vw, vh);
    }

    var r = lerp(e.r0 || 16, e.r1 || 320, easeOutExpo(p));
    if (r > 1) {
      var sp = getGlowSprite(e.colorInner || '#FFFFFF', e.colorMid || '#FDE047', e.colorOuter || '#38BDF8');
      if (sp) {
        var d = r * 2 * (SPRITE_SIZE / (SPRITE_SIZE - 4));
        ctx.drawImage(sp, e.x - d * 0.5, e.y - d * 0.5, d, d);
      } else {
        var g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
        g.addColorStop(0, rgba(e.colorInner || '#FFFFFF', 0.98));
        g.addColorStop(0.32, rgba(e.colorMid || '#FDE047', 0.68));
        g.addColorStop(0.70, rgba(e.colorOuter || '#38BDF8', 0.22));
        g.addColorStop(1, rgba(e.colorOuter || '#38BDF8', 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(e.x, e.y, r, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawMagicCircle(ctx, e, p) {
    // Act 1 黑金钻石奥术星阵：展开 -> 加速蓄能 -> 0.65s 破碎消散
    var fadeIn = clamp(p / 0.24, 0, 1);
    var fadeOut = p > 0.82 ? clamp(1 - (p - 0.82) / 0.18, 0, 1) : 1;
    var alpha = fadeIn * fadeOut * (e.alpha || 0.96);
    if (alpha <= 0.005) return;

    var grow = easeOutQuart(clamp(p * 1.35, 0, 1));
    var r = lerp(e.r0 || 24, e.r1 || 175, grow);
    var c0 = e.palette[0];
    var c1 = e.palette[1];
    var c2 = e.palette[2];
    var rot = e.age * (1.2 + p * 2.6);

    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.globalAlpha = clamp(alpha, 0, 1);

    // 暗金衬底压暗星阵内圈，让钻石符文耀眼浮现
    ctx.globalCompositeOperation = 'source-over';
    var bg = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.18);
    bg.addColorStop(0, 'rgba(14, 10, 24, 0.56)');
    bg.addColorStop(0.68, 'rgba(18, 12, 32, 0.28)');
    bg.addColorStop(1, 'rgba(10, 8, 18, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.18, 0, TAU);
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';

    // 外双环
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    strokeGlow(ctx, c0, 2.8, 0.92);

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.82, 0, TAU);
    strokeGlow(ctx, c2, 1.6, 0.78);

    // 12 枚旋转钻石符文
    ctx.save();
    ctx.rotate(rot);
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * TAU;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(0, -r * 0.91);
      traceDiamond(ctx, r * 0.072, 0.62);
      ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? c0 : c1;
      ctx.fill();
      ctx.restore();
    }
    // 旋转内接双菱形八芒星框
    for (var sq = 0; sq < 2; sq++) {
      ctx.save();
      ctx.rotate(sq * (Math.PI / 4));
      var side = r * 0.58;
      ctx.strokeStyle = rgba(sq === 0 ? c0 : c1, 0.72);
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-side, -side, side * 2, side * 2);
      ctx.restore();
    }
    ctx.restore();

    // 反向旋转内刻线环
    ctx.save();
    ctx.rotate(-rot * 1.35);
    ctx.setLineDash([6, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.52, 0, TAU);
    ctx.strokeStyle = rgba('#FFFFFF', 0.82);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 中心聚能钻石核（临近爆发极速增亮）
    var coreR = lerp(8, 34, easeInCubic(p));
    var cg = ctx.createRadialGradient(0, 0, 0, 0, 0, coreR);
    cg.addColorStop(0, '#FFFFFF');
    cg.addColorStop(0.45, rgba(c0, 0.92));
    cg.addColorStop(1, rgba(c1, 0));
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  function drawRing(ctx, e, p) {
    var ease = easeOutExpo(p);
    var fade = p < 0.08 ? p / 0.08 : Math.pow(1 - (p - 0.08) / 0.92, e.fadePow || 1.45);
    if (fade <= 0.005) return;

    var r = lerp(e.r0 || 18, e.r1 || 340, ease);
    var lw = Math.max(0.9, lerp(e.lw0 || 12, e.lw1 || 1.2, p));
    var rot = (e.rot || 0) + (e.rotSpeed || 0) * e.age;

    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(rot);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(fade * (e.alpha || 0.96), 0, 1);

    if (e.shape === 'prism4' && e.colors) {
      var gap = (e.bandGap || 10) * (0.45 + ease * 0.85);
      for (var i = 0; i < e.colors.length; i++) {
        var br = Math.max(4, r - i * gap);
        ctx.beginPath();
        ctx.arc(0, 0, br, 0, TAU);
        strokeGlow(ctx, e.colors[i], Math.max(1.4, lw * 0.72), 0.92);
      }
      ctx.restore();
      return;
    }

    if (e.shape === 'diamond') {
      traceDiamond(ctx, r, 0.88);
      strokeGlow(ctx, e.color || '#FDE047', lw, 0.95);
      traceDiamond(ctx, r * 0.94, 0.88);
      ctx.strokeStyle = rgba('#FFFFFF', 0.88);
      ctx.lineWidth = Math.max(1, lw * 0.38);
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    strokeGlow(ctx, e.color || '#FDE047', lw, 0.95);
    if (e.coreColor) {
      ctx.strokeStyle = e.coreColor;
      ctx.lineWidth = Math.max(1, lw * 0.42);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStarburst(ctx, e, p) {
    // 12 射线钻石棱镜星芒
    var fadeIn = p < 0.10 ? p / 0.10 : 1;
    var fadeOut = p > 0.42 ? Math.pow(1 - (p - 0.42) / 0.58, 1.55) : 1;
    var alpha = fadeIn * fadeOut * (e.alpha || 0.84);
    if (alpha <= 0.005) return;

    var count = e.count || 12;
    var baseLen = lerp(e.len0 || 35, e.len1 || 460, easeOutQuart(clamp(p * 1.4, 0, 1)));
    var rot = (e.rot || 0) + (e.rotSpeed || 0.25) * e.age;
    var colors = e.colors || DEFAULT_PALETTE;

    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(rot);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(alpha, 0, 1);

    for (var i = 0; i < count; i++) {
      var ang = (i / count) * TAU;
      var major = i % 2 === 0;
      var len = baseLen * (major ? 1.0 : 0.72);
      var spread = (e.spread || 0.056) * (major ? 1.08 : 0.72);
      var col = colors[i % colors.length];

      ctx.save();
      ctx.rotate(ang);
      var g = ctx.createLinearGradient(0, 0, len, 0);
      g.addColorStop(0, rgba('#FFFFFF', 0.92));
      g.addColorStop(0.28, rgba(col, 0.70));
      g.addColorStop(0.75, rgba(col, 0.22));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len * 0.62, -len * spread);
      ctx.lineTo(len, 0);
      ctx.lineTo(len * 0.62, len * spread);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawMegaEmblemEntity(ctx, e, p) {
    // 主题巨型图腾几何体：弹性炸现 -> 悬浮共鸣 -> 柔和渐隐
    var enter = easeOutBack(clamp(p / 0.22, 0, 1));
    var fadeIn = clamp(p / 0.14, 0, 1);
    var fadeOut = p > 0.62 ? Math.pow(1 - (p - 0.62) / 0.38, 1.45) : 1;
    var alpha = fadeIn * fadeOut * (e.alpha || 0.92);
    if (alpha <= 0.005) return;

    var curR = (e.radius || 145) * (0.45 + 0.55 * enter) * (1 + p * 0.12);

    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(alpha, 0, 1);
    drawMegaEmblemGeometry(ctx, e.emblemType, curR, e.palette, p, e.age);
    ctx.restore();
  }

  function drawCrownDescent(ctx, e, p) {
    // Act 3 黄金 MAX 皇冠从天而降加冕光环
    var dropT = easeOutBack(clamp(p / 0.32, 0, 1));
    var fadeIn = clamp(p / 0.14, 0, 1);
    var fadeOut = p > 0.72 ? Math.pow(1 - (p - 0.72) / 0.28, 1.5) : 1;
    var alpha = fadeIn * fadeOut * (e.alpha || 0.96);
    if (alpha <= 0.005) return;

    var s = e.scale || 1;
    var y = lerp(e.yStart, e.yTarget, dropT) + Math.sin(e.age * 3.8) * 4 * s;
    var w = 78 * s;
    var h = 44 * s;
    var pal = e.palette || DEFAULT_PALETTE;

    ctx.save();
    ctx.translate(e.x, y);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(alpha, 0, 1);

    // 皇冠后方神圣椭圆加冕光环
    var haloR = (84 + 14 * Math.sin(e.age * 5)) * s;
    var hg = ctx.createRadialGradient(0, 0, 4 * s, 0, 0, haloR);
    hg.addColorStop(0, rgba('#FFFFFF', 0.62));
    hg.addColorStop(0.35, rgba(pal[0], 0.50));
    hg.addColorStop(0.72, rgba(pal[1], 0.20));
    hg.addColorStop(1, rgba(pal[2], 0));
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, TAU);
    ctx.fill();

    // 倾斜圣环椭圆
    ctx.beginPath();
    ctx.ellipse(0, h * 0.42, w * 0.96, h * 0.26, 0, 0, TAU);
    strokeGlow(ctx, pal[0], 2.2 * s, 0.88);

    // 五峰黄金 MAX 皇冠
    ctx.beginPath();
    ctx.moveTo(-w * 0.50, h * 0.36);
    ctx.lineTo(-w * 0.58, -h * 0.24);
    ctx.lineTo(-w * 0.28, h * 0.06);
    ctx.lineTo(-w * 0.24, -h * 0.42);
    ctx.lineTo(-w * 0.09, -h * 0.06);
    ctx.lineTo(0, -h * 0.62);
    ctx.lineTo(w * 0.09, -h * 0.06);
    ctx.lineTo(w * 0.24, -h * 0.42);
    ctx.lineTo(w * 0.28, h * 0.06);
    ctx.lineTo(w * 0.58, -h * 0.24);
    ctx.lineTo(w * 0.50, h * 0.36);
    ctx.closePath();

    var cg = ctx.createLinearGradient(0, -h * 0.62, 0, h * 0.42);
    cg.addColorStop(0, '#FFFFFF');
    cg.addColorStop(0.35, '#FEF08A');
    cg.addColorStop(0.75, '#F59E0B');
    cg.addColorStop(1, '#B45309');
    ctx.fillStyle = cg;
    ctx.fill();
    strokeGlow(ctx, '#FEF08A', 2.4 * s, 0.98);

    // 皇冠底座金带
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-w * 0.48, h * 0.36, w * 0.96, h * 0.14);

    // 五峰顶镶嵌卡牌专属 4 色钻石
    var peaks = [
      { x: -0.58, y: -0.32, col: pal[2], r: 5.2 },
      { x: -0.24, y: -0.50, col: pal[1], r: 5.8 },
      { x: 0.0, y: -0.72, col: '#FFFFFF', r: 7.5 },
      { x: 0.24, y: -0.50, col: pal[1], r: 5.8 },
      { x: 0.58, y: -0.32, col: pal[2], r: 5.2 },
    ];
    for (var i = 0; i < peaks.length; i++) {
      ctx.save();
      ctx.translate(peaks[i].x * w, peaks[i].y * h);
      traceDiamond(ctx, peaks[i].r * s, 0.68);
      ctx.fillStyle = peaks[i].col;
      ctx.fill();
      ctx.restore();
    }

    // 皇冠中心微星闪
    ctx.save();
    ctx.translate(0, h * 0.08);
    traceSpark4(ctx, 11 * s * (0.85 + 0.25 * Math.sin(e.age * 9)), 0.24);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawSilkRibbon(ctx, e, p) {
    // Act 3 双反向全息绸带环绕飞舞
    var fadeIn = p < 0.14 ? p / 0.14 : 1;
    var fadeOut = p > 0.68 ? Math.pow(1 - (p - 0.68) / 0.32, 1.45) : 1;
    var alpha = fadeIn * fadeOut * (e.alpha || 0.88);
    if (alpha <= 0.005) return;

    var head = clamp(p * 1.32, 0, 1);
    var tail = clamp(head - 0.52, 0, 1);
    var segs = 34;
    var dir = e.dir || 1;
    var rx = e.rx || 225;
    var ry = e.ry || 155;
    var baseWidth = e.width || 7.5;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    var hx = e.x;
    var hy = e.y;
    for (var i = 0; i <= segs; i++) {
      var u = lerp(tail, head, i / segs);
      var ang = (e.phase || 0) + u * Math.PI * 3.1 * dir;
      var wave = Math.sin(u * Math.PI * 4.5) * (e.waveAmp || 22);
      var radScale = 0.78 + 0.32 * Math.sin(u * Math.PI);
      var x = e.x + Math.cos(ang) * (rx * radScale + wave);
      var y = e.y + Math.sin(ang) * (ry * radScale) + Math.cos(ang * 2) * 18;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      if (i === segs) {
        hx = x;
        hy = y;
      }
    }

    var grad = ctx.createLinearGradient(e.x - rx, e.y - ry, e.x + rx, e.y + ry);
    grad.addColorStop(0, rgba(e.colors[0], 0.12));
    grad.addColorStop(0.32, rgba(e.colors[0], 0.85));
    grad.addColorStop(0.62, rgba(e.colors[1], 0.90));
    grad.addColorStop(0.85, rgba(e.colors[2], 0.92));
    grad.addColorStop(1, '#FFFFFF');

    ctx.strokeStyle = grad;
    ctx.lineWidth = baseWidth * 2.3;
    ctx.globalAlpha = clamp(alpha * 0.36, 0, 1);
    ctx.stroke();

    ctx.lineWidth = baseWidth;
    ctx.globalAlpha = clamp(alpha * 0.92, 0, 1);
    ctx.stroke();

    ctx.strokeStyle = rgba('#FFFFFF', 0.92);
    ctx.lineWidth = Math.max(1.6, baseWidth * 0.32);
    ctx.stroke();

    // 绸带首端星芒光核
    ctx.save();
    ctx.translate(hx, hy);
    traceSpark4(ctx, baseWidth * 1.9, 0.22);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawCometArc(ctx, e, p) {
    // 弧形彗星划过（含螺旋向内坍缩模式 & 外弧流光模式）
    var fadeOut = p > 0.78 ? clamp(1 - (p - 0.78) / 0.22, 0, 1) : 1;
    var alpha = fadeOut * (e.alpha || 0.94);
    if (alpha <= 0.005) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.lineCap = 'round';

    var segs = 18;
    var hx = e.x;
    var hy = e.y;
    var tx = e.x;
    var ty = e.y;

    ctx.beginPath();
    if (e.mode === 'inward') {
      // Act 1 宇宙星流螺旋坍缩向中心
      var head = easeInOutQuad(clamp(p, 0, 1));
      var tail = clamp(head - 0.34, 0, 1);
      for (var i = 0; i <= segs; i++) {
        var u = lerp(tail, head, i / segs);
        var ang = e.angle0 + u * e.spin;
        var rad = lerp(e.rStart, 4, easeInCubic(u));
        var px = e.x + Math.cos(ang) * rad;
        var py = e.y + Math.sin(ang) * rad;
        if (i === 0) {
          ctx.moveTo(px, py);
          tx = px;
          ty = py;
        } else {
          ctx.lineTo(px, py);
        }
        if (i === segs) {
          hx = px;
          hy = py;
        }
      }
    } else {
      // Act 3 贝塞尔璀璨彗星弧
      var h2 = easeOutCubic(clamp(p, 0, 1));
      var t2 = clamp(h2 - 0.32, 0, 1);
      for (var j = 0; j <= segs; j++) {
        var s = lerp(t2, h2, j / segs);
        var inv = 1 - s;
        var bx = inv * inv * e.x0 + 2 * inv * s * e.cx + s * s * e.x1;
        var by = inv * inv * e.y0 + 2 * inv * s * e.cy + s * s * e.y1;
        if (j === 0) {
          ctx.moveTo(bx, by);
          tx = bx;
          ty = by;
        } else {
          ctx.lineTo(bx, by);
        }
        if (j === segs) {
          hx = bx;
          hy = by;
        }
      }
    }

    var g = ctx.createLinearGradient(tx, ty, hx, hy);
    g.addColorStop(0, rgba(e.color || '#FDE047', 0));
    g.addColorStop(0.65, rgba(e.color || '#FDE047', 0.86));
    g.addColorStop(1, '#FFFFFF');
    ctx.strokeStyle = g;
    ctx.lineWidth = e.width || 4.2;
    ctx.stroke();

    ctx.save();
    ctx.translate(hx, hy);
    traceSpark4(ctx, (e.width || 4.2) * 1.9, 0.24);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawFusionOrb(ctx, e, p) {
    // 升阶 3 星/3 卡能量球加速盘旋向内融合
    var fadeIn = clamp(p / 0.12, 0, 1);
    var alpha = fadeIn * (e.alpha || 0.98);
    if (alpha <= 0.005) return;

    var segs = 20;
    var tailSpan = 0.26;
    var hx = e.x;
    var hy = e.y;
    var tx = e.x;
    var ty = e.y;

    function posAt(tVal) {
      var clamped = clamp(tVal, 0, 1);
      // 越靠近融合瞬间转速越快，半径平滑收缩至中心
      var ang = e.angle0 + clamped * 4.2 + clamped * clamped * 7.8;
      var rad = e.rStart * (1 - easeInCubic(clamped));
      return {
        x: e.x + Math.cos(ang) * rad,
        y: e.y + Math.sin(ang) * rad * 0.88,
      };
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.lineCap = 'round';

    ctx.beginPath();
    for (var i = 0; i <= segs; i++) {
      var u = lerp(Math.max(0, p - tailSpan), p, i / segs);
      var pt = posAt(u);
      if (i === 0) {
        ctx.moveTo(pt.x, pt.y);
        tx = pt.x;
        ty = pt.y;
      } else {
        ctx.lineTo(pt.x, pt.y);
      }
      if (i === segs) {
        hx = pt.x;
        hy = pt.y;
      }
    }

    var tg = ctx.createLinearGradient(tx, ty, hx, hy);
    tg.addColorStop(0, rgba(e.color, 0));
    tg.addColorStop(0.65, rgba(e.color, 0.85));
    tg.addColorStop(1, '#FFFFFF');
    ctx.strokeStyle = tg;
    ctx.lineWidth = (e.size || 13) * 0.85;
    ctx.stroke();

    // 能量光球 + 核心星徽
    var orbR = (e.size || 13) * (1 + p * 0.35);
    var og = ctx.createRadialGradient(hx, hy, 0, hx, hy, orbR * 2.2);
    og.addColorStop(0, '#FFFFFF');
    og.addColorStop(0.38, rgba(e.color, 0.92));
    og.addColorStop(1, rgba(e.color, 0));
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(hx, hy, orbR * 2.2, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(e.age * 5);
    traceStar(ctx, 5, orbR * 0.85, orbR * 0.38);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawParticle(ctx, pt, p) {
    var fadeIn = p < 0.08 ? p / 0.08 : 1;
    var rawOut = p > 0.56 ? 1 - (p - 0.56) / 0.44 : 1;
    var fadeOut = rawOut * rawOut * (3 - 2 * rawOut);
    var alpha = fadeIn * fadeOut * (pt.alpha || 1);
    if (pt.twinkle) {
      alpha *= 0.58 + 0.42 * Math.sin(pt.age * pt.twinkle + pt.seed);
    }
    if (alpha <= 0.005) return;

    var s = pt.size * (pt.grow ? lerp(0.52, 1.22, easeOutCubic(p)) : 1 - p * 0.16);
    if (s <= 0.5) return;

    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.globalCompositeOperation = pt.additive !== false ? 'lighter' : 'source-over';
    ctx.globalAlpha = clamp(alpha, 0, 1);

    var shape = pt.shape || 'spark4';

    if (shape === 'ember') {
      var ang = Math.atan2(pt.vy, pt.vx);
      var spd = Math.hypot(pt.vx, pt.vy);
      var tailLen = clamp(spd * 0.048, s * 1.5, s * 7.2);
      ctx.rotate(ang);
      var esp = getEmberSprite(pt.color);
      if (esp) {
        var drawW = tailLen + s * 1.25;
        var drawH = Math.max(4, s * 2.1);
        ctx.drawImage(esp, -tailLen - s * 0.25, -drawH * 0.5, drawW, drawH);
      } else {
        var g = ctx.createLinearGradient(-tailLen, 0, s, 0);
        g.addColorStop(0, rgba(pt.color, 0));
        g.addColorStop(0.62, rgba(pt.color, 0.92));
        g.addColorStop(1, '#FFFFFF');
        ctx.strokeStyle = g;
        ctx.lineWidth = Math.max(1.5, s * 0.58);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-tailLen, 0);
        ctx.lineTo(s * 0.6, 0);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (shape === 'bokeh' || shape === 'glow') {
      var bsp = shape === 'glow'
        ? getGlowSprite('#FFFFFF', pt.color, pt.color)
        : getBokehSprite(pt.color);
      if (bsp) {
        var bd = s * 2 * (SPRITE_SIZE / (SPRITE_SIZE - 4));
        ctx.drawImage(bsp, -bd * 0.5, -bd * 0.5, bd, bd);
      } else {
        var bg = ctx.createRadialGradient(0, 0, 0, 0, 0, s);
        bg.addColorStop(0, rgba('#FFFFFF', 0.88));
        bg.addColorStop(0.42, rgba(pt.color, 0.54));
        bg.addColorStop(1, rgba(pt.color, 0));
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, s, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    ctx.rotate(pt.rot);
    if (pt.flipSpeed) {
      var flip = Math.cos(pt.flipPhase + pt.age * pt.flipSpeed);
      ctx.scale(1, Math.max(0.18, Math.abs(flip)));
    }

    if (shape === 'shard') {
      // 多面体碎钻晶体碎片（带明亮高光棱边）
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.2);
      ctx.lineTo(s * 0.72, -s * 0.15);
      ctx.lineTo(s * 0.28, s * 1.05);
      ctx.lineTo(-s * 0.68, s * 0.24);
      ctx.closePath();
      ctx.fillStyle = rgba(pt.color, 0.82);
      ctx.fill();

      // 镜面折射切面
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.2);
      ctx.lineTo(s * 0.72, -s * 0.15);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = Math.max(0.8, s * 0.10);
      ctx.stroke();
    } else if (shape === 'diamond') {
      traceDiamond(ctx, s, 0.64);
      ctx.fillStyle = pt.color;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.64, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.58)';
      ctx.fill();
    } else if (shape === 'crossStar') {
      // 十字钻石星芒
      traceSpark4(ctx, s * 1.15, 0.16);
      ctx.fillStyle = pt.color;
      ctx.fill();
      ctx.rotate(Math.PI / 4);
      traceSpark4(ctx, s * 0.56, 0.22);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    } else if (shape === 'star5') {
      traceStar(ctx, 5, s, s * 0.44);
      ctx.fillStyle = pt.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.78)';
      ctx.lineWidth = Math.max(0.8, s * 0.12);
      ctx.stroke();
    } else {
      traceSpark4(ctx, s, 0.22);
      ctx.fillStyle = pt.color;
      ctx.fill();
      traceSpark4(ctx, s * 0.52, 0.24);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }

    ctx.restore();
  }

  /* ==================== 核心 60fps 全屏叠加画布引擎 ==================== */
  function createMaxEngine(customCanvas) {
    var canvas = customCanvas || null;
    var ctx = null;
    var vw = 0;
    var vh = 0;
    var dpr = 1;
    var rafId = 0;
    var lastTs = 0;
    var shakePower = 0;
    var shakeTime = 0;
    var listenersBound = false;
    var isOverlay = !customCanvas;
    var entities = [];
    var scheduled = [];

    function onViewportResize() {
      if (isOverlay && (!canvas || canvas.style.display === 'none')) return;
      resize();
    }

    function onVisibilityChange() {
      if (typeof document !== 'undefined' && document.hidden) {
        if (rafId) {
          global.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        lastTs = 0;
      } else if ((entities.length > 0 || scheduled.length > 0) && !rafId) {
        if (isOverlay && canvas) {
          canvas.style.display = 'block';
          resize();
        }
        lastTs = 0;
        rafId = global.requestAnimationFrame(tick);
      }
    }

    function bindLifecycleListeners() {
      if (listenersBound) return;
      listenersBound = true;
      if (typeof global.addEventListener === 'function') {
        global.addEventListener('resize', onViewportResize, { passive: true });
      }
      if (global.visualViewport && typeof global.visualViewport.addEventListener === 'function') {
        global.visualViewport.addEventListener('resize', onViewportResize, { passive: true });
      }
      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        document.addEventListener('visibilitychange', onVisibilityChange);
      }
    }

    function resize() {
      if (!canvas) return;
      var rawDpr = Math.max(1, global.devicePixelRatio || 1);
      if (isOverlay) {
        vw = global.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 1024;
        vh = global.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 768;
      } else {
        var rect = canvas.getBoundingClientRect();
        vw = Math.max(1, rect.width || canvas.width || 600);
        vh = Math.max(1, rect.height || canvas.height || 600);
      }
      // 像素面积封顶 DPR：移动端 ≤ 1.25 / 1.2M px，桌面端 ≤ 1.5 / 2.5M px，严控显存 ≤ 10–12 MB
      var area = Math.max(1, vw * vh);
      dpr = IS_MOBILE_TOUCH
        ? Math.min(rawDpr, Math.sqrt(1200000 / area), 1.25)
        : Math.min(rawDpr, Math.sqrt(2500000 / area), 1.5);
      if (!Number.isFinite(dpr) || dpr <= 0) dpr = 1;
      var bw = Math.max(1, Math.round(vw * dpr));
      var bh = Math.max(1, Math.round(vh * dpr));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
    }

    function ensureCanvas() {
      if (typeof document === 'undefined') return false;
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.className = 'lab-max-fx-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText =
          'position:fixed;inset:0;width:100%;height:100%;pointer-events:none !important;z-index:10020;display:none;';
        canvas.style.setProperty('pointer-events', 'none', 'important');
        document.body.appendChild(canvas);
      } else if (canvas.style && typeof canvas.style.setProperty === 'function') {
        canvas.style.setProperty('pointer-events', 'none', 'important');
      }
      bindLifecycleListeners();
      if (!ctx) ctx = canvas.getContext('2d');
      resize();
      return Boolean(ctx);
    }

    function add(entity) {
      entity.age = 0;
      entity.life = entity.life || 1.0;
      if (entities.length >= MAX_ENTITIES) {
        // 优先回收衰减尾期普通粒子，保护关键圣阵、图腾、皇冠与丝带
        var idx = entities.findIndex(function (item) {
          return item.kind === 'particle' && item.age / item.life > 0.52;
        });
        if (idx < 0) {
          idx = entities.findIndex(function (item) {
            return item.kind === 'particle';
          });
        }
        entities.splice(idx >= 0 ? idx : 0, 1);
      }
      entities.push(entity);
    }

    function at(delaySec, fn) {
      if (!delaySec || delaySec <= 0) {
        fn();
      } else {
        scheduled.push({ wait: delaySec, fn: fn });
      }
    }

    function shake(power, duration) {
      shakePower = Math.max(shakePower, power || 8);
      shakeTime = Math.max(shakeTime, duration || 0.34);
    }

    function spawnParticles(count, factory) {
      var capCount = IS_MOBILE_TOUCH ? Math.max(6, Math.round(count * 0.65)) : count;
      for (var i = 0; i < capCount; i++) {
        var pt = factory(i, capCount);
        if (pt) {
          pt.kind = 'particle';
          pt.seed = pt.seed !== undefined ? pt.seed : rand(0, TAU);
          pt.rot = pt.rot || 0;
          pt.vrot = pt.vrot || 0;
          pt.drag = pt.drag !== undefined ? pt.drag : 0.96;
          pt.gravity = pt.gravity !== undefined ? pt.gravity : 0;
          add(pt);
        }
      }
    }

    function startLoop() {
      if (isOverlay && canvas) {
        if (canvas.style.display !== 'block') {
          canvas.style.display = 'block';
        }
        resize();
      }
      if (typeof document !== 'undefined' && document.hidden) return;
      if (!rafId) {
        lastTs = 0;
        rafId = global.requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (rafId) {
        global.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (ctx && canvas && canvas.width > 1 && canvas.height > 1) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      if (isOverlay && canvas) {
        canvas.style.display = 'none';
        // 立刻缩减 backing store 释放 GPU IOSurface 显存，下次启动时按需 resize()
        canvas.width = 1;
        canvas.height = 1;
      }
    }

    function clear() {
      entities.length = 0;
      scheduled.length = 0;
      shakePower = 0;
      shakeTime = 0;
      stopLoop();
    }

    function tick(now) {
      rafId = 0;
      if (typeof document !== 'undefined' && document.hidden) {
        lastTs = 0;
        return;
      }
      var rawDt = lastTs ? (now - lastTs) / 1000 : 0.016;
      var dt = Number.isFinite(rawDt) && rawDt > 0 ? Math.min(Math.max(rawDt, 0.001), 0.05) : 0.016;
      lastTs = now;

      for (var si = scheduled.length - 1; si >= 0; si--) {
        scheduled[si].wait -= dt;
        if (scheduled[si].wait <= 0) {
          var cb = scheduled[si].fn;
          scheduled.splice(si, 1);
          try {
            cb();
          } catch (_) {
            /* 隔离单拍异常，保证其余动画稳定运行 */
          }
        }
      }

      if (entities.length === 0 && scheduled.length === 0) {
        stopLoop();
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      var ox = 0;
      var oy = 0;
      if (shakeTime > 0) {
        shakeTime = Math.max(0, shakeTime - dt);
        var decay = shakePower * clamp(shakeTime / 0.30, 0, 1);
        ox = (Math.random() - 0.5) * 2 * decay;
        oy = (Math.random() - 0.5) * 2 * decay;
      }
      if (ox !== 0 || oy !== 0) {
        ctx.translate(ox, oy);
      }

      var dragStep = dt * 60;
      for (var i = entities.length - 1; i >= 0; i--) {
        var e = entities[i];
        e.age += dt;
        if (e.age >= e.life) {
          entities.splice(i, 1);
          continue;
        }
        var p = clamp(e.age / e.life, 0, 1);

        if (e.kind === 'particle') {
          var df = Math.pow(e.drag, dragStep);
          e.vx *= df;
          e.vy = e.vy * df + e.gravity * dt;
          if (e.swayAmp) {
            e.x += Math.sin(e.age * (e.swayFreq || 2.8) + e.seed) * e.swayAmp * dt;
          }
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          e.rot += e.vrot * dt;
          drawParticle(ctx, e, p);
        } else if (e.kind === 'flash') {
          drawFlash(ctx, e, p, vw, vh);
        } else if (e.kind === 'magicCircle') {
          drawMagicCircle(ctx, e, p);
        } else if (e.kind === 'ring') {
          drawRing(ctx, e, p);
        } else if (e.kind === 'starburst') {
          drawStarburst(ctx, e, p);
        } else if (e.kind === 'megaEmblem') {
          drawMegaEmblemEntity(ctx, e, p);
        } else if (e.kind === 'crownDescent') {
          drawCrownDescent(ctx, e, p);
        } else if (e.kind === 'silkRibbon') {
          drawSilkRibbon(ctx, e, p);
        } else if (e.kind === 'cometArc') {
          drawCometArc(ctx, e, p);
        } else if (e.kind === 'fusionOrb') {
          drawFusionOrb(ctx, e, p);
        }
      }

      if (entities.length > 0 || scheduled.length > 0) {
        rafId = global.requestAnimationFrame(tick);
      } else {
        stopLoop();
      }
    }

    function makeContext(cx, cy, opts) {
      if (!ensureCanvas()) return null;
      var o = opts || {};
      var x = typeof cx === 'number' && Number.isFinite(cx) ? cx : vw * 0.5;
      var y = typeof cy === 'number' && Number.isFinite(cy) ? cy : vh * 0.5;
      var baseDim = Math.min(vw, vh);
      var scale = (o.scale || 1) * clamp(baseDim / 740, 0.62, 1.25);
      return {
        x: x,
        y: y,
        vw: vw,
        vh: vh,
        scale: scale,
        full: o.fullscreenWash !== false,
        add: add,
        at: at,
        shake: shake,
        spawn: spawnParticles,
        start: startLoop,
      };
    }

    return {
      makeContext: makeContext,
      clear: clear,
    };
  }

  /* ==================== 烟花子爆辅助（用于第 3 幕双波烟花） ==================== */
  function spawnPrismFirework(fx, x, y, palette, s, count) {
    fx.add({
      kind: 'flash',
      x: x,
      y: y,
      r0: 8 * s,
      r1: 125 * s,
      colorInner: '#FFFFFF',
      colorMid: palette[0],
      colorOuter: palette[1],
      fullscreenWash: false,
      life: 0.55,
      alpha: 0.78,
    });
    fx.add({
      kind: 'ring',
      shape: 'circle',
      x: x,
      y: y,
      r0: 10 * s,
      r1: 148 * s,
      lw0: 5.5 * s,
      lw1: 0.8,
      color: palette[1],
      coreColor: '#FFFFFF',
      life: 0.75,
      alpha: 0.80,
    });
    fx.spawn(count || 26, function (i, total) {
      var a = (i / total) * TAU + rand(-0.14, 0.14);
      var spd = rand(110, 310) * s;
      return {
        shape: i % 3 === 0 ? 'ember' : i % 3 === 1 ? 'diamond' : 'crossStar',
        x: x,
        y: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 24 * s,
        size: rand(4.8, 9.8) * s,
        color: palette[i % palette.length],
        life: rand(0.95, 1.55),
        drag: 0.955,
        gravity: 96 * s,
        additive: true,
        rot: rand(0, TAU),
        vrot: rand(-6, 6),
        twinkle: 14,
      };
    });
  }

  /* ==================== 四幕式 MAX 至尊觉醒总编舞 (~4.6s) ==================== */
  function choreographMaxReveal(fx, cfg) {
    var s = fx.scale;
    var pal = cfg.palette;
    var c0 = pal[0];
    var c1 = pal[1];
    var c2 = pal[2];
    var c3 = pal[3] || '#FFFFFF';

    /* -------- Act 1 (0.00s – 0.65s): 宇宙星流向内坍缩 + 黑金钻石符文魔阵展开 -------- */
    fx.add({
      kind: 'magicCircle',
      x: fx.x,
      y: fx.y,
      r0: 26 * s,
      r1: 182 * s,
      palette: pal,
      life: 0.68,
      alpha: 0.96,
    });

    // 32 道螺旋坍缩宇宙星流（移动端自动降载）
    var streamCount = IS_MOBILE_TOUCH ? 20 : 34;
    for (var st = 0; st < streamCount; st++) {
      (function (idx) {
        var delay = (idx / streamCount) * 0.22;
        fx.at(delay, function () {
          fx.add({
            kind: 'cometArc',
            mode: 'inward',
            x: fx.x,
            y: fx.y,
            angle0: (idx / streamCount) * TAU + rand(-0.18, 0.18),
            spin: (idx % 2 === 0 ? 1 : -1) * rand(2.4, 3.6),
            rStart: rand(220, 380) * s,
            color: pal[idx % pal.length],
            width: rand(2.6, 5.2) * s,
            life: clamp(0.66 - delay, 0.36, 0.62),
            alpha: 0.92,
          });
        });
      })(st);
    }

    // 向内汇聚的细微星芒预热光点
    fx.spawn(22, function (i) {
      var a = rand(0, TAU);
      var r = rand(140, 260) * s;
      return {
        shape: i % 2 === 0 ? 'diamond' : 'spark4',
        x: fx.x + Math.cos(a) * r,
        y: fx.y + Math.sin(a) * r,
        vx: -Math.cos(a) * (r * 1.45),
        vy: -Math.sin(a) * (r * 1.45),
        size: rand(4, 8) * s,
        color: pal[i % pal.length],
        life: 0.58,
        drag: 0.99,
        gravity: 0,
        additive: true,
        rot: rand(0, TAU),
        vrot: rand(-7, 7),
        twinkle: 16,
      };
    });

    /* -------- Act 2 (0.65s – 1.55s): 维度碎钻炸裂 + 12 射线钻石星芒 + 专属 Mega Emblem -------- */
    fx.at(0.65, function () {
      fx.shake(9.5 * s, 0.38);

      // 维度裂变全屏钻石圣光
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 24 * s,
        r1: 420 * s,
        colorInner: '#FFFFFF',
        colorMid: c0,
        colorOuter: c1,
        fullscreenWash: fx.full,
        life: 1.12,
        alpha: 0.95,
      });

      // 12 射线钻石棱镜星芒
      fx.add({
        kind: 'starburst',
        x: fx.x,
        y: fx.y,
        count: 12,
        len0: 42 * s,
        len1: 495 * s,
        spread: 0.058,
        colors: pal,
        rot: 0,
        rotSpeed: 0.32,
        life: 1.55,
        alpha: 0.88,
      });

      // 反向细射线二次辉光
      fx.add({
        kind: 'starburst',
        x: fx.x,
        y: fx.y,
        count: 12,
        len0: 32 * s,
        len1: 380 * s,
        spread: 0.032,
        colors: [c3, c2, c1, c0],
        rot: Math.PI / 12,
        rotSpeed: -0.44,
        life: 1.35,
        alpha: 0.68,
      });

      // 三重棱镜冲击波环（钻石棱环 + 四色棱镜环）
      fx.add({
        kind: 'ring',
        shape: 'diamond',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 365 * s,
        lw0: 11 * s,
        lw1: 1.6,
        color: c0,
        rotSpeed: 0.55,
        life: 1.15,
        alpha: 0.96,
      });

      fx.add({
        kind: 'ring',
        shape: 'prism4',
        x: fx.x,
        y: fx.y,
        r0: 26 * s,
        r1: 430 * s,
        lw0: 11 * s,
        lw1: 1.8,
        colors: pal,
        bandGap: 10.5 * s,
        life: 1.32,
        alpha: 0.94,
      });

      // 卡牌专属巨型图腾几何体炸裂浮现（10 大主题完全不同！）
      fx.add({
        kind: 'megaEmblem',
        emblemType: cfg.emblemType,
        x: fx.x,
        y: fx.y,
        radius: 158 * s,
        palette: pal,
        life: 1.38,
        alpha: 0.94,
      });

      // 多面体碎钻向四周炸裂飞溅
      fx.spawn(48, function (i, total) {
        var a = (i / total) * TAU + rand(-0.15, 0.15);
        var spd = rand(180, 560) * s;
        return {
          shape: i % 3 === 0 ? 'shard' : i % 3 === 1 ? 'diamond' : 'crossStar',
          x: fx.x,
          y: fx.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 35 * s,
          size: rand(7.5, 16.5) * s,
          color: pal[i % pal.length],
          life: rand(1.15, 1.85),
          drag: 0.955,
          gravity: 115 * s,
          additive: true,
          rot: rand(0, TAU),
          vrot: rand(-9, 9),
          flipPhase: rand(0, TAU),
          flipSpeed: rand(7, 14),
          twinkle: 12,
        };
      });
    });

    // Act 2 中段余震回波环 (0.98s)
    fx.at(0.98, function () {
      fx.add({
        kind: 'ring',
        shape: 'circle',
        x: fx.x,
        y: fx.y,
        r0: 36 * s,
        r1: 350 * s,
        lw0: 8 * s,
        lw1: 1.2,
        color: c2,
        coreColor: '#FFFFFF',
        life: 1.10,
        alpha: 0.82,
      });
    });

    /* -------- Act 3 (1.55s – 3.20s): 黄金 MAX 皇冠降临 + 双反向全息绸带 + 双波烟花 + 彗星弧 -------- */
    fx.at(1.55, function () {
      // 黄金 MAX 皇冠自苍穹降临加冕光环
      fx.add({
        kind: 'crownDescent',
        x: fx.x,
        yStart: fx.y - 235 * s,
        yTarget: fx.y - 142 * s,
        scale: s,
        palette: pal,
        life: 2.15,
        alpha: 0.98,
      });

      // 双反向全息棱镜丝绸缎带环绕卡面
      fx.add({
        kind: 'silkRibbon',
        x: fx.x,
        y: fx.y,
        rx: 235 * s,
        ry: 162 * s,
        waveAmp: 20 * s,
        dir: 1,
        phase: -0.4,
        width: 7.5 * s,
        colors: [c0, c1, c2],
        life: 1.72,
        alpha: 0.90,
      });
      fx.add({
        kind: 'silkRibbon',
        x: fx.x,
        y: fx.y,
        rx: 215 * s,
        ry: 185 * s,
        waveAmp: 18 * s,
        dir: -1,
        phase: Math.PI - 0.4,
        width: 7.0 * s,
        colors: [c2, c3, c0],
        life: 1.72,
        alpha: 0.88,
      });

      // 4 道流光彗星弧掠过天空
      var comets = [
        { x0: -260, y0: -180, cx: -40, cy: -240, x1: 260, y1: -60, col: c0 },
        { x0: 260, y0: -170, cx: 40, cy: -230, x1: -260, y1: -50, col: c1 },
        { x0: -240, y0: 150, cx: 0, cy: 230, x1: 250, y1: -110, col: c2 },
        { x0: 240, y0: 140, cx: 0, cy: 220, x1: -250, y1: -100, col: c3 },
      ];
      for (var ci = 0; ci < comets.length; ci++) {
        (function (cm, idx) {
          fx.at(idx * 0.16, function () {
            fx.add({
              kind: 'cometArc',
              mode: 'bezier',
              x: fx.x,
              y: fx.y,
              x0: fx.x + cm.x0 * s,
              y0: fx.y + cm.y0 * s,
              cx: fx.x + cm.cx * s,
              cy: fx.y + cm.cy * s,
              x1: fx.x + cm.x1 * s,
              y1: fx.y + cm.y1 * s,
              color: cm.col,
              width: 4.5 * s,
              life: 1.05,
              alpha: 0.92,
            });
          });
        })(comets[ci], ci);
      }
    });

    // Act 3 第一波三点棱镜礼花 (1.72s)
    fx.at(1.72, function () {
      fx.shake(4.2 * s, 0.20);
      spawnPrismFirework(fx, fx.x - 165 * s, fx.y - 110 * s, pal, s * 0.92, 24);
      spawnPrismFirework(fx, fx.x + 165 * s, fx.y - 110 * s, [c1, c2, c0, c3], s * 0.92, 24);
      fx.at(0.18, function () {
        spawnPrismFirework(fx, fx.x, fx.y - 175 * s, [c0, c3, c1, c2], s, 28);
      });
    });

    // Act 3 第二波四方位至尊焰火齐鸣 (2.38s)
    fx.at(2.38, function () {
      fx.shake(3.8 * s, 0.22);
      spawnPrismFirework(fx, fx.x - 195 * s, fx.y + 45 * s, [c2, c0, c1, c3], s * 0.88, 22);
      spawnPrismFirework(fx, fx.x + 195 * s, fx.y + 45 * s, [c1, c3, c0, c2], s * 0.88, 22);
      fx.at(0.20, function () {
        spawnPrismFirework(fx, fx.x - 115 * s, fx.y - 155 * s, pal, s * 0.94, 24);
        spawnPrismFirework(fx, fx.x + 115 * s, fx.y - 155 * s, [c3, c0, c2, c1], s * 0.94, 24);
      });
    });

    /* -------- Act 4 (3.20s – 4.60s): 钻石星尘与十字星芒轻盈飘浮余韵纱幕 -------- */
    function spawnDiamondVeil(count, spreadR, minLife, maxLife) {
      fx.spawn(count, function (i) {
        var ang = rand(0, TAU);
        var rad = rand(24, spreadR) * s;
        var px = fx.x + Math.cos(ang) * rad;
        var py = fx.y + Math.sin(ang) * rad * 1.15 + rand(-10, 48) * s;
        var isBokeh = i % 5 === 0;
        return {
          shape: isBokeh ? 'bokeh' : i % 3 === 0 ? 'crossStar' : i % 3 === 1 ? 'diamond' : 'spark4',
          x: px,
          y: py,
          vx: rand(-24, 24) * s,
          vy: rand(-68, -22) * s,
          size: (isBokeh ? rand(10, 19) : rand(5.2, 11.5)) * s,
          color: pal[i % pal.length],
          life: rand(minLife, maxLife),
          drag: 0.986,
          gravity: -18 * s,
          swayAmp: rand(18, 36) * s,
          swayFreq: rand(1.8, 3.4),
          additive: true,
          alpha: isBokeh ? 0.68 : 0.95,
          rot: rand(0, TAU),
          vrot: rand(-2.2, 2.2),
          twinkle: rand(9, 15),
          grow: true,
        };
      });
    }

    fx.at(3.15, function () {
      spawnDiamondVeil(44, 265, 1.30, 1.65);
    });
    fx.at(3.68, function () {
      spawnDiamondVeil(34, 240, 0.90, 1.18);
    });
  }

  /* ==================== 三星/三卡螺旋融合升阶编舞 ==================== */
  function choreographAscension(fx, fromTier, toTier, cardId, opts) {
    var s = fx.scale;
    var targetTier = String(toTier || 'R').toUpperCase();
    var sourceTier = String(fromTier || 'N').toUpperCase();
    var fromPal = TIER_PALETTES[sourceTier] || TIER_PALETTES.N;
    var toPal =
      targetTier === 'MAX'
        ? resolveMaxCardConfig(cardId).palette
        : TIER_PALETTES[targetTier] || TIER_PALETTES.R;

    // Phase 1 (0.00s – 1.05s): 3 颗发光星卡能量球加速盘旋向中心融合
    var fuseDur = 1.05;
    for (var i = 0; i < 3; i++) {
      fx.add({
        kind: 'fusionOrb',
        x: fx.x,
        y: fx.y,
        angle0: (i / 3) * TAU - Math.PI / 2,
        rStart: 175 * s,
        size: 13.5 * s,
        color: i === 2 ? toPal[0] : fromPal[i % fromPal.length],
        life: fuseDur,
        alpha: 0.98,
      });
    }

    // 融合聚能魔法细环
    fx.add({
      kind: 'ring',
      shape: 'circle',
      x: fx.x,
      y: fx.y,
      r0: 175 * s,
      r1: 18 * s,
      lw0: 3.5 * s,
      lw1: 6 * s,
      color: toPal[0],
      coreColor: '#FFFFFF',
      life: fuseDur,
      alpha: 0.78,
    });

    // 盘旋过程中撒落能量星屑
    fx.spawn(24, function (idx) {
      var a = (idx / 24) * TAU;
      var r = rand(90, 190) * s;
      return {
        shape: idx % 2 === 0 ? 'spark4' : 'diamond',
        x: fx.x + Math.cos(a) * r,
        y: fx.y + Math.sin(a) * r,
        vx: -Math.cos(a) * r * 0.95,
        vy: -Math.sin(a) * r * 0.95,
        size: rand(4.2, 8.2) * s,
        color: toPal[idx % toPal.length],
        life: rand(0.65, 1.02),
        drag: 0.98,
        gravity: 0,
        additive: true,
        rot: rand(0, TAU),
        vrot: rand(-6, 6),
        twinkle: 14,
      };
    });

    // Phase 2 (1.05s): 融合爆裂！升 MAX 直接无缝点燃完整 4 幕 MAX 至尊觉醒
    fx.at(fuseDur, function () {
      if (targetTier === 'MAX') {
        fx.shake(8 * s, 0.30);
        fx.add({
          kind: 'flash',
          x: fx.x,
          y: fx.y,
          r0: 20 * s,
          r1: 280 * s,
          colorInner: '#FFFFFF',
          colorMid: toPal[0],
          colorOuter: toPal[1],
          fullscreenWash: false,
          life: 0.45,
          alpha: 0.92,
        });
        choreographMaxReveal(fx, resolveMaxCardConfig(cardId));
        return;
      }

      // R (蓝宝石) / SR (紫晶金) / SSR (耀阳圣金) 升阶冲破 (~1.35s，总计 ~2.4s)
      var isSSR = targetTier === 'SSR';
      var isSR = targetTier === 'SR';
      var rayCount = isSSR ? 14 : isSR ? 10 : 6;
      var burstCount = isSSR ? 52 : isSR ? 38 : 26;

      fx.shake((isSSR ? 7.5 : isSR ? 5.5 : 3.8) * s, 0.28);

      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 18 * s,
        r1: (isSSR ? 340 : isSR ? 280 : 220) * s,
        colorInner: '#FFFFFF',
        colorMid: toPal[0],
        colorOuter: toPal[1],
        fullscreenWash: isSSR,
        life: 0.85,
        alpha: 0.92,
      });

      fx.add({
        kind: 'starburst',
        x: fx.x,
        y: fx.y,
        count: rayCount,
        len0: 32 * s,
        len1: (isSSR ? 390 : isSR ? 320 : 250) * s,
        spread: 0.06,
        colors: toPal,
        rotSpeed: 0.42,
        life: 1.15,
        alpha: 0.82,
      });

      fx.add({
        kind: 'ring',
        shape: isSSR ? 'prism4' : 'circle',
        x: fx.x,
        y: fx.y,
        r0: 18 * s,
        r1: (isSSR ? 340 : isSR ? 285 : 230) * s,
        lw0: (isSSR ? 10 : 8) * s,
        lw1: 1.2,
        color: toPal[0],
        coreColor: '#FFFFFF',
        colors: toPal,
        bandGap: 8 * s,
        life: 0.95,
        alpha: 0.94,
      });

      fx.at(0.16, function () {
        fx.add({
          kind: 'ring',
          shape: isSR || isSSR ? 'diamond' : 'circle',
          x: fx.x,
          y: fx.y,
          r0: 22 * s,
          r1: (isSSR ? 290 : 240) * s,
          lw0: 6.5 * s,
          lw1: 1,
          color: toPal[1],
          coreColor: '#FFFFFF',
          rotSpeed: 0.45,
          life: 0.85,
          alpha: 0.84,
        });
      });

      // 升腾庆典星火喷泉
      fx.spawn(burstCount, function (i, total) {
        var a = (i / total) * TAU + rand(-0.2, 0.2);
        var spd = rand(120, isSSR ? 420 : 320) * s;
        return {
          shape: i % 3 === 0 ? 'star5' : i % 3 === 1 ? 'diamond' : 'spark4',
          x: fx.x,
          y: fx.y,
          vx: Math.cos(a) * spd * 0.85,
          vy: Math.sin(a) * spd - 95 * s,
          size: rand(5.5, isSSR ? 12.5 : 10.5) * s,
          color: toPal[i % toPal.length],
          life: rand(0.95, 1.38),
          drag: 0.955,
          gravity: -45 * s,
          swayAmp: rand(12, 24) * s,
          swayFreq: rand(2.4, 3.8),
          additive: true,
          rot: rand(0, TAU),
          vrot: rand(-6, 6),
          twinkle: 13,
        };
      });
    });
  }

  /* ==================== 减弱动态无障碍优雅降级 ==================== */
  function runReducedMotionAura(fx, palette) {
    var s = fx.scale;
    fx.add({
      kind: 'flash',
      x: fx.x,
      y: fx.y,
      r0: 48 * s,
      r1: 220 * s,
      colorInner: '#FFFFFF',
      colorMid: palette[0] || '#FDE047',
      colorOuter: palette[1] || '#F472B6',
      fullscreenWash: false,
      life: 0.58,
      alpha: 0.56,
    });
    fx.add({
      kind: 'ring',
      shape: 'diamond',
      x: fx.x,
      y: fx.y,
      r0: 80 * s,
      r1: 185 * s,
      lw0: 5 * s,
      lw1: 1.5,
      color: palette[0] || '#FDE047',
      life: 0.58,
      alpha: 0.65,
    });
  }

  /* ==================== 全局单实例与公开 API ==================== */
  var overlayEngine = createMaxEngine(null);
  var customEngines = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  var explodingTimers = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

  function resolveEngine(opts) {
    if (opts && opts.canvas && customEngines) {
      var eng = customEngines.get(opts.canvas);
      if (!eng) {
        eng = createMaxEngine(opts.canvas);
        customEngines.set(opts.canvas, eng);
      }
      return eng;
    }
    return overlayEngine;
  }

  function triggerMaxReveal(cardId, cx, cy, opts) {
    var o = opts || {};
    var eng = resolveEngine(o);
    if (o.clearExisting) eng.clear();
    var fx = eng.makeContext(cx, cy, o);
    if (!fx) return false;

    var cfg = resolveMaxCardConfig(cardId);
    if (prefersReducedMotion()) {
      runReducedMotionAura(fx, cfg.palette);
      fx.start();
      return true;
    }

    choreographMaxReveal(fx, cfg);
    fx.start();
    return true;
  }

  function triggerAscensionFx(fromTier, toTier, cx, cy, cardId, opts) {
    var o = opts || {};
    var eng = resolveEngine(o);
    if (o.clearExisting) eng.clear();
    var fx = eng.makeContext(cx, cy, o);
    if (!fx) return false;

    var targetTier = String(toTier || 'R').toUpperCase();
    var pal =
      targetTier === 'MAX'
        ? resolveMaxCardConfig(cardId).palette
        : TIER_PALETTES[targetTier] || TIER_PALETTES.R;

    if (prefersReducedMotion()) {
      runReducedMotionAura(fx, pal);
      fx.start();
      return true;
    }

    choreographAscension(fx, fromTier, targetTier, cardId, o);
    fx.start();
    return true;
  }

  function burstOnElement(el, cardId, opts) {
    var cx = null;
    var cy = null;
    if (el && typeof el.getBoundingClientRect === 'function') {
      var rect = el.getBoundingClientRect();
      if (rect.width > 0 || rect.height > 0) {
        cx = rect.left + rect.width * 0.5;
        cy = rect.top + rect.height * 0.5;
      }
      if (el.classList) {
        if (explodingTimers) {
          var prev = explodingTimers.get(el);
          if (prev) clearTimeout(prev);
        }
        el.classList.remove('max-exploding');
        void el.offsetWidth;
        el.classList.add('max-exploding');
        var timer = setTimeout(function () {
          el.classList.remove('max-exploding');
        }, MAX_EXPLODE_CLASS_MS);
        if (explodingTimers) explodingTimers.set(el, timer);
      }
    }
    return triggerMaxReveal(cardId, cx, cy, opts);
  }

  function clear() {
    overlayEngine.clear();
  }

  global.LabMaxFx = {
    triggerMaxReveal: triggerMaxReveal,
    triggerAscensionFx: triggerAscensionFx,
    burstOnElement: burstOnElement,
    clear: clear,
  };
})(typeof window !== 'undefined' ? window : globalThis);
