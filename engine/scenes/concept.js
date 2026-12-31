/* ============================================================
   MOTION LAB — Escenas conceptuales
   ------------------------------------------------------------
   inverseSquare : la ley del inverso del cuadrado, a escala real
   fieldLines    : representación del campo con líneas de campo
                   y superficies equipotenciales
   ============================================================ */

import { el, svgEl } from '../engine.js';

const gsap = window.gsap;

function headPath(x1, y1, x2, y2, size) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p1 = [x2 - size * Math.cos(a - 0.42), y2 - size * Math.sin(a - 0.42)];
  const p2 = [x2 - size * Math.cos(a + 0.42), y2 - size * Math.sin(a + 0.42)];
  return `M${x2},${y2} L${p1[0].toFixed(2)},${p1[1].toFixed(2)} L${p2[0].toFixed(2)},${p2[1].toFixed(2)} Z`;
}

/* ------------------------------------------------------------------ */
/* Ley del inverso del cuadrado                                         */
/* ------------------------------------------------------------------ */

export function inverseSquareScene(ep, opts = {}) {
  const layer = ep.layer({ class: 'concept-layer' });

  const wrap = el('div', { class: 'concept' });
  const head = el('div', { class: 'kicker' });
  head.innerHTML = `<span class="kicker__dot"></span>${opts.kicker || 'La ley del inverso del cuadrado'}`;

  const panel = el('div', { class: 'concept__panel' });

  const W = 900;
  const H = 520;
  const MX = 130; // fuente
  const MY = 250;
  const X1 = 480; // punto de prueba a distancia r
  const X2 = 830; // punto de prueba a distancia 2r
  const L1 = opts.len1 ?? 230; // longitud de la flecha a distancia r
  const L2 = L1 / 4; // a distancia 2r el campo es cuatro veces menor

  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'concept__svg' });

  /* --- Fuente --- */
  const src = svgEl('circle', { cx: MX, cy: MY, r: 34, fill: opts.color || 'var(--a)' });
  const srcGlow = svgEl('circle', { cx: MX, cy: MY, r: 52, fill: opts.color || 'var(--a)', opacity: 0.14 });
  const srcLab = svgEl('text', { class: 'vec-label', x: MX - 46, y: MY - 44, fill: opts.color || 'var(--a)', 'text-anchor': 'middle' });
  srcLab.textContent = opts.massLabel || 'M';

  /* --- Cotas de distancia --- */
  const dimY = MY + 128;
  const mkDim = (x1, x2, label) => {
    const g = svgEl('g', { class: 'concept__dim' });
    const line = svgEl('path', {
      d: `M${x1},${dimY} L${x2},${dimY}`,
      stroke: 'rgba(255,255,255,.34)',
      'stroke-width': 1.6,
    });
    const t1 = svgEl('path', { d: `M${x1},${dimY - 9} L${x1},${dimY + 9}`, stroke: 'rgba(255,255,255,.34)', 'stroke-width': 1.6 });
    const t2 = svgEl('path', { d: `M${x2},${dimY - 9} L${x2},${dimY + 9}`, stroke: 'rgba(255,255,255,.34)', 'stroke-width': 1.6 });
    const t = svgEl('text', { class: 'vec-label', x: (x1 + x2) / 2, y: dimY - 18, 'text-anchor': 'middle' });
    t.textContent = label;
    g.append(line, t1, t2, t);
    return { g, t };
  };
  const dim1 = mkDim(MX, X1, 'r');
  const dim2 = mkDim(MX, X2, '2r');

  /* --- Puntos de prueba y flechas de campo (apuntan hacia la fuente) --- */
  const mkField = (x, len, color) => {
    const tipX = x - len;
    const line = svgEl('path', {
      d: `M${x},${MY} L${tipX.toFixed(2)},${MY}`,
      class: 'vec',
      stroke: color,
      'stroke-width': 6,
    });
    line.style.strokeDasharray = `${len} ${len}`;
    line.style.strokeDashoffset = String(len);
    const head = svgEl('path', {
      d: headPath(x, MY, tipX, MY, 16),
      class: 'vec',
      fill: color,
      stroke: 'none',
    });
    const dot = svgEl('circle', { cx: x, cy: MY, r: 8, fill: '#fff' });
    return { line, head, dot, len };
  };

  const f1 = mkField(X1, L1, opts.colorA || 'var(--a)');
  const f2 = mkField(X2, L2, opts.colorB || 'var(--b)');

  const tag = (x, y, text, color, anchor = 'middle', size = 30) => {
    const t = svgEl('text', { class: 'vec-label', x, y, fill: color, 'text-anchor': anchor });
    t.setAttribute('style', `font-size:${size}px`);
    t.textContent = text;
    return t;
  };

  const lab1 = tag(X1 - L1 - 18, MY - 14, opts.label1 || 'g', opts.colorA || 'var(--a)', 'end');
  const lab2 = tag(X2 - L2 - 18, MY - 14, opts.label2 || 'g', opts.colorB || 'var(--b)', 'end');

  const p1 = tag(X1, MY + 62, opts.point1 || 'm de prueba', 'rgba(255,255,255,.6)');
  const p2 = tag(X2, MY + 62, opts.point2 || 'm de prueba', 'rgba(255,255,255,.6)');

  svg.append(srcGlow, src, srcLab, dim1.g, dim2.g, f1.line, f1.head, f1.dot, f2.line, f2.head, f2.dot, lab1, lab2, p1, p2);
  panel.append(svg);

  /* --- Leyenda --- */
  const legend = el('div', { class: 'concept__legend' });
  const rows = opts.rows || [];
  rows.forEach((r) => {
    const item = el('div', { class: 'legend__item' });
    item.innerHTML = `<span class="legend__key" style="--lc:${r.color}">${r.key}</span><span class="legend__val mono">${r.val}</span>`;
    legend.append(item);
  });

  const note = el('p', { class: 'concept__note' });
  note.innerHTML = opts.note || '';

  wrap.append(head, panel);
  if (rows.length) wrap.append(legend);
  if (opts.note) wrap.append(note);
  layer.append(wrap);

  /* --- Timeline --- */
  const tl = gsap.timeline();
  tl.from(head, { opacity: 0, x: -20, duration: 0.6, ease: 'expo.out' }, 0);
  tl.from(panel, { opacity: 0, y: 30, duration: 0.8, ease: 'expo.out' }, 0.12);
  tl.from(srcGlow, { opacity: 0, scale: 0.4, transformOrigin: 'center', duration: 0.6 }, 0.35);
  tl.from(src, { opacity: 0, scale: 0, transformOrigin: 'center', duration: 0.6, ease: 'back.out(2.4)' }, 0.35);
  tl.from(srcLab, { opacity: 0, duration: 0.4 }, 0.7);
  tl.from(dim1.g, { opacity: 0, duration: 0.6 }, 0.8);

  tl.fromTo(f1.line, { strokeDashoffset: f1.len }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 1.0);
  tl.from(f1.head, { scale: 0, transformOrigin: 'center', duration: 0.4, ease: 'back.out(3)' }, 1.78);
  tl.from(f1.dot, { opacity: 0, scale: 0, transformOrigin: 'center', duration: 0.4, ease: 'back.out(3)' }, 0.95);
  tl.from(lab1, { opacity: 0, duration: 0.4 }, 1.9);
  tl.from(p1, { opacity: 0, duration: 0.4 }, 0.95);

  tl.from(dim2.g, { opacity: 0, duration: 0.6 }, 2.2);
  tl.fromTo(f2.line, { strokeDashoffset: f2.len }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 2.4);
  tl.from(f2.head, { scale: 0, transformOrigin: 'center', duration: 0.4, ease: 'back.out(3)' }, 3.18);
  tl.from(f2.dot, { opacity: 0, scale: 0, transformOrigin: 'center', duration: 0.4, ease: 'back.out(3)' }, 2.35);
  tl.from(lab2, { opacity: 0, duration: 0.4 }, 3.3);
  tl.from(p2, { opacity: 0, duration: 0.4 }, 2.35);

  tl.from(legend.children, { opacity: 0, y: 16, duration: 0.55, ease: 'expo.out', stagger: 0.1 }, 3.5);
  if (opts.note) tl.from(note, { opacity: 0, y: 14, duration: 0.55, ease: 'expo.out' }, 3.9);

  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.6));

  return { tl };
}

/* ------------------------------------------------------------------ */
/* Lineas de campo y superficies equipotenciales                         */
/* ------------------------------------------------------------------ */

export function fieldLinesScene(ep, opts = {}) {
  const layer = ep.layer({ class: 'concept-layer' });

  const wrap = el('div', { class: 'concept' });
  const head = el('div', { class: 'kicker' });
  head.innerHTML = `<span class="kicker__dot"></span>${opts.kicker || 'Líneas de campo'}`;

  const panel = el('div', { class: 'concept__panel' });

  const W = 900;
  const H = 560;
  const CX = 450;
  const CY = 280;
  const color = opts.color || 'var(--a)';

  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'concept__svg' });

  const lines = [];
  const n = opts.lines ?? 14;

  /* --- Lineas exteriores (menos densas) --- */
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rOut = opts.rOut ?? 248;
    const rIn = opts.rIn ?? 78;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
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

  /* --- Lineas interiores (mas densas: campo mas fuerte cerca) --- */
  const inner = [];
  const m = opts.innerLines ?? 7;
  for (let i = 0; i < m; i++) {
    const a = ((i + 0.5) / m) * Math.PI * 2;
    const rOut = opts.rOut2 ?? 150;
    const rIn = opts.rIn ?? 78;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const x1 = CX + ux * rOut;
    const y1 = CY + uy * rOut;
    const x2 = CX + ux * rIn;
    const y2 = CY + uy * rIn;
    const line = svgEl('path', {
      d: `M${x1.toFixed(2)},${y1.toFixed(2)} L${x2.toFixed(2)},${y2.toFixed(2)}`,
      class: 'vec fieldline',
      stroke: color,
      'stroke-width': 2.4,
    });
    const ah = svgEl('path', {
      d: headPath(x1, y1, x2, y2, 11),
      class: 'vec',
      fill: color,
      stroke: 'none',
    });
    svg.append(line, ah);
    inner.push({ line, ah });
  }

  /* --- Superficies equipotenciales (exactas para una masa puntual) --- */
  const rings = [];
  (opts.rings ?? [150, 248]).forEach((r) => {
    const c = svgEl('circle', {
      cx: CX,
      cy: CY,
      r,
      class: 'vec equip',
      fill: 'none',
      stroke: 'rgba(167,139,250,.5)',
      'stroke-width': 1.6,
      'stroke-dasharray': '9 11',
    });
    svg.append(c);
    rings.push(c);
  });

  /* --- Masa central --- */
  const glow = svgEl('circle', { cx: CX, cy: CY, r: 66, fill: color, opacity: 0.13 });
  const mass = svgEl('circle', { cx: CX, cy: CY, r: 40, fill: color });
  const massLab = svgEl('text', { class: 'vec-label', x: CX, y: CY + 8, 'text-anchor': 'middle', fill: '#0a0b12' });
  massLab.textContent = opts.massLabel || 'M';

  const ringLab = svgEl('text', { class: 'vec-label', x: CX + 248, y: CY - 12, fill: 'rgba(167,139,250,.9)', 'text-anchor': 'end' });
  ringLab.textContent = opts.ringLabel || 'equipotencial';

  svg.append(glow, mass, massLab, ringLab);
  panel.append(svg);

  const note = el('p', { class: 'concept__note' });
  note.innerHTML = opts.note || '';

  wrap.append(head, panel);
  if (opts.note) wrap.append(note);
  layer.append(wrap);

  /* --- Timeline --- */
  const tl = gsap.timeline();
  tl.from(head, { opacity: 0, x: -20, duration: 0.6, ease: 'expo.out' }, 0);
  tl.from(panel, { opacity: 0, y: 30, duration: 0.8, ease: 'expo.out' }, 0.12);
  tl.from(mass, { opacity: 0, scale: 0, transformOrigin: 'center', duration: 0.7, ease: 'back.out(2.2)' }, 0.35);
  tl.from(glow, { opacity: 0, scale: 0.4, transformOrigin: 'center', duration: 0.7 }, 0.35);
  tl.from(massLab, { opacity: 0, duration: 0.4 }, 0.8);
  tl.from(rings, { opacity: 0, scale: 0.6, transformOrigin: 'center', duration: 0.8, stagger: 0.14 }, 1.0);
  tl.from(ringLab, { opacity: 0, duration: 0.45 }, 1.7);
  tl.from(
    lines.map((l) => l.line),
    { opacity: 0, duration: 0.5, stagger: 0.035 },
    1.9
  );
  tl.from(
    lines.map((l) => l.ah),
    { opacity: 0, scale: 0, transformOrigin: 'center', duration: 0.3, stagger: 0.035 },
    2.2
  );
  tl.from(
    inner.map((l) => l.line),
    { opacity: 0, duration: 0.5, stagger: 0.05 },
    3.1
  );
  tl.from(
    inner.map((l) => l.ah),
    { opacity: 0, scale: 0, transformOrigin: 'center', duration: 0.3, stagger: 0.05 },
    3.35
  );
  if (opts.note) tl.from(note, { opacity: 0, y: 14, duration: 0.55, ease: 'expo.out' }, 3.9);

  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.6));

  return { tl };
}

export const scenes = {
  inverseSquare: inverseSquareScene,
  fieldLines: fieldLinesScene,
};
