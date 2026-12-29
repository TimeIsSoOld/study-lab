/**
 * 轻量 Web Audio 拟真 Foley 音效 + 暗房聚光 3D 实体镭射卡包连续剧场系统
 * - 几率触发：答对题目约 10 次触发 1~2 次（最少间隔 3 题防刷屏，第 9 题保底触发一次），点「试拆一包」100% 触发
 * - 绝不抢话：答对题目后自动等待当前语音朗读与业务动画结束再优雅弹出拆包
 * - 逐寸物理撕口：1:1 跟手向上卷曲掀开铝箔条 + 实时火花与拟真铝箔滋啦声（点按钮亦完整播放 1.15s 渐进过渡）
 * - 双层 Canvas 2D 物理飘带引擎：36 条 3D 翻卷明暗丝绸彩带条腾空飞舞 + 体积光柱 + 翻面冲击波与 3D 金属彩纸
 * - 物理连续抽出：卡片真正从撕开的铝箔袋口缓缓向上抽出，空袋沉降退场，零割裂感
 * - 统一精装卡胚：正反面共用 R 铂金蓝 / SR 珠光紫 / SSR 香槟金厚框与全息闪膜，单段 rAF 3D 翻面 + 90° 侧边金属刀光
 */
(function () {
  let ctx = null;
  let noiseBuffer = null;
  let lastTickTime = 0;
  let muted = localStorage.getItem('lab_sfx_muted') === '1';

  const DROP_COUNTER_KEY = 'lab_win_since_pack_v1';

  function safeNum(v, fallback, minV, maxV) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    let out = n;
    if (minV !== undefined) out = Math.max(minV, out);
    if (maxV !== undefined) out = Math.min(maxV, out);
    return out;
  }

  function ensureCtx() {
    if (muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!noiseBuffer) {
      const len = ctx.sampleRate * 2;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = white * 0.65 + (b0 + b1 + b2) * 0.45;
      }
    }
    return ctx;
  }

  function unlock() { ensureCtx(); }

  function tone(freq, startOffset, duration, type, gainPeak, endFreq) {
    const c = ensureCtx();
    if (!c) return;
    const f0 = safeNum(freq, 440, 20, 16000);
    const d0 = safeNum(startOffset, 0, 0, 10);
    const du = safeNum(duration, 0.12, 0.015, 5);
    const pk = safeNum(gainPeak, 0.14, 0.0005, 0.6);
    const now = c.currentTime + d0;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(f0, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(safeNum(endFreq, f0, 20, 16000), now + du);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(pk, now + Math.min(0.018, du * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + du);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + du + 0.03);
  }

  function noiseBurst(delay, dur, freqStart, freqEnd, q, peak) {
    const c = ensureCtx();
    if (!c || !noiseBuffer) return;
    const d0 = safeNum(delay, 0, 0, 10);
    const du = safeNum(dur, 0.08, 0.015, 5);
    const fs = safeNum(freqStart, 2800, 80, 14000);
    const fe = safeNum(freqEnd, fs, 80, 14000);
    const qv = safeNum(q, 2.2, 0.2, 20);
    const pk = safeNum(peak, 0.14, 0.0005, 0.6);
    const t0 = c.currentTime + d0;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(qv, t0);
    filter.frequency.setValueAtTime(fs, t0);
    if (fe !== fs) {
      filter.frequency.exponentialRampToValueAtTime(fe, t0 + du);
    }

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(pk, t0 + Math.min(0.015, du * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + du);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(t0, Math.random() * 1.2);
    src.stop(t0 + du + 0.02);
  }

  // 摇包：真实铝箔袋揉搓沙沙声 + 稀有度微光回响
  function playPackShake(rarity) {
    noiseBurst(0.00, 0.11, 3400, 4800, 3.2, 0.14);
    noiseBurst(0.14, 0.12, 4200, 2600, 2.8, 0.15);
    noiseBurst(0.28, 0.10, 3000, 5200, 3.5, 0.12);
    noiseBurst(0.42, 0.09, 3800, 2800, 3.0, 0.09);
    if (rarity === 'SSR') {
      tone(880, 0.12, 0.32, 'sine', 0.06);
      tone(1318.5, 0.22, 0.36, 'triangle', 0.07);
    } else if (rarity === 'SR') {
      tone(740, 0.12, 0.28, 'sine', 0.055);
      tone(987.8, 0.22, 0.30, 'sine', 0.06);
    } else {
      tone(587.3, 0.14, 0.26, 'sine', 0.05);
    }
  }

  // 实时逐寸撕口颗粒声（滋-咔-滋）
  function playTearTick(progress, speedFactor) {
    const c = ensureCtx();
    if (!c) return;
    const now = performance.now();
    if (now - lastTickTime < 42) return;
    lastTickTime = now;

    const p = safeNum(progress, 0.5, 0, 1);
    const spd = safeNum(speedFactor, 1, 0.4, 1.6);
    const baseFreq = 2600 + p * 2400 + (Math.random() * 600 - 300);
    noiseBurst(0, 0.065, baseFreq, baseFreq * 1.35, 3.6, 0.13 * spd);
    noiseBurst(0.012, 0.035, 5800, 3200, 5.0, 0.08 * spd);
    tone(280 + p * 440, 0, 0.08, 'sine', 0.028 * spd);
  }

  // 封口脆断 + 彩带破空呼啸 + 虹彩晶莹升调
  function playRibbonBurst(rarity) {
    noiseBurst(0.00, 0.07, 4800, 1800, 2.0, 0.22);
    tone(135, 0.02, 0.34, 'sine', 0.20, 44);
    noiseBurst(0.04, 0.85, 360, 2400, 1.35, 0.16);
    noiseBurst(0.24, 0.78, 1600, 620, 1.8, 0.09);
    const notes = rarity === 'SSR'
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0]
      : rarity === 'SR'
        ? [493.88, 659.25, 739.99, 987.77, 1318.5, 1479.98]
        : [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((f, idx) => {
      tone(f, 0.07 + idx * 0.075, 0.55, idx % 2 === 0 ? 'sine' : 'triangle', 0.085);
    });
  }

  // 卡片从撕开的袋口丝滑抽出
  function playCardEmerge() {
    noiseBurst(0.0, 0.38, 900, 2200, 2.4, 0.065);
    tone(392, 0.06, 0.42, 'sine', 0.06, 523.25);
    tone(587.33, 0.14, 0.48, 'triangle', 0.055, 783.99);
  }

  // 3D 翻面甩卡风声
  function playFlipWhoosh() {
    noiseBurst(0.0, 0.26, 480, 2100, 1.5, 0.14);
    tone(320, 0.02, 0.18, 'sine', 0.07, 680);
  }

  // 揭晓分级礼赞音效
  function playRevealFanfare(rarity) {
    if (rarity === 'SSR') {
      tone(196, 0, 0.65, 'triangle', 0.12);
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093];
      chord.forEach((f, i) => {
        tone(f, 0.02 + i * 0.055, 0.65, i > 3 ? 'sine' : 'triangle', 0.105);
      });
      [2349.3, 2637.0, 3135.9].forEach((f, i) => {
        tone(f, 0.38 + i * 0.08, 0.34, 'sine', 0.045);
      });
    } else if (rarity === 'SR') {
      const chord = [440, 554.37, 659.25, 880, 1108.73, 1318.5];
      chord.forEach((f, i) => {
        tone(f, 0.02 + i * 0.06, 0.55, 'triangle', 0.095);
      });
    } else {
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((f, i) => {
        tone(f, 0.02 + i * 0.065, 0.45, 'sine', 0.095);
      });
    }
  }

  // 几率触发判定：10 次约触发 1~2 次（至少间隔 3 次防刷屏，第 9 次保底）
  function shouldTriggerLuckyPack() {
    let count = 0;
    try {
      count = Number(localStorage.getItem(DROP_COUNTER_KEY) || 0) || 0;
    } catch (_) {}
    count += 1;

    let hit = false;
    if (count >= 9) {
      hit = true;
    } else if (count >= 4) {
      hit = Math.random() < 0.22;
    }

    try {
      localStorage.setItem(DROP_COUNTER_KEY, hit ? '0' : String(count));
    } catch (_) {}
    return hit;
  }

  const GUILLOCHE_SVG = `
    <svg class="gr-back-guilloche" viewBox="0 0 268 392" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="grGuillocheGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M12 0 L24 12 L12 24 L0 12 Z" stroke="rgba(255,255,255,0.085)" stroke-width="0.7" fill="none"/>
          <circle cx="12" cy="12" r="1.1" fill="rgba(255,255,255,0.12)"/>
        </pattern>
      </defs>
      <rect x="0" y="0" width="268" height="392" fill="url(#grGuillocheGrid)"/>
      <rect x="8" y="8" width="252" height="376" rx="10" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>
      <rect x="13" y="13" width="242" height="366" rx="7" stroke="rgba(254,240,138,0.22)" stroke-width="0.8" stroke-dasharray="4 4"/>
      <path d="M18 32 V18 H32 M250 32 V18 H236 M18 360 V374 H32 M250 360 V374 H236" stroke="#FEF08A" stroke-width="1.6" stroke-linecap="round" opacity="0.78"/>
      <circle cx="24" cy="24" r="2.2" fill="#FEF08A" opacity="0.85"/>
      <circle cx="244" cy="24" r="2.2" fill="#FEF08A" opacity="0.85"/>
      <circle cx="24" cy="368" r="2.2" fill="#FEF08A" opacity="0.85"/>
      <circle cx="244" cy="368" r="2.2" fill="#FEF08A" opacity="0.85"/>
      <line x1="134" y1="36" x2="134" y2="356" stroke="rgba(255,255,255,0.1)" stroke-width="0.8"/>
      <line x1="28" y1="196" x2="240" y2="196" stroke="rgba(255,255,255,0.1)" stroke-width="0.8"/>
    </svg>
  `;

  const ORBIT_RING_SVG = `
    <svg class="gr-back-orbit-ring" viewBox="0 0 180 180" fill="none" aria-hidden="true">
      <circle cx="90" cy="90" r="82" stroke="rgba(254,240,138,0.34)" stroke-width="1" stroke-dasharray="3 6"/>
      <circle cx="90" cy="90" r="68" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
      <circle cx="90" cy="8" r="3" fill="#FEF08A"/>
      <circle cx="90" cy="172" r="2.5" fill="rgba(255,255,255,0.75)"/>
      <circle cx="8" cy="90" r="2.5" fill="rgba(255,255,255,0.75)"/>
      <circle cx="172" cy="90" r="3" fill="#FEF08A"/>
    </svg>
  `;

  const RIBBON_PALETTES = [
    { front: '#FF5FA2', back: '#A31F5D', hi: '#FFC4DE' },
    { front: '#FF8A3D', back: '#A84208', hi: '#FFD6B5' },
    { front: '#FFD43B', back: '#9E7306', hi: '#FFF3B0' },
    { front: '#34E89E', back: '#0F7A52', hi: '#B8FDE0' },
    { front: '#38BDF8', back: '#0E5D94', hi: '#BAE6FD' },
    { front: '#818CF8', back: '#3730A3', hi: '#D8DDFF' },
    { front: '#D946EF', back: '#701A75', hi: '#F5D0FE' },
  ];

  const GlassReward = (function () {
    let overlay = null;
    let ambientEl = null;
    let ringsEl = null;
    let stepDots = null;
    let stepTextEl = null;
    let muteOverlayBtn = null;
    let stageCenter = null;
    let captionEl = null;
    let dockEl = null;

    let packRig = null;
    let packTilt = null;
    let packCavity = null;
    let packFrontShell = null;
    let packPouchBody = null;
    let packCrestLayer = null;
    let packTitleEl = null;
    let packSubEl = null;
    let tearZone = null;
    let flapPeelWrap = null;
    let flapPeelPiece = null;
    let tearKnob = null;

    let cardRig = null;
    let card3DBody = null;
    let cardEdgeFlash = null;
    let faceBack = null;
    let faceFront = null;
    let backInner = null;
    let backSeriesCode = null;
    let backRarityPips = null;
    let backEmblemCore = null;
    let backTapCta = null;
    let backArchiveFoot = null;
    let frontArtImg = null;
    let frontBadgeLeft = null;
    let frontBadgeRight = null;
    let frontName = null;
    let frontThemeTag = null;
    let frontDesc = null;
    let frontNum = null;
    let frontRarLabel = null;

    // 双层物理画布引擎状态（仅在弹窗打开时运行 rAF，零闲置功耗）
    let bgCanvas = null, fgCanvas = null, bgCtx = null, fgCtx = null;
    let W = 0, H = 0, DPR = 1;
    let ribbons = [], sparks = [], confetti = [], dustMotes = [], beams = [], shockwaves = [];
    let fxRaf = null;
    let fxLastTime = 0;

    // 状态机
    let phase = 'IDLE'; // IDLE | PACK_IDLE | AUTO_TEAR | RIBBON_EMERGE | CARD_BACK | FLIPPING | CARD_FRONT
    let currentDraw = null;
    let currentOnClose = null;
    let lastShowOpts = null;
    let lastShowAt = 0;
    let showingFront = false;
    let hasRevealedOnce = false;
    let tearVal = 0;
    let pendingTimers = [];
    let animRafIds = [];

    // 3D 卡片姿态（卡背与卡面统一由同一循环驱动）
    let tiltTarget = { nx: 0, ny: 0, sc: 1 };
    let tiltCurr = { nx: 0, ny: 0, sc: 1 };
    let flipAngle = 0;
    let pointerActive = false;
    let idleSwayEnabled = false;
    let swayStartAt = 0;
    let tearDragging = false;
    let tearStartX = 0;
    let tearLastX = 0;
    let tearOriginVal = 0;
    let cardDownX = 0, cardDownY = 0, cardDownTime = 0;

    function clearPending() {
      for (const id of pendingTimers) clearTimeout(id);
      pendingTimers = [];
      for (const id of animRafIds) cancelAnimationFrame(id);
      animRafIds = [];
    }

    function later(fn, ms) {
      const id = setTimeout(fn, ms);
      pendingTimers.push(id);
      return id;
    }

    function albumHref() {
      return /\/games\//.test(location.pathname) ? '../cards.html' : 'cards.html';
    }

    function rarityTheme(rarity) {
      if (rarity === 'SSR') {
        return {
          label: 'SECRET RARE',
          pips: '✦✦✦ SECRET RARE',
          variant: '棱镜星尘',
          sense: '耀眼鎏金 SSR 气息',
          auraColor: '#FACC15',
          auraGlow: 'rgba(250, 204, 21, 0.52)',
          stageAura: 'rgba(250, 204, 21, 0.28)',
        };
      }
      if (rarity === 'SR') {
        return {
          label: 'ULTRA RARE',
          pips: '✦✦ ULTRA RARE',
          variant: '逆闪星辉',
          sense: '流光紫晶 SR 气息',
          auraColor: '#C084FC',
          auraGlow: 'rgba(192, 132, 252, 0.5)',
          stageAura: 'rgba(192, 132, 252, 0.26)',
        };
      }
      return {
        label: 'HOLO RARE',
        pips: '✦ HOLO RARE',
        variant: '全息闪卡',
        sense: '清澈虹彩 R 气息',
        auraColor: '#38BDF8',
        auraGlow: 'rgba(56, 189, 248, 0.44)',
        stageAura: 'rgba(56, 189, 248, 0.24)',
      };
    }

    function resizeCanvases() {
      if (!bgCanvas || !fgCanvas) return;
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      [bgCanvas, fgCanvas].forEach((c) => {
        c.width = Math.round(W * DPR);
        c.height = Math.round(H * DPR);
        c.style.width = W + 'px';
        c.style.height = H + 'px';
      });
      bgCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
      fgCtx.setTransform(DPR, 0, 0, DPR, 0, 0);

      if (dustMotes.length === 0) {
        for (let i = 0; i < 24; i++) {
          dustMotes.push({
            x: W * (0.24 + Math.random() * 0.52),
            y: Math.random() * H,
            r: 0.8 + Math.random() * 1.7,
            vy: -(6 + Math.random() * 13),
            vx: (Math.random() - 0.5) * 7,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.12 + Math.random() * 0.26,
          });
        }
      }
    }

    function emitTearSparks(x, y, count) {
      const cols = ['#FFFFFF', '#FEF08A', '#F472B6', '#38BDF8'];
      for (let i = 0; i < (count || 4); i++) {
        const ang = -Math.PI * 0.92 + Math.random() * Math.PI * 0.84;
        const spd = 70 + Math.random() * 190;
        sparks.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          r: 1.4 + Math.random() * 2.4,
          life: 0,
          maxLife: 0.34 + Math.random() * 0.32,
          col: cols[Math.floor(Math.random() * cols.length)],
        });
      }
    }

    function spawnRibbonFountain(mouthX, mouthY, mouthW, rarity) {
      const rayColor = rarity === 'SSR' ? '250, 204, 21' : rarity === 'SR' ? '192, 132, 252' : '56, 189, 248';
      for (let i = 0; i < 7; i++) {
        const spread = ((i / 6) - 0.5) * 0.96;
        beams.push({
          x: mouthX + spread * mouthW * 0.38,
          y: mouthY + 8,
          angle: -Math.PI / 2 + spread * 0.65,
          width: 34 + Math.random() * 44,
          len: Math.max(H * 0.72, 520),
          life: 0,
          maxLife: 1.75 + Math.random() * 0.45,
          color: i === 3 ? '255, 255, 255' : rayColor,
          alphaMax: i === 3 ? 0.28 : 0.20,
        });
      }

      const total = 36;
      for (let i = 0; i < total; i++) {
        const norm = ((i % 12) / 11) * 2 - 1;
        const waveIdx = Math.floor(i / 12);
        const waveDelay = waveIdx * 0.24 + (i % 12) * 0.018;
        const isForeground = i >= 30;
        const palette = (rarity === 'SSR' && i % 5 === 0)
          ? { front: '#FFE066', back: '#B47B06', hi: '#FFFBEB' }
          : RIBBON_PALETTES[i % RIBBON_PALETTES.length];

        const startX = mouthX + norm * (mouthW * 0.38) + (Math.random() - 0.5) * 14;
        const startY = mouthY + 8;
        const vx = norm * (155 + Math.random() * 165) + (Math.random() - 0.5) * 48;
        const vy = -(320 + (1 - Math.abs(norm) * 0.28) * 210 + Math.random() * 110);

        ribbons.push({
          layer: isForeground ? 'fg' : 'bg',
          age: -waveDelay,
          maxLife: 2.75 + Math.random() * 0.65,
          x: startX,
          y: startY,
          vx,
          vy,
          drag: 0.980,
          lift: -(68 + Math.random() * 62),
          baseWidth: isForeground ? (9 + Math.random() * 5) : (15 + Math.random() * 9),
          maxPts: isForeground ? 30 : 40,
          pts: [{ x: startX, y: startY }],
          waveFreq: 4.8 + Math.random() * 3.8,
          waveAmp: 16 + Math.random() * 22,
          wavePhase: Math.random() * Math.PI * 2,
          twistSpeed: 3.1 + Math.random() * 3.4,
          twistPitch: 0.21 + Math.random() * 0.14,
          twistOffset: Math.random() * Math.PI * 2,
          palette,
        });
      }

      for (let i = 0; i < 34; i++) {
        const ang = -Math.PI * 0.86 + Math.random() * Math.PI * 0.72;
        const spd = 160 + Math.random() * 360;
        sparks.push({
          x: mouthX + (Math.random() - 0.5) * mouthW * 0.7,
          y: mouthY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          r: 1.8 + Math.random() * 3.1,
          life: -Math.random() * 0.22,
          maxLife: 1.0 + Math.random() * 0.85,
          col: i % 3 === 0 ? '#FFFFFF' : (rarity === 'SSR' ? '#FDE047' : RIBBON_PALETTES[i % RIBBON_PALETTES.length].front),
        });
      }
    }

    function spawnRevealCelebration(cx, cy, rarity) {
      const ringCol = rarity === 'SSR' ? '#FDE047' : rarity === 'SR' ? '#D8B4FE' : '#7DD3FC';
      shockwaves.push({ x: cx, y: cy, r: 30, maxR: 290, life: 0, maxLife: 0.72, color: ringCol, lineW: 5 });
      if (rarity === 'SSR') {
        shockwaves.push({ x: cx, y: cy, r: 16, maxR: 370, life: -0.09, maxLife: 0.88, color: '#FFFFFF', lineW: 2.5 });
      }
      const count = rarity === 'SSR' ? 40 : rarity === 'SR' ? 28 : 22;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 150 + Math.random() * 310;
        const pal = (rarity === 'SSR' && i % 3 === 0)
          ? { front: '#FDE047', back: '#B45309' }
          : RIBBON_PALETTES[i % RIBBON_PALETTES.length];
        confetti.push({
          x: cx + (Math.random() - 0.5) * 40,
          y: cy + (Math.random() - 0.5) * 40,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 140,
          w: 7 + Math.random() * 6,
          h: 4.5 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
          tilt: Math.random() * Math.PI * 2,
          vtilt: 5 + Math.random() * 8,
          life: 0,
          maxLife: 1.55 + Math.random() * 0.8,
          front: pal.front,
          back: pal.back,
        });
      }
    }

    function drawSilkRibbon(c2d, rb) {
      const pts = rb.pts;
      if (pts.length < 3) return;
      const t = rb.age;
      const fadeIn = Math.min(1, t / 0.14);
      const fadeOut = rb.age > rb.maxLife * 0.68
        ? Math.max(0, 1 - (rb.age - rb.maxLife * 0.68) / (rb.maxLife * 0.32))
        : 1;
      const alpha = fadeIn * fadeOut;
      if (alpha <= 0.01) return;

      const n = pts.length;
      const spine = new Array(n);
      for (let i = 0; i < n; i++) {
        const frac = i / (n - 1);
        const p = pts[i];
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(n - 1, i + 1)];
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const dLen = Math.hypot(dx, dy) || 1;
        const nx = -dy / dLen;
        const ny = dx / dLen;
        const wave = Math.sin(t * rb.waveFreq - i * 0.38 + rb.wavePhase) * rb.waveAmp * (0.15 + frac * 0.85);
        spine[i] = { x: p.x + nx * wave, y: p.y + ny * wave, nx, ny, frac };
      }

      c2d.save();
      c2d.globalAlpha = alpha * (rb.layer === 'fg' ? 0.82 : 0.96);

      for (let i = 0; i < n - 1; i++) {
        const a = spine[i];
        const b = spine[i + 1];
        const taperA = Math.sin(Math.pow(a.frac, 0.72) * Math.PI) * 0.85 + 0.15;
        const taperB = Math.sin(Math.pow(b.frac, 0.72) * Math.PI) * 0.85 + 0.15;
        const twistA = t * rb.twistSpeed + i * rb.twistPitch + rb.twistOffset;
        const twistB = t * rb.twistSpeed + (i + 1) * rb.twistPitch + rb.twistOffset;
        const cosA = Math.cos(twistA);
        const cosB = Math.cos(twistB);
        const hwA = rb.baseWidth * 0.5 * taperA * (0.16 + 0.84 * Math.abs(cosA));
        const hwB = rb.baseWidth * 0.5 * taperB * (0.16 + 0.84 * Math.abs(cosB));

        const ax1 = a.x + a.nx * hwA, ay1 = a.y + a.ny * hwA;
        const ax2 = a.x - a.nx * hwA, ay2 = a.y - a.ny * hwA;
        const bx1 = b.x + b.nx * hwB, by1 = b.y + b.ny * hwB;
        const bx2 = b.x - b.nx * hwB, by2 = b.y - b.ny * hwB;

        const isFront = (cosA + cosB) >= 0;
        c2d.beginPath();
        c2d.moveTo(ax1, ay1);
        c2d.lineTo(bx1, by1);
        c2d.lineTo(bx2, by2);
        c2d.lineTo(ax2, ay2);
        c2d.closePath();

        const sheen = Math.pow(Math.abs((cosA + cosB) * 0.5), 1.6);
        c2d.fillStyle = isFront ? rb.palette.front : rb.palette.back;
        c2d.fill();

        if (isFront && sheen > 0.55) {
          c2d.fillStyle = rb.palette.hi;
          c2d.globalAlpha = alpha * (sheen - 0.52) * 0.75;
          c2d.fill();
          c2d.globalAlpha = alpha * (rb.layer === 'fg' ? 0.82 : 0.96);
        }
      }
      c2d.restore();
    }

    function stopRenderLoop() {
      if (fxRaf !== null) {
        cancelAnimationFrame(fxRaf);
        fxRaf = null;
      }
      fxLastTime = 0;
    }

    function startRenderLoop() {
      if (fxRaf !== null) return;
      fxLastTime = 0;
      const reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      function tick(now) {
        if (!overlay || !overlay.classList.contains('open')) {
          fxRaf = null;
          return;
        }
        if (!fxLastTime) fxLastTime = now;
        const dt = Math.min(0.04, (now - fxLastTime) / 1000);
        fxLastTime = now;

        // 1. 驱动双层物理特效画布
        if (bgCtx && fgCtx) {
          bgCtx.clearRect(0, 0, W, H);
          fgCtx.clearRect(0, 0, W, H);

          // 聚光灯微尘
          if (!reducedMotion) {
            bgCtx.save();
            for (const d of dustMotes) {
              d.y += d.vy * dt;
              d.x += (d.vx + Math.sin(now * 0.0008 + d.phase) * 6) * dt;
              if (d.y < -10) {
                d.y = H + 10;
                d.x = W * (0.24 + Math.random() * 0.52);
              }
              bgCtx.globalAlpha = d.alpha * (0.65 + 0.35 * Math.sin(now * 0.002 + d.phase));
              bgCtx.fillStyle = '#FFF5DC';
              bgCtx.beginPath();
              bgCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
              bgCtx.fill();
            }
            bgCtx.restore();
          }

          // 体积光柱
          for (let i = beams.length - 1; i >= 0; i--) {
            const b = beams[i];
            b.life += dt;
            if (b.life >= b.maxLife) { beams.splice(i, 1); continue; }
            const p = b.life / b.maxLife;
            const env = p < 0.2 ? (p / 0.2) : Math.pow(1 - (p - 0.2) / 0.8, 1.4);
            bgCtx.save();
            bgCtx.translate(b.x, b.y);
            bgCtx.rotate(b.angle);
            const grad = bgCtx.createLinearGradient(0, 0, b.len, 0);
            grad.addColorStop(0, `rgba(${b.color}, ${(b.alphaMax * env).toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(${b.color}, ${(b.alphaMax * 0.38 * env).toFixed(3)})`);
            grad.addColorStop(1, `rgba(${b.color}, 0)`);
            bgCtx.fillStyle = grad;
            bgCtx.beginPath();
            bgCtx.moveTo(0, -b.width * 0.16);
            bgCtx.lineTo(b.len, -b.width * (1.1 + p * 0.4));
            bgCtx.lineTo(b.len, b.width * (1.1 + p * 0.4));
            bgCtx.lineTo(0, b.width * 0.16);
            bgCtx.closePath();
            bgCtx.fill();
            bgCtx.restore();
          }

          // 3D 飘动丝绸彩带条
          for (let i = ribbons.length - 1; i >= 0; i--) {
            const rb = ribbons[i];
            rb.age += dt;
            if (rb.age < 0) continue;
            if (rb.age >= rb.maxLife) { ribbons.splice(i, 1); continue; }
            const damp = Math.pow(rb.drag, dt * 60);
            rb.vx *= damp;
            rb.vy = rb.vy * damp + rb.lift * dt;
            rb.x += rb.vx * dt;
            rb.y += rb.vy * dt;

            const head = rb.pts[0];
            if (!head || Math.hypot(rb.x - head.x, rb.y - head.y) > 5.5) {
              rb.pts.unshift({ x: rb.x, y: rb.y });
              if (rb.pts.length > rb.maxPts) rb.pts.pop();
            } else {
              head.x = rb.x;
              head.y = rb.y;
            }
            for (let k = 1; k < rb.pts.length; k++) {
              rb.pts[k].y += (rb.lift * 0.36) * dt;
            }
            drawSilkRibbon(rb.layer === 'fg' ? fgCtx : bgCtx, rb);
          }

          // 冲击波光环
          for (let i = shockwaves.length - 1; i >= 0; i--) {
            const sw = shockwaves[i];
            sw.life += dt;
            if (sw.life < 0) continue;
            if (sw.life >= sw.maxLife) { shockwaves.splice(i, 1); continue; }
            const p = sw.life / sw.maxLife;
            const ease = 1 - Math.pow(1 - p, 3);
            const r = sw.r + (sw.maxR - sw.r) * ease;
            fgCtx.save();
            fgCtx.strokeStyle = sw.color;
            fgCtx.globalAlpha = (1 - p) * 0.72;
            fgCtx.lineWidth = sw.lineW * (1 - p * 0.75);
            fgCtx.beginPath();
            fgCtx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
            fgCtx.stroke();
            fgCtx.restore();
          }

          // 撕口火花与星芒
          for (let i = sparks.length - 1; i >= 0; i--) {
            const s = sparks[i];
            s.life += dt;
            if (s.life < 0) continue;
            if (s.life >= s.maxLife) { sparks.splice(i, 1); continue; }
            const p = s.life / s.maxLife;
            s.vx *= Math.pow(0.95, dt * 60);
            s.vy = s.vy * Math.pow(0.96, dt * 60) + 180 * dt;
            s.x += s.vx * dt;
            s.y += s.vy * dt;

            fgCtx.save();
            fgCtx.globalAlpha = 1 - p;
            fgCtx.fillStyle = s.col;
            fgCtx.shadowColor = s.col;
            fgCtx.shadowBlur = 8;
            fgCtx.translate(s.x, s.y);
            const rad = s.r * (1 - p * 0.45);
            fgCtx.beginPath();
            fgCtx.moveTo(0, -rad * 1.9);
            fgCtx.quadraticCurveTo(0, 0, rad * 1.9, 0);
            fgCtx.quadraticCurveTo(0, 0, 0, rad * 1.9);
            fgCtx.quadraticCurveTo(0, 0, -rad * 1.9, 0);
            fgCtx.quadraticCurveTo(0, 0, 0, -rad * 1.9);
            fgCtx.fill();
            fgCtx.restore();
          }

          // 翻面 3D 金属彩纸
          for (let i = confetti.length - 1; i >= 0; i--) {
            const c = confetti[i];
            c.life += dt;
            if (c.life >= c.maxLife) { confetti.splice(i, 1); continue; }
            const p = c.life / c.maxLife;
            c.vx *= Math.pow(0.965, dt * 60);
            c.vy = c.vy * Math.pow(0.975, dt * 60) + 320 * dt;
            c.x += (c.vx + Math.sin(c.life * 6 + c.tilt) * 28) * dt;
            c.y += c.vy * dt;
            c.rot += c.vrot * dt;
            c.tilt += c.vtilt * dt;

            fgCtx.save();
            fgCtx.translate(c.x, c.y);
            fgCtx.rotate(c.rot);
            const flipScale = Math.cos(c.tilt);
            fgCtx.scale(1, Math.max(0.18, Math.abs(flipScale)));
            fgCtx.globalAlpha = p > 0.72 ? (1 - (p - 0.72) / 0.28) : 1;
            fgCtx.fillStyle = flipScale >= 0 ? c.front : c.back;
            fgCtx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
            fgCtx.restore();
          }
        }

        // 2. 驱动 3D 卡片姿态、全息衍射与微视差（卡背与卡面统一！）
        if (card3DBody && (phase === 'CARD_BACK' || phase === 'CARD_FRONT' || phase === 'FLIPPING')) {
          if (idleSwayEnabled && !pointerActive && phase !== 'FLIPPING' && !reducedMotion) {
            const elapsed = (now - swayStartAt) * 0.001;
            const ramp = Math.min(1, elapsed / 0.7);
            const ampX = phase === 'CARD_FRONT' ? 0.54 : 0.34;
            const ampY = phase === 'CARD_FRONT' ? 0.26 : 0.18;
            tiltTarget.nx = Math.sin(elapsed * 1.25) * ampX * ramp;
            tiltTarget.ny = Math.sin(elapsed * 0.85 + 0.8) * ampY * ramp;
            tiltTarget.sc = 1;
          }

          const ease = pointerActive ? 0.24 : 0.12;
          tiltCurr.nx += (tiltTarget.nx - tiltCurr.nx) * ease;
          tiltCurr.ny += (tiltTarget.ny - tiltCurr.ny) * ease;
          tiltCurr.sc += (tiltTarget.sc - tiltCurr.sc) * ease;

          const ry = tiltCurr.nx * 18;
          const rx = -tiltCurr.ny * 14;
          const totalY = flipAngle + ry;
          const visualAngle = showingFront ? (totalY - 180) : totalY;
          card3DBody.style.transform = `scale(${tiltCurr.sc.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${visualAngle.toFixed(2)}deg)`;

          const bgx = 50 + tiltCurr.nx * 54;
          const bgy = 50 + tiltCurr.ny * 54;
          const hue = Math.round(tiltCurr.nx * 68 + tiltCurr.ny * 34);
          const mag = Math.hypot(tiltCurr.nx, tiltCurr.ny);
          const holoOp = Math.min(0.84, 0.18 + mag * 0.82);
          const glareOp = Math.min(0.86, 0.12 + mag * 0.9);

          card3DBody.style.setProperty('--bgx', `${bgx.toFixed(1)}%`);
          card3DBody.style.setProperty('--bgy', `${bgy.toFixed(1)}%`);
          card3DBody.style.setProperty('--hue', `${hue}deg`);
          card3DBody.style.setProperty('--holo-op', holoOp.toFixed(3));
          card3DBody.style.setProperty('--glare-op', glareOp.toFixed(3));
          card3DBody.style.setProperty('--shx', `${Math.round(-tiltCurr.nx * 16)}px`);
          card3DBody.style.setProperty('--shy', `${Math.round(-tiltCurr.ny * 10)}px`);
          card3DBody.style.setProperty('--px', `${(tiltCurr.nx * 10).toFixed(2)}px`);
          card3DBody.style.setProperty('--py', `${(tiltCurr.ny * 8).toFixed(2)}px`);
        }

        fxRaf = requestAnimationFrame(tick);
      }
      fxRaf = requestAnimationFrame(tick);
    }

    function syncOverlayMuteUI() {
      if (!muteOverlayBtn) return;
      muteOverlayBtn.textContent = muted ? '🔇' : '🔊';
      muteOverlayBtn.classList.toggle('muted', muted);
      muteOverlayBtn.setAttribute('aria-label', muted ? '开启声音' : '静音');
    }

    function setStepIndicator(activeIdx, text) {
      if (stepTextEl) stepTextEl.textContent = text;
      if (stepDots) {
        stepDots.forEach((dot, i) => {
          dot.classList.toggle('done', i < activeIdx);
          dot.classList.toggle('active', i === activeIdx);
        });
      }
    }

    function setTearProgress(val, emitSparksFlag) {
      tearVal = Math.max(0, Math.min(1, val));
      packTilt.style.setProperty('--tear', tearVal.toFixed(4));
      tearZone.setAttribute('aria-valuenow', String(Math.round(tearVal * 100)));

      if (tearVal > 0.01) {
        packCavity.classList.add('visible');
        flapPeelPiece.classList.add('active');
        tearKnob.classList.remove('idle-pulse');
      } else {
        packCavity.classList.remove('visible');
        flapPeelPiece.classList.remove('active');
        tearKnob.classList.add('idle-pulse');
      }

      if (emitSparksFlag && tearVal > 0.02 && tearVal < 0.99) {
        const rect = tearZone.getBoundingClientRect();
        const sx = rect.left + 14 + tearVal * (rect.width - 28);
        const sy = rect.top + 57;
        emitTearSparks(sx, sy, 4);
      }
    }

    function updateCardTiltFromPointer(clientX, clientY, scale) {
      const rect = stageCenter.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));
      tiltTarget.nx = nx;
      tiltTarget.ny = ny;
      tiltTarget.sc = scale;
    }

    function ensureDom() {
      if (overlay) return;
      overlay = document.createElement('div');
      overlay.className = 'gr-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', '暗房聚光 3D 镭射卡包');
      overlay.innerHTML = `
        <div class="gr-ambient" id="grAmbient"></div>
        <div class="gr-rings" id="grRings">
          <div class="gr-ring r3"></div>
          <div class="gr-ring r1"></div>
          <div class="gr-ring r2"></div>
        </div>
        <canvas class="gr-fx-canvas" id="grBgFxCanvas" aria-hidden="true"></canvas>
        <canvas class="gr-fx-canvas" id="grFgFxCanvas" aria-hidden="true"></canvas>

        <div class="gr-studio-head">
          <div class="gr-step-cluster">
            <div class="gr-step-pill">
              <span class="gr-step-dots" id="grStepDots" aria-hidden="true">
                <span class="gr-step-dot active"></span>
                <span class="gr-step-dot"></span>
                <span class="gr-step-dot"></span>
                <span class="gr-step-dot"></span>
              </span>
              <span id="grStepText">沿封口向右慢慢撕开</span>
            </div>
          </div>
          <div class="gr-studio-brand">
            <strong>云书卡包<em>.</em></strong>
            <span>HOLOGRAPHIC / COLLECTION</span>
          </div>
          <div class="gr-head-tools">
            <button class="gr-studio-close" id="grMuteTop" type="button" title="声音开关" aria-label="声音开关">🔊</button>
            <button class="gr-studio-close" id="grCloseTop" type="button" title="关闭" aria-label="关闭">✕</button>
          </div>
        </div>

        <div class="gr-stage-center" id="grStageCenter">
          <div class="gr-pack-rig" id="grPackRig">
            <div class="gr-pack-tilt" id="grPackTilt">
              <div class="gr-pack-cavity" id="grPackCavity">
                <div class="gr-pack-inner-glow"></div>
              </div>
              <div class="gr-pack-front-shell" id="grPackFrontShell">
                <div class="gr-pack-pouch-body" id="grPackPouchBody">
                  <div class="gr-pack-foil-texture"></div>
                  <div class="gr-pack-foil-sweep"></div>
                  <div class="gr-pack-inner-line"></div>
                  <div class="gr-pack-crest-layer" id="grPackCrestLayer"></div>
                  <div class="gr-pack-layout">
                    <div>
                      <div class="gr-pack-title" id="grPackTitle"></div>
                      <span class="gr-pack-sub-pill" id="grPackSub"></span>
                    </div>
                    <div class="gr-pack-center-tag">MYSTERY FOIL PACK</div>
                    <div class="gr-pack-foot-meta">
                      <span>YUNSHU // HOLO</span>
                      <span>随机 1 张闪卡</span>
                    </div>
                  </div>
                </div>
                <div class="gr-pack-bottom-crimp"></div>
              </div>
              <div class="gr-tear-zone" id="grTearZone" role="slider" aria-label="向右拖动沿封口撕开卡包" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                <div class="gr-flap-intact">
                  <span class="gr-flap-guide-text">向右慢慢撕开封口 ▸▸</span>
                </div>
                <div class="gr-flap-peel-wrap" id="grFlapPeelWrap">
                  <div class="gr-flap-peel-piece" id="grFlapPeelPiece"></div>
                </div>
                <div class="gr-tear-seam-track">
                  <div class="gr-tear-seam-glow"></div>
                  <div class="gr-tear-knob idle-pulse" id="grTearKnob">✂</div>
                </div>
              </div>
            </div>
          </div>

          <div class="gr-card-rig" id="grCardRig">
            <div class="gr-card-3d-body rarity-R" id="grCard3DBody">
              <div class="gr-card-edge-flash" id="grCardEdgeFlash"></div>
              <article class="gr-collector-face gr-collector-back" id="grFaceBack" role="button" tabindex="0" aria-label="轻点卡片翻开闪卡">
                <div class="gr-frame-sheen"></div>
                <div class="gr-back-inner" id="grBackInner">
                  ${GUILLOCHE_SVG}
                  <div class="gr-back-top-plate">
                    <div class="gr-back-series-code" id="grBackSeriesCode"></div>
                    <div class="gr-back-rarity-pips" id="grBackRarityPips"></div>
                  </div>
                  <div class="gr-back-medallion-wrap">
                    <div class="gr-back-medallion-halo"></div>
                    ${ORBIT_RING_SVG}
                    <div class="gr-back-emblem-core" id="grBackEmblemCore"></div>
                  </div>
                  <div class="gr-back-bottom-plate">
                    <div class="gr-back-tap-cta" id="grBackTapCta">✨ 轻点卡片或横滑翻开</div>
                    <div class="gr-back-archive-foot" id="grBackArchiveFoot"></div>
                  </div>
                  <div class="gr-foil-clip">
                    <div class="gr-holo-rainbow"></div>
                    <div class="gr-holo-sparkle"></div>
                    <div class="gr-holo-glare"></div>
                  </div>
                </div>
              </article>

              <article class="gr-collector-face gr-collector-front" id="grFaceFront" data-no-speak="1" style="display:none;">
                <div class="gr-frame-sheen"></div>
                <div class="gr-front-art-window">
                  <img class="gr-front-art-img" id="grFrontArtImg" src="" alt="" decoding="async" />
                  <span class="gr-new-corner" id="grFrontBadgeLeft">NEW</span>
                  <span class="gr-variant-corner" id="grFrontBadgeRight"></span>
                  <div class="gr-foil-clip">
                    <div class="gr-holo-rainbow"></div>
                    <div class="gr-holo-sparkle"></div>
                    <div class="gr-holo-glare"></div>
                  </div>
                </div>
                <div class="gr-front-meta">
                  <div class="gr-front-meta-row">
                    <h3 class="gr-front-name" id="grFrontName"></h3>
                    <span class="gr-front-theme-tag" id="grFrontThemeTag"></span>
                  </div>
                  <p class="gr-front-desc" id="grFrontDesc"></p>
                  <div class="gr-front-foot">
                    <span id="grFrontNum"></span>
                    <span id="grFrontRarLabel"></span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>

        <div class="gr-studio-footer">
          <div class="gr-caption-line" id="grCaption"></div>
          <div class="gr-hud-dock" id="grDock"></div>
        </div>
      `;
      document.body.appendChild(overlay);

      ambientEl = overlay.querySelector('#grAmbient');
      ringsEl = overlay.querySelector('#grRings');
      bgCanvas = overlay.querySelector('#grBgFxCanvas');
      fgCanvas = overlay.querySelector('#grFgFxCanvas');
      bgCtx = bgCanvas.getContext('2d');
      fgCtx = fgCanvas.getContext('2d');
      stepDots = overlay.querySelectorAll('#grStepDots .gr-step-dot');
      stepTextEl = overlay.querySelector('#grStepText');
      muteOverlayBtn = overlay.querySelector('#grMuteTop');
      stageCenter = overlay.querySelector('#grStageCenter');
      captionEl = overlay.querySelector('#grCaption');
      dockEl = overlay.querySelector('#grDock');

      packRig = overlay.querySelector('#grPackRig');
      packTilt = overlay.querySelector('#grPackTilt');
      packCavity = overlay.querySelector('#grPackCavity');
      packFrontShell = overlay.querySelector('#grPackFrontShell');
      packPouchBody = overlay.querySelector('#grPackPouchBody');
      packCrestLayer = overlay.querySelector('#grPackCrestLayer');
      packTitleEl = overlay.querySelector('#grPackTitle');
      packSubEl = overlay.querySelector('#grPackSub');
      tearZone = overlay.querySelector('#grTearZone');
      flapPeelWrap = overlay.querySelector('#grFlapPeelWrap');
      flapPeelPiece = overlay.querySelector('#grFlapPeelPiece');
      tearKnob = overlay.querySelector('#grTearKnob');

      cardRig = overlay.querySelector('#grCardRig');
      card3DBody = overlay.querySelector('#grCard3DBody');
      cardEdgeFlash = overlay.querySelector('#grCardEdgeFlash');
      faceBack = overlay.querySelector('#grFaceBack');
      faceFront = overlay.querySelector('#grFaceFront');
      backInner = overlay.querySelector('#grBackInner');
      backSeriesCode = overlay.querySelector('#grBackSeriesCode');
      backRarityPips = overlay.querySelector('#grBackRarityPips');
      backEmblemCore = overlay.querySelector('#grBackEmblemCore');
      backTapCta = overlay.querySelector('#grBackTapCta');
      backArchiveFoot = overlay.querySelector('#grBackArchiveFoot');
      frontArtImg = overlay.querySelector('#grFrontArtImg');
      frontBadgeLeft = overlay.querySelector('#grFrontBadgeLeft');
      frontBadgeRight = overlay.querySelector('#grFrontBadgeRight');
      frontName = overlay.querySelector('#grFrontName');
      frontThemeTag = overlay.querySelector('#grFrontThemeTag');
      frontDesc = overlay.querySelector('#grFrontDesc');
      frontNum = overlay.querySelector('#grFrontNum');
      frontRarLabel = overlay.querySelector('#grFrontRarLabel');

      resizeCanvases();
      window.addEventListener('resize', () => {
        if (overlay && overlay.classList.contains('open')) resizeCanvases();
      });

      overlay.querySelector('#grCloseTop').addEventListener('click', close);
      muteOverlayBtn.addEventListener('click', () => {
        if (window.LabTTS && typeof window.LabTTS.toggleMute === 'function') {
          const m = window.LabTTS.toggleMute();
          window.LabSound.setMuted(m);
        } else {
          window.LabSound.toggleMute();
        }
        syncOverlayMuteUI();
      });
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) close();
      });

      // A. 顶部撕口：1:1 跟手物理拖动
      tearZone.addEventListener('pointerdown', (e) => {
        if (phase !== 'PACK_IDLE') return;
        e.stopPropagation();
        ensureCtx();
        tearDragging = true;
        tearStartX = e.clientX;
        tearLastX = e.clientX;
        tearOriginVal = tearVal;
        packTilt.classList.add('tracking');
        try { tearZone.setPointerCapture(e.pointerId); } catch (_) {}
      });

      tearZone.addEventListener('pointermove', (e) => {
        if (!tearDragging || phase !== 'PACK_IDLE') return;
        const rect = tearZone.getBoundingClientRect();
        const usableW = Math.max(150, rect.width - 28);
        const dx = e.clientX - tearStartX;
        const stepDx = Math.abs(e.clientX - tearLastX);
        tearLastX = e.clientX;

        const nextVal = Math.max(0, Math.min(1, tearOriginVal + dx / (usableW * 0.88)));
        if (nextVal > tearVal + 0.008) {
          playTearTick(nextVal, Math.min(1.6, 0.5 + stepDx / 8));
        }
        setTearProgress(nextVal, stepDx > 1.5);
        packTilt.style.setProperty('--pry', `${(nextVal * 7).toFixed(1)}deg`);

        if (nextVal >= 0.78) {
          tearDragging = false;
          packTilt.classList.remove('tracking');
          runAutoTear();
        }
      });

      function endTearDrag(e) {
        if (!tearDragging) return;
        tearDragging = false;
        packTilt.classList.remove('tracking');
        packTilt.style.setProperty('--pry', '0deg');
        if (phase !== 'PACK_IDLE') return;

        if (e && Math.abs(e.clientX - tearStartX) < 10) {
          runAutoTear();
          return;
        }
        if (tearVal < 0.78) {
          const fromVal = tearVal;
          const t0 = performance.now();
          captionEl.textContent = '再向右多拉一点，把封口完全撕开吧！';
          function springBack(now) {
            if (phase !== 'PACK_IDLE' || tearDragging) return;
            const p = Math.max(0, Math.min(1, (now - t0) / 260));
            setTearProgress(fromVal * (1 - p), false);
            if (p < 1) {
              const id = requestAnimationFrame(springBack);
              animRafIds.push(id);
            }
          }
          animRafIds.push(requestAnimationFrame(springBack));
        }
      }
      tearZone.addEventListener('pointerup', endTearDrag);
      tearZone.addEventListener('pointercancel', endTearDrag);

      // B. 盲袋主体悬停倾斜 + 点击袋身摇包验包（绝不误触秒拆！）
      packRig.addEventListener('pointermove', (e) => {
        if (phase !== 'PACK_IDLE' || tearDragging || e.pointerType !== 'mouse') return;
        const rect = stageCenter.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        packTilt.style.setProperty('--pry', `${(nx * 10).toFixed(1)}deg`);
        packTilt.style.setProperty('--prx', `${(-ny * 8).toFixed(1)}deg`);
      });
      packRig.addEventListener('pointerleave', () => {
        if (phase === 'PACK_IDLE' && !tearDragging) {
          packTilt.style.setProperty('--pry', '0deg');
          packTilt.style.setProperty('--prx', '0deg');
        }
      });
      packRig.addEventListener('click', (e) => {
        if (phase !== 'PACK_IDLE' || e.target.closest('#grTearZone')) return;
        doShakePack();
      });

      // C. 卡片 3D 倾斜赏玩 + 轻点/横滑翻面
      card3DBody.addEventListener('pointerdown', (e) => {
        if (phase !== 'CARD_BACK' && phase !== 'CARD_FRONT') return;
        ensureCtx();
        pointerActive = true;
        idleSwayEnabled = false;
        cardDownX = e.clientX;
        cardDownY = e.clientY;
        cardDownTime = performance.now();
        try { card3DBody.setPointerCapture(e.pointerId); } catch (_) {}
        updateCardTiltFromPointer(e.clientX, e.clientY, 1.035);
      });

      card3DBody.addEventListener('pointermove', (e) => {
        if (phase !== 'CARD_BACK' && phase !== 'CARD_FRONT') return;
        if (pointerActive) {
          updateCardTiltFromPointer(e.clientX, e.clientY, 1.035);
        } else if (e.pointerType === 'mouse') {
          idleSwayEnabled = false;
          updateCardTiltFromPointer(e.clientX, e.clientY, 1.02);
        }
      });

      function handleCardPointerUp(e) {
        if (!pointerActive) return;
        pointerActive = false;
        const dx = e.clientX - cardDownX;
        const dy = e.clientY - cardDownY;
        const dist = Math.hypot(dx, dy);
        const dt = performance.now() - cardDownTime;

        if (phase === 'CARD_BACK' && (dist < 18 || (Math.abs(dx) > 54 && dt < 420))) {
          flipCard(true, !hasRevealedOnce);
          return;
        }
        tiltTarget = { nx: 0, ny: 0, sc: 1 };
        later(() => {
          if (!pointerActive && (phase === 'CARD_BACK' || phase === 'CARD_FRONT')) {
            idleSwayEnabled = true;
            swayStartAt = performance.now();
          }
        }, 780);
      }
      card3DBody.addEventListener('pointerup', handleCardPointerUp);
      card3DBody.addEventListener('pointercancel', handleCardPointerUp);
      card3DBody.addEventListener('pointerleave', () => {
        if (!pointerActive && (phase === 'CARD_BACK' || phase === 'CARD_FRONT')) {
          tiltTarget = { nx: 0, ny: 0, sc: 1 };
          idleSwayEnabled = true;
          swayStartAt = performance.now();
        }
      });

      window.addEventListener('keydown', (e) => {
        if (!overlay || !overlay.classList.contains('open')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          close();
        }
      });
    }

    function populateDraw(drawResult) {
      currentDraw = drawResult;
      const { card: item, pack, count, isNew, inspectOnly, isPreview } = drawResult;
      const rt = rarityTheme(item.rarity);
      const bt = window.LabCards.getPackBackTheme
        ? window.LabCards.getPackBackTheme(pack.id)
        : { code: 'ARCHIVE · S01', badge: pack.name, bg: 'radial-gradient(circle at 50% 42%, #1D3E8A 0%, #08122E 100%)', svg: '' };
      const imgUrl = window.LabCards.resolveImg(item.img);

      // 后台预加载高清图
      const preImg = new Image();
      preImg.src = imgUrl;

      overlay.style.setProperty('--gr-aura-color', rt.auraColor);
      overlay.style.setProperty('--gr-aura-glow', rt.auraGlow);
      ambientEl.style.setProperty('--gr-stage-aura', pack.glow ? pack.glow.replace('0.48', '0.18') : rt.stageAura);
      ambientEl.classList.remove('surge');
      ringsEl.classList.remove('pulse');

      // 装配铝箔盲袋
      packTilt.style.setProperty('--pack-grad', pack.foilGrad);
      packTitleEl.textContent = pack.name;
      packSubEl.textContent = `${pack.subtitle} · 典藏盲袋`;
      packCrestLayer.innerHTML = bt.svg;

      // 装配统一精装实体卡背与卡面
      card3DBody.className = `gr-card-3d-body rarity-${item.rarity}`;
      backInner.style.background = bt.bg;
      backSeriesCode.textContent = bt.code;
      backRarityPips.textContent = rt.pips;
      backEmblemCore.innerHTML = bt.svg;
      backArchiveFoot.textContent = `${pack.name} · ${bt.badge}`;
      backTapCta.style.display = '';

      frontArtImg.src = imgUrl;
      frontArtImg.alt = item.name;
      if (isPreview) {
        frontBadgeLeft.className = 'gr-preview-corner';
        frontBadgeLeft.textContent = '试拆体验';
      } else if (inspectOnly) {
        frontBadgeLeft.className = 'gr-dup-corner';
        frontBadgeLeft.textContent = `已收藏 ×${count || 1}`;
      } else if (isNew) {
        frontBadgeLeft.className = 'gr-new-corner';
        frontBadgeLeft.textContent = 'NEW';
      } else {
        frontBadgeLeft.className = 'gr-dup-corner';
        frontBadgeLeft.textContent = `×${count}`;
      }
      frontBadgeRight.textContent = rt.variant;
      frontName.textContent = item.name;
      frontThemeTag.textContent = pack.name;
      frontDesc.textContent = `${item.title} · ${bt.badge}`;
      frontNum.textContent = `NO. ${String(item.num).padStart(3, '0')}/${String(pack.cards.length).padStart(3, '0')}`;
      frontRarLabel.textContent = rt.pips;
    }

    function resetStageVisuals() {
      ribbons = [];
      beams = [];
      shockwaves = [];
      confetti = [];
      sparks = [];

      showingFront = false;
      hasRevealedOnce = false;
      flipAngle = 0;
      tiltTarget = { nx: 0, ny: 0, sc: 1 };
      tiltCurr = { nx: 0, ny: 0, sc: 1 };
      pointerActive = false;
      idleSwayEnabled = false;
      tearDragging = false;

      faceBack.style.display = 'flex';
      faceFront.style.display = 'none';
      cardEdgeFlash.style.opacity = '0';

      packRig.classList.remove('inactive', 'shaking', 'pack-enter');
      packRig.style.opacity = '1';
      packFrontShell.classList.remove('drop-away');
      flapPeelWrap.classList.remove('fly-off');
      flapPeelWrap.style.transform = '';
      flapPeelWrap.style.opacity = '';
      tearZone.classList.remove('locked');
      tearKnob.classList.remove('hidden');
      packTilt.style.setProperty('--prx', '0deg');
      packTilt.style.setProperty('--pry', '0deg');
      packTilt.style.setProperty('--psc', '1');
      setTearProgress(0, false);

      cardRig.classList.remove('elevated');
      cardRig.style.transition = 'none';
      cardRig.style.opacity = '0';
      cardRig.style.transform = 'translateY(16px) scale(0.84)';
      card3DBody.style.transform = 'scale(1) rotateX(0deg) rotateY(0deg)';
    }

    function startBoosterSequence(drawResult) {
      clearPending();
      resetStageVisuals();
      populateDraw(drawResult);
      syncOverlayMuteUI();

      const { pack, isPreview } = drawResult;
      const stats = window.LabCards.getStats();
      const onAlbumPage = /cards\.html/.test(location.pathname);

      phase = 'PACK_IDLE';
      void packRig.offsetWidth;
      packRig.classList.add('pack-enter');

      setStepIndicator(0, isPreview ? '试拆体验 · 沿封口向右撕开' : '沿封口向右慢慢撕开');
      captionEl.textContent = isPreview
        ? `试拆体验（不入册）· 按住虚线向右划开 ${pack.name} 盲袋`
        : `按住顶部虚线向右划开 · 内含 1 张${pack.name}闪卡`;

      dockEl.innerHTML = `
        ${!onAlbumPage ? `<a class="gr-hud-btn" href="${albumHref()}">典藏册 ${stats.uniqueCount}/${stats.totalCards}</a>` : ''}
        <button class="gr-hud-btn" id="grShakeBtn" type="button">🔔 摇包验包</button>
        <button class="gr-hud-btn primary" id="grTearBtn" type="button">✂️ 慢慢撕开封口</button>
      `;
      dockEl.querySelector('#grShakeBtn').addEventListener('click', doShakePack);
      dockEl.querySelector('#grTearBtn').addEventListener('click', runAutoTear);
    }

    function startDirectInspect(drawResult) {
      clearPending();
      resetStageVisuals();
      populateDraw(drawResult);
      syncOverlayMuteUI();

      const rt = rarityTheme(drawResult.card.rarity);
      ambientEl.style.setProperty('--gr-stage-aura', rt.stageAura);
      ambientEl.classList.add('surge');

      packRig.classList.add('inactive');
      packRig.style.opacity = '0';
      packFrontShell.classList.add('drop-away');

      cardRig.classList.add('elevated');
      cardRig.style.opacity = '1';
      cardRig.style.transform = 'translateY(0px) scale(1)';

      hasRevealedOnce = true;
      showingFront = true;
      flipAngle = 180;
      faceBack.style.display = 'none';
      faceFront.style.display = 'flex';
      enterCardFrontPhase();
    }

    function doShakePack() {
      if (phase !== 'PACK_IDLE' || !currentDraw) return;
      ensureCtx();
      const rt = rarityTheme(currentDraw.card.rarity);

      packRig.classList.remove('shaking');
      void packRig.offsetWidth;
      packRig.classList.add('shaking');
      playPackShake(currentDraw.card.rarity);

      packCavity.classList.add('visible');
      packTilt.style.setProperty('--tear', '0.12');
      ambientEl.style.setProperty('--gr-stage-aura', rt.stageAura);
      captionEl.textContent = `验包感应：封口透出【${rt.sense}】· 沿顶部向右慢慢撕开`;

      later(() => {
        if (phase === 'PACK_IDLE' && tearVal < 0.02) {
          packCavity.classList.remove('visible');
          packTilt.style.setProperty('--tear', '0');
        }
      }, 720);
    }

    function runAutoTear() {
      if (phase !== 'PACK_IDLE' || !currentDraw) return;
      ensureCtx();
      phase = 'AUTO_TEAR';
      tearZone.classList.add('locked');

      setStepIndicator(1, '正在沿着封口一寸寸撕开...');
      captionEl.textContent = '滋啦… 铝箔封口正从左向右缓缓卷开';
      dockEl.innerHTML = `<button class="gr-hud-btn" disabled type="button">✨ 正在撕开封口...</button>`;

      packTilt.style.setProperty('--psc', '1.03');
      const durationMs = 1150;
      const startT = performance.now();
      const startVal = tearVal;

      function step(now) {
        if (phase !== 'AUTO_TEAR') return;
        const t = Math.max(0, Math.min(1, (now - startT) / durationMs));
        const eased = t < 0.82
          ? Math.pow(t / 0.82, 1.12) * 0.86
          : 0.86 + Math.pow((t - 0.82) / 0.18, 0.72) * 0.14;
        const v = startVal + (1 - startVal) * eased;
        setTearProgress(v, true);
        packTilt.style.setProperty('--pry', `${(v * 6.5).toFixed(1)}deg`);
        playTearTick(v, 0.9 + t * 0.5);

        if (t < 1) {
          animRafIds.push(requestAnimationFrame(step));
        } else {
          completeTearAndErupt();
        }
      }
      animRafIds.push(requestAnimationFrame(step));
    }

    function completeTearAndErupt() {
      if (!currentDraw) return;
      phase = 'RIBBON_EMERGE';
      tearZone.classList.add('locked');
      setTearProgress(1, false);
      tearKnob.classList.add('hidden');
      packTilt.style.setProperty('--pry', '0deg');

      const rt = rarityTheme(currentDraw.card.rarity);
      flapPeelWrap.classList.add('fly-off');
      ambientEl.style.setProperty('--gr-stage-aura', rt.stageAura);
      ambientEl.classList.add('surge');
      ringsEl.classList.add('pulse');
      playRibbonBurst(currentDraw.card.rarity);

      packTilt.style.setProperty('--psc', '0.97');
      later(() => { packTilt.style.setProperty('--psc', '1'); }, 220);

      const pouchRect = packPouchBody.getBoundingClientRect();
      spawnRibbonFountain(
        pouchRect.left + pouchRect.width * 0.5,
        pouchRect.top + 4,
        pouchRect.width,
        currentDraw.card.rarity
      );

      setStepIndicator(1, '虹彩丝带腾空飞舞');
      captionEl.textContent = '全息彩带冲天而起，神秘闪卡即将从袋中升出…';
      dockEl.innerHTML = `<button class="gr-hud-btn" disabled type="button">🌈 彩带飞舞中...</button>`;

      // 留足 950ms 观赏彩带冲天，再让卡片从撕开的铝箔袋口缓缓探头抽出
      later(() => {
        if (phase !== 'RIBBON_EMERGE') return;
        playCardEmerge();
        cardRig.style.opacity = '1';
        cardRig.style.transition = 'transform 880ms cubic-bezier(0.22, 0.92, 0.28, 1), opacity 0.28s ease';
        cardRig.style.transform = 'translateY(-118px) scale(0.94)';
      }, 950);

      // 空铝箔袋向下沉降退场，卡片抬升至主角层级居中落位
      later(() => {
        if (phase !== 'RIBBON_EMERGE') return;
        packFrontShell.classList.add('drop-away');
        packCavity.classList.remove('visible');
        packRig.classList.add('inactive');

        cardRig.classList.add('elevated');
        cardRig.style.transition = 'transform 800ms cubic-bezier(0.2, 1.06, 0.3, 1)';
        cardRig.style.transform = 'translateY(0px) scale(1)';
      }, 1820);

      // 稳稳进入悬念卡背阶段
      later(() => {
        if (phase !== 'RIBBON_EMERGE') return;
        packRig.style.opacity = '0';
        enterCardBackPhase();
      }, 2580);
    }

    function enterCardBackPhase() {
      if (!currentDraw) return;
      phase = 'CARD_BACK';
      showingFront = false;
      flipAngle = 0;
      idleSwayEnabled = true;
      swayStartAt = performance.now();

      cardRig.classList.add('elevated');
      cardRig.style.opacity = '1';
      cardRig.style.transform = 'translateY(0px) scale(1)';
      faceBack.style.display = 'flex';
      faceFront.style.display = 'none';
      backTapCta.style.display = '';

      const { pack, card, isPreview } = currentDraw;
      const rt = rarityTheme(card.rarity);
      const stats = window.LabCards.getStats();

      setStepIndicator(2, isPreview ? '试拆体验 · 轻点卡背翻开' : '精装卡背 · 轻点翻开');
      captionEl.textContent = `${pack.name} 专属精装卡背 · ${rt.label} · 轻点揭晓闪卡`;
      dockEl.innerHTML = `
        <span class="gr-hud-btn" style="cursor:default;">${isPreview ? '试拆体验（不入册）' : `典藏册 ${stats.uniqueCount}/${stats.totalCards}`}</span>
        <button class="gr-hud-btn gold" id="grFlipNowBtn" type="button">✨ 翻开实体闪卡</button>
      `;
      dockEl.querySelector('#grFlipNowBtn').addEventListener('click', () => flipCard(true, !hasRevealedOnce));
    }

    function flipCard(toFront, withCelebration) {
      if (phase === 'FLIPPING' || !currentDraw) return;
      ensureCtx();
      phase = 'FLIPPING';
      idleSwayEnabled = false;
      pointerActive = false;
      tiltTarget = { nx: 0, ny: 0, sc: 1 };

      const startAngle = showingFront ? 180 : 0;
      const endAngle = toFront ? 180 : 0;
      const dir = toFront ? 1 : -1;
      let swapped = false;

      playFlipWhoosh();

      const windupMs = 135;
      const spinMs = withCelebration ? 680 : 560;
      const t0 = performance.now();

      function animateFlip(now) {
        const elapsed = Math.max(0, now - t0);
        if (elapsed < windupMs) {
          const p = elapsed / windupMs;
          const ease = Math.sin(p * Math.PI * 0.5);
          flipAngle = startAngle - dir * 16 * ease;
          tiltCurr.sc = 1 - 0.03 * ease;
          animRafIds.push(requestAnimationFrame(animateFlip));
          return;
        }

        const sp = Math.max(0, Math.min(1, (elapsed - windupMs) / spinMs));
        const c1 = 1.38;
        const c3 = c1 + 1;
        const eased = 1 + c3 * Math.pow(sp - 1, 3) + c1 * Math.pow(sp - 1, 2);
        const windStart = startAngle - dir * 16;
        flipAngle = windStart + (endAngle - windStart) * eased;
        tiltCurr.sc = 1 + Math.sin(sp * Math.PI) * 0.085;

        const distTo90 = Math.abs(flipAngle - 90);
        if (distTo90 < 22) {
          cardEdgeFlash.style.opacity = Math.pow(1 - distTo90 / 22, 1.8).toFixed(3);
        } else {
          cardEdgeFlash.style.opacity = '0';
        }

        if (!swapped && ((toFront && flipAngle >= 90) || (!toFront && flipAngle <= 90))) {
          swapped = true;
          showingFront = toFront;
          faceBack.style.display = toFront ? 'none' : 'flex';
          faceFront.style.display = toFront ? 'flex' : 'none';
          if (toFront && withCelebration) {
            hasRevealedOnce = true;
            const rect = card3DBody.getBoundingClientRect();
            spawnRevealCelebration(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, currentDraw.card.rarity);
            playRevealFanfare(currentDraw.card.rarity);
            if (!currentDraw.isPreview && !currentDraw.inspectOnly) {
              window.dispatchEvent(new CustomEvent('lab-card-collected', { detail: currentDraw }));
            }
          }
        }

        if (sp < 1) {
          animRafIds.push(requestAnimationFrame(animateFlip));
        } else {
          flipAngle = endAngle;
          tiltCurr.sc = 1;
          cardEdgeFlash.style.opacity = '0';
          if (toFront) {
            enterCardFrontPhase();
          } else {
            phase = 'CARD_BACK';
            idleSwayEnabled = true;
            swayStartAt = performance.now();
            backTapCta.style.display = 'none';
            setStepIndicator(3, '卡背细节对照 · 与正面同框同材质');
            updateRevealedHUD(false);
          }
        }
      }
      animRafIds.push(requestAnimationFrame(animateFlip));
    }

    function enterCardFrontPhase() {
      if (!currentDraw) return;
      phase = 'CARD_FRONT';
      showingFront = true;
      flipAngle = 180;
      idleSwayEnabled = true;
      swayStartAt = performance.now();

      const { card: item, isPreview } = currentDraw;
      setStepIndicator(3, isPreview ? '试拆体验（不入册）· 拖动赏玩' : '闪卡已揭晓 · 拖动赏玩');
      captionEl.innerHTML = `<span class="gr-quote-bar gr-tip-box">${item.name}：${item.line}</span>`;
      updateRevealedHUD(true);
    }

    function updateRevealedHUD(isOnFront) {
      if (!currentDraw) return;
      const { inspectOnly, isPreview } = currentDraw;
      const stats = window.LabCards.getStats();
      const onAlbumPage = /cards\.html/.test(location.pathname);

      if (isPreview) {
        dockEl.innerHTML = `
          <button class="gr-hud-btn" id="grToggleSideBtn" type="button">🔄 ${isOnFront ? '翻看卡背' : '翻回正面'}</button>
          <button class="gr-hud-btn" id="grRetryPreviewBtn" type="button">✨ 再试拆一包</button>
          <button class="gr-hud-btn primary" id="grDoneBtn" type="button">关闭（不入册）</button>
        `;
        dockEl.querySelector('#grToggleSideBtn').addEventListener('click', () => flipCard(!showingFront, false));
        dockEl.querySelector('#grRetryPreviewBtn').addEventListener('click', () => {
          const nextRes = window.LabCards.drawOne(lastShowOpts?.packId, { save: false });
          startBoosterSequence(nextRes);
        });
        dockEl.querySelector('#grDoneBtn').addEventListener('click', close);
      } else {
        dockEl.innerHTML = `
          <button class="gr-hud-btn" id="grToggleSideBtn" type="button">🔄 ${isOnFront ? '翻看卡背' : '翻回正面'}</button>
          ${!onAlbumPage ? `<a class="gr-hud-btn" href="${albumHref()}">典藏册 ${stats.uniqueCount}/${stats.totalCards}</a>` : ''}
          <button class="gr-hud-btn primary" id="grDoneBtn" type="button">${inspectOnly ? '返回展示台' : '收入典藏册 · 继续'}</button>
        `;
        dockEl.querySelector('#grToggleSideBtn').addEventListener('click', () => flipCard(!showingFront, false));
        dockEl.querySelector('#grDoneBtn').addEventListener('click', close);
      }
    }

    function close() {
      clearPending();
      stopRenderLoop();
      phase = 'IDLE';
      if (!overlay) return;
      overlay.classList.remove('open');
      const cb = currentOnClose;
      currentOnClose = null;
      if (typeof cb === 'function') cb();
    }

    function isOpen() {
      return !!(overlay && overlay.classList.contains('open'));
    }

    function show(custom) {
      const now = Date.now();
      if (!custom?.force && now - lastShowAt < 1200) return false;
      if (!custom?.force && (isOpen() || document.querySelector('.modal-backdrop.open'))) return false;
      clearPending();
      lastShowAt = now;
      lastShowOpts = custom || {};
      currentOnClose = custom?.onClose || null;

      ensureDom();
      overlay.classList.add('open');
      resizeCanvases();
      startRenderLoop();

      if (window.LabCards && typeof window.LabCards.drawOne === 'function') {
        const result = window.LabCards.drawOne(custom?.packId, { save: !custom?.preview });
        startBoosterSequence(result);
      }
      return true;
    }

    function inspectCard({ card: item, pack, count }) {
      clearPending();
      ensureDom();
      currentOnClose = null;
      overlay.classList.add('open');
      resizeCanvases();
      startRenderLoop();
      startDirectInspect({ card: item, pack, count, isNew: false, inspectOnly: true });
    }

    return { show, close, inspectCard, isOpen };
  })();

  window.LabGlassReward = GlassReward;

  window.LabSound = {
    unlock,
    isMuted: () => muted,
    setMuted: (val) => {
      muted = !!val;
      localStorage.setItem('lab_sfx_muted', muted ? '1' : '0');
    },
    toggleMute: () => {
      muted = !muted;
      localStorage.setItem('lab_sfx_muted', muted ? '1' : '0');
      return muted;
    },
    pop: () => {
      tone(420, 0, 0.09, 'sine', 0.12);
      tone(620, 0.05, 0.09, 'sine', 0.1);
    },
    chime: () => {
      tone(523.25, 0, 0.14, 'triangle', 0.14);
      tone(659.25, 0.09, 0.18, 'triangle', 0.14);
    },
    /**
     * 答对题目欢呼音效 + 几率触发拆包（返回 true 表示本次命中拆包，调用方可等待 onClose 再切下一题）
     */
    win: (opts) => {
      tone(523.25, 0, 0.13, 'triangle', 0.15);
      tone(659.25, 0.11, 0.13, 'triangle', 0.15);
      tone(783.99, 0.22, 0.15, 'triangle', 0.15);
      tone(1046.5, 0.34, 0.28, 'triangle', 0.16);

      if (opts && opts.showCard === false) return false;
      if (!window.LabCards) return false;

      // 主动试拆一包（force: true）：100% 立即弹出
      if (opts && opts.force) {
        setTimeout(() => GlassReward.show(opts), 180);
        return true;
      }

      // 答题自然触发：10 次约出 1~2 次，且严格等待当前语音读完、业务动画落定后再弹拆包
      if (GlassReward.isOpen() || document.querySelector('.modal-backdrop.open')) return false;
      if (!shouldTriggerLuckyPack()) return false;

      const openAfterVoice = () => {
        const trigger = () => {
          setTimeout(() => {
            if (!GlassReward.isOpen() && !document.querySelector('.modal-backdrop.open')) {
              GlassReward.show(opts);
            } else if (opts && typeof opts.onClose === 'function') {
              opts.onClose();
            }
          }, 480);
        };
        if (window.LabTTS && typeof window.LabTTS.whenIdle === 'function') {
          window.LabTTS.whenIdle(trigger, 12000);
        } else {
          trigger();
        }
      };

      // 先让出 360ms，确保同一事件中紧接着调用的 say()/LabTTS.play() 已进入播报态
      setTimeout(openAfterVoice, 360);
      return true;
    },
    bounce: () => {
      tone(280, 0, 0.12, 'sine', 0.12);
      tone(220, 0.08, 0.14, 'sine', 0.1);
    },
    magic: () => {
      tone(587.33, 0, 0.1, 'sine', 0.12);
      tone(880, 0.07, 0.12, 'sine', 0.14);
      tone(1174.66, 0.15, 0.24, 'triangle', 0.16);
      tone(1567.98, 0.25, 0.28, 'triangle', 0.14);
    },
  };

  window.addEventListener('pointerdown', unlock, { once: true, passive: true });
})();
