/**
 * 轻量 Web Audio API 柔和交互音效 + 暗房聚光 3D 实体镭射卡包拆包系统
 * - 几率触发：答对题目约 10 次触发 1~2 次（最少间隔 3 题防刷屏，第 9 题保底触发一次），点「试拆一包」100% 触发
 * - 绝不抢话：答对题目后自动等待当前语音朗读与业务动画结束再优雅弹出拆包
 * - 零底图透出：全不透明哑光金属铝箔封袋 + 徽章暗纹，绝不剧透卡面
 * - 缓慢拆包仪式感：蓄力膨胀 + 激光沿虚线缓慢划开 + 锯齿封口卷飞 + 袋身微震回弹 + 宽波浪彩虹涌出 + 悬念卡背缓缓升起
 * - 零正面闪烁 + 整张卡背可点击翻面（iPad Safari 3D 渲染与触控深度兼容）
 */
(function () {
  let ctx = null;
  let muted = localStorage.getItem('lab_sfx_muted') === '1';

  const DROP_COUNTER_KEY = 'lab_win_since_pack_v1';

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

  // 撕开铝箔的清脆渐进音效
  function playTearSound() {
    tone(320, 0.0, 0.14, 'triangle', 0.08);
    tone(440, 0.14, 0.14, 'triangle', 0.10);
    tone(587.33, 0.28, 0.16, 'sine', 0.11);
    tone(783.99, 0.44, 0.20, 'sine', 0.12);
    tone(1046.5, 0.62, 0.28, 'triangle', 0.14);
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

  // 宽波浪多色彩虹瀑布 SVG（无高耗能 SVG feGaussianBlur，适配老款 iPad 满帧流畅）
  const RAINBOW_WAVE_SVG = `
    <svg class="gr-rainbow-wave" viewBox="0 0 680 460" fill="none" aria-hidden="true">
      <g stroke-linecap="round">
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

  // 全不透明金属铝箔封袋中央徽章暗纹 SVG（绝不透出卡面立绘）
  const FOIL_CREST_SVG = `
    <svg class="gr-pack-crest" viewBox="0 0 180 180" fill="none" aria-hidden="true">
      <circle cx="90" cy="90" r="68" stroke="rgba(255,255,255,0.22)" stroke-width="1.4" stroke-dasharray="4 5"/>
      <circle cx="90" cy="90" r="46" stroke="rgba(255,255,255,0.34)" stroke-width="1.6"/>
      <path d="M90 22 L101 79 L158 90 L101 101 L90 158 L79 101 L22 90 L79 79 Z" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.52)" stroke-width="1.4"/>
      <circle cx="90" cy="90" r="14" fill="rgba(255,255,255,0.32)"/>
    </svg>
  `;

  // 深蓝星轨卡背中心星盘线框 SVG
  const ORB_COMPASS_SVG = `
    <svg style="position:absolute;inset:0;width:100%;height:100%;" viewBox="0 0 180 180" fill="none" aria-hidden="true">
      <ellipse cx="90" cy="90" rx="74" ry="30" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
      <ellipse cx="90" cy="90" rx="74" ry="30" transform="rotate(60 90 90)" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
      <ellipse cx="90" cy="90" rx="74" ry="30" transform="rotate(120 90 90)" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
      <circle cx="90" cy="90" r="56" stroke="rgba(255,255,255,0.14)" stroke-dasharray="3 4" stroke-width="1"/>
      <path d="M90 10 L96 84 L170 90 L96 96 L90 170 L84 96 L10 90 L84 84 Z" stroke="rgba(255,255,255,0.34)" stroke-width="1" fill="rgba(255,255,255,0.05)"/>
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
    let resumeTimer = null;
    let currentOnClose = null;
    let lastShowOpts = null;
    let pendingTimers = [];

    function clearPendingTimers() {
      for (const id of pendingTimers) clearTimeout(id);
      pendingTimers = [];
      if (resumeTimer) {
        clearTimeout(resumeTimer);
        resumeTimer = null;
      }
    }

    function later(fn, ms) {
      const id = setTimeout(fn, ms);
      pendingTimers.push(id);
      return id;
    }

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
          glow: 'rgba(250, 204, 21, 0.56)',
        };
      }
      if (rarity === 'SR') {
        return {
          label: 'ULTRA RARE',
          variant: '逆闪星辉',
          sense: '【幻彩紫光】',
          border: 'rgba(192, 132, 252, 0.92)',
          glow: 'rgba(192, 132, 252, 0.52)',
        };
      }
      return {
        label: 'HOLO RARE',
        variant: '全息闪卡',
        sense: '【全息虹彩】',
        border: 'rgba(56, 189, 248, 0.9)',
        glow: 'rgba(56, 189, 248, 0.48)',
      };
    }

    function stopIdle() {
      if (idleRaf !== null) {
        cancelAnimationFrame(idleRaf);
        idleRaf = null;
      }
      if (resumeTimer) {
        clearTimeout(resumeTimer);
        resumeTimer = null;
      }
    }

    function setTilt(nx, ny, scale) {
      if (!flipper || !isRevealed) return;
      const cx = Math.max(-1, Math.min(1, nx));
      const cy = Math.max(-1, Math.min(1, ny));
      const ry = cx * 20;
      const rx = -cy * 15;
      const bgx = 50 + cx * 52;
      const bgy = 50 + cy * 52;
      const hue = Math.round(cx * 64 + cy * 32);
      const shx = Math.round(-cx * 14);
      const shy = Math.round(-cy * 9);
      const mag = Math.hypot(cx, cy);
      const holoOp = mag < 0.04 ? 0 : Math.min(0.78, mag * 0.88);
      const glareOp = mag < 0.04 ? 0 : Math.min(0.82, mag * 0.92);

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

    // 卡片拆开/近赏后持续自然 3D 微动展示（约 30fps 节流，老款 iPad 同样冰凉满帧）
    function startGentleSway() {
      stopIdle();
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setTilt(0, 0, 1);
        return;
      }
      if (!flipper || !isRevealed) return;
      // 微动期间关闭长 transition，直接由 rAF 丝滑驱动
      flipper.style.transition = 'none';
      const t0 = performance.now();
      let lastPaint = 0;
      function tick(now) {
        if (dragging || !isRevealed || !overlay || !overlay.classList.contains('open')) {
          idleRaf = null;
          return;
        }
        if (now - lastPaint >= 32) {
          lastPaint = now;
          const elapsed = now - t0;
          // 柔和渐入（前 600ms 从 0 渐增到完整微动幅度）
          const ramp = Math.min(1, elapsed / 600);
          const nx = Math.sin(elapsed * 0.00125) * 0.52 * ramp;
          const ny = Math.sin(elapsed * 0.00086 + 0.9) * 0.26 * ramp;
          setTilt(nx, ny, 1);
        }
        idleRaf = requestAnimationFrame(tick);
      }
      idleRaf = requestAnimationFrame(tick);
    }

    function scheduleResumeSway(delayMs) {
      if (resumeTimer) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        resumeTimer = null;
        if (!dragging && isRevealed && overlay && overlay.classList.contains('open')) {
          startGentleSway();
        }
      }, delayMs || 1100);
    }

    function spawnConfetti() {
      const layer = document.createElement('div');
      layer.className = 'gr-confetti-layer';
      const colors = ['#F472B6', '#FACC15', '#38BDF8', '#4ADE80', '#C084FC', '#FB923C', '#FFFFFF'];
      let html = '';
      // 18 片轻量化彩纸，兼顾惊喜感与老款 iPad 流畅帧率
      for (let i = 0; i < 18; i++) {
        const angle = (i * 20 + Math.random() * 14) * (Math.PI / 180);
        const dist = 110 + Math.random() * 190;
        const tx = Math.round(Math.cos(angle) * dist);
        const ty = Math.round(Math.sin(angle) * dist + 60);
        const w = 7 + Math.round(Math.random() * 6);
        const h = 5 + Math.round(Math.random() * 4);
        const rot = Math.round(140 + Math.random() * 320);
        const dur = (1.15 + Math.random() * 0.55).toFixed(2);
        const delay = (Math.random() * 0.14).toFixed(2);
        const col = colors[i % colors.length];
        html += `<span class="gr-conf" style="--tx:${tx}px;--ty:${ty}px;--cw:${w}px;--ch:${h}px;--cr:${rot}deg;--cd:${dur}s;--cdelay:${delay}s;--cc:${col};"></span>`;
      }
      layer.innerHTML = html;
      document.body.appendChild(layer);
      setTimeout(() => layer.remove(), 1850);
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
          <span class="gr-step-pill" id="grStepPill">先摇一摇，或沿封口慢慢撕开</span>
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
        if (flipper) {
          flipper.classList.remove('dragging');
          flipper.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)';
        }
        setTilt(0, 0, 1);
        scheduleResumeSway(900);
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
      const { card: item, pack, count, isNew, inspectOnly, isPreview } = drawResult;
      const rt = rarityTheme(item.rarity);
      const bt = window.LabCards.getPackBackTheme
        ? window.LabCards.getPackBackTheme(pack.id)
        : { code: 'ARCHIVE · S01', badge: pack.name, bg: '', accent: pack.accent, svg: ORB_COMPASS_SVG };
      const imgUrl = window.LabCards.resolveImg(item.img);
      const stats = window.LabCards.getStats();
      const onAlbumPage = /cards\.html/.test(location.pathname);

      // 提前在后台预解码立绘，确保翻到正面瞬间 100% 清晰无白屏
      const preImg = new Image();
      preImg.src = imgUrl;

      isRevealed = !!startFlippedOpen;

      const cornerBadge = isPreview
        ? `<span class="gr-preview-corner">试拆体验</span>`
        : inspectOnly
          ? `<span class="gr-dup-corner">已收藏 ×${count || 1}</span>`
          : (isNew ? `<span class="gr-new-corner">NEW</span>` : `<span class="gr-dup-corner">×${count}</span>`);

      const frontFaceHTML = `
        <article class="gr-face gr-face-front" data-no-speak="1">
          <div class="gr-art-window">
            <img class="gr-full-art" src="${imgUrl}" alt="${item.name}" decoding="async" />
            ${cornerBadge}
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
      `;

      // 主题专属特效卡背（7 大主题独立金属底纹 + 矢量徽章 + 扫光特效）
      const backFaceHTML = `
        <article class="gr-face gr-face-back" id="grBackFace" role="button" tabindex="0" aria-label="轻点卡片翻开闪卡" style="background:${bt.bg};">
          <div class="gr-back-sheen"></div>
          <div class="gr-back-frame"></div>
          <div class="gr-back-top">${bt.code}</div>
          <div class="gr-back-orb-wrap">
            ${bt.svg}
          </div>
          <div class="gr-back-tap-pill">✨ 轻点卡片翻开</div>
          <div class="gr-back-bot">${pack.name} · ${bt.badge}</div>
        </article>
      `;

      // 彻底零穿帮方案：未翻开前 DOM 中根本不渲染正面卡片，绝不可能在 iOS/iPadOS Safari 上闪出正面！
      scene.innerHTML = `
        <div class="gr-card-flipper ${startFlippedOpen ? 'is-revealed' : 'is-mystery drop-in'}" id="grFlipper" style="--flip-y:0deg;--aura-border:${rt.border};--aura-glow:${rt.glow};">
          ${startFlippedOpen ? frontFaceHTML : backFaceHTML}
        </div>
      `;

      flipper = scene.querySelector('#grFlipper');
      let flipping = false;

      function updateRevealedHUD() {
        stepPill.textContent = isPreview
          ? '试拆体验 · 不存入典藏册（拖动可自由转动）'
          : '卡片自动微动展示中 · 拖动可自由转动';
        captionEl.innerHTML = `<span class="gr-quote-bar gr-tip-box">${item.name}：${item.line}</span>`;
        if (isPreview) {
          dockEl.innerHTML = `
            <button class="gr-hud-btn" id="grRetryPreviewBtn" type="button">✨ 再试拆一包</button>
            <button class="gr-hud-btn primary" id="grDoneBtn" type="button">关闭（不入册）</button>
          `;
          dockEl.querySelector('#grRetryPreviewBtn').addEventListener('click', () => {
            stopIdle();
            clearPendingTimers();
            const nextRes = window.LabCards.drawOne(lastShowOpts?.packId, { save: false });
            renderBoosterPack(nextRes);
          });
          dockEl.querySelector('#grDoneBtn').addEventListener('click', close);
        } else {
          dockEl.innerHTML = `
            ${!onAlbumPage ? `<a class="gr-hud-btn" href="${albumHref()}">典藏册 ${stats.uniqueCount}/${stats.totalCards}</a>` : ''}
            <button class="gr-hud-btn primary" id="grDoneBtn" type="button">${inspectOnly ? '返回展示台' : '收入典藏册 · 继续'}</button>
          `;
          dockEl.querySelector('#grDoneBtn').addEventListener('click', close);
        }
      }

      // 两段式真 3D 翻面（0° → 90° 侧身隐形切换为正面 → -90° → 0° 优雅弹开）：0% 依赖 Safari backface-visibility
      function doFlipReveal() {
        if (isRevealed || flipping || !flipper) return;
        flipping = true;
        flipper.classList.remove('drop-in');
        flipper.style.transition = 'transform 0.28s cubic-bezier(0.45, 0, 0.85, 0.45)';
        flipper.style.setProperty('--flip-y', '90deg');

        later(() => {
          if (!flipper) return;
          isRevealed = true;
          flipper.classList.remove('is-mystery');
          flipper.classList.add('is-revealed');
          flipper.style.transition = 'none';
          flipper.innerHTML = frontFaceHTML;
          flipper.style.setProperty('--flip-y', '-90deg');
          void flipper.offsetWidth;

          requestAnimationFrame(() => {
            if (!flipper) return;
            flipper.style.transition = 'transform 0.56s cubic-bezier(0.18, 1.08, 0.3, 1)';
            flipper.style.setProperty('--flip-y', '0deg');
            window.LabSound.magic();
            spawnConfetti();
            updateRevealedHUD();
            if (!isPreview) {
              window.dispatchEvent(new CustomEvent('lab-card-collected', { detail: drawResult }));
            }
            later(startGentleSway, 620);
          });
        }, 280);
      }

      if (startFlippedOpen) {
        updateRevealedHUD();
        later(startGentleSway, 260);
      } else {
        stepPill.textContent = isPreview ? '试拆体验 · 轻点主题卡背翻开' : '轻点主题卡背，翻开看看是谁';
        captionEl.textContent = `— ${pack.name}专属卡背 · ${rt.label} · 点击卡背任意位置揭晓 —`;
        dockEl.innerHTML = `
          <span class="gr-hud-btn" style="cursor:default;">${isPreview ? '试拆体验（不入册）' : `典藏册 ${stats.uniqueCount}/${stats.totalCards}`}</span>
          <button class="gr-hud-btn primary" id="grFlipNowBtn" type="button">✨ 翻开闪卡</button>
        `;
        let tapX = 0;
        let tapY = 0;
        flipper.addEventListener('pointerdown', (e) => {
          tapX = e.clientX;
          tapY = e.clientY;
        });
        flipper.addEventListener('pointerup', (e) => {
          if (isRevealed || flipping) return;
          if (Math.hypot(e.clientX - tapX, e.clientY - tapY) < 18) {
            e.preventDefault();
            doFlipReveal();
          }
        });
        flipper.addEventListener('click', (e) => {
          if (isRevealed || flipping) return;
          e.preventDefault();
          doFlipReveal();
        });
        dockEl.querySelector('#grFlipNowBtn').addEventListener('click', doFlipReveal);
      }
    }

    function renderBoosterPack(drawResult) {
      flipper = null;
      isRevealed = false;
      const { card: item, pack, isPreview } = drawResult;
      const rt = rarityTheme(item.rarity);
      const stats = window.LabCards.getStats();
      const onAlbumPage = /cards\.html/.test(location.pathname);

      stepPill.textContent = isPreview ? '试拆体验 · 不入册（向右划开封口）' : '先摇一摇，或沿虚线慢慢撕开';
      captionEl.textContent = isPreview
        ? `— 试拆体验模式 · 内含 1 张${pack.name}闪卡（体验完不会保存到典藏册） —`
        : `— 沿着顶部虚线向右滑开封口 · 内含 1 张随机${pack.name}闪卡 —`;

      // 全不透明哑光金属铝箔盲袋（绝不放置具体卡面底图，彻底杜绝封面透图）
      scene.innerHTML = `
        <div class="gr-pack-wrap" id="grPackWrap">
          ${RAINBOW_WAVE_SVG}
          <div class="gr-pack" id="grPack" style="--pack-grad:${pack.foilGrad};--pack-glow:${pack.glow};">
            <div class="gr-pack-flap">
              <span class="gr-flap-hint">◀ 向右慢慢撕开封口 →</span>
              <div class="gr-pack-tear-bar" id="grTearBar"></div>
            </div>
            <div class="gr-pack-pouch">
              <div class="gr-pack-foil-pattern"></div>
              ${FOIL_CREST_SVG}
              <div class="gr-pack-foil-sheen"></div>
              <div class="gr-pack-inner-border"></div>
              <div class="gr-pack-frame">
                <div>
                  <div class="gr-pack-title">${pack.name}</div>
                  <span class="gr-pack-sub-pill">${pack.subtitle} · 典藏盲袋</span>
                </div>
                <div class="gr-pack-center-tag">MYSTERY FOIL PACK</div>
                <div class="gr-pack-foot-meta">
                  <span>YUNSHU // HOLO</span>
                  <span>随机 1 张闪卡</span>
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
        <button class="gr-hud-btn primary" id="grTearBtn" type="button">✂️ 慢慢撕开</button>
      `;

      const packWrap = scene.querySelector('#grPackWrap');
      const packEl = scene.querySelector('#grPack');
      let opened = false;
      let startX = 0;
      let startY = 0;
      let tearingDrag = false;

      // 摇包验包
      dockEl.querySelector('#grShakeBtn').addEventListener('click', () => {
        if (opened) return;
        packEl.classList.remove('shaking');
        void packEl.offsetWidth;
        packEl.classList.add('shaking');
        window.LabSound.chime();
        captionEl.textContent = `— 验包感应：封口透出${rt.sense} · 向右滑开顶部撕口 —`;
      });

      // 提前预加载本次抽中卡图（盲袋不显示它，仅等翻卡瞬间秒出高清图）
      const preArt = new Image();
      preArt.src = window.LabCards.resolveImg(item.img);

      // 阶段 4 (2320ms)：深蓝星轨悬念卡背缓缓升起，等待孩子轻点卡背翻面（翻开后再更新展台防剧透）
      function triggerTear() {
        if (opened) return;
        opened = true;
        stepPill.textContent = '正在沿着封口慢慢撕开...';
        captionEl.textContent = '— 滋啦… 封口缓缓拉开，神秘光芒正在聚集！ —';
        dockEl.innerHTML = `<span class="gr-hud-btn" style="cursor:default;opacity:0.78;">✨ 拆包中...</span>`;

        // 阶段 1 (0ms)：包体蓄力轻膨 + 激光撕条平滑滑到 100%
        packWrap.classList.add('phase-prepare');
        packEl.style.setProperty('--tear-pct', '100%');
        playTearSound();

        // 阶段 2 (650ms)：顶部锯齿封口缓慢向右卷飞 + 包体轻微回弹 + 宽波浪彩虹喷涌
        later(() => {
          captionEl.textContent = '— 封口打开，全息虹彩喷涌而出！ —';
          packWrap.classList.add('phase-tear');
          window.LabSound.magic();
        }, 650);

        // 阶段 3 (1650ms)：铝箔袋缓慢沉降退场 + 彩纸爆开
        later(() => {
          packWrap.classList.add('phase-drop');
          spawnConfetti();
        }, 1650);

        // 阶段 4 (2320ms)：深蓝星轨悬念卡背缓缓升起（仅渲染卡背，彻底零露图）
        later(() => {
          renderMysteryAndReveal(drawResult, false);
        }, 2320);
      }

      dockEl.querySelector('#grTearBtn').addEventListener('click', triggerTear);

      packWrap.addEventListener('pointerdown', (e) => {
        if (opened) return;
        tearingDrag = true;
        startX = e.clientX;
        startY = e.clientY;
        try { packWrap.setPointerCapture(e.pointerId); } catch (_) {}
      });

      packWrap.addEventListener('pointermove', (e) => {
        if (opened) return;
        if (tearingDrag) {
          const dx = Math.max(0, e.clientX - startX);
          const pct = Math.min(100, Math.round((dx / 150) * 100));
          packEl.style.setProperty('--tear-pct', `${pct}%`);
          // 拖动过程中包体有轻微跟手倾斜反馈
          const tilt = Math.min(4.5, (dx / 150) * 4.5);
          packEl.style.setProperty('--pry', `${tilt.toFixed(1)}deg`);
          if (pct >= 72) {
            tearingDrag = false;
            packEl.style.setProperty('--pry', '0deg');
            triggerTear();
          }
        } else if (e.pointerType === 'mouse') {
          const rect = packWrap.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          packEl.style.setProperty('--pry', `${(nx * 12).toFixed(1)}deg`);
          packEl.style.setProperty('--prx', `${(-ny * 9).toFixed(1)}deg`);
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
        const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
        packEl.style.setProperty('--pry', '0deg');
        if (dist < 16) triggerTear();
        else packEl.style.setProperty('--tear-pct', '0%');
      });
    }

    function close() {
      stopIdle();
      clearPendingTimers();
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
      clearPendingTimers();
      lastShowAt = now;
      lastShowOpts = custom || {};
      currentOnClose = custom?.onClose || null;

      ensureDom();
      if (window.LabCards && typeof window.LabCards.drawOne === 'function') {
        const result = window.LabCards.drawOne(custom?.packId, { save: !custom?.preview });
        renderBoosterPack(result);
      }
      overlay.classList.add('open');
      return true;
    }

    function inspectCard({ card: item, pack, count }) {
      clearPendingTimers();
      ensureDom();
      currentOnClose = null;
      renderMysteryAndReveal({ card: item, pack, count, isNew: false, inspectOnly: true }, true);
      overlay.classList.add('open');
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
  };

  window.addEventListener('pointerdown', unlock, { once: true, passive: true });
})();
