/**
 * 轻量 Web Audio 拟真 Foley 音效 + 暗房聚光 3D 实体镭射卡包连续剧场系统（3选1幸运抽卡升级版）
 * - 几率触发：答对题目约 10 次触发 1~2 次（最少间隔 3 题防刷屏，第 9 题保底触发一次），点「试拆一包」100% 触发
 * - 绝不抢话：答对题目后自动等待当前语音朗读与业务动画结束再优雅弹出拆包
 * - 第一幕（丝滑拉链撕包）：零重排阻尼跟手引擎 + GPU clip-path 锯齿封口 + 立体银色铝箔卷轴柱 + 火花滋啦声
 * - 第二幕（光爆 + 3 张神秘卡背飞出列阵）：全屏白金光爆 + 3D 丝绸彩带喷泉 + 3 张神秘卡背扇形悬浮呼吸（温柔语音引导三选一）
 * - 第三幕（3 选 1 锁定与抽出惊艳特效）：清脆聚能破空音效 + 锁定光环/上升星芒流光束 + 未选卡优雅沉降退场 + 选中卡 3D 弧线飞升至中央主舞台（仅收录被抽中的这 1 张卡！）
 * - 第四幕（打开闪卡）：SSR 520ms 史诗金光蓄力震颤 + 860ms 厚重 3D 翻面 + 全屏 SSR 专属大招/礼花 + 小女孩语音自动朗读角色台词
 */
(function () {
  let ctx = null;
  let noiseBuffer = null;
  let lastTickTime = 0;

  function safeGetStorage(key, fallback) {
    if (window.LabCommon && typeof window.LabCommon.safeGetStorage === 'function') {
      return window.LabCommon.safeGetStorage(key, fallback);
    }
    const def = fallback === undefined ? null : fallback;
    try {
      const val = window.localStorage.getItem(key);
      return val === null ? def : val;
    } catch (_) {
      return def;
    }
  }

  function safeSetStorage(key, value) {
    if (window.LabCommon && typeof window.LabCommon.safeSetStorage === 'function') {
      return window.LabCommon.safeSetStorage(key, value);
    }
    try {
      window.localStorage.setItem(key, String(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  let muted = safeGetStorage('lab_sfx_muted', '0') === '1';
  let pendingForceOpenTimer = null;
  let pendingLuckyDelayTimer = null;
  let pendingAfterVoiceTimer = null;
  let luckyCancelToken = 0;

  function clearPendingForceTimer() {
    if (pendingForceOpenTimer !== null) {
      clearTimeout(pendingForceOpenTimer);
      pendingForceOpenTimer = null;
    }
  }

  function cancelPendingPack() {
    luckyCancelToken += 1;
    clearPendingForceTimer();
    if (pendingLuckyDelayTimer !== null) {
      clearTimeout(pendingLuckyDelayTimer);
      pendingLuckyDelayTimer = null;
    }
    if (pendingAfterVoiceTimer !== null) {
      clearTimeout(pendingAfterVoiceTimer);
      pendingAfterVoiceTimer = null;
    }
  }

  function notifyAudioMuteChange() {
    try {
      window.dispatchEvent(new CustomEvent('lab-audio-mute-change', { detail: { muted } }));
    } catch (_) {}
  }

  const DROP_COUNTER_KEY = 'lab_win_since_pack_v1';
  const COLLECTION_KEY = 'lab_card_collection_v1';
  const RARITY_RANK = { N: 1, R: 2, SR: 3, SSR: 4, MAX: 5 };

  function safeNum(v, fallback, minV, maxV) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    let out = n;
    if (minV !== undefined) out = Math.max(minV, out);
    if (maxV !== undefined) out = Math.min(maxV, out);
    return out;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function foilTypeForRarity(rarity) {
    if (rarity === 'MAX') return 'max-prism';
    if (rarity === 'SSR') return 'etched';
    if (rarity === 'SR') return 'reverse-holo';
    if (rarity === 'N') return 'normal';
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
    try {
      const c = ensureCtx();
      if (!c) return;
      const nyquistCap = Math.max(2000, Math.min(14000, (c.sampleRate || 44100) * 0.44));
      const f0 = safeNum(freq, 440, 20, nyquistCap);
      const d0 = safeNum(startOffset, 0, 0, 10);
      const du = safeNum(duration, 0.12, 0.015, 5);
      const pk = safeNum(gainPeak, 0.14, 0.0005, 0.6);
      const now = c.currentTime + d0;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(f0, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(safeNum(endFreq, f0, 20, nyquistCap), now + du);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(pk, now + Math.min(0.018, du * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + du);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.onended = () => {
        try { osc.disconnect(); gain.disconnect(); } catch (_) {}
      };
      osc.start(now);
      osc.stop(now + du + 0.03);
    } catch (_) {}
  }

  function noiseBurst(delay, dur, freqStart, freqEnd, q, peak) {
    try {
      const c = ensureCtx();
      if (!c || !noiseBuffer) return;
      const nyquistCap = Math.max(2000, Math.min(12000, (c.sampleRate || 44100) * 0.43));
      const d0 = safeNum(delay, 0, 0, 10);
      const du = safeNum(dur, 0.08, 0.015, 5);
      const fs = safeNum(freqStart, 2800, 80, nyquistCap);
      const fe = safeNum(freqEnd, fs, 80, nyquistCap);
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
      src.onended = () => {
        try { src.disconnect(); filter.disconnect(); gain.disconnect(); } catch (_) {}
      };
      src.start(t0, Math.random() * 1.2);
      src.stop(t0 + du + 0.02);
    } catch (_) {}
  }

  // 摇包：真实铝箔袋揉搓沙沙声 + 最高候选稀有度微光回响（支持 N / R / SR / SSR / MAX）
  function playPackShake(rarity) {
    noiseBurst(0.00, 0.11, 3400, 4800, 3.2, 0.14);
    noiseBurst(0.14, 0.12, 4200, 2600, 2.8, 0.15);
    noiseBurst(0.28, 0.10, 3000, 5200, 3.5, 0.12);
    noiseBurst(0.42, 0.09, 3800, 2800, 3.0, 0.09);
    if (rarity === 'MAX') {
      tone(880, 0.08, 0.36, 'sine', 0.075);
      tone(1318.5, 0.16, 0.42, 'triangle', 0.085);
      tone(1760, 0.24, 0.44, 'sine', 0.07);
      tone(2637.0, 0.32, 0.38, 'sine', 0.055);
    } else if (rarity === 'SSR') {
      tone(880, 0.12, 0.32, 'sine', 0.065);
      tone(1318.5, 0.22, 0.38, 'triangle', 0.075);
      tone(1760, 0.32, 0.32, 'sine', 0.045);
    } else if (rarity === 'SR') {
      tone(740, 0.12, 0.28, 'sine', 0.055);
      tone(987.8, 0.22, 0.30, 'sine', 0.06);
    } else if (rarity === 'N') {
      tone(523.25, 0.16, 0.22, 'sine', 0.042);
    } else {
      tone(587.3, 0.14, 0.26, 'sine', 0.05);
    }
  }

  // 实时逐寸撕口颗粒声（铝箔拉链滋-咔-滋 + 火花脆响）
  function playTearTick(progress, speedFactor) {
    const c = ensureCtx();
    if (!c) return;
    const now = performance.now();
    if (now - lastTickTime < 36) return;
    lastTickTime = now;

    const p = safeNum(progress, 0.5, 0, 1);
    const spd = safeNum(speedFactor, 1, 0.45, 1.65);
    const baseFreq = 2600 + p * 2700 + (Math.random() * 620 - 310);
    noiseBurst(0, 0.062, baseFreq, baseFreq * 1.42, 3.9, 0.135 * spd);
    noiseBurst(0.011, 0.036, 6300, 3500, 5.2, 0.088 * spd);
    tone(310 + p * 540, 0, 0.078, 'sine', 0.032 * spd);
    if (Math.random() < 0.46) {
      tone(1650 + p * 1850, 0.008, 0.044, 'triangle', 0.024 * spd);
    }
  }

  // 第二幕光爆爆发：封口脆断 + 空气光波冲击 + 彩带破空呼啸 + 虹彩晶莹升调（含 N 清雅 / MAX 天穹超频）
  function playLightBurst(rarity) {
    noiseBurst(0.00, 0.075, 5200, 1800, 1.9, rarity === 'N' ? 0.18 : 0.24);
    tone(rarity === 'MAX' ? 118 : 148, 0.01, rarity === 'MAX' ? 0.48 : 0.38, 'sine', rarity === 'MAX' ? 0.26 : 0.22, 38);
    noiseBurst(0.03, 0.85, 380, rarity === 'MAX' ? 3800 : 2800, 1.3, rarity === 'N' ? 0.12 : 0.17);
    noiseBurst(0.22, 0.78, 1700, 620, 1.8, 0.09);
    const notes = rarity === 'MAX'
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0, 2637.0, 3135.96]
      : rarity === 'SSR'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0]
        : rarity === 'SR'
          ? [493.88, 659.25, 739.99, 987.77, 1318.5, 1479.98]
          : rarity === 'N'
            ? [440, 523.25, 659.25, 783.99]
            : [440, 554.37, 659.25, 880, 1108.73];
    const pk = rarity === 'MAX' ? 0.096 : rarity === 'N' ? 0.068 : 0.085;
    notes.forEach((f, idx) => {
      tone(f, 0.04 + idx * (rarity === 'MAX' ? 0.052 : 0.065), rarity === 'MAX' ? 0.66 : 0.56, idx % 2 === 0 ? 'sine' : 'triangle', pk);
    });
  }

  // 第二幕级联飞出单卡发牌音效（0ms / 130ms / 260ms 音高递增）
  function playCardDeal(slotIndex) {
    const idx = safeNum(slotIndex, 0, 0, 5);
    const pitchMul = 1 + idx * 0.16;
    noiseBurst(0.0, 0.19, 720 * pitchMul, 2600 * pitchMul, 1.9, 0.12);
    tone(330 * pitchMul, 0.01, 0.16, 'sine', 0.075, 520 * pitchMul);
    tone(660 * pitchMul, 0.04, 0.22, 'triangle', 0.055, 880 * pitchMul);
  }

  // 第三幕：3选1锁定聚能 + 破空抽出专属音效（含 N 轻盈清铃 / MAX 天穹超频）
  function playCardExtract(rarity) {
    // 1. 清脆水晶锁定叮声
    tone(rarity === 'MAX' ? 1046.5 : 880, 0.0, 0.12, 'sine', rarity === 'N' ? 0.10 : 0.14, rarity === 'MAX' ? 1567.98 : 1318.5);
    tone(rarity === 'MAX' ? 2093.0 : 1760, 0.03, 0.20, 'triangle', rarity === 'N' ? 0.08 : 0.11);
    // 2. 聚能拉升破空风声
    noiseBurst(0.08, 0.42, 620, rarity === 'MAX' ? 4600 : 3600, 1.8, rarity === 'N' ? 0.10 : 0.14);
    const endGlide = rarity === 'MAX' ? 1318.5 : rarity === 'SSR' ? 1046.5 : rarity === 'SR' ? 880 : rarity === 'N' ? 659.25 : 783.99;
    tone(293.66, 0.10, 0.42, 'sine', rarity === 'N' ? 0.075 : 0.095, endGlide);
    // 3. 稀有度流光共鸣星音
    if (rarity === 'MAX') {
      [1046.5, 1318.5, 1567.98, 2093.0, 2637.0].forEach((f, i) => {
        tone(f, 0.15 + i * 0.048, 0.54, i % 2 === 0 ? 'triangle' : 'sine', 0.096);
      });
    } else if (rarity === 'SSR') {
      [1046.5, 1318.5, 1567.98, 2093.0].forEach((f, i) => {
        tone(f, 0.18 + i * 0.055, 0.46, 'triangle', 0.085);
      });
    } else if (rarity === 'SR') {
      [783.99, 987.77, 1318.5].forEach((f, i) => {
        tone(f, 0.18 + i * 0.06, 0.40, 'triangle', 0.078);
      });
    } else if (rarity === 'N') {
      [587.33, 880].forEach((f, i) => {
        tone(f, 0.18 + i * 0.07, 0.30, 'sine', 0.062);
      });
    } else {
      [659.25, 880, 1046.5].forEach((f, i) => {
        tone(f, 0.18 + i * 0.06, 0.36, 'sine', 0.072);
      });
    }
  }

  // 3D 翻面甩卡风声
  function playFlipWhoosh() {
    noiseBurst(0.0, 0.28, 460, 2200, 1.5, 0.15);
    tone(310, 0.02, 0.20, 'sine', 0.075, 690);
  }

  // 第四幕 SSR/MAX 520ms 史诗金光蓄力上升音效
  function playSSRChargeUp(isMax) {
    tone(isMax ? 164.81 : 196, 0.00, 0.52, 'triangle', isMax ? 0.15 : 0.12, isMax ? 1046.5 : 783.99);
    tone(isMax ? 329.63 : 392, 0.03, 0.50, 'sine', isMax ? 0.12 : 0.10, isMax ? 2093.0 : 1567.98);
    tone(587.33, 0.10, 0.42, 'triangle', isMax ? 0.095 : 0.075, isMax ? 2637.0 : 2093.0);
    noiseBurst(0.00, 0.52, 520, isMax ? 6200 : 4800, 2.0, isMax ? 0.14 : 0.11);
  }

  // 集星晶莹双音星芒音效
  function playStarEarn() {
    tone(1318.5, 0.0, 0.15, 'sine', 0.11);
    tone(2093.0, 0.065, 0.26, 'triangle', 0.105);
    tone(2637.0, 0.11, 0.20, 'sine', 0.055);
  }

  // MAX 至臻创世级多八度黑金钻棱镜交响礼赞（气势与层次全面超越 SSR！）
  function playMAXClimax() {
    // 1. 殿堂深潜低音震撼 + 金铜和声基座
    tone(65.41, 0.0, 0.96, 'sine', 0.29, 32.7);
    tone(130.81, 0.01, 0.92, 'triangle', 0.17, 130.81);
    tone(196.0, 0.02, 0.86, 'triangle', 0.14);
    tone(261.63, 0.04, 0.82, 'sawtooth', 0.048);
    noiseBurst(0.01, 0.62, 850, 6200, 1.3, 0.13);

    // 2. 第一浪：多八度创世上升光辉琶音（C5 → G7）
    const primary = [523.25, 659.25, 783.99, 1046.5, 1174.66, 1318.5, 1567.98, 2093.0, 2637.0, 3135.96];
    primary.forEach((f, i) => {
      tone(f, 0.02 + i * 0.044, 0.92, i % 2 === 0 ? 'triangle' : 'sine', i < 5 ? 0.115 : 0.088);
    });

    // 3. 第二浪：0.44s 皇冠加冕星钻齐鸣和弦 + 高音星辰钟琴
    tone(130.81, 0.44, 0.72, 'sine', 0.14, 98.0);
    [523.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0].forEach((f, i) => {
      tone(f, 0.44 + i * 0.025, 0.84, 'sine', 0.082);
    });
    [2093.0, 2637.0, 3135.96, 3951.07, 4186.0].forEach((f, i) => {
      tone(f, 0.56 + i * 0.068, 0.48, 'sine', 0.052);
    });
  }

  // 升阶融合谐波爬升 + 破界星爆音效（晋升 MAX 自动串联 playMAXClimax！）
  function playAscensionFusion(toTier) {
    const target = String(toTier || 'R').toUpperCase();
    const fast = isReducedMotion();
    const breakAt = fast ? 0.14 : 0.66;

    // 1. 三颗星核/三张同卡螺旋聚能叮声
    if (!fast) {
      tone(523.25, 0.00, 0.20, 'sine', 0.095, 659.25);
      tone(659.25, 0.15, 0.20, 'sine', 0.105, 880.0);
      tone(880.0, 0.30, 0.24, 'triangle', 0.115, 1318.5);
    }

    // 2. 和声爬升聚能光束
    tone(220, 0.03, breakAt, 'triangle', 0.12, target === 'MAX' ? 1567.98 : 1046.5);
    tone(440, 0.06, breakAt, 'sine', 0.095, target === 'MAX' ? 2637.0 : 1760.0);
    noiseBurst(0.04, breakAt, 480, target === 'MAX' ? 5800 : 4200, 1.9, 0.11);

    // 3. 破界升阶瞬爆
    noiseBurst(breakAt, 0.18, 4800, 1200, 1.5, 0.17);
    tone(110, breakAt, 0.42, 'sine', 0.20, 48);

    if (target === 'MAX') {
      setTimeout(() => {
        playMAXClimax();
      }, Math.round(breakAt * 1000));
    } else if (target === 'SSR') {
      [523.25, 659.25, 783.99, 1046.5, 1567.98, 2093.0].forEach((f, i) => {
        tone(f, breakAt + 0.02 + i * 0.045, 0.62, 'triangle', 0.095);
      });
    } else {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        tone(f, breakAt + 0.02 + i * 0.05, 0.50, 'sine', 0.088);
      });
    }
  }

  // 揭晓分级礼赞音效（覆盖 N / R / SR / SSR / MAX 五档阶梯！）
  function playRevealFanfare(rarity) {
    if (rarity === 'MAX') {
      playMAXClimax();
      return;
    }
    if (rarity === 'SSR') {
      tone(74, 0.0, 0.58, 'sine', 0.26, 36);
      tone(130.81, 0.01, 0.68, 'triangle', 0.15, 130.81);
      tone(196.0, 0.03, 0.62, 'triangle', 0.12);
      noiseBurst(0.01, 0.42, 1200, 4800, 1.4, 0.11);
      const chord = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.5, 1567.98, 2093.0];
      chord.forEach((f, i) => {
        tone(f, 0.02 + i * 0.048, 0.78, i > 3 ? 'sine' : 'triangle', 0.11);
      });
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
    } else if (rarity === 'N') {
      const chord = [523.25, 659.25, 783.99];
      chord.forEach((f, i) => {
        tone(f, 0.02 + i * 0.068, 0.34, 'sine', 0.072);
      });
    } else {
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((f, i) => {
        tone(f, 0.02 + i * 0.06, 0.44, 'sine', 0.092);
      });
    }
  }

  // 几率触发判定：10 次约触发 1~2 次（至少间隔 3 次防刷屏，第 9 次保底）
  function shouldTriggerLuckyPack() {
    let count = Number(safeGetStorage(DROP_COUNTER_KEY, '0') || 0) || 0;
    count += 1;

    let hit = false;
    if (count >= 9) {
      hit = true;
    } else if (count >= 4) {
      hit = Math.random() < 0.22;
    }

    safeSetStorage(DROP_COUNTER_KEY, hit ? '0' : String(count));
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

  let _markGlassVoiceHook = null;

  // 10 主题独立角色原声播放（支持普通语音 & MAX 专属觉醒语音）
  function playCardVoice(cardOrId, tierOverride, opts) {
    if (muted || !cardOrId) return false;
    const LC = window.LabCards;
    const TTS = window.LabTTS;
    if (!TTS || typeof TTS.play !== 'function') return false;
    if (typeof TTS.isMuted === 'function' && TTS.isMuted()) return false;

    const card = (typeof cardOrId === 'string')
      ? (LC && LC.CARD_MAP && LC.CARD_MAP[cardOrId])
      : cardOrId;
    if (!card) return false;

    const src = (LC && typeof LC.getCardVoiceAudio === 'function')
      ? LC.getCardVoiceAudio(card, tierOverride)
      : '';
    const text = (LC && typeof LC.getCardSpokenLine === 'function')
      ? LC.getCardSpokenLine(card, tierOverride)
      : (card.line || '');
    if (!src && !text) return false;

    if (typeof _markGlassVoiceHook === 'function') {
      try { _markGlassVoiceHook(!!(opts && opts.fromGlassReward)); } catch (_) {}
    }

    try {
      TTS.play({
        src: src || undefined,
        text,
        lang: 'zh',
        onEnd: opts && typeof opts.onEnd === 'function' ? opts.onEnd : undefined,
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  // ============================================================================
  // 三选一候选抽卡引擎（未点选前绝不写入 localStorage！仅在点选抽出那 1 张时落库）
  // ============================================================================
  function prepareCandidateSession(opts) {
    const LC = window.LabCards;
    if (!LC) return null;
    const o = opts || {};
    const shouldSave = o.save !== false;
    const count = 3;
    const guaranteeSSR = !!o.guaranteeSSR;
    const forceTier = o.forceTier || null;
    const forceCardId = o.forceCardId || null;
    const forcedCard = (forceCardId && LC.CARD_MAP && LC.CARD_MAP[forceCardId]) ? LC.CARD_MAP[forceCardId] : null;

    let targetPackId = (forcedCard && forcedCard.packId) || o.packId;
    if (!targetPackId || !LC.PACK_MAP || !LC.PACK_MAP[targetPackId]) {
      const packs = LC.PACKS || [];
      targetPackId = packs.length ? packs[Math.floor(Math.random() * packs.length)].id : undefined;
    }
    const pack = (targetPackId && LC.PACK_MAP && LC.PACK_MAP[targetPackId]) || (LC.PACKS && LC.PACKS[0]);
    if (!pack) return null;

    // 若指定了 forceCardId 或 guaranteeSSR，锁定命中卡并在小朋友点选任意卡槽时绑定到该槽位（100% 命中且保留真实三选一乐趣）
    let lockedTargetCard = null;
    if (forcedCard) {
      lockedTargetCard = forcedCard;
    } else if (guaranteeSSR) {
      const packSSR = (pack.cards || [])
        .map((c) => (LC.CARD_MAP && LC.CARD_MAP[c.id]) || c)
        .filter((c) => c && (c.baseRarity || c.rarity) === 'SSR');
      const allSSR = (LC.ALL_CARDS || []).filter((c) => c && (c.baseRarity || c.rarity) === 'SSR');
      const ssrPool = packSSR.length ? packSSR : allSSR;
      if (ssrPool.length) {
        lockedTargetCard = ssrPool[Math.floor(Math.random() * ssrPool.length)];
      }
    }

    // 抽取 3 张同主题不重复候选卡（全程 save: false，未点选前零落库）
    const candidates = [];
    const seenIds = new Set();
    if (lockedTargetCard) {
      candidates.push(lockedTargetCard);
      seenIds.add(lockedTargetCard.id);
    }

    let attempts = 0;
    while (candidates.length < count && attempts < 30) {
      attempts += 1;
      let candidate = null;
      if (typeof LC.drawOne === 'function') {
        const res = LC.drawOne(pack.id, { save: false });
        candidate = res && res.card ? res.card : null;
      } else if (pack.cards && pack.cards.length) {
        const raw = pack.cards[Math.floor(Math.random() * pack.cards.length)];
        candidate = (LC.CARD_MAP && LC.CARD_MAP[raw.id]) || raw;
      }
      if (!candidate) break;
      if (!seenIds.has(candidate.id) || attempts > 18) {
        candidates.push(candidate);
        seenIds.add(candidate.id);
      }
    }

    // 兜底补齐 3 张候选
    const fallbackPool = (pack.cards || []).map((c) => (LC.CARD_MAP && LC.CARD_MAP[c.id]) || c);
    for (const c of fallbackPool) {
      if (candidates.length >= count) break;
      if (c && !seenIds.has(c.id)) {
        candidates.push(c);
        seenIds.add(c.id);
      }
    }
    while (candidates.length < count && candidates[0]) {
      candidates.push(candidates[0]);
    }

    // 随机打乱 3 张候选卡槽位，让左/中/右每一张都有真实悬念
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = candidates[i];
      candidates[i] = candidates[j];
      candidates[j] = tmp;
    }

    // 计算本包最高候选稀有度（仅供摇包验包氛围感应）
    let hintRarity = 'N';
    for (const c of candidates) {
      const r = (c && (c.baseRarity || c.rarity)) || 'R';
      if ((RARITY_RANK[r] || 1) > (RARITY_RANK[hintRarity] || 1)) {
        hintRarity = r;
      }
    }
    if (lockedTargetCard) {
      hintRarity = lockedTargetCard.baseRarity || lockedTargetCard.rarity || hintRarity;
    }
    if (forceTier && RARITY_RANK[forceTier]) {
      hintRarity = forceTier;
    }

    return {
      pack,
      candidates,
      lockedTargetCard,
      hintRarity,
      forceTier,
      shouldSave,
      isPreview: !shouldSave,
      pickedSlotIdx: -1,
      pickedDraw: null,
    };
  }

  function commitCandidatePick(session, slotIdx) {
    if (!session) return null;
    if (session.pickedDraw) return session.pickedDraw;

    const LC = window.LabCards;
    const safeIdx = Math.max(0, Math.min(session.candidates.length - 1, Number(slotIdx) || 0));
    if (session.lockedTargetCard) {
      session.candidates[safeIdx] = session.lockedTargetCard;
    }
    const pickedCard = session.candidates[safeIdx];
    if (!pickedCard) return null;

    const col = (LC && typeof LC.loadCollection === 'function') ? LC.loadCollection() : {};
    const prev = Number(col[pickedCard.id] || 0);
    let next = prev;
    let isNew = false;
    let starsEarned = 0;
    let totalStars = (LC && typeof LC.getStars === 'function') ? LC.getStars() : 0;

    if (session.shouldSave) {
      next = prev + 1;
      isNew = prev === 0;
      col[pickedCard.id] = next;
      if (LC && typeof LC.saveCollection === 'function') {
        LC.saveCollection(col);
      } else {
        safeSetStorage(COLLECTION_KEY, JSON.stringify(col));
      }
      if (LC && typeof LC.recordCardDrawReward === 'function') {
        const reward = LC.recordCardDrawReward(pickedCard.id);
        starsEarned = (reward && reward.starsAdded) || 0;
        totalStars = (reward && reward.totalStars) != null ? reward.totalStars : totalStars;
      }
    }

    const effectiveRarity = session.forceTier
      || ((LC && typeof LC.getEffectiveRarity === 'function') ? LC.getEffectiveRarity(pickedCard) : (pickedCard.rarity || 'R'));

    const cardPack = (LC && LC.PACK_MAP && LC.PACK_MAP[pickedCard.packId]) || session.pack;
    const drawResult = {
      card: pickedCard,
      pack: cardPack,
      count: next,
      isNew,
      starsEarned,
      totalStars,
      effectiveRarity,
      rarityOverride: session.forceTier || null,
      isPreview: session.isPreview,
      inspectOnly: false,
    };

    session.pickedSlotIdx = safeIdx;
    session.pickedDraw = drawResult;
    return drawResult;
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
    let foilCurlRoll = null;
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
    let frontName = null;
    let frontThemeTag = null;
    let frontDesc = null;
    let frontNum = null;
    let frontRarLabel = null;

    // 双层物理画布引擎状态（按需唤醒 rAF，静止零功耗）
    const IS_MOBILE_GPU = !!(
      (window.LabCommon && typeof window.LabCommon.isAppleTouchOrMobile === 'function' && window.LabCommon.isAppleTouchOrMobile()) ||
      (window.matchMedia && window.matchMedia('(any-pointer: coarse)').matches) ||
      (/Macintosh/i.test(navigator.userAgent || '') && (navigator.maxTouchPoints || 0) > 1) ||
      /iPad|iPhone|iPod|Android/i.test(navigator.userAgent || '')
    );
    let bgCanvas = null, fgCanvas = null, bgCtx = null, fgCtx = null;
    let W = 0, H = 0, DPR = 1;
    let ribbons = [], sparks = [], confetti = [], dustMotes = [], beams = [], shockwaves = [];
    let fxRaf = null;
    let fxLastTime = 0;
    let bgDirty = false;
    let fgDirty = false;
    let lastMobileHoloTs = 0;

    // 状态机：IDLE | PACK_IDLE | AUTO_TEAR | LIGHT_BURST | CASCADE_DEAL | PICK_ONE | EXTRACTING_ONE | CARD_BACK | FLIPPING | CARD_FRONT
    let phase = 'IDLE';
    let currentPackSession = null;
    let currentDraw = null;
    let fanSlotEls = [];
    let isFinalClimaxPending = false;
    let packCollectionDispatched = false;
    let packSpokeVoice = false;

    let currentOnClose = null;
    let closeHideTimer = null;
    let lastShowOpts = null;
    let lastShowAt = 0;
    let showingFront = false;
    let hasRevealedOnce = false;
    let pendingTimers = [];
    let animRafIds = [];
    let ssrExplodeTimer = null;
    let maxExplodeTimer = null;
    let playingLiveTimer = null;
    let prevActiveEl = null;
    let activeTearPointerId = null;
    let activeCardPointerId = null;
    let flipAnim = null;
    let globalKeyBound = false;

    // 零重排丝滑拉链阻尼状态（pointerdown 一次性缓存几何，pointermove 与 rAF 绝不触发同步重排）
    let tearTarget = 0;
    let tearDisplay = 0;
    let lastPaintedTear = -1;
    let tearVisualActive = false;
    let tearCurlActive = false;
    let tearDragging = false;
    let tearStartX = 0;
    let tearLastX = 0;
    let tearDownAt = 0;
    let tearOriginVal = 0;
    let tearTrackRect = null;
    let tearUsableW = 288;
    let autoTearStartAt = 0;
    let autoTearDurationMs = 960;
    let autoTearFromVal = 0;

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
    let cardDownX = 0, cardDownY = 0, cardDownTime = 0;

    function clearPending() {
      for (const id of pendingTimers) clearTimeout(id);
      pendingTimers = [];
      for (const id of animRafIds) cancelAnimationFrame(id);
      animRafIds = [];
      if (ssrExplodeTimer !== null) {
        clearTimeout(ssrExplodeTimer);
        ssrExplodeTimer = null;
      }
      if (maxExplodeTimer !== null) {
        clearTimeout(maxExplodeTimer);
        maxExplodeTimer = null;
      }
      if (playingLiveTimer !== null) {
        clearTimeout(playingLiveTimer);
        playingLiveTimer = null;
      }
      flipAnim = null;
    }

    function later(fn, ms) {
      const id = setTimeout(fn, ms);
      pendingTimers.push(id);
      return id;
    }

    function getStageCenterPoint() {
      const rect = stageCenter ? stageCenter.getBoundingClientRect() : null;
      if (rect && rect.width > 10 && rect.height > 10) {
        return { cx: rect.left + rect.width * 0.5, cy: rect.top + rect.height * 0.5 };
      }
      return { cx: window.innerWidth * 0.5, cy: window.innerHeight * 0.48 };
    }

    function enableIdleSwayIfDesktop() {
      if (IS_MOBILE_GPU || isReducedMotion()) {
        idleSwayEnabled = false;
        return;
      }
      idleSwayEnabled = true;
      swayStartAt = 0;
      wakeRenderLoop();
    }

    function getFocusableElements(container) {
      if (!container) return [];
      const nodes = container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      const list = [];
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (el.getAttribute('aria-hidden') === 'true') continue;
        const st = window.getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || st.pointerEvents === 'none') continue;
        if (el.offsetParent === null && st.position !== 'fixed') continue;
        list.push(el);
      }
      return list;
    }

    function focusInsideOverlay(preferredEl) {
      if (!overlay || !overlay.classList.contains('open')) return;
      const target = preferredEl || overlay.querySelector('#grCloseTop') || overlay;
      if (target && typeof target.focus === 'function') {
        try { target.focus({ preventScroll: true }); } catch (_) {}
      }
    }

    function bindGlobalKeyHandler() {
      if (globalKeyBound) return;
      globalKeyBound = true;
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (upOverlay && upOverlay.classList.contains('open')) {
            e.preventDefault();
            closeUpgradeDialog();
            return;
          }
          if (window.LabMax3D && typeof window.LabMax3D.isOpen === 'function' && window.LabMax3D.isOpen()) {
            return;
          }
          if (overlay && overlay.classList.contains('open')) {
            e.preventDefault();
            close();
          }
          return;
        }
        if (e.key === 'Tab') {
          let activeDialog = null;
          if (upOverlay && upOverlay.classList.contains('open')) {
            activeDialog = upOverlay;
          } else if (window.LabMax3D && typeof window.LabMax3D.isOpen === 'function' && window.LabMax3D.isOpen()) {
            return;
          } else if (overlay && overlay.classList.contains('open')) {
            activeDialog = overlay;
          }
          if (!activeDialog) return;
          const focusables = getFocusableElements(activeDialog);
          if (!focusables.length) {
            e.preventDefault();
            if (typeof activeDialog.focus === 'function') {
              try { activeDialog.focus({ preventScroll: true }); } catch (_) {}
            }
            return;
          }
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          const curr = document.activeElement;
          if (!activeDialog.contains(curr)) {
            e.preventDefault();
            try { (e.shiftKey ? last : first).focus({ preventScroll: true }); } catch (_) {}
          } else if (e.shiftKey && curr === first) {
            e.preventDefault();
            try { last.focus({ preventScroll: true }); } catch (_) {}
          } else if (!e.shiftKey && curr === last) {
            e.preventDefault();
            try { first.focus({ preventScroll: true }); } catch (_) {}
          }
        }
      });
    }

    function speakPackGuide(text) {
      if (muted || !text) return;
      if (window.LabTTS && typeof window.LabTTS.play === 'function') {
        if (typeof window.LabTTS.isMuted === 'function' && window.LabTTS.isMuted()) return;
        packSpokeVoice = true;
        try {
          window.LabTTS.play({ text, lang: 'zh' });
        } catch (_) {}
      }
    }

    function albumHref() {
      return /\/games\//.test(location.pathname) ? '../cards.html' : 'cards.html';
    }

    function ensurePackCss() {
      const prefix = /\/games\//.test(location.pathname) ? '../' : '';
      const ver = (typeof window !== 'undefined' && window.LAB_ASSET_VER) || '20261230d';
      const files = ['pack_opening.css', 'max_fx.css', 'max_3d_studio.css'];
      for (const file of files) {
        if (document.querySelector(`link[href*="${file}"]`)) continue;
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = `${prefix}assets/${file}?v=${ver}`;
        document.head.appendChild(link);
      }
    }

    function rarityTheme(rarity) {
      if (rarity === 'MAX') {
        return {
          label: 'MAX SUPREME',
          pips: '👑 MAX SUPREME',
          variant: '黑金钻棱镜',
          sense: '创世级 MAX 至臻气息',
          auraColor: '#FDE047',
          auraGlow: 'rgba(253, 224, 71, 0.78)',
          stageAura: 'rgba(253, 224, 71, 0.36)',
        };
      }
      if (rarity === 'SSR') {
        return {
          label: 'SECRET RARE',
          pips: '✦✦✦ SECRET RARE',
          variant: '棱镜星尘',
          sense: '耀眼鎏金 SSR 气息',
          auraColor: '#FACC15',
          auraGlow: 'rgba(250, 204, 21, 0.62)',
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
          auraGlow: 'rgba(192, 132, 252, 0.54)',
          stageAura: 'rgba(192, 132, 252, 0.26)',
        };
      }
      if (rarity === 'N') {
        return {
          label: 'NORMAL',
          pips: '◇ NORMAL',
          variant: '清雅珠光',
          sense: '清雅普通卡气息',
          auraColor: '#CBD5E1',
          auraGlow: 'rgba(203, 213, 225, 0.44)',
          stageAura: 'rgba(148, 163, 184, 0.20)',
        };
      }
      return {
        label: 'HOLO RARE',
        pips: '✦ HOLO RARE',
        variant: '全息闪卡',
        sense: '清澈虹彩 R 气息',
        auraColor: '#38BDF8',
        auraGlow: 'rgba(56, 189, 248, 0.46)',
        stageAura: 'rgba(56, 189, 248, 0.24)',
      };
    }

    function resolveDrawRarity(drawResult) {
      if (!drawResult) return 'R';
      if (drawResult.rarityOverride) return drawResult.rarityOverride;
      const item = drawResult.card;
      if (item && window.LabCards && typeof window.LabCards.getEffectiveRarity === 'function') {
        return window.LabCards.getEffectiveRarity(item);
      }
      return drawResult.effectiveRarity || (item && item.rarity) || 'R';
    }

    function applyCardAttributes(el, card, tierOverride) {
      if (!el || !card) return;
      const eff = tierOverride
        || ((window.LabCards && typeof window.LabCards.getEffectiveRarity === 'function')
          ? window.LabCards.getEffectiveRarity(card)
          : (card.rarity || 'R'));
      el.setAttribute('data-rarity', eff);
      el.setAttribute('data-foil-type', foilTypeForRarity(eff));
      if (eff === 'MAX') {
        el.setAttribute('data-max-fx', card.id);
        el.removeAttribute('data-ssr-fx');
      } else if (eff === 'SSR') {
        el.setAttribute('data-ssr-fx', card.id);
        el.removeAttribute('data-max-fx');
      } else {
        el.removeAttribute('data-ssr-fx');
        el.removeAttribute('data-max-fx');
      }
    }

    const MAX_CSS_VAR_KEYS = ['--max-p1', '--max-p2', '--max-p3', '--max-p4', '--max-border-grad', '--max-glow', '--max-aura'];
    function syncMaxCssVars(el, cardId, isMax) {
      if (!el) return;
      if (!isMax) {
        for (const k of MAX_CSS_VAR_KEYS) el.style.removeProperty(k);
        return;
      }
      if (window.LabMaxRegistry && typeof window.LabMaxRegistry.getMaxStyleVars === 'function') {
        const raw = window.LabMaxRegistry.getMaxStyleVars(cardId);
        if (typeof raw === 'string' && raw) {
          const decls = raw.split(';');
          for (const d of decls) {
            const idx = d.indexOf(':');
            if (idx <= 0) continue;
            const prop = d.slice(0, idx).trim();
            const val = d.slice(idx + 1).trim();
            if (prop.startsWith('--') && val) el.style.setProperty(prop, val);
          }
        }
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

    function getScreenOrientationAngle() {
      if (window.screen && window.screen.orientation && typeof window.screen.orientation.angle === 'number') {
        return window.screen.orientation.angle;
      }
      if (typeof window.orientation === 'number') {
        return window.orientation;
      }
      return 0;
    }

    function wrapDegDelta(curr, base) {
      let d = curr - base;
      while (d > 180) d -= 360;
      while (d < -180) d += 360;
      return d;
    }

    function handleOrientationReset() {
      gyroBaseline = null;
      gyroNx = 0;
      gyroNy = 0;
      if (overlay && overlay.classList.contains('open')) {
        resizeCanvases();
      }
    }

    function handleDeviceOrientation(e) {
      if (!overlay || !overlay.classList.contains('open')) return;
      if (isReducedMotion() || pointerActive) return;
      if (phase !== 'CARD_FRONT' && phase !== 'CARD_BACK') return;
      if (window.LabHolo && typeof window.LabHolo.isGyroActive === 'function' && !window.LabHolo.isGyroActive()) {
        if (gyroActive) {
          gyroActive = false;
          gyroBaseline = null;
          gyroNx = 0;
          gyroNy = 0;
        }
        return;
      }
      if (e.gamma == null || e.beta == null || !Number.isFinite(e.gamma) || !Number.isFinite(e.beta)) return;

      if (!gyroBaseline) {
        gyroBaseline = { beta: e.beta, gamma: e.gamma };
        return;
      }
      const dGamma = wrapDegDelta(e.gamma, gyroBaseline.gamma);
      const dBeta = wrapDegDelta(e.beta, gyroBaseline.beta);
      const angle = getScreenOrientationAngle();
      let rawX;
      let rawY;
      if (angle === 90) {
        rawX = dBeta / 28;
        rawY = -dGamma / 28;
      } else if (angle === -90 || angle === 270) {
        rawX = -dBeta / 28;
        rawY = dGamma / 28;
      } else if (angle === 180) {
        rawX = -dGamma / 28;
        rawY = -dBeta / 28;
      } else {
        rawX = dGamma / 28;
        rawY = dBeta / 28;
      }
      const nextNx = Math.max(-1, Math.min(1, rawX));
      const nextNy = Math.max(-1, Math.min(1, rawY));
      if (!gyroActive || Math.abs(nextNx - gyroNx) > 0.008 || Math.abs(nextNy - gyroNy) > 0.008) {
        gyroNx = nextNx;
        gyroNy = nextNy;
        gyroActive = true;
        wakeRenderLoop();
      }
    }

    // 一次性缓存撕口轨道几何宽度与起点（offsetWidth 不受 .pack-enter 缩放影响，火花锚点取 stageCenter）
    function syncTearGeometry() {
      if (!tearZone || !packTilt) return;
      const unscaledW = tearZone.offsetWidth || (stageCenter ? stageCenter.offsetWidth + 28 : 0);
      if (unscaledW > 40) {
        tearUsableW = Math.max(150, unscaledW - 28);
        packTilt.style.setProperty('--tear-w', `${tearUsableW.toFixed(1)}px`);
      }
      if (stageCenter) {
        const sr = stageCenter.getBoundingClientRect();
        if (sr.width > 40) {
          tearTrackRect = {
            left: sr.left - 14,
            top: sr.top - 16,
            width: sr.width + 28,
            height: 86,
          };
        }
      }
    }

    function resizeCanvases() {
      if (!bgCanvas || !fgCanvas) return;
      const rawW = (overlay && overlay.clientWidth) || (window.visualViewport && window.visualViewport.width) || window.innerWidth || 320;
      const rawH = (overlay && overlay.clientHeight) || (window.visualViewport && window.visualViewport.height) || window.innerHeight || 568;
      W = Math.max(1, Math.round(rawW));
      H = Math.max(1, Math.round(rawH));
      const maxDpr = IS_MOBILE_GPU ? 1.25 : 1.5;
      const maxPixels = IS_MOBILE_GPU ? 1200000 : 2500000;
      const rawDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const areaDpr = Math.sqrt(maxPixels / Math.max(1, W * H));
      DPR = Math.max(0.75, Math.min(rawDpr, areaDpr));
      const cw = Math.max(1, Math.floor(W * DPR));
      const ch = Math.max(1, Math.floor(H * DPR));
      [bgCanvas, fgCanvas].forEach((c) => {
        c.width = cw;
        c.height = ch;
        c.style.width = W + 'px';
        c.style.height = H + 'px';
      });
      bgCtx.setTransform(cw / W, 0, 0, ch / H, 0, 0);
      fgCtx.setTransform(cw / W, 0, 0, ch / H, 0, 0);
      bgDirty = false;
      fgDirty = false;

      if (phase === 'PACK_IDLE' || phase === 'AUTO_TEAR') {
        syncTearGeometry();
      }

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
      wakeRenderLoop();
    }

    function spawnRibbonFountain(mouthX, mouthY, mouthW, rarity) {
      if (isReducedMotion()) return;
      const isHigh = rarity === 'SSR' || rarity === 'MAX';
      const rayColor = rarity === 'MAX'
        ? '253, 224, 71'
        : rarity === 'SSR'
          ? '250, 204, 21'
          : rarity === 'SR'
            ? '192, 132, 252'
            : rarity === 'N'
              ? '203, 213, 225'
              : '56, 189, 248';
      shockwaves.push({ x: mouthX, y: mouthY, r: 18, maxR: rarity === 'MAX' ? 390 : 340, life: 0, maxLife: 0.65, color: '#FFFFFF', lineW: 5 });
      shockwaves.push({
        x: mouthX, y: mouthY, r: 12, maxR: rarity === 'MAX' ? 470 : 420, life: -0.07, maxLife: 0.82,
        color: isHigh ? '#FDE047' : rarity === 'SR' ? '#D8B4FE' : rarity === 'N' ? '#CBD5E1' : '#38BDF8',
        lineW: 3,
      });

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
        const palette = (isHigh && i % 4 === 0)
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
          col: i % 3 === 0 ? '#FFFFFF' : (isHigh ? '#FDE047' : RIBBON_PALETTES[i % RIBBON_PALETTES.length].front),
        });
      }
      wakeRenderLoop();
    }

    // 第三幕专属：3选1锁定光环 + 星芒粒子束 + 向主舞台中央汇聚的上升流光拖尾
    function spawnExtractionBurst(cx, cy, rarity, targetX, targetY) {
      if (isReducedMotion()) return;
      const ringCol = rarity === 'MAX' ? '#FDE047' : rarity === 'SSR' ? '#FDE047' : rarity === 'SR' ? '#E9D5FF' : rarity === 'N' ? '#E2E8F0' : '#7DD3FC';
      const subCol = rarity === 'MAX' ? '#F472B6' : rarity === 'SSR' ? '#F59E0B' : rarity === 'SR' ? '#A855F7' : rarity === 'N' ? '#94A3B8' : '#0EA5E9';
      const beamRgb = rarity === 'MAX' ? '253, 224, 71' : rarity === 'SSR' ? '253, 224, 71' : rarity === 'SR' ? '216, 180, 254' : rarity === 'N' ? '203, 213, 225' : '125, 211, 252';

      // 1. 双层锁定扩散光环
      shockwaves.push({ x: cx, y: cy, r: 16, maxR: rarity === 'MAX' ? 260 : 220, life: 0, maxLife: 0.58, color: '#FFFFFF', lineW: 5.5 });
      shockwaves.push({ x: cx, y: cy, r: 24, maxR: rarity === 'MAX' ? 340 : 290, life: -0.06, maxLife: 0.72, color: ringCol, lineW: 4 });
      if (rarity === 'MAX') {
        shockwaves.push({ x: cx, y: cy, r: 20, maxR: 380, life: -0.12, maxLife: 0.84, color: '#F472B6', lineW: 3.5 });
      }

      // 2. 垂直与扇形上升聚能光柱
      const beamTotal = IS_MOBILE_GPU ? 4 : 7;
      for (let i = 0; i < beamTotal; i++) {
        const spread = ((i / Math.max(1, beamTotal - 1)) - 0.5) * 0.9;
        beams.push({
          x: cx + spread * 44,
          y: cy + 36,
          angle: -Math.PI / 2 + spread * 0.35,
          width: 26 + Math.random() * 28,
          len: Math.max(360, H * 0.58),
          life: -i * 0.02,
          maxLife: 0.92 + Math.random() * 0.25,
          color: i % 2 === 0 ? '255, 255, 255' : beamRgb,
          alphaMax: rarity === 'N' ? 0.20 : 0.32,
        });
      }

      // 3. 璀璨星芒粒子束喷射
      const sparkCount = IS_MOBILE_GPU ? 22 : (rarity === 'N' ? 24 : 44);
      for (let i = 0; i < sparkCount; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 120 + Math.random() * 320;
        sparks.push({
          x: cx + (Math.random() - 0.5) * 32,
          y: cy + (Math.random() - 0.5) * 44,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 95,
          r: 2.0 + Math.random() * 3.4,
          life: -Math.random() * 0.1,
          maxLife: 0.68 + Math.random() * 0.52,
          col: i % 3 === 0 ? '#FFFFFF' : (i % 2 === 0 ? ringCol : subCol),
        });
      }

      // 4. 沿飞行轨迹上升的流光星尘拖尾
      if (Number.isFinite(targetX) && Number.isFinite(targetY)) {
        const trailSteps = IS_MOBILE_GPU ? 10 : 18;
        for (let k = 0; k < trailSteps; k++) {
          const frac = k / Math.max(1, trailSteps - 1);
          const arcLift = Math.sin(frac * Math.PI) * -54;
          const px = cx + (targetX - cx) * frac;
          const py = cy + (targetY - cy) * frac + arcLift;
          sparks.push({
            x: px + (Math.random() - 0.5) * 20,
            y: py + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 60,
            vy: -(45 + Math.random() * 85),
            r: 2.2 + Math.random() * 2.8,
            life: -(0.14 + frac * 0.34),
            maxLife: 0.58 + Math.random() * 0.35,
            col: k % 2 === 0 ? '#FFFFFF' : ringCol,
          });
        }
      }
      wakeRenderLoop();
    }

    function spawnRevealCelebration(cx, cy, rarity, isMini) {
      if (isReducedMotion()) return;
      const isMax = rarity === 'MAX';
      const isSSR = rarity === 'SSR';
      const ringCol = (isMax || isSSR) ? '#FDE047' : rarity === 'SR' ? '#D8B4FE' : rarity === 'N' ? '#CBD5E1' : '#7DD3FC';
      shockwaves.push({
        x: cx, y: cy,
        r: isMini ? 16 : 30,
        maxR: isMini ? 175 : (isMax ? 440 : isSSR ? 380 : 290),
        life: 0,
        maxLife: isMini ? 0.52 : (isMax ? 0.88 : 0.76),
        color: ringCol,
        lineW: isMini ? 3.5 : ((isMax || isSSR) ? 6.5 : 4.5),
      });
      if (!isMini && (isSSR || isMax)) {
        shockwaves.push({ x: cx, y: cy, r: 16, maxR: isMax ? 520 : 460, life: -0.08, maxLife: 0.96, color: '#FFFFFF', lineW: 3 });
        shockwaves.push({ x: cx, y: cy, r: 22, maxR: isMax ? 390 : 320, life: -0.16, maxLife: 0.84, color: isMax ? '#F472B6' : '#F59E0B', lineW: 4 });
        if (isMax) {
          shockwaves.push({ x: cx, y: cy, r: 28, maxR: 460, life: -0.24, maxLife: 0.92, color: '#38BDF8', lineW: 3.5 });
        }
      }
      const rawCount = isMini
        ? (rarity === 'SR' ? 16 : rarity === 'N' ? 8 : 10)
        : (isMax ? 76 : isSSR ? 60 : rarity === 'SR' ? 32 : rarity === 'N' ? 14 : 22);
      const count = IS_MOBILE_GPU ? Math.max(8, Math.round(rawCount * 0.5)) : rawCount;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (isMini ? 110 : 165) + Math.random() * (isMini ? 200 : ((isMax || isSSR) ? 440 : 300));
        const pal = ((isMax || isSSR) && i % 2 === 0)
          ? { front: '#FDE047', back: '#B45309' }
          : (rarity === 'SR' && i % 2 === 0)
            ? { front: '#D8B4FE', back: '#6B21A8' }
            : (rarity === 'N' && i % 2 === 0)
              ? { front: '#E2E8F0', back: '#64748B' }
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
      if (!isMini && (isSSR || isMax)) {
        const ssrSparks = IS_MOBILE_GPU ? (isMax ? 22 : 16) : (isMax ? 52 : 36);
        for (let i = 0; i < ssrSparks; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 140 + Math.random() * (isMax ? 440 : 380);
          sparks.push({
            x: cx, y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 40,
            r: 2.2 + Math.random() * 3.6,
            life: -Math.random() * 0.14,
            maxLife: 0.75 + Math.random() * 0.7,
            col: i % 4 === 0 ? '#FFFFFF' : (isMax && i % 4 === 1 ? '#F472B6' : (isMax && i % 4 === 2 ? '#38BDF8' : '#FDE047')),
          });
        }
      }
      wakeRenderLoop();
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

    // 仅在 rAF 或初始化时把 tearDisplay 写入 CSS 变量（零 getBoundingClientRect，零强制重排）
    function applyTearVisualState(val, deltaAdvance) {
      const clamped = Math.max(0, Math.min(1, val));
      if (Math.abs(clamped - lastPaintedTear) > 0.0002) {
        lastPaintedTear = clamped;
        packTilt.style.setProperty('--tear', clamped.toFixed(4));
      }

      const nextActive = clamped > 0.008;
      if (nextActive !== tearVisualActive) {
        tearVisualActive = nextActive;
        packCavity.classList.toggle('visible', nextActive);
        flapPeelPiece.classList.toggle('active', nextActive);
        tearKnob.classList.toggle('idle-pulse', !nextActive);
      }

      const nextCurl = clamped > 0.012 && clamped < 0.992;
      if (foilCurlRoll && nextCurl !== tearCurlActive) {
        tearCurlActive = nextCurl;
        foilCurlRoll.classList.toggle('active', nextCurl);
      }

      if (deltaAdvance > 0.0035 && clamped > 0.015 && clamped < 0.99) {
        const spdFactor = Math.min(1.65, 0.55 + deltaAdvance * 26);
        playTearTick(clamped, spdFactor);
        if (tearTrackRect) {
          const sx = tearTrackRect.left + 14 + clamped * tearUsableW;
          const sy = tearTrackRect.top + 61;
          emitTearSparks(sx, sy, deltaAdvance > 0.018 ? 6 : 4);
        }
      }
    }

    function stopRenderLoop() {
      if (fxRaf !== null) {
        cancelAnimationFrame(fxRaf);
        fxRaf = null;
      }
      fxLastTime = 0;
    }

    function wakeRenderLoop() {
      if (!overlay || !overlay.classList.contains('open')) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      startRenderLoop();
    }

    function startRenderLoop() {
      if (fxRaf !== null) return;
      if (!overlay || !overlay.classList.contains('open')) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      fxLastTime = 0;

      function tick(now) {
        if (!overlay || !overlay.classList.contains('open') || (typeof document !== 'undefined' && document.hidden)) {
          fxRaf = null;
          fxLastTime = 0;
          return;
        }
        let needsNextFrame = false;
        try {
          const reducedMotion = isReducedMotion();
          if (!fxLastTime || !Number.isFinite(fxLastTime)) fxLastTime = now;
          const rawDt = (now - fxLastTime) / 1000;
          const dt = Number.isFinite(rawDt) && rawDt > 0 ? Math.min(0.05, Math.max(0.004, rawDt)) : 0.016;
          fxLastTime = now;

          // 0. 驱动第一幕「丝滑拉链撕口」阻尼引擎（同源 rAF 时钟 + 零渐近卡死）
          if (phase === 'PACK_IDLE' || phase === 'AUTO_TEAR') {
            const prevTear = tearDisplay;

            if (phase === 'AUTO_TEAR') {
              if (!autoTearStartAt) autoTearStartAt = now;
              const dur = Math.max(120, autoTearDurationMs || 600);
              const t = Math.max(0, Math.min(1, (now - autoTearStartAt) / dur));
              // 三段式物理曲线：先慢破口蓄力 → 中段顺滑拉链加速 → 尾段清脆直达 1.0
              let curve = 0;
              if (t < 0.18) {
                curve = 0.12 * Math.pow(t / 0.18, 1.65);
              } else if (t < 0.80) {
                const mid = (t - 0.18) / 0.62;
                curve = 0.12 + 0.70 * (mid * (1.15 - 0.15 * mid));
              } else {
                const endP = (t - 0.80) / 0.20;
                curve = 0.82 + 0.18 * (1 - Math.pow(1 - endP, 2.2));
              }
              tearTarget = autoTearFromVal + (1 - autoTearFromVal) * curve;
              tearDisplay = tearTarget;
              if (t >= 1 || tearDisplay >= 0.992) {
                tearDisplay = 1;
                tearTarget = 1;
                applyTearVisualState(1, Math.max(0, 1 - prevTear));
                completeTearAndErupt();
              } else {
                applyTearVisualState(tearDisplay, Math.max(0, tearDisplay - prevTear));
                packTilt.style.setProperty('--pry', `${(tearDisplay * 6.5).toFixed(2)}deg`);
                needsNextFrame = true;
              }
            } else {
              const followAlpha = 1 - Math.pow(1 - 0.36, dt * 60);
              if (Math.abs(tearTarget - tearDisplay) > 0.0003) {
                tearDisplay += (tearTarget - tearDisplay) * followAlpha;
                if (Math.abs(tearTarget - tearDisplay) <= 0.0003) {
                  tearDisplay = tearTarget;
                }
                const delta = tearDisplay - prevTear;
                applyTearVisualState(tearDisplay, tearDragging ? Math.max(0, delta) : 0);
                if (tearDragging) {
                  packTilt.style.setProperty('--pry', `${(tearDisplay * 7.2).toFixed(2)}deg`);
                }
                if (Math.abs(tearTarget - tearDisplay) > 0.0003) {
                  needsNextFrame = true;
                }
              }
              if (tearDragging) needsNextFrame = true;
            }
          }

          // 1. 驱动双层物理特效画布（拆解 bgDirty / fgDirty：无前景粒子绝不清 fgCtx）
          let hasBgRibbon = false;
          let hasFgRibbon = false;
          for (let i = 0; i < ribbons.length; i++) {
            if (ribbons[i].layer === 'fg') hasFgRibbon = true;
            else hasBgRibbon = true;
          }
          const hasDust = !reducedMotion && dustMotes.length > 0;
          const hasBgFx = hasDust || beams.length > 0 || hasBgRibbon;
          const hasFgFx = hasFgRibbon || shockwaves.length > 0 || sparks.length > 0 || confetti.length > 0;

          if (bgCtx && (hasBgFx || bgDirty)) {
            bgCtx.clearRect(0, 0, W, H);
            bgDirty = hasBgFx;

            if (hasDust) {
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
              if (b.life < 0) continue;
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
          }

          if (fgCtx && (hasFgFx || fgDirty)) {
            fgCtx.clearRect(0, 0, W, H);
            fgDirty = hasFgFx;
          }

          if (ribbons.length > 0 && bgCtx && fgCtx) {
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
          }

          if (fgCtx && hasFgFx) {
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
              fgCtx.globalAlpha = (1 - p) * 0.82;
              fgCtx.lineWidth = sw.lineW * (1 - p * 0.72);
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

          if (hasBgFx || hasFgFx || bgDirty || fgDirty) {
            needsNextFrame = true;
          }

          // 1.5 与主渲染循环同帧推进 3D 翻面动画（杜绝双 rAF 错拍）
          if (phase === 'FLIPPING' && flipAnim && !flipAnim.finished) {
            if (!flipAnim.t0) flipAnim.t0 = now;
            const elapsed = Math.max(0, now - flipAnim.t0);
            if (elapsed < flipAnim.windupMs) {
              const p = elapsed / Math.max(1, flipAnim.windupMs);
              const ease = Math.sin(p * Math.PI * 0.5);
              flipAngle = flipAnim.startAngle - flipAnim.dir * 16 * ease;
              tiltCurr.sc = 1 - 0.03 * ease;
              needsNextFrame = true;
            } else {
              const sp = Math.max(0, Math.min(1, (elapsed - flipAnim.windupMs) / Math.max(1, flipAnim.spinMs)));
              const c1 = 1.38;
              const c3 = c1 + 1;
              const eased = 1 + c3 * Math.pow(sp - 1, 3) + c1 * Math.pow(sp - 1, 2);
              const windStart = flipAnim.startAngle - flipAnim.dir * 16;
              flipAngle = windStart + (flipAnim.endAngle - windStart) * eased;
              tiltCurr.sc = 1 + Math.sin(sp * Math.PI) * 0.095;

              const distTo90 = Math.abs(flipAngle - 90);
              if (distTo90 < 26) {
                cardEdgeFlash.style.opacity = Math.pow(1 - distTo90 / 26, 1.55).toFixed(3);
              } else {
                cardEdgeFlash.style.opacity = '0';
              }

              if (!flipAnim.swapped && ((flipAnim.toFront && flipAngle >= 90) || (!flipAnim.toFront && flipAngle <= 90))) {
                flipAnim.swapped = true;
                showingFront = flipAnim.toFront;
                faceBack.style.display = flipAnim.toFront ? 'none' : 'flex';
                faceFront.style.display = flipAnim.toFront ? 'flex' : 'none';
                if (flipAnim.toFront && flipAnim.withCelebration) {
                  hasRevealedOnce = true;
                  isFinalClimaxPending = false;
                  triggerRarityRevealEffects(flipAnim.item, flipAnim.effRarity);
                  dispatchPackCollectedOnce();
                }
              }

              if (sp >= 1) {
                completeFlipAnim();
              } else {
                needsNextFrame = true;
              }
            }
          }

          // 2. 驱动 3D 主舞台卡片姿态、±14deg 阻尼旋转、LabHolo 全息变量与移动端陀螺仪
          if (
            card3DBody &&
            !card3DBody.classList.contains('ssr-charging') &&
            (phase === 'CARD_BACK' || phase === 'CARD_FRONT' || phase === 'FLIPPING')
          ) {
            const gyroAllowed = gyroActive && !(window.LabHolo && typeof window.LabHolo.isGyroActive === 'function' && !window.LabHolo.isGyroActive());
            if (!gyroAllowed && gyroActive) {
              gyroActive = false;
              gyroBaseline = null;
            }
            if (!pointerActive && phase !== 'FLIPPING' && !reducedMotion) {
              if (gyroAllowed) {
                tiltTarget.nx = gyroNx;
                tiltTarget.ny = gyroNy;
                tiltTarget.sc = 1;
              } else if (idleSwayEnabled && !IS_MOBILE_GPU) {
                if (!swayStartAt) swayStartAt = now;
                const elapsed = Math.max(0, (now - swayStartAt) * 0.001);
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
            if (phase !== 'FLIPPING') {
              tiltCurr.sc += (tiltTarget.sc - tiltCurr.sc) * ease;
            }

            const settled =
              Math.abs(tiltTarget.nx - tiltCurr.nx) <= 0.002 &&
              Math.abs(tiltTarget.ny - tiltCurr.ny) <= 0.002 &&
              Math.abs(tiltTarget.sc - tiltCurr.sc) <= 0.0015;
            if (settled && !pointerActive && phase !== 'FLIPPING') {
              tiltCurr.nx = tiltTarget.nx;
              tiltCurr.ny = tiltTarget.ny;
              tiltCurr.sc = tiltTarget.sc;
            }

            const shouldWriteHolo = !IS_MOBILE_GPU || pointerActive || phase === 'FLIPPING' || settled || (now - lastMobileHoloTs >= 48);
            if (shouldWriteHolo) {
              lastMobileHoloTs = now;
              applyHoloToElement(card3DBody, tiltCurr.nx, tiltCurr.ny, tiltCurr.sc);
            }

            const ry = Math.max(-14, Math.min(14, tiltCurr.nx * 14));
            const rx = Math.max(-14, Math.min(14, -tiltCurr.ny * 14));
            const totalY = flipAngle + ry;
            const visualAngle = showingFront ? (totalY - 180) : totalY;
            card3DBody.style.transform = `scale(${tiltCurr.sc.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${visualAngle.toFixed(2)}deg)`;

            if (
              phase === 'FLIPPING' ||
              pointerActive ||
              gyroAllowed ||
              (!reducedMotion && idleSwayEnabled && !IS_MOBILE_GPU) ||
              !settled
            ) {
              needsNextFrame = true;
            }
          }
        } catch (err) {
          console.error('[LabGlassReward tick]', err);
        }

        if (overlay && overlay.classList.contains('open') && !(typeof document !== 'undefined' && document.hidden) && needsNextFrame) {
          fxRaf = requestAnimationFrame(tick);
        } else {
          fxRaf = null;
          fxLastTime = 0;
        }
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
      lightBurstEl.classList.remove('fire', 'gold-burst', 'sr-burst', 'max-burst');
      void lightBurstEl.offsetWidth;
      lightBurstEl.classList.add(variantClass || 'fire');
    }

    function setSunburstMode(mode, chargingSpin) {
      if (!sunburstEl) return;
      sunburstEl.classList.remove('active', 'charging-spin', 'mode-burst', 'mode-N', 'mode-R', 'mode-SR', 'mode-SSR', 'mode-MAX');
      if (mode) {
        sunburstEl.classList.add('active', `mode-${mode}`);
        if (chargingSpin) sunburstEl.classList.add('charging-spin');
      }
    }

    function hideSSRBanner() {
      if (ssrBannerEl) ssrBannerEl.classList.remove('visible', 'gr-max-banner');
    }

    function showSSRBanner(card) {
      if (!ssrBannerEl || !card) return;
      const meta = (window.LabSSRRegistry && typeof window.LabSSRRegistry.getMeta === 'function')
        ? window.LabSSRRegistry.getMeta(card.id)
        : null;
      const fxName = (meta && meta.fxName) || `${card.name} · 棱镜极光`;
      const burstDesc = (meta && meta.burstDesc) || `${card.title || '典藏 SSR'} 专属全息爆发`;
      ssrBannerEl.classList.remove('gr-max-banner', 'visible');
      ssrBannerTitle.textContent = `✦ SSR 专属特效 · ${fxName} ✦`;
      ssrBannerSub.textContent = burstDesc;
      void ssrBannerEl.offsetWidth;
      ssrBannerEl.classList.add('visible');
    }

    function showMAXBanner(card) {
      if (!ssrBannerEl || !card) return;
      const maxMeta = (window.LabMaxRegistry && typeof window.LabMaxRegistry.getMeta === 'function')
        ? window.LabMaxRegistry.getMeta(card.id)
        : null;
      const title = (maxMeta && maxMeta.maxTitle) || `${card.name} · 殿堂 MAX`;
      const fxName = (maxMeta && maxMeta.maxFxName) || '创世星冕觉醒';
      const burstDesc = (maxMeta && maxMeta.burstDesc) || '终极 MAX 至臻四幕全息爆发';
      ssrBannerEl.classList.remove('visible');
      ssrBannerEl.classList.add('gr-max-banner');
      ssrBannerTitle.textContent = `👑 ${title}`;
      ssrBannerSub.textContent = `✦ ${fxName} · ${burstDesc}`;
      void ssrBannerEl.offsetWidth;
      ssrBannerEl.classList.add('visible');
    }

    function resetTearImmediately(val) {
      tearTarget = Math.max(0, Math.min(1, val));
      tearDisplay = tearTarget;
      lastPaintedTear = -1;
      applyTearVisualState(tearDisplay, 0);
      tearZone.setAttribute('aria-valuenow', String(Math.round(tearDisplay * 100)));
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
      overlay.style.display = 'none';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.setAttribute('tabindex', '-1');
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
              <span id="grStepText">按住封口向右拉开卡包</span>
            </div>
          </div>
          <div class="gr-studio-brand">
            <strong>星光卡包<em>.</em></strong>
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
                      <span>STARLAB // HOLO</span>
                      <span class="gr-pack-count-pill" id="grPackFootCount">内含 3 张神秘候选卡 · 凭运气抽出 1 张</span>
                    </div>
                  </div>
                </div>
                <div class="gr-pack-bottom-crimp"></div>
              </div>
              <div class="gr-tear-zone" id="grTearZone" role="slider" tabindex="0" aria-label="向右拖动或按回车拉开卡包封口" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                <div class="gr-flap-intact">
                  <div class="gr-flap-intact-inner">
                    <span class="gr-flap-guide-text">按住封口向右拉开 ▸▸</span>
                  </div>
                </div>
                <div class="gr-flap-peel-wrap" id="grFlapPeelWrap">
                  <div class="gr-flap-peel-piece" id="grFlapPeelPiece">
                    <div class="gr-flap-peel-foil"></div>
                  </div>
                  <div class="gr-foil-curl-roll" id="grFoilCurlRoll"></div>
                </div>
                <div class="gr-tear-seam-track">
                  <div class="gr-tear-seam-glow"></div>
                  <div class="gr-tear-knob idle-pulse" id="grTearKnob">
                    <span class="gr-tear-knob-core">✂</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="gr-fan-stage" id="grFanStage" aria-label="3选1神秘候选卡区"></div>

          <div class="gr-card-rig" id="grCardRig">
            <div class="gr-card-3d-body rarity-R" id="grCard3DBody" data-rarity="R" data-foil-type="holo">
              <div class="gr-card-edge-flash" id="grCardEdgeFlash"></div>
              <article class="gr-collector-face gr-collector-back" id="grFaceBack" role="button" tabindex="0" aria-label="轻点卡片打开闪卡">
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
                    <div class="gr-back-tap-cta" id="grBackTapCta">✨ 轻点卡片或横滑打开闪卡！</div>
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
      foilCurlRoll = overlay.querySelector('#grFoilCurlRoll');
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
      frontName = overlay.querySelector('#grFrontName');
      frontThemeTag = overlay.querySelector('#grFrontThemeTag');
      frontDesc = overlay.querySelector('#grFrontDesc');
      frontNum = overlay.querySelector('#grFrontNum');
      frontRarLabel = overlay.querySelector('#grFrontRarLabel');

      resizeCanvases();
      window.addEventListener('resize', () => {
        if (overlay && overlay.classList.contains('open')) resizeCanvases();
      });
      if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
        window.visualViewport.addEventListener('resize', () => {
          if (overlay && overlay.classList.contains('open')) resizeCanvases();
        });
      }
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          stopRenderLoop();
        } else if (overlay && overlay.classList.contains('open')) {
          resizeCanvases();
          wakeRenderLoop();
        }
      });
      window.addEventListener('orientationchange', handleOrientationReset);
      if (window.screen && window.screen.orientation && typeof window.screen.orientation.addEventListener === 'function') {
        window.screen.orientation.addEventListener('change', handleOrientationReset);
      }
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

      // A. 顶部撕口：非被动 touchstart 阻断 iOS Safari 左滑返回；pointerdown 一次性缓存几何，rAF 柔顺阻尼跟手
      tearZone.addEventListener('touchstart', (e) => {
        if (phase === 'PACK_IDLE') {
          e.preventDefault();
        }
      }, { passive: false });

      tearZone.addEventListener('pointerdown', (e) => {
        if (phase !== 'PACK_IDLE') return;
        e.stopPropagation();
        ensureCtx();
        syncTearGeometry();
        tearDragging = true;
        activeTearPointerId = e.pointerId;
        tearStartX = e.clientX;
        tearLastX = e.clientX;
        tearDownAt = performance.now();
        tearOriginVal = tearDisplay;
        packTilt.classList.add('tracking');
        try { tearZone.setPointerCapture(e.pointerId); } catch (_) {}
        wakeRenderLoop();
      });

      tearZone.addEventListener('pointermove', (e) => {
        if (!tearDragging || phase !== 'PACK_IDLE') return;
        if (activeTearPointerId !== null && e.pointerId !== activeTearPointerId) return;
        const dx = e.clientX - tearStartX;
        tearLastX = e.clientX;
        const nextVal = Math.max(0, Math.min(1, tearOriginVal + dx / (tearUsableW * 0.86)));
        tearTarget = nextVal;
        wakeRenderLoop();

        if (nextVal >= 0.92) {
          tearDragging = false;
          if (activeTearPointerId !== null) {
            try { tearZone.releasePointerCapture(activeTearPointerId); } catch (_) {}
            activeTearPointerId = null;
          }
          packTilt.classList.remove('tracking');
          tearDisplay = 1;
          tearTarget = 1;
          applyTearVisualState(1, 0.04);
          completeTearAndErupt();
        } else if (nextVal >= 0.80) {
          tearDragging = false;
          if (activeTearPointerId !== null) {
            try { tearZone.releasePointerCapture(activeTearPointerId); } catch (_) {}
            activeTearPointerId = null;
          }
          packTilt.classList.remove('tracking');
          runAutoTear();
        }
      });

      function endTearDrag(e) {
        if (!tearDragging) return;
        if (activeTearPointerId !== null && e && e.pointerId != null && e.pointerId !== activeTearPointerId) return;
        tearDragging = false;
        if (activeTearPointerId !== null) {
          try { tearZone.releasePointerCapture(activeTearPointerId); } catch (_) {}
          activeTearPointerId = null;
        }
        packTilt.classList.remove('tracking');
        packTilt.style.setProperty('--pry', '0deg');
        if (phase !== 'PACK_IDLE') return;

        const movedPx = e ? Math.abs(e.clientX - tearStartX) : Math.abs(tearLastX - tearStartX);
        const pressDuration = performance.now() - tearDownAt;
        if (movedPx < 10 && pressDuration < 450) {
          runAutoTear();
          return;
        }
        if (tearTarget >= 0.62) {
          runAutoTear();
          return;
        }
        if (tearTarget < 0.14) {
          tearTarget = 0;
          tearZone.setAttribute('aria-valuenow', '0');
          captionEl.textContent = '按住剪刀拉链头，向右慢慢拉到底就能打开卡包啦！';
          wakeRenderLoop();
        } else {
          // 真实铝箔撕口驻留手感：撕开一半可停住接着向右拉，不会像橡皮筋一样缩回去
          tearTarget = tearDisplay;
          tearZone.setAttribute('aria-valuenow', String(Math.round(tearTarget * 100)));
          captionEl.textContent = '已经撕开一道口子啦！继续向右拉到底吧！';
        }
      }

      function cancelTearDrag(e) {
        if (!tearDragging) return;
        if (activeTearPointerId !== null && e && e.pointerId != null && e.pointerId !== activeTearPointerId) return;
        tearDragging = false;
        if (activeTearPointerId !== null) {
          try { tearZone.releasePointerCapture(activeTearPointerId); } catch (_) {}
          activeTearPointerId = null;
        }
        packTilt.classList.remove('tracking');
        packTilt.style.setProperty('--pry', '0deg');
        tearTarget = tearDisplay;
        if (tearZone) tearZone.setAttribute('aria-valuenow', String(Math.round(tearTarget * 100)));
      }

      tearZone.addEventListener('pointerup', endTearDrag);
      tearZone.addEventListener('pointercancel', cancelTearDrag);
      tearZone.addEventListener('keydown', (e) => {
        if (phase !== 'PACK_IDLE') return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
          e.preventDefault();
          e.stopPropagation();
          runAutoTear();
        }
      });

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

      // C. 主舞台 Hero 卡片 3D 倾斜赏玩 + 轻点/横滑翻面
      card3DBody.addEventListener('pointerdown', (e) => {
        if (phase !== 'CARD_BACK' && phase !== 'CARD_FRONT') return;
        ensureCtx();
        pointerActive = true;
        activeCardPointerId = e.pointerId;
        idleSwayEnabled = false;
        cardDownX = e.clientX;
        cardDownY = e.clientY;
        cardDownTime = performance.now();
        if (e.pointerType === 'mouse') {
          try { card3DBody.setPointerCapture(e.pointerId); } catch (_) {}
        }
        updateCardTiltFromPointer(e.clientX, e.clientY, 1.035);
        wakeRenderLoop();
      });

      faceBack.addEventListener('click', (e) => {
        e.stopPropagation();
        if (phase === 'CARD_BACK') {
          triggerHeroFlip(true, !hasRevealedOnce || isFinalClimaxPending);
        }
      });

      faceBack.addEventListener('keydown', (e) => {
        if (phase !== 'CARD_BACK') return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          triggerHeroFlip(true, !hasRevealedOnce || isFinalClimaxPending);
        }
      });

      card3DBody.addEventListener('pointermove', (e) => {
        if (phase !== 'CARD_BACK' && phase !== 'CARD_FRONT') return;
        if (pointerActive) {
          if (activeCardPointerId !== null && e.pointerId !== activeCardPointerId) return;
          updateCardTiltFromPointer(e.clientX, e.clientY, 1.035);
          wakeRenderLoop();
        } else if (e.pointerType === 'mouse') {
          idleSwayEnabled = false;
          updateCardTiltFromPointer(e.clientX, e.clientY, 1.02);
          wakeRenderLoop();
        }
      });

      function handleCardPointerUp(e) {
        if (!pointerActive) return;
        if (activeCardPointerId !== null && e && e.pointerId != null && e.pointerId !== activeCardPointerId) return;
        pointerActive = false;
        if (activeCardPointerId !== null) {
          try { card3DBody.releasePointerCapture(activeCardPointerId); } catch (_) {}
          activeCardPointerId = null;
        }
        const dx = e.clientX - cardDownX;
        const dy = e.clientY - cardDownY;
        const dist = Math.hypot(dx, dy);
        const dt = performance.now() - cardDownTime;

        if (phase === 'CARD_BACK' && (dist < 18 || (Math.abs(dx) > 54 && dt < 420))) {
          triggerHeroFlip(true, !hasRevealedOnce || isFinalClimaxPending);
          return;
        }
        tiltTarget = { nx: 0, ny: 0, sc: 1 };
        wakeRenderLoop();
        later(() => {
          if (!pointerActive && (phase === 'CARD_BACK' || phase === 'CARD_FRONT')) {
            enableIdleSwayIfDesktop();
          }
        }, 780);
      }

      function handleCardPointerCancel(e) {
        if (!pointerActive) return;
        if (activeCardPointerId !== null && e && e.pointerId != null && e.pointerId !== activeCardPointerId) return;
        pointerActive = false;
        if (activeCardPointerId !== null) {
          try { card3DBody.releasePointerCapture(activeCardPointerId); } catch (_) {}
          activeCardPointerId = null;
        }
        tiltTarget = { nx: 0, ny: 0, sc: 1 };
        wakeRenderLoop();
        later(() => {
          if (!pointerActive && (phase === 'CARD_BACK' || phase === 'CARD_FRONT')) {
            enableIdleSwayIfDesktop();
          }
        }, 780);
      }

      card3DBody.addEventListener('pointerup', handleCardPointerUp);
      card3DBody.addEventListener('pointercancel', handleCardPointerCancel);
      card3DBody.addEventListener('pointerleave', () => {
        if (!pointerActive && (phase === 'CARD_BACK' || phase === 'CARD_FRONT')) {
          tiltTarget = { nx: 0, ny: 0, sc: 1 };
          wakeRenderLoop();
          enableIdleSwayIfDesktop();
        }
      });

      bindGlobalKeyHandler();
    }

    function buildLeftBadgeHtml(drawResult) {
      const effRarity = resolveDrawRarity(drawResult);
      if (drawResult.isPreview) {
        return effRarity === 'MAX'
          ? '<span class="gr-preview-corner gr-preview-max">👑 MAX 试玩</span>'
          : '<span class="gr-preview-corner">试拆体验</span>';
      }
      let primary = '';
      if (drawResult.inspectOnly) primary = `<span class="gr-dup-corner">已收藏 ×${drawResult.count || 1}</span>`;
      else if (drawResult.isNew) primary = '<span class="gr-new-corner">NEW</span>';
      else primary = `<span class="gr-dup-corner">×${drawResult.count || 1}</span>`;

      if (drawResult.starsEarned > 0) {
        return `<span class="gr-left-badge-stack">${primary}<span class="gr-star-reward-pill">⭐ +${drawResult.starsEarned}</span></span>`;
      }
      return primary;
    }

    // 装配主舞台被抽出的那 1 张单卡（或图鉴近赏单卡），完整兼容 N / R / SR / SSR / MAX 五档
    function populateHeroCard(drawResult) {
      currentDraw = drawResult;
      const { card: item, pack } = drawResult;
      const effRarity = resolveDrawRarity(drawResult);
      const isMax = effRarity === 'MAX';
      const maxMeta = (isMax && window.LabMaxRegistry && typeof window.LabMaxRegistry.getMeta === 'function')
        ? window.LabMaxRegistry.getMeta(item.id)
        : null;
      const rt = rarityTheme(effRarity);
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
      card3DBody.className = `gr-card-3d-body rarity-${effRarity}`;
      faceFront.className = `gr-collector-face gr-collector-front motion-${liveMotion}`;
      applyCardAttributes(card3DBody, item, effRarity);
      applyCardAttributes(faceFront, item, effRarity);
      syncMaxCssVars(card3DBody, item.id, isMax);
      syncMaxCssVars(faceFront, item.id, isMax);
      faceBack.classList.toggle('is-max-back', isMax);

      if (!isMax && item.visual && item.visual.frameGradient) {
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
      backTapCta.textContent = isMax ? '👑 轻点卡片觉醒 MAX 至臻闪卡！' : '✨ 轻点卡片或横滑打开闪卡！';
      backTapCta.style.display = '';

      const leftBadgeHtml = buildLeftBadgeHtml(drawResult);
      const rightBadgeHtml = isMax
        ? '<span class="rarity-foil-pill MAX">👑 MAX 至臻</span>'
        : effRarity === 'N'
          ? '<span class="rarity-foil-pill N">普通卡</span>'
          : `<span class="rarity-foil-pill ${effRarity}">${effRarity} 闪卡</span>`;

      if (item.scene && window.LabCards.buildLiveLayersHTML && frontArtWindow) {
        frontArtWindow.setAttribute('style', window.LabCards.buildLiveVisualStyle(item, { rarityOverride: effRarity }));
        frontArtWindow.innerHTML = window.LabCards.buildLiveLayersHTML(item, {
          rarityOverride: effRarity,
          eager: true,
          leftBadgeHtml,
          rightBadgeHtml,
          showScenePill: true,
          include3DHost: false,
        });
      } else if (frontArtWindow) {
        frontArtWindow.removeAttribute('style');
        frontArtWindow.innerHTML = `
          <img class="gr-front-art-img" src="${imgUrl}" alt="${escapeHtml(item.name)}" decoding="async" />
          ${leftBadgeHtml}
          ${rightBadgeHtml}
          <div class="gr-foil-clip">
            <div class="gr-holo-rainbow"></div>
            <div class="gr-holo-sparkle"></div>
            <div class="gr-holo-glare"></div>
          </div>
        `;
      }

      frontName.textContent = item.name;
      frontThemeTag.textContent = pack.name;
      frontDesc.textContent = (isMax && maxMeta && maxMeta.maxTitle)
        ? maxMeta.maxTitle
        : (item.sceneName ? `${item.title} · ${item.sceneName.split('·')[0].trim()}` : `${item.title} · ${bt.badge}`);
      frontNum.textContent = item.cardNo || `NO. ${String(item.num).padStart(3, '0')}/${String(pack.cards.length).padStart(3, '0')}`;
      frontRarLabel.textContent = rt.pips;
    }

    // 装配铝箔盲袋外观（3张神秘候选卡 · 凭运气抽出1张 + 后台预加载候选立绘与实景）
    function populatePackPouch(session) {
      const { pack, candidates, hintRarity } = session;
      const rt = rarityTheme(hintRarity || 'R');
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
      packSubEl.textContent = `${pack.subtitle} · 3选1幸运盲袋`;
      if (packFootCountEl) {
        packFootCountEl.textContent = '内含 3 张神秘候选卡 · 凭运气抽出 1 张';
      }
      packCrestLayer.innerHTML = bt.svg;

      // 预加载本包候选卡片图与实景图
      const preloadCards = session.lockedTargetCard
        ? candidates.concat([session.lockedTargetCard])
        : candidates;
      preloadCards.forEach((c) => {
        if (!c) return;
        const i1 = new Image();
        i1.src = window.LabCards.resolveImg(c.render || c.img);
        if (c.scene) {
          const i2 = new Image();
          i2.src = window.LabCards.resolveImg(c.scene);
        }
      });
    }

    function dispatchPackCollectedOnce() {
      if (packCollectionDispatched || !currentPackSession) return;
      const picked = currentPackSession.pickedDraw;
      if (currentPackSession.isPreview || !picked || picked.inspectOnly) return;
      packCollectionDispatched = true;
      window.dispatchEvent(new CustomEvent('lab-card-collected', {
        detail: {
          card: picked.card,
          cards: [picked.card],
          draws: [picked],
          pack: picked.pack || currentPackSession.pack,
          count: picked.count,
          isNew: picked.isNew,
          starsEarned: picked.starsEarned || 0,
          totalStars: picked.totalStars,
          effectiveRarity: resolveDrawRarity(picked),
          isPreview: false,
        },
      }));
    }

    function clearStageEffectsAndCanvases() {
      ribbons = [];
      beams = [];
      shockwaves = [];
      confetti = [];
      sparks = [];
      if (ssrExplodeTimer !== null) {
        clearTimeout(ssrExplodeTimer);
        ssrExplodeTimer = null;
      }
      if (maxExplodeTimer !== null) {
        clearTimeout(maxExplodeTimer);
        maxExplodeTimer = null;
      }
      if (playingLiveTimer !== null) {
        clearTimeout(playingLiveTimer);
        playingLiveTimer = null;
      }
      if (window.LabSSRFx && typeof window.LabSSRFx.clear === 'function') {
        try { window.LabSSRFx.clear(); } catch (_) {}
      }
      if (window.LabMaxFx && typeof window.LabMaxFx.clear === 'function') {
        try { window.LabMaxFx.clear(); } catch (_) {}
      }
      if (bgCtx) bgCtx.clearRect(0, 0, W, H);
      if (fgCtx) fgCtx.clearRect(0, 0, W, H);
      bgDirty = false;
      fgDirty = false;
      if (faceFront) faceFront.classList.remove('playing-live', 'ssr-exploding', 'max-exploding');
      if (card3DBody) card3DBody.classList.remove('ssr-exploding', 'max-exploding');
    }

    function resetStageVisuals() {
      clearStageEffectsAndCanvases();
      flipAnim = null;

      showingFront = false;
      hasRevealedOnce = false;
      isFinalClimaxPending = false;
      fanSlotEls = [];
      gyroBaseline = null;
      gyroActive = false;
      currentDraw = null;

      if (faceBack) faceBack.classList.remove('is-max-back');
      if (card3DBody) {
        card3DBody.classList.remove('extracting-flight', 'final-anticipation', 'ssr-charging', 'ssr-exploding', 'max-exploding');
      }
      if (ambientEl) ambientEl.classList.remove('is-max-stage');
      setSunburstMode(null, false);
      hideSSRBanner();
      if (lightBurstEl) lightBurstEl.classList.remove('fire', 'gold-burst', 'sr-burst', 'max-burst');

      if (fanStage) {
        fanStage.innerHTML = '';
        fanStage.classList.remove('active');
        fanStage.style.display = 'none';
        fanStage.style.pointerEvents = 'none';
      }
      if (overlay) overlay.classList.remove('has-showcase');

      flipAngle = 0;
      tiltTarget = { nx: 0, ny: 0, sc: 1 };
      tiltCurr = { nx: 0, ny: 0, sc: 1 };
      pointerActive = false;
      idleSwayEnabled = false;
      tearDragging = false;
      tearVisualActive = false;
      tearCurlActive = false;
      if (foilCurlRoll) foilCurlRoll.classList.remove('active');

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
      packTilt.classList.remove('tracking');
      packTilt.style.setProperty('--prx', '0deg');
      packTilt.style.setProperty('--pry', '0deg');
      packTilt.style.setProperty('--psc', '1');
      resetTearImmediately(0);

      cardRig.classList.remove('elevated');
      cardRig.style.transition = 'none';
      cardRig.style.opacity = '0';
      cardRig.style.transform = 'translate3d(0, 16px, 0) scale(0.84)';
      card3DBody.style.transform = 'scale(1) rotateX(0deg) rotateY(0deg)';
    }

    // 第一幕：展示盲袋 & 温柔语音引导向右拉开封口
    function startBoosterSequence(session) {
      clearPending();
      resetStageVisuals();
      currentPackSession = session;
      packCollectionDispatched = false;
      populatePackPouch(session);
      syncOverlayMuteUI();

      const { pack, isPreview } = session;
      const stats = window.LabCards.getStats();
      const onAlbumPage = /cards\.html/.test(location.pathname);

      phase = 'PACK_IDLE';
      void packRig.offsetWidth;
      packRig.classList.add('pack-enter');
      syncTearGeometry();

      setStepIndicator(0, isPreview ? '试拆体验 · 按住封口向右拉开' : '按住封口向右拉开卡包');
      captionEl.textContent = isPreview
        ? `试拆体验（不入册）· 按住封口向右拉开 ${pack.name} 盲袋（3 选 1 抽卡）`
        : `按住封口向右拉开卡包吧 · 内含 3 张${pack.name}神秘候选卡，凭运气抽出 1 张`;

      dockEl.innerHTML = `
        ${!onAlbumPage ? `<a class="gr-hud-btn" href="${albumHref()}">典藏册 ${stats.uniqueCount}/${stats.totalCards}</a>` : ''}
        <button class="gr-hud-btn" id="grShakeBtn" type="button">🔔 摇包验包</button>
        <button class="gr-hud-btn primary" id="grTearBtn" type="button">✂️ 拉开卡包封口</button>
      `;
      dockEl.querySelector('#grShakeBtn').addEventListener('click', doShakePack);
      dockEl.querySelector('#grTearBtn').addEventListener('click', runAutoTear);
      focusInsideOverlay(tearZone);
      wakeRenderLoop();

      later(() => {
        if (phase === 'PACK_IDLE') {
          speakPackGuide('按住封口向右拉开卡包吧！');
        }
      }, 220);
    }

    function startDirectInspect(drawResult) {
      clearPending();
      resetStageVisuals();
      currentPackSession = null;
      packCollectionDispatched = true;
      populateHeroCard(drawResult);
      syncOverlayMuteUI();

      const effRarity = resolveDrawRarity(drawResult);
      const rt = rarityTheme(effRarity);
      ambientEl.style.setProperty('--gr-stage-aura', rt.stageAura);
      ambientEl.classList.add('surge');
      ambientEl.classList.toggle('is-max-stage', effRarity === 'MAX');
      setSunburstMode(effRarity, false);

      packRig.classList.add('inactive');
      packRig.style.opacity = '0';
      packRig.style.display = 'none';
      packFrontShell.classList.add('drop-away');

      cardRig.classList.add('elevated');
      cardRig.style.opacity = '1';
      cardRig.style.transform = 'translate3d(0px, 0px, 0px) scale(1)';

      hasRevealedOnce = true;
      showingFront = true;
      flipAngle = 180;
      faceBack.style.display = 'none';
      faceFront.style.display = 'flex';
      enterCardFrontPhase(false);
    }

    function doShakePack() {
      if (phase !== 'PACK_IDLE' || !currentPackSession) return;
      ensureCtx();
      const topRarity = currentPackSession.hintRarity || 'R';
      const rt = rarityTheme(topRarity);

      packRig.classList.remove('shaking');
      void packRig.offsetWidth;
      packRig.classList.add('shaking');
      playPackShake(topRarity);

      packCavity.classList.add('visible');
      if (tearDisplay < 0.08) {
        packTilt.style.setProperty('--tear', '0.10');
      }
      ambientEl.style.setProperty('--gr-stage-aura', rt.stageAura);
      captionEl.textContent = `验包感应：候选卡中透出【${rt.sense}】· 快拉开封口看看能不能抽中它！`;

      later(() => {
        if (phase === 'PACK_IDLE' && tearDisplay < 0.02) {
          packCavity.classList.remove('visible');
          packTilt.style.setProperty('--tear', '0');
        }
      }, 720);
    }

    function runAutoTear() {
      if (phase !== 'PACK_IDLE' || !currentPackSession) return;
      ensureCtx();
      syncTearGeometry();
      phase = 'AUTO_TEAR';
      tearDragging = false;
      packTilt.classList.remove('tracking');
      tearZone.classList.add('locked');

      setStepIndicator(0, '正在沿着封口丝滑拉开...');
      captionEl.textContent = '滋啦… 银色铝箔封口正从左向右丝滑卷起剥离';
      dockEl.innerHTML = `<button class="gr-hud-btn" disabled type="button">✨ 正在拉开封口...</button>`;

      packTilt.style.setProperty('--psc', '1.03');
      autoTearFromVal = Math.max(0, Math.min(0.96, Math.max(tearDisplay, tearTarget * 0.92)));
      tearDisplay = autoTearFromVal;
      // 置 0，由下一帧 tick(now) 统一使用同源 rAF 时间戳初始化，彻底消除 iOS Safari 时钟源漂移
      autoTearStartAt = 0;
      const remaining = Math.max(0.08, 1 - autoTearFromVal);
      autoTearDurationMs = isReducedMotion() ? 160 : Math.round(180 + remaining * 640);
      wakeRenderLoop();

      // 硬兜底保护：即便 iOS 低电量/后台节流暂停了 rAF，到时也 100% 强制完成撕口进入光爆出卡，绝不卡死在“正在拉开封口...”！
      later(() => {
        if (phase === 'AUTO_TEAR') {
          tearDisplay = 1;
          tearTarget = 1;
          applyTearVisualState(1, 0);
          completeTearAndErupt();
        }
      }, autoTearDurationMs + 180);
    }

    // 第二幕前半：白金光爆 + 3D 丝绸彩带喷泉 → 衔接 3 张神秘卡背飞出列阵
    function completeTearAndErupt() {
      if (!currentPackSession) return;
      phase = 'LIGHT_BURST';
      tearZone.classList.add('locked');
      tearKnob.classList.add('hidden');
      if (foilCurlRoll) foilCurlRoll.classList.remove('active');
      tearZone.style.opacity = '0';
      tearZone.style.pointerEvents = 'none';
      packTilt.style.setProperty('--pry', '0deg');

      const hintRarity = currentPackSession.hintRarity || 'R';
      const rt = rarityTheme(hintRarity);

      flapPeelWrap.classList.add('fly-off');
      ambientEl.style.setProperty('--gr-stage-aura', rt.stageAura);
      ambientEl.classList.add('surge');
      ambientEl.classList.toggle('is-max-stage', hintRarity === 'MAX');
      ringsEl.classList.add('pulse');
      setSunburstMode(hintRarity === 'MAX' ? 'MAX' : 'burst', false);
      triggerLightBurstVisual(hintRarity === 'MAX' ? 'max-burst' : hintRarity === 'SSR' ? 'gold-burst' : 'fire');
      playLightBurst(hintRarity);

      packTilt.style.setProperty('--psc', '0.96');
      later(() => { packTilt.style.setProperty('--psc', '1'); }, 200);

      const pouchRect = packPouchBody.getBoundingClientRect();
      spawnRibbonFountain(
        pouchRect.left + pouchRect.width * 0.5,
        pouchRect.top + 4,
        pouchRect.width,
        hintRarity
      );

      setStepIndicator(1, '光爆喷涌 · 3 张神秘闪卡飞出');
      captionEl.textContent = '白金光束冲天而起！3 张神秘候选闪卡即将列阵…';
      dockEl.innerHTML = `<button class="gr-hud-btn" disabled type="button">💥 神秘闪卡飞出中...</button>`;

      later(() => {
        if (phase !== 'LIGHT_BURST') return;
        startCascadeDeal();
      }, isReducedMotion() ? 150 : 520);
    }

    // 构建纯神秘背面候选卡槽（全部保持背面朝上，底部胶囊「✨ 点我抽出」）
    function buildMysterySlotEl(pack, slotIdx) {
      const bt = window.LabCards.getPackBackTheme
        ? window.LabCards.getPackBackTheme(pack.id)
        : { code: 'ARCHIVE · S01', badge: pack.name, bg: 'radial-gradient(circle at 50% 42%, #1D3E8A 0%, #08122E 100%)', svg: '' };

      const slot = document.createElement('div');
      slot.className = 'gr-fan-slot';
      slot.setAttribute('data-slot', String(slotIdx));
      slot.setAttribute('role', 'button');
      slot.setAttribute('tabindex', '0');
      slot.setAttribute('aria-label', `第 ${slotIdx + 1} 张神秘闪卡，点我抽出`);

      slot.innerHTML = `
        <div class="gr-fan-card-3d">
          <div class="gr-fan-face gr-fan-back">
            <div class="gr-fan-back-inner" style="background:${bt.bg};">
              <div class="gr-fan-back-sheen"></div>
              <div class="gr-fan-back-code">${bt.code}</div>
              <div class="gr-fan-back-emblem">${bt.svg}</div>
              <div class="gr-fan-back-pill">✨ 点我抽出</div>
            </div>
          </div>
        </div>
      `;

      slot.addEventListener('click', (e) => {
        e.stopPropagation();
        handlePickCandidate(slotIdx);
      });
      slot.addEventListener('keydown', (e) => {
        if (phase !== 'PICK_ONE') return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          handlePickCandidate(slotIdx);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          e.stopPropagation();
          const len = fanSlotEls.length;
          if (!len) return;
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const nextIdx = (slotIdx + dir + len) % len;
          const nextEl = fanSlotEls[nextIdx];
          if (nextEl && typeof nextEl.focus === 'function') {
            try { nextEl.focus({ preventScroll: true }); } catch (_) {}
          }
        }
      });

      return slot;
    }

    // 第二幕后半：3 张神秘卡背 130ms 级联飞出列阵 → 进入 PICK_ONE
    function startCascadeDeal() {
      if (!currentPackSession) return;
      phase = 'CASCADE_DEAL';
      const { pack, candidates } = currentPackSession;
      fanSlotEls = [];
      fanStage.innerHTML = '';
      fanStage.style.display = 'block';
      fanStage.style.pointerEvents = 'none';
      fanStage.classList.remove('active');

      for (let idx = 0; idx < candidates.length; idx++) {
        const el = buildMysterySlotEl(pack, idx);
        fanStage.appendChild(el);
        fanSlotEls.push(el);
      }

      setStepIndicator(1, '3 张神秘卡背列阵中...');
      captionEl.textContent = '嗖！嗖！嗖！飞出来 3 张神秘候选闪卡！';

      const intervalMs = isReducedMotion() ? 60 : 130;
      const pouchRect = packPouchBody.getBoundingClientRect();
      const originX = pouchRect.left + pouchRect.width * 0.5;
      const originY = pouchRect.top + 10;

      fanSlotEls.forEach((slotEl, idx) => {
        later(() => {
          if (phase !== 'CASCADE_DEAL' && phase !== 'PICK_ONE') return;
          playCardDeal(idx);
          emitTearSparks(originX, originY, 5);
          slotEl.classList.add('dealt');
        }, idx * intervalMs);
      });

      // 空铝箔袋同步向下沉降退场
      later(() => {
        if (phase !== 'CASCADE_DEAL' && phase !== 'PICK_ONE') return;
        packFrontShell.classList.add('drop-away');
        packCavity.classList.remove('visible');
        packRig.classList.add('inactive');
      }, intervalMs * 2 + 80);

      later(() => {
        if (phase !== 'CASCADE_DEAL') return;
        packRig.style.opacity = '0';
        packRig.style.display = 'none';
        enterPickOnePhase();
      }, intervalMs * 2 + (isReducedMotion() ? 160 : 440));
    }

    function enterPickOnePhase() {
      if (!currentPackSession) return;
      phase = 'PICK_ONE';
      fanStage.style.pointerEvents = 'auto';
      fanStage.classList.add('active');
      fanSlotEls.forEach((el) => el.classList.add('pickable'));

      setStepIndicator(1, '3 选 1 幸运抽卡 · 点选一张抽出');
      captionEl.textContent = '哇，飞出来 3 张神秘闪卡！快点选一张你最喜欢的抽出来吧！';

      const stats = window.LabCards.getStats();
      const onAlbumPage = /cards\.html/.test(location.pathname);
      dockEl.innerHTML = `
        ${!onAlbumPage ? `<a class="gr-hud-btn" href="${albumHref()}">典藏册 ${stats.uniqueCount}/${stats.totalCards}</a>` : ''}
        <button class="gr-hud-btn gold" id="grRandomPickBtn" type="button">✨ 随机帮我抽一张</button>
      `;
      dockEl.querySelector('#grRandomPickBtn').addEventListener('click', () => {
        if (phase !== 'PICK_ONE' || !fanSlotEls.length) return;
        const randIdx = Math.floor(Math.random() * fanSlotEls.length);
        handlePickCandidate(randIdx);
      });
      focusInsideOverlay(fanSlotEls[1] || fanSlotEls[0]);

      speakPackGuide('哇，飞出来三张神秘闪卡！快点选一张你最喜欢的抽出来吧！');
    }

    // 第三幕：锁定并抽出被选中的那 1 张卡（专属聚能爆发 + 未选卡沉降消散 + 选中卡 3D 弧线拉升至主舞台中央）
    function handlePickCandidate(slotIdx) {
      if (phase !== 'PICK_ONE' || !currentPackSession) return;
      // 先校验并落库选中卡，再切换 phase 防止异常导致状态机死锁
      const pickedDraw = commitCandidatePick(currentPackSession, slotIdx);
      if (!pickedDraw || !pickedDraw.card) return;
      ensureCtx();
      phase = 'EXTRACTING_ONE';

      const pickedCard = pickedDraw.card;
      const effRarity = resolveDrawRarity(pickedDraw);
      const rt = rarityTheme(effRarity);
      const pickedSlotEl = fanSlotEls[slotIdx];

      fanStage.classList.remove('active');
      fanStage.style.pointerEvents = 'none';

      // 测量被选中卡位与中央主舞台几何中心
      const stageRect = stageCenter.getBoundingClientRect();
      const stageCx = stageRect.left + stageRect.width * 0.5;
      const stageCy = stageRect.top + stageRect.height * 0.5;
      let slotCx = stageCx;
      let slotCy = stageCy;
      if (pickedSlotEl) {
        const sRect = pickedSlotEl.getBoundingClientRect();
        slotCx = sRect.left + sRect.width * 0.5;
        slotCy = sRect.top + sRect.height * 0.5;
      }

      // 1. 触发锁定与抽出音效 + 光环星芒粒子束 + 舞台稀有度圣光
      playCardExtract(effRarity);
      spawnExtractionBurst(slotCx, slotCy, effRarity, stageCx, stageCy);
      ambientEl.style.setProperty('--gr-stage-aura', rt.stageAura);
      ambientEl.classList.add('surge');
      ambientEl.classList.toggle('is-max-stage', effRarity === 'MAX');
      setSunburstMode(effRarity, false);

      // 2. 未选中的 2 张卡立即向后缩退、压暗沉降消散；选中的卡锁定发光
      fanSlotEls.forEach((el, idx) => {
        el.classList.remove('pickable');
        if (idx === slotIdx) {
          el.setAttribute('data-picked-rarity', effRarity);
          el.classList.add('picked-lock');
          const pill = el.querySelector('.gr-fan-back-pill');
          if (pill) pill.textContent = effRarity === 'MAX' ? '👑 已锁定至臻！' : '✨ 已锁定抽出！';
        } else {
          el.classList.add('unpicked-recede');
        }
      });

      // 预先装配中央主舞台卡背与卡面数据
      isFinalClimaxPending = true;
      populateHeroCard(pickedDraw);

      setStepIndicator(2, '锁定幸运闪卡 · 正在抽出升空...');
      captionEl.textContent = `✨ 锁定第 ${slotIdx + 1} 张神秘卡！透出【${rt.sense}】，正在飞向舞台中央…`;
      dockEl.innerHTML = `<button class="gr-hud-btn gold" disabled type="button">✨ 正在抽出幸运闪卡...</button>`;

      // 3. 短暂锁定聚能高潮（210ms）后，沿 3D 弧线平滑放大飞升到中央主舞台并交棒给 cardRig
      const lockHoldMs = isReducedMotion() ? 40 : 210;
      const flightMs = isReducedMotion() ? 200 : 580;

      later(() => {
        if (phase !== 'EXTRACTING_ONE') return;

        let startDx = slotCx - stageCx;
        let startDy = slotCy - stageCy;
        let startScale = 0.68;
        const startRot = slotIdx === 0 ? -11 : slotIdx === 2 ? 11 : 0;

        if (pickedSlotEl) {
          const freshRect = pickedSlotEl.getBoundingClientRect();
          if (freshRect.width > 20) {
            startDx = (freshRect.left + freshRect.width * 0.5) - stageCx;
            startDy = (freshRect.top + freshRect.height * 0.5) - stageCy;
            startScale = Math.max(0.42, Math.min(0.92, freshRect.width / Math.max(1, stageRect.width)));
          }
          pickedSlotEl.style.opacity = '0';
          pickedSlotEl.style.pointerEvents = 'none';
        }

        showingFront = false;
        flipAngle = 0;
        faceBack.style.display = 'flex';
        faceFront.style.display = 'none';
        card3DBody.classList.add('extracting-flight', 'final-anticipation');
        card3DBody.style.transform = 'scale(1) rotateX(0deg) rotateY(0deg)';

        cardRig.classList.add('elevated');
        cardRig.style.transition = 'none';
        cardRig.style.opacity = '1';
        cardRig.style.transform = `translate3d(${startDx.toFixed(1)}px, ${startDy.toFixed(1)}px, 36px) scale(${startScale.toFixed(3)}) rotateZ(${startRot}deg)`;
        void cardRig.offsetWidth;

        cardRig.style.transition = isReducedMotion()
          ? `transform ${flightMs}ms ease, opacity 160ms ease`
          : `transform ${flightMs}ms cubic-bezier(0.18, 1.12, 0.28, 1), opacity 220ms ease`;
        cardRig.style.transform = 'translate3d(0px, 0px, 0px) scale(1) rotateZ(0deg)';

        later(() => {
          if (phase !== 'EXTRACTING_ONE') return;
          card3DBody.classList.remove('extracting-flight');
          if (fanStage) {
            fanStage.classList.remove('active');
            fanStage.style.pointerEvents = 'none';
            fanStage.style.display = 'none';
            fanStage.innerHTML = '';
          }
          fanSlotEls = [];
          enterCardBackPhase();
        }, flightMs);
      }, lockHoldMs);
    }

    // 第四幕前半：抽出的那张卡稳居舞台正中央，等待点击/横滑翻开
    function enterCardBackPhase() {
      if (!currentDraw) return;
      phase = 'CARD_BACK';
      showingFront = false;
      flipAngle = 0;
      enableIdleSwayIfDesktop();

      cardRig.classList.add('elevated');
      faceBack.style.display = 'flex';
      faceFront.style.display = 'none';
      card3DBody.classList.add('final-anticipation');
      backTapCta.textContent = '✨ 轻点卡片或横滑打开闪卡！';
      backTapCta.style.display = '';

      const { isPreview } = currentDraw;
      const effRarity = resolveDrawRarity(currentDraw);
      const rt = rarityTheme(effRarity);
      const stats = window.LabCards.getStats();

      setStepIndicator(2, effRarity === 'MAX' ? '至臻 MAX 已抽出 · 轻点觉醒' : '幸运闪卡已抽出 · 轻点打开');
      captionEl.textContent = `抽出来啦！卡背正泛着【${rt.sense}】· 轻点卡片或横滑打开闪卡！`;

      dockEl.innerHTML = `
        <span class="gr-hud-btn" style="cursor:default;">${isPreview ? (effRarity === 'MAX' ? '👑 MAX 试玩（不入册）' : '试拆体验（不入册）') : `典藏册 ${stats.uniqueCount}/${stats.totalCards}`}</span>
        <button class="gr-hud-btn ${effRarity === 'MAX' ? 'max-gold' : 'gold'}" id="grFlipNowBtn" type="button">${effRarity === 'MAX' ? '👑 觉醒 MAX 至臻闪卡' : '✨ 打开这张闪卡'}</button>
      `;
      dockEl.querySelector('#grFlipNowBtn').addEventListener('click', () => triggerHeroFlip(true, true));
      focusInsideOverlay(faceBack);
      wakeRenderLoop();

      speakPackGuide('抽出来啦！快点一下卡片把它打开吧！');
    }

    // 触发 MAX 至臻创世四幕高潮（首次觉醒 / 升阶晋升 / 点击「💥 重放 MAX 终极技」共用）
    function triggerMAXClimax(item, isReplay, opts) {
      if (!item) return;
      ensureCtx();
      const { cx, cy } = getStageCenterPoint();

      if (maxExplodeTimer !== null) {
        clearTimeout(maxExplodeTimer);
        maxExplodeTimer = null;
      }
      if (isReplay && window.LabMaxFx && typeof window.LabMaxFx.clear === 'function') {
        try { window.LabMaxFx.clear(); } catch (_) {}
      }

      if (card3DBody) {
        card3DBody.setAttribute('data-max-fx', item.id);
        card3DBody.classList.remove('max-exploding');
        void card3DBody.offsetWidth;
        card3DBody.classList.add('max-exploding');
      }
      if (faceFront) {
        faceFront.setAttribute('data-max-fx', item.id);
        faceFront.classList.remove('max-exploding');
        void faceFront.offsetWidth;
        faceFront.classList.add('max-exploding');
      }

      if (ambientEl) ambientEl.classList.add('is-max-stage', 'surge');
      setSunburstMode('MAX', false);
      triggerLightBurstVisual('max-burst');
      spawnRevealCelebration(cx, cy, 'MAX', false);
      showMAXBanner(item);

      if (window.LabMaxFx && typeof window.LabMaxFx.triggerMaxReveal === 'function') {
        try {
          window.LabMaxFx.triggerMaxReveal(item.id, cx, cy, { fullscreen: true });
        } catch (_) {}
      }

      if (!(opts && opts.skipSound)) {
        playMAXClimax();
      }

      maxExplodeTimer = setTimeout(() => {
        maxExplodeTimer = null;
        if (card3DBody) card3DBody.classList.remove('max-exploding');
        if (faceFront) faceFront.classList.remove('max-exploding');
      }, 4600);
    }

    // 触发 SSR 专属爆炸高潮（首次翻开揭晓 & 点击「💥 重放专属大招」共用）
    function triggerSSRClimax(item, isReplay) {
      if (!item) return;
      ensureCtx();
      const { cx, cy } = getStageCenterPoint();

      if (ssrExplodeTimer !== null) {
        clearTimeout(ssrExplodeTimer);
        ssrExplodeTimer = null;
      }
      if (isReplay && window.LabSSRFx && typeof window.LabSSRFx.clear === 'function') {
        try { window.LabSSRFx.clear(); } catch (_) {}
      }

      card3DBody.setAttribute('data-ssr-fx', item.id);
      faceFront.setAttribute('data-ssr-fx', item.id);
      card3DBody.classList.remove('ssr-exploding');
      faceFront.classList.remove('ssr-exploding');
      void card3DBody.offsetWidth;
      card3DBody.classList.add('ssr-exploding');
      faceFront.classList.add('ssr-exploding');

      setSunburstMode('SSR', false);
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

      ssrExplodeTimer = setTimeout(() => {
        ssrExplodeTimer = null;
        if (card3DBody) card3DBody.classList.remove('ssr-exploding');
        if (faceFront) faceFront.classList.remove('ssr-exploding');
      }, 3800);
    }

    function triggerRarityRevealEffects(item, effRarity) {
      const tier = effRarity || resolveDrawRarity(currentDraw);
      const { cx, cy } = getStageCenterPoint();

      if (currentDraw && !currentDraw.isPreview && currentDraw.starsEarned > 0) {
        later(() => {
          if (phase === 'CARD_FRONT' && currentDraw && currentDraw.card && currentDraw.card.id === item.id) {
            playStarEarn();
          }
        }, 280);
      }

      if (tier === 'MAX') {
        triggerMAXClimax(item, false);
        later(() => {
          if (phase === 'CARD_FRONT' && currentDraw && currentDraw.card && currentDraw.card.id === item.id) {
            playCardVoice(item, 'MAX', { fromGlassReward: true });
          }
        }, 780);
      } else if (tier === 'SSR') {
        playRevealFanfare('SSR');
        triggerSSRClimax(item, false);
        later(() => {
          if (phase === 'CARD_FRONT' && currentDraw && currentDraw.card && currentDraw.card.id === item.id) {
            playCardVoice(item, 'SSR', { fromGlassReward: true });
          }
        }, 650);
      } else if (tier === 'SR') {
        setSunburstMode('SR', false);
        triggerLightBurstVisual('sr-burst');
        spawnRevealCelebration(cx, cy, 'SR', false);
        playRevealFanfare('SR');
        if (window.LabSSRFx && typeof window.LabSSRFx.triggerRarityBurst === 'function') {
          try { window.LabSSRFx.triggerRarityBurst('SR', cx, cy); } catch (_) {}
        }
        later(() => {
          if (phase === 'CARD_FRONT' && currentDraw && currentDraw.card && currentDraw.card.id === item.id) {
            playCardVoice(item, 'SR', { fromGlassReward: true });
          }
        }, 520);
      } else if (tier === 'N') {
        setSunburstMode('N', false);
        spawnRevealCelebration(cx, cy, 'N', true);
        playRevealFanfare('N');
        later(() => {
          if (phase === 'CARD_FRONT' && currentDraw && currentDraw.card && currentDraw.card.id === item.id) {
            playCardVoice(item, 'N', { fromGlassReward: true });
          }
        }, 450);
      } else {
        setSunburstMode('R', false);
        spawnRevealCelebration(cx, cy, 'R', false);
        playRevealFanfare('R');
        if (window.LabSSRFx && typeof window.LabSSRFx.triggerRarityBurst === 'function') {
          try { window.LabSSRFx.triggerRarityBurst('R', cx, cy); } catch (_) {}
        }
        later(() => {
          if (phase === 'CARD_FRONT' && currentDraw && currentDraw.card && currentDraw.card.id === item.id) {
            playCardVoice(item, 'R', { fromGlassReward: true });
          }
        }, 500);
      }
    }

    function triggerHeroFlip(toFront, withCelebration) {
      if (phase === 'FLIPPING' || !currentDraw) return;
      ensureCtx();

      const effRarity = resolveDrawRarity(currentDraw);
      const isMax = effRarity === 'MAX';
      const needsCharge = toFront && withCelebration && (effRarity === 'SSR' || isMax) && !isReducedMotion();

      if (needsCharge) {
        phase = 'FLIPPING';
        idleSwayEnabled = false;
        pointerActive = false;
        card3DBody.classList.remove('final-anticipation');
        card3DBody.style.transform = '';
        card3DBody.classList.add('ssr-charging');
        setSunburstMode(isMax ? 'MAX' : 'SSR', true);
        playSSRChargeUp(isMax);

        const { cx, cy } = getStageCenterPoint();
        emitTearSparks(cx, cy, IS_MOBILE_GPU ? 14 : 26);
        captionEl.textContent = isMax
          ? '👑 创世黑金光柱蓄力中… MAX 至臻四幕终极技即将引爆！'
          : '✨ 史诗金光蓄力中… SSR 专属大招即将引爆！';
        dockEl.innerHTML = `<button class="gr-hud-btn ${isMax ? 'max-gold' : 'gold'}" disabled type="button">${isMax ? '👑 MAX 觉醒蓄力中...' : '✨ SSR 金光蓄力中...'}</button>`;

        later(() => {
          if (phase !== 'FLIPPING') return;
          card3DBody.classList.remove('ssr-charging');
          setSunburstMode(isMax ? 'MAX' : 'SSR', false);
          executeFlipAnimation(toFront, withCelebration);
        }, 520);
        return;
      }

      card3DBody.classList.remove('final-anticipation');
      executeFlipAnimation(toFront, withCelebration);
    }

    function completeFlipAnim() {
      const anim = flipAnim;
      if (!anim || anim.finished || phase !== 'FLIPPING') return;
      anim.finished = true;
      flipAnim = null;
      if (!anim.swapped) {
        anim.swapped = true;
        showingFront = anim.toFront;
        faceBack.style.display = anim.toFront ? 'none' : 'flex';
        faceFront.style.display = anim.toFront ? 'flex' : 'none';
        if (anim.toFront && anim.withCelebration) {
          hasRevealedOnce = true;
          isFinalClimaxPending = false;
          triggerRarityRevealEffects(anim.item, anim.effRarity);
          dispatchPackCollectedOnce();
        }
      }
      flipAngle = anim.endAngle;
      tiltCurr.sc = 1;
      cardEdgeFlash.style.opacity = '0';
      if (anim.toFront) {
        enterCardFrontPhase(anim.withCelebration);
      } else {
        phase = 'CARD_BACK';
        clearStageEffectsAndCanvases();
        enableIdleSwayIfDesktop();
        backTapCta.style.display = 'none';
        hideSSRBanner();
        setStepIndicator(3, '卡背细节对照 · 与正面同框同材质');
        updateRevealedHUD(false);
        wakeRenderLoop();
      }
    }

    function executeFlipAnimation(toFront, withCelebration) {
      if (!currentDraw) return;
      phase = 'FLIPPING';
      idleSwayEnabled = false;
      pointerActive = false;
      tiltTarget = { nx: 0, ny: 0, sc: 1 };

      const item = currentDraw.card;
      const effRarity = resolveDrawRarity(currentDraw);

      // 翻回卡背时立即清理正面的 SSR/MAX 爆发残留与双画布粒子
      if (!toFront) {
        clearStageEffectsAndCanvases();
        hideSSRBanner();
      }

      if (isReducedMotion()) {
        showingFront = toFront;
        flipAngle = toFront ? 180 : 0;
        faceBack.style.display = toFront ? 'none' : 'flex';
        faceFront.style.display = toFront ? 'flex' : 'none';
        if (toFront && withCelebration) {
          hasRevealedOnce = true;
          isFinalClimaxPending = false;
          triggerRarityRevealEffects(item, effRarity);
          dispatchPackCollectedOnce();
        }
        if (toFront) enterCardFrontPhase(withCelebration);
        else {
          phase = 'CARD_BACK';
          backTapCta.style.display = 'none';
          hideSSRBanner();
          updateRevealedHUD(false);
        }
        wakeRenderLoop();
        return;
      }

      const startAngle = showingFront ? 180 : 0;
      const endAngle = toFront ? 180 : 0;
      const dir = toFront ? 1 : -1;

      playFlipWhoosh();

      // SSR/MAX 采用蓄势反拉 + 厚重史诗翻转（合入主渲染 tick 同帧推进 + 硬兜底防睡眠卡死）
      const windupMs = withCelebration && (effRarity === 'SSR' || effRarity === 'MAX') ? 145 : 120;
      const spinMs = withCelebration ? (effRarity === 'MAX' ? 780 : effRarity === 'SSR' ? 720 : 620) : 520;
      flipAnim = {
        toFront,
        withCelebration,
        startAngle,
        endAngle,
        dir,
        windupMs,
        spinMs,
        t0: 0,
        swapped: false,
        finished: false,
        item,
        effRarity,
      };
      later(() => {
        if (flipAnim && !flipAnim.finished) completeFlipAnim();
      }, windupMs + spinMs + 220);
      wakeRenderLoop();
    }

    function enterCardFrontPhase() {
      if (!currentDraw) return;
      phase = 'CARD_FRONT';
      showingFront = true;
      flipAngle = 180;
      gyroBaseline = null;
      enableIdleSwayIfDesktop();

      const LC = window.LabCards;
      const { card: item, pack, isPreview, starsEarned, justAscended } = currentDraw;
      const effRarity = resolveDrawRarity(currentDraw);
      const isMax = effRarity === 'MAX';

      if (playingLiveTimer !== null) {
        clearTimeout(playingLiveTimer);
        playingLiveTimer = null;
      }
      if (faceFront) {
        faceFront.classList.remove('playing-live');
        void faceFront.offsetWidth;
        faceFront.classList.add('playing-live');
        playingLiveTimer = setTimeout(() => {
          playingLiveTimer = null;
          if (faceFront) faceFront.classList.remove('playing-live');
        }, 2150);
      }

      if (isMax) {
        showMAXBanner(item);
        if (ambientEl) ambientEl.classList.add('is-max-stage');
      } else if (effRarity === 'SSR') {
        showSSRBanner(item);
        if (ambientEl) ambientEl.classList.remove('is-max-stage');
      } else {
        hideSSRBanner();
        if (ambientEl) ambientEl.classList.remove('is-max-stage');
      }

      const stepLabel = justAscended
        ? (justAscended.toTier === 'MAX' ? '👑 终极觉醒 · 已晋升至臻 MAX 殿堂' : `⬆️ 升阶成功 · ${justAscended.fromTier} → ${justAscended.toTier}`)
        : isPreview
          ? (isMax ? '👑 MAX 至臻试玩（不入册）· 拖动/倾斜或进 3D 建模' : '试拆体验（不入册）· 拖动/倾斜赏玩')
          : (isMax ? '👑 MAX 至臻闪卡 · 支持 WebGL 3D 实时建模' : '实景 Live 闪卡已揭晓 · 拖动/倾斜赏玩');
      setStepIndicator(3, stepLabel);

      const spokenLine = (LC && typeof LC.getCardSpokenLine === 'function')
        ? LC.getCardSpokenLine(item, effRarity)
        : (item.line || '');
      const actor = (LC && typeof LC.getPackVoiceActor === 'function' && pack)
        ? LC.getPackVoiceActor(pack.id)
        : null;
      const actorTagHtml = actor && actor.badge
        ? `<span class="gr-caption-voice-tag">${escapeHtml(actor.badge)}</span>`
        : '';
      const starBadgeHtml = (!isPreview && starsEarned > 0)
        ? `<span class="gr-caption-star-pill">+${starsEarned} ⭐ 集星</span>`
        : '';
      const ascendBannerHtml = justAscended
        ? (justAscended.toTier === 'MAX'
          ? `<div class="gr-ascend-banner is-max">👑 终极觉醒！晋升最高级 MAX 至臻！</div>`
          : `<div class="gr-ascend-banner">🎉 升阶成功！${escapeHtml(justAscended.fromTier)} → ${escapeHtml(justAscended.toTier)}</div>`)
        : '';

      captionEl.innerHTML = `${ascendBannerHtml}<span class="gr-quote-bar gr-tip-box">${actorTagHtml}<span>${escapeHtml(item.name)}：${escapeHtml(spokenLine)}</span>${starBadgeHtml}</span>`;
      updateRevealedHUD(true);
    }

    function updateRevealedHUD(isOnFront) {
      if (!currentDraw) return;
      const LC = window.LabCards;
      const { card: item, pack, inspectOnly, isPreview } = currentDraw;
      const effRarity = resolveDrawRarity(currentDraw);
      const stats = LC.getStats();
      const onAlbumPage = /cards\.html/.test(location.pathname);
      const isMax = !!(isOnFront && item && effRarity === 'MAX');
      const isSSR = !!(isOnFront && item && effRarity === 'SSR');

      const actor = (LC && typeof LC.getPackVoiceActor === 'function' && pack)
        ? LC.getPackVoiceActor(pack.id)
        : null;
      const voiceLabel = (actor && actor.badge) ? actor.badge : '🎙️ 角色发声';

      const btnMax3DHtml = isMax
        ? `<button class="gr-hud-btn max-gold" id="grOpenMax3DBtn" type="button">🧊 3D 实时建模</button>`
        : '';
      const btnMaxReplayHtml = isMax
        ? `<button class="gr-hud-btn gold gr-max-replay-btn" id="grReplayMAXBtn" type="button">💥 重放 MAX 终极技</button>`
        : '';
      const btnSSRHtml = isSSR
        ? `<button class="gr-hud-btn gold gr-ssr-replay-btn" id="grReplaySSRBtn" type="button">💥 重放专属大招</button>`
        : '';
      const btnVoiceHtml = `<button class="gr-hud-btn voice-btn" id="grPlayVoiceBtn" type="button">${escapeHtml(voiceLabel)}</button>`;

      let btnUpgradeHtml = '';
      if (!isPreview && !currentDraw.rarityOverride && item && LC && typeof LC.getUpgradeStatus === 'function') {
        const up = LC.getUpgradeStatus(item.id);
        if (up && up.canUpgrade && up.nextTier) {
          btnUpgradeHtml = `<button class="gr-hud-btn ascend-glow" id="grHudUpgradeBtn" type="button">⬆️ 升阶 → ${escapeHtml(up.nextTier)}</button>`;
        }
      }

      if (isPreview) {
        dockEl.innerHTML = `
          ${btnMax3DHtml}
          ${btnMaxReplayHtml}
          ${btnSSRHtml}
          ${btnVoiceHtml}
          <button class="gr-hud-btn" id="grToggleSideBtn" type="button">🔄 ${isOnFront ? '翻看卡背' : '翻回正面'}</button>
          <button class="gr-hud-btn" id="grRetryPreviewBtn" type="button">✨ 再试拆一包</button>
          <button class="gr-hud-btn primary" id="grDoneBtn" type="button">关闭（不入册）</button>
        `;
        dockEl.querySelector('#grToggleSideBtn').addEventListener('click', () => triggerHeroFlip(!showingFront, false));
        dockEl.querySelector('#grRetryPreviewBtn').addEventListener('click', () => {
          if (window.LabTTS && typeof window.LabTTS.stop === 'function') {
            try { window.LabTTS.stop(); } catch (_) {}
          }
          const nextSession = prepareCandidateSession({
            packId: lastShowOpts && lastShowOpts.packId,
            save: false,
            guaranteeSSR: !!(lastShowOpts && lastShowOpts.guaranteeSSR),
            forceTier: lastShowOpts && lastShowOpts.forceTier,
            forceCardId: lastShowOpts && lastShowOpts.forceCardId,
          });
          if (nextSession) startBoosterSequence(nextSession);
        });
        dockEl.querySelector('#grDoneBtn').addEventListener('click', close);
      } else {
        dockEl.innerHTML = `
          ${btnMax3DHtml}
          ${btnMaxReplayHtml}
          ${btnSSRHtml}
          ${btnUpgradeHtml}
          ${btnVoiceHtml}
          <button class="gr-hud-btn" id="grToggleSideBtn" type="button">🔄 ${isOnFront ? '翻看卡背' : '翻回正面'}</button>
          ${!onAlbumPage ? `<a class="gr-hud-btn" href="${albumHref()}">典藏册 ${stats.uniqueCount}/${stats.totalCards}</a>` : ''}
          <button class="gr-hud-btn primary" id="grDoneBtn" type="button">${inspectOnly ? '返回展示台' : '收入典藏册 · 继续'}</button>
        `;
        dockEl.querySelector('#grToggleSideBtn').addEventListener('click', () => triggerHeroFlip(!showingFront, false));
        dockEl.querySelector('#grDoneBtn').addEventListener('click', close);
      }

      const btnVoice = dockEl.querySelector('#grPlayVoiceBtn');
      if (btnVoice) {
        btnVoice.addEventListener('click', () => {
          ensureCtx();
          playCardVoice(item, effRarity, { fromGlassReward: true });
        });
      }

      const btnMax3D = dockEl.querySelector('#grOpenMax3DBtn');
      if (btnMax3D) {
        btnMax3D.addEventListener('click', () => {
          ensureCtx();
          if (window.LabMax3D && typeof window.LabMax3D.openModal === 'function') {
            window.LabMax3D.openModal(item, pack, { isPreview: !!isPreview });
          }
        });
      }

      const btnMaxReplay = dockEl.querySelector('#grReplayMAXBtn');
      if (btnMaxReplay) {
        btnMaxReplay.addEventListener('click', () => {
          triggerMAXClimax(item, true);
        });
      }

      const btnSSR = dockEl.querySelector('#grReplaySSRBtn');
      if (btnSSR) {
        btnSSR.addEventListener('click', () => {
          triggerSSRClimax(item, true);
        });
      }

      const btnUp = dockEl.querySelector('#grHudUpgradeBtn');
      if (btnUp) {
        btnUp.addEventListener('click', () => {
          openUpgradeDialog(item.id);
        });
      }
    }

    // ========================================================================
    // 升阶确认工坊弹窗 (openUpgradeDialog) & 集星升阶中心 (openStarCenter)
    // ========================================================================
    let upOverlay = null;
    let upSheet = null;
    let upCloseTimer = null;
    let prevUpFocus = null;
    let upBusy = false;

    function ensureUpgradeDom() {
      ensurePackCss();
      if (upOverlay) return;
      upOverlay = document.createElement('div');
      upOverlay.className = 'gr-up-overlay';
      upOverlay.style.display = 'none';
      upOverlay.setAttribute('role', 'dialog');
      upOverlay.setAttribute('aria-modal', 'true');
      upOverlay.setAttribute('aria-hidden', 'true');
      upOverlay.setAttribute('tabindex', '-1');
      upOverlay.setAttribute('aria-label', '卡片升阶与集星中心');
      upOverlay.innerHTML = `<div class="gr-up-sheet" id="grUpSheet"></div>`;
      document.body.appendChild(upOverlay);
      upSheet = upOverlay.querySelector('#grUpSheet');

      upOverlay.addEventListener('click', (e) => {
        if (e.target === upOverlay) closeUpgradeDialog();
      });

      bindGlobalKeyHandler();
    }

    function openUpgradeOverlayBox() {
      if (upCloseTimer) {
        clearTimeout(upCloseTimer);
        upCloseTimer = null;
      }
      prevUpFocus = document.activeElement;
      upOverlay.style.display = 'flex';
      upOverlay.setAttribute('aria-hidden', 'false');
      void upOverlay.offsetWidth;
      upOverlay.classList.add('open');
      const closeBtn = upSheet && upSheet.querySelector('[data-up-close]');
      if (closeBtn) {
        try { closeBtn.focus({ preventScroll: true }); } catch (_) {}
      }
    }

    function closeUpgradeDialog(skipFocusRestore) {
      if (!upOverlay) return;
      upBusy = false;
      upOverlay.classList.remove('open');
      upOverlay.setAttribute('aria-hidden', 'true');
      if (upCloseTimer) clearTimeout(upCloseTimer);
      upCloseTimer = setTimeout(() => {
        upCloseTimer = null;
        if (upOverlay && !upOverlay.classList.contains('open')) {
          upOverlay.style.display = 'none';
        }
      }, 240);
      if (!skipFocusRestore && prevUpFocus && typeof prevUpFocus.focus === 'function') {
        try { prevUpFocus.focus({ preventScroll: true }); } catch (_) {}
      }
      prevUpFocus = null;
    }

    function describeTierPerks(nextTier, maxMeta) {
      if (nextTier === 'MAX') {
        const title = (maxMeta && maxMeta.maxTitle) || '至臻殿堂 MAX';
        return `👑 专属称号「${title}」· 独一无二四幕终极技 · 专属 MAX 角色语音 · 🧊 WebGL 3D 实时建模`;
      }
      if (nextTier === 'SSR') {
        return '✦✦✦ 传说蚀刻鎏金框 · 史诗金光蓄力翻面 · 全屏专属大招与特效横幅';
      }
      if (nextTier === 'SR') {
        return '✦✦ 逆闪星辉箔面 · 香槟紫晶框体 · 紫晶星爆揭晓特效';
      }
      return '✦ 全息彩虹闪卡箔面 · 银蓝拉丝金属边框 · 虹彩星芒揭晓特效';
    }

    function openUpgradeDialog(cardId, opts) {
      const LC = window.LabCards;
      if (!LC || !cardId) return false;
      const card = LC.CARD_MAP && LC.CARD_MAP[cardId];
      if (!card) return false;
      const pack = (LC.PACK_MAP && LC.PACK_MAP[card.packId]) || { id: card.packId, name: '典藏主题' };
      const up = typeof LC.getUpgradeStatus === 'function' ? LC.getUpgradeStatus(card.id) : null;
      if (!up) return false;
      const maxMeta = (window.LabMaxRegistry && typeof window.LabMaxRegistry.getMeta === 'function')
        ? window.LabMaxRegistry.getMeta(card.id)
        : null;
      const imgUrl = LC.resolveImg(card.render || card.img);

      try {
        ensureUpgradeDom();
        upBusy = false;

      if (!up.unlocked) {
        upSheet.innerHTML = `
          <div class="gr-up-head">
            <div>
              <div class="gr-up-kicker">升阶工坊</div>
              <h2 class="gr-up-title">${escapeHtml(card.name)} · 尚未解锁</h2>
            </div>
            <button class="gr-up-close" type="button" data-up-close aria-label="关闭">✕</button>
          </div>
          <div class="gr-up-empty">
            <div class="gr-up-empty-ico">🔒</div>
            <div class="gr-up-empty-text">还没有收集到这张卡片哦！答对题目拆卡包解锁后即可开启升阶。</div>
          </div>
          <div class="gr-up-foot">
            <button class="gr-up-btn secondary" type="button" data-up-close>我知道了</button>
          </div>
        `;
        upSheet.querySelectorAll('[data-up-close]').forEach((b) => b.addEventListener('click', () => closeUpgradeDialog()));
        openUpgradeOverlayBox();
        return true;
      }

      if (up.isMax) {
        const title = (maxMeta && maxMeta.maxTitle) || `${card.name} · 殿堂 MAX`;
        const fxName = (maxMeta && maxMeta.maxFxName) || '四幕创世觉醒';
        upSheet.innerHTML = `
          <div class="gr-up-head">
            <div>
              <div class="gr-up-kicker is-max">👑 MAX SUPREME HALL</div>
              <h2 class="gr-up-title">已达最高等级 MAX 至臻</h2>
            </div>
            <button class="gr-up-close" type="button" data-up-close aria-label="关闭">✕</button>
          </div>
          <div class="gr-up-hero is-max">
            <div class="gr-up-thumb is-max">
              <img src="${imgUrl}" alt="${escapeHtml(card.name)}" />
            </div>
            <div class="gr-up-hero-info">
              <div class="gr-up-tier-pill is-max">👑 MAX 至臻 · 已满阶</div>
              <div class="gr-up-card-name">${escapeHtml(card.name)}</div>
              <div class="gr-up-card-sub">${escapeHtml(title)}</div>
              <div class="gr-up-card-meta">${escapeHtml(pack.name)} · 专属终极技「${escapeHtml(fxName)}」</div>
            </div>
          </div>
          <div class="gr-up-max-actions">
            <button class="gr-up-btn max-gold" id="grUpEnter3DBtn" type="button">🧊 进入 3D 实时建模</button>
            <button class="gr-up-btn secondary" id="grUpPlayMaxVoiceBtn" type="button">🎙️ 听 MAX 专属语音</button>
          </div>
          <div class="gr-up-foot">
            <button class="gr-up-btn ghost" type="button" data-up-close>关闭</button>
          </div>
        `;
        upSheet.querySelectorAll('[data-up-close]').forEach((b) => b.addEventListener('click', () => closeUpgradeDialog()));
        upSheet.querySelector('#grUpEnter3DBtn').addEventListener('click', () => {
          ensureCtx();
          closeUpgradeDialog(true);
          if (window.LabMax3D && typeof window.LabMax3D.openModal === 'function') {
            window.LabMax3D.openModal(card, pack, { isPreview: false });
          }
        });
        upSheet.querySelector('#grUpPlayMaxVoiceBtn').addEventListener('click', () => {
          ensureCtx();
          playCardVoice(card, 'MAX', { fromGlassReward: isOpen() });
        });
        openUpgradeOverlayBox();
        return true;
      }

      const toMax = up.nextTier === 'MAX';
      const perksText = describeTierPerks(up.nextTier, maxMeta);
      const dupShortfall = Math.max(0, up.dupNeed - up.dupHave);
      const starShortfall = Math.max(0, up.starCost - up.starsHave);
      const dupPct = Math.min(100, Math.round((up.dupHave / Math.max(1, up.dupNeed)) * 100));
      const starPct = Math.min(100, Math.round((up.starsHave / Math.max(1, up.starCost)) * 100));

      upSheet.innerHTML = `
        <div class="gr-up-head">
          <div>
            <div class="gr-up-kicker ${toMax ? 'is-max' : ''}">${toMax ? '👑 终极 MAX 觉醒工坊' : '⬆️ 卡片升阶确认'}</div>
            <h2 class="gr-up-title">${escapeHtml(card.name)} · 晋升 ${escapeHtml(up.nextTier)}</h2>
          </div>
          <button class="gr-up-close" type="button" data-up-close aria-label="关闭">✕</button>
        </div>

        <div class="gr-up-hero ${toMax ? 'is-max' : ''}">
          <div class="gr-up-thumb ${toMax ? 'is-max' : ''}">
            <img src="${imgUrl}" alt="${escapeHtml(card.name)}" />
          </div>
          <div class="gr-up-hero-info">
            <div class="gr-up-tier-pill ${toMax ? 'is-max' : ''}">
              <span class="tier-chip t-${escapeHtml(up.currentTier)}">${escapeHtml(up.currentTier)}</span>
              <span class="tier-arrow">→</span>
              <span class="tier-chip t-${escapeHtml(up.nextTier)}">${toMax ? '👑 MAX' : escapeHtml(up.nextTier)}</span>
            </div>
            <div class="gr-up-card-name">${escapeHtml(card.name)} <small>${escapeHtml(pack.name)}</small></div>
            <div class="gr-up-perks ${toMax ? 'is-max' : ''}">
              <strong>升阶解锁：</strong>${escapeHtml(perksText)}
            </div>
          </div>
        </div>

        <div class="gr-up-paths">
          <div class="gr-up-path-card ${up.canUpgradeByDup ? 'is-ready' : 'is-locked'}">
            <div class="gr-up-path-head">
              <span class="gr-up-path-title">🃏 同卡 3 合 1 升阶</span>
              ${up.recommendedMethod === 'dup' ? '<span class="gr-up-rec-tag">推荐</span>' : ''}
            </div>
            <div class="gr-up-path-metric">当前持有 <strong>${up.dupHave} / ${up.dupNeed} 张</strong></div>
            <div class="gr-up-bar"><span style="width:${dupPct}%"></span></div>
            <div class="gr-up-path-note">消耗 ${up.dupConsume} 张副卡，永久保留 1 张本体</div>
            <button class="gr-up-btn ${up.canUpgradeByDup ? (toMax ? 'max-gold' : 'primary') : 'disabled'}" id="grUpByDupBtn" type="button" ${up.canUpgradeByDup ? '' : 'disabled'}>
              ${up.canUpgradeByDup ? `🃏 消耗 ${up.dupConsume} 张副卡 · 升至 ${escapeHtml(up.nextTier)}` : `还差 ${dupShortfall} 张同名卡`}
            </button>
          </div>

          <div class="gr-up-path-card ${up.canUpgradeByStars ? 'is-ready' : 'is-locked'}">
            <div class="gr-up-path-head">
              <span class="gr-up-path-title">⭐ 集星池直升</span>
              ${up.recommendedMethod === 'stars' ? '<span class="gr-up-rec-tag">推荐</span>' : ''}
            </div>
            <div class="gr-up-path-metric">需要 <strong>${up.starCost} ⭐</strong>（余额 ${up.starsHave} ⭐）</div>
            <div class="gr-up-bar is-star"><span style="width:${starPct}%"></span></div>
            <div class="gr-up-path-note">保留全部卡片数量，仅消耗星币池星星</div>
            <button class="gr-up-btn ${up.canUpgradeByStars ? (toMax ? 'max-gold' : 'gold') : 'disabled'}" id="grUpByStarsBtn" type="button" ${up.canUpgradeByStars ? '' : 'disabled'}>
              ${up.canUpgradeByStars ? `⭐ 消耗 ${up.starCost} 颗星 · 升至 ${escapeHtml(up.nextTier)}` : `还差 ${starShortfall} 颗星`}
            </button>
          </div>
        </div>

        <div class="gr-up-error" id="grUpErrorMsg" role="alert" style="display:none;"></div>

        <div class="gr-up-foot">
          <button class="gr-up-btn ghost" type="button" data-up-close>暂不升阶</button>
        </div>
      `;

      upSheet.querySelectorAll('[data-up-close]').forEach((b) => b.addEventListener('click', () => closeUpgradeDialog()));

      function performUpgrade(method) {
        if (upBusy) return;
        ensureCtx();
        upBusy = true;
        const res = LC.upgradeCard(card.id, method);
        if (!res || !res.ok) {
          upBusy = false;
          const errEl = upSheet.querySelector('#grUpErrorMsg');
          if (errEl) {
            errEl.textContent = '升阶条件尚未满足，请先收集足够副卡或星星再试。';
            errEl.style.display = 'block';
          }
          return;
        }

        const cx = window.innerWidth * 0.5;
        const cy = window.innerHeight * 0.46;
        closeUpgradeDialog(true);
        playAscensionFusion(res.toTier);

        if (window.LabMaxFx && typeof window.LabMaxFx.triggerAscensionFx === 'function') {
          try {
            window.LabMaxFx.triggerAscensionFx(res.fromTier, res.toTier, cx, cy, res.card.id);
          } catch (_) {}
        }

        if (opts && typeof opts.onUpgraded === 'function') {
          try { opts.onUpgraded(res); } catch (_) {}
        }

        const delayMs = isReducedMotion() ? 160 : 720;
        setTimeout(() => {
          const opened = inspectCard({
            card: res.card,
            pack: res.pack,
            count: res.remainingCount,
            justAscended: { fromTier: res.fromTier, toTier: res.toTier },
          });
          if (!opened) return;
          if (res.toTier === 'MAX') {
            triggerMAXClimax(res.card, false, { skipSound: true });
          } else if (res.toTier === 'SSR') {
            triggerSSRClimax(res.card, true);
          } else {
            const { cx: rcx, cy: rcy } = getStageCenterPoint();
            spawnRevealCelebration(rcx, rcy, res.toTier, false);
          }
          later(() => {
            if (phase === 'CARD_FRONT' && currentDraw && currentDraw.card && currentDraw.card.id === res.card.id) {
              playCardVoice(res.card, res.toTier, { fromGlassReward: true });
            }
          }, res.toTier === 'MAX' ? 760 : 540);
        }, delayMs);
      }

      const dupBtn = upSheet.querySelector('#grUpByDupBtn');
      if (dupBtn && !dupBtn.disabled) {
        dupBtn.addEventListener('click', () => performUpgrade('dup'));
      }
      const starBtn = upSheet.querySelector('#grUpByStarsBtn');
      if (starBtn && !starBtn.disabled) {
        starBtn.addEventListener('click', () => performUpgrade('stars'));
      }

        openUpgradeOverlayBox();
        return true;
      } catch (err) {
        console.error('[LabGlassReward.openUpgradeDialog]', err);
        closeUpgradeDialog();
        return false;
      }
    }

    function openStarCenter() {
      const LC = window.LabCards;
      if (!LC || typeof LC.getStats !== 'function') return false;
      try {
        ensureUpgradeDom();
        upBusy = false;

      const stats = LC.getStats();
      const upgradable = [];
      for (const c of (LC.ALL_CARDS || [])) {
        const up = LC.getUpgradeStatus(c.id, stats.collection);
        if (up && up.canUpgrade) {
          upgradable.push({ card: c, pack: LC.PACK_MAP[c.packId], up });
        }
      }
      upgradable.sort((a, b) => (RARITY_RANK[b.up.currentTier] || 1) - (RARITY_RANK[a.up.currentTier] || 1));

      const listHtml = upgradable.length
        ? `<div class="gr-sc-list">${upgradable.map(({ card, pack, up }) => {
            const imgUrl = LC.resolveImg(card.render || card.img);
            const methods = [];
            if (up.canUpgradeByDup) methods.push(`🃏 3合1可用 (${up.dupHave}/3)`);
            if (up.canUpgradeByStars) methods.push(`⭐ ${up.starCost}星可用`);
            const toMax = up.nextTier === 'MAX';
            return `
              <div class="gr-sc-row ${toMax ? 'is-to-max' : ''}">
                <img class="gr-sc-thumb" src="${imgUrl}" alt="${escapeHtml(card.name)}" loading="lazy" />
                <div class="gr-sc-info">
                  <div class="gr-sc-name">${escapeHtml(card.name)} <span class="gr-sc-pack">${escapeHtml((pack && pack.name) || '')}</span></div>
                  <div class="gr-sc-meta">
                    <span class="tier-chip t-${escapeHtml(up.currentTier)}">${escapeHtml(up.currentTier)}</span>
                    <span class="tier-arrow">→</span>
                    <span class="tier-chip t-${escapeHtml(up.nextTier)}">${toMax ? '👑 MAX' : escapeHtml(up.nextTier)}</span>
                    <span class="gr-sc-method">${escapeHtml(methods.join(' · '))}</span>
                  </div>
                </div>
                <button class="gr-up-btn sm ${toMax ? 'max-gold' : 'gold'} gr-sc-go-btn" data-up-card="${escapeHtml(card.id)}" type="button">⬆️ 去升阶</button>
              </div>
            `;
          }).join('')}</div>`
        : `<div class="gr-up-empty">
            <div class="gr-up-empty-ico">🌟</div>
            <div class="gr-up-empty-text">答对题目拆卡包即可收集星星和重复卡！</div>
            <div class="gr-up-empty-sub">每抽 1 张卡立得 +1～+2 ⭐，集齐星星或 3 张同卡就能让角色升阶觉醒！</div>
          </div>`;

      upSheet.innerHTML = `
        <div class="gr-up-head">
          <div>
            <div class="gr-up-kicker">⭐ STAR &amp; ASCENSION CENTER</div>
            <h2 class="gr-up-title">集星升阶中心</h2>
          </div>
          <button class="gr-up-close" type="button" data-up-close aria-label="关闭">✕</button>
        </div>

        <div class="gr-sc-stats">
          <div class="gr-sc-stat">
            <div class="gr-sc-stat-val">⭐ ${stats.stars}</div>
            <div class="gr-sc-stat-lbl">当前星星余额</div>
          </div>
          <div class="gr-sc-stat">
            <div class="gr-sc-stat-val">✨ ${stats.totalStarsEarned}</div>
            <div class="gr-sc-stat-lbl">累计收集星星</div>
          </div>
          <div class="gr-sc-stat is-max">
            <div class="gr-sc-stat-val">👑 ${stats.maxCount}/${stats.totalCards}</div>
            <div class="gr-sc-stat-lbl">MAX 至臻殿堂</div>
          </div>
        </div>

        <div class="gr-sc-ladder">
          <div class="gr-sc-ladder-title">5 阶荣耀晋升路线</div>
          <div class="gr-sc-ladder-track">
            <span class="tier-chip t-N">N 普通</span>
            <span class="ladder-step">3⭐ ▸</span>
            <span class="tier-chip t-R">R 闪卡</span>
            <span class="ladder-step">5⭐ ▸</span>
            <span class="tier-chip t-SR">SR 闪耀</span>
            <span class="ladder-step">8⭐ ▸</span>
            <span class="tier-chip t-SSR">SSR 传说</span>
            <span class="ladder-step">12⭐ ▸</span>
            <span class="tier-chip t-MAX">👑 MAX</span>
          </div>
          <div class="gr-sc-ladder-note">💡 任意同卡凑满 3 张也可免费 3 合 1 升阶（保留 1 张本体）</div>
        </div>

        <div class="gr-sc-sec-title">当前可升阶卡片（${upgradable.length} 张）</div>
        ${listHtml}

        <div class="gr-up-foot">
          <button class="gr-up-btn secondary" type="button" data-up-close>返回</button>
        </div>
      `;

      upSheet.querySelectorAll('[data-up-close]').forEach((b) => b.addEventListener('click', () => closeUpgradeDialog()));
      upSheet.querySelectorAll('.gr-sc-go-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cid = btn.getAttribute('data-up-card');
          if (cid) openUpgradeDialog(cid);
        });
      });

        openUpgradeOverlayBox();
        return true;
      } catch (err) {
        console.error('[LabGlassReward.openStarCenter]', err);
        closeUpgradeDialog();
        return false;
      }
    }

    function openOverlayDisplay() {
      if (closeHideTimer) {
        clearTimeout(closeHideTimer);
        closeHideTimer = null;
      }
      if (!isOpen()) {
        const active = document.activeElement;
        if (active && active !== document.body && (!overlay || !overlay.contains(active))) {
          prevActiveEl = active;
        }
      }
      if (document.body) document.body.classList.add('gr-modal-active');
      overlay.style.display = 'flex';
      overlay.setAttribute('aria-hidden', 'false');
      void overlay.offsetWidth;
      overlay.classList.add('open');
      focusInsideOverlay();
    }

    function close() {
      if (document.body) document.body.classList.remove('gr-modal-active');
      // 若真抽包已点选抽出单卡但用户提前点关闭，补发一次收藏刷新事件保持首页/典藏册徽标同步
      dispatchPackCollectedOnce();
      clearPending();
      stopRenderLoop();
      if (activeTearPointerId !== null && tearZone) {
        try { tearZone.releasePointerCapture(activeTearPointerId); } catch (_) {}
        activeTearPointerId = null;
      }
      if (activeCardPointerId !== null && card3DBody) {
        try { card3DBody.releasePointerCapture(activeCardPointerId); } catch (_) {}
        activeCardPointerId = null;
      }
      phase = 'IDLE';
      gyroBaseline = null;
      gyroActive = false;
      tearDragging = false;
      pointerActive = false;
      idleSwayEnabled = false;
      hideSSRBanner();
      setSunburstMode(null, false);
      if (lightBurstEl) lightBurstEl.classList.remove('fire', 'gold-burst', 'sr-burst', 'max-burst');
      if (ambientEl) ambientEl.classList.remove('is-max-stage', 'surge');
      if (ringsEl) ringsEl.classList.remove('pulse');
      if (card3DBody) card3DBody.classList.remove('extracting-flight', 'final-anticipation', 'ssr-charging', 'max-exploding', 'ssr-exploding');
      if (faceFront) faceFront.classList.remove('playing-live', 'max-exploding', 'ssr-exploding');
      if (faceBack) faceBack.classList.remove('is-max-back');

      // 无论是否经由 .zh-speak-btn 或拆包引导发声，关闭弹窗时一律停止朗读
      packSpokeVoice = false;
      if (window.LabTTS && typeof window.LabTTS.stop === 'function') {
        try { window.LabTTS.stop(); } catch (_) {}
      }

      if (window.LabSSRFx && typeof window.LabSSRFx.clear === 'function') {
        try { window.LabSSRFx.clear(); } catch (_) {}
      }
      if (window.LabMaxFx && typeof window.LabMaxFx.clear === 'function') {
        try { window.LabMaxFx.clear(); } catch (_) {}
      }

      ribbons = [];
      beams = [];
      shockwaves = [];
      confetti = [];
      sparks = [];
      if (bgCanvas) {
        bgCanvas.width = 1;
        bgCanvas.height = 1;
      }
      if (fgCanvas) {
        fgCanvas.width = 1;
        fgCanvas.height = 1;
      }
      bgDirty = false;
      fgDirty = false;

      if (overlay) {
        overlay.classList.remove('open', 'has-showcase');
        overlay.setAttribute('aria-hidden', 'true');

        // 立即彻底剥离所有子层交互态，杜绝任何透明子元素拦截底层页面点击！
        if (cardRig) cardRig.classList.remove('elevated');
        if (fanStage) {
          fanStage.classList.remove('active');
          fanStage.innerHTML = '';
          fanStage.style.display = 'none';
          fanStage.style.pointerEvents = 'none';
        }
        fanSlotEls = [];
        if (packRig) packRig.classList.add('inactive');
        if (tearZone) tearZone.classList.add('locked');

        if (closeHideTimer) clearTimeout(closeHideTimer);
        closeHideTimer = setTimeout(() => {
          closeHideTimer = null;
          if (overlay && !overlay.classList.contains('open')) {
            overlay.style.display = 'none';
          }
        }, 280);
      }

      const restoreEl = prevActiveEl;
      prevActiveEl = null;
      if (restoreEl && restoreEl.isConnected && typeof restoreEl.focus === 'function') {
        try { restoreEl.focus({ preventScroll: true }); } catch (_) {}
      }

      const cb = currentOnClose;
      currentOnClose = null;
      if (typeof cb === 'function') cb();
    }

    function isOpen() {
      return !!(overlay && overlay.classList.contains('open'));
    }

    _markGlassVoiceHook = (explicit) => {
      if (explicit || isOpen()) packSpokeVoice = true;
    };

    function show(custom) {
      const now = Date.now();
      const opts = custom || {};
      if (!opts.force && now - lastShowAt < 1200) return false;
      if (!opts.force && (isOpen() || document.querySelector('.modal-backdrop.open'))) return false;
      if (!window.LabCards) return false;

      const session = prepareCandidateSession({
        packId: opts.packId,
        save: !opts.preview,
        guaranteeSSR: !!opts.guaranteeSSR,
        forceTier: opts.forceTier,
        forceCardId: opts.forceCardId,
      });
      if (!session || !session.pack || !Array.isArray(session.candidates) || session.candidates.length === 0) {
        return false;
      }

      if (opts.force) {
        clearPendingForceTimer();
      }
      const prevOnClose = currentOnClose;
      currentOnClose = null;
      if (typeof prevOnClose === 'function' && prevOnClose !== opts.onClose) {
        try { prevOnClose(); } catch (_) {}
      }

      clearPending();
      lastShowAt = now;
      lastShowOpts = opts;
      currentOnClose = typeof opts.onClose === 'function' ? opts.onClose : null;

      try {
        ensureDom();
        openOverlayDisplay();
        resizeCanvases();
        startBoosterSequence(session);
        wakeRenderLoop();
        return true;
      } catch (err) {
        console.error('[LabGlassReward.show]', err);
        currentOnClose = null;
        close();
        return false;
      }
    }

    function inspectCard({ card: item, pack, count, rarityOverride, justAscended } = {}) {
      const LC = window.LabCards;
      if (!item || !LC) return false;
      const resolvedPack = pack
        || (LC.PACK_MAP && LC.PACK_MAP[item.packId])
        || { id: item.packId || 'disney', name: '典藏主题', cards: [item] };
      if (!resolvedPack) return false;
      const resolvedCount = count != null
        ? count
        : ((typeof LC.getCount === 'function') ? LC.getCount(item.id) : 1);

      const prevOnClose = currentOnClose;
      currentOnClose = null;
      if (typeof prevOnClose === 'function') {
        try { prevOnClose(); } catch (_) {}
      }

      clearPending();
      try {
        ensureDom();
        openOverlayDisplay();
        resizeCanvases();
        startDirectInspect({
          card: item,
          pack: resolvedPack,
          count: resolvedCount,
          rarityOverride: rarityOverride || null,
          justAscended: justAscended || null,
          isNew: false,
          inspectOnly: true,
          isPreview: false,
        });
        wakeRenderLoop();
        return true;
      } catch (err) {
        console.error('[LabGlassReward.inspectCard]', err);
        close();
        return false;
      }
    }

    return {
      show,
      close,
      inspectCard,
      isOpen,
      openUpgradeDialog,
      openStarCenter,
      closeUpgradeDialog,
      triggerMAXClimax,
    };
  })();

  window.LabGlassReward = GlassReward;

  window.LabSound = {
    unlock,
    cancelPendingPack,
    isMuted: () => muted,
    setMuted: (val) => {
      muted = !!val;
      safeSetStorage('lab_sfx_muted', muted ? '1' : '0');
      notifyAudioMuteChange();
    },
    toggleMute: () => {
      muted = !muted;
      safeSetStorage('lab_sfx_muted', muted ? '1' : '0');
      notifyAudioMuteChange();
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

      // 主动试拆一包（force: true）：100% 立即弹出，打开失败时仍保障 onClose 不丢失
      if (opts && opts.force) {
        cancelPendingPack();
        const myToken = luckyCancelToken;
        pendingForceOpenTimer = setTimeout(() => {
          pendingForceOpenTimer = null;
          if (myToken !== luckyCancelToken) return;
          const opened = GlassReward.show(opts);
          if (!opened && opts && typeof opts.onClose === 'function') {
            opts.onClose();
          }
        }, 180);
        return true;
      }

      // 答题自然触发：10 次约出 1~2 次，且严格等待当前语音读完、业务动画落定后再弹拆包
      if (GlassReward.isOpen() || document.querySelector('.modal-backdrop.open')) return false;
      if (!shouldTriggerLuckyPack()) return false;

      cancelPendingPack();
      const myToken = luckyCancelToken;

      const openAfterVoice = () => {
        pendingLuckyDelayTimer = null;
        if (myToken !== luckyCancelToken) return;
        const trigger = () => {
          if (myToken !== luckyCancelToken) return;
          pendingAfterVoiceTimer = setTimeout(() => {
            pendingAfterVoiceTimer = null;
            if (myToken !== luckyCancelToken) return;
            let opened = false;
            if (!GlassReward.isOpen() && !document.querySelector('.modal-backdrop.open')) {
              opened = !!GlassReward.show(opts);
            }
            if (!opened && opts && typeof opts.onClose === 'function') {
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
      pendingLuckyDelayTimer = setTimeout(openAfterVoice, 360);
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
    playCardExtract,
    playCardVoice,
    playStarEarn,
    playSSRClimax: () => playRevealFanfare('SSR'),
    playMAXClimax,
    playMaxClimax: playMAXClimax,
    playAscensionFusion,
  };

  window.addEventListener('pointerdown', unlock, { once: true, passive: true });
})();
