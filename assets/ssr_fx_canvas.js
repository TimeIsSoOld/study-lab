/**
 * 星光思维实验室 · SSR 专属独立爆炸特效引擎 (Canvas 2D · 60fps · 三幕式史诗剧场 · 零依赖)
 * 覆盖全部 26 张 SSR 卡牌的完全独立定制三幕爆炸编舞 (~3.8s~4.4s) + R/SR 分级绽放特效
 *
 * 暴露全局 API: window.LabSSRFx
 *  - triggerReveal(cardId, cx, cy, opts)
 *  - burstOnElement(el, cardId, opts)
 *  - triggerRarityBurst(rarity, cx, cy, opts)
 *  - clear()
 *  - hasCustomFx(id)
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;
  const IS_MOBILE_TOUCH = (() => {
    if (typeof window === 'undefined') return false;
    const ua = (typeof navigator !== 'undefined' && navigator && navigator.userAgent) || '';
    const maxTouch = (typeof navigator !== 'undefined' && navigator && navigator.maxTouchPoints) || 0;
    return (
      /iPad|iPhone|iPod|Android/i.test(ua) ||
      (/Macintosh/i.test(ua) && maxTouch > 1) ||
      Boolean(window.matchMedia && window.matchMedia('(any-pointer: coarse)').matches)
    );
  })();
  const MAX_ENTITIES = IS_MOBILE_TOUCH ? 280 : 560;
  const EXPLODE_CLASS_MS = 3800;

  /* ==================== 数学与颜色工具 ==================== */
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
  function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function hexToRgb(hex) {
    if (!hex || typeof hex !== 'string') return [255, 255, 255];
    let h = hex.replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const num = parseInt(h, 16);
    if (Number.isNaN(num)) return [255, 255, 255];
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function rgba(hex, alpha) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${clamp(alpha, 0, 1).toFixed(3)})`;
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

  /* ==================== 64x64 离屏粒子 Sprite LRU 缓存（替代每帧高频渐变分配） ==================== */
  const SPRITE_SIZE = 64;
  const SPRITE_CACHE_MAX = 64;
  const spriteCache = new Map();

  function getCachedSprite(key, painter) {
    if (spriteCache.has(key)) {
      const hit = spriteCache.get(key);
      spriteCache.delete(key);
      spriteCache.set(key, hit);
      return hit;
    }
    if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
    const off = document.createElement('canvas');
    off.width = SPRITE_SIZE;
    off.height = SPRITE_SIZE;
    const octx = off.getContext && off.getContext('2d');
    if (!octx) return null;
    painter(octx, SPRITE_SIZE);
    if (spriteCache.size >= SPRITE_CACHE_MAX) {
      const oldestKey = spriteCache.keys().next().value;
      const oldestCanvas = spriteCache.get(oldestKey);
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
    const col = color || '#ffffff';
    return getCachedSprite(`bokeh:${col}`, (octx, size) => {
      const half = size * 0.5;
      const r = half - 2;
      const g = octx.createRadialGradient(half, half, 0, half, half, r);
      g.addColorStop(0, rgba('#ffffff', 0.85));
      g.addColorStop(0.42, rgba(col, 0.55));
      g.addColorStop(1, rgba(col, 0));
      octx.fillStyle = g;
      octx.beginPath();
      octx.arc(half, half, r, 0, TAU);
      octx.fill();
    });
  }

  function getBubbleSprite(color, rimColor) {
    const c = color || '#38bdf8';
    const rc = rimColor || '#f472b6';
    return getCachedSprite(`bubble:${c}:${rc}`, (octx, size) => {
      const half = size * 0.5;
      const r = half - 4;
      const g = octx.createRadialGradient(half - r * 0.3, half - r * 0.3, r * 0.1, half, half, r);
      g.addColorStop(0, 'rgba(255,255,255,0.55)');
      g.addColorStop(0.55, rgba(c, 0.16));
      g.addColorStop(0.84, rgba(rc, 0.52));
      g.addColorStop(1, rgba('#fde047', 0.82));
      octx.fillStyle = g;
      octx.beginPath();
      octx.arc(half, half, r, 0, TAU);
      octx.fill();

      octx.strokeStyle = 'rgba(255,255,255,0.85)';
      octx.lineWidth = Math.max(1.5, r * 0.11);
      octx.stroke();

      octx.fillStyle = 'rgba(255,255,255,0.92)';
      octx.beginPath();
      octx.ellipse(half - r * 0.34, half - r * 0.34, r * 0.24, r * 0.12, -0.75, 0, TAU);
      octx.fill();
    });
  }

  function getEmberSprite(color) {
    const col = color || '#fde047';
    return getCachedSprite(`ember:${col}`, (octx, size) => {
      const half = size * 0.5;
      const g = octx.createLinearGradient(4, half, size - 6, half);
      g.addColorStop(0, rgba(col, 0));
      g.addColorStop(0.65, rgba(col, 0.9));
      g.addColorStop(1, '#ffffff');
      octx.strokeStyle = g;
      octx.lineWidth = 10;
      octx.lineCap = 'round';
      octx.beginPath();
      octx.moveTo(8, half);
      octx.lineTo(size - 8, half);
      octx.stroke();

      const tg = octx.createRadialGradient(size - 8, half, 0, size - 8, half, 12);
      tg.addColorStop(0, 'rgba(255,255,255,0.95)');
      tg.addColorStop(0.45, rgba(col, 0.52));
      tg.addColorStop(1, rgba(col, 0));
      octx.fillStyle = tg;
      octx.beginPath();
      octx.arc(size - 8, half, 12, 0, TAU);
      octx.fill();
    });
  }

  function getGlowSprite(inner, mid, outer) {
    const cIn = inner || '#ffffff';
    const cMid = mid || '#38bdf8';
    const cOut = outer || cMid;
    return getCachedSprite(`glow:${cIn}:${cMid}:${cOut}`, (octx, size) => {
      const half = size * 0.5;
      const r = half - 2;
      const g = octx.createRadialGradient(half, half, 0, half, half, r);
      g.addColorStop(0, rgba(cIn, 0.98));
      g.addColorStop(0.38, rgba(cMid, 0.62));
      g.addColorStop(1, rgba(cOut, 0));
      octx.fillStyle = g;
      octx.beginPath();
      octx.arc(half, half, r, 0, TAU);
      octx.fill();
    });
  }

  /* ==================== 路径绘制工具 ==================== */
  function traceStar(ctx, points, outerR, innerR) {
    ctx.beginPath();
    const step = Math.PI / points;
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = i * step - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function tracePolygon(ctx, sides, r) {
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * TAU - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function traceHeart(ctx, size) {
    const s = size / 16;
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const t = (i / 36) * TAU;
      const x = 16 * Math.pow(Math.sin(t), 3) * s;
      const y =
        -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        ) * s;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function traceSpark4(ctx, r, pinch) {
    const p = pinch || 0.24;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * p * 0.6, -r * p * 0.6, r, 0);
    ctx.quadraticCurveTo(r * p * 0.6, r * p * 0.6, 0, r);
    ctx.quadraticCurveTo(-r * p * 0.6, r * p * 0.6, -r, 0);
    ctx.quadraticCurveTo(-r * p * 0.6, -r * p * 0.6, 0, -r);
    ctx.closePath();
  }

  function traceDiamond(ctx, r, ratio) {
    const w = r * (ratio || 0.62);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-w, 0);
    ctx.closePath();
  }

  function traceShield(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.05);
    ctx.lineTo(r * 0.86, -r * 0.62);
    ctx.lineTo(r * 0.72, r * 0.25);
    ctx.quadraticCurveTo(r * 0.45, r * 0.82, 0, r * 1.12);
    ctx.quadraticCurveTo(-r * 0.45, r * 0.82, -r * 0.72, r * 0.25);
    ctx.lineTo(-r * 0.86, -r * 0.62);
    ctx.closePath();
  }

  function drawSnowflakeBranch(ctx, len, depth) {
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -len);
    if (depth <= 0) return;
    const b1 = len * 0.36;
    const b2 = len * 0.64;
    const b3 = len * 0.84;
    const w1 = len * 0.28;
    const w2 = len * 0.24;
    const w3 = len * 0.14;
    ctx.moveTo(0, -b1);
    ctx.lineTo(-w1, -b1 - w1 * 0.78);
    ctx.moveTo(0, -b1);
    ctx.lineTo(w1, -b1 - w1 * 0.78);
    ctx.moveTo(0, -b2);
    ctx.lineTo(-w2, -b2 - w2 * 0.82);
    ctx.moveTo(0, -b2);
    ctx.lineTo(w2, -b2 - w2 * 0.82);
    if (depth >= 2) {
      ctx.moveTo(0, -b3);
      ctx.lineTo(-w3, -b3 - w3 * 0.8);
      ctx.moveTo(0, -b3);
      ctx.lineTo(w3, -b3 - w3 * 0.8);
      // Secondary twigs on main mid-barbs
      ctx.moveTo(-w1 * 0.55, -b1 - w1 * 0.42);
      ctx.lineTo(-w1 * 0.92, -b1 - w1 * 0.26);
      ctx.moveTo(w1 * 0.55, -b1 - w1 * 0.42);
      ctx.lineTo(w1 * 0.92, -b1 - w1 * 0.26);
    }
  }

  function buildLightningPoints(x1, y1, x2, y2, jag, segments) {
    const pts = [{ x: x1, y: y1 }];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;
    const count = segments || 10;
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const env = Math.sin(t * Math.PI);
      const offset = (Math.random() - 0.5) * 2 * jag * env;
      pts.push({
        x: x1 + dx * t + nx * offset,
        y: y1 + dy * t + ny * offset
      });
    }
    pts.push({ x: x2, y: y2 });
    return pts;
  }

  /* ==================== 渲染原语实现 ==================== */

  function drawFlash(ctx, e, p, vw, vh) {
    const alpha =
      p < 0.14 ? p / 0.14 : Math.pow(1 - (p - 0.14) / 0.86, e.fadePow || 1.8);
    if (alpha <= 0.004) return;
    ctx.save();
    ctx.globalCompositeOperation = e.additive !== false ? 'lighter' : 'source-over';
    ctx.globalAlpha = clamp(alpha * (e.alpha || 1), 0, 1);

    if (e.fullscreenWash) {
      const g = ctx.createRadialGradient(
        e.x,
        e.y,
        0,
        e.x,
        e.y,
        Math.max(vw, vh) * 0.92
      );
      g.addColorStop(0, rgba(e.colorInner || '#ffffff', 0.85));
      g.addColorStop(0.35, rgba(e.colorMid || '#fde68a', 0.42));
      g.addColorStop(1, rgba(e.colorOuter || e.colorMid || '#000000', 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, vw, vh);
    }

    const r = lerp(e.r0 || 12, e.r1 || 260, easeOutExpo(p));
    if (r > 1) {
      if (!e.eclipseCore) {
        const sp = getGlowSprite(e.colorInner || '#ffffff', e.colorMid || '#38bdf8', e.colorOuter || e.colorMid || '#38bdf8');
        if (sp) {
          const d = r * 2 * (SPRITE_SIZE / (SPRITE_SIZE - 4));
          ctx.drawImage(sp, e.x - d * 0.5, e.y - d * 0.5, d, d);
          ctx.restore();
          return;
        }
      }
      const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
      if (e.eclipseCore) {
        // 宇宙公主日食光冕效果
        grad.addColorStop(0, rgba('#1e1b4b', 0.92 * (1 - p * 0.6)));
        grad.addColorStop(0.24, rgba('#fef08a', 0.98));
        grad.addColorStop(0.38, rgba('#ffffff', 0.96));
        grad.addColorStop(0.58, rgba(e.colorMid || '#f59e0b', 0.56));
        grad.addColorStop(1, rgba(e.colorOuter || '#f59e0b', 0));
      } else {
        grad.addColorStop(0, rgba(e.colorInner || '#ffffff', 0.98));
        grad.addColorStop(0.38, rgba(e.colorMid || '#38bdf8', 0.62));
        grad.addColorStop(1, rgba(e.colorOuter || e.colorMid || '#38bdf8', 0));
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(e.x, e.y, r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRing(ctx, e, p) {
    const ease = easeOutExpo(p);
    const fade = p < 0.08 ? p / 0.08 : Math.pow(1 - (p - 0.08) / 0.92, e.fadePow || 1.45);
    if (fade <= 0.005) return;

    const r = lerp(e.r0 || 14, e.r1 || 280, ease);
    const lw = Math.max(0.8, lerp(e.lw0 || 10, e.lw1 || 1.2, p));
    const rot = (e.rot || 0) + (e.rotSpeed || 0) * e.age;

    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(rot);
    ctx.globalCompositeOperation = e.additive !== false ? 'lighter' : 'source-over';
    ctx.globalAlpha = clamp(fade * (e.alpha || 0.95), 0, 1);

    const shape = e.shape || 'circle';

    if (shape === 'rainbow6' || shape === 'rainbow7') {
      const bands =
        shape === 'rainbow6'
          ? ['#ff2d55', '#ff9500', '#ffea00', '#22c55e', '#00c8ff', '#a855f7']
          : ['#ff3b7f', '#ff8c42', '#ffe047', '#34d399', '#38bdf8', '#818cf8', '#e879f9'];
      const bandGap = (e.bandGap || 10) * (0.4 + ease * 0.85);
      for (let i = 0; i < bands.length; i++) {
        const br = Math.max(4, r - i * bandGap);
        ctx.strokeStyle = rgba(bands[i], 0.52);
        ctx.lineWidth = lw * 2.1;
        ctx.beginPath();
        ctx.arc(0, 0, br, 0, TAU);
        ctx.stroke();

        ctx.strokeStyle = bands[i];
        ctx.lineWidth = Math.max(1.4, lw * 0.82);
        ctx.beginPath();
        ctx.arc(0, 0, br, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (shape === 'snowflake') {
      // 艾莎巨型六瓣分形冰晶雪花
      const arms = 6;
      const grow = easeOutQuart(clamp(p * 1.6, 0, 1));
      const curR = r * grow;
      ctx.lineCap = 'round';
      for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass === 0 ? rgba(e.color || '#38bdf8', 0.45) : '#e0f2fe';
        ctx.lineWidth = pass === 0 ? lw * 2.6 : Math.max(1.4, lw * 0.72);
        ctx.beginPath();
        for (let i = 0; i < arms; i++) {
          ctx.save();
          ctx.rotate((i / arms) * TAU);
          drawSnowflakeBranch(ctx, curR, 2);
          ctx.restore();
        }
        ctx.stroke();
      }
      // 内六边形晶体核
      tracePolygon(ctx, 6, curR * 0.24);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.5, lw * 0.7);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (shape === 'crown') {
      // 乐美公主皇冠轮廓绽放
      const w = r * 1.15;
      const h = r * 0.68;
      ctx.translate(0, -r * 0.25);
      ctx.beginPath();
      ctx.moveTo(-w * 0.72, h * 0.45);
      ctx.lineTo(-w * 0.92, -h * 0.32);
      ctx.lineTo(-w * 0.42, h * 0.02);
      ctx.lineTo(0, -h * 0.78);
      ctx.lineTo(w * 0.42, h * 0.02);
      ctx.lineTo(w * 0.92, -h * 0.32);
      ctx.lineTo(w * 0.72, h * 0.45);
      ctx.closePath();

      ctx.strokeStyle = rgba(e.color || '#f43f8e', 0.48);
      ctx.lineWidth = lw * 2.8;
      ctx.stroke();
      ctx.strokeStyle = e.coreColor || '#fde68a';
      ctx.lineWidth = Math.max(1.8, lw * 0.85);
      ctx.stroke();

      // 皇冠三枚尖顶宝石
      const tips = [
        [-w * 0.92, -h * 0.42, r * 0.075],
        [0, -h * 0.9, r * 0.11],
        [w * 0.92, -h * 0.42, r * 0.075]
      ];
      for (let i = 0; i < tips.length; i++) {
        ctx.save();
        ctx.translate(tips[i][0], tips[i][1]);
        traceDiamond(ctx, tips[i][2], 0.72);
        ctx.fillStyle = i === 1 ? '#ffffff' : '#fbcfe8';
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (shape === 'radar') {
      // 阿奇战术钴蓝雷达扫描 + 锁定准星
      const sweepAngle = e.age * 7.2;
      // 扇形扫描束
      const sector = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      sector.addColorStop(0, rgba('#38bdf8', 0.08));
      sector.addColorStop(0.7, rgba('#2563eb', 0.46));
      sector.addColorStop(1, rgba('#60a5fa', 0.72));
      ctx.fillStyle = sector;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, sweepAngle - 0.85, sweepAngle);
      ctx.closePath();
      ctx.fill();

      // 同心刻度圆环
      ctx.strokeStyle = rgba('#38bdf8', 0.82);
      ctx.lineWidth = Math.max(1.2, lw * 0.42);
      [0.36, 0.68, 1.0].forEach((k) => {
        ctx.beginPath();
        ctx.arc(0, 0, r * k, 0, TAU);
        ctx.stroke();
      });

      // 十字锁定准星 + 四角括号
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-r * 1.08, 0);
      ctx.lineTo(-r * 0.25, 0);
      ctx.moveTo(r * 0.25, 0);
      ctx.lineTo(r * 1.08, 0);
      ctx.moveTo(0, -r * 1.08);
      ctx.lineTo(0, -r * 0.25);
      ctx.moveTo(0, r * 0.25);
      ctx.lineTo(0, r * 1.08);
      ctx.stroke();

      // 扫描尖端亮线
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sweepAngle) * r, Math.sin(sweepAngle) * r);
      ctx.stroke();

      ctx.restore();
      return;
    }

    if (shape === 'grid') {
      // 蓝图/霓虹网格脉冲（正正萌可 / 朱迪警官）
      const half = r * 1.15;
      const step = Math.max(22, r * 0.28);
      ctx.strokeStyle = rgba(e.color || '#3b82f6', 0.55);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let x = -half; x <= half; x += step) {
        ctx.moveTo(x, -half);
        ctx.lineTo(x, half);
      }
      for (let y = -half; y <= half; y += step) {
        ctx.moveTo(-half, y);
        ctx.lineTo(half, y);
      }
      ctx.stroke();
      // 外接光框
      ctx.strokeStyle = e.coreColor || '#93c5fd';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(-half, -half, half * 2, half * 2);
      ctx.restore();
      return;
    }

    if (shape === 'rune') {
      // 紫悦奥术魔法阵符文环
      ctx.strokeStyle = rgba(e.color || '#a855f7', 0.65);
      ctx.lineWidth = lw * 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.stroke();

      ctx.strokeStyle = '#f5d0fe';
      ctx.lineWidth = Math.max(1.4, lw * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.arc(0, 0, r * 0.84, 0, TAU);
      ctx.stroke();

      // 符文刻度与内接六芒星
      const ticks = 18;
      ctx.beginPath();
      for (let i = 0; i < ticks; i++) {
        const a = (i / ticks) * TAU;
        ctx.moveTo(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.stroke();

      // 双叠正反三角构成六芒星
      for (let t = 0; t < 2; t++) {
        ctx.save();
        ctx.rotate((t * Math.PI) / 3);
        tracePolygon(ctx, 3, r * 0.84);
        ctx.strokeStyle = t === 0 ? '#e879f9' : '#c084fc';
        ctx.lineWidth = Math.max(1.5, lw * 0.55);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (shape === 'chevron') {
      // 莱德队长三色高速脉冲 V 形箭头波
      const cols = e.colors || ['#ef4444', '#facc15', '#3b82f6'];
      for (let i = 0; i < cols.length; i++) {
        const cr = Math.max(8, r - i * 18);
        ctx.strokeStyle = rgba(cols[i], 0.52);
        ctx.lineWidth = lw * 2.2;
        ctx.beginPath();
        ctx.moveTo(-cr * 0.88, cr * 0.35);
        ctx.lineTo(0, -cr * 0.72);
        ctx.lineTo(cr * 0.88, cr * 0.35);
        ctx.stroke();

        ctx.strokeStyle = cols[i];
        ctx.lineWidth = Math.max(2, lw * 0.78);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (shape === 'speedlines') {
      // 帕恰狗爆发速度线
      const count = e.count || 32;
      const cols = e.colors || ['#22c55e', '#facc15', '#86efac'];
      ctx.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TAU + (e.seed || 0) + ((i * 7) % 5) * 0.03;
        const inner = r * (0.28 + ((i * 13) % 7) * 0.05);
        const outer = r * (0.95 + ((i * 17) % 5) * 0.14);
        ctx.strokeStyle = cols[i % cols.length];
        ctx.lineWidth = Math.max(1.5, lw * (0.45 + ((i * 3) % 4) * 0.22));
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (shape === 'cloud') {
      // 玉桂狗蓬松云朵冲击环
      const puffs = 14;
      ctx.beginPath();
      for (let i = 0; i < puffs; i++) {
        const a = (i / puffs) * TAU;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        const pr = Math.max(8, r * 0.24);
        ctx.moveTo(px + pr, py);
        ctx.arc(px, py, pr, 0, TAU);
      }
      ctx.strokeStyle = rgba(e.color || '#bae6fd', 0.48);
      ctx.lineWidth = lw * 2.2;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.6, lw * 0.65);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (shape === 'puddle') {
      // 小猪佩奇金粉水坑波纹
      const segs = 48;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * TAU;
        const wobble = 1 + Math.sin(a * 7 + e.age * 8) * 0.065;
        const x = Math.cos(a) * r * wobble;
        const y = Math.sin(a) * r * wobble * 0.72;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = rgba(e.color || '#fb7185', 0.55);
      ctx.lineWidth = lw * 2.3;
      ctx.stroke();
      ctx.strokeStyle = e.coreColor || '#fde047';
      ctx.lineWidth = Math.max(1.5, lw * 0.75);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (shape === 'seismic') {
      // 乔治恐龙震地冲击波
      ctx.strokeStyle = rgba(e.color || '#f59e0b', 0.55);
      ctx.lineWidth = lw * 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.stroke();

      ctx.strokeStyle = e.coreColor || '#38bdf8';
      ctx.lineWidth = Math.max(1.8, lw * 0.8);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.stroke();

      // 震动径向裂纹刻度
      const cracks = 16;
      ctx.beginPath();
      for (let i = 0; i < cracks; i++) {
        const a = (i / cracks) * TAU + (e.seed || 0);
        const len = r * (0.14 + ((i * 11) % 5) * 0.03);
        ctx.moveTo(Math.cos(a) * (r - len * 0.4), Math.sin(a) * (r - len * 0.4));
        ctx.lineTo(Math.cos(a) * (r + len), Math.sin(a) * (r + len));
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    // 常规多边形/星形/心形/锯齿冰裂/标准圆环
    if (shape === 'heart') {
      traceHeart(ctx, r);
    } else if (shape === 'hex') {
      tracePolygon(ctx, 6, r);
    } else if (shape === 'star5') {
      traceStar(ctx, 5, r, r * 0.44);
    } else if (shape === 'star6') {
      traceStar(ctx, 6, r, r * 0.46);
    } else if (shape === 'jagged') {
      const verts = e.verts || 18;
      ctx.beginPath();
      for (let i = 0; i < verts; i++) {
        const a = (i / verts) * TAU;
        const j = 0.78 + Math.sin(i * 4.7 + (e.seed || 1)) * 0.24;
        const x = Math.cos(a) * r * j;
        const y = Math.sin(a) * r * j;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
    }

    // 双层发光描边（无 shadowBlur 开销）
    ctx.strokeStyle = rgba(e.color || '#ffffff', 0.46);
    ctx.lineWidth = lw * 2.5;
    ctx.stroke();

    ctx.strokeStyle = e.coreColor || '#ffffff';
    ctx.lineWidth = Math.max(1.2, lw * 0.78);
    ctx.stroke();

    ctx.restore();
  }

  function drawBeam(ctx, e, p) {
    const fade =
      p < 0.12 ? p / 0.12 : Math.pow(1 - (p - 0.12) / 0.88, e.fadePow || 1.4);
    if (fade <= 0.005) return;

    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(fade * (e.alpha || 0.75), 0, 1);

    const count = e.count || 12;
    const len = lerp(e.len0 || 40, e.len1 || 360, easeOutQuart(p));
    const spread = e.spread || 0.085;
    let baseAngle = (e.rot || 0) + (e.rotSpeed || 0.6) * e.age;
    if (e.sweepAmp) {
      baseAngle += Math.sin(e.age * (e.sweepFreq || 5.5)) * e.sweepAmp;
    }

    for (let i = 0; i < count; i++) {
      const a = baseAngle + (i / count) * TAU;
      const col = Array.isArray(e.colors)
        ? e.colors[i % e.colors.length]
        : e.color || '#fde68a';
      const rayLen = e.varyLen ? len * (0.72 + ((i * 7) % 5) * 0.1) : len;

      ctx.save();
      ctx.rotate(a);
      const grad = ctx.createLinearGradient(0, 0, rayLen, 0);
      grad.addColorStop(0, rgba('#ffffff', 0.92));
      grad.addColorStop(0.28, rgba(col, 0.72));
      grad.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(rayLen, -Math.tan(spread) * rayLen);
      ctx.lineTo(rayLen, Math.tan(spread) * rayLen);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawLightning(ctx, e, p) {
    const fade = 1 - Math.pow(p, 1.5);
    if (fade <= 0.01) return;

    // 轻微闪烁重抖动，呈现真实电弧噼啪感
    if (e.age - (e.lastJitter || 0) > 0.045) {
      e.pts = buildLightningPoints(e.x1, e.y1, e.x2, e.y2, e.jag || 26, e.segments || 10);
      e.lastJitter = e.age;
    }
    const pts = e.pts;
    if (!pts || pts.length < 2) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(fade * (e.alpha || 0.95), 0, 1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const tracePath = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    };

    tracePath();
    ctx.strokeStyle = rgba(e.color || '#38bdf8', 0.48);
    ctx.lineWidth = (e.width || 3.4) * 3.2;
    ctx.stroke();

    tracePath();
    ctx.strokeStyle = e.color || '#38bdf8';
    ctx.lineWidth = (e.width || 3.4) * 1.4;
    ctx.stroke();

    tracePath();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.1, (e.width || 3.4) * 0.55);
    ctx.stroke();

    ctx.restore();
  }

  function drawRibbon(ctx, e, p) {
    const fade = p < 0.12 ? p / 0.12 : Math.pow(1 - (p - 0.12) / 0.88, 1.35);
    if (fade <= 0.005) return;

    ctx.save();
    ctx.globalCompositeOperation = e.additive !== false ? 'lighter' : 'source-over';
    ctx.globalAlpha = clamp(fade * (e.alpha || 0.85), 0, 1);
    ctx.lineCap = 'round';

    const mode = e.mode || 'aurora';

    if (mode === 'aurora') {
      // 极光波浪丝带（艾莎 / 珠珠）
      const span = e.span || 480;
      const steps = 28;
      const progress = easeOutCubic(clamp(p * 1.5, 0, 1));
      const drawSteps = Math.max(2, Math.floor(steps * progress));
      ctx.beginPath();
      for (let i = 0; i <= drawSteps; i++) {
        const t = i / steps;
        const x = e.x + (t - 0.5) * span;
        const y =
          e.y +
          (e.yOffset || 0) +
          Math.sin(t * Math.PI * (e.waves || 2.4) + e.phase + e.age * 3.5) *
            (e.amp || 44) -
          p * (e.rise || 26);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = rgba(e.color || '#2dd4bf', 0.36);
      ctx.lineWidth = (e.width || 22) * 2.1;
      ctx.stroke();
      ctx.strokeStyle = e.coreColor || '#a7f3d0';
      ctx.lineWidth = (e.width || 22) * 0.45;
      ctx.stroke();
    } else if (mode === 'helix') {
      // 灰姑娘双螺旋仙尘丝带向上盘旋
      const height = e.height || 340;
      const radius = e.radius || 86;
      const head = clamp(p * 1.45, 0, 1);
      const tail = clamp(head - 0.58, 0, 1);
      const segs = 32;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const t = lerp(tail, head, i / segs);
        const angle = t * Math.PI * 5.2 + (e.phase || 0);
        const rNow = radius * (1 - t * 0.32) * (0.45 + p * 0.75);
        const x = e.x + Math.cos(angle) * rNow;
        const y = e.y + height * 0.42 - t * height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = rgba(e.color || '#93c5fd', 0.45);
      ctx.lineWidth = (e.width || 8) * 2.2;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.5, (e.width || 8) * 0.5);
      ctx.stroke();
    } else if (mode === 'comet') {
      // 双子星双彗星向内盘旋尾迹
      const head = clamp(p, 0, 1);
      const tail = clamp(head - 0.36, 0, 1);
      const segs = 22;
      let hx = e.x;
      let hy = e.y;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const t = lerp(tail, head, i / segs);
        const ang = (e.phase || 0) + t * Math.PI * 3.8;
        const rad = lerp(e.rStart || 220, 6, easeInOutQuad(t));
        const x = e.x + Math.cos(ang) * rad;
        const y = e.y + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        if (i === segs) {
          hx = x;
          hy = y;
        }
      }
      ctx.strokeStyle = rgba(e.color || '#f472b6', 0.52);
      ctx.lineWidth = (e.width || 9) * 2;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(2, (e.width || 9) * 0.55);
      ctx.stroke();

      // 彗星头部光核
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hx, hy, (e.width || 9) * 0.9, 0, TAU);
      ctx.fill();
    } else if (mode === 'rainbowArc') {
      // 小猪佩奇七色彩虹穹顶丝带
      const bands = ['#ff3b7f', '#ff922b', '#ffe047', '#40c057', '#38bdf8', '#748ffc', '#da77f2'];
      const startA = Math.PI * 1.06;
      const endA = lerp(startA, Math.PI * 1.94, easeOutCubic(clamp(p * 1.65, 0, 1)));
      const baseR = e.radius || 220;
      const gap = e.bandGap || 8.5;
      for (let i = 0; i < bands.length; i++) {
        ctx.strokeStyle = bands[i];
        ctx.lineWidth = gap * 0.92;
        ctx.beginPath();
        ctx.arc(e.x, e.y + baseR * 0.25, baseR - i * gap, startA, endA);
        ctx.stroke();
      }
    } else if (mode === 'meteor') {
      // 乔治宇宙流星斜划天际
      const t = easeOutCubic(p);
      const tailT = clamp(t - 0.28, 0, 1);
      const x1 = lerp(e.x0, e.x1, tailT);
      const y1 = lerp(e.y0, e.y1, tailT);
      const x2 = lerp(e.x0, e.x1, t);
      const y2 = lerp(e.y0, e.y1, t);
      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, rgba(e.color || '#f59e0b', 0));
      grad.addColorStop(0.65, rgba(e.color || '#f59e0b', 0.85));
      grad.addColorStop(1, '#ffffff');
      ctx.strokeStyle = grad;
      ctx.lineWidth = e.width || 6.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x2, y2, (e.width || 6.5) * 0.85, 0, TAU);
      ctx.fill();
    } else if (mode === 'speedStreak' || mode === 'vortexRibbon') {
      // 高速弧形光带（朱迪 / 云宝 / 乐美 / 爱心萌可 / 安娜）
      const head = clamp(p * 1.4, 0, 1);
      const tail = clamp(head - 0.45, 0, 1);
      const segs = 20;
      const dir = e.dir || 1;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const t = lerp(tail, head, i / segs);
        const ang = (e.phase || 0) + t * (e.arcSpan || 2.8) * dir;
        const rad = lerp(e.r0 || 40, e.r1 || 290, easeOutCubic(t));
        const x = e.x + Math.cos(ang) * rad;
        const y = e.y + Math.sin(ang) * rad * (e.squashY || 1);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = rgba(e.color || '#38bdf8', 0.48);
      ctx.lineWidth = (e.width || 6) * 2.2;
      ctx.stroke();
      ctx.strokeStyle = e.coreColor || '#ffffff';
      ctx.lineWidth = Math.max(1.4, (e.width || 6) * 0.6);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawParticle(ctx, pt, p) {
    const fadeIn = p < 0.08 ? p / 0.08 : 1;
    const rawFadeOut = p > 0.56 ? 1 - (p - 0.56) / 0.44 : 1;
    const fadeOut = rawFadeOut * rawFadeOut * (3 - 2 * rawFadeOut);
    let alpha = fadeIn * fadeOut * (pt.alpha || 1);
    if (pt.twinkle) {
      alpha *= 0.62 + 0.38 * Math.sin(pt.age * pt.twinkle + pt.seed);
    }
    if (alpha <= 0.006) return;

    const s = pt.size * (pt.grow ? lerp(0.55, 1.18, easeOutCubic(p)) : 1 - p * 0.18);
    if (s <= 0.5) return;

    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.globalCompositeOperation = pt.additive ? 'lighter' : 'source-over';
    ctx.globalAlpha = clamp(alpha, 0, 1);

    const shape = pt.shape || 'spark4';

    if (shape === 'ember') {
      const ang = Math.atan2(pt.vy, pt.vx);
      const speed = Math.hypot(pt.vx, pt.vy);
      const tailLen = clamp(speed * 0.045, s * 1.4, s * 6.5);
      ctx.rotate(ang);
      const sp = getEmberSprite(pt.color);
      if (sp) {
        const drawW = tailLen + s * 1.2;
        const drawH = Math.max(4, s * 2.1);
        ctx.drawImage(sp, -tailLen - s * 0.25, -drawH * 0.5, drawW, drawH);
      } else {
        const g = ctx.createLinearGradient(-tailLen, 0, s, 0);
        g.addColorStop(0, rgba(pt.color, 0));
        g.addColorStop(0.65, rgba(pt.color, 0.9));
        g.addColorStop(1, '#ffffff');
        ctx.strokeStyle = g;
        ctx.lineWidth = Math.max(1.5, s * 0.62);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-tailLen, 0);
        ctx.lineTo(s * 0.5, 0);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (shape === 'droplet') {
      const ang = Math.atan2(pt.vy, pt.vx);
      ctx.rotate(ang);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.moveTo(s * 1.25, 0);
      ctx.quadraticCurveTo(0, s * 0.72, -s * 1.1, 0);
      ctx.quadraticCurveTo(0, -s * 0.72, s * 1.25, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.arc(s * 0.2, -s * 0.14, s * 0.22, 0, TAU);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (shape === 'bubble') {
      // 虹彩肥皂泡（64x64 离屏 Sprite 缓存加速）
      const sp = getBubbleSprite(pt.color, pt.rimColor);
      if (sp) {
        const d = s * 2 * (SPRITE_SIZE / (SPRITE_SIZE - 8));
        ctx.drawImage(sp, -d * 0.5, -d * 0.5, d, d);
      } else {
        const g = ctx.createRadialGradient(-s * 0.3, -s * 0.3, s * 0.1, 0, 0, s);
        g.addColorStop(0, 'rgba(255,255,255,0.55)');
        g.addColorStop(0.55, rgba(pt.color || '#38bdf8', 0.16));
        g.addColorStop(0.84, rgba(pt.rimColor || '#f472b6', 0.52));
        g.addColorStop(1, rgba('#fde047', 0.82));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, s, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = Math.max(1, s * 0.11);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.ellipse(-s * 0.34, -s * 0.34, s * 0.24, s * 0.12, -0.75, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (shape === 'bokeh' || shape === 'glow') {
      const sp = shape === 'glow'
        ? getGlowSprite('#ffffff', pt.color, pt.color)
        : getBokehSprite(pt.color);
      if (sp) {
        const d = s * 2 * (SPRITE_SIZE / (SPRITE_SIZE - 4));
        ctx.drawImage(sp, -d * 0.5, -d * 0.5, d, d);
      } else {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s);
        g.addColorStop(0, rgba('#ffffff', 0.85));
        g.addColorStop(0.42, rgba(pt.color, 0.55));
        g.addColorStop(1, rgba(pt.color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, s, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    ctx.rotate(pt.rot);
    if (pt.flipSpeed) {
      // 3D 翻滚金属质感
      const f = Math.cos(pt.flipPhase + pt.age * pt.flipSpeed);
      ctx.scale(1, Math.max(0.16, Math.abs(f)));
    }

    if (shape === 'spark4') {
      traceSpark4(ctx, s, 0.22);
      ctx.fillStyle = pt.color;
      ctx.fill();
      traceSpark4(ctx, s * 0.54, 0.24);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    } else if (shape === 'star5') {
      traceStar(ctx, 5, s, s * 0.44);
      ctx.fillStyle = pt.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = Math.max(0.8, s * 0.12);
      ctx.stroke();
    } else if (shape === 'shield') {
      traceShield(ctx, s);
      const sg = ctx.createLinearGradient(-s, -s, s, s);
      sg.addColorStop(0, '#fef08a');
      sg.addColorStop(0.5, pt.color || '#f59e0b');
      sg.addColorStop(1, '#b45309');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, s * 0.13);
      ctx.stroke();
      // 盾牌中心小星
      traceStar(ctx, 5, s * 0.36, s * 0.16);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    } else if (shape === 'heart') {
      traceHeart(ctx, s);
      ctx.fillStyle = pt.color;
      ctx.fill();
      // 宝石切面反光
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.28, -s * 0.26, s * 0.22, s * 0.13, -0.5, 0, TAU);
      ctx.fill();
    } else if (shape === 'diamond') {
      traceDiamond(ctx, s, 0.64);
      ctx.fillStyle = pt.color;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.64, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      ctx.fill();
    } else if (shape === 'snowflake6') {
      ctx.strokeStyle = pt.color || '#e0f2fe';
      ctx.lineWidth = Math.max(1.2, s * 0.14);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i / 6) * TAU);
        drawSnowflakeBranch(ctx, s, 1);
        ctx.restore();
      }
      ctx.stroke();
    } else if (shape === 'petal') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.72, -s * 0.45, s * 0.65, s * 0.55, 0, s);
      ctx.bezierCurveTo(-s * 0.65, s * 0.55, -s * 0.72, -s * 0.45, 0, -s);
      ctx.closePath();
      ctx.fill();
    } else if (shape === 'leaf') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.15);
      ctx.quadraticCurveTo(s * 0.88, -s * 0.2, 0, s * 1.05);
      ctx.quadraticCurveTo(-s * 0.88, -s * 0.2, 0, -s * 1.15);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.42)';
      ctx.lineWidth = Math.max(0.8, s * 0.1);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.85);
      ctx.lineTo(0, s * 0.92);
      ctx.stroke();
    } else if (shape === 'feather') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.35);
      ctx.bezierCurveTo(s * 0.52, -s * 0.65, s * 0.42, s * 0.65, 0, s * 1.15);
      ctx.bezierCurveTo(-s * 0.42, s * 0.65, -s * 0.52, -s * 0.65, 0, -s * 1.35);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = Math.max(0.9, s * 0.11);
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.25);
      ctx.lineTo(0, s * 1.3);
      ctx.stroke();
    } else if (shape === 'clover') {
      ctx.fillStyle = pt.color;
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2);
        ctx.beginPath();
        ctx.arc(0, -s * 0.48, s * 0.44, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = Math.max(1.2, s * 0.16);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.25);
      ctx.quadraticCurveTo(s * 0.18, s * 0.85, s * 0.45, s * 1.1);
      ctx.stroke();
    } else if (shape === 'crescent') {
      ctx.fillStyle = pt.color || '#fde047';
      ctx.beginPath();
      ctx.arc(0, 0, s, 0.25 * Math.PI, 1.75 * Math.PI, false);
      ctx.quadraticCurveTo(-s * 0.22, 0, Math.cos(0.25 * Math.PI) * s, Math.sin(0.25 * Math.PI) * s);
      ctx.closePath();
      ctx.fill();
    } else if (shape === 'chevron') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = Math.max(2.2, s * 0.36);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 0.78, s * 0.4);
      ctx.lineTo(0, -s * 0.55);
      ctx.lineTo(s * 0.78, s * 0.4);
      ctx.stroke();
    } else {
      // 'confetti' 3D 金属礼花片
      ctx.fillStyle = pt.color;
      ctx.fillRect(-s * 0.75, -s * 0.36, s * 1.5, s * 0.72);
    }

    ctx.restore();
  }

  /* ==================== 核心 VFX 引擎运行器 ==================== */
  function createEngine(customCanvas) {
    let canvas = customCanvas || null;
    let ctx = null;
    let vw = 0;
    let vh = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTs = 0;
    let shakePower = 0;
    let shakeTime = 0;
    let listenersBound = false;
    const isOverlay = !customCanvas;
    const entities = [];
    const scheduled = [];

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

    function ensureCanvas() {
      if (typeof document === 'undefined') return false;
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.className = 'lab-ssr-fx-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText =
          'position:fixed;inset:0;width:100%;height:100%;pointer-events:none !important;z-index:9999;display:none;';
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

    function resize() {
      if (!canvas) return;
      const rawDpr = Math.max(1, global.devicePixelRatio || 1);
      if (isOverlay) {
        vw = global.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 1024;
        vh = global.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 768;
      } else {
        const rect = canvas.getBoundingClientRect();
        vw = Math.max(1, rect.width || canvas.width || 600);
        vh = Math.max(1, rect.height || canvas.height || 600);
      }
      // 像素面积封顶 DPR：移动端 ≤ 1.25 / 1.2M px，桌面端 ≤ 1.5 / 2.5M px，严控显存 ≤ 10–12 MB
      const area = Math.max(1, vw * vh);
      dpr = IS_MOBILE_TOUCH
        ? Math.min(rawDpr, Math.sqrt(1200000 / area), 1.25)
        : Math.min(rawDpr, Math.sqrt(2500000 / area), 1.5);
      if (!Number.isFinite(dpr) || dpr <= 0) dpr = 1;
      const bw = Math.max(1, Math.round(vw * dpr));
      const bh = Math.max(1, Math.round(vh * dpr));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
    }

    function add(entity) {
      entity.age = 0;
      entity.life = entity.life || 1.0;
      if (entities.length >= MAX_ENTITIES) {
        // 优先淘汰已步入衰减尾期的普通粒子，绝不挤掉核心冲击波、光束、极光丝带与新生粒子
        let idx = entities.findIndex(
          (item) => item.kind === 'particle' && item.age / item.life > 0.55
        );
        if (idx < 0) {
          idx = entities.findIndex((item) => item.kind === 'particle');
        }
        entities.splice(idx >= 0 ? idx : 0, 1);
      }
      entities.push(entity);
    }

    function at(delaySec, fn) {
      if (!delaySec || delaySec <= 0) {
        fn();
      } else {
        scheduled.push({ wait: delaySec, fn });
      }
    }

    function shake(power, duration) {
      shakePower = Math.max(shakePower, power || 6);
      shakeTime = Math.max(shakeTime, duration || 0.28);
    }

    function spawnParticles(count, factory) {
      for (let i = 0; i < count; i++) {
        const pt = factory(i, count);
        if (pt) {
          pt.kind = 'particle';
          pt.seed = pt.seed !== undefined ? pt.seed : rand(0, TAU);
          pt.rot = pt.rot || 0;
          pt.vrot = pt.vrot || 0;
          pt.drag = pt.drag !== undefined ? pt.drag : 0.96;
          pt.gravity = pt.gravity !== undefined ? pt.gravity : 0;
          pt.swirl = pt.swirl || 0;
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
      const rawDt = lastTs ? (now - lastTs) / 1000 : 0.016;
      const dt = Number.isFinite(rawDt) && rawDt > 0 ? Math.min(Math.max(rawDt, 0.001), 0.05) : 0.016;
      lastTs = now;

      // 触发分拍延时编舞
      for (let i = scheduled.length - 1; i >= 0; i--) {
        scheduled[i].wait -= dt;
        if (scheduled[i].wait <= 0) {
          const fn = scheduled[i].fn;
          scheduled.splice(i, 1);
          try {
            fn();
          } catch (_) {
            /* ignore single beat error */
          }
        }
      }

      if (entities.length === 0 && scheduled.length === 0) {
        stopLoop();
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      // 微型画布震动（不触碰 DOM layout）
      let ox = 0;
      let oy = 0;
      if (shakeTime > 0) {
        shakeTime = Math.max(0, shakeTime - dt);
        const decay = shakePower * clamp(shakeTime / 0.25, 0, 1);
        ox = (Math.random() - 0.5) * 2 * decay;
        oy = (Math.random() - 0.5) * 2 * decay;
      }
      if (ox !== 0 || oy !== 0) {
        ctx.translate(ox, oy);
      }

      const dragStep = dt * 60;
      for (let i = entities.length - 1; i >= 0; i--) {
        const e = entities[i];
        e.age += dt;
        if (e.age >= e.life) {
          // 肥皂泡爆裂成小星芒
          if (e.kind === 'particle' && e.popToStars) {
            for (let k = 0; k < 3; k++) {
              const a = rand(0, TAU);
              const spd = rand(38, 105);
              add({
                kind: 'particle',
                shape: 'spark4',
                x: e.x,
                y: e.y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                size: rand(4, 7.5),
                color: pick(['#ffffff', '#bae6fd', '#fde047', '#f9a8d4']),
                life: rand(0.32, 0.52),
                drag: 0.92,
                gravity: 20,
                additive: true,
                rot: rand(0, TAU),
                vrot: rand(-4, 4)
              });
            }
          }
          entities.splice(i, 1);
          continue;
        }

        const p = e.age / e.life;

        if (e.kind === 'particle') {
          const factor = Math.pow(e.drag, dragStep);
          e.vx *= factor;
          e.vy *= factor;
          e.vy += e.gravity * dt;

          // 漩涡向心/切向角速度（用于花瓣/秋叶/仙尘旋涡）
          if (e.swirl && e.originX !== undefined) {
            const dx = e.x - e.originX;
            const dy = e.y - e.originY;
            e.vx += -dy * e.swirl * dt;
            e.vy += dx * e.swirl * dt;
          }
          if (e.swayAmp) {
            e.x += Math.sin(e.age * (e.swayFreq || 4.5) + e.seed) * e.swayAmp * dt;
          }

          e.x += e.vx * dt;
          e.y += e.vy * dt;
          e.rot += e.vrot * dt;

          drawParticle(ctx, e, p);
        } else if (e.kind === 'flash') {
          drawFlash(ctx, e, p, vw, vh);
        } else if (e.kind === 'ring') {
          drawRing(ctx, e, p);
        } else if (e.kind === 'beam') {
          drawBeam(ctx, e, p);
        } else if (e.kind === 'lightning') {
          drawLightning(ctx, e, p);
        } else if (e.kind === 'ribbon') {
          drawRibbon(ctx, e, p);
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
      const o = opts || {};
      const x = typeof cx === 'number' && !Number.isNaN(cx) ? cx : vw * 0.5;
      const y = typeof cy === 'number' && !Number.isNaN(cy) ? cy : vh * 0.5;
      const full = Boolean(o.fullscreen);
      const baseScale = clamp(Math.min(vw, vh) / 760, 0.62, 1.36);
      const scale = baseScale * (full ? 1.36 : 1.0) * (o.scale || 1.0);
      const intensity = clamp((o.intensity || 1.0) * (IS_MOBILE_TOUCH ? 0.62 : 1.0), 0.35, 1.5);
      return {
        x,
        y,
        vw,
        vh,
        full,
        scale,
        intensity,
        add,
        at,
        shake,
        spawn: (n, fn) => spawnParticles(Math.max(1, Math.round(n * intensity)), fn),
        start: startLoop
      };
    }

    return { makeContext, clear, ensureCanvas };
  }

  /* ==================== 26 张 SSR 独立爆炸编舞表 ==================== */
  const SSR_ACCENT_MAP = {
    lab_01: '#f59e0b',
    lab_05: '#38bdf8',
    tnp_01: '#ff4d94',
    tnp_02: '#f43f8e',
    tnp_06: '#2563eb',
    tnp_10: '#38bdf8',
    paw_01: '#2563eb',
    paw_07: '#14b8a6',
    paw_09: '#ef4444',
    dis_01: '#38bdf8',
    dis_02: '#ec4899',
    dis_04: '#3b82f6',
    dis_07: '#60a5fa',
    san_01: '#38bdf8',
    san_06: '#22c55e',
    san_07: '#93c5fd',
    mlp_01: '#a855f7',
    mlp_03: '#0ea5e9',
    mlp_08: '#f59e0b',
    pep_01: '#fb7185',
    pep_02: '#38bdf8',
    blu_01: '#38bdf8',
    blu_02: '#fb923c',
    swg_01: '#ef4444',
    swg_02: '#f472b6',
    ult_01: '#a855f7'
  };

  const SSR_EXPLOSIONS = {
    /* 1. 啦咘啦哆警长：双金色探照灯扫射 + 五角警徽冲击波 + 旋转金属金盾与琥珀火花喷泉 */
    lab_01(fx) {
      const s = fx.scale;
      fx.shake(7 * s, 0.25);
      // 双扫射探照灯光柱
      fx.add({
        kind: 'beam',
        x: fx.x,
        y: fx.y,
        count: 2,
        len0: 60 * s,
        len1: 490 * s,
        spread: 0.19,
        colors: ['#f59e0b', '#fde047'],
        rot: -Math.PI / 2,
        rotSpeed: 0.25,
        sweepAmp: 0.78,
        sweepFreq: 5.2,
        life: 1.35,
        alpha: 0.85
      });
      // 核心金焰闪光
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 310 * s,
        colorInner: '#ffffff',
        colorMid: '#f59e0b',
        colorOuter: '#1d4ed8',
        fullscreenWash: fx.full,
        life: 0.72
      });
      // 第一道五角警星冲击波
      fx.add({
        kind: 'ring',
        shape: 'star5',
        x: fx.x,
        y: fx.y,
        r0: 18 * s,
        r1: 330 * s,
        lw0: 13 * s,
        lw1: 1.6,
        color: '#f59e0b',
        coreColor: '#fef08a',
        rotSpeed: 0.55,
        life: 0.95
      });

      fx.at(0.1, () => {
        // 第二道警徽蓝金圆环
        fx.add({
          kind: 'ring',
          shape: 'star5',
          x: fx.x,
          y: fx.y,
          r0: 24 * s,
          r1: 260 * s,
          lw0: 9 * s,
          lw1: 1.2,
          color: '#2563eb',
          coreColor: '#93c5fd',
          rot: Math.PI / 5,
          rotSpeed: -0.45,
          life: 0.85
        });
        // 旋转金属金盾（18 枚）
        fx.spawn(18, (i, n) => {
          const a = (i / n) * TAU + rand(-0.14, 0.14);
          const spd = rand(180, 410) * s;
          return {
            shape: 'shield',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 45 * s,
            size: rand(10, 16) * s,
            color: pick(['#f59e0b', '#fbbf24', '#eab308']),
            life: rand(0.95, 1.45),
            drag: 0.955,
            gravity: 220 * s,
            rot: rand(0, TAU),
            vrot: rand(-5, 5),
            flipPhase: rand(0, TAU),
            flipSpeed: rand(6, 11)
          };
        });
        // 琥珀金色火花喷泉（68 颗）
        fx.spawn(68, () => {
          const a = rand(-Math.PI * 0.92, -Math.PI * 0.08) + rand(-0.5, 0.5);
          const spd = rand(210, 560) * s;
          return {
            shape: Math.random() < 0.65 ? 'ember' : 'spark4',
            x: fx.x + rand(-18, 18) * s,
            y: fx.y + rand(-12, 12) * s,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 80 * s,
            size: rand(4.5, 9.5) * s,
            color: pick(['#fef08a', '#f59e0b', '#fb923c', '#38bdf8']),
            life: rand(0.75, 1.3),
            drag: 0.96,
            gravity: 340 * s,
            additive: true,
            twinkle: 14
          };
        });
      });
    },

    /* 2. 奇奇小熊猫：海洋碧波水花冲击 + 42 枚虹彩肥皂泡飘升爆裂成星芒 + 金色船长星 */
    lab_05(fx) {
      const s = fx.scale;
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 18 * s,
        r1: 290 * s,
        colorInner: '#ffffff',
        colorMid: '#38bdf8',
        colorOuter: '#06b6d4',
        fullscreenWash: fx.full,
        life: 0.72
      });
      // 海洋水花双冲击波
      fx.add({
        kind: 'ring',
        shape: 'circle',
        x: fx.x,
        y: fx.y,
        r0: 16 * s,
        r1: 310 * s,
        lw0: 14 * s,
        lw1: 1.5,
        color: '#06b6d4',
        coreColor: '#cffafe',
        life: 0.88
      });
      // 水花飞溅液滴（28 滴）
      fx.spawn(28, (i, n) => {
        const a = (i / n) * TAU + rand(-0.15, 0.15);
        const spd = rand(180, 420) * s;
        return {
          shape: 'droplet',
          x: fx.x,
          y: fx.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 65 * s,
          size: rand(6, 11) * s,
          color: pick(['#38bdf8', '#22d3ee', '#bae6fd', '#67e8f9']),
          life: rand(0.65, 1.05),
          drag: 0.955,
          gravity: 340 * s
        };
      });

      fx.at(0.07, () => {
        // 42 枚虹彩肥皂泡飘浮并爆裂成小星芒
        fx.spawn(42, () => {
          const a = rand(0, TAU);
          const spd = rand(85, 310) * s;
          return {
            shape: 'bubble',
            x: fx.x + rand(-24, 24) * s,
            y: fx.y + rand(-24, 24) * s,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - rand(55, 130) * s,
            size: rand(9, 21) * s,
            color: pick(['#38bdf8', '#a5f3fc', '#67e8f9', '#818cf8']),
            rimColor: pick(['#f472b6', '#fde047', '#34d399', '#c084fc']),
            life: rand(0.85, 1.65),
            drag: 0.955,
            gravity: -65 * s,
            swayAmp: rand(18, 45) * s,
            swayFreq: rand(2.5, 5),
            popToStars: true
          };
        });
      });

      fx.at(0.16, () => {
        fx.add({
          kind: 'ring',
          shape: 'circle',
          x: fx.x,
          y: fx.y,
          r0: 22 * s,
          r1: 245 * s,
          lw0: 8 * s,
          lw1: 1,
          color: '#fde047',
          coreColor: '#ffffff',
          life: 0.8
        });
        // 金色船长星（24 颗）
        fx.spawn(24, () => {
          const a = rand(0, TAU);
          const spd = rand(140, 380) * s;
          return {
            shape: 'star5',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: rand(7.5, 13.5) * s,
            color: pick(['#facc15', '#fde047', '#fbbf24']),
            life: rand(0.85, 1.35),
            drag: 0.95,
            gravity: 110 * s,
            additive: true,
            rot: rand(0, TAU),
            vrot: rand(-5, 5),
            twinkle: 10
          };
        });
      });
    },

    /* 3. 爱心萌可：3 重错拍霓虹红宝石心形冲击波 + 50 颗切面红粉钻心 + 玫瑰花瓣闪耀旋涡 */
    tnp_01(fx) {
      const s = fx.scale;
      fx.shake(6 * s, 0.22);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 22 * s,
        r1: 320 * s,
        colorInner: '#ffffff',
        colorMid: '#ff4d94',
        colorOuter: '#be185d',
        fullscreenWash: fx.full,
        life: 0.78
      });

      // 3 重错拍心形冲击波
      [
        { delay: 0, r1: 260 * s, col: '#ff2d78', core: '#fbcfe8', lw: 12 * s },
        { delay: 0.11, r1: 340 * s, col: '#ff4d94', core: '#ffffff', lw: 10 * s },
        { delay: 0.23, r1: 420 * s, col: '#f472b6', core: '#fde68a', lw: 8 * s }
      ].forEach((h) => {
        fx.at(h.delay, () => {
          fx.add({
            kind: 'ring',
            shape: 'heart',
            x: fx.x,
            y: fx.y,
            r0: 18 * s,
            r1: h.r1,
            lw0: h.lw,
            lw1: 1.4,
            color: h.col,
            coreColor: h.core,
            life: 0.96
          });
        });
      });

      // 旋涡玫瑰光带
      for (let i = 0; i < 4; i++) {
        fx.add({
          kind: 'ribbon',
          mode: 'vortexRibbon',
          x: fx.x,
          y: fx.y,
          phase: (i / 4) * TAU,
          arcSpan: 3.2,
          r0: 24 * s,
          r1: 280 * s,
          color: i % 2 === 0 ? '#ff4d94' : '#f9a8d4',
          coreColor: '#ffffff',
          width: 6 * s,
          life: 1.05
        });
      }

      fx.at(0.08, () => {
        // 50 颗切面红粉钻心大爆发
        fx.spawn(50, () => {
          const a = rand(0, TAU);
          const spd = rand(140, 440) * s;
          return {
            shape: 'heart',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 30 * s,
            size: rand(7.5, 16) * s,
            color: pick(['#ff2d78', '#ff4d94', '#f472b6', '#fda4af', '#fb7185']),
            life: rand(0.95, 1.55),
            drag: 0.955,
            gravity: 130 * s,
            rot: rand(-0.6, 0.6),
            vrot: rand(-3.2, 3.2),
            twinkle: 10
          };
        });
        // 旋涡玫瑰花瓣与粉钻星尘（32 片）
        fx.spawn(32, () => {
          const a = rand(0, TAU);
          const spd = rand(120, 320) * s;
          return {
            shape: Math.random() < 0.65 ? 'petal' : 'spark4',
            x: fx.x,
            y: fx.y,
            originX: fx.x,
            originY: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: rand(6.5, 12) * s,
            color: pick(['#fbcfe8', '#f472b6', '#ff4d94', '#fef08a']),
            life: rand(1.05, 1.6),
            drag: 0.96,
            swirl: 2.2,
            additive: Math.random() < 0.45,
            rot: rand(0, TAU),
            vrot: rand(-5, 5)
          };
        });
      });
    },

    /* 4. 乐美公主：18 束旋转玫瑰金皇家旭日光芒 + 发光皇冠轮廓绽放 + 倾泻洋红香槟宝石彩带 */
    tnp_02(fx) {
      const s = fx.scale;
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 330 * s,
        colorInner: '#ffffff',
        colorMid: '#f43f8e',
        colorOuter: '#fbbf24',
        fullscreenWash: fx.full,
        life: 0.85
      });
      // 18 束旋转玫瑰金皇家旭日
      fx.add({
        kind: 'beam',
        x: fx.x,
        y: fx.y,
        count: 18,
        len0: 45 * s,
        len1: 420 * s,
        spread: 0.068,
        colors: ['#f43f8e', '#fde68a', '#f9a8d4', '#fbbf24'],
        rotSpeed: 0.42,
        varyLen: true,
        life: 1.4,
        alpha: 0.78
      });
      // 发光皇冠轮廓绽放
      fx.at(0.07, () => {
        fx.add({
          kind: 'ring',
          shape: 'crown',
          x: fx.x,
          y: fx.y,
          r0: 28 * s,
          r1: 245 * s,
          lw0: 10 * s,
          lw1: 2,
          color: '#f43f8e',
          coreColor: '#fef08a',
          life: 1.2
        });
        fx.add({
          kind: 'ring',
          shape: 'circle',
          x: fx.x,
          y: fx.y,
          r0: 20 * s,
          r1: 320 * s,
          lw0: 9 * s,
          lw1: 1.2,
          color: '#fbbf24',
          coreColor: '#ffffff',
          life: 0.92
        });
      });

      // 倾泻洋红香槟宝石彩带
      for (let i = 0; i < 6; i++) {
        fx.add({
          kind: 'ribbon',
          mode: 'vortexRibbon',
          x: fx.x,
          y: fx.y,
          phase: (i / 6) * TAU,
          arcSpan: 2.3,
          dir: i % 2 === 0 ? 1 : -1,
          r0: 35 * s,
          r1: 320 * s,
          color: i % 2 === 0 ? '#f43f8e' : '#fde68a',
          coreColor: '#fff1f2',
          width: 6.5 * s,
          life: 1.15
        });
      }

      fx.at(0.14, () => {
        fx.spawn(72, () => {
          const a = rand(0, TAU);
          const spd = rand(140, 440) * s;
          return {
            shape: pick(['diamond', 'confetti', 'spark4', 'diamond']),
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 65 * s,
            size: rand(6.5, 13) * s,
            color: pick(['#f43f8e', '#fde68a', '#fbbf24', '#f9a8d4', '#ffffff']),
            life: rand(0.95, 1.55),
            drag: 0.955,
            gravity: 210 * s,
            additive: Math.random() < 0.48,
            rot: rand(0, TAU),
            vrot: rand(-6, 6),
            flipPhase: rand(0, TAU),
            flipSpeed: rand(7, 13)
          };
        });
      });
    },

    /* 5. 正正萌可：同心神圣几何六边形棱镜环 + 旋转钴蓝蓝图网格 + 电光蓝宝石激光束与菱形星芒 */
    tnp_06(fx) {
      const s = fx.scale;
      fx.shake(5 * s, 0.2);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 18 * s,
        r1: 280 * s,
        colorInner: '#ffffff',
        colorMid: '#2563eb',
        colorOuter: '#38bdf8',
        fullscreenWash: fx.full,
        life: 0.65
      });
      // 旋转钴蓝蓝图网格
      fx.add({
        kind: 'ring',
        shape: 'grid',
        x: fx.x,
        y: fx.y,
        r0: 45 * s,
        r1: 245 * s,
        color: '#2563eb',
        coreColor: '#60a5fa',
        rot: Math.PI / 12,
        rotSpeed: 0.26,
        life: 1.05
      });
      // 3 重同心旋转六边形棱镜冲击波
      [0, 0.09, 0.19].forEach((d, idx) => {
        fx.at(d, () => {
          fx.add({
            kind: 'ring',
            shape: 'hex',
            x: fx.x,
            y: fx.y,
            r0: 20 * s,
            r1: (250 + idx * 80) * s,
            lw0: (11 - idx * 2) * s,
            lw1: 1.4,
            color: idx === 1 ? '#38bdf8' : '#2563eb',
            coreColor: '#e0f2fe',
            rot: (idx * Math.PI) / 6,
            rotSpeed: idx % 2 === 0 ? 0.65 : -0.65,
            life: 0.95
          });
        });
      });
      // 锐利蓝宝石激光射线（12 道）
      fx.at(0.06, () => {
        fx.add({
          kind: 'beam',
          x: fx.x,
          y: fx.y,
          count: 12,
          len0: 40 * s,
          len1: 430 * s,
          spread: 0.022,
          colors: ['#38bdf8', '#60a5fa', '#ffffff'],
          rotSpeed: -0.35,
          life: 0.85,
          alpha: 0.9
        });
      });
      // 沿 6 轴精准迸发的蓝宝石菱形星芒（64 颗）
      fx.at(0.12, () => {
        fx.spawn(64, (i) => {
          const axis = ((i % 6) / 6) * TAU;
          const a = axis + rand(-0.22, 0.22);
          const spd = rand(150, 480) * s;
          return {
            shape: i % 2 === 0 ? 'diamond' : 'spark4',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: rand(6, 12.5) * s,
            color: pick(['#38bdf8', '#60a5fa', '#2563eb', '#e0f2fe', '#ffffff']),
            life: rand(0.75, 1.3),
            drag: 0.945,
            additive: true,
            rot: a,
            vrot: rand(-4, 4),
            twinkle: 14
          };
        });
      });
    },

    /* 6. 幸福萌可：7 色同心彩虹光晕 + 飘升棱镜天使羽毛与散景光球 + 7 色菱形礼花超新星 */
    tnp_10(fx) {
      const s = fx.scale;
      fx.shake(6 * s, 0.22);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 25 * s,
        r1: 350 * s,
        colorInner: '#ffffff',
        colorMid: '#38bdf8',
        colorOuter: '#f472b6',
        fullscreenWash: fx.full,
        life: 0.85
      });
      // 7 色同心彩虹光晕扩张
      fx.add({
        kind: 'ring',
        shape: 'rainbow7',
        x: fx.x,
        y: fx.y,
        r0: 24 * s,
        r1: 370 * s,
        lw0: 9 * s,
        lw1: 2,
        bandGap: 10.5 * s,
        life: 1.15
      });

      const rainbow = ['#ff3b7f', '#ff922b', '#ffe047', '#34d399', '#38bdf8', '#818cf8', '#e879f9'];

      fx.at(0.08, () => {
        // 飘升棱镜天使羽毛（20 支）
        fx.spawn(20, () => {
          const a = rand(0, TAU);
          const spd = rand(80, 260) * s;
          return {
            shape: 'feather',
            x: fx.x + rand(-30, 30) * s,
            y: fx.y + rand(-20, 20) * s,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 95 * s,
            size: rand(10, 18) * s,
            color: pick(['#ffffff', '#e0f2fe', '#fbcfe8', '#fef08a', '#ddd6fe']),
            life: rand(1.15, 1.75),
            drag: 0.96,
            gravity: -40 * s,
            swayAmp: rand(26, 55) * s,
            swayFreq: rand(2.5, 4.5),
            additive: true,
            rot: rand(-0.6, 0.6),
            vrot: rand(-1.8, 1.8)
          };
        });
        // 梦幻光斑散景球（20 颗）
        fx.spawn(20, () => {
          const a = rand(0, TAU);
          const spd = rand(60, 220) * s;
          return {
            shape: 'bokeh',
            x: fx.x + rand(-40, 40) * s,
            y: fx.y + rand(-40, 40) * s,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 35 * s,
            size: rand(12, 26) * s,
            color: pick(rainbow),
            life: rand(1.0, 1.55),
            drag: 0.97,
            additive: true,
            alpha: 0.72
          };
        });
      });

      // 7 色菱形礼花超新星（64 颗）
      fx.at(0.16, () => {
        fx.spawn(64, (i) => {
          const a = rand(0, TAU);
          const spd = rand(180, 500) * s;
          return {
            shape: i % 2 === 0 ? 'diamond' : 'confetti',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 50 * s,
            size: rand(6.5, 13) * s,
            color: rainbow[i % rainbow.length],
            life: rand(0.95, 1.5),
            drag: 0.95,
            gravity: 210 * s,
            rot: rand(0, TAU),
            vrot: rand(-8, 8),
            flipPhase: rand(0, TAU),
            flipSpeed: rand(8, 14)
          };
        });
      });
    },

    /* 7. 阿奇：旋转钴蓝战术雷达扫描与锁定准星 + 红蓝交替警灯锥光 + 高速电光青火花 */
    paw_01(fx) {
      const s = fx.scale;
      fx.shake(6.5 * s, 0.24);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 16 * s,
        r1: 270 * s,
        colorInner: '#ffffff',
        colorMid: '#2563eb',
        colorOuter: '#ef4444',
        fullscreenWash: fx.full,
        life: 0.6
      });
      // 战术钴蓝雷达扫描环
      fx.add({
        kind: 'ring',
        shape: 'radar',
        x: fx.x,
        y: fx.y,
        r0: 36 * s,
        r1: 255 * s,
        lw0: 6 * s,
        lw1: 2,
        life: 1.35,
        alpha: 0.95
      });
      // 红蓝交替旋转警灯耀斑
      fx.add({
        kind: 'beam',
        x: fx.x,
        y: fx.y,
        count: 4,
        len0: 55 * s,
        len1: 440 * s,
        spread: 0.24,
        colors: ['#ef4444', '#2563eb', '#ef4444', '#38bdf8'],
        rotSpeed: 5.4,
        life: 1.25,
        alpha: 0.8
      });

      fx.at(0.1, () => {
        // 战术电弧（4 道）
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * TAU + rand(-0.3, 0.3);
          const dist = rand(180, 290) * s;
          fx.add({
            kind: 'lightning',
            x1: fx.x,
            y1: fx.y,
            x2: fx.x + Math.cos(a) * dist,
            y2: fx.y + Math.sin(a) * dist,
            color: i % 2 === 0 ? '#38bdf8' : '#60a5fa',
            jag: 24 * s,
            width: 3 * s,
            life: 0.45
          });
        }
        // 高速电光青/钴蓝火花（70 颗）
        fx.spawn(70, () => {
          const a = rand(0, TAU);
          const spd = rand(260, 620) * s;
          return {
            shape: Math.random() < 0.72 ? 'ember' : 'spark4',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: rand(4.5, 9) * s,
            color: pick(['#38bdf8', '#60a5fa', '#2563eb', '#ef4444', '#fde047']),
            life: rand(0.65, 1.15),
            drag: 0.945,
            gravity: 110 * s,
            additive: true
          };
        });
      });
    },

    /* 8. 珠珠：锯齿碎冰多边形爆裂 + 薄荷青极地极光丝带 + 45 枚翻滚六瓣冰晶雪片 */
    paw_07(fx) {
      const s = fx.scale;
      fx.shake(7 * s, 0.24);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 18 * s,
        r1: 310 * s,
        colorInner: '#ffffff',
        colorMid: '#14b8a6',
        colorOuter: '#0ea5e9',
        fullscreenWash: fx.full,
        life: 0.7
      });
      // 双层锯齿碎冰多边形爆裂
      fx.add({
        kind: 'ring',
        shape: 'jagged',
        x: fx.x,
        y: fx.y,
        r0: 22 * s,
        r1: 310 * s,
        lw0: 12 * s,
        lw1: 1.4,
        verts: 18,
        seed: 2.3,
        color: '#14b8a6',
        coreColor: '#ccfbf1',
        rotSpeed: 0.35,
        life: 0.92
      });
      fx.at(0.08, () => {
        fx.add({
          kind: 'ring',
          shape: 'jagged',
          x: fx.x,
          y: fx.y,
          r0: 26 * s,
          r1: 240 * s,
          lw0: 9 * s,
          lw1: 1.2,
          verts: 14,
          seed: 5.1,
          color: '#38bdf8',
          coreColor: '#ffffff',
          rotSpeed: -0.45,
          life: 0.85
        });
        // 薄荷青极地极光丝带（3 条）
        [-52, 0, 52].forEach((yo, idx) => {
          fx.add({
            kind: 'ribbon',
            mode: 'aurora',
            x: fx.x,
            y: fx.y,
            yOffset: yo * s,
            span: 520 * s,
            amp: (32 + idx * 10) * s,
            waves: 2.3,
            phase: idx * 1.4,
            color: idx === 1 ? '#2dd4bf' : '#38bdf8',
            coreColor: '#ecfeff',
            width: 18 * s,
            life: 1.35
          });
        });
        // 45 枚翻滚六瓣冰晶雪片
        fx.spawn(45, () => {
          const a = rand(0, TAU);
          const spd = rand(140, 440) * s;
          return {
            shape: 'snowflake6',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 35 * s,
            size: rand(7.5, 15.5) * s,
            color: pick(['#ffffff', '#ccfbf1', '#5eead4', '#bae6fd']),
            life: rand(0.95, 1.55),
            drag: 0.95,
            gravity: 95 * s,
            additive: true,
            rot: rand(0, TAU),
            vrot: rand(-4.5, 4.5),
            flipPhase: rand(0, TAU),
            flipSpeed: rand(4, 9)
          };
        });
        // 冰刃碎钻（26 颗）
        fx.spawn(26, () => {
          const a = rand(0, TAU);
          const spd = rand(220, 520) * s;
          return {
            shape: 'diamond',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: rand(5, 10) * s,
            color: pick(['#99f6e4', '#14b8a6', '#e0f2fe']),
            life: rand(0.65, 1.1),
            drag: 0.94,
            additive: true,
            rot: a + Math.PI / 2
          };
        });
      });
    },

    /* 9. 莱德队长：红/金/钴蓝三色高速 V 形发射波 + 12 道定向救援推进光束 + 铬银金属星片 */
    paw_09(fx) {
      const s = fx.scale;
      fx.shake(8 * s, 0.28);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 310 * s,
        colorInner: '#ffffff',
        colorMid: '#ef4444',
        colorOuter: '#2563eb',
        fullscreenWash: fx.full,
        life: 0.68
      });
      // 三拍高速红/金/钴蓝 V 形推进波
      [0, 0.09, 0.19].forEach((d, idx) => {
        fx.at(d, () => {
          fx.add({
            kind: 'ring',
            shape: 'chevron',
            x: fx.x,
            y: fx.y + (40 - idx * 35) * s,
            r0: 28 * s,
            r1: (250 + idx * 60) * s,
            lw0: 11 * s,
            lw1: 2,
            colors: ['#ef4444', '#facc15', '#3b82f6'],
            life: 0.85
          });
        });
      });
      // 12 道定向救援推进光束
      fx.at(0.05, () => {
        fx.add({
          kind: 'beam',
          x: fx.x,
          y: fx.y,
          count: 12,
          len0: 50 * s,
          len1: 440 * s,
          spread: 0.055,
          colors: ['#ef4444', '#facc15', '#3b82f6'],
          rotSpeed: 0.55,
          life: 1.05,
          alpha: 0.85
        });
      });
      // 铬银金属星片 + 推进 V 形粒子 + 尾焰火花（76 颗）
      fx.at(0.11, () => {
        fx.spawn(76, (i) => {
          const a = rand(0, TAU);
          const spd = rand(210, 560) * s;
          const sh = i % 3 === 0 ? 'star5' : i % 3 === 1 ? 'chevron' : 'ember';
          return {
            shape: sh,
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 40 * s,
            size: rand(6, 13) * s,
            color:
              sh === 'star5'
                ? pick(['#e2e8f0', '#ffffff', '#cbd5e1', '#facc15'])
                : pick(['#ef4444', '#facc15', '#3b82f6', '#ffffff']),
            life: rand(0.75, 1.3),
            drag: 0.95,
            gravity: 170 * s,
            additive: sh === 'ember',
            rot: a + Math.PI / 2,
            vrot: sh === 'star5' ? rand(-7, 7) : 0,
            flipPhase: rand(0, TAU),
            flipSpeed: sh === 'star5' ? rand(8, 13) : 0
          };
        });
      });
    },

    /* 10. 艾莎女王：巨型程序化六瓣分形冰晶雪花绽放 + 致盲冰青闪光 + 极光幕布 + 60 颗霜钻 */
    dis_01(fx) {
      const s = fx.scale;
      fx.shake(7.5 * s, 0.26);
      // 致盲冰青核闪
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 24 * s,
        r1: 380 * s,
        colorInner: '#ffffff',
        colorMid: '#38bdf8',
        colorOuter: '#6366f1',
        fullscreenWash: fx.full,
        life: 0.9
      });
      // 巨型六瓣分形冰晶雪花从中心结晶绽放
      fx.add({
        kind: 'ring',
        shape: 'snowflake',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 315 * s,
        lw0: 6.5 * s,
        lw1: 2.2,
        color: '#38bdf8',
        rotSpeed: 0.22,
        life: 1.55
      });
      // 冰晶冲击环
      fx.add({
        kind: 'ring',
        shape: 'hex',
        x: fx.x,
        y: fx.y,
        r0: 24 * s,
        r1: 360 * s,
        lw0: 10 * s,
        lw1: 1.2,
        color: '#7dd3fc',
        coreColor: '#ffffff',
        rotSpeed: -0.25,
        life: 1.05
      });

      // 极光幕布（3 道冰青/紫罗兰/极光绿）
      fx.at(0.1, () => {
        [
          { yo: -75, col: '#38bdf8', core: '#e0f2fe', ph: 0.2 },
          { yo: -10, col: '#818cf8', core: '#ede9fe', ph: 1.9 },
          { yo: 55, col: '#2dd4bf', core: '#ccfbf1', ph: 3.4 }
        ].forEach((a) => {
          fx.add({
            kind: 'ribbon',
            mode: 'aurora',
            x: fx.x,
            y: fx.y,
            yOffset: a.yo * s,
            span: 580 * s,
            amp: 44 * s,
            waves: 2.6,
            phase: a.ph,
            color: a.col,
            coreColor: a.core,
            width: 24 * s,
            life: 1.55
          });
        });
      });

      // 60 颗闪耀霜钻 + 飘散细冰雪花（18 朵）
      fx.at(0.14, () => {
        fx.spawn(60, () => {
          const a = rand(0, TAU);
          const spd = rand(120, 440) * s;
          return {
            shape: Math.random() < 0.72 ? 'diamond' : 'spark4',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 20 * s,
            size: rand(5.5, 12.5) * s,
            color: pick(['#ffffff', '#e0f2fe', '#7dd3fc', '#38bdf8', '#c4b5fd']),
            life: rand(0.95, 1.65),
            drag: 0.955,
            gravity: 55 * s,
            additive: true,
            rot: rand(0, TAU),
            vrot: rand(-4, 4),
            twinkle: 15
          };
        });
        fx.spawn(18, () => {
          const a = rand(0, TAU);
          const spd = rand(90, 290) * s;
          return {
            shape: 'snowflake6',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: rand(8, 15) * s,
            color: '#e0f2fe',
            life: rand(1.1, 1.7),
            drag: 0.96,
            gravity: 40 * s,
            additive: true,
            rot: rand(0, TAU),
            vrot: rand(-2.8, 2.8)
          };
        });
      });
    },

    /* 11. 安娜公主：阿伦黛尔暖琥珀洋红心芒超新星 + 盘旋金玫瑰秋叶花瓣旋涡 + 暖金星尘喷泉 */
    dis_02(fx) {
      const s = fx.scale;
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 22 * s,
        r1: 335 * s,
        colorInner: '#fffbeb',
        colorMid: '#f59e0b',
        colorOuter: '#ec4899',
        fullscreenWash: fx.full,
        life: 0.88
      });
      // 暖金心形 + 琥珀外环
      fx.add({
        kind: 'ring',
        shape: 'heart',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 255 * s,
        lw0: 10 * s,
        lw1: 1.4,
        color: '#ec4899',
        coreColor: '#fde68a',
        life: 1.0
      });
      fx.add({
        kind: 'ring',
        shape: 'circle',
        x: fx.x,
        y: fx.y,
        r0: 24 * s,
        r1: 345 * s,
        lw0: 11 * s,
        lw1: 1.4,
        color: '#f59e0b',
        coreColor: '#fef3c7',
        life: 1.05
      });
      // 盘旋金秋风丝带
      for (let i = 0; i < 4; i++) {
        fx.add({
          kind: 'ribbon',
          mode: 'vortexRibbon',
          x: fx.x,
          y: fx.y,
          phase: (i / 4) * TAU,
          arcSpan: 3.4,
          r0: 30 * s,
          r1: 310 * s,
          color: i % 2 === 0 ? '#f59e0b' : '#ec4899',
          coreColor: '#fef08a',
          width: 6.5 * s,
          life: 1.25
        });
      }

      fx.at(0.08, () => {
        // 42 片盘旋金/红/玫瑰秋叶与花瓣
        fx.spawn(42, (i) => {
          const a = rand(0, TAU);
          const spd = rand(120, 340) * s;
          return {
            shape: i % 3 === 0 ? 'petal' : 'leaf',
            x: fx.x,
            y: fx.y,
            originX: fx.x,
            originY: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 55 * s,
            size: rand(8, 15.5) * s,
            color: pick(['#f59e0b', '#fb923c', '#f43f5e', '#ec4899', '#fbbf24', '#ea580c']),
            life: rand(1.1, 1.75),
            drag: 0.96,
            gravity: 95 * s,
            swirl: 2.35,
            rot: rand(0, TAU),
            vrot: rand(-5, 5),
            flipPhase: rand(0, TAU),
            flipSpeed: rand(5, 10)
          };
        });
        // 暖金星尘喷泉（42 颗）
        fx.spawn(42, () => {
          const a = rand(-Math.PI * 0.9, -Math.PI * 0.1) + rand(-0.6, 0.6);
          const spd = rand(160, 440) * s;
          return {
            shape: Math.random() < 0.65 ? 'spark4' : 'bokeh',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 70 * s,
            size: rand(5.5, 12.5) * s,
            color: pick(['#fde68a', '#f59e0b', '#fbcfe8', '#ffffff']),
            life: rand(0.85, 1.45),
            drag: 0.955,
            gravity: 210 * s,
            additive: true,
            twinkle: 12
          };
        });
      });
    },

    /* 12. 朱迪警官：电光 ZPD 蓝宝石霓虹网格闪光 + 金色五角 ZPD 警徽冲击波 + 蓝金双疾速流光与礼花 */
    dis_04(fx) {
      const s = fx.scale;
      fx.shake(6.5 * s, 0.24);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 18 * s,
        r1: 295 * s,
        colorInner: '#ffffff',
        colorMid: '#3b82f6',
        colorOuter: '#facc15',
        fullscreenWash: fx.full,
        life: 0.68
      });
      // 电光 ZPD 霓虹网格
      fx.add({
        kind: 'ring',
        shape: 'grid',
        x: fx.x,
        y: fx.y,
        r0: 42 * s,
        r1: 265 * s,
        color: '#3b82f6',
        coreColor: '#38bdf8',
        rot: 0,
        rotSpeed: -0.18,
        life: 0.95
      });

      fx.at(0.07, () => {
        // 金色五角 ZPD 警徽冲击波
        fx.add({
          kind: 'ring',
          shape: 'star5',
          x: fx.x,
          y: fx.y,
          r0: 20 * s,
          r1: 335 * s,
          lw0: 13 * s,
          lw1: 1.8,
          color: '#facc15',
          coreColor: '#fef9c3',
          rotSpeed: 0.42,
          life: 1.0
        });
        // 蓝金双疾速流光轨（4 条）
        [0, 1, 2, 3].forEach((i) => {
          fx.add({
            kind: 'ribbon',
            mode: 'speedStreak',
            x: fx.x,
            y: fx.y,
            phase: (i / 4) * TAU,
            arcSpan: 3.1,
            dir: i % 2 === 0 ? 1 : -1,
            r0: 26 * s,
            r1: 330 * s,
            squashY: 0.72,
            color: i % 2 === 0 ? '#3b82f6' : '#facc15',
            coreColor: '#ffffff',
            width: 7 * s,
            life: 0.95
          });
        });
      });

      fx.at(0.14, () => {
        // 闪耀蓝金礼花与警星（70 颗）
        fx.spawn(70, (i) => {
          const a = rand(0, TAU);
          const spd = rand(180, 510) * s;
          return {
            shape: i % 3 === 0 ? 'star5' : i % 3 === 1 ? 'confetti' : 'spark4',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 45 * s,
            size: rand(6, 12.5) * s,
            color: pick(['#3b82f6', '#60a5fa', '#facc15', '#fef08a', '#ffffff']),
            life: rand(0.85, 1.4),
            drag: 0.95,
            gravity: 210 * s,
            additive: i % 3 === 2,
            rot: rand(0, TAU),
            vrot: rand(-8, 8),
            flipPhase: rand(0, TAU),
            flipSpeed: rand(8, 14)
          };
        });
      });
    },

    /* 13. 灰姑娘：向上盘旋双螺旋银蓝仙尘丝带 + 午夜十二点 12 束金钟光芒 + 折射水晶钻星 */
    dis_07(fx) {
      const s = fx.scale;
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 320 * s,
        colorInner: '#ffffff',
        colorMid: '#60a5fa',
        colorOuter: '#fde68a',
        fullscreenWash: fx.full,
        life: 0.85
      });
      // 午夜 12 束金钟光芒（严格 12 束钟面方位）
      fx.add({
        kind: 'beam',
        x: fx.x,
        y: fx.y,
        count: 12,
        len0: 45 * s,
        len1: 420 * s,
        spread: 0.045,
        colors: ['#fde68a', '#93c5fd', '#ffffff'],
        rot: -Math.PI / 2,
        rotSpeed: 0.16,
        life: 1.35,
        alpha: 0.82
      });
      // 银蓝水晶钟面光环
      fx.add({
        kind: 'ring',
        shape: 'circle',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 315 * s,
        lw0: 9 * s,
        lw1: 1.2,
        color: '#60a5fa',
        coreColor: '#ffffff',
        life: 1.05
      });

      // 双螺旋向上盘旋银蓝仙尘丝带
      fx.at(0.05, () => {
        [0, Math.PI].forEach((ph, idx) => {
          fx.add({
            kind: 'ribbon',
            mode: 'helix',
            x: fx.x,
            y: fx.y,
            phase: ph,
            height: 360 * s,
            radius: 95 * s,
            color: idx === 0 ? '#60a5fa' : '#e0f2fe',
            width: 8 * s,
            life: 1.45
          });
        });
      });

      // 折射水晶钻星 + 飘升仙尘光球（76 颗）
      fx.at(0.12, () => {
        fx.spawn(76, (i) => {
          const a = rand(0, TAU);
          const spd = rand(100, 380) * s;
          return {
            shape: i % 3 === 0 ? 'diamond' : i % 3 === 1 ? 'spark4' : 'bokeh',
            x: fx.x + rand(-25, 25) * s,
            y: fx.y + rand(-25, 25) * s,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 75 * s,
            size: rand(5.5, 14) * s,
            color: pick(['#ffffff', '#bae6fd', '#60a5fa', '#fde68a', '#e0f2fe']),
            life: rand(0.95, 1.65),
            drag: 0.955,
            gravity: -25 * s,
            swayAmp: rand(14, 34) * s,
            swayFreq: rand(2.5, 5),
            additive: true,
            rot: rand(0, TAU),
            vrot: rand(-4, 4),
            twinkle: 16
          };
        });
      });
    },

    /* 14. 玉桂狗：翻涌珠光天蓝云朵冲击环 + 粉彩彩虹星雨 + 虹彩梦幻飘浮泡泡 */
    san_01(fx) {
      const s = fx.scale;
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 22 * s,
        r1: 310 * s,
        colorInner: '#ffffff',
        colorMid: '#bae6fd',
        colorOuter: '#38bdf8',
        fullscreenWash: fx.full,
        life: 0.85
      });
      // 双层翻涌云朵冲击环
      fx.add({
        kind: 'ring',
        shape: 'cloud',
        x: fx.x,
        y: fx.y,
        r0: 22 * s,
        r1: 270 * s,
        lw0: 10 * s,
        lw1: 2,
        color: '#7dd3fc',
        rotSpeed: 0.2,
        life: 1.15
      });
      fx.at(0.11, () => {
        fx.add({
          kind: 'ring',
          shape: 'cloud',
          x: fx.x,
          y: fx.y,
          r0: 26 * s,
          r1: 345 * s,
          lw0: 8 * s,
          lw1: 1.5,
          color: '#f9a8d4',
          rot: 0.25,
          rotSpeed: -0.18,
          life: 1.2
        });
      });

      const pastels = ['#7dd3fc', '#f9a8d4', '#fde68a', '#a7f3d0', '#c4b5fd', '#ffffff'];

      fx.at(0.08, () => {
        // 粉彩彩虹星雨（48 颗）
        fx.spawn(48, () => {
          const a = rand(0, TAU);
          const spd = rand(120, 410) * s;
          return {
            shape: Math.random() < 0.6 ? 'star5' : 'spark4',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 65 * s,
            size: rand(7, 14) * s,
            color: pick(pastels),
            life: rand(0.95, 1.55),
            drag: 0.955,
            gravity: 130 * s,
            additive: true,
            rot: rand(0, TAU),
            vrot: rand(-5, 5),
            twinkle: 11
          };
        });
        // 虹彩梦幻泡泡（26 枚）
        fx.spawn(26, () => {
          const a = rand(0, TAU);
          const spd = rand(65, 240) * s;
          return {
            shape: 'bubble',
            x: fx.x + rand(-28, 28) * s,
            y: fx.y + rand(-20, 20) * s,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 85 * s,
            size: rand(10, 20) * s,
            color: '#bae6fd',
            rimColor: pick(['#f9a8d4', '#fde68a', '#a7f3d0', '#c4b5fd']),
            life: rand(1.0, 1.7),
            drag: 0.96,
            gravity: -55 * s,
            swayAmp: rand(18, 40) * s,
            swayFreq: rand(2.2, 4.2),
            popToStars: true
          };
        });
      });
    },

    /* 15. 帕恰狗：爆发翠绿暖黄径向速度线 + 弹跳幸运四叶草 + 元气金阳冲击波 */
    san_06(fx) {
      const s = fx.scale;
      fx.shake(6.5 * s, 0.24);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 300 * s,
        colorInner: '#ffffff',
        colorMid: '#facc15',
        colorOuter: '#22c55e',
        fullscreenWash: fx.full,
        life: 0.68
      });
      // 爆发翠绿暖黄径向速度线
      fx.add({
        kind: 'ring',
        shape: 'speedlines',
        x: fx.x,
        y: fx.y,
        r0: 45 * s,
        r1: 420 * s,
        lw0: 7 * s,
        lw1: 1.8,
        count: 36,
        colors: ['#22c55e', '#facc15', '#86efac', '#fef08a'],
        life: 0.95
      });
      // 元气金阳旭日光芒与冲击环
      fx.add({
        kind: 'beam',
        x: fx.x,
        y: fx.y,
        count: 14,
        len0: 40 * s,
        len1: 390 * s,
        spread: 0.065,
        colors: ['#facc15', '#4ade80'],
        rotSpeed: 0.8,
        life: 1.05,
        alpha: 0.72
      });
      fx.add({
        kind: 'ring',
        shape: 'circle',
        x: fx.x,
        y: fx.y,
        r0: 18 * s,
        r1: 315 * s,
        lw0: 12 * s,
        lw1: 1.5,
        color: '#22c55e',
        coreColor: '#fef08a',
        life: 0.85
      });

      fx.at(0.08, () => {
        // 弹跳四叶草（28 枚）
        fx.spawn(28, () => {
          const a = rand(0, TAU);
          const spd = rand(150, 420) * s;
          return {
            shape: 'clover',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 95 * s,
            size: rand(9, 15.5) * s,
            color: pick(['#22c55e', '#4ade80', '#16a34a', '#86efac']),
            life: rand(0.95, 1.5),
            drag: 0.955,
            gravity: 270 * s,
            rot: rand(0, TAU),
            vrot: rand(-7, 7)
          };
        });
        // 元气阳光星火（48 颗）
        fx.spawn(48, () => {
          const a = rand(0, TAU);
          const spd = rand(200, 520) * s;
          return {
            shape: Math.random() < 0.5 ? 'star5' : 'ember',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 45 * s,
            size: rand(5.5, 11) * s,
            color: pick(['#facc15', '#fef08a', '#4ade80', '#ffffff']),
            life: rand(0.75, 1.25),
            drag: 0.95,
            gravity: 190 * s,
            additive: true,
            rot: rand(0, TAU),
            vrot: rand(-6, 6)
          };
        });
      });
    },

    /* 16. 双子星：粉蓝双子彗星向内螺旋汇聚 → 轰然炸裂成双子超新星 + 发光金月牙 + 银河星尘 */
    san_07(fx) {
      const s = fx.scale;
      // 阶段 1 (0ms)：粉蓝双子彗星向内高速螺旋汇聚
      fx.add({
        kind: 'ribbon',
        mode: 'comet',
        x: fx.x,
        y: fx.y,
        phase: 0,
        rStart: 240 * s,
        color: '#f472b6',
        width: 10 * s,
        life: 0.34
      });
      fx.add({
        kind: 'ribbon',
        mode: 'comet',
        x: fx.x,
        y: fx.y,
        phase: Math.PI,
        rStart: 240 * s,
        color: '#60a5fa',
        width: 10 * s,
        life: 0.34
      });

      // 阶段 2 (280ms)：双星相撞 → 双子星超新星大爆发！
      fx.at(0.28, () => {
        fx.shake(7.5 * s, 0.28);
        // 粉蓝双子偏移超新星核闪
        fx.add({
          kind: 'flash',
          x: fx.x - 18 * s,
          y: fx.y - 10 * s,
          r0: 18 * s,
          r1: 320 * s,
          colorInner: '#ffffff',
          colorMid: '#f472b6',
          colorOuter: '#c084fc',
          fullscreenWash: fx.full,
          life: 0.85
        });
        fx.add({
          kind: 'flash',
          x: fx.x + 18 * s,
          y: fx.y + 10 * s,
          r0: 18 * s,
          r1: 320 * s,
          colorInner: '#ffffff',
          colorMid: '#93c5fd',
          colorOuter: '#38bdf8',
          life: 0.85
        });
        // 双子星光冲击环
        fx.add({
          kind: 'ring',
          shape: 'star5',
          x: fx.x - 14 * s,
          y: fx.y,
          r0: 16 * s,
          r1: 300 * s,
          lw0: 10 * s,
          lw1: 1.4,
          color: '#f472b6',
          coreColor: '#fce7f3',
          rotSpeed: 0.5,
          life: 1.0
        });
        fx.add({
          kind: 'ring',
          shape: 'star5',
          x: fx.x + 14 * s,
          y: fx.y,
          r0: 16 * s,
          r1: 300 * s,
          lw0: 10 * s,
          lw1: 1.4,
          color: '#93c5fd',
          coreColor: '#e0f2fe',
          rot: Math.PI / 5,
          rotSpeed: -0.5,
          life: 1.0
        });
        // 发光金月牙（18 枚）
        fx.spawn(18, () => {
          const a = rand(0, TAU);
          const spd = rand(130, 370) * s;
          return {
            shape: 'crescent',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 35 * s,
            size: rand(9.5, 16) * s,
            color: pick(['#fde047', '#fef08a', '#fbbf24']),
            life: rand(1.0, 1.6),
            drag: 0.955,
            gravity: 65 * s,
            additive: true,
            rot: rand(0, TAU),
            vrot: rand(-3.5, 3.5),
            twinkle: 9
          };
        });
        // 银河粉蓝星尘风暴（62 颗）
        fx.spawn(62, () => {
          const a = rand(0, TAU);
          const spd = rand(90, 440) * s;
          return {
            shape: pick(['spark4', 'star5', 'bokeh']),
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: rand(5, 13) * s,
            color: pick(['#f9a8d4', '#93c5fd', '#fef08a', '#ddd6fe', '#ffffff']),
            life: rand(0.9, 1.55),
            drag: 0.95,
            additive: true,
            rot: rand(0, TAU),
            vrot: rand(-5, 5),
            twinkle: 15
          };
        });
      });
    },

    /* 17. 紫悦：扩张六芒星奥术魔印 + 旋转薰衣草符文圆阵 + 紫红谐律噼啪闪电弧与魔法星碎 */
    mlp_01(fx) {
      const s = fx.scale;
      fx.shake(7.5 * s, 0.28);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 330 * s,
        colorInner: '#ffffff',
        colorMid: '#a855f7',
        colorOuter: '#ec4899',
        fullscreenWash: fx.full,
        life: 0.8
      });
      // 旋转薰衣草符文魔法阵
      fx.add({
        kind: 'ring',
        shape: 'rune',
        x: fx.x,
        y: fx.y,
        r0: 28 * s,
        r1: 275 * s,
        lw0: 7 * s,
        lw1: 1.8,
        color: '#a855f7',
        rotSpeed: 0.55,
        life: 1.35
      });
      // 扩张六芒星奥术魔印
      fx.add({
        kind: 'ring',
        shape: 'star6',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 350 * s,
        lw0: 12 * s,
        lw1: 1.6,
        color: '#e879f9',
        coreColor: '#ffffff',
        rotSpeed: -0.42,
        life: 1.05
      });

      fx.at(0.08, () => {
        // 紫红谐律闪电弧（8 道）
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU + rand(-0.2, 0.2);
          const dist = rand(210, 360) * s;
          fx.add({
            kind: 'lightning',
            x1: fx.x,
            y1: fx.y,
            x2: fx.x + Math.cos(a) * dist,
            y2: fx.y + Math.sin(a) * dist,
            color: i % 2 === 0 ? '#e879f9' : '#a855f7',
            jag: 30 * s,
            width: 3.6 * s,
            life: rand(0.45, 0.72)
          });
        }
        // 奥术星碎与魔法光尘（72 颗）
        fx.spawn(72, () => {
          const a = rand(0, TAU);
          const spd = rand(150, 490) * s;
          return {
            shape: pick(['spark4', 'diamond', 'spark4', 'bokeh']),
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: rand(5.5, 13.5) * s,
            color: pick(['#f0abfc', '#e879f9', '#a855f7', '#ec4899', '#ffffff']),
            life: rand(0.85, 1.45),
            drag: 0.945,
            additive: true,
            rot: rand(0, TAU),
            vrot: rand(-6, 6),
            twinkle: 16
          };
        });
      });
    },

    /* 18. 云宝：彩虹音爆 SONIC RAINBOOM — 超音速白光音障 → 席卷全屏 6 色音爆冲击波 + 青金雷霆闪电 + 棱镜疾风轨 */
    mlp_03(fx) {
      const s = fx.scale;
      // 阶段 1 (0ms)：超音速白光音障蓄爆
      fx.shake(11 * s, 0.38);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 15 * s,
        r1: 420 * s,
        colorInner: '#ffffff',
        colorMid: '#38bdf8',
        colorOuter: '#0ea5e9',
        fullscreenWash: true,
        life: 0.55
      });
      fx.add({
        kind: 'ring',
        shape: 'circle',
        x: fx.x,
        y: fx.y,
        r0: 10 * s,
        r1: 220 * s,
        lw0: 18 * s,
        lw1: 2,
        color: '#ffffff',
        coreColor: '#ffffff',
        life: 0.32
      });

      // 阶段 2 (90ms)：全屏 6 色 SONIC RAINBOOM 音爆巨环！
      fx.at(0.09, () => {
        fx.shake(13 * s, 0.34);
        const maxR = Math.max(fx.vw, fx.vh) * (fx.full ? 0.78 : 0.62);
        fx.add({
          kind: 'ring',
          shape: 'rainbow6',
          x: fx.x,
          y: fx.y,
          r0: 30 * s,
          r1: Math.max(420 * s, maxR),
          lw0: 16 * s,
          lw1: 3,
          bandGap: 13 * s,
          life: 1.25
        });
        // 8 道高压青金雷霆闪电
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU + rand(-0.22, 0.22);
          const dist = rand(250, 460) * s;
          fx.add({
            kind: 'lightning',
            x1: fx.x,
            y1: fx.y,
            x2: fx.x + Math.cos(a) * dist,
            y2: fx.y + Math.sin(a) * dist,
            color: i % 2 === 0 ? '#00d4ff' : '#facc15',
            jag: 36 * s,
            width: 4.2 * s,
            life: rand(0.5, 0.78)
          });
        }
        // 6 色棱镜超音速流光轨迹
        const r6 = ['#ff2d55', '#ff9500', '#ffea00', '#22c55e', '#00c8ff', '#a855f7'];
        r6.forEach((col, i) => {
          fx.add({
            kind: 'ribbon',
            mode: 'speedStreak',
            x: fx.x,
            y: fx.y,
            phase: (i / 6) * TAU,
            arcSpan: 2.2,
            r0: 25 * s,
            r1: 420 * s,
            color: col,
            coreColor: '#ffffff',
            width: 8 * s,
            life: 0.95
          });
        });
        // 音爆虹彩电火花（76 颗）
        fx.spawn(76, (i) => {
          const a = rand(0, TAU);
          const spd = rand(280, 720) * s;
          return {
            shape: i % 3 === 0 ? 'spark4' : 'ember',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: rand(5.5, 11.5) * s,
            color: r6[i % r6.length],
            life: rand(0.7, 1.25),
            drag: 0.945,
            additive: true,
            twinkle: 14
          };
        });
      });
    },

    /* 19. 宇宙公主：炽白金日食耀斑 + 24 道旋转神圣黄金天光 + 飘升闪耀太阳金羽与圣环 */
    mlp_08(fx) {
      const s = fx.scale;
      fx.shake(8 * s, 0.3);
      // 炽白金日食光冕耀斑
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 28 * s,
        r1: 410 * s,
        eclipseCore: true,
        colorInner: '#ffffff',
        colorMid: '#f59e0b',
        colorOuter: '#fbbf24',
        fullscreenWash: true,
        life: 1.1
      });
      // 24 道旋转神圣黄金天光
      fx.add({
        kind: 'beam',
        x: fx.x,
        y: fx.y,
        count: 24,
        len0: 60 * s,
        len1: 520 * s,
        spread: 0.048,
        colors: ['#fef08a', '#f59e0b', '#ffffff', '#fbbf24'],
        rotSpeed: 0.28,
        varyLen: true,
        life: 1.55,
        alpha: 0.85
      });
      // 双重神圣天环
      fx.add({
        kind: 'ring',
        shape: 'circle',
        x: fx.x,
        y: fx.y,
        r0: 24 * s,
        r1: 350 * s,
        lw0: 14 * s,
        lw1: 2,
        color: '#f59e0b',
        coreColor: '#ffffff',
        life: 1.1
      });
      fx.at(0.14, () => {
        fx.add({
          kind: 'ring',
          shape: 'circle',
          x: fx.x,
          y: fx.y,
          r0: 36 * s,
          r1: 270 * s,
          lw0: 8 * s,
          lw1: 1.4,
          color: '#fde047',
          coreColor: '#fffbeb',
          life: 1.15
        });
      });

      fx.at(0.1, () => {
        // 飘升闪耀太阳金羽（24 支）
        fx.spawn(24, () => {
          const a = rand(0, TAU);
          const spd = rand(85, 290) * s;
          return {
            shape: 'feather',
            x: fx.x + rand(-34, 34) * s,
            y: fx.y + rand(-24, 24) * s,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 115 * s,
            size: rand(11, 20) * s,
            color: pick(['#fef08a', '#fde047', '#fbbf24', '#ffffff']),
            life: rand(1.15, 1.8),
            drag: 0.96,
            gravity: -48 * s,
            swayAmp: rand(24, 52) * s,
            swayFreq: rand(2.4, 4.4),
            additive: true,
            rot: rand(-0.6, 0.6),
            vrot: rand(-1.8, 1.8)
          };
        });
        // 神圣辉光星尘（56 颗）
        fx.spawn(56, () => {
          const a = rand(0, TAU);
          const spd = rand(120, 440) * s;
          return {
            shape: pick(['spark4', 'bokeh', 'diamond']),
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 35 * s,
            size: rand(6, 15) * s,
            color: pick(['#ffffff', '#fef08a', '#fbbf24', '#f59e0b', '#fbcfe8']),
            life: rand(0.95, 1.6),
            drag: 0.955,
            additive: true,
            twinkle: 14
          };
        });
      });
    },

    /* 20. 小猪佩奇：欢快金粉泥坑水花波纹 + 头顶七色彩虹拱门 + 雏菊花瓣、阳光星火与彩虹泡泡 */
    pep_01(fx) {
      const s = fx.scale;
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 290 * s,
        colorInner: '#ffffff',
        colorMid: '#fde047',
        colorOuter: '#fb7185',
        fullscreenWash: fx.full,
        life: 0.78
      });
      // 三重欢快金粉水花波纹
      [0, 0.1, 0.21].forEach((d, idx) => {
        fx.at(d, () => {
          fx.add({
            kind: 'ring',
            shape: 'puddle',
            x: fx.x,
            y: fx.y + 22 * s,
            r0: 24 * s,
            r1: (215 + idx * 65) * s,
            lw0: (11 - idx * 2) * s,
            lw1: 1.8,
            color: idx % 2 === 0 ? '#fb7185' : '#fbbf24',
            coreColor: '#fef08a',
            life: 0.95
          });
        });
      });
      // 飞溅金粉水花液滴（26 滴）
      fx.spawn(26, () => {
        const a = rand(-Math.PI * 0.95, -Math.PI * 0.05);
        const spd = rand(180, 440) * s;
        return {
          shape: 'droplet',
          x: fx.x + rand(-24, 24) * s,
          y: fx.y + 12 * s,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 60 * s,
          size: rand(6.5, 11.5) * s,
          color: pick(['#fb7185', '#fde047', '#f9a8d4', '#38bdf8']),
          life: rand(0.75, 1.2),
          drag: 0.96,
          gravity: 420 * s
        };
      });

      // 头顶七色彩虹丝带拱门
      fx.at(0.07, () => {
        fx.add({
          kind: 'ribbon',
          mode: 'rainbowArc',
          x: fx.x,
          y: fx.y,
          radius: 235 * s,
          bandGap: 8.5 * s,
          additive: false,
          life: 1.4,
          alpha: 0.92
        });
        // 欢快雏菊花瓣 & 阳光星火（44 颗）
        fx.spawn(44, (i) => {
          const a = rand(0, TAU);
          const spd = rand(110, 370) * s;
          return {
            shape: i % 2 === 0 ? 'petal' : 'spark4',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 75 * s,
            size: rand(7, 13) * s,
            color: pick(['#ffffff', '#fde047', '#fb7185', '#fda4af', '#4ade80']),
            life: rand(0.95, 1.55),
            drag: 0.955,
            gravity: 165 * s,
            additive: i % 2 !== 0,
            rot: rand(0, TAU),
            vrot: rand(-5, 5),
            swayAmp: 22 * s
          };
        });
        // 彩虹泡泡（18 枚）
        fx.spawn(18, () => {
          const a = rand(0, TAU);
          const spd = rand(70, 220) * s;
          return {
            shape: 'bubble',
            x: fx.x + rand(-25, 25) * s,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 95 * s,
            size: rand(9, 17) * s,
            color: '#fbcfe8',
            rimColor: pick(['#fde047', '#38bdf8', '#4ade80', '#fb7185']),
            life: rand(0.95, 1.55),
            drag: 0.96,
            gravity: -50 * s,
            popToStars: true
          };
        });
      });
    },

    /* 21. 乔治：三重恐龙震地琥珀青冲击波 + 炽热宇宙流星群斜划炸裂 + 翠金远古星烬 */
    pep_02(fx) {
      const s = fx.scale;
      // 三拍恐龙震地冲击波（每拍伴随真实地面微震！）
      [
        { delay: 0, col: '#f59e0b', core: '#38bdf8', r1: 260 * s, sh: 8 },
        { delay: 0.14, col: '#22c55e', core: '#fde047', r1: 335 * s, sh: 9 },
        { delay: 0.28, col: '#38bdf8', core: '#f59e0b', r1: 410 * s, sh: 10 }
      ].forEach((st, idx) => {
        fx.at(st.delay, () => {
          fx.shake(st.sh * s, 0.22);
          fx.add({
            kind: 'ring',
            shape: 'seismic',
            x: fx.x,
            y: fx.y,
            r0: 20 * s,
            r1: st.r1,
            lw0: (14 - idx * 2) * s,
            lw1: 2,
            color: st.col,
            coreColor: st.core,
            seed: idx * 1.9,
            life: 0.92
          });
        });
      });

      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 22 * s,
        r1: 315 * s,
        colorInner: '#ffffff',
        colorMid: '#38bdf8',
        colorOuter: '#f59e0b',
        fullscreenWash: fx.full,
        life: 0.78
      });

      // 5 颗炽热宇宙流星斜划屏幕并在落点炸开星烬！
      for (let i = 0; i < 5; i++) {
        const delay = i * 0.075;
        const tx = fx.x + rand(-190, 190) * s;
        const ty = fx.y + rand(-120, 130) * s;
        const sx = tx - rand(220, 360) * s;
        const sy = ty - rand(190, 310) * s;
        const mCol = i % 2 === 0 ? '#f59e0b' : '#38bdf8';
        fx.at(delay, () => {
          fx.add({
            kind: 'ribbon',
            mode: 'meteor',
            x0: sx,
            y0: sy,
            x1: tx,
            y1: ty,
            color: mCol,
            width: rand(5.5, 8.5) * s,
            life: 0.32
          });
          // 流星落点小爆裂
          fx.at(0.28, () => {
            fx.spawn(9, () => {
              const a = rand(0, TAU);
              const spd = rand(80, 260) * s;
              return {
                shape: 'ember',
                x: tx,
                y: ty,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                size: rand(4, 8) * s,
                color: pick(['#fef08a', '#f59e0b', '#38bdf8', '#4ade80']),
                life: rand(0.45, 0.78),
                drag: 0.94,
                gravity: 160 * s,
                additive: true
              };
            });
          });
        });
      }

      // 翠绿暖金远古星烬与星芒（54 颗）
      fx.at(0.14, () => {
        fx.spawn(54, (i) => {
          const a = rand(0, TAU);
          const spd = rand(150, 480) * s;
          return {
            shape: i % 3 === 0 ? 'star5' : i % 3 === 1 ? 'ember' : 'diamond',
            x: fx.x,
            y: fx.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 65 * s,
            size: rand(5.5, 12.5) * s,
            color: pick(['#4ade80', '#22c55e', '#f59e0b', '#fde047', '#38bdf8']),
            life: rand(0.85, 1.45),
            drag: 0.95,
            gravity: 210 * s,
            additive: true,
            rot: rand(0, TAU),
            vrot: rand(-6, 6),
            twinkle: 12
          };
        });
      });
    },

    /* 22. 布鲁伊：布里斯班阳光射线 + 红天蓝气球腾空爆星 + 七色彩虹穹顶与欢快彩纸爆发 */
    blu_01(fx) {
      const s = fx.scale;
      fx.shake(7 * s, 0.26);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 350 * s,
        colorInner: '#ffffff',
        colorMid: '#38bdf8',
        colorOuter: '#fb7185',
        fullscreenWash: fx.full,
        life: 0.9
      });
      fx.add({
        kind: 'beam',
        x: fx.x,
        y: fx.y,
        count: 14,
        len0: 45 * s,
        len1: 450 * s,
        spread: 0.068,
        colors: ['#fde047', '#38bdf8', '#fb7185', '#7dd3fc'],
        rotSpeed: 0.36,
        varyLen: true,
        life: 1.4,
        alpha: 0.78
      });
      fx.add({
        kind: 'ring',
        shape: 'rainbow7',
        x: fx.x,
        y: fx.y,
        r0: 18 * s,
        r1: 350 * s,
        lw0: 10 * s,
        lw1: 2,
        bandGap: 9 * s,
        life: 1.1
      });
      fx.at(0.08, () => {
        fx.add({
          kind: 'ribbon',
          mode: 'rainbowArc',
          x: fx.x,
          y: fx.y,
          radius: 245 * s,
          bandGap: 8 * s,
          additive: false,
          life: 1.45,
          alpha: 0.9
        });
        // 腾空红/天蓝气球飘升并在高空绽放为星芒
        fx.spawn(22, (i) => {
          const a = rand(0, TAU);
          const spd = rand(80, 260) * s;
          return {
            shape: 'bubble',
            x: fx.x + rand(-24, 24) * s,
            y: fx.y + rand(-18, 18) * s,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - rand(70, 145) * s,
            size: rand(11, 22) * s,
            color: i % 2 === 0 ? '#fb7185' : '#38bdf8',
            rimColor: pick(['#fde047', '#ffffff', '#7dd3fc', '#fda4af']),
            life: rand(0.95, 1.65),
            drag: 0.96,
            gravity: -62 * s,
            swayAmp: rand(16, 36) * s,
            swayFreq: rand(2.5, 4.6),
            popToStars: true
          };
        });
      });
      fx.spawn(62, () => {
        const a = rand(0, TAU);
        const spd = rand(140, 440) * s;
        return {
          shape: pick(['spark4', 'star5', 'confetti', 'diamond']),
          x: fx.x,
          y: fx.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 70 * s,
          size: rand(6, 13) * s,
          color: pick(['#38bdf8', '#fb7185', '#fde047', '#7dd3fc', '#ffffff']),
          life: rand(0.95, 1.5),
          drag: 0.955,
          gravity: 150 * s,
          additive: Math.random() < 0.55,
          rot: rand(0, TAU),
          vrot: rand(-7, 7),
          flipPhase: rand(0, TAU),
          flipSpeed: rand(7, 13)
        };
      });
    },

    /* 23. 宾果：暖橙太阳系日冕 + 行星彗星双轨道环绕 + 金色弯月与梦境星尘爆发 */
    blu_02(fx) {
      const s = fx.scale;
      fx.shake(6 * s, 0.24);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 355 * s,
        colorInner: '#ffffff',
        colorMid: '#fb923c',
        colorOuter: '#a855f7',
        fullscreenWash: fx.full,
        life: 0.95
      });
      fx.add({
        kind: 'beam',
        x: fx.x,
        y: fx.y,
        count: 16,
        len0: 42 * s,
        len1: 450 * s,
        spread: 0.06,
        colors: ['#fde047', '#fb923c', '#c084fc', '#fef08a'],
        rotSpeed: 0.46,
        varyLen: true,
        life: 1.45
      });
      fx.add({
        kind: 'ring',
        shape: 'circle',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 345 * s,
        lw0: 11 * s,
        lw1: 1.6,
        color: '#fb923c',
        coreColor: '#fef08a',
        life: 1.05
      });
      // 双行星梦境彗星环绕轨道
      [0, Math.PI].forEach((ph, idx) => {
        fx.at(0.06 + idx * 0.08, () => {
          fx.add({
            kind: 'ribbon',
            mode: 'vortexRibbon',
            x: fx.x,
            y: fx.y,
            phase: ph,
            arcSpan: 3.4,
            r0: 55 * s,
            r1: 295 * s,
            squashY: 0.68,
            color: idx === 0 ? '#fb923c' : '#c084fc',
            coreColor: '#fef08a',
            width: 7.5 * s,
            life: 1.35
          });
        });
      });
      fx.spawn(68, (i) => {
        const a = rand(0, TAU);
        const spd = rand(120, 420) * s;
        return {
          shape: i % 5 === 0 ? 'crescent' : pick(['star5', 'spark4', 'diamond', 'bokeh']),
          x: fx.x,
          y: fx.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: rand(6, 13.5) * s,
          color: pick(['#fef08a', '#fb923c', '#f59e0b', '#c084fc', '#ffffff']),
          life: rand(0.95, 1.55),
          drag: 0.95,
          swirl: i % 2 === 0 ? 1.2 : -1.2,
          originX: fx.x,
          originY: fx.y,
          additive: true,
          rot: rand(0, TAU),
          vrot: rand(-5, 5),
          twinkle: 14
        };
      });
    },

    /* 24. 乐迪：环球超音速赤红音爆 + 三连马赫 V 形推进波 + 环球航线弧光冲刺 */
    swg_01(fx) {
      const s = fx.scale;
      fx.shake(8.5 * s, 0.28);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 22 * s,
        r1: 380 * s,
        colorInner: '#ffffff',
        colorMid: '#ef4444',
        colorOuter: '#38bdf8',
        fullscreenWash: fx.full,
        life: 0.9
      });
      fx.add({
        kind: 'beam',
        x: fx.x,
        y: fx.y,
        count: 16,
        len0: 50 * s,
        len1: 485 * s,
        spread: 0.055,
        colors: ['#ef4444', '#fef08a', '#38bdf8'],
        rotSpeed: 0.65,
        life: 1.38
      });
      fx.add({
        kind: 'ring',
        shape: 'speedlines',
        x: fx.x,
        y: fx.y,
        r0: 28 * s,
        r1: 390 * s,
        lw0: 8 * s,
        lw1: 1.6,
        count: 34,
        colors: ['#ef4444', '#fef08a', '#38bdf8'],
        life: 0.95
      });
      // 超音速马赫 V 形推进波 + 环球航线弧光
      fx.at(0.08, () => {
        fx.add({
          kind: 'ring',
          shape: 'chevron',
          x: fx.x,
          y: fx.y,
          r0: 26 * s,
          r1: 340 * s,
          lw0: 11 * s,
          lw1: 1.8,
          colors: ['#ef4444', '#fef08a', '#38bdf8'],
          life: 1.05
        });
        [0.3, 2.4, 4.5].forEach((ph, idx) => {
          fx.add({
            kind: 'ribbon',
            mode: 'speedStreak',
            x: fx.x,
            y: fx.y,
            phase: ph,
            arcSpan: 2.9,
            dir: idx % 2 === 0 ? 1 : -1,
            r0: 45 * s,
            r1: 320 * s,
            squashY: 0.76,
            color: idx === 1 ? '#38bdf8' : '#ef4444',
            coreColor: '#fef08a',
            width: 7 * s,
            life: 1.15
          });
        });
      });
      fx.spawn(74, (i) => {
        const a = rand(0, TAU);
        const spd = rand(180, 520) * s;
        return {
          shape: i % 4 === 0 ? 'chevron' : pick(['spark4', 'diamond', 'star5', 'ember']),
          x: fx.x,
          y: fx.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: rand(6, 13.5) * s,
          color: pick(['#ef4444', '#fef08a', '#38bdf8', '#ffffff']),
          life: rand(0.85, 1.45),
          drag: 0.945,
          additive: true,
          rot: a + Math.PI / 2,
          vrot: rand(-7, 7)
        };
      });
    },

    /* 25. 小爱：粉色救援双旋翼扫射光束 + 甜心守护光环 + 樱粉爱心与轻盈白羽升空 */
    swg_02(fx) {
      const s = fx.scale;
      fx.shake(6 * s, 0.24);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 18 * s,
        r1: 350 * s,
        colorInner: '#ffffff',
        colorMid: '#f472b6',
        colorOuter: '#7dd3fc',
        fullscreenWash: fx.full,
        life: 0.9
      });
      // 直升机双叶/四叶旋翼柔和高速旋转光束
      fx.add({
        kind: 'beam',
        x: fx.x,
        y: fx.y,
        count: 12,
        len0: 44 * s,
        len1: 440 * s,
        spread: 0.072,
        colors: ['#f472b6', '#fbcfe8', '#7dd3fc', '#fef08a'],
        rotSpeed: 0.82,
        life: 1.4
      });
      fx.add({
        kind: 'ring',
        shape: 'heart',
        x: fx.x,
        y: fx.y,
        r0: 20 * s,
        r1: 290 * s,
        lw0: 11 * s,
        lw1: 1.8,
        color: '#f472b6',
        coreColor: '#fff1f2',
        life: 1.08
      });
      fx.at(0.1, () => {
        fx.add({
          kind: 'ring',
          shape: 'circle',
          x: fx.x,
          y: fx.y,
          r0: 24 * s,
          r1: 340 * s,
          lw0: 9 * s,
          lw1: 1.4,
          color: '#7dd3fc',
          coreColor: '#fef08a',
          life: 1.05
        });
        // 升空救援爱心与守护羽翼
        fx.spawn(24, (i) => {
          const a = rand(0, TAU);
          const spd = rand(80, 260) * s;
          return {
            shape: i % 2 === 0 ? 'heart' : 'feather',
            x: fx.x + rand(-24, 24) * s,
            y: fx.y + rand(-18, 18) * s,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 95 * s,
            size: rand(9, 16) * s,
            color: pick(['#f472b6', '#fbcfe8', '#ffffff', '#7dd3fc']),
            life: rand(1.0, 1.65),
            drag: 0.96,
            gravity: -38 * s,
            swayAmp: 24 * s,
            additive: i % 2 !== 0,
            rot: rand(-0.4, 0.4),
            vrot: rand(-2.5, 2.5)
          };
        });
      });
      fx.spawn(56, () => {
        const a = rand(0, TAU);
        const spd = rand(130, 420) * s;
        return {
          shape: pick(['star5', 'spark4', 'diamond']),
          x: fx.x,
          y: fx.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 40 * s,
          size: rand(6, 12.5) * s,
          color: pick(['#f472b6', '#fbcfe8', '#fef08a', '#7dd3fc', '#ffffff']),
          life: rand(0.95, 1.5),
          drag: 0.95,
          gravity: 120 * s,
          additive: true,
          rot: rand(0, TAU),
          vrot: rand(-7, 7),
          twinkle: 13
        };
      });
    },

    /* 26. 迪迦奥特曼：紫红金三色光之巨人觉醒 + 哉佩利敖十字圣光束 + 彩色计时器脉冲与银紫电弧 */
    ult_01(fx) {
      const s = fx.scale;
      fx.shake(10.5 * s, 0.34);
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 28 * s,
        r1: 450 * s,
        colorInner: '#ffffff',
        colorMid: '#fde047',
        colorOuter: '#a855f7',
        fullscreenWash: fx.full,
        life: 1.1
      });
      // 哉佩利敖标志性四向高能十字主光束
      fx.add({
        kind: 'beam',
        x: fx.x,
        y: fx.y,
        count: 4,
        len0: 75 * s,
        len1: 620 * s,
        spread: 0.085,
        colors: ['#ffffff', '#bae6fd', '#fde047', '#c084fc'],
        rot: 0,
        rotSpeed: 0.08,
        life: 1.55,
        alpha: 0.92
      });
      // 20 道紫红金蓝复合圣辉光冕
      fx.add({
        kind: 'beam',
        x: fx.x,
        y: fx.y,
        count: 20,
        len0: 55 * s,
        len1: 540 * s,
        spread: 0.056,
        colors: ['#c084fc', '#fde047', '#ef4444', '#38bdf8'],
        rotSpeed: 0.45,
        varyLen: true,
        life: 1.55
      });
      // 复合型、强力型、空中型三色神圣冲击环 + 计时器湛蓝核心环
      [
        { delay: 0, col: '#38bdf8', core: '#ffffff', r1: 340 * s, shape: 'hex' },
        { delay: 0.09, col: '#a855f7', core: '#fde047', r1: 410 * s, shape: 'circle' },
        { delay: 0.18, col: '#ef4444', core: '#fef08a', r1: 470 * s, shape: 'star6' }
      ].forEach((rg, idx) => {
        fx.at(rg.delay, () => {
          fx.add({
            kind: 'ring',
            shape: rg.shape,
            x: fx.x,
            y: fx.y,
            r0: 18 * s,
            r1: rg.r1,
            lw0: (13 - idx * 1.5) * s,
            lw1: 1.8,
            color: rg.col,
            coreColor: rg.core,
            rotSpeed: idx % 2 === 0 ? 0.35 : -0.35,
            life: 1.15
          });
        });
      });
      // 哉佩利敖能量电弧（6 道）
      fx.at(0.06, () => {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + rand(-0.2, 0.2);
          const dist = rand(210, 360) * s;
          fx.add({
            kind: 'lightning',
            x1: fx.x + Math.cos(a) * 22 * s,
            y1: fx.y + Math.sin(a) * 22 * s,
            x2: fx.x + Math.cos(a) * dist,
            y2: fx.y + Math.sin(a) * dist,
            color: i % 2 === 0 ? '#7dd3fc' : '#fde047',
            width: 3.6 * s,
            jag: 28 * s,
            segments: 11,
            life: 0.65
          });
        }
      });
      fx.spawn(96, () => {
        const a = rand(0, TAU);
        const spd = rand(170, 560) * s;
        return {
          shape: pick(['spark4', 'diamond', 'star5', 'ember']),
          x: fx.x,
          y: fx.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: rand(6.5, 14.5) * s,
          color: pick(['#c084fc', '#ef4444', '#fde047', '#38bdf8', '#ffffff']),
          life: rand(1.0, 1.65),
          drag: 0.945,
          additive: true,
          rot: rand(0, TAU),
          vrot: rand(-9, 9),
          twinkle: 16
        };
      });
    }
  };

  /* ==================== 三幕式史诗大招剧场导演 (Act I 破空 · Act II 盛放 · Act III 鎏金星尘余韵) ==================== */
  const SSR_EPIC_THEMES = {
    lab_01: { cols: ['#f59e0b', '#fde047', '#2563eb'], ring: 'star5', dust: 'spark4' },
    lab_05: { cols: ['#06b6d4', '#fde047', '#67e8f9'], ring: 'circle', dust: 'spark4' },
    tnp_01: { cols: ['#f43f5e', '#f9a8d4', '#fbbf24'], ring: 'heart', dust: 'heart' },
    tnp_02: { cols: ['#e879f9', '#f59e0b', '#fde68a'], ring: 'star6', dust: 'diamond' },
    tnp_06: { cols: ['#3b82f6', '#38bdf8', '#e0f2fe'], ring: 'hex', dust: 'diamond' },
    tnp_10: { cols: ['#ec4899', '#38bdf8', '#fde047'], ring: 'rainbow7', dust: 'spark4' },
    paw_01: { cols: ['#2563eb', '#38bdf8', '#ef4444'], ring: 'hex', dust: 'spark4' },
    paw_07: { cols: ['#2dd4bf', '#67e8f9', '#e0f2fe'], ring: 'snowflake', dust: 'snowflake6' },
    paw_09: { cols: ['#ef4444', '#facc15', '#2563eb'], ring: 'star5', dust: 'spark4' },
    dis_01: { cols: ['#38bdf8', '#a855f7', '#e0f2fe'], ring: 'snowflake', dust: 'snowflake6' },
    dis_02: { cols: ['#f59e0b', '#ec4899', '#fde68a'], ring: 'star6', dust: 'petal' },
    dis_04: { cols: ['#06b6d4', '#f59e0b', '#67e8f9'], ring: 'star5', dust: 'spark4' },
    dis_07: { cols: ['#60a5fa', '#c4b5fd', '#ffffff'], ring: 'star6', dust: 'spark4' },
    san_01: { cols: ['#7dd3fc', '#fbcfe8', '#ddd6fe'], ring: 'cloud', dust: 'spark4' },
    san_06: { cols: ['#10b981', '#facc15', '#86efac'], ring: 'star5', dust: 'clover' },
    san_07: { cols: ['#f472b6', '#38bdf8', '#fde047'], ring: 'star6', dust: 'crescent' },
    mlp_01: { cols: ['#a855f7', '#ec4899', '#e9d5ff'], ring: 'rune', dust: 'spark4' },
    mlp_03: { cols: ['#06b6d4', '#facc15', '#ef4444'], ring: 'rainbow6', dust: 'spark4' },
    mlp_08: { cols: ['#f59e0b', '#fef08a', '#f472b6'], ring: 'circle', dust: 'feather' },
    pep_01: { cols: ['#fb7185', '#fde047', '#38bdf8'], ring: 'rainbow7', dust: 'petal' },
    pep_02: { cols: ['#14b8a6', '#f59e0b', '#38bdf8'], ring: 'seismic', dust: 'star5' },
    blu_01: { cols: ['#38bdf8', '#fb7185', '#fde047'], ring: 'rainbow7', dust: 'star5' },
    blu_02: { cols: ['#fb923c', '#fde047', '#c084fc'], ring: 'circle', dust: 'crescent' },
    swg_01: { cols: ['#ef4444', '#38bdf8', '#fef08a'], ring: 'chevron', dust: 'spark4' },
    swg_02: { cols: ['#f472b6', '#7dd3fc', '#fef08a'], ring: 'heart', dust: 'heart' },
    ult_01: { cols: ['#a855f7', '#fde047', '#ef4444'], ring: 'star6', dust: 'diamond' }
  };

  function runEpicThreeActSSR(fx, cardId, choreoFn) {
    const theme = SSR_EPIC_THEMES[cardId] || {
      cols: [SSR_ACCENT_MAP[cardId] || '#fde047', '#38bdf8', '#f472b6'],
      ring: 'star6',
      dust: 'spark4'
    };
    const c0 = theme.cols[0];
    const c1 = theme.cols[1] || '#fde047';
    const c2 = theme.cols[2] || '#ffffff';

    // -------- 第一幕 (0.0s ~ 2.6s · 觉醒破空)：放大舞台张力并舒展专属编舞生命周期 --------
    const epicScale = fx.scale * 1.15;
    const tuneParticle = (pt) => {
      if (!pt) return pt;
      pt.life = clamp((pt.life || 1.1) * 1.78, 1.35, 2.95);
      if (pt.drag !== undefined) {
        // 减轻急刹阻尼，赋予传说 SSR 粒子空气悬浮滑翔感
        pt.drag = 1 - (1 - pt.drag) * 0.56;
      }
      if (typeof pt.gravity === 'number' && pt.gravity > 0) {
        pt.gravity *= 0.52;
      }
      return pt;
    };

    const epicFx = {
      x: fx.x,
      y: fx.y,
      vw: fx.vw,
      vh: fx.vh,
      full: fx.full,
      scale: epicScale,
      intensity: fx.intensity,
      shake: (pow, dur) => fx.shake(pow, Math.max(dur || 0.28, 0.34)),
      at: (delaySec, cb) => fx.at(delaySec * 1.25, cb),
      add: (entity) => {
        if (!entity) return;
        const k = entity.kind;
        if (k === 'beam') {
          entity.life = clamp((entity.life || 1.3) * 1.92, 2.15, 3.05);
          if (entity.len1) entity.len1 *= 1.14;
        } else if (k === 'ribbon') {
          const mul = entity.mode === 'meteor' ? 1.55 : 1.88;
          entity.life = clamp((entity.life || 1.2) * mul, 0.52, 2.85);
        } else if (k === 'ring') {
          entity.life = clamp((entity.life || 0.95) * 1.76, 1.48, 2.35);
          if (entity.r1) entity.r1 *= 1.12;
        } else if (k === 'flash') {
          entity.life = clamp((entity.life || 0.85) * 1.58, 1.12, 1.82);
        } else if (k === 'lightning') {
          entity.life = clamp((entity.life || 0.55) * 1.75, 0.78, 1.45);
        } else if (k === 'particle') {
          tuneParticle(entity);
        }
        fx.add(entity);
      },
      spawn: (n, factory) =>
        fx.spawn(n, (i, total) => tuneParticle(factory(i, total))),
      start: fx.start
    };

    choreoFn(epicFx);

    // -------- 第二幕 (0.62s ~ 2.65s · 专属主题二次绽放波：精准衔接翻牌正面落定时刻！) --------
    const s = epicScale;
    fx.at(0.62, () => {
      fx.shake(4.5 * s, 0.22);
      // 翻牌正面落定瞬间：主题圣光二次潮汐闪耀
      fx.add({
        kind: 'flash',
        x: fx.x,
        y: fx.y,
        r0: 32 * s,
        r1: 350 * s,
        colorInner: '#ffffff',
        colorMid: c0,
        colorOuter: c1,
        fullscreenWash: false,
        life: 1.35,
        alpha: 0.58
      });
      // 反向缓旋 12 道圣辉星芒光柱
      fx.add({
        kind: 'beam',
        x: fx.x,
        y: fx.y,
        count: 12,
        len0: 55 * s,
        len1: 485 * s,
        spread: 0.052,
        colors: [c0, '#fde047', c1, '#ffffff'],
        rot: Math.PI / 12,
        rotSpeed: -0.34,
        varyLen: true,
        life: 1.98,
        alpha: 0.64
      });
      // 专属图腾共鸣外环
      fx.add({
        kind: 'ring',
        shape: theme.ring,
        x: fx.x,
        y: fx.y,
        r0: 26 * s,
        r1: 395 * s,
        lw0: 10.5 * s,
        lw1: 1.5,
        color: c0,
        coreColor: '#fef08a',
        colors: [c0, c1, c2],
        bandGap: 8.5 * s,
        rotSpeed: 0.32,
        life: 1.72,
        alpha: 0.88
      });
      // 环冠高潮星芒簇（28 颗向外舒展悬浮）
      fx.spawn(28, (i, total) => {
        const a = (i / total) * TAU + rand(-0.12, 0.12);
        const spd = rand(145, 360) * s;
        return {
          shape: i % 3 === 0 ? theme.dust : i % 3 === 1 ? 'spark4' : 'star5',
          x: fx.x + Math.cos(a) * 28 * s,
          y: fx.y + Math.sin(a) * 28 * s,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 24 * s,
          size: rand(6.5, 13.5) * s,
          color: pick([c0, c1, c2, '#fde047', '#ffffff']),
          life: rand(1.55, 2.25),
          drag: 0.968,
          gravity: 42 * s,
          additive: true,
          rot: rand(0, TAU),
          vrot: rand(-4.5, 4.5),
          twinkle: 13
        };
      });
    });

    // 0.98s 圣辉回响副环，令第二幕层次绵延不断档
    fx.at(0.98, () => {
      fx.add({
        kind: 'ring',
        shape: 'circle',
        x: fx.x,
        y: fx.y,
        r0: 38 * s,
        r1: 325 * s,
        lw0: 7.5 * s,
        lw1: 1.2,
        color: c1,
        coreColor: '#ffffff',
        life: 1.55,
        alpha: 0.76
      });
    });

    // -------- 第三幕 (1.35s ~ 4.30s · 漫天鎏金星尘慢镜头余韵：主机级 SSR 萦绕仪式感) --------
    const spawnGildedAfterglow = (count, radiusSpread, minLife, maxLife) => {
      fx.spawn(count, (i) => {
        const ang = rand(0, TAU);
        const rad = rand(28, radiusSpread) * s;
        const px = fx.x + Math.cos(ang) * rad;
        const py = fx.y + Math.sin(ang) * rad * 1.12 + rand(-15, 35) * s;
        const isBokeh = i % 5 === 0;
        const isTheme = i % 4 === 1;
        return {
          shape: isBokeh ? 'bokeh' : isTheme ? theme.dust : i % 2 === 0 ? 'spark4' : 'diamond',
          x: px,
          y: py,
          vx: rand(-26, 26) * s,
          vy: rand(-72, -26) * s,
          size: (isBokeh ? rand(9, 17) : rand(5, 10.5)) * s,
          color: pick(['#fef08a', '#fde047', '#ffffff', c0, c1, c2]),
          life: rand(minLife, maxLife),
          drag: 0.986,
          gravity: -22 * s,
          swayAmp: rand(16, 34) * s,
          swayFreq: rand(2.0, 3.6),
          additive: true,
          alpha: isBokeh ? 0.72 : 0.94,
          rot: rand(0, TAU),
          vrot: rand(-2.4, 2.4),
          twinkle: rand(8.5, 14.5),
          grow: true
        };
      });
    };

    // 第一波星尘慢镜头升腾 (1.35s -> ~3.65s)
    fx.at(1.35, () => {
      spawnGildedAfterglow(30, 225, 1.85, 2.35);
    });

    // 第二波鎏金萤火余韵收尾 (2.05s -> ~4.35s)
    fx.at(2.05, () => {
      spawnGildedAfterglow(24, 205, 1.75, 2.25);
    });
  }

  /* ==================== 通用降级/分层特效 (R / SR / 未知 SSR) ==================== */
  function runGenericSSR(fx) {
    const s = fx.scale;
    fx.shake(7 * s, 0.25);
    fx.add({
      kind: 'flash',
      x: fx.x,
      y: fx.y,
      r0: 20 * s,
      r1: 340 * s,
      colorInner: '#ffffff',
      colorMid: '#f59e0b',
      colorOuter: '#a855f7',
      fullscreenWash: fx.full,
      life: 0.85
    });
    fx.add({
      kind: 'beam',
      x: fx.x,
      y: fx.y,
      count: 16,
      len0: 45 * s,
      len1: 420 * s,
      spread: 0.06,
      colors: ['#fde047', '#38bdf8', '#f472b6', '#a855f7'],
      rotSpeed: 0.45,
      life: 1.25
    });
    fx.add({
      kind: 'ring',
      shape: 'rainbow7',
      x: fx.x,
      y: fx.y,
      r0: 20 * s,
      r1: 350 * s,
      lw0: 10 * s,
      lw1: 2,
      bandGap: 10 * s,
      life: 1.05
    });
    fx.spawn(72, () => {
      const a = rand(0, TAU);
      const spd = rand(150, 480) * s;
      return {
        shape: pick(['spark4', 'star5', 'diamond', 'confetti']),
        x: fx.x,
        y: fx.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45 * s,
        size: rand(6, 13) * s,
        color: pick(['#fde047', '#38bdf8', '#f472b6', '#a855f7', '#4ade80', '#ffffff']),
        life: rand(0.85, 1.45),
        drag: 0.95,
        gravity: 190 * s,
        additive: Math.random() < 0.55,
        rot: rand(0, TAU),
        vrot: rand(-7, 7),
        flipPhase: rand(0, TAU),
        flipSpeed: rand(7, 13)
      };
    });
  }

  function runSRBurst(fx) {
    const s = fx.scale;
    fx.add({
      kind: 'flash',
      x: fx.x,
      y: fx.y,
      r0: 16 * s,
      r1: 250 * s,
      colorInner: '#ffffff',
      colorMid: '#fbbf24',
      colorOuter: '#f59e0b',
      life: 0.65
    });
    fx.add({
      kind: 'beam',
      x: fx.x,
      y: fx.y,
      count: 10,
      len0: 35 * s,
      len1: 310 * s,
      spread: 0.07,
      colors: ['#fde047', '#fbbf24'],
      rotSpeed: 0.45,
      life: 0.95,
      alpha: 0.72
    });
    fx.add({
      kind: 'ring',
      shape: 'circle',
      x: fx.x,
      y: fx.y,
      r0: 16 * s,
      r1: 250 * s,
      lw0: 9 * s,
      lw1: 1.2,
      color: '#f59e0b',
      coreColor: '#fef08a',
      life: 0.8
    });
    fx.spawn(52, (i) => {
      const a = rand(0, TAU);
      const spd = rand(140, 410) * s;
      return {
        shape: i % 3 === 0 ? 'spark4' : 'confetti',
        x: fx.x,
        y: fx.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 50 * s,
        size: rand(5.5, 11) * s,
        color: pick(['#fef08a', '#fbbf24', '#f59e0b', '#ffffff', '#fde68a']),
        life: rand(0.75, 1.25),
        drag: 0.95,
        gravity: 210 * s,
        additive: i % 3 === 0,
        rot: rand(0, TAU),
        vrot: rand(-7, 7),
        flipPhase: rand(0, TAU),
        flipSpeed: rand(7, 13)
      };
    });
  }

  function runRBurst(fx) {
    const s = fx.scale;
    fx.add({
      kind: 'flash',
      x: fx.x,
      y: fx.y,
      r0: 12 * s,
      r1: 175 * s,
      colorInner: '#ffffff',
      colorMid: '#93c5fd',
      colorOuter: '#cbd5e1',
      life: 0.48,
      alpha: 0.78
    });
    fx.add({
      kind: 'ring',
      shape: 'circle',
      x: fx.x,
      y: fx.y,
      r0: 14 * s,
      r1: 195 * s,
      lw0: 6 * s,
      lw1: 1,
      color: '#cbd5e1',
      coreColor: '#e0f2fe',
      life: 0.65
    });
    fx.spawn(28, () => {
      const a = rand(0, TAU);
      const spd = rand(110, 310) * s;
      return {
        shape: Math.random() < 0.6 ? 'spark4' : 'diamond',
        x: fx.x,
        y: fx.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: rand(4.5, 8.5) * s,
        color: pick(['#ffffff', '#e2e8f0', '#bae6fd', '#7dd3fc']),
        life: rand(0.55, 0.95),
        drag: 0.94,
        additive: true,
        rot: rand(0, TAU),
        vrot: rand(-4, 4),
        twinkle: 12
      };
    });
  }

  function runReducedMotionFlash(fx, accentColor) {
    const s = fx.scale;
    fx.add({
      kind: 'flash',
      x: fx.x,
      y: fx.y,
      r0: 40 * s,
      r1: 190 * s,
      colorInner: '#ffffff',
      colorMid: accentColor || '#fde047',
      colorOuter: accentColor || '#38bdf8',
      life: 0.45,
      alpha: 0.55
    });
  }

  /* ==================== 全局单实例与对外 API ==================== */
  const overlayEngine = createEngine(null);
  const customEngines = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  const explodingTimers = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

  function resolveEngine(opts) {
    if (opts && opts.canvas && customEngines) {
      let eng = customEngines.get(opts.canvas);
      if (!eng) {
        eng = createEngine(opts.canvas);
        customEngines.set(opts.canvas, eng);
      }
      return eng;
    }
    return overlayEngine;
  }

  function triggerReveal(cardId, cx, cy, opts) {
    const o = opts || {};
    const eng = resolveEngine(o);
    if (o.clearExisting) eng.clear();
    const fx = eng.makeContext(cx, cy, o);
    if (!fx) return false;

    if (prefersReducedMotion()) {
      runReducedMotionFlash(fx, SSR_ACCENT_MAP[cardId] || '#fde047');
      fx.start();
      return true;
    }

    const fn = SSR_EXPLOSIONS[cardId];
    if (typeof fn === 'function') {
      runEpicThreeActSSR(fx, cardId, fn);
    } else {
      runEpicThreeActSSR(fx, cardId, runGenericSSR);
    }
    fx.start();
    return true;
  }

  function triggerRarityBurst(rarity, cx, cy, opts) {
    const o = opts || {};
    const r = String(rarity || 'R').toUpperCase();
    if (r === 'SSR') {
      return triggerReveal(o.cardId || '', cx, cy, o);
    }
    const eng = resolveEngine(o);
    if (o.clearExisting) eng.clear();
    const fx = eng.makeContext(cx, cy, o);
    if (!fx) return false;

    if (prefersReducedMotion()) {
      runReducedMotionFlash(fx, r === 'SR' ? '#fbbf24' : '#93c5fd');
      fx.start();
      return true;
    }

    if (r === 'SR') runSRBurst(fx);
    else runRBurst(fx);
    fx.start();
    return true;
  }

  function burstOnElement(el, cardId, opts) {
    let cx = null;
    let cy = null;
    if (el && typeof el.getBoundingClientRect === 'function') {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 || rect.height > 0) {
        cx = rect.left + rect.width * 0.5;
        cy = rect.top + rect.height * 0.5;
      }
      if (el.classList) {
        if (explodingTimers) {
          const prev = explodingTimers.get(el);
          if (prev) clearTimeout(prev);
        }
        el.classList.remove('ssr-exploding');
        void el.offsetWidth;
        el.classList.add('ssr-exploding');
        const timer = setTimeout(() => {
          el.classList.remove('ssr-exploding');
        }, EXPLODE_CLASS_MS);
        if (explodingTimers) explodingTimers.set(el, timer);
      }
    }
    const o = opts || {};
    if (o.rarity && String(o.rarity).toUpperCase() !== 'SSR') {
      return triggerRarityBurst(o.rarity, cx, cy, o);
    }
    return triggerReveal(cardId, cx, cy, o);
  }

  function clear() {
    overlayEngine.clear();
  }

  function hasCustomFx(id) {
    return Boolean(id && Object.prototype.hasOwnProperty.call(SSR_EXPLOSIONS, id));
  }

  global.LabSSRFx = {
    triggerReveal,
    burstOnElement,
    triggerRarityBurst,
    clear,
    hasCustomFx
  };
})(typeof window !== 'undefined' ? window : globalThis);
