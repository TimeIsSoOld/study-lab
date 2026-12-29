/**
 * 双引擎标准语音播放器（零机械音污染 + 连贯队列播报版）：
 * 1. 优先播放预合成离线小女孩神经语音 MP3，支持 0.25x ~ 1.0x 变速且保持原声调（preservesPitch）
 * 2. 严格区分 AbortError / NotAllowedError 与真实缺失：
 *    - 快速切题打断（AbortError）安静结束，绝不误触发浏览器机械音
 *    - 首次加载未交互自动播放拦截（NotAllowedError）记录待播请求，首次手势自动补播离线 MP3，绝不降级机械音
 *    - 仅当未命中 manifest 且无 src，或 MP3 真实 404 时打印 [LabTTS_MISS] 并兜底
 * 3. 支持 playSequence(items) 多段语音无缝串联，全程保持 isSpeaking() === true，播完才触发 whenIdle()
 */
(function () {
  const RATES = [0.25, 0.5, 0.75, 1.0];
  let audioEl = null;
  let savedRate = Number(localStorage.getItem('lab_tts_rate'));
  let rate = RATES.includes(savedRate) ? savedRate : 1.0;
  let muted = localStorage.getItem('lab_tts_muted') === '1';
  let currentToken = 0;
  let rafId = null;
  let seqTimerId = null;
  let speaking = false;
  let idleWaiters = [];
  let pendingAutoPlay = null;

  // Manifest 归一化索引缓存（兼顾老款 iPad 性能与 100% 容错命中率）
  let cachedMapRef = null;
  let cachedMapCount = -1;
  let canonIndex = null;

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

  function getAudioEl() {
    if (!audioEl) {
      audioEl = new Audio();
      audioEl.preload = 'auto';
      audioEl.playsInline = true;
    }
    audioEl.preservesPitch = true;
    audioEl.mozPreservesPitch = true;
    audioEl.webkitPreservesPitch = true;
    return audioEl;
  }

  function stopRaf() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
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
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
    setSpeaking(false);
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
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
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

  function speakFallback(text, lang, token, opts, onEnd) {
    const clean = normalizeSpokenText(text, lang);
    if (muted || !clean) {
      if (onEnd) onEnd();
      return;
    }
    if (!('speechSynthesis' in window)) {
      if (onEnd) setTimeout(onEnd, 300);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = lang === 'en' ? 'en-US' : 'zh-CN';
      u.rate = Math.max(0.25, Math.min(1.0, rate));
      u.pitch = 1.12;
      const voice = pickVoice(lang === 'en' ? 'en' : 'zh');
      if (voice) u.voice = voice;
      u.onboundary = (e) => {
        if (token === currentToken && opts.onBoundary && typeof e.charIndex === 'number') {
          opts.onBoundary(e.charIndex);
        }
      };
      u.onend = () => {
        if (token === currentToken && onEnd) onEnd();
      };
      u.onerror = () => {
        if (token === currentToken && onEnd) onEnd();
      };
      window.speechSynthesis.speak(u);
    } catch (_) {
      if (onEnd) onEnd();
    }
  }

  function clampRate(r) {
    const num = Number(r);
    if (!Number.isFinite(num)) return 1.0;
    return Math.max(0.25, Math.min(1.0, Math.round(num * 100) / 100));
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

  // 进一步统一全角/半角波浪号（~/～）、破折号/减号（-/−/–/—）与连字符两侧空格
  function canonicalizeKey(text) {
    const base = cleanLookupKey(text);
    if (!base) return '';
    return base
      .replace(/[～~]/g, '~')
      .replace(/[−–—-]/g, '-')
      .replace(/\s*-\s*/g, '-')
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
    const inSubdir = /\/games\//.test(location.pathname);
    return (inSubdir ? '../' : '') + rel;
  }

  function resolveNarrationSrc(text) {
    if (!text || !window.LAB_NARRATION_MAP) return '';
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
    window.addEventListener('pointerdown', (e) => {
      if (!pendingAutoPlay) return;
      const t = e && e.target;
      // 若点在按钮/链接/下拉框上，交给随后冒泡到 window 的 click 检查该按钮是否已发起新播报，避免 40ms 抢音
      if (t && typeof t.closest === 'function' && t.closest('button, a, select, input, label, [role="button"]')) {
        return;
      }
      tryReplayPendingAutoPlay();
    }, false);

    window.addEventListener('click', () => {
      if (!pendingAutoPlay) return;
      tryReplayPendingAutoPlay();
    }, false);

    window.addEventListener('keydown', () => {
      if (!pendingAutoPlay) return;
      tryReplayPendingAutoPlay();
    }, false);
  }

  /**
   * 内部单段播放执行器（不擅自重置 speaking，由 play 或 playSequence 统一控场）
   * @returns {Promise<'ok'|'cancelled'|'aborted'|'autoplay_blocked'>}
   */
  function playSingleSegment(opts, token, onAutoplayBlocked) {
    const o = typeof opts === 'string' ? { text: opts, lang: 'zh' } : (opts || {});
    if (token !== currentToken) return Promise.resolve('cancelled');

    if (o.onStart) {
      try { o.onStart(); } catch (_) {}
    }

    const finalSrc = o.src || resolveNarrationSrc(o.text);

    return new Promise((resolve) => {
      let settled = false;
      let fallbackUsed = false;

      const finish = (status) => {
        if (settled) return;
        settled = true;
        stopRaf();
        if (status === 'ok' && token === currentToken && o.onEnd) {
          try { o.onEnd(); } catch (_) {}
        }
        resolve(status);
      };

      const runMissFallback = () => {
        if (settled || fallbackUsed) return;
        if (token !== currentToken) {
          finish('cancelled');
          return;
        }
        fallbackUsed = true;
        stopRaf();
        console.warn('[LabTTS_MISS]', o.text || '', finalSrc || '');
        speakFallback(o.text, o.lang || 'zh', token, o, () => finish('ok'));
      };

      if (finalSrc) {
        const el = getAudioEl();
        el.onended = () => finish('ok');
        el.onerror = () => {
          if (token !== currentToken) {
            finish('cancelled');
            return;
          }
          runMissFallback();
        };
        el.src = finalSrc;
        el.playbackRate = rate;

        const tick = () => {
          if (token !== currentToken || settled) return;
          if (o.onProgress && el.duration && Number.isFinite(el.duration) && !el.paused) {
            o.onProgress(el.currentTime, el.duration);
          }
          if (!el.paused && !el.ended) {
            rafId = requestAnimationFrame(tick);
          }
        };

        let p;
        try {
          p = el.play();
        } catch (syncErr) {
          p = Promise.reject(syncErr);
        }

        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (token === currentToken && !settled) {
              el.playbackRate = rate;
              if (o.onProgress) rafId = requestAnimationFrame(tick);
            }
          }).catch((err) => {
            stopRaf();
            if (token !== currentToken) {
              finish('cancelled');
              return;
            }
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
            // 3. 其他真实媒体错误（如 404 NotSupportedError）才告警并降级兜底
            runMissFallback();
          });
        } else if (o.onProgress) {
          rafId = requestAnimationFrame(tick);
        }
      } else {
        runMissFallback();
      }
    });
  }

  /**
   * 播放单段音频或朗读文本
   * @param {Object} opts { src?, text?, lang?, onStart?, onProgress?(currentTime, duration), onBoundary?(charIndex), onEnd? }
   */
  function play(opts) {
    const o = typeof opts === 'string' ? { text: opts, lang: 'zh' } : (opts || {});
    stop();
    const token = currentToken;
    if (window.LabSound) window.LabSound.unlock();

    if (muted) {
      if (o.onStart) o.onStart();
      return new Promise((resolve) => {
        seqTimerId = setTimeout(() => {
          seqTimerId = null;
          if (token === currentToken && o.onEnd) o.onEnd();
          resolve(true);
        }, 250);
      });
    }

    setSpeaking(true);
    return playSingleSegment(o, token, () => {
      pendingAutoPlay = () => play(o);
    }).then((status) => {
      if (token === currentToken) {
        setSpeaking(false);
      }
      return status === 'ok';
    });
  }

  /**
   * 连贯多段语音无缝串联播报（全程保持 isSpeaking() === true，整串播完才触发 whenIdle）
   * @param {Array<Object|string>} items 例如 [{ text: '小耳朵听好啦：' }, { src: '../audio/words_en/cape.mp3', text: 'cape', lang: 'en' }]
   * @param {Object} [seqOpts] { gapMs?: number, onStart?: Function, onEnd?: Function }
   */
  function playSequence(items, seqOpts) {
    const list = (Array.isArray(items) ? items : []).filter(Boolean);
    const so = seqOpts || {};
    stop();
    const token = currentToken;
    if (window.LabSound) window.LabSound.unlock();

    if (!list.length) {
      if (so.onStart) so.onStart();
      if (so.onEnd) so.onEnd();
      return Promise.resolve(true);
    }

    if (muted) {
      if (so.onStart) so.onStart();
      return new Promise((resolve) => {
        seqTimerId = setTimeout(() => {
          seqTimerId = null;
          if (token === currentToken) {
            for (const it of list) {
              if (it && typeof it === 'object' && it.onEnd) {
                try { it.onEnd(); } catch (_) {}
              }
            }
            if (so.onEnd) so.onEnd();
          }
          resolve(true);
        }, 250);
      });
    }

    setSpeaking(true);
    if (so.onStart) {
      try { so.onStart(); } catch (_) {}
    }

    const defaultGap = typeof so.gapMs === 'number' ? so.gapMs : 90;

    return (async () => {
      for (let i = 0; i < list.length; i++) {
        if (token !== currentToken) return false;
        const item = typeof list[i] === 'string' ? { text: list[i], lang: 'zh' } : list[i];

        if (i > 0) {
          const gap = typeof item.pauseBeforeMs === 'number' ? item.pauseBeforeMs : defaultGap;
          if (gap > 0) {
            await new Promise((r) => {
              seqTimerId = setTimeout(() => {
                seqTimerId = null;
                r();
              }, gap);
            });
            if (token !== currentToken) return false;
          }
        }

        const status = await playSingleSegment(item, token, () => {
          const remaining = list.slice(i);
          pendingAutoPlay = () => playSequence(remaining, so);
        });

        if (token !== currentToken || status !== 'ok') {
          if (token === currentToken) {
            setSpeaking(false);
          }
          return false;
        }
      }

      if (token === currentToken) {
        setSpeaking(false);
        if (so.onEnd) {
          try { so.onEnd(); } catch (_) {}
        }
        return true;
      }
      return false;
    })();
  }

  function bindRateControl(el) {
    if (!el) return;
    if (el.tagName === 'SELECT') {
      el.innerHTML = RATES.slice().reverse().map((r) => {
        const label = r === 1 ? '1.0x 原速' : `${r.toFixed(2).replace(/0$/, '')}x 慢`;
        return `<option value="${r}" ${r === rate ? 'selected' : ''}>${label}</option>`;
      }).join('');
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
    bindRateControl,
    getRate: () => rate,
    setRate: (r) => {
      rate = clampRate(r);
      localStorage.setItem('lab_tts_rate', String(rate));
      if (audioEl) audioEl.playbackRate = rate;
      return rate;
    },
    toggleRate: () => {
      const idx = RATES.indexOf(rate);
      const next = idx <= 0 ? RATES[RATES.length - 1] : RATES[idx - 1];
      return window.LabTTS.setRate(next);
    },
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      localStorage.setItem('lab_tts_muted', muted ? '1' : '0');
      if (muted) stop();
      return muted;
    },
  };
})();
