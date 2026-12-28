/**
 * 轻量 Web Audio API 柔和交互音效 + 暗房聚光 3D 实体镭射卡包拆包系统
 * 1:1 还原抖音视频 7713625999736409344：
 * 暗房聚光灯 → 摇包验包 → 沿锯齿封口撕开 + 宽波浪彩虹瀑布 → 深蓝星轨悬念卡背(带稀有度光晕与彩纸) → 点击3D翻面纯白厚边锐利闪卡
 */
(function () {
  let ctx = null;
  let muted = localStorage.getItem('lab_sfx_muted') === '1';

  function ensureCtx() {
    if (muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function unlock() { ensureCtx(); }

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

  // 宽波浪多色彩虹瀑布 SVG（1:1 还原视频 00:05 从封口喷出的波浪彩虹）
  const RAINBOW_WAVE_SVG = `
    <svg class="gr-rainbow-wave" viewBox="0 0 680 460" fill="none" aria-hidden="true">
      <defs>
        <filter id="rwGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <g filter="url(#rwGlow)" stroke-linecap="round">
        <path d="M292 458 C272 370 210 310 175 230 C140 150 96 86 58 0" stroke="#F472B6" stroke-width="26"/>
        <path d="M306 458 C288 368 232 308 202 228 C172 148 134 84 102 0" stroke="#FB923C" stroke-width="26"/>
        <path d="M320 458 C306 366 258 306 234 226 C210 146 178 82 152 0" stroke="#FACC15" stroke-width="26"/>
        <path d="M334 458 C326 364 294 304 282 224 C270 144 252 80 242 0" stroke="#4ADE80" stroke-width="26"/>
        <path d="M348 458 C354 364 386 304 398 224 C410 144 428 80 438 0" stroke="#38BDF8" stroke-width="26"/>
        <path d="M362 458 C374 366 422 306 446 226 C470 146 502 82 528 0" stroke="#818CF8" stroke-width="26"/>
        <path d="M376 458 C392 368 448 308 478 228 C508 148 546 84 578 0" stroke="#C084FC" stroke-width="26"/>
        <path d="M390 458 C408 370 470 310 505 230 C540 150 584 86 622 0" stroke="#F472B6" stroke-width="24"/>
      </g>
    </svg>
  `;

  // 深蓝星轨卡背中心星盘线框 SVG（1:1 还原视频 00:07）
  const ORB_COMPASS_SVG = `
    <svg style="position:absolute;inset:0;width:100%;height:100%;" viewBox="0 0 180 180" fill="none" aria-hidden="true">
      <ellipse cx="90" cy="90" rx="74" ry="30" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
      <ellipse cx="90" cy="90" rx="74" ry="30" transform="rotate(60 90 90)" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
      <ellipse cx="90" cy="90" rx="74" ry="30" transform="rotate(120 90 90)" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
      <circle cx="90" cy="90" r="56" stroke="rgba(255,255,255,0.12)" stroke-dasharray="3 4" stroke-width="1"/>
      <path d="M90 10 L96 84 L170 90 L96 96 L90 170 L84 96 L10 90 L84 84 Z" stroke="rgba(255,255,255,0.32)" stroke-width="1" fill="rgba(255,255,255,0.04)"/>
    </svg>
  `;

  const GlassReward = (function () {
    let overlay = null;
    let stepPill = null;
    let scene = null;
    let captionEl = null;
    let dockEl = null;
    let flipper = null;
    let isRevealed = false;
    let lastShowAt = 0;
    let dragging = false;
    let idleRaf = null;
    let currentOnClose = null;

    function albumHref() {
      return /\/games\//.test(location.pathname) ? '../cards.html' : 'cards.html';
    }

    function rarityTheme(rarity) {
      if (rarity === 'SSR') {
        return {
          label: 'SECRET RARE',
          variant: '棱镜星尘',
          sense: '【金光 SSR 气息】',
          border: 'rgba(250, 204, 21, 0.95)',
          glow: 'rgba(250, 204, 21, 0.58)',
        };
      }
      if (rarity === 'SR') {
        return {
          label: 'ULTRA RARE',
          variant: '逆闪星辉',
          sense: '【幻彩紫光】',
          border: 'rgba(192, 132, 252, 0.92)',
          glow: 'rgba(192, 132, 252, 0.54)',
        };
      }
      return {
        label: 'HOLO RARE',
        variant: '全息闪卡',
        sense: '【全息虹彩】',
        border: 'rgba(56, 189, 248, 0.9)',
        glow: 'rgba(56, 189, 248, 0.50)',
      };
    }

    function stopIdle() {
      if (idleRaf !== null) {
        cancelAnimationFrame(idleRaf);
        idleRaf = null;
      }
    }

    function setTilt(nx, ny, scale) {
      if (!flipper || !isRevealed) return;
      const cx = Math.max(-1, Math.min(1, nx));
      const cy = Math.max(-1, Math.min(1, ny));
      const ry = cx * 22;
      const rx = -cy * 16;
      const bgx = 50 + cx * 55;
      const bgy = 50 + cy * 55;
      const hue = Math.round(cx * 72 + cy * 36);
      const shx = Math.round(-cx * 16);
      const shy = Math.round(-cy * 10);
      const mag = Math.hypot(cx, cy);
      const holoOp = mag < 0.04 ? 0 : Math.min(0.82, mag * 0.9);
      const glareOp = mag < 0.04 ? 0 : Math.min(0.86, mag * 0.95);

      flipper.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      flipper.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      flipper.style.setProperty('--sc', String(scale || 1));
      flipper.style.setProperty('--bgx', `${bgx.toFixed(1)}%`);
      flipper.style.setProperty('--bgy', `${bgy.toFixed(1)}%`);
      flipper.style.setProperty('--hue', `${hue}deg`);
      flipper.style.setProperty('--shx', `${shx}px`);
      flipper.style.setProperty('--shy', `${shy}px`);
      flipper.style.setProperty('--holo-op', holoOp.toFixed(2));
      flipper.style.setProperty('--glare-op', glareOp.toFixed(2));
    }

    function playIntroTilt() {
      stopIdle();
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setTilt(0, 0, 1);
        return;
      }
      const start = performance.now();
      const duration = 2800;
      function tick(now) {
        if (dragging || !isRevealed || !overlay || !overlay.classList.contains('open')) {
          idleRaf = null;
          return;
        }
        const t = Math.min(1, (now - start) / duration);
        const damp = 1 - t * 0.88;
        const nx = Math.sin(t * Math.PI * 2.0) * 0.64 * damp;
        const ny = Math.sin(t * Math.PI * 1.4) * 0.24 * damp;
        setTilt(nx, ny, 1);
        if (t < 1) idleRaf = requestAnimationFrame(tick);
        else {
          setTilt(0, 0, 1);
          idleRaf = null;
        }
      }
      idleRaf = requestAnimationFrame(tick);
    }

    function spawnConfetti() {
      const layer = document.createElement('div');
      layer.className = 'gr-confetti-layer';
      const colors = ['#F472B6', '#FACC15', '#38BDF8', '#4ADE80', '#C084FC', '#FB923C', '#FFFFFF'];
      let html = '';
      for (let i = 0; i < 28; i++) {
        const angle = (Math.random() * 360) * (Math.PI / 180);
        const dist = 110 + Math.random() * 220;
        const tx = Math.round(Math.cos(angle) * dist);
        const ty = Math.round(Math.sin(angle) * dist + 70);
        const w = 7 + Math.round(Math.random() * 7);
        const h = 5 + Math.round(Math.random() * 5);
        const rot = Math.round(140 + Math.random() * 360);
        const dur = (1.1 + Math.random() * 0.65).toFixed(2);
        const delay = (Math.random() * 0.14).toFixed(2);
        const col = colors[i % colors.length];
        html += `<span class="gr-conf" style="--tx:${tx}px;--ty:${ty}px;--cw:${w}px;--ch:${h}px;--cr:${rot}deg;--cd:${dur}s;--cdelay:${delay}s;--cc:${col};"></span>`;
      }
      layer.innerHTML = html;
      document.body.appendChild(layer);
      setTimeout(() => layer.remove(), 1900);
    }

    function updateFromClientXY(clientX, clientY, scale) {
      if (!scene || !flipper || !isRevealed) return;
      const rect = scene.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
      setTilt(nx, ny, scale);
    }

    function ensureDom() {
      if (overlay) return;
      overlay = document.createElement('div');
      overlay.className = 'gr-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', '暗房聚光 3D 镭射卡包');
      overlay.innerHTML = `
        <div class="gr-studio-head">
          <span class="gr-step-pill" id="grStepPill">先摇一摇，看看封口透出什么光</span>
          <div class="gr-studio-brand">
            <strong>云书卡包<em>.</em></strong>
            <span>HOLOGRAPHIC / COLLECTION</span>
          </div>
          <button class="gr-studio-close" id="grCloseTop" type="button" aria-label="关闭">✕</button>
        </div>
        <div class="gr-scene" id="grScene"></div>
        <div class="gr-studio-footer">
          <div class="gr-caption-line" id="grCaption"></div>
          <div class="gr-hud-dock" id="grDock"></div>
        </div>
      `;
      document.body.appendChild(overlay);

      stepPill = overlay.querySelector('#grStepPill');
      scene = overlay.querySelector('#grScene');
      captionEl = overlay.querySelector('#grCaption');
      dockEl = overlay.querySelector('#grDock');

      overlay.querySelector('#grCloseTop').addEventListener('click', close);
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) close();
      });

      scene.addEventListener('pointerdown', (e) => {
        if (!flipper || !isRevealed || e.target.closest('button')) return;
        stopIdle();
        dragging = true;
        flipper.classList.add('dragging');
        try { scene.setPointerCapture(e.pointerId); } catch (_) {}
        updateFromClientXY(e.clientX, e.clientY, 1.03);
      });

      scene.addEventListener('pointermove', (e) => {
        if (!flipper || !isRevealed) return;
        if (dragging) {
          updateFromClientXY(e.clientX, e.clientY, 1.03);
        } else if (e.pointerType === 'mouse') {
          stopIdle();
          flipper.classList.add('dragging');
          updateFromClientXY(e.clientX, e.clientY, 1.02);
        }
      });

      function resetCard() {
        dragging = false;
        if (flipper) flipper.classList.remove('dragging');
        setTilt(0, 0, 1);
      }
      scene.addEventListener('pointerup', resetCard);
      scene.addEventListener('pointercancel', resetCard);
      scene.addEventListener('pointerleave', () => {
        if (!dragging) resetCard();
      });

      window.addEventListener('keydown', (e) => {
        if (!overlay || !overlay.classList.contains('open')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          close();
        }
      });
    }

    function renderMysteryAndReveal(drawResult, startFlippedOpen) {
      const { card: item, pack, count, isNew, inspectOnly } = drawResult;
      const rt = rarityTheme(item.rarity);
      const imgUrl = window.LabCards.resolveImg(item.img);
      const stats = window.LabCards.getStats();
      const onAlbumPage = /cards\.html/.test(location.pathname);

      isRevealed = !!startFlippedOpen;

      scene.innerHTML = `
        <div class="gr-card-flipper ${startFlippedOpen ? '' : 'drop-in'}" id="grFlipper" style="--flip-y:${startFlippedOpen ? '0deg' : '180deg'};--aura-border:${rt.border};--aura-glow:${rt.glow};">
          <article class="gr-face gr-face-back" id="grBackFace">
            <div class="gr-back-frame"></div>
            <div class="gr-back-top">ARCHIVE · S01</div>
            <div class="gr-back-orb-wrap">
              ${ORB_COMPASS_SVG}
              <div class="gr-back-orb"></div>
            </div>
            <div class="gr-back-bot">YUNSHU COLLECTION</div>
          </article>

          <article class="gr-face gr-face-front" data-no-speak="1">
            <div class="gr-art-window">
              <img class="gr-full-art" src="${imgUrl}" alt="${item.name}" />
              ${inspectOnly
                ? `<span class="gr-dup-corner">已收藏 ×${count || 1}</span>`
                : (isNew ? `<span class="gr-new-corner">NEW</span>` : `<span class="gr-dup-corner">×${count}</span>`)}
              <span class="gr-variant-corner">${rt.variant}</span>
              <div class="gr-foil-clip">
                <div class="gr-holo-rainbow"></div>
                <div class="gr-holo-glare"></div>
              </div>
            </div>
            <div class="gr-card-meta">
              <div class="gr-meta-main">
                <h3 class="gr-meta-name">${item.name}</h3>
                <span class="gr-theme-tag">${pack.name}</span>
              </div>
              <p class="gr-meta-desc">${item.title} · ${item.line}</p>
              <div class="gr-meta-foot">
                <span>NO. ${String(item.num).padStart(3, '0')}/${String(pack.cards.length).padStart(3, '0')}</span>
                <span>••• ${rt.label}</span>
              </div>
            </div>
          </article>
        </div>
      `;

      flipper = scene.querySelector('#grFlipper');
      const backFace = scene.querySelector('#grBackFace');

      function doFlipReveal() {
        if (isRevealed) return;
        isRevealed = true;
        flipper.classList.remove('drop-in');
        flipper.style.setProperty('--flip-y', '0deg');
        window.LabSound.magic();
        spawnConfetti();
        updateRevealedHUD();
        setTimeout(playIntroTilt, 860);
      }

      function updateRevealedHUD() {
        stepPill.textContent = '转动卡片，看看镭射反光';
        captionEl.innerHTML = `<span class="gr-quote-bar gr-tip-box">${item.name}：${item.line}</span>`;
        dockEl.innerHTML = `
          ${!onAlbumPage ? `<a class="gr-hud-btn" href="${albumHref()}">典藏册 ${stats.uniqueCount}/${stats.totalCards}</a>` : ''}
          <button class="gr-hud-btn primary" id="grDoneBtn" type="button">${inspectOnly ? '返回展示台' : '收入典藏册 · 继续'}</button>
        `;
        dockEl.querySelector('#grDoneBtn').addEventListener('click', close);
      }

      if (startFlippedOpen) {
        updateRevealedHUD();
        setTimeout(playIntroTilt, 260);
      } else {
        stepPill.textContent = '点卡片翻开看看是谁';
        captionEl.textContent = `— 稀有度光晕：${rt.label} · 点击卡背揭晓 —`;
        dockEl.innerHTML = `
          <span class="gr-hud-btn" style="cursor:default;">典藏册 ${stats.uniqueCount}/${stats.totalCards}</span>
          <button class="gr-hud-btn primary" id="grFlipNowBtn" type="button">✨ 翻开闪卡</button>
        `;
        backFace.addEventListener('click', doFlipReveal);
        dockEl.querySelector('#grFlipNowBtn').addEventListener('click', doFlipReveal);
      }
    }

    function renderBoosterPack(drawResult) {
      flipper = null;
      isRevealed = false;
      const { card: item, pack } = drawResult;
      const rt = rarityTheme(item.rarity);
      const stats = window.LabCards.getStats();
      const coverImg = window.LabCards.resolveImg(pack.cards[0].img);
      const onAlbumPage = /cards\.html/.test(location.pathname);

      stepPill.textContent = '先摇一摇，或沿着封口把它撕开';
      captionEl.textContent = `— 沿着顶部虚线向右滑开封口 · 内含 1 张${pack.name}闪卡 —`;

      scene.innerHTML = `
        <div class="gr-pack-wrap" id="grPackWrap">
          ${RAINBOW_WAVE_SVG}
          <div class="gr-pack" id="grPack" style="--pack-grad:${pack.foilGrad};">
            <div class="gr-pack-flap">
              <span class="gr-flap-hint">◀ 撕开一点小快乐 →</span>
              <div class="gr-pack-tear-bar" id="grTearBar"></div>
            </div>
            <div class="gr-pack-pouch">
              <img class="gr-pack-cover" src="${coverImg}" alt="${pack.name}" />
              <div class="gr-pack-foil-sheen"></div>
              <div class="gr-pack-inner-border"></div>
              <div class="gr-pack-frame">
                <div>
                  <div class="gr-pack-title">${pack.name}</div>
                  <span class="gr-pack-sub-pill">${pack.subtitle} · 典藏</span>
                </div>
                <div class="gr-pack-foot-meta">
                  <span>YUNSHU // HOLO</span>
                  <span>1 张快乐卡片</span>
                </div>
              </div>
            </div>
            <div class="gr-pack-bottom"></div>
          </div>
        </div>
      `;

      dockEl.innerHTML = `
        ${!onAlbumPage ? `<a class="gr-hud-btn" href="${albumHref()}">典藏册 ${stats.uniqueCount}/${stats.totalCards}</a>` : `<span class="gr-hud-btn" style="cursor:default;">典藏册 ${stats.uniqueCount}/${stats.totalCards}</span>`}
        <button class="gr-hud-btn" id="grShakeBtn" type="button">摇包验包</button>
        <button class="gr-hud-btn primary" id="grTearBtn" type="button">✂️ 撕开卡包</button>
      `;

      const packWrap = scene.querySelector('#grPackWrap');
      const packEl = scene.querySelector('#grPack');
      let opened = false;
      let startX = 0;
      let tearingDrag = false;

      // 摇包验包（还原视频 00:01-00:02 封口透光感应！）
      dockEl.querySelector('#grShakeBtn').addEventListener('click', () => {
        if (opened) return;
        packEl.classList.remove('shaking');
        void packEl.offsetWidth;
        packEl.classList.add('shaking');
        window.LabSound.chime();
        captionEl.textContent = `— 验包感应：封口透出${rt.sense} · 拖动顶部撕开 —`;
      });

      // 慢节奏拆包流程（对齐视频 00:05 → 00:07：撕口卷飞 + 宽波浪彩虹喷出 → 卡包下落 + 彩纸 + 深蓝星轨悬念卡背登场）
      function triggerTear() {
        if (opened) return;
        opened = true;
        stepPill.textContent = '沿着封口，把它撕开';
        captionEl.textContent = '— 封口撕开，全息虹彩涌出！ —';
        dockEl.innerHTML = `<span class="gr-hud-btn" style="cursor:default;opacity:0.75;">正在拆包...</span>`;
        packEl.style.setProperty('--tear-pct', '100%');
        packWrap.classList.add('phase-tear');
        window.LabSound.magic();

        // 0.85s：卡包优雅向下退场 + 彩纸爆开
        setTimeout(() => {
          packWrap.classList.add('phase-drop');
          spawnConfetti();
        }, 850);

        // 1.38s：悬念星轨卡背登场（由孩子亲自点开翻面！）
        setTimeout(() => {
          renderMysteryAndReveal(drawResult, false);
          window.dispatchEvent(new CustomEvent('lab-card-collected', { detail: drawResult }));
        }, 1380);
      }

      dockEl.querySelector('#grTearBtn').addEventListener('click', triggerTear);

      packWrap.addEventListener('pointerdown', (e) => {
        if (opened) return;
        tearingDrag = true;
        startX = e.clientX;
        try { packWrap.setPointerCapture(e.pointerId); } catch (_) {}
      });

      packWrap.addEventListener('pointermove', (e) => {
        if (opened) return;
        if (tearingDrag) {
          const dx = Math.max(0, e.clientX - startX);
          const pct = Math.min(100, Math.round((dx / 130) * 100));
          packEl.style.setProperty('--tear-pct', `${pct}%`);
          if (pct >= 70) {
            tearingDrag = false;
            triggerTear();
          }
        } else if (e.pointerType === 'mouse') {
          const rect = packWrap.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          packEl.style.setProperty('--pry', `${(nx * 14).toFixed(1)}deg`);
          packEl.style.setProperty('--prx', `${(-ny * 10).toFixed(1)}deg`);
        }
      });

      packWrap.addEventListener('pointerleave', () => {
        if (!tearingDrag && !opened) {
          packEl.style.setProperty('--pry', '0deg');
          packEl.style.setProperty('--prx', '0deg');
        }
      });

      packWrap.addEventListener('pointerup', (e) => {
        if (!tearingDrag || opened) return;
        tearingDrag = false;
        const dx = Math.abs(e.clientX - startX);
        if (dx < 16) triggerTear();
        else packEl.style.setProperty('--tear-pct', '0%');
      });
    }

    function close() {
      stopIdle();
      if (!overlay) return;
      overlay.classList.remove('open');
      const cb = currentOnClose;
      currentOnClose = null;
      if (typeof cb === 'function') cb();
    }

    function show(custom) {
      const now = Date.now();
      if (!custom?.force && now - lastShowAt < 650) return;
      if (!custom?.force && document.querySelector('.modal-backdrop.open')) return;
      lastShowAt = now;
      currentOnClose = custom?.onClose || null;

      ensureDom();
      if (window.LabCards && typeof window.LabCards.drawOne === 'function') {
        const result = window.LabCards.drawOne(custom?.packId);
        renderBoosterPack(result);
      }
      overlay.classList.add('open');
    }

    function inspectCard({ card: item, pack, count }) {
      ensureDom();
      currentOnClose = null;
      renderMysteryAndReveal({ card: item, pack, count, isNew: false, inspectOnly: true }, true);
      overlay.classList.add('open');
    }

    return { show, close, inspectCard };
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
    win: (opts) => {
      tone(523.25, 0, 0.13, 'triangle', 0.15);
      tone(659.25, 0.11, 0.13, 'triangle', 0.15);
      tone(783.99, 0.22, 0.15, 'triangle', 0.15);
      tone(1046.5, 0.34, 0.28, 'triangle', 0.16);
      if (!opts || opts.showCard !== false) {
        setTimeout(() => GlassReward.show(opts), 220);
      }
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
