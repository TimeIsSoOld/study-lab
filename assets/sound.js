/**
 * 轻量 Web Audio API 柔和交互音效（零外部音频文件依赖，支持 iOS Safari 首次触控解锁与全局静音）
 */
(function () {
  let ctx = null;
  let muted = localStorage.getItem('lab_sfx_muted') === '1';

  function ensureCtx() {
    if (muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    ensureCtx();
  }

  function tone(freq, startOffset, duration, type, gainPeak) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + (startOffset || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak || 0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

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
    win: () => {
      tone(523.25, 0, 0.13, 'triangle', 0.15);
      tone(659.25, 0.11, 0.13, 'triangle', 0.15);
      tone(783.99, 0.22, 0.15, 'triangle', 0.15);
      tone(1046.5, 0.34, 0.28, 'triangle', 0.16);
    },
    bounce: () => {
      tone(280, 0, 0.12, 'sine', 0.12);
      tone(220, 0.08, 0.14, 'sine', 0.1);
    },
    magic: () => {
      tone(587.33, 0, 0.1, 'sine', 0.1);
      tone(880, 0.07, 0.12, 'sine', 0.12);
      tone(1174.66, 0.15, 0.22, 'triangle', 0.12);
    },
  };

  window.addEventListener('pointerdown', unlock, { once: true, passive: true });
})();
