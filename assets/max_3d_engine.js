/**
 * 星光思维实验室 · 100% 离线零依赖 WebGL 实时 3D MAX 立体建模工坊 (window.LabMax3D)
 * - 零外网 CDN（原生 WebGL1 + 自定义 6 套 GLSL 着色器 + 纯程序化 3D 网格构建器）
 * - 单例活跃 WebGL 上下文保障：切换/关闭瞬间释放 GPU Buffer/Texture/Program 与上下文，杜绝 iPhone/iPad Safari 显存溢出
 * - 真 3D 倒角流光实体卡砖 + 多层体积挤出浮雕 3D 角色立像（严守官方原图不畸变）+ 10 大主题专属程序化 3D 圣坛与浮雕雕塑 + 3D 星尘粒子云
 * - 支持全屏工坊弹窗 LabMax3D.openModal(card, pack, opts) 与内联挂载 LabMax3D.mount(el, card, pack, opts)
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;
  const DEG2RAD = Math.PI / 180;
  const IS_COARSE_TOUCH = (() => {
    if (typeof window === 'undefined') return false;
    const ua = (typeof navigator !== 'undefined' && navigator && navigator.userAgent) || '';
    const maxTouch = (typeof navigator !== 'undefined' && navigator && navigator.maxTouchPoints) || 0;
    return (
      /iPad|iPhone|iPod|Android/i.test(ua) ||
      (/Macintosh/i.test(ua) && maxTouch > 1) ||
      Boolean(window.matchMedia && window.matchMedia('(any-pointer: coarse)').matches)
    );
  })();

  function prefersReducedMotion() {
    try {
      return Boolean(
        global.matchMedia &&
          global.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (_) {
      return false;
    }
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hexToRgb01(hex, fallback) {
    const fb = fallback || [0.98, 0.80, 0.08];
    if (!hex || typeof hex !== 'string') return fb.slice();
    let s = hex.trim().replace('#', '');
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    if (!/^[0-9a-fA-F]{6}$/.test(s)) return fb.slice();
    const n = parseInt(s, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function hashString(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || 'max');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function resolveImgUrl(rel) {
    if (!rel) return '';
    if (global.LabCards && typeof global.LabCards.resolveImg === 'function') {
      return global.LabCards.resolveImg(rel);
    }
    const inSubdir = typeof location !== 'undefined' && /\/games\//.test(location.pathname);
    return (inSubdir ? '../' : '') + rel;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ==========================================================================
   * 1. 10 大主题 3D 雕塑默认配置 & 单卡个性化解析
   * ======================================================================== */
  const THEME_3D_DEFAULTS = {
    labrador: {
      sculptureTitle: '正义金盾探照圣坛',
      crystalColor: '#FACC15',
      energyColor: '#38BDF8',
      accentColor: '#F59E0B',
      orbitCount: 5,
      ringTilt: 0.24,
      crownStyle: 'shield',
      spinSpeed: 1.0,
    },
    teenieping: {
      sculptureTitle: '红宝石圣心羽翼圣坛',
      crystalColor: '#FB7185',
      energyColor: '#F472B6',
      accentColor: '#FDE047',
      orbitCount: 6,
      ringTilt: 0.30,
      crownStyle: 'heart',
      spinSpeed: 1.05,
    },
    pawpatrol: {
      sculptureTitle: '汪汪三色超能徽章圣坛',
      crystalColor: '#3B82F6',
      energyColor: '#EF4444',
      accentColor: '#FACC15',
      orbitCount: 6,
      ringTilt: 0.28,
      crownStyle: 'badge',
      spinSpeed: 1.15,
    },
    disney: {
      sculptureTitle: '童话水晶尖塔皇冠圣坛',
      crystalColor: '#7DD3FC',
      energyColor: '#C084FC',
      accentColor: '#E0F2FE',
      orbitCount: 6,
      ringTilt: 0.22,
      crownStyle: 'spire',
      spinSpeed: 0.92,
    },
    sanrio: {
      sculptureTitle: '云端珍珠缎带幻彩圣坛',
      crystalColor: '#F9A8D4',
      energyColor: '#93C5FD',
      accentColor: '#FEF08A',
      orbitCount: 6,
      ringTilt: 0.20,
      crownStyle: 'ribbon',
      spinSpeed: 0.88,
    },
    mylittlepony: {
      sculptureTitle: '六维和谐彩虹晶柱圣坛',
      crystalColor: '#C084FC',
      energyColor: '#F472B6',
      accentColor: '#38BDF8',
      orbitCount: 6,
      ringTilt: 0.26,
      crownStyle: 'star',
      spinSpeed: 0.96,
    },
    peppapig: {
      sculptureTitle: '金阳彩虹水滴乐园圣坛',
      crystalColor: '#FBBF24',
      energyColor: '#F472B6',
      accentColor: '#38BDF8',
      orbitCount: 5,
      ringTilt: 0.18,
      crownStyle: 'sun',
      spinSpeed: 0.90,
    },
    bluey: {
      sculptureTitle: '跃动红气球星棱柱圣坛',
      crystalColor: '#38BDF8',
      energyColor: '#EF4444',
      accentColor: '#FACC15',
      orbitCount: 5,
      ringTilt: 0.34,
      crownStyle: 'balloon',
      spinSpeed: 1.08,
    },
    superwings: {
      sculptureTitle: '环球超音速星轨仪圣坛',
      crystalColor: '#EF4444',
      energyColor: '#38BDF8',
      accentColor: '#FACC15',
      orbitCount: 4,
      ringTilt: 0.36,
      crownStyle: 'globe',
      spinSpeed: 1.24,
    },
    ultraman: {
      sculptureTitle: '迪迦金字塔光能计时器圣坛',
      crystalColor: '#38BDF8',
      energyColor: '#FACC15',
      accentColor: '#A855F7',
      orbitCount: 6,
      ringTilt: 0.30,
      crownStyle: 'timer',
      spinSpeed: 1.15,
    },
  };

  function resolveMaxConfig(card, pack, opts) {
    const o = opts || {};
    const packId = (card && card.packId) || (pack && pack.id) || 'disney';
    const base = THEME_3D_DEFAULTS[packId] || THEME_3D_DEFAULTS.disney;

    let regMeta = o.maxMeta || (card && card.maxMeta) || null;
    if (
      !regMeta &&
      card &&
      global.LabMaxRegistry &&
      typeof global.LabMaxRegistry.getMeta === 'function'
    ) {
      try {
        regMeta = global.LabMaxRegistry.getMeta(card.id) || null;
      } catch (_) {
        regMeta = null;
      }
    }

    const m3 = (regMeta && regMeta.model3d) || {};
    const visualAccent = card && card.visual && card.visual.accentColor;
    const seed = hashString((card && card.id) || packId);
    const seedUnit = (seed % 1000) / 1000;

    const crystalHex = m3.crystalColor || visualAccent || base.crystalColor;
    const energyHex = m3.energyColor || base.energyColor;
    const accentHex = m3.accentColor || visualAccent || base.accentColor;
    const orbitCount = clamp(
      Number(m3.orbitCount || base.orbitCount || 5),
      3,
      9
    );
    const ringTilt =
      typeof m3.ringTilt === 'number' && Number.isFinite(m3.ringTilt)
        ? m3.ringTilt
        : base.ringTilt + (seedUnit - 0.5) * 0.12;
    const spinSpeed = clamp(
      typeof m3.spinSpeed === 'number' && Number.isFinite(m3.spinSpeed)
        ? m3.spinSpeed
        : base.spinSpeed * (0.9 + seedUnit * 0.22),
      0.45,
      2.2
    );

    return {
      packId,
      seed,
      seedUnit,
      maxTitle:
        (regMeta && regMeta.maxTitle) ||
        `${(card && card.name) || '传奇角色'} · 殿堂 MAX`,
      maxLine:
        (regMeta && (regMeta.maxLine || regMeta.voiceLine)) ||
        (card && card.line) ||
        '',
      sculptureTitle:
        (m3 && m3.sculptureTitle) || base.sculptureTitle,
      crownStyle: m3.crownStyle || base.crownStyle,
      crystalHex,
      energyHex,
      accentHex,
      crystalRgb: hexToRgb01(crystalHex, [0.98, 0.80, 0.08]),
      energyRgb: hexToRgb01(energyHex, [0.22, 0.74, 0.97]),
      accentRgb: hexToRgb01(accentHex, [0.96, 0.62, 0.04]),
      orbitCount,
      ringTilt,
      spinSpeed,
      rawMeta: regMeta,
    };
  }

  /* ==========================================================================
   * 2. 轻量零依赖 3D 矩阵与向量数学库 (Mat4 / Vec3)
   * ======================================================================== */
  const Mat4 = {
    create() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    identity(out) {
      out.fill(0);
      out[0] = out[5] = out[10] = out[15] = 1;
      return out;
    },
    perspective(out, fovyRad, aspect, near, far) {
      const f = 1.0 / Math.tan(fovyRad * 0.5);
      const nf = 1 / (near - far);
      out.fill(0);
      out[0] = f / Math.max(0.1, aspect);
      out[5] = f;
      out[10] = (far + near) * nf;
      out[11] = -1;
      out[14] = 2 * far * near * nf;
      return out;
    },
    lookAt(out, eye, center, up) {
      let zx = eye[0] - center[0];
      let zy = eye[1] - center[1];
      let zz = eye[2] - center[2];
      let zl = Math.hypot(zx, zy, zz) || 1;
      zx /= zl; zy /= zl; zz /= zl;

      let xx = up[1] * zz - up[2] * zy;
      let xy = up[2] * zx - up[0] * zz;
      let xz = up[0] * zy - up[1] * zx;
      let xl = Math.hypot(xx, xy, xz) || 1;
      xx /= xl; xy /= xl; xz /= xl;

      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;

      out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
      out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
      out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
      out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
      out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
      out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
      out[15] = 1;
      return out;
    },
    multiply(out, a, b) {
      const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
      const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
      const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

      let b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
      out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

      b0 = b[4]; b1 = b[5]; b2 = b[6]; b3 = b[7];
      out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

      b0 = b[8]; b1 = b[9]; b2 = b[10]; b3 = b[11];
      out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

      b0 = b[12]; b1 = b[13]; b2 = b[14]; b3 = b[15];
      out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      return out;
    },
    // Compose T * Ry * Rx * Rz * S
    fromTRS(out, pos, rot, scl) {
      const tx = pos[0], ty = pos[1], tz = pos[2];
      const rx = rot[0], ry = rot[1], rz = rot[2];
      const sx = scl[0], sy = scl[1], sz = scl[2];

      const cx = Math.cos(rx), sxr = Math.sin(rx);
      const cy = Math.cos(ry), syr = Math.sin(ry);
      const cz = Math.cos(rz), szr = Math.sin(rz);

      // R = Ry * Rx * Rz
      const r00 = cy * cz + syr * sxr * szr;
      const r01 = -cy * szr + syr * sxr * cz;
      const r02 = syr * cx;

      const r10 = cx * szr;
      const r11 = cx * cz;
      const r12 = -sxr;

      const r20 = -syr * cz + cy * sxr * szr;
      const r21 = syr * szr + cy * sxr * cz;
      const r22 = cy * cx;

      out[0] = r00 * sx; out[1] = r10 * sx; out[2] = r20 * sx; out[3] = 0;
      out[4] = r01 * sy; out[5] = r11 * sy; out[6] = r21 * sy; out[7] = 0;
      out[8] = r02 * sz; out[9] = r12 * sz; out[10] = r22 * sz; out[11] = 0;
      out[12] = tx;      out[13] = ty;      out[14] = tz;      out[15] = 1;
      return out;
    },
    normalMat3(out, m) {
      const a00 = m[0], a01 = m[1], a02 = m[2];
      const a10 = m[4], a11 = m[5], a12 = m[6];
      const a20 = m[8], a21 = m[9], a22 = m[10];

      const b01 = a22 * a11 - a12 * a21;
      const b11 = -a22 * a10 + a12 * a20;
      const b21 = a21 * a10 - a11 * a20;
      let det = a00 * b01 + a01 * b11 + a02 * b21;
      if (Math.abs(det) < 1e-7) {
        out[0] = 1; out[1] = 0; out[2] = 0;
        out[3] = 0; out[4] = 1; out[5] = 0;
        out[6] = 0; out[7] = 0; out[8] = 1;
        return out;
      }
      det = 1.0 / det;
      out[0] = b01 * det;
      out[1] = (-a22 * a01 + a02 * a21) * det;
      out[2] = (a12 * a01 - a02 * a11) * det;
      out[3] = b11 * det;
      out[4] = (a22 * a00 - a02 * a20) * det;
      out[5] = (-a12 * a00 + a02 * a10) * det;
      out[6] = b21 * det;
      out[7] = (-a21 * a00 + a01 * a20) * det;
      out[8] = (a11 * a00 - a01 * a10) * det;
      return out;
    },
  };

  /* ==========================================================================
   * 3. 程序化 3D 几何体构建器（硬面晶棱 & 光滑曲面双模式）
   * ======================================================================== */
  function createMeshData() {
    return { pos: [], nor: [], uv: [], idx: [] };
  }

  function pushTri(m, a, b, c, uvA, uvB, uvC) {
    const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
    const acx = c[0] - a[0], acy = c[1] - a[1], acz = c[2] - a[2];
    let nx = aby * acz - abz * acy;
    let ny = abz * acx - abx * acz;
    let nz = abx * acy - aby * acx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;

    const base = m.pos.length / 3;
    m.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    m.nor.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    const ua = uvA || [0, 0], ub = uvB || [1, 0], uc = uvC || [0.5, 1];
    m.uv.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
    m.idx.push(base, base + 1, base + 2);
  }

  function finalizeMesh(m) {
    return {
      positions: new Float32Array(m.pos),
      normals: new Float32Array(m.nor),
      uvs: new Float32Array(m.uv),
      indices: new Uint16Array(m.idx),
      count: m.idx.length,
    };
  }

  function mergeMeshData(list, transforms) {
    const out = createMeshData();
    for (let k = 0; k < list.length; k++) {
      const src = list[k];
      const tr = transforms && transforms[k];
      const mat = tr ? Mat4.fromTRS(Mat4.create(), tr.pos || [0, 0, 0], tr.rot || [0, 0, 0], tr.scl || [1, 1, 1]) : null;
      const nmat = mat ? Mat4.normalMat3(new Float32Array(9), mat) : null;
      const base = out.pos.length / 3;
      const vCount = src.positions.length / 3;
      for (let i = 0; i < vCount; i++) {
        let px = src.positions[i * 3], py = src.positions[i * 3 + 1], pz = src.positions[i * 3 + 2];
        let nx = src.normals[i * 3], ny = src.normals[i * 3 + 1], nz = src.normals[i * 3 + 2];
        if (mat) {
          const x = mat[0] * px + mat[4] * py + mat[8] * pz + mat[12];
          const y = mat[1] * px + mat[5] * py + mat[9] * pz + mat[13];
          const z = mat[2] * px + mat[6] * py + mat[10] * pz + mat[14];
          px = x; py = y; pz = z;
          const rnx = nmat[0] * nx + nmat[3] * ny + nmat[6] * nz;
          const rny = nmat[1] * nx + nmat[4] * ny + nmat[7] * nz;
          const rnz = nmat[2] * nx + nmat[5] * ny + nmat[8] * nz;
          const nl = Math.hypot(rnx, rny, rnz) || 1;
          nx = rnx / nl; ny = rny / nl; nz = rnz / nl;
        }
        out.pos.push(px, py, pz);
        out.nor.push(nx, ny, nz);
        out.uv.push(src.uvs[i * 2], src.uvs[i * 2 + 1]);
      }
      for (let i = 0; i < src.indices.length; i++) {
        out.idx.push(base + src.indices[i]);
      }
    }
    return finalizeMesh(out);
  }

  // 圆角矩形轮廓点（逆时针，XY 平面）
  function roundedRectRing(w, h, r, segsPerCorner) {
    const hw = w * 0.5;
    const hh = h * 0.5;
    const cr = Math.min(r, hw * 0.9, hh * 0.9);
    const pts = [];
    const corners = [
      { cx: hw - cr, cy: hh - cr, a0: 0, a1: Math.PI * 0.5 },
      { cx: -hw + cr, cy: hh - cr, a0: Math.PI * 0.5, a1: Math.PI },
      { cx: -hw + cr, cy: -hh + cr, a0: Math.PI, a1: Math.PI * 1.5 },
      { cx: hw - cr, cy: -hh + cr, a0: Math.PI * 1.5, a1: TAU },
    ];
    for (let c = 0; c < 4; c++) {
      const cn = corners[c];
      for (let i = 0; i <= segsPerCorner; i++) {
        const a = lerp(cn.a0, cn.a1, i / segsPerCorner);
        pts.push([cn.cx + Math.cos(a) * cr, cn.cy + Math.sin(a) * cr]);
      }
    }
    return pts;
  }

  // 构建真实 3D 倒角金属流光收藏卡砖（返回正面、背面、倒角金属框三套独立网格）
  function buildBeveledCardSlab(w, h, d) {
    const bevel = 0.032;
    const cornerR = 0.125;
    const bezelW = 0.072;
    const segs = 6;
    const hz = d * 0.5;

    const rOuter = roundedRectRing(w, h, cornerR, segs);
    const rChamfer = roundedRectRing(w - bevel * 2, h - bevel * 2, Math.max(0.04, cornerR - bevel), segs);
    const rLipTop = roundedRectRing(w - bezelW * 1.4, h - bezelW * 1.4, Math.max(0.03, cornerR - bezelW * 0.7), segs);
    const rWindow = roundedRectRing(w - bezelW * 2.0, h - bezelW * 2.0, Math.max(0.025, cornerR - bezelW), segs);
    const N = rOuter.length;

    // 1. 金属倒角边框 + 侧面厚度 + 前面微凸奢华卡槽
    const frameM = createMeshData();
    const stitchBand = (ringA, zA, ringB, zB) => {
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        const p0 = [ringA[i][0], ringA[i][1], zA];
        const p1 = [ringA[j][0], ringA[j][1], zA];
        const p2 = [ringB[j][0], ringB[j][1], zB];
        const p3 = [ringB[i][0], ringB[i][1], zB];
        pushTri(frameM, p0, p1, p2);
        pushTri(frameM, p0, p2, p3);
      }
    };
    // 侧面竖壁（从背面斜角边缘连到正面斜角边缘）
    stitchBand(rOuter, -hz + bevel * 0.75, rOuter, hz - bevel * 0.75);
    // 正面外斜倒角
    stitchBand(rOuter, hz - bevel * 0.75, rChamfer, hz + 0.008);
    // 正面金属凸棱顶面
    stitchBand(rChamfer, hz + 0.008, rLipTop, hz + 0.015);
    // 正面内斜入画框
    stitchBand(rLipTop, hz + 0.015, rWindow, hz + 0.002);
    // 背面外斜倒角
    stitchBand(rChamfer, -hz, rOuter, -hz + bevel * 0.75);
    // 背面细金内框
    stitchBand(rWindow, -hz - 0.002, rChamfer, -hz);

    // 2. 正面全息实景卡面（精确平面 UV）
    const frontM = createMeshData();
    const fw = w - bezelW * 2.0;
    const fh = h - bezelW * 2.0;
    const fz = hz + 0.002;
    frontM.pos.push(0, 0, fz);
    frontM.nor.push(0, 0, 1);
    frontM.uv.push(0.5, 0.5);
    for (let i = 0; i < N; i++) {
      const px = rWindow[i][0], py = rWindow[i][1];
      frontM.pos.push(px, py, fz);
      frontM.nor.push(0, 0, 1);
      frontM.uv.push((px / fw) + 0.5, (py / fh) + 0.5);
    }
    for (let i = 0; i < N; i++) {
      const next = (i + 1) % N;
      frontM.idx.push(0, 1 + i, 1 + next);
    }

    // 3. 背面黑曜金皇家 MAX 徽印面（面向 -Z，从背面正看无镜像）
    const backM = createMeshData();
    const bz = -hz - 0.002;
    backM.pos.push(0, 0, bz);
    backM.nor.push(0, 0, -1);
    backM.uv.push(0.5, 0.5);
    for (let i = 0; i < N; i++) {
      const px = rWindow[i][0], py = rWindow[i][1];
      backM.pos.push(px, py, bz);
      backM.nor.push(0, 0, -1);
      // 背面观看时 +X 在左、-X 在右，保证正像不反转
      backM.uv.push(0.5 - (px / fw), (py / fh) + 0.5);
    }
    for (let i = 0; i < N; i++) {
      const next = (i + 1) % N;
      backM.idx.push(0, 1 + next, 1 + i);
    }

    return {
      frame: finalizeMesh(frameM),
      front: finalizeMesh(frontM),
      back: finalizeMesh(backM),
    };
  }

  // 构建平面四边形（用于角色体积浮雕层、投射阴影与圣坛符文盘）
  function buildQuad(w, h, facingZ) {
    const hw = w * 0.5, hh = h * 0.5;
    const nz = facingZ < 0 ? -1 : 1;
    const m = createMeshData();
    if (nz > 0) {
      m.pos.push(-hw, -hh, 0, hw, -hh, 0, hw, hh, 0, -hw, hh, 0);
      m.nor.push(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1);
      m.uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      m.idx.push(0, 1, 2, 0, 2, 3);
    } else {
      m.pos.push(hw, -hh, 0, -hw, -hh, 0, -hw, hh, 0, hw, hh, 0);
      m.nor.push(0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1);
      m.uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      m.idx.push(0, 1, 2, 0, 2, 3);
    }
    return finalizeMesh(m);
  }

  // 旋转体（圣坛底座、尖塔、水滴、红气球、探照光锥、宝石杯）
  function buildLathe(profile, segments, faceted) {
    const m = createMeshData();
    const rings = profile.length;
    if (faceted) {
      for (let i = 0; i < rings - 1; i++) {
        const [r0, y0] = profile[i];
        const [r1, y1] = profile[i + 1];
        for (let s = 0; s < segments; s++) {
          const a0 = (s / segments) * TAU;
          const a1 = ((s + 1) / segments) * TAU;
          const c0 = Math.cos(a0), s0 = Math.sin(a0);
          const c1 = Math.cos(a1), s1 = Math.sin(a1);
          const p00 = [r0 * c0, y0, r0 * s0];
          const p10 = [r0 * c1, y0, r0 * s1];
          const p11 = [r1 * c1, y1, r1 * s1];
          const p01 = [r1 * c0, y1, r1 * s0];
          if (r0 > 1e-4) pushTri(m, p00, p01, p10);
          if (r1 > 1e-4) pushTri(m, p10, p01, p11);
        }
      }
      return finalizeMesh(m);
    }

    for (let i = 0; i < rings; i++) {
      const [r, y] = profile[i];
      const prev = profile[Math.max(0, i - 1)];
      const next = profile[Math.min(rings - 1, i + 1)];
      const dr = next[0] - prev[0];
      const dy = next[1] - prev[1];
      // 外法线方向
      let nRad = dy;
      let nY = -dr;
      const nl = Math.hypot(nRad, nY) || 1;
      nRad /= nl; nY /= nl;

      for (let s = 0; s <= segments; s++) {
        const u = s / segments;
        const a = u * TAU;
        const ca = Math.cos(a), sa = Math.sin(a);
        m.pos.push(r * ca, y, r * sa);
        m.nor.push(nRad * ca, nY, nRad * sa);
        m.uv.push(u, i / Math.max(1, rings - 1));
      }
    }
    const stride = segments + 1;
    for (let i = 0; i < rings - 1; i++) {
      for (let s = 0; s < segments; s++) {
        const a = i * stride + s;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        m.idx.push(a, c, b, b, c, d);
      }
    }
    return finalizeMesh(m);
  }

  // 多面切工宝石（四角皇冠宝石、红宝石之心、迪迦彩色计时器、六角和谐晶柱）
  function buildGem(radius, topH, botH, sides, crownRatio) {
    const cr = crownRatio == null ? 0.56 : crownRatio;
    const m = createMeshData();
    const topCenter = [0, topH, 0];
    const botCenter = [0, -botH, 0];
    const midY = topH * 0.25;
    for (let s = 0; s < sides; s++) {
      const a0 = (s / sides) * TAU;
      const a1 = ((s + 1) / sides) * TAU;
      const g0 = [Math.cos(a0) * radius, midY, Math.sin(a0) * radius];
      const g1 = [Math.cos(a1) * radius, midY, Math.sin(a1) * radius];
      const t0 = [Math.cos(a0) * radius * cr, topH, Math.sin(a0) * radius * cr];
      const t1 = [Math.cos(a1) * radius * cr, topH, Math.sin(a1) * radius * cr];
      // 台面
      pushTri(m, topCenter, t1, t0);
      // 冠部斜棱
      pushTri(m, t0, t1, g1);
      pushTri(m, t0, g1, g0);
      // 底部亭棱
      pushTri(m, g0, g1, botCenter);
    }
    return finalizeMesh(m);
  }

  // 真 3D 凸脊星形（安全警长五角警星、和谐六角星、布鲁伊棱柱星）
  function buildStar3D(points, outerR, innerR, thickness) {
    const m = createMeshData();
    const ring = [];
    const total = points * 2;
    for (let i = 0; i < total; i++) {
      const a = (i / total) * TAU + Math.PI * 0.5;
      const r = i % 2 === 0 ? outerR : innerR;
      ring.push([Math.cos(a) * r, Math.sin(a) * r, 0]);
    }
    const frontTip = [0, 0, thickness];
    const backTip = [0, 0, -thickness];
    for (let i = 0; i < total; i++) {
      const next = (i + 1) % total;
      pushTri(m, frontTip, ring[i], ring[next]);
      pushTri(m, backTip, ring[next], ring[i]);
    }
    return finalizeMesh(m);
  }

  // 2D 任意凸/星状多边形 3D 倒角挤出（盾牌、红心、天使羽翼、缎带蝴蝶结、超音速机翼）
  function buildExtrudedPolygon(pts2D, depth, bevelScale) {
    const m = createMeshData();
    const n = pts2D.length;
    // 自动归一化为逆时针轮廓，确保所有挤出正面/侧壁法线严格朝外
    let signedArea = 0;
    for (let i = 0; i < n; i++) {
      const a = pts2D[i];
      const b = pts2D[(i + 1) % n];
      signedArea += a[0] * b[1] - b[0] * a[1];
    }
    const ring = signedArea < 0 ? pts2D.slice().reverse() : pts2D;
    const hz = depth * 0.5;
    const bs = bevelScale == null ? 0.84 : bevelScale;
    let cx = 0, cy = 0;
    for (let i = 0; i < n; i++) {
      cx += ring[i][0];
      cy += ring[i][1];
    }
    cx /= n; cy /= n;

    const frontCenter = [cx, cy, hz * 1.15];
    const backCenter = [cx, cy, -hz * 1.15];

    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const a = ring[i], b = ring[j];
      const ai = [lerp(cx, a[0], bs), lerp(cy, a[1], bs)];
      const bi = [lerp(cx, b[0], bs), lerp(cy, b[1], bs)];

      const fa = [a[0], a[1], hz * 0.62];
      const fb = [b[0], b[1], hz * 0.62];
      const ba = [a[0], a[1], -hz * 0.62];
      const bb = [b[0], b[1], -hz * 0.62];

      const fia = [ai[0], ai[1], hz];
      const fib = [bi[0], bi[1], hz];
      const bia = [ai[0], ai[1], -hz];
      const bib = [bi[0], bi[1], -hz];

      // 侧边厚壁
      pushTri(m, ba, bb, fb);
      pushTri(m, ba, fb, fa);
      // 正面斜边 + 凸脊面
      pushTri(m, fa, fb, fib);
      pushTri(m, fa, fib, fia);
      pushTri(m, frontCenter, fia, fib);
      // 背面斜边 + 凸脊面
      pushTri(m, bb, ba, bia);
      pushTri(m, bb, bia, bib);
      pushTri(m, backCenter, bib, bia);
    }
    return finalizeMesh(m);
  }

  // 圆环 / 彩虹弧拱 (arcAngle = TAU 为整环，Math.PI 为半圆彩虹拱)
  function buildTorus(majorR, minorR, majorSegs, minorSegs, arcAngle, startAngle) {
    const m = createMeshData();
    const arc = arcAngle == null ? TAU : arcAngle;
    const aStart = startAngle == null ? 0 : startAngle;
    for (let i = 0; i <= majorSegs; i++) {
      const u = i / majorSegs;
      const theta = aStart + u * arc;
      const ct = Math.cos(theta), st = Math.sin(theta);
      for (let j = 0; j <= minorSegs; j++) {
        const v = j / minorSegs;
        const phi = v * TAU;
        const cp = Math.cos(phi), sp = Math.sin(phi);
        const r = majorR + minorR * cp;
        m.pos.push(r * ct, minorR * sp, r * st);
        m.nor.push(cp * ct, sp, cp * st);
        m.uv.push(u, v);
      }
    }
    const stride = minorSegs + 1;
    for (let i = 0; i < majorSegs; i++) {
      for (let j = 0; j < minorSegs; j++) {
        const a = i * stride + j;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        m.idx.push(a, b, c, b, d, c);
      }
    }
    return finalizeMesh(m);
  }

  // 沿 3D 空间曲线扫掠管体（迪迦双螺旋能量环、天使羽翼流光弧、缎带飘带、气球波浪绳）
  function buildTubeCurve(points, radius, radialSegs, taperEnds) {
    const m = createMeshData();
    const n = points.length;
    for (let i = 0; i < n; i++) {
      const p = points[i];
      const prev = points[Math.max(0, i - 1)];
      const next = points[Math.min(n - 1, i + 1)];
      let tx = next[0] - prev[0], ty = next[1] - prev[1], tz = next[2] - prev[2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl; ty /= tl; tz /= tl;

      let ux = 0, uy = 1, uz = 0;
      if (Math.abs(ty) > 0.92) { ux = 1; uy = 0; uz = 0; }
      let nx = ty * uz - tz * uy;
      let ny = tz * ux - tx * uz;
      let nz = tx * uy - ty * ux;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;

      const bx = ty * nz - tz * ny;
      const by = tz * nx - tx * nz;
      const bz = tx * ny - ty * nx;

      const u = i / Math.max(1, n - 1);
      const rScale = taperEnds ? Math.sin(u * Math.PI) * 0.85 + 0.15 : 1.0;
      const rad = radius * rScale;

      for (let j = 0; j <= radialSegs; j++) {
        const phi = (j / radialSegs) * TAU;
        const cp = Math.cos(phi), sp = Math.sin(phi);
        const vx = nx * cp + bx * sp;
        const vy = ny * cp + by * sp;
        const vz = nz * cp + bz * sp;
        m.pos.push(p[0] + vx * rad, p[1] + vy * rad, p[2] + vz * rad);
        m.nor.push(vx, vy, vz);
        m.uv.push(u, j / radialSegs);
      }
    }
    const stride = radialSegs + 1;
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < radialSegs; j++) {
        const a = i * stride + j;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        m.idx.push(a, c, b, b, c, d);
      }
    }
    return finalizeMesh(m);
  }

  // 球体（可切换晶面低模或顺滑光泽球）
  function buildSphere(radius, latSegs, lonSegs, faceted) {
    const profile = [];
    for (let i = 0; i <= latSegs; i++) {
      const phi = -Math.PI * 0.5 + (i / latSegs) * Math.PI;
      profile.push([Math.cos(phi) * radius, Math.sin(phi) * radius]);
    }
    return buildLathe(profile, lonSegs, !!faceted);
  }

  // 双尖六角/八角晶柱（小马宝莉和谐晶柱、冰雪八面体）
  function buildCrystalPillar(radius, bodyH, tipH, sides) {
    const half = bodyH * 0.5;
    return buildLathe(
      [
        [0.001, -half - tipH],
        [radius, -half],
        [radius, half],
        [0.001, half + tipH],
      ],
      sides || 6,
      true
    );
  }

  // 四面古金字塔（奥特曼迪迦金字塔圣坛）
  function buildPyramid(baseRadius, height, sides) {
    return buildLathe(
      [
        [0.001, 0],
        [baseRadius, 0],
        [baseRadius * 0.94, height * 0.08],
        [baseRadius * 0.14, height],
        [0.001, height],
      ],
      sides || 4,
      true
    );
  }

  /* ==========================================================================
   * 4. 6 套自定义 GLSL 着色器源码（100% WebGL1 兼容，全平台无报错）
   * ======================================================================== */

  // Program A: 彩虹棱镜钻石全息正面卡面着色器
  const VS_CARD_FRONT = `
    attribute vec3 aPos;
    attribute vec3 aNor;
    attribute vec2 aUv;
    uniform mat4 uModel;
    uniform mat4 uViewProj;
    uniform mat3 uNormalMat;
    varying vec2 vUv;
    varying vec3 vWorldPos;
    varying vec3 vWorldNor;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vWorldNor = normalize(uNormalMat * aNor);
      vUv = aUv;
      gl_Position = uViewProj * wp;
    }
  `;

  const FS_CARD_FRONT = `
    precision mediump float;
    uniform sampler2D uSceneTex;
    uniform vec3 uCamPos;
    uniform float uTime;
    uniform float uPulse;
    uniform vec3 uAccent;
    uniform vec3 uEnergy;
    uniform vec3 uCrystal;
    varying vec2 vUv;
    varying vec3 vWorldPos;
    varying vec3 vWorldNor;

    vec3 rainbow(float t) {
      return 0.55 + 0.45 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
    }

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    void main() {
      vec3 N = normalize(vWorldNor);
      vec3 V = normalize(uCamPos - vWorldPos);
      float ndv = clamp(dot(N, V), 0.0, 1.0);
      float fresnel = pow(1.0 - ndv, 2.35);

      vec3 texCol = texture2D(uSceneTex, vUv).rgb;
      // 柔和暗角电影质感，突出前景 3D 浮雕角色
      vec2 centered = vUv - 0.5;
      float vig = smoothstep(0.76, 0.24, length(centered * vec2(1.05, 0.92)));
      vec3 baseCol = texCol * (0.72 + 0.34 * vig);
      // 底部微微加深便于层次承托
      baseCol *= mix(0.68, 1.02, smoothstep(0.0, 0.36, vUv.y));

      // 视角驱动棱镜虹彩干涉
      float anglePhase = dot(V.xy, vec2(1.15, 0.85)) + vUv.x * 0.72 + vUv.y * 0.54 + uTime * 0.14;
      vec3 prism = rainbow(anglePhase);
      vec3 tintedPrism = mix(prism, mix(uEnergy, uAccent, 0.5), 0.35);
      float holoStrength = (0.14 + 0.38 * fresnel + uPulse * 0.36);

      // 微钻石晶格闪粉（随视角闪烁）
      vec2 gridUv = vUv * vec2(26.0, 38.0);
      vec2 cellId = floor(gridUv);
      vec2 cellF = fract(gridUv) - 0.5;
      float diamond = smoothstep(0.32, 0.04, abs(cellF.x) + abs(cellF.y));
      float h = hash21(cellId);
      float sparkleWave = pow(max(0.0, sin(h * 38.0 + dot(V.xy, vec2(9.0, 7.0)) + uTime * 2.4)), 14.0);
      float sparkle = diamond * sparkleWave * step(0.55, h);

      // 流动对角镜面扫光
      float diag = vUv.x * 0.82 + vUv.y * 0.58 - fract(uTime * 0.22 + dot(V.xy, vec2(0.28, -0.18))) * 2.2 + 0.55;
      float gleam = exp(-diag * diag * 42.0) * (0.34 + 0.48 * (1.0 - ndv) + uPulse * 0.45);

      // 内框微细金线装饰
      float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
      float innerLine = smoothstep(0.028, 0.020, abs(edgeDist - 0.032)) * 0.65;

      vec3 col = baseCol;
      col += tintedPrism * holoStrength * (0.45 + 0.55 * (1.0 - vig * 0.35));
      col += mix(vec3(1.0), uAccent, 0.35) * sparkle * (0.95 + uPulse * 0.9);
      col += mix(vec3(1.0, 0.97, 0.88), uEnergy, 0.25) * gleam;
      col += mix(uAccent, vec3(1.0, 0.95, 0.72), 0.5) * innerLine * (0.65 + 0.45 * fresnel);
      col += uCrystal * fresnel * (0.28 + uPulse * 0.4);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // Program B: 黑曜金皇家 MAX 卡背程序化蚀刻着色器
  const FS_CARD_BACK = `
    precision mediump float;
    uniform vec3 uCamPos;
    uniform float uTime;
    uniform float uPulse;
    uniform vec3 uAccent;
    uniform vec3 uEnergy;
    uniform vec3 uCrystal;
    varying vec2 vUv;
    varying vec3 vWorldPos;
    varying vec3 vWorldNor;

    void main() {
      vec3 N = normalize(vWorldNor);
      vec3 V = normalize(uCamPos - vWorldPos);
      float ndv = clamp(dot(N, V), 0.0, 1.0);
      float fresnel = pow(1.0 - ndv, 2.2);

      vec2 p = (vUv - 0.5) * vec2(1.0, 1.42);
      float r = length(p);
      float ang = atan(p.y, p.x);

      // 深邃黑曜石径向底色 + 主题暗光
      vec3 obsidian = mix(vec3(0.04, 0.035, 0.08), vec3(0.11, 0.08, 0.20) + uEnergy * 0.09, smoothstep(0.85, 0.05, r));

      // 双层皇家金边纹框
      vec2 bd = abs(vUv - 0.5);
      float box = max(bd.x * 1.0, bd.y * 0.98);
      float outerTrim = smoothstep(0.012, 0.002, abs(box - 0.455));
      float innerTrim = smoothstep(0.008, 0.001, abs(box - 0.415));

      // 同心星盘轨道 + 八芒皇家 MAX 星印
      float ring1 = smoothstep(0.010, 0.002, abs(r - 0.34));
      float ring2 = smoothstep(0.007, 0.0015, abs(r - 0.24));
      float ticks = smoothstep(0.009, 0.002, abs(r - 0.29)) * step(0.15, cos(ang * 24.0 + uTime * 0.4));

      float starAng = ang - uTime * 0.18;
      float starR = 0.215 + 0.115 * cos(starAng * 8.0);
      float starEdge = smoothstep(0.014, 0.002, abs(r - starR));
      float starFill = smoothstep(starR + 0.01, starR - 0.04, r) * 0.18;

      // 中心钻石徽记
      float dCore = abs(p.x) * 1.25 + abs(p.y) * 0.95;
      float gemEdge = smoothstep(0.012, 0.002, abs(dCore - 0.115));
      float gemGlow = smoothstep(0.13, 0.0, dCore) * (0.55 + 0.25 * sin(uTime * 2.6) + uPulse * 0.45);

      // 流动金箔视角扫光
      float sheenCoord = vUv.x * 0.75 - vUv.y * 0.55 + dot(V.xy, vec2(0.55, 0.35)) + uTime * 0.14;
      float sheen = pow(0.5 + 0.5 * sin(sheenCoord * 6.28318), 6.0);

      vec3 goldCol = mix(vec3(0.95, 0.76, 0.24), vec3(1.0, 0.95, 0.68), sheen * 0.65 + fresnel * 0.35);
      goldCol = mix(goldCol, uAccent, 0.28);

      float etchMask = clamp(outerTrim + innerTrim * 0.8 + ring1 + ring2 * 0.75 + ticks * 0.7 + starEdge + gemEdge, 0.0, 1.0);

      vec3 col = obsidian;
      col += uEnergy * starFill * (0.65 + fresnel);
      col += mix(uEnergy, uCrystal, 0.5) * gemGlow * 0.7;
      col = mix(col, goldCol * (1.05 + uPulse * 0.45), etchMask);
      col += mix(goldCol, uEnergy, 0.45) * fresnel * (0.42 + uPulse * 0.45);
      col += vec3(1.0, 0.96, 0.84) * sheen * (0.09 + 0.14 * etchMask);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // Program C1: 角色体积挤出浮雕金边层（7 层叠压形成真物理立体厚雕，360° 侧面/背面皆有质感）
  const VS_CHAR_SLICE = `
    attribute vec3 aPos;
    attribute vec2 aUv;
    uniform mat4 uModel;
    uniform mat4 uViewProj;
    varying vec2 vUv;
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vUv = aUv;
      gl_Position = uViewProj * wp;
    }
  `;

  const FS_CHAR_SLICE = `
    precision mediump float;
    uniform sampler2D uCharTex;
    uniform vec3 uCamPos;
    uniform float uSliceT;
    uniform float uTime;
    uniform float uPulse;
    uniform vec3 uAccent;
    uniform vec3 uEnergy;
    varying vec2 vUv;
    varying vec3 vWorldPos;

    void main() {
      vec4 c = texture2D(uCharTex, vUv);
      if (c.a < 0.36) discard;

      // 4 方向透明梯度探测角色轮廓外缘，打造立体鎏金浮雕侧壁
      float px = 0.0085;
      float aL = texture2D(uCharTex, vUv + vec2(-px, 0.0)).a;
      float aR = texture2D(uCharTex, vUv + vec2( px, 0.0)).a;
      float aU = texture2D(uCharTex, vUv + vec2(0.0,  px)).a;
      float aD = texture2D(uCharTex, vUv + vec2(0.0, -px)).a;
      float minN = min(min(aL, aR), min(aU, aD));
      float rim = clamp((c.a - minN) * 2.2, 0.0, 1.0);

      vec3 V = normalize(uCamPos - vWorldPos);
      float sheen = 0.55 + 0.45 * sin(vUv.y * 9.0 + vUv.x * 5.0 + uTime * 1.8 + V.x * 4.0);

      vec3 goldDark = vec3(0.46, 0.33, 0.10);
      vec3 goldBright = mix(vec3(1.0, 0.90, 0.52), uAccent, 0.32);
      vec3 col = mix(goldDark, goldBright, 0.35 + 0.45 * uSliceT + 0.25 * sheen);
      col = mix(col, mix(vec3(1.0, 0.98, 0.85), uEnergy, 0.35), rim * 0.72);
      col += uEnergy * uPulse * (0.28 + 0.45 * rim);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // Program C2: 角色正面高清主立像着色器（100% 还原官方透明原图 + 动态轮廓边光）
  const FS_CHAR_HERO = `
    precision mediump float;
    uniform sampler2D uCharTex;
    uniform vec3 uCamPos;
    uniform float uTime;
    uniform float uPulse;
    uniform vec3 uEnergy;
    uniform vec3 uAccent;
    varying vec2 vUv;
    varying vec3 vWorldPos;

    void main() {
      vec4 c = texture2D(uCharTex, vUv);
      if (c.a < 0.04) discard;

      float px = 0.007;
      float aL = texture2D(uCharTex, vUv + vec2(-px, 0.0)).a;
      float aR = texture2D(uCharTex, vUv + vec2( px, 0.0)).a;
      float aU = texture2D(uCharTex, vUv + vec2(0.0,  px)).a;
      float aD = texture2D(uCharTex, vUv + vec2(0.0, -px)).a;
      float rim = clamp((c.a - min(min(aL, aR), min(aU, aD))) * 1.9, 0.0, 1.0);

      vec3 V = normalize(uCamPos - vWorldPos);
      float tiltRim = clamp(abs(V.x) * 0.85 + 0.28, 0.25, 1.0);

      // 保持角色原画绝对清晰，仅在外轮廓叠加精致立体边光与微弱流光
      float sweep = exp(-pow((vUv.x * 0.7 + vUv.y * 0.6) - fract(uTime * 0.19) * 2.4 + 0.6, 2.0) * 34.0);
      vec3 rimCol = mix(uAccent, uEnergy, 0.5 + 0.5 * sin(uTime * 1.6 + vUv.y * 4.0));
      vec3 col = c.rgb * (1.03 + 0.04 * tiltRim);
      col += rimCol * rim * (0.42 * tiltRim + uPulse * 0.55);
      col += vec3(1.0, 0.98, 0.92) * sweep * (0.12 + uPulse * 0.24);

      gl_FragColor = vec4(col, c.a);
    }
  `;

  // Program C3: 角色投射至卡面的柔和接触阴影
  const FS_CHAR_SHADOW = `
    precision mediump float;
    uniform sampler2D uCharTex;
    varying vec2 vUv;
    void main() {
      float px = 0.016;
      float a = texture2D(uCharTex, vUv).a * 0.36
              + texture2D(uCharTex, vUv + vec2( px,  0.0)).a * 0.16
              + texture2D(uCharTex, vUv + vec2(-px,  0.0)).a * 0.16
              + texture2D(uCharTex, vUv + vec2(0.0,   px)).a * 0.16
              + texture2D(uCharTex, vUv + vec2(0.0,  -px)).a * 0.16;
      float sh = a * 0.52;
      if (sh < 0.02) discard;
      gl_FragColor = vec4(0.02, 0.01, 0.06, sh);
    }
  `;

  // Program D: 金属 / 晶面宝石 / 3D 雕塑通用影棚三点光 + Fresnel 环境反射着色器
  const VS_SOLID = `
    attribute vec3 aPos;
    attribute vec3 aNor;
    attribute vec2 aUv;
    uniform mat4 uModel;
    uniform mat4 uViewProj;
    uniform mat3 uNormalMat;
    varying vec3 vWorldPos;
    varying vec3 vWorldNor;
    varying vec2 vUv;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vWorldNor = normalize(uNormalMat * aNor);
      vUv = aUv;
      gl_Position = uViewProj * wp;
    }
  `;

  const FS_SOLID = `
    precision mediump float;
    uniform vec3 uCamPos;
    uniform vec3 uBaseColor;
    uniform vec3 uEmissive;
    uniform vec3 uFresnelColor;
    uniform float uMetallic;
    uniform float uShininess;
    uniform float uFresnelPow;
    uniform float uAlpha;
    uniform float uTime;
    uniform float uPulse;
    varying vec3 vWorldPos;
    varying vec3 vWorldNor;
    varying vec2 vUv;

    void main() {
      vec3 N = normalize(vWorldNor);
      if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(uCamPos - vWorldPos);
      float ndv = clamp(dot(N, V), 0.0, 1.0);
      float fresnel = pow(1.0 - ndv, uFresnelPow);

      // 影棚三点布光：暖金主灯 + 冷蓝青轮廓灯 + 圣坛底部辉光
      vec3 L1 = normalize(vec3(2.4, 3.6, 3.2));
      vec3 L2 = normalize(vec3(-3.0, 1.4, -2.2));
      vec3 L3 = normalize(vec3(0.0, -2.5, 1.2));

      float d1 = max(dot(N, L1), 0.0);
      float d2 = max(dot(N, L2), 0.0);
      float d3 = max(dot(N, L3), 0.0);

      vec3 H1 = normalize(L1 + V);
      vec3 H2 = normalize(L2 + V);
      float s1 = pow(max(dot(N, H1), 0.0), uShininess);
      float s2 = pow(max(dot(N, H2), 0.0), max(12.0, uShininess * 0.6));

      // 程序化影棚柔光箱反射带（金属与切面宝石质感核心）
      vec3 R = reflect(-V, N);
      float envStrip = smoothstep(0.45, 0.92, sin(R.y * 4.5 + R.x * 2.2 + uTime * 0.35) * 0.5 + 0.5);
      float envTop = smoothstep(0.1, 0.85, R.y);
      vec3 envCol = mix(vec3(0.10, 0.11, 0.20), vec3(1.0, 0.97, 0.90), envTop * 0.6 + envStrip * 0.4);

      vec3 diff = uBaseColor * (0.24 + d1 * 0.82 + d2 * 0.28 + d3 * 0.22);
      vec3 metalRefl = envCol * mix(vec3(1.0), uBaseColor * 1.25, 0.65);
      vec3 col = mix(diff, diff * 0.42 + metalRefl * 0.85, uMetallic);

      vec3 specCol = mix(vec3(1.0), uBaseColor + 0.35, uMetallic * 0.65);
      col += specCol * (s1 * 1.15 + s2 * 0.42);
      col += uFresnelColor * fresnel * (0.58 + uPulse * 0.72);
      col += uEmissive * (0.85 + 0.18 * sin(uTime * 2.8) + uPulse * 0.95);

      gl_FragColor = vec4(col, uAlpha);
    }
  `;

  // Program E: 圣坛发光符文圆盘 + MAX 终极爆发冲击波着色器
  const FS_ALTAR_DISC = `
    precision mediump float;
    uniform float uTime;
    uniform float uPulse;
    uniform vec3 uAccent;
    uniform vec3 uEnergy;
    uniform vec3 uCrystal;
    varying vec2 vUv;

    void main() {
      vec2 p = vUv * 2.0 - 1.0;
      float r = length(p);
      if (r > 1.0) discard;
      float ang = atan(p.y, p.x);

      float outerRing = smoothstep(0.045, 0.008, abs(r - 0.86));
      float midRing = smoothstep(0.032, 0.006, abs(r - 0.62));
      float innerRing = smoothstep(0.028, 0.006, abs(r - 0.36));

      float runeTicks = smoothstep(0.05, 0.01, abs(r - 0.74)) * smoothstep(0.15, 0.75, sin(ang * 16.0 - uTime * 1.1));
      float octagram = smoothstep(0.035, 0.006, abs(r - (0.48 + 0.10 * cos(ang * 8.0 + uTime * 0.6))));
      float coreGlow = smoothstep(0.62, 0.0, r) * (0.36 + 0.12 * sin(uTime * 2.4));

      // MAX 终极爆发扩散冲击波
      float waveR = fract(1.0 - uPulse) * 1.05;
      float shock = uPulse * smoothstep(0.16, 0.01, abs(r - waveR)) * 1.5;

      vec3 col = uEnergy * (outerRing + runeTicks * 0.85 + coreGlow)
               + uAccent * (midRing + octagram + innerRing)
               + mix(vec3(1.0), uCrystal, 0.45) * shock;

      float alpha = clamp((outerRing + midRing + innerRing + runeTicks * 0.7 + octagram + coreGlow * 0.85 + shock) * smoothstep(1.0, 0.88, r), 0.0, 0.96);
      gl_FragColor = vec4(col, alpha);
    }
  `;

  // Program F: 3D 立体轨道星钻粒子云着色器 (GL_POINTS)
  const VS_PARTICLES = `
    attribute vec3 aOrbit;   // x: radius, y: baseAngle, z: yOffset
    attribute vec3 aMotion;  // x: speed, y: size, z: phase
    attribute vec3 aColor;
    uniform mat4 uViewProj;
    uniform float uTime;
    uniform float uPulse;
    uniform float uPixelRatio;
    varying vec3 vColor;
    varying float vTwinkle;
    void main() {
      float ang = aOrbit.y + uTime * aMotion.x * (1.0 + uPulse * 1.8);
      float rad = aOrbit.x + sin(uTime * 1.3 + aMotion.z) * 0.12 + uPulse * 0.52;
      float py = aOrbit.z + sin(uTime * 0.95 + aMotion.z * 1.7) * 0.22;
      vec3 pos = vec3(cos(ang) * rad, py, sin(ang) * rad);

      vec4 clip = uViewProj * vec4(pos, 1.0);
      gl_Position = clip;
      float depth = max(1.2, clip.w);
      vTwinkle = 0.48 + 0.52 * sin(uTime * 3.4 + aMotion.z * 6.0);
      vColor = aColor;
      gl_PointSize = clamp((aMotion.y * (0.85 + 0.35 * vTwinkle + uPulse * 0.55) * uPixelRatio * 4.2) / depth, 2.0, 32.0);
    }
  `;

  const FS_PARTICLES = `
    precision mediump float;
    varying vec3 vColor;
    varying float vTwinkle;
    void main() {
      vec2 p = gl_PointCoord * 2.0 - 1.0;
      // 精致四角钻石星芒（非模糊圆点）
      float ax = abs(p.x);
      float ay = abs(p.y);
      float diamond = smoothstep(0.95, 0.05, ax + ay);
      float crossStar = smoothstep(0.24, 0.0, ax * 1.9 + ay * 0.35) + smoothstep(0.24, 0.0, ay * 1.9 + ax * 0.35);
      float core = smoothstep(0.36, 0.0, length(p));
      float shape = clamp(diamond * 0.55 + crossStar * 0.55 + core * 0.9, 0.0, 1.0);
      if (shape < 0.03) discard;
      vec3 col = mix(vColor, vec3(1.0, 0.99, 0.95), core * 0.85);
      gl_FragColor = vec4(col, shape * (0.55 + 0.45 * vTwinkle));
    }
  `;

  /* ==========================================================================
   * 5. WebGL 编译、纹理安全加载（自动 2^N 画布适配 Mipmap）工具
   * ======================================================================== */
  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error('WebGL shader error: ' + log);
    }
    return sh;
  }

  function createProgram(gl, vsSrc, fsSrc, attribs, uniforms) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(prog);
      gl.deleteProgram(prog);
      throw new Error('WebGL program link error: ' + log);
    }
    const a = {};
    for (let i = 0; i < attribs.length; i++) {
      a[attribs[i]] = gl.getAttribLocation(prog, attribs[i]);
    }
    const u = {};
    for (let i = 0; i < uniforms.length; i++) {
      u[uniforms[i]] = gl.getUniformLocation(prog, uniforms[i]);
    }
    return { program: prog, a, u };
  }

  function uploadMesh(gl, mesh, trackBuffers) {
    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);

    const norBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, norBuf);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.STATIC_DRAW);

    const uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.uvs, gl.STATIC_DRAW);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

    trackBuffers.push(posBuf, norBuf, uvBuf, idxBuf);
    return { posBuf, norBuf, uvBuf, idxBuf, count: mesh.count };
  }

  function parseCssPercentPair(posStr) {
    if (!posStr || typeof posStr !== 'string') return [0.5, 0.42];
    const parts = posStr.trim().split(/\s+/);
    const parseOne = (s, def) => {
      if (!s) return def;
      if (s === 'left' || s === 'top') return 0.15;
      if (s === 'right' || s === 'bottom') return 0.85;
      if (s === 'center') return 0.5;
      const m = s.match(/(-?\d+(?:\.\d+)?)%/);
      if (m) return clamp(Number(m[1]) / 100, 0, 1);
      return def;
    };
    return [parseOne(parts[0], 0.5), parseOne(parts[1], 0.42)];
  }

  function createPlaceholderTexture(gl, cfg, isChar) {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (isChar) {
      ctx.clearRect(0, 0, size, size);
      const g = ctx.createRadialGradient(128, 124, 14, 128, 128, 92);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.55, cfg.crystalHex);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(128, 128, 86, 0, TAU);
      ctx.fill();
    } else {
      const g = ctx.createLinearGradient(0, 0, size, size);
      g.addColorStop(0, '#131126');
      g.addColorStop(0.5, cfg.energyHex);
      g.addColorStop(1, '#090814');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    // 立刻释放临时占位 2D 画布 backing store
    c.width = 0;
    c.height = 0;
    return tex;
  }

  function loadPOTTexture(gl, tex, url, opts, isAliveFn, pendingImages) {
    if (!url) return;
    const img = new Image();
    if (pendingImages) pendingImages.push(img);
    if (typeof location !== 'undefined' && /^https?:/.test(location.protocol)) {
      img.crossOrigin = 'anonymous';
    }
    img.decoding = 'async';
    img.onload = function () {
      img.onload = null;
      img.onerror = null;
      if (!isAliveFn()) return;
      const potSize = IS_COARSE_TOUCH ? 512 : 1024;
      const c = document.createElement('canvas');
      c.width = potSize;
      c.height = potSize;
      const ctx = c.getContext('2d');
      try {
        if (!ctx) return;
        ctx.clearRect(0, 0, potSize, potSize);

        const nw = img.naturalWidth || 512;
        const nh = img.naturalHeight || 512;

        if (opts.mode === 'scene') {
          // 按卡面宽高比精确 cover 裁切，绝不拉伸变形
          const cardAspect = opts.aspect || (1.416 / 2.076);
          const imgAspect = nw / Math.max(1, nh);
          const [fx, fy] = parseCssPercentPair(opts.scenePosition);
          let sx = 0, sy = 0, sw = nw, sh = nh;
          if (imgAspect > cardAspect) {
            sw = nh * cardAspect;
            sx = (nw - sw) * fx;
          } else {
            sh = nw / cardAspect;
            sy = (nh - sh) * fy;
          }
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, potSize, potSize);
        } else {
          // 角色透明原图：严格等比缩放并留 4% 安全透明边，0 畸变 + 0 边缘溢色
          const pad = potSize * 0.045;
          const avail = potSize - pad * 2;
          const s = Math.min(avail / nw, avail / nh);
          const dw = nw * s;
          const dh = nh * s;
          const dx = (potSize - dw) * 0.5;
          const dy = potSize - pad - dh;
          ctx.drawImage(img, dx, dy, dw, dh);
        }

        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
        if (typeof opts.onReady === 'function') opts.onReady();
      } catch (_) {
        // 离线 file:// 跨域污染时保持柔和占位纹理不崩溃
      } finally {
        c.width = 0;
        c.height = 0;
      }
    };
    img.onerror = function () {
      img.onload = null;
      img.onerror = null;
    };
    img.src = url;
  }

  /* ==========================================================================
   * 6. 10 大主题专属程序化 3D 雕塑工厂（含通用八角能量圣坛 + 10 套独立雕塑）
   * ======================================================================== */
  function buildThemeSculptures(gl, cfg, trackBuffers) {
    const nodes = [];
    const goldRgb = [0.97, 0.80, 0.28];
    const silverRgb = [0.88, 0.92, 0.98];
    const obsidianRgb = [0.11, 0.10, 0.19];
    const crystalRgb = cfg.crystalRgb;
    const energyRgb = cfg.energyRgb;
    const accentRgb = cfg.accentRgb;
    const spd = cfg.spinSpeed;
    const tilt = cfg.ringTilt;

    function addNode(meshData, mat, updateFn) {
      const gpu = uploadMesh(gl, meshData, trackBuffers);
      nodes.push({
        gpu,
        baseColor: mat.baseColor || goldRgb,
        emissive: mat.emissive || [0, 0, 0],
        fresnelColor: mat.fresnelColor || energyRgb,
        metallic: mat.metallic != null ? mat.metallic : 0.72,
        shininess: mat.shininess != null ? mat.shininess : 48.0,
        fresnelPow: mat.fresnelPow != null ? mat.fresnelPow : 2.4,
        alpha: mat.alpha != null ? mat.alpha : 1.0,
        additive: !!mat.additive,
        pos: [0, 0, 0],
        rot: [0, 0, 0],
        scl: [1, 1, 1],
        update: updateFn || null,
      });
    }

    // ---- A. 通用多层八角水晶能量圣坛底座（位于 y = -1.42，奥特曼升级为迪迦金字塔圣坛）----
    if (cfg.packId === 'ultraman') {
      // 迪迦古金字塔能量底座
      const pyr = buildPyramid(1.36, 0.42, 4);
      addNode(
        pyr,
        { baseColor: [0.88, 0.68, 0.18], emissive: [0.14, 0.09, 0.02], fresnelColor: energyRgb, metallic: 0.84, shininess: 68 },
        (n, t) => { n.pos = [0, -1.72, 0]; n.rot = [0, Math.PI * 0.25 + t * 0.08 * spd, 0]; }
      );
      const capPlate = buildLathe([[0.001, 0], [0.88, 0], [0.92, 0.05], [0.84, 0.08], [0.001, 0.08]], 8, true);
      addNode(
        capPlate,
        { baseColor: obsidianRgb, emissive: [0.04, 0.06, 0.14], fresnelColor: crystalRgb, metallic: 0.65, shininess: 72 },
        (n, t) => { n.pos = [0, -1.36, 0]; n.rot = [0, -t * 0.14 * spd, 0]; }
      );
    } else {
      const dais = buildLathe(
        [
          [0.001, -0.30],
          [1.26, -0.30],
          [1.30, -0.22],
          [1.14, -0.18],
          [1.06, -0.08],
          [0.92, -0.04],
          [0.86, 0.04],
          [0.001, 0.04],
        ],
        8,
        true
      );
      addNode(
        dais,
        { baseColor: obsidianRgb, emissive: [0.03, 0.02, 0.06], fresnelColor: energyRgb, metallic: 0.70, shininess: 64 },
        (n, t) => { n.pos = [0, -1.38, 0]; n.rot = [0, t * 0.09 * spd, 0]; }
      );

      // 圣坛鎏金包边环
      const daisTrim = buildTorus(1.09, 0.026, 32, 10);
      addNode(
        daisTrim,
        { baseColor: goldRgb, emissive: [0.12, 0.08, 0.02], fresnelColor: accentRgb, metallic: 0.90, shininess: 90 },
        (n, t) => { n.pos = [0, -1.46, 0]; n.rot = [0, -t * 0.2 * spd, 0]; }
      );
    }

    // 圣坛双层反向缓慢旋转能量环
    const altarRing1 = buildTorus(1.36, 0.018, 44, 10);
    addNode(
      altarRing1,
      { baseColor: energyRgb, emissive: energyRgb, fresnelColor: [1, 1, 1], metallic: 0.2, shininess: 32, alpha: 0.74, additive: true },
      (n, t, pulse) => {
        const s = 1 + pulse * 0.14;
        n.pos = [0, -1.40, 0];
        n.rot = [0.08 * Math.sin(t * 0.8), t * 0.36 * spd, tilt * 0.28];
        n.scl = [s, s, s];
      }
    );
    const altarRing2 = buildTorus(1.54, 0.013, 44, 8);
    addNode(
      altarRing2,
      { baseColor: accentRgb, emissive: accentRgb, fresnelColor: [1, 1, 1], metallic: 0.2, shininess: 24, alpha: 0.56, additive: true },
      (n, t, pulse) => {
        const s = 1 + pulse * 0.22;
        n.pos = [0, -1.44, 0];
        n.rot = [-0.09 * Math.cos(t * 0.7), -t * 0.28 * spd, -tilt * 0.24];
        n.scl = [s, s, s];
      }
    );

    // 圣坛边缘 4 枚悬浮晶角柱（由单卡 crystalColor 染色）
    const miniPylon = buildCrystalPillar(0.055, 0.16, 0.09, 6);
    for (let i = 0; i < 4; i++) {
      const a0 = (i / 4) * TAU + Math.PI * 0.25;
      addNode(
        miniPylon,
        { baseColor: crystalRgb, emissive: [crystalRgb[0] * 0.32, crystalRgb[1] * 0.32, crystalRgb[2] * 0.32], fresnelColor: [1, 1, 1], metallic: 0.55, shininess: 96 },
        (n, t) => {
          const a = a0 + t * 0.16 * spd;
          n.pos = [Math.cos(a) * 1.18, -1.24 + Math.sin(t * 2.1 + i * 1.5) * 0.05, Math.sin(a) * 1.18];
          n.rot = [0, -a + t * 0.8, 0];
        }
      );
    }

    // ---- B. 10 大主题专属程序化 3D 雕塑 ----
    const count = cfg.orbitCount;

    if (cfg.packId === 'labrador') {
      // 1. 安全警长啦咘啦哆：顶部 3D 倒角正义金盾徽章 + 轨道 3D 五角警星 + 双探照聚光光锥
      const shieldPts = [
        [0, 0.30], [0.24, 0.22], [0.22, -0.04], [0.12, -0.22], [0, -0.32],
        [-0.12, -0.22], [-0.22, -0.04], [-0.24, 0.22],
      ];
      const shieldMesh = buildExtrudedPolygon(shieldPts, 0.11, 0.78);
      const starCrest = buildStar3D(5, 0.145, 0.064, 0.055);
      addNode(
        shieldMesh,
        { baseColor: goldRgb, emissive: [0.14, 0.09, 0.01], fresnelColor: [1, 0.96, 0.7], metallic: 0.92, shininess: 96 },
        (n, t) => { n.pos = [0, 1.48 + Math.sin(t * 1.9) * 0.04, 0]; n.rot = [0, Math.sin(t * 0.9) * 0.38, 0]; }
      );
      addNode(
        starCrest,
        { baseColor: energyRgb, emissive: [energyRgb[0] * 0.4, energyRgb[1] * 0.4, energyRgb[2] * 0.4], fresnelColor: [1, 1, 1], metallic: 0.85, shininess: 110 },
        (n, t) => {
          const ry = Math.sin(t * 0.9) * 0.38;
          n.pos = [Math.sin(ry) * 0.068, 1.49 + Math.sin(t * 1.9) * 0.04, Math.cos(ry) * 0.068];
          n.rot = [0, ry, t * 0.7 * spd];
        }
      );

      // 轨道 3D 五角警星群
      const orbitStar = buildStar3D(5, 0.12, 0.052, 0.046);
      for (let i = 0; i < count; i++) {
        const ph = (i / count) * TAU;
        addNode(
          orbitStar,
          { baseColor: i % 2 === 0 ? goldRgb : crystalRgb, emissive: [0.15, 0.11, 0.02], fresnelColor: [1, 0.98, 0.8], metallic: 0.88, shininess: 92 },
          (n, t, pulse) => {
            const a = ph + t * 0.52 * spd;
            const r = 1.38 + pulse * 0.25;
            n.pos = [Math.cos(a) * r, Math.sin(a * 2.0) * 0.32 + 0.05, Math.sin(a) * r];
            n.rot = [t * 0.9, a * 1.4, t * 1.2];
          }
        );
      }

      // 双扫射探照灯 3D 光锥
      const cone = buildLathe([[0.04, 0], [0.46, 2.35]], 18, false);
      for (let s = -1; s <= 1; s += 2) {
        addNode(
          cone,
          { baseColor: [1.0, 0.95, 0.65], emissive: [0.55, 0.48, 0.18], fresnelColor: energyRgb, metallic: 0.1, shininess: 16, alpha: 0.18, additive: true },
          (n, t) => {
            n.pos = [s * 1.22, -1.42, -0.45];
            n.rot = [0.18, 0, s * (0.36 + Math.sin(t * 1.35 + s) * 0.18)];
          }
        );
      }
    } else if (cfg.packId === 'teenieping') {
      // 2. 爱心萌可：顶部 3D 多面红宝石圣心 + 背后双翼天使羽翼弧 + 轨道钻石宝石群
      const heartPts = [];
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU;
        const hx = 16 * Math.pow(Math.sin(a), 3) * 0.0175;
        const hy = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 0.0175;
        heartPts.push([hx, hy]);
      }
      const heartMesh = buildExtrudedPolygon(heartPts, 0.14, 0.62);
      addNode(
        heartMesh,
        { baseColor: crystalRgb, emissive: [crystalRgb[0] * 0.35, crystalRgb[1] * 0.18, crystalRgb[2] * 0.25], fresnelColor: [1, 0.9, 0.96], metallic: 0.62, shininess: 112 },
        (n, t, pulse) => {
          const beat = 1 + Math.sin(t * 3.2) * 0.06 + pulse * 0.22;
          n.pos = [0, 1.50 + Math.sin(t * 1.8) * 0.04, 0];
          n.rot = [0, t * 0.55 * spd, 0];
          n.scl = [beat, beat, beat];
        }
      );

      // 双侧雕塑 3D 天使羽翼弧
      for (let side = -1; side <= 1; side += 2) {
        const wingMeshes = [];
        for (let f = 0; f < 3; f++) {
          const pts = [];
          for (let k = 0; k <= 12; k++) {
            const u = k / 12;
            const x = side * (0.78 + u * (0.82 - f * 0.14));
            const y = 0.42 - f * 0.28 + Math.sin(u * Math.PI * 0.88) * (0.48 - f * 0.08) - u * 0.22;
            const z = -0.34 - Math.sin(u * Math.PI) * 0.22;
            pts.push([x, y, z]);
          }
          wingMeshes.push(buildTubeCurve(pts, 0.056 - f * 0.01, 8, true));
        }
        const wing = mergeMeshData(wingMeshes);
        addNode(
          wing,
          { baseColor: [1.0, 0.93, 0.98], emissive: [energyRgb[0] * 0.24, energyRgb[1] * 0.18, energyRgb[2] * 0.26], fresnelColor: energyRgb, metallic: 0.52, shininess: 88 },
          (n, t) => {
            n.pos = [0, 0.06 + Math.sin(t * 1.6) * 0.04, 0];
            n.rot = [0, side * Math.sin(t * 2.0) * 0.14, side * Math.sin(t * 2.0) * 0.06];
          }
        );
      }

      // 轨道钻石切工宝石
      const gem = buildGem(0.11, 0.09, 0.14, 8, 0.52);
      for (let i = 0; i < count; i++) {
        const ph = (i / count) * TAU;
        addNode(
          gem,
          { baseColor: i % 2 === 0 ? energyRgb : accentRgb, emissive: [0.18, 0.08, 0.14], fresnelColor: [1, 1, 1], metallic: 0.72, shininess: 120 },
          (n, t, pulse) => {
            const a = ph + t * 0.56 * spd;
            const r = 1.38 + pulse * 0.24;
            n.pos = [Math.cos(a) * r, Math.sin(a * 2 + ph) * 0.44, Math.sin(a) * r];
            n.rot = [t * 0.8, t * 1.4 + ph, 0.3];
          }
        );
      }
    } else if (cfg.packId === 'pawpatrol') {
      // 3. 汪汪队：3D 倒角救援徽章盾 + 爪印卫星球 + 三色发光陀螺轨道环
      const badgePts = [
        [0, 0.30], [0.24, 0.24], [0.26, 0.02], [0.16, -0.22], [0, -0.32],
        [-0.16, -0.22], [-0.26, 0.02], [-0.24, 0.24],
      ];
      const badge = buildExtrudedPolygon(badgePts, 0.10, 0.78);
      const pawPad = buildSphere(0.085, 8, 10, false);
      const pawToe = buildSphere(0.038, 6, 8, false);
      const pawCluster = mergeMeshData(
        [pawPad, pawToe, pawToe, pawToe, pawToe],
        [
          { pos: [0, -0.04, 0.075], scl: [1.15, 0.92, 0.55] },
          { pos: [-0.095, 0.06, 0.075], scl: [1, 1.1, 0.55] },
          { pos: [-0.034, 0.11, 0.075], scl: [1, 1.15, 0.55] },
          { pos: [0.034, 0.11, 0.075], scl: [1, 1.15, 0.55] },
          { pos: [0.095, 0.06, 0.075], scl: [1, 1.1, 0.55] },
        ]
      );
      addNode(
        badge,
        { baseColor: [0.92, 0.22, 0.22], emissive: [0.14, 0.03, 0.03], fresnelColor: goldRgb, metallic: 0.78, shininess: 84 },
        (n, t) => { n.pos = [0, 1.48 + Math.sin(t * 1.9) * 0.04, 0]; n.rot = [0, Math.sin(t * 0.95) * 0.42, 0]; }
      );
      addNode(
        pawCluster,
        { baseColor: goldRgb, emissive: [0.16, 0.12, 0.02], fresnelColor: [1, 1, 1], metallic: 0.90, shininess: 100 },
        (n, t) => { n.pos = [0, 1.48 + Math.sin(t * 1.9) * 0.04, 0]; n.rot = [0, Math.sin(t * 0.95) * 0.42, 0]; }
      );

      // 三色超能陀螺轨道环（救援红 / 警卫蓝 / 荣誉金）
      const triColors = [[0.94, 0.26, 0.26], [0.18, 0.52, 0.98], [0.98, 0.80, 0.10]];
      for (let i = 0; i < 3; i++) {
        const ring = buildTorus(1.42 + i * 0.08, 0.019, 48, 10);
        addNode(
          ring,
          { baseColor: triColors[i], emissive: triColors[i], fresnelColor: [1, 1, 1], metallic: 0.3, shininess: 40, alpha: 0.72, additive: true },
          (n, t, pulse) => {
            const s = 1 + pulse * 0.16;
            n.pos = [0, 0.04, 0];
            n.rot = [0.55 + i * 0.48, t * (0.45 + i * 0.14) * (i % 2 ? -1 : 1) * spd, 0.42 * (i - 1)];
            n.scl = [s, s, s];
          }
        );
      }

      // 轨道 3D 爪印卫星球
      const orbSat = mergeMeshData([buildSphere(0.085, 8, 12, false), buildTorus(0.135, 0.015, 20, 8)]);
      for (let i = 0; i < count; i++) {
        const ph = (i / count) * TAU;
        addNode(
          orbSat,
          { baseColor: triColors[i % 3], emissive: [0.10, 0.10, 0.14], fresnelColor: [1, 1, 1], metallic: 0.82, shininess: 96 },
          (n, t, pulse) => {
            const a = ph + t * 0.62 * spd;
            const r = 1.44 + pulse * 0.25;
            n.pos = [Math.cos(a) * r, Math.cos(a * 2 + ph) * 0.42, Math.sin(a) * r];
            n.rot = [t * 1.1, a, t * 0.7];
          }
        );
      }
    } else if (cfg.packId === 'disney') {
      // 4. 迪士尼角色：童话水晶尖塔皇冠 + 旋转 3D 六角冰晶八面体 + 星尘环
      const crownRing = buildTorus(0.28, 0.036, 28, 10);
      const centerSpire = buildCrystalPillar(0.072, 0.20, 0.22, 6);
      const sideSpire = buildCrystalPillar(0.045, 0.12, 0.14, 6);
      const crownMesh = mergeMeshData(
        [crownRing, centerSpire, sideSpire, sideSpire, sideSpire, sideSpire],
        [
          { pos: [0, -0.06, 0] },
          { pos: [0, 0.20, 0] },
          { pos: [0.22, 0.09, 0.06], rot: [0, 0, -0.22] },
          { pos: [-0.22, 0.09, 0.06], rot: [0, 0, 0.22] },
          { pos: [0.13, 0.12, -0.18], rot: [-0.18, 0, -0.12] },
          { pos: [-0.13, 0.12, -0.18], rot: [-0.18, 0, 0.12] },
        ]
      );
      addNode(
        crownMesh,
        { baseColor: crystalRgb, emissive: [crystalRgb[0] * 0.24, crystalRgb[1] * 0.28, crystalRgb[2] * 0.36], fresnelColor: [1, 1, 1], metallic: 0.78, shininess: 120 },
        (n, t) => { n.pos = [0, 1.48 + Math.sin(t * 1.7) * 0.045, 0]; n.rot = [0.06, t * 0.42 * spd, 0]; }
      );

      // 六芒冰晶交叉八面体
      const shard = buildCrystalPillar(0.055, 0.04, 0.18, 4);
      const iceCrystal = mergeMeshData(
        [shard, shard, shard],
        [
          { rot: [0, 0, 0] },
          { rot: [0, 0, Math.PI / 3] },
          { rot: [0, 0, -Math.PI / 3] },
        ]
      );
      for (let i = 0; i < count; i++) {
        const ph = (i / count) * TAU;
        addNode(
          iceCrystal,
          { baseColor: i % 2 === 0 ? crystalRgb : energyRgb, emissive: [0.14, 0.20, 0.32], fresnelColor: [1, 1, 1], metallic: 0.65, shininess: 128 },
          (n, t, pulse) => {
            const a = ph + t * 0.45 * spd;
            const r = 1.40 + pulse * 0.28;
            n.pos = [Math.cos(a) * r, Math.sin(a * 1.5 + ph) * 0.56, Math.sin(a) * r];
            n.rot = [t * 0.7, a + t * 0.9, t * 0.5];
          }
        );
      }

      // 梦幻星尘轨道环
      const stardustRing = buildTorus(1.48, 0.016, 48, 8);
      addNode(
        stardustRing,
        { baseColor: accentRgb, emissive: energyRgb, fresnelColor: [1, 1, 1], metallic: 0.2, shininess: 32, alpha: 0.68, additive: true },
        (n, t, pulse) => {
          const s = 1 + pulse * 0.18;
          n.pos = [0, 0.12, 0];
          n.rot = [0.44, t * 0.28 * spd, -0.32];
          n.scl = [s, s, s];
        }
      );
    } else if (cfg.packId === 'sanrio') {
      // 5. 三丽鸥角色：3D 蓬松珍珠云朵环 + 双环缎带蝴蝶结 + 轨道马卡龙珍珠
      const loopMesh = buildTorus(0.14, 0.052, 20, 10);
      const knot = buildSphere(0.088, 10, 12, false);
      const tailL = buildTubeCurve([[-0.03, -0.04, 0], [-0.12, -0.20, 0.03], [-0.18, -0.32, -0.02]], 0.036, 8, true);
      const tailR = buildTubeCurve([[0.03, -0.04, 0], [0.12, -0.20, 0.03], [0.18, -0.32, -0.02]], 0.036, 8, true);
      const ribbonBow = mergeMeshData(
        [loopMesh, loopMesh, knot, tailL, tailR],
        [
          { pos: [-0.16, 0.04, 0], rot: [Math.PI * 0.5, 0.18, -0.28], scl: [1.18, 0.72, 0.92] },
          { pos: [0.16, 0.04, 0], rot: [Math.PI * 0.5, -0.18, 0.28], scl: [1.18, 0.72, 0.92] },
          { pos: [0, 0.02, 0.02] },
          { pos: [0, 0, 0] },
          { pos: [0, 0, 0] },
        ]
      );
      addNode(
        ribbonBow,
        { baseColor: crystalRgb, emissive: [crystalRgb[0] * 0.26, crystalRgb[1] * 0.18, crystalRgb[2] * 0.24], fresnelColor: [1, 0.96, 1], metallic: 0.45, shininess: 96 },
        (n, t) => { n.pos = [0, 1.50 + Math.sin(t * 1.8) * 0.04, 0]; n.rot = [0, Math.sin(t * 0.85) * 0.42, Math.sin(t * 1.4) * 0.06]; }
      );

      // 圣坛上方 3D 蓬松珍珠云朵环
      const puffParts = [];
      const puffTr = [];
      const puffSphere = buildSphere(0.16, 8, 12, false);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        const r = 1.24 + (i % 2) * 0.12;
        const sc = i % 2 === 0 ? 1.05 : 0.78;
        puffParts.push(puffSphere);
        puffTr.push({ pos: [Math.cos(a) * r, (i % 2) * 0.05, Math.sin(a) * r], scl: [sc, sc * 0.76, sc] });
      }
      const cloudRing = mergeMeshData(puffParts, puffTr);
      addNode(
        cloudRing,
        { baseColor: [0.98, 0.96, 1.0], emissive: [0.16, 0.14, 0.22], fresnelColor: energyRgb, metallic: 0.28, shininess: 72 },
        (n, t) => { n.pos = [0, -1.24 + Math.sin(t * 1.4) * 0.03, 0]; n.rot = [0, t * 0.22 * spd, 0]; }
      );

      // 轨道马卡龙水晶珍珠
      const pearl = buildSphere(0.095, 10, 14, false);
      const pastelPal = [[0.99, 0.72, 0.85], [0.64, 0.84, 0.99], [0.99, 0.92, 0.56], [0.82, 0.72, 0.99]];
      for (let i = 0; i < count; i++) {
        const ph = (i / count) * TAU;
        addNode(
          pearl,
          { baseColor: pastelPal[i % pastelPal.length], emissive: [0.12, 0.10, 0.16], fresnelColor: [1, 1, 1], metallic: 0.55, shininess: 120 },
          (n, t, pulse) => {
            const a = ph + t * 0.44 * spd;
            const r = 1.38 + pulse * 0.22;
            n.pos = [Math.cos(a) * r, Math.sin(a * 2 + ph) * 0.40 + 0.08, Math.sin(a) * r];
            n.rot = [0, a, 0];
          }
        );
      }
    } else if (cfg.packId === 'mylittlepony') {
      // 6. 小马宝莉：6 枚轨道六角和谐晶柱 + 3D 多彩彩虹弧拱 + 顶部发光六角和谐星
      const harmonyStar = buildStar3D(6, 0.26, 0.115, 0.085);
      addNode(
        harmonyStar,
        { baseColor: [0.99, 0.86, 0.36], emissive: [0.32, 0.20, 0.38], fresnelColor: [1, 1, 1], metallic: 0.84, shininess: 112 },
        (n, t, pulse) => {
          const s = 1 + pulse * 0.24;
          n.pos = [0, 1.50 + Math.sin(t * 2.0) * 0.045, 0];
          n.rot = [0, t * 0.65 * spd, t * 0.35 * spd];
          n.scl = [s, s, s];
        }
      );

      // 背后 5 层彩色 3D 彩虹弧拱
      const rbColors = [
        [0.98, 0.28, 0.42],
        [0.99, 0.68, 0.18],
        [0.98, 0.90, 0.24],
        [0.24, 0.86, 0.62],
        [0.32, 0.68, 0.99],
      ];
      for (let i = 0; i < rbColors.length; i++) {
        const arch = buildTorus(1.52 - i * 0.068, 0.026, 36, 8, Math.PI, 0);
        addNode(
          arch,
          { baseColor: rbColors[i], emissive: [rbColors[i][0] * 0.55, rbColors[i][1] * 0.55, rbColors[i][2] * 0.55], fresnelColor: [1, 1, 1], metallic: 0.32, shininess: 56, alpha: 0.86, additive: true },
          (n, t, pulse) => {
            const s = 1 + pulse * 0.12;
            n.pos = [0, -0.22, -0.44];
            n.rot = [-Math.PI * 0.5, 0, Math.sin(t * 0.8) * 0.04];
            n.scl = [s, s, s];
          }
        );
      }

      // 6 枚和谐元素六角双尖晶柱
      const elemColors = [
        [0.75, 0.45, 0.99], [0.98, 0.48, 0.76], [0.32, 0.82, 0.99],
        [0.99, 0.86, 0.26], [0.99, 0.56, 0.22], [0.96, 0.32, 0.46],
      ];
      const pillar = buildCrystalPillar(0.082, 0.28, 0.13, 6);
      for (let i = 0; i < 6; i++) {
        const ph = (i / 6) * TAU;
        const col = elemColors[i];
        addNode(
          pillar,
          { baseColor: col, emissive: [col[0] * 0.34, col[1] * 0.34, col[2] * 0.34], fresnelColor: [1, 1, 1], metallic: 0.62, shininess: 118 },
          (n, t, pulse) => {
            const a = ph + t * 0.42 * spd;
            const r = 1.46 + pulse * 0.26;
            n.pos = [Math.cos(a) * r, Math.sin(t * 1.9 + ph) * 0.28 + 0.06, Math.sin(a) * r];
            n.rot = [0.14 * Math.sin(t + ph), -a + t * 0.7, 0.12 * Math.cos(t + ph)];
          }
        );
      }
    } else if (cfg.packId === 'peppapig') {
      // 7. 小猪佩奇：3D 切面金阳球 + 三重彩虹丝带拱 + 漂浮金水滴宝石
      const sunCore = buildSphere(0.19, 8, 12, true);
      const rayCone = buildLathe([[0.055, 0], [0.001, 0.18]], 4, true);
      const sunParts = [sunCore];
      const sunTr = [{ pos: [0, 0, 0] }];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        sunParts.push(rayCone);
        sunTr.push({ pos: [Math.cos(a) * 0.20, Math.sin(a) * 0.20, 0], rot: [0, 0, a - Math.PI * 0.5] });
      }
      const sunMesh = mergeMeshData(sunParts, sunTr);
      addNode(
        sunMesh,
        { baseColor: [1.0, 0.84, 0.20], emissive: [0.44, 0.28, 0.04], fresnelColor: [1, 0.98, 0.78], metallic: 0.78, shininess: 92 },
        (n, t) => { n.pos = [0, 1.50 + Math.sin(t * 1.8) * 0.04, 0]; n.rot = [0.1, Math.sin(t * 0.6) * 0.25, t * 0.52 * spd]; }
      );

      // 三重丝带彩虹拱
      const pepRb = [[0.99, 0.42, 0.64], [0.99, 0.84, 0.24], [0.34, 0.82, 0.99]];
      for (let i = 0; i < 3; i++) {
        const arch = buildTorus(1.48 - i * 0.095, 0.036, 36, 10, Math.PI, 0);
        addNode(
          arch,
          { baseColor: pepRb[i], emissive: [pepRb[i][0] * 0.32, pepRb[i][1] * 0.32, pepRb[i][2] * 0.32], fresnelColor: [1, 1, 1], metallic: 0.42, shininess: 76 },
          (n, t, pulse) => {
            const s = 1 + pulse * 0.12;
            n.pos = [0, -0.24, -0.44];
            n.rot = [-Math.PI * 0.5, 0, 0];
            n.scl = [s, s, s];
          }
        );
      }

      // 漂浮金色水滴宝石
      const drop = buildLathe(
        [[0.001, -0.14], [0.09, -0.10], [0.11, -0.02], [0.075, 0.08], [0.025, 0.18], [0.001, 0.22]],
        10,
        false
      );
      for (let i = 0; i < count; i++) {
        const ph = (i / count) * TAU;
        addNode(
          drop,
          { baseColor: i % 2 === 0 ? goldRgb : [0.42, 0.86, 0.99], emissive: [0.18, 0.14, 0.04], fresnelColor: [1, 1, 1], metallic: 0.68, shininess: 120 },
          (n, t, pulse) => {
            const a = ph + t * 0.46 * spd;
            const r = 1.36 + pulse * 0.24;
            n.pos = [Math.cos(a) * r, Math.sin(t * 2.2 + ph) * 0.36 + 0.02, Math.sin(a) * r];
            n.rot = [0, a, Math.sin(t * 1.8 + ph) * 0.18];
          }
        );
      }
    } else if (cfg.packId === 'bluey') {
      // 8. 布鲁伊：3D 光泽红气球（Keepy Uppy）+ 旋转星棱柱 + 欢快倾斜双环
      const balloonBody = buildLathe(
        [
          [0.001, -0.30], [0.04, -0.27], [0.018, -0.24], [0.11, -0.18],
          [0.21, -0.06], [0.24, 0.08], [0.20, 0.22], [0.11, 0.30], [0.001, 0.32],
        ],
        18,
        false
      );
      const stringPts = [];
      for (let k = 0; k <= 10; k++) {
        const u = k / 10;
        stringPts.push([Math.sin(u * Math.PI * 2.5) * 0.045, -0.28 - u * 0.44, Math.cos(u * Math.PI * 2.0) * 0.025]);
      }
      const balloonStr = buildTubeCurve(stringPts, 0.012, 6, false);
      addNode(
        balloonBody,
        { baseColor: [0.96, 0.20, 0.24], emissive: [0.22, 0.03, 0.05], fresnelColor: [1.0, 0.85, 0.85], metallic: 0.38, shininess: 128 },
        (n, t, pulse) => {
          const bop = Math.abs(Math.sin(t * 2.2)) * 0.14;
          const s = 1 + pulse * 0.18;
          n.pos = [0.96, 1.18 + bop, 0.12];
          n.rot = [0, t * 0.35, Math.sin(t * 1.9) * 0.14];
          n.scl = [s, s, s];
        }
      );
      addNode(
        balloonStr,
        { baseColor: [0.98, 0.94, 0.82], emissive: [0.12, 0.10, 0.06], fresnelColor: [1, 1, 1], metallic: 0.2, shininess: 32 },
        (n, t) => {
          const bop = Math.abs(Math.sin(t * 2.2)) * 0.14;
          n.pos = [0.96, 1.18 + bop, 0.12];
          n.rot = [0, t * 0.35, Math.sin(t * 1.9) * 0.14];
        }
      );

      // 旋转 3D 星棱柱群
      const starPrism = buildStar3D(5, 0.13, 0.06, 0.06);
      const blueyPal = [[0.30, 0.72, 0.99], [0.99, 0.78, 0.24], [0.98, 0.44, 0.36]];
      for (let i = 0; i < count; i++) {
        const ph = (i / count) * TAU;
        addNode(
          starPrism,
          { baseColor: blueyPal[i % 3], emissive: [0.12, 0.12, 0.16], fresnelColor: [1, 1, 1], metallic: 0.72, shininess: 92 },
          (n, t, pulse) => {
            const a = ph + t * 0.58 * spd;
            const r = 1.38 + pulse * 0.25;
            n.pos = [Math.cos(a) * r, Math.sin(a * 2 + ph) * 0.44, Math.sin(a) * r];
            n.rot = [t * 1.2, a, t * 0.9];
          }
        );
      }

      // 欢快倾斜双环
      for (let i = 0; i < 2; i++) {
        const hoop = buildTorus(1.44 + i * 0.10, 0.022, 42, 10);
        addNode(
          hoop,
          { baseColor: i === 0 ? crystalRgb : accentRgb, emissive: i === 0 ? crystalRgb : accentRgb, fresnelColor: [1, 1, 1], metallic: 0.35, shininess: 60, alpha: 0.72, additive: true },
          (n, t, pulse) => {
            const s = 1 + pulse * 0.16;
            n.pos = [0, 0.04, 0];
            n.rot = [0.42 * (i ? -1 : 1) + Math.sin(t * 1.3) * 0.1, t * (0.42 - i * 0.8) * spd, 0.36 * (i ? 1 : -1)];
            n.scl = [s, s, s];
          }
        );
      }
    } else if (cfg.packId === 'superwings') {
      // 9. 超级飞侠：3D 晶面地球仪 + 经纬光环 + 双超音速三角翼光环 + 轨道迷你喷气机棱柱
      const globe = buildSphere(0.22, 8, 14, true);
      const eqRing = buildTorus(0.30, 0.015, 32, 8);
      const merRing = buildTorus(0.30, 0.015, 32, 8);
      const globeRings = mergeMeshData([eqRing, merRing], [{ rot: [0, 0, 0] }, { rot: [Math.PI * 0.5, 0, 0] }]);
      addNode(
        globe,
        { baseColor: [0.16, 0.62, 0.98], emissive: [0.06, 0.22, 0.38], fresnelColor: [0.65, 0.98, 0.85], metallic: 0.62, shininess: 100 },
        (n, t) => { n.pos = [0, 1.50 + Math.sin(t * 1.8) * 0.04, 0]; n.rot = [0.26, t * 0.75 * spd, 0.18]; }
      );
      addNode(
        globeRings,
        { baseColor: goldRgb, emissive: [0.36, 0.28, 0.06], fresnelColor: [1, 1, 1], metallic: 0.9, shininess: 96 },
        (n, t) => { n.pos = [0, 1.50 + Math.sin(t * 1.8) * 0.04, 0]; n.rot = [0.26, -t * 0.95 * spd, 0.18]; }
      );

      // 双超音速倾斜能量环
      for (let i = 0; i < 2; i++) {
        const machRing = buildTorus(1.46 + i * 0.10, 0.020, 48, 8);
        addNode(
          machRing,
          { baseColor: i === 0 ? [0.98, 0.26, 0.24] : energyRgb, emissive: i === 0 ? [0.98, 0.26, 0.24] : energyRgb, fresnelColor: [1, 1, 1], metallic: 0.25, shininess: 48, alpha: 0.76, additive: true },
          (n, t, pulse) => {
            const s = 1 + pulse * 0.18;
            n.pos = [0, 0.06, 0];
            n.rot = [0.48 * (i ? -1 : 1), t * (0.65 * (i ? -1 : 1)) * spd, 0.34];
            n.scl = [s, s, s];
          }
        );
      }

      // 轨道 3D 迷你超音速喷气机棱柱
      const jetPts = [[0, 0.19], [0.16, -0.10], [0.05, -0.06], [0, -0.16], [-0.05, -0.06], [-0.16, -0.10]];
      const miniJet = buildExtrudedPolygon(jetPts, 0.055, 0.68);
      for (let i = 0; i < count; i++) {
        const ph = (i / count) * TAU;
        addNode(
          miniJet,
          { baseColor: i % 2 === 0 ? [0.96, 0.24, 0.24] : goldRgb, emissive: [0.18, 0.08, 0.06], fresnelColor: [1, 1, 1], metallic: 0.86, shininess: 108 },
          (n, t, pulse) => {
            const a = ph + t * 0.88 * spd;
            const r = 1.48 + pulse * 0.26;
            n.pos = [Math.cos(a) * r, Math.sin(a) * 0.48 + 0.06, Math.sin(a) * r];
            n.rot = [0.35, -a, 0.55];
          }
        );
      }
    } else {
      // 10. 奥特曼：悬浮钻石切工蓝金彩色计时器 + 双螺旋升腾等离子能量环（搭配顶部迪迦金字塔圣坛）
      const timerBezel = buildTorus(0.22, 0.044, 24, 10);
      const timerJewel = buildGem(0.165, 0.09, 0.09, 8, 0.55);
      addNode(
        timerBezel,
        { baseColor: goldRgb, emissive: [0.20, 0.14, 0.02], fresnelColor: [1, 0.96, 0.72], metallic: 0.94, shininess: 112 },
        (n, t) => { n.pos = [0, 1.50 + Math.sin(t * 2.0) * 0.04, 0]; n.rot = [Math.PI * 0.5, t * 0.45 * spd, 0]; }
      );
      addNode(
        timerJewel,
        { baseColor: [0.24, 0.86, 1.0], emissive: [0.22, 0.78, 1.0], fresnelColor: [1, 1, 1], metallic: 0.55, shininess: 128 },
        (n, t, pulse) => {
          const s = 1 + Math.sin(t * 3.8) * 0.08 + pulse * 0.28;
          n.pos = [0, 1.50 + Math.sin(t * 2.0) * 0.04, 0];
          n.rot = [Math.PI * 0.5, t * 0.95 * spd, 0];
          n.scl = [s, s, s];
        }
      );

      // 双升腾等离子螺旋管
      for (let h = 0; h < 2; h++) {
        const helixPts = [];
        for (let k = 0; k <= 42; k++) {
          const u = k / 42;
          const a = u * TAU * 1.45 + h * Math.PI;
          const r = 1.32 + Math.sin(u * Math.PI) * 0.26;
          helixPts.push([Math.cos(a) * r, -1.24 + u * 2.52, Math.sin(a) * r]);
        }
        const helixTube = buildTubeCurve(helixPts, 0.022, 7, true);
        addNode(
          helixTube,
          { baseColor: h === 0 ? [0.24, 0.84, 1.0] : [0.98, 0.80, 0.22], emissive: h === 0 ? [0.24, 0.84, 1.0] : [0.98, 0.76, 0.16], fresnelColor: [1, 1, 1], metallic: 0.2, shininess: 48, alpha: 0.82, additive: true },
          (n, t, pulse) => {
            const s = 1 + pulse * 0.16;
            n.pos = [0, 0, 0];
            n.rot = [0, t * 0.55 * spd, 0];
            n.scl = [s, 1, s];
          }
        );
      }

      // 轨道光能菱形晶核
      const plasmaGem = buildGem(0.085, 0.14, 0.14, 4, 0.12);
      for (let i = 0; i < count; i++) {
        const ph = (i / count) * TAU;
        addNode(
          plasmaGem,
          { baseColor: i % 2 === 0 ? crystalRgb : accentRgb, emissive: [0.20, 0.18, 0.34], fresnelColor: [1, 1, 1], metallic: 0.74, shininess: 120 },
          (n, t, pulse) => {
            const a = ph - t * 0.62 * spd;
            const r = 1.46 + pulse * 0.26;
            n.pos = [Math.cos(a) * r, Math.sin(a * 2 + ph) * 0.45, Math.sin(a) * r];
            n.rot = [0.2, a * 2, t * 1.1];
          }
        );
      }
    }

    // ---- C. 单卡独立个性化 Crown Style 辅饰（确保同主题内不同卡也具专属识别度）----
    const styleHash = hashString(cfg.crownStyle + ':' + cfg.seed);
    const haloRing = buildTorus(0.42 + (styleHash % 10) * 0.012, 0.011, 28, 6);
    addNode(
      haloRing,
      { baseColor: accentRgb, emissive: accentRgb, fresnelColor: [1, 1, 1], metallic: 0.3, shininess: 48, alpha: 0.62, additive: true },
      (n, t, pulse) => {
        const s = 1 + pulse * 0.24;
        n.pos = [0, 1.50 + Math.sin(t * 1.8) * 0.04, 0];
        n.rot = [0.35 + tilt * 0.5, -t * 0.65 * spd, 0.25];
        n.scl = [s, s, s];
      }
    );

    return nodes;
  }

  /* ==========================================================================
   * 7. 核心 WebGL 3D 渲染引擎实例（含单实例上下文释放护栏 + CSS 3D 降级兜底）
   * ======================================================================== */
  let activeEngine = null;

  function buildCSSFallbackEngine(containerEl, card, pack, cfg) {
    containerEl.innerHTML = '';
    const stage = document.createElement('div');
    stage.className = 'max3d-fallback-stage';

    const sceneUrl = resolveImgUrl(card && card.scene);
    const renderUrl = resolveImgUrl((card && (card.render || card.img)) || '');

    let slicesHtml = '';
    for (let i = 0; i < 6; i++) {
      const z = 14 + i * 3;
      slicesHtml += `<img class="max3d-fb-char-slice" src="${escapeHtml(renderUrl)}" alt="" style="transform:translateZ(${z}px);" />`;
    }

    stage.innerHTML = `
      <div class="max3d-fallback-rig">
        <div class="max3d-fb-slab max3d-fb-front">
          ${sceneUrl ? `<img class="max3d-fb-scene" src="${escapeHtml(sceneUrl)}" alt="${escapeHtml((card && card.name) || '')}" />` : ''}
          <div class="max3d-fb-holo"></div>
        </div>
        <div class="max3d-fb-char-stack">
          ${slicesHtml}
          ${renderUrl ? `<img class="max3d-fb-char-hero" src="${escapeHtml(renderUrl)}" alt="${escapeHtml((card && card.name) || '')}" />` : ''}
        </div>
        <div class="max3d-fb-slab max3d-fb-back">
          <div style="font-size:28px;">👑</div>
          <div style="font-size:15px;font-weight:900;">${escapeHtml(cfg.maxTitle)}</div>
          <div style="font-size:11px;opacity:0.78;">${escapeHtml(cfg.sculptureTitle)}</div>
        </div>
        <div class="max3d-fb-altar"></div>
      </div>
    `;
    containerEl.appendChild(stage);

    const rig = stage.querySelector('.max3d-fallback-rig');
    let yaw = 0.58;
    let pitch = 0.12;
    let targetYaw = yaw;
    let targetPitch = pitch;
    let zoom = 1.0;
    let targetZoom = 1.0;
    let autoRotate = !prefersReducedMotion();
    let dragging = false;
    let lastX = 0, lastY = 0;
    let rafId = null;
    let alive = true;
    let lastTime = performance.now();

    function applyTransform(dt) {
      if (autoRotate && !dragging) targetYaw += dt * 0.35 * cfg.spinSpeed;
      const k = 1 - Math.exp(-dt * 9);
      yaw = lerp(yaw, targetYaw, k);
      pitch = lerp(pitch, targetPitch, k);
      zoom = lerp(zoom, targetZoom, k);
      if (rig) {
        rig.style.transform = `scale(${zoom.toFixed(3)}) rotateX(${(-pitch / DEG2RAD).toFixed(2)}deg) rotateY(${(yaw / DEG2RAD).toFixed(2)}deg)`;
      }
    }

    function loop(now) {
      if (!alive || (typeof document !== 'undefined' && document.hidden)) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      applyTransform(dt);
      rafId = requestAnimationFrame(loop);
    }
    const onFallbackVisibility = () => {
      if (!alive) return;
      if (typeof document !== 'undefined' && document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onFallbackVisibility);
    }
    if (!(typeof document !== 'undefined' && document.hidden)) {
      rafId = requestAnimationFrame(loop);
    }

    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      try { stage.setPointerCapture(e.pointerId); } catch (_) {}
    };
    const onMove = (e) => {
      if (!dragging) return;
      targetYaw += (e.clientX - lastX) * 0.011;
      targetPitch = clamp(targetPitch + (e.clientY - lastY) * 0.009, -0.78, 0.78);
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => { dragging = false; };
    const onWheel = (e) => {
      e.preventDefault();
      targetZoom = clamp(targetZoom - e.deltaY * 0.0008, 0.72, 1.35);
    };
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    stage.addEventListener('wheel', onWheel, { passive: false });

    const api = {
      isWebGL: false,
      setCameraPreset(name) {
        if (name === 'front') { targetYaw = 0; targetPitch = 0.03; targetZoom = 1.0; }
        else if (name === 'hero3d') { targetYaw = 0.65; targetPitch = 0.14; targetZoom = 1.06; }
        else if (name === 'back') { targetYaw = Math.PI; targetPitch = 0.04; targetZoom = 1.0; }
        else if (name === 'altar') { targetYaw = 0.5; targetPitch = 0.52; targetZoom = 0.94; }
      },
      setAutoRotate(flag) { autoRotate = !!flag; },
      pulseBurst() {
        targetZoom = 1.16;
        setTimeout(() => { if (alive) targetZoom = 1.0; }, 420);
      },
      resize() {},
      unmount() {
        if (!alive) return;
        alive = false;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (typeof document !== 'undefined') {
          document.removeEventListener('visibilitychange', onFallbackVisibility);
        }
        stage.removeEventListener('pointerdown', onDown);
        stage.removeEventListener('pointermove', onMove);
        stage.removeEventListener('pointerup', onUp);
        stage.removeEventListener('pointercancel', onUp);
        stage.removeEventListener('wheel', onWheel);
        containerEl.innerHTML = '';
        if (activeEngine === api) activeEngine = null;
      },
    };
    activeEngine = api;
    return api;
  }

  function createWebGLEngine(containerEl, card, pack, opts) {
    // 铁律：挂载前彻底销毁上一个活跃 WebGL 实例，保证全局最多仅 1 个 WebGL Context
    if (activeEngine) {
      try { activeEngine.unmount(); } catch (_) {}
      activeEngine = null;
    }

    const o = opts || {};
    const cfg = resolveMaxConfig(card, pack, o);
    containerEl.innerHTML = '';

    const host = document.createElement('div');
    host.className = 'max3d-viewport-host';
    const canvas = document.createElement('canvas');
    canvas.className = 'max3d-canvas';
    host.appendChild(canvas);
    containerEl.appendChild(host);

    let gl = null;
    try {
      const ctxOpts = {
        alpha: true,
        antialias: true,
        depth: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      };
      gl = canvas.getContext('webgl', ctxOpts) || canvas.getContext('experimental-webgl', ctxOpts);
    } catch (_) {
      gl = null;
    }

    if (!gl) {
      return buildCSSFallbackEngine(containerEl, card, pack, cfg);
    }

    let alive = true;
    const isAlive = () => alive && !gl.isContextLost();
    const trackedBuffers = [];
    const trackedTextures = [];
    const trackedPrograms = [];

    let progFront, progBack, progCharSlice, progCharHero, progCharShadow, progSolid, progAltar, progParticles;
    try {
      progFront = createProgram(
        gl, VS_CARD_FRONT, FS_CARD_FRONT,
        ['aPos', 'aNor', 'aUv'],
        ['uModel', 'uViewProj', 'uNormalMat', 'uSceneTex', 'uCamPos', 'uTime', 'uPulse', 'uAccent', 'uEnergy', 'uCrystal']
      );
      progBack = createProgram(
        gl, VS_CARD_FRONT, FS_CARD_BACK,
        ['aPos', 'aNor', 'aUv'],
        ['uModel', 'uViewProj', 'uNormalMat', 'uCamPos', 'uTime', 'uPulse', 'uAccent', 'uEnergy', 'uCrystal']
      );
      progCharSlice = createProgram(
        gl, VS_CHAR_SLICE, FS_CHAR_SLICE,
        ['aPos', 'aUv'],
        ['uModel', 'uViewProj', 'uCharTex', 'uCamPos', 'uSliceT', 'uTime', 'uPulse', 'uAccent', 'uEnergy']
      );
      progCharHero = createProgram(
        gl, VS_CHAR_SLICE, FS_CHAR_HERO,
        ['aPos', 'aUv'],
        ['uModel', 'uViewProj', 'uCharTex', 'uCamPos', 'uTime', 'uPulse', 'uEnergy', 'uAccent']
      );
      progCharShadow = createProgram(
        gl, VS_CHAR_SLICE, FS_CHAR_SHADOW,
        ['aPos', 'aUv'],
        ['uModel', 'uViewProj', 'uCharTex']
      );
      progSolid = createProgram(
        gl, VS_SOLID, FS_SOLID,
        ['aPos', 'aNor', 'aUv'],
        ['uModel', 'uViewProj', 'uNormalMat', 'uCamPos', 'uBaseColor', 'uEmissive', 'uFresnelColor', 'uMetallic', 'uShininess', 'uFresnelPow', 'uAlpha', 'uTime', 'uPulse']
      );
      progAltar = createProgram(
        gl, VS_CHAR_SLICE, FS_ALTAR_DISC,
        ['aPos', 'aUv'],
        ['uModel', 'uViewProj', 'uTime', 'uPulse', 'uAccent', 'uEnergy', 'uCrystal']
      );
      progParticles = createProgram(
        gl, VS_PARTICLES, FS_PARTICLES,
        ['aOrbit', 'aMotion', 'aColor'],
        ['uViewProj', 'uTime', 'uPulse', 'uPixelRatio']
      );
      trackedPrograms.push(
        progFront.program, progBack.program, progCharSlice.program, progCharHero.program,
        progCharShadow.program, progSolid.program, progAltar.program, progParticles.program
      );
    } catch (err) {
      if (typeof console !== 'undefined' && console.warn) {
        console.warn('[LabMax3D] WebGL shader init fallback:', err);
      }
      return buildCSSFallbackEngine(containerEl, card, pack, cfg);
    }

    // ---- 构建核心 3D 几何体：倒角收藏卡砖 + 四角切面皇冠宝石 + 角色立体浮雕层 + 圣坛圆盘 ----
    const slab = buildBeveledCardSlab(1.56, 2.22, 0.10);
    const gpuSlabFrame = uploadMesh(gl, slab.frame, trackedBuffers);
    const gpuSlabFront = uploadMesh(gl, slab.front, trackedBuffers);
    const gpuSlabBack = uploadMesh(gl, slab.back, trackedBuffers);

    // 4 枚正面 + 4 枚背面四角切面皇冠宝石（合并为单网格）
    const cornerGem = buildGem(0.068, 0.052, 0.025, 8, 0.50);
    const gemCoords = [
      [-0.69, 1.02, 0.062, Math.PI * 0.5], [0.69, 1.02, 0.062, Math.PI * 0.5],
      [-0.69, -1.02, 0.062, Math.PI * 0.5], [0.69, -1.02, 0.062, Math.PI * 0.5],
      [-0.69, 1.02, -0.058, -Math.PI * 0.5], [0.69, 1.02, -0.058, -Math.PI * 0.5],
      [-0.69, -1.02, -0.058, -Math.PI * 0.5], [0.69, -1.02, -0.058, -Math.PI * 0.5],
    ];
    const cornerCrownMesh = mergeMeshData(
      gemCoords.map(() => cornerGem),
      gemCoords.map((g) => ({ pos: [g[0], g[1], g[2]], rot: [g[3], 0, 0] }))
    );
    const gpuCornerJewels = uploadMesh(gl, cornerCrownMesh, trackedBuffers);

    // 角色浮雕网格（根据单卡 charScale 温和缩放，零变形）
    const charScale = clamp(Number((card && card.visual && card.visual.charScale) || 0.92), 0.78, 1.06);
    const charQuadSize = 1.54 * (0.86 + charScale * 0.16);
    const gpuCharQuadFront = uploadMesh(gl, buildQuad(charQuadSize, charQuadSize, 1), trackedBuffers);
    const gpuAltarDisc = uploadMesh(gl, buildQuad(1.96, 1.96, 1), trackedBuffers);

    // 10 大主题专属 3D 圣坛雕塑群
    const themeNodes = buildThemeSculptures(gl, cfg, trackedBuffers);

    // ---- 构建 3D 轨道星钻粒子云（移动端 140 颗，桌面端 210 颗）----
    const particleCount = IS_COARSE_TOUCH ? 140 : 210;
    const pOrbit = new Float32Array(particleCount * 3);
    const pMotion = new Float32Array(particleCount * 3);
    const pColor = new Float32Array(particleCount * 3);
    let rngState = (cfg.seed ^ 0x9e3779b9) >>> 0;
    const nextRand = () => {
      rngState = (Math.imul(rngState, 1664525) + 1013904223) >>> 0;
      return rngState / 4294967296;
    };
    const pPalette = [cfg.crystalRgb, cfg.energyRgb, cfg.accentRgb, [1.0, 0.96, 0.78]];
    for (let i = 0; i < particleCount; i++) {
      pOrbit[i * 3 + 0] = 1.18 + nextRand() * 1.45;
      pOrbit[i * 3 + 1] = nextRand() * TAU;
      pOrbit[i * 3 + 2] = -1.45 + nextRand() * 3.15;

      pMotion[i * 3 + 0] = (0.18 + nextRand() * 0.52) * (nextRand() > 0.25 ? 1 : -1) * cfg.spinSpeed;
      pMotion[i * 3 + 1] = 2.6 + nextRand() * 5.2;
      pMotion[i * 3 + 2] = nextRand() * TAU;

      const pc = pPalette[i % pPalette.length];
      pColor[i * 3 + 0] = pc[0];
      pColor[i * 3 + 1] = pc[1];
      pColor[i * 3 + 2] = pc[2];
    }
    const pOrbitBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pOrbitBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pOrbit, gl.STATIC_DRAW);
    const pMotionBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pMotionBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pMotion, gl.STATIC_DRAW);
    const pColorBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pColorBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pColor, gl.STATIC_DRAW);
    trackedBuffers.push(pOrbitBuf, pMotionBuf, pColorBuf);

    // ---- 异步加载官方实景卡面与透明角色原图纹理 ----
    const sceneTex = createPlaceholderTexture(gl, cfg, false);
    const charTex = createPlaceholderTexture(gl, cfg, true);
    trackedTextures.push(sceneTex, charTex);
    const pendingImages = [];
    let charLoaded = false;

    if (card && card.scene) {
      loadPOTTexture(
        gl, sceneTex, resolveImgUrl(card.scene),
        {
          mode: 'scene',
          aspect: 1.416 / 2.076,
          scenePosition: (card.visual && card.visual.scenePosition) || '50% 42%',
        },
        isAlive,
        pendingImages
      );
    }
    if (card && (card.render || card.img)) {
      loadPOTTexture(
        gl, charTex, resolveImgUrl(card.render || card.img),
        {
          mode: 'char',
          onReady: () => { charLoaded = true; },
        },
        isAlive,
        pendingImages
      );
    }

    // ---- 相机轨道系统 + 丝滑惯性 + 双指缩放 ----
    let viewW = 1, viewH = 1, dpr = 1;
    function getBaseDist() {
      const aspect = viewW / Math.max(1, viewH);
      return aspect < 0.78 ? 5.35 : aspect < 1.05 ? 4.95 : 4.55;
    }

    const cam = {
      yaw: 0.56,
      pitch: 0.13,
      dist: 4.85,
      targetYaw: 0.56,
      targetPitch: 0.13,
      targetDist: 4.85,
      velYaw: 0,
      velPitch: 0,
      tweening: false,
      autoRotate: !prefersReducedMotion(),
      pauseAutoUntil: 0,
    };

    let pulseEnergy = 0.0;
    let timeSec = 0.0;
    let lastFrameMs = performance.now();
    let rafId = null;

    const projMat = Mat4.create();
    const viewMat = Mat4.create();
    const viewProjMat = Mat4.create();
    const modelMat = Mat4.create();
    const normalMat = new Float32Array(9);
    const camPos = new Float32Array(3);
    const cardTarget = [0, -0.04, 0];
    const upVec = [0, 1, 0];

    function resize() {
      if (!isAlive()) return;
      const rect = host.getBoundingClientRect();
      viewW = Math.max(64, Math.round(rect.width || containerEl.clientWidth || 360));
      viewH = Math.max(64, Math.round(rect.height || containerEl.clientHeight || 360));
      const rawDpr = Math.max(1, global.devicePixelRatio || 1);
      dpr = IS_COARSE_TOUCH
        ? Math.min(rawDpr, 1.35)
        : Math.min(rawDpr, 1.75);
      const pw = Math.round(viewW * dpr);
      const ph = Math.round(viewH * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      gl.viewport(0, 0, pw, ph);
      Mat4.perspective(projMat, 42 * DEG2RAD, viewW / viewH, 0.1, 40.0);
    }

    resize();
    cam.dist = cam.targetDist = getBaseDist();

    let resizeObserver = null;
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(() => resize());
      resizeObserver.observe(host);
    }
    const onWinResize = () => resize();
    global.addEventListener('resize', onWinResize, { passive: true });
    if (global.visualViewport && typeof global.visualViewport.addEventListener === 'function') {
      global.visualViewport.addEventListener('resize', onWinResize, { passive: true });
    }

    // ---- 指针拖拽 + 惯性 + 滚轮 + 双指缩放 ----
    const activePointers = new Map();
    let dragging = false;
    let lastDragX = 0, lastDragY = 0;
    let lastPinchDist = 0;
    let lastTapMs = 0;
    let notifiedInteraction = false;

    function notifyInteracted() {
      if (notifiedInteraction) return;
      notifiedInteraction = true;
      if (typeof o.onInteract === 'function') {
        try { o.onInteract(); } catch (_) {}
      }
    }

    const onPointerDown = (e) => {
      notifyInteracted();
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { host.setPointerCapture(e.pointerId); } catch (_) {}

      if (activePointers.size === 1) {
        dragging = true;
        host.classList.add('is-dragging');
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        cam.tweening = false;
        cam.velYaw = 0;
        cam.velPitch = 0;

        // 双击快速切换 45° 立体视角 / 正面视角
        const now = performance.now();
        if (now - lastTapMs < 280) {
          const nearFront = Math.abs(((cam.yaw % TAU) + TAU) % TAU) < 0.28 || Math.abs((((cam.yaw % TAU) + TAU) % TAU) - TAU) < 0.28;
          api.setCameraPreset(nearFront ? 'hero3d' : 'front');
          lastTapMs = 0;
        } else {
          lastTapMs = now;
        }
      } else if (activePointers.size === 2) {
        dragging = false;
        const pts = Array.from(activePointers.values());
        lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      }
    };

    const onPointerMove = (e) => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const d = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (lastPinchDist > 0) {
          const delta = d - lastPinchDist;
          cam.targetDist = clamp(cam.targetDist - delta * 0.014, 2.9, 6.2);
          cam.pauseAutoUntil = performance.now() + 1400;
        }
        lastPinchDist = d;
        return;
      }

      if (!dragging) return;
      const dx = e.clientX - lastDragX;
      const dy = e.clientY - lastDragY;
      lastDragX = e.clientX;
      lastDragY = e.clientY;

      const sensX = 0.0086;
      const sensY = 0.0072;
      cam.yaw += dx * sensX;
      cam.pitch = clamp(cam.pitch + dy * sensY, -0.96, 0.96);
      cam.targetYaw = cam.yaw;
      cam.targetPitch = cam.pitch;
      cam.velYaw = dx * sensX * 52;
      cam.velPitch = dy * sensY * 46;
      cam.pauseAutoUntil = performance.now() + 1600;
    };

    const onPointerUp = (e) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) lastPinchDist = 0;
      if (activePointers.size === 0) {
        dragging = false;
        host.classList.remove('is-dragging');
      } else if (activePointers.size === 1) {
        const rem = Array.from(activePointers.values())[0];
        lastDragX = rem.x;
        lastDragY = rem.y;
        dragging = true;
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      notifyInteracted();
      cam.targetDist = clamp(cam.targetDist + e.deltaY * 0.0032, 2.9, 6.2);
    };

    const onContextLost = (e) => {
      e.preventDefault();
    };

    host.addEventListener('pointerdown', onPointerDown);
    host.addEventListener('pointermove', onPointerMove);
    host.addEventListener('pointerup', onPointerUp);
    host.addEventListener('pointercancel', onPointerUp);
    host.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    // ---- 绘制辅助函数（自动同步启用/关闭顶点属性槽位，零 GL_INVALID_OPERATION）----
    let enabledAttribMask = 0;
    function syncEnabledAttribs(nextMask) {
      for (let loc = 0; loc < 8; loc++) {
        const bit = 1 << loc;
        const wasOn = (enabledAttribMask & bit) !== 0;
        const wantOn = (nextMask & bit) !== 0;
        if (wantOn && !wasOn) gl.enableVertexAttribArray(loc);
        else if (!wantOn && wasOn) gl.disableVertexAttribArray(loc);
      }
      enabledAttribMask = nextMask;
    }

    function bindPosNorUv(prog, gpu) {
      let mask = 0;
      if (prog.a.aPos != null && prog.a.aPos >= 0) {
        mask |= 1 << prog.a.aPos;
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.posBuf);
        gl.vertexAttribPointer(prog.a.aPos, 3, gl.FLOAT, false, 0, 0);
      }
      if (prog.a.aNor != null && prog.a.aNor >= 0) {
        mask |= 1 << prog.a.aNor;
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.norBuf);
        gl.vertexAttribPointer(prog.a.aNor, 3, gl.FLOAT, false, 0, 0);
      }
      if (prog.a.aUv != null && prog.a.aUv >= 0) {
        mask |= 1 << prog.a.aUv;
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.uvBuf);
        gl.vertexAttribPointer(prog.a.aUv, 2, gl.FLOAT, false, 0, 0);
      }
      syncEnabledAttribs(mask);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gpu.idxBuf);
    }

    function drawSolidMesh(gpu, mat, pos, rot, scl) {
      Mat4.fromTRS(modelMat, pos, rot, scl);
      Mat4.normalMat3(normalMat, modelMat);
      gl.uniformMatrix4fv(progSolid.u.uModel, false, modelMat);
      gl.uniformMatrix3fv(progSolid.u.uNormalMat, false, normalMat);
      gl.uniform3fv(progSolid.u.uBaseColor, mat.baseColor);
      gl.uniform3fv(progSolid.u.uEmissive, mat.emissive);
      gl.uniform3fv(progSolid.u.uFresnelColor, mat.fresnelColor);
      gl.uniform1f(progSolid.u.uMetallic, mat.metallic);
      gl.uniform1f(progSolid.u.uShininess, mat.shininess);
      gl.uniform1f(progSolid.u.uFresnelPow, mat.fresnelPow);
      gl.uniform1f(progSolid.u.uAlpha, mat.alpha);
      bindPosNorUv(progSolid, gpu);
      gl.drawElements(gl.TRIANGLES, gpu.count, gl.UNSIGNED_SHORT, 0);
    }

    // ---- 主渲染循环（60fps）----
    const frameMat = {
      baseColor: [0.98, 0.82, 0.34],
      emissive: [0.14, 0.10, 0.02],
      fresnelColor: cfg.energyRgb,
      metallic: 0.92,
      shininess: 108.0,
      fresnelPow: 2.3,
      alpha: 1.0,
    };
    const jewelMat = {
      baseColor: cfg.crystalRgb,
      emissive: [cfg.crystalRgb[0] * 0.38, cfg.crystalRgb[1] * 0.38, cfg.crystalRgb[2] * 0.38],
      fresnelColor: [1.0, 1.0, 1.0],
      metallic: 0.72,
      shininess: 128.0,
      fresnelPow: 2.0,
      alpha: 1.0,
    };

    function renderFrame(nowMs) {
      if (!alive || (typeof document !== 'undefined' && document.hidden)) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(renderFrame);
      if (gl.isContextLost()) return;

      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) * 0.001));
      lastFrameMs = nowMs;
      timeSec += dt;

      if (pulseEnergy > 0.001) {
        pulseEnergy = Math.max(0, pulseEnergy - dt * 0.62);
      } else {
        pulseEnergy = 0;
      }

      // 更新相机：预设补间 / 拖拽惯性 / 自动转盘
      const distEase = 1 - Math.exp(-dt * 9.5);
      cam.dist = lerp(cam.dist, cam.targetDist, distEase);

      if (cam.tweening) {
        const k = 1 - Math.exp(-dt * 8.5);
        cam.yaw = lerp(cam.yaw, cam.targetYaw, k);
        cam.pitch = lerp(cam.pitch, cam.targetPitch, k);
        if (Math.abs(cam.yaw - cam.targetYaw) < 0.004 && Math.abs(cam.pitch - cam.targetPitch) < 0.004) {
          cam.yaw = cam.targetYaw;
          cam.pitch = cam.targetPitch;
          cam.tweening = false;
        }
      } else if (!dragging) {
        if (Math.abs(cam.velYaw) > 0.002 || Math.abs(cam.velPitch) > 0.002) {
          cam.yaw += cam.velYaw * dt;
          cam.pitch = clamp(cam.pitch + cam.velPitch * dt, -0.96, 0.96);
          const damp = Math.exp(-dt * 6.5);
          cam.velYaw *= damp;
          cam.velPitch *= damp;
        } else if (cam.autoRotate && nowMs > cam.pauseAutoUntil) {
          cam.yaw += dt * 0.30 * cfg.spinSpeed;
        }
      }

      const cosP = Math.cos(cam.pitch);
      camPos[0] = Math.sin(cam.yaw) * cosP * cam.dist;
      camPos[1] = Math.sin(cam.pitch) * cam.dist + cardTarget[1];
      camPos[2] = Math.cos(cam.yaw) * cosP * cam.dist;

      Mat4.lookAt(viewMat, camPos, cardTarget, upVec);
      Mat4.multiply(viewProjMat, projMat, viewMat);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.disable(gl.BLEND);

      const cardFloatY = 0.05 + Math.sin(timeSec * 1.45) * 0.036;
      const cardBreathRotZ = Math.sin(timeSec * 0.95) * 0.015;
      const cardPos = [0, cardFloatY, 0];
      const cardRot = [0, 0, cardBreathRotZ];
      const unitScl = [1, 1, 1];

      // ---- Pass 1: 不透明主体（倒角金属卡框 + 4角宝石 + 卡面正/背 + 不透明雕塑节点）----
      gl.disable(gl.CULL_FACE);
      gl.useProgram(progSolid.program);
      gl.uniformMatrix4fv(progSolid.u.uViewProj, false, viewProjMat);
      gl.uniform3fv(progSolid.u.uCamPos, camPos);
      gl.uniform1f(progSolid.u.uTime, timeSec);
      gl.uniform1f(progSolid.u.uPulse, pulseEnergy);

      drawSolidMesh(gpuSlabFrame, frameMat, cardPos, cardRot, unitScl);
      drawSolidMesh(gpuCornerJewels, jewelMat, cardPos, cardRot, unitScl);

      // 更新并绘制所有不透明主题雕塑与圣坛
      const transparentNodes = [];
      for (let i = 0; i < themeNodes.length; i++) {
        const nd = themeNodes[i];
        if (nd.update) nd.update(nd, timeSec, pulseEnergy);
        if (nd.additive || nd.alpha < 0.99) {
          transparentNodes.push(nd);
        } else {
          drawSolidMesh(nd.gpu, nd, nd.pos, nd.rot, nd.scl);
        }
      }

      // 正面全息实景卡面（背面剔除）
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      Mat4.fromTRS(modelMat, cardPos, cardRot, unitScl);
      Mat4.normalMat3(normalMat, modelMat);

      gl.useProgram(progFront.program);
      gl.uniformMatrix4fv(progFront.u.uModel, false, modelMat);
      gl.uniformMatrix4fv(progFront.u.uViewProj, false, viewProjMat);
      gl.uniformMatrix3fv(progFront.u.uNormalMat, false, normalMat);
      gl.uniform3fv(progFront.u.uCamPos, camPos);
      gl.uniform1f(progFront.u.uTime, timeSec);
      gl.uniform1f(progFront.u.uPulse, pulseEnergy);
      gl.uniform3fv(progFront.u.uAccent, cfg.accentRgb);
      gl.uniform3fv(progFront.u.uEnergy, cfg.energyRgb);
      gl.uniform3fv(progFront.u.uCrystal, cfg.crystalRgb);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sceneTex);
      gl.uniform1i(progFront.u.uSceneTex, 0);
      bindPosNorUv(progFront, gpuSlabFront);
      gl.drawElements(gl.TRIANGLES, gpuSlabFront.count, gl.UNSIGNED_SHORT, 0);

      // 背面黑曜金皇家 MAX 徽印面
      gl.useProgram(progBack.program);
      gl.uniformMatrix4fv(progBack.u.uModel, false, modelMat);
      gl.uniformMatrix4fv(progBack.u.uViewProj, false, viewProjMat);
      gl.uniformMatrix3fv(progBack.u.uNormalMat, false, normalMat);
      gl.uniform3fv(progBack.u.uCamPos, camPos);
      gl.uniform1f(progBack.u.uTime, timeSec);
      gl.uniform1f(progBack.u.uPulse, pulseEnergy);
      gl.uniform3fv(progBack.u.uAccent, cfg.accentRgb);
      gl.uniform3fv(progBack.u.uEnergy, cfg.energyRgb);
      gl.uniform3fv(progBack.u.uCrystal, cfg.crystalRgb);
      bindPosNorUv(progBack, gpuSlabBack);
      gl.drawElements(gl.TRIANGLES, gpuSlabBack.count, gl.UNSIGNED_SHORT, 0);

      // ---- Pass 2: 角色卡面接触阴影 + 多层体积挤出浮雕 3D 角色立像 ----
      if (charLoaded) {
        const charBaseY = cardFloatY - 0.14 + Math.sin(timeSec * 2.15) * 0.022;
        const breathZ = Math.sin(timeSec * 2.15) * 0.008 + pulseEnergy * 0.04;

        // 2a. 柔和卡面接触投影（半透明混合、仅面向正面）
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.enable(gl.CULL_FACE);
        gl.useProgram(progCharShadow.program);
        gl.uniformMatrix4fv(progCharShadow.u.uViewProj, false, viewProjMat);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, charTex);
        gl.uniform1i(progCharShadow.u.uCharTex, 0);
        Mat4.fromTRS(modelMat, [0.055, charBaseY - 0.035, 0.062], cardRot, [1.02, 1.02, 1]);
        gl.uniformMatrix4fv(progCharShadow.u.uModel, false, modelMat);
        bindPosNorUv(progCharShadow, gpuCharQuadFront);
        gl.drawElements(gl.TRIANGLES, gpuCharQuadFront.count, gl.UNSIGNED_SHORT, 0);

        // 2b. 7 层鎏金体积挤出立体浮雕切片（z = +0.105 .. +0.192，双面可见 + 写入深度缓冲 -> 360° 完美立体厚度）
        gl.disable(gl.BLEND);
        gl.depthMask(true);
        gl.disable(gl.CULL_FACE);
        gl.useProgram(progCharSlice.program);
        gl.uniformMatrix4fv(progCharSlice.u.uViewProj, false, viewProjMat);
        gl.uniform3fv(progCharSlice.u.uCamPos, camPos);
        gl.uniform1f(progCharSlice.u.uTime, timeSec);
        gl.uniform1f(progCharSlice.u.uPulse, pulseEnergy);
        gl.uniform3fv(progCharSlice.u.uAccent, cfg.accentRgb);
        gl.uniform3fv(progCharSlice.u.uEnergy, cfg.energyRgb);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, charTex);
        gl.uniform1i(progCharSlice.u.uCharTex, 0);
        bindPosNorUv(progCharSlice, gpuCharQuadFront);

        const sliceCount = 7;
        for (let s = 0; s < sliceCount; s++) {
          const frac = s / (sliceCount - 1);
          const zPos = 0.105 + frac * 0.088 + breathZ;
          gl.uniform1f(progCharSlice.u.uSliceT, frac);
          Mat4.fromTRS(modelMat, [0, charBaseY, zPos], cardRot, unitScl);
          gl.uniformMatrix4fv(progCharSlice.u.uModel, false, modelMat);
          gl.drawElements(gl.TRIANGLES, gpuCharQuadFront.count, gl.UNSIGNED_SHORT, 0);
        }

        // 2c. 正面高清官方角色主立像（z = +0.205，平滑透明混合、100% 保持原图脸部比例）
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.enable(gl.CULL_FACE);
        gl.useProgram(progCharHero.program);
        gl.uniformMatrix4fv(progCharHero.u.uViewProj, false, viewProjMat);
        gl.uniform3fv(progCharHero.u.uCamPos, camPos);
        gl.uniform1f(progCharHero.u.uTime, timeSec);
        gl.uniform1f(progCharHero.u.uPulse, pulseEnergy);
        gl.uniform3fv(progCharHero.u.uEnergy, cfg.energyRgb);
        gl.uniform3fv(progCharHero.u.uAccent, cfg.accentRgb);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, charTex);
        gl.uniform1i(progCharHero.u.uCharTex, 0);
        Mat4.fromTRS(modelMat, [0, charBaseY, 0.205 + breathZ], cardRot, unitScl);
        gl.uniformMatrix4fv(progCharHero.u.uModel, false, modelMat);
        bindPosNorUv(progCharHero, gpuCharQuadFront);
        gl.drawElements(gl.TRIANGLES, gpuCharQuadFront.count, gl.UNSIGNED_SHORT, 0);
      }

      // ---- Pass 3: 圣坛发光符文盘 + 透明/发光主题能量环 + 3D 星钻粒子云 ----
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.depthMask(false);

      // 圣坛顶面发光符文与 MAX 爆发冲击波
      gl.useProgram(progAltar.program);
      gl.uniformMatrix4fv(progAltar.u.uViewProj, false, viewProjMat);
      gl.uniform1f(progAltar.u.uTime, timeSec);
      gl.uniform1f(progAltar.u.uPulse, pulseEnergy);
      gl.uniform3fv(progAltar.u.uAccent, cfg.accentRgb);
      gl.uniform3fv(progAltar.u.uEnergy, cfg.energyRgb);
      gl.uniform3fv(progAltar.u.uCrystal, cfg.crystalRgb);
      Mat4.fromTRS(modelMat, [0, -1.325, 0], [-Math.PI * 0.5, 0, 0], [1 + pulseEnergy * 0.25, 1 + pulseEnergy * 0.25, 1]);
      gl.uniformMatrix4fv(progAltar.u.uModel, false, modelMat);
      bindPosNorUv(progAltar, gpuAltarDisc);
      gl.drawElements(gl.TRIANGLES, gpuAltarDisc.count, gl.UNSIGNED_SHORT, 0);

      // 发光/半透明主题雕塑（能量环、探照光锥、彩虹拱、迪迦双螺旋等）
      gl.useProgram(progSolid.program);
      gl.uniformMatrix4fv(progSolid.u.uViewProj, false, viewProjMat);
      gl.uniform3fv(progSolid.u.uCamPos, camPos);
      gl.uniform1f(progSolid.u.uTime, timeSec);
      gl.uniform1f(progSolid.u.uPulse, pulseEnergy);
      for (let i = 0; i < transparentNodes.length; i++) {
        const nd = transparentNodes[i];
        gl.blendFunc(gl.SRC_ALPHA, nd.additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
        drawSolidMesh(nd.gpu, nd, nd.pos, nd.rot, nd.scl);
      }

      // 3D 轨道星钻粒子云
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.useProgram(progParticles.program);
      gl.uniformMatrix4fv(progParticles.u.uViewProj, false, viewProjMat);
      gl.uniform1f(progParticles.u.uTime, timeSec);
      gl.uniform1f(progParticles.u.uPulse, pulseEnergy);
      gl.uniform1f(progParticles.u.uPixelRatio, dpr);

      let pMask = 0;
      if (progParticles.a.aOrbit >= 0) {
        pMask |= 1 << progParticles.a.aOrbit;
        gl.bindBuffer(gl.ARRAY_BUFFER, pOrbitBuf);
        gl.vertexAttribPointer(progParticles.a.aOrbit, 3, gl.FLOAT, false, 0, 0);
      }
      if (progParticles.a.aMotion >= 0) {
        pMask |= 1 << progParticles.a.aMotion;
        gl.bindBuffer(gl.ARRAY_BUFFER, pMotionBuf);
        gl.vertexAttribPointer(progParticles.a.aMotion, 3, gl.FLOAT, false, 0, 0);
      }
      if (progParticles.a.aColor >= 0) {
        pMask |= 1 << progParticles.a.aColor;
        gl.bindBuffer(gl.ARRAY_BUFFER, pColorBuf);
        gl.vertexAttribPointer(progParticles.a.aColor, 3, gl.FLOAT, false, 0, 0);
      }
      syncEnabledAttribs(pMask);
      gl.drawArrays(gl.POINTS, 0, particleCount);

      syncEnabledAttribs(0);
      gl.depthMask(true);
    }

    const onVisibilityChange = () => {
      if (!alive) return;
      if (typeof document !== 'undefined' && document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (rafId === null) {
        lastFrameMs = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibilityChange);
    }
    if (!(typeof document !== 'undefined' && document.hidden)) {
      rafId = requestAnimationFrame(renderFrame);
    }

    const api = {
      isWebGL: true,
      config: cfg,
      setCameraPreset(preset) {
        const base = getBaseDist();
        let targetYaw = 0;
        let targetPitch = 0.05;
        let targetDist = base;
        if (preset === 'front') {
          targetYaw = 0;
          targetPitch = 0.04;
          targetDist = base;
        } else if (preset === 'hero3d') {
          targetYaw = 0.66;
          targetPitch = 0.14;
          targetDist = clamp(base * 0.94, 2.9, 6.2);
        } else if (preset === 'back') {
          targetYaw = Math.PI;
          targetPitch = 0.06;
          targetDist = base;
        } else if (preset === 'altar') {
          targetYaw = 0.52;
          targetPitch = 0.58;
          targetDist = clamp(base * 1.06, 2.9, 6.2);
        }
        // 选择最短旋转角度路径（防多圈回绕）
        const curMod = ((cam.yaw % TAU) + TAU) % TAU;
        let delta = targetYaw - curMod;
        if (delta > Math.PI) delta -= TAU;
        if (delta < -Math.PI) delta += TAU;
        cam.targetYaw = cam.yaw + delta;
        cam.targetPitch = clamp(targetPitch, -0.96, 0.96);
        cam.targetDist = clamp(targetDist, 2.9, 6.2);
        cam.velYaw = 0;
        cam.velPitch = 0;
        cam.tweening = true;
        cam.pauseAutoUntil = performance.now() + 2400;
      },
      setAutoRotate(flag) {
        cam.autoRotate = !!flag;
        if (cam.autoRotate) cam.pauseAutoUntil = 0;
      },
      pulseBurst() {
        pulseEnergy = 1.0;
      },
      resize,
      unmount() {
        if (!alive) return;
        alive = false;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (resizeObserver) {
          try { resizeObserver.disconnect(); } catch (_) {}
          resizeObserver = null;
        }
        global.removeEventListener('resize', onWinResize);
        if (global.visualViewport && typeof global.visualViewport.removeEventListener === 'function') {
          global.visualViewport.removeEventListener('resize', onWinResize);
        }
        if (typeof document !== 'undefined') {
          document.removeEventListener('visibilitychange', onVisibilityChange);
        }
        host.removeEventListener('pointerdown', onPointerDown);
        host.removeEventListener('pointermove', onPointerMove);
        host.removeEventListener('pointerup', onPointerUp);
        host.removeEventListener('pointercancel', onPointerUp);
        host.removeEventListener('wheel', onWheel);
        canvas.removeEventListener('webglcontextlost', onContextLost);

        for (let i = 0; i < pendingImages.length; i++) {
          pendingImages[i].onload = null;
          pendingImages[i].onerror = null;
        }
        pendingImages.length = 0;

        try {
          if (gl && !gl.isContextLost()) {
            gl.bindBuffer(gl.ARRAY_BUFFER, null);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, null);
            gl.useProgram(null);
            for (let i = 0; i < trackedBuffers.length; i++) gl.deleteBuffer(trackedBuffers[i]);
            for (let i = 0; i < trackedTextures.length; i++) gl.deleteTexture(trackedTextures[i]);
            for (let i = 0; i < trackedPrograms.length; i++) gl.deleteProgram(trackedPrograms[i]);
            const loseExt = gl.getExtension('WEBGL_lose_context');
            if (loseExt) loseExt.loseContext();
          }
        } catch (_) {}

        canvas.width = 1;
        canvas.height = 1;
        containerEl.innerHTML = '';
        if (activeEngine === api) activeEngine = null;
      },
    };

    activeEngine = api;
    return api;
  }

  /* ==========================================================================
   * 8. 全屏 MAX 3D 建模工坊弹窗 (LabMax3D.openModal / closeModal / isOpen)
   * ======================================================================== */
  let modalEl = null;
  let modalOpen = false;
  let modalCard = null;
  let modalPack = null;
  let modalCfg = null;
  let modalAutoRotate = true;
  let modalExternalMode = false;
  let modalResizeTimer = null;
  let prevFocusedEl = null;
  let keydownBound = false;

  function ensureModalDOM() {
    if (modalEl && document.body.contains(modalEl)) return modalEl;

    modalEl = document.createElement('div');
    modalEl.className = 'max3d-overlay';
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-modal', 'true');
    modalEl.setAttribute('aria-label', 'MAX 3D 建模工坊');
    modalEl.innerHTML = `
      <div class="max3d-ambient-glow" aria-hidden="true"></div>

      <header class="max3d-topbar">
        <div class="max3d-title-group">
          <div class="max3d-title-row">
            <span class="max3d-crown-badge" data-role="maxTitle">👑 殿堂 MAX</span>
            <span class="max3d-card-name" data-role="cardName"></span>
          </div>
          <div class="max3d-meta-sub">
            <span data-role="packMeta"></span>
            <span class="max3d-meta-dot" aria-hidden="true"></span>
            <span data-role="sculptureMeta"></span>
          </div>
        </div>
        <div class="max3d-topbar-right">
          <span class="max3d-tech-pill" data-role="techPill">
            <span class="max3d-tech-dot" aria-hidden="true"></span>
            <span data-role="techText">WebGL 实时 3D 建模</span>
          </span>
          <button type="button" class="max3d-sketchfab-toggle" data-role="sketchfabToggle" style="display:none;">
            🌐 切换外部原模 3D
          </button>
          <button type="button" class="max3d-close-btn" data-role="closeBtn" aria-label="关闭 MAX 3D 建模工坊">✕</button>
        </div>
      </header>

      <main class="max3d-stage-wrap">
        <div class="max3d-viewport-host" data-role="stageHost"></div>
        <div class="max3d-drag-hint" data-role="dragHint">🖐 360° 拖动旋转 · 滚轮/双指缩放立体建模</div>
        <div class="max3d-sketchfab-pane" data-role="sketchfabPane">
          <iframe class="max3d-sketchfab-frame" data-role="sketchfabFrame" title="外部 3D 模型预览" allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen></iframe>
          <div class="max3d-sketchfab-bar">
            <span data-role="sketchfabMeta">外部原模 3D 视图（按需加载）</span>
            <button type="button" class="max3d-sketchfab-toggle is-external" data-role="backToOfflineBtn" style="min-height:44px;padding:0 12px;">🧊 返回离线 MAX 工坊</button>
          </div>
        </div>
      </main>

      <footer class="max3d-dock-wrap">
        <div class="max3d-dock">
          <div class="max3d-preset-row" role="group" aria-label="3D 镜头视角控制">
            <button type="button" class="max3d-seg-btn" data-preset="front">✨ 正面</button>
            <button type="button" class="max3d-seg-btn active" data-preset="hero3d">🧊 45° 立体</button>
            <button type="button" class="max3d-seg-btn" data-preset="back">👑 背面</button>
            <button type="button" class="max3d-seg-btn" data-preset="altar">🏛️ 圣坛</button>
            <button type="button" class="max3d-seg-btn is-spin active" data-role="autoSpinBtn" aria-pressed="true">🔄 自动旋转</button>
          </div>
          <div class="max3d-action-row">
            <button type="button" class="max3d-act-btn voice" data-role="voiceBtn">🗣️ 听角色 MAX 语音</button>
            <button type="button" class="max3d-act-btn burst" data-role="burstBtn">💥 MAX 终极爆发</button>
            <button type="button" class="max3d-act-btn close-sec" data-role="closeSecBtn">关闭</button>
          </div>
        </div>
      </footer>
    `;

    document.body.appendChild(modalEl);

    const closeBtn = modalEl.querySelector('[data-role="closeBtn"]');
    const closeSecBtn = modalEl.querySelector('[data-role="closeSecBtn"]');
    const autoSpinBtn = modalEl.querySelector('[data-role="autoSpinBtn"]');
    const voiceBtn = modalEl.querySelector('[data-role="voiceBtn"]');
    const burstBtn = modalEl.querySelector('[data-role="burstBtn"]');
    const sketchfabToggle = modalEl.querySelector('[data-role="sketchfabToggle"]');
    const backToOfflineBtn = modalEl.querySelector('[data-role="backToOfflineBtn"]');

    closeBtn.addEventListener('click', () => closeModal());
    closeSecBtn.addEventListener('click', () => closeModal());

    modalEl.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (modalExternalMode) setExternalMode(false);
        const preset = btn.getAttribute('data-preset');
        setActivePresetUI(preset);
        if (activeEngine) activeEngine.setCameraPreset(preset);
        if (global.LabSound && typeof global.LabSound.pop === 'function') global.LabSound.pop();
      });
    });

    autoSpinBtn.addEventListener('click', () => {
      modalAutoRotate = !modalAutoRotate;
      autoSpinBtn.classList.toggle('active', modalAutoRotate);
      autoSpinBtn.setAttribute('aria-pressed', modalAutoRotate ? 'true' : 'false');
      if (activeEngine) activeEngine.setAutoRotate(modalAutoRotate);
      if (global.LabSound && typeof global.LabSound.pop === 'function') global.LabSound.pop();
    });

    voiceBtn.addEventListener('click', () => {
      playCardMaxVoice(modalCard, modalCfg, voiceBtn);
    });

    burstBtn.addEventListener('click', () => {
      triggerModalBurst();
    });

    sketchfabToggle.addEventListener('click', () => {
      setExternalMode(!modalExternalMode);
      if (global.LabSound && typeof global.LabSound.pop === 'function') global.LabSound.pop();
    });

    backToOfflineBtn.addEventListener('click', () => {
      setExternalMode(false);
      if (global.LabSound && typeof global.LabSound.pop === 'function') global.LabSound.pop();
    });

    if (!keydownBound) {
      keydownBound = true;
      global.addEventListener(
        'keydown',
        (e) => {
          if (!modalOpen) return;
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopImmediatePropagation();
            closeModal();
          }
        },
        true
      );
    }

    return modalEl;
  }

  function setActivePresetUI(preset) {
    if (!modalEl) return;
    modalEl.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-preset') === preset);
    });
  }

  function setExternalMode(enable) {
    if (!modalEl || !modalCard) return;
    const hasSketchfab = Boolean(modalCard.sketchfab && modalCard.sketchfab.embedUrl);
    const next = Boolean(enable) && hasSketchfab;
    modalExternalMode = next;

    const pane = modalEl.querySelector('[data-role="sketchfabPane"]');
    const frame = modalEl.querySelector('[data-role="sketchfabFrame"]');
    const toggle = modalEl.querySelector('[data-role="sketchfabToggle"]');
    const dragHint = modalEl.querySelector('[data-role="dragHint"]');

    if (next) {
      if (frame.getAttribute('src') !== modalCard.sketchfab.embedUrl) {
        frame.setAttribute('src', modalCard.sketchfab.embedUrl);
      }
      pane.classList.add('active');
      toggle.classList.add('is-external');
      toggle.textContent = '🧊 返回 MAX 立体工坊';
      dragHint.style.display = 'none';
    } else {
      pane.classList.remove('active');
      frame.removeAttribute('src');
      toggle.classList.remove('is-external');
      toggle.textContent = '🌐 切换外部原模 3D';
      dragHint.style.display = '';
    }
  }

  function playCardMaxVoice(card, cfg, btnEl) {
    if (!card) return;
    let payload = null;
    if (global.LabCards && typeof global.LabCards.getCardVoiceAudio === 'function') {
      try {
        payload = global.LabCards.getCardVoiceAudio(card, 'MAX');
      } catch (_) {
        payload = null;
      }
    }
    const fallbackText = (cfg && cfg.maxLine) || card.line || card.name || '';
    const onStart = () => {
      if (btnEl) btnEl.classList.add('speaking');
    };
    const onEnd = () => {
      if (btnEl) btnEl.classList.remove('speaking');
    };

    if (global.LabTTS && typeof global.LabTTS.play === 'function') {
      let opts;
      if (typeof payload === 'string' && payload) {
        opts = { src: payload, text: fallbackText, lang: 'zh', onStart, onEnd };
      } else if (payload && typeof payload === 'object') {
        opts = Object.assign({ text: fallbackText, lang: 'zh' }, payload, { onStart, onEnd });
      } else {
        opts = { text: fallbackText, lang: 'zh', onStart, onEnd };
      }
      global.LabTTS.play(opts);
    } else if (global.LabSound && typeof global.LabSound.pop === 'function') {
      global.LabSound.pop();
    }
  }

  function triggerModalBurst() {
    if (!modalEl || !modalCard) return;
    if (modalExternalMode) setExternalMode(false);
    if (activeEngine) activeEngine.pulseBurst();

    modalEl.classList.add('is-bursting');
    setTimeout(() => {
      if (modalEl) modalEl.classList.remove('is-bursting');
    }, 1600);

    const cx = (global.innerWidth || 640) * 0.5;
    const cy = (global.innerHeight || 640) * 0.46;

    if (global.LabMaxFx && typeof global.LabMaxFx.triggerMaxReveal === 'function') {
      try {
        global.LabMaxFx.triggerMaxReveal(modalCard.id, cx, cy, {
          card: modalCard,
          pack: modalPack,
          source: 'max3d',
        });
      } catch (_) {}
    } else if (global.LabSSRFx && typeof global.LabSSRFx.triggerReveal === 'function') {
      try {
        global.LabSSRFx.triggerReveal(modalCard.id, cx, cy);
      } catch (_) {}
    }

    if (global.LabSound) {
      if (typeof global.LabSound.playMaxClimax === 'function') {
        global.LabSound.playMaxClimax();
      } else if (typeof global.LabSound.playSSRClimax === 'function') {
        global.LabSound.playSSRClimax();
      } else if (typeof global.LabSound.magic === 'function') {
        global.LabSound.magic();
      }
    }
  }

  function openModal(card, pack, opts) {
    if (!card) return null;
    const resolvedPack =
      pack ||
      (global.LabCards && global.LabCards.PACK_MAP && global.LabCards.PACK_MAP[card.packId]) ||
      { id: card.packId || 'disney', name: card.packName || '典藏主题' };
    const cfg = resolveMaxConfig(card, resolvedPack, opts);

    prevFocusedEl = document.activeElement;
    modalCard = card;
    modalPack = resolvedPack;
    modalCfg = cfg;
    modalAutoRotate = !prefersReducedMotion();
    modalExternalMode = false;

    const el = ensureModalDOM();
    el.style.setProperty('--max3d-accent', cfg.accentHex);
    el.style.setProperty('--max3d-energy', cfg.energyHex);
    el.style.setProperty('--max3d-crystal', cfg.crystalHex);

    const cardNoStr = card.cardNo || (card.num ? `NO. ${String(card.num).padStart(3, '0')}` : 'MAX');
    el.querySelector('[data-role="maxTitle"]').textContent = `👑 ${cfg.maxTitle}`;
    el.querySelector('[data-role="cardName"]').textContent = card.name || '';
    el.querySelector('[data-role="packMeta"]').textContent = `${resolvedPack.name || ''} · ${cardNoStr}`;
    el.querySelector('[data-role="sculptureMeta"]').textContent = `圣坛雕塑：${cfg.sculptureTitle}`;

    const dragHint = el.querySelector('[data-role="dragHint"]');
    dragHint.classList.remove('interacted');
    dragHint.style.display = '';

    const sfToggle = el.querySelector('[data-role="sketchfabToggle"]');
    const sfPane = el.querySelector('[data-role="sketchfabPane"]');
    const sfFrame = el.querySelector('[data-role="sketchfabFrame"]');
    const sfMeta = el.querySelector('[data-role="sketchfabMeta"]');
    const hasSketchfab = Boolean(card.sketchfab && card.sketchfab.embedUrl);
    sfPane.classList.remove('active');
    sfFrame.removeAttribute('src');
    if (hasSketchfab) {
      sfToggle.style.display = '';
      sfToggle.classList.remove('is-external');
      sfToggle.textContent = '🌐 切换外部原模 3D';
      sfMeta.textContent = `外部原模：${card.sketchfab.title || card.name}（按需加载）`;
    } else {
      sfToggle.style.display = 'none';
    }

    const autoSpinBtn = el.querySelector('[data-role="autoSpinBtn"]');
    autoSpinBtn.classList.toggle('active', modalAutoRotate);
    autoSpinBtn.setAttribute('aria-pressed', modalAutoRotate ? 'true' : 'false');
    setActivePresetUI('hero3d');

    document.body.classList.add('max3d-modal-open');
    el.classList.add('open');
    modalOpen = true;

    const stageHost = el.querySelector('[data-role="stageHost"]');
    const eng = createWebGLEngine(stageHost, card, resolvedPack, {
      maxMeta: cfg.rawMeta,
      onInteract: () => {
        dragHint.classList.add('interacted');
      },
    });
    if (eng) {
      eng.setAutoRotate(modalAutoRotate);
      el.querySelector('[data-role="techText"]').textContent = eng.isWebGL
        ? 'WebGL 实时 3D 建模'
        : 'CSS 3D 立体展示';
    }

    // 等弹窗过渡后刷新一次精确视口尺寸
    if (modalResizeTimer) clearTimeout(modalResizeTimer);
    modalResizeTimer = setTimeout(() => {
      modalResizeTimer = null;
      if (modalOpen && activeEngine) activeEngine.resize();
    }, 80);

    const closeBtn = el.querySelector('[data-role="closeBtn"]');
    if (closeBtn) {
      try { closeBtn.focus({ preventScroll: true }); } catch (_) {}
    }

    return eng;
  }

  function closeModal() {
    if (!modalOpen) return;
    modalOpen = false;
    modalExternalMode = false;
    if (modalResizeTimer) {
      clearTimeout(modalResizeTimer);
      modalResizeTimer = null;
    }

    if (activeEngine) {
      try { activeEngine.unmount(); } catch (_) {}
      activeEngine = null;
    }

    if (modalEl) {
      const sfPane = modalEl.querySelector('[data-role="sketchfabPane"]');
      const sfFrame = modalEl.querySelector('[data-role="sketchfabFrame"]');
      const voiceBtn = modalEl.querySelector('[data-role="voiceBtn"]');
      if (sfPane) sfPane.classList.remove('active');
      if (sfFrame) sfFrame.removeAttribute('src');
      if (voiceBtn) voiceBtn.classList.remove('speaking');
      modalEl.classList.remove('open', 'is-bursting');
    }

    document.body.classList.remove('max3d-modal-open');

    if (global.LabTTS && typeof global.LabTTS.stop === 'function') {
      try { global.LabTTS.stop(); } catch (_) {}
    }

    if (prevFocusedEl && typeof prevFocusedEl.focus === 'function') {
      try { prevFocusedEl.focus({ preventScroll: true }); } catch (_) {}
    }
    prevFocusedEl = null;
  }

  /* ==========================================================================
   * 9. 暴露全局公共 API (window.LabMax3D)
   * ======================================================================== */
  global.LabMax3D = {
    mount(containerEl, card, pack, opts) {
      if (!containerEl || !card) return null;
      return createWebGLEngine(containerEl, card, pack, opts);
    },
    unmount() {
      if (activeEngine) {
        try { activeEngine.unmount(); } catch (_) {}
        activeEngine = null;
      }
    },
    openModal,
    closeModal,
    isOpen() {
      return modalOpen;
    },
    setCameraPreset(preset) {
      if (modalOpen) setActivePresetUI(preset);
      if (activeEngine) activeEngine.setCameraPreset(preset);
    },
    setAutoRotate(enabled) {
      modalAutoRotate = !!enabled;
      if (modalEl) {
        const btn = modalEl.querySelector('[data-role="autoSpinBtn"]');
        if (btn) {
          btn.classList.toggle('active', modalAutoRotate);
          btn.setAttribute('aria-pressed', modalAutoRotate ? 'true' : 'false');
        }
      }
      if (activeEngine) activeEngine.setAutoRotate(modalAutoRotate);
    },
    pulseBurst() {
      if (modalOpen) {
        triggerModalBurst();
      } else if (activeEngine) {
        activeEngine.pulseBurst();
      }
    },
    getThemeSculptureName(packId) {
      const t = THEME_3D_DEFAULTS[packId];
      return t ? t.sculptureTitle : '殿堂星辉圣坛';
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
