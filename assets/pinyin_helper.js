/**
 * 全站中文「点击小喇叭朗读」辅助引擎
 * 不改动任何页面文字排版，仅在关键中文标题、卡片、提示条与 3D 镭射闪卡旁挂载迷你玻璃喇叭按钮，
 * 让不识字的小朋友可以独立点击听读，听懂后再操作。
 */
(function () {
  const SKIP_SELECTOR = '.zh-speak-btn, .blind-mode, [data-no-speak="1"]';

  const SPEAK_TARGETS = [
    '.topbar-title',
    '.hero-title',
    '.hero-desc',
    '.pick-title',
    '.sheet-card-title',
    '.lab-name',
    '.lab-desc',
    '.group-title',
    '.section-title',
    '.tip-strip',
    '.narrator-bar',
    '.gr-title',
    '.gr-tip-box',
    '.gr-drag-hint',
    '.modal-card h2',
    '.modal-card p',
  ].join(', ');

  let activeSpeakBtn = null;
  let rafPending = false;
  let observer = null;

  function hasChinese(str) {
    return /[\u4e00-\u9fff]/.test(str || '');
  }

  function extractCleanChineseText(el) {
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone.querySelectorAll('rt, rp, .zh-speak-btn, button, svg, .tab-count').forEach((n) => n.remove());
    return (clone.textContent || '')
      .replace(/[→←✓✕★☆]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function createSpeakBtn(targetEl) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'zh-speak-btn';
    btn.setAttribute('aria-label', '点击朗读');
    btn.setAttribute('title', '点我读出来');
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fill-opacity="0.18"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.8a9 9 0 0 1 0 12.4"/></svg>`;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const text = extractCleanChineseText(targetEl);
      if (!text) return;
      if (activeSpeakBtn && activeSpeakBtn !== btn) {
        activeSpeakBtn.classList.remove('speaking');
      }
      activeSpeakBtn = btn;
      btn.classList.add('speaking');
      if (window.LabSound) window.LabSound.unlock();
      if (window.LabTTS && typeof window.LabTTS.play === 'function') {
        window.LabTTS.play({
          text,
          lang: hasChinese(text) ? 'zh' : 'en',
          onEnd: () => {
            btn.classList.remove('speaking');
            if (activeSpeakBtn === btn) activeSpeakBtn = null;
          },
        });
      } else {
        setTimeout(() => btn.classList.remove('speaking'), 800);
      }
    });
    return btn;
  }

  function hasManifestEntry(text) {
    const map = window.LAB_NARRATION_MAP;
    if (!map || !text) return false;
    if (map[text]) return true;
    const stripped = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, '').replace(/\s+/g, ' ').trim();
    return Boolean(map[stripped]);
  }

  function attachSpeakerButtons(root) {
    if (!root || !root.querySelectorAll) return;
    const nodes = root.matches && root.matches(SPEAK_TARGETS)
      ? [root]
      : Array.from(root.querySelectorAll(SPEAK_TARGETS));

    for (const el of nodes) {
      if (el.querySelector(':scope > .zh-speak-btn')) continue;
      if (el.closest(SKIP_SELECTOR)) continue;
      const text = extractCleanChineseText(el);
      if (!text) continue;
      if (!hasChinese(text) && !hasManifestEntry(text)) continue;
      el.dataset.zhSpeakBound = '1';
      el.appendChild(createSpeakBtn(el));
    }
  }

  function runFullPass() {
    rafPending = false;
    if (!document.body) return;
    if (observer) observer.disconnect();
    try {
      attachSpeakerButtons(document.body);
    } finally {
      startObserver();
    }
  }

  function schedulePass() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(runFullPass);
  }

  function startObserver() {
    if (!document.body || typeof MutationObserver === 'undefined') return;
    if (!observer) {
      observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (m.addedNodes && m.addedNodes.length) {
            schedulePass();
            return;
          }
        }
      });
    }
    observer.observe(document.body, { childList: true, subtree: true });
  }

  window.LabPinyin = {
    refresh: schedulePass,
    speak: (text) => {
      if (!text || !window.LabTTS) return;
      window.LabTTS.play({ text, lang: 'zh' });
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runFullPass);
  } else {
    runFullPass();
  }
})();
