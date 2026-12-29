/**
 * 轻量 Web Audio 拟真 Foley 音效 + 暗房聚光 3D 实体镭射卡包连续剧场系统（3连发升级版）
 * - 几率触发：答对题目约 10 次触发 1~2 次（最少间隔 3 题防刷屏，第 9 题保底触发一次），点「试拆一包」100% 触发
 * - 绝不抢话：答对题目后自动等待当前语音朗读与业务动画结束再优雅弹出拆包
 * - Phase 1 锯齿撕口 + 银色铝箔背面卷边 + 撕口火花与铝箔滋啦声（1:1 跟手拖动 / 摇包验包 / 自动撕开）
 * - Phase 2 光爆爆发：全屏白金光爆 + 体积旋转圣光射线 + 36 条 3D 丝绸飘带喷泉 + 破空声效
 * - Phase 3 130ms 级联飞出 → 3D 扇形发牌（3 张卡按稀有度升序排布，稀有卡/指定卡永远压轴 Slot #3）
 * - Phase 4 引导翻卡（先翻前两张，压轴稀有卡升至主舞台最后翻）+ SSR 蓄力/金光爆/专属特效/礼花/三连切换赏玩 + LabHolo 陀螺仪联动
 */
(function () {
  let ctx = null;
  let noiseBuffer = null;
  let lastTickTime = 0;
  let muted = localStorage.getItem('lab_sfx_muted') === '1';

  const DROP_COUNTER_KEY = 'lab_win_since_pack_v1';
  const COLLECTION_KEY = 'lab_card_collection_v1';
  const RARITY_RANK = { R: 1, SR: 2, SSR: 3 };

  function safeNum(v, fallback, minV, maxV) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    let out = n;
    if (minV !== undefined) out = Math.max(minV, out);
    if (maxV !== undefined) out = Math.min(maxV, out);
    return out;
  }

  function isReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function foilTypeForRarity(rarity) {
    if (rarity === 'SSR') return 'etched';
    if (rarity === 'SR') return 'reverse-holo';
    return 'holo';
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

  // 摇包：真实铝箔袋揉搓沙沙声 + 最高稀有度微光回响
  function playPackShake(rarity) {
    noiseBurst(0.00, 0.11, 3400, 4800, 3.2, 0.14);
    noiseBurst(0.14, 0.12, 4200, 2600, 2.8, 0.15);
    noiseBurst(0.28, 0.10, 3000, 5200, 3.5, 0.12);
    noiseBurst(0.42, 0.09, 3800, 2800, 3.0, 0.09);
    if (rarity === 'SSR') {
      tone(880, 0.12, 0.32, 'sine', 0.065);
      tone(1318.5, 0.22, 0.38, 'triangle', 0.075);
      tone(1760, 0.32, 0.32, 'sine', 0.045);
    } else if (rarity === 'SR') {
      tone(740, 0.12, 0.28, 'sine', 0.055);
      tone(987.8, 0.22, 0.30, 'sine', 0.06);
    } else {
      tone(587.3, 0.14, 0.26, 'sine', 0.05);
    }
  }

  // 实时逐寸撕口颗粒声（铝箔滋-咔-滋 + 火花脆响）
  function playTearTick(progress, speedFactor) {
    const c = ensureCtx();
    if (!c) return;
    const now = performance.now();
    if (now - lastTickTime < 38) return;
    lastTickTime = now;

    const p = safeNum(progress, 0.5, 0, 1);
    const spd = safeNum(speedFactor, 1, 0.4, 1.6);
    const baseFreq = 2600 + p * 2600 + (Math.random() * 640 - 320);
    noiseBurst(0, 0.065, baseFreq, baseFreq * 1.4, 3.8, 0.135 * spd);
    noiseBurst(0.012, 0.038, 6200, 3400, 5.2, 0.09 * spd);
    tone(300 + p * 520, 0, 0.08, 'sine', 0.03 * spd);
    if (Math.random() < 0.45) {
      tone(1600 + p * 1800, 0.008, 0.045, 'triangle', 0.022 * spd);
    }
  }

  // Phase 2 光爆爆发：封口脆断 + 空气光波冲击 + 彩带破空呼啸 + 虹彩晶莹升调
  function playLightBurst(rarity) {
    noiseBurst(0.00, 0.075, 5200, 1800, 1.9, 0.24);
    tone(148, 0.01, 0.38, 'sine', 0.22, 42);
    noiseBurst(0.03, 0.85, 380, 2800, 1.3, 0.17);
    noiseBurst(0.22, 0.78, 1700, 620, 1.8, 0.09);
    const notes = rarity === 'SSR'
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0]
      : rarity === 'SR'
        ? [493.88, 659.25, 739.99, 987.77, 1318.5, 1479.98]
        : [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((f, idx) => {
      tone(f, 0.05 + idx * 0.065, 0.56, idx % 2 === 0 ? 'sine' : 'triangle', 0.085);
    });
  }

  // 兼容旧名
  function playRibbonBurst(rarity) {
    playLightBurst(rarity);
  }

  // Phase 3 级联飞出单卡发牌音效（0ms / 130ms / 260ms 音高递增）
  function playCardDeal(slotIndex) {
    const idx = safeNum(slotIndex, 0, 0, 5);
    const pitchMul = 1 + idx * 0.16;
    noiseBurst(0.0, 0.19, 720 * pitchMul, 2600 * pitchMul, 1.9, 0.12);
    tone(330 * pitchMul, 0.01, 0.16, 'sine', 0.075, 520 * pitchMul);
    tone(660 * pitchMul, 0.04, 0.22, 'triangle', 0.055, 880 * pitchMul);
  }

  // 卡片从撕开的袋口丝滑抽出
  function playCardEmerge() {
    noiseBurst(0.0, 0.34, 900, 2200, 2.4, 0.065);
    tone(392, 0.05, 0.38, 'sine', 0.06, 523.25);
    tone(587.33, 0.12, 0.44, 'triangle', 0.055, 783.99);
  }

  // 3D 翻面甩卡风声
  function playFlipWhoosh() {
    noiseBurst(0.0, 0.26, 480, 2100, 1.5, 0.14);
    tone(320, 0.02, 0.18, 'sine', 0.07, 680);
  }

  // 压轴提醒轻敲声（先翻前两张）
  function playHintPulse() {
    tone(440, 0, 0.09, 'sine', 0.08, 370);
    tone(523.25, 0.07, 0.12, 'triangle', 0.07);
  }

  // SSR 压轴 240ms 蓄力拉升音效
  function playSSRChargeUp() {
    tone(220, 0.0, 0.24, 'triangle', 0.10, 660);
    tone(440, 0.02, 0.22, 'sine', 0.08, 1318.5);
    noiseBurst(0.0, 0.24, 600, 4200, 2.1, 0.09);
  }

  // 揭晓分级礼赞音效（多层 SSR 史诗交响号角 + 星芒钟琴）
  function playRevealFanfare(rarity) {
    if (rarity === 'SSR') {
      // 1. 低频次低音重击
      tone(74, 0.0, 0.58, 'sine', 0.26, 36);
      tone(130.81, 0.01, 0.68, 'triangle', 0.15, 130.81);
      tone(196.0, 0.03, 0.62, 'triangle', 0.12);
      // 2. 光瀑空气脉冲
      noiseBurst(0.01, 0.42, 1200, 4800, 1.4, 0.11);
      // 3. 华丽上行大九和弦琶音
      const chord = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.5, 1567.98, 2093.0];
      chord.forEach((f, i) => {
        tone(f, 0.02 + i * 0.048, 0.78, i > 3 ? 'sine' : 'triangle', 0.11);
      });
      // 4. 高频水晶星尘余韵
      [2093.0, 2637.0, 3135.96, 4186.0].forEach((f, i) => {
        tone(f, 0.34 + i * 0.075, 0.42, 'sine', 0.048);
      });
    } else if (rarity === 'SR') {
      tone(146.83, 0.0, 0.36, 'sine', 0.14, 110);
      const chord = [440, 554.37, 659.25, 880, 1108.73, 1318.5];
      chord.forEach((f, i) => {
        tone(f, 0.02 + i * 0.056, 0.56, 'triangle', 0.095);
      });
      tone(1760, 0.32, 0.34, 'sine', 0.045);
    } else {
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((f, i) => {
        tone(f, 0.02 + i * 0.06, 0.44, 'sine', 0.092);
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

  // ============================================================================
  // 3连发卡包抽取引擎（优先调用 LabCards.drawPack，无缝回退 drawOne × 3，稀有卡永远压轴！）
  // ============================================================================
  function sortPackDrawsRarestLast(draws, forceCardId) {
    const indexed = draws.map((d, i) => ({ d, i }));
    indexed.sort((a, b) => {
      const aForced = forceCardId && a.d.card && a.d.card.id === forceCardId ? 1 : 0;
      const bForced = forceCardId && b.d.card && b.d.card.id === forceCardId ? 1 : 0;
      if (aForced !== bForced) return aForced - bForced;

      const ra = RARITY_RANK[(a.d.card && a.d.card.rarity) || 'R'] || 1;
      const rb = RARITY_RANK[(b.d.card && b.d.card.rarity) || 'R'] || 1;
      if (ra !== rb) return ra - rb;

      const na = a.d.isNew ? 1 : 0;
      const nb = b.d.isNew ? 1 : 0;
      if (na !== nb) return na - nb;

      return a.i - b.i;
    });
    return indexed.map((x) => x.d);
  }

  function normalizePackResult(raw, opts) {
    const LC = window.LabCards;
    const isPreview = opts && opts.save === false;
    const fallbackPack = (raw && raw.pack)
      || (opts && opts.packId && LC.PACK_MAP && LC.PACK_MAP[opts.packId])
      || (LC.PACKS && LC.PACKS[0]);

    let items = [];
    if (Array.isArray(raw)) {
      items = raw;
    } else if (raw && Array.isArray(raw.draws)) {
      items = raw.draws;
    } else if (raw && Array.isArray(raw.cards)) {
      items = raw.cards;
    } else if (raw && raw.card) {
      items = [raw];
    }

    const draws = items.map((entry) => {
      const cardObj = entry && entry.card ? entry.card : entry;
      const pk = (entry && entry.pack) || (cardObj && LC.PACK_MAP && LC.PACK_MAP[cardObj.packId]) || fallbackPack;
      const cnt = entry && entry.count !== undefined ? entry.count : (LC.getCount ? LC.getCount(cardObj.id) : 1);
      return {
        card: cardObj,
        pack: pk,
        count: cnt,
        isNew: entry && entry.isNew !== undefined ? !!entry.isNew : false,
        isPreview: entry && entry.isPreview !== undefined ? !!entry.isPreview : isPreview,
        inspectOnly: false,
      };
    }).filter((d) => d && d.card);

    const sorted = sortPackDrawsRarestLast(draws, opts && opts.forceCardId);
    const bestDraw = sorted[sorted.length - 1] || null;
    const pack = (bestDraw && bestDraw.pack) || fallbackPack;
    return { pack, draws: sorted, bestDraw, isPreview };
  }

  function drawPackSession(opts) {
    const LC = window.LabCards;
    if (!LC) return null;
    const o = opts || {};
    const save = o.save !== false;
    const count = o.count || 3;
    const packId = o.packId;
    const guaranteeSSR = !!o.guaranteeSSR;
    const forceCardId = o.forceCardId || null;

    // 1. 优先使用 LabCards.drawPack
    if (typeof LC.drawPack === 'function') {
      try {
        const res = LC.drawPack(packId, { count, save, guaranteeSSR, forceCardId });
        const norm = normalizePackResult(res, { packId, save, forceCardId });
        if (norm.draws.length > 0) return norm;
      } catch (_) {}
    }

    // 2. 优雅回退：使用 LabCards.drawOne 抽取 3 张同主题闪卡（避免同包重复并支持 guaranteeSSR/forceCardId）
    let targetPackId = packId;
    const forcedCard = forceCardId && LC.CARD_MAP ? LC.CARD_MAP[forceCardId] : null;
    if (forcedCard && forcedCard.packId) {
      targetPackId = forcedCard.packId;
    }
    if (!targetPackId || !LC.PACK_MAP || !LC.PACK_MAP[targetPackId]) {
      const packs = LC.PACKS || [];
      targetPackId = packs.length ? packs[Math.floor(Math.random() * packs.length)].id : undefined;
    }

    const pickedCards = [];
    const seenIds = new Set();

    if (forcedCard) {
      pickedCards.push(forcedCard);
      seenIds.add(forcedCard.id);
    }

    let attempts = 0;
    while (pickedCards.length < count && attempts < 24) {
      attempts += 1;
      const d = LC.drawOne(targetPackId, { save: false });
      if (!d || !d.card) break;
      if (!seenIds.has(d.card.id) || attempts > 14) {
        pickedCards.push(d.card);
        seenIds.add(d.card.id);
      }
    }

    // 若要求保底 SSR 且尚未抽到 SSR，替换一张非指定卡为同主题或全池 SSR
    if (guaranteeSSR && !pickedCards.some((c) => c.rarity === 'SSR')) {
      const pk = targetPackId && LC.PACK_MAP ? LC.PACK_MAP[targetPackId] : null;
      const ssrPool = (pk ? pk.cards.map((c) => LC.CARD_MAP[c.id]) : (LC.ALL_CARDS || []))
        .filter((c) => c && c.rarity === 'SSR' && !seenIds.has(c.id));
      const fallbackPool = ssrPool.length ? ssrPool : (LC.ALL_CARDS || []).filter((c) => c && c.rarity === 'SSR');
      if (fallbackPool.length) {
        const ssrPick = fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
        const replaceIdx = pickedCards.findIndex((c) => !forcedCard || c.id !== forcedCard.id);
        if (replaceIdx >= 0) pickedCards[replaceIdx] = ssrPick;
        else pickedCards.push(ssrPick);
      }
    }

    // 统一落库或试拆构建
    const col = LC.loadCollection ? LC.loadCollection() : {};
    const draws = pickedCards.map((cardObj) => {
      const prev = Number(col[cardObj.id] || 0);
      let next = prev;
      if (save) {
        next = prev + 1;
        col[cardObj.id] = next;
      }
      return {
        card: cardObj,
        pack: (LC.PACK_MAP && LC.PACK_MAP[cardObj.packId]) || (LC.PACKS && LC.PACKS[0]),
        count: next,
        isNew: save ? prev === 0 : false,
        isPreview: !save,
        inspectOnly: false,
      };
    });

    if (save) {
      try { localStorage.setItem(COLLECTION_KEY, JSON.stringify(col)); } catch (_) {}
    }

    const sorted = sortPackDrawsRarestLast(draws, forceCardId);
    const bestDraw = sorted[sorted.length - 1] || null;
    const pack = (bestDraw && bestDraw.pack) || (targetPackId && LC.PACK_MAP && LC.PACK_MAP[targetPackId]);
    return { pack, draws: sorted, bestDraw, isPreview: !save };
  }

  // ============================================================================
  // 暗房聚光 3D 实体镭射卡包连续剧场控制器（LabGlassReward）
  // ============================================================================
  const GlassReward = (function () {
    let overlay = null;
    let ambientEl = null;
    let ringsEl = null;
    let sunburstEl = null;
    let lightBurstEl = null;
    let ssrBannerEl = null;
    let ssrBannerTitle = null;
    let ssrBannerSub = null;
    let stepDots = null;
    let stepTextEl = null;
    let muteOverlayBtn = null;
    let stageCenter = null;
    let fanStage = null;
    let showcaseBar = null;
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
    let packFootCountEl = null;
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
    let frontArtWindow = null;
    let frontArtImg = null;
    let frontName = null;
    let frontThemeTag = null;
    let frontDesc = null;
    let frontNum = null;
    let frontRarLabel = null;

    // 双层物理画布引擎状态（仅在弹窗打开时运行 rAF，零闲置功耗；移动端/iPad 自动降载 DPR=1 防卡顿）
    const IS_MOBILE_GPU = !!(
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      /iPad|iPhone|iPod|Android/i.test(navigator.userAgent || '')
    );
    let bgCanvas = null, fgCanvas = null, bgCtx = null, fgCtx = null;
    let W = 0, H = 0, DPR = 1;
    let ribbons = [], sparks = [], confetti = [], dustMotes = [], beams = [], shockwaves = [];
    let fxRaf = null;
    let fxLastTime = 0;
    let canvasHadParticles = false;
    let lastMobileHoloTs = 0;

    // 状态机：IDLE | PACK_IDLE | AUTO_TEAR | LIGHT_BURST | CASCADE_DEAL | FAN_REVEAL | CARD_BACK | FLIPPING | CARD_FRONT
    let phase = 'IDLE';
    let currentPackSession = null; // { pack, draws, bestDraw, isPreview }
    let currentDraw = null;        // 当前主舞台 Hero 展示的单卡 draw
    let heroSlotIndex = 0;         // 在 3连抽中的当前主舞台卡槽索引
    let fanFlipped = [false, false, false];
    let fanSlotEls = [];
    let isFinalClimaxPending = false;
    let autoFlipSequenceRunning = false;
    let packCollectionDispatched = false;

    let currentOnClose = null;
    let lastShowOpts = null;
    let lastShowAt = 0;
    let showingFront = false;
    let hasRevealedOnce = false;
    let tearVal = 0;
    let pendingTimers = [];
    let animRafIds = [];

    // 3D 卡片姿态（±14deg + LabHolo + 移动端陀螺仪）
    let tiltTarget = { nx: 0, ny: 0, sc: 1 };
    let tiltCurr = { nx: 0, ny: 0, sc: 1 };
    let flipAngle = 0;
    let pointerActive = false;
    let idleSwayEnabled = false;
    let swayStartAt = 0;
    let gyroBaseline = null;
    let gyroActive = false;
    let gyroNx = 0;
    let gyroNy = 0;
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

    function ensurePackCss() {
      if (document.querySelector('link[href*="pack_opening.css"]')) return;
      const prefix = /\/games\//.test(location.pathname) ? '../' : '';
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `${prefix}assets/pack_opening.css?v=20261229f`;
      document.head.appendChild(link);
    }

    function rarityTheme(rarity) {
      if (rarity === 'SSR') {
        return {
          label: 'SECRET RARE',
          pips: '✦✦✦ SECRET RARE',
          variant: '棱镜星尘',
          sense: '耀眼鎏金 SSR 气息',
          auraColor: '#FACC15',
          auraGlow: 'rgba(250, 204, 21, 0.58)',
          stageAura: 'rgba(250, 204, 21, 0.30)',
        };
      }
      if (rarity === 'SR') {
        return {
          label: 'ULTRA RARE',
          pips: '✦✦ ULTRA RARE',
          variant: '逆闪星辉',
          sense: '流光紫晶 SR 气息',
          auraColor: '#C084FC',
          auraGlow: 'rgba(192, 132, 252, 0.52)',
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

    function applyCardAttributes(el, card) {
      if (!el || !card) return;
      el.setAttribute('data-rarity', card.rarity || 'R');
      el.setAttribute('data-foil-type', foilTypeForRarity(card.rarity));
      if (card.rarity === 'SSR') {
        el.setAttribute('data-ssr-fx', card.id);
      } else {
        el.removeAttribute('data-ssr-fx');
      }
    }

    function applyHoloToElement(el, nx, ny, scale) {
      if (!el) return;
      const cnx = Math.max(-1, Math.min(1, nx));
      const cny = Math.max(-1, Math.min(1, ny));

      if (window.LabHolo && typeof window.LabHolo.applyVars === 'function') {
        try {
          window.LabHolo.applyVars(el, cnx, cny, { scale: scale || 1 });
          return;
        } catch (_) {}
      }

      const mx = 50 + cnx * 50;
      const my = 50 + cny * 50;
      const pfc = Math.min(1, Math.hypot(cnx, cny));
      const rx = -cny * 14;
      const ry = cnx * 14;
      const bgx = 50 + cnx * 50;
      const bgy = 50 + cny * 50;
      const foilX = 50 + cnx * 44;
      const foilY = 50 + cny * 44;
      const hue = Math.round(cnx * 68 + cny * 34);
      const holoOp = Math.min(0.92, 0.22 + pfc * 0.78);
      const glareOp = Math.min(0.88, 0.14 + pfc * 0.84);

      el.style.setProperty('--mx', `${mx.toFixed(1)}%`);
      el.style.setProperty('--my', `${my.toFixed(1)}%`);
      el.style.setProperty('--pointer-from-center', pfc.toFixed(3));
      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--bgx', `${bgx.toFixed(1)}%`);
      el.style.setProperty('--bgy', `${bgy.toFixed(1)}%`);
      el.style.setProperty('--foil-x', `${foilX.toFixed(1)}%`);
      el.style.setProperty('--foil-y', `${foilY.toFixed(1)}%`);
      el.style.setProperty('--hue', `${hue}deg`);
      el.style.setProperty('--holo-op', holoOp.toFixed(3));
      el.style.setProperty('--glare-op', glareOp.toFixed(3));
      el.style.setProperty('--shx', `${Math.round(-cnx * 16)}px`);
      el.style.setProperty('--shy', `${Math.round(-cny * 10)}px`);
      el.style.setProperty('--px', `${(cnx * 10).toFixed(2)}px`);
      el.style.setProperty('--py', `${(cny * 8).toFixed(2)}px`);
    }

    function handleDeviceOrientation(e) {
      if (!overlay || !overlay.classList.contains('open')) return;
      if (isReducedMotion() || pointerActive) return;
      if (phase !== 'CARD_FRONT' && phase !== 'CARD_BACK') return;
      if (e.gamma == null || e.beta == null) return;

      if (!gyroBaseline) {
        gyroBaseline = { beta: e.beta, gamma: e.gamma };
      }
      const dGamma = Math.max(-28, Math.min(28, e.gamma - gyroBaseline.gamma));
      const dBeta = Math.max(-28, Math.min(28, e.beta - gyroBaseline.beta));
      gyroNx = dGamma / 28;
      gyroNy = dBeta / 28;
      gyroActive = true;
    }

    function resizeCanvases() {
      if (!bgCanvas || !fgCanvas) return;
      DPR = IS_MOBILE_GPU ? 1 : Math.min(window.devicePixelRatio || 1, 2);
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

      if (dustMotes.length === 0 && !IS_MOBILE_GPU) {
        for (let i = 0; i < 20; i++) {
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
      if (isReducedMotion()) return;
      const cols = ['#FFFFFF', '#FEF08A', '#FACC15', '#F472B6', '#38BDF8'];
      for (let i = 0; i < (count || 6); i++) {
        const ang = -Math.PI * 0.94 + Math.random() * Math.PI * 0.88;
        const spd = 85 + Math.random() * 235;
        sparks.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 42,
          r: 1.5 + Math.random() * 2.8,
          life: 0,
          maxLife: 0.36 + Math.random() * 0.36,
          col: cols[Math.floor(Math.random() * cols.length)],
        });
      }
    }

    function spawnRibbonFountain(mouthX, mouthY, mouthW, rarity) {
      if (isReducedMotion()) return;
      const rayColor = rarity === 'SSR' ? '250, 204, 21' : rarity === 'SR' ? '192, 132, 252' : '56, 189, 248';
      // 冲击波从撕口爆发
      shockwaves.push({ x: mouthX, y: mouthY, r: 18, maxR: 340, life: 0, maxLife: 0.65, color: '#FFFFFF', lineW: 5 });
      shockwaves.push({ x: mouthX, y: mouthY, r: 12, maxR: 420, life: -0.07, maxLife: 0.82, color: rarity === 'SSR' ? '#FDE047' : '#38BDF8', lineW: 3 });

      const beamCount = IS_MOBILE_GPU ? 4 : 8;
      for (let i = 0; i < beamCount; i++) {
        const spread = ((i / Math.max(1, beamCount - 1)) - 0.5) * 1.05;
        beams.push({
          x: mouthX + spread * mouthW * 0.38,
          y: mouthY + 8,
          angle: -Math.PI / 2 + spread * 0.68,
          width: 36 + Math.random() * 48,
          len: Math.max(H * 0.74, 540),
          life: 0,
          maxLife: 1.5 + Math.random() * 0.4,
          color: (i === 1 || i === 3 || i === 4) ? '255, 255, 255' : rayColor,
          alphaMax: (i === 1 || i === 3 || i === 4) ? 0.28 : 0.20,
        });
      }

      const total = IS_MOBILE_GPU ? 14 : 36;
      const stride = IS_MOBILE_GPU ? 7 : 12;
      for (let i = 0; i < total; i++) {
        const norm = ((i % stride) / Math.max(1, stride - 1)) * 2 - 1;
        const waveIdx = Math.floor(i / stride);
        const waveDelay = waveIdx * 0.18 + (i % stride) * 0.016;
        const isForeground = i >= Math.floor(total * 0.82);
        const palette = (rarity === 'SSR' && i % 4 === 0)
          ? { front: '#FFE066', back: '#B47B06', hi: '#FFFBEB' }
          : RIBBON_PALETTES[i % RIBBON_PALETTES.length];

        const startX = mouthX + norm * (mouthW * 0.38) + (Math.random() - 0.5) * 14;
        const startY = mouthY + 8;
        const vx = norm * (165 + Math.random() * 175) + (Math.random() - 0.5) * 48;
        const vy = -(340 + (1 - Math.abs(norm) * 0.28) * 220 + Math.random() * 110);

        ribbons.push({
          layer: isForeground ? 'fg' : 'bg',
          age: -waveDelay,
          maxLife: IS_MOBILE_GPU ? (1.8 + Math.random() * 0.45) : (2.6 + Math.random() * 0.65),
          x: startX,
          y: startY,
          vx,
          vy,
          drag: 0.980,
          lift: -(68 + Math.random() * 62),
          baseWidth: isForeground ? (9 + Math.random() * 5) : (15 + Math.random() * 9),
          maxPts: IS_MOBILE_GPU ? 16 : (isForeground ? 28 : 38),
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

      const sparkCount = IS_MOBILE_GPU ? 16 : 42;
      for (let i = 0; i < sparkCount; i++) {
        const ang = -Math.PI * 0.88 + Math.random() * Math.PI * 0.76;
        const spd = 170 + Math.random() * 390;
        sparks.push({
          x: mouthX + (Math.random() - 0.5) * mouthW * 0.72,
          y: mouthY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 65,
          r: 1.9 + Math.random() * 3.3,
          life: -Math.random() * 0.18,
          maxLife: 0.95 + Math.random() * 0.85,
          col: i % 3 === 0 ? '#FFFFFF' : (rarity === 'SSR' ? '#FDE047' : RIBBON_PALETTES[i % RIBBON_PALETTES.length].front),
        });
      }
    }

    function spawnRevealCelebration(cx, cy, rarity, isMini) {
      if (isReducedMotion()) return;
      const ringCol = rarity === 'SSR' ? '#FDE047' : rarity === 'SR' ? '#D8B4FE' : '#7DD3FC';
      shockwaves.push({
        x: cx, y: cy,
        r: isMini ? 16 : 30,
        maxR: isMini ? 175 : (rarity === 'SSR' ? 380 : 290),
        life: 0,
        maxLife: isMini ? 0.52 : 0.76,
        color: ringCol,
        lineW: isMini ? 3.5 : (rarity === 'SSR' ? 6 : 4.5),
      });
      if (!isMini && rarity === 'SSR') {
        shockwaves.push({ x: cx, y: cy, r: 16, maxR: 460, life: -0.08, maxLife: 0.96, color: '#FFFFFF', lineW: 3 });
        shockwaves.push({ x: cx, y: cy, r: 22, maxR: 320, life: -0.16, maxLife: 0.84, color: '#F59E0B', lineW: 4 });
      }
      const rawCount = isMini
        ? (rarity === 'SR' ? 16 : 10)
        : (rarity === 'SSR' ? 60 : rarity === 'SR' ? 32 : 22);
      const count = IS_MOBILE_GPU ? Math.max(8, Math.round(rawCount * 0.45)) : rawCount;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (isMini ? 110 : 165) + Math.random() * (isMini ? 200 : (rarity === 'SSR' ? 420 : 300));
        const pal = (rarity === 'SSR' && i % 2 === 0)
          ? { front: '#FDE047', back: '#B45309' }
          : (rarity === 'SR' && i % 2 === 0)
            ? { front: '#D8B4FE', back: '#6B21A8' }
            : RIBBON_PALETTES[i % RIBBON_PALETTES.length];
        confetti.push({
          x: cx + (Math.random() - 0.5) * (isMini ? 24 : 46),
          y: cy + (Math.random() - 0.5) * (isMini ? 24 : 46),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - (isMini ? 90 : 165),
          w: (isMini ? 5.5 : 7.5) + Math.random() * 6,
          h: (isMini ? 3.8 : 4.8) + Math.random() * 4.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 11,
          tilt: Math.random() * Math.PI * 2,
          vtilt: 5 + Math.random() * 8.5,
          life: 0,
          maxLife: (isMini ? 1.05 : 1.75) + Math.random() * 0.85,
          front: pal.front,
          back: pal.back,
        });
      }
      if (!isMini && rarity === 'SSR') {
        const ssrSparks = IS_MOBILE_GPU ? 14 : 36;
        for (let i = 0; i < ssrSparks; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 140 + Math.random() * 380;
          sparks.push({
            x: cx, y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 40,
            r: 2.2 + Math.random() * 3.6,
            life: -Math.random() * 0.14,
            maxLife: 0.75 + Math.random() * 0.7,
            col: i % 3 === 0 ? '#FFFFFF' : '#FDE047',
          });
        }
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

      function tick(now) {
        if (!overlay || !overlay.classList.contains('open')) {
          fxRaf = null;
          return;
        }
        const reducedMotion = isReducedMotion();
        if (!fxLastTime) fxLastTime = now;
        const dt = Math.min(0.04, (now - fxLastTime) / 1000);
        fxLastTime = now;

        // 1. 驱动双层物理特效画布（无活跃粒子时零清屏重绘，彻底解放 iPhone/iPad GPU）
        const hasActiveFx =
          beams.length > 0 ||
          ribbons.length > 0 ||
          shockwaves.length > 0 ||
          sparks.length > 0 ||
          confetti.length > 0 ||
          (!reducedMotion && dustMotes.length > 0);
        if (bgCtx && fgCtx && (hasActiveFx || canvasHadParticles)) {
          bgCtx.clearRect(0, 0, W, H);
          fgCtx.clearRect(0, 0, W, H);
          canvasHadParticles = hasActiveFx;

          if (!reducedMotion && dustMotes.length > 0) {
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
            fgCtx.globalAlpha = (1 - p) * 0.78;
            fgCtx.lineWidth = sw.lineW * (1 - p * 0.75);
            fgCtx.beginPath();
            fgCtx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
            fgCtx.stroke();
            fgCtx.restore();
          }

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

        // 2. 驱动 3D 主舞台卡片姿态、±14deg 阻尼旋转、LabHolo 全息变量与移动端陀螺仪
        if (card3DBody && (phase === 'CARD_BACK' || phase === 'CARD_FRONT' || phase === 'FLIPPING')) {
          if (!pointerActive && phase !== 'FLIPPING' && !reducedMotion) {
            if (gyroActive) {
              tiltTarget.nx = gyroNx;
              tiltTarget.ny = gyroNy;
              tiltTarget.sc = 1;
            } else if (idleSwayEnabled) {
              const elapsed = (now - swayStartAt) * 0.001;
              const ramp = Math.min(1, elapsed / 0.7);
              const ampX = phase === 'CARD_FRONT' ? 0.54 : 0.34;
              const ampY = phase === 'CARD_FRONT' ? 0.26 : 0.18;
              tiltTarget.nx = Math.sin(elapsed * 1.25) * ampX * ramp;
              tiltTarget.ny = Math.sin(elapsed * 0.85 + 0.8) * ampY * ramp;
              tiltTarget.sc = 1;
            }
          }

          const ease = pointerActive ? 0.24 : 0.12;
          tiltCurr.nx += (tiltTarget.nx - tiltCurr.nx) * ease;
          tiltCurr.ny += (tiltTarget.ny - tiltCurr.ny) * ease;
          tiltCurr.sc += (tiltTarget.sc - tiltCurr.sc) * ease;

          const shouldWriteHolo = !IS_MOBILE_GPU || pointerActive || phase === 'FLIPPING' || (now - lastMobileHoloTs >= 48);
          if (shouldWriteHolo) {
            lastMobileHoloTs = now;
            applyHoloToElement(card3DBody, tiltCurr.nx, tiltCurr.ny, tiltCurr.sc);
          }

          const ry = Math.max(-14, Math.min(14, tiltCurr.nx * 14));
          const rx = Math.max(-14, Math.min(14, -tiltCurr.ny * 14));
          const totalY = flipAngle + ry;
          const visualAngle = showingFront ? (totalY - 180) : totalY;
          card3DBody.style.transform = `scale(${tiltCurr.sc.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${visualAngle.toFixed(2)}deg)`;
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

    function triggerLightBurstVisual(variantClass) {
      if (!lightBurstEl || isReducedMotion()) return;
      lightBurstEl.classList.remove('fire', 'gold-burst', 'sr-burst');
      void lightBurstEl.offsetWidth;
      lightBurstEl.classList.add(variantClass || 'fire');
    }

    function setSunburstMode(mode) {
      if (!sunburstEl) return;
      sunburstEl.classList.remove('active', 'mode-burst', 'mode-R', 'mode-SR', 'mode-SSR');
      if (mode) {
        sunburstEl.classList.add('active', `mode-${mode}`);
      }
    }

    function hideSSRBanner() {
      if (ssrBannerEl) ssrBannerEl.classList.remove('visible');
    }

    function showSSRBanner(card) {
      if (!ssrBannerEl || !card) return;
      const meta = (window.LabSSRRegistry && typeof window.LabSSRRegistry.getMeta === 'function')
        ? window.LabSSRRegistry.getMeta(card.id)
        : null;
      const fxName = (meta && meta.fxName) || `${card.name} · 棱镜极光`;
      const burstDesc = (meta && meta.burstDesc) || `${card.title || '典藏 SSR'} 专属全息爆发`;
      ssrBannerTitle.textContent = `✦ SSR 专属特效 · ${fxName} ✦`;
      ssrBannerSub.textContent = burstDesc;
      ssrBannerEl.classList.remove('visible');
      void ssrBannerEl.offsetWidth;
      ssrBannerEl.classList.add('visible');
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
        emitTearSparks(sx, sy, 6);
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
      ensurePackCss();
      if (overlay) return;
      overlay = document.createElement('div');
      overlay.className = 'gr-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', '暗房聚光 3D 镭射卡包');
      overlay.innerHTML = `
        <div class="gr-ambient" id="grAmbient"></div>
        <div class="gr-sunburst-rays" id="grSunburstRays" aria-hidden="true"></div>
        <div class="gr-rings" id="grRings">
          <div class="gr-ring r3"></div>
          <div class="gr-ring r1"></div>
          <div class="gr-ring r2"></div>
        </div>
        <canvas class="gr-fx-canvas" id="grBgFxCanvas" aria-hidden="true"></canvas>
        <canvas class="gr-fx-canvas" id="grFgFxCanvas" aria-hidden="true"></canvas>
        <div class="gr-light-burst-flash" id="grLightBurstFlash" aria-hidden="true"></div>

        <div class="gr-ssr-banner" id="grSSRBanner" aria-live="polite">
          <div class="gr-ssr-banner-title" id="grSSRBannerTitle"></div>
          <div class="gr-ssr-banner-sub" id="grSSRBannerSub"></div>
        </div>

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
                      <span class="gr-pack-count-pill" id="grPackFootCount">内含 3 张典藏闪卡 · 稀有卡压轴</span>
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

          <div class="gr-fan-stage" id="grFanStage" aria-label="卡包扇形发牌区"></div>

          <div class="gr-card-rig" id="grCardRig">
            <div class="gr-card-3d-body rarity-R" id="grCard3DBody" data-rarity="R" data-foil-type="holo">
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

              <article class="gr-collector-face gr-collector-front" id="grFaceFront" data-no-speak="1" data-rarity="R" data-foil-type="holo" style="display:none;">
                <div class="gr-frame-sheen"></div>
                <div class="card-outer-foil"></div>
                <div class="gr-front-art-window live-window" id="grFrontArtWindow">
                  <img class="gr-front-art-img" id="grFrontArtImg" src="" alt="" decoding="async" />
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
          <div class="gr-showcase-bar" id="grShowcaseBar" aria-label="本包卡片快速切换"></div>
          <div class="gr-caption-line" id="grCaption"></div>
          <div class="gr-hud-dock" id="grDock"></div>
        </div>
      `;
      document.body.appendChild(overlay);

      ambientEl = overlay.querySelector('#grAmbient');
      sunburstEl = overlay.querySelector('#grSunburstRays');
      lightBurstEl = overlay.querySelector('#grLightBurstFlash');
      ssrBannerEl = overlay.querySelector('#grSSRBanner');
      ssrBannerTitle = overlay.querySelector('#grSSRBannerTitle');
      ssrBannerSub = overlay.querySelector('#grSSRBannerSub');
      ringsEl = overlay.querySelector('#grRings');
      bgCanvas = overlay.querySelector('#grBgFxCanvas');
      fgCanvas = overlay.querySelector('#grFgFxCanvas');
      bgCtx = bgCanvas.getContext('2d');
      fgCtx = fgCanvas.getContext('2d');
      stepDots = overlay.querySelectorAll('#grStepDots .gr-step-dot');
      stepTextEl = overlay.querySelector('#grStepText');
      muteOverlayBtn = overlay.querySelector('#grMuteTop');
      stageCenter = overlay.querySelector('#grStageCenter');
      fanStage = overlay.querySelector('#grFanStage');
      showcaseBar = overlay.querySelector('#grShowcaseBar');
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
      packFootCountEl = overlay.querySelector('#grPackFootCount');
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
      frontArtWindow = overlay.querySelector('#grFrontArtWindow');
      frontArtImg = overlay.querySelector('#grFrontArtImg');
      frontName = overlay.querySelector('#grFrontName');
      frontThemeTag = overlay.querySelector('#grFrontThemeTag');
      frontDesc = overlay.querySelector('#grFrontDesc');
      frontNum = overlay.querySelector('#grFrontNum');
      frontRarLabel = overlay.querySelector('#grFrontRarLabel');

      resizeCanvases();
      window.addEventListener('resize', () => {
        if (overlay && overlay.classList.contains('open')) resizeCanvases();
      });
      window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });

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
        packTilt.style.setProperty('--pry', `${(nextVal * 7.5).toFixed(1)}deg`);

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
              animRafIds.push(requestAnimationFrame(springBack));
            }
          }
          animRafIds.push(requestAnimationFrame(springBack));
        }
      }
      tearZone.addEventListener('pointerup', endTearDrag);
      tearZone.addEventListener('pointercancel', endTearDrag);

      // B. 盲袋主体悬停倾斜 + 点击袋身摇包验包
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

      // C. 主舞台 Hero 卡片 3D 倾斜赏玩 + 轻点/横滑翻面（移动端不抢占 pointerCapture，保证点击 100% 灵敏）
      card3DBody.addEventListener('pointerdown', (e) => {
        if (phase !== 'CARD_BACK' && phase !== 'CARD_FRONT') return;
        ensureCtx();
        pointerActive = true;
        idleSwayEnabled = false;
        cardDownX = e.clientX;
        cardDownY = e.clientY;
        cardDownTime = performance.now();
        if (e.pointerType === 'mouse') {
          try { card3DBody.setPointerCapture(e.pointerId); } catch (_) {}
        }
        updateCardTiltFromPointer(e.clientX, e.clientY, 1.035);
      });

      faceBack.addEventListener('click', (e) => {
        e.stopPropagation();
        if (phase === 'CARD_BACK') {
          triggerHeroFlip(true, !hasRevealedOnce || isFinalClimaxPending);
        }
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
          triggerHeroFlip(true, !hasRevealedOnce || isFinalClimaxPending);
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

    function buildLeftBadgeHtml(drawResult) {
      if (drawResult.isPreview) return '<span class="gr-preview-corner">试拆体验</span>';
      if (drawResult.inspectOnly) return `<span class="gr-dup-corner">已收藏 ×${drawResult.count || 1}</span>`;
      if (drawResult.isNew) return '<span class="gr-new-corner">NEW</span>';
      return `<span class="gr-dup-corner">×${drawResult.count || 1}</span>`;
    }

    // 装配主舞台 Hero 单卡（支持拆包压轴卡、切换赏玩卡、单卡检视）
    function populateHeroCard(drawResult) {
      currentDraw = drawResult;
      const { card: item, pack } = drawResult;
      const rt = rarityTheme(item.rarity);
      const bt = window.LabCards.getPackBackTheme
        ? window.LabCards.getPackBackTheme(pack.id)
        : { code: 'ARCHIVE · S01', badge: pack.name, bg: 'radial-gradient(circle at 50% 42%, #1D3E8A 0%, #08122E 100%)', svg: '' };
      const imgUrl = window.LabCards.resolveImg(item.render || item.img);
      const sceneUrl = item.scene ? window.LabCards.resolveImg(item.scene) : '';

      const preImg = new Image();
      preImg.src = imgUrl;
      if (sceneUrl) {
        const preScene = new Image();
        preScene.src = sceneUrl;
      }

      overlay.style.setProperty('--gr-aura-color', rt.auraColor);
      overlay.style.setProperty('--gr-aura-glow', rt.auraGlow);

      const liveMotion = (item.visual && item.visual.liveMotion) || 'float-bounce';
      card3DBody.className = `gr-card-3d-body rarity-${item.rarity}`;
      faceFront.className = `gr-collector-face gr-collector-front motion-${liveMotion}`;
      applyCardAttributes(card3DBody, item);
      applyCardAttributes(faceFront, item);

      if (item.visual && item.visual.frameGradient) {
        faceFront.style.setProperty('--gr-frame-metal', item.visual.frameGradient);
        faceFront.style.setProperty('--gr-aura-glow', item.visual.accentGlow || rt.auraGlow);
      } else {
        faceFront.style.removeProperty('--gr-frame-metal');
        faceFront.style.removeProperty('--gr-aura-glow');
      }

      backInner.style.background = bt.bg;
      backSeriesCode.textContent = bt.code;
      backRarityPips.textContent = rt.pips;
      backEmblemCore.innerHTML = bt.svg;
      backArchiveFoot.textContent = `${pack.name} · ${bt.badge}`;
      backTapCta.textContent = isFinalClimaxPending ? '✨ 压轴稀有卡 · 轻点揭晓！' : '✨ 轻点卡片或横滑翻开';
      backTapCta.style.display = '';

      const leftBadgeHtml = buildLeftBadgeHtml(drawResult);
      if (item.scene && window.LabCards.buildLiveLayersHTML && frontArtWindow) {
        frontArtWindow.setAttribute('style', window.LabCards.buildLiveVisualStyle(item));
        frontArtWindow.innerHTML = window.LabCards.buildLiveLayersHTML(item, {
          eager: true,
          leftBadgeHtml,
          rightBadgeHtml: `<span class="rarity-foil-pill ${item.rarity}">${item.rarity} 闪卡</span>`,
          showScenePill: true,
          include3DHost: false,
        });
      } else if (frontArtWindow) {
        frontArtWindow.removeAttribute('style');
        frontArtWindow.innerHTML = `
          <img class="gr-front-art-img" src="${imgUrl}" alt="${item.name}" decoding="async" />
          ${leftBadgeHtml}
          <span class="rarity-foil-pill ${item.rarity}">${item.rarity} 闪卡</span>
          <div class="gr-foil-clip">
            <div class="gr-holo-rainbow"></div>
            <div class="gr-holo-sparkle"></div>
            <div class="gr-holo-glare"></div>
          </div>
        `;
      }

      frontName.textContent = item.name;
      frontThemeTag.textContent = pack.name;
      frontDesc.textContent = item.sceneName ? `${item.title} · ${item.sceneName.split('·')[0].trim()}` : `${item.title} · ${bt.badge}`;
      frontNum.textContent = item.cardNo || `NO. ${String(item.num).padStart(3, '0')}/${String(pack.cards.length).padStart(3, '0')}`;
      frontRarLabel.textContent = rt.pips;
    }

    // 装配铝箔盲袋外观（含 3 张典藏卡包标注 + 后台预加载本包 3 张立绘与实景）
    function populatePackPouch(session) {
      const { pack, draws, bestDraw } = session;
      const rt = rarityTheme((bestDraw && bestDraw.card && bestDraw.card.rarity) || 'R');
      const bt = window.LabCards.getPackBackTheme
        ? window.LabCards.getPackBackTheme(pack.id)
        : { code: 'ARCHIVE · S01', badge: pack.name, bg: 'radial-gradient(circle at 50% 42%, #1D3E8A 0%, #08122E 100%)', svg: '' };

      overlay.style.setProperty('--gr-aura-color', rt.auraColor);
      overlay.style.setProperty('--gr-aura-glow', rt.auraGlow);
      ambientEl.style.setProperty('--gr-stage-aura', pack.glow ? pack.glow.replace('0.48', '0.18') : rt.stageAura);
      ambientEl.classList.remove('surge');
      ringsEl.classList.remove('pulse');

      packTilt.style.setProperty('--pack-grad', pack.foilGrad);
      packTitleEl.textContent = pack.name;
      packSubEl.textContent = draws.length > 1
        ? `${pack.subtitle} · ${draws.length}连典藏盲袋`
        : `${pack.subtitle} · 典藏盲袋`;
      if (packFootCountEl) {
        packFootCountEl.textContent = draws.length > 1
          ? `内含 ${draws.length} 张典藏闪卡 · 稀有卡压轴`
          : '随机 1 张闪卡';
      }
      packCrestLayer.innerHTML = bt.svg;

      // 预加载本包所有卡片图与实景图
      draws.forEach((d) => {
        if (!d || !d.card) return;
        const i1 = new Image();
        i1.src = window.LabCards.resolveImg(d.card.render || d.card.img);
        if (d.card.scene) {
          const i2 = new Image();
          i2.src = window.LabCards.resolveImg(d.card.scene);
        }
      });
    }

    function dispatchPackCollectedOnce() {
      if (packCollectionDispatched || !currentPackSession) return;
      const { pack, draws, bestDraw, isPreview } = currentPackSession;
      if (isPreview || !bestDraw || bestDraw.inspectOnly) return;
      packCollectionDispatched = true;
      window.dispatchEvent(new CustomEvent('lab-card-collected', {
        detail: {
          card: bestDraw.card,
          cards: draws.map((d) => d.card),
          draws,
          pack,
          count: bestDraw.count,
          isNew: bestDraw.isNew,
          isPreview: false,
        },
      }));
    }

    function resetStageVisuals() {
      ribbons = [];
      beams = [];
      shockwaves = [];
      confetti = [];
      sparks = [];

      showingFront = false;
      hasRevealedOnce = false;
      isFinalClimaxPending = false;
      autoFlipSequenceRunning = false;
      fanFlipped = [false, false, false];
      fanSlotEls = [];
      gyroBaseline = null;
      gyroActive = false;

      if (faceFront) faceFront.classList.remove('playing-live', 'ssr-exploding');
      if (card3DBody) card3DBody.classList.remove('final-anticipation', 'ssr-charging', 'ssr-exploding');
      setSunburstMode(null);
      hideSSRBanner();
      if (lightBurstEl) lightBurstEl.classList.remove('fire', 'gold-burst', 'sr-burst');

      if (fanStage) {
        fanStage.innerHTML = '';
        fanStage.classList.remove('active');
        fanStage.style.display = 'none';
        fanStage.style.pointerEvents = 'none';
      }
      if (showcaseBar) {
        showcaseBar.innerHTML = '';
        showcaseBar.classList.remove('visible');
      }
      if (overlay) overlay.classList.remove('has-showcase');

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
      packRig.style.display = '';
      packRig.style.opacity = '1';
      packFrontShell.classList.remove('drop-away');
      flapPeelWrap.classList.remove('fly-off');
      flapPeelWrap.style.transform = '';
      flapPeelWrap.style.opacity = '';
      tearZone.classList.remove('locked');
      tearZone.style.opacity = '';
      tearZone.style.pointerEvents = '';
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

    function startBoosterSequence(session) {
      clearPending();
      resetStageVisuals();
      currentPackSession = session;
      packCollectionDispatched = false;
      populatePackPouch(session);
      if (session.bestDraw) {
        populateHeroCard(session.bestDraw);
      }
      syncOverlayMuteUI();

      const { pack, draws, isPreview } = session;
      const stats = window.LabCards.getStats();
      const onAlbumPage = /cards\.html/.test(location.pathname);

      phase = 'PACK_IDLE';
      void packRig.offsetWidth;
      packRig.classList.add('pack-enter');

      setStepIndicator(0, isPreview ? '试拆体验 · 沿封口向右撕开' : '沿封口向右慢慢撕开');
      captionEl.textContent = isPreview
        ? `试拆体验（不入册）· 按住虚线向右划开 ${pack.name} ${draws.length}连盲袋`
        : `按住顶部虚线向右划开 · 内含 ${draws.length} 张${pack.name}闪卡（稀有卡压轴）`;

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
      currentPackSession = null;
      packCollectionDispatched = true;
      populateHeroCard(drawResult);
      syncOverlayMuteUI();

      const rt = rarityTheme(drawResult.card.rarity);
      ambientEl.style.setProperty('--gr-stage-aura', rt.stageAura);
      ambientEl.classList.add('surge');
      setSunburstMode(drawResult.card.rarity);

      packRig.classList.add('inactive');
      packRig.style.opacity = '0';
      packRig.style.display = 'none';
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
      if (phase !== 'PACK_IDLE' || !currentPackSession || !currentPackSession.bestDraw) return;
      ensureCtx();
      const topRarity = currentPackSession.bestDraw.card.rarity;
      const rt = rarityTheme(topRarity);

      packRig.classList.remove('shaking');
      void packRig.offsetWidth;
      packRig.classList.add('shaking');
      playPackShake(topRarity);

      packCavity.classList.add('visible');
      packTilt.style.setProperty('--tear', '0.12');
      ambientEl.style.setProperty('--gr-stage-aura', rt.stageAura);
      captionEl.textContent = `验包感应：压轴位透出【${rt.sense}】· 沿顶部向右慢慢撕开`;

      later(() => {
        if (phase === 'PACK_IDLE' && tearVal < 0.02) {
          packCavity.classList.remove('visible');
          packTilt.style.setProperty('--tear', '0');
        }
      }, 720);
    }

    function runAutoTear() {
      if (phase !== 'PACK_IDLE' || !currentPackSession) return;
      ensureCtx();
      phase = 'AUTO_TEAR';
      tearZone.classList.add('locked');

      setStepIndicator(1, '正在沿着封口一寸寸撕开...');
      captionEl.textContent = '滋啦… 银色铝箔封口正从左向右缓缓卷开';
      dockEl.innerHTML = `<button class="gr-hud-btn" disabled type="button">✨ 正在撕开封口...</button>`;

      packTilt.style.setProperty('--psc', '1.03');
      const durationMs = isReducedMotion() ? 240 : 1120;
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
        packTilt.style.setProperty('--pry', `${(v * 6.8).toFixed(1)}deg`);
        playTearTick(v, 0.9 + t * 0.55);

        if (t < 1) {
          animRafIds.push(requestAnimationFrame(step));
        } else {
          completeTearAndErupt();
        }
      }
      animRafIds.push(requestAnimationFrame(step));
    }

    // Phase 2: 光爆爆发 → Phase 3: 130ms 级联飞出扇形发牌
    function completeTearAndErupt() {
      if (!currentPackSession) return;
      phase = 'LIGHT_BURST';
      tearZone.classList.add('locked');
      setTearProgress(1, false);
      tearKnob.classList.add('hidden');
      tearZone.style.opacity = '0';
      tearZone.style.pointerEvents = 'none';
      packTilt.style.setProperty('--pry', '0deg');

      const bestRarity = (currentPackSession.bestDraw && currentPackSession.bestDraw.card.rarity) || 'R';
      const rt = rarityTheme(bestRarity);

      flapPeelWrap.classList.add('fly-off');
      ambientEl.style.setProperty('--gr-stage-aura', rt.stageAura);
      ambientEl.classList.add('surge');
      ringsEl.classList.add('pulse');
      setSunburstMode('burst');
      triggerLightBurstVisual(bestRarity === 'SSR' ? 'gold-burst' : 'fire');
      playLightBurst(bestRarity);

      packTilt.style.setProperty('--psc', '0.96');
      later(() => { packTilt.style.setProperty('--psc', '1'); }, 200);

      const pouchRect = packPouchBody.getBoundingClientRect();
      spawnRibbonFountain(
        pouchRect.left + pouchRect.width * 0.5,
        pouchRect.top + 4,
        pouchRect.width,
        bestRarity
      );

      setStepIndicator(1, '光爆喷涌 · 典藏卡即将飞出');
      captionEl.textContent = '光束冲天而起！3 张典藏闪卡正蓄势待发…';
      dockEl.innerHTML = `<button class="gr-hud-btn" disabled type="button">💥 光爆开启中...</button>`;

      // 单卡退化兼容（仅当卡包只有 1 张卡时直接走主舞台）
      if (currentPackSession.draws.length <= 1) {
        later(() => {
          if (phase !== 'LIGHT_BURST') return;
          packFrontShell.classList.add('drop-away');
          packCavity.classList.remove('visible');
          packRig.classList.add('inactive');
          packRig.style.opacity = '0';
          packRig.style.display = 'none';
          isFinalClimaxPending = true;
          heroSlotIndex = 0;
          populateHeroCard(currentPackSession.draws[0]);
          enterCardBackPhase(true);
        }, isReducedMotion() ? 220 : 880);
        return;
      }

      // 约 550ms 后启动 Phase 3：卡片 130ms 间隔级联飞出 → 3D 扇形发牌
      later(() => {
        if (phase !== 'LIGHT_BURST') return;
        startCascadeDeal();
      }, isReducedMotion() ? 160 : 550);
    }

    function buildFanSlotEl(draw, slotIdx, isFinal) {
      const item = draw.card;
      const pk = draw.pack;
      const bt = window.LabCards.getPackBackTheme
        ? window.LabCards.getPackBackTheme(pk.id)
        : { code: 'ARCHIVE · S01', badge: pk.name, bg: 'radial-gradient(circle at 50% 42%, #1D3E8A 0%, #08122E 100%)', svg: '' };
      const imgUrl = window.LabCards.resolveImg(item.render || item.img);
      const foilType = foilTypeForRarity(item.rarity);
      const liveMotion = (item.visual && item.visual.liveMotion) || 'float-bounce';
      const leftBadgeHtml = buildLeftBadgeHtml(draw);

      const slot = document.createElement('div');
      slot.className = `gr-fan-slot${isFinal ? ' is-final' : ''}`;
      slot.setAttribute('data-slot', String(slotIdx));
      slot.setAttribute('role', 'button');
      slot.setAttribute('tabindex', '0');
      slot.setAttribute('aria-label', isFinal ? '压轴稀有卡（请先翻开前面两张）' : `第 ${slotIdx + 1} 张闪卡，轻点翻开`);
      applyCardAttributes(slot, item);

      const artHtml = (item.scene && window.LabCards.buildLiveLayersHTML)
        ? window.LabCards.buildLiveLayersHTML(item, {
          eager: true,
          leftBadgeHtml,
          rightBadgeHtml: `<span class="rarity-foil-pill ${item.rarity}">${item.rarity}</span>`,
          showScenePill: true,
          include3DHost: false,
        })
        : `<img class="gr-front-art-img" src="${imgUrl}" alt="${item.name}" decoding="async" />${leftBadgeHtml}<span class="rarity-foil-pill ${item.rarity}">${item.rarity}</span>`;

      const visualStyleAttr = (item.scene && window.LabCards.buildLiveVisualStyle)
        ? `style="${window.LabCards.buildLiveVisualStyle(item)}"`
        : '';

      const frontFrameStyle = (item.visual && item.visual.frameGradient)
        ? `style="--gr-frame-metal:${item.visual.frameGradient};--gr-aura-glow:${item.visual.accentGlow || ''};"`
        : '';

      slot.innerHTML = `
        <div class="gr-fan-card-3d" data-rarity="${item.rarity}" data-foil-type="${foilType}"${item.rarity === 'SSR' ? ` data-ssr-fx="${item.id}"` : ''}>
          <div class="gr-fan-face gr-fan-back">
            <div class="gr-fan-back-inner" style="background:${bt.bg};">
              <div class="gr-fan-back-code">${bt.code}</div>
              <div class="gr-fan-back-emblem">${bt.svg}</div>
              <div class="gr-fan-back-pill">${isFinal ? '★ 压轴稀有卡' : `第 ${slotIdx + 1} 张 · 轻点翻开`}</div>
            </div>
          </div>
          <div class="gr-fan-face gr-fan-front motion-${liveMotion}" data-rarity="${item.rarity}" data-foil-type="${foilType}"${item.rarity === 'SSR' ? ` data-ssr-fx="${item.id}"` : ''} ${frontFrameStyle}>
            <div class="card-outer-foil"></div>
            <div class="gr-front-art-window live-window" ${visualStyleAttr}>${artHtml}</div>
            <div class="gr-fan-front-meta">
              <div class="gr-fan-front-row">
                <h4 class="gr-fan-front-name">${item.name}</h4>
                <span class="gr-fan-front-rar">${item.rarity}</span>
              </div>
              <p class="gr-fan-front-sub">${item.title || pk.name}</p>
            </div>
          </div>
        </div>
      `;

      slot.addEventListener('click', (e) => {
        e.stopPropagation();
        handleFanSlotTap(slotIdx);
      });
      slot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleFanSlotTap(slotIdx);
        }
      });

      return slot;
    }

    function startCascadeDeal() {
      if (!currentPackSession) return;
      phase = 'CASCADE_DEAL';
      const draws = currentPackSession.draws;
      fanFlipped = draws.map(() => false);
      fanSlotEls = [];
      fanStage.innerHTML = '';
      fanStage.style.display = '';
      fanStage.style.pointerEvents = '';
      fanStage.classList.add('active');

      const finalIdx = draws.length - 1;
      draws.forEach((d, idx) => {
        const el = buildFanSlotEl(d, idx, idx === finalIdx);
        fanStage.appendChild(el);
        fanSlotEls.push(el);
      });

      setStepIndicator(2, '卡片级联飞出 · 扇形展开');
      captionEl.textContent = '嗖！嗖！嗖！3 张闪卡依次飞出，稀有卡稳居压轴位！';

      const intervalMs = isReducedMotion() ? 60 : 130;
      const pouchRect = packPouchBody.getBoundingClientRect();
      const originX = pouchRect.left + pouchRect.width * 0.5;
      const originY = pouchRect.top + 10;

      // 0ms, 130ms, 260ms 级联飞出
      fanSlotEls.forEach((slotEl, idx) => {
        later(() => {
          if (phase !== 'CASCADE_DEAL' && phase !== 'FAN_REVEAL') return;
          playCardDeal(idx);
          emitTearSparks(originX, originY, 5);
          slotEl.classList.add('dealt');
        }, idx * intervalMs);
      });

      // 空铝箔袋同步向下沉降退场
      later(() => {
        if (phase !== 'CASCADE_DEAL' && phase !== 'FAN_REVEAL') return;
        packFrontShell.classList.add('drop-away');
        packCavity.classList.remove('visible');
        packRig.classList.add('inactive');
      }, intervalMs * 2 + 80);

      later(() => {
        if (phase !== 'CASCADE_DEAL') return;
        packRig.style.opacity = '0';
        packRig.style.display = 'none';
        enterFanRevealPhase();
      }, intervalMs * 2 + (isReducedMotion() ? 180 : 480));
    }

    function enterFanRevealPhase() {
      if (!currentPackSession) return;
      phase = 'FAN_REVEAL';
      setStepIndicator(2, '扇形发牌 · 先翻前面两张');
      captionEl.textContent = '轻点左、中两张卡片揭晓，把最右侧「压轴稀有卡」留到最后！';

      const stats = window.LabCards.getStats();
      const onAlbumPage = /cards\.html/.test(location.pathname);
      dockEl.innerHTML = `
        ${!onAlbumPage ? `<a class="gr-hud-btn" href="${albumHref()}">典藏册 ${stats.uniqueCount}/${stats.totalCards}</a>` : ''}
        <button class="gr-hud-btn gold" id="grAutoFlipAllBtn" type="button">✨ 依次翻开</button>
      `;
      dockEl.querySelector('#grAutoFlipAllBtn').addEventListener('click', runGuidedAutoFlip);
    }

    function handleFanSlotTap(slotIdx) {
      if (phase !== 'FAN_REVEAL' || !currentPackSession) return;
      ensureCtx();
      const draws = currentPackSession.draws;
      const finalIdx = draws.length - 1;

      if (fanFlipped[slotIdx]) return;

      // 如果点击了最后一张压轴卡，但前面还有未翻开的卡 → 温柔引导提示！
      if (slotIdx === finalIdx) {
        const unflippedEarlier = [];
        for (let i = 0; i < finalIdx; i++) {
          if (!fanFlipped[i]) unflippedEarlier.push(i);
        }
        if (unflippedEarlier.length > 0) {
          playHintPulse();
          const finalEl = fanSlotEls[finalIdx];
          if (finalEl) {
            finalEl.classList.remove('nudge-deny');
            void finalEl.offsetWidth;
            finalEl.classList.add('nudge-deny');
          }
          unflippedEarlier.forEach((ei) => {
            const el = fanSlotEls[ei];
            if (el) {
              el.classList.remove('nudge-pick');
              void el.offsetWidth;
              el.classList.add('nudge-pick');
            }
          });
          captionEl.textContent = '先翻开前面的卡，把压轴稀有卡留到最后！';
          return;
        }
        elevateFinalCardToHero(true);
        return;
      }

      flipFanCardInPlace(slotIdx);
    }

    function flipFanCardInPlace(slotIdx) {
      if (!currentPackSession || fanFlipped[slotIdx]) return;
      const draws = currentPackSession.draws;
      const draw = draws[slotIdx];
      const slotEl = fanSlotEls[slotIdx];
      if (!draw || !slotEl) return;

      fanFlipped[slotIdx] = true;
      slotEl.classList.remove('nudge-pick');
      playFlipWhoosh();

      const card3d = slotEl.querySelector('.gr-fan-card-3d');
      const rect = slotEl.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;

      // WebKit 零透字两段翻面：先旋至 88° 隐藏背面，再瞬间切显示正面并回弹至 0°
      if (card3d && !isReducedMotion()) {
        card3d.classList.add('flip-half-out');
        later(() => {
          if (!overlay || !overlay.classList.contains('open')) return;
          slotEl.classList.add('flipped');
          card3d.classList.remove('flip-half-out');
          card3d.style.transform = 'rotateY(-88deg) scale(1.04)';
          void card3d.offsetWidth;
          card3d.style.transform = '';
          card3d.classList.add('flip-half-in');
          later(() => card3d.classList.remove('flip-half-in'), 280);
        }, 150);
      } else {
        slotEl.classList.add('flipped');
      }

      later(() => {
        if (!overlay || !overlay.classList.contains('open')) return;
        playRevealFanfare(draw.card.rarity === 'SSR' ? 'SR' : draw.card.rarity);
        spawnRevealCelebration(cx, cy, draw.card.rarity, true);
        if (!IS_MOBILE_GPU && window.LabSSRFx && typeof window.LabSSRFx.triggerRarityBurst === 'function') {
          try { window.LabSSRFx.triggerRarityBurst(draw.card.rarity, cx, cy); } catch (_) {}
        }
        captionEl.textContent = `揭晓第 ${slotIdx + 1} 张：【${draw.card.name}】(${draw.card.rarity})${draw.isNew ? ' · 新收录！' : ''}`;
      }, isReducedMotion() ? 40 : 180);

      // 检查前两张是否全部翻开 → 提升最后一张压轴稀有卡到 Hero 主舞台！
      const finalIdx = draws.length - 1;
      let allEarlierDone = true;
      for (let i = 0; i < finalIdx; i++) {
        if (!fanFlipped[i]) { allEarlierDone = false; break; }
      }
      if (allEarlierDone && !autoFlipSequenceRunning) {
        later(() => {
          if (phase === 'FAN_REVEAL') {
            elevateFinalCardToHero(false);
          }
        }, isReducedMotion() ? 220 : 620);
      }
    }

    function runGuidedAutoFlip() {
      if (phase !== 'FAN_REVEAL' || !currentPackSession || autoFlipSequenceRunning) return;
      ensureCtx();
      autoFlipSequenceRunning = true;
      dockEl.innerHTML = `<button class="gr-hud-btn gold" disabled type="button">✨ 正在依次揭晓...</button>`;

      const draws = currentPackSession.draws;
      const finalIdx = draws.length - 1;
      const toFlip = [];
      for (let i = 0; i < finalIdx; i++) {
        if (!fanFlipped[i]) toFlip.push(i);
      }

      const stepGap = isReducedMotion() ? 180 : 540;
      toFlip.forEach((slotIdx, step) => {
        later(() => {
          if (phase !== 'FAN_REVEAL') return;
          flipFanCardInPlace(slotIdx);
        }, step * stepGap);
      });

      const afterEarlierMs = toFlip.length * stepGap + (isReducedMotion() ? 180 : 640);
      later(() => {
        if (phase !== 'FAN_REVEAL') return;
        elevateFinalCardToHero(true);
      }, afterEarlierMs);
    }

    // 把压轴稀有卡（Slot #2）从扇形位平滑飞升至 Hero 主舞台中央
    function elevateFinalCardToHero(autoFlipAfter) {
      if (!currentPackSession) return;
      const draws = currentPackSession.draws;
      const finalIdx = draws.length - 1;
      const finalDraw = draws[finalIdx];
      const finalSlotEl = fanSlotEls[finalIdx];

      const stageRect = stageCenter.getBoundingClientRect();
      let startDx = 0;
      let startDy = 0;
      let startScale = 0.76;
      if (finalSlotEl) {
        const sRect = finalSlotEl.getBoundingClientRect();
        startDx = (sRect.left + sRect.width * 0.5) - (stageRect.left + stageRect.width * 0.5);
        startDy = (sRect.top + sRect.height * 0.5) - (stageRect.top + stageRect.height * 0.5);
        startScale = Math.max(0.5, Math.min(0.95, sRect.width / Math.max(1, stageRect.width)));
      }

      // 压轴卡立即交棒给 Hero 主舞台，前两张柔和退场后彻底清空 fanStage，绝不残留阴影/拦截点击！
      fanSlotEls.forEach((el, idx) => {
        if (idx === finalIdx) {
          el.style.display = 'none';
          el.classList.add('elevating-hero');
        } else {
          el.classList.add('docking-out');
        }
      });
      fanStage.classList.remove('active');
      fanStage.style.pointerEvents = 'none';
      later(() => {
        if (fanStage && phase !== 'CASCADE_DEAL' && phase !== 'FAN_REVEAL') {
          fanStage.style.display = 'none';
          fanStage.innerHTML = '';
        }
      }, 360);

      isFinalClimaxPending = true;
      heroSlotIndex = finalIdx;
      populateHeroCard(finalDraw);

      const rt = rarityTheme(finalDraw.card.rarity);
      ambientEl.style.setProperty('--gr-stage-aura', rt.stageAura);
      setSunburstMode(finalDraw.card.rarity);
      playCardEmerge();

      cardRig.classList.add('elevated');
      cardRig.style.transition = 'none';
      cardRig.style.opacity = '1';
      cardRig.style.transform = `translate3d(${startDx.toFixed(1)}px, ${startDy.toFixed(1)}px, 0) scale(${startScale.toFixed(3)}) rotateZ(12deg)`;
      void cardRig.offsetWidth;

      cardRig.style.transition = isReducedMotion()
        ? 'transform 220ms ease, opacity 200ms ease'
        : 'transform 560ms cubic-bezier(0.2, 1.08, 0.3, 1), opacity 240ms ease';
      cardRig.style.transform = 'translate3d(0px, 0px, 0) scale(1) rotateZ(0deg)';

      enterCardBackPhase(true);

      if (autoFlipAfter) {
        later(() => {
          if (phase === 'CARD_BACK' && isFinalClimaxPending) {
            triggerHeroFlip(true, true);
          }
        }, isReducedMotion() ? 240 : 620);
      }
    }

    function enterCardBackPhase(isFinalClimax) {
      if (!currentDraw) return;
      phase = 'CARD_BACK';
      showingFront = false;
      flipAngle = 0;
      idleSwayEnabled = true;
      swayStartAt = performance.now();

      cardRig.classList.add('elevated');
      faceBack.style.display = 'flex';
      faceFront.style.display = 'none';
      backTapCta.style.display = '';

      if (isFinalClimax) {
        card3DBody.classList.add('final-anticipation');
        backTapCta.textContent = '✨ 压轴稀有卡 · 轻点揭晓！';
      } else {
        card3DBody.classList.remove('final-anticipation');
        backTapCta.textContent = '✨ 轻点卡片或横滑翻开';
      }

      const { pack, card, isPreview } = currentDraw;
      const rt = rarityTheme(card.rarity);
      const stats = window.LabCards.getStats();

      setStepIndicator(2, isFinalClimax ? '压轴稀有卡就位 · 轻点揭晓' : (isPreview ? '试拆体验 · 轻点卡背翻开' : '精装卡背 · 轻点翻开'));
      captionEl.textContent = isFinalClimax
        ? `压轴稀有卡已抵达主舞台 · 感受【${rt.sense}】· 轻点翻开终极惊喜！`
        : `${pack.name} 专属精装卡背 · ${rt.label} · 轻点揭晓闪卡`;

      dockEl.innerHTML = `
        <span class="gr-hud-btn" style="cursor:default;">${isPreview ? '试拆体验（不入册）' : `典藏册 ${stats.uniqueCount}/${stats.totalCards}`}</span>
        <button class="gr-hud-btn gold" id="grFlipNowBtn" type="button">✨ ${isFinalClimax ? '揭晓压轴稀有卡' : '翻开实体闪卡'}</button>
      `;
      dockEl.querySelector('#grFlipNowBtn').addEventListener('click', () => triggerHeroFlip(true, true));
    }

    // 触发 SSR 专属爆炸高潮（首次揭晓 & 点击「💥 重放专属大招」共用！）
    function triggerSSRClimax(item, isReplay) {
      if (!item || item.rarity !== 'SSR') return;
      ensureCtx();
      const rect = card3DBody.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;

      card3DBody.setAttribute('data-ssr-fx', item.id);
      faceFront.setAttribute('data-ssr-fx', item.id);
      card3DBody.classList.remove('ssr-exploding');
      faceFront.classList.remove('ssr-exploding');
      void card3DBody.offsetWidth;
      card3DBody.classList.add('ssr-exploding');
      faceFront.classList.add('ssr-exploding');

      setSunburstMode('SSR');
      triggerLightBurstVisual('gold-burst');
      spawnRevealCelebration(cx, cy, 'SSR', false);
      showSSRBanner(item);

      if (window.LabSSRFx && typeof window.LabSSRFx.triggerReveal === 'function') {
        try {
          window.LabSSRFx.triggerReveal(item.id, cx, cy, { fullscreen: true });
        } catch (_) {}
      }

      if (isReplay) {
        playRevealFanfare('SSR');
      }

      later(() => {
        if (card3DBody) card3DBody.classList.remove('ssr-exploding');
        if (faceFront) faceFront.classList.remove('ssr-exploding');
      }, 3200);
    }

    function triggerRarityRevealEffects(item) {
      const rect = card3DBody.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;

      if (item.rarity === 'SSR') {
        playRevealFanfare('SSR');
        triggerSSRClimax(item, false);
      } else if (item.rarity === 'SR') {
        setSunburstMode('SR');
        triggerLightBurstVisual('sr-burst');
        spawnRevealCelebration(cx, cy, 'SR', false);
        playRevealFanfare('SR');
        if (window.LabSSRFx && typeof window.LabSSRFx.triggerRarityBurst === 'function') {
          try { window.LabSSRFx.triggerRarityBurst('SR', cx, cy); } catch (_) {}
        }
      } else {
        setSunburstMode('R');
        spawnRevealCelebration(cx, cy, 'R', false);
        playRevealFanfare('R');
        if (window.LabSSRFx && typeof window.LabSSRFx.triggerRarityBurst === 'function') {
          try { window.LabSSRFx.triggerRarityBurst('R', cx, cy); } catch (_) {}
        }
      }
    }

    function triggerHeroFlip(toFront, withCelebration) {
      if (phase === 'FLIPPING' || !currentDraw) return;
      ensureCtx();

      const item = currentDraw.card;
      const needsSSRCharge = toFront && withCelebration && item.rarity === 'SSR' && !isReducedMotion();

      if (needsSSRCharge) {
        phase = 'FLIPPING';
        idleSwayEnabled = false;
        pointerActive = false;
        card3DBody.classList.remove('final-anticipation');
        card3DBody.classList.add('ssr-charging');
        playSSRChargeUp();
        captionEl.textContent = '✨ 金光蓄力中… SSR 专属特效即将引爆！';

        later(() => {
          card3DBody.classList.remove('ssr-charging');
          executeFlipAnimation(toFront, withCelebration);
        }, 240);
        return;
      }

      card3DBody.classList.remove('final-anticipation');
      executeFlipAnimation(toFront, withCelebration);
    }

    function executeFlipAnimation(toFront, withCelebration) {
      if (!currentDraw) return;
      phase = 'FLIPPING';
      idleSwayEnabled = false;
      pointerActive = false;
      tiltTarget = { nx: 0, ny: 0, sc: 1 };

      const item = currentDraw.card;

      // prefers-reduced-motion 简洁淡切
      if (isReducedMotion()) {
        showingFront = toFront;
        flipAngle = toFront ? 180 : 0;
        faceBack.style.display = toFront ? 'none' : 'flex';
        faceFront.style.display = toFront ? 'flex' : 'none';
        if (toFront && withCelebration) {
          hasRevealedOnce = true;
          isFinalClimaxPending = false;
          if (currentPackSession) fanFlipped[heroSlotIndex] = true;
          triggerRarityRevealEffects(item);
          dispatchPackCollectedOnce();
        }
        if (toFront) enterCardFrontPhase();
        else {
          phase = 'CARD_BACK';
          backTapCta.style.display = 'none';
          updateRevealedHUD(false);
        }
        return;
      }

      const startAngle = showingFront ? 180 : 0;
      const endAngle = toFront ? 180 : 0;
      const dir = toFront ? 1 : -1;
      let swapped = false;

      playFlipWhoosh();

      const windupMs = 130;
      const spinMs = withCelebration ? (item.rarity === 'SSR' ? 720 : 660) : 540;
      const t0 = performance.now();

      function animateFlip(now) {
        if (phase !== 'FLIPPING') return;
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
        tiltCurr.sc = 1 + Math.sin(sp * Math.PI) * 0.095;

        const distTo90 = Math.abs(flipAngle - 90);
        if (distTo90 < 24) {
          cardEdgeFlash.style.opacity = Math.pow(1 - distTo90 / 24, 1.65).toFixed(3);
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
            isFinalClimaxPending = false;
            if (currentPackSession) fanFlipped[heroSlotIndex] = true;
            triggerRarityRevealEffects(item);
            dispatchPackCollectedOnce();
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
            hideSSRBanner();
            setStepIndicator(3, '卡背细节对照 · 与正面同框同材质');
            updateRevealedHUD(false);
          }
        }
      }
      animRafIds.push(requestAnimationFrame(animateFlip));
    }

    // 渲染底部 3连抽卡片快速切换陈列条（点击任意卡切到 Hero 3D 主舞台）
    function renderShowcaseBar() {
      if (!showcaseBar) return;
      if (!currentPackSession || currentPackSession.draws.length <= 1) {
        showcaseBar.innerHTML = '';
        showcaseBar.classList.remove('visible');
        overlay.classList.remove('has-showcase');
        return;
      }

      const draws = currentPackSession.draws;
      overlay.classList.add('has-showcase');
      showcaseBar.classList.add('visible');
      showcaseBar.innerHTML = draws.map((d, idx) => {
        const c = d.card;
        const thumb = window.LabCards.resolveImg(c.render || c.img);
        const isActive = idx === heroSlotIndex;
        return `
          <button type="button" class="gr-showcase-chip rarity-${c.rarity}${isActive ? ' active' : ''}" data-show-idx="${idx}">
            <img class="gr-showcase-thumb" src="${thumb}" alt="${c.name}" />
            <span class="gr-showcase-meta">
              <span class="gr-showcase-name">${c.name}</span>
              <span class="gr-showcase-tags">
                <span class="gr-showcase-rar">${c.rarity}</span>
                ${d.isNew ? '<span class="gr-showcase-new">NEW</span>' : ''}
              </span>
            </span>
          </button>
        `;
      }).join('');

      showcaseBar.querySelectorAll('.gr-showcase-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-show-idx'));
          if (!Number.isFinite(idx) || idx === heroSlotIndex) return;
          selectShowcaseSlot(idx);
        });
      });
    }

    function selectShowcaseSlot(idx) {
      if (!currentPackSession || !currentPackSession.draws[idx]) return;
      window.LabSound.pop();
      heroSlotIndex = idx;
      const nextDraw = currentPackSession.draws[idx];
      isFinalClimaxPending = false;
      hideSSRBanner();
      populateHeroCard(nextDraw);
      showingFront = true;
      flipAngle = 180;
      faceBack.style.display = 'none';
      faceFront.style.display = 'flex';
      setSunburstMode(nextDraw.card.rarity);

      const rt = rarityTheme(nextDraw.card.rarity);
      ambientEl.style.setProperty('--gr-stage-aura', rt.stageAura);

      if (nextDraw.card.rarity === 'SSR') {
        showSSRBanner(nextDraw.card);
      }
      enterCardFrontPhase();
    }

    function enterCardFrontPhase() {
      if (!currentDraw) return;
      phase = 'CARD_FRONT';
      showingFront = true;
      flipAngle = 180;
      idleSwayEnabled = true;
      swayStartAt = performance.now();
      gyroBaseline = null;

      const { card: item, isPreview } = currentDraw;
      if (faceFront) {
        faceFront.classList.remove('playing-live');
        void faceFront.offsetWidth;
        faceFront.classList.add('playing-live');
        later(() => faceFront && faceFront.classList.remove('playing-live'), 2150);
      }

      if (item.rarity === 'SSR') {
        showSSRBanner(item);
      } else {
        hideSSRBanner();
      }

      renderShowcaseBar();
      setStepIndicator(3, isPreview ? '试拆体验（不入册）· 拖动/倾斜赏玩' : '实景 Live 闪卡已揭晓 · 拖动/倾斜赏玩');
      captionEl.innerHTML = `<span class="gr-quote-bar gr-tip-box">${item.name}：${item.line}</span>`;
      updateRevealedHUD(true);
    }

    function updateRevealedHUD(isOnFront) {
      if (!currentDraw) return;
      const { card: item, inspectOnly, isPreview } = currentDraw;
      const stats = window.LabCards.getStats();
      const onAlbumPage = /cards\.html/.test(location.pathname);
      const isSSR = !!(isOnFront && item && item.rarity === 'SSR');

      const btnSSRHtml = isSSR
        ? `<button class="gr-hud-btn gold gr-ssr-replay-btn" id="grReplaySSRBtn" type="button">💥 重放专属大招</button>`
        : '';

      if (isPreview) {
        dockEl.innerHTML = `
          ${btnSSRHtml}
          <button class="gr-hud-btn" id="grToggleSideBtn" type="button">🔄 ${isOnFront ? '翻看卡背' : '翻回正面'}</button>
          <button class="gr-hud-btn" id="grRetryPreviewBtn" type="button">✨ 再试拆一包</button>
          <button class="gr-hud-btn primary" id="grDoneBtn" type="button">关闭（不入册）</button>
        `;
        dockEl.querySelector('#grToggleSideBtn').addEventListener('click', () => triggerHeroFlip(!showingFront, false));
        dockEl.querySelector('#grRetryPreviewBtn').addEventListener('click', () => {
          const nextSession = drawPackSession({
            packId: lastShowOpts && lastShowOpts.packId,
            save: false,
            guaranteeSSR: !!(lastShowOpts && lastShowOpts.guaranteeSSR),
            forceCardId: lastShowOpts && lastShowOpts.forceCardId,
            count: 3,
          });
          if (nextSession) startBoosterSequence(nextSession);
        });
        dockEl.querySelector('#grDoneBtn').addEventListener('click', close);
      } else {
        dockEl.innerHTML = `
          ${btnSSRHtml}
          <button class="gr-hud-btn" id="grToggleSideBtn" type="button">🔄 ${isOnFront ? '翻看卡背' : '翻回正面'}</button>
          ${!onAlbumPage ? `<a class="gr-hud-btn" href="${albumHref()}">典藏册 ${stats.uniqueCount}/${stats.totalCards}</a>` : ''}
          <button class="gr-hud-btn primary" id="grDoneBtn" type="button">${inspectOnly ? '返回展示台' : '收入典藏册 · 继续'}</button>
        `;
        dockEl.querySelector('#grToggleSideBtn').addEventListener('click', () => triggerHeroFlip(!showingFront, false));
        dockEl.querySelector('#grDoneBtn').addEventListener('click', close);
      }

      const btnSSR = dockEl.querySelector('#grReplaySSRBtn');
      if (btnSSR) {
        btnSSR.addEventListener('click', () => {
          triggerSSRClimax(item, true);
        });
      }
    }

    function close() {
      // 若真抽包已落库但用户提前点关闭，补发一次收藏刷新事件保持首页/典藏册徽标同步
      dispatchPackCollectedOnce();
      clearPending();
      stopRenderLoop();
      phase = 'IDLE';
      gyroBaseline = null;
      gyroActive = false;
      hideSSRBanner();
      if (window.LabSSRFx && typeof window.LabSSRFx.clear === 'function') {
        try { window.LabSSRFx.clear(); } catch (_) {}
      }
      if (bgCtx && fgCtx) {
        bgCtx.clearRect(0, 0, W, H);
        fgCtx.clearRect(0, 0, W, H);
      }
      canvasHadParticles = false;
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

      if (window.LabCards && (typeof window.LabCards.drawPack === 'function' || typeof window.LabCards.drawOne === 'function')) {
        const session = drawPackSession({
          packId: custom && custom.packId,
          save: !(custom && custom.preview),
          guaranteeSSR: !!(custom && custom.guaranteeSSR),
          forceCardId: custom && custom.forceCardId,
          count: 3,
        });
        if (session && session.draws.length > 0) {
          startBoosterSequence(session);
        }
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
      startDirectInspect({ card: item, pack, count, isNew: false, inspectOnly: true, isPreview: false });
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
    playCardDeal,
    playSSRClimax: () => playRevealFanfare('SSR'),
  };

  window.addEventListener('pointerdown', unlock, { once: true, passive: true });
})();
