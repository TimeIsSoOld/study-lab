/**
 * 星光思维实验室 · 全站轻量共享工具模块 (game_common.js)
 * 零依赖，暴露 window.LabCommon 与 window.LAB_ASSET_VER
 */
(function () {
  'use strict';

  const ASSET_VER = '20261230d';
  if (typeof window !== 'undefined') window.LAB_ASSET_VER = ASSET_VER;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeGetStorage(key, fallback) {
    const def = fallback === undefined ? null : fallback;
    try {
      const val = window.localStorage.getItem(key);
      return val === null ? def : val;
    } catch (_) {
      return def;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function isAppleTouchOrMobile() {
    try {
      const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
      const touchPts = (typeof navigator !== 'undefined' && navigator.maxTouchPoints) || 0;
      const isIPadOS = /Macintosh/i.test(ua) && touchPts > 1;
      const isMobileUA = /iPad|iPhone|iPod|Android|Mobile/i.test(ua);
      const isCoarse = !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(any-pointer: coarse)').matches);
      return isIPadOS || isMobileUA || isCoarse;
    } catch (_) {
      return false;
    }
  }

  function resolveEl(ref) {
    if (!ref) return null;
    return typeof ref === 'string' ? document.querySelector(ref) : ref;
  }

  function syncAudioToolbar(opts) {
    const o = opts || {};
    const muteBtn = resolveEl(o.muteBtn);
    const rateSelect = resolveEl(o.rateSelect);

    if (rateSelect && window.LabTTS && typeof window.LabTTS.bindRateControl === 'function' && !rateSelect.dataset.labRateBound) {
      rateSelect.dataset.labRateBound = '1';
      window.LabTTS.bindRateControl(rateSelect);
    }

    function syncMute() {
      let isMuted = false;
      if (window.LabTTS && typeof window.LabTTS.isMuted === 'function') {
        isMuted = !!window.LabTTS.isMuted();
        if (window.LabSound && typeof window.LabSound.setMuted === 'function') window.LabSound.setMuted(isMuted);
      } else if (window.LabSound && typeof window.LabSound.isMuted === 'function') {
        isMuted = !!window.LabSound.isMuted();
      }
      if (muteBtn) {
        muteBtn.textContent = isMuted ? '🔇' : '🔊';
        muteBtn.classList.toggle('active', isMuted);
        muteBtn.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
        muteBtn.setAttribute('aria-label', isMuted ? '开启声音' : '静音');
      }
      return isMuted;
    }

    syncMute();

    if (muteBtn && !muteBtn.dataset.labMuteBound) {
      muteBtn.dataset.labMuteBound = '1';
      muteBtn.addEventListener('click', function () {
        let nextMuted = false;
        if (window.LabTTS && typeof window.LabTTS.toggleMute === 'function') {
          nextMuted = !!window.LabTTS.toggleMute();
          if (window.LabSound && typeof window.LabSound.setMuted === 'function') window.LabSound.setMuted(nextMuted);
        } else if (window.LabSound && typeof window.LabSound.toggleMute === 'function') {
          nextMuted = !!window.LabSound.toggleMute();
        }
        syncMute();
        if (typeof o.onChange === 'function') {
          try { o.onChange(nextMuted); } catch (_) {}
        }
      });
      if (typeof window !== 'undefined') window.addEventListener('lab-audio-mute-change', syncMute);
    }

    return { syncMute };
  }

  window.LabCommon = {
    ASSET_VER,
    escapeHtml,
    safeGetStorage,
    safeSetStorage,
    isAppleTouchOrMobile,
    syncAudioToolbar,
  };
})();
