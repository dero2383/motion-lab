/* ============================================================
   MOTION LAB — Mapas de campo
   ------------------------------------------------------------
   fieldHalve  : misma geometría, mitad de intensidad (M -> M/2)
   fieldDipole : líneas de campo de dos masas M y 2M, calculadas
                 integrando el campo real (no es un dibujo a ojo)
   ============================================================ */

import { el, svgEl } from '../engine.js';

const gsap = window.gsap;

function headPath(x1, y1, x2, y2, size) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p1 = [x2 - size * Math.cos(a - 0.42), y2 - size * Math.sin(a - 0.42)];
  const p2 = [x2 - size * Math.cos(a + 0.42), y2 - size * Math.sin(a + 0.42)];
  return `M${x2.toFixed(2)},${y2.toFixed(2)} L${p1[0].toFixed(2)},${p1[1].toFixed(2)} L${p2[0].toFixed(2)},${p2[1].toFixed(2)} Z`;
}

/* ------------------------------------------------------------------ */
/* (b) La masa se reduce a la mitad                                     */
/* ------------------------------------------------------------------ */

export function fieldHalveScene(ep, opts = {}) {
  const layer = ep.layer({ class: 'concept-layer' });

  const wrap = el('div', { class: 'concept' });
  const head = el('div', { class: 'kicker' });
  head.innerHTML = `<span class="kicker__dot"></span>${opts.kicker || 'Si la masa se reduce a la mitad'}`;

  const panel = el('div', { class: 'concept__panel' });

  const W = 900;
  const H = 560;
  const CX = 450;
  const CY = 258;
  const color = opts.color || 'var(--a)';

  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'concept__svg' });

  /* --- Líneas radiales (idénticas en ambos casos) --- */
  const lines = [];
  const n = opts.lines ?? 12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const rOut = 232;
    const rIn = 66;
    const x1 = CX + ux * rOut;
    const y1 = CY + uy * rOut;
    const x2 = CX + ux * rIn;
    const y2 = CY + uy * rIn;
    const line = svgEl('path', {
      d: `M${x1.toFixed(2)},${y1.toFixed(2)} L${x2.toFixed(2)},${y2.toFixed(2)}`,
      class: 'vec fieldline',
      stroke: color,
      'stroke-width': 2,
    });
    const ah = svgEl('path', {
      d: headPath(x1, y1, x2, y2, 11),
      class: 'vec',
      fill: color,
      stroke: 'none',
    });
    svg.append(line, ah);
    lines.push({ line, ah });
  }

  /* --- Masa central --- */
  const glow = svgEl('circle', { cx: CX, cy: CY, r: 58, fill: color, opacity: 0.13 });
  const mass = svgEl('circle', { cx: CX, cy: CY, r: 34, fill: color });
  const massLab = svgEl('text', {
    class: 'vec-label',
    x: CX,
    y: CY + 9,
    'text-anchor': 'middle',
    fill: '#0a0b12',
  });
  massLab.setAttribute('style', 'font-size:28px;font-weight:700');
  massLab.textContent = 'M';

  /* La etiqueta no se cambia con un callback (rompería el seek hacia atrás):
     son dos textos y se cruzan. */
  const massLab2 = svgEl('text', {
    class: 'vec-label',
    x: CX,
    y: CY + 9,
    'text-anchor': 'middle',
    fill: '#0a0b12',
    opacity: 0,
  });
  massLab2.setAttribute('style', 'font-size:24px;font-weight:700');
  massLab2.textContent = 'M/2';

  /* --- Sonda: el vector mide la intensidad --- */
  const probeX = CX + 196;
  const probeY = CY;
  const arrow = svgEl('path', {
    d: `M${probeX},${probeY} L${probeX - 108},${probeY}`,
    class: 'vec',
    stroke: 'var(--res)',
    'stroke-width': 6,
  });
  const arrowHead = svgEl('path', {
    d: headPath(probeX, probeY, probeX - 108, probeY, 16),
    class: 'vec',
    fill: 'var(--res)',
    stroke: 'none',
  });
  const probeDot = svgEl('circle', { cx: probeX, cy: probeY, r: 7, fill: '#fff' });
  const gLab = svgEl('text', {
    class: 'vec-label',
    x: probeX + 12,
    y: probeY - 14,
    fill: 'var(--res)',
    'text-anchor': 'start',
  });
  gLab.setAttribute('style', 'font-size:30px;font-weight:700');
  gLab.textContent = 'g';

  /* --- Barra de intensidad --- */
  const barY = 470;
  const barX = 300;
  const barW = 300;
  const barCap = svgEl('text', {
    class: 'vec-label',
    x: CX,
    y: barY - 18,
    'text-anchor': 'middle',
    fill: 'rgba(255,255,255,.55)',
  });
  barCap.setAttribute('style', 'font-size:22px');
  barCap.textContent = opts.barLabel || 'intensidad a la misma distancia';

  const barTrack = svgEl('rect', {
    x: barX,
    y: barY,
    width: barW,
    height: 12,
    rx: 6,
    fill: 'rgba(255,255,255,.09)',
  });
  const barFill = svgEl('rect', {
    x: barX,
    y: barY,
    width: barW,
    height: 12,
    rx: 6,
    fill: 'var(--res)',
    opacity: 0.9,
  });
  const halfTag = svgEl('text', {
    class: 'vec-label',
    x: barX + barW / 2 + 16,
    y: barY + 30,
    fill: 'var(--res)',
    'text-anchor': 'start',
  });
  halfTag.setAttribute('style', 'font-size:26px;font-weight:700');
  halfTag.textContent = '× ½';

  svg.append(
    glow,
    mass,
    massLab,
    massLab2,
    ...lines.map((l) => l.line),
    ...lines.map((l) => l.ah),
    probeDot,
    arrow,
    arrowHead,
    gLab,
    barCap,
    barTrack,
    barFill,
    halfTag
  );
  panel.append(svg);

  const note = el('p', { class: 'concept__note' });
  note.innerHTML =
    opts.note ||
    'La <b>geometría no cambia</b>: las líneas siguen siendo radiales. Lo que cambia es la <b>intensidad</b>: a la misma distancia, g se reduce a la mitad.';

  wrap.append(head, panel);
  if (opts.note !== false) wrap.append(note);
  layer.append(wrap);

  /* --- Timeline --- */
  const tl = gsap.timeline();
  tl.from(head, { opacity: 0, x: -20, duration: 0.6, ease: 'expo.out' }, 0);
  tl.from(panel, { opacity: 0, y: 30, duration: 0.8, ease: 'expo.out' }, 0.12);
  tl.from(mass, { opacity: 0, scale: 0, transformOrigin: 'center', duration: 0.6, ease: 'back.out(2.4)' }, 0.3);
  tl.from(glow, { opacity: 0, scale: 0.4, transformOrigin: 'center', duration: 0.6 }, 0.3);
  tl.from(massLab, { opacity: 0, duration: 0.4 }, 0.62);
  tl.from(lines.map((l) => l.line), { opacity: 0, duration: 0.45, stagger: 0.03 }, 0.9);
  tl.from(lines.map((l) => l.ah), { opacity: 0, scale: 0, transformOrigin: 'center', duration: 0.28, stagger: 0.03 }, 1.2);
  tl.from(probeDot, { opacity: 0, scale: 0, transformOrigin: 'center', duration: 0.4, ease: 'back.out(3)' }, 1.6);
  tl.from(arrow, { scaleX: 0, transformOrigin: `${probeX}px ${probeY}px`, duration: 0.7, ease: 'power2.out' }, 1.75);
  tl.from(arrowHead, { opacity: 0, duration: 0.35 }, 2.2);
  tl.from(gLab, { opacity: 0, duration: 0.4 }, 2.3);
  tl.from([barCap, barTrack, barFill], { opacity: 0, duration: 0.5 }, 2.5);

  /* --- El cambio: M -> M/2 --- */
  const swap = 3.15;
  tl.to(massLab, { opacity: 0, duration: 0.3 }, swap);
  tl.to(massLab2, { opacity: 1, duration: 0.3 }, swap + 0.18);
  tl.to(arrow, { scaleX: 0.5, transformOrigin: `${probeX}px ${probeY}px`, duration: 0.85, ease: 'power2.inOut' }, swap + 0.1);
  tl.to(barFill, { attr: { width: barW / 2 }, duration: 0.85, ease: 'power2.inOut' }, swap + 0.1);
  tl.from(halfTag, { opacity: 0, duration: 0.4 }, swap + 0.75);
  tl.from(note, { opacity: 0, y: 14, duration: 0.55, ease: 'expo.out' }, swap + 0.9);

  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.5));

  return { tl, refs: { massLab, massLab2, arrow, barFill } };
}

/* ------------------------------------------------------------------ */
/* (c) Dos masas: M y 2M separadas 100 m                                */
/* ------------------------------------------------------------------ */

/** Dirección unitaria de g en (px, py). Apunta HACIA las masas. */
function fieldDir(px, py, masses) {
  let gx = 0;
  let gy = 0;
  for (const m of masses) {
    const dx = px - m.x;
    const dy = py - m.y;
    const r2 = dx * dx + dy * dy;
    const r = Math.sqrt(r2);
    if (r < 1e-4) return null;
    const k = m.m / (r2 * r);
    gx -= k * dx;
    gy -= k * dy;
  }
  const n = Math.hypot(gx, gy);
  if (n < 1e-9) return null;
  return [gx / n, gy / n];
}

/** Traza una línea de campo desde la superficie de `mass`, hacia fuera. */
function traceLine(mass, ang, masses, bounds, r0, opts = {}) {
  const step = opts.step ?? 2.6;
  const maxSteps = opts.maxSteps ?? 520;
  const stop = opts.stop || null; // punto neutro: las líneas se le acercan, no lo cruzan

  const pts = [[mass.x + Math.cos(ang) * r0, mass.y + Math.sin(ang) * r0]];
  let [x, y] = pts[0];

  for (let i = 0; i < maxSteps; i++) {
    const d = fieldDir(x, y, masses);
    if (!d) break;

    // paso de punto medio sobre -g (hacia fuera)
    const mx = x - (d[0] * step) / 2;
    const my = y - (d[1] * step) / 2;
    const dm = fieldDir(mx, my, masses) || d;

    const nx = x - dm[0] * step;
    const ny = y - dm[1] * step;
    if (!Number.isFinite(nx) || !Number.isFinite(ny)) break;
    x = nx;
    y = ny;
    pts.push([x, y]);

    if (x < bounds.x0 || x > bounds.x1 || y < bounds.y0 || y > bounds.y1) break;
    if (stop && Math.hypot(x - stop.x, y - stop.y) < stop.r) break;
    let hit = false;
    for (const m of masses) {
      if (Math.hypot(x - m.x, y - m.y) < 26) {
        hit = true;
        break;
      }
    }
    if (hit) break;
  }
  return pts;
}

const toPath = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');

export function fieldDipoleScene(ep, opts = {}) {
  const layer = ep.layer({ class: 'concept-layer' });

  const wrap = el('div', { class: 'concept' });
  const head = el('div', { class: 'kicker' });
  head.innerHTML = `<span class="kicker__dot"></span>${opts.kicker || 'Dos masas: M y 2M a 100 m'}`;

  const panel = el('div', { class: 'concept__panel' });

  const W = 900;
  const H = 600;
  const Y = 300;
  const XM = 220; // masa M  (-50 m)
  const X2M = 700; // masa 2M (+50 m)
  const PX_PER_M = (X2M - XM) / 100; // 4,8 px/m
  const nullX = XM + 41.42 * PX_PER_M; // g = 0, más cerca de la masa pequeña

  const masses = [
    { x: XM, y: Y, m: 1, color: 'var(--a)', label: 'M' },
    { x: X2M, y: Y, m: 2, color: 'var(--b)', label: '2M' },
  ];

  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'concept__svg' });

  const bounds = { x0: 6, y0: 6, x1: W - 6, y1: H - 6 };

  /* --- Trazado: 8 semillas en M, 16 en 2M (densidad ~ masa) --- */
  const curves = [];
  const seen = [];
  const seeds = [
    { mass: masses[0], count: 8, offset: 0.2 },
    { mass: masses[1], count: 16, offset: 0.1 },
  ];

  for (const s of seeds) {
    for (let i = 0; i < s.count; i++) {
      const ang = ((i + s.offset) / s.count) * Math.PI * 2;
      const pts = traceLine(s.mass, ang, masses, bounds, 44, {
        stop: { x: nullX, y: Y, r: 26 },
      });
      if (pts.length < 8) continue;

      const a = pts[0];
      const b = pts[pts.length - 1];
      const dup = seen.some(
        (c) =>
          (Math.hypot(c[0][0] - a[0], c[0][1] - a[1]) < 7 && Math.hypot(c[1][0] - b[0], c[1][1] - b[1]) < 7) ||
          (Math.hypot(c[0][0] - b[0], c[0][1] - b[1]) < 7 && Math.hypot(c[1][0] - a[0], c[1][1] - a[1]) < 7)
      );
      if (dup) continue;
      seen.push([a, b]);
      curves.push(pts);
    }
  }

  const lineEls = [];
  const headEls = [];

  curves.forEach((pts) => {
    const path = svgEl('path', {
      d: toPath(pts),
      class: 'vec fieldline',
      stroke: 'rgba(220,228,245,.42)',
      'stroke-width': 1.9,
      fill: 'none',
      'stroke-linecap': 'round',
    });
    svg.append(path);
    lineEls.push(path);

    // flechas: el campo apunta hacia la masa que atrae
    [0.34, 0.68].forEach((frac) => {
      const k = Math.max(1, Math.min(pts.length - 2, Math.round(frac * pts.length)));
      const [x, y] = pts[k];
      const d = fieldDir(x, y, masses);
      if (!d) return;
      const ah = svgEl('path', {
        d: headPath(x - d[0] * 8, y - d[1] * 8, x + d[0] * 8, y + d[1] * 8, 9),
        class: 'vec',
        fill: 'rgba(220,228,245,.55)',
        stroke: 'none',
      });
      svg.append(ah);
      headEls.push(ah);
    });
  });

  /* --- Masas --- */
  const bodyEls = [];
  masses.forEach((m) => {
    const glow = svgEl('circle', { cx: m.x, cy: m.y, r: m.m === 2 ? 64 : 54, fill: m.color, opacity: 0.12 });
    const body = svgEl('circle', { cx: m.x, cy: m.y, r: m.m === 2 ? 38 : 32, fill: m.color });
    const lab = svgEl('text', {
      class: 'vec-label',
      x: m.x,
      y: m.y + 9,
      'text-anchor': 'middle',
      fill: '#0a0b12',
    });
    lab.setAttribute('style', `font-size:${m.m === 2 ? 28 : 24}px;font-weight:700`);
    lab.textContent = m.label;
    svg.append(glow, body, lab);
    bodyEls.push(glow, body, lab);
  });

  /* --- Posiciones y separación --- */
  const posLab = (x, text) => {
    const t = svgEl('text', {
      class: 'vec-label',
      x,
      y: Y + 68,
      'text-anchor': 'middle',
      fill: 'rgba(255,255,255,.62)',
    });
    t.setAttribute('style', 'font-size:24px');
    t.textContent = text;
    return t;
  };
  const posM = posLab(XM, '−50 m');
  const pos2M = posLab(X2M, '+50 m');

  const dimY = Y + 118;
  const dim = svgEl('path', {
    d: `M${XM},${dimY} L${X2M},${dimY}`,
    stroke: 'rgba(255,255,255,.3)',
    'stroke-width': 1.6,
  });
  const dimT1 = svgEl('path', {
    d: `M${XM},${dimY - 9} L${XM},${dimY + 9}`,
    stroke: 'rgba(255,255,255,.3)',
    'stroke-width': 1.6,
  });
  const dimT2 = svgEl('path', {
    d: `M${X2M},${dimY - 9} L${X2M},${dimY + 9}`,
    stroke: 'rgba(255,255,255,.3)',
    'stroke-width': 1.6,
  });
  const dimLab = svgEl('text', {
    class: 'vec-label',
    x: (XM + X2M) / 2,
    y: dimY - 16,
    'text-anchor': 'middle',
    fill: 'rgba(255,255,255,.62)',
  });
  dimLab.setAttribute('style', 'font-size:24px');
  dimLab.textContent = '100 m';

  /* --- Punto neutro --- */
  const nullCross = svgEl('path', {
    d: `M${nullX - 10},${Y - 10} L${nullX + 10},${Y + 10} M${nullX + 10},${Y - 10} L${nullX - 10},${Y + 10}`,
    stroke: 'var(--res)',
    'stroke-width': 2.6,
    'stroke-linecap': 'round',
  });
  const nullRing = svgEl('circle', {
    cx: nullX,
    cy: Y,
    r: 20,
    fill: 'none',
    stroke: 'var(--res)',
    'stroke-width': 1.4,
    'stroke-dasharray': '5 7',
  });
  const nullLead = svgEl('path', {
    d: `M${nullX},${Y - 52} L${nullX},${Y - 24}`,
    stroke: 'rgba(198,242,78,.5)',
    'stroke-width': 1.4,
  });
  const nullLab = svgEl('text', {
    class: 'vec-label',
    x: nullX,
    y: Y - 66,
    'text-anchor': 'middle',
    fill: 'var(--res)',
  });
  nullLab.setAttribute('style', 'font-size:26px;font-weight:700');
  nullLab.textContent = 'g = 0';

  svg.append(posM, pos2M, dimT1, dimT2, dim, dimLab, nullRing, nullCross, nullLead, nullLab);
  panel.append(svg);

  const note = el('p', { class: 'concept__note' });
  note.innerHTML =
    opts.note ||
    'Cada línea <b>apunta hacia la masa</b> que la atrae: por eso las flechas van hacia dentro. Alrededor de <b>2M</b> hay más líneas: el campo es más intenso. Entre las dos hay un punto donde se anulan, y queda <b>más cerca de la masa pequeña</b>.';

  wrap.append(head, panel);
  if (opts.note !== false) wrap.append(note);
  layer.append(wrap);

  /* --- Timeline --- */
  const tl = gsap.timeline();
  tl.from(head, { opacity: 0, x: -20, duration: 0.6, ease: 'expo.out' }, 0);
  tl.from(panel, { opacity: 0, y: 30, duration: 0.8, ease: 'expo.out' }, 0.12);
  tl.from(bodyEls, { opacity: 0, scale: 0.4, transformOrigin: 'center', duration: 0.7, stagger: 0.06, ease: 'back.out(2)' }, 0.35);
  tl.from([posM, pos2M], { opacity: 0, duration: 0.5, stagger: 0.08 }, 0.75);
  tl.from(lineEls, { opacity: 0, duration: 0.6, stagger: 0.035, ease: 'power2.out' }, 0.95);
  tl.from(headEls, { opacity: 0, duration: 0.3, stagger: 0.02 }, 1.55);
  tl.from([dim, dimT1, dimT2, dimLab], { opacity: 0, duration: 0.5, stagger: 0.05 }, 2.3);
  tl.from([nullRing, nullCross, nullLead], { opacity: 0, duration: 0.4, stagger: 0.07 }, 3.0);
  tl.from(nullLab, { opacity: 0, y: 10, duration: 0.45 }, 3.3);
  tl.from(note, { opacity: 0, y: 14, duration: 0.55, ease: 'expo.out' }, 3.6);

  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.6));

  return { tl, refs: { curves, nullX } };
}

export const scenes = {
  fieldHalve: fieldHalveScene,
  fieldDipole: fieldDipoleScene,
};
