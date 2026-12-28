/**
 * 双引擎标准语音播放器：
 * 1. 优先播放预合成离线 MP3（audio/<sheet_id>/<key>.mp3），支持 0.25x ~ 1.0x 变速且保持原声调（preservesPitch）
 * 2. 实时追踪播放状态 isSpeaking() 与 whenIdle()，让拆包等弹窗严格等待语音播完再出现，绝不抢话
 * 3. 内置符号自然口语化清洗（减号/加号/斜杠/大于小于等），杜绝把减号或斜杠读错
 * 4. 单音轨互斥（连点不打架）+ iOS/iPadOS Safari 手势解锁
 */
(function () {
  const RATES = [0.25, 0.5, 0.75, 1.0];
  let audioEl = null;
  let savedRate = Number(localStorage.getItem('lab_tts_rate'));
  let rate = RATES.includes(savedRate) ? savedRate : 1.0;
  let muted = localStorage.getItem('lab_tts_muted') === '1';
  let currentToken = 0;
  let rafId = null;
  let speaking = false;
  let idleWaiters = [];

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
    const timer = setTimeout(once, maxWaitMs || 10000);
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

  function stop() {
    currentToken += 1;
    stopRaf();
    if (audioEl) {
      try {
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
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, '')
      .replace(/[▶↺↩←]/g, '')
      .replace(/→/g, '变成')
      .replace(/\s+/g, ' ')
      .trim();

    if (lang === 'en') {
      return s
        .replace(/(\d+)\s*[-−]\s*(\d+)/g, '$1 minus $2')
        .replace(/(\d+)\s*\+\s*(\d+)/g, '$1 plus $2')
        .replace(/\s*\/\s*/g, ', ');
    }

    s = s
      .replace(/①/g, '第一，').replace(/②/g, '第二，').replace(/③/g, '第三，')
      .replace(/“\+”或“-”/g, '加号或减号')
      .replace(/“\+”/g, '加号').replace(/“-”/g, '减号').replace(/“−”/g, '减号')
      .replace(/>\s*<\s*=/g, '大于号、小于号、等于号')
      .replace(/><=/g, '大于、小于、等于')
      .replace(/(\d{1,2})\/(\d{1,2})\s*[–—-]\s*(\d{1,2})\/(\d{1,2})/g, '$1月$2日到$3月$4日')
      .replace(/(?<![/\d])(\d{1,2})\/(\d{1,2})(?![/\d])/g, '$1月$2日')
      .replace(/(\d+)\s*\+\s*(\d+)\s*=\s*(\d+)/g, '$1加$2等于$3')
      .replace(/(\d+)\s*[-−]\s*(\d+)\s*=\s*(\d+)/g, '$1减$2等于$3')
      .replace(/(\d+)\s*\+\s*(\d+)/g, '$1加$2')
      .replace(/(\d+)\s*[-−]\s*(\d+)/g, '$1减$2')
      .replace(/(\d+)\s*[~～–—]\s*(\d+)/g, '$1到$2')
      .replace(/□/g, '方框')
      .replace(/×/g, '乘')
      .replace(/÷/g, '除以')
      .replace(/=/g, '等于')
      .replace(/>/g, '大于')
      .replace(/</g, '小于')
      .replace(/\+/g, '加')
      .replace(/[-−]/g, '减号')
      .replace(/\s*\/\s*/g, '、')
      .replace(/\s*&\s*/g, '和')
      .replace(/\s*[·•|]\s*/g, '，')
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

  function normalizeLookupKey(text) {
    return (text || '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function resolveNarrationSrc(text) {
    if (!text || !window.LAB_NARRATION_MAP) return '';
    const map = window.LAB_NARRATION_MAP;
    const trimmed = String(text).replace(/\s+/g, ' ').trim();
    const rel = map[text] || map[trimmed] || map[normalizeLookupKey(trimmed)];
    if (!rel) return '';
    const inSubdir = /\/games\//.test(location.pathname);
    return (inSubdir ? '../' : '') + rel;
  }

  /**
   * 播放音频或朗读文本
   * @param {Object} opts { src?, text?, lang?, onStart?, onProgress?(currentTime, duration), onBoundary?(charIndex), onEnd? }
   */
  function play(opts) {
    const o = opts || {};
    stop();
    const token = currentToken;
    if (window.LabSound) window.LabSound.unlock();

    if (muted) {
      if (o.onStart) o.onStart();
      if (o.onEnd) setTimeout(() => { if (token === currentToken) o.onEnd(); }, 250);
      return Promise.resolve();
    }

    setSpeaking(true);
    if (o.onStart) o.onStart();

    const finalSrc = o.src || resolveNarrationSrc(o.text);

    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        stopRaf();
        if (token === currentToken) {
          setSpeaking(false);
          if (o.onEnd) o.onEnd();
        }
        resolve();
      };

      if (finalSrc) {
        const el = getAudioEl();
        el.onended = done;
        el.onerror = () => {
          stopRaf();
          if (token !== currentToken) return done();
          speakFallback(o.text, o.lang || 'zh', token, o, done);
        };
        el.src = finalSrc;
        el.playbackRate = rate;

        const tick = () => {
          if (token !== currentToken) return;
          if (o.onProgress && el.duration && Number.isFinite(el.duration) && !el.paused) {
            o.onProgress(el.currentTime, el.duration);
          }
          if (!el.paused && !el.ended) {
            rafId = requestAnimationFrame(tick);
          }
        };

        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (token === currentToken) {
              el.playbackRate = rate;
              if (o.onProgress) rafId = requestAnimationFrame(tick);
            }
          }).catch(() => {
            stopRaf();
            if (token !== currentToken) return done();
            speakFallback(o.text, o.lang || 'zh', token, o, done);
          });
        } else if (o.onProgress) {
          rafId = requestAnimationFrame(tick);
        }
      } else {
        speakFallback(o.text, o.lang || 'zh', token, o, done);
      }
    });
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
    stop,
    isSpeaking: () => speaking,
    whenIdle,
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
