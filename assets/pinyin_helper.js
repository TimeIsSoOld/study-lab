/**
 * 全站中文「点击小喇叭朗读」辅助引擎（针对老款 iPad 轻量优化：增量监听、不反复扫描整页 DOM）
 */
(function () {
  const SKIP_SELECTOR = '.zh-speak-btn, .blind-mode, [data-no-speak="1"], .gr-confetti-layer';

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
    '.wp-card',
    '.gr-title',
    '.gr-tip-box',
    '.gr-drag-hint',
    '.modal-card h2',
    '.modal-card p',
  ].join(', ');

  const IGNORE_IN_TEXT = 'rt, rp, .zh-speak-btn, .wp-listen-btn, .speak-ignore, [data-speak-ignore="1"], button, svg, .tab-count, .badge-corner';

  let activeSpeakBtn = null;
  let pendingRoots = new Set();
  let rafId = null;
  let observer = null;

  function hasChinese(str) {
    return /[\u4e00-\u9fff]/.test(str || '');
  }

  function extractCleanChineseText(el) {
    if (!el) return '';
    if (el.dataset && el.dataset.speakText) {
      return el.dataset.speakText.replace(/\s+/g, ' ').trim();
    }
    // 快速轻量提取文本（避免 cloneNode 触发老款 iPad 大量重排/垃圾回收，剔除内嵌喇叭按钮及角标按钮文本）
    let out = '';
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest(IGNORE_IN_TEXT)) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    while (walker.nextNode()) {
      out += walker.currentNode.nodeValue || '';
    }
    return out
      .replace(/[→←✓✕★☆]/g, '')
      .replace(/(点击朗读|点我读出来)\s*$/g, '')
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
    if (!text) return false;
    if (window.LabTTS && typeof window.LabTTS.resolveNarrationSrc === 'function') {
      return Boolean(window.LabTTS.resolveNarrationSrc(text));
    }
    const map = window.LAB_NARRATION_MAP;
    if (!map) return false;
    if (map[text]) return true;
    const stripped = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, '').replace(/\s+/g, ' ').trim();
    return Boolean(map[stripped]);
  }

  function bindTarget(el) {
    if (!el || el.dataset.zhSpeakBound === '1') return;
    // 若卡片自身已提供醒目专属朗读按钮（如 .wp-listen-btn），标记已绑定避免重复追加小图标
    if (el.querySelector(':scope > .zh-speak-btn, .wp-listen-btn, .speak-prompt-btn')) {
      el.dataset.zhSpeakBound = '1';
      return;
    }
    if (el.closest(SKIP_SELECTOR)) return;
    const text = extractCleanChineseText(el);
    if (!text) return;
    if (!hasChinese(text) && !hasManifestEntry(text)) return;
    el.dataset.zhSpeakBound = '1';
    el.appendChild(createSpeakBtn(el));
  }

  function attachSpeakerButtons(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches && root.matches(SKIP_SELECTOR)) return;
    if (root.matches && root.matches(SPEAK_TARGETS)) {
      bindTarget(root);
    }
    const nodes = root.querySelectorAll ? root.querySelectorAll(SPEAK_TARGETS) : [];
    for (let i = 0; i < nodes.length; i++) {
      bindTarget(nodes[i]);
    }
  }

  function flushPending() {
    rafId = null;
    if (!document.body || !pendingRoots.size) return;
    const roots = Array.from(pendingRoots);
    pendingRoots.clear();
    if (observer) observer.disconnect();
    try {
      for (const r of roots) {
        if (document.body.contains(r)) attachSpeakerButtons(r);
      }
    } finally {
      startObserver();
    }
  }

  function scheduleRoot(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.classList && (root.classList.contains('gr-confetti-layer') || root.classList.contains('zh-speak-btn'))) return;
    pendingRoots.add(root);
    if (rafId === null) {
      rafId = requestAnimationFrame(flushPending);
    }
  }

  function startObserver() {
    if (!document.body || typeof MutationObserver === 'undefined') return;
    if (!observer) {
      observer = new MutationObserver((mutations) => {
        for (let i = 0; i < mutations.length; i++) {
          const added = mutations[i].addedNodes;
          for (let j = 0; j < added.length; j++) {
            const n = added[j];
            if (n && n.nodeType === 1) scheduleRoot(n);
          }
        }
      });
    }
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function runInitialPass() {
    if (!document.body) return;
    attachSpeakerButtons(document.body);
    startObserver();
  }

  window.LabPinyin = {
    refresh: () => scheduleRoot(document.body),
    extractText: extractCleanChineseText,
    speak: (text) => {
      if (!text || !window.LabTTS) return;
      window.LabTTS.play({ text, lang: 'zh' });
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runInitialPass);
  } else {
    runInitialPass();
  }
})();
