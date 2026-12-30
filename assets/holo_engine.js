/**
 * 星光思维实验室 · 物理级全息闪卡变量驱动与移动端陀螺仪引擎 (holo_engine.js)
 * 暴露全局 API：window.LabHolo
 * 铁律：
 *   - JS 仅写入 CSS 自定义变量（零 inline filter/background/transform 修改）
 *   - 倾角严格限幅 ±14deg，所有计算在 rAF / 轻量数学内完成，零外部依赖
 *   - 完整支持 iOS 13+ DeviceOrientationEvent.requestPermission()、Android 陀螺仪低通平滑、后台暂停/静止休眠与 prefers-reduced-motion
 */
(function () {
  'use strict';

  var MAX_TILT_DEG = 14;
  var GYRO_RANGE_DEG = 28;
  var GYRO_LERP = 0.16;
  var GYRO_IDLE_LIMIT = 20;

  // ---------- 移动端/触控设备统一判定（完整覆盖 iPadOS 13+ 桌面 UA 与 any-pointer: coarse） ----------
  var IS_MOBILE_TOUCH = (function () {
    if (typeof window === 'undefined') return false;
    var ua = (typeof navigator !== 'undefined' && navigator && navigator.userAgent) || '';
    var maxTouch = (typeof navigator !== 'undefined' && navigator && navigator.maxTouchPoints) || 0;
    return (
      /iPad|iPhone|iPod|Android/i.test(ua) ||
      (/Macintosh/i.test(ua) && maxTouch > 1) ||
      Boolean(window.matchMedia && window.matchMedia('(any-pointer: coarse)').matches)
    );
  })();

  // ---------- prefers-reduced-motion 实时监听 ----------
  var reducedMotionMQ = (typeof window !== 'undefined' && typeof window.matchMedia === 'function')
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  function prefersReducedMotion() {
    return !!(reducedMotionMQ && reducedMotionMQ.matches);
  }

  function clamp(val, min, max) {
    if (!Number.isFinite(val)) return 0;
    return val < min ? min : (val > max ? max : val);
  }

  function resolveRarity(el, opts) {
    var raw = '';
    if (opts && opts.rarity) {
      raw = String(opts.rarity);
    } else if (el && el.getAttribute) {
      raw = el.getAttribute('data-rarity') || '';
      if (!raw && typeof el.closest === 'function') {
        var host = el.closest('[data-rarity]');
        if (host) raw = host.getAttribute('data-rarity') || '';
      }
      if (!raw && el.getAttribute('data-foil-type') === 'normal') {
        raw = 'N';
      }
    }
    var upper = raw.trim().toUpperCase();
    if (upper === 'NORMAL') return 'N';
    return upper;
  }

  function getRarityBoost(el, opts) {
    var rarity = resolveRarity(el, opts);
    if (rarity === 'MAX') {
      return {
        rarity: 'MAX',
        holoAdd: 0.22,
        holoMult: 1,
        glareMult: 1.16,
        glareAdd: 0.08,
        foilSpread: 1.18,
        tiltGleam: 1.25,
      };
    }
    if (rarity === 'SSR') {
      return {
        rarity: 'SSR',
        holoAdd: 0.14,
        holoMult: 1,
        glareMult: 1,
        glareAdd: 0,
        foilSpread: 1,
        tiltGleam: 1,
      };
    }
    if (rarity === 'N') {
      return {
        rarity: 'N',
        holoAdd: 0,
        holoMult: 0.45,
        glareMult: 0.56,
        glareAdd: 0,
        foilSpread: 0.65,
        tiltGleam: 0.55,
      };
    }
    return {
      rarity: rarity || 'R',
      holoAdd: 0,
      holoMult: 1,
      glareMult: 1,
      glareAdd: 0,
      foilSpread: 1,
      tiltGleam: 1,
    };
  }

  function isSsrElement(el, opts) {
    var r = resolveRarity(el, opts);
    return r === 'SSR' || r === 'MAX';
  }

  // ---------- 元素级状态缓存：阈值短路静止帧无意义样式写入 + 指针/陀螺仪无跳变平滑交接 ----------
  var elStateMap = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  var EPS_NORM = 0.0014;
  var EPS_SCALE = 0.001;

  function getElState(el) {
    if (!elStateMap) {
      return { nx: NaN, ny: NaN, sc: NaN, rarity: '', reduced: false, props: {}, gx: 0, gy: 0, gyroSynced: false, glideRaf: 0 };
    }
    var st = elStateMap.get(el);
    if (!st) {
      st = {
        nx: NaN,
        ny: NaN,
        sc: NaN,
        rarity: '',
        reduced: false,
        props: {},
        gx: 0,
        gy: 0,
        gyroSynced: false,
        glideRaf: 0,
      };
      elStateMap.set(el, st);
    }
    return st;
  }

  function cancelRestGlide(st) {
    if (st && st.glideRaf && typeof window !== 'undefined') {
      window.cancelAnimationFrame(st.glideRaf);
      st.glideRaf = 0;
    }
  }

  function setPropIfChanged(style, cache, key, val) {
    if (cache[key] === val) return;
    cache[key] = val;
    style.setProperty(key, val);
  }

  // ---------- 核心变量写入：严格仅写 CSS Custom Properties（带极轻量阈值短路） ----------
  function applyVars(el, nx, ny, opts) {
    if (!el || !el.style) return;
    if (el.classList && el.classList.contains('is-3d-active')) return;

    var o = opts || {};
    if (!o._fromGlide) {
      var stPre = elStateMap ? elStateMap.get(el) : null;
      if (stPre && stPre.glideRaf) cancelRestGlide(stPre);
    }

    var boost = getRarityBoost(el, o);
    var rarityKey = boost.rarity;
    var st = getElState(el);
    var props = st.props;

    // 无障碍减弱动态模式：零倾角零位移，保留清晰静态全息光泽（仅首次写入，后续零脏标记）
    if (prefersReducedMotion()) {
      if (st.reduced && st.rarity === rarityKey && !o.force) return;
      st.reduced = true;
      st.rarity = rarityKey;
      st.nx = 0;
      st.ny = 0;
      st.sc = 1;
      var staticPfc = 0.36;
      var staticBase = 0.22 + staticPfc * 0.72;
      var staticHolo = clamp(staticBase * boost.holoMult + boost.holoAdd, 0, 1);
      var staticGlare = clamp((0.16 + staticPfc * 0.78) * boost.glareMult + boost.glareAdd, 0, 1);
      var s = el.style;
      setPropIfChanged(s, props, '--mx', '36.00%');
      setPropIfChanged(s, props, '--my', '28.00%');
      setPropIfChanged(s, props, '--pointer-from-left', '0.3600');
      setPropIfChanged(s, props, '--pointer-from-top', '0.2800');
      setPropIfChanged(s, props, '--pointer-from-center', staticPfc.toFixed(4));
      setPropIfChanged(s, props, '--rx', '0.00deg');
      setPropIfChanged(s, props, '--ry', '0.00deg');
      setPropIfChanged(s, props, '--bgx', '38.00%');
      setPropIfChanged(s, props, '--bgy', '36.00%');
      setPropIfChanged(s, props, '--foil-x', '62.00%');
      setPropIfChanged(s, props, '--foil-y', '64.00%');
      setPropIfChanged(s, props, '--px', '0.00px');
      setPropIfChanged(s, props, '--py', '0.00px');
      setPropIfChanged(s, props, '--hue', '-16deg');
      setPropIfChanged(s, props, '--holo-op', staticHolo.toFixed(3));
      setPropIfChanged(s, props, '--glare-op', staticGlare.toFixed(3));
      setPropIfChanged(s, props, '--shx', '0px');
      setPropIfChanged(s, props, '--shy', '0px');
      setPropIfChanged(s, props, '--sc', '1');
      return;
    }

    var cx = clamp(nx, -1, 1);
    var cy = clamp(ny, -1, 1);
    var sc = o.scale != null ? clamp(Number(o.scale), 0.9, 1.08) : 1;

    // 极轻量阈值短路：静止或极微弱传感器底噪时不触发任何 DOM style 脏标记
    if (
      !st.reduced &&
      !o.force &&
      st.rarity === rarityKey &&
      Math.abs(cx - st.nx) < EPS_NORM &&
      Math.abs(cy - st.ny) < EPS_NORM &&
      Math.abs(sc - st.sc) < EPS_SCALE
    ) {
      return;
    }

    st.reduced = false;
    st.rarity = rarityKey;
    st.nx = cx;
    st.ny = cy;
    st.sc = sc;
    if (!o._fromGyro) {
      // 指针/外部摇摆驱动期间同步该元素的陀螺仪交接锚点，切回陀螺仪时零跳变过渡
      st.gx = cx;
      st.gy = cy;
      st.gyroSynced = true;
    }

    var mx = clamp((cx + 1) * 0.5, 0, 1);
    var my = clamp((cy + 1) * 0.5, 0, 1);
    var pointerFromCenter = clamp(Math.hypot(cx, cy), 0, 1);

    var rx = clamp(-cy * MAX_TILT_DEG, -MAX_TILT_DEG, MAX_TILT_DEG);
    var ry = clamp(cx * MAX_TILT_DEG, -MAX_TILT_DEG, MAX_TILT_DEG);

    var bgx = 50 + cx * 75 * boost.foilSpread;
    var bgy = 50 + cy * 75 * boost.foilSpread;
    var foilX = 50 - cx * 48 * boost.foilSpread;
    var foilY = 50 - cy * 48 * boost.foilSpread;

    var px = cx * 10;
    var py = cy * 8;
    var hue = Math.round((cx * 85 + cy * 42) * boost.tiltGleam);

    var baseHolo = 0.22 + pointerFromCenter * 0.72;
    var holoOp = clamp(baseHolo * boost.holoMult + boost.holoAdd, 0, 1);
    var glareOp = clamp((0.16 + pointerFromCenter * 0.78) * boost.glareMult + boost.glareAdd, 0, 1);

    var shx = Math.round(-cx * 14);
    var shy = Math.round(-cy * 9);

    var style = el.style;
    setPropIfChanged(style, props, '--mx', (mx * 100).toFixed(2) + '%');
    setPropIfChanged(style, props, '--my', (my * 100).toFixed(2) + '%');
    setPropIfChanged(style, props, '--pointer-from-left', mx.toFixed(4));
    setPropIfChanged(style, props, '--pointer-from-top', my.toFixed(4));
    setPropIfChanged(style, props, '--pointer-from-center', pointerFromCenter.toFixed(4));
    setPropIfChanged(style, props, '--rx', rx.toFixed(2) + 'deg');
    setPropIfChanged(style, props, '--ry', ry.toFixed(2) + 'deg');
    setPropIfChanged(style, props, '--bgx', bgx.toFixed(2) + '%');
    setPropIfChanged(style, props, '--bgy', bgy.toFixed(2) + '%');
    setPropIfChanged(style, props, '--foil-x', foilX.toFixed(2) + '%');
    setPropIfChanged(style, props, '--foil-y', foilY.toFixed(2) + '%');
    setPropIfChanged(style, props, '--px', px.toFixed(2) + 'px');
    setPropIfChanged(style, props, '--py', py.toFixed(2) + 'px');
    setPropIfChanged(style, props, '--hue', hue + 'deg');
    setPropIfChanged(style, props, '--holo-op', holoOp.toFixed(3));
    setPropIfChanged(style, props, '--glare-op', glareOp.toFixed(3));
    setPropIfChanged(style, props, '--shx', shx + 'px');
    setPropIfChanged(style, props, '--shy', shy + 'px');
    setPropIfChanged(style, props, '--sc', String(sc));
  }

  function resetVars(el, defaultNx, defaultNy) {
    if (!el) return;
    applyVars(el, defaultNx || 0, defaultNy || 0, { scale: 1 });
  }

  // 松手或指针离开且陀螺仪未开启时，平滑阻尼归位，消除闪卡光栅瞬间跳变
  function glideToRest(el, targetRestNx, targetRestNy, rarity) {
    if (!el || typeof window === 'undefined' || prefersReducedMotion()) {
      resetVars(el, targetRestNx, targetRestNy);
      return;
    }
    var st = getElState(el);
    cancelRestGlide(st);
    var destX = targetRestNx || 0;
    var destY = targetRestNy || 0;
    var curX = Number.isFinite(st.nx) ? st.nx : destX;
    var curY = Number.isFinite(st.ny) ? st.ny : destY;
    var curSc = Number.isFinite(st.sc) ? st.sc : 1;

    function step() {
      if (!el.isConnected || activeDraggingEls.has(el) || gyroActive) {
        st.glideRaf = 0;
        return;
      }
      if (typeof document !== 'undefined' && document.hidden) {
        st.glideRaf = 0;
        applyVars(el, destX, destY, { scale: 1, rarity: rarity, _fromGlide: true });
        return;
      }
      curX += (destX - curX) * 0.18;
      curY += (destY - curY) * 0.18;
      curSc += (1 - curSc) * 0.22;
      if (
        Math.abs(destX - curX) < 0.003 &&
        Math.abs(destY - curY) < 0.003 &&
        Math.abs(1 - curSc) < 0.002
      ) {
        st.glideRaf = 0;
        applyVars(el, destX, destY, { scale: 1, rarity: rarity, _fromGlide: true });
        return;
      }
      applyVars(el, curX, curY, { scale: curSc, rarity: rarity, _fromGlide: true });
      st.glideRaf = window.requestAnimationFrame(step);
    }

    st.glideRaf = window.requestAnimationFrame(step);
  }

  // ---------- 指针/触控绑定（支持 isLocked / onTap，并与陀螺仪互斥不打架） ----------
  var activeDraggingEls = new WeakSet();

  function bindPointer(stageEl, cardEl, opts) {
    if (!stageEl) {
      return { unbind: function () {}, isDragging: function () { return false; } };
    }
    var targetEl = cardEl || stageEl;
    var o = opts || {};
    var tapThreshold = typeof o.tapThreshold === 'number' ? o.tapThreshold : 12;
    var hoverScale = typeof o.hoverScale === 'number' ? o.hoverScale : 1.03;
    var dragScale = typeof o.dragScale === 'number' ? o.dragScale : 1.03;
    var restNx = typeof o.restNx === 'number' ? o.restNx : 0;
    var restNy = typeof o.restNy === 'number' ? o.restNy : 0;
    var resetOnLeave = o.resetOnLeave !== false;
    var draggingClass = o.draggingClass || 'dragging';
    var capturePointer = o.capturePointer !== false;

    var dragging = false;
    var downX = 0;
    var downY = 0;
    var activePointerId = null;

    function checkLocked() {
      if (targetEl.classList && targetEl.classList.contains('is-3d-active')) return true;
      if (typeof o.isLocked === 'function') return !!o.isLocked();
      return !!o.isLocked;
    }

    function computeNormalized(e) {
      var rect = stageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return { nx: 0, ny: 0 };
      var nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      var ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      return { nx: clamp(nx, -1, 1), ny: clamp(ny, -1, 1) };
    }

    function onPointerDown(e) {
      if (checkLocked()) return;
      dragging = true;
      activePointerId = e.pointerId;
      downX = e.clientX;
      downY = e.clientY;
      activeDraggingEls.add(targetEl);
      if (targetEl.classList && draggingClass) {
        targetEl.classList.add(draggingClass);
      }
      if (capturePointer && typeof stageEl.setPointerCapture === 'function') {
        try { stageEl.setPointerCapture(e.pointerId); } catch (_) {}
      }
      var pos = computeNormalized(e);
      applyVars(targetEl, pos.nx, pos.ny, { scale: dragScale, rarity: o.rarity });
      if (typeof o.onStart === 'function') o.onStart(e);
    }

    function onPointerMove(e) {
      if (checkLocked()) return;
      if (!dragging && e.pointerType !== 'mouse') return;
      var pos = computeNormalized(e);
      applyVars(targetEl, pos.nx, pos.ny, {
        scale: dragging ? dragScale : hoverScale,
        rarity: o.rarity,
      });
    }

    function finishPointer(e, isCancel) {
      if (!dragging) return;
      if (activePointerId !== null && e && e.pointerId != null && e.pointerId !== activePointerId) {
        return;
      }
      dragging = false;
      activePointerId = null;
      activeDraggingEls.delete(targetEl);
      if (targetEl.classList && draggingClass) {
        targetEl.classList.remove(draggingClass);
      }
      if (!isCancel && e && typeof o.onTap === 'function') {
        if (Math.hypot(e.clientX - downX, e.clientY - downY) < tapThreshold) {
          o.onTap(e);
        }
      }
      if (e && e.pointerType !== 'mouse' && resetOnLeave && !gyroActive) {
        glideToRest(targetEl, restNx, restNy, o.rarity);
      }
      if (typeof o.onEnd === 'function') o.onEnd(e);
    }

    function onPointerUp(e) {
      finishPointer(e, false);
    }

    function onPointerCancel(e) {
      finishPointer(e, true);
    }

    function onPointerLeave() {
      if (dragging || checkLocked()) return;
      if (resetOnLeave && !gyroActive) {
        glideToRest(targetEl, restNx, restNy, o.rarity);
      }
    }

    stageEl.addEventListener('pointerdown', onPointerDown);
    stageEl.addEventListener('pointermove', onPointerMove);
    stageEl.addEventListener('pointerup', onPointerUp);
    stageEl.addEventListener('pointercancel', onPointerCancel);
    stageEl.addEventListener('pointerleave', onPointerLeave);

    return {
      unbind: function () {
        activeDraggingEls.delete(targetEl);
        stageEl.removeEventListener('pointerdown', onPointerDown);
        stageEl.removeEventListener('pointermove', onPointerMove);
        stageEl.removeEventListener('pointerup', onPointerUp);
        stageEl.removeEventListener('pointercancel', onPointerCancel);
        stageEl.removeEventListener('pointerleave', onPointerLeave);
      },
      isDragging: function () {
        return dragging;
      },
    };
  }

  // ---------- 移动端陀螺仪驱动 (deviceorientation + 首帧零点校准 + 低通平滑 + 静止休眠/后台暂停) ----------
  var gyroActive = false;
  var gyroRafId = 0;
  var gyroIdleFrames = 0;
  var beta0 = null;
  var gamma0 = null;
  var targetNx = 0;
  var targetNy = 0;
  var smoothNx = 0;
  var smoothNy = 0;

  var gyroTargets = new Map(); // el -> shouldDriveFn
  var gyroButtons = new Map(); // btnEl -> { opts, onClick }

  function isDocHidden() {
    return typeof document !== 'undefined' && Boolean(document.hidden);
  }

  function wakeGyroLoop() {
    if (!gyroActive || prefersReducedMotion() || isDocHidden()) return;
    gyroIdleFrames = 0;
    if (!gyroRafId && typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      gyroRafId = window.requestAnimationFrame(gyroTick);
    }
  }

  function isGyroSupported() {
    return typeof window !== 'undefined' && typeof window.DeviceOrientationEvent !== 'undefined';
  }

  function isGyroActive() {
    return gyroActive;
  }

  function getScreenAngle() {
    if (typeof window === 'undefined') return 0;
    if (window.screen && window.screen.orientation && typeof window.screen.orientation.angle === 'number') {
      return window.screen.orientation.angle;
    }
    if (typeof window.orientation === 'number') {
      return window.orientation;
    }
    return 0;
  }

  function wrapAngleDelta(current, base) {
    var d = current - base;
    while (d > 180) d -= 360;
    while (d < -180) d += 360;
    return d;
  }

  function onDeviceOrientation(e) {
    if (!gyroActive || prefersReducedMotion()) return;
    if (e.beta == null || e.gamma == null || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) {
      return;
    }
    if (beta0 === null || gamma0 === null) {
      beta0 = e.beta;
      gamma0 = e.gamma;
      targetNx = 0;
      targetNy = 0;
      return;
    }

    var dBeta = wrapAngleDelta(e.beta, beta0);
    var dGamma = wrapAngleDelta(e.gamma, gamma0);
    var angle = getScreenAngle();
    var rawX;
    var rawY;

    if (angle === 90) {
      rawX = dBeta / GYRO_RANGE_DEG;
      rawY = -dGamma / GYRO_RANGE_DEG;
    } else if (angle === -90 || angle === 270) {
      rawX = -dBeta / GYRO_RANGE_DEG;
      rawY = dGamma / GYRO_RANGE_DEG;
    } else if (angle === 180) {
      rawX = -dGamma / GYRO_RANGE_DEG;
      rawY = -dBeta / GYRO_RANGE_DEG;
    } else {
      rawX = dGamma / GYRO_RANGE_DEG;
      rawY = dBeta / GYRO_RANGE_DEG;
    }

    var nextNx = clamp(rawX, -1, 1);
    var nextNy = clamp(rawY, -1, 1);
    var delta = Math.max(
      Math.abs(nextNx - targetNx),
      Math.abs(nextNy - targetNy),
      Math.abs(nextNx - smoothNx),
      Math.abs(nextNy - smoothNy)
    );
    targetNx = nextNx;
    targetNy = nextNy;
    if (delta >= EPS_NORM) {
      wakeGyroLoop();
    }
  }

  function onOrientationChange() {
    beta0 = null;
    gamma0 = null;
    wakeGyroLoop();
  }

  function gyroTick() {
    if (!gyroActive || isDocHidden()) {
      gyroRafId = 0;
      return;
    }
    var prevSmoothNx = smoothNx;
    var prevSmoothNy = smoothNy;
    smoothNx += (targetNx - smoothNx) * GYRO_LERP;
    smoothNy += (targetNy - smoothNy) * GYRO_LERP;

    var frameMaxDelta = Math.max(
      Math.abs(smoothNx - prevSmoothNx),
      Math.abs(smoothNy - prevSmoothNy)
    );

    gyroTargets.forEach(function (shouldDriveFn, el) {
      if (!el || !el.isConnected) {
        gyroTargets.delete(el);
        return;
      }
      if (activeDraggingEls.has(el)) return;
      if (el.classList && el.classList.contains('is-3d-active')) return;
      if (typeof shouldDriveFn === 'function') {
        try {
          if (!shouldDriveFn(el)) return;
        } catch (_) {
          return;
        }
      }
      // 从指针拖拽/悬停切回陀螺仪时，以元素当前倾角为起点低通融合，彻底消除跳变
      var st = getElState(el);
      if (!st.gyroSynced) {
        st.gx = Number.isFinite(st.nx) ? st.nx : smoothNx;
        st.gy = Number.isFinite(st.ny) ? st.ny : smoothNy;
        st.gyroSynced = true;
      }
      var prevGx = st.gx;
      var prevGy = st.gy;
      st.gx += (smoothNx - st.gx) * GYRO_LERP;
      st.gy += (smoothNy - st.gy) * GYRO_LERP;
      var elDelta = Math.max(Math.abs(st.gx - prevGx), Math.abs(st.gy - prevGy));
      if (elDelta > frameMaxDelta) frameMaxDelta = elDelta;
      applyVars(el, st.gx, st.gy, { scale: 1, _fromGyro: true });
    });

    // 连续 20 帧增量小于 EPS_NORM 自动休眠 rAF，待下一次 deviceorientation 变化再唤醒
    if (frameMaxDelta < EPS_NORM) {
      gyroIdleFrames += 1;
      if (gyroIdleFrames >= GYRO_IDLE_LIMIT) {
        gyroRafId = 0;
        return;
      }
    } else {
      gyroIdleFrames = 0;
    }

    gyroRafId = window.requestAnimationFrame(gyroTick);
  }

  function isNarrowViewport() {
    return typeof window !== 'undefined' && (window.innerWidth || 0) > 0 && window.innerWidth <= 639;
  }

  function updateGyroButtons(tempMessage) {
    var supported = isGyroSupported() && !prefersReducedMotion();
    var narrow = isNarrowViewport();
    gyroButtons.forEach(function (entry, btnEl) {
      if (!btnEl || !btnEl.isConnected) {
        gyroButtons.delete(btnEl);
        return;
      }
      var opts = entry.opts || {};
      var hideUnsupported = opts.hideWhenUnsupported !== false;
      if (!supported) {
        btnEl.disabled = true;
        btnEl.classList.remove('active');
        btnEl.setAttribute('aria-pressed', 'false');
        if (hideUnsupported) {
          btnEl.hidden = true;
          btnEl.setAttribute('aria-hidden', 'true');
        } else {
          btnEl.hidden = false;
          btnEl.removeAttribute('aria-hidden');
          btnEl.textContent = opts.unsupportedText || (narrow ? '📱 无体感' : '📱 陀螺仪不可用');
        }
        return;
      }

      btnEl.hidden = false;
      btnEl.removeAttribute('aria-hidden');
      btnEl.disabled = false;
      btnEl.classList.toggle('active', gyroActive);
      btnEl.setAttribute('aria-pressed', gyroActive ? 'true' : 'false');
      if (tempMessage) {
        btnEl.textContent = tempMessage;
      } else {
        var defaultActive = narrow ? '📱 体感开' : '📱 陀螺仪已开启';
        var defaultInactive = narrow ? '📱 体感' : '📱 开启陀螺仪';
        btnEl.textContent = gyroActive
          ? (opts.activeText || defaultActive)
          : (opts.inactiveText || defaultInactive);
      }
    });
  }

  function startGyroStream() {
    if (gyroActive) return true;
    gyroActive = true;
    gyroIdleFrames = 0;
    beta0 = null;
    gamma0 = null;
    targetNx = 0;
    targetNy = 0;
    smoothNx = 0;
    smoothNy = 0;
    window.addEventListener('deviceorientation', onDeviceOrientation, true);
    window.addEventListener('orientationchange', onOrientationChange);
    wakeGyroLoop();
    updateGyroButtons();
    return true;
  }

  function requestGyro() {
    if (!isGyroSupported() || prefersReducedMotion()) {
      updateGyroButtons();
      return Promise.resolve(false);
    }
    if (gyroActive) {
      return Promise.resolve(true);
    }

    var DOE = window.DeviceOrientationEvent;
    if (typeof DOE.requestPermission === 'function') {
      try {
        return DOE.requestPermission()
          .then(function (state) {
            if (state === 'granted') {
              return startGyroStream();
            }
            updateGyroButtons('📱 未授权陀螺仪');
            setTimeout(function () { updateGyroButtons(); }, 2200);
            return false;
          })
          .catch(function () {
            updateGyroButtons('📱 需点击授权陀螺仪');
            setTimeout(function () { updateGyroButtons(); }, 2200);
            return false;
          });
      } catch (_) {
        return Promise.resolve(false);
      }
    }

    return Promise.resolve(startGyroStream());
  }

  function stopGyro() {
    if (!gyroActive) {
      updateGyroButtons();
      return;
    }
    gyroActive = false;
    window.removeEventListener('deviceorientation', onDeviceOrientation, true);
    window.removeEventListener('orientationchange', onOrientationChange);
    if (gyroRafId) {
      window.cancelAnimationFrame(gyroRafId);
      gyroRafId = 0;
    }
    beta0 = null;
    gamma0 = null;
    targetNx = 0;
    targetNy = 0;
    updateGyroButtons();
  }

  function toggleGyro() {
    if (gyroActive) {
      stopGyro();
      return Promise.resolve(false);
    }
    return requestGyro();
  }

  function recalibrateGyro() {
    beta0 = null;
    gamma0 = null;
  }

  function registerGyroTarget(el, shouldDriveFn) {
    if (!el) return function () {};
    // 写入前顺手清理已脱离文档树的游离 DOM 节点，兜底防止内存泄漏
    gyroTargets.forEach(function (_fn, existingEl) {
      if (!existingEl || !existingEl.isConnected) {
        gyroTargets.delete(existingEl);
      }
    });
    gyroTargets.set(el, typeof shouldDriveFn === 'function' ? shouldDriveFn : null);
    if (gyroActive && Math.max(Math.abs(smoothNx), Math.abs(smoothNy)) >= EPS_NORM) {
      wakeGyroLoop();
    }
    return function () {
      gyroTargets.delete(el);
    };
  }

  function unregisterGyroTarget(el) {
    if (!el) return;
    gyroTargets.delete(el);
  }

  function bindGyroButton(btnEl, opts) {
    if (!btnEl) return function () {};
    var o = opts || {};
    btnEl.classList.add('holo-gyro-btn');

    var onClick = function () {
      toggleGyro();
    };
    btnEl.addEventListener('click', onClick);
    gyroButtons.set(btnEl, { opts: o, onClick: onClick });
    updateGyroButtons();

    return function unbind() {
      btnEl.removeEventListener('click', onClick);
      gyroButtons.delete(btnEl);
    };
  }

  // 若用户在运行期间开启系统"减弱动态效果"，自动停止陀螺仪并切回静态光泽
  function onReducedMotionChange() {
    if (prefersReducedMotion()) {
      stopGyro();
      gyroTargets.forEach(function (_fn, el) {
        if (el && el.isConnected) applyVars(el, 0, 0);
      });
    }
    updateGyroButtons();
  }

  if (reducedMotionMQ) {
    if (typeof reducedMotionMQ.addEventListener === 'function') {
      reducedMotionMQ.addEventListener('change', onReducedMotionChange);
    } else if (typeof reducedMotionMQ.addListener === 'function') {
      reducedMotionMQ.addListener(onReducedMotionChange);
    }
  }

  // 切后台立即暂停 gyroTick()，回到前台时按需恢复
  function onVisibilityChange() {
    if (isDocHidden()) {
      if (gyroRafId && typeof window !== 'undefined') {
        window.cancelAnimationFrame(gyroRafId);
        gyroRafId = 0;
      }
    } else if (gyroActive && !prefersReducedMotion() && gyroTargets.size > 0) {
      wakeGyroLoop();
    }
  }

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  var lastNarrowState = isNarrowViewport();
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('resize', function () {
      var curNarrow = isNarrowViewport();
      if (curNarrow !== lastNarrowState) {
        lastNarrowState = curNarrow;
        if (gyroButtons.size > 0) updateGyroButtons();
      }
    }, { passive: true });
  }

  window.LabHolo = {
    applyVars: applyVars,
    resetVars: resetVars,
    bindPointer: bindPointer,
    getRarityBoost: getRarityBoost,
    resolveRarity: resolveRarity,
    isSsrElement: isSsrElement,
    isMobileTouch: function () { return IS_MOBILE_TOUCH; },
    isGyroSupported: isGyroSupported,
    isGyroActive: isGyroActive,
    requestGyro: requestGyro,
    stopGyro: stopGyro,
    toggleGyro: toggleGyro,
    recalibrateGyro: recalibrateGyro,
    registerGyroTarget: registerGyroTarget,
    unregisterGyroTarget: unregisterGyroTarget,
    bindGyroButton: bindGyroButton,
    prefersReducedMotion: prefersReducedMotion,
  };
})();
