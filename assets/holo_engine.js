/**
 * 虞云书思维实验室 · 物理级全息闪卡变量驱动与移动端陀螺仪引擎 (holo_engine.js)
 * 暴露全局 API：window.LabHolo
 * 铁律：
 *   - JS 仅写入 CSS 自定义变量（零 inline filter/background/transform 修改）
 *   - 倾角严格限幅 ±14deg，所有计算在 rAF / 轻量数学内完成，零外部依赖
 *   - 完整支持 iOS 13+ DeviceOrientationEvent.requestPermission()、Android 陀螺仪低通平滑与 prefers-reduced-motion
 */
(function () {
  'use strict';

  var MAX_TILT_DEG = 14;
  var GYRO_RANGE_DEG = 28;
  var GYRO_LERP = 0.16;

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

  function isSsrElement(el, opts) {
    if (opts && opts.rarity) {
      return String(opts.rarity).toUpperCase() === 'SSR';
    }
    if (!el || !el.getAttribute) return false;
    var own = el.getAttribute('data-rarity');
    if (own) return own.toUpperCase() === 'SSR';
    if (typeof el.closest === 'function') {
      var host = el.closest('[data-rarity]');
      if (host) return (host.getAttribute('data-rarity') || '').toUpperCase() === 'SSR';
    }
    return false;
  }

  // ---------- 核心变量写入：严格仅写 CSS Custom Properties ----------
  function applyVars(el, nx, ny, opts) {
    if (!el || !el.style) return;
    if (el.classList && el.classList.contains('is-3d-active')) return;

    var o = opts || {};
    var isSSR = isSsrElement(el, o);

    // 无障碍减弱动态模式：零倾角零位移，保留清晰静态全息光泽
    if (prefersReducedMotion()) {
      var staticPfc = 0.36;
      var staticHolo = Math.min(1, (isSSR ? 0.34 : 0.22) + staticPfc * 0.72);
      var staticGlare = Math.min(1, 0.16 + staticPfc * 0.78);
      var s = el.style;
      s.setProperty('--mx', '36.00%');
      s.setProperty('--my', '28.00%');
      s.setProperty('--pointer-from-left', '0.3600');
      s.setProperty('--pointer-from-top', '0.2800');
      s.setProperty('--pointer-from-center', staticPfc.toFixed(4));
      s.setProperty('--rx', '0.00deg');
      s.setProperty('--ry', '0.00deg');
      s.setProperty('--bgx', '38.00%');
      s.setProperty('--bgy', '36.00%');
      s.setProperty('--foil-x', '62.00%');
      s.setProperty('--foil-y', '64.00%');
      s.setProperty('--px', '0.00px');
      s.setProperty('--py', '0.00px');
      s.setProperty('--hue', '-16deg');
      s.setProperty('--holo-op', staticHolo.toFixed(3));
      s.setProperty('--glare-op', staticGlare.toFixed(3));
      s.setProperty('--shx', '0px');
      s.setProperty('--shy', '0px');
      s.setProperty('--sc', '1');
      return;
    }

    var cx = clamp(nx, -1, 1);
    var cy = clamp(ny, -1, 1);

    var mx = clamp((cx + 1) * 0.5, 0, 1);
    var my = clamp((cy + 1) * 0.5, 0, 1);
    var pointerFromCenter = clamp(Math.hypot(cx, cy), 0, 1);

    var rx = clamp(-cy * MAX_TILT_DEG, -MAX_TILT_DEG, MAX_TILT_DEG);
    var ry = clamp(cx * MAX_TILT_DEG, -MAX_TILT_DEG, MAX_TILT_DEG);

    var bgx = 50 + cx * 75;
    var bgy = 50 + cy * 75;
    var foilX = 50 - cx * 48;
    var foilY = 50 - cy * 48;

    var px = cx * 10;
    var py = cy * 8;
    var hue = Math.round(cx * 85 + cy * 42);

    var baseHolo = 0.22 + pointerFromCenter * 0.72;
    var holoOp = clamp(isSSR ? Math.min(1, baseHolo + 0.14) : baseHolo, 0, 1);
    var glareOp = clamp(0.16 + pointerFromCenter * 0.78, 0, 1);

    var shx = Math.round(-cx * 14);
    var shy = Math.round(-cy * 9);
    var sc = o.scale != null ? clamp(Number(o.scale), 0.9, 1.08) : 1;

    var style = el.style;
    style.setProperty('--mx', (mx * 100).toFixed(2) + '%');
    style.setProperty('--my', (my * 100).toFixed(2) + '%');
    style.setProperty('--pointer-from-left', mx.toFixed(4));
    style.setProperty('--pointer-from-top', my.toFixed(4));
    style.setProperty('--pointer-from-center', pointerFromCenter.toFixed(4));
    style.setProperty('--rx', rx.toFixed(2) + 'deg');
    style.setProperty('--ry', ry.toFixed(2) + 'deg');
    style.setProperty('--bgx', bgx.toFixed(2) + '%');
    style.setProperty('--bgy', bgy.toFixed(2) + '%');
    style.setProperty('--foil-x', foilX.toFixed(2) + '%');
    style.setProperty('--foil-y', foilY.toFixed(2) + '%');
    style.setProperty('--px', px.toFixed(2) + 'px');
    style.setProperty('--py', py.toFixed(2) + 'px');
    style.setProperty('--hue', hue + 'deg');
    style.setProperty('--holo-op', holoOp.toFixed(3));
    style.setProperty('--glare-op', glareOp.toFixed(3));
    style.setProperty('--shx', shx + 'px');
    style.setProperty('--shy', shy + 'px');
    style.setProperty('--sc', String(sc));
  }

  function resetVars(el, defaultNx, defaultNy) {
    if (!el) return;
    applyVars(el, defaultNx || 0, defaultNy || 0, { scale: 1 });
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
        resetVars(targetEl, restNx, restNy);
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
        resetVars(targetEl, restNx, restNy);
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

  // ---------- 移动端陀螺仪驱动 (deviceorientation + 首帧零点校准 + 低通平滑) ----------
  var gyroActive = false;
  var gyroRafId = 0;
  var beta0 = null;
  var gamma0 = null;
  var targetNx = 0;
  var targetNy = 0;
  var smoothNx = 0;
  var smoothNy = 0;

  var gyroTargets = new Map(); // el -> shouldDriveFn
  var gyroButtons = new Map(); // btnEl -> { opts, onClick }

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

    targetNx = clamp(rawX, -1, 1);
    targetNy = clamp(rawY, -1, 1);
  }

  function onOrientationChange() {
    beta0 = null;
    gamma0 = null;
  }

  function gyroTick() {
    if (!gyroActive) {
      gyroRafId = 0;
      return;
    }
    smoothNx += (targetNx - smoothNx) * GYRO_LERP;
    smoothNy += (targetNy - smoothNy) * GYRO_LERP;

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
      applyVars(el, smoothNx, smoothNy, { scale: 1 });
    });

    gyroRafId = window.requestAnimationFrame(gyroTick);
  }

  function updateGyroButtons(tempMessage) {
    var supported = isGyroSupported() && !prefersReducedMotion();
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
          btnEl.textContent = opts.unsupportedText || '📱 陀螺仪不可用';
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
        btnEl.textContent = gyroActive
          ? (opts.activeText || '📱 陀螺仪已开启')
          : (opts.inactiveText || '📱 开启陀螺仪');
      }
    });
  }

  function startGyroStream() {
    if (gyroActive) return true;
    gyroActive = true;
    beta0 = null;
    gamma0 = null;
    targetNx = 0;
    targetNy = 0;
    smoothNx = 0;
    smoothNy = 0;
    window.addEventListener('deviceorientation', onDeviceOrientation, true);
    window.addEventListener('orientationchange', onOrientationChange);
    if (!gyroRafId) {
      gyroRafId = window.requestAnimationFrame(gyroTick);
    }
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
    gyroTargets.set(el, typeof shouldDriveFn === 'function' ? shouldDriveFn : null);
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

  window.LabHolo = {
    applyVars: applyVars,
    resetVars: resetVars,
    bindPointer: bindPointer,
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
