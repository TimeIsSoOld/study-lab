/**
 * 星光思维实验室 · 双引擎标准语音播放器（零机械音污染 + 连贯队列播报版）：
 * 1. 优先播放预合成离线小女孩神经语音 MP3，支持 0.5x ~ 1.0x 变速且保持原声调（preservesPitch）
 * 2. 严格区分 AbortError / NotAllowedError 与真实缺失：
 *    - 快速切题打断（AbortError）安静结束，绝不误触发浏览器机械音
 *    - 首次加载未交互自动播放拦截（NotAllowedError）记录待播请求，点击空白区/说明文字后补播离线 MP3，绝不降级机械音
 *    - 已知离线路径（audio/narrations/、audio/cards/）遇网络错误延迟 300ms 重试 1 次；仍失败则静默收尾，不强播机械音
 * 3. 支持 playSequence(items, seqOpts) 多段语音无缝串联、onCleanup/onCancel 必清理与 stop() 必结算 Promise
 */
(function () {
  const RATES = [0.5, 0.75, 0.85, 1.0];
  const DEFAULT_ASSET_VER = '20261230d';
  const INTERACTIVE_GESTURE_SELECTOR =
    'button, a, select, input, label, [role="button"], [role="slider"], .stage-clickable, .poem-line, .word-letters, .cf-slot, .gr-fan-slot, .gr-card-3d-body, .live-card';

  function safeGetStorage(key) {
    try {
      if (typeof localStorage === 'undefined') return null;
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeSetStorage(key, val) {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(key, val);
    } catch (_) {}
  }

  function safeCall(fn, arg) {
    if (typeof fn === 'function') {
      try { fn(arg); } catch (_) {}
    }
  }

  function resolveInitialRate() {
    const raw = safeGetStorage('lab_tts_rate');
    if (raw === null || raw === '') return 1.0;
    const saved = Number(raw);
    if (saved === 0.25) {
      safeSetStorage('lab_tts_rate', '0.5');
      return 0.5;
    }
    return RATES.includes(saved) ? saved : 1.0;
  }

  let audioEl = null;
  let rate = resolveInitialRate();
  let muted = safeGetStorage('lab_tts_muted') === '1';
  let currentToken = 0;
  let rafId = null;
  let seqTimerId = null;
  let speaking = false;
  let audioSegmentActive = false;
  let idleWaiters = [];
  let pendingAutoPlay = null;
  const activeCancelFns = new Set();

  // Manifest 归一化索引缓存（兼顾老款 iPad 性能与 100% 容错命中率）
  let cachedMapRef = null;
  let cachedMapCount = -1;
  let canonIndex = null;

  // speechSynthesis 语音列表预热缓存
  let cachedVoices = [];

  function refreshVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    try {
      const list = window.speechSynthesis.getVoices();
      if (list && list.length) cachedVoices = list;
    } catch (_) {}
    return cachedVoices;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    refreshVoices();
    try {
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
      } else {
        window.speechSynthesis.onvoiceschanged = refreshVoices;
      }
    } catch (_) {}
  }

  function registerCancel(fn) {
    activeCancelFns.add(fn);
    return () => {
      activeCancelFns.delete(fn);
    };
  }

  function abortActivePlays(reason) {
    if (!activeCancelFns.size) return;
    const fns = Array.from(activeCancelFns);
    activeCancelFns.clear();
    // 逆序（内层段 -> 外层队列）同步中止并结算所有活跃 Promise 与清理回调
    for (let i = fns.length - 1; i >= 0; i--) {
      try { fns[i](reason); } catch (_) {}
    }
  }

  function syncSpeakingIndicator(val) {
    if (typeof document === 'undefined') return;
    const bar = document.getElementById('narratorBar');
    if (bar) bar.classList.toggle('speaking', !!val);
    const pyBar = document.getElementById('pyQuizBar');
    if (pyBar) pyBar.classList.toggle('speaking', !!val);
  }

  function flushIdleWaiters() {
    if (speaking) return;
    const list = idleWaiters.slice();
    idleWaiters = [];
    for (const fn of list) {
      try { fn(); } catch (_) {}
    }
  }

  function setSpeaking(val) {
    speaking = !!val;
    syncSpeakingIndicator(speaking);
    if (!speaking) flushIdleWaiters();
  }

  function whenIdle(cb, maxWaitMs) {
    if (!speaking) {
      cb();
      return;
    }
    let called = false;
    const once = () => {
      if (called) return;
      called = true;
      clearTimeout(timer);
      cb();
    };
    const timer = setTimeout(once, maxWaitMs || 12000);
    idleWaiters.push(once);
  }

  function applyPlaybackRate(el) {
    if (!el) return;
    el.preservesPitch = true;
    el.mozPreservesPitch = true;
    el.webkitPreservesPitch = true;
    el.defaultPlaybackRate = rate;
    el.playbackRate = rate;
  }

  function getAudioEl() {
    if (!audioEl) {
      audioEl = new Audio();
      audioEl.preload = 'auto';
      audioEl.playsInline = true;
      const syncRate = () => applyPlaybackRate(audioEl);
      if (typeof audioEl.addEventListener === 'function') {
        audioEl.addEventListener('loadedmetadata', syncRate);
        audioEl.addEventListener('canplay', syncRate);
        audioEl.addEventListener('playing', syncRate);
      }
    }
    applyPlaybackRate(audioEl);
    return audioEl;
  }

  function stopRaf() {
    if (rafId !== null) {
      if (typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
      }
      rafId = null;
    }
  }

  function clearSeqTimer() {
    if (seqTimerId !== null) {
      clearTimeout(seqTimerId);
      seqTimerId = null;
    }
  }

  function stop() {
    pendingAutoPlay = null;
    currentToken += 1;
    audioSegmentActive = false;
    stopRaf();
    clearSeqTimer();
    if (audioEl) {
      try {
        audioEl.onended = null;
        audioEl.onerror = null;
        audioEl.pause();
        audioEl.currentTime = 0;
      } catch (_) {}
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
    speaking = false;
    syncSpeakingIndicator(false);
    abortActivePlays('cancelled');
    if (!speaking) flushIdleWaiters();
  }

  // 符号口语化清洗：杜绝把减号/斜杠/符号读错
  function normalizeSpokenText(raw, lang) {
    if (!raw) return '';
    let s = String(raw)
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]/gu, '')
      .replace(/[▶↺↩←]/g, '')
      .replace(/→/g, '变成')
      .replace(/\s+/g, ' ')
      .trim();

    if (lang === 'en') {
      return s
        .replace(/(\d+)\s*[-−–]\s*(\d+)/g, '$1 minus $2')
        .replace(/(\d+)\s*\+\s*(\d+)/g, '$1 plus $2')
        .replace(/\s*\/\s*/g, ', ');
    }

    s = s
      .replace(/【([^】]+)】/g, '$1')
      .replace(/①/g, '第一，').replace(/②/g, '第二，').replace(/③/g, '第三，')
      .replace(/“\+”或“-”/g, '加号或减号')
      .replace(/“\+”/g, '加号').replace(/“-”/g, '减号').replace(/“−”/g, '减号')
      .replace(/>\s*<\s*=/g, '大于号、小于号、等于号')
      .replace(/><=/g, '大于、小于、等于')
      .replace(/(\d{1,2})\/(\d{1,2})\s*[–—-]\s*(\d{1,2})\/(\d{1,2})/g, '$1月$2日到$3月$4日')
      .replace(/(?<![/\d])(\d{1,2})\/(\d{1,2})(?![/\d])/g, '$1月$2日')
      .replace(/(\d+)\s*\+\s*(\d+)\s*=\s*(\d+)/g, '$1加$2等于$3')
      .replace(/(\d+)\s*[-−–]\s*(\d+)\s*=\s*(\d+)/g, '$1减$2等于$3')
      .replace(/(\d+)\s*\+\s*(\d+)/g, '$1加$2')
      .replace(/(\d+)\s*[-−–]\s*(\d+)/g, '$1减$2')
      .replace(/(\d+)\s*[~～–—]\s*(\d+)/g, '$1到$2')
      .replace(/[□○]/g, '括号')
      .replace(/×/g, '乘')
      .replace(/÷/g, '除以')
      .replace(/=/g, '等于')
      .replace(/>/g, '大于')
      .replace(/</g, '小于')
      .replace(/\+/g, '加')
      .replace(/[-−–]/g, '减号')
      .replace(/\s*\/\s*/g, '、')
      .replace(/\s*&\s*/g, '和')
      .replace(/\s*[·•|｜]\s*/g, '，')
      .replace(/\s+/g, ' ')
      .trim();
    return s;
  }

  function pickVoice(lang) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    let voices = [];
    try {
      voices = window.speechSynthesis.getVoices() || [];
    } catch (_) {}
    if (!voices.length) voices = cachedVoices;
    const preferEn = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-us') && /ana|samantha|ava|emma|allison|aria|jenny|natural|enhanced/i.test(v.name));
    if (lang === 'en') {
      return (
        preferEn ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-us')) ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en')) ||
        null
      );
    }
    return (
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('zh-cn') && /xiaoyi|tingting|meijia|natural|enhanced/i.test(v.name)) ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('zh-cn')) ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('zh')) ||
      preferEn ||
      null
    );
  }

  function speakFallback(text, lang, token, opts, onDone) {
    const clean = normalizeSpokenText(text, lang);
    if (muted || !clean) {
      if (onDone) onDone('ok');
      return () => {};
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      const t = setTimeout(() => {
        if (token === currentToken && onDone) onDone('ok');
      }, 300);
      return () => clearTimeout(t);
    }

    let done = false;
    let fallbackTimer = null;
    let voicesWaitTimer = null;
    let voicesHandler = null;

    const cleanup = () => {
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (voicesWaitTimer !== null) {
        clearTimeout(voicesWaitTimer);
        voicesWaitTimer = null;
      }
      if (voicesHandler && 'speechSynthesis' in window) {
        try {
          if (typeof window.speechSynthesis.removeEventListener === 'function') {
            window.speechSynthesis.removeEventListener('voiceschanged', voicesHandler);
          }
        } catch (_) {}
        voicesHandler = null;
      }
    };

    const settle = (status) => {
      if (done) return;
      done = true;
      cleanup();
      if (onDone) onDone(status);
    };

    const doSpeak = () => {
      if (done || token !== currentToken) {
        settle('cancelled');
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = lang === 'en' ? 'en-US' : 'zh-CN';
        const effRate = Math.max(0.5, Math.min(1.0, rate));
        u.rate = effRate;
        u.pitch = 1.12;
        const voice = pickVoice(lang === 'en' ? 'en' : 'zh');
        if (voice) u.voice = voice;
        u.onboundary = (e) => {
          if (!done && token === currentToken && opts.onBoundary && typeof e.charIndex === 'number') {
            opts.onBoundary(e.charIndex);
          }
        };
        u.onend = () => {
          if (token === currentToken) settle('ok');
          else settle('cancelled');
        };
        u.onerror = (e) => {
          if (token !== currentToken) {
            settle('cancelled');
            return;
          }
          const errCode = e && e.error;
          if (errCode === 'canceled' || errCode === 'interrupted') {
            settle('aborted');
          } else {
            settle('error');
          }
        };
        const timeoutMs = Math.max(6000, Math.ceil((clean.length * 420) / effRate));
        fallbackTimer = setTimeout(() => {
          fallbackTimer = null;
          if (done || token !== currentToken) return;
          try { window.speechSynthesis.cancel(); } catch (_) {}
          settle('timeout');
        }, timeoutMs);
        window.speechSynthesis.speak(u);
      } catch (_) {
        settle('error');
      }
    };

    const initialVoices = refreshVoices();
    if (!initialVoices.length && typeof window.speechSynthesis.addEventListener === 'function') {
      voicesHandler = () => {
        refreshVoices();
        cleanup();
        doSpeak();
      };
      try {
        window.speechSynthesis.addEventListener('voiceschanged', voicesHandler);
        voicesWaitTimer = setTimeout(() => {
          voicesWaitTimer = null;
          cleanup();
          doSpeak();
        }, 350);
      } catch (_) {
        doSpeak();
      }
    } else {
      doSpeak();
    }

    return () => {
      cleanup();
      done = true;
    };
  }

  function clampRate(r) {
    const num = Number(r);
    if (!Number.isFinite(num)) return 1.0;
    return Math.max(0.5, Math.min(1.0, Math.round(num * 100) / 100));
  }

  // 清洗首尾空白、emoji、无障碍按钮附带文案、多空格
  function cleanLookupKey(text) {
    if (!text) return '';
    return String(text)
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]/gu, '')
      .replace(/(点击朗读|点我读出来|再听一遍目标音|再听一遍单词|再听一遍题目|再听一遍|听引导|听题目|听题)\s*$/g, '')
      .replace(/[\u3000\s]+/g, ' ')
      .trim();
  }

  // 进一步统一全角/半角波浪号（~/～）、破折号/减号（-/−/–/—）、连字符两侧空格及中文标点相邻空白
  function canonicalizeKey(text) {
    const base = cleanLookupKey(text);
    if (!base) return '';
    return base
      .replace(/[～~]/g, '~')
      .replace(/[−–—-]/g, '-')
      .replace(/\s*-\s*/g, '-')
      .replace(/([，。！？；：、”’）】》])\s+/g, '$1')
      .replace(/\s+([，。！？；：、“‘（【《])/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function canonicalizeLooseKey(text) {
    const canon = canonicalizeKey(text);
    if (!canon) return '';
    return canon.replace(/[~]+$/g, '').trim();
  }

  function ensureCanonIndex(map) {
    const keys = Object.keys(map);
    if (map === cachedMapRef && keys.length === cachedMapCount && canonIndex) {
      return canonIndex;
    }
    cachedMapRef = map;
    cachedMapCount = keys.length;
    canonIndex = new Map();
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const rel = map[k];
      if (!rel) continue;
      const c1 = cleanLookupKey(k);
      if (c1 && !canonIndex.has(c1)) canonIndex.set(c1, rel);
      const c2 = canonicalizeKey(k);
      if (c2 && !canonIndex.has(c2)) canonIndex.set(c2, rel);
      const c3 = canonicalizeLooseKey(k);
      if (c3 && !canonIndex.has(c3)) canonIndex.set(c3, rel);
    }
    return canonIndex;
  }

  function formatRelSrc(rel) {
    if (!rel) return '';
    if (/^(https?:|blob:|data:|\/|\.\.\/)/.test(rel)) return rel;
    const pathname = (typeof location !== 'undefined' && location && location.pathname) ? location.pathname : '';
    const inSubdir = /\/games\//.test(pathname);
    return (inSubdir ? '../' : '') + rel;
  }

  function appendAssetVersion(src) {
    if (!src) return '';
    const s = String(src);
    if (/^(blob:|data:)/i.test(s) || s.includes('?')) return s;
    const ver = (typeof window !== 'undefined' && window.LAB_ASSET_VER)
      ? String(window.LAB_ASSET_VER)
      : DEFAULT_ASSET_VER;
    if (!ver) return s;
    return `${s}?v=${encodeURIComponent(ver)}`;
  }

  function isKnownOfflineAudioPath(src) {
    if (!src) return false;
    const s = String(src);
    return s.includes('audio/narrations/') || s.includes('audio/cards/');
  }

  function resolveNarrationSrc(text) {
    if (!text || typeof window === 'undefined' || !window.LAB_NARRATION_MAP) return '';
    const map = window.LAB_NARRATION_MAP;
    const rawStr = String(text);
    const trimmed = rawStr.replace(/[\u3000\s]+/g, ' ').trim();
    let rel = map[rawStr] || map[trimmed];
    if (!rel) {
      const idx = ensureCanonIndex(map);
      rel =
        idx.get(cleanLookupKey(trimmed)) ||
        idx.get(canonicalizeKey(trimmed)) ||
        idx.get(canonicalizeLooseKey(trimmed)) ||
        '';
    }
    return formatRelSrc(rel);
  }

  function isInteractiveTarget(target) {
    if (!target) return false;
    const el = target.nodeType === 1 ? target : target.parentElement;
    return Boolean(el && typeof el.closest === 'function' && el.closest(INTERACTIVE_GESTURE_SELECTOR));
  }

  // 首次用户交互补播被浏览器自动播放策略拦截（NotAllowedError）的离线小女孩 MP3
  function tryReplayPendingAutoPlay() {
    if (!pendingAutoPlay || muted) {
      pendingAutoPlay = null;
      return;
    }
    const replayFn = pendingAutoPlay;
    pendingAutoPlay = null;
    replayFn();
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('click', (e) => {
      if (!pendingAutoPlay) return;
      if (isInteractiveTarget(e && e.target)) {
        pendingAutoPlay = null;
        return;
      }
      tryReplayPendingAutoPlay();
    }, false);

    window.addEventListener('keydown', (e) => {
      if (!pendingAutoPlay) return;
      if (isInteractiveTarget(e && e.target)) {
        pendingAutoPlay = null;
        return;
      }
      tryReplayPendingAutoPlay();
    }, false);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (!speaking) return;
      if (audioSegmentActive && audioEl && audioEl.paused && !audioEl.ended) {
        const snapToken = currentToken;
        applyPlaybackRate(audioEl);
        let p;
        try {
          p = audioEl.play();
        } catch (err) {
          p = Promise.reject(err);
        }
        if (p && typeof p.then === 'function') {
          p.catch(() => {
            if (snapToken === currentToken && speaking) {
              stop();
            }
          });
        }
      }
    });
  }

  /**
   * 内部单段播放执行器（不擅自重置 speaking，由 play 或 playSequence 统一控场）
   * @returns {Promise<'ok'|'cancelled'|'aborted'|'autoplay_blocked'|'timeout'|'error'>}
   */
  function playSingleSegment(opts, token, onAutoplayBlocked, onBeforeCallbacks) {
    const o = typeof opts === 'string' ? { text: opts, lang: 'zh' } : (opts || {});
    if (token !== currentToken) return Promise.resolve('cancelled');

    const rawSrc = o.src || resolveNarrationSrc(o.text);
    const finalSrc = appendAssetVersion(rawSrc);

    return new Promise((resolve) => {
      let settled = false;
      let fallbackUsed = false;
      let fallbackCancel = null;
      let stallTimerId = null;
      let totalTimerId = null;
      let retryTimerId = null;
      let attachedEl = null;
      let ownsAudioSegment = false;
      let retried = false;
      let attemptId = 0;
      let lastProgressTime = -1;

      const MEDIA_ERR_NETWORK = (typeof MediaError !== 'undefined' && MediaError.MEDIA_ERR_NETWORK) || 2;

      const clearStallTimer = () => {
        if (stallTimerId !== null) {
          clearTimeout(stallTimerId);
          stallTimerId = null;
        }
      };

      const clearTotalTimer = () => {
        if (totalTimerId !== null) {
          clearTimeout(totalTimerId);
          totalTimerId = null;
        }
      };

      const clearRetryTimer = () => {
        if (retryTimerId !== null) {
          clearTimeout(retryTimerId);
          retryTimerId = null;
        }
      };

      const tick = () => {
        if (token !== currentToken || settled || !attachedEl) return;
        if (o.onProgress && attachedEl.duration && Number.isFinite(attachedEl.duration) && !attachedEl.paused) {
          o.onProgress(attachedEl.currentTime, attachedEl.duration);
        }
        if (!attachedEl.paused && !attachedEl.ended && typeof requestAnimationFrame === 'function') {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
        }
      };

      const armStallTimer = () => {
        if (settled || token !== currentToken || stallTimerId !== null) return;
        stallTimerId = setTimeout(() => {
          stallTimerId = null;
          if (settled || token !== currentToken) return;
          if (attachedEl) {
            try { attachedEl.pause(); } catch (_) {}
          }
          finish('timeout');
        }, 4500);
      };

      const armTotalTimer = (el) => {
        clearTotalTimer();
        if (settled || token !== currentToken) return;
        const effRate = Math.max(rate, 0.5);
        const dur = el && el.duration;
        const timeoutMs = (dur && Number.isFinite(dur) && dur > 0)
          ? Math.max(14000, Math.ceil((dur / effRate) * 1000 + 4000))
          : 14000;
        totalTimerId = setTimeout(() => {
          totalTimerId = null;
          if (settled || token !== currentToken) return;
          if (attachedEl) {
            try { attachedEl.pause(); } catch (_) {}
          }
          finish('timeout');
        }, timeoutMs);
      };

      const onStalledOrWaiting = () => {
        if (settled || token !== currentToken) return;
        armStallTimer();
      };

      const onTimeUpdate = () => {
        if (settled || token !== currentToken || !attachedEl) return;
        if (!attachedEl.paused && attachedEl.currentTime !== lastProgressTime) {
          lastProgressTime = attachedEl.currentTime;
          clearStallTimer();
        }
      };

      const onPlaying = () => {
        if (settled || token !== currentToken || !attachedEl) return;
        clearStallTimer();
        if (o.onProgress && rafId === null && typeof requestAnimationFrame === 'function') {
          rafId = requestAnimationFrame(tick);
        }
      };

      const onDurationOrRateChange = () => {
        if (settled || token !== currentToken || !attachedEl) return;
        armTotalTimer(attachedEl);
      };

      const cleanupAudioListeners = () => {
        if (!attachedEl) return;
        const el = attachedEl;
        attachedEl = null;
        if (typeof el.removeEventListener === 'function') {
          el.removeEventListener('stalled', onStalledOrWaiting);
          el.removeEventListener('waiting', onStalledOrWaiting);
          el.removeEventListener('timeupdate', onTimeUpdate);
          el.removeEventListener('playing', onPlaying);
          el.removeEventListener('loadedmetadata', onDurationOrRateChange);
          el.removeEventListener('durationchange', onDurationOrRateChange);
          el.removeEventListener('ratechange', onDurationOrRateChange);
        }
        if (token === currentToken) {
          el.onended = null;
          el.onerror = null;
        }
      };

      const attachAudioListeners = (el) => {
        if (attachedEl === el) return;
        cleanupAudioListeners();
        attachedEl = el;
        if (typeof el.addEventListener === 'function') {
          el.addEventListener('stalled', onStalledOrWaiting);
          el.addEventListener('waiting', onStalledOrWaiting);
          el.addEventListener('timeupdate', onTimeUpdate);
          el.addEventListener('playing', onPlaying);
          el.addEventListener('loadedmetadata', onDurationOrRateChange);
          el.addEventListener('durationchange', onDurationOrRateChange);
          el.addEventListener('ratechange', onDurationOrRateChange);
        }
      };

      let unregisterCancel = () => {};

      const finish = (status) => {
        if (settled) return;
        settled = true;
        unregisterCancel();
        stopRaf();
        clearStallTimer();
        clearTotalTimer();
        clearRetryTimer();
        cleanupAudioListeners();
        if (fallbackCancel) {
          try { fallbackCancel(); } catch (_) {}
          fallbackCancel = null;
        }
        if (ownsAudioSegment) {
          ownsAudioSegment = false;
          audioSegmentActive = false;
        }
        if (typeof onBeforeCallbacks === 'function' && token === currentToken) {
          try { onBeforeCallbacks(status); } catch (_) {}
        }
        if (status === 'ok' && token === currentToken) {
          safeCall(o.onEnd);
          safeCall(o.onCleanup, 'ok');
        } else {
          safeCall(o.onCancel, status);
          safeCall(o.onCleanup, status);
        }
        if (!speaking) flushIdleWaiters();
        resolve(status);
      };

      unregisterCancel = registerCancel((reason) => finish(reason || 'cancelled'));

      safeCall(o.onStart);
      if (settled || token !== currentToken) {
        finish('cancelled');
        return;
      }

      const runMissFallback = () => {
        if (settled || fallbackUsed) return;
        if (token !== currentToken) {
          finish('cancelled');
          return;
        }
        fallbackUsed = true;
        stopRaf();
        clearStallTimer();
        clearTotalTimer();
        clearRetryTimer();
        cleanupAudioListeners();
        if (ownsAudioSegment) {
          ownsAudioSegment = false;
          audioSegmentActive = false;
        }
        console.warn('[LabTTS_MISS]', o.text || '', finalSrc || '');
        fallbackCancel = speakFallback(o.text, o.lang || 'zh', token, o, (fbStatus) => {
          finish(fbStatus || 'ok');
        });
      };

      const scheduleNetworkRetry = () => {
        if (settled || retried || token !== currentToken) return false;
        retried = true;
        clearStallTimer();
        clearRetryTimer();
        retryTimerId = setTimeout(() => {
          retryTimerId = null;
          if (settled || token !== currentToken) return;
          startAudioPlayback(true);
        }, 300);
        return true;
      };

      const handleAudioFailure = (errCode) => {
        if (settled || token !== currentToken) {
          finish('cancelled');
          return;
        }
        if (errCode === MEDIA_ERR_NETWORK && scheduleNetworkRetry()) {
          return;
        }
        if (isKnownOfflineAudioPath(finalSrc)) {
          console.warn('[LabTTS_OFFLINE_ERR]', o.text || '', finalSrc, errCode || '');
          finish('error');
          return;
        }
        runMissFallback();
      };

      const startAudioPlayback = (isRetry) => {
        if (settled || token !== currentToken) {
          finish('cancelled');
          return;
        }
        attemptId += 1;
        const myAttempt = attemptId;
        const el = getAudioEl();
        attachAudioListeners(el);
        ownsAudioSegment = true;
        audioSegmentActive = true;
        lastProgressTime = -1;

        el.onended = () => {
          if (myAttempt !== attemptId || settled) return;
          finish('ok');
        };
        el.onerror = () => {
          if (myAttempt !== attemptId || settled) return;
          if (token !== currentToken) {
            finish('cancelled');
            return;
          }
          const code = el.error && el.error.code;
          handleAudioFailure(code);
        };

        el.src = finalSrc;
        if (isRetry && typeof el.load === 'function') {
          try { el.load(); } catch (_) {}
        }
        applyPlaybackRate(el);
        armTotalTimer(el);

        let p;
        try {
          p = el.play();
        } catch (syncErr) {
          p = Promise.reject(syncErr);
        }

        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (myAttempt !== attemptId || settled || token !== currentToken) return;
            applyPlaybackRate(el);
            armTotalTimer(el);
            if (o.onProgress && rafId === null && typeof requestAnimationFrame === 'function') {
              rafId = requestAnimationFrame(tick);
            }
          }).catch((err) => {
            if (myAttempt !== attemptId || settled) return;
            stopRaf();
            if (token !== currentToken) {
              finish('cancelled');
              return;
            }
            if (retryTimerId !== null) return;
            const errName = (err && err.name) || '';
            // 1. 快速切换打断（AbortError）：直接安静结束，绝不调机械音
            if (errName === 'AbortError') {
              finish('aborted');
              return;
            }
            // 2. 浏览器首次未交互自动播放拦截（NotAllowedError）：记录待播离线 MP3，绝不调机械音
            if (errName === 'NotAllowedError') {
              if (typeof onAutoplayBlocked === 'function') {
                onAutoplayBlocked();
              }
              finish('autoplay_blocked');
              return;
            }
            // 3. 网络错误重试或已知离线路径静默收尾，其余真实缺失才降级兜底
            const code = el.error && el.error.code;
            handleAudioFailure(code);
          });
        } else if (o.onProgress && typeof requestAnimationFrame === 'function') {
          rafId = requestAnimationFrame(tick);
        }
      };

      if (finalSrc) {
        startAudioPlayback(false);
      } else {
        runMissFallback();
      }
    });
  }

  /**
   * 播放单段音频或朗读文本
   * @param {Object|string} opts { src?, text?, lang?, onStart?, onProgress?(currentTime, duration), onBoundary?(charIndex), onEnd?, onCancel?(reason), onCleanup?(status) }
   */
  function play(opts) {
    const o = typeof opts === 'string' ? { text: opts, lang: 'zh' } : (opts || {});
    stop();
    const token = currentToken;
    if (typeof window !== 'undefined' && window.LabSound) window.LabSound.unlock();

    if (muted) {
      return new Promise((resolve) => {
        let done = false;
        let unregister = () => {};
        const settle = (ok, reason) => {
          if (done) return;
          done = true;
          unregister();
          clearSeqTimer();
          if (ok && token === currentToken) {
            safeCall(o.onEnd);
            safeCall(o.onCleanup, 'ok');
            resolve(true);
          } else {
            safeCall(o.onCancel, reason || 'cancelled');
            safeCall(o.onCleanup, reason || 'cancelled');
            resolve(false);
          }
        };
        unregister = registerCancel((reason) => settle(false, reason));
        safeCall(o.onStart);
        if (done || token !== currentToken) {
          settle(false, 'cancelled');
          return;
        }
        seqTimerId = setTimeout(() => {
          seqTimerId = null;
          settle(true, 'ok');
        }, 250);
      });
    }

    setSpeaking(true);
    return playSingleSegment(o, token, () => {
      pendingAutoPlay = () => play(o);
    }, () => {
      if (token === currentToken) {
        speaking = false;
        syncSpeakingIndicator(false);
      }
    }).then((status) => {
      if (token === currentToken && speaking) {
        setSpeaking(false);
      }
      return status === 'ok';
    });
  }

  /**
   * 连贯多段语音无缝串联播报（全程保持 isSpeaking() === true，整串播完才触发 whenIdle）
   * @param {Array<Object|string>} items 例如 [{ text: '小耳朵听好啦：' }, { src: '../audio/words_en/cape.mp3', text: 'cape', lang: 'en' }]
   * @param {Object} [seqOpts] { gapMs?: number, onStart?: Function, onEnd?: Function, onCancel?: Function, onCleanup?: Function }
   */
  function playSequence(items, seqOpts) {
    const list = (Array.isArray(items) ? items : []).filter(Boolean);
    const so = seqOpts || {};
    stop();
    const token = currentToken;
    if (typeof window !== 'undefined' && window.LabSound) window.LabSound.unlock();

    if (!list.length) {
      safeCall(so.onStart);
      if (token === currentToken) {
        safeCall(so.onEnd);
        safeCall(so.onCleanup, 'ok');
        return Promise.resolve(true);
      }
      safeCall(so.onCancel, 'cancelled');
      safeCall(so.onCleanup, 'cancelled');
      return Promise.resolve(false);
    }

    if (muted) {
      return new Promise((resolve) => {
        let done = false;
        let unregister = () => {};
        const settle = (ok, reason) => {
          if (done) return;
          done = true;
          unregister();
          clearSeqTimer();
          if (ok && token === currentToken) {
            for (let i = 0; i < list.length; i++) {
              const it = list[i];
              if (it && typeof it === 'object') {
                safeCall(it.onEnd);
                safeCall(it.onCleanup, 'ok');
              }
            }
            safeCall(so.onEnd);
            safeCall(so.onCleanup, 'ok');
            resolve(true);
          } else {
            safeCall(so.onCancel, reason || 'cancelled');
            safeCall(so.onCleanup, reason || 'cancelled');
            resolve(false);
          }
        };
        unregister = registerCancel((reason) => settle(false, reason));
        safeCall(so.onStart);
        if (done || token !== currentToken) {
          settle(false, 'cancelled');
          return;
        }
        seqTimerId = setTimeout(() => {
          seqTimerId = null;
          settle(true, 'ok');
        }, 250);
      });
    }

    setSpeaking(true);
    let seqFinalized = false;
    let unregSeq = () => {};

    const finalizeSeq = (ok, reason) => {
      if (seqFinalized) return;
      seqFinalized = true;
      unregSeq();
      if (token === currentToken) {
        speaking = false;
        syncSpeakingIndicator(false);
      }
      if (ok) {
        safeCall(so.onEnd);
        safeCall(so.onCleanup, 'ok');
      } else {
        safeCall(so.onCancel, reason || 'cancelled');
        safeCall(so.onCleanup, reason || 'cancelled');
      }
      if (!speaking) flushIdleWaiters();
    };

    unregSeq = registerCancel((reason) => finalizeSeq(false, reason));
    safeCall(so.onStart);
    if (seqFinalized || token !== currentToken) {
      finalizeSeq(false, 'cancelled');
      return Promise.resolve(false);
    }

    const defaultGap = typeof so.gapMs === 'number' ? so.gapMs : 90;

    return (async () => {
      for (let i = 0; i < list.length; i++) {
        if (token !== currentToken) {
          finalizeSeq(false, 'cancelled');
          return false;
        }
        const item = typeof list[i] === 'string' ? { text: list[i], lang: 'zh' } : list[i];

        if (i > 0) {
          const gap = typeof item.pauseBeforeMs === 'number' ? item.pauseBeforeMs : defaultGap;
          if (gap > 0) {
            const gapOk = await new Promise((r) => {
              let gapDone = false;
              let unregGap = () => {};
              const finishGap = (ok) => {
                if (gapDone) return;
                gapDone = true;
                unregGap();
                clearSeqTimer();
                r(ok);
              };
              unregGap = registerCancel(() => finishGap(false));
              seqTimerId = setTimeout(() => {
                seqTimerId = null;
                finishGap(true);
              }, gap);
            });
            if (!gapOk || token !== currentToken) {
              finalizeSeq(false, 'cancelled');
              return false;
            }
          }
        }

        const status = await playSingleSegment(item, token, () => {
          const remaining = list.slice(i);
          pendingAutoPlay = () => playSequence(remaining, so);
        });

        if (token !== currentToken || status !== 'ok') {
          finalizeSeq(false, token !== currentToken ? 'cancelled' : status);
          return false;
        }
      }

      if (token === currentToken) {
        finalizeSeq(true, 'ok');
        return true;
      }
      finalizeSeq(false, 'cancelled');
      return false;
    })();
  }

  function bindRateControl(el) {
    if (!el) return;
    if (el.tagName === 'SELECT') {
      el.textContent = '';
      const ordered = RATES.slice().reverse();
      for (let i = 0; i < ordered.length; i++) {
        const r = ordered[i];
        const opt = document.createElement('option');
        opt.value = String(r);
        opt.textContent = r === 1 ? '1.0x 原速' : `${r.toFixed(2).replace(/0$/, '')}x 慢`;
        if (r === rate) opt.selected = true;
        el.appendChild(opt);
      }
      el.value = String(rate);
      el.addEventListener('change', () => {
        window.LabTTS.setRate(Number(el.value));
        if (window.LabSound) window.LabSound.pop();
      });
    } else {
      const syncBtn = () => {
        el.textContent = rate === 1 ? '1.0x' : `${rate}x 慢`;
        el.classList.toggle('active', rate < 1);
      };
      syncBtn();
      el.addEventListener('click', () => {
        window.LabTTS.toggleRate();
        if (window.LabSound) window.LabSound.pop();
        syncBtn();
      });
    }
  }

  window.LabTTS = {
    RATES,
    play,
    playSequence,
    stop,
    isSpeaking: () => speaking,
    whenIdle,
    resolveNarrationSrc,
    normalizeSpokenText,
    canonicalizeKey,
    bindRateControl,
    getRate: () => rate,
    setRate: (r) => {
      rate = clampRate(r);
      safeSetStorage('lab_tts_rate', String(rate));
      if (audioEl) applyPlaybackRate(audioEl);
      return rate;
    },
    toggleRate: () => {
      const idx = RATES.indexOf(rate);
      const next = idx <= 0 ? RATES[RATES.length - 1] : RATES[idx - 1];
      return window.LabTTS.setRate(next);
    },
    isMuted: () => muted,
    setMuted: (val) => {
      muted = !!val;
      safeSetStorage('lab_tts_muted', muted ? '1' : '0');
      if (muted) stop();
      return muted;
    },
    toggleMute: () => {
      return window.LabTTS.setMuted(!muted);
    },
  };
})();
